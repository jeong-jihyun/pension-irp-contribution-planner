import AppHeader, { Notice } from "@/components/AppHeader";
import ResultView from "./ResultView";

export const metadata = { title: "계산 결과 | 연금플랜" };

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Result" title="계산 결과" desc="입력한 가정으로 계산한 예상치입니다." />
      <ResultView />
      <Notice>수익률·물가는 가정이며 결과를 보장하지 않습니다. 세액공제 한도·공제율은 예시 설정값이고, 실제 공제액은 개인별 과세표준·결정세액에 따라 달라집니다. 세무·투자 자문이 아닙니다.</Notice>
    </>
  );
}
