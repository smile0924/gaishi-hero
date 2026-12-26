// 蓋世英雄：遊戲邏輯。模型與場景在 art.js，配音在 voices.js。
{
const $ = i => document.getElementById(i);
if (!window.ART) $('load').textContent = '3D 引擎沒有載入成功。請確認網路後重新整理。';
else {
const { V, PI, R, HX, C, hs, look } = ART;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, sm = x => { x = cl(x); return x * x * (3 - 2 * x) }, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ================= 關卡 ================= */
// pool：[種類, 權重, 第幾秒後才出現]；gap：出怪間隔 [開頭, 結尾]；pv 行人速度；cv 車速；rise 上衝秒數；peek 探頭秒數；m 換洞餘裕
const DAYS = {
  1: { t: '面試', dur: 34, gap: [3.0, 2.1], pv: 2.0, cv: 5.6, m: .5, pool: [['person', 1, 0], ['car', .7, 10]], first: [['person', 0], ['person', 5], ['car', 11]], dlg: [['cone', '主管', 'hire'], ['gai', '蓋哥', 'working']], rule: '行人踩到洞口之前，先跳過去蓋好。跟著他走，一路護送過馬路。' },
  2: { t: '臭味想越獄', dur: 38, gap: [2.4, 1.5], pv: 2.1, cv: 6, rise: 2.7, peek: 1.15, m: .46, pool: [['smell', 1.5, 0], ['person', .8, 9], ['car', .4, 18]], first: [['smell', 0], ['smell', 4], ['smell', 7]], dlg: [['boss', '臭老大', 'escape'], ['gai', '蓋哥', 'onlyme']], rule: '臭氣會往上衝。先蓋好可以擋下；等牠探頭再壓下去叫「密合」，分數更高。' },
  3: { t: '健身房', dur: 40, gap: [2.2, 1.4], pv: 2.2, cv: 6.3, rise: 2.5, peek: 1.05, m: .43, pool: [['plate', 1, 0], ['smell', 1, 9], ['person', .7, 9], ['car', .4, 16]], first: [['plate', 0], ['plate', 4]], dlg: [['p100', '槓片', 'kg100'], ['gai', '蓋哥', 'notrain']], rule: '槓片會從天上掉。站到正下方接住，一百公斤的會把你壓住一下子。' },
  4: { t: '相親', dur: 42, gap: [2.0, 1.3], pv: 2.3, cv: 6.5, rise: 2.35, peek: 1, m: .4, pool: [['ring', .3, 14], ['boss', .3, 12], ['smell', 1, 5], ['person', .8, 5], ['plate', .5, 10], ['car', .4, 12]], first: [['ring', 0]], dlg: [['ring', '人孔框', 'match'], ['gai', '蓋哥', 'try']], rule: '跳到人孔框身上就會密合。她幫你守那個洞八秒，再撤掉一張客訴。' },
  5: { t: '香蕉皮的挫折', dur: 44, gap: [1.9, 1.2], pv: 2.4, cv: 6.8, rise: 2.2, peek: .95, m: .37, pool: [['banana', .8, 0], ['smell', 1, 8], ['person', .5, 8], ['plate', .5, 12], ['car', .4, 12], ['ring', .18, 18], ['boss', .25, 18]], first: [['banana', 0]], dlg: [['banana', '香蕉皮', 'ten'], ['gai', '蓋哥', 'go']], rule: '香蕉皮站在洞邊等人滑倒。行人到之前，跳上去把牠震飛；已經在那個洞就再點一次。' },
  6: { t: '井裡的女鬼', dur: 46, gap: [1.8, 1.15], pv: 2.5, cv: 7, rise: 2.1, peek: .9, m: .35, pool: [['ghost', .5, 0], ['smell', 1, 9], ['person', .7, 9], ['banana', .4, 14], ['plate', .4, 14], ['car', .4, 14], ['ring', .18, 18], ['boss', .25, 20]], first: [['ghost', 0]], dlg: [['ghost', '女鬼', 'out'], ['gai', '蓋哥', 'appt']], rule: '女鬼會一直推。壓住不放，推到她放棄為止；中途離開，她會趁機爬出來。' },
  7: { t: '雪山救狐狸', dur: 52, gap: [1.7, 1.05], pv: 2.6, cv: 7.2, rise: 2, peek: .85, m: .33, pool: [['fox', .4, 0], ['smell', 1, 8], ['person', .7, 8], ['banana', .35, 12], ['ghost', .3, 14], ['plate', .4, 12], ['car', .4, 12], ['ring', .18, 16], ['boss', .3, 16]], first: [['fox', 0]], dlg: [['fox', '俠客', 'fox'], ['gai', '蓋哥', 'iam']], rule: '小狐狸想出來玩。看到尖耳朵就讓開，別壓到牠；牠跳出來就加分。' },
  8: { t: '加班', dur: 1e9, gap: [2.1, .95], pv: 2.2, cv: 6.2, rise: 2.5, peek: 1.05, m: .42, pool: [['smell', 1.1, 0], ['person', .8, 3], ['car', .4, 10], ['plate', .45, 18], ['banana', .35, 28], ['boss', .3, 34], ['ring', .16, 26], ['ghost', .3, 44], ['fox', .25, 54]], first: [['person', 0]], dlg: [['cone', '主管', 'hire'], ['gai', '蓋哥', 'working']], rule: '沒有下班時間。全部的人都會來，越晚越快，三張客訴才能回家。' },
};
const PTS = { person: 10, car: 15, bonk: 20, seal: 50, plate: 30, heavy: 50, ring: 50, banana: 40, ghost: 80, boss: 100, fox: 60 };

/* ================= 存檔 ================= */
let save = { star: {}, best: {}, mute: false };
try { save = { ...save, ...JSON.parse(localStorage.getItem('gaishi') || '{}') } } catch (e) {}
const keep = () => { try { localStorage.setItem('gaishi', JSON.stringify(save)) } catch (e) {} };

/* ================= 聲音 ================= */
let ac, out, mus, vb = {}, lastV = -9, vsrc;
const wake = () => { if (!ac) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return; ac = new K(); out = ac.createGain(); out.gain.value = save.mute ? 0 : 1; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .5; mus.connect(out); voices() } if (ac.state !== 'running') { const p = ac.resume(); p && p.catch(() => {}) } }; // iPhone 來電或切換 App 後是 interrupted，也要叫醒
for (const k of ['touchend', 'click']) addEventListener(k, () => wake(), { passive: true });
const voices = () => { if (!window.VOICE) return setTimeout(voices, 400); for (const k in VOICE) { const b = atob(VOICE[k][1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); ac.decodeAudioData(u.buffer, q => vb[k] = q, () => {}) } };
const tone = (f, d, v = .2, o = {}) => { if (!ac || quiet) return; const t = ac.currentTime + (o.at || 0), s = ac.createOscillator(), g = ac.createGain(); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(g); g.connect(o.bus || out); s.start(t); s.stop(t + d + .02) };
let nb; const hiss = (d, v, f, o = {}) => { if (!ac || quiet) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 } const t = ac.currentTime + (o.at || 0), s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; q.type = o.t || 'bandpass'; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d); q.Q.value = o.q || .8; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(q); q.connect(g); g.connect(o.bus || out); s.start(t, rnd(.4)); s.stop(t + d) };
const SFX = {
  jump() { hiss(.16, .16, 700, { to: 2600 }) },
  clang(v = 1) { const p = rnd(.96, 1.04); for (const [f, d, g] of [[212, .5, .3], [548, .42, .16], [871, .3, .12], [1390, .2, .07], [2130, .12, .05]]) tone(f * p, d, g * v); tone(120, .14, .5 * v, { to: 48 }); hiss(.06, .3 * v, 3200) },
  bonk() { tone(190, .2, .4, { to: 70, w: 'triangle' }); hiss(.1, .2, 500) },
  squish() { hiss(.22, .4, 1500, { to: 260 }); tone(520, .2, .18, { to: 110, w: 'triangle' }) },
  good(n) { const s = [0, 2, 4, 7, 9, 12, 14, 16], f = 523 * Math.pow(2, s[Math.min(7, n % 8)] / 12); tone(f, .22, .16, { w: 'triangle' }); tone(f * 2, .3, .08, { at: .05 }) },
  bad() { tone(220, .4, .28, { to: 82, w: 'sawtooth' }); tone(233, .4, .2, { to: 78, w: 'square' }) },
  fall() { tone(980, .6, .2, { to: 160 }) }, splash() { hiss(.4, .4, 900, { to: 300 }) }, horn() { for (const f of [392, 494]) tone(f, .16, .1, { w: 'square' }) }, warn() { tone(880, .08, .09, { w: 'square' }); tone(880, .08, .09, { w: 'square', at: .13 }) },
  gas() { hiss(.7, .3, 500, { to: 1700 }) }, boing() { tone(240, .3, .24, { to: 760 }) }, knock() { tone(150, .08, .4, { to: 80 }) },
  love() { [659, 784, 988, 1319].forEach((f, i) => tone(f, .3, .14, { at: i * .07, w: 'triangle' })) }, win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .4, .16, { at: i * .1, w: 'triangle' })) }, lose() { [440, 392, 349, 262].forEach((f, i) => tone(f, .4, .18, { at: i * .17, w: 'triangle' })) }, tick() { tone(1200, .05, .08) },
};
function voice(k, force) { if (!ac || quiet || !vb[k] || save.mute) return; const t = ac.currentTime; if (!force && t < lastV) return; if (vsrc) try { vsrc.stop() } catch (e) {} const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = vb[k]; g.gain.value = 1.5; s.connect(g); g.connect(out); s.start(); vsrc = s; lastV = t + vb[k].duration + 1.2; mus.gain.setTargetAtTime(.2, t, .05); mus.gain.setTargetAtTime(.5, t + vb[k].duration, .2) }
// 背景音樂：四小節循環
let step = 0, nextT = 0; const BASS = [36, 36, 33, 33, 29, 29, 31, 31], CH = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], MEL = '7..5..4.5...4...2..4..5.4...2...0..2..4.5..7...9..7..5.4.2.....', SC = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16], hz = n => 440 * Math.pow(2, (n - 69) / 12);
setInterval(() => { if (!ac || ac.state !== 'running' || !(mode === 'play' || (mode === 'mini' && mini.on)) || paused || document.hidden) { nextT = 0; return } if (!nextT) nextT = ac.currentTime + .06; while (nextT < ac.currentTime + .18) { const at = nextT - ac.currentTime, s = step % 64, b = s >> 4, q = s % 16, o = { bus: mus, at }; if (q % 4 === 0) tone(110, .12, .5, { ...o, to: 45 }); if (q % 8 === 4) hiss(.11, .22, 1900, o); if (q % 2 === 0) hiss(.03, .09, 7500, o); if ([0, 3, 6, 10, 12].includes(q)) tone(hz(BASS[b * 2 + (q > 7 ? 1 : 0)]), .2, .34, { ...o, w: 'triangle' }); if ([2, 6, 11, 14].includes(q)) CH[b].forEach(n => tone(hz(n), .14, .055, { ...o, w: 'triangle' })); const m = MEL[s] || '.'; if (m !== '.') tone(hz(72 + SC[+m]), .26, .085, { ...o, w: 'square' }); nextT += 60 / (112 + Math.min(28, heat * 26)) / 4; step++ } }, 50);

/* ================= 畫面 ================= */
let ren; try { ren = new V.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }) } catch (e) { $('load').textContent = '這台裝置的瀏覽器沒有開啟 3D 繪圖（WebGL），無法遊玩。'; throw e }
ren.outputEncoding = V.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = V.PCFShadowMap; $('stage').append(ren.domElement);
const sc = new V.Scene(), cam = new V.PerspectiveCamera(24, 1, 1, 160);
const shine = () => { const e = new V.Scene(); e.background = C('#c9cfcf'); const p = (c, i, x, y, z, w, h) => { const m = new V.Mesh(new V.PlaneGeometry(w, h), new V.MeshBasicMaterial({ color: C(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m) }; p('#fff', 6, -5, 9, 7, 6, 4); p('#e0eaeb', 4, 9, 4, 3, 3, 6); p('#e3e9ea', 2.4, -9, 1, 2, 3, 6); p('#484e53', 1, 0, -9, 0, 18, 18); const g = new V.PMREMGenerator(ren); sc.environment = g.fromScene(e, .03).texture }; shine(); ren.domElement.addEventListener('webglcontextrestored', () => { shine(); for (const g of Object.values(KIT.games)) g.sc.environment = sc.environment }); // 手機收回繪圖資源後要重建金屬反光
const hemi = new V.HemisphereLight(0xffffff, 0xffffff, 1), key = new V.DirectionalLight(0xffffff, 2), front = new V.DirectionalLight(C('#f2f9f9'), .16); sc.add(hemi, key, key.target, front);
front.position.set(3, -2, 12); key.position.set(-6, 13, 11); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -14, right: 14, top: 9, bottom: -9, near: 2, far: 40 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03;
const st = ART.street(), U = st.u; sc.add(st);
const gai = ART.makeGai(), boss = ART.cone(), seals = HX.map(x => { const s = ART.seal(); s.position.x = x; sc.add(s); return s }); boss.position.set(-1.75, .15, -2.9); sc.add(gai, boss);
// 飄花、飄雪
const petals = (() => { const N = 90, g = new V.BufferGeometry(), a = new Float32Array(N * 3); g.setAttribute('position', new V.BufferAttribute(a, 3)); const mk = f => ART.tex(64, 64, f), p1 = mk(c => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(32, 32, 26, 15, .7, 0, 7); c.fill() }), p2 = mk(c => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, '#fff'); r.addColorStop(.6, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.beginPath(); c.arc(32, 32, 24, 0, 7); c.fill() }); const m = new V.PointsMaterial({ size: .4, map: p1, alphaTest: .45 }), p = new V.Points(g, m); p.frustumCulled = false; sc.add(p); return { up(t, snow) { m.map = snow ? p2 : p1; m.color.copy(C(snow ? '#ffffff' : '#f4fafb')); m.size = snow ? .34 : .4; for (let i = 0; i < N; i++) { const s = snow ? 1.5 : .8 + hs(i) * .6, y = 13 - ((t * s + hs(i + 7) * 13) % 13); a[i * 3] = (hs(i + 20) - .5) * 28 + Math.sin(t * .8 + i) * .8 + (snow ? 0 : (13 - y) * .25); a[i * 3 + 1] = y; a[i * 3 + 2] = -6 + hs(i + 40) * 7 } g.attributes.position.needsUpdate = true } } })();
// 煙塵、碎片
const ptex = ART.tex(64, 64, c => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.7, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64) });
const PG = new V.Group(); sc.add(PG); const parts = [...Array(70)].map(() => { const s = new V.Sprite(new V.SpriteMaterial({ map: ptex, transparent: true, depthWrite: false })); s.visible = false; s.life = 0; PG.add(s); return s }); let pi = 0;
function burst(x, y, n, col, o = {}) { if (quiet) return; for (let i = 0; i < n; i++) { const s = parts[pi++ % 70], a = o.ring ? (i / n) * PI * 2 : rnd(PI * 2), v = rnd(.5, 1) * (o.v || 3); s.visible = true; s.max = s.life = rnd(.6, 1) * (o.life || .5); s.sz = (o.s || .5) * rnd(.6, 1.2); s.material.color.copy(C(Array.isArray(col) ? pick(col) : col)); s.position.set(x + (o.ring ? Math.cos(a) * R : 0), y, (o.ring ? Math.sin(a) * R + .1 : .9) + (o.z || 0)); s.v = o.ring ? [Math.cos(a) * v, rnd(.4, 1.4), Math.sin(a) * v * .5] : [Math.cos(a) * v, Math.sin(a) * v + (o.up || 0), rnd(1)]; s.g = o.g || 0; s.op = o.op || .9 } }

let qual = 1, slowN = 0, slowT = 0; // 跑不順時自動降低解析度
const watch = dt => { if (!dt || dt > .2) return; slowT += dt; if (++slowN < 50) return; const a = slowT / slowN; slowN = slowT = 0; if (a > .026 && qual > .5) { qual = Math.max(.5, qual * .82); layout() } };
let edge = 6.5, depth = 8, Hh = 13, Fst = .5, asp = 1; const PV = new V.Vector3();
function layout() {
  const w = innerWidth, h = innerHeight; asp = w / h; ren.setPixelRatio(Math.min(devicePixelRatio || 1, w * h > 1.4e6 ? 1.5 : 2) * qual); ren.setSize(w, h, false); cam.aspect = asp; Hh = Math.max(h < 430 ? 11.4 : 13.4, 11.7 / asp); cam.updateProjectionMatrix();
  edge = Hh * asp / 2; const f = asp < .8 ? .47 : .52; Fst = f; depth = Math.max(4.4, (1 - f) * Hh - 1.7); U.waters.forEach(q => q.position.y = -depth); if (mini && mini.layout) mini.layout();
}
let camF = .5, shake = 0, camX = 0, mini = null, vcam = cam; // mini：正在玩的小遊戲（彈射、跑酷、疊槓片）
function camera(dt) { const f = mode === 'title' ? (asp < .8 ? .43 : .5) : Fst; camF = mix(camF, f, 1 - Math.exp(-dt * 5)); camX = mix(camX, calm ? 0 : gai.position.x * .07, 1 - Math.exp(-dt * 4)); const d = Hh / 2 / Math.tan(12 * PI / 180), e = 9.5 * PI / 180, y = (camF - .5) * Hh, s = calm ? 0 : shake; cam.position.set(camX + rnd(-s, s), y + d * Math.sin(e) + rnd(-s, s), d * Math.cos(e)); cam.lookAt(camX * .6, y, 0); shake = Math.max(0, shake - dt * 1.4) }
addEventListener('resize', layout);
const proj = (x, y, z = .5) => { PV.set(x, y, z).project(vcam); return [(PV.x + 1) / 2 * innerWidth, (1 - PV.y) / 2 * innerHeight] };

let theme = ART.THEME[1];
function paint(d) {
  const t = theme = ART.THEME[d]; if (sc.background) sc.background.dispose(); sc.background = ART.tex(16, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, t.top); l.addColorStop(.5, t.bot); g.fillStyle = l; g.fillRect(0, 0, w, h) });
  U.sun.material.color.copy(C(t.sun)); t.far.forEach((c, i) => U.far[1 - i].color.copy(C(c))); key.color.copy(C(t.key)); key.intensity = t.ki * .92; hemi.color.copy(C(t.sky)); hemi.groundColor.copy(C(t.gnd)); hemi.intensity = t.hi * .5;
  U.homes(!!t.night); U.pave.color.copy(C('#ffffff')); U.pave.emissive.copy(C(t.snow ? '#6f6a70' : '#000000')); U.walk.color.copy(C(t.snow ? '#ffffff' : '#dbe1e1')); U.leaf.color.copy(C(t.snow ? '#ffffff' : t.night ? '#86afc0' : '#a5cbb9')); gai.wear(d);
}

/* ================= 飄字 ================= */
const fx = $('fx');
function pop(x, y, s, c = '', z) { if (quiet || mode === 'title') return; const e = document.createElement('div'), b = document.createElement('b'), [px, py] = proj(x, y, z); e.className = 'pop ' + c; b.textContent = s; e.append(b); fx.append(e); const w = b.offsetWidth / 2 + 8; e.style.transform = `translate(${cl(px, w, innerWidth - w)}px,${py}px)`; setTimeout(() => e.remove(), 880) }
let bub = null;
function say(o, s, d = 1.3, dy = 1.7) { if (quiet || mode === 'title') return; if (bub) bub.e.remove(); const e = document.createElement('div'), b = document.createElement('b'); e.className = 'say'; b.textContent = s; e.append(b); fx.append(e); bub = { e, o, dy, t: d }; moveBub(0) }
function moveBub(dt) { if (!bub) return; bub.t -= dt; if (bub.t <= 0 || !bub.o.visible) { bub.e.remove(); bub = null; return } const p = bub.o.position, [x, y] = mode === 'mini' ? proj(p.x, p.y + bub.dy, p.z) : proj(p.x, Math.max(-depth + 1, p.y) + bub.dy), w = bub.e.firstChild.offsetWidth / 2 + 8; bub.e.style.transform = `translate(${cl(x, w, innerWidth - w)}px,${Math.max(y, 130)}px)` }
const line = (o, k, dy, d) => { say(o, VOICE_T[k], d, dy); voice(k) };
const VOICE_T = { hire: '明天可以來上班嗎？', working: '我已經在上班了', escape: '兄弟們，今晚我們逃出去！', what: '有事嗎？', onlyme: '這裡沒有出口，只有我', rubber: '是膠條', sleep: '算了，回去睡覺', night: '晚安', kg100: '我一百公斤！', notrain: '我不練', match: '我們合得來嗎？', try: '試試看', fit: '恭喜兩位，非常密合！', safe: '好有安全感', ten: '今天我要讓十個人滑倒！', go: '加油', grip: '止滑花紋', sorry: '不好意思', quit: '我不幹了！', ah: '啊！', out: '我～要～出～去～', appt: '有預約嗎？', cars: '我每天被車壓', poor: '你比較可憐', fox: '小狐狸，這塊蓋子替你擋風雪', iam: '我是那塊蓋子', brand: '王發鑄鐵蓋，蓋世英雄' };

/* ================= 狀態 ================= */
let mode = 'load', day = 1, cfg = DAYS[1], T = 0, clock = 0, E = [], RES = [], AVO = [], score = 0, combo = 0, maxC = 0, bad = 0, tally = {}, heat = 0, paused = false, bot = false, quiet = false, freeze = 0, nextSpawn = 0, script = [], ending = 0, lastBark = -9, warnT = { l: 0, r: 0 };
const L = { at: 1, to: 1, from: 1, p: 1, dur: .2, mv: false, q: null, pin: 0, sq: 0, sv: 0, kick: 0, wince: 0 }, shield = [0, 0, 0];
const covered = h => (!L.mv && L.at === h) || shield[h] > 0;
const mult = () => Math.min(5, 1 + (combo / 10 | 0));

function go(h) {
  if (mode !== 'play' && mode !== 'title') return; if (ending > 1 || paused) return;
  if (L.mv || L.pin > 0) { L.q = h; return }
  L.from = L.at; L.to = h; L.p = 0; L.mv = true; const d = Math.abs(h - L.at); L.dur = d ? .125 + .03 * d : .19; if (mode === 'play') SFX.jump();
}
function land() {
  L.mv = false; L.p = 1; L.at = L.to; L.sv = -9; shake = Math.max(shake, .07); if (mode === 'play') SFX.clang(.75); burst(HX[L.at], .1, 10, '#e7edee', { ring: 1, v: 2.4, s: .42, life: .42, op: .7 });
  for (const e of E.slice()) if (e.h === L.at && e.slam) e.slam();
  if (L.q !== null && L.pin <= 0) { const q = L.q; L.q = null; if (q !== L.at) go(q) }
}
function ok(type, x, y, txt, big) {
  combo++; maxC = Math.max(maxC, combo); const p = PTS[type] * mult(); score += p; tally[type] = (tally[type] || 0) + 1; pop(x, y, txt ? txt + '　+' + p : '+' + p, big ? 'big' : ''); if (mode === 'play') SFX.good(combo); hud();
}
function complain(x, y, why) {
  if (ending > 1) return; tally.bad = (tally.bad || 0) + 1; if (mode === 'title') return; combo = 0; bad = Math.min(3, bad + 1); hits.push([+T.toFixed(2), why]); if (quiet) return; pop(x, y, why, 'big bad'); SFX.bad(); shake = .32; $('flash').animate?.([{ opacity: .45 }, { opacity: 0 }], { duration: 380 }); hud(); boss.mad = 1.4;
  if (bad >= 3) { ending = 3; endT = 0 } else setTimeout(() => mode === 'play' && line(gai, 'sorry', 1.6), 350);
}
let endT = 0, hits = [];
const bark = (k, o = gai, dy = 1.6) => { if (T - lastBark > 4.5) { lastBark = T; line(o, k, dy) } };

/* ================= 角色池 ================= */
const POOL = {}, MK = { smell: () => ART.smell(0), boss: () => ART.smell(1), ghost: ART.ghost, fox: ART.fox, p20: () => ART.plate(20), p100: () => ART.plate(100), banana: ART.banana, ring: ART.ringGirl, ...Object.fromEntries([0, 1, 2, 3].map(i => ['f' + i, () => ART.person(i)])), ...Object.fromEntries([0, 1, 2].map(i => ['c' + i, () => ART.car(i)])) };
const take = k => { const o = (POOL[k] = POOL[k] || []).pop() || MK[k](); o.k = k; o.visible = true; o.rotation.set(0, 0, 0); if (o.b) { o.b.rotation.set(0, 0, 0); o.b.scale.set(1, 1, 1) } sc.add(o); return o };
const drop = o => { o.visible = false; sc.remove(o); POOL[o.k].push(o) };
const done = e => { e.dead = true; drop(e.o) };

// 想從洞裡出來的：臭氣、臭老大、女鬼、狐狸
function under(h, kind, rise, peek) {
  const o = take(kind), z = o.size, top = -.32 - z, isF = kind === 'fox', isG = kind === 'ghost', s = kind === 'boss' ? 3 : 1; o.position.set(HX[h], -depth - 1.5, -.1);
  const e = { h, o, kind, st: 'rise', k: 0, hp: s, sy: 1, svy: 0, y0: -depth - z - .3, push: 0, seed: rnd(9), wait: 0,
    slam() { // 蓋子剛好壓下來
      if (e.st === 'peek' || (e.st === 'rise' && e.k > .86)) {
        if (isF) { hits.push([+T.toFixed(2), 'fox']); combo = 0; hud(); pop(HX[h], 1.6, '壓到狐狸了', 'bad'); if (mode === 'play') SFX.boing(); e.st = 'fall'; e.v = 0; return }
        if (isG) { e.st = 'push'; return }
        e.bonk(true);
      }
    },
    bonk(perfect) {
      e.hp--; e.svy = -13; L.kick = perfect ? .1 : .16; shake = Math.max(shake, perfect ? .14 : .06); if (mode === 'play') perfect ? SFX.squish() : SFX.bonk(); burst(HX[h], -.5, perfect ? 12 : 6, ['#bfe06a', '#a9d04f', '#e9f5bf'], { v: perfect ? 5 : 3, s: .42, g: 7, life: .55 });
      if (perfect) freeze = calm ? 0 : .045; ok(perfect ? 'seal' : 'bonk', HX[h], 1.7, perfect ? '密合！' : '擋下', perfect); if (e.hp <= 0) { e.st = 'fall'; e.v = -1; if (kind === 'boss') { ok('boss', HX[h], 2.4, '老大回去了', 1); line(o, 'sleep', 1.3) } else bark(perfect ? pick(['what', 'onlyme']) : 'rubber', perfect ? gai : o, perfect ? 1.6 : 1) } else { e.st = 'back'; e.k = 0 }
    },
    up(dt) {
      e.k0 = e.k; const w = Math.sin(T * 7 + e.seed); let y = o.position.y, tx = w * 8, ty = -20, lid = -45, bw = .35, mo = .3;
      if (e.st === 'rise') { e.k += dt / rise; y = mix(e.y0, top, Math.pow(cl(e.k), 1.25)); if (e.k >= 1) { if (isF) e.st = covered(h) ? 'knock' : 'peek'; else if (isG) { e.st = covered(h) ? 'push' : 'peek'; if (covered(h)) line(gai, 'appt', 1.6) } else covered(h) ? e.bonk(false) : e.st = 'peek'; if (e.st === 'peek') { e.k = 0; if (mode === 'play') SFX.boing() } } }
      else if (e.st === 'back') { e.k += dt / .95; y = top - Math.sin(cl(e.k) * PI) * 2.3; lid = -20; if (e.k >= 1) covered(h) ? e.bonk(false) : (e.st = 'peek', e.k = 0) }
      else if (e.st === 'peek') { e.k += dt / peek; y = mix(y, isG ? .35 : .42, 1 - Math.exp(-dt * 13)); tx = Math.sin(e.k * PI * 3) * 32; ty = 0; lid = -75; bw = isF ? 0 : .1; mo = 1; if (shield[h] > 0 && !isF) isG ? e.st = 'push' : e.bonk(true); else if (e.k >= 1) { e.st = 'out'; e.v = 6.5; if (isF) { ok('fox', HX[h], 2, '玩得開心', 1); if (mode === 'play') SFX.love() } else { complain(HX[h], 2, isG ? '女鬼跑了' : '臭味外洩'); if (mode === 'play') SFX.gas(); burst(HX[h], 1, 14, ['#b9da66', '#dcedaa'], { v: 3, s: .9, life: .9, op: .6 }) } } }
      else if (e.st === 'knock') { e.wait += dt; y = top + Math.abs(Math.sin(e.wait * 9)) * .12; if (!covered(h)) { e.st = 'peek'; e.k = 0 } else if (e.wait > 2.6) { e.st = 'fall'; e.v = 0 } }
      else if (e.st === 'push') { // 女鬼推蓋子
        if (!covered(h)) { e.st = 'peek'; e.k = 0 } else { const q = e.push; e.push += dt / 1.55; y = top + Math.abs(Math.sin(e.push * 21)) * .2; if ((e.push * 6.7 | 0) !== (q * 6.7 | 0)) { L.kick = .13; if (mode === 'play') SFX.knock() } bw = .5; lid = -80; mo = 1.2; ring(h, e.push); if (e.push >= 1) { ok('ghost', HX[h], 1.8, '放棄了', 1); line(o, 'poor', 1); e.st = 'fall'; e.v = 1.5 } }
      }
      else if (e.st === 'fall') { e.v -= 17 * dt; y += e.v * dt; tx = T * 900 % 40 - 20; lid = -85; mo = 1.3; if (y < -depth - 1.6) { if (mode === 'play') SFX.splash(); return done(e) } if (!isF && y < -depth && !e.sp) { e.sp = 1; burst(HX[h], -depth + .1, 7, '#c0dc78', { v: 2.5, up: 2.5, g: 8, s: .3 }) } }
      else if (e.st === 'out') { if (isF) { e.v -= 15 * dt; y = Math.max(.75, y + e.v * dt * .8); o.position.x += dt * 4.5 * (h === 0 ? -1 : 1); o.position.z = mix(o.position.z, -1.2, dt * 3); o.rotation.z = Math.sin(T * 16) * .15; if (y < .76) e.v = 4 } else { y += e.v * dt; o.position.x += Math.sin(T * 6) * dt * 2 } lid = -80; mo = 1.4; bw = -.3; if (y > Hh || Math.abs(o.position.x) > edge + 2) return done(e) }
      e.svy += ((1 - e.sy) * 260 - e.svy * 15) * dt; e.sy = cl(e.sy + e.svy * dt, .35, 1.5); const str = e.st === 'rise' ? 1 + .1 * Math.sin(cl(e.k) * PI) : 1; o.b.scale.set(1 / Math.sqrt(e.sy * str), e.sy * str, 1 / Math.sqrt(e.sy * str)); o.position.y = y; o.b.rotation.z = Math.sin(T * 3 + e.seed) * .06; look(o.F, tx, ty, lid, bw, 0, mo);
      if (isG) o.arms.forEach(a => a.rotation.set(e.st === 'fall' ? .6 : -.25 + Math.sin(T * 12 + a.m) * .12, 0, -a.m * .35)); if (isF) o.tail.rotation.z = .8 + Math.sin(T * 10) * .3;
    } };
  E.push(e); return e;
}
function ring(h, k) { U.halo[h].material.opacity = .85; U.halo[h].scale.setScalar(1 + .12 * Math.sin(k * 40)); U.halo[h].hot = .12 }

// 行人與車子
function walker(dir, v, lead, isCar, kind) {
  const o = take(isCar ? 'c' + (Math.random() * 3 | 0) : 'f' + (Math.random() * 4 | 0)), X0 = edge + 1.4; o.position.set(-dir * X0, 0, isCar ? -.75 : -.5); o.visible = false; o.rotation.y = isCar ? (dir < 0 ? PI : 0) : dir * PI * .34;
  const e = { o, dir, v, isCar, st: 'wait', t: lead, ph: rnd(6), off: [0, 0, 0], ok: [0, 0, 0], X0,
    up(dt) {
      if (e.st === 'wait') { e.t -= dt; if (e.t <= 0) { e.st = 'go'; o.visible = true; o.position.x -= dir * v * e.t } else warnT[dir > 0 ? 'l' : 'r'] = isCar ? 2 : 1; return }
      const x0 = o.position.x;
      if (e.st === 'go') {
        const x = o.position.x += dir * v * dt, fr = isCar ? x + dir * .98 : x, hw = isCar ? .42 : .6; let on = 0;
        for (let k = 0; k < 3; k++) { const d = (fr - HX[k]) * dir; if (Math.abs(d) < hw) { if (covered(k)) { e.off[k] = 0; on = 1; if (L.at === k && !L.mv) { L.wince = .12; if (isCar && !e.ok[k]) { L.sv = -7; shake = Math.max(shake, .05) } } } else { e.off[k] += dt; if (e.off[k] > (isCar ? .03 : .075)) { e.st = 'fall'; e.h = k; e.vy = isCar ? 1.5 : 2.2; if (!isCar) o.position.x = mix(x, HX[k], .6); if (mode === 'play') SFX.fall(); complain(HX[k], 2.6, isCar ? '車子卡住' : o.n + '掉下去'); return } } if (covered(k) && !e.ok[k] && d > -.1) { e.ok[k] = 1; ok(isCar ? 'car' : 'person', HX[k], isCar ? 3 : 3.1); if (isCar && k === 1) bark('cars') } } }
        if (!isCar) for (const b of E) if (b.kind === 'banana' && b.st === 'sit' && Math.abs(x - HX[b.h]) < .55) { e.st = 'slip'; e.vy = 5.5; e.t = 0; b.laugh = 1.2; if (mode === 'play') SFX.boing(); complain(x, 2.8, o.n + '滑倒'); return }
        e.ph += dt * v * 3.1; if (isCar) { o.wh.forEach(w => w.rotation.z -= dir * dt * v / .4 * dir); o.b.position.y = .03 * Math.sin(T * 30) + (on ? .05 : 0) } else { const s = Math.sin(e.ph) * .62; o.legs[0].rotation.x = s; o.legs[1].rotation.x = -s; o.arms[0].rotation.x = -s * .8; o.arms[1].rotation.x = s * .8; o.b.position.y = 1.02 + Math.abs(Math.cos(e.ph)) * .06; look(o.F, 0, 0, -50, 0, 0, .2) }
        if (x * dir > X0) done(e);
      } else if (e.st === 'fall') { e.vy -= 20 * dt; o.position.y += e.vy * dt; if (isCar) o.rotation.z = mix(o.rotation.z, -.9, dt * 5); else { o.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * 2.6)); o.rotation.z += dt * 1.5; look(o.F, 0, 0, -88, -.4, .05, 1.8) } if (o.position.y < -depth - 1.5) { if (mode === 'play') SFX.splash(); burst(HX[e.h], -depth, 10, '#c0dc78', { v: 3, up: 4, g: 9, s: .4 }); done(e) } }
      else if (e.st === 'slip') { e.t += dt; e.vy -= 18 * dt; o.position.y = Math.max(.35, o.position.y + e.vy * dt); o.position.x += dir * dt * (e.t < .7 ? 2.2 : 0); o.rotation.z = mix(o.rotation.z, dir * 1.45, dt * 9); look(o.F, 0, 0, -88, -.4, .05, 1.8); if (e.t > 1.3) { burst(o.position.x, .8, 8, '#fff', { v: 2.5 }); done(e) } }
    } };
  E.push(e); return e;
}
function plate(h, kg, hold) {
  const o = take('p' + kg); o.position.set(HX[h], 6.4, -.1); const y0 = Math.min(5.2, Hh * Fst - 2.6);
  const e = { h, o, st: 'hang', t: 0, up(dt) {
    e.t += dt; if (e.st === 'hang') { o.position.y = mix(o.position.y, y0, 1 - Math.exp(-dt * 9)); o.b.rotation.z = Math.sin(e.t * 13) * .1; look(o.F, 0, 28, -45, .4); mark(h, cl(e.t / (hold + .34))); if (e.t > hold) { e.st = 'drop'; e.v = 0; e.y1 = o.position.y; e.t = 0 } }
    else if (e.st === 'drop') { const k = e.t / .34; o.position.y = mix(e.y1, 1.05, k * k); o.b.scale.y = 1.12; mark(h, 1); if (k >= 1) { o.b.scale.y = 1; if (covered(h)) { e.st = 'bounce'; e.v = 6; e.d = pick([-1, 1]); const hv = kg === 100; ok(hv ? 'heavy' : 'plate', HX[h], 2.2, '接住'); if (L.at === h) { L.sv = hv ? -15 : -10; if (hv) L.pin = .32 } shake = hv ? .24 : .13; if (mode === 'play') SFX.clang(1.2); burst(HX[h], .2, 12, '#e7edee', { ring: 1, v: 3.4 }); bark('notrain') } else { e.st = 'in'; e.v = -11; complain(HX[h], 2, '水管被砸') } } }
    else if (e.st === 'bounce') { e.v -= 17 * dt; o.position.y += e.v * dt; o.position.x += e.d * 5 * dt; o.position.z += dt * 2.2; o.b.rotation.z -= e.d * 9 * dt; look(o.F, 0, 0, -85, -.4); if (o.position.y < -Hh) done(e) }
    else { e.v -= 14 * dt; o.position.y += e.v * dt; if (o.position.y < -depth - 1) { if (mode === 'play') SFX.splash(); burst(HX[h], -depth, 12, '#c0dc78', { v: 4, up: 5, g: 9, s: .4 }); done(e) } }
  } }; E.push(e); return e;
}
function mark(h, k) { const q = U.halo[h]; q.material.opacity = .35 + .6 * k; q.scale.setScalar(1.7 - .7 * k); q.hot = .1 }
function banana(h, life) {
  const o = take('banana'); o.position.set(HX[h], 7, -1.05); const e = { h, o, kind: 'banana', st: 'in', t: 0, v: -4, laugh: 0,
    slam() { if (e.st !== 'sit') return; e.st = 'fly'; e.v = 10; e.d = h === 0 ? -1 : h === 2 ? 1 : pick([-1, 1]); if (mode === 'play') SFX.squish(); shake = Math.max(shake, .14); burst(HX[h], .8, 9, ['#f7cf45', '#fff2c4'], { v: 4, g: 8 }); ok('banana', HX[h], 2.4, '震飛', 1); line(gai, pick(['grip', 'what']), 1.6); voice('ah') },
    up(dt) {
      e.t += dt; if (e.st === 'in') { e.v -= 22 * dt; o.position.y += e.v * dt; if (o.position.y <= .02) { o.position.y = .02; e.st = 'sit'; e.t = 0; if (mode === 'play') SFX.boing() } }
      else if (e.st === 'sit') { e.laugh -= dt; const w = e.laugh > 0 ? 22 : 5; o.b.scale.y = 1 + Math.sin(T * w) * .05; o.b.rotation.z = Math.sin(T * w * .5) * .08; look(o.F, Math.sin(T * 1.7) * 26, 8, -35, .4, 0, e.laugh > 0 ? 1.6 : .3); if (e.t > life) { e.st = 'quit'; e.t = 0; line(o, 'quit', 2.2) } }
      else if (e.st === 'fly') { e.v -= 20 * dt; o.position.y += e.v * dt; o.position.x += e.d * 6.5 * dt; o.position.z += dt * 2; o.b.rotation.z -= e.d * 13 * dt; look(o.F, 0, 0, -88, -.5, .04, 1.9); if (o.position.y < -Hh) done(e) }
      else { o.position.x += dt * 5 * (h === 0 ? -1 : 1); o.position.y = .02 + Math.abs(Math.sin(e.t * 9)) * .4; look(o.F, 0, 0, -30, -.3, 0, .2); if (Math.abs(o.position.x) > edge + 2) done(e) }
    } }; E.push(e); return e;
}
function ringGirl(h) {
  const o = take('ring'); o.position.set(HX[h], 0, 0); o.scale.setScalar(.01); const e = { h, o, kind: 'ring', st: 'on', t: 0,
    slam() { if (e.st !== 'on') return; shield[h] = 8; burst(HX[h], .6, 16, ['#e0607e', '#d5dbdb', '#fff'], { v: 5, g: 4, s: .4, life: .8 }); if (mode === 'play') SFX.love(); if (bad > 0 && mode === 'play') { bad--; pop(HX[h], 2.6, '客訴撤銷', 'big') } ok('ring', HX[h], 1.8, '密合！', 1); line(boss, 'fit', 3); done(e) },
    up(dt) { e.t += dt; const out = e.t > 5; o.scale.setScalar(mix(o.scale.x, out ? 0 : .9, 1 - Math.exp(-dt * 10))); o.position.y = .12 + Math.sin(T * 4) * .08; o.rotation.y = Math.sin(T * 1.6) * .3; look(o.F, Math.sin(T * 2) * 20, 5, -50, -.15, 0, .4); mark(h, .8); if (out && o.scale.x < .05) done(e) } };
  if (mode === 'play') line(o, 'match', 3.4); E.push(e); return e;
}

/* ================= 排班：只排蓋得完的組合 ================= */
const free = (h, a, b, m, strict) => RES.every(r => (!strict && r.h === h && r.k !== 'slam') || b + (r.h === h ? .28 : m) < r.a || a - (r.h === h ? .28 : m) > r.b) && AVO.every(r => r.h !== h || b < r.a || a > r.b);
const slot = (h, a, b, m, w = .14, strict) => { for (let s = a; s <= b - w; s += .05) if (free(h, s, s + w, m, strict)) return s; return null };
const res = (h, a, b, k = 'hold') => RES.push({ h, a, b, k });
const busy = (h, k) => E.some(e => e.h === h && e.kind && (!k || e.kind === k));
const PLAN = {
  person(m, v = cfg.pv * rnd(.92, 1.1), dir = pick([-1, 1]), lead = .9) { const X = edge + 1.4, w = [0, 1, 2].map(k => { const c = T + lead + (X + dir * HX[k]) / v; return [k, c - .74 / v, c + .74 / v] }); if (!w.every(q => free(q[0], q[1], q[2], m))) return; if (E.some(e => e.dir && e.dir !== dir && !e.isCar && Math.random() < .5)) return; if (E.some(b => b.kind === 'banana' && (b.st === 'sit' || b.st === 'in') && RES.some(r => r.k === 'slam' && r.h === b.h && r.b > w[b.h][1] - .3))) return; w.forEach(q => res(...q)); walker(dir, v, lead, false); if (mode === 'play') SFX.warn(); return 1 },
  car(m) { const v = cfg.cv * rnd(.95, 1.08), dir = pick([-1, 1]), lead = 1.25, X = edge + 1.4, w = [0, 1, 2].map(k => { const c = T + lead + (X + dir * HX[k] - .98) / v; return [k, c - .5 / v, c + .5 / v] }); if (!w.every(q => free(q[0], q[1], q[2], Math.min(m, .3)))) return; w.forEach(q => res(...q)); walker(dir, v, lead, true); if (mode === 'play') SFX.horn(); return 1 },
  smell(m) { const h = Math.random() * 3 | 0, ri = cfg.rise * rnd(.9, 1.15), a = T + ri; if (busy(h)) return; const s = slot(h, a + .12, a + cfg.peek - .1, m); if (s === null) return; res(h, s, s + .14, 'tap'); under(h, 'smell', ri, cfg.peek); return 1 },
  boss(m) { const h = Math.random() * 3 | 0, ri = cfg.rise * 1.1, a = T + ri, b = a + 2.05; if (busy(h) || E.some(e => e.kind === 'boss') || !free(h, a - .05, b, m)) return; res(h, a - .05, b); under(h, 'boss', ri, cfg.peek * 1.1); return 1 },
  ghost(m) { const h = Math.random() * 3 | 0, ri = cfg.rise * 1.3, a = T + ri, b = a + 1.65; if (busy(h) || E.some(e => e.kind === 'ghost') || !free(h, a - .05, b, m)) return; res(h, a - .05, b); under(h, 'ghost', ri, 1.25); if (mode === 'play') voice('out'); return 1 },
  fox() { const h = Math.random() * 3 | 0, ri = cfg.rise * 1.15, a = T + ri; if (busy(h) || E.some(e => e.kind === 'fox') || RES.some(r => r.h === h && r.b > a - .3 && r.a < a + 1.3)) return; AVO.push({ h, a: a - .3, b: a + 1.3 }); under(h, 'fox', ri, .75); return 1 },
  plate(m) { const h = Math.random() * 3 | 0, kg = Math.random() < .5 ? 100 : 20, hold = 1.15, a = T + hold + .34, b = a + (kg === 100 ? .36 : .05); if (E.some(e => e.h === h && e.st === 'hang') || busy(h, 'ring') || !free(h, a - .08, b, m)) return; res(h, a - .08, b); plate(h, kg, hold); return 1 },
  banana(m) { const h = Math.random() * 3 | 0; if (busy(h, 'banana') || busy(h, 'ring') || E.filter(e => e.kind === 'banana').length > 1) return; const v = cfg.pv, dir = pick([-1, 1]), lead = 1.5, c = T + lead + (edge + 1.4 + dir * HX[h]) / v; for (const e of E) if (e.dir && !e.isCar && (e.st === 'go' || e.st === 'wait')) { const t = (HX[h] - e.o.position.x) * e.dir / e.v + (e.st === 'wait' ? e.t : 0); if (t > -.5 && T + t < T + 2.4) return } const s = slot(h, T + 1.1, c - .9, m, .16, 1); if (s === null) return; const n = RES.length; res(h, s, s + .16, 'slam'); if (!PLAN.person(m, v, dir, lead)) { RES.length = n; return } banana(h, c - T + 1.2); if (mode === 'play' && Math.random() < .5) voice('ten'); return 1 },
  ring() { const h = Math.random() * 3 | 0; if (busy(h) || E.some(e => e.kind === 'ring') || shield.some(s => s > 0)) return; ringGirl(h); return 1 },
};
function direct() {
  RES = RES.filter(r => r.b > T - .3); AVO = AVO.filter(r => r.b > T); if (ending) return;
  const k = day === 8 ? 1 - Math.exp(-T / 75) : cl(T / cfg.dur); heat = k; if (day === 8 && mode !== 'title') { const b = DAYS[8]; cfg = { ...b, pv: mix(b.pv, 3, k), cv: mix(b.cv, 7.8, k), rise: mix(b.rise, 1.6, k), peek: mix(b.peek, .72, k), m: mix(b.m, .27, k) } }
  const m = mix(cfg.m + .08, cfg.m - .04, k);
  if (script.length) { if (T >= script[0][1] + .5 && PLAN[script[0][0]](m)) { script.shift(); nextSpawn = T + (script.length ? 1 : 2.6) } return }
  if (T >= cfg.dur) { ending = 1; return } if (T < nextSpawn) return;
  const P = cfg.pool.filter(p => T >= p[2]); if (!P.length) return; for (let i = 0; i < 5; i++) { let w = rnd(P.reduce((a, p) => a + p[1], 0)), t = P[0][0]; for (const p of P) if ((w -= p[1]) <= 0) { t = p[0]; break } if (PLAN[t](m)) { nextSpawn = T + mix(...cfg.gap, k) * rnd(.75, 1.2); return } } nextSpawn = T + .12;
}
// 示範用的自動駕駛（首頁背景與測試）
let slop = 0; // slop：模擬會漏看、會慢半拍的玩家
function pilot() { const r = RES.filter(r => r.b > T && !r.done).sort((a, b) => a.a - b.a)[0]; if (!r || L.mv) return; if (slop) { if (r.late === undefined) { r.late = rnd(-.1, .22) + .1; if (Math.random() < slop) r.done = 1 } if (T < r.a - .4 + r.late) return } if (r.k === 'hold') { if (L.at !== r.h && T >= r.a - .4) go(r.h); else if (L.at === r.h && T > r.b - .02) r.done = 1 } else if (T >= r.a - (L.at === r.h ? .19 : .1)) { r.done = 1; if (L.at !== r.h || r.k === 'slam') go(r.h) } }

/* ================= 每一格 ================= */
function update(dt) {
  T += dt; direct(); if (bot) pilot(); warnT.l = warnT.r = 0;
  if (L.pin > 0) { L.pin -= dt; if (L.pin <= 0 && L.q !== null && !L.mv) { const q = L.q; L.q = null; go(q) } }
  if (L.mv) { L.p += dt / L.dur; if (L.p >= 1) land() }
  for (let i = 0; i < 3; i++) if (shield[i] > 0) shield[i] = Math.max(0, shield[i] - dt);
  for (const e of E) if (!e.dead) e.up(dt); E = E.filter(e => !e.dead);
  if (ending === 1 && !E.some(e => e.dir || e.kind || e.st)) { ending = 2; endT = 0; if (!quiet && mode === 'play') { line(gai, 'working', 1.6, 2); SFX.win() } }
}
function partsUp(dt) {
  for (const s of parts) if (s.visible) { s.life -= dt; if (s.life <= 0) { s.visible = false; continue } s.v[1] -= s.g * dt; s.position.x += s.v[0] * dt; s.position.y += s.v[1] * dt; s.position.z += s.v[2] * dt; const q = s.life / s.max; s.scale.setScalar(s.sz * (1.5 - q * .6)); s.material.opacity = s.op * Math.min(1, q * 1.6) }
}
function visual(dt) {
  clock += dt; const p = L.p, a = HX[L.from], b = HX[L.to], d = Math.sign(L.to - L.from), k = L.mv ? sm(p) : 1; let y = 0, rz = 0;
  if (L.mv) { y = Math.sin(p * PI) * (d ? 1.25 : .8); rz = -d * PI * 2 * k } L.sv += (-L.sq * 420 - L.sv * 22) * dt; L.sq = cl(L.sq + L.sv * dt, -.4, .3); L.kick *= Math.exp(-dt * 10); L.wince -= dt;
  gai.position.set(L.mv ? mix(a, b, k) : HX[L.at], y + Math.max(0, L.sq) * .3 + L.kick * Math.abs(Math.sin(clock * 34)), 0); gai.rotation.z = rz; const s = 1 + L.sq * .55; gai.body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); gai.tie.rotation.x = -.05 + (L.mv ? -.9 * Math.sin(p * PI) : L.sq * 1.6);
  let tx = Math.sin(clock * .7) * 14, ty = 8, near = 9; for (const e of E) if (e.o.visible && e.st !== 'fall' && e.st !== 'fly' && e.st !== 'bounce') { const q = Math.hypot(e.o.position.x - gai.position.x, e.o.position.y - .5); if (q < near && q > .2) { near = q; tx = cl((e.o.position.x - gai.position.x) * 14, -45, 45); ty = cl(-(e.o.position.y - .5) * 9, -30, 34) } }
  const bl = Math.sin(clock * 1.9) > .985; gai.lx = mix(gai.lx || 0, tx, 1 - Math.exp(-dt * 12)); gai.ly = mix(gai.ly || 0, ty, 1 - Math.exp(-dt * 12)); look(gai.F, gai.lx, gai.ly, L.wince > 0 || bl ? 62 : L.mv ? -60 : -22, L.wince > 0 ? .3 : -.06, L.mv ? .12 : L.wince > 0 ? -.1 : 0);
  boss.mad = Math.max(0, (boss.mad || 0) - dt); boss.scale.set(.82, .82 * (1 + Math.sin(clock * 3) * .015), .82); boss.rotation.z = boss.mad > 0 ? Math.sin(clock * 40) * .06 : 0; look(boss.F, cl((gai.position.x + 1.75) * 9, -30, 30), 22, boss.mad > 0 ? -85 : -35, boss.mad > 0 ? .5 : -.05, 0, boss.mad > 0 ? 1.4 : .1);
  seals.forEach((s, i) => { s.visible = shield[i] > 0 && !(L.at === i && !L.mv); if (s.visible) { look(s.F, Math.sin(clock * 2) * 20, 0, -50, -.1, 0, .5); s.scale.setScalar(shield[i] < 1.6 ? .97 + .05 * Math.sin(clock * 26) : 1) } });
  U.halo.forEach((h, i) => { h.hot = (h.hot || 0) - dt; if (h.hot <= 0) h.material.opacity = Math.max(0, h.material.opacity - dt * 4) });
  partsUp(dt);
  U.waters.forEach((w, i) => w.position.y = -depth + Math.sin(clock * 2 + i * 2) * .06); petals.up(calm ? 3 : clock, theme.snow); camera(dt); moveBub(dt);
  for (const k of ['l', 'r']) { const w = $('w' + k), v = mode === 'play' ? warnT[k] : 0; w.classList.toggle('on', !!v); w.classList.toggle('car', v === 2); if (v) { w.textContent = k === 'l' ? (v === 2 ? '車 →' : '行人 →') : (v === 2 ? '← 車' : '← 行人'); w.style.top = proj(0, 1.5)[1] + 'px' } }
}
let prev = 0, clkS = '';
function frame(now) {
  requestAnimationFrame(frame); const raw = Math.max(0, (now - prev) / 1000 || 0), dt = Math.min(.05, raw); /* 時間戳可能比 prev 早，不能讓時間倒流 */ prev = now; if (document.hidden) return; watch(raw);
  if (mode === 'mini') { const d = paused ? 0 : dt; if (d && mini.on) mini.update(d); mini.view(d); partsUp(d); moveBub(d); shake = Math.max(0, shake - d * 1.4); ren.render(mini.sc, mini.cam); return }
  if (!paused && (mode === 'play' || mode === 'title')) { if (freeze > 0) freeze -= dt; else { let q = dt * (ending === 3 ? .35 : 1); update(q) } if (ending >= 2) { endT += dt; if (endT > (ending === 3 ? 1.5 : 2.1) && mode === 'play') finish() } if (mode === 'title' && T > 60) reset(8) }
  visual(paused ? 0 : dt); hint(); if (mode === 'play') tickClock(); ren.render(sc, cam);
}
function tickClock() { const m = day === 8 ? 18 * 60 + T * 4 : 9 * 60 + 540 * cl(T / cfg.dur), s = String((m / 60 | 0) % 24).padStart(2, '0') + ':' + String(m / 10 % 6 | 0) + '0'; if (s !== clkS) { clkS = s; $('clk').textContent = s; if (day < 8) $('bar').firstChild.style.transform = `scaleX(${cl(T / cfg.dur)})` } }
function hud() { if (quiet || mode !== 'play') return; $('sc').textContent = score.toLocaleString(); const c = $('cb'); c.hidden = combo < 3; c.textContent = `連蓋 ${combo}` + (mult() > 1 ? `　×${mult()}` : ''); if (combo >= 3) c.animate?.([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 140 }); [...$('slips').children].forEach((s, i) => s.classList.toggle('on', i < bad)) }
// 新手提示：第一天前幾秒指出該去哪個洞
let hn = null; function hint() { const r = mode === 'play' && !paused && day < 8 && T < (day === 1 ? 14 : 6) && RES.filter(r => r.b > T).sort((a, b) => a.a - b.a)[0], h = r && r.a - T < 1.9 && (L.at !== r.h || (r.k === 'slam' && T > r.a - 1)) && !L.mv ? r.h : -1; if (h < 0) { if (hn) { hn.remove(); hn = null } return } if (!hn) { hn = document.createElement('div'); hn.id = 'hint'; hn.append(document.createElement('b')); fx.append(hn) } hn.firstChild.textContent = '點這裡'; const [x, y] = proj(HX[h], -.2, 1); hn.style.transform = `translate(${x}px,${y}px)`; mark(h, .9) }

/* ================= 流程 ================= */
function reset(d) { E.forEach(e => e.dead || drop(e.o)); E = []; RES = []; AVO = []; T = 0; day = d; cfg = DAYS[d]; score = combo = maxC = bad = ending = endT = heat = freeze = 0; tally = {}; hits = []; lastBark = -9; script = cfg.first.slice(); nextSpawn = 0; shield.fill(0); Object.assign(L, { at: 1, to: 1, from: 1, p: 1, mv: false, q: null, pin: 0, sq: 0, sv: 0, kick: 0, wince: 0 }); fx.textContent = ''; bub = hn = null; clkS = ''; paused = false }
const show = id => { for (const p of ['title', 'pick', 'brief', 'pause', 'result']) $(p).hidden = p !== id; $('hud').hidden = !(id === null || id === 'pause') };
const STAR = '<svg viewBox="0 0 24 24" class="CLS"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>', stars = n => [0, 1, 2].map(i => STAR.replace('CLS', i < n ? 'y' : '')).join('');
const openTo = () => { let d = 1; while (d < 7 && save.star[d]) d++; return d };
// 首頁：選遊戲。背景是蓋哥自己在守洞
const HUB = [
  { id: 'hole', p: 'gai', t: '蓋哥守洞口', d: '三個洞，只有一塊蓋子', rec: () => { const n = [1, 2, 3, 4, 5, 6, 7].reduce((a, d) => a + (save.star[d] || 0), 0); return n && `★ ${n}／21` }, go: () => pick2('hole') },
  { id: 'shot', p: 'boss', t: '蓋哥大彈射', d: '往後拉，撞飛整巷妖怪', rec: () => { const n = Object.values(save.shot || {}).reduce((a, b) => a + b, 0); return n ? `★ ${n}／30` : save.best.shot && `撞飛 ${save.best.shot} 隻` }, go: () => pick2('shot') },
  { id: 'run', p: 'banana', t: '蓋哥街頭跑酷', d: '跳過香蕉皮，看滾多遠', rec: () => save.best.run && `最遠 ${save.best.run.toLocaleString()} 公尺`, go: () => open('run') },
  { id: 'stack', p: 'p100', t: '健身房疊槓片', d: '抓準時機，看能疊多高', rec: () => save.best.stack && `最高 ${save.best.stack} 層`, go: () => open('stack') },
];
function home() {
  if (mini) { mini.on = false; mini.exit && mini.exit(); mini = null } vcam = cam; sc.add(PG); parts.forEach(q => q.visible = false);
  reset(8); mode = 'title'; bot = true; script = []; cfg = { ...DAYS[8], pool: [['smell', 1.3, 0], ['person', .8, 0], ['banana', .3, 6], ['plate', .4, 5], ['ring', .1, 15], ['boss', .2, 18]], gap: [1.5, 1.3] }; paint(save.star[7] ? 8 : openTo()); gai.wear(1); show('title');
  $('games').innerHTML = HUB.map(g => `<button data-g="${g.id}"><img alt="" src="${face(g.p)}"><b>${g.t}</b><span>${g.d}</span><em>${g.rec() || '還沒玩過'}</em></button>`).join('');
}
const DN = ['面試', '臭味', '健身房', '相親', '香蕉皮', '女鬼', '狐狸'];
let picked = 'hole', START;
function pick2(id) {
  picked = id; show('pick'); const cell = (n, cls, off, lab, txt, st, al) => `<button data-d="${n}" ${off ? 'disabled' : ''} class="${cls}" aria-label="${al}"><i>${lab}</i>${txt}<span class="st">${st}</span></button>`;
  if (id === 'hole') { const o = openTo(); $('pt').textContent = '蓋哥守洞口'; $('pp').textContent = '點哪個洞，蓋哥就跳過去蓋住。'; $('start').textContent = save.star[7] ? '再上一天班' : o === 1 ? '開始上班' : `上班第 ${o} 天：${DAYS[o].t}`; START = () => brief(save.star[7] ? 7 : openTo());
    $('days').className = 'g8'; $('days').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(d => cell(d, d === o && !save.star[7] ? 'now' : '', d < 8 && d > o, d < 8 ? d : '加', d < 8 ? DN[d - 1] : '加班', d < 8 ? stars(save.star[d] || 0) : save.best[8] ? save.best[8].toLocaleString() : '', d < 8 ? '第 ' + d + ' 天 ' + DAYS[d].t : '加班模式')).join('') }
  else { const { LV: L, END } = KIT.games.shot, S = save.shot || {}; let o = 1; while (o < L.length && S[o]) o++; const all = S[L.length], b = save.best.shot; $('pt').textContent = '蓋哥大彈射'; $('pp').textContent = '往後拉、放手，把妖怪撞飛。'; $('start').textContent = all ? '挑戰加班模式' : o === 1 ? '開始彈射' : `第 ${o} 關：${L[o - 1].t}`; START = () => open('shot', all ? END : o); stage('shot', all ? END : o); mini.idle(); /* 選關時背景就是這款自己的巷子 */
    $('days').className = 'g6'; $('days').innerHTML = L.map((l, i) => cell(i + 1, i + 1 === o && !all ? 'now' : '', i + 1 > o, i + 1, l.s, stars(S[i + 1] || 0), '第 ' + (i + 1) + ' 關 ' + l.t)).join('') + cell(END, '', false, '加', '加班', b ? b + ' 隻' : '', '加班模式') }
}
let BGO, R1, R2;
const dlgHtml = L => L.map(([p, n, k]) => `<div><img alt="${n}" src="${face(p)}"><p><small>${n}</small>${VOICE_T[k] || k}</p></div>`).join('');
// 切到某款小遊戲的場景，還沒開始玩
const slipText = (s = '客訴') => [...$('slips').children].forEach(e => { e.innerHTML = s[0] + '<br>' + s[1]; e.classList.remove('on') });
function stage(id, arg) {
  wake(); reset(8); bot = false; if (mini && mini !== KIT.games[id] && mini.exit) mini.exit(); mini = KIT.games[id]; mode = 'mini'; mini.on = false; mini.arg = arg; vcam = mini.cam; mini.sc.add(PG); parts.forEach(q => q.visible = false); $('slips').hidden = $('bar').hidden = true; slipText(mini.slip); $('cb').hidden = true; $('sc').textContent = $('clk').textContent = ''; shake = 0;
  mini.reset(arg); mini.layout();
}
// 打開一款小遊戲：先出說明，按下按鈕才開始
function open(id, arg) {
  stage(id, arg); const b = mini.brief(arg); show('brief'); $('bt').innerHTML = `<small>${b.small}</small>${b.t}`; $('bd').innerHTML = dlgHtml(b.dlg); $('br').textContent = b.rule; $('bgo').textContent = b.go; $('bgo').focus({ preventScroll: true }); BGO = () => { mini.on = true; paused = false; prev = performance.now(); show(null); SFX.tick(); mini.start && mini.start() }; const m = mini; setTimeout(() => mode === 'mini' && mini === m && !mini.on && voice(b.dlg[0][2], 1), 250);
}
// 結算畫面，四款遊戲共用
function result(o) {
  if (mini) mini.on = false; if (bub) { bub.e.remove(); bub = null } fx.querySelectorAll('.tip').forEach(e => e.remove()); show('result'); $('rt').textContent = o.t; $('big').hidden = o.stars === undefined; $('big').innerHTML = stars(o.stars || 0); $('pts').textContent = o.pts; const u = document.createElement('small'); u.textContent = o.unit || ''; $('pts').append(u); $('best').textContent = o.best || '';
  $('tal').innerHTML = o.tal.map(q => `<span>${q[0]} <b>${q[1]}</b></span>`).join(''); $('r1').textContent = o.r1[0]; R1 = o.r1[1]; $('r2').hidden = !o.r2; if (o.r2) { $('r2').textContent = o.r2[0]; R2 = o.r2[1] } $('r1').focus({ preventScroll: true });
}
function brief(d) {
  wake(); if (mini) { mini.on = false; mini = null } vcam = cam; sc.add(PG); mode = 'brief'; BGO = play; $('bgo').textContent = '上工'; $('slips').hidden = $('bar').hidden = false; $('sc').className = ''; slipText(); reset(d); bot = false; paint(d); show('brief'); const c = DAYS[d]; $('bt').innerHTML = `<small>${d < 8 ? '試用期第 ' + d + ' 天' : '沒有下班時間'}</small>${c.t}`;
  $('bd').innerHTML = dlgHtml(c.dlg); $('br').textContent = c.rule; $('bgo').focus({ preventScroll: true }); setTimeout(() => mode === 'brief' && voice(c.dlg[0][2], 1), 250);
}
function play() { mode = 'play'; prev = performance.now(); show(null); hud(); SFX.tick() }
function finish() {
  mode = 'result'; const win = ending === 2, s = win ? 3 - bad : 0, old = save.best[day] || 0, nb = score > old; if (nb) save.best[day] = score; if (win && day < 8) save.star[day] = Math.max(save.star[day] || 0, s); keep(); if (bub) { bub.e.remove(); bub = null }
  const t = tally, again = () => { reset(day); play() }, w = [['護送過洞', (t.person || 0)], ['被車壓', t.car || 0], ['密合', t.seal || 0], ['擋下臭氣', t.bonk || 0], ['接住槓片', (t.plate || 0) + (t.heavy || 0)], ['震飛香蕉', t.banana || 0], ['送走女鬼', t.ghost || 0], ['狐狸出門', t.fox || 0]].filter(q => q[1]);
  result({ t: day === 8 ? (score >= 6000 ? '蓋世英雄' : score >= 3000 ? '資深蓋' : score >= 1200 ? '正職蓋' : '實習蓋') : win ? (day === 7 ? '正式錄取！' : ['', '勉強下班', '順利下班', '完美下班'][s]) : '試用期沒過', stars: day === 8 ? undefined : s, pts: score.toLocaleString(), best: nb && old ? '新紀錄！' : nb || !old ? '' : '最高 ' + old.toLocaleString(), tal: [...w, ['最長連蓋', maxC]],
    r1: win && day < 8 ? [day < 7 ? `明天：${DAYS[day + 1].t}` : '加班模式', () => brief(day + 1)] : ['再來一次', again], r2: win && day < 8 ? ['再來一次', again] : null }); win ? setTimeout(() => voice('brand', 1), 500) : (SFX.lose(), setTimeout(() => voice('night', 1), 800));
}
// 角色大頭照：用同一個 3D 引擎拍
const shots = {}; function face(k) { if (shots[k]) return shots[k]; const s = new V.Scene(), o = k === 'gai' ? ART.makeGai() : k === 'cone' ? ART.cone() : k === 'p100' ? ART.plate(100) : MK[k](); s.environment = sc.environment; s.add(o, new V.HemisphereLight(C('#ffffff'), C('#b7bdbe'), .5), (() => { const l = new V.DirectionalLight(C('#fff6ea'), .85); l.position.set(-3, 5, 6); return l })()); const [y, h] = { gai: [.3, 3.1], cone: [1.45, 2.9], boss: [0, 2.7], p100: [0, 2.4], ring: [2.1, 2], banana: [.85, 2.2], ghost: [-.15, 2.1], fox: [.05, 2] }[k]; if (k === 'gai') { o.wear(1); look(o.F, 0, 4, -20, -.06) } else look(o.F, -8, 4, -48, k === 'ring' ? -.1 : .3, 0, .5); const c = new V.PerspectiveCamera(20, 1, .1, 60), d = h / 2 / Math.tan(10 * PI / 180); c.position.set(0, y + d * (k === 'gai' ? .3 : .08), d); c.lookAt(0, y, 0); const sz = new V.Vector2(), pr = ren.getPixelRatio(); ren.getSize(sz); ren.setPixelRatio(1); ren.setSize(200, 200, false); ren.setClearColor(0, 0); ren.render(s, c); const q = document.createElement('canvas'); q.width = q.height = 200; q.getContext('2d').drawImage(ren.domElement, 0, 0); ren.setPixelRatio(pr); ren.setSize(sz.x, sz.y, false); return shots[k] = q.toDataURL() }

/* ================= 操作 ================= */
const aim = x => { let b = 0; HX.forEach((h, i) => { if (Math.abs(proj(h, 0)[0] - x) < Math.abs(proj(HX[b], 0)[0] - x)) b = i }); return b };
$('stage').addEventListener('pointerdown', e => { e.preventDefault(); wake(); if (mode === 'play') go(aim(e.clientX)); else if (mode === 'mini' && mini.on && !paused && mini.down) mini.down(e.clientX, e.clientY, e) });
for (const [k, f] of [['pointermove', 'move'], ['pointerup', 'up'], ['pointercancel', 'up']]) addEventListener(k, e => { if (mode === 'mini' && mini.on && !paused && mini[f]) mini[f](e.clientX, e.clientY, e) });
const pauseIt = v => { if (!((mode === 'play' && ending <= 1) || (mode === 'mini' && mini.on && !mini.over))) return; paused = v; show(v ? 'pause' : null); if (v) $('p1').focus({ preventScroll: true }) };
addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') return pauseIt(!paused); if (mode === 'mini' && mini.on && !paused && mini.key && !e.target.closest('button')) { if (mini.key(e.key, true, e.repeat)) { e.preventDefault(); wake() } return } if (mode !== 'play' || paused || e.repeat) return; const c = L.q !== null ? L.q : L.mv ? L.to : L.at, k = { 1: 0, 2: 1, 3: 2, a: 0, s: 1, d: 2, ArrowLeft: Math.max(0, c - 1), ArrowRight: Math.min(2, c + 1), ' ': L.at, ArrowDown: L.at }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k === undefined) return; e.preventDefault(); wake(); go(k);
});
addEventListener('keyup', e => { if (mode === 'mini' && mini.on && mini.key) mini.key(e.key, false) });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseIt(true); ac && ac.state === 'running' && ac.suspend() } else ac && wake() }); addEventListener('blur', () => pauseIt(true));
$('games').onclick = e => { const b = e.target.closest('button'); if (b) { wake(); HUB.find(g => g.id === b.dataset.g).go() } }; $('start').onclick = () => START(); $('days').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) picked === 'hole' ? brief(+b.dataset.d) : open(picked, +b.dataset.d) }; $('pb').onclick = home; $('bgo').onclick = () => BGO();
$('pau').onclick = () => pauseIt(true); $('p1').onclick = () => { pauseIt(false); prev = performance.now() }; $('p2').onclick = () => mode === 'mini' ? again() : (reset(day), play()); $('p3').onclick = $('r3').onclick = home; $('r1').onclick = () => R1(); $('r2').onclick = () => R2();
function again() { const m = mini; m.reset(m.arg); m.layout(); BGO() } // 小遊戲重來，跳過說明
const mute = () => { $('snd').classList.toggle('off', save.mute); $('snd').setAttribute('aria-pressed', !save.mute); if (out) out.gain.value = save.mute ? 0 : 1 }; $('snd').onclick = () => { wake(); save.mute = !save.mute; keep(); mute() }; mute();

/* ================= 給其他小遊戲用的工具 ================= */
// 天色：在兩個時段之間漸變
function painter(S, o) {
  const t = ART.tex(16, 512, () => {}), g = t.image.getContext('2d'), a = new V.Color(), b = new V.Color(); let last = ''; S.background = t;
  return (x, y = x, k = 0) => { const id = x + '-' + y + '-' + k.toFixed(2); if (id === last) return; last = id; const A = ART.THEME[x], B = ART.THEME[y], m = (p, q) => a.set(p).lerp(b.set(q), k), n = (p = 0, q = 0) => mix(p, q, k); const l = g.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, m(A.top, B.top).getStyle()); l.addColorStop(.5, m(A.bot, B.bot).getStyle()); g.fillStyle = l; g.fillRect(0, 0, 16, 512); t.needsUpdate = true;
    o.key.color.copy(m(A.key, B.key)).convertSRGBToLinear(); o.key.intensity = n(A.ki, B.ki) * .92; o.hemi.color.copy(m(A.sky, B.sky)).convertSRGBToLinear(); o.hemi.groundColor.copy(m(A.gnd, B.gnd)).convertSRGBToLinear(); o.hemi.intensity = n(A.hi, B.hi) * .5;
    if (o.sun) o.sun.material.color.copy(m(A.sun, B.sun)).convertSRGBToLinear(); if (o.far) o.far.forEach((q, i) => q.color.copy(m(A.far[1 - i], B.far[1 - i])).convertSRGBToLinear()); if (o.on) o.on(k < .5 ? A : B, k) };
}
function lights(S, box = 14) { const h = new V.HemisphereLight(0xffffff, 0xffffff, .5), k = new V.DirectionalLight(0xffffff, .92), f = new V.DirectionalLight(C('#f2f9f9'), .16); f.position.set(3, -2, 12); k.position.set(-6, 13, 11); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -box, right: box, top: box * .7, bottom: -box * .7, near: 2, far: 50 }); k.shadow.bias = -.0006; k.shadow.normalBias = .03; S.add(h, k, k.target, f); S.environment = sc.environment; return { hemi: h, key: k } }
const KIT = window.KIT = { games: {}, $,
  // 第一次點進去才建立場景，首頁開得比較快
  lazy(id, make) { Object.defineProperty(KIT.games, id, { configurable: true, enumerable: false, get() { const g = make(); Object.defineProperty(KIT.games, id, { value: g, enumerable: true, writable: true }); return g } }) },
  cl, mix, sm, rnd, pick, calm, save, keep, SFX, tone, hiss, voice, VOICE_T, ren, sc, st, U, gai, boss, burst, pop, say, line, proj, painter, lights, result, open, home, wake, pick2, petals,
  get asp() { return innerWidth / innerHeight }, get shake() { return calm ? 0 : shake }, set shake(v) { shake = v }, set heat(v) { heat = v }, get quiet() { return quiet }, set quiet(v) { quiet = v }, flash() { quiet || $('flash').animate?.([{ opacity: .4 }, { opacity: 0 }], { duration: 380 }) },
  hud(o) { if (quiet) return; if ('sc' in o) { $('sc').textContent = o.sc; $('sc').classList.toggle('long', o.sc.length > 4) } if ('cb' in o) { $('cb').hidden = !o.cb; $('cb').textContent = o.cb || '' } if ('clk' in o) $('clk').textContent = o.clk; if ('slips' in o) { $('slips').hidden = o.slips === null; [...$('slips').children].forEach((q, i) => q.classList.toggle('on', i < o.slips)) } if ('bar' in o) { $('bar').hidden = o.bar === null; $('bar').firstChild.style.transform = `scaleX(${o.bar || 0})` } } };

/* ================= 開機 ================= */
window.GAME = { ren, sc, cam, key, // 測試用：不畫圖直接快轉
  sim(d, sec = 90, useBot = true, sl = 0) { slop = sl; const m = mode, b = bot; quiet = true; mode = 'play'; reset(d); bot = useBot; let n = 0; while (T < sec && ending < 2) { update(1 / 60); n++; if (L.kick) L.kick = 0; freeze = 0 } const r = { day: d, sec: +T.toFixed(1), score, bad: hits.length, maxC, tally: { ...tally }, hits: hits.slice(0, 6) }; quiet = false; slop = 0; mode = m; bot = b; reset(d); return r },
  play(d) { brief(d); play() }, skip(t) { while (T < t) update(1 / 60) }, auto(v) { bot = v }, info: () => ({ mode, day, T, score, bad, combo, at: L.at, ending, n: E.length, paused, hits, depth, edge, qual, calls: ren.info.render.calls, tris: ren.info.render.triangles }), home, layout, reset, open, pick: pick2, get mini() { return mini }, unlock() { for (let i = 1; i < 8; i++) save.star[i] = 3; save.shot = {}; for (let i = 1; i <= 10; i++) save.shot[i] = 3; home() },
};
const F = document.fonts ? Promise.race([Promise.all([document.fonts.load('900 58px "Noto Sans TC"', '王發機械健身房婚友社水果行豆漿店面試中心冰果室客棧防臭式污水蓋正下KG0123456789'), document.fonts.load('900 58px "Noto Serif TC"', '蓋世英雄王發鑄鐵')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
F.then(() => document.readyState === 'loading' && new Promise(q => addEventListener('DOMContentLoaded', q))).then(() => { layout(); home(); camera(1); requestAnimationFrame(frame); $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 450) });
}
}
