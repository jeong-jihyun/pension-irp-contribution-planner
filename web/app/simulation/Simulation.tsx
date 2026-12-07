"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { plan, projection, type Profile } from "@/lib/engine";
import { loadLast, computeAndSave, readiness, type LastPlan } from "@/lib/lastPlan";
import { saveDraft } from "@/lib/draft";
import { won, pct, koreanWon } from "@/lib/format";

const DELTAS = [
  { d: -0.02, key: "low", name: "보수적", line: "6 5" },
  { d: 0, key: "base", name: "기준", line: "" },
  { d: 0.02, key: "high", name: "낙관적", line: "2 5" },
] as const;

function Slider({ label, value, min, max, step, show, onChange }: { label: string; value: number; min: number; max: number; step: number; show: string; onChange: (v: number) => void }) {
  return (
    <div className="slider">
      <div className="row-between"><label>{label}</label><strong>{show}</strong></div>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label} aria-valuetext={show} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/** 짧은 금액 눈금(억/만) */
const tick = (v: number) => (v >= 1e8 ? `${(v / 1e8).toFixed(v >= 1e9 ? 0 : 1).replace(/\.0$/, "")}억` : v >= 1e4 ? `${Math.round(v / 1e4)}만` : "0");

function Chart({ p, need }: { p: Profile; need: number }) {
  const series = DELTAS.map((s) => ({ ...s, pts: projection({ ...p, return_rate: Math.max(p.return_rate + s.d, -0.5) }) }));
  const W = 360, H = 220, L = 40, R = 8, T = 16, B = 24;
  const maxV = Math.max(need, ...series.flatMap((s) => s.pts.map((x) => x.value))) * 1.08 || 1;
  const x = (age: number) => L + ((age - p.age) / (p.retire_age - p.age)) * (W - L - R);
  const y = (v: number) => T + (1 - v / maxV) * (H - T - B);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * maxV);
  const span = p.retire_age - p.age;
  const stepAge = span <= 10 ? 2 : span <= 25 ? 5 : 10;
  const xTicks: number[] = [];
  for (let a = p.age; a < p.retire_age; a += stepAge) xTicks.push(a);
  xTicks.push(p.retire_age);
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`나이별 예상 잔액 그래프. 은퇴 시 기준 ${koreanWon(series[1].pts.at(-1)!.value)}, 필요자금 ${koreanWon(need)}. 아래 표에 같은 값이 있습니다.`}>
        {yTicks.map((v) => (
          <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="grid" /><text x={L - 6} y={y(v) + 4} textAnchor="end" className="axis">{tick(v)}</text></g>
        ))}
        {xTicks.map((a) => <text key={a} x={x(a)} y={H - 8} textAnchor="middle" className="axis">{Math.round(a)}세</text>)}
        <line x1={L} x2={W - R} y1={y(need)} y2={y(need)} className="need" />
        <text x={W - R} y={y(need) - 6} textAnchor="end" className="need-label">필요자금 {tick(need)}</text>
        {series.map((s) => (
          <polyline key={s.key} className={`ln ln-${s.key}`} strokeDasharray={s.line || undefined} fill="none"
            points={s.pts.map((q) => `${x(q.age).toFixed(1)},${y(q.value).toFixed(1)}`).join(" ")} />
        ))}
      </svg>
      <figcaption className="legend">
        {series.map((s) => (
          <span key={s.key}><svg width="26" height="8" aria-hidden="true"><line x1="0" x2="26" y1="4" y2="4" className={`ln ln-${s.key}`} strokeDasharray={s.line || undefined} /></svg>{s.name}({pct(Math.max(p.return_rate + s.d, -0.5))})</span>
        ))}
        <span><svg width="26" height="8" aria-hidden="true"><line x1="0" x2="26" y1="4" y2="4" className="need" /></svg>필요자금</span>
      </figcaption>
      <details className="chart-table">
        <summary>표로 보기</summary>
        <table className="tbl">
          <thead><tr><th>나이</th>{series.map((s) => <th key={s.key}>{s.name}</th>)}</tr></thead>
          <tbody>
            {xTicks.map((a) => (
              <tr key={a}><td>{Math.round(a)}세</td>{series.map((s) => {
                const q = s.pts.reduce((b, c) => (Math.abs(c.age - a) < Math.abs(b.age - a) ? c : b));
                return <td key={s.key}>{koreanWon(q.value)}</td>;
              })}</tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

export default function Simulation() {
  const [last, setLast] = useState<LastPlan | null | undefined>(undefined);
  const [adj, setAdj] = useState<Profile | null>(null);
  const [sel, setSel] = useState<number>(0);
  const [saved, setSaved] = useState(false);
  useEffect(() => { const l = loadLast(); setLast(l); if (l) setAdj(l.profile); }, []);

  const results = useMemo(() => (adj ? DELTAS.map((s) => ({ ...s, r: plan({ ...adj, return_rate: Math.max(adj.return_rate + s.d, -0.5) }) })) : []), [adj]);

  if (last === undefined) return <div className="card skeleton" aria-busy="true">불러오는 중…</div>;
  if (!last || !adj)
    return (
      <section className="card empty-state">
        <h2>비교할 계산이 없습니다</h2>
        <p className="kpi-sub">설계 탭에서 먼저 계산하면 가정별 결과를 비교할 수 있습니다.</p>
        <Link className="btn" href="/plan">내 은퇴 계획 계산하기 →</Link>
      </section>
    );

  const base = last.profile;
  const changed = (["return_rate", "inflation", "retire_age", "monthly_now"] as const).some((k) => adj[k] !== base[k]);
  const cur = results.find((s) => s.d === sel)!;
  const set = (patch: Partial<Profile>) => { setAdj({ ...adj, ...patch }); setSaved(false); };

  const saveAssumption = () => {
    const d = { ...last.draft, return_rate: +(adj.return_rate * 100).toFixed(2), inflation: +(adj.inflation * 100).toFixed(2), retire_age: adj.retire_age, high_rate_ok: adj.return_rate > 0.1 };
    saveDraft(d);
    const nl = computeAndSave(d);
    setLast(nl);
    setAdj({ ...nl.profile, monthly_now: adj.monthly_now });
    setSaved(true);
  };

  return (
    <>
      <h2 className="section-title">수익률 가정별 필요 월 적립액</h2>
      <div className="scenario-grid" role="radiogroup" aria-label="시나리오 선택">
        {results.map((s) => (
          <button key={s.key} type="button" role="radio" aria-checked={sel === s.d} className={sel === s.d ? "card scenario on" : "card scenario"} onClick={() => setSel(s.d)}>
            <span className="kpi-label">{s.name}{s.d === 0 ? "" : ` ${s.d > 0 ? "+" : "−"}2%p`}</span>
            <span className="sc-rate">수익률 {pct(Math.max(adj.return_rate + s.d, -0.5))}</span>
            <strong className="sc-val">{won(s.r.required_monthly)}</strong>
            <span className="kpi-sub">준비율 {pct(readiness(s.r), 0)}</span>
          </button>
        ))}
      </div>

      <section className="card" aria-live="polite">
        <h2>{cur.name} 가정 상세</h2>
        <div className="detail-list">
          <div><span>필요 월 적립액</span><strong>{won(cur.r.required_monthly)}</strong></div>
          <div><span>지금보다 더 필요</span><strong>{cur.r.extra_monthly ? `월 ${won(cur.r.extra_monthly)}` : "없음"}</strong></div>
          <div><span>은퇴 시 필요자금</span><strong>{koreanWon(cur.r.need)}</strong></div>
          <div><span>월 {won(adj.monthly_now)} 유지 시 예상 자금</span><strong>{koreanWon(cur.r.fv_now)}</strong></div>
          <div><span>부족액</span><strong>{cur.r.shortfall ? koreanWon(cur.r.shortfall) : "없음"}</strong></div>
        </div>
        {cur.r.warnings.length > 0 && <ul className="plain-list warn-text">{cur.r.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
      </section>

      <div className="grid-desktop-2">
        <section className="card">
          <h2>나이별 예상 잔액 (월 {won(adj.monthly_now)} 유지)</h2>
          <Chart p={adj} need={results[1].r.need} />
        </section>
        <section className="card">
          <div className="row-between"><h2>가정 조절</h2>{changed && <button type="button" className="btn-text" onClick={() => { setAdj(base); setSaved(false); }}>처음 값으로</button>}</div>
          <p className="kpi-sub">움직이면 바로 다시 계산합니다. 저장하기 전에는 원래 계획이 바뀌지 않습니다.</p>
          <Slider label="적립 기간 수익률(기준)" value={+(adj.return_rate * 100).toFixed(1)} min={-2} max={12} step={0.5} show={pct(adj.return_rate)} onChange={(v) => set({ return_rate: v / 100 })} />
          <Slider label="물가상승률" value={+(adj.inflation * 100).toFixed(1)} min={0} max={5} step={0.5} show={pct(adj.inflation)} onChange={(v) => set({ inflation: v / 100 })} />
          <Slider label="은퇴 나이" value={adj.retire_age} min={base.age + 1} max={Math.min(base.life_age - 1, 75)} step={1} show={`${adj.retire_age}세`} onChange={(v) => set({ retire_age: v })} />
          <Slider label="월 납입액(그래프·예상 자금)" value={adj.monthly_now} min={0} max={Math.max(3_000_000, Math.ceil(results[1].r.required_monthly * 1.5 / 100_000) * 100_000)} step={10_000} show={won(adj.monthly_now)} onChange={(v) => set({ monthly_now: v })} />
          {adj.return_rate > 0.1 && <p className="field-error">수익률 10% 초과는 낙관적인 가정입니다</p>}
          <div className="btn-row">
            <button type="button" className="btn" disabled={!changed || saved} onClick={saveAssumption}>{saved ? "저장했습니다 ✓" : "이 가정으로 저장"}</button>
          </div>
          {adj.monthly_now !== last.profile.monthly_now && <p className="hint">월 납입액은 계좌별로 입력돼 있어 저장되지 않습니다. 바꾸려면 <Link href="/plan?step=2">설계 › 연금 현황</Link>에서 수정해 주세요.</p>}
        </section>
      </div>
    </>
  );
}
