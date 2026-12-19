import type { Metadata, Viewport } from "next";
import { GamePlayer } from "@/components/GamePlayer";

// 구글 플레이 앱 '색 블록 탈출'이 여는 시작 화면 — 포털 머리글·설명·광고 없이 게임만 전체 화면.
export const metadata: Metadata = {
  title: { absolute: "색 블록 탈출" },
  description: "장난감 블록을 같은 색 문으로 빼내는 3D 퍼즐",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "색 블록 탈출", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#9fd3ff", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function BrickApp() {
  return <GamePlayer gameId="block-escape" app="/brick-app" />;
}
