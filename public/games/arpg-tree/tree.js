// 패시브 트리 화면 (2D·3D 공통). openTree(G, onClose)
import { TREE, NODE, canLearn, learn } from './core.js';
const ICON = new Image(); ICON.src = '/games/arpg-tree/icons.webp';
const CSS = `
#tree{position:absolute;inset:0;z-index:20;background:radial-gradient(ellipse at 50% 45%,#2a2238,#0c0a12 75%);display:flex;flex-direction:column;color:#efe6d6;font-family:system-ui,-apple-system,'Apple SD Gothic Neo',sans-serif}
#tree .tt{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 6px}
#tree .tt b{font-size:17px;color:#e8c983;letter-spacing:.5px}#tree .pts{font-size:13px;font-weight:800;background:#3a2a10;border:1px solid #c9a14a;border-radius:12px;padding:4px 10px;color:#ffd77a}
#tree .x{border:0;border-radius:10px;background:#3a3248;color:#fff;font:inherit;font-weight:900;font-size:14px;padding:8px 14px}
#tree canvas{flex:1;width:100%;min-height:0;touch-action:none}
#tree .info{margin:0 10px calc(12px + env(safe-area-inset-bottom));background:rgba(20,16,28,.95);border:1px solid #6a5a3a;border-radius:14px;padding:10px 12px;display:flex;gap:10px;align-items:center;min-height:72px}
#tree .info i{width:44px;height:44px;flex-shrink:0;background:url(/games/arpg-tree/icons.webp) 0 0/1600% 100% no-repeat}
#tree .info .tx{flex:1}#tree .info .tx b{font-size:15px;display:block}#tree .info .tx small{font-size:12.5px;color:#cfc2a8;line-height:1.4}
#tree .info .tg{font-size:10px;font-weight:800;padding:1px 6px;border-radius:6px;margin-left:6px;vertical-align:2px}
#tree .lb{border:0;border-radius:12px;background:linear-gradient(#ffd77a,#d89a2a);color:#3a2000;font:inherit;font-weight:900;font-size:14px;padding:10px 14px;box-shadow:0 3px 0 #8a5a10}
#tree .lb:disabled{filter:grayscale(1) brightness(.6)}`;
const TAG = { s: ['작은 노드', '#5a5a6a'], n: ['특수', '#3a6aa8'], sk: ['스킬', '#a8501a'], k: ['핵심', '#8a2a6a'], start: ['시작', '#555'] };
export function openTree(G, onClose) {
  if (!document.getElementById('treeCss')) { const st = document.createElement('style'); st.id = 'treeCss'; st.textContent = CSS; document.head.appendChild(st); }
  const root = document.createElement('div'); root.id = 'tree'; root.innerHTML = `<div class="tt"><b>패시브 트리</b><span class="pts" id="tPts"></span><button class="x" id="tX">닫기 ▶</button></div><canvas id="tCv"></canvas><div class="info" id="tInfo"></div>`;
  (document.getElementById('app') || document.body).appendChild(root);
  const cv = root.querySelector('#tCv'), ctx = cv.getContext('2d'); let W, H, DPR, cam = { x: 0, y: -1.0, s: 52 }, sel = null, drag = null, raf;
  const resize = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; DPR = Math.min(2, devicePixelRatio || 1); cv.width = W * DPR; cv.height = H * DPR; cam.s = W / 12.6; };
  const ro = new ResizeObserver(resize); ro.observe(cv);
  const sx = (x) => W / 2 + (x - cam.x) * cam.s, sy = (y) => H / 2 + (y - cam.y) * cam.s;
  const rad = (n) => ({ s: 0.27, n: 0.38, sk: 0.45, k: 0.52, start: 0.4 }[n.t] * cam.s);
  function info() { const p = root.querySelector('#tPts'); p.textContent = `남은 포인트 ${G.points}`; const box = root.querySelector('#tInfo');
    if (!sel) { box.innerHTML = `<div class="tx"><b>노드를 눌러 보세요</b><small>배운 노드와 이어진 노드만 배울 수 있어요. 손가락으로 끌어서 둘러봐요.</small></div>`; return; }
    const n = NODE[sel], has = G.learned.has(sel), ok = canLearn(G, sel), [tg, tc] = TAG[n.t];
    box.innerHTML = `<i style="background-position:${n.ic / 15 * 100}% 0"></i><div class="tx"><b>${n.name}<span class="tg" style="background:${tc}">${tg}</span></b><small>${n.desc}</small></div><button class="lb" id="tL" ${ok ? '' : 'disabled'}>${has ? '배움' : ok ? '배우기' : G.points ? '이어진 곳 아님' : '포인트 없음'}</button>`;
    const b = root.querySelector('#tL'); if (b) b.onclick = () => { if (learn(G, sel)) { pulse = { id: sel, t: 0 }; info(); } }; }
  let pulse = null;
  function draw(tm) { raf = requestAnimationFrame(draw); if (!W) return; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    // 바탕 원 무늬
    ctx.strokeStyle = 'rgba(200,170,110,.07)'; ctx.lineWidth = 1; for (let r = 1; r <= 6; r++) { ctx.beginPath(); ctx.arc(sx(0), sy(0), r * cam.s, 0, 7); ctx.stroke(); }
    // 연결선
    const done = new Set(); for (const n of TREE) for (const l of n.links) { const k = [n.id, l].sort().join('|'); if (done.has(k)) continue; done.add(k); const o = NODE[l], a = G.learned.has(n.id), b = G.learned.has(l);
      ctx.strokeStyle = a && b ? '#e8c983' : a || b ? 'rgba(232,201,131,.45)' : 'rgba(140,130,150,.28)'; ctx.lineWidth = a && b ? 4 : 3; ctx.beginPath(); ctx.moveTo(sx(n.x), sy(n.y)); ctx.lineTo(sx(o.x), sy(o.y)); ctx.stroke(); }
    // 노드
    for (const n of TREE) { const x = sx(n.x), y = sy(n.y), r = rad(n), has = G.learned.has(n.id), ok = canLearn(G, n.id);
      if (has) { const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2); g.addColorStop(0, n.t === 'k' ? 'rgba(255,120,220,.45)' : 'rgba(255,210,120,.4)'); g.addColorStop(1, 'rgba(255,210,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, 7); ctx.fill(); }
      ctx.fillStyle = has ? '#3a2a14' : '#1a1622'; ctx.beginPath(); if (n.t === 'sk') { for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); } else ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.lineWidth = n.t === 'k' ? 4 : n.t === 's' ? 2 : 3; ctx.strokeStyle = has ? (n.t === 'k' ? '#ff8ae0' : '#ffd77a') : ok ? `rgba(255,230,150,${0.5 + 0.5 * Math.sin(tm / 200)})` : '#5a5268'; ctx.stroke();
      if (n.t === 'k') { ctx.strokeStyle = has ? '#ffd77a' : '#4a4258'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.stroke(); }
      if (ICON.complete) { ctx.globalAlpha = has ? 1 : ok ? 0.85 : 0.45; const s = r * 1.35; ctx.drawImage(ICON, n.ic * 96, 0, 96, 96, x - s / 2, y - s / 2, s, s); ctx.globalAlpha = 1; }
      if (sel === n.id) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(x, y, r + 9, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      if (n.t !== 's' && n.t !== 'start') { ctx.fillStyle = has ? '#ffe2a0' : '#a89cb8'; ctx.font = `800 ${Math.max(10, cam.s * 0.2)}px system-ui`; ctx.textAlign = 'center'; ctx.fillText(n.name, x, y + r + cam.s * 0.28); } }
    if (pulse) { pulse.t += 1 / 60; const n = NODE[pulse.id], a = 1 - pulse.t; if (a <= 0) pulse = null; else { ctx.strokeStyle = `rgba(255,220,130,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx(n.x), sy(n.y), rad(n) + pulse.t * 40, 0, 7); ctx.stroke(); } } }
  raf = requestAnimationFrame(draw);
  cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: 0, px: e.clientX - r.left, py: e.clientY - r.top }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy)); cam.x = drag.cx - dx / cam.s; cam.y = drag.cy - dy / cam.s; });
  cv.addEventListener('pointerup', () => { if (drag && drag.moved < 8) { let best = null, bd = 1e9; for (const n of TREE) { const d = Math.hypot(sx(n.x) - drag.px, sy(n.y) - drag.py); if (d < bd && d < rad(n) + 14) { bd = d; best = n; } } if (best) { if (sel === best.id && canLearn(G, best.id)) { learn(G, best.id); pulse = { id: best.id, t: 0 }; } sel = best.id; info(); } } drag = null; });
  cv.addEventListener('wheel', (e) => { cam.s = Math.max(30, Math.min(110, cam.s * (e.deltaY < 0 ? 1.1 : 0.9))); }, { passive: true });
  root.querySelector('#tX').onclick = () => { cancelAnimationFrame(raf); ro.disconnect(); root.remove(); onClose && onClose(); };
  info(); return { select(id) { sel = id; info(); }, learn(id) { if (learn(G, id)) { sel = id; info(); } } };
}
