import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #283 夜明けのすべて（映画・日本・2024年2月9日公開・119分。Netflix・U-NEXT で見放題、
//   JustWatch 日本版（定額：Amazon Prime Video・Netflix・U-NEXT）と Filmarks の配信欄 filmarks.com/movies/108265/vod（U-NEXT・Netflix は見放題、Prime Video はレンタル表示なので答えのカードには書かない）で2026/12/23確認。
//   Filmarks 4.0・レビュー69,471件 filmarks.com/movies/108265）
// 確かめた事実（2026/12/23）：
//   ・eiga.com/movie/98942：「そして、バトンは渡された」の瀬尾まいこの小説の映画化。月に1度イライラを抑えられなくなる女性が、会社の同僚のある行動がきっかけで怒りを爆発させる。
//     同僚は転職してきたばかりでやる気がなさそうに見えるが、彼も生きがいも気力も失っていた。職場の人たちの理解に支えられ、恋人でも友達でもない同志のような特別な感情が芽生える。
//     やがて2人は、相手を助けることはできるのではないかと考えるようになる。2024年製作／119分／日本・2024年2月9日公開
//   ・ja.wikipedia.org 夜明けのすべて：映画版で2人が働くのは、プラネタリウムや顕微鏡のキットを作る会社
// 構成：1 同僚に怒りが爆発・月に1度おさえられない → 2 同僚は転職したばかり・やる気がなさそう → 3 彼も生きる気力をなくしていた・あたたかい人たちの小さな会社
//   → 4 恋人でも友達でもない・相手を助けることはできる → 5 2024年の日本の映画・原作は「そして、バトンは渡された」の作家 → 6 決め手：プラネタリウムのキットを作る会社・○○○のすべて
// 病気の名前は出さず、からかう見せ方をしない。2人のその後は言わない。人物名は出さない。俳優の顔・ポスター・有名な場面の構図は使わない
const S = quizStage({ bg: '#c8d0dc', floor: '#8a8680', fogNear: 28, fogFar: 110 });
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
const HER = { skin: '#f8dcc8', hair: '#3a2822', shirt: '#e8c890', pants: '#5a6a80', long: true };
const HIM = { skin: '#f0cdb0', hair: '#1e1a1a', shirt: '#7a8a98', pants: '#3a3e48' };
const CO = [{ skin: '#e8c0a0', hair: '#a8a4a0', shirt: '#6a8a7a', pants: '#4a4c50' }, { skin: '#f4d0b8', hair: '#6a4a3a', shirt: '#c88a7a', pants: '#5a5660', long: true }, { skin: '#f0c8a8', hair: '#2a2422', shirt: '#8a9ac0', pants: '#3e424c' }];
const GOLD = '#e6b450', RED = '#e0242e', WOOD = '#b08a60', NAVY = '#1c2450';
function desk(x, z, w = 1.5, c = WOOD) { bx(w, 0.08, 0.8, c, x, 0.76, z); for (const s of [-1, 1]) bx(0.07, 0.76, 0.7, '#7a6a58', x + s * (w / 2 - 0.05), 0.38, z); }
function office(wall = '#dcd8cc') { room(8, 9, wall, '#a08a70', -5); for (let i = 0; i < 2; i++) { const x = -1.1 + i * 2.2; bx(1.5, 1.3, 0.05, '#f8f8f4', x, 2.35, -4.88); bx(1.36, 1.16, 0.05, gl('#cfe8f8'), x, 2.35, -4.85); bx(0.05, 1.16, 0.06, '#f8f8f4', x, 2.35, -4.82); } }
function starsky(n, z = -14, w = 14) { const a = []; for (let i = 0; i < n; i++) a.push(sph(0.025 + (i % 4) * 0.013, gl(i % 6 ? '#ffffff' : '#ffe0a0', 1), -w / 2 + (i * 0.6180339 % 1) * w, 0.6 + (i * 0.7548776 % 1) * 8, z)); return a; }

const A1 = set(() => { office(); desk(0, -2.6, 2.6); bx(0.62, 0.42, 0.05, '#2a2e38', -0.85, 1.12, -2.75, 0.3); const h = who(HER, -0.42, -3.35, 0.75), m = who(HIM, 0.72, -3.4, -0.75); const p = []; for (let i = 0; i < 12; i++) p.push(bx(0.3, 0.02, 0.4, i % 3 ? '#ffffff' : '#e8f0f8', 0, 0, 0)); const an = [0, 1, 2].map(i => { const b = bx(0.07, 0.3, 0.05, RED, 0, 0, 0); return b; }); lamp('#ffd8c0', 5, 7, -0.6, 2.8, -1.6); return { h, m, p, an }; });
const BM = T('！！', RED, '#ffffff', 0.75);
const A2 = set(() => { room(8, 8, '#e4ddd0', '#9a8468', -4.2); const c = grp(0, 1.95, -3.9); bx(2.3, 2.3, 0.05, '#ffffff', 0, 0, 0, 0, c); bx(2.3, 0.36, 0.07, '#6a8ab0', 0, 0.98, 0, 0, c); const d = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) d.push(bx(0.23, 0.23, 0.02, '#e4e8ec', -0.9 + i * 0.3, 0.58 - r * 0.33, 0.04, 0, c)); const x = bx(0.25, 0.25, 0.03, RED, 0.3, -0.08, 0.06, 0, c); const r = ring(0.24, 0.028, RED, 0.3, -0.08, 0.1, c); const h = who(HER, -0.45, -2.5, Math.PI - 0.2); lamp('#fff0d8', 5, 7, 0.6, 3, -1.6); return { c, r, x, h }; });
const M1 = T('月に1度', RED, '#ffffff', 0.75);
const B1 = set(() => { office('#d4dce0'); bx(1.4, 2.7, 0.1, '#8a6a4c', 0, 1.35, -4.8); bx(1.2, 2.5, 0.1, gl('#fff4dc'), 0, 1.3, -4.74); const m = who(HIM, 0, -4); const b = grp(0, 1.12, 0.42, 0, m); bx(0.72, 0.42, 0.44, '#c09a68', 0, 0, 0, 0, b); bx(0.1, 0.42, 0.45, '#d8b888', 0, 0, 0.003, 0, b); cyl(0.05, 0.05, 0.3, '#5a8a5a', 0.18, 0.3, 0, b); sph(0.13, '#6aa06a', 0.18, 0.5, 0, b); const o = CO.slice(0, 2).map((c, i) => who(c, i ? 1.2 : -1.2, -3.3, i ? -0.9 : 0.9)); return { m, o }; });
const NW = T('新入り', GOLD, '#14161c', 0.7);
const B2 = set(() => { office('#c8ccd0'); desk(0, -2.6, 2.2); bx(0.72, 0.46, 0.05, '#2a2e38', 0.55, 1.14, -2.7, -0.3); for (let i = 0; i < 6; i++) bx(0.42, 0.05, 0.56, ['#ffffff', '#e0e4e8'][i % 2], -0.75, 0.83 + i * 0.05, -2.6, i * 0.1); const m = sit(who(HIM, 0, -3.3), -0.26); for (let i = 0; i < 2; i++) sit(who(CO[i + 1], -1.35 + i * 2.7, -4.2, 0.2 - i * 0.4), -0.28); return { m }; });
const DT = T('…', '#4a5260', '#ffffff', 0.75);
const C1 = set(() => { room(7, 8, '#2c3244', '#2a2a32', -4.4); bx(1.7, 1.7, 0.05, '#4a5068', 0.55, 2.2, -4.28); bx(1.5, 1.5, 0.05, gl('#3a4a80'), 0.55, 2.2, -4.24); sph(0.13, gl('#fff6d8'), 0.95, 2.55, -4.2); bx(0.05, 1.5, 0.06, '#4a5068', 0.55, 2.2, -4.2); bx(2.4, 0.35, 1.3, '#3a4258', -0.2, 0.18, -3.2); const m = sit(who(HIM, -0.25, -2.75), -0.1); m.userData.legs.forEach(l => { l.rotation.x = -1.2; }); for (let i = 0; i < 4; i++) bx(0.3, 0.24, 0.24, ['#5a5a64', '#4a4e5a'][i % 2], 1.2 + (i % 2) * 0.2, 0.13 + (i > 1 ? 0.25 : 0), -2.6 - i * 0.2, i); lamp('#8aa0ff', 9, 7, 0.9, 2.6, -2.6); return { m }; });
const C2 = set(() => { office('#f0e0c0'); desk(0, -2.7, 2.9, '#c89a68'); const p = [HER, CO[0], CO[1], HIM].map((c, i) => who(c, -1.15 + i * 0.77, -3.55 - (i % 3 ? 0.35 : 0), 0.35 - i * 0.23)); for (let i = 0; i < 4; i++) { cyl(0.08, 0.07, 0.15, ['#e07a5a', '#5a9ab0', '#e6b450', '#7aa06a'][i], -1.0 + i * 0.66, 0.88, -2.5); } cyl(0.3, 0.3, 0.03, '#ffffff', 0, 0.82, -2.75); for (let i = 0; i < 5; i++) sph(0.075, '#d8a060', Math.cos(i * 1.26) * 0.15, 0.89, -2.75 + Math.sin(i * 1.26) * 0.15); cyl(0.3, 0.42, 0.2, '#e8b050', 0, 3.0, -2.9); lamp('#ffd890', 10, 8, 0, 2.6, -2.0); return { p }; });
const D1 = set(() => { bx(80, 0.05, 40, '#8aa070', 0, 0.03, -14); bx(80, 0.04, 1.8, '#c8b898', 0, 0.06, -2.6); for (let i = 0; i < 5; i++) { const x = -4.4 + i * 2.2; cyl(0.13, 0.18, 1.6, '#7a5a40', x, 0.8, -7); sph(0.95, ['#7aa060', '#8ab070'][i % 2], x, 2.2, -7); } bx(2.2, 0.1, 0.55, WOOD, 0, 0.55, -3.8); bx(2.2, 0.4, 0.08, WOOD, 0, 1.0, -4.08); for (const s of [-1, 1]) bx(0.1, 0.55, 0.5, '#5a5a60', s * 0.9, 0.27, -3.8); const a = sit(who(HER, -0.62, -3.7), -0.28), b = sit(who(HIM, 0.62, -3.7), -0.28); return { a, b }; });
const NO = [T('恋人 ×', RED, '#ffffff', 0.62), T('友達 ×', '#3a6ab8', '#ffffff', 0.62)];
const D2 = set(() => { bx(80, 0.05, 40, '#5a6470', 0, 0.03, -14); for (let i = 0; i < 5; i++) { bx(1.7, 3 + (i % 3), 1.5, ['#6a7686', '#788494'][i % 2], -4.4 + i * 2.2, 1.6, -10); for (let k = 0; k < 3; k++) bx(0.35, 0.35, 0.05, gl('#ffe0a0'), -4.7 + i * 2.2 + (k % 2) * 0.6, 1.2 + k * 0.8, -9.2); } const a = who(HER, -0.36, -3.9, 0.35), b = who(HIM, 0.42, -3.9, -0.35); const u = grp(0.05, 0, -3.7); cyl(0.02, 0.02, 1.5, '#d8dce0', 0, 1.65, 0, u, 8); const cp = add(new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.42, 8, 1, true), new THREE.MeshLambertMaterial({ color: '#f0b840', side: THREE.DoubleSide })), 0, 2.38, 0, 0, u); const r = []; for (let i = 0; i < 90; i++) r.push(bx(0.012, 0.2, 0.012, gl('#b8d0e8', 0.75), -2.6 + (i * 0.618 * 3 % 5.2), 0, -5.6 + (i * 0.37 % 3.6))); lamp('#ffe0a0', 7, 5, 0, 2.0, -2.6); return { a, b, u, r }; });
const E1 = set(() => { room(9, 12, '#24222c', '#1a181e', -7); bx(3.6, 2.1, 0.08, gl('#fff6e8'), 0, 2.4, -6.6); bx(3.5, 1.0, 0.04, gl('#f4b890'), 0, 1.9, -6.53); bx(3.5, 1.02, 0.04, gl('#6a80b8'), 0, 2.9, -6.53); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = -1.6 + i * 0.8, z = -4.6 + r * 1.25; bx(0.62, 0.85, 0.16, '#3a5a80', x, 0.62, z); if ((i + r) % 2 === 0) sit(who([CO[0], CO[1], CO[2]][(i + r) % 3], x, z - 0.32, Math.PI), -0.36); } lamp('#ffd8b0', 7, 8, 0, 2.6, -4.6); return {}; });
const Y24 = mark('2024', GOLD, { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.3 });
const E2 = set(() => { room(8, 8, '#8a6a50', '#5a4434', -4.6); for (let r = 0; r < 3; r++) { bx(3.6, 0.07, 0.4, '#6a4a34', 0, 1.3 + r * 0.75, -4.3); for (let i = 0; i < 15; i++) bx(0.17, 0.46 + (i * 7 % 4) * 0.04, 0.3, ['#c86a5a', '#5a8aa0', '#e8d8a8', '#7a9a6a', '#d8a060', '#6a5a80'][(i * 5 + r) % 6], -1.6 + i * 0.228, 1.56 + r * 0.75, -4.25); } bx(1.9, 0.08, 1.1, WOOD, 0, 0.8, -2.6); const b = grp(0, 0.9, -2.55); const L = grp(0, 0, 0, 0, b), R = grp(0, 0, 0, 0, b); for (const [q, s] of [[L, -1], [R, 1]]) { bx(0.66, 0.05, 0.92, '#4a6a9a', s * 0.33, -0.02, 0, 0, q); bx(0.62, 0.05, 0.86, '#fcf8ec', s * 0.32, 0.03, 0, 0, q); for (let i = 0; i < 7; i++) bx(0.46, 0.01, 0.025, '#7a7a80', s * 0.32, 0.06, -0.33 + i * 0.105, 0, q); q.rotation.z = s * 0.16; } const pg = grp(0, 0.05, 0, 0, b); bx(0.62, 0.012, 0.86, '#fffdf4', 0.31, 0, 0, 0, pg); lamp('#ffe0b0', 8, 7, 0.4, 2.9, -1.4); return { b, pg }; });
const F1 = set(() => { bx(80, 0.05, 60, '#14162c', 0, 0.03, -20); const st = starsky(130, -13); const p = grp(0, 0, -3.4); bx(0.95, 0.72, 0.6, '#8a6a4c', 0, 0.36, 0, 0, p); cyl(0.05, 0.05, 0.3, '#c8ccd4', 0, 0.86, 0, p); const s = sph(0.3, '#2a2e48', 0, 1.24, 0, p); const ho = []; for (let i = 0; i < 40; i++) { const y = -0.9 + i * 0.045, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; ho.push(sph(0.018, gl('#fff4c8'), Math.cos(a) * r * 0.3, 1.24 + y * 0.3, Math.sin(a) * r * 0.3, p)); } const rays = [0, 1, 2, 3, 4].map(i => { const c = add(new THREE.Mesh(new THREE.ConeGeometry(0.3, 3.4, 12, 1, true), gl('#ffe8a0', 0.13)), 0, 0, 0); return c; }); const a = who(HER, -0.95, -3.7, 0.7), b = who(HIM, 0.95, -3.7, -0.7); lamp('#ffe0a0', 9, 5, 0, 1.5, -2.6); lamp('#8a9aff', 5, 7, 0, 3, -1.5); return { st, p, rays, a, b, ho }; });
const F2 = set(() => { const cs = ['#1c2450', '#34407a', '#6a5a90', '#b8708a', '#e89070', '#ffc080']; cs.forEach((c, i) => { bx(60, i === 0 ? 14 : 1.15, 0.1, gl(c), 0, i === 0 ? 12.8 : 6.4 - i * 1.0, -24 + i * 0.05); }); const sun = add(new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), gl('#fff4c8')), 0, 0, -23.6); bx(80, 0.05, 60, '#3a3450', 0, 0.0, -18); bx(60, 1.3, 1, '#4a3e60', 0, 0.2, -23); const st = []; for (let i = 0; i < 30; i++) st.push(sph(0.05, gl('#ffffff'), -8 + (i * 0.6180339 % 1) * 16, 6.4 + (i * 0.7548776 % 1) * 5, -23)); const a = who(HER, -0.42, -4.4, Math.PI), b = who(HIM, 0.42, -4.4, Math.PI); lamp('#ffc890', 10, 9, 0, 1.6, -7); return { sun, a, b, st }; });
const TT = mark('○○○のすべて', '#f4f0e6', { w: 860, h: 160, size: 104, color: '#14161c', sx: 1.85 });

const VIEWS = [
  (c, d) => { open(A1); air('#d8d4c8', 1.1, 1.0); const u = clamp((c + 0.7) / 0.5); arms(A1.h, -1.5 + Math.sin(c * 11) * 0.3, -1.9 + Math.sin(c * 11 + 1) * 0.3); A1.h.userData.head.rotation.x = 0.1 + Math.sin(c * 14) * 0.05; A1.m.position.z = -3.4 - u * 0.12; arms(A1.m, -0.7, -0.7); A1.m.userData.head.rotation.x = -0.12; A1.p.forEach((p, i) => { const k = (c * 0.38 + 0.25 + i / 12) % 1; p.position.set(0.1 + Math.sin(i * 2.4) * (0.2 + k * 1.3), 0.9 + Math.sin(k * Math.PI) * (0.9 + (i % 3) * 0.4), -4.0 + Math.cos(i * 2.4) * 0.3); p.rotation.set(c * 3 + i, c * 2 + i, i); }); A1.an.forEach((b, i) => { const s = 1 + Math.sin(c * 12 + i) * 0.15; b.position.set(-0.72 + i * 0.26, 2.22 + (i === 1 ? 0.09 : 0), -3.3); b.rotation.z = 0.5 - i * 0.5; b.scale.y = s; }); pan(c, d, [0.6, 1.9, 1.3], [0.1, 1.85, 0.4], [0.05, 1.45, -3.2]); BM.position.set(0.12, 1.98, -3.1); BM.userData.pop((c - 2.4) / 0.25); },
  (c, d) => { open(A2); air('#e4ddd0', 1.05, 0.95); const u = ease(clamp((c - 0.5) / 0.5)); A2.r.scale.setScalar(lerp(3, 1, u) * (1 + Math.sin(c * 5) * 0.06)); A2.r.visible = c > 0.5; A2.h.userData.head.rotation.x = 0.18; arms(A2.h, -0.5, -2.1); pan(c, d, [0.7, 1.9, 1.2], [0.25, 1.9, 0.4], [0.05, 1.62, -3.5]); M1.position.set(0.5, 1.45, -3.3); M1.userData.pop((c - 1.2) / 0.25); },
  (c, d) => { open(B1, -4); air('#d4dce0', 1.1, 1.0); const u = clamp(c / 2.2); B1.m.position.z = lerp(-4.6, -3.1, u); poseWalk(B1.m, c * 7, u < 1 ? 0.8 : 0); arms(B1.m, -1.0); B1.m.userData.head.rotation.x = 0.12; B1.o.forEach((p, i) => { arms(p, 0, i ? 0 : -2.4 + Math.sin(c * 7) * 0.25); }); pan(c, d, [0.6, 1.9, 1.5], [0, 1.9, 1.0], [0, 1.5, -3.6]); NW.position.set(0, 2.18, -3.1); NW.userData.pop((c - 1.6) / 0.25); },
  (c, d) => { open(B2); air('#c8ccd0', 1.0, 0.9); arms(B2.m, -1.25, -0.9); B2.m.userData.head.rotation.x = 0.3 + Math.sin(c * 1.4) * 0.1; B2.m.userData.head.rotation.z = 0.22; pan(c, d, [0.6, 1.9, 1.0], [0.1, 1.8, 0.2], [0, 1.4, -3]); DT.position.set(0.55, 1.98, -3.1); DT.userData.pop((c - 0.8) / 0.25); },
  (c, d) => { open(C1); air('#20263a', 0.95, 0.6); arms(C1.m, -0.9, -0.9); C1.m.userData.head.rotation.x = 0.35 + Math.sin(c * 1.2) * 0.08; pan(c, d, [0.7, 1.7, 1.3], [0.1, 1.6, 0.6], [0.1, 1.35, -3.2]); },
  (c, d) => { open(C2); air('#f0e0c0', 1.1, 1.0); C2.p.forEach((p, i) => { arms(p, -0.9, -1.1 + Math.sin(c * 4 + i * 1.5) * 0.3); p.userData.head.rotation.y = Math.sin(c * 1.3 + i * 1.7) * 0.4; p.position.y = Math.max(0, Math.sin(c * 6 + i)) * 0.02; }); pan(c, d, [0.6, 2.0, 1.4], [0, 1.95, 0.7], [0, 1.45, -3.2]); },
  (c, d) => { open(D1); air('#b8dcf0', 1.1, 1.15); [D1.a, D1.b].forEach((p, i) => { arms(p, -0.7); p.userData.head.rotation.y = (i ? -1 : 1) * (0.15 + Math.max(0, Math.sin(c * 1.4 + i)) * 0.4); }); pan(c, d, [0.5, 1.7, 0.8], [0, 1.7, 0.2], [0, 1.45, -3.8]); NO.forEach((n, i) => { n.position.set(i ? 0.62 : -0.62, 2.02, -3.6); n.userData.pop((c - 0.8 - i * 0.6) / 0.25); }); },
  (c, d) => { open(D2); air('#76869a', 1.0, 0.85); arms(D2.b, -1.5, 0); arms(D2.a, -0.3, -0.3); D2.a.userData.head.rotation.y = 0.35; D2.r.forEach((r, i) => { r.position.y = 4.2 - ((c * 4.6 + i * 0.37) % 4.2); r.visible = !(Math.abs(r.position.x) < 1.0 && r.position.y < 2.4 && r.position.z > -4.8); }); D2.u.rotation.z = Math.sin(c * 1.4) * 0.03; pan(c, d, [0.5, 1.6, 0.6], [0, 1.6, 0.0], [0, 1.6, -4]); },
  (c, d) => { open(E1, -5); air('#1c1a22', 0.85, 0.55); Y24.position.set(0, 2.5, -6.3); Y24.userData.pop((c - 0.7) / 0.3); pan(c, d, [0.6, 2.2, 0.9], [0.1, 2.1, 0.0], [0, 1.9, -6]); },
  (c, d) => { open(E2); air('#6a5040', 1.0, 0.85); const k = (c * 0.55) % 1; E2.pg.rotation.z = 0.16 + ease(clamp(k * 1.4)) * (Math.PI - 0.32); pan(c, d, [0.5, 2.6, 0.5], [0, 2.4, -0.2], [0, 1.35, -3]); },
  (c, d) => { open(F1); air('#12142e', 0.95, 0.65); F1.p.rotation.y = c * 0.5; F1.st.forEach((s, i) => { s.scale.setScalar(0.8 + 0.5 * Math.abs(Math.sin(c * 1.6 + i))); }); F1.rays.forEach((r, i) => { const a = (i - 2) * 0.42 + Math.sin(c * 0.8) * 0.12; r.rotation.set(0, 0, Math.PI - a); r.position.set(Math.sin(a) * 1.85, 1.24 + Math.cos(a) * 1.85, -3.5); }); [F1.a, F1.b].forEach(p => { p.userData.head.rotation.x = -0.35; }); pan(c, d, [0.5, 1.6, 0.9], [0, 1.6, 0.3], [0, 1.5, -3.6]); },
  (c, d) => { open(F2, -5); air('#4a4478', 0.95, 0.7); F2.sun.position.y = -0.4 + ease(clamp(c / 3.2)) * 1.9; F2.st.forEach((s, i) => { s.scale.setScalar(clamp(1.2 - c * 0.25)); }); F2.b.userData.head.rotation.y = -Math.sin(c) * 0.2; pan(c, d, [0.4, 1.7, 0.6], [0, 1.7, 0.1], [0, 1.75, -5]); pin(TT, 0.62, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [1, 2.0];
const LABELS = ['同僚に、怒りが爆発', '月に1度、おさえられない', '相手は、入ったばかりの人', 'やる気がなさそう…？', '彼も、気力をなくしていた', 'あたたかい、小さな会社', '恋人でも、友達でもない', 'でも、助けることはできる', '日本の映画', '原作は、人気作家の小説', 'プラネタリウムを作る会社', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '会社で、同僚のある行動に<br>怒りが爆発してしまう。'],
  [4.6, 9.0, '月に1度、どうしても<br>おさえられない日がある。'],
  [9.2, 13.2, '怒られたのは、<br>転職してきたばかりの同僚。'],
  [13.2, 17.0, 'やる気がなさそうに<br>見えるけど、理由があった。'],
  [17.2, 21.0, '彼もまた、<br>生きる気力をなくしていた。'],
  [21.0, 25.0, '2人を支えるのは、<br>小さな会社の人たち。'],
  [25.2, 29.0, '2人は、恋人でもない。<br>友達でもない。'],
  [29.0, 33.0, 'でも、相手を助けることなら<br>できるかもしれない。'],
  [33.2, 37.4, '2024年に公開された、<br>日本の映画。'],
  [37.4, 41.8, '原作は、「そして、バトンは<br>渡された」の作家の小説。'],
  [42.2, 45.6, '2人の会社が作るのは、<br>プラネタリウムのキット。'],
  [45.6, 49.0, 'タイトルは、「○○○のすべて」。<br>夜が終わるころの言葉。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>夜明けのすべて。'],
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
    id: 'q283', v2: true, answer: '夜明けのすべて',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 28310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '会社で': 'かいしゃで', '同僚のある行動に': 'どうりょうのあるこうどうに', '怒りが爆発': 'いかりがばくはつ', '月に1度': 'つきにいちど', '日がある': 'ひがある', '怒られた': 'おこられた', '転職してきたばかりの同僚': 'てんしょくしてきたばかりのどうりょう', 'やる気': 'やるき', '見えるけど': 'みえるけど', '理由': 'りゆう', '彼もまた': 'かれもまた', '生きる気力': 'いきるきりょく', '2人を支える': 'ふたりをささえる', '小さな会社の人たち': 'ちいさなかいしゃのひとたち', '2人は、恋人': 'ふたりは、こいびと', '友達': 'ともだち', '相手を助ける': 'あいてをたすける', '2024年に公開': 'にせんにじゅうよねんにこうかい', '日本の映画': 'にほんのえいが', '原作': 'げんさく', '渡された」の作家の小説': 'わたされた、のさっかのしょうせつ', '2人の会社が作る': 'ふたりのかいしゃがつくる', '「○○○のすべて」': 'まるまるまるのすべて', '夜が終わるころの言葉': 'よるがおわるころのことば', '夜明け': 'よあけ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n会社で、同僚のある行動に怒りが爆発してしまう。月に1度、どうしてもおさえられない日がある。怒られたのは、転職してきたばかりの同僚。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'UNEXT', '映画好き', '邦画'],
  },
});
applyQuizCards({ answer: '夜明けのすべて', info: 'Netflix・U-NEXT｜映画・119分', answerSize: 120 });
