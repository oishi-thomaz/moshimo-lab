import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #287 東京タラレバ娘（ドラマ・日本・2017年1月18日〜3月22日 日本テレビ・全10話。Hulu・Prime Video・Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/dong-jing-tararebaniang（定額：Amazon Prime Video・Hulu・Netflix）と
//   Filmarks の配信欄 filmarks.com/dramas/1322/2710/vod（見放題）で2026/12/24確認。Filmarks 3.7・レビュー31,026件 filmarks.com/dramas/1322/2710）
// 確かめた事実（2026/12/24）：
//   ・ja.wikipedia.org 東京タラレバ娘：東村アキコの漫画（Kiss 連載。同じ作者の「海月姫」も同誌で連載）。2017年に日本テレビ系でドラマ化、全10話。
//     主人公は脚本家。恋も仕事も上手くいかず、高校時代からの親友2人と焦りながらも女子会を繰り返す。高い理想を掲げて仮定の話を積み上げているうちに、気がつけば独身のまま30代。
//     そんな話ばかりしていると、金髪の美青年にきつい言葉を言い放たれる。いつもの飲み屋が親友の1人の家
// 構成：1 恋も仕事もうまくいかない・気づけば30代 → 2 脚本家・高校時代からの親友2人 → 3 いつもの居酒屋・女子会をくり返す
//   → 4 もしもあの時の話ばかり・金髪の美青年のきつい一言 → 5 2017年の日本のドラマで原作は漫画・「海月姫」の作者 → 6 決め手：口ぐせ・東京○○○○娘
// 題名の言葉（タラレバ）は答えまで字幕・札・キャプションに出さない。恋の結末は言わない。人物名は出さない。俳優の見た目・衣装・有名な場面の構図・漫画の絵は使わない
const S = quizStage({ bg: '#e8c8c0', floor: '#a08878', fogNear: 30, fogFar: 120 });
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

const W1 = LADY('#e88a5a', { hair: '#5a3828', pants: '#4a4a6a' }), W2 = LADY('#6a9ad0', { hair: '#241c1e', pants: '#f0e8dc' }), W3 = LADY('#e6b84a', { hair: '#8a5a34', pants: '#5a7a5a' });
const BLOND = MAN('#1c1c26', { skin: '#f6dcc6', hair: '#f4dc80', pants: '#5a6474' });
const mug = (par, y = -0.72, z = 0.1) => { const m = grp(0, y, z, 0, par); cyl(0.09, 0.085, 0.2, '#f0b030', 0, 0, 0, m, 14); cyl(0.1, 0.1, 0.07, '#fffaf0', 0, 0.13, 0, m, 14); bx(0.03, 0.14, 0.03, '#f4f4f4', 0.13, 0, 0, 0, m); return m; };
const lantern = (x, y, z, s = 1) => { const g = grp(x, y, z); const b = sph(0.24, gl('#f0402c'), 0, 0, 0, g); b.scale.y = 1.3; cyl(0.13, 0.13, 0.06, INK, 0, 0.31, 0, g, 14); cyl(0.13, 0.13, 0.06, INK, 0, -0.31, 0, g, 14); g.scale.setScalar(s); return g; };
function pub() { room(8, 9, '#b07a48', '#6a4a34', -5); for (let i = 0; i < 6; i++) bx(0.34, 0.62, 0.03, '#f8ecd0', -1.5 + i * 0.6, 2.18, -4.86); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) bx(0.05, 0.13, 0.02, k ? '#3a3030' : RED, -1.5 + i * 0.6, 2.34 - k * 0.17, -4.83); bx(4.6, 0.08, 0.4, '#5a3824', 0, 1.55, -4.7); for (let i = 0; i < 9; i++) cyl(0.08, 0.1, 0.38, ['#4a7a5a', '#8a5a34', '#e8e0d0', '#3a5a7a'][i % 4], -1.6 + i * 0.4, 1.78, -4.7, G, 12); }

const A1 = set(() => { room(8, 9, '#6a5a88', '#4a3c5a', -5); bx(1.7, 1.5, 0.06, '#e8e0f0', 0.2, 2.45, -4.88); bx(1.52, 1.32, 0.06, gl('#26305a'), 0.2, 2.45, -4.84); add(new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), gl('#fff0b8')), 0.62, 2.72, -4.79); const w = who(W1, 0, -3.4); const h = grp(-0.72, 1.95, -3.3), l = grp(0, 0, 0, 0, h), r = grp(0, 0, 0, 0, h); const mk = (s, par) => { const sh = new THREE.Shape(); sh.moveTo(0, -0.9); if (s < 0) { sh.bezierCurveTo(-1.5, 0.2, -0.9, 1.1, 0, 0.45); } else { sh.bezierCurveTo(1.5, 0.2, 0.9, 1.1, 0, 0.45); } sh.lineTo(0.16, 0.12); sh.lineTo(-0.14, -0.2); sh.lineTo(0.1, -0.5); sh.lineTo(0, -0.9); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }), gl('#ff5a7a')); m.scale.setScalar(0.27); par.add(m); }; mk(-1, l); mk(1, r); const dc = paper(0.78, 1.85, -3.4, 0.46, 0.62, 5); const xx = grp(0, 0, 0.06, 0, dc); for (const s of [-1, 1]) bx(0.07, 0.62, 0.02, gl(RED), 0, 0, 0, 0, xx).rotation.z = s * 0.65; lamp('#ffc8d8', 8, 7, 0, 3, -1.6); return { w, l, r, h, dc }; });
const A2 = set(() => { room(8, 9, '#5a4a70', '#3c3050', -5); table(0, -2.95, 1.9, 0.75, '#c09070'); const w = sit(who(W1, 0, -3.7), -0.16); const k = grp(0, 0.8, -2.95); cyl(0.36, 0.36, 0.24, '#fff4ec', 0, 0.12, 0, k, 28); cyl(0.365, 0.365, 0.06, '#f08aa0', 0, 0.24, 0, k, 28); const f = []; for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; cyl(0.02, 0.02, 0.18, ['#70b0f0', '#f0c050', '#f08aa0'][i % 3], Math.cos(a) * 0.25, 0.36, Math.sin(a) * 0.25, k, 8); const m = sph(0.035, gl('#ffd050'), Math.cos(a) * 0.25, 0.49, Math.sin(a) * 0.25, k); m.scale.y = 1.6; f.push(m); } const l = lamp('#ffb870', 4, 5, 0, 1.9, -2.1); return { w, f, l }; });
const AGE = T('30代', RED, '#ffffff', 0.9);
const B1 = set(() => { room(8, 9, '#d0b8a0', '#8a6c58', -5); table(0, -2.85, 2.0, 0.8, '#a87850'); const w = sit(who(W1, 0, -3.6), -0.14); for (let k = 0; k < 2; k++) for (let i = 0; i < 9 + k * 3; i++) bx(0.42, 0.035, 0.32, i % 3 ? '#fffaf0' : '#e8dcc8', k ? 0.74 : -0.74, 0.82 + i * 0.036, -2.95, Math.sin(i * 2.3 + k) * 0.18); const lp = laptop(0, -2.75, Math.PI); const b = []; for (let i = 0; i < 9; i++) { b.push(add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), new THREE.MeshLambertMaterial({ color: i % 2 ? '#fffaf0' : '#e4d8c0', flatShading: true })))); } lamp('#ffe8c8', 7, 8, 0, 3.2, -1.4); return { w, b, lp }; });
const B2 = set(() => { bx(80, 0.05, 40, '#c8a890', 0, 0.02, -14); city(-11, [3.6, 4.8, 4.0, 5.6, 4.4, 5.0, 3.8], ['#c08a90', '#a87a90', '#d09a8c'], '#fff0c0'); const p = [who(W2, -0.68, -3.3, 0.3), who(W1, 0, -3.45), who(W3, 0.68, -3.3, -0.3)]; const h = [0, 1, 2, 3].map(i => heart(0.09, gl('#ff7a9a'), 0, 0, 0)); lamp('#ffe0c0', 8, 8, 0, 3.2, -1.2); return { p, h }; });
const C1 = set(() => { bx(80, 0.05, 40, '#3a3448', 0, 0.02, -14); bx(4.6, 4.2, 0.4, '#5a3c2c', 0, 2.1, -5.6); bx(4.9, 0.3, 1.1, '#3a2a24', 0, 3.0, -5.2); bx(2.0, 2.1, 0.08, '#3a2a20', 0, 1.05, -5.36); bx(1.84, 2.0, 0.06, gl('#ffd890'), 0, 1.02, -5.31); for (let i = 0; i < 5; i++) bx(0.04, 2.0, 0.05, '#6a4630', -0.74 + i * 0.37, 1.02, -5.26); for (let i = 0; i < 4; i++) bx(0.47, 0.62, 0.03, ['#2c5a8a', '#326494'][i % 2], -0.74 + i * 0.49, 1.98, -5.18); const l = [lantern(-1.25, 2.0, -4.9, 1.25), lantern(1.25, 2.0, -4.9, 1.25)]; const p = [who(W2, -0.55, -3.5, 2.9), who(W1, 0.02, -3.7, Math.PI), who(W3, 0.6, -3.5, -2.9)]; lamp('#ff9060', 9, 7, 0, 2.6, -4.0); lamp('#c0c8ff', 5, 7, 0, 3, -1.4); return { l, p }; });
const C2 = set(() => { pub(); table(0, -2.85, 2.6, 0.7, '#8a5a38', 0.88); const p = [who(W2, -0.72, -3.55, 0.25), who(W1, 0, -3.7), who(W3, 0.72, -3.55, -0.25)]; const m = p.map((q, i) => mug(q.userData.arms[i === 2 ? 0 : 1])); for (let i = 0; i < 4; i++) { cyl(0.17, 0.13, 0.05, '#f0f4f4', -0.85 + i * 0.56, 0.95, -2.75, G, 18); sph(0.09, ['#7ab050', '#d08a40', '#e8c060', '#d05a4a'][i], -0.85 + i * 0.56, 1.0, -2.75); } lamp('#ffd8a0', 9, 8, 0, 3.0, -1.6); return { p, m }; });
const KP = T('かんぱい！', GOLD, INK, 0.62);
const D1 = set(() => { room(8, 9, '#6a88a8', '#4a6078', -5); const w = who(W1, 0, -3.3); const b = [[-0.78, 1.95], [0.78, 1.95]].map(([x, y], i) => { const g = grp(x, y, -3.7); add(new THREE.Mesh(new THREE.CircleGeometry(0.46, 36), gl('#ffffff', 0.92)), 0, 0, 0, 0, g); for (let k = 0; k < 2; k++) sph(0.07 - k * 0.025, gl('#ffffff', 0.92), (i ? -1 : 1) * (0.34 + k * 0.1), -0.48 - k * 0.12, 0, g); const p = shade(makePerson({ skin: '#7a90b0', hair: '#4a6080', shirt: '#5a78a0', pants: '#4a6080' })); p.scale.setScalar(0.3); add(p, 0, -0.32, 0.12, 0, g); if (i) { bx(0.05, 0.24, 0.03, '#a86a3c', 0.24, 0.0, 0.14, 0, g); cyl(0.09, 0.09, 0.03, '#a86a3c', 0.24, -0.16, 0.14, g, 16).rotation.x = Math.PI / 2; } else { ring(0.075, 0.02, gl(GOLD), 0.25, 0.0, 0.14, g); sph(0.035, gl('#70d0ff'), 0.25, 0.1, 0.14, g); } g.userData.p = p; return g; }); lamp('#e0f0ff', 7, 7, 0, 3, -1.4); return { w, b }; });
const D2 = set(() => { pub(); const m = who(BLOND, 0.62, -3.3, -0.75); const p = [who(W2, -0.98, -4.0, 0.7), who(W1, -0.55, -3.6, 0.85), who(W3, -0.22, -4.3, 0.6)]; const z = [0, 1].map(k => { const g = grp(0, 0, 0); [[0, 0, 0.35], [0.1, -0.3, -0.6], [0.02, -0.6, 0.35]].forEach(([x, y, r]) => { bx(0.09, 0.4, 0.03, gl('#ffe840'), x, y, 0, 0, g).rotation.z = -r; }); g.scale.setScalar(0.8); return g; }); const l = lamp('#fff0a0', 6, 7, 0, 3, -1.6); return { m, p, z, l }; });
const ZB = T('グサッ！', RED, '#ffffff', 0.62);
const E1 = set(() => { room(8, 9, '#d8909c', '#a06070', -5); bx(2.4, 0.9, 0.7, '#f4e8dc', 0, 0.45, -3.6); const tv = grp(0, 1.42, -3.7); bx(1.5, 0.94, 0.1, INK, 0, 0, 0, 0, tv); const sc = bx(1.36, 0.8, 0.03, gl('#ffd8e0'), 0, 0, 0.06, 0, tv); bx(0.4, 0.06, 0.3, INK, 0, -0.5, 0, 0, tv); heart(0.2, gl('#ff5a7a'), 0, 0, 0.09, tv); const bk = []; for (let i = 0; i < 5; i++) { const g = grp(-0.72 + i * 0.36, 0, -3.1, 0); bx(0.28, 0.4, 0.09, ['#e8485a', '#3a88c8', '#f0b840', '#5aa878', '#9a6ac0'][i], 0, 0, 0, 0, g); bx(0.25, 0.37, 0.1, '#fffaf0', 0.025, 0, 0, 0, g); bx(0.28, 0.4, 0.02, ['#e8485a', '#3a88c8', '#f0b840', '#5aa878', '#9a6ac0'][i], 0, 0, 0.06, 0, g); bx(0.16, 0.16, 0.02, '#fff4e8', 0, 0.05, 0.075, 0, g); bk.push(g); } lamp('#fff0e0', 8, 7, 0, 3.2, -1.4); return { tv, bk }; });
const Y = mark('2017', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 0.95 });
const E2 = set(() => { bx(14, 9, 0.2, '#123a68', 0, 3, -7); bx(14, 0.05, 6, '#1c3054', 0, 0.03, -4); const j = [[-0.72, 1.75, 1], [0.05, 1.55, 1.35], [0.8, 1.9, 0.9], [-1.1, 2.6, 0.7], [1.2, 2.8, 0.65]].map(([x, y, s], i) => { const g = grp(x, y, -3.9 - (i > 2 ? 1.4 : 0)); const c = ['#a8d8ff', '#ffc0e0', '#c8c0ff', '#a8f0e8', '#ffd8b8'][i]; const h = add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, side: THREE.DoubleSide })), 0, 0, 0, 0, g); const t = []; for (let k = 0; k < 6; k++) for (let n = 0; n < 5; n++) { const m = bx(0.035, 0.13, 0.035, gl(c, 0.75), (k - 2.5) * 0.085, -0.07 - n * 0.12, (k % 2) * 0.08, 0, g); m.userData = { k, n }; t.push(m); } g.scale.setScalar(s); g.userData = { x, y, s, h, t }; return g; }); const b = []; for (let i = 0; i < 22; i++) b.push(sph(0.03 + (i % 3) * 0.012, gl('#d8f4ff', 0.6), -1.8 + (i * 0.6180339 % 1) * 3.6, 0, -4.6 + (i * 0.7548776 % 1) * 1.4)); lamp('#80c8ff', 12, 9, 0, 3, -2.4); return { j, b }; });
const F1 = set(() => { pub(); table(0, -2.85, 2.6, 0.7, '#8a5a38', 0.88); const p = [who(W2, -0.72, -3.55, 0.35), who(W1, 0, -3.7), who(W3, 0.72, -3.55, -0.35)]; lamp('#ffd8a0', 9, 8, 0, 3.0, -1.6); return { p }; });
const KU = [T('〜したら', BLUE, '#ffffff', 0.62), T('〜すれば', RED, '#ffffff', 0.62)];
const F2 = set(() => { bx(80, 0.05, 40, '#3a3458', 0, 0.02, -14); city(-10, [4.0, 5.6, 4.6, 7.0, 5.0, 6.4, 4.4, 5.4], ['#3c3a68', '#4a4478', '#34325c'], '#ffd8a0'); stars(26, 5, 11, -15); const p = [who(W2, -0.72, -3.3, 0.15), who(W1, 0, -3.45), who(W3, 0.72, -3.3, -0.15)]; p.forEach((q, i) => mug(q.userData.arms[i === 2 ? 0 : 1])); lamp('#ffc8b0', 10, 8, 0, 3, -1.2); return { p }; });
const TT = mark('東京○○○○娘', PAPER, { w: 860, h: 160, size: 108, color: INK, sx: 1.8 });

const VIEWS = [
  (c, d) => { open(A1); air('#6a5a88', 1.35, 1.0); const u = ease(clamp((c - 0.2) / 0.5)); A1.l.position.x = -0.07 - u * 0.05; A1.r.position.x = 0.03 + u * 0.05; A1.l.rotation.z = u * 0.22; A1.r.rotation.z = -u * 0.22; A1.h.position.y = 1.95 + Math.sin(c * 2) * 0.04; A1.dc.position.y = 1.85 + Math.sin(c * 2 + 1.5) * 0.04; A1.dc.rotation.z = Math.sin(c * 1.5) * 0.08; arms(A1.w, -2.72, -2.72); A1.w.userData.arms[0].rotation.z = 0.05; A1.w.userData.arms[1].rotation.z = -0.05; nod(A1.w, 0.15, Math.sin(c * 1.9) * 0.25); P0(c, d); },
  (c, d) => { open(A2); air('#5a4a70', 1.1, 0.75); arms(A2.w, -0.7, -0.7); nod(A2.w, 0.25 + Math.sin(c * 1.4) * 0.08, 0); A2.f.forEach((m, i) => { m.scale.set(1, 1.5 + Math.sin(c * 11 + i * 2) * 0.35, 1); }); A2.l.intensity = 4 + Math.sin(c * 9) * 0.7; P0(c, d, 0, 1.35); AGE.position.set(0, 2.08, -3.3); AGE.userData.pop((c - 1.2) / 0.25); },
  (c, d) => { open(B1); air('#d0b8a0', 1.05, 0.9); arms(B1.w, -1.05 + Math.sin(c * 13) * 0.08, -1.05 - Math.sin(c * 13) * 0.08); nod(B1.w, 0.22, Math.sin(c * 2) * 0.2); B1.b.forEach((m, i) => { const k = (c * 0.45 + i / 9) % 1, s = i % 2 ? 1 : -1; m.position.set(s * (0.2 + k * 1.1), 1.35 + Math.sin(k * Math.PI) * 0.75 - k * 0.7, -3.5 + (i % 3) * 0.2); m.rotation.set(c * 4 + i, c * 3, 0); }); P0(c, d, 0, 1.38); },
  (c, d) => { open(B2, -4); air('#f4c0a8', 1.1, 1.0); arms(B2.p[0], 0, -1.35); arms(B2.p[2], -1.35, 0); B2.p[0].userData.arms[1].rotation.z = 0.5; B2.p[2].userData.arms[0].rotation.z = -0.5; arms(B2.p[1], -0.15, -0.15); B2.p.forEach((p, i) => { nod(p, i === 1 ? 0.18 : 0, [0.3, 0, -0.3][i] + Math.sin(c * 2 + i) * 0.08); p.position.y = Math.abs(Math.sin(c * 2.4 + i * 0.6)) * 0.03; }); B2.h.forEach((h, i) => { const k = (c * 0.35 + i / 4) % 1; h.position.set([-0.38, 0.36, -0.95, 0.95][i] + Math.sin(c * 2 + i) * 0.05, 1.98 + k * 0.4, -3.4); h.scale.setScalar(0.09 * Math.sin(k * Math.PI)); }); P0(c, d, 0, 1.38); },
  (c, d) => { open(C1, -4); air('#2c2a48', 1.0, 0.75); C1.l.forEach((l, i) => { l.rotation.z = Math.sin(c * 1.8 + i) * 0.1; }); C1.p.forEach((p, i) => { p.position.z = [-3.3, -3.5, -3.3][i] - Math.min(c, 3.4) * 0.16; poseWalk(p, c * 6 + i, 0.6); }); P0(c, d, 0, 1.55); },
  (c, d) => { open(C2); air('#b88858', 1.05, 0.9); const u = ease(clamp((c - 0.6) / 0.4)); C2.p.forEach((p, i) => { const a = i === 2 ? 0 : 1, y = Math.sin(c * 4 + i) * 0.08; p.userData.arms[a].rotation.x = lerp(-1.0, -1.72, u) + y; p.userData.arms[1 - a].rotation.x = -0.6; nod(p, -0.06, [0.25, 0, -0.25][i] + Math.sin(c * 2.4 + i) * 0.1); p.position.y = Math.abs(Math.sin(c * 4 + i)) * 0.03; }); P0(c, d, 0, 1.45); KP.position.set(0, 2.2, -3.2); KP.userData.pop((c - 1.0) / 0.25); },
  (c, d) => { open(D1); air('#6a88a8', 1.0, 0.85); arms(D1.w, -0.8, -0.8); D1.w.userData.arms[0].rotation.z = 0.2; D1.w.userData.arms[1].rotation.z = -0.2; nod(D1.w, -0.1, Math.sin(c * 1.6) * 0.45); D1.b.forEach((g, i) => { const u = clamp((c - 0.3 - i * 0.7) / 0.35); g.visible = u > 0; g.scale.setScalar(ease(u)); g.position.y = 1.92 + Math.sin(c * 1.8 + i * 2) * 0.05; g.userData.p.rotation.y = Math.sin(c * 1.5 + i) * 0.4; }); P0(c, d, 0, 1.45); },
  (c, d) => { open(D2); air('#a87848', 1.0, 0.85); const u = ease(clamp((c - 0.4) / 0.25)); D2.m.userData.arms[0].rotation.x = -1.5 * u; D2.m.userData.arms[0].rotation.z = -0.1; nod(D2.m, 0.05, 0); D2.p.forEach((p, i) => { p.position.x = [-0.98, -0.55, -0.22][i] - (c > 0.65 ? 0.06 : 0); arms(p, c > 0.65 ? -1.25 : -0.3, c > 0.65 ? -1.25 : -0.3); p.userData.arms[0].rotation.z = -0.35; p.userData.arms[1].rotation.z = 0.35; p.rotation.z = c > 0.65 ? 0.05 + Math.sin(c * 16 + i) * 0.015 : 0; }); D2.z.forEach((z, i) => { z.position.set([-0.98, -0.3][i], 2.4, -3.4); z.visible = c > 0.65 && Math.sin(c * 9 + i * 2) > -0.4; }); D2.l.intensity = c > 0.65 && c < 0.95 ? 16 : 6; P0(c, d, 0, 1.45); ZB.position.set(0.3, 2.18, -3.0); ZB.userData.pop((c - 0.7) / 0.2); },
  (c, d) => { open(E1); air('#d8909c', 1.05, 0.95); E1.bk.forEach((b, i) => { b.position.y = 1.12 + Math.abs(Math.sin(c * 2.6 + i * 0.6)) * 0.08; b.rotation.y = Math.sin(c * 1.8 + i) * 0.25; }); P0(c, d, 0, 1.4); Y.position.set(0, 2.18, -3.3); Y.userData.pop((c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#123a68', 1.0, 0.7); E2.j.forEach((g, i) => { const o = g.userData, p = Math.sin(c * 3 + i * 1.3); g.position.set(o.x + Math.sin(c * 0.8 + i) * 0.08, o.y + Math.sin(c * 1.5 + i * 1.3) * 0.12, g.position.z); o.h.scale.set(1 + p * 0.1, 1 - p * 0.14, 1 + p * 0.1); o.t.forEach(m => { const { k, n } = m.userData; m.position.x = (k - 2.5) * 0.085 + Math.sin(c * 3 + n * 0.9 + k * 0.5) * 0.03 * n; }); }); E2.b.forEach((m, i) => { m.position.y = (c * 0.6 + i * 0.31) % 3.6; }); P0(c, d, 0, 1.5); },
  (c, d) => { open(F1); air('#b88858', 1.05, 0.9); F1.p.forEach((p, i) => { nod(p, 0, [0.3, 0, -0.3][i] + Math.sin(c * 2.4 + i) * 0.12); arms(p, -1.0 + Math.sin(c * 5 + i) * 0.3, -1.0 - Math.sin(c * 5 + i) * 0.3); }); P0(c, d, 0, 1.45); KU.forEach((k, i) => { k.position.set(i ? 0.52 : -0.52, 2.22 + Math.sin(c * 2.6 + i * 2) * 0.03, -3.2); k.userData.pop((c - 0.5 - i * 0.8) / 0.25); }); },
  (c, d) => { open(F2, -4); air('#5a4478', 1.05, 0.85); F2.p.forEach((p, i) => { const a = i === 2 ? 0 : 1; p.userData.arms[a].rotation.x = -1.8 + Math.sin(c * 4 + i) * 0.12; p.userData.arms[1 - a].rotation.x = -0.2; p.position.y = Math.abs(Math.sin(c * 4 + i * 0.8)) * 0.05 - 0.12; }); P0(c, d, 0, 1.38); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['恋も仕事も、うまくいかない', '気がつけば、もう30代', '書いても、書いてもダメ', 'そばには、いつもの2人', '集まる場所は、決まってる', '今夜も、女子会', '思い出すのは、過去の恋', '知らない男の、きつい一言', '2017年の日本のドラマ', '「海月姫」と同じ作者', '口ぐせは、たった2つ', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '恋も仕事も、<br>うまくいかない女の人。'],
  [4.6, 9.0, '気がつけば、独身のまま<br>30代になっていた。'],
  [9.2, 13.2, '仕事は、脚本家。<br>でも、思うようにいかない。'],
  [13.2, 17.0, 'なぐさめ合うのは、高校の<br>ころからの親友2人。'],
  [17.2, 21.0, '3人が集まるのは、<br>いつもの居酒屋。'],
  [21.0, 25.0, 'お酒を片手に、女子会を<br>くり返す毎日。'],
  [25.2, 29.0, '話すのは、いつも<br>「もしも、あの時」の話。'],
  [29.0, 33.0, 'ある日、金髪の美青年に<br>きつい一言をあびせられる。'],
  [33.2, 37.4, '2017年の日本のドラマ。<br>原作は、人気の漫画。'],
  [37.4, 41.8, '漫画の作者は、<br>「海月姫」と同じ人。'],
  [42.2, 45.6, '「ああしていたら」<br>「こうしていれば」が口ぐせ。'],
  [45.6, 49.0, 'タイトルは<br>「東京○○○○娘」。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>東京タラレバ娘。'],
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
    id: 'q287', v2: true, answer: '東京タラレバ娘',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 28710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [10.4, 'bubble'], [13.2, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [21.0, 'whoosh'], [22.0, 'bubble'], [25.0, 'whoosh'], [26.4, 'bubble'], [29.0, 'whoosh'], [30.4, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [43.0, 'bubble'], [43.8, 'bubble'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '恋も仕事も': 'こいもしごとも', '女の人': 'おんなのひと', '気がつけば、独身のまま': 'きがつけば、どくしんのまま', '30代': 'さんじゅうだい', '仕事は、脚本家': 'しごとは、きゃくほんか', '思うように': 'おもうように', 'なぐさめ合う': 'なぐさめあう', '高校の': 'こうこうの', '親友2人': 'しんゆうふたり', '3人が集まる': 'さんにんがあつまる', '居酒屋': 'いざかや', 'お酒を片手に': 'おさけをかたてに', '女子会': 'じょしかい', 'くり返す毎日': 'くりかえすまいにち', '話すのは': 'はなすのは', '「もしも、あの時」の話': 'もしも、あのときのはなし', 'ある日、金髪の美青年': 'あるひ、きんぱつのびせいねん', '一言': 'ひとこと', '2017年の日本のドラマ': 'にせんじゅうななねんのにほんのドラマ', '原作は、人気の漫画': 'げんさくは、にんきのまんが', '漫画の作者': 'まんがのさくしゃ', '「海月姫」と同じ人': 'くらげひめとおなじひと', '口ぐせ': 'くちぐせ', '「東京○○○○娘」': 'とうきょう、まるまるまるまる、むすめ', '東京タラレバ娘': 'とうきょうタラレバむすめ', 'このドラマ': 'このドラマ', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\n恋も仕事も、うまくいかない女の人。気がつけば、独身のまま30代になっていた。なぐさめ合うのは、高校のころからの親友2人。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'PrimeVideo', 'ドラマ好き', '日本ドラマ'],
  },
});
applyQuizCards({ answer: '東京タラレバ娘', info: 'Hulu・Prime Video｜日本ドラマ・全10話', answerSize: 120 });
