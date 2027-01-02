import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #332 ワイルド・スピードX2（映画・アメリカ・2003年8月23日 日本公開・108分。U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/wairudosupidox2（定額：U-NEXT ほか）と Filmarks の配信欄（U-NEXT 見放題）で2027/1/2確認。
//   Filmarks 3.8・レビュー81,359件 filmarks.com/movies/5478）
// 確かめた事実（2027/1/2）：
//   ・eiga.com/movie/51958/：シリーズ第2弾。舞台はマイアミ。警官の職を失った主人公はレースで賞金を手にした直後に逮捕されるが、それは再び囮捜査につかせようとする警察の意図。
//     標的は貿易商の表の顔を持つ国際的なマネーロンダリング組織のボス。幼なじみで前科のある男を相棒に指名し、二人はドライバーとして雇われる。前作に続きポール・ウォーカーが出演
// 構成：1 夜のレース・仕組まれた逮捕 → 2 もと警官・おとり捜査 → 3 表の顔は貿易商・裏の顔はボス → 4 幼なじみの相棒・もぐりこむ → 5 2003年・マイアミ・シリーズ2作目 → 6 決め手：前作から続く主演・シリーズ名のあとの2文字
// 捜査の結果・結末は言わない。役の名前は出さない。実在の車種の形・ロゴ・俳優の顔・ポスターの構図は使わない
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
const easeB = (t) => { t = clamp(t); return t <= 0 ? 0.001 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); };
const star = (c, x, y, z, par = G, r = 0.12) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * 0.44 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } return add(new THREE.Mesh(new THREE.ShapeGeometry(s), gl(c)), x, y, z, 0, par); };
const arrow = (c, x, y, z, dir, par = G) => { const g = grp(x, y, z, 0, par); bx(0.5, 0.1, 0.03, gl(c), 0, 0, 0, 0, g); const h = cone(0.14, 0.22, gl(c), dir * 0.34, 0, 0, 4, g); h.rotation.z = -dir * Math.PI / 2; return g; };
const bag = (c, x, y, z, par = G) => { const g = grp(x, y, z, 0, par); bx(0.52, 0.36, 0.24, c, 0, 0.18, 0, 0, g); const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 20, Math.PI), M('#3a2c24')), 0, 0.36, 0, 0, g); bx(0.1, 0.06, 0.02, GOLD, 0, 0.26, 0.13, 0, g); return g; };
const mask = (c, x, y, z, smile, par = G) => { const g = grp(x, y, z, 0, par); const f = sph(0.32, c, 0, 0, 0, g); f.scale.set(0.88, 1.08, 0.3); for (const s of [-1, 1]) { const e = sph(0.06, '#14161c', s * 0.12, 0.08, 0.085, g); e.scale.set(1.1, 0.6, 0.3); const b = bx(0.13, 0.025, 0.02, '#14161c', s * 0.12, 0.19, 0.08, 0, g); b.rotation.z = smile ? -s * 0.2 : s * 0.35; } const m = add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.024, 8, 24, Math.PI), M('#14161c')), 0, smile ? -0.07 : -0.2, 0.09, 0, g); m.rotation.z = smile ? Math.PI : 0; return g; };
const V = (o, bg, h, k, fn, ty = 1.4) => (c, d) => { open(o, -4); air(bg, h, k); const f = fn(c); P0(c, d, 0, ty, -4); if (f) f(); }; // 1場面の共通の形（カメラのあとに出す札は fn の返り値で）
const tree = (x, z, s = 1) => { cyl(0.08 * s, 0.11 * s, 0.7 * s, '#7a5a44', x, 0.35 * s, z); sph(0.5 * s, '#4c8c60', x, 1.05 * s, z); };
const cloud = (x, y, z, s) => { for (let i = 0; i < 4; i++) sph((0.6 + (i % 2) * 0.25) * s, gl('#ffffff'), x + (i - 1.5) * 0.65 * s, y + (i % 2) * 0.2 * s, z); };
const spark = (n, cols) => Array.from({ length: n }, (_, i) => bx(0.03, 0.2, 0.01, gl(cols[i % cols.length]), 0, 0, 0));
const HERO = MAN('#48a0c8', { hair: '#d8b060', pants: '#4c5870' }), BUD = MAN('#d8d4cc', { hair: '#1c1816', skin: '#a06c48', pants: '#3c4434' }), BOSS = MAN('#f4f0e6', { hair: '#3c2c24', skin: '#e0b48c', pants: '#f4f0e6' }), COP = MAN('#3c4458', { hair: '#5c5450', pants: '#2c3040' });
const hero = (x, z, ry = 0) => pp(HERO, x, z, ry, 0.09), bud = (x, z, ry = 0) => pp(BUD, x, z, ry, 0.11), cop = (x, z, ry = 0) => suit(pp(COP, x, z, ry, 0.09), '#a83c3c');
const boss = (x, z, ry = 0) => { const p = pp(BOSS, x, z, ry, 0.1); bx(0.14, 0.34, 0.02, '#c84c6c', 0, 1.27, 0.145, 0, p); for (const s of [-1, 1]) bx(0.13, 0.09, 0.03, '#14161c', s * 0.09, 0.27, 0.205, 0, p.userData.head); bx(0.08, 0.02, 0.03, '#14161c', 0, 0.29, 0.205, 0, p.userData.head); return p; };
const race = (c, x, z, ry, st, s = 1) => { const g = car(c, x, z, ry); bx(0.16, 0.02, 2.0, st, 0, 0.58, 0, 0, g); bx(0.16, 0.02, 0.9, st, 0, 0.92, -0.15, 0, g); bx(0.9, 0.05, 0.22, '#1c1e26', 0, 0.86, -1.0, 0, g); for (const k of [-1, 1]) bx(0.05, 0.28, 0.1, '#1c1e26', k * 0.3, 0.7, -1.0, 0, g); bx(0.66, 0.1, 0.04, '#1c1e26', 0, 0.34, 1.07, 0, g); bx(1.0, 0.06, 2.0, '#1c1e26', 0, 0.26, 0, 0, g); g.scale.setScalar(s); return g; };
const road = (w = 3.6, c = '#3c404c', z0 = -24, x = 0) => { bx(w, 0.03, 26, c, x, 0.045, -12); const l = []; for (let i = 0; i < 9; i++) l.push(bx(0.1, 0.02, 1.1, gl('#fff0c0'), x, 0.07, 0)); return l; };
const run = (l, c, v = 7) => l.forEach((m, i) => { m.position.z = -20 + ((i * 2.4 + c * v) % 21.6); });
const palm = (x, z, s = 1, tr = '#7c5840', lf = '#3c8458') => { const g = grp(x, 0, z); const t = cyl(0.06, 0.1, 2.4, tr, 0, 1.2, 0, g, 10); for (let i = 0; i < 7; i++) { const a = i * 0.9; const q = grp(0, 2.4, 0, a, g); const b = bx(0.95, 0.04, 0.2, lf, 0.45, -0.1, 0, 0, q); b.rotation.z = -0.35; } g.scale.setScalar(s); return g; };
const bill = (x, y, z, par = G) => { const g = grp(x, y, z, 0, par); bx(0.3, 0.15, 0.012, '#8cc88c', 0, 0, 0, 0, g); bx(0.24, 0.1, 0.014, '#c8ecc0', 0, 0, 0, 0, g); const d = cyl(0.035, 0.035, 0.016, '#4c9c5c', 0, 0, 0, g, 16); d.rotation.x = Math.PI / 2; return g; };
const wheel = (x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); ring(0.34, 0.045, '#1c1e26', 0, 0, 0, g); for (let i = 0; i < 3; i++) { const q = bx(0.07, 0.32, 0.04, '#b8bec8', 0, 0, 0, 0, g); const a = i * 2.094; q.position.set(Math.sin(a) * 0.17, -Math.cos(a) * 0.17, 0); q.rotation.z = a; } const c = cyl(0.1, 0.1, 0.07, '#e0343c', 0, 0, 0, g, 24); c.rotation.x = Math.PI / 2; g.scale.setScalar(s); return g; };
const YEL = ['#f0b830', '#2c3040'], GRN = ['#40b070', '#ffffff'];
const A1 = set(() => { bx(30, 18, 0.2, gl('#241848'), 0, 5, -24); bx(80, 0.05, 50, '#2c2848', 0, 0.02, -20); city(-13, [3.0, 4.2, 3.4, 4.8, 3.8, 3.2, 4.4], ['#34285c', '#3c3068', '#2c2450'], '#ff90d0', 1.0); const l = road(3.6, '#34344c'); for (const s of [-1, 1]) cyl(0.05, 0.05, 2.5, '#d8dce4', s * 1.25, 1.25, -6.6); for (let i = 0; i < 12; i++) for (let k = 0; k < 2; k++) bx(0.21, 0.19, 0.05, (i + k) % 2 ? '#ffffff' : '#14161c', -1.155 + i * 0.21, 2.3 + k * 0.19, -6.6); const a = race(YEL[0], 0, -5, 0, YEL[1], 1.1), b = race('#d84898', -0.9, -8, 0, '#ffffff', 0.95), d = race('#40a0c8', 0.95, -8.6, 0, '#ffffff', 0.95); const ms = Array.from({ length: 14 }, () => bill(0, 0, 0)); lamp('#ffd8f0', 7, 7, 0, 2.3, -2.8); return { l, a, b, d, ms }; });
const A2 = set(() => { bx(30, 18, 0.2, gl('#1c2040'), 0, 5, -24); bx(80, 0.05, 50, '#30344c', 0, 0.02, -20); city(-12, [2.6, 3.4, 3.0, 3.8, 2.8, 3.2], ['#2c3058', '#343864'], '#ffe0a0', 1.0); const ps = [-1, 1].map(s => { const g = grp(s * 0.98, 0, -6.4, -s * 0.35); car('#f0f0f4', 0, 0, 0, g); bx(0.99, 0.2, 0.9, '#1c2438', 0, 0.45, 0.1, 0, g); const r = bx(0.3, 0.14, 0.2, gl('#ff4050'), -0.2, 0.98, -0.1, 0, g), u = bx(0.3, 0.14, 0.2, gl('#4090ff'), 0.2, 0.98, -0.1, 0, g); return { r, u }; }); const p = hero(0, -4.5, 0); const L = [lamp('#ff4050', 5, 7, -1, 2, -5.0), lamp('#4090ff', 5, 7, 1, 2, -5.0)]; lamp('#fff4e0', 6, 6, 0, 2.2, -2.8); return { ps, p, L }; });
const B1 = set(() => { room(6, 8, '#3c7c84', '#5c6468', -6.5); for (let i = 0; i < 4; i++) bx(3.2, 0.03, 0.03, '#306870', 0, 0.9 + i * 0.5, -6.38); bx(1.3, 0.05, 0.3, '#c89858', -0.95, 1.95, -6.25); for (let i = 0; i < 4; i++) cyl(0.07, 0.07, 0.24, ['#e0503c', '#f0c040', '#4c90d0', '#58b070'][i], -1.4 + i * 0.3, 2.1, -6.25); for (let i = 0; i < 3; i++) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.1, 10, 28), M('#1c1e24')), -1.15, 0.12 + i * 0.2, -5.6); t.rotation.x = Math.PI / 2; } const c = race(YEL[0], 0.55, -5.4, -0.55, YEL[1], 1.05); const hd = bx(0.9, 0.04, 0.75, YEL[0], 0, 0, 0); const p = hero(-0.62, -4.5, 0.6); bx(0.16, 0.2, 0.01, '#f0f0f0', 0.08, 1.3, 0.15, 0, p); const w = grp(0, 0, 0); bx(0.05, 0.4, 0.04, '#c8d0dc', 0, 0, 0, 0, w); ring(0.07, 0.025, '#c8d0dc', 0, 0.24, 0, w); hd.visible = false; lamp('#fff4e0', 6, 6, 0, 2.3, -2.8); return { c, p, w }; });
const B2 = set(() => { back('#2c4c84', '#243c68'); disc(1.35, gl('#3c60a0'), 0, 1.5, -6.8); const b = cop(-0.68, -4.6, 0.45), p = hero(0.68, -4.6, -0.45); const w = wheel(0, 1.45, -4.3, 0.95); const ar = [0, 1, 2].map(i => arrow('#ffe060', 0, 0, -4.5, 1)); lamp('#f4f8ff', 7, 6, 0, 2.3, -2.8); return { b, p, w, ar }; });
const C1 = set(() => { sky('#70c8e0', '#f0d8a0'); bx(40, 0.1, 8, '#38a0b8', 0, 0.06, -17); sph(0.9, gl('#fff4b0'), 1.9, 6.2, -22); const h = grp(0.5, 0, -8.4); bx(2.3, 1.5, 1.2, '#fff8f0', 0, 0.75, 0, 0, h); bx(1.5, 0.9, 1.0, '#fff8f0', -0.2, 1.95, 0, 0, h); bx(2.5, 0.1, 1.4, '#f0a890', 0, 1.53, 0, 0, h); bx(1.7, 0.1, 1.2, '#f0a890', -0.2, 2.43, 0, 0, h); for (let i = 0; i < 4; i++) { cyl(0.05, 0.05, 1.45, '#f0e0d0', -0.95 + i * 0.63, 0.75, 0.7, h); } for (let i = 0; i < 3; i++) bx(0.4, 0.7, 0.04, gl('#88c8e0'), -0.63 + i * 0.63, 0.75, 0.62, 0, h); for (let i = 0; i < 2; i++) bx(0.4, 0.5, 0.04, gl('#88c8e0'), -0.5 + i * 0.6, 1.95, 0.52, 0, h); palm(-1.25, -6.6, 1.05); palm(1.75, -6.4, 1.0); const p = boss(-0.35, -4.5, 0.15); const g = grp(0, 0, 0); cone(0.1, 0.14, gl('#ff9040'), 0, 0, 0, 20, g).rotation.x = Math.PI; cyl(0.012, 0.012, 0.14, '#ffffff', 0, -0.12, 0, g); cyl(0.06, 0.06, 0.015, '#ffffff', 0, -0.19, 0, g); const bx1 = [0, 1, 2].map(i => bx(0.46, 0.4, 0.4, ['#c89050', '#b87c40', '#d8a468'][i], 0.72 + (i % 2) * 0.24 - (i === 2 ? 0.1 : 0), i === 2 ? 0.6 : 0.2, -4.7 - (i % 2) * 0.1, i * 0.2)); lamp('#fffaf0', 5, 6, 0, 2.3, -2.8); return { p, g1: g }; });
const C2 = set(() => { back('#481c34', '#341828'); for (let i = 0; i < 9; i++) bx(0.03, 7, 0.02, gl('#602844'), -2 + i * 0.5, 2, -6.85); const p = boss(0, -5.2, 0); const s = shade(who({ skin: '#1c0c18', hair: '#1c0c18', shirt: '#1c0c18', pants: '#1c0c18' }, 0.1, -6.3)); s.scale.setScalar(1.42); for (const k of [-1, 1]) bx(0.07, 0.03, 0.02, gl('#ff5060'), k * 0.085, 0.27, 0.2, 0, s.userData.head); bx(2.6, 0.1, 0.8, '#6c3c30', 0, 0.82, -4.3); bx(2.5, 0.78, 0.6, '#542c28', 0, 0.39, -4.3); const cs = grp(-0.55, 0.88, -4.2); bx(0.8, 0.16, 0.5, '#2c3040', 0, 0.08, 0, 0, cs); const ld = bx(0.8, 0.5, 0.05, '#2c3040', 0, 0.38, -0.26, 0, cs); ld.rotation.x = -0.2; for (let i = 0; i < 6; i++) { bx(0.22, 0.07, 0.2, '#88c088', -0.25 + (i % 3) * 0.25, 0.18, -0.1 + Math.floor(i / 3) * 0.22, 0, cs); bx(0.07, 0.075, 0.205, '#f4f0e0', -0.25 + (i % 3) * 0.25, 0.18, -0.1 + Math.floor(i / 3) * 0.22, 0, cs); } for (let i = 0; i < 12; i++) { const k = Math.floor(i / 3); bx(0.3, 0.07, 0.17, '#88c088', 0.36 + (i % 3) * 0.33, 0.91 + k * 0.075, -4.2); bx(0.08, 0.075, 0.175, '#f4f0e0', 0.36 + (i % 3) * 0.33, 0.91 + k * 0.075, -4.2); } const ms = Array.from({ length: 7 }, () => bill(0, 0, 0)); lamp('#ffe0e0', 7, 6, 0, 2.3, -2.8); return { p, s, ms }; });
const D1 = set(() => { sky('#f0a050', '#c88c5c'); disc(1.7, gl('#ffe0a0'), 0, 4.0, -22); for (let i = 0; i < 9; i++) bx(1.3, 0.55, 0.9, ['#a85c44', '#6c7c88', '#b89048'][i % 3], -2.6 + (i % 5) * 1.3, 0.3 + Math.floor(i / 5) * 0.58, -9.5, (i % 3) * 0.06); const a = hero(-0.78, -4.5, 0.45), b = bud(0.78, -4.5, -0.45); const k = [-1, 1].map(s => { const q = pp(s < 0 ? HERO : BUD, s * 0.36, -6.2, -s * 0.5, 0.07); q.scale.setScalar(0.66); return q; }); const bl = sph(0.12, '#f4f0e6', 0, 0.3, -6.4); lamp('#fff0dc', 7, 6, 0, 2.3, -2.8); return { a, b, k, bl }; });
const D2 = set(() => { sky('#3c6c9c', '#687888'); const h = grp(0, 0, -8.2); bx(3.6, 3.0, 0.8, '#f4ece0', 0, 1.5, 0, 0, h); bx(3.7, 0.12, 1.1, '#d89078', 0, 0.85, 0.15, 0, h); for (let i = 0; i < 8; i++) bx(0.05, 0.3, 0.05, '#ffffff', -1.4 + i * 0.4, 1.06, 0.65, 0, h); bx(3.2, 0.05, 0.06, '#ffffff', 0, 1.22, 0.65, 0, h); for (const s of [-1, 1]) bx(0.6, 0.9, 0.05, gl('#4c6c88'), s * 1.1, 2.15, 0.42, 0, h); const b = boss(0, -7.85); b.position.y = 0.9; const a = race(YEL[0], -1.0, -5.9, 0.25, YEL[1], 1.0), c = race('#8c50b8', 1.0, -5.9, -0.25, '#ffffff', 1.0); const p = hero(-0.62, -4.5, 0.1), q = bud(0.62, -4.5, -0.1); for (const u of [p, q]) bx(0.44, 0.06, 0.16, '#14161c', 0, 0.44, 0.2, 0, u.userData.head), bx(0.45, 0.14, 0.42, '#14161c', 0, 0.5, 0, 0, u.userData.head); lamp('#fff8f0', 7, 6, 0, 2.3, -2.8); return { b, p, q }; });
const Y = T('2003', GOLD, INK, 0.9, 110);
const E1 = set(() => { sky('#f8a0b0', '#f0d0a0'); disc(1.6, gl('#fff0b8'), -1.4, 5.3, -22); [['#f8d878', 1.9], ['#80d0c8', 2.3], ['#f890a8', 2.0], ['#a8c8f0', 2.4]].forEach(([c, hh], i) => { const x = -1.95 + i * 1.3; bx(1.2, hh, 0.8, c, x, hh / 2, -8.5); bx(1.26, 0.08, 0.9, '#ffffff', x, hh, -8.5); for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { bx(0.34, 0.4, 0.04, gl('#5088a8'), x - 0.27 + j * 0.54, 0.75 + k * 0.72, -8.08); bx(0.42, 0.05, 0.14, '#ffffff', x - 0.27 + j * 0.54, 1.0 + k * 0.72, -8.05); } }); palm(-1.3, -6.0, 0.95); palm(1.35, -6.0, 1.0); const s = slate(0, 1.22, -4.3, 0.12); s.scale.setScalar(1.3); bx(1.3, 0.86, 0.6, '#3c98a8', 0, 0.43, -4.5); lamp('#fff8f0', 5, 6, 0, 2.3, -2.8); return { s }; });
const N2 = T('2', '#e24050', '#ffffff', 0.85, 130);
const E2 = set(() => { back('#2c3c9c', '#24307c'); for (let i = 0; i < 9; i++) { const q = ring(0.5 + i * 0.35, 0.02, gl('#4458c0'), 0, 1.0, -6.85); } const tb = grp(0, 0, -5.0); cyl(1.15, 1.25, 0.3, '#e8ecf8', 0, 0.15, 0, tb, 48); cyl(1.17, 1.17, 0.05, '#40d0f0', 0, 0.31, 0, tb, 48); const c = race(YEL[0], 0, 0, 0, YEL[1], 1.0); tb.add(c); c.position.y = 0.33; const sp = spark(14, ['#ffe060', '#60e0ff', '#ffffff']); lamp('#f4f8ff', 8, 6, 0, 2.3, -2.8); return { tb, sp }; });
const F1 = set(() => { back('#b8482c', '#943820'); for (let i = 0; i < 12; i++) { const q = bx(0.12, 7, 0.02, gl('#d06040'), 0, 1.3, -6.85); q.rotation.z = i * Math.PI / 12; } const c = race(YEL[0], 0.5, -5.5, -0.5, YEL[1], 1.05); const p = hero(-0.5, -4.5, 0.25); const r = [reel(-0.98, 2.2, -5.4, 0.28, '#b8482c'), reel(0.98, 2.2, -5.4, 0.28, '#b8482c')]; lamp('#fff4e8', 7, 6, 0, 2.3, -2.8); return { c, p, r }; });
const TT = T('○○○○・○○○○ ？？', PAPER, INK, 1.0, 74);
const F2 = set(() => { back('#4c8090', '#3c6878'); for (const s of [-1, 1]) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 14, 36), M('#14161a')), s * 0.9, 1.3, -5.3); } const ws = [-1, 1].map(s => { const g = grp(s * 0.9, 1.3, -5.3); for (let i = 0; i < 5; i++) { const q = bx(0.07, 0.54, 0.06, '#d8dce4', 0, 0, 0, 0, g); q.rotation.z = i * Math.PI / 5; } cyl(0.08, 0.08, 0.1, '#e0343c', 0, 0, 0, g, 20).rotation.x = Math.PI / 2; return g; }); const pl = grp(0, 1.3, -4.6); bx(1.3, 0.72, 0.05, '#ffffff', 0, 0, 0, 0, pl); bx(1.22, 0.64, 0.02, '#2c6cb0', 0, 0, 0.025, 0, pl); bx(1.16, 0.58, 0.02, '#fff8e0', 0, 0, 0.035, 0, pl); for (const s of [-1, 1]) for (const k of [-1, 1]) sph(0.025, '#8c98a8', s * 0.52, k * 0.23, 0.05, pl); const sm = smoke(12, '#c8d8e0', 0.4); lamp('#f0f8ff', 7, 6, 0, 2.3, -2.8); return { ws, pl, sm }; });
const PX = [T('？', '#fff8e0', '#e0343c', 0.95, 130), T('？', '#fff8e0', '#e0343c', 0.95, 130)];
const VIEWS = [
  V(A1, '#241848', 1.4, 1.2, (c) => { run(A1.l, c, 10); A1.a.position.set(Math.sin(c * 1.2) * 0.06, 0.04, -5.1 + Math.sin(c) * 0.12); A1.a.rotation.y = 0.28 + Math.sin(c * 1.4) * 0.05; A1.b.position.set(-0.95, 0.04, -7.6 - Math.min(c, 4) * 0.35); A1.d.position.set(1.0, 0.04, -8.0 - Math.min(c, 4) * 0.3); fall(A1.ms, c, 0, 0.5, 2.3, -4.7, 2.8, 0.26); }, 1.3),
  V(A2, '#1c2040', 1.3, 1.0, (c) => { const m = Math.sin(c * 9); A2.ps.forEach(({ r, u }, i) => { const k = i ? m < 0 : m > 0; r.material.color.set(k ? '#ff6070' : '#702030'); u.material.color.set(k ? '#204080' : '#60b0ff'); }); A2.L[0].intensity = m > 0 ? 8 : 1; A2.L[1].intensity = m > 0 ? 1 : 8; const k = ease(clamp(c / 0.5)); arms(A2.p, -2.75 * k, -2.75 * k); A2.p.userData.arms[0].rotation.z = -0.25; A2.p.userData.arms[1].rotation.z = 0.25; nod(A2.p, 0, Math.sin(c * 2.4) * 0.5); }, 1.35),
  V(B1, '#3c7c84', 1.1, 1.0, (c) => { const k = Math.sin(c * 5); arms(B1.p, -0.3, -1.3 + k * 0.12); nod(B1.p, 0.15, 0.25); B1.w.position.set(-0.05, 1.28 + k * 0.05, -4.15); B1.w.rotation.z = -0.5 + k * 0.25; }),
  V(B2, '#2c4c84', 1.15, 1.0, (c) => { B2.w.rotation.z = Math.sin(c * 2.4) * 0.7; B2.w.position.y = 1.4 + Math.sin(c * 2) * 0.03; arms(B2.b, -1.35, -1.35); nod(B2.b, 0, 0.1); arms(B2.p, 0.05, 0.05); nod(B2.p, 0.05, Math.sin(c * 1.6) * 0.25); B2.ar.forEach((a, i) => { const u = (c * 0.7 + i / 3) % 1; a.position.set(-0.55 + u * 1.1, 2.2, -4.5); a.scale.setScalar(Math.sin(u * Math.PI) * 0.7 + 0.01); }); }),
  V(C1, '#70c8e0', 1.0, 1.0, (c) => { arms(C1.p, -0.15, -1.5); C1.p.userData.arms[1].rotation.z = -0.1; C1.g1.position.set(0.02, 1.66 + Math.sin(c * 2) * 0.02, -3.9); nod(C1.p, 0, Math.sin(c * 1.2) * 0.25); }),
  V(C2, '#481c34', 1.25, 1.0, (c) => { arms(C2.p, -0.8, -0.8); C2.p.userData.arms[0].rotation.z = -0.3; C2.p.userData.arms[1].rotation.z = 0.3; nod(C2.p, 0.1, Math.sin(c * 1.3) * 0.2); C2.s.position.y = Math.sin(c * 1.5) * 0.04 + 0.02; fall(C2.ms, c, 0, 1.0, 2.5, -4.9, 2.6, 0.22); }),
  V(D1, '#f0a050', 1.05, 1.0, (c) => { const k = ease(clamp(c / 0.4)); arms(D1.a, -0.2, -2.0 * k); arms(D1.b, -2.0 * k, -0.2); const q = Math.max(0, Math.sin(c * 3)); D1.a.userData.arms[1].rotation.z = -0.1 * q; D1.b.userData.arms[0].rotation.z = 0.1 * q; nod(D1.a, 0, 0.35); nod(D1.b, 0, -0.35 + Math.sin(c * 2) * 0.05); const u = (c * 0.7) % 2, v = u < 1 ? u : 2 - u; D1.k.forEach((q, i) => { arms(q, -1.4, -1.4); nod(q, -0.1, 0); }); D1.bl.position.set(-0.22 + v * 0.44, 1.05 + Math.sin(v * Math.PI) * 0.75, -6.0); }),
  V(D2, '#3c6c9c', 1.1, 1.0, (c) => { D2.b.userData.arms[1].rotation.x = -1.3; nod(D2.b, 0.3, Math.sin(c * 1.2) * 0.3); arms(D2.p, -0.15, -0.15); arms(D2.q, -0.15, -0.15); nod(D2.p, 0, 0.35 * Math.max(0, Math.sin(c * 1.8))); nod(D2.q, 0, -0.35 * Math.max(0, Math.sin(c * 1.8))); }, 1.5),
  V(E1, '#f8a0b0', 1.0, 1.0, (c) => { E1.s.userData.clap(c); return () => at(Y, 0, 2.28, -4.3, (c - 0.6) / 0.3); }),
  V(E2, '#2c3c9c', 1.2, 1.05, (c) => { E2.tb.rotation.y = 0.5 + c * 0.7; E2.sp.forEach((m, i) => { const u = (c * 0.8 + i / 14) % 1, a = i * 2.4; m.position.set(Math.sin(a) * (0.9 + u * 0.5), 1.1 + Math.cos(a) * (0.7 + u * 0.4), -6.0); m.rotation.z = -a; m.scale.setScalar(1 - u + 0.01); }); return () => at(N2, 0, 2.2, -4.4, (c - 0.8) / 0.3); }, 1.25),
  V(F1, '#b8482c', 1.1, 1.0, (c) => { arms(F1.p, -0.15, -2.4 + Math.sin(c * 5) * 0.15); F1.p.userData.arms[1].rotation.z = -0.15; nod(F1.p, 0, 0.1 + Math.sin(c * 1.5) * 0.15); F1.r.forEach((r, i) => { r.rotation.z = (i ? 1 : -1) * c * 1.4; }); }),
  V(F2, '#4c8090', 1.1, 1.0, (c) => { F2.ws.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * c * 7; }); F2.pl.rotation.z = Math.sin(c * 1.6) * 0.03; F2.sm.forEach((m, i) => { const u = (c * 0.7 + i / 12) % 1, s = i % 2 ? 1 : -1; m.position.set(s * (0.9 + u * 0.35), 0.75 + u * 0.55 + (i % 3) * 0.06, -5.0); m.scale.setScalar(0.5 + u * 1.2); m.material.opacity = 0.35 * (1 - u); }); return () => { at(TT, 0, 2.3, -4.1, (c - 0.3) / 0.3); PX.forEach((s, i) => at(s, (i ? 1 : -1) * 0.26, 1.28, -4.45, (c - 0.7 - i * 0.3) / 0.25)); }; }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0,3.2];
const LABELS = ['夜の街の、レース', '勝った直後に、逮捕', 'もと警官の、男', 'ほしいのは、運転の腕', '表の顔は、貿易商', '裏の顔は、組織のボス', '相棒は、幼なじみ', '運転手として、もぐりこむ', '2003年の、アメリカ映画', 'シリーズの、2作目', '前作から続く、主演', '最後は、2文字'];
const SUBS = [
  [1.0, 4.6, '夜の街で開かれる、車のレース。<br>勝った男は、賞金を手にする。'],
  [4.6, 9.0, 'その直後、警察につかまった。<br>でもそれは、仕組まれた逮捕。'],
  [9.2, 13.2, '彼は、もともと警官だった。<br>今はレースで、金をかせぐ。'],
  [13.2, 17.0, '警察がほしいのは、運転の腕。<br>おとり捜査に、もどれと言う。'],
  [17.2, 21.0, '海と太陽の街に暮らす、大物。<br>表の顔は、貿易商。'],
  [21.0, 25.0, 'でも、裏の顔は組織のボス。<br>汚れた金を、動かしている。'],
  [25.2, 29.0, '相棒に選んだのは、幼なじみ。<br>前科のある、ワケありの男。'],
  [29.0, 33.0, '二人は、運転手としてやとわれ<br>ボスのもとに、もぐりこむ。'],
  [33.2, 37.4, '2003年の、アメリカ映画。<br>舞台は、フロリダ州マイアミ。'],
  [37.4, 41.8, '世界で人気の、カーアクション。<br>そのシリーズの、2作目。'],
  [42.2, 45.6, '前作に続いて、主演をつとめる<br>ポール・ウォーカー。'],
  [45.6, 49.0, 'シリーズ名の、あとにつくのは<br>英語1文字と、数字1文字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ワイルド・スピードX2。'],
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
    id: 'q332', v2: true, answer: 'ワイルド・スピードX2',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 33210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '夜の街で開かれる、車のレース。勝った男は、賞金を手にする。': 'よるのまちでひらかれる、くるまのレース。かったおとこは、しょうきんをてにする。', 'その直後、警察につかまった。でもそれは、仕組まれた逮捕。': 'そのちょくご、けいさつにつかまった。でもそれは、しくまれたたいほ。', '彼は、もともと警官だった。今はレースで、金をかせぐ。': 'かれは、もともとけいかんだった。いまはレースで、かねをかせぐ。', '警察がほしいのは、運転の腕。おとり捜査に、もどれと言う。': 'けいさつがほしいのは、うんてんのうで。おとりそうさに、もどれという。', '海と太陽の街に暮らす、大物。表の顔は、貿易商。': 'うみとたいようのまちにくらす、おおもの。おもてのかおは、ぼうえきしょう。', 'でも、裏の顔は組織のボス。汚れた金を、動かしている。': 'でも、うらのかおは、そしきのボス。よごれたかねを、うごかしている。', '相棒に選んだのは、幼なじみ。前科のある、ワケありの男。': 'あいぼうにえらんだのは、おさななじみ。ぜんかのある、わけありのおとこ。', '二人は、運転手としてやとわれボスのもとに、もぐりこむ。': 'ふたりは、うんてんしゅとしてやとわれ、ボスのもとに、もぐりこむ。', '2003年の、アメリカ映画。舞台は、フロリダ州マイアミ。': 'にせんさんねんの、アメリカえいが。ぶたいは、フロリダしゅう、マイアミ。', '世界で人気の、カーアクション。そのシリーズの、2作目。': 'せかいでにんきの、カーアクション。そのシリーズの、にさくめ。', '前作に続いて、主演をつとめるポール・ウォーカー。': 'ぜんさくにつづいて、しゅえんをつとめる、ポール・ウォーカー。', 'シリーズ名の、あとにつくのは英語1文字と、数字1文字。': 'シリーズめいの、あとにつくのは、えいごいちもじと、すうじいちもじ。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、ワイルド・スピードX2。': 'こたえは、ワイルド・スピード、エックスツー。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\n夜の街で開かれる、車のレース。勝った男は賞金を手にして、その直後に警察につかまった。\nでもそれは、仕組まれた逮捕。警察には、別のねらいがあった。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ワイルドスピード', 'UNEXT', 'カーアクション', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'ワイルド・<br>スピードX2', info: 'U-NEXT｜アメリカ映画・108分', answerSize: 130 });
