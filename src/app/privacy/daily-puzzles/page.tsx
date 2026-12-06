import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Daily Puzzles – Privacy Policy",
  description: "Privacy policy for the Daily Puzzles Android app (kr.minigame.puzzles)",
  alternates: { canonical: "/privacy/daily-puzzles" },
};

const UPDATED = "2026-12-06";
const APP = "Daily Puzzles";
const PKG = "kr.minigame.puzzles";
/** Google Play 스토어에 보이는 개발자 이름과 똑같이 */
const DEVELOPER = "kafra";
const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

// 구글 플레이 등록용: 앱 이름·개발자 이름이 스토어 등록정보와 일치해야 한다
export default function DailyPuzzlesPrivacy() {
  const mail = CONTACT ? <a href={`mailto:${CONTACT}`}>{CONTACT}</a> : "the developer email shown on the app's Google Play page";
  return (
    <div className="wrap mid legal">
      <h1 className="page-title">{APP} – Privacy Policy</h1>
      <p className="page-sub">
        This privacy policy applies to the <b>{APP}</b> app for Android (package <code>{PKG}</code>), published on Google Play by <b>{DEVELOPER}</b> (“we”). Last updated {UPDATED}.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li><b>No account, no personal information.</b> {APP} does not ask you to sign in and does not collect your name, email, contacts, location, photos or files.</li>
        <li><b>Game progress</b> (solved levels, daily puzzles, streak, hints left) is stored only on your device. It is not sent to us.</li>
        <li><b>Anonymous usage count</b>: when a game screen opens, the app sends the game name, the platform (app or web) and a random ID created on your device, so we can count visits. This ID is not linked to your identity.</li>
        <li><b>Advertising</b>: the app shows ads through Google AdMob (banner, interstitial and rewarded ads). AdMob may collect your device&apos;s advertising ID, IP address, and device and app usage information to show and measure ads. See <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer">how Google uses information from sites or apps that use its services</a>.</li>
      </ul>

      <h2>2. How information is used</h2>
      <ul>
        <li>Progress data on your device is used only to show your levels, calendar and streak.</li>
        <li>The anonymous usage count is used only to see how many people play each puzzle.</li>
        <li>Advertising data is used by Google AdMob to deliver, personalize (where permitted) and measure ads. Where required (for example in the EEA and UK) you are asked for consent, and you can reset or opt out of personalized ads in your device&apos;s Google settings.</li>
      </ul>

      <h2>3. Sharing</h2>
      <p>We do not sell or share personal information. Anonymous usage counts are stored with our hosting providers (Vercel and Supabase). The only third party that receives data for its own purposes is Google AdMob, as described above.</p>

      <h2>4. Data retention and deletion</h2>
      <p>Progress data stays on your device until you clear the app&apos;s data or uninstall the app, which deletes it. We do not keep a copy, so there is no account to delete.</p>

      <h2>5. Children</h2>
      <p>{APP} is not directed at children under 13, and we do not knowingly collect personal information from children.</p>

      <h2>6. Changes</h2>
      <p>If this policy changes, the updated version will be posted on this page with a new date.</p>

      <h2>7. Contact</h2>
      <p>Developer: <b>{DEVELOPER}</b> · {mail}</p>
    </div>
  );
}
