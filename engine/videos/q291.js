import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #291 クレヨンしんちゃん 嵐を呼ぶ モーレツ！オトナ帝国の逆襲（アニメ映画・日本・2001年4月21日公開・89分。Netflix・Prime Video・U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/kureyonshinchiyan-lan-wohu-bumoretsu-otonadi-guo-noni-xi（定額：Netflix・Amazon Prime Video・Hulu・U-NEXT）と Filmarks の配信欄 filmarks.com/movies/9831/vod（見放題）で2026/12/25確認。
//   Filmarks 4.2・レビュー101,799件 filmarks.com/movies/9831）
// 確かめた事実（2026/12/25）：
//   ・eiga.com/movie/40358：嵐を呼ぶ幼稚園児と、20世紀へ時間を逆戻りさせようとする組織との戦い。シリーズ第9弾。テーマパークにハマっていた両親が大人であることを放棄し、
//     子どもと妹の前から姿を消した。町中の大人がいなくなる。未来に希望を持てなくなった組織が、大人だけの楽園を作ろうとしていた。子どもたちは大人と未来を取り戻しに乗り込む。舞台は春日部。
//     2001年製作／89分／日本
// 構成：1 町から大人が消えた・残されたのは子どもだけ → 2 主人公は幼稚園児・両親が妹と自分を置いて出ていく → 3 大人が夢中のなつかしいテーマパーク・子どもに戻って遊ぶ
//   → 4 大人だけの楽園を作る謎の組織・取り返しに行く → 5 2001年の日本のアニメ映画・9作目・笑いと涙 → 6 決め手：春日部の嵐を呼ぶ幼稚園児・○○○帝国の逆襲
// どうやって大人が戻るか・結末は言わない。人物名は出さない。キャラクターの絵・服の色・太陽の塔・有名な場面（バス・塔をのぼる）の構図・ロゴは使わない
const S = quizStage({ bg: '#f0c8a0', floor: '#8a8078', fogNear: 30, fogFar: 120 });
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

const KID = (c, o = {}) => ({ skin: '#f0cba8', hair: '#2a2220', shirt: c, pants: '#4a5a80', ...o });
const child = (o, x, z, ry = 0, s = 0.66) => { const p = who(o, x, z, ry); p.scale.setScalar(s); p.userData.head.scale.setScalar(1.35); return p; };
const HERO = KID('#58a8b8', { pants: '#c88a48' });
const house = (x, z, w, h, c, rf, ry = 0) => { const g = grp(x, 0, z, ry); bx(w, h, 1.6, c, 0, h / 2, 0, 0, g); const r = cone(w * 0.82, h * 0.42, rf, 0, h * 1.2, 0, 4, g); r.rotation.y = Math.PI / 4; for (const s of [-1, 1]) bx(0.34, 0.4, 0.05, '#4a5a70', s * w * 0.24, h * 0.66, 0.82, 0, g); bx(0.36, 0.75, 0.05, '#7a5440', 0, 0.38, 0.82, 0, g); return g; };
const SH = T('シーン…', '#ffffff', INK, 0.72), YY = T('わーい！', '#ff8a50', '#ffffff', 0.72), Q1 = T('？', GOLD, INK, 0.85);
const A1 = set(() => { bx(80, 0.05, 40, '#a8c088', 0, 0.02, -14); bx(1.7, 0.03, 20, '#7c7a80', 0, 0.06, -10); for (let i = 0; i < 8; i++) bx(0.08, 0.02, 0.6, gl('#f0ead8'), 0, 0.08, -3 - i * 1.3); [[-1.75, -5.2, '#f4e4c8', '#c06a50'], [1.75, -5.4, '#d8e4ec', '#5a7aa0'], [-1.85, -8.4, '#ecd0c0', '#7a8a5a'], [1.85, -8.6, '#f4ecd0', '#a8584a']].forEach(([x, z, c, r]) => house(x, z, 1.7, 1.9, c, r, x < 0 ? 0.5 : -0.5)); disc(1.0, gl('#ffe6b0'), 0, 2.1, -20); const k = child(HERO, 0, -3.6, Math.PI, 0.72); const bag = grp(-0.72, 0.16, -3.2, 0.5); bx(0.5, 0.34, 0.14, '#6a4430', 0, 0, 0, 0, bag); bag.rotation.z = 0.35; const u = grp(0.75, 0.1, -3.3, 0.7); cone(0.3, 0.2, '#d84858', 0, 0.12, 0, 10, u).rotation.z = 1.2; for (const s of [0, 1]) bx(0.12, 0.05, 0.28, '#24262b', 0.5 + s * 0.2, 0.1, -4.4 - s * 0.35, s * 0.8); const pp = [0, 1, 2].map(() => bx(0.24, 0.02, 0.3, '#fffdf4', 0, 0, 0)); return { k, pp }; });
const A2 = set(() => { bx(80, 0.05, 40, '#9cc47c', 0, 0.02, -14); bx(26, 14, 0.2, gl('#f8b880'), 0, 4, -20); for (const s of [-1, 1]) { bx(0.1, 2.3, 0.1, '#d85a50', s * 1.1, 1.15, -5.6); } bx(2.3, 0.1, 0.1, '#d85a50', 0, 2.3, -5.6); const sw = [-1, 1].map(s => { const g = grp(s * 0.5, 2.28, -5.6); for (const k of [-1, 1]) bx(0.02, 1.5, 0.02, '#c8c8d0', k * 0.2, -0.75, 0, 0, g); bx(0.5, 0.06, 0.24, '#5a7ac0', 0, -1.52, 0, 0, g); return g; }); const k = [child(HERO, -0.32, -3.4, 0.2), child(KID('#e8a0b8', { long: true, skirt: true, pants: '#c06a90', hair: '#8a4a30' }), 0.32, -3.5, -0.2), child(KID('#90b868'), -0.92, -4.1, 0.5), child(KID('#c8a8e0', { hair: '#5a4030' }), 0.92, -4.1, -0.5)]; return { sw, k }; });
const B1 = set(() => { room(8, 9, '#f8e0a0', '#d0a070', -5); for (let i = 0; i < 9; i++) bx(0.5, 0.42, 0.04, gl(['#ff9aa8', '#90d0f0', '#a8e090'][i % 3]), -1.6 + (i % 5) * 0.8, 1.4 + Math.floor(i / 5) * 0.9, -4.86); const bl = [[-0.95, 0.2, -3.6, '#e86a6a'], [-0.95, 0.6, -3.6, '#5a9ae0'], [-0.6, 0.2, -4.3, '#f0c050'], [0.95, 0.2, -3.7, '#70c080']]; bl.forEach(([x, y, z, c]) => bx(0.4, 0.4, 0.4, c, x, y, z, 0.2)); const ball = sph(0.22, '#ff8a50', 0.85, 0.3, -3.0); const k = child(HERO, 0, -3.3, 0, 0.86); bx(0.44, 0.34, 0.14, '#f0d060', 0.34, 0.86, 0.08, 0, k); const st = bx(0.05, 0.86, 0.02, '#d8a840', 0, 1.18, 0.16, 0, k); st.rotation.z = 0.7; lamp('#fff0c8', 9, 8, 0, 3, -1.6); return { k, ball }; });
const B2 = set(() => { room(8, 9, '#4a4668', '#3c3444', -5.4); bx(1.9, 2.9, 0.06, gl('#ffd890'), 0, 1.5, -5.26); for (const s of [-1, 1]) bx(0.12, 3.0, 0.14, '#7a5a48', s * 1.0, 1.5, -5.2); const l = bx(1.7, 0.02, 2.8, gl('#ffd890', 0.35), 0, 0.07, -3.8); const a = shade(who({ ...DARK }, -0.34, -4.7, Math.PI)), b = shade(who({ ...DARK, long: true, skirt: true }, 0.34, -4.7, Math.PI)); const k = child(HERO, -0.55, -3.1, Math.PI - 0.3, 0.76), s = child(KID('#f0d070', { hair: '#c07840', pants: '#f0d070' }), 0.55, -3.1, Math.PI + 0.3, 0.56); lamp('#90a0f0', 9, 7, 0, 2.8, -1.2); return { a, b, k, s, l }; });
const C1 = set(() => { bx(80, 0.05, 40, '#d8b078', 0, 0.02, -14); bx(26, 16, 0.2, gl('#ffb070'), 0, 5, -20); const w = grp(0, 2.0, -11); ring(1.7, 0.08, '#c05048', 0, 0, 0, w); ring(1.45, 0.04, '#e8d0a0', 0, 0, 0, w); for (let i = 0; i < 8; i++) bx(0.05, 3.4, 0.05, '#e8d0a0', 0, 0, 0, 0, w).rotation.z = i * Math.PI / 8; const cb = [0, 1, 2, 3, 4, 5, 6, 7].map(i => bx(0.34, 0.34, 0.3, ['#e86a5a', '#f0c050', '#6ab0a0', '#6a8ad0'][i % 4], 0, 0, -10.8)); for (const s of [-1, 1]) { bx(0.4, 2.6, 0.4, '#e86a5a', s * 1.35, 1.3, -6.6); sph(0.26, '#f0c050', s * 1.35, 2.78, -6.6); } for (let i = 0; i < 9; i++) sph(0.08, gl(i % 2 ? '#ff7060' : '#ffe080'), -1.2 + i * 0.3, 2.62 - (1 - ((i - 4) / 4) ** 2) * 0.3, -6.42); for (const [x, z, h] of [[-1.6, -9, 1.6], [-2.3, -10, 2.2]]) { bx(0.9, h, 0.9, '#c89058', x, h / 2, z); cone(0.7, 0.7, '#8a5a48', x, h + 0.35, z, 4).rotation.y = 0.78; } const p = [[-0.55, -3.7, '#7a88a0'], [0.05, -4.4, '#c07a8a'], [0.6, -3.6, '#6a9a80']].map(([x, z, c], i) => who(i === 1 ? LADY(c) : MAN(c), x, z, Math.PI)); return { w, cb, p }; });
const C2 = set(() => { bx(80, 0.05, 40, '#c8a070', 0, 0.02, -14); bx(26, 14, 0.2, gl('#ffa868'), 0, 4, -20); for (let i = 0; i < 5; i++) house(-4 + i * 2, -9 - (i % 2), 1.6, 1.4 + (i % 3) * 0.3, ['#c89868', '#b08058'][i % 2], '#6a4a40'); cyl(0.06, 0.08, 3.6, '#6a4a38', -1.5, 1.8, -6.4); bx(0.8, 0.07, 0.07, '#6a4a38', -1.5, 3.3, -6.4); const a = who(MAN('#8898b0', { tie: true }), -0.52, -3.6, 0.15), b = who(LADY('#d08898'), 0.56, -3.6, -0.15); const pl = grp(); const w1 = bx(0.3, 0.02, 0.2, '#fffdf0', 0, 0, 0, 0, pl); w1.rotation.z = 0.25; bx(0.42, 0.06, 0.03, '#f0e8d0', 0, -0.03, 0, 0, pl); const hp = ring(0.5, 0.03, '#ff5a70', 0.56, 0.95, -3.6); hp.rotation.x = Math.PI / 2; const tp = grp(-0.1, 0.16, -2.9); cone(0.13, 0.2, '#e0503a', 0, 0, 0, 16, tp).rotation.x = Math.PI; cyl(0.13, 0.13, 0.04, '#f0c050', 0, 0.12, 0, tp); lamp('#ffd8a0', 7, 8, 0, 3, -1.6); return { a, b, pl, hp, tp }; });
const D1 = set(() => { bx(14, 9, 0.2, '#38242c', 0, 3, -7); bx(80, 0.05, 30, '#4a3030', 0, 0.02, -10); const tv = []; for (let i = 0; i < 12; i++) { const x = -1.2 + (i % 4) * 0.8, y = 0.75 + Math.floor(i / 4) * 0.72; bx(0.72, 0.62, 0.2, '#7a5038', x, y, -6.4); tv.push(bx(0.5, 0.42, 0.03, gl('#ffb060'), x - 0.05, y, -6.28)); } const a = shade(who({ ...DARK }, -0.36, -4.0)), b = shade(who({ ...DARK, long: true, skirt: true }, 0.36, -4.0)); [a, b].forEach(p => { sph(0.035, gl('#ffd070'), -0.085, 1.77, 0.21, p); sph(0.035, gl('#ffd070'), 0.085, 1.77, 0.21, p); }); return { tv, a, b }; });
const D2 = set(() => { bx(80, 0.05, 40, '#7ab070', 0, 0.02, -14); bx(26, 14, 0.2, gl('#90c8f0'), 0, 4, -20); disc(1.6, gl('#fff4c0'), 0, 1.9, -18); for (let i = 0; i < 12; i++) { const r = bx(0.18, 5, 0.03, gl('#ffffff', 0.35), 0, 0, 0); r.geometry.translate(0, 3.6, 0); r.position.set(0, 1.9, -19); r.rotation.z = i * Math.PI / 6; } const k = [child(HERO, 0, -3.1, 0, 0.78), child(KID('#e8a0b8', { long: true, skirt: true, pants: '#c06a90', hair: '#8a4a30' }), -0.7, -3.8, 0.1), child(KID('#90b868'), 0.7, -3.8, -0.1), child(KID('#c8a8e0', { hair: '#5a4030' }), 0.3, -4.7), child(KID('#f0b060'), -0.35, -4.7)]; const f = grp(0, -0.62, 0.05, 0, k[0].userData.arms[1]); f.rotation.x = 2.5; bx(0.05, 0.95, 0.05, '#a87848', 0, 0.3, 0, 0, f); const fl = bx(0.56, 0.36, 0.03, '#ff6a58', 0.3, 0.6, 0, 0, f); return { k, fl }; });
const E1 = set(() => { room(8, 9, '#8a4a50', '#5c3438', -5.6); bx(2.5, 1.5, 0.08, '#2a1c20', 0, 1.75, -5.4); bx(2.34, 1.34, 0.05, gl('#fff6e0'), 0, 1.75, -5.34); const t = []; for (let i = 0; i < 9; i++) t.push(bx(0.21, 0.3, 0.04, gl(i === 8 ? '#ff5a48' : '#f0c878'), -0.96 + i * 0.24, 1.36, -5.3)); for (let i = 0; i < 6; i++) { bx(0.44, 0.62, 0.14, '#b03a48', -1.2 + (i % 3) * 1.2 * 1.0, 0.36, -3.0 - Math.floor(i / 3) * 1.1); } const rl = [0, 1].map(s => { const g = grp(s ? 1.0 : -1.0, 0.95, -4.2); const r = cyl(0.36, 0.36, 0.08, '#c8ccd4', 0, 0, 0, g, 32); r.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) sph(0.075, '#3a3034', Math.cos(i * 1.257) * 0.2, Math.sin(i * 1.257) * 0.2, 0.04, g); return g; }); lamp('#ffe0b0', 9, 8, 0, 3, -2); return { t, rl }; });
const Y = mark('2001', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 1.05 });
const E2 = set(() => { room(8, 9, '#38486c', '#2c3450', -5.4); const a = sit(who(MAN('#8898b0'), -0.5, -3.7, 0.1), -0.1), k = child(HERO, 0.55, -3.6, -0.1, 0.8); sit(k, 0.18); for (const x of [-0.5, 0.55]) { bx(0.8, 1.25, 0.16, '#c04050', x, 0.72, -4.05); bx(0.8, 0.14, 0.6, '#a83444', x, 0.62, -3.7); for (const s of [-1, 1]) bx(0.09, 0.5, 0.6, '#8a2a38', x + s * 0.44, 0.55, -3.7); } const t = [0, 1, 2, 3, 4, 5].map(() => sph(0.05, gl('#a0dcff'), 0, 0, 0)); const m = bx(0.13, 0.06, 0.02, '#a83030', 0, 0.12, 0.195, 0, k.userData.head); lamp('#ffe8c0', 10, 7, 0, 2.6, -1.4); return { a, k, t }; });
const HA = T('あはは！', '#ff8a50', '#ffffff', 0.6);
const F1 = set(() => { bx(14, 9, 0.2, '#4a78b0', 0, 3, -8); bx(80, 0.05, 30, '#6aa868', 0, 0.02, -10); const r = [0, 1, 2, 3, 4, 5].map(i => { const q = ring(0.35 + i * 0.24, 0.07, gl('#d8f0ff', 0.75), 0, 0.5 + i * 0.42, -4.8); q.rotation.x = Math.PI / 2 - 0.25; return q; }); const lv = []; for (let i = 0; i < 16; i++) lv.push(bx(0.12, 0.07, 0.02, gl(['#a8e070', '#ffe070', '#ff9a70'][i % 3]), 0, 0, 0)); const k = child(HERO, 0, -3.5, 0, 0.9); lamp('#fff4d8', 8, 8, 0, 3, -1.4); return { r, lv, k }; });
const KB = T('埼玉・春日部', PAPER, INK, 0.62);
const F2 = set(() => { bx(14, 9, 0.2, gl('#ffe490'), 0, 3, -8); bx(80, 0.05, 30, '#ffd080', 0, 0.02, -10); const c = ['#e84848', '#f09030', '#58b058', '#4888d8', '#a060c8'].map((q, i) => { const g = grp(-0.88 + i * 0.44, 0.75, -3.9 - (i % 2) * 0.25); cyl(0.17, 0.17, 1.1, q, 0, 0, 0, g, 24); cyl(0.175, 0.175, 0.62, '#fff6e4', 0, -0.05, 0, g, 24); cyl(0.178, 0.178, 0.1, q, 0, 0.1, 0, g, 24); cone(0.13, 0.3, q, 0, 0.7, 0, 24, g); return g; }); lamp('#fff4d8', 8, 8, 0, 3, -1.4); return { c }; });
const TT = mark('○○○帝国の逆襲', PAPER, { w: 860, h: 160, size: 98, color: INK, sx: 1.85 });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#f0c8a0', 1.1, 1.05); nod(A1.k, -0.05, Math.sin(c * 1.5) * 0.5); arms(A1.k, -0.1, -0.1); A1.pp.forEach((p, i) => { const u = (c * 0.22 + i * 0.33) % 1; p.position.set(-1.3 + u * 2.6, 0.5 + Math.abs(Math.sin(u * 9 + i)) * 0.5, -4.2 - i * 0.6); p.rotation.set(c * 2 + i, c * 1.5, 0); }); P0(c, d, 0, 1.4); at(SH, 0.62, 1.95, -3.6, (c + 0.6) / 0.25); },
  (c, d) => { open(A2); air('#f8b880', 1.1, 1.1); A2.sw.forEach((g, i) => { g.rotation.x = Math.sin(c * 1.8 + i * 1.3) * 0.3; }); A2.k.forEach((p, i) => { nod(p, 0, Math.sin(c * 1.8 + i * 1.7) * 0.6); arms(p, -0.1, i === 1 ? -0.9 : -0.1); }); P0(c, d, 0, 1.3); at(Q1, 0, 1.75, -3.4, (c - 0.7) / 0.2); },
  (c, d) => { open(B1); air('#f8e0a0', 1.15, 1.05); const j = Math.abs(Math.sin(c * 4)); B1.k.position.y = j * 0.35; B1.k.rotation.y = Math.sin(c * 2) * 0.45; arms(B1.k, -2.7 + j * 0.4, -2.7 + j * 0.4); B1.k.userData.arms[0].rotation.z = -0.4; B1.k.userData.arms[1].rotation.z = 0.4; B1.k.userData.legs[0].rotation.x = -j * 0.6; B1.k.userData.legs[1].rotation.x = j * 0.6; B1.ball.position.y = 0.22 + Math.abs(Math.sin(c * 3)) * 0.8; P0(c, d, 0, 1.35); },
  (c, d) => { open(B2, -4); air('#38344c', 0.95, 0.6); [B2.a, B2.b].forEach((p, i) => { p.position.z = -4.0 - c * 0.17; poseWalk(p, c * 4.5 + i, 0.6); }); arms(B2.k, -0.1, -1.6 - Math.sin(c * 3) * 0.15); arms(B2.s, -1.4 + Math.sin(c * 4) * 0.2, -1.4 - Math.sin(c * 4) * 0.2); P0(c, d, 0, 1.4); },
  (c, d) => { open(C1, -6); air('#ffb070', 1.15, 1.1); C1.w.rotation.z = c * 0.35; C1.cb.forEach((m, i) => { const a = c * 0.35 + i * Math.PI / 4; m.position.set(Math.cos(a) * 1.7, 2.0 + Math.sin(a) * 1.7, -10.8); }); C1.p.forEach((p, i) => { p.position.z = [-3.5, -4.2, -3.4][i] - c * 0.22; poseWalk(p, c * 8 + i, 0.9); }); [0, 2].forEach(i => { C1.p[i].userData.arms[i ? 1 : 0].rotation.x = -2.8; }); P0(c, d, 0, 1.5, -4); },
  (c, d) => { open(C2); air('#ffa868', 1.15, 1.05); const j = Math.abs(Math.sin(c * 4.2)); C2.a.position.y = j * 0.16; arms(C2.a, -0.3, -2.4 + Math.sin(c * 2) * 0.3); C2.a.userData.legs[0].rotation.x = -j * 0.7; nod(C2.a, -0.12, 0.2); C2.b.rotation.y = Math.sin(c * 5) * 0.25; C2.b.userData.arms[0].rotation.set(0, 0, -1.7); C2.b.userData.arms[1].rotation.set(0, 0, 1.7); C2.hp.position.x = 0.56 + Math.cos(c * 6) * 0.14; C2.hp.position.z = -3.6 + Math.sin(c * 6) * 0.14; C2.hp.rotation.y = Math.sin(c * 6) * 0.14; C2.pl.position.set(-0.3 + Math.sin(c * 1.2) * 0.9, 1.75 + Math.sin(c * 2.2) * 0.1, -4.2); C2.pl.rotation.y = c; C2.tp.rotation.set(0.12, c * 20, 0); P0(c, d, 0, 1.4); at(YY, 0.5, 2.13, -3.2, (c - 0.7) / 0.2); },
  (c, d) => { open(D1, -4); air('#38242c', 0.95, 0.6); D1.tv.forEach((m, i) => { const k = Math.floor(c * 2.5 + i * 1.7) % 4; m.material.color.set(['#ffb060', '#f08048', '#ffd890', '#c86040'][k]); }); arms(D1.a, -0.25, -0.25); arms(D1.b, -0.25, -0.25); nod(D1.a, 0.06, Math.sin(c) * 0.1); nod(D1.b, 0.06, -Math.sin(c) * 0.1); P0(c, d, 0, 1.45); },
  (c, d) => { open(D2); air('#90c8f0', 1.2, 1.2); D2.k.forEach((p, i) => { poseWalk(p, c * 8 + i * 0.4, 1); p.position.z = [-3.5, -4.1, -4.1, -5.0, -5.0][i] + c * 0.12; }); D2.k[0].userData.arms[1].rotation.x = -2.5; D2.fl.rotation.y = Math.sin(c * 7) * 0.25; P0(c, d, 0, 1.35); },
  (c, d) => { open(E1); air('#5c3438', 1.05, 0.85); E1.t.forEach((m, i) => { m.visible = c > 0.25 + i * 0.22; if (i === 8) m.scale.setScalar(1.15 + Math.sin(c * 6) * 0.12); }); E1.rl.forEach((g, i) => { g.rotation.z = c * (i ? -1.6 : 1.6); }); P0(c, d, 0, 1.45); at(Y, 0, 2.05, -3.9, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#38486c', 1.05, 0.85); nod(E2.a, 0.22 + Math.abs(Math.sin(c * 5)) * 0.1, 0.1); arms(E2.a, -0.8, -2.15 + Math.sin(c * 5) * 0.06); E2.a.userData.arms[1].rotation.z = -0.35; nod(E2.k, -0.12 - Math.abs(Math.sin(c * 6)) * 0.12, -0.1); arms(E2.k, -1.4 - Math.sin(c * 8) * 0.3, -1.4 + Math.sin(c * 8) * 0.3); E2.t.forEach((m, i) => { const u = (c * 0.8 + i / 6) % 1, s = i % 2 ? 1 : -1; m.position.set(-0.5 + s * (0.12 + u * 0.3), 1.62 - u * u * 0.8, -3.42 + u * 0.1); m.scale.setScalar(1 - u * 0.4); }); P0(c, d, 0, 1.4); at(HA, 0.6, 2.12, -3.3, (c - 0.7) / 0.2); },
  (c, d) => { open(F1, -4); air('#4a78b0', 1.15, 1.05); F1.r.forEach((q, i) => { q.position.x = Math.sin(c * 4 + i * 0.7) * 0.14; q.rotation.z = c * 5; q.scale.setScalar(1 + Math.sin(c * 3 + i) * 0.05); }); F1.lv.forEach((m, i) => { const a = c * 3 + i * 1.3, y = 0.4 + (i / 16) * 2.0, r = 0.55 + y * 0.35; m.position.set(Math.cos(a) * r, y, -4.0 + Math.sin(a) * 0.7); m.rotation.set(a, a * 2, 0); }); const j = Math.abs(Math.sin(c * 4)); F1.k.position.y = j * 0.12; arms(F1.k, -2.6, -2.6); F1.k.userData.arms[0].rotation.z = -0.45 - j * 0.2; F1.k.userData.arms[1].rotation.z = 0.45 + j * 0.2; P0(c, d, 0, 1.35); at(KB, 0, 2.26, -3.3, (c - 0.6) / 0.25); },
  (c, d) => { open(F2, -4); air('#ffe8a0', 1.15, 1.1); F2.c.forEach((g, i) => { g.position.y = 0.72 + Math.abs(Math.sin(c * 3.2 + i * 0.6)) * 0.22; g.rotation.z = Math.sin(c * 3.2 + i) * 0.08; g.rotation.y = c; }); P0(c, d, 0, 1.4); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['町が、しずかすぎる', 'どこにも、いない', '幼稚園に通う、男の子', 'パパも、ママも…', '大人が夢中の、遊園地', '大人なのに、子ども？', '裏にいた、謎の組織', '大人を、取り返せ！', '2001年の日本映画', '笑えるのに、泣ける', '春日部の、あの子です', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, 'ある日、町から<br>大人がひとり残らず消えた。'],
  [4.6, 9.0, '残されたのは、<br>子どもたちだけ。'],
  [9.2, 13.2, '主人公は、幼稚園に通う<br>元気いっぱいの男の子。'],
  [13.2, 17.0, 'パパとママも、幼い妹と<br>男の子を置いて、出ていった。'],
  [17.2, 21.0, '大人たちが夢中なのは、<br>なつかしいテーマパーク。'],
  [21.0, 25.0, '大人であることをやめて、<br>子どもに戻って遊んでいる。'],
  [25.2, 29.0, '裏にいたのは、大人だけの<br>楽園を作りたい、謎の組織。'],
  [29.0, 33.0, '子どもたちは、大人と未来を<br>取り返しに乗りこむ。'],
  [33.2, 37.4, '2001年の日本のアニメ映画。<br>人気シリーズの、9作目。'],
  [37.4, 41.8, '笑わせておいて、<br>大人まで泣かせてくる。'],
  [42.2, 45.6, '主人公は、埼玉の春日部に住む<br>嵐を呼ぶ幼稚園児。'],
  [45.6, 49.0, 'タイトルは、<br>「○○○帝国の逆襲」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、クレヨンしんちゃん<br>オトナ帝国の逆襲。'],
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
    id: 'q291', v2: true, answer: 'クレヨンしんちゃん 嵐を呼ぶ モーレツ！オトナ帝国の逆襲',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 29110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [13.2, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [18.2, 'bubble'], [21.0, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.0, 'whoosh'], [30.4, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある日、町から大人がひとり残らず消えた': 'あるひ、まちからおとながひとりのこらずきえた', '残された': 'のこされた', '子どもたちだけ': 'こどもたちだけ', '主人公は、幼稚園に通う元気いっぱいの男の子': 'しゅじんこうは、ようちえんにかようげんきいっぱいのおとこのこ', '幼い妹と男の子を置いて、出ていった': 'おさないいもうととおとこのこをおいて、でていった', '大人たちが夢中': 'おとなたちがむちゅう', '大人であること': 'おとなであること', '子どもに戻って遊んで': 'こどもにもどってあそんで', '裏にいたのは、大人だけの楽園を作りたい、謎の組織': 'うらにいたのは、おとなだけのらくえんをつくりたい、なぞのそしき', '子どもたちは、大人と未来を取り返しに乗りこむ': 'こどもたちは、おとなとみらいをとりかえしにのりこむ', '2001年の日本のアニメ映画': 'にせんいちねんのにほんのアニメえいが', '人気シリーズの、9作目': 'にんきシリーズの、きゅうさくめ', '笑わせて': 'わらわせて', '大人まで泣かせて': 'おとなまでなかせて', '主人公は、埼玉の春日部に住む嵐を呼ぶ幼稚園児': 'しゅじんこうは、さいたまのかすかべにすむ、あらしをよぶようちえんじ', '「○○○帝国の逆襲」': 'まるまるまる、ていこくのぎゃくしゅう', 'クレヨンしんちゃんオトナ帝国の逆襲': 'クレヨンしんちゃん、オトナていこくのぎゃくしゅう', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nある日、町から大人がひとり残らず消えた。残されたのは、子どもたちだけ。パパとママも、幼い妹と男の子を置いて出ていった。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'PrimeVideo', 'アニメ映画', '邦画'],
  },
});
applyQuizCards({ answer: '<span style="font-size:72px">クレヨンしんちゃん</span><br>オトナ帝国の逆襲', info: 'Netflix・Prime Video｜アニメ映画・89分', answerSize: 104 });
