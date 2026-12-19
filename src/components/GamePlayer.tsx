"use client";

import Link from "next/link";
import { LoginLink } from "@/components/LoginLink";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "./AppProvider";
import { Leaderboard } from "./Leaderboard";
import { LikeButton } from "./LikeButton";
import { useToasts } from "./Toasts";
import { formatScore, formatVs, gameById, itemPath, playStoreUrl } from "@/lib/games";
import { GAME_RPC } from "@/lib/gameRpc";
import { cloudEnabled, displayName, googleLoginAvailable, sb, signInGoogle, fetchMyRank, fetchMyScores, signInKakao, submitScore, type ScoreRow } from "@/lib/supabase";
import { deleteFiles, deleteShare, fileUrls, loadSave, publishShare, putFile, putPublicFile, shareInfo, storeSave } from "@/lib/saves";
import { errorKey } from "@/lib/i18n";
import { createChallenge, fetchChallenge, fetchTopPct, type Challenge } from "@/lib/challenge";

const PENDING_KEY = "mgh:pending-scores";

interface Pending {
  board: string;
  score: number;
  meta: unknown;
  at: number;
}

function readPending(): Pending[] {
  try {
    const v = JSON.parse(localStorage.getItem(PENDING_KEY) || "[]");
    return Array.isArray(v) ? v.filter((p) => Date.now() - p.at < 1000 * 60 * 60 * 6) : [];
  } catch {
    return [];
  }
}
function writePending(p: Pending[]) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(p.slice(-10)));
  } catch {}
}

/** app: 앱(구글 플레이) 전용 주소 — 주어지면 상단 바 없이 전체 화면, 로그인 후 이 주소로 돌아온다 */
export function GamePlayer({ gameId, app }: { gameId: string; app?: string }) {
  const game = gameById(gameId)!;
  const router = useRouter();
  const { t, lang, user, profile, loading } = useApp();
  const frame = useRef<HTMLIFrameElement>(null);
  const [tab, setTab] = useState(game.boards?.[0]?.id ?? "");
  const [refresh, setRefresh] = useState(0);
  const [sideOpen, setSideOpen] = useState(false);
  const [mine, setMine] = useState<ScoreRow[]>([]);
  const [myRank, setMyRank] = useState<number | null>(null);
  const { push, view: toasts } = useToasts();
  const warnedLogin = useRef(false);
  const board = game.boards?.find((b) => b.id === tab);
  // iframe 주소는 처음 언어로 고정 — 언어 변경은 postMessage로 전달되어 게임이 스스로 다시 로드한다
  const [frameLang] = useState(lang);

  const reloadMine = useCallback(() => {
    if (!user || !game.boards) return;
    fetchMyScores(user.id).then(setMine).catch(() => {});
  }, [user, game.boards]);

  useEffect(reloadMine, [reloadMine, refresh]);
  useEffect(() => {
    if (!user || !tab) {
      setMyRank(null);
      return;
    }
    fetchMyRank(tab).then(setMyRank).catch(() => setMyRank(null));
  }, [user, tab, refresh]);

  const send = useCallback(
    async (boardId: string, score: number, meta: unknown) => {
      try {
        const r = await submitScore(boardId, score, meta);
        if (r?.improved) {
          push(`🏆 ${t("newRecord")} · #${r.rank}`);
          setTab(boardId);
        }
        setRefresh((x) => x + 1);
      } catch (e) {
        push(t(errorKey(e)), true);
      }
    },
    [push, t],
  );

  // 게임(iframe) → 포털 메시지
  useEffect(() => {
    function onMsg(ev: MessageEvent) {
      if (ev.origin !== window.location.origin || ev.source !== frame.current?.contentWindow) return;
      const d = ev.data;
      if (!d || d.mgh !== 1) return;
      if (d.type === "score" && game.boards?.some((b) => b.id === d.board) && Number.isFinite(d.score)) {
        if (!cloudEnabled) return;
        if (user) {
          send(d.board, d.score, d.meta);
        } else if (!loading) {
          // 비로그인 상태의 기록은 보관해 뒀다가 로그인 후 자동 등록
          const list = readPending().filter((p) => !(p.board === d.board && p.score >= d.score));
          const prevBest = list.find((p) => p.board === d.board);
          if (!prevBest || prevBest.score < d.score) {
            writePending([...list.filter((p) => p.board !== d.board), { board: d.board, score: d.score, meta: d.meta, at: Date.now() }]);
          }
          if (!warnedLogin.current) {
            warnedLogin.current = true;
            push(t("loginToRank"));
          }
        }
      }
    }
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [game.boards, user, loading, send, push, t]);

  // 로그인 후 보관된 기록 등록
  useEffect(() => {
    if (!user || !game.boards) return;
    const list = readPending();
    const mineNow = list.filter((p) => game.boards!.some((b) => b.id === p.board));
    if (!mineNow.length) return;
    writePending(list.filter((p) => !mineNow.includes(p)));
    mineNow.forEach((p) => send(p.board, p.score, p.meta));
  }, [user, game.boards, send]);

  const myRow = mine.find((m) => m.game_id === tab);
  const loginHref = `/login?next=${encodeURIComponent(app ?? itemPath(game))}`;

  // 게임 저장(MGH.save) — 로그인 상태 전달 + 저장 요청 처리
  const postToGame = useCallback((msg: Record<string, unknown>) => {
    frame.current?.contentWindow?.postMessage({ ...msg, mgh: 1 }, window.location.origin);
  }, []);
  const sendAuth = useCallback(() => {
    postToGame({
      type: "save:auth",
      cloud: cloudEnabled,
      google: googleLoginAvailable(), // 게임이 '구글로 시작하기' 버튼을 보일지
      user: user ? { id: user.id, name: displayName(user) } : null,
    });
  }, [postToGame, user]);
  useEffect(() => {
    if (game.saves && !loading) sendAuth();
  }, [game.saves, loading, sendAuth]);
  useEffect(() => {
    if (!game.saves) return;
    async function run(op: string, args: Record<string, unknown>): Promise<unknown> {
      switch (op) {
        case "load":
          return loadSave(game.id);
        case "store":
          return storeSave(game.id, args.data, typeof args.prevAt === "string" ? args.prevAt : undefined);
        case "putFile":
          if (!(args.blob instanceof Blob) || typeof args.name !== "string") throw new Error("bad_file");
          return putFile(game.id, args.name, args.blob);
        case "putPublic":
          if (!(args.blob instanceof Blob) || typeof args.name !== "string") throw new Error("bad_file");
          return putPublicFile(game.id, args.name, args.blob);
        case "deleteFiles":
          return deleteFiles(game.id, Array.isArray(args.names) ? args.names.filter((n): n is string => typeof n === "string") : []);
        case "shareInfo":
          return shareInfo(game.id);
        case "sharePublish": {
          const files: Record<string, Blob> = {};
          const raw = (args.files ?? {}) as Record<string, unknown>;
          for (const k of Object.keys(raw)) if (raw[k] instanceof Blob) files[k] = raw[k] as Blob;
          const keep = Array.isArray(args.keep) ? args.keep.filter((n): n is string => typeof n === "string") : [];
          return publishShare(game.id, args.data, files, keep);
        }
        case "shareDelete":
          return deleteShare(game.id);
        case "urls":
          return fileUrls(game.id, Array.isArray(args.names) ? args.names.filter((n): n is string => typeof n === "string") : []);
        case "rpc": {
          const name = String(args.name);
          if (!GAME_RPC[game.id]?.includes(name)) throw new Error("rpc_not_allowed");
          const db = sb();
          if (!db) throw new Error("cloud_disabled");
          const params = args.params && typeof args.params === "object" ? (args.params as Record<string, unknown>) : {};
          const { data, error } = await db.rpc(name, params);
          if (error) throw new Error(error.message);
          return data;
        }
      }
      throw new Error("bad_op");
    }
    function onMsg(ev: MessageEvent) {
      if (ev.origin !== window.location.origin || ev.source !== frame.current?.contentWindow) return;
      const d = ev.data;
      if (!d || d.mgh !== 1) return;
      if (d.type === "ready" && !loading) sendAuth();
      else if (d.type === "save:login") {
        if (d.method === "kakao") signInKakao(app ?? itemPath(game)).catch(() => router.push(loginHref));
        else if (d.method === "google" && googleLoginAvailable()) signInGoogle(app ?? itemPath(game)).catch(() => router.push(loginHref));
        else router.push(loginHref);
      }
      else if (d.type === "save:req") {
        run(String(d.op), (d.args ?? {}) as Record<string, unknown>).then(
          (result) => postToGame({ type: "save:res", id: d.id, ok: true, result }),
          (e: unknown) => postToGame({ type: "save:res", id: d.id, ok: false, error: e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e) }),
        );
      }
    }
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [game, game.saves, game.id, loading, sendAuth, postToGame, loginHref, router, app]);

  // 친구에게 도전하기 — 도전장 링크(?challenge=CODE)로 들어오면 목표 기록을 게임에 알리고, 게임의 도전장 만들기 요청을 처리
  const [target, setTarget] = useState<Challenge | null>(null);
  useEffect(() => {
    if (!game.boards || !cloudEnabled) return;
    const code = new URLSearchParams(window.location.search).get("challenge");
    if (!code) return;
    fetchChallenge(code)
      .then((c) => {
        if (c && game.boards!.some((b) => b.id === c.game_id)) setTarget(c);
      })
      .catch(() => {});
  }, [game.boards]);
  const sendTarget = useCallback(() => {
    if (target)
      postToGame({ type: "chal:target", target: { code: target.code, nickname: target.nickname, score: target.score, board: target.game_id, pct: target.pct } });
  }, [target, postToGame]);
  useEffect(sendTarget, [sendTarget]);
  useEffect(() => {
    if (!game.boards) return;
    const boards = game.boards;
    const myName = user ? profile?.nickname ?? displayName(user) : null;
    async function run(op: string, a: Record<string, unknown>): Promise<unknown> {
      const b = String(a.board ?? "");
      const score = Number(a.score);
      if (!boards.some((x) => x.id === b) || !Number.isFinite(score)) throw new Error("invalid_score");
      if (op === "info") {
        const pct = cloudEnabled ? await fetchTopPct(b, score).catch(() => null) : null;
        return { pct, user: myName, cloud: cloudEnabled };
      }
      if (op === "create") {
        const name = typeof a.name === "string" ? a.name.trim().slice(0, 12) : null;
        const r = await createChallenge(b, score, user ? null : name, a.meta ?? {});
        return { ...r, url: `${window.location.origin}/challenge/${r.code}` };
      }
      throw new Error("bad_op");
    }
    function onMsg(ev: MessageEvent) {
      if (ev.origin !== window.location.origin || ev.source !== frame.current?.contentWindow) return;
      const d = ev.data;
      if (!d || d.mgh !== 1) return;
      if (d.type === "ready") sendTarget();
      else if (d.type === "chal:req") {
        run(String(d.op), (d.args ?? {}) as Record<string, unknown>).then(
          (result) => postToGame({ type: "chal:res", id: d.id, ok: true, result }),
          (e: unknown) => postToGame({ type: "chal:res", id: d.id, ok: false, error: e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e) }),
        );
      }
    }
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [game.boards, user, profile, postToGame, sendTarget]);
  const targetBoard = target ? game.boards?.find((b) => b.id === target.game_id) : undefined;

  return (
    <div className={`play-shell${app ? " app-mode" : ""}`}>
      <div className="play-main">
        {!app && <div className="play-bar">
          <Link prefetch={false} className="back" href="/">
            {t("back")}
          </Link>
          <span className="title">{game.title[lang]}</span>
          <LikeButton id={game.id} variant="bar" />
          {target && targetBoard && (
            <span className="chal-chip" title={lang === "ko" ? "도전장" : "Challenge"}>
              ⚔️ {lang === "ko" ? `${target.nickname}님의 ${targetBoard.vs?.label.ko ?? "기록"} ${formatVs(targetBoard, target.score, lang)}에 도전 중` : `Beat ${target.nickname}'s ${formatVs(targetBoard, target.score, lang)}`}
            </span>
          )}
          {game.playStore && (
            <a className="btn sm play-get" href={playStoreUrl(game.playStore)} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/mgh/google-play.png" alt="" width={15} height={16} />
              {lang === "ko" ? "앱으로 받기" : "Get the app"}
            </a>
          )}
          {game.online && (
            <Link prefetch={false} className="btn sm teal" href={`/online/${game.id}`}>
              {t("onlinePlay")}
            </Link>
          )}
          {game.boards && (
            <button className="btn sm side-toggle-mobile" onClick={() => setSideOpen((v) => !v)}>
              🏆 {sideOpen ? t("hideRanking") : t("showRanking")}
            </button>
          )}
        </div>}
        <iframe
          ref={frame}
          data-mgh-game={game.id}
          className="game-frame"
          src={`${game.src}?lang=${frameLang}&v=${process.env.NEXT_PUBLIC_BUILD_ID}`}
          title={game.title[lang]}
          allow="autoplay; fullscreen; clipboard-write; web-share; geolocation"
          allowFullScreen
        />
      </div>

      {!app && game.boards && board && (
        <aside className={`side${sideOpen ? " open" : ""}`}>
          <div className="side-inner">
            <h3>
              <span>🏆 {t("rankingTitle")}</span>
              <Link prefetch={false} href={`/ranking#${board.id}`} className="linkbtn small">
                {t("fullRanking")}
              </Link>
            </h3>
            {game.boards.length > 1 && (
              <div className="tabs">
                {game.boards.map((b) => (
                  <button key={b.id} className={`tab${b.id === tab ? " on" : ""}`} onClick={() => setTab(b.id)}>
                    {b.label[lang]}
                  </button>
                ))}
              </div>
            )}
            {cloudEnabled &&
              (user ? (
                <div className="mybox">
                  <div>
                    {t("myBest")}
                    <b>{myRow ? formatScore(board, Number(myRow.best_score), lang) : "-"}</b>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {t("myRank")}
                    <b>{myRank ? `#${myRank}` : "-"}</b>
                  </div>
                </div>
              ) : (
                !loading && (
                  <LoginLink next={app ?? itemPath(game)} className="btn primary block" style={{ marginBottom: 14 }}>
                    {t("loginToRank")}
                  </LoginLink>
                )
              ))}
            <Leaderboard board={board} refreshKey={refresh} />
          </div>
        </aside>
      )}
      {toasts}
    </div>
  );
}
