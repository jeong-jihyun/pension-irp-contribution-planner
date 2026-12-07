import AppHeader, { Notice } from "@/components/AppHeader";
import HomeDashboard from "@/components/HomeDashboard";

export default function Home() {
  return (
    <>
      <AppHeader eyebrow="My retirement plan" title="연금플랜" desc="오늘의 숫자로, 내일의 여유를 설계하세요." />
      <HomeDashboard />
      <Notice>세액공제 한도·공제율은 예시 설정값이며 세무·투자 자문이 아닙니다.</Notice>
    </>
  );
}
