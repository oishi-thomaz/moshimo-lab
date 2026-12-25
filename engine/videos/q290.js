import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #290 ウィキッド ふたりの魔女（映画・アメリカ・2024年／日本公開2025年3月7日・161分。U-NEXT・Netflix・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/wicked-2021（定額：Netflix・Amazon Prime Video・U-NEXT）と Filmarks の配信欄 filmarks.com/movies/103092/vod（U-NEXT・Netflix 見放題）で2026/12/25確認。
//   Filmarks 4.1・レビュー116,354件 filmarks.com/movies/103092）
// 確かめた事実（2026/12/25）：
//   ・eiga.com/movie/102037：「オズの魔法使い」に登場する魔女たちの知られざる物語。2003年初演の大ヒットブロードウェイミュージカルの映画化2部作の前編。
//     魔法と幻想の国の大学で出会った2人。緑色の肌をもち周囲から誤解される1人と、野心的で美しく人気者の1人が、寄宿舎で偶然ルームメイトに。見た目も性格も異なり最初は激しく衝突するが、
//     次第に友情を深める。この出会いがやがて国の運命を大きく変える。第97回アカデミー賞 美術賞・衣装デザイン賞を受賞。2024年製作／161分／G／アメリカ
// 構成：1 見た目のせいで誤解される女の子・思わぬ相手と相部屋 → 2 相手は人気者・正反対でぶつかる → 3 魔法と幻想の国・歌って踊る世界
//   → 4 親友になる・出会いが国の運命を変える → 5 2024年のアメリカ映画・ブロードウェイの舞台・アカデミー賞 → 6 決め手：オズの魔女たちの始まりの物語・○○○○○ ふたりの魔女
// 緑色の肌は5段目まで見せない（後ろ姿・影だけ）。その後の2人・国の秘密は言わない。人物名・学校名は出さない。俳優の見た目・衣装・有名な場面の構図・エメラルドの都・ロゴは使わない
const S = quizStage({ bg: '#c8c0e0', floor: '#8a80a0', fogNear: 30, fogFar: 120 });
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

const PG = LADY('#f0a0b8', { hair: '#f0d088', pants: '#fff0f4' }), QG = LADY('#4a5a9a', { hair: '#1e1c28', pants: '#34406e' });
// 主人公は5段目まで後ろ姿だけ（フードのついたマント）
const hooded = (x, z, ry = Math.PI) => { const p = who({ ...QG, skirt: false }, x, z, ry); const h = p.userData.head; h.children.forEach(m => { m.visible = false; }); const hd = sph(0.36, '#6a6890', 0, 0.22, -0.04, h); hd.scale.set(0.84, 1.1, 0.86); cyl(0.24, 0.27, 0.12, '#565480', 0, 1.5, -0.03, p, 24); const cp = cyl(0.27, 0.47, 1.0, '#62608a', 0, 1.0, -0.05, p, 24); cp.scale.z = 0.8; return p; };
const tower = (x, z, h, w, c, rf, par = G) => { cyl(w, w * 1.1, h, c, x, h / 2, z, par, 16); cone(w * 1.45, w * 2.6, rf, x, h + w * 1.3, z, 16, par); for (let i = 0; i < Math.floor(h / 0.8); i++) bx(w * 0.4, 0.26, 0.05, gl('#ffe8a0'), x, 0.6 + i * 0.8, z + w * 1.04, 0, par); };
const HS = T('ヒソヒソ', '#ffffff', INK, 0.62), HS2 = T('ヒソヒソ', '#ffffff', INK, 0.62), EH = T('えっ！？', '#ff6a90', '#ffffff', 0.72), WW = T('キャー！', GOLD, INK, 0.62);
const A1 = set(() => { room(9, 11, '#8a7cb0', '#5c5078', -7); for (let i = 0; i < 4; i++) { const x = -2.4 + i * 1.6; bx(0.9, 2.6, 0.06, gl('#ffe6b0'), x, 2.0, -6.86); disc(0.45, gl('#ffe6b0'), x, 3.3, -6.85); } const st = [[-0.95, -3.7, 0.9, '#d86a78', '#6a4030'], [-0.6, -4.7, 0.5, '#5a9ac0', '#c89a50'], [0.95, -3.7, -0.9, '#e0b050', '#3a2a22'], [0.6, -4.7, -0.5, '#6ab08a', '#8a4a34']].map(([x, z, r, c, h], i) => who(i % 2 ? MAN(c, { hair: h }) : LADY(c, { hair: h }), x, z, r)); const h = hooded(0, -3.0); lamp('#ffe0b0', 9, 9, 0, 3, -2.2); return { st, h }; });
const A2 = set(() => { room(8, 9, '#c8b0d8', '#8a6a5c', -5.4); bx(1.0, 2.1, 0.08, '#7a5440', 0, 1.05, -5.26); sph(0.05, GOLD, 0.36, 1.05, -5.18); for (const s of [-1, 1]) { bx(0.9, 0.32, 1.9, '#8a5c48', s * 1.25, 0.2, -4.3); bx(0.86, 0.16, 1.8, s < 0 ? '#f0a8c0' : '#6878b8', s * 1.25, 0.44, -4.3); bx(0.6, 0.14, 0.4, '#ffffff', s * 1.25, 0.58, -4.95); } const p = who(PG, -0.5, -3.7, 0.35), h = hooded(0.55, -2.9, Math.PI + 0.35); for (const [x, c] of [[-1.05, '#f07a9a'], [0.98, '#44508a']]) { bx(0.4, 0.5, 0.2, c, x, 0.27, -2.95); bx(0.16, 0.05, 0.05, INK, x, 0.56, -2.95); } lamp('#fff0d8', 9, 8, 0, 3, -1.8); return { p, h }; });
const B1 = set(() => { bx(14, 8, 0.2, '#e890b0', 0, 3, -7); bx(80, 0.05, 30, '#c87090', 0, 0.02, -10); for (let i = 0; i < 12; i++) { const r = bx(0.34, 6, 0.04, gl('#ffc0d4', 0.4), 0, 2, -6.7); r.geometry.translate(0, 3, 0); r.position.y = 1.4; r.rotation.z = i * Math.PI / 6; } cyl(0.8, 0.9, 0.3, '#fff0f4', 0, 0.15, -3.8, G, 32); const p = who(PG, 0, -3.8); p.position.y = 0.3; const f = [[-1.0, -3.5, 1.2, '#7a90c8'], [1.0, -3.5, -1.2, '#90b878'], [-1.05, -4.7, 0.9, '#d8a050'], [1.05, -4.7, -0.9, '#a878b8']].map(([x, z, r, c], i) => who(i % 2 ? LADY(c) : MAN(c), x, z, r)); const s = []; for (let i = 0; i < 12; i++) s.push(sph(0.035, gl('#fff8c8'), 0, 0, 0)); lamp('#fff0f0', 10, 8, 0, 3, -1.8); return { p, f, s }; });
const B2 = set(() => { bx(6, 9, 0.1, gl('#f29ab8'), -3, 3, -6); bx(6, 9, 0.1, gl('#4a5698'), 3, 3, -6); bx(6, 0.05, 20, '#e07a9c', -3, 0.03, -6); bx(6, 0.05, 20, '#36407a', 3, 0.03, -6); const a = shade(who({ ...DARK, long: true, skirt: true }, -0.58, -3.5, Math.PI / 2 - 0.1)), b = shade(who({ ...DARK, long: true, skirt: true }, 0.58, -3.5, -Math.PI / 2 + 0.1)); const cr = grp(0, 1.75, -3.7); [[0, 0.45, 0.45], [0.1, 0.14, -0.45], [0, -0.16, 0.45], [0.1, -0.46, -0.45]].forEach(([x, y, r]) => { bx(0.07, 0.38, 0.04, gl('#fff27a'), x, y, 0, 0, cr).rotation.z = r; }); for (let i = 0; i < 5; i++) { heart(0.1, gl('#ffd0e0'), -1.5 + (i % 2) * 0.7, 0.9 + i * 0.5, -5.7); bx(0.16, 0.22, 0.03, gl('#8a98d8'), 0.85 + (i % 2) * 0.6, 0.9 + i * 0.5, -5.7, 0); } return { a, b, cr }; });
const C1 = set(() => { bx(26, 16, 0.2, gl('#ffc8dc'), 0, 5, -22); for (let i = 0; i < 6; i++) add(new THREE.Mesh(new THREE.TorusGeometry(5.6 - i * 0.32, 0.17, 8, 60, Math.PI), gl(['#ff7a8a', '#ffb060', '#ffe880', '#90e0a0', '#80c0ff', '#c090ff'][i])), 0, -0.6, -18); bx(80, 0.05, 40, '#a8d890', 0, 0.02, -20); const isl = [[-1.7, 1.5, -9], [1.75, 2.0, -10], [0, 0.4, -12]].map(([x, y, z], i) => { const g = grp(x, y, z); cone(1.2, 1.5, '#a87a90', 0, -0.76, 0, 9, g).rotation.x = Math.PI; cyl(1.2, 1.2, 0.18, '#8acc78', 0, 0.02, 0, g, 24); tower(0, 0, 1.2 + (i === 2 ? 1.2 : 0), 0.26, '#fff4f8', ['#b080e0', '#f090b0', '#70a0e8'][i], g); tower(-0.55, 0.1, 0.8, 0.18, '#fff0e0', '#f0b860', g); tower(0.55, 0.1, 0.9, 0.18, '#f0f0ff', '#f090b0', g); return g; }); const bl = [0, 1, 2, 3].map(i => { const g = grp(); sph(0.3, ['#ff8aa0', '#ffd070', '#90c8ff', '#c8a0ff'][i], 0, 0, 0, g); bx(0.16, 0.13, 0.16, '#a87850', 0, -0.52, 0, 0, g); for (const s of [-1, 1]) bx(0.012, 0.26, 0.012, '#7a5a40', s * 0.07, -0.36, 0, 0, g); return g; }); for (let i = 0; i < 9; i++) { const x = (i % 2 ? 1 : -1) * (0.5 + (i % 4) * 0.32); cyl(0.03, 0.04, 0.5, '#fff0e0', x, 0.25, -4 - i * 0.4, G, 8); sph(0.17, ['#ff90b0', '#b090f0', '#ffd070'][i % 3], x, 0.55, -4 - i * 0.4); } return { isl, bl }; });
const C2 = set(() => { bx(14, 8, 0.2, '#5a3a90', 0, 3, -8); bx(80, 0.05, 30, '#7a50a8', 0, 0.02, -10); for (let i = 0; i < 5; i++) disc(0.34, gl(['#ff90b0', '#ffd070', '#90e0c0', '#90c0ff', '#e0a0ff'][i]), -2 + i, 3.1 + (i % 2) * 0.4, -7.8); const d = [[0, -3.5], [-0.78, -4.1], [0.78, -4.1], [-1.35, -5.0], [0, -5.0], [1.35, -5.0]].map(([x, z], i) => who((i % 2 ? MAN : LADY)(['#ff90a8', '#ffc860', '#80d0b0', '#80b0f0', '#d090f0', '#ff9a70'][i], { pants: ['#fff0f4', '#5a4070', '#4a4a80'][i % 3], hair: ['#6a3a2a', '#2a2422', '#d8a858'][i % 3] }), x, z)); const n = [0, 1, 2, 3, 4, 5].map(i => note(gl(['#ffe880', '#ffffff', '#ffb0d0'][i % 3]), 0, 0, 0, 1.0)); lamp('#ffd8f0', 14, 10, 0, 3.4, -2.2); return { d, n }; });
const D1 = set(() => { bx(80, 0.05, 40, '#3c4a80', 0, 0.02, -14); bx(14, 9, 0.2, '#34387c', 0, 3.4, -10); stars(60, 0.8, 7.5, -9.8, 10); disc(0.7, gl('#fff4c8'), 1.0, 2.5, -9.6); bx(1.9, 0.12, 0.6, '#8a6048', 0, 0.62, -3.7); for (const s of [-1, 1]) bx(0.12, 0.6, 0.5, '#6a4838', s * 0.75, 0.3, -3.7); const p = sit(who(PG, -0.36, -3.55, Math.PI), -0.18), h = sit(hooded(0.36, -3.55), -0.18); const ss = [0, 1, 2].map(() => bx(0.7, 0.025, 0.02, gl('#fffbe0'), 0, 0, -9.5)); const l = [0, 1, 2, 3, 4, 5, 6].map(() => sph(0.035, gl('#ffe890'), 0, 0, 0)); lamp('#ffd8b0', 9, 7, 0, 2.6, -1.8); return { p, h, ss, l }; });
const D2 = set(() => { bx(14, 9, 0.2, '#3a2c58', 0, 3.4, -11); bx(80, 0.05, 40, '#3c3458', 0, 0.02, -14); for (const [x, h, w] of [[0, 2.0, 0.42], [-0.85, 1.3, 0.3], [0.85, 1.4, 0.3], [-1.5, 0.8, 0.24], [1.5, 0.9, 0.24]]) tower(x, -8, h, w, '#8a7cb0', '#5a4888'); const sw = [0, 1, 2, 3, 4].map(i => { const r = ring(0.5 + i * 0.36, 0.13, gl(['#9a70d8', '#7a58c0', '#6448a8', '#523c90', '#443078'][i], 0.85), 0, 3.9, -8.6); r.scale.y = 0.34; return r; }); const bo = [-1, 1].map(s => { const g = grp(s * 0.95, 2.95, -7.6); [[0, 0.3, 0.4], [0.08, 0, -0.5], [0, -0.3, 0.4]].forEach(([x, y, r]) => { bx(0.07, 0.4, 0.03, gl('#fff6a0'), x, y, 0, 0, g).rotation.z = r; }); return g; }); const p = who(PG, -0.34, -4.0, Math.PI), h = hooded(0.34, -4.0); [p, h].forEach(o => o.scale.setScalar(0.72)); const l = lamp('#c8a0ff', 9, 10, 0, 3, -2.4); return { sw, bo, p, h, l }; });
const E1 = set(() => { room(9, 10, '#38203c', '#6a4234', -6.6); bx(5, 0.5, 2.4, '#a87048', 0, 0.25, -5.4); for (const k of [-1, 1]) for (let i = 0; i < 5; i++) bx(0.26, 5.4, 0.2, i % 2 ? '#c03048' : '#a02438', k * (1.15 + i * 0.25), 2.9, -4.9 + (i % 2) * 0.08); for (let i = 0; i < 12; i++) bx(0.32, 0.6, 0.14, i % 2 ? '#c03048' : '#a02438', -1.8 + i * 0.33, 3.7, -4.7); disc(0.95, gl('#ffd8a8', 0.7), 0, 1.45, -6.4); const a = shade(who({ ...DARK, long: true, skirt: true }, -0.36, -5.2)), b = shade(who({ ...DARK, long: true, skirt: true }, 0.36, -5.2)); a.position.y = b.position.y = 0.5; a.scale.setScalar(0.72); b.scale.setScalar(0.72); for (let i = 0; i < 5; i++) { const q = grp(-1.4 + i * 0.7, 0, -2.75); bx(0.5, 0.75, 0.14, '#8a2436', 0, 0.38, 0, 0, q); sph(0.17, '#1a141c', 0, 0.92, 0, q); } lamp('#ffd8a0', 14, 8, 0, 3.2, -3.4); return { a, b }; });
const Y = mark('2024', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 1.05 });
const E2 = set(() => { bx(14, 9, 0.2, '#5a2438', 0, 3, -7); bx(80, 0.05, 30, '#7a3448', 0, 0.02, -10); const cup = (x) => { bx(0.62, 0.9, 0.62, '#2a1a24', x, 0.45, -3.6); const g = grp(x, 0.92, -3.6); const gm = new THREE.MeshStandardMaterial({ color: '#f0c050', metalness: 0.55, roughness: 0.3, emissive: '#6a4408' }); bx(0.3, 0.1, 0.3, gm, 0, 0.05, 0, 0, g); cyl(0.05, 0.08, 0.26, gm, 0, 0.22, 0, g); cyl(0.27, 0.12, 0.42, gm, 0, 0.55, 0, g, 28); for (const s of [-1, 1]) { const r = ring(0.12, 0.028, gm, s * 0.3, 0.58, 0, g); r.scale.y = 1.2; } return g; }; const a = cup(-0.6), b = cup(0.6); const pal = grp(-0.6, 2.05, -4.0); const pd = cyl(0.27, 0.27, 0.05, '#e8c898', 0, 0, 0, pal, 28); pd.rotation.x = Math.PI / 2; pd.scale.z = 0.8; ['#ff6080', '#ffd050', '#60c0a0', '#6090f0'].forEach((c, i) => sph(0.05, c, Math.cos(i * 1.1 + 0.4) * 0.15, Math.sin(i * 1.1 + 0.4) * 0.12, 0.05, pal)); const dr = grp(0.6, 2.05, -4.0); bx(0.2, 0.24, 0.14, '#c0a0f0', 0, 0.16, 0, 0, dr); cyl(0.09, 0.32, 0.36, '#c0a0f0', 0, -0.12, 0, dr, 24); bx(0.22, 0.05, 0.16, '#ffe080', 0, 0.05, 0, 0, dr); for (const s of [-1, 1]) sph(0.08, '#d8c0ff', s * 0.13, 0.24, 0, dr); const s = []; for (let i = 0; i < 16; i++) s.push(sph(0.03, gl('#fff0a0'), 0, 0, 0)); lamp('#ffe0b0', 13, 8, 0, 3, -1.8); return { a, b, pal, dr, s }; });
const F1 = set(() => { bx(14, 9, 0.2, '#28305c', 0, 3.4, -8); bx(80, 0.05, 30, '#40386c', 0, 0.02, -10); stars(46, 0.6, 7.5, -7.8, 9); const a = who(LADY('#4a5a9a', { skin: '#78b86c', hair: '#1c1a24', pants: '#34406e' }), 0.48, -3.5, -0.18), b = who(PG, -0.48, -3.5, 0.18); const bk = grp(0, 0.05, -2.75); const s = []; for (let i = 0; i < 14; i++) s.push(sph(0.032, gl(['#a0ffb0', '#ffc0e0'][i % 2]), 0, 0, 0)); lamp('#ffe8d0', 10, 8, 0, 2.8, -1.4); return { a, b, bk, s }; });
const F2 = set(() => { bx(14, 9, 0.2, '#30204c', 0, 3.4, -9); bx(80, 0.05, 30, '#48306c', 0, 0.02, -10); stars(40, 0.6, 7.5, -8.8, 10); disc(1.15, gl('#fff0b8'), 0, 1.5, -8.2); const hat = (x, c, b) => { const g = grp(x, 1.0, -3.8); cyl(0.46, 0.46, 0.04, c, 0, 0, 0, g, 32); cone(0.27, 0.78, c, 0, 0.4, 0, 24, g); cyl(0.275, 0.285, 0.1, b, 0, 0.09, 0, g, 24); return g; }; const a = hat(-0.52, '#f0a8c4', '#ffffff'), b = hat(0.52, '#1e1a2c', '#5aa860'); const s = []; for (let i = 0; i < 14; i++) s.push(sph(0.03, gl('#ffe8a0'), 0, 0, 0)); lamp('#ffd8f0', 11, 8, 0, 2.8, -1.8); return { a, b, s }; });
const TT = mark('○○○○○ ふたりの魔女', PAPER, { w: 940, h: 150, size: 80, color: INK, sx: 1.95 });
const orb = (s, c, r = 1.1, y = 1.4, z = -3.6) => s.forEach((m, i) => { const a = i * 2.4 + c * 0.7; m.position.set(Math.cos(a) * r * (0.6 + (i % 4) * 0.15), y + Math.sin(a * 1.3) * 0.7, z + Math.sin(a) * 0.3); m.scale.setScalar(0.7 + Math.sin(c * 6 + i) * 0.4); });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#8a7cb0', 1.1, 0.95); A1.st.forEach((p, i) => { nod(p, 0.05, (i < 2 ? 0.2 : -0.2) + Math.sin(c * 2 + i) * 0.12); arms(p, i % 2 ? -0.2 : -1.35 + Math.sin(c * 3 + i) * 0.1, i % 2 ? -1.9 : -0.2); }); nod(A1.h, 0.25, Math.sin(c * 0.9) * 0.1); P0(c, d, 0, 1.4); at(HS, -0.72, 2.13, -3.2, (c - 0.2) / 0.25); at(HS2, 0.7, 2.06, -3.2, (c - 0.5) / 0.25); if (c < 0.7) { HS.visible = true; HS.userData.pop(1); HS2.userData.pop(1); } },
  (c, d) => { open(A2); air('#c8b0d8', 1.1, 1.0); arms(A2.p, -1.2 - Math.sin(c * 3) * 0.1, -1.2 + Math.sin(c * 3) * 0.1); nod(A2.p, -0.05, 0.2); arms(A2.h, -0.2, -0.2); nod(A2.h, 0, Math.sin(c * 1.6) * 0.2); P0(c, d, 0, 1.4); at(EH, -0.5, 2.26, -3.3, (c - 0.7) / 0.2); },
  (c, d) => { open(B1); air('#e890b0', 1.15, 1.05); B1.p.rotation.y = Math.sin(c * 1.4) * 0.4; arms(B1.p, -2.6 + Math.sin(c * 4) * 0.2, -0.5); B1.p.userData.arms[0].rotation.z = -0.35; B1.f.forEach((p, i) => { p.position.y = Math.abs(Math.sin(c * 4 + i)) * 0.1; arms(p, -2.2 - Math.sin(c * 6 + i) * 0.3, -2.2 + Math.sin(c * 6 + i) * 0.3); }); orb(B1.s, c, 1.0, 1.7, -3.5); P0(c, d, 0, 1.45); at(WW, 0.72, 2.16, -3.1, (c - 0.8) / 0.2); },
  (c, d) => { open(B2); air('#a07aa8', 1.0, 0.8); const s = Math.sin(c * 5) * 0.03; B2.a.position.x = -0.58 + s; B2.b.position.x = 0.58 - s; arms(B2.a, -0.3, -1.3 + Math.sin(c * 6) * 0.15); arms(B2.b, -1.3 - Math.sin(c * 6) * 0.15, -0.3); nod(B2.a, 0.12); nod(B2.b, 0.12); B2.cr.scale.setScalar(0.9 + Math.abs(Math.sin(c * 7)) * 0.25); P0(c, d, 0, 1.45); },
  (c, d) => { open(C1, -8); air('#ffc8dc', 1.25, 1.2); C1.isl.forEach((g, i) => { g.position.y = [1.5, 2.0, 0.6][i] + Math.sin(c * 1.1 + i * 2) * 0.12; g.rotation.y = c * 0.12 + i; }); C1.bl.forEach((g, i) => { g.position.set([-0.75, 0.85, -0.2, 0.35][i] + Math.sin(c * 0.6 + i) * 0.15, [1.6, 1.25, 2.2, 1.7][i] + Math.sin(c * 0.9 + i * 1.7) * 0.12, [-5, -5.2, -7, -8][i]); }); P0(c, d, 0, 1.6, -4); },
  (c, d) => { open(C2); air('#6a48a0', 1.1, 1.0); const k = Math.sin(c * 5.2); C2.d.forEach((p, i) => { p.position.y = Math.abs(Math.sin(c * 5.2)) * 0.12; p.rotation.y = k * 0.35; p.userData.arms[0].rotation.set(-0.2, 0, -1.5 - k * 0.8); p.userData.arms[1].rotation.set(-0.2, 0, 1.5 - k * 0.8); p.userData.legs[0].rotation.x = Math.max(0, k) * -0.7; p.userData.legs[1].rotation.x = Math.max(0, -k) * -0.7; }); C2.n.forEach((n, i) => { const u = (c * 0.25 + i / 6) % 1; n.position.set(-1.1 + (i * 0.6180339 % 1) * 2.2, 1.2 + u * 1.8, -5.7); n.rotation.z = Math.sin(c * 3 + i) * 0.3; n.scale.setScalar(Math.sin(u * Math.PI) * 1.5 + 0.001); }); P0(c, d, 0, 1.45); },
  (c, d) => { open(D1, -4); air('#2c3470', 1.1, 0.8); nod(D1.p, -0.1, -0.25 + Math.sin(c * 1.2) * 0.06); nod(D1.h, -0.1, 0.25 + Math.sin(c * 1.2 + 1) * 0.06); arms(D1.p, -0.6, -0.6); arms(D1.h, -0.6, -0.6); D1.ss.forEach((m, i) => { const u = (c * 0.55 + i * 0.37) % 1; m.position.set(2.2 - u * 4.4, 3.2 - u * 1.4 - i * 0.35, -9.5); m.rotation.z = 0.31; m.scale.x = Math.sin(u * Math.PI) + 0.01; }); D1.l.forEach((m, i) => { m.position.set(-1 + i * 0.33, 0.9 + Math.sin(c * 1.3 + i * 2) * 0.4, -4.2 + (i % 2)); }); P0(c, d, 0, 1.35); },
  (c, d) => { open(D2, -5); air('#30244c', 1.0, 0.75); D2.sw.forEach((r, i) => { r.rotation.z = c * (0.6 - i * 0.08); r.position.x = Math.sin(c * 0.9 + i) * 0.12; }); D2.bo.forEach((b, i) => { b.visible = ((c * 1.4 + i * 0.5) % 1) < 0.35; }); D2.l.intensity = 9 + (D2.bo[0].visible || D2.bo[1].visible ? 9 : 0); arms(D2.p, -0.2, -1.1); arms(D2.h, -1.1, -0.2); D2.p.userData.arms[1].rotation.x = -0.2; D2.p.userData.arms[0].rotation.set(-0.2, 0, 0.3); D2.h.userData.arms[1].rotation.set(-0.2, 0, -0.3); D2.h.userData.arms[0].rotation.x = -0.2; P0(c, d, 0, 1.6, -4); },
  (c, d) => { open(E1); air('#38203c', 1.0, 0.8); const k = Math.sin(c * 3); E1.a.userData.arms[0].rotation.z = -1.3 - k * 0.6; E1.b.userData.arms[1].rotation.z = 1.3 + k * 0.6; E1.a.rotation.y = k * 0.2; E1.b.rotation.y = -k * 0.2; P0(c, d, 0, 1.45); at(Y, 0, 2.28, -3.3, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#5a2438', 1.1, 1.0); E2.a.rotation.y = c * 0.9; E2.b.rotation.y = -c * 0.9; E2.pal.rotation.z = Math.sin(c * 1.8) * 0.18; E2.dr.rotation.y = c * 1.1; orb(E2.s, c, 1.15, 1.55, -3.3); P0(c, d, 0, 1.45); },
  (c, d) => { open(F1, -4); air('#28305c', 1.15, 0.95); nod(F1.a, 0, -0.15 + Math.sin(c * 1.4) * 0.12); nod(F1.b, 0, 0.15 + Math.sin(c * 1.4 + 1) * 0.12); arms(F1.a, -0.25, -0.9 + Math.sin(c * 2.5) * 0.2); arms(F1.b, -0.9 - Math.sin(c * 2.5) * 0.2, -0.25); orb(F1.s, c, 1.15, 1.5, -3.8); P0(c, d, 0, 1.4); },
  (c, d) => { open(F2, -5); air('#30204c', 1.05, 0.9); F2.a.position.y = 1.18 + Math.sin(c * 1.9) * 0.07; F2.b.position.y = 1.18 + Math.sin(c * 1.9 + 1.4) * 0.07; F2.a.rotation.set(0.1, c * 0.6, 0.12); F2.b.rotation.set(0.1, -c * 0.6, -0.12); orb(F2.s, c, 1.1, 1.3, -3.6); P0(c, d, 0, 1.4, -3.6); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['みんなに、避けられる子', 'まさかの、相部屋', '相手は、学校の人気者', '正反対の、ふたり', '魔法と、幻想の国', '歌って、踊る毎日', 'かけがえのない、親友に', '国の運命が、動きだす', '2024年のアメリカ映画', 'アカデミー賞、2つ受賞', '緑色の肌の、女の子', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '見た目のせいで、いつも<br>誤解されてきた女の子。'],
  [4.6, 9.0, '大学の寮で、思わぬ相手と<br>同じ部屋になってしまう。'],
  [9.2, 13.2, '相手は、美しくて<br>野心的な、人気者の女の子。'],
  [13.2, 17.0, '見た目も性格も、正反対。<br>はじめは、ぶつかってばかり。'],
  [17.2, 21.0, 'ふたりがいるのは、<br>魔法と幻想の国。'],
  [21.0, 25.0, '気持ちがあふれると、<br>みんなが歌って踊りだす。'],
  [25.2, 29.0, 'ぶつかりあったふたりは、<br>やがて、大切な親友に。'],
  [29.0, 33.0, 'でも、この出会いが<br>国の運命を大きく変えていく。'],
  [33.2, 37.4, '2024年のアメリカ映画。もとは<br>ブロードウェイの大ヒット舞台。'],
  [37.4, 41.8, 'アカデミー賞では、美術賞と<br>衣装デザイン賞を受賞。'],
  [42.2, 45.6, '「オズの魔法使い」に出てくる<br>魔女たちの、始まりの物語。'],
  [45.6, 49.0, 'タイトルは、「○○○○○<br>ふたりの魔女」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ウィキッド<br>ふたりの魔女。'],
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
    id: 'q290', v2: true, answer: 'ウィキッド ふたりの魔女',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 29010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [13.2, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [18.2, 'bubble'], [21.0, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.0, 'whoosh'], [30.4, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '見た目のせい': 'みためのせい', '誤解されてきた女の子': 'ごかいされてきたおんなのこ', '大学の寮で、思わぬ相手と同じ部屋': 'だいがくのりょうで、おもわぬあいてとおなじへや', '相手は、美しくて野心的な、人気者の女の子': 'あいては、うつくしくてやしんてきな、にんきもののおんなのこ', '見た目も性格も、正反対': 'みためもせいかくも、せいはんたい', '魔法と幻想の国': 'まほうとげんそうのくに', '気持ち': 'きもち', '歌って踊り': 'うたっておどり', '大切な親友': 'たいせつなしんゆう', 'この出会いが国の運命を大きく変えて': 'このであいがくにのうんめいをおおきくかえて', '2024年のアメリカ映画': 'にせんにじゅうよねんのアメリカえいが', '大ヒット舞台': 'だいヒットぶたい', 'アカデミー賞では、美術賞と衣装デザイン賞を受賞': 'アカデミーしょうでは、びじゅつしょうといしょうデザインしょうをじゅしょう', '「オズの魔法使い」に出てくる魔女たちの、始まりの物語': 'オズのまほうつかいにでてくるまじょたちの、はじまりのものがたり', '「○○○○○ふたりの魔女」': 'まるまるまるまるまる、ふたりのまじょ', 'ウィキッドふたりの魔女': 'ウィキッド、ふたりのまじょ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n見た目のせいで、いつも誤解されてきた女の子。大学の寮で、思わぬ相手と同じ部屋になってしまう。相手は、美しくて野心的な人気者だった。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', 'Netflix', '映画好き', 'ミュージカル映画'],
  },
});
applyQuizCards({ answer: 'ウィキッド<br><span style="font-size:84px">ふたりの魔女</span>', info: 'U-NEXT・Netflix｜映画・161分', answerSize: 132 });
