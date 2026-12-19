import type { Metadata, Viewport } from "next";
import { GamePlayer } from "@/components/GamePlayer";

// 구글 플레이 앱 '쏙쏙 구멍 정리'이 여는 시작 화면 — 포털 머리글·설명·광고 없이 게임만 전체 화면.
export const metadata: Metadata = {
  title: { absolute: "쏙쏙 구멍 정리" },
  description: "주문에 맞는 음식만 삼키는 3D 정리 퍼즐",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "쏙쏙 구멍 정리", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#9fd9c4", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function HoleApp() {
  return <GamePlayer gameId="hole-sort" app="/hole-app" />;
}
