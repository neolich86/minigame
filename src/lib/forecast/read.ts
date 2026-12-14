// 스포츠 승부 예측 — 화면용 데이터 읽기 (서버 컴포넌트에서 호출, 공개 읽기 키 사용)
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import type { TeamInfo } from "./teams";
import type { LeagueSim, MatchRow, Prediction, RatingPoint, StandingGroup } from "./shared";

let client: SupabaseClient | null = null;
function db(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export * from "./shared";

const TEAM_COLS = "id,name,short_name,tla,club_colors,name_ko";
const MATCH_COLS = `id,competition,season,matchday,stage,utc_date,status,home_score,away_score,home_score_90,away_score_90,duration,home:fc_teams!fc_matches_home_id_fkey(${TEAM_COLS}),away:fc_teams!fc_matches_away_id_fkey(${TEAM_COLS}),pred:fc_predictions(match_id,model_version,p_home,p_draw,p_away,exp_home,exp_away,top_scores,factors,locked_at,result,hit)`;
// club_colors 열이 없을 때(0010 미실행)를 위한 대체
const TEAM_COLS_OLD = "id,name,short_name,tla,name_ko";
const MATCH_COLS_OLD = MATCH_COLS.replaceAll(TEAM_COLS, TEAM_COLS_OLD);

type Raw = Omit<MatchRow, "pred"> & { pred: Prediction | Prediction[] | null };
const norm = (r: Raw): MatchRow => ({ ...r, pred: Array.isArray(r.pred) ? (r.pred[0] ?? null) : r.pred });

async function selectMatches(build: (cols: string) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<MatchRow[]> {
  let { data, error } = await build(MATCH_COLS);
  if (error && /club_colors/.test(error.message)) ({ data, error } = await build(MATCH_COLS_OLD));
  if (error) throw new Error(error.message);
  return ((data ?? []) as Raw[]).map(norm);
}

/** 기간 안의 경기 (UTC ISO 범위) */
async function matchesBetween_(fromIso: string, toIso: string, comp?: string): Promise<MatchRow[]> {
  const c = db();
  if (!c) return [];
  return selectMatches((cols) => {
    let q = c.from("fc_matches").select(cols).gte("utc_date", fromIso).lt("utc_date", toIso).order("utc_date").order("id").limit(400);
    if (comp) q = q.eq("competition", comp);
    return q;
  });
}

async function matchById_(id: number): Promise<MatchRow | null> {
  const c = db();
  if (!c) return null;
  const rows = await selectMatches((cols) => c.from("fc_matches").select(cols).eq("id", id).limit(1));
  return rows[0] ?? null;
}

/** 여러 경기 (내 예측 카드) */
async function matchesByIds_(ids: number[]): Promise<MatchRow[]> {
  const c = db();
  if (!c || !ids.length) return [];
  return selectMatches((cols) => c.from("fc_matches").select(cols).in("id", ids.slice(0, 30)).order("utc_date").order("id"));
}

/** 팀의 최근 끝난 경기 (before 이전) */
async function recentForm_(teamId: number, beforeIso: string, n = 5): Promise<MatchRow[]> {
  const c = db();
  if (!c) return [];
  return selectMatches((cols) =>
    c
      .from("fc_matches")
      .select(cols)
      .or(`home_id.eq.${teamId},away_id.eq.${teamId}`)
      .eq("status", "FINISHED")
      .lt("utc_date", beforeIso)
      .order("utc_date", { ascending: false })
      .limit(n),
  );
}

async function headToHead_(a: number, b: number, beforeIso: string, n = 6): Promise<MatchRow[]> {
  const c = db();
  if (!c) return [];
  return selectMatches((cols) =>
    c
      .from("fc_matches")
      .select(cols)
      .or(`and(home_id.eq.${a},away_id.eq.${b}),and(home_id.eq.${b},away_id.eq.${a})`)
      .eq("status", "FINISHED")
      .lt("utc_date", beforeIso)
      .order("utc_date", { ascending: false })
      .limit(n),
  );
}


async function ratingHistory_(teamId: number, sinceIso: string): Promise<RatingPoint[]> {
  const c = db();
  if (!c) return [];
  const { data, error } = await c.from("fc_ratings").select("date,elo,attack,defense").eq("team_id", teamId).gte("date", sinceIso.slice(0, 10)).order("date");
  if (error) return [];
  return (data ?? []) as RatingPoint[];
}


async function standings_(comp: string): Promise<{ season: number; groups: StandingGroup[]; updated_at: string } | null> {
  const c = db();
  if (!c) return null;
  const { data, error } = await c.from("fc_standings").select("season,data,updated_at").eq("competition", comp).order("season", { ascending: false }).limit(1);
  if (error || !data?.length) return null;
  return { season: data[0].season, groups: (data[0].data ?? []) as StandingGroup[], updated_at: data[0].updated_at };
}

async function teamsByIds_(ids: number[]): Promise<Map<number, TeamInfo>> {
  const c = db();
  const out = new Map<number, TeamInfo>();
  if (!c || !ids.length) return out;
  const first = await c.from("fc_teams").select(TEAM_COLS).in("id", ids);
  let data: unknown[] | null = first.data;
  if (first.error && /club_colors/.test(first.error.message)) data = (await c.from("fc_teams").select(TEAM_COLS_OLD).in("id", ids)).data;
  for (const t of (data ?? []) as TeamInfo[]) out.set(t.id, t);
  return out;
}

/** 팀별 최신 레이팅 (오늘 스냅샷) */
async function latestRatings_(ids: number[]): Promise<Map<number, RatingPoint>> {
  const c = db();
  const out = new Map<number, RatingPoint>();
  if (!c || !ids.length) return out;
  const since = new Date(Date.now() - 10 * 86400_000).toISOString().slice(0, 10);
  const { data } = await c.from("fc_ratings").select("team_id,date,elo,attack,defense").in("team_id", ids).gte("date", since).order("date");
  for (const r of (data ?? []) as (RatingPoint & { team_id: number })[]) out.set(r.team_id, r);
  return out;
}

export interface GradedRow {
  match_id: number;
  p_home: number;
  p_draw: number;
  p_away: number;
  result: "H" | "D" | "A";
  hit: boolean;
  brier: number;
  logloss: number;
  utc_date: string;
  competition: string;
}

/** 채점된 운영 예측 전부 (모델 성적 페이지) */
async function gradedPredictions_(): Promise<GradedRow[]> {
  const c = db();
  if (!c) return [];
  const out: GradedRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await c
      .from("fc_predictions")
      .select("match_id,p_home,p_draw,p_away,result,hit,brier,logloss,m:fc_matches!inner(utc_date,competition)")
      .not("result", "is", null)
      .order("match_id")
      .range(from, from + 999);
    if (error) break;
    for (const r of (data ?? []) as unknown as (Omit<GradedRow, "utc_date" | "competition"> & { m: { utc_date: string; competition: string } })[])
      out.push({ ...r, utc_date: r.m.utc_date, competition: r.m.competition });
    if (!data || data.length < 1000) break;
  }
  return out;
}

async function leagueSim_(comp: string): Promise<{ season: number; run_at: string; data: LeagueSim } | null> {
  const c = db();
  if (!c) return null;
  const { data, error } = await c.from("fc_league_sims").select("season,run_at,data").eq("competition", comp).order("season", { ascending: false }).limit(1);
  if (error || !data?.length) return null;
  return data[0] as { season: number; run_at: string; data: LeagueSim };
}

/** 마지막으로 데이터가 갱신된 시각 — 경기 결과 동기화와 예측 생성 중 더 늦은 쪽 */
async function lastUpdated_(): Promise<string | null> {
  const c = db();
  if (!c) return null;
  const [m, p] = await Promise.all([
    c.from("fc_matches").select("updated_at").order("updated_at", { ascending: false }).limit(1),
    c.from("fc_predictions").select("updated_at").order("updated_at", { ascending: false }).limit(1),
  ]);
  const xs = [m.data?.[0]?.updated_at, p.data?.[0]?.updated_at].filter((x): x is string => typeof x === "string");
  return xs.length ? xs.sort().at(-1)! : null;
}

export const cloudReady = () => db() !== null;

// ───────── 캐시: 같은 화면을 여러 사람(검색 로봇 포함)이 봐도 Supabase 는 10분에 한 번만 읽는다 ─────────
// (Supabase 무료 플랜 데이터 전송량·로그 절약. 경기 결과 동기화는 하루 4번이라 10분 늦어도 괜찮음)
const MIN = 60;
const keep = <A extends unknown[], R>(name: string, fn: (...a: A) => Promise<R>, sec = 10 * MIN) => unstable_cache(fn, ["fc-read-v1", name], { revalidate: sec });
/** 시각 인자를 10분 단위로 내림 — 매번 바뀌는 '지금' 때문에 캐시가 빗나가지 않게 */
const bucket = (iso: string, ms = 10 * MIN * 1000) => { const t = Date.parse(iso); return Number.isFinite(t) ? new Date(Math.floor(t / ms) * ms).toISOString() : iso; };
const sortIds = (ids: number[]) => [...new Set(ids)].sort((x, y) => x - y);

const _between = keep("between", (a: string, b: string, comp: string) => matchesBetween_(a, b, comp || undefined));
export const matchesBetween = (fromIso: string, toIso: string, comp?: string) => _between(bucket(fromIso), bucket(toIso), comp ?? "");
export const matchById = keep("byId", (id: number) => matchById_(id));
const _byIds = keep("byIds", (ids: number[]) => matchesByIds_(ids));
export const matchesByIds = (ids: number[]) => _byIds(sortIds(ids));
const _form = keep("form", (teamId: number, beforeIso: string, n: number) => recentForm_(teamId, beforeIso, n));
export const recentForm = (teamId: number, beforeIso: string, n = 5) => _form(teamId, bucket(beforeIso), n);
const _h2h = keep("h2h", (a: number, b: number, beforeIso: string, n: number) => headToHead_(a, b, beforeIso, n));
export const headToHead = (a: number, b: number, beforeIso: string, n = 6) => _h2h(a, b, bucket(beforeIso), n);
const _ratings = keep("ratings", (teamId: number, sinceIso: string) => ratingHistory_(teamId, sinceIso), 60 * MIN);
export const ratingHistory = (teamId: number, sinceIso: string) => _ratings(teamId, bucket(sinceIso, 86400_000));
export const standings = keep("standings", (comp: string) => standings_(comp));
const _teams = keep("teams", async (ids: number[]) => [...(await teamsByIds_(ids)).entries()], 6 * 60 * MIN);
export const teamsByIds = async (ids: number[]) => new Map(await _teams(sortIds(ids)));
const _latest = keep("latest", async (ids: number[]) => [...(await latestRatings_(ids)).entries()], 60 * MIN);
export const latestRatings = async (ids: number[]) => new Map(await _latest(sortIds(ids)));
export const gradedPredictions = keep("graded", () => gradedPredictions_(), 60 * MIN);
export const leagueSim = keep("sim", (comp: string) => leagueSim_(comp), 60 * MIN);
export const lastUpdated = keep("updated", () => lastUpdated_(), 5 * MIN);
