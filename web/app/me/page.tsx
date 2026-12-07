import Link from "next/link";
import AppHeader, { Notice } from "@/components/AppHeader";

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Settings" title="내 정보" desc="계산 기준·저장·고지를 관리합니다." />
      <section className="card">
        <span className="stage-tag">7단계에서 구현</span>
        <h2>저장·내보내기·고지</h2>
        <p className="placeholder">이 기기에 계산안 저장·이름 변경·삭제, CSV/PDF 내보내기, 세법 설정 버전, 개인정보·면책</p>
      </section>
      <Link className="card link-card" href="/me/engine"><span><strong>계산 엔진 점검</strong><br /><span className="kpi-sub">웹 계산이 파이썬 엔진과 같은지 확인</span></span><span aria-hidden="true">›</span></Link>
      <Notice>결과는 입력한 가정으로 계산한 예상치이며 확정 금액이 아닙니다.</Notice>
    </>
  );
}
