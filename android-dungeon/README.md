# 팩 앤 던전 (Pack & Dungeon) – Android 앱 (kr.minigame.packdungeon)

`https://playwithme.kr/dungeon-app` 을 여는 Capacitor 앱 (AdMob 보상형 광고, 로그인 없음 — 진행은 기기 안에 저장).
앱 이름은 기기 언어가 한국어면 "팩 앤 던전", 그 밖에는 "Pack & Dungeon". 게임 화면은 한국어.
웹 게임(`public/games/dungeon-run/index.html`)을 고치면 앱도 바로 바뀐다 (새 버전 업로드 불필요).

AdMob 앱 ID `~4368613977`(AndroidManifest), 보상형 단위 `/4887488727`(public/games/dungeon-run/index.html 의 AD_UNIT_REWARD).
보스 그림·이펙트(elie automata)는 크레딧 표기 조건 — 게임 타이틀 화면에 표시 중. 에셋 목록: public/games/dungeon-run/ASSETS.md

## AAB 만들기 (GitHub Actions)
1. Actions 탭 → **Build Pack & Dungeon AAB** → Run workflow (versionCode 입력, 업로드마다 +1)
2. 끝나면 Artifacts 의 `dungeon-app-release-aab` 다운로드 → `app-release.aab` 를 Play Console 에 업로드

스토어 이미지·문구: `store_assets/`
