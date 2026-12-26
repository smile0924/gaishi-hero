// 蓋哥大彈射：往後拉、放手，把蓋哥彈出去撞飛整條巷子的妖怪
if (window.KIT) KIT.lazy('shot', () => {
const { V, PI, C, std, group, mesh, tex, look, puck, maiden, smell, ghost, fox, plate, banana, cone, car, quiet, dyn, bake, el, hs } = ART, U = KIT.U, { cl, mix, sm, rnd, pick, SFX, voice, save, keep, pop, burst, hud } = KIT;
// 場地座標：u 左右、v 前後（v 越大越靠近公司門口）。直拿時門口在下面，橫拿時整條巷子轉 90 度、門口在左邊
const A = 4.8, B = 9, HOME = 7.7, GR = .85, ROW = 1.55, COL = 1.3, FAST = 28, HIT = 5;

/* ================= 關卡 ================= */
// 每一波用字畫出來，斜線換行，最上面一行離門口最遠。s 臭氣、S 濃臭氣、g 女鬼、f 狐狸、p 槓片、b 香蕉皮、c 三角錐、m 人孔框小姐、H 一百公斤、K 臭氣大王
const LV = [
  { t: '巷口的臭氣', s: '臭氣', sp: 1, w: ['..s.s..', '.s...s./...s...', 's..s..s/..s.s..', '.s.s.s./..s.s../...s...', 's.....s/s.s.s.s', 's.s.s.s/.s.s.s./..s.s../...s...'], d: [['boss', '臭氣', 'escape'], ['gai', '蓋哥', 'go']], r: '按住往後拉，放手就把蓋哥彈出去。撞飛臭氣，別讓它飄到公司門口。三張客訴就輸了。' },
  { t: '香蕉皮加速道', s: '香蕉', sp: 1.1, w: ['..s.s../...b...', 's..s..s/.b...b.', '.s.s.s./s.....s/...b...', 's.s.s.s/.b.b.b.', '...s.../..s.s../.s...s./s..b..s', '.s.s.s./s.s.s.s/b.....b/...b...'], d: [['banana', '香蕉皮', 'ten'], ['gai', '蓋哥', 'grip']], r: '撞到香蕉皮會滑得更快，香蕉皮也會飛出去幫你撞。先瞄準香蕉皮再說。' },
  { t: '三角錐保齡球', s: '保齡', sp: 1.25, w: ['.s.s.s./......./...c...', 's.s.s.s/..s.s../......./.c...c.', '...s.../..s.s../.s.s.s./......./...c...', 's.s.s.s/s.s.s.s/......./c..c..c', 'S..s..S/.s...s./......./..c.c..', 's.s.s.s/.s.s.s./..s.s../...s.../......./.c.b.c.'], d: [['cone', '三角錐', 'what'], ['gai', '蓋哥', 'try']], r: '把三角錐撞出去，它會一路撞倒前面的臭氣。胖的臭氣比較濃，要撞三下。' },
  { t: '健身房來踢館', s: '槓片', sp: 1.35, w: ['...p...', 's.s.s.s/..p.p..', '.p...p./s..b..s', 'p..s..p/.s...s./...c...', 's.p.p.s/.s...s./......./.b...b.', 'p.p.p.p/.s.s.s./......./..c.c..'], d: [['p100', '槓片', 'kg100'], ['gai', '蓋哥', 'notrain']], r: '槓片很重，要撞三下，撞到會彈回來。讓蓋哥在兩片槓片中間彈，一次就能撞好幾下。' },
  { t: '魔王：一百公斤', s: '魔王', sp: 1, w: ['s.s.s.s/.s.s.s.', 'p.....p/.s.s.s./...b...', '...H...'], boss: 1, d: [['p100', '一百公斤', 'kg100'], ['gai', '蓋哥', 'try']], r: '一百公斤會跳起來砸地，把你震開。鑽到牠跟牆壁中間，來回彈最痛。蓋哥的金圈滿了，下一彈就是蓋世一擊。' },
  { t: '人孔框小姐助陣', s: '小姐', sp: 1.5, w: ['s.s.s.s/......./...m...', 'S..s..S/......./.m...m.', 's.p.p.s/.s...s./......./..m.m..', 's.s.s.s/m.....m/.s.s.s./...m...', 'S.S.S.S/......./.m.b.m.', 'p.s.s.p/s.S.S.s/......./m..m..m'], d: [['ring', '人孔框', 'match'], ['gai', '蓋哥', 'fit']], r: '碰到人孔框小姐會彈得更快，她不會消失，可以一直借力。' },
  { t: '半夜的女鬼', s: '女鬼', sp: 1.6, night: 1, w: ['..g.g..', 'g..s..g/.s...s.', '.g.g.g./...m...', 's.g.g.s/g.....g/...c...', 'S.g.g.S/.s.s.s./......./.b...b.', 'g.g.g.g/.g.g.g./......./m..c..m'], d: [['ghost', '女鬼', 'onlyme'], ['gai', '蓋哥', 'appt']], r: '女鬼會忽隱忽現，變透明的時候撞不到。等她現身再彈過去。' },
  { t: '狐狸滿街跑', s: '狐狸', sp: 1.7, w: ['..f.f..', '.f.s.f./s.....s', 'f..f..f/...m...', 's.f.f.s/..s.s../......./.c...c.', 'f.g.g.f/.s.s.s./...b...', 'f.f.f.f/..S.S../......./m..c..m'], d: [['fox', '狐狸', 'poor'], ['gai', '蓋哥', 'fox']], r: '狐狸跑得快，還會左右閃。算好牠要去的地方，或讓三角錐幫忙擋。' },
  { t: '馬路如虎口', s: '車子', sp: 1.9, car: 1, w: ['s.s.s.s/.s.s.s.', 'p.s.s.p/..s.s..', 'f.s.s.f/.s.s.s./...m...', 'S.p.p.S/.s...s./...b...', 'g.f.f.g/s.s.s.s/......./.m...m.', 'S.S.S.S/p.s.s.p/......./c..b..c'], d: [['gai', '蓋哥', 'cars'], ['cone', '三角錐', 'sorry']], r: '地上閃黃線就是有車要來。車會撞飛妖怪，也會把蓋哥撞出去，記得善用。' },
  { t: '魔王：臭氣大王', s: '大王', sp: 1.45, night: 1, w: ['s.S.S.s/.s.s.s./...b...', 'f.p.p.f/g.....g/......./.m...m.', '...K.../......./m.....m'], boss: 1, d: [['boss', '臭氣大王', 'out'], ['gai', '蓋哥', 'iam']], r: '臭氣大王會一直吐小臭氣，剩一半血的時候會生氣。集滿金圈，用蓋世一擊轟牠。' },
], END = LV.length + 1;
// 每關後面再接幾波：把前面的左右翻轉、兩波疊在一起，越後面越擠
{ const flip = s => s.split('/').map(r => [...r].reverse().join('')).join('/'), mix2 = (a, b) => { const p = a.split('/'), q = b.split('/'); return [...Array(Math.max(p.length, q.length))].map((_, i) => [...(p[i] || '.......')].map((c, x) => c !== '.' ? c : (q[i] || '.......')[x]).join('')).join('/') };
  for (const l of LV) { const w = l.w; if (l.boss) w.splice(2, 0, flip(w[1]), mix2(w[0], flip(w[1]))); else w.push(flip(w[3]), mix2(w[4], flip(w[2])), mix2(w[5], w[1])) } }
const ALL = LV.flatMap(l => l.w).filter(w => !/[HK]/.test(w));

/* ================= 場景 ================= */
const sc = new V.Scene(), cam = new V.PerspectiveCamera(24, 1, 1, 200), Lt = KIT.lights(sc, 14), P3 = new V.Vector3(); Lt.key.position.set(-7, 18, 6);
{ const t = U.paveMap.clone(); t.needsUpdate = true; t.repeat.set(26, 26); const g = mesh(new V.PlaneGeometry(90, 90), std('#ffffff', .9, 0, { map: t })); g.rotation.x = -PI / 2; g.position.y = -.02; g.castShadow = false; sc.add(g) }
// 三種光線：白天、傍晚、晚上
const paint = k => { const [a, i, b, c, j] = [['#ffffff', .88, '#ffffff', '#c3d8e1', .5], ['#ffeadb', .88, '#fbf4f2', '#c3d3de', .52], ['#b9d2f5', .62, '#a7c3e4', '#5f7f9c', .46]][k]; Lt.key.color.copy(C(a)); Lt.key.intensity = i; Lt.hemi.color.copy(C(b)); Lt.hemi.groundColor.copy(C(c)); Lt.hemi.intensity = j }; sc.background = C('#c3d8e1');
const alley = group(); sc.add(alley);
const road = tex(512, 960, (g, w, h) => {
  const k = w / (A * 2), y = v => (v + B) * k; g.fillStyle = '#a3c7d5'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(33,56,76,.05)'; g.fillRect(hs(i) * w, hs(i + 5000) * h, 3, 3) }
  g.fillStyle = 'rgba(255,255,255,.62)'; for (let i = 0; i < 9; i++) if (i !== 5 && i !== 6) g.fillRect(w / 2 - 5, y(-8.4 + i * 1.75), 10, 48);
  g.fillStyle = '#266ea0'; g.fillRect(0, y(HOME), w, h); g.fillStyle = '#f2f9f9'; g.fillRect(0, y(HOME), w, 9);
  g.fillStyle = '#5d8296'; g.fillRect(0, 0, w, 34); g.fillStyle = '#21384c'; for (let i = 0; i < 26; i++) g.fillRect(8 + i * 19.4, 7, 11, 20);
});
{ const f = quiet(mesh(new V.PlaneGeometry(A * 2, B * 2), std('#ffffff', .92, 0, { map: road }))); f.rotation.x = -PI / 2; f.receiveShadow = true; alley.add(f);
  const e = std('#f2f9f9', .6), d = std('#7fb0c6', .7), T = .42; for (const m of [-1, 1]) alley.add(mesh(new V.BoxGeometry(T, .34, B * 2 + T * 2), e, m * (A + T / 2), .17, 0), mesh(new V.BoxGeometry(A * 2 + T * 2, .34, T), e, 0, .17, m * (B + T / 2))); for (const m of [-1, 1]) for (let i = 0; i < 9; i++) alley.add(mesh(new V.BoxGeometry(T + .02, .345, .95), d, m * (A + T / 2), .17, -8 + i * 2)); bake(alley) }
// 門口的字，直拿橫拿各一塊，字都是正的
const mat = (w, d, f) => { const m = quiet(mesh(new V.PlaneGeometry(w, d), new V.MeshBasicMaterial({ transparent: true, map: tex(Math.round(w * 96), Math.round(d * 96), (g, a, b) => { g.fillStyle = '#ffffff'; g.font = '900 74px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; f(g, a, b) }) }))); m.rotation.x = -PI / 2; m.position.y = .02; sc.add(m); return m };
const matP = mat(7, 1, (g, a, b) => [...'王發機械'].forEach((c, i) => g.fillText(c, a * (i + .5) / 4, b / 2 + 4))), matL = mat(1, 7, (g, a, b) => [...'王發機械'].forEach((c, i) => g.fillText(c, a / 2, b * (i + .5) / 4))); matP.position.z = (HOME + B) / 2 + .04; matL.position.x = -(HOME + B) / 2 - .04; const slow = mat(2.8, 2.8, (g, a, b) => { g.font = '900 240px "Noto Sans TC",sans-serif'; g.globalAlpha = .62; g.fillText('慢', a / 2, b / 2 + 10) });
// 路邊的盆栽
const leaf = std('#8fbda8', .9), pot = std('#e3b48c', .8), green = group(); for (let i = 0; i < 14; i++) { const m = i % 2 ? 1 : -1, z = -9 + (i >> 1) * 3 + hs(i) * 1.2, x = m * (A + 1.5 + hs(i + 9) * .5), k = .75 + hs(i + 3) * .35; green.add(mesh(new V.CylinderGeometry(.42 * k, .32 * k, .5, 18), pot, x, .25, z), el(leaf, .62 * k, .6 * k, .62 * k, x, .85, z), el(leaf, .42 * k, .42 * k, .42 * k, x + .3, 1.15, z + .12)) } bake(green); sc.add(green);

/* ================= 角色 ================= */
const TY = {
  s: { hp: 1, r: .74, v: 1.05, mk: () => smell(), c: 0, k: .92, col: '#a4cb55' }, S: { hp: 3, r: .98, v: .85, mk: () => smell(true), c: 0, k: .98, col: '#a4cb55' },
  g: { hp: 1, r: .74, v: 1.15, mk: ghost, c: -.85, k: .58, col: '#ffffff' }, f: { hp: 1, r: .72, v: 1.6, mk: fox, c: -.35, k: .82, col: '#ee934f' }, p: { hp: 3, r: .88, v: .8, mk: () => plate(20), c: 0, k: .9, col: '#6d8cb8' },
  b: { r: .66, mk: banana, c: .85, k: .78, col: '#f7cf45', prop: 1 }, c: { r: .62, mk: cone, c: 1.2, k: .66, col: '#ee6f45', prop: 1 }, m: { r: .98, mk: () => maiden(.72), flat: 1, col: '#f7cfd8', prop: 1 },
  H: { hp: 15, r: 1.6, v: .27, mk: () => plate(100), c: 0, k: 1.65, col: '#d94a5f', boss: 1 }, K: { hp: 34, r: 1.9, v: .09, mk: () => smell(true), c: 0, k: 1.95, col: '#a4cb55', boss: 1 },
};
const POOL = [], barTex = tex(8, 8, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w) }), bar = (c, o) => { const s = new V.Sprite(new V.SpriteMaterial({ map: barTex, color: C(c), depthTest: false })); s.center.set(0, .5); s.renderOrder = o; return s };
function take(ty) {
  let e = POOL.find(q => q.ty === ty && !q.o.visible); if (!e) { const T = TY[ty], m = T.mk(), o = group(), a = group(); m.scale.setScalar(T.flat ? 1 : T.k); if (!T.flat) { m.position.y = -T.c * T.k; a.position.set(0, T.r * .9, T.r * .42) } a.add(m); o.add(a); e = { ty, T, o, bd: a, m, F: m.F, r: T.r, tilt: T.flat ? 0 : -.8 };
    if (T.hp > 1) { const w = T.boss ? 2.6 : 1.3; e.bw = w; e.bg = bar('#21384c', 8); e.fg = bar(T.boss ? '#e8173f' : '#ffcf5a', 9); e.bg.scale.set(w + .12, T.boss ? .36 : .27, 1); o.add(e.bg, e.fg) }
    if (ty === 'g') { e.mats = []; const M = new Map(); m.traverse(x => { if (!x.isMesh) return; const f = k => { if (!M.has(k)) { const c = k.clone(); c.transparent = true; M.set(k, c); e.mats.push(c) } return M.get(k) }; x.material = Array.isArray(x.material) ? x.material.map(f) : f(x.material) }) }
    if (ty === 'K') { const g = std('#ffcf5a', .3, .6), q = group(mesh(new V.CylinderGeometry(.42, .38, .2, 24, 1, true), g)); g.side = 2; for (let i = 0; i < 6; i++) { const s = mesh(new V.ConeGeometry(.1, .3, 8), g, Math.cos(i * PI / 3) * .4, .22, Math.sin(i * PI / 3) * .4); q.add(s) } bake(q); q.position.set(0, 1.02, .1); m.add(q) }
    sc.add(o); POOL.push(e) } e.o.visible = true; return e;
}
const G = { u: 0, v: 5.4, a: 0, b: 0, k: 1, sq: 0, hurt: 0 }, me = puck(GR); sc.add(me);
const warp = (u, v) => land ? [-v, u] : [u, v], unwarp = (x, z) => land ? [z, -x] : [x, z];
let land = false;

/* ================= 特效 ================= */
const flatM = (g, c, o = .8) => { const m = quiet(new V.Mesh(g, new V.MeshBasicMaterial({ color: C(c), transparent: true, opacity: o, depthWrite: false }))); m.rotation.x = -PI / 2; m.visible = false; sc.add(m); return m };
const DOT = new V.CircleGeometry(.17, 20), dots = [...Array(26)].map(() => flatM(DOT, '#0b5b8b', .95)), TR = new V.CircleGeometry(.8, 32), trail = [...Array(18)].map(() => flatM(TR, '#ffffff', .4)), RG = new V.RingGeometry(.86, 1, 48), rings = [...Array(8)].map(() => flatM(RG, '#ffffff', .9));
const RN = 72, halo = flatM(new V.RingGeometry(1.0, 1.2, RN, 1, PI / 2, -PI * 2), '#f2f9f9', .75), fill = flatM(new V.RingGeometry(.98, 1.22, RN, 1, PI / 2, -PI * 2), '#f0a81c', 1), hand = flatM(new V.CircleGeometry(.42, 28), '#ffffff', .85); halo.material.side = fill.material.side = 2; halo.visible = fill.visible = true; fill.renderOrder = 2; dots.forEach(d => d.renderOrder = 3);
const lane = flatM(new V.PlaneGeometry(A * 2, 2.1), '#ffcf5a', .6); { const t = tex(512, 112, (g, w, h) => { g.fillStyle = '#fff'; for (let i = -2; i < 14; i++) { g.beginPath(); g.moveTo(i * 44, h); g.lineTo(i * 44 + 22, h); g.lineTo(i * 44 + 62, 0); g.lineTo(i * 44 + 40, 0); g.fill() } }); lane.material.map = t }
let ti = 0, ri = 0, trT = 0;
const ring = (u, v, s, c = '#ffffff', d = .4) => { if (KIT.quiet) return; const r = rings[ri++ % 8], [x, z] = warp(u, v); r.visible = true; r.t = 0; r.d = d; r.s = s; r.material.color.copy(C(c)); r.position.set(x, .06, z) };
const spark = (u, v, n, c, o = {}) => { const [x, z] = warp(u, v); burst(x, o.y || .8, n, c, { v: 5, s: .4, life: .45, ...o, z: z - .9 }) }, word = (u, v, s, c) => { const [x, z] = warp(u, v); pop(x, 1.4, s, c, z) };
let taxi = null; const ride = { st: 0, t: 6, lane: 0, dir: 1, u: 0, hit: [] };

/* ================= 狀態 ================= */
let lv = 1, L = LV[0], E = [], w = 0, W = 0, wt = 0, t = 0, clock = 0, over = 0, win = false, slips = 0, n = 0, shots = 0, combo = 0, bestC = 0, charge = 0, ultT = 0, stop = 0, stopCd = 0, aim = null, ang = 0, kb = false, turn = 0, seen = false, tip = null, bot = 0, plan = null, sp = 1, queue = [], lastPop = 0, ready = false, coast = 0, ang0 = 0;
const threats = () => { let k = queue.length; for (const e of E) if (!e.T.prop && e.st !== 'fly') k++; return k }, speed = () => Math.hypot(G.a, G.b);
function clear() { POOL.forEach(e => e.o.visible = false); E = []; queue = []; [...dots, ...trail, ...rings, hand, lane].forEach(q => q.visible = false); if (taxi) taxi.visible = false; if (tip) { tip.remove(); tip = null } }
function reset(k = 1) {
  clear(); lv = k; const e = k === END; L = e ? { t: '加班', sp: 1, w: [] } : LV[k - 1]; W = L.w.length; w = 0; wt = 0; t = over = slips = n = shots = combo = bestC = charge = ultT = stop = stopCd = 0; win = false; aim = null; kb = false; turn = 0; seen = false; plan = null; sp = L.sp; lastPop = 0; ready = false; coast = 0;
  Object.assign(G, { u: 0, v: 5.4, a: 0, b: 0, k: 1, sq: 0, hurt: 0 }); Object.assign(ride, { st: 0, t: 5, hit: [] }); paint(e || L.night ? 2 : k === 5 || k === 8 ? 1 : 0); show();
}
const show = () => hud({ sc: `${n} 隻`, cb: combo > 2 ? `連撞 ${combo}` : '', clk: lv === END ? `第 ${Math.max(1, w)} 波` : `${Math.max(1, w)}／${W} 波`, slips, bar: lv === END ? null : cl((w - Math.min(1, threats() / 8)) / W) });

/* ================= 出怪 ================= */
const gap = () => lv === END ? Math.max(3.2, 6 - w * .07) : mix(6, 4.2, w / W) - Math.min(2.1, lv * .24);
function wave() {
  w++; wt = 0; let s; if (lv === END) { sp = 1 + Math.min(1.2, w * .034); s = w % 7 === 0 ? (w % 14 ? '...H...' : '...K.../......./m.....m') : ALL[cl(Math.floor(rnd(Math.max(0, w * 1.1 - 9), w * 1.25 + 3)), 0, ALL.length - 1)]; L.car = w > 9 } else s = L.w[w - 1];
  let i = 0; s.split('/').forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') queue.push({ c, u: (x - 3) * COL, v: -7.5 + y * ROW, t: i++ * .05 }) })); if (w > 1 || lv === END) { SFX.gas() } if (/[HK]/.test(s)) { const K = s.includes('K'); setTimeout(() => KIT.games.shot.on && voice(K ? 'out' : 'kg100', 1), 200); word(0, -2, K ? '臭氣大王來了' : '一百公斤來了', 'big') } show();
}
function born(c, u, v, by) { const e = take(c), T = e.T; Object.assign(e, { u: cl(u, -A + e.r, A - e.r), v: T.boss ? -B + e.r + 1.7 : Math.max(-B + e.r, v), hp: T.hp || 1, max: T.hp || 1, st: 'pop', t: 0, a: 0, b: 0, ph: rnd(6), cd: 0, hurt: 0, hits: 0, act: T.boss ? 3.2 : 0, h: 0, mad: false, rot: 0, by }); if (T.boss && lv === END) e.hp = e.max = Math.round(T.hp * (.8 + w * .035)); e.m.rotation.z = 0; E.push(e); if (!by) spark(u, v, 4, T.prop ? '#ffffff' : T.col, { v: 2.4, s: .5 }); return e }
const solid = e => e.st === 'on' && !(e.ty === 'g' && ghostK(e) < .5) && !(e.h > .6), ghostK = e => cl((Math.sin(e.t * 1.9 + e.ph) + .62) * 5);

/* ================= 彈射與碰撞 ================= */
function launch(du, dv, pw) {
  const m = Math.hypot(du, dv) || 1, v = 9 + (FAST - 9) * pw; G.a = du / m * v; G.b = dv / m * v; shots++; combo = 0; aim = null; ready = true; G.sq = -.3; if (tip && shots > 1) { tip.remove(); tip = null }
  if (charge >= 1) { charge = 0; ultT = 2.6; G.a = du / m * FAST; G.b = dv / m * FAST; KIT.shake = .3; KIT.flash(); ring(G.u, G.v, 6, '#ffcf5a', .6); word(G.u, G.v - 1, '蓋世一擊！', 'big'); voice('brand', 1); SFX.clang(1.1); SFX.good(7) } else { SFX.jump(); KIT.tone(180, .16, .22 * (.4 + pw), { to: 520, w: 'triangle' }) } show();
}
const hold = s => { if (stopCd > 0) return; stop = s; stopCd = .16 };
function fling(e, a, b, v) { const m = Math.hypot(a, b) || 1; e.st = 'fly'; e.t = 0; e.a = a / m * v; e.b = b / m * v; e.hits = 0; e.h = 0; e.spin = rnd(9, 15) * (Math.random() < .5 ? -1 : 1) }
function hurt(e, d, a, b, v, by) {
  if (e.cd > 0) return false; e.cd = .1; e.hp -= d; e.hurt = .3; combo++; bestC = Math.max(bestC, combo); if (!ultT) { const was = charge; charge = Math.min(1, charge + .034 + Math.min(.04, combo * .004)); if (was < 1 && charge >= 1) { SFX.love(); word(G.u, G.v, '金圈滿了！', 'big'); ring(G.u, G.v, 3, '#ffcf5a', .5) } }
  const [x, z] = [e.u, e.v]; if (e.hp > 0) { SFX.clang(e.T.boss ? .8 : .5); spark(x, z, 6, '#ffffff'); ring(x, z, e.r * 1.7, '#ffffff', .25); hold(e.T.boss ? .06 : .035); KIT.shake = e.T.boss ? .12 : .06; e.a += a * 2.2; e.b += b * 2.2; show(); return false }
  n++; if (!e.T.boss && Math.random() < .12) voice('ah'); SFX.squish(); SFX.good(Math.min(7, combo - 1)); spark(x, z, 9, [e.T.col, '#ffffff'], { v: 6 }); ring(x, z, 1.9, e.T.col, .35); hold(.03); KIT.shake = Math.min(.2, .05 + combo * .012);
  if (e.T.boss) { boom(e) } else { const big = { 5: '好球！', 8: '太神啦！', 12: '全倒！', 18: '蓋世無雙！' }[combo]; if (big) { word(x, z, big, 'big'); KIT.shake = .22; voice(pick(['go', 'safe'])) } else if (combo > 1 && t - lastPop > .16) { lastPop = t; word(x, z, `連撞 ${combo}`) } fling(e, a, b, v) } show(); return true;
}
function boom(e) { e.st = 'gone'; e.o.visible = false; KIT.shake = .4; KIT.flash(); SFX.clang(1.2); SFX.fall(); for (let i = 0; i < 3; i++) { ring(e.u, e.v, 4 + i * 2.4, i % 2 ? '#ffffff' : e.T.col, .5 + i * .18); spark(e.u, e.v, 14, [e.T.col, '#ffffff', '#ffcf5a'], { v: 9, s: .7, life: .9 }) } word(e.u, e.v, '打倒魔王！', 'big'); E.filter(q => !q.T.prop && q.st === 'on' && q !== e).forEach(q => { q.cd = 0; q.hp = 0; hurt(q, 1, q.u - e.u, q.v - e.v, 18) }) }
function slip(e) { slips++; combo = 0; SFX.bad(); KIT.shake = .3; KIT.flash(); word(e.u, HOME - .6, '客訴！', 'big bad'); voice(slips > 2 ? 'quit' : 'sorry', slips > 2); spark(e.u, HOME, 10, '#e8173f'); if (e.T.boss) { e.v = -5; e.st = 'pop'; e.t = 0 } else { e.st = 'gone'; e.o.visible = false } if (slips >= 3 && !over) { over = .01; win = false; aim = null } show() }

function walls(o, r, k) { let h = 0; if (o.u < -A + r) { o.u = -A + r; o.a = Math.abs(o.a) * k; h = 1 } else if (o.u > A - r) { o.u = A - r; o.a = -Math.abs(o.a) * k; h = 1 } if (o.v < -B + r) { o.v = -B + r; o.b = Math.abs(o.b) * k; h = 1 } else if (o.v > B - r) { o.v = B - r; o.b = -Math.abs(o.b) * k; h = 1 } return h }
function step(q) {
  const v0 = speed(), r = GR * G.k; G.u += G.a * q; G.v += G.b * q;
  if (v0 > 0) { let v = ultT ? Math.max(v0, FAST * .95) : Math.max(0, v0 * Math.exp(-.36 * q) - 2.1 * q); G.a *= v / v0; G.b *= v / v0 } if (ultT) ultT = Math.max(0, ultT - q);
  if (walls(G, r, .95) && v0 > 4) { G.sq = Math.min(.35, v0 * .013); if (!KIT.quiet) { KIT.tone(160, .07, Math.min(.3, v0 * .011), { to: 90 }); if (v0 > 12) spark(G.u, G.v, 3, '#ffffff', { v: 3, s: .25, life: .3 }) } if (v0 > 20) KIT.shake = Math.max(KIT.shake, .05) }
  for (const e of E) {
    if (e.st === 'gone' || e.st === 'fly') continue; const du = e.u - G.u, dv = e.v - G.v, d = Math.hypot(du, dv) || .01, R = r + e.r; if (d >= R || !solid(e)) continue; const nu = du / d, nv = dv / d, v = speed(), into = G.a * nu + G.b * nv;
    if (e.ty === 'm') { G.u = e.u - nu * R; G.v = e.v - nv * R; if (into > 0) { G.a -= 2 * into * nu; G.b -= 2 * into * nv; const k = ultT ? 1 : Math.min(FAST + 3, v * 1.12 + 7) / Math.max(.1, v); G.a *= k; G.b *= k; e.hurt = .5; SFX.boing(); SFX.tick(); ring(e.u, e.v, 2.2, '#e0607e', .4); spark(e.u, e.v, 7, ['#e0607e', '#f7cfd8'], { v: 4, g: 3 }); if (!ultT) charge = Math.min(1, charge + .02) } continue }
    if (into <= 0 && !ultT) { if (v < HIT) { e.u += nu * (R - d) * .5; e.v += nv * (R - d) * .5; G.u -= nu * (R - d) * .5; G.v -= nv * (R - d) * .5 } continue }
    if (v < HIT) { if (e.T.boss) { G.u -= nu * (R - d); G.v -= nv * (R - d) } else { e.u += nu * (R - d); e.v += nv * (R - d) * .6 } continue }
    if (e.T.prop) { const go = 17 + v * .35; fling(e, G.a / v * .7 + nu * .6, G.b / v * .7 + nv * .6, go); if (e.ty === 'b') { const k = Math.min(FAST + 4, v * 1.3 + 7) / v; if (!ultT) { G.a *= k; G.b *= k } SFX.boing(); word(e.u, e.v, '滑！'); spark(e.u, e.v, 6, '#f7cf45') } else { SFX.bonk(); SFX.clang(.4); G.a *= .94; G.b *= .94 } hold(.025); continue }
    const dead = hurt(e, ultT ? 5 : 1, G.a / v * .75 + nu * .5, G.b / v * .75 + nv * .5, 13 + v * .4); if (dead ? e.T.boss : !ultT || e.T.boss) { G.u = e.u - nu * R; G.v = e.v - nv * R; G.a -= 2 * into * nu; G.b -= 2 * into * nv; const k = Math.max(e.T.boss ? 14 : 11, v * (e.T.boss ? .99 : .97)) / v; G.a *= k; G.b *= k; G.sq = .25 } else if (!ultT) { G.a *= .95; G.b *= .95 }
  }
  for (const e of E) if (e.st === 'fly') { e.u += e.a * q; e.v += e.b * q; walls(e, e.r * .7, .8); if (e.hits > (e.T.prop ? 3 : 1)) continue; for (const f of E) { if (f === e || !solid(f) || f.ty === 'm') continue; const du = f.u - e.u, dv = f.v - e.v, d = Math.hypot(du, dv) || .01; if (d > (e.r + f.r) * .92) continue; const v = Math.hypot(e.a, e.b) || 1; e.hits++; if (f.T.prop) { fling(f, e.a / v + du / d * .7, e.b / v + dv / d * .7, v * .9); if (f.ty === 'c') SFX.bonk() } else if (f.cd <= 0) hurt(f, e.ty === 'c' ? 2 : 1, e.a / v * .7 + du / d * .6, e.b / v * .7 + dv / d * .6, v * .85); e.a *= .8; e.b *= .8; e.a -= du / d * 3; e.b -= dv / d * 3 } }
}
function mind(e, q) { // 妖怪自己的行為
  e.t += q; e.cd = Math.max(0, e.cd - q); e.hurt = Math.max(0, e.hurt - q); if (e.st === 'pop') { if (e.t > .45) { e.st = 'on'; e.t = 0 } return } if (e.st === 'fly') { e.rot += e.spin * q; if (e.t > (e.T.prop ? .8 : .5)) { e.st = 'gone'; e.o.visible = false; spark(e.u, e.v, 6, [e.T.col, '#ffffff'], { v: 3, s: .6 }) } return } if (e.T.prop) return;
  const f = Math.exp(-5 * q); e.a *= f; e.b *= f; e.u += e.a * q; e.v += e.b * q; const rush = !e.T.boss && w === W && wt > 9 ? 1.5 : 1; e.v += e.T.v * sp * rush * q * (e.hurt > 0 ? .2 : 1); if (e.ty === 'f') e.u += Math.cos(e.t * 2.6 + e.ph) * 3.1 * q; else if (e.ty === 'g') e.u += Math.cos(e.t * 1.1 + e.ph) * .9 * q; else if (!e.T.boss) e.u += Math.cos(e.t * 1.4 + e.ph) * .25 * q;
  if (e.T.boss) { e.act -= q; if (!e.mad && e.hp < e.max / 2) { e.mad = true; e.act = Math.min(e.act, .6); word(e.u, e.v, '生氣了！', 'big bad'); SFX.warn() }
    if (e.ty === 'H') { if (e.act < .9 && e.act > 0) { const k = 1 - e.act / .9; if (!e.tu && e.tu !== 0) { e.tu = cl(G.u, -2.6, 2.6); e.fu = e.u; SFX.boing() } e.h = Math.sin(k * PI) * 3.2; e.u = mix(e.fu, e.tu, sm(k)) } else e.h = 0; if (e.act <= 0) { e.act = e.mad ? 3.6 : 4.8; e.h = 0; e.tu = undefined; KIT.shake = .34; SFX.clang(1.2); ring(e.u, e.v, 6.5, '#ffffff', .5); spark(e.u, e.v, 12, '#ffffff', { v: 7 }); const du = G.u - e.u, dv = G.v - e.v, d = Math.hypot(du, dv) || 1; if (d < 6.5 && !ultT) { G.a += du / d * 13; G.b += dv / d * 13; G.hurt = .5 } if (E.filter(x => x.ty === 'p' && x.st !== 'fly').length < 4) for (const m of e.mad ? [-1, 1] : [e.u > 0 ? -1 : 1]) queue.push({ c: 'p', u: cl(e.u + m * 2.6, -4, 4), v: e.v + .6, t: 0 }) } }
    else { e.u = Math.sin(e.t * (e.mad ? .85 : .55)) * 2.2; if (e.act <= 0) { e.act = e.mad ? 2.9 : 3.9; if (E.length < 17) { SFX.gas(); ring(e.u, e.v, 3.4, '#a4cb55', .5); const c = e.mad ? pick(['sss', 'sgs', 'fsf', 'Ss.']) : 'sss'; [...c].forEach((x, i) => x !== '.' && queue.push({ c: x, u: cl(e.u + (i - 1) * 1.9, -4, 4), v: e.v + 2.3 + (i === 1 ? .5 : 0), t: i * .08 })) } } } }
  e.u = cl(e.u, -A + e.r, A - e.r); e.v = Math.max(-B + e.r, e.v); if (e.v > HOME && !over) slip(e);
}
function apart(q) { for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const a = E[i], b = E[j]; if (a.st !== 'on' || b.st !== 'on') continue; const du = b.u - a.u, dv = b.v - a.v, R = (a.r + b.r) * .9, d = Math.hypot(du, dv); if (d >= R || !d) continue; const k = (R - d) * Math.min(1, q * 8);
  if (a.T.prop !== b.T.prop && !a.T.boss && !b.T.boss) { const p = a.T.prop ? a : b, o = p === a ? b : a, m = Math.abs(p.u) > 2.2 ? -Math.sign(p.u) : Math.abs(o.u - p.u) > .05 ? Math.sign(o.u - p.u) : o.ph > 3 ? 1 : -1; o.u = cl(o.u + m * q * 2.6, -A + o.r, A - o.r); continue } /* 妖怪繞過路上的東西，不能卡在後面 */
  const fa = a.T.prop || a.T.boss ? 0 : 1, fb = b.T.prop || b.T.boss ? 0 : 1, s = fa + fb || 1; a.u -= du / d * k * fa / s; a.v -= dv / d * k * fa / s * .4; b.u += du / d * k * fb / s; b.v += dv / d * k * fb / s * .4 } }
function traffic(q) {
  if (!L.car && !ride.st) return; ride.t -= q; if (ride.st === 0) { if (ride.t <= 0 && E.length) { ride.st = 1; ride.t = 1.3; ride.lane = pick([-4.4, -1.8, .8, 3.2]); ride.dir = pick([-1, 1]); SFX.horn(); if (!taxi) { taxi = car(0); sc.add(taxi) } } }
  else if (ride.st === 1) { if (ride.t <= 0) { ride.st = 2; ride.u = -ride.dir * (A + 5); ride.hit = []; SFX.horn() } }
  else { ride.u += ride.dir * 19 * q; const at = (o, r) => Math.abs(o.u - ride.u) < 1.7 + r && Math.abs(o.v - ride.lane) < .8 + r; for (const e of E) if ((e.st === 'on' || e.st === 'pop') && e.h < .6 && at(e, e.r) && !ride.hit.includes(e)) { ride.hit.push(e); if (e.ty === 'm') continue; if (e.T.prop) { fling(e, ride.dir, rnd(-.5, .5), 20); continue } e.cd = 0; hurt(e, 3, ride.dir, rnd(-.6, .6), 21) } if (!ride.hit.includes(G) && at(G, GR)) { ride.hit.push(G); G.a = ride.dir * 22; G.b = (G.v < ride.lane ? -1 : 1) * rnd(8, 14); G.hurt = .7; SFX.clang(1); KIT.shake = .25; word(G.u, G.v, '被車撞飛！', 'big bad'); voice('ah', 1) } if (Math.abs(ride.u) > A + 6) { ride.st = 0; ride.t = rnd(5, 8) } }
}

function update(dt) {
  t += dt; stopCd -= dt; if (over) { over += dt; if (over > (win ? 1.7 : 1.9)) return finish() } if (stop > 0) { stop -= dt; return }
  if (aim) aim.t += dt; let ts = aim ? mix(.13, 1, sm(cl((aim.t - 1.6) / .8))) : 1; if (over) ts = win ? .3 + over * .3 : .35; const q = dt * ts;
  if (turn && kb) ang += turn * dt * 2.3; if (aim && aim.key) { aim.pw = Math.min(1, .15 + aim.t / .6); [aim.du, aim.dv] = unwarp(Math.sin(ang), -Math.cos(ang)) }
  if (bot && !over) pilot(dt);
  const m = Math.max(1, Math.ceil(speed() * q / .28)); for (let i = 0; i < m; i++) step(q / m); for (const e of E) if (e.st !== 'gone') mind(e, q); apart(q); traffic(q); E = E.filter(e => e.st !== 'gone');
  for (const s of queue) s.t -= q; const now = queue.filter(s => s.t <= 0); if (now.length) { queue = queue.filter(s => s.t > 0); now.forEach(s => born(s.c, s.u, s.v)) }
  wt += q; if (!over) { const k = threats(); KIT.heat = cl(k / 14); const more = lv === END || w < W; if (more && (w === 0 ? wt > .3 : !k && wt > .8 || wt > gap() && E.length < 20 && !E.some(e => e.T.boss))) { E.filter(e => e.T.prop && e.st === 'on' && (e.ty === 'm' || e.t > 14)).forEach(e => { e.st = 'gone'; e.o.visible = false }); E = E.filter(e => e.st !== 'gone'); wave() } else if (!more && !k && !queue.length) { over = .01; win = true; aim = null; KIT.shake = .2; SFX.love() } }
  G.k = mix(G.k, ultT ? 1.85 : 1, 1 - Math.exp(-dt * 14)); G.hurt = Math.max(0, G.hurt - q);
}
function finish() {
  over = 0; bot = 0; const tal = [['撞飛', n + ' 隻'], ['最長連撞', bestC], ['彈了', shots + ' 次'], ['花了', Math.round(t) + ' 秒']];
  if (lv === END) { const old = save.best.shot || 0, nb = n > old; if (nb) { save.best.shot = n; keep() } SFX[nb ? 'win' : 'lose'](); KIT.result({ t: n >= 250 ? '蓋世英雄' : n >= 140 ? '巷弄守護神' : n >= 60 ? '資深彈珠' : '實習彈珠', pts: n, unit: '隻', best: nb && old ? '新紀錄！' : old ? `最多 ${old} 隻` : '', tal: [['撐到', `第 ${w} 波`], ...tal.slice(1)], r1: ['再加班一次', () => KIT.open('shot', END)], r2: null }); return }
  const s = win ? 3 - slips : 0, S = save.shot = save.shot || {}; if (win) { S[lv] = Math.max(S[lv] || 0, s); keep(); SFX.win() } else SFX.lose(); const next = win && lv < LV.length, again = ['再來一次', () => KIT.open('shot', lv)];
  KIT.result({ t: win ? lv === LV.length ? '蓋世英雄！' : ['', '勉強守住', '守得漂亮', '一隻都沒過'][s] : '門口失守了', stars: s, pts: n, unit: '隻', best: win && lv === LV.length ? '加班模式等你挑戰' : '', tal: tal.slice(1), r1: next ? [`下一關：${LV[lv].t}`, () => KIT.open('shot', lv + 1)] : win ? ['挑戰加班模式', () => KIT.open('shot', END)] : again, r2: win ? again : null }); setTimeout(() => voice(win ? 'brand' : 'night', 1), 700);
}

/* ================= 測試用的自動玩家 ================= */
// bot=1 瞄得很準、出手很快；數字越大，手越抖、反應越慢；21 以上是新手，只會直直瞄最靠近門口那隻
function path(du, dv, len, f) { let u = G.u, v = G.v; const m = Math.hypot(du, dv) || 1; du /= m; dv /= m; const s = .4, X = A - GR, Y = B - GR; for (let d = 0; d < len; d += s) { u += du * s; v += dv * s; if (Math.abs(u) > X) { u = Math.sign(u) * (2 * X - Math.abs(u)); du = -du } if (Math.abs(v) > Y) { v = Math.sign(v) * (2 * Y - Math.abs(v)); dv = -dv } if (f(u, v, d) === false) return } }
function pilot(dt) {
  if (plan) { plan.t -= dt; if (plan.t <= 0) { const p = plan; plan = null; launch(p.du, p.dv, p.pw) } return } if (speed() > (bot > 1 ? 7 : 11) || !E.length) return; const novice = bot > 20, lvl = novice ? bot - 20 : bot;
  let best = -1, ba = 0; for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2 + rnd(.1); let sc = 0; const got = new Set(); path(Math.sin(a), Math.cos(a), 20, (u, v, d) => { for (const e of E) if (!got.has(e) && e.st !== 'fly' && Math.hypot(e.u - u, e.v - v) < GR + e.r * .9) { got.add(e); if (e.ty === 'm') return false; sc += (e.T.prop ? .5 : 1 + Math.max(0, e.v + 1) * .35) * (1 - d * .02); if (e.hp > 1) return false } }); if (sc > best) { best = sc; ba = a } }
  if (novice) { const f = E.filter(e => !e.T.prop && e.st === 'on').sort((a, b) => b.v - a.v)[0]; if (!f) return; ba = Math.atan2(f.u - G.u, f.v - G.v) } const j = lvl > 1 ? (Math.random() + Math.random() - 1) * lvl * .07 : 0; plan = { du: Math.sin(ba + j), dv: Math.cos(ba + j), pw: bot > 1 ? rnd(.75, 1) : 1, t: lvl > 1 ? .25 + lvl * .16 : .12 }; aim = { t: 0, pw: 1, du: plan.du, dv: plan.dv };
}

/* ================= 畫面 ================= */
function layout() {
  const a = KIT.asp, h = innerHeight; land = a > 1; alley.rotation.y = green.rotation.y = land ? -PI / 2 : 0; matP.visible = !land; matL.visible = land; slow.position.set(land ? -1.9 : 0, .012, land ? 0 : 1.9); cam.aspect = a; const p = (land ? 57 : 66) * PI / 180, X = (land ? B : A) + .5, Z = (land ? A : B) + .5, top = h < 430 ? 50 : 80, B0 = h < 430 ? 8 : 16, pts = [[-X, -Z], [X, -Z], [-X, Z], [X, Z]];
  let d = 40, ox = 0, oz = 0; for (let k = 0; k < 10; k++) { cam.position.set(ox, d * Math.sin(p), oz + d * Math.cos(p)); cam.lookAt(ox, 0, oz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); let l = 9, r = -9, u = -9, b = 9; for (const [x, z] of pts) { P3.set(x, .2, z).project(cam); l = Math.min(l, P3.x); r = Math.max(r, P3.x); u = Math.max(u, P3.y); b = Math.min(b, P3.y) } const Y1 = 1 - 2 * top / h, Y0 = -1 + 2 * B0 / h, q = Math.max((r - l) / (2 - 16 / innerWidth), (u - b) / (Y1 - Y0)), H = d * Math.tan(12 * PI / 180); ox += (l + r) / 2 * H * a; oz -= ((u + b) / 2 - (Y0 + Y1) / 2) * H / Math.sin(p); d *= q }
  base = { x: ox, y: d * Math.sin(p), z: oz + d * Math.cos(p) }; cam.position.set(base.x, base.y, base.z); if (!ready) ang = land ? PI / 2 : 0;
}
let base = { x: 0, y: 30, z: 10 };
function view(dt) {
  clock += dt; const ex = 1 - Math.exp(-dt * 14), v = speed(), s = KIT.shake; cam.position.set(base.x + rnd(-s, s), base.y, base.z + rnd(-s, s));
  const [gx, gz] = warp(G.u, G.v), [vx, vz] = warp(G.a, G.b), demo = lv === 1 && !shots && !aim && KIT.games.shot.on; let A1 = aim && !bot ? aim : null, dp = 0; if (demo) { const k = (clock % 2.2) / 2.2; dp = sm(k / .55) * (k < .8 ? 1 : 0); if (dp > .05) { const [a, b] = unwarp(land ? 1 : 0, land ? 0 : -1); A1 = { du: a, dv: b, pw: dp } } } if (!A1 && kb && !over) { const [a, b] = unwarp(Math.sin(ang), -Math.cos(ang)); A1 = { du: a, dv: b, pw: .7 } }
  /* 蓋哥 */
  G.sq += (0 - G.sq) * ex; const [ax, az] = A1 && A1.pw > .05 ? warp(A1.du, A1.dv) : [0, 0], am = Math.hypot(ax, az) || 1, pull = A1 ? A1.pw : 0; me.position.set(gx - ax / am * pull * .35, .28 + (G.hurt > 0 ? Math.sin(G.hurt * 9) * .4 : 0), gz - az / am * pull * .35); const sq = G.sq; me.scale.set(G.k * (1 + sq * .5), G.k * (1 - sq), G.k * (1 + sq * .5)); me.b.rotation.set(cl(vz * .012, -.3, .3), 0, cl(-vx * .012, -.3, .3) + (G.hurt > 0 ? Math.sin(clock * 40) * .2 : 0));
  const near = !A1 && v < 4 && E.reduce((b, e) => e.T.prop || (b && b.v > e.v) ? b : e, null), [nx, nz] = near ? warp(near.u, near.v) : [gx, gz], tx = A1 ? ax / am * 38 : v > 4 ? vx / v * 34 : cl((nx - gx) * 9, -36, 36), ty = A1 ? az / am * 30 : v > 4 ? vz / v * 26 : cl((nz - gz) * 6, -30, 30), bl = Math.sin(clock * 2.1) > .985; G.lx = mix(G.lx || 0, tx, ex); G.ly = mix(G.ly || 0, ty, ex); me.head.rotation.x = -.95 + cl(vz * .008, -.2, .2); me.tie.rotation.z = mix(me.tie.rotation.z, v > 4 ? cl(-vx * .05, -1, 1) : 0, ex); me.tie.rotation.x = -1.42 + Math.abs(Math.sin(clock * (v > 4 ? 20 : 2.4))) * (v > 4 ? .3 : .05); look(me.F, G.lx, G.ly, G.hurt > 0 ? -95 : bl ? 60 : A1 ? -22 : v > 9 ? -44 : -36, G.hurt > 0 ? .4 : A1 || v > 9 ? -.28 : -.08, 0);
  halo.position.set(gx, .035, gz); fill.position.set(gx, .04, gz); halo.scale.setScalar(G.k); fill.scale.setScalar(G.k * (charge >= 1 ? 1.06 + Math.sin(clock * 9) * .06 : 1)); fill.geometry.setDrawRange(0, Math.round(charge * RN) * 6); fill.visible = charge > .01; fill.material.opacity = charge >= 1 ? .8 + Math.sin(clock * 14) * .2 : 1;
  /* 瞄準線 */
  let di = 0; if (A1 && A1.pw > .05) path(A1.du, A1.dv, 4 + A1.pw * 13, (u, w, d) => { if (d < 1.2 || Math.round(d / .4) % 2) return; const q = dots[di]; if (!q) return false; const [x, z] = warp(u, w), k = 1.25 - di * .028; q.visible = true; q.position.set(x, .07, z); q.scale.setScalar(k); q.material.opacity = 1 - di * .025; q.material.color.copy(charge >= 1 ? GOLD : BLUE); di++ }); for (; di < dots.length; di++) dots[di].visible = false;
  hand.visible = demo && dp > .02; if (hand.visible) hand.position.set(gx - (land ? dp * 2 : 0), .9, gz + (land ? 0 : dp * 2));
  trT -= dt; if (v > 10 && trT <= 0 && dt) { trT = .028; const q = trail[ti++ % 18]; q.visible = true; q.t = 0; q.k = G.k; q.position.set(gx, .05, gz); q.material.color.copy(ultT ? GOLD : WHITE) } for (const q of trail) if (q.visible) { q.t += dt; const k = q.t / .38; if (k >= 1) q.visible = false; else { q.scale.setScalar(q.k * (1 - k * .6)); q.material.opacity = (ultT ? .55 : .38) * (1 - k) } } for (const q of rings) if (q.visible) { q.t += dt; const k = q.t / q.d; if (k >= 1) q.visible = false; else { q.scale.setScalar(.3 + q.s * (1 - (1 - k) * (1 - k))); q.material.opacity = .9 * (1 - k) } }
  /* 妖怪 */
  for (const e of E) {
    const [x, z] = warp(e.u, e.v), T = e.T; let k = 1, y = 0; if (e.st === 'pop') { const p = Math.min(1, e.t / .45); k = p < .6 ? p / .6 * 1.2 : mix(1.2, 1, (p - .6) / .4); y = Math.sin(p * PI) * .8 } if (e.st === 'fly') { const p = e.t / (T.prop ? .8 : .5); y = Math.sin(Math.min(1, p) * PI) * 1.5; k = 1 - Math.max(0, p - .7) } y += e.h; e.o.position.set(x, y, z); const wb = Math.sin(clock * (T.boss ? 4 : 7) + e.ph), h = e.hurt > 0 ? Math.sin(clock * 55) * .16 : 0;
    const lift = T.flat ? 0 : e.ty === 'g' ? .12 + wb * .1 : Math.abs(wb) * .09; /* 位置與擠壓 */ e.bd.position.x = h; e.bd.position.y = (T.flat ? 0 : e.r * .9) + lift; const sy = 1 + (T.flat ? 0 : wb * .035); e.bd.scale.set(k * (2 - sy) * (e.hurt > 0 ? 1.12 : 1), k * sy * (e.hurt > 0 ? .9 : 1), k); e.bd.rotation.set(e.tilt, 0, e.st === 'fly' ? e.rot : T.flat || e.ty === 'g' ? 0 : wb * .06); if (T.flat) e.m.head.position.y = .34 + (e.hurt > 0 ? Math.abs(Math.sin(clock * 16)) * .25 : 0);
    if (e.mats) { const o = e.st === 'on' ? mix(.2, 1, ghostK(e)) : 1; e.mats.forEach(m => m.opacity = o) } if (e.m.arms) e.m.arms.forEach(a => a.rotation.set(-1.1 + Math.sin(clock * 3 + a.m + e.ph) * .2, 0, a.m * .3)); if (e.m.tail) e.m.tail.rotation.y = Math.sin(clock * 9 + e.ph) * .6;
    const dx = gx - x, dz = gz - z, dd = Math.hypot(dx, dz) || 1, scare = !T.prop && v > 12 && dd < 4.5 && (vx * -dx + vz * -dz) > 0 || e.st === 'fly' || e.hurt > 0; e.lx = mix(e.lx || 0, dx / dd * 36, ex); e.ly = mix(e.ly || 0, dz / dd * 26, ex); look(e.F, e.lx, e.ly, scare ? -96 : Math.sin(clock * 1.9 + e.ph * 5) > .985 ? 62 : T.flat ? -40 : e.mad ? -14 : -44, scare ? .45 : T.flat ? -.1 : e.mad ? -.5 : -.18, 0, T.prop ? null : scare ? 1 : .3);
    if (e.bg) { const on = !!(e.hp < e.max || T.boss); e.bg.visible = e.fg.visible = on && e.st === 'on'; if (on) { const yy = .25, zz = e.r * (T.boss ? 1.28 : 1.3); e.bg.position.set(-e.bw / 2 - .06, yy, zz); e.fg.position.set(-e.bw / 2, yy, zz); e.fg.scale.set(Math.max(.01, e.bw * e.hp / e.max), T.boss ? .24 : .16, 1) } }
  }
  if (ride.st === 1) { const [x, z] = warp(0, ride.lane); lane.visible = Math.sin(clock * 18) > -.3; lane.position.set(x, .05, z); lane.rotation.z = land ? PI / 2 : 0 } else lane.visible = false; if (taxi) { taxi.visible = ride.st === 2; if (taxi.visible) { const [x, z] = warp(ride.u, ride.lane); taxi.position.set(x, Math.abs(Math.sin(clock * 30)) * .05, z); taxi.rotation.y = land ? -ride.dir * PI / 2 : ride.dir > 0 ? 0 : PI; taxi.wh.forEach(q => q.rotation.z -= dt * 30) } }
}
const GOLD = C('#f0a81c'), BLUE = C('#0b5b8b'), WHITE = C('#ffffff');

/* ================= 操作 ================= */
// 從哪裡開始拖都可以，拉的方向相反就是彈出去的方向
let sx = 0, sy = 0, held = null;
const full = () => cl(Math.min(innerWidth, innerHeight) * .26, 78, 130), lean = () => land ? Math.sin(57 * PI / 180) : Math.sin(66 * PI / 180);
addEventListener('pointerup', e => { if (e.pointerId === held) { held = null; if (aim && !aim.key) aim = null } }); // 拖到一半暫停才放手：取消這次瞄準
function down(x, y, e) { if (over || e.isPrimary === false) return; held = e.pointerId; sx = x; sy = y; kb = false; aim = { t: 0, pw: 0, du: 0, dv: -1 } }
function move(x, y, e) { if (!aim || aim.key || (e && e.pointerId !== held)) return; const dx = sx - x, dz = (sy - y) / lean(), d = Math.hypot(dx, dz); aim.pw = cl((d - 14) / full()); if (d > 4) [aim.du, aim.dv] = unwarp(dx, dz) }
function up(x, y, e) { if (e && e.pointerId !== held) return; held = null; if (!aim || aim.key) return; move(x, y, null); if (e && e.type === 'pointercancel') { aim = null; return } const a = aim; aim = null; if (a.pw > 0) launch(a.du, a.dv, a.pw) }
function key(k, dn, rep) {
  const d = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 }[k]; if (d) { if (dn) { if (!rep) kb = true; turn = d } else if (turn === d) turn = 0; return true }
  if (k === ' ' || k === 'Enter' || k === 'ArrowUp') { if (rep || over) return true; if (dn) { kb = true; if (!aim) aim = { t: 0, pw: .15, key: 1, du: 0, dv: -1 } } else if (aim && aim.key) { const [a, b] = unwarp(Math.sin(ang), -Math.cos(ang)), p = aim.pw; aim = null; launch(a, b, p) } return true } return k === 'ArrowDown';
}

const GM = { LV, END, sc, cam, reset, layout, update, view, down, move, up, key, get over() { return over }, exit() { clear(); held = null },
  idle() { G.v = 6.6; [['s', -2.6, -7.6], ['s', 0, -7.9], ['s', 2.6, -7.6], ['p', -3.2, 5.6], ['b', 3.2, 6.4]].forEach(q => { const e = born(...q, 1); e.st = 'on' }) },
  start() { held = null; if (lv === 1 && !save.shot) { tip = document.createElement('div'); tip.className = 'tip top'; tip.textContent = '按住往後拉，放手彈出去'; KIT.$('fx').append(tip) } },
  brief: k => k === END ? { small: '沒有下班時間', t: '加班模式', go: '開始加班', dlg: [['gai', '蓋哥', 'working'], ['boss', '臭氣', 'escape']], rule: '妖怪一波比一波多，每七波來一隻魔王。看你能撞飛幾隻，三張客訴就下班。' } : { small: `第 ${k} 關`, t: LV[k - 1].t, go: '彈出去', dlg: LV[k - 1].d, rule: LV[k - 1].r },
  test: { set bot(v) { bot = v; plan = null; aim = null }, launch, get s() { return { lv, t, over, win, slips, n, w, W, shots, combo, bestC, charge, ultT, m: n, end: win ? 'win' : 'lose', on: KIT.games.shot.on, u: G.u, v: G.v, y: +speed().toFixed(1), E: E.map(e => [e.ty, +e.u.toFixed(1), +e.v.toFixed(1), e.hp, e.st]), aim: !!aim, land } }, set charge(v) { charge = v }, set slips(v) { slips = v; show() }, wave(k) { E.forEach(e => e.o.visible = false); E = []; queue = []; w = k - 1; wave() }, kill() { w = W; queue = []; E.forEach(e => e.o.visible = false); E = [] }, fast(s) { const f = KIT.quiet; KIT.quiet = true; for (let i = 0; i < s * 60 && !over; i++) update(1 / 60); KIT.quiet = f; show() },
    sim(k, lvl, c = 1, max = 400) { const R = [], q = KIT.quiet, sv = JSON.stringify([save.shot, save.best.shot]); KIT.quiet = true; for (let i = 0; i < c; i++) { reset(k); bot = lvl; while (!over && t < max) update(1 / 60); R.push([over ? win ? 'W' : 'L' : '-', slips, Math.round(t), n, w, shots, bestC]) } bot = 0; KIT.quiet = q; [save.shot, save.best.shot] = JSON.parse(sv); if (save.shot === null) delete save.shot; reset(k); return R } } };
reset(); layout(); return GM;
});
