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
      <Notice>결과는 입력한 가정으로 계산한 예상치이며 확정 금액이 아닙니다.</Notice>
    </>
  );
}
