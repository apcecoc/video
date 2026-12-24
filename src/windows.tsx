// Примитивы «запущенной системы»: обои, панель задач, окна, курсор, клавиши.
// Значки и обои нарисованы с нуля.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';

export const BLUE = '#0078d7';
export const UI = "'Open Sans', 'Segoe UI', sans-serif";
export const MONO = "'DejaVu Sans Mono', Consolas, monospace";

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const ramp = (f: number, from: number, len = 12) =>
  interpolate(f, [from, from + len], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

export const typed = (text: string, f: number, from: number, perChar = 4) =>
  text.slice(0, Math.max(0, Math.floor((f - from) / perChar)));

export const Box: React.FC<{
  x: number; y: number; w: number; h: number;
  style?: React.CSSProperties; children?: React.ReactNode;
}> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', ...style }}>
    {children}
  </div>
);

export type IconKind = 'pc' | 'bin' | 'folder' | 'tools' | 'note' | 'term' | 'net' | 'gear';

export const Icon: React.FC<{ kind: IconKind; size?: number }> = ({ kind, size = 88 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    {kind === 'pc' && (<><rect x="6" y="10" width="52" height="36" rx="2" fill="#dbeafe" /><rect x="10" y="14" width="44" height="28" fill={BLUE} /><path d="M24 56h16l-3-10H27z" fill="#cbd5e1" /></>)}
    {kind === 'bin' && (<><path d="M14 18h36l-4 40H18z" fill="#e2e8f0" opacity=".9" /><rect x="10" y="10" width="44" height="7" rx="2" fill="#f8fafc" /><path d="M24 26v24M32 26v24M40 26v24" stroke="#64748b" strokeWidth="3" /></>)}
    {kind === 'folder' && (<><path d="M4 12h22l6 7h28v35H4z" fill="#d99a20" /><path d="M4 24h56v30H4z" fill="#ffd362" /></>)}
    {kind === 'tools' && (<><rect x="6" y="8" width="52" height="48" rx="3" fill="#1e3a5f" /><path d="M14 22h36M14 34h36M14 46h36" stroke="#94a3b8" strokeWidth="4" /><circle cx="24" cy="22" r="6" fill="#38bdf8" /><circle cx="42" cy="34" r="6" fill="#fbbf24" /><circle cx="30" cy="46" r="6" fill="#4ade80" /></>)}
    {kind === 'note' && (<><path d="M12 6h30l12 12v40H12z" fill="#f8fafc" /><path d="M42 6v12h12z" fill="#94a3b8" /><path d="M20 28h26M20 37h26M20 46h18" stroke={BLUE} strokeWidth="3" /></>)}
    {kind === 'term' && (<><rect x="4" y="10" width="56" height="44" rx="3" fill="#0c0c0c" stroke="#9ca3af" strokeWidth="2" /><path d="M14 22l10 9-10 9M28 42h18" stroke="#f8fafc" strokeWidth="4" fill="none" /></>)}
    {kind === 'net' && (<><rect x="8" y="12" width="36" height="26" fill="#93c5fd" stroke="#1e3a5f" strokeWidth="3" /><rect x="24" y="30" width="34" height="24" fill={BLUE} stroke="#1e3a5f" strokeWidth="3" /></>)}
    {kind === 'gear' && (<><circle cx="32" cy="32" r="20" fill="none" stroke={BLUE} strokeWidth="10" strokeDasharray="9 6.7" /><circle cx="32" cy="32" r="14" fill="none" stroke={BLUE} strokeWidth="7" /></>)}
  </svg>
);

export const DesktopIcon: React.FC<{ x: number; y: number; kind: IconKind; label: string; selected?: boolean }> = ({ x, y, kind, label, selected }) => (
  <Box x={x} y={y} w={180} h={170} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, paddingTop: 8, background: selected ? 'rgba(120,190,255,.28)' : 'transparent' }}>
    <Icon kind={kind} />
    <div style={{ color: '#fff', fontSize: 25, textAlign: 'center', textShadow: '0 2px 4px #000' }}>{label}</div>
  </Box>
);

export const Desktop: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(165deg,#0a1f3d 0%,#124e78 48%,#1f8a8a 100%)' }}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <path d="M1080 250 L1080 760 L0 1500 L0 1260 Z" fill="#7dd3fc" opacity=".10" />
      <path d="M1080 700 L1080 940 L120 1920 L0 1920 L0 1800 Z" fill="#a7f3d0" opacity=".10" />
      <path d="M0 1560 C300 1400 700 1720 1080 1480 L1080 1920 L0 1920 Z" fill="#06182d" opacity=".55" />
    </svg>
  </AbsoluteFill>
);

export const Taskbar: React.FC<{ progress: number; active?: IconKind; startOpen?: boolean }> = ({ progress, active, startOpen }) => {
  const pins: IconKind[] = ['folder', 'term', 'note', 'gear'];
  return (
    <Box x={0} y={1820} w={1080} h={100} style={{ background: 'rgba(16,20,28,.96)', zIndex: 20 }}>
      <Box x={0} y={0} w={1080 * progress} h={4} style={{ background: '#60cdff' }} />
      <Box x={0} y={4} w={100} h={96} style={{ background: startOpen ? '#2d3440' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="42" height="42" viewBox="0 0 42 42">
          {[7, 21, 35].flatMap((cx) => [7, 21, 35].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" fill={startOpen ? '#60cdff' : '#fff'} />))}
        </svg>
      </Box>
      <Box x={104} y={20} w={380} h={64} style={{ background: '#f3f3f3', color: '#555', fontSize: 25, lineHeight: '64px', paddingLeft: 22 }}>Введите для поиска</Box>
      {pins.map((p, i) => (
        <Box key={p} x={500 + i * 92} y={4} w={88} h={96} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: active === p ? '#2d3440' : 'transparent', borderBottom: active === p ? '5px solid #60cdff' : 'none' }}>
          <Icon kind={p} size={52} />
        </Box>
      ))}
      <Box x={880} y={18} w={180} h={70} style={{ color: '#fff', fontSize: 23, textAlign: 'right', lineHeight: '33px' }}>РУС&nbsp;&nbsp;10:00<br />24.12.2026</Box>
    </Box>
  );
};

export const Win: React.FC<{
  x: number; y: number; w: number; h: number; title: string; at: number;
  dark?: boolean; icon?: IconKind; children?: React.ReactNode;
}> = ({ x, y, w, h, title, at, dark, icon, children }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 14);
  if (f < at) return null;
  return (
    <Box x={x} y={y} w={w} h={h} style={{ background: dark ? '#0c0c0c' : '#fff', color: dark ? '#ccc' : '#111', border: `2px solid ${BLUE}`, boxShadow: '0 30px 70px rgba(0,0,0,.5)', opacity: p, transform: `scale(${0.94 + 0.06 * p})`, overflow: 'hidden' }}>
      <div style={{ height: 64, display: 'flex', alignItems: 'center', background: '#fff', color: '#111', fontSize: 26 }}>
        {icon && <span style={{ marginLeft: 16, display: 'flex' }}><Icon kind={icon} size={34} /></span>}
        <span style={{ marginLeft: 14, flex: 1, whiteSpace: 'nowrap' }}>{title}</span>
        {['—', '☐', '✕'].map((s) => <span key={s} style={{ width: 68, textAlign: 'center' }}>{s}</span>)}
      </div>
      <div style={{ position: 'relative', height: h - 68, overflow: 'hidden' }}>{children}</div>
    </Box>
  );
};

export const Button: React.FC<{ x: number; y: number; w: number; label: string; primary?: boolean }> = ({ x, y, w, label, primary }) => (
  <Box x={x} y={y} w={w} h={62} style={{ background: '#e1e1e1', border: `3px solid ${primary ? BLUE : '#adadad'}`, color: '#111', fontSize: 27, textAlign: 'center', lineHeight: '56px' }}>{label}</Box>
);

/** Окно «Выполнить»: левый нижний угол, как в системе. Центр кнопки ОК: (465, 1329). */
export const RunDialog: React.FC<{ at: number; typeAt: number; closeAt: number; command: string }> = ({ at, typeAt, closeAt, command }) => {
  const f = useCurrentFrame();
  if (f >= closeAt) return null;
  return (
    <Win x={30} y={960} w={880} h={430} title="Выполнить" at={at}>
      <Box x={30} y={24} w={800} h={90} style={{ fontSize: 26, lineHeight: '38px' }}>Введите имя программы, папки или документа, которые требуется открыть.</Box>
      <Box x={30} y={146} w={110} h={60} style={{ fontSize: 28, lineHeight: '60px' }}>Открыть:</Box>
      <Box x={160} y={142} w={680} h={70} style={{ border: `3px solid ${BLUE}`, fontSize: 36, lineHeight: '62px', paddingLeft: 14, fontFamily: MONO }}>
        {typed(command, f, typeAt, 5)}<span style={{ opacity: f % 60 < 30 ? 1 : 0 }}>|</span>
      </Box>
      <Button x={350} y={272} w={170} label="ОК" primary />
      <Button x={540} y={272} w={170} label="Отмена" />
    </Win>
  );
};

export const Keys: React.FC<{ keys: string[]; from: number; to: number; y?: number }> = ({ keys, from, to, y = 760 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <Box x={0} y={y} w={1080} h={150} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, zIndex: 30, opacity: ramp(f, from) }}>
      {keys.map((k, i) => (
        <React.Fragment key={k}>
          {i > 0 && <span style={{ color: '#fff', fontSize: 56, textShadow: '0 2px 8px #000' }}>+</span>}
          <span style={{ minWidth: 130, padding: '0 28px', height: 120, lineHeight: '120px', textAlign: 'center', fontSize: 52, fontWeight: 700, color: '#111', background: '#f4f4f5', borderRadius: 14, borderBottom: '10px solid #9ca3af', boxShadow: '0 16px 30px rgba(0,0,0,.45)' }}>{k}</span>
        </React.Fragment>
      ))}
    </Box>
  );
};

export type Point = [frame: number, x: number, y: number, click?: boolean];

export const Cursor: React.FC<{ path: Point[] }> = ({ path }) => {
  const f = useCurrentFrame();
  let [, x, y] = path[0];
  for (let i = 1; i < path.length; i++) {
    const [t1, x1, y1] = path[i];
    const t0 = Math.max(path[i - 1][0], t1 - 40); // движение занимает не дольше 2/3 с
    if (f >= t0) {
      const p = interpolate(f, [t0, Math.max(t1, t0 + 1)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      x += (x1 - x) * p;
      y += (y1 - y) * p;
    }
  }
  const click = path.find((p) => p[3] && f >= p[0] && f < p[0] + 24);
  return (
    <>
      {click && <Box x={click[1] - 45} y={click[2] - 45} w={90} h={90} style={{ borderRadius: 90, border: '6px solid #fde047', zIndex: 39, opacity: 1 - (f - click[0]) / 24, transform: `scale(${0.3 + (f - click[0]) / 24})` }} />}
      <svg width="56" height="78" viewBox="0 0 20 28" style={{ position: 'absolute', left: x, top: y, zIndex: 40 }}>
        <path d="M1 1v21l5-5 4 10 4-2-4-9h8z" fill="#fff" stroke="#000" strokeWidth="1.4" />
      </svg>
    </>
  );
};
