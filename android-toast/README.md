# 아삭 토스트 – Android 앱 (kr.minigame.toast)

`https://playwithme.kr/toast-app` 을 여는 Capacitor 앱 (AdMob 보상형 광고: 매출 2배·오늘의 버프, 로그인 없음 — 저장은 기기 안).
AdMob 앱 ID `~8690262701`(AndroidManifest), 보상형 단위 `/6994424697`(게임 index.html 의 AD_UNIT_REWARD).
웹 게임(`public/games/toast-tycoon/`)을 고치면 앱도 바로 바뀐다 (새 버전 업로드 불필요).

## AAB 만들기 (GitHub Actions)
다른 앱들과 같은 업로드 키(저장소 Secrets 4개)를 그대로 쓴다.
1. Actions 탭 → **Build Toast AAB** → Run workflow (versionCode 입력, 업로드마다 +1)
2. 끝나면 Artifacts 의 `toast-app-release-aab` 다운로드 → `app-release.aab` 를 Play Console 에 업로드

스토어 이미지·문구: `store_assets/`
