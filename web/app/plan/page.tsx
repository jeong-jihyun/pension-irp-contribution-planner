import AppHeader, { Notice } from "@/components/AppHeader";

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Step 1 · 2 · 3" title="설계" desc="기본정보·연금 현황·은퇴 목표를 입력합니다." />
      <section className="card">
        <span className="stage-tag">3단계에서 구현</span>
        <h2>입력 3단계</h2>
        <p className="placeholder">현재 나이·은퇴 나이·기대수명·연봉 → 연금저축·IRP 잔액과 월 납입액 → 목표 월 연금·물가·수익률 가정</p>
      </section>
      <Notice>결과는 입력한 가정으로 계산한 예상치이며 확정 금액이 아닙니다.</Notice>
    </>
  );
}
