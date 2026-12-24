import asyncio
import os
import shutil
import subprocess
import edge_tts

VOICE = "ru-RU-DmitryNeural"
FALLBACK_VOICE = "ru-RU-SvetlanaNeural"
RATE = "+2%"
OUT_DIR = "public/audio"

SCENES = [
    (
        "intro",
        9.0,
        "Пять фактов о Виндовс десять, которые не все замечают даже после многих лет работы.",
    ),
    (
        "fact1",
        14.0,
        "Первый факт. Виндовс десять задумывалась как последняя версия системы, но получила ветки долгой поддержки, например Эл Ти Эс Си. Команда винвер показывает точную сборку.",
    ),
    (
        "fact2",
        14.0,
        "Второй факт. Внутри есть скрытый режим Год Мод — папка с сотнями настроек в одном списке без сторонних утилит.",
    ),
    (
        "fact3",
        14.0,
        "Третий факт. Старая панель управления никуда не делась. Через Вин плюс Эр можно вызвать контрол или эн си пи эй дот си пи эл для сетевых адаптеров.",
    ),
    (
        "fact4",
        14.0,
        "Четвёртый факт. Встроенная песочница поднимает изолированную среду за секунды, а эс эф си слэш сканнау проверяет системные файлы.",
    ),
    (
        "fact5",
        14.0,
        "Пятый факт. В Виндовс десять есть Дабл Ю Эс Эл — подсистема Линукс, где баш и утилиты вроде греп работают прямо рядом с окнами.",
    ),
    (
        "outro",
        8.0,
        "Сохраняй шпаргалку с командами винвер и диэксдиаг, чтобы быстро проверять систему.",
    ),
]


def is_valid_audio(path: str) -> bool:
    if not os.path.exists(path) or os.path.getsize(path) < 1024:
        return False
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return True
    res = subprocess.run(
        [
            ffprobe,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            path,
        ],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0:
        return False
    try:
        return float(res.stdout.strip()) > 0.2
    except ValueError:
        return False


def trim_silence(path: str) -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return
    tmp = path + ".trimmed.mp3"
    res = subprocess.run(
        [
            ffmpeg,
            "-y",
            "-i",
            path,
            "-af",
            "silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB:stop_periods=1:stop_silence=0.12:stop_threshold=-45dB",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "96k",
            tmp,
        ],
        capture_output=True,
    )
    if res.returncode == 0 and is_valid_audio(tmp):
        os.replace(tmp, path)
    elif os.path.exists(tmp):
        os.remove(tmp)


def make_silence(path: str, seconds: float) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            str(seconds),
            "-c:a",
            "libmp3lame",
            "-b:a",
            "64k",
            path,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


async def synth_with_retry(text: str, out_path: str, duration_sec: float) -> None:
    for voice in (VOICE, FALLBACK_VOICE):
        for attempt in range(1, 4):
            tmp = out_path + ".tmp"
            try:
                if os.path.exists(tmp):
                    os.remove(tmp)
                comm = edge_tts.Communicate(text=text, voice=voice, rate=RATE)
                await comm.save(tmp)
                os.replace(tmp, out_path)
                if is_valid_audio(out_path):
                    trim_silence(out_path)
                    print(f"OK {out_path} ({voice}, try {attempt})")
                    return
            except Exception as exc:
                print(f"WARN {out_path} ({voice}, try {attempt}): {exc}")
                if os.path.exists(tmp):
                    os.remove(tmp)
                await asyncio.sleep(1.5 * attempt)
    print(f"FALLBACK silent mp3 for {out_path}")
    make_silence(out_path, duration_sec)


async def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    for name, duration_sec, text in SCENES:
        out_path = os.path.join(OUT_DIR, f"{name}.mp3")
        await synth_with_retry(text, out_path, duration_sec)


if __name__ == "__main__":
    asyncio.run(main())
