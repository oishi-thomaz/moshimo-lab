import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #280 DUNE/デューン 砂の惑星（映画・アメリカ・2021年10月15日公開・155分。U-NEXT・Prime Video・Netflix・Hulu で見放題、
//   JustWatch 日本版（定額：Amazon Prime Video・U-NEXT・Hulu・Netflix）と Filmarks の配信欄 filmarks.com/movies/82861/vod（見放題）で2026/12/23確認。
//   Filmarks 3.8・レビュー93,677件 filmarks.com/movies/82861）。3作目 PART3 が2026年12月18日に日本公開（eiga.com/movie/105854）で話題
// 確かめた事実（2026/12/23）：
//   ・eiga.com/movie/92518：人類が地球以外の惑星に移住した西暦1万190年。大領家の公爵が砂漠の惑星を治めることになる。そこは貴重な香料の唯一の生産地。
//     待っていたのは採掘権を持つ家と皇帝が結託した陰謀。第94回アカデミー賞で同年度最多の6部門受賞。2021年製作／155分／アメリカ
//   ・ja.wikipedia.org DUNE/デューン 砂の惑星：主人公は公爵家の後継者。予知夢を見るようになり、未来の戦闘や運命の女性との出会いを感知する
// 構成：1 知らない場所の夢・夢に出てくる少女 → 2 名門の跡つぎ・一家で遠い土地へ → 3 乾いた過酷な土地・そこでしか採れない貴重なもの
//   → 4 家どうしの争い・仕組まれたわな → 5 2021年のアメリカのSF大作・アカデミー賞6部門 → 6 決め手：西暦1万190年の砂の星・アルファベット4文字と ○の惑星
// 誰が死ぬか・その後は言わない。家や人や香料の名前は出さない。映画の衣装・乗り物・巨大な虫・紋章・俳優の顔・有名な場面の構図は使わない
const S = quizStage({ bg: '#2a2634', floor: '#4a4650', fogNear: 30, fogFar: 130 });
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
const HERO = { skin: '#f4d6c0', hair: '#2a1e1a', shirt: '#2c3a4c', pants: '#22262e' };
const DAD = { skin: '#e8c0a0', hair: '#3a302a', shirt: '#33475a', pants: '#22262e' }, MOM = { skin: '#f4d6c0', hair: '#8a5a34', shirt: '#6a4a6a', pants: '#4a3450', long: true, skirt: true };
const GIRL = { skin: '#b88460', hair: '#2a1c16', shirt: '#b89a70', pants: '#8a7050', long: true };
const GOLD = '#e6b450', RED = '#e0242e', SAND = '#d8a060', BLUE = '#3a6aa8', CRIM = '#8a2838';
const GUARD = (c) => ({ skin: '#e0b898', hair: '#2a2422', shirt: c, pants: '#22242a' });
function dune(x, z, w, h, d, c = SAND) { const m = add(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), mat(c)), x, 0, z); m.scale.set(w, h, d); m.receiveShadow = true; return m; }
function cape(p, c) { bx(0.62, 1.05, 0.08, c, 0, 0.92, -0.2, 0, p); bx(0.62, 0.12, 0.36, c, 0, 1.47, -0.02, 0, p); return p; }
function dust(n, c, w = 5) { const a = []; for (let i = 0; i < n; i++) a.push(sph(0.022 + (i % 3) * 0.01, gl(c, 0.85), (i * 0.61 % w) - w / 2, 0, -8 + (i * 0.83 % 4.6))); return a; }
const drift = (a, c, s = 0.5, h = 3.6) => a.forEach((m, i) => { m.position.y = (i * 0.37 + c * s) % h; m.position.x += 0; });

const A1 = set(() => { room(8, 8, '#26283c', '#1c1c28', -4.4); bx(1.5, 0.42, 2.3, '#4a3a34', 0, 0.22, -2.7); bx(1.4, 0.16, 2.1, '#d8dce8', 0, 0.5, -2.7); bx(1.5, 1.0, 0.12, '#4a3a34', 0, 0.6, -3.9); bx(0.8, 0.14, 0.4, '#f4f4f8', 0, 0.64, -3.5); const h = add(makePerson(HERO), 0, 0.68, -1.95); h.rotation.x = -Math.PI / 2; const bl = bx(1.44, 0.34, 1.4, '#3a5078', 0, 0.8, -2.2); const o = [0, 1, 2].map(i => sph([0.06, 0.09, 0.13][i], gl('#ffe0a0', 0.8), 0.1 + i * 0.12, 1.0 + i * 0.13, -3.4)); const b = grp(0.1, 1.9, -3.7); const e = sph(0.66, gl('#f0b468'), 0, 0, 0, b); e.scale.set(1.35, 0.85, 0.2); for (let i = 0; i < 3; i++) { const m = sph(0.4, gl(['#d08a48', '#b87038', '#e09a50'][i]), -0.45 + i * 0.45, -0.38 - (i % 2) * 0.05, 0.16, b); m.scale.set(1.1, 0.4, 0.1); } sph(0.13, gl('#fff6d8'), 0.42, 0.28, 0.17, b).scale.z = 0.2; lamp('#ffc070', 7, 7, 0, 2.3, -2.2); lamp('#8a98ff', 12, 9, -1.2, 3, -0.8); return { h, bl, o, b }; });
const A2 = set(() => { dune(-3, -11, 6, 2.0, 4, '#d89850'); dune(4, -14, 7, 2.6, 4, '#c88840'); bx(80, 0.05, 60, '#e0a45c', 0, 0.03, -16); const g = who(GIRL, 0.1, -4.2, Math.PI); bx(0.6, 0.9, 0.07, '#d8c098', 0, 0.98, -0.21, 0, g); bx(0.5, 0.2, 0.46, '#d8c098', 0, 1.5, 0, 0, g); const s = add(new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), gl('#fff0c8')), 0.9, 3.3, -20); return { w: g, s, d: dust(60, '#fff0c0') }; });
const Q = mark('？', GOLD, { color: '#14161c' });
const B1 = set(() => { room(8, 10, '#3c4652', '#2a3038', -6); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cyl(0.26, 0.32, 5, '#7a8490', s * 1.75, 2.5, -5 + i * 1.6); for (const s of [-1, 1]) bx(0.75, 2.4, 0.05, BLUE, s * 0.95, 3.1, -5.8); bx(2.6, 0.2, 1.7, '#5a6470', 0, 0.1, -4.2); bx(1.1, 2.4, 0.2, '#6a5030', 0, 1.4, -4.8); bx(0.9, 0.14, 0.7, '#8a6a40', 0, 0.75, -4.4); const h = cape(who(HERO, 0, -3.6), '#1e2836'); h.position.y = 0.2; const f = [-1, 1].map(s => who(GUARD('#4a5a6a'), s * 1.05, -2.9, -s * 0.9)); lamp('#cfe0ff', 6, 9, 0, 4, -2); return { h, f }; });
const B2 = set(() => { bx(80, 0.05, 40, '#5a6660', 0, 0.03, -14); bx(80, 4, 1, '#66747e', 0, 0, -24); bx(5.4, 3.2, 3.5, '#8a929c', 0, 2.7, -11); bx(2.2, 2.2, 0.2, gl('#fff2c8'), 0, 1.7, -9.2); const r = bx(2.2, 0.12, 3.6, '#a8b0b8', 0, 0.42, -7.6); r.rotation.x = 0.2; for (const s of [-1, 1]) cyl(0.18, 0.24, 1.6, '#5a626c', s * 2.3, 0.8, -9.4); const p = [cape(who(DAD, -0.65, -4, Math.PI), '#26303c'), cape(who(HERO, 0, -3.6, Math.PI), '#1e2836'), who(MOM, 0.65, -4, Math.PI)]; for (let i = 0; i < 4; i++) bx(0.6, 0.5, 0.5, ['#7a6248', '#5a6470'][i % 2], (i < 2 ? -1 : 1) * 1.45, 0.27 + (i % 2) * 0.5, -5); return { p }; });
const C1 = set(() => { bx(80, 0.05, 60, '#c89058', 0, 0.03, -16); for (let i = 0; i < 26; i++) bx(0.9 + (i % 3) * 0.5, 0.012, 0.035, '#8a5a34', -3 + (i * 1.37 % 6), 0.065, 0 - (i * 0.71 % 9), i * 1.1); for (let i = 0; i < 6; i++) { const r = add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.7 + (i % 3) * 0.5), mat(['#a06a40', '#8a5a38'][i % 2])), [-3, 2.8, -2.2, 3.6, -5, 1.9][i], 0.3, [-7, -8, -11, -12, -13, -15][i], i); r.scale.y = 1.6; } const s = add(new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), gl('#fffbe8')), -1.3, 5.2, -22); const h = who(HERO, 0, -4); bx(0.48, 0.2, 0.44, '#d8c098', 0, 1.52, 0, 0, h); const w = []; for (let i = 0; i < 6; i++) w.push(bx(3, 0.03, 0.03, gl('#fff0d0', 0.4), 0, 0.3 + i * 0.25, -8)); return { h, w, s }; });
const C2 = set(() => { room(8, 8, '#4a3a34', '#30262a', -4.6); cyl(0.55, 0.7, 0.95, '#6a5a50', 0, 0.48, -2.8); const j = cyl(0.42, 0.42, 0.75, new THREE.MeshPhongMaterial({ color: '#dff0f8', transparent: true, opacity: 0.25 }), 0, 1.36, -2.8); const p = cyl(0.38, 0.38, 0.36, gl('#ff9a3a'), 0, 1.18, -2.8); cyl(0.45, 0.45, 0.07, GOLD, 0, 1.77, -2.8); const d = []; for (let i = 0; i < 34; i++) d.push(sph(0.022, gl(i % 2 ? '#ffd080' : '#ff9a3a'), 0, 0, 0)); const m = [-1, 1].map(s => who(s < 0 ? HERO : DAD, s * 0.98, -3.2, -s * 0.9)); lamp('#ff9a40', 9, 6, 0, 1.6, -2.0); return { p, d, m }; });
const ONLY = T('ここだけ', GOLD, '#14161c', 0.9);
const D1 = set(() => { bx(80, 0.05, 60, '#b88450', 0, 0.03, -16); dune(0, -16, 16, 2.6, 4, '#a87440'); const a = [], b = []; for (let i = 0; i < 6; i++) { const x = 0.75 + (i % 2) * 0.5, z = -3.6 - Math.floor(i / 2) * 1.1; const p = who(GUARD(BLUE), -x, z, 1.15), r = who(GUARD(CRIM), x, z, -1.15); for (const w of [p, r]) cyl(0.025, 0.025, 1.9, '#c8ccd4', 0, -0.55, 0.1, w.userData.arms[1], 6); a.push(p); b.push(r); } for (const s of [-1, 1]) { cyl(0.04, 0.04, 3.4, '#5a4a3a', s * 1.5, 1.7, -7); bx(0.9, 1.0, 0.04, s < 0 ? BLUE : CRIM, s * 1.0, 2.8, -7); } return { a, b }; });
const VS = T('VS', GOLD, '#14161c', 0.9);
const D2 = set(() => { room(8, 9, '#241c24', '#181418', -5); const h = cape(who(HERO, 0, -3.0), '#1e2836'); const bars = []; for (let i = 0; i < 7; i++) bars.push(cyl(0.035, 0.035, 3, '#9aa0aa', -0.9 + i * 0.3, 0, -2.2)); const top = bx(2.1, 0.12, 1.7, '#7a808a', 0, 0, -3.0); const e = []; for (let i = 0; i < 5; i++) { const s = who(GUARD('#1c161c'), -1.5 + i * 0.75, -4.5); for (const k of [-1, 1]) bx(0.07, 0.05, 0.03, gl('#ff4a3a'), k * 0.085, 0.27, 0.21, 0, s.userData.head); e.push(s); } const l = lamp('#ff3a30', 6, 8, 0, 3.6, -2); return { h, bars, top, l, e }; });
const EX = mark('わな！', RED, { w: 330, h: 150, size: 92, sx: 0.72 });
const E1 = set(() => { room(9, 12, '#1a1a26', '#14141c', -7); bx(3.6, 2.1, 0.08, gl('#e8f0ff'), 0, 2.4, -6.6); const sky = bx(3.5, 2.0, 0.04, gl('#2a2a58'), 0, 2.4, -6.52); for (let i = 0; i < 26; i++) sph(0.018, gl('#ffffff'), -1.6 + (i * 0.67 % 3.2), 1.5 + (i * 0.43 % 1.8), -6.48); const sh = grp(-0.9, 2.0, -6.44); cone(0.13, 0.5, '#d8dce4', 0, 0, 0, 10, sh).rotation.z = -Math.PI / 2; const fl = cone(0.08, 0.3, gl('#ff9a3a'), -0.38, 0, 0, 8, sh); fl.rotation.z = Math.PI / 2; for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = -1.6 + i * 0.8, z = -4.6 + r * 1.25; bx(0.62, 0.85, 0.16, '#8a2434', x, 0.62, z); if ((i + r) % 2 === 0) { const p = sit(who([MOM, HERO, DAD][(i + r) % 3], x, z - 0.32, Math.PI), -0.36); } } lamp('#a8b8ff', 6, 8, 0, 2.6, -4.6); return { sh, sky }; });
const Y21 = mark('2021', GOLD, { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.3 });
const E2 = set(() => { room(9, 9, '#1c2440', '#141828', -5); for (let i = 0; i < 12; i++) bx(0.3, 5, 0.2, i % 2 ? '#2a3a6a' : '#22305a', -3.3 + i * 0.6, 2.6, -4.6); const m = new THREE.MeshStandardMaterial({ color: '#f0c040', metalness: 0.6, roughness: 0.3, emissive: '#6a4a10' }); const t = []; for (let i = 0; i < 6; i++) { const r = i < 3 ? 0 : 1, x = -0.75 + (i % 3) * 0.75, z = -2.5 - r * 0.8, y = 0.55 + r * 0.7; bx(0.6, y, 0.6, r ? '#d8ccb0' : '#e8dcc0', x, y / 2, z); const c = grp(x, y, z); bx(0.26, 0.1, 0.26, '#22242c', 0, 0.05, 0, 0, c); add(new THREE.Mesh(new THREE.OctahedronGeometry(0.2), m), 0, 0.4, 0, 0, c).scale.y = 1.5; t.push(c); } lamp('#ffe8b0', 9, 9, 0, 3.6, -0.6); return { t }; });
const N6 = T('最多6部門', RED, '#ffffff', 1.1);
const F1 = set(() => { for (let i = 0; i < 160; i++) { const a = i * 2.4, r = 3 + (i * 0.37 % 9); sph(0.02 + (i % 4) * 0.012, gl(i % 5 ? '#ffffff' : '#ffd8a0'), Math.cos(a) * r, 1.6 + Math.sin(a) * r, -16); } const p = grp(0, 1.45, -6); sph(1.45, '#d89a54', 0, 0, 0, p); for (let i = 0; i < 9; i++) { const y = -1.1 + i * 0.28, r = Math.sqrt(1.47 * 1.47 - y * y); const g = ring(r - 0.035, 0.045 + (i % 3) * 0.012, ['#b87838', '#e8b470', '#c88844'][i % 3], 0, y, 0, p); g.rotation.x = Math.PI / 2 + (i % 2 ? 0.05 : -0.04); } p.rotation.z = 0.3; const mo = sph(0.24, '#c8c0b8', 0, 0, 0); return { p, mo }; });
const YR = T('西暦1万190年', GOLD, '#14161c', 0.95);
const F2 = set(() => { bx(80, 0.05, 80, '#c87a3c', 0, 0.0, -20); dune(0, -4.4, 4.2, 0.75, 2.2, '#d88a48'); dune(-5, -12, 7, 2.4, 4, '#c07038'); dune(6, -15, 8, 3.0, 4, '#a85e30'); const pl = add(new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), gl('#f8d0a0')), 1.6, 5.0, -26); const h = cape(who(HERO, 0, -4.2, 0.2), '#4a3a34'); h.position.y = 0.72; return { h, pl, d: dust(50, '#ffd8a0') }; });
const TT = mark('○○○○/○○○○ ○の惑星', '#f4f0e6', { w: 960, h: 150, size: 74, color: '#14161c', sx: 1.95 });

const VIEWS = [
  (c, d) => { open(A1); air('#1c1e30', 1.1, 0.9); A1.bl.scale.y = 1 + Math.sin(c * 2.2) * 0.12; A1.b.position.y = 1.88 + Math.sin(c * 1.5) * 0.06; A1.b.scale.setScalar(1 + Math.sin(c * 2) * 0.03); A1.o.forEach((o, i) => { o.scale.setScalar(1 + Math.sin(c * 3 - i) * 0.15); }); pan(c, d, [0.8, 2.9, 1.5], [0.3, 2.8, 1.0], [0, 1.38, -3]); },
  (c, d) => { open(A2, -5); air('#f0b870', 1.1, 1.2); drift(A2.d, c, 0.25); A2.w.rotation.y = Math.PI + 0.5 + Math.sin(c * 0.9) * 0.45; poseWalk(A2.w, c * 3, 0.5); pan(c, d, [-0.7, 1.7, 0.4], [0.3, 1.7, -0.5], [0.05, 1.35, -4.4]); pin(Q, 0.42, 3.4, 0.62); Q.userData.pop((c - 1.2) / 0.3); },
  (c, d) => { open(B1, -4); air('#3c4652', 1.0, 0.9); B1.h.userData.head.rotation.y = Math.sin(c * 1.3) * 0.25; const u = ease(clamp((c - 0.8) / 0.8)); B1.f.forEach(f => { f.userData.head.rotation.x = 0.5 * u; arms(f, -0.7 * u, -0.7 * u); }); pan(c, d, [0.6, 1.9, 1.6], [0, 1.9, 0.6], [0, 1.6, -4]); },
  (c, d) => { open(B2, -5); air('#a8b8c4', 1.0, 1.0); B2.p.forEach((p, i) => { p.position.z = -3.4 - i % 2 * 0.3 - c * 0.42; poseWalk(p, c * 6 + i, 0.8); }); pan(c, d, [0.7, 1.8, 1.2], [0.1, 2.0, 0.5], [0, 1.6, -6]); },
  (c, d) => { open(C1, -4); air('#f0c890', 1.15, 1.45); arms(C1.h, 0.1, -2.5 + Math.sin(c * 5) * 0.12); C1.h.userData.head.rotation.x = -0.12 + Math.sin(c * 1.5) * 0.1; C1.w.forEach((w, i) => { w.position.x = Math.sin(c * 1.4 + i * 1.3) * 1.2; w.position.y = 0.4 + i * 0.22 + Math.sin(c * 3 + i) * 0.05; }); pan(c, d, [0.7, 1.4, 0.7], [-0.3, 1.5, 0.2], [0, 1.45, -4.6]); },
  (c, d) => { open(C2); air('#2a2022', 0.85, 0.6); C2.d.forEach((m, i) => { const k = (c * 0.35 + i * 0.03) % 1; m.position.set(Math.sin(i * 2.4 + c) * 0.3 * (1 - k * 0.4), 1.05 + k * 0.62, -2.8 + Math.cos(i * 2.4 + c) * 0.3); }); C2.m.forEach(m => { m.userData.head.rotation.x = 0.2; }); pan(c, d, [0.5, 1.9, 1.2], [0, 1.8, 0.5], [0, 1.4, -2.9]); ONLY.position.set(0, 2.05, -2.7); ONLY.userData.pop((c - 1.0) / 0.3); },
  (c, d) => { open(D1, -4); air('#d8a878', 1.0, 1.1); const u = ease(clamp(c / 1.6)) * 0.18; D1.a.forEach((p, i) => { p.position.x = -(0.95 + (i % 2) * 0.5) + u; arms(p, 0, -1.2 - Math.sin(c * 5 + i) * 0.08); }); D1.b.forEach((p, i) => { p.position.x = 0.95 + (i % 2) * 0.5 - u; arms(p, 0, -1.2 + Math.sin(c * 5 + i) * 0.08); }); pan(c, d, [0.5, 1.9, 0.9], [0, 1.9, 0.3], [0, 1.45, -4.2]); VS.position.set(0, 2.15, -3.4); VS.userData.pop((c - 0.9) / 0.25); },
  (c, d) => { open(D2); air('#1a1218', 0.8, 0.5); const u = ease(clamp((c - 0.6) / 0.5)); D2.bars.forEach(b => { b.position.y = lerp(5, 1.5, u); }); D2.top.position.y = lerp(6.5, 3.0, u); D2.l.intensity = 5 + Math.sin(c * 8) * 2.5; D2.h.userData.head.rotation.y = Math.sin(c * 3.5) * 0.5; arms(D2.h, -0.4 * u); pan(c, d, [0.8, 1.9, 1.7], [0.3, 1.8, 1.1], [0, 1.45, -3]); pin(EX, 0.66, 3.4, 0); EX.userData.pop((c - 1.3) / 0.25); },
  (c, d) => { open(E1, -5); air('#14141e', 0.8, 0.5); E1.sh.position.x = -1.3 + c * 0.55; E1.sh.position.y = 1.85 + Math.sin(c * 1.6) * 0.12; Y21.position.set(0, 2.75, -6.3); Y21.userData.pop((c - 0.7) / 0.3); pan(c, d, [0.6, 2.2, 0.9], [0.1, 2.1, 0.0], [0, 1.9, -6]); },
  (c, d) => { open(E2); air('#141a30', 0.9, 0.7); E2.t.forEach((t, i) => { t.rotation.y = c * 1.1 + i; t.visible = c > i * 0.16; }); pan(c, d, [0.5, 2.1, 1.6], [0, 2.0, 1.0], [0, 1.4, -2.8]); N6.position.set(0, 2.12, -2.9); N6.userData.pop((c - 1.1) / 0.25); },
  (c, d) => { open(F1, -6); S.floor.visible = false; air('#070812', 0.9, 1.5); F1.p.rotation.y = c * 0.35; F1.mo.position.set(Math.cos(c * 0.6 + 0.4) * 2.1, 1.9 + Math.sin(c * 0.6) * 0.3, -6 + Math.sin(c * 0.6 + 0.4) * 2); pan(c, d, [0.3, 1.8, 0.2], [0, 1.8, -0.5], [0, 1.5, -6]); pin(YR, 0.62, 3.4); YR.userData.pop((c - 0.5) / 0.3); },
  (c, d) => { open(F2, -4); air('#e89a58', 1.05, 1.2); drift(F2.d, c, 0.3); arms(F2.h, 0.15 + Math.sin(c * 2) * 0.1, -0.2); F2.h.userData.head.rotation.y = Math.sin(c * 1.4) * 0.35; pan(c, d, [0.5, 2.1, 0.9], [0, 2.2, 0.5], [0, 2.2, -4.2]); pin(TT, 0.62, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [1, 1.8];
const LABELS = ['知らない場所の夢を見る', '夢に出てくる、謎の少女', '主人公は、名門の跡つぎ', '一家で、遠い土地へ', '暑くて乾いた、過酷な土地', 'そこでしか採れないもの', '家どうしの、激しい争い', '待っていたのは、わな', 'アメリカのSF大作', 'アカデミー賞、最多6部門', '砂におおわれた星', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '行ったことのない場所を、<br>何度も夢に見る。'],
  [4.6, 9.0, '夢の中には、<br>会ったことのない少女。'],
  [9.2, 13.2, '主人公は、<br>名門の家の跡つぎ。'],
  [13.2, 17.0, 'ある日、一家で<br>遠い土地へ移ることになる。'],
  [17.2, 21.0, 'そこは、暑くて乾いた<br>過酷な土地。'],
  [21.0, 25.0, 'でも、そこでしか採れない<br>貴重なものがある。'],
  [25.2, 29.0, 'それをめぐって、<br>家と家が争う。'],
  [29.0, 33.0, '一家を待っていたのは、<br>仕組まれたわな。'],
  [33.2, 37.4, '2021年に公開された、<br>アメリカのSF大作。'],
  [37.4, 41.8, 'アカデミー賞で、その年<br>最多の6部門を受賞。'],
  [42.2, 45.6, '舞台は西暦1万190年、<br>砂におおわれた星。'],
  [45.6, 49.0, 'タイトルは、アルファベット<br>4文字と「○の惑星」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、デューン<br>砂の惑星。'],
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
    id: 'q280', v2: true, answer: 'DUNE/デューン 砂の惑星',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 28010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '行ったことのない場所': 'いったことのないばしょ', '何度も夢に見る': 'なんどもゆめにみる', '夢の中': 'ゆめのなか', '会ったことのない少女': 'あったことのないしょうじょ', '主人公': 'しゅじんこう', '名門の家の跡つぎ': 'めいもんのいえのあとつぎ', 'ある日': 'あるひ', '一家で': 'いっかで', '遠い土地へ移る': 'とおいとちへうつる', '暑くて乾いた': 'あつくてかわいた', '過酷な土地': 'かこくなとち', '採れない': 'とれない', '貴重': 'きちょう', '家と家が争う': 'いえといえがあらそう', '一家を待っていた': 'いっかをまっていた', '仕組まれた': 'しくまれた', '2021年に公開': 'にせんにじゅういちねんにこうかい', 'SF大作': 'エスエフたいさく', 'アカデミー賞': 'アカデミーしょう', 'その年': 'そのとし', '最多の6部門を受賞': 'さいたのろくぶもんをじゅしょう', '舞台は西暦1万190年': 'ぶたいはせいれきいちまんひゃくきゅうじゅうねん', '砂におおわれた星': 'すなにおおわれたほし', '4文字': 'よんもじ', '「○の惑星」': 'まるのわくせい', '砂の惑星': 'すなのわくせい', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n行ったことのない場所を、何度も夢に見る。夢の中には、会ったことのない少女。主人公は、名門の家の跡つぎ。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'UNEXT', 'PrimeVideo', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'DUNE/デューン<br>砂の惑星', info: 'U-NEXT・Prime Video｜映画・155分', answerSize: 108 });
