# 싹둑! 전선 정리 (Snip & Tie) – Android 앱 (kr.minigame.snipntie)

`https://playwithme.kr/pole-app` 을 여는 Capacitor 앱 (AdMob 보상형 광고: 골목 수당 2배·실수 복구, 로그인 없음 — 진행은 기기 안에 저장, 멀티플레이는 초대 링크).
AdMob 앱 ID `~9766770143`(AndroidManifest), 보상형 단위 `/8453688477`(public/games/pole-tidy/index.html 의 AD_UNIT_REWARD).
웹 게임(`public/games/pole-tidy/`)을 고치면 앱도 바로 바뀐다 (새 버전 업로드 불필요).

## AAB 만들기 (GitHub Actions)
1. Actions 탭 → **Build Snip and Tie AAB** → Run workflow (versionCode 입력, 업로드마다 +1)
2. 끝나면 Artifacts 의 `pole-app-release-aab` 다운로드 → `app-release.aab` 를 Play Console 에 업로드

스토어 이미지·문구: `store_assets/`
