import Link from "next/link";
import AppHeader, { Notice } from "@/components/AppHeader";

export default function Home() {
  return (
    <>
      <AppHeader eyebrow="My retirement plan" title="연금플랜" desc="오늘의 숫자로, 내일의 여유를 설계하세요." />
      <div className="grid-desktop-2">
        <section className="card kpi-hero" aria-label="필요 월 적립액">
          <div className="kpi-label">은퇴 목표까지 필요한 월 적립액</div>
          <div className="kpi-value">— 원</div>
          <div className="kpi-sub">설계 입력 후 가정 기반 예상치가 표시됩니다</div>
        </section>
        <div>
          <div className="grid-2">
            <section className="card"><div className="kpi-label">현재 연금 자산</div><div className="kpi-value">— 원</div><div className="kpi-sub">연금저축 + IRP</div></section>
            <section className="card"><div className="kpi-label">현재 월 납입액</div><div className="kpi-value">— 원</div><div className="kpi-sub">입력 기준</div></section>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <Link className="btn" href="/plan">내 은퇴 계획 계산하기 →</Link>
      </div>
      <Notice>세액공제 한도·공제율은 예시 설정값이며 세무·투자 자문이 아닙니다.</Notice>
    </>
  );
}
