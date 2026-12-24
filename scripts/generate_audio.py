"""Озвучка одним голосом + тайминги сцен для Remotion.

Пишет public/audio/<id>.wav и src/timeline.json.
Если озвучка не получилась, завершается с ошибкой (тихих заглушек нет).
"""
import asyncio
import json
import math
import os
import re
import subprocess
import sys

import edge_tts

VOICE = "ru-RU-DmitryNeural"
RATE = "+2%"
FPS = 60
LEAD = 0.25   # пауза перед голосом, с
TAIL = 0.60   # пауза после голоса, с
ATTEMPTS = 6
AUDIO_DIR = "public/audio"
TIMELINE = "src/timeline.json"

# Каждая фраза: (что говорит голос, что написано в субтитре).
# Сцена синтезируется ОДНИМ запросом, фразы нужны для синхронизации картинки.
SCENES = {
    "intro": [
        ("Пять фактов о Виндовс десять,", "Пять фактов о Windows 10,"),
        ("которые замечают не все", "которые замечают не все"),
        ("даже после многих лет работы.", "даже после многих лет работы."),
    ],
    "fact1": [
        ("Первый факт. Виндовс десять называли последней версией Виндовс.",
         "Windows 10 называли последней версией Windows."),
        ("Нажми клавиши Вин и Эр", "Нажми клавиши Win + R"),
        ("и введи команду винвер.", "и введи команду winver."),
        ("Откроется окно с точной версией и номером сборки.",
         "Откроется окно с версией и номером сборки."),
        ("А для бизнеса есть ветка долгой поддержки, эл ти эс си.",
         "А для бизнеса есть ветка долгой поддержки LTSC."),
    ],
    "fact2": [
        ("Второй факт. Создай на рабочем столе новую папку",
         "Создай на рабочем столе новую папку"),
        ("и назови её Год Мод, точка, и специальный код с экрана.",
         "и назови её GodMode, точка и код с экрана."),
        ("Значок папки изменится,", "Значок папки изменится,"),
        ("а внутри окажутся сотни настроек одним списком.",
         "а внутри окажутся сотни настроек одним списком."),
    ],
    "fact3": [
        ("Третий факт. Старая панель управления никуда не делась.",
         "Старая панель управления никуда не делась."),
        ("Нажми Вин и Эр, затем введи контрол.", "Win + R, затем control."),
        ("А команда эн си пи эй, точка, си пи эл",
         "А команда ncpa.cpl"),
        ("сразу откроет сетевые адаптеры.", "сразу откроет сетевые адаптеры."),
    ],
    "fact4": [
        ("Четвёртый факт. Открой командную строку от имени администратора",
         "Открой командную строку от имени администратора"),
        ("и введи эс эф си слэш сканнау.", "и введи sfc /scannow."),
        ("Виндовс проверит системные файлы.", "Windows проверит системные файлы."),
        ("А в редакции Про есть песочница.", "А в редакции Pro есть песочница."),
        ("Это чистая временная система для подозрительных программ.",
         "Чистая временная система для подозрительных программ."),
    ],
    "fact5": [
        ("Пятый факт. Прямо в Виндовс можно запустить Линукс.",
         "Прямо в Windows можно запустить Linux."),
        ("Введи дабл ю эс эл, дефис, дефис, инстол,",
         "Введи wsl --install,"),
        ("перезагрузи компьютер,", "перезагрузи компьютер,"),
        ("и баш с утилитой греп заработают рядом с обычными окнами.",
         "и bash с grep заработают рядом с окнами."),
    ],
    "outro": [
        ("Сохрани эту шпаргалку:", "Сохрани эту шпаргалку:"),
        ("винвер, контрол, эс эф си слэш сканнау", "winver, control, sfc /scannow"),
        ("и дабл ю эс эл.", "и wsl."),
    ],
}

ALLOWED = re.compile(r"^[А-Яа-яЁё ,.:;!?-]+$")


def run(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(args, capture_output=True, text=True)


def duration(path: str) -> float:
    res = run("ffprobe", "-v", "error", "-show_entries", "format=duration",
              "-of", "default=nw=1:nk=1", path)
    if res.returncode != 0:
        raise RuntimeError(f"ffprobe: {res.stderr.strip()}")
    return float(res.stdout.strip())


def max_volume(path: str) -> float:
    res = run("ffmpeg", "-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-")
    found = re.search(r"max_volume:\s*(-?[\d.]+) dB", res.stderr)
    return float(found.group(1)) if found else -99.0


def ffmpeg(*args: str) -> None:
    res = run("ffmpeg", "-v", "error", "-y", *args)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg: {res.stderr.strip()}")


async def synth(text: str, mp3: str) -> list:
    """Один запрос к edge-tts: аудио + время начала каждого слова."""
    words = []
    comm = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    with open(mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 1e7
                words.append((chunk["text"], start, start + chunk["duration"] / 1e7))
    return words


def locate(text: str, words: list) -> list:
    """Позиция каждого распознанного слова в исходном тексте."""
    low, pos, found = text.lower(), 0, []
    for word, start, end in words:
        i = low.find(word.lower(), pos)
        if i >= 0:
            pos = i + len(word)
            found.append((i, pos, start, end))
    return found


def finish(text: str, mp3: str, wav: str, words: list):
    """Проверка сырого файла и безопасная обрезка только хвоста."""
    marks = locate(text, words)
    if not marks or marks[-1][1] < len(text) * 0.9:
        raise RuntimeError("озвучен не весь текст (нет таймингов для конца)")

    raw = wav + ".raw.wav"
    ffmpeg("-i", mp3, "-ac", "1", "-ar", "48000", raw)  # полный декод
    last_word_end = marks[-1][3]
    raw_len = duration(raw)
    if raw_len < last_word_end - 0.1 or raw_len < len(text) / 30:
        raise RuntimeError(f"файл обрезан: {raw_len:.2f} c")
    if max_volume(raw) < -35:
        raise RuntimeError("в файле тишина")

    # areverse: режем тишину только с конца, паузы внутри речи не трогаем.
    # Начало не меняется, поэтому тайминги слов остаются точными.
    ffmpeg("-i", raw, "-af",
           "areverse,silenceremove=start_periods=1:start_silence=0.3:"
           "start_threshold=-50dB,areverse", wav)
    if duration(wav) < last_word_end:
        print("  обрезка задела бы речь, оставляю исходный файл")
        os.replace(raw, wav)
    else:
        os.remove(raw)
    return marks, duration(wav)


async def build_scene(name: str, phrases: list) -> dict:
    text = " ".join(voice for voice, _ in phrases)
    mp3 = f"{AUDIO_DIR}/{name}.mp3"
    wav = f"{AUDIO_DIR}/{name}.wav"

    for attempt in range(1, ATTEMPTS + 1):
        try:
            words = await synth(text, mp3)
            marks, length = finish(text, mp3, wav, words)
            break
        except Exception as exc:
            print(f"WARN {name} попытка {attempt}/{ATTEMPTS}: {type(exc).__name__}: {exc}", flush=True)
            if attempt == ATTEMPTS:
                raise SystemExit(f"ОШИБКА: не удалось озвучить сцену {name}")
            await asyncio.sleep(3 * attempt)
    os.remove(mp3)

    cues, offset = [], 0
    for voice, caption in phrases:
        start = next((m[2] for m in marks if m[0] >= offset), length)
        cues.append({"from": round((LEAD + start) * FPS), "text": caption})
        offset += len(voice) + 1
    cues[0]["from"] = 0

    print(f"OK {name}: {length:.2f} c, слов {len(words)}, фраз {len(cues)}", flush=True)
    return {
        "id": name,
        "frames": math.ceil((LEAD + length + TAIL) * FPS),
        "audioFrom": round(LEAD * FPS),
        "cues": cues,
    }


async def main() -> None:
    for name, phrases in SCENES.items():
        for voice, _ in phrases:
            if not ALLOWED.match(voice):
                sys.exit(f"Латиница или цифры в озвучке ({name}): {voice}")
    os.makedirs(AUDIO_DIR, exist_ok=True)
    scenes = [await build_scene(n, p) for n, p in SCENES.items()]
    with open(TIMELINE, "w", encoding="utf-8") as f:
        json.dump(scenes, f, ensure_ascii=False, indent=2)
    total = sum(s["frames"] for s in scenes) / FPS
    print(f"Голос {VOICE}. Итого {total:.1f} c -> {TIMELINE}")


if __name__ == "__main__":
    asyncio.run(main())
