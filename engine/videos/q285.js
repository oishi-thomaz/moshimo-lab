import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #285 爆弾（映画・日本・2025年10月31日公開・137分。Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/bao-dan（定額：Netflix）と Filmarks の配信欄 filmarks.com/movies/120747/vod（Netflix 見放題、U-NEXT はレンタル）で2026/12/24確認。
//   Filmarks 4.0・レビュー180,249件 filmarks.com/movies/120747）
// 確かめた事実（2026/12/24）：
//   ・eiga.com/movie/103262：「このミステリーがすごい！2023年版」で1位の呉勝浩の同名ベストセラー小説を実写映画化したリアルタイムサスペンス。取調室での攻防と都内各地での捜索を同時進行で描く。
//     酔った勢いで自販機と店員に暴行を働き、警察に連行された正体不明の中年男。霊感が働くとうそぶいて予告する。言葉通りに都内で爆発が起こり、この後も1時間おきに3回爆発すると言う。
//     尋問をのらりくらりとかわしながら、謎めいたクイズを出し、刑事たちを翻弄していく。主演は男との交渉に挑む刑事役。2025年製作／137分／PG12／日本
// 構成：1 酔って暴れた男が連行・霊感で事件を予告 → 2 正体不明の男・交渉を任された刑事 → 3 言葉どおりに事件が起こる・1時間おきに3回
//   → 4 なぞめいたクイズ・街じゅうを走る → 5 2025年の日本映画・このミス1位の原作 → 6 決め手：取調室と捜索が同時進行・漢字2文字
// 題名の言葉（爆弾・爆発）は答えまで字幕・札・キャプションに出さない。男の正体・結末は言わない。人物名は出さない。俳優の見た目・衣装・有名な場面の構図は使わない
const S = quizStage({ bg: '#1c2438', floor: '#2a3044', fogNear: 30, fogFar: 120 });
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

const GUY = MAN('#8a7a5c', { hair: '#4a4440', pants: '#4a463e' }), DET = MAN('#e8ecf2', { hair: '#14161c', tie: true });
const COP = MAN('#3a5a92', { pants: '#1c2440' });
const capOn = (p, c = '#1c2c54') => { bx(0.46, 0.14, 0.44, c, 0, 0.56, 0, 0, p.userData.head); bx(0.4, 0.04, 0.2, INK, 0, 0.5, 0.28, 0, p.userData.head); bx(0.1, 0.08, 0.02, GOLD, 0, 0.57, 0.23, 0, p.userData.head); return p; };
function cell(wall = '#5c6a78') { room(7, 9, wall, '#4a5058', -5.4); bx(6.8, 0.12, 0.06, '#3c4652', 0, 1.2, -5.26); bx(1.9, 0.9, 0.05, '#2a323c', 0, 2.5, -5.27); bx(1.74, 0.76, 0.05, gl('#7c98ac'), 0, 2.5, -5.24); }

const A1 = set(() => { bx(60, 0.04, 30, '#303850', 0, 0.03, -10); city(-9, [3.6, 5.2, 4.2, 6.0, 4.6, 5.4, 3.8], ['#28324e', '#323c5a', '#242c46']); const vm = grp(-1.15, 0, -4.9, 0.2); bx(1.0, 2.1, 0.7, '#d8e4f0', 0, 1.05, 0, 0, vm); bx(0.82, 1.15, 0.04, gl('#f4fbff'), 0, 1.42, 0.37, 0, vm); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) bx(0.1, 0.22, 0.05, ['#e0484a', '#3a8ad0', '#4aa86a', '#e6b450', '#8a6ac0'][(r + k) % 5], -0.3 + k * 0.15, 1.08 + r * 0.36, 0.41, 0, vm); bx(0.7, 0.22, 0.04, '#2c3440', 0, 0.4, 0.37, 0, vm); const guy = who(GUY, 0, -3.3); const c1 = capOn(who(COP, -0.78, -3.5, 0.35)), c2 = capOn(who(COP, 0.78, -3.5, -0.35)); const pc = grp(1.5, 0, -6.4, -0.5); bx(1.2, 0.5, 2.0, '#e8ecf0', 0, 0.55, 0, 0, pc); bx(1.0, 0.4, 1.0, '#1c222c', 0, 0.98, 0, 0, pc); const l1 = bx(0.36, 0.16, 0.2, gl('#ff2030'), -0.24, 1.28, 0, 0, pc), l2 = bx(0.36, 0.16, 0.2, gl('#ff2030'), 0.24, 1.28, 0, 0, pc); const l = lamp('#ff3040', 6, 9, 0.6, 2.6, -2.4); lamp('#dff0ff', 7, 6, -0.4, 2.4, -2.2); return { guy, c1, c2, l1, l2, l }; });
const A2 = set(() => { cell('#4a4468'); table(0, -2.75, 1.9, 0.8, '#8a94a0'); const p = sit(who(GUY, 0, -3.5), -0.2); const o = []; for (let i = 0; i < 12; i++) o.push(sph(0.05, gl('#c890ff', 0.8), 0, 0, 0)); const r = [ring(0.62, 0.02, gl('#b070ff', 0.8), 0, 1.68, -3.75), ring(0.85, 0.015, gl('#d8a0ff', 0.55), 0, 1.68, -3.8)]; lamp('#b070ff', 9, 6, 0, 2.4, -2.5); return { p, o, r }; });
const YO = T('予告', RED, '#ffffff', 0.72);
const B1 = set(() => { room(7, 9, '#c8ccd0', '#5a6068', -4.6); for (let i = 0; i < 9; i++) bx(i % 2 ? 1.6 : 3.4, 0.025, 0.03, '#8a929c', 0, 0.6 + i * 0.25, -4.47); const p = who(GUY, 0, -3.7); const pl = grp(0, 1.06, -3.38); bx(0.72, 0.34, 0.04, INK, 0, 0, 0, 0, pl); const qm = []; for (let i = 0; i < 3; i++) qm.push(bx(0.13, 0.16, 0.02, gl('#5a6474'), -0.2 + i * 0.2, 0, 0.03, 0, pl)); lamp('#ffffff', 7, 7, 0, 3, -1.4); return { p, pl }; });
const QS = [0, 1, 2].map(() => T('？', '#4a5470', '#ffffff', 0.7));
const B2 = set(() => { cell(); table(0, -3.1, 1.0, 0.8, '#98a2ae'); const a = sit(who(GUY, -0.82, -3.2, 1.15), -0.2), b = sit(who(DET, 0.82, -3.2, -1.15), -0.2); bx(0.06, 0.8, 0.06, INK, 0, 3.6, -3.2); const s = cone(0.34, 0.26, '#2c343e', 0, 3.1, -3.2, 20); const bt = cone(0.95, 2.1, gl('#fff0c0', 0.12), 0, 1.95, -3.2, 24); lamp('#ffe8b0', 11, 6, 0, 2.6, -2.8); return { a, b }; });
const C1 = set(() => { bx(80, 0.05, 40, '#1a2036', 0, 0.02, -14); city(-12, [4.4, 6.4, 5.0, 7.4, 5.6, 8.0, 5.2, 6.6, 4.6], ['#28324e', '#38446a', '#202a48'], '#ffe0a0'); const sm = []; for (let i = 0; i < 16; i++) sm.push(sph(0.5 + (i % 4) * 0.13, ['#5a5664', '#77707c', '#484654'][i % 3], 0, 0, -10.6)); const f = [sph(0.9, gl('#ffb040', 0.9), 0.4, 3.9, -10.2), sph(0.55, gl('#fff0b0', 0.95), 0.4, 3.9, -9.8)]; const l = lamp('#ff9030', 30, 16, 0.4, 4, -8.8); const p = [-0.75, 0, 0.75].map((x, i) => who(MAN(['#4a6a9a', '#a85a5a', '#5a8a6a'][i], { long: i === 1 }), x, -3.6, Math.PI)); return { sm, f, l, p }; });
const C2 = set(() => { room(7, 9, '#39435c', '#242c40', -4.8); const c = [0, 1, 2].map(i => clockFace(i === 1 ? 0.52 : 0.42, [-0.82, 0, 0.82][i], [1.55, 2.0, 1.55][i], -4.4)); const p = shade(who(DARK, 0, -3.1)); p.scale.setScalar(0.72); lamp('#ffe0a0', 9, 7, 0, 2.6, -2.2); return { c, p }; });
const D1 = set(() => { cell('#3e5a68'); table(0, -2.75, 1.9, 0.8, '#8a94a0'); const p = sit(who(GUY, 0, -3.5), -0.2); lamp('#d8f0ff', 9, 7, 0, 3, -1.6); return { p }; });
const QC = [RED, BLUE, GOLD, '#4aa86a', '#8a6ac0'].map((c, i) => T('？', c, i === 2 ? INK : '#ffffff', 0.86));
const D2 = set(() => { bx(60, 0.04, 30, '#4a5262', 0, 0.03, -10); for (let i = 0; i < 7; i++) bx(0.16, 0.02, 1.0, PAPER, 0, 0.065, -1.5 - i * 1.9); const b = [-1, 1].map(s => { const g = grp(0, 0, 0); for (let i = 0; i < 7; i++) { const h = 3.4 + (i * 1.7 % 2); bx(1.5, h, 1.9, ['#6a7a98', '#8a7280', '#5a7484'][(i + (s > 0 ? 1 : 0)) % 3], s * 2.5, h / 2, -3 - i * 2.2, 0, g); for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) bx(0.03, 0.4, 0.4, gl('#ffe8a8'), s * 1.73, 0.9 + r * 0.7, -3.4 - i * 2.2 + k * 0.8, 0, g); } return g; }); const p = [capOn(who(COP, -0.45, -3.2)), capOn(who({ ...COP, long: true, skin: '#f8dcc8' }, 0.5, -3.7))]; lamp('#ffe0b0', 9, 8, 0, 3, -1.4); return { b, p }; });
const E1 = set(() => { room(8, 9, '#7a4a3c', '#5a3c30', -5); for (let r = 0; r < 3; r++) { bx(4, 0.07, 0.5, '#4a3024', 0, 1.05 + r * 0.62, -4.7); for (let i = 0; i < 17; i++) bx(0.14, 0.36 + (i * 7 % 4) * 0.035, 0.32, ['#c85a4a', '#4a7aa8', '#e0b458', '#5a9a7a', '#e8dcc8', '#7a5a98'][(i * 5 + r) % 6], -1.7 + i * 0.21, 1.29 + r * 0.62, -4.62); } table(0, -3.0, 1.9, 0.7, '#a87850', 0.94); const bk = grp(0, 1.12, -2.95, 0.25); bx(0.5, 0.66, 0.16, '#1c1e28', 0, 0, 0, 0, bk); bx(0.46, 0.62, 0.17, PAPER, 0.035, 0, 0, 0, bk); bx(0.5, 0.66, 0.02, '#a02430', 0, 0, 0.1, 0, bk); bx(0.26, 0.05, 0.02, GOLD, 0, 0.12, 0.12, 0, bk); bx(0.26, 0.05, 0.02, GOLD, 0, 0, 0.12, 0, bk); lamp('#ffd8a0', 10, 8, 0, 3.2, -1.4); return { bk }; });
const Y = mark('2025', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 1.05 });
const E2 = set(() => { room(8, 9, '#2c3458', '#20263e', -5); [[0, 1.0, '#e6b450'], [-0.78, 0.68, '#c0c6d0'], [0.78, 0.5, '#c08850']].forEach(([x, h, c]) => bx(0.74, h, 0.74, c, x, h / 2, -3.6)); const mk = (x, y, c) => { const b = grp(x, y, -3.6, 0.2); bx(0.36, 0.48, 0.12, c, 0, 0, 0, 0, b); bx(0.33, 0.45, 0.13, PAPER, 0.03, 0, 0, 0, b); bx(0.36, 0.48, 0.02, c, 0, 0, 0.08, 0, b); return b; }; const b = [mk(0, 1.32, '#a02430'), mk(-0.78, 0.96, '#5a7a9a'), mk(0.78, 0.78, '#5a8a6a')]; const cr = grp(0, 1.68, -3.6); bx(0.34, 0.08, 0.06, gl('#ffd860'), 0, 0, 0, 0, cr); for (const s of [-1, 0, 1]) cone(0.06, 0.16, gl('#ffd860'), s * 0.13, 0.1, 0, 4, cr); const cf = []; for (let i = 0; i < 30; i++) cf.push(bx(0.06, 0.06, 0.015, gl([GOLD, '#ff8090', '#80c0ff'][i % 3]), -1.6 + (i * 0.6180339 % 1) * 3.2, 0, -4.6 + (i * 0.7548776 % 1) * 1.2)); lamp('#ffe8b0', 11, 8, 0, 3.4, -1.6); return { b, cr, cf }; });
const N1 = T('1位', RED, '#ffffff', 0.62);
const F1 = set(() => { bx(0.07, 6, 0.07, gl('#ffffff'), 0, 3, -2.6); bx(3.4, 6, 0.1, '#4a5a68', -1.75, 3, -4.6); bx(3.4, 0.04, 4, '#3a424c', -1.75, 0.04, -3.2); table(-0.72, -3.0, 0.9, 0.5, '#98a2ae'); const a = sit(who(GUY, -0.95, -3.7, 0.5), -0.2); a.scale.setScalar(0.86); const d = sit(who(DET, -0.42, -3.9, -0.5), -0.2); d.scale.setScalar(0.86); bx(3.4, 6, 0.1, '#28345a', 1.75, 3, -7.2); bx(3.4, 0.04, 6, '#444c60', 1.75, 0.04, -4.2); for (let i = 0; i < 4; i++) { const h = 2.4 + (i * 1.3 % 1.6); bx(0.62, h, 0.5, ['#3c4a70', '#506090'][i % 2], 0.5 + i * 0.66, h / 2, -6.4); for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) if ((r + k + i) % 3) bx(0.12, 0.16, 0.03, gl('#ffe8a8'), 0.37 + i * 0.66 + k * 0.26, 0.5 + r * 0.45, -6.13); } const p = capOn(who(COP, 0.68, -3.3, -0.1)); p.scale.setScalar(0.9); const fl = grp(0, -0.72, 0.1, 0, p.userData.arms[0]); bx(0.08, 0.2, 0.08, INK, 0, 0, 0, 0, fl); lamp('#ffe8b0', 6, 5, -0.8, 2.6, -2.6); lamp('#80a0ff', 7, 6, 0.9, 2.6, -2.2); return { a, d, p }; });
const F2 = set(() => { room(8, 9, '#20283e', '#161c2c', -5); const b = grp(0, 1.4, -3.3); bx(1.2, 0.68, 0.7, '#b08858', 0, 0, 0, 0, b); bx(0.18, 0.69, 0.71, '#d8c098', 0, 0, 0, 0, b); bx(1.6, 1.06, 1.0, '#3a4258', 0, 0.53, -3.3); const cl = clockFace(0.26, 0, 0.02, 0.4, b); const l1 = sph(0.06, gl('#ff2030'), -0.46, 0.2, 0.37, b); const l = lamp('#ff3040', 0, 5, 0, 1.8, -2.2); lamp('#a0c0ff', 6, 7, 0, 3.2, -1.6); const s = [who({ ...DARK }, -1.0, -4.4, 0.3), who({ ...DARK }, 1.0, -4.4, -0.3)].map(shade); return { b, cl, l1, l, s }; });
const TT = mark('○○', PAPER, { w: 420, h: 190, size: 140, color: INK, sx: 1.0 });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#26304c', 1.15, 0.95); const w = Math.sin(c * 2.6); poseWalk(A1.c1, c * 6, 0.35); poseWalk(A1.c2, c * 6 + 1, 0.35); A1.c1.userData.arms[1].rotation.x = -0.9; A1.c2.userData.arms[0].rotation.x = -0.9; const g = A1.guy; poseWalk(g, c * 5, 0.6); g.rotation.z = w * 0.12; g.rotation.y = w * 0.25; nod(g, 0.12, w * 0.4); g.userData.arms[0].rotation.x = -0.4 + w * 0.3; g.userData.arms[1].rotation.x = -0.4 - w * 0.3; const b = Math.sin(c * 9) > 0; A1.l1.visible = b; A1.l2.visible = !b; A1.l.intensity = b ? 7 : 2.5; P0(c, d, 0, 1.38); },
  (c, d) => { open(A2); air('#2c2848', 1.0, 0.8); arms(A2.p, -1.0, -2.5 + Math.sin(c * 3) * 0.12); nod(A2.p, -0.06, Math.sin(c * 1.6) * 0.3); A2.r.forEach((r, i) => { r.scale.setScalar(1 + ((c * 0.5 + i * 0.5) % 1) * 0.35); r.material.opacity = 0.85 * (1 - (c * 0.5 + i * 0.5) % 1); }); A2.o.forEach((s, i) => { const a = i * 0.5236 + c * 0.9; s.position.set(Math.cos(a) * 0.95, 1.62 + Math.sin(a) * 0.5, -3.7); }); P0(c, d); YO.position.set(-0.62, 2.08, -3.0); YO.userData.pop((c - 1.2) / 0.25); },
  (c, d) => { open(B1); air('#c8ccd0', 1.0, 0.9); arms(B1.p, -0.85, -0.85); nod(B1.p, 0, Math.sin(c * 1.3) * 0.55); B1.p.rotation.y = Math.sin(c * 0.9) * 0.12; P0(c, d, 0, 1.42); QS.forEach((q, i) => { q.position.set([-0.78, 0.8, 0.72][i], [2.0, 2.1, 1.45][i] + Math.sin(c * 2 + i) * 0.05, -3.5); q.userData.pop((c - 0.8 - i * 0.45) / 0.25); }); },
  (c, d) => { open(B2); air('#2a323e', 0.95, 0.75); nod(B2.a, 0.05, Math.sin(c * 1.1) * 0.25); arms(B2.a, -0.7, -0.7 + Math.sin(c * 2) * 0.12); arms(B2.b, -1.25, -1.05 + Math.sin(c * 3.4) * 0.18); nod(B2.b, 0.1, 0); P0(c, d, 0, 1.45); },
  (c, d) => { open(C1, -8); air('#28304e', 1.0, 0.8); const k = clamp(c / 0.5); C1.f.forEach((f, i) => { f.scale.setScalar(k * (1.3 + Math.sin(c * 11 + i) * 0.16) * lerp(1, 0.45, clamp((c - 1) / 3))); }); C1.l.intensity = 34 * k * lerp(1, 0.4, clamp((c - 1) / 3)); C1.sm.forEach((s, i) => { const u = (c * 0.28 + i / 16) % 1; s.visible = c > u * 1.6; s.position.set(0.4 + Math.sin(i * 2.1) * 0.35 * (0.6 + u) + u * 0.6, 4.1 + u * 4.2, -10.6); s.scale.setScalar(0.5 + u * 1.2); }); C1.p.forEach((p, i) => { arms(p, i === 1 ? -2.5 : -0.2, i === 1 ? -2.5 : i === 0 ? -1.9 : -0.2); }); pan(c, d, [0.4, 1.9, 1.0], [0, 1.9, 0.5], [0, 2.15, -5.5]); },
  (c, d) => { open(C2); air('#39435c', 0.95, 0.75); C2.c.forEach((k, i) => k.userData.set(c * 3.2 + i * 2.1)); arms(C2.p, 0, -2.5); P0(c, d, 0, 1.5, -3.4); },
  (c, d) => { open(D1); air('#34505e', 1.0, 0.85); arms(D1.p, -1.2 + Math.sin(c * 2.4) * 0.25, -1.2 - Math.sin(c * 2.4) * 0.25); nod(D1.p, 0, Math.sin(c * 1.7) * 0.25); QC.forEach((k, i) => { const a = Math.PI * (0.1 + i * 0.2); const u = clamp((c - i * 0.18) / 0.4); k.position.set(Math.cos(a) * 1.02 * ease(u), 1.5 + Math.sin(a) * 0.68 * ease(u), -3.62 + Math.sin(a) * -0.1); k.position.y += Math.sin(c * 2 + i) * 0.04; k.userData.pop(u); }); P0(c, d); },
  (c, d) => { open(D2); air('#586a8a', 1.1, 0.95); D2.b.forEach(b => { b.position.z = (c * 2.6) % 6.6 - 2.2; }); D2.p.forEach((p, i) => { poseWalk(p, c * 13 + i * 1.6, 1.5); nod(p, 0, Math.sin(c * 2.6 + i * 2) * 0.6); }); P0(c, d, 0, 1.35); },
  (c, d) => { open(E1); air('#6a4438', 1.0, 0.85); E1.bk.rotation.y = Math.sin(c * 1.1) * 0.4; E1.bk.position.y = 1.34 + Math.sin(c * 2) * 0.03; P0(c, d, 0, 1.45); Y.position.set(0, 2.08, -3.2); Y.userData.pop((c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#2c3458', 1.0, 0.85); E2.b[0].rotation.y = 0.2 + Math.sin(c * 1.4) * 0.3; E2.cr.position.y = 1.72 + Math.sin(c * 2.4) * 0.03; E2.cf.forEach((p, i) => { p.position.y = 3 - ((c * 0.7 + i * 0.37) % 3); p.rotation.set(c * 3 + i, c * 2 + i, 0); }); P0(c, d, 0, 1.35); N1.position.set(0, 2.14, -3.4); N1.userData.pop((c - 0.8) / 0.25); },
  (c, d) => { open(F1); S.floor.visible = false; air('#28304a', 1.0, 0.8); arms(F1.a, -0.7, -0.9 + Math.sin(c * 2.2) * 0.2); arms(F1.d, -1.2 + Math.sin(c * 3) * 0.15, -1.0); poseWalk(F1.p, c * 12, 1.4); nod(F1.p, 0, Math.sin(c * 3) * 0.5); pan(c, d, [0.12, 1.8, 0.75], [0, 1.8, 0.4], [0, 1.4, -3.2]); },
  (c, d) => { open(F2); air('#20283e', 1.0, 0.8); F2.cl.userData.set(c * 2.4); const b = Math.sin(c * 8) > 0; F2.l1.visible = b; F2.l.intensity = b ? 9 : 1.5; F2.s.forEach((p, i) => { arms(p, -1.0, -1.0); nod(p, 0.2, 0); }); P0(c, d, 0, 1.45); TT.position.set(0, 2.1, -3.0); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['酔って暴れた、なぞの男', '事件を、霊感で予告する', 'この男は、いったい何者？', '刑事との、にらみ合い', '予告が、本当になった', '次は、1時間後', '男が出す、なぞのクイズ', '街じゅうを、さがし回る', '2025年の日本映画', '「このミス」1位の原作', '取調室と街が、同時進行', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '酔って暴れた男が、<br>警察に連れていかれる。'],
  [4.6, 9.0, 'すると男は、霊感で<br>事件を予告しはじめた。'],
  [9.2, 13.2, '男は、正体不明。<br>質問にも、のらりくらり。'],
  [13.2, 17.0, '向き合うのは、<br>交渉を任された刑事。'],
  [17.2, 21.0, 'やがて、男の言葉どおり<br>街で事件が起こる。'],
  [21.0, 25.0, '男は言う。このあとも、<br>1時間おきに、あと3回。'],
  [25.2, 29.0, '男が出してくるのは、<br>なぞめいたクイズ。'],
  [29.0, 33.0, '刑事たちは手がかりを追い、<br>街じゅうを走り回る。'],
  [33.2, 37.4, '2025年の日本映画。<br>原作は、ベストセラー小説。'],
  [37.4, 41.8, '「このミス」で1位になった、<br>息もつけないサスペンス。'],
  [42.2, 45.6, '取調室と、街の捜索。<br>2つが、同時に進んでいく。'],
  [45.6, 49.0, 'タイトルは、漢字2文字。<br>街のどこかに、しかけた物。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>爆弾。'],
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
    id: 'q285', v2: true, answer: '爆弾',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 28510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [13.2, 'whoosh'], [14.2, 'bubble'], [17.0, 'whoosh'], [21.0, 'whoosh'], [22.2, 'bubble'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [38.4, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '酔って暴れた男': 'よってあばれたおとこ', '警察に連れていかれる': 'けいさつにつれていかれる', 'すると男は': 'するとおとこは', '霊感': 'れいかん', '事件': 'じけん', '予告': 'よこく', '男は、正体不明': 'おとこは、しょうたいふめい', '質問': 'しつもん', '向き合う': 'むきあう', '交渉を任された刑事': 'こうしょうをまかされたけいじ', '男の言葉どおり': 'おとこのことばどおり', '街で': 'まちで', '起こる': 'おこる', '男は言う': 'おとこはいう', '1時間おき': 'いちじかんおき', 'あと3回': 'あとさんかい', '男が出してくる': 'おとこがだしてくる', '刑事たち': 'けいじたち', '手がかりを追い': 'てがかりをおい', '街じゅう': 'まちじゅう', '走り回る': 'はしりまわる', '2025年の日本映画': 'にせんにじゅうごねんのにほんえいが', '原作': 'げんさく', '小説': 'しょうせつ', '1位': 'いちい', '息もつけない': 'いきもつけない', '取調室': 'とりしらべしつ', '街の捜索': 'まちのそうさく', '2つが': 'ふたつが', '同時に進んで': 'どうじにすすんで', '漢字2文字': 'かんじにもじ', '街のどこか': 'まちのどこか', 'しかけた物': 'しかけたもの', '爆弾': 'ばくだん', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n酔って暴れた男が、警察に連れていかれる。すると男は、霊感で事件を予告しはじめた。やがて、男の言葉どおりに街で事件が起こる。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', '映画好き', '邦画', 'サスペンス映画'],
  },
});
applyQuizCards({ answer: '爆弾', info: 'Netflix｜映画・137分', answerSize: 150 });
