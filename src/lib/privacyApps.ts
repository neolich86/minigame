// 구글 플레이 앱별 개인정보처리방침 (/privacy/<slug>)
// 구글 심사: 방침에 스토어 등록정보와 같은 "앱 이름"과 "개발자 이름(kafra)"이 있어야 한다.
// 새 앱을 내면 여기에 한 줄 추가하고 Play Console 에 /privacy/<slug> 주소를 넣는다.

export const DEVELOPER = "kafra";

type T = { en: string; ko: string };
export type AdKind = "rewarded" | "banner" | "interstitial";

export interface PrivacyApp {
  slug: string;
  name: T;
  pkg: string;
  /** none: 계정 없음 · optional: 로그인하면 계정에 저장·랭킹 · required: 로그인해야 쓰는 서비스 */
  login: "none" | "optional" | "required";
  /** 앱 화면이 playwithme.kr 웹 페이지라 Google Analytics 가 붙는지 */
  analytics: boolean;
  /** 익명 접속 수 (무작위 기기 id) */
  visitCount: boolean;
  rankings: boolean;
  ads: AdKind[];
  /** 앱마다 더 적을 수집 항목 */
  extra?: T[];
  /** 다른 사람에게 보이는 것 */
  publicData?: T;
  updated: string;
}

export const PRIVACY_APPS: PrivacyApp[] = [
  {
    slug: "daily-puzzles", name: { en: "Daily Puzzles", ko: "Daily Puzzles" }, pkg: "kr.minigame.puzzles",
    login: "none", analytics: false, visitCount: true, rankings: false, ads: ["banner", "interstitial", "rewarded"], updated: "2026-12-06",
  },
  {
    slug: "snip-and-tie", name: { en: "Snip & Tie (싹둑! 전선 정리)", ko: "싹둑! 전선 정리" }, pkg: "kr.minigame.snipntie",
    login: "optional", analytics: true, visitCount: true, rankings: false, ads: ["rewarded"], updated: "2026-12-14",
    extra: [{ en: "Multiplayer (optional): when you join a room by invite link, a random nickname, your in-game truck position and your in-game actions are sent in real time to the other players in that room through our realtime server (Supabase). Nothing is stored after you leave.", ko: "멀티플레이(선택): 초대 링크로 방에 들어가면 무작위 닉네임과 게임 속 트럭 위치·작업 내용이 실시간 서버(Supabase)를 거쳐 같은 방 참가자에게만 전달돼요. 방을 나가면 남지 않아요." }],
  },
  {
    slug: "brick-escape", name: { en: "Brick Escape (색 블록 탈출)", ko: "색 블록 탈출" }, pkg: "kr.minigame.brickescape",
    login: "none", analytics: true, visitCount: true, rankings: false, ads: ["rewarded"], updated: "2026-12-19",
  },
  {
    slug: "pack-dungeon", name: { en: "Pack & Dungeon (팩 앤 던전)", ko: "팩 앤 던전" }, pkg: "kr.minigame.packdungeon",
    login: "none", analytics: true, visitCount: true, rankings: false, ads: ["rewarded"], updated: "2026-12-27",
  },
  {
    slug: "snack-hole-sort", name: { en: "Snack Hole Sort (쏙쏙 구멍 정리)", ko: "쏙쏙 구멍 정리" }, pkg: "kr.minigame.holesort",
    login: "none", analytics: true, visitCount: true, rankings: false, ads: ["rewarded"], updated: "2026-12-19",
  },
  {
    slug: "asak-toast", name: { en: "Asak Toast (아삭 토스트)", ko: "아삭 토스트" }, pkg: "kr.minigame.toast",
    login: "optional", analytics: true, visitCount: true, rankings: false, ads: ["rewarded"], updated: "2026-12-14",
  },
  {
    slug: "bungeo", name: { en: "Street Fish Bread (길거리 붕어빵)", ko: "길거리 붕어빵" }, pkg: "kr.minigame.bungeo",
    login: "optional", analytics: true, visitCount: true, rankings: true, ads: ["rewarded"], updated: "2026-12-06",
  },
  {
    slug: "archer", name: { en: "Grow Your Archer (궁수 키우기)", ko: "궁수 키우기" }, pkg: "kr.minigame.archer",
    login: "optional", analytics: true, visitCount: true, rankings: true, ads: ["rewarded"], updated: "2026-12-06",
  },
  {
    slug: "wizard", name: { en: "Grow Your Wizard (마법사 키우기)", ko: "마법사 키우기" }, pkg: "kr.minigame.wizard",
    login: "optional", analytics: true, visitCount: true, rankings: true, ads: ["rewarded"], updated: "2026-12-06",
  },
  {
    slug: "potion", name: { en: "Potion Atelier (포션 공방)", ko: "포션 공방" }, pkg: "kr.minigame.potion",
    login: "optional", analytics: true, visitCount: true, rankings: true, ads: [], updated: "2026-12-06",
  },
  {
    slug: "rpg-defense", name: { en: "RPG Defense (RPG 디펜스)", ko: "RPG 디펜스" }, pkg: "kr.minigame.rpgdefense",
    login: "optional", analytics: true, visitCount: true, rankings: true, ads: [], updated: "2026-12-06",
  },
  {
    slug: "show-korean", name: { en: "Show Korean", ko: "Show Korean" }, pkg: "kr.minigame.showkorean",
    login: "none", analytics: false, visitCount: false, rankings: false, ads: ["banner"], updated: "2026-12-06",
    extra: [{ en: "The phrases you view or save are never sent anywhere. Favorites stay on your device.", ko: "보거나 저장한 문장은 어디로도 보내지 않으며, 즐겨찾기는 기기에만 저장됩니다." }],
  },
  {
    slug: "passport-map", name: { en: "Passport Map", ko: "Passport Map" }, pkg: "kr.minigame.passportmap",
    login: "required", analytics: true, visitCount: false, rankings: false, ads: [], updated: "2026-12-06",
    extra: [{ en: "Your travel map: countries and cities you mark, pin colors, visit dates, notes, map theme and the photos you add.", ko: "여행 지도: 표시한 나라·도시, 핀 색, 방문 기간, 메모, 지도 테마, 올린 사진" }],
    publicData: { en: "If you press “Create my map link”, a copy of your map, notes and photos becomes viewable by anyone with that link. You can stop sharing at any time, which deletes the public copy.", ko: "“내 지도 링크 만들기”를 누르면 지도·메모·사진의 사본을 링크를 아는 누구나 볼 수 있습니다. 언제든 공개를 중지할 수 있고, 중지하면 공개 사본이 삭제됩니다." },
  },
  {
    slug: "card-dex", name: { en: "Card Dex (카드 도감)", ko: "카드 도감" }, pkg: "kr.minigame.carddex",
    login: "required", analytics: true, visitCount: true, rankings: false, ads: [], updated: "2026-12-06",
    extra: [{ en: "Your collection: the cards you add (game, language, grade) and the card photos you upload.", ko: "내 도감: 등록한 카드(게임·언어·등급)와 올린 카드 사진" }],
    publicData: { en: "If you create a share link, the cards and photos you choose become viewable by anyone with that link. You can turn sharing off at any time.", ko: "공유 링크를 만들면 고른 카드와 사진을 링크를 아는 누구나 볼 수 있습니다. 언제든 공유를 끌 수 있습니다." },
  },
  {
    slug: "dongne-note", name: { en: "Dongne Note (동네쪽지)", ko: "동네쪽지" }, pkg: "kr.minigame.dongnenote",
    login: "required", analytics: true, visitCount: true, rankings: false, ads: [], updated: "2026-12-06",
    extra: [{ en: "Notes you leave: the place you pick on the map, the text and character, plus your comments and likes. The app does not read your device's GPS location; you choose places on the map yourself.", ko: "남긴 쪽지: 지도에서 고른 장소, 내용과 캐릭터, 댓글·좋아요. 기기의 GPS 위치는 읽지 않으며 장소는 지도에서 직접 고릅니다." }],
    publicData: { en: "Notes, comments and likes are shown to other users with your nickname. Notes disappear automatically after 7 days, and you can delete your own at any time.", ko: "쪽지·댓글·좋아요는 닉네임과 함께 다른 이용자에게 보입니다. 쪽지는 7일 뒤 자동으로 사라지며, 내 쪽지는 언제든 지울 수 있습니다." },
  },
];

export const privacyApp = (slug: string) => PRIVACY_APPS.find((a) => a.slug === slug);
