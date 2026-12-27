import type { Metadata, Viewport } from "next";
import { GamePlayer } from "@/components/GamePlayer";

// 구글 플레이 앱 '팩 앤 던전'이 여는 시작 화면 — 포털 머리글·설명·광고 없이 게임만 전체 화면.
export const metadata: Metadata = {
  title: { absolute: "팩 앤 던전" },
  description: "카드팩으로 파티를 꾸려 던전을 내려가는 로그라이트",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "팩 앤 던전", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#1b1530", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function DungeonApp() {
  return <GamePlayer gameId="dungeon-run" app="/dungeon-app" />;
}
