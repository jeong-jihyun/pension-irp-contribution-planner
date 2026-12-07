"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadLast, readiness, type LastPlan } from "@/lib/lastPlan";
import { Progress } from "@/app/result/ResultView";
import { won, koreanWon, dateKo } from "@/lib/format";

export default function HomeDashboard() {
  const [last, setLast] = useState<LastPlan | null | undefined>(undefined);
  useEffect(() => setLast(loadLast()), []);
  const r = last?.result;
  const p = last?.profile;

  return (
    <>
      <div className="grid-desktop-2">
        <section className="card kpi-hero" aria-label="필요 월 적립액" aria-busy={last === undefined}>
          <div className="kpi-label">은퇴 목표까지 필요한 월 적립액</div>
          <div className="kpi-value">{r ? won(r.required_monthly) : "— 원"}</div>
          <div className="kpi-sub">{r ? "현재 입력한 조건을 기준으로 계산한 예상치" : last === null ? "설계 입력 후 가정 기반 예상치가 표시됩니다" : "불러오는 중…"}</div>
          {p && r && <div className="pill">은퇴 목표 {p.retire_age}세 · 남은 기간 {Math.round(r.months / 12)}년</div>}
        </section>
        <div>
          <div className="grid-2">
            <section className="card"><div className="kpi-label">현재 연금 자산</div><div className="kpi-value">{p ? koreanWon(p.balance) : "— 원"}</div><div className="kpi-sub">입력한 계좌 합계</div></section>
            <section className="card"><div className="kpi-label">현재 월 납입액</div><div className="kpi-value">{p ? won(p.monthly_now) : "— 원"}</div><div className="kpi-sub">입력 기준</div></section>
          </div>
          {r && (
            <section className="card" style={{ marginTop: 12 }}>
              <h2>은퇴 목표 준비도</h2>
              <Progress value={readiness(r)} label="목표 대비 예상 준비율" />
              <p className="kpi-sub" style={{ marginTop: 8 }}>가정과 납입액을 조정해 시나리오를 비교해 보세요.</p>
            </section>
          )}
        </div>
      </div>
      <div className="btn-stack">
        {r ? (
          <>
            <Link className="btn" href="/result">결과 자세히 보기 →</Link>
            <Link className="btn secondary" href="/plan">내 은퇴 계획 다시 계산</Link>
          </>
        ) : (
          <Link className="btn" href="/plan">내 은퇴 계획 계산하기 →</Link>
        )}
      </div>
      {last && <p className="meta-line">최근 계산 {dateKo(last.at)}</p>}
    </>
  );
}
