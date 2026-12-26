import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #296 私のIDはカンナム美人（韓国ドラマ・2018年・JTBC。U-NEXT・FOD などで見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/nae-aidineun-gangnammiin（定額：U-NEXT・FOD・Netflix ほか）と Filmarks の作品ページの配信欄 filmarks.com/dramas/5610/8074（U-NEXT・DMM TV・FOD・Lemino・ABEMA 見放題）で2026/12/26確認。
//   Filmarks 3.8・レビュー31,312件 filmarks.com/dramas/5610/8074）
// 確かめた事実（2026/12/26）：
//   ・filmarks.com/dramas/5610/8074（第1〜4話のあらすじ）：容姿のことでつらい人生を送ってきた主人公が、大学入学を機に整形。キレイだと褒められることに慣れない。同じ新入生に中学の同級生を見つける。
//     整形前の顔のことは秘密にしてくれと頼む。先輩の横暴から彼が助けに入る。学科の人気者が2人の関係を怪しむ
//   ・times.abema.tv/articles/-/8647439：原作は人気ウェブ漫画。相手役チャ・ウヌは「顔の天才」と呼ばれるスター、クールに見えて実は優しい。人気者は「自然派」の美人
//   ・話数は版によって違う（韓国の放送は16話、日本の配信は20話以上）ので、カードには書かない
// 構成：1 大学の前に顔を変えた・つらかった過去 → 2 褒められても慣れない・同級生を見つける → 3 ばれたらどうしよう・秘密にして → 4 クールで優しい彼・人気者があやしむ
//   → 5 2018年の韓国ドラマ・ウェブ漫画・チャ・ウヌ → 6 決め手：自分を好きになる・私のIDは○○○○美人
// 整形や見た目を笑いものにしない。人気者の本当の顔・2人の結末は言わない。人物名は出さない。俳優の見た目・衣装・有名な場面の構図は使わない
const S = quizStage({ bg: '#e8d8e0', floor: '#a89890', fogNear: 30, fogFar: 120 });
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
const nbook = (x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); for (const k of [-1, 1]) { const q = grp(k * 0.2, 0, 0, k * -0.25, g); bx(0.42, 0.52, 0.03, '#8a4a38', 0, 0, -0.02, 0, q); bx(0.38, 0.48, 0.03, '#fff8e8', 0, 0, 0.005, 0, q); for (let i = 0; i < 6; i++) bx(0.28 - (i % 3) * 0.05, 0.016, 0.008, '#8a7a70', (i % 3) * -0.02, 0.16 - i * 0.062, 0.025, 0, q); } g.scale.setScalar(s); return g; };
const armchair = (x, z, ry, c) => { const g = grp(x, 0, z, ry); bx(0.8, 0.3, 0.7, c, 0, 0.4, 0, 0, g); bx(0.8, 1.0, 0.18, c, 0, 0.9, -0.34, 0, g); for (const s of [-1, 1]) bx(0.14, 0.5, 0.7, c, s * 0.42, 0.55, 0, 0, g); return g; };
const env = (s = 1, par = G) => { const g = grp(0, 0, 0, 0, par); bx(0.4, 0.27, 0.02, '#fff6e4', 0, 0, 0, 0, g); for (const k of [-1, 1]) bx(0.24, 0.014, 0.01, '#c8b090', k * 0.095, 0.06, 0.014, 0, g).rotation.z = k * 0.6; sph(0.035, '#d84858', 0, 0.0, 0.015, g).scale.z = 0.4; g.scale.setScalar(s); return g; };
const tree = (x, z, s = 1, c = '#6aa85a') => { const g = grp(x, 0, z); cyl(0.12, 0.17, 1.3, '#7a5a40', 0, 0.65, 0, g, 10); sph(0.75, c, 0, 1.85, 0, g); sph(0.5, c, 0.45, 1.5, 0.1, g); sph(0.5, c, -0.45, 1.55, 0.1, g); g.scale.setScalar(s); return g; };
const field = (sky, gr) => { bx(80, 0.05, 40, gr, 0, 0.02, -14); bx(30, 18, 0.2, gl(sky), 0, 5, -20); };
const rise = (p, c, x, y, z, w, h, sc = 1) => p.forEach((m, i) => { const u = (c * 0.3 + i / p.length) % 1; m.position.set(x + ((i * 0.6180339) % 1 - 0.5) * w * (0.5 + u) + Math.sin(c * 2 + i) * 0.04, y + u * h, z); m.scale.setScalar((m.geometry && m.geometry.type === 'ExtrudeGeometry' ? 0.09 : 1) * sc * Math.sin(u * Math.PI) + 0.001); });
const fall = (p, c, x, y0, y1, z, w, v = 0.3) => p.forEach((m, i) => { const u = (c * v + i * 0.618) % 1; m.position.set(x + ((i * 0.7548776) % 1 - 0.5) * w + Math.sin(c * 2 + i) * 0.08, y1 - u * (y1 - y0), z - (i % 3) * 0.3); m.rotation.set(Math.sin(c * 2 + i) * 0.9, c * 1.6 + i, Math.sin(c * 1.4 + i * 2) * 0.7); });
const MI = LADY('#f4a8bc', { hair: '#5a3428', pants: '#fff4ec' }), KY = MAN('#34506e', { hair: '#1e1a1c', pants: '#2a2c38' }), SU = LADY('#fff0c8', { hair: '#2a1c1a', pants: '#a8c8e0' }), OLD = LADY('#6a7088', { hair: '#3a2c2a', pants: '#3a4058' });
const blush = (p) => { for (const s of [-1, 1]) bx(0.07, 0.035, 0.01, gl('#ff9aa8'), s * 0.13, 0.17, 0.195, 0, p.userData.head); return p; };
const mouth = (p, w = 0.09, c = '#c05a60') => { bx(w, 0.025, 0.01, c, 0, 0.12, 0.195, 0, p.userData.head); return p; };
const mirror = (x, y, z, w, h) => { const g = grp(x, y, z); bx(w + 0.16, h + 0.16, 0.08, '#e8c078', 0, 0, 0, 0, g); bx(w, h, 0.04, '#cfe4f0', 0, 0, 0.03, 0, g); bx(0.05, h * 0.7, 0.01, gl('#f4fbff'), -w * 0.36, 0.05, 0.056, 0, g).rotation.z = -0.2; return g; };
const bldg = (z, c = '#d8a088') => { bx(5.2, 3.0, 1, c, 0, 1.5, z); bx(5.5, 0.2, 1.2, '#f4ece0', 0, 3.05, z); bx(1.3, 3.7, 1.2, '#f0dcc8', 0, 1.85, z + 0.1); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) bx(0.42, 0.52, 0.04, gl('#cfe8f4'), -2.1 + i * 0.84, 0.75 + r * 0.85, z + 0.52); bx(0.6, 1.0, 0.05, '#7a5040', 0, 0.5, z + 0.73); clockFace(0.32, 0, 3.0, z + 0.74); };
const seat = (x, z, c) => { bx(0.92, 0.06, 0.42, '#d8b080', x, 0.92, z); bx(0.86, 0.5, 0.05, '#c09868', x, 0.66, z + 0.16); };
const eyeD = (x, y, z, s = 1) => { const g = grp(x, y, z); const w = disc(0.16, gl('#ffffff'), 0, 0, 0, g); w.scale.set(1.5, 0.8, 1); const p = disc(0.075, gl('#1c1a24'), 0, 0, 0.01, g); g.userData.p = p; g.scale.setScalar(s); return g; };
const Q0 = T('これが、私？', '#ffffff', INK, 0.7), KR = T('キレイ！', '#e85a88', '#ffffff', 0.62), KR2 = T('かわいい！', '#ff9ab8', INK, 0.62), A0 = T('えっ…？', '#ffffff', INK, 0.62), DK = T('ドキドキ…', '#6a5aa8', '#ffffff', 0.62), HM = T('内緒だよ', '#ffffff', INK, 0.66), YM = T('やめろよ', '#e24050', '#ffffff', 0.68), AY = T('あやしい…', '#8a4a9a', '#ffffff', 0.68);
const A1 = set(() => { room(8, 9, '#f0c8d0', '#c8a088', -5.2); const m = mirror(0.52, 1.72, -4.7, 1.1, 1.5); bx(1.7, 0.12, 0.55, '#ffffff', 0.52, 0.86, -4.5); for (const s of [-1, 1]) bx(0.1, 0.8, 0.5, '#f4e4e0', 0.52 + s * 0.75, 0.42, -4.5); const r = makePerson(MI); add(r, 0.54, 0.16, -4.6); r.scale.set(0.9, 0.9, 0.16); r.children.slice(0, 3).forEach(m => { m.visible = false; }); mouth(blush(r)); const g = mouth(blush(who(MI, -0.52, -3.7, 0.95))); for (let i = 0; i < 3; i++) cyl(0.05, 0.06, 0.2, ['#ff8aa8', '#a8d0f0', '#ffd890'][i], 0.95 + i * 0.13, 1.02, -4.4); const bulbs = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) bulbs.push(sph(0.05, gl('#fff0b8'), 0.52 + s * 0.68, 1.1 + i * 0.32, -4.62)); bx(0.9, 0.9, 0.04, '#fff8f0', -1.05, 2.3, -5.06); heart(0.2, '#ff8aa8', -1.05, 2.3, -5.02); lamp('#fff0e0', 10, 8, 0, 3, -1.8); const p = []; for (let i = 0; i < 14; i++) p.push(sph(0.022, gl('#fff8e0'), 0, 0, 0)); return { r, a: g, p }; });
const A2 = set(() => { room(8, 9, '#5a6480', '#4a4a58', -5.4); bx(2.6, 1.3, 0.08, '#8a6a4a', 0.1, 2.2, -5.25); bx(2.44, 1.14, 0.06, '#2c4a40', 0.1, 2.2, -5.2); const a = who(OLD, -0.05, -3.4); const o = [[-1.05, -4.5, 0.6], [1.0, -4.5, -0.6], [0.45, -4.9, -0.2], [-0.5, -4.9, 0.2]].map(([x, z, r]) => shade(who({ ...DARK, shirt: '#2a3044', pants: '#242a3a', hair: '#242a3a', skin: '#2a3044' }, x, z, r))); const rn = []; for (let i = 0; i < 4; i++) rn.push(bx(0.02, 0.3, 0.02, gl('#a8c0f0'), 0, 0, 0)); lamp('#c8d8ff', 8, 6, 0, 3, -1.8); return { a, o, rn }; });
const B1 = set(() => { field('#a8dcf4', '#98c868'); bldg(-9); bx(1.6, 0.03, 20, '#e8dcc8', 0, 0.06, -8); tree(-2.2, -7, 1.1, '#f4a8c0'); tree(2.2, -7, 1.1, '#f8b8cc'); const a = mouth(blush(who(MI, 0, -3.6))); const l = mouth(who(MAN('#f0c058', { hair: '#4a3424' }), -1.0, -4.2, 0.7)), r = mouth(who(LADY('#88c8b0', { hair: '#6a4430', pants: '#4a5a80' }), 1.0, -4.2, -0.7)); const h = []; for (let i = 0; i < 9; i++) h.push(heart(0.1, gl(['#ff7a98', '#ffffff'][i % 2]), 0, 0, 0)); return { a, l, r, h }; });
const B2 = set(() => { room(8, 9, '#e8e0cc', '#a88868', -6); bx(3, 1.3, 0.08, '#8a6a4a', 0, 2.5, -5.85); bx(2.84, 1.14, 0.06, '#34604c', 0, 2.5, -5.8); for (const x of [-1.15, 1.15]) seat(x, -4.6, 0); const o = [[-1.15, -5.0], [1.15, -5.0]].map(([x, z], i) => { const p = who(i ? MAN('#d08868', { hair: '#3a2c24' }) : LADY('#b8a0d8', { hair: '#4a3028' }), x, z); return p; }); const k = who(KY, 0.55, -3.9, -0.35); const a = mouth(who(MI, -0.6, -3.4, 0.95), 0.06); lamp('#fff4e0', 9, 8, 0, 3, -1.8); return { o, k, a }; });
const C1 = set(() => { room(8, 9, '#6a5a98', '#4a4068', -5.4); const a = mouth(who(MI, 0, -3.5), 0.05); const e = [[-0.95, 2.1, 1.1], [0.95, 2.2, 1.2], [-1.05, 1.35, 0.9], [1.08, 1.4, 0.95], [-0.72, 1.75, 0.6], [0.8, 1.8, 0.6]].map(([x, y, s]) => eyeD(x, y, -4.8, s)); const sw = [-1, 1].map(s => { const q = cone(0.045, 0.12, gl('#a8dcff'), s * 0.3, 1.95, -3.25, 10); return q; }); const h = heart(0.13, gl('#ff5a78'), 0, 1.2, -3.2); lamp('#e0d0ff', 10, 7, 0, 3, -1.6); return { a, e, sw, h }; });
const C2 = set(() => { field('#f8c8a0', '#a8a098'); bx(6, 3, 0.2, '#d8a088', 0, 1.5, -7); for (let i = 0; i < 4; i++) { bx(0.7, 1.1, 0.05, gl('#ffe8c0'), -2 + i * 1.33, 1.8, -6.88); } bx(6.2, 0.2, 0.5, '#f4ece0', 0, 3.05, -6.9); tree(-1.9, -5.6, 0.9, '#e8a060'); tree(1.95, -5.8, 0.95, '#d89050'); const a = mouth(blush(who(MI, -0.5, -3.6, 0.6)), 0.05), k = who(KY, 0.5, -3.7, -0.6); return { a, k }; });
const D1 = set(() => { field('#90b8d8', '#8a9098'); city(-13, [3.4, 4.4, 3.0, 4.8, 3.6, 4.2], ['#7a90a8', '#8a9cb0', '#6a8098'], '#fff0c0', 1.0); const s = who(MAN('#c85a4a', { hair: '#6a4a30', pants: '#3a3a44' }), 0.92, -4.0, -0.9); const k = who(KY, 0.12, -3.6, 0.7); const a = mouth(who(MI, -0.82, -4.1, 0.6), 0.05); return { s, k, a }; });
const D2 = set(() => { room(8, 9, '#c8dcd8', '#a09080', -6.2); for (let i = 0; i < 4; i++) { const x = 0.0 + i * 0.52; bx(0.48, 1.9, 0.3, ['#6aa0b0', '#7ab0bc'][i % 2], x, 0.95, -6); bx(0.24, 0.03, 0.02, '#3a6070', x, 1.6, -5.84); } const a = mouth(blush(who(MI, 0.35, -5.1, 0.5))), k = who(KY, 1.05, -5.1, -0.5); cyl(0.36, 0.38, 6, '#f0e8dc', -1.05, 3, -3.7, G, 24); const s = mouth(who(SU, -0.52, -3.75, 0.55), 0.06, '#a03a50'); lamp('#fff4e8', 9, 8, 0, 3, -1.8); return { a, k, s }; });
const E1 = set(() => { bx(14, 9, 0.2, '#5a78b8', 0, 3, -7); bx(80, 0.05, 30, '#6a86c0', 0, 0.02, -10); const ph = grp(0, 1.32, -3.7); bx(1.2, 2.0, 0.1, '#1c1e28', 0, 0, 0, 0, ph); bx(1.08, 1.84, 0.02, gl('#ffffff'), 0, 0, 0.055, 0, ph); const pn = grp(0, 0, 0.07, 0, ph); const cs = ['#ffd0dc', '#cfe4ff', '#fff0b8', '#d8f0d0']; const cells = []; for (let i = 0; i < 4; i++) { const g = grp(0, 0, 0, 0, pn); bx(0.98, 0.52, 0.01, gl('#1c1e28'), 0, 0, 0, 0, g); bx(0.94, 0.48, 0.012, gl(cs[i]), 0, 0, 0.002, 0, g); const f = grp(i % 2 ? 0.22 : -0.22, -0.06, 0.012, 0, g); disc(0.12, gl('#f8dcc8'), 0, 0, 0, f); const hr = disc(0.13, gl(i % 2 ? '#241c1c' : '#5a3428'), 0, 0.03, -0.002, f); for (const s of [-1, 1]) disc(0.014, gl('#14161c'), s * 0.045, 0, 0.004, f); const bl = disc(0.12, gl('#ffffff'), i % 2 ? -0.22 : 0.22, 0.08, 0.012, g); bl.scale.set(1.4, 0.8, 1); if (i % 2) heart(0.05, gl('#ff6a88'), -0.22, 0.08, 0.014, g).scale.z = 0.01; else for (let k = 0; k < 3; k++) disc(0.014, gl('#6a6a78'), 0.18 + k * 0.04, 0.08, 0.016, g); cells.push(g); } bx(0.3, 0.04, 0.03, '#0c0e14', 0, 0.95, 0.06, 0, ph); const h = []; for (let i = 0; i < 9; i++) h.push(heart(0.1, gl(['#ff9ab8', '#ffffff'][i % 2]), 0, 0, 0)); lamp('#f0f4ff', 10, 8, 0, 3, -1.6); return { ph, cells, h }; });
const Y = mark('2018', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 0.8 });
const E2 = set(() => { bx(14, 9, 0.2, '#2c2450', 0, 3, -7); bx(80, 0.05, 30, '#3a2e60', 0, 0.02, -10); cyl(1.35, 1.45, 0.24, '#6a58a8', 0, 0.12, -4.2, G, 36); const bm = [-1, 0, 1].map(s => { const q = new THREE.Mesh(new THREE.ConeGeometry(0.75, 5, 24, 1, true), new THREE.MeshBasicMaterial({ color: ['#8ac0ff', '#fff0c0', '#ff9ad0'][s + 1], transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })); return add(q, s * 0.9, 2.5, -4.9); }); const st = who(MAN('#ffffff', { hair: '#14141c', pants: '#1c1c28' }), 0, -4.1); st.position.y = 0.24; const mc = grp(0, -0.68, 0.08, 0, st.userData.arms[1]); cyl(0.03, 0.03, 0.2, '#1c1e28', 0, 0, 0, mc); sph(0.06, '#c8ccd8', 0, -0.13, 0, mc); const f = []; for (let i = 0; i < 9; i++) { const g = grp(-1.2 + i * 0.3, 0.72 + (i % 2) * 0.08, -2.9); cyl(0.035, 0.035, 0.3, gl(['#8affc8', '#ff9ad0', '#8ac8ff'][i % 3]), 0, 0.2, 0, g, 10); bx(0.09, 0.2, 0.09, '#1a1630', 0, 0, 0, 0, g); f.push(g); } const s = []; for (let i = 0; i < 16; i++) s.push(sph(0.026, gl('#fff0b0'), 0, 0, 0)); lamp('#fff0f8', 10, 8, 0, 3, -2); return { bm, st, f, s }; });
const F1 = set(() => { room(8, 9, '#f8d8a8', '#c09870', -5.2); bx(2.4, 2.3, 0.08, '#ffffff', 0, 2.0, -5.08); bx(2.2, 2.1, 0.06, gl('#bfe4f8'), 0, 2.0, -5.03); disc(0.4, gl('#fff4c0'), 0.6, 2.4, -4.99); bx(0.06, 2.1, 0.08, '#ffffff', 0, 2.0, -4.96); const a = mouth(blush(who(MI, 0, -3.7)), 0.13); const hm = grp(0, -0.7, 0.12, 0, a.userData.arms[0]); hm.rotation.x = 1.6; ring(0.17, 0.03, '#ff8aa8', 0, 0.26, 0, hm); disc(0.16, gl('#e4f4ff'), 0, 0.26, 0.005, hm); cyl(0.025, 0.025, 0.22, '#ff8aa8', 0, 0, 0, hm); const h = []; for (let i = 0; i < 14; i++) h.push(i % 2 ? heart(0.1, gl(['#ff7a98', '#ffb8c8'][(i >> 1) % 2]), 0, 0, 0) : sph(0.028, gl('#fffbe0'), 0, 0, 0)); lamp('#fff0d8', 9, 8, 0, 3, -1.6); return { a, h }; });
const F2 = set(() => { bx(14, 9, 0.2, '#e87a98', 0, 3, -7); bx(80, 0.05, 30, '#d86a8a', 0, 0.02, -10); const c = grp(0, 1.36, -3.6); bx(1.9, 1.15, 0.06, '#ffffff', 0, 0, 0, 0, c); bx(1.9, 0.24, 0.065, '#5a78c8', 0, 0.455, 0.002, 0, c); bx(0.24, 0.06, 0.07, '#e87a98', 0, 0.5, 0.004, 0, c); bx(0.62, 0.7, 0.02, '#cfe4f4', -0.55, -0.1, 0.035, 0, c); const f = grp(-0.55, -0.1, 0.05, 0, c); disc(0.19, gl('#5a3428'), 0, 0.06, 0, f); bx(0.36, 0.3, 0.01, gl('#5a3428'), 0, -0.08, 0, 0, f); disc(0.15, gl('#f8dcc8'), 0, 0.02, 0.01, f); bx(0.42, 0.16, 0.01, gl('#f4a8bc'), 0, -0.26, 0.012, 0, f); for (const s of [-1, 1]) disc(0.018, gl('#14161c'), s * 0.055, 0.03, 0.014, f); for (let i = 0; i < 4; i++) bx([0.7, 0.55, 0.65, 0.4][i], 0.055, 0.02, '#a8b0c0', 0.22 + [0.7, 0.55, 0.65, 0.4][i] / 2 - 0.35, 0.14 - i * 0.16, 0.035, 0, c); cyl(0.012, 0.012, 1.6, '#5a78c8', -0.12, 1.3, 0, c).rotation.z = 0.12; cyl(0.012, 0.012, 1.6, '#5a78c8', 0.12, 1.3, 0, c).rotation.z = -0.12; const h = []; for (let i = 0; i < 12; i++) h.push(heart(0.1, gl(['#ffffff', '#ffd0dc'][i % 2]), 0, 0, 0)); lamp('#fff0f0', 10, 8, 0, 3, -1.4); return { c, h }; });
const TT = mark('私のIDは○○○○美人', PAPER, { w: 940, h: 160, size: 88, color: INK, sx: 1.95 });

const VIEWS = [
  (c, d) => { open(A1); air('#f0c8d0', 1.15, 1.0); arms(A1.a, -0.3, -2.1 + Math.sin(c * 1.8) * 0.08); A1.a.userData.arms[1].rotation.z = -0.25; nod(A1.a, 0, -0.25 + Math.sin(c * 1.2) * 0.12); arms(A1.r, -2.1 + Math.sin(c * 1.8) * 0.08, -0.3); nod(A1.r, 0, Math.sin(c * 1.2) * 0.12); rise(A1.p, c, 0.2, 1.0, -3.8, 2.0, 1.4); P0(c, d, 0, 1.45); at(Q0, -0.55, 2.24, -3.2, (c - 2.2) / 0.2); },
  (c, d) => { open(A2); air('#5a6480', 1.3, 0.95); nod(A2.a, 0.4, Math.sin(c * 1.2) * 0.06); arms(A2.a, -0.35, -0.35); A2.o.forEach((p, i) => { p.userData.arms[i % 2 ? 0 : 1].rotation.x = -1.5 + Math.sin(c * 3 + i) * 0.1; p.position.y = Math.abs(Math.sin(c * 3 + i)) * 0.03; }); A2.rn.forEach((m, i) => { m.visible = false; }); P0(c, d, 0, 1.4); },
  (c, d) => { open(B1, -4); air('#a8dcf4', 1.2, 1.2); arms(B1.a, -0.5, -0.5); B1.a.userData.arms[0].rotation.z = -0.25; B1.a.userData.arms[1].rotation.z = 0.25; nod(B1.a, 0.18, Math.sin(c * 2) * 0.25); arms(B1.l, -0.4, -1.7 + Math.sin(c * 6) * 0.15); arms(B1.r, -1.7 - Math.sin(c * 6) * 0.15, -0.4); rise(B1.h, c, 0, 1.6, -4.3, 2.4, 1.1, 1.1); P0(c, d, 0, 1.45); at(KR, -0.72, 2.2, -3.4, (c - 0.6) / 0.2); at(KR2, 0.72, 2.34, -3.4, (c - 1.2) / 0.2); },
  (c, d) => { open(B2, -4); air('#e8e0cc', 1.1, 1.0); arms(B2.k, -0.2, -0.2); nod(B2.k, 0, -0.1 - clamp(c - 1.4) * 0.3); arms(B2.a, -0.4, -1.3); B2.a.position.y = Math.max(0, Math.sin(Math.min(c, 1.2) * 2.6)) * 0.06; nod(B2.a, -0.06, 0); B2.o.forEach((p, i) => nod(p, 0.25, Math.sin(c + i) * 0.1)); P0(c, d, 0, 1.45); at(A0, -0.62, 2.24, -3.2, (c - 0.7) / 0.2); },
  (c, d) => { open(C1); air('#6a5a98', 1.1, 0.8); arms(C1.a, -2.5, -2.5); C1.a.userData.arms[0].rotation.z = 0.3; C1.a.userData.arms[1].rotation.z = -0.3; nod(C1.a, 0.1, Math.sin(c * 4) * 0.12); C1.e.forEach((g, i) => { const b = Math.sin(c * 1.7 + i * 1.3) > 0.96 ? 0.1 : 1; g.scale.y = g.scale.x * b; const dx = -g.position.x * 0.07; g.userData.p.position.set(dx + Math.sin(c * 2 + i) * 0.02, -0.02, 0.01); }); C1.sw.forEach((m, i) => { m.position.y = 2.0 - ((c * 0.5 + i * 0.5) % 1) * 0.35; }); C1.h.scale.setScalar(0.13 * (1 + Math.max(0, Math.sin(c * 7)) * 0.35)); P0(c, d, 0, 1.5); at(DK, 0, 2.24, -3.2, (c - 0.8) / 0.2); },
  (c, d) => { open(C2, -4); air('#f8c8a0', 1.15, 1.1); arms(C2.a, -0.3, -2.15); C2.a.userData.arms[1].rotation.z = -0.35; nod(C2.a, 0.1, Math.sin(c * 3) * 0.08); arms(C2.k, -0.2, -0.2); nod(C2.k, 0.05 + Math.max(0, Math.sin(c * 2.2)) * 0.12, 0); P0(c, d, 0, 1.45); at(HM, -0.55, 2.26, -3.3, (c - 0.8) / 0.2); },
  (c, d) => { open(D1, -4); air('#90b8d8', 1.15, 1.1); arms(D1.k, -1.45, -0.2); D1.k.userData.arms[0].rotation.x = -0.2; D1.k.userData.arms[1].rotation.x = -1.5; D1.k.position.x = 0.12 - (1 - ease(clamp(c / 0.5))) * 0.4; D1.s.position.x = 0.92 + ease(clamp((c - 0.6) / 0.5)) * 0.08; arms(D1.s, -1.9 + Math.sin(c * 4) * 0.1, -0.8); nod(D1.s, -0.1); arms(D1.a, -0.8, -0.8); nod(D1.a, 0.05, 0.1); P0(c, d, 0, 1.45); at(YM, 0.0, 2.24, -3.3, (c - 0.6) / 0.2); },
  (c, d) => { open(D2, -5); air('#c8dcd8', 1.1, 1.0); arms(D2.a, -0.3, -0.9 + Math.sin(c * 4) * 0.1); arms(D2.k, -0.3, -0.3); nod(D2.a, 0, Math.sin(c * 2) * 0.1); arms(D2.s, -1.9, -0.3); D2.s.position.x = -0.5 + Math.sin(c * 1.2) * 0.05; nod(D2.s, 0, -0.35 + Math.sin(c * 1.4) * 0.3); P0(c, d, 0, 1.45); at(AY, -0.45, 2.3, -3.2, (c - 0.8) / 0.2); },
  (c, d) => { open(E1); air('#5a78b8', 1.1, 0.95); E1.ph.rotation.y = Math.sin(c * 0.9) * 0.18; const q = c / 1.3, o = 0.56 * (Math.floor(q) + ease(clamp((q % 1) * 3))); E1.cells.forEach((g, i) => { const y = ((i * 0.56 + o) % 2.24) - 1.12; g.position.y = y; g.visible = Math.abs(y) < 0.68; }); rise(E1.h, c, 0, 0.9, -4.4, 2.6, 1.7, 1.3); P0(c, d, 0, 1.45); at(Y, 0.7, 2.2, -3.2, (c - 0.6) / 0.3); },
  (c, d) => { open(E2, -4); air('#2c2450', 1.05, 0.75); E2.bm.forEach((m, i) => { m.rotation.z = Math.sin(c * 1.2 + i * 2) * 0.2; }); arms(E2.st, -0.2, -1.6); E2.st.userData.arms[0].rotation.z = -0.9 - Math.sin(c * 2) * 0.15; E2.st.userData.arms[1].rotation.z = -0.4; nod(E2.st, 0, Math.sin(c * 1.6) * 0.15); E2.f.forEach((g, i) => { g.rotation.z = Math.sin(c * 4 + i * 0.4) * 0.35; }); rise(E2.s, c, 0, 0.9, -4.6, 3.0, 1.8, 1.2); P0(c, d, 0, 1.45); },
  (c, d) => { open(F1); air('#f8d8a8', 1.15, 1.05); arms(F1.a, -1.5 + Math.sin(c * 1.4) * 0.05, -0.3); F1.a.userData.arms[0].rotation.z = -0.25; F1.a.userData.arms[1].rotation.z = 0.2; F1.a.position.y = Math.abs(Math.sin(c * 2)) * 0.025; nod(F1.a, 0, Math.sin(c * 1.4) * 0.14); rise(F1.h, c, 0, 1.1, -4.2, 2.2, 1.4, 1.15); P0(c, d, 0, 1.45); },
  (c, d) => { open(F2); air('#e87a98', 1.1, 0.95); F2.c.rotation.y = Math.sin(c * 1.1) * 0.22; F2.c.rotation.z = Math.sin(c * 1.5) * 0.04; rise(F2.h, c, 0, 0.8, -4.6, 2.8, 1.7, 1.2); P0(c, d, 0, 1.45); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['新しい顔で、新しい生活', 'だれにも言えない、過去', 'ほめられても、とまどう', 'まさか、あの人が', 'ばれたら、どうしよう', 'ふたりだけの、秘密', 'クールで、やさしい彼', '見ている、もうひとり', '2018年の韓国ドラマ', 'あの、人気スター', '自分を、好きになる', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '大学に入る前に、彼女は<br>自分の顔を、変えた。'],
  [4.6, 9.0, 'ずっと、見た目のことで<br>つらい思いをしてきたから。'],
  [9.2, 13.2, '「キレイだね」と言われても、<br>彼女は、まだ慣れない。'],
  [13.2, 17.0, 'そんなとき、同じ新入生に<br>中学の同級生を、見つける。'],
  [17.2, 21.0, '昔の自分を、知っている人。<br>ばれたら、どうしよう。'],
  [21.0, 25.0, '彼女は、彼に頼む。<br>「昔の顔は、秘密にして」。'],
  [25.2, 29.0, '彼は、クールに見えて<br>困ったときに、助けてくれる。'],
  [29.0, 33.0, 'そんなふたりの関係を、<br>学科の人気者が、あやしむ。'],
  [33.2, 37.4, '2018年の、韓国ドラマ。<br>原作は、人気のウェブ漫画。'],
  [37.4, 41.8, '相手役は、チャ・ウヌ。<br>「顔の天才」と呼ばれるスター。'],
  [42.2, 45.6, '本当の美しさって、なに？<br>自分を好きになる、恋の物語。'],
  [45.6, 49.0, 'タイトルは、<br>「私のIDは○○○○美人」。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>私のIDはカンナム美人。'],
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
    id: 'q296', v2: true, answer: '私のIDはカンナム美人',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 29610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [13.2, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [18.2, 'bubble'], [21.0, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.0, 'whoosh'], [30.4, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '大学に入る前に、彼女は自分の顔を、変えた': 'だいがくにはいるまえに、かのじょはじぶんのかおを、かえた', '見た目のことでつらい思い': 'みためのことでつらいおもい', '言われても、彼女は、まだ慣れない': 'いわれても、かのじょは、まだなれない', '同じ新入生に中学の同級生を、見つける': 'おなじしんにゅうせいにちゅうがくのどうきゅうせいを、みつける', '昔の自分を、知っている人': 'むかしのじぶんを、しっているひと', '彼女は、彼に頼む': 'かのじょは、かれにたのむ', '昔の顔は、秘密にして': 'むかしのかおは、ひみつにして', '彼は、クールに見えて困ったときに、助けて': 'かれは、クールにみえてこまったときに、たすけて', '関係を、学科の人気者が': 'かんけいを、がっかのにんきものが', '2018年の、韓国ドラマ': 'にせんじゅうはちねんの、かんこくドラマ', '原作は、人気のウェブ漫画': 'げんさくは、にんきのウェブまんが', '相手役は、チャ・ウヌ': 'あいてやくは、チャ・ウヌ', '「顔の天才」と呼ばれる': 'かおのてんさいとよばれる', '本当の美しさって': 'ほんとうのうつくしさって', '自分を好きになる、恋の物語': 'じぶんをすきになる、こいのものがたり', '「私のIDは○○○○美人」': 'わたしのアイディーは、まるまるまるまるびじん', '私のIDはカンナム美人': 'わたしのアイディーはカンナムびじん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\n大学に入る前に、彼女は自分の顔を変えた。ずっと、見た目のことでつらい思いをしてきたから。「キレイだね」と言われても、まだ慣れない。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', 'FOD', '韓国ドラマ', '恋愛ドラマ'],
  },
});
applyQuizCards({ answer: '私のIDは<br>カンナム美人', info: 'U-NEXT・FOD｜韓国ドラマ・2018年', answerSize: 124 });
