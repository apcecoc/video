import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const FPS = 60;
export const INTRO_FRAMES = 540; // 9s
export const FACT_FRAMES = 840; // 14s * 5 = 70s
export const OUTRO_FRAMES = 480; // 8s

type SketchKind = 'window' | 'folder' | 'gear' | 'shield' | 'terminal';

type FactItem = {
  id: string;
  badge: string;
  title: string;
  command: string;
  subtitle: string;
  details: string[];
  accent: string;
  sketch: SketchKind;
};

const FACTS: FactItem[] = [
  {
    id: 'fact1',
    badge: 'ФАКТ 1',
    title: 'Ветки долгой поддержки',
    command: 'winver  // LTSC / Enterprise',
    subtitle: 'Виндовс 10 получила ветки долгой поддержки вроде LTSC.',
    details: [
      'winver показывает точную сборку и редакцию',
      'Меньше фоновых изменений — выше предсказуемость',
    ],
    accent: '#38bdf8',
    sketch: 'window',
  },
  {
    id: 'fact2',
    badge: 'ФАКТ 2',
    title: 'Скрытая папка GodMode',
    command: 'GodMode.{ED7BA470-8E54-465E-825C-99712043E01C}',
    subtitle: 'Сотни настроек в одном списке без сторонних программ.',
    details: [
      'Плоский каталог параметров для быстрого поиска',
      'Не требует установки сторонних твикеров',
    ],
    accent: '#a78bfa',
    sketch: 'folder',
  },
  {
    id: 'fact3',
    badge: 'ФАКТ 3',
    title: 'Классика рядом с Параметрами',
    command: 'Win + R  ->  control / ncpa.cpl',
    subtitle: 'Старые оснастки открываются быстрее вложенных меню.',
    details: [
      'ncpa.cpl — мгновенный доступ к сетевым адаптерам',
      'control — классическая панель управления',
    ],
    accent: '#f59e0b',
    sketch: 'gear',
  },
  {
    id: 'fact4',
    badge: 'ФАКТ 4',
    title: 'Песочница и проверка файлов',
    command: 'sfc /scannow  &  Windows Sandbox',
    subtitle: 'Изолированная среда и проверка целостности системы.',
    details: [
      'sfc /scannow проверяет защищённые файлы',
      'Sandbox поднимает временное окно без ручной VM',
    ],
    accent: '#fb7185',
    sketch: 'shield',
  },
  {
    id: 'fact5',
    badge: 'ФАКТ 5',
    title: 'Нативный Linux в WSL',
    command: 'wsl --install  ->  grep -rn "ERR" .',
    subtitle: 'Bash и привычные утилиты работают рядом с окнами.',
    details: [
      'Удобный мост между GUI и консолью',
      'Быстрый разбор логов и скриптов',
    ],
    accent: '#34d399',
    sketch: 'terminal',
  },
];

export const TOTAL_DURATION_FRAMES =
  INTRO_FRAMES + FACTS.length * FACT_FRAMES + OUTRO_FRAMES;

const SketchBackdrop: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 120) * 14;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, #17191f 0%, #101217 55%, #0b0d12 100%)`,
      }}
    >
      {/* Мягкий бумажно-графитовый набросок без жёсткой сетки */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.22,
          transform: `translateY(${drift}px)`,
        }}
      >
        <path
          d="M 110 280 C 310 220, 740 240, 960 310 L 940 760 C 710 710, 340 740, 120 790 Z"
          fill="none"
          stroke={accent}
          strokeWidth="3"
          strokeDasharray="18 10"
        />
        <path
          d="M 160 1220 Q 540 1120 920 1240 L 890 1680 Q 520 1620 150 1710 Z"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="2.5"
          strokeDasharray="10 14"
        />
        <circle cx="880" cy="420" r="190" fill={accent} opacity="0.12" />
        <circle cx="210" cy="1460" r="240" fill="#f8fafc" opacity="0.06" />
      </svg>
    </AbsoluteFill>
  );
};

const WindowSketch: React.FC<{ kind: SketchKind; accent: string }> = ({ kind, accent }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, 55], [1, 0], { extrapolateRight: 'clamp' });
  const floatY = Math.sin(frame / 28) * 6;

  return (
    <div
      style={{
        height: 250,
        marginBottom: 32,
        borderRadius: 28,
        background: 'rgba(255, 250, 240, 0.04)',
        border: '1.5px solid rgba(248, 250, 252, 0.16)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translateY(${floatY}px)`,
      }}
    >
      <svg width="780" height="190" viewBox="0 0 780 190">
        {/* Эскиз окна Windows 10 с «от руки» контуром */}
        <path
          d="M 165 24 L 615 20 L 622 166 L 158 170 Z"
          fill="rgba(15,23,42,0.72)"
          stroke="#f8fafc"
          strokeWidth="3.5"
          strokeDasharray="960"
          strokeDashoffset={draw * 960}
        />
        <line x1="160" y1="62" x2="620" y2="60" stroke="#94a3b8" strokeWidth="2.5" />
        <circle cx="192" cy="42" r="6" fill={accent} />
        <circle cx="214" cy="42" r="6" fill="#cbd5e1" />
        <circle cx="236" cy="42" r="6" fill="#64748b" />

        {kind === 'window' && (
          <g transform="translate(340, 80)">
            <polygon points="0,12 46,6 46,44 0,46" fill={accent} opacity="0.85" />
            <polygon points="52,5 104,0 104,44 52,44" fill={accent} opacity="0.65" />
            <polygon points="0,52 46,50 46,88 0,82" fill={accent} opacity="0.55" />
            <polygon points="52,50 104,50 104,94 52,88" fill={accent} opacity="0.95" />
          </g>
        )}
        {kind === 'folder' && (
          <path
            d="M 300 92 L 365 92 L 385 110 L 490 110 L 484 156 L 306 156 Z"
            fill={accent + '33'}
            stroke={accent}
            strokeWidth="3.5"
          />
        )}
        {kind === 'gear' && (
          <g transform="translate(390, 114)">
            <circle r="34" fill="none" stroke={accent} strokeWidth="7" strokeDasharray="14 9" />
            <circle r="13" fill="#f8fafc" />
          </g>
        )}
        {kind === 'shield' && (
          <path
            d="M 390 74 L 442 94 L 430 144 L 390 164 L 350 144 L 338 94 Z"
            fill={accent + '33'}
            stroke={accent}
            strokeWidth="3.5"
          />
        )}
        {kind === 'terminal' && (
          <g transform="translate(230, 86)">
            <polyline
              points="0,0 32,26 0,52"
              fill="none"
              stroke={accent}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="52" y1="52" x2="128" y2="52" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
};

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const fadeOut = interpolate(frame, [INTRO_FRAMES - 45, INTRO_FRAMES], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 72, opacity: fadeOut }}>
      <Audio src={staticFile('audio/intro.mp3')} />
      <WindowSketch kind="window" accent="#38bdf8" />
      <div
        style={{
          fontSize: 32,
          letterSpacing: 6,
          textTransform: 'uppercase',
          color: '#38bdf8',
          fontWeight: 800,
          marginBottom: 20,
          opacity: pop,
        }}
      >
        WINDOWS 10 • 60 FPS
      </div>
      <div
        style={{
          fontSize: 102,
          fontWeight: 900,
          color: '#f8fafc',
          textAlign: 'center',
          lineHeight: 1.06,
          transform: `scale(${interpolate(pop, [0, 1], [0.88, 1])})`,
        }}
      >
        5 фактов
        <br />
        <span style={{ color: '#34d399' }}>о системе</span>
      </div>
      <div style={{ marginTop: 34, fontSize: 36, color: '#cbd5e1', textAlign: 'center' }}>
        наброски и скрытые команды
      </div>
    </AbsoluteFill>
  );
};

const FactScene: React.FC<{ fact: FactItem; index: number }> = ({ fact, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame, fps, config: { damping: 15, stiffness: 105 } });
  const fadeOut = interpolate(frame, [FACT_FRAMES - 45, FACT_FRAMES], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const typedLen = Math.floor(
    interpolate(frame, [24, 130], [0, fact.command.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        padding: '0 64px',
        opacity: cardIn * fadeOut,
        transform: `translateY(${interpolate(cardIn, [0, 1], [60, 0])}px)`,
      }}
    >
      <Audio src={staticFile(`audio/${fact.id}.mp3`)} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18 }}>
        <div
          style={{
            fontSize: 26,
            fontWeight: 800,
            color: '#0b0d12',
            background: fact.accent,
            padding: '8px 20px',
            borderRadius: 999,
          }}
        >
          {fact.badge}
        </div>
        <div style={{ fontSize: 28, color: '#94a3b8', fontWeight: 700 }}>0{index + 1} / 05</div>
      </div>

      <div style={{ fontSize: 54, fontWeight: 900, color: '#f8fafc', lineHeight: 1.15, marginBottom: 28 }}>
        {fact.title}
      </div>

      <WindowSketch kind={fact.sketch} accent={fact.accent} />

      <div
        style={{
          background: 'rgba(15, 23, 42, 0.88)',
          borderRadius: 28,
          border: `2px solid ${fact.accent}66`,
          padding: '32px 34px',
          boxShadow: `0 24px 80px -24px ${fact.accent}55`,
        }}
      >
        <div
          style={{
            fontSize: 30,
            color: fact.accent,
            fontFamily: 'monospace',
            marginBottom: 20,
            wordBreak: 'break-word',
          }}
        >
          &gt; {fact.command.slice(0, typedLen)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {fact.details.map((d) => (
            <div key={d} style={{ fontSize: 28, color: '#e2e8f0', lineHeight: 1.35 }}>
              • {d}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          marginTop: 34,
          padding: '22px 28px',
          borderRadius: 20,
          background: 'rgba(11, 13, 18, 0.86)',
          border: '1px solid rgba(248, 250, 252, 0.16)',
          fontSize: 29,
          color: '#e2e8f0',
          textAlign: 'center',
          lineHeight: 1.35,
        }}
      >
        {fact.subtitle}
      </div>
    </AbsoluteFill>
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: 72,
        opacity: pop,
        transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
      }}
    >
      <Audio src={staticFile('audio/outro.mp3')} />
      <div style={{ fontSize: 84, fontWeight: 900, color: '#f8fafc', textAlign: 'center' }}>
        Сохраняй
        <br />
        <span style={{ color: '#38bdf8' }}>winver &amp; dxdiag</span>
      </div>
    </AbsoluteFill>
  );
};

export const Win10Facts: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = (frame / durationInFrames) * 100;

  let accent = '#38bdf8';
  if (frame >= INTRO_FRAMES && frame < INTRO_FRAMES + FACTS.length * FACT_FRAMES) {
    const idx = Math.floor((frame - INTRO_FRAMES) / FACT_FRAMES);
    accent = FACTS[idx]?.accent ?? '#38bdf8';
  }

  return (
    <AbsoluteFill style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <SketchBackdrop accent={accent} />

      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 48,
          right: 48,
          height: 8,
          background: 'rgba(255,255,255,0.12)',
          borderRadius: 999,
          overflow: 'hidden',
          zIndex: 10,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${accent}, #34d399)`,
          }}
        />
      </div>

      <Sequence from={0} durationInFrames={INTRO_FRAMES}>
        <IntroScene />
      </Sequence>

      {FACTS.map((fact, idx) => (
        <Sequence key={fact.id} from={INTRO_FRAMES + idx * FACT_FRAMES} durationInFrames={FACT_FRAMES}>
          <FactScene fact={fact} index={idx} />
        </Sequence>
      ))}

      <Sequence from={INTRO_FRAMES + FACTS.length * FACT_FRAMES} durationInFrames={OUTRO_FRAMES}>
        <OutroScene />
      </Sequence>
    </AbsoluteFill>
  );
};
