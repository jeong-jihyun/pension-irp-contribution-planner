import AppHeader, { Notice } from "@/components/AppHeader";

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Tax credit" title="세액공제" desc="설정 예시 기준 공제 예상액을 확인합니다." />
      <section className="card">
        <span className="stage-tag">6단계에서 구현</span>
        <h2>공제 예상 상세</h2>
        <p className="placeholder">연금저축·IRP별 납입액, 합산 한도, 공제율, 한도 초과 안내, 설정 버전 표시</p>
      </section>
      <Notice>결과는 입력한 가정으로 계산한 예상치이며 확정 금액이 아닙니다.</Notice>
    </>
  );
}
