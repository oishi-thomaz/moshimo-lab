import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #323 アドレセンス（ドラマ・イギリス・2025年3月13日配信・全4話。Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/adoresensu（定額：Netflix）と netflix.com/jp/title/81756069 と Filmarks の配信欄で2026/12/31確認。
//   Filmarks 3.9・レビュー29,825件 filmarks.com/dramas/16326/22007。目安の3万件に175件だけ足りないが、3万件以上のドラマで条件に合うものはもう出し終えているので、いちばん近い話題作として入れる）
// 確かめた事実（2026/12/31）：
//   ・netflix.com/jp/title/81756069：13歳の少年が罪に問われる。一体何が起きたのか、家族・心理療法士・刑事が答えを追い求める。1話 ある日突然、警察が玄関を押し破り突入。取り調べで何もしていないと主張。
//     2話 警察が学校で真相を追うが手がかりが得られない。3話 臨床心理士に、はじめは口が重いが少しずつ打ち明ける。4話 家族がトラブルや嫌がらせに追い込まれていく
//   ・en.wikipedia.org/wiki/Adolescence_(TV_series)：各話はすべて一つながりの撮影（one continuous take）。2025年3月13日配信。第77回プライムタイム・エミー賞でリミテッドシリーズ部門の作品賞・監督賞・脚本賞などを受賞。
//     少年がSNSで受けていたいじめが捜査で見えてくる
// 構成：1 突然の警察・息子が連れていかれる → 2 13歳・何もしていない・家族の混乱 → 3 学校・子どもたちの世界 → 4 心理士との対話・追いつめられる家族 → 5 2025年・イギリス・エミー賞 → 6 決め手：1話まるごとワンカット・英語で思春期
// 少年がやったのかどうか・被害者のこと・結末は言わない。人物名は出さない。血や凶器は見せない。俳優の顔・ロゴ・ポスターの構図は使わない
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
const BOY = MAN('#6890c0', { hair: '#5a4030', pants: '#3c4454' }), DAD = MAN('#7c8c60', { hair: '#6a5a4c', pants: '#4a4640' }), MOM = LADY('#d88878', { hair: '#8a6040', pants: '#5a5068' }), COP = MAN('#24304c', { hair: '#2a2420', pants: '#1c2438' });
const boy = (x, z, ry = 0, y = 0) => { const p = pp(BOY, x, z, ry, 0.06); p.scale.setScalar(0.82); p.position.y = y; return p; };
const cop = (x, z, ry = 0) => { const p = pp(COP, x, z, ry, 0.1); const h = p.userData.head; bx(0.46, 0.14, 0.44, '#1c2438', 0, 0.55, 0, 0, h); bx(0.4, 0.03, 0.2, '#10141f', 0, 0.48, 0.27, 0, h); bx(0.08, 0.08, 0.01, GOLD, 0, 0.55, 0.225, 0, h); bx(0.46, 0.09, 0.3, gl('#d8f060'), 0, 1.12, 0, 0, p); return p; };
const A1 = set(() => { sky('#40507c', '#48566c'); const h = grp(0, 0, -7.2); bx(4.4, 3.4, 1.2, '#a87060', 0, 1.7, 0, 0, h); for (const s of [-1, 1]) { bx(0.9, 0.9, 0.05, '#f0ece4', s * 1.15, 2.1, 0.62, 0, h); bx(0.76, 0.76, 0.04, gl('#ffe0a0'), s * 1.15, 2.1, 0.65, 0, h); } bx(1.02, 2.1, 0.08, '#f0ece4', 0, 1.05, 0.62, 0, h); bx(0.86, 1.95, 0.05, gl('#fff0c0'), 0, 0.98, 0.65, 0, h); const dr = grp(-0.43, 0.98, 0.72, 0, h); bx(0.86, 1.95, 0.06, '#3c6c58', 0.43, 0, 0, 0, dr); const cs = [cop(-0.72, -4.5, 2.7), cop(0.72, -4.7, -2.7)]; const LL = [lamp('#4080ff', 6, 7, -1.3, 2.2, -4.6), lamp('#ff4050', 6, 7, 1.3, 2.2, -4.6)]; const bc = [-1, 1].map(s => { const b = bx(0.2, 0.14, 0.2, gl(s < 0 ? '#50a0ff' : '#ff5060'), s * 1.2, 1.35, -5.4); cyl(0.03, 0.03, 1.3, '#606878', s * 1.2, 0.65, -5.4); return b; }); lamp('#d8e0ff', 4, 6, 0, 2.3, -2.8); return { dr, cs, LL, bc }; });
const A2 = set(() => { room(6, 8, '#c8a888', '#8c7058', -6.4); bx(0.8, 1.0, 0.05, '#8c6448', -0.9, 2.0, -6.25); bx(0.66, 0.86, 0.03, '#90b8a8', -0.9, 2.0, -6.21); const b = boy(0, -4.3, 0), c1 = cop(-0.72, -4.8, 0.35), c2 = cop(0.72, -4.8, -0.35); const Ls = lamp('#4080ff', 0, 7, 0, 2.3, -3.6); lamp('#fff0dc', 5, 6, 0, 2.2, -2.8); return { b, c1, c2, Ls }; });
const B1 = set(() => { room(6, 8, '#6c8088', '#54646c', -6.2); bx(1.9, 0.75, 0.05, '#283440', 0, 2.05, -6.05); bx(1.8, 0.65, 0.03, gl('#3c5060'), 0, 2.05, -6.02); const b = boy(0, -4.75, 0, 0.1); table(0, -4.1, 1.9, 0.6, '#b0b8bc', 0.82); const rc = grp(0.6, 0.9, -4.0); bx(0.3, 0.12, 0.2, '#24282f', 0, 0, 0, 0, rc); const rd = sph(0.03, gl('#ff4040'), 0.08, 0.07, 0.05, rc); const cu = cyl(0.07, 0.055, 0.16, '#f4f4f0', -0.55, 0.93, -4.0); const lt = grp(0, 2.62, -4.5); lamp('#f0f8ff', 7, 6, 0, 2.3, -3.2); return { b, rd }; });
const NO = T('やってない', '#ffffff', '#2c4458', 0.62);
const B2 = set(() => { room(6, 8, '#a08c9c', '#786470', -6.2); bx(0.05, 0.05, 0.05, '#ffffff', 0, 5, -6); const a = pp(DAD, -0.42, -4.4, 0.3, 0.09), b = pp(MOM, 0.45, -4.5, -0.3, 0.07); const f = grp(0, 2.02, -6.0); bx(0.8, 0.62, 0.05, '#8c6448', 0, 0, 0, 0, f); bx(0.68, 0.5, 0.02, '#d8e8e0', 0, 0, 0.03, 0, f); [[-0.2, '#7c8c60', 1], [0.2, '#d88878', 0.95], [0, '#6890c0', 0.75]].forEach(([x, c, k]) => { bx(0.14, 0.18 * k, 0.01, c, x, -0.16, 0.05, 0, f); sph(0.065, '#eac4a2', x, -0.16 + 0.15 * k, 0.05, f).scale.z = 0.3; }); lamp('#fff0f0', 5, 6, 0, 2.2, -2.8); return { a, b, f }; });
const QS = [0, 1, 2].map(i => T('？', ['#e24050', '#14161c', '#e6b450'][i], '#ffffff', 0.45, 110));
const C1 = set(() => { room(6, 9, '#a8c0b0', '#8c9c94', -7.2); for (let i = 0; i < 7; i++) { const c = ['#5c88a8', '#4c7898'][i % 2]; bx(0.42, 1.9, 0.4, c, -1.35 + i * 0.45, 1.0, -6.6); for (let k = 0; k < 3; k++) bx(0.24, 0.025, 0.01, '#2c4458', -1.35 + i * 0.45, 1.7 - k * 0.08, -6.39); sph(0.025, '#e0e8f0', -1.22 + i * 0.45, 1.0, -6.38); } const ks = [[-1.0, -5.0, 0.4, '#b85c5c'], [1.0, -5.0, -0.4, '#5c9c78'], [-0.75, -5.8, 0.2, '#8c6cb0'], [0.75, -5.8, -0.2, '#c89848']].map(([x, z, r, c], i) => { const p = pp(i % 2 ? LADY(c, { hair: '#4a3428' }) : MAN(c, { hair: '#3a2c24' }), x, z, r, 0.05); p.scale.setScalar(0.82); return p; }); const d = suit(pp(MAN('#4c5060', { hair: '#1c1a1c', skin: '#a87c5c', pants: '#34384a' }), 0, -4.3, 0, 0.1), '#3c6c98'); lamp('#f4fff8', 5, 6, 0, 2.2, -2.8); return { ks, d }; });
const SX = [-0.95, -0.42, 0.42, 0.95].map(() => T('…', '#ffffff', '#34444c', 0.4, 100));
const C2 = set(() => { back('#2c2850', '#241f44'); const ph = grp(0, 1.5, -4.5); bx(1.12, 1.96, 0.1, '#14161e', 0, 0, 0, 0, ph); bx(1.0, 1.76, 0.02, gl('#e8ecf8'), 0, 0, 0.055, 0, ph); bx(0.3, 0.05, 0.02, '#14161e', 0, 0.83, 0.07, 0, ph); const ms = [['#58a0f0', 0.18, 0.55, 0.56], ['#ffffff', -0.18, 0.25, 0.56], ['#f06080', 0.12, -0.05, 0.66], ['#ffffff', -0.2, -0.35, 0.5]].map(([c, x, y, w]) => { const g = grp(x, y, 0.08, 0, ph); bx(w, 0.21, 0.02, c, 0, 0, 0, 0, g); for (let i = 0; i < 2; i++) bx(w * 0.7, 0.025, 0.01, c === '#ffffff' ? '#a0a8bc' : '#ffffff', 0, 0.04 - i * 0.08, 0.015, 0, g); return g; }); const fl = Array.from({ length: 9 }, (_, i) => heart(0.09, ['#ff5070', '#8c6cf0', '#f0b040'][i % 3], 0, 0, 0)); const L = lamp('#a0b0ff', 6, 6, 0, 1.6, -3.4); return { ph, ms, fl }; });
const D1 = set(() => { room(6, 8, '#8c9c90', '#6c7870', -6.2); const wn = grp(0, 2.15, -6.05); bx(1.3, 0.8, 0.05, '#e8ece8', 0, 0, 0, 0, wn); bx(1.18, 0.68, 0.03, gl('#b8d4e0'), 0, 0, 0.03, 0, wn); for (let i = 0; i < 5; i++) bx(0.04, 0.68, 0.03, '#e8ece8', -0.46 + i * 0.23, 0, 0.05, 0, wn); table(0, -4.5, 0.9, 0.6, '#a88460', 0.74); const b = boy(-0.72, -4.7, 0.7), a = pp(LADY('#c8b070', { hair: '#7a4c34', pants: '#4c5468' }), 0.78, -4.8, -0.7, 0.08); sit(b, -0.12); sit(a, -0.28); for (const s of [-1, 1]) { bx(0.5, 0.07, 0.5, '#5c6c78', s * 0.76, 0.46, -4.85); bx(0.07, 0.6, 0.5, '#5c6c78', s * 1.04, 0.78, -4.85); } for (const s of [-1, 1]) cyl(0.055, 0.045, 0.13, s < 0 ? '#f0f0ec' : '#e09060', s * 0.22, 0.85, -4.45); lamp('#fff8ec', 5, 6, 0, 2.2, -2.8); return { a, b }; });
const DT = [T('……', '#ffffff', '#34444c', 0.5), T('実は…', '#ffffff', '#34444c', 0.58)];
const D2 = set(() => { bx(30, 18, 0.2, gl('#34405c'), 0, 5, -24); bx(80, 0.05, 50, '#4c5464', 0, 0.02, -20); const h = grp(0, 0, -5.6); bx(2.3, 1.7, 1.0, '#b88474', 0, 0.85, 0, 0, h); const r = cone(1.95, 0.9, '#5c4450', 0, 2.12, 0, 4, h); r.rotation.y = Math.PI / 4; r.scale.z = 0.6; for (const s of [-1, 1]) bx(0.52, 0.5, 0.03, gl('#ffd890'), s * 0.68, 1.1, 0.52, 0, h); bx(0.44, 1.0, 0.04, '#3c6c58', 0, 0.5, 0.52, 0, h); const sc = [[-0.72, 0.62, 0.3], [0.62, 0.6, -0.2], [0.1, 1.42, 0.1]].map(([x, y, a]) => { const g = grp(x, y, 0.55, 0, h); for (let i = 0; i < 4; i++) { const q = bx(0.32, 0.035, 0.02, gl('#ff4060'), 0, -0.09 + i * 0.06, 0, 0, g); q.rotation.z = (i % 2 ? 1 : -1) * 0.5; } g.rotation.z = a; return g; }); const st = Array.from({ length: 5 }, (_, i) => sph(0.07, i % 2 ? '#f4ecd8' : '#8c8c98', 0, 0, 0)); lamp('#e0e8ff', 5, 7, 0, 2.2, -2.8); return { sc, st }; });
const Y = T('2025', GOLD, INK, 0.95, 110);
const E1 = set(() => { bx(30, 18, 0.2, gl('#a8b8c8'), 0, 5, -24); bx(80, 0.05, 50, '#6c8068', 0, 0.02, -20); for (let i = 0; i < 6; i++) { const x = -2.75 + i * 1.1; bx(1.06, 1.7, 1.0, ['#a86450', '#b87460'][i % 2], x, 0.85, -8); bx(1.1, 0.5, 1.0, '#4c4854', x, 1.95, -8); bx(0.2, 0.4, 0.2, '#8c5040', x + 0.35, 2.35, -8); for (const s of [-1, 1]) bx(0.26, 0.34, 0.03, gl('#fff0c0'), x + s * 0.24, 1.25, -7.48); bx(0.26, 0.7, 0.03, ['#c03c44', '#2c5488', '#2c6c50'][i % 3], x, 0.36, -7.48); } const r = Array.from({ length: 40 }, () => bx(0.01, 0.2, 0.01, gl('#e4ecf4', 0.6), 0, 0, 0)); const u = grp(0, 1.55, -4.6); cyl(0.02, 0.02, 1.0, '#e8e0d0', 0, -0.2, 0, u, 8); const cn = [0, 1, 2, 3].map(i => { const q = add(new THREE.Mesh(new THREE.SphereGeometry(0.72, 8, 8, i * Math.PI / 2, Math.PI / 2, 0, 1.25), new THREE.MeshLambertMaterial({ color: i % 2 ? '#d03c48' : '#2c4c8c', side: THREE.DoubleSide })), 0, -0.2, 0, 0, u); return q; }); lamp('#f0f4ff', 5, 6, 0, 2.2, -2.8); return { r, u }; });
const E2 = set(() => { back('#8c2c3c', '#74242f'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(0.3, 4.4, 0.16, i % 2 ? '#a83448' : '#982c40', s * (1.0 + i * 0.3), 2.0, -5.9); const t = grp(0, 0, -4.4); cyl(0.4, 0.46, 0.5, '#2c2430', 0, 0.55, 0, t, 28); cyl(0.2, 0.28, 0.14, '#f0c040', 0, 0.88, 0, t, 24); cyl(0.045, 0.06, 0.42, '#f0c040', 0, 1.14, 0, t, 14); const cup = cyl(0.3, 0.12, 0.46, '#ffd050', 0, 1.56, 0, t, 28); for (const s of [-1, 1]) { const h = ring(0.14, 0.03, '#ffd050', s * 0.34, 1.6, 0, t); } star('#fff8d8', 0, 1.6, 0.28, t).scale.setScalar(1.1); const cf = confetti(22, ['#ffd860', '#ffffff', '#ff90a0']); lamp('#fff0d8', 7, 6, 0, 2.3, -2.8); return { t, cf }; });
const F1 = set(() => { back('#205c64', '#1a4c54'); const cu = new THREE.CatmullRomCurve3([[-1.6, 0.9], [-0.8, 1.35], [-0.1, 0.95], [0.6, 1.5], [1.6, 1.15]].map(([x, y]) => new THREE.Vector3(x, y, -5.0))); add(new THREE.Mesh(new THREE.TubeGeometry(cu, 60, 0.035, 8), gl('#80f0e0'))); const cm = grp(0, 1.7, -4.4); bx(0.72, 0.46, 0.4, '#24282f', 0, 0, 0, 0, cm); const ln = cyl(0.15, 0.17, 0.24, '#4c5668', 0, 0, 0.3, cm, 24); ln.rotation.x = Math.PI / 2; disc(0.12, gl('#90d8ff'), 0, 0, 0.425, cm); const rl = [-0.17, 0.19].map(x => { const w = cyl(0.17, 0.17, 0.1, '#3c4454', x, 0.38, 0, cm, 24); w.rotation.x = Math.PI / 2; const g = grp(x, 0.38, 0.06, 0, cm); for (let i = 0; i < 3; i++) bx(0.05, 0.26, 0.01, '#a8b4c4', 0, 0, 0, 0, g).rotation.z = i * Math.PI / 3; return g; }); const rd = sph(0.045, gl('#ff4040'), -0.28, 0.14, 0.21, cm); lamp('#e0fffc', 6, 6, 0, 2.2, -2.8); return { cu, cm, rl, rd }; });
const RC = T('REC', '#e0242e', '#ffffff', 0.6);
const TT = T('○○○○○○', PAPER, INK, 1.05, 90);
const F2 = set(() => { sky('#f0a070', '#8c7078'); disc(1, gl('#ffd8a0'), 0, 5.2, -22).scale.setScalar(3); const b = shade(who(SH, 0, -4.7, 0)); b.scale.setScalar(0.85); bx(0.36, 0.42, 0.18, '#12101c', 0, 1.2, -0.2, 0, b); bx(3.6, 0.5, 0.6, '#5c4c58', 0, 0.25, -4.7); b.position.y = 0.32; const w = Array.from({ length: 9 }, (_, i) => bx(0.05, 0.04, 0.01, gl(['#fff0c0', '#ffc0a0'][i % 2]), 0, 0, 0)); for (let i = 0; i < 9; i++) cone(0.06, 0.4 + (i % 3) * 0.12, '#6c5464', -1.6 + i * 0.4, 0.6, -4.4, 5); lamp('#ffe0c8', 3, 6, 0, 2.2, -2.8); return { b, w }; });
const VIEWS = [
  V(A1, '#40507c', 1.15, 0.95, (c) => { const k = ease(clamp((c + 0.1) / 0.5)); A1.dr.rotation.y = -k * 1.5; const m = Math.sin(c * 7); A1.LL[0].intensity = 3 + Math.max(0, m) * 14; A1.LL[1].intensity = 3 + Math.max(0, -m) * 14; A1.bc[0].material.color.set(m > 0 ? '#80c0ff' : '#285080'); A1.bc[1].material.color.set(m > 0 ? '#802830' : '#ff7080'); A1.cs.forEach((p, i) => { poseWalk(p, c * 8 + i * 2, c < 3.2 ? 0.7 : 0.2); p.position.z = [-4.4, -4.7][i] - Math.min(c, 3.4) * 0.22; p.userData.arms[i].rotation.x = -1.3; }); }),
  V(A2, '#c8a888', 1.0, 0.95, (c) => { nod(A2.b, 0.32, Math.sin(c * 1.4) * 0.15); arms(A2.b, 0.35, 0.35); arms(A2.c1, 0, -0.9); arms(A2.c2, -0.9, 0); nod(A2.c1, 0.1, 0.3); nod(A2.c2, 0.1, -0.3); A2.Ls.intensity = 2 + Math.max(0, Math.sin(c * 7)) * 9; A2.b.position.y = Math.abs(Math.sin(c * 3)) * 0.015; }),
  V(B1, '#6c8088', 1.05, 0.95, (c) => { nod(B1.b, 0.12, Math.sin(c * 5) * 0.4 * clamp(c - 0.5)); arms(B1.b, -0.7, -0.7); B1.rd.material.color.set(Math.sin(c * 6) > 0 ? '#ff5050' : '#702020'); return () => at(NO, 0, 2.32, -4.2, (c - 0.9) / 0.25); }),
  V(B2, '#a08c9c', 1.05, 0.95, (c) => { arms(B2.a, -2.3, -0.3); B2.a.userData.arms[0].rotation.z = 0.3; nod(B2.a, 0.25, Math.sin(c * 1.2) * 0.15); arms(B2.b, -1.9, -1.9); B2.b.userData.arms[0].rotation.z = 0.35; B2.b.userData.arms[1].rotation.z = -0.35; nod(B2.b, 0.2 + Math.sin(c * 2) * 0.05, -0.1); return () => QS.forEach((q, i) => at(q, [-0.95, 0.95, 0.7][i], [2.2, 2.3, 1.6][i] - (i === 2 ? -0.95 : 0) * 0 , -4.0, i < 2 ? (c - 0.6 - i * 0.5) / 0.25 : 0)); }),
  V(C1, '#a8c0b0', 1.05, 1.0, (c) => { nod(C1.d, 0.03, Math.sin(c * 1.6) * 0.6); arms(C1.d, -1.0, -0.2); C1.ks.forEach((p, i) => { nod(p, 0.1, (i % 2 ? 1 : -1) * ease(clamp((c - 0.4 - i * 0.2) / 0.4)) * -0.9); }); return () => SX.slice(0, 2).forEach((q, i) => at(q, i ? 0.92 : -0.92, 2.12, -4.4, (c - 1.0 - i * 0.4) / 0.25)); }),
  V(C2, '#2c2850', 1.2, 1.0, (c) => { C2.ph.rotation.y = Math.sin(c * 1.2) * 0.22; C2.ph.rotation.z = Math.sin(c * 0.9) * 0.05; C2.ms.forEach((g, i) => g.scale.setScalar(easeB((c - 0.1 - i * 0.4) / 0.3))); C2.fl.forEach((m, i) => { const u = (c * 0.35 + i / 9) % 1; m.position.set((i % 2 ? 1 : -1) * (0.8 + Math.sin(c * 2 + i) * 0.12), 0.8 + u * 1.7, -4.3); m.scale.setScalar(0.1 * Math.sin(u * Math.PI) + 0.001); }); }),
  V(D1, '#8c9c90', 1.05, 1.0, (c) => { nod(D1.b, c < 2 ? 0.35 : 0.08, 0.1); arms(D1.b, -0.7, -0.7); arms(D1.a, -0.9, -0.9 + Math.sin(c * 2) * 0.1); nod(D1.a, 0.1 + Math.sin(c * 1.8) * 0.06, 0); return () => { at(DT[0], -0.68, 2.1, -4.0, c < 1.9 ? (c - 0.4) / 0.25 : 0); at(DT[1], -0.68, 2.1, -4.0, (c - 1.9) / 0.25); }; }),
  V(D2, '#34405c', 1.15, 0.95, (c) => { D2.sc.forEach((g, i) => { g.visible = c > 0.3 + i * 0.6; }); D2.st.forEach((m, i) => { const u = (c * 0.7 + i / 5) % 1, s = i % 2 ? 1 : -1; m.position.set(s * lerp(1.5, 0.3, u), 1.0 + Math.sin(u * Math.PI) * 1.0, lerp(-3.6, -5.0, u)); m.visible = u < 0.95; }); }),
  V(E1, '#a8b8c8', 1.1, 1.0, (c) => { pour(E1.r, c); E1.u.rotation.y = c * 0.5; E1.u.position.y = 1.55 + Math.sin(c * 2) * 0.04; E1.u.rotation.z = Math.sin(c * 1.4) * 0.08; return () => at(Y, 0, 2.38, -4.0, (c - 0.6) / 0.3); }),
  V(E2, '#8c2c3c', 1.1, 1.05, (c) => { E2.t.rotation.y = Math.sin(c * 1.3) * 0.35; E2.t.scale.setScalar(easeB((c + 0.1) / 0.4)); fall(E2.cf, c, 0, 0.6, 2.6, -4.6, 2.6, 0.22); }),
  V(F1, '#205c64', 1.15, 1.05, (c) => { const u = clamp((c + 0.2) / 4.0) * 0.8 + 0.1; const p = F1.cu.getPointAt(u); F1.cm.position.set(p.x * 0.75, p.y + 0.42, -4.5); F1.cm.rotation.y = Math.sin(c * 1.5) * 0.25; F1.rl.forEach(g => { g.rotation.z = -c * 4; }); F1.rd.material.color.set(Math.sin(c * 6) > 0 ? '#ff5050' : '#702020'); return () => at(RC, -0.8, 2.42, -4.0, (c - 0.3) / 0.25); }),
  V(F2, '#f0a070', 1.05, 1.0, (c) => { nod(F2.b, 0.15 + Math.sin(c * 1.2) * 0.08, Math.sin(c * 0.9) * 0.3); fall(F2.w, c, 0, 0.8, 2.6, -4.4, 2.8, 0.18); return () => at(TT, 0, 2.38, -4.0, (c - 0.4) / 0.3); }),
];
SETS.forEach(g => g.traverse(m => { const p = m.geometry && m.geometry.parameters; if (p && Math.max(p.width || 0, p.height || 0) >= 5) m.castShadow = false; })); // 壁の影で場面が暗くならないように
const QUIZ = [0, 3.2];
const LABELS = ['ふつうの家に、突然の警察', '連れていかれたのは…', 'まだ、13歳', '何が、起きたのか', '手がかりのない、学校', '大人には、見えない世界', '少年と、心理士', '追いつめられる、家族', '2025年の、イギリスドラマ', 'エミー賞で、作品賞', '1話まるごと、ワンカット', '意味は、思春期'];
const SUBS = [
  [1.0, 4.6, 'ある日突然、ふつうの家に<br>警察が、なだれこんできた。'],
  [4.6, 9.0, '連れていかれたのは、父でも<br>母でもなく、まだ若い息子。'],
  [9.2, 13.2, '主人公は、13歳の少年。<br>自分は、何もしていないと言う。'],
  [13.2, 17.0, '両親は、息子を信じたい。<br>でも、何が起きたかわからない。'],
  [17.2, 21.0, '刑事は、学校へ向かう。<br>でも、だれも話してくれない。'],
  [21.0, 25.0, 'カギは、スマホの中にあった。<br>大人の知らない、SNSの世界。'],
  [25.2, 29.0, '心理士と、二人きりの部屋。<br>少年は、少しずつ話しはじめる。'],
  [29.0, 33.0, 'そのころ、家族には<br>いやがらせが、つづいていた。'],
  [33.2, 37.4, '2025年の、イギリスのドラマ。<br>たった4話で、世界中が注目。'],
  [37.4, 41.8, 'アメリカの、エミー賞では<br>作品賞や、監督賞を受賞。'],
  [42.2, 45.6, 'しかも、全話ワンカット。<br>カメラが、一度も止まらない。'],
  [45.6, 49.0, 'タイトルは、カタカナ6文字。<br>英語で、思春期という意味。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>アドレセンス。'],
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
    id: 'q323', v2: true, answer: 'アドレセンス',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'tension', seed: 32310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.7, 9.5, 13.3, 17.5, 21.1, 25.5, 29.1, 33.5, 37.5, 42.5, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.7, 'bubble'], [9.0, 'whoosh'], [10.3, 'bubble'], [13.2, 'whoosh'], [14.3, 'bubble'], [17.0, 'whoosh'], [18.3, 'bubble'], [21.0, 'whoosh'], [22.1, 'bubble'], [25.0, 'whoosh'], [26.3, 'bubble'], [29.0, 'whoosh'], [30.1, 'bubble'], [33.0, 'whoosh'], [34.3, 'bubble'], [37.4, 'whoosh'], [38.5, 'bubble'], [42.0, 'whoosh'], [43.3, 'bubble'], [45.6, 'whoosh'], [46.7, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ある日突然、ふつうの家に警察が、なだれこんできた。': 'あるひとつぜん、ふつうのいえに、けいさつが、なだれこんできた。', '連れていかれたのは、父でも母でもなく、まだ若い息子。': 'つれていかれたのは、ちちでも、ははでもなく、まだわかいむすこ。', '主人公は、13歳の少年。自分は、何もしていないと言う。': 'しゅじんこうは、じゅうさんさいのしょうねん。じぶんは、なにもしていないという。', '両親は、息子を信じたい。でも、何が起きたかわからない。': 'りょうしんは、むすこをしんじたい。でも、なにがおきたか、わからない。', '刑事は、学校へ向かう。でも、だれも話してくれない。': 'けいじは、がっこうへむかう。でも、だれもはなしてくれない。', 'カギは、スマホの中にあった。大人の知らない、SNSの世界。': 'カギは、スマホのなかにあった。おとなのしらない、エスエヌエスのせかい。', '心理士と、二人きりの部屋。少年は、少しずつ話しはじめる。': 'しんりしと、ふたりきりのへや。しょうねんは、すこしずつはなしはじめる。', 'そのころ、家族にはいやがらせが、つづいていた。': 'そのころ、かぞくには、いやがらせが、つづいていた。', '2025年の、イギリスのドラマ。たった4話で、世界中が注目。': 'にせんにじゅうごねんの、イギリスのドラマ。たったよんわで、せかいじゅうがちゅうもく。', 'アメリカの、エミー賞では作品賞や、監督賞を受賞。': 'アメリカの、エミーしょうでは、さくひんしょうや、かんとくしょうをじゅしょう。', 'しかも、全話ワンカット。カメラが、一度も止まらない。': 'しかも、ぜんわワンカット。カメラが、いちども、とまらない。', 'タイトルは、カタカナ6文字。英語で、思春期という意味。': 'タイトルは、カタカナろくもじ。えいごで、ししゅんきといういみ。', 'このドラマ、わかった？': 'このドラマ、わかった？', 'カウントダウンの間に、当ててみて。': 'カウントダウンのあいだに、あててみて。', '答えは、アドレセンス。': 'こたえは、アドレセンス。', '何秒で、どこでわかった？感想も聞かせて。': 'なんびょうで、どこでわかった？かんそうもきかせて。', 'このドラマの': 'このドラマの' },
    caption: 'このドラマのタイトル、わかる？\nある日突然、ふつうの家に警察がなだれこんできた。連れていかれたのは、まだ10代の息子。取り調べで息子は、何もしていないと言う。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', '海外ドラマ', 'サスペンスドラマ', 'ドラマ好きな人と繋がりたい'],
  },
});
applyQuizCards({ answer: 'アドレセンス', info: 'Netflix｜イギリスのドラマ・全4話', answerSize: 140 });
