# 아삭 토스트 – Android 앱 (kr.minigame.toast)

`https://playwithme.kr/toast-app` 을 여는 Capacitor 앱 (광고 없음, 로그인 없음 — 저장은 기기 안).
웹 게임(`public/games/toast-tycoon/`)을 고치면 앱도 바로 바뀐다 (새 버전 업로드 불필요).

## AAB 만들기 (GitHub Actions)
다른 앱들과 같은 업로드 키(저장소 Secrets 4개)를 그대로 쓴다.
1. Actions 탭 → **Build Toast AAB** → Run workflow (versionCode 입력, 업로드마다 +1)
2. 끝나면 Artifacts 의 `toast-app-release-aab` 다운로드 → `app-release.aab` 를 Play Console 에 업로드

스토어 이미지·문구: `store_assets/`

## 광고를 넣고 싶으면
AdMob 에서 앱을 만들고 앱 ID·보상형 광고 ID 를 받은 뒤:
`npm i @capacitor-community/admob@^6.2.0` → AndroidManifest 에 `com.google.android.gms.ads.APPLICATION_ID` 추가 →
게임에 보상형 버튼 추가 → `src/lib/privacyApps.ts` 의 `ads` 에 "rewarded" → 새 versionCode 로 AAB 다시 빌드.
