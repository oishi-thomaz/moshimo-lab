import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #318 ゴールデンカムイ（実写映画・日本・2024年1月19日公開・128分・PG12。Netflix・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/golden-kamuy（定額：Prime Video・Disney+・Hulu・Netflix・U-NEXT）と Filmarks の配信欄で2026/12/30確認。
//   Filmarks 3.9・レビュー65,252件 filmarks.com/movies/102817）。続編の映画（2026年）も Netflix で見放題
// 確かめた事実（2026/12/30）：
//   ・eiga.com/movie/97036/：野田サトルの大ヒット漫画を実写映画化。明治末期の北海道。日露戦争を戦いぬいた男が、ある目的のため一獲千金を狙い山奥で砂金採りをするなか、莫大な金塊の存在を知る。
//     在処は暗号にした刺青を24人の囚人の体に彫って脱獄させた。野生のヒグマに襲われたところを少女に救われ、父の仇を討つ少女と行動をともにする。陸軍の中尉と、戦死したとされていた剣士も金塊を追う
//   ・ja.wikipedia.org：2024年1月19日公開・興行収入29.6億円。主演 山﨑賢人。続編はドラマと映画
// 構成：1 砂金をさがす男・金塊の話 → 2 戦争を生きぬいた男・ヒグマ → 3 少女・二人の旅立ち → 4 暗号・ほかの追っ手 → 5 2024年・明治の北海道・原作と主演 → 6 決め手：24人の囚人の刺青・題名の意味
// 金塊のゆくえ・後半の展開は言わない。人物名は出さない。登場人物の帽子・マフラー・顔の傷・民族衣装・刺青の図柄・ロゴ・ポスターの構図は使わない（刺青は汎用の線だけ）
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
const HE = MAN('#8a6a48', { hair: '#241c18', pants: '#4a4238' }), GIRL = { skin: '#f4d4b8', hair: '#241c20', shirt: '#4a6a78', pants: '#5a4a40', long: true };
const pine = (x, z, s, c = '#3c6a5c') => { const g = grp(x, 0, z); cyl(0.09, 0.12, 0.6, '#5a4030', 0, 0.3, 0, g, 10); for (let i = 0; i < 3; i++) { cone(0.62 - i * 0.15, 0.75, c, 0, 0.85 + i * 0.45, 0, 10, g); cone(0.4 - i * 0.1, 0.42, '#f0f6fa', 0, 1.04 + i * 0.45, 0, 10, g); } g.scale.setScalar(s); return g; };
const wood = () => { sky('#a8c4d8', '#e8f0f4'); for (const [x, r] of [[-4.5, 4.5], [1.5, 5.4], [6, 4.0]]) cone(r, r * 1.05, '#90acc4', x, r * 0.4, -21, 5); pine(-1.7, -7.6, 1.35); pine(1.8, -7.2, 1.25); pine(-0.6, -9.4, 1.4, '#4a7a6c'); pine(0.9, -10, 1.3, '#4a7a6c'); };
const flakes = (n = 34) => Array.from({ length: n }, (_, i) => sph(0.02 + (i % 3) * 0.008, gl('#ffffff'), 0, 0, 0));
const snowF = (l, c) => l.forEach((m, i) => { const u = (c * 0.16 + i * 0.618) % 1; m.position.set(((i * 0.7548776) % 1 - 0.5) * 3.4 + Math.sin(c + i) * 0.12, 3.2 - u * 3.2, -3.4 - (i % 5) * 0.6); });
const bar = (x, y, z, ry = 0, par = G, s = 1) => { const g = grp(x, y, z, ry, par); bx(0.42, 0.14, 0.2, '#ffc838', 0, 0.07, 0, 0, g); bx(0.34, 0.02, 0.14, '#ffe890', 0, 0.145, 0, 0, g); g.scale.setScalar(s); return g; };
const pile = (par, x, y, z, s = 1) => { const g = grp(x, y, z, 0, par); for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) bar((k - (2 - r) / 2) * 0.46, r * 0.16, 0, 0, g); g.scale.setScalar(s); return g; };
const glint = (n) => Array.from({ length: n }, () => star('#fffbd0', 0, 0, 0, G, 0.09));
const shine = (l, c, x, y, z, w, h) => l.forEach((m, i) => { const u = (c * 0.6 + i * 0.37) % 1; m.position.set(x + ((i * 0.618) % 1 - 0.5) * w, y + ((i * 0.7548) % 1 - 0.5) * h, z); m.rotation.z = c + i; m.scale.setScalar(Math.sin(u * Math.PI) + 0.001); });
const A1 = set(() => { wood(); bx(9, 0.05, 2.2, gl('#5aa8c8'), 0, 0.06, -4.6); for (let i = 0; i < 8; i++) sph(0.16 + (i % 3) * 0.05, '#8a94a0', -1.9 + i * 0.55, 0.08, i % 2 ? -5.9 : -3.6).scale.y = 0.6; const p = pp(HE, 0, -5.0, 0, 0.1); const pn = grp(0, 0.95, -4.35); const q = cyl(0.36, 0.24, 0.12, '#6a7480', 0, 0, 0, pn, 30); const w = cyl(0.31, 0.31, 0.02, gl('#78c0d8'), 0, 0.055, 0, pn, 30); const gd = Array.from({ length: 9 }, (_, i) => sph(0.028, gl('#ffd840'), Math.cos(i * 2.4) * 0.2, 0.08, Math.sin(i * 2.4) * 0.18, pn)); const s = glint(6), f = flakes(); lamp('#fff4e8', 4, 6, 0, 2.2, -2.8); return { p, pn, s, f }; });
const A2 = set(() => { back('#2c2838', '#3a3444'); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; const q = sph(0.75, '#4a4458', Math.cos(a) * 1.9, 0.4 + Math.sin(a) * 2.0, -6.0); q.scale.z = 0.6; } const g = pile(G, 0, 0.72, -4.4, 1.15); bx(2.0, 0.72, 0.8, '#5a4a48', 0, 0.36, -4.4); const L = lamp('#ffd060', 6, 6, 0, 1.9, -3.6); const s = glint(9); return { g, L, s }; });
const B1 = set(() => { bx(30, 18, 0.2, gl('#b87860'), 0, 5, -24); bx(80, 0.05, 50, '#6a5a50', 0, 0.02, -20); for (const [x, h, r] of [[-2.6, 1.6, 0.2], [2.4, 2.0, -0.2], [0.6, 1.1, 0.1]]) { cyl(0.07, 0.1, h, '#4a3a34', x, h / 2, -9, G, 8).rotation.z = r; } for (let i = 0; i < 7; i++) { const s = sph(0.36, '#8a7860', -1.5 + i * 0.5, 0.2, -5.6 + (i % 2) * 0.1); s.scale.set(1, 0.55, 0.7); } for (let i = 0; i < 6; i++) { const s = sph(0.34, '#94826a', -1.25 + i * 0.5, 0.52, -5.65); s.scale.set(1, 0.55, 0.7); } const p = pp(HE, 0, -4.3, 0, 0.09); bx(0.54, 0.1, 0.3, '#3a2c20', 0, 0.9, 0, 0, p); const st = bx(0.09, 0.9, 0.31, '#5a4430', 0, 1.17, 0, 0, p); st.rotation.z = 0.5; const m = smoke(10, '#5a4a48', 0.4), e = dots(12, ['#ffb060', '#ffd890'], 0.022); lamp('#ffe0c0', 5, 6, 0, 2.2, -2.8); return { p, m, e }; });
const B2 = set(() => { wood(); const b = grp(0.42, 0, -5.3, -0.35); const K = '#6a4a34', D = '#523824'; const bd = sph(0.62, K, 0, 1.15, 0, b); bd.scale.set(1, 1.35, 0.85); const bl = sph(0.42, '#8a6648', 0, 1.05, 0.36, b); bl.scale.set(0.9, 1.3, 0.6); for (const s of [-1, 1]) { const l = sph(0.28, D, s * 0.34, 0.3, 0.1, b); l.scale.set(0.9, 1.1, 1.1); } const ar = [-1, 1].map(s => { const a = grp(s * 0.55, 1.65, 0.1, 0, b); const q = sph(0.22, D, 0, 0.36, 0, a); q.scale.set(0.85, 2.0, 0.85); for (let i = 0; i < 3; i++) cone(0.035, 0.16, '#f4ecd8', -0.09 + i * 0.09, 0.82, 0.1, 8, a); return a; }); const h = grp(0, 2.08, 0.1, 0, b); sph(0.38, K, 0, 0, 0, h); for (const s of [-1, 1]) { sph(0.13, D, s * 0.28, 0.3, 0, h); sph(0.045, '#14100e', s * 0.14, 0.08, 0.34, h); const e = bx(0.13, 0.03, 0.02, '#14100e', s * 0.14, 0.17, 0.36, 0, h); e.rotation.z = -s * -0.4; } const sn = sph(0.19, '#a88460', 0, -0.08, 0.32, h); sph(0.06, '#14100e', 0, -0.01, 0.5, h); const mo = bx(0.2, 0.12, 0.04, '#8a2028', 0, -0.2, 0.44, 0, h); for (const s of [-1, 1]) cone(0.03, 0.08, '#ffffff', s * 0.07, -0.17, 0.47, 6, h).rotation.x = Math.PI; b.scale.setScalar(0.98); const p = who(HE, -0.72, -3.8, Math.PI - 0.5); p.scale.setScalar(0.72); const f = flakes(24); lamp('#fff0e0', 6, 7, 0, 2.4, -3.0); return { b, ar, h, p, f }; });
const C1 = set(() => { wood(); const p = pp(GIRL, 0, -4.1, 0.1, 0.09); p.scale.setScalar(0.92); bx(0.54, 0.08, 0.3, '#c8a050', 0, 0.95, 0, 0, p); bx(0.52, 0.3, 0.32, '#4a6a78', 0, 0.74, 0, 0, p); const bw = grp(0.5, 1.15, -3.75); const a = add(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 30, 2.4), M('#8a5a34')), -0.18, 0, 0, 0, bw); a.rotation.z = -1.2; bx(0.01, 0.92, 0.01, gl('#f8f4e8'), 0, 0, 0, 0, bw); const f = flakes(); lamp('#fff4e8', 4, 6, 0, 2.2, -2.8); return { p, bw, f }; });
const C2 = set(() => { wood(); const a = pp(HE, -0.45, -4.4, 0.15, 0.12), b = pp(GIRL, 0.5, -4.2, -0.15, 0.12); b.scale.setScalar(0.8); bx(0.42, 0.5, 0.22, '#a88050', 0, 1.2, -0.26, 0, a); const ft = Array.from({ length: 10 }, (_, i) => { const q = cyl(0.09, 0.09, 0.02, '#a8bccc', (i % 2 ? -0.35 : 0.42) + ((i >> 1) % 2) * 0.12, 0.06, -5.2 - i * 0.55, G, 14); q.scale.z = 1.5; return q; }); const f = flakes(); lamp('#fff4e8', 4, 6, 0, 2.2, -2.8); return { a, b, f }; });
const D1 = set(() => { back('#4a4038', '#6a5444'); bx(2.4, 0.7, 0.9, '#7a5438', 0, 0.35, -4.4); const pg = grp(0, 1.45, -4.6); bx(1.6, 1.2, 0.04, '#e8d8a8', 0, 0, 0, 0, pg); const K = gl('#6a3a28'); const sy = Array.from({ length: 12 }, (_, i) => { const g = grp(-0.54 + (i % 4) * 0.36, 0.36 - Math.floor(i / 4) * 0.36, 0.03, 0, pg); const t = i % 5; if (t === 0) { bx(0.2, 0.03, 0.01, K, 0, 0, 0, 0.0, g).rotation.z = 0.8; bx(0.2, 0.03, 0.01, K, 0, 0, 0, 0, g).rotation.z = -0.8; } else if (t === 1) ring(0.08, 0.015, K, 0, 0, 0, g); else if (t === 2) { bx(0.18, 0.03, 0.01, K, 0, 0.06, 0, 0, g); bx(0.03, 0.18, 0.01, K, 0, -0.02, 0, 0, g); } else if (t === 3) { for (let k = 0; k < 3; k++) bx(0.18, 0.025, 0.01, K, 0, 0.06 - k * 0.06, 0, 0, g); } else { const q = cone(0.1, 0.17, K, 0, 0, 0, 3, g); q.scale.z = 0.1; } return g; }); const mg = grp(0, 1.4, -4.2); ring(0.26, 0.035, '#c89848', 0, 0, 0, mg); disc(0.25, gl('#d8f4ff', 0.3), 0, 0, 0, mg); const hd = cyl(0.03, 0.04, 0.4, '#5a3420', 0.32, -0.32, 0, mg, 12); hd.rotation.z = 0.78; lamp('#ffe0a0', 5, 6, 0, 2.2, -3.0); return { pg, sy, mg }; });
const D2 = set(() => { bx(15, 18, 0.2, gl('#5a6a50'), -7.5, 5, -24); bx(15, 18, 0.2, gl('#6a4858'), 7.5, 5, -24); bx(40, 0.05, 50, '#4c5a44', -20, 0.02, -20); bx(40, 0.05, 50, '#5a3c4a', 20, 0.02, -20); const mk = (x, z, c, ry) => { const p = who({ skin: c, hair: c, shirt: c, pants: c }, x, z, ry); shade(p); bx(0.2, 0.14, 0.2, c, 0, 1.5, 0, 0, p); for (const s of [-1, 1]) bx(0.07, 0.035, 0.01, gl('#ffe890'), s * 0.09, 0.27, 0.2, 0, p.userData.head); p.scale.setScalar(0.86); return p; }; const a = [mk(-0.75, -4.6, '#4a6244', 0.4), mk(-1.25, -5.4, '#56704e', 0.4), mk(-0.5, -5.8, '#56704e', 0.3)]; a.forEach(p => { cyl(0.23, 0.23, 0.14, '#24301f', 0, 0.55, 0, p.userData.head, 20); bx(0.34, 0.03, 0.16, '#141c12', 0, 0.49, 0.2, 0, p.userData.head); }); const b = mk(0.8, -4.6, '#7a4a60', -0.4); for (const x of [0]) { const q = bx(0.52, 0.46, 0.4, '#7a4a60', 0, 0.62, 0, 0, b); } const sw = grp(0.5, 0.98, -4.2); const bl = bx(0.05, 0.95, 0.02, gl('#e0e8f4'), 0, 0.5, 0, 0, sw); bx(0.18, 0.04, 0.06, GOLD, 0, 0.02, 0, 0, sw); bx(0.05, 0.22, 0.04, '#2c1a22', 0, -0.1, 0, 0, sw); const g = pile(G, 0, 0.55, -4.0, 0.5); const s = glint(4); lamp('#fff0c0', 5, 6, 0, 2.0, -3.0); return { a, b, sw, s }; });
const Y = T('2024', GOLD, INK, 0.95, 110);
const E1 = set(() => { sky('#8898b8', '#e8eef4'); for (const [x, r] of [[-4, 4.4], [2.4, 5.0]]) cone(r, r, '#a8b8d0', x, r * 0.4, -21, 5); for (const [x, h, c] of [[-1.7, 1.5, '#8a5a48'], [-0.5, 1.8, '#6a4a40'], [0.75, 1.5, '#94644c'], [1.9, 1.7, '#70504a']]) { bx(1.05, h, 1, c, x, h / 2, -8.4); const q = cone(0.86, 0.55, '#f4f8fc', x, h + 0.27, -8.4, 4); q.rotation.y = Math.PI / 4; for (const s of [-0.24, 0.24]) bx(0.2, 0.3, 0.03, gl('#ffe098'), x + s, h * 0.62, -7.88); } const tr = grp(0, 0, -5.0); const K = '#2c3038'; bx(9, 0.05, 0.9, '#8a7a70', 0, 0.05, -5.0); const bo = cyl(0.36, 0.36, 1.3, K, -0.35, 0.98, 0, tr, 26); bo.rotation.z = Math.PI / 2; bx(0.7, 1.0, 0.8, '#3a4048', 0.62, 1.08, 0, 0, tr); bx(0.84, 0.08, 0.94, '#20242c', 0.62, 1.62, 0, 0, tr); bx(0.36, 0.3, 0.02, gl('#ffe098'), 0.62, 1.28, 0.41, 0, tr); cyl(0.13, 0.09, 0.42, K, -0.72, 1.5, 0, tr); cyl(0.12, 0.12, 0.16, GOLD, -0.2, 1.38, 0, tr); bx(2.1, 0.16, 0.7, '#a83c38', 0, 0.56, 0, 0, tr); const w = [-0.75, -0.2, 0.35, 0.85].map(x => { const g = grp(x, 0.32, 0.4, 0, tr); const q = cyl(0.25, 0.25, 0.08, '#20242c', 0, 0, 0, g, 22); q.rotation.x = Math.PI / 2; bx(0.4, 0.04, 0.02, '#c8ccd4', 0, 0, 0.05, 0, g); bx(0.04, 0.4, 0.02, '#c8ccd4', 0, 0, 0.05, 0, g); return g; }); const s = smoke(8, '#ffffff', 0.6), f = flakes(26); lamp('#fff0e0', 5, 6, 0, 2.2, -3.0); return { tr, w, s, f }; });
const E2 = set(() => { back('#a83c38', '#b84c44'); bx(2.4, 0.62, 0.8, '#f0e0c8', 0, 0.31, -4.4); const bk = Array.from({ length: 7 }, (_, i) => { const g = grp(-0.93 + i * 0.17, 1.03, -4.4); bx(0.15, 0.8, 0.5, ['#2c5878', '#e0a838', '#3c7858', '#c85840', '#5c4878', '#d8d0c0', '#38708a'][i], 0, 0, 0, 0, g); bx(0.09, 0.3, 0.01, gl('#fff8e8'), 0, 0.12, 0.255, 0, g); return g; }); const sl = slate(0.68, 1.12, -4.2, -0.15); sl.scale.setScalar(1.15); const p = confetti(18, ['#ffd060', '#ffffff', '#80d0f0']); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { bk, sl, p }; });
const N24 = T('24人', GOLD, INK, 0.75);
const F1 = set(() => { back('#3c4450', '#4a5260'); for (let i = 0; i < 9; i++) cyl(0.03, 0.03, 4, '#707c8c', -2 + i * 0.5, 2, -6.6, G, 10); const l = Array.from({ length: 23 }, (_, i) => { const r = Math.floor(i / 8), k = i % 8; const p = shade(who({ skin: '#c8a080', hair: '#4a3c34', shirt: '#b07848', pants: '#8a5c38' }, -1.16 + k * 0.33 + (r % 2) * 0.12, -6.2 + r * 0.32, 0)); p.position.y = 1.35 - r * 0.38; p.scale.setScalar(0.34); return p; }); const m = who({ skin: '#dcb090', hair: '#2a2220', shirt: '#dcb090', pants: '#8a5c38' }, 0, -3.75, Math.PI); m.scale.setScalar(0.9); m.position.y = 0.32; const K = gl('#2c4060'); const tt = grp(0, 1.17, -0.15, Math.PI, m); const ln = [[0, 0.22, 0.4, 0], [0, -0.24, 0.4, 0], [-0.12, 0, 0.36, 1.1], [0.12, 0, 0.36, -1.1], [0, 0.02, 0.26, 0], [-0.17, 0.1, 0.16, 1.57], [0.17, 0.1, 0.16, 1.57], [-0.17, -0.14, 0.14, 1.57], [0.17, -0.14, 0.14, 1.57]].map(([x, y, w, r]) => { const q = bx(w, 0.02, 0.01, K, x, y, 0, 0, tt); q.rotation.z = r; return q; }); ring(0.08, 0.011, K, 0, 0.12, 0, tt); ring(0.08, 0.011, K, 0, -0.12, 0, tt); lamp('#fff0d8', 5, 6, 0, 2.3, -2.6); return { l, m, ln }; });
const TT = mark('○○○○○○○○', PAPER, { w: 960, h: 160, size: 108, color: INK, sx: 1.92 });
const F2 = set(() => { back('#1c4a50', '#285a60'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const q = bx(0.18, 1.2, 0.01, gl('#2c646a'), Math.sin(a) * 1.2, 1.25 + Math.cos(a) * 1.2, -6.7); q.rotation.z = -a; } bx(2.2, 0.6, 0.8, '#8a6a4c', 0, 0.3, -4.4); const g = pile(G, 0, 0.6, -4.3, 0.95); const h = [-1, 1].map(s => { const f = grp(s * 0.95, 0.6, -4.4); cyl(0.15, 0.2, 0.2, '#5a4030', 0, 0.1, 0, f); const q = [cone(0.14, 0.42, gl('#ff9840'), 0, 0.42, 0, 12, f), cone(0.08, 0.26, gl('#ffe080'), 0, 0.36, 0.08, 12, f)]; return q; }); const s = glint(10); lamp('#ffe0a0', 6, 6, 0, 2.0, -3.0); return { g, h, s }; });
const VIEWS = [
  V(A1, '#a8c4d8', 1.0, 1.0, (c) => { nod(A1.p, 0.35, Math.sin(c * 1.2) * 0.08); arms(A1.p, -1.05 + Math.sin(c * 5) * 0.06, -1.05 - Math.sin(c * 5) * 0.06); A1.p.position.y = -0.1; A1.pn.position.set(Math.sin(c * 5) * 0.06, 1.12, -4.3); A1.pn.rotation.set(0.5, c * 1.2, 0); shine(A1.s, c, 0, 1.3, -3.95, 0.8, 0.5); snowF(A1.f, c); }),
  V(A2, '#2c2838', 1.0, 0.8, (c) => { A2.L.intensity = 5 + Math.sin(c * 3) * 1.4; A2.g.scale.setScalar(1.15 * easeB((c - 0.1) / 0.5)); shine(A2.s, c, 0, 1.25, -4.1, 1.9, 1.1); }),
  V(B1, '#b87860', 1.05, 1.0, (c) => { nod(B1.p, 0.05, Math.sin(c * 1.1) * 0.2); arms(B1.p, -0.15); B1.m.forEach((m, i) => { const u = (c * 0.12 + i * 0.618) % 1; m.position.set(-2 + ((i * 0.7548) % 1) * 4, 0.6 + u * 2.4, -7.5); m.scale.setScalar(1 + u * 3); m.material.opacity = 0.4 * Math.sin(u * Math.PI); }); rise(B1.e, c, 0, 0.3, -5.0, 2.8, 2.2, 1.1); }),
  V(B2, '#a8c4d8', 1.05, 1.0, (c) => { const k = Math.sin(c * 3); B2.b.rotation.x = 0.1 + k * 0.05; B2.b.position.z = -5.3 + ease(clamp(c / 1.2)) * 0.35; B2.ar.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (0.35 + k * 0.12); a.rotation.x = 0.35 + k * 0.2; }); B2.h.rotation.x = 0.1 + k * 0.05; arms(B2.p, -1.4 + Math.sin(c * 11) * 0.1); B2.p.position.z = -3.8; B2.p.rotation.x = 0.08; snowF(B2.f, c * 1.6); }, 1.5),
  V(C1, '#a8c4d8', 1.0, 1.0, (c) => { arms(C1.p, -0.15, -1.2 + Math.sin(c * 1.4) * 0.05); C1.p.userData.arms[1].rotation.z = 0.12; nod(C1.p, 0, Math.sin(c * 1.2) * 0.2); C1.bw.position.y = 1.18 + Math.sin(c * 1.4) * 0.02; snowF(C1.f, c); }),
  V(C2, '#a8c4d8', 1.0, 1.0, (c) => { poseWalk(C2.a, c * 4, 0.6); poseWalk(C2.b, c * 4.6 + 1, 0.6); nod(C2.a, 0.05, 0.2 + Math.sin(c) * 0.1); nod(C2.b, -0.1, -0.25); snowF(C2.f, c); }),
  V(D1, '#4a4038', 1.1, 0.95, (c) => { D1.mg.position.set(Math.sin(c * 0.9) * 0.5, 1.5 + Math.sin(c * 1.7) * 0.28, -4.2); D1.sy.forEach((g, i) => { const d = Math.hypot(D1.mg.position.x - g.position.x, D1.mg.position.y - 1.45 - g.position.y); g.scale.setScalar(1 + Math.max(0, 0.3 - d) * 1.6); }); }),
  V(D2, '#605868', 1.1, 1.0, (c) => { D2.a.forEach((p, i) => { p.position.y = Math.abs(Math.sin(c * 2 + i)) * 0.02; nod(p, 0, Math.sin(c * 1.2 + i) * 0.15); arms(p, -0.3); }); arms(D2.b, -1.0 - Math.sin(c * 1.5) * 0.08, -0.2); D2.sw.rotation.z = 0.25 + Math.sin(c * 1.5) * 0.06; shine(D2.s, c, 0, 0.8, -3.7, 0.7, 0.5); }),
  V(E1, '#8898b8', 1.1, 1.05, (c) => { E1.tr.position.x = 0.35 - c * 0.12; E1.w.forEach(w => { w.rotation.z = c * 4; }); E1.s.forEach((m, i) => { const u = (c * 0.35 + i / 8) % 1; m.position.set(E1.tr.position.x - 0.72 + u * 1.5, 1.8 + u * 0.55, -5.05); m.scale.setScalar(0.4 + u * 1.3); m.material.opacity = 0.6 * (1 - u); }); snowF(E1.f, c); return () => at(Y, 0.35, 2.28, -4.0, (c - 0.5) / 0.3); }),
  V(E2, '#a83c38', 1.05, 1.05, (c) => { E2.bk.forEach((g, i) => { const k = clamp((c - 0.1 - i * 0.12) / 0.3); g.position.y = 1.03 + (1 - ease(k)) * 1.6; g.visible = k > 0; }); E2.sl.userData.clap(c); fall(E2.p, c, 0, 0.6, 2.5, -4.9, 2.6, 0.2); }),
  V(F1, '#3c4450', 1.15, 1.0, (c) => { F1.l.forEach((p, i) => { p.visible = c > 0.05 + i * 0.03; nod(p, 0, Math.sin(c * 1.3 + i) * 0.25); }); arms(F1.m, -0.1); nod(F1.m, 0, Math.sin(c * 1.1) * 0.2); F1.ln.forEach((q, i) => { q.visible = c > 0.5 + i * 0.12; }); return () => at(N24, 0.78, 2.24, -4.0, (c - 0.8) / 0.25); }),
  V(F2, '#1c4a50', 1.1, 1.05, (c) => { F2.h.flat().forEach((q, i) => { q.scale.y = 0.85 + Math.sin(c * 11 + i * 1.7) * 0.15; }); shine(F2.s, c, 0, 1.0, -4.0, 1.6, 0.9); return () => { pin(TT, 0.63, 3.2); TT.userData.pop((c - 0.5) / 0.3); }; }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['山奥で、一攫千金', '莫大な、金塊のうわさ', '戦争を、生きぬいた男', '森で、出会ったのは…', 'たくましい、少女', '二人の、旅立ち', 'かくし場所は、暗号', 'ねらう者は、ほかにも', '2024年の日本映画', '大ヒット漫画を、実写化', '暗号は、24人の体に', '黄金と、神'];
const SUBS = [
  [1.0, 4.6, '山奥の川で、砂金をさがす男。<br>ねらうのは、一攫千金。'],
  [4.6, 9.0, 'そこで、ある話を聞く。<br>莫大な金塊が、かくされている。'],
  [9.2, 13.2, '主人公は、戦争を生きぬいた男。<br>ある目的で、大金がいる。'],
  [13.2, 17.0, 'でも、探しはじめたとたん<br>野生のヒグマに、おそわれる。'],
  [17.2, 21.0, '助けてくれたのは、一人の少女。<br>父のかたきを、追っていた。'],
  [21.0, 25.0, '金塊と、かたき。<br>二人は、いっしょに歩きだす。'],
  [25.2, 29.0, '金塊の、ありかは<br>暗号に、なっていた。'],
  [29.0, 33.0, '軍人も、死んだはずの剣士も<br>同じ金塊を、追っている。'],
  [33.2, 37.4, '2024年の、日本映画。<br>舞台は、明治の終わりの北海道。'],
  [37.4, 41.8, '原作は、野田サトルの漫画。<br>主演は、山﨑賢人。'],
  [42.2, 45.6, '暗号は、脱獄した24人の体に<br>刺青で、彫られている。'],
  [45.6, 49.0, 'タイトルは、黄金を表す英語と<br>アイヌ語の、神を表す言葉。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ゴールデンカムイ。'],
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
    id: 'q318', v2: true, answer: 'ゴールデンカムイ',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 31810,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '山奥の川で、砂金をさがす男。ねらうのは、一攫千金。': 'やまおくのかわで、さきんをさがすおとこ。ねらうのは、いっかくせんきん。', 'そこで、ある話を聞く。莫大な金塊が、かくされている。': 'そこで、あるはなしをきく。ばくだいなきんかいが、かくされている。', '主人公は、戦争を生きぬいた男。ある目的で、大金がいる。': 'しゅじんこうは、せんそうをいきぬいたおとこ。あるもくてきで、たいきんがいる。', 'でも、探しはじめたとたん野生のヒグマに、おそわれる。': 'でも、さがしはじめたとたん、やせいのヒグマに、おそわれる。', '助けてくれたのは、一人の少女。父のかたきを、追っていた。': 'たすけてくれたのは、ひとりのしょうじょ。ちちのかたきを、おっていた。', '金塊と、かたき。二人は、いっしょに歩きだす。': 'きんかいと、かたき。ふたりは、いっしょにあるきだす。', '金塊の、ありかは暗号に、なっていた。': 'きんかいの、ありかは、あんごうに、なっていた。', '軍人も、死んだはずの剣士も同じ金塊を、追っている。': 'ぐんじんも、しんだはずのけんしも、おなじきんかいを、おっている。', '2024年の、日本映画。舞台は、明治の終わりの北海道。': 'にせんにじゅうよねんの、にほんえいが。ぶたいは、めいじのおわりのほっかいどう。', '原作は、野田サトルの漫画。主演は、山﨑賢人。': 'げんさくは、のださとるのまんが。しゅえんは、やまざきけんと。', '暗号は、脱獄した24人の体に刺青で、彫られている。': 'あんごうは、だつごくしたにじゅうよにんのからだに、いれずみで、ほられている。', 'タイトルは、黄金を表す英語とアイヌ語の、神を表す言葉。': 'タイトルは、おうごんをあらわすえいごと、アイヌごの、かみをあらわすことば。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、ゴールデンカムイ。': 'こたえは、ゴールデンカムイ。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\n山奥の川で、砂金をさがす男。そこで聞いたのは、どこかに莫大な金塊がかくされている、という話だった。主人公は、戦争を生きぬいた男。ある目的のため、大金がいる。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'Hulu', '邦画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'ゴールデン<br>カムイ', info: 'Netflix・Hulu｜日本映画・128分', answerSize: 160 });
