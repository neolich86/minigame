# Wan 그림 생성 (GitHub Actions)

1. `tools/wan/requests/<이름>.json` 작성 후 main 에 푸시
2. 워크플로 `wan-image.yml` 이 Wan(알리바바 Model Studio) API 로 그림 생성 → `out` 경로에 저장 → 커밋
3. 결과 로그: `tools/wan/out/<이름>.log.json` (키는 기록하지 않음)

키: GitHub Secrets `DASHSCOPE_API_KEY` (WAN_API_KEY 등도 인식). 채팅·코드에 키를 넣지 말 것.
비용: wan2.6-t2i 장당 약 $0.03.
