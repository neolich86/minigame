// 스킬 트리 + 자동 공격 핵심 규칙 (2D·3D 공통, 화면 없음). 좌표 단위: m, 경기장 중심 (0,0)
export const IC = { fire: 0, volt: 1, frost: 2, comet: 3, heart: 4, swords: 5, shield: 6, shoe: 7, blood: 8, spark: 9, boom: 10, orb: 11, tornado: 12, gem: 13, skull: 14, dagger: 15 };
// ---------- 패시브 트리 ----------
// t: s=작은 노드, n=특수(노터블), k=핵심(키스톤), sk=스킬 습득
const N = [];
const add = (id, x, y, t, name, desc, ic, mods, links = []) => N.push({ id, x, y, t, name, desc, ic, mods, links });
add('start', 0, 0, 'start', '시작', '여기서부터 길을 넓혀요', IC.orb, {}, ['f1', 'l1', 'c1', 'g1', 'g4']);
// 불 (위)
add('f1', 0, -1, 's', '화염 피해', '화염 피해 +15%', IC.fire, { fire: 0.15 }, ['f2']);
add('f2', 0, -2, 's', '범위', '효과 범위 +10%', IC.fire, { area: 0.1 }, ['f3', 'g2']);
add('f3', 0, -3, 'sk', '화염구', '2.5초마다 터지는 화염구를 던져요', IC.fire, { sk_fireball: 1 }, ['f4', 'f3a', 'f3b']);
add('f3a', -0.9, -3.3, 's', '화염 피해', '화염 피해 +15%', IC.fire, { fire: 0.15 }, ['f4a']);
add('f3b', 0.9, -3.3, 's', '범위', '효과 범위 +12%', IC.fire, { area: 0.12 }, ['f4b']);
add('f4', 0, -4, 'n', '분열하는 불꽃', '화염구 +2개', IC.boom, { fireballN: 2 }, ['f5']);
add('f4a', -1.4, -4.2, 's', '시전 속도', '스킬 대기시간 -8%', IC.spark, { cdr: 0.08 }, ['f6m']);
add('f4b', 1.4, -4.2, 'n', '불타는 땅', '화염구가 터진 자리가 3초 동안 불타요', IC.fire, { burnGround: 1 }, []);
add('f6m', -2.0, -5.1, 'sk', '운석', '6초마다 가장 많은 적에게 운석이 떨어져요', IC.comet, { sk_meteor: 1 }, []);
add('f5', 0, -5, 's', '화염 피해', '화염 피해 +20%', IC.fire, { fire: 0.2 }, ['f6']);
add('f6', 0, -6, 'k', '원소 과부하', '치명타가 안 터져요. 대신 모든 원소 피해 +50%', IC.gem, { overload: 1 }, []);
// 번개 (왼쪽 아래)
const L = (r, side = 0) => { const a = Math.PI * 7 / 6, x = Math.cos(a) * r, y = -Math.sin(a) * r; return [x - Math.sin(a) * side, y - Math.cos(a) * side]; };
add('l1', ...L(1), 's', '공격 속도', '공격 속도 +10%', IC.volt, { aspd: 0.1 }, ['l2']);
add('l2', ...L(2), 's', '치명타', '치명타 확률 +5%', IC.dagger, { crit: 0.05 }, ['l3', 'g3']);
add('l3', ...L(3), 'sk', '번개 사슬', '1.8초마다 적 사이를 튀는 번개를 쏴요', IC.volt, { sk_chain: 1 }, ['l4', 'l3a', 'l3b']);
add('l3a', ...L(3.3, -0.9), 's', '번개 피해', '번개 피해 +15%', IC.volt, { light: 0.15 }, ['l4a']);
add('l3b', ...L(3.3, 0.9), 's', '치명 피해', '치명타 피해 +30%', IC.dagger, { critMul: 0.3 }, ['l4b']);
add('l4', ...L(4), 'n', '연쇄 폭풍', '번개가 2번 더 튀어요', IC.volt, { chain: 2 }, ['l5']);
add('l4a', ...L(4.2, -1.4), 'n', '정전기', '기본 공격이 30% 확률로 작은 번개를 일으켜요', IC.spark, { staticProc: 0.3 }, []);
add('l4b', ...L(4.2, 1.4), 's', '공격 속도', '공격 속도 +12%', IC.volt, { aspd: 0.12 }, []);
add('l5', ...L(5), 's', '번개 피해', '번개 피해 +20%', IC.volt, { light: 0.2 }, ['l6']);
add('l6', ...L(6), 'k', '연쇄 반응', '적이 쓰러지면 작게 폭발해 주변에 피해를 줘요', IC.boom, { chainReact: 1 }, []);
// 냉기 (오른쪽 아래)
const C = (r, side = 0) => { const a = -Math.PI / 6, x = Math.cos(a) * r, y = -Math.sin(a) * r; return [x - Math.sin(a) * side, y - Math.cos(a) * side]; };
add('c1', ...C(1), 's', '최대 체력', '최대 체력 +20', IC.heart, { hp: 20 }, ['c2']);
add('c2', ...C(2), 's', '냉기 피해', '냉기 피해 +20%', IC.frost, { cold: 0.2 }, ['c3', 'g5']);
add('c3', ...C(3), 'sk', '얼음 고리', '3초마다 주변에 얼음 고리를 터뜨려 적을 느리게 해요', IC.frost, { sk_nova: 1 }, ['c4', 'c3a', 'c3b']);
add('c3a', ...C(3.3, -0.9), 's', '방어', '받는 피해 -6%', IC.shield, { dr: 0.06 }, ['c4a']);
add('c3b', ...C(3.3, 0.9), 's', '냉기 피해', '냉기 피해 +15%', IC.frost, { cold: 0.15 }, ['c4b']);
add('c4', ...C(4), 'n', '혹한', '얼음 고리 범위 +40%, 얼어붙는 시간 2배', IC.frost, { novaBig: 1 }, ['c5']);
add('c4a', ...C(4.2, -1.4), 'n', '얼음 갑옷', '체력이 절반 아래면 받는 피해 -25%', IC.shield, { iceArmor: 1 }, []);
add('c4b', ...C(4.2, 1.4), 'sk', '회오리', '회오리 2개가 내 주변을 돌며 적을 베어요', IC.tornado, { sk_orbit: 1 }, []);
add('c5', ...C(5), 's', '최대 체력', '최대 체력 +30', IC.heart, { hp: 30 }, ['c6']);
add('c6', ...C(6), 'k', '불굴', '받는 피해 -30%, 이동 속도 -15%', IC.shield, { juggernaut: 1 }, []);
// 가운데 고리 (공통)
add('g1', -0.95, -1.25, 's', '기본 공격', '기본 공격 피해 +20%', IC.swords, { base: 0.2 }, ['g2']);
add('g2', -1.4, -2.3, 's', '생명력 흡수', '준 피해의 2%를 체력으로', IC.blood, { leech: 0.02 }, ['g3x']);
add('g3x', -2.2, -1.6, 'n', '쌍발', '기본 공격 투사체 +1', IC.swords, { proj: 1 }, ['g3']);
add('g3', -2.2, -0.2, 's', '이동 속도', '이동 속도 +10%', IC.shoe, { move: 0.1 }, []);
add('g4', 1.0, -1.2, 's', '최대 체력', '최대 체력 +20', IC.heart, { hp: 20 }, ['g6']);
add('g6', 1.6, -2.2, 's', '체력 재생', '초당 체력 +1', IC.heart, { regen: 1 }, ['g7']);
add('g7', 2.3, -1.4, 'n', '관통', '기본 공격이 적 2마리를 꿰뚫어요', IC.dagger, { pierce: 2 }, ['g5']);
add('g5', 2.2, -0.2, 's', '배움의 보석', '경험치 획득 +30%', IC.gem, { pickup: 0.3 }, []);
export const TREE = N; export const NODE = Object.fromEntries(N.map((n) => [n.id, n]));
// 양방향 연결
for (const n of N) for (const l of n.links) { const o = NODE[l]; if (o && !o.links.includes(n.id)) o.links.push(n.id); }
export function canLearn(G, id) { const n = NODE[id]; return G.points > 0 && !G.learned.has(id) && n.links.some((l) => G.learned.has(l)); }
export function learn(G, id) { if (!canLearn(G, id)) return false; G.learned.add(id); G.points--; recalc(G); G.events.push({ k: 'learn', id }); return true; }
// ---------- 능력치 ----------
export function recalc(G) { const m = {}; for (const id of G.learned) for (const [k, v] of Object.entries(NODE[id].mods)) m[k] = (m[k] || 0) + v; G.m = m; const H = G.hero;
  const oldMax = H.max; H.max = Math.round((130 + (m.hp || 0)) * (1 + 0.04 * (G.level - 1))); if (H.hp > 0) H.hp = Math.min(H.max, H.hp + Math.max(0, H.max - oldMax));
  H.spd = 4.2 * (1 + (m.move || 0)) * (m.juggernaut ? 0.85 : 1); H.aspd = 2.0 * (1 + (m.aspd || 0)); H.crit = m.overload ? 0 : 0.05 + (m.crit || 0); H.critMul = 1.5 + (m.critMul || 0);
  // 기본 공격 원소: 가장 많이 배운 갈래 (같으면 최근에 배운 쪽)
  const cnt = { f: 0, l: 0, c: 0 }; let lastE = null; for (const id of G.learned) { const e = id[0]; if (e in cnt && id !== 'start') { cnt[e]++; lastE = e; } } let best = null; for (const e of ['f', 'l', 'c']) if (cnt[e] && (!best || cnt[e] > cnt[best] || (cnt[e] === cnt[best] && e === lastE))) best = e; G.el = { f: 'fire', l: 'light', c: 'cold' }[best] || null; }
const el = (G, k) => (1 + (G.m[k] || 0)) * (G.m.overload ? 1.5 : 1);
// ---------- 상태 ----------
export function newGame() { const G = { t: 0, hero: { x: 0, y: 0, hp: 130, max: 130, face: 1, atkT: 0, hitT: 0 }, mons: [], shots: [], orbs: [], fx: [], events: [], learned: new Set(['start']), points: 1, level: 1, xp: 0, kills: 0, cd: {}, spawnT: 0, wave: 1, over: false, uid: 0, ARENA: 16 }; recalc(G); return G; }
export const xpNeed = (lv) => Math.round(5 + lv * 4 + lv * lv * 0.5);
const R = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const MT = { slime: { hp: 18, spd: 2.1, dmg: 6, r: 0.45, xp: 1 }, runner: { hp: 10, spd: 3.3, dmg: 5, r: 0.38, xp: 1 }, brute: { hp: 70, spd: 1.5, dmg: 16, r: 0.75, xp: 5 }, boss: { hp: 700, spd: 1.3, dmg: 28, r: 1.3, xp: 40 } };
function spawnMon(G, type) { const T = MT[type], a = R() * Math.PI * 2, d = 9 + R() * 3, sc = 1 + G.t / 150, A = G.ARENA + 2; G.mons.push({ id: ++G.uid, type, x: Math.max(-A, Math.min(A, G.hero.x + Math.cos(a) * d)), y: Math.max(-A, Math.min(A, G.hero.y + Math.sin(a) * d)), hp: T.hp * sc, max: T.hp * sc, spd: T.spd * (0.9 + R() * 0.2), dmg: T.dmg * (1 + G.t / 200), r: T.r, xp: T.xp, slow: 0, hitT: 0, ph: R() * 6 }); }
export function hurt(G, m, d, kind) { if (m.hp <= 0) return; d *= 1 + 0.04 * (G.level - 1); let crit = false; if (kind !== 'burn' && R() < G.hero.crit) { d *= G.hero.critMul; crit = true; } m.hp -= d; m.hitT = 0.12; G.events.push({ k: 'dmg', x: m.x, y: m.y, v: Math.round(d), crit, kind }); if (G.m.leech) G.hero.hp = Math.min(G.hero.max, G.hero.hp + d * G.m.leech);
  if (m.hp <= 0) { G.kills++; G.orbs.push({ x: m.x, y: m.y, v: m.xp }); G.events.push({ k: 'die', x: m.x, y: m.y, type: m.type }); if (G.m.chainReact) { boom(G, m.x, m.y, 1.6, 12 * el(G, 'fire'), 'fire', true); } } }
function boom(G, x, y, r, d, kind, small) { r *= 1 + (G.m.area || 0); for (const m of G.mons) if (m.hp > 0 && Math.hypot(m.x - x, m.y - y) < r + m.r) hurt(G, m, d, kind); G.fx.push({ k: 'boom', x, y, r, kind, t: 0, small }); }
function nearest(G, x, y, maxD = 99, skip) { let b = null, bd = maxD; for (const m of G.mons) { if (m.hp <= 0 || (skip && skip.has(m))) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; b = m; } } return b; }
export function update(G, dt, input) { if (G.over || G.paused) return; G.t += dt; const H = G.hero, m = G.m;
  // 이동
  if (input && (input.x || input.y)) { const l = Math.hypot(input.x, input.y); const k = Math.min(1, l); H.x += input.x / l * H.spd * k * dt; H.y += input.y / l * H.spd * k * dt; if (Math.abs(input.x) > 0.1) H.face = Math.sign(input.x); H.moving = true; } else H.moving = false;
  const A = G.ARENA; H.x = Math.max(-A, Math.min(A, H.x)); H.y = Math.max(-A, Math.min(A, H.y)); H.hp = Math.min(H.max, H.hp + (m.regen || 0) * dt); H.hitT = Math.max(0, H.hitT - dt);
  // 몬스터 생성
  G.spawnT -= dt; const rate = Math.min(6, 1.1 + G.t / 35); if (G.spawnT <= 0) { G.spawnT = 1 / rate; const r = R(); spawnMon(G, r < 0.12 + G.t / 900 ? 'brute' : r < 0.45 ? 'runner' : 'slime'); }
  if (G.t >= G.wave * 60) { G.wave++; spawnMon(G, 'boss'); G.events.push({ k: 'boss' }); }
  // 기본 공격
  H.atkT -= dt; const tg = nearest(G, H.x, H.y, 9); if (tg && H.atkT <= 0) { H.atkT = 1 / H.aspd; const n = 1 + (m.proj || 0); const a0 = Math.atan2(tg.y - H.y, tg.x - H.x); for (let k = 0; k < n; k++) { const a = a0 + (k - (n - 1) / 2) * 0.22; const e = G.el, sp = e === 'light' ? 18 : 13; G.shots.push({ k: 'bolt', el: e, x: H.x, y: H.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, d: 16 * (1 + (m.base || 0)) * (e ? el(G, e) : 1), life: 0.9 * 13 / sp, pierce: m.pierce || 0, hit: new Set() }); } H.face = tg.x >= H.x ? 1 : -1; G.events.push({ k: 'atk' }); }
  // 스킬 (자동)
  const cd = (k, base) => { G.cd[k] = (G.cd[k] ?? base * 0.5) - dt; if (G.cd[k] <= 0) { G.cd[k] = base * (1 - (m.cdr || 0)); return true; } return false; };
  if (m.sk_fireball && cd('fb', 2.5)) { const n = 1 + (m.fireballN || 0); const ts = [...G.mons].filter((x) => x.hp > 0).sort((a, b) => dist(a, H) - dist(b, H)).slice(0, n); ts.forEach((t, i) => G.shots.push({ k: 'fireball', x: H.x, y: H.y, tx: t.x, ty: t.y, t: 0, dur: 0.45 + i * 0.05, d: 28 * el(G, 'fire') })); }
  if (m.sk_chain && cd('ch', 1.8)) chain(G, H, 3 + (m.chain || 0), 22 * el(G, 'light'));
  if (m.sk_nova && cd('nv', 3)) { const r = 3.2 * (m.novaBig ? 1.4 : 1) * (1 + (m.area || 0)); for (const x of G.mons) if (x.hp > 0 && dist(x, H) < r + x.r) { hurt(G, x, 32 * el(G, 'cold'), 'cold'); x.slow = m.novaBig ? 3 : 1.5; } G.fx.push({ k: 'nova', x: H.x, y: H.y, r, t: 0 }); }
  if (m.sk_meteor && cd('mt', 6)) { let best = null, bc = 0; for (const a of G.mons) { if (a.hp <= 0) continue; const c = G.mons.filter((b) => b.hp > 0 && Math.hypot(a.x - b.x, a.y - b.y) < 2.5).length; if (c > bc) { bc = c; best = a; } } if (best) G.shots.push({ k: 'meteor', x: best.x, y: best.y, t: 0, dur: 0.7, d: 70 * el(G, 'fire') }); }
  if (m.sk_orbit) { G.orbitA = (G.orbitA || 0) + dt * 4; for (let k = 0; k < 2; k++) { const a = G.orbitA + k * Math.PI, ox = H.x + Math.cos(a) * 2.2, oy = H.y + Math.sin(a) * 2.2; for (const x of G.mons) if (x.hp > 0 && Math.hypot(x.x - ox, x.y - oy) < x.r + 0.5 && !(x.orbT > 0)) { x.orbT = 0.35; hurt(G, x, 18 * el(G, 'cold'), 'cold'); } } }
  // 투사체
  for (const s of G.shots) {
    if (s.k === 'bolt') { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; for (const x of G.mons) { if (x.hp <= 0 || s.hit.has(x)) continue; if (Math.hypot(x.x - s.x, x.y - s.y) < x.r + 0.2) { s.hit.add(x); hurt(G, x, s.d, s.el || 'phys'); if (s.el === 'fire') boom(G, x.x, x.y, 0.7, s.d * 0.35, 'fire', true); else if (s.el === 'cold') x.slow = Math.max(x.slow, 0.8); else if (s.el === 'light' && R() < 0.3) chain(G, x, 1, s.d * 0.5); if (m.staticProc && R() < m.staticProc) chain(G, x, 1, 8 * el(G, 'light')); if (s.hit.size > s.pierce) { s.done = 1; break; } } } if (s.life <= 0) s.done = 1; }
    else { s.t += dt; if (s.t >= s.dur) { s.done = 1; if (s.k === 'fireball') { boom(G, s.tx, s.ty, 1.7, s.d, 'fire'); if (m.burnGround) G.fx.push({ k: 'burn', x: s.tx, y: s.ty, r: 1.5 * (1 + (m.area || 0)), t: 0, life: 3 }); } else boom(G, s.x, s.y, 2.6, s.d, 'fire'); } } }
  G.shots = G.shots.filter((s) => !s.done);
  for (const f of G.fx) { f.t += dt; if (f.k === 'burn' && f.t < f.life) for (const x of G.mons) if (x.hp > 0 && Math.hypot(x.x - f.x, x.y - f.y) < f.r) hurt(G, x, 10 * el(G, 'fire') * dt, 'burn'); }
  G.fx = G.fx.filter((f) => f.t < (f.life || 0.6));
  // 몬스터 이동·공격
  for (const x of G.mons) { if (x.hp <= 0) continue; x.hitT = Math.max(0, x.hitT - dt); x.slow = Math.max(0, x.slow - dt); x.orbT = (x.orbT || 0) - dt; x.ph += dt * 6; const d = dist(x, H) || 0.01; const sp = x.spd * (x.slow > 0 ? 0.45 : 1);
    if (d > x.r + 0.45) { x.x += (H.x - x.x) / d * sp * dt; x.y += (H.y - x.y) / d * sp * dt; } else { x.atkT = (x.atkT || 0) - dt; if (x.atkT <= 0) { x.atkT = 0.9; let dm = x.dmg * (1 - (m.dr || 0)) * (m.juggernaut ? 0.7 : 1) * (m.iceArmor && H.hp < H.max / 2 ? 0.75 : 1); H.hp -= dm; H.hitT = 0.2; G.events.push({ k: 'hurt', v: Math.round(dm) }); } } }
  for (let i = 0; i < G.mons.length; i++) for (let j = i + 1; j < G.mons.length; j++) { const a = G.mons[i], b = G.mons[j]; if (a.hp <= 0 || b.hp <= 0) continue; const dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy), md = a.r + b.r; if (dd < md && dd > 0.001) { const p = (md - dd) / dd / 2; a.x -= dx * p; a.y -= dy * p; b.x += dx * p; b.y += dy * p; } }
  G.mons = G.mons.filter((x) => x.hp > 0);
  // 경험치
  const pr = 3 * (1 + (m.pickup || 0)); for (const o of G.orbs) { o.age = (o.age || 0) + dt; const d = Math.hypot(o.x - H.x, o.y - H.y) || 0.01; if (d < pr) { o.x += (H.x - o.x) * Math.min(1, dt * 10); o.y += (H.y - o.y) * Math.min(1, dt * 10); } else if (o.age > 0.5) { const v = Math.min(d, (6 + o.age * 14) * dt); o.x += (H.x - o.x) / d * v; o.y += (H.y - o.y) / d * v; } if (d < 0.4) { o.got = 1; G.xp += o.v * (1 + (m.pickup || 0)); } }
  G.orbs = G.orbs.filter((o) => !o.got);
  while (G.xp >= xpNeed(G.level)) { G.xp -= xpNeed(G.level); G.level++; G.points++; recalc(G); H.hp = Math.min(H.max, H.hp + H.max * 0.25); G.events.push({ k: 'level', lv: G.level }); }
  if (H.hp <= 0) { G.over = true; G.events.push({ k: 'over' }); }
}
function chain(G, from, n, d) { const seen = new Set(); let cur = from, pts = [[from.x, from.y]]; for (let k = 0; k < n; k++) { const t = nearest(G, cur.x, cur.y, 6, seen); if (!t) break; seen.add(t); pts.push([t.x, t.y]); hurt(G, t, d, 'light'); cur = t; } if (pts.length > 1) G.fx.push({ k: 'chain', pts, t: 0, life: 0.25 }); }
