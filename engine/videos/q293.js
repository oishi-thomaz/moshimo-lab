import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #293 カラオケ行こ！（映画・日本・2024年1月12日公開・107分。FOD・Hulu・U-NEXT・Prime Video・Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/karaokexing-ko（定額：FOD・Hulu・U-NEXT・Amazon Prime Video・Netflix）と Filmarks の配信欄 filmarks.com/movies/103793/vod（見放題）で2026/12/25確認。
//   Filmarks 3.9・レビュー110,207件 filmarks.com/movies/103793）
// 確かめた事実（2026/12/25）：
//   ・eiga.com/movie/97333：変声期に悩む合唱部の男子中学生と、歌がうまくなりたいヤクザの交流をコミカルに描いた和山やまの人気コミックを実写映画化。合唱部の部長が、突然見知らぬヤクザに誘われ、
//     歌のレッスンをしてほしいと頼まれる。組長が主催する大会で最下位になると恐怖の罰ゲーム。勝負曲は X JAPAN の「紅」。嫌々ながら引き受け、少しずつ親しくなる。
//     脚本は「アンナチュラル」「MIU404」の野木亜紀子。2024年製作／107分／G／日本
//   ・ja.wikipedia.org カラオケ行こ!：2人の奇妙な友情を描いた物語
// 構成：1 知らない男に声をかけられた中学生・相手はヤクザ → 2 合唱部の部長で変声期・歌を教えてほしい → 3 組長の歌の大会・最下位は罰
//   → 4 嫌々のレッスン・奇妙な友情 → 5 2024年の日本映画・人気マンガ・脚本家 → 6 決め手：勝負曲は紅・○○○○行こ！
// 罰の中身・大会の結果・結末は言わない。カラオケの言葉は答えまで出さない。人物名は出さない。歌詞・曲は使わない。俳優の見た目・衣装・雨の場面など有名な場面の構図は使わない
const S = quizStage({ bg: '#c8c0b8', floor: '#8a8078', fogNear: 30, fogFar: 120 });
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

const note = (c, x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); sph(0.09, c, 0, 0, 0, g).scale.set(1.2, 0.9, 0.7); bx(0.03, 0.36, 0.03, c, 0.09, 0.18, 0, 0, g); bx(0.14, 0.05, 0.03, c, 0.15, 0.34, 0, 0, g); g.scale.setScalar(s); return g; };
const disc = (r, c, x, y, z, par = G) => add(new THREE.Mesh(new THREE.CircleGeometry(r, 44), M(c)), x, y, z, 0, par);
const at = (s, x, y, z, k) => { s.position.set(x, y, z); s.userData.pop(k); };

// 中学生（学生服）と、黒っぽい服の男。どちらも汎用の人形
const kid = (x, z, ry = 0, s = 0.84) => { const p = who(MAN('#2a3454', { hair: '#241e1c', pants: '#2a3454' }), x, z, ry); p.scale.setScalar(s); bx(0.16, 0.09, 0.02, '#ffffff', 0, 1.45, 0.145, 0, p); for (let i = 0; i < 4; i++) sph(0.018, GOLD, 0, 1.36 - i * 0.13, 0.146, p); const h = p.userData.head; for (const k of [-1, 1]) { const r = ring(0.062, 0.011, '#30343c', k * 0.085, 0.27, 0.212, h); } bx(0.05, 0.012, 0.012, '#30343c', 0, 0.28, 0.212, 0, h); return p; };
const yak = (x, z, ry = 0, s = 1.12) => { const p = who(MAN('#5a2a48', { hair: '#16141a', pants: '#23202a' }), x, z, ry); p.scale.setScalar(s); for (const k of [-1, 1]) { const j = bx(0.17, 0.66, 0.3, '#23202a', k * 0.17, 1.16, 0, 0, p); } bx(0.51, 0.66, 0.02, '#23202a', 0, 1.16, -0.146, 0, p); p.userData.arms.forEach(a => bx(0.16, 0.5, 0.19, '#23202a', 0, -0.25, 0, 0, a)); const n = ring(0.09, 0.013, GOLD, 0, 1.42, 0.13, p); n.scale.y = 1.4; bx(0.03, 0.2, 0.03, '#16141a', 0, 0.45, 0.2, 0, p.userData.head); return p; };
const mic = (x, y, z, s = 1, par = G) => { const g = grp(x, y, z, 0, par); cyl(0.05, 0.035, 0.36, '#24262e', 0, 0, 0, g, 16); sph(0.085, '#b8bec8', 0, 0.23, 0, g); cyl(0.068, 0.068, 0.03, GOLD, 0, 0.17, 0, g, 16); g.scale.setScalar(s); return g; };
const EH = T('え？', '#ffffff', INK, 0.62), GO = T('ゴゴゴ…', '#4a2a6a', '#ffffff', 0.72), PL = T('お願いします！', '#e24050', '#ffffff', 0.86), HZ = T('はずれた…', '#ffffff', INK, 0.62), BT = T('最下位は罰', GOLD, INK, 0.62), YA = T('しぶしぶ…', '#ffffff', INK, 0.62);
const A1 = set(() => { room(6, 14, '#d8c8b0', '#b09878', -11); for (let i = 0; i < 5; i++) { for (const s of [-1, 1]) { bx(0.06, 1.3, 1.1, gl(s < 0 ? '#ffd8a0' : '#c8a888'), s * 2.85, 2.0, -2.6 - i * 1.8); } bx(5.6, 0.02, 0.5, gl('#ffe8b8', 0.35), 0, 0.07, -3 - i * 1.8); } bx(1.7, 2.7, 0.06, gl('#ffcf90'), 0, 1.6, -10.85); const k = kid(-0.42, -2.9, 0.1, 0.84), y = yak(0.4, -4.1, -0.15, 1.18); lamp('#ffd8a8', 8, 8, 0.4, 3, -1.8); return { k, y }; });
const A2 = set(() => { bx(14, 9, 0.2, '#38284c', 0, 3, -8); bx(80, 0.05, 30, '#40385a', 0, 0.02, -10); city(-6.6, [2.2, 2.8, 1.9, 3.1, 2.4, 2.0, 2.7], ['#2c2444', '#34294e'], '#ffd890', 0.8); const cr = car('#16161c', -0.95, -4.6, 0.55); cr.scale.setScalar(1.15); const y = yak(0.32, -3.6, -0.05, 1.16); const h = y.userData.head; for (const k of [-1, 1]) bx(0.13, 0.085, 0.02, '#0c0c10', k * 0.09, 0.28, 0.21, 0, h); bx(0.1, 0.02, 0.02, '#0c0c10', 0, 0.3, 0.212, 0, h); const a = []; for (let i = 0; i < 9; i++) a.push(cone(0.09, 0.7, gl('#a070e0', 0.5), 0, 0, 0, 8)); lamp('#c8a0ff', 11, 7, 0.3, 2.8, -1.6); return { y, a }; });
const B1 = set(() => { room(8, 9, '#e8dcc0', '#b88a60', -5.6); bx(3.2, 1.5, 0.08, '#3a6a54', 0, 2.2, -5.46); bx(3.3, 0.08, 0.12, '#c8a070', 0, 1.42, -5.42); for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) bx(2.4, 0.015, 0.02, '#c8e0d0', 0, 2.05 + k * 0.5 - i * 0.07, -5.4); const m = [[-1.05, -4.5], [-0.38, -4.7], [0.38, -4.7], [1.05, -4.5]].map(([x, z], i) => { const p = who(i % 2 ? LADY('#f0f2f6', { pants: '#2a3454' }) : MAN('#f0f2f6', { pants: '#2a3454' }), x, z); p.scale.setScalar(0.8); p.position.y = 0.22; bx(0.13, 0.05, 0.02, '#a83838', 0, 0.12, 0.2, 0, p.userData.head); return p; }); bx(3.2, 0.24, 1, '#a87850', 0, 0.12, -4.7); const k = kid(0, -3.3, 0, 0.88); const n = [0, 1, 2, 3].map(i => note('#4a5a8a', 0, 0, 0, 0.9)); lamp('#fff0d0', 8, 8, 0, 3, -1.8); return { m, k, n }; });
const B2 = set(() => { room(8, 9, '#c8a0a0', '#7a5450', -5.4); for (let i = 0; i < 12; i++) { const r = bx(0.14, 6, 0.03, gl('#ffe0c8', 0.35), 0, 0, 0); r.geometry.translate(0, 3.4, 0); r.position.set(0.3, 1.4, -5.2); r.rotation.z = i * Math.PI / 6; } const k = kid(0.82, -3.6, -0.85, 0.88); const y = grp(-0.95, 0, -3.5, Math.PI / 2); const p = add(makePerson(MAN('#23202a', { hair: '#16141a', pants: '#23202a' })), 0, 0, 0, 0, y); p.userData.legs.forEach(l => { l.visible = false; }); const u = grp(0, 0.86, 0, 0, y); p.position.y = -0.86; u.add(p); for (const s of [-1, 1]) { bx(0.17, 0.78, 0.2, '#23202a', s * 0.12, 0.47, 0, 0, y); bx(0.19, 0.1, 0.3, '#0e0e12', s * 0.12, 0.05, 0.04, 0, y); } y.scale.setScalar(1.12); lamp('#ffe0d0', 9, 8, 0, 3, -1.6); return { k, u, p }; });
const C1 = set(() => { room(8, 10, '#6a2438', '#4a2430', -6.4); bx(3.2, 1.0, 1.6, '#a87048', 0, 0.5, -5.4); bx(1.1, 1.9, 0.16, '#d8a840', 0, 1.9, -5.9); bx(0.92, 1.7, 0.1, '#8a1c30', 0, 1.88, -5.8); bx(0.9, 0.16, 0.6, '#d8a840', 0, 1.35, -5.5); const b = shade(who(DARK, 0, -5.45)); sit(b, 0.62); for (const k of [-1, 1]) sph(0.035, gl('#ffd070'), k * 0.085, 0.28, 0.21, b.userData.head); const m = mic(0, 0, 0, 0.8, b.userData.arms[1]); m.position.set(0, -0.72, 0.05); const f = [[-1.05, '#4a4a60'], [-0.36, '#5a3a4a'], [0.36, '#3a4a58'], [1.05, '#504058']].map(([x, c], i) => { const p = who(MAN(c, { hair: ['#16141a', '#4a3020', '#2a2622', '#c8a050'][i] }), x, -3.6, Math.PI); p.scale.setScalar(0.9); return p; }); const li = lamp('#ff8080', 12, 8, 0, 3.4, -3.8); return { b, f, li }; });
const C2 = set(() => { bx(14, 9, 0.2, '#28243c', 0, 3, -7); bx(80, 0.05, 30, '#34304a', 0, 0.02, -10); const y = yak(0, -3.7, 0, 1.1); const m = mic(0, 0, 0, 0.8, y.userData.arms[1]); m.position.set(0, -0.72, 0.08); m.rotation.x = 1.4; const sw = [0, 1, 2, 3, 4, 5].map(() => { const q = sph(0.045, gl('#a0dcff'), 0, 0, 0); q.scale.y = 1.4; return q; }); const cl = [clockFace(0.42, -0.85, 1.75, -4.8), clockFace(0.42, 0.88, 1.75, -4.8)]; const nn = [0, 1, 2, 3].map(() => note(gl('#8a80b8'), 0, 0, 0, 1.0)); lamp('#ffd8c0', 10, 7, 0, 2.8, -1.6); return { y, sw, cl, nn }; });
const D1 = set(() => { room(7, 9, '#4a5a90', '#38406a', -5.2); for (let i = 0; i < 7; i++) disc(0.12 + (i % 3) * 0.06, gl(['#ff90b8', '#ffe080', '#90e0ff'][i % 3], 0.8), -1.5 + i * 0.5, 2.1 + (i % 2) * 0.45, -5.06); bx(3.4, 0.4, 0.8, '#c85868', 0, 0.3, -4.4); bx(3.4, 0.7, 0.2, '#b04858', 0, 0.8, -4.75); const k = sit(kid(0.62, -4.1, -0.35, 0.86), -0.12), y = yak(-0.55, -3.7, 0.4, 1.08); const m = mic(0, 0, 0, 0.8, y.userData.arms[1]); m.position.set(0, -0.72, 0.08); m.rotation.x = 1.4; const sc = grp(0.72, 0.98, -3.5, -0.35); bx(0.46, 0.34, 0.02, '#fffdf4', 0, 0, 0, 0, sc); for (let i = 0; i < 4; i++) bx(0.38, 0.012, 0.01, '#6a7080', 0, 0.1 - i * 0.06, 0.015, 0, sc); const n = [0, 1, 2, 3].map(i => note(gl(['#ffe080', '#ff90b8'][i % 2]), 0, 0, 0, 0.9)); lamp('#ffd0e0', 9, 8, 0, 3, -1.6); return { k, y, n }; });
const D2 = set(() => { bx(80, 0.05, 40, '#a87860', 0, 0.02, -14); bx(30, 18, 0.2, gl('#ff9a68'), 0, 5, -20); disc(1.9, gl('#ffe8a8'), 0.4, 1.9, -19); city(-13, [2.0, 1.4, 2.6, 1.7, 1.2, 2.2, 1.6], ['#8a4a58', '#7a4050'], '#ffc890', 1.1); bx(2.6, 0.03, 20, '#8a6a60', 0, 0.06, -10); const k = kid(0.4, -3.7, Math.PI, 0.86), y = yak(-0.42, -3.7, Math.PI, 1.14); const bg = bx(0.34, 0.26, 0.12, '#3a3a48', 0, -0.72, 0, Math.PI / 2, k.userData.arms[0]); lamp('#ffd0a0', 9, 8, 0, 3, -1.6); return { k, y }; });
const E1 = set(() => { room(8, 9, '#486a88', '#5a4a48', -5.4); table(0, -3.6, 2.2, 0.9, '#b88a60', 0.86); const b = []; for (let i = 0; i < 5; i++) { b.push(bx(0.72, 0.11, 0.5, ['#e86a6a', '#f0c060', '#60b0a0', '#7a80d0', '#e890b0'][i], -0.45, 0.96 + i * 0.115, -3.6, (i % 2 ? 0.12 : -0.1))); } const op = grp(0.52, 1.32, -3.6, -0.15); for (const s of [-1, 1]) { const pg = grp(s * 0.27, 0, 0, s * -0.22, op); bx(0.52, 0.74, 0.03, '#fffdf4', 0, 0, 0, 0, pg); [[0, 0.2, 0.44, 0.26], [-0.12, -0.14, 0.2, 0.34], [0.12, -0.14, 0.2, 0.34]].forEach(([x, y, w, h], i) => { bx(w, h, 0.012, INK, x, y, 0.016, 0, pg); bx(w - 0.025, h - 0.025, 0.014, ['#f0e8d8', '#d8dce8', '#f8f4ec'][i], x, y, 0.018, 0, pg); sph(0.05, '#8a90a0', x, y - 0.02, 0.02, pg).scale.z = 0.2; }); } lamp('#fff0d8', 10, 8, 0, 3, -1.6); return { b, op }; });
const Y = mark('2024', GOLD, { w: 420, h: 170, size: 120, color: INK, sx: 1.05 });
const E2 = set(() => { bx(14, 9, 0.2, '#58406c', 0, 3, -7); bx(80, 0.05, 30, '#6a5078', 0, 0.02, -10); table(0, -3.5, 2.2, 0.9, '#8a5a40', 0.86); const sc = grp(-0.42, 1.5, -3.6, 0.15); for (let i = 0; i < 3; i++) bx(0.7, 0.94, 0.02, '#fffaf0', i * 0.02, i * 0.015, -i * 0.03, 0, sc); const l = []; for (let i = 0; i < 7; i++) l.push(bx(0.5 - (i % 3) * 0.1, 0.035, 0.012, '#5a6070', (i % 3) * -0.04, 0.34 - i * 0.11, 0.02, 0, sc)); const cb = grp(0.5, 1.28, -3.5, -0.2); bx(0.74, 0.5, 0.05, '#20222a', 0, 0, 0, 0, cb); for (let i = 0; i < 2; i++) bx(0.6, 0.025, 0.012, '#d8dce4', 0, 0.06 - i * 0.16, 0.03, 0, cb); const ar = grp(-0.36, 0.29, 0, 0, cb); bx(0.74, 0.1, 0.05, '#20222a', 0.36, 0.03, 0, 0, ar); for (let i = 0; i < 4; i++) bx(0.08, 0.1, 0.055, '#ffffff', 0.1 + i * 0.18, 0.03, 0, 0, ar); lamp('#ffe8d8', 10, 8, 0, 3, -1.6); return { l, ar }; });
const F1 = set(() => { bx(14, 9, 0.2, '#7a1024', 0, 3, -7); bx(80, 0.05, 30, '#4a0c1a', 0, 0.02, -10); const r = []; for (let i = 0; i < 10; i++) { const q = bx(0.3, 7, 0.03, gl('#ff4058', 0.45), 0, 0, 0); q.geometry.translate(0, 3.8, 0); q.position.set(0, 1.5, -6.7); r.push(q); } cyl(1.15, 1.25, 0.3, '#2a0c14', 0, 0.15, -3.8, G, 36); ring(1.18, 0.03, gl('#ff6070'), 0, 0.3, -3.8).rotation.x = Math.PI / 2; const y = yak(0, -3.8, 0, 1.0); y.position.y = 0.3; const m = mic(0, 0, 0, 0.8, y.userData.arms[1]); m.position.set(0, -0.72, 0.08); m.rotation.x = 1.4; const p = []; for (let i = 0; i < 22; i++) p.push(bx(0.09, 0.06, 0.01, gl(i % 3 ? '#ff5068' : '#ffb0a0'), 0, 0, 0)); lamp('#ffb0b0', 13, 8, 0, 3.2, -1.6); return { r, y, p }; });
const F2 = set(() => { bx(14, 9, 0.2, '#28305c', 0, 3, -7); bx(80, 0.05, 30, '#343c70', 0, 0.02, -10); for (let i = 0; i < 9; i++) disc(0.13 + (i % 3) * 0.07, gl(['#ff90b8', '#ffe080', '#90e0ff', '#b0a0ff'][i % 4], 0.7), -1.7 + (i * 0.6180339 % 1) * 3.4, 0.6 + (i * 0.7548776 % 1) * 2.2, -6.8); const a = mic(-0.42, 1.2, -3.6, 2.1), b = mic(0.42, 1.2, -3.6, 2.1); const n = [0, 1, 2, 3, 4].map(i => note(gl(['#ffe080', '#ff90b8', '#90e0ff'][i % 3]), 0, 0, 0, 1)); lamp('#ffe8f0', 12, 8, 0, 3, -1.6); return { a, b, n }; });
const TT = mark('○○○○行こ！', PAPER, { w: 820, h: 170, size: 112, color: INK, sx: 1.75 });
const notes = (n, c, x0, w, z, y0 = 1.1, h = 1.3) => n.forEach((m, i) => { const u = (c * 0.32 + i / n.length) % 1; m.position.set(x0 + ((i * 0.6180339 + 0.2) % 1 - 0.5) * w, y0 + u * h, z); m.rotation.z = Math.sin(c * 3 + i) * 0.3; m.scale.setScalar(Math.sin(u * Math.PI) * 1.0 + 0.001); });

const VIEWS = [
  (c, d) => { open(A1, -4); air('#d8c8b0', 1.1, 1.0); nod(A1.k, 0, 0.45 + Math.sin(c * 2) * 0.12); arms(A1.k, -0.3, -0.3); A1.y.position.z = -4.1 + ease(clamp(c / 3.4)) * 0.35; nod(A1.y, 0.12, -0.2); arms(A1.y, -1.15 + Math.sin(c * 2.4) * 0.12, -0.1); P0(c, d, 0, 1.45); at(EH, -0.5, 2.02, -2.9, c < 0.01 ? 1 : (c + 0.5) / 0.2); },
  (c, d) => { open(A2, -4); air('#38284c', 1.0, 0.75); nod(A2.y, 0.05, Math.sin(c * 0.9) * 0.1); arms(A2.y, -0.15, -0.15); A2.a.forEach((m, i) => { const u = (c * 0.6 + i / 9) % 1, a = i * 0.7 - 2.8; m.position.set(0.32 + Math.sin(a) * 0.75, 0.5 + u * 1.6, -4.1); m.material.opacity = 0.55 * Math.sin(u * Math.PI); }); P0(c, d, 0, 1.45); at(GO, -0.62, 2.14, -3.2, (c - 0.5) / 0.2); },
  (c, d) => { open(B1); air('#e8dcc0', 1.1, 1.05); B1.m.forEach((p, i) => { nod(p, -0.1, Math.sin(c * 2 + i) * 0.12); p.position.y = 0.22 + Math.abs(Math.sin(c * 2.4)) * 0.03; }); arms(B1.k, -0.3, -2.3); B1.k.userData.arms[1].rotation.z = -0.35; nod(B1.k, 0.25, Math.sin(c * 1.5) * 0.1); notes(B1.n, c, 0, 2.2, -4.2, 1.5, 0.9); P0(c, d, 0, 1.4); at(HZ, 0.68, 1.72, -3.0, (c - 0.8) / 0.2); },
  (c, d) => { open(B2); air('#c8a0a0', 1.1, 1.0); const u = ease(clamp((c - 0.35) / 0.45)); B2.u.rotation.x = u * 1.25; arms(B2.p, -u * 1.1, -u * 1.1); nod(B2.k, -0.05, 0.1); const j = Math.abs(Math.sin(clamp((c - 0.7) / 0.4) * Math.PI)); B2.k.position.y = j * 0.12; arms(B2.k, -0.6 - j, -0.6 - j); P0(c, d, 0, 1.35); at(PL, -0.2, 2.18, -3.2, (c - 0.75) / 0.2); },
  (c, d) => { open(C1, -5); air('#5a2030', 1.0, 0.8); arms(C1.b, -0.7, -1.9 + Math.sin(c * 2) * 0.1); nod(C1.b, 0.05, Math.sin(c * 1.1) * 0.25); C1.f.forEach((p, i) => { p.position.x = [-1.05, -0.36, 0.36, 1.05][i] + Math.sin(c * 22 + i) * 0.008; nod(p, 0.12, Math.sin(c * 2 + i) * 0.15); }); C1.li.intensity = 11 + Math.sin(c * 4) * 3; P0(c, d, 0, 1.5, -4); at(BT, -0.62, 2.12, -3.2, (c - 0.7) / 0.2); },
  (c, d) => { open(C2); air('#28243c', 1.05, 0.85); C2.y.rotation.y = Math.sin(c * 2) * 0.12; arms(C2.y, -0.5 - Math.sin(c * 5) * 0.2, -1.6); C2.y.userData.arms[1].rotation.z = -0.4; nod(C2.y, -0.2 + Math.sin(c * 5) * 0.1, 0); C2.sw.forEach((m, i) => { const u = (c * 0.9 + i / 6) % 1, s = i % 2 ? 1 : -1; m.position.set(s * (0.26 + u * 0.35), 2.12 + Math.sin(u * 2.6) * 0.18 - u * u * 0.6, -3.4); m.scale.setScalar(1.1 - u * 0.5); }); C2.cl.forEach((k, i) => k.userData.set(-c * (i ? 8 : 6))); notes(C2.nn, c, 0, 1.6, -5.2, 1.2, 1.2); P0(c, d, 0, 1.45); },
  (c, d) => { open(D1); air('#4a5a90', 1.05, 0.85); arms(D1.y, -0.4, -1.6); D1.y.userData.arms[1].rotation.z = -0.4; nod(D1.y, -0.2 + Math.sin(c * 4) * 0.12, 0); D1.y.position.y = Math.abs(Math.sin(c * 4)) * 0.04; arms(D1.k, -1.0, -1.0); nod(D1.k, 0.12, -0.15 + Math.sin(c * 1.4) * 0.15); notes(D1.n, c, -0.35, 1.6, -4.3, 1.5, 0.9); P0(c, d, 0, 1.4); at(YA, 0.66, 1.98, -3.4, (c - 0.7) / 0.2); },
  (c, d) => { open(D2, -5); air('#ff9a68', 1.15, 1.05); [D2.k, D2.y].forEach((p, i) => { p.position.z = -3.5 - c * 0.2; poseWalk(p, c * 5 + i * 0.6, 0.6); }); nod(D2.k, 0, 0.45 + Math.sin(c) * 0.1); nod(D2.y, 0, -0.45 + Math.sin(c + 1) * 0.1); P0(c, d, 0, 1.45, -4); },
  (c, d) => { open(E1); air('#486a88', 1.15, 1.0); E1.b.forEach((m, i) => { const u = ease(clamp((c + 0.6 - i * 0.18) / 0.3)); m.visible = u > 0.01; m.position.y = 0.96 + i * 0.115 + (1 - u) * 0.7; }); E1.op.position.y = 1.4 + Math.sin(c * 1.8) * 0.04; E1.op.children.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * (0.22 + Math.sin(c * 1.6) * 0.08); }); P0(c, d, 0, 1.45); at(Y, 0, 2.28, -3.3, (c - 0.6) / 0.3); },
  (c, d) => { open(E2); air('#58406c', 1.15, 0.95); const n = Math.min(6, Math.floor(c / 0.45)), k = (c / 0.45) % 1; E2.l.forEach((m, i) => { const u = i < n || c > 3.1 ? 1 : i === n ? k : 0; m.visible = u > 0.02; m.scale.x = Math.max(0.02, u); }); const v = c % 1.4; E2.ar.rotation.z = v < 0.9 ? 0.5 : 0.5 * (1 - clamp((v - 0.9) / 0.08)); P0(c, d, 0, 1.45); },
  (c, d) => { open(F1, -4); air('#6a1020', 1.05, 0.85); F1.r.forEach((q, i) => { q.rotation.z = i * Math.PI / 5 + c * 0.25; q.material.opacity = 0.3 + 0.2 * Math.sin(c * 5 + i); }); arms(F1.y, -2.6 + Math.sin(c * 6) * 0.15, -1.6); F1.y.userData.arms[0].rotation.z = -0.4; F1.y.userData.arms[1].rotation.z = -0.4; nod(F1.y, -0.25 + Math.sin(c * 6) * 0.12, 0); F1.p.forEach((m, i) => { const u = (c * 0.35 + i * 0.137) % 1; m.position.set(-1.3 + (i * 0.6180339 % 1) * 2.6 + Math.sin(c * 2 + i) * 0.1, 2.6 - u * 2.4, -3.3 - (i % 3) * 0.6); m.rotation.set(c * 3 + i, c * 2, 0); }); P0(c, d, 0, 1.45); },
  (c, d) => { open(F2, -4); air('#28305c', 1.1, 0.95); F2.a.rotation.z = 0.32 + Math.sin(c * 3) * 0.06; F2.b.rotation.z = -0.32 - Math.sin(c * 3) * 0.06; F2.a.position.y = 1.2 + Math.sin(c * 2.2) * 0.05; F2.b.position.y = 1.2 + Math.sin(c * 2.2 + 1) * 0.05; notes(F2.n, c, 0, 2.2, -4.4, 0.8, 1.2); P0(c, d, 0, 1.4); pin(TT, 0.7, 3.4); TT.userData.pop((c - 0.5) / 0.3); },
];
const QUIZ = [0, 3.2];
const LABELS = ['声をかけてきたのは誰？', '相手が、こわすぎる', '声変わりに、悩む部長', 'まさかの、お願い', '組長が開く、歌の大会', 'もう、あとがない', 'ふたりだけの、レッスン', '奇妙な、友情', '2024年の日本映画', '「MIU404」の脚本家', '男の、勝負曲は…', 'タイトルは…'];
const SUBS = [
  [1.0, 4.6, '中学生が、ある日とつぜん<br>知らない男に声をかけられた。'],
  [4.6, 9.0, 'しかもその男は、<br>本物のヤクザだった。'],
  [9.2, 13.2, '中学生は、合唱部の部長。<br>声変わりに悩んでいた。'],
  [13.2, 17.0, '男のたのみは、まさかの<br>「歌を教えてほしい」。'],
  [17.2, 21.0, '組長が開く、歌の大会。<br>最下位には、恐怖の罰ゲーム。'],
  [21.0, 25.0, 'だから男は、どうしても<br>歌がうまくなりたい。'],
  [25.2, 29.0, '中学生は、いやいやながら<br>歌を教えることに。'],
  [29.0, 33.0, '少しずつ、ふたりのあいだに<br>奇妙な友情が生まれていく。'],
  [33.2, 37.4, '2024年の日本映画。<br>もとは、人気のマンガ。'],
  [37.4, 41.8, '脚本は「アンナチュラル」<br>「MIU404」と同じ人。'],
  [42.2, 45.6, '男の勝負曲は、<br>X JAPANの「紅」。'],
  [45.6, 49.0, 'タイトルは、<br>「○○○○行こ！」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>カラオケ行こ！'],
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
    id: 'q293', v2: true, answer: 'カラオケ行こ！',
    title: 'この映画のタイトルは？', titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 29310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.3, 17.4, 21.1, 25.5, 29.1, 33.5, 37.5, 42.4, 45.7, 56.4],
    sfx: [[0.2, 'whoosh'], [2.1, 'bubble'], [4.6, 'whoosh'], [5.8, 'bubble'], [9.0, 'whoosh'], [13.2, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [18.2, 'bubble'], [21.0, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.0, 'whoosh'], [30.4, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.4, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '中学生が、ある日とつぜん知らない男に声': 'ちゅうがくせいが、あるひとつぜんしらないおとこにこえ', 'その男は、本物': 'そのおとこは、ほんもの', '中学生は、合唱部の部長': 'ちゅうがくせいは、がっしょうぶのぶちょう', '声変わりに悩んで': 'こえがわりになやんで', '男のたのみ': 'おとこのたのみ', '「歌を教えてほしい」': 'うたをおしえてほしい', '組長が開く、歌の大会': 'くみちょうがひらく、うたのたいかい', '最下位には、恐怖の罰ゲーム': 'さいかいには、きょうふのばつゲーム', 'だから男は': 'だからおとこは', '歌がうまく': 'うたがうまく', '中学生は、いやいやながら歌を教える': 'ちゅうがくせいは、いやいやながらうたをおしえる', '少しずつ': 'すこしずつ', '奇妙な友情が生まれて': 'きみょうなゆうじょうがうまれて', '2024年の日本映画': 'にせんにじゅうよねんのにほんえいが', '人気': 'にんき', '脚本は「アンナチュラル」「MIU404」と同じ人': 'きゃくほんは、アンナチュラル、ミュウよんまるよんとおなじひと', '男の勝負曲は、X JAPANの「紅」': 'おとこのしょうぶきょくは、エックスジャパンのくれない', '「○○○○行こ！」': 'まるまるまるまる、いこ', 'カラオケ行こ！': 'カラオケいこ！', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n中学生が、ある日とつぜん知らない男に声をかけられた。しかもその男は、本物のヤクザだった。男のたのみは、まさかの「歌を教えてほしい」。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'FOD', 'Hulu', '邦画', 'コメディ映画'],
  },
});
applyQuizCards({ answer: 'カラオケ行こ！', info: 'FOD・Hulu｜映画・107分', answerSize: 128 });
