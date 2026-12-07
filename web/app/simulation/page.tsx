import AppHeader, { Notice } from "@/components/AppHeader";

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Scenario" title="시뮬레이션" desc="가정을 바꿔 결과를 비교합니다." />
      <section className="card">
        <span className="stage-tag">5단계에서 구현</span>
        <h2>수익률 −2%p / 기준 / +2%p 비교</h2>
        <p className="placeholder">시나리오 카드, 자산 추정 그래프와 표(대체 텍스트 포함)</p>
      </section>
      <Notice>결과는 입력한 가정으로 계산한 예상치이며 확정 금액이 아닙니다.</Notice>
    </>
  );
}
