import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #312 魔法少女まどか☆マギカ（アニメ・日本・MBSほか・2011年1月〜4月・全12話。U-NEXT・FOD・Netflix・Hulu・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/mo-fa-shao-nu-madokamagika（定額、12/28更新）と Filmarks の配信欄で2026/12/29確認。
//   Filmarks 4.2・レビュー29,991件 filmarks.com/animes/35/56。目安の3万件に9件だけ足りないが、2026年8月28日に新作映画が公開された話題作なので入れる）
// 確かめた事実（2026/12/29）：
//   ・madoka-magica.com/tv/story/（公式）：大好きな家族と親友がいる中学二年生。通うクラスに転校生がやってくる。放課後、親友と遊びに出かけた先で助けを呼ぶ声を聞き、非日常が訪れる
//   ・ja.wikipedia.org：どんな願いでも1つかなえるのと引き換えに契約し、人類の敵と戦う使命を課される。主人公は傍観者として関わりながら悩む。オリジナルテレビアニメ。先の読めない展開が話題に。
//     第15回文化庁メディア芸術祭 アニメーション部門 大賞。新作映画が2026年8月28日公開
// 構成：1 不思議な生き物・願いをひとつ → 2 中学2年生の平和な毎日・転校生 → 3 助けを呼ぶ声・あやしい世界 → 4 願いと引き換えの戦い・迷い → 5 2011年のアニメ・大賞・新作映画 → 6 決め手：かわいい絵と過酷な物語・タイトルの形
// 生き物の正体・だれが戦うか・結末は言わない。人物名は出さない。生き物・女の子・敵の姿は汎用の形（作品のキャラクターの髪・衣装・マーク・有名な場面には似せない）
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
const GIRL = LADY('#f4f0e4', { hair: '#6a4634', pants: '#48648c', scale: 0.92 }), PAL = LADY('#f4f0e4', { hair: '#2c2a34', pants: '#48648c', scale: 0.92 });
const girl = (o, x, z, ry = 0) => { const p = pp(o, x, z, ry, 0.1); bx(0.3, 0.09, 0.03, '#48648c', 0, 1.42, 0.15, 0, p); bx(0.1, 0.14, 0.03, '#e8a848', 0, 1.33, 0.16, 0, p); return p; };
const starG = (r, c, x, y, z, par = G, dep = 0.12) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * 0.46 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } return add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: dep, bevelEnabled: false }), M(c)), x, y, z, 0, par); };
const poko = (x, y, z, s = 1) => { const g = grp(x, y, z); sph(0.34, '#58c8c0', 0, 0, 0, g).scale.set(1, 0.92, 0.9); for (const k of [-1, 1]) { sph(0.05, '#14222c', k * 0.12, 0.05, 0.29, g); sph(0.018, gl('#ffffff'), k * 0.12 + 0.015, 0.075, 0.335, g); sph(0.05, '#f0a0a8', k * 0.2, -0.05, 0.25, g).scale.z = 0.4; sph(0.09, '#48b0a8', k * 0.34, -0.06, 0.05, g); } bx(0.08, 0.018, 0.02, '#14222c', 0, -0.05, 0.31, 0, g); cyl(0.015, 0.015, 0.22, '#48b0a8', 0, 0.4, 0, g, 8); sph(0.07, gl('#fff0a0'), 0, 0.54, 0, g); g.scale.setScalar(s); return g; };
const A1 = set(() => { room(6, 8, '#6c5c98', '#7a6a90', -6.2); const wn = grp(0, 2.0, -6.05); bx(1.9, 1.7, 0.04, gl('#28306c'), 0, 0, 0, 0, wn); disc(0.24, gl('#fff0b8'), 0.5, 0.45, 0.03, wn); for (let i = 0; i < 14; i++) bx(0.03, 0.03, 0.01, gl('#ffffff'), -0.85 + (i * 0.618 % 1) * 1.7, -0.75 + (i * 0.7548 % 1) * 1.5, 0.03, 0, wn); bx(2.0, 0.08, 0.1, '#f0e8f0', 0, 0, 0.04, 0, wn); bx(0.08, 1.8, 0.1, '#f0e8f0', 0, 0, 0.04, 0, wn); for (const s of [-1, 1]) bx(0.45, 2.3, 0.1, '#e8a0b0', s * 1.2, 1.95, -5.95); const g = girl(GIRL, -0.55, -4.1, 0.6); const k = poko(0.55, 1.35, -4.0, 1.05); const hl = [0, 1].map(() => ring(0.45, 0.018, gl('#fff0a0', 0.9), 0.55, 1.35, -4.15)); const p = dots(16, ['#fff0a0', '#a0fff0', '#ffffff'], 0.03); lamp('#c8fff0', 5, 6, 0.5, 1.7, -3.2); return { gi: g, k, hl, p }; });
const QA = T('？', '#e24050', '#ffffff', 0.45, 110);
const A2 = set(() => { bx(30, 18, 0.2, gl('#2c2460'), 0, 5, -24); stars(60, 0.6, 8, -23.5, 18); bx(80, 0.05, 50, '#38306c', 0, 0.02, -20); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const q = bx(0.1, 1.4, 0.01, gl('#5a4c98'), Math.sin(a) * 1.25, 1.75 + Math.cos(a) * 1.25, -6.5); q.rotation.z = -a; } const st = starG(0.5, gl('#ffd850'), 0, 1.5, -5.0); const g = girl(GIRL, -0.72, -3.95, 2.6), k = poko(0.78, 1.1, -4.0, 0.85); const p = dots(18, ['#fff0a0', '#ffffff', '#ffc0e0'], 0.03); lamp('#ffe890', 7, 7, 0, 1.8, -4.0); return { st, gi: g, k, p }; });
const N1 = T('ひとつだけ', '#ffffff', '#c83060', 0.62);
const B1 = set(() => { room(6, 8, '#f0d0a8', '#d8a878', -6.2); bx(1.6, 1.2, 0.04, gl('#b8e4f8'), 0, 2.0, -6.05); bx(0.06, 1.25, 0.08, '#ffffff', 0, 2.0, -6.0); bx(1.7, 0.06, 0.08, '#ffffff', 0, 2.0, -6.0); for (const s of [-1, 1]) bx(0.3, 1.5, 0.1, '#f0a090', s * 0.95, 1.95, -5.95); const pa = pp(MAN('#80a890', { hair: '#3a2c28' }), -0.8, -4.85, 0.35), ma = pp(LADY('#e8a078', { hair: '#7a5038' }), 0.8, -4.85, -0.35); const g = girl(GIRL, 0, -4.95, 0); table(0, -4.0, 2.3, 0.8, '#c89058', 0.82); const pl = [-0.75, 0, 0.75].map((x) => { const q = grp(x, 0.87, -3.9); cyl(0.2, 0.17, 0.03, '#ffffff', 0, 0, 0, q, 26); bx(0.24, 0.05, 0.2, '#e8b060', 0, 0.045, 0, 0.2, q); bx(0.09, 0.03, 0.09, '#fff0a0', 0, 0.085, 0, 0.2, q); return q; }); const cu = [-0.4, 0.38].map(x => { cyl(0.07, 0.06, 0.13, '#f07878', x, 0.93, -3.85); return [0, 1].map(() => sph(0.035, gl('#ffffff', 0.5), 0, 0, 0)); }); return { pa, ma, gi: g, cu }; });
const B2 = set(() => { back('#a8c0a0', '#c8a880'); bx(2.9, 1.4, 0.08, '#2c5c4c', 0, 1.85, -6.6); bx(3.05, 0.08, 0.14, '#a87848', 0, 1.12, -6.55); bx(3.05, 0.08, 0.14, '#a87848', 0, 2.58, -6.55); for (let i = 0; i < 3; i++) bx(0.6 - i * 0.12, 0.03, 0.01, gl('#e8f4e8'), -0.9, 2.25 - i * 0.18, -6.55); const n = shade(who({ ...DARK, long: true, skirt: true, scale: 0.92, skin: '#1c1a30', hair: '#1c1a30', shirt: '#1c1a30', pants: '#1c1a30' }, 0, -5.2)); const hl = [0, 1].map(() => ring(0.42, 0.018, gl('#d0b0ff', 0.9), 0, 1.65, -5.5)); const d = [-0.95, 0, 0.95].map((x, i) => { bx(0.7, 0.05, 0.42, '#d8b080', x, 0.72, -3.75); for (const s of [-1, 1]) bx(0.04, 0.7, 0.04, '#8a9098', x + s * 0.3, 0.35, -3.75); const p = who({ ...(i === 1 ? GIRL : i ? PAL : MAN('#f4f0e4')), }, x, -3.35, Math.PI); p.scale.setScalar(0.62); return p; }); return { n, hl, d }; });
const QB = T('？', '#7a4ac0', '#ffffff', 0.42, 110);
const C1 = set(() => { sky('#f09868', '#8a7078'); city(-14, [2.6, 3.4, 3.0, 4.0, 3.2, 3.6, 2.8], ['#b06870', '#98586c', '#a86068'], '#ffe8b0', 1.0); const dr = grp(0.95, 0, -5.4, -0.25); bx(1.3, 2.35, 0.5, '#6a5060', 0, 1.17, 0, 0, dr); bx(0.85, 1.9, 0.03, gl('#1c1428'), 0, 0.95, 0.26, 0, dr); const w = [0, 1, 2].map(i => ring(0.2, 0.018, gl('#d8c0ff', 0.9), 0.85, 1.3, -5.0)); const a = girl(GIRL, -0.72, -4.0, 0.75), b = girl(PAL, -0.1, -4.5, 0.6); const n = [note('#ffffff', 0, 0, 0, 0.8), note('#fff0a0', 0, 0, 0, 0.8)]; n.forEach(q => { q.visible = false; }); return { w, a, b }; });
const HP = T('たすけて…', '#2c2040', '#ffffff', 0.62);
const C2 = set(() => { bx(30, 18, 0.2, gl('#48205c'), 0, 5, -24); for (let r = 0; r < 14; r++) for (let k = 0; k < 9; k++) bx(0.7, 0.03, 0.7, (r + k) % 2 ? '#f0d0e0' : '#5a2870', (k - 4) * 0.7, 0.03, -2.6 - r * 0.7); const col = [[-1.5, -7], [1.5, -7], [-1.9, -10], [1.9, -10]].map(([x, z]) => { const g = grp(x, 0, z); for (let i = 0; i < 9; i++) cyl(0.26, 0.26, 0.42, i % 2 ? '#ffffff' : '#e05888', 0, 0.2 + i * 0.42, 0, g, 24); return g; }); const sw = [[-0.8, 2.0, '#ffd850'], [0.85, 1.85, '#60d8d0'], [0, 1.5, '#ff88b0']].map(([x, y, c], i) => { const g = grp(x, y, -6 - i * 0.6); for (let k = 0; k < 26; k++) { const a = k * 0.42, r = 0.03 + k * 0.016; sph(0.035, gl(c), Math.cos(a) * r, Math.sin(a) * r, 0, g); } return g; }); const cb = [0, 1, 2, 3, 4].map(i => bx(0.24, 0.24, 0.24, ['#ffd850', '#60d8d0', '#ff88b0', '#ffffff', '#a070e0'][i], 0, 0, 0)); const a = girl(GIRL, -0.25, -3.9, Math.PI), b = girl(PAL, 0.25, -3.9, Math.PI); a.scale.setScalar(0.72); b.scale.setScalar(0.72); lamp('#ffd0f0', 6, 7, 0, 2.2, -4.4); return { sw, cb, a, b }; });
const D1 = set(() => { bx(30, 18, 0.2, gl('#301c40'), 0, 5, -24); bx(80, 0.05, 50, '#3c2850', 0, 0.02, -20); const m = grp(0, 0, -8); const parts = []; for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; parts.push(sph(0.85 - Math.abs(i - 4) * 0.05, '#120a1c', Math.cos(a) * 1.35, 0.9 + Math.sin(a) * 1.7, 0, m)); } sph(1.5, '#120a1c', 0, 1.3, -0.1, m); const ey = [-1, 1].map(s => { const e = sph(0.24, gl('#ff4868'), s * 0.55, 2.0, 1.25, m); e.scale.z = 0.3; return e; }); for (let i = 0; i < 7; i++) { const t = cone(0.1, 0.24, gl('#ffd0d8'), -0.6 + i * 0.2, 1.38 - Math.sin(i / 6 * Math.PI) * 0.14, 1.36, 4, m); t.rotation.x = Math.PI; } const g = who({ ...GIRL, shirt: '#ffe090', pants: '#f0a848' }, 0, -3.9, Math.PI); g.scale.setScalar(0.72); const wd = grp(0.42, 1.25, -4.0); cyl(0.022, 0.022, 0.7, '#ffffff', 0, -0.12, 0, wd, 10); const st = starG(0.15, gl('#ffe860'), 0, 0.33, 0, wd, 0.04); const L = lamp('#ffe890', 5, 5, 0.4, 1.6, -4.2); const p = dots(16, ['#fff0a0', '#ffffff'], 0.028); return { m, ey, gi: g, wd, st, L, p }; });
const D2 = set(() => { back('#40507c', '#4c5c88'); const b = grp(0, 0, -5.0); cyl(0.35, 0.4, 0.12, GOLD, 0, 0.5, 0, b, 30); cyl(0.04, 0.05, 1.6, GOLD, 0, 1.3, 0, b, 16); sph(0.08, GOLD, 0, 2.12, 0, b); bx(1.0, 0.5, 0.8, '#5c6c98', 0, 0.22, 0, 0, b); const bar = grp(0, 2.0, 0.06, 0, b); bx(1.9, 0.06, 0.05, GOLD, 0, 0, 0, 0, bar); const pan2 = [-1, 1].map(s => { const g = grp(s * 0.9, 2.0, 0.06, 0, b); for (const k of [-1, 1]) { const q = bx(0.012, 0.62, 0.012, '#f0e0b0', k * 0.13, -0.3, 0, 0, g); q.rotation.z = k * 0.42; } cyl(0.32, 0.22, 0.08, GOLD, 0, -0.62, 0, g, 28); return g; }); starG(0.2, gl('#ffe060'), 0, -0.38, 0, pan2[0], 0.08); const wt = pan2[1]; cyl(0.13, 0.18, 0.26, '#282c3c', 0, -0.45, 0, wt, 20); sph(0.06, '#282c3c', 0, -0.28, 0, wt); const g = who(GIRL, 0, -3.5, Math.PI); g.scale.setScalar(0.6); return { bar, pan2, gi: g }; });
const Y = T('2011', GOLD, INK, 0.95, 110), Y2 = T('全12話', '#ffffff', INK, 0.62);
const E1 = set(() => { room(6, 8, '#4a4478', '#5c5480', -6.2); const tv = grp(0, 0, -4.7); bx(2.1, 0.5, 0.6, '#a87850', 0, 0.25, 0, 0, tv); bx(1.85, 1.15, 0.12, '#14161e', 0, 1.2, 0, 0, tv); bx(0.4, 0.14, 0.2, '#14161e', 0, 0.56, 0, 0, tv); bx(1.7, 1.0, 0.02, gl('#ffc8dc'), 0, 1.2, 0.07, 0, tv); const h = bx(1.7, 0.3, 0.01, gl('#a8e0c0'), 0, 0.85, 0.085, 0, tv); const st = starG(0.2, gl('#ffffff'), 0, 1.35, 0.09, tv, 0.01); const s2 = [-0.55, 0.55].map(x => starG(0.1, gl('#ffe060'), x, 1.45, 0.09, tv, 0.01)); const cl = [-0.5, 0.45].map(x => { const g = grp(x, 1.05, 0.095, 0, tv); for (let k = 0; k < 3; k++) disc(0.09, gl('#ffffff'), -0.1 + k * 0.1, (k % 2) * 0.04, k * 0.002, g); return g; }); const L = lamp('#ffd0e0', 5, 6, 0, 1.4, -3.2); return { st, s2, cl, L }; });
const Y6 = T('2026', '#ff5080', '#ffffff', 0.85, 110);
const E2 = set(() => { back('#5c2c50', '#6c3860'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(0.22, 3.6, 0.14, i % 2 ? '#c83858' : '#a02848', s * (1.15 + i * 0.22), 1.8, -5.6 + i * 0.05); bx(1.9, 1.1, 0.05, gl('#fff4e8'), 0, 1.65, -5.7); starG(0.3, gl('#ff88b0'), 0, 1.68, -5.65, G, 0.02); const tr = grp(-0.52, 0.74, -4.1); cyl(0.17, 0.2, 0.12, '#5a3a28', 0, 0.06, 0, tr); cyl(0.03, 0.06, 0.2, GOLD, 0, 0.22, 0, tr); cyl(0.2, 0.08, 0.32, '#ffcc48', 0, 0.46, 0, tr); for (const k of [-1, 1]) ring(0.1, 0.022, '#ffcc48', k * 0.21, 0.5, 0, tr); bx(2.2, 0.74, 0.7, '#4a2440', 0, 0.37, -4.1); const sl = slate(0.5, 1.02, -4.1, -0.2); const p = confetti(20, ['#ffd060', '#ffffff', '#ff90b0']); lamp('#ffe0e8', 5, 6, 0, 2.2, -2.8); return { tr, sl, p }; });
const F1 = set(() => { bx(15, 18, 0.2, gl('#ffc8dc'), -7.5, 5, -24); bx(15, 18, 0.2, gl('#1c1430'), 7.5, 5, -24); bx(40, 0.05, 50, '#a8dcb0', -20, 0.02, -20); bx(40, 0.05, 50, '#241a38', 20, 0.02, -20); for (const [x, z, c] of [[-0.35, -5, '#ff90b0'], [-0.9, -4.6, '#fff0a0'], [-1.2, -5.4, '#ffffff'], [-0.6, -5.8, '#ffb0d0']]) { cyl(0.02, 0.02, 0.45, '#50a868', x, 0.22, z, G, 8); for (let k = 0; k < 5; k++) sph(0.07, c, x + Math.cos(k * 1.257) * 0.09, 0.48 + Math.sin(k * 1.257) * 0.09, z); sph(0.06, '#ffd040', x, 0.48, z + 0.05); } for (const [x, y, z] of [[-1.7, 2.1, -9], [-0.8, 2.7, -10]]) { const q = grp(x, y, z); for (let k = 0; k < 4; k++) sph(0.32, gl('#ffffff'), k * 0.28 - 0.4, (k % 2) * 0.12, 0, q); } for (const [x, h] of [[1.0, 2.0], [1.9, 2.8], [2.6, 2.2]]) { const g = grp(x, 0, -8.5); cone(0.45, h, '#0c0816', 0, h / 2, 0, 5, g); } const bt = [0, 1, 2].map(i => bx(0.04, 0.8, 0.02, gl('#c0a0ff'), 0.9 + i * 0.5, 2.0, -8.0)); const l = pp({ ...GIRL }, 0, -4.0, 0, 0.1); bx(0.3, 0.09, 0.03, '#48648c', 0, 1.42, 0.15, 0, l); const hf = bx(0.42, 1.98, 0.5, gl('#140c24', 0.72), 0.212, 0.98, -3.97); const r = rain(30, '#a890e0'); return { l, bt, r, hf }; });
const F2 = set(() => { bx(30, 18, 0.2, gl('#d8588c'), 0, 5, -24); bx(80, 0.05, 50, '#c04c7c', 0, 0.02, -20); const st = starG(0.5, '#ffd850', 0, 1.25, -4.4, G, 0.18); const rb = [-1, 1].map(s => { const q = bx(1.05, 0.2, 0.04, '#ffffff', s * 0.72, 1.0, -4.55); q.rotation.z = -s * 0.1; return q; }); const s = [[-0.95, 1.55], [0.95, 1.55], [-0.75, 0.7], [0.75, 0.7]].map(([x, y]) => starG(0.12, gl('#fff4c0'), x, y, -4.3, G, 0.03)); const p = dots(20, ['#ffffff', '#fff0a0'], 0.03); lamp('#ffffff', 5, 6, 0, 2.0, -2.8); return { st, s, p }; });
const TT = mark('○○○○○○○☆○○○', PAPER, { w: 960, h: 140, size: 76, color: INK, sx: 1.98 });
const VIEWS = [
  (c, d) => { open(A1, -4); air('#6c5c98', 1.05, 0.9); A1.k.position.y = 1.35 + Math.sin(c * 2.2) * 0.08; A1.k.rotation.y = -0.35 + Math.sin(c * 1.4) * 0.2; A1.hl.forEach((q, i) => { const u = (c * 0.6 + i * 0.5) % 1; q.position.y = A1.k.position.y; q.scale.setScalar(0.9 + u * 0.8); q.material.opacity = 0.9 * (1 - u); }); nod(A1.gi, -0.02, 0.15); arms(A1.gi, -0.4 - Math.sin(c * 1.6) * 0.15, -0.8 - Math.sin(c * 1.6) * 0.15); rise(A1.p, c + 1, 0.45, 0.6, -4.2, 1.8, 1.5, 1.2); P0(c, d, 0, 1.35, -4); at(QA, -0.55, 2.1, -3.9, c < 0.01 ? 0 : (c - 2.1) / 0.2); },
  (c, d) => { open(A2, -4); air('#2c2460', 1.2, 0.95); A2.st.rotation.y = Math.sin(c * 1.3) * 0.5; A2.st.scale.setScalar(1 + Math.sin(c * 3) * 0.05); arms(A2.gi, -0.3, -1.9 + Math.sin(c * 2) * 0.1); nod(A2.gi, -0.1, 0); A2.k.position.y = 1.1 + Math.sin(c * 2.4) * 0.07; A2.k.rotation.y = -0.4; rise(A2.p, c, 0, 0.8, -4.9, 2.2, 1.6, 1.3); P0(c, d, 0, 1.4, -4); at(N1, 0, 2.12, -3.8, (c - 0.8) / 0.25); },
  (c, d) => { open(B1, -4); air('#f0d0a8', 1.0, 1.0); [B1.pa, B1.ma, B1.gi].forEach((p, i) => { nod(p, 0.12 + Math.sin(c * 2 + i) * 0.06, Math.sin(c * 1.3 + i * 2) * 0.3); arms(p, -0.75 + Math.sin(c * 3 + i) * 0.1, -0.75 - Math.sin(c * 3 + i) * 0.1); }); B1.cu.forEach((l, j) => l.forEach((m, i) => { const u = (c * 0.5 + i * 0.5) % 1; m.position.set((j ? 0.38 : -0.4) + Math.sin(c * 2 + i) * 0.02, 1.02 + u * 0.3, -3.85); m.scale.setScalar(Math.sin(u * Math.PI) + 0.001); })); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(B2, -4); air('#a8c0a0', 1.0, 1.0); B2.hl.forEach((q, i) => { const u = (c * 0.5 + i * 0.5) % 1; q.scale.setScalar(0.9 + u); q.material.opacity = 0.9 * (1 - u); }); B2.d.forEach((p, i) => nod(p, 0, Math.sin(c * 1.5 + i * 2) * 0.3)); P0(c, d, 0, 1.4, -4.4); at(QB, 0, 2.2, -4.6, (c - 0.7) / 0.25); },
  (c, d) => { open(C1, -4); air('#f09868', 1.05, 1.0); C1.w.forEach((q, i) => { const u = (c * 0.6 + i / 3) % 1; q.scale.setScalar(0.5 + u * 2.4); q.material.opacity = 0.9 * (1 - u); }); arms(C1.a, -0.3, -0.5); nod(C1.a, 0, 0.1 + Math.sin(c * 1.6) * 0.12); nod(C1.b, 0, 0.1 + Math.sin(c * 1.3 + 1) * 0.12); P0(c, d, 0, 1.4, -4); at(HP, 0.52, 2.12, -4.0, (c - 0.7) / 0.25); },
  (c, d) => { open(C2, -4); air('#48205c', 1.2, 1.0); C2.sw.forEach((g, i) => { g.rotation.z = c * (i % 2 ? 0.9 : -0.9); }); C2.cb.forEach((m, i) => { const a = c * 0.6 + i * 1.257; m.position.set(Math.cos(a) * 1.15, 1.7 + Math.sin(a * 1.4) * 0.35, -5.2 + Math.sin(a) * 0.6); m.rotation.set(c + i, c * 1.2 + i, 0); }); nod(C2.a, -0.1, Math.sin(c * 1.5) * 0.5); nod(C2.b, -0.1, -Math.sin(c * 1.3) * 0.5); pan(c, d, [0.4, 1.9, 1.0], [-0.1, 1.85, 0.4], [0, 1.35, -4]); },
  (c, d) => { open(D1, -4); air('#301c40', 1.2, 0.95); D1.m.scale.set(1 + Math.sin(c * 1.6) * 0.03, 1 + Math.sin(c * 1.6 + 1) * 0.04, 1); D1.ey.forEach(e => { e.scale.y = Math.sin(c * 1.9) > 0.97 ? 0.15 : 0.75; }); arms(D1.gi, -0.4, -1.5 + Math.sin(c * 2.4) * 0.1); D1.wd.position.y = 1.28 + Math.sin(c * 2.4) * 0.03; D1.st.rotation.z = c * 1.4; D1.L.intensity = 5 + Math.sin(c * 6) * 1.5; rise(D1.p, c, 0.42, 1.2, -4.1, 0.9, 0.8, 1.2); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(D2, -4); air('#40507c', 1.15, 1.05); const a = Math.sin(c * 1.5) * 0.2; D2.bar.rotation.z = a; D2.pan2[0].position.set(-0.9 * Math.cos(a), 2.0 - 0.9 * Math.sin(a), 0.06); D2.pan2[1].position.set(0.9 * Math.cos(a), 2.0 + 0.9 * Math.sin(a), 0.06); nod(D2.gi, -0.1, Math.sin(c * 1.5) * 0.6); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(E1, -4); air('#4a4478', 1.05, 0.9); E1.st.rotation.z = Math.sin(c * 2) * 0.3; E1.s2.forEach((m, i) => { m.scale.setScalar(0.9 + Math.sin(c * 4 + i * 2) * 0.25); }); E1.cl.forEach((g, i) => { g.position.x = (i ? 0.45 : -0.5) + Math.sin(c * 0.8 + i) * 0.08; }); P0(c, d, 0, 1.35, -4); at(Y, -0.42, 2.14, -3.8, (c - 0.6) / 0.3); at(Y2, 0.55, 2.14, -3.8, (c - 1.3) / 0.3); },
  (c, d) => { open(E2, -4); air('#5c2c50', 1.15, 1.05); E2.sl.userData.clap(c); E2.tr.rotation.y = Math.sin(c * 1.5) * 0.4; fall(E2.p, c, 0, 0.6, 2.5, -4.7, 3, 0.2); P0(c, d, 0, 1.4, -4); at(Y6, 0, 2.18, -3.8, (c - 1.8) / 0.3); },
  (c, d) => { open(F1, -4); air('#8a6c88', 1.05, 1.0); nod(F1.l, 0.03, Math.sin(c * 1.2) * 0.12); arms(F1.l, -0.2); F1.bt.forEach((m, i) => { m.visible = Math.sin(c * 5 + i * 2) > 0.6; m.rotation.z = 0.4 - i * 0.3; }); F1.r.forEach((m, i) => { const u = (c * 1.5 + i * 0.618) % 1; m.position.set(0.55 + ((i * 0.7548776) % 1) * 1.8, 3.6 - u * 3.6, -4.8 - (i % 4) * 0.7); }); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(F2, -4); air('#d8588c', 1.05, 1.0); F2.st.rotation.y = Math.sin(c * 1.6) * 0.5; F2.st.scale.setScalar(easeB((c - 0.1) / 0.35)); F2.s.forEach((m, i) => { m.scale.setScalar(0.85 + Math.sin(c * 5 + i * 1.6) * 0.3); }); rise(F2.p, c, 0, 0.5, -4.7, 2.6, 1.5, 1.3); P0(c, d, 0, 1.4, -4); pin(TT, 0.65, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['不思議な、生き物', '願いを、ひとつだけ', '平和な、毎日', 'なぞの、転校生', '助けを呼ぶ、声', 'あやしい、世界', '願いの、かわりに', '願うか、願わないか', '2011年の日本のアニメ', '大賞と、新作映画', 'かわいい絵、なのに…', '真ん中に、星のマーク'];
const SUBS = [
  [1.0, 4.6, 'ある日、女の子の前に<br>不思議な、生き物があらわれた。'],
  [4.6, 9.0, 'どんな願いでも、ひとつだけ<br>かなえてあげる、と言う。'],
  [9.2, 13.2, '女の子は、中学2年生。<br>家族と過ごす、平和な毎日。'],
  [13.2, 17.0, 'そんなある日、クラスに<br>なぞめいた、転校生が来る。'],
  [17.2, 21.0, '放課後、親友と出かけた先で<br>助けを呼ぶ声が、聞こえた。'],
  [21.0, 25.0, 'そこに、広がっていたのは<br>見たこともない、あやしい世界。'],
  [25.2, 29.0, '願いをかなえた、少女には<br>敵と戦う、使命が待っている。'],
  [29.0, 33.0, '願うのか、願わないのか。<br>女の子は、なやみつづける。'],
  [33.2, 37.4, '2011年の、日本のアニメ。<br>全12話の、オリジナル作品。'],
  [37.4, 41.8, 'メディア芸術祭で、大賞を受賞。<br>2026年に、新作映画も公開。'],
  [42.2, 45.6, 'かわいい絵なのに、物語は過酷。<br>先の読めない展開が、話題に。'],
  [45.6, 49.0, 'タイトルは、魔法少女と名前。<br>真ん中に、星のマークが入る。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>魔法少女まどか☆マギカ。'],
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
    id: 'q312', v2: true, answer: '魔法少女まどか☆マギカ',
    title: 'この作品のタイトルは？', titleHtml: 'この作品の<br>タイトルは？',
    mood: 'mystery', seed: 31210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある日、女の子の前に不思議な、生き物があらわれた。': 'あるひ、おんなのこのまえに、ふしぎな、いきものがあらわれた。', 'どんな願いでも、ひとつだけかなえてあげる、と言う。': 'どんなねがいでも、ひとつだけ、かなえてあげる、という。', '女の子は、中学2年生。家族と過ごす、平和な毎日。': 'おんなのこは、ちゅうがくにねんせい。かぞくとすごす、へいわなまいにち。', 'そんなある日、クラスになぞめいた、転校生が来る。': 'そんなあるひ、クラスに、なぞめいた、てんこうせいがくる。', '放課後、親友と出かけた先で助けを呼ぶ声が、聞こえた。': 'ほうかご、しんゆうとでかけたさきで、たすけをよぶこえが、きこえた。', 'そこに、広がっていたのは見たこともない、あやしい世界。': 'そこに、ひろがっていたのは、みたこともない、あやしいせかい。', '願いをかなえた、少女には敵と戦う、使命が待っている。': 'ねがいをかなえた、しょうじょには、てきとたたかう、しめいがまっている。', '願うのか、願わないのか。女の子は、なやみつづける。': 'ねがうのか、ねがわないのか。おんなのこは、なやみつづける。', '2011年の、日本のアニメ。全12話の、オリジナル作品。': 'にせんじゅういちねんの、にほんのアニメ。ぜんじゅうにわの、オリジナルさくひん。', 'メディア芸術祭で、大賞を受賞。2026年に、新作映画も公開。': 'メディアげいじゅつさいで、たいしょうをじゅしょう。にせんにじゅうろくねんに、しんさくえいがもこうかい。', 'かわいい絵なのに、物語は過酷。先の読めない展開が、話題に。': 'かわいいえなのに、ものがたりはかこく。さきのよめないてんかいが、わだいに。', 'タイトルは、魔法少女と名前。真ん中に、星のマークが入る。': 'タイトルは、まほうしょうじょとなまえ。まんなかに、ほしのマークがはいる。', 'この作品、わかった？': 'このさくひん、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、魔法少女まどか☆マギカ。': 'こたえは、まほうしょうじょ、まどかマギカ。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この作品の': 'このさくひんの' },
    caption: 'この作品のタイトル、わかる？\nある日、女の子の前に不思議な生き物があらわれた。どんな願いでも、ひとつだけかなえてあげる、と言う。女の子は、家族と平和に暮らす中学2年生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', 'FOD', '日本のアニメ', 'アニメ好き'],
  },
});
applyQuizCards({ answer: '魔法少女<br>まどか☆マギカ', info: 'U-NEXT・FOD｜日本のアニメ・全12話', answerSize: 120 });
