import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #300 ダウンタイム（日本のドラマ・2026年9月17日配信・全8話。Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/dauntaimu（定額：Netflix）と Filmarks の作品ページの配信欄 filmarks.com/dramas/16793/22614（Netflix 見放題）で2026/12/27確認。
//   Filmarks 4.0・レビュー49,346件 filmarks.com/dramas/16793/22614）
// 確かめた事実（2026/12/27）：
//   ・about.netflix.com/ja/news/plastic-beauty：天才的なオペ技術で「命を救う」ことを信条としながら形成外科医から美容外科医へ転身する主人公と、「美しさを与えることで人を救う」カリスマ美容外科医の対立。
//     豪華絢爛な美容整形業界の裏で渦巻く、美と金への欲望。美容整形の光と闇を描く医療ヒューマンドラマ。ダウンタイムはサナギが殻を破って蝶に生まれ変わるまでの大事な時間。主演 松岡茉優・共演 仲里依紗
//   ・Filmarks のあらすじ・エピソード：緊急オペが原因で勤務していた大学病院を去る。1話で手術室での決断がスキャンダルとして報じられる。カリスマ美容外科医が主人公をスカウトする
// 構成：1 命を救ったのに病院を去る・報じられる → 2 手術の天才・スカウト → 3 きらびやかな職場・裏のお金と欲望 → 4 院長との対立・信念のちがい
//   → 5 2026年の日本のドラマ・美容整形・出演 → 6 決め手：美を追う人の光と闇・手術のあと回復するまでの期間
// 主人公の過去・2人の秘密・最後は言わない。人物名は出さない。俳優の見た目・ポスターの絵・ロゴは使わない
const S = quizStage({ bg: '#dfe6ea', floor: '#b8c4ca', fogNear: 30, fogFar: 120 });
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
const DOC = LADY('#f4f7fa', { hair: '#2a201e', pants: '#4a5a70' }), BOSS = LADY('#b8305a', { hair: '#6a3a28', pants: '#b8305a' }), NURSE = LADY('#9ad0d8', { hair: '#4a342a', pants: '#9ad0d8' });
const doc = (x, z, ry) => { const p = pp(DOC, x, z, ry); bx(0.16, 0.34, 0.02, '#5a8ab0', 0, 1.31, 0.145, 0, p); for (const s of [-1, 1]) bx(0.05, 0.36, 0.03, '#ffffff', s * 0.1, 1.3, 0.155, 0, p).rotation.z = s * 0.2; bx(0.1, 0.12, 0.02, '#e6b450', 0.17, 1.12, 0.15, 0, p); return p; };
const boss = (x, z, ry) => { const p = pp(BOSS, x, z, ry, 0.1); for (let i = 0; i < 5; i++) sph(0.03, '#fff6e0', -0.12 + i * 0.06, 1.44 - Math.sin(i / 4 * Math.PI) * 0.06, 0.15, p); for (const s of [-1, 1]) sph(0.04, gl(GOLD), s * 0.25, 0.1, 0.08, p.userData.head); return p; };
const HOLE = T('なぜ…？', '#ffffff', INK, 0.64), SC = T('スカウト', GOLD, INK, 0.7), VS = T('対立', '#e24050', '#ffffff', 0.7), LA = T('命', '#3a78d0', '#ffffff', 0.6, 100), LB = T('美', '#d8407a', '#ffffff', 0.6, 100), Y = T('2026', GOLD, INK, 0.95, 110);
const A1 = set(() => { room(7, 12, '#eef3f5', '#c4d0d6', -10); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { bx(0.06, 2.2, 1.1, '#9ac0c8', s * 3.3 * 0.55, 1.1, -5 - i * 1.8); bx(0.07, 0.4, 0.4, gl('#ffffff'), s * 1.79, 1.6, -5 - i * 1.8); } for (const s of [-1, 1]) bx(0.1, 6, 8, '#e4ecef', s * 1.88, 3, -7.4); for (let i = 0; i < 4; i++) bx(1.2, 0.05, 0.3, gl('#ffffff'), 0, 3.4, -4.4 - i * 1.5); bx(0.9, 2.2, 0.06, gl('#d8f0ff'), 0, 1.1, -9.8); bx(1.5, 0.34, 0.06, '#3a9a8a', 0, 2.6, -9.7); bx(0.24, 0.07, 0.02, gl('#ffffff'), 0, 2.6, -9.65); bx(0.07, 0.24, 0.02, gl('#ffffff'), 0, 2.6, -9.65); const a = doc(-0.1, -3.7, 0.1); const b = grp(0, 1.0, 0.42, 0, a); bx(0.56, 0.36, 0.38, '#c8955c', 0, 0, 0, 0, b); bx(0.12, 0.36, 0.39, '#e4c08a', 0, 0, 0, 0, b); bx(0.1, 0.3, 0.04, '#3a78d0', -0.16, 0.26, 0, 0, b); bx(0.16, 0.24, 0.04, '#f4f0e6', 0.12, 0.24, 0.05, 0, b); sph(0.1, '#5aa85a', 0.0, 0.3, -0.08, b); const n = [pp(NURSE, -1.15, -5.6, 0.7), pp(NURSE, -0.72, -6.1, 0.2), pp(MAN('#e8eef2', { hair: '#5a4a40' }), 1.12, -5.8, -0.7)]; lamp('#ffffff', 7, 6, 0, 2.4, -1.8); return { a, n }; });
const A2 = set(() => { back('#28304a', '#3a4462'); const a = doc(0, -4.4); const m = []; for (let i = 0; i < 5; i++) { const g = grp(-0.62 + i * 0.31, 1.02, -3.5); const s = cyl(0.03, 0.03, 0.5, '#22242c', 0, -0.2, 0, g, 8); s.rotation.x = 0.5; sph(0.075, ['#e24050', '#3a78d0', '#22242c', '#e6b450', '#3aa070'][i], 0, 0.06, -0.1, g); m.push(g); } const r = [[-1.02, -3.6, 2.3], [1.02, -3.6, -2.3], [-1.3, -4.6, 1.7], [1.3, -4.6, -1.7]].map(([x, z, ry], i) => { const p = who(MAN(['#5a6478', '#7a5a50', '#4a6a60', '#6a5a78'][i], { hair: ['#2a2220', '#4a3a30'][i % 2] }), x, z, ry); const k = grp(0, 1.55, 0.42, 0, p); bx(0.34, 0.24, 0.16, '#1a1c22', 0, 0, 0, 0, k); const l = cyl(0.09, 0.09, 0.14, '#3a3e48', 0, 0, 0.12, k); l.rotation.x = Math.PI / 2; arms(p, -1.5); return p; }); const f = [[-1.0, 1.75, -5.2], [0.95, 1.85, -5.2], [-0.5, 2.15, -5.6], [0.55, 2.2, -5.6]].map(([x, y, z]) => { const g = grp(x, y, z); for (let i = 0; i < 4; i++) { const q = bx(0.7, 0.05, 0.01, gl('#ffffff'), 0, 0, 0, 0, g); q.rotation.z = i * Math.PI / 4; } sph(0.12, gl('#fffbe8'), 0, 0, 0, g); return g; }); return { a, m, r, f }; });
const B1 = set(() => { back('#2c5a62', '#3a6e76'); const l = grp(0, 2.35, -4.0); cyl(0.55, 0.62, 0.12, '#d8e0e4', 0, 0, 0, l, 32); for (let i = 0; i < 6; i++) { const q = cyl(0.13, 0.13, 0.03, gl('#fffbe0'), Math.cos(i * 1.047) * 0.34, -0.07, Math.sin(i * 1.047) * 0.34, l); } cyl(0.13, 0.13, 0.03, gl('#fffbe0'), 0, -0.07, 0, l); bx(1.7, 0.7, 0.8, '#8ab8c0', 0, 0.4, -3.6); bx(1.8, 0.24, 0.86, '#d0ecf0', 0, 0.86, -3.6); const a = doc(0, -4.5); bx(0.44, 0.2, 0.05, '#a8e0e8', 0, 0.1, 0.2, 0, a.userData.head); bx(0.47, 0.17, 0.45, '#6ab8c4', 0, 0.5, 0, 0, a.userData.head); const h = [pp(NURSE, -0.95, -4.4, 0.8), pp(NURSE, 0.95, -4.4, -0.8)]; h.forEach(p => { bx(0.44, 0.2, 0.05, '#ffffff', 0, 0.1, 0.2, 0, p.userData.head); }); const k = grp(0, 1.2, -3.7); const w = bx(0.03, 0.26, 0.03, '#f0f4f8', 0, 0, 0, 0, k); w.rotation.z = -0.5; const mo = grp(1.05, 1.75, -5.4); bx(0.72, 0.5, 0.06, '#10202a', 0, 0, 0, 0, mo); const pl = []; for (let i = 0; i < 14; i++) pl.push(bx(0.045, 0.03, 0.02, gl('#5aff9a'), -0.3 + i * 0.046, 0, 0.04, 0, mo)); return { a, h, l, k, pl }; });
const B2 = set(() => { bx(30, 18, 0.2, gl('#f0b090'), 0, 5, -20); bx(80, 0.05, 40, '#a88878', 0, 0.02, -14); city(-13, [3.4, 4.6, 3.0, 5.0, 3.8, 4.4, 3.2], ['#a87a80', '#b88a80', '#98707c'], '#ffe8b0', 1.0); const v = car('#f0ece4', 0.95, -6.4, -0.5); const a = doc(-0.66, -3.8, 0.75), b = boss(0.62, -3.8, -0.75); const k = grp(0.02, 1.22, -3.5); bx(0.36, 0.22, 0.02, '#fffdf6', 0, 0, 0, 0, k); bx(0.2, 0.03, 0.01, GOLD, 0, 0.04, 0.015, 0, k); bx(0.26, 0.018, 0.01, '#8a8a94', 0, -0.04, 0.015, 0, k); return { a, b, k }; });
const C1 = set(() => { room(7, 9, '#f6e6dc', '#e8d4c4', -7); for (const s of [-1, 1]) { cyl(0.2, 0.2, 5, '#fffaf2', s * 1.35, 2.5, -5.6); cyl(0.27, 0.27, 0.14, GOLD, s * 1.35, 0.1, -5.6); for (let r = 0; r < 2; r++) cyl(0.22, 0.22, 0.05, GOLD, s * 1.35, 1.2 + r * 1.2, -5.6); } const ch = grp(0, 2.15, -5.0); ring(0.55, 0.035, GOLD, 0, 0, 0, ch).rotation.x = Math.PI / 2; ring(0.32, 0.03, GOLD, 0, 0.22, 0, ch).rotation.x = Math.PI / 2; cyl(0.02, 0.02, 2, GOLD, 0, 1.0, 0, ch); const cr = []; for (let i = 0; i < 14; i++) { const t = i * 0.449; cr.push(sph(0.05, gl('#fff6d8'), Math.cos(t) * 0.55, -0.1, Math.sin(t) * 0.55, ch)); } bx(1.5, 0.95, 0.5, '#ffffff', 0, 0.5, -4.7); bx(1.6, 0.06, 0.6, GOLD, 0, 1.0, -4.7); const r = [pp(LADY('#f0d8dc', { hair: '#4a2c20' }), -0.35, -5.2, 0.1), pp(LADY('#f0d8dc', { hair: '#2a2020' }), 0.35, -5.2, -0.1)]; for (const s of [-1, 1]) { cyl(0.13, 0.09, 0.4, '#e8c8b8', s * 0.98, 0.95, -4.0); bx(0.34, 0.76, 0.34, '#fffaf2', s * 0.98, 0.38, -4.0); for (let i = 0; i < 9; i++) sph(0.1, ['#f08aa8', '#ffffff', '#f8b8c8'][i % 3], s * 0.98 + Math.cos(i * 2.4) * 0.16, 1.28 + (i % 3) * 0.1, -4.0 + Math.sin(i * 2.4) * 0.14); } const p = dots(18, ['#fff0c0', '#ffffff']); return { ch, cr, r, p }; });
const C2 = set(() => { room(7, 9, '#3a2438', '#2a1c2c', -6); table(0, -3.8, 1.5, 0.8, '#5a3a4a', 0.92); const m = []; for (let i = 0; i < 9; i++) { const g = grp(-0.46 + (i % 3) * 0.46, 1.02 + Math.floor(i / 3) * 0.13, -3.75 - (i % 2) * 0.06); bx(0.4, 0.11, 0.24, '#e8e0c4', 0, 0, 0, 0, g); bx(0.1, 0.115, 0.245, '#7aa060', 0, 0, 0, 0, g); m.push(g); } const s = [[-0.85, -4.6, 0.5], [0, -5.1, 0], [0.85, -4.6, -0.5]].map(([x, z, r]) => { const p = shade(who({ ...DARK, skin: '#140c18', hair: '#140c18', shirt: '#140c18', pants: '#140c18' }, x, z, r)); for (const k of [-1, 1]) bx(0.06, 0.03, 0.01, gl('#ffd860'), k * 0.09, 0.27, 0.2, 0, p.userData.head); return p; }); const c = Array.from({ length: 10 }, (_, i) => { const q = cyl(0.07, 0.07, 0.02, gl(GOLD), 0, 0, 0); return q; }); lamp('#ffe0c0', 9, 7, 0, 2.6, -2.6); return { m, s, c }; });
const D1 = set(() => { room(7, 9, '#e8d0d8', '#d8bcc4', -6); bx(3.0, 6, 0.05, '#c0d8ea', -1.5, 3, -5.88); const a = doc(-0.58, -3.7, 0.95), b = boss(0.58, -3.7, -0.95); const z = []; for (let i = 0; i < 5; i++) { const q = bx(0.07, 0.26, 0.03, gl('#ffd040'), (i % 2 ? 0.05 : -0.05), 1.95 - i * 0.2, -3.9); q.rotation.z = i % 2 ? 0.6 : -0.6; z.push(q); } return { a, b, z }; });
const D2 = set(() => { back('#4a4470', '#5a5480'); const g = grp(0, 0, -4.0); cyl(0.3, 0.38, 0.1, GOLD, 0, 0.72, 0, g, 28); cyl(0.04, 0.05, 1.2, GOLD, 0, 1.3, 0, g); sph(0.08, GOLD, 0, 1.94, 0, g); const b = grp(0, 1.88, 0, 0, g); bx(1.7, 0.05, 0.05, GOLD, 0, 0, 0, 0, b); const w = [-1, 1].map(s => { const p = grp(s * 0.82, 0, 0, 0, b); for (const k of [-1, 1]) { const q = bx(0.012, 0.56, 0.012, '#fff0c0', k * 0.14, -0.27, 0, 0, p); q.rotation.z = k * 0.5; } cyl(0.32, 0.2, 0.07, GOLD, 0, -0.56, 0, p, 28); return p; }); heart(0.2, '#e24050', 0, -0.32, 0, w[0]); const mi = grp(0, -0.32, 0, 0, w[1]); const f = cyl(0.17, 0.17, 0.04, '#d8407a', 0, 0.05, 0, mi, 28); f.rotation.x = Math.PI / 2; disc(0.135, gl('#e8f8ff'), 0, 0.05, 0.026, mi); bx(0.05, 0.16, 0.04, '#d8407a', 0, -0.17, 0, 0, mi); const p = dots(14, ['#ffe8b0', '#ffc8e0']); return { b, w, p }; });
const E1 = set(() => { back('#e8b8c4', '#f0ccd4'); const m = grp(0, 1.35, -4.0); const fr = cyl(0.66, 0.66, 0.08, GOLD, 0, 0, 0, m, 44); fr.rotation.x = Math.PI / 2; disc(0.56, gl('#dff4fc'), 0, 0, 0.05, m); const h1 = bx(0.1, 0.62, 0.01, gl('#ffffff'), -0.18, 0.05, 0.06, 0, m); h1.rotation.z = -0.5; const h2 = bx(0.05, 0.5, 0.01, gl('#ffffff'), 0.02, 0, 0.06, 0, m); h2.rotation.z = -0.5; for (let i = 0; i < 14; i++) sph(0.045, gl('#fffbe0'), Math.cos(i * 0.449) * 0.66, Math.sin(i * 0.449) * 0.66, 0.06, m); bx(1.9, 0.1, 0.8, '#ffffff', 0, 0.62, -3.8); for (const [x, c, h] of [[-0.75, '#d8407a', 0.3], [-0.52, '#ffffff', 0.22], [0.55, '#e6b450', 0.26], [0.78, '#a86ab8', 0.34]]) { cyl(0.08, 0.08, h, c, x, 0.67 + h / 2, -3.65); cyl(0.05, 0.05, 0.08, GOLD, x, 0.71 + h, -3.65); } const p = dots(18, ['#ffffff', '#fff0c0']); return { m, p }; });
const E2 = set(() => { back('#4a3a6a', '#5a4a7a'); const l = [-1, 1].map(s => { const q = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.4, 28, 1, true), new THREE.MeshBasicMaterial({ color: s < 0 ? '#bfe4ff' : '#ffc4dc', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); add(q, s * 0.52, 1.9, -4.1); cyl(0.5, 0.54, 0.16, s < 0 ? '#7ab0d8' : '#d87aa0', s * 0.52, 0.66, -4.1, G, 32); bx(1.0, 0.6, 0.6, '#3a2c58', s * 0.52, 0.3, -4.1); const st = grp(s * 0.52, 1.18, -4.1); for (let i = 0; i < 5; i++) { const c = cone(0.12, 0.34, gl(GOLD), Math.sin(i * 1.257) * 0.17, Math.cos(i * 1.257) * 0.17, 0, 4, st); c.rotation.z = -i * 1.257; } sph(0.17, gl(GOLD), 0, 0, 0, st).scale.z = 0.5; return st; }); const sl = slate(0, 1.82, -4.4, 0); const p = dots(16, ['#ffe8b0', '#ffffff']); return { l, sl, p }; });
const F1 = set(() => { bx(7, 9, 0.2, '#f8dce4', -3.5, 3, -7); bx(7, 9, 0.2, '#241828', 3.5, 3, -7); bx(20, 0.05, 30, '#f0c8d4', -10, 0.02, -10); bx(20, 0.05, 30, '#1c1220', 10, 0.02, -10); const a = pp(LADY('#ffffff', { hair: '#6a4030', pants: '#f0a0b8' }), -0.62, -3.9, 0.35, 0.12); const b = shade(who({ ...DARK, skin: '#4a3850', hair: '#120a16', shirt: '#2c1e34', pants: '#2c1e34', long: true, skirt: true }, 0.62, -3.9, -0.35)); const fr = grp(0, 1.2, -3.95); bx(0.07, 2.1, 0.09, GOLD, 0, 0, 0, 0, fr); const p = dots(9, ['#ffffff', '#ffd060']); const q = Array.from({ length: 6 }, () => bx(0.1, 0.1, 0.01, '#4a3458', 0, 0, 0)); return { a, b, p, q }; });
const F2 = set(() => { back('#7ac0b8', '#8accc4'); const c = grp(-0.42, 1.38, -4.0, 0.12); bx(1.0, 1.0, 0.05, '#ffffff', 0, 0, 0, 0, c); bx(1.0, 0.2, 0.06, '#e24050', 0, 0.44, 0, 0, c); const k = []; for (let i = 0; i < 12; i++) { const x = -0.36 + (i % 4) * 0.24, y = 0.18 - Math.floor(i / 4) * 0.25; bx(0.19, 0.19, 0.01, '#e4eef0', x, y, 0.03, 0, c); const o = ring(0.065, 0.018, '#e24050', x, y, 0.045, c); k.push(o); } const p = pp(LADY('#f4e8f0', { hair: '#5a3a30', pants: '#a8c8e8' }), 0.66, -3.8, -0.25, 0.11); bx(0.46, 0.13, 0.44, '#ffffff', 0, 0.42, 0, 0, p.userData.head); bx(0.12, 0.09, 0.02, '#f8e0b0', 0.08, 0.13, 0.2, 0, p.userData.head).rotation.z = 0.2; p.scale.setScalar(0.86); const d = dots(12, ['#ffffff', '#fff0c0']); return { c, k, p, d }; });
const TT = mark('手術のあとの期間', PAPER, { w: 920, h: 160, size: 92, color: INK, sx: 1.9 });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#eef3f5', 1.1, 1.05); arms(A1.a, -1.15); nod(A1.a, 0.18, Math.sin(c * 1.1) * 0.1); poseWalk(A1.a, c * 3.2, 0.35); arms(A1.a, -1.15); A1.a.position.z = -4.0 + c * 0.08; A1.n.forEach((p, i) => { nod(p, 0.05, Math.sin(c * 2 + i) * 0.25); arms(p, i % 2 ? -0.3 : -1.7, -0.3); }); P0(c, d, 0, 1.4, -4); at(HOLE, 0.62, 2.12, -3.4, c < 0.01 ? 0 : (c - 2.1) / 0.2); },
  (c, d) => { open(A2, -4); air('#28304a', 1.1, 0.95); nod(A2.a, 0.22, Math.sin(c * 1.3) * 0.2); arms(A2.a, -0.2); A2.r.forEach((p, i) => { p.position.y = Math.abs(Math.sin(c * 2.4 + i)) * 0.02; }); A2.f.forEach((g, i) => { const u = (c * 1.7 + i * 0.37) % 1; g.scale.setScalar(u < 0.3 ? 0.25 + 1.0 * Math.sin(u / 0.3 * Math.PI) : 0.001); }); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(B1, -4); air('#2c5a62', 1.15, 1.0); arms(B1.a, -1.0 + Math.sin(c * 5) * 0.05, -0.95); nod(B1.a, 0.3, Math.sin(c * 1.2) * 0.06); B1.k.position.x = 0.12 + Math.sin(c * 5) * 0.03; B1.h.forEach((p, i) => { nod(p, 0.25, 0); arms(p, i ? -0.3 : -0.8, i ? -0.8 : -0.3); }); B1.pl.forEach((m, i) => { const u = (c * 1.2 - i / 14 + 2) % 1; m.position.y = u < 0.12 ? 0.16 * Math.sin(u / 0.12 * Math.PI) : u < 0.2 ? -0.08 : 0; }); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(B2, -4); air('#f0b090', 1.15, 1.1); arms(B2.a, -0.15); nod(B2.a, 0.05, Math.sin(c * 1.4) * 0.08); arms(B2.b, -1.25, -0.2); nod(B2.b, -0.03, 0.05); B2.k.position.x = 0.12 - ease(clamp((c - 0.3) / 0.8)) * 0.12; B2.k.rotation.z = Math.sin(c * 2) * 0.05; P0(c, d, 0, 1.45, -4); at(SC, 0, 2.2, -3.4, (c - 1.0) / 0.2); },
  (c, d) => { open(C1, -4); air('#f6e6dc', 1.1, 1.1); C1.ch.rotation.y = c * 0.35; spr(C1.cr, c); C1.r.forEach((p, i) => { nod(p, 0.12 + Math.max(0, Math.sin(c * 1.6)) * 0.25, 0); arms(p, -0.5); }); rise(C1.p, c, 0, 0.8, -4.2, 2.6, 1.7, 1.2); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(C2, -4); air('#3a2438', 1.15, 0.85); C2.s.forEach((p, i) => { nod(p, 0.12, Math.sin(c * 1.4 + i * 2) * 0.25); arms(p, -0.9 + Math.sin(c * 2 + i) * 0.12, -0.7); }); fall(C2.c, c, 0, 1.4, 2.4, -3.7, 1.6, 0.35); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(D1, -4); air('#e0d4dc', 1.1, 1.05); const k = Math.sin(c * 5) * 0.12; arms(D1.a, -1.2 + k, -0.2); arms(D1.b, -0.2, -1.2 - k); nod(D1.a, 0.05 + k * 0.4, 0); nod(D1.b, 0.05 - k * 0.4, 0); D1.z.forEach((m, i) => { m.scale.setScalar(0.85 + 0.3 * Math.abs(Math.sin(c * 6 + i))); }); P0(c, d, 0, 1.45); at(VS, 0, 2.24, -3.3, (c - 0.8) / 0.2); },
  (c, d) => { open(D2, -4); air('#4a4470', 1.2, 1.05); const r = Math.sin(c * 1.7) * 0.16; D2.b.rotation.z = r; D2.w.forEach(p => { p.rotation.z = -r; }); rise(D2.p, c, 0, 0.9, -4.8, 2.6, 1.6, 1.2); P0(c, d, 0, 1.4, -4); at(LA, -0.72, 2.2, -3.6, (c - 0.6) / 0.2); at(LB, 0.72, 2.2, -3.6, (c - 1.4) / 0.2); },
  (c, d) => { open(E1); air('#e8b8c4', 1.1, 1.05); E1.m.rotation.y = Math.sin(c * 1.1) * 0.22; rise(E1.p, c, 0, 0.8, -4.6, 2.6, 1.7, 1.3); P0(c, d, 0, 1.4); at(Y, 0, 2.24, -3.3, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#4a3a6a', 1.2, 1.05); E2.l.forEach((g, i) => { g.rotation.y = c * 1.4 + i; }); E2.sl.userData.clap(c); rise(E2.p, c, 0, 0.9, -4.7, 2.6, 1.6, 1.2); P0(c, d, 0, 1.45); },
  (c, d) => { open(F1, -4); air('#8a6a80', 1.2, 1.1); arms(F1.a, -0.4 + Math.sin(c * 2) * 0.1, -2.2); nod(F1.a, -0.06, Math.sin(c * 1.3) * 0.1); arms(F1.b, -0.2); nod(F1.b, 0.35, 0); rise(F1.p, c, -0.66, 0.9, -4.4, 0.9, 1.5, 1.4); fall(F1.q, c, 0.7, 0.4, 2.4, -4.4, 0.9, 0.2); P0(c, d, 0, 1.45); },
  (c, d) => { open(F2); air('#7ac0b8', 1.15, 1.05); F2.k.forEach((m, i) => { m.scale.setScalar(0.001 + ease(clamp((c - 0.3 - i * 0.2) / 0.2))); }); nod(F2.p, 0.02, Math.sin(c * 1.3) * 0.15); arms(F2.p, -2.4, -0.2); rise(F2.d, c, 0, 0.9, -4.6, 2.6, 1.6, 1.2); P0(c, d, 0, 1.35); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['病院を、去る医師', 'ニュースに、なった手術', '手術の、天才', '思いがけない、誘い', 'きらびやかな、職場', '裏で、うごめくもの', '正反対の、二人', 'ぶつかる、信念', '2026年の日本のドラマ', 'ダブル主演の、二人', '美しさの、光と闇', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '人の命を、救ったはずの医師が<br>なぜか、病院を去ることに。'],
  [4.6, 9.0, '緊急の手術での、決断が<br>大きなニュースに、なったのだ。'],
  [9.2, 13.2, '主人公は、手術の天才。<br>信念は、命を救うこと。'],
  [13.2, 17.0, 'そこへ、思いがけない相手から<br>スカウトの、声がかかる。'],
  [17.2, 21.0, '新しい職場は、豪華で<br>きらびやかな、世界。'],
  [21.0, 25.0, 'けれど、その裏では<br>お金と欲望が、渦巻いていた。'],
  [25.2, 29.0, '院長は、カリスマの女性医師。<br>二人は、激しく対立する。'],
  [29.0, 33.0, '「命を救う」と、「美で救う」。<br>正しいのは、どっちなのか。'],
  [33.2, 37.4, '2026年の、日本のドラマ。<br>舞台は、美容整形の世界。'],
  [37.4, 41.8, '出演は、松岡茉優と、<br>仲里依紗。'],
  [42.2, 45.6, '描かれるのは、美しさを求める<br>人たちの、光と闇。'],
  [45.6, 49.0, 'タイトルは、手術のあとの<br>「回復するまでの期間」のこと。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ダウンタイム。'],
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
    id: 'q300', v2: true, answer: 'ダウンタイム',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'tension', seed: 30010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '人の命を、救ったはずの医師が': 'ひとのいのちを、すくったはずのいしが', '病院を去ることに': 'びょういんをさることに', '緊急の手術での、決断が大きな': 'きんきゅうのしゅじゅつでの、けつだんがおおきな', '主人公は、手術の天才': 'しゅじんこうは、しゅじゅつのてんさい', '信念は、命を救うこと': 'しんねんは、いのちをすくうこと', '思いがけない相手から': 'おもいがけないあいてから', '声が': 'こえが', '新しい職場は、豪華で': 'あたらしいしょくばは、ごうかで', '世界。': 'せかい。', 'その裏ではお金と欲望が、渦巻いて': 'そのうらではおかねとよくぼうが、うずまいて', '院長は、カリスマの女性医師': 'いんちょうは、カリスマのじょせいいし', '二人は、激しく対立する': 'ふたりは、はげしくたいりつする', '「命を救う」と、「美で救う」': 'いのちをすくう、と、びですくう', '正しい': 'ただしい', '2026年の、日本の': 'にせんにじゅうろくねんの、にほんの', '舞台は、美容整形の': 'ぶたいは、びようせいけいの', '出演は、松岡茉優と、仲里依紗': 'しゅつえんは、まつおかまゆと、なかりいさ', '描かれるのは、美しさを求める人たちの、光と闇': 'えがかれるのは、うつくしさをもとめるひとたちの、ひかりとやみ', '手術のあとの「回復するまでの期間」のこと': 'しゅじゅつのあとの、かいふくするまでのきかんのこと', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\n人の命を救ったはずの医師が、なぜか病院を去ることに。緊急の手術での決断が、大きなニュースになったのだ。そこへ、思いがけない相手からスカウトの声がかかる。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'ドラマ好きな人と繋がりたい', '日本ドラマ', '医療ドラマ'],
  },
});
applyQuizCards({ answer: 'ダウン<br>タイム', info: 'Netflix｜ドラマ・全8話', answerSize: 150 });
