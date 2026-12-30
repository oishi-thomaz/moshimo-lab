import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #319 ヴェノム（映画・アメリカ・2018年11月2日 日本公開・112分・PG12。Hulu・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/vuenomu（定額：Prime Video・Disney+・Hulu・U-NEXT）と Filmarks の配信欄で2026/12/30確認。
//   Filmarks 3.8・レビュー168,531件 filmarks.com/movies/74102）
// 確かめた事実（2026/12/30）：
//   ・eiga.com/movie/88636/：スパイダーマンの宿敵として知られるマーベルコミックの人気キャラクターを、トム・ハーディ主演で新たなダークヒーローとして映画化。
//     財団がひそかに人体実験を行い、死者を出しているという噂をかぎつけた記者が、正義感に突き動かされ取材を進めるなか、意思をもった地球外生命体に寄生される。語りかける声が聞こえるようになり、体にも恐るべき変化が現れはじめる
// 構成：1 研究所のうわさ・とりつかれた男 → 2 正義感の強い記者・体の異変 → 3 頭の中の声・体の変化 → 4 声の主・二つの心 → 5 2018年・マーベル・主演・地球の外の生命体 → 6 決め手：スパイダーマンの宿敵・題名は毒液
// 結末は言わない。人物名は出さない。変身した姿・白い目・牙・長い舌・胸のマーク・ロゴ・ポスターの構図・俳優の顔は使わない（生き物は目が一つの丸い黒いかたまり）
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
const HE = MAN('#5a7898', { hair: '#5a3c2a', pants: '#3a4050' }), BK = '#1c1824';
const blob = (par, x, y, z, s = 1, face = true) => { const g = grp(x, y, z, 0, par); const m = new THREE.MeshStandardMaterial({ color: '#2c2440', roughness: 0.25, metalness: 0.3 }); const b = [[0, 0, 0, 0.3], [0.2, -0.08, 0.02, 0.2], [-0.2, -0.06, 0.03, 0.21], [0.05, -0.16, 0.08, 0.2]].map(([a, c, d, r]) => { const q = sph(r, '#000000', a, c, d, g); q.material = m; return q; }); if (face) { disc(0.12, gl('#fff0a0'), 0, 0.05, 0.302, g); disc(0.055, gl('#c02848'), 0, 0.05, 0.31, g); } g.userData.b = b; g.scale.setScalar(s); return g; };
const wob = (g, c) => g.userData.b.forEach((q, i) => { q.scale.set(1 + Math.sin(c * 5 + i * 1.7) * 0.12, 1 + Math.sin(c * 5 + i * 1.7 + 2) * 0.12, 1); });
const tent = (par, n = 7, r0 = 0.045) => { const g = grp(0, 0, 0, 0, par); const m = new THREE.MeshStandardMaterial({ color: '#2c2440', roughness: 0.3, metalness: 0.3 }); g.userData.t = Array.from({ length: n }, (_, i) => { const q = sph(r0 * (1 - i / n * 0.6), '#000000', 0, 0, 0, g); q.material = m; return q; }); return g; };
const curl = (g, c, x, y, dx, dy, k = 1, ph = 0) => g.userData.t.forEach((q, i) => { const u = i / (g.userData.t.length - 1) * k; q.position.set(x + dx * u + Math.sin(c * 4 + i * 0.8 + ph) * 0.05 * u, y + dy * u + Math.cos(c * 4 + i * 0.8 + ph) * 0.05 * u, 0); q.visible = k > 0.02; });
const tank = (x, z, c, s = 1) => { const g = grp(x, 0, z); cyl(0.46, 0.5, 0.3, '#6a7a88', 0, 0.15, 0, g, 30); cyl(0.46, 0.46, 0.16, '#6a7a88', 0, 1.98, 0, g, 30); cyl(0.4, 0.4, 1.62, gl(c, 0.3), 0, 1.1, 0, g, 30); g.scale.setScalar(s); return g; };
const lab = () => { room(6, 8, '#a8bcc4', '#90a4ac', -6.6); for (let i = 0; i < 5; i++) bx(0.03, 4, 0.03, '#8498a4', -2 + i, 2, -6.48); };
const A1 = set(() => { lab(); const t = [tank(-0.98, -5.4, '#60e0b0'), tank(0.98, -5.4, '#60e0b0')]; const b = [blob(t[0], 0, 1.1, 0, 0.62, false), blob(t[1], 0, 1.1, 0, 0.62, false)]; const bd = grp(0, 0, -4.5); bx(0.74, 0.1, 1.9, '#e8f0f4', 0, 0.86, 0, 0, bd); for (const s of [-1, 1]) for (const k of [-0.8, 0.8]) cyl(0.03, 0.03, 0.8, '#8a98a4', s * 0.3, 0.4, k, bd, 8); bx(0.62, 0.2, 1.6, '#ffffff', 0, 0.98, 0, 0, bd); sph(0.18, '#f8fcff', 0, 1.1, -0.6, bd); const sr = grp(0, 2.42, -6.3); cyl(0.16, 0.16, 0.2, gl('#ff4048'), 0, 0, 0, sr); const L = lamp('#ff4048', 4, 7, 0, 2.3, -5.4); const bb = dots(14, ['#d0ffe8'], 0.028); lamp('#e8f8ff', 3, 6, 0, 2.4, -2.8); return { b, sr, L, bb }; });
const A2 = set(() => { lab(); const p = pp(HE, 0.42, -4.4, -0.35, 0.07); const t = grp(-0.85, 0, -4.8); bx(0.8, 0.8, 0.7, '#7a8a98', 0, 0.4, 0, 0, t); cyl(0.26, 0.26, 0.05, '#5a6a78', 0, 0.83, 0, t, 26); const br = Array.from({ length: 7 }, (_, i) => { const a = i * 0.9; const q = cone(0.09, 0.28 + (i % 3) * 0.08, gl('#b0f0e0', 0.6), Math.cos(a) * 0.22, 0.98, Math.sin(a) * 0.22, 3, t); return q; }); const b = blob(G, 0, 1.3, -3.95, 0.85); const tt = [0, 1, 2].map(() => tent(G, 12, 0.07)); tt.forEach(g => { g.position.z = -4.0; }); const cm = grp(0.95, 0.3, -3.7); bx(0.3, 0.2, 0.14, '#24262e', 0, 0, 0, 0, cm); const ln = cyl(0.08, 0.08, 0.1, '#4a5060', 0, 0, 0.1, cm); ln.rotation.x = Math.PI / 2; lamp('#e8f8ff', 5, 6, 0, 2.2, -2.8); return { p, b, tt, cm }; });
const NT = [T('？', '#e24050', '#ffffff', 0.4, 110), T('！', GOLD, INK, 0.4, 110)];
const B1 = set(() => { sky('#88b8d8', '#8a94a0'); city(-11, [3.0, 4.2, 5.2, 4.6, 3.6, 4.4, 3.0], ['#6888a8', '#7898b4', '#587898'], '#e8f4ff', 1.0); const p = pp(HE, -0.1, -4.1, 0.1, 0.1); bx(0.13, 0.3, 0.01, '#ffffff', 0, 1.3, 0.145, 0, p); const mc = grp(0.42, 1.2, -3.7); cyl(0.03, 0.025, 0.3, '#2c2e38', 0, 0, 0, mc, 12); sph(0.08, '#4a4e5c', 0, 0.2, 0, mc); bx(0.13, 0.09, 0.1, '#e24050', 0, 0.06, 0, 0, mc); mc.rotation.z = 0.25; const nb = grp(-0.55, 1.1, -3.75, 0.3); bx(0.32, 0.42, 0.03, '#f8f4e8', 0, 0, 0, 0, nb); for (let i = 0; i < 5; i++) bx(0.22, 0.02, 0.01, '#6a7488', 0, 0.13 - i * 0.065, 0.02, 0, nb); for (let i = 0; i < 4; i++) ring(0.03, 0.008, '#3a4050', -0.1 + i * 0.07, 0.21, 0, nb); lamp('#fff0e0', 4, 6, 0, 2.2, -2.8); return { p, mc, nb }; });
const B2 = set(() => { room(5.4, 8, '#5a5070', '#4a4458', -6.2); const mr = grp(0.75, 1.8, -6.05); bx(0.95, 1.2, 0.06, '#c8b898', 0, 0, 0, 0, mr); bx(0.82, 1.07, 0.02, gl('#7888a8'), 0, 0, 0.04, 0, mr); const p = pp(HE, -0.1, -4.3, 0.05, 0.06); const sw = Array.from({ length: 7 }, () => sph(0.035, gl('#a8e8ff'), 0, 0, 0)); const rs = [0, 1, 2].map(() => ring(0.4, 0.018, gl('#ff6078', 0.8), -0.1, 1.05, -4.05)); lamp('#e8d8ff', 5, 6, 0, 2.2, -2.8); return { p, sw, rs }; });
const VO = [T('おい', BK, '#ffffff', 0.55), T('聞こえるか', BK, '#ffffff', 0.62), T('ここだ', BK, '#ffffff', 0.55)];
const C1 = set(() => { bx(30, 18, 0.2, gl('#1c2850'), 0, 5, -24); bx(80, 0.05, 50, '#38405c', 0, 0.02, -20); city(-13, [3.0, 3.8, 3.2, 4.4, 3.4, 4.0, 3.0], ['#28346c', '#2c3c78', '#202c5c'], '#ffd890', 1.0); const lp = grp(1.1, 0, -5.4); cyl(0.04, 0.05, 2.5, '#5a6480', 0, 1.25, 0, lp); sph(0.15, gl('#ffe8a8'), 0, 2.5, 0, lp); const bn = grp(-1.0, 0, -5.8); bx(0.9, 0.08, 0.4, '#7a5a48', 0, 0.42, 0, 0, bn); bx(0.9, 0.4, 0.06, '#7a5a48', 0, 0.7, -0.18, 0, bn); const p = pp(HE, 0, -4.0, 0, 0.06); lamp('#ffe8d0', 5, 6, 0.3, 2.2, -2.8); return { p }; });
const C2 = set(() => { back('#582838', '#4a2434'); disc(1.5, gl('#803448'), 0, 1.5, -6.8); const p = pp(HE, 0, -4.2, 0, 0.12); const sl = p.userData.arms.map((a, k) => [0, 1, 2, 3, 4].map(i => { const q = bx(0.17, 0.13, 0.2, '#2c2440', 0, -0.62 + i * 0.12, 0, 0, a); return q; })); const tt = Array.from({ length: 6 }, () => tent(G, 10, 0.055)); tt.forEach(g => { g.position.z = -4.05; }); lamp('#ffd8e0', 5, 6, 0, 2.2, -2.8); return { p, sl, tt }; });
const D1 = set(() => { back('#203c48', '#28485a'); disc(1.35, gl('#183040'), 0, 1.35, -6.8); const o = grp(0, 0, -4.7); const K = gl('#8cd0e8', 0.5); sph(0.4, K, 0, 1.95, 0, o); const bd = sph(0.62, K, 0, 1.05, 0, o); bd.scale.set(0.95, 1.05, 0.5); for (const s of [-1, 1]) { const a = sph(0.17, K, s * 0.72, 1.0, 0, o); a.scale.set(0.8, 2.6, 0.8); const l = sph(0.2, K, s * 0.28, 0.25, 0, o); l.scale.set(0.9, 1.9, 0.8); } const b = blob(G, 0, 1.25, -4.2, 0.95); const ec = [0, 1, 2].map(() => ring(0.4, 0.014, gl('#fff0a0', 0.8), 0, 1.3, -4.3)); lamp('#d8f4ff', 6, 6, 0, 2.2, -2.8); return { b, ec }; });
const HT = [T('自分', '#ffffff', '#2c4a70', 0.55), T('相手', BK, '#ffffff', 0.55)];
const D2 = set(() => { bx(15, 18, 0.2, gl('#4878a0'), -7.5, 5, -24); bx(15, 18, 0.2, gl('#503060'), 7.5, 5, -24); bx(40, 0.05, 50, '#58809c', -20, 0.02, -20); bx(40, 0.05, 50, '#442a54', 20, 0.02, -20); const p = pp(HE, -0.3, -4.2, 0.2, 0.09); const b = blob(G, 0.72, 1.62, -4.1, 0.95); const t = tent(G, 16, 0.075); t.position.z = -4.25; lamp('#fff0e8', 5, 6, 0, 2.2, -2.8); return { p, b, t }; });
const Y = T('2018', GOLD, INK, 0.95, 110);
const E1 = set(() => { back('#b83040', '#a02c3c'); for (let r = 0; r < 7; r++) for (let k = 0; k < 9; k++) disc(0.05 + r * 0.008, gl('#d04858'), -2.4 + k * 0.6 + (r % 2) * 0.3, 0.5 + r * 0.42, -6.88); bx(2.3, 0.6, 0.8, '#f0e4d0', 0, 0.3, -4.4); const bk = [-0.55, 0, 0.55].map((x, i) => { const g = grp(x, 1.06, -4.5 + (i === 1 ? 0.25 : 0)); bx(0.66, 0.9, 0.05, '#ffffff', 0, 0, 0, 0, g); const c = [['#ffd048', '#4890d0'], ['#50b088', '#f08048'], ['#e070a0', '#60b8d8']][i]; bx(0.58, 0.44, 0.01, gl(c[0]), 0, 0.18, 0.03, 0, g); bx(0.27, 0.32, 0.01, gl(c[1]), -0.155, -0.24, 0.03, 0, g); bx(0.27, 0.32, 0.01, gl('#e8ecf4'), 0.155, -0.24, 0.03, 0, g); const s = star('#ffffff', 0, 0.18, 0.045, g); s.scale.setScalar(1.3); return g; }); const p = confetti(18, ['#ffd060', '#ffffff', '#80d0f0']); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { bk, p }; });
const E2 = set(() => { bx(30, 18, 0.2, gl('#141838'), 0, 5, -24); S.floor.visible = true; bx(80, 0.05, 50, '#1c2248', 0, 0.02, -20); stars(46, 0.6, 7.5, -20, 11); const e = grp(-0.55, 0.95, -5.4); sph(0.75, '#3888c8', 0, 0, 0, e); for (const [a, b, r] of [[0.3, 0.3, 0.34], [-0.4, 0.1, 0.3], [0.1, -0.4, 0.28], [0.55, -0.15, 0.2]]) { const z = Math.sqrt(Math.max(0, 0.72 * 0.72 - a * a - b * b)); const q = sph(r, '#58b070', a * 0.9, b * 0.9, z * 0.72, e); q.scale.z = 0.8; } const m = grp(0, 0, -4.4); const rk = sph(0.24, '#6a5a58', 0, 0, 0, m); for (const [a, b] of [[0.14, 0.1], [-0.12, 0.12], [0.05, -0.15]]) sph(0.1, '#584a4a', a, b, 0.12, m); const bl = blob(m, 0.02, 0.05, 0.12, 0.5); const tr = Array.from({ length: 10 }, (_, i) => sph(0.16 - i * 0.012, gl(i < 4 ? '#ffd070' : '#ff8850', 0.75 - i * 0.06), 0, 0, 0)); lamp('#fff0e0', 7, 7, 0.6, 2.4, -2.8); return { e, m, bl, tr }; });
const F1 = set(() => { back('#283468', '#303c70'); const wb = grp(0, 1.45, -6.6); const K = gl('#c8d4f0', 0.75); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; const q = bx(0.022, 1.9, 0.01, K, Math.sin(a) * 0.95, Math.cos(a) * 0.95, 0, 0, wb); q.rotation.z = -a; } for (let r = 1; r < 6; r++) for (let i = 0; i < 10; i++) { const a = (i + 0.5) * Math.PI / 5, R = r * 0.34 * Math.cos(Math.PI / 10); const q = bx(r * 0.34 * 2 * Math.sin(Math.PI / 10), 0.02, 0.01, K, Math.sin(a) * R, Math.cos(a) * R, 0, 0, wb); q.rotation.z = -a; } bx(1.3, 0.35, 0.9, '#c03848', 0, 0.42, -4.4); const b = blob(G, 0, 1.25, -4.3, 1.45); lamp('#e8e8ff', 7, 6, 0, 2.2, -2.8); return { wb, b }; });
const TT = mark('○○○○', PAPER, { w: 620, h: 160, size: 116, color: INK, sx: 1.4 });
const F2 = set(() => { back('#2c4a38', '#345844'); bx(2.1, 0.6, 0.8, '#5a4a5c', 0, 0.3, -4.4); const bt = grp(-0.38, 0.6, -4.3); cyl(0.32, 0.34, 0.56, gl('#90ffa0', 0.4), 0, 0.29, 0, bt, 28); const lq = cyl(0.28, 0.3, 0.36, gl('#60e070'), 0, 0.21, 0, bt, 28); cyl(0.12, 0.3, 0.16, gl('#90ffa0', 0.4), 0, 0.65, 0, bt, 28); cyl(0.11, 0.11, 0.16, gl('#90ffa0', 0.4), 0, 0.8, 0, bt, 20); cyl(0.12, 0.1, 0.12, '#a87848', 0, 0.92, 0, bt, 18); bx(0.36, 0.26, 0.02, '#fff8e8', 0, 0.28, 0.34, 0, bt); const dl = cone(0.07, 0.13, '#3c8a48', 0, 0.31, 0.355, 16, bt); dl.scale.z = 0.1; sph(0.07, '#3c8a48', 0, 0.23, 0.355, bt).scale.z = 0.1; const b = blob(G, 0.55, 0.88, -4.1, 0.85); const bb = dots(10, ['#c8ffd0', '#80f090'], 0.03); lamp('#e8ffe8', 6, 6, 0, 2.2, -2.8); return { lq, b, bb, bt }; });
const VIEWS = [
  V(A1, '#a8bcc4', 0.95, 0.85, (c) => { A1.b.forEach((b, i) => { wob(b, c + i); b.position.y = 1.1 + Math.sin(c * 1.6 + i * 2) * 0.16; }); const k = 0.5 + 0.5 * Math.sin(c * 5); A1.L.intensity = 2 + k * 6; A1.sr.children[0].material.color.set(k > 0.5 ? '#ff5058' : '#a02830'); A1.bb.forEach((m, i) => { const s = i % 2 ? 1 : -1, u = (c * 0.3 + i * 0.37) % 1; m.position.set(s * 0.98 + ((i * 0.618) % 1 - 0.5) * 0.5, 0.4 + u * 1.4, -5.1); }); }),
  V(A2, '#a8bcc4', 1.0, 0.9, (c) => { const k = ease(clamp((c - 0.2) / 0.8)); wob(A2.b, c * 1.6); A2.b.position.set(lerp(-0.8, 0.36, k), 1.12 + Math.sin(k * Math.PI) * 0.45 + Math.sin(c * 3) * 0.02 * k, -4.02); A2.tt.forEach((t, i) => curl(t, c + i, lerp(-0.8, 0.36, k), 1.12, [-0.55, 0.42, 0.1][i], [-0.12, 0.25, -0.5][i], k, i * 2)); arms(A2.p, -1.0 - k * 0.9 + Math.sin(c * 11) * 0.12, -1.0 - k * 0.9 - Math.sin(c * 11) * 0.12); A2.p.userData.arms[0].rotation.z = -0.5; A2.p.userData.arms[1].rotation.z = 0.5; A2.p.rotation.x = -k * 0.12; nod(A2.p, 0.15, Math.sin(c * 8) * 0.12); }),
  V(B1, '#88b8d8', 1.05, 1.05, (c) => { arms(B1.p, -0.95, -1.2 + Math.sin(c * 2) * 0.06); nod(B1.p, 0.05, Math.sin(c * 1.4) * 0.3); B1.mc.position.y = 1.22 + Math.sin(c * 2) * 0.03; B1.nb.rotation.z = Math.sin(c * 1.6) * 0.06; return () => { at(NT[0], -0.72, 2.12, -4.0, (c - 0.7) / 0.25); at(NT[1], 0.72, 2.12, -4.0, (c - 1.3) / 0.25); }; }),
  V(B2, '#5a5070', 1.1, 0.95, (c) => { B2.p.position.x = -0.1 + Math.sin(c * 22) * 0.012; nod(B2.p, 0.32 + Math.sin(c * 2) * 0.06, Math.sin(c * 1.7) * 0.15); arms(B2.p, -0.95, -0.95); B2.p.userData.arms[0].rotation.z = 0.5; B2.p.userData.arms[1].rotation.z = -0.5; B2.sw.forEach((m, i) => { const u = (c * 0.9 + i / 7) % 1, s = i % 2 ? 1 : -1; m.position.set(-0.1 + s * (0.25 + u * 0.35), 2.0 - u * u * 0.6 + u * 0.3, -4.0); }); B2.rs.forEach((r, i) => { const u = (c * 0.6 + i / 3) % 1; r.scale.setScalar(0.3 + u * 1.9); r.material.opacity = 0.8 * (1 - u); }); }),
  V(C1, '#1c2850', 1.2, 1.0, (c) => { nod(C1.p, 0, Math.sin(c * 2.2) * 0.7); arms(C1.p, -0.3 - Math.max(0, Math.sin(c * 1.1)) * 0.3); return () => VO.forEach((s, i) => at(s, [-0.72, 0.5, -0.66][i], [2.0, 2.3, 1.42][i], -3.9, (c - 0.5 - i * 0.75) / 0.2)); }),
  V(C2, '#582838', 1.15, 1.0, (c) => { const k = clamp((c - 0.3) / 2.2); C2.sl.forEach(l => l.forEach((q, i) => { q.visible = k > i / 5; q.scale.setScalar(1.08 + Math.sin(c * 6 + i) * 0.05); })); arms(C2.p, -1.0 + Math.sin(c * 9) * 0.05, -1.0 - Math.sin(c * 9) * 0.05); C2.p.userData.arms[0].rotation.z = -0.55; C2.p.userData.arms[1].rotation.z = 0.55; nod(C2.p, 0.28, Math.sin(c * 1.6) * 0.45); C2.tt.forEach((t, i) => { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2); curl(t, c + i, s * 0.3, 1.3 - r * 0.12, s * (0.55 + r * 0.05), 0.75 - r * 0.45, k, i); }); }),
  V(D1, '#203c48', 1.1, 1.0, (c) => { wob(D1.b, c); D1.b.position.set(Math.sin(c * 1.2) * 0.05, 1.27 + Math.sin(c * 1.8) * 0.05, -4.2); D1.b.rotation.y = Math.sin(c * 1.4) * 0.35; D1.ec.forEach((r, i) => { const u = (c * 0.5 + i / 3) % 1; r.scale.setScalar(0.8 + u * 2.2); r.material.opacity = 0.7 * (1 - u); }); }),
  V(D2, '#4c5480', 1.1, 1.05, (c) => { wob(D2.b, c); D2.b.position.y = 1.72 + Math.sin(c * 2) * 0.05; D2.b.rotation.y = -0.35 + Math.sin(c * 1.6) * 0.15; curl(D2.t, c * 0.6, -0.12, 1.2, 0.84, 0.36 + Math.sin(c * 2) * 0.05, 1); nod(D2.p, -0.02, 0.45 + Math.sin(c * 1.6) * 0.12); arms(D2.p, -0.2, -0.6 - Math.max(0, Math.sin(c * 2.4)) * 0.6); return () => { at(HT[0], -0.62, 2.26, -4.0, (c - 0.5) / 0.25); at(HT[1], 0.62, 2.26, -4.0, (c - 1.0) / 0.25); }; }),
  V(E1, '#b83040', 1.05, 1.05, (c) => { E1.bk.forEach((g, i) => { g.scale.setScalar(easeB((c - 0.1 - i * 0.25) / 0.35)); g.rotation.z = [0.12, 0, -0.12][i] + Math.sin(c * 1.6 + i) * 0.03; }); fall(E1.p, c, 0, 0.6, 2.5, -4.9, 2.6, 0.2); return () => at(Y, 0, 2.2, -4.0, (c - 0.8) / 0.3); }),
  V(E2, '#141838', 1.2, 1.15, (c) => { E2.e.rotation.y = c * 0.15; const u = clamp(c / 4.4), x = 0.95 - u * 0.55, y = 2.2 - u * 0.5; E2.m.position.set(x, y, -4.4); E2.m.rotation.z = Math.sin(c * 2) * 0.15; wob(E2.bl, c); E2.tr.forEach((q, i) => { q.position.set(x + 0.12 + i * 0.09 + Math.sin(c * 9 + i) * 0.012, y + 0.1 + i * 0.085, -4.55); }); }),
  V(F1, '#283468', 1.15, 1.05, (c) => { F1.wb.rotation.z = Math.sin(c * 0.6) * 0.06; F1.wb.scale.setScalar(easeB((c + 0.1) / 0.5)); wob(F1.b, c); F1.b.position.y = 1.28 + Math.abs(Math.sin(c * 2.4)) * 0.12; F1.b.rotation.y = Math.sin(c * 1.3) * 0.35; }),
  V(F2, '#2c4a38', 1.1, 1.05, (c) => { F2.lq.scale.y = 1 + Math.sin(c * 3) * 0.04; F2.bt.rotation.z = Math.sin(c * 1.8) * 0.04; wob(F2.b, c); F2.b.rotation.y = -0.3 + Math.sin(c * 1.4) * 0.3; rise(F2.bb, c, -0.38, 1.4, -4.2, 0.5, 0.6, 1.1); return () => { pin(TT, 0.63, 3.2); TT.userData.pop((c - 0.5) / 0.3); }; }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['研究所の、黒いうわさ', '何かが、体の中に', '正義感の強い、記者', '体の、異変', '頭の中の、声', '変わっていく、体', '声の主は…', '一つの体に、二つの心', '2018年のアメリカ映画', '宇宙から来た、生命体', 'もとは、あのヒーローの敵', '主人公は、ダークヒーロー'];
const SUBS = [
  [1.0, 4.6, 'ある研究所に、黒いうわさ。<br>実験で、人が亡くなっている。'],
  [4.6, 9.0, '真相を、さぐりに行った男は<br>何かに、とりつかれてしまう。'],
  [9.2, 13.2, '主人公は、正義感の強い記者。<br>あやしい話は、見のがせない。'],
  [13.2, 17.0, 'ところが、その日から<br>体の様子が、おかしくなる。'],
  [17.2, 21.0, 'まわりに、だれもいないのに<br>話しかけてくる、声がする。'],
  [21.0, 25.0, 'やがて、体にも<br>おそろしい変化が、あらわれる。'],
  [25.2, 29.0, '声の主は、男の体に<br>すみついた、生き物だった。'],
  [29.0, 33.0, '一つの体に、二つの心。<br>男は、どう向き合うのか。'],
  [33.2, 37.4, '2018年の、アメリカ映画。<br>原作は、マーベルコミック。'],
  [37.4, 41.8, '主演は、トム・ハーディ。<br>とりつくのは、地球外の生命体。'],
  [42.2, 45.6, 'もとは、スパイダーマンの<br>宿敵として、知られる存在。'],
  [45.6, 49.0, 'タイトルは、カタカナ4文字。<br>英語で、毒液という意味。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ヴェノム。'],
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
    id: 'q319', v2: true, answer: 'ヴェノム',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 31910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある研究所に、黒いうわさ。実験で、人が亡くなっている。': 'あるけんきゅうじょに、くろいうわさ。じっけんで、ひとがなくなっている。', '真相を、さぐりに行った男は何かに、とりつかれてしまう。': 'しんそうを、さぐりにいったおとこは、なにかに、とりつかれてしまう。', '主人公は、正義感の強い記者。あやしい話は、見のがせない。': 'しゅじんこうは、せいぎかんのつよいきしゃ。あやしいはなしは、みのがせない。', 'ところが、その日から体の様子が、おかしくなる。': 'ところが、そのひから、からだのようすが、おかしくなる。', 'まわりに、だれもいないのに話しかけてくる、声がする。': 'まわりに、だれもいないのに、はなしかけてくる、こえがする。', 'やがて、体にもおそろしい変化が、あらわれる。': 'やがて、からだにも、おそろしいへんかが、あらわれる。', '声の主は、男の体にすみついた、生き物だった。': 'こえのぬしは、おとこのからだに、すみついた、いきものだった。', '一つの体に、二つの心。男は、どう向き合うのか。': 'ひとつのからだに、ふたつのこころ。おとこは、どうむきあうのか。', '2018年の、アメリカ映画。原作は、マーベルコミック。': 'にせんじゅうはちねんの、アメリカえいが。げんさくは、マーベルコミック。', '主演は、トム・ハーディ。とりつくのは、地球外の生命体。': 'しゅえんは、トム・ハーディ。とりつくのは、ちきゅうがいのせいめいたい。', 'もとは、スパイダーマンの宿敵として、知られる存在。': 'もとは、スパイダーマンの、しゅくてきとして、しられるそんざい。', 'タイトルは、カタカナ4文字。英語で、毒液という意味。': 'タイトルは、カタカナよんもじ。えいごで、どくえきといういみ。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、ヴェノム。': 'こたえは、ヴェノム。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\nある研究所に、黒いうわさが流れていた。実験で、人が亡くなっているという。真相をさぐる主人公は、そこで何かにとりつかれてしまう。その日から、体の様子がおかしい。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'UNEXT', 'マーベル', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'ヴェノム', info: 'Hulu・U-NEXT｜映画・112分', answerSize: 170 });
