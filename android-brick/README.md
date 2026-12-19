# 색 블록 탈출 (Brick Escape) – Android 앱 (kr.minigame.brickescape)

`https://playwithme.kr/brick-app` 을 여는 Capacitor 앱 (AdMob 보상형 광고, 로그인 없음 — 진행은 기기 안에 저장).
앱 이름은 기기 언어에 따라 한국어 / 영어 / 일본어(values-en, values-ja)로 보여요. 게임 화면도 기기 언어(한·영·일)를 따라가요.
웹 게임(`public/games/block-escape/`)을 고치면 앱도 바로 바뀐다 (새 버전 업로드 불필요).

## 출시 전에 바꿀 것
- AdMob 앱 ID: `android/app/src/main/AndroidManifest.xml` (지금은 구글 테스트 ID)
- 보상형 광고 단위 ID: `public/games/block-escape/index.html` 의 `AD_UNIT_REWARD` (지금은 구글 테스트 ID)

## AAB 만들기 (GitHub Actions)
1. Actions 탭 → **Build Brick Escape AAB** → Run workflow (versionCode 입력, 업로드마다 +1)
2. 끝나면 Artifacts 의 `brick-app-release-aab` 다운로드 → `app-release.aab` 를 Play Console 에 업로드

스토어 이미지·문구: `store_assets/` (한국어·영어·일본어)
