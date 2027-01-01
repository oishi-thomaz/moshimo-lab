import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #326 ワイルド・スピード MAX（映画・アメリカ・2009年10月9日 日本公開・107分。U-NEXT・Hulu・Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/fast-and-furious（定額：Hulu・Netflix・U-NEXT ほか）と Filmarks の配信欄（U-NEXT・Netflix・Hulu 見放題）で2027/1/1確認。
//   Filmarks 3.8・レビュー83,837件 filmarks.com/movies/18744）
// 確かめた事実（2027/1/1）：
//   ・eiga.com/movie/54557/：人気カーアクションのシリーズ第4弾。1作目のキャストが再集結。指名手配された主人公は仲間と南米へ移り、輸送車からの強奪を繰り返す。衝撃的な知らせが入り、危険を覚悟でアメリカへ戻る
//   ・ja.wikipedia.org ワイルド・スピード MAX：ガソリン運搬車を襲う強盗チームに警察の手がせまり解散。妹から知らせを受けロサンゼルスへ戻る。元相棒はFBIに入り、同じ組織を追っている。
//     運び屋を決めるオーディションを兼ねたストリートレースに2人とも出る。1作目の主演コンビが復帰。舞台はロサンゼルス・メキシコ・ドミニカ共和国
// 構成：1 タンク車をねらう車・警察がせまる → 2 帰れない男・妹からの電話 → 3 危険を覚悟で戻る・夜のレース → 4 元相棒は捜査官・信じきれない二人 → 5 2009年・シリーズ4作目 → 6 決め手：1作目のコンビが復活・最大という意味の英語3文字
// 知らせの中身・敵の正体・結末は言わない。人物名は出さない。実在の車種の形・ロゴ・俳優の顔・ポスターの構図は使わない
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
const HERO = MAN('#f0ece4', { hair: '#1c1816', skin: '#c89468', pants: '#2c3040' }), PAL = MAN('#3c6ca0', { hair: '#c89850', pants: '#4c5058' });
const hero = (x, z, ry = 0) => pp(HERO, x, z, ry, 0.1), pal = (x, z, ry = 0) => { const p = pp(PAL, x, z, ry, 0.1); bx(0.12, 0.16, 0.02, GOLD, 0.13, 1.22, 0.15, 0, p); return p; };
const race = (c, x, z, ry, st, s = 1) => { const g = car(c, x, z, ry); bx(0.16, 0.02, 2.0, st, 0, 0.58, 0, 0, g); bx(0.16, 0.02, 0.9, st, 0, 0.92, -0.15, 0, g); bx(0.9, 0.05, 0.22, '#1c1e26', 0, 0.86, -1.0, 0, g); for (const k of [-1, 1]) bx(0.05, 0.28, 0.1, '#1c1e26', k * 0.3, 0.7, -1.0, 0, g); bx(0.66, 0.1, 0.04, '#1c1e26', 0, 0.34, 1.07, 0, g); bx(1.0, 0.06, 2.0, '#1c1e26', 0, 0.26, 0, 0, g); g.scale.setScalar(s); return g; };
const road = (w = 3.6, c = '#3c404c', z0 = -24, x = 0) => { bx(w, 0.03, 26, c, x, 0.045, -12); const l = []; for (let i = 0; i < 9; i++) l.push(bx(0.1, 0.02, 1.1, gl('#fff0c0'), x, 0.07, 0)); return l; };
const run = (l, c, v = 7) => l.forEach((m, i) => { m.position.z = -20 + ((i * 2.4 + c * v) % 21.6); });
const palm = (x, z, s = 1, tr = '#7c5840', lf = '#3c8458') => { const g = grp(x, 0, z); const t = cyl(0.06, 0.1, 2.4, tr, 0, 1.2, 0, g, 10); for (let i = 0; i < 7; i++) { const a = i * 0.9; const q = grp(0, 2.4, 0, a, g); const b = bx(0.95, 0.04, 0.2, lf, 0.45, -0.1, 0, 0, q); b.rotation.z = -0.35; } g.scale.setScalar(s); return g; };
const A1 = set(() => { sky('#f0a860', '#c08850'); disc(2.2, gl('#ffe0a0'), 0, 5.4, -23); for (let i = 0; i < 5; i++) cone(2.2 + (i % 2), 2.6 + (i % 3) * 0.7, '#a86848', -6 + i * 3, 1.0, -20, 5); const l = road(3.8); const t = grp(0, 0, -7.0, -0.28); bx(1.1, 1.15, 0.9, '#d84038', 0, 1.0, 1.5, 0, t); bx(0.94, 0.42, 0.04, '#1c2430', 0, 1.25, 1.96, 0, t); bx(0.8, 0.28, 0.04, '#b8bec8', 0, 0.72, 1.97, 0, t); for (const s of [-1, 1]) { bx(0.16, 0.12, 0.04, gl('#fff6d0'), s * 0.42, 0.56, 1.97, 0, t); cyl(0.045, 0.045, 0.8, '#b8bec8', s * 0.48, 1.8, 0.95, t); } const k = cyl(0.66, 0.66, 3.3, '#d8dce4', 0, 1.3, -0.9, t, 30); k.rotation.x = Math.PI / 2; k.scale.y = 1; for (let i = 0; i < 3; i++) { const q = ring(0.67, 0.04, '#e0a030', 0, 1.3, 0.5 - i * 1.2, t); } bx(1.0, 0.16, 4.6, '#2c3040', 0, 0.48, -0.4, 0, t); const w = []; for (const s of [-1, 1]) for (const z of [1.5, -0.3, -1.3]) { const q = cyl(0.3, 0.3, 0.2, '#14161a', s * 0.5, 0.3, z, t, 18); q.rotation.z = Math.PI / 2; } const a = race('#2c4c9c', -0.95, -4.9, 0.14, '#ffffff', 0.85), b = race('#30343c', 1.0, -4.7, -0.2, '#e05040', 0.85); const du = Array.from({ length: 12 }, () => sph(0.16, gl('#f0d0a0', 0.55), 0, 0, 0)); lamp('#fff0d8', 5, 7, 0, 2.2, -2.8); return { l, t, a, b, du }; });
const A2 = set(() => { sky('#3c3c74', '#54507c'); stars(18, 3, 8, -20, 12); const l = road(3.8, '#383c4c'); const p = grp(0, 0, -7.6); const pc = car('#f0f0f4', 0, 0, 0, p); bx(0.99, 0.2, 0.9, '#1c2438', 0, 0.45, 0.1, 0, p); const r = bx(0.3, 0.14, 0.2, gl('#ff4050'), -0.2, 0.98, -0.1, 0, p), u = bx(0.3, 0.14, 0.2, gl('#4090ff'), 0.2, 0.98, -0.1, 0, p); p.scale.setScalar(1.25); const a = race('#2c4c9c', -0.7, -4.5, -0.5, '#ffffff', 0.8), b = race('#30343c', 0.7, -4.5, 0.5, '#e05040', 0.8); const L = [lamp('#ff4050', 5, 7, -1, 2, -5.4), lamp('#4090ff', 5, 7, 1, 2, -5.4)]; const hl = grp(0.1, 2.25, -6.4, 0.5); sph(0.3, '#2c3450', 0, 0, 0, hl).scale.set(1, 0.8, 1.2); bx(0.08, 0.1, 0.9, '#2c3450', 0, 0.05, -0.6, 0, hl); const ro = bx(1.7, 0.02, 0.1, '#8c98b0', 0, 0.3, 0, 0, hl); const bm = cone(0.75, 2.3, gl('#fff4c0', 0.16), 0, -1.3, 0, 24, hl); lamp('#e0e0ff', 4, 6, 0, 2.2, -2.8); return { l, p, r, u, a, b, L, hl, ro }; });
const B1 = set(() => { sky('#f08c70', '#e0b880'); disc(1.7, gl('#ffe0a0'), 1.5, 4.0, -22); bx(40, 0.1, 9, '#3c88a8', 0, 0.06, -17); palm(-1.35, -6.6, 1.05); palm(1.5, -7.6, 1.1); const c = race('#30343c', 0.72, -5.5, -0.6, '#e05040', 0.95); const p = hero(-0.3, -4.5, 0.25); const w = grp(-1.02, 1.35, -4.5); bx(0.56, 0.76, 0.03, '#f0dcb0', 0, 0, 0, 0, w); bx(0.4, 0.38, 0.02, '#b89868', 0, 0.02, 0.02, 0, w); sph(0.11, '#3c3028', 0, 0.07, 0.04, w).scale.z = 0.2; bx(0.28, 0.12, 0.01, '#3c3028', 0, -0.1, 0.04, 0, w); bx(0.42, 0.07, 0.01, '#a83028', 0, 0.3, 0.02, 0, w); bx(0.42, 0.04, 0.01, '#6c5840', 0, -0.27, 0.02, 0, w); cyl(0.025, 0.025, 1.0, '#6c5040', -1.02, 0.5, -4.55); lamp('#fff0dc', 6, 6, 0, 2.2, -2.8); return { c, p, w }; });
const B2 = set(() => { back('#8c3048', '#74283c'); disc(1.25, gl('#a84058'), 0, 1.55, -6.8); const ph = grp(0.35, 1.5, -4.3); bx(0.52, 0.72, 0.1, '#2c3040', 0, 0.38, 0, 0, ph); bx(0.42, 0.5, 0.02, gl('#a0e0ff'), 0, 0.4, 0.06, 0, ph); bx(0.52, 0.66, 0.1, '#3c4254', 0, -0.35, 0.03, 0, ph); for (let i = 0; i < 12; i++) bx(0.1, 0.07, 0.02, '#c8d0e0', -0.14 + (i % 3) * 0.14, -0.16 - Math.floor(i / 3) * 0.12, 0.09, 0, ph); const ic = grp(0, 0.4, 0.08, 0, ph); sph(0.085, '#3c6080', 0, 0.06, 0, ic).scale.z = 0.2; bx(0.2, 0.12, 0.01, '#3c6080', 0, -0.09, 0, 0, ic); const wv = [0, 1, 2].map(() => ring(0.6, 0.02, gl('#ffe0a0', 0.7), 0.35, 1.5, -4.6)); const p = hero(-0.72, -4.6, 0.45); lamp('#fff0f0', 6, 6, 0, 2.2, -2.8); return { ph, wv, p }; });
const C1 = set(() => { sky('#e87858', '#5c4858'); city(-16, [3.0, 4.2, 3.4, 5.4, 4.6, 3.2, 4.0, 2.8], ['#4c3c64', '#5c4470', '#443458'], '#ffe0a0', 1.1); const l = road(3.4, '#40404c'); for (const s of [-1, 1]) { palm(s * 2.1, -9, 1.0, '#3c2c38', '#2c4448'); } const c = race('#30343c', 0, -5.0, 0.0, '#e05040', 1.15); const sg = grp(0, 2.42, -8); bx(2.3, 0.5, 0.06, '#2c7c58', 0, 0, 0, 0, sg); const ar = arrow('#ffffff', 0, 0, 0.05, 1, sg); ar.rotation.z = Math.PI / 2; ar.scale.setScalar(0.7); for (const s of [-1, 1]) cyl(0.04, 0.04, 2.5, '#9098a8', s * 1.3, 1.2, -8); bx(2.7, 0.06, 0.06, '#9098a8', 0, 2.15, -8); lamp('#fff0e0', 6, 6, 0, 2.2, -2.8); return { l, c }; });
const C2 = set(() => { bx(30, 18, 0.2, gl('#1c1840'), 0, 5, -24); bx(80, 0.05, 50, '#2c2c48', 0, 0.02, -20); city(-11, [2.6, 3.6, 3.0, 4.0, 3.2, 2.8], ['#2c2854', '#342c60'], '#60e0ff', 1.0); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) bx(0.06, 0.1, 1.4, gl(s < 0 ? '#ff50a0' : '#40d0ff'), s * 1.5, 0.3, -3.6 - i * 1.7); const a = race('#d83838', -0.62, -4.8, 0.14, '#ffffff', 1.0), b = race('#2c68c8', 0.62, -4.8, -0.14, '#e0e4f0', 1.0); const gt = grp(0, 1.95, -6.0); gt.position.set(0, 2.25, -6.9); bx(1.3, 0.44, 0.12, '#14161c', 0, 0, 0, 0, gt); const li = [0, 1, 2].map(i => { const q = cyl(0.15, 0.15, 0.05, gl('#303440'), -0.4 + i * 0.4, 0, 0.08, gt, 24); q.rotation.x = Math.PI / 2; return q; }); for (const s of [-1, 1]) cyl(0.04, 0.04, 2.5, '#6c7488', s * 1.5, 1.25, -7); bx(3.1, 0.06, 0.06, '#6c7488', 0, 2.5, -7); const sm = Array.from({ length: 10 }, () => sph(0.14, gl('#c0c8e8', 0.3), 0, 0, 0)); lamp('#e8e8ff', 7, 6, 0, 2.2, -2.8); return { a, b, li, sm }; });
const D1 = set(() => { sky('#40648c', '#505c70'); city(-13, [2.4, 3.2, 2.6, 3.6, 2.8, 2.2], ['#54749c', '#5c80a8'], '#fff0c0', 1.1); race('#30343c', -0.85, -6.2, 0.5, '#e05040', 0.95); race('#2c68c8', 0.9, -6.2, -0.5, '#ffffff', 0.95); const a = hero(-0.5, -4.5, 0.75), b = pal(0.52, -4.5, -0.7); const bd = grp(0.1, 1.45, -4.0); bx(0.26, 0.34, 0.03, '#2c2430', 0, 0, 0, 0, bd); star(GOLD, 0, 0.02, 0.02, bd, 0.1); lamp('#fff4e8', 6, 6, 0, 2.2, -2.8); return { a, b, bd }; });
const D2 = set(() => { bx(7, 9, 0.2, '#84383c', -3.5, 3, -7); bx(7, 9, 0.2, '#2c5488', 3.5, 3, -7); bx(80, 0.05, 30, '#48444c', 0, 0.02, -10); const a = hero(-0.68, -4.4, -0.55), b = pal(0.68, -4.4, 0.55); const t = grp(0, 2.05, -4.7); for (let i = 0; i < 4; i++) { const q = cyl(0.38 - i * 0.095, 0.38 - i * 0.095, 0.04 + i * 0.015, i % 2 ? '#ffffff' : '#e0343c', 0, 0, 0, t, 36); q.rotation.x = Math.PI / 2; } const ar = [-1, 1].map(s => arrow('#ffe060', 0, 2.05, -4.3, -s)); lamp('#fff4f0', 7, 6, 0, 2.3, -2.8); return { a, b, t, ar }; });
const Y = T('2009', GOLD, INK, 0.9, 110);
const E1 = set(() => { sky('#f0b060', '#d89858'); disc(1.8, gl('#fff0b0'), 0, 4.4, -22); for (let i = 0; i < 3; i++) bx(3.4, 1.0 + i * 0.6, 2, '#b86848', -5 + i * 5, 0.8, -19); const cac = (x, z, s) => { const g = grp(x, 0, z); cyl(0.14, 0.15, 1.5, '#3c8858', 0, 0.75, 0, g, 12); sph(0.14, '#3c8858', 0, 1.5, 0, g); for (const k of [-1, 1]) { bx(0.34, 0.14, 0.14, '#3c8858', k * 0.22, 0.75 + k * 0.12, 0, 0, g); cyl(0.07, 0.08, 0.5, '#3c8858', k * 0.38, 0.95 + k * 0.12, 0, g, 10); sph(0.07, '#3c8858', k * 0.38, 1.2 + k * 0.12, 0, g); } g.scale.setScalar(s); }; cac(-1.1, -5.8, 1.1); cac(1.2, -6.4, 1.25); const s = slate(-0.35, 1.18, -4.2, 0.2); s.scale.setScalar(1.25); const r = reel(0.62, 1.15, -4.4, 0.4, '#a85c40'); bx(1.9, 0.72, 0.7, '#8c5438', 0.1, 0.36, -4.5); lamp('#fff4e0', 6, 6, 0, 2.2, -2.8); return { s, r }; });
const N4 = T('4', '#e24050', '#ffffff', 0.85, 130);
const E2 = set(() => { back('#1c5c8c', '#184c74'); for (let i = 0; i < 10; i++) { const q = bx(0.1, 7, 0.02, gl('#2c70a4'), 0, 1.0, -6.85); q.rotation.z = i * Math.PI / 10; } bx(3.0, 0.5, 1.5, '#1c4468', 0, 0.25, -4.7); bx(3.0, 0.95, 1.3, '#245880', 0, 0.48, -6.1); const cs = [['#e0b030', '#1c1e26'], ['#48a860', '#ffffff'], ['#d87030', '#ffffff'], ['#d83838', '#ffffff']].map(([c, s], i) => race(c, [-0.98, 0.98, -0.5, 0.5][i], [-5.9, -5.9, -4.5, -4.5][i], [0.3, -0.3, 0.2, -0.2][i], s, 0.8)); lamp('#f0f8ff', 7, 6, 0, 2.2, -2.8); return { cs }; });
const F1 = set(() => { back('#d88028', '#b86820'); for (let i = 0; i < 14; i++) { const q = bx(0.13, 7, 0.02, gl('#f0a040'), 0, 1.3, -6.85); q.rotation.z = i * Math.PI / 14; } const a = race('#30343c', -0.78, -5.3, 0.3, '#e05040', 0.95), b = race('#2c68c8', 0.78, -5.3, -0.3, '#ffffff', 0.95); const p = hero(-0.36, -4.4, 0.2), q = pal(0.36, -4.4, -0.2); const cf = confetti(20, ['#fff0a0', '#ffffff', '#ff7060']); lamp('#fff4e0', 7, 6, 0, 2.3, -2.8); return { a, b, p, q, cf }; });
const TT = T('○○○○・○○○○ ？？？', PAPER, INK, 1.0, 70);
const F2 = set(() => { back('#14161e', '#1c1e28'); const m = grp(0, 1.3, -4.5); cyl(0.84, 0.84, 0.06, '#24283a', 0, 0, -0.06, m, 48).rotation.x = Math.PI / 2; ring(0.84, 0.045, '#c8d0e0', 0, 0, 0, m); for (let i = 0; i < 13; i++) { const a = -2.2 + i * 4.4 / 12; const q = bx(0.035, i % 2 ? 0.09 : 0.17, 0.02, gl(i > 9 ? '#ff4040' : '#ffffff'), Math.sin(a) * 0.68, Math.cos(a) * 0.68, 0.02, 0, m); q.rotation.z = -a; } const rd = add(new THREE.Mesh(new THREE.RingGeometry(0.5, 0.57, 30, 1, Math.PI / 2 - 2.2, 0.75), gl('#ff4040')), 0, 0, 0.02, 0, m); const n = grp(0, 0, 0.06, 0, m); bx(0.05, 0.62, 0.02, gl('#ff5030'), 0, 0.27, 0, 0, n); cyl(0.09, 0.09, 0.06, '#c8d0e0', 0, 0, 0.07, m, 24).rotation.x = Math.PI / 2; const sp = spark(14, ['#ffb040', '#ff5030', '#fff0a0']); lamp('#f0f4ff', 6, 6, 0, 2.3, -2.8); return { m, n, sp }; });
const VIEWS = [
  V(A1, '#f0a860', 1.1, 1.05, (c) => { run(A1.l, c, 8); A1.t.position.y = Math.abs(Math.sin(c * 9)) * 0.02; A1.a.position.set(-0.98 + Math.sin(c * 1.6) * 0.1, 0.03, -4.9 + Math.sin(c * 1.1) * 0.25); A1.b.position.set(1.02 + Math.sin(c * 1.4 + 1) * 0.1, 0.03, -4.8 + Math.cos(c * 1.2) * 0.25); A1.du.forEach((m, i) => { const u = (c * 0.9 + i / 12) % 1, s = i % 2 ? 1 : -1; m.position.set(s * (0.95 + u * 0.3), 0.2 + u * 0.5, -6.0 - u * 1.8); m.scale.setScalar(0.5 + u * 1.3); m.material.opacity = 0.5 * (1 - u); }); }, 1.25),
  V(A2, '#3c3c74', 1.2, 1.0, (c) => { run(A2.l, c, 6); const m = Math.sin(c * 9); A2.r.material.color.set(m > 0 ? '#ff6070' : '#702030'); A2.u.material.color.set(m > 0 ? '#204080' : '#60b0ff'); A2.L[0].intensity = m > 0 ? 9 : 1; A2.L[1].intensity = m > 0 ? 1 : 9; const k = ease(clamp(c / 4.4)); A2.a.position.set(-0.65 - k * 0.5, 0.03, -5.5); A2.b.position.set(0.65 + k * 0.5, 0.03, -5.5); A2.a.rotation.y = -0.25 - k * 0.35; A2.b.rotation.y = 0.25 + k * 0.35; A2.hl.position.x = Math.sin(c * 0.9) * 0.4; A2.ro.rotation.y = c * 22; }, 1.3),
  V(B1, '#f08c70', 1.1, 1.0, (c) => { nod(B1.p, 0.15, 0.3 + Math.sin(c * 1.1) * 0.25); arms(B1.p, -0.15, -0.15); B1.w.rotation.z = Math.sin(c * 2) * 0.05; }),
  V(B2, '#8c3048', 1.1, 1.0, (c) => { const r = Math.sin(c * 3.2) > -0.2 ? 1 : 0; B2.ph.rotation.z = Math.sin(c * 42) * 0.05 * r - 0.1; B2.wv.forEach((m, i) => { const u = (c * 0.8 + i / 3) % 1; m.scale.setScalar(0.9 + u * 0.9); m.material.opacity = 0.7 * (1 - u); }); arms(B2.p, -0.3, -0.9); nod(B2.p, 0.05, 0.25); }),
  V(C1, '#e87858', 1.1, 1.0, (c) => { run(C1.l, c, 9); C1.c.position.set(Math.sin(c * 1.1) * 0.12, 0.04, -5.0 + Math.sin(c * 0.8) * 0.2); C1.c.rotation.y = 0.35 + Math.cos(c * 1.1) * 0.06; }, 1.3),
  V(C2, '#1c1840', 1.35, 1.1, (c) => { C2.li.forEach((q, i) => q.material.color.set(c > 0.5 + i * 0.6 ? (i === 2 ? '#50ff80' : '#ff4040') : '#303440')); const go = Math.max(0, c - 2.0); C2.a.position.set(-0.62, 0.03 + (go ? 0 : Math.abs(Math.sin(c * 20)) * 0.015), -6.3 + go * go * 0.2); C2.b.position.set(0.62, 0.03 + (go ? 0 : Math.abs(Math.cos(c * 20)) * 0.015), -6.3 + go * go * 0.16); C2.sm.forEach((m, i) => { const u = (c * 0.9 + i / 10) % 1, s = i % 2 ? 1 : -1; m.position.set(s * (0.62 + Math.sin(i * 3) * 0.3), 0.2 + u * 0.5, -7.4); m.scale.setScalar(0.7 + u); m.material.opacity = 0.3 * (1 - u); }); }, 1.3),
  V(D1, '#40648c', 1.15, 1.05, (c) => { arms(D1.b, 0, -1.35); D1.b.userData.arms[0].rotation.x = -1.3; D1.b.userData.arms[1].rotation.x = 0; D1.bd.position.set(0.16, 1.45 + Math.sin(c * 2) * 0.02, -3.95); nod(D1.a, 0, 0.1 + Math.sin(c * 1.4) * 0.08); nod(D1.b, 0, Math.sin(c * 1.2) * 0.08); arms(D1.a, 0.1, 0.1); }),
  V(D2, '#5c4858', 1.1, 1.0, (c) => { arms(D2.a, -0.9, -0.9); D2.a.userData.arms[0].rotation.z = 0.55; D2.a.userData.arms[1].rotation.z = -0.55; arms(D2.b, -0.9, -0.9); D2.b.userData.arms[0].rotation.z = 0.55; D2.b.userData.arms[1].rotation.z = -0.55; const k = ease(clamp((Math.sin(c * 1.6) - 0.3) / 0.5)); nod(D2.a, 0, 0.9 * k); nod(D2.b, 0, -0.9 * k); D2.t.scale.setScalar(1 + Math.sin(c * 4) * 0.05); D2.ar.forEach((a, i) => { a.position.x = (i ? 1 : -1) * (0.82 + Math.sin(c * 6) * 0.06); }); }),
  V(E1, '#f0b060', 1.1, 1.05, (c) => { E1.s.userData.clap(c); E1.r.rotation.z = -c * 1.2; return () => at(Y, 0, 2.18, -4.2, (c - 0.6) / 0.3); }),
  V(E2, '#1c5c8c', 1.15, 1.05, (c) => { E2.cs.forEach((g, i) => { const k = easeB((c - i * 0.22) / 0.35); g.scale.setScalar(0.8 * k); g.position.y = (i < 2 ? 0.98 : 0.52) + Math.abs(Math.sin(c * 14 + i)) * 0.012; }); return () => at(N4, 0, 2.15, -4.6, (c - 1.0) / 0.3); }, 1.25),
  V(F1, '#d88028', 1.05, 1.05, (c) => { arms(F1.p, 0.05, -1.9); F1.p.userData.arms[1].rotation.z = -0.25; arms(F1.q, -1.9, 0.05); F1.q.userData.arms[0].rotation.z = 0.25; nod(F1.p, 0, 0.25 + Math.sin(c * 1.6) * 0.1); nod(F1.q, 0, -0.25 - Math.sin(c * 1.6) * 0.1); fall(F1.cf, c, 0, 0.8, 2.6, -4.9, 2.6, 0.22); }),
  V(F2, '#14161e', 1.25, 1.0, (c) => { const k = ease(clamp(c / 1.6)); F2.n.rotation.z = 2.2 - k * 4.25 + Math.sin(c * 24) * 0.04 * k; F2.sp.forEach((m, i) => { const u = (c * 1.3 + i / 14) % 1, a = i * 2.4; m.position.set(Math.sin(a) * (0.95 + u * 0.4), 1.3 + Math.cos(a) * (0.95 + u * 0.4), -4.6); m.rotation.z = -a; m.scale.setScalar(k * (1 - u) + 0.001); }); return () => at(TT, 0, 2.36, -4.1, (c - 0.3) / 0.3); }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0,3.2];
const LABELS = ['ねらわれた、タンク車', 'チームは、解散', '帰れない、男', '妹からの、電話', '危険を承知で、帰る', '夜の街の、レース', '元相棒は、捜査官', '敵は同じ、でも…', '2009年の、アメリカ映画', 'シリーズの、4作目', '1作目の、コンビが復活', '最後は、英語3文字'];
const SUBS = [
  [1.0, 4.6, '道を走る、巨大なタンク車。<br>ねらうのは、改造車の強盗団。'],
  [4.6, 9.0, 'でも、警察の手がせまる。<br>チームは、解散することに。'],
  [9.2, 13.2, '主人公は、指名手配の男。<br>故郷の国には、帰れない。'],
  [13.2, 17.0, 'そこへ、妹から一本の電話。<br>それは、衝撃的な知らせ。'],
  [17.2, 21.0, 'つかまる危険を、覚悟して<br>彼は、走りなれた街にもどる。'],
  [21.0, 25.0, '夜の街で、始まるレース。<br>勝てば、悪の組織の運び屋に。'],
  [25.2, 29.0, 'そこに、元相棒もあらわれる。<br>今は、悪を追う捜査官。'],
  [29.0, 33.0, '追いかける敵は、同じ。<br>でも、信じきれない二人。'],
  [33.2, 37.4, '2009年の、アメリカ映画。<br>メキシコも、舞台になる。'],
  [37.4, 41.8, '世界で人気の、カーアクション。<br>そのシリーズの、4作目。'],
  [42.2, 45.6, '1作目の、主役コンビが<br>この作品で、ふたたび集結。'],
  [45.6, 49.0, 'シリーズ名の、あとにつくのは<br>最大という意味の、英語3文字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ワイルド・スピード MAX。'],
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
    id: 'q326', v2: true, answer: 'ワイルド・スピード MAX',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 32610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '道を走る、巨大なタンク車。ねらうのは、改造車の強盗団。': 'みちをはしる、きょだいなタンクしゃ。ねらうのは、かいぞうしゃの、ごうとうだん。', 'でも、警察の手がせまる。チームは、解散することに。': 'でも、けいさつのてがせまる。チームは、かいさんすることに。', '主人公は、指名手配の男。故郷の国には、帰れない。': 'しゅじんこうは、しめいてはいのおとこ。こきょうのくにには、かえれない。', 'そこへ、妹から一本の電話。それは、衝撃的な知らせ。': 'そこへ、いもうとから、いっぽんのでんわ。それは、しょうげきてきな、しらせ。', 'つかまる危険を、覚悟して彼は、走りなれた街にもどる。': 'つかまるきけんを、かくごして、かれは、はしりなれたまちにもどる。', '夜の街で、始まるレース。勝てば、悪の組織の運び屋に。': 'よるのまちで、はじまるレース。かてば、あくのそしきの、はこびやに。', 'そこに、元相棒もあらわれる。今は、悪を追う捜査官。': 'そこに、もとあいぼうもあらわれる。いまは、あくをおう、そうさかん。', '追いかける敵は、同じ。でも、信じきれない二人。': 'おいかけるてきは、おなじ。でも、しんじきれない、ふたり。', '2009年の、アメリカ映画。メキシコも、舞台になる。': 'にせんきゅうねんの、アメリカえいが。メキシコも、ぶたいになる。', '世界で人気の、カーアクション。そのシリーズの、4作目。': 'せかいでにんきの、カーアクション。そのシリーズの、よんさくめ。', '1作目の、主役コンビがこの作品で、ふたたび集結。': 'いっさくめの、しゅやくコンビが、このさくひんで、ふたたびしゅうけつ。', 'シリーズ名の、あとにつくのは最大という意味の、英語3文字。': 'シリーズめいの、あとにつくのは、さいだいといういみの、えいごさんもじ。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、ワイルド・スピード MAX。': 'こたえは、ワイルド・スピード、マックス。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\n走っている、巨大なタンク車。ねらうのは、改造車の強盗団。でも警察の手がせまって、チームは解散。\n遠くへにげた男のもとに、妹から一本の電話が入る。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ワイルドスピード', 'UNEXT', 'カーアクション', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'ワイルド・<br>スピード MAX', info: 'U-NEXT・Hulu｜アメリカ映画・107分', answerSize: 120 });
