"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadLast, readiness, totals, type LastPlan } from "@/lib/lastPlan";
import { ACCOUNT_TYPES } from "@/lib/draft";
import { DEFAULT_TAX_RULE } from "@/lib/engine";
import { won, pct, koreanWon, dateKo } from "@/lib/format";

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div className="progress-block">
      <div className="row-between"><span className="kpi-sub">{label}</span><strong className="progress-num">{pct(value, 0)}</strong></div>
      <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}>
        <span style={{ width: `${Math.max(value * 100, 2)}%` }} />
      </div>
    </div>
  );
}

export default function ResultView() {
  const [last, setLast] = useState<LastPlan | null | undefined>(undefined);
  useEffect(() => setLast(loadLast()), []);
  // ?print=1 이면 화면이 그려진 뒤 인쇄 창(PDF 저장) 열기
  useEffect(() => {
    if (last && new URLSearchParams(window.location.search).get("print") === "1") {
      const t = setTimeout(() => window.print(), 400);
      return () => clearTimeout(t);
    }
  }, [last]);

  if (last === undefined) return <div className="card skeleton" aria-busy="true">입력값을 바탕으로 계산 중…</div>;
  if (last === null)
    return (
      <section className="card empty-state">
        <h2>아직 계산한 계획이 없습니다</h2>
        <p className="kpi-sub">설계 탭에서 나이·연금 현황·목표를 입력하면 결과가 여기에 표시됩니다.</p>
        <Link className="btn" href="/plan">내 은퇴 계획 계산하기 →</Link>
      </section>
    );

  const { result: r, profile: p, draft: d } = last;
  const t = totals(d);
  const years = r.months / 12;
  const extraCap = d.extra_capacity ?? 0;

  return (
    <>
      <div className="grid-desktop-2">
        <section className="card kpi-hero">
          <div className="kpi-label">목표 달성에 필요한 월 적립액(예상)</div>
          <div className="kpi-value">{won(r.required_monthly)}</div>
          <div className="kpi-sub">
            {r.extra_monthly > 0
              ? <>지금 월 {won(p.monthly_now)} → <strong>월 {won(r.extra_monthly)} 더</strong> 필요</>
              : <>지금 월 {won(p.monthly_now)} 납입으로 목표 도달 예상</>}
          </div>
          <div className="pill">은퇴 {p.retire_age}세 · 남은 기간 {Number.isInteger(years) ? years : years.toFixed(1)}년 · {r.pay_months / 12}년간 수령 가정</div>
        </section>
        <section className="card">
          <Progress value={readiness(r)} label="목표 대비 예상 준비율 (지금 방식 유지 시)" />
          <p className="kpi-sub" style={{ marginTop: 8 }}>
            {r.shortfall > 0 ? <>필요자금보다 <strong>{koreanWon(r.shortfall)}</strong> 부족할 것으로 예상됩니다. 목표·기간·가정을 조정해 비교해 보세요.</> : "현재 납입을 유지하면 필요자금에 도달할 것으로 예상됩니다."}
          </p>
          {extraCap > 0 && r.extra_monthly > 0 && (
            <p className="kpi-sub cap-line">
              추가로 낼 수 있는 월 {won(extraCap)}은 더 필요한 금액의 <strong>{pct(Math.min(extraCap / r.extra_monthly, 9.99), 0)}</strong>
              {extraCap >= r.extra_monthly ? " — 충분합니다" : ` — 월 ${won(r.extra_monthly - extraCap)} 차이`}
            </p>
          )}
        </section>
      </div>

      <h2 className="section-title">자세히 보기</h2>
      <div className="kpi-grid">
        <section className="card"><div className="kpi-label">은퇴 시점 목표 월 연금</div><div className="kpi-value">{won(r.target_then)}</div><div className="kpi-sub">오늘 {won(p.target_monthly_today)} · 물가 {pct(p.inflation)} 반영</div></section>
        <section className="card"><div className="kpi-label">은퇴 시 필요자금</div><div className="kpi-value">{koreanWon(r.need)}</div><div className="kpi-sub">{r.pay_months / 12}년간 받기 위한 금액 · 은퇴 후 수익률 {pct(p.post_return_rate)}</div></section>
        <section className="card"><div className="kpi-label">지금 방식 유지 시 예상 자금</div><div className="kpi-value">{koreanWon(r.fv_now)}</div><div className="kpi-sub">잔액 {koreanWon(p.balance)} + 월 {won(p.monthly_now)} · 수익률 {pct(p.return_rate)}</div></section>
        <section className="card"><div className="kpi-label">부족액</div><div className="kpi-value" style={{ color: r.shortfall > 0 ? "var(--warning-text)" : "var(--emerald-dark)" }}>{r.shortfall > 0 ? koreanWon(r.shortfall) : "없음"}</div><div className="kpi-sub">필요자금 − 예상 자금</div></section>
      </div>

      <Link href="/tax" className="card link-card">
        <span>
          <span className="kpi-label">예상 세액공제(연, 설정 예시 기준)</span><br />
          <strong className="kpi-mid">{won(r.credit)}</strong>
          <span className="kpi-sub"> · 공제율 {pct(r.credit_rate)} · 필요 적립액 기준</span>
        </span>
        <span aria-hidden="true">›</span>
      </Link>

      {r.warnings.length > 0 && (
        <div className="notice" role="note">
          <strong>확인해 주세요</strong>
          <ul className="plain-list">{r.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
      )}

      <h2 className="section-title">계산에 쓴 가정</h2>
      <section className="card assume">
        <div className="assume-row">
          <div><span className="kpi-label">기본정보</span><p>현재 {p.age}세 · 은퇴 {p.retire_age}세 · 기대수명 {p.life_age}세 · 연봉 {koreanWon(p.salary)}</p></div>
          <Link className="btn-text" href="/plan?step=1">가정 바꾸기</Link>
        </div>
        <div className="assume-row">
          <div>
            <span className="kpi-label">연금 현황</span>
            <p>{d.accounts.length ? d.accounts.map((a) => `${a.name || ACCOUNT_TYPES[a.type].label} ${koreanWon(a.balance ?? 0)}(월 ${won(a.monthly ?? 0)})`).join(" · ") : "계좌 없음(0원)"}</p>
            <p className="kpi-sub">합계 {koreanWon(t.balance)} · 월 {won(t.monthly)}</p>
          </div>
          <Link className="btn-text" href="/plan?step=2">가정 바꾸기</Link>
        </div>
        <div className="assume-row">
          <div><span className="kpi-label">은퇴 목표</span><p>월 {won(p.target_monthly_today)}(현재 가치) · 물가 {pct(p.inflation)} · 수익률 {pct(p.return_rate)} · 은퇴 후 {pct(p.post_return_rate)}</p></div>
          <Link className="btn-text" href="/plan?step=3">가정 바꾸기</Link>
        </div>
      </section>

      <div className="btn-row">
        <Link className="btn secondary" href="/simulation">시뮬레이션에서 비교하기</Link>
        <Link className="btn ghost" href="/me#save">이 계산 저장</Link>
      </div>
      <p className="meta-line">계산 {dateKo(last.at)} · 엔진 v{last.engine} · 세액공제 설정 {DEFAULT_TAX_RULE.version}(예시) · 월말 납입 가정</p>
    </>
  );
}
