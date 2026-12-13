import type { Metadata, Viewport } from "next";
import { GamePlayer } from "@/components/GamePlayer";

// 구글 플레이 앱 '싹둑! 전선 정리'가 여는 시작 화면 — 포털 머리글·설명·광고 없이 게임만 전체 화면.
export const metadata: Metadata = {
  title: { absolute: "싹둑! 전선 정리" },
  description: "고소작업차로 엉킨 골목 전선을 정리하는 3D 게임",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "싹둑! 전선 정리", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#5ea3e0", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function PoleApp() {
  return <GamePlayer gameId="pole-tidy" app="/pole-app" />;
}
