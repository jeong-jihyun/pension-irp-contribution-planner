"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadLast, type LastPlan } from "@/lib/lastPlan";
import { taxDetail } from "@/lib/tax";
import { won, pct, koreanWon } from "@/lib/format";

export default function TaxView() {
  const [last, setLast] = useState<LastPlan | null | undefined>(undefined);
  useEffect(() => setLast(loadLast()), []);

  if (last === undefined) return <div className="card skeleton" aria-busy="true">불러오는 중…</div>;
  if (!last)
    return (
      <section className="card empty-state">
        <h2>아직 입력한 납입 정보가 없습니다</h2>
        <p className="kpi-sub">설계 탭에서 연봉과 연금 계좌를 입력하고 계산하면 세액공제 예상액이 표시됩니다.</p>
        <Link className="btn" href="/plan">내 은퇴 계획 계산하기 →</Link>
      </section>
    );

  const t = taxDetail(last.draft);
  const R = t.rule;
  const paid = t.pensionAnnual + t.irpAnnual + t.dcPersonalAnnual;
  const w = (v: number) => `${Math.min((v / R.credit_limit_total) * 100, 100)}%`;
  const pensionPart = t.pensionEligible;
  const otherPart = t.totalEligible - t.pensionEligible;
  const rows: [string, number, string, number][] = [
    ["연금저축", t.pensionAnnual, `단독 ${koreanWon(R.credit_limit_pension)}`, t.pensionEligible],
    ["IRP", t.irpAnnual, "합산 한도 안", -1],
    ["퇴직연금 DC 개인 추가납입", t.dcPersonalAnnual, "합산 한도 안", -1],
  ];

  return (
    <>
      <div className="grid-desktop-2">
        <section className="card kpi-hero">
          <div className="kpi-label">예상 세액공제(연, 지금 납입 기준)</div>
          <div className="kpi-value">{won(t.credit)}</div>
          <div className="kpi-sub">공제 대상 {koreanWon(t.totalEligible)} × 공제율 {pct(t.rate)} · 설정 예시 기준</div>
          <div className="pill">연봉 {koreanWon(last.profile.salary)} → {last.profile.salary <= R.salary_split ? `${koreanWon(R.salary_split)} 이하` : `${koreanWon(R.salary_split)} 초과`} 구간</div>
        </section>
        <section className="card">
          <h2>합산 한도 사용</h2>
          <div className="stack-bar" role="img" aria-label={`합산 한도 ${koreanWon(R.credit_limit_total)} 중 연금저축 ${koreanWon(pensionPart)}, IRP·DC ${koreanWon(otherPart)} 사용, 남은 한도 ${koreanWon(t.remaining)}`}>
            <span className="seg seg-p" style={{ width: w(pensionPart) }} />
            <span className="seg seg-i" style={{ width: w(otherPart) }} />
          </div>
          <div className="bar-legend">
            <span><i className="dot seg-p" />연금저축 {koreanWon(pensionPart)}</span>
            <span><i className="dot seg-i" />IRP·DC 개인 {koreanWon(otherPart)}</span>
            <span><i className="dot seg-rest" />남은 한도 {koreanWon(t.remaining)}</span>
          </div>
          <p className="kpi-sub" style={{ marginTop: 8 }}>
            {t.remaining > 0
              ? <>합산 한도({koreanWon(R.credit_limit_total)})까지 연 {koreanWon(t.remaining)}(월 약 {won(Math.ceil(t.remaining / 12 / 1000) * 1000)}) 남아 있습니다.</>
              : <>합산 한도({koreanWon(R.credit_limit_total)})를 모두 채웠습니다.</>}
          </p>
        </section>
      </div>

      {t.excess > 0 && (
        <div className="notice" role="note">
          <strong>한도 초과 안내</strong>
          연 납입 {koreanWon(paid)} 중 {koreanWon(t.excess)}은 공제 한도를 넘어 세액공제 계산에서 빠졌습니다{t.pensionAnnual > R.credit_limit_pension ? ` (연금저축 단독 한도 ${koreanWon(R.credit_limit_pension)} 초과분 포함)` : ""}. 초과분도 은퇴자금 계산에는 그대로 들어갑니다.
        </div>
      )}

      <h2 className="section-title">계좌 종류별 연 납입</h2>
      <section className="card">
        <table className="tbl tax-tbl">
          <thead><tr><th>구분</th><th>연 납입</th><th>한도</th><th>공제 대상</th></tr></thead>
          <tbody>
            {rows.map(([k, v, lim, el]) => (
              <tr key={k}><td>{k}</td><td>{koreanWon(v)}</td><td className="muted-cell">{lim}</td><td>{el >= 0 ? koreanWon(el) : "—"}</td></tr>
            ))}
            <tr className="total"><td>합계</td><td>{koreanWon(paid)}</td><td className="muted-cell">합산 {koreanWon(R.credit_limit_total)}</td><td>{koreanWon(t.totalEligible)}</td></tr>
          </tbody>
        </table>
        <p className="hint">퇴직연금 DC의 회사 부담금, DB, 기타(ISA·연금보험 등)는 이 계산에서 빠집니다. 월 납입액 × 12로 계산했습니다.</p>
        <Link className="btn-text" href="/plan?step=2">납입액 고치기 ›</Link>
      </section>

      <section className="card">
        <h2>목표 기준으로 보면</h2>
        <p className="kpi-sub">은퇴 목표에 필요한 월 적립액 {won(last.result.required_monthly)}을 모두 공제 대상 계좌에 넣는다고 가정하면, 예상 세액공제는 연 <strong>{won(last.result.credit)}</strong>입니다{last.result.required_monthly * 12 > R.credit_limit_total ? ` (연 ${koreanWon(R.credit_limit_total)} 한도까지만 반영)` : ""}. 결과 화면의 금액은 이 기준입니다.</p>
      </section>

      <section className="card">
        <h2>적용 설정</h2>
        <div className="detail-list">
          <div><span>설정 버전</span><strong>{R.version}</strong></div>
          <div><span>기준</span><strong>{R.basis}</strong></div>
          <div><span>연금저축 단독 한도(연)</span><strong>{koreanWon(R.credit_limit_pension)}</strong></div>
          <div><span>연금저축+IRP 합산 한도(연)</span><strong>{koreanWon(R.credit_limit_total)}</strong></div>
          <div><span>공제율</span><strong>{pct(R.credit_rate_low)} / {pct(R.credit_rate_high)}</strong></div>
          <div><span>공제율 구분 연봉</span><strong>{koreanWon(R.salary_split)}</strong></div>
        </div>
        <p className="hint">설정값은 예시이며 실제 세법과 다를 수 있습니다. 연금저축과 IRP 사이의 배분이나 특정 상품은 안내하지 않습니다.</p>
      </section>
    </>
  );
}
