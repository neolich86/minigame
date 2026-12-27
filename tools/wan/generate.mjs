// Wan 이미지 생성기 — GitHub Actions 에서만 실행 (키는 Secrets).
// tools/wan/requests/<name>.json : { "model"?, "size"?, "negative"?, "items": [{ "prompt", "out", "size"? }] }
// 처리한 요청은 requests/done/ 으로 옮기고, 결과는 tools/wan/out/<name>.log.json 에 남긴다.
import fs from 'node:fs';
import path from 'node:path';

const KEY = process.env.WAN_KEY || '';
const WS = process.env.WAN_WORKSPACE || '';
const ROOT = process.cwd();
const REQ = path.join(ROOT, 'tools/wan/requests');
const OUT = path.join(ROOT, 'tools/wan/out');
fs.mkdirSync(path.join(REQ, 'done'), { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const secretNames = ['DASHSCOPE_API_KEY', 'WAN_API_KEY', 'ALIBABA_API_KEY', 'DASHSCOPE_KEY', 'WAN_KEY']
  .filter(n => process.env['HAS_' + n] === 'true');

const HOSTS = [
  ...(WS ? [`https://${WS}.ap-southeast-1.maas.aliyuncs.com`] : []),
  'https://dashscope-intl.aliyuncs.com',
  'https://dashscope-us.aliyuncs.com',
  'https://dashscope.aliyuncs.com',
];
const EP = '/api/v1/services/aigc/multimodal-generation/generation';
let goodHost = null;

function findUrls(o, acc = []) {
  if (typeof o === 'string') { if (/^https?:\/\//.test(o)) acc.push(o); }
  else if (Array.isArray(o)) o.forEach(v => findUrls(v, acc));
  else if (o && typeof o === 'object') Object.values(o).forEach(v => findUrls(v, acc));
  return acc;
}

async function call(host, body) {
  const r = await fetch(host + EP, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  let j; try { j = JSON.parse(text); } catch { j = { raw: text.slice(0, 300) }; }
  return { status: r.status, j };
}

async function gen(item, def) {
  // 참고 그림(imageFile: 저장소 안 파일 경로)이 있으면 wan2.6-image 로 편집·재구성
  const ref = item.imageFile ? `data:image/png;base64,${fs.readFileSync(path.join(ROOT, item.imageFile)).toString('base64')}` : null;
  const model = item.model || def.model || (ref ? 'wan2.6-image' : 'wan2.6-t2i');
  const content = [{ text: item.prompt }]; if (ref) content.push({ image: ref });
  const body = {
    model,
    input: { messages: [{ role: 'user', content }] },
    parameters: {
      size: item.size || def.size || '1280*1280',
      n: 1, prompt_extend: false, watermark: false,
      ...(ref ? { enable_interleave: false } : {}),
      ...(item.negative || def.negative ? { negative_prompt: item.negative || def.negative } : {}),
    },
  };
  const hosts = goodHost ? [goodHost] : HOSTS;
  let last;
  for (const h of hosts) {
    const res = await call(h, body);
    last = { host: h, status: res.status, code: res.j.code, message: res.j.message };
    if (res.status === 401 || res.status === 403 || res.j.code === 'InvalidApiKey') continue;
    if (res.status !== 200) return { ok: false, ...last };
    goodHost = h;
    const url = findUrls(res.j.output || {}).find(u => !/\.(mp4|webm)(\?|$)/i.test(u));
    if (!url) return { ok: false, ...last, note: 'no image url in response' };
    const img = await fetch(url);
    const buf = Buffer.from(await img.arrayBuffer());
    const dest = path.join(ROOT, item.out);
    if (!dest.startsWith(ROOT + path.sep)) return { ok: false, note: 'bad out path' };
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
    return { ok: true, host: h, out: item.out, bytes: buf.length, usage: res.j.usage, request_id: res.j.request_id };
  }
  return { ok: false, ...last, note: 'auth failed on all regions' };
}

const files = fs.readdirSync(REQ).filter(f => f.endsWith('.json'));
for (const f of files) {
  const name = f.replace(/\.json$/, '');
  const log = { at: new Date().toISOString(), secretFound: secretNames, keyPresent: !!KEY, results: [] };
  try {
    const def = JSON.parse(fs.readFileSync(path.join(REQ, f), 'utf8'));
    if (!KEY) log.error = 'no API key secret found';
    else for (const it of def.items || []) {
      try { log.results.push({ prompt: it.prompt.slice(0, 80), ...(await gen(it, def)) }); }
      catch (e) { log.results.push({ ok: false, error: String(e).slice(0, 200) }); }
    }
  } catch (e) { log.error = String(e).slice(0, 200); }
  fs.writeFileSync(path.join(OUT, name + '.log.json'), JSON.stringify(log, null, 2));
  fs.renameSync(path.join(REQ, f), path.join(REQ, 'done', f));
  console.log(name, JSON.stringify(log.results.map(r => ({ ok: r.ok, status: r.status, code: r.code }))), log.error || '');
}
