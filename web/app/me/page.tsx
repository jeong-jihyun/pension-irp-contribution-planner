import AppHeader, { Notice } from "@/components/AppHeader";
import MeView from "./MeView";

export const metadata = { title: "내 정보 | 연금플랜" };

export default function Page() {
  return (
    <>
      <AppHeader eyebrow="Settings" title="내 정보" desc="계산안 저장·내보내기·계산 기준을 관리합니다." />
      <MeView />
      <Notice>결과는 입력한 가정으로 계산한 예상치이며 확정 금액이 아닙니다.</Notice>
    </>
  );
}
