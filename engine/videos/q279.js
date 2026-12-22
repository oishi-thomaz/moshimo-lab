import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #279 8年越しの花嫁 奇跡の実話（映画・日本・2017年12月16日公開・119分。U-NEXT・Prime Video で見放題、
//   JustWatch 日本版（定額：Amazon Prime Video・U-NEXT）と Filmarks の配信欄 filmarks.com/movies/71372/vod（Prime Video・U-NEXT 見放題）で2026/12/22確認。
//   Filmarks 3.8・レビュー56,285件 filmarks.com/movies/71372）
// 確かめた事実（2026/12/22）：
//   ・eiga.com/movie/86101：YouTube 動画をきっかけに話題となり書籍化もされた実話の映画化。結婚を約束した20代のカップル。結婚式の3カ月前、彼女が原因不明の病に倒れ昏睡状態に。
//     彼は毎朝、出勤前に病院に通って回復を祈り続ける。数年後、彼女は少しずつ意識を取り戻すが、記憶障害で彼に関する記憶を失っていた。思い出の場所に連れて行っても思い出せない。
//     岡山県のカップルに起きた実話。2017年製作／119分／日本・2017年12月16日公開
// 構成：1 結婚式の3か月前に彼女が倒れる・原因はわからない → 2 眠ったまま・彼は毎朝、仕事の前に病院へ → 3 季節がめぐっても待ち続ける・数年後、少しずつ意識が戻る
//   → 4 彼の記憶だけがない・思い出の場所を2人で歩く → 5 2017年公開の日本の映画・岡山のカップルの実話 → 6 決め手：きっかけは1本の動画・○年越しの○○
// 2人のその後・別れの決意・結末は言わない。実在の方がいるので、名前・病名の推測・見た目の再現はしない。俳優の顔・ポスター・有名な場面の構図は使わない
const S = quizStage({ bg: '#c8d4e0', floor: '#8a8e94', fogNear: 26, fogFar: 100 });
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
function open(o, z = -3) { S.reset(); SETS.forEach(g => { g.visible = false; }); POPS.forEach(p => { p.visible = false; }); o.g.visible = true; S.aim(0, z); lift(0); }
function air(c, h = 1.15, k = 1.3) { qs.background.set(c); qs.fog.color.set(c); S.hemi.intensity = h * 1.35; S.key.intensity = k * 1.25; }
function pan(c, d, p, q, tg, fov = 58) { const v = ease(clamp(c / d)); look(lerp(p[0], q[0], v), lerp(p[1], q[1], v), lerp(p[2], q[2], v), tg[0], tg[1], tg[2], fov); }
const SHE = { skin: '#f6dccb', hair: '#3a2620', shirt: '#f4b8c4', pants: '#f8f0ea', long: true, skirt: true };
const HE = { skin: '#f0c8a8', hair: '#1d1a19', shirt: '#4a7aa8', pants: '#3a4050' };
const WORK = { ...HE, shirt: '#5a6a5a', pants: '#4a5a4a' };
const DOC = { skin: '#e8c0a0', hair: '#6a6a6a', shirt: '#ffffff', pants: '#ffffff' };
const PINK = '#e8708a', GOLD = '#e6b450';
const NIGHTG = { ...SHE, shirt: '#d8e8f0', pants: '#d8e8f0', skirt: false };
function ward() { room(8, 8, '#dce6ec', '#b0b8b8', -4.4); const w = bx(2.0, 1.7, 0.06, gl('#bfe4f8'), 0.6, 2.55, -4.26); for (const s of [-1, 0, 1]) bx(0.07, 1.8, 0.1, '#ffffff', 0.6 + s * 1.0, 2.55, -4.22); bx(2.2, 0.07, 0.14, '#ffffff', 0.6, 1.66, -4.2); return w; }
// 横向きのベッド（頭は左）。寝ている人は顔が上
function bed(z = -3, who1 = NIGHTG) { bx(2.5, 0.12, 1.1, '#c8ccd0', 0, 0.55, z); bx(2.4, 0.2, 1.02, '#ffffff', 0, 0.7, z); bx(0.08, 0.95, 1.1, '#a8b0b8', -1.28, 0.75, z); bx(0.08, 0.6, 1.1, '#a8b0b8', 1.28, 0.55, z); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(0.07, 0.5, 0.07, '#a8b0b8', a * 1.15, 0.25, z + b * 0.45); const pl = bx(0.5, 0.16, 0.7, '#f0f4f8', -0.92, 0.87, z); pl.rotation.z = -0.12;
  const p = makePerson(who1); G.add(p); p.position.set(0.6, 0.93, z); p.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0))); p.scale.setScalar(0.88); [1, 3].forEach(i => { p.userData.head.children[i].scale.y = 0.25; p.userData.head.children[i + 1].visible = false; }); p.userData.legs.forEach(l => { l.visible = false; }); const bl = bx(1.6, 0.34, 1.06, '#a8c8e0', 0.4, 0.96, z); return { p, bl }; }
function monitor(x, z) { const g = grp(x, 0, z, -0.3); cyl(0.04, 0.2, 1.2, '#8a929a', 0, 0.6, 0, g); bx(0.6, 0.46, 0.1, '#30363e', 0, 1.4, 0, 0, g); bx(0.52, 0.38, 0.02, '#0c1a1a', 0, 1.4, 0.055, 0, g); const d = []; for (let i = 0; i < 16; i++) d.push(bx(0.034, 0.024, 0.01, gl('#5affa0'), -0.24 + i * 0.032, 1.4, 0.07, 0, g)); return d; }
const beat = (d, c) => d.forEach((m, i) => { const k = (i * 0.06 - c * 0.9) % 1; const q = ((k % 1) + 1) % 1; m.position.y = 1.4 + (q > 0.45 && q < 0.5 ? 0.13 : q >= 0.5 && q < 0.56 ? -0.08 : 0); });
function tree(x, z, c, s = 1) { const g = grp(x, 0, z); cyl(0.13 * s, 0.2 * s, 1.9 * s, '#6a4a38', 0, 0.95 * s, 0, g); const b = [[0, 2.5, 0, 0.95], [-0.7, 2.15, 0.1, 0.7], [0.7, 2.2, 0, 0.72], [0.15, 2.95, -0.1, 0.62]].map(([a, y, k, r]) => sph(r * s, c, a * s, y * s, k * s, g)); return b; }

const A1 = set(() => { room(8, 8, '#f2e4dc', '#c09a78', -4.4); const cal = grp(0.75, 2.35, -4.25); bx(1.5, 1.5, 0.05, '#ffffff', 0, 0, 0, 0, cal); bx(1.5, 0.3, 0.06, PINK, 0, 0.62, 0.01, 0, cal); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) bx(0.13, 0.1, 0.02, '#c8ccd4', -0.56 + i * 0.225, 0.3 - r * 0.25, 0.03, 0, cal); const ht = bx(0.2, 0.18, 0.03, PINK, 0.34, -0.2, 0.05, 0, cal);
  const s = who(SHE, -0.25, -2.6); const ds = grp(-1.35, 0, -3.6); cyl(0.03, 0.03, 1.5, '#8a7060', 0, 0.75, 0, ds); cyl(0.2, 0.62, 1.05, '#ffffff', 0, 0.72, 0, ds); bx(0.42, 0.42, 0.24, '#ffffff', 0, 1.4, 0, 0, ds); sph(0.09, '#c8a888', 0, 1.7, 0, ds); const fl = grp(0, 0, 0); for (let i = 0; i < 5; i++) sph(0.08, ['#ffffff', PINK, '#f8c8d0'][i % 3], Math.cos(i * 1.26) * 0.09, 0.06, Math.sin(i * 1.26) * 0.09, fl); cyl(0.05, 0.02, 0.2, '#5a9a5a', 0, -0.06, 0, fl); return { s, ht, fl }; });
const A2 = set(() => { room(6, 12, '#ccd8e0', '#98a4a8', -8); for (let i = 0; i < 4; i++) bx(1.2, 0.05, 0.3, gl('#ffffff'), 0, 4, -6.5 + i * 2); for (let i = 0; i < 3; i++) { bx(0.06, 2.2, 1.0, '#a8bcc8', -2.85, 1.1, -6.4 + i * 2); bx(0.06, 2.2, 1.0, '#a8bcc8', 2.85, 1.1, -6.4 + i * 2); } bx(1.6, 2.3, 0.08, '#b8c8d0', 0, 1.15, -7.85); const rl = bx(0.7, 0.24, 0.1, gl('#ff4a4a'), 0, 2.6, -7.8); const d = who(DOC, 0.62, -3.3, -0.7); bx(0.4, 0.52, 0.04, '#e8d8b0', 0, -0.62, 0.1, 0, d.userData.arms[0]); const h = who(HE, -0.62, -3.1, 0.6); return { d, h, rl }; });
const Q = mark('原因は？', '#3a4658', { w: 440, h: 140, size: 84, sx: 0.95 });
const B1 = set(() => { ward(); const b = bed(-3); const m = monitor(1.2, -3.85); cyl(0.02, 0.02, 1.7, '#a8b0b8', -1.55, 0.85, -3.8); const iv = bx(0.2, 0.32, 0.06, gl('#d8f0ff', 0.8), -1.55, 1.75, -3.76); const zz = [0, 1, 2].map(i => sph(0.035 + i * 0.012, gl('#ffffff', 0.8), 0, 0, 0)); return { b, m, zz, iv }; });
const B2 = set(() => { bx(80, 0.05, 50, '#a8b89a', 0, 0.02, -20); bx(2.6, 0.05, 30, '#c8c4bc', 0, 0.05, -10); bx(9, 5.2, 3, '#f0f2f4', 0, 2.6, -13); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) bx(0.7, 0.8, 0.06, '#9ac4dc', -3.4 + i * 1.13, 1.5 + r * 1.35, -11.46); bx(1.9, 1.9, 0.1, '#6a90a8', 0, 0.95, -11.45); bx(2.6, 0.12, 1.2, '#d8dce0', 0, 2.1, -11); const cr = grp(0, 5.7, -11.6); bx(0.9, 0.28, 0.1, '#40a070', 0, 0, 0, 0, cr); bx(0.28, 0.9, 0.1, '#40a070', 0, 0, 0, 0, cr); tree(-3.2, -8, '#7aa868', 0.9); tree(3.3, -8.5, '#88b070', 0.9); const h = who(WORK, 0, -4, Math.PI); const bg = bx(0.36, 0.3, 0.14, '#6a4a38', 0, -0.74, 0, 0, h.userData.arms[0]); const sun = sph(1.0, gl('#fff0b8'), 6, 8, -30); return { h, bg, sun }; });
const T7 = mark('毎朝', GOLD, { w: 260, h: 130, size: 84, color: '#14161c', sx: 0.62 });
const C1 = set(() => { const w = ward(); const tr = grp(0.6, 1.72, -4.24); cyl(0.045, 0.06, 0.5, '#6a4a38', 0, 0.2, 0, tr); const lf = [[0, 0.62, 0.32], [-0.3, 0.48, 0.24], [0.3, 0.5, 0.25]].map(([x, y, r]) => { const s = sph(r, '#f8b8c8', x, y, 0, tr); s.scale.z = 0.15; return s; }); const pt = []; for (let i = 0; i < 16; i++) pt.push(bx(0.05, 0.05, 0.02, gl('#ffffff'), 0, 0, -4.12)); const b = bed(-3); const h = sit(who(HE, 0.35, -2.1, Math.PI), -0.34); bx(0.6, 0.45, 0.5, '#8a929a', 0.35, 0.24, -2.05); return { w, lf, pt, b, h }; });
const SEA = mark('春', PINK, { sx: 0.5 });
const C2 = set(() => { ward(); const b = bed(-3); const hd = grp(0.2, 1.2, -2.8, Math.PI / 2); const f = [0, 1, 2, 3].map(i => bx(0.055, 0.06, 0.2, '#f6dccb', -0.1 + i * 0.066, 0, 0.12, 0, hd)); bx(0.27, 0.08, 0.2, '#f6dccb', 0, 0, -0.04, 0, hd); bx(0.16, 0.14, 0.5, '#d8e8f0', 0, -0.02, -0.34, 0, hd); const h = who(HE, 0.45, -3.85, 0); return { b, hd, f, h }; });
const EX = mark('！', GOLD, { sx: 0.36, color: '#14161c' });
const D1 = set(() => { ward(); const ch = grp(-0.55, 0, -2.9, 0.4); bx(0.62, 0.08, 0.55, '#3a4a5a', 0, 0.52, 0, 0, ch); bx(0.62, 0.6, 0.08, '#3a4a5a', 0, 0.85, -0.28, 0, ch); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 24), mat('#22262c')); add(w, s * 0.38, 0.34, -0.05, Math.PI / 2, ch); } const s = sit(who(NIGHTG, -0.55, -2.85, 0.4), -0.28); const h = who(HE, 0.62, -2.75, -0.6); return { s, h }; });
const PH = [0, 1, 2].map(i => mark('？', '#6a7a90', { sx: 0.34 }));
const D2 = set(() => { bx(80, 0.05, 50, '#a8c890', 0, 0.02, -20); bx(3, 0.05, 40, '#e0d4c0', 0, 0.05, -14); for (let i = 0; i < 8; i++) tree((i % 2 ? 1 : -1) * 2.7, -4.6 - Math.floor(i / 2) * 3.4, ['#f8bccc', '#f4a8bc'][i % 2], 1.0); const s = who(SHE, -0.42, -4, Math.PI), h = who(HE, 0.42, -4, Math.PI); const pt = []; for (let i = 0; i < 46; i++) pt.push(bx(0.06, 0.06, 0.015, gl(i % 2 ? '#f8b8c8' : '#ffe0e8'), 0, 0, 0)); return { s, h, pt }; });
const E1 = set(() => { room(9, 9, '#4a4450', '#322c36', -5); bx(2.9, 1.7, 0.1, '#101014', 0, 1.8, -4.5); const scr = bx(2.7, 1.52, 0.04, gl('#f0b8c4'), 0, 1.8, -4.43); [-0.5, 0.5].forEach((x, i) => sit(who([{ skin: '#f4d6c0', hair: '#4a3426', shirt: '#c8a050', pants: '#404858', long: true }, { skin: '#f0c8a8', hair: '#2a2018', shirt: '#5a8ab0', pants: '#404858' }][i], x, -1.9, Math.PI), -0.3)); bx(2.2, 0.6, 0.3, '#6a5a68', 0, 0.5, -1.45); lamp('#ffc0d0', 4, 7, 0, 1.8, -3.4); return { scr }; });
const Y17 = mark('2017', GOLD, { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.5 });
const E2 = set(() => { room(9, 9, '#e8d8c8', '#a88a70', -5); bx(2.4, 0.1, 1.2, '#8a6444', 0, 0.8, -2.8); const bk = grp(0, 1.42, -2.8); bk.rotation.x = -0.15; const L = grp(-0.02, 0, 0, 0.35, bk), R = grp(0.02, 0, 0, -0.35, bk); bx(0.95, 1.2, 0.05, '#fbf6ec', -0.49, 0, 0, 0, L); bx(0.95, 1.2, 0.05, '#fbf6ec', 0.49, 0, 0, 0, R); for (let i = 0; i < 6; i++) bx(0.7, 0.035, 0.01, '#8a8a94', -0.49, 0.42 - i * 0.16, 0.032, 0, L); bx(0.66, 0.5, 0.01, '#f8d0d8', 0.49, 0.24, 0.032, 0, R); const ht = [sph(0.1, PINK, 0.43, 0.28, 0.045, R), sph(0.1, PINK, 0.57, 0.28, 0.045, R)]; ht.forEach(h => { h.scale.z = 0.3; }); const cn = add(new THREE.Mesh(new THREE.ConeGeometry(0.165, 0.2, 3), mat(PINK)), 0.5, 0.15, 0.045, 0, R); cn.rotation.x = Math.PI; cn.scale.z = 0.3; for (let i = 0; i < 3; i++) bx(0.7, 0.035, 0.01, '#8a8a94', 0.49, -0.16 - i * 0.15, 0.032, 0, R); for (const s of [-1, 1]) { cyl(0.1, 0.08, 0.24, '#ffffff', s * 0.98, 0.97, -2.7); for (let i = 0; i < 4; i++) sph(0.08, ['#f8c8d0', '#ffffff'][i % 2], s * 0.98 + Math.cos(i * 1.57) * 0.08, 1.16, -2.7 + Math.sin(i * 1.57) * 0.08); } return { bk }; });
const RL = mark('実話', PINK, { w: 280, h: 140, size: 92, sx: 0.8 });
const F1 = set(() => { room(9, 9, '#38404e', '#282c36', -5); const ph = grp(0, 1.75, -2.8); bx(1.24, 2.1, 0.1, '#16181e', 0, 0, 0, 0, ph); bx(1.12, 1.9, 0.02, gl('#f6f0ea'), 0, 0, 0.055, 0, ph); bx(1.0, 0.66, 0.02, gl('#f4a8b8'), 0, 0.42, 0.07, 0, ph); const tr = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.3, 3), gl('#ffffff')); add(tr, 0.02, 0.42, 0.1, 0, ph); tr.rotation.z = -Math.PI / 2; bx(1.0, 0.03, 0.02, gl('#c8c8cc'), 0, 0.04, 0.07, 0, ph); const bar = bx(1.0, 0.04, 0.02, gl(PINK), 0, 0.04, 0.075, 0, ph); for (let i = 0; i < 4; i++) { sph(0.055, gl(['#8ab0d8', '#e8b870', '#90c8a0', '#c8a0d0'][i]), -0.42, -0.16 - i * 0.19, 0.07, ph); bx([0.6, 0.5, 0.66, 0.44][i], 0.05, 0.02, gl('#b8bcc4'), [0, -0.05, 0.03, -0.08][i], -0.16 - i * 0.19, 0.07, 0, ph); } const hs = []; for (let i = 0; i < 9; i++) hs.push(sph(0.06, gl(i % 2 ? PINK : '#ffc8d4'), 0, 0, 0)); lamp('#ffd0dc', 5, 6, 0, 2, -1); return { ph, bar, hs }; });
const F2 = set(() => { room(9, 9, '#f0e4e0', '#c8b0a0', -5); const y = []; const p = who(HE, 0, -2.8); const fl = grp(0, 0, 0); for (let i = 0; i < 7; i++) sph(0.1, ['#ffffff', PINK, '#f8c8d0'][i % 3], Math.cos(i * 0.9) * (i ? 0.13 : 0), 0.08, Math.sin(i * 0.9) * (i ? 0.13 : 0), fl); cyl(0.1, 0.03, 0.26, '#ffffff', 0, -0.1, 0, fl); for (let i = 0; i < 8; i++) y.push(sph(0.1, i % 2 ? GOLD : PINK, 0, 0, 0)); return { p, fl, y }; });
const TT = mark('○年越しの○○', '#f4f0e6', { w: 900, h: 150, size: 104, color: '#14161c', sx: 1.9 });

const VIEWS = [
  (c, d) => { open(A1); air('#f2e4dc', 1.25, 1.1); const u = ease(clamp((c - 2.5) / 0.9)); A1.s.rotation.z = u * 1.45; A1.s.position.y = u * 0.2; A1.s.position.x = -0.1 + u * 0.95; A1.s.userData.head.rotation.x = 0.1 + u * 0.3; const e = 1 - u; A1.s.userData.arms[1].rotation.x = -1.2 * e; A1.s.userData.arms[0].rotation.x = -1.2 * e; A1.fl.position.set(-0.1 + u * 0.3, lerp(1.35, 0.1, u * u), -2.0 + u * 0.4); A1.ht.scale.setScalar(1 + Math.max(0, Math.sin(c * 4)) * 0.35); pan(c, d, [0.7, 1.9, 1.5], [0.4, 1.8, 0.9], [0, 1.2, -3]); },
  (c, d) => { open(A2); air('#c0ccd4', 0.95, 0.85); A2.rl.visible = Math.sin(c * 5) > -0.4; A2.d.userData.head.rotation.y = Math.sin(c * 4) * 0.4 * (c < 2.4 ? 1 : 0.2); arms(A2.d, -0.9, 0); A2.h.userData.head.rotation.x = clamp((c - 1.6) / 1) * 0.5; pan(c, d, [0.4, 1.8, 1.0], [0, 1.7, 0.3], [0, 1.4, -3.4]); Q.position.set(0, 2.12, -3); Q.userData.pop((c - 0.9) / 0.3); },
  (c, d) => { open(B1); air('#dce6ec', 1.25, 1.1); beat(B1.m, c); B1.b.bl.scale.y = 1 + Math.sin(c * 1.6) * 0.05; B1.zz.forEach((z, i) => { const k = (c * 0.35 + i * 0.33) % 1; z.position.set(-0.85 + k * 0.25, 1.25 + k * 0.75, -3); z.visible = k < 0.9; }); pan(c, d, [0.3, 2.5, 1.4], [-0.45, 2.4, 0.7], [-0.4, 1.1, -3.1]); },
  (c, d) => { open(B2); air('#fbd8b8', 1.0, 1.15); poseWalk(B2.h, c * 7, 1); B2.h.position.z = -3.4 - c * 0.75; pan(c, d, [0.8, 1.8, 0.6], [0.3, 1.9, -0.7], [0, 1.8, -7]); T7.position.set(-0.62, 2.35, -4.8); T7.userData.pop((c - 0.8) / 0.25); },
  (c, d) => { open(C1); air('#dce6ec', 1.25, 1.1); const i = Math.min(3, Math.floor(c / 0.95)); const col = ['#f8b8c8', '#4a9a50', '#d87a30', '#f4f8ff'][i], bg = ['#cfeafa', '#8ad0ff', '#f8d8a8', '#b8c4d4'][i], pc = ['#f8b8c8', '#fff8b0', '#d86a28', '#ffffff'][i]; C1.lf.forEach(l => l.material.color.set(col)); C1.w.material.color.set(bg); C1.pt.forEach((p, k) => { p.material.color.set(pc); p.position.set(-0.3 + (k * 0.61 % 1.8), 3.35 - ((c * 0.6 + k * 0.23) % 1.6), -4.12); }); SEA.userData.set('春夏秋冬'[i]); SEA.position.set(-0.75, 2.45, -3.8); SEA.userData.pop(clamp((c - i * 0.95) / 0.2 + 0.4)); pan(c, d, [0.2, 2.0, 1.3], [0.2, 1.9, 0.9], [0.1, 1.6, -3.4]); },
  (c, d) => { open(C2); air('#e8eef0', 1.25, 1.1); C2.f.forEach((f, i) => { f.rotation.x = Math.max(0, Math.sin(c * 4 - i * 0.6)) * -0.7 * clamp((c - 0.6) / 0.5); }); const u = clamp((c - 1.7) / 0.4); C2.h.userData.head.rotation.x = 0.35; arms(C2.h, -0.5 - u * 0.7, -0.3); C2.h.position.y = Math.sin(clamp((c - 1.7) / 0.35) * Math.PI) * 0.12; pan(c, d, [-0.5, 2.1, 0.7], [-0.1, 2.0, 0.1], [0.15, 1.45, -3.1]); EX.position.set(0.98, 2.0, -3.7); EX.userData.pop((c - 1.6) / 0.25); },
  (c, d) => { open(D1); air('#dce6ec', 1.25, 1.1); arms(D1.h, 0, -1.0 + Math.sin(c * 4) * 0.25); D1.s.userData.head.rotation.y = 0.35 + Math.sin(c * 1.5) * 0.25; D1.s.userData.head.rotation.z = -0.15; PH.forEach((q, i) => { q.position.set(-1.05 + i * 0.42, 1.95 + (i % 2) * 0.22, -2.8); q.userData.pop((c - 0.8 - i * 0.35) / 0.25); }); pan(c, d, [0.4, 1.9, 1.4], [0, 1.8, 0.8], [0, 1.35, -2.9]); },
  (c, d) => { open(D2); air('#cfe6f4', 1.05, 1.15); poseWalk(D2.s, c * 5, 0.7); poseWalk(D2.h, c * 5 + 0.6, 0.7); D2.s.position.z = D2.h.position.z = -3.6 - c * 0.6; D2.h.userData.head.rotation.y = 0.75; D2.pt.forEach((p, i) => { const k = (c * 0.28 + i * 0.137) % 1; p.position.set(-1.7 + (i * 0.73 % 3.4) + Math.sin(c * 1.5 + i) * 0.2, 3.6 - k * 3.5, -2.2 - (i * 0.53 % 4)); p.rotation.set(c * 2 + i, c + i, 0); }); pan(c, d, [0.4, 1.7, 0.6], [-0.3, 1.7, -0.6], [0, 1.45, -6]); },
  (c, d) => { open(E1); air('#241e28', 0.75, 0.5); E1.scr.material.color.setHSL(0.96, 0.6, 0.76 + Math.sin(c * 3) * 0.04); Y17.position.set(0, 1.9, -4.3); Y17.userData.pop((c - 0.7) / 0.3); pan(c, d, [-0.6, 1.9, 1.5], [-0.1, 1.85, 0.8], [0, 1.6, -4]); },
  (c, d) => { open(E2); air('#e8d8c8', 1.0, 0.95); E2.bk.position.y = 1.44 + Math.sin(c * 1.6) * 0.02; pan(c, d, [0.4, 2.0, 1.2], [0, 1.9, 0.7], [0, 1.45, -2.8]); RL.position.set(-0.5, 1.42, -2.55); RL.userData.pop((c - 0.8) / 0.3); },
  (c, d) => { open(F1); air('#2a303c', 0.9, 0.8); const u = clamp((c + 0.2) / 3.4); F1.bar.scale.x = Math.max(u, 0.01); F1.bar.position.x = -0.5 + u * 0.5; F1.ph.rotation.y = Math.sin(c * 1.2) * 0.15; F1.hs.forEach((h, i) => { const k = (c * 0.5 + i * 0.111) % 1; h.position.set(0.78 + Math.sin(c * 2 + i) * 0.1, 0.9 + k * 1.6, -2.6); h.scale.setScalar(1 - k * 0.7); }); pan(c, d, [0.2, 1.9, 1.3], [0, 1.9, 0.9], [0, 1.7, -2.8]); },
  (c, d) => { open(F2); air('#f0e4e0', 1.0, 0.95); arms(F2.p, -1.15); F2.fl.position.set(0, 1.28 + Math.sin(c * 2) * 0.02, -2.2); F2.y.forEach((s, i) => { const a = i / 8 * Math.PI * 2 + c * 0.6; s.position.set(Math.cos(a) * 0.95, 1.5 + Math.sin(a) * 0.55, -3.3); s.visible = c > 0.5 + i * 0.18; }); pan(c, d, [0.2, 1.9, 1.6], [0, 1.9, 1.1], [0, 1.65, -2.8]); pin(TT, 0.62, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [7, 1.0];
const LABELS = ['結婚式の、3か月前', '原因は、わからない', '眠ったままの彼女', '毎朝、仕事の前に病院へ', '季節がめぐっても、待つ', '数年後、意識が少しずつ', '彼の記憶だけが、ない', '思い出の場所を、2人で', '日本の映画', '岡山のカップルの実話', 'きっかけは、1本の動画', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '結婚式の3か月前、<br>彼女が突然倒れた。'],
  [4.6, 9.0, '医者にも、<br>原因がわからない。'],
  [9.2, 13.2, '彼女は眠ったまま、<br>目を覚まさない。'],
  [13.2, 17.0, '彼は毎朝、仕事の前に<br>病院へ通い続ける。'],
  [17.2, 21.0, '季節がめぐっても、<br>彼はずっと待っていた。'],
  [21.0, 25.0, '数年後、彼女の意識が<br>少しずつ戻ってくる。'],
  [25.2, 29.0, 'でも、彼についての記憶が<br>なくなっていた。'],
  [29.0, 33.0, '2人は、<br>思い出の場所をたずねる。'],
  [33.2, 37.4, '2017年に公開された、<br>日本の映画。'],
  [37.4, 41.8, '岡山のカップルに起きた、<br>実話がもとになっている。'],
  [42.2, 45.6, '話題になったきっかけは、<br>1本の動画。'],
  [45.6, 49.0, 'タイトルは、<br>「○年越しの○○」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>8年越しの花嫁。'],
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
    id: 'q279', v2: true, answer: '8年越しの花嫁 奇跡の実話',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 27910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '8年越しの花嫁': 'はちねんごしのはなよめ', '結婚式の3か月前': 'けっこんしきのさんかげつまえ', '彼女が突然倒れた': 'かのじょがとつぜんたおれた', '医者にも': 'いしゃにも', '原因': 'げんいん', '彼女は眠ったまま': 'かのじょはねむったまま', '目を覚まさない': 'めをさまさない', '彼は毎朝、仕事の前に': 'かれはまいあさ、しごとのまえに', '病院へ通い続ける': 'びょういんへかよいつづける', '季節': 'きせつ', '彼はずっと待って': 'かれはずっとまって', '数年後、彼女の意識が': 'すうねんご、かのじょのいしきが', '少しずつ戻って': 'すこしずつもどって', '彼についての記憶': 'かれについてのきおく', '2人は': 'ふたりは', '思い出の場所': 'おもいでのばしょ', '2017年に公開': 'にせんじゅうななねんにこうかい', '日本の映画': 'にほんのえいが', '岡山': 'おかやま', '起きた': 'おきた', '実話': 'じつわ', '話題': 'わだい', '1本の動画': 'いっぽんのどうが', '「○年越しの○○」': 'まるねんごしのまるまる', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n結婚式の3か月前、彼女が突然倒れた。医者にも、原因がわからない。彼は毎朝、仕事の前に病院へ通い続ける。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'PrimeVideo', '映画好き', '邦画'],
  },
});
applyQuizCards({ answer: '8年越しの花嫁<br><span style="font-size:60px">奇跡の実話</span>', info: 'U-NEXT・Prime Video｜映画・119分', answerSize: 124 });
