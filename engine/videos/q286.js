import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #286 最高の人生の見つけ方（映画・アメリカ・2007年／日本公開2008年5月10日・97分。U-NEXT・Netflix・Prime Video・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/zui-gao-noren-sheng-nojian-tsukefang（定額：Amazon Prime Video・Hulu・Netflix・U-NEXT）と
//   Filmarks の配信欄 filmarks.com/movies/9116/vod（見放題）で2026/12/24確認。Filmarks 4.0・レビュー159,626件 filmarks.com/movies/9116）
// 確かめた事実（2026/12/24）：
//   ・eiga.com/movie/53285：実直な自動車整備工と豪放な実業家は入院した病室で出会い、ともに余命半年を宣告される。棺おけに入るまでにやっておきたいことを書き出したリストを実現させるため、
//     人生最後の旅に出る。監督は「スタンド・バイ・ミー」のロブ・ライナー。2007年製作／97分／アメリカ
//   ・ja.wikipedia.org 最高の人生の見つけ方：整備工は家族思い。大富豪は4回の離婚経験を持つ独身男。整備工は書きかけのリストを丸めて病室の床に捨て、翌朝それを拾った大富豪が全てやろうと促し、費用は全て自分が持つと言う。
//     スカイダイビングをし、ビンテージカーでサーキットを走り、プライベートジェットで世界を回り、ピラミッドの頂上にも行く。2019年に日本でリメイク
// 構成：1 病室でとなりになった2人の男・2人とも余命半年 → 2 家族思いの整備工・4回離婚した大富豪 → 3 紙に書いて捨てたもの・拾って全部やろう
//   → 4 費用は大富豪が全部持つ・スカイダイビングとカーレース → 5 2007年のアメリカ映画でピラミッド・監督 → 6 決め手：死ぬまでにやりたいことリスト・最高の○○の見つけ方
// 2人がどうなるか・リストの最後は言わない。人物名は出さない。俳優の見た目・衣装・有名な場面の構図は使わない
const S = quizStage({ bg: '#cfe0ea', floor: '#b8c4c8', fogNear: 30, fogFar: 120 });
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

const MEC = MAN('#a8d0dc', { skin: '#e2b68e', hair: '#4a4644', pants: '#a8d0dc' }), RICH = MAN('#d4e2b8', { hair: '#8a7a6a', pants: '#d4e2b8' });
const MEC2 = { ...MEC, shirt: '#3a6a9a', pants: '#2c4a70' }, RICH2 = { ...RICH, shirt: '#8a2c3c', pants: '#2a2830' };
function ward(wall = '#cfe0e0') { room(8, 9, wall, '#a8b8b8', -5.2); bx(1.5, 1.6, 0.06, '#f4f8f8', 0, 2.5, -5.08); bx(1.32, 1.42, 0.06, gl('#bfe4fa'), 0, 2.5, -5.04); bx(0.05, 1.42, 0.08, '#f4f8f8', 0, 2.5, -5.0); }
// 足をこちらに向けたベッドで、上体を起こしている人
function bed(o, x, z, c = '#8ab4c8') { const g = grp(x, 0, z); bx(0.98, 0.16, 2.0, '#dce4e8', 0, 0.5, 0, 0, g); bx(0.98, 0.9, 0.08, '#8a9aa4', 0, 0.75, -1.02, 0, g); bx(0.98, 0.5, 0.06, '#8a9aa4', 0, 0.5, 1.02, 0, g); bx(0.8, 0.45, 0.16, '#ffffff', 0, 0.92, -0.86, 0, g); bx(1.0, 0.2, 1.3, c, 0, 0.68, 0.33, 0, g); const p = makePerson(o); p.userData.legs.forEach(l => { l.visible = false; }); add(p, 0, -0.2, -0.55, 0, g); g.userData.p = p; for (const s of [-1, 1]) for (const k of [-0.85, 0.85]) bx(0.07, 0.44, 0.07, '#7a868e', s * 0.42, 0.22, k, 0, g); return g; }
function drip(x, z) { bx(0.04, 2.1, 0.04, '#9aa6ae', x, 1.05, z); bx(0.34, 0.04, 0.04, '#9aa6ae', x, 2.1, z); bx(0.18, 0.28, 0.08, gl('#e8f8ff', 0.85), x - 0.1, 1.92, z); }
const cloud = (x, y, z, s = 1) => { const g = grp(x, y, z); [[-0.5, 0, 0.42], [0, 0.14, 0.58], [0.52, 0, 0.44]].forEach(([a, b, r]) => sph(r, gl('#ffffff'), a, b, 0, g)); g.scale.set(s, s * 0.6, s * 0.6); return g; };

const A1 = set(() => { ward(); const a = bed(MEC, -0.68, -3.7), b = bed(RICH, 0.68, -3.7, '#b4a0c4'); drip(-1.32, -4.5); drip(1.32, -4.5); lamp('#fff8e8', 6, 8, 0, 3.4, -1.4); return { a: a.userData.p, b: b.userData.p }; });
const A2 = set(() => { ward('#8a9cb0'); const a = bed(MEC, -0.98, -4.0), b = bed(RICH, 0.98, -4.0, '#b4a0c4'); const h = grp(0, 1.32, -3.2); bx(0.66, 0.07, 0.4, '#a87850', 0, 0.55, 0, 0, h); bx(0.66, 0.07, 0.4, '#a87850', 0, -0.55, 0, 0, h); for (const s of [-1, 1]) cyl(0.025, 0.025, 1.05, GOLD, s * 0.28, 0, 0, h); const u = cone(0.25, 0.48, gl('#dff4ff', 0.35), 0, 0.27, 0, 20, h); u.rotation.x = Math.PI; cone(0.25, 0.48, gl('#dff4ff', 0.35), 0, -0.27, 0, 20, h); const t = cone(0.17, 0.3, '#f0b050', 0, 0.2, 0, 20, h); t.rotation.x = Math.PI; const l = cone(0.22, 0.3, '#f0b050', 0, -0.36, 0, 20, h); bx(0.025, 0.5, 0.025, '#f0b050', 0, -0.15, 0, 0, h); lamp('#ffe8c0', 9, 6, 0, 2.6, -1.8); return { a: a.userData.p, b: b.userData.p, h, t, l }; });
const HY = T('余命 半年', RED, '#ffffff', 0.72);
const B1 = set(() => { room(8, 9, '#c89a68', '#7a7470', -5.4); for (let i = 0; i < 3; i++) { bx(2.6, 0.06, 0.3, '#6a4a34', 0, 2.1 + i * 0.5, -5.2); for (let k = 0; k < 7; k++) bx(0.2, 0.26, 0.2, ['#d84a4a', '#3a78d0', '#e6b450', '#4a9a7a'][(k + i) % 4], -1.1 + k * 0.37, 2.26 + i * 0.5, -5.2); } const c = car('#4aa0b8', 0.35, -4.0, -0.45); const p = who(MEC2, -0.66, -3.1, 0.35); const w = grp(0, -0.72, 0.05, 0, p.userData.arms[0]); bx(0.07, 0.4, 0.05, '#c0c8d0', 0, -0.05, 0, 0, w); bx(0.18, 0.1, 0.05, '#c0c8d0', 0, -0.27, 0, 0, w); lamp('#ffe8c0', 8, 8, 0, 3.4, -1.4); return { c, p }; });
const B2 = set(() => { room(8, 9, '#5a2c3c', '#3a2430', -5); for (const s of [-1, 1]) { cyl(0.2, 0.24, 3.4, '#f0e4cc', s * 1.35, 1.7, -4.4); bx(0.6, 0.16, 0.6, GOLD, s * 1.35, 3.4, -4.4); } const p = who(RICH2, 0, -3.6); const b = []; [[-0.85, 4], [0.85, 5], [-1.2, 2], [1.2, 3]].forEach(([x, n], k) => { for (let i = 0; i < n; i++) b.push(bx(0.4, 0.14, 0.22, gl(i % 2 ? '#ffd860' : '#f0bc40'), x, 0.92 + i * 0.15, -3.0 - (k > 1 ? 0.4 : 0), 0.15 * (i % 2))); }); bx(2.9, 0.84, 0.8, '#6a4030', 0, 0.42, -3.0); const r = [0, 1, 2, 3].map(() => { const g = grp(0, 0, 0); ring(0.13, 0.03, gl('#ffe070'), 0, 0, 0, g); sph(0.05, gl('#e0f8ff'), 0, 0.17, 0, g); return g; }); lamp('#ffd890', 11, 7, 0, 3, -1.6); return { p, r }; });
const C1 = set(() => { ward('#b8d0d8'); const a = bed(MEC, 0, -3.8); const pd = paper(0, 1.12, -3.15, 0.5, 0.36, 4); pd.rotation.x = -0.9; const b = []; const m = sph(0.13, '#f8f4e8', 0, 0, 0); for (let i = 0; i < 8; i++) { const x = bx(0.12, 0.12, 0.12, i % 2 ? '#f8f4e8' : '#e4dcc8', Math.sin(i * 2.4) * 0.07, Math.cos(i * 1.7) * 0.07, Math.sin(i) * 0.07, i, m); x.rotation.x = i; } drip(-1.0, -4.5); lamp('#fff4d8', 7, 7, 0, 3, -1.6); return { a: a.userData.p, pd, m }; });
const C2 = set(() => { ward('#e0c890'); const p = who(RICH, 0, -3.4); const pp = paper(0, 2.12, -3.2, 0.72, 0.5, 5); const r = []; for (let i = 0; i < 12; i++) { const g = grp(0, 2.12, -3.5); bx(0.05, 0.34, 0.02, gl('#fff0a0', 0.9), 0, 0.72, 0, 0, g); g.rotation.z = i * Math.PI / 6; r.push(g); } lamp('#ffe8a0', 9, 7, 0, 3, -1.6); return { p, pp, r }; });
const D1 = set(() => { bx(80, 0.05, 40, '#7a828c', 0, 0.02, -12); for (let i = 0; i < 6; i++) bx(0.24, 0.02, 1.4, '#ffffff', 0, 0.06, -1 - i * 3); cloud(-2.4, 4.8, -13, 1.6); cloud(2.6, 5.8, -14, 1.9); const j = grp(0.1, 0, -6.6, 0.35); const f = cyl(0.62, 0.62, 3.8, '#f8fafc', 0, 1.5, 0, j, 24); f.rotation.x = Math.PI / 2; const n = cone(0.62, 1.0, '#f8fafc', 0, 1.5, 2.4, 24, j); n.rotation.x = Math.PI / 2; bx(5.2, 0.1, 0.9, '#d0d8e0', 0, 1.25, -0.2, 0, j); bx(0.1, 1.2, 0.8, RED, 0, 2.5, -1.6, 0, j); bx(1.9, 0.08, 0.5, RED, 0, 2.95, -1.7, 0, j); bx(0.7, 0.2, 0.3, '#1c2838', 0, 1.8, 2.05, 0, j); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) bx(0.04, 0.22, 0.2, '#1c2838', s * 0.61, 1.65, 1.1 - i * 0.5, 0, j); const e = cyl(0.24, 0.24, 0.8, '#8a96a4', s * 0.86, 1.8, -1.1, j); e.rotation.x = Math.PI / 2; bx(0.1, 0.9, 0.1, '#5a6470', s * 0.4, 0.5, -0.2, 0, j); } const p = [who(MEC2, -0.62, -3.2, 0.1), who(RICH2, 0.62, -3.2, -0.1)]; p.forEach((q, i) => { const b = grp(0, -0.86, 0, 0, q.userData.arms[i ? 1 : 0]); bx(0.16, 0.4, 0.5, ['#a8703c', '#3a3a44'][i], 0, 0, 0, 0, b); }); return { p, j }; });
const D2 = set(() => { const c = []; for (let i = 0; i < 12; i++) c.push(cloud(-3 + (i * 0.6180339 % 1) * 6, 0, -7 - (i % 4) * 1.6, 0.8 + (i % 3) * 0.35)); const p = [who(MEC2, -0.62, -4.3), who(RICH2, 0.82, -4.3)]; p.forEach((q, i) => { bx(0.44, 0.13, 0.06, '#e6b450', 0, 0.28, 0.2, 0, q.userData.head); bx(0.38, 0.09, 0.02, gl('#a0e0ff', 0.9), 0, 0.28, 0.24, 0, q.userData.head); bx(0.44, 0.5, 0.2, [RED, '#3a78d0'][i], 0, 1.2, -0.24, 0, q); for (const s of [-1, 1]) bx(0.07, 0.6, 0.03, INK, s * 0.15, 1.18, 0.155, 0, q); }); const w = []; for (let i = 0; i < 26; i++) w.push(bx(0.015, 0.7, 0.015, gl('#ffffff', 0.6), -2 + (i * 0.6180339 % 1) * 4, 0, -5 + (i * 0.7548776 % 1) * 2.4)); return { c, p, w }; });
const E1 = set(() => { bx(80, 0.05, 40, '#e0b870', 0, 0.02, -12); const py = (x, z, r, h) => { for (let i = 0; i < 9; i++) { const k = 1 - i / 9; bx(r * k, h / 9, r * k, i % 2 ? '#d8a860' : '#cc9850', x, h / 18 + i * h / 9, z, 0); } }; py(-0.3, -11, 6.0, 5.6); py(3.2, -15, 5.0, 4.6); py(-4.4, -16, 5.4, 5); add(new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 18), gl('#fff0b0')), 2.4, 7.4, -18); const p = [who(MEC2, -0.62, -3.5, 0.2), who(RICH2, 0.62, -3.5, -0.2)]; return { p }; });
const Y = mark('2007', RED, { w: 420, h: 170, size: 120, color: '#ffffff', sx: 1.0 });
const E2 = set(() => { room(8, 10, '#3a2430', '#2a1a24', -6); bx(3.0, 1.7, 0.06, '#1a1218', 0, 2.05, -5.88); const s = bx(2.7, 1.42, 0.06, gl('#fff4d8'), 0, 2.05, -5.82); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) bx(0.24, 3.6, 0.2, i % 2 ? '#a02838' : '#8a2030', k * (1.72 + i * 0.24), 1.9, -5.7 + (i % 2) * 0.08); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { bx(0.56, 0.66, 0.16, '#b03040', -1.05 + i * 0.7 + r * 0.05, 0.6, -4.1 + r * 0.95); const h = sph(0.17, ['#2a2220', '#6a4a30', '#c8a060'][(i + r) % 3], -1.05 + i * 0.7 + r * 0.05, 1.08, -4.18 + r * 0.95); h.scale.y = 1.15; } const b = cone(1.1, 3.6, gl('#fff4d0', 0.1), 0, 2.4, -4.0, 24); b.rotation.x = Math.PI / 2; const sh = [0, 1, 2, 3].map(i => { const m = grp(-0.7 + i * 0.46, 1.62, -5.76); bx(0.16, 0.34, 0.02, '#3a3038', 0, 0, 0, 0, m); bx(0.13, 0.13, 0.02, '#3a3038', 0, 0.26, 0, 0, m); return m; }); bx(2.7, 0.12, 0.02, '#5a4a48', 0, 1.42, -5.77); lamp('#fff0c8', 9, 8, 0, 2.2, -4.6); return { s, sh }; });
const F1 = set(() => { room(8, 9, '#4a8a9a', '#3a5a68', -5); const pp = grp(0, 1.73, -3.9); pp.scale.setScalar(0.88); bx(1.72, 1.7, 0.05, '#f8f4e8', 0, 0, 0, 0, pp); bx(0.3, 0.12, 0.1, '#8a96a4', 0, 0.85, 0.03, 0, pp); const k = []; for (let i = 0; i < 4; i++) { const y = 0.52 - i * 0.38; bx(0.24, 0.24, 0.02, '#2c3040', -0.6, y, 0.04, 0, pp); bx(0.19, 0.19, 0.02, '#ffffff', -0.6, y, 0.055, 0, pp); bx(0.86, 0.06, 0.02, '#7a8494', 0.12, y + 0.04, 0.04, 0, pp); bx(0.6, 0.04, 0.02, '#b4bcc8', -0.01, y - 0.07, 0.04, 0, pp); const c = grp(-0.58, y, 0.09, 0, pp); const a = bx(0.07, 0.18, 0.02, gl(RED), -0.05, -0.02, 0, 0, c), b = bx(0.07, 0.34, 0.02, gl(RED), 0.07, 0.05, 0, 0, c); a.rotation.z = 0.7; b.rotation.z = -0.6; k.push(c); } lamp('#fff4d8', 8, 7, 0, 3, -1.4); return { pp, k }; });
const F2 = set(() => { bx(80, 0.05, 60, '#c87a5a', 0, -1.6, -20); for (let i = 0; i < 7; i++) cone(2.2, 2.6 + (i % 3) * 1.1, ['#a05a60', '#8a4c60', '#b86a5c'][i % 3], -7 + i * 2.3, -0.2, -13 - (i % 2) * 2, 4); add(new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), gl('#fff0a8')), 0, 2.4, -20); cyl(1.7, 2.4, 1.0, '#7a4a48', 0, -0.72, -3.6, G, 8); const p = [who(MEC2, -0.45, -3.5, 0.15), who(RICH2, 0.45, -3.5, -0.15)]; p.forEach(q => { q.position.y = -0.24; }); lamp('#ffd8a0', 9, 8, 0, 3, -1.2); return { p }; });
const TT = mark('最高の○○の見つけ方', PAPER, { w: 960, h: 150, size: 88, color: INK, sx: 1.95 });

const VIEWS = [
  (c, d) => { open(A1); air('#cfe0ea', 1.5, 1.15); const s = Math.sin(c * 1.6); nod(A1.a, 0, 0.35 + s * 0.3); nod(A1.b, 0, -0.35 + Math.sin(c * 1.6 + 1.2) * 0.3); arms(A1.a, -0.7, -0.7 - Math.max(0, s) * 0.7); arms(A1.b, -0.9 + Math.sin(c * 2.4) * 0.25, -0.7); P0(c, d, 0, 1.3, -3.4); },
  (c, d) => { open(A2); air('#8a9cb0', 1.0, 0.8); nod(A2.a, 0.3, 0.2); nod(A2.b, 0.3, -0.2); arms(A2.a, -0.6, -0.6); arms(A2.b, -0.6, -0.6); const k = clamp(c / d); A2.t.scale.setScalar(1 - k * 0.45); A2.t.position.y = 0.2 - k * 0.07; A2.l.scale.set(0.7 + k * 0.3, 0.55 + k * 0.45, 0.7 + k * 0.3); A2.l.position.y = -0.43 + k * 0.07; A2.h.rotation.y = c * 0.5; P0(c, d, 0, 1.4); HY.position.set(0, 2.09, -3.1); HY.userData.pop((c - 1.2) / 0.25); },
  (c, d) => { open(B1); air('#d8b080', 1.05, 0.95); B1.p.userData.arms[0].rotation.x = -1.35 + Math.sin(c * 5) * 0.3; B1.p.userData.arms[1].rotation.x = -0.9; nod(B1.p, 0.1, Math.sin(c * 1.4) * 0.3); B1.c.position.y = 0.42 + Math.sin(c * 0.8) * 0.03; P0(c, d, 0, 1.4); },
  (c, d) => { open(B2); air('#5a2c3c', 1.0, 0.85); arms(B2.p, -0.3, -0.3); B2.p.userData.arms[0].rotation.z = -0.9; B2.p.userData.arms[1].rotation.z = 0.9; nod(B2.p, -0.05, Math.sin(c * 1.5) * 0.3); B2.r.forEach((r, i) => { r.position.set([-0.95, -0.55, 0.55, 0.95][i], [1.85, 2.18, 2.18, 1.85][i] + Math.sin(c * 2 + i) * 0.04, -3.3); r.rotation.y = c * 1.6 + i; r.visible = c > 0.3 + i * 0.3; r.scale.setScalar(1.2); }); P0(c, d); },
  (c, d) => { open(C1); air('#c0d4dc', 1.05, 0.95); const w = c < 2.0; C1.pd.visible = w; C1.pd.userData.l.forEach((l, i) => { l.visible = c > 0.2 + i * 0.35; }); arms(C1.a, w ? -1.15 + Math.sin(c * 14) * 0.07 : lerp(-1.6, -0.5, clamp((c - 2.3) / 0.4)), w ? -0.95 : -0.6); nod(C1.a, w ? 0.25 : 0.1, w ? 0 : 0.25); C1.m.visible = !w; const u = clamp((c - 2.3) / 0.9); C1.m.position.set(lerp(-0.25, -0.86, u), w ? 0 : 1.55 + Math.sin(u * Math.PI) * 0.45 - u * 1.4, lerp(-3.3, -2.7, u)); C1.m.rotation.set(c * 4 * (1 - u), c * 3 * (1 - u), 0); P0(c, d, 0, 1.35, -3.4); },
  (c, d) => { open(C2); air('#e8d4a0', 1.05, 0.95); arms(C2.p, -2.75, -2.75); nod(C2.p, -0.15, Math.sin(c * 2) * 0.2); C2.r.forEach((r, i) => { r.rotation.z = i * Math.PI / 6 + c * 0.5; r.scale.setScalar(0.9 + Math.sin(c * 4 + i) * 0.08); }); C2.pp.rotation.z = Math.sin(c * 2.4) * 0.06; P0(c, d, 0, 1.55); },
  (c, d) => { open(D1, -5); air('#a8d8f4', 1.15, 1.2); D1.p.forEach((p, i) => { poseWalk(p, c * 6 + i, 0.5); p.userData.arms[i ? 0 : 1].rotation.x = -2.5 + Math.sin(c * 5 + i) * 0.2; p.userData.arms[i ? 1 : 0].rotation.x = 0; nod(p, -0.05, Math.sin(c * 1.5 + i) * 0.25); }); P0(c, d, 0, 1.55); },
  (c, d) => { open(D2); S.floor.visible = false; air('#5ab0ec', 1.2, 1.15); D2.c.forEach((k, i) => { k.position.y = ((c * 2.6 + i * 1.13) % 9) - 3.2; }); D2.w.forEach((k, i) => { k.position.y = ((c * 7 + i * 0.47) % 5) - 1; }); D2.p.forEach((p, i) => { p.position.y = 0.05 + (i ? 0.16 : 0) + Math.sin(c * 2.2 + i * 1.7) * 0.1; p.rotation.x = 0.5; p.rotation.z = Math.sin(c * 1.7 + i) * 0.08 + (i ? 0.1 : -0.1); p.userData.arms[0].rotation.z = -2.1 + Math.sin(c * 9 + i) * 0.12; p.userData.arms[1].rotation.z = 2.1 - Math.sin(c * 9 + i) * 0.12; p.userData.legs.forEach((l, k) => { l.rotation.x = 0.5; l.rotation.z = (k ? 1 : -1) * 0.35; }); nod(p, -0.4, 0); }); P0(c, d, 0, 1.4); },
  (c, d) => { open(E1, -6); air('#f8d898', 1.1, 1.15); E1.p.forEach((p, i) => { p.userData.arms[i ? 1 : 0].rotation.x = -2.6 + Math.sin(c * 5 + i) * 0.2; nod(p, -0.08, Math.sin(c * 1.6 + i) * 0.3); }); P0(c, d, 0, 1.5); Y.position.set(0, 2.24, -3.3); Y.userData.pop((c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#3a2430', 0.95, 0.65); E2.sh.forEach((m, i) => { m.position.x = -1.0 + ((i * 0.42 + c * 0.22) % 2.0); m.position.y = 1.65 + Math.abs(Math.sin(c * 6 + i)) * 0.04; }); pan(c, d, [0.4, 2.1, 0.6], [0, 2.0, 0.1], [0, 1.5, -5]); },
  (c, d) => { open(F1); air('#4a8a9a', 1.0, 0.9); F1.k.forEach((k, i) => { const u = clamp((c - 0.7 - i * 0.6) / 0.2); k.visible = u > 0; k.scale.setScalar(1.6 - u * 0.6); }); F1.pp.rotation.y = Math.sin(c * 1.1) * 0.12; P0(c, d, 0, 1.45); },
  (c, d) => { open(F2, -6); S.floor.visible = false; air('#f4a070', 1.05, 1.0); F2.p.forEach((p, i) => { p.userData.arms[i ? 1 : 0].rotation.x = -2.7 + Math.sin(c * 4 + i) * 0.18; p.userData.arms[i ? 0 : 1].rotation.z = i ? -0.7 : 0.7; nod(p, -0.1, i ? -0.2 : 0.2); }); P0(c, d, 0, 1.4); pin(TT, 0.72, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['病院で出会った、2人の男', 'のこされた時間は、半年', '1人は、車の整備工', 'もう1人は、大富豪', '書いて、丸めて、捨てた紙', '拾ったのは、となりの男', 'ジェット機で、旅に出る', '空から、飛びおりる', '2007年のアメリカ映画', 'あの名作と、同じ監督', 'やりたいことを、全部やる', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '病院で、となりの<br>ベッドになった2人の男。'],
  [4.6, 9.0, '2人とも、<br>余命は半年と告げられる。'],
  [9.2, 13.2, '1人は、まじめで<br>家族思いの、車の整備工。'],
  [13.2, 17.0, 'もう1人は、4回離婚した<br>ひとり身の大富豪。'],
  [17.2, 21.0, 'ある日、整備工が紙に<br>何かを書いて、捨ててしまう。'],
  [21.0, 25.0, '拾った大富豪は言う。<br>これ、全部やろう。'],
  [25.2, 29.0, 'お金は、大富豪が全部出す。<br>2人は、旅に出た。'],
  [29.0, 33.0, 'スカイダイビングに、<br>サーキットでの車の競走。'],
  [33.2, 37.4, '2007年のアメリカ映画。<br>ピラミッドにも、のぼる。'],
  [37.4, 41.8, '監督は「スタンド・<br>バイ・ミー」と同じ人。'],
  [42.2, 45.6, '紙に書いてあったのは、<br>死ぬまでにやりたいこと。'],
  [45.6, 49.0, 'タイトルは「最高の○○の<br>見つけ方」。漢字2文字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>最高の人生の見つけ方。'],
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
    id: 'q286', v2: true, answer: '最高の人生の見つけ方',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 28610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [13.2, 'whoosh'], [14.2, 'bubble'], [17.0, 'whoosh'], [21.0, 'whoosh'], [22.2, 'bubble'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [38.4, 'bubble'], [42.0, 'whoosh'], [43.0, 'bubble'], [43.6, 'bubble'], [44.2, 'bubble'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '病院で': 'びょういんで', '2人の男': 'ふたりのおとこ', '2人とも': 'ふたりとも', '余命は半年と告げられる': 'よめいははんとしとつげられる', 'もう1人は': 'もうひとりは', '1人は、まじめ': 'ひとりは、まじめ', '家族思い': 'かぞくおもい', '車の整備工': 'くるまのせいびこう', '4回離婚した': 'よんかいりこんした', 'ひとり身': 'ひとりみ', '大富豪': 'だいふごう', 'ある日、整備工が紙に': 'あるひ、せいびこうがかみに', '何かを書いて、捨てて': 'なにかをかいて、すてて', '拾った': 'ひろった', '言う': 'いう', '全部やろう': 'ぜんぶやろう', 'お金は': 'おかねは', '全部出す': 'ぜんぶだす', '2人は、旅に出た': 'ふたりは、たびにでた', '車の競走': 'くるまのきょうそう', '2007年のアメリカ映画': 'にせんななねんのアメリカえいが', '監督': 'かんとく', '同じ人': 'おなじひと', '紙に書いてあった': 'かみにかいてあった', '死ぬまで': 'しぬまで', '「最高の○○の見つけ方」': 'さいこうの、まるまるの、みつけかた', '漢字2文字': 'かんじにもじ', '最高の人生の見つけ方': 'さいこうのじんせいのみつけかた', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n病院で、となりのベッドになった2人の男。2人とも、余命は半年と告げられる。1人は車の整備工、もう1人は大富豪。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', 'Netflix', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: '最高の人生の<br>見つけ方', info: 'U-NEXT・Netflix｜映画・97分', answerSize: 112 });
