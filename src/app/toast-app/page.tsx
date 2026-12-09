import type { Metadata, Viewport } from "next";
import { GamePlayer } from "@/components/GamePlayer";

// 구글 플레이 앱 '아삭 토스트'가 여는 시작 화면 — 포털 머리글·설명·광고 없이 게임만 전체 화면.
export const metadata: Metadata = {
  title: { absolute: "아삭 토스트" },
  description: "출근길 토스트 가게에서 주문대로 토스트를 만들어 파는 타이쿤",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "아삭 토스트", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#ffcf96", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function ToastApp() {
  return <GamePlayer gameId="toast-tycoon" app="/toast-app" />;
}
