import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #313 教皇選挙（映画・アメリカ／イギリス合作・2024年／2025年3月20日 日本公開・120分。Prime Video・Hulu・Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/conclave（定額：Netflix・Amazon Prime Video・Hulu、12/28更新）と Filmarks の配信欄で2026/12/29確認。
//   Filmarks 3.9・レビュー98,503件 filmarks.com/movies/115976）
// 確かめた事実（2026/12/29）：
//   ・cclv-movie.jp（公式）：ローマ教皇が死去。悲しみに暮れる暇もなく、主人公の枢機卿が新教皇を決める選挙（コンクラーベ）を執り仕切る。世界各国から100人を超える候補者が集まり、礼拝堂の扉の向こうで極秘の投票が始まる。票が割れ、水面下で陰謀・差別・スキャンダルがうごめく。
//     外部との接触や電子機器の使用は禁止。3分の2以上の得票が出るまでくり返す
//   ・eiga.com/movie/101546/：アメリカ・イギリス合作・120分・2025年3月20日公開。第97回アカデミー賞 8部門ノミネート・脚色賞受賞。第49回日本アカデミー賞 最優秀外国作品賞
// 構成：1 トップの急死・見えない場所の投票 → 2 まとめ役の男性・世界から100人以上 → 3 閉ざされた扉・決まるまでくり返す → 4 陰謀とスキャンダル・苦悩 → 5 合作映画・2つのアカデミー賞 → 6 決め手：バチカンとコンクラーベの舞台裏・漢字4文字
// 選挙の結果・秘密の中身・結末は言わない。人物名は出さない。前半は宗教だとわかる服や建物を出さない（黒い服の人だけ）。俳優の顔・ポスターの構図・有名な場面の構図・実在の壁画は使わない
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
const EL = { skin: '#e4bea0', hair: '#a8a8ac', shirt: '#2c2e3a', pants: '#24262e' };
const elder = (x, z, ry = 0, o = {}) => { const p = pp({ ...EL, ...o }, x, z, ry, 0.1); if (!o.skirt) suit(p, '#5a6a88'); return p; };
const sheet = (x, y, z, w = 0.36, h = 0.26, par = G) => { const g = grp(x, y, z, 0, par); bx(w, h, 0.012, '#fbf8ee', 0, 0, 0, 0, g); bx(w * 0.6, 0.025, 0.01, '#6a7080', 0, 0.02, 0.01, 0, g); return g; };
const A1 = set(() => { back('#4c2c3c', '#5c3844'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(0.26, 4.2, 0.16, i % 2 ? '#6c3848' : '#5c2c3c', s * (1.25 + i * 0.26), 2.1, -6.4); cyl(1.0, 1.1, 0.16, '#8c6c50', 0, 0.08, -4.9, G, 40); const ch = grp(0, 0.16, -4.9); bx(0.95, 0.2, 0.8, '#a83848', 0, 0.55, 0, 0, ch); bx(0.95, 1.25, 0.16, '#a83848', 0, 1.2, -0.36, 0, ch); bx(1.08, 0.1, 0.2, GOLD, 0, 1.86, -0.36, 0, ch); for (const s of [-1, 1]) { bx(0.12, 1.4, 0.2, GOLD, s * 0.52, 1.15, -0.36, 0, ch); bx(0.12, 0.1, 0.8, GOLD, s * 0.52, 0.88, 0, 0, ch); bx(0.12, 0.88, 0.12, GOLD, s * 0.52, 0.44, 0.34, 0, ch); sph(0.09, GOLD, s * 0.52, 1.95, -0.36, ch); } const cn = cone(1.0, 3.6, gl('#fff0c8', 0.15), 0, 1.9, -5.0, 30); const ps = [-1, 1].map(s => { const p = who({ ...EL, hair: s < 0 ? '#5a5458' : '#a8a8ac' }, s * 0.95, -3.7, Math.PI + s * 0.5); p.scale.setScalar(0.72); return p; }); const pt = [0, 1, 2, 3, 4, 5, 6].map(i => bx(0.07, 0.05, 0.01, gl('#ffffff'), 0, 0, 0)); lamp('#ffe8c0', 6, 6, 0, 2.3, -3.8); return { ps, pt }; });
const QA = T('？', '#e24050', '#ffffff', 0.5, 110);
const A2 = set(() => { back('#28343c', '#34424c'); for (const s of [-1, 1]) { bx(1.05, 2.9, 0.14, '#5c4434', s * 0.54, 1.45, -6.3); for (const y of [0.75, 1.95]) bx(0.72, 0.95, 0.04, '#6e5440', s * 0.54, y, -6.21); sph(0.07, GOLD, s * 0.12, 1.35, -6.16); } bx(2.5, 0.16, 0.24, '#7a6048', 0, 2.95, -6.25); bx(1.9, 0.55, 0.9, '#5a6872', 0, 0.28, -4.2); const b = grp(0, 0.55, -4.2); bx(0.95, 0.75, 0.6, '#98a8b4', 0, 0.38, 0, 0, b); bx(1.02, 0.08, 0.67, '#b8c6d0', 0, 0.78, 0, 0, b); bx(0.5, 0.02, 0.09, '#14181e', 0, 0.825, 0, 0, b); bx(0.3, 0.22, 0.02, GOLD, 0, 0.38, 0.31, 0, b); disc(0.035, '#14181e', 0, 0.4, 0.325, b); const s = sheet(0, 1.8, -4.2, 0.4, 0.3); lamp('#ffe8c8', 5, 6, 0, 2.3, -3.2); return { s }; });
const N1 = T('極秘', '#c02838', '#ffffff', 0.6);
const B1 = set(() => { back('#50604c', '#5c6c58'); bx(2.6, 1.4, 0.06, '#e8ecdc', 0, 1.9, -6.7); for (let i = 0; i < 4; i++) bx(1.7 - i * 0.25, 0.05, 0.02, '#8a9684', -0.2 + i * -0.12, 2.35 - i * 0.24, -6.66); const m = elder(0, -4.5, 0); const l = grp(0, 0, -3.95); bx(0.95, 0.9, 0.4, '#8a6040', 0, 0.45, 0, 0, l); const tp = bx(1.05, 0.06, 0.5, '#a87850', 0, 0.93, 0, 0, l); tp.rotation.x = 0.2; const pg = [-0.2, 0.2].map(x => { const s = bx(0.34, 0.012, 0.3, '#fbf8ee', x, 0.985, 0.01, 0, l); s.rotation.x = 0.2; return s; }); const fp = sheet(0.62, 1.4, -4.0, 0.36, 0.46); for (let i = 0; i < 3; i++) bx(0.2, 0.02, 0.01, '#6a7080', 0, -0.07 - i * 0.07, 0.01, 0, fp); const ck = grp(-0.72, 1.45, -4.1); const ck2 = clockFace(0.27, 0, 0, 0, ck); return { m, fp, ck2 }; });
const B2 = set(() => { bx(30, 18, 0.2, gl('#1c3458'), 0, 5, -24); bx(80, 0.05, 50, '#284468', 0, 0.02, -20); stars(40, 0.6, 7, -23.5, 18); const g1 = grp(0, 1.65, -7.0); sph(1.0, '#3a7cc0', 0, 0, 0, g1); for (const [a, b, r] of [[0.4, 0.5, 0.4], [-0.7, 0.2, 0.36], [2.2, -0.2, 0.48], [3.4, 0.5, 0.42], [1.5, 0.7, 0.3], [4.6, -0.4, 0.42]]) sph(r, '#60b478', Math.sin(a) * Math.cos(b) * 0.74, Math.sin(b) * 0.74, Math.cos(a) * Math.cos(b) * 0.74, g1); const ps = Array.from({ length: 14 }, (_, i) => { const p = who({ ...EL, skin: ['#e4bea0', '#a87850', '#f0d0b4', '#7c5438'][(i >> 1) % 4], hair: ['#a8a8ac', '#2c2628', '#e0e0e0', '#1c1a1c'][((i >> 1) + i) % 4] }, 0, 0, 0); p.scale.setScalar(0.44); return p; }); lamp('#d8e8ff', 5, 7, 0, 2.2, -3.4); return { g1, ps }; });
const N100 = T('100人以上', '#ffffff', '#1c3458', 0.72);
const C1 = set(() => { back('#443848', '#50444c'); const dl = [-1, 1].map(s => { const g = grp(s * 1.05, 0, -5.4); bx(1.0, 2.6, 0.14, '#7a5438', -s * 0.5, 1.3, 0, 0, g); for (const y of [0.7, 1.8]) bx(0.68, 0.85, 0.04, '#90684a', -s * 0.5, y, 0.09, 0, g); sph(0.07, GOLD, -s * 0.9, 1.25, 0.12, g); return g; }); for (const s of [-1, 1]) bx(0.24, 2.9, 0.34, '#988890', s * 1.2, 1.45, -5.4); bx(2.7, 0.26, 0.36, '#988890', 0, 2.85, -5.4); bx(2.2, 2.6, 0.02, gl('#ffe8b0'), 0, 1.3, -5.8); const lk = grp(0, 1.1, -4.9); bx(0.42, 0.36, 0.12, GOLD, 0, 0, 0, 0, lk); const sk = add(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 10, 24, Math.PI), M('#d8dce4')), 0, 0.18, 0, 0, lk); disc(0.05, '#2c2418', 0, 0.03, 0.065, lk); bx(0.03, 0.12, 0.01, '#2c2418', 0, -0.05, 0.065, 0, lk); const ph = grp(0.68, 1.35, -3.9, -0.2); bx(0.3, 0.56, 0.04, '#1c2028', 0, 0, 0, 0, ph); bx(0.26, 0.48, 0.01, gl('#70a8d8'), 0, 0, 0.025, 0, ph); const xr = [0.7, -0.7].map(r => { const q = bx(0.62, 0.07, 0.02, gl('#ff3848'), 0, 0, 0.05, 0, ph); q.rotation.z = r; return q; }); lamp('#ffe0b8', 4, 6, 0, 2.3, -3.2); return { dl, lk, ph }; });
const C2 = set(() => { back('#2c4c48', '#385854'); const bd = grp(0, 1.45, -5.2); bx(2.3, 1.55, 0.08, '#f0ece0', 0, 0, 0, 0, bd); bx(2.4, 0.07, 0.12, '#8a6040', 0, 0.8, 0, 0, bd); bx(2.4, 0.07, 0.12, '#8a6040', 0, -0.8, 0, 0, bd); const rows = [0, 1, 2, 3].map(j => { sph(0.1, '#3c4450', -0.92, 0.52 - j * 0.35, 0.06, bd).scale.z = 0.2; bx(0.2, 0.09, 0.02, '#3c4450', -0.92, 0.39 - j * 0.35, 0.06, 0, bd); return Array.from({ length: 11 }, (_, i) => bx(0.1, 0.17, 0.02, gl(['#d84858', '#4888d0', '#e0a030', '#58a868'][j]), -0.68 + i * 0.155, 0.47 - j * 0.35, 0.06, 0, bd)); }); const ar = grp(0, 1.45, -4.6); const pl = [-0.55, 0, 0.55].map((x, i) => { const g = grp(x, 0.62, -4.0); for (let k = 0; k < 5; k++) bx(0.4, 0.02, 0.28, k % 2 ? '#fbf8ee' : '#e4e0d0', 0, k * 0.024, 0, k * 0.09, g); return g; }); bx(2.1, 0.6, 0.6, '#8a6040', 0, 0.3, -4.0); lamp('#fff0d8', 5, 6, 0, 2.2, -3.0); return { rows }; });
const D1 = set(() => { bx(30, 18, 0.2, gl('#241c30'), 0, 5, -24); bx(80, 0.05, 50, '#30283c', 0, 0.02, -20); for (const s of [-1, 0, 1]) { cyl(0.2, 0.2, 4, '#4a3e58', s * 1.7, 2, -7, G, 22); } disc(1.9, gl('#8c74a8'), 0, 1.75, -9); const a = shade(who(SH, -0.42, -4.6, 1.15)), b = shade(who(SH, 0.42, -4.6, -1.15)); const en = grp(0, 1.02, -4.05); bx(0.46, 0.3, 0.03, '#f0e0b8', 0, 0, 0, 0, en); for (const s of [-1, 1]) { const q = bx(0.28, 0.014, 0.01, '#a89068', s * 0.11, 0.06, 0.02, 0, en); q.rotation.z = s * 0.5; } sph(0.04, '#c02838', 0, 0.0, 0.02, en); const ey = [[-0.95, 2.0], [0.98, 1.9], [-1.05, 1.2], [1.05, 1.15]].map(([x, y]) => { const g = grp(x, y, -5.4); for (const s of [-1, 1]) { const e = sph(0.06, gl('#ffd860'), s * 0.09, 0, 0, g); e.scale.y = 0.6; sph(0.026, gl('#14101c'), s * 0.09, 0, 0.05, g); } return g; }); lamp('#c0a0e0', 4, 6, 0, 2.2, -3.6); return { a, b, en, ey }; });
const D2 = set(() => { back('#3c4458', '#48506a'); const ps = [-1.05, -0.62, 0.62, 1.05].map((x, i) => { const p = shade(who({ ...SH, skin: '#20263a', hair: '#20263a', shirt: '#20263a', pants: '#20263a' }, x, i % 3 ? -5.4 : -4.9, -x * 0.4)); return p; }); const m = elder(0, -3.95, 0); const cn = cone(0.8, 3.4, gl('#fff0d0', 0.13), 0, 1.8, -4.4, 28); lamp('#fff0d8', 4, 5, 0, 2.3, -3.0); return { ps, m }; });
const QS = [T('？', '#c02838', '#ffffff', 0.42, 110), T('？', '#3870b8', '#ffffff', 0.42, 110)];
const Y = T('2025', GOLD, INK, 0.95, 110);
const E1 = set(() => { back('#2c4a70', '#38587c'); const sc = grp(0, 1.4, -5.6); bx(2.3, 1.4, 0.08, '#14161e', 0, 0, 0, 0, sc); const lt = bx(2.14, 1.24, 0.02, gl('#fff4dc'), 0, 0, 0.05, 0, sc); const pj = grp(0, 0, -3.9); bx(1.7, 0.55, 0.5, '#6a4c38', 0, 0.27, 0, 0, pj); const r1 = reel(-0.45, 1.0, -3.95, 0.34, '#2c4a70'), r2 = reel(0.45, 1.0, -3.95, 0.34, '#2c4a70'); const fl = []; for (let i = 0; i < 9; i++) { const q = bx(0.13, 0.1, 0.02, '#1c2028', -0.5 + i * 0.125, 0.62, -3.93); bx(0.09, 0.06, 0.01, gl(i % 2 ? '#ffd060' : '#80c8f0'), -0.5 + i * 0.125, 0.62, -3.915); } const p = dots(14, ['#fff0c0', '#ffffff'], 0.025); return { lt, r1, r2, p }; });
const E2 = set(() => { back('#6c2434', '#7c3040'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const q = bx(0.22, 1.4, 0.01, gl('#843848'), Math.sin(a) * 1.3, 1.5 + Math.cos(a) * 1.3, -6.7); q.rotation.z = -a; } const cup = (x, y, s) => { const tr = grp(x, y, -4.2); cyl(0.17, 0.2, 0.12, '#3a2418', 0, 0.06, 0, tr); cyl(0.03, 0.06, 0.2, GOLD, 0, 0.22, 0, tr); cyl(0.2, 0.08, 0.32, '#ffcc48', 0, 0.46, 0, tr); for (const k of [-1, 1]) ring(0.1, 0.022, '#ffcc48', k * 0.21, 0.5, 0, tr); tr.scale.setScalar(s); return tr; }; bx(0.75, 0.95, 0.6, '#f0e4d0', -0.5, 0.47, -4.2); bx(0.75, 0.75, 0.6, '#e4d4bc', 0.5, 0.37, -4.2); const a = cup(-0.5, 0.95, 1.25), b = cup(0.5, 0.75, 1.25); const p = confetti(22, ['#ffd060', '#ffffff', '#ff9098']); lamp('#ffe8d0', 6, 6, 0, 2.3, -2.8); return { a, b, p }; });
const F1 = set(() => { bx(30, 18, 0.2, gl('#f0c080'), 0, 5, -24); bx(80, 0.05, 50, '#c8a888', 0, 0.02, -20); const d = grp(0, 0, -10); bx(3.6, 1.7, 1.6, '#f0e4d0', 0, 0.85, 0, 0, d); for (let i = 0; i < 7; i++) cyl(0.12, 0.12, 1.4, '#fff8ea', -1.5 + i * 0.5, 0.72, 0.95, d, 16); bx(3.8, 0.16, 1.9, '#e4d4bc', 0, 1.5, 0.1, 0, d); cyl(0.85, 0.85, 0.55, '#f0e4d0', 0, 2.0, 0, d, 32); const dm = sph(0.86, '#8aa0a8', 0, 2.25, 0, d); cyl(0.12, 0.14, 0.3, '#fff8ea', 0, 3.2, 0, d, 14); sph(0.1, GOLD, 0, 3.4, 0, d); const ps = [-0.85, -0.28, 0.28, 0.85].map((x, i) => { const p = elder(x, i % 3 ? -4.2 : -4.5, -x * 0.25, { shirt: '#c02838', pants: '#c02838', skirt: true, skin: ['#e4bea0', '#a87850', '#f0d0b4', '#d8a888'][i], hair: ['#a8a8ac', '#2c2628', '#e8e8e8', '#6a6468'][i] }); bx(0.62, 0.36, 0.36, '#d03444', 0, 1.32, -0.01, 0, p); bx(0.54, 0.72, 0.36, '#c02838', 0, 0.5, 0, 0, p); bx(0.16, 0.05, 0.02, '#ffffff', 0, 1.48, 0.18, 0, p); cyl(0.17, 0.19, 0.07, '#d03444', 0, 0.58, 0, p.userData.head, 20); p.scale.setScalar(0.88); return p; }); const bd = [0, 1, 2].map(() => { const g = grp(0, 0, 0); for (const s of [-1, 1]) { const q = bx(0.16, 0.02, 0.06, gl('#ffffff'), s * 0.07, 0, 0, 0, g); q.rotation.z = s * 0.4; } return g; }); return { ps, bd }; });
const F2 = set(() => { bx(30, 18, 0.2, gl('#6898c8'), 0, 5, -24); bx(80, 0.05, 50, '#8a7868', 0, 0.02, -20); const rf = grp(0, -0.38, -5.4); bx(4.4, 0.75, 1.6, '#e0ccac', 0, 0.37, 0, 0, rf); for (const s of [-1, 1]) { const q = bx(2.3, 0.1, 1.8, '#b06848', s * 1.02, 0.98, 0, 0, rf); q.rotation.z = -s * 0.22; } cyl(0.13, 0.13, 0.75, '#b87850', 0, 1.42, 0.3, rf, 20); cyl(0.18, 0.18, 0.08, '#98603c', 0, 1.8, 0.3, rf, 20); const sm = smoke(16, '#ffffff', 0.75); return { sm }; });
const TT = mark('○○○○', PAPER, { w: 700, h: 180, size: 124, color: INK, sx: 1.45 });
const VIEWS = [
  (c, d) => { open(A1, -4); air('#4c2c3c', 1.1, 0.9); A1.ps.forEach((p, i) => { nod(p, 0.45 + Math.sin(c * 1.2 + i) * 0.05, 0); arms(p, -0.3); }); fall(A1.pt, c, 0, 0.3, 2.3, -4.6, 1.8, 0.14); P0(c, d, 0, 1.35, -4.4); at(QA, 0, 1.55, -4.2, c < 0.01 ? 0 : (c - 2.1) / 0.2); },
  (c, d) => { open(A2, -4); air('#28343c', 1.15, 0.95); const u = (c * 0.55) % 1; A2.s.position.y = 2.0 - ease(clamp(u * 1.25)) * 0.72; A2.s.rotation.z = Math.sin(c * 3) * 0.05 * (1 - u); A2.s.visible = A2.s.position.y > 1.3; P0(c, d, 0, 1.4, -4); at(N1, 0.75, 2.1, -4.0, (c - 0.8) / 0.25); },
  (c, d) => { open(B1, -4); air('#50604c', 1.1, 1.05); arms(B1.m, -0.9, -1.1 + Math.sin(c * 2) * 0.12); nod(B1.m, 0.12, Math.sin(c * 1.1) * 0.25); B1.fp.position.y = 1.4 + Math.sin(c * 2) * 0.04; B1.fp.rotation.y = -0.2 + Math.sin(c * 1.3) * 0.15; B1.ck2.userData.set(c * 1.8); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(B2, -4); air('#1c3458', 1.2, 1.05); B2.g1.rotation.y = c * 0.5; B2.ps.forEach((p, i) => { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2); const u = (c * 0.16 + r / 7) % 1; p.position.set(s * (1.7 - u * 1.45), 0.05, -3.7 - u * 1.5 - (r % 2) * 0.35); p.rotation.y = -s * 1.15 + Math.PI * 0 + (s > 0 ? 0 : 0); poseWalk(p, c * 8 + i, 0.9); p.position.y += 0.05; }); P0(c, d, 0, 1.4, -4); at(N100, 0, 2.13, -3.8, (c - 0.7) / 0.25); },
  (c, d) => { open(C1, -4); air('#443848', 1.1, 0.95); const k = ease(clamp((c - 0.2) / 1.2)); C1.dl.forEach((g, i) => { g.rotation.y = (i ? 1 : -1) * 1.25 * (1 - k); }); C1.lk.scale.setScalar(easeB((c - 1.4) / 0.3)); C1.ph.rotation.z = Math.sin(c * 2) * 0.06; C1.ph.position.y = 1.35 + Math.sin(c * 1.8) * 0.04; P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(C2, -4); air('#2c4c48', 1.15, 1.0); const V = [[5, 3, 4, 2], [4, 6, 3, 5], [6, 5, 7, 3]]; const n = Math.floor(c / 1.35) % 3, u = (c % 1.35) / 1.35; C2.rows.forEach((r, j) => r.forEach((m, i) => { m.visible = i < V[n][j] * clamp(u * 1.7); })); P0(c, d, 0, 1.35, -4); },
  (c, d) => { open(D1, -4); air('#241c30', 1.25, 0.8); arms(D1.a, -0.2, -0.95); arms(D1.b, -0.95, -0.2); D1.a.rotation.x = 0.05; nod(D1.a, 0.1 + Math.sin(c * 3) * 0.05, 0); nod(D1.b, 0.1 + Math.sin(c * 3 + 1.5) * 0.05, 0); D1.en.position.x = Math.sin(c * 1.2) * 0.12; D1.ey.forEach((g, i) => { g.scale.y = Math.sin(c * 1.7 + i * 1.6) > 0.92 ? 0.1 : 1; g.position.x += 0; }); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(D2, -4); air('#3c4458', 1.1, 0.95); arms(D2.m, -2.6 + Math.sin(c * 1.4) * 0.05); D2.m.userData.arms[0].rotation.z = 0.12; D2.m.userData.arms[1].rotation.z = -0.12; nod(D2.m, 0.22 + Math.sin(c * 1.4) * 0.06, Math.sin(c * 1.0) * 0.15); D2.ps.forEach((p, i) => nod(p, 0, Math.sin(c * 1.2 + i * 1.6) * 0.3)); P0(c, d, 0, 1.4, -4); at(QS[0], -0.72, 2.08, -4.1, (c - 0.5) / 0.25); at(QS[1], 0.72, 2.08, -4.1, (c - 1.1) / 0.25); },
  (c, d) => { open(E1, -4); air('#2c4a70', 1.1, 1.0); E1.r1.rotation.z = -c * 1.6; E1.r2.rotation.z = -c * 1.6; E1.lt.material.color.setScalar(0.93 + Math.sin(c * 17) * 0.05); rise(E1.p, c, 0, 1.0, -4.8, 2.0, 1.0, 1.2); P0(c, d, 0, 1.35, -4); at(Y, 0, 1.72, -4.4, (c - 0.6) / 0.3); },
  (c, d) => { open(E2, -4); air('#6c2434', 1.1, 1.05); E2.a.rotation.y = Math.sin(c * 1.6) * 0.45; E2.b.rotation.y = -Math.sin(c * 1.6) * 0.45; fall(E2.p, c, 0, 0.6, 2.5, -4.8, 3, 0.2); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(F1, -4); air('#f0c080', 1.05, 1.1); F1.ps.forEach((p, i) => { nod(p, 0.03, Math.sin(c * 1.1 + i * 1.7) * 0.35); arms(p, -0.55); }); F1.bd.forEach((g, i) => { g.position.set(-1.6 + ((c * 0.35 + i * 0.4) % 1.3) * 2.6, 2.15 + i * 0.12 + Math.sin(c * 2 + i) * 0.05, -7); g.children.forEach((q, k) => { q.rotation.z = (k ? 1 : -1) * (0.3 + Math.sin(c * 9 + i) * 0.35); }); }); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(F2, -4); air('#6898c8', 1.05, 1.1); F2.sm.forEach((m, i) => { const u = (c * 0.28 + i / 16) % 1; m.position.set(Math.sin(i * 1.9 + c * 0.6) * 0.12 * (1 + u * 2) + u * 1.3, 1.52 + u * 1.0, -5.1); m.scale.setScalar(0.35 + u * 1.7); m.material.opacity = 0.8 * (1 - u); }); P0(c, d, 0, 1.4, -4); pin(TT, 0.6, 3.2); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['トップの、とつぜんの死', '極秘の、投票', '主人公は、まとめ役', '世界中から、候補者', '閉ざされた、扉', '決まるまで、何度でも', '水面下の、陰謀', 'だれを、信じる？', '米英合作の、映画', 'ふたつの、アカデミー賞', '舞台は、バチカン', 'タイトルは、漢字4文字'];
const SUBS = [
  [1.0, 4.6, 'ある巨大な、組織のトップが<br>とつぜん、この世を去った。'],
  [4.6, 9.0, '次のリーダーを、決める投票が<br>極秘のうちに、始まる。'],
  [9.2, 13.2, '主人公は、その投票を<br>取りしきることになった、男性。'],
  [13.2, 17.0, '悲しむひまもなく、世界中から<br>100人以上の、候補者が集まる。'],
  [17.2, 21.0, '扉は、かたく閉ざされる。<br>外との連絡は、いっさい禁止。'],
  [21.0, 25.0, 'リーダーが、決まるまで<br>投票は、何度もくり返される。'],
  [25.2, 29.0, '票は割れ、その水面下では<br>陰謀や、スキャンダルが。'],
  [29.0, 33.0, 'だれを、選べばいいのか。<br>主人公の苦悩は、深まっていく。'],
  [33.2, 37.4, 'アメリカと、イギリスの合作。<br>日本では、2025年に公開。'],
  [37.4, 41.8, 'アカデミー賞の、脚色賞に<br>日本アカデミー賞の、最優秀も。'],
  [42.2, 45.6, '舞台は、バチカン。<br>コンクラーベの、舞台裏を描く。'],
  [45.6, 49.0, 'タイトルは、漢字4文字。<br>カトリックの頂点を、選ぶこと。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>教皇選挙。'],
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
    id: 'q313', v2: true, answer: '教皇選挙',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 31310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある巨大な、組織のトップがとつぜん、この世を去った。': 'あるきょだいな、そしきのトップが、とつぜん、このよをさった。', '次のリーダーを、決める投票が極秘のうちに、始まる。': 'つぎのリーダーを、きめるとうひょうが、ごくひのうちに、はじまる。', '主人公は、その投票を取りしきることになった、男性。': 'しゅじんこうは、そのとうひょうを、とりしきることになった、だんせい。', '悲しむひまもなく、世界中から100人以上の、候補者が集まる。': 'かなしむひまもなく、せかいじゅうから、ひゃくにんいじょうの、こうほしゃがあつまる。', '扉は、かたく閉ざされる。外との連絡は、いっさい禁止。': 'とびらは、かたくとざされる。そととのれんらくは、いっさいきんし。', 'リーダーが、決まるまで投票は、何度もくり返される。': 'リーダーが、きまるまで、とうひょうは、なんどもくりかえされる。', '票は割れ、その水面下では陰謀や、スキャンダルが。': 'ひょうはわれ、そのすいめんかでは、いんぼうや、スキャンダルが。', 'だれを、選べばいいのか。主人公の苦悩は、深まっていく。': 'だれを、えらべばいいのか。しゅじんこうのくのうは、ふかまっていく。', 'アメリカと、イギリスの合作。日本では、2025年に公開。': 'アメリカと、イギリスのがっさく。にほんでは、にせんにじゅうごねんにこうかい。', 'アカデミー賞の、脚色賞に日本アカデミー賞の、最優秀も。': 'アカデミーしょうの、きゃくしょくしょうに、にほんアカデミーしょうの、さいゆうしゅうも。', '舞台は、バチカン。コンクラーベの、舞台裏を描く。': 'ぶたいは、バチカン。コンクラーベの、ぶたいうらをえがく。', 'タイトルは、漢字4文字。カトリックの頂点を、選ぶこと。': 'タイトルは、かんじよんもじ。カトリックのちょうてんを、えらぶこと。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、教皇選挙。': 'こたえは、きょうこうせんきょ。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\nある巨大な組織のトップが、とつぜんこの世を去った。次のリーダーを決める投票が、極秘のうちに始まる。主人公は、その投票を取りしきることになった男性。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Hulu', '洋画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: '教皇選挙', info: 'Prime Video・Hulu｜映画・120分', answerSize: 168 });
