# 카드팩 배틀러 그림

- 병력 8종(knight, mage, archer, wolf, bear, dragon, bee, spider), 몬스터 10종(slime, goblin, bat, zombie, skeleton, orc, devil, golem, slimeking, demonknight), 전장 배경 bg-arena
- 만든 곳: Alibaba Cloud Model Studio — Wan(wan2.6-t2i), 2026-12-27, 저장소 워크플로 `tools/wan` 로 생성
- 원본: `tools/wan/out/pack-battler/*.png` → 배경 제거·잘라내기·축소해 webp로 저장
- 저작권: 제임스웹(미니게임천국)이 직접 생성한 그림. 다른 게임·브랜드 캐릭터를 참고하지 않음
- 그림을 못 불러오면 카드팩 디펜스의 스프라이트 시트(`/games/card-defense/a/units.webp`)로 대신 그림
- 공격 자세 18장(atk-*.webp): 같은 캐릭터 그림을 참고로 넣고 Wan 편집 모델(wan2.6-image)로 자세만 바꿔 생성, 2026-12-27. 크기 보정값은 atk.json
- (도트 버전, 2026-12-27) `px/` 폴더: 위 그림(기본·공격 36장)을 Wan 편집 모델로 16비트 도트 그림으로 다시 그리게 한 뒤, 64px 높이로 줄이고 색 28개로 줄여 진짜 픽셀 격자로 만듦. 배경은 Wan 도트 그림을 180×318로 줄임. 지금 두 게임(카드팩 배틀러·레인 대전)은 `px/` 그림을 사용
- 글꼴: Galmuri11 (OFL, `/games/isekai-hero/assets/`)
