import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #327 きのう何食べた？（ドラマ・日本・テレビ東京・2019年4月〜6月・全12話。FOD・Prime Video・U-NEXT・Hulu・Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/kinouhe-shi-beta（定額：Prime Video・FOD・Hulu・Netflix・U-NEXT）と Filmarks の配信欄で2027/1/1確認。
//   Filmarks 4.2・レビュー29,488件 filmarks.com/dramas/6031/8551。目安の3万件に512件足りないが、3万件以上のドラマで見放題・条件に合うものはほぼ出し終えているので、いちばん近い人気作として入れる）
// 確かめた事実（2027/1/1）：
//   ・tv-tokyo.co.jp/kinounanitabeta/intro/：2LDK男2人暮らし、食費は月2万5千円。雇われ弁護士は定時に事務所を出て近所の安売りスーパーへ。食材を吟味しながら献立を組み立てる。三品のおかずと炊き込みご飯、味噌汁を仕上げるころ、
//     同居する恋人の美容師が帰ってくる。弁護士は自分のことを職場に公表していない。主演 西島秀俊・内野聖陽。原作 よしながふみ（講談社 モーニング連載）
//   ・ja.wikipedia.org きのう何食べた?：シーズン1は全12話・2019年4月6日〜6月29日。原作は2019年に第43回講談社漫画賞 一般部門
// 構成：1 定時に消える男・安売りの店 → 2 頭の中の献立・食費の決まり → 3 台所のにおい・もう一人が帰る → 4 恋人との二人ぐらし・職場では言えない → 5 2019年・主演の二人・弁護士と美容師 → 6 決め手：原作の漫画と食卓・昨日のごはんをたずねる言葉
// 物語の先のことは言わない。人物名は出さない。俳優の顔・ロゴ・ポスターや漫画の絵の構図は使わない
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
const COOK = MAN('#e8ecf4', { hair: '#1c1a1c', pants: '#3c4458' }), HAIRM = MAN('#e0a040', { hair: '#7c5434', pants: '#5c6c50' });
const wk = (x, z, ry = 0) => { const p = pp(COOK, x, z, ry, 0.09); bx(0.07, 0.38, 0.02, '#3c6c98', 0, 1.24, 0.15, 0, p); return p; };
const ck = (x, z, ry = 0) => { const p = pp(COOK, x, z, ry, 0.09); bx(0.4, 0.72, 0.02, '#4c8068', 0, 0.98, 0.155, 0, p); for (const s of [-1, 1]) bx(0.05, 0.3, 0.02, '#4c8068', s * 0.15, 1.4, 0.155, 0, p); return p; };
const br = (x, z, ry = 0) => { const p = pp(HAIRM, x, z, ry, 0.14); bx(0.16, 0.05, 0.02, '#7c5434', 0, 0.155, 0.2, 0, p.userData.head); bx(0.1, 0.07, 0.02, '#7c5434', 0, 0.05, 0.2, 0, p.userData.head); return p; };
const bowl = (k, x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); cyl(0.17, 0.09, 0.14, ['#f4f4f0', '#8c3028', '#3c6c98'][k % 3], 0, 0.07, 0, g, 24); if (k === 0) { const r = sph(0.15, '#fffaf0', 0, 0.14, 0, g); r.scale.y = 0.55; } else { cyl(0.155, 0.155, 0.02, ['', '#b87838', '#e8d8a0'][k], 0, 0.14, 0, g, 24); for (let i = 0; i < 4; i++) bx(0.05, 0.03, 0.05, i % 2 ? '#fffaf0' : '#4c9858', Math.cos(i * 1.6) * 0.08, 0.16, Math.sin(i * 1.6) * 0.08, i, g); } g.scale.setScalar(s); return g; };
const dish = (k, x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); cyl(0.26, 0.19, 0.05, '#f4f4f8', 0, 0.025, 0, g, 30); if (k === 0) { const f = sph(0.15, '#d88858', 0, 0.09, 0, g); f.scale.set(1.3, 0.35, 0.6); const t = cone(0.08, 0.1, '#d88858', 0.2, 0.09, 0, 4, g); t.rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) bx(0.015, 0.02, 0.14, '#8c4828', -0.08 + i * 0.08, 0.14, 0, 0.3, g); } if (k === 1) { for (let i = 0; i < 7; i++) sph(0.06, ['#4c9c50', '#e07838', '#f0c850'][i % 3], Math.cos(i * 0.9) * 0.11 * (i ? 1 : 0), 0.09, Math.sin(i * 0.9) * 0.11 * (i ? 1 : 0), g); } if (k === 2) { for (let i = 0; i < 4; i++) { const e = bx(0.09, 0.09, 0.13, '#f4cc50', -0.15 + i * 0.1, 0.09, 0, 0, g); } } g.scale.setScalar(s); return g; };
const steam = (n = 8) => Array.from({ length: n }, () => sph(0.1, gl('#ffffff', 0.35), 0, 0, 0));
const puff = (l, c, x, y, z, w = 0.3, h = 0.8) => l.forEach((m, i) => { const u = (c * 0.45 + i / l.length) % 1; m.position.set(x + Math.sin(i * 2.3 + c) * w * (0.4 + u), y + u * h, z); m.scale.setScalar(0.5 + u * 1.1); m.material.opacity = 0.38 * Math.sin(u * Math.PI); });
const veg = (k, x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); if (k === 0) { const q = cone(0.07, 0.34, '#f08030', 0, 0, 0, 12, g); q.rotation.z = Math.PI; for (let i = 0; i < 3; i++) bx(0.025, 0.14, 0.025, '#4ca050', -0.03 + i * 0.03, 0.22, 0, 0, g).rotation.z = 0.3 - i * 0.3; } if (k === 1) { sph(0.14, '#8cc860', 0, 0, 0, g); sph(0.11, '#b0dc80', 0.02, 0.02, 0.06, g); } if (k === 2) { sph(0.11, '#e04038', 0, 0, 0, g).scale.y = 0.85; bx(0.1, 0.02, 0.1, '#4ca050', 0, 0.1, 0, 0.6, g); } if (k === 3) { const q = cyl(0.045, 0.045, 0.42, '#f8f8f0', 0, -0.04, 0, g, 12); cyl(0.05, 0.045, 0.2, '#5cb058', 0, 0.24, 0, g, 12); } if (k === 4) { bx(0.3, 0.2, 0.08, '#f8f8f8', 0, 0, 0, 0, g); bx(0.24, 0.14, 0.02, '#e87868', 0, 0, 0.045, 0, g); } g.scale.setScalar(s); return g; };
const A1 = set(() => { room(6, 8, '#a8bcc8', '#7c8490', -6.4); const ck0 = clockFace(0.36, -0.12, 2.25, -6.15); bx(1.2, 1.0, 0.05, '#e8f0f4', -1.15, 1.9, -6.27); bx(1.06, 0.86, 0.03, gl('#f8b878'), -1.15, 1.9, -6.23); const ds = []; for (const [x, z, c] of [[-0.95, -5.3, '#8c6ca0'], [-0.15, -5.5, '#58907c']]) { const q = pp(x < -0.5 ? LADY(c) : MAN(c), x, z - 0.35, 0.4, 0.07); sit(q, -0.22); q.userData.legs.forEach(l => { l.visible = false; }); ds.push(q); bx(0.72, 0.06, 0.5, '#d8c0a0', x, 0.86, z + 0.15); bx(0.72, 0.8, 0.04, '#b89c7c', x, 0.44, z + 0.36); bx(0.34, 0.26, 0.03, '#2c3040', x + 0.1, 1.04, z + 0.2); } bx(0.9, 2.3, 0.06, '#8c6448', 1.15, 1.15, -6.27); bx(0.78, 2.15, 0.04, gl('#f8d8a0'), 1.15, 1.1, -6.23); const p = wk(0.5, -4.5, 0.9); const b = grp(0, 0, 0); bx(0.14, 0.3, 0.44, '#6c4430', 0, 0, 0, 0, b); bx(0.04, 0.1, 0.18, '#3c2c24', 0, 0.19, 0, 0, b); const wi = [0, 1, 2].map(i => bx(0.5, 0.03, 0.02, gl('#ffffff', 0.8), 0, 0.8 + i * 0.35, -4.5)); lamp('#fff4e0', 6, 6, 0.2, 2.3, -2.8); return { ck0, ds, p, b, wi }; });
const A2 = set(() => { room(6, 8, '#f4e0a8', '#c8b898', -6.4); for (let r = 0; r < 3; r++) { bx(2.9, 0.07, 0.5, '#6cac88', 0, 0.98 + r * 0.52, -5.9); for (let k = 0; k < 8; k++) veg((k + r * 2) % 5, -1.2 + k * 0.345, 1.2 + r * 0.52, -5.75, 0.82); bx(2.9, 0.1, 0.02, '#f8f8f0', 0, 0.97 + r * 0.52, -5.63); } const p = wk(-0.15, -4.5, 0.2); const k = grp(0.5, 0.95, -4.1); bx(0.62, 0.3, 0.42, '#e05040', 0, 0, 0, 0, k); const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.022, 8, 24, Math.PI), M('#3c4050')), 0, 0.14, 0, 0, k); veg(3, -0.18, 0.28, 0, 0.9, k).rotation.z = 0.25; veg(1, 0.05, 0.2, 0.05, 0.9, k); veg(2, 0.22, 0.2, 0, 0.9, k); lamp('#fff8e8', 6, 6, 0, 2.3, -2.8); return { p, k }; });
const QS = [T('特売', '#e0242e', '#fff080', 0.62), T('半額', '#f0c020', '#c01820', 0.62)];
const B1 = set(() => { back('#4c9c84', '#3c8470'); const p = wk(0, -4.3, 0); p.position.y = -0.55; const bb = grp(0, 2.15, -4.7); for (const [x, y, r] of [[-0.75, 0, 0.36], [-0.25, 0.1, 0.44], [0.3, 0.08, 0.44], [0.78, 0, 0.34], [-0.45, -0.16, 0.34], [0.45, -0.16, 0.34]]) sph(r, gl('#ffffff'), x, y, -0.2, bb).scale.z = 0.15; const ds = [bowl(0, -0.72, -0.1, 0.05, 1.05, bb), dish(0, -0.24, -0.06, 0.05, 1.0, bb), dish(1, 0.27, -0.06, 0.05, 1.0, bb), bowl(1, 0.75, -0.1, 0.05, 1.05, bb)]; ds.forEach(d => { d.rotation.x = 0.5; }); lamp('#f4fff8', 6, 6, 0, 2.2, -2.8); return { p, bb, ds }; });
const MON = T('月 2万5千円', '#ffffff', '#c03040', 1.05, 92);
const B2 = set(() => { back('#e08848', '#c07038'); disc(1.25, gl('#f0a868'), 0, 1.5, -6.8); bx(2.8, 0.1, 1.0, '#a86840', 0, 0.94, -4.4); bx(2.6, 0.9, 0.8, '#8c5434', 0, 0.45, -4.5); const w = grp(-0.55, 1.02, -4.3, 0.25); bx(0.62, 0.42, 0.14, '#7c3c34', 0, 0.21, 0, 0, w); bx(0.64, 0.05, 0.16, '#5c2c28', 0, 0.42, 0, 0, w); sph(0.045, GOLD, -0.03, 0.48, 0.02, w); sph(0.045, GOLD, 0.04, 0.48, 0.02, w); const nt = grp(0.5, 1.33, -4.35, -0.2); bx(0.66, 0.66, 0.05, '#4c8068', 0, 0, 0, 0, nt); bx(0.58, 0.6, 0.02, '#fffaf0', 0.02, 0, 0.03, 0, nt); for (let i = 0; i < 5; i++) { bx(0.28, 0.03, 0.01, '#7c8494', -0.08, 0.2 - i * 0.1, 0.045, 0, nt); bx(0.1, 0.03, 0.01, '#c04848', 0.2, 0.2 - i * 0.1, 0.045, 0, nt); } const cs = [0, 1, 2, 3, 4].map(i => { const q = cyl(0.1, 0.1, 0.035, i % 2 ? '#d8dce4' : GOLD, -0.02 + (i > 2 ? 0.16 : 0), 1.01 + (i % 3) * 0.04, -3.98, G, 24); return q; }); lamp('#fff4e0', 6, 6, 0, 2.3, -2.8); return { w, nt, cs }; });
const C1 = set(() => { room(6, 8, '#f0d8b8', '#a87c58', -6.3); for (let i = 0; i < 9; i++) for (let r = 0; r < 3; r++) bx(0.32, 0.3, 0.02, (i + r) % 2 ? '#fff8ec' : '#a8d0c0', -1.44 + i * 0.36, 1.1 + r * 0.34, -6.17); bx(2.8, 0.06, 0.35, '#a87048', 0, 2.3, -6.0); for (let i = 0; i < 6; i++) cyl(0.09, 0.09, 0.24, ['#e07050', '#78a860', '#f0c060'][i % 3], -1.1 + i * 0.44, 2.45, -5.95); const p = ck(-0.42, -4.95, 0.3); bx(3.2, 0.86, 0.75, '#e8e0d0', 0, 0.43, -4.3); bx(3.3, 0.06, 0.85, '#8c6c50', 0, 0.88, -4.3); const pt = grp(0.45, 0.92, -4.2); cyl(0.33, 0.3, 0.34, '#d84838', 0, 0.17, 0, pt, 30); cyl(0.34, 0.34, 0.03, '#f4e8d8', 0, 0.35, 0, pt, 30); for (const s of [-1, 1]) bx(0.12, 0.05, 0.1, '#8c2c24', s * 0.38, 0.24, 0, 0, pt); const ld = grp(0.3, 1.45, -4.2); cyl(0.022, 0.022, 0.6, '#c8a070', 0, 0, 0, ld, 8); ld.rotation.z = 0.35; dish(2, -0.55, 0.92, -3.98, 1.0); dish(0, -1.02, 0.92, -4.1, 0.95); const st = steam(10); lamp('#fff4e0', 6, 6, 0, 2.3, -2.8); return { p, pt, ld, st }; });
const C2 = set(() => { room(6, 8, '#e8c898', '#a07850', -6.4); bx(1.15, 2.4, 0.08, '#fff4e0', 0.62, 1.2, -6.27); bx(0.98, 2.25, 0.04, gl('#34406c'), 0.62, 1.14, -6.21); const dr = grp(1.1, 1.14, -6.1); bx(0.95, 2.2, 0.06, '#8c5838', -0.47, 0, 0, 0, dr); const q = br(0.55, -5.4, -0.3); const p = ck(-0.72, -4.9, 0.6); bx(2.0, 0.07, 0.8, '#c08850', 0, 0.86, -4.1); for (const s of [-1, 1]) bx(0.08, 0.84, 0.08, '#9c6c40', s * 0.9, 0.42, -4.1); bowl(0, -0.42, 0.9, -4.0, 0.95); bowl(1, 0.42, 0.9, -4.0, 0.95); dish(0, 0, 0.9, -4.1, 0.95); const st = steam(6); lamp('#fff4e0', 6, 6, 0, 2.3, -2.8); return { dr, q, p, st }; });
const HI = T('ただいま！', '#ffffff', '#b05c28', 0.72);
const D1 = set(() => { room(6, 8, '#d87868', '#a0685c', -6.4); const lm = grp(0, 2.35, -4.9); cone(0.42, 0.3, '#fff0c8', 0, 0, 0, 26, lm); sph(0.1, gl('#fff8d0'), 0, -0.14, 0, lm); cyl(0.012, 0.012, 2, '#4c3830', 0, 1.1, 0, lm, 6); const a = ck(-0.72, -4.8, 0.7), b = br(0.72, -4.8, -0.7); bx(1.9, 0.08, 0.9, '#c08850', 0, 0.94, -4.2); for (const s of [-1, 1]) bx(0.08, 0.9, 0.08, '#9c6c40', s * 0.85, 0.46, -4.2); for (const s of [-1, 1]) { bowl(0, s * 0.62, 0.98, -4.05, 0.85); bowl(1, s * 0.36, 0.98, -3.95, 0.85); } dish(0, -0.24, 0.98, -4.35, 0.85); dish(1, 0.24, 0.98, -4.35, 0.85); dish(2, 0, 0.98, -4.05, 0.85); const ht = Array.from({ length: 7 }, (_, i) => heart(0.09, ['#ffffff', '#ffd0c8'][i % 2], 0, 0, 0)); lamp('#fff0d8', 7, 6, 0, 2.2, -2.9); return { a, b, ht }; });
const D2 = set(() => { room(6, 8, '#64788c', '#545c6c', -6.4); for (let i = 0; i < 3; i++) { bx(0.8, 1.5, 0.35, '#8c6c54', -1.1 + i * 1.1, 1.3, -6.2); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) bx(0.1, 0.34, 0.05, ['#a84c44', '#3c6c98', '#d0b060', '#4c8068'][(r + k + i) % 4], -1.35 + i * 1.1 + k * 0.125, 0.85 + r * 0.46, -6.0); } const a = pp(LADY('#c87898', { hair: '#4c3428' }), -0.95, -5.2, 0.5, 0.08), b = pp(MAN('#78a068', { hair: '#5c4030' }), 0.95, -5.2, -0.5, 0.08); const p = wk(0, -4.3, 0); const mk = grp(0, 0.12, 0.215, 0, p.userData.head); for (const s of [-1, 1]) bx(0.17, 0.035, 0.012, '#e0343c', 0, 0, 0, 0, mk).rotation.z = s * 0.7; lamp('#f0f4ff', 6, 6, 0, 2.3, -2.8); return { a, b, p }; });
const QD = [0, 1].map(() => T('？', '#ffffff', '#40506c', 0.45, 110));
const Y = T('2019', GOLD, INK, 0.85, 110);
const E1 = set(() => { bx(30, 18, 0.2, gl('#2c3068'), 0, 5, -24); bx(80, 0.05, 50, '#3c3c64', 0, 0.02, -20); stars(30, 2.5, 8, -20, 12); disc(0.9, gl('#ffe8a0'), -3.9, 5.0, -19); disc(0.8, gl('#2c3068'), -3.5, 5.25, -18.9); bx(2.2, 0.55, 0.7, '#7c5444', 0, 0.55, -4.9); bx(1.75, 1.05, 0.12, '#14161c', 0, 1.42, -4.9); bx(1.62, 0.92, 0.02, gl('#f0a860'), 0, 1.42, -4.83); const b = bowl(0, 0, 1.15, -4.7, 1.9); b.rotation.x = 0.25; const st = steam(7); lamp('#f0f0ff', 5, 6, 0, 2.2, -2.8); return { b, st }; });
const E2 = set(() => { bx(7, 9, 0.2, '#34587c', -3.5, 3, -7); bx(7, 9, 0.2, '#c86c50', 3.5, 3, -7); bx(80, 0.05, 30, '#5c5054', 0, 0.02, -10); bx(0.05, 7, 0.05, gl('#ffffff'), 0, 2, -6.8); const sc = grp(-0.7, 1.5, -4.5); cyl(0.3, 0.34, 0.07, GOLD, 0, -0.62, 0, sc, 28); cyl(0.035, 0.035, 1.3, GOLD, 0, 0, 0, sc, 12); sph(0.07, GOLD, 0, 0.68, 0, sc); const bm = grp(0, 0.5, 0, 0, sc); bx(1.0, 0.045, 0.05, GOLD, 0, 0, 0, 0, bm); const pn = [-1, 1].map(s => { const g = grp(s * 0.48, 0, 0, 0, bm); for (const k of [-1, 1]) bx(0.012, 0.44, 0.012, '#f0d890', k * 0.09, -0.21, 0, 0, g).rotation.z = k * 0.4; cyl(0.2, 0.12, 0.07, GOLD, 0, -0.44, 0, g, 24); return g; }); const sz = grp(0.72, 1.55, -4.4); const bl = [-1, 1].map(s => { const g = grp(0, 0, 0, 0, sz); const q = bx(0.08, 0.8, 0.03, '#e8ecf4', 0, 0.38, 0, 0, g); bx(0.05, 0.34, 0.03, '#e8ecf4', 0, -0.16, 0, 0, g); ring(0.13, 0.035, '#2c3040', 0, -0.44, 0, g); return g; }); cyl(0.045, 0.045, 0.08, '#e0343c', 0, 0, 0.02, sz, 16).rotation.x = Math.PI / 2; lamp('#fff8f0', 7, 6, 0, 2.3, -2.8); return { bm, pn, bl }; });
const F1 = set(() => { back('#e8b040', '#c89030'); for (let i = 0; i < 12; i++) { const q = bx(0.12, 7, 0.02, gl('#f4c860'), 0, 1.4, -6.85); q.rotation.z = i * Math.PI / 12; } const bk = grp(0, 1.3, -4.6); bk.rotation.x = -0.15; const pg = [-1, 1].map(s => { const g = grp(0, 0, 0, -s * 0.22, bk); bx(0.9, 1.2, 0.05, '#fffaf0', s * 0.46, 0, 0, 0, g); const c = ['#a8d0e0', '#f0b8a8', '#c8e0a8']; for (const [x, y, w, h, k] of s < 0 ? [[0, 0.34, 0.76, 0.42, 0], [-0.2, -0.24, 0.36, 0.62, 1], [0.2, -0.24, 0.36, 0.62, 2]] : [[-0.2, 0.28, 0.36, 0.54, 2], [0.2, 0.28, 0.36, 0.54, 0], [0, -0.3, 0.76, 0.5, 1]]) { bx(w, h, 0.01, '#2c2c34', s * 0.46 + x, y, 0.03, 0, g); bx(w - 0.03, h - 0.03, 0.012, c[k], s * 0.46 + x, y, 0.033, 0, g); } return g; }); const o = [dish(0, -0.46, 1.52, -4.25, 0.8), bowl(0, 0.3, 1.5, -4.25, 0.9), dish(1, 0.47, 0.92, -4.2, 0.9), bowl(1, -0.6, 0.95, -4.2, 0.9)]; o.forEach(d => { d.rotation.x = 0.7; }); lamp('#fffaf0', 7, 6, 0, 2.3, -2.8); return { bk, o }; });
const TT = T('○○○○○○○？', PAPER, INK, 1.15, 84);
const F2 = set(() => { back('#3c5c9c', '#304c84'); const cl = grp(0, 1.5, -4.9); bx(2.1, 1.25, 0.06, '#fffaf0', 0, 0, 0, 0, cl); bx(2.1, 0.22, 0.07, '#e04848', 0, 0.55, 0, 0, cl); for (let i = 0; i < 5; i++) cyl(0.025, 0.025, 0.14, '#c8d0e0', -0.8 + i * 0.4, 0.68, 0.02, cl, 8); for (const s of [0, 1]) bx(0.86, 0.84, 0.02, s ? '#e8ecf4' : '#ffe8a0', -0.48 + s * 0.96, -0.06, 0.04, 0, cl); const d = bowl(0, -0.48, 1.18, -4.55, 1.7); d.rotation.x = 0.35; const ar = arrow('#e04848', 0, 0, 0, -1); ar.scale.setScalar(1.25); const st = steam(6); const p = grp(0.48, 1.44, -4.8); sph(0.1, '#98a4b8', 0, 0.14, 0, p).scale.z = 0.3; bx(0.28, 0.2, 0.02, '#98a4b8', 0, -0.06, 0, 0, p); lamp('#f8f8ff', 6, 6, 0, 2.3, -2.8); return { d, ar, st }; });
const VIEWS = [
  V(A1, '#a8bcc8', 1.05, 1.0, (c) => { A1.ck0.userData.set(Math.PI * 2 * 6 + 0.0001); const k = Math.min(c, 4.6); poseWalk(A1.p, c * 9, 1.0); A1.p.position.x = 0.3 + k * 0.06; A1.p.rotation.y = 0.75; nod(A1.p, 0, -0.35); A1.b.position.set(A1.p.position.x - 0.3, 0.72 + Math.sin(c * 9) * 0.03, -4.3); A1.b.rotation.y = 0.75; A1.wi.forEach((m, i) => { const u = (c * 1.4 + i * 0.33) % 1; m.position.x = A1.p.position.x - 0.45 - u * 0.55; m.material.opacity = 0.7 * (1 - u); }); A1.ds.forEach((q, i) => nod(q, 0.05, (i ? 0.25 : 0.35))); }),
  V(A2, '#f4e0a8', 0.95, 0.95, (c) => { nod(A2.p, 0, Math.sin(c * 3.2) * 0.6); arms(A2.p, -1.2 + Math.sin(c * 4) * 0.25, -0.9); A2.k.position.y = 0.97 + Math.sin(c * 4) * 0.015; return () => QS.forEach((q, i) => { at(q, i ? 0.95 : -0.95, i ? 2.05 : 2.28, -4.6, (c - 0.4 - i * 0.5) / 0.25); }); }),
  V(B1, '#4c9c84', 1.05, 1.0, (c) => { nod(B1.p, -0.15, Math.sin(c * 1.5) * 0.2); arms(B1.p, -0.2, -1.95); B1.p.userData.arms[1].rotation.z = -0.3; B1.bb.scale.setScalar(easeB((c + 0.1) / 0.4)); B1.ds.forEach((d, i) => { d.scale.setScalar(1.05 * easeB((c - 0.3 - i * 0.4) / 0.3)); d.position.y = -0.1 + Math.sin(c * 2 + i) * 0.02; }); }),
  V(B2, '#e08848', 1.0, 1.0, (c) => { B2.nt.rotation.z = Math.sin(c * 1.6) * 0.04; B2.w.rotation.z = Math.sin(c * 2.2) * 0.04; B2.cs.forEach((q, i) => { q.position.y = 1.01 + (i % 3) * 0.04 + Math.max(0, 0.9 - (c - i * 0.15) * 2.4); }); return () => at(MON, 0, 2.15, -4.2, (c - 0.6) / 0.3); }),
  V(C1, '#f0d8b8', 0.95, 0.95, (c) => { arms(C1.p, -0.7, -1.25 + Math.sin(c * 3) * 0.1); nod(C1.p, 0.22, 0.25); C1.ld.position.set(0.42 + Math.cos(c * 3) * 0.09, 1.46, -4.2 + Math.sin(c * 3) * 0.06); puff(C1.st, c, 0.48, 1.4, -4.3, 0.2, 0.85); }),
  V(C2, '#e8c898', 0.95, 0.95, (c) => { C2.dr.rotation.y = -1.5 * easeB((c + 0.3) / 0.45); const k = clamp(c / 1.6); poseWalk(C2.q, c * 7, k < 1 ? 0.7 : 0); C2.q.position.z = -5.6 + k * 0.55; C2.q.userData.arms[1].rotation.x = -2.6; C2.q.userData.arms[1].rotation.z = -0.3 - Math.sin(c * 8) * 0.2; nod(C2.p, 0.05, 0.3); arms(C2.p, -0.9, -0.9); puff(C2.st, c, 0, 1.05, -4.1, 0.4, 0.5); return () => at(HI, 0.35, 2.36, -4.4, (c - 0.7) / 0.25); }),
  V(D1, '#d87868', 1.0, 1.0, (c) => { const e = Math.sin(c * 3); arms(D1.a, -0.6, -1.35 - Math.max(0, e) * 0.6); arms(D1.b, -0.6 - 0.9 * Math.max(0, -e), -1.1); nod(D1.a, 0.08, 0.05); nod(D1.b, 0.08 + Math.sin(c * 5) * 0.06, -0.05); rise(D1.ht, c, 0, 1.5, -4.4, 0.9, 0.85); }),
  V(D2, '#64788c', 1.1, 1.0, (c) => { nod(D2.p, 0.12, Math.sin(c * 1.6) * 0.3); arms(D2.p, -0.5, -0.5); nod(D2.a, 0, 0.2); nod(D2.b, 0, -0.2); arms(D2.a, -0.9, 0); arms(D2.b, 0, -0.9); return () => QD.forEach((q, i) => at(q, i ? 0.85 : -0.85, 2.28, -4.8, (c - 0.5 - i * 0.4) / 0.25)); }),
  V(E1, '#2c3068', 1.2, 1.0, (c) => { E1.b.rotation.y = c * 0.6; puff(E1.st, c, 0, 1.5, -4.5, 0.2, 0.45); return () => at(Y, 0, 2.3, -4.2, (c - 0.5) / 0.3); }),
  V(E2, '#5c5054', 1.1, 1.0, (c) => { const a = Math.sin(c * 1.7) * 0.2; E2.bm.rotation.z = a; E2.pn.forEach(g => { g.rotation.z = -a; }); const o = 0.16 + Math.max(0, Math.sin(c * 6)) * 0.3; E2.bl[0].rotation.z = o; E2.bl[1].rotation.z = -o; }),
  V(F1, '#e8b040', 0.95, 1.0, (c) => { F1.bk.rotation.z = Math.sin(c * 1.4) * 0.03; F1.o.forEach((d, i) => { d.scale.setScalar(0.95 * easeB((c - 0.2 - i * 0.3) / 0.3)); d.position.z = -4.22 + Math.sin(c * 2.4 + i) * 0.03; d.rotation.y = Math.sin(c * 1.5 + i) * 0.3; }); }),
  V(F2, '#3c5c9c', 1.1, 1.0, (c) => { F2.ar.position.set(0.02 + Math.sin(c * 5) * 0.06, 1.42, -4.5); F2.d.rotation.y = c * 0.5; puff(F2.st, c, -0.48, 1.5, -4.4, 0.14, 0.35); return () => at(TT, 0, 2.38, -4.1, (c - 0.3) / 0.3); }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0,3.2];
const LABELS = ['定時に、消える男', '行き先は、スーパー', '頭の中は、今夜の献立', '食費の、きびしい決まり', '台所の、いいにおい', 'もう一人が、帰ってくる', '恋人どうしの、食卓', '職場では、言えない', '2019年の、日本ドラマ', '弁護士と、美容師', '原作は、人気の漫画', '前の日の、ごはん'];
const SUBS = [
  [1.0, 4.6, '毎日、定時ぴったりに<br>職場から、消える男がいる。'],
  [4.6, 9.0, '急いで向かう、行き先は<br>近所の、安売りスーパー。'],
  [9.2, 13.2, '食材を、すばやく選びながら<br>頭の中で、献立を組み立てる。'],
  [13.2, 17.0, 'ゆずれない、決まりがある。<br>食費は、月2万5千円まで。'],
  [17.2, 21.0, 'おかず三品と、ごはんに<br>みそ汁。手早く、仕上げていく。'],
  [21.0, 25.0, '夕食が、できあがるころ<br>もう一人が、帰ってくる。'],
  [25.2, 29.0, 'いっしょに暮らす、恋人だ。<br>男二人で、かこむ食卓。'],
  [29.0, 33.0, 'でも、まわりの目も気になる。<br>職場では、まだ言えていない。'],
  [33.2, 37.4, '2019年の、日本のドラマ。<br>テレビ東京の、深夜に放送。'],
  [37.4, 41.8, '西島秀俊が、弁護士役。<br>内野聖陽が、美容師役。'],
  [42.2, 45.6, '原作は、よしながふみの漫画。<br>日々の食卓を、描いた物語。'],
  [45.6, 49.0, 'タイトルは、前の日の<br>ごはんを、たずねる言葉。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>きのう何食べた？。'],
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
    id: 'q327', v2: true, answer: 'きのう何食べた？',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 32710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '毎日、定時ぴったりに職場から、消える男がいる。': 'まいにち、ていじぴったりに、しょくばから、きえるおとこがいる。', '急いで向かう、行き先は近所の、安売りスーパー。': 'いそいでむかう、いきさきは、きんじょの、やすうりスーパー。', '食材を、すばやく選びながら頭の中で、献立を組み立てる。': 'しょくざいを、すばやくえらびながら、あたまのなかで、こんだてをくみたてる。', 'ゆずれない、決まりがある。食費は、月2万5千円まで。': 'ゆずれない、きまりがある。しょくひは、つきにまんごせんえんまで。', 'おかず三品と、ごはんにみそ汁。手早く、仕上げていく。': 'おかずさんぴんと、ごはんに、みそしる。てばやく、しあげていく。', '夕食が、できあがるころもう一人が、帰ってくる。': 'ゆうしょくが、できあがるころ、もうひとりが、かえってくる。', 'いっしょに暮らす、恋人だ。男二人で、かこむ食卓。': 'いっしょにくらす、こいびとだ。おとこふたりで、かこむしょくたく。', 'でも、まわりの目も気になる。職場では、まだ言えていない。': 'でも、まわりのめもきになる。しょくばでは、まだいえていない。', '2019年の、日本のドラマ。テレビ東京の、深夜に放送。': 'にせんじゅうきゅうねんの、にほんのドラマ。テレビとうきょうの、しんやにほうそう。', '西島秀俊が、弁護士役。内野聖陽が、美容師役。': 'にしじまひでとしが、べんごしやく。うちのせいようが、びようしやく。', '原作は、よしながふみの漫画。日々の食卓を、描いた物語。': 'げんさくは、よしながふみのまんが。ひびのしょくたくを、えがいたものがたり。', 'タイトルは、前の日のごはんを、たずねる言葉。': 'タイトルは、まえのひの、ごはんを、たずねることば。', 'このドラマ、わかった？': 'このドラマ、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、きのう何食べた？。': 'こたえは、きのう、なにたべた。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'このドラマの': 'このドラマの' },
    caption: 'このドラマのタイトル、わかる？\n毎日、定時ぴったりに職場から消える男がいる。急いで向かう先は、近所の安売りスーパー。\n頭の中は、もう今夜の献立でいっぱい。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'FOD', 'グルメドラマ', '日本ドラマ', 'ドラマ好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'きのう<br>何食べた？', info: 'FOD・Prime Video｜日本のドラマ・全12話', answerSize: 140 });
