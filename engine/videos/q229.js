import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #229 正体（映画・日本・2024年・120分。Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/zheng-ti（定額：Netflix）と Filmarks の作品ページの配信欄（Netflix 見放題）で2026/12/12確認。
//   Filmarks 3.9・レビュー105,610件 filmarks.com/movies/117563（上映日 2024年11月29日・120分））
// 確かめた事実（2026/12/12）：
//   ・Filmarks のあらすじ：日本中を震撼させた凶悪な殺人事件の容疑者として逮捕され、死刑判決を受けた男が脱走した。潜伏し逃走を続ける男と日本各地で出会った3人、
//     そして彼を追う刑事。刑事は3人を取り調べるが、それぞれ出会った男はまったく別人のような姿だった。間一髪の逃走を繰り返す343日間。
//     顔を変えながら日本を縦断する男の真の目的とは。信じる想いに心震える、感動のサスペンス
//   ・JustWatch の作品紹介：同名小説を映画化
// 構成（ヒント6段）：1 凶悪な事件で、逮捕された男・死刑判決のあと、脱走した → 2 主人公は、逃げ続ける死刑囚・顔を変えながら、身をひそめる
//   → 3 各地を、転々とする・行く先々で、3人と出会う → 4 追うのは、ひとりの刑事・3人が見た男は、まるで別人
//   → 5 2024年の、日本映画・原作は、同じ名前の小説 → 6 決め手：逃げ続けた、343日間・タイトルは、漢字2文字
// 事件の真相・男が本当に罪を犯したかどうか・男の目的・結末は言わない（犯人とされた、無実 などの言い方もしない）。人物の名前は字幕・札・小物に出さない。
//   映画の映像・ポスター・俳優の顔・有名な場面の構図は使わない。人と街は汎用の3D、看板や札は文字なし
const S = quizStage({ bg: '#141822', floor: '#22242c', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(22910);

const RUN = { skin: '#f0c8a8', hair: '#1a1410', shirt: '#3a3e48', pants: '#2a2a30' };
const RUN2 = { skin: '#f0c8a8', hair: '#a8865a', shirt: '#6a5a3a', pants: '#3a3a40' };
const RUN3 = { skin: '#f0c8a8', hair: '#1a1410', shirt: '#e8e4dc', pants: '#4a5a7a' };
const DET = { skin: '#e8c0a0', hair: '#2a2420', shirt: '#3a3a40', pants: '#2a2a30' };
const THREE_P = [{ skin: '#f4d3b5', hair: '#3a2418', shirt: '#c86a5a', pants: '#3a3a48', long: true }, { skin: '#e8c0a0', hair: '#1a1410', shirt: '#5a6a3a', pants: '#3a3a40' }, { skin: '#f4d3b5', hair: '#2a1e18', shirt: '#6a8ab0', pants: '#4a4a5a', long: true, skirt: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function cap(p, c = '#2a2a30') { const t = box(0.46, 0.12, 0.44, mat(c)); t.position.y = 0.52; p.userData.head.add(t); const b = box(0.4, 0.04, 0.22, mat(c)); b.position.set(0, 0.47, 0.3); p.userData.head.add(b); return p; }
function mask(p) { const m = box(0.3, 0.14, 0.02, mat('#f4f4f4')); m.position.set(0, 0.16, 0.2); p.userData.head.add(m); return p; }
function glasses(p) { for (const s of [-1, 1]) { const g = box(0.12, 0.08, 0.01, gl('#c8e0f0', 0.5)); g.position.set(s * 0.09, 0.27, 0.205); p.userData.head.add(g); } const br = box(0.32, 0.015, 0.01, mat('#2a2a2a')); br.position.set(0, 0.3, 0.205); p.userData.head.add(br); return p; }
function beard(p) { const b = box(0.36, 0.12, 0.04, mat('#3a2a1a')); b.position.set(0, 0.06, 0.19); p.userData.head.add(b); return p; }
function cop(x, z, ry) { const p = person({ skin: '#e8c0a0', hair: '#1a1410', shirt: '#2a3a5a', pants: '#2a2a3a' }, x, z, ry); const h = box(0.46, 0.14, 0.46, mat('#2a3a5a')); h.position.y = 0.52; p.userData.head.add(h); return p; }

// ---------- 1段目. 法廷（x=20）。高い壇と、その前に立つ灰色の服の男 → 夜の街、赤い光を回すパトカーと、懐中電灯で探す警官たち ----------
const AX = 20;
room(AX, 10, 9, '#a88a64', '#6a4a30', -6.4);
{ const bench = box(6, 1.4, 1.0, mat('#5a3a24')); bench.position.set(AX, 1.1, -5.4); qs.add(bench); const hi = box(6.4, 0.1, 1.2, mat('#4a2e1c')); hi.position.set(AX, 1.85, -5.4); qs.add(hi);
  for (let i = 0; i < 3; i++) { const ch = box(0.7, 1.4, 0.2, mat('#2a1a10')); ch.position.set(AX - 1.6 + i * 1.6, 2.4, -6.1); qs.add(ch); }
  for (let i = 0; i < 4; i++) { const pew = box(3.4, 0.5, 0.5, mat('#6a4a2a')); pew.position.set(AX + (i % 2 ? 2.4 : -2.4), 0.25, -0.6 + Math.floor(i / 2) * 1.2); qs.add(pew); }
  const rail = box(8, 0.8, 0.1, mat('#5a3a24')); rail.position.set(AX, 0.4, -1.4); qs.add(rail); }
const JUDGES1 = [-1.6, 0, 1.6].map(x => { const p = person({ skin: '#e8c0a0', hair: '#5a5a5a', shirt: '#14141a', pants: '#14141a' }, AX + x, -5.9, 0); p.position.y = 0.3; return p; });
const ACC1 = person({ skin: '#f0c8a8', hair: '#1a1410', shirt: '#6a6a70', pants: '#5a5a60' }, AX, -3.2, Math.PI);
const GUARDS1 = [-1.4, 1.4].map(x => cop(AX + x, -2.4, Math.PI));
const TL1 = new THREE.PointLight('#ffe8c0', 2.6, 12); TL1.position.set(AX, 4, -3); qs.add(TL1);
const NX = AX + 40;
{ const g = box(40, 0.04, 40, mat('#202228')); g.position.set(NX, 0.02, -10); qs.add(g); const rd = box(8, 0.03, 40, mat('#2a2c34')); rd.position.set(NX, 0.035, -10); qs.add(rd);
  for (let i = 0; i < 8; i++) { const h = 6 + R() * 8; const b = box(5, h, 5, mat(['#2a2e3a', '#323646'][i % 2])); b.position.set(NX + (i % 2 ? 8 : -8), h / 2, -2 - Math.floor(i / 2) * 7); qs.add(b);
    for (let k = 0; k < 4; k++) { const w = box(0.04, 0.6, 0.8, gl(R() < 0.5 ? '#ffd890' : '#2a2c34')); w.position.set(b.position.x + (i % 2 ? -2.52 : 2.52), 1.5 + k * 1.5, b.position.z - 1 + (k % 2) * 1.6); qs.add(w); } } }
const PC1 = []; for (let i = 0; i < 2; i++) { const g = new THREE.Group(); const b = box(1.8, 0.7, 4.2, mat('#f4f4f4')); b.position.y = 0.55; g.add(b); const lo = box(1.82, 0.36, 4.22, mat('#14141a')); lo.position.y = 0.4; g.add(lo); const c = box(1.6, 0.5, 2.0, mat('#f4f4f4')); c.position.set(0, 1.1, -0.2); g.add(c);
  const bar = box(1.0, 0.14, 0.3, mat('#2a2a2a')); bar.position.set(0, 1.42, -0.2); g.add(bar); const lr = box(0.4, 0.12, 0.28, gl('#ff2020')); lr.position.set(-0.28, 1.5, -0.2); g.add(lr); const lb = box(0.4, 0.12, 0.28, gl('#ff2020')); lb.position.set(0.28, 1.5, -0.2); g.add(lb); g.userData.l = [lr, lb];
  for (const a of [-1, 1]) for (const z of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12), mat('#121212')); wh.rotation.z = Math.PI / 2; wh.position.set(a * 0.9, 0.34, z * 1.4); g.add(wh); }
  g.position.set(NX + (i ? 2.2 : -2.0), 0, -8 - i * 5); g.rotation.y = i ? 0.5 : -0.3; qs.add(g); PC1.push(g); }
const RED1 = new THREE.PointLight('#ff2020', 0, 18); RED1.position.set(NX - 2, 2.2, -8); qs.add(RED1);
const COPS1 = [[-1, -4.6, 0.3], [1.4, -6, -0.4], [3.4, -10.4, -0.8]].map(([x, z, r]) => cop(NX + x, z, r + Math.PI));
const BEAMS1 = COPS1.map(() => { const b = new THREE.SpotLight('#fff6d8', 20, 12, 0.22, 0.4, 1.2); qs.add(b); qs.add(b.target); return b; });
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tArrest = tag('凶悪な事件で、逮捕された男', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tArrest);
const tEscape = tag('死刑判決のあと、脱走した', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tEscape);

// ---------- 2段目. 狭い部屋（x=100）。鏡の前で、帽子とマスクの男 → 鏡に映る、髪の色も服もちがう同じ背格好の男 ----------
const BX = 100;
room(BX, 6, 5, '#8a8478', '#4a4440', -3.4);
{ const mir = box(1.2, 1.6, 0.04, new THREE.MeshStandardMaterial({ color: '#b8c8d8', metalness: 0.9, roughness: 0.1 })); mir.position.set(BX, 1.7, -3.26); qs.add(mir); const fr = box(1.3, 1.7, 0.03, mat('#5a4a3a')); fr.position.set(BX, 1.7, -3.29); qs.add(fr);
  const sink = box(1.0, 0.2, 0.5, mat('#e8e8e8')); sink.position.set(BX, 0.9, -3.0); qs.add(sink); const lamp = box(0.8, 0.08, 0.1, gl('#fff0d0')); lamp.position.set(BX, 2.65, -3.2); qs.add(lamp);
  const sc = box(0.06, 0.2, 0.04, mat('#a8acb4')); sc.position.set(BX + 0.4, 1.01, -2.95); sc.rotation.z = 1.2; qs.add(sc); }
const MANA2 = mask(cap(person(RUN, BX, -1.2, Math.PI)));
const MANB2 = glasses(person(RUN2, BX, -1.2, Math.PI));
const ML2 = new THREE.PointLight('#fff0d0', 2.4, 6); ML2.position.set(BX, 2.4, -2.4); qs.add(ML2);
const tHide = tag('主人公は、逃げ続ける死刑囚', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tHide);
const tFace = tag('顔を変えながら、身をひそめる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tFace);

// ---------- 3段目. 夜行列車の窓辺（x=180）。窓の外を流れていく町の灯 → 3つの場所（工事の足場・小さな事務所・山あいの家）に立つ3人 ----------
const CX = 180;
{ const fl = box(3, 0.04, 14, mat('#4a4a54')); fl.position.set(CX, 0.03, -4); qs.add(fl);
  for (const s of [-1, 1]) { const w = box(0.1, 1.0, 14, mat('#6a6e78')); w.position.set(CX + s * 1.5, 0.5, -4); qs.add(w); const w2 = box(0.1, 0.8, 14, mat('#6a6e78')); w2.position.set(CX + s * 1.5, 2.6, -4); qs.add(w2); }
  const ce = box(3, 0.1, 14, mat('#8a8e98')); ce.position.set(CX, 3.0, -4); qs.add(ce);
  for (let i = 0; i < 4; i++) { const st = box(1.0, 0.5, 0.6, mat('#3a5a8a')); st.position.set(CX - 0.8, 0.45, -1 - i * 2.2); qs.add(st); const sb = box(1.0, 0.8, 0.12, mat('#3a5a8a')); sb.position.set(CX - 0.8, 0.95, -0.7 - i * 2.2); qs.add(sb); } }
const RIDE3 = cap(person(RUN, CX - 0.85, -3.2, -Math.PI / 2)); RIDE3.userData.legs.forEach(l => l.rotation.x = -1.5); RIDE3.position.y = -0.2; RIDE3.rotation.y = Math.PI / 2;
const LIGHTS3 = []; for (let i = 0; i < 40; i++) { const l = box(0.2 + R() * 0.3, 0.2 + R() * 0.3, 0.04, gl(['#ffd890', '#ffffff', '#ffb070'][i % 3])); l.rotation.y = Math.PI / 2; l.userData = { y: 0.6 + R() * 2.4, z: R() * 30, d: 4 + R() * 20 }; qs.add(l); LIGHTS3.push(l); }
const SPOTX = CX + 40;
const PLACES3 = [];
{ // 工事の足場
  const a = new THREE.Group(); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = box(0.08, 3, 0.08, mat('#8a8a8a')); p.position.set(-1 + i, 1.5, -0.5 + j); a.add(p); } for (let k = 0; k < 3; k++) { const pl = box(2.2, 0.06, 1.2, mat('#a88a4a')); pl.position.set(0, 0.9 + k, 0); a.add(pl); } a.position.set(SPOTX - 2.8, 0, -6); qs.add(a); PLACES3.push(a);
  // 小さな事務所（机とパソコン）
  const b = new THREE.Group(); const d = box(1.6, 0.06, 0.8, mat('#c8c0b0')); d.position.y = 0.8; b.add(d); const pc = box(0.6, 0.4, 0.04, gl('#5a9ad8')); pc.position.set(0, 1.1, -0.2); b.add(pc); const wl = box(2.4, 2.6, 0.1, mat('#d8d4cc')); wl.position.set(0, 1.3, -0.6); b.add(wl); b.position.set(SPOTX, 0, -6); qs.add(b); PLACES3.push(b);
  // 山あいの家（瓦屋根）
  const c = new THREE.Group(); const hs = box(2.2, 1.6, 1.8, mat('#c8b898')); hs.position.y = 0.8; c.add(hs); const rf = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.0, 4), mat('#4a4e58')); rf.rotation.y = Math.PI / 4; rf.position.y = 2.1; c.add(rf); const mt = new THREE.Mesh(new THREE.ConeGeometry(3, 4, 6), mat('#4a6a4a')); mt.position.set(0.6, 2, -3); c.add(mt); c.position.set(SPOTX + 2.8, 0, -6); qs.add(c); PLACES3.push(c); }
const MEET3 = THREE_P.map((o, i) => person(o, SPOTX - 2.8 + i * 2.8, -4.4, 0));
const GLOWS3 = MEET3.map((p, i) => { const l = new THREE.PointLight('#ffe8c0', 0, 5); l.position.set(SPOTX - 2.8 + i * 2.8, 3, -3); qs.add(l); return l; });
const tWander = tag('各地を、転々とする', { size: 48, w: 820, bg: '#14161c', sx: 1.9 }); qs.add(tWander);
const tThree = tag('行く先々で、3人と出会う', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tThree);

// ---------- 4段目. 取調室（x=260）。机をはさんで、コートの刑事 → 壁に並んだ3枚の似顔絵（帽子・ひげ・めがね）がすべてちがう顔 ----------
const DX = 260;
room(DX, 8, 6, '#9a968c', '#5a5850', -4);
{ const tb = box(1.6, 0.08, 0.9, mat('#8a8a90')); tb.position.set(DX, 0.85, -2.2); qs.add(tb); const lg = box(0.1, 0.85, 0.1, mat('#5a5a60')); lg.position.set(DX, 0.42, -2.2); qs.add(lg);
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.3, 12), mat('#2a2a2a')); lamp.position.set(DX, 2.6, -2.2); qs.add(lamp); const cord = box(0.02, 1.4, 0.02, mat('#2a2a2a')); cord.position.set(DX, 3.4, -2.2); qs.add(cord); }
const DET4 = person(DET, DX, -1.2, Math.PI); { const c = box(0.6, 1.0, 0.36, mat('#5a4a3a')); c.position.y = 0.95; DET4.add(c); } DET4.userData.legs.forEach(l => l.rotation.x = -1.5); DET4.position.y = -0.36;
const WIT4 = person(THREE_P[0], DX, -3.2, 0); WIT4.userData.legs.forEach(l => l.rotation.x = -1.5); WIT4.position.y = -0.36;
const LL4 = new THREE.SpotLight('#fff0d0', 24, 6, 0.6, 0.5, 1.2); LL4.position.set(DX, 2.5, -2.2); LL4.target.position.set(DX, 0.8, -2.2); qs.add(LL4); qs.add(LL4.target);
const BOARDX = DX + 40;
room(BOARDX, 8, 6, '#6a6a64', '#3a3a38', -4);
const SKETCH4 = []; { const looks = [(p) => mask(cap(p)), (p) => beard(p), (p) => glasses(p)]; const hairs = ['#1a1410', '#5a3a1a', '#a8865a'];
  for (let i = 0; i < 3; i++) { const fr = box(1.2, 1.7, 0.04, mat('#f0ece0')); fr.position.set(BOARDX - 1.4 + i * 1.4, 2.0, -3.86); qs.add(fr);
    const p = makePerson({ skin: '#e8c8a8', hair: hairs[i], shirt: '#8a8a8a', pants: '#8a8a8a' }); looks[i](p); p.scale.setScalar(0.8); p.position.set(BOARDX - 1.4 + i * 1.4, 0.8, -3.7); qs.add(p); SKETCH4.push(p); } }
const BL4 = new THREE.PointLight('#fff0d0', 2.4, 8); BL4.position.set(BOARDX, 3, -1.6); qs.add(BL4);
const tDet = tag('追うのは、ひとりの刑事', { size: 46, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tDet);
const tOther = tag('3人が見た男は、まるで別人', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tOther);

// ---------- 5段目. テレビ（x=340）2024 → 机の上に1冊の文庫本（表紙は無地）にスポット ----------
const EX = 340;
room(EX, 10, 8, '#d0c4b0', '#5a4434', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.6, 0.25, -4.8); qs.add(tvb); const desk = box(2.0, 0.08, 1.0, mat('#8a6a4a')); desk.position.set(EX + 2.2, 0.9, -4.4); qs.add(desk);
  for (const s of [-1, 1]) { const l = box(0.08, 0.9, 0.08, mat('#6a4a2a')); l.position.set(EX + 2.2 + s * 0.9, 0.45, -4.4); qs.add(l); } }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.6, 1.25, -4.9); qs.add(TV5);
const BOOK5 = new THREE.Group(); { const b = box(0.5, 0.1, 0.7, mat('#e8e0cc')); BOOK5.add(b); const sp = box(0.04, 0.1, 0.7, mat('#4a5a7a')); sp.position.x = -0.25; BOOK5.add(sp); const bd = box(0.5, 0.11, 0.14, mat('#c83a3a')); bd.position.z = 0.22; BOOK5.add(bd); } BOOK5.position.set(EX + 2.2, 0.99, -4.4); BOOK5.rotation.y = 0.3; qs.add(BOOK5);
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.6, -1.2, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.6, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.SpotLight('#ffe8a0', 0, 5, 0.35, 0.5, 1); SP5.position.set(EX + 2.2, 2.8, -3.6); SP5.target.position.set(EX + 2.2, 0.95, -4.4); qs.add(SP5); qs.add(SP5.target);
const N24 = tag('2024', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N24);
const t2024 = tag('2024年の、日本映画', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(t2024);
const tNovel = tag('原作は、同じ名前の小説', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tNovel);

// ---------- 6段目. 決め手（x=420）。壁の日めくりが次々にめくれ、数字の札が 343 まで増える → 暗い部屋に、文字の入らない2つの空き札 ----------
const FX = 420;
room(FX, 8, 6, '#3a3e48', '#22242a', -4);
const CAL6 = box(1.0, 1.3, 0.04, mat('#f4f0e8')); CAL6.position.set(FX - 1.6, 2.2, -3.86); qs.add(CAL6);
const PAGES6 = []; for (let i = 0; i < 8; i++) { const p = box(1.0, 1.0, 0.01, mat('#f4f0e8')); p.position.set(FX - 1.6, 2.05, -3.83 + i * 0.002); qs.add(p); PAGES6.push(p); }
const CALTOP6 = box(1.04, 0.3, 0.05, mat('#c83a3a')); CALTOP6.position.set(FX - 1.6, 2.72, -3.83); qs.add(CALTOP6);
const N343 = tag('343', { size: 120, w: 420, h: 180, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N343);
const BOX6 = [0, 1].map(i => { const b = tag('?', { size: 90, w: 150, h: 150, bg: i ? '#e6b450' : '#e24050', color: '#14161c', sx: 0.42 }); qs.add(b); return b; });
const RL6 = new THREE.PointLight('#ffe0b0', 2.6, 8); RL6.position.set(FX, 3, -1.6); qs.add(RL6);
const tDays = tag('逃げ続けた、343日間', { size: 48, w: 820, bg: '#14161c', sx: 1.9 }); qs.add(tDays);
const tKanji = tag('タイトルは、漢字2文字', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(tKanji);

// ---------- shots ----------
const ALL = [tArrest, tEscape, tHide, tFace, tWander, tThree, tDet, tOther, t2024, tNovel, tDays, tKanji, Q1, N24, N343, ...BOX6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); RED1.intensity = 0; SP5.intensity = 0; GLOWS3.forEach(l => l.intensity = 0); }

function shotCourt(t, quiz = 0) { // 1段目 0〜9：凶悪な事件で、逮捕された男。死刑判決のあと、脱走した（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 6.4 : t;
  if (k < 4.4) { S.aim(AX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.5; S.darken(0.3, '#0a0806');
    ACC1.userData.head.rotation.x = 0.2; JUDGES1[1].userData.head.rotation.x = 0.15;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(2.4, 2.1, u), lerp(2.5, 2.4, u), lerp(0.8, 0.2, u), AX - 0.2, 1.4, -4.4, 56);
    pin(Q1, 0.25, 3.4, 0.6); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(NX, -6); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#04060e');
    const on = Math.floor(c * 4) % 2; RED1.intensity = on ? 14 : 4; PC1.forEach(p => { p.userData.l[0].material.color.set(on ? '#ff2020' : '#401010'); p.userData.l[1].material.color.set(on ? '#401010' : '#ff2020'); });
    COPS1.forEach((p, i) => { p.userData.arms[1].rotation.x = -1.4; p.rotation.y = Math.PI + Math.sin(c * 1.2 + i * 2) * 0.6;
      const b = BEAMS1[i]; b.position.set(p.position.x, 1.3, p.position.z); const a = p.rotation.y; b.target.position.set(p.position.x + Math.sin(a) * 6, 0, p.position.z + Math.cos(a) * 6); });
    const v = ease(clamp(c / 4.6)); look(NX + lerp(-0.4, 0.2, v), lerp(1.8, 1.7, v), lerp(1.6, 0.8, v), NX + 0.6, 1.0, -8, 56); if (quiz) { pin(Q1, 0.25, 3.4, 0.6); Q1.userData.pop(1); } }
  pin(tArrest, 1.05); pin(tEscape, 1.05);
  if (!quiz) { tArrest.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tArrest.visible = false; tEscape.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotMirror(t) { // 2段目 9〜17：主人公は、逃げ続ける死刑囚。顔を変えながら、身をひそめる
  base(); lift(0); S.aim(BX, -2); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.6, '#06080e');
  const late = t > 4.3; MANA2.visible = !late; MANB2.visible = late;
  const P = late ? MANB2 : MANA2; P.userData.head.rotation.x = 0.05; P.userData.arms[1].rotation.x = late ? -0.3 : -2.0;
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(0.9, 0.8, u), lerp(1.8, 1.75, u), lerp(-3.0, -3.1, u), BX, 1.45, -1.2, 64); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-0.9, -0.8, v), lerp(1.8, 1.75, v), lerp(-3.0, -3.1, v), BX, 1.45, -1.2, 64); }
  pin(tHide, 1.05); pin(tFace, 1.05);
  tHide.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHide.visible = false; tFace.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTrain(t) { // 3段目 17〜25：各地を、転々とする。行く先々で、3人と出会う
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.85, '#04060e');
    LIGHTS3.forEach(l => { const d = l.userData; l.position.set(CX - 1.6 - d.d, d.y, -16 + ((d.z + t * 9) % 30)); });
    RIDE3.userData.head.rotation.y = -0.6;
    const u = ease(t / 4.3); look(CX + lerp(1.3, 1.2, u), lerp(1.5, 1.45, u), lerp(-2.6, -2.9, u), CX - 1.2, 1.3, -3.3, 60); }
  else { const c = t - 4.3; S.aim(SPOTX, -5); S.hemi.intensity = 0.9; S.key.intensity = 0.6; qs.background.set('#8aa0b8'); qs.fog.color.set('#8aa0b8');
    MEET3.forEach((p, i) => { p.visible = c > i * 0.5; GLOWS3[i].intensity = c > i * 0.5 ? 3 : 0; p.userData.head.rotation.y = Math.sin(c + i) * 0.2; });
    const v = ease(clamp(c / 3.7)); look(SPOTX, lerp(2.8, 2.6, v), lerp(8.4, 7.6, v), SPOTX, 1.3, -5, 58); }
  pin(tWander, 1.05); pin(tThree, 1.05);
  tWander.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWander.visible = false; tThree.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDetective(t) { // 4段目 25〜33：追うのは、ひとりの刑事。3人が見た男は、まるで別人
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -2); S.hemi.intensity = 0.3; S.key.intensity = 0.15; S.darken(0.85, '#04060e');
    DET4.userData.arms.forEach(a => a.rotation.x = -1.0); DET4.userData.head.rotation.x = 0.1; WIT4.userData.head.rotation.x = 0.2;
    const u = ease(t / 4.3); look(DX + 3.8, lerp(1.8, 1.7, u), lerp(-2.0, -2.2, u), DX, 1.1, -2.2, 64); }
  else { const c = t - 4.3; S.aim(BOARDX, -2); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.5, '#06080e');
    SKETCH4.forEach((p, i) => p.visible = c > i * 0.4);
    const v = ease(clamp(c / 3.7)); look(BOARDX, 2.0, lerp(4.0, 3.4, v), BOARDX, 1.9, -3.8, 56); }
  pin(tDet, 1.05); pin(tOther, 1.05);
  tDet.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDet.visible = false; tOther.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2024年の、日本映画。原作は、同じ名前の小説
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.5, 0.55 + Math.sin(t * 3.1) * 0.06);
  N24.position.set(EX - 1.6, 1.3, -4.6); N24.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N24.visible = false;
  SP5.intensity = t > 4.5 ? 28 : 0;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.2, 0.0, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.4, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(2.0, 2.1, v), lerp(2.2, 2.0, v), lerp(-2.2, -2.8, v), EX + 2.2, 0.95, -4.4, 52); }
  pin(t2024, 1.05); pin(tNovel, 1.05);
  t2024.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2024.visible = false; tNovel.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：逃げ続けた、343日間。タイトルは、漢字2文字
  base(); lift(0); S.aim(FX, -2); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.6, '#06080e');
  const late = t > 3.4;
  PAGES6.forEach((p, i) => { const f = clamp((t - 0.4 - i * 0.3) / 0.25); p.visible = !late; p.rotation.x = -f * 2.6; p.position.y = 2.55 - Math.cos(f * 2.6) * 0.5; p.position.z = -3.83 + Math.sin(f * 2.6) * 0.5; });
  CAL6.visible = CALTOP6.visible = !late;
  if (!late) { N343.position.set(FX - 0.1, 2.3, -3.4); N343.userData.pop((t - 1.6) / 0.3);
    const u = ease(t / 3.4); look(FX + lerp(-0.9, -0.8, u), lerp(2.2, 2.1, u), lerp(2.0, 1.6, u), FX - 0.9, 2.1, -3.8, 56); }
  else { const c = t - 3.4; BOX6.forEach((b, i) => { b.position.set(FX - 0.5 + i * 1.0, 2.0, -3.4); b.userData.pop((c - 0.3 - i * 0.25) / 0.3); });
    look(FX, 2.0, 1.4, FX, 1.9, -3.6, 56); }
  pin(tDays, 1.05); pin(tKanji, 1.05);
  if (!late) tDays.userData.pop((t - 0.3) / 0.35); else tKanji.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜の捜索に戻る）
  shotCourt(6.4, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCourt(t, 0) },
  { a: 9, b: 17, f: shotMirror },
  { a: 17, b: 25, f: shotTrain },
  { a: 25, b: 33, f: shotDetective },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '凶悪な事件で、<br>逮捕された男。'],
  [4.6, 9.0, '死刑判決のあと、<br>脱走した。'],
  [9.2, 13.2, '主人公は、<br>逃げ続ける死刑囚。'],
  [13.2, 17.0, '顔を変えながら、<br>身をひそめる。'],
  [17.2, 21.0, '各地を、<br>転々とする。'],
  [21.0, 25.0, '行く先々で、<br>3人と出会う。'],
  [25.2, 29.0, '追うのは、<br>ひとりの刑事。'],
  [29.0, 33.0, '3人が見た男は、<br>まるで別人。'],
  [33.2, 37.4, '2024年の、<br>日本映画。'],
  [37.4, 41.8, '原作は、<br>同じ名前の小説。'],
  [42.2, 45.6, '逃げ続けた、<br>343日間。'],
  [45.6, 49.0, 'タイトルは、<br>漢字2文字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>正体。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q229', v2: true, answer: '正体',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 22910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'drone', 0.4], [4.4, 'whoosh'], [4.8, 'alarm', 0.4], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [25.8, 'buzz', 0.3], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [42.6, 'meter', 0.5], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '正体': 'しょうたい', '凶悪な事件': 'きょうあくなじけん', '逮捕された男': 'たいほされたおとこ', '死刑判決のあと': 'しけいはんけつのあと', '脱走した': 'だっそうした', '主人公': 'しゅじんこう', '逃げ続ける死刑囚': 'にげつづける、しけいしゅう', '顔を変えながら': 'かおをかえながら', '身をひそめる': 'みをひそめる', '各地を': 'かくちを', '転々とする': 'てんてんとする', '行く先々': 'いくさきざき', '3人と出会う': 'さんにんとであう', '追うのは': 'おうのは', 'ひとりの刑事': 'ひとりのけいじ', '3人が見た男': 'さんにんがみたおとこ', 'まるで別人': 'まるでべつじん', '2024年': 'にせんにじゅうよねん', '日本映画': 'にほんえいが', '原作': 'げんさく', '同じ名前の小説': 'おなじなまえのしょうせつ', '逃げ続けた': 'にげつづけた', '343日間': 'さんびゃくよんじゅうさんにちかん', '漢字2文字': 'かんじにもじ', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n凶悪な事件で、逮捕された男。死刑判決のあと、脱走した。主人公は、逃げ続ける死刑囚。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', '邦画', '映画好き', 'サスペンス'],
  },
});
applyQuizCards({ answer: '正体', info: 'Netflix｜映画・120分', answerSize: 160 });
