import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #289 ファーストキス 1ST KISS（映画・日本・2025年2月7日公開・124分。Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/huasutokisu-1st-kiss（定額：Amazon Prime Video）と Filmarks の配信欄 filmarks.com/movies/118093/vod（Prime Video 見放題）で2026/12/24確認。
//   Filmarks 4.1・レビュー128,055件 filmarks.com/movies/118093）
// 確かめた事実（2026/12/24）：
//   ・eiga.com/movie/102255：「花束みたいな恋をした」「怪物」の脚本家・坂元裕二と「ラストマイル」の監督・塚原あゆ子のオリジナル恋愛映画。結婚して15年になる夫を事故で亡くした妻。
//     ずっと前から倦怠期で不仲なままだった。第二の人生を歩もうとしていた矢先、タイムトラベルする手段を得て過去に戻り、自分と出会う直前の夫と再会。やはり好きだったと気づき、
//     もう一度恋に落ち、15年後に起こる事故から彼を救うことを決意する。2025年製作／124分／G／日本
//   ・ja.wikipedia.org ファーストキス 1ST KISS：主人公は舞台の美術スタッフ。過去の舞台は高原のホテル
// 構成：1 結婚15年で冷えきった夫婦・夫が事故で亡くなる → 2 新しい人生へ・舞台の美術スタッフ → 3 過去へ行く方法・15年前の高原のホテル
//   → 4 出会う前の若い夫・もう一度恋に落ちる → 5 2025年の日本映画・監督と脚本家 → 6 決め手：15年後の事故から夫を救いたい・ファースト○○
// 事故の中身・運命を変えられるか・結末は言わない・見せない。過去へ行く場所（作品の道路）は使わず時計と光だけ。人物名は出さない。俳優の見た目・衣装・有名な場面の構図は使わない
const S = quizStage({ bg: '#c8d8e8', floor: '#a89c90', fogNear: 30, fogFar: 120 });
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

const WF = LADY('#5a9a8a', { hair: '#5a3c2c', pants: '#e8dcc8' }), HB = MAN('#7a88a0', { hair: '#2a2424', pants: '#3a3e4a' }), HY = MAN('#f0f4f8', { hair: '#3a2a22', pants: '#8a7a5c' });
const flower = (x, z, c, h = 0.34) => { const g = grp(x, 0, z); bx(0.025, h, 0.025, '#5a9a4a', 0, h / 2, 0, 0, g); for (let i = 0; i < 5; i++) sph(0.05, c, Math.cos(i * 1.257) * 0.065, h + Math.sin(i * 1.257) * 0.065, 0, g); sph(0.04, '#ffe070', 0, h, 0.03, g); return g; };
const tree = (x, z, s = 1, c = '#5a9a5a') => { const g = grp(x, 0, z); cyl(0.12, 0.16, 1.3, '#7a5a40', 0, 0.65, 0, g, 10); sph(0.75, c, 0, 1.85, 0, g); sph(0.5, c, 0.45, 1.5, 0.1, g); sph(0.5, c, -0.45, 1.55, 0.1, g); g.scale.setScalar(s); return g; };
function dining(wall) { room(8, 9, wall, '#6a5a50', -5); bx(1.5, 1.4, 0.06, '#e4e8ec', 0, 2.5, -4.88); bx(1.32, 1.22, 0.06, gl('#304468'), 0, 2.5, -4.84); bx(0.05, 1.22, 0.08, '#e4e8ec', 0, 2.5, -4.8); table(0, -3.1, 1.3, 0.7, '#a88868'); }
function highland() { bx(80, 0.05, 40, '#8ac070', 0, 0.02, -14); for (let i = 0; i < 5; i++) { cone(4.2, 4.6 + (i % 3) * 1.4, ['#7aa8b8', '#6a98ac', '#8ab4c0'][i % 3], -9 + i * 4.4, 2.2, -24, 5); } }

const A1 = set(() => { dining('#5c6e88'); const a = sit(who(HB, -0.86, -3.3, -0.75), -0.2), b = sit(who(WF, 0.86, -3.3, 0.75), -0.2); for (const s of [-1, 1]) { cyl(0.2, 0.16, 0.04, '#f0f4f8', s * 0.38, 0.83, -3.0, G, 20); cyl(0.07, 0.05, 0.14, '#c8d4e0', s * 0.2, 0.87, -3.2); } const cr = grp(0, 1.62, -3.4); const zz = []; [[0, 0.45, 0.4], [0.09, 0.14, -0.4], [0, -0.16, 0.4], [0.08, -0.46, -0.4]].forEach(([x, y, r]) => { const m = bx(0.05, 0.36, 0.04, gl('#c8e8ff'), x, y, 0, 0, cr); m.rotation.z = r; zz.push(m); }); const sn = []; for (let i = 0; i < 26; i++) sn.push(bx(0.045, 0.045, 0.02, gl('#e8f6ff', 0.9), -1.4 + (i * 0.6180339 % 1) * 2.8, 0, -4.3 + (i * 0.7548776 % 1) * 1.5)); lamp('#a8c8ff', 8, 7, 0, 3, -1.8); return { a, b, cr, sn }; });
const A2 = set(() => { dining('#4a4c60'); const b = sit(who(WF, 0.7, -3.4, -0.35), -0.2); const ch = grp(-0.72, 0, -3.3, 0.4); bx(0.56, 0.07, 0.52, '#a87850', 0, 0.55, 0, 0, ch); bx(0.56, 0.8, 0.06, '#a87850', 0, 0.98, -0.24, 0, ch); for (const s of [-1, 1]) for (const k of [-1, 1]) bx(0.06, 0.54, 0.06, '#8a6040', s * 0.24, 0.27, k * 0.22, 0, ch); cyl(0.07, 0.09, 0.26, '#e8f0f8', -0.12, 0.93, -3.05); for (let i = 0; i < 3; i++) { bx(0.02, 0.3, 0.02, '#5a8a4a', -0.12 + (i - 1) * 0.05, 1.16, -3.05).rotation.z = (1 - i) * 0.25; sph(0.075, '#ffffff', -0.12 + (i - 1) * 0.11, 1.32, -3.05); } const sp = cone(0.75, 3.2, gl('#fff4d0', 0.12), -0.72, 1.9, -3.3, 24); const l = lamp('#fff0d0', 9, 4, -0.72, 2.3, -2.9); lamp('#8098d0', 6, 7, 0.4, 3, -1.6); return { b, sp }; });
const B1 = set(() => { room(8, 9, '#f0d8b8', '#c8a080', -5); bx(2.1, 2.5, 0.08, '#ffffff', 0, 1.9, -4.88); bx(1.9, 2.3, 0.06, gl('#ffe8b0'), 0, 1.9, -4.83); bx(0.06, 2.3, 0.08, '#ffffff', 0, 1.9, -4.78); add(new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), gl('#fffbe8')), 0.42, 2.15, -4.76); const cu = [-1, 1].map(s => { const g = grp(s * 1.15, 1.95, -4.6); for (let i = 0; i < 4; i++) bx(0.14, 2.6, 0.08, ['#8ac0b8', '#78b0a8'][i % 2], (i - 1.5) * 0.13, 0, (i % 2) * 0.05, 0, g); return g; }); for (const [x, y, z, w] of [[-0.95, 0.24, -3.4, 0.6], [-0.92, 0.66, -3.4, 0.46], [0.98, 0.24, -3.5, 0.6]]) { bx(w, w * 0.76, 0.5, '#d0a068', x, y, z); bx(w * 0.2, w * 0.77, 0.51, '#f0dcb0', x, y, z); } const p = who(WF, 0, -3.4); lamp('#ffe8b8', 9, 8, 0, 3, -1.6); return { cu, p }; });
const B2 = set(() => { bx(80, 0.05, 40, '#6a4a34', 0, 0.02, -14); bx(6, 7, 0.1, '#2a2030', 0, 3, -6); for (const k of [-1, 1]) for (let i = 0; i < 4; i++) bx(0.26, 5.4, 0.2, i % 2 ? '#b03040' : '#982838', k * (1.45 + i * 0.25), 2.7, -5.2 + (i % 2) * 0.08); const bd = grp(0.28, 1.5, -4.2); bx(1.6, 1.5, 0.06, '#e0c8a0', 0, 0, 0, 0, bd); const sky = bx(1.5, 1.4, 0.03, '#90d0f0', 0, 0, 0.05, 0, bd); add(new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), gl('#fff0a0')), 0.45, 0.4, 0.08, 0, bd); const pt = []; [[-0.45, -0.32, 0.36], [0, -0.38, 0.42], [0.45, -0.34, 0.36]].forEach(([x, y, r], i) => { const m = add(new THREE.Mesh(new THREE.CircleGeometry(r, 3, Math.PI / 2), gl(['#5aa06a', '#48905c', '#6ab07a'][i])), x, y, 0.08 + i * 0.006, 0, bd); pt.push(m); }); for (const s of [-1, 1]) bx(0.08, 2.3, 0.08, '#8a6a4a', 0.28 + s * 0.7, 1.15, -4.3); const p = who(WF, -0.62, -3.3, 0.7); const br = grp(0, -0.72, 0.1, 0, p.userData.arms[1]); bx(0.05, 0.36, 0.05, '#a87848', 0, 0, 0, 0, br); bx(0.13, 0.15, 0.06, '#5aa06a', 0, -0.24, 0, 0, br); for (let i = 0; i < 3; i++) { cyl(0.13, 0.12, 0.24, '#d8dce4', 0.3 + i * 0.36, 0.14, -3.2); cyl(0.11, 0.11, 0.02, ['#5aa06a', '#4a90d0', '#e6b450'][i], 0.3 + i * 0.36, 0.265, -3.2); } lamp('#ffe8c0', 11, 8, 0, 3.4, -1.6); return { p, pt }; });
const C1 = set(() => { bx(14, 9, 0.2, '#241c50', 0, 3, -8); stars(40, 0, 7, -7.7, 9); const r = [0, 1, 2, 3, 4].map(i => ring(0.9 + i * 0.42, 0.03, gl(['#a080ff', '#70c0ff', '#ff90d0', '#ffd870', '#80ffe0'][i], 0.8), 0, 1.6, -5 - i * 0.3)); const k = clockFace(0.62, 0, 1.75, -4.6); const s = [0, 1, 2, 3].map(i => { const q = clockFace(0.24, 0, 0, -4.2 - (i % 2) * 0.3); return q; }); const p = who(WF, 0, -3.3, Math.PI); p.scale.setScalar(0.72); lamp('#c0a0ff', 11, 8, 0, 2.6, -2.2); return { r, k, s, p }; });
const C2 = set(() => { highland(); const h = grp(0, 0, -9.5); bx(5.4, 2.6, 2.0, '#f4ead8', 0, 1.3, 0, 0, h); const rf = bx(5.8, 0.24, 2.4, '#a85a48', 0, 2.7, 0, 0, h); bx(1.7, 3.7, 2.2, '#fff6e6', 0, 1.85, 0.22, 0, h); const rt = cone(1.5, 1.1, '#a85a48', 0, 4.25, 0.1, 4, h); rt.rotation.y = Math.PI / 4; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) bx(0.38, 0.5, 0.05, gl('#a8dcf4'), s * (1.2 + i * 0.6), 0.75 + k * 1.05, 1.03, 0, h); bx(0.6, 1.1, 0.05, '#7a4a34', 0, 0.55, 1.35, 0, h); for (let i = 0; i < 2; i++) bx(0.7, 0.5, 0.05, gl('#a8dcf4'), 0, 1.7 + i * 0.95, 1.35, 0, h); bx(1.1, 0.03, 7, gl('#e0d4b4'), 0, 0.075, -5.2); tree(-2.0, -7.4, 1.05); tree(2.0, -7.2, 1.1, '#6aa85a'); for (let i = 0; i < 10; i++) flower((i % 2 ? 1 : -1) * (0.85 + (i % 3) * 0.32), -3.6 - i * 0.35, ['#ff90b0', '#ffffff', '#ffd860', '#a890ff'][i % 4]); const p = who(WF, 0, -3.5, Math.PI); return { p }; });
const Y0 = T('15年前', GOLD, INK, 0.78);
const D1 = set(() => { highland(); tree(-1.35, -4.0, 1.25, '#5a9a5a'); tree(2.6, -8, 1.2, '#6aa85a'); const f = []; for (let i = 0; i < 16; i++) f.push(flower(-0.2 + (i * 0.6180339 % 1) * 1.7, -4.6 + (i * 0.7548776 % 1) * 1.9, ['#ff90b0', '#ffffff', '#ffd860', '#a890ff'][i % 4], 0.28 + (i % 3) * 0.06)); const h = who(HY, 0.55, -3.9, -0.1); const w = who(WF, -0.82, -3.3, 0.7); const gb = [0, 1, 2, 3, 4, 5].map(() => sph(0.03, gl('#fff8c0'), 0, 0, 0)); lamp('#fff4d8', 6, 8, 0, 3, -1.4); return { h, w, f, gb }; });
const DK = T('ドキッ', '#ff6a90', '#ffffff', 0.6);
const D2 = set(() => { bx(80, 0.05, 40, '#d89ab0', 0, 0.02, -14); add(new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), gl('#fff0c0')), 0, 2.2, -14); for (let i = 0; i < 5; i++) cone(3.4, 3 + (i % 3), ['#c888a8', '#b87a9c'][i % 2], -8 + i * 4, 1.4, -20, 5); const a = who(HY, -0.52, -3.3, 0.75), b = who(WF, 0.52, -3.3, -0.75); const h = []; for (let i = 0; i < 12; i++) h.push(heart(0.1, gl(['#ff5a80', '#ff8aa8', '#ffb0c4'][i % 3]), 0, 0, 0)); const big = heart(0.24, gl('#ff4a74'), 0, 2.0, -3.5); lamp('#ffe0d0', 8, 8, 0, 3, -1.4); return { a, b, h, big }; });
const E1 = set(() => { room(8, 9, '#5a6a88', '#4a5468', -5.2); bx(4.4, 0.36, 1.0, '#3a4048', 0, 0.86, -3.4); bx(4.4, 0.05, 0.86, '#22262e', 0, 1.06, -3.4); for (let i = 0; i < 9; i++) { const r = cyl(0.05, 0.05, 0.9, '#8a94a4', -1.8 + i * 0.45, 0.9, -2.88); r.rotation.x = Math.PI / 2; r.scale.y = 0.1; } for (const s of [-1, 1]) bx(0.12, 0.7, 0.7, '#5a6474', s * 0.9, 0.35, -3.4); const b = [0, 1, 2, 3, 4].map(i => { const g = grp(0, 1.32, -3.4); const w = 0.5 + (i % 2) * 0.1; bx(w, 0.46, 0.5, '#d0a068', 0, 0, 0, 0, g); bx(0.1, 0.465, 0.505, '#f0dcb0', 0, 0, 0, 0, g); bx(0.17, 0.12, 0.01, '#ffffff', w * 0.32, 0.08, 0.256, 0, g); return g; }); for (let i = 0; i < 3; i++) { bx(0.8, 0.9, 0.05, ['#4a5a78', '#526484'][i % 2], -1 + i, 2.3, -5.06); } lamp('#ffe8c0', 9, 8, 0, 3.2, -1.6); return { b }; });
const Y = mark('2025', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 1.05 });
const E2 = set(() => { room(8, 9, '#c8a0a8', '#8a6670', -5); table(0, -3.0, 2.0, 0.85, '#a87850', 0.86); const pp = grp(-0.38, 0.93, -2.95, 0.15); bx(0.62, 0.05, 0.82, '#f8f4e8', 0, 0, 0, 0, pp); const st = grp(-0.42, 1.55, -3.5, 0.1); bx(0.66, 0.86, 0.04, '#fffaf0', 0, 0, 0, 0, st); const l = []; for (let i = 0; i < 6; i++) l.push(bx(0.46 - (i % 3) * 0.08, 0.035, 0.02, '#5a6070', -0.03 + (i % 3) * -0.02, 0.3 - i * 0.12, 0.035, 0, st)); const pn = grp(0, 0, 0); bx(0.045, 0.36, 0.045, '#e0484a', 0, 0.18, 0, 0, pn); cone(0.03, 0.08, INK, 0, -0.03, 0, 8, pn).rotation.x = Math.PI; const bq = grp(0.52, 1.12, -3.1); const cn = cone(0.27, 0.62, '#f8e0b8', 0, 0, 0, 14, bq); cn.rotation.x = Math.PI; bx(0.24, 0.07, 0.24, '#ff7a9a', 0, -0.06, 0, 0, bq); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.06 + (i / 13) * 0.22; const m = sph(0.1, ['#ff7090', '#ffffff', '#ffd060', '#c090ff', '#ff9a70'][i % 5], Math.cos(a) * r, 0.42 + (1 - i / 13) * 0.16, Math.sin(a) * r, bq); } lamp('#fff0e0', 9, 8, 0, 3.2, -1.4); return { l, pn, bq }; });
const F1 = set(() => { bx(14, 9, 0.2, '#28305c', 0, 3, -7); bx(80, 0.05, 30, '#343c60', 0, 0.02, -10); stars(30, 1, 7, -6.8, 8); const k = clockFace(0.95, 0, 1.95, -5.2); const w = who(WF, -0.6, -3.2, 0.95), h = who(HB, 0.72, -3.6, -0.6); const tr = []; for (let i = 0; i < 14; i++) tr.push(sph(0.035, gl('#fff0a0'), 0, 0, 0)); lamp('#ffd8a0', 9, 7, 0, 2.6, -1.8); return { k, w, h, tr }; });
const F2 = set(() => { bx(80, 0.05, 40, '#5a4a88', 0, 0.02, -14); bx(14, 10, 0.2, '#38306c', 0, 3.6, -9); stars(46, 1.5, 8, -8.7, 10); add(new THREE.Mesh(new THREE.CircleGeometry(1.15, 44), gl('#fff2c0')), 0, 1.55, -8.2); const a = shade(who({ ...DARK, skin: '#1c1638', shirt: '#1c1638', pants: '#1c1638', hair: '#1c1638' }, -0.5, -3.9, Math.PI / 2)), b = shade(who({ ...DARK, long: true, skirt: true, skin: '#1c1638', shirt: '#1c1638', pants: '#1c1638', hair: '#1c1638' }, 0.5, -3.9, -Math.PI / 2)); [a, b].forEach(p => p.scale.setScalar(0.84)); const h = []; for (let i = 0; i < 9; i++) h.push(heart(0.08, gl(['#ff6a90', '#ffb0c8'][i % 2]), 0, 0, 0)); return { a, b, h }; });
const TT = mark('ファースト○○', PAPER, { w: 820, h: 160, size: 108, color: INK, sx: 1.75 });

const VIEWS = [
  (c, d) => { open(A1); air('#7088a8', 1.2, 0.95); nod(A1.a, 0.12, -0.25 + Math.sin(c * 1.1) * 0.1); nod(A1.b, 0.12, 0.25 + Math.sin(c * 1.1 + 1) * 0.1); arms(A1.a, -0.7, -0.7); arms(A1.b, -0.7, -0.7); A1.cr.scale.setScalar(1 + Math.sin(c * 5) * 0.05); A1.sn.forEach((s, i) => { s.position.y = 3 - ((c * 0.45 + i * 0.37) % 3); s.rotation.z = c + i; }); P0(c, d, 0, 1.4); },
  (c, d) => { open(A2); air('#4a4c60', 1.0, 0.7); nod(A2.b, 0.3, -0.25 + Math.sin(c * 0.9) * 0.06); arms(A2.b, -0.7, -0.7); A2.sp.material.opacity = 0.12 + Math.sin(c * 1.5) * 0.03; P0(c, d, 0, 1.35); },
  (c, d) => { open(B1); air('#f8e0b8', 1.1, 1.05); const u = ease(clamp((c - 0.2) / 1.0)); B1.cu.forEach((g, i) => { const s = i ? 1 : -1; g.position.x = s * lerp(0.32, 1.12, u); g.scale.x = lerp(1.5, 0.9, u); }); arms(B1.p, lerp(-0.4, -2.5, u), lerp(-0.4, -2.5, u)); B1.p.userData.arms[0].rotation.z = -0.5 * u; B1.p.userData.arms[1].rotation.z = 0.5 * u; nod(B1.p, -0.08, Math.sin(c * 1.5) * 0.2); P0(c, d, 0, 1.4); },
  (c, d) => { open(B2); air('#4a3438', 1.05, 0.85); const s = Math.sin(c * 4.5); B2.p.userData.arms[1].rotation.x = -1.65 + s * 0.28; B2.p.userData.arms[0].rotation.x = -0.2; nod(B2.p, 0, 0.1 + s * 0.08); B2.pt.forEach((m, i) => { m.scale.setScalar(ease(clamp((c + 0.5 - i * 0.7) / 0.6)) + 0.001); }); P0(c, d, 0, 1.42); },
  (c, d) => { open(C1, -4); S.floor.visible = false; air('#241c50', 1.05, 0.7); C1.k.userData.set(-c * 9); C1.r.forEach((r, i) => { r.scale.setScalar(0.75 + ((c * 0.45 + i * 0.2) % 1) * 0.7); r.material.opacity = 0.9 * (1 - (c * 0.45 + i * 0.2) % 1); }); C1.s.forEach((s, i) => { const a = i * Math.PI / 2 - c * 0.8; s.position.x = Math.cos(a) * 1.0; s.position.y = 1.75 + Math.sin(a) * 0.72; s.userData.set(-c * 6 - i); }); C1.p.position.y = 0.12 + Math.sin(c * 2) * 0.05; arms(C1.p, -0.6, -0.6); C1.p.userData.arms[0].rotation.z = -0.8; C1.p.userData.arms[1].rotation.z = 0.8; P0(c, d, 0, 1.45, -3.8); },
  (c, d) => { open(C2, -5); air('#a8dcf4', 1.15, 1.2); C2.p.position.z = -3.4 - c * 0.12; poseWalk(C2.p, c * 5, 0.5); pan(c, d, [0.4, 1.9, 1.0], [0, 1.95, 0.4], [0, 1.7, -4.5]); Y0.position.set(0.72, 1.75, -3.4); Y0.userData.pop((c - 1.0) / 0.25); },
  (c, d) => { open(D1, -4); air('#b0e0f4', 1.15, 1.2); arms(D1.h, -0.2, -0.9 + Math.sin(c * 2) * 0.2); nod(D1.h, 0, Math.sin(c * 1.2) * 0.35); arms(D1.w, -0.9, -1.5); D1.w.userData.arms[1].rotation.z = -0.3; nod(D1.w, 0, -0.35 + Math.sin(c * 2.2) * 0.06); D1.gb.forEach((m, i) => { m.position.set(-0.3 + i * 0.28 + Math.sin(c * 1.3 + i) * 0.15, 0.9 + Math.sin(c * 1.7 + i * 2) * 0.3 + i * 0.08, -3.5); }); D1.f.forEach((g, i) => { g.rotation.z = Math.sin(c * 1.8 + i) * 0.1; }); P0(c, d, 0, 1.4); DK.position.set(-0.5, 2.18, -3.1); DK.userData.pop((c - 1.1) / 0.2); },
  (c, d) => { open(D2, -4); air('#f8bcc4', 1.1, 1.05); arms(D2.a, -0.7, -0.25); arms(D2.b, -0.25, -0.7); nod(D2.a, 0, -0.1); nod(D2.b, 0.04, 0.1); D2.big.scale.setScalar(0.22 * (1 + Math.abs(Math.sin(c * 4)) * 0.18) * ease(clamp((c - 0.4) / 0.4)) + 0.001); D2.h.forEach((h, i) => { const k = (c * 0.32 + i / 12) % 1; h.position.set(-1.3 + (i * 0.6180339 % 1) * 2.6 + Math.sin(c * 2 + i) * 0.06, 0.7 + k * 2.2, -4.3); h.scale.setScalar(0.1 * Math.sin(k * Math.PI) + 0.001); }); P0(c, d, 0, 1.42); },
  (c, d) => { open(E1); air('#5a6a88', 1.05, 0.9); E1.b.forEach((g, i) => { g.position.x = -2.4 + ((c * 0.7 + i * 0.96) % 4.8); }); P0(c, d, 0, 1.4); Y.position.set(0, 2.14, -3.3); Y.userData.pop((c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#d8b0b8', 1.05, 0.95); const n = Math.min(5, Math.floor(c / 0.6)), k = (c / 0.6) % 1; E2.l.forEach((l, i) => { const u = i < n ? 1 : i === n ? k : 0; l.visible = u > 0.02; l.scale.x = Math.max(u, 0.02); }); E2.pn.position.set(-0.62 + k * 0.42, 1.85 - n * 0.12, -3.4); E2.pn.rotation.z = -0.5 + Math.sin(c * 18) * 0.06; E2.bq.rotation.y = c * 0.6; E2.bq.position.y = 1.24 + Math.sin(c * 2) * 0.02; P0(c, d, 0, 1.45); },
  (c, d) => { open(F1, -4); air('#28305c', 1.05, 0.8); F1.k.userData.set(-c * 5); poseWalk(F1.w, c * 11, 1.0); F1.w.position.x = lerp(-0.85, -0.42, clamp(c / d)); F1.w.userData.arms[1].rotation.x = -1.5; F1.h.userData.arms[0].rotation.x = -0.3; nod(F1.h, 0.05, 0.1); F1.tr.forEach((m, i) => { const u = i / 13; m.position.set(lerp(F1.w.position.x + 0.55, 0.34, u), 1.35 + Math.sin(u * Math.PI) * 0.25 + Math.sin(c * 5 + i) * 0.03, -3.0); m.visible = Math.sin(c * 7 - i * 0.6) > -0.2; }); P0(c, d, 0, 1.45); },
  (c, d) => { open(F2, -5); air('#4a3c80', 1.0, 0.8); const u = ease(clamp(c / 2.6)); F2.a.position.x = lerp(-0.58, -0.34, u); F2.b.position.x = lerp(0.58, 0.34, u); arms(F2.a, -0.5, -0.5); arms(F2.b, -0.5, -0.5); F2.h.forEach((h, i) => { const k = (c * 0.35 + i / 9) % 1; h.position.set(Math.sin(i * 2.1) * 0.75, 1.2 + k * 0.85, -4.4); h.scale.setScalar(0.09 * Math.sin(k * Math.PI) + 0.001); }); P0(c, d, 0, 1.4, -3.6); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['冷えきった、結婚15年目', '突然の、お別れ', 'ひとりで、新しい人生へ', '仕事は、舞台の裏方さん', '時間を、さかのぼる方法', '着いたのは、15年前', '若いころの夫が、そこに', 'もう一度、恋に落ちる', '2025年の日本映画', '「はな恋」と同じ脚本家', '未来を、変えたい', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '結婚して15年。夫婦の仲は、<br>とっくに冷えていた。'],
  [4.6, 9.0, 'そんなある日、夫が<br>事故で亡くなってしまう。'],
  [9.2, 13.2, '妻は、新しい人生を<br>歩きだそうとしていた。'],
  [13.2, 17.0, '仕事は、舞台の<br>美術スタッフ。'],
  [17.2, 21.0, 'そんな時、過去へ行く<br>方法を手に入れる。'],
  [21.0, 25.0, 'たどり着いたのは、<br>15年前の、高原のホテル。'],
  [25.2, 29.0, 'そこにいたのは、<br>まだ出会う前の、若い夫。'],
  [29.0, 33.0, '妻は気づく。やっぱり、<br>この人が好きだった。'],
  [33.2, 37.4, '2025年の日本映画。監督は<br>「ラストマイル」と同じ人。'],
  [37.4, 41.8, '脚本は「花束みたいな<br>恋をした」と同じ人。'],
  [42.2, 45.6, '15年後の事故から、<br>夫を救いたい。'],
  [45.6, 49.0, 'タイトルは<br>「ファースト○○」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ファーストキス。'],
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
    id: 'q289', v2: true, answer: 'ファーストキス 1ST KISS',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 28910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [13.2, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [18.2, 'bubble'], [21.0, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.0, 'whoosh'], [30.4, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '結婚して15年': 'けっこんしてじゅうごねん', '夫婦の仲': 'ふうふのなか', '冷えて': 'ひえて', 'ある日、夫が事故で亡くなって': 'あるひ、おっとがじこでなくなって', '妻は、新しい人生': 'つまは、あたらしいじんせい', '歩きだそう': 'あるきだそう', '仕事は、舞台の美術スタッフ': 'しごとは、ぶたいのびじゅつスタッフ', 'そんな時、過去へ行く方法を手に入れる': 'そんなとき、かこへいくほうほうをてにいれる', 'たどり着いた': 'たどりついた', '15年前の、高原のホテル': 'じゅうごねんまえの、こうげんのホテル', '出会う前の、若い夫': 'であうまえの、わかいおっと', '妻は気づく': 'つまはきづく', 'この人が好き': 'このひとがすき', '2025年の日本映画': 'にせんにじゅうごねんのにほんえいが', '監督は': 'かんとくは', '同じ人': 'おなじひと', '脚本は「花束みたいな恋をした」': 'きゃくほんは、はなたばみたいなこいをした', '15年後の事故': 'じゅうごねんごのじこ', '夫を救いたい': 'おっとをすくいたい', '「ファースト○○」': 'ファースト、まるまる', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n結婚して15年。夫婦の仲は、とっくに冷えていた。そんなある日、夫が事故で亡くなってしまう。妻は、新しい人生を歩きだそうとしていた。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', '映画好き', '邦画', '恋愛映画'],
  },
});
applyQuizCards({ answer: 'ファーストキス<br><span style="font-size:84px">1ST KISS</span>', info: 'Prime Video｜映画・124分', answerSize: 120 });
