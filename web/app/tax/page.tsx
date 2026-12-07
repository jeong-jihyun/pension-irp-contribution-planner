import AppHeader, { Notice } from "@/components/AppHeader";
import TaxView from "./TaxView";

export const metadata = { title: "세액공제 | 연금플랜" };

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Tax credit" title="세액공제" desc="설정 예시 기준 공제 예상액을 확인합니다." />
      <TaxView />
      <Notice title="세액공제 예상(설정 예시 기준)">한도·공제율은 예시 설정값입니다. 실제 공제액은 개인별 과세표준·결정세액·다른 공제에 따라 달라지며 확정 금액이 아닙니다. 세무 자문이 아닙니다.</Notice>
    </>
  );
}
