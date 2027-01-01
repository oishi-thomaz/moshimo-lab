import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #325 リブート（ドラマ・日本・TBS 日曜劇場・2026年1月18日〜3月29日・全10話。Netflix と U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/ributo-2026（定額：Netflix）と Filmarks の配信欄（U-NEXT 見放題・Netflix 見放題）と公式サイト（U-NEXT全話配信中）で2027/1/1確認。
//   Filmarks 4.0・レビュー29,045件 filmarks.com/dramas/17057/22937。目安の3万件に955件足りないが、3万件以上のドラマで見放題・条件に合うものはほぼ出し終えているので、2026年の日曜劇場の話題作として入れる）
// 確かめた事実（2027/1/1）：
//   ・tbs.co.jp/REBOOT_tbs/about/：妻、息子、母と4人で洋菓子店を営むお人好しなパティシエ。2年半前に妻が失踪し、刑事が現れたところから動き始める。身に覚えのない証拠で妻殺しの犯人に仕立て上げられる。
//     刑事は裏社会とつながる悪徳刑事。真犯人を自分で見つけるため、家族と過去を捨てて刑事の顔に変わる＝リブート（再起動）。手を貸す公認会計士は味方か敵かわからない。主演 鈴木亮平の一人二役。日曜よる9時
//   ・ja.wikipedia.org リブート (テレビドラマ)：東京の下町の洋菓子店。回数10・放送期間
// 構成：1 刑事が来た・疑われた → 2 ケーキ職人・無実の罪 → 3 悪いうわさの刑事・真犯人さがし → 4 味方か敵か・家族も過去も捨てる → 5 2026年・日曜よる9時・一人二役 → 6 決め手：顔を変えてなりすます・意味は再起動
// 会計士や刑事の正体・妻のこと・真犯人・結末は言わない。人物名は出さない。血や凶器は見せない。俳優の顔・ロゴ・ポスターの構図は使わない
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
const HUS = MAN('#f4f0e8', { hair: '#3a2c24', pants: '#5c6478' }), DET = MAN('#3c3a48', { hair: '#16141a', pants: '#24222c' }), ACC = LADY('#2c6c74', { hair: '#241c20', pants: '#242c38' });
const hus = (x, z, ry = 0, hat = false) => { const p = pp(HUS, x, z, ry, 0.08); bx(0.36, 0.62, 0.02, '#8cb8d8', 0, 0.98, 0.15, 0, p); if (hat) { const h = p.userData.head; cyl(0.23, 0.21, 0.16, '#ffffff', 0, 0.58, 0, h, 24); const c = sph(0.28, '#ffffff', 0, 0.74, 0, h); c.scale.y = 0.62; } return p; };
const det = (x, z, ry = 0) => { const p = suit(pp(DET, x, z, ry, 0.1), '#8c2434'); for (const s of [-1, 1]) { const b = bx(0.1, 0.03, 0.02, '#16141a', s * 0.085, 0.35, 0.2, 0, p.userData.head); b.rotation.z = s * 0.35; } for (const s of [-1, 1]) bx(0.17, 0.5, 0.3, '#2c2a36', s * 0.17, 0.7, 0.01, 0, p); return p; };
const cake = (x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); cyl(0.5, 0.5, 0.05, '#e8ecf4', 0, 0.02, 0, g, 36); cyl(0.42, 0.42, 0.17, '#f8e0b0', 0, 0.13, 0, g, 36); cyl(0.425, 0.425, 0.06, '#e86078', 0, 0.23, 0, g, 36); cyl(0.43, 0.43, 0.16, '#fffaf0', 0, 0.33, 0, g, 36); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; sph(0.07, '#ffffff', Math.cos(a) * 0.33, 0.43, Math.sin(a) * 0.33, g); const b = cone(0.06, 0.13, '#e0242e', Math.cos(a) * 0.33, 0.52, Math.sin(a) * 0.33, 12, g); } g.scale.setScalar(s); return g; };
const A1 = set(() => { room(6, 8, '#48587c', '#6c5c58', -6.4); bx(1.25, 2.5, 0.1, '#f0e8d8', 0.55, 1.25, -6.25); bx(1.05, 2.3, 0.05, gl('#141c34'), 0.55, 1.2, -6.18); const dr = grp(0.02, 1.2, -6.1); bx(1.0, 2.25, 0.06, '#8c5c40', 0.5, 0, 0, 0, dr); sph(0.05, GOLD, 0.88, 0, 0.07, dr); const d = det(0.55, -5.5, -0.25); const bd = grp(0.3, 1.5, -5.0); bx(0.2, 0.28, 0.04, '#16141a', 0, 0, 0, 0, bd); star(GOLD, 0, 0.02, 0.03, bd, 0.08); const h = hus(-0.62, -4.5, 0.75); const f = grp(-1.0, 2.15, -6.2); bx(0.72, 0.6, 0.05, '#a87848', 0, 0, 0, 0, f); bx(0.6, 0.48, 0.02, '#dce8f0', 0, 0, 0.03, 0, f); bx(0.15, 0.2, 0.01, '#7ca8c8', -0.13, -0.12, 0.05, 0, f); sph(0.07, '#eac4a2', -0.13, 0.05, 0.05, f).scale.z = 0.3; bx(0.15, 0.2, 0.01, '#8c98a8', 0.13, -0.12, 0.05, 0, f); sph(0.07, '#8c98a8', 0.13, 0.05, 0.05, f).scale.z = 0.3; lamp('#ffe8c8', 6, 6, -0.4, 2.3, -3.0); const L = lamp('#a0b8ff', 4, 5, 0.6, 2.2, -4.6); return { dr, d, bd, h, L }; });
const QA = T('？', '#e24050', '#ffffff', 0.45, 110);
const A2 = set(() => { back('#a83444', '#8c2c3c'); for (let i = 0; i < 12; i++) { const q = bx(0.1, 7, 0.02, gl('#bc4454'), 0, 1.4, -6.85); q.rotation.z = i * Math.PI / 12; } const h = hus(0, -4.6, 0); const bs = [[-0.98, 2.15], [0.98, 2.15], [-1.02, 1.35], [1.02, 1.35]].map(([x, y], i) => { const g = grp(x, y, -4.5); bx(0.5, 0.56, 0.02, gl('#ffffff', 0.5), 0, 0, 0, 0, g); bx(0.5, 0.08, 0.03, '#f0c040', 0, 0.28, 0, 0, g); if (i === 0) { ring(0.08, 0.02, GOLD, -0.08, 0.06, 0.03, g); bx(0.2, 0.03, 0.02, GOLD, 0.08, 0.06, 0.03, 0, g); bx(0.03, 0.07, 0.02, GOLD, 0.15, 0.02, 0.03, 0, g); } if (i === 1) { bx(0.16, 0.2, 0.03, '#3c4454', 0, -0.06, 0.03, 0, g); for (let k = 0; k < 4; k++) bx(0.032, 0.13, 0.03, '#3c4454', -0.062 + k * 0.041, 0.1, 0.03, 0, g); bx(0.11, 0.045, 0.03, '#3c4454', 0.11, -0.04, 0.03, 0, g).rotation.z = 0.7; } if (i === 2) { bx(0.24, 0.3, 0.02, '#f4f0e0', 0, -0.02, 0.03, 0, g); for (let k = 0; k < 4; k++) bx(0.17, 0.018, 0.01, '#5a6070', 0, 0.07 - k * 0.06, 0.045, 0, g); } if (i === 3) { for (let k = 0; k < 3; k++) ring(0.05 + k * 0.045, 0.01, '#14161c', 0, -0.02, 0.03, g).scale.y = 1.25; } return g; }); const ar = [-1, 1].map(s => arrow('#ffe060', s * 0.55, 1.75, -4.3, -s)); lamp('#fff0e8', 7, 6, 0, 2.3, -2.8); return { h, bs, ar }; });
const B1 = set(() => { room(6, 8, '#f0b0b8', '#c89080', -6.3); for (let r = 0; r < 2; r++) { bx(2.7, 0.06, 0.4, '#fff4e8', 0, 1.75 + r * 0.6, -6.0); for (let k = 0; k < 6; k++) { const x = -1.1 + k * 0.44; if ((k + r) % 2) { cyl(0.11, 0.08, 0.13, '#b87848', x, 1.85 + r * 0.6, -5.95); sph(0.12, ['#f8d0d8', '#fff4d8', '#a87050'][k % 3], x, 1.95 + r * 0.6, -5.95); } else { bx(0.2, 0.2, 0.2, ['#e87888', '#78b8a8', '#f0c060'][k % 3], x, 1.88 + r * 0.6, -5.95); bx(0.21, 0.04, 0.21, '#ffffff', x, 1.9 + r * 0.6, -5.95); } } } const h = hus(-0.3, -4.9, 0.15, true); bx(3.0, 0.84, 0.7, '#fff4e8', 0, 0.42, -4.2); bx(3.1, 0.06, 0.8, '#c88860', 0, 0.86, -4.2); const c = cake(0.45, 0.89, -4.1, 0.95); const s = grp(0, 0, 0); bx(0.05, 0.3, 0.05, '#8c5c40', 0, 0.28, 0, 0, s); bx(0.1, 0.26, 0.02, '#d8dce4', 0, 0.02, 0, 0, s); lamp('#fff4e8', 6, 6, 0, 2.3, -2.9); return { h, c, s }; });
const B2 = set(() => { bx(7, 9, 0.2, '#3c4868', -3.5, 3, -7); bx(7, 9, 0.2, '#f0b070', 3.5, 3, -7); bx(80, 0.05, 30, '#5c5468', 0, 0.02, -10); const h = hus(-0.7, -4.5, 0.5); const b = pp(MAN('#e8c048', { hair: '#3a2c24', pants: '#4c7898' }), 0.48, -4.5, -0.45, 0.06); b.scale.setScalar(0.66); const g = pp(LADY('#a87898', { hair: '#c8c4c8', pants: '#6c5470', long: false }), 0.98, -4.8, -0.35, 0.07); g.scale.setScalar(0.9); const br = Array.from({ length: 6 }, (_, i) => cyl(0.028, 0.028, 3.4, '#98a4b8', -1.35 + i * 0.25, 1.4, -4.0)); bx(1.5, 0.07, 0.07, '#98a4b8', -0.72, 2.35, -4.0); bx(0.05, 6, 0.05, gl('#ffffff'), 0, 2, -6.8); lamp('#fff0e0', 6, 6, 0.3, 2.2, -2.8); return { h, b, gm: g, br }; });
const C1 = set(() => { bx(14, 9, 0.2, '#2c2448', 0, 3, -7); bx(80, 0.05, 30, '#383050', 0, 0.02, -10); for (const s of [-1, 1]) { bx(1.2, 7, 2.5, '#241e3c', s * 1.95, 3, -6.2); for (let i = 0; i < 4; i++) bx(0.03, 0.3, 0.3, gl(i % 2 ? '#e04878' : '#f0b050'), s * 1.33, 1.3 + i * 0.5, -6.0 + (i % 2) * 0.5); } const d = det(0.08, -4.4, 0); const sh = [-0.75, 0.82].map((x, i) => { const p = shade(who({ skin: '#151026', hair: '#151026', shirt: '#151026', pants: '#151026' }, x, -5.5, 0)); p.scale.setScalar(1.12); for (const s of [-1, 1]) bx(0.06, 0.03, 0.02, gl('#ffd050'), s * 0.085, 0.27, 0.2, 0, p.userData.head); return p; }); const ev = grp(0, 0, 0); bx(0.42, 0.26, 0.04, '#d8b070', 0, 0, 0, 0, ev); for (let i = 0; i < 3; i++) bx(0.32, 0.16, 0.012, '#a8d0a0', 0, 0.1 + i * 0.012, -0.01 + i * 0.008, 0, ev); lamp('#ffd8e8', 6, 6, 0.2, 2.2, -2.8); return { d, sh, ev }; });
const C2 = set(() => { room(6, 8, '#4c6c64', '#54504c', -6.2); bx(2.5, 1.6, 0.08, '#8c5c3c', 0, 1.85, -5.0); bx(2.36, 1.46, 0.05, '#d8a868', 0, 1.85, -4.95); const P = [[-0.85, 2.3], [0, 2.38], [0.85, 2.28], [-0.72, 1.5], [0.78, 1.5]]; P.forEach(([x, y], i) => { bx(0.38, 0.44, 0.02, '#f8f4e8', x, y, -4.9); bx(0.3, 0.3, 0.01, ['#7888a8', '#a87888', '#78a088', '#a89868', '#8878a8'][i], x, y + 0.04, -4.885); sph(0.07, '#2c2c38', x, y + 0.09, -4.88).scale.z = 0.2; bx(0.2, 0.1, 0.01, '#2c2c38', x, y - 0.05, -4.875); sph(0.03, '#e0242e', x, y + 0.2, -4.86); }); [[0, 1], [1, 2], [0, 3], [2, 4], [3, 4], [1, 4]].forEach(([a, b]) => { const [x0, y0] = P[a], [x1, y1] = P[b]; const q = bx(Math.hypot(x1 - x0, y1 - y0), 0.018, 0.01, gl('#e0242e'), (x0 + x1) / 2, (y0 + y1) / 2 + 0.2, -4.855); q.rotation.z = Math.atan2(y1 - y0, x1 - x0); }); const m = grp(0, 1.8, -4.3); ring(0.34, 0.045, '#2c3040', 0, 0, 0, m); disc(0.33, gl('#d8f0ff', 0.45), 0, 0, 0, m); const hd = cyl(0.045, 0.055, 0.5, '#8c4c34', 0.42, -0.42, 0, m); hd.rotation.z = 0.785; lamp('#fff4e0', 6, 6, 0, 2.3, -2.8); return { m }; });
const QC = T('？', '#14161c', '#ffffff', 0.42, 110);
const D1 = set(() => { back('#1c6870', '#185860'); disc(1.25, gl('#2c8088'), 0, 1.55, -6.8); const a = pp(ACC, 0, -4.6, 0, 0.08); for (const s of [-1, 1]) ring(0.07, 0.012, '#16141a', s * 0.085, 0.27, 0.215, a.userData.head); bx(0.05, 0.012, 0.012, '#16141a', 0, 0.27, 0.215, 0, a.userData.head); const cl = grp(0, 1.02, -4.1); bx(0.36, 0.46, 0.06, '#2c3040', 0, 0, 0, 0, cl); bx(0.28, 0.1, 0.01, gl('#b0e0a0'), 0, 0.13, 0.035, 0, cl); for (let i = 0; i < 9; i++) bx(0.07, 0.06, 0.02, i === 8 ? '#e0604c' : '#e8ecf4', -0.1 + (i % 3) * 0.1, 0.02 - Math.floor(i / 3) * 0.09, 0.035, 0, cl); const m0 = mask('#fff4d0', -0.88, 1.9, -4.3, true), m1 = mask('#d04858', 0.88, 1.9, -4.3, false); lamp('#f0ffff', 6, 6, 0, 2.3, -2.8); return { a, cl, m0, m1 }; });
const D2 = set(() => { bx(30, 18, 0.2, gl('#3c3460'), 0, 5, -24); bx(80, 0.05, 50, '#443c5c', 0, 0.02, -20); stars(24, 3, 8, -20, 12); const h = grp(0.55, 0, -7.6); bx(1.9, 1.7, 1.0, '#c88870', 0, 0.85, 0, 0, h); const r = cone(1.6, 0.8, '#7c4450', 0, 2.08, 0, 4, h); r.rotation.y = Math.PI / 4; r.scale.z = 0.7; bx(1.0, 0.8, 0.03, gl('#ffdc90'), 0.25, 0.98, 0.52, 0, h); bx(0.34, 1.0, 0.04, '#5c3c38', -0.62, 0.5, 0.52, 0, h); bx(0.18, 0.4, 0.02, '#a86858', 0.42, 0.85, 0.55, 0, h); sph(0.13, '#a86858', 0.42, 1.13, 0.55, h).scale.z = 0.3; bx(0.15, 0.26, 0.02, '#a86858', 0.05, 0.75, 0.55, 0, h); sph(0.1, '#a86858', 0.05, 0.95, 0.55, h).scale.z = 0.3; const p = hus(-0.55, -4.9, -0.25); const s = grp(0, 0, 0); bx(0.34, 0.46, 0.2, '#7c5038', 0, 0, 0, 0, s); const hat = grp(0.45, 0.95, -4.3); cyl(0.21, 0.2, 0.17, '#ffffff', 0, 0, 0, hat, 24); sph(0.27, '#ffffff', 0, 0.18, 0, hat).scale.y = 0.6; bx(0.6, 0.9, 0.5, '#5c5078', 0.45, 0.42, -4.3); lamp('#e8e0ff', 5, 6, 0, 2.3, -2.8); return { p, s }; });
const Y = T('2026', GOLD, INK, 0.9, 110);
const E1 = set(() => { room(6, 8, '#345c90', '#8c6c50', -6.4); bx(2.3, 0.5, 0.6, '#a87048', 0, 0.62, -4.9); bx(2.0, 1.2, 0.12, '#14161c', 0, 1.55, -4.9); bx(1.86, 1.06, 0.02, gl('#e05060'), 0, 1.55, -4.83); const c = clockFace(0.42, 0, 1.55, -4.75); c.userData.set(0); const sn = [0, 1, 2, 3].map(i => star('#fff0a0', 0, 0, 0, G, 0.09)); lamp('#f0f4ff', 6, 6, 0, 2.3, -2.8); return { c, sn }; });
const E2 = set(() => { bx(7, 9, 0.2, '#70b8d8', -3.5, 3, -7); bx(7, 9, 0.2, '#5c1c34', 3.5, 3, -7); bx(80, 0.05, 30, '#5c5468', 0, 0.02, -10); const a = hus(-0.5, -4.5, 0.12, true), b = det(0.5, -4.5, -0.12); bx(0.05, 7, 0.05, gl('#ffffff'), 0, 2, -6.8); lamp('#fff4f0', 7, 6, 0, 2.3, -2.8); return { a, b }; });
const QE = [T('善', '#ffffff', '#3078a8', 0.5, 110), T('悪', '#14161c', '#ff6070', 0.5, 110)];
const F1 = set(() => { room(6, 8, '#3c3458', '#48405c', -6.3); const p = hus(-0.62, -4.3, 0.75); const bn = Array.from({ length: 5 }, (_, i) => { const q = bx(0.44, 0.075, 0.42, i % 2 ? '#f8f8f4' : '#e4e4e0', 0, 0.08 + i * 0.085, 0, 0, p.userData.head); q.rotation.z = (i % 2 ? 1 : -1) * 0.06; return q; }); const m = grp(0.55, 1.5, -5.2, -0.25); bx(1.15, 1.75, 0.08, GOLD, 0, 0, 0, 0, m); bx(1.0, 1.6, 0.03, gl('#8ca8c8'), 0, 0, 0.04, 0, m); const d = det(0, 0, 0); m.add(d); d.position.set(0, -1.72, 0.14); d.scale.set(1.0, 1.0, 0.18); d.visible = true; d.userData.legs.forEach(l => { l.visible = false; }); lamp('#f0e8ff', 7, 6, 0, 2.3, -2.9); return { p, bn, m, d }; });
const TT = T('○○○○', PAPER, INK, 0.9, 100);
const F2 = set(() => { back('#10243c', '#0e1e34'); const g = grp(0, 1.38, -4.6); disc(0.82, '#1c3c60', 0, 0, -0.05, g); const a = add(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.075, 12, 50, Math.PI * 1.6), gl('#60f0b0')), 0, 0, 0, 0, g); a.rotation.z = Math.PI * 0.7; bx(0.14, 0.52, 0.06, gl('#60f0b0'), 0, 0.4, 0.02, 0, g); const d = Array.from({ length: 12 }, (_, i) => sph(0.045, gl('#60f0b0'), Math.sin(i * Math.PI / 6) * 0.75, Math.cos(i * Math.PI / 6) * 0.75, 0, g)); lamp('#e0fff4', 5, 6, 0, 2.3, -2.8); return { pw: g, d }; });
const VIEWS = [
  V(A1, '#48587c', 1.1, 1.0, (c) => { A1.dr.rotation.y = -1.45 * easeB((c + 0.3) / 0.45); arms(A1.d, -1.45 + Math.sin(c * 2) * 0.04, 0); nod(A1.d, 0.05, 0); A1.bd.position.set(0.32, 1.48 + Math.sin(c * 2) * 0.015, -4.85); arms(A1.h, -0.5, -0.5); A1.h.position.x = -0.62 - 0.1 * ease(clamp((c - 0.2) / 0.5)); nod(A1.h, -0.05, Math.sin(c * 1.6) * 0.12); return () => at(QA, -0.68, 2.38, -4.2, (c - 2.1) / 0.25); }),
  V(A2, '#a83444', 1.05, 1.0, (c) => { arms(A2.h, -2.5, -2.5); A2.h.userData.arms[0].rotation.z = -0.35; A2.h.userData.arms[1].rotation.z = 0.35; nod(A2.h, 0, Math.sin(c * 5) * 0.35); A2.bs.forEach((g, i) => { g.scale.setScalar(easeB((c - 0.1 - i * 0.25) / 0.3)); g.rotation.z = Math.sin(c * 1.6 + i) * 0.08; }); A2.ar.forEach((a, i) => { a.position.x = (i ? 1 : -1) * (0.58 + Math.sin(c * 6) * 0.05); a.position.y = 2.25; }); }),
  V(B1, '#f0b0b8', 1.0, 0.95, (c) => { arms(B1.h, -0.5, -1.15 + Math.sin(c * 3) * 0.12); nod(B1.h, 0.18, 0.2 + Math.sin(c * 1.5) * 0.1); B1.c.rotation.y = c * 0.7; B1.s.position.set(0.1 + Math.sin(c * 3) * 0.05, 1.2 + Math.cos(c * 3) * 0.03, -4.3); B1.s.rotation.z = -0.6; }),
  V(B2, '#5c5870', 1.1, 1.0, (c) => { arms(B2.h, -1.3, -1.3); nod(B2.h, 0.1, 0.1 + Math.sin(c * 1.3) * 0.08); arms(B2.b, -1.2 - Math.sin(c * 4) * 0.25, -0.2); nod(B2.b, -0.15, 0); nod(B2.gm, 0.2, Math.sin(c * 1.4) * 0.1); arms(B2.gm, -0.6, -0.6); }),
  V(C1, '#2c2448', 1.25, 1.0, (c) => { C1.d.userData.arms[1].rotation.x = -1.35; C1.d.userData.arms[1].rotation.z = -0.3; C1.d.userData.arms[0].rotation.x = 0.1; nod(C1.d, 0.06, Math.sin(c * 1.2) * 0.3); C1.ev.position.set(0.22, 1.32 + Math.sin(c * 2.4) * 0.03, -3.75); C1.ev.rotation.z = -0.12; C1.sh.forEach((p, i) => { p.position.y = Math.sin(c * 1.3 + i * 2) * 0.03; }); }),
  V(C2, '#4c6c64', 1.1, 1.0, (c) => { const u = c * 1.05; C2.m.position.set(Math.sin(u) * 0.78, 1.85 + Math.sin(u * 2) * 0.32, -4.3); return () => at(QC, 0.02, 1.68, -4.6, (c - 0.5) / 0.25); }),
  V(D1, '#1c6870', 1.1, 1.0, (c) => { arms(D1.a, -1.0, -1.0 + Math.sin(c * 7) * 0.06); D1.a.userData.arms[0].rotation.z = 0.35; D1.a.userData.arms[1].rotation.z = -0.35; nod(D1.a, 0.04, Math.sin(c * 1.5) * 0.35); const k = Math.sin(c * 1.5); D1.m0.scale.setScalar(1.15 - k * 0.3); D1.m1.scale.setScalar(1.15 + k * 0.3); D1.m0.rotation.z = Math.sin(c * 2) * 0.1; D1.m1.rotation.z = -Math.sin(c * 2) * 0.1; }),
  V(D2, '#3c3460', 1.2, 1.0, (c) => { poseWalk(D2.p, c * 5, 0.7); D2.p.position.x = -0.35 - Math.min(c, 4) * 0.1; D2.p.position.z = -5.0 + Math.min(c, 4) * 0.18; nod(D2.p, 0.25, 0); D2.s.position.set(D2.p.position.x - 0.42, 0.62, D2.p.position.z + 0.1); }),
  V(E1, '#345c90', 1.1, 1.0, (c) => { E1.c.userData.set(Math.PI * 2 * (8 + ease(clamp(c / 1.6)))); E1.sn.forEach((s, i) => { const a = c * 0.8 + i * 1.57; s.position.set(Math.cos(a) * 0.72, 1.55 + Math.sin(a) * 0.38, -4.72); s.rotation.z = c; }); return () => at(Y, 0, 2.4, -4.2, (c - 0.5) / 0.3); }),
  V(E2, '#5c5870', 1.1, 1.0, (c) => { arms(E2.a, -0.3, -0.3); nod(E2.a, 0.05, Math.sin(c * 1.4) * 0.15); E2.b.userData.arms[1].rotation.x = -0.9; E2.b.userData.arms[1].rotation.z = -0.5; E2.b.userData.arms[0].rotation.x = -0.9; E2.b.userData.arms[0].rotation.z = 0.5; nod(E2.b, 0.08, Math.sin(c * 1.4) * -0.15); return () => { at(QE[0], -1.0, 1.35, -4.0, (c - 0.3) / 0.25); at(QE[1], 1.0, 1.35, -4.0, (c - 0.7) / 0.25); }; }),
  V(F1, '#3c3458', 1.25, 1.0, (c) => { arms(F1.p, -2.0, -2.0); F1.p.userData.arms[0].rotation.z = 0.3; F1.p.userData.arms[1].rotation.z = -0.3; nod(F1.p, 0, 0.05); F1.bn.forEach((q, i) => { q.visible = true; q.rotation.y = Math.sin(c * 2 + i) * 0.04; }); nod(F1.d, 0.05, Math.sin(c * 1.5) * 0.12); arms(F1.d, 0, 0); }),
  V(F2, '#10243c', 1.2, 1.0, (c) => { F2.pw.scale.setScalar(0.88 + Math.sin(c * 3) * 0.03); F2.d.forEach((m, i) => { const k = ((c * 9 - i) % 12 + 12) % 12; m.scale.setScalar(0.4 + 1.1 * (1 - k / 12)); }); return () => at(TT, 0, 2.3, -4.3, (c - 0.3) / 0.3); }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0,3.2];
const LABELS = ['突然、刑事が来た', '疑われたのは、自分', 'やさしい、ケーキ職人', '無実の、罪', '悪いうわさの、刑事', '真犯人を、さがせ', '味方か、敵か', 'すべてを、捨てる', '日曜よる9時の、ドラマ', '善と悪の、一人二役', '他人の顔で、生きる', '意味は、再起動'];
const SUBS = [
  [1.0, 4.6, 'いなくなった、妻のことで<br>突然、刑事がやってきた。'],
  [4.6, 9.0, '疑われたのは、夫の自分。<br>身におぼえのない、証拠。'],
  [9.2, 13.2, '主人公は、下町の小さな店で<br>ケーキを作る、お人よし。'],
  [13.2, 17.0, '息子と、母がいるのに<br>無実の罪を、着せられた。'],
  [17.2, 21.0, '目の前の刑事は、悪いうわさ。<br>裏の社会とも、つながっている。'],
  [21.0, 25.0, 'このままでは、有罪になる。<br>真犯人は、自分でさがす。'],
  [25.2, 29.0, '手を貸すのは、謎の会計士。<br>味方なのか、敵なのか。'],
  [29.0, 33.0, '大切な家族を、守るため<br>家族も過去も、捨てると決めた。'],
  [33.2, 37.4, '2026年の、日本のドラマ。<br>日曜よる9時の、サスペンス。'],
  [37.4, 41.8, '主演は、鈴木亮平。<br>善人と悪人の、一人二役。'],
  [42.2, 45.6, '彼は、顔を変えて<br>あの刑事に、なりすます。'],
  [45.6, 49.0, 'タイトルは、カタカナ4文字。<br>意味は、再起動。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>リブート。'],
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
    id: 'q325', v2: true, answer: 'リブート',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'tension', seed: 32510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'いなくなった、妻のことで突然、刑事がやってきた。': 'いなくなった、つまのことで、とつぜん、けいじがやってきた。', '疑われたのは、夫の自分。身におぼえのない、証拠。': 'うたがわれたのは、おっとのじぶん。みにおぼえのない、しょうこ。', '主人公は、下町の小さな店でケーキを作る、お人よし。': 'しゅじんこうは、したまちのちいさなみせで、ケーキをつくる、おひとよし。', '息子と、母がいるのに無実の罪を、着せられた。': 'むすこと、ははがいるのに、むじつのつみを、きせられた。', '目の前の刑事は、悪いうわさ。裏の社会とも、つながっている。': 'めのまえのけいじは、わるいうわさ。うらのしゃかいとも、つながっている。', 'このままでは、有罪になる。真犯人は、自分でさがす。': 'このままでは、ゆうざいになる。しんはんにんは、じぶんでさがす。', '手を貸すのは、謎の会計士。味方なのか、敵なのか。': 'てをかすのは、なぞのかいけいし。みかたなのか、てきなのか。', '大切な家族を、守るため家族も過去も、捨てると決めた。': 'たいせつなかぞくを、まもるため、かぞくもかこも、すてるときめた。', '2026年の、日本のドラマ。日曜よる9時の、サスペンス。': 'にせんにじゅうろくねんの、にほんのドラマ。にちようよるくじの、サスペンス。', '主演は、鈴木亮平。善人と悪人の、一人二役。': 'しゅえんは、すずきりょうへい。ぜんにんとあくにんの、ひとりふたやく。', '彼は、顔を変えてあの刑事に、なりすます。': 'かれは、かおをかえて、あのけいじに、なりすます。', 'タイトルは、カタカナ4文字。意味は、再起動。': 'タイトルは、カタカナよんもじ。いみは、さいきどう。', 'このドラマ、わかった？': 'このドラマ、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、リブート。': 'こたえは、リブート。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'このドラマの': 'このドラマの' },
    caption: 'このドラマのタイトル、わかる？\nある日突然、刑事がやってきた。いなくなった妻のことで、疑われたのは夫の自分。身におぼえのない証拠が、次々と出てくる。\nにげ道は、もうない。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', '日曜劇場', 'サスペンスドラマ', 'ドラマ好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'リブート', info: 'Netflix・U-NEXT｜日本のドラマ・全10話', answerSize: 150 });
