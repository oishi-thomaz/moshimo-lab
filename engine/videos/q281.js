import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #281 罪の声（映画・日本・2020年10月30日公開・142分。U-NEXT・Hulu・Prime Video で見放題、
//   JustWatch 日本版（定額：Amazon Prime Video・Hulu・U-NEXT）と Filmarks の配信欄 filmarks.com/movies/83891/vod（見放題）で2026/12/23確認。
//   Filmarks 3.8・レビュー91,813件 filmarks.com/movies/83891）
// 確かめた事実（2026/12/23）：
//   ・eiga.com/movie/91122：京都でテーラーを営む男が父の遺品の中にカセットテープを見つけ、再生すると幼いころの自分の声が聞こえてくる。30年以上前の未解決事件で使われた脅迫テープの声と同じだった。
//     もう1人の主人公は事件を追う特別企画班の新聞記者。犯行グループは脅迫テープに3人の子どもの声を使用。第44回日本アカデミー賞 最優秀脚本賞。2020年製作／142分／日本
//   ・ja.wikipedia.org 罪の声：仕立て屋は母・妻・娘との4人暮らし
// 構成：1 父の遺品から古いテープ・再生すると幼い自分 → 2 紳士服の仕立て屋・家族と暮らす → 3 昔の大事件と同じテープ・30年以上未解決
//   → 4 もう1人は新聞記者・別々に真相へ → 5 2020年の日本のミステリー・最優秀脚本賞 → 6 決め手：3人の子どもの録音・○の○
// 誰が作ったか・犯人・子どもたちのその後は言わない。人物名・企業名・もとになった実在の事件の名前は出さない。俳優の顔・有名な場面の構図は使わない
// 声 という言葉は題名に入っているので、6段目の前には使わない
const S = quizStage({ bg: '#2a2a30', floor: '#4a4440', fogNear: 26, fogFar: 90 });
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
const HERO = { skin: '#f0c8a8', hair: '#241e1c', shirt: '#e8e4da', pants: '#3a4250' };
const REP = { skin: '#e8c0a0', hair: '#2a2422', shirt: '#6a7480', pants: '#33363e' };
const WIFE = { skin: '#f6d8c4', hair: '#4a3024', shirt: '#c88a6a', pants: '#6a5a6a', long: true }, GRAN = { skin: '#eec8ac', hair: '#b8b4b0', shirt: '#7a6a8a', pants: '#4a4450', long: true };
const KID = (c, l) => ({ skin: '#f8d8c0', hair: '#2a201c', shirt: c, pants: '#4a5a7a', scale: 0.66, long: l });
const GOLD = '#e6b450', RED = '#e0242e', WOOD = '#7a5236';
// ラベルに文字のないカセットテープ。reel を回す
function tape(k = 1, c = '#2a2c34', lb = '#e8dcc0', par = G) { const t = grp(0, 0, 0, 0, par); bx(1.5, 0.95, 0.16, c, 0, 0, 0, 0, t); bx(1.3, 0.62, 0.02, lb, 0, 0.09, 0.09, 0, t); bx(1.3, 0.1, 0.02, RED, 0, 0.34, 0.1, 0, t); bx(0.78, 0.28, 0.03, '#3a3e48', 0, 0.02, 0.1, 0, t); bx(0.84, 0.18, 0.05, '#1c1e24', 0, -0.4, 0.09, 0, t); t.userData.r = [-1, 1].map(s => { const r = grp(s * 0.25, 0.02, 0.125, 0, t); const d = cyl(0.11, 0.11, 0.02, '#f4f4f0', 0, 0, 0, r); d.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const b = bx(0.03, 0.2, 0.03, '#3a3e48', 0, 0, 0.005, 0, r); b.rotation.z = i * Math.PI / 3; } return r; }); t.scale.setScalar(k); return t; }
const spin = (t, a) => t.userData.r.forEach(r => { r.rotation.z = -a; });
function paper(w, h, x, y, z, par = G) { const g = grp(x, y, z, 0, par); bx(w, h, 0.02, '#ece6d6', 0, 0, 0, 0, g); bx(w * 0.86, h * 0.14, 0.01, '#2a2a30', 0, h * 0.36, 0.015, 0, g); bx(w * 0.38, h * 0.3, 0.01, '#8a8a88', -w * 0.22, h * 0.06, 0.015, 0, g); for (let i = 0; i < 5; i++) bx(w * 0.36, h * 0.022, 0.01, '#6a6a68', w * 0.23, h * (0.19 - i * 0.065), 0.015, 0, g); for (let i = 0; i < 4; i++) bx(w * 0.84, h * 0.022, 0.01, '#6a6a68', 0, h * (-0.2 - i * 0.065), 0.015, 0, g); return g; }

const A1 = set(() => { room(8, 8, '#4c4038', '#5a4432', -4.2); bx(2.8, 0.1, 1.7, WOOD, 0, 0.8, -2.6); for (const s of [-1, 1]) bx(0.1, 0.8, 1.5, '#5a3a26', s * 1.25, 0.4, -2.6); const b = grp(0, 0.85, -2.7); const cb = '#b08a5a'; bx(1.7, 0.06, 1.1, cb, 0, 0.03, 0, 0, b); bx(1.7, 0.55, 0.05, cb, 0, 0.3, -0.55, 0, b); bx(1.7, 0.42, 0.05, '#c09a68', 0, 0.23, 0.55, 0, b); for (const s of [-1, 1]) bx(0.05, 0.5, 1.1, cb, s * 0.85, 0.27, 0, 0, b); bx(0.5, 0.4, 0.4, '#34405a', -0.5, 0.25, -0.2, 0.2, b); bx(0.36, 0.5, 0.1, '#6a2a2a', 0.55, 0.32, -0.3, -0.2, b); const w = cyl(0.13, 0.13, 0.05, GOLD, 0.45, 0.46, 0.15, b); w.rotation.x = 1.2; const h = who(HERO, 0, -3.95); const t = tape(0.62); const l = lamp('#ffdca0', 7, 7, 0.3, 2.9, -1.6); return { h, t, l }; });
const A2 = set(() => { room(8, 8, '#2c3040', '#2a2628', -4.6); bx(2.6, 0.1, 1.2, WOOD, 0, 0.72, -2.3); const p = grp(0, 0.77, -2.2); bx(1.5, 0.62, 0.42, '#3a3e48', 0, 0.31, 0, 0, p); for (const s of [-1, 1]) { const k = cyl(0.21, 0.21, 0.05, '#15171c', s * 0.5, 0.33, 0.21, p); k.rotation.x = Math.PI / 2; } for (let i = 0; i < 5; i++) bx(0.09, 0.05, 0.1, i === 1 ? RED : '#c8ccd4', -0.2 + i * 0.1, 0.64, 0.1, 0, p); const t = tape(0.3, '#e8dcc0', '#8a6a48', p); t.position.set(0, 0.34, 0.2); const h = who(HERO, -0.62, -3.3, 0.25); const k = grp(0.72, 0, -3.3, -0.3); const kd = makePerson(KID('#e8c860')); k.add(kd); kd.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.55; o.material.emissive && o.material.emissive.set('#4a5a80'); o.castShadow = false; } }); k.position.y = 0.55; const w = [0, 1, 2].map(i => { const r = ring(0.4, 0.018, gl('#ffd890', 0.8), 0, 1.15, -2.0); return r; }); lamp('#a8c0ff', 7, 6, 0.8, 2.6, -2.2); lamp('#ffd090', 4, 5, -1, 2, -1); return { p, t, h, k, w }; });
const Q = mark('？', RED, { sx: 0.4 });
const B1 = set(() => { room(8, 8, '#6a5a48', '#5a4030', -4.5); for (let r = 0; r < 3; r++) { bx(3.4, 0.07, 0.4, '#8a6240', 0, 1.35 + r * 0.72, -4.2); for (let i = 0; i < 8; i++) { const c = cyl(0.15, 0.15, 0.38, ['#2e3a52', '#6a6e78', '#5a3030', '#3a4a3e', '#a89878'][(i + r * 2) % 5], -1.4 + i * 0.4, 1.55 + r * 0.72, -4.15); c.rotation.x = Math.PI / 2; } } const m = grp(0.62, 0, -2.8); cyl(0.04, 0.04, 0.9, '#3a2a20', 0, 0.45, 0, m); cyl(0.3, 0.34, 0.05, '#3a2a20', 0, 0.03, 0, m); bx(0.62, 0.85, 0.36, '#2e3a52', 0, 1.25, 0, 0, m); const v = cone(0.17, 0.42, '#f0ece0', 0, 1.5, 0.13, 3, m); v.rotation.x = Math.PI; bx(0.06, 0.34, 0.03, '#8a2a30', 0, 1.45, 0.24, 0, m); for (const s of [-1, 1]) { const a = bx(0.16, 0.7, 0.24, '#2e3a52', s * 0.4, 1.28, 0, 0, m); a.rotation.z = s * 0.12; } for (let i = 0; i < 2; i++) bx(0.05, 0.05, 0.02, GOLD, 0.05, 1.12 - i * 0.18, 0.19, 0, m); cyl(0.09, 0.11, 0.16, '#c8a070', 0, 1.75, 0, m); const h = who(HERO, -0.42, -2.75, 0.9); const tp = bx(0.06, 0.8, 0.015, '#f4d040', 0, -0.05, 0.02, 0, h); tp.position.set(0.2, 1.25, 0.16); bx(0.06, 0.8, 0.015, '#f4d040', -0.2, 1.25, 0.16, 0, h); lamp('#ffe0b0', 7, 8, 0, 3.4, -1.6); return { h, m }; });
const B2 = set(() => { room(8, 8, '#d8c8b0', '#9a7450', -4.5); cyl(1.15, 1.15, 0.08, '#a8764a', 0, 0.76, -2.9, G, 30); cyl(0.12, 0.2, 0.74, '#7a5236', 0, 0.38, -2.9); const L = [[HERO, -1.05, -3.2, 0.9], [WIFE, 1.05, -3.2, -0.9], [GRAN, -0.42, -4.0, 0.15], [KID('#f08aa0', true), 0.42, -3.95, -0.15]]; const p = L.map(([o, x, z, r], i) => sit(who(o, x, z, r), i === 3 ? 0.12 : -0.22)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6; cyl(0.17, 0.1, 0.1, ['#f4f4f0', '#6a90b0'][i % 2], Math.cos(a) * 0.72, 0.85, -2.9 + Math.sin(a) * 0.72); } cyl(0.3, 0.3, 0.18, '#c84a3a', 0, 0.89, -2.9); const st = [0, 1, 2].map(i => sph(0.09, gl('#ffffff', 0.5), 0, 1.1, -2.9)); cyl(0.36, 0.5, 0.22, '#f8e0a0', 0, 3.1, -2.9); lamp('#ffe0a0', 8, 7, 0, 2.7, -2.5); return { p, st }; });
const C1 = set(() => { room(8, 8, '#22242e', '#1c1c22', -4.6); const a = tape(0.5), b = tape(0.5, '#2a2c34', '#b8b4a8'); a.position.set(0, 1.62, -2.9); b.position.set(0, 1.62, -2.9); lamp('#ffe0b0', 6, 6, -0.8, 2.6, -1.2); lamp('#ff5a4a', 6, 6, 1.0, 0.8, -1.2); return { a, b }; });
const EQ = mark('＝', RED, { sx: 0.27 });
const C2 = set(() => { room(8, 9, '#3a3e44', '#2c2c30', -5); for (const s of [-1, 1]) for (let r = 0; r < 5; r++) { bx(1.1, 0.06, 2.6, '#6a6e76', s * 1.45, 0.3 + r * 0.68, -3.6); for (let i = 0; i < 4; i++) bx(0.8, 0.42, 0.5, ['#a8845a', '#8a6a48', '#b89468'][(i + r) % 3], s * 1.4, 0.55 + r * 0.68, -4.6 + i * 0.62); } const ck = grp(0, 2.5, -4.8); const f = cyl(0.42, 0.42, 0.06, '#f4f0e6', 0, 0, 0, ck); f.rotation.x = Math.PI / 2; const h1 = grp(0, 0, 0.06, 0, ck), h2 = grp(0, 0, 0.06, 0, ck); bx(0.04, 0.34, 0.02, '#22242a', 0, 0.16, 0, 0, h1); bx(0.05, 0.22, 0.02, RED, 0, 0.1, 0, 0, h2); const s = who({ skin: '#1a1a20', hair: '#121216', shirt: '#1a1a20', pants: '#121216' }, 0, -4.3); cyl(0.36, 0.36, 0.04, '#121216', 0, 0.5, 0, s.userData.head); cyl(0.22, 0.24, 0.2, '#121216', 0, 0.6, 0, s.userData.head); s.userData.head.children.slice(1, 5).forEach(m => { m.visible = false; }); lamp('#a8c0e0', 6, 7, 0, 3.6, -2.2); return { h1, h2, s }; });
const Y30 = T('30年以上', RED, '#ffffff', 0.95);
const D1 = set(() => { room(9, 9, '#a8b0b8', '#6a6a70', -5); for (let i = 0; i < 3; i++) bx(1.1, 1.3, 0.06, gl('#d8ecfa'), -1.4 + i * 1.4, 2.7, -4.86); bx(2.4, 0.08, 1.0, '#c8c4bc', 0, 0.8, -2.5); for (const s of [-1, 1]) bx(0.08, 0.8, 0.9, '#8a8a90', s * 1.1, 0.4, -2.5); const st = (x, n) => { for (let i = 0; i < n; i++) bx(0.5, 0.06, 0.66, ['#f4f0e4', '#d8d4c8', '#c8d0d8'][i % 3], x, 0.87 + i * 0.065, -2.5, Math.sin(i * 2) * 0.12); }; st(-0.85, 11); st(0.88, 7); const h = who(REP, 0, -3.3); const n = paper(0.72, 0.9, 0, 1.12, -2.72); n.rotation.x = -0.35; for (let i = 0; i < 2; i++) who({ skin: '#e8c0a0', hair: '#3a3230', shirt: '#d8d8d4', pants: '#3a3e48' }, -1.5 + i * 3, -4.3, 0.4 - i * 0.8); return { h, n }; });
const D2 = set(() => { bx(80, 0.05, 40, '#3a3e4a', 0, 0.03, -14); const L = (x, r) => { const m = bx(0.34, 0.03, 8, gl('#e6b450'), x, 0.07, -5.4, r); return m; }; L(-1.15, -0.27); L(1.15, 0.27); const d = bx(1.3, 2.7, 0.14, '#5a3426', 0, 1.35, -9.4); bx(1.6, 2.95, 0.1, gl('#ffe8b0'), 0, 1.45, -9.5); sph(0.07, GOLD, 0.45, 1.3, -9.3); const a = who(HERO, -1.4, -4, Math.PI - 0.27), b = who(REP, 1.4, -4, Math.PI + 0.27); bx(0.3, 0.24, 0.1, '#6a4a30', 0, -0.72, 0, 0, b.userData.arms[1]); lamp('#ffe0a0', 9, 9, 0, 2.6, -8); return { a, b, d }; });
const Q2 = T('真相', RED, '#ffffff', 1.5);
const E1 = set(() => { room(9, 9, '#3a3440', '#2a2428', -5); bx(2.9, 1.8, 0.1, '#101014', 0, 1.95, -4.5); bx(2.7, 1.6, 0.04, gl('#7a4a50'), 0, 1.95, -4.43); const t = tape(0.95); t.position.set(0, 1.72, -4.3); [-0.55, 0.55].forEach((x, i) => sit(who([WIFE, REP][i], x, -1.9, Math.PI), -0.3)); bx(2.2, 0.6, 0.3, '#5a4048', 0, 0.5, -1.45); lamp('#ffb0a0', 4, 7, 0, 1.8, -3.4); return { t }; });
const Y20 = mark('2020', GOLD, { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.3 });
const E2 = set(() => { room(9, 9, '#3a1c24', '#241418', -5); for (let i = 0; i < 12; i++) bx(0.3, 5, 0.2, i % 2 ? '#6a2430' : '#561c28', -3.3 + i * 0.6, 2.6, -4.6); cyl(0.75, 0.85, 0.9, '#e8dcc0', 0, 0.45, -2.9); const b = grp(-0.28, 0.93, -2.8, 0.2); for (let i = 0; i < 6; i++) bx(0.62, 0.05, 0.8, i % 2 ? '#f8f4e8' : '#ece4d0', 0, 0.03 + i * 0.05, 0, Math.sin(i * 2.2) * 0.06, b); for (let i = 0; i < 5; i++) bx(0.4, 0.012, 0.03, '#4a4a50', -0.04, 0.315, -0.24 + i * 0.11, 0, b); const m = new THREE.MeshStandardMaterial({ color: '#f0c040', metalness: 0.6, roughness: 0.3, emissive: '#6a4a10' }); const t = grp(0.38, 0.9, -2.9); bx(0.32, 0.14, 0.32, '#22242c', 0, 0.07, 0, 0, t); cyl(0.05, 0.12, 0.3, m, 0, 0.29, 0, t); cyl(0.26, 0.1, 0.42, m, 0, 0.62, 0, t); const pn = grp(-0.2, 1.75, -2.6); cyl(0.035, 0.035, 0.6, '#22304a', 0, 0.35, 0, pn, 8); cone(0.035, 0.12, GOLD, 0, 0, 0, 8, pn).rotation.x = Math.PI; lamp('#ffe8b0', 9, 9, 0, 3.6, -0.6); return { t, pn }; });
const SC = T('最優秀脚本賞', RED, '#ffffff', 0.9);
const F1 = set(() => { room(8, 8, '#262a36', '#1e1e24', -4.6); const k = [KID('#e8c860'), KID('#7ab0d8'), { ...KID('#e08a90', true), scale: 0.8 }].map((o, i) => who(o, -0.8 + i * 0.8, -3.2)); const mc = [0, 1, 2].map(i => { const g = grp(-0.8 + i * 0.8, 0, -2.75); cyl(0.02, 0.02, 0.8, '#8a8e98', 0, 0.4, 0, g, 8); cyl(0.14, 0.16, 0.04, '#3a3e48', 0, 0.03, 0, g); sph(0.07, '#c8ccd4', 0, 0.84, 0, g); return g; }); const t = tape(0.72); t.position.set(0, 1.95, -3.6); const w = []; for (let i = 0; i < 15; i++) w.push(bx(0.09, 1, 0.05, gl('#ff6a5a'), -1.26 + i * 0.18, 1.95, -3.95)); lamp('#ffe0b0', 7, 7, 0, 2.6, -1.2); return { k, t, w }; });
const F2 = set(() => { room(8, 8, '#1c1e28', '#18181e', -4.6); const t = tape(1.15); t.position.set(0, 1.45, -3); const w = [0, 1, 2, 3].map(i => ring(1, 0.02, gl('#ffd890', 0.6), 0, 1.45, -3.4)); lamp('#ffd8a0', 8, 7, -0.8, 2.8, -1); lamp('#ff5a4a', 5, 6, 1.4, 0.6, -1.2); return { t, w }; });
const TT = mark('○ の ○', '#f4f0e6', { w: 620, h: 170, size: 120, color: '#14161c', sx: 1.5 });

const VIEWS = [
  (c, d) => { open(A1); air('#3a302a', 1.0, 0.85); const u = ease(clamp((c + 0.6) / 2.2)); A1.t.position.set(0, 1.1 + u * 0.45, -2.35); A1.t.rotation.set(-0.15, Math.sin(c * 1.4) * 0.3, 0.06); arms(A1.h, -0.5 - u * 0.75); A1.h.userData.head.rotation.x = 0.28; pan(c, d, [0.6, 2.4, 1.0], [0.15, 2.2, 0.2], [0, 1.45, -2.9]); },
  (c, d) => { open(A2); air('#1e2230', 0.9, 0.6); spin(A2.t, c * 3); A2.k.position.y = 0.55 + Math.sin(c * 2) * 0.05; A2.w.forEach((r, i) => { const k = (c * 0.6 + i / 3) % 1; r.scale.setScalar(0.4 + k * 2.6); r.material.opacity = 0.7 * (1 - k); }); A2.h.userData.head.rotation.y = 0.55; const u = clamp((c - 0.8) / 0.4); arms(A2.h, -0.3 - u * 0.4, -0.2); A2.h.position.x = -0.62 - u * 0.08; pan(c, d, [0.5, 1.9, 1.4], [0.05, 1.8, 0.7], [0, 1.38, -2.9]); Q.position.set(0.08, 1.92, -3.1); Q.userData.pop((c - 1.2) / 0.3); },
  (c, d) => { open(B1); air('#6a5a48', 1.0, 0.95); arms(B1.h, -1.35 + Math.sin(c * 2.4) * 0.14, -1.0 + Math.sin(c * 2.4 + 1) * 0.2); pan(c, d, [-0.5, 1.9, 1.3], [0.3, 1.8, 0.7], [0.08, 1.45, -3]); },
  (c, d) => { open(B2); air('#d8c8b0', 1.05, 0.95); B2.p.forEach((p, i) => { arms(p, -0.9, -1.0 + Math.sin(c * 4 + i * 1.7) * 0.25); p.userData.head.rotation.y = Math.sin(c * 1.5 + i * 2) * 0.35; }); B2.st.forEach((s, i) => { const k = (c * 0.5 + i / 3) % 1; s.position.y = 1.05 + k * 0.5; s.scale.setScalar(0.5 + k); s.material.opacity = 0.45 * (1 - k); }); pan(c, d, [0.6, 2.2, 1.4], [0, 2.1, 0.8], [0, 1.3, -3.2]); },
  (c, d) => { open(C1); air('#16181f', 0.9, 0.6); [C1.a, C1.b].forEach((t, i) => { spin(t, c * 3); const u = ease(clamp((c - i * 0.35) / 0.6)); t.position.x = lerp(i ? 2.6 : -2.6, i ? 0.56 : -0.56, u); }); pan(c, d, [0.4, 1.8, 0.8], [0, 1.7, 0.5], [0, 1.4, -2.9]); EQ.position.set(0, 1.62, -2.7); EQ.userData.pop((c - 1.2) / 0.25); },
  (c, d) => { open(C2); air('#22262c', 0.9, 0.7); C2.h1.rotation.z = -c * 6; C2.h2.rotation.z = -c * 0.9; C2.s.rotation.y = Math.sin(c * 0.8) * 0.4; pan(c, d, [0.4, 1.8, 1.2], [0, 1.8, 0.2], [0, 1.55, -4.2]); pin(Y30, 0.7, 3.4); Y30.userData.pop((c - 0.8) / 0.25); },
  (c, d) => { open(D1); air('#a8b0b8', 1.05, 1.0); arms(D1.h, -1.0, -1.0); D1.n.rotation.z = Math.sin(c * 1.6) * 0.04; D1.h.userData.head.rotation.x = 0.22 + Math.sin(c * 1.3) * 0.1; D1.h.userData.head.rotation.y = Math.sin(c * 0.9) * 0.2; pan(c, d, [0.7, 2.1, 1.2], [0.1, 2.0, 0.5], [0, 1.4, -3]); },
  (c, d) => { open(D2, -5); air('#1c2030', 0.95, 0.8); const u = clamp(c / 4); D2.a.position.set(lerp(-1.25, -0.72, u), 0, lerp(-3.7, -5.8, u)); D2.b.position.set(lerp(1.25, 0.72, u), 0, lerp(-3.7, -5.8, u)); [D2.a, D2.b].forEach((p, i) => { poseWalk(p, c * 7 + i, 0.9); }); pan(c, d, [0.3, 2.3, 1.2], [0, 2.2, 0.2], [0, 1.5, -6]); Q2.position.set(0, 1.7, -9.1); Q2.userData.pop((c - 0.6) / 0.3); },
  (c, d) => { open(E1); air('#221c24', 0.8, 0.5); spin(E1.t, c * 3); Y20.position.set(0, 2.45, -4.2); Y20.userData.pop((c - 0.7) / 0.3); pan(c, d, [0.6, 1.9, 1.5], [0.1, 1.85, 0.8], [0, 1.6, -4]); },
  (c, d) => { open(E2); air('#2a141a', 0.9, 0.75); E2.t.rotation.y = c; E2.pn.position.x = -0.3 + Math.sin(c * 5) * 0.12; E2.pn.position.y = 1.3 + Math.abs(Math.sin(c * 10)) * 0.02; E2.pn.rotation.z = -0.35; pan(c, d, [0.5, 2.1, 1.0], [0, 2.0, 0.3], [0, 1.35, -2.9]); SC.position.set(0, 1.93, -2.8); SC.userData.pop((c - 0.8) / 0.25); },
  (c, d) => { open(F1); air('#1a1c26', 0.95, 0.7); F1.k.forEach((p, i) => { p.userData.head.rotation.x = -0.05 + Math.sin(c * 7 + i * 2) * 0.07; }); spin(F1.t, c * 3); F1.w.forEach((b, i) => { b.scale.y = 0.55 + 0.4 * Math.abs(Math.sin(c * 4 + i * 0.8)); }); pan(c, d, [0.5, 1.7, 1.0], [0, 1.6, 0.4], [0, 1.3, -3.2]); },
  (c, d) => { open(F2); air('#12131a', 0.9, 0.6); spin(F2.t, c * 3); F2.t.rotation.y = Math.sin(c * 1.3) * 0.25; F2.w.forEach((r, i) => { const k = (c * 0.45 + i / 4) % 1; r.scale.setScalar(0.7 + k * 1.6); r.material.opacity = 0.6 * (1 - k); }); pan(c, d, [0.4, 1.8, 1.2], [0, 1.8, 0.8], [0, 1.62, -3]); pin(TT, 0.62, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [1, 2.0];
const LABELS = ['父の遺品から、古いテープ', '聞こえたのは、幼い自分', '主人公は、服の仕立て屋', '家族と、おだやかな日々', '大事件のテープと、同じ', '30年以上、犯人は不明', 'もう1人は、新聞記者', '2人は、別々に真相へ', '日本のミステリー映画', '日本アカデミー賞、脚本賞', '録音された、3人の子ども', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '父の遺品の中から、<br>古いテープが出てくる。'],
  [4.6, 9.0, '再生すると、話していたのは<br>幼いころの自分だった。'],
  [9.2, 13.2, '主人公は、<br>紳士服の仕立て屋。'],
  [13.2, 17.0, '家族と、<br>おだやかに暮らしていた。'],
  [17.2, 21.0, 'でもそのテープは、昔の<br>大事件で使われたものと同じ。'],
  [21.0, 25.0, '30年以上たっても、<br>犯人はわからないまま。'],
  [25.2, 29.0, 'もう1人の主人公は、<br>事件を追う新聞記者。'],
  [29.0, 33.0, '2人は別々に、<br>真相へ近づいていく。'],
  [33.2, 37.4, '2020年に公開された、<br>日本のミステリー映画。'],
  [37.4, 41.8, '日本アカデミー賞で、<br>最優秀脚本賞を受賞。'],
  [42.2, 45.6, '会社をおどすテープに、<br>3人の子どもが使われた。'],
  [45.6, 49.0, 'タイトルは、「○の○」。<br>たったの3文字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>罪の声。'],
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
    id: 'q281', v2: true, answer: '罪の声',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 28110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '父の遺品の中': 'ちちのいひんのなか', '古いテープが出てくる': 'ふるいテープがでてくる', '再生': 'さいせい', '話していた': 'はなしていた', '幼いころの自分': 'おさないころのじぶん', 'もう1人の主人公': 'もうひとりのしゅじんこう', '主人公': 'しゅじんこう', '紳士服の仕立て屋': 'しんしふくのしたてや', '家族': 'かぞく', '暮らしていた': 'くらしていた', '昔の大事件で使われた': 'むかしのだいじけんでつかわれた', 'ものと同じ': 'ものとおなじ', '30年以上': 'さんじゅうねんいじょう', '犯人': 'はんにん', '事件を追う新聞記者': 'じけんをおうしんぶんきしゃ', '2人は別々に': 'ふたりはべつべつに', '真相へ近づいて': 'しんそうへちかづいて', '2020年に公開': 'にせんにじゅうねんにこうかい', '日本のミステリー映画': 'にほんのミステリーえいが', '日本アカデミー賞': 'にほんアカデミーしょう', '最優秀脚本賞を受賞': 'さいゆうしゅうきゃくほんしょうをじゅしょう', '会社': 'かいしゃ', '3人の子どもが使われた': 'さんにんのこどもがつかわれた', '「○の○」': 'まるのまる', '3文字': 'さんもじ', '罪の声': 'つみのこえ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n父の遺品の中から、古いテープが出てくる。再生すると、話していたのは幼いころの自分だった。主人公は、紳士服の仕立て屋。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', 'Hulu', '映画好き', '邦画'],
  },
});
applyQuizCards({ answer: '罪の声', info: 'U-NEXT・Hulu｜映画・142分', answerSize: 150 });
