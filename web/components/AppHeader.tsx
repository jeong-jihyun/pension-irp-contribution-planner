// 상단 헤더: 녹색→남색 그라데이션, 아래쪽 웨이브, 장식용 물방울
const DROPS = [
  { x: 82, y: 18, s: 26, o: 0.34 },
  { x: 90, y: 52, s: 14, o: 0.26 },
  { x: 72, y: 60, s: 9, o: 0.3 },
  { x: 62, y: 14, s: 11, o: 0.24 },
];

function Drop({ x, y, s, o }: { x: number; y: number; s: number; o: number }) {
  return (
    <svg className="drop" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s * 1.3, opacity: o }} viewBox="0 0 20 26" aria-hidden="true">
      <path d="M10 0C10 0 0 11.5 0 17a10 10 0 0 0 20 0C20 11.5 10 0 10 0z" fill="#fff" />
      <ellipse cx="6.5" cy="17" rx="2" ry="3.2" fill="#ffffff" opacity=".55" />
    </svg>
  );
}

export default function AppHeader({ eyebrow, title, desc }: { eyebrow?: string; title: string; desc?: string }) {
  return (
    <header className="app-header">
      {DROPS.map((d, i) => <Drop key={i} {...d} />)}
      <div className="app-header-text">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
      <svg className="wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 50 C 240 95 480 5 720 40 S 1200 90 1440 35 L1440 90 L0 90 Z" fill="var(--canvas)" opacity=".45" />
        <path d="M0 62 C 260 20 520 100 760 60 S 1180 25 1440 66 L1440 90 L0 90 Z" fill="var(--canvas)" />
      </svg>
    </header>
  );
}

export function Notice({ title = "안내", children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="notice" role="note">
      <strong>{title}</strong>
      {children}
    </div>
  );
}
