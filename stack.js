// 健身房疊槓片：槓片左右晃，抓準時機放下，疊在蓋哥頭上
if (window.KIT) KIT.lazy('stack', () => {
const { V, PI, C, std, group, mesh, look, disk, cloud, smell, ghost, houses, THEME, face, bake, dyn, quiet, bx, el, HX, hs } = ART, U = KIT.U, { cl, mix, sm, rnd, pick, SFX, voice, save, keep, pop, burst, say, hud } = KIT;

/* ================= 場景 ================= */
const sc = new V.Scene(), cam = new V.PerspectiveCamera(34, 1, 1, 400), Lt = KIT.lights(sc, 9);
{ const t = U.paveMap.clone(); t.needsUpdate = true; t.repeat.set(24, 14); const g = mesh(new V.PlaneGeometry(80, 46), std('#ffffff', .85, 0, { map: t })); g.rotation.x = -PI / 2; g.position.z = 18; g.castShadow = false; sc.add(g) }
const S = group(), hu = { walk: std('#b2d1d9', .9) }; houses(S, hu); hu.homes(1); hu.homes(0); S.add(mesh(new V.BoxGeometry(60, .34, .5), std('#f2f9f9', .8), 0, .02, -5.3), mesh(new V.BoxGeometry(60, .3, 4), hu.walk, 0, 0, -7.5)); bake(S); S.traverse(m => m.castShadow = false); const S2 = S.clone(), S3 = S.clone(); S2.position.x = hu.x1 - hu.x0; S3.position.x = -S2.position.x; sc.add(S, S2, S3);
let mats = null; const wallsOf = []; { let a = []; S.traverse(m => m.isMesh && a.push([m, m.material])); hu.homes(1); a = a.filter(([m, k]) => m.material !== k); const [w, day] = a[0], night = w.material; mats = [day, night]; hu.homes(0); sc.traverse(m => m.isMesh && m.material === day && wallsOf.push(m)); KIT.ren.initTexture(night.map) }
const sky = group(), sun = new V.Mesh(new V.CircleGeometry(9, 48), new V.MeshBasicMaterial({ color: 0xffffff, fog: false })); sun.position.set(17, 26, -110); sky.add(sun); sc.add(sky);
const paint = KIT.painter(sc, { ...Lt, sun, on: A => { const m = mats[A.night ? 1 : 0]; if (wallsOf[0].material !== m) wallsOf.forEach(w => w.material = m) } }), PHASE = [1, 5, 3, 2, 4, 6], PER = 9;
const clouds = [...Array(12)].map((_, i) => { const c = cloud(i * 5); c.scale.setScalar(.7 + hs(i) * .8); sc.add(c); return c });
const gas = smell(), gho = ghost(); gho.scale.setScalar(.8); sc.add(gas, gho);

// 被壓在最下面的蓋哥
const BASE = 1.02, me = group(), body = group(); me.add(body); sc.add(me); let tie, F0;
{ const iron = std('#29262c', .45, .5, { envMapIntensity: .8 }), R = 1.28; body.add(mesh(new V.LatheGeometry([[0, -.26], [R - .06, -.26], [R, -.2], [R, .02], [R - .05, .06], [0, .06]].map(q => new V.Vector2(...q)), 64), iron)); F0 = face(body, .36, .42, .02, R + .06, iron, iron); F0.mouth.visible = false;
  const bd = std('#e8173f', .8), hb = mesh(new V.CylinderGeometry(R + .02, R + .02, .12, 56, 1, true), bd, 0, -.1); body.add(hb); const m = std('#c4164f', .7), st = std('#ffd9a0', .7); tie = group(); for (let i = 0; i < 4; i++) tie.add(bx(i % 2 ? st : m, .22 + i * .04, .17, .05, 0, -.1 - i * .165, 0)); bake(tie); tie.position.set(0, -.3, R + .1); body.add(dyn(tie)); bake(body); body.position.y = BASE - .06;
  const wood = std('#8fb3c4', .8), leg = std('#5d6a75', .6), bench = group(bx(wood, 2.9, .2, 1.7, 0, .66), bx(leg, .2, .58, 1.4, -1.1, .29), bx(leg, .2, .58, 1.4, 1.1, .29)); me.add(bake(bench)) }

/* ================= 槓片 ================= */
const KIND = { 5: [.8, .3, '#aebdc8'], 10: [.92, .34, '#7fb29a'], 15: [1.02, .38, '#eab94e'], 20: [1.12, .42, '#4a83b0'], 25: [1.22, .46, '#cf5b60'], 100: [1.36, .62, '#a9333f'] }, POOL = [];
const take = kg => { let d = POOL.find(q => q.kg === kg && !q.o.visible); if (!d) { const [r, h, c] = KIND[kg]; d = { kg, r, h, o: disk(r, h, c, kg + ' KG') }; sc.add(d.o); POOL.push(d) } d.o.visible = true; d.rz = 0; d.vz = d.tx = undefined; d.o.rotation.set(0, 0, 0); d.o.b.scale.set(1, 1, 1); faceOn(d, true); return d }, faceOn = (d, v) => { [...d.o.F.eyes, ...d.o.F.brows].forEach(e => e.visible = v) };
let L = [], M = null, J = [], n = 0, kg = 0, slips = 0, combo = 0, bestC = 0, perf = 0, over = 0, t = 0, clock = 0, ph = 0, wait = 0, unst = 0, sq = 0, sv = 0, best0 = 0, seen = false, camY = 0, bot = 0, plan = null, AMP = 2.5, drops = 0, why = '';
const topY = () => L.length ? L[L.length - 1].y + L[L.length - 1].h / 2 : BASE, topX = () => L.length ? L[L.length - 1].x : 0, topR = () => L.length ? L[L.length - 1].r : 1.28;
// 越歪晃得越大；高度越高，頂端移動越多
const swayAt = (y, at) => Math.sin(at * 2.1) * Math.min(.34, (.0015 + .011 * unst * unst) * (y - BASE)) * (KIT.calm ? .6 : 1);
const omega = () => 1.45 + 1.75 * (1 - Math.exp(-n / 26));
const nextKg = () => { if (n > 6 && n % 12 === 9) return 100; return pick(n < 3 ? [25, 25, 20] : n < 10 ? [25, 20, 20, 15] : n < 22 ? [25, 20, 15, 15, 10] : [25, 20, 15, 10, 10, 5]) };
const mx = at => Math.sin(at) * AMP;
function hang() { const d = take(nextKg()); M = d; ph = pick([-PI / 2, PI / 2]); d.y = topY() + 2.5 + d.h / 2; d.st = 'hang' }

// 每一層以上的重心，有沒有還在下面那片的支撐範圍內。回傳最危險的一層
function balance() {
  let m = 0, s = 0, worst = 0, at = -1; for (let i = L.length - 1; i >= 0; i--) { m += L[i].kg + 8; s += (L[i].kg + 8) * L[i].x; const lo = i ? L[i - 1] : { x: 0, r: 1.28 }, half = Math.min(lo.r, L[i].r + Math.abs(L[i].x - lo.x)) * .94, q = Math.abs(s / m - lo.x) / half; if (q > worst) { worst = q; at = i } } return [worst, at];
}
function reset() {
  POOL.forEach(d => d.o.visible = false); L = []; J = []; M = null; n = kg = slips = combo = bestC = perf = over = t = wait = unst = sq = sv = drops = 0; plan = null; why = ''; best0 = save.best.stack || 0; seen = false; camY = 0; ph = 0; hang(); show(); sky0();
}
const show = () => hud({ sc: `${n} 層`, cb: `${kg.toLocaleString()} 公斤`, clk: unst < .45 ? '很穩' : unst < .75 ? '有點歪' : '快倒了', slips, bar: cl(1 - unst) });
function sky0() { const p = n / PER, i = p | 0, k = sm(cl((camK - i - .55) / .45)); paint(PHASE[i % 6], PHASE[(i + 1) % 6], Math.round(k * 30) / 30) }
let camK = 0;

/* ================= 放下 ================= */
function drop() { if (over || !M || M.st !== 'hang') return; M.st = 'fall'; M.x = mx(ph); M.vy = 0; drops++; SFX.tick() }
function land() {
  const d = M, top = topY(), sw = swayAt(top, t), lx = d.x - sw, off = lx - topX(), lim = Math.max(topR(), d.r) * .8; M = null; wait = .3;
  if (Math.abs(off) > lim) { slips++; combo = 0; d.st = 'loose'; d.vx = Math.sign(off) * 2.2; d.vy = Math.abs(off) < topR() + d.r ? 2.5 : -9; d.vr = -Math.sign(off) * 3.4; J.push(d); SFX.bad(); SFX.clang(.4); KIT.shake = .16; pop(d.x, top + .6, '滑下去了', 'big bad', .6); voice(pick(['sorry', 'ah'])); show(); if (slips >= 3) { over = .01; why = 'slip' } return }
  const hit = Math.abs(off) < .13; d.x = hit ? topX() : lx; d.y = top + d.h / 2; d.st = 'on'; d.k = 0; L.push(d); n++; kg += d.kg; sv = -2.2 - d.kg * .03; SFX.clang(d.kg === 100 ? 1.1 : .55); KIT.shake = d.kg === 100 ? .3 : .05; burst(d.x + sw, top, hit ? 12 : 5, hit ? ['#ffcf5a', '#ffffff'] : '#ffffff', { ring: .8, v: 3, s: .3, life: .5 });
  if (hit) { combo++; perf++; bestC = Math.max(bestC, combo); SFX.good(combo); pop(d.x, top + 1, combo > 1 ? `正中！×${combo}` : '正中！', 'big', .6); if (combo >= 3) { let fix = false; for (let i = 1; i < L.length; i++) if (Math.abs(L[i].x) > .02) fix = true; if (fix) { L.forEach(q => q.tx = q.x * .72); SFX.love(); pop(d.x, top + 2, '扶正一點', '', .6) } } } else combo = 0;
  if (d.kg === 100) voice('kg100', 1); else if (n === 5) say(me.sp, '我不練', 1.6, 1.2); else if (n === 15) voice('go');
  const [w, at] = balance(); unst = Math.min(1, w); if (w >= 1) return collapse(at); if (best0 >= 5 && !seen && n > best0) { seen = true; pop(d.x, top + 2.4, '新紀錄！', 'big', .6); SFX.good(6) } else if (n % 10 === 0) { pop(d.x, top + 2.2, `${n} 層`, 'big', .6); SFX.good(4) } show();
}
function collapse(at) {
  let m = 0, s = 0; for (let i = at; i < L.length; i++) { m += L[i].kg; s += L[i].kg * L[i].x } const dir = Math.sign(s / m - (at ? L[at - 1].x : 0)) || 1; for (let i = at; i < L.length; i++) { const d = L[i], k = i - at; d.st = 'loose'; d.vx = dir * (1 + k * .42) + rnd(-.3, .3); d.vy = 1 + rnd(1.5); d.vr = -dir * rnd(1.2, 3.4); d.z = 0; d.vz = k ? rnd(-2.2, 3.4) : 2.6; d.x += swayAt(d.y, t); J.push(d); faceOn(d, i > L.length - 7) } L.length = at; over = .01; why = 'fall'; unst = 1; KIT.shake = .35; SFX.fall(); setTimeout(() => SFX.clang(1), 420); setTimeout(() => SFX.clang(.8), 720); voice('quit', 1); show();
}
function finish() {
  over = 0; const nb = n > best0; if (nb) { save.best.stack = n; keep() } SFX[nb ? 'win' : 'lose'](); const nm = n >= 40 ? '蓋世大力士' : n >= 25 ? '館長等級' : n >= 12 ? '健身房常客' : '體驗課學員';
  KIT.result({ t: nm, pts: n, unit: '層', best: nb && best0 ? '新紀錄！' : best0 ? `最高 ${best0} 層` : '', tal: [['蓋哥扛了', kg.toLocaleString() + ' 公斤'], ['正中', perf + ' 次'], ['最長連中', bestC], ['結束', why === 'fall' ? '整疊倒了' : '滑落三片']], r1: ['再疊一次', () => { reset(); layout(); KIT.open('stack'); KIT.$('bgo').click() }], r2: null }); setTimeout(() => voice('notrain', 1), 600);
}
me.sp = { position: new V.Vector3(0, 1, 1) };

function update(dt) {
  t += dt; if (over) { over += dt; if (over > 2.2) finish() }
  for (const d of J) { if (d.vz) { d.z = cl(d.z + d.vz * dt, -3, 5); if (!d.vy) d.vz *= Math.exp(-dt * 5) } d.vy -= 24 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rz = (d.rz || 0) + d.vr * dt; if (d.y < d.h / 2 + .02 && d.vy < 0) { if (d.vy < -5) SFX.knock(); d.y = d.h / 2 + .02; d.vy *= -.28; d.vx *= .6; d.vr *= .3; d.rz *= .5; if (Math.abs(d.vy) < 1) { d.vy = 0; d.rz *= .6 } } } if (J.length > 8 && !over) { const d = J.shift(); d.o.visible = false }
  for (const d of L) if (d.tx !== undefined) { d.x = mix(d.x, d.tx, 1 - Math.exp(-dt * 6)); if (Math.abs(d.x - d.tx) < .004) { d.x = d.tx; d.tx = undefined; unst = Math.min(1, balance()[0]); show() } }
  if (over) return; if (!M) { wait -= dt; if (wait <= 0) hang(); return }
  if (M.st === 'hang') { ph += omega() * dt; if (bot) pilot() } else { M.vy -= 46 * dt; M.y += M.vy * dt; if (M.y - M.h / 2 <= topY()) land() }
}
/* 自動測試用：預測落點，瞄準頂端，手會抖 bot×10 毫秒 */
function pilot() {
  const w = omega(), fall = Math.sqrt(2 * 2.5 / 46); if (!plan) { let b = 9, at = 0; for (let s = .25; s < .25 + PI * 2 / w; s += .004) { const e = Math.abs(mx(ph + w * s) - topX() - swayAt(topY(), t + s + fall)) + s * .02; if (e < b) { b = e; at = s } } let j = 0; for (let i = 0; i < 6; i++) j += Math.random() - .5; plan = t + at + (bot > 1 ? j * 1.41 * bot * .01 : 0) } if (t >= plan) { plan = null; drop() }
}

/* ================= 畫面 ================= */
let Dm = 17, pit = .12, half = 4;
function layout() { const a = KIT.asp; cam.aspect = a; cam.fov = mix(44, 28, cl((a - .55) / 1)); const th = Math.tan(cam.fov * PI / 360); Dm = Math.max(4.05 / th / a, (a > 1 ? 4 : 5.2) / th); half = Dm * th; AMP = Math.min(2.5, half * a - 1.45); cam.updateProjectionMatrix(); place(1) }
function place(k) {
  const y = Math.max(half * .72, topY() + (KIT.asp > 1 ? .4 : .1) * half - .4); if (!over) camY = mix(camY || y, y, k); const back = over ? sm(over / 1.4) * Math.min(8, n * .22) : 0, D = Dm + back, low = over ? Math.max(half * .72, camY - back * 1.1) : camY;
  cam.position.set(0, low + Math.sin(pit) * D, Math.cos(pit) * D); cam.lookAt(0, low, 0); const s = KIT.shake; if (s) { cam.position.x += rnd(-s, s); cam.position.y += rnd(-s, s) } cam.updateMatrixWorld(); sky.position.set(0, low - 8, 0); Lt.key.position.set(-6, low + 12, 11); Lt.key.target.position.set(0, low - 1, 0);
}
function view(dt) {
  clock += dt; const ex = 1 - Math.exp(-dt * 12); camK = mix(camK, n / PER, 1 - Math.exp(-dt * 2)); if (camK > n / PER) camK = n / PER; sky0(); place(1 - Math.exp(-dt * 4));
  sv += (-sq * 300 - sv * 17) * dt; sq = cl(sq + sv * dt, -.3, .2); body.scale.set(1 - sq * .3, 1 + sq * .8, 1 - sq * .3); tie.rotation.x = -.08 + sq; const bl = Math.sin(clock * 1.8) > .985; look(F0, Math.sin(clock * .7) * 12, M ? -20 : -8, over && why === 'fall' ? -90 : bl ? 62 : mix(-46, -4, cl(kg / 700)), over ? .4 : unst > .7 ? .36 : -.1, 0);
  L.forEach((d, i) => { const o = d.o, up = L.length - 1 - i; d.k += dt; o.position.set(d.x + swayAt(d.y, t), d.y, 0); o.rotation.z = swayAt(d.y, t) * -.05; const s = Math.max(0, 1 - d.k / .35), q = Math.sin(d.k * 26) * .1 * s; o.b.scale.set(1 + q, 1 - q * 1.6, 1 + q); if (up < 6) { faceOn(d, true); look(o.F, M ? cl((M.o.position.x - d.x) * 13, -40, 40) : 0, up ? -6 : -26, up ? -30 : unst > .7 ? -90 : -52, unst > .7 ? .4 : 0, 0) } else if (up === 6) faceOn(d, false); o.visible = d.y > camY - half - 3 });
  if (M) { const o = M.o; if (M.st === 'hang') { M.x = mx(ph); M.y = mix(M.y, topY() + 2.5 + M.h / 2, ex) } o.position.set(M.x, M.y, 0); o.rotation.z = M.st === 'hang' ? -Math.cos(ph) * .1 : 0; look(o.F, 0, M.st === 'hang' ? 26 : 30, M.st === 'hang' ? -56 : -95, M.st === 'hang' ? 0 : .4, 0) }
  for (const d of J) { d.o.position.set(d.x, d.y, d.vz === undefined ? 1.2 : d.z); d.o.rotation.z = d.rz || 0; look(d.o.F, Math.sin(clock * 20) * 20, 0, -90, .5, 0) }
  clouds.forEach((c, i) => { const H = 34, b = 13 + i * 2.9; let y = b; while (y < camY - half - 4) y += H + (i % 3); c.position.set(((i * 7.3 + clock * (.25 + hs(i) * .3)) % 30) - 15, y, -9 - hs(i + 3) * 9) });
  const g1 = ((clock * .9) % 26) - 13; gas.position.set(g1, 17 + Math.floor(Math.max(0, camY - 13) / 26) * 26 + Math.sin(clock * 2) * .4, -4); look(gas.F, cl(-g1 * 6, -40, 40), 0, -50, .2, 0); gho.position.set(-g1 * 1.05, 30 + Math.floor(Math.max(0, camY - 26) / 30) * 30 + Math.sin(clock * 1.4) * .5, -5.5); gho.F && look(gho.F, 0, 6, -40, 0, 0);
}

const GM = { slip: '滑落', sc, cam, reset, layout, update, view, down: drop, key: (k, dn, rep) => { if (![' ', 'ArrowDown', 'Enter', 's', 'S'].includes(k)) return false; if (dn && !rep) drop(); return true },
  exit() { POOL.forEach(d => d.o.visible = false); L = []; J = []; M = null },
  start() { if ((save.best.stack || 0) < 8) { const e = document.createElement('div'); e.className = 'tip'; e.textContent = '晃到正上方，點一下放手'; KIT.$('fx').append(e); setTimeout(() => e.remove(), 5000) } },
  brief: () => ({ small: '看能疊多高', t: '健身房疊槓片', go: '開始疊', dlg: [['p100', '槓片', 'kg100'], ['gai', '蓋哥', 'notrain']], rule: '槓片晃到正上方時點一下放手。歪太多整疊會倒，滑落三片也結束。連續正中三次，會幫你扶正一點。' }),
  test: { set bot(v) { bot = v; plan = null }, get s() { return { n, m: n, t, over, slips, kg, unst, combo, end: why, y: M && M.x, on: KIT.games.stack.on, xs: L.map(d => +d.x.toFixed(2)) } }, drop, lean(v) { L.forEach((d, i) => { d.x += v * i; d.tx = undefined }); unst = Math.min(1, balance()[0]) },
    fast(k, lv = 1) { KIT.quiet = true; bot = lv; plan = null; while (n < k && !over) update(1 / 60); bot = 0; KIT.quiet = false; show(); camY = 0; camK = n / PER; place(1); return n },
    sim(c, lv, max = 200) { const R = [], nb = save.best.stack, f = KIT.quiet; KIT.quiet = true; for (let i = 0; i < c; i++) { reset(); bot = lv; plan = null; while (!over && n < max) update(1 / 60); R.push([n, Math.round(t), slips, why || 'ok']) } bot = 0; KIT.quiet = f; save.best.stack = nb; reset(); return R } } };
reset(); layout(); return GM;
});
