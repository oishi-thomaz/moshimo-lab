import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #310 架空OL日記（ドラマ・日本・読売テレビ・日本テレビ系の深夜・2017年4月14日〜6月16日・全10話。Netflix・Hulu・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/jia-kong-olri-ji（定額：Netflix・Hulu・Amazon Prime Video、12/28更新）と Filmarks の配信欄で2026/12/29確認。
//   Filmarks 4.2・レビュー30,007件 filmarks.com/dramas/894/2025）
// 確かめた事実（2026/12/29）：
//   ・justwatch のあらすじ：バカリズム初の原作×脚本×主演ドラマ。OLのフリをして綴っていた話題のブログを映像化。仕事して、飲んで、恋して、悪口言って…。銀行を舞台に5人のOLの日常
//   ・ja.wikipedia.org：放送期間・全10話・2017年度 向田邦子賞。主人公は24歳のOLの設定で、演じ手は女装を最小限にとどめ、周囲は全員ふつうのOLとして扱う。ゲームや食べることが好き。先輩2人・同期・後輩
//   ・eiga.com/movie/91351/（劇場版）：ブログは銀行勤めのOLのフリをしてつづったもの。更衣室での就業前のおしゃべり
// 構成：1 ふつうの職場に一つだけおかしなこと・誰も気にしない → 2 24歳の会社員・同僚とのおしゃべり → 3 銀行・更衣室 → 4 仲良し5人・飲んで悪口 → 5 2017年の深夜ドラマ・ブログと向田邦子賞 → 6 決め手：女性会社員を演じるのは誰か・タイトルの意味
// 人物名は出さない。主人公の姿は5段目まで後ろ姿か影だけ。俳優の顔・制服のデザイン・ロゴ・ポスターの構図は使わない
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
const UNI = (hair, o = {}) => ({ skin: '#f8dcc8', hair, shirt: '#f6f8fc', pants: '#2e4468', long: true, skirt: true, ...o });
const uni = (hair, x, z, ry = 0, o = {}) => { const p = pp(UNI(hair, o), x, z, ry, 0.12); bx(0.53, 0.5, 0.31, '#3e5c8c', 0, 1.12, 0, 0, p); bx(0.12, 0.3, 0.02, '#f6f8fc', 0, 1.3, 0.16, 0, p); bx(0.2, 0.08, 0.03, '#e88098', 0, 1.42, 0.17, 0, p); return p; };
const ME = { long: false, skin: '#eccaa8' };
const bub = (x, y, z, w, c = '#ffffff', par = G) => { const g = grp(x, y, z, 0, par); const q = sph(0.3, gl(c), 0, 0, 0, g); q.scale.set(w, 0.72, 0.12); const t = cone(0.07, 0.2, gl(c), 0, -0.25, 0, 8, g); t.rotation.x = Math.PI; for (let i = 0; i < 3; i++) sph(0.035, gl('#5a6478'), -0.12 + i * 0.12, 0, 0.05, g); return g; };
const desk = (x, z, w = 1.0) => { table(x, z, w, 0.5, '#d8c4a4', 0.78); bx(0.42, 0.3, 0.04, '#38404e', x, 1.03, z); bx(0.06, 0.1, 0.06, '#38404e', x, 0.85, z); };
const A1 = set(() => { back('#5a7088', '#6c7c8c'); for (let i = 0; i < 4; i++) { bx(0.95, 1.5, 0.04, gl('#a8c8dc'), -1.8 + i * 1.2, 2.0, -6.85); bx(0.04, 1.5, 0.05, '#e8eef2', -1.8 + i * 1.2, 2.0, -6.82); } bx(3.4, 0.86, 0.5, '#c8b08c', 0, 0.43, -3.9); bx(3.5, 0.07, 0.6, '#f0e4cc', 0, 0.89, -3.9); const ps = ['#5a3a28', '#2c2428', null, '#7a5238', '#3a2c28'].map((h, i) => { const x = (i - 2) * 0.56; let p; if (h) p = uni(h, x, -4.55, -x * 0.12); else p = shade(who({ ...DARK, skirt: true, hair: '#0c0c12' }, x, -4.5)); p.scale.setScalar(0.84); return p; }); const r = [0, 1].map(() => ring(0.34, 0.022, gl('#ffd860', 0.9), 0, 1.42, -4.85)); const cn = cone(0.75, 3.2, gl('#ffe8a0', 0.16), 0, 1.75, -4.95, 28); return { ps, r }; });
const QA = T('？', '#e24050', '#ffffff', 0.5, 110);
const A2 = set(() => { back('#7a9080', '#8a9c8c'); bx(2.6, 1.3, 0.04, gl('#c0e0d0'), 0, 2.1, -6.85); for (const s of [-1, 1]) desk(s * 0.95, -4.9, 1.0); const a = uni('#5a3a28', -0.78, -4.1, 0.75), b = uni('#7a5238', 0.78, -4.1, -0.75); const m = shade(who({ ...DARK, skirt: true, hair: '#0c0c12' }, 0, -4.7)); const b1 = bub(-0.6, 2.13, -4.6, 1.1), b2 = bub(0.6, 2.13, -4.6, 1.1); return { a, b, m, b1, b2 }; });
const QB = T('？', '#e24050', '#ffffff', 0.6, 110);
const B1 = set(() => { room(6, 8, '#d8a8a0', '#c8a078', -6.4); bx(2.0, 1.2, 0.08, '#20242e', 0, 1.6, -6.0); const sc = grp(0, 1.6, -5.94); bx(1.86, 1.06, 0.02, gl('#3868c8'), 0, 0, 0, 0, sc); bx(1.86, 0.2, 0.02, gl('#50b868'), 0, -0.43, 0.01, 0, sc); for (let i = 0; i < 3; i++) bx(0.2, 0.12, 0.02, gl('#e8a848'), -0.5 + i * 0.5, 0.05, 0.02, 0, sc); const hero = bx(0.12, 0.16, 0.02, gl('#ff6070'), 0, -0.25, 0.03, 0, sc); bx(2.2, 0.8, 0.5, '#a87850', 0, 0.4, -6.0); const me = sit(who({ ...UNI('#1c1a1c', ME), shirt: '#f0b048', pants: '#6878a0', skirt: false }, 0, -3.7, Math.PI), -0.42); bx(1.15, 0.42, 0.75, '#88b0a0', 0, 0.23, -3.75); const tb = grp(0.8, 0.42, -4.3); cyl(0.3, 0.3, 0.05, '#8a5c3c', 0, 0.5, 0, tb); cyl(0.04, 0.05, 0.95, '#8a5c3c', 0, 0.03, 0, tb); const bg = bx(0.24, 0.34, 0.12, '#f06848', -0.05, 0.7, 0, 0.3, tb); for (let i = 0; i < 5; i++) { const q = cyl(0.07, 0.07, 0.015, '#ffd870', 0.1 + (i % 3) * 0.05, 0.54 + i * 0.015, 0.1 - i * 0.03, tb, 12); q.rotation.z = i * 0.3; } lamp('#ffe0b0', 4, 6, 0, 2.3, -3.6); return { me, hero }; });
const B2 = set(() => { sky('#f0b888', '#a89890'); city(-13, [2.6, 3.6, 3.0, 4.2, 3.4, 3.8, 2.6], ['#c08078', '#a87080', '#b87868'], '#fff0c0', 1.0); const a = who({ ...UNI('#1c1a1c', ME), shirt: '#e8e0d0', pants: '#7a6a90' }, -0.42, -4.0, Math.PI); const b = pp(LADY('#f0a0b0', { hair: '#5a3a28', pants: '#4a6a80' }), 0.42, -4.0, Math.PI - 0.0); const bg = [[a, -1], [b, 1]].map(([p, s]) => bx(0.12, 0.3, 0.34, s < 0 ? '#8a5a40' : '#e8c060', s * -0.42, 0.72, 0, 0, p)); const n = [note('#ffffff', 0, 0, 0, 1.0), note('#fff0a0', 0, 0, 0, 1.1), note('#ffd0d8', 0, 0, 0, 1.0)]; const b1 = bub(0, 2.18, -4.6, 1.3); return { a, b, n, b1 }; });
const C1 = set(() => { back('#4a7080', '#5a7c88'); const sf = grp(0, 0, -5.6); bx(1.9, 2.1, 0.4, '#98a4b0', 0, 1.15, 0, 0, sf); const dr = cyl(0.78, 0.78, 0.14, '#c0ccd8', 0, 1.25, 0.25, sf, 40); dr.rotation.x = Math.PI / 2; ring(0.78, 0.05, '#7c8a98', 0, 1.25, 0.32, sf); const wh = grp(0, 1.25, 0.4, 0, sf); ring(0.3, 0.035, GOLD, 0, 0, 0, wh); for (let i = 0; i < 3; i++) bx(0.6, 0.045, 0.045, GOLD, 0, 0, 0, 0, wh).rotation.z = i * Math.PI / 3; bx(3.6, 0.8, 0.5, '#b88c5c', 0, 0.4, -3.9); bx(3.7, 0.07, 0.6, '#f0e0c4', 0, 0.83, -3.9); const co = [-1.0, -0.72, 0.75, 1.02].map((x, i) => { const g = grp(x, 0.87, -3.8); for (let k = 0; k < 4 + i % 3 * 2; k++) cyl(0.11, 0.11, 0.035, k % 2 ? '#f0c848' : '#ffdc68', 0, 0.02 + k * 0.038, 0, g, 22); return g; }); const bl = grp(0, 0.9, -3.75); for (let k = 0; k < 4; k++) bx(0.5, 0.05, 0.24, '#a8d0a8', 0, 0.02 + k * 0.055, 0, k * 0.05, bl); bx(0.09, 0.24, 0.26, '#f8f4e8', 0, 0.1, 0, 0.1, bl); const p = dots(14, ['#fff0a0', '#ffffff'], 0.025); return { wh, co, p }; });
const C2 = set(() => { back('#b8a8c0', '#c8b8a8'); const l = []; for (let i = 0; i < 6; i++) { const g = grp(-1.75 + i * 0.7, 0, -5.4); bx(0.66, 2.25, 0.5, i % 2 ? '#8ea4b8' : '#9cb2c4', 0, 1.13, 0, 0, g); for (let k = 0; k < 4; k++) bx(0.36, 0.025, 0.02, '#5c7084', 0, 1.95 - k * 0.07, 0.26, 0, g); bx(0.05, 0.16, 0.05, '#e0e6ec', 0.23, 1.1, 0.27, 0, g); l.push(g); } bx(2.4, 0.08, 0.4, '#d8a870', 0, 0.48, -4.7); const a = uni('#5a3a28', -0.75, -4.1, 0.5), b = uni('#7a5238', 0.75, -4.1, -0.5), c = uni('#2c2428', 0, -4.45, 0); const bs = [bub(-0.72, 2.12, -4.5, 0.95), bub(0.0, 2.2, -4.9, 0.95, '#fff0b8'), bub(0.72, 2.12, -4.5, 0.95)]; return { a, b, c, bs }; });
const D1 = set(() => { sky('#88c0e8', '#98a8a0'); city(-13, [2.4, 3.2, 2.8, 3.6, 3.0, 3.4, 2.4], ['#7898b8', '#88a8c0', '#6c8cb0'], '#fff4d0', 1.0); const ps = [['#5a3a28', '#f0a0b0'], ['#2c2428', '#a8d0b0'], ['#1c1a1c', '#e8e0d0'], ['#7a5238', '#f0c860'], ['#3a2c28', '#b8a8e0']].map(([h, c], i) => { const x = (i - 2) * 0.52; const p = who({ ...UNI(h, i === 2 ? ME : {}), shirt: c, pants: ['#4a6a80', '#6a5a78', '#7a6a90', '#40606a', '#5a5a88'][i] }, x, -4.4 + (i % 2) * 0.35, Math.PI); p.scale.setScalar(0.86); return p; }); return { ps }; });
const N5 = T('5人', '#ffffff', '#c83060', 0.7);
const D2 = set(() => { room(6, 8, '#8a4a30', '#5a3a28', -6.2); for (let i = 0; i < 5; i++) { const g = grp(-1.6 + i * 0.8, 2.25, -5.6); sph(0.17, gl('#ff7848'), 0, 0, 0, g).scale.y = 1.2; bx(0.16, 0.05, 0.16, '#2a1c18', 0, 0.21, 0, 0, g); } table(0, -3.9, 2.2, 0.8, '#b07848', 0.8); const a = pp(LADY('#a8d0b0', { hair: '#2c2428' }), -0.62, -4.65, 0.35), b = pp(LADY('#f0c860', { hair: '#7a5238' }), 0.62, -4.65, -0.35); const mug = (x) => { const g = grp(x, 0.86, -3.95); cyl(0.12, 0.11, 0.3, '#ffc030', 0, 0.15, 0, g, 22); cyl(0.125, 0.125, 0.08, '#fffdf4', 0, 0.33, 0, g, 22); const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 20), M('#f0f4f8')), x < 0 ? -0.15 : 0.15, 0.16, 0, 0, g); return g; }; const m = [mug(-0.2), mug(0.2)]; const pl = cyl(0.26, 0.24, 0.03, '#f0ece4', 0.72, 0.86, -3.75, G, 26); for (let i = 0; i < 3; i++) { bx(0.4, 0.012, 0.012, '#d8b888', 0.72, 0.9 + i * 0.02, -3.82 + i * 0.07); for (let k = 0; k < 3; k++) bx(0.08, 0.06, 0.06, '#a85830', 0.6 + k * 0.1, 0.9 + i * 0.02, -3.82 + i * 0.07); } const hs = [heart(0.1, '#ff6088', 0, 0, 0), heart(0.1, '#ff90a8', 0, 0, 0), heart(0.1, '#ff6088', 0, 0, 0)]; lamp('#ffc890', 6, 6, 0, 2.2, -3.2); return { a, b, m, hs }; });
const Y = T('2017', GOLD, INK, 0.95, 110), Y2 = T('全10話', '#ffffff', INK, 0.62);
const E1 = set(() => { sky('#1c2450', '#2a2e50'); stars(40, 0.6, 7, -23.5, 16); disc(0.5, gl('#fff0b0'), 3.0, 2.0, -14); disc(0.44, gl('#1c2450'), 3.2, 2.12, -13.9); const tv = grp(0, 0, -4.6); bx(2.0, 0.5, 0.6, '#8a5c3c', 0, 0.25, 0, 0, tv); bx(1.8, 1.15, 0.12, '#14161e', 0, 1.2, 0, 0, tv); bx(0.4, 0.14, 0.2, '#14161e', 0, 0.56, 0, 0, tv); const s = bx(1.66, 1.0, 0.02, gl('#f8c8b0'), 0, 1.2, 0.07, 0, tv); const ps = [0, 1, 2, 3, 4].map(i => { const g = grp(-0.6 + i * 0.3, 0.98, 0.09, 0, tv); bx(0.18, 0.34, 0.01, gl(i === 2 ? '#30508c' : '#4a78b8'), 0, 0, 0, 0, g); sph(0.09, gl('#f8e0cc'), 0, 0.26, 0, g).scale.z = 0.1; bx(0.19, 0.07, 0.012, gl(i === 2 ? '#1c1a1c' : '#6a4430'), 0, 0.34, 0.01, 0, g); return g; }); const L = lamp('#ffd8c0', 5, 6, 0, 1.4, -3.2); return { ps, L }; });
const E2 = set(() => { back('#38506a', '#4a6078'); table(0, -4.1, 2.6, 0.9, '#c89c68', 0.78); const lp = grp(-0.42, 0.84, -4.15, 0.12); bx(1.05, 0.04, 0.6, '#c0c8d2', 0, 0, 0.1, 0, lp); const s = grp(0, 0.38, -0.22, 0, lp); s.rotation.x = -0.12; bx(1.05, 0.72, 0.04, '#c0c8d2', 0, 0, 0, 0, s); bx(0.96, 0.63, 0.01, gl('#fffaf0'), 0, 0, 0.026, 0, s); bx(0.96, 0.11, 0.01, gl('#f08898'), 0, 0.26, 0.034, 0, s); const ln = [0, 1, 2, 3, 4].map(i => { const g = grp(-0.4, 0.13 - i * 0.09, 0.036, 0, s); bx(0.8 - (i % 3) * 0.16, 0.035, 0.01, gl('#6a7488'), (0.8 - (i % 3) * 0.16) / 2, 0, 0, 0, g); return g; }); for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) bx(0.075, 0.02, 0.07, '#4a5260', -0.4 + k * 0.1, 0.03, 0.05 + r * 0.11, 0, lp); const tr = grp(0.72, 0.82, -4.05); cyl(0.17, 0.2, 0.12, '#5a3a28', 0, 0.06, 0, tr); cyl(0.03, 0.06, 0.2, GOLD, 0, 0.22, 0, tr); cyl(0.2, 0.08, 0.32, '#ffcc48', 0, 0.46, 0, tr); for (const k of [-1, 1]) ring(0.1, 0.022, '#ffcc48', k * 0.21, 0.5, 0, tr); const p = dots(14, ['#ffe890', '#ffffff'], 0.03); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { ln, tr, p }; });
const F1 = set(() => { back('#a03858', '#b84868'); for (let i = 0; i < 9; i++) bx(0.36, 5, 0.12, i % 2 ? '#b84868' : '#982c4c', -1.8 + i * 0.45, 2.5, -6.6); cyl(1.15, 1.2, 0.14, '#f0d8b0', 0, 0.07, -4.2, G, 44); const me = uni('#1c1a1c', 0, -4.2, 0, ME); me.position.y = 0.14; const cn = cone(1.0, 3.6, gl('#fff4c8', 0.14), 0, 1.9, -4.7, 30); const bk = grp(-0.82, 1.2, -4.0, 0.3); bx(0.42, 0.56, 0.06, '#f8f8f4', 0, 0, 0, 0, bk); for (let i = 0; i < 5; i++) bx(0.3, 0.025, 0.01, '#8a90a0', 0, 0.18 - i * 0.09, 0.035, 0, bk); const pn = grp(0.82, 1.25, -4.0); cyl(0.045, 0.045, 0.5, '#3870c8', 0, 0, 0, pn, 14); const tp = cone(0.045, 0.12, '#f0d8a8', 0, -0.31, 0, 14, pn); tp.rotation.x = Math.PI; pn.rotation.z = -0.5; const p = dots(18, ['#fff0a0', '#ffffff', '#ffc0d0'], 0.03); lamp('#fff4e0', 6, 6, 0, 2.3, -2.8); return { me, bk, pn, p }; });
const F2 = set(() => { back('#d8b088', '#c89868'); bx(4, 0.1, 2.4, '#a87048', 0, 0.62, -4.4); const b = grp(0, 0.98, -4.3); b.rotation.x = -0.75; for (const s of [-1, 1]) { bx(0.86, 1.12, 0.07, '#c84860', s * 0.44, 0, -0.03, 0, b); bx(0.8, 1.04, 0.05, '#fffaf0', s * 0.42, 0, 0.03, 0, b); for (let i = 0; i < 7; i++) bx(0.66, 0.012, 0.01, '#c8c0d0', s * 0.42, 0.38 - i * 0.13, 0.06, 0, b); } const w = [0, 1, 2, 3, 4].map(i => { const g = grp(0.1, 0.41 - i * 0.13, 0.065, 0, b); const L = 0.6 - (i % 3) * 0.12; bx(L, 0.035, 0.01, '#4a5a80', L / 2, 0, 0, 0, g); return g; }); heart(0.1, '#f07890', -0.42, 0.1, 0.07, b); const pn = grp(0.4, 0.2, 0.1, 0, b); const c = cyl(0.03, 0.03, 0.5, '#f0b030', 0.14, 0.2, 0.16, pn, 12); c.rotation.set(0.6, 0, -0.5); lamp('#fff0d8', 4, 6, 0, 2.3, -2.8); return { w, pn }; });
const TT = mark('○○○○日記', PAPER, { w: 820, h: 170, size: 116, color: INK, sx: 1.8 });
const VIEWS = [
  (c, d) => { open(A1, -4); air('#5a7088', 1.05, 0.95); A1.ps.forEach((p, i) => { if (i !== 2) { nod(p, 0.05, Math.sin(c * 1.3 + i) * 0.25); arms(p, -0.5 + Math.sin(c * 5 + i) * 0.08, -0.5 - Math.sin(c * 5 + i) * 0.08); } else arms(p, -0.5); }); A1.r.forEach((q, i) => { const u = (c * 0.6 + i * 0.5) % 1; q.scale.setScalar(0.9 + u * 0.9); q.material.opacity = 0.9 * (1 - u); }); P0(c, d, 0, 1.3, -4); at(QA, 0, 2.08, -4.0, c < 0.01 ? 0 : (c - 2.1) / 0.2); },
  (c, d) => { open(A2, -4); air('#7a9080', 1.1, 1.05); nod(A2.a, 0.05 + Math.sin(c * 5) * 0.05, 0.1); nod(A2.b, 0.05 + Math.sin(c * 5 + 2) * 0.05, -0.1); arms(A2.a, -0.3, -0.9 + Math.sin(c * 4) * 0.2); arms(A2.b, -0.9 + Math.sin(c * 4 + 1) * 0.2, -0.3); A2.b1.scale.setScalar(Math.sin(c * 2.4) > -0.2 ? 1 : 0.001); A2.b2.scale.setScalar(Math.sin(c * 2.4) < 0.2 ? 1 : 0.001); P0(c, d, 0, 1.4, -4); at(QB, 0, 1.75, -4.2, (c - 0.6) / 0.25); },
  (c, d) => { open(B1, -4); air('#d8a8a0', 1.0, 0.95); arms(B1.me, -1.1 + Math.sin(c * 9) * 0.05); nod(B1.me, 0, Math.sin(c * 1.6) * 0.15); const u = (c * 0.45) % 1; B1.hero.position.set(-0.8 + u * 1.6, -0.25 + Math.abs(Math.sin(c * 4.2)) * 0.42, 0.03); P0(c, d, 0, 1.35, -4); },
  (c, d) => { open(B2, -4); air('#f0b888', 1.05, 1.05); poseWalk(B2.a, c * 5.5, 0.8); poseWalk(B2.b, c * 5.5 + 0.6, 0.8); nod(B2.a, 0, -0.55 + Math.sin(c * 1.6) * 0.12); nod(B2.b, 0, 0.75 + Math.sin(c * 1.4) * 0.12); rise(B2.n, c, 0, 1.5, -4.8, 2.2, 0.7, 0.8); B2.b1.position.y = 2.16 + Math.sin(c * 2.4) * 0.03; P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(C1, -4); air('#4a7080', 1.1, 1.05); C1.wh.rotation.z = c * 0.9; rise(C1.p, c, 0, 0.9, -4.2, 2.6, 1.1, 1.2); pan(c, d, [0.4, 1.95, 1.0], [0, 1.9, 0.4], [0, 1.2, -4]); },
  (c, d) => { open(C2, -4); air('#b8a8c0', 1.0, 1.0); [C2.a, C2.b, C2.c].forEach((p, i) => { nod(p, 0.05 + Math.sin(c * 4 + i * 2) * 0.05, Math.sin(c * 1.3 + i) * 0.25); arms(p, -0.4 - Math.max(0, Math.sin(c * 2.2 + i * 2)) * 0.8, -0.3); }); C2.bs.forEach((g, i) => { g.scale.setScalar(clamp(Math.sin(c * 2.2 + i * 2.1) * 3 + 0.6) * 1 + 0.001); }); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(D1, -4); air('#88c0e8', 1.05, 1.1); D1.ps.forEach((p, i) => { poseWalk(p, c * 5 + i * 0.9, 0.7); nod(p, 0, Math.sin(c * 1.3 + i * 1.7) * 0.6); }); P0(c, d, 0, 1.4, -4); at(N5, 0, 2.12, -3.9, (c - 0.8) / 0.25); },
  (c, d) => { open(D2, -4); air('#8a4a30', 1.0, 0.85); const k = Math.max(0, Math.sin(c * 2.4)); D2.m[0].position.set(-0.24 + k * 0.1, 0.88 + k * 0.3, -3.95); D2.m[1].position.set(0.24 - k * 0.1, 0.88 + k * 0.3, -3.95); arms(D2.a, -0.6, -0.9 - k * 0.4); arms(D2.b, -0.9 - k * 0.4, -0.6); nod(D2.a, 0.02, Math.sin(c * 1.5) * 0.15); nod(D2.b, 0.02, -Math.sin(c * 1.5) * 0.15); rise(D2.hs, c, 0, 1.35, -4.75, 0.22, 0.75, 1.1); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(E1, -4); air('#1c2450', 1.1, 0.85); E1.ps.forEach((g, i) => { g.position.y = 0.98 + Math.abs(Math.sin(c * 3 + i)) * 0.04; }); E1.L.intensity = 5 + Math.sin(c * 9) * 0.8; P0(c, d, 0, 1.35, -4); at(Y, -0.42, 2.14, -3.7, (c - 0.6) / 0.3); at(Y2, 0.55, 2.14, -3.7, (c - 1.3) / 0.3); },
  (c, d) => { open(E2, -4); air('#38506a', 1.15, 1.0); E2.ln.forEach((g, i) => { g.scale.x = clamp((c - 0.3 - i * 0.55) / 0.5) + 0.001; }); E2.tr.rotation.y = Math.sin(c * 1.6) * 0.4; rise(E2.p, c, 0.72, 1.1, -4.1, 0.9, 0.9, 1.3); pan(c, d, [0.35, 1.9, 0.7], [0, 1.85, 0.0], [0, 1.2, -4]); },
  (c, d) => { open(F1, -4); air('#a03858', 1.1, 1.0); arms(F1.me, -0.2, -2.6 + Math.sin(c * 5) * 0.18); nod(F1.me, 0, Math.sin(c * 1.4) * 0.2); F1.bk.position.y = 1.2 + Math.sin(c * 2) * 0.05; F1.pn.position.y = 1.25 + Math.sin(c * 2 + 1.5) * 0.05; F1.pn.rotation.z = -0.5 + Math.sin(c * 4) * 0.1; rise(F1.p, c, 0, 0.7, -4.6, 2.6, 1.5, 1.3); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(F2, -4); air('#d8b088', 1.0, 1.0); const t = c * 0.9, n = Math.min(4, Math.floor(t)); F2.w.forEach((g, i) => { g.scale.x = clamp(t - i) + 0.001; }); const L = 0.6 - (n % 3) * 0.12; F2.pn.position.set(0.1 + clamp(t - n) * L, 0.41 - n * 0.13 + Math.sin(c * 14) * 0.012, 0.09); pan(c, d, [0.3, 2.3, -0.2], [0, 2.25, -0.7], [0, 1.15, -4.2]); pin(TT, 0.62, 3.2); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['おかしなことが、ひとつ', 'だれも、気にしない', '24歳の、会社員', '同僚と、おしゃべり', '職場は、銀行', '更衣室の、おしゃべり', 'いつも一緒の、5人', '飲んで、恋して…', '2017年の深夜ドラマ', 'もとは、芸人のブログ', '主人公を、演じるのは…', '実在しない人の、日記'];
const SUBS = [
  [1.0, 4.6, 'ごく普通の、職場に<br>おかしなことが、ひとつある。'],
  [4.6, 9.0, 'でも、まわりの人は<br>だれも、それを気にしない。'],
  [9.2, 13.2, '主人公は、24歳の会社員。<br>ゲームと、食べることが好き。'],
  [13.2, 17.0, '同僚と、しゃべって笑って<br>毎日が、過ぎていく。'],
  [17.2, 21.0, '職場は、町の銀行。<br>制服に着替えて、仕事が始まる。'],
  [21.0, 25.0, '仕事の前には、更衣室で<br>何気ない、おしゃべり。'],
  [25.2, 29.0, 'いつも一緒の、仲良し5人。<br>先輩もいれば、後輩もいる。'],
  [29.0, 33.0, '仕事して、飲んで、恋して<br>ときどき、悪口も言う。'],
  [33.2, 37.4, '2017年の、日本の深夜ドラマ。<br>日常を描く、コメディ。'],
  [37.4, 41.8, 'もとは、芸人が書いたブログ。<br>向田邦子賞も、受賞した。'],
  [42.2, 45.6, '主人公の、女性会社員を<br>演じるのは、バカリズム本人。'],
  [45.6, 49.0, 'タイトルは、実在しない<br>会社員がつづる、毎日の記録。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>架空OL日記。'],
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
    id: 'q310', v2: true, answer: '架空OL日記',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 31010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ごく普通の、職場におかしなことが、ひとつある。': 'ごくふつうの、しょくばに、おかしなことが、ひとつある。', 'でも、まわりの人はだれも、それを気にしない。': 'でも、まわりのひとは、だれも、それをきにしない。', '主人公は、24歳の会社員。ゲームと、食べることが好き。': 'しゅじんこうは、にじゅうよんさいのかいしゃいん。ゲームと、たべることがすき。', '同僚と、しゃべって笑って毎日が、過ぎていく。': 'どうりょうと、しゃべってわらって、まいにちが、すぎていく。', '職場は、町の銀行。制服に着替えて、仕事が始まる。': 'しょくばは、まちのぎんこう。せいふくにきがえて、しごとがはじまる。', '仕事の前には、更衣室で何気ない、おしゃべり。': 'しごとのまえには、こういしつで、なにげない、おしゃべり。', 'いつも一緒の、仲良し5人。先輩もいれば、後輩もいる。': 'いつもいっしょの、なかよしごにん。せんぱいもいれば、こうはいもいる。', '仕事して、飲んで、恋してときどき、悪口も言う。': 'しごとして、のんで、こいして、ときどき、わるぐちもいう。', '2017年の、日本の深夜ドラマ。日常を描く、コメディ。': 'にせんじゅうななねんの、にほんのしんやドラマ。にちじょうをえがく、コメディ。', 'もとは、芸人が書いたブログ。向田邦子賞も、受賞した。': 'もとは、げいにんがかいたブログ。むこうだくにこしょうも、じゅしょうした。', '主人公の、女性会社員を演じるのは、バカリズム本人。': 'しゅじんこうの、じょせいかいしゃいんを、えんじるのは、バカリズムほんにん。', 'タイトルは、実在しない会社員がつづる、毎日の記録。': 'タイトルは、じつざいしない、かいしゃいんがつづる、まいにちのきろく。', 'このドラマ、わかった？': 'このドラマ、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、架空OL日記。': 'こたえは、かくうオーエルにっき。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'このドラマの': 'このドラマの' },
    caption: 'このドラマのタイトル、わかる？\nごく普通の職場に、おかしなことがひとつある。でも、まわりの人はだれもそれを気にしない。主人公は、ゲームと食べることが好きな24歳の会社員。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'Netflix', '日本のドラマ', 'ドラマ好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: '架空OL日記', info: 'Hulu・Netflix｜日本のドラマ・全10話', answerSize: 148 });
