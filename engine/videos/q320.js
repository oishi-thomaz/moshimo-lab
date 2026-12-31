import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #320 エルピス—希望、あるいは災い—（ドラマ・日本・関西テレビ制作 フジテレビ系・2022年10月24日〜12月26日・全10話。U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/erupisu-xi-wang-aruihazai-i（定額：U-NEXT）と Filmarks の配信欄（U-NEXT ほか見放題）で2026/12/31確認。
//   Filmarks 4.1・レビュー29,602件 filmarks.com/dramas/12499/17241。目安の3万件に約400件足りないが、3万件以上のドラマで条件に合うものはもう出し終えているので、いちばん近い話題作として入れる）
// 確かめた事実（2026/12/31）：
//   ・filmarks.com/dramas/12499/17241（1話のあらすじ）：かつてニュース番組のサブキャスターを務めた人気アナウンサーが、週刊誌に写真を撮られて降板。いまは深夜の情報番組のコーナー担当。
//     新米ディレクターから、ある連続殺人事件の死刑囚が冤罪かもしれないと相談される。事件は何年も前で、刑も確定している
//   ・ja.wikipedia.org エルピス-希望、あるいは災い-：放送期間。主演 長澤まさみ。エースの座から転落した主人公が、冤罪事件の真相究明の中で失った自分の価値を取り戻していく。
//     実在の数件の冤罪事件から着想を得たフィクション。タイトルはギリシャ神話で パンドラの箱 に残されたとされるもの
// 構成：1 後輩の相談・犯人は無実かも → 2 局のエースだったアナウンサー・降板 → 3 深夜番組・終わったはずの事件 → 4 新米ディレクター・真相を追う → 5 2022年・テレビ局・主演・実在の事件から着想 → 6 決め手：冤罪・パンドラの箱
// 真犯人・結末は言わない。人物名は出さない。番組名・局のロゴ・ポスターの構図・俳優の顔は使わない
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
const SHE = LADY('#e8e4f0', { hair: '#2c201c', pants: '#34405c' }), KID = MAN('#e0a040', { hair: '#4a3020', pants: '#3a4456' }), BK = '#1c1824';
const win = (x, y, z, w, h) => { bx(w + 0.12, h + 0.12, 0.06, '#5a6480', x, y, z); bx(w, h, 0.03, gl('#1a2450'), x, y, z + 0.04); for (let i = 0; i < 16; i++) bx(0.07, 0.1, 0.01, gl(['#ffe0a0', '#ffd070', '#a8d0ff'][i % 3]), x - w / 2 + 0.12 + ((i * 0.618) % 1) * (w - 0.24), y - h / 2 + 0.12 + ((i * 0.37) % 0.62) * h, z + 0.06); bx(0.04, h, 0.03, '#5a6480', x, y, z + 0.07); };
const photo = (x, y, z, c, par = G) => { const g = grp(x, y, z, 0, par); bx(0.42, 0.5, 0.02, '#f8f4ec', 0, 0, 0, 0, g); bx(0.34, 0.34, 0.01, c, 0, 0.05, 0.015, 0, g); sph(0.075, '#20242e', 0, 0.1, 0.02, g).scale.z = 0.2; const b = sph(0.13, '#20242e', 0, -0.06, 0.02, g); b.scale.set(1, 0.6, 0.12); return g; };
const string = (a, b, z) => { const q = bx(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.018, 0.012, gl('#ff4050'), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); q.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); return q; };
const A1 = set(() => { room(6, 8, '#4c5878', '#3a4258', -6.4); win(0, 2.0, -6.25, 1.9, 1.3); table(-0.1, -4.6, 1.9, 0.6, '#8a6a50', 0.72); const a = pp(SHE, -0.72, -4.9, 0.75), b = pp(KID, 0.72, -4.9, -0.75); const f = grp(0.02, 1.32, -4.45); bx(0.44, 0.56, 0.05, '#d8a850', 0, 0, 0, 0, f); bx(0.32, 0.2, 0.01, '#fff8e8', 0, 0.08, 0.03, 0, f); for (let i = 0; i < 2; i++) bx(0.24, 0.025, 0.01, '#5a6070', 0, 0.12 - i * 0.07, 0.04, 0, f); bx(0.3, 0.07, 0.01, gl('#e03040'), 0, -0.15, 0.03, 0, f); const L = lamp('#ffd890', 4, 4, 0, 1.5, -4.1); laptop(-0.7, -4.5, 0.3); lamp('#dfe8ff', 5, 6, 0, 2.4, -2.8); return { a, b, f, L }; });
const Q1 = T('？', '#e24050', '#ffffff', 0.55, 110);
const A2 = set(() => { back('#3c3444', '#2c2834'); bx(2.7, 1.9, 0.08, '#b08050', 0, 1.62, -5.0); bx(2.82, 0.08, 0.1, '#6a4830', 0, 2.6, -5.0); bx(2.82, 0.08, 0.1, '#6a4830', 0, 0.65, -5.0); const P = [[-0.92, 2.12], [0.92, 2.15], [-0.95, 1.2], [0.95, 1.18]]; const h = P.map((p, i) => photo(p[0], p[1], -4.93, ['#90a8c0', '#a8b890', '#c0a090', '#a090b8'][i])); const c = photo(0, 1.68, -4.9, '#d8c070'); c.scale.setScalar(1.7); const ss = P.map(p => string([0, 1.7], p, -4.915)); for (const [x, y] of P) sph(0.035, gl('#ff4050'), x, y + 0.22, -4.88); lamp('#ffe0b0', 6, 5, 0, 2.3, -3.2); return { c, ss }; });
const B1 = set(() => { bx(14, 9, 0.2, '#28508c', 0, 3, -7); bx(80, 0.05, 30, '#203c6c', 0, 0.02, -10); for (let i = 0; i < 7; i++) bx(0.24, 4, 0.05, gl(i % 2 ? '#3468b0' : '#4c88d0'), -2.1 + i * 0.7, 2, -6.8); disc(0.95, gl('#7cc0f0'), 0, 1.75, -6.6); ring(1.0, 0.04, gl('#ffffff'), 0, 1.75, -6.5); const p = pp(LADY('#f4f0f8', { hair: '#2c201c', pants: '#34405c' }), 0, -4.5, 0, 0.12); bx(2.2, 0.75, 0.6, '#e8eef8', 0, 0.38, -4.0); bx(2.3, 0.07, 0.7, '#3a78d0', 0, 0.8, -4.0); bx(2.0, 0.1, 0.02, gl('#e24050'), 0, 0.5, -3.68); for (const s of [-1, 1]) { const l = grp(s * 1.05, 2.42, -4.6); bx(0.3, 0.2, 0.2, '#2c303c', 0, 0, 0, 0, l); disc(0.09, gl('#fff8d8'), 0, 0, 0.11, l); } const pa = bx(0.4, 0.02, 0.26, '#ffffff', 0, 0.86, -3.85); lamp('#fff4e8', 6, 6, 0, 2.2, -2.8); return { p, pa }; });
const FX = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), gl('#ffffff', 0.9)); return m; });
const B2 = set(() => { back('#4a3c60', '#3a3050'); const p = pp(SHE, 0, -4.5, 0, 0.06); const cs = [[-0.92, 1.75], [0.95, 1.95], [-0.98, 1.15], [0.98, 1.2]].map(([x, y]) => { const g = grp(x, y, -4.3, x > 0 ? 1.1 : -1.1); bx(0.36, 0.25, 0.18, '#7c84a0', 0, 0, 0, 0, g); bx(0.14, 0.08, 0.1, '#7c84a0', 0, 0.16, 0, 0, g); const l = cyl(0.09, 0.09, 0.12, '#2c3040', 0, 0, -0.13, g); l.rotation.x = Math.PI / 2; return g; }); FX.forEach(f => G.add(f)); const mg = grp(0, 2.4, -4.6); lamp('#ffe8f0', 5, 6, 0, 2.2, -2.8); const L = lamp('#ffffff', 0, 7, 0, 1.8, -3.0); return { p, cs, L, mg }; });
const C1 = set(() => { bx(14, 9, 0.2, '#6a3478', 0, 3, -7); bx(80, 0.05, 30, '#4c2860', 0, 0.02, -10); for (let i = 0; i < 9; i++) star(['#ffd050', '#ff80b0', '#70d8e8'][i % 3], -1.7 + i * 0.42, 1.0 + ((i * 0.618) % 1) * 1.6, -6.7, G, 0.18); const bl = bulbs(-5.6, 2.62, 3.0, 9); const p = pp(SHE, -0.38, -4.4, 0.1, 0.12); const fl = grp(0.12, 1.55, -4.05); bx(0.5, 0.36, 0.03, '#fff4d0', 0, 0, 0, 0, fl); star('#ff70a0', 0, 0, 0.025, fl).scale.setScalar(1.1); const ck = clockFace(0.36, 0.85, 1.95, -4.9); ck.userData.set(Math.PI * 24 + Math.PI * 2 * 1); lamp('#ffe0f4', 5, 6, 0, 2.2, -2.8); return { p, fl, bl, ck }; });
const C2 = set(() => { room(6, 8, '#5c5a54', '#46443e', -6.4); for (let r = 0; r < 3; r++) { bx(2.7, 0.07, 0.6, '#7a6248', 0, 0.62 + r * 0.72, -5.4); for (let k = 0; k < 4; k++) { if (r === 1 && k === 1) continue; const c = ['#a88c60', '#98805c', '#b49868'][(r + k) % 3]; bx(0.55, 0.46, 0.46, c, -0.98 + k * 0.65, 0.9 + r * 0.72, -5.35); bx(0.3, 0.14, 0.01, '#f0e8d4', -0.98 + k * 0.65, 0.9 + r * 0.72, -5.11); } } for (const s of [-1, 1]) bx(0.07, 2.6, 0.6, '#6a543c', s * 1.35, 1.3, -5.4); const b = grp(-0.33, 1.62, -5.0); bx(0.55, 0.46, 0.46, '#c8a060', 0, 0, 0, 0, b); bx(0.34, 0.16, 0.01, gl('#e03848'), 0, 0, 0.24, 0, b); const d = dots(22, ['#e8dcc0'], 0.016); const L = lamp('#ffe0a0', 7, 4, -0.3, 1.8, -4.0); lamp('#fff0dc', 3, 6, 0, 2.2, -2.8); return { b, d, L }; });
const D1 = set(() => { room(6, 8, '#7898a8', '#5c7480', -6.4); bx(1.1, 0.8, 0.05, '#f4f8fc', -0.7, 2.0, -6.2); for (let i = 0; i < 6; i++) bx(0.24, 0.2, 0.02, ['#ffd860', '#ff9090', '#90d8b0'][i % 3], -1.05 + (i % 3) * 0.34, 2.16 - Math.floor(i / 3) * 0.3, -6.16); const p = pp(KID, 0.15, -4.2, -0.1, 0.13); bx(0.03, 0.4, 0.01, '#3a78d0', -0.09, 1.28, 0.147, 0, p); bx(0.03, 0.4, 0.01, '#3a78d0', 0.09, 1.28, 0.147, 0, p); bx(0.2, 0.14, 0.01, '#ffffff', 0, 1.04, 0.15, 0, p); const b = [0, 1, 2].map(i => bx(0.05, 0.22, 0.02, gl('#ffd040'), 0, 0, 0)); lamp('#fff4e4', 5, 6, 0, 2.2, -2.8); return { p, b }; });
const TA = [T('お願いします', '#ffffff', '#2c3a50', 0.62), T('え…', BK, '#ffffff', 0.5)];
const D2 = set(() => { bx(30, 18, 0.2, gl('#1c2c50'), 0, 5, -24); bx(80, 0.05, 50, '#2c3c50', 0, 0.02, -20); for (let i = 0; i < 9; i++) { const x = -3 + i * 0.75, h = 2.2 + (i % 3) * 0.5; cone(0.5, h, ['#20443c', '#1a3a38', '#28503f'][i % 3], x, h / 2, -8 - (i % 2), 8); } const a = pp(SHE, -0.45, -4.3, 0.25), b = pp(KID, 0.5, -4.5, -0.1); const t = grp(0.02, 1.15, -4.0); const tb = cyl(0.05, 0.07, 0.24, '#e8e8f0', 0, 0, 0, t, 14); tb.rotation.x = Math.PI / 2; const be = cone(0.24, 1.0, gl('#fff0b0', 0.3), 0, -0.1, 0.55, 20, t); be.rotation.x = -Math.PI / 2 + 0.2; stars(20, 3, 6, -20, 10); lamp('#ffeac0', 5, 5, 0, 1.6, -3.0); return { a, b, t }; });
const Y = T('2022', GOLD, INK, 0.95, 110);
const E1 = set(() => { sky('#88c4e8', '#9cb4a8'); city(-12, [2.6, 3.2, 2.4, 3.0, 2.2, 3.4, 2.6], ['#a8c0d0', '#98b4c8', '#b4c8d4'], '#f4fcff', 1.1); bx(1.5, 1.35, 0.9, '#f0ece4', 0, 0.68, -5.4); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) bx(0.2, 0.24, 0.02, '#4888c0', -0.54 + k * 0.27, 0.35 + r * 0.38, -4.94); bx(1.6, 0.08, 1.0, '#d05050', 0, 1.38, -5.4); const tw = grp(0.35, 1.42, -5.4); for (const s of [-1, 1]) { const l = bx(0.04, 0.9, 0.04, '#e24838', s * 0.09, 0.42, 0, 0, tw); l.rotation.z = s * 0.1; } for (let i = 0; i < 3; i++) bx(0.24 - i * 0.05, 0.03, 0.03, '#f4f4f4', 0, 0.18 + i * 0.24, 0, 0, tw); sph(0.05, gl('#ff4040'), 0, 0.9, 0, tw); const d = grp(-0.4, 1.68, -5.3); const ds = add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, 0, 1.2), new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide })), 0, 0, 0, 0, d); ds.rotation.x = -2.2; cyl(0.03, 0.05, 0.3, '#8a94a0', 0, -0.15, 0, d); const w = [0, 1, 2].map(() => ring(0.2, 0.014, gl('#ff8050', 0.8), 0.35, 2.32, -5.3)); return { d, w }; });
const E2 = set(() => { back('#a86a30', '#8a5428'); disc(1.3, gl('#c88440'), 0, 1.5, -6.8); const s = slate(-0.5, 1.72, -4.4, 0.2); s.scale.setScalar(1.25); bx(2.1, 0.62, 0.8, '#5a3c2c', 0, 0.31, -4.6); const n = [0, 1, 2].map(i => { const g = grp(0.55 + (i - 1) * 0.12, 0.98 + i * 0.34, -4.4 + i * 0.05); bx(0.86, 0.6, 0.03, '#f4f0e4', 0, 0, 0, 0, g); bx(0.74, 0.1, 0.01, '#2c2c34', 0, 0.2, 0.02, 0, g); bx(0.3, 0.3, 0.01, '#a0a4ac', -0.2, -0.05, 0.02, 0, g); for (let k = 0; k < 4; k++) bx(0.32, 0.025, 0.01, '#8a8c94', 0.2, 0.07 - k * 0.08, 0.02, 0, g); return g; }); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { s, n }; });
const F1 = set(() => { back('#24385c', '#1c2c4a'); const sp = cone(1.5, 3.6, gl('#a0c8ff', 0.14), 0, 1.8, -5.6, 24); const g = grp(0, 0, -4.5); cyl(0.35, 0.42, 0.12, '#c89838', 0, 0.62, 0, g, 28); cyl(0.045, 0.06, 1.5, '#e0b048', 0, 1.36, 0, g); sph(0.08, '#f0c860', 0, 2.14, 0, g); const bm = grp(0, 2.02, 0, 0, g); bx(1.7, 0.06, 0.06, '#e0b048', 0, 0, 0, 0, bm); const pn = [-1, 1].map(s => { const q = grp(s * 0.82, 2.02, 0, 0, g); for (const k of [-1, 1]) { const l = bx(0.012, 0.62, 0.012, '#f0d890', k * 0.14, -0.3, 0, 0, q); l.rotation.z = k * 0.45; } const c = cyl(0.34, 0.2, 0.1, '#e0b048', 0, -0.62, 0, q, 28); return q; }); const b = bx(0.24, 0.2, 0.2, '#303848', 0, -0.46, 0, 0, pn[0]); const h = heart(0.14, '#ff6070', 0, -0.42, 0, pn[1]); bx(2.2, 0.56, 0.9, '#6a4838', 0, 0.28, -4.5); lamp('#e8f0ff', 6, 6, 0, 2.2, -2.8); return { bm, pn, h }; });
const TT = T('○○○○', PAPER, INK, 1.0, 100);
const F2 = set(() => { back('#3c2850', '#2c1e40'); bx(1.9, 0.6, 0.9, '#58406c', 0, 0.3, -4.5); const b = grp(0, 0.6, -4.45); bx(1.0, 0.56, 0.66, '#8a5a30', 0, 0.28, 0, 0, b); for (const s of [-1, 1]) bx(0.08, 0.58, 0.68, '#e0b048', s * 0.4, 0.28, 0, 0, b); bx(0.18, 0.2, 0.04, '#f0c860', 0, 0.38, 0.35, 0, b); const l = grp(0, 0.56, -0.33, 0, b); bx(1.04, 0.1, 0.68, '#9a6838', 0, 0.05, 0.33, 0, l); const gw = cone(0.75, 1.3, gl('#ffe890', 0.28), 0, 1.45, -4.5, 24); gw.rotation.x = Math.PI; const st = star('#fff0a0', 0, 1.6, -4.1, G, 0.2); const bad = smoke(9, '#8a60b0', 0.5); const pt = dots(14, ['#fff0a0', '#ffd860'], 0.022); const L = lamp('#ffe080', 7, 5, 0, 1.5, -3.8); lamp('#f0e0ff', 4, 6, 0, 2.2, -2.8); return { l, st, bad, pt, L }; });
const VIEWS = [
  V(A1, '#4c5878', 1.1, 0.95, (c) => { const k = ease(clamp((c - 0.1) / 0.8)); A1.f.position.set(lerp(0.3, 0.02, k), 1.36 + Math.sin(c * 2.4) * 0.03, -4.4); A1.f.rotation.z = Math.sin(c * 1.8) * 0.06; A1.L.intensity = 3.5 + Math.sin(c * 4) * 1.2; arms(A1.b, -1.25, -1.25); nod(A1.b, 0.15 + Math.max(0, Math.sin(c * 2)) * 0.2); nod(A1.a, 0.1, Math.sin(c * 1.5) * 0.12); arms(A1.a, -0.2, -0.7); return () => at(Q1, -0.72, 2.42, -4.4, (c - 0.9) / 0.25); }),
  V(A2, '#3c3444', 1.15, 1.0, (c) => { A2.c.rotation.z = Math.sin(c * 1.6) * 0.05; A2.ss.forEach((q, i) => { q.visible = c > 0.3 + i * 0.35; }); return () => at(Q1, 0, 1.74, -4.6, (c - 1.6) / 0.25); }),
  V(B1, '#28508c', 1.15, 1.1, (c) => { arms(B1.p, -0.75, -0.75); nod(B1.p, 0.05 + Math.sin(c * 3) * 0.05, Math.sin(c * 1.3) * 0.12); B1.p.position.y = 0.06; }),
  V(B2, '#4a3c60', 1.05, 0.9, (c) => { const k = ease(clamp((c - 0.3) / 0.8)); arms(B2.p, -0.4 - k * 1.7, -0.4 - k * 1.7); B2.p.userData.arms[0].rotation.z = 0.35 * k; B2.p.userData.arms[1].rotation.z = -0.35 * k; nod(B2.p, 0.25 * k, Math.sin(c * 1.6) * 0.3); let s = 0; FX.forEach((f, i) => { const u = (c * 1.3 + i * 0.29) % 1, v = u < 0.4 ? 1 - u / 0.4 : 0; s += v; const q = B2.cs[i].position; f.position.set(q.x + (q.x > 0 ? -0.2 : 0.2), q.y + 0.1, q.z + 0.15); f.scale.setScalar(0.2 + v * 1.5); f.material.opacity = v * 0.9; }); B2.L.intensity = s * 5; }),
  V(C1, '#6a3478', 1.15, 1.05, (c) => { spr(C1.bl, c); arms(C1.p, -0.2, -1.3 + Math.sin(c * 2.5) * 0.08); C1.p.userData.arms[0].rotation.x = -1.1; nod(C1.p, 0.08, Math.sin(c * 1.4) * 0.15); C1.fl.rotation.z = Math.sin(c * 2.5) * 0.08; C1.ck.userData.set(Math.PI * 2 * (1 + c * 0.04)); }),
  V(C2, '#5c5a54', 0.95, 0.85, (c) => { const k = ease(clamp((c - 0.4) / 1.4)); C2.b.position.z = -5.3 + k * 0.75; C2.b.rotation.z = Math.sin(c * 5) * 0.02 * k; C2.b.position.y = 1.62; C2.d.forEach((m, i) => { const u = (c * 0.12 + i * 0.618) % 1; m.position.set(((i * 0.7548) % 1 - 0.5) * 2.4 + Math.sin(c + i) * 0.1, 0.8 + u * 1.7, -4.4 - (i % 3) * 0.3); }); }),
  V(D1, '#7898a8', 1.05, 1.0, (c) => { const k = Math.max(0, Math.sin(c * 1.7)); D1.p.rotation.x = k * 0.32; arms(D1.p, -1.4, -1.4); D1.p.userData.arms[0].rotation.z = 0.45; D1.p.userData.arms[1].rotation.z = -0.45; D1.b.forEach((m, i) => { const a = -0.7 + i * 0.7; m.position.set(0.15 + Math.sin(a) * 0.62, 2.0 + Math.cos(a) * 0.32, -4.3); m.rotation.z = -a; m.visible = Math.sin(c * 6) > -0.4; }); return () => { at(TA[0], -0.7, 1.5, -3.6, (c - 0.5) / 0.25); }; }),
  V(D2, '#1c2c50', 1.2, 0.95, (c) => { poseWalk(D2.a, c * 4.5, 0.6); poseWalk(D2.b, c * 4.5 + 1, 0.6); D2.a.userData.arms[1].rotation.x = -1.3; D2.t.rotation.y = Math.sin(c * 1.1) * 0.45; D2.t.position.y = 1.2 + Math.sin(c * 4.5) * 0.02; nod(D2.a, 0, Math.sin(c * 1.1) * 0.35); nod(D2.b, 0, Math.sin(c * 1.4 + 1) * 0.4); }),
  V(E1, '#88c4e8', 1.1, 1.1, (c) => { E1.d.rotation.y = Math.sin(c * 0.9) * 0.6; E1.w.forEach((r, i) => { const u = (c * 0.6 + i / 3) % 1; r.scale.setScalar(0.3 + u * 2.4); r.material.opacity = 0.9 * (1 - u); }); return () => at(Y, -0.55, 2.35, -4.2, (c - 0.6) / 0.3); }),
  V(E2, '#a86a30', 1.1, 1.05, (c) => { E2.s.userData.clap(c); E2.n.forEach((g, i) => { const k = easeB((c - 0.4 - i * 0.4) / 0.35); g.scale.setScalar(k); g.rotation.z = [0.1, -0.08, 0.05][i]; }); }),
  V(F1, '#24385c', 1.15, 1.05, (c) => { const a = Math.sin(c * 1.4) * 0.2; F1.bm.rotation.z = a; F1.pn.forEach((q, i) => { q.position.y = 2.02 + (i ? 1 : -1) * Math.sin(a) * 0.82; q.position.x = (i ? 1 : -1) * Math.cos(a) * 0.82; }); F1.h.scale.setScalar(0.15 + Math.sin(c * 5) * 0.012); }),
  V(F2, '#3c2850', 1.1, 1.0, (c) => { const k = ease(clamp((c + 0.1) / 0.7)); F2.l.rotation.x = -k * 1.75; F2.L.intensity = 3 + k * 5 + Math.sin(c * 5); F2.st.position.y = 1.55 + Math.sin(c * 2.2) * 0.06; F2.st.rotation.z = Math.sin(c * 1.5) * 0.3; F2.st.scale.setScalar(k * (1 + Math.sin(c * 4) * 0.08)); F2.bad.forEach((m, i) => { const u = clamp((c - 0.1 - i * 0.12) / 1.8); const a = i * 0.7 - 2.8; m.position.set(Math.sin(a) * u * 2.4, 1.2 + u * 1.5, -4.9); m.scale.setScalar((0.5 + u) * (1 - u) * 2 + 0.001); }); rise(F2.pt, c, 0, 1.2, -4.2, 0.8, 1.0, 1.1); return () => { at(TT, 0, 2.28, -4.0, (c - 1.4) / 0.3); }; }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['職場に来た、危ない相談', '犯人は、別にいる？', 'かつては、局のエース', '一枚の写真で、転落', '深夜番組の、すみっこ', '終わったはずの、事件', '新米ディレクターの、頼み', '二人で、真相を追う', '2022年の、日本のドラマ', '主演は、長澤まさみ', '冤罪を、追う物語', 'パンドラの箱に、残ったもの'];
const SUBS = [
  [1.0, 4.6, 'ある日、職場の後輩が<br>とんでもない相談を、持ちこむ。'],
  [4.6, 9.0, 'あの事件の、犯人は<br>無実かもしれない、と。'],
  [9.2, 13.2, '主人公は、アナウンサー。<br>かつては、局のエースだった。'],
  [13.2, 17.0, 'ところが、週刊誌に撮られ<br>ニュース番組を、おろされた。'],
  [17.2, 21.0, 'いまは、深夜の情報番組で<br>小さなコーナーを、担当。'],
  [21.0, 25.0, '事件は、もう何年も前。<br>とっくに、終わったはずだった。'],
  [25.2, 29.0, 'たのんできたのは、空気の<br>読めない、新米ディレクター。'],
  [29.0, 33.0, 'ためらいながらも、二人は<br>真相を、追いはじめる。'],
  [33.2, 37.4, '2022年の、日本のドラマ。<br>舞台は、テレビ局。'],
  [37.4, 41.8, '主演は、長澤まさみ。<br>実在の事件から、着想を得た。'],
  [42.2, 45.6, '冤罪の真相を、追いながら<br>失った自分を、取りもどす。'],
  [45.6, 49.0, 'タイトルは、ギリシャ神話から。<br>パンドラの箱に、残ったもの。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>エルピス。'],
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
    id: 'q320', v2: true, answer: 'エルピス—希望、あるいは災い—',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'mystery', seed: 32010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある日、職場の後輩がとんでもない相談を、持ちこむ。': 'あるひ、しょくばのこうはいが、とんでもないそうだんを、もちこむ。', 'あの事件の、犯人は無実かもしれない、と。': 'あのじけんの、はんにんは、むじつかもしれない、と。', '主人公は、アナウンサー。かつては、局のエースだった。': 'しゅじんこうは、アナウンサー。かつては、きょくのエースだった。', 'ところが、週刊誌に撮られニュース番組を、おろされた。': 'ところが、しゅうかんしにとられ、ニュースばんぐみを、おろされた。', 'いまは、深夜の情報番組で小さなコーナーを、担当。': 'いまは、しんやのじょうほうばんぐみで、ちいさなコーナーを、たんとう。', '事件は、もう何年も前。とっくに、終わったはずだった。': 'じけんは、もうなんねんもまえ。とっくに、おわったはずだった。', 'たのんできたのは、空気の読めない、新米ディレクター。': 'たのんできたのは、くうきのよめない、しんまいディレクター。', 'ためらいながらも、二人は真相を、追いはじめる。': 'ためらいながらも、ふたりは、しんそうを、おいはじめる。', '2022年の、日本のドラマ。舞台は、テレビ局。': 'にせんにじゅうにねんの、にほんのドラマ。ぶたいは、テレビきょく。', '主演は、長澤まさみ。実在の事件から、着想を得た。': 'しゅえんは、ながさわまさみ。じつざいのじけんから、ちゃくそうをえた。', '冤罪の真相を、追いながら失った自分を、取りもどす。': 'えんざいのしんそうを、おいながら、うしなったじぶんを、とりもどす。', 'タイトルは、ギリシャ神話から。パンドラの箱に、残ったもの。': 'タイトルは、ギリシャしんわから。パンドラのはこに、のこったもの。', 'このドラマ、わかった？': 'このドラマ、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、エルピス。': 'こたえは、エルピス。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'このドラマの': 'このドラマの' },
    caption: 'このドラマのタイトル、わかる？\nある日、職場の後輩がとんでもない相談を持ちこんできた。あの事件の犯人は、無実かもしれない。相談された主人公は、かつて局のエースだったアナウンサー。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', '日本ドラマ', 'ミステリードラマ', 'ドラマ好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'エルピス<span style="display:block;font-size:60px;margin-top:10px">—希望、あるいは災い—</span>', info: 'U-NEXT｜日本のドラマ・全10話', answerSize: 170 });
