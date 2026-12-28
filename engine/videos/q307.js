import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #307 孤狼の血（映画・日本・2018年5月12日公開・126分・R15+。Hulu・Prime Video・Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/gu-lang-noxie（定額：Amazon Prime Video・Hulu・Netflix・U-NEXT）と Filmarks の配信欄で2026/12/28確認。
//   Filmarks 4.0・レビュー102,536件 filmarks.com/movies/72802）
// 確かめた事実（2026/12/28）：
//   ・eiga.com/movie/86671/：広島の架空都市・呉原。柚月裕子の小説を映画化。昭和63年、地場の組織と新たに進出した組織の抗争がくすぶるなか、金融会社の社員が失踪。配属された新人刑事が、癒着を噂されるベテラン刑事と捜査にあたり、この失踪を契機に抗争が激化する。
//     第42回日本アカデミー賞 最優秀主演男優賞 役所広司・最優秀助演男優賞 松坂桃李
// 構成：1 消えた社員・大きな争いのきっかけ → 2 新人刑事・黒いうわさの先輩 → 3 昭和の終わり・にらみ合う二つの組織 → 4 先輩のやり方・ゆれる新人 → 5 2018年の日本映画・受賞 → 6 決め手：広島の架空の町と原作・一匹のオオカミ
// 先輩の秘密・だれがどうなるか・結末は言わない。人物名と町の名前は出さない。血・銃・暴力の場面・ポスターの構図・ロゴは使わない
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
const NEW = MAN('#3a4a78', { hair: '#1c1a1e', pants: '#2c3860' }), OLD = MAN('#b89868', { hair: '#3a3634', pants: '#5a4a3c', skin: '#dcae88' });
const rook = (x, z, ry) => suit(pp(NEW, x, z, ry, 0.08), '#8a2a38');
const vet = (x, z, ry) => { const p = pp(OLD, x, z, ry, 0.11); bx(0.18, 0.4, 0.02, '#7a2c34', 0, 1.27, 0.145, 0, p); for (const s of [-1, 1]) { const q = bx(0.1, 0.34, 0.03, '#d8bc8c', s * 0.13, 1.33, 0.15, 0, p); q.rotation.z = s * 0.25; } fedora(p, '#6a5844', '#3a2e24'); bx(0.36, 0.07, 0.02, '#1a1a20', 0, 0.27, 0.215, 0, p.userData.head); bx(0.2, 0.05, 0.02, '#3a3634', 0, 0.17, 0.2, 0, p.userData.head); return p; };
const thug = (x, z, ry, c) => { const p = who({ skin: '#8a6a58', hair: '#14121a', shirt: c, pants: c }, x, z, ry); shade(p); bx(0.34, 0.07, 0.02, '#0c0c12', 0, 0.27, 0.2, 0, p.userData.head); return p; };
const desk = (x, z, w = 1.3, par = G) => { const g = grp(x, 0, z, 0, par); bx(w, 0.07, 0.62, '#9aa0a4', 0, 0.8, 0, 0, g); bx(w, 0.68, 0.05, '#7c848a', 0, 0.44, 0.24, 0, g); for (const s of [-1, 1]) bx(0.05, 0.78, 0.58, '#7c848a', s * (w / 2 - 0.03), 0.4, 0, 0, g); return g; };
const dial = (x, y, z, par = G) => { const g = grp(x, y, z, 0, par); bx(0.34, 0.14, 0.28, '#1c1e24', 0, 0.07, 0, 0, g); const q = cyl(0.1, 0.1, 0.03, '#e8e8e8', 0, 0.15, 0.03, g, 24); q.rotation.x = 0.35; const h = grp(0, 0.24, -0.06, 0, g); bx(0.42, 0.05, 0.06, '#1c1e24', 0, 0, 0, 0, h); for (const s of [-1, 1]) bx(0.09, 0.08, 0.1, '#1c1e24', s * 0.18, -0.03, 0, 0, h); g.userData.h = h; return g; };
const A1 = set(() => { room(8, 9, '#b8a888', '#6a5c4c', -5.8); bx(1.5, 1.05, 0.05, gl('#f0b070'), -0.55, 1.95, -5.68); for (let i = 0; i < 9; i++) bx(1.5, 0.03, 0.05, '#d8c8a8', -0.55, 1.5 + i * 0.11, -5.62); const ck = clockFace(0.24, 0.85, 2.05, -5.6); desk(0.15, -4.3, 1.7); const ch = grp(0.15, 0, -4.95); bx(0.56, 0.6, 0.08, '#3a5a6a', 0, 1.12, 0, 0, ch); bx(0.56, 0.08, 0.5, '#3a5a6a', 0, 0.6, 0.2, 0, ch); cyl(0.04, 0.04, 0.5, '#4a4c54', 0, 0.3, 0.1, ch); const ph = dial(-0.4, 0.84, -4.2); const pp1 = [0, 1, 2].map(i => bx(0.32, 0.02, 0.22, '#f8f4e8', 0.45 + (i % 2) * 0.03, 0.85 + i * 0.022, -4.25, i * 0.12)); const mug = cyl(0.06, 0.05, 0.12, '#e8e0d0', 0.05, 0.9, -4.15); const st = smoke(5, '#ffffff', 0.4); const jk = grp(0.15, 1.18, -4.88); bx(0.62, 0.5, 0.05, '#4a5068', 0, 0.02, 0, 0, jk); for (const s of [-1, 1]) bx(0.13, 0.42, 0.06, '#424860', s * 0.33, -0.06, 0.02, 0, jk); const w = pp(LADY('#c87a70', { pants: '#4a4458' }), -0.95, -5.0, 0.6); lamp('#ffd8a0', 5, 6, 0, 2.2, -2.8); return { ck, ph, st, ch, jk, w }; });
const QA = T('いない…？', '#ffffff', INK, 0.6);
const A2 = set(() => { bx(30, 18, 0.2, gl('#48283a'), 0, 5, -20); bx(80, 0.05, 40, '#5a3444', 0, 0.02, -14); const D = []; for (let i = 0; i < 9; i++) { const u = i / 8, g = grp(-1.05 + u * 2.0, 0.06, -3.7 - u * 2.6, 0.92); const h = 0.5 + u * 1.5, q = grp(0, 0, 0, 0, g); bx(0.12 + u * 0.1, h, 0.3 + u * 0.7, i ? ['#e8dcc8', '#c83848', '#e6b450'][i % 3] : '#ffffff', 0, h / 2, 0, 0, q); q.userData.h = h; D.push(q); } city(-14, [1.6, 2.2, 1.8, 2.6, 2.0, 2.4, 1.6], ['#6a3a4c', '#5c3244'], '#ffc890', 1.1); lamp('#ffb0a0', 5, 8, 0, 2.6, -2.6); return { D }; });
const B1 = set(() => { room(8, 9, '#a8b0a8', '#6c706c', -5.8); for (let i = 0; i < 3; i++) { bx(0.62, 1.9, 0.4, '#8a948e', -1.15 + i * 0.66, 0.95, -5.5); for (let r = 0; r < 3; r++) bx(0.5, 0.02, 0.02, '#5a645e', -1.15 + i * 0.66, 0.5 + r * 0.55, -5.28); } bx(0.9, 0.65, 0.04, '#f4f4ee', 0.95, 1.85, -5.66); for (let i = 0; i < 4; i++) bx(0.6 - (i % 2) * 0.2, 0.03, 0.02, '#5a6a80', 0.9, 2.05 - i * 0.12, -5.63); const r = rook(0, -3.9, 0); const b = grp(0, 0.98, 0.42, 0, r); bx(0.62, 0.34, 0.36, '#c89860', 0, 0, 0, 0, b); bx(0.56, 0.02, 0.3, '#a87840', 0, 0.17, 0, 0, b); bx(0.16, 0.24, 0.05, '#3a78d0', -0.14, 0.24, 0, 0.2, b); cyl(0.05, 0.05, 0.2, '#50a070', 0.12, 0.24, 0, b); bx(0.05, 0.3, 0.05, GOLD, 0.02, 0.24, -0.06, 0, b); return { r, b }; });
const B2 = set(() => { back('#4a3c4c', '#3a3040'); const sh = Array.from({ length: 7 }, (_, i) => bx(3.2, 0.05, 0.02, gl('#c89868', 0.5), 0, 0.9 + i * 0.22, -6.7)); const v = vet(0.45, -3.85, -0.2), r = rook(-0.62, -4.7, 0.35); const sm = smoke(12, '#d8d0d8', 0.35); bx(0.03, 0.03, 0.16, '#ffffff', 0.06, 0.13, 0.27, 0.3, v.userData.head); const tip = sph(0.022, gl('#ff7030'), 0.085, 0.13, 0.35, v.userData.head); lamp('#ffc890', 6, 6, 0.6, 2.2, -2.4); return { v, r, sm }; });
const C1 = set(() => { bx(30, 18, 0.2, gl('#f0a060'), 0, 5, -24); disc(1.5, gl('#ffe0a0'), 0.1, 2.6, -23); bx(80, 0.05, 50, '#6a5450', 0, 0.02, -20); bx(1.7, 0.03, 18, '#80685e', 0, 0.06, -11); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -4.8 - i * 1.7, x = s * 1.55, c = [['#a8705a', '#8a7a68', '#9a5a50', '#7a6a60'], ['#6a8078', '#b08058', '#7a6a80', '#8a6a58']][s > 0 ? 1 : 0][i]; bx(1.0, 1.7 + (i % 2) * 0.35, 1.4, c, x, 0.85 + (i % 2) * 0.17, z); bx(0.04, 0.6, 0.8, gl('#ffe0a0'), x - s * 0.51, 0.65, z); const q = bx(0.45, 0.05, 1.3, ['#c84040', '#3a7a90', '#d8a040', '#508060'][(i + (s > 0 ? 2 : 0)) % 4], x - s * 0.66, 1.15, z); q.rotation.z = s * 0.3; bx(0.06, 0.5, 0.32, ['#f0e0c0', '#d85848', '#50a0a0', '#e8c050'][(i + (s > 0 ? 1 : 0)) % 4], x - s * 0.68, 1.62, z + 0.35); } for (let i = 0; i < 3; i++) { const z = -5.6 - i * 2.6; cyl(0.05, 0.06, 3.0, '#4a3c38', 0.72, 1.5, z); bx(0.7, 0.06, 0.06, '#4a3c38', 0.72, 2.75, z); bx(0.5, 0.06, 0.06, '#4a3c38', 0.72, 2.5, z); } for (const k of [-0.28, 0.28]) { const w = bx(0.015, 0.015, 9, '#2c2428', 0.72 + k, 2.8, -9); } const cr = car('#e8e0d0', -0.2, -6.5, 0); return { cr }; });
const C2 = set(() => { bx(7, 9, 0.2, '#5a2c38', -3.5, 3, -7.5); bx(7, 9, 0.2, '#2c3c5a', 3.5, 3, -7.5); bx(20, 0.05, 30, '#40242c', -10, 0.02, -10); bx(20, 0.05, 30, '#222e44', 10, 0.02, -10); const L = [[-0.62, -4.0], [-1.0, -4.8], [-0.6, -5.5]].map(([x, z]) => thug(x, z, 1.2, '#8a3040')), R = [[0.62, -4.0], [1.0, -4.8], [0.6, -5.5]].map(([x, z]) => thug(x, z, -1.2, '#3a5a90')); const z = [0, 1, 2].map(i => { const q = bx(0.07, 0.34, 0.02, gl('#ffe060'), (i % 2) * 0.1 - 0.05, 2.05 - i * 0.26, -4.4); q.rotation.z = i % 2 ? 0.55 : -0.55; return q; }); lamp('#ffe0d0', 6, 7, 0, 2.6, -2.4); return { L, R, z }; });
const D1 = set(() => { room(8, 9, '#8a9088', '#585c58', -5.8); bx(1.4, 0.9, 0.05, gl('#c8d8e0'), 0.2, 2.0, -5.68); bx(0.05, 0.9, 0.06, '#5a6460', 0.2, 2.0, -5.66); const d = desk(0.35, -4.4, 1.7); const v = sit(vet(0.55, -5.0, -0.1), -0.02); v.userData.legs.forEach(l => { l.rotation.x = -1.75; }); bx(0.6, 0.8, 0.1, '#3a3038', 0.55, 0.95, -5.3); const r = rook(-0.85, -4.0, 0.55); const p = Array.from({ length: 16 }, () => bx(0.2, 0.26, 0.01, '#f8f4ea', 0, 0, 0)); return { v, r, p }; });
const WH = T('えっ…！', '#ffffff', INK, 0.55);
const D2 = set(() => { bx(7, 9, 0.2, '#d8d0c0', -3.5, 3, -7); bx(7, 9, 0.2, '#28242e', 3.5, 3, -7); bx(20, 0.05, 30, '#b8b0a0', -10, 0.02, -10); bx(20, 0.05, 30, '#1c1a22', 10, 0.02, -10); const s = grp(0, 0, -5.0); cyl(0.05, 0.07, 2.1, GOLD, 0, 1.05, 0, s); const b = grp(0, 2.08, 0, 0, s); bx(1.9, 0.07, 0.07, GOLD, 0, 0, 0, 0, b); const pn = [-1, 1].map(k => { const g = grp(k * 0.9, 2.05, 0, 0, s); for (const j of [-1, 1]) { const q = bx(0.012, 0.52, 0.012, '#a88030', j * 0.13, -0.25, 0, 0, g); q.rotation.z = j * 0.5; } cyl(0.3, 0.2, 0.08, GOLD, 0, -0.52, 0, g); sph(0.17, k < 0 ? '#ffffff' : '#0c0a10', 0, -0.34, 0, g); return g; }); const r = rook(0, -3.8, 0); return { b, pn, r }; });
const Y = T('2018', GOLD, INK, 0.95, 110);
const E1 = set(() => { bx(30, 18, 0.2, gl('#28304c'), 0, 5, -20); bx(80, 0.05, 40, '#343a50', 0, 0.02, -14); city(-12, [2.4, 3.2, 2.6, 3.4, 2.8, 3.2, 2.4], ['#3a4464', '#343c5a'], '#ffd890', 1.0); const c = grp(0, 0.02, -4.3, 0.55); const k = car('#f4f4f4', 0, 0, 0, c); bx(0.98, 0.16, 2.12, '#1c1e28', 0, 0.35, 0, 0, k); bx(0.6, 0.06, 0.2, '#2a2c34', 0, 0.94, -0.15, 0, k); const rl = sph(0.1, gl('#ff3030'), 0, 1.0, -0.15, k); c.scale.setScalar(1.15); const L = lamp('#ff3030', 6, 7, 0, 1.8, -3.4); return { rl, L, c }; });
const E2 = set(() => { back('#5a3a20', '#70482a'); bx(2.4, 0.5, 0.8, '#3a2418', 0, 0.65, -4.0); const t = [-0.55, 0.55].map(x => { const g = grp(x, 0.92, -3.95); cyl(0.2, 0.24, 0.12, '#2a1a14', 0, 0.06, 0, g); cyl(0.04, 0.07, 0.3, GOLD, 0, 0.27, 0, g); const q = cyl(0.24, 0.1, 0.36, GOLD, 0, 0.58, 0, g, 28); for (const s of [-1, 1]) ring(0.11, 0.025, GOLD, s * 0.27, 0.6, 0, g); sph(0.06, '#fff0b0', 0, 0.62, 0.2, g); return g; }); const p = confetti(28, ['#ffe070', '#ffffff', '#f0a040']); lamp('#fff0c0', 6, 6, 0, 2.4, -2.6); return { t, p }; });
const AW = T('最優秀賞', '#c83040', '#ffffff', 0.72);
const F1 = set(() => { sky('#98c8e0', '#4a88a8'); for (const [x, r, z] of [[-1.8, 1.3, -13], [0.4, 1.0, -14], [2.0, 1.5, -13]]) sph(r, '#4c7a68', x, -0.05, z).scale.y = 0.75; bx(3.2, 0.2, 1.6, '#a8a090', 0, 0.12, -3.9); const hs = [[-0.95, -5.2], [-0.35, -5.5], [1.0, -5.3]]; bx(8, 0.16, 1.6, '#8a9078', 0, 0.1, -5.6); hs.forEach(([x, z], i) => { bx(0.5, 0.55, 0.5, ['#d8c8a8', '#c8a888', '#d0c0b0'][i], x, 0.45, z); const q = add(new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.32, 4), mat(['#5a6a80', '#8a5a4a', '#4a5a70'][i])), x, 0.88, z, Math.PI / 4); }); const b = grp(0.45, 0.15, -8); bx(1.2, 0.24, 0.45, '#e8ecf0', 0, 0.1, 0, 0, b); bx(1.22, 0.08, 0.47, '#b03a3a', 0, -0.02, 0, 0, b); bx(0.45, 0.3, 0.35, '#ffffff', -0.1, 0.36, 0, 0, b); cyl(0.07, 0.07, 0.3, '#d88030', -0.15, 0.65, 0, b); const bk = grp(0, 1.22, -3.7); const pg = [-1, 1].map(s => { const q = grp(0, 0, 0, 0, bk); bx(0.62, 0.8, 0.05, '#6a2a34', s * 0.32, 0, -0.03, 0, q); bx(0.58, 0.74, 0.05, '#f8f2e2', s * 0.31, 0, 0.01, 0, q); for (let i = 0; i < 6; i++) bx(0.02, 0.56, 0.01, '#8a8478', s * (0.1 + i * 0.08), 0, 0.04, 0, q); q.rotation.y = -s * 0.3; return q; }); bk.rotation.x = -0.15; return { b, bk }; });
const HR = T('広島', '#2a6a98', '#ffffff', 0.72);
const F2 = set(() => { sky('#1a2038', '#1c2234'); stars(40, 1.6, 6, -23.5, 16); disc(1.5, gl('#f8f0d0'), 0.75, 2.5, -16); const h = sph(3.0, '#141828', 0, -2.55, -8); h.scale.x = 1.5; const w = grp(0, 0.5, -6.6); const K = '#0a0c16', k2 = '#0a0c16'; bx(0.95, 0.4, 0.34, K, 0, 0.72, 0, 0, w); const ch = bx(0.42, 0.52, 0.38, K, 0.42, 0.8, 0, 0, w); for (const [x, z] of [[-0.38, 0.1], [-0.38, -0.1], [0.42, 0.1], [0.42, -0.1]]) bx(0.12, 0.6, 0.11, K, x, 0.28, z, 0, w); const tl = bx(0.6, 0.2, 0.18, K, -0.68, 0.62, 0, 0, w); tl.rotation.z = 0.75; const n = grp(0.55, 1.0, 0, 0, w); const nk = bx(0.28, 0.5, 0.3, K, 0.05, 0.12, 0, 0, n); nk.rotation.z = -0.3; const hd = grp(0.14, 0.42, 0, 0, n); bx(0.34, 0.28, 0.28, K, 0, 0, 0, 0, hd); const sn = bx(0.34, 0.13, 0.16, K, 0.3, -0.02, 0, 0, hd); for (const s of [-1, 1]) { const e = cone(0.075, 0.24, K, -0.12, 0.2, s * 0.09, 6, hd); e.rotation.z = 0.5; } w.scale.setScalar(1.12); w.position.set(-0.15, 0.3, -6.2); for (const s of [-1, 1]) bx(0.2, 0.2, 0.42, K, s < 0 ? -0.38 : 0.42, 0.5, 0, 0, w); const nf = cone(0.3, 0.5, K, 0.35, 0.95, 0, 6, w); nf.rotation.z = -0.4; const rg = [0, 1, 2].map(() => add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.014, 6, 24, 1.4), gl('#e8e0c0', 0.8)), 0, 0, 0, 0, w)); return { w, n, hd, rg, tl }; });
const TT = mark('○○の○', PAPER, { w: 560, h: 170, size: 110, color: INK, sx: 1.35 });
const VIEWS = [
  (c, d) => { open(A1, -4); air('#b8a888', 1.0, 0.95); A1.ck.userData.set(c * 2.2); A1.ph.userData.h.position.y = 0.24 + Math.max(0, Math.sin(c * 30)) * 0.03 * (Math.sin(c * 3) > 0 ? 1 : 0); A1.ch.rotation.y = Math.sin(c * 0.9) * 0.25; A1.jk.rotation.y = 0; A1.st.forEach((m, i) => { const u = (c * 0.4 + i / 5) % 1; m.position.set(0.05 + Math.sin(c * 2 + i) * 0.03, 1.0 + u * 0.4, -4.15); m.scale.setScalar(0.18 + u * 0.25); m.material.opacity = 0.4 * (1 - u); }); nod(A1.w, 0.1, 0.35 + Math.sin(c * 1.6) * 0.3); arms(A1.w, -0.9, -1.9); P0(c, d, 0, 1.4, -4); at(QA, 0.2, 1.82, -4.5, c < 0.01 ? 0 : (c - 2.1) / 0.2); },
  (c, d) => { open(A2, -4); air('#48283a', 1.15, 1.0); A2.D.forEach((q, i) => { const k = ease(clamp((c - 0.5 - i * 0.28) / 0.45)); q.rotation.z = -k * (i === 8 ? 1.5 : 1.12); }); pan(c, d, [0.35, 2.0, 1.0], [0, 1.9, 0.4], [0, 1.25, -4.4]); },
  (c, d) => { open(B1, -4); air('#a8b0a8', 1.05, 1.0); poseWalk(B1.r, c * 4, 0.5); arms(B1.r, -1.05, -1.05); nod(B1.r, 0, Math.sin(c * 1.4) * 0.4); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(B2, -4); air('#4a3c4c', 1.1, 0.9); arms(B2.v, -0.2, -0.3); nod(B2.v, -0.05, -0.1 + Math.sin(c * 0.9) * 0.12); nod(B2.r, 0, 0.3 + Math.sin(c * 1.3) * 0.1); B2.sm.forEach((m, i) => { const u = (c * 0.22 + i / 12) % 1; m.position.set(0.6 + Math.sin(c * 1.4 + i) * 0.1 + u * 0.25, 1.68 + u * 0.8, -3.45); m.scale.setScalar(0.25 + u * 0.8); m.material.opacity = 0.35 * (1 - u); }); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(C1, -6); air('#f0a060', 1.1, 1.0); C1.cr.position.z = -11 + c * 1.1; C1.cr.position.x = -0.25; roll(C1.cr, c * 5); pan(c, d, [0.2, 1.75, 1.0], [-0.1, 1.65, 0.2], [0, 1.45, -6]); },
  (c, d) => { open(C2, -4); air('#40303c', 1.15, 0.95); const k = Math.sin(c * 2) * 0.03; C2.L.forEach((p, i) => { p.position.z = [-4.0, -4.8, -5.5][i]; p.rotation.z = -0.04 - k; arms(p, -0.25, i ? -0.1 : -0.5); nod(p, 0.05, Math.sin(c + i) * 0.1); }); C2.R.forEach((p, i) => { p.rotation.z = 0.04 + k; arms(p, i ? -0.1 : -0.5, -0.25); nod(p, 0.05, -Math.sin(c + i) * 0.1); }); C2.z.forEach(q => { q.visible = (c * 1.7) % 1 < 0.55; }); P0(c, d, 0, 1.4, -4); },
  (c, d) => { open(D1, -4); air('#8a9088', 1.05, 1.0); arms(D1.v, -2.6 + Math.sin(c * 2) * 0.05, -0.8); nod(D1.v, -0.08, -0.2 + Math.sin(c) * 0.1); fall(D1.p, c, 0.1, 0.9, 2.3, -4.5, 2.6, 0.3); arms(D1.r, -2.7 + Math.sin(c * 9) * 0.1, -2.7 - Math.sin(c * 9) * 0.1); nod(D1.r, 0, Math.sin(c * 5) * 0.2); P0(c, d, 0, 1.4, -4); at(WH, -0.75, 2.17, -3.7, (c - 1.0) / 0.2); },
  (c, d) => { open(D2, -4); air('#807a78', 1.1, 1.0); const a = Math.sin(c * 1.5) * 0.16; D2.b.rotation.z = a; D2.pn.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(s * 0.9 * Math.cos(a), 2.05 + s * 0.9 * Math.sin(a), 0); }); nod(D2.r, 0.05, Math.sin(c * 1.5) * 0.55); arms(D2.r, -0.2); P0(c, d, 0, 1.5, -4); },
  (c, d) => { open(E1); air('#28304c', 1.2, 1.0); const k = (c * 2) % 1 < 0.5; E1.rl.scale.setScalar(k ? 1.4 : 0.9); E1.L.intensity = k ? 8 : 1; E1.c.rotation.y = 0.55 + Math.sin(c * 0.6) * 0.12; P0(c, d, 0, 1.35); at(Y, 0, 2.05, -3.4, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#5a3a20', 1.15, 1.05); E2.t.forEach((g, i) => { g.rotation.y = c * 0.9 + i; }); fall(E2.p, c, 0, 0.7, 2.6, -4.6, 3, 0.2); P0(c, d, 0, 1.45); at(AW, 0, 2.08, -3.5, (c - 0.7) / 0.25); },
  (c, d) => { open(F1, -5); air('#98c8e0', 1.15, 1.1); F1.b.position.x = 1.4 - c * 0.35; F1.b.position.y = 0.17 + Math.sin(c * 2) * 0.03; F1.bk.position.y = 1.32 + Math.sin(c * 1.6) * 0.04; P0(c, d, 0, 1.4, -4); at(HR, 0, 2.05, -3.6, (c - 0.6) / 0.25); },
  (c, d) => { open(F2, -6); air('#1a2038', 1.1, 0.7); const k = 0.5 + 0.5 * Math.sin(c * 1.3 - 0.6); F2.n.rotation.z = k * 0.25; F2.hd.rotation.z = 0.35 + k * 0.4; F2.tl.rotation.z = 0.75 + Math.sin(c * 2) * 0.08; F2.rg.forEach((q, i) => { const u = (c * 0.6 + i / 3) % 1; q.position.set(1.05 + u * 0.35, 1.72 + u * 0.3, 0); q.rotation.z = 0.1; q.scale.setScalar(0.5 + u * 1.4); q.material.opacity = 0.8 * (1 - u); }); P0(c, d, 0, 1.5, -6); pin(TT, 0.68, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['消えた、会社員', '大きな争いの、きっかけ', '新人の、刑事', 'うわさの、先輩', '昭和の、終わりの町', 'にらみ合う、組織', 'めちゃくちゃな、先輩', 'ゆれる、新人の心', '2018年の日本映画', '日本アカデミー賞', '舞台は、広島', 'タイトルの、動物は…'];
const SUBS = [
  [1.0, 4.6, 'ある会社の、社員が<br>とつぜん、姿を消した。'],
  [4.6, 9.0, 'その失踪が、町を巻き込む<br>大きな争いに、つながっていく。'],
  [9.2, 13.2, '主人公は、配属されたばかりの<br>若い、新人刑事。'],
  [13.2, 17.0, '組んだ相手は、ベテラン刑事。<br>でも、黒いうわさがあった。'],
  [17.2, 21.0, '時代は、昭和の終わり。<br>舞台は、ある地方の町。'],
  [21.0, 25.0, '町では、二つの組織が<br>激しく、にらみ合っていた。'],
  [25.2, 29.0, '先輩の捜査は、常識はずれ。<br>新人は、振り回されてばかり。'],
  [29.0, 33.0, '先輩は、正義なのか、悪なのか。<br>新人の心は、ゆれていく。'],
  [33.2, 37.4, '2018年の、日本映画。<br>警察と、やくざの物語。'],
  [37.4, 41.8, '役所広司と、松坂桃李が<br>日本アカデミー賞に、輝いた。'],
  [42.2, 45.6, '舞台は、広島の、架空の町。<br>原作は、柚月裕子の小説。'],
  [45.6, 49.0, 'タイトルに入っている動物は<br>群れない、一匹のオオカミ。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>孤狼の血。'],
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
    id: 'q307', v2: true, answer: '孤狼の血',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 30710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある会社の、社員がとつぜん、姿を消した。': 'あるかいしゃの、しゃいんが、とつぜん、すがたをけした。', 'その失踪が、町を巻き込む大きな争いに、つながっていく。': 'そのしっそうが、まちをまきこむ、おおきなあらそいに、つながっていく。', '主人公は、配属されたばかりの若い、新人刑事。': 'しゅじんこうは、はいぞくされたばかりの、わかい、しんじんけいじ。', '組んだ相手は、ベテラン刑事。でも、黒いうわさがあった。': 'くんだあいては、ベテランけいじ。でも、くろいうわさがあった。', '時代は、昭和の終わり。舞台は、ある地方の町。': 'じだいは、しょうわのおわり。ぶたいは、あるちほうのまち。', '町では、二つの組織が激しく、にらみ合っていた。': 'まちでは、ふたつのそしきが、はげしく、にらみあっていた。', '先輩の捜査は、常識はずれ。新人は、振り回されてばかり。': 'せんぱいのそうさは、じょうしきはずれ。しんじんは、ふりまわされてばかり。', '先輩は、正義なのか、悪なのか。新人の心は、ゆれていく。': 'せんぱいは、せいぎなのか、あくなのか。しんじんのこころは、ゆれていく。', '2018年の、日本映画。警察と、やくざの物語。': 'にせんじゅうはちねんの、にほんえいが。けいさつと、やくざのものがたり。', '役所広司と、松坂桃李が日本アカデミー賞に、輝いた。': 'やくしょこうじと、まつざかとおりが、にほんアカデミーしょうに、かがやいた。', '舞台は、広島の、架空の町。原作は、柚月裕子の小説。': 'ぶたいは、ひろしまの、かくうのまち。げんさくは、ゆづきゆうこのしょうせつ。', 'タイトルに入っている動物は群れない、一匹のオオカミ。': 'タイトルにはいっているどうぶつは、むれない、いっぴきのオオカミ。', 'この映画、わかった？': 'このえいが、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、孤狼の血。': 'こたえは、ころうのち。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'この映画の': 'このえいがの' },
    caption: 'この映画のタイトル、わかる？\nある会社の社員が、とつぜん姿を消した。その失踪が、町を巻き込む大きな争いにつながっていく。主人公は、配属されたばかりの若い新人刑事。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'PrimeVideo', '邦画', '映画好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: '孤狼の血', info: 'Hulu・Prime Video｜日本映画・126分', answerSize: 150 });
