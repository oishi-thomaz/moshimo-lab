import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #316 ワンス・アポン・ア・タイム・イン・ハリウッド（映画・アメリカ・2019年8月30日 日本公開・161分・PG12。Prime Video・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/wansuaponataimuinhariutsudo（定額：Amazon Prime Video・Hulu・U-NEXT）と Filmarks の配信欄で2026/12/30確認。
//   Filmarks 3.8・レビュー133,736件 filmarks.com/movies/77968）。続編の映画が Netflix の日本の映画トップ10（12/21〜27）で3位
// 確かめた事実（2026/12/30）：
//   ・eiga.com/movie/89421/：タランティーノの長編9作目。ディカプリオとブラッド・ピットの初共演。人気のピークを過ぎて映画スターへの転身を目指すテレビ俳優と、支える付き人でスタントマンの男の友情を軸に、1969年のハリウッドを描く。
//     変化する業界で神経をすり減らす俳優と、自分らしさを失わない相棒は対照的だが、固い友情で結ばれる。となりに時代の寵児の監督と新進女優の夫妻が越してくる。俳優はイタリアで西部劇に出ると決める。
//     アカデミー賞は計10部門ノミネート、助演男優賞と美術賞を受賞
//   ・ja.wikipedia.org：続編は Netflix の映画（クリフ・ブースが主人公）
// 構成：1 人気を過ぎた男・となりの輝く夫婦 → 2 落ち目の俳優・代役の相棒 → 3 変わる業界・マイペースな相棒 → 4 正反対の友情・外国の西部劇 → 5 2019年・1969年の映画の街・初共演 → 6 決め手：監督とアカデミー賞・題名の意味
// 実際の事件・後半の展開・結末は言わない。人物名は出さない。俳優の顔・ポスターの構図・劇中の衣装や車・街の看板・映画賞の像・ロゴは使わない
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
const AC = MAN('#7a5a48', { hair: '#a87848', pants: '#4a4048' }), BU = MAN('#3a7a88', { hair: '#d8b070', pants: '#3a4a68', skin: '#e0b088' });
const hat = (p, c = '#8a5a38') => { const h = p.userData.head; const q = cyl(0.42, 0.42, 0.035, c, 0, 0.5, 0, h, 28); q.scale.z = 0.85; cyl(0.19, 0.24, 0.26, c, 0, 0.64, 0, h, 22); cyl(0.244, 0.25, 0.05, '#4a2c1c', 0, 0.55, 0, h, 22); return p; };
const palm = (x, z, h = 3) => { const g = grp(x, 0, z); cyl(0.05, 0.09, h, '#8a6248', 0, h / 2, 0, g, 10); for (let i = 0; i < 7; i++) { const a = i * 0.9; const l = grp(0, h, 0, a, g); const q = bx(0.75, 0.03, 0.18, i % 2 ? '#3c8a58' : '#4a9c64', 0.36, -0.08, 0, 0, l); q.rotation.z = -0.4; } return g; };
const house = (x, z, w, h, c, r, lit) => { const g = grp(x, 0, z); bx(w, h, 1, c, 0, h / 2, 0, 0, g); const q = cone(w * 0.8, 0.6, r, 0, h + 0.3, 0, 4, g); q.rotation.y = Math.PI / 4; bx(0.26, 0.56, 0.04, '#5a3a2c', 0, 0.28, 0.52, 0, g); for (const s of [-1, 1]) bx(0.24, 0.26, 0.04, gl(lit), s * w * 0.3, h * 0.66, 0.52, 0, g); return g; };
const beam = (x, z, c = '#fff0b8') => { const g = grp(x, 0.1, z); const q = cone(0.7, 5, gl(c, 0.22), 0, 2.5, 0, 20, g); q.rotation.x = Math.PI; return g; };
const A1 = set(() => { back('#4a5868', '#5a4c48'); bx(1.5, 0.5, 0.6, '#5a3c2c', 0.5, 0.25, -5.2); const tv = grp(0.5, 0.98, -5.1); bx(1.35, 0.95, 0.5, '#6a4430', 0, 0, 0, 0, tv); const sc = bx(1.0, 0.72, 0.02, gl('#a8b0b0'), -0.1, 0, 0.26, 0, tv); for (let i = 0; i < 2; i++) { const k = cyl(0.05, 0.05, 0.04, '#e0d8c8', 0.54, 0.2 - i * 0.16, 0.26, tv); k.rotation.x = Math.PI / 2; } for (const s of [-1, 1]) cyl(0.012, 0.012, 0.6, '#d0ccd8', s * 0.2, 0.74, 0, tv, 6).rotation.z = -s * 0.6; const cb = grp(-0.1, -0.05, 0.28, 0, tv); const K = gl('#3c4446'); bx(0.24, 0.3, 0.01, K, 0, -0.12, 0, 0, cb); bx(0.15, 0.15, 0.01, K, 0, 0.1, 0, 0, cb); bx(0.36, 0.03, 0.01, K, 0, 0.18, 0, 0, cb); bx(0.17, 0.1, 0.01, K, 0, 0.23, 0, 0, cb); const ns = Array.from({ length: 6 }, () => bx(1.0, 0.02, 0.01, gl('#e0e4e0', 0.6), -0.1, 0, 0.29, 0, tv)); const p = pp(AC, -0.62, -4.2, 0.35, 0.08); const st = [0, 1, 2].map(i => star(['#ffd850', '#d8b048', '#a89058'][i], 0, 0, 0)); lamp('#ffe8d0', 5, 6, -0.4, 2.3, -2.8); return { sc, cb, ns, p, st }; });
const A2 = set(() => { sky('#f0a070', '#7a8a58'); house(-0.85, -6.4, 1.3, 1.1, '#8a8078', '#5a5450', '#5a5860'); house(0.95, -6.4, 1.5, 1.35, '#fff4e4', '#e86858', '#ffe890'); palm(1.95, -8, 3.4); palm(-1.9, -8.4, 2.8); for (let i = 0; i < 6; i++) bx(0.05, 0.5, 0.05, '#ffffff', 0.02, 0.25, -6.2 + i * 0.35); const m = pp(MAN('#ffffff', { hair: '#5a3a28', pants: '#4868a8' }), 0.42, -4.3, -0.1, 0.13), w = pp(LADY('#ffd048', { hair: '#f0c878', pants: '#ffd048' }), 1.0, -4.2, -0.3, 0.13); const o = pp(AC, -0.92, -4.2, 0.9, 0.08); [m, w, o].forEach(p => p.scale.setScalar(0.88)); const s = Array.from({ length: 7 }, () => star('#fff080', 0, 0, 0, G, 0.1)); lamp('#fff0d0', 6, 5, 0.8, 2.2, -2.9); return { m, w, o, s }; });
const B1 = set(() => { back('#5c3844', '#4c3038'); bx(1.75, 1.75, 0.08, '#c89858', 0, 1.65, -6.2); bx(1.5, 1.5, 0.02, gl('#88a0ac'), 0, 1.65, -6.14); const bl = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) bl.push(sph(0.07, gl('#fff0b0'), s * 0.82, 0.95 + i * 0.35, -6.1)); for (let i = 0; i < 4; i++) bl.push(sph(0.07, gl('#fff0b0'), -0.5 + i * 0.33, 2.46, -6.1)); const p = pp(AC, 0, -4.3, 0, 0.09); const fl = [-1, 1].map(s => { const g = grp(s * 0.95, 0.9, -4.7); cyl(0.12, 0.09, 0.24, '#a8c8d0', 0, 0, 0, g); for (let i = 0; i < 4; i++) { cyl(0.012, 0.012, 0.35, '#5a7a48', -0.09 + i * 0.06, 0.26, 0, g, 6); sph(0.07, i % 2 ? '#a07868' : '#8a6860', -0.12 + i * 0.08, 0.42 + (i % 2) * 0.05, 0, g); } bx(0.5, 0.78, 0.4, '#6a4838', 0, -0.52, 0, 0, g); return g; }); lamp('#ffe8c0', 5, 6, 0, 2.2, -2.9); return { p, bl, fl }; });
const SF = T('代役', '#ffd850', INK, 0.6);
const B2 = set(() => { back('#7898b0', '#c8a878'); bx(2.4, 0.3, 1.1, '#3870b8', 0, 0.15, -4.4); bx(2.42, 0.06, 1.12, '#ffffff', 0, 0.3, -4.4); for (const [x, h] of [[-1.35, 2.0]]) { bx(0.6, h, 0.9, '#a86848', x, h / 2, -5.4); bx(0.7, 0.08, 1.0, '#7a4830', x, h, -5.4); } const p = pp(BU, 0, -4.4, 0, 0.14); const cm = grp(1.08, 0, -4.7, -0.7); for (let i = 0; i < 3; i++) { const a = i * 2.09; const l = cyl(0.02, 0.02, 1.1, '#3a3a44', Math.sin(a) * 0.18, 0.5, Math.cos(a) * 0.18, cm, 8); l.rotation.set(-Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32); } bx(0.26, 0.3, 0.5, '#2c2e38', 0, 1.2, 0, 0, cm); for (const k of [-0.14, 0.16]) { const r = cyl(0.17, 0.17, 0.07, '#4a4e5c', 0, 1.5, k, cm, 24); r.rotation.z = Math.PI / 2; } const ln = cyl(0.08, 0.1, 0.16, '#5a6070', 0, 1.2, 0.32, cm); ln.rotation.x = Math.PI / 2; const w = smoke(6, '#f8ecd8', 0.4); lamp('#fff0d8', 4, 6, 0, 2.2, -2.8); return { p, cm, w }; });
const C1 = set(() => { back('#a86038', '#8a5038'); const ck = clockFace(0.62, 0.45, 1.75, -6.0); const p = pp(AC, -0.35, -4.0, 0.15, 0.06); const pg = Array.from({ length: 9 }, (_, i) => bx(0.26, 0.34, 0.01, i % 2 ? '#f8f0dc' : '#ffe0b0', 0, 0, 0)); const sw = Array.from({ length: 4 }, () => sph(0.035, gl('#a8e8ff'), 0, 0, 0)); lamp('#fff0d8', 4, 6, 0, 2.2, -2.8); return { ck, p, pg, sw }; });
const C2 = set(() => { sky('#70c0d8', '#d8b888'); disc(0.8, gl('#fff0a0'), -2.6, 4.4, -20); palm(1.35, -7, 3.0); palm(-1.6, -8.4, 3.2); bx(4, 0.05, 1.4, gl('#50b8d0'), 0, 0.06, -6.4); const ch = grp(0, 0, -4.4); const sb = bx(0.66, 0.08, 0.9, '#f07048', 0, 0.45, 0.25, 0, ch); const bk = bx(0.66, 0.95, 0.08, '#f07048', 0, 0.88, -0.34, 0, ch); bk.rotation.x = -0.3; for (const s of [-1, 1]) for (const k of [-0.1, 0.6]) bx(0.05, 0.45, 0.05, '#f0e8d8', s * 0.3, 0.22, k, 0, ch); const p = pp(BU, 0, -4.4, 0, 0.13); sit(p, -0.3); p.rotation.x = -0.18; const h = p.userData.head; for (const s of [-1, 1]) bx(0.15, 0.1, 0.03, '#14161c', s * 0.09, 0.27, 0.215, 0, h); bx(0.05, 0.02, 0.03, '#14161c', 0, 0.29, 0.215, 0, h); bx(0.36, 0.5, 0.36, '#c89868', 0.85, 0.25, -4.3); const g = grp(0.85, 0.62, -4.3); cyl(0.09, 0.07, 0.24, gl('#ffb850'), 0, 0, 0, g); cyl(0.012, 0.012, 0.34, '#ff5070', 0.04, 0.14, 0, g, 6).rotation.z = -0.3; const n = [note('#ffffff', 0, 0, 0), note('#fff0a0', 0, 0, 0)]; lamp('#fff0d8', 4, 6, 0, 2.2, -2.8); return { p, n }; });
const D1 = set(() => { bx(15, 18, 0.2, gl('#c86048'), -7.5, 5, -24); bx(15, 18, 0.2, gl('#3888a0'), 7.5, 5, -24); bx(40, 0.05, 50, '#a85040', -20, 0.02, -20); bx(40, 0.05, 50, '#307888', 20, 0.02, -20); const a = pp(AC, -0.52, -4.2, 0.3, 0.08), b = pp(BU, 0.52, -4.2, -0.3, 0.14); const ss = [0, 1, 2, 3, 4, 5].map(() => star('#fff080', 0, 0, 0, G, 0.09)); lamp('#fff0d8', 4, 6, 0, 2.2, -2.8); return { a, b, ss }; });
const D2 = set(() => { sky('#f0b060', '#d89858'); disc(1.3, gl('#fff0b0'), 0.4, 2.0, -20); for (const [x, w, h] of [[-3.6, 2.4, 2.6], [3.4, 2.2, 3.2]]) bx(w, h, 1, '#b86840', x, h / 2, -15); const cc = (x, z, s) => { const g = grp(x, 0, z); cyl(0.13, 0.15, 1.3, '#4c8a58', 0, 0.65, 0, g, 12); sph(0.13, '#4c8a58', 0, 1.3, 0, g); for (const k of [-1, 1]) { const y = 0.65 + (k > 0 ? 0.15 : 0); const h = cyl(0.08, 0.08, 0.34, '#4c8a58', k * 0.2, y, 0, g, 10); h.rotation.z = Math.PI / 2; cyl(0.08, 0.08, 0.4, '#4c8a58', k * 0.36, y + 0.18, 0, g, 10); } g.scale.setScalar(s); }; cc(-1.1, -5.6, 1.15); cc(1.45, -7.0, 1.2); const p = hat(pp({ ...AC, shirt: '#a84838' }, 0.05, -4.0, 0, 0.11)); bx(0.54, 0.4, 0.31, '#5a3c28', 0, 1.24, -0.005, 0, p); bx(0.14, 0.42, 0.01, '#f0e0c0', 0, 1.25, 0.158, 0, p); bx(0.53, 0.07, 0.3, '#3a2418', 0, 0.9, 0, 0, p); bx(0.1, 0.09, 0.02, GOLD, 0, 0.9, 0.16, 0, p); const d = dots(12, ['#fff0c8', '#e8b878'], 0.025); lamp('#fff0d8', 4, 6, 0, 2.2, -2.8); return { p, d }; });
const Y = T('2019', GOLD, INK, 0.8, 110), Y2 = T('1969', '#e24050', '#ffffff', 0.95, 110);
const E1 = set(() => { bx(30, 18, 0.2, gl('#503468'), 0, 5, -24); bx(80, 0.05, 50, '#382848', 0, 0.02, -20); for (const [x, r] of [[-3.4, 3.4], [2.6, 4.0]]) { const q = sph(r, '#3c2850', x, -0.8, -19); q.scale.z = 0.3; } city(-11, [1.5, 2.1, 1.7, 2.4, 1.8, 2.2, 1.5], ['#6a4478', '#7a5088', '#5c3c6c'], '#ffe098', 0.8); palm(-1.15, -6.2, 2.0); palm(1.15, -6.2, 2.2); const b = [beam(-0.7, -9), beam(0.7, -9)]; const cr = car('#40b0b8', 0, -4.6, Math.PI / 2); cr.scale.setScalar(0.85); lamp('#ffd8e8', 5, 7, 0, 2.2, -2.8); return { b, cr }; });
const E2 = set(() => { back('#28284c', '#383860'); bx(2.6, 0.3, 1.2, '#b03040', 0, 0.15, -4.7); const b = [-0.6, 0.6].map(x => { const q = cone(0.62, 3.2, gl('#fff0b8', 0.2), x, 1.7, -5.3); return q; }); const p = [-0.6, 0.6].map((x, i) => { const q = shade(who({ skin: '#5a5690', hair: '#5a5690', shirt: '#5a5690', pants: '#4a4680' }, x, -4.6, i ? -0.2 : 0.2)); bx(0.2, 0.12, 0.2, '#5a5690', 0, 1.5, 0, 0, q); q.position.y = 0.3; q.scale.setScalar(0.9); return q; }); const s = [-0.6, 0.6].map(x => { const q = star(GOLD, x, 2.25, -4.6); q.scale.setScalar(1.6); return q; }); const f = confetti(18, ['#ffd060', '#ffffff', '#ff90a0']); return { b, p, s, f }; });
const TN = T('10部門', GOLD, INK, 0.75);
const F1 = set(() => { back('#702838', '#803040'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(0.24, 3.8, 0.14, i % 2 ? '#a83c4c' : '#902c3c', s * (1.0 + i * 0.24), 1.9, -5.8 + i * 0.05); bx(2.4, 0.85, 0.8, '#f0e0c8', 0, 0.42, -4.4); const ev = Array.from({ length: 10 }, (_, i) => { const g = grp(-0.8 + (i % 5) * 0.4, 1.02 + Math.floor(i / 5) * 0.32, -4.4 - Math.floor(i / 5) * 0.12); bx(0.34, 0.24, 0.02, i === 2 || i === 7 ? '#ffcc48' : '#fffaf0', 0, 0, 0, 0, g); const l = bx(0.24, 0.24, 0.005, '#d8c8a8', 0, 0.12, 0.012, 0, g); l.rotation.z = Math.PI / 4; l.scale.setScalar(0.5); l.position.y = 0.04; sph(0.03, RED, 0, 0.01, 0.02, g); return g; }); const p = confetti(16, ['#ffd060', '#ffffff', '#ff9098']); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { ev, p }; });
const TT = mark('○○○・○○○・○・○○○・○○・○○○○○', PAPER, { w: 1000, h: 140, size: 42, color: INK, sx: 1.98 });
const F2 = set(() => { bx(30, 18, 0.2, gl('#243060'), 0, 5, -24); bx(80, 0.05, 50, '#2c3868', 0, 0.02, -20); stars(24, 2, 7, -20, 10); const b = [beam(-0.8, -9, '#c8d8ff'), beam(0.8, -9, '#c8d8ff')]; bx(1.9, 0.6, 0.8, '#8a5c40', 0, 0.3, -4.4); const bk = grp(0, 0.72, -4.2); bk.rotation.x = 0.45; for (const s of [-1, 1]) { const q = grp(0, 0, 0, 0, bk); q.rotation.z = s * 0.12; bx(0.8, 0.05, 0.75, '#a03048', s * 0.42, -0.03, 0, 0, q); bx(0.74, 0.06, 0.68, '#fff8e8', s * 0.4, 0.02, 0, 0, q); for (let i = 0; i < 4; i++) bx(0.5, 0.01, 0.03, '#a09888', s * 0.4, 0.055, -0.2 + i * 0.13, 0, q); } const cv = grp(0, 1.35, -4.5); const w = [-0.42, -0.14, 0.14, 0.42].map((x, i) => bx(0.22, [0.4, 0.62, 0.5, 0.34][i], 0.12, ['#f08058', '#ffd060', '#58b8c8', '#e06888'][i], x, [0.2, 0.31, 0.25, 0.17][i], 0, 0, cv)); const p = dots(16, ['#fff0a0', '#ffffff'], 0.028); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { b, cv, w, p }; });
const VIEWS = [
  V(A1, '#4a5868', 1.1, 1.0, (c) => { nod(A1.p, 0.28 + Math.sin(c * 1.2) * 0.05, Math.sin(c * 0.8) * 0.12); arms(A1.p, -0.1); A1.p.rotation.y = 0.3; A1.sc.material.color.set(Math.sin(c * 17) > 0.6 ? '#c0c8c4' : '#a8b0b0'); A1.cb.position.x = -0.1 + Math.sin(c * 9) * 0.012; A1.ns.forEach((m, i) => { m.position.y = ((c * 0.5 + i * 0.37) % 1 - 0.5) * 0.68; }); A1.st.forEach((s, i) => { const u = (c * 0.22 + i / 3) % 1; s.position.set(-0.98 + i * 0.36, 2.3 - u * 1.1, -4.3); s.rotation.z = c + i; s.scale.setScalar(1.1 * (1 - u * 0.7)); }); }),
  V(A2, '#f0a070', 1.05, 1.05, (c) => { arms(A2.m, -0.2, -2.6 + Math.sin(c * 5) * 0.25); arms(A2.w, -2.6 - Math.sin(c * 5) * 0.25, -0.2); nod(A2.o, 0.05, Math.sin(c * 1.1) * 0.08); arms(A2.o, -0.15); A2.s.forEach((s, i) => { const u = (c * 0.5 + i * 0.37) % 1; s.position.set(0.2 + ((i * 0.618) % 1) * 1.05, 1.95 + ((i * 0.75) % 1) * 0.4, -4.5); s.rotation.z = c; s.scale.setScalar(Math.sin(u * Math.PI) + 0.001); }); }),
  V(B1, '#5c3844', 1.1, 0.95, (c) => { nod(B1.p, -0.02, Math.sin(c * 1.2) * 0.3); arms(B1.p, -0.2, -2.3 + Math.sin(c * 2.6) * 0.15); B1.p.userData.arms[1].rotation.z = -0.2; B1.bl.forEach((b, i) => { b.material.color.set(i % 5 === 3 && Math.sin(c * 12 + i) > -0.3 ? '#5a4840' : '#fff0b0'); }); }),
  V(B2, '#7898b0', 1.05, 1.05, (c) => { B2.p.position.set(-0.78 + Math.sin(c * 1.3) * 0.08, 0.98 + Math.sin(c * 2.6) * 0.06, -4.45); B2.p.rotation.set(0, 0.15, -1.12 + Math.sin(c * 1.3) * 0.06); B2.p.scale.setScalar(0.8); arms(B2.p, -2.9 + Math.sin(c * 7) * 0.1, -2.6 - Math.sin(c * 7) * 0.1); B2.p.userData.legs[0].rotation.x = -0.5 + Math.sin(c * 6) * 0.15; B2.p.userData.legs[1].rotation.x = 0.35 - Math.sin(c * 6) * 0.15; B2.w.forEach((m, i) => { const u = (c * 0.7 + i / 6) % 1; m.position.set(-1.1 - u * 0.5, 0.9 + (i % 3) * 0.14, -4.8); m.scale.setScalar(0.35 + u * 0.5); m.material.opacity = 0.35 * (1 - u); }); return () => at(SF, 0.55, 2.2, -4.0, (c - 0.7) / 0.25); }),
  V(C1, '#a86038', 1.05, 1.0, (c) => { C1.ck.userData.set(c * 5); nod(C1.p, 0.12, Math.sin(c * 6) * 0.14); arms(C1.p, -2.75 + Math.sin(c * 7) * 0.05, -2.75 - Math.sin(c * 7) * 0.05); C1.p.userData.arms[0].rotation.z = 0.35; C1.p.userData.arms[1].rotation.z = -0.35; fall(C1.pg, c, 0, 0.5, 2.5, -4.8, 3, 0.28); C1.sw.forEach((m, i) => { const u = (c * 1.1 + i * 0.25) % 1, s = i % 2 ? 1 : -1; m.position.set(-0.35 + s * (0.24 + u * 0.2), 1.95 + Math.sin(u * Math.PI) * 0.12, -3.8); }); }),
  V(C2, '#70c0d8', 1.05, 1.05, (c) => { nod(C2.p, -0.05, Math.sin(c * 1.4) * 0.12); arms(C2.p, -0.5, -0.5); C2.p.userData.arms[1].rotation.z = 0.35; C2.n.forEach((n, i) => { const u = (c * 0.3 + i / 2) % 1; n.position.set(-0.75 + i * 1.3 + Math.sin(c * 2 + i) * 0.06, 1.45 + u * 0.6, -4.5); n.scale.setScalar(0.8 * Math.sin(u * Math.PI) + 0.001); }); }),
  V(D1, '#886858', 1.05, 1.05, (c) => { const k = ease(clamp((c - 0.4) / 0.6)); arms(D1.a, -0.2, -0.2 - k * 1.15); arms(D1.b, -0.2 - k * 1.15, -0.2); D1.a.userData.arms[1].rotation.z = k * 0.15; D1.b.userData.arms[0].rotation.z = -k * 0.15; nod(D1.a, 0.05, 0.25); nod(D1.b, -0.03, -0.25); D1.ss.forEach((s, i) => { const u = clamp((c - 1.0) / 0.7), a = i * 1.047; s.position.set(Math.cos(a) * u * 0.42, 1.65 + Math.sin(a) * u * 0.42, -3.7); s.scale.setScalar(u > 0 ? (0.7 + Math.sin(c * 5 + i) * 0.25) : 0.001); }); }),
  V(D2, '#f0b060', 1.05, 1.05, (c) => { arms(D2.p, -0.25, -2.45 + Math.sin(c * 1.6) * 0.08); D2.p.userData.arms[1].rotation.z = -0.1; nod(D2.p, 0.05, Math.sin(c * 1.2) * 0.12); D2.p.rotation.y = Math.sin(c * 0.8) * 0.1; fall(D2.d, c, 0, 0.4, 2.2, -4.6, 3, 0.12); }),
  V(E1, '#503468', 1.2, 1.05, (c) => { E1.b.forEach((b, i) => { b.rotation.z = Math.sin(c * 1.1 + i * 2) * 0.45; }); E1.cr.position.x = -1.5 + c * 0.7; roll(E1.cr, c * 5); return () => { at(Y, -0.6, 2.26, -4.0, (c - 0.4) / 0.3); at(Y2, 0.45, 1.8, -4.0, (c - 1.7) / 0.3); }; }),
  V(E2, '#28284c', 1.2, 1.05, (c) => { E2.p.forEach((p, i) => { const k = ease(clamp((c - 1.0) / 0.6)); arms(p, i ? -0.1 : -0.1 - 0, -0.1); p.userData.arms[i ? 0 : 1].rotation.x = -2.8 * k; }); E2.s.forEach((s, i) => { s.rotation.z = Math.sin(c * 2 + i) * 0.2; s.scale.setScalar(1.5 + Math.sin(c * 4 + i) * 0.15); }); fall(E2.f, c, 0, 0.6, 2.5, -4.9, 2.6, 0.2); }),
  V(F1, '#702838', 1.1, 1.05, (c) => { F1.ev.forEach((g, i) => { const k = easeB((c - 0.2 - i * 0.12) / 0.3); g.scale.setScalar(k); g.rotation.y = Math.sin(c * 1.6 + i) * 0.15; }); fall(F1.p, c, 0, 0.6, 2.5, -4.9, 2.6, 0.2); return () => at(TN, 0, 2.1, -4.0, (c - 1.4) / 0.3); }),
  V(F2, '#243060', 1.15, 1.05, (c) => { F2.b.forEach((b, i) => { b.rotation.z = Math.sin(c * 1.1 + i * 2) * 0.4; }); F2.w.forEach((m, i) => { m.scale.y = easeB((c - 0.4 - i * 0.2) / 0.4); m.position.y = [0.2, 0.31, 0.25, 0.17][i] * m.scale.y; }); F2.cv.position.y = 1.0; rise(F2.p, c, 0, 0.9, -4.3, 1.8, 1.1, 1.1); return () => { pin(TT, 0.63, 3.2); TT.userData.pop((c - 0.5) / 0.3); }; }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['人気は、昔の話', 'となりに、来た夫婦', '落ち目の、俳優', 'いつもの、相棒', 'あせる、毎日', 'マイペースな、相棒', '正反対の、二人', 'もう一度、輝くために', '2019年のアメリカ映画', '二大スターの、初共演', '10部門に、ノミネート', '映画の街の、おとぎ話'];
const SUBS = [
  [1.0, 4.6, 'テレビの、人気者だった男。<br>そのピークは、過ぎていた。'],
  [4.6, 9.0, 'ある日、となりに越してきた<br>いま一番、輝いている夫婦。'],
  [9.2, 13.2, '主人公は、落ち目の俳優。<br>映画スターに、なりたい。'],
  [13.2, 17.0, 'そばには、いつも相棒がいる。<br>危ない場面の、代役をする男。'],
  [17.2, 21.0, '業界は、どんどん変わっていく。<br>俳優は、神経をすりへらす。'],
  [21.0, 25.0, 'でも、相棒はあわてない。<br>いつも、自分らしいまま。'],
  [25.2, 29.0, '性格は、まるで正反対。<br>それでも、固い友情で結ばれる。'],
  [29.0, 33.0, '俳優は、もう一度輝くため<br>外国の西部劇に、出ると決める。'],
  [33.2, 37.4, '2019年の、アメリカ映画。<br>描くのは、1969年の映画の街。'],
  [37.4, 41.8, 'ディカプリオと、ブラピが<br>初めて、共演した作品。'],
  [42.2, 45.6, '監督は、タランティーノ。<br>アカデミー賞、10部門の候補に。'],
  [45.6, 49.0, 'タイトルは、英語の昔々に<br>映画の街の名前を、足した言葉。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ワンス・アポン・ア・<br>タイム・イン・ハリウッド。'],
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
    id: 'q316', v2: true, answer: 'ワンス・アポン・ア・タイム・イン・ハリウッド',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 31610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'テレビの、人気者だった男。そのピークは、過ぎていた。': 'テレビの、にんきものだったおとこ。そのピークは、すぎていた。', 'ある日、となりに越してきたいま一番、輝いている夫婦。': 'あるひ、となりにこしてきた、いまいちばん、かがやいているふうふ。', '主人公は、落ち目の俳優。映画スターに、なりたい。': 'しゅじんこうは、おちめのはいゆう。えいがスターに、なりたい。', 'そばには、いつも相棒がいる。危ない場面の、代役をする男。': 'そばには、いつもあいぼうがいる。あぶないばめんの、だいやくをするおとこ。', '業界は、どんどん変わっていく。俳優は、神経をすりへらす。': 'ぎょうかいは、どんどんかわっていく。はいゆうは、しんけいをすりへらす。', 'でも、相棒はあわてない。いつも、自分らしいまま。': 'でも、あいぼうはあわてない。いつも、じぶんらしいまま。', '性格は、まるで正反対。それでも、固い友情で結ばれる。': 'せいかくは、まるでせいはんたい。それでも、かたいゆうじょうでむすばれる。', '俳優は、もう一度輝くため外国の西部劇に、出ると決める。': 'はいゆうは、もういちどかがやくため、がいこくのせいぶげきに、でるときめる。', '2019年の、アメリカ映画。描くのは、1969年の映画の街。': 'にせんじゅうきゅうねんの、アメリカえいが。えがくのは、せんきゅうひゃくろくじゅうきゅうねんの、えいがのまち。', 'ディカプリオと、ブラピが初めて、共演した作品。': 'ディカプリオと、ブラピが、はじめて、きょうえんしたさくひん。', '監督は、タランティーノ。アカデミー賞、10部門の候補に。': 'かんとくは、タランティーノ。アカデミーしょう、じゅうぶもんのこうほに。', 'タイトルは、英語の昔々に映画の街の名前を、足した言葉。': 'タイトルは、えいごのむかしむかしに、えいがのまちのなまえを、たしたことば。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、ワンス・アポン・ア・タイム・イン・ハリウッド。': 'こたえは、ワンスアポンアタイム・イン・ハリウッド。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\nテレビの人気者だった男に、仕事がこなくなってきた。そんなある日、となりの家に、いま一番輝いている夫婦が引っ越してくる。主人公は、もう一度輝きたい落ち目の俳優。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'UNEXT', '洋画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'ワンス・アポン・<br>ア・タイム・<br>イン・ハリウッド', info: 'Prime Video・U-NEXT｜映画・161分', answerSize: 112 });
