import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #306 ガス人間（ドラマ・日本・2026年7月2日 世界配信・全8話。Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/gasuren-jian（定額：Netflix）と Filmarks の配信欄で2026/12/28確認。
//   Filmarks 3.7・レビュー41,364件 filmarks.com/dramas/17443/23444。点数は目安の3.8に少し届かないが、レビュー数が多い2026年の話題作なので入れる）
// 確かめた事実（2026/12/28）：
//   ・ddnavi.com/article/1423092/a/：生放送中のテレビ番組で怪事件。犯人を名乗る男は体を気体にでき、記者会見や次のターゲットの予告をする。追うのは刑事（小栗旬）と記者（蒼井優）。二人は知り合いで、複雑な過去を匂わせる。刑事はぶっきらぼう、記者は危険にも首を突っ込む
//   ・showcase-tv.com/entertainment/netflix-human-vapor/：7月2日 Netflix 独占配信・全8話。監督 片山慎三、脚本 ヨン・サンホほか。原作は1960年の東宝映画。警察・マスコミ・動画配信者・裏社会・権力者の攻防。背景に隠された極秘プロジェクト
// 構成：1 生放送の事件・記者会見 → 2 刑事・記者 → 3 次の予告・振り回される人々 → 4 二人の過去・隠された計画 → 5 2026年の日本ドラマ・原作1960年・脚本と主演 → 6 決め手：体が変わる・気体・4文字
// 事件の中身（どうなったか）・犯人の正体・結末は言わない。人物名は出さない。犯人の見た目・ポスターの構図・ロゴは使わない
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
const DET = MAN('#5a5e68', { hair: '#1c1a1e', pants: '#2a2c36' }), REP = LADY('#3a8a90', { hair: '#2c2026', pants: '#2c3444', skirt: false });
const det = (x, z, ry) => { const p = pp(DET, x, z, ry, 0.08); suit(p, '#2a3a60'); for (const s of [-1, 1]) { const q = bx(0.12, 0.62, 0.03, '#454852', s * 0.18, 1.16, 0.15, 0, p); } bx(0.54, 0.36, 0.32, '#454852', 0, 0.76, 0, 0, p); return p; };
const rep = (x, z, ry) => { const p = pp(REP, x, z, ry, 0.09); bx(0.2, 0.26, 0.02, '#f4f0ea', 0, 1.33, 0.145, 0, p); const st = bx(0.03, 0.7, 0.02, '#20242c', 0.02, 1.18, 0.158, 0, p); st.rotation.z = 0.5; bx(0.3, 0.26, 0.14, '#8a5a3a', -0.34, 0.76, 0.1, 0, p); return p; };
const tvcam = (x, z, ry, par = G) => { const g = grp(x, 0, z, ry, par); for (let i = 0; i < 3; i++) { const q = cyl(0.03, 0.03, 1.25, '#1a1c22', Math.cos(i * 2.09) * 0.2, 0.6, Math.sin(i * 2.09) * 0.2, g, 8); q.rotation.set(-Math.sin(i * 2.09) * 0.32, 0, Math.cos(i * 2.09) * 0.32); } bx(0.34, 0.36, 0.62, '#2a2d36', 0, 1.36, 0, 0, g); const l = cyl(0.13, 0.15, 0.24, '#15161c', 0, 1.36, -0.42, g); l.rotation.x = Math.PI / 2; bx(0.2, 0.14, 0.04, gl('#80c0f0'), 0.02, 1.4, 0.32, 0, g); sph(0.035, gl('#ff3030'), 0.12, 1.6, 0.2, g); return g; };
const A1 = set(() => { room(8, 9, '#3a4a80', '#2a3050', -6); for (let i = 0; i < 5; i++) bx(0.5, 2.0, 0.05, gl(['#5070d0', '#6a88e8'][i % 2]), -1.3 + i * 0.65, 1.7, -5.85); bx(2.0, 0.75, 0.6, '#e8ecf8', 0, 0.48, -4.5); bx(2.15, 0.08, 0.72, '#5a78d8', 0, 0.88, -4.5); const a = pp(MAN('#48506a'), -0.45, -5.0, 0.15), b = pp(LADY('#e07a68'), 0.45, -5.0, -0.15); suit(a); const cm = tvcam(-0.92, -2.9, -0.35); const sm = smoke(16, '#d8f0e8', 0.55);  const al = lamp('#ff3a30', 0, 8, 0, 2.6, -3); lamp('#fff0dc', 5, 6, 0, 2.2, -2.8); return { a, b, sm, al, cm }; });
const EX = T('！？', '#e24050', '#ffffff', 0.62);
const A2 = set(() => { back('#26305a', '#1c2444'); bx(2.4, 0.9, 0.6, '#f0f2f8', 0, 0.5, -4.3); const p = shade(who(SH, 0, -4.9, 0)); for (let i = 0; i < 7; i++) { const g = grp(-0.6 + i * 0.2, 0.96, -4.2 + (i % 2) * 0.1); cyl(0.012, 0.012, 0.26, '#2a2c34', 0, 0.1, 0, g, 6); sph(0.06, ['#e24050', '#3a78d0', '#e6b450', '#50a070'][i % 4], 0, 0.25, 0, g); } const fl = [[-1.15, 1.75], [1.1, 1.95], [-0.95, 1.1], [1.15, 1.2], [0.75, 2.2]].map(([x, y]) => disc(0.13, gl('#ffffff', 0.95), x, y, -4.6)); const sm = smoke(10, '#a8c0c8', 0.35); const L = lamp('#dfe8ff', 6, 7, 0, 2.2, -2.6); return { p, fl, sm, L }; });
const B1 = set(() => { room(8, 9, '#8a8478', '#5a544c', -5.7); bx(2.5, 1.35, 0.06, '#c8a070', 0, 1.75, -5.55); const pts = [[-0.95, 2.1], [-0.35, 1.5], [0.45, 2.15], [0.95, 1.55], [-0.95, 1.35]]; pts.forEach(([x, y], i) => { bx(0.34, 0.4, 0.02, '#f8f4ea', x, y, -5.5); bx(0.22, 0.2, 0.02, ['#7a8898', '#a88878', '#688878'][i % 3], x, y + 0.05, -5.48); sph(0.035, RED, x, y + 0.2, -5.46); }); for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; const q = bx(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.016, 0.01, gl('#e02030'), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.2, -5.45); q.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); } const p = det(0.1, -3.9, -0.15); return { p }; });
const B2 = set(() => { sky('#f0986a', '#6a5660'); city(-13, [3.0, 4.2, 3.4, 4.8, 3.8, 4.4, 3.0], ['#8a5a6a', '#7a5064', '#9a6470'], '#ffe8a8', 1.0); bx(1.8, 0.03, 12, '#5a4a56', 0, 0.06, -8); const p = rep(-0.1, -3.8, 0.35); const g = grp(-0.0, -0.62, 0.08, 0, p.userData.arms[1]); bx(0.26, 0.18, 0.14, '#22242c', 0, 0, 0.05, 0, g); const l = cyl(0.07, 0.07, 0.12, '#4a5060', 0, 0, 0.16, g); l.rotation.x = Math.PI / 2; const cn = [-1, 1].map(s => { const q = grp(s * 1.0, 0, -5.0); cone(0.2, 0.6, '#f07030', 0, 0.3, 0, 16, q); cyl(0.12, 0.15, 0.1, '#ffffff', 0, 0.3, 0, q); return q; }); const tp = bx(2.0, 0.09, 0.02, gl('#ffe030'), 0, 0.66, -5.0); return { p }; });
const C1 = set(() => { sky('#182040', '#20263c'); city(-13, [3.4, 4.8, 4.0, 5.4, 4.4, 5.0, 3.6], ['#2c365c', '#263052', '#343f68'], '#ffd890', 1.0); bx(3.0, 1.75, 0.2, '#14161e', 0, 2.25, -7); bx(2.8, 1.55, 0.03, gl('#b83848'), 0, 2.25, -6.88); const s = grp(0, 1.55, -6.84); sph(0.33, gl('#3a0c18'), 0, 0.82, 0, s).scale.z = 0.1; bx(1.05, 0.46, 0.02, gl('#3a0c18'), 0, 0.2, 0, 0, s); const pe = [[-1.1, -4.9], [-0.55, -5.4], [0.0, -4.9], [0.6, -5.4], [1.15, -4.9]].map(([x, z], i) => who(i % 2 ? LADY(['#d07a68', '#c8a050'][i >> 1]) : MAN(['#5a88b0', '#70906a', '#8a70a8'][i >> 1]), x, z, Math.PI)); lamp('#ff8090', 6, 8, 0, 2.4, -5); return { pe }; });
const QN = T('？', 'rgba(0,0,0,0)', '#ffffff', 0.9, 150);
const C2 = set(() => { bx(4.4, 9, 0.2, '#3a5a90', -3.1, 3, -7); bx(1.85, 9, 0.2, '#a86a40', 0, 3, -7); bx(4.4, 9, 0.2, '#7a4a88', 3.1, 3, -7); bx(80, 0.05, 30, '#3c3848', 0, 0.02, -10); const a = pp(MAN('#2c4478', { pants: '#22305a' }), -0.9, -4.3, 0.3); cyl(0.24, 0.23, 0.12, '#22305a', 0, 0.56, 0, a.userData.head); bx(0.3, 0.03, 0.16, '#141c38', 0, 0.5, 0.24, 0, a.userData.head); sph(0.03, GOLD, 0, 0.57, 0.23, a.userData.head); const b = pp(MAN('#b88850'), 0, -4.6, 0); const mc = grp(0, -0.64, 0.02, 0, b.userData.arms[1]); cyl(0.03, 0.03, 0.2, '#22242c', 0, -0.06, 0, mc, 10); sph(0.07, '#50545e', 0, -0.2, 0, mc); const e = pp(LADY('#f0c050', { hair: '#b06a80' }), 0.9, -4.3, -0.3, 0.14); const ph = grp(0, -0.66, 0.02, 0, e.userData.arms[0]); bx(0.17, 0.05, 0.32, '#1c1e26', 0, -0.02, 0, 0, ph); const hs = Array.from({ length: 6 }, () => heart(0.08, '#ff6080', 0, 0, 0)); return { a, b, e, hs }; });
const D1 = set(() => { bx(7, 9, 0.2, '#486078', -3.5, 3, -7); bx(7, 9, 0.2, '#806070', 3.5, 3, -7); bx(20, 0.05, 30, '#38485a', -10, 0.02, -10); bx(20, 0.05, 30, '#5a4450', 10, 0.02, -10); const a = det(-0.58, -4.1, -0.5), b = rep(0.58, -4.1, 0.5); const ph = [-1, 1].map(s => { const g = grp(0, 2.02, -4.9); const o = grp(s * 0.21, 0, 0, 0, g); bx(0.42, 0.56, 0.03, '#f8f2e4', 0, 0, 0, 0, o); bx(0.35, 0.38, 0.02, '#d8b890', 0, 0.05, 0.02, 0, o); sph(0.075, s < 0 ? '#5a4030' : '#3a2620', 0, 0.12, 0.03, o); bx(0.18, 0.14, 0.02, s < 0 ? '#6a7a90' : '#50989a', 0, -0.05, 0.035, 0, o); return g; }); return { a, b, ph }; });
const D2 = set(() => { room(8, 9, '#3c4844', '#2a322e', -5.6); for (let k = 0; k < 3; k++) { const x = -0.95 + k * 0.95; bx(0.8, 2.3, 0.6, '#6a7a74', x, 1.15, -5.1); for (let r = 0; r < 4; r++) { bx(0.7, 0.48, 0.03, '#80928a', x, 0.35 + r * 0.55, -4.79); bx(0.2, 0.05, 0.04, '#2c3432', x, 0.42 + r * 0.55, -4.76); } } const dr = grp(0, 1.45, -4.6); bx(0.7, 0.48, 0.4, '#80928a', 0, 0, 0, 0, dr); bx(0.2, 0.05, 0.04, '#2c3432', 0, 0.07, 0.21, 0, dr); const fo = grp(0, 1.75, -4.15); bx(0.75, 0.52, 0.05, '#d8b060', 0, 0, 0, 0, fo); bx(0.28, 0.1, 0.05, '#d8b060', -0.2, 0.3, 0, 0, fo); const sm = smoke(10, '#b8d8c8', 0.3); const L = lamp('#d8ffe8', 8, 6, 0, 2.6, -2.6); return { dr, fo, sm, L }; });
const HI = T('極秘', '#d02838', '#ffffff', 0.55);
const Y = T('2026', GOLD, INK, 0.95, 110), Y2 = T('原作 1960年', '#ffffff', INK, 0.5);
const E1 = set(() => { back('#48305a', '#5a3c70'); const g = grp(-0.5, 1.15, -4.0); bx(0.62, 0.62, 0.36, '#3a3c48', 0, 0, 0, 0, g); const r = [reel(-0.36, 0.52, 0, 0.32, '#2c2038'), reel(0.32, 0.52, 0, 0.32, '#2c2038')]; r.forEach(q => g.add(q)); const l = cyl(0.11, 0.13, 0.26, '#c0c4d0', 0.42, 0.05, 0.05, g); l.rotation.z = Math.PI / 2; const be = cone(0.6, 1.4, gl('#fff0b0', 0.28), 1.22, 0.05, 0.05, 28, g); be.rotation.z = Math.PI / 2; bx(0.9, 0.1, 0.6, '#6a4a3a', 0, -0.36, 0, 0, g); for (const s of [-1, 1]) bx(0.08, 0.8, 0.08, '#4a3428', s * 0.36, -0.75, 0, 0, g); return { r, be }; });
const E2 = set(() => { back('#2a5a78', '#386c8c'); const sl = slate(0.55, 1.72, -4.2, -0.15); bx(2.5, 0.1, 0.9, '#6a4a38', 0, 0.86, -3.9); const s = grp(-0.55, 0.95, -3.85); for (let i = 0; i < 5; i++) bx(0.68, 0.05, 0.5, i % 2 ? '#f8f4e8' : '#e4dcc8', (i % 3 - 1) * 0.02, i * 0.055, 0, (i % 3 - 1) * 0.06, s); const pg = paper(-0.55, 1.68, -4.3, 0.62, 0.8, 6); const pen = grp(-0.2, 1.4, -4.1); bx(0.05, 0.42, 0.05, RED, 0, 0.2, 0, 0, pen); cone(0.03, 0.08, '#e8c890', 0, -0.05, 0, 8, pen).rotation.x = Math.PI; pen.rotation.z = -0.5; const sp = [-1, 1].map(k => { const q = grp(k * 0.35 + 0.5, 0.92, -3.7); return q; }); const st = [0, 1].map(i => { const q = grp(0.32 + i * 0.5, 1.12, -3.8); for (let k = 0; k < 5; k++) { const c = cone(0.07, 0.17, GOLD, Math.sin(k * 1.257) * 0.08, Math.cos(k * 1.257) * 0.08, 0, 4, q); c.rotation.z = -k * 1.257; } sph(0.08, GOLD, 0, 0, 0, q); return q; }); return { sl, pg, pen, st }; });
const F1 = set(() => { room(8, 9, '#4a5a6a', '#343e4a', -5.4); bx(1.3, 2.4, 0.12, '#2a323c', 0, 1.2, -5.28); bx(1.1, 2.2, 0.1, '#8a5a40', 0, 1.18, -5.2); bx(0.8, 0.75, 0.04, '#7a4c34', 0, 1.7, -5.13); bx(0.8, 0.75, 0.04, '#7a4c34', 0, 0.75, -5.13); sph(0.06, GOLD, 0.42, 1.15, -5.08); bx(0.2, 0.16, 0.05, '#c8ccd4', 0.42, 1.36, -5.12); bx(1.1, 0.1, 0.04, gl('#c0ffe8'), 0, 0.09, -5.12); const sm = smoke(34, '#c8f0e0', 0.5); const lk = grp(-0.85, 1.4, -4.9); lamp('#b0ffe0', 5, 5, 0, 0.8, -3.6); return { sm }; });
const F2 = set(() => { sky('#1c2c48', '#22304a'); city(-13, [3.0, 4.2, 3.4, 4.8, 3.8, 4.4, 3.0], ['#2c4064', '#263858', '#345072'], '#ffe0a0', 1.0); disc(0.8, gl('#f8f0c8'), 0.9, 3.0, -12.4); const B = []; const put = (n, f) => { for (let i = 0; i < n; i++) { const [x, y, r] = f(i / (n - 1)); const m = sph(r, gl('#d8fff4', 0.2), x, y, -4.0); m.userData.h = [x, y]; B.push(m); } }; put(5, u => [Math.cos(u * 6.28) * 0.08, 1.8 + Math.sin(u * 6.28) * 0.08, 0.15]); put(12, u => [(u * 5 % 1 - 0.5) * 0.36, 0.95 + u * 0.6, 0.17]); for (const s of [-1, 1]) { put(8, u => [s * (0.3 + u * 0.28), 1.45 - u * 0.5, 0.1]); put(7, u => [s * (0.12 + u * 0.05), 0.85 - u * 0.6, 0.13]); } lamp('#b0ffe8', 5, 6, 0, 1.6, -2.6); const gp = makePerson(MAN('#ffffff')); gp.position.set(0, 0, -4.2); G.add(gp); shade(gp); gp.traverse(m => { if (m.isMesh) { m.material = gl('#a8ecd8', 0.42); m.castShadow = false; } }); return { B, gp }; });
const TT = mark('○○人間', PAPER, { w: 640, h: 170, size: 110, color: INK, sx: 1.5 });
const VIEWS = [
  (c, d) => { open(A1, -4); air('#3a4a80', 1.1, 0.95); A1.sm.forEach((m, i) => { const u = (c * 0.35 + 0.45 + i / 16) % 1; m.position.set(Math.sin(i * 2.4) * (0.2 + u * 0.8), 0.95 + u * 1.5, -5.3 + (i % 3) * 0.2); m.scale.setScalar(0.5 + u * 1.5); m.material.opacity = 0.55 * (1 - u); }); A1.al.intensity = 7 * Math.max(0, Math.sin(c * 6)); arms(A1.a, -2.3 + Math.sin(c * 9) * 0.15, -1.6); arms(A1.b, -1.7, -2.4 - Math.sin(c * 9) * 0.15); nod(A1.a, -0.05, 0.45); nod(A1.b, -0.05, -0.45); P0(c, d, 0, 1.4, -4); at(EX, 0, 2.12, -4.4, c < 0.01 ? 0 : (c - 2.2) / 0.2); },
  (c, d) => { open(A2, -4); air('#26305a', 1.15, 0.85); nod(A2.p, 0, Math.sin(c * 1.2) * 0.25); arms(A2.p, -0.9, -0.9 - Math.max(0, Math.sin(c * 1.6)) * 0.7); A2.fl.forEach((m, i) => { const u = (c * 1.1 + i * 0.37) % 1; m.visible = u < 0.16; m.scale.setScalar(1 + u * 3); }); A2.sm.forEach((m, i) => { const u = (c * 0.25 + i / 10) % 1; m.position.set(Math.sin(i * 2.4 + c) * 0.55, 1.1 + u * 1.1, -5.4); m.scale.setScalar(0.7 + u * 1.6); m.material.opacity = 0.35 * Math.sin(u * Math.PI); }); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(B1, -4); air('#8a8478', 1.05, 0.95); arms(B1.p, -0.15, -1.9 + Math.sin(c * 2) * 0.08); nod(B1.p, 0.08, Math.sin(c * 1.1) * 0.35); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(B2, -4); air('#f0986a', 1.1, 1.05); poseWalk(B2.p, c * 9, 1.25); B2.p.userData.arms[1].rotation.x = -1.3; B2.p.rotation.x = 0.08; nod(B2.p, -0.02, Math.sin(c * 1.8) * 0.15); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(C1, -5); air('#182040', 1.2, 0.95); C1.pe.forEach((p, i) => { nod(p, -0.2, Math.sin(c * 1.6 + i * 1.7) * 0.4); arms(p, i % 2 ? -2.0 + Math.sin(c * 5 + i) * 0.15 : -0.2, -0.2); }); pan(c, d, [0.35, 1.9, 1.0], [0, 1.85, 0.4], [0, 1.6, -5]); at(QN, 0, 2.3, -6.3, (c - 0.6) / 0.25); },
  (c, d) => { open(C2, -4); air('#6a5a78', 1.15, 1.05); arms(C2.a, -0.2, -1.6 + Math.sin(c * 4) * 0.12); arms(C2.b, -0.25, -2.2); C2.b.userData.arms[1].rotation.z = -0.35; arms(C2.e, -1.7 + Math.sin(c * 2.2) * 0.08, -2.3 + Math.sin(c * 6) * 0.2); [C2.a, C2.b, C2.e].forEach((p, i) => nod(p, 0, Math.sin(c * 1.5 + i * 2) * 0.22)); rise(C2.hs, c, 0.95, 1.7, -4.4, 0.6, 0.7, 1.1); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(D1, -4); air('#607080', 1.1, 0.95); nod(D1.a, 0.12, Math.sin(c * 0.9) * 0.15 + clamp((c - 2) / 0.8) * 0.4); nod(D1.b, 0.12, -Math.sin(c * 0.9) * 0.15 - clamp((c - 2.4) / 0.8) * 0.4); const k = ease(clamp((c - 0.7) / 0.8)); D1.ph.forEach((g, i) => { const s = i ? 1 : -1; g.position.x = s * k * 0.09; g.rotation.z = -s * k * 0.12; }); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(D2, -4); air('#3c4844', 1.05, 0.7); const k = ease(clamp(c / 0.9)); D2.dr.position.z = -4.95 + k * 0.45; D2.fo.position.y = 1.5 + k * 0.4 + Math.sin(c * 2) * 0.03; D2.fo.rotation.y = Math.sin(c * 1.3) * 0.2; D2.L.intensity = 8 * (Math.sin(c * 13) > -0.85 ? 1 : 0.35); D2.sm.forEach((m, i) => { const u = (c * 0.25 + i / 10) % 1; m.position.set(-1.2 + i * 0.27, 0.2 + u * 0.7, -4.2); m.scale.setScalar(0.8 + u * 1.5); m.material.opacity = 0.3 * Math.sin(u * Math.PI); }); P0(c, d, 0, 1.5, -4); at(HI, 0, 1.5 + k * 0.4, -3.95, (c - 1.1) / 0.2); },
  (c, d) => { open(E1); air('#48305a', 1.15, 1.05); E1.r.forEach(g => { g.rotation.z = -c * 2.2; }); E1.be.material.opacity = 0.24 + Math.sin(c * 11) * 0.05; P0(c, d, 0, 1.4); at(Y, 0, 2.18, -3.4, (c - 0.6) / 0.3); at(Y2, 0.68, 1.74, -3.2, (c - 2.2) / 0.25); },
  (c, d) => { open(E2); air('#2a5a78', 1.15, 1.05); E2.sl.userData.clap(c); E2.pg.userData.l.forEach((m, i) => { m.scale.x = clamp(c * 1.6 - i * 0.7) + 0.001; }); E2.pen.position.set(-0.5 + ((c * 1.6) % 1) * 0.3, 1.95 - Math.min(5, Math.floor(c * 1.6 / 0.7)) * 0.09 - 0.1, -4.12); E2.st.forEach((q, i) => { q.rotation.y = c * 1.6 + i; }); P0(c, d, 0, 1.4); },
  (c, d) => { open(F1, -4); air('#4a5a6a', 1.1, 0.85); F1.sm.forEach((m, i) => { const u = (c * 0.28 + 0.3 + i / 34) % 1, k = u < 0.4 ? u / 0.4 : 1, v = Math.max(0, (u - 0.4) / 0.6); m.position.set(Math.sin(i * 2.4) * (0.45 - v * 0.15) + Math.sin(c * 2 + i) * 0.04, 0.12 + v * 1.8, -5.0 + k * 0.7); m.scale.set(0.8 + v * 0.6, 0.25 + v * 1.1, 0.8); m.material.opacity = 0.5 * Math.sin(Math.min(1, u * 1.05) * Math.PI) + 0.05; }); P0(c, d, 0, 1.3, -4); },
  (c, d) => { open(F2, -4); air('#1c2c48', 1.15, 0.85); F2.B.forEach((m, i) => { const [x, y] = m.userData.h; const w = 0.5 + 0.5 * Math.sin(c * 1.5 + i); m.position.x = x + Math.sin(c * 1.8 + i * 1.7) * 0.05; m.position.y = y + Math.cos(c * 1.5 + i * 2.1) * 0.05; m.scale.setScalar(0.9 + w * 0.35); }); arms(F2.gp, -0.3, -0.3); nod(F2.gp, 0, Math.sin(c * 1.2) * 0.3); P0(c, d, 0, 1.4, -4); pin(TT, 0.68, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['生放送で、起きた事件', '犯人が、記者会見', '追いかける、刑事', '飛び込む、記者', '次は、だれだ？', '振り回される、人たち', 'ふたりの、過去', '隠された、ある計画', '2026年の日本ドラマ', '脚本と、主演は…', '犯人の、特別な力', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '生放送中の、テレビ番組。<br>前代未聞の事件が、起きる。'],
  [4.6, 9.0, '犯人を名乗る男は<br>なんと、記者会見を開く。'],
  [9.2, 13.2, '事件を追うのは<br>ぶっきらぼうな、刑事。'],
  [13.2, 17.0, 'もうひとりは、記者。<br>危険にも、まっすぐ飛び込む。'],
  [17.2, 21.0, '犯人は、次の標的を予告する。<br>街じゅうが、ざわつく。'],
  [21.0, 25.0, '警察、マスコミ、動画配信者。<br>みんなが、事件を追いかける。'],
  [25.2, 29.0, '刑事と記者は、知り合い。<br>ふたりには、過去がある。'],
  [29.0, 33.0, 'そして、事件の裏には<br>隠された、ある計画があった。'],
  [33.2, 37.4, '2026年の、日本のドラマ。<br>原作は、昔の特撮映画。'],
  [37.4, 41.8, '主演は、小栗旬と、蒼井優。<br>脚本は、韓国のヨン・サンホ。'],
  [42.2, 45.6, '犯人は、自分の体を変えて<br>どんな壁も、すり抜ける。'],
  [45.6, 49.0, 'その体は、気体に変わる。<br>タイトルは、たった4文字。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ガス人間。'],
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
    id: 'q306', v2: true, answer: 'ガス人間',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'mystery', seed: 30610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '生放送中の、テレビ番組。前代未聞の事件が、起きる。': 'なまほうそうちゅうの、テレビばんぐみ。ぜんだいみもんのじけんが、おきる。', '犯人を名乗る男はなんと、記者会見を開く。': 'はんにんをなのるおとこは、なんと、きしゃかいけんをひらく。', '事件を追うのはぶっきらぼうな、刑事。': 'じけんをおうのは、ぶっきらぼうな、けいじ。', 'もうひとりは、記者。危険にも、まっすぐ飛び込む。': 'もうひとりは、きしゃ。きけんにも、まっすぐとびこむ。', '犯人は、次の標的を予告する。街じゅうが、ざわつく。': 'はんにんは、つぎのひょうてきをよこくする。まちじゅうが、ざわつく。', '警察、マスコミ、動画配信者。みんなが、事件を追いかける。': 'けいさつ、マスコミ、どうがはいしんしゃ。みんなが、じけんをおいかける。', '刑事と記者は、知り合い。ふたりには、過去がある。': 'けいじときしゃは、しりあい。ふたりには、かこがある。', 'そして、事件の裏には隠された、ある計画があった。': 'そして、じけんのうらには、かくされた、あるけいかくがあった。', '2026年の、日本のドラマ。原作は、昔の特撮映画。': 'にせんにじゅうろくねんの、にほんのドラマ。げんさくは、むかしのとくさつえいが。', '主演は、小栗旬と、蒼井優。脚本は、韓国のヨン・サンホ。': 'しゅえんは、おぐりしゅんと、あおいゆう。きゃくほんは、かんこくのヨン・サンホ。', '犯人は、自分の体を変えてどんな壁も、すり抜ける。': 'はんにんは、じぶんのからだをかえて、どんなかべも、すりぬける。', 'その体は、気体に変わる。タイトルは、たった4文字。': 'そのからだは、きたいにかわる。タイトルは、たったよんもじ。', 'このドラマ、わかった？': 'このドラマ、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、ガス人間。': 'こたえは、ガスにんげん。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'このドラマのタイトル、わかる？\n生放送中のテレビ番組で、前代未聞の事件が起きる。犯人を名乗る男は、なんと記者会見を開く。追いかけるのは、ぶっきらぼうな刑事と、危険にもまっすぐ飛び込む記者。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', '日本ドラマ', 'サスペンスドラマ', 'ドラマ好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'ガス人間', info: 'Netflix｜日本のドラマ・全8話', answerSize: 150 });
