import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #305 ザ・スーパーマリオブラザーズ・ムービー（アニメ映画・アメリカ／日本・2023年4月28日公開・93分。Prime Video・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/super-mario-bros-the-movie（定額：Amazon Prime Video・U-NEXT）と Filmarks の配信欄で2026/12/28確認。
//   Filmarks 3.8・レビュー165,157件 filmarks.com/movies/99300）
// 確かめた事実（2026/12/28）：
//   ・eiga.com/movie/98124：任天堂のゲームをイルミネーションと任天堂が共同でアニメーション映画化。ニューヨークで配管工を営む双子の兄弟が、謎の土管を通じて魔法に満ちた世界に迷い込む。はなればなれになった兄弟が、絆の力で世界の危機に立ち向かう。日本公開2023年4月28日
//   ・ja.wikipedia.org（出典 興行通信社 歴代ランキング）：日本の興行収入140.2億円。お姫さまと出会い、弟を救う旅に出る
// 構成：1 謎の入口・はなればなれ → 2 双子の兄弟・弟をさがす → 3 魔法の世界・迫る危機 → 4 お姫さま・兄弟の絆 → 5 2023年・140億円・原作は日本のゲーム → 6 決め手：配管工と土管・赤と緑の帽子
// 結末は言わない。人物名は出さない。キャラクターの服・ひげの顔・キノコ・ブロック・星・ロゴは使わない（帽子は無地）
const S = quizStage({ bg: '#3a4660', floor: '#4a5468', fogNear: 30, fogFar: 120 });
const qs = S.scene;
// ---- 小道具の部品（場面ごとに Group を分けて、出番の場面だけ見せる） ----
const SETS = []; let G = null;
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function set(build) { G = new THREE.Group(); G.visible = false; qs.add(G); SETS.push(G); const o = build() || {}; o.g = G; return o; }
function add(m, x = 0, y = 0, z = 0, ry = 0, par = G) { m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; }
const M = (c) => (typeof c === 'string' ? mat(c) : c);
const bx = (w, h, d, c, x, y, z, ry = 0, par = G) => add(box(w, h, d, M(c)), x, y, z, ry, par);
const cyl = (a, b, h, c, x, y, z, par = G, seg = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, seg), M(c)); m.castShadow = true; return add(m, x, y, z, 0, par); };
const sph = (r, c, x, y, z, par = G) => add(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), M(c)), x, y, z, 0, par);
const grp = (x = 0, y = 0, z = 0, ry = 0, par = G) => add(new THREE.Group(), x, y, z, ry, par);
const lamp = (c, i, d, x, y, z) => add(new THREE.PointLight(c, i, d), x, y, z);
const who = (o, x, z, ry = 0) => add(makePerson(o), x, 0, z, ry);
const sit = (p, y = -0.3) => { p.userData.legs.forEach(l => { l.rotation.x = -1.5; }); p.position.y = y; return p; };
const arms = (p, a, b = a) => { p.userData.arms[0].rotation.x = a; p.userData.arms[1].rotation.x = b; };
function room(w, d, wall, floor, zb) { bx(w, 0.04, d, floor, 0, 0.03, zb + d / 2); bx(w, 6, 0.2, wall, 0, 3, zb); for (const s of [-1, 1]) bx(0.2, 6, d, wall, s * w / 2, 3, zb + d / 2); }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
const POPS = [];
function mark(text, bg, opt = {}) { const s = tag(text, { size: 100, w: 140, h: 140, bg, sx: 0.5, ...opt }); qs.add(s); POPS.push(s); return s; }
function cap(text, i) { const s = tag(text, { size: Math.min(56, Math.floor(860 / text.length)), w: 960, bg: i % 2 ? '#e24050' : '#14161c', sx: 2.05 }); qs.add(s); POPS.push(s); return s; }
function open(o, z = -3) { S.reset(); S.floor.visible = true; SETS.forEach(g => { g.visible = false; }); POPS.forEach(p => { p.visible = false; }); o.g.visible = true; S.aim(0, z); lift(0); }
function air(c, h = 1.15, k = 1.3) { qs.background.set(c); qs.fog.color.set(c); S.hemi.intensity = h * 1.35; S.key.intensity = k * 1.25; }
function pan(c, d, p, q, tg, fov = 58) { const v = ease(clamp(c / d)); look(lerp(p[0], q[0], v), lerp(p[1], q[1], v), lerp(p[2], q[2], v), tg[0], tg[1], tg[2], fov); }
const T = (text, bg, color = '#ffffff', k = 1, size = 92) => mark(text, bg, { w: Math.round(size * [...text].reduce((a, c) => a + (c.charCodeAt(0) < 256 ? 0.62 : 1), 0) + 70), h: size + 56, size, color, sx: k * (size * [...text].reduce((a, c) => a + (c.charCodeAt(0) < 256 ? 0.62 : 1), 0) + 70) / 420 });
const cone = (r, h, c, x, y, z, seg = 12, par = G) => add(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), M(c)), x, y, z, 0, par);
const ring = (r, w, c, x, y, z, par = G) => add(new THREE.Mesh(new THREE.TorusGeometry(r, w, 10, 48), M(c)), x, y, z, 0, par);
const heart = (s, c, x, y, z, par = G) => { const h = new THREE.Shape(); h.moveTo(0, -0.9); h.bezierCurveTo(-1.5, 0.2, -0.9, 1.1, 0, 0.45); h.bezierCurveTo(0.9, 1.1, 1.5, 0.2, 0, -0.9); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(h, { depth: 0.25, bevelEnabled: false }), M(c)); m.scale.setScalar(s); return add(m, x, y, z, 0, par); };
const MAN = (shirt, o = {}) => ({ skin: '#eac4a2', hair: '#2a2220', shirt, pants: '#2c3040', ...o });
const LADY = (shirt, o = {}) => ({ skin: '#f8dcc8', hair: '#3a241c', shirt, pants: '#3a3448', long: true, skirt: true, ...o });
const DARK = { skin: '#0e0e12', hair: '#0e0e12', shirt: '#0e0e12', pants: '#0e0e12' };
const shade = (p) => { p.userData.head.children.slice(1, 5).forEach(m => { m.visible = false; }); return p; };
const nod = (p, x = 0, y = 0) => { p.userData.head.rotation.x = x; p.userData.head.rotation.y = y; };
const stars = (n, y0, y1, z, w = 14) => { for (let i = 0; i < n; i++) bx(0.05, 0.05, 0.02, gl('#fff6d8'), -w / 2 + (i * 0.6180339 % 1) * w, y0 + (i * 0.7548776 % 1) * (y1 - y0), z); };
function city(z, hs, cols, lit = '#ffe8a8', w = 0.95) { const n = hs.length; hs.forEach((h, i) => { const x = (i - (n - 1) / 2) * (w + 0.1), zz = z - (i % 3) * 0.8; bx(w, h, 0.9, cols[i % cols.length], x, h / 2, zz); for (let r = 0; r < Math.floor(h / 0.5) - 1; r++) for (let k = 0; k < 3; k++) if ((r * 3 + k * 2 + i) % 4) bx(0.14, 0.2, 0.03, gl(lit), x - 0.27 + k * 0.27, 0.6 + r * 0.5, zz + 0.47); }); }
function car(c, x, z, ry = 0, par = G) { const g = grp(x, 0, z, ry, par); bx(0.96, 0.3, 2.1, c, 0, 0.42, 0, 0, g); bx(0.8, 0.3, 1.0, '#1c222c', 0, 0.71, -0.15, 0, g); bx(0.74, 0.05, 0.9, c, 0, 0.885, -0.15, 0, g); g.userData.w = []; for (const s of [-1, 1]) { for (const k of [-0.65, 0.65]) { const w = grp(s * 0.46, 0.24, k, 0, g); const t = cyl(0.24, 0.24, 0.16, '#14161a', 0, 0, 0, w, 18); t.rotation.z = Math.PI / 2; bx(0.18, 0.28, 0.06, '#b8bec8', 0, 0, 0, 0, w); g.userData.w.push(w); } bx(0.2, 0.1, 0.04, gl('#fff6d0'), s * 0.33, 0.46, 1.07, 0, g); bx(0.2, 0.08, 0.04, gl('#ff3030'), s * 0.33, 0.48, -1.07, 0, g); } return g; }
const roll = (g, a) => g.userData.w.forEach(w => { w.rotation.x = a; });
function paper(x, y, z, w, h, n, par = G) { const g = grp(x, y, z, 0, par); bx(w, h, 0.03, '#f8f4e8', 0, 0, 0, 0, g); g.userData.l = []; for (let i = 0; i < n; i++) g.userData.l.push(bx(w * 0.56, h * 0.035, 0.02, '#5a6070', w * 0.1, h * 0.36 - i * h * 0.74 / Math.max(1, n - 1), 0.03, 0, g)); return g; }
function table(x, z, w, d, c, y = 0.76) { bx(w, 0.08, d, c, x, y, z); for (const s of [-1, 1]) for (const k of [-1, 1]) bx(0.08, y - 0.04, 0.08, '#3a3430', x + s * (w / 2 - 0.08), (y - 0.04) / 2, z + k * (d / 2 - 0.08)); }
function clockFace(r, x, y, z, par = G) { const g = grp(x, y, z, 0, par); const f = cyl(r, r, 0.08, '#f8f4e8', 0, 0, 0, g, 36); f.rotation.x = Math.PI / 2; ring(r, r * 0.09, '#e6b450', 0, 0, 0.04, g); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; bx(r * 0.05, r * 0.14, 0.02, '#2c3040', Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0.06, 0, g).rotation.z = -a; } const H = grp(0, 0, 0.08, 0, g), N = grp(0, 0, 0.1, 0, g); bx(r * 0.09, r * 0.5, 0.02, '#1c1e26', 0, r * 0.22, 0, 0, H); bx(r * 0.06, r * 0.74, 0.02, '#e0242e', 0, r * 0.34, 0, 0, N); g.userData.set = (a) => { N.rotation.z = -a; H.rotation.z = -a / 12; }; return g; }
function laptop(x, z, r = 0, par = G) { const l = grp(x, 0.81, z, r, par); bx(0.56, 0.03, 0.36, '#b8bec8', 0, 0, 0, 0, l); const s = bx(0.56, 0.38, 0.03, '#b8bec8', 0, 0.19, 0.2, 0, l); s.rotation.x = 0.2; return l; }
const RED = '#e0242e', GOLD = '#e6b450', INK = '#14161c', PAPER = '#f4f0e6', BLUE = '#3a78d0';
// パンの基本形（ほとんどの場面で同じ動き）
const P0 = (c, d, tx = 0, ty = 1.4, tz = -3.2) => pan(c, d, [tx + 0.45, 1.85, 1.0], [tx, 1.8, 0.4], [tx, ty, tz]);

const note = (c, x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); sph(0.09, c, 0, 0, 0, g).scale.set(1.2, 0.9, 0.7); bx(0.03, 0.36, 0.03, c, 0.09, 0.18, 0, 0, g); bx(0.14, 0.05, 0.03, c, 0.15, 0.34, 0, 0, g); g.scale.setScalar(s); return g; };
const disc = (r, c, x, y, z, par = G) => add(new THREE.Mesh(new THREE.CircleGeometry(r, 44), M(c)), x, y, z, 0, par);
const at = (s, x, y, z, k) => { s.position.set(x, y, z); s.userData.pop(k); };
const armchair = (x, z, ry, c) => { const g = grp(x, 0, z, ry); bx(0.8, 0.3, 0.7, c, 0, 0.4, 0, 0, g); bx(0.8, 1.0, 0.18, c, 0, 0.9, -0.34, 0, g); for (const s of [-1, 1]) bx(0.14, 0.5, 0.7, c, s * 0.42, 0.55, 0, 0, g); return g; };
const rise = (p, c, x, y, z, w, h, sc = 1) => p.forEach((m, i) => { const u = (c * 0.3 + i / p.length) % 1; m.position.set(x + ((i * 0.6180339) % 1 - 0.5) * w * (0.5 + u) + Math.sin(c * 2 + i) * 0.04, y + u * h, z); m.scale.setScalar((m.geometry && m.geometry.type === 'ExtrudeGeometry' ? 0.09 : 1) * sc * Math.sin(u * Math.PI) + 0.001); });
const fall = (p, c, x, y0, y1, z, w, v = 0.3) => p.forEach((m, i) => { const u = (c * v + i * 0.618) % 1; m.position.set(x + ((i * 0.7548776) % 1 - 0.5) * w + Math.sin(c * 2 + i) * 0.08, y1 - u * (y1 - y0), z - (i % 3) * 0.3); m.rotation.set(Math.sin(c * 2 + i) * 0.9, c * 1.6 + i, Math.sin(c * 1.4 + i * 2) * 0.7); });
const mouth = (p, w = 0.09, c = '#a85a54') => { bx(w, 0.025, 0.01, c, 0, 0.12, 0.195, 0, p.userData.head); return p; };
const fedora = (p, c = '#3a322e', b = '#1c1816') => { const h = p.userData.head; const q = cyl(0.37, 0.37, 0.03, c, 0, 0.5, 0.02, h, 28); q.scale.z = 1.08; cyl(0.2, 0.24, 0.22, c, 0, 0.62, 0, h, 24); cyl(0.243, 0.248, 0.06, b, 0, 0.55, 0, h, 24); return p; };
const bulbs = (z, y, w, n, par = G) => { const l = []; for (let i = 0; i < n; i++) { const t = i / (n - 1); l.push(sph(0.055, gl('#ffe8a0'), (t - 0.5) * w, y - Math.sin(t * Math.PI) * 0.35, z, par)); if (i) { const a = l[i - 1].position, b = l[i].position; const q = bx(a.distanceTo(b), 0.012, 0.012, '#4a4038', (a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, z, 0, par); q.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); } } return l; };
const FILL = new THREE.PointLight('#fff4ea', 5, 7); FILL.position.set(0.3, 2.2, -1.2); qs.add(FILL); // 顔が暗くならないための正面の明かり
const pp = (o, x, z, ry = 0, w) => mouth(who(o, x, z, ry), w);
const back = (wall, fl) => { bx(14, 9, 0.2, wall, 0, 3, -7); bx(80, 0.05, 30, fl, 0, 0.02, -10); };
const dots = (n, cols, r = 0.025) => Array.from({ length: n }, (_, i) => sph(r, gl(cols[i % cols.length]), 0, 0, 0));
const confetti = (n, cols) => Array.from({ length: n }, (_, i) => bx(0.07, 0.05, 0.01, gl(cols[i % cols.length]), 0, 0, 0));
const slate = (x, y, z, ry = 0) => { const cl = grp(x, y, z, ry); bx(0.7, 0.46, 0.03, '#1c1e26', 0, 0, 0, 0, cl); for (let i = 0; i < 2; i++) bx(0.6, 0.015, 0.01, '#8a90a0', 0, 0.04 - i * 0.14, 0.02, 0, cl); const tp = grp(-0.35, 0.24, 0, 0, cl); for (let i = 0; i < 6; i++) bx(0.117, 0.1, 0.03, i % 2 ? '#ffffff' : '#1c1e26', 0.058 + i * 0.117, 0.05, 0, 0, tp); cl.userData.clap = (c) => { const u = c % 2.2; tp.rotation.z = u < 0.25 ? 0.5 * (1 - u / 0.25) : 0.5 * ease(clamp((u - 1.4) / 0.6)); }; return cl; };
const spr = (l, c) => l.forEach((m, i) => m.scale.setScalar(0.9 + Math.sin(c * 4 + i * 1.3) * 0.18));
const rain = (n = 60, c = '#c8e0f8') => Array.from({ length: n }, () => bx(0.012, 0.26, 0.012, gl(c, 0.6), 0, 0, 0));
const pour = (l, c, z0 = -2.6, z1 = -6.5, w = 3.6, xmin = null) => l.forEach((m, i) => { const u = (c * 1.7 + i * 0.618) % 1; m.position.set(((i * 0.7548776) % 1 - 0.5) * w - u * 0.12, 4.0 - u * 4.0, z0 + (z1 - z0) * ((i * 0.381966) % 1)); });
const SH = { ...DARK, skin: '#12101c', hair: '#12101c', shirt: '#12101c', pants: '#12101c' };
const sky = (c, fl) => { bx(30, 18, 0.2, gl(c), 0, 5, -24); bx(80, 0.05, 50, fl, 0, 0.02, -20); };
const suit = (p, tie = '#a03a40') => { bx(0.16, 0.34, 0.02, '#ffffff', 0, 1.27, 0.145, 0, p); bx(0.05, 0.28, 0.02, tie, 0, 1.25, 0.16, 0, p); return p; };
const smoke = (n, c, o = 0.5) => Array.from({ length: n }, () => sph(0.16, gl(c, o), 0, 0, 0));
const reel = (x, y, z, r = 0.5, hole = '#22386a') => { const g = grp(x, y, z); const q = cyl(r, r, 0.1, '#e8ecf4', 0, 0, 0, g, 36); q.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) disc(r * 0.22, hole, Math.cos(i * 1.257) * r * 0.56, Math.sin(i * 1.257) * r * 0.56, 0.056, g); disc(r * 0.12, hole, 0, 0, 0.056, g); return g; };
const BRO = MAN('#e8a040', { hair: '#4a3020', pants: '#5a4a40' }), YNG = MAN('#58a0c8', { hair: '#4a3020', pants: '#4a5060' }), HIME = LADY('#9a78d0', { hair: '#d8b060', pants: '#8464c0' });
const bro = (x, z, ry) => { const p = pp(BRO, x, z, ry); bx(0.12, 0.5, 0.02, '#8a5a30', -0.14, 1.2, 0.15, 0, p); bx(0.12, 0.5, 0.02, '#8a5a30', 0.14, 1.2, 0.15, 0, p); return p; };
const yng = (x, z, ry) => { const p = pp(YNG, x, z, ry); bx(0.12, 0.5, 0.02, '#2a5a78', -0.14, 1.2, 0.15, 0, p); bx(0.12, 0.5, 0.02, '#2a5a78', 0.14, 1.2, 0.15, 0, p); return p; };
const portal = (x, y, z, s = 1) => { const g = grp(x, y, z); disc(1.05, gl('#fff0b0'), 0, 0, -0.05, g); const r = []; for (let i = 0; i < 7; i++) { const q = ring(1.05 - i * 0.15, 0.05, gl(['#6ae0d0', '#8a70f0', '#f0a0e0'][i % 3]), Math.sin(i) * 0.03, 0, i * 0.01, g); r.push(q); } const a = []; for (let i = 0; i < 26; i++) a.push(sph(0.045, gl(['#ffffff', '#ffe070'][i % 2]), 0, 0, 0.12, g)); g.scale.setScalar(s); g.userData.spin = (c) => { r.forEach((q, i) => q.scale.setScalar(1 + Math.sin(c * 3 - i * 0.7) * 0.05)); a.forEach((m, i) => { const u = (c * 0.35 + i / 26) % 1, R = 1.35 * (1 - u), t = i * 2.4 + u * 9; m.position.set(Math.cos(t) * R, Math.sin(t) * R, 0.12); m.scale.setScalar(0.4 + (1 - u)); }); }; return g; };
const cloud = (x, y, z, s = 1, c = '#ffffff') => { const q = grp(x, y, z); for (let k = 0; k < 4; k++) sph(0.4, gl(c), k * 0.38 - 0.57, (k % 2) * 0.18, 0, q); q.scale.setScalar(s); return q; };
const island = (x, y, z, r, c = '#6ac070') => { const g = grp(x, y, z); cyl(r, r, 0.22, c, 0, 0, 0, g, 28); const q = cone(r * 0.92, r * 1.2, '#a07850', 0, -r * 0.7, 0, 20, g); q.rotation.x = Math.PI; return g; };
const castle = (x, y, z, c, r, s = 1, w = '#ffe8a0') => { const g = grp(x, y, z); bx(2.2, 1.4, 0.9, c, 0, 0.7, 0, 0, g); for (const [a, h] of [[-1.15, 2.1], [1.15, 2.1], [0, 3.0]]) { cyl(0.36, 0.38, h, c, a, h / 2, 0.1, g); cone(0.5, 0.8, r, a, h + 0.4, 0.1, 18, g); bx(0.16, 0.3, 0.03, gl(w), a, h - 0.45, 0.47, 0, g); } bx(0.46, 0.75, 0.04, '#5a3a2a', 0, 0.38, 0.5, 0, g); g.scale.setScalar(s); return g; };
const flower = (x, y, z, s, c, par = G) => { const g = grp(x, y, z, 0, par); cyl(0.03, 0.04, 0.9, '#4a9a58', 0, 0.45, 0, g, 8); for (let k = 0; k < 6; k++) sph(0.17, c, Math.cos(k * 1.047) * 0.22, 0.95 + Math.sin(k * 1.047) * 0.22, 0, g); sph(0.14, '#f8d050', 0, 0.95, 0.08, g); g.scale.setScalar(s); return g; };
const wrench = (x, y, z, r, s = 1, par = G) => { const g = grp(x, y, z, 0, par); bx(0.12, 0.8, 0.06, '#c0c8d4', 0, 0, 0, 0, g); const q = add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.06, 10, 28, 4.6), mat('#c0c8d4')), 0, 0.5, 0, 0, g); q.rotation.z = 2.4; ring(0.09, 0.05, '#c0c8d4', 0, -0.44, 0, g); g.rotation.z = r; g.scale.setScalar(s); return g; };
const A1 = set(() => { room(8, 9, '#6a5068', '#4a3a50', -6); for (let r = 0; r < 9; r++) for (let i = 0; i < 6; i++) if ((r * 5 + i * 3) % 4 === 0) bx(0.7, 0.24, 0.05, '#7a5e78', -2 + i * 0.8 + (r % 2) * 0.4, 0.3 + r * 0.36, -5.88); const p = portal(0, 1.45, -5.4, 0.98); const a = bro(-0.78, -3.9, 0.9), b = yng(0.78, -3.9, -0.9); lamp('#c8fff0', 7, 6, 0, 1.6, -4.4); return { p, a, b }; });
const A2 = set(() => { bx(30, 18, 0.2, gl('#3a2a78'), 0, 3, -14); const st = Array.from({ length: 50 }, (_, i) => bx(0.03, 0.5, 0.02, gl(['#ffffff', '#80f0e0', '#f0a0e8'][i % 3], 0.8), 0, 0, 0)); const p = portal(0, 1.65, -10, 1.0); const a = bro(-0.5, -4.2, 0.3), b = yng(0.5, -4.6, -0.3); lamp('#c0a0ff', 5, 7, 0, 2, -2.4); return { st, p, a, b }; });
const B1 = set(() => { room(8, 9, '#f0c890', '#b88858', -5.6); bx(1.9, 1.0, 0.05, '#8a6040', 0, 2.0, -5.46); [0, 1, 2].forEach(i => wrench(-0.6 + i * 0.6, 2.0, -5.38, 0.3 - i * 0.3, 0.75)); const a = bro(-0.55, -4.7, 0.15), b = yng(0.55, -4.7, -0.15); bx(2.5, 0.1, 0.7, '#a06a40', 0, 0.94, -3.9); for (const s of [-1, 1]) bx(0.12, 0.9, 0.6, '#7a4c30', s * 1.1, 0.45, -3.9); const t = grp(0, 1.0, -3.8); bx(0.62, 0.26, 0.3, '#3a80a0', 0, 0.13, 0, 0, t); const h = ring(0.16, 0.025, '#2a2c34', 0, 0.28, 0, t); bx(0.1, 0.06, 0.02, GOLD, 0, 0.2, 0.16, 0, t); const w = wrench(-0.72, 1.03, -3.7, 1.35, 0.55); const hm = grp(0.75, 1.03, -3.7); bx(0.5, 0.05, 0.05, '#a87040', 0, 0, 0, 0, hm); bx(0.12, 0.12, 0.26, '#6a7080', 0.26, 0.03, 0, 0, hm); return { a, b }; });
const B2 = set(() => { sky('#90d0f0', '#78c078'); cloud(-1.6, 3.4, -14, 1.2); cloud(1.7, 2.9, -13, 1); for (const [x, r, c] of [[-2.4, 1.9, '#58a868'], [2.2, 2.2, '#68b878'], [0.2, 1.4, '#4c9860']]) sph(r, c, x, -0.1, -11); for (let i = 0; i < 9; i++) bx(1.15 - i * 0.05, 0.03, 0.5, i % 2 ? '#f0d8a0' : '#e4c88c', Math.sin(i * 0.7) * 0.35, 0.06, -3.4 - i * 0.6); const a = bro(-0.15, -3.9, 0.25); bx(0.4, 0.44, 0.2, '#b05a40', 0, 1.22, -0.24, 0, a); const s = grp(0.85, 0, -4.4); cyl(0.05, 0.05, 1.5, '#8a6040', 0, 0.75, 0, s); bx(0.7, 0.4, 0.06, '#c89860', 0, 1.5, 0.03, 0, s); const ar = cone(0.14, 0.24, '#ffffff', 0.18, 1.5, 0.08, 4, s); ar.rotation.z = -Math.PI / 2; ar.scale.z = 0.2; bx(0.3, 0.07, 0.02, '#ffffff', -0.05, 1.5, 0.08, 0, s); flower(-1.05, 0, -4.6, 0.7, '#f090b0'); return { a }; });
const C1 = set(() => { sky('#f0b8e0', '#8ad0b0'); for (let i = 0; i < 5; i++) { const q = add(new THREE.Mesh(new THREE.TorusGeometry(3.4 - i * 0.22, 0.11, 8, 60, Math.PI), gl(['#ff7080', '#ffb050', '#ffe860', '#70d890', '#70b0f8'][i])), 0, 0.2, -13); } const is = [island(-0.95, 1.5, -6.4, 0.62, '#70c8a0'), island(1.05, 1.95, -7.4, 0.7, '#a0d060'), island(0.1, 2.35, -9, 0.6, '#60b8c8')]; is.forEach((g, i) => flower(0, 0.1, 0, 0.75, ['#f8f0ff', '#ff90b8', '#ffd060'][i], g)); const fl = [[-1.15, -4.1, 1.15, '#ff88a8'], [1.2, -4.2, 1.3, '#90a0ff'], [0.7, -5.2, 0.9, '#ffd070'], [-0.6, -5.3, 0.9, '#c890f0']].map(([x, z, s, c]) => flower(x, 0, z, s, c)); const a = bro(0, -3.9, Math.PI); const p = dots(24, ['#ffffff', '#fff0a0', '#a0fff0'], 0.03); return { is, fl, a, p }; });
const C2 = set(() => { bx(30, 18, 0.2, gl('#5a2438'), 0, 5, -20); bx(80, 0.05, 40, '#3a1c2c', 0, 0.02, -14); const k = castle(0, 0.6, -10, '#2a1828', '#1c1020', 1.0, '#ff7040'); cone(3.0, 1.6, '#30182a', 0, 0.3, -10.4, 7); const cl = [-1.7, -0.6, 0.6, 1.7].map((x, i) => cloud(x, 3.1 + (i % 2) * 0.35, -8.5, 1.1, '#2c1828')); const b = grp(0.95, 2.35, -8); const zz = [[0, 0.3, 0.45], [0.02, 0, -0.55], [0, -0.3, 0.45]].map(([x, y, r]) => { const q = bx(0.08, 0.42, 0.02, gl('#ffe860'), x, y, 0, 0, b); q.rotation.z = r; return q; }); const w = []; for (let i = 0; i < 9; i++) { const f = flower(-1.2 + i * 0.3, 0, -4.8 + (i % 3) * 0.3, 0.55, '#8a6a88'); w.push(f); } const e = dots(20, ['#ff8040', '#ffc050'], 0.03); lamp('#ff7050', 6, 9, 0, 2, -6); return { k, cl, b, w, e }; });
const D1 = set(() => { sky('#a8d8f8', '#90c890'); castle(0, 0.05, -10, '#fff4e8', '#8a78d8', 1.05); cloud(-1.6, 3.2, -13); const h = pp(HIME, 0.35, -3.9, -0.15, 0.13); bx(0.66, 0.4, 0.46, '#8464c0', 0, 0.56, 0, 0, h); const cr = grp(0, 0.6, 0, 0, h.userData.head); for (let i = 0; i < 5; i++) { cone(0.05, 0.16, '#e8ecf8', -0.14 + i * 0.07, 0.03, 0.12, 8, cr); } bx(0.36, 0.06, 0.1, '#e8ecf8', 0, -0.03, 0.12, 0, cr); sph(0.03, '#40c0e0', 0, -0.02, 0.18, cr); const a = bro(-0.68, -4.4, 0.45); const p = dots(16, ['#ffffff', '#fff0a0'], 0.03); return { h, a, p }; });
const D2 = set(() => { bx(30, 18, 0.2, gl('#f8a850'), 0, 5, -12); const r = grp(0, 1.5, -11.6); for (let i = 0; i < 14; i++) { const q = bx(0.6, 9, 0.02, gl('#ffc878'), 0, 0, 0, 0, r); q.rotation.z = i * Math.PI / 14; } bx(80, 0.05, 40, '#d88838', 0, 0.02, -14); const a = bro(-0.5, -4.0, 0.5), b = yng(0.5, -4.0, -0.5); const s = ring(0.2, 0.03, gl('#ffffff'), 0, 1.95, -3.75); return { r, a, b, s }; });
const Y = T('2023', GOLD, INK, 0.95, 110), OK = T('140億円', '#e24050', '#ffffff', 0.72);
const E1 = set(() => { back('#2a7a80', '#3a8a90'); const r = [reel(-0.62, 1.1, -3.9, 0.5, '#1c5058'), reel(0.62, 1.1, -3.9, 0.5, '#1c5058')]; const p = confetti(22, ['#ffd060', '#ffffff', '#ff90a8', '#a0e8ff']); return { r, p }; });
const E2 = set(() => { back('#5a50a0', '#6a60b0'); const t = grp(0, 1.75, -5.0); bx(1.9, 1.15, 0.14, '#23243a', 0, 0, 0, 0, t); bx(1.7, 0.95, 0.02, gl('#78c8f0'), 0, 0, 0.08, 0, t); bx(1.7, 0.2, 0.03, gl('#60b060'), 0, -0.375, 0.085, 0, t); const h = grp(-0.4, -0.2, 0.11, 0, t); bx(0.12, 0.12, 0.02, gl('#ffffff'), 0, 0, 0, 0, h); const o = [0, 1, 2].map(i => bx(0.14, 0.12 + i * 0.07, 0.02, gl('#a06038'), -0.05 + i * 0.35, -0.22 + i * 0.03, 0.1, 0, t)); const g = grp(0, 1.02, -3.7); g.rotation.x = -0.5; bx(1.0, 0.42, 0.14, '#eceef6', 0, 0, 0, 0, g); for (const s of [-1, 1]) { const q = cyl(0.27, 0.27, 0.15, '#eceef6', s * 0.5, -0.04, 0, g, 28); q.rotation.x = Math.PI / 2; } bx(0.24, 0.08, 0.05, '#3a3c50', -0.45, 0.02, 0.09, 0, g); bx(0.08, 0.24, 0.05, '#3a3c50', -0.45, 0.02, 0.09, 0, g); const bt = [[0, 0.1], [0.1, 0], [0, -0.1], [-0.1, 0]].map(([x, y], i) => sph(0.05, ['#f0a040', '#50b0e0', '#d070c0', '#70c070'][i], 0.45 + x, 0.02 + y, 0.09, g)); t.traverse(m => { m.castShadow = false; }); return { h, bt, pad: g }; });
const F1 = set(() => { room(8, 9, '#98a8b0', '#707e88', -5.8); const pg = grp(0, 0, -4.4); const o = cyl(0.62, 0.62, 1.3, '#b0a898', 0, 0.65, 0, pg, 36); cyl(0.74, 0.74, 0.26, '#c0b8a8', 0, 1.4, 0, pg, 36); const h = cyl(0.56, 0.56, 0.02, gl('#2a2438'), 0, 1.54, 0, pg, 32); const a = []; for (let i = 0; i < 18; i++) a.push(sph(0.04, gl(['#6ae0d0', '#ffe070', '#c090ff'][i % 3]), 0, 0, 0, pg)); for (const s of [-1, 1]) { cyl(0.1, 0.1, 3.4, '#8a6a58', s * 1.2, 1.7, -5.4); cyl(0.14, 0.14, 0.14, '#6a5044', s * 1.2, 1.5, -5.4); const v = ring(0.16, 0.035, '#d8a040', s * 1.2, 1.9, -5.2); } const w = wrench(-0.95, 1.15, -3.9, 0.35, 0.95); wrench(0.95, 1.15, -3.9, -0.35, 0.95); lamp('#fff0d0', 5, 6, 0, 2.2, -2.6); return { a, w }; });
const cap1 = (x, c, dk) => { const g = grp(x, 1.2, -3.9); const q = add(new THREE.Mesh(new THREE.SphereGeometry(0.4, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(c)), 0, 0, 0, 0, g); q.scale.set(1.05, 0.85, 1.05); cyl(0.42, 0.42, 0.06, dk, 0, 0, 0, g, 28); const v = cyl(0.33, 0.33, 0.05, dk, 0, -0.01, 0.42, g, 28); v.scale.set(1.0, 1, 1.05); v.rotation.x = 0.12; sph(0.05, dk, 0, 0.35, 0, g); g.traverse(m => { m.receiveShadow = false; }); return g; };
const F2 = set(() => { back('#f0d890', '#d8b868'); const a = cap1(-0.62, '#d83a34', '#a82824'), b = cap1(0.62, '#3aa050', '#287838'); bx(2.5, 0.1, 1.1, '#a87048', 0, 1.08, -3.9); bx(2.3, 1.0, 0.9, '#8a5838', 0, 0.55, -3.95); const p = confetti(16, ['#ffffff', '#f09050', '#60b0d0']); return { a, b, p }; });
const TT = mark('ザ・○○○○…・ムービー', PAPER, { w: 960, h: 160, size: 70, color: INK, sx: 1.96 });
const VIEWS = [
  (c, d) => { open(A1, -4); air('#6a5068', 1.15, 0.95); A1.p.userData.spin(c + 2); arms(A1.a, -1.2 + Math.sin(c * 3) * 0.1, -0.3); arms(A1.b, -0.3, -1.2 - Math.sin(c * 3) * 0.1); nod(A1.a, 0, 0.1 + Math.sin(c * 1.6) * 0.15); nod(A1.b, 0, -0.1 + Math.sin(c * 1.3) * 0.15); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(A2, -5); air('#3a2a78', 1.25, 0.95); S.floor.visible = false; A2.p.userData.spin(c); A2.st.forEach((m, i) => { const u = (c * 1.4 + i * 0.618) % 1; m.position.set(((i * 0.7548776) % 1 - 0.5) * 6, 4.4 - u * 5, -5 - (i % 5)); }); const k = ease(clamp(c / 3.4)); A2.a.position.set(lerp(-0.3, -0.68, k), 0.45 + Math.sin(c * 2) * 0.1, -4.2); A2.b.position.set(lerp(0.3, 0.74, k), 0.65 - Math.sin(c * 2) * 0.1, -4.6 - k * 0.8); A2.a.rotation.z = 0.1 + k * 0.12; A2.b.rotation.z = -0.1 - k * 0.14; arms(A2.a, -1.5, -2.2 + Math.sin(c * 7) * 0.2); arms(A2.b, -2.2 + Math.sin(c * 7) * 0.2, -1.5); P0(c, d, 0, 1.45, -4.4); },
  (c, d) => { open(B1, -4); air('#f0c890', 1.1, 1.0); arms(B1.a, -0.9 + Math.sin(c * 6) * 0.2, -0.7); arms(B1.b, -0.7, -0.9 - Math.sin(c * 6) * 0.2); nod(B1.a, 0.1, 0.2 + Math.sin(c * 1.4) * 0.15); nod(B1.b, 0.1, -0.2 + Math.sin(c * 1.2) * 0.15); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(B2, -4); air('#90d0f0', 1.15, 1.15); poseWalk(B2.a, c * 5, 0.9); nod(B2.a, -0.03, Math.sin(c * 1.6) * 0.35); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(C1, -4); air('#f0b8e0', 1.15, 1.1); C1.is.forEach((g, i) => { g.position.y = [1.5, 1.95, 2.35][i] + Math.sin(c * 1.4 + i * 2) * 0.08; }); C1.fl.forEach((f, i) => { f.rotation.z = Math.sin(c * 1.8 + i) * 0.08; }); arms(C1.a, -2.4 + Math.sin(c * 3) * 0.12, -2.4 - Math.sin(c * 3) * 0.12); nod(C1.a, -0.15, Math.sin(c * 1.2) * 0.3); rise(C1.p, c, 0, 0.4, -5, 3, 2, 1.2); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(C2, -5); air('#5a2438', 1.15, 0.85); C2.cl.forEach((g, i) => { g.position.x = [-1.7, -0.6, 0.6, 1.7][i] + Math.sin(c * 0.8 + i) * 0.15; }); C2.b.visible = (c % 1.3) < 0.35; C2.w.forEach((f, i) => { f.rotation.z = Math.sin(c * 5 + i) * 0.14 - 0.12; }); rise(C2.e, c * 1.3, 0, 0.4, -5.6, 4, 2.4, 1.3); P0(c, d, 0, 1.6, -5); },
  (c, d) => { open(D1, -4); air('#a8d8f8', 1.15, 1.15); arms(D1.h, -1.35 + Math.sin(c * 2) * 0.08, -0.15); nod(D1.h, 0, -0.15 + Math.sin(c * 1.4) * 0.12); nod(D1.a, 0.02, 0.2 + Math.sin(c * 1.7) * 0.1); arms(D1.a, -0.2, -1.2); rise(D1.p, c, 0, 0.9, -4.6, 2.6, 1.6, 1.3); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(D2, -4); air('#f8a850', 1.15, 1.1); D2.r.rotation.z = c * 0.12; const k = Math.abs(Math.sin(c * 2.6)); arms(D2.a, -0.2, -2.0 - k * 0.45); arms(D2.b, -2.0 - k * 0.45, -0.2); D2.a.position.y = D2.b.position.y = k * 0.08; D2.s.scale.setScalar(0.3 + (1 - k) * 0.2 + ((c * 0.83) % 1)); D2.s.visible = k > 0.5; P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(E1); air('#2a7a80', 1.15, 1.05); E1.r.forEach(g => { g.rotation.z = -c * 1.8; }); fall(E1.p, c, 0, 0.7, 2.6, -4.6, 3, 0.2); P0(c, d, 0, 1.4); at(Y, 0, 2.18, -3.4, (c - 0.6) / 0.3); at(OK, 0, 1.74, -3.2, (c - 2.2) / 0.25); },
  (c, d) => { open(E2); air('#5a50a0', 1.15, 1.05); const u = (c * 0.5) % 1; E2.h.position.set(-0.65 + u * 1.3, -0.2 + Math.abs(Math.sin(u * Math.PI * 3)) * 0.42, 0.11); E2.bt.forEach((m, i) => { m.position.z = 0.09 - (Math.floor(c * 4) % 4 === i ? 0.03 : 0); }); E2.pad.rotation.z = Math.sin(c * 2) * 0.05; P0(c, d, 0, 1.4); },
  (c, d) => { open(F1, -4); air('#98a8b0', 1.1, 1.0); F1.a.forEach((m, i) => { const u = (c * 0.4 + i / 18) % 1, a = i * 2.4 + u * 7, R = 0.5 * (1 - u * 0.4); m.position.set(Math.cos(a) * R, 1.55 + u * 0.75, Math.sin(a) * R); m.scale.setScalar(1.3 * (1 - u)); }); F1.w.rotation.z = 0.35 + Math.sin(c * 3) * 0.12; pan(c, d, [0.45, 2.2, 1.0], [0, 2.15, 0.4], [0, 1.35, -4]); },
  (c, d) => { open(F2); air('#f0d890', 1.1, 1.1); F2.a.rotation.set(0.12, 0.75 + Math.sin(c * 1.4) * 0.25, 0); F2.b.rotation.set(0.12, -0.75 - Math.sin(c * 1.4) * 0.25, 0); F2.a.position.y = 1.2 + Math.abs(Math.sin(c * 3)) * 0.07; F2.b.position.y = 1.2 + Math.abs(Math.sin(c * 3 + 1.2)) * 0.07; fall(F2.p, c, 0, 0.7, 2.2, -5, 3, 0.2); P0(c, d, 0, 1.3); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['ふしぎな、入口', 'はなればなれの、兄弟', '双子の、兄弟', '弟を、さがす旅', '魔法に、満ちた世界', 'せまる、大きな危機', 'お姫さまの、協力', '兄弟の、きずな', '2023年のアニメ映画', '原作は、人気ゲーム', '兄弟の、仕事は…', 'トレードマークは…'];
const SUBS = [
  [1.0, 4.6, 'ある日見つけた、謎の入口。<br>その先は、別の世界だった。'],
  [4.6, 9.0, '一緒にいた、兄弟とは<br>はなればなれに、なってしまう。'],
  [9.2, 13.2, '主人公は、双子の兄弟。<br>ふたりで、仕事をしている。'],
  [13.2, 17.0, '消えた弟を、助けるために<br>兄は、知らない世界を進む。'],
  [17.2, 21.0, 'そこは、魔法に満ちた世界。<br>ふしぎな景色が、広がっている。'],
  [21.0, 25.0, 'でも、その世界には<br>大きな危機が、せまっていた。'],
  [25.2, 29.0, '力を貸してくれるのは<br>国を守ろうとする、お姫さま。'],
  [29.0, 33.0, '武器は、兄弟のきずな。<br>力を合わせて、立ち向かう。'],
  [33.2, 37.4, '2023年の、アニメ映画。<br>日本で、140億円の大ヒット。'],
  [37.4, 41.8, '原作は、日本で生まれた<br>世界的な、大人気ゲーム。'],
  [42.2, 45.6, '兄弟の仕事は、配管工。<br>謎の入口は、土管だった。'],
  [45.6, 49.0, '兄の帽子は、赤。<br>弟の帽子は、緑。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ザ・スーパーマリオ<br>ブラザーズ・ムービー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

// ---------- 組み立て：1段＝前半・後半の2場面。字幕の切り替わりで場面も替わる ----------
const CAPS = LABELS.map(cap);
const SEG = [[0, 9], [9, 17], [17, 25], [25, 33], [33, 42], [42, 49]];
const step = (i) => (t, T) => {
  const cut = SUBS[i * 2 + 1][0] - SEG[i][0], late = t >= cut, n = i * 2 + (late ? 1 : 0);
  VIEWS[n](late ? t - cut : t, late ? SEG[i][1] - SEG[i][0] - cut : cut);
  const from = i === 0 && !late ? 2.0 : 0.3; // 0秒目はタイトルだけ。札はタイトルが消えてから
  pin(CAPS[n], 1.05); CAPS[n].userData.pop(((late ? t - cut : t) - from) / 0.35);
  return qs;
};
function shotQuiz(t) { VIEWS[QUIZ[0]](QUIZ[1] + t * 0.12, 7); POPS.forEach(p => { p.visible = false; }); countdown(t); return qs; }
runStory({
  shots: [...SEG.map(([a, b], i) => ({ a, b, f: step(i) })), { a: 49, b: 56, f: shotQuiz }, { a: 56, b: 64, f: endCard }],
  subs: SUBS, duration: 64, dim: () => false,
  meta: {
    id: 'q305', v2: true, answer: 'ザ・スーパーマリオブラザーズ・ムービー',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 30510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある日見つけた、謎の入口。その先は、別の世界だった。': 'あるひみつけた、なぞのいりぐち。そのさきは、べつのせかいだった。', '一緒にいた、兄弟とははなればなれに、なってしまう。': 'いっしょにいた、きょうだいとは、はなればなれに、なってしまう。', '主人公は、双子の兄弟。ふたりで、仕事をしている。': 'しゅじんこうは、ふたごのきょうだい。ふたりで、しごとをしている。', '消えた弟を、助けるために兄は、知らない世界を進む。': 'きえたおとうとを、たすけるために、あには、しらないせかいをすすむ。', 'そこは、魔法に満ちた世界。ふしぎな景色が、広がっている。': 'そこは、まほうにみちたせかい。ふしぎなけしきが、ひろがっている。', 'でも、その世界には大きな危機が、せまっていた。': 'でも、そのせかいには、おおきなききが、せまっていた。', '力を貸してくれるのは国を守ろうとする、お姫さま。': 'ちからをかしてくれるのは、くにをまもろうとする、おひめさま。', '武器は、兄弟のきずな。力を合わせて、立ち向かう。': 'ぶきは、きょうだいのきずな。ちからをあわせて、たちむかう。', '2023年の、アニメ映画。日本で、140億円の大ヒット。': 'にせんにじゅうさんねんの、アニメえいが。にほんで、ひゃくよんじゅうおくえんのだいヒット。', '原作は、日本で生まれた世界的な、大人気ゲーム。': 'げんさくは、にほんでうまれた、せかいてきな、だいにんきゲーム。', '兄弟の仕事は、配管工。謎の入口は、土管だった。': 'きょうだいのしごとは、はいかんこう。なぞのいりぐちは、どかんだった。', '兄の帽子は、赤。弟の帽子は、緑。': 'あにのぼうしは、あか。おとうとのぼうしは、みどり。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、ザ・スーパーマリオブラザーズ・ムービー。': 'こたえは、ザ・スーパーマリオブラザーズ・ムービー。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\nある日見つけた、謎の入口。その先は、別の世界だった。一緒にいた兄弟とは、はなればなれに。主人公は、ふたりで仕事をしている双子の兄弟。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'UNEXT', 'アニメ映画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'ザ・スーパー<br>マリオブラザーズ・<br>ムービー', info: 'Prime Video・U-NEXT｜アニメ映画・93分', answerSize: 92 });
