// 蓋世英雄：3D 模型、貼圖、場景。game.js 會用到這裡的 ART。
window.ART = window.THREE && (() => {
const V = THREE, PI = Math.PI;
const SP = 3.5, R = 1.28, HX = [-SP, 0, SP];          // 洞距、蓋子半徑、三個洞的 x
const C = h => new V.Color(h).convertSRGBToLinear();
const hs = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s) };
// 霧面用便宜的 Lambert；只有金屬和亮面（粗糙度 < .5）才用擬真材質
const std = (c, r = .7, m = 0, o = {}) => { if (m || r < .5) return new V.MeshStandardMaterial({ color: C(c), roughness: r, metalness: m, envMapIntensity: .3, ...o }); const { envMapIntensity, ...q } = o; return new V.MeshLambertMaterial({ color: C(c), ...q }) };
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new V.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q };
const group = (...a) => { const g = new V.Group(); if (a.length) g.add(...a); return g };
const tex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new V.CanvasTexture(c); t.encoding = V.sRGBEncoding; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = V.RepeatWrapping; return t };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() };

/* ---------- 共用幾何與材質 ---------- */
const SPH = new V.SphereGeometry(1, 26, 18), BOX = new V.BoxGeometry(1, 1, 1), CYL = new V.CylinderGeometry(1, 1, 1, 26);
const cap = (r, a) => { const g = new V.SphereGeometry(r, 24, 12, 0, PI * 2, 0, a); g.rotateX(PI / 2); return g };
const EG = { iris: cap(1.012, .56), pup: cap(1.024, .3), lid: new V.SphereGeometry(1.07, 26, 14, 0, PI * 2, 0, PI / 2) };
const white = std('#ffffff', .25), brown = std('#6b3a22', .3), black = std('#150a10', .35), dark = std('#2a1420', .6), glint = new V.MeshBasicMaterial({ color: 0xffffff });
/* 把一組裡「不會各自動」的零件合併，減少繪圖次數。會動的先標 dyn，需要單獨換色的材質標 keep */
const VM = new V.MeshLambertMaterial({ vertexColors: true }), EM = new V.MeshStandardMaterial({ vertexColors: true, roughness: .25, envMapIntensity: .3 });
const plain = m => (m.isMeshStandardMaterial || m.isMeshLambertMaterial) && !m.map && !m.transparent && !m.keep && m.side === V.FrontSide && !(m.metalness >= .3) && !m.emissive.getHex();
function bake(root, VC = VM) {
  const B = new Map(), dead = [], p3 = new V.Vector3(), n3 = new V.Matrix3();
  (function walk(o, M) { for (const c of o.children) { if (c.dyn) continue; c.updateMatrix(); const m = new V.Matrix4().multiplyMatrices(M, c.matrix); if (c.isMesh && !Array.isArray(c.material)) { const p = plain(c.material), k = p ? VC : c.material; B.has(k) || B.set(k, []); B.get(k).push([c, m]); dead.push(c) } walk(c, m) } })(root, new V.Matrix4());
  dead.forEach(c => c.parent.remove(c));
  for (const [mat, L] of B) {
    let nv = 0, ni = 0, v = 0, i = 0, cast = false; for (const [c] of L) { const g = c.geometry; nv += g.attributes.position.count; ni += (g.index || g.attributes.position).count }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), K = new Float32Array(nv * 3), T = new Float32Array(nv * 2), I = new Uint32Array(ni);
    for (const [c, m] of L) {
      const g = c.geometry, a = g.attributes, n = a.position.count, q = c.material.color; n3.getNormalMatrix(m); cast = cast || c.castShadow;
      for (let k = 0; k < n; k++) { p3.fromBufferAttribute(a.position, k).applyMatrix4(m).toArray(P, (v + k) * 3); p3.fromBufferAttribute(a.normal, k).applyMatrix3(n3).normalize().toArray(N, (v + k) * 3); K[(v + k) * 3] = q.r; K[(v + k) * 3 + 1] = q.g; K[(v + k) * 3 + 2] = q.b; if (a.uv) { T[(v + k) * 2] = a.uv.getX(k); T[(v + k) * 2 + 1] = a.uv.getY(k) } }
      if (g.index) for (let k = 0; k < g.index.count; k++) I[i++] = v + g.index.getX(k); else for (let k = 0; k < n; k++) I[i++] = v + k; v += n;
    }
    const g = new V.BufferGeometry(); g.setAttribute('position', new V.BufferAttribute(P, 3)); g.setAttribute('normal', new V.BufferAttribute(N, 3)); g.setAttribute('uv', new V.BufferAttribute(T, 2)); g.setAttribute('color', new V.BufferAttribute(K, 3)); g.setIndex(new V.BufferAttribute(I, 1));
    const x = mesh(g, mat); x.castShadow = cast; root.add(x);
  }
  return root;
}
const dyn = o => { o.dyn = true; return o }, quiet = o => { o.castShadow = false; return o };
const el = (m, sx, sy, sz, x = 0, y = 0, z = 0) => { const q = mesh(SPH, m, x, y, z); q.scale.set(sx, sy, sz); return q };
const bx = (m, sx, sy, sz, x = 0, y = 0, z = 0) => { const q = mesh(BOX, m, x, y, z); q.scale.set(sx, sy, sz); return q };
const cy = (m, r, h, x = 0, y = 0, z = 0) => { const q = mesh(CYL, m, x, y, z); q.scale.set(r, h, r); return q };
// 輪廓一律由下往上，面才會朝外
const lathe = (p, m, n = 40) => mesh(new V.LatheGeometry((p[0][1] > p[p.length - 1][1] ? p.slice().reverse() : p).map(q => new V.Vector2(...q)), n), m);

let BALL; const LIDM = new Map();
function eye(r, lm) {
  if (!BALL) { const g1 = mesh(SPH, white, .26, .34, .9); g1.scale.setScalar(.13); BALL = bake(group(mesh(SPH, white), mesh(EG.iris, brown), mesh(EG.pup, black), g1), EM).children[0].geometry }
  if (!LIDM.has(lm)) { const c = lm.clone(); c.side = V.DoubleSide; LIDM.set(lm, c) }
  const ball = quiet(mesh(BALL, EM)), lid = quiet(mesh(EG.lid, LIDM.get(lm))), g = dyn(group(ball, lid)); g.scale.setScalar(r); g.ball = ball; g.lid = lid; return g;
}
// 臉：眼、眉、嘴
function face(p, r, dx, y, z, lm, bm = dark, mouthY = -1.5) {
  const F = { r, y0: y + r * 1.42, eyes: [], brows: [] };
  for (const m of [-1, 1]) {
    const e = eye(r, lm); e.position.set(m * dx, y, z); p.add(e); F.eyes.push(e);
    const b = bx(bm, r * 1.55, r * .36, r * .4, m * dx, F.y0, z + r * .45); b.m = m; p.add(dyn(quiet(b))); F.brows.push(b);
  }
  F.mouth = el(std('#4a0f1f', .5), r * .5, r * .12, r * .2, 0, y + r * mouthY, z + r * .55); p.add(dyn(quiet(F.mouth))); return F;
}
function look(F, x, y, lid = -40, bw = 0, by = 0, mo = null) {
  F.eyes.forEach(e => { e.ball.rotation.set(y * PI / 180, x * PI / 180, 0, 'YXZ'); e.lid.rotation.x = lid * PI / 180 });
  F.brows.forEach(b => { b.rotation.z = -b.m * bw; b.position.y = F.y0 + by });
  if (mo !== null) F.mouth.scale.set(F.r * (.42 + mo * .12), F.r * (.1 + mo * .5), F.r * .2);
}

/* ---------- 蓋哥 ---------- */
// 蓋面對照實品照 img/1710294343167.png：編織止滑紋、中央直式字牌、左右各一個空的長方孔（不能有把手）
const lidTop = () => tex(512, 512, (g, w) => {
  g.fillStyle = '#262329'; g.fillRect(0, 0, w, w); g.strokeStyle = '#3b373f'; g.lineWidth = 20; g.beginPath(); g.arc(256, 256, 244, 0, 7); g.stroke(); g.lineWidth = 7; g.beginPath(); g.arc(256, 256, 216, 0, 7); g.stroke();
  g.fillStyle = '#4a454e'; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const x = 256 + i * 32, y = 256 + j * 32, dx = Math.abs(x - 256); if (Math.hypot(x - 256, y - 256) > 196 || dx < 56 || (dx > 130 && Math.abs(y - 256) < 46)) continue; (i + j) % 2 ? g.fillRect(x - 5, y - 16, 10, 32) : g.fillRect(x - 16, y - 5, 32, 10) }
  g.strokeStyle = '#4a454e'; g.lineWidth = 7; g.strokeRect(217, 68, 78, 376); g.font = '900 50px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#5d5762'; [...'防臭式污水蓋'].forEach((c, i) => g.fillText(c, 256, 122 + i * 60));
  g.fillStyle = '#050406'; for (const x of [84, 428]) g.fillRect(x - 13, 224, 26, 64);
});
let iron;
function makeGai() {
  iron = std('#29262c', .45, .5, { envMapIntensity: .8 });
  const top = std('#ffffff', .5, .35, { map: lidTop(), envMapIntensity: .55 }), g = group(), body = group(); g.add(body);
  body.add(lathe([[0, .06], [R - .05, .06], [R, .02], [R, -.2], [R - .06, -.26], [0, -.26]], iron, 72));
  const t = mesh(new V.CircleGeometry(R - .05, 64), top); t.rotation.x = -PI / 2; t.position.y = .064; t.castShadow = false; body.add(t);
  for (const m of [-1, 1]) body.add(bx(iron, R * 1.15, .1, .08, 0, -.31, m * .38), bx(iron, .08, .1, R * 1.15, m * .38, -.31, 0)); // 背面加強肋：縮在裡面，翻面才看得到，不能像把手
  const F = face(body, .4, .52, .4, .12, iron, iron); F.mouth.visible = false;
  // 領帶
  const tm = std('#ffffff', .7, 0, { map: tex(128, 256, (c, w, h) => { c.fillStyle = '#c4164f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd9a0'; c.lineWidth = 16; for (let i = -2; i < 8; i++) { c.beginPath(); c.moveTo(-10, i * 52); c.lineTo(140, i * 52 + 62); c.stroke() } }) });
  const ts = new V.Shape(); ts.moveTo(-.09, 0); ts.lineTo(.09, 0); ts.lineTo(.2, -.72); ts.lineTo(0, -.94); ts.lineTo(-.2, -.72); ts.closePath();
  const tg = new V.ExtrudeGeometry(ts, { depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), a = tg.attributes.position, u = tg.attributes.uv; for (let i = 0; i < a.count; i++) u.setXY(i, a.getX(i) * 2 + .5, a.getY(i) + 1);
  const tie = group(mesh(tg, tm)); const kn = mesh(new V.BoxGeometry(.24, .17, .12), std('#c4164f', .7), 0, .02, .03); tie.add(kn); tie.position.set(0, .06, R + .01); body.add(tie);
  // 各集造型：頭帶、蝴蝶結、斗笠
  const red = std('#e0123c', .6), band = group(mesh(new V.CylinderGeometry(R + .025, R + .025, .16, 64, 1, true), std('#e8173f', .8)), mesh(new V.CylinderGeometry(R + .035, R + .035, .05, 64, 1, true), std('#fff', .8))); band.position.y = -.1;
  const bow = group(el(red, .3, .2, .1, -.27), el(red, .3, .2, .1, .27), el(red, .1, .12, .13)); bow.position.set(0, -.08, R + .06);
  const hat = mesh(new V.ConeGeometry(1.15, .55, 40, 1, true), std('#e0b36a', .9, 0, { side: V.DoubleSide }), 0, 1.12, .05);
  body.add(band, bow, hat); [tie, band, bow, hat].forEach(dyn); [tie, band, bow].forEach(q => bake(q)); bake(body);
  return Object.assign(g, { body, F, tie, wear(d) { band.visible = d === 3; bow.visible = d === 4; tie.visible = d !== 4; hat.visible = d === 7 } });
}

/* ---------- 底下的 ---------- */
const lime = std('#a4cb55', .6, 0, { emissive: C('#4a6a12'), emissiveIntensity: .25 });
const blobGeo = seed => { // 一團雲
  const g = new V.SphereGeometry(1, 44, 32), a = g.attributes.position, L = []; for (let i = 0; i < 12; i++) { const y = 1 - 2 * (i + .5) / 12, t = i * 2.4 + seed, q = Math.sqrt(1 - y * y); L.push([Math.cos(t) * q, y, Math.sin(t) * q]) }
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); let d = 0; for (const l of L) d = Math.max(d, x * l[0] + y * l[1] + z * l[2]); const k = .8 + .24 * Math.pow(Math.max(0, (d - .78) / .22), .55); a.setXYZ(i, x * k, y * k, z * k * .92) } g.computeVertexNormals(); return g;
};
const BG = [1, 5, 9].map(blobGeo);
function smell(boss) {
  const g = group(), b = group(), r = boss ? 1.02 : .8, m = mesh(BG[boss ? 0 : 1], lime); m.scale.setScalar(r); b.add(m); g.add(b);
  if (boss) { const k = el(black, .92, .3, .36, 0, .16, .66); b.add(k) }
  g.F = face(b, r * .3, r * .36, .14 * r, .82 * r, lime, dark, -1.75); bake(b); g.b = b; g.size = r; return g;
}
function ghost() {
  const pale = std('#dcebe4', .6), hair = std('#1b0f1a', .55, 0, { side: V.DoubleSide }), robe = std('#ffffff', .9, 0, { emissive: C('#a9a4b4'), emissiveIntensity: .35 }), g = group(), b = group(); g.add(b);
  b.add(el(pale, .62, .66, .58)); const c = mesh(new V.SphereGeometry(.7, 36, 18, 0, PI * 2, 0, PI * .42), hair); c.rotation.x = -.28; b.add(c);
  const h = mesh(new V.CylinderGeometry(.68, .82, 2, 40, 1, true, PI * .25, PI * 1.5), hair, 0, -.85); b.add(h); for (const m of [-1, 1]) b.add(el(hair, .16, .9, .14, m * .52, -.4, .4));
  b.add(lathe([[.2, -.5], [.44, -.75], [.56, -1.5], [.8, -2.5]], robe, 32));
  g.arms = [-1, 1].map(m => { const a = group(cy(robe, .16, .9, 0, .45), el(pale, .17, .2, .17, 0, 1)); a.position.set(m * .56, -.95, .25); a.m = m; b.add(dyn(bake(a))); return a });
  g.F = face(b, .22, .27, .02, .5, pale, dark, -1.7); bake(b); g.b = b; g.size = .72; return g;
}
function fox() {
  const o = std('#ee934f', .8), w = std('#fff3e4', .9), g = group(), b = group(); g.add(b);
  b.add(el(o, .7, .6, .6)); for (const m of [-1, 1]) { const e = mesh(new V.ConeGeometry(.24, .56, 18), o, m * .42, .6); e.rotation.z = -m * .25; const i = mesh(new V.ConeGeometry(.13, .34, 14), dark, m * .42, .57, .12); i.rotation.z = -m * .25; b.add(e, i, el(w, .28, .22, .26, m * .3, -.2, .42)) }
  b.add(el(w, .22, .19, .22, 0, -.2, .6), el(black, .09, .07, .07, 0, -.12, .82), el(o, .42, .55, .4, 0, -.95), el(w, .26, .38, .22, 0, -.95, .24));
  const t = group(el(o, .22, .5, .22, 0, .4), el(w, .16, .2, .16, 0, .84)); t.position.set(-.3, -1.2, -.3); t.rotation.z = .8; b.add(dyn(bake(t))); g.tail = t;
  g.F = face(b, .19, .27, .12, .48, o, dark, -2.2); g.F.mouth.position.z = .72; bake(b); g.b = b; g.size = .7; return g;
}

/* ---------- 天上掉的、地上搗蛋的 ---------- */
function plate(kg) {
  const col = kg === 100 ? '#d94a5f' : '#6d8cb8', g = group(), b = group(), m = std(col, .4); g.add(b);
  const d = mesh(new V.CylinderGeometry(.98, .98, .34, 48), m); d.rotation.x = PI / 2; const rim = mesh(new V.TorusGeometry(.9, .1, 12, 48), m, 0, 0, .16); b.add(d, rim);
  const t = mesh(new V.PlaneGeometry(1.3, .42), new V.MeshBasicMaterial({ transparent: true, map: tex(256, 84, c => { c.fillStyle = '#fff'; c.font = '900 62px "Noto Sans TC",sans-serif'; c.textAlign = 'center'; c.fillText(kg + ' KG', 128, 64) }) }), 0, -.5, .19); t.castShadow = false; b.add(t);
  const hub = mesh(new V.CylinderGeometry(.16, .16, .2, 24), std('#d9ccd4', .3, .6), 0, -.05, .2); hub.rotation.x = PI / 2; b.add(hub);
  g.F = face(b, .23, .29, .3, .2, m, dark, -2); g.F.mouth.visible = false; bake(b); g.b = b; return g;
}
function banana() {
  const y = std('#f7cf45', .5), w = std('#fff2c4', .8), br = std('#5a3312', .8), g = group(), b = group(); g.add(b);
  b.add(lathe([[.0, 1.62], [.1, 1.62], [.13, 1.4], [.3, 1.15], [.44, .7], [.46, .3], [.38, .1], [0, .05]], y, 28), cy(br, .11, .16, 0, 1.68));
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3, p = group(), q = el(y, .24, .07, .52, 0, .1, .6), r = el(w, .19, .05, .44, 0, .14, .58); q.rotation.x = r.rotation.x = .3; p.add(q, r); p.rotation.y = a; b.add(p) }
  g.F = face(b, .2, .22, .92, .34, y, br, -1.7); bake(b); g.b = b; return g;
}
function ringGirl() {
  const g = group(), ir = std('#4a414b', .4, .5, { envMapIntensity: 1 }), pk = std('#e0607e', .5), t = mesh(new V.TorusGeometry(1.12, .12, 16, 64), ir, 0, 1.3); g.add(t);
  const h = group(); h.position.y = 2.42; g.add(h); g.F = face(h, .26, .29, .06, .1, std('#f3b0bd', .6), dark, -1.35); g.F.mouth.material = std('#e0123c', .4);
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const l = bx(dark, .03, .16, .03, m * (.36 + i * .09), .36 - i * .05, .2); l.rotation.z = -m * (.3 + i * .3); h.add(l) }
  const b = group(el(pk, .28, .2, .1, -.24, .05), el(pk, .28, .2, .1, .24, -.05), el(pk, .1, .11, .13)); b.position.set(.72, .05, .1); b.rotation.z = -.35; h.add(b); return bake(g);
}
// 被人孔框守住的洞
function seal() {
  const g = group(), a = mesh(new V.CylinderGeometry(R, R, .1, 48), new V.MeshStandardMaterial({ color: C('#90b9ca'), transparent: true, opacity: .78, emissive: C('#266ea0'), emissiveIntensity: .25 }), 0, -.02), t = mesh(new V.TorusGeometry(R + .03, .09, 12, 60), std('#4a414b', .4, .5)); t.rotation.x = PI / 2; g.add(a, t);
  const h = group(); h.position.set(0, .3, -.5); g.add(h); g.F = face(h, .24, .28, 0, .1, std('#f3b0bd', .6), dark, -1.4); bake(g); g.visible = false; return g;
}
function cone() {
  const g = group(), o = std('#ee6f45', .5), w = std('#fff', .6), at = y => .62 - y * .2; const seg = (a, b, m) => lathe([[at(a), a], [at(b), b]], m);
  const base = bx(o, 1.5, .14, 1.5, 0, .07); g.add(base, seg(.14, .7, o), seg(.7, 1.15, w), seg(1.15, 1.75, o), seg(1.75, 2.05, w), seg(2.05, 2.5, o), cy(o, .12, .04, 0, 2.5));
  g.F = face(g, .19, .2, 1.62, .34, o, dark, -2.6); for (const e of g.F.eyes) { const t = mesh(new V.TorusGeometry(.23, .028, 8, 30), black, e.position.x, 1.62, .5); g.add(t) }
  for (const m of [-1, 1]) { const q = el(dark, .2, .065, .07, m * .15, 1.28, .5); q.rotation.z = m * -.22; g.add(q) } return bake(g);
}

/* ---------- 路人 ---------- */
const skin = std('#ffcba8', .7), blue = std('#5b86c4', .7);
const FOLK = [
  { n: '上班族', top: '#5f7592', leg: '#46424f', hair: '#2b1622', ex(b, a) { const c = bx(std('#6b3a22', .6), .5, .36, .14, 0, -.88); c.rotation.y = PI / 2; a[0].add(c); b.add(bx(std('#fff', .8), .16, .4, .1, 0, .36, .34)) } },
  { n: '小學生', s: .8, top: '#ffffff', leg: '#5f7592', hair: '#2b1622', ex(b) { b.add(bx(std('#ff3f6f', .6), .62, .66, .3, 0, .22, -.42)); const h = mesh(new V.SphereGeometry(.47, 28, 12, 0, PI * 2, 0, PI / 2), std('#ffd21f', .6), 0, 1.16); b.add(h, el(std('#ffd21f', .6), .52, .04, .62, 0, 1.18, .12)) } },
  { n: '阿嬤', s: .9, top: '#c98aa8', leg: '#7a5266', hair: '#cbbcc4', ex(b) { const h = std('#cbbcc4', .95); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; b.add(el(h, .19, .19, .19, Math.cos(a) * .36, 1.36 + .06 * (i % 2), Math.sin(a) * .34 - .06)) } for (let i = 0; i < 7; i++) b.add(el(std('#fff0a8', .8), .07, .07, .03, (hs(i) - .5) * .6, .05 + hs(i + 9) * .5, .36)) } },
  { n: '藍白拖', top: '#ffffff', leg: '#d9909c', hair: '#3a1a12', short: 1, shoe: blue, ex(b) { b.add(el(std('#ffffff', .8), .44, .3, .36, 0, .02, .08)) } },
];
function person(k) {
  const d = FOLK[k], g = group(), b = group(), t = std(d.top, .85), l = std(d.leg, .85), sh = d.shoe || std('#fff', .5), h = std(d.hair, .8); b.position.y = 1.02; g.add(b);
  b.add(el(t, .4, .52, .33, 0, .3)); b.add(el(l, .37, .22, .31, 0, -.08)); b.add(el(skin, .4, .42, .38, 0, 1.08));
  const c = mesh(new V.SphereGeometry(.44, 28, 14, 0, PI * 2, 0, PI * .48), h, 0, 1.12, -.03); c.rotation.x = -.35; b.add(c);
  const arms = [-1, 1].map(m => { const a = group(cy(t, .1, .42, 0, -.2), cy(skin, .08, .3, 0, -.52), el(skin, .11, .11, .11, 0, -.7)); a.position.set(m * .42, .56, 0); a.rotation.z = m * .12; b.add(dyn(a)); return a });
  const legs = [-1, 1].map(m => { const a = group(cy(d.short ? skin : l, .13, .84, 0, -.42), el(sh, .16, .1, .27, 0, -.92, .08)); if (d.short) a.add(cy(l, .18, .4, 0, -.16)); a.position.set(m * .18, 1, 0); g.add(a); return a });
  d.ex(b, arms); g.F = face(b, .13, .16, 1.12, .3, skin, h, -1.9); [...arms, ...legs, b].forEach(q => bake(q)); const s = d.s || 1; g.scale.setScalar(s * 1.02); return Object.assign(g, { b, arms, legs, n: d.n });
}
function car(k) {
  const g = group(), b = group(), m = std(['#f3c94f', '#5f9cc0', '#e8e4d8'][k], .3, .1, { envMapIntensity: .7 }), gl = std('#46525a', .1, .3, { envMapIntensity: 1.4 }); g.add(b);
  const s = new V.Shape(); s.moveTo(-1.45, .35); s.lineTo(-1.5, 1.0); s.quadraticCurveTo(-1.48, 1.2, -1.2, 1.24); s.lineTo(-.95, 1.9); s.quadraticCurveTo(-.88, 2.05, -.65, 2.05); s.lineTo(.4, 2.05); s.quadraticCurveTo(.6, 2.05, .7, 1.88); s.lineTo(1.02, 1.24); s.quadraticCurveTo(1.55, 1.15, 1.6, .85); s.lineTo(1.6, .35); s.closePath();
  const bg = new V.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: true, bevelSize: .09, bevelThickness: .12, bevelSegments: 4 }); bg.translate(0, 0, -.6); b.add(mesh(bg, m));
  const w = (a, c) => { const q = new V.Shape(); a.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); const x = mesh(new V.ExtrudeGeometry(q, { depth: .02, bevelEnabled: true, bevelSize: .04, bevelThickness: .01, bevelSegments: 2 }), gl, 0, 0, .72); b.add(x) };
  w([[-1, 1.3], [-.8, 1.86], [-.2, 1.86], [-.2, 1.3]]); w([[-.05, 1.3], [-.05, 1.86], [.42, 1.86], [.78, 1.3]]);
  b.add(bx(std('#fff', .5), .3, .06, .04, -.4, 1.08, .74), el(std('#fffbe0', .2, 0, { emissive: C('#ffe9a0'), emissiveIntensity: .9 }), .12, .15, .2, 1.62, .92, .42), el(std('#ff2f4f', .3, 0, { emissive: C('#ff2040'), emissiveIntensity: .5 }), .08, .14, .16, -1.55, .95, .45));
  if (k === 0) b.add(bx(std('#fff', .5, 0, { emissive: C('#fff0c0'), emissiveIntensity: .5 }), .5, .2, .4, -.15, 2.26));
  g.wh = [-.92, .98].map(x => { const q = group(), t = mesh(new V.CylinderGeometry(.4, .4, .3, 30), std('#24141e', .8)), h = mesh(new V.CylinderGeometry(.2, .2, .32, 6), std('#f1dbe4', .3, .5)); t.rotation.x = h.rotation.x = PI / 2; q.add(t, h); q.position.set(x, .4, .62); g.add(dyn(bake(q))); return q });
  bake(b); g.b = b; return g;
}

/* ---------- 相親配對：各種形狀的蓋子和人孔框 ---------- */
// 外框路徑。t 形狀、r 半徑、n 卡榫數、e 往外放大多少
const NOTCH = .13;
function outline(t, r, n = 0, e = 0) {
  const P = [], N = 144, q = r + e, poly = (k, a0, R1, c) => { const f = Math.cos(PI / k), a = (th => { th = ((th - a0) % (2 * PI / k) + 2 * PI / k) % (2 * PI / k) - PI / k; return th }); return th => { const d = R1 * f / Math.cos(a(th)); return Math.min(d, R1 * c) } };
  const F = { round: () => q, square: poly(4, 0, q * 1.36, .9), tri: poly(3, PI / 6 + PI / 3, q * 1.52, .82), hex: poly(6, 0, q * 1.12, .97), oval: th => { const a = q * 1.24, b = q * .74; return a * b / Math.hypot(b * Math.cos(th), a * Math.sin(th)) } }[t];
  for (let i = 0; i < N; i++) { const th = i / N * PI * 2; let d = F(th); for (let k = 0; k < n; k++) { let g = Math.abs(((th - PI / 2 - k / n * PI * 2) % (2 * PI) + 3 * PI) % (2 * PI) - PI) * d; if (g < NOTCH + e) d += (NOTCH + e * .3) * 1.25 } P.push(new V.Vector2(Math.cos(th) * d, Math.sin(th) * d)) }
  return P;
}
let tread; const treadTex = () => tread || (tread = tex(256, 256, (g, w) => { g.fillStyle = '#2b2930'; g.fillRect(0, 0, w, w); g.fillStyle = '#504b55'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = 16 + i * 32, y = 16 + j * 32; (i + j) % 2 ? g.fillRect(x - 5, y - 14, 10, 28) : g.fillRect(x - 14, y - 5, 28, 10) } }, 1));
const flat = (P, m, y) => { const g = new V.ShapeGeometry(new V.Shape(P)), a = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < a.count; i++) u.setXY(i, a.getX(i) * .5 + .5, a.getY(i) * .5 + .5); g.rotateX(-PI / 2); const q = quiet(mesh(g, m)); q.position.y = y; return q };
const slab = (P, m, h, holes) => { const s = new V.Shape(P); if (holes) s.holes.push(new V.Path(holes)); const g = new V.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-PI / 2); return mesh(g, m) };
function suitor(t, r, n, tieCol) {
  const g = group(), b = group(), ir = std('#29262c', .45, .5, { envMapIntensity: .8 }), P = outline(t, r, n); g.add(b);
  const s = slab(P, ir, .24); s.position.y = -.2; b.add(s);
  if (t === 'round' && !n) { const d = quiet(mesh(new V.CircleGeometry(r * .96, 56), std('#ffffff', .5, .35, { map: lidTop(), envMapIntensity: .55 }))); d.rotation.x = -PI / 2; d.position.y = .05; b.add(d) } else b.add(flat(outline(t, r * .93, n), std('#ffffff', .5, .35, { map: treadTex(), envMapIntensity: .55 }), .05));
  const e = .2 + r * .13; g.F = face(b, e, e * 1.28, .05 + e, r * .08, ir, ir); g.F.mouth.visible = false;
  if (tieCol) { const m = std(tieCol, .7), w = el(m, .19, .12, .07, -.17), v = el(m, .19, .12, .07, .17), k = el(m, .07, .08, .09), q = group(w, v, k); q.position.set(0, .16, r * .08 + e * 1.25); b.add(q) }
  bake(b); g.b = b; return g;
}
function maiden(t, r, n, bowCol) {
  const g = group(), rim = std('#eef3f3', .5), ir = std('#5d6a75', .5, .4, { envMapIntensity: .8 }), O = outline(t, r, n, .2), I = outline(t, r, n, .04);
  const f = slab(O, rim, .12, I); f.position.y = .0; g.add(f); const f2 = slab(outline(t, r, n, .25), ir, .06, outline(t, r, n, .17)); g.add(f2);
  const pit = flat(I, new V.MeshBasicMaterial({ color: C('#16283a') }), .012); g.add(pit);
  const top = Math.max(...O.map(p => p.y)), h = group(); h.position.set(0, .3, -top - .2); h.rotation.x = -.9; g.add(h); const e = .17 + r * .07; g.F = face(h, e, e * 1.2, 0, 0, std('#f3b0bd', .6), dark, -1.35); g.F.mouth.material = std('#e0123c', .4); g.F.mouth.visible = false;
  const pk = std(bowCol || '#e0607e', .5), w = group(el(pk, .2, .14, .08, -.17, .03), el(pk, .2, .14, .08, .17, -.03), el(pk, .07, .08, .1)); w.position.set(e * 2.6, e * 1.1, .02); w.rotation.z = -.35; h.add(w);
  bake(g); g.head = h; g.top = top; return g;
}

/* ---------- 跑酷：立起來滾的蓋哥 ---------- */
function wheel() {
  const g = group(), disc = dyn(group()), r = 1, ir = std('#29262c', .45, .5, { envMapIntensity: .8 }), prof = [[0, -.16], [r - .06, -.16], [r, -.1], [r, .1], [r - .05, .16], [0, .16]];
  const L = lathe(prof, ir, 56); L.rotation.x = PI / 2; disc.add(L); const t = quiet(mesh(new V.CircleGeometry(r - .05, 56), std('#ffffff', .5, .35, { map: lidTop(), envMapIntensity: .55 }))); t.position.z = .166; disc.add(t); bake(disc); g.add(disc);
  g.F = face(g, .33, .4, .16, .3, ir, ir); g.F.mouth.visible = false;
  const m = std('#c4164f', .7), st = std('#ffd9a0', .7), tie = group(); for (let i = 0; i < 5; i++) { const w = .2 + i * .035, q = bx(i % 2 ? st : m, w, .17, .05, 0, -.1 - i * .165, 0); tie.add(q) } tie.add(bx(m, .22, .15, .1, 0, .02, .02)); bake(tie); tie.position.set(0, -.34, .26); g.add(dyn(tie)); g.tie = tie; g.disc = disc; return g;
}
// 膠條（護身）、金環（收集）
const gasket = () => { const g = group(mesh(new V.TorusGeometry(.52, .13, 12, 36), std('#266ea0', .45))); g.add(mesh(new V.TorusGeometry(.52, .05, 8, 36), std('#a7d1e2', .5), 0, 0, .11)); return g };
const coinGeo = new V.TorusGeometry(.27, .085, 8, 22), coinMat = std('#ffcf5a', .3, .7, { envMapIntensity: 1 }), coin = () => quiet(mesh(coinGeo, coinMat));

/* ---------- 疊槓片：平放的槓片 ---------- */
const KGM = {};
function disk(r, h, col, kg) {
  const g = group(), b = group(), m = std(col, .55), d = std('#46525a', .5, .4); g.add(b); const k = .07;
  b.add(lathe([[0, -h / 2], [r - k, -h / 2], [r, -h / 2 + k], [r, h / 2 - k], [r - k, h / 2], [0, h / 2]], m, 56), lathe([[0, h / 2 - .02], [.26, h / 2 - .02], [.26, h / 2 + .015], [0, h / 2 + .015]], d, 28));
  const T = quiet(mesh(new V.CylinderGeometry(r + .012, r + .012, h * .62, 24, 1, true, .42, .62), KGM[kg] = KGM[kg] || new V.MeshBasicMaterial({ transparent: true, map: tex(256, 128, c => { c.fillStyle = '#fff'; c.font = '900 74px "Noto Sans TC",sans-serif'; c.textAlign = 'center'; c.fillText(kg, 128, 90) }) }))); b.add(T);
  g.F = face(b, .17, .2, .02, r - .02, m, dark, -1.1); g.F.mouth.visible = false; bake(b); g.b = b; g.r = r; g.h = h; return g;
}
// 一團雲（疊很高的時候會看到）
const cloudMat = new V.MeshLambertMaterial({ color: 0xffffff, emissive: C('#aebfca'), emissiveIntensity: .35 });
const cloud = i => { const g = group(); for (let k = 0; k < 4; k++) g.add(quiet(el(cloudMat, .9 + hs(i + k) * .7, .5 + hs(i + k + 9) * .35, .5, (k - 1.5) * .95, hs(i + k + 4) * .35, 0))); return g };

/* ---------- 街景 ---------- */
const SIGN = [['王發機械', '#21384c', '#f2f9f9'], ['健身房', '#2f6d96', '#fff'], ['婚友社', '#b9d8e6', '#21384c'], ['水果行', '#f3d489', '#21384c'], ['豆漿店', '#f2f9f9', '#0b5b8b'], ['面試中心', '#ead9b4', '#21384c'], ['冰果室', '#9fd0d0', '#21384c'], ['客棧', '#546d82', '#f2f9f9']];
const facade = (g, w, h, col, fl, seed, night) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.13)'; for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 12; x < w; x += 24) if (hs(x + y * 3 + seed) > .55) g.fillRect(x, y, 22, 14);
  for (let f = 0; f < fl; f++) {
    const y = h - 128 * (f + 1); g.fillStyle = 'rgba(33,56,76,.12)'; g.fillRect(0, y + 122, w, 6);
    if (!f) { const op = hs(seed + 40) > .5; g.fillStyle = '#475f74'; g.fillRect(20, y + 34, 216, 94); if (op) { g.fillStyle = night ? '#fbdf9f' : '#fbe3c8'; g.fillRect(28, y + 42, 200, 86); g.fillStyle = 'rgba(71,95,116,.7)'; for (let i = 0; i < 4; i++) g.fillRect(40 + i * 48, y + 82 + (i % 2) * 8, 34, 46) } else { g.fillStyle = '#dae0e1'; for (let i = 0; i < 11; i++) g.fillRect(26, y + 40 + i * 8, 204, 6) } continue }
    for (let i = 0; i < 2; i++) {
      const x = 26 + i * 112, lit = night && hs(seed + f * 7 + i) > .4; g.fillStyle = '#f4fbfb'; g.fillRect(x - 5, y + 25, 102, 78); g.fillStyle = lit ? '#fbdf9f' : night ? '#385065' : '#93b9ba'; g.fillRect(x, y + 30, 92, 68);
      if (!lit) { g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x + 10, y + 98); g.lineTo(x + 46, y + 30); g.lineTo(x + 66, y + 30); g.lineTo(x + 30, y + 98); g.fill() }
      if (hs(seed + f * 5 + i * 3) > .45) { g.strokeStyle = '#f4fbfb'; g.lineWidth = 3; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(x + 8 + q * 15, y + 30); g.lineTo(x + 8 + q * 15, y + 98); g.stroke() } g.strokeRect(x, y + 60, 92, 1) } else { g.fillStyle = '#f4fbfb'; g.fillRect(x + 44, y + 30, 5, 68) }
      if (hs(seed + f * 11 + i * 2) > .7) { g.fillStyle = '#5f8fae'; g.fillRect(x - 6, y + 98, 104, 10); for (let q = 0; q < 6; q++) { g.fillStyle = ['#6fa6c8', '#f3d489', '#fff'][q % 3]; g.beginPath(); g.arc(x + 6 + q * 16, y + 94, 8, 0, 7); g.fill() } }
    }
  }
};
const COL = ['#b5d2e2', '#f8f5ec', '#cfe6e6', '#ece2cc', '#93bcd3', '#eef3f3', '#d6e4ec', '#c3dcd6'];
// 一段街景：房子、招牌、行道樹。跑酷會用好幾段接成一條長街
const FM = [];
function houses(S, u) {
  // 房子：外牆與招牌各共用一張大圖，日夜只換貼圖
  const roof = std('#5f8fae', .8), tank = std('#dfe6e6', .25, .7, { envMapIntensity: 1 }), H = []; for (let x = -21, i = 0; x < 21; i++) { const w = 3 + hs(i + 3) * .9, fl = [2, 3, 2, 4, 3, 2, 3, 2, 4, 2, 3, 2, 3][i % 13]; H.push([x, w, fl, COL[i % 8], i]); x += w }
  const quads = (L, m) => { const g = new V.BufferGeometry(), P = [], N = [], T = [], I = []; L.forEach(([x0, x1, y0, y1, z, a, b, c, d], i) => { P.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z); T.push(a, c, b, c, b, d, a, d); for (let k = 0; k < 4; k++) N.push(0, 0, 1); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3) }); g.setAttribute('position', new V.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new V.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new V.Float32BufferAttribute(T, 2)); g.setIndex(I); const q = dyn(quiet(mesh(g, m))); S.add(q); return q };
  const nH = H.length, front = night => { const t = tex(256 * nH, 512, g => H.forEach(([, , fl, c, i], k) => { g.save(); g.translate(k * 256, 512 - 128 * fl); g.beginPath(); g.rect(0, 0, 256, 128 * fl); g.clip(); facade(g, 256, 128 * fl, c, fl, i * 13, night); g.restore() })), m = std('#ffffff', .9, 0, { map: t }); if (night) { m.emissiveMap = t; m.emissive = C('#ffffff'); m.emissiveIntensity = .22 } return m }, e = .004 / nH; u.x0 = -21; u.x1 = H[nH - 1][0] + H[nH - 1][1];
  for (const [x, w, fl, c, i] of H) {
    const h = fl * 1.72, side = std(c, .9), g = group(bx(side, w - .06, h, 3, 0, h / 2), bx(roof, w + .1, .2, 3.2, 0, h + .08), bx(side, w * .82, .52, .12, 0, 1.62, 1.6)), aw = bx(std(i % 3 ? i % 3 === 1 ? '#f8f5ec' : '#a9d0d8' : '#4f86a8', .8), w * .86, .08, .9, 0, 1.28, 1.9); aw.rotation.x = .25; g.add(aw);
    if (i % 3 === 0) g.add(cy(tank, .42, .9, w * .2, h + .75, 0), el(tank, .42, .16, .42, w * .2, h + 1.2, 0)); else if (i % 3 === 1) g.add(bx(side, w * .5, .9, 1.6, -w * .1, h + .5, -.3), bx(roof, w * .56, .12, 1.8, -w * .1, h + 1, -.3));
    g.position.set(x + w / 2, .15, -11); S.add(g);
  }
  const wall2 = quads(H.map(([x, w, fl], k) => [x + .03, x + w - .03, .15, .15 + fl * 1.72, -9.49, k / nH + e, (k + 1) / nH - e, 0, fl / 4]), std('#fff'));
  quads(H.map(([x, w, , , i]) => { const k = i % 8, c = x + w / 2, q = w * .41; return [c - q, c + q, 1.51, 2.03, -9.33, 0, 1, 1 - (k + 1) / 8, 1 - k / 8] }), new V.MeshBasicMaterial({ map: tex(384, 672, g => SIGN.forEach((q, k) => { g.fillStyle = q[1]; g.fillRect(0, k * 84, 384, 84); g.fillStyle = q[2]; g.font = '900 58px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.fillText(q[0], 192, k * 84 + 63) })) }));
  u.homes = night => { const k = night ? 1 : 0; wall2.material = FM[k] = FM[k] || front(night) };
  // 行道樹與路燈
  const tk = std('#7f8488', .9); u.leaf = std('#a5cbb9', .95); u.leaf.keep = u.walk.keep = 1; for (const [x, s] of [[-9.6, 1.1], [-5.25, .85], [1.75, .95], [5.4, 1.15], [10.4, 1]]) { const g = group(cy(tk, .12, 2.2, 0, 1.1), el(u.leaf, .95, .85, .85, 0, 2.7), el(u.leaf, .66, .6, .6, -.7, 2.35, .1), el(u.leaf, .7, .62, .6, .68, 2.42, .1), el(u.leaf, .55, .5, .5, .1, 3.3)); g.scale.setScalar(s); g.position.set(x, .1, -7.6); S.add(g) }
}
function street() {
  const S = group(), u = {}, RH = R - .06;
  // 路面：前緣挖三個半圓
  const s = new V.Shape(); s.moveTo(-26, 0); for (const x of HX) { s.lineTo(x - RH, 0); s.absarc(x, 0, RH, PI, 0, true) } s.lineTo(26, 0); s.lineTo(26, 5.2); s.lineTo(-26, 5.2); s.closePath();
  const g = new V.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false, curveSegments: 40 }); g.rotateX(-PI / 2); g.translate(0, -.5, 0);
  const pave = tex(512, 512, (c, w) => { c.fillStyle = '#b4c1c6'; c.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const v = hs(i * 5 + j * 17 + 60); c.fillStyle = ['#d9e6ec', '#cfdce2', '#e1eef4', '#c7d4da'][v * 4 | 0]; rr(c, i * 128 + (j % 2) * 64 + 4, j * 64 + 4, 120, 56, 7); c.fill() } }, 1); pave.repeat.set(.3, .3);
  u.paveMap = pave; u.pave = std('#ffffff', .85, 0, { map: pave }); u.pave.keep = 1; u.edge = std('#a1adb3', .9); S.add(mesh(g, [u.pave, u.edge]));
  S.add(mesh(new V.BoxGeometry(52, .34, .5), std('#f2f9f9', .8), 0, .02, -5.3));  // 路緣石
  u.walk = std('#b2d1d9', .9); S.add(mesh(new V.BoxGeometry(52, .3, 4), u.walk, 0, 0, -7.5));
  // 泥土剖面
  const soil = tex(1024, 1024, (c, w) => {
    const l = c.createLinearGradient(0, 0, 0, w); l.addColorStop(0, '#667e93'); l.addColorStop(.2, '#546c80'); l.addColorStop(.5, '#3f5568'); l.addColorStop(1, '#283c4e'); c.fillStyle = l; c.fillRect(0, 0, w, w);
    for (const [y, k] of [[90, '#778ea3'], [270, '#485e72'], [470, '#33495b']]) { c.fillStyle = k; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x / w * PI * 4 + y) * 18); for (let x = w; x >= 0; x -= 32) c.lineTo(x, y + 46 + Math.sin(x / w * PI * 6 + y) * 14); c.fill() }
    for (let i = 0; i < 150; i++) { c.fillStyle = ['#839aaf', '#374c5e', '#a7bfd4', '#5a7286'][i % 4]; c.beginPath(); c.ellipse(hs(i) * w, hs(i + 200) * w, 4 + hs(i + 400) * 15, 3 + hs(i + 600) * 9, hs(i) * 3, 0, 7); c.fill() }
  }, 1);
  u.soil = soil; const sm = std('#ffffff', 1, 0, { map: soil }), xs = [-26, ...HX.flatMap(x => [x - R - .16, x + R + .16]), 26];
  for (let i = 0; i < 4; i++) { const a = xs[i * 2], b = xs[i * 2 + 1], p = new V.PlaneGeometry(b - a, 26), A = p.attributes.position, U = p.attributes.uv; for (let q = 0; q < 4; q++) U.setXY(q, (A.getX(q) + (a + b) / 2) / 20, A.getY(q) / 26 + .5); const m = mesh(p, sm, (a + b) / 2, -13.5, -.02); m.castShadow = false; S.add(m) }
  const deb = (m, x, y, r = 0) => { m.position.set(x, y, .0); m.rotation.z = r; S.add(m) }, bone = std('#e6eeef', .8); // 土裡的小東西
  for (const [x, y, r] of [[-1.75, -2.4, .5], [6.6, -4.4, -.5], [-7.4, -3.2, .3], [1.75, -7.6, 1.2]]) deb(group(bx(bone, .5, .11, .1), el(bone, .1, .1, .08, -.27, .07), el(bone, .1, .1, .08, -.27, -.07), el(bone, .1, .1, .08, .27, .07), el(bone, .1, .1, .08, .27, -.07)), x, y, r);
  for (const [x, y, r] of [[1.75, -3.6, .3], [-6.3, -5.6, 0], [-1.75, -6.2, .8], [8.8, -2.6, 0]]) { const t = mesh(new V.TorusGeometry(.2, .07, 8, 26), std('#ffcf5a', .3, .7, { envMapIntensity: 1 })); t.scale.z = .5; deb(t, x, y, r) }
  // 井
  const brick = tex(1024, 1024, (c, w) => { c.fillStyle = '#99b2b7'; c.fillRect(0, 0, w, w); for (let j = 0; j < 26; j++) for (let i = -1; i < 12; i++) { const v = hs(i * 7 + j * 31); c.fillStyle = ['#c0dadf', '#cae4e8', '#b5ced3', '#d2ecf1'][v * 4 | 0]; rr(c, i * 92 + (j % 2) * 46 + 3, j * 40 + 3, 86, 34, 5); c.fill() } const l = c.createLinearGradient(0, 0, 0, w); l.addColorStop(0, 'rgba(33,56,76,0)'); l.addColorStop(1, 'rgba(33,56,76,.66)'); c.fillStyle = l; c.fillRect(0, 0, w, w); c.save(); c.translate(400, 118); c.scale(-1, 1); c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '700 58px "Noto Sans TC",sans-serif'; c.fillText('正正下', 0, 60); c.restore() });
  u.brick = brick; const bm = std('#ffffff', .85, 0, { map: brick, side: V.BackSide }), wall = std('#f2f9f9', .8), rung = std('#ddd6d2', .35, .6);
  u.water = std('#9fb271', .6, 0, { emissive: C('#46552a'), emissiveIntensity: .2, envMapIntensity: .8 }); u.waters = []; u.halo = [];
  HX.forEach((x, k) => {
    const p = mesh(new V.CylinderGeometry(RH, RH, 14, 48, 1, true, PI / 2, PI), bm, x, -7.4); p.castShadow = false; S.add(p);
    for (const m of [-1, 1]) S.add(bx(wall, .18, 25, .12, x + m * (R + .05), -13, 0));
    for (let i = 0; i < 9; i++) S.add(bx(rung, .62, .07, .1, x, -1.1 - i * .9, -RH + .12));
    const w = group(mesh(new V.CircleGeometry(RH, 40), u.water), mesh(new V.PlaneGeometry(RH * 2, 16), u.water, 0, -8, 0)); w.children[0].rotation.x = -PI / 2; w.position.x = x; w.children.forEach(quiet); S.add(dyn(bake(w))); u.waters.push(w);
    const r = mesh(new V.TorusGeometry(R + .06, .075, 12, 72), std('#eef6f7', .5), x, -.02); r.rotation.x = PI / 2; S.add(r);
    const h = new V.Mesh(new V.RingGeometry(R + .1, R + .42, 60), new V.MeshBasicMaterial({ color: C('#ffe39a'), transparent: true, opacity: 0, depthWrite: false })); h.rotation.x = -PI / 2; h.position.set(x, .06, 0); S.add(dyn(h)); u.halo.push(h);
  });
  houses(S, u);
  // 遠景剪影
  u.far = [0, 1].map(k => { const m = new V.MeshBasicMaterial({ color: 0xffffff }), g = group(); let x = -34, i = k * 50; while (x < 34) { const w = 2.4 + hs(i) * 3, h = 6.5 + hs(i + 9) * 4.5 + k * 2.6; const b = new V.Mesh(BOX, m); b.scale.set(w, h, 1); b.position.set(x + w / 2, h / 2, -18 - k * 7); g.add(b); if (hs(i + 4) > .6) { const a = new V.Mesh(BOX, m); a.scale.set(.12, 1.8, .1); a.position.set(x + w / 2, h + .9, -18 - k * 7); g.add(a) } x += w + (hs(i + 2) > .7 ? .9 : 0); i++ } S.add(g); return m });
  u.sun = new V.Mesh(new V.CircleGeometry(3.4, 64), new V.MeshBasicMaterial({ color: 0xffffff })); u.sun.position.set(4.6, 12, -34); S.add(u.sun); bake(S);
  S.u = u; return S;
}
const THEME = {
  1: { n: '清晨', top: '#aad3dc', bot: '#f8f2e6', sun: '#fffaf0', far: ['#bedfe6', '#d2eaef'], key: '#fff6ea', ki: 1, sky: '#fffbf2', gnd: '#c4d5dd', hi: 1 },
  2: { n: '黃昏', top: '#99c1d4', bot: '#feebd5', sun: '#fff6d8', far: ['#b0d0df', '#c6deea'], key: '#ffe6c8', ki: 1, sky: '#f8f2eb', gnd: '#aabac3', hi: 1 },
  3: { n: '午後', top: '#91cbdd', bot: '#f6f3e8', sun: '#fffdf6', far: ['#abd9e8', '#c4e6f2'], key: '#fff9f0', ki: 1.05, sky: '#fefbf2', gnd: '#c4d5dd', hi: 1 },
  4: { n: '夜市', top: '#3f5371', bot: '#a4c9df', sun: '#fff0e2', far: ['#62738c', '#808da1'], key: '#ffe2d8', ki: .78, sky: '#d7dfe5', gnd: '#83939b', hi: .95, night: 1 },
  5: { n: '大中午', top: '#b1dce2', bot: '#fdfbf2', sun: '#ffffff', far: ['#c5e7ec', '#d8f1f5'], key: '#fffaf0', ki: 1.1, sky: '#ffffff', gnd: '#ccdee6', hi: 1.02 },
  6: { n: '半夜', top: '#2d3d5a', bot: '#758ca4', sun: '#fbf3e4', far: ['#47556d', '#5d687b'], key: '#e6def0', ki: .66, sky: '#c5cbd2', gnd: '#6a7a82', hi: .92, night: 1 },
  7: { n: '下雪', top: '#ccdce3', bot: '#feffff', sun: '#fffaf0', far: ['#dbe8ee', '#e8f2f7'], key: '#fbfdff', ki: 1, sky: '#feffff', gnd: '#c5d6de', hi: 1.05, snow: 1 },
  8: { n: '加班', top: '#4f6b83', bot: '#ebc6a7', sun: '#fff1c8', far: ['#748b9f', '#96a8b7'], key: '#ffe6cf', ki: .85, sky: '#e9e1db', gnd: '#8999a1', hi: .95, night: 1 },
};
return { V, PI, SP, R, HX, C, hs, std, mesh, group, tex, el, bx, look, makeGai, smell, ghost, fox, plate, banana, ringGirl, seal, cone, person, FOLK, car, street, THEME, houses, outline, suitor, maiden, wheel, gasket, coin, disk, cloud, face, bake, dyn, quiet, rr };
})();
