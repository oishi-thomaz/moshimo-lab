import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #276 ハングオーバー！ 消えた花ムコと史上最悪の二日酔い（映画・アメリカ・2009年／日本公開2010年7月3日・100分。U-NEXT・Hulu で見放題、
//   JustWatch 日本版（定額：U-NEXT・Hulu）と Filmarks の配信欄 filmarks.com/movies/27771/vod（U-NEXT・Hulu 見放題）で2026/12/22確認。
//   Filmarks 3.8・レビュー187,390件 filmarks.com/movies/27771）
// 確かめた事実（2026/12/22）：
//   ・eiga.com/movie/54531：結婚式を間近に控えた男が、悪友2人と新婦の弟を連れ、独身最後の夜を満喫するためラスベガスへ。翌日、4人はひどい二日酔いで目覚め、
//     前夜の記憶はすっぽりと抜けていた。ホテルの部屋に花ムコの姿はなく、代わりに1匹の虎と乳児がいた。第67回ゴールデングローブ賞 コメディ・ミュージカル部門作品賞。
//     2009年製作／100分／アメリカ・2010年7月3日公開。虎がいるのはバスルーム（同ページの映画評論）
// 構成：1 起きたら部屋がめちゃくちゃ・前の夜を誰も覚えていない → 2 4人で来たのに1人いない・消えたのはもうすぐ結婚する男 → 3 ネオンが光るカジノの街・独身最後の夜を祝うはずだった
//   → 4 残された3人が記憶をたどる・部屋には知らない赤ちゃん → 5 2009年のアメリカのコメディ映画・ゴールデングローブ賞 → 6 決め手：バスルームに虎・タイトルは英語で二日酔い
// 花ムコの行方・何が起きたのかの真相は言わない。人物名・街の名前は出さない。俳優の顔・ポスター・ロゴ・有名な場面の構図（壁の前に並ぶ姿・屋上など）は使わない
const S = quizStage({ bg: '#2a2230', floor: '#5a4a44', fogNear: 26, fogFar: 110 });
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
const MA = { skin: '#f0c8a8', hair: '#6a4a2a', shirt: '#f4f4f4', pants: '#3a4050' };
const MB = { skin: '#f4d0b8', hair: '#2a2018', shirt: '#6a90b8', pants: '#b0a080' };
const MC = { skin: '#e8c0a0', hair: '#1d1a19', shirt: '#c86a3a', pants: '#5a6a4a', scale: 1.02 };
const GROOM = { skin: '#f0c8a8', hair: '#4a3426', shirt: '#22242c', pants: '#22242c', tie: true };
const GOLD = '#e6b450', RED = '#e0242e';
function sofa(x, z, ry, c) { const g = grp(x, 0, z, ry); bx(2.2, 0.45, 0.9, c, 0, 0.3, 0, 0, g); bx(2.2, 0.7, 0.25, c, 0, 0.75, -0.4, 0, g); for (const s of [-1, 1]) bx(0.25, 0.65, 0.9, c, s * 1.1, 0.45, 0, 0, g); return g; }
function litter() { for (let i = 0; i < 26; i++) { const x = ((i * 1.73) % 5) - 2.5, z = -3.6 + (i * 0.97 % 4); if (i % 3 === 0) { const b = cyl(0.06, 0.07, 0.3, ['#3a7a4a', '#7a4a2a', '#c8d8d8'][i % 2], x, 0.1, z); b.rotation.set(Math.PI / 2, 0, i); } else bx(0.2, 0.03, 0.26, ['#f4f0e6', '#e6b450', '#d05a5a', '#60a0d0'][i % 4], x, 0.07, z, i); } }
function balloon(x, y, z, c) { const b = sph(0.24, c, x, y, z); b.scale.y = 1.2; bx(0.012, 0.9, 0.012, '#f4f4f4', x, y - 0.72, z); return b; }
function suite() { room(8, 9, '#c8a880', '#7a4a40', -5); for (let i = 0; i < 2; i++) bx(1.7, 2.6, 0.06, gl('#ffe8c0'), -1.9 + i * 3.8, 2.4, -4.86); bx(1.3, 0.9, 0.06, '#8a5a3a', 0, 2.4, -4.86).rotation.z = 0.3; }
const A1 = set(() => { suite(); const s = sofa(-1.2, -3.6, 0.35, '#8a2a3a'); s.rotation.z = 0.0; const t = grp(1.25, 0.45, -3.4, -0.4); t.rotation.z = Math.PI / 2.3; bx(1.4, 0.08, 0.9, '#6a4a30', 0, 0, 0, 0, t); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(0.07, 0.6, 0.07, '#6a4a30', a * 0.6, -0.32, b * 0.36, 0, t); litter(); const l = grp(1.5, 0.14, -2.0, 2.6); l.rotation.z = 1.45; cyl(0.03, 0.03, 1.2, '#d8b860', 0, 0.6, 0, l); cyl(0.2, 0.34, 0.4, '#f8ecd0', 0, 1.3, 0, l);
  const m = sit(who(MA, 0.05, -2.5, 0.15), -0.7); const bl = [balloon(-0.5, 2.0, -4.3, '#e85a7a'), balloon(0.3, 2.35, -4.5, '#60b0e0'), balloon(0.9, 1.9, -4.2, GOLD)]; return { m, bl }; });
const A2 = set(() => { suite(); sofa(0, -3.6, 0, '#8a2a3a'); litter(); const p = [MA, MB, MC].map((o, i) => sit(who(o, (i - 1) * 0.66, -3.35), -0.28)); return { p }; });
const Q3 = [0, 1, 2].map(() => mark('？', RED, { sx: 0.34 }));
const B1 = set(() => { room(8, 9, '#c8a880', '#7a4a40', -4.6); const p = [MA, MB, MC].map((o, i) => who(o, -1.35 + i * 0.75, -3)); const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.42, 30), gl(RED)); add(ring, 0.98, 0.08, -3).rotation.x = -Math.PI / 2; const gh = who(GROOM, 0.98, -3); gh.traverse(o => { if (o.isMesh) { o.material = gl('#ffffff', 0.28); o.castShadow = false; } }); return { p, gh, ring }; });
const QB = mark('？', RED, { sx: 0.42 });
const B2 = set(() => { room(8, 9, '#f0ece4', '#b8a890', -5); bx(1.5, 0.05, 6, '#f8f4f4', 0, 0.07, -2.4); const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 8, 30, Math.PI), mat('#ffffff')); add(arch, 0, 1.7, -3.9); for (const s of [-1, 1]) cyl(0.09, 0.09, 1.7, '#ffffff', s * 1.15, 0.85, -3.9); for (let i = 0; i < 17; i++) { const a = Math.PI * i / 16; sph(0.13, ['#f8b8c8', '#ffffff', '#f088a0'][i % 3], Math.cos(a) * 1.15, 1.7 + Math.sin(a) * 1.15, -3.8); }
  for (let r = 0; r < 2; r++) for (const s of [-1, 1]) bx(0.8, 0.5, 0.4, '#ffffff', s * 1.5, 0.3, -2.2 + r * 1.1); const bride = who({ skin: '#f6d8c4', hair: '#c89858', shirt: '#ffffff', pants: '#ffffff', long: true, skirt: true }, -0.42, -3.6); const sk = cyl(0.26, 0.62, 0.95, '#ffffff', 0, 0.5, 0, bride); const gh = who(GROOM, 0.42, -3.6); return { bride, gh, sk }; });
const C1 = set(() => { bx(60, 0.05, 40, '#1a1a24', 0, 0.03, -14); bx(3.4, 0.05, 40, '#30303c', 0, 0.06, -14); const neon = []; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = -6 - Math.floor(i / 2) * 4.2, h = 5 + (i * 5 % 7); bx(3, h, 3, ['#2a2440', '#24304a', '#40243a'][i % 3], s * 4.2, h / 2, z); for (let k = 0; k < 4; k++) neon.push(bx(0.14, h * 0.8, 0.14, gl(['#ff3a8a', '#ffd23e', '#3ae0ff', '#a050ff'][(i + k) % 4]), s * 2.66, h * 0.5, z - 1.2 + k * 0.8)); neon.push(bx(1.6, 0.8, 0.1, gl(['#ffd23e', '#ff3a8a', '#3ae0ff'][i % 3]), s * 3.4, h * 0.6, z + 1.55)); }
  const car = grp(0, 0, -4, 0); bx(1.4, 0.4, 2.8, '#d8dce4', 0, 0.45, 0, 0, car); bx(1.2, 0.35, 0.1, '#90b0c8', 0, 0.8, -0.6, 0, car); for (const a of [-1, 1]) for (const b of [-1, 1]) { const w = cyl(0.28, 0.28, 0.2, '#141418', a * 0.72, 0.28, b * 0.9, car); w.rotation.z = Math.PI / 2; } for (const s of [-1, 1]) bx(0.24, 0.12, 0.05, gl('#ff3030'), s * 0.5, 0.5, 1.42, 0, car); [MA, MB, MC, GROOM].forEach((o, i) => { const p = makePerson(o); p.position.set(i % 2 ? 0.32 : -0.32, -0.05, i < 2 ? -0.2 : 0.7); p.rotation.y = Math.PI; p.userData.legs.forEach(l => { l.visible = false; }); car.add(p); }); return { neon, car }; });
const C2 = set(() => { room(8, 8, '#5a2a3a', '#3a2028', -4.6); const tb = cyl(0.8, 0.8, 0.08, '#4a7a50', 0, 0.95, -2.9); cyl(0.09, 0.12, 0.95, '#3a2a20', 0, 0.47, -2.9); const p = [MA, MB, GROOM, MC].map((o, i) => who(o, [-1.15, -0.42, 0.42, 1.15][i], [-3.3, -3.8, -3.8, -3.3][i], [0.5, 0.1, -0.1, -0.5][i])); const cups = p.map(q => cyl(0.07, 0.05, 0.16, '#ffd878', 0, -0.68, 0.08, q.userData.arms[1])); for (let i = 0; i < 4; i++) bx(0.16, 0.02, 0.22, '#ffffff', -0.35 + i * 0.22, 1.0, -2.6, i * 0.4); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) cyl(0.08, 0.08, 0.035, [RED, GOLD, '#3a70c8'][i], 0.1 + i * 0.2, 1.01 + k * 0.037, -3.1); lamp('#ffd890', 9, 9, 0, 3.6, -2); const conf = []; for (let i = 0; i < 50; i++) conf.push(bx(0.06, 0.06, 0.01, gl(['#ff5a8a', '#ffd23e', '#5ad0ff', '#ffffff'][i % 4]), (i * 0.61 % 4) - 2, 0, -3.9 + (i * 0.37 % 2.2))); return { p, conf, cups, tb }; });
const D1 = set(() => { bx(80, 0.05, 40, '#d8b888', 0, 0.03, -14); bx(4, 0.05, 40, '#5a5a62', 0, 0.06, -14); for (let i = 0; i < 9; i++) bx(0.14, 0.02, 1.2, '#f4e8a0', 0, 0.1, -i * 2.6); for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1; const x = s * (2.8 + i % 3), z = -5 - i * 2; cyl(0.16, 0.18, 1.9, '#5a8a50', x, 0.95, z); for (const k of [-1, 1]) { bx(0.4, 0.14, 0.14, '#5a8a50', x + k * 0.3, 1.0 + k * 0.15, z); bx(0.14, 0.6, 0.14, '#5a8a50', x + k * 0.46, 1.28 + k * 0.15, z); } }
  const p = [MA, MB, MC].map((o, i) => who(o, -0.72 + i * 0.72, -4)); const map = bx(0.62, 0.44, 0.02, '#f4ecd0', 0, 1.18, -3.45); return { p, map }; });
const D2 = set(() => { suite(); const h = who(MC, 0, -3); const b = grp(0, 0, 0); bx(0.34, 0.42, 0.24, '#a8d8f0', 0, 0, 0, 0, b); sph(0.2, '#f8d8c4', 0, 0.36, 0, b); for (const s of [-1, 1]) { sph(0.028, '#141414', s * 0.07, 0.38, 0.185, b); bx(0.1, 0.26, 0.1, '#a8d8f0', s * 0.21, 0.02, 0.05, 0, b); } sph(0.05, '#e8a878', 0, 0.55, 0.02, b); const p = [MA, MB].map((o, i) => who(o, i ? 0.95 : -0.95, -3.6, i ? -0.5 : 0.5)); return { h, b, p }; });
const EX = mark('！？', GOLD, { sx: 0.5, w: 200, color: '#14161c' });
const E1 = set(() => { room(9, 9, '#3a2c3c', '#2a2028', -5); bx(2.7, 1.6, 0.1, '#101014', 0, 1.75, -4.4); const scr = bx(2.5, 1.42, 0.04, gl('#f0b860'), 0, 1.75, -4.33); const v = [-0.5, 0.5].map((x, i) => { const p = sit(who([{ skin: '#f0c8a8', hair: '#2a2018', shirt: '#5a8ab0', pants: '#404858' }, { skin: '#f4d6c0', hair: '#6a4028', shirt: '#d86a7a', pants: '#404858', long: true }][i], x, -1.9, Math.PI), -0.3); return p; }); bx(2.0, 0.6, 0.3, '#6a4a5a', 0, 0.5, -1.45); lamp('#ffd090', 4, 7, 0, 1.8, -3.4); return { scr, v }; });
const Y9 = mark('2009', GOLD, { w: 420, h: 170, size: 120, color: '#14161c', sx: 1.5 });
const E2 = set(() => { room(9, 9, '#5a1424', '#2a1218', -5); for (let i = 0; i < 12; i++) bx(0.3, 5, 0.2, i % 2 ? '#8a1c30' : '#74182a', -3.3 + i * 0.6, 2.6, -4.6); cyl(0.5, 0.56, 1.0, '#e8dcc0', 0, 0.5, -2.9); const m = new THREE.MeshStandardMaterial({ color: '#f0c040', metalness: 0.6, roughness: 0.3, emissive: '#6a4a10' }); const g = grp(0, 1.0, -2.9); cyl(0.24, 0.28, 0.24, '#30303a', 0, 0.12, 0, g); cyl(0.05, 0.1, 0.4, m, 0, 0.42, 0, g); sph(0.27, m, 0, 0.84, 0, g); lamp('#ffe8b0', 8, 8, 0, 3.4, -1); return { tr: g }; });
const F1 = set(() => { room(6, 7, '#b8d8dc', '#e4eaec', -4.2); for (let i = 0; i < 7; i++) bx(6, 0.02, 0.02, '#94b8be', 0, 0.6 + i * 0.6, -4.08); for (let i = 0; i < 9; i++) bx(0.02, 6, 0.02, '#94b8be', -2.4 + i * 0.6, 3, -4.08); bx(1.9, 0.6, 0.8, '#ffffff', -0.2, 0.35, -3.6); bx(1.6, 0.05, 0.55, '#8ac8dc', -0.2, 0.64, -3.6);
  const t = grp(0.1, 0, -2.3, -0.45), O = '#f08a28', K = '#1c1a1a'; bx(0.6, 0.55, 1.4, O, 0, 0.75, 0, 0, t); for (let i = 0; i < 5; i++) bx(0.62, 0.5, 0.09, K, 0, 0.8, -0.55 + i * 0.26, 0, t); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(0.18, 0.55, 0.2, O, a * 0.2, 0.28, b * 0.52, 0, t); bx(0.5, 0.18, 0.9, '#f8f0e0', 0, 0.5, 0.1, 0, t);
  const hd = grp(0, 1.12, 0.85, 0, t); bx(0.56, 0.5, 0.46, O, 0, 0, 0, 0, hd); bx(0.36, 0.24, 0.2, '#f8f0e0', 0, -0.12, 0.28, 0, hd); bx(0.12, 0.08, 0.06, '#d06a6a', 0, 0.0, 0.39, 0, hd); for (const s of [-1, 1]) { bx(0.08, 0.1, 0.03, K, s * 0.14, 0.05, 0.24, 0, hd); bx(0.16, 0.16, 0.1, O, s * 0.2, 0.3, 0, 0, hd); bx(0.14, 0.03, 0.02, K, s * 0.2, -0.04, 0.235, 0, hd); } for (let i = 0; i < 3; i++) bx(0.3 - i * 0.07, 0.03, 0.02, K, 0, 0.245 - i * 0.04, 0.235, 0, hd); const tl = grp(0, 0.95, -0.7, 0, t); bx(0.1, 0.1, 0.8, O, 0, 0.1, -0.35, 0, tl).rotation.x = 0.5; return { t, hd, tl }; });
const F2 = set(() => { room(9, 9, '#d8c0a0', '#7a5a4a', -4.4); const h = sit(who(MB, 0, -2.9), -0.28); bx(1.0, 0.5, 0.5, '#8a2a3a', 0, 0.3, -3.05); const ice = bx(0.32, 0.14, 0.26, '#8ac8f0', 0, 0.6, 0.02, 0, h.userData.head); const st = []; for (let i = 0; i < 5; i++) st.push(sph(0.06, gl('#ffd23e'), 0, 0, 0)); return { h, ice, st }; });
const TT = mark('英語で「二日酔い」', '#f4f0e6', { w: 900, h: 150, size: 84, color: '#14161c', sx: 1.9 });

const VIEWS = [
  (c, d) => { open(A1, -2); air('#c8a880', 1.25, 1.1); A1.bl.forEach((b, i) => { b.position.y += (([2.0, 2.35, 1.9][i] + Math.sin(c * 1.5 + i) * 0.06) - b.position.y); }); A1.m.userData.head.rotation.y = Math.sin(c * 1.6) * 0.6; arms(A1.m, 0.3, -2.7); A1.m.userData.arms[1].rotation.z = 0.3; pan(c, d, [0.7, 1.9, 1.0], [0.1, 1.8, 0.4], [0, 0.75, -2.7], 58); },
  (c, d) => { open(A2); air('#c8a880', 1.0, 0.9); A2.p.forEach((p, i) => { arms(p, -2.7, i === 1 ? -2.7 : -0.9); p.userData.arms[0].rotation.z = -0.35; p.userData.head.rotation.x = 0.2 + Math.sin(c * 1.6 + i) * 0.12; p.userData.head.rotation.z = Math.sin(c * 1.1 + i * 2) * 0.12; Q3[i].position.set((i - 1) * 0.66, 2.0, -3.3); Q3[i].userData.pop((c - 0.9 - i * 0.35) / 0.25); }); pan(c, d, [0.6, 1.9, 1.7], [0.1, 1.8, 1.1], [0, 1.3, -3.3]); },
  (c, d) => { open(B1); air('#c8a880', 1.0, 0.9); B1.p.forEach((p, i) => { p.userData.head.rotation.y = 0.5 + Math.sin(c * 2 + i) * 0.4; p.userData.head.rotation.x = 0; }); arms(B1.p[2], 0, -1.3); B1.p[2].userData.arms[1].rotation.z = 0.3; B1.gh.visible = Math.sin(c * 5) > -0.5; QB.position.set(0.98, 2.2, -3); QB.userData.pop((c - 0.8) / 0.25); pan(c, d, [0.7, 1.8, 2.6], [0.2, 1.7, 1.9], [-0.15, 1.2, -3]); },
  (c, d) => { open(B2); air('#f0ece4', 1.05, 0.9); const u = clamp((c - 1.3) / 0.6); B2.gh.scale.setScalar(Math.max(1 - u, 0.001)); B2.bride.userData.head.rotation.y = u > 0.5 ? 0.6 : 0.2; QB.position.set(0.45, 1.3, -3.5); QB.userData.pop((c - 1.8) / 0.25); pan(c, d, [0.5, 1.9, 1.6], [0, 1.8, 0.9], [0, 1.45, -3.7]); },
  (c, d) => { open(C1); air('#0c0a1a', 0.75, 0.6); C1.neon.forEach((n, i) => { n.visible = Math.sin(c * 5 + i * 1.7) > -0.75; }); C1.car.position.z = -3 - c * 1.3; pan(c, d, [0.7, 2.2, 1.8], [-0.4, 2.4, -1.2], [0, 1.5, -8], 60); },
  (c, d) => { open(C2); air('#3a1c28', 0.8, 0.7); C2.p.forEach((p, i) => { arms(p, -0.2, -1.9 + Math.sin(c * 5 + i) * 0.2); p.position.y = Math.abs(Math.sin(c * 4 + i)) * 0.05; }); C2.conf.forEach((s, i) => { s.position.y = 3.8 - ((c * 0.8 + i * 0.19) % 3.6); s.rotation.set(c * 3 + i, c * 2, 0); }); pan(c, d, [0.9, 2.1, 1.7], [-0.3, 2.0, 1.2], [0, 1.4, -3.5]); },
  (c, d) => { open(D1); air('#a8d4ee', 1.05, 1.2); D1.p.forEach((p, i) => { poseWalk(p, c * 7 + i, 1); p.position.z = -5 + c * 0.4; p.userData.head.rotation.y = i === 1 ? 0 : (i ? 0.7 : -0.7) * Math.sin(c * 2); }); arms(D1.p[1], -1.3); D1.p[1].userData.head.rotation.x = 0.3; D1.map.position.z = -4.42 + c * 0.4; pan(c, d, [0.7, 1.7, 0.4], [-0.3, 1.7, 0.6], [0, 1.25, -4.4]); },
  (c, d) => { open(D2); air('#c8a880', 1.0, 0.9); arms(D2.h, -1.4); const b = Math.sin(c * 3) * 0.04; D2.b.position.set(0, 1.28 + b, -2.4); D2.b.rotation.y = Math.sin(c * 1.6) * 0.35; D2.p.forEach(p => arms(p, -2.6)); pin(EX, 0.55, 3.4, 0.55); EX.userData.pop((c - 1.2) / 0.25); pan(c, d, [0.5, 1.7, 1.3], [0.1, 1.65, 0.8], [0, 1.35, -3]); },
  (c, d) => { open(E1); air('#1c161e', 0.75, 0.5); E1.scr.material.color.setHSL(0.09, 0.8, 0.62 + Math.sin(c * 4) * 0.05); E1.v.forEach((p, i) => { p.position.y = -0.3 + Math.abs(Math.sin(c * 9 + i)) * 0.03; }); Y9.position.set(0, 1.85, -4.2); Y9.userData.pop((c - 0.7) / 0.3); pan(c, d, [0.7, 1.9, 1.3], [0.2, 1.85, 0.6], [0, 1.6, -4]); },
  (c, d) => { open(E2); air('#3a0c18', 0.85, 0.7); E2.tr.rotation.y = c * 0.8; pan(c, d, [0.5, 1.9, 1.2], [0, 1.8, 0.5], [0, 1.45, -2.9]); },
  (c, d) => { open(F1); air('#b8d8dc', 1.05, 1.0); F1.hd.rotation.y = Math.sin(c * 1.8) * 0.4; F1.tl.rotation.y = Math.sin(c * 3) * 0.6; F1.t.position.y = Math.sin(c * 2) * 0.01; pan(c, d, [0.9, 1.7, 1.6], [0.2, 1.6, 1.5], [0, 1.2, -2.0]); },
  (c, d) => { open(F2); air('#8a7460', 0.95, 0.9); arms(F2.h, -2.75); F2.h.userData.arms.forEach((a, i) => { a.rotation.z = i ? 0.3 : -0.3; }); F2.h.userData.head.rotation.z = Math.sin(c * 1.6) * 0.15; F2.st.forEach((s, i) => { const a = c * 3 + i * 1.257; s.position.set(Math.cos(a) * 0.45, 1.95, -2.9 + Math.sin(a) * 0.45); }); pan(c, d, [0.3, 2.0, 1.5], [0, 2.0, 1.0], [0, 1.5, -2.9]); pin(TT, 0.62, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [1, 2.4];
const LABELS = ['起きたら、部屋がめちゃくちゃ', '昨日の夜の記憶が、ない', '1人だけ、いない', '消えたのは、結婚直前の男', 'ネオンが光る、カジノの街', '独身最後のパーティー', '3人で、記憶をたどる', '部屋に、知らない赤ちゃん', 'アメリカのコメディ映画', 'ゴールデングローブ賞', 'バスルームに、トラ', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '朝起きたら、ホテルの部屋が<br>めちゃくちゃになっている。'],
  [4.6, 9.0, 'しかも昨日の夜のことを、<br>誰も覚えていない。'],
  [9.2, 13.2, '4人で来たのに、<br>1人だけいなくなっている。'],
  [13.2, 17.0, '消えたのは、<br>もうすぐ結婚する男。'],
  [17.2, 21.0, '舞台は、<br>ネオンが光るカジノの街。'],
  [21.0, 25.0, '前の晩は、独身最後の夜を<br>楽しむはずだった。'],
  [25.2, 29.0, '残された3人は、<br>記憶をたどって探し回る。'],
  [29.0, 33.0, '部屋にはなぜか、<br>知らない赤ちゃんまでいる。'],
  [33.2, 37.4, '2009年の、<br>アメリカのコメディ映画。'],
  [37.4, 41.8, 'ゴールデングローブ賞で、<br>作品賞も受賞。'],
  [42.2, 45.6, 'ホテルのバスルームには、<br>トラが1匹。'],
  [45.6, 49.0, 'タイトルは、英語で<br>「二日酔い」という意味。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ハングオーバー！'],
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
    id: 'q276', v2: true, answer: 'ハングオーバー！ 消えた花ムコと史上最悪の二日酔い',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 27610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.2, 'whoosh'], [17.0, 'whoosh'], [21.0, 'whoosh'], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '朝起きたら': 'あさおきたら', '部屋': 'へや', '昨日の夜': 'きのうのよる', '誰も覚えていない': 'だれもおぼえていない', '4人で来た': 'よにんできた', '1人だけ': 'ひとりだけ', '消えた': 'きえた', '結婚する男': 'けっこんするおとこ', '舞台': 'ぶたい', '光る': 'ひかる', 'カジノの街': 'カジノのまち', '前の晩': 'まえのばん', '独身最後の夜': 'どくしんさいごのよる', '楽しむ': 'たのしむ', '残された3人': 'のこされたさんにん', '記憶': 'きおく', '探し回る': 'さがしまわる', '知らない赤ちゃん': 'しらないあかちゃん', '2009年': 'にせんきゅうねん', 'コメディ映画': 'コメディえいが', 'ゴールデングローブ賞': 'ゴールデングローブしょう', '作品賞も受賞': 'さくひんしょうもじゅしょう', '1匹': 'いっぴき', '英語': 'えいご', '「二日酔い」': 'ふつかよい', '意味': 'いみ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n朝起きたら、ホテルの部屋がめちゃくちゃ。しかも昨日の夜のことを、誰も覚えていない。4人で来たのに、1人だけいなくなっている。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ハングオーバー！<br><span style="font-size:52px">消えた花ムコと史上最悪の二日酔い</span>', info: 'U-NEXT・Hulu｜映画・100分', answerSize: 112 });
