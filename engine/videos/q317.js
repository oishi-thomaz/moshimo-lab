import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #317 キセキ（曲・GReeeeN・2008年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/30）：
//   ・日本レコード協会のストリーミング認定 トリプル・プラチナ（3億回以上。2026年10月度。riaj.or.jp/data/st/search/ の認定データ「キセキ」、トラック・GReeeeN・配信開始 2017-01-24）
//   ・ja.wikipedia.org キセキ (GReeeeNの曲)：7枚目のシングル。2008年5月28日発売。高校野球を題材にしたTBS系ドラマの主題歌。オリコンの年間カラオケランキングで2008年・2009年の2年連続1位
//   ・ja.wikipedia.org GRe4N BOYZ：顔を公開していない男性ボーカルグループ（2024年に GRe4N BOYZ に改名）
//   ・歌詞との重なり（tools/lyric-check.py、j-lyric.net/artist/a04cb21/l00d4d3.html）：文法の切れ端だけ
// 物語：曲が描く状況（大切な人と出会えたことへの感謝と、これからも一緒にいたい気持ち）を、駅のホーム・雨の日の傘・アルバム・ギターの場面で自分の言葉で作り直したもの（場面の細部は創作）。歌詞の言葉・言い回しは使わない
//   音源・ジャケット・MV の映像や設定・歌手の見た目・ドラマの絵は使わない。人と街は汎用の3D
// 構成：1 見おくった電車・となりの恋人 → 2 得意なことのない青年・たったひとつの自信 → 3 傘と川ぞい・三冊目のアルバム → 4 照れて言えない・曲にする → 5 2008年・ドラマの主題歌・3億回・顔を出さないグループ → 6 決め手：カタカナ3文字・同じ読みの二つの漢字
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
const HE = MAN('#4a88c0', { hair: '#3a2820', pants: '#4a4c58' }), SHE = LADY('#f0b860', { hair: '#5a3626', pants: '#c8685c' });
const train = (z) => { const g = grp(0, 0, z); bx(7.2, 1.5, 0.9, '#e8ecf0', 0, 1.35, 0, 0, g); bx(7.2, 0.2, 0.92, '#38a868', 0, 0.95, 0, 0, g); bx(7.2, 0.3, 0.8, '#4a4e5a', 0, 0.45, 0, 0, g); for (let i = 0; i < 7; i++) bx(0.7, 0.55, 0.02, gl(i % 3 === 1 ? '#ffe8a8' : '#ffd890'), -3 + i, 1.55, 0.46, 0, g); return g; };
const brella = (c, par, x, y, z) => { const g = grp(x, y, z, 0, par); const q = add(new THREE.Mesh(new THREE.ConeGeometry(0.98, 0.36, 8), M(c)), 0, 0.88, 0, 0, g); q.castShadow = true; cyl(0.02, 0.02, 1.0, '#e8e8ee', 0, 0.36, 0, g, 8); return g; };
const guitar = (par, x, y, z) => { const g = grp(x, y, z, 0, par); const a = cyl(0.21, 0.21, 0.1, '#c88040', -0.22, 0, 0, g, 24); a.rotation.x = Math.PI / 2; const b = cyl(0.16, 0.16, 0.1, '#c88040', 0.04, 0, 0, g, 24); b.rotation.x = Math.PI / 2; disc(0.07, gl('#3a2418'), -0.08, 0, 0.056, g); bx(0.75, 0.06, 0.05, '#5a3824', 0.5, 0, 0.04, 0, g); bx(0.16, 0.1, 0.05, '#3a2418', 0.92, 0, 0.04, 0, g); bx(1.05, 0.006, 0.01, gl('#f8f0e0'), 0.3, 0.012, 0.075, 0, g); bx(1.05, 0.006, 0.01, gl('#f8f0e0'), 0.3, -0.012, 0.075, 0, g); g.rotation.z = 0.3; return g; };
const A1 = set(() => { bx(30, 18, 0.2, gl('#f8b880'), 0, 5, -24); bx(80, 0.05, 50, '#6a6068', 0, 0.0, -20); city(-15, [2.0, 3.0, 2.4, 3.4, 2.2, 2.8, 2.0], ['#c88878', '#b87870', '#d09880'], '#fff0c0', 1.0); const t = train(-7.4); bx(12, 0.36, 4.2, '#c8bcb0', 0, 0.12, -4.2); bx(12, 0.02, 0.22, '#ffd040', 0, 0.31, -6.0); const bn = grp(0, 0.3, -4.7); bx(1.7, 0.1, 0.5, '#4a90a8', 0, 0.44, 0, 0, bn); bx(1.7, 0.5, 0.08, '#4a90a8', 0, 0.75, -0.24, 0, bn); for (const s of [-1, 1]) bx(0.08, 0.42, 0.42, '#5a5e68', s * 0.7, 0.21, 0, 0, bn); const a = sit(pp(HE, -0.46, -4.5, 0.12, 0.13), 0), b = sit(pp(SHE, 0.46, -4.5, -0.12, 0.13), 0); const h = heart(0.1, '#f06078', 0, 1.9, -4.4); lamp('#ffe8d0', 5, 6, 0, 2.2, -2.8); return { t, a, b, h }; });
const A2 = set(() => { sky('#f09068', '#8a7060'); disc(1.7, gl('#ffe0a0'), 0, 1.9, -20); for (const [x, h] of [[-3.4, 1.3], [-2, 0.9], [2, 1.0], [3.4, 1.5]]) bx(1.3, h, 1, '#a86058', x, h / 2, -14); for (const s of [-1, 1]) { cyl(0.05, 0.06, 2.9, '#5a4a50', s * 1.45, 1.45, -7.5); bx(0.7, 0.06, 0.06, '#5a4a50', s * 1.45, 2.6, -7.5); } const a = pp(HE, -0.36, -4.2, 0.3, 0.13), b = pp(SHE, 0.36, -4.2, -0.3, 0.13); const p = dots(16, ['#fff0c0', '#ffd0a0'], 0.03); lamp('#ffe8d0', 5, 6, 0, 2.2, -2.8); return { a, b, p }; });
const TG = ['勉強', 'スポーツ', '歌'].map(x => T(x, '#ffffff', '#4a5a78', 0.5));
const B1 = set(() => { back('#88b8c8', '#a8c8c0'); const cs = [-0.88, 0.88].map((x) => { const g = grp(x, 0, -5.2); bx(0.62, 1.1, 0.5, '#d8b890', 0, 0.55, 0, 0, g); return g; }); for (let i = 0; i < 3; i++) bx(0.36, 0.08, 0.28, ['#e07060', '#60a0d0', '#e8b848'][i], -0.88, 1.14 + i * 0.09, -5.2, i * 0.2); sph(0.2, '#f08848', 0.88, 1.3, -5.2); bx(0.42, 0.02, 0.02, '#5a3020', 0.88, 1.3, -5.0); const p = pp(HE, 0, -4.1, 0, 0.09); lamp('#fff0e0', 4, 6, 0, 2.2, -2.8); return { p }; });
const B2 = set(() => { back('#e88088', '#d8747c'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const q = bx(0.24, 1.4, 0.01, gl('#f09098'), Math.sin(a) * 1.3, 1.5 + Math.cos(a) * 1.3, -6.7); q.rotation.z = -a; } const p = pp(HE, 0, -4.3, 0, 0.14); const h = heart(0.4, '#ffffff', 0, 0, 0); lamp('#fff0e8', 4, 6, 0, 2.2, -2.8); return { p, h }; });
const C1 = set(() => { bx(15, 18, 0.2, gl('#7088a8'), -7.5, 5, -24); bx(15, 18, 0.2, gl('#80c8e8'), 7.5, 5, -24); bx(40, 0.05, 50, '#586c88', -20, 0.02, -20); bx(40, 0.05, 50, '#78b068', 20, 0.02, -20); disc(0.9, gl('#fff0a0'), 3.0, 4.2, -20); bx(3.0, 0.02, 12, gl('#a8e0f4'), 3.4, 0.06, -14); const L = grp(-0.66, 0, -4.4), R = grp(0.68, 0, -4.2); L.scale.setScalar(0.72); R.scale.setScalar(0.72); const mk = (o, x, ry, par) => { const p = pp(o, x, 0, ry, 0.13); par.add(p); p.position.set(x, 0, 0); return p; }; const a = mk(HE, -0.32, 0.2, L), b = mk(SHE, 0.34, -0.2, L); const u = brella('#f0c040', L, 0, 1.62, 0.12); const c = mk(HE, -0.34, 0.3, R), d = mk(SHE, 0.4, -0.3, R); const r = Array.from({ length: 34 }, () => bx(0.012, 0.22, 0.012, gl('#d8ecff', 0.7), 0, 0, 0)); const st = [0, 1, 2].map(i => cyl(0.05, 0.05, 0.03, '#e8e0d0', 0, 0, 0, G, 12)); lamp('#fff0e0', 4, 6, 0, 2.2, -2.8); return { a, b, u, c, d, r, st }; });
const C2 = set(() => { back('#d8a878', '#b88860'); bx(2.3, 0.72, 0.9, '#8a5a3c', 0, 0.36, -4.4); const bk = [0, 1].map(i => bx(0.85, 0.12, 0.6, ['#d06058', '#5890b0'][i], -0.6, 0.79 + i * 0.13, -4.4, 0.1 - i * 0.2)); const o = grp(0.32, 0.8, -4.1); o.rotation.x = 0.55; for (const s of [-1, 1]) { bx(0.62, 0.04, 0.7, '#50a078', s * 0.32, -0.02, 0, 0, o); bx(0.57, 0.04, 0.64, '#fffaf0', s * 0.31, 0.01, 0, 0, o); } const ph = Array.from({ length: 6 }, (_, i) => { const g = grp(0, 0, 0); bx(0.42, 0.48, 0.02, '#ffffff', 0, 0, 0, 0, g); bx(0.35, 0.33, 0.01, gl(['#f8b070', '#80c0e0', '#90c870', '#f09098', '#a898d8', '#f0d068'][i]), 0, 0.04, 0.015, 0, g); for (const s of [-1, 1]) { disc(0.05, gl(s < 0 ? '#3a2820' : '#5a3626'), s * 0.07, 0.06, 0.025, g); bx(0.1, 0.1, 0.005, gl(s < 0 ? '#4a88c0' : '#f0b860'), s * 0.07, -0.05, 0.025, 0, g); } return g; }); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { ph }; });
const BB = T('……', '#ffffff', INK, 0.6);
const D1 = set(() => { back('#5a7898', '#6a88a0'); for (let i = 0; i < 6; i++) bx(0.6, 0.02, 0.02, '#7898b4', -2.4 + i * 0.95, 0.9 + (i % 3) * 0.6, -6.88); const a = pp(HE, -0.5, -4.2, 0.55, 0.06), b = pp(SHE, 0.5, -4.2, -0.55, 0.13); const ck = [-1, 1].map(s => bx(0.09, 0.05, 0.01, gl('#ff8080'), s * 0.13, 0.17, 0.196, 0, a.userData.head)); const n = [0, 1, 2].map(() => heart(0.07, '#ffb0b8', 0, 0, 0)); lamp('#fff0e0', 4, 6, 0, 2.2, -2.8); return { a, b, ck, n }; });
const D2 = set(() => { room(5.6, 8, '#48406c', '#5c4a58', -6.2); const wn = grp(0.8, 1.9, -6.05); bx(1.0, 1.0, 0.04, gl('#28386c'), 0, 0, 0, 0, wn); disc(0.17, gl('#fff0b0'), 0.18, 0.2, 0.03, wn); for (const s of [-1, 1]) bx(0.07, 1.1, 0.08, '#d8c8b0', s * 0.5, 0, 0.02, 0, wn); bx(1.1, 0.07, 0.08, '#d8c8b0', 0, -0.5, 0.02, 0, wn); bx(1.5, 0.42, 0.8, '#7a5a90', -0.1, 0.21, -4.7); const p = sit(pp(HE, -0.1, -4.4, 0.1, 0.12), -0.28); const g = guitar(G, -0.02, 0.92, -4.05); const n = ['#ffe080', '#ffffff', '#ffb0c0', '#a0e8ff'].map(c => note(c, 0, 0, 0)); const pa = [0, 1, 2].map(i => paper(0.85 - i * 0.12, 0.35 + i * 0.03, -4.0 + i * 0.1, 0.34, 0.44, 5)); lamp('#ffe0b0', 5, 6, -0.2, 2.2, -2.9); return { p, gt: g, n }; });
const Y = T('2008', GOLD, INK, 0.95, 110);
const E1 = set(() => { sky('#70b8e8', '#b88a58'); bx(20, 0.6, 0.3, '#3c7858', 0, 0.3, -12); add(new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), M('#c89a64')), 0, 0.05, -5.4).rotation.x = -Math.PI / 2; const ds = grp(0.05, 0.2, -4.0); ds.rotation.x = 0; const bl = grp(-0.42, 1.25, -4.0); sph(0.33, '#fffaf4', 0, 0, 0, bl); for (const s of [-1, 1]) { const q = add(new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.013, 8, 30, 2.4), M('#d83838')), s * 0.27, 0, 0.2, 0, bl); q.rotation.z = s > 0 ? Math.PI - 1.2 : -1.2; } const bt = grp(0.5, 1.2, -4.1); const q = cyl(0.1, 0.045, 1.25, '#d8a060', 0, 0, 0, bt, 18); cyl(0.065, 0.065, 0.05, '#d8a060', 0, -0.64, 0, bt, 18); cyl(0.05, 0.05, 0.3, '#3a3a44', 0, -0.46, 0, bt, 18); const n = [note('#ffffff', 0, 0, 0), note('#fff0a0', 0, 0, 0)]; lamp('#fff0d8', 4, 6, 0, 2.2, -2.8); return { bl, bt, n }; });
const N3 = T('3億回', '#ffffff', '#1c7a40', 0.85, 100);
const E2 = set(() => { back('#1c3c34', '#24483e'); const b = makeBars(9, '#48d080', 0.2, 0.08); b.position.set(0, 0.75, -5.2); G.add(b); const d = makeDisc(SONG_GREEN); d.scale.setScalar(0.26); d.position.set(0.95, 1.75, -4.4); G.add(d); const p = [-0.93, -0.31, 0.31, 0.93].map(x => { const q = shade(who({ skin: '#b0dccc', hair: '#b0dccc', shirt: '#b0dccc', pants: '#88b4a8' }, x, -4.4, -x * 0.2)); q.scale.setScalar(0.66); bx(0.2, 0.14, 0.2, '#b0dccc', 0, 1.5, 0, 0, q); return q; }); const sp = cone(1.6, 3.4, gl('#a0ffc8', 0.12), 0, 1.8, -5.0, 24); return { b, d, p }; });
const Kt = [0, 1, 2].map(() => T('○', PAPER, INK, 0.95, 150)), KQ = [T('漢字？', '#e24050', '#ffffff', 0.6), T('漢字？', '#3870b8', '#ffffff', 0.6)];
const F1 = set(() => { back('#7050a0', '#8060b0'); bx(2.4, 0.5, 0.7, '#f0e0d0', 0, 0.62, -4.4); const p = pp(HE, 0, -5.6, 0, 0.1); const d = dots(14, ['#fff0a0', '#ffffff'], 0.028); lamp('#fff0d8', 5, 6, 0, 2.2, -2.8); return { p, d }; });
const F2 = set(() => { bx(15, 18, 0.2, gl('#384888'), -7.5, 5, -24); bx(15, 18, 0.2, gl('#e0a068'), 7.5, 5, -24); bx(40, 0.05, 50, '#4858a0', -20, 0.02, -20); bx(40, 0.05, 50, '#e8c890', 20, 0.02, -20); const s = star('#ffe860', -0.68, 1.6, -4.3, G, 0.36); const rs = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; const q = bx(0.035, 0.2, 0.01, gl('#fff8c0'), -0.68 + Math.sin(a) * 0.52, 1.6 + Math.cos(a) * 0.52, -4.3); q.rotation.z = -a; return q; }); const ft = Array.from({ length: 9 }, (_, i) => { const g = grp(0.62 + (i % 2 ? 0.14 : -0.14) + Math.sin(i * 0.5) * 0.1, 0.06, -3.9 - i * 0.62); const a = cyl(0.1, 0.1, 0.02, '#9a6a40', 0, 0, -0.08, g, 16); a.scale.z = 1.4; cyl(0.075, 0.075, 0.02, '#9a6a40', 0, 0, 0.14, g, 16); return g; }); const a = who(HE, 0.42, -8.6, Math.PI), b = who(SHE, 0.98, -8.6, Math.PI); lamp('#fff0d8', 4, 6, 0, 2.2, -2.8); return { s, rs, ft, a, b }; });
const W2 = [T('まさか！', '#ffe060', INK, 0.6), T('通った跡', '#ffffff', '#8a5a30', 0.6)];
const VIEWS = [
  V(A1, '#f8b880', 1.05, 1.0, (c) => { const u = Math.max(0, c - 0.6); A1.t.position.x = u * u * 0.55; const k = Math.sin(c * 1.6); nod(A1.a, 0.03, 0.35 + k * 0.08); nod(A1.b, 0.03 + Math.sin(c * 3) * 0.04, -0.35); arms(A1.a, -0.5, -0.7 - Math.max(0, Math.sin(c * 2.6)) * 0.4); arms(A1.b, -0.6); A1.h.position.y = 2.32 + Math.sin(c * 2.4) * 0.04; A1.h.scale.setScalar(0.1 + Math.sin(c * 5) * 0.012); }),
  V(A2, '#f09068', 1.05, 1.0, (c) => { [A2.a, A2.b].forEach((p, i) => { poseWalk(p, c * 4 + i * 0.4, 0.5); }); A2.a.userData.arms[1].rotation.x = -0.35; A2.b.userData.arms[0].rotation.x = -0.35; nod(A2.a, 0, 0.25); nod(A2.b, 0, -0.25); rise(A2.p, c, 0, 0.7, -4.8, 2.6, 1.6, 1.2); }),
  V(B1, '#88b8c8', 1.0, 1.0, (c) => { nod(B1.p, 0.1, Math.sin(c * 1.3) * 0.2); const k = ease(clamp((c - 0.8) / 0.6)); arms(B1.p, -k * 0.9); B1.p.userData.arms[0].rotation.z = -k * 0.6; B1.p.userData.arms[1].rotation.z = k * 0.6; return () => TG.forEach((s, i) => at(s, [-0.85, 0, 0.85][i], [2.0, 2.3, 2.0][i], -4.0, (c - 0.5 - i * 0.35) / 0.25)); }),
  V(B2, '#e88088', 1.05, 1.0, (c) => { arms(B2.p, -1.75, -1.75); B2.p.userData.arms[0].rotation.z = 0.25; B2.p.userData.arms[1].rotation.z = -0.25; const s = 0.36 + Math.abs(Math.sin(c * 2.6)) * 0.05; B2.h.scale.setScalar(s); B2.h.position.set(0, 1.12, -3.75); nod(B2.p, 0, Math.sin(c * 1.2) * 0.1); }),
  V(C1, '#80a0b8', 1.05, 1.0, (c) => { [C1.a, C1.b].forEach((p, i) => poseWalk(p, c * 4 + i * 0.6, 0.4)); C1.a.userData.arms[1].rotation.x = -1.4; nod(C1.a, 0, 0.2); nod(C1.b, 0, -0.2); C1.r.forEach((m, i) => { const u = (c * 1.6 + i * 0.618) % 1; m.position.set(-1.6 + ((i * 0.7548776) % 1) * 1.55, 3.4 - u * 3.3, -4.9 - (i % 4) * 0.5); }); arms(C1.c, -0.2, -1.6 - Math.sin(c * 4) * 0.8); arms(C1.d, -0.4, -0.4); nod(C1.d, 0.05, -0.1); C1.d.position.y = Math.abs(Math.sin(c * 4)) * 0.08; C1.st.forEach((m, i) => { const u = (c * 0.7 + i / 3) % 1; m.position.set(0.75 + u * 0.6, 0.12 + Math.abs(Math.sin(u * 9)) * 0.22 * (1 - u), -4.8 - u * 3); }); }),
  V(C2, '#d8a878', 1.05, 1.0, (c) => { C2.ph.forEach((g, i) => { const k = ease(clamp((c - 0.2 - i * 0.3) / 0.6)); const tx = [-0.85, 0, 0.85, -0.85, 0, 0.85][i], ty = i < 3 ? 2.12 : 1.5; g.position.set(lerp(0.32, tx, k), lerp(0.85, ty, k) + Math.sin(c * 2 + i) * 0.02, -4.5); g.rotation.z = Math.sin(i * 2.1) * 0.14 * k; g.scale.setScalar(0.001 + k); }); }),
  V(D1, '#5a7898', 1.05, 1.0, (c) => { const k = ease(clamp((c - 1.0) / 0.5)); nod(D1.a, 0.1 + k * 0.2, 0.2 - k * 0.75); D1.ck.forEach(m => { m.visible = k > 0.3; }); arms(D1.a, -0.2, -0.3 - k * 2.2); D1.a.userData.arms[1].rotation.z = -k * 0.25; nod(D1.b, 0, -0.1 + Math.sin(c * 1.8) * 0.06); arms(D1.b, -0.3); rise(D1.n, c, -0.1, 1.5, -4.5, 0.8, 0.6, 1); return () => at(BB, -0.55, 2.22, -4.0, (c - 0.9) / 0.25); }),
  V(D2, '#48406c', 1.1, 0.95, (c) => { arms(D2.p, -0.75 + Math.sin(c * 8) * 0.12, -1.15); D2.p.userData.arms[1].rotation.z = 0.35; nod(D2.p, 0.2, 0.1 + Math.sin(c * 2) * 0.1); D2.gt.rotation.z = 0.3 + Math.sin(c * 2) * 0.03; D2.n.forEach((n, i) => { const u = (c * 0.32 + i / 4) % 1; n.position.set(-0.8 + (i % 2) * 1.5 + Math.sin(c * 2 + i) * 0.08, 1.3 + u * 0.95, -4.3); n.scale.setScalar(0.9 * Math.sin(u * Math.PI) + 0.001); }); }),
  V(E1, '#70b8e8', 1.05, 1.05, (c) => { E1.bl.rotation.y = c * 1.1; E1.bl.position.y = 1.25 + Math.abs(Math.sin(c * 2.4)) * 0.16; E1.bt.rotation.z = -0.35 + Math.sin(c * 1.6) * 0.18; E1.n.forEach((n, i) => { const u = (c * 0.3 + i / 2) % 1; n.position.set(-0.95 + i * 1.9, 1.5 + u * 0.6, -4.6); n.scale.setScalar(0.8 * Math.sin(u * Math.PI) + 0.001); }); return () => at(Y, 0, 2.2, -4.0, (c - 0.5) / 0.3); }),
  V(E2, '#1c3c34', 1.25, 1.1, (c) => { E2.b.userData.update(c); E2.d.rotation.y = Math.sin(c * 1.5) * 0.7; E2.p.forEach((p, i) => { p.position.y = Math.abs(Math.sin(c * 3.4 + i * 0.5)) * 0.05; arms(p, i % 2 ? -0.2 : -2.0, i % 2 ? -2.0 : -0.2); }); return () => at(N3, -0.15, 2.1, -4.0, (c - 0.5) / 0.3); }),
  V(F1, '#7050a0', 1.1, 1.05, (c) => { nod(F1.p, 0.05, Math.sin(c * 1.5) * 0.35); arms(F1.p, -0.2, -2.3); rise(F1.d, c, 0, 0.8, -4.8, 2.6, 1.5, 1.1); return () => { Kt.forEach((s, i) => at(s, -0.68 + i * 0.68, 1.12, -3.95, (c - 0.3 - i * 0.2) / 0.25)); KQ.forEach((s, i) => at(s, i ? 0.72 : -0.72, 2.05, -4.0, (c - 1.6 - i * 0.4) / 0.25)); }; }),
  V(F2, '#8a7878', 1.1, 1.05, (c) => { F2.s.rotation.z = Math.sin(c * 2) * 0.2; F2.s.scale.setScalar(1 + Math.sin(c * 4) * 0.08); F2.rs.forEach((q, i) => { q.scale.y = 0.7 + Math.abs(Math.sin(c * 3 + i)) * 0.6; }); F2.ft.forEach((g, i) => { g.visible = c > 0.2 + i * 0.14; }); poseWalk(F2.a, c * 4, 0.5); poseWalk(F2.b, c * 4 + 0.5, 0.5); return () => { at(W2[0], -0.68, 2.25, -4.0, (c - 0.6) / 0.25); at(W2[1], 0.68, 2.25, -4.0, (c - 1.9) / 0.25); }; }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['乗らなかった、電車', 'となりは、恋人', 'どこにでもいる、青年', 'たったひとつの、自信', '傘の下も、青空の下も', 'ふえていく、写真', '照れて、言えない', 'だから、曲にする', '2008年の、主題歌', 'ストリーミング、3億回', '同じ読みの、漢字', 'ふたつの、意味'];
const SUBS = [
  [1.0, 4.6, '駅で、電車を一本見おくった。<br>まだ、話していたいから。'],
  [4.6, 9.0, 'となりに、いるのは恋人。<br>ふつうの夕方が、特別になる。'],
  [9.2, 13.2, '主人公は、恋をしている青年。<br>得意なことは、とくにない。'],
  [13.2, 17.0, 'でも、恋人を思う気持ちなら<br>だれにも、負けない自信がある。'],
  [17.2, 21.0, '雨なら、一本の傘に入り<br>青空なら、川ぞいで遊ぶ。'],
  [21.0, 25.0, '写真は、どんどんふえて<br>アルバムは、もう三冊目。'],
  [25.2, 29.0, 'お礼を、言いたいだけなのに<br>いざとなると、照れてしまう。'],
  [29.0, 33.0, 'だから、青年はギターを持って<br>思いを、曲にすることにした。'],
  [33.2, 37.4, '2008年発売。高校野球を描いた<br>ドラマの、主題歌になった曲。'],
  [37.4, 41.8, 'ストリーミングは、3億回を突破。<br>歌うのは、顔を出さない4人組。'],
  [42.2, 45.6, 'タイトルは、カタカナ3文字。<br>同じ読みの漢字が、二つある。'],
  [45.6, 49.0, '一つは、まさかの不思議。<br>もう一つは、通ってきた跡。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>キセキ。'],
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
    id: 'q317', v2: true, answer: 'キセキ', kind: '曲',
    title: 'この曲のタイトルは？', titleHtml: 'この曲の<br>タイトルは？',
    mood: 'hopeful', seed: 31710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '駅で、電車を一本見おくった。まだ、話していたいから。': 'えきで、でんしゃをいっぽんみおくった。まだ、はなしていたいから。', 'となりに、いるのは恋人。ふつうの夕方が、特別になる。': 'となりに、いるのはこいびと。ふつうのゆうがたが、とくべつになる。', '主人公は、恋をしている青年。得意なことは、とくにない。': 'しゅじんこうは、こいをしているせいねん。とくいなことは、とくにない。', 'でも、恋人を思う気持ちならだれにも、負けない自信がある。': 'でも、こいびとをおもうきもちなら、だれにも、まけないじしんがある。', '雨なら、一本の傘に入り青空なら、川ぞいで遊ぶ。': 'あめなら、いっぽんのかさにはいり、あおぞらなら、かわぞいであそぶ。', '写真は、どんどんふえてアルバムは、もう三冊目。': 'しゃしんは、どんどんふえて、アルバムは、もうさんさつめ。', 'お礼を、言いたいだけなのにいざとなると、照れてしまう。': 'おれいを、いいたいだけなのに、いざとなると、てれてしまう。', 'だから、青年はギターを持って思いを、曲にすることにした。': 'だから、せいねんはギターをもって、おもいを、きょくにすることにした。', '2008年発売。高校野球を描いたドラマの、主題歌になった曲。': 'にせんはちねんはつばい。こうこうやきゅうをえがいた、ドラマの、しゅだいかになったきょく。', 'ストリーミングは、3億回を突破。歌うのは、顔を出さない4人組。': 'ストリーミングは、さんおくかいをとっぱ。うたうのは、かおをださないよにんぐみ。', 'タイトルは、カタカナ3文字。同じ読みの漢字が、二つある。': 'タイトルは、カタカナさんもじ。おなじよみのかんじが、ふたつある。', '一つは、まさかの不思議。もう一つは、通ってきた跡。': 'ひとつは、まさかのふしぎ。もうひとつは、とおってきたあと。', 'この曲、わかった？': 'このきょく、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、キセキ。': 'こたえは、キセキ。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この曲の': 'このきょくの' },
    caption: 'この曲のタイトル、わかる？\n駅のホームで、電車を一本見おくる。まだ、話していたいから。となりにいるのは、恋人。主人公は、とくに得意なことのない青年。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。正解は動画の終わりで。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '平成ソング'],
  },
});
applyQuizCards({ answer: 'キセキ', info: 'GReeeeN｜2008年', answerSize: 190, kind: '曲' });
