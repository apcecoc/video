import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import timeline from './timeline.json';
import {
  BLUE, MONO, UI, Box, Button, Cursor, Desktop, DesktopIcon, Icon, IconKind, Keys, RunDialog, Taskbar, Win, ramp, typed,
} from './windows';

export const FPS = 60;
export const TOTAL_DURATION_FRAMES = timeline.reduce((sum, s) => sum + s.frames, 0);

type Cues = (i: number) => number;

const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 18 };

const Intro: React.FC<{ c: Cues }> = ({ c }) => {
  const f = useCurrentFrame();
  const items = ['winver и LTSC', 'Папка GodMode', 'control и ncpa.cpl', 'sfc и песочница', 'Linux внутри Windows'];
  const menuAt = c(1);
  const p = ramp(f, menuAt, 18);
  return (
    <>
      <Box x={60} y={330} w={960} h={320} style={{ color: '#fff', fontSize: 108, fontWeight: 800, lineHeight: '138px', textShadow: '0 4px 24px rgba(0,0,0,.4)' }}>
        5 фактов о<br />Windows 10
      </Box>
      {f >= menuAt && (
        <Box x={0} y={850 + (1 - p) * 200} w={860} h={970} style={{ background: 'rgba(31,36,46,.98)', color: '#fff', opacity: p, padding: '30px 34px' }}>
          <div style={{ fontSize: 30, color: '#9ca3af', marginBottom: 20 }}>Сегодня покажу</div>
          {items.map((t, i) => (
            <div key={t} style={{ ...row, height: 128, fontSize: 40, opacity: ramp(f, menuAt + 12 + i * 16) }}>
              <span style={{ width: 82, height: 82, background: BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{i + 1}</span>
              {t}
            </div>
          ))}
        </Box>
      )}
      <Cursor path={[[0, 800, 1300], [menuAt, 30, 1850, true], [c(2), 500, 950]]} />
    </>
  );
};

// Окно «Параметры», которое видно, пока звучит вступительная фраза сцены.
const SettingsWin: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame();
  if (f >= until) return null;
  const tiles: [IconKind, string][] = [['pc', 'Система'], ['net', 'Сеть и Интернет'], ['tools', 'Персонализация'], ['folder', 'Приложения'], ['note', 'Учётные записи'], ['gear', 'Обновление и безопасность']];
  return (
    <Win x={60} y={380} w={960} h={900} title="Параметры" icon="gear" at={8}>
      {tiles.map(([kind, t], i) => (
        <Box key={t} x={40 + (i % 2) * 450} y={50 + Math.floor(i / 2) * 250} w={420} h={220} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 31, background: i === Math.floor(f / 40) % 6 ? '#e5f1fb' : '#fff' }}>
          <Icon kind={kind} size={100} />{t}
        </Box>
      ))}
    </Win>
  );
};

const Fact1: React.FC<{ c: Cues }> = ({ c }) => {
  const f = useCurrentFrame();
  const open = c(3);
  return (
    <>
      <SettingsWin until={c(1)} />
      <Win x={60} y={420} w={960} h={760} title="О программе «Windows»" at={open}>
        <Box x={40} y={40} w={880} h={80} style={{ fontSize: 60, color: BLUE }}>Windows 10</Box>
        <Box x={40} y={150} w={880} h={300} style={{ fontSize: 31, lineHeight: '58px', borderTop: '2px solid #ccc', paddingTop: 20 }}>
          Майкрософт Windows<br />
          <b style={{ background: f < c(4) ? '#fff3a3' : 'transparent' }}>Версия 22H2 (сборка ОС 19045)</b><br />
          Выпуск: Windows 10 Pro
        </Box>
        {f >= c(4) && (
          <Box x={40} y={400} w={880} h={170} style={{ background: '#e5f1fb', borderLeft: `10px solid ${BLUE}`, padding: '20px 28px', fontSize: 31, lineHeight: '48px', opacity: ramp(f, c(4)) }}>
            <b>Enterprise LTSC 2021</b><br />Отдельная редакция долгой поддержки
          </Box>
        )}
        <Button x={730} y={600} w={180} label="ОК" primary />
      </Win>
      <RunDialog at={c(1) + 20} typeAt={c(2)} closeAt={open} command="winver" />
      <Keys keys={['Win', 'R']} from={c(1)} to={c(2) + 20} />
      <Cursor path={[[0, 800, 900], [open - 8, 465, 1329, true], [c(4), 900, 1060]]} />
    </>
  );
};

const GUID = '{ED7BA470-8E54-465E-825C-99712043E01C}';
const SETTINGS = [
  'Изменение параметров мыши', 'Управление дисками', 'Настройка электропитания', 'Просмотр журналов событий',
  'Планировщик заданий', 'Учётные записи пользователей', 'Параметры брандмауэра', 'Диспетчер устройств',
  'Восстановление системы', 'Настройка автозапуска', 'Очистка диска', 'Региональные стандарты',
];

const Fact2: React.FC<{ c: Cues }> = ({ c }) => {
  const f = useCurrentFrame();
  const menu = 30;
  const made = Math.max(c(1) - 10, 100);
  const renamed = c(2);
  const open = c(3);
  const name = typed(`GodMode.${GUID}`, f, c(1), Math.max(1, Math.floor((renamed - c(1) - 10) / 46)));
  return (
    <>
      {f >= made && f < renamed && (
        <>
          <DesktopIcon x={450} y={620} kind="folder" label="" selected />
          <Box x={90} y={800} w={900} h={150} style={{ background: '#fff', border: `4px solid ${BLUE}`, fontFamily: MONO, fontSize: 36, padding: '14px 20px', lineHeight: '56px', wordBreak: 'break-all', textAlign: 'center' }}>
            {f < c(1) ? 'Новая папка' : name}
          </Box>
        </>
      )}
      {f >= renamed && f < open && <DesktopIcon x={450} y={620} kind="tools" label="GodMode" selected />}
      {f >= menu && f < made && (
        <Box x={420} y={720} w={460} h={232} style={{ background: '#f2f2f2', border: '2px solid #aaa', fontSize: 30, color: '#111', boxShadow: '0 16px 40px rgba(0,0,0,.4)' }}>
          {['Вид', 'Обновить', 'Создать  ▸  Папку'].map((t, i) => (
            <div key={t} style={{ height: 76, lineHeight: '76px', paddingLeft: 30, background: i === 2 && f > menu + 30 ? '#91c9f7' : 'transparent' }}>{t}</div>
          ))}
        </Box>
      )}
      <Win x={60} y={360} w={960} h={1000} title="GodMode" icon="tools" at={open}>
        <div style={{ transform: `translateY(${-Math.max(0, f - open - 30) * 2.2}px)` }}>
          {[...SETTINGS, ...SETTINGS, ...SETTINGS].map((s, i) => (
            <div key={i} style={{ ...row, height: 76, paddingLeft: 30, fontSize: 30 }}><Icon kind="gear" size={38} />{s}</div>
          ))}
        </div>
      </Win>
      {f >= c(1) && (
        <Box x={60} y={1372} w={960} h={50} style={{ fontFamily: MONO, fontSize: 26, color: '#fff', background: 'rgba(0,0,0,.7)', lineHeight: '50px', textAlign: 'center' }}>
          GodMode.{GUID}
        </Box>
      )}
      <Cursor path={[[0, 800, 1200], [menu, 420, 720, true], [made, 620, 910, true], [renamed, 800, 1000], [open - 8, 540, 690, true], [open + 60, 900, 1100]]} />
    </>
  );
};

const PANEL = ['Система и безопасность', 'Сеть и Интернет', 'Оборудование и звук', 'Программы', 'Учётные записи', 'Оформление'];

const Fact3: React.FC<{ c: Cues }> = ({ c }) => {
  const f = useCurrentFrame();
  const panel = Math.max(c(2) - 20, c(1) + 90);
  const run2 = c(2);
  const net = c(3);
  return (
    <>
      <SettingsWin until={c(1)} />
      <Win x={50} y={360} w={980} h={860} title="Панель управления" icon="gear" at={panel}>
        <Box x={30} y={24} w={900} h={50} style={{ fontSize: 34 }}>Настройка параметров компьютера</Box>
        {PANEL.map((t, i) => (
          <Box key={t} x={30 + (i % 2) * 460} y={110 + Math.floor(i / 2) * 200} w={440} h={160} style={{ ...row, fontSize: 30, lineHeight: '40px', color: '#155a9c' }}>
            <Icon kind={(['tools', 'net', 'pc', 'folder', 'note', 'gear'] as IconKind[])[i]} size={90} />{t}
          </Box>
        ))}
      </Win>
      <Win x={90} y={520} w={940} h={700} title="Сетевые подключения" icon="net" at={net}>
        {[['Ethernet', 'Подключено'], ['Wi-Fi', 'Нет подключения'], ['Bluetooth', 'Отключено']].map(([n, s], i) => (
          <Box key={n} x={30} y={40 + i * 180} w={860} h={150} style={{ ...row, fontSize: 36, background: i === 0 ? '#cce8ff' : '#fff' }}>
            <Icon kind="net" size={110} /><div><b>{n}</b><br /><span style={{ color: '#666', fontSize: 28 }}>{s}</span></div>
          </Box>
        ))}
      </Win>
      <RunDialog at={c(1) + 10} typeAt={c(1) + 40} closeAt={panel} command="control" />
      <RunDialog at={run2} typeAt={run2 + 16} closeAt={net} command="ncpa.cpl" />
      <Keys keys={['Win', 'R']} from={c(1)} to={c(1) + 70} />
      <Cursor path={[[0, 800, 900], [panel - 6, 465, 1329, true], [run2 - 10, 700, 800], [net - 6, 465, 1329, true], [net + 60, 820, 690, true]]} />
    </>
  );
};

const Line: React.FC<{ show: boolean; children: React.ReactNode }> = ({ show, children }) =>
  show ? <div style={{ whiteSpace: 'pre-wrap' }}>{children}</div> : null;

const termStyle: React.CSSProperties = { fontFamily: MONO, fontSize: 30, lineHeight: '52px', padding: 26, color: '#e5e5e5' };

const Fact4: React.FC<{ c: Cues }> = ({ c }) => {
  const f = useCurrentFrame();
  const scan = c(2);
  const box = c(3);
  const percent = Math.min(100, Math.max(0, Math.round(((f - scan) / Math.max(1, box - scan - 30)) * 100)));
  return (
    <>
      <Win x={40} y={380} w={1000} h={900} title="Администратор: Командная строка" icon="term" dark at={20}>
        <div style={termStyle}>
          <Line show>{'C:\\Windows\\system32>'}{typed('sfc /scannow', f, c(1), 5)}</Line>
          <Line show={f >= scan}>{'\nНачато сканирование системы.'}</Line>
          <Line show={f >= scan + 20}>Проверка {percent}% завершена.</Line>
          <Line show={percent === 100}>{'\nЗащита ресурсов Windows не обнаружила нарушений целостности.'}</Line>
        </div>
      </Win>
      <Win x={90} y={520} w={900} h={840} title="Песочница Windows" icon="pc" at={box}>
        <AbsoluteFill style={{ background: 'linear-gradient(160deg,#3b2a63,#b0567a)' }}>
          <DesktopIcon x={20} y={20} kind="bin" label="Корзина" />
          <DesktopIcon x={20} y={220} kind="note" label="test.exe" selected={f >= c(4)} />
          {f >= c(4) && (
            <Box x={60} y={460} w={780} h={220} style={{ background: '#fff', color: '#111', fontSize: 31, lineHeight: '52px', padding: '30px 36px', opacity: ramp(f, c(4)) }}>
              Закроешь окно — всё внутри удалится.<br />
              <span style={{ fontSize: 25, color: '#555' }}>Сначала включи в «Компонентах Windows»</span>
            </Box>
          )}
        </AbsoluteFill>
      </Win>
      <Cursor path={[[0, 850, 1500], [c(1), 700, 700, true], [box - 6, 800, 1600], [c(4), 180, 890, true]]} />
    </>
  );
};

const Fact5: React.FC<{ c: Cues }> = ({ c }) => {
  const f = useCurrentFrame();
  const reboot = c(2);
  const linux = c(3);
  return (
    <>
      {f < reboot && (
        <Win x={40} y={420} w={1000} h={760} title="Администратор: Windows PowerShell" icon="term" at={20}>
          <AbsoluteFill style={{ ...termStyle, background: '#012456' }}>
            <Line show>{'PS C:\\> '}{typed('wsl --install', f, c(1), 6)}</Line>
            <Line show={f >= c(1) + 100}>{'\nУстановка: подсистема Windows для Linux\nУстановка: Ubuntu\n\nИзменения вступят в силу после перезагрузки.'}</Line>
          </AbsoluteFill>
        </Win>
      )}
      {f >= reboot && f < linux && (
        <Box x={0} y={0} w={1080} h={1820} style={{ background: '#05182f', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50, fontSize: 48, zIndex: 15 }}>
          <div style={{ width: 130, height: 130, borderRadius: 130, border: '12px dotted #fff', transform: `rotate(${f * 6}deg)` }} />
          Перезагрузка
        </Box>
      )}
      <Win x={40} y={420} w={1000} h={860} title="Ubuntu" icon="term" dark at={linux}>
        <div style={{ ...termStyle, background: '#300a24', height: '100%' }}>
          <Line show><span style={{ color: '#8ae234' }}>user@pc</span>:~$ {typed('grep -rn "error" logs/', f, linux + 20, 3)}</Line>
          <Line show={f >= linux + 100}>{'logs/app.log:14: '}<b style={{ color: '#ff6b6b' }}>error</b>{': timeout'}</Line>
          <Line show={f >= linux + 112}>{'logs/app.log:52: disk '}<b style={{ color: '#ff6b6b' }}>error</b></Line>
        </div>
      </Win>
      <Cursor path={[[0, 850, 1500], [c(1), 700, 760, true], [linux + 40, 800, 1350]]} />
    </>
  );
};

const NOTES = [
  ['winver', 'версия и сборка'],
  ['control', 'панель управления'],
  ['ncpa.cpl', 'сетевые адаптеры'],
  ['sfc /scannow', 'проверка файлов'],
  ['wsl --install', 'Linux в Windows'],
  ['dxdiag', 'сведения о железе'],
];

const Outro: React.FC<{ c: Cues }> = ({ c }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Win x={50} y={380} w={980} h={940} title="шпаргалка.txt — Блокнот" icon="note" at={8}>
        <div style={{ fontSize: 27, padding: '10px 24px', borderBottom: '2px solid #ddd', display: 'flex', gap: 34 }}>
          <span>Файл</span><span>Правка</span><span>Формат</span><span>Вид</span>
        </div>
        <div style={{ padding: '22px 30px', fontFamily: MONO }}>
          {NOTES.map(([cmd, what], i) => (
            <div key={cmd} style={{ height: 124, opacity: ramp(f, 20 + i * 14) }}>
              <div style={{ fontSize: 44, fontWeight: 700 }}>{cmd}</div>
              <div style={{ fontSize: 28, color: '#555', fontFamily: UI }}>{what}</div>
            </div>
          ))}
        </div>
      </Win>
      <Keys keys={['Ctrl', 'S']} from={c(2)} to={c(2) + 90} y={1270} />
      <Cursor path={[[0, 850, 1500], [c(1), 700, 620], [c(2), 800, 1200]]} />
    </>
  );
};

const SCENES: Record<string, { C: React.FC<{ c: Cues }>; title: string; active?: IconKind }> = {
  intro: { C: Intro, title: '' },
  fact1: { C: Fact1, title: 'Версия и LTSC' },
  fact2: { C: Fact2, title: 'Папка GodMode' },
  fact3: { C: Fact3, title: 'Классические окна', active: 'gear' },
  fact4: { C: Fact4, title: 'Проверка и песочница', active: 'term' },
  fact5: { C: Fact5, title: 'Linux в Windows', active: 'term' },
  outro: { C: Outro, title: 'Шпаргалка', active: 'note' },
};

const Scene: React.FC<{ scene: (typeof timeline)[number]; number: number }> = ({ scene, number }) => {
  const f = useCurrentFrame();
  const { C, title } = SCENES[scene.id];
  const c: Cues = (i) => scene.cues[i].from;
  const caption = [...scene.cues].reverse().find((q) => f >= q.from) ?? scene.cues[0];
  const isFact = scene.id.startsWith('fact');
  return (
    <AbsoluteFill>
      <Sequence from={scene.audioFrom}>
        <Audio src={staticFile(`audio/${scene.id}.wav`)} />
      </Sequence>

      {scene.id !== 'intro' && (
        <Box x={60} y={130} w={960} h={180} style={{ color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.5)' }}>
          {isFact && <div style={{ fontSize: 34, color: '#bae6fd' }}>Факт {number} из 5</div>}
          <div style={{ fontSize: 66, fontWeight: 800 }}>{title}</div>
        </Box>
      )}

      <C c={c} />

      {/* Субтитры в виде системного уведомления. Intro: меню «Пуск» ниже, поэтому выше. */}
      <Box x={40} y={scene.id === 'intro' ? 640 : 1440} w={1000} h={170} style={{ background: 'rgba(31,36,46,.97)', borderLeft: `12px solid ${BLUE}`, color: '#fff', fontSize: 38, lineHeight: '52px', fontWeight: 600, display: 'flex', alignItems: 'center', padding: '0 32px', zIndex: 25, opacity: ramp(f, caption.from, 8) }}>
        {caption.text}
      </Box>
    </AbsoluteFill>
  );
};

export const Win10Facts: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  let start = 0;
  const placed = timeline.map((scene) => {
    const from = start;
    start += scene.frames;
    return { scene, from };
  });
  const current = placed.filter((p) => frame >= p.from).pop()!.scene;

  return (
    <AbsoluteFill style={{ fontFamily: UI }}>
      <Desktop />
      <DesktopIcon x={20} y={1650} kind="pc" label="Этот компьютер" />
      <DesktopIcon x={220} y={1650} kind="bin" label="Корзина" />
      {placed.map(({ scene, from }, i) => (
        <Sequence key={scene.id} from={from} durationInFrames={scene.frames}>
          <Scene scene={scene} number={i} />
        </Sequence>
      ))}
      <Taskbar progress={frame / durationInFrames} active={SCENES[current.id].active} startOpen={current.id === 'intro' && frame >= current.cues[1].from} />
    </AbsoluteFill>
  );
};
