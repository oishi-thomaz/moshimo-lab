import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #292 E.T.（映画・アメリカ・1982年・115分。Prime Video・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/e-t（定額：Amazon Prime Video・Hulu）と Filmarks の配信欄 filmarks.com/movies/37673/vod（Prime Video・Hulu 見放題）で2026/12/25確認。
//   Filmarks 3.8・レビュー155,847件 filmarks.com/movies/37673）
// 確かめた事実（2026/12/25）：
//   ・eiga.com/movie/42364：地球に取り残された異星人と子どもたちの交流を描いたスティーブン・スピルバーグ監督のSF。森に宇宙船が飛来、捜索する人間たちが迫ってきたため逃げるように飛び去り、1人が取り残される。
//     森のそばに暮らす10歳の少年が出会い、家にかくまう。兄と妹を巻き込み交流を深めていく。アカデミー視覚効果賞を受賞。自転車が夜空を飛ぶシーンなど誰もが知る場面が多数。1982年製作／115分／G／アメリカ
//     原題 E.T. the Extra-Terrestrial（異星人）
// 構成：1 夜の森にひとり置いていかれた誰か・追っ手 → 2 森のそばに住む10歳の男の子・迷子に出会う → 3 家にかくまう・兄と妹も秘密の仲間
//   → 4 迷子は宇宙から来た・心が通う → 5 1982年のスピルバーグ監督のアメリカ映画・視覚効果賞 → 6 決め手：自転車が夜空を飛ぶ場面・アルファベット2文字
// 帰れるかどうか・結末は言わない。人物名は出さない。異星人の姿は見せず布をかぶった影だけ。月と自転車・指と指などの有名な場面の構図・俳優の見た目・赤い服・ロゴは使わない
const S = quizStage({ bg: '#1c2a44', floor: '#2c3a34', fogNear: 26, fogFar: 90 });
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

const child = (o, x, z, ry = 0, s = 0.76) => { const p = who(o, x, z, ry); p.scale.setScalar(s); p.userData.head.scale.setScalar(1.2); return p; };
const BOY = MAN('#5a9ac8', { hair: '#5a3a26', pants: '#4a5270' }), BRO = MAN('#8a9a58', { hair: '#3a2a20' }), SIS = LADY('#f0b860', { hair: '#d8a860', pants: '#e08a70' });
// 迷子：布をかぶった小さなかたまり。すき間から光だけがもれる
const lost = (x, z, s = 1, par = G) => { const g = grp(x, 0, z, 0, par); const lt = new THREE.Mesh(new THREE.LatheGeometry([[0, 1.12], [0.07, 1.1], [0.17, 1.0], [0.25, 0.84], [0.27, 0.68], [0.27, 0.54], [0.32, 0.36], [0.4, 0.16], [0.5, 0.0]].map(([x, y]) => new THREE.Vector2(x, y)), 28), new THREE.MeshStandardMaterial({ color: '#8a7ab8', roughness: 0.95, side: THREE.DoubleSide })); lt.castShadow = true; add(lt, 0, 0, 0, 0, g); const fc = disc(0.17, gl('#14121e'), 0, 0.76, 0.272, g); fc.scale.set(0.95, 1.15, 1); const e = grp(0, 0.77, 0.285, 0, g); for (const k of [-1, 1]) sph(0.038, gl('#fff0a8'), k * 0.07, 0, 0, e); for (let i = 0; i < 5; i++) { const q = bx(0.02, 0.4, 0.02, '#6a5c98', Math.sin(i - 2) * 0.36, 0.22, Math.cos(i - 2) * 0.36, i - 2, g); q.rotation.x = -0.4; } g.userData.e = e; g.scale.setScalar(s); return g; };
const pine = (x, z, s = 1, c = '#1e4a3c') => { const g = grp(x, 0, z); cyl(0.13, 0.18, 1.2, '#3a2c28', 0, 0.6, 0, g, 9); for (let i = 0; i < 3; i++) cone(0.95 - i * 0.24, 1.35, c, 0, 1.5 + i * 0.78, 0, 10, g); g.scale.setScalar(s); return g; };
const night = (c, g) => { bx(80, 0.05, 40, g, 0, 0.02, -14); bx(30, 18, 0.2, gl(c), 0, 5, -20); stars(70, 1.5, 11, -19.8, 18); };
const Q = T('？', GOLD, INK, 0.7), EX = T('！', '#e24050', '#ffffff', 0.7), SY = T('しーっ', '#ffffff', INK, 0.7);
const A1 = set(() => { night('#1c2c58', '#243c34'); [[-1.5, -5, 1.0], [1.55, -5.2, 1.05], [-2.0, -7.5, 1.3], [2.0, -7.6, 1.25], [-0.95, -9.5, 1.2], [1.1, -10, 1.3]].forEach(([x, z, s]) => pine(x, z, s)); const l = lost(0, -3.6, 1.12); l.position.y = 0.42; const rk = cyl(0.62, 0.8, 0.44, '#4a5260', 0, 0.22, -3.6, G, 9); const u = grp(0, 3.0, -13); sph(0.16, gl('#fff4c0'), 0, 0, 0, u); const bm = sph(0.42, gl('#ffe8a0', 0.3), 0, 0, 0, u); const li = lamp('#ffdc90', 9, 5, 0, 1.0, -2.6); lamp('#7090e0', 9, 9, -1, 3, -2); return { l, u, bm, li }; });
const A2 = set(() => { night('#1a2444', '#22342e'); [[-1.7, -4.6, 1.1], [1.7, -4.8, 1.15], [-2.2, -8, 1.4], [2.2, -8, 1.4], [0, -11, 1.3]].forEach(([x, z, s]) => pine(x, z, s)); const m = [[-0.85, -6.2], [0, -7.0], [0.85, -6.2]].map(([x, z]) => shade(who(DARK, x, z))); const b = m.map((p) => { const g = grp(0, 1.0, 0.35, 0, p); const k = cone(0.34, 1.7, gl('#fff2b8', 0.4), 0, 0, 0.85, 24, g); k.rotation.x = -Math.PI / 2; sph(0.09, gl('#fffbe0'), 0, 0, 0, g); return g; }); lamp('#8098e0', 8, 9, 0, 3, -2.6); return { m, b }; });
const B1 = set(() => { night('#3a4a80', '#4a6a4c'); const h = grp(-0.1, 0, -7.6); bx(3.0, 1.9, 1.8, '#c8a888', 0, 0.95, 0, 0, h); const r = cone(2.5, 1.2, '#6a4a48', 0, 2.5, 0, 4, h); r.rotation.y = Math.PI / 4; r.scale.z = 0.8; for (const s of [-1, 1]) bx(0.6, 0.6, 0.05, gl('#ffe0a0'), s * 0.9, 1.15, 0.93, 0, h); bx(0.5, 1.05, 0.05, '#7a4a3a', 0, 0.53, 0.93, 0, h); for (const [x, z, s] of [[-2.0, -9.6, 1.3], [2.1, -9.6, 1.4], [-1.95, -5.6, 0.8], [1.9, -5.6, 0.85], [0.6, -11, 1.4]]) pine(x, z, s, '#2a5a48'); const b = child(BOY, 0, -3.4, 0, 0.88); const bl = sph(0.13, '#f4f0e8', 0, 0, 0); lamp('#ffdcb0', 10, 8, 0.6, 3, -1.6); return { b, bl }; });
const B2 = set(() => { night('#1c2850', '#2c4438'); pine(-1.8, -6.5, 1.2); pine(1.9, -6.8, 1.25); for (let i = 0; i < 9; i++) sph(0.34 + (i % 3) * 0.07, ['#2f6a48', '#285a40', '#387a52'][i % 3], 0.15 + (i % 5) * 0.27, 0.24 + Math.floor(i / 5) * 0.42, -4.3 + (i % 2) * 0.12); const l = lost(0.66, -4.55, 1.0); l.position.y = 0.42; l.rotation.y = -0.45; const b = child(BOY, -0.62, -3.2, 0.95, 0.86); const f = grp(0, -0.66, 0.06, 0, b.userData.arms[1]); cyl(0.06, 0.05, 0.24, '#e8c040', 0, -0.06, 0, f, 14); const c = cone(0.42, 1.5, gl('#fff2b0', 0.28), 0, -0.88, 0, 24, f); lamp('#a8c0ff', 9, 7, -0.4, 2.8, -1.6); return { l, b }; });
const C1 = set(() => { room(8, 9, '#6a7aa8', '#8a6a54', -5); bx(2.3, 2.6, 0.1, '#e8dcc8', 0.45, 1.3, -4.86); for (const s of [0, 1]) for (let i = 0; i < 9; i++) bx(0.92, 0.1, 0.04, s ? '#d8c8ac' : '#d0c0a4', -0.05 + s * 1.02, 0.4 + i * 0.25, -4.78); const g = bx(0.09, 2.3, 0.05, gl('#ffe890'), 0.46, 1.25, -4.74); for (let i = 0; i < 8; i++) bx(0.86, 0.05, 0.03, gl('#ffe890', 0.8), 0.97, 0.52 + i * 0.25, -4.75); const b = child(BOY, -0.28, -3.3, 0.05, 0.9); for (const [x, y, z, r, c] of [[1.0, 0.18, -3.5, 0.18, '#e86a5a'], [-1.1, 0.16, -3.8, 0.16, '#f0c050']]) sph(r, c, x, y, z); bx(0.4, 0.3, 0.3, '#6ab090', 0.75, 0.16, -3.1, 0.4); const li = lamp('#ffe8a0', 8, 5, 0.5, 1.4, -3.6); lamp('#c0d0ff', 7, 8, -0.4, 3, -1.6); return { b, gp: g, li }; });
const C2 = set(() => { room(8, 9, '#50608c', '#6a5448', -5.2); const l = lost(0, -3.7, 0.95); const k = [child(BOY, -0.72, -3.5, 1.1, 0.84), child(BRO, 0.76, -3.7, -1.1, 0.98), child(SIS, 0.42, -2.95, -2.4, 0.62)]; bx(0.95, 2.1, 0.06, gl('#ffcf90'), -1.0, 1.05, -5.06); const a = shade(who({ ...DARK, long: true, skirt: true }, -1.0, -4.98)); a.scale.setScalar(0.92); a.scale.z = 0.05; const li = lamp('#ffe090', 10, 4, 0, 1.3, -3.0); lamp('#a8b8ff', 6, 8, 0, 3, -1.6); return { l, k, a, li }; });
const D1 = set(() => { bx(30, 18, 0.2, gl('#151a40'), 0, 5, -20); stars(110, -1, 11, -19.8, 18); const p = [[-1.0, 2.0, -7, 0.42, '#e8a058'], [1.15, 1.55, -7.5, 0.55, '#6a90d8'], [0.1, 2.35, -9, 0.4, '#d880a0']].map(([x, y, z, r, c]) => { const g = grp(x, y, z); sph(r, c, 0, 0, 0, g); return g; }); const rg = ring(0.72, 0.06, '#f0d8a0', 0, 0, 0, p[0]); rg.rotation.x = 1.25; const hill = sph(3, '#3a4a78', 0, -2.35, -4); hill.scale.set(1.2, 1, 1); const l = lost(0, -3.8, 1.05); l.position.y = 0.62; const sh = [0, 1, 2].map(() => bx(0.9, 0.03, 0.02, gl('#fffbe0'), 0, 0, -15)); const li = lamp('#ffe0a0', 9, 4, 0, 1.6, -2.8); lamp('#90a0ff', 9, 9, 0, 3.4, -1.6); return { p, l, sh, li }; });
const D2 = set(() => { room(8, 9, '#8a6a88', '#7a5850', -5); bx(1.5, 1.4, 0.06, '#e8e0d8', 0, 2.05, -4.88); bx(1.34, 1.24, 0.05, gl('#2a3a78'), 0, 2.05, -4.84); stars(14, 1.55, 2.6, -4.8, 1.2); bx(2.6, 0.12, 1.1, '#c88a78', 0, 0.09, -3.6); const b = sit(child(BOY, -0.52, -3.5, 0.5, 0.9), -0.52), l = lost(0.52, -3.6, 1.05); l.position.y = 0.12; const h = [0, 1, 2, 3, 4].map(() => heart(0.1, gl('#ff7a90'), 0, 0, 0)); const li = lamp('#ffd890', 8, 4, 0.3, 1.3, -2.7); lamp('#ffd8c0', 7, 8, 0, 3, -1.4); return { b, l, h, li }; });
const E1 = set(() => { bx(14, 9, 0.2, '#38507c', 0, 3, -7); bx(80, 0.05, 30, '#4a5a78', 0, 0.02, -10); const cm = grp(-0.5, 0, -3.8, 0.55); for (let i = 0; i < 3; i++) { const q = cyl(0.03, 0.03, 1.15, '#2a2c34', Math.cos(i * 2.1) * 0.24, 0.55, Math.sin(i * 2.1) * 0.24, cm, 8); q.rotation.z = Math.cos(i * 2.1) * 0.42; q.rotation.x = -Math.sin(i * 2.1) * 0.42; } bx(0.36, 0.42, 0.66, '#24262e', 0, 1.3, 0, 0, cm); const ln = cyl(0.13, 0.16, 0.26, '#50545e', 0, 1.3, 0.44, cm, 20); ln.rotation.x = Math.PI / 2; const rl = [-0.17, 0.2].map(z => { const g = grp(0, 1.72, z, 0, cm); const r = cyl(0.21, 0.21, 0.08, '#8a8e98', 0, 0, 0, g, 24); r.rotation.z = Math.PI / 2; for (let i = 0; i < 4; i++) sph(0.05, '#24262e', 0.04, Math.cos(i * 1.57) * 0.11, Math.sin(i * 1.57) * 0.11, g); return g; }); const ch = grp(0.66, 0, -3.7, -0.4); bx(0.6, 0.06, 0.5, '#c84848', 0, 0.72, 0, 0, ch); bx(0.6, 0.26, 0.05, '#c84848', 0, 1.24, -0.22, 0, ch); for (const s of [-1, 1]) { for (const k of [-1, 1]) { const q = bx(0.045, 0.9, 0.045, '#c8a070', s * 0.29, 0.4, 0, 0, ch); q.rotation.x = k * 0.55; } bx(0.045, 0.72, 0.045, '#c8a070', s * 0.29, 1.05, -0.22, 0, ch); bx(0.06, 0.05, 0.5, '#c8a070', s * 0.29, 0.98, 0, 0, ch); } lamp('#ffe8c8', 11, 8, 0, 3, -1.8); return { rl }; });
const Y = mark('1982', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 1.05 });
const E2 = set(() => { bx(14, 9, 0.2, '#3a2a58', 0, 3, -7); bx(80, 0.05, 30, '#4a3868', 0, 0.02, -10); const gm = new THREE.MeshStandardMaterial({ color: '#f0c050', metalness: 0.55, roughness: 0.3, emissive: '#6a4408' }); bx(0.8, 0.8, 0.7, '#2a2040', 0, 0.4, -3.7); const g = grp(0, 0.82, -3.7); bx(0.42, 0.12, 0.42, gm, 0, 0.06, 0, 0, g); cyl(0.06, 0.1, 0.34, gm, 0, 0.28, 0, g); cyl(0.36, 0.16, 0.56, gm, 0, 0.72, 0, g, 32); for (const s of [-1, 1]) { const r = ring(0.16, 0.035, gm, s * 0.4, 0.76, 0, g); r.scale.y = 1.2; } const o = [0, 1, 2].map(i => sph(0.12, ['#6ac0f0', '#ff9a70', '#b090ff'][i], 0, 0, 0)); const s = []; for (let i = 0; i < 26; i++) s.push(sph(0.03, gl(['#fff0a0', '#a0e0ff', '#ffb0d8'][i % 3]), 0, 0, 0)); lamp('#ffe8c0', 13, 8, 0, 3, -1.8); return { cp: g, o, s }; });
const wheel = (x, z, par) => { const w = grp(x, 0.38, z, 0, par); ring(0.35, 0.035, '#1c1e24', 0, 0, 0, w); for (let i = 0; i < 6; i++) bx(0.012, 0.68, 0.012, '#c8ccd4', 0, 0, 0, 0, w).rotation.z = i * Math.PI / 6; return w; };
const F1 = set(() => { night('#1a2454', '#2c4a44'); const g = grp(0, 0.18, -3.7, 0.25); const w = [wheel(-0.56, 0, g), wheel(0.56, 0, g)]; const bar = (x1, y1, x2, y2, c = '#e0a030') => { const L = Math.hypot(x2 - x1, y2 - y1); const m = bx(L, 0.06, 0.06, c, (x1 + x2) / 2, (y1 + y2) / 2, 0, 0, g); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); }; bar(-0.56, 0.38, -0.2, 0.92); bar(-0.2, 0.92, 0.4, 0.92); bar(-0.05, 0.4, 0.4, 0.92); bar(-0.05, 0.4, -0.22, 1.02); bar(-0.56, 0.38, -0.05, 0.4); bar(0.56, 0.38, 0.38, 1.08); bx(0.3, 0.06, 0.16, '#2a2422', -0.24, 1.06, 0, 0, g); bx(0.05, 0.05, 0.56, '#2a2c34', 0.38, 1.1, 0, 0, g); bx(0.1, 0.1, 0.1, gl('#fff4c0'), 0.52, 0.98, 0, 0, g); const sp = []; for (let i = 0; i < 22; i++) sp.push(sph(0.032, gl(['#fff0a0', '#a8d8ff'][i % 2]), 0, 0, 0)); for (const [x, z, s] of [[-2.1, -9, 1.0], [2.1, -9, 1.0], [-1.5, -12, 1.0], [1.4, -12.5, 0.9]]) pine(x, z, s); lamp('#d0dcff', 12, 8, 0, 3, -1.6); return { bk: g, w, sp }; });
const F2 = set(() => { night('#201c50', '#3a3468'); const l = lost(0, -3.9, 1.15); const bm = cone(1.15, 6.2, gl('#ffe8a0', 0.2), 0, 2.9, -4.2, 32); const r = [0, 1, 2].map(i => { const q = ring(0.6 + i * 0.3, 0.035, gl('#ffd880', 0.8), 0, 0.1, -3.9); q.rotation.x = Math.PI / 2; return q; }); const li = lamp('#ffe0a0', 10, 5, 0, 1.6, -2.7); lamp('#a0a8ff', 6, 8, 0, 3, -1.6); return { l, bm, r, li }; });
const TT = mark('○.○.', PAPER, { w: 520, h: 180, size: 128, color: INK, sx: 1.2 });
const breathe = (l, li, c) => { const k = 0.5 + 0.5 * Math.sin(c * 2.6); l.scale.y = l.scale.x * (1 + k * 0.03); l.userData.e.scale.y = (c % 2.3) > 2.15 ? 0.1 : 1; if (li) li.intensity = 6 + k * 6; };

const VIEWS = [
  (c, d) => { open(A1, -4); air('#1c2c58', 1.2, 0.75); breathe(A1.l, A1.li, c); A1.l.rotation.y = Math.sin(c * 1.4) * 0.3; A1.u.position.y = 2.75 + c * 0.22; A1.u.position.x = Math.sin(c * 0.8) * 0.2; A1.bm.scale.setScalar(1 + Math.sin(c * 5) * 0.2); P0(c, d, 0, 1.4, -4); at(Q, 0.6, 1.72, -3.5, c < 0.01 ? 1 : (c + 0.5) / 0.3); },
  (c, d) => { open(A2, -5); air('#1a2444', 1.1, 0.65); A2.m.forEach((p, i) => { p.position.z = [-6.2, -7.0, -6.2][i] + c * 0.22; poseWalk(p, c * 5 + i, 0.7); arms(p, -0.1, -1.2); }); A2.b.forEach((g, i) => { g.rotation.y = Math.sin(c * 1.7 + i * 2) * 0.55; g.rotation.x = 0.3; }); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(B1, -4); air('#3a4a80', 1.2, 0.95); nod(B1.b, 0, Math.sin(c * 1.3) * 0.2); const u = Math.abs(Math.sin(c * 2.4)); arms(B1.b, -0.2, -1.3 - u * 0.2); B1.bl.position.set(0.52, 1.05 + u * 0.75, -2.85); P0(c, d, 0, 1.4); },
  (c, d) => { open(B2, -4); air('#1c2850', 1.15, 0.75); breathe(B2.l, null, c); arms(B2.b, -0.5, -1.35 + Math.sin(c * 2) * 0.05); B2.b.position.x = -0.62 - ease(clamp((c - 0.6) / 0.3)) * 0.06; P0(c, d, 0, 1.4); at(EX, -0.56, 2.05, -3.2, (c - 0.6) / 0.2); },
  (c, d) => { open(C1); air('#6a7aa8', 1.05, 0.8); arms(C1.b, -0.2, -2.25); C1.b.userData.arms[1].rotation.z = -0.42; nod(C1.b, 0, Math.sin(c * 2) * 0.35); const k = 0.5 + 0.5 * Math.sin(c * 2.6); C1.li.intensity = 6 + k * 8; C1.gp.scale.x = 0.8 + k * 0.6; P0(c, d, 0, 1.4); at(SY, -0.4, 2.13, -3.2, (c - 0.6) / 0.2); },
  (c, d) => { open(C2); air('#50608c', 1.05, 0.75); breathe(C2.l, C2.li, c); C2.k.forEach((p, i) => { nod(p, 0.12, Math.sin(c * 1.6 + i * 2) * 0.12); }); arms(C2.k[0], -0.5, -0.9); arms(C2.k[1], -0.8, -0.4); arms(C2.k[2], -1.0 - Math.sin(c * 4) * 0.2, -1.0 + Math.sin(c * 4) * 0.2); C2.a.position.x = -1.12 + ease(clamp(c / 3)) * 0.2; P0(c, d, 0, 1.35); },
  (c, d) => { open(D1, -4); S.floor.visible = false; air('#151a40', 1.15, 0.9); breathe(D1.l, D1.li, c); D1.p.forEach((g, i) => { g.rotation.y = c * (0.4 + i * 0.1); g.position.y = [2.0, 1.55, 2.35][i] + Math.sin(c + i * 2) * 0.06; }); D1.sh.forEach((m, i) => { const u = (c * 0.5 + i * 0.35) % 1; m.position.set(3.4 - u * 7, 5.2 - u * 2.6 - i * 0.5, -15); m.rotation.z = 0.36; m.scale.x = Math.sin(u * Math.PI) + 0.01; }); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(D2); air('#8a6a88', 1.05, 0.8); breathe(D2.l, D2.li, c); nod(D2.b, 0.05, 0.35 + Math.sin(c * 1.4) * 0.1); arms(D2.b, -0.6, -1.0 + Math.sin(c * 2.6) * 0.15); D2.h.forEach((h, i) => { const u = (c * 0.35 + i / 5) % 1; h.position.set(0.02 + Math.sin(u * 6 + i) * 0.18, 0.95 + u * 1.2, -3.7); h.scale.setScalar(0.11 * Math.sin(u * Math.PI) + 0.001); }); P0(c, d, 0, 1.35); },
  (c, d) => { open(E1); air('#38507c', 1.15, 0.95); E1.rl.forEach(g => { g.rotation.x = c * 3; }); P0(c, d, 0, 1.45); at(Y, 0, 2.28, -3.3, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#3a2a58', 1.1, 0.95); E2.cp.rotation.y = c * 0.9; E2.o.forEach((m, i) => { const a = c * 1.5 + i * 2.094; m.position.set(Math.cos(a) * 0.95, 1.65 + Math.sin(a) * 0.3, -3.7 + Math.sin(a) * 0.5); }); E2.s.forEach((m, i) => { const a = c * 0.8 + i * 2.4, r = 0.55 + (i % 6) * 0.13; m.position.set(Math.cos(a) * r, 1.6 + Math.sin(a) * r * 0.75, -4.2); m.scale.setScalar(0.7 + Math.sin(c * 5 + i) * 0.4); }); P0(c, d, 0, 1.45); },
  (c, d) => { open(F1, -4); air('#1a2454', 1.2, 0.85); const u = ease(clamp((c - 0.4) / 2.4)); F1.bk.position.y = 0.3 + u * 0.55 + Math.sin(c * 2) * 0.03 * u; F1.bk.rotation.z = u * 0.14; F1.w.forEach(w => { w.rotation.z = -c * 5; }); F1.sp.forEach((m, i) => { const v = (c * 0.6 + i / 22) % 1; m.position.set(-1.0 + (i * 0.6180339 % 1) * 2.0, 0.1 + v * (0.5 + u * 0.6), -3.7 + (i % 3) * 0.2); m.scale.setScalar(u * (1 - v) * 1.2 + 0.001); }); P0(c, d, 0, 1.4); },
  (c, d) => { open(F2, -4); air('#201c50', 1.15, 0.8); breathe(F2.l, F2.li, c); F2.l.position.y = 0.35 + Math.abs(Math.sin(c * 1.4)) * 0.12; F2.bm.material.opacity = 0.18 + Math.sin(c * 3) * 0.05; F2.r.forEach((q, i) => { q.position.y = 0.1 + ((c * 0.5 + i / 3) % 1) * 1.7; q.material.opacity = 0.8 * (1 - (c * 0.5 + i / 3) % 1); }); P0(c, d, 0, 1.4, -3.6); pin(TT, 0.68, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['森に、残されたのは誰？', '追っ手が、せまっていた', '森のそばの、男の子', 'そこに、いたのは…', '家に、かくまう', 'きょうだいだけの、秘密', '迷子は、宇宙から来た', 'ちがうのに、通じあう', '1982年のアメリカ映画', 'アカデミー賞を、受賞', '自転車が、空を飛ぶ', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '夜の森に、たったひとり<br>置いていかれてしまった。'],
  [4.6, 9.0, '追っ手がせまり、仲間は<br>逃げるように帰っていった。'],
  [9.2, 13.2, '森のそばに住む、<br>10歳の男の子。'],
  [13.2, 17.0, 'ある日、男の子は<br>その迷子に、出会ってしまう。'],
  [17.2, 21.0, '男の子は、迷子を<br>自分の家に、かくまった。'],
  [21.0, 25.0, 'お兄ちゃんと妹も巻きこんで、<br>秘密の仲間になっていく。'],
  [25.2, 29.0, '実は、その迷子は<br>宇宙から来ていた。'],
  [29.0, 33.0, '生まれた星がちがっても、<br>少しずつ、心が通いあう。'],
  [33.2, 37.4, '1982年のアメリカ映画。<br>監督は、スピルバーグ。'],
  [37.4, 41.8, 'アカデミー賞では、<br>視覚効果賞を受賞。'],
  [42.2, 45.6, '自転車が、夜空を飛ぶ。<br>誰もが知っている、あの映画。'],
  [45.6, 49.0, 'タイトルは、アルファベット<br>たったの2文字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>E.T.'],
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
    id: 'q292', v2: true, answer: 'E.T.',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 29210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [13.2, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [18.2, 'bubble'], [21.0, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.0, 'whoosh'], [30.4, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '夜の森に': 'よるのもりに', '置いて': 'おいて', '追っ手がせまり、仲間は逃げるように帰って': 'おってがせまり、なかまはにげるようにかえって', '森のそばに住む、10歳の男の子': 'もりのそばにすむ、じゅっさいのおとこのこ', 'ある日、男の子はその迷子に、出会って': 'あるひ、おとこのこはそのまいごに、であって', '男の子は、迷子を自分の家に': 'おとこのこは、まいごをじぶんのいえに', 'お兄ちゃんと妹も巻きこんで、秘密の仲間': 'おにいちゃんといもうともまきこんで、ひみつのなかま', '実は、その迷子は宇宙から来て': 'じつは、そのまいごはうちゅうからきて', '生まれた星': 'うまれたほし', '少しずつ、心が通いあう': 'すこしずつ、こころがかよいあう', '1982年のアメリカ映画': 'せんきゅうひゃくはちじゅうにねんのアメリカえいが', '監督': 'かんとく', 'アカデミー賞では、視覚効果賞を受賞': 'アカデミーしょうでは、しかくこうかしょうをじゅしょう', '自転車が、夜空を飛ぶ': 'じてんしゃが、よぞらをとぶ', '誰もが知っている、あの映画': 'だれもがしっている、あのえいが', '2文字': 'にもじ', 'E.T.': 'イーティー。', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夜の森に、たったひとり置いていかれてしまった。追っ手がせまり、仲間は逃げるように帰っていった。森のそばに住む10歳の男の子は、その迷子に出会ってしまう。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Hulu', '洋画', '名作映画'],
  },
});
applyQuizCards({ answer: 'E.T.', info: 'Prime Video・Hulu｜映画・115分', answerSize: 190 });
