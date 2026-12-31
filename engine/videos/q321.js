import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #321 ワイルド・スピード／スーパーコンボ（映画・アメリカ・2019年8月2日 日本公開。Netflix・U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/wairudosupido-supakonbo（定額：Hulu・Netflix・U-NEXT）と Filmarks の配信欄で2026/12/31確認。
//   Filmarks 3.9・レビュー80,240件 filmarks.com/movies/79574。上映時間は Filmarks 134分・映画.com 136分 と割れているので、カードには書かない）
// 確かめた事実（2026/12/31）：
//   ・eiga.com/movie/90367/：シリーズのスピンオフ。かつては敵同士で何もかも正反対の二人が、いがみあいながらも、謎の強敵に挑んでいく。物語の鍵を握る妹。主演 ドウェイン・ジョンソン、ジェイソン・ステイサム
//   ・ja.wikipedia.org ワイルド・スピード/スーパーコンボ：殺人ウイルスをめぐる戦い。二人は元捜査官と元エージェント。敵は組織に人体改造を施され、2人がかりでも苦戦する。情報操作で二人もテロリストに仕立てられる
// 構成：1 強敵・たのまれた二人は犬猿の仲 → 2 もとは敵どうし・元捜査官と元エージェント → 3 殺人ウイルス・追われる側に → 4 鍵をにぎる妹・改造された敵 → 5 2019年・主演の二人 → 6 決め手：カーアクションシリーズの外伝・連続技
// 結末は言わない。人物名は出さない。二人の見た目（髪型・入れ墨・衣装）・実在の車・ロゴ・ポスターの構図は使わない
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
const BIG = MAN('#e07838', { hair: '#3a2a22', pants: '#4a4438' }), SLIM = MAN('#3c5c8c', { hair: '#6a4a34', pants: '#24283a' }), SIS = LADY('#d8e4e8', { hair: '#a87848', pants: '#3a4a5c' }), BK = '#1c1824';
const big = (x, z, ry) => { const p = pp(BIG, x, z, ry, 0.12); p.scale.set(1.18, 1.1, 1.18); return p; };
const brow = (p, c = '#2a1c18') => { for (const s of [-1, 1]) { const b = bx(0.1, 0.025, 0.015, c, s * 0.085, 0.345, 0.2, 0, p.userData.head); b.rotation.z = s * 0.4; } return p; };
const bolt = (c, x, y, z, k = 1, par = G) => { const s = new THREE.Shape(); [[0.05, 0.4], [-0.18, -0.05], [-0.02, -0.05], [-0.08, -0.4], [0.18, 0.08], [0.02, 0.08]].forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); const m = add(new THREE.Mesh(new THREE.ShapeGeometry(s), gl(c)), x, y, z, 0, par); m.scale.setScalar(k); return m; };
const boom = (c, x, y, z, r, n = 12, par = G) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? r * 0.62 : r * (0.9 + (i % 3) * 0.12); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } return add(new THREE.Mesh(new THREE.ShapeGeometry(s), gl(c)), x, y, z, 0, par); };
const A1 = set(() => { bx(30, 18, 0.2, gl('#e8704c'), 0, 5, -24); disc(1.25, gl('#ffc870'), 0, 1.9, -20).scale.setScalar(4); bx(80, 0.05, 50, '#5c4450', 0, 0.02, -20); city(-12, [3.0, 4.2, 3.4, 5.0, 3.2, 4.4, 3.0], ['#7a4860', '#8a5468', '#6a4058'], '#ffd890', 1.0); const a = brow(big(-0.62, -4.4, 0.55)), b = brow(pp(SLIM, 0.66, -4.4, -0.55)); const zs = [0, 1, 2].map(i => bolt('#fff080', 0, 1.9 + i * 0.2, -4.0, 0.5)); lamp('#fff0dc', 6, 6, 0, 2.2, -2.8); return { a, b, zs }; });
const A2 = set(() => { back('#a83040', '#8a2838'); for (let i = 0; i < 14; i++) { const q = bx(0.12, 7, 0.02, gl('#c04454'), 0, 1.7, -6.85); q.rotation.z = i * Math.PI / 14; } const a = brow(big(-0.5, -4.4, 1.0)), b = brow(pp(SLIM, 0.52, -4.4, -1.0)); const bm = boom('#ffe060', 0, 1.95, -4.75, 0.55); const b2 = boom('#ffffff', 0, 1.95, -4.73, 0.32); lamp('#fff0dc', 6, 6, 0, 2.2, -2.8); return { a, b, bm, b2 }; });
const FU = [T('フン', BK, '#ffffff', 0.5), T('チッ', BK, '#ffffff', 0.5)];
const B1 = set(() => { bx(15, 18, 0.2, gl('#c86838'), -7.5, 5, -24); bx(15, 18, 0.2, gl('#34588c'), 7.5, 5, -24); bx(40, 0.05, 50, '#a85830', -20, 0.02, -20); bx(40, 0.05, 50, '#2c4a78', 20, 0.02, -20); const a = brow(big(-0.62, -4.5, -0.7)), b = brow(pp(SLIM, 0.62, -4.5, 0.7)); const ln = bolt('#fff080', 0, 1.6, -4.5, 2.2); lamp('#fff0e8', 6, 6, 0, 2.2, -2.8); return { a, b, ln }; });
const B2 = set(() => { back('#4c6a5c', '#3c584c'); const L = grp(-0.65, 0, -4.7), R = grp(0.68, 0, -4.7); for (const g of [L, R]) { bx(1.05, 0.5, 0.7, '#e8e0d0', 0, 0.45, 0, 0, g); bx(1.12, 0.07, 0.78, '#b89058', 0, 0.72, 0, 0, g); } const br = grp(0, 1.5, 0, 0, L); bx(0.8, 0.08, 0.08, '#d0d8e0', 0, 0, 0, 0, br); for (const s of [-1, 1]) for (const k of [0, 1]) { const w = cyl(0.27 - k * 0.07, 0.27 - k * 0.07, 0.1, k ? '#e24838' : '#2c3040', s * (0.36 + k * 0.1), 0, 0, br, 28); w.rotation.z = Math.PI / 2; } const bd = grp(0, 1.15, 0.3, 0, L); star('#ffd050', 0, 0, 0, bd, 0.2); const sg = grp(0, 1.5, 0, 0, R); bx(0.62, 0.76, 0.18, '#2c3448', 0, 0, 0, 0, sg); bx(0.64, 0.05, 0.19, '#8a98b0', 0, 0.1, 0, 0, sg); const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 20, Math.PI), M('#1c2030')), 0, 0.38, 0, 0, sg); for (const s of [-1, 1]) bx(0.1, 0.09, 0.02, GOLD, s * 0.17, 0.12, 0.1, 0, sg); const gl1 = grp(0, 0.92, 0.38, 0, R); for (const s of [-1, 1]) bx(0.2, 0.1, 0.03, '#14161c', s * 0.12, 0, 0, 0, gl1); bx(0.06, 0.02, 0.02, '#14161c', 0, 0.03, 0, 0, gl1); lamp('#fff4e0', 6, 6, 0, 2.2, -2.8); return { br, sg, bd }; });
const C1 = set(() => { back('#2c4a44', '#22403a'); bx(1.9, 0.6, 0.9, '#5c6c70', 0, 0.3, -4.5); const cs = grp(0, 0.62, -4.5); bx(1.5, 0.3, 0.7, '#c8ccd4', 0, 0.15, 0, 0, cs); bx(1.36, 0.02, 0.58, '#1c2028', 0, 0.31, 0, 0, cs); const v = [-0.42, 0, 0.42].map(x => { const g = grp(x, 0.7, 0, 0, cs); cyl(0.12, 0.12, 0.62, gl('#80ffb0', 0.35), 0, 0, 0, g, 20); const l = cyl(0.09, 0.09, 0.4, gl(x ? '#50e080' : '#ff5060'), 0, -0.08, 0, g, 20); cyl(0.13, 0.13, 0.08, '#a8b0bc', 0, 0.33, 0, g, 20); cyl(0.13, 0.13, 0.08, '#a8b0bc', 0, -0.33, 0, g, 20); return g; }); const vr = grp(0, 2.1, -4.6); sph(0.24, '#e04858', 0, 0, 0, vr); for (let i = 0; i < 14; i++) { const y = 1 - (i + 0.5) / 7, r = Math.sqrt(1 - y * y), a = i * 2.4; sph(0.045, '#ff8090', Math.cos(a) * r * 0.32, y * 0.32, Math.sin(a) * r * 0.32, vr); } const bb = dots(12, ['#a0ffc0'], 0.025); lamp('#e0fff0', 6, 6, 0, 2.2, -2.8); return { v, vr, bb }; });
const C2 = set(() => { back('#20304c', '#1a2840'); const pt = [[-0.62, 1.55, BIG], [0.62, 1.55, SLIM]].map(([x, y, o], i) => { const g = grp(x, y, -4.9); bx(1.02, 1.3, 0.05, '#e8d8b0', 0, 0, 0, 0, g); bx(0.84, 0.74, 0.02, '#a8b8c0', 0, 0.16, 0.03, 0, g); const p = brow(mouth(makePerson(o), 0.12)); p.userData.legs.forEach(l => { l.visible = false; }); p.scale.setScalar(0.68); p.position.set(0, -1.05, 0.12); p.userData.arms.forEach(a => { a.visible = false; }); g.add(p); p.children.forEach(ch => {}); bx(1.02, 0.4, 0.3, '#e8d8b0', 0, -0.45, 0.16, 0, g); bx(0.8, 0.12, 0.02, gl('#d02838'), 0, -0.4, 0.33, 0, g); bx(0.56, 0.05, 0.02, '#5a4a38', 0, -0.55, 0.33, 0, g); return g; }); const sr = [-1, 1].map(s => { const L = lamp(s > 0 ? '#ff4050' : '#4080ff', 3, 6, s * 1.2, 2.3, -3.8); return L; }); lamp('#fff0dc', 5, 6, 0, 2.2, -2.6); return { pt, sr }; });
const D1 = set(() => { sky('#7cb8d8', '#8a9ca8'); city(-12, [2.6, 3.6, 3.0, 4.0, 2.8, 3.4, 2.6], ['#88a8bc', '#789cb4', '#98b4c4'], '#eaf8ff', 1.0); const p = pp(SIS, 0, -4.3, 0, 0.1); const k = ring(0.62, 0.03, gl('#ffe070', 0.9), 0, 1.3, -4.6); const ky = grp(0, 2.38, -4.1); ky.scale.setScalar(0.6); ring(0.13, 0.04, '#f0c040', 0, 0.15, 0, ky); bx(0.06, 0.4, 0.05, '#f0c040', 0, -0.15, 0, 0, ky); bx(0.13, 0.05, 0.05, '#f0c040', 0.08, -0.3, 0, 0, ky); bx(0.1, 0.05, 0.05, '#f0c040', 0.07, -0.2, 0, 0, ky); const a = brow(big(-0.98, -5.4, 0.3)), b = brow(pp(SLIM, 0.98, -5.4, -0.3)); lamp('#fff4e8', 5, 6, 0, 2.2, -2.8); return { p, k, ky, a, b }; });
const D2 = set(() => { bx(30, 18, 0.2, gl('#281c3c'), 0, 5, -24); bx(80, 0.05, 50, '#3c2c50', 0, 0.02, -20); disc(1.4, gl('#60308c'), 0, 1.7, -6.8); const p = pp({ skin: '#a8b0bc', hair: '#2c3040', shirt: '#3c4458', pants: '#2c3040' }, 0, -4.6, 0, 0.12); brow(p); p.scale.setScalar(1.12); const cr = sph(0.09, gl('#50e8ff'), 0, 1.25, 0.15, p); ring(0.13, 0.02, '#a8b8c8', 0, 1.25, 0.15, p); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(0.16, 0.025, 0.19, gl('#50e8ff'), 0, -0.12 - i * 0.15, 0, 0, p.userData.arms[s > 0 ? 1 : 0]); bx(0.05, 0.08, 0.025, gl('#50e8ff'), 0.085, 0.27, 0.2, 0, p.userData.head); const zs = [0, 1, 2, 3].map(i => bolt('#80f0ff', 0, 0, 0, 0.55)); const L = lamp('#50d8ff', 4, 5, 0, 1.4, -3.8); lamp('#f0e8ff', 5, 6, 0, 2.3, -2.8); return { p, zs, L, cr }; });
const Y = T('2019', GOLD, INK, 0.95, 110);
const E1 = set(() => { bx(30, 18, 0.2, gl('#f0984c'), 0, 5, -24); bx(80, 0.05, 60, '#50505c', 0, 0.02, -20); for (let i = 0; i < 7; i++) cone(1.2, 1.6 + (i % 3) * 0.5, ['#b06048', '#c07050'][i % 2], -4 + i * 1.3, 0.8, -14, 5); const ds = Array.from({ length: 7 }, () => bx(0.1, 0.02, 0.7, '#f8f0d0', 0, 0.06, 0)); const c = car('#d83040', -0.05, -5.2, 0.5); c.position.y = 0.55; c.scale.setScalar(1.05); bx(2.4, 0.5, 2.4, '#5c5c6a', 0, 0.28, -5.3); const sm = smoke(8, '#fff0d8', 0.5); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { ds, c, sm }; });
const E2 = set(() => { back('#3c3470', '#302a5c'); for (const s of [-1, 1]) { const sp = cone(0.7, 3.4, gl('#ffe8a0', 0.16), s * 0.55, 1.7, -5.4, 24); } const a = shade(who({ ...SH, skin: '#1c1838', hair: '#1c1838', shirt: '#1c1838', pants: '#1c1838' }, -0.55, -4.7, 0.2)), b = shade(who({ ...SH, skin: '#1c1838', hair: '#1c1838', shirt: '#1c1838', pants: '#1c1838' }, 0.6, -4.7, -0.2)); a.scale.set(1.2, 1.1, 1.2); const st = [-0.95, -0.5, 0.5, 0.95].map((x, i) => star('#ffd860', x, 2.38 + (i % 2) * 0.12, -5.0, G, 0.15)); const cf = confetti(18, ['#ffd860', '#ff80a0', '#80d8ff']); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { a, b, st, cf }; });
const F1 = set(() => { bx(30, 18, 0.2, gl('#203868'), 0, 5, -24); bx(80, 0.05, 60, '#3c4458', 0, 0.02, -20); city(-13, [3.0, 4.0, 3.4, 4.6, 3.2, 4.2, 3.0], ['#304c84', '#283f74', '#385894'], '#ffe098', 1.0); bx(2.9, 0.5, 2.6, '#4c5468', 0, 0.25, -5.6); const cs = [[-0.72, '#e8a030'], [0.72, '#30a0d8']].map(([x, col], i) => { const c = car(col, x, -5.2, i ? -0.28 : 0.28); c.position.y = 0.52; return c; }); const sp = Array.from({ length: 12 }, (_, i) => bx(0.02, 0.02, 1.2, gl('#c8e8ff', 0.7), 0, 0, 0)); lamp('#fff4e8', 6, 6, 0, 2.2, -2.8); return { cs, sp }; });
const TT = T('○○○○○○○', PAPER, INK, 1.0, 84);
const F2 = set(() => { back('#d87828', '#b8601c'); for (let i = 0; i < 12; i++) { const q = bx(0.16, 7, 0.02, gl('#e89040'), 0, 1.5, -6.85); q.rotation.z = i * Math.PI / 12; } const h = [0, 1, 2, 3].map(i => { const x = [-0.72, 0.68, -0.4, 0.4][i], y = [1.75, 1.6, 1.12, 1.08][i]; const g = grp(x, y, -4.5 + i * 0.06); boom('#fff080', 0, 0, 0, 0.46, 11, g); boom('#ff5040', 0, 0, 0.01, 0.32, 11, g); const f = grp(0, 0, 0.12, 0, g); bx(0.26, 0.24, 0.24, '#f0a868', 0, 0, 0, 0, f); for (let k = 0; k < 4; k++) bx(0.016, 0.16, 0.03, '#a8603c', -0.095 + k * 0.063, 0.03, 0.13, 0, f); return g; }); lamp('#fff4e0', 6, 6, 0, 2.2, -2.8); return { h }; });
const VIEWS = [
  V(A1, '#e8704c', 1.05, 1.0, (c) => { arms(A1.a, -0.75, -0.75); A1.a.userData.arms[0].rotation.z = 0.6; A1.a.userData.arms[1].rotation.z = -0.6; arms(A1.b, -0.75, -0.75); A1.b.userData.arms[0].rotation.z = 0.6; A1.b.userData.arms[1].rotation.z = -0.6; nod(A1.a, 0.12, 0.25 + Math.sin(c * 2) * 0.1); nod(A1.b, -0.08, -0.25 + Math.sin(c * 2 + 1) * 0.1); A1.zs.forEach((z, i) => { z.visible = i === 0; z.position.set(0.04, 1.95, -4.0); z.scale.setScalar(0.65 + Math.sin(c * 9) * 0.12); z.rotation.z = Math.sin(c * 13) * 0.15; }); }),
  V(A2, '#a83040', 1.05, 1.0, (c) => { const k = Math.sin(c * 5); arms(A2.a, -1.5 + k * 0.35, -0.6); arms(A2.b, -0.6, -1.5 - k * 0.35); A2.a.position.x = -0.6 + Math.max(0, k) * 0.12; A2.b.position.x = 0.62 - Math.max(0, -k) * 0.12; A2.bm.scale.setScalar(0.85 + Math.abs(k) * 0.3); A2.b2.scale.setScalar(0.8 + Math.abs(k) * 0.35); A2.bm.rotation.z = c * 0.6; }),
  V(B1, '#805858', 1.1, 1.05, (c) => { arms(B1.a, -0.75, -0.75); B1.a.userData.arms[0].rotation.z = 0.6; B1.a.userData.arms[1].rotation.z = -0.6; arms(B1.b, -0.75, -0.75); B1.b.userData.arms[0].rotation.z = 0.6; B1.b.userData.arms[1].rotation.z = -0.6; nod(B1.a, 0, 0.35 + Math.sin(c * 1.6) * 0.15); nod(B1.b, 0, -0.35 + Math.sin(c * 1.6 + 2) * 0.15); B1.ln.scale.setScalar(2.1 + Math.sin(c * 6) * 0.08); return () => { at(FU[0], -0.72, 2.42, -4.0, (c - 0.6) / 0.25); at(FU[1], 0.72, 2.42, -4.0, (c - 1.2) / 0.25); }; }),
  V(B2, '#4c6a5c', 1.1, 1.05, (c) => { B2.br.position.y = 1.5 + Math.abs(Math.sin(c * 2.6)) * 0.22; B2.br.rotation.z = Math.sin(c * 2.6) * 0.05; B2.bd.rotation.z = Math.sin(c * 2) * 0.2; B2.sg.rotation.y = Math.sin(c * 1.4) * 0.35; B2.sg.position.y = 1.5 + Math.sin(c * 2) * 0.04; }),
  V(C1, '#2c4a44', 1.1, 1.0, (c) => { C1.v.forEach((g, i) => { g.position.y = 0.7 + Math.sin(c * 2 + i) * 0.03; }); C1.vr.rotation.y = c * 0.9; C1.vr.rotation.x = c * 0.4; C1.vr.scale.setScalar(0.95 + Math.sin(c * 4) * 0.07); rise(C1.bb, c, 0, 1.0, -4.3, 1.2, 0.8, 1); }),
  V(C2, '#20304c', 1.15, 1.0, (c) => { C2.pt.forEach((g, i) => { g.scale.setScalar(easeB((c - 0.05 - i * 0.35) / 0.35)); g.rotation.z = (i ? -1 : 1) * 0.05 + Math.sin(c * 1.5 + i) * 0.02; }); C2.sr.forEach((L, i) => { L.intensity = 2 + Math.max(0, Math.sin(c * 6 + i * Math.PI)) * 9; }); }),
  V(D1, '#7cb8d8', 1.05, 1.05, (c) => { nod(D1.p, 0, Math.sin(c * 1.5) * 0.25); arms(D1.p, -0.15, -1.1); D1.k.scale.setScalar(1 + Math.sin(c * 3) * 0.05); D1.k.material.opacity = 0.6 + Math.sin(c * 3) * 0.3; D1.ky.rotation.y = c * 1.6; D1.ky.position.y = 2.38 + Math.sin(c * 2) * 0.03; }),
  V(D2, '#281c3c', 1.2, 1.0, (c) => { arms(D2.p, -0.5 + Math.sin(c * 3) * 0.1, -0.5 - Math.sin(c * 3) * 0.1); D2.p.userData.arms[0].rotation.z = -0.6; D2.p.userData.arms[1].rotation.z = 0.6; nod(D2.p, 0.08, Math.sin(c * 1.2) * 0.2); D2.zs.forEach((z, i) => { const s = i % 2 ? 1 : -1; z.position.set(s * (0.85 + (i > 1 ? 0.2 : 0)), i > 1 ? 2.1 : 1.35, -4.4); z.visible = Math.sin(c * 11 + i * 2.1) > -0.2; z.rotation.z = s * 0.3 + Math.sin(c * 9 + i) * 0.2; }); D2.L.intensity = 3 + Math.sin(c * 8) * 1.8; }),
  V(E1, '#f0984c', 1.1, 1.1, (c) => { roll(E1.c, c * 12); E1.c.position.y = 0.55 + Math.abs(Math.sin(c * 6)) * 0.03; E1.c.rotation.y = 0.5 + Math.sin(c * 1.6) * 0.18; E1.ds.forEach((m, i) => { m.position.set(i % 2 ? 1.5 : -1.6, 0.07, -12 + ((i * 1.4 + c * 5) % 10)); }); E1.sm.forEach((m, i) => { const u = (c * 0.8 + i / 8) % 1; m.position.set(-0.55 - u * 0.9, 0.75 + u * 0.5, -5.9 + (i % 2) * 0.5); m.scale.setScalar(0.5 + u * 1.3); m.material.opacity = 0.5 * (1 - u); }); return () => at(Y, 0, 2.1, -4.2, (c - 0.6) / 0.3); }),
  V(E2, '#3c3470', 1.2, 1.05, (c) => { arms(E2.a, -0.75, -0.75); E2.a.userData.arms[0].rotation.z = 0.6; E2.a.userData.arms[1].rotation.z = -0.6; arms(E2.b, -0.2, -0.2); E2.b.userData.arms[0].rotation.z = -0.3; E2.b.userData.arms[1].rotation.z = 0.3; spr(E2.st, c); fall(E2.cf, c, 0, 0.7, 2.6, -4.3, 2.6, 0.22); }),
  V(F1, '#203868', 1.2, 1.1, (c) => { F1.cs.forEach((g, i) => { roll(g, c * 14); g.position.z = -5.2 + Math.sin(c * 2 + i * Math.PI) * 0.25; g.position.y = 0.52 + Math.abs(Math.sin(c * 7 + i)) * 0.025; }); F1.sp.forEach((m, i) => { const u = (c * 1.5 + i * 0.618) % 1; m.position.set((i % 2 ? 1 : -1) * (0.3 + ((i * 0.37) % 1) * 1.1), 1.2 + ((i * 0.7548) % 1) * 1.2, -11 + u * 8); }); }),
  V(F2, '#d87828', 1.05, 1.05, (c) => { F2.h.forEach((g, i) => { const u = (c * 1.1 - i * 0.18) % 1.6; const k = c < i * 0.18 ? 0.001 : 0.75 + 0.35 * Math.max(0, 1 - Math.abs(u) * 3); g.scale.setScalar(k); g.children[2].rotation.z = i * 0.4 - 0.5; }); return () => { at(TT, 0, 2.32, -4.0, (c - 0.5) / 0.3); }; }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['世界の危機に、二人の男', 'でも、仲は最悪', 'もともとは、敵どうし', '何もかも、正反対', '狙われた、危険なウイルス', '追う側が、追われる側に', 'カギをにぎる、妹', '敵は、改造された男', '2019年の、アメリカ映画', '主演は、アクションの二大スター', '大ヒットシリーズの、外伝', 'シリーズ名の、うしろは？'];
const SUBS = [
  [1.0, 4.6, '正体不明の、強敵が現れた。<br>たのまれたのは、二人の男。'],
  [4.6, 9.0, 'ところが、この二人。<br>顔を合わせれば、ケンカになる。'],
  [9.2, 13.2, 'それも、そのはず。<br>二人は、もともと敵どうし。'],
  [13.2, 17.0, '一人は、元捜査官の大男。<br>もう一人は、元エージェント。'],
  [17.2, 21.0, '狙われたのは、殺人ウイルス。<br>広がれば、世界があぶない。'],
  [21.0, 25.0, 'しかも、にせの情報を流され<br>二人まで、テロリストあつかい。'],
  [25.2, 29.0, 'カギをにぎるのは、片方の妹。<br>彼女を、守りぬけるのか。'],
  [29.0, 33.0, '敵は、体を改造された男。<br>二人がかりでも、苦戦する。'],
  [33.2, 37.4, '2019年の、アメリカ映画。<br>笑えて、熱いアクション大作。'],
  [37.4, 41.8, 'ドウェイン・ジョンソンと<br>ジェイソン・ステイサムが主演。'],
  [42.2, 45.6, 'カーアクションの、大ヒット<br>シリーズから、生まれた外伝。'],
  [45.6, 49.0, 'シリーズ名の、うしろには<br>カタカナ7文字。すごい連続技。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ワイルド・スピード<br>スーパーコンボ。'],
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
    id: 'q321', v2: true, answer: 'ワイルド・スピード／スーパーコンボ',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 32110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '正体不明の、強敵が現れた。たのまれたのは、二人の男。': 'しょうたいふめいの、きょうてきがあらわれた。たのまれたのは、ふたりのおとこ。', 'ところが、この二人。顔を合わせれば、ケンカになる。': 'ところが、このふたり。かおをあわせれば、ケンカになる。', 'それも、そのはず。二人は、もともと敵どうし。': 'それも、そのはず。ふたりは、もともとてきどうし。', '一人は、元捜査官の大男。もう一人は、元エージェント。': 'ひとりは、もとそうさかんのおおおとこ。もうひとりは、もとエージェント。', '狙われたのは、殺人ウイルス。広がれば、世界があぶない。': 'ねらわれたのは、さつじんウイルス。ひろがれば、せかいがあぶない。', 'しかも、にせの情報を流され二人まで、テロリストあつかい。': 'しかも、にせのじょうほうをながされ、ふたりまで、テロリストあつかい。', 'カギをにぎるのは、片方の妹。彼女を、守りぬけるのか。': 'カギをにぎるのは、かたほうのいもうと。かのじょを、まもりぬけるのか。', '敵は、体を改造された男。二人がかりでも、苦戦する。': 'てきは、からだをかいぞうされたおとこ。ふたりがかりでも、くせんする。', '2019年の、アメリカ映画。笑えて、熱いアクション大作。': 'にせんじゅうきゅうねんの、アメリカえいが。わらえて、あついアクションたいさく。', 'ドウェイン・ジョンソンとジェイソン・ステイサムが主演。': 'ドウェイン・ジョンソンと、ジェイソン・ステイサムがしゅえん。', 'カーアクションの、大ヒットシリーズから、生まれた外伝。': 'カーアクションの、だいヒットシリーズから、うまれたがいでん。', 'シリーズ名の、うしろにはカタカナ7文字。すごい連続技。': 'シリーズめいの、うしろには、カタカナななもじ。すごいれんぞくわざ。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、ワイルド・スピードスーパーコンボ。': 'こたえは、ワイルド・スピード、スーパーコンボ。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\n正体不明の強敵が現れた。世界の危機に、力を貸してほしいとたのまれた二人の男。ところがこの二人、顔を合わせればケンカになるほど仲が悪い。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'UNEXT', 'アクション映画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'ワイルド・スピード<br>スーパーコンボ', info: 'Netflix・U-NEXT｜アメリカ映画・2019年', answerSize: 100 });
