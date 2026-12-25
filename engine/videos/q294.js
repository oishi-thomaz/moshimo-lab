import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #294 きみに読む物語（映画・アメリカ・2004年／日本公開2005年2月5日・123分。Hulu・U-NEXT・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/the-notebook（定額：Hulu・U-NEXT・Amazon Prime Video）と Filmarks の配信欄 filmarks.com/movies/20737/vod（Prime Video・U-NEXT・Hulu 見放題）で2026/12/25確認。
//   Filmarks 4.1・レビュー226,299件 filmarks.com/movies/20737）
// 確かめた事実（2026/12/25）：
//   ・eiga.com/movie/1570：人気小説家ニコラス・スパークスの長編デビュー作の映画化、全米で大ヒット。療養施設で暮らす年老いた女性は認知症で、若き日の思い出をすべて失っている。
//     ひとりの老人が通い、物語を少しずつ読み聞かせていく。1940年、アメリカ南部の小さな町。都会から来た17歳の令嬢と材木工場で働く青年が恋に落ちる。両親は交際を認めず、夏の終わりとともに離ればなれに。
//     青年は毎日手紙を送るが返事は来ず、やがて第2次世界大戦が始まる。出演ライアン・ゴズリング。2004年製作／123分／アメリカ
// 構成：1 思い出を失った女性のもとに通う男性・1冊のノート → 2 若い2人の夏の恋・令嬢と材木工場の青年 → 3 1940年の小さな町・両親の反対
//   → 4 夏の終わりに離ればなれ・返事のない手紙 → 5 2004年のアメリカ映画・人気作家のデビュー作・主演 → 6 決め手：物語を読み聞かせる・きみに○○物語
// 2人の正体・手紙のわけ・再会・結末は言わない。人物名は出さない。俳優の見た目・衣装・雨の中・湖の舟・道路に寝る・観覧車など有名な場面の構図は使わない
const S = quizStage({ bg: '#f0dcc0', floor: '#a89078', fogNear: 30, fogFar: 120 });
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

const OW = LADY('#b8a0c8', { hair: '#e4e2e6', pants: '#8a7a9a' }), OM = MAN('#8a9a78', { hair: '#d8d6d8', pants: '#6a5a4a' });
const GL = LADY('#f0a8a0', { hair: '#c87a48', pants: '#fff4ec' }), BY = MAN('#e8e0d0', { hair: '#5a3c26', pants: '#6a5038' });
const hat = (p) => { const h = p.userData.head; cyl(0.42, 0.42, 0.035, '#f8ecd0', 0, 0.52, 0, h, 28); cyl(0.22, 0.24, 0.18, '#f8ecd0', 0, 0.62, 0, h, 24); cyl(0.245, 0.25, 0.06, '#e07a80', 0, 0.56, 0, h, 24); return p; };
const nbook = (x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); for (const k of [-1, 1]) { const q = grp(k * 0.2, 0, 0, k * -0.25, g); bx(0.42, 0.52, 0.03, '#8a4a38', 0, 0, -0.02, 0, q); bx(0.38, 0.48, 0.03, '#fff8e8', 0, 0, 0.005, 0, q); for (let i = 0; i < 6; i++) bx(0.28 - (i % 3) * 0.05, 0.016, 0.008, '#8a7a70', (i % 3) * -0.02, 0.16 - i * 0.062, 0.025, 0, q); } g.scale.setScalar(s); return g; };
const armchair = (x, z, ry, c) => { const g = grp(x, 0, z, ry); bx(0.8, 0.3, 0.7, c, 0, 0.4, 0, 0, g); bx(0.8, 1.0, 0.18, c, 0, 0.9, -0.34, 0, g); for (const s of [-1, 1]) bx(0.14, 0.5, 0.7, c, s * 0.42, 0.55, 0, 0, g); return g; };
const env = (s = 1, par = G) => { const g = grp(0, 0, 0, 0, par); bx(0.4, 0.27, 0.02, '#fff6e4', 0, 0, 0, 0, g); for (const k of [-1, 1]) bx(0.24, 0.014, 0.01, '#c8b090', k * 0.095, 0.06, 0.014, 0, g).rotation.z = k * 0.6; sph(0.035, '#d84858', 0, 0.0, 0.015, g).scale.z = 0.4; g.scale.setScalar(s); return g; };
const tree = (x, z, s = 1, c = '#6aa85a') => { const g = grp(x, 0, z); cyl(0.12, 0.17, 1.3, '#7a5a40', 0, 0.65, 0, g, 10); sph(0.75, c, 0, 1.85, 0, g); sph(0.5, c, 0.45, 1.5, 0.1, g); sph(0.5, c, -0.45, 1.55, 0.1, g); g.scale.setScalar(s); return g; };
const field = (sky, gr) => { bx(80, 0.05, 40, gr, 0, 0.02, -14); bx(30, 18, 0.2, gl(sky), 0, 5, -20); };
const QM = T('…？', '#ffffff', INK, 0.62), YR = T('1940年', GOLD, INK, 0.75), NO = T('ダメだ！', '#e24050', '#ffffff', 0.72), D0 = T('返事は、0通', '#ffffff', INK, 0.72);
const A1 = set(() => { room(8, 9, '#e8d4b4', '#a87c58', -5.2); bx(2.3, 2.2, 0.08, '#ffffff', 0.1, 1.95, -5.08); bx(2.1, 2.0, 0.06, gl('#cfe8f4'), 0.1, 1.95, -5.03); bx(0.06, 2.0, 0.08, '#ffffff', 0.1, 1.95, -4.98); bx(2.1, 0.06, 0.08, '#ffffff', 0.1, 1.95, -4.98); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(0.15, 2.5, 0.08, ['#f0c0a8', '#e8b098'][i % 2], 0.1 + s * (1.12 + i * 0.13), 1.9, -4.85 + (i % 2) * 0.05); armchair(-0.55, -3.7, 0.5, '#8aa0a8'); const w = sit(who(OW, -0.52, -3.5, 0.5), -0.3); const m = who(OM, 0.68, -3.6, -0.75); const f = grp(0, -0.72, 0.12, 0, m.userData.arms[0]); f.rotation.x = 1.3; cone(0.17, 0.42, '#a8d0b0', 0, -0.02, 0, 12, f).rotation.x = Math.PI; bx(0.16, 0.05, 0.16, '#e86a80', 0, -0.06, 0, 0, f); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.09 + (i % 3) * 0.04 : 0, fx = Math.cos(a) * r, fz = Math.sin(a) * r, fy = 0.3 - r * 0.5 + (i % 2) * 0.05; for (let k = 0; k < 5; k++) sph(0.032, ['#ff90a0', '#ffb0d0', '#fff4f4'][i % 3], fx + Math.cos(k * 1.257) * 0.045, fy + Math.sin(k * 1.257) * 0.045, fz + 0.03, f); sph(0.028, '#ffd040', fx, fy, fz + 0.055, f); bx(0.02, 0.2, 0.02, '#4a8a4a', fx, fy - 0.12, fz, 0, f); } const du = []; for (let i = 0; i < 14; i++) du.push(sph(0.018, gl('#fffbe0'), 0, 0, 0)); lamp('#ffe8c0', 9, 8, 0.4, 3, -1.8); return { w, m, du }; });
const A2 = set(() => { room(8, 9, '#c8b498', '#8a6a50', -5.2); bx(1.3, 1.1, 0.06, '#8a5c40', 0, 2.35, -5.06); bx(1.14, 0.94, 0.05, '#a8c8a0', 0, 2.35, -5.02); armchair(0, -3.8, 0, '#8a5a50'); const m = sit(who(OM, 0, -3.55), -0.3); const b = nbook(0, 1.02, -2.95, 0.95); b.rotation.x = -0.35; const p = []; for (let i = 0; i < 16; i++) p.push(sph(0.024, gl('#ffe8a0'), 0, 0, 0)); const li = lamp('#ffd890', 4, 5, 0, 1.3, -2.2); lamp('#ffe8d0', 6, 8, 0, 3, -1.4); return { m, b, p, li }; });
const B1 = set(() => { field('#90d0f4', '#9cc860'); disc(0.8, gl('#fff8c8'), 1.1, 3.4, -19); for (const [x, y, s] of [[-2.4, 4.0, 1], [2.6, 5.2, 1.2]]) for (let i = 0; i < 4; i++) sph(0.6 * s, gl('#ffffff'), x + i * 0.6 * s, y + (i % 2) * 0.25, -18.5); const f = []; for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (0.75 + (i * 0.6180339 % 1) * 1.7), z = -3.4 - (i / 26) * 7; const g = grp(x, 0, z); cyl(0.025, 0.03, 0.95, '#5a8a3c', 0, 0.47, 0, g, 8); const h = grp(0, 0.98, 0.05, 0, g); disc(0.2, '#ffc830', 0, 0, 0, h); disc(0.1, '#6a4020', 0, 0, 0.012, h); f.push(g); } const a = who(BY, -0.36, -4.0), b = who(GL, 0.36, -3.8); return { f, a, b }; });
const B2 = set(() => { bx(4, 9, 0.1, gl('#f4c8d0'), -2, 3, -6); bx(4, 9, 0.1, gl('#b8c890'), 2, 3, -6); bx(4, 0.05, 20, '#e0a0ac', -2, 0.03, -6); bx(4, 0.05, 20, '#a08858', 2, 0.03, -6); bx(0.05, 9, 0.05, '#ffffff', 0, 3, -5.9); for (let i = 0; i < 4; i++) { const h = [2.5, 1.7, 2.1, 1.4][i], x = -1.75 + i * 0.5; bx(0.44, h, 0.2, ['#d890a4', '#e0a0b0'][i % 2], x, h / 2, -5.6); for (let r = 0; r < Math.floor(h / 0.35) - 1; r++) for (const s of [-1, 1]) bx(0.1, 0.16, 0.02, gl('#fff4d8'), x + s * 0.1, 0.4 + r * 0.35, -5.49); } const g = hat(who(GL, -0.62, -3.5, 0.15)); const b = who(BY, 0.62, -3.5, -0.15); for (let i = 0; i < 6; i++) { const l = cyl(0.17, 0.17, 1.0, '#a87848', 1.05, 1.1 + (i > 2 ? 0.32 : 0) + (i > 4 ? 0.3 : 0), -5.4 - (i % 3) * 0.02, G, 16); l.rotation.x = Math.PI / 2; l.position.x = 0.62 + (i % 3) * 0.36 + (i > 2 ? 0.18 : 0); const e = disc(0.14, '#e8c898', l.position.x, l.position.y, -4.89); } const pk = grp(0, 0, 0, 0, b); bx(0.18, 0.09, 1.5, '#d8b078', 0.34, 1.53, 0.1, 0.12, pk); return { q: g, b }; });
const C1 = set(() => { field('#f8dca8', '#c8b080'); bx(1.5, 0.03, 20, '#b89870', 0, 0.06, -10); const bd = (x, z, w, h, c, rf, ry) => { const g = grp(x, 0, z, ry); bx(w, h, 1.4, c, 0, h / 2, 0, 0, g); bx(w * 1.06, 0.3, 1.5, rf, 0, h + 0.1, 0, 0, g); bx(w * 0.86, 0.08, 0.6, rf, 0, 1.0, 0.95, 0, g); for (const s of [-1, 0, 1]) bx(0.26, 0.4, 0.04, '#5a6a78', s * w * 0.28, h * 0.72, 0.72, 0, g); for (const s of [-1, 1]) bx(0.4, 0.56, 0.04, gl('#ffe8b0'), s * w * 0.24, 0.42, 0.72, 0, g); }; bd(-1.75, -5.6, 1.7, 2.0, '#d8907a', '#8a5040', 0.6); bd(1.75, -5.6, 1.7, 1.8, '#90a8b8', '#5a6a80', -0.6); bd(-1.85, -8.4, 1.7, 1.7, '#e8d0a0', '#a07850', 0.5); bd(1.85, -8.4, 1.7, 2.1, '#a8b890', '#6a7a58', -0.5); const ch = grp(0, 0, -13); bx(1.7, 2.0, 1.6, '#fffaf0', 0, 1.0, 0, 0, ch); const r = cone(1.35, 0.9, '#8a6a5a', 0, 2.4, 0, 4, ch); r.rotation.y = Math.PI / 4; bx(0.6, 1.5, 0.6, '#fffaf0', 0, 2.8, 0.3, 0, ch); cone(0.5, 1.3, '#8a6a5a', 0, 4.1, 0.3, 4, ch).rotation.y = Math.PI / 4; const cr = grp(0.1, 0, -6.6, 0); const c0 = grp(0, 0, 0, 0, cr); bx(0.7, 0.34, 1.5, '#3a5a50', 0, 0.44, 0, 0, c0); bx(0.66, 0.42, 0.7, '#3a5a50', 0, 0.8, -0.25, 0, c0); bx(0.56, 0.26, 0.02, gl('#cfe4ec'), 0, 0.82, 0.12, 0, c0); for (const s of [-1, 1]) { sph(0.09, gl('#fff4c8'), s * 0.26, 0.56, 0.78, c0); for (const k of [-0.5, 0.5]) { const w = cyl(0.2, 0.2, 0.12, '#1c1a1c', s * 0.4, 0.22, k, c0, 18); w.rotation.z = Math.PI / 2; } } const a = who(BY, -0.62, -4.0, 0.5), b = who(GL, 0.68, -4.1, -0.5); return { cr, a, b }; });
const C2 = set(() => { room(8, 9, '#8a5860', '#5a3c3c', -5.2); for (let i = 0; i < 9; i++) bx(0.03, 6, 0.03, '#a06a70', -1.8 + i * 0.45, 3, -5.06); const f = who(MAN('#3a3c4c', { hair: '#8a8078', tie: true }), -0.24, -4.0, 0.1), m = who(LADY('#6a5a88', { hair: '#6a4a3a' }), 0.3, -4.1, -0.1); f.scale.setScalar(0.98); const a = who(BY, -0.98, -3.3, 0.7), b = who(GL, 0.98, -3.3, -0.7); a.scale.setScalar(0.94); b.scale.setScalar(0.94); const x = grp(0, 0, 0); lamp('#ffd8c0', 9, 8, 0, 3, -1.6); return { f, m, a, b }; });
const D1 = set(() => { field('#f8a878', '#b89058'); disc(1.5, gl('#ffe0a0'), 0.2, 2.4, -19); bx(1.6, 0.03, 24, '#9a7a60', 0, 0.06, -12); tree(-1.5, -5.4, 1.2, '#d88040'); tree(1.75, -7, 1.25, '#c86038'); const c0 = grp(0.12, 0, -7); bx(0.8, 0.4, 1.5, '#4a5a80', 0, 0.46, 0, 0, c0); bx(0.7, 0.4, 0.8, '#4a5a80', 0, 0.84, 0.05, 0, c0); bx(0.56, 0.24, 0.02, gl('#ffe8c0'), 0, 0.88, 0.46, 0, c0); for (const s of [-1, 1]) { bx(0.1, 0.1, 0.03, gl('#ff4040'), s * 0.32, 0.5, 0.77, 0, c0); const w = cyl(0.2, 0.2, 0.12, '#1c1a1c', s * 0.42, 0.22, 0.45, c0, 18); w.rotation.z = Math.PI / 2; } const a = who(BY, -0.42, -3.5, Math.PI - 0.25); const l = []; for (let i = 0; i < 24; i++) l.push(bx(0.09, 0.07, 0.01, gl(['#ff9a40', '#e86030', '#ffd060'][i % 3]), 0, 0, 0)); return { c0, a, l }; });
const D2 = set(() => { room(8, 9, '#34406a', '#4a3a40', -5.2); bx(1.2, 1.2, 0.06, '#c8b8a0', 0.75, 2.2, -5.06); bx(1.06, 1.06, 0.05, gl('#1c2858'), 0.75, 2.2, -5.02); disc(0.18, gl('#fff0c0'), 0.95, 2.4, -4.98); table(0, -3.3, 2.1, 0.8, '#8a5c40', 0.88); const a = who(BY, -0.35, -4.0, 0.15); a.userData.legs.forEach(l => { l.rotation.x = -1.5; }); a.position.y = -0.12; const pp = bx(0.4, 0.02, 0.5, '#fffaf0', -0.25, 0.94, -3.3, 0.1); const pn = bx(0.03, 0.26, 0.03, '#3a4a80', 0, 0, 0); const lp = grp(-0.88, 0.92, -3.4); cyl(0.12, 0.14, 0.05, '#c8a050', 0, 0.02, 0, lp); cyl(0.02, 0.02, 0.4, '#c8a050', 0, 0.22, 0, lp); cyl(0.1, 0.2, 0.22, gl('#ffe8a8'), 0, 0.5, 0, lp, 20); const st = []; for (let i = 0; i < 12; i++) { const e = env(1.1); e.position.set(0.62 + Math.sin(i * 2.3) * 0.05, 0.94 + i * 0.045, -3.35); e.rotation.set(-Math.PI / 2, 0, Math.sin(i * 3.1) * 0.25); st.push(e); } const fl = [0, 1, 2, 3].map(() => env(0.9)); const li = lamp('#ffd890', 6, 5, -0.8, 1.7, -2.6); lamp('#90a0ff', 5, 8, 0.6, 3, -1.6); return { a, pn, st, fl }; });
const E1 = set(() => { bx(14, 9, 0.2, '#7a3448', 0, 3, -7); bx(80, 0.05, 30, '#8a4458', 0, 0.02, -10); const r = [-0.6, 0.6].map(x => { const g = grp(x, 1.15, -3.8); const q = cyl(0.5, 0.5, 0.1, '#d0d4dc', 0, 0, 0, g, 36); q.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) { const o = disc(0.11, '#4a2430', Math.cos(i * 1.257) * 0.28, Math.sin(i * 1.257) * 0.28, 0.056, g); } disc(0.06, '#4a2430', 0, 0, 0.056, g); return g; }); for (let i = 0; i < 14; i++) { bx(0.2, 0.3, 0.02, '#2a1c24', -1.4 + i * 0.215, 0.52, -3.7); bx(0.14, 0.17, 0.022, gl(i % 2 ? '#ffc8b0' : '#ffe0c8'), -1.4 + i * 0.215, 0.52, -3.695); } const h = []; for (let i = 0; i < 9; i++) h.push(heart(0.1, gl(['#ff7a98', '#ffb0c0'][i % 2]), 0, 0, 0)); lamp('#ffe0d8', 11, 8, 0, 3, -1.6); return { r, h }; });
const Y = mark('2004', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 1.05 });
const E2 = set(() => { room(8, 9, '#5a7a78', '#5a4438', -5.4); table(0, -3.5, 2.3, 0.95, '#a87850', 0.86); const tw = grp(0.45, 0.92, -3.5, -0.2); bx(0.78, 0.2, 0.55, '#2a3438', 0, 0.1, 0, 0, tw); bx(0.7, 0.24, 0.26, '#323e44', 0, 0.3, -0.12, 0, tw); const rl = cyl(0.06, 0.06, 0.92, '#14181c', 0, 0.46, -0.12, tw, 16); rl.rotation.z = Math.PI / 2; for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) cyl(0.028, 0.028, 0.03, '#f0ece0', -0.29 + i * 0.083, 0.22 - r * 0.01, 0.06 + r * 0.08, tw, 10); const pg = bx(0.5, 0.62, 0.015, '#fffaf0', 0, 0.74, -0.16, 0, tw); const l = []; for (let i = 0; i < 6; i++) l.push(bx(0.36, 0.022, 0.01, '#6a6470', 0, 0.92 - i * 0.07, -0.148, 0, tw)); const bk = []; for (let i = 0; i < 4; i++) bk.push(bx(0.62, 0.13, 0.44, ['#c85a5a', '#e0b058', '#5a7aa8', '#8a6a98'][i], -0.58, 0.97 + i * 0.135, -3.5, i % 2 ? 0.14 : -0.08)); lamp('#ffe8d0', 10, 8, 0, 3, -1.6); return { l, bk }; });
const F1 = set(() => { room(8, 9, '#e8b890', '#a07050', -5.2); bx(2.3, 2.2, 0.08, '#ffffff', 0, 1.95, -5.08); bx(2.1, 2.0, 0.06, gl('#ffd898'), 0, 1.95, -5.03); disc(0.5, gl('#fff2c8'), 0, 1.75, -4.99); bx(0.06, 2.0, 0.08, '#ffffff', 0, 1.95, -4.96); armchair(-0.62, -3.75, 0.4, '#8aa0a8'); armchair(0.62, -3.75, -0.4, '#8a5a50'); const w = sit(who(OW, -0.58, -3.55, 0.4), -0.3), m = sit(who(OM, 0.58, -3.55, -0.4), -0.3); const b = nbook(0.32, 1.1, -3.0, 0.75); b.rotation.set(-0.3, -0.45, 0); const p = []; for (let i = 0; i < 16; i++) p.push(i % 3 ? sph(0.026, gl('#fff0b0'), 0, 0, 0) : heart(0.07, gl('#ff8aa0'), 0, 0, 0)); lamp('#ffe0b0', 9, 8, 0, 3, -1.6); return { w, m, b, p }; });
const F2 = set(() => { bx(14, 9, 0.2, '#6a4058', 0, 3, -7); bx(80, 0.05, 30, '#7a4c60', 0, 0.02, -10); table(0, -3.6, 1.9, 0.9, '#8a5c40', 0.62); const b = nbook(0, 1.18, -3.5, 1.7); b.rotation.x = -0.25; const p = []; for (let i = 0; i < 18; i++) p.push(i % 2 ? heart(0.08, gl(['#ff8aa0', '#ffc0cc'][(i >> 1) % 2]), 0, 0, 0) : sph(0.028, gl('#ffe8a0'), 0, 0, 0)); lamp('#ffe0c8', 11, 7, 0, 2.6, -1.6); return { b, p }; });
const TT = mark('きみに○○物語', PAPER, { w: 860, h: 165, size: 108, color: INK, sx: 1.8 });
const rise = (p, c, x, y, z, w, h, sc = 1) => p.forEach((m, i) => { const u = (c * 0.3 + i / p.length) % 1; m.position.set(x + ((i * 0.6180339) % 1 - 0.5) * w * (0.5 + u) + Math.sin(c * 2 + i) * 0.04, y + u * h, z); m.scale.setScalar((m.geometry.type === 'ExtrudeGeometry' ? 0.09 : 1) * sc * Math.sin(u * Math.PI) + 0.001); });

const VIEWS = [
  (c, d) => { open(A1); air('#e8d4b4', 1.1, 1.0); nod(A1.w, 0.08, -0.2 + Math.sin(c * 1.1) * 0.12); arms(A1.w, -0.7, -0.7); arms(A1.m, -1.25 + Math.sin(c * 1.6) * 0.05, -0.1); nod(A1.m, 0.12, 0); A1.du.forEach((m, i) => { m.position.set(-0.9 + (i * 0.6180339 % 1) * 1.9, 0.9 + ((i * 0.7548776 + c * 0.05) % 1) * 1.6, -4.2); }); P0(c, d, 0, 1.4); at(QM, -0.62, 1.96, -3.2, c < 0.01 ? 1 : (c + 0.5) / 0.2); },
  (c, d) => { open(A2); air('#c8b498', 1.05, 0.9); nod(A2.m, 0.25 + Math.sin(c * 1.2) * 0.05, Math.sin(c * 0.9) * 0.08); arms(A2.m, -1.0, -1.0); A2.b.position.y = 1.02 + Math.sin(c * 1.6) * 0.015; rise(A2.p, c, 0, 1.2, -3.2, 1.1, 1.0); A2.li.intensity = 3.5 + Math.sin(c * 2.4); P0(c, d, 0, 1.4); },
  (c, d) => { open(B1); air('#90d0f4', 1.2, 1.25); [B1.a, B1.b].forEach((p, i) => { poseWalk(p, c * 10 + i * 1.5, 1.1); p.position.z = [-4.4, -4.2][i] + c * 0.14; }); B1.a.userData.arms[1].rotation.set(-0.5, 0, 0.35); B1.b.userData.arms[0].rotation.set(-0.5, 0, -0.35); nod(B1.a, -0.05, 0.35); nod(B1.b, -0.05, -0.35); B1.f.forEach((g, i) => { g.rotation.z = Math.sin(c * 1.6 + i) * 0.06; }); P0(c, d, 0, 1.4); },
  (c, d) => { open(B2); air('#d8c8b0', 1.15, 1.05); arms(B2.q, -0.3, -0.3); nod(B2.q, 0, 0.2 + Math.sin(c * 1.3) * 0.12); B2.b.position.y = Math.abs(Math.sin(c * 3)) * 0.03; arms(B2.b, -0.3, -2.75); nod(B2.b, 0, -0.25 + Math.sin(c * 1.3 + 1) * 0.1); P0(c, d, 0, 1.45); },
  (c, d) => { open(C1, -5); air('#f8dca8', 1.15, 1.1); C1.cr.position.z = -10 + c * 0.7; C1.cr.position.y = Math.abs(Math.sin(c * 9)) * 0.015; arms(C1.a, -0.2, -2.3 + Math.sin(c * 5) * 0.25); arms(C1.b, -0.5, -0.3); nod(C1.b, 0, Math.sin(c * 1.4) * 0.12); P0(c, d, 0, 1.5, -4); at(YR, 0, 2.16, -3.4, (c - 0.7) / 0.25); },
  (c, d) => { open(C2); air('#8a5860', 1.05, 0.85); arms(C2.f, -1.45, -1.45); C2.f.userData.arms[0].rotation.z = 0.75; C2.f.userData.arms[1].rotation.z = -0.75; arms(C2.m, -0.3, -0.3); C2.m.userData.arms[0].rotation.z = -0.4; C2.m.userData.arms[1].rotation.z = 0.4; nod(C2.f, 0.08, Math.sin(c * 3.2) * 0.3); nod(C2.m, 0.05, Math.sin(c * 3.2 + 1) * 0.2); arms(C2.a, -0.2, -1.2); arms(C2.b, -1.2, -0.2); nod(C2.a, 0.15); nod(C2.b, 0.15); P0(c, d, 0, 1.4); at(NO, 0, 2.3, -3.4, (c - 0.6) / 0.2); },
  (c, d) => { open(D1, -5); air('#f8a878', 1.1, 1.0); D1.c0.position.z = -6.2 - c * 1.3; D1.c0.position.y = Math.abs(Math.sin(c * 8)) * 0.015; arms(D1.a, -0.1, -2.6 + Math.sin(c * 2.6) * 0.2); nod(D1.a, 0.1, 0); D1.l.forEach((m, i) => { const u = (c * 0.22 + i * 0.137) % 1; m.position.set(-1.6 + (i * 0.6180339 % 1) * 3.2 + Math.sin(c * 2 + i) * 0.2, 3.0 - u * 2.9, -3.2 - (i % 4) * 0.6); m.rotation.set(c * 2 + i, c * 1.4, i); }); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(D2); air('#34406a', 1.05, 0.7); nod(D2.a, 0.28, 0.05 + Math.sin(c) * 0.05); arms(D2.a, -1.05, -1.1); D2.pn.position.set(-0.12 + Math.sin(c * 9) * 0.05, 1.06, -3.25 + Math.cos(c * 5) * 0.03); D2.pn.rotation.z = -0.35; D2.st.forEach((e, i) => { e.visible = c > i * 0.24 - 0.7; }); D2.fl.forEach((e, i) => { const u = (c * 0.3 + i / 4) % 1; e.position.set(0.5 + Math.sin(u * 5 + i) * 0.35, 1.45 + u * 0.95, -4.2); e.rotation.set(0, Math.sin(c * 2 + i) * 0.5, Math.sin(c + i) * 0.3); e.scale.setScalar(0.85 * Math.sin(u * Math.PI) + 0.001); }); P0(c, d, 0, 1.4); at(D0, -0.45, 2.2, -3.4, (c - 1.0) / 0.2); },
  (c, d) => { open(E1); air('#7a3448', 1.1, 0.95); E1.r.forEach(g => { g.rotation.z = -c * 1.8; }); rise(E1.h, c, 0, 0.9, -4.4, 2.4, 1.6, 1.3); P0(c, d, 0, 1.45); at(Y, 0, 2.28, -3.3, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#5a7a78', 1.1, 0.95); const n = Math.min(5, Math.floor(c / 0.6)), k = (c / 0.6) % 1; E2.l.forEach((m, i) => { const u = i < n || c > 3.6 ? 1 : i === n ? k : 0; m.visible = u > 0.02; m.scale.x = Math.max(0.02, u); m.position.x = -0.18 * (1 - u); }); E2.bk.forEach((m, i) => { const u = ease(clamp((c + 0.6 - i * 0.2) / 0.3)); m.position.y = 0.97 + i * 0.135 + (1 - u) * 0.6; m.visible = u > 0.01; }); P0(c, d, 0, 1.45); },
  (c, d) => { open(F1); air('#e8b890', 1.1, 1.0); nod(F1.m, 0.22, -0.1 + Math.sin(c) * 0.05); arms(F1.m, -1.0, -1.0); nod(F1.w, 0.05, 0.3 + Math.sin(c * 1.2) * 0.08); arms(F1.w, -0.7, -0.7); rise(F1.p, c, 0.1, 1.25, -3.4, 1.4, 1.1); P0(c, d, 0, 1.4); },
  (c, d) => { open(F2, -4); air('#6a4058', 1.1, 0.95); F2.b.position.y = 1.2 + Math.sin(c * 1.8) * 0.03; F2.b.children.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * (0.25 + Math.sin(c * 1.5) * 0.06); }); rise(F2.p, c, 0, 1.0, -4.0, 2.0, 1.2, 1.1); P0(c, d, 0, 1.4); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['思い出を、失くした人', '開くのは、1冊のノート', '語られる、ひと夏の恋', '住む世界が、ちがう', '昔の、小さな町で', 'ゆるされない、恋', '夏の終わりの、別れ', '毎日、書いた手紙', '2004年のアメリカ映画', '人気作家の、デビュー作', '今日も、となりで', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '思い出を失った女性のもとに<br>ひとりの男性が、通ってくる。'],
  [4.6, 9.0, '男性は、女性の前で<br>1冊のノートを開く。'],
  [9.2, 13.2, 'そこに書かれていたのは、<br>若いふたりの、夏の恋。'],
  [13.2, 17.0, '都会から来たお嬢様と、<br>材木工場で働く青年。'],
  [17.2, 21.0, 'ふたりが出会ったのは、<br>1940年の、小さな町。'],
  [21.0, 25.0, '恋に落ちたふたり。でも、<br>彼女の両親が認めない。'],
  [25.2, 29.0, '夏の終わりとともに、<br>ふたりは離ればなれに。'],
  [29.0, 33.0, '彼は、毎日手紙を送った。<br>でも、返事は来なかった。'],
  [33.2, 37.4, '2004年のアメリカ映画。<br>全米で大ヒットした恋の物語。'],
  [37.4, 41.8, '原作は、人気作家のデビュー作。<br>主演は、ライアン・ゴズリング。'],
  [42.2, 45.6, '思い出を失くした彼女に、<br>恋の物語を、読んで聞かせる。'],
  [45.6, 49.0, 'タイトルは、<br>「きみに○○物語」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>きみに読む物語。'],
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
    id: 'q294', v2: true, answer: 'きみに読む物語',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 29410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [13.2, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [18.2, 'bubble'], [21.0, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.0, 'whoosh'], [30.4, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '思い出を失った女性': 'おもいでをうしなったじょせい', 'ひとりの男性が、通って': 'ひとりのだんせいが、かよって', '男性は、女性の前で1冊のノートを開く': 'だんせいは、じょせいのまえでいっさつのノートをひらく', '書かれて': 'かかれて', '若いふたりの、夏の恋': 'わかいふたりの、なつのこい', '都会から来たお嬢様と、材木工場で働く青年': 'とかいからきたおじょうさまと、ざいもくこうじょうではたらくせいねん', '出会った': 'であった', '1940年の、小さな町': 'せんきゅうひゃくよんじゅうねんの、ちいさなまち', '恋に落ちた': 'こいにおちた', '彼女の両親が認めない': 'かのじょのりょうしんがみとめない', '夏の終わり': 'なつのおわり', '離ればなれ': 'はなればなれ', '彼は、毎日手紙を送った': 'かれは、まいにちてがみをおくった', '返事は来なかった': 'へんじはこなかった', '2004年のアメリカ映画': 'にせんよねんのアメリカえいが', '全米で大ヒットした恋の物語': 'ぜんべいでだいヒットしたこいのものがたり', '原作は、人気作家': 'げんさくは、にんきさっか', 'デビュー作': 'デビューさく', '主演': 'しゅえん', '思い出を失くした彼女': 'おもいでをなくしたかのじょ', '恋の物語を、読んで聞かせる': 'こいのものがたりを、よんできかせる', '「きみに○○物語」': 'きみに、まるまる、ものがたり', 'きみに読む物語': 'きみによむものがたり', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n思い出を失った女性のもとに、ひとりの男性が通ってくる。男性は、女性の前で1冊のノートを開く。そこに書かれていたのは、若いふたりの、夏の恋。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'UNEXT', '洋画', '恋愛映画'],
  },
});
applyQuizCards({ answer: 'きみに<br>読む物語', info: 'Hulu・U-NEXT｜映画・123分', answerSize: 128 });
