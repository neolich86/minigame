import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DEVELOPER, PRIVACY_APPS, privacyApp, type PrivacyApp } from "@/lib/privacyApps";

const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

export function generateStaticParams() {
  return PRIVACY_APPS.map((a) => ({ app: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ app: string }> }): Promise<Metadata> {
  const a = privacyApp((await params).app);
  if (!a) return {};
  return {
    title: `${a.name.en} – Privacy Policy · 개인정보처리방침`,
    description: `Privacy policy for the ${a.name.en} Android app (${a.pkg}) by ${DEVELOPER}`,
    alternates: { canonical: `/privacy/${a.slug}` },
  };
}

const AD_EN: Record<string, string> = { rewarded: "rewarded", banner: "banner", interstitial: "interstitial" };
const AD_KO: Record<string, string> = { rewarded: "보상형", banner: "배너", interstitial: "전면" };

function En({ a }: { a: PrivacyApp }) {
  const mail = CONTACT ? <a href={`mailto:${CONTACT}`}>{CONTACT}</a> : "the developer email shown on the app's Google Play page";
  return (
    <>
      <h2>1. Information we collect</h2>
      <ul>
        {a.login === "none" && <li><b>No account.</b> The app does not ask you to sign in and does not collect your name, email, contacts, location or files. Your progress is stored only on your device.</li>}
        {a.login === "optional" && <li><b>Account (optional)</b>: you can play without signing in. If you sign in with Google, Kakao or email, we store your email address or login account identifier and the nickname you set, and keep your game progress in your account so you can continue on other devices. Without signing in, progress stays on your device.</li>}
        {a.login === "required" && <li><b>Account</b>: the app requires signing in with Google, Kakao or email so your data can be kept in your account. We store your email address or login account identifier and the nickname you set.</li>}
        {a.extra?.map((x, i) => <li key={i}>{x.en}</li>)}
        {a.rankings && <li><b>Game records</b>: scores and leaderboard entries (only when signed in).</li>}
        {a.visitCount && <li><b>Anonymous usage count</b>: when a screen opens, the app sends the screen name, the platform (app or web) and a random ID created on your device, so we can count visits. This ID is not linked to your identity.</li>}
        {a.analytics && <li><b>Analytics</b>: Google Analytics collects pages visited and device/browser information to help us understand usage.</li>}
        {a.ads.length > 0 && <li><b>Advertising</b>: the app shows {a.ads.map((k) => AD_EN[k]).join(", ")} ads through Google AdMob. AdMob may collect your device&apos;s advertising ID, IP address, and device and usage information to show and measure ads. See <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer">how Google uses information from apps that use its services</a>.</li>}
      </ul>
      <h2>2. How we use it</h2>
      <ul>
        <li>To run the app and keep your progress{a.login !== "none" ? " and data in your account" : " on your device"}.</li>
        {a.rankings && <li>To show leaderboards.</li>}
        {(a.visitCount || a.analytics) && <li>To understand usage and improve the app.</li>}
        {a.ads.length > 0 && <li>To show ads that keep the app free. Where required (for example in the EEA and UK) you are asked for consent, and you can reset or opt out of personalized ads in your device&apos;s Google settings.</li>}
      </ul>
      <h2>3. Sharing and what others can see</h2>
      <p>We do not sell your personal information.{a.rankings ? " If you are signed in, your nickname and score can appear on public leaderboards." : ""} {a.publicData?.en}</p>
      <p>{a.login !== "none" || a.visitCount ? "Data is stored with our service providers Supabase (database, login, file storage) and Vercel (hosting), which process it only to run the service. " : ""}{a.ads.length > 0 ? "Google AdMob receives advertising data as described above." : ""}{a.analytics ? " Google Analytics receives usage data as described above." : ""}</p>
      <h2>4. Keeping and deleting your data</h2>
      {a.login === "none"
        ? <p>Data on your device is deleted when you clear the app&apos;s data or uninstall it. We have no account or copy to delete.</p>
        : <p>We keep your data until you delete it or delete your account. You can delete your account and all its data at <Link prefetch={false} href="/account/delete">playwithme.kr/account/delete</Link>, or by emailing us.</p>}
      <h2>5. Children</h2>
      <p>{a.name.en} is not directed at children under 13 (under 14 in Korea), and we do not knowingly collect their personal information.</p>
      <h2>6. Contact</h2>
      <p>Developer: <b>{DEVELOPER}</b> · {mail}</p>
    </>
  );
}

function Ko({ a }: { a: PrivacyApp }) {
  const mail = CONTACT ? <a href={`mailto:${CONTACT}`}>{CONTACT}</a> : "앱 스토어 페이지의 개발자 이메일";
  return (
    <>
      <h2>1. 수집하는 정보</h2>
      <ul>
        {a.login === "none" && <li><b>계정 없음</b>: 로그인이 없고 이름·이메일·연락처·위치·파일을 수집하지 않습니다. 진행 기록은 기기에만 저장됩니다.</li>}
        {a.login === "optional" && <li><b>계정(선택)</b>: 로그인 없이도 즐길 수 있습니다. 구글·카카오·이메일로 로그인하면 이메일 주소 또는 로그인 계정 식별자와 닉네임을 저장하고, 다른 기기에서 이어 하도록 게임 진행을 계정에 보관합니다. 로그인하지 않으면 기록은 기기에만 저장됩니다.</li>}
        {a.login === "required" && <li><b>계정</b>: 데이터를 계정에 보관하기 위해 구글·카카오·이메일 로그인 후 이용합니다. 이메일 주소 또는 로그인 계정 식별자와 닉네임을 저장합니다.</li>}
        {a.extra?.map((x, i) => <li key={i}>{x.ko}</li>)}
        {a.rankings && <li><b>게임 기록</b>: 점수와 랭킹 (로그인한 경우)</li>}
        {a.visitCount && <li><b>익명 접속 수</b>: 화면을 열 때 화면 이름, 앱/웹 구분, 기기에서 만든 무작위 ID를 보내 접속 수를 셉니다. 이 ID로 개인을 알아볼 수 없습니다.</li>}
        {a.analytics && <li><b>이용 분석</b>: 구글 애널리틱스가 방문한 화면과 기기·브라우저 정보를 수집합니다.</li>}
        {a.ads.length > 0 && <li><b>광고</b>: 구글 애드몹 {a.ads.map((k) => AD_KO[k]).join("·")} 광고를 보여 주며, 애드몹이 광고 ID·IP 주소·기기와 이용 정보를 수집할 수 있습니다.</li>}
      </ul>
      <h2>2. 이용 목적</h2>
      <ul>
        <li>앱을 운영하고 진행 기록을 {a.login !== "none" ? "계정에" : "기기에"} 보관하기 위해</li>
        {a.rankings && <li>랭킹을 보여 주기 위해</li>}
        {(a.visitCount || a.analytics) && <li>이용 현황을 파악하고 개선하기 위해</li>}
        {a.ads.length > 0 && <li>무료로 운영하기 위한 광고 표시 (필요한 지역에서는 동의를 받으며, 기기의 구글 설정에서 맞춤 광고를 끌 수 있습니다)</li>}
      </ul>
      <h2>3. 제공과 공개</h2>
      <p>개인정보를 판매하지 않습니다.{a.rankings ? " 로그인한 경우 닉네임과 점수가 랭킹에 공개될 수 있습니다." : ""} {a.publicData?.ko}</p>
      <p>{a.login !== "none" || a.visitCount ? "Supabase(데이터베이스·로그인·파일 저장)와 Vercel(호스팅)에 보관·처리를 맡기며 서비스 운영 목적으로만 처리됩니다. " : ""}{a.ads.length > 0 ? "광고 정보는 구글 애드몹이 받습니다." : ""}{a.analytics ? " 이용 정보는 구글 애널리틱스가 받습니다." : ""}</p>
      <h2>4. 보유와 삭제</h2>
      {a.login === "none"
        ? <p>기기의 데이터는 앱 데이터 삭제 또는 앱 삭제 시 지워집니다. 별도로 보관하는 계정이나 사본은 없습니다.</p>
        : <p>이용자가 지우거나 회원 탈퇴할 때까지 보관합니다. <Link prefetch={false} href="/account/delete">playwithme.kr/account/delete</Link> 에서 계정과 모든 데이터를 삭제하거나 이메일로 요청할 수 있습니다.</p>}
      <h2>5. 아동</h2>
      <p>만 14세 미만 아동을 대상으로 하지 않으며 아동의 개인정보를 알면서 수집하지 않습니다.</p>
      <h2>6. 문의</h2>
      <p>개발자: <b>{DEVELOPER}</b> · {mail}</p>
    </>
  );
}

export default async function AppPrivacy({ params }: { params: Promise<{ app: string }> }) {
  const a = privacyApp((await params).app);
  if (!a) notFound();
  return (
    <div className="wrap mid legal">
      <h1 className="page-title">{a.name.en} – Privacy Policy</h1>
      <p className="page-sub">
        This privacy policy applies to the <b>{a.name.en}</b> app for Android (package <code>{a.pkg}</code>) published on Google Play by <b>{DEVELOPER}</b>. Last updated {a.updated}.
      </p>
      <En a={a} />
      <hr style={{ margin: "36px 0" }} />
      <h1 className="page-title">{a.name.ko} 개인정보처리방침</h1>
      <p className="page-sub">구글 플레이에서 <b>{DEVELOPER}</b>가 배포하는 안드로이드 앱 <b>{a.name.ko}</b>(패키지 <code>{a.pkg}</code>)에 적용됩니다. 최종 수정일 {a.updated}.</p>
      <Ko a={a} />
    </div>
  );
}
