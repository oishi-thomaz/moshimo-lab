import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #288 ワイルド・スピード／ジェットブレイク（映画・アメリカ・2021年／日本公開2021年8月6日・143分。Prime Video・U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/f9（定額：Amazon Prime Video・Hulu・U-NEXT）と Filmarks の配信欄 filmarks.com/movies/72777/vod（見放題）で2026/12/24確認。
//   Filmarks 3.9・レビュー63,382件 filmarks.com/movies/72777）
// 確かめた事実（2026/12/24）：
//   ・eiga.com/movie/92575：メガヒットカーアクションシリーズの第9作。パートナーと幼い息子と3人で平穏な日々を過ごしていたが、自身の過去の罪と向き合うことに。
//     主人公の実の弟の存在が初めて明かされる。ファミリーは世界を揺るがす陰謀を阻止するため、凄腕の殺し屋で超一流の運転技術を持つ弟との戦いに身を投じる。
//     以前の作品の仲間も再登場。2021年製作／143分／G／アメリカ
//   ・eiga.com/movie/92575/critic：今回の趣向は「弟がいた」。死んだと思われていた仲間が生きていたことは予告編でも明かされている
// 構成：1 家族3人の静かな暮らし・過去の罪が追いかけてくる → 2 車の腕ならだれにも負けない・家族と呼び合う仲間 → 3 敵も超一流の運転・すご腕の殺し屋
//   → 4 世界を揺るがす陰謀・敵の正体は弟（公式のあらすじにある設定） → 5 2021年のアメリカ映画でカーアクションの9作目・あの仲間も帰ってくる → 6 決め手：合言葉はファミリー・ジェット○○○○
// 父の死の真相・決着・終盤の場面（宇宙など）は言わない・見せない。人物名は出さない。俳優の見た目・衣装・十字架・有名な場面の構図・実在の車の形やロゴは使わない
const S = quizStage({ bg: '#f0c090', floor: '#a08a5c', fogNear: 30, fogFar: 120 });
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

const HERO = MAN('#4a6a8a', { hair: '#3a2c24', pants: '#3a3c48' }), WIFE = LADY('#c85a4a', { hair: '#2a1e1c', skirt: false, pants: '#38405a' }), KID = MAN('#e6b84a', { hair: '#6a4a30', scale: 0.56 });
const BRO = MAN('#2c3038', { hair: '#6a5038', pants: '#22242c' });
const CREW = [MAN('#e07a3a', { skin: '#c89068', hair: '#1c1818' }), LADY('#4aa08a', { skirt: false, hair: '#4a3428' }), MAN('#7a5ab0', { hair: '#1c1a1e' })];
// 流れる路面：道路と、手前に流れてくる白線・道ばたの物
function road(gc, rc = '#4a4e58', line = '#ffffff') { bx(90, 0.03, 60, gc, 0, 0.02, -22); bx(5.2, 0.03, 60, rc, 0, 0.05, -22); const l = []; for (let i = 0; i < 12; i++) l.push(bx(0.14, 0.02, 1.5, line, 0, 0.08, 0)); return l; }
const flow = (l, c, v, gap = 3.2) => l.forEach((m, i) => { m.position.z = 2 - ((((i * gap - c * v) % (l.length * gap)) + l.length * gap) % (l.length * gap)); });
const streaks = (n, col) => { const s = []; for (let i = 0; i < n; i++) s.push(bx(0.025, 0.025, 1.6, gl(col, 0.75), (i % 2 ? 1 : -1) * (1.0 + (i * 0.6180339 % 1) * 1.6), 0.5 + (i * 0.7548776 % 1) * 2.4, 0)); return s; };

const A1 = set(() => { bx(80, 0.05, 40, '#8fa85a', 0, 0.02, -14); add(new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), gl('#fff0b0')), 2.6, 4.2, -26); for (let i = 0; i < 5; i++) { const m = sph(4, ['#7a9450', '#6a8448'][i % 2], -9 + i * 4.6, -1.8, -22); m.scale.y = 0.8; } const h = grp(-0.7, 0, -7.4, 0.2); bx(3.0, 1.7, 2.0, '#f4ead8', 0, 0.85, 0, 0, h); const rf = cyl(0.01, 2.0, 1.1, '#a0503c', 0, 2.25, 0, h, 4); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.8; bx(0.5, 1.1, 0.05, '#7a4a34', 0.1, 0.55, 1.02, 0, h); for (const s of [-1, 1]) bx(0.5, 0.5, 0.05, gl('#ffe8a0'), s * 0.95, 1.0, 1.02, 0, h); for (let i = 0; i < 9; i++) bx(0.08, 0.6, 0.06, '#f8f4ea', -2.4 + i * 0.6, 0.3, -5.0); bx(5.2, 0.07, 0.05, '#f8f4ea', 0, 0.42, -5.0); const p = [who(HERO, -0.58, -3.4, 0.15), who(WIFE, 0.6, -3.4, -0.15), who(KID, 0, -3.1)]; lamp('#ffd8a0', 7, 8, 0, 3, -1.2); return { p }; });
const A2 = set(() => { bx(80, 0.05, 40, '#2a3448', 0, 0.02, -14); stars(24, 4, 10, -22, 18); for (let i = 0; i < 8; i++) { const x = (i % 2 ? 1 : -1) * (1.7 + (i % 3) * 0.6), z = -5 - i * 1.3; cyl(0.1, 0.14, 1.4, '#1c2028', x, 0.7, z); cone(0.8, 2.6, '#1a2632', x, 2.5, z, 9); } bx(2.6, 0.03, 40, '#3a4456', 0.45, 0.05, -20); const k = car('#3a3e4c', 0.5, -14); k.scale.setScalar(1.25); const gw = [-1, 1].map(s => sph(0.12, gl('#fffbe0'), s * 0.33, 0.48, 1.08, k)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(new THREE.Mesh(new THREE.CircleGeometry(0.2 + i * 0.1, 28), gl('#fff4c0', 0.16)), s * 0.33, 0.48, 1.22 + i * 0.02, 0, k); const p = who(HERO, -0.62, -3.2, Math.PI - 0.3); const l = lamp('#fff0c0', 10, 14, 0, 1.4, -8); lamp('#6080c0', 7, 7, 0, 3, -1); return { k, p, l, gw }; });
const PA = T('過去の罪', RED, '#ffffff', 0.7);
const B1 = set(() => { const l = road('#d8a868', '#5a5660'); for (let i = 0; i < 5; i++) { bx(2.4, 2.2 + (i % 3) * 0.9, 2.0, ['#c07a4a', '#b06a44'][i % 2], -8 + i * 4, 1.2, -24); } const c0 = [0, 1, 2, 3, 4, 5].map(i => { const g = grp((i % 2 ? 1 : -1) * (2.9 + (i % 3) * 0.3), 0, 0); cyl(0.13, 0.15, 1.3, '#5a8a4a', 0, 0.65, 0, g, 10); bx(0.4, 0.12, 0.12, '#5a8a4a', 0.2, 0.75, 0, 0, g); bx(0.12, 0.4, 0.12, '#5a8a4a', 0.38, 0.92, 0, 0, g); return g; }); const k = car('#d83a34', 0, -3.6); k.scale.setScalar(1.35); const d = []; for (let i = 0; i < 18; i++) d.push(sph(0.24, gl('#e8c898', 0.7), 0, 0, 0)); lamp('#fff0d0', 6, 8, 0, 3, -1); return { l, c0, k, d }; });
const B2 = set(() => { room(9, 9, '#7a8490', '#5c626c', -5.6); bx(3.0, 1.3, 0.06, '#3c4450', 0, 2.5, -5.46); for (let i = 0; i < 6; i++) bx(0.08, 0.5 + (i % 3) * 0.18, 0.05, ['#d8dce4', '#e6b450'][i % 2], -1.2 + i * 0.48, 2.5, -5.4); car('#3a78d0', -1.25, -4.7, 0.5); car('#e6b450', 1.25, -4.7, -0.5); const p = [who(CREW[0], -0.98, -3.6, 0.25), who(WIFE, -0.55, -3.4, 0.1), who(HERO, 0, -3.0), who(CREW[1], 0.55, -3.4, -0.1), who(CREW[2], 1.0, -3.6, -0.25)]; lamp('#fff0d8', 8, 8, 0, 3.4, -1.2); return { p }; });
const C1 = set(() => { const l = road('#20263a', '#343a4c', '#ffe080'); city(-26, [5, 8, 6, 10, 7, 9, 6, 8, 5, 7], ['#2c3658', '#38406a', '#242c4a'], '#ffd890', 1.5); const a = car('#d83a34', -0.62, -3.6), b = car('#4a4e62', 0.62, -3.6); [a, b].forEach(k => k.scale.setScalar(0.92)); const s = streaks(22, '#a0d0ff'); lamp('#fff0d0', 9, 8, 0, 3, -1.2); return { l, a, b, s }; });
const VS = T('VS', RED, '#ffffff', 0.62);
const C2 = set(() => { bx(80, 0.05, 40, '#1e222e', 0, 0.02, -14); const k = car('#3a3e4c', 0, -6.4); k.scale.setScalar(2.1); const gw = [-1, 1].map(s => sph(0.14, gl('#fffbe0'), s * 0.33, 0.47, 1.1, k)); const p = shade(who(DARK, 0, -3.6)); const e = [-1, 1].map(s => bx(0.07, 0.035, 0.02, gl('#ff3030'), s * 0.085, 0.27, 0.2, 0, p.userData.head)); const f = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(new THREE.Mesh(new THREE.CircleGeometry(0.17 + i * 0.045, 30), gl('#fff4c0', 0.13)), s * 0.33, 0.47, 1.25 + i * 0.02, 0, k); lamp('#ff5040', 9, 7, 0, 3.0, -4.6); lamp('#90a8ff', 6, 6, 0, 3, -1.2); return { p, e, f, gw }; });
const D1 = set(() => { bx(12, 8, 0.2, '#14203c', 0, 3, -7); stars(20, 1, 6, -6.8, 8); const g0 = grp(0, 1.72, -4.4); add(new THREE.Mesh(new THREE.SphereGeometry(0.78, 32, 24), M('#2c6ab8')), 0, 0, 0, 0, g0); [[0.2, 0.3, 0.55, 0.34], [-0.4, 0.1, 0.5, 0.3], [0.1, -0.4, 0.5, 0.28], [-0.1, 0.2, -0.6, 0.36], [0.55, -0.1, -0.35, 0.3], [-0.55, -0.2, -0.3, 0.28]].forEach(([x, y, z, r]) => { const v = new THREE.Vector3(x, y, z).normalize().multiplyScalar(0.5); const m = sph(r, '#4aa860', v.x, v.y, v.z, g0); m.scale.setScalar(1.02); }); const r = [0, 1, 2].map(i => ring(0.98 + i * 0.13, 0.016, gl('#ff3a3a', 0.85), 0, 1.72, -4.4)); const p = [who(HERO, -0.72, -3.1, Math.PI - 0.35), who(WIFE, 0, -2.9, Math.PI), who(CREW[0], 0.72, -3.1, Math.PI + 0.35)]; p.forEach(q => q.scale.setScalar(0.72)); const l = lamp('#ff5040', 8, 8, 0, 2.4, -2.8); lamp('#a0c0ff', 7, 8, 0, 3, -1); return { g0, r, p, l }; });
const D2 = set(() => { bx(80, 0.05, 40, '#5a3a3c', 0, 0.02, -14); bx(6, 7, 0.1, '#3a5a80', -3.02, 3, -6); bx(6, 7, 0.1, '#8a3038', 3.02, 3, -6); const a = who(HERO, -0.6, -3.3, 0.95), b = who(BRO, 0.6, -3.3, -0.95); const z = []; for (let i = 0; i < 6; i++) z.push(bx(0.07, 0.42, 0.04, gl('#fff0a0'), (i % 2 ? 0.09 : -0.09), 0.5 + i * 0.36, -5.85)); z.forEach((m, i) => { m.rotation.z = i % 2 ? 0.5 : -0.5; }); lamp('#a0c8ff', 6, 6, -1.4, 2.6, -1.8); lamp('#ffa090', 6, 6, 1.4, 2.6, -1.8); return { a, b, z }; });
const OT = T('実の弟', RED, '#ffffff', 0.78);
const E1 = set(() => { bx(80, 0.05, 40, '#c89a5c', 0, 0.02, -14); for (let i = 0; i < 6; i++) bx(3.0, 2.4 + (i * 1.7 % 2), 2, ['#b8744a', '#a86440'][i % 2], -8 + i * 3.4, 1.2, -20); const rp = grp(-1.3, 0, -5.4); const w = bx(1.6, 0.1, 1.4, '#e8e0d0', 0, 0.35, 0, 0, rp); w.rotation.z = 0.42; bx(0.12, 0.66, 1.4, '#8a94a4', 0.66, 0.33, 0, 0, rp); const k = grp(0, 0, -5.4); const c0 = car('#3a78d0', 0, 0, Math.PI / 2, k); const d = []; for (let i = 0; i < 12; i++) d.push(sph(0.2, gl('#f0d8a8', 0.7), 0, 0, 0)); lamp('#fff0d0', 6, 8, 0, 3, -2); return { k, c0, d }; });
const Y = mark('2021', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 1.05 });
const E2 = set(() => { room(9, 9, '#3a3c50', '#2c2e3c', -5.6); bx(2.7, 2.5, 0.08, gl('#ffe8b0'), 0, 1.25, -5.44); const sh = bx(2.8, 2.6, 0.1, '#8a92a4', 0, 1.3, -5.3); for (let i = 0; i < 6; i++) bx(2.8, 0.03, 0.12, '#6a7284', 0, -1.05 + i * 0.42, 0, 0, sh); const p = shade(who(DARK, 0, -4.4)); const rays = []; for (let i = 0; i < 9; i++) { const g = grp(0, 1.25, -5.38); bx(0.06, 5, 0.01, gl('#fff4d0', 0.35), 0, 2.4, 0, 0, g); g.rotation.z = i * 0.7; rays.push(g); } const q = [who(HERO, -0.92, -3.0, 2.3), who(CREW[1], 0.92, -3.0, -2.3)]; const l = lamp('#ffe0a0', 10, 8, 0, 2, -4.6); lamp('#a0b0ff', 6, 7, 0, 3, -1.2); return { sh, p, rays, q, l }; });
const F1 = set(() => { bx(80, 0.05, 40, '#4a3430', 0, 0.02, -14); city(-14, [4, 6, 5, 7, 5, 6, 4], ['#5a3438', '#6a4040', '#4a2c34'], '#ffc080', 1.2); const a = car('#d83a34', -1.2, -3.8, Math.PI / 2), b = car('#4a4e62', 1.2, -3.8, -Math.PI / 2); [a, b].forEach(k => k.scale.setScalar(0.86)); const s = []; for (let i = 0; i < 46; i++) s.push(bx(0.045, 0.045, 0.045, gl(['#fff0a0', '#ffb040', '#ff7030'][i % 3]), 0, 0, 0)); const l = lamp('#ffb050', 10, 7, 0, 1.4, -2.8); lamp('#ffe0c0', 6, 8, 0, 3, -1.2); return { a, b, s, l }; });
const F2 = set(() => { bx(80, 0.03, 40, '#33426c', 0, 0.02, -14); bx(80, 0.03, 3.4, '#4a5270', 0, 0.05, -4.2); const l = []; for (let i = 0; i < 9; i++) l.push(bx(0.9, 0.02, 0.12, '#ffffff', 0, 0.08, -3.1)); city(-16, [4, 6, 5, 8, 6, 7, 5, 6], ['#26325a', '#30406c', '#202a4c'], '#ffd890', 1.3); const k = car('#e8502c', 0, -4.2, Math.PI / 2); for (const s of [-1, 1]) { const e = cyl(0.13, 0.17, 0.62, '#c8d0dc', s * 0.24, 1.06, -0.55, k); e.rotation.x = Math.PI / 2; bx(0.06, 0.12, 0.3, '#8a94a4', s * 0.24, 0.92, -0.5, 0, k); } const f = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const m = cone(0.16 - i * 0.04, 1.0 - i * 0.28, gl(['#ff7020', '#ffb030', '#fff4c0'][i], 0.9), s * 0.24, 1.06, -1.36 + i * 0.13, 16, k); m.rotation.x = -Math.PI / 2; f.push(m); } const s = []; for (let i = 0; i < 26; i++) s.push(bx(1.1, 0.025, 0.02, gl('#c0e0ff', 0.7), 0, 0.3 + (i * 0.7548776 % 1) * 2.0, -5.9 + (i * 0.6180339 % 1) * 0.9)); stars(26, 5, 12, -22, 22); const li = lamp('#ff9040', 9, 6, -1.0, 1.5, -3.2); lamp('#e0e8ff', 7, 7, 0.4, 2.6, -1.6); return { l, k, f, s, li }; });
const TT = mark('ジェット○○○○', PAPER, { w: 900, h: 160, size: 108, color: INK, sx: 1.85 });
const streak = (s, c, v) => s.forEach((m, i) => { m.position.z = -26 + ((c * v + i * 2.37) % 28); });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#f8d0a0', 1.15, 1.15); A1.p.forEach((p, i) => { nod(p, i < 2 ? 0.12 : -0.15, [0.3, -0.3, 0][i] + Math.sin(c * 1.5 + i) * 0.12); }); arms(A1.p[0], -0.1, -0.35); arms(A1.p[1], -0.35, -0.1); const j = Math.abs(Math.sin(c * 4)); A1.p[2].position.y = j * 0.14; arms(A1.p[2], -2.7 + j * 0.4, -2.7 + j * 0.4); P0(c, d, 0, 1.38); },
  (c, d) => { open(A2, -5); air('#1c2840', 0.95, 0.6); A2.k.position.z = lerp(-15, -6.4, ease(clamp(c / 3.6))); A2.l.position.z = A2.k.position.z + 2; A2.gw.forEach(g => g.scale.setScalar(1 + Math.sin(c * 14) * 0.08)); nod(A2.p, 0, 0); A2.p.userData.arms[0].rotation.z = -0.15; A2.p.userData.arms[1].rotation.z = 0.15; P0(c, d, 0, 1.35, -3.6); PA.position.set(0.42, 1.95, -3.4); PA.userData.pop((c - 1.2) / 0.25); },
  (c, d) => { open(B1, -4); S.floor.visible = false; air('#f4c890', 1.15, 1.15); flow(B1.l, c, 15); B1.c0.forEach((g, i) => { g.position.z = -26 + ((c * 13 + i * 4.7) % 28); }); const s = Math.sin(c * 1.9); B1.k.position.x = s * 0.35; B1.k.rotation.y = 0.32 + Math.cos(c * 1.9) * 0.28; roll(B1.k, c * 16); B1.d.forEach((m, i) => { const u = (c * 1.5 + i / 18) % 1; m.position.set(B1.k.position.x - 0.35 - u * 0.4 + ((i % 3) - 1) * 0.42, 0.3 + u * 0.75, -5.1 - u * 3.4); m.scale.setScalar(0.5 + u * 2.0); m.material.opacity = 0.7 * (1 - u); }); pan(c, d, [0.6, 2.1, 0.8], [0.1, 1.7, 0.3], [0, 1.15, -4]); },
  (c, d) => { open(B2); air('#8a94a4', 1.1, 0.95); B2.p.forEach((p, i) => { const u = ease(clamp((c - 0.5 - i * 0.15) / 0.4)); nod(p, 0, Math.sin(c * 1.6 + i) * 0.15); arms(p, i === 2 ? -0.9 : 0, i === 2 ? -0.9 : 0); p.userData.arms[i < 2 ? 1 : 0].rotation.x = i === 2 ? -0.9 : -1.2 * u; if (i === 2) { p.userData.arms[0].rotation.z = 0.55; p.userData.arms[1].rotation.z = -0.55; } }); pan(c, d, [0.4, 1.9, 1.5], [0, 1.85, 0.9], [0, 1.45, -3.2]); },
  (c, d) => { open(C1, -4); S.floor.visible = false; air('#20283e', 1.05, 0.85); flow(C1.l, c, 20); C1.a.position.z = -4.3 + Math.sin(c * 1.7) * 0.7; C1.b.position.z = -4.3 - Math.sin(c * 1.7) * 0.7; C1.a.rotation.y = Math.sin(c * 3) * 0.05; C1.b.rotation.y = Math.sin(c * 3 + 1) * 0.05; roll(C1.a, c * 18); roll(C1.b, c * 18); streak(C1.s, c, 26); pan(c, d, [0.5, 2.2, 0.9], [0, 1.9, 0.5], [0, 0.5, -4]); VS.position.set(0, 1.5, -3.6); VS.userData.pop((c - 0.8) / 0.25); },
  (c, d) => { open(C2, -5); air('#262c3c', 0.9, 0.5); const w = clamp(c / 2.4); C2.p.position.z = lerp(-4.9, -3.4, w); poseWalk(C2.p, c * 6, w < 1 ? 0.8 : 0); C2.e.forEach(e => { e.visible = c > 0.4; e.scale.setScalar(1 + Math.sin(c * 6) * 0.1); }); P0(c, d, 0, 1.45); },
  (c, d) => { open(D1, -4); air('#14203c', 1.05, 0.8); D1.g0.rotation.y = c * 0.6; D1.r.forEach((r, i) => { const u = (c * 0.6 + i / 3) % 1; r.scale.setScalar(0.85 + u * 0.55); r.material.opacity = 0.9 * (1 - u); }); D1.l.intensity = 6 + Math.sin(c * 6) * 3; D1.p.forEach((p, i) => { arms(p, i === 0 ? -1.7 : -0.15, i === 2 ? -1.7 : -0.15); }); P0(c, d, 0, 1.4, -3.6); },
  (c, d) => { open(D2); air('#5a4450', 1.0, 0.8); const s = Math.sin(c * 1.5) * 0.04; D2.a.position.x = -0.6 + s; D2.b.position.x = 0.6 - s; arms(D2.a, -0.6, -0.6); arms(D2.b, -0.6, -0.6); D2.z.forEach((m, i) => { m.visible = Math.sin(c * 10 + i * 1.3) > -0.5; }); P0(c, d, 0, 1.45); OT.position.set(0.5, 2.18, -3.1); OT.userData.pop((c - 1.1) / 0.2); },
  (c, d) => { open(E1, -5); air('#a8d4f0', 1.15, 1.15); const u = (c * 0.42 + 0.12) % 1; E1.k.position.x = lerp(-1.7, 2.4, u); E1.k.position.y = 0.35 + Math.sin(u * Math.PI) * 0.95; E1.k.rotation.z = lerp(0.42, -0.35, u); roll(E1.c0, c * 14); E1.d.forEach((m, i) => { const w = (c * 0.8 + i / 12) % 1; m.position.set(-1.7 - w * 0.8 + (i % 3) * 0.2, 0.2 + w * 0.4, -5 + (i % 2) * 0.5); m.scale.setScalar(0.6 + w * 1.4); m.material.opacity = 0.6 * (1 - w); }); P0(c, d, 0, 1.35, -5); Y.position.set(0, 2.24, -3.3); Y.userData.pop((c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#3a3c50', 1.0, 0.7); const u = ease(clamp((c - 0.2) / 1.4)); E2.sh.position.y = 1.3 + u * 2.5; E2.rays.forEach((r, i) => { r.rotation.z = i * 0.7 + c * 0.25; r.visible = u > 0.4; }); E2.l.intensity = 3 + u * 9; const w = clamp((c - 1.0) / 2.2); E2.p.position.z = lerp(-4.9, -4.0, w); poseWalk(E2.p, c * 6, w > 0 && w < 1 ? 0.7 : 0); E2.q.forEach((p, i) => { arms(p, i ? -0.2 : -1.6 * u, i ? -2.0 * u : -0.2); }); P0(c, d, 0, 1.45, -3.6); },
  (c, d) => { open(F1, -4); air('#7a4438', 1.0, 0.8); const h = Math.abs(Math.sin(c * 2.2)); F1.a.position.x = -0.94 - h * 0.1; F1.b.position.x = 0.94 + h * 0.1; F1.a.rotation.z = Math.sin(c * 21) * 0.012; F1.b.rotation.z = Math.sin(c * 19) * 0.012; roll(F1.a, c * 18); roll(F1.b, c * 18); F1.s.forEach((m, i) => { const u = (c * 1.7 + i * 0.137) % 1, a = i * 2.4; m.position.set(Math.cos(a) * u * 1.15, 0.55 + Math.abs(Math.sin(a)) * u * 1.9 - u * u * 0.5, -3.2 + Math.sin(a * 1.7) * u * 0.6); m.scale.setScalar(1.3 - u); }); F1.l.intensity = 9 + Math.sin(c * 17) * 3; pan(c, d, [0.35, 1.9, 1.1], [0, 1.8, 0.7], [0, 0.72, -3.6]); },
  (c, d) => { open(F2, -4); S.floor.visible = false; air('#2c3c70', 1.1, 0.95); F2.l.forEach((m, i) => { m.position.x = 8 - ((c * 16 + i * 1.8) % 16.2); }); F2.k.position.x = 0.22 + Math.sin(c * 1.6) * 0.1; F2.k.position.y = 0.06 + Math.sin(c * 6) * 0.025; F2.k.rotation.x = 0; roll(F2.k, c * 20); F2.f.forEach((m, i) => { m.scale.set(1, 1 + Math.sin(c * 23 + i * 2) * 0.22, 1); }); F2.s.forEach((m, i) => { m.position.x = 5 - ((c * 22 + i * 1.37) % 10); }); F2.li.intensity = 8 + Math.sin(c * 19) * 2; pan(c, d, [0.25, 1.9, 0.9], [0, 1.8, 0.4], [0, 0.95, -4]); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['家族3人の、静かな暮らし', '過去の罪が、やって来る', '運転の腕は、だれより上', '家族と呼び合う、仲間たち', '敵も、超一流の運転', '相手は、すご腕の殺し屋', 'ねらわれたのは、全世界', '敵は、血のつながった弟', '2021年のアメリカ映画', 'あの仲間が、帰ってくる', '家族と家族の、ぶつかり合い', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '家族3人で、<br>静かに暮らしていた男。'],
  [4.6, 9.0, 'ところが、過去の罪が<br>男を追いかけてくる。'],
  [9.2, 13.2, '男は、運転の腕なら<br>だれにも負けない。'],
  [13.2, 17.0, 'そばには、家族と<br>呼び合う仲間たち。'],
  [17.2, 21.0, 'でも、今度の敵も<br>超一流の運転の腕。'],
  [21.0, 25.0, 'しかも、すご腕の<br>殺し屋だった。'],
  [25.2, 29.0, '仲間たちは、世界を<br>ゆるがす陰謀に立ち向かう。'],
  [29.0, 33.0, 'そして、敵の正体は<br>なんと、実の弟。'],
  [33.2, 37.4, '2021年のアメリカ映画。<br>人気カーアクションの9作目。'],
  [37.4, 41.8, 'いなくなったはずの、<br>あの仲間も帰ってくる。'],
  [42.2, 45.6, '合言葉は、ファミリー。<br>戦う相手も、家族。'],
  [45.6, 49.0, 'サブタイトルは<br>「ジェット○○○○」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ワイルド・スピード<br>ジェットブレイク。'],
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
    id: 'q288', v2: true, answer: 'ワイルド・スピード／ジェットブレイク',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 28810,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [10.2, 'bubble'], [13.2, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [18.2, 'bubble'], [21.0, 'whoosh'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.0, 'whoosh'], [30.2, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '家族3人で': 'かぞくさんにんで', '静かに暮らして': 'しずかにくらして', 'いた男': 'いたおとこ', '過去の罪が男を追いかけて': 'かこのつみがおとこをおいかけて', '男は、運転の腕': 'おとこは、うんてんのうで', '家族と呼び合う仲間たち': 'かぞくとよびあうなかまたち', '今度の敵も超一流の運転の腕': 'こんどのてきもちょういちりゅうのうんてんのうで', 'すご腕の殺し屋': 'すごうでのころしや', '仲間たちは、世界': 'なかまたちは、せかい', '陰謀に立ち向かう': 'いんぼうにたちむかう', '敵の正体': 'てきのしょうたい', '実の弟': 'じつのおとうと', '2021年のアメリカ映画': 'にせんにじゅういちねんのアメリカえいが', '人気カーアクションの9作目': 'にんきカーアクションのきゅうさくめ', 'あの仲間も帰って': 'あのなかまもかえって', 'ワイルド・スピードジェットブレイク': 'ワイルドスピード、ジェットブレイク', '合言葉': 'あいことば', '戦う相手も、家族': 'たたかうあいても、かぞく', '「ジェット○○○○」': 'ジェット、まるまるまるまる', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n家族3人で、静かに暮らしていた男。ところが、過去の罪が男を追いかけてくる。そばには、家族と呼び合う仲間たち。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'UNEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ワイルド・スピード<br>ジェットブレイク', info: 'Prime Video・U-NEXT｜映画・143分', answerSize: 100 });
