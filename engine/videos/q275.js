import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #275 地味にスゴイ! 校閲ガール・河野悦子（ドラマ・日本・2016年10〜12月 日本テレビ・全10話。Hulu・Prime Video で見放題、
//   JustWatch 日本版（定額：Amazon Prime Video・Hulu）と Filmarks の配信欄 filmarks.com/dramas/835/1952/vod（Prime Video・Hulu 見放題）で2026/12/22確認。
//   Filmarks 4.0・レビュー39,548件 filmarks.com/dramas/835/1952）
// 確かめた事実（2026/12/22）：
//   ・番組公式 ntv.co.jp/jimisugo/intro/：おしゃれ大好きな主人公が、夢のファッション誌編集者を目指して出版社に入社。配属されたのは超地味な校閲部。
//     校閲＝文書や原稿などの内容の誤りや不備な点を調べ、直し正すこと。小説の些細な点が気になって舞台に直行、作家に矛盾点を訴える。
//     ど派手ファッションという戦闘服に身を包み、仕事に立ち向かう。夢を叶えた人にも、まだの人にもエールを送るお仕事ドラマ。
//     海水浴の季節にコートの男、は同じページの 小説のこんな間違いを指摘 の例（1段目の絵にだけ使う）
//   ・放送 2016年10月5日〜12月7日・全10話：Wikipedia 校閲ガール
// 構成：1 原稿に赤い文字が次々と・小説の小さなおかしさが気になる → 2 おしゃれが大好きな会社員・ファッション誌の編集者にあこがれる → 3 出版社に入れたのに地味な部署・原稿の山
//   → 4 現場まで確かめに行く・作家に直接会う → 5 2016年の日本のお仕事ドラマ・ど派手な服が戦闘服 → 6 決め手：文章のまちがいを見つけて直す仕事・○○にスゴイ! ○○ガール
// 結末・作家の正体・異動の行方は言わない。人物名は出さない。俳優の顔・衣装の再現・番組ロゴは使わない
const S = quizStage({ bg: '#232838', floor: '#6b665e', fogNear: 26, fogFar: 90 });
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
const HERO = { skin: '#f6d8c4', hair: '#4a2a1c', shirt: '#f0407a', pants: '#ffd23e', long: true, skirt: true };
const STAFF = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#1d1a19', '#3a3230', '#8a8a8a'][i % 3], shirt: ['#8a8f94', '#7c7f78', '#9a948a'][i % 3], pants: '#4a4c50', long: i === 1 });
const WRITER = { skin: '#e8c0a0', hair: '#b8b8b8', shirt: '#4a5a4a', pants: '#3a3a3a' };
const PINK = '#f0407a', RED = '#e0242e';
// 原稿：黒い字の行。red 本ぶんだけ赤い線が入る
function sheet(w, h, n, par = G) { const g = new THREE.Group(); par.add(g); bx(w, h, 0.03, '#fbf8ee', 0, 0, 0, 0, g); g.userData.lines = [];
  for (let i = 0; i < n; i++) { const l = w * (0.66 + 0.16 * Math.sin(i * 2.3)); bx(l, h * 0.022, 0.01, '#34343c', -w * 0.42 + l / 2, h * 0.42 - i * h * 0.84 / (n - 1), 0.02, 0, g); g.userData.lines.push(h * 0.42 - i * h * 0.84 / (n - 1)); } return g; }
function redPen(par = G) { const g = new THREE.Group(); par.add(g); const b = cyl(0.045, 0.045, 0.8, RED, 0, 0.5, 0, g, 8); const c = cyl(0.045, 0.004, 0.14, '#f0d8b0', 0, 0.03, 0, g, 8); b.castShadow = c.castShadow = true; return g; }
function stack(x, z, n, y = 0.8) { for (let i = 0; i < n; i++) bx(0.62, 0.07, 0.82, ['#fbf8ee', '#eee8d8', '#f6f0e0'][i % 3], x + Math.sin(i * 3.1) * 0.04, y + 0.04 + i * 0.075, z, Math.sin(i * 1.7) * 0.1); }
function desk(x, z, w = 1.8) { bx(w, 0.08, 0.95, '#a89a84', x, 0.76, z); for (const s of [-1, 1]) bx(0.07, 0.76, 0.85, '#7a7268', x + s * (w / 2 - 0.06), 0.38, z); }

// 1 前半：大きな原稿に赤ペン ／ 後半：海水浴の浜辺にコートの男
const A1 = set(() => { room(9, 9, '#4a4e5c', '#3a3432', -4); const p = sheet(3.0, 4.2, 15); p.position.set(0, 2.2, -2.6); const reds = [];
  [[1, 0.2, 1.1], [3, -0.5, 1.3], [5, 0.3, 0.9], [7, -0.3, 1.5], [9, 0.1, 1.2]].forEach(([i, x, w]) => { const r = bx(w, 0.055, 0.02, RED, x, p.userData.lines[i] - 0.09, 0.035, 0, p); reds.push([r, x, w]); });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 30), mat(RED)); ring.scale.set(1.5, 0.7, 1); add(ring, 0.6, p.userData.lines[6], 0.05, 0, p); const pen = redPen(p); lamp('#ffe8c0', 6, 9, 1, 4, 0.5); return { p, reds, pen, ring }; });
const A2 = set(() => { bx(60, 0.05, 14, '#ecd9a4', 0, 0.03, -2); bx(80, 0.05, 40, '#3a9fd0', 0, 0.02, -29);
  const wave = bx(60, 0.06, 0.5, '#ffffff', 0, 0.06, -8.8); for (let i = 0; i < 3; i++) { const x = [-2.6, 2.9, -5][i], z = [-6, -7, -8][i]; cyl(0.04, 0.04, 2.4, '#ffffff', x, 1.2, z); const u = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.55, 8), mat([RED, '#f8c838', '#40b0a0'][i])); add(u, x, 2.4, z); }
  const m = who({ skin: '#e8c0a0', hair: '#1d1a19', shirt: '#4a4034', pants: '#3a332a' }, 0, -4); bx(0.62, 0.72, 0.4, '#4a4034', 0, 0.62, 0, 0, m); bx(0.5, 0.14, 0.44, '#a03a3a', 0, 1.5, 0, 0, m);
  const ball = sph(0.3, '#ff7a3a', -1.1, 0.32, -3.4); const kid = who({ skin: '#f0c8a8', hair: '#2a2018', shirt: '#38b0e0', pants: '#f8f8f8', scale: 0.72 }, 1.25, -4.6, -0.6); return { wave, m, ball, kid }; });
const Q = mark('？', RED);
// 2 前半：鏡の前で服を選ぶ ／ 後半：ファッション誌の表紙を見つめる
const B1 = set(() => { room(8, 8, '#f0d8dc', '#b08a6a', -4.2); bx(2.6, 0.06, 0.06, '#8a8a90', 0, 2.05, -3.6); const cl = []; ['#ffd23e', '#30a8a0', '#f0407a', '#6a50c8', '#ff8a3a', '#3a78d8', '#f4f4f4'].forEach((c, i) => { cl.push(bx(0.28, 0.95, 0.3, c, -1.1 + i * 0.36, 1.52, -3.6)); });
  for (const s of [-1, 1]) bx(0.06, 2.05, 0.06, '#8a8a90', s * 1.3, 1.02, -3.6); const h = who(HERO, 0.1, -2.2); const bag = bx(0.34, 0.26, 0.14, '#30a8a0', 0.36, 0.66, 0.1, 0, h); return { cl, h, bag }; });
const B2 = set(() => { room(8, 8, '#dfe6ee', '#9a8a78', -4.2); const mags = []; for (let i = 0; i < 3; i++) { const g = grp((i - 1) * 1.02, 2.05, -3.9); bx(0.92, 1.26, 0.06, [PINK, '#30a8a0', '#ffb830'][i], 0, 0, 0, 0, g); bx(0.7, 0.13, 0.02, '#ffffff', 0, 0.48, 0.04, 0, g); sph(0.13, '#f6d8c4', 0, 0.17, 0.07, g); bx(0.3, 0.5, 0.05, ['#ffd23e', '#ffffff', '#6a50c8'][i], 0, -0.2, 0.06, 0, g); mags.push(g); }
  bx(3.4, 0.08, 0.3, '#ffffff', 0, 1.36, -3.8); const h = who(HERO, 0, -1.9, Math.PI); return { mags, h }; });
const HEART = mark('♥', PINK, { sx: 0.36 });
// 3 前半：灰色の部屋の入口に、派手な服で立つ ／ 後半：原稿の山
const C1 = set(() => { room(9, 10, '#83868a', '#66645e', -5.5); const st = []; for (let i = 0; i < 3; i++) { desk(-2.1 + i * 2.1, -3.9); st.push(sit(who(STAFF(i), -2.1 + i * 2.1, -4.6), -0.3)); stack(-2.6 + i * 2.1, -3.9, 3 + i); } for (let i = 0; i < 4; i++) bx(1.6, 2.6, 0.4, '#6e6a62', -3.4 + i * 2.2, 1.3, -5.2); const h = who(HERO, 0, -1.7, Math.PI); return { st, h }; });
const C2 = set(() => { room(8, 8, '#83868a', '#66645e', -4.4); desk(0, -2.4, 3); stack(-1.0, -2.5, 13); stack(1.0, -2.6, 9); stack(-0.4, -2.95, 6); const p = sheet(0.7, 0.95, 9); p.position.set(0.25, 0.84, -2.2); p.rotation.x = -Math.PI / 2; for (const i of [2, 5, 7]) bx(0.4, 0.02, 0.012, RED, 0.02, p.userData.lines[i] - 0.03, 0.025, 0, p); const h = sit(who(HERO, 0.1, -3.4), -0.28); const pen = redPen(); pen.scale.setScalar(0.5); return { h, pen }; });
// 4 前半：雪の道を走って現場へ ／ 後半：作家の部屋で原稿を差し出す
const D1 = set(() => { bx(80, 0.05, 40, '#eef4fa', 0, 0.03, -12); bx(3, 0.05, 30, '#c4ccd6', 0, 0.06, -8); for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, z = -3 - i * 2.2; cyl(0.12, 0.16, 1, '#5a4434', s * (2.6 + (i % 3) * 0.4), 0.5, z); for (let k = 0; k < 3; k++) add(new THREE.Mesh(new THREE.ConeGeometry(1.0 - k * 0.25, 1.1, 8), mat(k === 2 ? '#ffffff' : '#4a7a64')), s * (2.6 + (i % 3) * 0.4), 1.4 + k * 0.65, z); }
  const h = who(HERO, 0, -4); const bag = bx(0.3, 0.42, 0.1, '#fbf8ee', 0, -0.56, 0.1, 0, h.userData.arms[1]); const sn = []; for (let i = 0; i < 70; i++) sn.push(add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), gl('#ffffff')), (i * 0.37 % 6) - 3, 0, -6 + (i * 0.71 % 7))); return { h, bag, sn }; });
const D2 = set(() => { room(8, 8, '#a8845a', '#5a4030', -4.4); for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) bx(0.2, 0.5 + (i * 7 % 3) * 0.06, 0.3, ['#8a3a34', '#34506a', '#c8a850', '#4a6a50', '#e8dcc0'][(i * 3 + r) % 5], -2.4 + i * 0.32, 0.9 + r * 0.82, -4.15);
  desk(0, -2.8, 2.6); const w = sit(who(WRITER, 0.75, -3.6, -0.25), -0.28); const h = who(HERO, -0.75, -2.0, 2.35); const p = sheet(0.5, 0.66, 7); for (const i of [1, 3, 5]) bx(0.3, 0.02, 0.012, RED, 0, p.userData.lines[i] - 0.03, 0.025, 0, p); return { w, h, p }; });
const EX = mark('！', '#e6b450', { sx: 0.36, color: '#14161c' });
// 5 前半：カレンダーの前で働く人たち ／ 後半：ランウェイのような廊下
const E1 = set(() => { room(9, 9, '#d8e0e6', '#8a7c6c', -4.4); bx(2.2, 1.5, 0.08, '#20242c', 0, 2.2, -4.2); for (let i = 0; i < 3; i++) desk(-1.6 + i * 1.6, -2.9, 1.4); const st = [0, 1, 2].map(i => sit(who(i === 1 ? HERO : STAFF(i), -1.6 + i * 1.6, -3.7), -0.28)); stack(-1.9, -2.9, 5); stack(1.9, -2.9, 7); return { st }; });
const Y16 = mark('2016', '#e6b450', { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.5 });
const E2 = set(() => { room(7, 16, '#3a3f50', '#20222c', -11); bx(1.9, 0.12, 13, '#f4f0ea', 0, 0.08, -4.8); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) sph(0.11, gl('#fff0b0'), s * 1.08, 0.2, -10 + i * 2.1); const looks = [['#f0407a', '#ffd23e'], ['#30a8a0', '#ff7a3a'], ['#6a50c8', '#f8f8f8']].map(([a, b]) => { const p = who({ ...HERO, shirt: a, pants: b }, 0, -8); bx(0.56, 0.1, 0.34, b, 0, 0.98, 0, 0, p); return p; }); lamp('#ffd0e8', 9, 9, 0, 3.8, -2); return { looks }; });
// 6 前半：まちがいを丸で囲んで直す ／ 後半：タイトルの札
const F1 = set(() => { room(9, 9, '#4a4e5c', '#3a3432', -4); bx(3.0, 3.6, 0.05, '#fbf8ee', 0, 2.1, -2.7); lamp('#ffe8c0', 5, 9, 1, 4, 0.5); const pen = redPen(); return { pen }; });
const W1 = mark('　一番最初', '#fbf8ee', { w: 560, h: 150, size: 92, color: '#22242c', sx: 2.05 }), W2 = mark('最初', RED, { w: 300, h: 140, size: 92, sx: 1.1 }), W3 = mark('×', RED, { sx: 0.45 });
const F2 = set(() => { room(9, 9, '#2a2e3c', '#22242c', -4); const h = who(HERO, 0, -2.6); lamp('#ff90b8', 6, 7, -1.6, 2.6, -1); lamp('#ffe0a0', 6, 7, 1.6, 2.6, -1); return { h }; });
const TT = mark('○○にスゴイ! ○○ガール', '#f4f0e6', { w: 960, h: 150, size: 70, color: '#14161c', sx: 1.95 });

const VIEWS = [
  (c, d) => { open(A1); air('#1a1d28', 0.9, 0.9); let tip = null; A1.reds.forEach(([r, x, w], i) => { const u = clamp((c + 1.7 - i * 0.95) / 0.8); r.visible = u > 0; r.scale.x = Math.max(u, 0.001); r.position.x = x - w / 2 + w * u / 2; if (u > 0) tip = [x - w / 2 + w * u, r.position.y]; }); A1.ring.visible = c > 2.6; A1.pen.position.set(tip[0], tip[1], 0.06); A1.pen.rotation.set(0.5, 0, -0.5 + Math.sin(c * 14) * 0.04); pan(c, d, [0.9, 2.5, 2.6], [0.3, 2.4, 1.5], [0, 2.1, -2.6]); },
  (c, d) => { open(A2); air('#9fd8f4', 1.3, 1.5); A2.wave.position.z = -8.6 + Math.sin(c * 1.4) * 0.4; A2.ball.position.y = 0.32 + Math.abs(Math.sin(c * 3)) * 0.5; A2.kid.userData.head.rotation.y = -0.4; arms(A2.kid, -1.9 + Math.sin(c * 8) * 0.2, 0); A2.m.userData.head.rotation.y = Math.sin(c * 1.5) * 0.3; pan(c, d, [0.8, 1.5, 0.6], [0.3, 1.5, -0.3], [0.05, 1.15, -4]); pin(Q, 0.5, 3.4, -0.62); Q.userData.pop((c - 1.2) / 0.3); },
  (c, d) => { open(B1); air('#f0d8dc', 1.2, 1.0); const h = B1.h; h.rotation.y = Math.sin(c * 1.6) * 0.5; arms(h, -0.5 + Math.sin(c * 4) * 0.3, -1.0 - Math.sin(c * 4) * 0.3); B1.cl.forEach((b, i) => { b.rotation.z = Math.sin(c * 3 + i) * 0.05; }); pan(c, d, [-0.8, 1.7, 1.4], [0.5, 1.75, 1.4], [0.05, 1.3, -2.6]); },
  (c, d) => { open(B2); air('#dfe6ee', 1.2, 1.0); B2.mags.forEach((m, i) => { m.position.y = 2.05 + Math.max(0, Math.sin(c * 2 - i)) * 0.07; }); arms(B2.h, -2.0, -0.2); pan(c, d, [1.3, 1.9, 1.6], [0.8, 1.9, 0.9], [0.05, 1.65, -3]); pin(HEART, 0.32, 3.4, -0.55); HEART.userData.pop((c - 1.6) / 0.3); },
  (c, d) => { open(C1); air('#83868a', 1.0, 0.8); C1.st.forEach((p, i) => { p.userData.head.rotation.x = c > 1.4 + i * 0.3 ? 0 : 0.5; arms(p, -0.9); }); const u = clamp(c / 1.2); C1.h.position.z = lerp(0.2, -1.7, u); poseWalk(C1.h, c * 8, u < 1 ? 1 : 0); if (u >= 1) arms(C1.h, 0.2, -0.2); pan(c, d, [1.5, 2.2, 3.0], [1.1, 2.0, 2.2], [0, 1.15, -3]); },
  (c, d) => { open(C2); air('#83868a', 1.0, 0.8); C2.h.userData.head.rotation.x = 0.35; arms(C2.h, -0.9, -1.0 + Math.sin(c * 9) * 0.05); C2.pen.position.set(0.3 + Math.sin(c * 9) * 0.06, 0.88, -2.25); C2.pen.rotation.set(-0.5, 0, -0.3); pan(c, d, [-0.6, 2.3, 0.6], [0.4, 2.3, 0.5], [0, 1.2, -2.8]); },
  (c, d) => { open(D1); air('#c8d8e8', 1.2, 1.1); poseWalk(D1.h, c * 11, 1.4); D1.h.position.z = -5.2 + c * 0.35; D1.sn.forEach((s, i) => { s.position.y = 4.5 - ((c * 0.9 + i * 0.31) % 4.5); }); pan(c, d, [0.9, 1.5, -0.2], [-0.5, 1.5, 0.9], [0, 1.15, -4.6]); },
  (c, d) => { open(D2); air('#a8845a', 1.05, 0.9); arms(D2.h, -1.35, -1.35); D2.p.position.set(-0.32, 1.22, -2.52); D2.p.rotation.set(0, 0.6, 0); D2.w.userData.head.rotation.x = c > 1.5 ? -0.15 : 0.2; arms(D2.w, c > 1.5 ? -1.6 : -0.8); pan(c, d, [0.5, 1.8, 2.2], [0.3, 1.75, 1.7], [0, 1.3, -3]); EX.position.set(0.75, 1.95, -3.5); EX.userData.pop((c - 1.5) / 0.25); },
  (c, d) => { open(E1); air('#d8e0e6', 1.15, 1.0); E1.st.forEach((p, i) => { arms(p, -1.0 + Math.sin(c * 7 + i) * 0.08, -1.0); p.userData.head.rotation.x = 0.25; }); Y16.position.set(0, 2.2, -4.1); Y16.userData.pop((c - 0.8) / 0.3); pan(c, d, [0.8, 2.2, 1.6], [0.3, 2.0, 0.9], [0, 1.6, -3.6]); },
  (c, d) => { open(E2); air('#14141e', 1.0, 0.9); E2.looks.forEach((p, i) => { const k = c - i * 1.55; p.visible = k > -0.01 && (k < 1.55 || i === 2); p.position.z = -5.6 + clamp(k / 1.9) * 2.7; poseWalk(p, k * 8, k < 1.9 ? 1.1 : 0); p.position.y += 0.14; }); pan(c, d, [0.7, 1.4, 0.4], [-0.4, 1.4, 0.1], [0, 1.2, -4.6]); },
  (c, d) => { open(F1); air('#1a1d28', 0.9, 0.9); W1.position.set(0, 2.62, -2.6); W1.visible = true; W1.userData.pop(1); W3.position.set(-0.98, 2.62, -2.55); W3.userData.pop((c - 0.9) / 0.25); W2.position.set(0.1, 1.95, -2.55); W2.userData.pop((c - 1.7) / 0.25); F1.pen.position.set(0.72, 1.72 + Math.sin(c * 10) * 0.03, -2.4); F1.pen.rotation.set(0.4, 0, -0.6); pan(c, d, [0.3, 2.2, 2.0], [0, 2.2, 1.2], [0, 2.1, -2.7]); },
  (c, d) => { open(F2); air('#12141c', 0.8, 0.8); arms(F2.h, -0.4, -2.6 + Math.sin(c * 6) * 0.15); F2.h.rotation.y = Math.sin(c * 1.5) * 0.25; pan(c, d, [0, 1.9, 2.2], [0, 1.9, 1.8], [0, 1.65, -2.6]); pin(TT, 0.62, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [1, 2.0];
const LABELS = ['原稿に、赤い文字が次々と', '小さなおかしさが気になる', 'おしゃれが大好きな会社員', 'あこがれは雑誌の編集者', '配属先は、地味な部署', '原稿の山と、赤いペン', '気になったら、現場へ直行', '作家にも、直接会いに行く', '日本のお仕事ドラマ', 'ど派手な服が、戦闘服', '文章のまちがいを見つける', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '作家の原稿に、<br>赤い文字が次々と入る。'],
  [4.6, 9.0, '小説の小さなおかしさが、<br>どうしても気になる。'],
  [9.2, 13.2, '主人公は、<br>おしゃれが大好きな会社員。'],
  [13.2, 17.0, 'あこがれは、<br>ファッション誌の編集者。'],
  [17.2, 21.0, '出版社に入れたのに、<br>配属先は地味な部署。'],
  [21.0, 25.0, '机の上は、<br>原稿の山と赤いペン。'],
  [25.2, 29.0, '気になったら、<br>現場まで確かめに行く。'],
  [29.0, 33.0, '作家にも直接会って、<br>おかしな点を伝える。'],
  [33.2, 37.4, '2016年に放送された、<br>日本のお仕事ドラマ。'],
  [37.4, 41.8, 'ど派手な服を戦闘服に、<br>仕事へ立ち向かう。'],
  [42.2, 45.6, '仕事は、文章のまちがいを<br>見つけて直すこと。'],
  [45.6, 49.0, 'タイトルは、<br>「○○にスゴイ! ○○ガール」。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、地味にスゴイ!<br>校閲ガール・河野悦子。'],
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
    id: 'q275', v2: true, answer: '地味にスゴイ! 校閲ガール・河野悦子',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 27510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '地味にスゴイ!': 'じみにスゴイ、', '校閲ガール・河野悦子': 'こうえつガール、こうのえつこ', '作家': 'さっか', '原稿': 'げんこう', '赤い文字': 'あかいもじ', '次々と入る': 'つぎつぎとはいる', '小説の小さな': 'しょうせつのちいさな', '気になる': 'きになる', '気になったら': 'きになったら', '主人公': 'しゅじんこう', '大好きな会社員': 'だいすきなかいしゃいん', 'ファッション誌の編集者': 'ファッションしのへんしゅうしゃ', '出版社に入れた': 'しゅっぱんしゃにはいれた', '配属先は地味な部署': 'はいぞくさきはじみなぶしょ', '机の上': 'つくえのうえ', '山と赤いペン': 'やまとあかいペン', '現場まで確かめに行く': 'げんばまでたしかめにいく', '直接会って': 'ちょくせつあって', '点を伝える': 'てんをつたえる', '2016年に放送': 'にせんじゅうろくねんにほうそう', '日本のお仕事': 'にほんのおしごと', 'ど派手な服を戦闘服に': 'どはでなふくをせんとうふくに', '仕事へ立ち向かう': 'しごとへたちむかう', '仕事は、文章': 'しごとは、ぶんしょう', '見つけて直す': 'みつけてなおす', '「○○にスゴイ! ○○ガール」': 'まるまるにスゴイ、まるまるガール', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\n作家の原稿に、赤い文字が次々と入る。小説の小さなおかしさが、どうしても気になる。主人公は、おしゃれが大好きな会社員。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'PrimeVideo', 'ドラマ好き', '日本のドラマ'],
  },
});
applyQuizCards({ answer: '地味にスゴイ!<br>校閲ガール・河野悦子', info: 'Hulu・Prime Video｜日本ドラマ・全10話', answerSize: 84 });
