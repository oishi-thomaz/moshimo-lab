import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #303 羊たちの沈黙（映画・アメリカ・1991年／日本公開1991年6月14日・118分。U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/the-silence-of-the-lambs（定額：U-NEXT・Netflix。Netflix は2026/12/31までの表示なので答えのカードには書かない）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/14421（U-NEXT 見放題）で2026/12/27確認。Filmarks 4.0・レビュー204,463件 filmarks.com/movies/14421）
// 確かめた事実（2026/12/27）：
//   ・eiga.com/movie/25151：FBIアカデミーの優秀な訓練生が連続事件の捜査スタッフに組み込まれ、犯罪者として収監されている天才的な精神科医と面会する。博士は訓練生に興味を示し、捜査の手がかりを与える。
//     1991年・アメリカ・ジョナサン・デミ監督のサイコサスペンス。第64回アカデミー賞で作品賞・監督賞・主演男優賞・主演女優賞・脚色賞。出演 ジョディ・フォスター、アンソニー・ホプキンス
//   ・JustWatch のあらすじ：博士は協力の引き換えとして、訓練生に自身の過去を語らせる
// 構成：1 事件を追う訓練生・話を聞く相手は囚人 → 2 優秀な訓練生・大きな捜査に抜てき → 3 頑丈な扉の奥・頭のいい男 → 4 ヒントと引き換えに過去を話す・心をのぞかれる
//   → 5 1991年のアメリカ映画・アカデミー賞5部門・出演 → 6 決め手：精神科医のレクター博士・タイトルは動物たちが静かになる
// 事件のむごい中身・犯人・博士のその後・タイトルの本当の意味は言わない。ガラスの部屋・拘束マスク・蛾・ポスターの絵・俳優の見た目は使わない
const S = quizStage({ bg: '#242a38', floor: '#343c4c', fogNear: 30, fogFar: 120 });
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
const HERO = LADY('#5a6a88', { hair: '#7a4a30', pants: '#3a4258' }), GUY = (c, h = '#5a4a40') => MAN(c, { hair: h, pants: '#2c3444', tie: true });
const hero = (x, z, ry) => { const p = pp(HERO, x, z, ry); p.userData.head.children.slice(-3).forEach(() => {}); bx(0.16, 0.12, 0.02, '#f4f0e6', 0, 1.42, 0.145, 0, p); bx(0.12, 0.09, 0.02, '#ffffff', 0.15, 1.24, 0.15, 0, p); bx(0.12, 0.025, 0.022, '#3a78d0', 0.15, 1.27, 0.151, 0, p); return p; };
const SH = { ...DARK, skin: '#0c0e16', hair: '#0c0e16', shirt: '#0c0e16', pants: '#0c0e16' };
const cone2 = (x, z, r = 0.9, c = '#e8f0ff', o = 0.13) => add(new THREE.Mesh(new THREE.ConeGeometry(r, 4.4, 30, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false })), x, 2.2, z);
const sheep = (x, z, ry, s = 1, face = '#3a3238') => { const g = grp(x, 0, z, ry); const w = '#f4f0e8'; for (let i = 0; i < 11; i++) { const a = i * 2.4; sph(0.24, w, Math.cos(a) * 0.2, 0.62 + (i % 3) * 0.1, -0.05 + Math.sin(a) * 0.3, g); } for (const sx of [-0.15, 0.15]) for (const z2 of [-0.22, 0.2]) cyl(0.045, 0.045, 0.42, face, sx, 0.21, z2, g, 10); const h = grp(0, 0.86, 0.46, 0, g); bx(0.24, 0.3, 0.26, face, 0, 0, 0, 0, h); for (let i = 0; i < 4; i++) sph(0.1, w, -0.1 + i * 0.065, 0.17, 0.02, h); for (const k of [-1, 1]) { const e = bx(0.16, 0.07, 0.05, face, k * 0.18, 0.06, 0, 0, h); e.rotation.z = -k * 0.35; bx(0.05, 0.012, 0.01, '#f4f0e8', k * 0.06, 0.03, 0.135, 0, h); } bx(0.07, 0.012, 0.01, '#c8a0a0', 0, -0.08, 0.135, 0, h); g.scale.setScalar(s); g.userData.h = h; return g; };
const WH = T('だれに…？', '#ffffff', INK, 0.66), SE = T('抜てき', GOLD, INK, 0.68), HI = T('ヒント', GOLD, INK, 0.6), PA = T('過去', '#e24050', '#ffffff', 0.6), Y = T('1991', GOLD, INK, 0.95, 110), QM = T('？', 'rgba(0,0,0,0)', '#ffffff', 1.0, 150), DR = T('博士', PAPER, INK, 0.66);
const A1 = set(() => { room(8, 9, '#4a5468', '#38404e', -5.6); bx(2.5, 1.5, 0.08, '#6a4a34', 0.05, 1.95, -5.42); bx(2.36, 1.36, 0.09, '#c09868', 0.05, 1.95, -5.415); const ps = [[-0.85, 2.3], [-0.5, 1.75], [0.0, 2.35], [0.62, 2.25], [0.98, 1.75], [-0.98, 1.65]]; ps.forEach(([x, y], i) => { const g = grp(x + 0.05, y, -5.35); bx(0.32, 0.38, 0.01, '#f8f6f0', 0, 0, 0, 0, g); if (i % 2) { for (let k = 0; k < 4; k++) bx(0.22, 0.015, 0.005, '#6a7080', 0, 0.11 - k * 0.07, 0.01, 0, g); } else { bx(0.26, 0.24, 0.005, '#8a98ac', 0, 0.04, 0.01, 0, g); bx(0.1, 0.12, 0.006, '#4a5468', 0, 0.0, 0.014, 0, g); disc(0.045, '#4a5468', 0, 0.1, 0.018, g); } g.rotation.z = (i % 3 - 1) * 0.06; sph(0.025, RED, 0, 0.17, 0.02, g); }); for (const [i, j] of [[0, 2], [2, 3], [1, 2], [3, 4], [0, 5]]) { const a = ps[i], b = ps[j]; const q = bx(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.012, 0.01, gl('#e24050'), (a[0] + b[0]) / 2 + 0.05, (a[1] + b[1]) / 2 + 0.17, -5.31); q.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); } const a = hero(-0.1, -3.75, 0.1); const f = grp(0.0, 1.16, 0.36, 0, a); bx(0.5, 0.34, 0.03, '#d8b070', 0, 0, 0, 0, f).rotation.x = -0.5; lamp('#ffe8c0', 4, 6, 0, 2.7, -2.6); return { a }; });
const A2 = set(() => { room(8, 12, '#3a4252', '#2c3340', -8); const c = cone2(0, -5.6, 0.95, '#ffe8c0', 0.16); const m = shade(who(SH, 0, -5.6, 0)); bx(0.9, 0.5, 0.5, '#1c2230', 0, 0.2, -6.1); const b = grp(0, 0, -4.3); for (let i = 0; i < 9; i++) cyl(0.028, 0.028, 3.2, '#8a94a8', -1.28 + i * 0.32, 1.6, 0, b, 10); for (const y of [0.75, 2.3]) bx(3, 0.07, 0.05, '#8a94a8', 0, y, 0, 0, b); return { m, c }; });
const B1 = set(() => { bx(30, 18, 0.2, gl('#a8c8d8'), 0, 5, -20); bx(80, 0.05, 40, '#6a8a5a', 0, 0.02, -14); bx(4.6, 2.3, 1.4, '#b8a898', 0, 1.15, -9.6); bx(4.8, 0.2, 1.6, '#7a6a60', 0, 2.36, -9.6); for (let i = 0; i < 6; i++) for (let r = 0; r < 2; r++) bx(0.42, 0.5, 0.05, '#4a6078', -1.85 + i * 0.74, 0.75 + r * 0.9, -8.88); bx(2.2, 0.03, 9, '#c8b8a0', 0, 0.05, -4.5); const a = hero(0, -3.7, 0); const o = [[-0.85, -5.0, '#4a7a68', 0], [0.85, -5.0, '#4a7a68', 1], [-0.6, -6.3, '#4a7a68', 1], [0.6, -6.3, '#4a7a68', 0]].map(([x, z, c, k]) => pp(MAN(c, { hair: k ? '#2a2220' : '#6a4a34', pants: '#6a7080' }), x, z, 0)); const bd = grp(0, 0, 0); return { a, o }; });
const B2 = set(() => { room(8, 9, '#6a6458', '#4a463c', -5.6); bx(1.3, 0.95, 0.06, '#8ab0c8', 0.75, 2.05, -5.45); for (let i = 0; i < 7; i++) bx(1.36, 0.04, 0.08, '#e8e4d8', 0.75, 1.65 + i * 0.13, -5.4); bx(0.8, 1.9, 0.4, '#5a4a3c', -1.15, 0.95, -5.3); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) bx(0.09, 0.36, 0.05, ['#a84a40', '#3a5a8a', '#c8a050', '#4a7a5a'][(i + r) % 4], -1.42 + i * 0.105, 0.55 + r * 0.55, -5.08); const b = pp(GUY('#3a3a48', '#a8a098'), 0.6, -3.9, -0.8), a = hero(-0.62, -3.8, 0.8); const f = grp(0, 1.2, -3.55); bx(0.44, 0.32, 0.04, '#d8b070', 0, 0, 0, 0, f); bx(0.2, 0.06, 0.03, '#d8b070', -0.1, 0.18, 0, 0, f); bx(0.26, 0.09, 0.02, '#e24050', 0, 0.02, 0.03, 0, f); return { a, b, f }; });
const C1 = set(() => { const D = [[-4.6, 1.5, '#5a6478'], [-6.6, 1.3, '#4e5870'], [-8.8, 1.15, '#424c64']]; const g = D.map(([z, w, c], i) => { bx(3, 6, 0.24, c, -w / 2 - 1.5 + 0.12, 3, z); bx(3, 6, 0.24, c, w / 2 + 1.5 - 0.12, 3, z); bx(w + 0.4, 4, 0.24, c, 0, 4.2, z); const l = sph(0.07, gl(i === 0 ? '#5aff8a' : '#ff5040'), 0, 2.36, z + 0.16); const d = grp(-w / 2 + 0.12, 0, z, 0); const p = grp(0, 0, 0, 0, d); bx(w - 0.24, 2.2, 0.1, '#8a94a8', (w - 0.24) / 2, 1.1, 0, 0, p); for (let k = 0; k < 3; k++) bx(w - 0.4, 0.05, 0.03, '#5a6478', (w - 0.24) / 2, 0.5 + k * 0.6, 0.06, 0, p); bx(0.36, 0.22, 0.03, '#1c2230', (w - 0.24) / 2, 1.65, 0.06, 0, p); const h = ring(0.13, 0.025, '#d8dce4', w - 0.5, 1.05, 0.12, p); return { l, d }; }); bx(6, 0.02, 14, '#3a4254', 0, 0.05, -7); bx(4, 6, 0.1, '#161a26', 0, 3, -11); const m = shade(who(SH, 0, -10.2, 0)); add(new THREE.PointLight('#ffd8a0', 14, 5), 0, 2.6, -9.6); return { D: g, m }; });
const C2 = set(() => { room(8, 9, '#33394c', '#262b3a', -5.4); cone2(0, -4.1, 1.05, '#ffe8c0', 0.13); const m = shade(sit(who({ ...SH, shirt: '#141826', pants: '#141826' }, 0, -4.2, 0), -0.3)); bx(0.6, 0.1, 0.55, '#4a3a34', 0, 0.42, -4.3); bx(0.6, 0.9, 0.08, '#4a3a34', 0, 0.86, -4.56); for (const s of [-1, 1]) bx(0.075, 0.018, 0.01, gl('#e8f0ff'), s * 0.09, 0.28, 0.2, 0, m.userData.head); const bk = grp(0, 0.92, 0.5, 0, m); for (const s of [-1, 1]) { const q = bx(0.3, 0.38, 0.03, '#8a3a38', s * 0.145, 0.02, 0, -s * 0.25, bk); bx(0.27, 0.35, 0.02, '#f4ecd8', 0, 0, -0.02, 0, q); } const t = [-1, 1].map(s => { table(s * 0.95, -4.1, 0.55, 0.5, '#5a463c', 0.86); return null; }); const cu = grp(0.95, 0.92, -4.1); cyl(0.09, 0.07, 0.12, '#f4f0e6', 0, 0.06, 0, cu, 20); cyl(0.15, 0.15, 0.015, '#f4f0e6', 0, 0, 0, cu, 24); const st = Array.from({ length: 5 }, () => sph(0.03, gl('#8a90a8', 0.5), 0, 0, 0)); for (let i = 0; i < 4; i++) bx(0.36, 0.07, 0.28, ['#3a5a8a', '#8a6a40', '#4a6a5a', '#7a3a48'][i], -0.95, 0.94 + i * 0.072, -4.1, i * 0.15); return { m, st, bk }; });
const D1 = set(() => { bx(7, 9, 0.2, '#6a7894', -3.5, 3, -7); bx(7, 9, 0.2, '#2a2638', 3.5, 3, -7); bx(80, 0.05, 30, '#3c4458', 0, 0.02, -10); const a = hero(-0.72, -3.95, 0.95), m = shade(who({ ...SH, shirt: '#12131f' }, 0.72, -3.95, -0.95)); for (const s of [-1, 1]) bx(0.07, 0.018, 0.01, gl('#e8f0ff'), s * 0.09, 0.28, 0.2, 0, m.userData.head); for (let i = 0; i < 6; i++) cyl(0.018, 0.018, 3.4, '#a8b0c0', 0, 1.7, -3.2 - i * 0.5, G, 8); const ar = [[1, 1.42, GOLD], [-1, 1.16, '#e24050']].map(([s, y, c]) => { const g = grp(0, y, -3.4); bx(0.3, 0.05, 0.02, gl(c), 0, 0, 0, 0, g); const k = cone(0.08, 0.13, gl(c), -s * 0.2, 0, 0, 3, g); k.rotation.z = s * Math.PI / 2; return g; }); return { a, m, ar }; });
const D2 = set(() => { back('#3a3450', '#463f5e'); const g = grp(0, 1.28, -4.1); const k = '#e0b498'; bx(1.0, 1.05, 0.5, k, 0, 0, 0, 0, g); bx(1.08, 0.3, 0.56, '#7a4a30', 0, 0.6, 0, 0, g); for (const s of [-1, 1]) bx(0.12, 1.1, 0.5, '#7a4a30', s * 0.54, 0.05, -0.02, 0, g); bx(0.5, 0.4, 0.4, k, 0, -0.66, 0, 0, g); bx(0.52, 0.76, 0.03, '#1c1828', 0, 0.04, 0.26, 0, g); const st = []; for (let i = 0; i < 5; i++) st.push(bx(0.4 - i * 0.05, 0.05, 0.02, gl(['#5a4a80', '#6a589a', '#7c68b0', '#9080c8', '#a898e0'][i]), 0, -0.28 + i * 0.09, 0.28, 0, g)); const gl2 = bx(0.12, 0.2, 0.02, gl('#ffe8b0'), 0, 0.27, 0.285, 0, g); const d = grp(-0.26, 0.04, 0.29, 0, g); bx(0.52, 0.76, 0.04, '#c89a80', 0.26, 0, 0, 0, d); sph(0.035, GOLD, 0.44, 0, 0.04, d); const e = grp(0.98, 1.6, -3.9); const m = shade(who(SH, 0.95, -3.7, -0.9)); m.scale.setScalar(0.62); m.position.y = 0.28; for (const s of [-1, 1]) bx(0.07, 0.02, 0.01, gl('#e8f0ff'), s * 0.09, 0.28, 0.2, 0, m.userData.head); bx(0.5, 0.36, 0.5, '#5a5074', 0.95, 0.16, -3.7); const p = dots(10, ['#c8b8ff', '#ffe8b0']); return { gr: g, d, m, p }; });
const E1 = set(() => { back('#5a2c34', '#6a3840'); const s = []; for (let i = 0; i < 5; i++) { const g = grp(-0.9 + i * 0.45, 0.72 + (2 - Math.abs(i - 2)) * 0.16, -3.9 - Math.abs(i - 2) * 0.12); cyl(0.13, 0.15, 0.12, '#2a1c20', 0, 0.02, 0, g); cyl(0.03, 0.05, 0.2, GOLD, 0, 0.18, 0, g); const c = grp(0, 0.44, 0, 0, g); for (let k = 0; k < 5; k++) { const q = cone(0.075, 0.2, gl('#ffd860'), Math.sin(k * 1.257) * 0.1, Math.cos(k * 1.257) * 0.1, 0, 4, c); q.rotation.z = -k * 1.257; } sph(0.1, gl('#ffd860'), 0, 0, 0, c).scale.z = 0.5; s.push(c); bx(0.42, 0.9, 0.42, ['#8a3a44', '#9a444e'][i % 2], g.position.x, g.position.y - 0.5, g.position.z); } const p = dots(18, ['#ffe8a0', '#ffffff']); return { s, p }; });
const E2 = set(() => { back('#2c4a5a', '#38586a'); const l = [-1, 1].map(s => { const c = cone2(s * 0.62, -4.1, 0.6, s < 0 ? '#ffe0b0' : '#b8d8ff', 0.2); const ch = grp(s * 0.62, 0, -4.1, -s * 0.35); const w = '#c89058'; for (const k of [-1, 1]) { for (const m of [-1, 1]) { const q = bx(0.05, 0.9, 0.05, w, k * 0.3, 0.42, 0, 0, ch); q.rotation.x = m * 0.5; } bx(0.05, 0.75, 0.05, w, k * 0.3, 1.12, -0.2, 0, ch); bx(0.07, 0.05, 0.5, w, k * 0.3, 1.06, 0, 0, ch); } bx(0.6, 0.05, 0.42, s < 0 ? '#a83c38' : '#34507a', 0, 0.8, 0, 0, ch); bx(0.6, 0.32, 0.04, s < 0 ? '#a83c38' : '#34507a', 0, 1.36, -0.2, 0, ch); return ch; }); const sl = slate(0, 1.72, -4.5); const p = dots(14, ['#ffe8b0', '#ffffff']); return { l, sl, p }; });
const F1 = set(() => { room(8, 9, '#5a4038', '#3c2c28', -5.6); for (const s of [-1, 1]) { bx(1.15, 2.7, 0.35, '#3c2820', s * 1.28, 1.35, -5.3); for (let r = 0; r < 5; r++) { for (let i = 0; i < 8; i++) bx(0.1, 0.32 + (i * 3 % 4) * 0.025, 0.08, ['#8a3a38', '#3a5a7a', '#a88a48', '#4a6a50', '#6a4a70'][(i * 2 + r) % 5], s * 1.28 - 0.42 + i * 0.12, 0.4 + r * 0.52, -5.08); bx(1.05, 0.04, 0.3, '#5a4034', s * 1.28, 0.21 + r * 0.52, -5.15); } } const m = who({ skin: '#caa088', hair: '#4a4448', shirt: '#2a2c3a', pants: '#2a2c3a', tie: true }, 0, -3.9, 0); mouth(m, 0.12, '#7a3a38'); for (const s of [-1, 1]) { const q = bx(0.09, 0.02, 0.01, '#4a4448', s * 0.09, 0.345, 0.2, 0, m.userData.head); q.rotation.z = s * 0.28; } const bp = grp(0, 0.95, -3.35); bx(0.36, 0.48, 0.03, '#a8804c', 0, 0, 0, 0, bp); bx(0.31, 0.41, 0.035, '#fffdf4', 0, -0.02, 0, 0, bp); for (let i = 0; i < 5; i++) bx(0.22, 0.012, 0.04, '#8a90a0', 0, 0.12 - i * 0.065, 0, 0, bp); lamp('#ffd8a8', 7, 6, -0.6, 2.4, -2.2); return { m, bp }; });
const F2 = set(() => { bx(30, 18, 0.2, gl('#4a5a88'), 0, 5, -20); bx(30, 5, 0.2, gl('#c89a98'), 0, 0, -19.8); stars(30, 3.4, 7.5, -19, 14); disc(0.55, gl('#fff4d0'), 1.1, 3.9, -18.6); bx(80, 0.05, 40, '#5a7a64', 0, 0.02, -14); for (let i = 0; i < 4; i++) { const q = sph(2.2, ['#4a6a5c', '#54745f'][i % 2], -4 + i * 2.7, -0.7, -11); } for (let i = 0; i < 9; i++) { bx(0.08, 0.7, 0.08, '#c8b090', -2 + i * 0.5, 0.35, -6.4); } for (const y of [0.32, 0.58]) bx(4.2, 0.06, 0.04, '#c8b090', 0, y, -6.36); const s = [sheep(0, -3.75, 0.05, 1.12), sheep(-0.9, -4.5, 0.35, 0.98), sheep(0.92, -4.5, -0.35, 0.98), sheep(-0.42, -5.4, 0.1, 0.95), sheep(0.5, -5.5, -0.15, 0.95)]; return { s }; });
const TT = mark('○たちの○○', PAPER, { w: 760, h: 160, size: 100, color: INK, sx: 1.6 });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#4a5468', 1.1, 0.95); arms(A1.a, -0.75); nod(A1.a, 0.18 + Math.sin(c * 1.4) * 0.06, Math.sin(c * 0.9) * 0.15); P0(c, d, 0, 1.45); at(WH, 0.62, 2.12, -3.4, c < 0.01 ? 0 : (c - 2.1) / 0.2); },
  (c, d) => { open(A2, -5); air('#262c3a', 1.0, 0.6); nod(A2.m, 0.1 - ease(clamp((c - 1) / 1.5)) * 0.15, 0); arms(A2.m, -0.05); A2.c.material.opacity = 0.16 + Math.sin(c * 9) * 0.01; pan(c, d, [0.4, 1.8, 1.0], [0, 1.7, 0.0], [0, 1.45, -5]); at(QM, 0, 2.28, -4.9, (c - 1.0) / 0.2); },
  (c, d) => { open(B1, -4); air('#a8c8d8', 1.1, 1.15); poseWalk(B1.a, c * 7, 0.9); B1.a.position.y = Math.abs(Math.sin(c * 7)) * 0.04; B1.o.forEach((p, i) => { poseWalk(p, c * 7 + i * 0.9, 0.9); p.position.y = Math.abs(Math.sin(c * 7 + i)) * 0.04; }); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(B2, -4); air('#6a6458', 1.1, 1.0); const u = ease(clamp((c - 0.4) / 0.9)); B2.f.position.x = 0.2 - u * 0.24; arms(B2.b, -1.25 + u * 0.1, -0.2); arms(B2.a, -0.2, -0.3 - u * 0.95); nod(B2.a, 0.12, 0); nod(B2.b, 0.05, Math.sin(c * 1.6) * 0.08); P0(c, d, 0, 1.45); at(SE, 0, 2.2, -3.4, (c - 1.1) / 0.2); },
  (c, d) => { open(C1, -6); air('#4a5468', 1.0, 0.75); C1.D.forEach((o, i) => { const u = ease(clamp((c - 0.3 - i * 0.8) / 0.7)); o.d.rotation.y = u * 1.45; o.l.material.color.set(u > 0.05 ? '#5aff8a' : '#ff5040'); }); pan(c, d, [0, 1.7, 0.6], [0, 1.6, -1.2], [0, 1.35, -8]); },
  (c, d) => { open(C2, -4); air('#33394c', 1.0, 0.65); arms(C2.m, -1.0); nod(C2.m, 0.25 - ease(clamp((c - 0.9) / 0.8)) * 0.28, 0); C2.st.forEach((m, i) => { const u = (c * 0.4 + i / 5) % 1; m.position.set(0.95 + Math.sin(c * 2 + i) * 0.03, 1.05 + u * 0.5, -4.1); m.scale.setScalar(0.5 + u); m.material.opacity = 0.5 * (1 - u); }); P0(c, d, 0, 1.3, -4); },
  (c, d) => { open(D1, -4); air('#4a5268', 1.1, 0.95); arms(D1.a, -0.4, -0.4); arms(D1.m, -0.2, -0.9 + Math.sin(c * 2) * 0.08); nod(D1.a, 0.08, Math.sin(c * 1.3) * 0.08); D1.ar.forEach((g, i) => { g.position.x = (i ? 1 : -1) * Math.sin(c * 3) * 0.05; }); P0(c, d, 0, 1.45); at(HI, 0.6, 2.2, -3.5, (c - 0.5) / 0.2); at(PA, -0.6, 2.2, -3.5, (c - 1.5) / 0.2); },
  (c, d) => { open(D2, -4); air('#3a3450', 1.15, 0.95); D2.d.rotation.y = -ease(clamp((c - 0.4) / 1.2)) * 1.9; D2.gr.rotation.y = Math.sin(c * 0.8) * 0.06; nod(D2.m, 0, Math.sin(c * 1.1) * 0.05); rise(D2.p, c, 0, 1.0, -3.7, 0.8, 1.1, 0.9); P0(c, d, 0, 1.35); },
  (c, d) => { open(E1); air('#5a2c34', 1.15, 1.0); E1.s.forEach((g, i) => { g.scale.setScalar(0.001 + ease(clamp((c - 1.4 - i * 0.22) / 0.25))); g.rotation.z = Math.sin(c * 2 + i) * 0.12; }); rise(E1.p, c, 0, 0.9, -4.6, 2.6, 1.6, 1.3); P0(c, d, 0, 1.35); at(Y, 0, 2.1, -3.4, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#2c4a5a', 1.15, 1.05); E2.sl.userData.clap(c); E2.l.forEach((g, i) => { g.rotation.y = (i ? -0.35 : 0.35) + Math.sin(c * 1.1 + i) * 0.1; }); rise(E2.p, c, 0, 0.9, -4.8, 2.6, 1.6, 1.2); P0(c, d, 0, 1.35); },
  (c, d) => { open(F1, -4); air('#5a4038', 1.05, 0.8); arms(F1.m, -0.95); nod(F1.m, 0.12 - ease(clamp((c - 0.6) / 0.9)) * 0.14, Math.sin(c * 0.8) * 0.05); F1.bp.rotation.x = -0.35; P0(c, d, 0, 1.45); at(DR, 0, 2.24, -3.5, (c - 1.7) / 0.2); },
  (c, d) => { open(F2, -4); air('#5a6a90', 1.15, 0.85); F2.s.forEach((g, i) => { g.userData.h.rotation.x = 0.12 + Math.sin(c * 0.9 + i) * 0.06; g.scale.y = (i ? (i < 3 ? 0.98 : 0.95) : 1.12) * (1 + Math.sin(c * 1.6 + i) * 0.015); }); P0(c, d, 0, 1.2); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['事件を追う、訓練生', 'まさかの、相談相手', '未来の、捜査官', '突然の、大抜てき', 'いくつもの、扉の奥', '静かな、恐ろしさ', 'ヒントの、交換条件', 'のぞかれる、心', 'アカデミー賞、5部門', '二人の、名演', '天才の、博士', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '大きな事件を、追う訓練生。<br>たよる相手は、まさかの人物。'],
  [4.6, 9.0, 'それは、とらわれの身の<br>一人の、囚人だった。'],
  [9.2, 13.2, '主人公は、捜査官をめざす<br>優秀な、訓練生。'],
  [13.2, 17.0, 'ある日、とつぜん<br>難しい捜査に、加えられる。'],
  [17.2, 21.0, 'いくつもの、頑丈な扉。<br>その奥に、男はいる。'],
  [21.0, 25.0, 'ていねいで、頭がいい。<br>だからこそ、恐ろしい。'],
  [25.2, 29.0, 'ヒントを、くれる代わりに<br>男は、彼女の過去を聞きたがる。'],
  [29.0, 33.0, '事件を、追うはずが<br>心の奥を、のぞかれていく。'],
  [33.2, 37.4, '1991年の、アメリカ映画。<br>アカデミー賞で、主要5部門。'],
  [37.4, 41.8, 'ジョディ・フォスターと、<br>アンソニー・ホプキンス主演。'],
  [42.2, 45.6, '男は、天才的な精神科医。<br>その名は、レクター博士。'],
  [45.6, 49.0, 'タイトルは、ある動物たちが<br>「だまっている」という意味。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>羊たちの、沈黙。'],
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
    id: 'q303', v2: true, answer: '羊たちの沈黙',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 30310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '大きな事件を、追う訓練生': 'おおきなじけんを、おうくんれんせい', '相手は': 'あいては', '人物': 'じんぶつ', '身の一人の、囚人だった': 'みのひとりの、しゅうじんだった', '主人公は、捜査官をめざす優秀な、訓練生': 'しゅじんこうは、そうさかんをめざすゆうしゅうな、くんれんせい', 'ある日': 'あるひ', '難しい捜査に、加えられる': 'むずかしいそうさに、くわえられる', '頑丈な扉': 'がんじょうなとびら', 'その奥に、男は': 'そのおくに、おとこは', '頭がいい': 'あたまがいい', '恐ろしい': 'おそろしい', '代わりに男は、彼女の過去を聞きたがる': 'かわりにおとこは、かのじょのかこをききたがる', '事件を、追うはずが心の奥を': 'じけんを、おうはずがこころのおくを', '1991年の、アメリカ映画': 'せんきゅうひゃくきゅうじゅういちねんの、アメリカえいが', 'アカデミー賞で、主要5部門': 'アカデミーしょうで、しゅようごぶもん', 'ホプキンス主演': 'ホプキンスしゅえん', '男は、天才的な精神科医': 'おとこは、てんさいてきなせいしんかい', 'その名は、レクター博士': 'そのなは、レクターはかせ', 'ある動物たちが「だまっている」という意味': 'あるどうぶつたちが、だまっている、といういみ', '羊たちの、沈黙': 'ひつじたちの、ちんもく', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n大きな事件を追う、一人の訓練生。たよる相手は、まさかの人物。それは、とらわれの身の、一人の囚人だった。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', '洋画', 'サスペンス映画', '名作映画'],
  },
});
applyQuizCards({ answer: '羊たちの<br>沈黙', info: 'U-NEXT｜映画・118分', answerSize: 150 });
