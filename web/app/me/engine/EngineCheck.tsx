"use client";
import { useEffect, useState } from "react";
import { plan, scenarios, DEFAULT_TAX_RULE, ENGINE_VERSION, type Profile, type PlanResult } from "@/lib/engine";

const won = (v: number) => `${v.toLocaleString("ko-KR")}원`;
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

type Check = { total: number; ok: number; fails: number[]; ms: number };

export default function EngineCheck() {
  const [check, setCheck] = useState<Check | null>(null);
  const [sample, setSample] = useState<{ p: Profile; r: PlanResult; py: PlanResult; s: [number, number][] } | null>(null);

  useEffect(() => {
    import("@/tests/golden.json").then((m) => {
      const cases = (m.default as any).cases as { input: Profile; plan: PlanResult; scenarios: [number, number][] }[];
      const t0 = performance.now();
      const fails: number[] = [];
      cases.forEach((c, i) => {
        const same = JSON.stringify(plan(c.input)) === JSON.stringify(c.plan) && JSON.stringify(scenarios(c.input)) === JSON.stringify(c.scenarios);
        if (!same) fails.push(i);
      });
      setCheck({ total: cases.length, ok: cases.length - fails.length, fails, ms: performance.now() - t0 });
      const p = cases[0].input;
      setSample({ p, r: plan(p), py: cases[0].plan, s: scenarios(p) });
    });
  }, []);

  return (
    <>
      <section className="card" aria-live="polite">
        <h2>파이썬 엔진과 결과 비교</h2>
        {!check ? <p className="placeholder">이 브라우저에서 계산 중…</p> : (
          <>
            <div className="kpi-value" style={{ color: check.fails.length ? "var(--danger)" : "var(--emerald-dark)" }}>
              {check.ok} / {check.total}건 일치
            </div>
            <p className="kpi-sub">
              {check.fails.length ? `불일치 ${check.fails.length}건: ${check.fails.slice(0, 10).join(", ")}` : "필요 월 적립액·필요자금·세액공제·경고·수익률 ±2%p 비교까지 한 원도 차이 없음"}
              {" · "}계산 {check.ms.toFixed(0)}ms
            </p>
          </>
        )}
      </section>

      {sample && (
        <section className="card">
          <h2>예시 입력 계산 결과</h2>
          <p className="kpi-sub">40세 · 60세 은퇴 · 90세까지 · 연봉 6,000만원 · 잔액 2,000만원 · 월 30만원 · 수익률 5% · 은퇴 후 3% · 물가 2% · 목표 월 200만원(현재 가치)</p>
          <table className="tbl">
            <thead><tr><th>항목</th><th>웹(브라우저)</th><th>파이썬</th></tr></thead>
            <tbody>
              {([
                ["필요 월 적립액", won(sample.r.required_monthly), won(sample.py.required_monthly)],
                ["추가로 필요한 월 적립액", won(sample.r.extra_monthly), won(sample.py.extra_monthly)],
                ["은퇴 시점 목표 월 연금", won(sample.r.target_then), won(sample.py.target_then)],
                ["은퇴 시 필요자금", won(sample.r.need), won(sample.py.need)],
                ["지금 방식 유지 시 예상 자금", won(sample.r.fv_now), won(sample.py.fv_now)],
                ["부족액", won(sample.r.shortfall), won(sample.py.shortfall)],
                ["예상 세액공제(연)", `${won(sample.r.credit)} (${pct(sample.r.credit_rate)})`, `${won(sample.py.credit)} (${pct(sample.py.credit_rate)})`],
              ] as const).map(([k, a, b]) => (
                <tr key={k}><td>{k}</td><td>{a}</td><td className={a === b ? "same" : "diff"}>{b}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="kpi-sub" style={{ marginTop: 8 }}>
            수익률 −2%p / 기준 / +2%p 필요 월 적립액: {sample.s.map(([, v]) => won(v)).join(" / ")}
          </p>
        </section>
      )}

      <section className="card">
        <h2>적용 설정</h2>
        <p className="kpi-sub">
          계산엔진 v{ENGINE_VERSION} · 세액공제 설정 {DEFAULT_TAX_RULE.version} ({DEFAULT_TAX_RULE.basis}) · 합산 한도 {won(DEFAULT_TAX_RULE.credit_limit_total)} · 공제율 {pct(DEFAULT_TAX_RULE.credit_rate_low)}/{pct(DEFAULT_TAX_RULE.credit_rate_high)} (연봉 {won(DEFAULT_TAX_RULE.salary_split)} 기준)
        </p>
      </section>
    </>
  );
}
