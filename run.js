// 蓋哥街頭跑酷：蓋哥立起來滾，跳過路上的東西，看能滾多遠
if (window.KIT) KIT.lazy('run', () => {
const { V, PI, C, std, group, mesh, tex, look, wheel, coin, cone, banana, car, smell, person, houses, THEME, bake, dyn, quiet, hs, bx } = ART, U = KIT.U, { cl, mix, sm, rnd, pick, SFX, voice, save, keep, pop, burst, say, hud } = KIT;

/* ================= 場景 ================= */
const sc = new V.Scene(), cam = new V.PerspectiveCamera(34, 1, 1, 320), Lt = KIT.lights(sc, 13), FRONT = 2.1; sc.fog = new V.Fog(0xffffff, 48, 92);
const roadT = U.paveMap.clone(), soilT = U.soil.clone(); roadT.needsUpdate = soilT.needsUpdate = true; roadT.repeat.set(1, 1); soilT.repeat.set(1, 1);
const strip = (w, h, m, su, sv) => { const g = new V.PlaneGeometry(w, h), a = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, a.getX(i) * su, a.getY(i) * sv + .5); const q = mesh(g, m); q.castShadow = false; return q };
{ const r = strip(170, 7.4, std('#ffffff', .85, 0, { map: roadT }), .3, .3); r.rotation.x = -PI / 2; r.position.set(48, 0, FRONT - 3.7); sc.add(r);
  const e = mesh(new V.PlaneGeometry(170, .5), std('#a1adb3', .9), 48, -.25, FRONT); e.castShadow = false; sc.add(e); const s = strip(170, 78, std('#ffffff', 1, 0, { map: soilT }), 1 / 20, 1 / 78); s.position.set(48, -39.4, FRONT - .02); sc.add(s) }
// 街道三段接成循環
const segs = [], walls = []; let LEN = 44, setHomes;
{ const S = group(), u = { walk: std('#b2d1d9', .9) }; houses(S, u); LEN = u.x1 - u.x0; const mid = (u.x0 + u.x1) / 2; S.add(mesh(new V.BoxGeometry(LEN + .02, .34, .5), std('#f2f9f9', .8), mid, .02, -5.3), mesh(new V.BoxGeometry(LEN + .02, .3, 4), u.walk, mid, 0, -7.5)); u.homes(1); u.homes(0); bake(S);
  const lamp = std('#5d6a75', .6); for (const x of [-16, 14]) { const g = group(bx(lamp, .12, 4.2, .12, 0, 2.1), bx(lamp, 1, .1, .12, .45, 4.2), bx(std('#fff6dc', .4, 0, { emissive: C('#ffe9b0'), emissiveIntensity: .5 }), .5, .1, .2, .75, 4.12)); g.position.set(x, .1, -5.8); S.add(bake(g)) }
  S.traverse(m => m.castShadow = false); for (let i = 0; i < 3; i++) { const q = i ? S.clone() : S, g = group(q); q.position.x = -u.x0; sc.add(g); segs.push(g) }
  let m0; { const before = new Map(); S.traverse(m => m.isMesh && before.set(m, m.material)); u.homes(1); S.traverse(m => { if (m.isMesh && before.get(m) !== m.material) m0 = before.get(m) }); u.homes(0) } sc.traverse(m => m.isMesh && m.material === m0 && walls.push(m));
  let was = 0; setHomes = n => { n = n ? 1 : 0; if (n === was) return; was = n; u.homes(n); let mat; for (const w of walls) if (w.material !== m0 || n === 0) { mat = w.material; break } S.traverse(m => { if (walls.includes(m)) mat = m.material }); walls.forEach(w => w.material = mat) };
  setHomes(1); walls[0].material.map && KIT.ren.initTexture(walls[0].material.map); setHomes(0) }
// 天邊：跟著鏡頭方向擺，慢慢移動
const sky = group(), farM = [0, 1].map(() => new V.MeshBasicMaterial({ color: 0xffffff, fog: false })), sun = new V.Mesh(new V.CircleGeometry(11, 48), new V.MeshBasicMaterial({ color: 0xffffff, fog: false })), farG = [0, 1].map(k => { const g = group(); let x = 0, i = k * 60; const L = []; while (x < 150) { const w = 6 + hs(i) * 8, h = 13 + hs(i + 9) * 12 + k * 9; L.push([x + w / 2, w, h]); x += w; i++ } g.W = x; for (const o of [0, x]) for (const [p, w, h] of L) { const b = new V.Mesh(new V.BoxGeometry(w, h, 1), farM[k]); b.position.set(p + o, h / 2, k * -8); g.add(b) } bake(g); sky.add(g); return g }); sun.position.set(20, 40, -30); sky.add(sun); sc.add(sky);
const paint = KIT.painter(sc, { ...Lt, sun, far: [farM[1], farM[0]] }), PHASE = [1, 5, 3, 2, 4, 6], PL = 640, fa = new V.Color(), fb = new V.Color();

const me = wheel(); sc.add(me); const ring = group(mesh(new V.TorusGeometry(1, .12, 12, 56), std('#266ea0', .45)), mesh(new V.TorusGeometry(1.01, .055, 8, 56), std('#a7d1e2', .5), 0, 0, .09)); me.add(ring);
const pool = { cone: 6, banana: 8, car: 3, smell: 4, hole: 4 }, holeM = new V.MeshBasicMaterial({ color: C('#16283a') }), rimM = std('#eef6f7', .5), HW = 1.34;
const make = { cone: () => { const g = cone(); g.scale.setScalar(.62); return g }, banana: () => { const g = banana(); g.scale.setScalar(.74); return g }, car: i => { const g = car(i % 3); g.position.z = -.1; g.scale.setScalar(1.04); return g }, smell: () => smell(), hole: () => { const g = group(), d = quiet(mesh(new V.CircleGeometry(HW, 44), holeM)); d.rotation.x = -PI / 2; d.position.y = .03; const r = mesh(new V.TorusGeometry(HW + .06, .1, 10, 52), rimM, 0, .02); r.rotation.x = PI / 2; r.castShadow = false; g.add(d, r); return g } };
for (const k in pool) pool[k] = [...Array(pool[k])].map((_, i) => { const o = make[k](i); o.visible = false; sc.add(o); return o });
const NC = 64, cm = coin(), CI = new V.InstancedMesh(cm.geometry, cm.material, NC); CI.frustumCulled = false; CI.castShadow = true; sc.add(CI); const M4 = new V.Object3D();
const fans = [0, 1, 2, 3].map(k => { const p = person(k); p.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 2.6); p.position.z = -6.3; sc.add(p); return p });

/* ================= 規則 ================= */
const G0 = 34, JUMP = 12, JUMP2 = 10.8, R = .8, NEED = 20; // NEED：幾個金環換一圈膠條
let O = [], K = [], P, dist, next, over, t, got, got0, shield, safe, held, spin, clock = 0, last, jumps, seen, near, bot = 0, slow, best0, sinceBig;
const speed = () => 8.6 + 7.6 * (1 - Math.exp(-dist / 1300));
const topOf = x => x < -1.6 || x > 1.72 ? 0 : x > -1.05 && x < .72 ? 2.14 : 1.28; // 車子每一段的高度
// 一步物理。玩家和自動測試共用，才驗得出「真的跳得過」
function phys(p, dt, x) {
  let fl = 0; for (const o of O) if (o.k === 'car') { const r = x - o.x; if (r > -1.7 && r < 1.8) fl = p.y > .7 ? topOf(r) : 0 }
  if (p.g && p.y > fl + .02) p.g = p.y - fl < .95 && p.vy <= 0 && fl > 0 ? p.g : false; if (p.g && fl > p.y) p.y = Math.min(fl, p.y + dt * 14);
  if (!p.g) { p.hold = p.h && p.vy > 0 && p.air < .28; p.air += dt; p.vy -= (p.hold ? 15 : G0) * dt; p.y += p.vy * dt; if (p.vy <= 0 && p.y <= fl) { p.y = fl; p.vy = 0; p.g = true; p.n = 0; p.land = 1 } }
}
const press = p => { if (p.g || p.n < 1 || (p.n < 2)) { if (!p.g && p.n === 0) p.n = 1; p.vy = p.n ? JUMP2 : JUMP; p.n++; p.g = false; p.air = p.n > 1 ? .2 : 0; p.h = true; return true } return false };
// 碰到什麼。x 是蓋哥在路上的位置，y 是離地高度
function hit(p, x) {
  for (const o of O) {
    const r = o.x - x; if (r > 3.4 || r < -3.4 || o.off) continue; const cy = p.y + 1;
    if (o.k === 'cone') { if (Math.abs(r) < .2 + R * .62 && p.y < 1.3 || Math.abs(r) < .42 + R * .4 && p.y < .3) return o }
    else if (o.k === 'banana') { if (Math.abs(r) < .2 + R * .6 && p.y < 1.02) return o }
    else if (o.k === 'car') { if (r < 2.3 && r > -1.4 && p.y < .72) return o }
    else if (o.k === 'smell') { if (Math.hypot(r, o.y - cy) < .6 + R) return o }
    else if (o.k === 'hole' && Math.abs(r) < HW - .3 && p.y <= .02) return o;
  }
  return null;
}

/* ================= 出題 ================= */
const put = (k, x, y = 0) => { const m = pool[k].find(q => !q.visible); if (!m) return; m.visible = true; m.rotation.set(0, 0, 0); m.position.y = y; O.push({ k, x, y, m }) }, ck = (x, y) => K.length < NC && K.push({ x, y });
const jy = (a, v0 = JUMP) => Math.max(0, v0 * a - G0 / 2 * a * a), arc = (x, n = 5) => { const v = speed(); for (let i = 0; i < n; i++) { const a = .35 + (i - (n - 1) / 2) * .105; ck(x + (a - .35) * v, 1 + jy(a)) } }, line = (x, n, y = 1) => { for (let i = 0; i < n; i++) ck(x + i * 1.05, y) };
// 名字, 幾公尺後開始出現, 出現機率, 擺法（回傳佔多長）
const SETS = [
  ['cone', 0, 1, x => { put('cone', x); arc(x); return 0 }],
  ['banana', 15, 1, x => { put('banana', x); arc(x); return 0 }],
  ['coins', 20, .45, x => { line(x, 6); return 6 }],
  ['hole', 60, 1, x => { put('hole', x); arc(x); return 0 }],
  ['cone2', 90, .8, x => { put('cone', x); put('cone', x + 1.15); arc(x + .6); return 1.2 }],
  ['car', 130, 1, x => { put('car', x); line(x - .9, 2, 3.5); return 1.5 }],
  ['banana3', 170, .7, x => { for (let i = 0; i < 3; i++) put('banana', x + i * 1.25); arc(x + 1.25, 7); return 2.5 }],
  ['smell', 200, .9, x => { put('smell', x, 3.25); line(x - 2.6, 6, .8); return 0 }],
  ['holecone', 240, .9, x => { const g = speed() * .92; put('hole', x); put('cone', x + g); arc(x); return g }],
  ['carhole', 300, .8, x => { const g = 3.6 + speed() * .12; put('car', x); put('hole', x + g); line(x - .9, 2, 3.5); arc(x + g, 3); return g }],
  ['low', 330, .7, x => { put('cone', x); put('smell', x, 5.5); return 0 }],
  ['holes', 380, .8, x => { const g = speed() * .95; put('hole', x); put('hole', x + g); return g }],
  ['smellcone', 430, .8, x => { const g = speed() * .85; put('smell', x, 3.25); put('cone', x + g); return g }],
];
function spawn() {
  while (next < dist + 78) { const m = next / 2, B = SETS.filter(s => m >= s[1] && s[0] !== last), A = B.length ? B : [SETS[0]]; let w = rnd(A.reduce((a, s) => a + s[2] * (m - s[1] < 60 ? 1.8 : 1), 0)), s = A[0]; for (const q of A) if ((w -= q[2] * (m - q[1] < 60 ? 1.8 : 1)) <= 0) { s = q; break } last = s[0];
    next += s[3](next) + speed() * mix(1.55, 1.02, cl(m / 900)) * rnd(.95, 1.4); if (safe < 1 && got0 !== m && m > 250 && Math.random() < .03) { got0 = m } }
}
function reset() {
  for (const o of O) o.m.visible = false; O = []; K = []; P = { y: 0, vy: 0, g: true, n: 0, h: false, air: 0 }; dist = 0; next = 26; over = 0; t = 0; got = 0; got0 = 0; shield = 1; safe = 0; held = false; spin = 0; last = ''; jumps = 0; slow = 1; best0 = save.best.run || 0; seen = false; near = 0; sinceBig = 0; me.position.set(0, 1, 0); me.rotation.set(0, 0, 0); me.disc.rotation.z = 0; spawn(); sky0(); show();
}
const meters = () => Math.floor(dist / 2);
const show = () => hud({ sc: `${meters().toLocaleString()} m`, cb: `金環 ${got % NEED}／${NEED}　${shield ? `膠條 ×${shield}` : '沒有膠條'}`, clk: '', slips: null, bar: null });
function sky0() { const p = dist / PL, i = p | 0, k = sm(cl((p - i - .82) / .18)), a = PHASE[i % 6], b = PHASE[(i + 1) % 6], q = Math.round(k * 40) / 40; paint(a, b, q); sc.fog.color.copy(fa.set(THEME[a].bot).lerp(fb.set(THEME[b].bot), q)).convertSRGBToLinear(); setHomes((q < .5 ? THEME[a] : THEME[b]).night) }

/* ================= 每一格 ================= */
function jump() { if (over) return; if (press(P)) { jumps++; P.n > 1 ? SFX.boing() : SFX.jump(); burst(0, P.y + .1, 5, '#ffffff', { v: 2.4, g: -.5, s: .3, life: .35 }) } }
function crash(o) {
  if (safe > 0) return; if (shield > 0) { shield--; safe = 1.5; o.off = true; P.g = false; P.vy = 10.5; P.n = 0; P.air = 1; KIT.shake = .2; SFX.squish(); SFX.clang(.5); if (o.k !== 'hole' && o.k !== 'car') { o.fly = .01; } pop(0, P.y + 2.4, '膠條擋住了', 'big'); burst(0, P.y + 1, 12, ['#266ea0', '#a7d1e2'], { v: 4, s: .4 }); show(); return }
  over = .001; o.end = true; P.end = o; const k = o.k; KIT.shake = .3;
  if (k === 'hole') { SFX.clang(1); SFX.good(5); burst(0, .3, 18, ['#ffffff', '#cfe4ee'], { ring: 1, v: 4, s: .5 }); pop(0, 1.6, '密合！', 'big'); setTimeout(() => voice('fit', 1), 350) } else { SFX.bonk(); SFX.bad(); if (k === 'car') SFX.horn(); burst(0, P.y + 1, 14, k === 'smell' ? '#9dba4d' : ['#ffffff', '#ffcf5a'], { v: 5, s: .45 }); pop(0, P.y + 2.4, { cone: '叩！', banana: '滑倒了', car: '叭！', smell: '好臭' }[k], 'big bad'); voice('ah', 1); if (k !== 'car') o.fly = .01 }
}
function update(dt) {
  t += dt; const v = speed(); if (over) { over += dt; if (over > 1.9) finish(); if (P.end.k === 'hole') { const r = P.end.x - dist; dist += r * (1 - Math.exp(-dt * 16)) } else { slow = Math.max(0, slow - dt * 2.2); dist -= slow * dt * 5 } return }
  if (bot) pilot(v); dist += v * dt; safe = Math.max(0, safe - dt); const m0 = meters(); phys(P, dt, dist); if (P.land) { P.land = 0; SFX.tick(); burst(0, P.y + .05, 4, '#ffffff', { v: 2, g: -.5, s: .28, life: .3 }) } spawn();
  const o = hit(P, dist); if (o) { crash(o); if (over) return }
  for (const c of K) if (!c.got && Math.abs(c.x - dist) < 1.05 && Math.abs(c.y - P.y - 1) < 1.15) { c.got = 1; got++; KIT.tone(760 + (got % NEED) * 28, .1, .1, { w: 'triangle', to: 1180 + (got % NEED) * 28 }); burst(c.x - dist, c.y, 3, '#ffcf5a', { v: 2, s: .22, life: .3 }); if (got % NEED === 0) { if (shield < 2) shield++; SFX.love(); pop(0, P.y + 2.6, '膠條 +1', 'big') } }
  K = K.filter(c => !c.got && c.x > dist - 16); for (const q of O) if (q.x < dist - 17) { q.m.visible = false; q.dead = 1 } O = O.filter(q => !q.dead);
  if (best0 > 20 && !seen && meters() > best0) { seen = true; pop(0, P.y + 3, '新紀錄！', 'big'); SFX.good(6) } else if ((meters() / 100 | 0) > (m0 / 100 | 0)) { pop(0, P.y + 3, `${(meters() / 100 | 0) * 100} 公尺`, 'big'); SFX.good(3); if (meters() === 100) voice('working') } if (t - near > .1) { near = t; show() }
}
function finish() {
  over = 0; const m = meters(), nb = m > best0, k = P.end.k; if (nb) { save.best.run = m; keep() } SFX[nb ? 'win' : 'lose'](); const T = { hole: '剛好密合', cone: '被三角錐攔下', banana: '踩到香蕉皮', car: '撞上並排停車', smell: '被臭氣燻倒' };
  KIT.result({ t: T[k], pts: m.toLocaleString(), unit: '公尺', best: nb && best0 ? '新紀錄！' : best0 ? `最遠 ${best0.toLocaleString()}` : '', tal: [['滾了', Math.round(t) + ' 秒'], ['金環', got], ['跳了', jumps + ' 下'], ...(k === 'hole' ? [['新工作', '就地上班']] : [])], r1: ['再滾一次', () => { reset(); layout(); KIT.games.run.go() }], r2: null });
  setTimeout(() => voice(k === 'hole' ? 'iam' : 'cars', 1), 500);
}

/* ---------- 自動測試用的駕駛：用同一套物理往前推算 ---------- */
let bw = 0, bh = 0, bt = 0;
function surv(p, x, v, plan, T, depth) { p = { ...p }; let a = 0, k = 0; const dt = 1 / 40; while (a < T) { while (k < plan.length && a >= plan[k][0]) { if (plan[k][1]) press(p); else p.h = false; k++ } x += v * dt; phys(p, dt, x); if (hit(p, x)) return a; a += dt; if (depth && k >= plan.length && p.g && a > .05) { let b = 0; for (const q of PLANS) { b = Math.max(b, surv(p, x, v, q, T - a, depth - 1)); if (b >= T - a - .03) break } return a + b } } return T }
const PLANS = [[], [[0, 1], [.02, 0]], [[0, 1], [.3, 0]], [[0, 1], [.02, 0], [.3, 1], [.32, 0]], [[0, 1], [.3, 0], [.45, 1], [.47, 0]], [[0, 1], [.3, 0], [.6, 1], [.9, 0]]];
let queue = [];
function pilot(v) {
  if (queue.length) { while (queue.length && queue[0][0] <= t) { const q = queue.shift(); if (q[1]) jump(); else P.h = false } return } if (!P.g) return;
  if (bot > 1) { // 像真人：瞄準時間窗的中間，手會抖 bot×10 毫秒，3% 會看漏
    if (surv(P, dist, v, [], .95, 0) >= .95) return; let b = null; for (const q of PLANS.slice(1)) { let a0 = -1, a1 = -1; for (let d = 0; d < .9; d += .05) { if (surv(P, dist, v, [], d, 0) < d) break; const x = dist + v * d; if (surv(P, x, v, q, 1.25, 0) >= 1.25) { if (a0 < 0) a0 = d; a1 = d } else if (a0 >= 0) break } if (a0 >= 0 && (!b || a1 - a0 > b[1] - b[0] + .04)) b = [a0, a1, q] }
    if (!b) b = [.1, .1, PLANS[2]]; let j = 0; for (let i = 0; i < 6; i++) j += Math.random() - .5; const at = t + Math.max(0, (b[0] + b[1]) / 2 + j * 1.41 * bot * .01); queue = Math.random() < .03 ? [[at + .5, 0]] : b[2].map(([a, k]) => [at + a, k]); return }
  if (surv(P, dist, v, [], .16, 0) >= .16 && surv({ ...P }, dist + v * .05, v, [], .1, 0) >= .1) { let b = 0; for (const q of PLANS) b = Math.max(b, surv(P, dist + v * .034, v, q, 1.5, 1)); if (b >= 1.46) return }
  let b = -1, z = []; for (const q of PLANS) { const s = surv(P, dist, v, q, 1.6, 1); if (s > b + .02) { b = s; z = q } } queue = z.map(([a, k]) => [t + a, k]);
}

/* ================= 畫面 ================= */
let yaw = .3, Dm = 22, tgx = 6, tgy = 2, pit = .2, tall = false;
function layout() {
  const a = KIT.asp, k = sm(cl((a - .6) / 1)); tall = a < 1; cam.aspect = a; cam.fov = mix(51, 27, k); yaw = mix(1.13, .3, k); pit = mix(.33, .17, k); Dm = mix(15.5, 25, k); tgx = mix(3.9, 7.2, k); tgy = mix(1.5, 2.5, k); cam.updateProjectionMatrix(); place(0);
}
function place(up) {
  cam.position.set(tgx - Dm * Math.sin(yaw) * Math.cos(pit), tgy + Dm * Math.sin(pit) + up, Dm * Math.cos(yaw) * Math.cos(pit)); cam.lookAt(tgx, tgy + up, 0); sky.rotation.y = -yaw; const f = 130; sky.position.set(cam.position.x + Math.sin(yaw) * f, -6, cam.position.z - Math.cos(yaw) * f);
  const s = KIT.shake; if (s) { cam.position.x += rnd(-s, s); cam.position.y += rnd(-s, s) } cam.updateMatrixWorld();
}
let upS = 0;
function view(dt) {
  clock += dt; const ex = 1 - Math.exp(-dt * 12), on = KIT.games.run.on || over, e = P.end; if (!on && !e) dist += dt * 0;
  const base = Math.floor(dist / LEN), off = dist - base * LEN; segs.forEach((g, i) => { let x = i * LEN - off - 22; if (x < -22 - LEN) x += LEN * 3; g.position.x = x }); roadT.offset.x = (dist * .3) % 1; soilT.offset.x = (dist / 20) % 1; farG.forEach((g, i) => g.position.x = -75 - (dist * (.1 - i * .05)) % g.W); sky0();
  fans.forEach((p, i) => { const L = 132, x = ((i * 33 + 18 - dist) % L + L) % L - 30; p.position.x = x; p.position.y = .15 + Math.abs(Math.sin(clock * 7 + i)) * .22; look(p.F, cl(-x * 6, -45, 45), 10, -60, -.2, 0, 1); p.arms.forEach((a, j) => a.rotation.z = (j ? 1 : -1) * (2.6 + Math.sin(clock * 9 + i) * .25)) });
  for (const o of O) { const m = o.m, x = o.x - dist; m.position.x = x; if (o.fly) { o.fly += dt; m.position.y = o.y + o.fly * 9 - o.fly * o.fly * 14; m.position.x += o.fly * 7; m.rotation.z -= dt * 11; if (o.fly > 1.3) m.visible = false }
    else if (o.k === 'smell') { m.position.y = o.y + Math.sin(clock * 4 + o.x) * .1; m.b.scale.set(1 + Math.sin(clock * 5 + o.x) * .05, 1 - Math.sin(clock * 5 + o.x) * .05, 1); look(m.F, -26, cl((o.y - P.y - 1) * 9, -20, 34), -50, .3, 0) } else if (o.k === 'banana') { m.rotation.z = Math.sin(clock * 6 + o.x) * .09; look(m.F, -24, 0, -55, .2, 0) } else if (o.k === 'cone') look(m.F, -26, cl(-P.y * 9, -30, 0), x < 7 ? -92 : -45, x < 7 ? .35 : 0, 0) }
  let n = 0; for (const c of K) { if (n >= NC) break; M4.position.set(c.x - dist, c.y + Math.sin(clock * 4 + c.x) * .06, 0); M4.rotation.set(0, clock * 3 + c.x * .4, 0); M4.updateMatrix(); CI.setMatrixAt(n++, M4.matrix) } CI.count = n; CI.instanceMatrix.needsUpdate = true;
  me.disc.rotation.z = -dist; let lid = -24, bwz = -.08, lx = 24, ly = -cl(P.vy * 2.2, -24, 24);
  if (e) { const k = Math.min(1, over / .5 || 1); if (e.k === 'hole') { me.scale.set(mix(1, 1.32, k), mix(1, 1.32, k), mix(1, .7, k)); me.position.set(0, mix(1, .06, k * k) + Math.sin(Math.min(1, k) * PI) * .7, 0); me.rotation.set(-PI / 2 * sm(k), 0, 0); lid = -14; ly = 14; lx = 0 } else { me.position.set(0, Math.max(.16, 1 + P.y * (1 - k) + Math.sin(k * PI) * 1.3 - k * .84), 0); me.rotation.set(-PI / 2 * sm(k), 0, sm(k) * -PI * 2); lid = 60; bwz = .3 } }
  else { me.scale.set(1, 1, 1); me.position.set(0, P.y + 1, 0); me.rotation.set(0, -(yaw - .3) * .5, mix(me.rotation.z, P.g ? Math.sin(dist * 1.7) * .03 : cl(P.vy * .018, -.25, .25), ex)); if (!P.g) lid = P.vy > 0 ? -70 : -48; if (Math.sin(clock * 1.9) > .985) lid = 62 }
  me.lx = mix(me.lx || 0, lx, ex); me.ly = mix(me.ly || 0, ly, ex); look(me.F, me.lx, me.ly, lid, bwz, 0); me.tie.rotation.z = mix(me.tie.rotation.z, e ? 0 : -.55 - Math.sin(clock * 16) * .1 - P.vy * .02, ex); me.visible = !(safe > 0 && on && Math.sin(clock * 34) > .45); ring.visible = shield > 0;
  upS = mix(upS, Math.max(0, P.y - 2.2) * .45, 1 - Math.exp(-dt * 5)); place(upS);
}

const GM = { sc, cam, reset, layout, update, view, down: jump, up: () => P.h = false, key: (k, dn, rep) => { if (![' ', 'ArrowUp', 'w', 'W', 'Enter'].includes(k)) return false; if (rep) return true; dn ? jump() : P.h = false; return true },
  exit() { for (const o of O) o.m.visible = false; O = []; K = []; P = P || { y: 0, vy: 0 } },
  go() { KIT.open('run'); KIT.$('bgo').click() },
  start() { if ((save.best.run || 0) < 100) { const e = document.createElement('div'); e.className = 'tip'; e.textContent = '點一下跳，按久一點跳更高，空中還能再跳一次'; KIT.$('fx').append(e); setTimeout(() => e.remove(), 6000) } },
  brief: () => ({ small: '看能滾多遠', t: '蓋哥街頭跑酷', go: '開始滾', dlg: [['gai', '蓋哥', 'escape'], ['banana', '香蕉皮', 'ten']], rule: '點一下跳，按久一點跳更高，空中還能再跳一次。車頂可以踩。膠條能擋一次，收 20 個金環多一圈。' }),
  test: { cam(...a) { [yaw, Dm, tgx, tgy, pit, cam.fov] = a; cam.updateProjectionMatrix() }, set bot(v) { bot = v; queue = [] }, get s() { return { dist, m: dist / 2, t, over, shield, got, v: speed(), y: P.y, on: KIT.games.run.on, end: P.end && P.end.k, O: O.map(o => [o.k, +(o.x - dist).toFixed(1)]) } }, jump, skip(m) { dist = m * 2; next = dist + 26; for (const o of O) o.m.visible = false; O = []; K = []; spawn() }, god() { shield = 99 }, only(k) { for (const o of O) o.m.visible = false; O = []; K = []; next = dist + 60; shield = 0; put(k, dist + 7) },
    // 不畫圖，直接快轉 n 場；lv 是手殘程度
    sim(n, lv, max = 1500) { const R = []; KIT.quiet = true; const f = KIT.result, nb = save.best.run; for (let i = 0; i < n; i++) { reset(); bot = lv; queue = []; let dt = 1 / 60; while (!over && meters() < max) update(dt); R.push([meters(), Math.round(t), over ? P.end.k + ':' + last : 'ok']) } bot = 0; save.best.run = nb; KIT.quiet = false; reset(); return R } } };
reset(); layout(); return GM;
});
