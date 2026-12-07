import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "연금플랜 — 연금저축·IRP 적립 설계",
    short_name: "연금플랜",
    description: "은퇴 목표에 필요한 월 적립액과 세액공제 예상액을 가정 기반으로 계산합니다.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f7fa",
    theme_color: "#142b4a",
    lang: "ko",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
