import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #278 フォードvsフェラーリ（映画・アメリカ・2019年／日本公開2020年1月10日・153分。Disney+ で見放題、
//   JustWatch 日本版（定額：Disney Plus）と Filmarks の配信欄 filmarks.com/movies/82810/vod（ディズニープラス 見放題）で2026/12/22確認。
//   Filmarks 4.1・レビュー66,535件 filmarks.com/movies/82810）
// 確かめた事実（2026/12/22）：
//   ・eiga.com/movie/90540：1966年のル・マン24時間耐久レースで絶対王者に挑んだ男たちを描いたドラマ。自動車会社から依頼を受けた元レーサーのカーデザイナーは、
//     常勝チームに勝つため、新しい車の開発と優秀なドライバーの獲得を必要としていた。破天荒なイギリス人レーサーに目をつけ、一部上層部からの反発を受けながらもチームに引き入れる。
//     限られた資金と時間の中、力を合わせて困難を乗り越えていく。第92回アカデミー賞 編集賞・音響編集賞。2019年製作／153分／アメリカ・2020年1月10日公開
// 構成：1 足りない時間とお金で車を作る・倒したいのは絶対王者 → 2 頼まれたのは元レーサーの設計者・選んだのは破天荒なドライバー → 3 会社の上層部は反発・1960年代の車の世界
//   → 4 2人は力を合わせる・24時間走り続けるレース → 5 2019年のアメリカ映画・アカデミー賞2部門 → 6 決め手：アメリカの自動車会社 対 イタリアの王者・○○○○vs○○○○○
// 勝敗・ドライバーのその後は言わない。人物名・会社名・レース名は出さない。実在の車の形・塗り分け・番号・会社のロゴ、俳優の顔・有名な場面の構図は使わない（車は架空の形）
const S = quizStage({ bg: '#2a3040', floor: '#55585e', fogNear: 34, fogFar: 150 });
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
const ENG = { skin: '#f0c8a8', hair: '#6a4a2a', shirt: '#d8c8a0', pants: '#4a4438' };
const DRV = { skin: '#f0c4a4', hair: '#3a2a20', shirt: '#f0f0ea', pants: '#e8e8e0' };
const BOSS = (i) => ({ skin: ['#f0c8a8', '#f4d0b8', '#e8c0a0'][i % 3], hair: ['#b8b8b8', '#5a4a3a', '#d8d8d8'][i % 3], shirt: '#2a3040', pants: '#2a3040', tie: true });
const MECH = (i) => ({ skin: ['#e8c0a0', '#f0c8a8'][i % 2], hair: ['#2a2018', '#8a6a3a'][i % 2], shirt: '#5a7a9a', pants: '#4a6480' });
const GOLD = '#e6b450', RED = '#e0242e', SILVER = '#d8dce2', TEAL = '#2a9aa0', CRIM = '#a02848';
// 架空のレースカー（z+ が前）。body: 色 / bare: 骨組みだけ
function car(x, z, ry, c, bare = false) { const g = grp(x, 0, z, ry); g.userData.w = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const w = grp(a * 0.72, 0.31, b * 1.05, 0, g); const t = cyl(0.31, 0.31, 0.26, '#16161a', 0, 0, 0, w); t.rotation.z = Math.PI / 2; const r = cyl(0.17, 0.17, 0.27, '#c8a850', 0, 0, 0, w, 8); r.rotation.z = Math.PI / 2; bx(0.28, 0.05, 0.3, '#5a5a60', 0, 0, 0, 0, w); g.userData.w.push(w); }
  bx(1.2, 0.1, 3.1, '#3a3c44', 0, 0.28, 0, 0, g);
  if (bare) { for (const s of [-1, 1]) { bx(0.06, 0.06, 2.6, '#c8ccd4', s * 0.5, 0.62, 0, 0, g); for (let i = 0; i < 4; i++) bx(0.06, 0.36, 0.06, '#c8ccd4', s * 0.5, 0.45, -1.2 + i * 0.8, 0, g); } for (let i = 0; i < 3; i++) bx(1.0, 0.06, 0.06, '#c8ccd4', 0, 0.62, -1.2 + i * 1.2, 0, g); bx(0.6, 0.36, 0.7, '#8a8e98', 0, 0.55, -0.8, 0, g); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) cyl(0.05, 0.05, 0.2, GOLD, s * 0.2, 0.8, -1.05 + i * 0.17, g, 8); return g; }
  bx(1.36, 0.3, 3.3, c, 0, 0.48, 0, 0, g); const nose = bx(1.3, 0.16, 0.7, c, 0, 0.62, 1.2, 0, g); nose.rotation.x = 0.2; for (const s of [-1, 1]) { bx(0.34, 0.2, 0.8, c, s * 0.53, 0.68, 1.02, 0, g); bx(0.34, 0.24, 0.9, c, s * 0.53, 0.7, -1.02, 0, g); bx(0.22, 0.1, 0.05, gl('#fff6d0'), s * 0.5, 0.6, 1.66, 0, g); bx(0.22, 0.08, 0.05, gl('#ff3a30'), s * 0.5, 0.6, -1.66, 0, g); }
  bx(0.95, 0.32, 1.2, '#20262e', 0, 0.8, -0.15, 0, g); bx(0.8, 0.06, 0.9, c, 0, 0.98, -0.2, 0, g); bx(1.3, 0.05, 0.3, c, 0, 0.98, -1.55, 0, g); for (const s of [-1, 1]) bx(0.05, 0.26, 0.2, c, s * 0.5, 0.84, -1.55, 0, g); bx(0.26, 0.02, 3.0, '#f4f0e6', 0, 0.645, 0, 0, g); return g; }
const roll = (g, a) => g.userData.w.forEach(w => { w.rotation.x = a; });
function helmet(p, c) { const h = sph(0.29, c, 0, 0.3, -0.03, p.userData.head); h.scale.set(1, 1, 0.95); bx(0.44, 0.13, 0.08, '#20262e', 0, 0.28, 0.24, 0, p.userData.head); return p; }
function garage(w = '#5a5450') { room(10, 10, w, '#6a6862', -5.5); for (let i = 0; i < 3; i++) bx(2.2, 0.07, 0.4, '#8a6a40', -3 + i * 3, 1.9, -5.2); for (let i = 0; i < 9; i++) bx(0.3, 0.3, 0.3, [RED, TEAL, GOLD, '#8a8e98'][i % 4], -3.8 + i * 0.95, 2.1, -5.2); for (const s of [-1, 1]) bx(1.3, 0.05, 0.16, gl('#f4f8ff'), s * 1.2, 3.7, -3); }
const HZ = 2.2; function track(sky, grass) { bx(200, 0.05, 160, grass, 0, 0.02, -60); bx(7, 0.05, 160, '#4a4c54', 0, 0.05, -60); for (const s of [-1, 1]) for (let i = 0; i < 40; i++) bx(0.35, 0.09, 1.3, i % 2 ? '#f4f4f0' : RED, s * 3.6, 0.07, 6 - i * 1.3); const dash = []; for (let i = 0; i < 22; i++) dash.push(bx(0.16, 0.02, 1.4, '#f4f0d8', 0, 0.09, 4 - i * 3.2)); return dash; }
const slide = (arr, k, step) => arr.forEach((m, i) => { m.position.z = 6 - ((i * step - k) % (arr.length * step) + arr.length * step) % (arr.length * step); });

const A1 = set(() => { garage(); const c = car(0, -3, 0.5, SILVER, true); const m = [who(MECH(0), -1.05, -3.3, 1.0), who(MECH(1), 1.0, -3.8, -1.1)]; const pan1 = grp(0, 2, -3, 0.5); bx(1.36, 0.1, 1.2, SILVER, 0, 0, 1.0, 0, pan1); const sp = []; for (let i = 0; i < 14; i++) sp.push(sph(0.025, gl(i % 2 ? '#ffe07a' : '#ffffff'), 0, 0, 0)); const l = lamp('#ffd060', 0, 5, -0.5, 0.9, -2.6); const ck = grp(1.5, 2.9, -5.3); const f = cyl(0.42, 0.42, 0.06, '#f4f0e6', 0, 0, 0, ck); f.rotation.x = Math.PI / 2; const h1 = grp(0, 0, 0.06, 0, ck), h2 = grp(0, 0, 0.06, 0, ck); bx(0.04, 0.34, 0.02, '#22242a', 0, 0.16, 0, 0, h1); bx(0.05, 0.22, 0.02, RED, 0, 0.1, 0, 0, h2); return { c, m, pan1, sp, l, h1, h2 }; });
const A2 = set(() => { const d = track('#e8a070', '#7a8a4a'); const k = car(0.5, -6.5, 0, CRIM); const cr = grp(0, 1.25, -0.2, 0, k); bx(0.6, 0.1, 0.4, GOLD, 0, 0, 0, 0, cr); for (let i = 0; i < 4; i++) add(new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 4), mat(GOLD)), -0.24 + i * 0.16, 0.16, 0, 0, cr); const o = [car(-1.7, -10, 0, '#8a9aa8'), car(1.9, -13, 0, '#c8b060')]; return { d, k, o, cr }; });
const B1 = set(() => { room(9, 9, '#8a9484', '#6a5a48', -4.8); bx(2.4, 0.08, 1.3, '#a07a50', 0, 0.86, -2.5); for (const s of [-1, 1]) bx(0.08, 0.84, 1.1, '#7a5a3a', s * 1.05, 0.42, -2.5); const pp = bx(1.7, 0.02, 1.0, '#2a5a9a', 0, 0.92, -2.45); for (let i = 0; i < 7; i++) bx([1.1, 0.7, 0.9, 0.3, 0.3, 1.2, 0.5][i], 0.012, 0.025, '#e8f4ff', [0, 0.1, -0.05, -0.4, 0.4, 0, 0.2][i], 0.935, -2.8 + i * 0.11); const e = who(ENG, 0, -3.4); const hat = grp(0, 0.5, 0, 0, e.userData.head); cyl(0.42, 0.42, 0.04, '#e8d8a8', 0, 0.02, 0, hat); cyl(0.22, 0.25, 0.2, '#e8d8a8', 0, 0.12, 0, hat); const pc = [0, 1, 2].map(i => bx(0.66, 0.5, 0.04, '#f4ecd8', -1.2 + i * 1.2, 2.7, -4.66)); [0, 1, 2].forEach(i => { bx(0.4, 0.1, 0.02, [SILVER, CRIM, TEAL][i], -1.2 + i * 1.2, 2.68, -4.63); for (const s of [-1, 1]) sph(0.045, '#22242a', -1.2 + i * 1.2 + s * 0.12, 2.62, -4.62); }); lamp('#fff0c8', 5, 7, 0, 2.6, -1.8); return { e, pc }; });
const B2 = set(() => { bx(80, 0.05, 60, '#c8b48a', 0, 0.03, -20); bx(6, 0.05, 60, '#6a6a70', 0, 0.05, -20); for (let i = 0; i < 6; i++) add(new THREE.Mesh(new THREE.ConeGeometry(4 + i % 3, 3.4 + i % 2, 5), mat('#a89068')), -13 + i * 5.2, 1.2, -26); const c = car(0, -4.6, 0.7, SILVER); const d = who(DRV, 0.0, -2.9); const wr = grp(0, -0.66, 0.1, 0, d.userData.arms[1]); bx(0.07, 0.5, 0.04, '#c8ccd4', 0, 0.12, 0.1, 0, wr); const pf = []; for (let i = 0; i < 10; i++) pf.push(sph(0.24, gl('#f4f4f4', 0.4), 0, 0, 0)); return { c, d, wr, pf }; });
const ANG = mark('#!?', RED, { w: 260, h: 150, size: 92, sx: 0.62 });
const C1 = set(() => { room(10, 9, '#5a4a40', '#3a2c28', -5); for (let i = 0; i < 3; i++) bx(1.5, 2.2, 0.06, gl('#c8dcf0'), -2.4 + i * 2.4, 2.6, -4.86); bx(3.4, 0.1, 1.3, '#4a2c1c', 0, 0.8, -2.6); bx(3.0, 0.75, 0.9, '#3a2014', 0, 0.4, -2.6); const p = [0, 1, 2].map(i => sit(who(BOSS(i), (i - 1) * 0.88, -3.5), -0.22)); return { p }; });
const XX = [0, 1, 2].map(() => mark('×', RED, { sx: 0.38 }));
const C2 = set(() => { bx(80, 0.05, 60, '#a8a49a', 0, 0.03, -20); bx(6, 0.05, 60, '#5a5c64', 0, 0.05, -20); for (let i = 0; i < 7; i++) bx(0.14, 0.02, 1.3, '#f4e8a0', 0, 0.09, 1 - i * 3); for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, z = -5 - Math.floor(i / 2) * 5, c = ['#e8a878', '#8ac8c0', '#f0d080', '#d87a6a'][i % 4]; bx(4, 3 + i % 3, 4, c, s * 6, 1.6, z); bx(2.6, 0.7, 0.12, '#f8f0e0', s * 5.2, 2.6, z + 2.1); bx(4.2, 0.16, 1.2, '#f8f0e0', s * 5.8, 2.0, z + 2.4); }
  const cr = (x, z, c, r) => { const g = grp(x, 0, z, r); bx(1.7, 0.42, 4.0, c, 0, 0.55, 0, 0, g); bx(1.4, 0.45, 1.7, '#f8f4ea', 0, 0.98, -0.2, 0, g); bx(1.42, 0.3, 1.4, '#6a90a8', 0, 0.96, -0.2, 0, g); for (const s of [-1, 1]) { const f = add(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.9, 4), mat(c)), s * 0.72, 0.88, -1.65, 0, g); f.rotation.x = -Math.PI / 2; sph(0.14, gl('#fff6d8'), s * 0.6, 0.6, 2.0, g); for (const b of [-1, 1]) { const w = cyl(0.33, 0.33, 0.2, '#16161a', s * 0.8, 0.33, b * 1.25, g); w.rotation.z = Math.PI / 2; const q = cyl(0.2, 0.2, 0.21, '#f8f8f4', s * 0.8, 0.33, b * 1.25, g); q.rotation.z = Math.PI / 2; } } bx(1.7, 0.12, 0.12, '#d8dce2', 0, 0.42, 2.05, 0, g); return g; }; return { a: cr(-1.35, -6, '#48b0b8', 0), b: cr(1.4, -12, '#e8788a', Math.PI) }; });
const Y60 = mark('1960年代', GOLD, { w: 560, h: 160, size: 104, color: '#14161c', sx: 1.35 });
const D1 = set(() => { garage('#6a6058'); car(0, -4.3, Math.PI / 2, SILVER); const e = who(ENG, -0.5, -2.6, 0.5), d = who(DRV, 0.5, -2.6, -0.5); return { e, d }; });
const HH = mark('よし！', GOLD, { w: 330, h: 140, size: 84, color: '#14161c', sx: 0.46 });
const D2 = set(() => { const d = track('#101830', '#1c2a24'); const c = car(-0.6, -4.8, 0, SILVER), o = car(1.2, -8, 0, CRIM); for (const s of [-1, 1]) { const b = add(new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.2, 12, 1, true), gl('#fff4c0', 0.16)), s * 0.5, 0.55, 3.2, 0, c); b.rotation.x = -Math.PI / 2; } const pl = []; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; const g = grp(s * 5, 0, -i * 3); cyl(0.06, 0.08, 4, '#5a5e68', 0, 2, 0, g); bx(0.6, 0.2, 0.2, gl('#ffe8b0'), -s * 0.3, 4, 0, 0, g); pl.push(g); } lamp('#fff0c0', 5, 9, -0.4, 2.4, -1.6); return { d, c, o, pl }; });
const H24 = mark('0:00', '#101218', { w: 420, h: 160, size: 110, color: '#ffd25a', sx: 1.15 });
const E1 = set(() => { room(9, 9, '#343a48', '#24262e', -5); bx(2.9, 1.7, 0.1, '#101014', 0, 1.8, -4.5); const scr = bx(2.7, 1.52, 0.04, gl('#88b0d0'), 0, 1.8, -4.43); [-0.55, 0.55].forEach((x, i) => sit(who([{ skin: '#f0c8a8', hair: '#2a2018', shirt: '#c86a4a', pants: '#404858' }, { skin: '#f4d6c0', hair: '#4a3426', shirt: '#5a9a7a', pants: '#404858', long: true }][i], x, -1.9, Math.PI), -0.3)); bx(2.2, 0.6, 0.3, '#50586a', 0, 0.5, -1.45); lamp('#a8d0ff', 4, 7, 0, 1.8, -3.4); return { scr }; });
const Y19 = mark('2019', GOLD, { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.5 });
const E2 = set(() => { room(9, 9, '#1c2440', '#141828', -5); for (let i = 0; i < 12; i++) bx(0.3, 5, 0.2, i % 2 ? '#2a3a6a' : '#22305a', -3.3 + i * 0.6, 2.6, -4.6); const m = new THREE.MeshStandardMaterial({ color: '#f0c040', metalness: 0.6, roughness: 0.3, emissive: '#6a4a10' }); const g = [-0.6, 0.6].map(x => { cyl(0.36, 0.4, 1.0, '#e8dcc0', x, 0.5, -2.9); const t = grp(x, 1.0, -2.9); bx(0.34, 0.14, 0.34, '#22242c', 0, 0.07, 0, 0, t); const cup = cyl(0.26, 0.1, 0.42, m, 0, 0.6, 0, t); cyl(0.05, 0.12, 0.26, m, 0, 0.27, 0, t); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 16), m); add(h, s * 0.27, 0.62, 0, 0, t); } return t; }); lamp('#ffe8b0', 8, 8, 0, 3.4, -1); return { t: g }; });
const N2 = [mark('編集賞', RED, { w: 330, h: 130, size: 72, sx: 0.85 }), mark('音響編集賞', RED, { w: 430, h: 130, size: 72, sx: 1.1 })];
const F1 = set(() => { const d = track('#a8d4f0', '#7aa860'); const a = car(-0.85, -4.2, 0.12, SILVER), b = car(0.95, -4.2, -0.12, CRIM); return { d, a, b }; });
const VS = [mark('アメリカの会社', '#2a5ab0', { w: 480, h: 130, size: 62, sx: 0.92 }), mark('イタリアの王者', CRIM, { w: 480, h: 130, size: 62, sx: 0.92 }), mark('VS', GOLD, { w: 200, h: 140, size: 96, color: '#14161c', sx: 0.5 })];
const F2 = set(() => { bx(200, 0.05, 160, '#7aa860', 0, 0.02, -60); bx(9, 0.05, 160, '#4a4c54', 0, 0.05, -60); for (let r = 0; r < 3; r++) for (let i = 0; i < 18; i++) bx(0.5, 0.02, 0.5, (i + r) % 2 ? '#f8f8f4' : '#16161a', -4.25 + i * 0.5, 0.09, -1.6 - r * 0.5); const d = helmet(who(DRV, 0, -3), '#e8e4d8'); const c = car(-1.3, -6, 0.4, SILVER), c2 = car(1.5, -7, -0.4, CRIM); const fl = grp(0, -0.62, 0, 0, d.userData.arms[1]); cyl(0.02, 0.02, 1.0, '#c8a070', 0, -0.3, 0.1, fl); const sq = grp(0.36, -0.62, 0.1, 0, fl); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) bx(0.11, 0.11, 0.02, (i + k) % 2 ? '#f8f8f4' : '#16161a', i * 0.11 - 0.28, k * 0.11 - 0.16, 0, 0, sq); return { d, c, c2, sq }; });
const TT = mark('○○○○vs○○○○○', '#f4f0e6', { w: 960, h: 150, size: 88, color: '#14161c', sx: 1.95 });

const VIEWS = [
  (c, d) => { open(A1); air('#5a5450', 1.35, 1.25); A1.pan1.position.y = 1.7 - clamp((c - 0.5) / 2.5) * 0.55; A1.m.forEach((m, i) => arms(m, -1.1 + Math.sin(c * 9 + i * 2) * 0.25)); A1.sp.forEach((s, i) => { const k = (c * 1.8 + i * 0.13) % 1; s.position.set(-0.62 + Math.sin(i * 2.4) * k * 0.6, 0.75 + k * 0.5 - k * k * 0.9, -2.7 + Math.cos(i * 3.1) * k * 0.5); }); A1.l.intensity = 3 + Math.sin(c * 40) * 2; A1.h1.rotation.z = -c * 2.4; A1.h2.rotation.z = -c * 0.4; pan(c, d, [0.8, 2.2, 1.9], [0.2, 2.1, 1.5], [0, 1.2, -3]); },
  (c, d) => { open(A2, -6); air('#f0b080', 1.05, 1.3); slide(A2.d, c * 22, 3.2); [A2.k, ...A2.o].forEach((k, i) => { roll(k, c * 20); k.position.y = Math.sin(c * 18 + i) * 0.012; }); A2.k.position.x = 0.3 + Math.sin(c * 1.4) * 0.5; A2.o[0].position.z = -10 - c * 0.9; A2.o[1].position.z = -13 - c * 1.1; A2.cr.rotation.y = c; pan(c, d, [-0.9, 1.5, -1.4], [0.9, 1.7, -2.0], [0.2, 0.95, -6.6], 60); },
  (c, d) => { open(B1); air('#8a9484', 1.0, 0.9); arms(B1.e, -0.9, -1.0 + Math.sin(c * 6) * 0.15); B1.e.userData.head.rotation.x = 0.25 + Math.sin(c * 1.4) * 0.12; pan(c, d, [0.7, 2.2, 1.2], [0.1, 2.0, 0.4], [0, 1.35, -3.3]); },
  (c, d) => { open(B2); air('#a8d4f0', 1.0, 1.2); arms(B2.d, -0.3, -2.4 + Math.sin(c * 7) * 0.35); B2.d.rotation.y = Math.sin(c * 2) * 0.3; B2.pf.forEach((p, i) => { const k = (c * 0.7 + i * 0.1) % 1; p.position.set(-1.3 - k * 0.8 + Math.sin(i * 2) * 0.2, 0.5 + k * 1.2, -5.8); p.scale.setScalar(0.5 + k * 1.3); }); pan(c, d, [0.8, 1.7, 1.2], [0.2, 1.6, 0.4], [0, 1.2, -3.4]); pin(ANG, 0.5, 3.4, 0.55); ANG.userData.pop((c - 1.1) / 0.25); },
  (c, d) => { open(C1); air('#5a4a40', 1.0, 0.9); C1.p.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(c * 5 + i) * 0.45; arms(p, -0.9, -0.9); XX[i].position.set((i - 1) * 0.88, 2.12, -3.4); XX[i].userData.pop((c - 0.9 - i * 0.35) / 0.25); }); pan(c, d, [0.6, 1.9, 1.8], [0, 1.8, 1.2], [0, 1.3, -3.3]); },
  (c, d) => { open(C2); air('#a8dcf0', 1.05, 1.2); C2.a.position.z = -9 + c * 1.2; C2.b.position.z = -7 - c * 2.2; Y60.position.set(0, 2.25, -6); Y60.userData.pop((c - 0.6) / 0.3); pan(c, d, [0.7, 1.7, 1.2], [0.2, 1.8, 1.6], [0, 1.2, -7]); },
  (c, d) => { open(D1); air('#6a6058', 1.05, 1.0); const u = ease(clamp((c - 0.7) / 0.5)); arms(D1.e, 0, -1.45 * u); arms(D1.d, -1.45 * u, 0); D1.d.userData.arms[0].rotation.z = 0.2 * u; pan(c, d, [0.5, 1.8, 1.2], [-0.1, 1.7, 0.6], [0, 1.25, -2.8]); HH.position.set(0, 1.58, -2.3); HH.userData.pop((c - 1.4) / 0.25); },
  (c, d) => { open(D2, -5); air('#0e1628', 0.75, 0.6); slide(D2.d, c * 24, 3.2); D2.pl.forEach((p, i) => { p.position.z = 3 - ((i * 3 - c * 24) % 36 + 36) % 36; }); [D2.c, D2.o].forEach((k, i) => { k.rotation.y = 0; roll(k, c * 22); k.position.y = Math.sin(c * 19 + i) * 0.012; }); D2.o.position.x = 1.1 + Math.sin(c) * 0.3; const h = Math.min(24, Math.floor(clamp((c - 0.6) / 2.6) * 24)); H24.userData.set(`${h}時間`); H24.position.set(-0.1, 1.72, -5.6); H24.userData.pop((c - 0.3) / 0.25); pan(c, d, [0.8, 1.7, -0.6], [-0.7, 1.8, -0.9], [0, 1.1, -5.4], 60); },
  (c, d) => { open(E1); air('#1a1e28', 0.75, 0.5); E1.scr.material.color.setHSL(0.57, 0.45, 0.62 + Math.sin(c * 4) * 0.04); Y19.position.set(0, 1.9, -4.3); Y19.userData.pop((c - 0.7) / 0.3); pan(c, d, [0.6, 1.9, 1.5], [0.1, 1.85, 0.8], [0, 1.6, -4]); },
  (c, d) => { open(E2); air('#141a30', 0.9, 0.7); E2.t.forEach((t, i) => { t.rotation.y = c * 0.8 + i; N2[i].position.set(i ? 0.58 : -0.6, 2.18, -2.7); N2[i].userData.pop((c - 0.7 - i * 0.5) / 0.25); }); pan(c, d, [0.4, 2.0, 1.5], [0, 1.9, 1.0], [0, 1.45, -2.9]); },
  (c, d) => { open(F1, -4); air('#a8d4f0', 1.05, 1.25); slide(F1.d, -c * 20, 3.2); [F1.a, F1.b].forEach((k, i) => { roll(k, c * 20); k.position.z = -4.6 + Math.sin(c * 2 + i * 3) * 0.35; k.position.y = Math.sin(c * 18 + i) * 0.012; }); VS[0].position.set(-0.75, 1.85, -4.2); VS[0].userData.pop((c - 0.4) / 0.25); VS[1].position.set(0.75, 1.5, -4.2); VS[1].userData.pop((c - 0.9) / 0.25); VS[2].position.set(0, 1.02, -2.9); VS[2].userData.pop((c - 1.3) / 0.25); pan(c, d, [0.3, 1.7, 0.6], [0, 1.6, 0.2], [0, 1.1, -4.2], 60); },
  (c, d) => { open(F2, -3); air('#a8d4f0', 1.05, 1.25); arms(F2.d, -0.3, -2.7 + Math.sin(c * 7) * 0.25); F2.d.userData.arms[1].rotation.z = 0.35; F2.sq.rotation.y = Math.sin(c * 8) * 0.25; pan(c, d, [0.2, 1.9, 1.3], [0, 1.9, 0.8], [0, 1.6, -3]); pin(TT, 0.62, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [1, 1.5];
const LABELS = ['足りない時間とお金で', '倒したいのは、絶対王者', '頼まれたのは、設計者', '破天荒なドライバー', '会社の上層部は、反発', '時代は、1960年代', '2人は、力を合わせる', '24時間、走り続けるレース', '実話がもとのアメリカ映画', 'アカデミー賞、2部門', 'アメリカ 対 イタリア', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '時間もお金も足りない中で、<br>1台の車を作る。'],
  [4.6, 9.0, '倒したい相手は、<br>負け知らずの絶対王者。'],
  [9.2, 13.2, '頼まれたのは、<br>元レーサーの設計者。'],
  [13.2, 17.0, '選んだのは、<br>破天荒なドライバー。'],
  [17.2, 21.0, 'でも、会社の上層部は<br>その男に反発する。'],
  [21.0, 25.0, '舞台は、<br>1960年代の自動車の世界。'],
  [25.2, 29.0, 'それでも2人は力を合わせ、<br>困難を乗りこえていく。'],
  [29.0, 33.0, '挑むのは、24時間<br>走り続けるレース。'],
  [33.2, 37.4, '実話をもとにした、<br>2019年のアメリカ映画。'],
  [37.4, 41.8, 'アカデミー賞で、<br>編集賞と音響編集賞。'],
  [42.2, 45.6, 'アメリカの自動車会社が、<br>イタリアの王者に挑む。'],
  [45.6, 49.0, 'タイトルは、2つの会社の<br>名前の対決。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>フォードvsフェラーリ。'],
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
    id: 'q278', v2: true, answer: 'フォードvsフェラーリ',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 27810,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'フォードvsフェラーリ': 'フォード、バーサス、フェラーリ', '時間もお金も足りない中で': 'じかんもおかねもたりないなかで', '1台の車を作る': 'いちだいのくるまをつくる', '倒したい相手': 'たおしたいあいて', '負け知らずの絶対王者': 'まけしらずのぜったいおうじゃ', '頼まれた': 'たのまれた', '元レーサーの設計者': 'もとレーサーのせっけいしゃ', '選んだ': 'えらんだ', '破天荒': 'はてんこう', '会社の上層部': 'かいしゃのじょうそうぶ', 'その男に反発': 'そのおとこにはんぱつ', '舞台': 'ぶたい', '1960年代の自動車の世界': 'せんきゅうひゃくろくじゅうねんだいのじどうしゃのせかい', '2人は力を合わせ': 'ふたりはちからをあわせ', '困難を乗りこえて': 'こんなんをのりこえて', '挑むのは、24時間': 'いどむのは、にじゅうよじかん', '走り続ける': 'はしりつづける', '実話': 'じつわ', '2019年': 'にせんじゅうきゅうねん', 'アメリカ映画': 'アメリカえいが', 'アカデミー賞': 'アカデミーしょう', '編集賞と音響編集賞': 'へんしゅうしょうとおんきょうへんしゅうしょう', '自動車会社': 'じどうしゃがいしゃ', '王者に挑む': 'おうじゃにいどむ', '2つの会社の': 'ふたつのかいしゃの', '名前の対決': 'なまえのたいけつ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n時間もお金も足りない中で、1台の車を作る。倒したい相手は、負け知らずの絶対王者。頼まれたのは、元レーサーの設計者。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'フォードvsフェラーリ', info: 'Disney+｜映画・153分', answerSize: 94 });
