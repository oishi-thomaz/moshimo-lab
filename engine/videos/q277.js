import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #277 地獄に堕ちるわよ（ドラマ・日本・2026年4月27日 Netflix 世界独占配信・全9話。Netflix で見放題、
//   JustWatch 日本版（定額：Netflix）と Filmarks の配信欄 filmarks.com/dramas/16915/22774/vod（Netflix 見放題）で2026/12/22確認。
//   Filmarks 3.8・レビュー34,931件 filmarks.com/dramas/16915/22774）
// 確かめた事実（2026/12/22）：
//   ・Filmarks の作品ページの各話あらすじ：強烈な言葉で一世を風靡した占い師。作家が、テレビや出版界を席巻する一方であやしいうわさが絶えない彼女の素顔を取材する（1話）。
//     他人から利用されまいと決意し、独立して3坪の店を足がかりに事業を始め、東京一華やかな街にクラブを開店（2話）。裏社会の影が忍び寄る（3話）
//   ・Wikipedia 地獄に堕ちるわよ：配信日・全9話・戦後の貧困から始まる半生・タイトルは番組での決めぜりふ・冒頭に 事実に基づいた虚構 のテロップ・配信週の Netflix 国内ランキング1位
// 構成：1 テレビに出れば誰もが息をのむ・あやしいうわさも絶えない → 2 作家が素顔を取材・始まりは戦後のどん底の暮らし → 3 小さな店から・日本一華やかな街に店を出す
//   → 4 もう誰にも利用されないと決める・裏社会の影 → 5 2026年配信の日本のドラマ・事実をもとにしたフィクション → 6 決め手：主人公は占い師・決めぜりふがタイトル
// 実在の人物がモデルなので、名前・評価・実際にあったかどうかの断定は書かない（作品の中の話として、公式のあらすじの範囲だけ）。結末は言わない。
// 俳優と本人の顔や衣装の再現・番組セット・ロゴは使わない
const S = quizStage({ bg: '#241c2c', floor: '#4a4048', fogNear: 26, fogFar: 100 });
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
const QUEEN = { skin: '#f4d6c0', hair: '#2a1c1a', shirt: '#7a2a8a', pants: '#7a2a8a', skirt: true };
const YOUNG = { skin: '#f6d8c4', hair: '#1d1a19', shirt: '#b8a890', pants: '#6a6058', long: true, skirt: true };
const MAMA = { skin: '#f6d8c4', hair: '#1d1a19', shirt: '#c82a4a', pants: '#c82a4a', skirt: true };
const AUTHOR = { skin: '#f0cdb4', hair: '#4a3426', shirt: '#e8e0d0', pants: '#4a5a6a', long: true };
const SUIT = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#1d1a19', '#3a3230', '#2a2018'][i % 3], shirt: ['#2a2e3a', '#4a3a34', '#34404a'][i % 3], pants: '#24262e', tie: true });
const GOLD = '#e6b450', RED = '#e0242e';
const shade = (p) => { p.traverse(o => { if (o.isMesh) o.material = gl('#0a080e'); }); return p; };
function chair(x, z, c) { bx(0.9, 0.5, 0.75, c, x, 0.28, z); bx(0.9, 1.3, 0.18, c, x, 0.8, z - 0.4); }
const A1 = set(() => { room(10, 9, '#4a2458', '#2c1c34', -5); for (let i = 0; i < 9; i++) bx(0.16, 4.4, 0.1, gl(i % 2 ? '#ffce5a' : '#d85aa8'), -3.2 + i * 0.8, 2.3, -4.8); bx(3.4, 0.3, 2.2, '#d8a840', 0, 0.15, -3.2); chair(0, -3.3, '#8a1c30'); const q = sit(who(QUEEN, 0, -3.15), 0.0); bx(0.3, 0.14, 0.06, GOLD, 0, 1.44, 0.16, 0, q); q.position.y = 0;
  const cams = [-0.85, 0.85].map((x, i) => { const g = grp(x, 0.12, -1.75, i ? -0.5 : 0.5); cyl(0.05, 0.3, 1.0, '#22242a', 0, 0.5, 0, g); bx(0.34, 0.34, 0.7, '#30333c', 0, 1.15, 0, 0, g); const l = cyl(0.12, 0.14, 0.2, '#0c0c10', 0, 1.15, -0.42, g); l.rotation.x = Math.PI / 2; const t = sph(0.045, gl('#ff2a2a'), 0, 1.36, 0.3, g); return t; }); lamp('#ffd8f0', 9, 9, 0, 4.2, -1.4); return { q, cams }; });
const A2 = set(() => { room(9, 9, '#3a3440', '#26222c', -5); const p = []; for (let i = 0; i < 5; i++) p.push(who({ skin: ['#f0c8a8', '#f4d0b8', '#e8c0a0'][i % 3], hair: ['#1d1a19', '#4a3426', '#6a4a33'][i % 3], shirt: ['#5a7a9a', '#c87a5a', '#6a8a6a', '#a86a8a', '#c8a850'][i], pants: '#3a3e48', long: i % 2 === 0 }, -1.24 + i * 0.62, -3 - (i % 2) * 0.55, i < 2 ? 0.7 : i > 2 ? -0.7 : 0)); const m = []; for (let i = 0; i < 4; i++) m.push(bx(0.62, 0.84, 0.03, ['#f4ecd8', '#ffe07a', '#f8c8d0', '#d8ecf4'][i], -1.35 + i * 0.9, 3, -4.7)); return { p, m }; });
const WH = [mark('あやしい', '#3a3044', { w: 380, h: 130, size: 70, sx: 0.85 }), mark('本当？', '#3a3044', { w: 300, h: 130, size: 70, sx: 0.7 })];
const B1 = set(() => { room(9, 9, '#8a7058', '#4a3830', -4.8); bx(1.6, 0.08, 0.9, '#5a3c28', 0, 0.72, -2.8); for (const s of [-1, 1]) bx(0.08, 0.7, 0.8, '#5a3c28', s * 0.7, 0.36, -2.8); chair(0.95, -3.5, '#6a2a4a'); chair(-0.95, -3.5, '#5a5a4a'); const q = sit(who(QUEEN, 0.95, -3.3, -0.6), -0.22); const a = sit(who(AUTHOR, -0.95, -3.3, 0.7), -0.22); const nb = bx(0.32, 0.03, 0.42, '#f8f4e8', -0.45, 0.79, -2.75, 0.5); const pen = cyl(0.018, 0.018, 0.3, '#22242c', -0.45, 0.92, -2.8); bx(0.24, 0.1, 0.14, '#22242a', 0.15, 0.81, -2.7, 0.2); const led = sph(0.02, gl('#ff2a2a'), 0.2, 0.87, -2.66); cyl(0.05, 0.12, 0.3, '#c8a040', 0, 0.9, -3.05); cyl(0.1, 0.26, 0.26, gl('#ffe8b0'), 0, 1.15, -3.05); lamp('#ffd090', 5, 6, 0, 1.6, -2.6); return { q, a, nb, pen, led }; });
const B2 = set(() => { bx(80, 0.05, 40, '#6a5f52', 0, 0.03, -14); for (let i = 0; i < 9; i++) { const x = -5.6 + (i % 5) * 2.8, z = -6 - Math.floor(i / 5) * 4, h = 1.4 + (i * 3 % 4) * 0.25; bx(2.1, h, 1.8, ['#6a5844', '#5c5046', '#74624c'][i % 3], x, h / 2, z); const r = bx(2.4, 0.09, 2.1, '#4a4a4e', x, h + 0.1, z); r.rotation.z = 0.12 * (i % 2 ? 1 : -1); bx(0.6, 0.9, 0.05, '#3a2e24', x, 0.45, z + 0.92); } for (let i = 0; i < 22; i++) bx(0.3, 0.16, 0.36, ['#7a6a58', '#585048'][i % 2], ((i * 1.9) % 7) - 3.5, 0.1, -2.4 - (i * 0.7 % 3), i); const y = who(YOUNG, 0, -3.2); y.scale.setScalar(0.88); const pot = grp(0, 0, 0); cyl(0.2, 0.15, 0.16, '#8a8a90', 0, 0, 0, pot); return { y, pot }; });
const C1 = set(() => { room(5.2, 7, '#7a5a48', '#4a3028', -4.4); bx(2.9, 1.0, 0.5, '#5a3420', 0, 0.5, -2.6); bx(3.1, 0.07, 0.66, '#8a5a34', 0, 1.02, -2.6); for (let r = 0; r < 2; r++) { bx(2.6, 0.05, 0.26, '#5a3420', 0, 1.75 + r * 0.55, -4.2); for (let i = 0; i < 9; i++) cyl(0.055, 0.07, 0.34, ['#5a8a5a', '#a8682a', '#c8d8d8', '#8a2a2a'][(i + r) % 4], -1.1 + i * 0.27, 1.95 + r * 0.55, -4.2); } for (let i = 0; i < 3; i++) { cyl(0.2, 0.2, 0.08, '#a83a3a', -0.95 + i * 0.95, 0.68, -1.7); cyl(0.04, 0.12, 0.66, '#3a3a40', -0.95 + i * 0.95, 0.33, -1.7); } const m = who({ ...YOUNG, shirt: '#e8d8c0' }, 0, -3.3); const cu = cyl(0.09, 0.07, 0.13, '#ffffff', 0, 1.13, -2.5); lamp('#ffc880', 7, 6, 0, 2.7, -2.2); cyl(0.3, 0.36, 0.2, gl('#ffe0a0'), 0, 2.72, -2.9); return { m, cu }; });
const C2 = set(() => { bx(80, 0.05, 40, '#1c1a24', 0, 0.03, -14); bx(3, 0.05, 40, '#2c2a36', 0, 0.06, -14); const n = []; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = -5.5 - Math.floor(i / 2) * 3.4, h = 4.6 + (i * 5 % 4); bx(2.8, h, 2.9, ['#3a2a3a', '#2a3040', '#40302a'][i % 3], s * 3.2, h / 2, z); for (let k = 0; k < 3; k++) n.push(bx(0.5, 0.75, 0.16, gl(['#ff5a7a', '#ffd25a', '#6ad8ff', '#ff9a3a', '#c87aff'][(i + k) % 5]), s * 1.62, 1.6 + k * 0.95, z + 0.9)); for (let k = 0; k < 6; k++) bx(0.03, 0.4, 0.4, gl('#ffe0a0'), s * 1.79, 1.2 + (k % 3) * 1.1, z - 0.9 + Math.floor(k / 3) * 0.8); } const m = who(MAMA, 0, -3.4); const fur = bx(0.62, 0.16, 0.4, '#f8f0e8', 0, 1.46, 0, 0, m); const p = [0, 1].map(i => who(SUIT(i), i ? 1.0 : -1.0, -4.8, i ? -0.5 : 0.5)); lamp('#ffb8d0', 7, 8, 0, 3, -1.2); return { n, m, p, fur }; });
const D1 = set(() => { room(8, 9, '#6a2438', '#38141e', -5); for (let i = 0; i < 9; i++) bx(0.36, 5, 0.16, i % 2 ? '#8a2c44' : '#74243a', -2.7 + i * 0.68, 2.6, -4.7); const m = who(MAMA, 0, -2.8); const hs = [-1, 1].flatMap(s => [0, 1].map(k => { const g = grp(s * 1.5, 1.15 + k * 0.55, -2.4 - k * 0.4, 0); bx(0.9, 0.15, 0.17, '#22242e', s * 0.42, 0, 0, 0, g); bx(0.22, 0.12, 0.16, '#e8c0a0', -s * 0.12, 0, 0, 0, g); return { g, s, k }; })); lamp('#ffd0a0', 7, 7, 0, 3.2, -0.8); cyl(0.35, 0.5, 0.2, gl('#ffe8b8'), 0, 4.0, -3); return { m, hs }; });
const D2 = set(() => { room(8, 10, '#c08a80', '#4a343c', -5.4); const m = who(MAMA, 0, -2.6); const w = [-1.15, 0, 1.15].map((x, i) => { const p = shade(who(SUIT(i), x, -4.7)); p.scale.setScalar(1.28); bx(0.7, 0.05, 0.66, gl('#0a080e'), 0, 2.07, 0, 0, p); bx(0.44, 0.17, 0.42, gl('#0a080e'), 0, 2.16, 0, 0, p); return p; }); lamp('#ff5040', 7, 6, 0, 0.7, -4.0); return { m, w }; });
const E1 = set(() => { room(8, 9, '#3a3444', '#28222c', -5); bx(2.9, 1.7, 0.1, '#101014', 0, 1.8, -4.5); const scr = bx(2.7, 1.52, 0.04, gl('#a03050'), 0, 1.8, -4.43); const v = sit(who({ skin: '#f0c8a8', hair: '#2a2018', shirt: '#6a8ab0', pants: '#404858' }, 0.55, -1.9, Math.PI), -0.3); bx(2.2, 0.6, 0.3, '#5a5068', 0, 0.5, -1.45); lamp('#ff90a8', 4, 7, 0, 1.8, -3.4); return { scr, v }; });
const Y = mark('2026', GOLD, { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.5 });
const E2 = set(() => { room(8, 9, '#4a3c34', '#30261f', -5); bx(2.7, 0.1, 1.4, '#6a4a30', 0, 0.8, -2.8); const bk = [0, 1].map(i => { const g = grp(i ? 0.62 : -0.62, 1.5, -2.9, i ? -0.2 : 0.2); g.rotation.x = -0.12; bx(0.95, 1.25, 0.16, i ? '#7a2a8a' : '#c8a050', 0, 0, 0, 0, g); bx(0.88, 1.18, 0.1, '#f4ecd8', 0.05, 0, -0.02, 0, g); return g; }); lamp('#ffd8a0', 6, 7, 0, 3.2, -1); return { bk }; });
const K = [mark('事実', GOLD, { w: 260, h: 130, size: 84, color: '#14161c', sx: 0.72 }), mark('創作', '#ffffff', { w: 260, h: 130, size: 84, color: '#14161c', sx: 0.72 }), mark('＋', RED, { sx: 0.34 })];
const F1 = set(() => { room(9, 9, '#2c2048', '#1c142c', -5); const st = []; for (let i = 0; i < 40; i++) st.push(sph(0.03, gl('#fff4c0'), ((i * 1.37) % 6) - 3, 0.8 + (i * 0.83 % 4), -4.7)); const ring = grp(0, 2.15, -4.5); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bx(0.24, 0.24, 0.05, gl(i % 3 ? '#a888e8' : GOLD), Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0, 0, ring); } const rg = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.02, 6, 60), gl('#8a70c8')); ring.add(rg); bx(2.0, 0.85, 0.9, '#7a1c3a', 0, 0.43, -2.4); const q = who(QUEEN, 0, -3.25); bx(0.3, 0.14, 0.06, GOLD, 0, 1.44, 0.16, 0, q); const book = bx(0.6, 0.06, 0.42, '#f8f0d8', 0, 0.9, -2.35); lamp('#d8b0ff', 7, 7, 0, 3, -1); return { st, ring, q }; });
const F2 = set(() => { room(9, 9, '#4a1420', '#200a10', -5); const q = who(QUEEN, 0, -2.9); bx(0.3, 0.14, 0.06, GOLD, 0, 1.44, 0.16, 0, q); const fl = []; for (let i = 0; i < 11; i++) { const f = add(new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.2, 7), gl(['#ff5a2a', '#ffa03a', '#e8302a'][i % 3])), -2.5 + i * 0.5, 0.5, -4.2 + (i % 2) * 0.3); fl.push(f); } lamp('#ff7040', 9, 8, 0, 1.2, -3.8); return { q, fl }; });
const TT = mark('「○○に○○○わよ」', '#f4f0e6', { w: 940, h: 150, size: 86, color: '#14161c', sx: 1.95 });

const VIEWS = [
  (c, d) => { open(A1); air('#2c1838', 1.35, 1.2); A1.cams.forEach((t, i) => { t.visible = Math.sin(c * 6 + i) > -0.3; }); arms(A1.q, -0.5, -1.5 + Math.sin(c * 2.2) * 0.25); A1.q.userData.head.rotation.y = Math.sin(c * 1.2) * 0.3; pan(c, d, [0.35, 2.0, 0.75], [0.1, 1.95, 0.35], [0, 1.5, -3.2]); },
  (c, d) => { open(A2); air('#3a3440', 1.0, 0.9); A2.p.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(c * 2.4 + i) * 0.5; p.userData.arms[0].rotation.x = i % 2 ? -2.2 : 0; }); A2.m.forEach((m, i) => { m.rotation.z = Math.sin(c * 1.5 + i) * 0.12; m.position.y = 2.75 + Math.sin(c + i) * 0.08; }); WH[0].position.set(-0.6, 2.22, -2.6); WH[0].userData.pop((c - 0.9) / 0.25); WH[1].position.set(0.55, 2.2, -2.6); WH[1].userData.pop((c - 1.7) / 0.25); pan(c, d, [0.6, 2.0, 1.9], [-0.2, 2.0, 1.5], [0, 1.7, -3.2]); },
  (c, d) => { open(B1); air('#8a7058', 0.95, 0.8); arms(B1.a, -1.0 + Math.sin(c * 9) * 0.06, -0.8); B1.pen.position.x = -0.45 + Math.sin(c * 9) * 0.05; B1.pen.rotation.z = -0.4; B1.led.visible = Math.sin(c * 5) > 0; arms(B1.q, -0.8 + Math.sin(c * 3) * 0.25, -0.5); B1.a.userData.head.rotation.x = 0.15; pan(c, d, [0.4, 1.9, 1.5], [-0.1, 1.8, 0.8], [0, 1.1, -3]); },
  (c, d) => { open(B2); air('#9a8c7c', 0.95, 0.9); arms(B2.y, -1.1); B2.pot.position.set(0, 1.0, -2.74); B2.y.userData.head.rotation.x = Math.sin(c * 0.9) * 0.2 + 0.1; pan(c, d, [0.9, 1.6, 1.0], [0.3, 1.5, 0.1], [0, 1.0, -3.4]); },
  (c, d) => { open(C1); air('#5a4034', 0.9, 0.6); C1.m.userData.arms[1].rotation.x = -1.1 + Math.sin(c * 6) * 0.12; C1.m.userData.arms[0].rotation.x = -0.9; C1.cu.position.x = 0.15 + Math.sin(c * 2) * 0.15; pan(c, d, [0.7, 1.9, 0.9], [0.2, 1.8, 0.2], [0, 1.45, -3.3]); },
  (c, d) => { open(C2); air('#141020', 0.95, 0.8); C2.n.forEach((n, i) => { n.visible = Math.sin(c * 4 + i * 2.1) > -0.85; }); poseWalk(C2.m, c * 5, 0.8); C2.m.position.z = -4.0 + c * 0.35; C2.p.forEach((p, i) => { p.userData.head.rotation.x = 0.4 * Math.abs(Math.sin(c * 2 + i)); }); pan(c, d, [0.5, 1.5, 0.3], [-0.3, 1.5, 0.9], [0, 1.4, -4]); },
  (c, d) => { open(D1); air('#4a1a28', 1.0, 0.9); const u = clamp((c - 1.6) / 0.5); D1.hs.forEach(({ g, s, k }) => { g.position.x = s * (lerp(0.72, 1.7, u) + Math.sin(c * 5 + k) * 0.04 * (1 - u)); }); arms(D1.m, u > 0.5 ? -0.2 : 0, u > 0.5 ? -1.5 : 0); D1.m.userData.head.rotation.x = lerp(0.35, -0.05, u); pan(c, d, [0.3, 1.8, 1.2], [0, 1.7, 0.5], [0, 1.35, -2.8]); },
  (c, d) => { open(D2); air('#3a2830', 1.1, 0.8); D2.w.forEach((p, i) => { p.position.z = -4.9 + clamp(c / 3) * 0.7; p.position.y = Math.sin(c * 1.5 + i) * 0.02; }); D2.m.userData.head.rotation.y = Math.sin(c * 1.4) * 0.7; pan(c, d, [0.4, 1.7, 1.9], [0.1, 1.7, 1.5], [0, 1.65, -3.4]); },
  (c, d) => { open(E1); air('#1c161e', 0.75, 0.5); E1.scr.material.color.setHSL(0.95, 0.5, 0.42 + Math.sin(c * 3) * 0.04); Y.position.set(0, 1.9, -4.3); Y.userData.pop((c - 0.7) / 0.3); pan(c, d, [-0.6, 1.9, 1.3], [-0.2, 1.85, 0.6], [0, 1.6, -4]); },
  (c, d) => { open(E2); air('#4a3c34', 0.95, 0.8); E2.bk.forEach((b, i) => { b.position.y = 1.48 + Math.sin(c * 1.6 + i) * 0.03; }); K[0].position.set(-0.6, 1.62, -2.7); K[0].userData.pop((c - 0.6) / 0.25); K[1].position.set(0.6, 1.62, -2.7); K[1].userData.pop((c - 1.3) / 0.25); K[2].position.set(0, 1.62, -2.5); K[2].userData.pop((c - 1.0) / 0.25); pan(c, d, [0.3, 1.9, 1.4], [0, 1.8, 0.9], [0, 1.35, -2.9]); },
  (c, d) => { open(F1); air('#1c1430', 1.0, 0.9); F1.ring.rotation.z = c * 0.35; F1.st.forEach((s, i) => { s.scale.setScalar(0.6 + Math.abs(Math.sin(c * 2 + i)) * 0.9); }); arms(F1.q, -1.1, -1.1 + Math.sin(c * 2) * 0.2); pan(c, d, [0.4, 1.9, 1.4], [0, 1.8, 0.7], [0, 1.45, -3.3]); },
  (c, d) => { open(F2); air('#2a0c12', 1.0, 0.9); F2.fl.forEach((f, i) => { f.scale.y = 1 + Math.sin(c * 9 + i * 1.7) * 0.25; }); arms(F2.q, 0, -1.55); pan(c, d, [0.2, 1.9, 1.5], [0, 1.9, 1.0], [0, 1.6, -2.9]); pin(TT, 0.62, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 1.0];
const LABELS = ['出れば、誰もが息をのむ', 'あやしいうわさも絶えない', '作家が、素顔を取材', '始まりは、どん底の暮らし', '最初は、小さな店', '日本一華やかな街へ', 'もう、誰にも利用されない', '忍び寄る、裏社会の影', '日本の配信ドラマ', '事実をもとにした創作', '主人公は、占い師', '決めぜりふが、タイトル'];
const SUBS = [
  [1.0, 4.6, 'テレビに出れば、誰もが<br>その人の言葉に息をのむ。'],
  [4.6, 9.0, 'でも、あやしいうわさも<br>絶えなかった。'],
  [9.2, 13.2, 'ある作家が、その素顔を<br>取材することになる。'],
  [13.2, 17.0, '始まりは、戦後の<br>どん底の暮らし。'],
  [17.2, 21.0, '若い日の主人公は、<br>小さな店から商売を始める。'],
  [21.0, 25.0, 'やがて、日本一華やかな街に<br>自分の店を出す。'],
  [25.2, 29.0, 'もう誰にも利用されないと、<br>心に決めていた。'],
  [29.0, 33.0, 'そこへ、裏社会の影が<br>忍び寄ってくる。'],
  [33.2, 37.4, '2026年に配信された、<br>日本のドラマ。'],
  [37.4, 41.8, '実在の人物がモデルの、<br>フィクション。'],
  [42.2, 45.6, '主人公は、一世を風靡した<br>女性の占い師。'],
  [45.6, 49.0, 'テレビでの決めぜりふが、<br>そのままタイトル。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>地獄に堕ちるわよ。'],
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
    id: 'q277', v2: true, answer: '地獄に堕ちるわよ',
    title: 'このドラマのタイトルは？', titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'mystery', seed: 27710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '地獄に堕ちるわよ': 'じごくにおちるわよ', '誰もが': 'だれもが', 'その人の言葉に息をのむ': 'そのひとのことばにいきをのむ', '絶えなかった': 'たえなかった', '作家': 'さっか', '素顔': 'すがお', '取材': 'しゅざい', '始まりは、戦後': 'はじまりは、せんご', 'どん底の暮らし': 'どんぞこのくらし', '若い日の主人公': 'わかいひのしゅじんこう', '小さな店から商売を始める': 'ちいさなみせからしょうばいをはじめる', '日本一華やかな街': 'にほんいちはなやかなまち', '自分の店を出す': 'じぶんのみせをだす', '誰にも利用されない': 'だれにもりようされない', '心に決めて': 'こころにきめて', '裏社会の影': 'うらしゃかいのかげ', '忍び寄って': 'しのびよって', '2026年に配信': 'にせんにじゅうろくねんにはいしん', '日本のドラマ': 'にほんのドラマ', '実在の人物': 'じつざいのじんぶつ', '主人公': 'しゅじんこう', '一世を風靡した': 'いっせいをふうびした', '女性の占い師': 'じょせいのうらないし', '決めぜりふ': 'きめぜりふ', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\nテレビに出れば、誰もがその人の言葉に息をのむ。でも、あやしいうわさも絶えなかった。ある作家が、その素顔を取材することになる。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'ドラマ好き', '日本のドラマ'],
  },
});
applyQuizCards({ answer: '地獄に堕ちるわよ', info: 'Netflix｜日本ドラマ・全9話', answerSize: 112 });
