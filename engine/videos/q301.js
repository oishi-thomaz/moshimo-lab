import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #301 カーズ（映画・アメリカ・2006年／日本公開2006年7月1日・116分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/kazu（定額：Disney Plus）と Filmarks の作品ページの配信欄 filmarks.com/movies/14294（ディズニープラス 見放題）で2026/12/27確認。
//   Filmarks 3.8・レビュー101,875件 filmarks.com/movies/14294）
// 確かめた事実（2026/12/27）：
//   ・eiga.com/movie/1030：車たちが人間のように暮らす世界。都会育ちの若き天才レーサーは「レースでトップになることがすべて」と信じ、誰にも心を開こうとしない。チャンピオン決定戦へ向かう途中で
//     地図から消えた田舎町に迷い込み、陽気な仲間や伝説のレーサーだった住民と出会って、心に変化が表れ始める。ジョン・ラセター監督（「トイ・ストーリー2」以来の監督作）。2006年・アメリカ・原題 Cars
//   ・en.wikipedia.org/wiki/Cars_(film)：夜の移動中に取り残されて町に着き、大通りをこわしてしまい、舗装し直すことになる。JustWatch：古い国道ぞいの田舎町
// 構成：1 決戦へ向かう途中で迷子・地図から消えた町 → 2 都会育ちの天才レーサー・心を開かない → 3 さびれた町・道を直すまで出られない → 4 仲間と出会って変わる・伝説のレーサー
//   → 5 2006年のアメリカのアニメ映画・監督 → 6 決め手：人間がいない・登場するのは全員 車・タイトルは英語でそのまま
// 車に目を付けるのは6段目だけ。主人公の車の色（赤）・番号・形・町の名前・人物名・有名な看板や山の形は使わない。決勝の結果は言わない
const S = quizStage({ bg: '#e8a878', floor: '#b88058', fogNear: 30, fogFar: 120 });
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
const PC = (c, d, y = 0.54, z = -3.6) => pan(c, d, [0.5, 1.45, 1.0], [0, 1.4, 0.4], [0, y, z]);
const wheel = (g, x, y, z, r = 0.3, w = 0.2) => { const q = grp(x, y, z, 0, g); const t = cyl(r, r, w, '#17181c', 0, 0, 0, q, 24); t.rotation.z = Math.PI / 2; const h = cyl(r * 0.55, r * 0.55, w + 0.02, '#c8ccd4', 0, 0, 0, q, 18); h.rotation.z = Math.PI / 2; bx(w + 0.03, r * 0.9, 0.05, '#6a7080', 0, 0, 0, 0, q); g.userData.w.push(q); };
const lights = (g, y, z, x = 0.36) => { for (const s of [-1, 1]) sph(0.09, gl('#fff6d0'), s * x, y, z, g); };
const racer = (x, z, ry, c, c2, no, s = 1, par = G) => { const g = grp(x, 0, z, ry, par); g.userData.w = []; bx(1.1, 0.26, 2.4, c, 0, 0.36, 0, 0, g); bx(1.0, 0.1, 0.8, c, 0, 0.52, 0.72, 0, g).rotation.x = 0.1; bx(0.84, 0.3, 0.95, '#1c2430', 0, 0.63, -0.15, 0, g); bx(0.74, 0.06, 0.8, c, 0, 0.8, -0.18, 0, g); bx(0.24, 0.27, 2.41, c2, 0, 0.362, 0, 0, g); bx(0.22, 0.062, 0.81, c2, 0, 0.803, -0.18, 0, g); bx(1.16, 0.08, 0.2, c2, 0, 0.26, 1.2, 0, g); for (const k of [-1, 1]) bx(0.06, 0.34, 0.1, '#22242c', k * 0.4, 0.64, -1.08, 0, g); bx(1.12, 0.05, 0.32, c2, 0, 0.83, -1.12, 0, g); for (const k of [-1, 1]) for (const v of [-0.74, 0.76]) wheel(g, k * 0.5, 0.29, v, 0.29, 0.22); for (const k of [-1, 1]) { const q = cyl(0.17, 0.17, 0.01, '#ffffff', k * 0.555, 0.38, 0, g, 22); q.rotation.z = Math.PI / 2; } lights(g, 0.42, 1.21, 0.4); g.scale.setScalar(s); return g; };
const tow = (x, z, ry, c = '#b08050', s = 1) => { const g = grp(x, 0, z, ry); g.userData.w = []; bx(0.9, 0.3, 2.2, c, 0, 0.44, 0, 0, g); bx(0.86, 0.5, 0.7, c, 0, 0.82, 0.2, 0, g); bx(0.74, 0.3, 0.02, '#1c2430', 0, 0.86, 0.56, 0, g); bx(0.8, 0.26, 0.5, c, 0, 0.6, 0.8, 0, g); const a = bx(0.09, 0.09, 1.1, '#5a5048', 0, 1.1, -0.75, 0, g); a.rotation.x = 0.7; bx(0.03, 0.34, 0.03, '#3a3634', 0, 1.25, -1.16, 0, g); sph(0.09, gl('#ffb030'), 0, 1.13, 0.2, g); for (const k of [-1, 1]) for (const v of [-0.65, 0.7]) wheel(g, k * 0.44, 0.27, v, 0.27, 0.18); lights(g, 0.56, 1.06, 0.3); g.scale.setScalar(s); return g; };
const round = (x, z, ry, c, s = 1) => { const g = grp(x, 0, z, ry); g.userData.w = []; bx(0.95, 0.3, 2.0, c, 0, 0.4, 0, 0, g); const q = sph(0.5, c, 0, 0.55, -0.1, g); q.scale.set(0.86, 0.72, 1.3); const w = sph(0.5, '#1c2430', 0, 0.57, 0.02, g); w.scale.set(0.76, 0.66, 1.24); bx(0.88, 0.1, 0.5, c, 0, 0.56, 0.72, 0, g); for (const k of [-1, 1]) for (const v of [-0.6, 0.64]) wheel(g, k * 0.44, 0.26, v, 0.26, 0.17); lights(g, 0.48, 1.0, 0.32); g.scale.setScalar(s); return g; };
const eyes = (g, y, z, r = 0.15, x = 0.2, lid = '#ffffff') => { const e = []; for (const s of [-1, 1]) { const b = sph(r, '#ffffff', s * x, y, z, g); b.scale.z = 0.5; const p = sph(r * 0.5, '#1a2230', s * x, y, z + r * 0.4, g); p.scale.z = 0.5; sph(r * 0.16, gl('#ffffff'), s * x + r * 0.18, y + r * 0.2, z + r * 0.66, g); e.push(p); } const m = bx(0.34, 0.035, 0.02, '#2a1c1c', 0, y - 0.42, z + 0.7, 0, g); return e; };
const cactus = (x, z, s = 1) => { const g = grp(x, 0, z); const c = '#4a8a58'; cyl(0.13, 0.15, 1.5, c, 0, 0.75, 0, g, 12); sph(0.13, c, 0, 1.5, 0, g); for (const k of [-1, 1]) { const q = cyl(0.08, 0.08, 0.34, c, k * 0.24, 0.72 + k * 0.12, 0, g, 10); q.rotation.z = Math.PI / 2; cyl(0.08, 0.08, 0.4, c, k * 0.38, 0.9 + k * 0.12, 0, g, 10); sph(0.08, c, k * 0.38, 1.1 + k * 0.12, 0, g); } g.scale.setScalar(s); return g; };
const mesa = (x, z, w, h, c) => { bx(w, h, 2, c, x, h / 2, z); bx(w * 1.3, h * 0.45, 2.4, c, x, h * 0.22, z); };
const road = (c = '#4a4650', l = '#f0d060') => { bx(2.6, 0.03, 40, c, 0, 0.05, -18); return Array.from({ length: 12 }, (_, i) => bx(0.1, 0.035, 0.9, l, 0, 0.055, 1 - i * 2)); };
const RD = '#3a78d0', RW = '#ffffff';
const shop = (x, z, ry, c, r, lit) => { const g = grp(x, 0, z, ry); bx(1.9, 1.5, 1.2, c, 0, 0.75, 0, 0, g); bx(2.1, 0.14, 1.5, r, 0, 1.56, 0.1, 0, g); bx(0.7, 0.62, 0.03, lit ? gl('#ffe0a0') : '#4a4448', -0.42, 0.8, 0.61, 0, g); bx(0.42, 1.0, 0.03, lit ? gl('#ffd080') : '#3a3438', 0.5, 0.5, 0.61, 0, g); if (!lit) for (const k of [-1, 1]) { const q = bx(0.86, 0.09, 0.03, '#a88860', -0.42, 0.8, 0.64, 0, g); q.rotation.z = k * 0.6; } bx(1.2, 0.36, 0.08, r, 0, 1.84, 0.6, 0, g); return g; };
const QQ = T('ここ、どこ？', '#ffffff', INK, 0.66), N1 = T('1位が、すべて', GOLD, INK, 0.72), OUT = T('通行止め', '#e24050', '#ffffff', 0.66), Y = T('2006', GOLD, INK, 0.95, 110);
const A1 = set(() => { bx(30, 18, 0.2, gl('#28305a'), 0, 5, -24); stars(40, 2.4, 7.5, -22, 16); disc(0.6, gl('#fff0c0'), 1.7, 4.6, -21); bx(80, 0.05, 50, '#6a4c58', 0, 0.02, -20); road('#3c3848'); mesa(-4.6, -18, 3.4, 2.6, '#4a3c62'); mesa(4.2, -19, 3.0, 2.0, '#443860'); cactus(-1.35, -6.2, 1.1); cactus(1.6, -8.5, 1.2); const r = racer(0.05, -3.9, 0.42, RD, RW, 0, 0.92); const b = []; const p = grp(-0.95, 0, -4.9); cyl(0.05, 0.05, 1.7, '#8a7060', 0, 0.85, 0, p); const sg = [[1.5, 0.12, 1], [1.2, -0.12, -1]].map(([y, rr, s]) => { const g = grp(0, y, 0.06, 0, p); bx(0.7, 0.22, 0.04, '#f0e0b8', s * 0.1, 0, 0, 0, g); const k = cone(0.155, 0.16, '#f0e0b8', s * 0.53, 0, 0, 4, g); k.rotation.z = -s * Math.PI / 2; g.rotation.z = rr; return g; }); lamp('#b8c8ff', 10, 9, 0.5, 3, -1.2); return { r, b, p }; });
const A2 = set(() => { back('#c89868', '#b88858'); const m = grp(0, 1.3, -3.9, 0.04); bx(1.95, 1.3, 0.04, '#f6ecd0', 0, 0, 0, 0, m); for (let i = 0; i < 3; i++) bx(0.015, 1.3, 0.01, '#d8c8a0', -0.49 + i * 0.49, 0, 0.026, 0, m); const pts = [[-0.86, -0.35], [-0.5, -0.1], [-0.2, 0.0], [0.24, 0.05], [0.52, 0.28], [0.86, 0.36]]; const ln = (a, b, c, w) => { const q = bx(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.03, w, 0.012, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.03, 0, m); q.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); }; [0, 1, 3, 4].forEach(i => ln(pts[i], pts[i + 1], '#c05840', 0.05)); ln([-0.9, 0.45], [0.9, -0.4], '#7aa0c0', 0.03); for (const [x, y, c] of [[-0.86, -0.35, '#3a5a8a'], [0.86, 0.36, '#3a5a8a'], [0.52, 0.28, '#3a5a8a']]) disc(0.055, c, x, y, 0.045, m); const h = disc(0.2, '#8a6a48', 0.02, 0.03, 0.05, m); const hh = disc(0.17, '#c89868', 0.02, 0.03, 0.055, m); const pin2 = grp(0.02, 0.34, 0.2, 0, m); sph(0.12, RED, 0, 0.12, 0, pin2); const co = cone(0.07, 0.2, RED, 0, -0.05, 0, 14, pin2); co.rotation.x = Math.PI; const q = Array.from({ length: 4 }, (_, i) => { const t = bx(0.24, 0.24, 0.02, '#e8dcb8', -0.7 + i * 0.46, 0.5 - i * 0.1, 0.1, 0, m); return t; }); q.forEach(t => { t.visible = false; }); lamp('#fff0d0', 9, 7, 0, 2.8, -1.6); return { m, pin2 }; });
const B1 = set(() => { bx(30, 18, 0.2, gl('#7ab8e8'), 0, 5, -24); bx(80, 0.05, 50, '#6a9a58', 0, 0.02, -20); city(-15, [4.2, 5.6, 4.6, 6.4, 5.0, 5.8, 4.4], ['#7a90b0', '#8aa0c0', '#6a80a4'], '#e8f4ff', 1.1); bx(4.4, 0.03, 40, '#5a5c66', 0, 0.05, -18); const l = Array.from({ length: 12 }, () => bx(0.1, 0.035, 0.9, '#ffffff', 0, 0.055, 0)); for (const s of [-1, 1]) { bx(0.3, 0.42, 22, '#ffffff', s * 1.75, 0.21, -12); for (let i = 0; i < 9; i++) bx(0.31, 0.43, 0.8, '#e24050', s * 1.75, 0.21, -3 - i * 2); } const cr = []; for (let i = 0; i < 24; i++) for (const s of [-1, 1]) if ((i + (s > 0)) % 1 === 0) { const row = i % 3; const q = bx(0.2, 0.2, 0.2, ['#f0c040', '#e24050', '#ffffff', '#5ac0a0', '#a86ad0'][(i * 3 + (s > 0 ? 1 : 0)) % 5], s * (2.05 + row * 0.28), 0.75 + row * 0.3, -5 - Math.floor(i / 3) * 0.75); cr.push(q); } const r = racer(0, -3.8, 0.32, RD, RW, 0, 0.95); const o = [racer(-0.75, -7.4, 0.1, '#e8a030', '#2a2c34', 0, 0.9), racer(0.8, -8.6, 0.05, '#4aa870', '#ffffff', 0, 0.9)]; return { r, o, l, cr }; });
const B2 = set(() => { back('#2c3050', '#3c4066'); cyl(1.0, 1.08, 0.5, GOLD, 0, 0.25, -3.9, G, 40); cyl(0.94, 0.94, 0.02, '#fff4d0', 0, 0.51, -3.9, G, 40); const t = grp(0, 0.52, -3.9); const r = racer(0, 0, 0, RD, RW, 0, 0.72, t); const q = new THREE.Mesh(new THREE.ConeGeometry(1.25, 5, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })); add(q, 0, 2.6, -3.9); const s = [racer(-1.25, -6.3, 0.9, '#23263e', '#2e3250', 0, 0.8), racer(1.25, -6.3, -0.9, '#23263e', '#2e3250', 0, 0.8)]; const p = confetti(20, ['#ffd060', '#ffffff', '#6ab0f0']); return { t, r, p }; });
const C1 = set(() => { bx(30, 18, 0.2, gl('#f0b890'), 0, 5, -24); disc(1.3, gl('#ffe0a8'), 0, 1.9, -23); bx(80, 0.05, 50, '#c08a60', 0, 0.02, -20); const l = road('#7a6a68', '#c8b070'); mesa(-5.5, -20, 3.2, 3.0, '#c07858'); mesa(5.2, -20, 3.6, 2.4, '#b87054'); shop(-1.75, -6.2, 0.7, '#c8a080', '#8a5a50', 0); shop(1.75, -6.2, -0.7, '#a8b0a0', '#5a7a78', 0); shop(-2.0, -9.6, 0.6, '#b89890', '#7a5a68', 0); shop(2.0, -9.6, -0.6, '#c0a888', '#8a6a50', 0); const p = grp(0.98, 0, -4.1, -0.2); bx(0.36, 0.95, 0.28, '#c86050', 0, 0.5, 0, 0, p); bx(0.26, 0.24, 0.02, '#f4ecd8', 0, 0.75, 0.15, 0, p); sph(0.15, '#f4ecd8', 0, 1.1, 0, p); const tw = grp(0, 0.3, -4); for (let i = 0; i < 6; i++) { const q = ring(0.24, 0.018, '#8a6a40', 0, 0, 0, tw); q.rotation.set(i * 0.9, i * 1.3, 0); } return { tw }; });
const C2 = set(() => { bx(30, 18, 0.2, gl('#a8d0e8'), 0, 5, -24); bx(80, 0.05, 50, '#c89468', 0, 0.02, -20); road('#5a5458'); mesa(-5, -19, 3.2, 2.6, '#c88060'); mesa(5, -20, 3.4, 3.0, '#b87458'); for (let i = 0; i < 9; i++) { const q = bx(0.34 - (i % 3) * 0.06, 0.12, 0.26, ['#3e3a40', '#6a6468'][i % 2], Math.sin(i * 2.1) * 0.85, 0.13 + (i % 2) * 0.06, -3.4 + Math.cos(i * 1.7) * 0.45, i); q.rotation.z = (i % 3 - 1) * 0.4; } bx(1.9, 0.02, 1.0, '#2a262c', 0, 0.075, -3.4); const b = grp(0, 0, -4.4); for (const s of [-1, 1]) bx(0.08, 1.0, 0.08, '#e8e0d0', s * 0.85, 0.5, 0, 0, b); for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) bx(0.25, 0.2, 0.05, i % 2 ? '#ffffff' : '#e24050', -0.875 + i * 0.25, 0.86 - k * 0.32, 0.05, 0, b); for (const s of [-1, 1]) { const g = grp(s * 1.12, 0, -3.7); cone(0.18, 0.5, '#f08030', 0, 0.28, 0, 18, g); cyl(0.1, 0.125, 0.1, '#ffffff', 0, 0.29, 0, g); bx(0.4, 0.05, 0.4, '#f08030', 0, 0.06, 0, 0, g); } const r = racer(0, -6.6, 0.12, RD, RW, 0, 0.95); const li = [-1, 1].map(s => sph(0.09, gl('#ffc030'), s * 0.85, 1.08, -4.4)); return { r, li }; });
const D1 = set(() => { bx(30, 18, 0.2, gl('#6a5088'), 0, 5, -24); bx(30, 5, 0.2, gl('#f09878'), 0, 0.5, -23.8); stars(18, 3.6, 7.5, -22, 14); bx(80, 0.05, 50, '#8a6070', 0, 0.02, -20); road('#5a4c60'); shop(-1.85, -7.0, 0.6, '#d8a0a8', '#58b0c0', 1); shop(1.85, -7.0, -0.6, '#a8c0c8', '#e078a0', 1); const n = []; for (const [x, r, c] of [[-1.85, 0.6, '#60f0ff'], [1.85, -0.6, '#ff80c0']]) { const q = bx(2.0, 0.05, 0.05, gl(c), x + Math.sin(r) * 0.92, 1.66, -7.0 + Math.cos(r) * 0.92, r); n.push(q); } const bl = bulbs(-6.0, 2.5, 3.4, 11); const cs = [racer(0, -3.95, 0, RD, RW, 0, 0.8), tow(-0.98, -4.5, 0.5, '#b08050', 0.82), round(0.98, -4.5, -0.5, '#58c0b0', 0.85)]; const p = dots(14, ['#ffe0a0', '#ffc0d8']); lamp('#ffd8c0', 12, 8, 0, 2.8, -1.4); return { cs, n, bl, p }; });
const D2 = set(() => { room(7, 9, '#5a4438', '#4a3a34', -6); const old = round(0.25, -4.0, -0.55, '#8a98a8', 0.95); const cl = bx(1.05, 0.03, 0.9, '#d8d0c0', 0, 0.7, -0.62, 0, old); cl.rotation.x = -0.25; bx(1.5, 0.06, 0.34, '#7a5a40', -0.75, 1.45, -5.6); for (let i = 0; i < 3; i++) { const g = grp(-1.2 + i * 0.44, 1.48, -5.6); cyl(0.1, 0.12, 0.08, '#4a3428', 0, 0.04, 0, g); cyl(0.02, 0.03, 0.14, GOLD, 0, 0.15, 0, g); cyl(0.14, 0.06, 0.22, GOLD, 0, 0.32, 0, g, 20); for (const s of [-1, 1]) ring(0.06, 0.014, GOLD, s * 0.15, 0.34, 0, g); } bx(0.7, 0.5, 0.04, '#e8dcc0', 0.72, 1.75, -5.85); bx(0.62, 0.42, 0.045, '#a89878', 0.72, 1.75, -5.845); bx(0.34, 0.12, 0.05, '#5a4a3a', 0.72, 1.68, -5.84); const q = new THREE.Mesh(new THREE.ConeGeometry(1.3, 4.6, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe8b0', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })); add(q, 0.2, 2.2, -4.1); const p = dots(16, ['#ffe8b0']); lamp('#ffe0b0', 12, 7, 0, 2.7, -1.9); return { old, p }; });
const E1 = set(() => { back('#4a88a8', '#5a98b8'); const r = [-0.62, 0.62].map(x => { const g = grp(x, 1.1, -3.9); const q = cyl(0.52, 0.52, 0.1, '#f0e8d0', 0, 0, 0, g, 36); q.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) disc(0.12, '#2c5468', Math.cos(i * 1.257) * 0.29, Math.sin(i * 1.257) * 0.29, 0.056, g); disc(0.06, '#2c5468', 0, 0, 0.056, g); return g; }); for (let i = 0; i < 14; i++) { bx(0.2, 0.3, 0.02, '#142430', -1.4 + i * 0.215, 0.45, -3.8); bx(0.14, 0.17, 0.022, gl(['#ffd080', '#ff9a80', '#a0e8d0'][i % 3]), -1.4 + i * 0.215, 0.45, -3.795); } const p = dots(18, ['#fff0c0', '#ffffff']); return { r, p }; });
const E2 = set(() => { back('#e8b860', '#d8a050'); const bk = []; const cols = ['#e24050', '#3a78d0', '#4aa870', '#ffffff', '#f08030', '#8a5ac0']; for (const [i, x, y, r] of [[0, -0.85, 0.72, 0.1], [1, -0.5, 0.72, -0.08], [2, -0.67, 1.05, 0.2], [3, 0.86, 0.72, -0.12]]) { const q = bx(0.32, 0.32, 0.32, cols[i], x, y, -4.0, r); bx(0.2, 0.2, 0.01, i === 3 ? '#e24050' : '#ffffff', 0, 0, 0.165, 0, q); bk.push(q); } bx(2.4, 0.1, 0.9, '#a86a3c', 0, 0.5, -3.9); const b = sph(0.2, '#e24050', 0.45, 0.76, -3.75); const st = bx(0.41, 0.06, 0.41, gl('#ffe060'), 0.45, 0.76, -3.75); st.visible = false; const sl = slate(0.02, 1.5, -4.2, 0); const p = dots(12, ['#ffffff', '#fff4c0']); const tp = grp(0.05, 0.62, -3.6); cone(0.16, 0.2, '#3a78d0', 0, 0, 0, 20, tp).rotation.x = Math.PI; cyl(0.03, 0.03, 0.16, '#ffffff', 0, 0.16, 0, tp); return { b, sl, p, tp }; });
const F1 = set(() => { bx(30, 18, 0.2, gl('#88c8e8'), 0, 5, -24); bx(80, 0.05, 50, '#d8a070', 0, 0.02, -20); road('#5a5860'); mesa(-5, -19, 3.4, 2.8, '#d08a68'); mesa(5.2, -20, 3.4, 2.2, '#c47c5c'); const cs = [round(0, -3.7, 0, '#f0b030', 0.92), tow(-1.0, -4.9, 0.32, '#5a9ad0', 0.9), round(1.0, -4.9, -0.32, '#e87a98', 0.9), tow(-0.5, -6.8, 0.1, '#9a7ac0', 0.95), round(0.62, -6.8, -0.1, '#5ab888', 0.95)]; const e = cs.map((g, i) => i % 2 && i !== 3 ? eyes(g, 0.9, 0.58, 0.15, 0.19) : i === 3 ? eyes(g, 0.9, 0.58, 0.15, 0.19) : i === 2 || i === 0 || i === 4 ? eyes(g, 0.72, 0.55, 0.15, 0.2) : null); return { cs, e }; });
const F2 = set(() => { back('#3a9a90', '#4aaaa0'); cyl(1.0, 1.05, 0.16, '#ffffff', 0, 0.08, -3.9, G, 40); const t = grp(0, 0.16, -3.9); const r = round(0, 0, 0, '#e8683a', 0.95); t.add(r); r.position.set(0, 0, 0); const e = eyes(r, 0.72, 0.55, 0.15, 0.2); const p = confetti(20, ['#ffd060', '#ffffff', '#ff9ab0']); return { t, p, e }; });
const TT = mark('英語で「車」', PAPER, { w: 760, h: 160, size: 100, color: INK, sx: 1.6 });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#28305a', 1.15, 0.75); A1.r.position.y = Math.abs(Math.sin(c * 9)) * 0.012; A1.r.rotation.y = 0.42 + Math.sin(c * 1.1) * 0.14; A1.p.rotation.z = Math.sin(c * 1.6) * 0.02; PC(c, d); at(QQ, 0.42, 1.42, -3.6, c < 0.01 ? 0 : (c - 2.1) / 0.2); },
  (c, d) => { open(A2); air('#c89868', 1.15, 1.0); A2.pin2.position.y = 0.2 + Math.abs(Math.sin(c * 2.6)) * 0.16; A2.m.rotation.y = 0.04 + Math.sin(c * 1.2) * 0.08; P0(c, d, 0, 1.35); },
  (c, d) => { open(B1, -4); air('#7ab8e8', 1.15, 1.2); roll(B1.r, c * 14); B1.o.forEach((g, i) => { roll(g, c * 14); g.position.x = (i ? 0.85 : -0.8) + Math.sin(c * 1.6 + i) * 0.12; }); B1.r.position.x = Math.sin(c * 1.5) * 0.1; B1.r.rotation.y = 0.28 + Math.sin(c * 1.5) * 0.08; B1.l.forEach((m, i) => { m.position.z = 1 - ((i * 2 + 200 - c * 12) % 24); }); B1.cr.forEach((m, i) => { m.position.y += 0; m.scale.y = 1 + Math.abs(Math.sin(c * 6 + i)) * 0.7; }); PC(c, d); },
  (c, d) => { open(B2, -4); air('#2c3050', 1.15, 0.95); B2.t.rotation.y = 0.5 + c * 0.35; fall(B2.p, c, 0, 0.4, 2.6, -4.6, 3, 0.2); PC(c, d, 0.75); at(N1, 0, 1.58, -3.5, (c - 0.7) / 0.2); },
  (c, d) => { open(C1, -5); air('#f0b890', 1.15, 1.1); C1.tw.position.set(1.6 - c * 0.75, 0.32 + Math.abs(Math.sin(c * 3)) * 0.14, -4.4); C1.tw.rotation.z = c * 3; PC(c, d, 0.75, -4); },
  (c, d) => { open(C2, -5); air('#a8d0e8', 1.15, 1.2); C2.r.position.x = Math.sin(c * 1.4) * 0.3; C2.r.rotation.y = Math.sin(c * 1.4) * 0.25; C2.li.forEach((m, i) => { m.scale.setScalar(Math.sin(c * 8 + i * Math.PI) > 0 ? 1.25 : 0.7); }); PC(c, d, 0.65, -4); at(OUT, 0, 1.62, -4.0, (c - 0.7) / 0.2); },
  (c, d) => { open(D1, -4); air('#6a5088', 1.2, 0.95); D1.cs.forEach((g, i) => { g.position.y = Math.abs(Math.sin(c * 3 + i * 1.1)) * 0.07; g.rotation.z = Math.sin(c * 3 + i) * 0.025; }); spr(D1.bl, c); rise(D1.p, c, 0, 0.8, -4.9, 2.8, 1.4, 1.3); PC(c, d); },
  (c, d) => { open(D2, -4); air('#5a4438', 1.1, 0.8); D2.old.rotation.y = -0.55 + Math.sin(c * 0.7) * 0.08; rise(D2.p, c, 0, 0.6, -4.3, 2.4, 1.6, 0.9); PC(c, d, 0.8); },
  (c, d) => { open(E1); air('#4a88a8', 1.1, 1.05); E1.r.forEach(g => { g.rotation.z = -c * 1.8; }); rise(E1.p, c, 0, 0.9, -4.5, 2.6, 1.6, 1.3); P0(c, d, 0, 1.4); at(Y, 0, 2.05, -3.4, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#e8b860', 1.1, 1.1); E2.b.position.y = 0.76 + Math.abs(Math.sin(c * 3.2)) * 0.42; E2.tp.rotation.y = c * 8; E2.tp.rotation.z = Math.sin(c * 5) * 0.12; E2.sl.userData.clap(c); rise(E2.p, c, 0, 0.9, -4.6, 2.6, 1.6, 1.2); P0(c, d, 0, 1.3); },
  (c, d) => { open(F1, -4); air('#88c8e8', 1.15, 1.2); F1.cs.forEach((g, i) => { g.position.y = Math.abs(Math.sin(c * 3.4 + i * 1.3)) * 0.08; g.rotation.z = Math.sin(c * 2.6 + i) * 0.03; }); F1.e.forEach((e, i) => e && e.forEach((m, k) => { m.position.x = (k ? 1 : -1) * 0.2 + Math.sin(c * 1.6 + i) * 0.045; })); PC(c, d, 0.7); },
  (c, d) => { open(F2); air('#3a9a90', 1.15, 1.1); F2.t.rotation.y = Math.sin(c * 1.3) * 0.5; F2.t.position.y = 0.16 + Math.abs(Math.sin(c * 3)) * 0.05; fall(F2.p, c, 0, 0.3, 2.3, -4.6, 3, 0.2); PC(c, d, 0.75); pin(TT, 0.62, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['大事な日に、迷子', '地図から、消えた町', '若き、天才レーサー', 'だれにも、開かない心', '時間の、止まった町', '出られない、理由', 'ひろがる、仲間の輪', '町にいた、伝説', '2006年のアメリカ映画', 'おもちゃの映画の、監督', 'ふしぎな、住人たち', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '大事な決戦へ、向かう途中。<br>夜の道で、迷子になった。'],
  [4.6, 9.0, 'たどり着いたのは、<br>地図から消えた、小さな町。'],
  [9.2, 13.2, '主人公は、都会育ちの<br>若き、天才レーサー。'],
  [13.2, 17.0, '一番になることが、すべて。<br>だれにも、心を開かない。'],
  [17.2, 21.0, '古い国道ぞいの、さびれた町。<br>早く、ここを出たいのに。'],
  [21.0, 25.0, '道を、こわしてしまい<br>直すまで、出られなくなる。'],
  [25.2, 29.0, 'でも、陽気な仲間と出会い<br>少しずつ、心が変わっていく。'],
  [29.0, 33.0, '町には、昔の<br>伝説のレーサーも、いた。'],
  [33.2, 37.4, '2006年の、アメリカの<br>アニメーション映画。'],
  [37.4, 41.8, '監督は、「トイ・ストーリー」の<br>ジョン・ラセター。'],
  [42.2, 45.6, 'この世界に、人間はいない。<br>登場するのは、全員、車。'],
  [45.6, 49.0, 'タイトルも、英語で<br>そのまま「車」という意味。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>カーズ。'],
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
    id: 'q301', v2: true, answer: 'カーズ',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 30110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '大事な決戦へ、向かう途中': 'だいじなけっせんへ、むかうとちゅう', '夜の道で、迷子になった': 'よるのみちで、まいごになった', 'たどり着いた': 'たどりついた', '地図から消えた、小さな町': 'ちずからきえた、ちいさなまち', '主人公は、都会育ちの若き、天才': 'しゅじんこうは、とかいそだちのわかき、てんさい', '一番になる': 'いちばんになる', '心を開かない': 'こころをひらかない', '古い国道ぞいの、さびれた町': 'ふるいこくどうぞいの、さびれたまち', '早く、ここを出たい': 'はやく、ここをでたい', '道を、こわして': 'みちを、こわして', '直すまで、出られなく': 'なおすまで、でられなく', '陽気な仲間と出会い少しずつ、心が変わって': 'ようきななかまとであいすこしずつ、こころがかわって', '町には、昔の伝説の': 'まちには、むかしのでんせつの', '2006年の': 'にせんろくねんの', 'アニメーション映画': 'アニメーションえいが', '監督は': 'かんとくは', 'この世界に、人間は': 'このせかいに、にんげんは', '登場するのは、全員、車': 'とうじょうするのは、ぜんいん、くるま', '英語で': 'えいごで', '「車」という意味': 'くるま、といういみ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n大事な決戦へ向かう途中、夜の道で、迷子になった。たどり着いたのは、地図から消えた、小さな町。主人公は、一番になることがすべての、若き天才。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '洋画', 'アニメ映画', '名作映画'],
  },
});
applyQuizCards({ answer: 'カーズ', info: 'Disney+｜映画・116分', answerSize: 190 });
