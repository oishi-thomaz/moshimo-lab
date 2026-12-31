import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #324 キャプテン・マーベル（映画・アメリカ・2019年3月15日 日本公開・124分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/kiyaputenmaberu（定額：Disney Plus）と Filmarks の配信欄（ディズニープラス 見放題）で2026/12/31確認。
//   Filmarks 3.8・レビュー109,811件 filmarks.com/movies/60412）
// 確かめた事実（2026/12/31）：
//   ・eiga.com/movie/90120/：マーベルの映画シリーズで初めて女性ヒーローが単独で主役。舞台はアベンジャーズ結成以前の1990年代。1995年、ビデオショップに空からひとりの女性が落ちてくる。
//     驚異的な力を持つが、身に覚えのない記憶のフラッシュバックに悩まされる。記憶に隠された秘密を狙って正体不明の敵が現れる。主演 ブリー・ラーソン
//   ・marvel.disney.co.jp/movie/captain-marvel：過去の記憶を失い、強大な力を得た戦士。自在に姿を変える敵に狙われる。何度も立ち上がる
//   ・ja.wikipedia.org キャプテン・マーベル (映画)：地球で捜査官と出会い、記憶を手がかりに空軍基地の施設へ向かう。猫が同行する。ポケベルが出てくる
// 構成：1 空から落ちてきた・とんでもない力 → 2 昔をおぼえていない・くり返す夢 → 3 レンタルビデオとポケベルの時代・化ける敵 → 4 捜査官と猫・自分は何者か → 5 2019年・主演・ヒーローチームの前の話 → 6 決め手：女性が単独で主役・英語で船長
// 記憶の真相・敵の事情・猫のこと・結末は言わない。人物名は出さない。衣装の色とマーク・髪型・ロゴ・ポスターの構図・俳優の顔は使わない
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
const HER = LADY('#7c58b0', { hair: '#6a3c28', pants: '#3c3458' }), AG = MAN('#4c5868', { hair: '#1c1a1c', skin: '#94684c', pants: '#2c3444' });
const her = (x, z, ry = 0) => { const p = pp({ ...HER, skirt: false }, x, z, ry, 0.08); return p; };
const tree = (x, z, s = 1) => { cyl(0.08 * s, 0.11 * s, 0.7 * s, '#7a5a44', x, 0.35 * s, z); sph(0.5 * s, '#4c8c60', x, 1.05 * s, z); };
const cloud = (x, y, z, s) => { for (let i = 0; i < 4; i++) sph((0.6 + (i % 2) * 0.25) * s, gl('#ffffff'), x + (i - 1.5) * 0.65 * s, y + (i % 2) * 0.2 * s, z); };
const spark = (n, cols) => Array.from({ length: n }, (_, i) => bx(0.03, 0.2, 0.01, gl(cols[i % cols.length]), 0, 0, 0));
const cat = (x, y, z, s = 1, c = '#8c98ac', w = '#f4f6fa') => { const g = grp(x, y, z); const b = sph(0.24, c, 0, 0.24, -0.06, g); b.scale.set(0.95, 1.15, 0.9); sph(0.15, w, 0, 0.22, 0.09, g); const h = grp(0, 0.6, 0.04, 0, g); sph(0.2, c, 0, 0, 0, h).scale.set(1.12, 0.92, 0.9); for (const k of [-1, 1]) { const e = cone(0.075, 0.16, c, k * 0.13, 0.2, 0, 4, h); e.rotation.z = -k * 0.2; sph(0.036, '#1c1a1c', k * 0.08, 0.03, 0.165, h); sph(0.01, gl('#ffffff'), k * 0.08 + 0.012, 0.045, 0.2, h); for (let i = 0; i < 2; i++) bx(0.14, 0.008, 0.008, '#fff8ec', k * 0.17, -0.05 - i * 0.035, 0.15, 0, h); sph(0.065, w, k * 0.09, 0.05, 0.16, g); } sph(0.05, w, 0, -0.06, 0.16, h); sph(0.02, '#e07078', 0, -0.035, 0.205, h); const t = grp(0.16, 0.12, -0.18, 0, g); for (let i = 0; i < 6; i++) sph(0.05, i > 4 ? w : c, 0.06 + i * 0.045, i * i * 0.014, 0, t); g.userData = { h, t }; g.scale.setScalar(s); return g; };
const plane = (x, y, z, c, s = 1) => { const g = grp(x, y, z); const f = cyl(0.13, 0.16, 1.3, c, 0, 0, 0, g, 18); f.rotation.x = Math.PI / 2; const n = cone(0.13, 0.4, '#e8ecf4', 0, 0, 0.85, 18, g); n.rotation.x = Math.PI / 2; const k = sph(0.12, '#3c78a8', 0, 0.12, 0.3, g); k.scale.set(0.8, 0.8, 1.8); for (const q of [-1, 1]) { const w = bx(0.75, 0.035, 0.4, c, q * 0.45, 0, -0.1, 0, g); w.rotation.y = q * 0.45; const t = bx(0.32, 0.03, 0.2, c, q * 0.22, 0.02, -0.58, 0, g); t.rotation.y = q * 0.4; } bx(0.03, 0.34, 0.26, c, 0, 0.2, -0.55, 0, g); const fi = cone(0.1, 0.5, gl('#ffb050'), 0, 0, -0.9, 14, g); fi.rotation.x = -Math.PI / 2; g.userData.f = fi; g.scale.setScalar(s); return g; };
const A1 = set(() => { sky('#4c78c0', '#6c9870'); cloud(-4.5, 6.5, -20, 1.2); cloud(4.8, 8.2, -20, 1.0); for (let i = 0; i < 5; i++) { const x = -2.4 + i * 1.2; bx(1.0, 0.8 + (i % 2) * 0.3, 0.9, ['#e8c890', '#c88870', '#a8b8c8'][i % 3], x, 0.45, -8.4); bx(1.08, 0.08, 1.0, '#6c5450', x, 0.88 + (i % 2) * 0.3, -8.4); bx(0.5, 0.3, 0.03, gl('#fff0b0'), x, 0.5, -7.93); } tree(-1.5, -6.6, 0.8); tree(1.55, -6.6, 0.8); const p = grp(0, 0, -4.8); const q = her(0, 0, 0); p.add(q); q.position.set(0, -1.1, 0); const tr = Array.from({ length: 9 }, (_, i) => sph(0.26 - i * 0.022, gl(['#fff0a0', '#ffb850', '#ff8050'][Math.min(2, Math.floor(i / 3))], 0.6 - i * 0.055), 0, 0, 0)); const ls = Array.from({ length: 8 }, () => bx(0.02, 0.7, 0.02, gl('#ffffff', 0.55), 0, 0, 0)); const im = ring(0.5, 0.025, gl('#fff0c0', 0.7), 0, 0.12, -4.8); im.rotation.x = Math.PI / 2; lamp('#fff0d8', 6, 6, 0, 2.2, -2.8); return { p, q, tr, ls, im }; });
const A2 = set(() => { back('#d8883c', '#b86c30'); disc(1.25, gl('#f0b060'), 0, 1.5, -6.8); const cr = cyl(0.95, 1.05, 0.12, '#7c4c34', 0, 0.06, -4.5, G, 30); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const r = sph(0.12 + (i % 3) * 0.03, '#94603f', Math.cos(a) * 1.05, 0.1, -4.5 + Math.sin(a) * 0.7); r.scale.y = 0.8; } const p = her(0, -4.5, 0); const hs = p.userData.arms.map(a => sph(0.15, gl('#fff0a0', 0.75), 0, -0.64, 0, a)); const rg = [0, 1, 2].map(() => ring(0.5, 0.02, gl('#fff4c0', 0.8), 0, 1.25, -4.9)); const L = lamp('#ffe080', 5, 6, 0, 1.4, -3.6); lamp('#fff0e0', 4, 6, 0, 2.3, -2.8); return { p, hs, rg, L }; });
const B1 = set(() => { back('#4c5478', '#3c4464'); const p = her(-0.05, -4.4, 0); const al = grp(0.1, 0, 0); const ps = [[-0.92, 2.05], [0.95, 2.1], [-0.98, 1.3], [0.98, 1.35]].map(([x, y], i) => { const g = grp(x, y, -4.8); bx(0.52, 0.6, 0.03, '#f4f0e8', 0, 0, 0, 0, g); bx(0.42, 0.42, 0.02, '#98a0b8', 0, 0.05, 0.02, 0, g); const q = T('？', '#98a0b8', '#ffffff', 0.32, 110); return g; }); lamp('#e8e8ff', 6, 6, 0, 2.2, -2.8); return { p, ps }; });
const QB = [0, 1, 2, 3].map(() => T('？', '#6c7698', '#ffffff', 0.5, 110));
const B2 = set(() => { back('#5c4078', '#4a3464'); const p = her(0, -4.3, 0); p.position.y = -0.55; const bb = grp(0, 2.12, -4.7); for (const [x, y, r] of [[-0.62, 0, 0.36], [0, 0.08, 0.46], [0.62, 0, 0.36], [-0.3, -0.12, 0.36], [0.32, -0.12, 0.36]]) sph(r, gl('#f4ecff'), x, y, -0.2, bb).scale.z = 0.15; sph(0.07, gl('#f4ecff'), -0.42, -0.58, -0.1, bb); const pl = plane(0, 2.12, -4.45, '#8090a8', 0.55); pl.rotation.y = 1.2; const sn = grp(0.45, 2.3, -4.6); disc(0.11, gl('#ffb050'), 0, 0, 0, sn); lamp('#f0e0ff', 5, 6, 0, 2.2, -2.8); return { p, bb, pl }; });
const C1 = set(() => { room(6, 8, '#d86878', '#8c5868', -6.4); for (let r = 0; r < 3; r++) { bx(2.8, 0.06, 0.45, '#f0e0c8', 0, 0.95 + r * 0.55, -6.0); for (let k = 0; k < 13; k++) bx(0.13, 0.4, 0.3, ['#3c5c98', '#f0b840', '#2c2c38', '#58a890', '#e87848'][(k * 2 + r) % 5], -1.25 + k * 0.208, 1.18 + r * 0.55, -5.95); } bx(2.3, 0.72, 0.8, '#5c4458', 0, 0.36, -4.5); const v = grp(-0.42, 1.12, -4.3); bx(0.92, 0.54, 0.14, '#24242c', 0, 0, 0, 0, v); bx(0.5, 0.26, 0.02, '#f4e8d0', 0, 0.06, 0.08, 0, v); const rl = [-0.27, 0.27].map(x => { const w = cyl(0.11, 0.11, 0.02, '#f0f0f0', x, -0.02, 0.08, v, 20); w.rotation.x = Math.PI / 2; const g = grp(x, -0.02, 0.1, 0, v); for (let i = 0; i < 3; i++) bx(0.03, 0.17, 0.01, '#24242c', 0, 0, 0, 0, g).rotation.z = i * Math.PI / 3; return g; }); const pg = grp(0.62, 1.05, -4.2); bx(0.52, 0.36, 0.16, '#2c3440', 0, 0, 0, 0, pg); const sc = bx(0.4, 0.13, 0.02, gl('#a0d890'), 0, 0.06, 0.085, 0, pg); for (let i = 0; i < 3; i++) bx(0.08, 0.05, 0.02, '#8c98a8', -0.12 + i * 0.12, -0.09, 0.085, 0, pg); const wv = [0, 1].map(() => ring(0.25, 0.015, gl('#ffffff', 0.7), 0.62, 1.05, -4.35)); lamp('#fff0e0', 6, 6, 0, 2.2, -2.8); return { v, rl, pg, sc, wv }; });
const C2 = set(() => { back('#2c5c58', '#244c48'); const ms = [-0.95, 0, 0.95].map((x, i) => { const p = pp([MAN('#c87850', { hair: '#5a4030' }), LADY('#e0c060', { hair: '#8c5c38' }), MAN('#5c88b8', { hair: '#9a9a9a' })][i], x, -4.8 + (i === 1 ? 0.35 : 0), -x * 0.25, 0.1); return p; }); const sh = shade(who({ skin: '#102824', hair: '#102824', shirt: '#102824', pants: '#102824' }, 0, -5.9, 0)); sh.scale.set(1.75, 1.32, 1); const ey = [-1, 1].map(s => { const e = bx(0.07, 0.035, 0.02, gl('#d0ff60'), s * 0.09, 0.26, 0.2, 0, sh.userData.head); e.rotation.z = s * 0.3; return e; }); const mk = mask('#f4e4d0', 0, 1.74, -4.02, true); mk.scale.setScalar(0.85); lamp('#f0fff8', 5, 6, 0, 2.2, -2.8); return { ms, mk, sh }; });
const D1 = set(() => { sky('#f0b878', '#a08468'); city(-13, [2.2, 2.8, 2.0, 3.0, 2.4, 2.6, 2.0], ['#c89070', '#b88064', '#d09c7c'], '#fff0c0', 1.1); bx(1.05, 0.85, 0.7, '#8c5c44', 0.62, 0.43, -4.3); const ct = cat(0.62, 0.86, -4.25, 1.35); const a = suit(pp(AG, -0.5, -4.4, 0.35, 0.1), '#2c3444'); const bd = grp(-0.08, 1.38, -3.95); bx(0.28, 0.2, 0.03, '#2c2430', 0, 0, 0, 0, bd); star(GOLD, 0, 0, 0.02, bd, 0.08); lamp('#fff0dc', 6, 6, 0, 2.2, -2.8); return { ct, a, bd }; });
const D2 = set(() => { bx(30, 18, 0.2, gl('#e89868'), 0, 5, -24); bx(80, 0.05, 50, '#9c8878', 0, 0.02, -20); const hg = grp(0, 0, -8); const ar = add(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 2.4, 30, 1, false, -Math.PI / 2, Math.PI), M('#8c98a0')), 0, 0.5, 0, 0, hg); ar.rotation.x = Math.PI / 2; ar.rotation.y = 0; ar.rotation.z = Math.PI; bx(2.9, 1.8, 0.05, '#3c4450', 0, 0.9, 1.25, 0, hg); const pl = plane(0.45, 0.95, -5.7, '#a8b4c0', 0.95); pl.rotation.y = -0.6; pl.userData.f.visible = false; for (const s of [-1, 1]) cyl(0.03, 0.03, 0.8, '#4c5460', 0.45 + s * 0.2, 0.42, -5.7); const p = her(-0.62, -4.3, 0.7); const fg = grp(1.15, 0, -6.4); cyl(0.025, 0.03, 2.6, '#e8ecf0', 0, 1.3, 0, fg, 8); const wv = Array.from({ length: 6 }, (_, i) => bx(0.1, 0.34, 0.02, i % 2 ? '#f0f0f0' : '#e07048', 0.06 + i * 0.1, 2.38, 0, 0, fg)); lamp('#fff0e0', 5, 6, 0, 2.2, -2.8); return { p, pl, wv }; });
const Y = T('2019', GOLD, INK, 0.95, 110);
const E1 = set(() => { back('#2c5088', '#244474'); disc(1.3, gl('#4070b0'), 0, 1.55, -6.8); bx(2.0, 0.6, 0.8, '#1c3458', 0, 0.3, -4.5); const s = slate(-0.38, 1.12, -4.2, 0.2); s.scale.setScalar(1.35); const r = reel(0.68, 1.12, -4.4, 0.42, '#24447c'); const cf = confetti(18, ['#ffd860', '#ffffff', '#ff9080']); lamp('#f0f4ff', 6, 6, 0, 2.2, -2.8); return { s, r, cf }; });
const E2 = set(() => { bx(30, 18, 0.2, gl('#30285c'), 0, 5, -24); bx(80, 0.05, 50, '#3c3468', 0, 0.02, -20); stars(30, 2, 7.5, -20, 12); const ps = [-1.35, -0.8, 0, 0.8, 1.35].map((x, i) => { const p = shade(who({ skin: '#8c80d8', hair: '#8c80d8', shirt: '#8c80d8', pants: '#8c80d8' }, x, -6.4 + (i === 2 ? 0.4 : 0), 0)); p.scale.setScalar(0.92); return p; }); const cl = clockFace(0.62, 0, 1.55, -4.2); cl.scale.setScalar(0.62); const ar = grp(0, 1.55, -4.05); ar.scale.setScalar(0.62); const a = add(new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.035, 8, 40, Math.PI * 1.5), gl('#ffd860')), 0, 0, 0, 0, ar); const h = cone(0.12, 0.22, gl('#ffd860'), 0.78, -0.03, 0, 4, ar); h.rotation.z = Math.PI; lamp('#f0e8ff', 6, 6, 0, 2.2, -2.8); return { ps, cl, ar }; });
const F1 = set(() => { back('#c84858', '#a83848'); for (let i = 0; i < 14; i++) { const q = bx(0.13, 7, 0.02, gl('#dc6470'), 0, 1.45, -6.85); q.rotation.z = i * Math.PI / 14; } cyl(0.62, 0.72, 0.5, '#f4e8d0', 0, 0.25, -4.5, G, 34); cyl(0.64, 0.64, 0.05, GOLD, 0, 0.51, -4.5, G, 34); const p = her(0, -4.5, 0); p.position.y = 0.28; p.scale.setScalar(0.88); const cp = bx(0.62, 1.0, 0.03, '#f0b840', 0, 0.98, -0.2, 0, p); const st = [0, 1, 2, 3, 4].map(i => star('#fff0a0', 0, 0, 0, G, 0.13)); lamp('#fff4e0', 7, 6, 0, 2.3, -2.8); return { p, cp, st }; });
const TT = T('○○○○○・○○○○', PAPER, INK, 1.3, 84);
const F2 = set(() => { sky('#58a8d8', '#2c70a0'); cloud(-4, 6.6, -20, 1.0); cloud(4.5, 5.4, -20, 0.8); const w = Array.from({ length: 3 }, (_, k) => { const g = grp(0, 0.35 + k * 0.05, -5.8 + k * 0.9); for (let i = 0; i < 9; i++) { const q = sph(0.32, ['#3c88b8', '#4898c8', '#58a8d8'][k], -2 + i * 0.5, 0, 0, g); q.scale.set(1, 0.7, 0.5); } return g; }); const wh = grp(0, 1.45, -4.3); ring(0.5, 0.06, '#a86c3c', 0, 0, 0, wh); ring(0.24, 0.035, '#c88850', 0, 0, 0, wh); for (let i = 0; i < 4; i++) bx(1.42, 0.06, 0.05, '#c08048', 0, 0, 0, 0, wh).rotation.z = i * Math.PI / 4; cyl(0.1, 0.1, 0.12, GOLD, 0, 0, 0, wh, 18).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) sph(0.055, '#e0b070', Math.cos(i * Math.PI / 4) * 0.72, Math.sin(i * Math.PI / 4) * 0.72, 0, wh); lamp('#fff8e8', 6, 6, 0, 2.2, -2.8); return { w, wh }; });
const VIEWS = [
  V(A1, '#4c78c0', 1.1, 1.05, (c) => { const u = clamp((c + 0.5) / 4.6), y = 2.05 - u * 0.75; A1.p.position.set(0.25 - u * 0.35, y, -4.7); A1.p.rotation.z = 2.3 + Math.sin(c * 2.2) * 0.12; A1.q.userData.arms.forEach((a, i) => { a.rotation.x = -0.4; a.rotation.z = (i ? 1 : -1) * (1.5 + Math.sin(c * 8 + i) * 0.25); }); A1.q.userData.legs.forEach((l, i) => { l.rotation.x = (i ? 1 : -1) * 0.35 + Math.sin(c * 7 + i * 2) * 0.15; }); A1.tr.forEach((m, i) => { m.position.set(0.3 - u * 0.35 + i * 0.075, y + 0.25 + i * 0.17, -5.0); }); A1.ls.forEach((m, i) => { const v = (c * 1.6 + i * 0.618) % 1; m.position.set((i % 2 ? 1 : -1) * (0.65 + ((i * 0.37) % 1) * 0.65), 0.7 + v * 2.2, -5.2); }); A1.im.scale.setScalar(0.9 + Math.sin(c * 4) * 0.12); }),
  V(A2, '#d8883c', 1.1, 1.0, (c) => { const k = ease(clamp((c - 0.1) / 0.9)); A2.p.position.y = -0.35 + k * 0.42; nod(A2.p, 0.35 * (1 - k), Math.sin(c * 1.5) * 0.15 * k); arms(A2.p, -0.5 * k, -0.5 * k); A2.p.userData.arms[0].rotation.z = -0.65 * k; A2.p.userData.arms[1].rotation.z = 0.65 * k; A2.hs.forEach((h, i) => h.scale.setScalar(k * (1 + Math.sin(c * 9 + i) * 0.18) + 0.001)); A2.L.intensity = 2 + k * 5 + Math.sin(c * 9); A2.rg.forEach((r, i) => { const u = (c * 0.6 + i / 3) % 1; r.scale.setScalar(0.5 + u * 1.7); r.material.opacity = 0.7 * (1 - u) * k; }); }),
  V(B1, '#4c5478', 1.15, 1.0, (c) => { arms(B1.p, -0.2, -2.35); B1.p.userData.arms[1].rotation.z = -0.35; nod(B1.p, 0.12, Math.sin(c * 1.5) * 0.35); B1.ps.forEach((g, i) => { g.position.y = [2.05, 2.1, 1.3, 1.35][i] + Math.sin(c * 1.6 + i * 1.4) * 0.05; g.rotation.z = Math.sin(c * 1.2 + i) * 0.1; }); return () => QB.forEach((q, i) => { const g = B1.ps[i].position; at(q, g.x, g.y + 0.05, -4.6, (c - 0.3 - i * 0.3) / 0.25); }); }),
  V(B2, '#5c4078', 1.15, 1.0, (c) => { nod(B2.p, -0.2, Math.sin(c * 1.3) * 0.12); B2.bb.scale.setScalar(easeB((c + 0.05) / 0.4)); B2.pl.position.set(Math.sin(c * 0.9 - 0.6) * 0.42, 2.12 + Math.sin(c * 2.2) * 0.05, -4.4); B2.pl.rotation.z = Math.sin(c * 1.6) * 0.15; B2.pl.userData.f.scale.y = 1 + Math.sin(c * 20) * 0.2; }),
  V(C1, '#d86878', 1.05, 1.0, (c) => { C1.rl.forEach(g => { g.rotation.z = -c * 2; }); C1.v.rotation.z = Math.sin(c * 1.6) * 0.04; const b = Math.max(0, Math.sin(c * 4)); C1.pg.rotation.z = Math.sin(c * 40) * 0.05 * (b > 0.3 ? 1 : 0); C1.sc.material.color.set(b > 0.3 ? '#d0ffb0' : '#80a878'); C1.wv.forEach((r, i) => { const u = (c * 0.9 + i / 2) % 1; r.scale.setScalar(0.9 + u * 1.3); r.material.opacity = 0.7 * (1 - u); }); }),
  V(C2, '#2c5c58', 1.1, 1.0, (c) => { C2.ms.forEach((p, i) => { nod(p, 0.03, Math.sin(c * 1.6 + i * 2) * 0.35); }); C2.sh.position.y = 0.1 + Math.sin(c * 1.4) * 0.05; const k = ease(clamp((c - 0.7) / 0.7)); C2.mk.position.set(lerp(0, 0.52, k), lerp(1.76, 1.35, k), -3.95); C2.mk.rotation.z = -k * 0.4; }),
  V(D1, '#f0b878', 1.05, 1.05, (c) => { D1.ct.userData.h.rotation.y = Math.sin(c * 1.3) * 0.35; D1.ct.userData.h.rotation.z = Math.sin(c * 1.7) * 0.1; D1.ct.userData.t.rotation.z = Math.sin(c * 3) * 0.25; arms(D1.a, -0.1, -1.25); nod(D1.a, 0.05, 0.25 + Math.sin(c * 1.2) * 0.2); D1.bd.position.y = 1.38 + Math.sin(c * 2) * 0.02; }),
  V(D2, '#e89868', 1.05, 1.05, (c) => { nod(D2.p, -0.05, 0.1 + Math.sin(c * 1.1) * 0.2); arms(D2.p, -0.2, -0.2); D2.wv.forEach((m, i) => { m.position.z = Math.sin(c * 4 - i * 0.8) * 0.06; }); D2.pl.position.y = 0.95; return () => at(QB[0], -0.62, 2.42, -4.0, (c - 1.6) / 0.25); }),
  V(E1, '#2c5088', 1.15, 1.05, (c) => { E1.s.userData.clap(c); E1.r.rotation.z = -c * 1.2; fall(E1.cf, c, 0, 0.8, 2.6, -5.0, 2.6, 0.2); return () => at(Y, 0, 2.2, -4.2, (c - 0.7) / 0.3); }),
  V(E2, '#30285c', 1.2, 1.05, (c) => { E2.cl.userData.set(-c * 5); E2.ar.rotation.z = c * 1.2; E2.ps.forEach((p, i) => { p.position.y = 0.05 + Math.sin(c * 1.6 + i) * 0.03; }); }),
  V(F1, '#c84858', 1.05, 1.05, (c) => { arms(F1.p, 0, 0); F1.p.userData.arms[0].rotation.z = -0.75; F1.p.userData.arms[1].rotation.z = 0; F1.p.userData.arms[1].rotation.x = -2.9 + Math.sin(c * 3) * 0.08; F1.cp.rotation.x = -0.25 + Math.sin(c * 3.2) * 0.08; nod(F1.p, -0.08, Math.sin(c * 1.4) * 0.15); F1.st.forEach((s, i) => { const a = c * 0.9 + i * 1.257; s.position.set(Math.cos(a) * 1.0, 1.55 + Math.sin(a) * 0.72, -5.2); s.rotation.z = c; }); }),
  V(F2, '#58a8d8', 1.1, 1.1, (c) => { F2.wh.rotation.z = Math.sin(c * 1.4) * 0.8; F2.w.forEach((g, k) => { g.position.x = Math.sin(c * 1.5 + k * 1.3) * 0.18; g.position.y = 0.4 + k * 0.05 + Math.sin(c * 2 + k) * 0.05; }); return () => at(TT, 0, 2.38, -4.0, (c - 0.5) / 0.3); }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['空から、落ちてきた人', 'とんでもない、力', '思い出せない、過去', 'くり返す、なぞの景色', 'ビデオと、ポケベルの時代', 'だれにでも、化ける敵', '相棒は、捜査官と猫', '手がかりは、空軍基地', '2019年の、アメリカ映画', 'あのチームが、できる前', 'シリーズ初の、女性単独主役', 'タイトルは、ヒーローの名前'];
const SUBS = [
  [1.0, 4.6, 'ある日、空から<br>一人の女性が、落ちてきた。'],
  [4.6, 9.0, 'それでも、彼女は立ち上がる。<br>体には、とんでもない力。'],
  [9.2, 13.2, 'でも、彼女は<br>昔のことを、おぼえていない。'],
  [13.2, 17.0, '頭に、何度もうかぶのは<br>身におぼえのない、景色。'],
  [17.2, 21.0, '街には、レンタルビデオ店。<br>連絡は、ポケベルの時代。'],
  [21.0, 25.0, '敵は、だれにでも化けられる。<br>となりの人も、あやしい。'],
  [25.2, 29.0, '出会ったのは、一人の捜査官。<br>それと、一匹の猫。'],
  [29.0, 33.0, '手がかりは、空軍の基地に。<br>自分は、いったい何者なのか。'],
  [33.2, 37.4, '2019年の、アメリカ映画。<br>主演は、ブリー・ラーソン。'],
  [37.4, 41.8, 'アベンジャーズが、できる前。<br>1990年代の、物語。'],
  [42.2, 45.6, 'マーベルの、映画シリーズで<br>初めて、女性が単独の主役。'],
  [45.6, 49.0, 'タイトルは、主人公の名前。<br>前半は、英語で船長のこと。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>キャプテン・マーベル。'],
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
    id: 'q324', v2: true, answer: 'キャプテン・マーベル',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 32410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある日、空から一人の女性が、落ちてきた。': 'あるひ、そらから、ひとりのじょせいが、おちてきた。', 'それでも、彼女は立ち上がる。体には、とんでもない力。': 'それでも、かのじょはたちあがる。からだには、とんでもないちから。', 'でも、彼女は昔のことを、おぼえていない。': 'でも、かのじょは、むかしのことを、おぼえていない。', '頭に、何度もうかぶのは身におぼえのない、景色。': 'あたまに、なんどもうかぶのは、みにおぼえのない、けしき。', '街には、レンタルビデオ店。連絡は、ポケベルの時代。': 'まちには、レンタルビデオてん。れんらくは、ポケベルのじだい。', '敵は、だれにでも化けられる。となりの人も、あやしい。': 'てきは、だれにでもばけられる。となりのひとも、あやしい。', '出会ったのは、一人の捜査官。それと、一匹の猫。': 'であったのは、ひとりのそうさかん。それと、いっぴきのねこ。', '手がかりは、空軍の基地に。自分は、いったい何者なのか。': 'てがかりは、くうぐんのきちに。じぶんは、いったいなにものなのか。', '2019年の、アメリカ映画。主演は、ブリー・ラーソン。': 'にせんじゅうきゅうねんの、アメリカえいが。しゅえんは、ブリー・ラーソン。', 'アベンジャーズが、できる前。1990年代の、物語。': 'アベンジャーズが、できるまえ。せんきゅうひゃくきゅうじゅうねんだいの、ものがたり。', 'マーベルの、映画シリーズで初めて、女性が単独の主役。': 'マーベルの、えいがシリーズで、はじめて、じょせいがたんどくのしゅやく。', 'タイトルは、主人公の名前。前半は、英語で船長のこと。': 'タイトルは、しゅじんこうのなまえ。ぜんはんは、えいごで、せんちょうのこと。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、キャプテン・マーベル。': 'こたえは、キャプテン・マーベル。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\nある日、空から一人の女性が落ちてきた。体には、とんでもない力。なのに、昔のことをほとんど覚えていない。くり返し見る、身におぼえのない景色。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', 'ヒーロー映画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'キャプテン・<br>マーベル', info: 'Disney+｜アメリカ映画・124分', answerSize: 130 });
