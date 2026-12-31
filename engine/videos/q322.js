import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #322 ひまわりの約束（曲・秦 基博・2014年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/31）：
//   ・日本レコード協会のストリーミング認定 プラチナ（1億回以上。2024年6月度。riaj.or.jp/data/st/search/ の認定データ「ひまわりの約束」、トラック・秦 基博・配信開始 2017-04-01）
//   ・ja.wikipedia.org ひまわりの約束：秦基博の17枚目のシングル。2014年8月6日発売。3DCGアニメ映画の主題歌。フル配信で100万ダウンロードの認定
//   ・歌詞との重なり（tools/lyric-check.py、j-lyric.net/artist/a04c9d1/l032376.html）：曲名と文法の切れ端だけ
// 物語：曲が描く状況（いつも支えてくれる大切な相手に、自分も何かを返したい気持ち）を、絆創膏・寝坊・坂道・料理・庭の種の場面で自分の言葉で作り直したもの（場面の細部は創作）。歌詞の言葉・言い回しは使わない
//   音源・ジャケット・MV の映像や設定・歌手の見た目・映画のキャラクターや絵は使わない。人と街は汎用の3D
// 構成：1 ころんで帰った日・絆創膏 → 2 たよりない青年・飛んでくる親友 → 3 坂道の影・くだらない話 → 4 お礼は大失敗・庭に種をまく → 5 2014年・アニメ映画の主題歌・1億回・男性ソロ → 6 決め手：夏の花・指切りでかわすもの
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
const ME = MAN('#58a0c8', { hair: '#4a3024', pants: '#5a5c6c' }), PAL = MAN('#f0a040', { hair: '#24201e', pants: '#3c5a4c' });
const smile = (p) => { const m = add(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 16, Math.PI), M('#a8504a')), 0, 0.14, 0.198, 0, p.userData.head); m.rotation.z = Math.PI; return p; };
const plaster = (x, y, z, k = 1, par = G) => { const g = grp(x, y, z, 0, par); const L = '#f0c090'; bx(0.6, 0.24, 0.04, L, 0, 0, 0, 0, g); for (const s of [-1, 1]) { const c = cyl(0.12, 0.12, 0.04, L, s * 0.3, 0, 0, g, 22); c.rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) sph(0.012, '#c89060', s * (0.24 + (i % 2) * 0.09), -0.045 + Math.floor(i / 2) * 0.09, 0.022, g); } bx(0.22, 0.2, 0.02, '#fff0dc', 0, 0, 0.022, 0, g); g.scale.setScalar(k); return g; };
const house = (x, z, w, h, wall, roof) => { const g = grp(x, 0, z); bx(w, h, 1.2, wall, 0, h / 2, 0, 0, g); const r = cone(w * 0.82, h * 0.55, roof, 0, h + h * 0.27, 0, 4, g); r.rotation.y = Math.PI / 4; for (const s of [-1, 1]) bx(0.34, 0.36, 0.03, gl('#ffe8a0'), s * w * 0.24, h * 0.62, 0.62, 0, g); return g; };
const A1 = set(() => { sky('#f4a868', '#a88468'); disc(1.0, gl('#ffd890'), -0.8, 2.6, -20).scale.setScalar(2.4); house(-1.35, -8, 1.9, 1.9, '#d8b898', '#a85848'); house(1.4, -8, 1.9, 2.1, '#c8a890', '#5c6c8c'); for (const s of [-1, 1]) { bx(0.22, 1.3, 0.22, '#c0a890', s * 1.12, 0.65, -5.4); bx(0.28, 0.08, 0.28, '#8c7464', s * 1.12, 1.34, -5.4); bx(0.8, 0.9, 0.12, '#cbb49c', s * 1.62, 0.45, -5.4); } const a = pp(ME, -0.5, -4.2, 0.5, 0.06), b = smile(who(PAL, 0.58, -4.7, -0.45)); plaster(0, -0.36, 0.11, 0.001, a.userData.legs[0]); bx(0.12, 0.1, 0.02, '#e05048', 0, -0.32, 0.105, 0, a.userData.legs[0]); bx(0.1, 0.06, 0.01, '#c89878', 0.1, 0.14, 0.196, 0, a.userData.head); lamp('#ffe8d0', 6, 6, 0, 2.2, -2.8); return { a, b }; });
const A2 = set(() => { back('#e89878', '#c87c60'); disc(1.2, gl('#f8b898'), 0, 1.65, -6.8); const p = plaster(0, 1.75, -4.4, 1.9); const hs = [-1, 1].map(s => { const g = grp(s * 0.75, 1.15, -4.3); const a = bx(0.22, 0.7, 0.22, s < 0 ? '#58a0c8' : '#f0a040', 0, -0.4, 0, 0, g); bx(0.2, 0.2, 0.2, '#eac4a2', 0, 0.02, 0, 0, g); g.rotation.z = -s * -0.55; return g; }); const h = [0, 1, 2, 3].map(i => heart(0.09, '#ff6878', 0, 0, 0)); lamp('#fff0e0', 6, 6, 0, 2.2, -2.8); return { p, hs, h }; });
const B1 = set(() => { room(6, 8, '#88b0b8', '#a08468', -6.4); bx(0.9, 1.1, 0.05, gl('#fff4c0'), -0.75, 1.9, -6.25); bx(0.04, 1.1, 0.06, '#f4f4f0', -0.75, 1.9, -6.22); const ck = clockFace(0.36, 0.85, 2.0, -5.6); const p = pp({ ...ME, shirt: '#8898d0' }, -0.05, -4.4, 0.05, 0.13); for (let i = 0; i < 5; i++) { const q = bx(0.06, 0.2, 0.06, '#4a3024', -0.14 + i * 0.07, 0.6, 0, 0, p.userData.head); q.rotation.z = (i - 2) * -0.35; } const b = grp(-0.85, 0, -4.1); bx(0.55, 0.62, 0.45, '#c08858', 0, 0.31, 0, 0, b); bag('#5a78b0', 0, 0.62, 0, b); const sw = Array.from({ length: 5 }, () => sph(0.035, gl('#d0f0ff'), 0, 0, 0)); lamp('#fff4e0', 5, 6, 0, 2.2, -2.8); return { p, ck, sw }; });
const Q = [T('！', '#e24050', '#ffffff', 0.5, 110)];
const B2 = set(() => { sky('#78c0e8', '#88b070'); for (const [x, y, s] of [[-1.6, 3.0, 1], [1.4, 3.6, 0.8]]) for (let i = 0; i < 3; i++) sph(0.6 * s, gl('#ffffff'), x * 3 + (i - 1) * 0.7 * s, y + 1.5 + (i % 2) * 0.25, -20); for (let i = 0; i < 6; i++) { const x = -3 + i * 1.2; cyl(0.09, 0.12, 0.7, '#8a6448', x, 0.35, -9); sph(0.55, ['#5c9c58', '#6cac60'][i % 2], x, 1.1, -9); } const b = smile(who(PAL, 0, -4.4, 0)); const d = smoke(8, '#f0e4c8', 0.6); const ln = Array.from({ length: 8 }, () => bx(0.02, 0.02, 0.9, gl('#ffffff', 0.7), 0, 0, 0)); lamp('#fff4e8', 5, 6, 0, 2.2, -2.8); return { b, d, ln }; });
const C1 = set(() => { sky('#f08850', '#a86850'); disc(1.0, gl('#ffe0a0'), 0, 2.4, -22).scale.setScalar(3); const sl = bx(2.6, 0.1, 9, '#c89070', 0, 0.35, -8.2); sl.rotation.x = 0.13; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -4.6 - i * 1.3; bx(0.05, 0.6, 0.05, '#7a5a50', s * 1.32, 0.35 + (-z - 4) * 0.13 * -0 + i * 0.17, z); } for (let i = 0; i < 4; i++) { const g = house(i % 2 ? 2.4 : -2.4, -8 - i * 1.6, 1.4, 1.5, ['#b87860', '#a86c5c'][i % 2], '#783c40'); } const a = who(ME, -0.36, -5.0, Math.PI), b = who(PAL, 0.36, -5.0, Math.PI); const sh = [-0.36, 0.36].map(x => { const m = bx(0.36, 0.012, 2.2, gl('#603838', 0.45), x, 0.075, -3.6); m.castShadow = false; return m; }); lamp('#ffd8b0', 5, 6, 0, 2.4, -3.0); return { a, b, sh }; });
const HA = [T('ははは', '#ffffff', '#c06030', 0.55), T('まじで！', '#ffffff', '#3078a8', 0.55)];
const C2 = set(() => { sky('#5c70a8', '#5c7868'); stars(24, 2, 7, -20, 12); for (let i = 0; i < 5; i++) cone(0.9, 2.0 + (i % 2) * 0.5, '#3c6458', -3 + i * 1.5, 1.0, -10, 9); const lp = grp(1.05, 0, -5.4); cyl(0.04, 0.05, 2.3, '#40485c', 0, 1.15, 0, lp); sph(0.16, gl('#fff0b0'), 0, 2.35, 0, lp); const bn = grp(0, 0, -4.7); bx(1.9, 0.08, 0.5, '#a87850', 0, 0.62, 0, 0, bn); bx(1.9, 0.5, 0.07, '#a87850', 0, 0.98, -0.25, 0, bn); for (const s of [-1, 1]) bx(0.08, 0.6, 0.4, '#5c4a40', s * 0.8, 0.3, 0, 0, bn); const a = sit(smile(who(ME, -0.42, -4.55, 0.35)), -0.12), b = sit(smile(who(PAL, 0.42, -4.55, -0.35)), -0.12); lamp('#ffe8b8', 7, 6, 0.4, 2.3, -3.0); return { a, b }; });
const D1 = set(() => { room(6, 8, '#d8b870', '#a08058', -6.4); for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) bx(0.34, 0.24, 0.02, (i + k) % 2 ? '#f0dca8' : '#e8cc90', -1.1 + k * 0.37, 1.6 + i * 0.27, -6.26); bx(2.6, 0.85, 0.7, '#f0ece4', 0, 0.42, -4.9); bx(2.7, 0.07, 0.78, '#8c6c50', 0, 0.88, -4.9); const pt = grp(0.55, 0.92, -4.7); cyl(0.3, 0.27, 0.3, '#22242c', 0, 0.17, 0, pt, 26); cyl(0.27, 0.27, 0.02, '#0c0c10', 0, 0.33, 0, pt, 26); bx(0.5, 0.05, 0.08, '#3c4048', 0.5, 0.26, 0, 0, pt); const sm = smoke(12, '#3c3840', 0.5); const p = pp(ME, -0.5, -5.45, 0.25, 0.1); p.position.y = 0.12; bx(0.44, 0.44, 0.02, '#ffffff', 0, 1.12, 0.15, 0, p); cyl(0.2, 0.17, 0.26, '#ffffff', 0, 0.66, 0, p.userData.head, 18); for (const s of [-1, 1]) bx(0.08, 0.05, 0.01, '#3c3840', s * 0.12, 0.16, 0.197, 0, p.userData.head); lamp('#fff0d8', 6, 6, 0, 2.3, -2.8); return { p, sm, pt }; });
const D2 = set(() => { sky('#98d0e8', '#7cac60'); for (let i = 0; i < 12; i++) bx(0.16, 0.8, 0.05, '#f4f0e4', -1.65 + i * 0.3, 0.75, -6.4); for (const y of [0.6, 0.95]) bx(3.7, 0.08, 0.04, '#f4f0e4', 0, y, -6.44); bx(2.3, 0.4, 0.9, '#a87048', 0, 0.75, -4.5); bx(2.1, 0.06, 0.72, '#5c4030', 0, 0.97, -4.5); const sp = [-0.7, 0, 0.7].map(x => { const g = grp(x, 1.0, -4.4); cyl(0.02, 0.025, 0.3, '#58a048', 0, 0.15, 0, g, 10); for (const s of [-1, 1]) { const l = sph(0.1, '#70c058', s * 0.1, 0.3, 0, g); l.scale.set(1.2, 0.35, 0.7); l.rotation.z = s * 0.4; } return g; }); const wc = grp(0.55, 1.95, -4.3); cyl(0.17, 0.2, 0.32, '#58a0d8', 0, 0, 0, wc, 20); const sq = cyl(0.03, 0.05, 0.42, '#58a0d8', -0.3, 0.04, 0, wc, 12); sq.rotation.z = 0.95; const hd = ring(0.13, 0.025, '#3c78a8', 0.2, 0.05, 0, wc); wc.rotation.z = 0.35; const dr = Array.from({ length: 12 }, () => sph(0.022, gl('#c0ecff'), 0, 0, 0)); lamp('#fff8e8', 5, 6, 0, 2.2, -2.8); return { sp, wc, dr }; });
const Y = T('2014', GOLD, INK, 0.95, 110);
const E1 = set(() => { back('#24443c', '#1c342e'); bx(2.5, 1.45, 0.06, '#101a18', 0, 1.75, -5.6); bx(2.35, 1.3, 0.02, gl('#c8f0dc'), 0, 1.75, -5.55); const r = reel(-0.62, 1.68, -5.35, 0.36, '#2c6850'); const nt = [note('#2eaa5a', 0.3, 1.7, -5.3, 1.5), note('#f0a040', 0.75, 1.5, -5.3, 1.2)]; for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) { const x = -1.1 + i * 0.55 + k * 0.1; bx(0.44, 0.5, 0.16, '#8c3c40', x, 0.72 - k * 0.2, -4.7 + k * 0.5); } lamp('#e0fff0', 5, 6, 0, 2.2, -2.8); return { r, nt }; });
const E2 = set(() => { back('#1c3c34', '#24483e'); const b = makeBars(9, '#48d080', 0.2, 0.08); b.position.set(0, 0.85, -5.4); G.add(b); const d = makeDisc(SONG_GREEN); d.scale.setScalar(0.28); d.position.set(0.9, 1.95, -4.6); G.add(d); const p = shade(who({ skin: '#b0dccc', hair: '#b0dccc', shirt: '#b0dccc', pants: '#88b4a8' }, -0.1, -4.6, 0)); bx(0.2, 0.14, 0.2, '#b0dccc', 0, 1.5, 0, 0, p); const mk = grp(0.18, 0, -4.15); cyl(0.018, 0.018, 1.5, '#e8f4ec', 0, 0.75, 0, mk, 8); sph(0.075, '#2c3c38', 0, 1.55, 0, mk); const sp = cone(1.4, 3.4, gl('#a0ffc8', 0.12), 0, 1.8, -5.0, 24); lamp('#e0fff0', 5, 6, 0, 2.2, -2.8); return { b, d, p }; });
const sunflower = (x, z, h, k) => { const g = grp(x, 0, z); cyl(0.035, 0.045, h, '#4c9040', 0, h / 2, 0, g, 10); for (const s of [-1, 1]) { const l = sph(0.2, '#5cac4c', s * 0.2, h * 0.5 + s * 0.08, 0, g); l.scale.set(1.2, 0.4, 0.3); l.rotation.z = s * 0.5; } const f = grp(0, h, 0.05, 0, g); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; const q = sph(0.13, i % 2 ? '#ffd030' : '#ffc010', Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0, f); q.scale.set(1.35, 0.55, 0.25); q.rotation.z = a; } const c = sph(0.25, '#6c4020', 0, 0, 0.02, f); c.scale.z = 0.35; f.scale.setScalar(k); g.userData.f = f; return g; };
const F1 = set(() => { sky('#60b8f0', '#6cac50'); disc(1, gl('#fff0a0'), 5.5, 8.6, -22).scale.setScalar(1.8); for (let i = 0; i < 14; i++) sunflower(-3.6 + i * 0.56, -9 - (i % 3) * 0.7, 1.3 + (i % 2) * 0.2, 0.8); const m = [sunflower(-0.8, -5.0, 1.45, 0.95), sunflower(0.02, -4.4, 1.75, 1.2), sunflower(0.85, -5.0, 1.5, 0.95)]; lamp('#fff8e0', 4, 6, 0, 2.2, -2.8); return { m }; });
const TT = T('○○○○の○○', PAPER, INK, 1.05, 96);
const F2 = set(() => { back('#c86888', '#a85470'); disc(1.15, gl('#e08ca4'), 0, 1.45, -6.8); const hs = [-1, 1].map(s => { const g = grp(s * 0.62, 1.2, -4.4); const sl = s < 0 ? '#58a0c8' : '#f0a040'; const w = bx(0.5, 0.36, 0.34, sl, s * 0.52, -0.06, 0, 0, g); bx(0.44, 0.44, 0.3, '#f0c8a4', 0.02 * s, 0, 0, 0, g); for (let i = 0; i < 3; i++) bx(0.2, 0.115, 0.1, '#e4b890', -s * 0.06, -0.12 + i * 0.125 - 0.02, 0.18, 0, g); const f1 = bx(0.42, 0.115, 0.12, '#f0c8a4', -s * 0.38, 0.17, s * 0.07, 0, g); bx(0.115, 0.26, 0.12, '#f0c8a4', -s * 0.56, s < 0 ? 0.24 : 0.1, s * 0.07, 0, g); return g; }); const h = [0, 1, 2, 3, 4].map(() => heart(0.09, '#fff0f4', 0, 0, 0)); lamp('#fff0f0', 6, 6, 0, 2.2, -2.8); return { hs, h }; });
const VIEWS = [
  V(A1, '#f4a868', 1.1, 1.0, (c) => { nod(A1.a, 0.3 + Math.sin(c * 1.6) * 0.06, 0.15); arms(A1.a, -0.1, -0.1); const k = ease(clamp((c - 0.2) / 0.6)); arms(A1.b, -0.2, -0.2 - k * 2.4); A1.b.userData.arms[1].rotation.z = Math.sin(c * 7) * 0.25 * k; nod(A1.b, 0.05, -0.1); }),
  V(A2, '#e89878', 1.1, 1.05, (c) => { const k = ease(clamp((c - 0.1) / 0.7)); A2.p.rotation.z = -0.25 + Math.sin(c * 1.8) * 0.08; A2.p.position.y = 1.75 + Math.sin(c * 2.2) * 0.04; A2.hs.forEach((h, i) => { h.position.y = 1.1 + Math.sin(c * 2 + i * 2) * 0.03; h.position.x = (i ? 1 : -1) * lerp(1.0, 0.8, k); }); rise(A2.h, c, 0, 1.9, -4.5, 1.6, 0.7, 1.1); }),
  V(B1, '#88b0b8', 1.05, 1.0, (c) => { B1.ck.userData.set(Math.PI * 2 * (9.6 + c * 0.25)); B1.p.userData.arms[0].rotation.x = -2.6; B1.p.userData.arms[1].rotation.x = -2.6; B1.p.userData.arms[0].rotation.z = -0.35; B1.p.userData.arms[1].rotation.z = 0.35; nod(B1.p, 0, Math.sin(c * 5) * 0.35); B1.sw.forEach((m, i) => { const u = (c * 0.9 + i / 5) % 1, s = i % 2 ? 1 : -1; m.position.set(-0.05 + s * (0.28 + u * 0.35), 2.05 + u * 0.25 - u * u * 0.6, -4.1); }); return () => at(Q[0], 0.72, 1.45, -4.0, (c - 0.6) / 0.25); }),
  V(B2, '#78c0e8', 1.05, 1.1, (c) => { const k = ease(clamp(c / 1.1)); B2.b.position.z = lerp(-9, -4.4, k); poseWalk(B2.b, c * 13, 1.3); B2.b.position.y += 0.05; B2.b.rotation.x = 0.12; B2.d.forEach((m, i) => { const u = (c * 1.4 + i / 8) % 1; m.position.set((i % 2 ? 1 : -1) * (0.15 + u * 0.7), 0.2 + u * 0.8, B2.b.position.z - 0.5 - u); m.scale.setScalar(0.4 + u * 1.3); m.material.opacity = 0.6 * (1 - u); }); B2.ln.forEach((m, i) => { const u = (c * 1.6 + i * 0.618) % 1; m.position.set((i % 2 ? 1 : -1) * (0.7 + ((i * 0.37) % 1) * 0.6), 1.0 + ((i * 0.7548) % 1) * 1.4, -9 + u * 6); }); }),
  V(C1, '#f08850', 1.1, 1.05, (c) => { poseWalk(C1.a, c * 4, 0.6); poseWalk(C1.b, c * 4 + 0.6, 0.6); C1.a.position.y += 0.05; C1.b.position.y += 0.05; nod(C1.a, 0, -0.4 - Math.sin(c * 1.4) * 0.3); nod(C1.b, 0, 0.4 + Math.sin(c * 1.2) * 0.3); }),
  V(C2, '#5c70a8', 1.2, 1.05, (c) => { nod(C2.a, -0.1 + Math.sin(c * 9) * 0.07, 0.3); nod(C2.b, -0.15 + Math.sin(c * 8 + 1) * 0.08, -0.3); arms(C2.b, -0.5, -1.2 + Math.sin(c * 5) * 0.3); arms(C2.a, -0.7, -0.7); return () => { at(HA[0], 0.62, 2.35, -4.0, (c - 0.6) / 0.25); at(HA[1], -0.62, 2.42, -4.0, (c - 1.3) / 0.25); }; }),
  V(D1, '#d8b870', 1.05, 1.0, (c) => { arms(D1.p, -2.4, -2.4); D1.p.userData.arms[0].rotation.z = -0.4 + Math.sin(c * 8) * 0.15; D1.p.userData.arms[1].rotation.z = 0.4 - Math.sin(c * 8) * 0.15; nod(D1.p, 0.15, 0.4); D1.sm.forEach((m, i) => { const u = (c * 0.5 + i / 12) % 1; m.position.set(0.55 + Math.sin(i * 2.1 + c) * 0.18 * (0.4 + u), 1.3 + u * 1.15, -4.7); m.scale.setScalar(0.4 + u * 1.2); m.material.opacity = 0.6 * (1 - u); }); }),
  V(D2, '#98d0e8', 1.05, 1.1, (c) => { D2.sp.forEach((g, i) => { g.scale.setScalar(easeB((c - 0.3 - i * 0.4) / 0.5) * (1 + c * 0.06)); g.rotation.z = Math.sin(c * 2 + i) * 0.06; }); D2.wc.rotation.z = 0.35 + Math.sin(c * 1.6) * 0.08; D2.wc.position.x = 0.5 + Math.sin(c * 0.9) * 0.25; D2.dr.forEach((m, i) => { const u = (c * 1.6 + i / 12) % 1; m.position.set(D2.wc.position.x - 0.48 - u * 0.22 + (i % 3) * 0.05, 2.02 - u * u * 0.9 - 0.05, -4.3); }); }),
  V(E1, '#24443c', 1.15, 1.05, (c) => { E1.r.rotation.z = -c * 1.4; E1.nt.forEach((n, i) => { n.position.y = 1.65 - i * 0.15 + Math.sin(c * 3 + i * 1.5) * 0.09; n.rotation.z = Math.sin(c * 2 + i) * 0.15; }); return () => at(Y, 0.55, 2.38, -4.2, (c - 0.7) / 0.3); }),
  V(E2, '#1c3c34', 1.15, 1.05, (c) => { E2.b.userData.update(c); E2.d.rotation.z = c; E2.d.rotation.y = Math.sin(c * 1.2) * 0.5; arms(E2.p, -0.4, -1.5); E2.p.userData.arms[0].rotation.z = -0.5 - Math.sin(c * 2) * 0.2; nod(E2.p, Math.sin(c * 3) * 0.06, Math.sin(c * 1.5) * 0.15); }),
  V(F1, '#60b8f0', 1.1, 1.15, (c) => { F1.m.forEach((g, i) => { g.rotation.z = Math.sin(c * 1.6 + i) * 0.035; g.userData.f.rotation.y = Math.sin(c * 1.1 + i) * 0.2; g.userData.f.scale.setScalar([0.95, 1.2, 0.95][i] * easeB((c + 0.15 - i * 0.1) / 0.4)); }); }),
  V(F2, '#c86888', 1.1, 1.05, (c) => { const k = ease(clamp((c + 0.1) / 0.6)); const y = Math.sin(c * 4) * 0.07; F2.hs.forEach((g, i) => { g.position.x = (i ? 1 : -1) * lerp(1.0, 0.54, k); g.position.y = 1.25 + y; }); rise(F2.h, c, 0, 1.5, -4.6, 1.8, 0.7, 1.1); return () => at(TT, 0, 2.3, -4.0, (c - 0.5) / 0.3); }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['ころんで、帰った日', 'だまって、絆創膏', 'たよりない、青年', '飛んでくる、親友', '夕方の、長い坂道', 'くだらない話で、大笑い', 'お礼は、大失敗', '庭に、種をまく', '2014年の、映画主題歌', 'ストリーミング、1億回', '前半は、夏の花', '後半は、指切りで'];
const SUBS = [
  [1.0, 4.6, 'ひざを、すりむいて帰ると<br>親友が、門の前に立っていた。'],
  [4.6, 9.0, 'なにがあったかは、聞かない。<br>ただ、絆創膏を出してくれる。'],
  [9.2, 13.2, '主人公は、たよりない青年。<br>寝坊と、遅刻ばかり。'],
  [13.2, 17.0, '困っていると、親友は<br>どこからでも、飛んでくる。'],
  [17.2, 21.0, '学校も、仕事も終わったあと<br>長い坂を、並んで歩く。'],
  [21.0, 25.0, '話すのは、くだらないことだけ。<br>それが、一日でいちばん楽しい。'],
  [25.2, 29.0, 'お礼に、ごちそうを作ったら<br>なべを、まっ黒にこがした。'],
  [29.0, 33.0, 'だから、庭に種をまいた。<br>咲いたら、一番に見せるため。'],
  [33.2, 37.4, '2014年発売。アニメ映画の<br>主題歌に、なった曲。'],
  [37.4, 41.8, 'ストリーミングは、1億回を突破。<br>歌うのは、男性のソロ歌手。'],
  [42.2, 45.6, 'タイトルの前半は、夏の花。<br>背が高くて、黄色い花。'],
  [45.6, 49.0, '後半は、指切りをして<br>かわすもの。漢字2文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ひまわりの約束。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

// ---------- 組み立て：1段＝前半・後半の2場面。字幕の切り替わりで場面も替わる ----------
const CAPS = LABELS.map((x, i) => { if (i !== 8 && i !== 9) return cap(x, i); const s = tag(x, { size: Math.min(56, Math.floor(860 / x.length)), w: 960, bg: SONG_GREEN, sx: 2.05 }); qs.add(s); POPS.push(s); return s; });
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
    id: 'q322', v2: true, answer: 'ひまわりの約束', kind: '曲',
    title: 'この曲のタイトルは？', titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 32210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ひざを、すりむいて帰ると親友が、門の前に立っていた。': 'ひざを、すりむいてかえると、しんゆうが、もんのまえにたっていた。', 'なにがあったかは、聞かない。ただ、絆創膏を出してくれる。': 'なにがあったかは、きかない。ただ、ばんそうこうをだしてくれる。', '主人公は、たよりない青年。寝坊と、遅刻ばかり。': 'しゅじんこうは、たよりないせいねん。ねぼうと、ちこくばかり。', '困っていると、親友はどこからでも、飛んでくる。': 'こまっていると、しんゆうは、どこからでも、とんでくる。', '学校も、仕事も終わったあと長い坂を、並んで歩く。': 'がっこうも、しごともおわったあと、ながいさかを、ならんであるく。', '話すのは、くだらないことだけ。それが、一日でいちばん楽しい。': 'はなすのは、くだらないことだけ。それが、いちにちでいちばんたのしい。', 'お礼に、ごちそうを作ったらなべを、まっ黒にこがした。': 'おれいに、ごちそうをつくったら、なべを、まっくろにこがした。', 'だから、庭に種をまいた。咲いたら、一番に見せるため。': 'だから、にわにたねをまいた。さいたら、いちばんにみせるため。', '2014年発売。アニメ映画の主題歌に、なった曲。': 'にせんじゅうよねんはつばい。アニメえいがの、しゅだいかに、なったきょく。', 'ストリーミングは、1億回を突破。歌うのは、男性のソロ歌手。': 'ストリーミングは、いちおくかいをとっぱ。うたうのは、だんせいのソロかしゅ。', 'タイトルの前半は、夏の花。背が高くて、黄色い花。': 'タイトルのぜんはんは、なつのはな。せがたかくて、きいろいはな。', '後半は、指切りをしてかわすもの。漢字2文字。': 'こうはんは、ゆびきりをして、かわすもの。かんじにもじ。', 'この曲、わかった？': 'このきょく、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、ひまわりの約束。': 'こたえは、ひまわりのやくそく。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この曲の': 'このきょくの' },
    caption: 'この曲のタイトル、わかる？\nころんで帰った日、親友が門の前で待っていた。なにも聞かずに、絆創膏を出してくれる。主人公は、寝坊と遅刻ばかりの青年。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。正解は動画の終わりで。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '平成ソング'],
  },
});
applyQuizCards({ answer: 'ひまわりの約束', info: '秦 基博｜2014年', answerSize: 130, kind: '曲' });
