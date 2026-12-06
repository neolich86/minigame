# Daily Puzzles – Android 앱 (kr.minigame.puzzles)

`https://playwithme.kr/games/puzzle-box/` 을 여는 Capacitor 앱. 웹을 고치면 앱도 바로 바뀐다 (새 버전 업로드 불필요).
게임: What's Left? (달력·영단어 조각 퍼즐) + Pipes (정원 물길). 기본 언어 영어.

## 광고 (AdMob)
- 앱 ID: `ca-app-pub-9826307769121956~9486315535` (AndroidManifest.xml)
- 배너 `…/6361458741` — 첫 화면·묶음 화면 아래 (플레이 중엔 숨김)
- 전면 `…/4369720222` — "Next level" 3번마다 한 번 (판과 판 사이)
- 보상형 `…/4038547733` — 힌트 +3, 놓친 날 다시 풀기, 묶음 바로 열기
- 광고 단위 ID 는 `public/games/puzzle-box/index.html` 의 `AD` 에 있다.

## AAB 만들기 (GitHub Actions)
궁수 키우기·포션 공방과 같은 업로드 키(저장소 Secrets 4개)를 그대로 쓴다.
1. Actions 탭 → **Build Puzzles AAB** → Run workflow (versionCode 입력, 업로드마다 +1)
2. 끝나면 Artifacts 의 `puzzles-app-release-aab` 다운로드 → `app-release.aab` 를 Play Console 에 업로드

## Play Console 체크
- 광고 포함: 예 / 광고 ID 선언: 예(광고)
- 대상 연령: 13세 이상 권장 (어린이 대상이면 AdMob 설정을 바꿔야 함)
- 데이터 보안: 로그인·개인정보 수집 없음, 광고 SDK 가 기기 ID 사용
