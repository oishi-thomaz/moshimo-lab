import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #330 サンダーボルツ*（映画・アメリカ・マーベル・2025年5月2日 日本公開。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/thunderbolts（定額：Disney Plus）と Filmarks の配信欄（ディズニープラス 見放題）とマーベル公式（ディズニープラスで視聴）で2027/1/2確認。
//   Filmarks 4.0・レビュー58,293件 filmarks.com/movies/104529）
// 確かめた事実（2027/1/2）：
//   ・marvel.disney.co.jp/movie/thunderbolts：アベンジャーズに代わって世界を救え。ニューヨークは闇にのまれ、人々が影だけ残して消されていく。最強でもヒーローでもない、でもやるしかない
//   ・eiga.com/movie/97591/：MCU各作品で悪役やならず者として登場した人物がチームを結成。姉を失い空虚な日々を送る暗殺者が、指令を受けてある施設へ向かう。同じ人物に集められた者たちと、記憶を失った謎の男。即席のチーム
//   ・ja.wikipedia.org サンダーボルツ*：主人公は裏の仕事にうんざりしている。任務の先は僻地の施設
// 構成：1 人が消える・助けは来ない → 2 姉をなくした女性・裏の仕事 → 3 秘密の施設・謎の男 → 4 はみ出し者・即席チーム → 5 2025年・マーベル・主役はヒーローじゃない → 6 決め手：元は悪役たち・カタカナ7文字と最後の印
// 影の正体・謎の男の正体・印の意味・結末は言わない。人物名は出さない。衣装・ロゴ・俳優の顔・ポスターの構図は使わない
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
const HER = LADY('#6c7c4c', { hair: '#7c4c34', skin: '#f4d4bc', pants: '#3c3c48', skirt: false }), BIG = MAN('#a8703c', { hair: '#5c4034', pants: '#4c4038' }), CAP = MAN('#4c6c8c', { hair: '#b08850', pants: '#343c48' }), GRY = LADY('#b4b8c4', { hair: '#2c2428', skin: '#b88860', pants: '#6c7080', skirt: false }), BOB = MAN('#a8d0dc', { hair: '#6c4c38', pants: '#a8d0dc' });
const her = (x, z, ry = 0) => { const p = pp(HER, x, z, ry, 0.08); bx(0.06, 0.6, 0.02, '#4c5838', 0, 1.17, 0.15, 0, p); return p; };
const big = (x, z, ry = 0) => { const p = pp(BIG, x, z, ry, 0.12); bx(0.36, 0.16, 0.06, '#5c4034', 0, 0.08, 0.19, 0, p.userData.head); bx(0.12, 0.02, 0.02, '#a85a54', 0, 0.12, 0.225, 0, p.userData.head); p.scale.set(1.18, 1.06, 1.15); return p; };
const capm = (x, z, ry = 0) => { const p = pp(CAP, x, z, ry, 0.1); bx(0.52, 0.1, 0.3, '#2c3c50', 0, 0.9, 0, 0, p); return p; };
const gry = (x, z, ry = 0) => { const p = pp(GRY, x, z, ry, 0.08); return p; };
const bob = (x, z, ry = 0) => { const p = pp(BOB, x, z, ry, 0.06); for (let i = 0; i < 5; i++) { const q = bx(0.1, 0.14, 0.1, BOB.hair, -0.16 + i * 0.08, 0.57, 0.04, 0, p.userData.head); q.rotation.z = (i - 2) * -0.3; } return p; };
const flat = (x, z, s = 1) => { const p = shade(who({ skin: '#08080c', hair: '#08080c', shirt: '#08080c', pants: '#08080c' }, x, z)); p.traverse(m => { if (m.isMesh) { m.material = gl('#08080c'); m.castShadow = false; } }); p.scale.set(s, s, 0.02); return p; };
const A1 = set(() => { bx(14, 9, 0.2, '#e8c890', 0, 3, -6.2); bx(80, 0.05, 30, '#a89888', 0, 0.02, -10); for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { bx(0.62, 0.8, 0.06, '#8c6c50', -2 + i * 1.0, 3.0 + k * 1.3, -6.08); bx(0.5, 0.68, 0.04, gl('#98c8e0'), -2 + i * 1.0, 3.0 + k * 1.3, -6.05); } bx(6, 0.1, 0.16, '#c0a070', 0, 2.5, -6.05); const ps = [[MAN('#e0604c'), -0.95], [LADY('#f0c048'), -0.02], [MAN('#4c9c8c', { hair: '#8c6040' }), 0.92]].map(([o, x]) => { const p = pp(o, x, -4.7, 0, 0.08); const f = flat(x * 1.22, -6.06, 1.1); bx(0.16, 0.2, 0.3, gl('#08080c'), 0, 1.5, 0, 0, f); return { p, f, x }; }); const sm = ps.map(({ x }) => Array.from({ length: 8 }, () => bx(0.09, 0.09, 0.09, gl('#14121c'), x, 1, -4.6))); lamp('#fff4e0', 6, 6, 0, 2.3, -2.8); return { ps, sm }; });
const A2 = set(() => { back('#343c70', '#2c3054'); stars(20, 2.6, 6, -6.8, 7); const g = [-0.92, 0, 0.92].map((x, i) => { cyl(0.34, 0.38, 0.34, '#e8ecf4', x, 0.17, -5.3, G, 30); cyl(0.36, 0.36, 0.05, GOLD, x, 0.36, -5.3, G, 30); const c = cone(0.5, 3.6, gl('#fff4c0', 0.16), x, 2.1, -5.3, 28); const s = who(DARK, x, -5.3); s.traverse(m => { if (m.isMesh) { m.material = gl('#c8d8ff', 0.22); m.castShadow = false; } }); s.position.y = 0.38; s.scale.setScalar(0.84); const cp = bx(0.62, 0.9, 0.02, gl('#c8d8ff', 0.2), x, 1.25, -5.5); return { s, x }; }); const xs = [-0.92, 0, 0.92].map(x => { const q = grp(x, 1.25, -4.8); for (const s of [-1, 1]) bx(0.72, 0.12, 0.04, gl('#ff4858'), 0, 0, 0, 0, q).rotation.z = s * 0.785; return q; }); lamp('#e0e8ff', 5, 6, 0, 2.3, -2.8); return { gh: g, xs }; });
const B1 = set(() => { room(6, 8, '#54688c', '#5c5060', -6.3); bx(1.5, 1.3, 0.06, '#e8ecf4', -0.55, 2.0, -6.16); bx(1.36, 1.16, 0.04, gl('#283454'), -0.55, 2.0, -6.12); bx(0.05, 1.16, 0.05, '#e8ecf4', -0.55, 2.0, -6.1); const r = Array.from({ length: 14 }, (_, i) => bx(0.02, 0.18, 0.01, gl('#a8c8f0'), 0, 0, -6.08)); bx(1.9, 0.42, 0.8, '#8c5c6c', -0.35, 0.3, -4.9); bx(1.9, 0.9, 0.22, '#7c4c5c', -0.35, 0.75, -5.35); for (const s of [-1, 1]) bx(0.2, 0.62, 0.8, '#7c4c5c', -0.35 + s * 0.98, 0.45, -4.9); const p = her(-0.45, -4.85, 0.25); sit(p, -0.3); cyl(0.3, 0.3, 0.05, '#c89868', 0.98, 0.78, -4.5); cyl(0.05, 0.05, 0.76, '#8c6848', 0.98, 0.38, -4.5); const f = grp(0.98, 1.12, -4.5, -0.25); bx(0.56, 0.62, 0.04, GOLD, 0, 0, 0, 0, f); bx(0.46, 0.52, 0.02, '#cfe4f0', 0, 0, 0.02, 0, f); [[-0.1, 1, '#7c4c34'], [0.1, 1.25, '#a84c34']].forEach(([x, s, h], i) => { bx(0.13, 0.17 * s, 0.01, i ? '#3c4868' : '#6c7c4c', x, -0.16, 0.035, 0, f); sph(0.062, '#f4d4bc', x, -0.02 + (s - 1) * 0.15, 0.035, f).scale.z = 0.2; sph(0.07, h, x, 0.02 + (s - 1) * 0.15, 0.03, f).scale.z = 0.15; }); lamp('#ffe8c8', 6, 5, 0.9, 2.2, -3.2); return { p, r }; });
const B2 = set(() => { back('#7c4038', '#643430'); disc(1.3, gl('#985048'), 0, 1.5, -6.8); const p = her(0, -4.6, 0); const ps = Array.from({ length: 9 }, (_, i) => { const g = paper(0, 0, 0, 0.34, 0.44, 3); bx(0.12, 0.12, 0.02, '#e0242e', -0.08, 0.12, 0.03, 0, g); return g; }); const bs = [-0.95, 0.95].map((x, k) => { const g = grp(x, 0, -4.9); for (let i = 0; i < 9; i++) bx(0.52, 0.08, 0.6, i % 2 ? '#f4ecd8' : '#d8b888', (i % 3) * 0.03 - 0.03, 0.05 + i * 0.09, 0, (i % 4) * 0.08, g); return g; }); lamp('#fff0e8', 7, 6, 0, 2.3, -2.8); return { p, ps }; });
const C1 = set(() => { sky('#78a8c8', '#c8a880'); for (const [x, h, w, z] of [[-4, 6, 4, -19], [0.4, 8, 5, -20], [5, 5.5, 4, -19]]) { cone(w, h, '#b08468', x, h / 2 - 0.6, z, 5); cone(w * 0.42, h * 0.4, '#cca080', x, h * 0.8 - 0.6, z, 5); } const m = grp(0.15, 0, -7.4); bx(3.4, 2.3, 1.2, '#8c94a0', 0, 1.1, -0.3, 0, m); bx(3.6, 0.2, 1.5, '#6c7480', 0, 2.3, -0.3, 0, m); bx(1.5, 1.9, 0.1, '#3c4450', 0, 0.95, 0.33, 0, m); const d = [-1, 1].map(s => bx(0.68, 1.8, 0.08, '#c0c8d4', s * 0.35, 0.92, 0.42, 0, m)); for (let i = 0; i < 9; i++) bx(0.1, 0.16, 0.03, i % 2 ? '#1c1e26' : '#f0c040', -0.66 + i * 0.165, 1.96, 0.45, 0, m); const l = sph(0.1, gl('#ff4050'), 1.05, 1.75, 0.35, m); const p = her(-0.75, -4.7, 2.6); const bg = bx(0.36, 0.46, 0.2, '#4c4438', 0, 1.15, -0.24, 0, p); const sn = Array.from({ length: 30 }, () => sph(0.02, gl('#f0dcb8'), 0, 0, 0)); lamp('#f0f4ff', 6, 6, 0, 2.2, -2.8); return { p, l, d, sn }; });
const C2 = set(() => { room(6, 8, '#2c5058', '#344448', -6.5); for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { bx(1.3, 0.05, 0.5, '#6c8890', s * 1.55, 0.5 + r * 0.6, -6.1); for (let i = 0; i < 3; i++) bx(0.32, 0.34, 0.36, ['#a8844c', '#8c98a0', '#b89860'][(i + r) % 3], s * 1.55 - 0.4 + i * 0.4, 0.72 + r * 0.6, -6.1); } const b = bob(0, -4.5, 0); const a = capm(-0.98, -5.1, 0.55), g = gry(0.98, -5.1, -0.55); const c = cone(0.75, 3.2, gl('#d8ffff', 0.09), 0, 1.9, -4.5, 30); lamp('#e0ffff', 7, 6, 0, 2.3, -2.8); return { b, a, g2: g }; });
const Q1 = T('？', '#e24050', '#ffffff', 0.45, 110);
const D1 = set(() => { back('#4c2c68', '#3c2454'); disc(1.5, gl('#643c84'), 0, 2.0, -6.8); const B = shade(who({ skin: '#1c1028', hair: '#1c1028', shirt: '#1c1028', pants: '#1c1028', long: false }, 0, -6.3)); B.scale.setScalar(1.35); for (const s of [-1, 1]) bx(0.06, 0.03, 0.02, gl('#ffe060'), s * 0.085, 0.27, 0.2, 0, B.userData.head); for (const s of [-1, 1]) { const e = ring(0.05, 0.014, gl(GOLD), s * 0.24, 0.1, 0.1, B.userData.head); } const ps = [big(-0.99, -4.6, 0.2), her(-0.34, -4.4, 0.06), capm(0.34, -4.4, -0.06), gry(0.98, -4.6, -0.2)]; ps.forEach(p => p.scale.multiplyScalar(0.72)); const st = ps.map((p, i) => bx(0.016, 1, 0.016, gl('#ffe8a0'), 0, 0, 0)); lamp('#fff0ff', 7, 6, 0, 2.3, -2.8); return { B, ps, st }; });
const D2 = set(() => { back('#d86838', '#b85430'); for (let i = 0; i < 12; i++) { const q = bx(0.12, 7, 0.02, gl('#e88450'), 0, 1.3, -6.85); q.rotation.z = i * Math.PI / 12; } const a = her(-0.42, -4.5, 0.95), b = capm(0.42, -4.5, -0.95), c = big(-1.0, -5.4, 0.5), d = gry(1.0, -5.4, -0.3); const an = [[-0.5, 2.26], [0.5, 2.26]].map(([x, y]) => { const g = grp(x, y, -4.4); for (const k of [-1, 1]) { bx(0.06, 0.18, 0.02, gl('#ffffff'), k * 0.06, 0.05, 0, 0, g).rotation.z = -k * 0.15; sph(0.036, gl('#ffffff'), k * 0.045, -0.1, 0, g); } return g; }); const z = [0, 1, 2].map(i => star('#fff0a0', 0, 0, 0, G, 0.13)); lamp('#fff4e8', 7, 6, 0, 2.3, -2.8); return { a, b, c, d, an, z }; });
const Y = T('2025', GOLD, INK, 0.9, 110);
const E1 = set(() => { bx(30, 18, 0.2, gl('#f0a070'), 0, 5, -24); bx(80, 0.05, 50, '#4c5c74', 0, 0.02, -20); disc(1.9, gl('#ffe0a8'), 1.2, 5.0, -23); city(-13, [3.2, 4.6, 3.8, 6.2, 5.0, 7.0, 4.4, 5.6, 3.6], ['#5c4868', '#6c5478', '#4c4060'], '#ffe0a0', 0.9); const k = grp(0, 0, -13.5); bx(8, 1, 0.1, '#3c6484', 0, 0.3, 2.4, 0, k); const dk = [0, 1, 2, 3, 4].map(i => sph(0.9, gl('#2c2438'), 0, 0, 0)); const s = slate(0, 1.25, -4.3, 0.12); s.scale.setScalar(1.35); bx(1.3, 0.9, 0.6, '#a8704c', 0, 0.45, -4.5); lamp('#fff0e0', 6, 6, 0, 2.2, -2.8); return { s, dk }; });
const E2 = set(() => { back('#c83040', '#a42838'); for (let i = 0; i < 40; i++) disc(0.07 + (i % 3) * 0.02, gl('#dc5060'), -2.1 + (i % 8) * 0.6, 0.6 + Math.floor(i / 8) * 0.62, -6.85); const hd = grp(-0.72, 0, -5.0); cyl(0.3, 0.34, 0.1, '#3c3040', 0, 0.1, 0, hd, 24); cyl(0.035, 0.035, 1.7, '#3c3040', 0, 0.95, 0, hd); bx(0.66, 0.06, 0.06, '#3c3040', 0, 1.62, 0, 0, hd); const c = bx(0.72, 1.15, 0.05, '#3060c0', 0, 1.05, 0.08, 0, hd); bx(0.76, 0.12, 0.08, GOLD, 0, 1.62, 0.09, 0, hd); star(GOLD, 0, 1.2, 0.13, hd, 0.17); const xx = grp(-0.72, 1.15, -4.6); for (const s of [-1, 1]) bx(1.1, 0.13, 0.03, gl('#ffffff'), 0, 0, 0, 0, xx).rotation.z = s * 0.9; const p = her(0.55, -4.5, -0.15); const r = ring(0.62, 0.05, gl('#ffe060'), 0.55, 1.45, -5.1); lamp('#fff4f0', 7, 6, 0, 2.3, -2.8); return { p, xx, r, c }; });
const F1 = set(() => { bx(14, 9, 0.2, '#c8ccd4', 0, 3, -6.2); bx(80, 0.05, 30, '#70747c', 0, 0.02, -10); for (let i = 0; i < 7; i++) bx(5, i % 2 ? 0.02 : 0.04, 0.02, '#5c6474', 0, 0.9 + i * 0.25, -6.08); const ps = [big(-1.0, -5.1, 0.1), her(-0.34, -4.9, 0), capm(0.34, -4.9, 0), gry(1.0, -5.1, -0.1)]; const pl = ps.map((p, i) => { const g = grp(0, 1.06, 0.56, 0, p); bx(0.48, 0.3, 0.03, '#1c1e26', 0, 0, 0, 0, g); for (let k = 0; k < 4; k++) bx(0.05, 0.13, 0.01, gl('#ffffff'), -0.13 + k * 0.087, 0, 0.02, 0, g).scale.y = 0.6 + ((i + k) % 3) * 0.25; p.userData.arms.forEach((a, j) => { a.rotation.x = -0.75; a.rotation.z = j ? -0.25 : 0.25; }); return g; }); const fl = bx(14, 9, 0.02, gl('#ffffff', 0), 0, 3, -3.2); lamp('#fff8f0', 7, 6, 0, 2.4, -2.8); return { ps, fl }; });
const TT = T('○○○○○○○ *', PAPER, INK, 1.0, 84);
const F2 = set(() => { back('#1c1c48', '#18183c'); const bolt = (x, y, s, c) => { const h = new THREE.Shape(); [[0.1, 0.6], [-0.28, -0.05], [-0.03, -0.05], [-0.14, -0.6], [0.28, 0.1], [0.03, 0.1], [0.24, 0.6]].forEach(([u, v], i) => i ? h.lineTo(u, v) : h.moveTo(u, v)); const m = add(new THREE.Mesh(new THREE.ShapeGeometry(h), gl(c)), x, y, -5.2); m.scale.setScalar(s); return m; }; const bs = [bolt(-0.85, 1.35, 1.0, '#ffe060'), bolt(0.85, 1.35, 1.0, '#ffe060')]; for (const x of [-0.85, 0, 0.85]) cloud(x * 1.2, 2.1, -6.2, 0.42); G.children.slice(-12).forEach(m => { if (m.isMesh && m.material.color && m.geometry.type === 'SphereGeometry') m.material = gl('#4c5088'); }); const as = grp(0, 1.25, -4.6); for (let i = 0; i < 3; i++) bx(0.17, 0.95, 0.12, gl('#ff4858'), 0, 0, 0, 0, as).rotation.z = i * Math.PI / 3; lamp('#f0f0ff', 5, 6, 0, 2.3, -2.8); return { bs, as }; });
const VIEWS = [
  V(A1, '#e8c890', 1.05, 1.0, (c) => { A1.ps.forEach(({ p, f }, i) => { const t0 = [-0.6, 1.3, 2.9][i], k = clamp((c - t0) / 0.25); p.visible = k < 1; f.visible = c > t0; p.scale.setScalar(1 - k * 0.5); arms(p, i === 1 ? -0.5 : -0.3, -0.3); nod(p, 0, [0, -0.75, -0.75][i] * ease(clamp((c + 0.4) / 0.5))); if (i === 2 && c > 1.6) { arms(p, -2.4, -2.4); } A1.sm[i].forEach((m, j) => { const u = (c - t0) / 1.1; m.visible = u > 0 && u < 1; m.position.set(p.position.x + Math.sin(j * 2.4) * (0.2 + u * 0.4), 0.4 + j * 0.2 + u * 0.7, -4.6); m.rotation.set(c * 3 + j, c * 2, 0); m.scale.setScalar(Math.max(0.01, 1.2 * (1 - u))); }); }); }),
  V(A2, '#343c70', 1.15, 0.9, (c) => { A2.gh.forEach(({ s }, i) => { s.position.y = 0.38 + Math.sin(c * 1.6 + i) * 0.02; }); A2.xs.forEach((q, i) => { const k = easeB((c - 0.5 - i * 0.45) / 0.3); q.scale.setScalar(k); q.visible = c > 0.5 + i * 0.45; }); }),
  V(B1, '#54688c', 1.0, 0.9, (c) => { nod(B1.p, 0.32, 0.25 + Math.sin(c * 0.8) * 0.08); arms(B1.p, -0.75, -0.75); B1.r.forEach((m, i) => { const u = (c * 0.9 + i * 0.618) % 1; m.position.set(-1.15 + (i * 0.7548 % 1) * 1.2, 2.48 - u * 0.95, -6.08); }); }),
  V(B2, '#7c4038', 1.15, 1.0, (c) => { nod(B2.p, 0.15, Math.sin(c * 3.2) * 0.45); arms(B2.p, -1.5, -1.5); B2.p.userData.arms[0].rotation.z = -0.5; B2.p.userData.arms[1].rotation.z = 0.5; B2.ps.forEach((g, i) => { const u = (c * 0.24 + i / 9) % 1, s = i % 2 ? 1 : -1; g.position.set(s * (0.55 + (i % 3) * 0.22), 2.35 - u * 1.7, -4.9 + (i % 3) * 0.2); g.rotation.set(Math.sin(c * 2 + i) * 0.35, Math.sin(c + i) * 0.4, Math.sin(c * 1.5 + i * 2) * 0.4); }); }),
  V(C1, '#78a8c8', 1.05, 1.0, (c) => { poseWalk(C1.p, c * 4.5, 0.6); C1.p.position.set(-0.75 + Math.min(c, 4) * 0.1, 0, -4.7 - Math.min(c, 4) * 0.22); C1.l.scale.setScalar(Math.sin(c * 6) > 0 ? 1.2 : 0.7); C1.d.forEach((m, i) => { m.position.x = (i ? 1 : -1) * (0.35 + 0.25 * ease(clamp((c - 1.6) / 1.6))); }); C1.sn.forEach((m, i) => { const u = (c * 0.25 + i * 0.618) % 1; m.position.set(((i * 0.7548) % 1 - 0.5) * 3.6 + Math.sin(c + i) * 0.1, 3.2 - u * 3.2, -3.2 - (i % 5) * 0.8); }); }),
  V(C2, '#2c5058', 1.15, 1.0, (c) => { nod(C2.b, 0, Math.sin(c * 1.8) * 0.5); arms(C2.b, -0.2, -2.3); C2.b.userData.arms[1].rotation.z = 0.15; arms(C2.a, 0, -1.2); arms(C2.g2, -1.2, 0); nod(C2.a, 0, 0.1); nod(C2.g2, 0, -0.1); return () => at(Q1, 0, 2.38, -4.4, (c - 0.5) / 0.25); }),
  V(D1, '#4c2c68', 1.15, 1.0, (c) => { arms(D1.B, -1.1, -1.1); D1.B.userData.arms[0].rotation.z = -0.55; D1.B.userData.arms[1].rotation.z = 0.55; D1.ps.forEach((p, i) => { p.position.y = Math.abs(Math.sin(c * 2 + i)) * 0.05; nod(p, 0, Math.sin(c * 1.5 + i * 1.4) * 0.4); const m = D1.st[i], x0 = p.position.x, y0 = 1.44 + p.position.y, x1 = (i < 2 ? -0.62 : 0.62), y1 = 2.02; m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -4.95); m.scale.y = Math.hypot(x1 - x0, y1 - y0); m.rotation.z = -Math.atan2(x1 - x0, y1 - y0); }); }),
  V(D2, '#d86838', 1.1, 1.0, (c) => { const k = Math.sin(c * 7); arms(D2.a, -0.3, -1.45 + k * 0.1); arms(D2.b, -1.45 - k * 0.1, -0.3); nod(D2.a, 0.05 + k * 0.06, 0); nod(D2.b, 0.05 - k * 0.06, 0); arms(D2.c, -2.5, -2.5); nod(D2.c, 0, Math.sin(c * 4) * 0.3); arms(D2.d, -0.6, -0.6); nod(D2.d, 0.2, Math.sin(c * 2.5) * 0.4); D2.an.forEach((g, i) => g.scale.setScalar(1.1 + Math.sin(c * 8 + i * 2) * 0.25)); D2.z.forEach((s, i) => { const u = (c * 1.1 + i / 3) % 1; s.position.set(Math.sin(i * 2.1) * 0.18, 1.5 + u * 0.55, -4.35); s.scale.setScalar(Math.sin(u * Math.PI) + 0.01); s.rotation.z = c * 3; }); }),
  V(E1, '#f0a070', 1.1, 1.0, (c) => { E1.s.userData.clap(c); E1.dk.forEach((m, i) => { const k = ease(clamp(c / 4)); m.position.set((i - 2) * 1.5, 6.9 - k * 1.1 + Math.sin(c + i) * 0.15, -12.2); m.scale.set(1.5, 0.85 + k * 0.4, 0.5); }); return () => at(Y, 0, 2.28, -4.3, (c - 0.6) / 0.3); }),
  V(E2, '#c83040', 1.1, 1.0, (c) => { E2.c.rotation.z = Math.sin(c * 1.6) * 0.03; const k = easeB((c - 0.9) / 0.3); E2.xx.visible = c > 0.9; E2.xx.scale.setScalar(k); arms(E2.p, -0.1, -0.1 - 2.6 * ease(clamp((c - 1.2) / 0.4))); E2.p.userData.arms[1].rotation.z = -0.15; nod(E2.p, 0, -0.15 + Math.sin(c * 1.5) * 0.15); E2.r.scale.setScalar(1 + Math.sin(c * 4) * 0.05); }),
  V(F1, '#c8ccd4', 1.0, 0.95, (c) => { F1.ps.forEach((p, i) => nod(p, 0, Math.sin(c * 1.4 + i * 1.7) * 0.35)); const u = Math.max(0, 1 - ((c + 1.2) % 1.7) / 0.25); F1.fl.material.opacity = 0.55 * u; F1.fl.visible = u > 0; }),
  V(F2, '#1c1c48', 1.1, 1.0, (c) => { F2.as.rotation.z = Math.sin(c * 1.4) * 0.35; F2.as.scale.setScalar(0.95 + Math.sin(c * 4) * 0.08); F2.bs.forEach((m, i) => { const u = Math.sin(c * 5 + i * 2); m.scale.setScalar(1.0 + u * 0.1); m.material.color.set(u > 0.2 ? '#fff8c0' : '#ffd040'); }); return () => at(TT, 0, 2.36, -4.1, (c - 0.3) / 0.3); }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0,3.2];
const LABELS = ['人が、消えていく', 'だれも、助けに来ない', 'むなしい、毎日', '裏の仕事を、やめたい', '秘密の、施設へ', '謎の男と、出会う', 'ワケありの、はみ出し者', 'ケンカばかりの、チーム', '2025年の、アメリカ映画', '主役は、ヒーローじゃない', 'もとは、悪役たち', '最後に、* の印'];
const SUBS = [
  [1.0, 4.6, '街の人が、次々と消えていく。<br>あとに残るのは、黒い影だけ。'],
  [4.6, 9.0, 'いつものヒーローたちは<br>今回は、助けに来ない。'],
  [9.2, 13.2, '主人公は、姉をなくした女性。<br>むなしい毎日を、送っている。'],
  [13.2, 17.0, 'たのまれるのは、裏の仕事。<br>もう、やめたいと思っていた。'],
  [17.2, 21.0, '次の仕事で、向かったのは<br>人里はなれた、秘密の施設。'],
  [21.0, 25.0, 'そこにいたのは、同業者たちと<br>記憶をなくした、謎の男。'],
  [25.2, 29.0, '全員、同じ人に集められた<br>ワケありの、はみ出し者。'],
  [29.0, 33.0, '気が合わない、即席のチーム。<br>それでも、やるしかない。'],
  [33.2, 37.4, '2025年の、アメリカ映画。<br>ニューヨークに、危機がせまる。'],
  [37.4, 41.8, 'マーベルの、アクション映画。<br>でも主役は、ヒーローじゃない。'],
  [42.2, 45.6, 'ほかの作品で、悪役だった<br>ならず者たちが、世界を救う。'],
  [45.6, 49.0, 'タイトルは、カタカナ7文字。<br>最後に、星のような印がつく。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>サンダーボルツ*。'],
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
    id: 'q330', v2: true, answer: 'サンダーボルツ*',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 33010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '街の人が、次々と消えていく。あとに残るのは、黒い影だけ。': 'まちのひとが、つぎつぎときえていく。あとにのこるのは、くろいかげだけ。', 'いつものヒーローたちは今回は、助けに来ない。': 'いつものヒーローたちは、こんかいは、たすけにこない。', '主人公は、姉をなくした女性。むなしい毎日を、送っている。': 'しゅじんこうは、あねをなくしたじょせい。むなしいまいにちを、おくっている。', 'たのまれるのは、裏の仕事。もう、やめたいと思っていた。': 'たのまれるのは、うらのしごと。もう、やめたいとおもっていた。', '次の仕事で、向かったのは人里はなれた、秘密の施設。': 'つぎのしごとで、むかったのは、ひとざとはなれた、ひみつのしせつ。', 'そこにいたのは、同業者たちと記憶をなくした、謎の男。': 'そこにいたのは、どうぎょうしゃたちと、きおくをなくした、なぞのおとこ。', '全員、同じ人に集められたワケありの、はみ出し者。': 'ぜんいん、おなじひとにあつめられた、わけありの、はみだしもの。', '気が合わない、即席のチーム。それでも、やるしかない。': 'きがあわない、そくせきのチーム。それでも、やるしかない。', '2025年の、アメリカ映画。ニューヨークに、危機がせまる。': 'にせんにじゅうごねんの、アメリカえいが。ニューヨークに、ききがせまる。', 'マーベルの、アクション映画。でも主役は、ヒーローじゃない。': 'マーベルの、アクションえいが。でもしゅやくは、ヒーローじゃない。', 'ほかの作品で、悪役だったならず者たちが、世界を救う。': 'ほかのさくひんで、あくやくだった、ならずものたちが、せかいをすくう。', 'タイトルは、カタカナ7文字。最後に、星のような印がつく。': 'タイトルは、カタカナななもじ。さいごに、ほしのような、しるしがつく。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、サンダーボルツ*。': 'こたえは、サンダーボルツ。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\n街の人が、次々と消えていく。あとに残るのは、黒い影だけ。いつものヒーローたちは、今回は助けに来ない。\n立ち上がったのは、だれも期待していない人たちだった。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', 'アクション映画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'サンダー<br>ボルツ*', info: 'Disney+｜アメリカ映画・2025年', answerSize: 150 });
