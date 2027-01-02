import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #334 でっちあげ ～殺人教師と呼ばれた男（映画・日本・2025年6月27日 公開・129分。Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/detsuchiage-sha-ren-jiao-shi-tohu-baretanan（定額：Netflix）と Filmarks の配信欄（Netflix 見放題）で2027/1/2確認。
//   Filmarks 3.8・レビュー70,197件 filmarks.com/movies/122012）
// 確かめた事実（2027/1/2）：
//   ・eiga.com/movie/103667/：ルポタージュの映画化。小学校教諭が児童への体罰を保護者から告発され、週刊誌の記者が実名報道。マスコミの標的になり、誹謗中傷・停職。世間も母親を擁護し、550人の大弁護団で民事訴訟に。
//     誰もが母親側の勝利を確信するなか、法廷に立った教諭は すべて事実無根 と完全否認する。教諭 綾野剛・母親 柴咲コウ・記者 亀梨和也
//   ・ja.wikipedia.org でっちあげ 〜殺人教師と呼ばれた男：129分・公開日
// 構成：1 先生が告発された・訴えたのは母親 → 2 実名報道・悪口の嵐 → 3 世の中は母親の味方・弁護士550人 → 4 裁判・全部を否定 → 5 2025年・実際の事件の本が原作・主演の二人 → 6 決め手：本当はどっち・ひらがな5文字
// どちらが本当か・判決・結末は言わない。人物名は出さない。体罰の場面は見せない。俳優の顔・ロゴ・ポスターの構図は使わない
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
const tree = (x, z, s = 1) => { cyl(0.08 * s, 0.11 * s, 0.7 * s, '#7a5a44', x, 0.35 * s, z); sph(0.5 * s, '#4c8c60', x, 1.05 * s, z); };
const cloud = (x, y, z, s) => { for (let i = 0; i < 4; i++) sph((0.6 + (i % 2) * 0.25) * s, gl('#ffffff'), x + (i - 1.5) * 0.65 * s, y + (i % 2) * 0.2 * s, z); };
const spark = (n, cols) => Array.from({ length: n }, (_, i) => bx(0.03, 0.2, 0.01, gl(cols[i % cols.length]), 0, 0, 0));
const SEN = MAN('#8ca4b8', { hair: '#2c2624', pants: '#4c4c54' }), MOM = LADY('#8c3c54', { hair: '#1c1618', pants: '#2c2430' }), KID = MAN('#f0c050', { hair: '#3c2c24', pants: '#3c68a0' }), REP = MAN('#6c6c44', { hair: '#5c3c2c', pants: '#34343c' }), LAW = MAN('#2c3040', { hair: '#3c3634', pants: '#242834' });
const sen = (x, z, ry = 0) => { const p = pp(SEN, x, z, ry, 0.08); bx(0.14, 0.36, 0.02, '#ffffff', 0, 1.27, 0.145, 0, p); bx(0.055, 0.32, 0.02, '#3c5484', 0, 1.24, 0.16, 0, p); for (const s of [-1, 1]) { const b = bx(0.1, 0.025, 0.02, '#2c2624', s * 0.085, 0.35, 0.2, 0, p.userData.head); b.rotation.z = -s * 0.25; } return p; };
const mom = (x, z, ry = 0) => { const p = pp(MOM, x, z, ry, 0.08); for (let i = 0; i < 5; i++) sph(0.025, '#f4f0e6', -0.1 + i * 0.05, 1.42 - Math.sin(i / 4 * Math.PI) * 0.05, 0.16, p); return p; };
const kid = (x, z, ry = 0) => { const p = pp(KID, x, z, ry, 0.05); p.scale.setScalar(0.64); return p; };
const law = (x, z, ry = 0, s = 1) => { const p = suit(pp(LAW, x, z, ry, 0.09), '#8c6c3c'); disc(0.03, gl(GOLD), 0.15, 1.36, 0.15, p); p.scale.setScalar(s); return p; };
const crowd = (x, z, c, h, ry = 0, s = 0.9) => { const p = pp(MAN(c, { hair: h }), x, z, ry, 0.08); p.scale.setScalar(s); return p; };
const A1 = set(() => { room(6, 8, '#d8d0b0', '#b08858', -6.3); bx(3.0, 1.35, 0.08, '#8c6844', 0, 2.05, -6.16); bx(2.86, 1.2, 0.04, '#2c5c4c', 0, 2.05, -6.1); bx(2.8, 0.06, 0.14, '#8c6844', 0, 1.4, -6.05); for (let i = 0; i < 3; i++) bx(0.14, 0.03, 0.03, ['#ffffff', '#f0d060', '#f08090'][i], 0.7 + i * 0.2, 1.45, -6.0); const p = sen(0, -4.9, 0); for (const s of [-1, 1]) { bx(0.66, 0.05, 0.42, '#d8a868', s * 1.1, 0.66, -4.3); for (const k of [-1, 1]) for (const j of [-1, 1]) bx(0.04, 0.62, 0.04, '#8c98a0', s * 1.1 + k * 0.28, 0.32, -4.3 + j * 0.16); bx(0.24, 0.05, 0.18, s < 0 ? '#e06050' : '#50a0d0', s * 1.1, 0.71, -4.3); } const hs = [[-1.05, 2.0, 1], [1.05, 2.0, -1], [-1.15, 1.25, 1], [1.15, 1.25, -1]].map(([x, y, s]) => { const g = grp(x, y, -4.6); bx(0.34, 0.15, 0.13, '#14121c', -0.28 * s, 0, 0, 0, g); bx(0.22, 0.2, 0.15, '#f0c8a8', 0, 0, 0, 0, g); bx(0.24, 0.065, 0.08, '#f0c8a8', 0.2 * s, 0.06, 0, 0, g); return g; }); lamp('#fff8e8', 6, 6, 0, 2.3, -2.8); return { p, hs }; });
const A2 = set(() => { back('#7c3450', '#642840'); disc(1.35, gl('#98486a'), 0, 1.5, -6.8); const m = mom(0.1, -4.6, -0.1), k = kid(0.78, -4.9, -0.25); const d = grp(0, 0, 0); bx(0.5, 0.66, 0.03, '#fffaf0', 0, 0, 0, 0, d); for (let i = 0; i < 4; i++) bx(0.36, 0.03, 0.01, '#5a6070', 0, 0.16 - i * 0.1, 0.02, 0, d); bx(0.3, 0.06, 0.01, '#e0242e', 0, 0.25, 0.02, 0, d); cyl(0.05, 0.05, 0.01, '#e0242e', 0.15, -0.24, 0.02, d).rotation.x = Math.PI / 2; const rs = [0, 1, 2].map(i => ring(0.45, 0.018, gl('#ffc0d0', 0.6), -0.66, 1.5, -4.9)); lamp('#fff0f4', 7, 6, 0, 2.3, -2.8); return { m, k, d, rs }; });
const B1 = set(() => { back('#e0b030', '#b88c20'); for (let i = 0; i < 12; i++) { const q = bx(0.14, 7, 0.02, gl('#ecc450'), 0, 1.4, -6.85); q.rotation.z = i * Math.PI / 12; } const r = pp(REP, -0.72, -4.5, 0.5, 0.09); const cm = grp(0, 0, 0); bx(0.3, 0.2, 0.14, '#1c1e26', 0, 0, 0, 0, cm); const ln = cyl(0.08, 0.08, 0.12, '#4c5468', 0, 0, 0.11, cm); ln.rotation.x = Math.PI / 2; bx(0.1, 0.07, 0.08, '#e8ecf4', 0, 0.13, 0, 0, cm); const fl = sph(0.22, gl('#ffffff', 0.9), 0, 0, 0); const mg = grp(0.55, 1.5, -5.0, -0.15); bx(1.05, 1.45, 0.07, '#ffffff', 0, 0, 0, 0, mg); bx(0.98, 1.38, 0.02, '#c82838', 0, 0, 0.035, 0, mg); bx(0.9, 0.2, 0.01, '#ffe040', 0, 0.54, 0.05, 0, mg); bx(0.7, 0.82, 0.01, '#d8dce4', 0, -0.02, 0.05, 0, mg); const s = disc(0.17, gl('#2c3040'), 0, 0.15, 0.06, mg); bx(0.48, 0.32, 0.01, gl('#2c3040'), 0, -0.25, 0.058, 0, mg); bx(0.44, 0.09, 0.012, gl('#14161c'), 0, 0.17, 0.065, 0, mg); for (let i = 0; i < 2; i++) bx(0.8, 0.05, 0.01, '#ffffff', 0, -0.5 - i * 0.09, 0.05, 0, mg); lamp('#fffaf0', 6, 6, 0, 2.3, -2.8); return { r, cm, fl, mg }; });
const B2 = set(() => { back('#2c3444', '#242a38'); const p = sen(0, -4.6, 0); const bs = Array.from({ length: 9 }, (_, i) => { const g = grp(0, 0, 0); const c = ['#e04858', '#8c5cc0', '#e88038'][i % 3]; bx(0.52, 0.3, 0.03, c, 0, 0, 0, 0, g); const t = cone(0.06, 0.13, c, i % 2 ? -0.14 : 0.14, -0.19, 0, 4, g); t.rotation.z = Math.PI; for (let k = 0; k < 3; k++) { for (const r of [0.785, -0.785]) bx(0.1, 0.025, 0.01, '#ffffff', -0.15 + k * 0.15, 0, 0.02, 0, g).rotation.z = r; } return g; }); const sh = [-1.5, -0.95, 0.95, 1.5].map((x, i) => { const q = shade(who({ skin: '#161a26', hair: '#161a26', shirt: '#161a26', pants: '#161a26' }, x, -6.0)); bx(0.14, 0.22, 0.03, gl('#90d0ff'), 0, 1.15, 0.5, 0, q); q.userData.arms.forEach(a => { a.rotation.x = -1.0; }); return q; }); lamp('#d8e4ff', 7, 6, 0, 2.3, -2.8); return { p, bs, sh }; });
const C1 = set(() => { bx(7, 9, 0.2, '#c87048', -3.05, 3, -7); bx(7, 9, 0.2, '#34405c', 3.95, 3, -7); bx(80, 0.05, 30, '#6c5c58', 0, 0.02, -10); bx(0.05, 7, 0.05, gl('#ffffff'), 0.45, 2, -6.8); const m = mom(-0.5, -4.5, 0.35); const cs = [[-1.15, -5.0, '#5090c0', '#2c2420'], [-0.95, -5.9, '#60a868', '#5c4030'], [-0.35, -5.7, '#e8c050', '#2c2420'], [-1.6, -5.7, '#b868a0', '#3c2c28'], [0.1, -6.3, '#e88860', '#4c3428'], [-0.6, -6.6, '#78b8b0', '#2c2420']].map(([x, z, c, h]) => crowd(x, z, c, h, 0.4, 0.95)); const p = sen(0.92, -4.7, -0.2); lamp('#fff4ec', 7, 6, 0, 2.3, -2.8); return { m, cs, p }; });
const C2 = set(() => { bx(14, 9, 0.2, '#8c94b8', 0, 3, -11); bx(80, 0.05, 30, '#5c6080', 0, 0.02, -10); const ls = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 5 + r; i++) { const p = law((i - (4 + r) / 2) * 0.62, -5.0 - r * 0.95, 0, 0.92); p.position.y = r * 0.3; bx(0.62, r * 0.3 + 0.01, 0.9, '#70789c', p.position.x, r * 0.15, p.position.z); ls.push([p, r * 0.3, r, i]); } lamp('#f4f8ff', 7, 7, 0, 2.6, -2.8); lamp('#f4f8ff', 8, 8, 0, 3.6, -6.0); return { ls }; });
const N550 = T('550人', '#e0242e', '#ffffff', 0.95, 120);
const D1 = set(() => { room(7, 9, '#c8a878', '#8c6448', -7.4); for (let i = 0; i < 7; i++) bx(0.06, 4, 0.05, '#a88458', -2.4 + i * 0.8, 2, -7.25); bx(3.0, 1.35, 0.5, '#7c4c34', 0, 0.68, -6.6); bx(3.1, 0.08, 0.6, '#9c6444', 0, 1.38, -6.6); const js = [-0.85, 0, 0.85].map((x, i) => { const p = pp({ ...MAN('#1c1a20'), hair: i === 1 ? '#c8c4c0' : '#2c2624' }, x, -7.0, 0, 0.08); p.position.y = 0.55; bx(0.2, 0.2, 0.02, '#ffffff', 0, 1.36, 0.15, 0, p); return p; }); bx(0.9, 0.06, 0.34, '#9c6444', 0, 0.95, -5.35); for (const s of [-1, 1]) bx(0.05, 0.95, 0.3, '#7c4c34', s * 0.4, 0.47, -5.35); const p = sen(0, -4.6, Math.PI); p.scale.setScalar(0.86); const sd = [-1, 1].map(s => { bx(0.5, 0.75, 1.2, '#8c5c40', s * 1.35, 0.38, -5.4); const q = law(s * 1.45, -5.4, -s * 1.1, 0.82); return q; }); lamp('#fff4e0', 7, 7, 0, 2.5, -3.2); lamp('#fff4e0', 5, 6, 0, 2.8, -5.6); return { js, p, sd }; });
const D2 = set(() => { back('#286c8c', '#1e5470'); for (let i = 0; i < 12; i++) { const q = bx(0.12, 7, 0.02, gl('#3c84a4'), 0, 1.3, -6.85); q.rotation.z = i * Math.PI / 12; } const p = sen(0, -4.7, 0); bx(1.5, 0.08, 0.5, '#9c6444', 0, 0.92, -4.2); bx(1.4, 0.9, 0.4, '#7c4c34', 0, 0.45, -4.2); const mc = grp(0.34, 0.96, -4.1); cyl(0.012, 0.012, 0.3, '#2c3040', 0, 0.15, 0, mc); sph(0.04, '#2c3040', 0, 0.32, 0, mc); const sp = spark(12, ['#ffffff', '#ffe060']); lamp('#f0faff', 7, 6, 0, 2.3, -2.8); return { p, sp }; });
const NO = T('ちがう！', '#ffffff', '#1e5470', 0.72, 110);
const Y = T('2025', GOLD, INK, 0.9, 110);
const E1 = set(() => { room(6, 8, '#4c7c64', '#8c6c50', -6.3); for (let r = 0; r < 3; r++) { bx(3.0, 0.06, 0.36, '#a87850', 0, 1.0 + r * 0.66, -6.1); for (let i = 0; i < 17; i++) { const h = 0.36 + ((i * 7 + r * 3) % 5) * 0.035; bx(0.13, h, 0.24, ['#c05848', '#e0b860', '#5880a8', '#f0e8d8', '#78588c'][(i * 3 + r) % 5], -1.36 + i * 0.17, 1.03 + r * 0.66 + h / 2, -6.08); } } const s = slate(-0.5, 1.2, -4.4, 0.2); s.scale.setScalar(1.05); const b = grp(0.55, 1.12, -4.4, -0.3); bx(0.52, 0.7, 0.14, '#fffaf0', 0, 0, 0, 0, b); bx(0.56, 0.74, 0.03, '#2c3040', 0, 0, 0.075, 0, b); bx(0.56, 0.74, 0.03, '#2c3040', 0, 0, -0.075, 0, b); bx(0.36, 0.06, 0.01, GOLD, 0, 0.2, 0.095, 0, b); bx(0.26, 0.03, 0.01, GOLD, 0, 0.1, 0.095, 0, b); ring(0.1, 0.014, GOLD, 0, -0.12, 0.095, b); bx(2.3, 0.76, 0.7, '#8c5c3c', 0, 0.38, -4.5); lamp('#fff8e8', 6, 6, 0, 2.3, -2.8); return { s, b }; });
const E2 = set(() => { bx(7, 9, 0.2, '#3c70a0', -3.5, 3, -7); bx(7, 9, 0.2, '#a03c5c', 3.5, 3, -7); bx(80, 0.05, 30, '#5c5468', 0, 0.02, -10); const a = sen(-0.56, -4.5, 0.15), b = mom(0.56, -4.5, -0.15); bx(0.05, 7, 0.05, gl('#ffffff'), 0, 2, -6.8); const r = [reel(-1.02, 2.28, -5.6, 0.25, '#3c70a0'), reel(1.02, 2.28, -5.6, 0.25, '#a03c5c')]; lamp('#fff8f8', 7, 6, 0, 2.3, -2.8); return { a, b, r }; });
const F1 = set(() => { back('#584880', '#443868'); disc(1.5, gl('#6c5c98'), 0, 1.6, -6.8); cyl(0.06, 0.06, 1.6, GOLD, 0, 1.2, -5.2); cyl(0.42, 0.5, 0.12, GOLD, 0, 0.4, -5.2, G, 30); bx(1.1, 0.8, 0.5, '#3c3058', 0, 0.0, -5.2); sph(0.1, GOLD, 0, 2.05, -5.2); const bm = grp(0, 2.0, -5.15); bx(1.9, 0.06, 0.06, GOLD, 0, 0, 0, 0, bm); const ps = [-1, 1].map(s => { const g = grp(s * 0.92, 0, 0); cyl(0.46, 0.34, 0.08, GOLD, 0, -1.02, 0, g, 30); for (const k of [-1, 1]) { const q = bx(0.016, 1.02, 0.016, GOLD, k * 0.2, -0.5, 0, 0, g); q.rotation.z = k * 0.4; } const p = s < 0 ? sen(0, 0, 0.2) : mom(0, 0, -0.2); g.add(p); p.position.set(0, -0.98, 0.05); p.scale.setScalar(0.43); g.position.z = -5.15; return { g, p, s }; }); lamp('#fff8f0', 7, 6, 0, 2.3, -2.8); return { bm, ps }; });
const QF = T('？', '#e24050', '#ffffff', 0.5, 120);
const TT = T('○○○○○', PAPER, INK, 0.95, 100);
const F2 = set(() => { back('#c8b898', '#a89878'); const b = grp(0, 1.25, -4.8); const ps = []; const cs = ['#14161c', '#2c2c38', '#1c1c28']; const fig = ['.###.', '.###.', '..#..', '#####', '#####', '.###.', '.#.#.', '.#.#.']; fig.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') { const q = bx(0.168, 0.168, 0.12, cs[(r * 3 + c) % 3], 0, 0, 0, 0, b); ps.push([q, (c - 2) * 0.178, 0.62 - r * 0.178, ps.length]); } })); const ey = [-1, 1].map(s => bx(0.07, 0.035, 0.02, gl('#ff4050'), s * 0.1, 0.55, 0.08, 0, b)); const hd = [-1, 1].map(s => { const g = grp(s * 0.9, 1.3, -4.6); bx(0.2, 0.22, 0.16, '#f0c8a8', 0, 0, 0, 0, g); for (let i = 0; i < 2; i++) bx(0.2, 0.06, 0.07, '#f0c8a8', -s * 0.17, 0.06 - i * 0.13, 0, 0, g); bx(0.4, 0.2, 0.18, '#7c8ca0', s * 0.3, 0, 0, 0, g); return g; }); lamp('#fffaf0', 6, 6, 0, 2.3, -2.8); return { b, ps, ey, hd }; });
const VIEWS = [
  V(A1, '#d8d0b0', 0.95, 0.9, (c) => { arms(A1.p, -0.35 - 0.5 * ease(clamp(c / 0.5)), -0.35 - 0.5 * ease(clamp(c / 0.5))); nod(A1.p, -0.05, Math.sin(c * 2.6) * 0.45); A1.hs.forEach((g, i) => { const s = i % 2 ? -1 : 1, k = ease(clamp((c + 0.8 - i * 0.15) / 0.35)); g.position.x = (i < 2 ? -1.0 : -1.08) * s * (1.9 - 0.9 * k) + Math.sin(c * 7 + i) * 0.03 * s; g.visible = k > 0; }); }),
  V(A2, '#7c3450', 1.1, 1.0, (c) => { arms(A2.m, -1.45, -0.2); A2.m.userData.arms[0].rotation.z = -0.35; A2.d.position.set(-0.52, 1.5 + Math.sin(c * 2) * 0.015, -3.95); A2.d.rotation.z = 0.05; nod(A2.m, 0, Math.sin(c * 1.6) * 0.12); nod(A2.k, 0.3, Math.sin(c * 1.2) * 0.15); A2.rs.forEach((m, i) => { const u = (c * 0.6 + i / 3) % 1; m.scale.setScalar(0.9 + u * 0.9); m.material.opacity = 0.6 * (1 - u); }); }),
  V(B1, '#e0b030', 1.0, 0.95, (c) => { arms(B1.r, -1.55, -1.55); B1.r.userData.arms[0].rotation.z = 0.25; B1.r.userData.arms[1].rotation.z = -0.25; B1.cm.position.set(-0.42, 1.52, -3.95); B1.cm.rotation.y = 0.5; const u = (c % 1.4) / 1.4; B1.fl.position.set(-0.38, 1.66, -3.85); B1.fl.scale.setScalar(u < 0.18 ? 1 + u * 4 : 0.01); B1.fl.material.opacity = 0.9 * (1 - clamp(u / 0.18)); B1.mg.scale.setScalar(easeB((c - 0.1) / 0.35)); B1.mg.rotation.z = Math.sin(c * 1.8) * 0.04; }),
  V(B2, '#2c3444', 1.15, 1.0, (c) => { arms(B2.p, -2.55, -2.55); B2.p.userData.arms[0].rotation.z = -0.3; B2.p.userData.arms[1].rotation.z = 0.3; nod(B2.p, 0.35, Math.sin(c * 3) * 0.2); B2.bs.forEach((g, i) => { const u = (c * 0.45 + i / 9) % 1, a = (i * 2.4) % 6.283; const r = 1.25 - u * 0.5; g.position.set(Math.cos(a) * r, 1.65 + Math.sin(a) * r * 0.5, -4.9 + (i % 2) * 0.15); g.scale.setScalar(Math.sin(u * Math.PI) + 0.01); }); B2.sh.forEach((q, i) => { q.position.y = Math.sin(c * 1.5 + i) * 0.02; }); }),
  V(C1, '#6c5c58', 1.1, 1.0, (c) => { C1.cs.forEach((p, i) => { arms(p, -0.2, -2.6 + Math.sin(c * 6 + i) * 0.25); p.position.y = Math.abs(Math.sin(c * 4 + i)) * 0.05; }); arms(C1.m, -0.3, -0.3); nod(C1.m, 0, 0.2 + Math.sin(c * 1.4) * 0.08); nod(C1.p, 0.35, Math.sin(c * 1.2) * 0.15); C1.p.position.x = 0.9 + 0.1 * ease(clamp(c / 3.5)); }),
  V(C2, '#8c94b8', 1.05, 1.0, (c) => { C2.ls.forEach(([p, y, r, i]) => { const k = easeB((c + 0.35 - r * 0.28 - i * 0.02) / 0.3); p.visible = k > 0.01; p.scale.setScalar(0.92 * Math.max(0.01, k)); nod(p, 0, Math.sin(c * 1.2 + i + r) * 0.2); }); return () => at(N550, 0, 2.38, -4.2, (c - 1.0) / 0.3); }, 1.55),
  V(D1, '#c8a878', 1.0, 0.95, (c) => { D1.js.forEach((p, i) => nod(p, 0.15, Math.sin(c * 1.1 + i * 2) * 0.25)); nod(D1.p, 0.05, 0); arms(D1.p, 0, 0); D1.sd.forEach((q, i) => nod(q, 0, Math.sin(c * 1.5 + i * 3) * 0.2)); }, 1.45),
  V(D2, '#286c8c', 1.1, 1.0, (c) => { const k = ease(clamp((c - 0.5) / 0.25)); arms(D2.p, -1.0, -1.0); D2.p.userData.arms[0].rotation.z = 0.1; nod(D2.p, -0.05, Math.sin(c * 5) * 0.3 * (1 - clamp((c - 1.8) / 0.4))); D2.p.position.z = -4.8 + k * 0.1; D2.sp.forEach((m, i) => { const u = clamp((c - 0.6) / 0.9), a = i * 0.524; m.position.set(Math.sin(a) * (0.6 + u * 0.8), 1.6 + Math.cos(a) * (0.5 + u * 0.6), -5.1); m.rotation.z = -a; m.scale.setScalar(c > 0.6 ? 1.3 * (1 - u) + 0.01 : 0.01); }); return () => at(NO, 0, 2.35, -4.4, (c - 0.6) / 0.25); }),
  V(E1, '#4c7c64', 1.0, 0.95, (c) => { E1.s.userData.clap(c); E1.b.rotation.y = -0.3 + Math.sin(c * 1.3) * 0.25; return () => at(Y, 0, 2.3, -4.3, (c - 0.6) / 0.3); }),
  V(E2, '#5c5468', 1.05, 1.0, (c) => { nod(E2.a, 0.04, 0.25 + Math.sin(c * 1.3) * 0.15); nod(E2.b, 0.04, -0.25 - Math.sin(c * 1.3) * 0.15); E2.r.forEach((r, i) => { r.rotation.z = (i ? 1 : -1) * c * 1.4; }); }),
  V(F1, '#584880', 1.15, 1.0, (c) => { const a = Math.sin(c * 1.7) * 0.16; F1.bm.rotation.z = a; F1.ps.forEach(({ g, p, s }) => { g.position.x = s * 0.92 * Math.cos(a); g.position.y = 2.0 + s * 0.92 * Math.sin(a); nod(p, 0, -s * 0.2); }); return () => at(QF, 0, 1.5, -4.6, (c - 0.7) / 0.25); }),
  V(F2, '#c8b898', 1.0, 0.95, (c) => { F2.ps.forEach(([q, x, y, i]) => { const k = ease(clamp((c - 0.1 - i * 0.05) / 0.4)), s = i % 2 ? 1 : -1; q.position.set(lerp(s * 1.0, x, k), lerp(0.1, y, k) + Math.sin(k * Math.PI) * 0.25, (1 - k) * 0.3); q.rotation.z = (1 - k) * 3; q.visible = k > 0; }); F2.ey.forEach(e => { e.visible = c > 1.8; }); F2.hd.forEach((g, i) => { const s = i ? 1 : -1; g.position.x = s * (0.92 + Math.sin(c * 7 + i * 3) * 0.05); g.position.y = 1.3 + Math.sin(c * 3.5 + i) * 0.1; }); return () => at(TT, 0, 2.38, -4.1, (c - 0.3) / 0.3); }, 1.35),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0,3.2];
const LABELS = ['先生が、告発された', '訴えたのは、母親', '実名で、報道された', '居場所が、なくなる', '世の中は、母親の味方', '弁護士は、550人', '始まった、裁判', '彼は、全部を否定した', '2025年の、日本映画', '先生と、母親', '本当は、どっち？', 'ひらがな、5文字'];
const SUBS = [
  [1.0, 4.6, 'ある日、小学校の先生が<br>とつぜん、告発された。'],
  [4.6, 9.0, '訴えたのは、教え子の母親。<br>息子がひどい体罰を受けた、と。'],
  [9.2, 13.2, '週刊誌の記者が、飛びついた。<br>先生の実名が、世の中に出る。'],
  [13.2, 17.0, 'あびせられる、悪口の嵐。<br>仕事も、止められてしまった。'],
  [17.2, 21.0, '世の中の声は、母親の味方。<br>先生は、追いつめられていく。'],
  [21.0, 25.0, '母親の側についた弁護士は<br>なんと、550人。'],
  [25.2, 29.0, 'そして、裁判が始まる。<br>だれもが、母親の勝ちと信じた。'],
  [29.0, 33.0, 'ところが、法廷で先生は<br>すべてを、きっぱり否定する。'],
  [33.2, 37.4, '2025年の、日本映画。<br>実際の事件を追った本が、原作。'],
  [37.4, 41.8, '先生の役は、綾野剛。<br>母親の役は、柴咲コウ。'],
  [42.2, 45.6, '正反対の、二人の言い分。<br>いったい、本当なのはどっち？'],
  [45.6, 49.0, 'タイトルは、ひらがな5文字。<br>意味は、ないことを作り上げる。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>でっちあげ。'],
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
    id: 'q334', v2: true, answer: 'でっちあげ ～殺人教師と呼ばれた男',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 33410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある日、小学校の先生がとつぜん、告発された。': 'あるひ、しょうがっこうのせんせいが、とつぜん、こくはつされた。', '訴えたのは、教え子の母親。息子がひどい体罰を受けた、と。': 'うったえたのは、おしえごのははおや。むすこが、ひどいたいばつをうけた、と。', '週刊誌の記者が、飛びついた。先生の実名が、世の中に出る。': 'しゅうかんしのきしゃが、とびついた。せんせいのじつめいが、よのなかにでる。', 'あびせられる、悪口の嵐。仕事も、止められてしまった。': 'あびせられる、わるくちのあらし。しごとも、とめられてしまった。', '世の中の声は、母親の味方。先生は、追いつめられていく。': 'よのなかのこえは、ははおやのみかた。せんせいは、おいつめられていく。', '母親の側についた弁護士はなんと、550人。': 'ははおやのがわについた、べんごしは、なんと、ごひゃくごじゅうにん。', 'そして、裁判が始まる。だれもが、母親の勝ちと信じた。': 'そして、さいばんがはじまる。だれもが、ははおやのかちと、しんじた。', 'ところが、法廷で先生はすべてを、きっぱり否定する。': 'ところが、ほうていで、せんせいは、すべてを、きっぱりひていする。', '2025年の、日本映画。実際の事件を追った本が、原作。': 'にせんにじゅうごねんの、にほんえいが。じっさいのじけんをおったほんが、げんさく。', '先生の役は、綾野剛。母親の役は、柴咲コウ。': 'せんせいのやくは、あやのごう。ははおやのやくは、しばさきコウ。', '正反対の、二人の言い分。いったい、本当なのはどっち？': 'せいはんたいの、ふたりのいいぶん。いったい、ほんとうなのは、どっち？', 'タイトルは、ひらがな5文字。意味は、ないことを作り上げる。': 'タイトルは、ひらがなごもじ。いみは、ないことをつくりあげる。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、でっちあげ。': 'こたえは、でっちあげ。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\nある日、小学校の先生がとつぜん告発された。訴えたのは、教え子の母親。週刊誌に実名が出て、世の中は大さわぎになる。\n味方がほとんどいないまま、先生は法廷に立つ。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', '邦画', 'サスペンス映画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'でっちあげ<span style="display:block;font-size:50px;margin-top:18px">～殺人教師と呼ばれた男</span>', info: 'Netflix｜日本映画・129分', answerSize: 150 });
