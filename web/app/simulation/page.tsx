import AppHeader, { Notice } from "@/components/AppHeader";
import Simulation from "./Simulation";

export const metadata = { title: "시뮬레이션 | 연금플랜" };

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Scenario" title="시뮬레이션" desc="가정을 바꿔 결과를 비교합니다." />
      <Simulation />
      <Notice>수익률·물가는 가정이며 어떤 시나리오도 결과를 보장하지 않습니다. 세무·투자 자문이 아닙니다.</Notice>
    </>
  );
}
