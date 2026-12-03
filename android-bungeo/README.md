# 붕어빵 타이쿤 – Android 앱 (kr.minigame.bungeo)

`https://playwithme.kr/bungeo-app` 을 여는 Capacitor 앱 (광고 없음). 웹을 고치면 앱도 바로 바뀐다 (새 버전 업로드 불필요).

## AAB 만들기 (GitHub Actions)
궁수 키우기·포션 공방과 같은 업로드 키(저장소 Secrets 4개)를 그대로 쓴다.
1. Actions 탭 → **Build Bungeo AAB** → Run workflow (versionCode 입력, 업로드마다 +1)
2. 끝나면 Artifacts 의 `bungeo-app-release-aab` 다운로드 → `app-release.aab` 를 Play Console 에 업로드

스토어 이미지·문구: `store_assets/`

## 구글 로그인 (앱 안)
포션 공방과 같은 방식. Play Console 의 '앱 서명 키 SHA-1' 로 Google Cloud 에 Android OAuth 클라이언트(패키지 `kr.minigame.bungeo`)를 하나 더 만들어야 앱 안 구글 로그인이 된다. 카카오·이메일 로그인은 추가 설정 없이 동작.
