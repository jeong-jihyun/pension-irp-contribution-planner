import AppHeader, { Notice } from "@/components/AppHeader";
import EngineCheck from "./EngineCheck";

export const metadata = { title: "계산 엔진 점검 | 연금플랜" };

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Engine check" title="계산 엔진 점검" desc="웹 계산 결과가 기존 파이썬 엔진과 같은지 이 기기에서 바로 확인합니다." />
      <EngineCheck />
      <Notice>세액공제 한도·공제율은 예시 설정값이며, 결과는 가정 기반 예상치입니다. 세무·투자 자문이 아닙니다.</Notice>
    </>
  );
}
