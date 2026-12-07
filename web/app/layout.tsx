import type { Metadata, Viewport } from "next";
import BottomNav from "@/components/BottomNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "연금플랜 | 연금저축·IRP 적립 설계",
  description: "은퇴 목표에 필요한 월 적립액과 세액공제 예상액을 가정 기반으로 계산합니다. 세무·투자 자문이 아닙니다.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#142b4a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body>
        <div className="shell">
          <BottomNav />
          <main className="content">{children}</main>
        </div>
      </body>
    </html>
  );
}
