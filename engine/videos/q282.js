import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #282 ロキ（ドラマ・アメリカ・2021年6月9日配信開始・全2シーズン。Disney+ で見放題、
//   JustWatch 日本版（定額：Disney Plus）と Filmarks の配信欄 filmarks.com/dramas/7263/10451/vod（ディズニープラス 見放題）で2026/12/23確認。
//   Filmarks 4.0・シーズン1のレビュー30,019件 filmarks.com/dramas/7263/10451）
// 確かめた事実（2026/12/23）：
//   ・marvel.disney.co.jp/drama/loki：逃げ出した主人公は、時空を歪めた罪により 世界の時間 を監視する謎の組織に拘束される。自由の身になるために、改編してしまった現実を元に戻し、時間を修復しなければならない。
//     組織のエージェントとタッグを組み、タイムトラベルで歴史の重大な事件へ。嘘つきは、ヒーローの始まり。裏切り王子。2021年6月9日
//   ・disneyplus.com/ja-jp/series/loki：アベンジャーズの敵が、裏切り王子として再降臨。2021–2023・全2シーズン
// 構成：1 逃げた男がつかまる・時間をゆがめた罪 → 2 うそつきで裏切りが得意・王子 → 3 時間を見張る謎の組織・時間を直さないと自由になれない
//   → 4 組織の人とコンビ・時間をこえて歴史の大事件へ → 5 2021年に始まったアメリカのドラマ・ヒーロー映画のシリーズから → 6 決め手：ヒーローの敵が主役・カタカナ2文字
// 組織の正体・黒幕・相手の正体は言わない。人物名・組織名・シリーズ名は出さない。衣装（角のかぶと・緑のマント）・制服・ロゴ・時計のキャラクター・俳優の顔・有名な場面の構図は使わない
const S = quizStage({ bg: '#1e2436', floor: '#343a48', fogNear: 28, fogFar: 110 });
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
const HERO = { skin: '#f4dcc8', hair: '#1a1618', shirt: '#5a4a7a', pants: '#2a2632', long: true };
const AG = { skin: '#f0c8a8', hair: '#a8a49c', shirt: '#4a6a8a', pants: '#33404e', tie: true };
const GRD = { skin: '#d8a880', hair: '#22242a', shirt: '#38465a', pants: '#22262e' };
const GOLD = '#e6b450', RED = '#e0242e', CYAN = '#58d0e8';
// 数字のない時計。hands を回す
function clock(r, x, y, z, c = '#f4f0e6', par = G) { const k = grp(x, y, z, 0, par); const e = cyl(r * 1.1, r * 1.1, 0.08, GOLD, 0, 0, 0, k, 40); e.rotation.x = Math.PI / 2; const f = cyl(r, r, 0.1, c, 0, 0, 0, k, 40); f.rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const t = bx(r * 0.05, r * (i % 3 ? 0.1 : 0.18), 0.02, '#22242a', Math.sin(a) * r * 0.84, Math.cos(a) * r * 0.84, 0.06, 0, k); t.rotation.z = -a; } const h = [0.72, 0.48].map((l, i) => { const g = grp(0, 0, 0.08 + i * 0.02, 0, k); bx(r * (0.05 + i * 0.03), r * l, 0.02, i ? RED : '#22242a', 0, r * l / 2, 0, 0, g); return g; }); k.userData.h = h; return k; }
const tick = (k, a) => { k.userData.h[0].rotation.z = -a; k.userData.h[1].rotation.z = -a / 6; };
function crown(par, y = 0.6) { const g = grp(0, y, 0, 0, par); cyl(0.25, 0.25, 0.1, GOLD, 0, 0, 0, g, 16); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; cone(0.07, 0.2, GOLD, Math.sin(a) * 0.21, 0.13, Math.cos(a) * 0.21, 4, g); } return g; }

const A1 = set(() => { bx(80, 0.05, 40, '#3a4254', 0, 0.03, -14); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { bx(2.4, 5 + (i * 2 % 3), 2.6, ['#2c3448', '#343c52'][i % 2], s * 3.0, 2.6, -3 - i * 2.8); for (let k = 0; k < 4; k++) bx(0.05, 0.5, 0.4, gl(k % 2 ? '#ffd890' : '#56607a'), s * 1.78, 1.2 + k * 0.9, -2.6 - i * 2.8); } const h = who(HERO, 0, -4.2); const gd = [-1, 1].map(s => who(GRD, s * 1.0, -6)); const r = [0, 1, 2].map(i => { const q = ring(0.62, 0.035, gl(CYAN), 0, 0, 0); q.rotation.x = Math.PI / 2; return q; }); const l = lamp('#60d8ff', 0, 7, 0, 1.8, -3); lamp('#ffd8a0', 14, 10, 0, 3.6, -2.2); return { h, gd, r, l }; });
const A2 = set(() => { const st = []; for (let i = 0; i < 70; i++) st.push(sph(0.02 + (i % 3) * 0.012, gl(i % 4 ? '#ffffff' : CYAN), -4 + (i * 1.37 % 8), -1 + (i * 0.83 % 7), -9)); const k = clock(1.15, 0, 1.55, -4.6); const cr = []; for (let i = 0; i < 6; i++) { const b = bx(0.035, 0.5 + (i % 3) * 0.2, 0.03, '#3a2a40', Math.sin(i * 1.1) * 0.45, 1.55 + Math.cos(i * 1.7) * 0.5, -4.5); b.rotation.z = i * 0.9; cr.push(b); } const p = []; for (let i = 0; i < 9; i++) { const f = bx(0.22 + (i % 3) * 0.08, 0.2, 0.07, i % 2 ? '#f4f0e6' : GOLD, 0, 0, 0); p.push(f); } lamp('#ffe0b0', 8, 9, 0.5, 3, -1.8); return { k, p }; });
const GU = T('罪', RED, '#ffffff', 1.3);
const B1 = set(() => { room(8, 8, '#3c3050', '#2a2234', -4.6); for (let i = 0; i < 12; i++) bx(0.3, 5, 0.2, i % 2 ? '#4e3c6c' : '#443460', -3.3 + i * 0.6, 2.6, -4.3); const h = who(HERO, 0, -3); const mk = grp(0, 0, 0); const f = bx(0.46, 0.5, 0.06, '#f8f4ea', 0, 0, 0, 0, mk); for (const s of [-1, 1]) { const e = bx(0.11, 0.04, 0.02, '#22242a', s * 0.11, 0.08, 0.04, 0, mk); e.rotation.z = -s * 0.3; } const sm = add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 20, Math.PI), mat(RED)), 0, -0.06, 0.04, 0, mk); sm.rotation.z = Math.PI; const ot = [-1, 1].map(s => who({ skin: '#f0c8a8', hair: '#5a4030', shirt: s < 0 ? '#5a8a7a' : '#a86a4a', pants: '#3a3e48' }, s * 1.12, -3.5, -s * 0.8)); lamp('#ffe0c0', 7, 7, 0, 3, -0.8); return { h, mk, ot }; });
const LIE = T('うそ', RED, '#ffffff', 0.8);
const B2 = set(() => { room(8, 10, '#5a4a34', '#6a5a44', -6); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { cyl(0.24, 0.3, 5, '#c8a860', s * 1.75, 2.5, -5.2 + i * 1.5); } for (let i = 0; i < 3; i++) bx(3.0 - i * 0.5, 0.2, 2.0 - i * 0.3, '#a88a54', 0, 0.1 + i * 0.2, -4.4); bx(1.2, 2.3, 0.2, GOLD, 0, 1.7, -4.95); bx(0.95, 2.0, 0.06, '#7a2434', 0, 1.65, -4.82); const h = who(HERO, 0, -3.9); h.position.y = 0.6; bx(0.6, 1.05, 0.08, '#8a2a3a', 0, 0.92, -0.2, 0, h); const c = crown(h.userData.head); lamp('#ffe8b0', 9, 9, 0, 4, -2); return { h, c }; });
const C1 = set(() => { room(8, 10, '#46525e', '#343c46', -6); const k = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) k.push(clock(0.34, -0.85 + i * 0.85, 1.55 + r * 0.8, -5.75)); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { bx(0.9, 0.08, 0.6, '#7a8490', s * 1.55, 0.72, -4.9 + i * 1.3); bx(0.4, 0.3, 0.05, gl(CYAN), s * 1.5, 0.95, -4.95 + i * 1.3); } const g2 = [-1, 1].map(s => who(GRD, s * 0.72, -3.5)); for (const w of g2) { bx(0.46, 0.2, 0.44, '#22262e', 0, 0.52, 0, 0, w.userData.head); } const h = who(HERO, 0, -3.3); const cf = bx(0.42, 0.1, 0.14, gl(CYAN), 0, 0.88, 0.42, 0, h); lamp('#d0e8ff', 7, 9, 0, 3.6, -2.4); return { k, g2, h }; });
const C2 = set(() => { for (let i = 0; i < 60; i++) sph(0.018 + (i % 3) * 0.01, gl('#c8d8ff'), -4 + (i * 1.37 % 8), -1 + (i * 0.83 % 7), -10); const m = []; for (let i = 0; i < 34; i++) m.push(sph(0.06, gl(CYAN), 0, 0, 0)); const br = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) br.push([j, i, sph(0.04, gl('#ff6a5a'), 0, 0, 0)]); const h = who(HERO, 0, -3.4); const w = grp(0, -0.66, 0.1, 0, h.userData.arms[1]); bx(0.08, 0.5, 0.05, '#c8ccd4', 0, 0.12, 0.1, 0, w); const hd = bx(0.24, 0.14, 0.06, '#c8ccd4', 0, 0.4, 0.1, 0, w); lamp('#80e0ff', 7, 7, 0, 2.6, -1.8); return { m, br, h }; });
const D1 = set(() => { room(8, 8, '#56626e', '#3c444e', -4.8); clock(0.5, 0, 2.55, -4.6); const h = who(HERO, -0.55, -2.9, 0.75), a = who(AG, 0.55, -2.9, -0.75); lamp('#ffe8c8', 7, 8, 0, 3.4, -1.4); return { h, a }; });
const CB = T('コンビ結成', GOLD, '#14161c', 0.7);
const D2 = set(() => { const r = []; for (let i = 0; i < 16; i++) r.push(ring(1.9, 0.05, gl(['#58d0e8', '#8a7aff', '#ffb060'][i % 3]), 0, 1.4, -i * 1.6)); const h = who(HERO, -0.45, -4, Math.PI), a = who(AG, 0.45, -4.3, Math.PI); const it = []; const py = grp(0, 0, 0); cone(0.55, 0.6, '#e0b870', 0, 0, 0, 4, py); const sh = grp(0, 0, 0); bx(0.9, 0.2, 0.3, '#7a5236', 0, 0, 0, 0, sh); cyl(0.02, 0.02, 0.7, '#5a3a26', 0, 0.4, 0, sh, 6); bx(0.5, 0.4, 0.02, '#f4f0e6', 0, 0.45, 0, 0, sh); const cs = grp(0, 0, 0); bx(0.7, 0.4, 0.3, '#9aa0a8', 0, 0, 0, 0, cs); for (const s of [-1, 1]) { cyl(0.13, 0.13, 0.6, '#8a9098', s * 0.35, 0.1, 0, cs, 10); cone(0.16, 0.25, '#a84a3a', s * 0.35, 0.52, 0, 10, cs); } it.push(py, sh, cs); lamp('#a0d8ff', 7, 8, 0, 2.8, -2.4); return { r, h, a, it }; });
const E1 = set(() => { room(9, 9, '#343a48', '#24262e', -5); bx(2.9, 1.7, 0.1, '#101014', 0, 1.8, -4.5); const sc = bx(2.7, 1.52, 0.04, gl('#3a3a78'), 0, 1.8, -4.43); const k = clock(0.36, 0, 1.55, -4.36); [-0.55, 0.55].forEach((x, i) => sit(who([{ skin: '#f4d6c0', hair: '#5a3426', shirt: '#c86a7a', pants: '#404858', long: true }, { skin: '#f0c8a8', hair: '#2a2018', shirt: '#5a9a7a', pants: '#404858' }][i], x, -1.9, Math.PI), -0.3)); bx(2.2, 0.6, 0.3, '#50586a', 0, 0.5, -1.45); lamp('#a8b0ff', 5, 7, 0, 1.8, -3.4); return { sc, k }; });
const Y21 = mark('2021', GOLD, { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.2 });
const HR = ['#c83a3a', '#3a6ac8', '#4a9a5a', '#e0a030', '#8a4ab0'];
function heroP(i, x, z, ry = 0) { const p = who({ skin: ['#f0c8a8', '#c89070', '#f4d6c0'][i % 3], hair: ['#5a3a24', '#1c1a1c', '#c89a50'][i % 3], shirt: HR[i], pants: '#2a3040', long: i % 2 === 1 }, x, z, ry); const cp = bx(0.6, 1.0, 0.06, HR[(i + 2) % 5], 0, 0.95, -0.24, 0, p); bx(0.42, 0.1, 0.04, HR[(i + 2) % 5], 0, 0.27, 0.185, 0, p.userData.head); p.userData.cp = cp; return p; }
const E2 = set(() => { bx(80, 0.05, 40, '#4a5264', 0, 0.03, -14); for (let i = 0; i < 9; i++) bx(1.2, 2.5 + (i * 1.7 % 3), 1.4, ['#5a6a8a', '#6a7a9a', '#50607e'][i % 3], -5 + i * 1.25, 1.6, -13 - (i % 2) * 2); const p = [0, 1, 2, 3, 4].map(i => heroP(i, -1.3 + i * 0.65, -4.4 - Math.abs(i - 2) * 0.35)); lamp('#ffe8c0', 7, 9, 0, 3.6, -1.6); return { p }; });
const F1 = set(() => { room(9, 10, '#1a1c28', '#1c1c24', -6); const p = [0, 1, 2, 3].map(i => heroP(i, [-1.35, -0.75, 0.75, 1.35][i], -4.9)); const h = who(HERO, 0, -2.9); const b = cone(1.0, 4.6, gl('#fff0c0', 0.14), 0, 2.3, -2.9, 28); const d = cyl(0.85, 0.85, 0.04, gl('#ffe8b0', 0.5), 0, 0.07, -2.9, G, 32); lamp('#fff0d0', 10, 5, 0.2, 2.6, -1.4); return { p, h, b }; });
const MN = T('主役', GOLD, '#14161c', 0.95);
const F2 = set(() => { for (let i = 0; i < 60; i++) sph(0.018 + (i % 3) * 0.01, gl('#c8d8ff'), -4 + (i * 1.37 % 8), -1 + (i * 0.83 % 7), -10); const k = clock(1.5, 0, 1.5, -5.4, '#d8d0e8'); const h = who(HERO, 0, -3.2); lamp('#c0a8ff', 7, 7, -1.4, 2.8, -1.4); lamp('#ffe0a0', 6, 7, 1.4, 2.4, -1.4); return { k, h }; });
const TT = mark('○○', '#f4f0e6', { w: 460, h: 180, size: 140, color: '#14161c', sx: 1.25 });

const VIEWS = [
  (c, d) => { open(A1); air('#4a5a8a', 1.7, 1.7); const u = clamp((c + 0.4) / 1.5), v = ease(clamp((c - 0.9) / 0.6)); A1.h.position.z = lerp(-6.2, -3.9, u); poseWalk(A1.h, c * 11, u < 1 ? 1.4 : 0); if (u >= 1) { arms(A1.h, -0.2 + Math.sin(c * 12) * 0.12); A1.h.userData.head.rotation.y = Math.sin(c * 4) * 0.5; } A1.r.forEach((r, i) => { r.visible = v > 0; r.position.set(0, lerp(4.5, 0.75 + i * 0.38, v), -3.9); r.scale.setScalar(1 + Math.sin(c * 6 + i) * 0.03); }); A1.l.intensity = v * 6; A1.gd.forEach((p, i) => { p.position.set((i ? 1 : -1) * lerp(1.0, 0.92, u), 0, lerp(-8.5, -4.7, clamp((c + 0.2) / 2.0))); poseWalk(p, c * 10 + i, c < 1.8 ? 1.2 : 0); }); pan(c, d, [0.6, 1.8, 0.6], [0.1, 1.8, -0.2], [0, 1.35, -4]); },
  (c, d) => { open(A2, -4); S.floor.visible = false; air('#14122a', 1.0, 0.9); tick(A2.k, -c * 5); A2.k.rotation.z = Math.sin(c * 2.4) * 0.12; A2.k.scale.set(1 + Math.sin(c * 3) * 0.12, 1 - Math.sin(c * 3) * 0.1, 1); A2.p.forEach((p, i) => { const a = i * 0.7 + c * 0.5, r = 1.35 + (i % 3) * 0.15; p.position.set(Math.cos(a) * r, 1.55 + Math.sin(a) * r * 0.95, -4.4); p.rotation.set(c + i, c * 0.7, i); }); pan(c, d, [0.4, 1.8, 0.6], [0, 1.7, 0.1], [0, 1.45, -4.6]); GU.position.set(0, 1.62, -4.0); GU.userData.pop((c - 1.3) / 0.25); },
  (c, d) => { open(B1); air('#3c3050', 1.0, 0.85); const u = ease(clamp((c - 1.5) / 0.6)); arms(B1.h, 0.1, -2.3 + u * 0.95); B1.mk.position.set(0.02 + u * 0.42, 1.76 - u * 0.42, -2.62 + u * 0.05); B1.mk.rotation.z = -u * 0.25; B1.ot.forEach((p, i) => { p.userData.head.rotation.x = Math.sin(c * 4 + i) * 0.1; }); pan(c, d, [0.4, 1.8, 1.0], [0, 1.75, 0.4], [0, 1.45, -3]); LIE.position.set(-0.62, 2.12, -2.9); LIE.userData.pop((c - 1.9) / 0.25); },
  (c, d) => { open(B2, -4); air('#5a4a34', 1.0, 0.95); arms(B2.h, -0.15 - Math.sin(c * 1.6) * 0.15, -0.3); B2.h.userData.head.rotation.y = Math.sin(c * 1.2) * 0.35; B2.h.userData.head.rotation.x = -0.1; pan(c, d, [0.6, 1.7, 1.0], [0, 1.9, -0.1], [0, 1.85, -4]); },
  (c, d) => { open(C1, -4); air('#3c4854', 1.0, 0.85); C1.k.forEach((k, i) => tick(k, c * (2 + i * 0.4) + i)); const z = lerp(-4.2, -3.2, clamp(c / 2.6)); [C1.h, ...C1.g2].forEach((p, i) => { p.position.z = z - (i ? 0.25 : 0); poseWalk(p, c * 7 + i, c < 2.6 ? 0.8 : 0); }); arms(C1.h, -0.75); C1.h.userData.head.rotation.y = Math.sin(c * 2.4) * 0.5; pan(c, d, [0.5, 1.9, 1.2], [0, 1.9, 0.8], [0, 1.55, -4]); },
  (c, d) => { open(C2); S.floor.visible = false; air('#101426', 1.0, 0.9); const fx = clamp((c - 1.2) / 2.2); C2.m.forEach((m, i) => { const x = -1.8 + i * 0.11; m.position.set(x, 1.55 + Math.sin(i * 0.9 + c * 2) * 0.2 * (1 - fx), -4.4); }); C2.br.forEach(([j, i, m]) => { const k = i / 8; m.position.set(-0.9 + j * 0.85 + k * 0.7, 1.55 + (j % 2 ? -1 : 1) * k * k * 0.85 * (1 - fx * 0.85), -4.4); }); arms(C2.h, -0.4, -2.2 + Math.sin(c * 8) * 0.3); C2.h.position.x = -0.1; C2.h.rotation.y = 0.3; pan(c, d, [0.6, 1.8, 0.9], [0, 1.7, 0.4], [0, 1.35, -3.6]); },
  (c, d) => { open(D1); air('#56626e', 1.05, 0.95); const u = ease(clamp((c - 0.6) / 0.5)); arms(D1.h, 0, -1.3 * u + Math.sin(c * 9) * 0.06 * u); arms(D1.a, -1.3 * u - Math.sin(c * 9) * 0.06 * u, 0); D1.h.userData.head.rotation.x = -0.08; pan(c, d, [0.5, 1.8, 1.0], [0, 1.8, 0.4], [0, 1.45, -3]); CB.position.set(0, 2.1, -2.7); CB.userData.pop((c - 1.3) / 0.25); },
  (c, d) => { open(D2, -4); S.floor.visible = false; air('#14122c', 1.0, 0.9); D2.r.forEach((r, i) => { r.position.z = 1 - ((i * 1.6 - c * 7) % 25.6 + 25.6) % 25.6; r.rotation.z = c + i; }); [D2.h, D2.a].forEach((p, i) => { poseWalk(p, c * 10 + i * 1.5, 1.2); p.position.y = 0.25 + Math.sin(c * 2 + i) * 0.08; }); D2.it.forEach((m, i) => { const k = (c * 0.32 + i / 3) % 1; m.position.set((i - 1) * 1.0 * (0.4 + k * 0.8), 2.05 + (i % 2) * 0.35, -15 + k * 10); m.rotation.y = c + i; }); pan(c, d, [0.3, 1.8, 0.6], [0, 1.8, 0.1], [0, 1.45, -5]); },
  (c, d) => { open(E1); air('#1a1e28', 0.8, 0.55); tick(E1.k, c * 4); Y21.position.set(0, 2.25, -4.25); Y21.userData.pop((c - 0.7) / 0.3); pan(c, d, [0.6, 1.9, 1.5], [0.1, 1.85, 0.8], [0, 1.6, -4]); },
  (c, d) => { open(E2, -4); air('#8ab0d8', 1.05, 1.15); E2.p.forEach((p, i) => { p.userData.cp.rotation.x = 0.18 + Math.sin(c * 5 + i) * 0.12; arms(p, i === 2 ? 0.1 : 0.05, i === 2 ? -2.7 : 0.05); p.userData.head.rotation.y = Math.sin(c + i) * 0.2; }); pan(c, d, [0.7, 1.4, 0.6], [-0.2, 1.4, 0.0], [0, 1.4, -4.6]); },
  (c, d) => { open(F1); air('#12131c', 0.75, 0.45); F1.p.forEach((p, i) => { p.userData.head.rotation.y = (i < 2 ? 1 : -1) * 0.6; }); const u = ease(clamp((c - 0.4) / 0.6)); arms(F1.h, -0.2, -0.2); F1.h.userData.arms[0].rotation.z = -1.0 * u; F1.h.userData.arms[1].rotation.z = 1.0 * u; F1.h.userData.head.rotation.x = -0.12; pan(c, d, [0.4, 1.7, 1.3], [0, 1.7, 0.8], [0, 1.45, -3]); MN.position.set(0, 2.2, -2.8); MN.userData.pop((c - 0.9) / 0.25); },
  (c, d) => { open(F2); S.floor.visible = false; air('#14122a', 0.95, 0.8); tick(F2.k, c * 5); arms(F2.h, -0.3, -0.3 - ease(clamp(c / 0.6)) * 0.9); F2.h.userData.head.rotation.y = Math.sin(c * 1.5) * 0.3; pan(c, d, [0.3, 1.9, 1.0], [0, 1.9, 0.5], [0, 1.72, -3.2]); pin(TT, 0.63, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [1, 2.0];
const LABELS = ['逃げた男が、つかまる', '罪は、時間をゆがめたこと', 'うそつきで、裏切り者', 'その正体は、王子', '時間を見張る、謎の組織', '乱れた時間を、直せ', '組織の人と、コンビに', '歴史の大事件へ', 'アメリカのドラマ', 'ヒーロー映画から生まれた', 'ヒーローの敵が、主役', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '逃げ出した男が、<br>謎の組織につかまる。'],
  [4.6, 9.0, 'その罪は、<br>時間の流れをゆがめたこと。'],
  [9.2, 13.2, '主人公は、うそつきで<br>裏切りが得意な男。'],
  [13.2, 17.0, 'でも実は、<br>ある国の王子。'],
  [17.2, 21.0, 'つかまえたのは、世界の<br>時間を見張る組織。'],
  [21.0, 25.0, '自由になるには、乱れた<br>時間を直さないといけない。'],
  [25.2, 29.0, 'そこで、組織の1人と<br>コンビを組むことに。'],
  [29.0, 33.0, 'タイムトラベルで、<br>歴史の大事件へ向かう。'],
  [33.2, 37.4, '2021年に配信が始まった、<br>アメリカのドラマ。'],
  [37.4, 41.8, '大ヒットしたヒーロー映画の<br>シリーズから生まれた物語。'],
  [42.2, 45.6, 'ヒーローたちの敵だった男が、<br>今度は主役。'],
  [45.6, 49.0, 'タイトルは、その男の名前。<br>カタカナ2文字。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ロキ。'],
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
    id: 'q282', v2: true, answer: 'ロキ',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'tension', seed: 28210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '逃げ出した男': 'にげだしたおとこ', '謎の組織': 'なぞのそしき', 'その罪': 'そのつみ', '時間の流れ': 'じかんのながれ', '主人公': 'しゅじんこう', '裏切りが得意な男': 'うらぎりがとくいなおとこ', 'でも実は': 'でもじつは', '国の王子': 'くにのおうじ', '世界の時間を見張る組織': 'せかいのじかんをみはるそしき', '自由': 'じゆう', '乱れた時間を直さない': 'みだれたじかんをなおさない', '組織の1人と': 'そしきのひとりと', '組むことに': 'くむことに', '歴史の大事件へ向かう': 'れきしのだいじけんへむかう', '2021年に配信が始まった': 'にせんにじゅういちねんにはいしんがはじまった', '大ヒット': 'だいヒット', 'ヒーロー映画': 'ヒーローえいが', '生まれた物語': 'うまれたものがたり', '敵だった男': 'てきだったおとこ', '今度は主役': 'こんどはしゅやく', 'その男の名前': 'そのおとこのなまえ', '2文字': 'にもじ', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\n逃げ出した男が、謎の組織につかまる。その罪は、時間の流れをゆがめたこと。主人公は、うそつきで裏切りが得意な男。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'DisneyPlus', '海外ドラマ', 'ドラマ好き'],
  },
});
applyQuizCards({ answer: 'ロキ', info: 'Disney+｜アメリカのドラマ・全2シーズン', answerSize: 170 });
