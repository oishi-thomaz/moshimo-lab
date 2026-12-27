import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #302 アルキメデスの大戦（映画・日本・2019年／2019年7月26日公開・130分。U-NEXT・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/the-great-war-of-archimedes（定額：Netflix・Amazon Prime Video・U-NEXT。Netflix は2027/1/1までの表示なので答えのカードには書かない）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/80107（Prime Video 見放題）で2026/12/27確認。Filmarks 3.9・レビュー53,409件 filmarks.com/movies/80107）
// 確かめた事実（2026/12/27）：
//   ・eiga.com/movie/89507：戦艦大和の建造をめぐる謀略を描いた三田紀房の漫画を、菅田将暉主演・「永遠の0」の山崎貴監督で実写映画化。日本と欧米の対立が激化する昭和8年、海軍上層部は巨大戦艦の建造計画に期待を寄せ、
//     世界に誇示する大きさを支持していた。莫大な費用を算出し、計画の裏に隠された不正を暴くため、天才数学者が海軍に招き入れられる。数学的能力と度胸を活かして試算を行う前に、海軍の大きな壁が立ちはだかる
//   ・日本アカデミー賞 優秀主演男優賞ほか（eiga.com の受賞歴）
// 構成：1 武器はえんぴつ・巨大な計画を止める → 2 数学の天才・費用のうそを暴く → 3 戦争の足音・世界に誇る大きさ → 4 軍の壁・数学と度胸
//   → 5 2019年の日本映画・菅田将暉・山崎貴 → 6 決め手：戦艦大和の建造計画・数学者の名前＋の大戦
// 計算の答え・会議の結果・最後のやりとりは言わない。人物名は出さない。海に沈む船・有名な会議の場面の構図・旗・俳優の見た目は使わない
const S = quizStage({ bg: '#4a4438', floor: '#5a4a38', fogNear: 30, fogFar: 120 });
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
const HERO = MAN('#f0ece0', { hair: '#1c1a1c', pants: '#3a3a48' }), NAVY = (h = '#8a8480') => MAN('#1e2438', { hair: h, pants: '#1e2438' });
const hero = (x, z, ry) => { const p = pp(HERO, x, z, ry); for (const s of [-1, 1]) bx(0.05, 0.6, 0.02, '#5a4a3a', s * 0.14, 1.18, 0.15, 0, p); return p; };
const navy = (x, z, ry, h, cap2 = true) => { const p = pp(NAVY(h), x, z, ry, 0.08); for (let i = 0; i < 4; i++) sph(0.025, GOLD, 0, 1.38 - i * 0.13, 0.15, p); for (const s of [-1, 1]) bx(0.15, 0.03, 0.2, GOLD, s * 0.27, 1.47, 0, 0, p); if (cap2) { const hd = p.userData.head; cyl(0.29, 0.25, 0.13, '#ece8dc', 0, 0.58, 0, hd, 24); cyl(0.25, 0.25, 0.07, '#141828', 0, 0.5, 0, hd, 24); bx(0.3, 0.02, 0.14, '#141828', 0, 0.47, 0.25, 0, hd); sph(0.035, GOLD, 0, 0.52, 0.25, hd); } return p; };
const pencil = (s = 1, par = G) => { const g = grp(0, 0, 0, 0, par); cyl(0.05, 0.05, 0.9, '#d8a030', 0, 0.62, 0, g, 6); cyl(0.05, 0.05, 0.1, '#c0c4cc', 0, 1.1, 0, g, 12); cyl(0.05, 0.05, 0.1, '#e07888', 0, 1.2, 0, g, 12); const c = cone(0.05, 0.16, '#f0d8b0', 0, 0.09, 0, 6, g); c.rotation.x = Math.PI; const k = cone(0.018, 0.06, '#1c1e26', 0, 0.035, 0, 6, g); k.rotation.x = Math.PI; g.scale.setScalar(s); return g; };
const blue = (x, y, z, w, h, ry = 0, par = G) => { const g = grp(x, y, z, ry, par); bx(w, h, 0.03, '#28508a', 0, 0, 0, 0, g); for (let i = 1; i < 8; i++) bx(0.008, h, 0.01, '#4a74ac', -w / 2 + i * w / 8, 0, 0.018, 0, g); for (let i = 1; i < 5; i++) bx(w, 0.008, 0.01, '#4a74ac', 0, -h / 2 + i * h / 5, 0.018, 0, g); return g; };
const ship = (g, s = 1, c = '#8a94a4', c2 = '#6a7484') => { const w = grp(0, 0, 0, 0, g); bx(2.4, 0.26, 0.4, c2, 0, 0, 0, 0, w); const bow = cone(0.2, 0.4, c2, 1.38, 0, 0, 4, w); bow.rotation.z = -Math.PI / 2; bow.scale.set(0.92, 1, 1.35); bow.rotation.x = 0; bx(2.5, 0.05, 0.36, '#c0a078', 0.05, 0.15, 0, 0, w); bx(0.7, 0.24, 0.3, c, -0.1, 0.29, 0, 0, w); bx(0.28, 0.62, 0.24, c, 0.12, 0.6, 0, 0, w); bx(0.36, 0.1, 0.3, c, 0.12, 0.72, 0, 0, w); bx(0.03, 0.42, 0.03, c2, 0.12, 1.08, 0, 0, w); const f = cyl(0.12, 0.14, 0.46, c2, -0.32, 0.6, 0, w); f.rotation.z = 0.2; for (const [x, k] of [[0.55, 1], [0.86, 1], [-0.75, -1]]) { bx(0.26, 0.13, 0.26, c, x, 0.27 + (x === 0.55 ? 0.1 : 0), 0, 0, w); for (const z of [-0.07, 0.07]) { const q = cyl(0.022, 0.022, 0.34, c2, x + k * 0.27, 0.31 + (x === 0.55 ? 0.1 : 0), z, w, 10); q.rotation.z = -k * 1.35; } } w.scale.setScalar(s); return w; };
const PT = T('カリカリ…', '#ffffff', INK, 0.62), WY = T('本当は、いくら？', '#e24050', '#ffffff', 0.68), BG = T('もっと大きく', GOLD, INK, 0.66), Y = T('2019', GOLD, INK, 0.95, 110);
const chalk = (t, k) => T(t, 'rgba(0,0,0,0)', '#f4f8f0', k, 90), CK = [chalk('Σ', 1.5), chalk('π', 1.5), chalk('√', 1.5), chalk('∫', 1.5)];
const A1 = set(() => { room(8, 9, '#6a5a48', '#4a3a2c', -5.8); bx(0.95, 1.1, 0.06, '#4a3a2c', -1.0, 2.0, -5.66); bx(0.82, 0.96, 0.065, gl('#8ab0d0'), -1.0, 2.0, -5.655); bx(0.05, 0.96, 0.08, '#4a3a2c', -1.0, 2.0, -5.65); bx(0.82, 0.05, 0.08, '#4a3a2c', -1.0, 2.0, -5.65); table(0, -3.7, 1.8, 0.8, '#7a5438', 0.86); const a = hero(0, -4.35, 0); const st = []; for (const [x, n] of [[-0.7, 9], [0.72, 12]]) for (let i = 0; i < n; i++) st.push(bx(0.36, 0.045, 0.28, ['#f4f0e0', '#e8e0c8'][i % 2], x + (i % 3 - 1) * 0.015, 0.93 + i * 0.047, -3.75, (i % 4 - 1.5) * 0.08)); const sh = bx(0.62, 0.02, 0.44, '#fffdf4', 0, 0.92, -3.6); const l = []; for (let i = 0; i < 6; i++) l.push(bx(0.44, 0.006, 0.014, '#5a6070', 0, 0.934, -3.76 + i * 0.06)); const p = pencil(0.62); const lp = grp(-0.4, 0.9, -4.0); cyl(0.09, 0.11, 0.03, '#2c4a40', 0, 0, 0, lp); const fl = Array.from({ length: 7 }, () => { const g = bx(0.24, 0.3, 0.008, '#fffdf4', 0, 0, 0); for (let i = 0; i < 3; i++) bx(0.16, 0.012, 0.004, '#7a8090', 0, 0.08 - i * 0.07, 0.007, 0, g); return g; }); lamp('#ffe0a8', 10, 6, 0, 2.3, -2.6); return { a, p, l, fl }; });
const A2 = set(() => { room(8, 9, '#5a4a3c', '#3a2e26', -6); bx(2.4, 0.06, 0.06, GOLD, 0, 2.85, -5.85); const pl = blue(0, 2.25, -5.8, 2.3, 1.1); const cv = bx(2.0, 0.86, 0.02, '#c03a40', 0, 0, 0.04, 0, pl); const qm = T('？', 'rgba(0,0,0,0)', '#ffffff', 1.3, 150); qm.visible = true; const n = [[-0.95, -4.3, 0.75, '#8a8480'], [0.95, -4.3, -0.75, '#5a5450'], [-1.15, -5.2, 0.5, '#4a4440'], [1.15, -5.2, -0.5, '#a8a29c']].map(([x, z, r, h]) => navy(x, z, r, h)); const a = hero(0, -3.75, 0); a.scale.setScalar(0.9); bx(0.32, 0.42, 0.06, '#6a4a34', 0, -0.68, 0.06, 0, a.userData.arms[0]); lamp('#ffe4b8', 10, 8, 0, 2.8, -2); return { n, a, qm }; });
const B1 = set(() => { room(8, 9, '#8a7458', '#5a4838', -5.4); bx(2.5, 1.6, 0.08, '#6a4a30', 0, 1.9, -5.2); bx(2.36, 1.46, 0.09, '#244a3c', 0, 1.9, -5.195); const cu = []; for (let i = 0; i < 30; i++) { const x = -0.95 + i * 0.03; cu.push(bx(0.035, 0.022, 0.01, gl('#fff6c0'), x, 1.5 + (x + 0.95) ** 2 * 0.72, -5.13)); } bx(1.0, 0.014, 0.01, gl('#e8f0e8'), -0.48, 1.45, -5.13); bx(0.014, 0.9, 0.01, gl('#e8f0e8'), -0.98, 1.88, -5.13); const a = hero(0.55, -3.9, -0.35); const q = bx(0.03, 0.12, 0.03, '#ffffff', 0, -0.72, 0.03, 0, a.userData.arms[1]); return { a, cu }; });
const B2 = set(() => { back('#6a5a48', '#7a6850'); const pa = paper(0, 1.35, -4.0, 1.25, 1.4, 6); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) bx(0.07, 0.05, 0.02, '#8a4040', 0.38 + k * 0.09, 0.505 - i * 0.207, 0.03, 0, pa); const st = grp(-0.38, 0.45, 0.05, 0.0, pa); ring(0.15, 0.02, RED, 0, 0, 0, st); bx(0.13, 0.025, 0.01, RED, 0, 0.03, 0, 0, st); bx(0.13, 0.025, 0.01, RED, 0, -0.04, 0, 0, st); st.rotation.z = 0.2; const m = grp(0.3, 1.2, -3.5); ring(0.27, 0.035, '#c8a050', 0, 0, 0, m); disc(0.25, new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.35 }), 0, 0, 0, m); const h = cyl(0.035, 0.045, 0.45, '#5a3a28', 0.32, -0.36, 0, m); h.rotation.z = 0.72; const y = Array.from({ length: 7 }, (_, i) => cyl(0.1, 0.1, 0.025, GOLD, -0.95, 0.75 + i * 0.03, -3.8)); const y2 = Array.from({ length: 22 }, (_, i) => cyl(0.1, 0.1, 0.025, GOLD, 0.98 , 0.55 + i * 0.03, -4.1)); return { pa, m, y2 }; });
const C1 = set(() => { bx(30, 18, 0.2, gl('#c86a50'), 0, 5, -24); disc(1.4, gl('#f0a070'), 1.2, 3.4, -23); bx(80, 0.05, 40, '#5a4a48', 0, 0.02, -14); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = -5.6 - i * 1.7, h = 1.5 + (i * 7 % 3) * 0.25; bx(1.5, h, 1.5, ['#6a5048', '#7a5a4c', '#5a4644'][(i + (s > 0)) % 3], s * 2.0, h / 2, z); const r = cone(1.25, 0.55, '#3a3438', s * 2.0, h + 0.27, z, 4); r.rotation.y = Math.PI / 4; bx(0.03, 0.4, 0.5, gl('#ffd890'), s * 1.24, 0.8, z); } for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { cyl(0.05, 0.06, 3.4, '#3a2e2c', s * 1.1, 1.7, -7 - i * 4); bx(0.7, 0.05, 0.05, '#3a2e2c', s * 1.1, 3.1, -7 - i * 4); } const m = []; for (let r = 0; r < 4; r++) for (const x of [-0.42, 0.42]) { const p = shade(who({ ...DARK, skin: '#241c22', hair: '#1c161c', shirt: '#2a2228', pants: '#241c22' }, x, -4.5 - r * 1.1, Math.PI)); cyl(0.26, 0.28, 0.16, '#1c161c', 0, 0.52, 0, p.userData.head, 20); const gn = bx(0.04, 1.0, 0.05, '#120e12', 0.26, 1.55, -0.12, 0, p); gn.rotation.z = -0.12; m.push(p); } return { m }; });
const C2 = set(() => { room(8, 9, '#4a4252', '#342e3c', -5.8); table(0, -3.75, 1.9, 0.85, '#6a4a38', 0.84); const w = grp(0, 0.88, -3.7); const bs = [0.5, 0.75, 1.05].map((s, i) => { const q = bx(0.38 * (0.7 + s * 0.4), 0.7 * s, 0.38, ['#8a94a4', '#a8b0be', '#c8ced8'][i], -0.6 + i * 0.58, 0.35 * s, 0, 0, w); return q; }); const n = [navy(-0.72, -4.7, 0.25, '#8a8480'), navy(0, -5.0, 0, '#a8a29c'), navy(0.72, -4.7, -0.25, '#5a5450')]; const ar = grp(0.9, 0.95, -3.3); lamp('#ffe0b0', 10, 7, 0, 2.7, -2); return { n, bs, ar }; });
const D1 = set(() => { bx(14, 9, 0.2, '#5a4c54', 0, 3, -9); bx(80, 0.05, 30, '#4a3e46', 0, 0.02, -10); const w = grp(0, 0, -5.4); for (let r = 0; r < 7; r++) for (let i = 0; i < 7; i++) bx(0.56, 0.36, 0.5, ['#7a6a70', '#6a5c64', '#86767a'][(i * 2 + r) % 3], -1.74 + i * 0.58 + (r % 2) * 0.12, 0.2 + r * 0.38, 0, 0, w); const n = [-0.95, -0.32, 0.32, 0.95].map((x, i) => { const p = navy(x, -5.4, 0, ['#8a8480', '#a8a29c', '#5a5450', '#8a8480'][i]); p.position.y = 0; p.position.z = -4.75; return p; }); n.forEach(p => p.scale.setScalar(1.12)); const a = hero(0, -3.2, Math.PI); a.scale.setScalar(0.82); return { n, a }; });
const D2 = set(() => { room(8, 9, '#3a4458', '#2c3444', -5.6); const a = hero(0, -3.9, 0); const nm = []; for (let i = 0; i < 26; i++) { const g = grp(0, 0, 0); const k = i % 5; const c = gl(['#8ad8ff', '#ffe08a', '#ffffff'][i % 3]); if (k === 0) { ring(0.07, 0.014, c, 0, 0, 0, g); } else if (k === 1) bx(0.03, 0.17, 0.01, c, 0, 0, 0, 0, g); else if (k === 2) { bx(0.12, 0.024, 0.01, c, 0, 0, 0, 0, g); bx(0.024, 0.12, 0.01, c, 0, 0, 0, 0, g); } else if (k === 3) { bx(0.12, 0.024, 0.01, c, 0, 0.07, 0, 0, g); bx(0.024, 0.17, 0.01, c, 0.03, 0, 0, 0, g).rotation.z = -0.35; } else { bx(0.12, 0.022, 0.01, c, 0, 0.03, 0, 0, g); bx(0.12, 0.022, 0.01, c, 0, -0.03, 0, 0, g); } nm.push(g); } const p = pencil(0.5, a.userData.arms[1]); p.position.set(0, -0.92, 0.05); lamp('#a8d0ff', 3, 6, 0, 1.6, -2.0); return { a, nm }; });
const E1 = set(() => { back('#6a3a44', '#7a4650'); const r = [-0.62, 0.62].map(x => { const g = grp(x, 1.15, -3.9); const q = cyl(0.5, 0.5, 0.1, '#d8d4c8', 0, 0, 0, g, 36); q.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) disc(0.11, '#3c1e24', Math.cos(i * 1.257) * 0.28, Math.sin(i * 1.257) * 0.28, 0.056, g); disc(0.06, '#3c1e24', 0, 0, 0.056, g); return g; }); for (let i = 0; i < 14; i++) { bx(0.2, 0.3, 0.02, '#1c1218', -1.4 + i * 0.215, 0.5, -3.8); bx(0.14, 0.17, 0.022, gl(i % 2 ? '#ffe0a0' : '#c8e4ff'), -1.4 + i * 0.215, 0.5, -3.795); } const p = dots(18, ['#ffe8a0', '#ffffff']); return { r, p }; });
const E2 = set(() => { back('#3a6a68', '#487a78'); const b = []; for (let i = 0; i < 5; i++) { const g = grp(-0.62, 0.72 + i * 0.17, -3.95, (i % 3 - 1) * 0.12); bx(0.72, 0.15, 0.5, ['#e24050', '#3a78d0', '#e6b450', '#8a5ac0', '#3aa070'][i], 0, 0, 0, 0, g); bx(0.68, 0.11, 0.51, '#f8f4e8', 0.01, 0, 0.004, 0, g); b.push(g); } bx(2.3, 0.1, 0.9, '#8a5a3c', 0, 0.58, -3.9); const pg = grp(0.55, 1.18, -3.9, -0.15); bx(0.8, 1.05, 0.03, '#ffffff', 0, 0, 0, 0, pg); for (const [x, y, w, h, c] of [[0, 0.33, 0.7, 0.3, '#d8e4ec'], [-0.18, -0.02, 0.33, 0.3, '#f0dcc8'], [0.18, -0.02, 0.33, 0.3, '#d0e0d0'], [0, -0.36, 0.7, 0.28, '#e4d8ec']]) { bx(w + 0.02, h + 0.02, 0.01, '#1c1e26', x, y, 0.018, 0, pg); bx(w, h, 0.012, c, x, y, 0.02, 0, pg); } for (let i = 0; i < 9; i++) { const q = bx(0.012, 0.13, 0.005, '#1c1e26', Math.cos(i * 0.7) * 0.2, 0.33 + Math.sin(i * 0.7) * 0.09, 0.028, 0, pg); q.rotation.z = i * 0.7 + Math.PI / 2; } disc(0.07, '#f0c8a0', -0.2, 0.0, 0.03, pg); bx(0.14, 0.05, 0.004, '#1c1e26', -0.2, 0.06, 0.032, 0, pg); disc(0.06, '#ffffff', 0.2, 0.04, 0.03, pg); bx(0.3, 0.012, 0.004, '#1c1e26', 0, -0.34, 0.03, 0, pg); const sl = slate(-0.6, 1.92, -4.2, 0.1); const p = dots(12, ['#ffe8b0', '#ffffff']); return { sl, p, pg }; });
const F1 = set(() => { bx(30, 18, 0.2, gl('#7aa8c8'), 0, 5, -20); bx(30, 0.05, 30, '#3a6888', 0, 0.02, -10); for (const s of [-1, 1]) { const q = grp(s * 1.2, 0, -7); bx(0.12, 3.4, 0.12, '#c05a40', 0, 1.7, 0, 0, q); bx(1.3, 0.12, 0.12, '#c05a40', -s * 0.5, 3.3, 0, 0, q); bx(0.02, 0.9, 0.02, '#2a2228', -s * 1.0, 2.8, 0, 0, q); } const g = grp(0, 0.85, -4.3, -0.42); const s = ship(g, 0.98); const w = Array.from({ length: 12 }, (_, i) => bx(0.5, 0.03, 0.06, '#a8d0e0', -1.6 + i * 0.3, 0.1, -3.3 - (i % 4) * 0.4)); lamp('#fff0d8', 9, 8, 0, 2.6, -1.6); return { sh: g, w }; });
const F2 = set(() => { back('#8a6a44', '#9a7a50'); const p = pp(MAN('#f8f4ea', { hair: '#d8d4cc', pants: '#f8f4ea', skin: '#e8c4a0' }), 0.5, -3.95, -0.25, 0.08); bx(0.36, 0.3, 0.12, '#d8d4cc', 0, 0.02, 0.17, 0, p.userData.head); bx(0.62, 0.9, 0.36, '#f8f4ea', 0, 0.62, 0, 0, p); const sa = bx(0.14, 0.85, 0.03, '#3a78a8', 0, 1.15, 0.16, 0, p); sa.rotation.z = 0.6; for (const c of [[-0.55, 0.42, '#4a78b8'], [-0.98, 0.28, '#c05848']]) {} cyl(0.36, 0.36, 0.9, '#f0e8d8', -0.62, 0.45, -4.0); cyl(0.42, 0.42, 0.08, '#fffaf0', -0.62, 0.92, -4.0); const cy = grp(-0.62, 1.3, -4.0); const gm = new THREE.MeshLambertMaterial({ color: '#a8d8f0', transparent: true, opacity: 0.5 }); add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.54, 30), gm), 0, 0, 0, 0, cy); const ball = sph(0.24, '#e8a040', 0, 0, 0, cy); p.scale.setScalar(0.86); const d = dots(12, ['#fff0c0', '#ffffff']); return { p, cy, d }; });
const TT = mark('○○○○○○の大戦', PAPER, { w: 940, h: 160, size: 92, color: INK, sx: 1.92 });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#6a5a48', 1.1, 0.9); const k = Math.sin(c * 16) * 0.05; arms(A1.a, -0.75, -1.0 + k * 0.4); nod(A1.a, 0.32, Math.sin(c * 1.2) * 0.06); A1.p.position.set(0.16 + k, 0.93, -3.62 + Math.sin(c * 2) * 0.05); A1.p.rotation.set(-0.35, 0, -0.4); A1.l.forEach((m, i) => { m.visible = i <= 2 + c * 1.2; }); A1.fl.forEach((m, i) => { const u = (c * 0.22 + i / 7) % 1; m.position.set((i % 2 ? 1 : -1) * (0.75 + (i % 3) * 0.2) + Math.sin(c * 1.5 + i) * 0.1, 2.5 - u * 1.4, -4.6 - (i % 2) * 0.4); m.rotation.set(Math.sin(c * 1.6 + i) * 0.5, Math.sin(c + i) * 0.6, Math.sin(c * 1.2 + i) * 0.5); }); P0(c, d, 0, 1.4); at(PT, 0.62, 2.1, -3.4, c < 0.01 ? 0 : (c - 2.1) / 0.2); },
  (c, d) => { open(A2, -4); air('#5a4a3c', 1.1, 0.9); A2.n.forEach((p, i) => { nod(p, 0.05, Math.sin(c * 1.3 + i) * 0.12); arms(p, -0.1); }); arms(A2.a, -0.1); nod(A2.a, -0.02, Math.sin(c * 1.6) * 0.35); P0(c, d, 0, 1.45, -4); at(A2.qm, 0, 2.5, -5.5, 1); },
  (c, d) => { open(B1, -4); air('#8a7458', 1.1, 1.0); arms(B1.a, -0.2, -2.0 + Math.sin(c * 6) * 0.12); nod(B1.a, -0.05, Math.sin(c * 1.5) * 0.12); B1.cu.forEach((m, i) => { m.visible = i / 30 < 0.15 + c / 2.2; }); [[-0.62, 2.35], [-0.18, 2.3], [-0.7, 1.95], [0.28, 2.38]].forEach(([x, y], i) => at(CK[i], x, y, -4.95, (c - 0.3 - i * 0.35) / 0.2)); P0(c, d, 0, 1.5, -4); },
  (c, d) => { open(B2); air('#6a5a48', 1.15, 1.0); B2.m.position.set(0.32 + Math.sin(c * 1.3) * 0.12, 1.45 - ease(clamp(c / 3)) * 0.35, -3.5); B2.pa.rotation.y = Math.sin(c * 1.1) * 0.05; B2.y2.forEach((m, i) => { m.visible = i < 2 + c * 8; }); P0(c, d, 0, 1.35); at(WY, -0.35, 2.16, -3.4, (c - 1.0) / 0.2); },
  (c, d) => { open(C1, -5); air('#c86a50', 1.05, 0.85); C1.m.forEach((p, i) => { poseWalk(p, c * 5, 0.8); p.position.z = -4.3 - Math.floor(i / 2) * 1.1 - c * 0.22; }); P0(c, d, 0, 1.5, -5); },
  (c, d) => { open(C2, -4); air('#4a4252', 1.15, 0.9); C2.bs.forEach((m, i) => { const u = ease(clamp((c - 0.2 - i * 0.4) / 0.5)); m.scale.y = 0.05 + u; m.position.y = 0.35 * [0.5, 0.75, 1.05][i] * (0.05 + u); }); C2.n.forEach((p, i) => { nod(p, 0.12, Math.sin(c * 1.4 + i) * 0.12); arms(p, i === 1 ? -0.3 : -0.9 + Math.sin(c * 3 + i) * 0.12, -0.3); }); P0(c, d, 0, 1.45); at(BG, 0, 2.28, -3.6, (c - 1.4) / 0.2); },
  (c, d) => { open(D1, -4); air('#5a4c54', 1.15, 1.0); D1.n.forEach((p, i) => { nod(p, 0.12, Math.sin(c * 1.1 + i) * 0.05); arms(p, -0.05); }); arms(D1.a, -0.1); nod(D1.a, -0.1, Math.sin(c * 1.5) * 0.15); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(D2, -4); air('#3a4458', 1.1, 0.85); arms(D2.a, -0.2, -1.35 + Math.sin(c * 7) * 0.1); nod(D2.a, 0.02, Math.sin(c * 1.2) * 0.1); D2.nm.forEach((m, i) => { const a = i * 0.2417 * 6.283 + c * 0.55, r = 0.75 + (i % 4) * 0.16; m.position.set(Math.cos(a) * r * 1.0, 1.35 + (i * 0.618 % 1 - 0.4) * 1.5, -4.3 + Math.sin(a) * 0.4); m.scale.setScalar(1 + Math.sin(c * 3 + i) * 0.2); }); P0(c, d, 0, 1.45); },
  (c, d) => { open(E1); air('#6a3a44', 1.1, 1.0); E1.r.forEach(g => { g.rotation.z = -c * 1.8; }); rise(E1.p, c, 0, 0.9, -4.5, 2.6, 1.6, 1.3); P0(c, d, 0, 1.4); at(Y, 0, 2.12, -3.4, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#3a6a68', 1.15, 1.05); E2.sl.userData.clap(c); E2.pg.rotation.z = Math.sin(c * 1.4) * 0.05; rise(E2.p, c, 0, 0.9, -4.6, 2.6, 1.6, 1.2); P0(c, d, 0, 1.4); },
  (c, d) => { open(F1, -4); air('#7aa8c8', 1.15, 1.15); F1.sh.position.y = 0.95 + Math.sin(c * 1.5) * 0.03; F1.sh.rotation.y = -0.42 + Math.sin(c * 0.6) * 0.1; F1.w.forEach((m, i) => { m.position.x = -1.6 + ((i * 0.3 + c * 0.2) % 3.4); }); P0(c, d, 0, 1.35, -4); },
  (c, d) => { open(F2); air('#8a6a44', 1.1, 1.05); arms(F2.p, -0.3, -1.4 + Math.sin(c * 2) * 0.1); nod(F2.p, 0.05, -0.15 + Math.sin(c * 1.2) * 0.15); F2.cy.rotation.y = c; F2.cy.position.y = 1.28 + Math.sin(c * 2) * 0.03; rise(F2.d, c, 0, 0.9, -4.6, 2.6, 1.6, 1.2); P0(c, d, 0, 1.35); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['武器は、えんぴつ', '止めたい、計画', '数学の、天才', 'かくされた、数字', '戦争の、足音', '大きさへの、こだわり', '立ちはだかる、壁', '数字と、度胸', '2019年の日本映画', '漫画が、原作', '止めたかった、もの', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '武器は、銃ではなく<br>一本の、えんぴつ。'],
  [4.6, 9.0, 'ある巨大な計画を、止めるため<br>一人の若者が、呼ばれた。'],
  [9.2, 13.2, '主人公は、数学の天才。<br>どんなことも、数字で見ぬく。'],
  [13.2, 17.0, '任されたのは、計画の<br>本当の費用を、計算すること。'],
  [17.2, 21.0, '時代は、昭和のはじめ。<br>戦争の足音が、近づいていた。'],
  [21.0, 25.0, 'えらい人たちは、世界に<br>誇れる大きさに、こだわる。'],
  [25.2, 29.0, '若者の前に、軍の<br>大きな壁が、立ちはだかる。'],
  [29.0, 33.0, '頼れるのは、数学と、度胸。<br>かくされた不正を、暴けるか。'],
  [33.2, 37.4, '2019年の、日本映画。<br>主演は、菅田将暉。'],
  [37.4, 41.8, '原作は、三田紀房の漫画。<br>監督は、山崎貴。'],
  [42.2, 45.6, '止めようとしたのは<br>戦艦大和を、つくる計画。'],
  [45.6, 49.0, 'タイトルは、昔の数学者の<br>名前に、「の大戦」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>アルキメデスの、大戦。'],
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
    id: 'q302', v2: true, answer: 'アルキメデスの大戦',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 30210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '武器は、銃ではなく一本の': 'ぶきは、じゅうではなくいっぽんの', 'ある巨大な計画を、止めるため一人の若者が、呼ばれた': 'あるきょだいなけいかくを、とめるためひとりのわかものが、よばれた', '主人公は、数学の天才': 'しゅじんこうは、すうがくのてんさい', '数字で見ぬく': 'すうじでみぬく', '任されたのは、計画の本当の費用を、計算すること': 'まかされたのは、けいかくのほんとうのひようを、けいさんすること', '時代は、昭和のはじめ': 'じだいは、しょうわのはじめ', '戦争の足音が、近づいて': 'せんそうのあしおとが、ちかづいて', 'えらい人たちは、世界に誇れる大きさに': 'えらいひとたちは、せかいにほこれるおおきさに', '若者の前に、軍の大きな壁が、立ちはだかる': 'わかもののまえに、ぐんのおおきなかべが、たちはだかる', '頼れるのは、数学と、度胸': 'たよれるのは、すうがくと、どきょう', '不正を、暴けるか': 'ふせいを、あばけるか', '2019年の、日本映画': 'にせんじゅうきゅうねんの、にほんえいが', '主演は、菅田将暉': 'しゅえんは、すだまさき', '原作は、三田紀房の漫画': 'げんさくは、みたのりふさのまんが', '監督は、山崎貴': 'かんとくは、やまざきたかし', '止めようとした': 'とめようとした', '戦艦大和を、つくる計画': 'せんかんやまとを、つくるけいかく', '昔の数学者の名前に、「の大戦」': 'むかしのすうがくしゃのなまえに、のたいせん', 'の、大戦': 'の、たいせん', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n武器は、銃ではなく一本のえんぴつ。ある巨大な計画を止めるため、一人の若者が呼ばれた。主人公は、どんなことも数字で見ぬく、数学の天才。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', 'AmazonPrimeVideo', '邦画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'アルキメデス<br>の大戦', info: 'U-NEXT・Prime Video｜映画・130分', answerSize: 130 });
