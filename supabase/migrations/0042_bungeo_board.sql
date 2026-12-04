-- 길거리 붕어빵 — 하루 최고 매출(원) 랭킹 보드
-- 하루 목표가 1일째 15,000원에서 시작해 날마다 오르므로 상한은 넉넉히 1억 원.
-- SQL Editor에 붙여 넣고 Run (여러 번 실행해도 안전)
insert into public.ranked_boards (game_id, min_score, max_score, min_interval_ms) values
  ('bungeo-day', 100, 100000000, 5000)
on conflict (game_id) do update
  set min_score = excluded.min_score, max_score = excluded.max_score, min_interval_ms = excluded.min_interval_ms;
