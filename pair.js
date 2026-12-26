// 蓋哥相親配對：把每塊蓋子拖到形狀、大小都對的人孔框上
if (window.KIT) (() => {
const { V, PI, C, std, group, mesh, tex, look, suitor, maiden, outline, U, hs, rr } = { ...ART, U: KIT.U }, { cl, mix, sm, rnd, pick, SFX, voice, save, keep, pop, burst, say, hud } = KIT;
const NAME = { round: '圓形', square: '方形', tri: '三角形', hex: '六角形', oval: '橢圓形' }, S3 = [.62, .8, .98], S4 = [.66, .78, .9, 1.02];
const mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]), o = (t, r = .84, n = 0) => ({ t, r, n }), some = (a, k) => mixed(a).slice(0, k);

/* ================= 場次 ================= */
// mk 回傳 [人孔框們, 多出來的蓋子]；shy 有幾位害羞、只肯給線索
const LV = [
  { t: '第一次相親', s: '形狀', mk: () => [['round', 'square', 'tri'].map(t => o(t))] },
  { t: '大小有別', s: '大小', mk: () => [S3.map(r => o('round', r))] },
  { t: '四種身材', s: '四種', mk: () => [['round', 'square', 'hex', 'oval'].map(t => o(t))] },
  { t: '差一號都不行', s: '尺寸', mk: () => [[...S3.map(r => o('round', r)), o('square', .64), o('square', .92)]] },
  { t: '數一數卡榫', s: '卡榫', mk: () => [[0, 2, 3, 4].map(n => o('round', .86, n))] },
  { t: '害羞的小姐', s: '害羞', shy: 1, mk: () => [[o('round', .64), o('round', .94), o('square', .64), o('square', .92)]] },
  { t: '有人要單身回家', s: '單身', mk: () => { const a = mixed(['round', 'square', 'hex'].flatMap(t => [o(t, .66), o(t, .94)])); return [a.slice(0, 4), a.slice(4)] } },
  { t: '只差一點點', s: '眼力', mk: () => { const a = mixed(S4.map(r => o('round', r))), b = mixed([.66, .78, .9].map(r => o('square', r))); return [[...a.slice(0, 3), ...b.slice(0, 2)], [a[3], b[2]]] } },
  { t: '兩位都害羞', s: '線索', shy: 2, mk: () => { const a = mixed(S3.map(r => o('round', r))), b = mixed(S3.map(r => o('hex', r))); return [[...a, ...b.slice(0, 2), o('oval')], [b[2]]] } },
  { t: '大型相親會', s: '大會', shy: 3, mk: () => { const a = mixed([[.66, 0], [.82, 0], [.98, 0], [.86, 3], [.86, 4]].map(q => o('round', ...q))), b = mixed(some(['square', 'hex'], 1).flatMap(t => S3.map(r => o(t, r)))); return [[...a.slice(0, 3), ...b.slice(0, 2), o(pick(['tri', 'oval']))], [a[3], b[2]]] } },
];

/* ================= 場景 ================= */
const sc = new V.Scene(), cam = new V.PerspectiveCamera(24, 1, 1, 200), Lt = KIT.lights(sc, 11), PITCH = 60 * PI / 180, ground = new V.Plane(new V.Vector3(0, 1, 0), -.3), ray = new V.Raycaster(), P2 = new V.Vector2(), HIT = new V.Vector3(), P3 = new V.Vector3(), tipOn = () => lv <= 2 || LV[lv - 1].shy;
sc.background = C('#d5dcdf'); Lt.key.position.set(-7, 16, 5); Lt.key.intensity = .8; Lt.hemi.intensity = .55; Lt.hemi.groundColor = C('#ccd3d6');
{ const t = U.paveMap.clone(); t.needsUpdate = true; t.repeat.set(22, 22); const g = mesh(new V.PlaneGeometry(74, 74), std('#ffffff', .9, 0, { map: t })); g.rotation.x = -PI / 2; g.castShadow = false; sc.add(g) }
const tray = group(); sc.add(tray);
const cloth = tex(256, 256, (g, w) => { g.fillStyle = '#d3e6ec'; g.fillRect(0, 0, w, w); g.fillStyle = '#e8f2f4'; for (let i = 0; i < 9; i += 2) g.fillRect(i * 32, 0, 32, w); g.fillStyle = 'rgba(38,110,160,.14)'; for (let i = 0; i < 9; i += 2) g.fillRect(0, i * 32, w, 32) });
const TIE = ['#c4164f', '#266ea0', '#d8a13a', '#5f8f7a', '#7d6ba6', '#3f7f93', '#b86a4a', '#6d8cb8'], BOW = ['#e0607e', '#d8a13a', '#5b9bc4', '#7fb29a', '#a48bc4', '#d98a6a'];

/* ================= 狀態 ================= */
let lv = 1, F = [], G = [], drag = null, sel = null, kf = -1, miss = 0, done = 0, t = 0, clock = 0, over = 0, tip = null, W = 8, D = 14, cx = 0, cz = 0, px0 = 0, py0 = 0, t0 = 0, touch = false;
const same = (a, b) => a.t === b.t && a.r === b.r && a.n === b.n;
// 害羞的小姐：挑一句「只有一塊蓋子符合」的線索
function clue(f, i, all, cols) {
  const near = [[-1, '左邊'], [1, '右邊'], [-cols, '上面'], [cols, '下面']].map(([d, w]) => { const j = i + d, g = F[j]; return g && !g.shy && (Math.abs(d) > 1 || (j / cols | 0) === (i / cols | 0)) ? [g.q, w] : null }).filter(Boolean), q = f.q, fam = all.filter(a => a.t === q.t && a.n === q.n).map(a => a.r).sort((a, b) => a - b), k = fam.indexOf(q.r), A = [], B = [], mix2 = all.some(a => a.t === q.t && a.n !== q.n), no = mix2 && !q.n ? '，沒有卡榫' : ''; // 同形狀裡有的有卡榫、有的沒有，線索要講清楚
  for (const [g, w] of near) if (!mix2 && g.t === q.t && g.n === q.n) { const j = fam.indexOf(g.r); if (Math.abs(j - k) === 1) A.push(`我跟${w}那位同形狀，${k > j ? '大' : '小'}一號`) }
  if (!/round|square/.test(q.t) && all.filter(a => !/round|square/.test(a.t)).length === 1) A.push('我不圓也不方');
  if (q.n && all.filter(a => a.n === q.n).length === 1) A.push(`我身上有 ${q.n} 個卡榫`);
  if (fam.length > 1 && (k === 0 || k === fam.length - 1)) B.push(`我要${k ? '最大' : '最小'}的${NAME[q.t]}${no}`);
  if (fam.length === 3 && k === 1) B.push(`我要中間那號的${NAME[q.t]}${no}`); if (fam.length === 1) B.push(`我是${NAME[q.t]}，別問了`);
  return pick(A.length ? A : B.length ? B : [`我是${NAME[q.t]}`]);
}
// 欄數固定，轉向時不會變，不然「左邊那位」的線索會說錯
const colsOf = n => n === 4 ? 2 : 3;
function clear() { for (const x of [...F, ...G]) { sc.remove(x.o); if (x.cv) sc.remove(x.cv); x.el && x.el.remove() } F = []; G = []; if (tip) { tip.remove(); tip = null } }
function reset(n = 1) {
  clear(); lv = n; const L = LV[n - 1], [A, X = []] = L.mk(), fr = mixed(A), all = [...A, ...X]; miss = done = over = 0; t = 0; drag = sel = null; kf = -1; let g0 = 0;
  F = fr.map((q, i) => { const o = maiden(q.t, q.r, q.n, BOW[i % 6]); sc.add(o); return { q, o, i, hop: 0, happy: 0 } });
  mixed(F).slice(0, L.shy || 0).forEach(f => f.shy = true);
  const cols = colsOf(F.length); F.forEach((f, i) => { if (!f.shy) return; f.say = clue(f, i, all, cols); const s = new V.Shape(outline('square', 1.12)), g = new V.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }); g.rotateX(-PI / 2); const a = g.attributes.position, u = g.attributes.uv; for (let k = 0; k < a.count; k++) u.setXY(k, a.getX(k) * .35 + .5, a.getZ(k) * .35 + .5); f.cv = mesh(g, std('#ffffff', .9, 0, { map: cloth })); sc.add(f.cv); f.hz = f.o.head.position.z; f.o.head.position.z = -1.42; f.el = document.createElement('div'); f.el.className = 'clue'; f.el.append(document.createElement('b')); f.el.firstChild.textContent = f.say; KIT.$('fx').append(f.el) });
  const T = mixed(TIE.slice(1)); G = mixed(all).map((q, i) => { const isGai = q.t === 'round' && !g0++; const o = suitor(q.t, q.r, q.n, isGai ? '#c4164f' : T[i % 7]); sc.add(o); return { q, o, i, gai: isGai, st: 'home', y: 0, k: 0, lx: 0, ly: 0, wait: i * .05 } });
  hud({ sc: '', cb: '', clk: `0／${F.length} 對`, slips: null, bar: null });
}
function layout() {
  const a = KIT.asp, h = innerHeight; cam.aspect = a; const n = F.length, m = G.length, fc = colsOf(n), fr = Math.ceil(n / fc), cw = 2.75, ch = 3.15, lw = 2.2, lh = 2.15, top = h < 430 ? 46 : 78, use = 1 - (top + 14) / h;
  /* 左右排或上下排、托盤幾欄，挑畫面最大的那種 */
  let best = null; for (const side of [false, true]) for (let tc = Math.min(2, m); tc <= Math.min(4, m); tc++) { const tr = Math.ceil(m / tc), Tw = tc * lw + .4, Th = tr * lh + .4, w = side ? fc * cw + Tw + .8 : Math.max(fc * cw, Tw) + .3, d = side ? Math.max(fr * ch, Th) : fr * ch + Th + .3, H = Math.max((d + .5) * Math.sin(PITCH) / use, w * 1.04 / a) * (m % tc === 1 && tc > 1 ? 1.03 : 1); if (!best || H < best.H - .01) best = { H, side, tc, tr } }
  const { side, tc, tr } = best;
  const Fw = fc * cw, Fh = fr * ch, Tw = tc * lw + .4, Th = tr * lh + .4, put = (i, c, N, w, d, x, z) => { const r = i / c | 0, k = Math.min(c, N - r * c); return [x + (i % c - (k - 1) / 2) * w, z + r * d] };
  let tx, tz; if (side) { const all = Fw + Tw + .8; W = all; D = Math.max(Fh, Th); cx = 0; cz = 0; const fx = -all / 2 + Fw / 2, fz = -Fh / 2 + ch / 2; F.forEach((f, i) => [f.x, f.z] = put(i, fc, n, cw, ch, fx, fz + .42)); tx = all / 2 - Tw / 2; tz = 0; G.forEach((l, i) => [l.x0, l.z0] = put(i, tc, m, lw, lh, tx, -Th / 2 + .2 + lh / 2)) }
  else { W = Math.max(Fw, Tw) + .3; D = Fh + Th + .3; cx = 0; cz = 0; const z0 = -D / 2; F.forEach((f, i) => [f.x, f.z] = put(i, fc, n, cw, ch, 0, z0 + ch / 2 + .42)); tx = 0; tz = D / 2 - Th / 2; G.forEach((l, i) => [l.x0, l.z0] = put(i, tc, m, lw, lh, 0, D / 2 - Th + .2 + lh / 2)) }
  while (tray.children.length) tray.remove(tray.children[0]); const q = new V.Shape(), x = Tw / 2, y = Th / 2, r = .5; q.moveTo(-x + r, -y); q.lineTo(x - r, -y); q.absarc(x - r, -y + r, r, -PI / 2, 0); q.lineTo(x, y - r); q.absarc(x - r, y - r, r, 0, PI / 2); q.lineTo(-x + r, y); q.absarc(-x + r, y - r, r, PI / 2, PI); q.lineTo(-x, -y + r); q.absarc(-x + r, -y + r, r, PI, PI * 1.5); const g = new V.ExtrudeGeometry(q, { depth: .16, bevelEnabled: false }); g.rotateX(-PI / 2); tray.add(mesh(g, [std('#a9cfdd', .9), std('#6f9db3', .9)])); tray.position.set(tx, 0, tz);
  /* 近大遠小，用算的不準：把四個角投影出來，量實際範圍再縮放、置中 */
  const B = 12 + (tipOn() && h >= 430 ? 58 : 0), xs = [], pts = []; F.forEach(f => pts.push([f.x - 1.3, f.z - 1.75], [f.x + 1.3, f.z - 1.75], [f.x - 1.3, f.z + 1.35], [f.x + 1.3, f.z + 1.35])); pts.push([tx - Tw / 2, tz - Th / 2], [tx + Tw / 2, tz - Th / 2], [tx - Tw / 2, tz + Th / 2], [tx + Tw / 2, tz + Th / 2]);
  let d = 40, ox = 0, oz = 0; for (let k = 0; k < 9; k++) { cam.position.set(ox, d * Math.sin(PITCH), oz + d * Math.cos(PITCH)); cam.lookAt(ox, 0, oz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); let l = 9, t = -9, rr = -9, b = 9; for (const [x, z] of pts) { P3.set(x, .3, z).project(cam); l = Math.min(l, P3.x); rr = Math.max(rr, P3.x); t = Math.max(t, P3.y); b = Math.min(b, P3.y) } const Y1 = 1 - 2 * top / h, Y0 = -1 + 2 * B / h, q = Math.max((rr - l) / (2 - 20 / innerWidth * 2), (t - b) / (Y1 - Y0)), hh = d * Math.tan(12 * PI / 180); ox += (l + rr) / 2 * hh * a; oz -= ((t + b) / 2 - (Y0 + Y1) / 2) * hh / Math.sin(PITCH); d *= q }
  F.forEach(f => f.o.position.set(f.x, 0, f.z)); G.forEach(l => { if (l.st === 'home') l.o.position.set(l.x0, .36, l.z0); if (l.st === 'in') l.o.position.set(l.f.x, .1, l.f.z) });
}
const at = (x, y) => { P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(P2, cam); return ray.ray.intersectPlane(ground, HIT) || HIT.set(99, 0, 99) };
const nearest = (L, x, z, r) => { let b = null, m = r; for (const q of L) { const d = Math.hypot(q.o.position.x - x, q.o.position.z - z); if (d < m) { m = d; b = q } } return b };

/* ================= 配對 ================= */
const free = () => G.filter(l => l.st === 'home' || l.st === 'drag');
function attempt(l, f) {
  sel = null; if (!f || f.done) { l.st = 'back'; return } l.st = 'fly'; l.k = 0; l.f = f; l.from = l.o.position.clone();
  const a = l.q, b = f.q; l.res = same(a, b) ? 'ok' : a.t !== b.t ? 'shape' : a.n !== b.n ? 'notch' : a.r < b.r ? 'small' : 'big';
}
function arrive(l) {
  const f = l.f, p = l.o.position; l.k = 0;
  if (l.res === 'ok') { l.st = 'in'; f.done = l; done++; f.happy = 9; KIT.shake = .06; SFX.clang(.6); SFX.love(); burst(f.x, .6, 12, ['#e0607e', '#f7cfd8', '#ffffff'], { v: 3, g: 3, s: .34, life: .8, z: f.z - .9 }); pop(f.x, .4, '密合！', 'big', f.z); hud({ clk: `${done}／${F.length} 對` });
    if (f.cv) { f.fly = .01; f.el.remove(); f.el = null; } const last = done === F.length; setTimeout(() => mode() && !KIT.quiet && (last ? voice('fit', 1) : say(f.o, pick(['好有安全感', '剛剛好', '就是他']), 1.1, 1.3)), 260); if (!last && done === 1) voice('safe', 1); if (last) { over = .01 } return }
  miss++; hud({ cb: `看錯 ${miss} 次` }); l.st = l.res === 'small' ? 'fall' : 'wob'; const m = { small: ['太小，掉下去了', 'fall', 'ah'], big: ['太大，蓋不下', 'knock', 'sorry'], shape: ['形狀不合', 'bonk', 'sorry'], notch: ['卡榫對不上', 'bonk', 'sorry'] }[l.res]; pop(f.x, .5, m[0], 'big bad', f.z); SFX[m[1]](); if (m[1] !== 'fall') SFX.clang(.35); voice(m[2]); f.hop = .5;
}
const mode = () => KIT.games.pair.on || over;

function update(dt) {
  t += dt; if (tip && (t > 7 || done)) { tip.remove(); tip = null; hud({ clk: `${done}／${F.length} 對` }) }
  if (over) { over += dt; if (over > 2.2) finish() }
}
function finish() {
  over = 0; const s = miss === 0 ? 3 : miss <= 2 ? 2 : 1, S = save.pair = save.pair || {}, had = S[lv] || 0; S[lv] = Math.max(had, s); keep(); SFX.win(); const next = lv < LV.length, again = ['再來一次', () => KIT.open('pair', lv)];
  KIT.result({ t: ['', '勉強湊成', '看對眼了', '天作之合'][s], stars: s, pts: F.length, unit: '對', best: lv === LV.length ? '每次來相親的人都不一樣' : '', tal: [['看錯', miss + ' 次'], ['花了', Math.round(t) + ' 秒'], ...(G.length > F.length ? [['單身回家', G.length - F.length + ' 位']] : [])], r1: next ? [`下一場：${LV[lv].t}`, () => KIT.open('pair', lv + 1)] : ['再辦一場', () => KIT.open('pair', lv)], r2: next ? again : null });
}
function view(dt) {
  clock += dt; const ex = 1 - Math.exp(-dt * 14), d = drag || (sel && sel.o ? sel : null);
  for (const f of F) {
    const l = d || f.done || null, hx = l ? cl((l.o.position.x - f.x) * 13, -40, 40) : Math.sin(clock * .6 + f.i) * 16, hy = l ? cl((l.o.position.z - f.z) * 7, -10, 34) : 12, bl = Math.sin(clock * 1.7 + f.i * 2) > .985; f.lx = mix(f.lx || 0, hx, ex); f.ly = mix(f.ly || 0, hy, ex); f.happy = Math.max(0, f.happy - dt); f.hop = Math.max(0, f.hop - dt);
    look(f.o.F, f.lx, f.done ? 28 : f.ly, bl ? 60 : f.done ? -14 : f.hop > 0 ? -88 : -52, f.hop > 0 ? .4 : -.12, 0); f.o.head.position.y = .3 + (f.done && f.happy > 0 ? Math.abs(Math.sin(clock * 9)) * .16 : 0); f.o.head.rotation.z = f.hop > 0 ? Math.sin(clock * 40) * .08 : 0;
    if (f.cv) { if (f.fly) { f.fly += dt; f.cv.position.set(f.x + f.fly * 5, .3 + f.fly * 7, f.z - f.fly * 3); f.cv.rotation.set(f.fly * 4, 0, f.fly * 3); f.o.head.position.z = mix(f.o.head.position.z, f.hz, ex); if (f.fly > 1.2) { sc.remove(f.cv); f.cv = null } } else f.cv.position.set(f.x, .3, f.z) }
    if (f.el) { const [x, y] = KIT.proj(f.x, .45, f.z); f.el.style.transform = `translate(${x}px,${y}px)`; const w = KIT.proj(f.x + 1, .45, f.z)[0] - x; if (Math.abs(w - (f.pw || 0)) > .5) { f.pw = w; f.el.firstChild.style.cssText = `width:${w * 1.75}px;font-size:${cl(w * .245, 12, 21)}px` } }
  }
  for (const l of G) {
    const p = l.o.position, b = l.o.b; l.k += dt; let lid = -24, bw = -.06, tx = Math.sin(clock * .8 + l.i * 1.7) * 18, ty = -14, rx = 0, rz = 0;
    if (l.st === 'home') { const up = l === sel ? .55 + Math.sin(clock * 6) * .06 : 0; p.x = mix(p.x, l.x0, ex); p.z = mix(p.z, l.z0, ex); p.y = mix(p.y, .36 + up, ex); if (d && d !== l) tx = cl((d.o.position.x - p.x) * 10, -40, 40); if (over) { lid = 10; bw = -.3 } }
    else if (l.st === 'drag') { p.x = mix(p.x, l.tx, 1 - Math.exp(-dt * 30)); p.z = mix(p.z, l.tz, 1 - Math.exp(-dt * 30)); p.y = mix(p.y, 1.1, ex); rz = cl((l.tx - p.x) * -.35, -.35, .35); lid = -60; ty = 10 }
    else if (l.st === 'back') { p.x = mix(p.x, l.x0, ex); p.z = mix(p.z, l.z0, ex); p.y = mix(p.y, .36, ex * .6); if (Math.hypot(p.x - l.x0, p.z - l.z0) < .05) l.st = 'home' }
    else if (l.st === 'fly') { const k = sm(l.k / .2); p.set(mix(l.from.x, l.f.x, k), mix(l.from.y, .75, k), mix(l.from.z, l.f.z, k)); lid = -60; if (l.k >= .2) arrive(l) }
    else if (l.st === 'in') { const k = Math.min(1, l.k / .12); p.set(l.f.x, mix(.75, .1, k * k), l.f.z); b.scale.y = 1 + Math.sin(Math.min(1, l.k / .4) * PI * 3) * .12 * Math.max(0, 1 - l.k / .4); lid = -14; tx = Math.sin(clock + l.i) * 10; ty = -24 }
    else if (l.st === 'fall') { const k = Math.min(1, l.k / .6); p.set(l.f.x, .5 - k * .3, l.f.z); l.o.scale.setScalar(1 - k * .92); l.o.rotation.y = k * 5; lid = -85; bw = .4; if (l.k > .95) { l.o.scale.setScalar(1); l.o.rotation.y = 0; p.set(l.x0, 3, l.z0); l.st = 'back'; SFX.boing() } }
    else if (l.st === 'wob') { p.y = .5; const k = Math.max(0, 1 - l.k / .7); rx = Math.sin(l.k * 22) * .16 * k; rz = Math.cos(l.k * 19) * .2 * k; lid = -80; bw = .35; if (l.k > .75) l.st = 'back' }
    if (Math.sin(clock * 2.1 + l.i * 3) > .99) lid = 62; b.rotation.set(rx, 0, rz); l.lx = mix(l.lx, tx, ex); l.ly = mix(l.ly, ty, ex); look(l.o.F, l.lx, l.ly, lid, bw, 0);
  }
  const s = KIT.shake; if (s) { cam.rotation.z = rnd(-s, s) * .06 } else cam.rotation.z = 0;
}

/* ================= 操作 ================= */
// 用拖的，或先點蓋子再點框，兩種都可以
function down(x, y, e) {
  if (over) return; touch = e.pointerType === 'touch'; const h = at(x, y), l = nearest(free(), h.x, h.z, 1.3), f = nearest(F.filter(f => !f.done), h.x, h.z, 1.5); px0 = x; py0 = y; t0 = clock;
  if (sel && f && (!l || Math.hypot(f.x - h.x, f.z - h.z) < 1.3) && !(l && l !== sel && Math.hypot(l.o.position.x - h.x, l.o.position.z - h.z) < .9)) { attempt(sel, f); return }
  if (l) { drag = l; l.st = 'drag'; l.was = sel === l; sel = null; SFX.tick(); aimAt(x, y) } else sel = null;
}
function aimAt(x, y) { const h = at(x, y - (touch ? 46 : 0)); drag.tx = h.x; drag.tz = h.z }
const move = (x, y) => { if (drag) aimAt(x, y) };
function up(x, y) {
  if (!drag) return; const l = drag; drag = null; if (Math.hypot(x - px0, y - py0) < 9) { l.st = 'home'; sel = l.was ? null : l; return }
  const f = nearest(F, l.tx, l.tz, 1.55); f ? attempt(l, f) : l.st = 'back';
}
function key(k, dn) {
  if (!dn || over) return false; const L = free(), dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[k];
  if (dir) { if (!sel) { sel = L[0]; kf = -1 } else if (kf < 0) sel = L[(L.indexOf(sel) + dir + L.length) % L.length]; else { do kf = (kf + dir + F.length) % F.length; while (F[kf].done); mark() } SFX.tick(); return true }
  if (k === 'Enter' || k === ' ') { if (!sel) { sel = L[0]; return true } if (kf < 0) { kf = F.findIndex(f => !f.done); mark() } else { const f = F[kf]; kf = -1; attempt(sel, f) } return true }
  if (k === 'Backspace') { kf = -1; sel = null; return true } return false;
}
const mark = () => { const f = F[kf]; f.hop = .25; sel.x0k = 1; burst(f.x, .5, 6, '#266ea0', { v: 2, s: .25, life: .4, z: f.z - .9 }) };

KIT.games.pair = { LV, sc, cam, reset, layout, update, view, down, move, up, key, exit: clear,
  start() { if (tipOn()) { tip = document.createElement('div'); tip.className = 'tip top'; tip.textContent = LV[lv - 1].shy ? '蓋著布的小姐只給線索，猜猜她要哪一塊' : '把蓋子拖到對的框上'; KIT.$('fx').append(tip); if (innerHeight < 431) hud({ clk: '' }) } },
  brief: n => ({ small: `第 ${n} 場`, t: LV[n - 1].t, go: '開始配對', dlg: n === LV.length ? [['ring', '人孔框', 'match'], ['gai', '蓋哥', 'try']] : LV[n - 1].shy ? [['ring', '人孔框', '我會害羞…'], ['gai', '蓋哥', 'go']] : [['ring', '人孔框', 'match'], ['gai', '蓋哥', 'try']],
    rule: ['看形狀，把蓋子拖到一樣的人孔框上。太小會掉下去，太大蓋不下。', '都是圓的，但大小不一樣。拖過去比一比再放手。', '橢圓形和六角形也來了。慢慢看，沒有時間限制。', '圓的有三種尺寸，方的有兩種。差一號就不密合。', '蓋子邊緣凸出來的叫卡榫。數量要跟框一樣才對得上。', '蓋著布的小姐不讓你看，只給一句線索。先配好別人，也能用刪去法。', '今天蓋子比框還多，有兩塊注定單身。別急著全部放上去。', '尺寸只差一點點，拖到框上比對看看，再決定要不要放手。', '兩位害羞的小姐，加上一塊多出來的蓋子。線索要一起看。', '形狀、大小、卡榫、線索全部一起來。每次的組合都不同。'][n - 1] }),
  test: { get s() { return { lv, F, G, miss, done, over } }, at, attempt, same, clue: () => F.filter(f => f.shy).map(f => f.say) } };
})();
