import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #284 マイ・インターン（映画・アメリカ・2015年／日本公開2015年10月10日・121分。U-NEXT・Prime Video・Hulu で見放題、
//   JustWatch 日本版（定額：Amazon Prime Video・Hulu・U-NEXT）と Filmarks の配信欄 filmarks.com/movies/58836/vod（見放題）で2026/12/23確認。
//   Filmarks 4.1・レビュー418,429件 filmarks.com/movies/58836）
// 確かめた事実（2026/12/23）：
//   ・eiga.com/movie/81639：ニューヨークの人気ファッションサイトのCEOの女性は、仕事と家庭を両立させながら誰もがうらやむ人生を歩んでいたが、人生最大の試練が訪れる。
//     会社の福祉事業で雇われたシニアインターンがアシスタントに就く。40歳年上。大先輩の助言をもらい、次第に心を通わせていく。監督は「ホリデイ」「恋愛適齢期」のナンシー・マイヤーズ。2015年製作／121分／アメリカ
//   ・ja.wikipedia.org マイ・インターン：70歳。会社は急成長中のファッションの通販。最初は信用せずに無視する。散らかった机を片づけて信用を勝ち取る
// 構成：1 仕事も家庭もある若い社長・人生最大の試練 → 2 急成長中の服の通販・机は散らかりっぱなし → 3 新しいアシスタント・社長より40歳年上
//   → 4 はじめは信用されない・人生の先輩の助言で心を開く → 5 2015年のアメリカ映画でニューヨークが舞台・「ホリデイ」の監督 → 6 決め手：70歳の新人と若い女性社長・マイ・○○○○○
// 家庭に起きること・会社の決断は言わない。人物名・会社名は出さない。衣装の再現・俳優の顔・有名な場面（社内を自転車で走るなど）の構図は使わない
const S = quizStage({ bg: '#d8dce0', floor: '#a89c8c', fogNear: 30, fogFar: 120 });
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
const BOS = { skin: '#f8dcc8', hair: '#3a241c', shirt: '#d84a5a', pants: '#2c3244', long: true, skirt: true };
const OLD = { skin: '#f0c8a8', hair: '#d8d8d6', shirt: '#33405a', pants: '#2c3648', tie: true };
const ST = [{ skin: '#c89070', hair: '#1e1a1a', shirt: '#4a9a8a', pants: '#4a5060' }, { skin: '#f4d6c0', hair: '#c8944a', shirt: '#e6b450', pants: '#5a6a8a', long: true }, { skin: '#e8c0a0', hair: '#5a3a26', shirt: '#7a8ac8', pants: '#3a3e4a' }];
const GOLD = '#e6b450', RED = '#e0242e', PINK = '#f08aa0', WOOD = '#c09a70';
function loft(wall = '#b86a50') { room(9, 10, wall, '#c8a884', -6); for (let i = 0; i < 3; i++) { const x = -2 + i * 2; bx(1.4, 2.4, 0.06, '#2c3038', x, 2.3, -5.88); for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) bx(0.6, 0.7, 0.05, gl('#d4ecfa'), x - 0.33 + a * 0.66, 1.53 + b * 0.77, -5.83); } }
function desk(x, z, w = 1.6, c = '#f0ece4') { bx(w, 0.08, 0.85, c, x, 0.76, z); for (const s of [-1, 1]) bx(0.07, 0.76, 0.7, '#4a4e58', x + s * (w / 2 - 0.06), 0.38, z); }
function laptop(x, z, r = 0, par = G) { const l = grp(x, 0.81, z, r, par); bx(0.56, 0.03, 0.36, '#b8bec8', 0, 0, 0, 0, l); const s = bx(0.56, 0.38, 0.03, '#b8bec8', 0, 0.19, 0.2, 0, l); s.rotation.x = 0.2; return l; }
function rack(x, z, n, cs, w = 1.6) { const g = grp(x, 0, z); bx(w, 0.05, 0.05, '#4a4e58', 0, 1.75, 0, 0, g); for (const s of [-1, 1]) bx(0.05, 1.75, 0.05, '#4a4e58', s * w / 2, 0.87, 0, 0, g); g.userData.c = []; for (let i = 0; i < n; i++) g.userData.c.push(bx(0.16, 0.85 + (i % 2) * 0.12, 0.34, cs[i % cs.length], -w / 2 + 0.16 + i * (w - 0.3) / (n - 1), 1.26, 0, 0, g)); return g; }
const CS = ['#d84a5a', '#f0ece4', '#4a9a8a', '#e6b450', '#33405a', '#f08aa0'];

const A1 = set(() => { loft(); desk(-1.5, -4.6, 1.3); desk(1.5, -4.6, 1.3); laptop(-1.5, -4.5); laptop(1.5, -4.5); sit(who(ST[0], -1.5, -5.2), -0.28); sit(who(ST[1], 1.5, -5.2), -0.28); const h = who(BOS, 0, -3.4); const ph = bx(0.1, 0.2, 0.04, '#1c1e24', 0, -0.68, 0.1, 0, h.userData.arms[0]); const fl = bx(0.36, 0.46, 0.05, '#f4f0e6', 0, -0.6, 0.12, 0, h.userData.arms[1]); const m = []; const IC = [['#4a8ad8', 0], [PINK, 1], [GOLD, 0], ['#4a9a8a', 1], ['#d84a5a', 0], ['#8a7ad0', 1]]; IC.forEach(([c, k]) => { const g = grp(0, 0, 0); bx(0.34, 0.25, 0.04, '#ffffff', 0, 0, 0, 0, g); if (k) { const v = cone(0.13, 0.12, c, 0, 0.05, 0.03, 3, g); v.rotation.x = Math.PI; v.scale.z = 0.2; } else for (let i = 0; i < 3; i++) bx(0.22, 0.03, 0.02, c, 0, 0.06 - i * 0.06, 0.03, 0, g); m.push(g); }); lamp('#fff0dc', 6, 8, 0, 3.4, -1.4); return { h, m }; });
const A2 = set(() => { bx(80, 0.05, 40, '#3a4254', 0, 0.03, -14); for (let i = 0; i < 6; i++) { bx(1.5, 4 + (i * 1.7 % 3), 1.5, ['#3c4660', '#46506c'][i % 2], -4.5 + i * 1.8, 2, -12); } const cl = []; for (let i = 0; i < 9; i++) cl.push(sph(0.6 + (i % 3) * 0.18, ['#5a6478', '#4a5468'][i % 2], -1.6 + i * 0.4, 3.0 + (i % 2) * 0.22, -5.2)); const b = [0, 1].map(k => { const g = grp(k ? 0.95 : -0.95, 2.35, -4.9); [[0, 0, 0.35], [0.1, -0.32, -0.6], [0.02, -0.62, 0.35]].forEach(([x, y, r]) => { const s = bx(0.09, 0.42, 0.03, gl('#ffe060'), x, y, 0, 0, g); s.rotation.z = -r; }); return g; }); const h = who(BOS, 0, -4.1); const r = []; for (let i = 0; i < 80; i++) r.push(bx(0.012, 0.2, 0.012, gl('#a8c0dc', 0.8), -2.4 + (i * 0.6180339 % 1) * 4.8, 0, -5.4 + (i * 0.7548776 % 1) * 2.6)); lamp('#c0d0ff', 6, 6, 0, 2.4, -2.4); const l = lamp('#fff0a0', 0, 9, 0, 3, -3); return { cl, b, h, r, l }; });
const SR = T('試練', RED, '#ffffff', 0.95);
const B1 = set(() => { loft('#c87a5c'); const a = rack(-1.0, -4.5, 8, CS, 1.7), b = rack(1.0, -4.5, 8, [...CS].reverse(), 1.7); bx(2.6, 0.1, 0.7, '#4a4e58', 0, 0.75, -2.7); for (const s of [-1, 1]) bx(0.08, 0.72, 0.6, '#3a3e48', s * 1.1, 0.36, -2.7); const p = [0, 1, 2, 3].map(i => { const g = grp(0, 0.98, -2.7); bx(0.46, 0.34, 0.42, '#d0a068', 0, 0, 0, 0, g); bx(0.1, 0.345, 0.425, [PINK, '#4a9a8a', GOLD, '#d84a5a'][i], 0, 0.002, 0, 0, g); return g; }); const s = [who(ST[1], -0.62, -3.5), who(ST[0], 0.62, -3.5)]; lamp('#fff0dc', 6, 8, 0, 3.4, -1.2); return { a, b, p, s }; });
const UP = T('急成長', RED, '#ffffff', 0.8);
const B2 = set(() => { loft(); desk(0, -2.7, 2.6); const pl = []; for (let k = 0; k < 4; k++) for (let i = 0; i < 6 + k * 2; i++) pl.push(bx(0.42, 0.05, 0.5, ['#ffffff', '#e8e0cc', '#c8d8e8', '#f8c8d0'][(i + k) % 4], -1.02 + k * 0.68 + Math.sin(i * 3 + k) * 0.05, 0.83 + i * 0.052, -2.75 + (k % 2) * 0.12, Math.sin(i * 2.3 + k) * 0.35)); for (let i = 0; i < 5; i++) { cyl(0.07, 0.05, 0.17, ['#ffffff', '#c89060'][i % 2], -0.95 + i * 0.46, 0.89, -2.38 + (i % 2) * 0.06); } bx(0.4, 0.2, 0.3, '#d0a068', 0.35, 1.35, -2.6, 0.4); const h = sit(who(BOS, 0, -3.5), -0.12); lamp('#fff0dc', 6, 7, 0, 3.2, -1.2); return { h }; });
const C1 = set(() => { room(8, 9, '#e8e0d4', '#b89878', -5); bx(1.9, 3.1, 0.1, '#5a4030', 0, 1.55, -4.88); const lt = bx(1.6, 2.85, 0.1, gl('#fff4d8'), 0, 1.43, -4.82); const dl = grp(-0.8, 0, -4.7), dr = grp(0.8, 0, -4.7); bx(0.78, 2.8, 0.07, '#8a5a3c', 0.39, 1.4, 0, 0, dl); bx(0.78, 2.8, 0.07, '#8a5a3c', -0.39, 1.4, 0, 0, dr); sph(0.05, GOLD, 0.66, 1.35, 0.07, dl); sph(0.05, GOLD, -0.66, 1.35, 0.07, dr); const s = who({ skin: '#0e0e10', hair: '#0e0e10', shirt: '#0e0e10', pants: '#0e0e10' }, 0, -4.4); s.userData.head.children.slice(1, 5).forEach(m => { m.visible = false; }); const bg = grp(0, -0.78, 0, 0, s.userData.arms[1]); bx(0.12, 0.34, 0.5, '#0e0e10', 0, 0, 0, 0, bg); lamp('#ffe8b0', 9, 7, 0, 2, -3.8); return { dl, dr, s }; });
const WH = T('だれ？', RED, '#ffffff', 0.75);
const C2 = set(() => { loft('#8a9aa8'); const a = who(BOS, -0.72, -3.2, 0.45), b = who(OLD, 0.62, -3.2, -0.25); const bg = grp(0, -0.8, 0, 0, b.userData.arms[1]); bx(0.12, 0.32, 0.48, '#7a4a2c', 0, 0, 0, 0, bg); bx(0.13, 0.05, 0.49, GOLD, 0, 0.06, 0, 0, bg); lamp('#fff0dc', 6, 7, 0, 3.2, -1.2); return { a, b }; });
const P40 = T('+40歳', GOLD, '#14161c', 0.95);
const D1 = set(() => { loft('#8a9aa8'); desk(-0.55, -2.6, 1.3); laptop(-0.6, -2.65, Math.PI); const a = sit(who(BOS, -0.6, -3.4), -0.26); const b = who(OLD, 0.85, -3.7, -0.5); lamp('#e0ecff', 5, 7, 0, 3.2, -1.2); return { a, b }; });
const SL = T('…', '#4a5260', '#ffffff', 0.75);
const D2 = set(() => { room(8, 9, '#d8a878', '#9a7450', -4.8); bx(1.6, 1.5, 0.05, '#6a4a34', 0, 2.3, -4.68); bx(1.44, 1.34, 0.05, gl('#ffc890'), 0, 2.3, -4.65); bx(0.05, 1.34, 0.06, '#6a4a34', 0, 2.3, -4.62); cyl(0.62, 0.62, 0.07, WOOD, 0, 0.78, -3.0, G, 28); cyl(0.07, 0.2, 0.76, '#6a4a34', 0, 0.38, -3.0); for (const s of [-1, 1]) cyl(0.1, 0.07, 0.13, '#ffffff', s * 0.28, 0.88, -2.9); const a = sit(who(BOS, -0.85, -3.3, 1.0), -0.24), b = sit(who(OLD, 0.85, -3.3, -1.0), -0.24); const st = [0, 1, 2, 3].map(() => sph(0.06, gl('#ffffff', 0.4), 0, 0, 0)); lamp('#ffd090', 9, 7, 0, 2.8, -1.8); return { a, b, st }; });
const NR = T('なるほど！', GOLD, '#14161c', 0.62);
const E1 = set(() => { bx(80, 0.05, 30, '#3a6a8a', 0, 0.02, -8); const T0 = [[-3.6, 4.2], [-2.6, 6.0], [-1.7, 4.6], [-0.9, 7.2], [0, 5.2], [0.8, 8.4], [1.7, 5.4], [2.6, 6.8], [3.5, 4.4]]; T0.forEach(([x, h], i) => { bx(0.85, h, 0.9, ['#6a7a96', '#8a7a86', '#5a6c88', '#a08a80'][i % 4], x, h / 2, -13 - (i % 3)); for (let r = 0; r < Math.floor(h / 0.5) - 1; r++) for (let k = 0; k < 3; k++) if ((r * 3 + k + i) % 4) bx(0.13, 0.2, 0.03, gl('#ffe8a8'), x - 0.25 + k * 0.25, 0.6 + r * 0.5, -12.53 - (i % 3)); if (i % 2) cone(0.42, 0.9, '#5a6480', x, h + 0.45, -13 - (i % 3), 4); }); bx(12, 0.4, 2, '#5a5e58', 0, 0.2, -11.6); const bt = grp(0, 0.1, -7); bx(1.3, 0.25, 0.5, '#f4f0e6', 0, 0.1, 0, 0, bt); bx(0.7, 0.25, 0.4, '#d84a5a', 0, 0.35, 0, 0, bt); return { bt }; });
const Y15 = mark('2015', GOLD, { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.15 });
const E2 = set(() => { room(9, 9, '#2c3040', '#22242e', -5); const cb = grp(-0.5, 1.5, -3.3, 0.25); cb.scale.setScalar(0.78); bx(1.1, 0.75, 0.06, '#1c1e24', 0, 0, 0, 0, cb); for (let i = 0; i < 3; i++) bx(0.9, 0.03, 0.02, '#f4f0e6', 0, 0.16 - i * 0.2, 0.04, 0, cb); const ar = grp(-0.55, 0.42, 0, 0, cb); bx(1.1, 0.16, 0.06, '#f4f0e6', 0.55, 0.05, 0, 0, ar); for (let i = 0; i < 4; i++) { const s = bx(0.13, 0.16, 0.065, '#1c1e24', 0.14 + i * 0.28, 0.05, 0, 0, ar); s.rotation.z = 0; } const ch = grp(0.62, 0, -3.5, -0.35); for (const s of [-1, 1]) { for (const r of [-1, 1]) { const l = bx(0.05, 0.95, 0.05, WOOD, s * 0.32, 0.45, 0, 0, ch); l.rotation.x = r * 0.5; } bx(0.05, 0.75, 0.05, WOOD, s * 0.36, 1.2, -0.2, 0, ch); bx(0.06, 0.05, 0.5, WOOD, s * 0.36, 1.1, 0, 0, ch); } bx(0.66, 0.05, 0.46, '#d84a5a', 0, 0.85, 0, 0, ch); bx(0.72, 0.3, 0.04, '#d84a5a', 0, 1.45, -0.2, 0, ch); const sp = cone(0.95, 4, gl('#fff0c0', 0.1), 0.6, 2.4, -3.3, 24); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cyl(0.04, 0.04, 1.2, '#4a4e5a', s * 1.5 + i * 0.05 * s, 0.6, -4.4); lamp('#ffe8c0', 9, 8, 0.4, 3.4, -1.2); return { cb, ar, ch }; });
const F1 = set(() => { loft(); const a = who(BOS, -0.5, -3.2, 0.3), b = who(OLD, 0.5, -3.2, -0.3); const o = ST.map((s, i) => who(s, -1.4 + i * 1.4, -4.7)); lamp('#fff0dc', 8, 8, 0, 3.4, -1.2); return { a, b, o }; });
const AG = [T('社長', '#d84a5a', '#ffffff', 0.72), T('新人・70歳', GOLD, '#14161c', 0.62)];
const F2 = set(() => { loft('#c87a5c'); const b = who(OLD, 0, -3.2); const bg = grp(0, -0.8, 0, 0, b.userData.arms[0]); bx(0.12, 0.32, 0.48, '#7a4a2c', 0, 0, 0, 0, bg); bx(0.13, 0.05, 0.49, GOLD, 0, 0.06, 0, 0, bg); const cf = []; for (let i = 0; i < 40; i++) cf.push(bx(0.07, 0.07, 0.015, [PINK, GOLD, '#4a9a8a', '#4a8ad8', '#ffffff'][i % 5], -1.8 + (i * 0.6180339 % 1) * 3.6, 0, -4.4 + (i * 0.7548776 % 1) * 1.6)); lamp('#fff0dc', 8, 7, 0, 3, -1.2); return { b, cf }; });
const TT = mark('マイ・○○○○○', '#f4f0e6', { w: 900, h: 160, size: 104, color: '#14161c', sx: 1.9 });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#d8d0c8', 1.1, 1.0); const h = A1.h; h.position.z = -3.6 + Math.sin(c * 0.8) * 0.15; poseWalk(h, c * 9, 1.0); arms(h, -2.35 + Math.sin(c * 5) * 0.08, -1.1); h.userData.arms[0].rotation.z = 0.35; h.userData.head.rotation.y = Math.sin(c * 2.6) * 0.45; A1.m.forEach((g, i) => { const a = i * Math.PI / 3 + c * 0.9; g.position.set(Math.cos(a) * 1.15, 1.72 + Math.sin(a) * 0.5, -4.15); g.rotation.z = Math.sin(c * 3 + i) * 0.15; }); pan(c, d, [0.6, 1.8, 1.0], [0.1, 1.8, 0.2], [0, 1.38, -3.6]); },
  (c, d) => { open(A2, -4); air('#4a566c', 0.95, 0.75); A2.cl.forEach((m, i) => { m.position.x = -1.6 + i * 0.4 + Math.sin(c * 0.8 + i) * 0.08; }); const f = Math.max(0, Math.sin(c * 5.2)) ** 6 + Math.max(0, Math.sin(c * 5.2 + 0.9)) ** 8; A2.b.forEach((b, i) => { b.visible = Math.sin(c * 5.2 + i * 0.9) > 0.35; }); A2.l.intensity = f * 9; A2.r.forEach((r, i) => { r.position.y = 3.1 - ((c * 4.4 + i * 0.37) % 3.1); }); arms(A2.h, -0.35, -0.35); A2.h.userData.head.rotation.x = -0.18; pan(c, d, [0.6, 1.6, 0.4], [0, 1.6, -0.3], [0, 1.6, -4.4]); SR.position.set(0, 2.18, -4.0); SR.userData.pop((c - 1.0) / 0.25); },
  (c, d) => { open(B1); air('#d8c0b0', 1.1, 1.0); B1.p.forEach((g, i) => { const k = (c * 0.32 + i / 4) % 1; g.position.x = lerp(-1.7, 1.7, k); g.visible = Math.abs(g.position.x) < 1.28; }); [B1.a, B1.b].forEach((r, j) => r.userData.c.forEach((m, i) => { m.rotation.z = Math.sin(c * 3 + i + j) * 0.05; })); B1.s.forEach((p, i) => { arms(p, -1.0 + Math.sin(c * 6 + i) * 0.25, -1.0 + Math.sin(c * 6 + i + 2) * 0.25); p.userData.head.rotation.x = 0.2; }); pan(c, d, [0.6, 2.0, 1.2], [0, 2.0, 0.5], [0, 1.4, -3.2]); UP.position.set(0, 2.16, -3.4); UP.userData.pop((c - 1.0) / 0.25); },
  (c, d) => { open(B2); air('#d8d0c8', 1.05, 0.95); const s = Math.sin(c * 2.4); arms(B2.h, -2.7, -2.7); B2.h.userData.arms[0].rotation.z = 0.35; B2.h.userData.arms[1].rotation.z = -0.35; B2.h.userData.head.rotation.x = 0.12; B2.h.userData.head.rotation.y = s * 0.3; pan(c, d, [0.7, 2.2, 1.1], [0.1, 2.0, 0.4], [0, 1.4, -3]); },
  (c, d) => { open(C1, -4); air('#e8e0d4', 0.95, 0.75); const u = ease(clamp((c - 0.1) / 1.2)); C1.dl.rotation.y = -u * 1.9; C1.dr.rotation.y = u * 1.9; const w = clamp((c - 0.8) / 2.2); C1.s.position.z = lerp(-4.6, -3.9, w); poseWalk(C1.s, c * 6, w > 0 && w < 1 ? 0.7 : 0); pan(c, d, [0.6, 1.8, 0.9], [0, 1.8, 0.4], [0, 1.5, -4.4]); WH.position.set(0.78, 1.95, -3.7); WH.userData.pop((c - 1.5) / 0.25); },
  (c, d) => { open(C2); air('#a8b4c0', 1.1, 1.0); const u = clamp(c / 0.8); C2.b.position.x = lerp(1.9, 0.62, ease(u)); poseWalk(C2.b, c * 8, u < 1 ? 0.8 : 0); if (u >= 1) arms(C2.b, -0.25 + Math.sin(c * 3) * 0.05, 0); C2.a.userData.head.rotation.x = -0.08; arms(C2.a, -0.2, -0.2 - clamp((c - 1) / 0.3) * 1.5); C2.b.userData.head.rotation.x = c > 1.6 ? Math.max(0, Math.sin((c - 1.6) * 2)) * 0.25 : 0; pan(c, d, [0.4, 1.8, 1.0], [0, 1.75, 0.4], [0, 1.42, -3.2]); P40.position.set(0.1, 2.14, -3); P40.userData.pop((c - 1.2) / 0.25); },
  (c, d) => { open(D1); air('#a8b4c0', 1.0, 0.9); arms(D1.a, -1.0 + Math.sin(c * 12) * 0.06, -1.0 - Math.sin(c * 12) * 0.06); D1.a.userData.head.rotation.x = 0.2; D1.a.userData.head.rotation.y = -0.25; D1.b.userData.head.rotation.y = Math.sin(c * 1.2) * 0.25; arms(D1.b, -0.45, -0.45); pan(c, d, [0.6, 1.9, 1.1], [0.1, 1.8, 0.4], [0.05, 1.4, -3.2]); SL.position.set(0.3, 1.95, -3.5); SL.userData.pop((c - 0.8) / 0.25); },
  (c, d) => { open(D2); air('#e0b890', 1.0, 0.95); arms(D2.a, -0.9, -1.1 + Math.sin(c * 2.4) * 0.15); arms(D2.b, -1.1 + Math.sin(c * 3.2) * 0.25, -0.8); D2.a.userData.head.rotation.x = Math.sin(c * 3) * 0.08; NR.position.set(-0.42, 2.02, -3); NR.userData.pop((c - 1.1) / 0.25); D2.st.forEach((s, i) => { const k = (c * 0.6 + i / 4) % 1; s.position.set((i % 2 ? 0.28 : -0.28), 0.97 + k * 0.3, -2.9); s.material.opacity = 0.4 * (1 - k); }); pan(c, d, [0.4, 1.8, 1.0], [0, 1.75, 0.4], [0, 1.35, -3.2]); },
  (c, d) => { open(E1, -10); S.floor.visible = false; air('#f0b890', 1.05, 1.1); E1.bt.position.x = -1.6 + c * 0.6; pan(c, d, [0.8, 2.0, 1.0], [-0.2, 2.2, 0.2], [0, 3.0, -12], 58); pin(Y15, 0.62, 3.4); Y15.userData.pop((c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#22242e', 0.95, 0.75); const k = (c + 0.6) % 1.6; E2.ar.rotation.z = k < 0.9 ? 0.55 : k < 1.0 ? lerp(0.55, 0, (k - 0.9) / 0.1) : 0.55 * clamp((k - 1.2) / 0.4); E2.cb.rotation.y = 0.25 + Math.sin(c) * 0.12; pan(c, d, [0.4, 1.8, 0.9], [0, 1.7, 0.3], [0, 1.3, -3.2]); },
  (c, d) => { open(F1); air('#d8d0c8', 1.1, 1.05); const u = ease(clamp((c - 0.5) / 0.4)); arms(F1.a, -0.2, -1.35 * u); arms(F1.b, -1.35 * u, -0.1); F1.o.forEach((p, i) => { arms(p, -1.2 + Math.sin(c * 12) * 0.25, -1.2 - Math.sin(c * 12) * 0.25); p.position.y = Math.abs(Math.sin(c * 4 + i)) * 0.05; }); pan(c, d, [0.4, 1.8, 1.1], [0, 1.75, 0.5], [0, 1.42, -3.2]); AG.forEach((s, i) => { s.position.set(i ? 0.6 : -0.6, 2.13, -3.1); s.userData.pop((c - 0.5 - i * 0.5) / 0.25); }); },
  (c, d) => { open(F2); air('#d8c0b0', 1.1, 1.0); arms(F2.b, 0, -2.6 + Math.sin(c * 6) * 0.22); F2.b.userData.arms[1].rotation.z = -0.1; F2.b.rotation.y = Math.sin(c * 1.4) * 0.2; F2.cf.forEach((p, i) => { p.position.y = 3 - ((c * 0.7 + i * 0.37) % 3); p.rotation.set(c * 3 + i, c * 2 + i, 0); }); pan(c, d, [0.4, 1.8, 1.2], [0, 1.8, 0.7], [0, 1.72, -3.2]); pin(TT, 0.63, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['一日中、大いそがしの社長', '人生でいちばんの試練が…', '会社は、人気の服の通販', '机の上は、ちらかり放題', '新しいアシスタントが来る', '社長より、40歳年上', 'はじめは、信用されない', '少しずつ、心がほぐれる', '舞台は、ニューヨーク', '監督は「ホリデイ」と同じ', '新人は、なんと70歳', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '仕事も家庭も手に入れて、<br>毎日走り回る若い社長。'],
  [4.6, 9.0, 'でもある日、人生で<br>いちばんの試練がやって来る。'],
  [9.2, 13.2, '会社は、急成長中の<br>ファッション通販サイト。'],
  [13.2, 17.0, 'いそがしすぎて、<br>机の上はちらかったまま。'],
  [17.2, 21.0, 'そこへ、新しい<br>アシスタントがやって来る。'],
  [21.0, 25.0, 'その人は、社長より<br>40歳も年上。'],
  [25.2, 29.0, 'はじめは信用されず、<br>仕事をもらえない。'],
  [29.0, 33.0, 'でも、人生の先輩の言葉が、<br>社長の心をほぐしていく。'],
  [33.2, 37.4, '2015年のアメリカ映画。<br>舞台はニューヨーク。'],
  [37.4, 41.8, '監督は、「ホリデイ」や<br>「恋愛適齢期」と同じ人。'],
  [42.2, 45.6, '70歳の新人と、若い女性社長。<br>2人の、あたたかい物語。'],
  [45.6, 49.0, 'タイトルは「マイ・○○○○○」。<br>会社で仕事を学ぶ人のこと。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>マイ・インターン。'],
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
    id: 'q284', v2: true, answer: 'マイ・インターン',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 28410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '仕事も家庭も手に入れて': 'しごともかていもてにいれて', '毎日走り回る若い社長': 'まいにちはしりまわるわかいしゃちょう', 'ある日': 'あるひ', '人生でいちばんの試練': 'じんせいでいちばんのしれん', 'やって来る': 'やってくる', '会社は、急成長中': 'かいしゃは、きゅうせいちょうちゅう', 'ファッション通販サイト': 'ファッションつうはんサイト', '机の上': 'つくえのうえ', '新しい': 'あたらしい', 'その人': 'そのひと', '社長より': 'しゃちょうより', '40歳も年上': 'よんじゅっさいもとしうえ', '信用されず': 'しんようされず', '仕事をもらえない': 'しごとをもらえない', '人生の先輩の言葉': 'じんせいのせんぱいのことば', '社長の心': 'しゃちょうのこころ', '2015年のアメリカ映画': 'にせんじゅうごねんのアメリカえいが', '舞台': 'ぶたい', '監督': 'かんとく', '「恋愛適齢期」と同じ人': 'れんあいてきれいきとおなじひと', '70歳の新人': 'ななじゅっさいのしんじん', '若い女性社長': 'わかいじょせいしゃちょう', '2人の': 'ふたりの', '物語': 'ものがたり', '「マイ・○○○○○」': 'マイ、まるまるまるまるまる', '会社で仕事を学ぶ人': 'かいしゃでしごとをまなぶひと', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n仕事も家庭も手に入れて、毎日走り回る若い社長。でもある日、人生でいちばんの試練がやって来る。会社は、急成長中のファッション通販サイト。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', 'PrimeVideo', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'マイ・インターン', info: 'U-NEXT・Prime Video｜映画・121分', answerSize: 112 });
