import AppHeader, { Notice } from "@/components/AppHeader";
import PlanWizard from "./PlanWizard";

export const metadata = { title: "설계 | 연금플랜" };

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Step 1 · 2 · 3" title="설계" desc="기본정보·연금 현황·은퇴 목표를 입력합니다." />
      <PlanWizard />
      <Notice>입력값은 이 기기 브라우저에만 자동 저장되며 서버로 보내지 않습니다. 결과는 가정 기반 예상치이며 세무·투자 자문이 아닙니다.</Notice>
    </>
  );
}
