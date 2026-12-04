import type { Metadata, Viewport } from "next";
import { GamePlayer } from "@/components/GamePlayer";

// 구글 플레이 앱 '길거리 붕어빵'이 여는 시작 화면 — 포털 머리글·설명·광고 없이 게임만 전체 화면.
export const metadata: Metadata = {
  title: { absolute: "길거리 붕어빵" },
  description: "겨울밤 포장마차에서 붕어빵을 굽고 손님에게 파는 타이쿤",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "길거리 붕어빵", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#1e1a33", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function BungeoApp() {
  return <GamePlayer gameId="bungeo-tycoon" app="/bungeo-app" />;
}
