import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #315 シン・エヴァンゲリオン劇場版（アニメ映画・日本・2021年3月8日公開・155分。Prime Video・Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/shinevuangerionju-chang-ban（定額：Amazon Prime Video・Netflix）と Filmarks の配信欄（Netflix）で2026/12/30確認。
//   Filmarks 4.2・レビュー132,370件 filmarks.com/movies/63130）。Netflix の日本の映画トップ10（12/21〜27）で6位。TV版は q175 で出している（別の作品として）
// 確かめた事実（2026/12/30）：
//   ・eiga.com/movie/57683/：1995〜96年に放送されて社会現象を巻き起こしたテレビアニメを再構築した4部作の完結編。赤く染まった旧市街に選抜隊が降下し、復元作業の時間はわずか720秒。
//     敵が大群で接近し、味方の機体が迎え撃つ。一方、少年と二人の少女は大地をさまよい歩いていた。主題歌 宇多田ヒカル
//   ・ja.wikipedia.org：2021年3月8日公開。興行収入102.8億円
// 構成：1 赤い街・720秒・街を戻す → 2 さまよう少年・二人の少女 → 3 赤い世界・敵の大群 → 4 巨大な兵器・少年の答え → 5 2021年・100億円・4部作の完結編・主題歌 → 6 決め手：社会現象のアニメ・シンで始まる題名
// 結末は言わない。人物名・機体の名前・都市の名前は出さない。兵器・敵・人物は汎用の形（作品のデザイン・色の組み合わせ・有名な場面・ロゴには似せない）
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
const star = (c, x, y, z, par = G, r = 0.12) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * 0.44 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } return add(new THREE.Mesh(new THREE.ShapeGeometry(s), gl(c)), x, y, z, 0, par); };
const arrow = (c, x, y, z, dir, par = G) => { const g = grp(x, y, z, 0, par); bx(0.5, 0.1, 0.03, gl(c), 0, 0, 0, 0, g); const h = cone(0.14, 0.22, gl(c), dir * 0.34, 0, 0, 4, g); h.rotation.z = -dir * Math.PI / 2; return g; };
const bag = (c, x, y, z, par = G) => { const g = grp(x, y, z, 0, par); bx(0.52, 0.36, 0.24, c, 0, 0.18, 0, 0, g); const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 20, Math.PI), M('#3a2c24')), 0, 0.36, 0, 0, g); bx(0.1, 0.06, 0.02, GOLD, 0, 0.26, 0.13, 0, g); return g; };
const mask = (c, x, y, z, smile, par = G) => { const g = grp(x, y, z, 0, par); const f = sph(0.32, c, 0, 0, 0, g); f.scale.set(0.88, 1.08, 0.3); for (const s of [-1, 1]) { const e = sph(0.06, '#14161c', s * 0.12, 0.08, 0.085, g); e.scale.set(1.1, 0.6, 0.3); const b = bx(0.13, 0.025, 0.02, '#14161c', s * 0.12, 0.19, 0.08, 0, g); b.rotation.z = smile ? -s * 0.2 : s * 0.35; } const m = add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.024, 8, 24, Math.PI), M('#14161c')), 0, smile ? -0.07 : -0.2, 0.09, 0, g); m.rotation.z = smile ? Math.PI : 0; return g; };
const V = (o, bg, h, k, fn, ty = 1.4) => (c, d) => { open(o, -4); air(bg, h, k); const f = fn(c); P0(c, d, 0, ty, -4); if (f) f(); }; // 1場面の共通の形（カメラのあとに出す札は fn の返り値で）
const BOY = MAN('#8a94a8', { hair: '#5a4030', pants: '#3a4252' });
const crew = (x, z, ry, par) => { const p = who({ skin: '#e8c8a8', hair: '#c4c8d0', shirt: '#c4c8d0', pants: '#a8aebc' }, x, z, ry); bx(0.5, 0.24, 0.5, '#c4c8d0', 0, 0.48, 0, 0, p.userData.head); bx(0.44, 0.15, 0.05, '#2c3a50', 0, 0.275, 0.21, 0, p.userData.head); bx(0.54, 0.09, 0.32, '#f08030', 0, 1.3, 0, 0, p); return p; };
const RC = ['#a01c24', '#b8262c', '#8a141e'];
const house = (x, z, w, h, c, r = 0.7) => { bx(w, h, 1.2, c, x, h / 2, z); const q = cone(w * 0.74, r, '#7a1018', x, h + r / 2, z, 4); q.rotation.y = Math.PI / 4; const l = []; for (let i = 0; i < Math.floor(h / 0.6); i++) for (const k of [-0.25, 0.25]) l.push(bx(0.16, 0.26, 0.03, gl('#5c0c14'), x + k * w, 0.45 + i * 0.6, z + 0.62)); return l; };
const redTown = () => { bx(30, 18, 0.2, gl('#e8685c'), 0, 5, -24); bx(80, 0.05, 50, '#a8242c', 0, 0.02, -20); return [[-2.0, -8.4, 1.1, 2.6], [-0.85, -9.4, 1.0, 3.2], [0.35, -9.2, 1.1, 2.7], [1.5, -8.6, 1.1, 3.1]].map(([x, z, w, h], i) => house(x, z, w, h, RC[i % 3])).flat(); };
const TM = mark('720', '#14161c', { w: 360, h: 150, size: 116, color: '#ffd850', sx: 1.05 });
const A1 = set(() => { redTown(); const ps = [-0.86, 0.86].map((x, i) => { const p = crew(x, -4.4, -x * 0.25); p.scale.setScalar(0.8); const rp = cyl(0.014, 0.014, 5, '#2a1a1e', x, 4.2, -4.4, G, 6); return p; }); const d = dots(16, ['#ffb0a0', '#ffe0d0'], 0.025); lamp('#ffd8c8', 5, 7, 0, 2.4, -2.6); return { ps, d }; });
const A2 = set(() => { const w = redTown(); const cs = grp(0, 0, -4.2); bx(1.5, 0.8, 0.55, '#c8d0dc', 0, 0.4, 0, 0, cs); bx(1.5, 0.08, 0.7, '#8a94a8', 0, 0.84, 0, 0, cs); const mt = [-0.42, 0.42].map(x => { const g = grp(x, 1.16, 0, 0, cs); bx(0.66, 0.48, 0.05, '#2c3444', 0, 0, 0, 0, g); bx(0.58, 0.4, 0.01, gl('#103a50'), 0, 0, 0.03, 0, g); return [0, 1, 2, 3, 4].map(i => bx(0.07, 1, 0.01, gl('#60f0d0'), -0.2 + i * 0.1, 0, 0.045, 0, g)); }).flat(); const ps = [-1.0, 1.0].map(x => crew(x, -4.9, -x * 0.4)); const rs = [0, 1, 2].map(() => { const r = ring(1, 0.03, gl('#80f8ff', 0.8), 0, 0.1, -7.2); r.rotation.x = Math.PI / 2; return r; }); const bm = cyl(0.16, 0.16, 6, gl('#b0ffff', 0.6), 0, 3, -7.4); lamp('#c0f8ff', 5, 6, 0, 2.2, -3.0); return { mt, ps, rs, bm, w }; });
const waste = () => { sky('#f0b078', '#a87858'); disc(1.2, gl('#ffe0a8'), 0.7, 2.1, -20); for (const [x, h, r] of [[-3.4, 2.6, 0.2], [-1.6, 1.4, -0.25], [2.2, 1.9, 0.18], [3.8, 2.8, -0.12]]) bx(1.1, h, 0.8, '#8a6050', x, h * 0.4, -13).rotation.z = r; for (let i = 0; i < 12; i++) bx(0.18 + (i % 3) * 0.1, 0.14, 0.2, '#80584a', -2.2 + (i * 0.618 % 1) * 4.4, 0.08, -4.8 - (i % 4) * 0.7, i); };
const B1 = set(() => { waste(); const p = pp(BOY, 0, -4.1, 0.15, 0.08); const d = dots(14, ['#ffe8c8', '#e0b088'], 0.022); lamp('#fff0d8', 4, 6, 0, 2.2, -2.8); return { p, d }; });
const B2 = set(() => { waste(); const p = pp(BOY, 0, -4.7, 0, 0.08), a = pp(LADY('#c8a048', { hair: '#6a4430', pants: '#4a5468' }), -0.8, -4.0, 0.1, 0.1), b = pp(LADY('#5a7898', { hair: '#2c2830', pants: '#3a4252' }), 0.8, -4.2, -0.1, 0.07); [a, b].forEach(q => q.scale.setScalar(0.94)); lamp('#fff0d8', 4, 6, 0, 2.2, -2.8); return { ps: [a, p, b] }; });
const C1 = set(() => { bx(30, 18, 0.2, gl('#f09080'), 0, 5, -24); bx(80, 0.05, 50, '#b02c34', 0, 0.02, -20); for (let i = 0; i < 6; i++) bx(0.1, 0.02, 0.7, '#d85050', 0, 0.06, -4 - i * 1.4); { const g = grp(-0.7, 0, -4.7, 0.5); bx(1.0, 0.36, 1.9, '#d84850', 0, 0.62, 0, 0, g); bx(0.86, 0.4, 0.95, '#c03840', 0, 1.0, -0.15, 0, g); bx(0.74, 0.26, 0.02, gl('#7a121c'), 0, 1.0, 0.34, 0, g); for (const s of [-1, 1]) { bx(0.2, 0.1, 0.02, gl('#ff9088'), s * 0.34, 0.66, 0.96, 0, g); for (const k of [-0.6, 0.6]) { const w = cyl(0.26, 0.26, 0.14, '#7a121c', s * 0.48, 0.28, k, g); w.rotation.z = Math.PI / 2; } } } const sg = grp(0.95, 0, -5.0); cyl(0.045, 0.045, 2.2, '#9a1e28', 0, 1.1, 0, sg); bx(0.3, 0.78, 0.2, '#a8242e', 0, 1.95, 0, 0, sg); for (let i = 0; i < 3; i++) { const q = cyl(0.09, 0.09, 0.04, '#7a121c', 0, 2.2 - i * 0.25, 0.11, sg); q.rotation.x = Math.PI / 2; } for (const [x, z, s] of [[-1.5, -7.6, 1.1], [0.2, -8.6, 1.3], [1.7, -8, 1.1]]) { cyl(0.1, 0.13, 1.3 * s, '#8a1a22', x, 0.65 * s, z); sph(0.62 * s, '#c8343c', x, 1.75 * s, z); sph(0.42 * s, '#b82a34', x + 0.4 * s, 1.45 * s, z + 0.1); } const d = dots(16, ['#ffd0c0', '#ff8078'], 0.03); lamp('#ffe0d0', 5, 7, 0, 2.4, -2.8); return { d }; });
const C2 = set(() => { bx(30, 18, 0.2, gl('#5c2434'), 0, 5, -24); bx(80, 0.05, 50, '#4a1c2a', 0, 0.02, -20); disc(3.4, gl('#90344a'), 0, 1.8, -22); const e = Array.from({ length: 26 }, (_, i) => { const g = grp(); const b = cone(0.2, 0.6, '#1c1622', 0, 0, 0, 5, g); b.rotation.x = Math.PI / 2; const w = [-1, 1].map(s => { const q = grp(s * 0.1, 0, 0, 0, g); bx(0.62, 0.03, 0.26, '#2c2034', s * 0.32, 0, -0.06, 0, q); return q; }); disc(0.06, gl('#ffd040'), 0, 0.02, 0.31, g); g.userData.w = w; return g; }); const p = [-0.7, 0, 0.7].map(x => crew(x, -3.6, Math.PI)); p.forEach(q => q.scale.setScalar(0.62)); lamp('#ffb0a0', 4, 7, 0, 2.2, -2.6); return { e, p }; });
const D1 = set(() => { bx(30, 18, 0.2, gl('#304058'), 0, 5, -24); bx(80, 0.05, 50, '#3a4a60', 0, 0.02, -20); for (const s of [-1, 1]) { for (let j = 0; j < 5; j++) bx(1.4, 0.08, 0.5, '#5a6a84', s * 2.0, 0.5 + j * 0.75, -7.2); bx(0.1, 4.2, 0.1, '#5a6a84', s * 1.4, 2.1, -7.0); } const r = grp(0, 0, -7.0); const K = '#c8ccd4', B = '#4878b8', D = '#38404e'; for (const s of [-1, 1]) { bx(0.42, 1.1, 0.46, K, s * 0.32, 0.62, 0, 0, r); bx(0.5, 0.2, 0.7, D, s * 0.32, 0.1, 0.1, 0, r); } bx(0.95, 0.24, 0.5, D, 0, 1.24, 0, 0, r); bx(1.3, 0.85, 0.7, B, 0, 1.75, 0, 0, r); bx(0.5, 0.34, 0.08, gl('#ffe070'), 0, 1.82, 0.37, 0, r); const am = [-1, 1].map(s => { const a = grp(s * 0.9, 2.05, 0, 0, r); bx(0.46, 0.42, 0.56, K, 0, 0, 0, 0, a); bx(0.3, 0.95, 0.34, B, 0, -0.62, 0, 0, a); bx(0.36, 0.26, 0.4, D, 0, -1.2, 0, 0, a); return a; }); const h = grp(0, 2.36, 0, 0, r); bx(0.5, 0.4, 0.5, K, 0, 0.1, 0, 0, h); const ey = bx(0.38, 0.09, 0.02, gl('#70ffb0'), 0, 0.12, 0.26, 0, h); r.scale.setScalar(1.12); const p = crew(-0.55, -4.0, Math.PI - 0.4); p.scale.setScalar(0.55); lamp('#e0f0ff', 7, 8, 0.4, 2.8, -4.4); return { r, am, h, ey }; });
const QM = [T('戦う？', '#e24050', '#ffffff', 0.55), T('逃げる？', '#3870b8', '#ffffff', 0.55)];
const D2 = set(() => { back('#5a6080', '#4c5270'); const wn = grp(0, 1.75, -6.6); bx(2.5, 1.5, 0.04, gl('#f0a880'), 0, 0, 0, 0, wn); disc(0.36, gl('#ffe8b0'), 0, -0.2, 0.03, wn); for (const x of [-1.25, 0, 1.25]) bx(0.07, 1.6, 0.08, '#383e54', x, 0, 0.04, 0, wn); for (const y of [-0.78, 0.78]) bx(2.6, 0.07, 0.08, '#383e54', 0, y, 0.04, 0, wn); bx(1.7, 0.14, 0.5, '#8a7058', 0, 0.44, -4.4); for (const s of [-1, 1]) bx(0.1, 0.4, 0.4, '#5a4838', s * 0.7, 0.2, -4.4); const p = sit(pp(BOY, 0, -4.35, 0, 0.07), -0.33); lamp('#ffe8d0', 4, 6, 0, 2.2, -2.9); return { p }; });
const Y = T('2021', GOLD, INK, 0.95, 110), OK = T('100億円', '#ffffff', '#b03040', 0.8, 92);
const E1 = set(() => { back('#2c4478', '#38508a'); bx(2.4, 0.5, 0.9, '#e8dcc8', 0, 0.45, -4.3); const cs = [-0.75, -0.25, 0.25, 0.75].map((x, k) => Array.from({ length: 4 + k * 2 }, (_, i) => cyl(0.2, 0.2, 0.065, i % 2 ? '#e6b450' : '#ffd878', x, 0.74 + i * 0.072, -4.2, G, 26))); const p = confetti(18, ['#ffd060', '#ffffff', '#80d0f0']); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { cs, p }; });
const NB = [1, 2, 3, 4].map(n => T(String(n), n === 4 ? GOLD : '#ffffff', INK, 0.5, 110));
const E2 = set(() => { back('#3c3468', '#483e78'); const rl = [-0.93, -0.36, 0.21].map(x => reel(x, 1.1, -4.4, 0.25, '#3c3468')); const l = reel(0.88, 1.3, -4.2, 0.38, '#3c3468'); l.children[0].material = mat('#ffcc58'); const n = [note('#ffe080', 0, 0, 0), note('#ffffff', 0, 0, 0), note('#ffb0c8', 0, 0, 0)]; lamp('#fff0e0', 5, 6, 0, 2.2, -2.8); return { rl, l, n }; });
const F1 = set(() => { back('#b87848', '#c88858'); bx(2.2, 0.6, 0.8, '#6a4430', 0, 0.3, -4.5); const tv = grp(0, 1.18, -4.4); bx(1.55, 1.12, 0.6, '#3a3640', 0, 0, 0, 0, tv); const sc = bx(1.1, 0.86, 0.02, gl('#78b8e8'), -0.14, 0, 0.31, 0, tv); for (let i = 0; i < 2; i++) { const k = cyl(0.07, 0.07, 0.05, '#c8c4d0', 0.58, 0.28 - i * 0.22, 0.31, tv); k.rotation.x = Math.PI / 2; } for (let i = 0; i < 4; i++) bx(0.2, 0.02, 0.02, '#8a8694', 0.58, -0.2 - i * 0.06, 0.31, 0, tv); for (const s of [-1, 1]) cyl(0.012, 0.012, 0.75, '#d0ccd8', s * 0.24, 0.88, 0, tv, 6).rotation.z = -s * 0.6; const rb = grp(-0.14, -0.02, 0.33, 0, tv); bx(0.3, 0.26, 0.01, gl('#2c3a50'), 0, 0.02, 0, 0, rb); bx(0.15, 0.13, 0.01, gl('#2c3a50'), 0, 0.23, 0, 0, rb); for (const s of [-1, 1]) { bx(0.09, 0.3, 0.01, gl('#2c3a50'), s * 0.22, -0.02, 0, 0, rb); bx(0.1, 0.26, 0.01, gl('#2c3a50'), s * 0.09, -0.24, 0, 0, rb); } const hd = [-0.95, -0.35, 0.3, 0.92].map((x, i) => { const p = who(MAN(['#e86050', '#50a070', '#5080c0', '#e8b848'][i], { hair: ['#2a2220', '#5a3a28', '#1c1a20', '#3a2a24'][i], long: i % 2 === 1 }), x, -3.0, Math.PI); p.scale.setScalar(0.42); return p; }); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { rb, sc, hd }; });
const TT = mark('シン・○○○○○○○○劇場版', PAPER, { w: 1000, h: 150, size: 66, color: INK, sx: 1.9 });
const F2 = set(() => { back('#1c2c4c', '#24365a'); const g = grp(0, 1.1, -4.4); bx(2.1, 1.0, 0.06, '#101420', 0, 0, 0, 0, g); bx(1.96, 0.86, 0.02, gl('#f8f4ec'), 0, 0, 0.04, 0, g); const cl = [-1, 1].map(s => { const c = grp(s * 1.1, 0, 0.12, 0, g); for (let i = 0; i < 5; i++) bx(0.12, 1.16, 0.08, i % 2 ? '#d04848' : '#b03038', -s * i * 0.11, 0, 0, 0, c); return c; }); const s = [star('#ffd850', 0, 0.06, 0.07, g)]; s[0].scale.setScalar(2.4); const p = dots(14, ['#fff0a0', '#ffffff'], 0.028); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { cl, s, p }; });
const VIEWS = [
  V(A1, '#e8685c', 1.1, 1.05, (c) => { A1.ps.forEach((p, i) => { p.position.y = 0.42 + Math.max(0, 0.3 - c * 0.08) + Math.sin(c * 1.6 + i) * 0.05; arms(p, -2.9, -2.9); p.userData.legs[0].rotation.x = -0.5 + Math.sin(c * 2 + i) * 0.2; p.userData.legs[1].rotation.x = 0.2 - Math.sin(c * 2 + i) * 0.2; }); rise(A1.d, c + 2, 0, 0.6, -5.4, 2.8, 2.0, 1.2); return () => { TM.userData.set(String(720 - Math.floor(c))); at(TM, 0, 1.55, -4.0, 1); }; }),
  V(A2, '#e8685c', 1.05, 1.0, (c) => { A2.mt.forEach((m, i) => { const h = 0.06 + 0.24 * Math.abs(Math.sin(c * 2.4 + i * 1.1)); m.scale.y = h; m.position.y = -0.17 + h / 2; }); A2.ps.forEach((p, i) => arms(p, -1.0 + Math.sin(c * 6 + i) * 0.15, -1.0 - Math.sin(c * 6 + i) * 0.15)); A2.rs.forEach((r, i) => { const u = (c * 0.4 + i / 3) % 1; r.scale.setScalar(0.3 + u * 3.4); r.position.y = 0.15 + u * 0.3; r.material.opacity = 0.9 * (1 - u); }); A2.bm.material.opacity = 0.5 + Math.sin(c * 5) * 0.15; const k = clamp((c - 0.8) / 2.6); A2.w.forEach((m, i) => { m.material.color.set(i / A2.w.length < k ? '#fff0b0' : '#5c0c14'); }); }),
  V(B1, '#f0b078', 1.05, 1.0, (c) => { poseWalk(B1.p, c * 3.4, 0.6); nod(B1.p, 0.42 + Math.sin(c * 1.7) * 0.05, 0.05); B1.p.rotation.y = 0.2; fall(B1.d, c, 0, 0.5, 2.3, -4.6, 3, 0.12); }),
  V(B2, '#f0b078', 1.05, 1.0, (c) => { B2.ps.forEach((p, i) => { poseWalk(p, c * 3.6 + i * 1.3, 0.6); nod(p, i === 1 ? 0.4 : 0.05, i === 0 ? 0.35 + Math.sin(c) * 0.1 : i === 2 ? -0.25 + Math.sin(c * 0.9) * 0.1 : 0); }); }),
  V(C1, '#f09080', 1.05, 1.05, (c) => { rise(C1.d, c + 1, 0, 0.4, -4.6, 3, 2.2, 1.1); }),
  V(C2, '#5c2434', 1.2, 1.0, (c) => { C2.e.forEach((g, i) => { const u = (c * 0.16 + i * 0.618) % 1; const z = -16 + u * 9.5; g.position.set(((i * 0.7548776) % 1 - 0.5) * (6.4 - u * 3.4), 1.35 + ((i * 0.5698) % 1) * (2.4 - u * 1.3) + Math.sin(c * 2 + i) * 0.06, z); g.scale.setScalar(0.9); g.userData.w.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * Math.sin(c * 9 + i) * 0.45; }); }); C2.p.forEach((p, i) => { arms(p, -0.2, i === 1 ? -2.0 : -0.2); }); }, 1.5),
  V(D1, '#304058', 1.15, 1.05, (c) => { const k = ease(clamp((c - 0.5) / 1.0)); D1.am[0].rotation.x = -k * 0.5; D1.am[1].rotation.x = -k * 1.1 + Math.sin(c * 1.6) * 0.05; D1.h.rotation.y = Math.sin(c * 1.2) * 0.25; D1.ey.material.color.set(c < 0.6 ? '#304050' : '#70ffb0'); D1.r.position.y = Math.sin(c * 1.8) * 0.02; }, 1.5),
  V(D2, '#5a6080', 1.05, 0.95, (c) => { nod(D2.p, 0.3 + Math.sin(c * 1.1) * 0.05, Math.sin(c * 0.9) * 0.25); arms(D2.p, -0.75); return () => { at(QM[0], -0.62, 2.0, -4.2, (c - 0.6) / 0.25); at(QM[1], 0.62, 2.0, -4.2, (c - 1.2) / 0.25); }; }),
  V(E1, '#2c4478', 1.1, 1.05, (c) => { E1.cs.forEach((s, k) => s.forEach((m, i) => { m.visible = c > 0.2 + k * 0.25 + i * 0.09; })); fall(E1.p, c, 0, 0.6, 2.5, -4.9, 2.6, 0.2); return () => { at(Y, 0, 2.28, -4.0, (c - 0.4) / 0.3); at(OK, -0.35, 1.72, -4.0, (c - 1.8) / 0.3); }; }),
  V(E2, '#3c3468', 1.1, 1.05, (c) => { [...E2.rl, E2.l].forEach((r, i) => { r.rotation.z = -c * (0.8 + i * 0.1); }); E2.l.scale.setScalar(easeB((c - 1.2) / 0.5)); E2.n.forEach((n, i) => { const u = (c * 0.28 + i / 3) % 1; n.position.set(-0.7 + i * 0.6 + Math.sin(c * 2 + i) * 0.06, 1.65 + u * 0.6, -4.6); n.scale.setScalar(0.75 * Math.sin(u * Math.PI) + 0.001); }); return () => NB.forEach((s, i) => at(s, [-0.93, -0.36, 0.21, 0.88][i], i === 3 ? 1.86 : 1.5, -4.0, (c - 0.3 - i * 0.3) / 0.25)); }),
  V(F1, '#b87848', 1.05, 1.0, (c) => { F1.rb.position.x = -0.14 + Math.sin(c * 1.8) * 0.12; F1.rb.position.y = -0.02 + Math.abs(Math.sin(c * 4)) * 0.03; F1.sc.material.color.set(Math.sin(c * 11) > 0.8 ? '#98d0f8' : '#78b8e8'); F1.hd.forEach((p, i) => { p.position.y = Math.abs(Math.sin(c * 3 + i * 1.4)) * 0.05; if (i % 2 === 0) arms(p, -2.6 + Math.sin(c * 6 + i) * 0.2, -0.2); }); }),
  V(F2, '#1c2c4c', 1.1, 1.05, (c) => { const k = ease(clamp((c - 0.2) / 1.0)); F2.cl.forEach((q, i) => { q.scale.x = 2.0 - k * 1.2; }); F2.s[0].rotation.z = Math.sin(c * 2) * 0.15; F2.s[0].scale.setScalar(2.2 + Math.sin(c * 3) * 0.2); rise(F2.p, c, 0, 0.7, -4.2, 2.2, 1.0, 1); return () => { pin(TT, 0.63, 3.2); TT.userData.pop((c - 0.5) / 0.3); }; }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['残りは、720秒', '街を、とりもどせ', 'さまよう、少年', 'いっしょに、歩く二人', '赤に、のまれた世界', '敵の、大群', '巨大な、人型の兵器', '少年の、答えは…', '2021年のアニメ映画', '4部作の、完結編', 'もとは、社会現象のアニメ', '「シン」が、つく題名'];
const SUBS = [
  [1.0, 4.6, 'まっ赤に、染まった街。<br>残された時間は、720秒。'],
  [4.6, 9.0, '空から、降りた人たちが<br>街を、元に戻そうとする。'],
  [9.2, 13.2, 'そのころ、主人公の少年は<br>荒れた大地を、さまよっていた。'],
  [13.2, 17.0, 'いっしょに、歩いているのは<br>二人の、少女。'],
  [17.2, 21.0, '世界は、大きく変わりはてて<br>赤い色に、のみこまれていた。'],
  [21.0, 25.0, 'そこへ、敵の大群が<br>一気に、せまってくる。'],
  [25.2, 29.0, '迎えうつのは、人の形をした<br>巨大な、兵器。'],
  [29.0, 33.0, '戦いが、続くなか<br>少年は、どんな答えを出すのか。'],
  [33.2, 37.4, '2021年の、日本のアニメ映画。<br>興行収入は、100億円を突破。'],
  [37.4, 41.8, '4部作の、最後をかざる一本。<br>主題歌は、宇多田ヒカル。'],
  [42.2, 45.6, 'もとは、90年代に放送されて<br>社会現象になった、アニメ。'],
  [45.6, 49.0, 'タイトルは、シンで始まり<br>劇場版で、終わる。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、シン・<br>エヴァンゲリオン劇場版。'],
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
    id: 'q315', v2: true, answer: 'シン・エヴァンゲリオン劇場版',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 31510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'まっ赤に、染まった街。残された時間は、720秒。': 'まっかに、そまったまち。のこされたじかんは、ななひゃくにじゅうびょう。', '空から、降りた人たちが街を、元に戻そうとする。': 'そらから、おりたひとたちが、まちを、もとにもどそうとする。', 'そのころ、主人公の少年は荒れた大地を、さまよっていた。': 'そのころ、しゅじんこうのしょうねんは、あれただいちを、さまよっていた。', 'いっしょに、歩いているのは二人の、少女。': 'いっしょに、あるいているのは、ふたりの、しょうじょ。', '世界は、大きく変わりはてて赤い色に、のみこまれていた。': 'せかいは、おおきくかわりはてて、あかいいろに、のみこまれていた。', 'そこへ、敵の大群が一気に、せまってくる。': 'そこへ、てきのたいぐんが、いっきに、せまってくる。', '迎えうつのは、人の形をした巨大な、兵器。': 'むかえうつのは、ひとのかたちをした、きょだいな、へいき。', '戦いが、続くなか少年は、どんな答えを出すのか。': 'たたかいが、つづくなか、しょうねんは、どんなこたえをだすのか。', '2021年の、日本のアニメ映画。興行収入は、100億円を突破。': 'にせんにじゅういちねんの、にほんのアニメえいが。こうぎょうしゅうにゅうは、ひゃくおくえんをとっぱ。', '4部作の、最後をかざる一本。主題歌は、宇多田ヒカル。': 'よんぶさくの、さいごをかざるいっぽん。しゅだいかは、うただヒカル。', 'もとは、90年代に放送されて社会現象になった、アニメ。': 'もとは、きゅうじゅうねんだいにほうそうされて、しゃかいげんしょうになった、アニメ。', 'タイトルは、シンで始まり劇場版で、終わる。': 'タイトルは、シンではじまり、げきじょうばんで、おわる。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、シン・エヴァンゲリオン劇場版。': 'こたえは、シン・エヴァンゲリオンげきじょうばん。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\nまっ赤に染まった、大きな街。残された時間は、わずか720秒。空から降りた人たちが、街を元に戻す作業にいどむ。そのころ主人公の少年は、荒れた大地をさまよっていた。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'PrimeVideo', 'アニメ映画', 'アニメ好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'シン・<br>エヴァンゲリオン<br>劇場版', info: 'Prime Video・Netflix｜アニメ映画・155分', answerSize: 116 });
