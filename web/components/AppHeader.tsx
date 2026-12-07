// 상단 헤더: 녹색→남색 그라데이션, 아래쪽 웨이브, 장식용 원(크기·투명도·채움이 제각각)
// x·y는 헤더 기준 %, s는 지름(px), line은 테두리만 있는 원
const CIRCLES = [
  { x: 84, y: 8, s: 46, o: 0.18 },
  { x: 92, y: 46, s: 18, o: 0.3 },
  { x: 74, y: 52, s: 10, o: 0.38 },
  { x: 66, y: 10, s: 22, o: 0.22, line: true },
  { x: 58, y: 44, s: 6, o: 0.45 },
  { x: 96, y: 14, s: 8, o: 0.35, line: true },
  { x: 78, y: 26, s: 14, o: 0.14 },
  { x: 88, y: 70, s: 30, o: 0.16, line: true },
  { x: 50, y: 18, s: 4, o: 0.5 },
];

function Circle({ x, y, s, o, line }: { x: number; y: number; s: number; o: number; line?: boolean }) {
  return (
    <span
      className={line ? "bubble line" : "bubble"}
      style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, opacity: o }}
      aria-hidden="true"
    />
  );
}

export default function AppHeader({ eyebrow, title, desc }: { eyebrow?: string; title: string; desc?: string }) {
  return (
    <header className="app-header">
      {CIRCLES.map((c, i) => <Circle key={i} {...c} />)}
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
