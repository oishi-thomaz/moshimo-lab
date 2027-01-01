import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #329 キングダム 大将軍の帰還（映画・日本・2024年7月12日公開・145分。U-NEXT・DMM TV・Netflix・Hulu・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/kingudamu-daishogun-no-kikan（定額：Prime Video・Hulu・Netflix・U-NEXT）と Filmarks の配信欄（DMM TV・U-NEXT ほか 見放題）で2027/1/1確認。
//   Filmarks 4.2・レビュー67,703件 filmarks.com/movies/113892。1作目の キングダム は q129 で出したので、こちらは4作目）
// 確かめた事実（2027/1/1）：
//   ・eiga.com/movie/100899/：春秋戦国時代の中国。敵将を討った主人公の部隊の前に、自らを 武神 と名乗る敵の総大将が突然現れる。急襲で部隊は壊滅的な痛手を負い、仲間たちは致命傷を負った主人公を背負って決死の脱出。
//     戦局を見守る味方の総大将は、敵のもう一人の化け物、天才軍師の存在を感じ取る。人気漫画の実写シリーズ第4作。大沢たかおが第48回日本アカデミー賞 最優秀助演男優賞
//   ・ja.wikipedia.org キングダム 大将軍の帰還：勝利の夜に喜びを分かち合っていたところへ現れる。夜襲。部隊は二手に分かれて逃げる。軍師は丘の上から戦を見ている。主演 山﨑賢人
// 構成：1 勝った夜にあらわれた男・たった一人に部隊がくずれる → 2 深い傷・仲間が背負って走る → 3 夜のやみ・丘の上の軍師 → 4 武神と名乗る敵・迎えうつ味方の総大将 → 5 2024年・古代中国・漫画の実写4作目 → 6 決め手：主演と助演男優賞・副題の意味
// だれが倒れるか・一騎打ちのゆくえ・過去の話・結末は言わない。人物名と 武神 の名前は出さない。血は見せない。衣装や武器の形・ロゴ・俳優の顔・ポスターの構図は使わない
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
const YOU = MAN('#3c78a8', { hair: '#2a2220', pants: '#54483c' }), FR = [MAN('#a87848', { hair: '#3a2c24', pants: '#54483c' }), MAN('#6c8c58', { hair: '#1c1a1c', pants: '#54483c' }), MAN('#b09060', { hair: '#4a3428', pants: '#54483c' })];
const armor = (p, c, t) => { bx(0.54, 0.4, 0.32, c, 0, 1.28, 0, 0, p); for (let i = 0; i < 3; i++) bx(0.55, 0.02, 0.33, t, 0, 1.15 + i * 0.12, 0, 0, p); for (const s of [-1, 1]) bx(0.22, 0.12, 0.28, c, s * 0.34, 1.46, 0, 0, p); bx(0.54, 0.07, 0.32, t, 0, 0.9, 0, 0, p); bx(0.54, 0.26, 0.32, c, 0, 0.74, 0, 0, p); return p; };
const you = (x, z, ry = 0) => { const p = armor(pp(YOU, x, z, ry, 0.08), '#705038', '#d0a060'); bx(0.42, 0.06, 0.4, '#e0e4ec', 0, 0.4, 0.01, 0, p.userData.head); return p; };
const fr = (k, x, z, ry = 0) => armor(pp(FR[k], x, z, ry, 0.1), '#7c6048', '#b89060');
const FOE = MAN('#3c1c28', { hair: '#3c2c38', pants: '#24141c', long: true, skin: '#c89878' });
const foe = (x, z, ry = 0) => { const p = armor(pp(FOE, x, z, ry, 0.12), '#2c2030', '#a03048'); for (const s of [-1, 1]) { const b = bx(0.11, 0.035, 0.02, '#241820', s * 0.085, 0.35, 0.205, 0, p.userData.head); b.rotation.z = s * 0.4; } const cp = bx(0.72, 1.35, 0.04, '#7c1c30', 0, 0.8, -0.24, 0, p); p.scale.setScalar(1.18); return p; };
const GEN = MAN('#e0e0e8', { hair: '#1c1818', pants: '#5c5468' });
const gen = (x, z, ry = 0) => { const p = armor(pp(GEN, x, z, ry, 0.16), '#c8a040', '#fff0b0'); bx(0.74, 1.35, 0.04, '#2c5ca0', 0, 0.8, -0.24, 0, p); const h = p.userData.head; cyl(0.24, 0.25, 0.14, '#c8a040', 0, 0.55, 0, h, 24); const c = cone(0.07, 0.24, '#2c5ca0', 0, 0.72, 0, 12, h); p.scale.setScalar(1.15); return p; };
const spear = (x, y, z, c = '#d8dce8', par = G, L = 2.2) => { const g = grp(x, y, z, 0, par); cyl(0.025, 0.025, L, '#7c5840', 0, 0, 0, g, 10); const t = cone(0.07, 0.3, c, 0, L / 2 + 0.14, 0, 4, g); bx(0.09, 0.1, 0.06, '#c04040', 0, L / 2 - 0.06, 0, 0, g); return g; };
const sword = (par, x = 0, y = -0.62, z = 0) => { const g = grp(x, y, z, 0, par); const b = bx(0.05, 0.03, 0.85, '#e0e4f0', 0, 0, 0.5, 0, g); bx(0.16, 0.05, 0.04, GOLD, 0, 0, 0.1, 0, g); return g; };
const flag = (x, z, c, s = 1) => { const g = grp(x, 0, z); cyl(0.025, 0.03, 2.6, '#6c5040', 0, 1.3, 0, g, 8); const f = [0, 1, 2, 3].map(i => bx(0.16, 0.7, 0.02, c, 0.1 + i * 0.16, 2.15, 0, 0, g)); g.userData.f = f; g.scale.setScalar(s); return g; };
const wave = (g, c) => g.userData.f.forEach((m, i) => { m.position.z = Math.sin(c * 4 - i * 0.9) * 0.05 * (i + 1) * 0.5; });
const fire = (x, z, s = 1, par = G) => { const g = grp(x, 0, z, 0, par); for (let i = 0; i < 4; i++) { const l = cyl(0.05, 0.05, 0.7, '#5c4030', 0, 0.1, 0, g, 8); l.rotation.z = Math.PI / 2; l.rotation.y = i * 0.8; } const f = [0, 1, 2, 3, 4].map(i => cone(0.15 - (i % 3) * 0.03, 0.6 - (i % 3) * 0.12, gl(['#ff7030', '#ffb040', '#fff090'][i % 3]), [-0.12, 0.12, 0, -0.05, 0.07][i], 0.42, [0, 0, 0.08, -0.08, 0.1][i], 10, g)); g.userData.f = f; g.scale.setScalar(s); return g; };
const burn = (g, c) => g.userData.f.forEach((m, i) => { m.scale.y = 1 + Math.sin(c * 11 + i * 2) * 0.22; m.scale.x = 1 + Math.sin(c * 9 + i) * 0.1; });
const night = (c = '#1c2450', f = '#3c4050') => { bx(30, 24, 0.2, gl(c), 0, 5, -24); bx(80, 0.05, 50, f, 0, 0.02, -20); stars(36, 2.5, 9, -22, 15); };
const hill = (x, y, z, r, c) => { const q = sph(r, c, x, y, z); q.scale.set(1.6, 0.6, 0.5); return q; };
const pine = (x, z, s = 1, c = '#1c3c40') => { const g = grp(x, 0, z); cyl(0.07, 0.09, 0.6, '#3c2c2c', 0, 0.3, 0, g, 8); for (let i = 0; i < 3; i++) cone(0.55 - i * 0.13, 0.85, c, 0, 0.9 + i * 0.5, 0, 9, g); g.scale.setScalar(s); return g; };
const A1 = set(() => { night(); hill(-4, 0, -18, 4, '#242c54'); hill(4, 0, -18, 3.6, '#20284c'); const f = fire(-0.45, -4.4, 1.0); const a = fr(0, -1.12, -5.0, 0.6), b = you(-0.58, -5.6, 0.3), d = fr(1, 0.02, -5.5, 0.1); const e = foe(0.86, -6.6, -0.3); const s = spear(0, 0, 0, '#ff8090', G, 2.5); const L = lamp('#ffa050', 9, 6, -0.15, 1.2, -4.0); lamp('#ff5060', 5, 3.5, 1.2, 2.0, -5.9); lamp('#c0d0ff', 4, 6, 0, 2.3, -2.8); flag(-1.45, -6.6, '#3c78a8', 0.95); return { f, a, b, d, e, s, L }; });
const QA = T('！', '#e24050', '#ffffff', 0.5, 110);
const A2 = set(() => { bx(30, 24, 0.2, gl('#681c30'), 0, 5, -24); bx(80, 0.05, 50, '#4c2430', 0, 0.02, -20); const mo = disc(2.6, gl('#e86850'), 0, 5.0, -22); const e = foe(0, -5.2, 0); const s = spear(0, 0, 0, '#ffb0b8', G, 2.6); const fs = [fr(0, -0.95, -4.5, 0.5), fr(1, 0.95, -4.5, -0.5), fr(2, -1.05, -5.9, 0.5)]; const sl = [0, 1].map(i => { const q = add(new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.03, 8, 40, Math.PI * 0.9), gl('#ffe0d0', 0.8)), 0, 1.35, -4.6); return q; }); const du = Array.from({ length: 10 }, () => sph(0.14, gl('#c89088', 0.4), 0, 0, 0)); lamp('#ffd8d0', 7, 6, 0, 2.3, -3.0); return { e, s, fs, sl, du }; });
const B1 = set(() => { night('#24284c', '#4c4858'); const p = you(0, -4.5, 0); p.position.y = -0.38; p.userData.legs.forEach((l, i) => { l.rotation.x = i ? -1.35 : 0.2; }); bx(1.9, 0.36, 1.1, '#5c5868', 0, 0.18, -4.6); const g1 = grp(0.55, 0.36, -4.35); const sw = grp(0, 0.62, 0, 0, g1); bx(0.06, 0.9, 0.025, '#e0e4f0', 0, 0, 0, 0, sw); bx(0.2, 0.05, 0.06, GOLD, 0, 0.48, 0, 0, sw); bx(0.05, 0.2, 0.05, '#6c4430', 0, 0.6, 0, 0, sw); for (const [x, y, a] of [[-0.14, 1.34, 0.6], [0.12, 1.22, -0.5]]) bx(0.24, 0.03, 0.01, gl('#ff7068'), x, y, 0.17, 0, p).rotation.z = a; const bd = bx(0.15, 0.1, 0.02, '#f8f0e0', 0.12, 0.13, 0.2, 0, p.userData.head); const sh = [-1, 1].map(s => fr(s < 0 ? 0 : 1, s * 1.0, -5.3, -s * 0.5)); lamp('#e0e4ff', 7, 6, 0, 2.3, -2.9); return { p, sw, sh }; });
const B2 = set(() => { night('#203058', '#3c4858'); const ts = Array.from({ length: 8 }, (_, i) => pine(0, -7.6 - (i % 2) * 0.8, 1.0 + (i % 3) * 0.15, '#245054')); const r = grp(0, 0, -4.7); const a = fr(0, 0, 0, 0); r.add(a); a.position.set(0, 0, 0); a.rotation.y = 0.35; const b = you(0, 0, 0); r.add(b); b.position.set(-0.2, 0.34, -0.3); b.rotation.set(0.2, 0.35, 0.12); b.userData.legs.forEach(l => { l.rotation.x = -0.9; }); arms(b, -0.9, -0.9); const d = fr(1, -1.05, -5.6, 0.9); const ln = Array.from({ length: 6 }, () => bx(0.6, 0.02, 0.02, gl('#d0e0ff', 0.6), 0, 0, 0)); lamp('#e0ecff', 7, 6, 0, 2.3, -2.9); return { ts, r, a, b, d, ln }; });
const C1 = set(() => { bx(30, 24, 0.2, gl('#101c30'), 0, 5, -24); bx(80, 0.05, 50, '#203038', 0, 0.02, -20); for (const [x, z, s] of [[-1.5, -6.4, 1.1], [1.5, -6.4, 1.2], [-0.8, -7.8, 1.3], [0.9, -7.8, 1.25], [0, -8.8, 1.5]]) pine(x, z, s, '#183c3c'); const ey = Array.from({ length: 7 }, (_, i) => { const g = grp([-1.3, -0.85, 0.02, 0.9, 1.35, 0.02, 0.05][i], [1.75, 2.45, 1.95, 2.45, 1.75, 2.5, 1.4][i], -5.9); for (const s of [-1, 1]) bx(0.085, 0.035, 0.02, gl('#ff6048'), s * 0.085, 0, 0, 0, g).rotation.z = s * 0.35; return g; }); const a = fr(0, -0.4, -4.5, -0.9), b = fr(1, 0.4, -4.5, 0.9); const ar = [-1, 1].map(s => { const q = arrow('#ffe060', s * 0.95, 1.1, -4.1, s); return q; }); lamp('#d0e4ff', 6, 5, 0, 2.2, -2.8); return { ey, a, b, ar }; });
const C2 = set(() => { bx(30, 24, 0.2, gl('#e8a078'), 0, 5, -24); bx(80, 0.05, 50, '#a88468', 0, 0.02, -20); disc(1.5, gl('#ffe0a8'), -3.2, 4.2, -22); const h = sph(1.6, '#7c8c58', 0.55, 0.1, -5.5); h.scale.set(1.15, 0.62, 0.6); const q = pp(MAN('#48687c', { hair: '#2c2830', pants: '#3c5060', long: true }), 0.5, -5.3, -0.4, 0.08); q.position.y = 0.98; q.scale.setScalar(0.82); bx(0.56, 0.7, 0.34, '#48687c', 0, 0.62, 0, 0, q); bx(0.54, 0.06, 0.32, GOLD, 0, 0.95, 0, 0, q); const fa = grp(0, 0, 0); for (let i = 0; i < 7; i++) { const b = bx(0.07, 0.36, 0.015, i % 2 ? '#f8f0dc' : '#e0d0b0', 0, 0, 0, 0, grp(0, 0, i * 0.004, 0, fa)); b.position.y = 0.18; b.parent.rotation.z = (i - 3) * 0.26; } const mn = []; for (let i = 0; i < 10; i++) { const g = grp(-1.35 + (i % 5) * 0.24, 0.72 + Math.floor(i / 5) * 0.2, -5.0 - Math.floor(i / 5) * 0.5); bx(0.11, 0.2, 0.08, i % 2 ? '#3c78a8' : '#a03040', 0, 0, 0, 0, g); sph(0.05, '#eac4a2', 0, 0.15, 0, g); cyl(0.008, 0.008, 0.4, '#5c4030', 0.08, 0.1, 0, g, 6); mn.push(g); } bx(1.5, 0.62, 1.0, '#98805c', -0.95, 0.31, -5.3); lamp('#fff0dc', 6, 6, 0, 2.3, -2.8); return { q, fa, mn }; });
const D1 = set(() => { back('#4c1428', '#3c1424'); for (let i = 0; i < 14; i++) { const q = bx(0.1, 7, 0.02, gl('#6c2038'), 0, 1.5, -6.85); q.rotation.z = i * Math.PI / 14; } const e = foe(0, -4.7, 0); const s = spear(0, 0, 0, '#ffb0b8', G, 1.75); const au = [0, 1, 2].map(() => ring(0.7, 0.025, gl('#ff5068', 0.6), 0, 1.4, -5.2)); const em = spark(16, ['#ff6050', '#ffb050']); lamp('#ffd0d0', 7, 6, 0, 2.3, -2.9); return { e, s, au, em }; });
const D2 = set(() => { bx(7, 9, 0.2, '#28508c', -3.5, 3, -7); bx(7, 9, 0.2, '#7c1c34', 3.5, 3, -7); bx(80, 0.05, 30, '#5c5048', 0, 0.02, -10); const a = gen(-0.72, -4.8, 0.85), b = foe(0.72, -4.8, -0.85); const s1 = spear(0, 0, 0, '#fff0b0', G, 2.0), s2 = spear(0, 0, 0, '#ffb0b8', G, 2.0); const im = star('#fff4c0', 0, 1.95, -4.1, G, 0.3); const sp = spark(12, ['#ffe080', '#ffffff']); lamp('#fff4e8', 7, 6, 0, 2.3, -2.8); return { a, b, s1, s2, im, sp }; });
const Y = T('2024', GOLD, INK, 0.85, 110);
const E1 = set(() => { sky('#f0c078', '#c8a070'); hill(-5, 0.5, -20, 4, '#c08c60'); hill(5, 0.5, -20, 4.4, '#b88058'); for (let i = 0; i < 9; i++) { bx(0.62, 0.95, 0.5, '#a8805c', -2.4 + i * 0.6, 0.48, -6.4); bx(0.3, 0.22, 0.5, '#a8805c', -2.55 + i * 0.6, 1.05, -6.4); } bx(1.5, 1.45, 0.7, '#98704c', 0, 0.72, -6.2); bx(0.62, 0.9, 0.05, '#4c3028', 0, 0.45, -5.82); for (let r = 0; r < 2; r++) { const w = 1.9 - r * 0.6, y = 1.52 + r * 0.55; bx(w, 0.1, 0.9, '#3c6c58', 0, y, -6.2); for (const s of [-1, 1]) bx(0.3, 0.07, 0.9, '#3c6c58', s * (w / 2 + 0.08), y + 0.07, -6.2).rotation.z = s * 0.5; bx(w - 0.6, 0.45, 0.6, '#c04c3c', 0, y + 0.28, -6.2); if (r) bx(w - 0.35, 0.1, 0.8, '#3c6c58', 0, y + 0.52, -6.2); } const fl = [flag(-1.25, -5.3, '#c04040', 0.85), flag(0.85, -5.3, '#3c78a8', 0.85)]; lamp('#fff4e0', 6, 6, 0, 2.3, -2.8); return { fl }; });
const N4 = T('4', '#e24050', '#ffffff', 0.8, 130);
const E2 = set(() => { back('#3c8078', '#306c64'); disc(1.3, gl('#509890'), 0, 1.5, -6.8); bx(2.6, 0.72, 0.8, '#245850', 0, 0.36, -4.5); const bs = [0, 1, 2, 3].map(i => { const g = grp(-0.84 + i * 0.56, 1.14, -4.4); bx(0.46, 0.8, 0.14, '#f8f0dc', 0, 0, 0, 0, g); bx(0.48, 0.82, 0.03, ['#3c78a8', '#d08030', '#7c4c90', '#c03848'][i], 0, 0, 0.075, 0, g); bx(0.36, 0.12, 0.01, '#fff8e8', 0, 0.26, 0.095, 0, g); const sw = grp(0, -0.1, 0.1, 0, g); bx(0.035, 0.36, 0.012, '#f0f4f8', 0, 0.04, 0, 0, sw); bx(0.15, 0.035, 0.014, GOLD, 0, -0.14, 0, 0, sw); sw.rotation.z = 0.5; return g; }); lamp('#f0fff8', 7, 6, 0, 2.3, -2.8); return { bs }; });
const F1 = set(() => { back('#a03040', '#842434'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(0.3, 4.8, 0.16, i % 2 ? '#c04454' : '#ac3848', s * (1.0 + i * 0.3), 2.2, -5.9); const t = grp(0, 0, -4.4); cyl(0.42, 0.48, 0.5, '#2c2430', 0, 0.55, 0, t, 28); cyl(0.2, 0.28, 0.12, '#f0c040', 0, 0.87, 0, t, 24); cyl(0.045, 0.06, 0.36, '#f0c040', 0, 1.1, 0, t, 14); cyl(0.32, 0.12, 0.5, '#ffd050', 0, 1.52, 0, t, 28); for (const s of [-1, 1]) ring(0.15, 0.03, '#ffd050', s * 0.36, 1.56, 0, t); star('#fff8d8', 0, 1.54, 0.3, t).scale.setScalar(1.2); const cf = confetti(22, ['#ffd860', '#ffffff', '#ff90a0']); lamp('#fff0d8', 7, 6, 0, 2.3, -2.8); return { t, cf }; });
const TT = T('○○○○○ ○○○の○○', PAPER, INK, 1.05, 72);
const F2 = set(() => { bx(30, 24, 0.2, gl('#f0a050'), 0, 5, -24); bx(80, 0.05, 50, '#b87848', 0, 0.02, -20); disc(2.7, gl('#ffe090'), 0, 4.4, -22); hill(-5, 0.3, -20, 3.6, '#c07848'); hill(5, 0.3, -20, 3.8, '#b87044'); bx(1.1, 0.02, 12, '#d8a070', 0, 0.06, -9); const g = gen(0, -5.0, 0); const s = spear(0, 0, 0, '#fff0b0', G, 2.1); const fl = [flag(-1.25, -5.9, '#2c5ca0', 0.9), flag(0.9, -5.9, '#2c5ca0', 0.9)]; lamp('#fff0d8', 6, 6, 0, 2.3, -2.8); return { gn: g, s, fl }; });
const VIEWS = [
  V(A1, '#1c2450', 1.2, 0.9, (c) => { burn(A1.f, c); A1.L.intensity = 8 + Math.sin(c * 11) * 2; const k = ease(clamp((c - 0.2) / 2.6)); A1.e.position.z = -6.6 + k * 1.3; A1.e.userData.arms[1].rotation.x = -0.9; A1.s.position.set(A1.e.position.x + 0.44, 1.25, A1.e.position.z + 0.45); A1.s.rotation.z = 0.06; const j = 1 - clamp((c - 1.9) / 0.3); arms(A1.a, -2.7 * j - 0.2, -0.3); arms(A1.b, -2.6 * j - 0.3, -2.6 * j - 0.3); arms(A1.d, -0.3, -2.7 * j - 0.2); [A1.a, A1.b, A1.d].forEach((p, i) => { p.position.y = Math.abs(Math.sin(c * 7 + i)) * 0.07 * j; nod(p, 0, (1 - j) * [0.1, 0.6, 0.9][i]); }); return () => at(QA, -0.5, 2.42, -4.9, (c - 2.1) / 0.25); }),
  V(A2, '#681c30', 1.15, 1.0, (c) => { const a = Math.sin(c * 3.4); arms(A2.e, -1.3, -1.3); A2.e.rotation.y = a * 0.5; A2.s.position.set(0, 1.35, -4.55); A2.s.rotation.z = Math.PI / 2 + a * 0.35; A2.sl.forEach((m, i) => { m.rotation.z = c * (i ? -5 : 5) + i; m.rotation.x = -1.0 + i * 0.3; m.material.opacity = 0.35 + 0.45 * Math.abs(a); }); A2.fs.forEach((p, i) => { const k = ease(clamp((c - 0.4 - i * 0.6) / 0.5)), s = i === 1 ? 1 : -1; p.rotation.z = -s * k * 1.15; p.position.x = s * (0.95 + k * 0.12); p.position.y = Math.sin(k * Math.PI) * 0.3 + k * 0.15; arms(p, -1.2 - k, -1.2 - k); }); A2.du.forEach((m, i) => { const u = (c * 0.7 + i / 10) % 1; m.position.set((i % 2 ? 1 : -1) * (0.3 + u * 1.0), 0.25 + u * 0.5, -4.9); m.scale.setScalar(0.6 + u * 1.3); m.material.opacity = 0.4 * (1 - u); }); }),
  V(B1, '#24284c', 1.2, 1.0, (c) => { const b = Math.sin(c * 2.6) * 0.03; B1.p.position.y = -0.02 + b; nod(B1.p, 0.35 - Math.max(0, Math.sin(c * 1.3)) * 0.35, Math.sin(c * 1.1) * 0.15); arms(B1.p, -0.6, -1.1); B1.p.userData.arms[1].rotation.z = 0.35; B1.p.userData.arms[0].rotation.z = 0.25; B1.sh.forEach((p, i) => { arms(p, -0.9 + Math.sin(c * 4 + i) * 0.15, -0.9); nod(p, 0.15, 0); }); }),
  V(B2, '#203058', 1.2, 1.0, (c) => { poseWalk(B2.a, c * 11, 1.1); arms(B2.a, 0.7, 0.7); B2.r.position.y = Math.abs(Math.sin(c * 11)) * 0.05; B2.r.position.x = 0.3; nod(B2.b, 0.3, 0.1); nod(B2.a, 0, 0); poseWalk(B2.d, c * 11 + 1, 1.1); nod(B2.d, 0, -0.5); B2.ts.forEach((g, i) => { g.position.x = 3.2 - ((c * 2.6 + i * 0.8) % 6.4); }); B2.ln.forEach((m, i) => { const u = (c * 1.8 + i * 0.37) % 1; m.position.set(1.2 - u * 2.8, 0.9 + (i % 4) * 0.42, -5.9); }); }),
  V(C1, '#101c30', 1.25, 0.95, (c) => { C1.ey.forEach((g, i) => { g.visible = c > 0.1 + i * 0.12 && Math.sin(c * 2.3 + i * 1.7) > -0.9; g.position.z = -5.9 + Math.min(c, 4) * 0.06; }); poseWalk(C1.a, c * 10, 0.9); poseWalk(C1.b, c * 10 + 1.5, 0.9); const k = Math.min(c, 4) * 0.07; C1.a.position.x = -0.38 - k; C1.b.position.x = 0.38 + k; nod(C1.a, 0, 0.7); nod(C1.b, 0, -0.7); C1.ar.forEach((q, i) => { q.position.x = (i ? 1 : -1) * (1.08 + Math.sin(c * 6) * 0.05); q.position.y = 1.25; }); }),
  V(C2, '#e8a078', 1.0, 1.0, (c) => { nod(C2.q, 0.12, -0.25 + Math.sin(c * 1.1) * 0.2); C2.q.userData.arms[0].rotation.x = -1.2; C2.fa.position.set(0.2, 1.72 + Math.sin(c * 2.6) * 0.03, -4.75); C2.fa.rotation.z = Math.sin(c * 2.6) * 0.15; C2.fa.scale.setScalar(0.8); C2.mn.forEach((g, i) => { g.position.y = 0.74 + Math.floor(i / 5) * 0.2 + Math.abs(Math.sin(c * 6 + i)) * 0.05; }); }),
  V(D1, '#4c1428', 1.25, 1.0, (c) => { arms(D1.e, 0, -1.35); D1.e.userData.arms[0].rotation.z = -0.25; nod(D1.e, 0.05, Math.sin(c * 1.2) * 0.2); D1.s.position.set(0.4, 1.2, -3.95); D1.s.rotation.z = -0.05; D1.au.forEach((r, i) => { const u = (c * 0.5 + i / 3) % 1; r.scale.setScalar(0.7 + u * 1.4); r.material.opacity = 0.6 * (1 - u); }); rise(D1.em, c, 0, 0.8, -4.5, 2.2, 1.7, 0.8); }),
  V(D2, '#54384c', 1.15, 1.05, (c) => { const a = Math.sin(c * 4), h = Math.max(0, a); arms(D2.a, -1.5 - h * 0.2, -1.2); arms(D2.b, -1.2, -1.5 - h * 0.2); nod(D2.a, 0, 0); nod(D2.b, 0, 0); D2.s1.position.set(-0.28, 1.62, -4.25); D2.s1.rotation.z = -0.75 - h * 0.12; D2.s2.position.set(0.28, 1.62, -4.2); D2.s2.rotation.z = 0.75 + h * 0.12; D2.im.position.set(0, 1.95, -4.05); D2.im.scale.setScalar(0.35 + h * 0.4); D2.im.rotation.z = c * 2; D2.sp.forEach((m, i) => { const u = (c * 1.3 + i / 12) % 1, q = i * 2.4; m.position.set(Math.cos(q) * u * 0.8, 1.9 + Math.sin(q) * u * 0.7, -4.15); m.rotation.z = q + Math.PI / 2; m.scale.setScalar(0.8 * (1 - u) + 0.001); }); }),
  V(E1, '#f0c078', 1.05, 1.05, (c) => { E1.fl.forEach((g, i) => wave(g, c + i)); return () => at(Y, 0, 1.55, -4.6, (c - 0.6) / 0.3); }),
  V(E2, '#3c8078', 1.1, 1.05, (c) => { E2.bs.forEach((g, i) => { g.scale.setScalar(easeB((c - 0.1 - i * 0.35) / 0.35)); g.position.y = 1.14 + (i === 3 ? Math.max(0, Math.sin(c * 3)) * 0.07 : 0); g.rotation.y = Math.sin(c * 1.5 + i) * 0.12; }); return () => at(N4, 0, 2.15, -4.2, (c - 1.5) / 0.3); }),
  V(F1, '#a03040', 1.1, 1.05, (c) => { F1.t.rotation.y = Math.sin(c * 1.3) * 0.35; F1.t.scale.setScalar(easeB((c + 0.1) / 0.4)); fall(F1.cf, c, 0, 0.6, 2.6, -4.6, 2.6, 0.22); }),
  V(F2, '#f0a050', 1.0, 1.05, (c) => { poseWalk(F2.gn, c * 5, 0.7); F2.gn.position.z = -7.3 + Math.min(c, 3.6) * 0.3; F2.gn.userData.arms[1].rotation.x = -0.9; F2.s.position.set(0.42, 1.25, F2.gn.position.z + 0.45); F2.fl.forEach((g, i) => wave(g, c + i)); return () => at(TT, 0, 2.36, -4.1, (c - 0.3) / 0.3); }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0,3.2];
const LABELS = ['勝利の夜に、あらわれた男', '相手は、たった一人', '立ちあがれない、主人公', '仲間が、背負って走る', '敵は、夜のやみの中', '丘の上の、天才軍師', '武神と名乗る、敵', '味方の、総大将が動く', '2024年の、日本映画', '実写シリーズの、4作目', '最優秀、助演男優賞', '最後は、帰ってくること'];
const SUBS = [
  [1.0, 4.6, '戦に勝って、喜ぶ夜。<br>そこへ、一人の男があらわれた。'],
  [4.6, 9.0, '相手は、たった一人。<br>なのに、仲間が次々たおれる。'],
  [9.2, 13.2, '主人公も、いどみかかるが<br>深い傷を、負ってしまう。'],
  [13.2, 17.0, '動けない彼を、背負って<br>仲間たちは、必死に走る。'],
  [17.2, 21.0, '追っ手は、やみの中。<br>部隊は、二手に分かれて逃げる。'],
  [21.0, 25.0, 'その戦を、丘の上から<br>見つめる、天才軍師がいた。'],
  [25.2, 29.0, '敵を率いるのは、自分を<br>武神と名乗る、総大将。'],
  [29.0, 33.0, '迎えうつのは、味方の総大将。<br>二人の一騎打ちが、始まる。'],
  [33.2, 37.4, '2024年の、日本映画。<br>舞台は、大昔の中国。'],
  [37.4, 41.8, '原作は、大人気の漫画。<br>実写シリーズの、4作目。'],
  [42.2, 45.6, '主演は、山﨑賢人。<br>大沢たかおが、助演賞を受賞。'],
  [45.6, 49.0, 'シリーズ名の、あとにつくのは<br>将軍が、帰ってくるという言葉。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>キングダム<br>大将軍の帰還。'],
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
    id: 'q329', v2: true, answer: 'キングダム 大将軍の帰還',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 32910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '戦に勝って、喜ぶ夜。そこへ、一人の男があらわれた。': 'いくさにかって、よろこぶよる。そこへ、ひとりのおとこが、あらわれた。', '相手は、たった一人。なのに、仲間が次々たおれる。': 'あいては、たったひとり。なのに、なかまが、つぎつぎたおれる。', '主人公も、いどみかかるが深い傷を、負ってしまう。': 'しゅじんこうも、いどみかかるが、ふかいきずを、おってしまう。', '動けない彼を、背負って仲間たちは、必死に走る。': 'うごけないかれを、せおって、なかまたちは、ひっしにはしる。', '追っ手は、やみの中。部隊は、二手に分かれて逃げる。': 'おってはやみのなか。ぶたいは、ふたてにわかれて、にげる。', 'その戦を、丘の上から見つめる、天才軍師がいた。': 'そのいくさを、おかのうえから、みつめる、てんさいぐんしがいた。', '敵を率いるのは、自分を武神と名乗る、総大将。': 'てきをひきいるのは、じぶんを、ぶしんとなのる、そうだいしょう。', '迎えうつのは、味方の総大将。二人の一騎打ちが、始まる。': 'むかえうつのは、みかたのそうだいしょう。ふたりのいっきうちが、はじまる。', '2024年の、日本映画。舞台は、大昔の中国。': 'にせんにじゅうよねんの、にほんえいが。ぶたいは、おおむかしのちゅうごく。', '原作は、大人気の漫画。実写シリーズの、4作目。': 'げんさくは、だいにんきのまんが。じっしゃシリーズの、よんさくめ。', '主演は、山﨑賢人。大沢たかおが、助演賞を受賞。': 'しゅえんは、やまざきけんと。おおさわたかおが、じょえんしょうをじゅしょう。', 'シリーズ名の、あとにつくのは将軍が、帰ってくるという言葉。': 'シリーズめいの、あとにつくのは、しょうぐんが、かえってくるということば。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、キングダム大将軍の帰還。': 'こたえは、キングダム、だいしょうぐんのきかん。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\n戦に勝って、みんなで喜ぶ夜。そこへ突然、一人の男があらわれた。\n相手は、たった一人。なのに、仲間たちが次々とたおされていく。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', '邦画', 'アクション映画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'キングダム<br>大将軍の帰還', info: 'U-NEXT・DMM TV｜日本映画・145分', answerSize: 120 });
