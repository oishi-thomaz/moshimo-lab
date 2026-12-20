import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #265 そして、バトンは渡された（映画・日本・2021年10月29日公開・137分。Prime Video・U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/soshite-batonhadu-sareta（定額：Amazon Prime Video・Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/96434/vod（Prime Video・U-NEXT・Hulu 見放題）で2026/12/20確認。
//   Filmarks 3.9・レビュー112,272件 filmarks.com/movies/96434）
// 確かめた事実（2026/12/20）：
//   ・Filmarks の作品ページのあらすじ：血の繋がらない親の間をリレーされ、4回も苗字が変わった森宮優子。わけあって料理上手な義理の父親、森宮さんと二人暮らし。
//     今は卒業式でピアノを弾く『旅立ちの日に』を猛特訓中。将来のこと恋のこと友達のこと、うまくいかないことばかり…（上映日 2021年10月29日・日本・137分・ドラマ）
//   ・ja.wikipedia.org そして、バトンは渡された：瀬尾まいこの小説（2018年）。2019年に本屋大賞を受賞。3人の父、2人の母、血の繋がらない親の間を「リレー」され、
//     現在は3人目の父親と暮らす高校生の主人公。映画は2021年10月29日公開・監督 前田哲・主演 永野芽郁。
//     映画のあらすじ：泣きたい場面でも無駄に笑顔を振りまく優子は、クラスでも浮いた存在。技術不足にも拘わらず、卒業式の合唱のピアノ奏者を押し付けられる
// 構成（ヒント6段）：1 卒業式を前に、ピアノを猛特訓中・でも、何度弾いても手が止まる → 2 主人公は、苗字が4回変わった女子高生・今は、義理の父と二人暮らし
//   → 3 父は、料理上手でいつも明るい・娘は、泣きたい時ほど笑ってしまう → 4 血のつながらない親たちの間で育った・3人の父と、2人の母
//   → 5 2021年の、日本映画・原作は、本屋大賞に選ばれた小説 → 6 決め手：親から親へ、リレーのように手渡されてきた・タイトルは、リレーで手渡すあの棒
// もう一つの家族の物語と、2つの物語のつながり（どんでん返し）・結末は言わない。人物の名前・曲名は出さない。表札・本の表紙は文字なし。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人は汎用の3D
const S = quizStage({ bg: '#2a2430', floor: '#4a4048', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(26510);

const GIRL = { skin: '#f4d0b8', hair: '#3a2418', shirt: '#f4f4f4', pants: '#2a3450', long: true, skirt: true };
const DAD = { skin: '#f0c8a8', hair: '#2a2018', shirt: '#7a9ac0', pants: '#4a4a52' };
const PARENTS = [
  { skin: '#e8c0a0', hair: '#1a1410', shirt: '#8a6a4a', pants: '#3a3a40' },
  { skin: '#f4d0b8', hair: '#6a3a2a', shirt: '#e86a8a', pants: '#f0e0e8', long: true, skirt: true },
  { skin: '#e8c0a0', hair: '#c8c8c8', shirt: '#2a2a34', pants: '#2a2a34', tie: true },
  { skin: '#f0c8a8', hair: '#2a2018', shirt: '#7a9ac0', pants: '#4a4a52' },
  { skin: '#f4d0b8', hair: '#3a2a1a', shirt: '#e8c86a', pants: '#6a5a4a', long: true, skirt: true },
];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function piano() { const g = new THREE.Group(); const body = box(1.6, 1.2, 0.6, mat('#121216')); body.position.y = 0.6; g.add(body);
  const top = box(1.64, 0.06, 0.64, mat('#1e1e24')); top.position.y = 1.23; g.add(top);
  const kb = box(1.4, 0.06, 0.26, mat('#f4f4f0')); kb.position.set(0, 0.76, 0.4); g.add(kb);
  for (let i = 0; i < 14; i++) { if ([2, 6, 9, 13].includes(i)) continue; const k = box(0.05, 0.05, 0.14, mat('#121216')); k.position.set(-0.65 + i * 0.1, 0.81, 0.34); g.add(k); }
  const st = box(0.6, 0.4, 0.04, mat('#f4f0e4')); st.position.set(0, 1.0, 0.3); st.rotation.x = -0.25; g.add(st);
  qs.add(g); return g; }
function baton(col = '#e8c030') { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 16), mat(col)); b.rotation.z = Math.PI / 2; qs.add(b); return b; }

// ---------- 1段目. 夕方の音楽室（x=20）。ピアノを弾く女子高生 → 指が止まり、うつむく ----------
const AX = 20;
room(AX, 10, 8, '#e8dcc8', '#a8805a', -5);
{ for (let i = 0; i < 3; i++) { const w = box(1.6, 1.8, 0.05, gl('#ffc890')); w.position.set(AX - 3 + i * 3, 2.6, -4.88); qs.add(w); }
  const L = new THREE.PointLight('#ffb070', 2.0, 10); L.position.set(AX, 3, -3.5); qs.add(L);
  for (let i = 0; i < 6; i++) { const ch = box(0.4, 0.45, 0.4, mat('#8a6a4a')); ch.position.set(AX - 3 + (i % 3) * 1.2, 0.22, 0.6 + Math.floor(i / 3) * 1.0); qs.add(ch); } }
const PIANO1 = piano(); PIANO1.position.set(AX, 0, -3.6);
const GIRL1 = person(GIRL, AX, -2.55, Math.PI); sit(GIRL1, -0.2);
{ const bench = box(0.8, 0.45, 0.35, mat('#2a2a30')); bench.position.set(AX, 0.22, -2.55); qs.add(bench); }
const NOTES1 = []; for (let i = 0; i < 4; i++) { const t = tag(['♪', '♫'][i % 2], { size: 70, w: 120, h: 120, bg: 'rgba(0,0,0,0)', color: '#e6b450', sx: 0.32 }); t.userData.p = i / 4; qs.add(t); NOTES1.push(t); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tPrac = tag('卒業式を前に、ピアノを猛特訓中', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tPrac);
const tStop = tag('でも、何度弾いても手が止まる', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tStop);

// ---------- 2段目. 玄関の表札（x=100）：無地の札が4回入れ替わる → 夜の家の前（x=130）、女子高生と父が並んで帰る ----------
const BX = 100;
{ const wall = box(10, 6, 0.3, mat('#d8ccb8')); wall.position.set(BX, 3, -3.2); qs.add(wall); const door = box(1.4, 2.4, 0.08, mat('#7a5a3a')); door.position.set(BX - 1.6, 1.2, -3.0); qs.add(door);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), gl('#ffe0a0')); lamp.position.set(BX - 0.4, 2.3, -2.9); qs.add(lamp); }
const PLATE_COLS = ['#c8a878', '#8ab0d0', '#d8d0c0', '#a8c890'];
const PLATES2 = PLATE_COLS.map(c => { const p = box(1.3, 0.5, 0.08, mat(c)); p.position.set(BX + 0.4, 1.75, -2.96); qs.add(p); return p; });
const CNT2 = tag('1', { size: 80, w: 150, h: 150, bg: '#e24050', sx: 0.5 }); qs.add(CNT2);
const HX = BX + 30;
{ const g = box(20, 0.04, 14, mat('#4a4a52')); g.position.set(HX, 0.02, -5); qs.add(g);
  const house = box(6, 4, 4, mat('#c8b8a0')); house.position.set(HX, 2, -9); qs.add(house); const roof = box(6.6, 0.4, 4.6, mat('#5a3a3a')); roof.position.set(HX, 4.2, -9); qs.add(roof);
  for (const s of [-1, 1]) { const w = box(1.0, 1.0, 0.05, gl('#ffd890')); w.position.set(HX + s * 1.6, 2.4, -6.97); qs.add(w); }
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 8), mat('#6a6a70')); p.position.set(HX - 7 + i * 4.6, 1.5, -3.6); qs.add(p); const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), gl('#fff0c0')); l.position.set(HX - 7 + i * 4.6, 3.05, -3.6); qs.add(l); } }
const GIRL2 = person(GIRL, HX, -4.5, Math.PI / 2);
const DAD2 = person(DAD, HX, -5.3, Math.PI / 2);
const tWho = tag('主人公は、苗字が4回変わった女子高生', { size: 36, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tWho);
const tDad = tag('今は、義理の父と二人暮らし', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(tDad);

// ---------- 3段目. 朝の台所（x=180）、エプロンの父が料理を並べる → 教室（x=210）、ひとりだけ笑顔の女子高生 ----------
const CX = 180;
room(CX, 9, 7, '#f0e8d8', '#c8a878', -5);
{ const ct = box(4, 0.9, 0.7, mat('#e8e4dc')); ct.position.set(CX, 0.45, -4.3); qs.add(ct); const tb = box(2.0, 0.08, 1.1, mat('#b88a5a')); tb.position.set(CX, 0.78, -1.9); qs.add(tb);
  for (const s of [-1, 1]) for (const z of [-1, 1]) { const lg = box(0.08, 0.76, 0.08, mat('#8a6a4a')); lg.position.set(CX + s * 0.9, 0.38, -1.9 + z * 0.45); qs.add(lg); } }
const DAD3 = person(DAD, CX + 0.4, -3.6, 0);
{ const ap = box(0.44, 0.7, 0.03, mat('#e86a4a')); ap.position.set(0, 1.0, 0.15); DAD3.add(ap); }
const DISH3 = []; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.04, 18), mat('#f8f8f4')); g.add(pl);
  const food = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), mat(['#e8a040', '#6ab04a', '#f0d060', '#c8603a', '#f4e8d0'][i])); food.scale.y = 0.55; food.position.y = 0.06; g.add(food);
  g.position.set(CX - 0.8 + i * 0.4, 0.84, -1.9 + (i % 2 ? 0.25 : -0.25)); qs.add(g); DISH3.push(g); }
const STEAM3 = []; for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), gl('#ffffff', 0.5)); qs.add(s); STEAM3.push(s); }
const KX = CX + 30;
room(KX, 10, 8, '#e0e4e8', '#b89a6a', -5);
{ const bb = box(4.4, 1.6, 0.05, mat('#2e4a3a')); bb.position.set(KX, 2.4, -4.88); qs.add(bb); }
const DESK3 = []; const MATES3 = [];
for (let i = 0; i < 6; i++) { const x = KX - 2.4 + (i % 3) * 2.4, z = -2.6 + Math.floor(i / 3) * 1.8; const d = box(0.8, 0.06, 0.5, mat('#c8a878')); d.position.set(x, 0.74, z); qs.add(d); DESK3.push(d);
  if (i !== 4) { const m = person({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: '#1a1410', shirt: '#f4f4f4', pants: '#2a3450', long: i % 2 === 1, skirt: i % 2 === 1 }, x, z + 0.45, Math.PI); sit(m, -0.1); MATES3.push(m); } }
const GIRL3 = person(GIRL, KX, -0.35, Math.PI); sit(GIRL3, -0.1);
const RAIN3 = []; for (let i = 0; i < 4; i++) { const t = tag('…', { size: 60, w: 110, h: 90, bg: 'rgba(40,60,90,.75)', sx: 0.34 }); qs.add(t); RAIN3.push(t); }
const SMILE3 = tag('^ ^', { size: 54, w: 160, h: 100, bg: '#ffd84a', color: '#14161c', sx: 0.42 }); qs.add(SMILE3);
const tCook = tag('父は、料理上手でいつも明るい', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tCook);
const tSmile = tag('娘は、泣きたい時ほど笑ってしまう', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tSmile);

// ---------- 4段目. 光の通り道（x=260）：大人5人が並び、少女が1人ずつ手を引かれて渡っていく → 3人の父と2人の母 ----------
const DX = 260;
{ const fl = box(16, 0.04, 6, mat('#3a3448')); fl.position.set(DX, 0.03, -3); qs.add(fl); const wall = box(16, 7, 0.2, mat('#241e30')); wall.position.set(DX, 3.5, -5.6); qs.add(wall);
  const path = box(13, 0.02, 0.8, gl('#f4e0a0', 0.6)); path.position.set(DX, 0.06, -2.4); qs.add(path); }
const PAR4 = PARENTS.map((o, i) => person(o, DX - 5 + i * 2.5, -3.4, 0));
const KID4 = person({ skin: '#f4d0b8', hair: '#3a2418', shirt: '#f0a0b8', pants: '#f0a0b8', long: true, skirt: true, scale: 0.62 }, DX - 5, -2.4, Math.PI / 2);
const SPOT4 = new THREE.PointLight('#ffe0a0', 3, 5); qs.add(SPOT4);
const FAM4 = [0, 1, 2, 3, 4].map(i => { const t = tag(i < 3 ? '父' : '母', { size: 60, w: 130, h: 120, bg: i < 3 ? '#2e6ab0' : '#e24050', sx: 0.36 }); qs.add(t); return t; });
const tBlood = tag('血のつながらない親たちの間で育った', { size: 36, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tBlood);
const tFive = tag('3人の父と、2人の母', { size: 48, w: 860, bg: '#e24050', sx: 1.85 }); qs.add(tFive);

// ---------- 5段目. 夜の部屋（x=340）テレビ 2021 → 本屋（x=370）、金の印がついた1冊の小説（表紙は無地） ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#9a6a8a', pants: '#5a5a6a', long: true }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N21 = tag('2021', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N21);
const SX = EX + 30;
room(SX, 10, 7, '#e8dcc4', '#8a6a4a', -5);
{ for (let r = 0; r < 3; r++) { const sh = box(7, 0.08, 0.6, mat('#7a5a3a')); sh.position.set(SX, 0.9 + r * 0.9, -4.5); qs.add(sh);
    for (let i = 0; i < 22; i++) { const h = 0.5 + R() * 0.25; const b = box(0.24, h, 0.4, mat(['#c84a4a', '#4a7ac8', '#e8c84a', '#5aa86a', '#e8e0d0'][Math.floor(R() * 5)])); b.position.set(SX - 3.2 + i * 0.3, 0.94 + r * 0.9 + h / 2, -4.5); qs.add(b); } }
  const tb = box(2.4, 0.9, 1.2, mat('#6a4a2a')); tb.position.set(SX, 0.45, -2.2); qs.add(tb); }
const BOOK5 = new THREE.Group(); { const c = box(0.9, 1.25, 0.16, mat('#8ab8d8')); BOOK5.add(c); const band = box(0.92, 0.3, 0.17, mat('#e8a0a8')); band.position.y = -0.4; BOOK5.add(band);
  const medal = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 24), mat('#f0c030')); medal.rotation.x = Math.PI / 2; medal.position.set(0.24, 0.36, 0.1); BOOK5.add(medal);
  for (const s of [-1, 1]) { const rb = box(0.06, 0.18, 0.02, mat('#d83a3a')); rb.position.set(0.24 + s * 0.05, 0.18, 0.1); rb.rotation.z = s * 0.3; BOOK5.add(rb); } }
BOOK5.position.set(SX, 1.6, -2.0); qs.add(BOOK5);
const tYear = tag('2021年の、日本映画', { size: 46, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tYear);
const tBook = tag('原作は、本屋大賞に選ばれた小説', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tBook);

// ---------- 6段目. 決め手（x=420）。手から手へ渡っていく、金色の棒 → スタジアムのトラック（x=450）、バトンパス ----------
const FX = 420;
{ const wall = box(14, 8, 0.2, mat('#241a2a')); wall.position.set(FX, 4, -4.2); qs.add(wall); }
const HANDS6 = PARENTS.map((o, i) => person(o, FX - 4 + i * 2, -3.0, 0));
const BAT6 = baton();
const TX = FX + 30;
{ const tr = box(24, 0.04, 6, mat('#c8503a')); tr.position.set(TX, 0.03, -3.5); qs.add(tr);
  for (let i = 0; i < 4; i++) { const ln = box(24, 0.02, 0.06, mat('#f4f4f4')); ln.position.set(TX, 0.06, -5.6 + i * 1.4); qs.add(ln); }
  const stand = box(24, 3, 2, mat('#4a5a6a')); stand.position.set(TX, 1.5, -8.5); qs.add(stand); }
const RUN6 = [person({ skin: '#e8c0a0', hair: '#1a1410', shirt: '#2e6ab0', pants: '#2e6ab0' }, TX - 3, -3.5, Math.PI / 2), person(GIRL, TX, -3.5, Math.PI / 2)];
const BAT6B = baton();
const tRelay = tag('親から親へ、リレーのように手渡されてきた', { size: 33, w: 1040, bg: '#14161c', sx: 2.25 }); qs.add(tRelay);
const tTitle = tag('タイトルは、リレーで手渡すあの棒', { size: 37, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tPrac, tStop, tWho, tDad, tCook, tSmile, tBlood, tFive, tYear, tBook, tRelay, tTitle, Q1, CNT2, SMILE3, N21, ...NOTES1, ...RAIN3, ...FAM4];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotPiano(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.2, '#3a2010');
  const k = quiz ? 3.0 : t;
  const playing = k < 4.4;
  GIRL1.userData.arms.forEach((a, i) => { a.rotation.x = playing ? -1.1 + Math.sin(k * 9 + i * 2) * 0.12 : -0.5; a.rotation.z = 0; });
  GIRL1.userData.head.rotation.x = playing ? 0.15 : 0.55;
  NOTES1.forEach((n, i) => { if (!playing) { n.visible = false; return; } const kk = (k * 0.45 + n.userData.p) % 1; n.position.set(AX + Math.sin(kk * 6 + i) * 0.5, 1.6 + kk * 1.2, -3.2); n.userData.pop(1); n.scale.multiplyScalar(1 - kk * 0.3); });
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(2.6, 2.2, u), lerp(2.0, 1.9, u), lerp(0.6, 0.0, u), AX, 1.1, -3.2, 56); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX - lerp(1.4, 1.2, v), lerp(1.5, 1.45, v), lerp(-1.0, -1.4, v), AX, 1.2, -2.6, 50); }
  pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.2 ? (k - 2.2) / 0.3 : 0));
  pin(tPrac, 1.05); pin(tStop, 1.05);
  if (!quiz) { tPrac.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tPrac.visible = false; tStop.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotName(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 1.1; S.key.intensity = 1.0; qs.background.set('#a8c0d8'); qs.fog.color.set('#a8c0d8');
    const idx = Math.min(3, Math.floor(t / 0.95)); PLATES2.forEach((p, i) => { p.visible = i === idx; p.rotation.y = i === idx ? Math.max(0, 1 - ((t / 0.95) % 1) * 4) * 1.5 : 0; });
    CNT2.position.set(BX + 1.3, 2.35, -2.8); CNT2.userData.pop(1); CNT2.userData.label = String(idx + 1);
    CNT2.visible = true;
    look(BX + 0.3, 1.8, lerp(1.4, 1.0, ease(t / 4.3)), BX + 0.3, 1.8, -3, 54); }
  else { const c = t - 4.3; S.aim(HX, -5); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.75, '#0a0c18');
    PLATES2.forEach(p => p.visible = false); CNT2.visible = false;
    const x = HX - 4 + c * 1.1; [GIRL2, DAD2].forEach((p, i) => { p.position.x = x; poseWalk(p, c * 7 + i, 1); });
    GIRL2.userData.head.rotation.y = 0.3; DAD2.userData.head.rotation.y = -0.3;
    look(x + 2.6, 1.8, -0.4, x, 1.2, -4.9, 56); }
  pin(tWho, 1.05); pin(tDad, 1.05);
  tWho.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tWho.visible = false; tDad.userData.pop((t - 4.3) / 0.35);
  return qs;
}
// 表札の番号は数字の札を4枚作って出し分ける（textSprite は作り直さない）
const CNTS2 = ['1', '2', '3', '4'].map(s => { const t = tag(s, { size: 80, w: 150, h: 150, bg: '#e24050', sx: 0.5 }); qs.add(t); return t; });
ALL.push(...CNTS2);
const _shotName = shotName;
function shotName2(t) { _shotName(t); CNT2.visible = false; CNTS2.forEach(x => x.visible = false);
  if (t < 4.3) { const idx = Math.min(3, Math.floor(t / 0.95)); const c = CNTS2[idx]; c.position.set(BX + 0.4, 2.45, -2.8); c.userData.pop(((t / 0.95) % 1) / 0.25 + (idx === 3 && t > 3.8 ? 1 : 0)); }
  return qs; }
function shotHome(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.1; qs.background.set('#f0e0c0'); qs.fog.color.set('#f0e0c0');
    DAD3.userData.arms.forEach((a, i) => a.rotation.x = -0.9 + Math.sin(t * 4 + i * 2) * 0.25); DAD3.userData.head.rotation.z = Math.sin(t * 2.5) * 0.12;
    DISH3.forEach((d, i) => { d.visible = t > 0.4 + i * 0.5; d.scale.setScalar(Math.min(1, Math.max(0.01, (t - 0.4 - i * 0.5) * 4))); });
    STEAM3.forEach((s, i) => { const k = (t * 0.6 + i / 4) % 1; s.position.set(CX - 0.6 + i * 0.4, 1.0 + k * 0.8, -1.9); s.material.opacity = 0.5 * (1 - k); });
    const u = ease(t / 4.3); look(CX + lerp(2.6, 2.2, u), lerp(2.4, 2.3, u), lerp(1.4, 1.0, u), CX, 1.0, -2.6, 56); }
  else { const c = t - 4.3; S.aim(KX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#20283a');
    MATES3.forEach((m, i) => { m.userData.head.rotation.y = Math.sin(c * 1.2 + i) * 0.3; });
    GIRL3.userData.head.rotation.x = -0.05;
    RAIN3.forEach((r, i) => { r.position.set(KX - 2.4 + (i % 2) * 4.8, 2.1 + Math.floor(i / 2) * 0.1, -2.4 + Math.floor(i / 2) * 1.8); r.userData.pop((c - 0.3 - i * 0.15) / 0.3); });
    SMILE3.position.set(KX + 0.5, 1.8, -0.5); SMILE3.userData.pop((c - 1.0) / 0.3);
    const v = ease(clamp(c / 3.7)); look(KX + lerp(0.9, 0.6, v), lerp(1.9, 1.8, v), lerp(-3.4, -2.8, v), KX, 1.2, -0.35, 56); }
  pin(tCook, 1.05); pin(tSmile, 1.05);
  tCook.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tCook.visible = false; tSmile.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotParents(t) { // 4段目 25〜33
  base(); lift(0); S.aim(DX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.5, '#0c0812');
  const p = clamp(t / 7.2) * 4; const seg = Math.min(3, Math.floor(p)); const f = p - seg;
  const kx = lerp(DX - 5 + seg * 2.5, DX - 5 + (seg + 1) * 2.5, ease(f)); KID4.position.set(kx, 0, -2.4); poseWalk(KID4, t * 9, 1);
  PAR4.forEach((pp, i) => { pp.userData.arms[0].rotation.x = Math.abs(i - p) < 0.7 ? -0.8 : 0; pp.userData.head.rotation.x = 0.25; });
  SPOT4.position.set(kx, 2.6, -2.2);
  FAM4.forEach((x, i) => { x.position.set(DX - 5 + i * 2.5, 2.45, -3.4); if (t > 4.3) x.userData.pop((t - 4.4 - i * 0.2) / 0.3); });
  if (t < 4.3) look(kx + 0.4, 1.4, 0.4, kx, 0.9, -2.8, 56); else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX, lerp(2.0, 1.9, v), lerp(4.4, 4.0, v), DX, 1.3, -3.2, 64); }
  pin(tBlood, 1.05); pin(tFive, 1.05);
  tBlood.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tBlood.visible = false; tFive.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N21.position.set(EX, 1.3, -4.6); N21.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(SX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.darken(0.2, '#2a1a0a');
    BOOK5.rotation.y = Math.sin(c * 1.2) * 0.35; BOOK5.position.y = 1.6 + Math.sin(c * 2) * 0.05;
    const v = ease(clamp(c / 4.7)); look(SX + lerp(0.8, 0.4, v), lerp(1.9, 1.75, v), lerp(1.4, 0.6, v), SX, 1.55, -2.0, 54); }
  pin(tYear, 1.05); pin(tBook, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tBook.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBaton(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.6, '#0a0408');
    const p = clamp(t / 3.2) * 4; const seg = Math.min(3, Math.floor(p)); const f = p - seg;
    HANDS6.forEach((h, i) => { const near = Math.abs(i - p) < 0.8; h.userData.arms[i % 2 ? 0 : 1].rotation.x = near ? -1.5 : -0.2; });
    const bx = lerp(FX - 4 + seg * 2, FX - 4 + (seg + 1) * 2, ease(f)); BAT6.visible = true; BAT6.position.set(bx, 1.45 + Math.sin(f * Math.PI) * 0.4, -2.55); BAT6.rotation.x = t * 3;
    look(bx, 1.6, 1.8, bx, 1.3, -3, 58); }
  else { const c = t - 3.4; S.aim(TX, -3.5); S.hemi.intensity = 1.2; S.key.intensity = 1.1; qs.background.set('#a8c8e8'); qs.fog.color.set('#a8c8e8'); BAT6.visible = false;
    const x0 = TX - 3 + c * 1.6; RUN6[0].position.x = x0; RUN6[1].position.x = Math.max(TX, x0 + 0.7 + Math.max(0, c - 1.2) * 1.6); RUN6.forEach((r, i) => poseWalk(r, c * 12 + i, 1.2));
    RUN6[0].userData.arms[1].rotation.x = -1.4; RUN6[1].userData.arms[1].rotation.x = c > 1.2 ? 0.4 : -0.6 - 0.6;
    const hand = c < 1.2 ? RUN6[0] : RUN6[1]; BAT6B.position.set(hand.position.x + 0.3, 1.0, -3.1); BAT6B.rotation.set(0, 0, Math.PI / 2 + 0.3);
    look(x0 + 1.2, 1.4, 0.2, x0 + 0.9, 1.0, -3.4, 56); }
  pin(tRelay, 1.05); pin(tTitle, 1.05);
  if (!late) tRelay.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（音楽室に戻る）
  shotPiano(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotPiano(t, 0) },
  { a: 9, b: 17, f: shotName2 },
  { a: 17, b: 25, f: shotHome },
  { a: 25, b: 33, f: shotParents },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotBaton },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '卒業式を前に、<br>ピアノを猛特訓中。'],
  [4.6, 9.0, 'でも、何度弾いても<br>手が止まる。'],
  [9.2, 13.2, '主人公は、<br>苗字が4回変わった女子高生。'],
  [13.2, 17.0, '今は、義理の父と<br>二人暮らし。'],
  [17.2, 21.0, '父は、料理上手で<br>いつも明るい。'],
  [21.0, 25.0, '娘は、泣きたい時ほど<br>笑ってしまう。'],
  [25.2, 29.0, '血のつながらない<br>親たちの間で育った。'],
  [29.0, 33.0, '3人の父と、<br>2人の母。'],
  [33.2, 37.4, '2021年の、<br>日本映画。'],
  [37.4, 41.8, '原作は、<br>本屋大賞に選ばれた小説。'],
  [42.2, 45.6, '親から親へ、<br>リレーのように手渡されてきた。'],
  [45.6, 49.0, 'タイトルは、<br>リレーで手渡すあの棒。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>そして、バトンは渡された。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q265', v2: true, answer: 'そして、バトンは渡された',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 26510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.2, 'bubble'], [4.8, 'buzz', 0.3], [9.0, 'whoosh'], [9.4, 'poof'], [10.4, 'poof'], [11.3, 'poof'], [12.2, 'poof'], [13.4, 'whoosh'], [17.0, 'whoosh'], [17.8, 'bubble'], [21.4, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [29.4, 'whoosh'], [29.6, 'bubble'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'そして、バトンは渡された': 'そして、バトンはわたされた', '卒業式を前に': 'そつぎょうしきをまえに', 'ピアノを猛特訓中': 'ピアノをもうとっくんちゅう', '何度弾いても': 'なんどひいても', '手が止まる': 'てがとまる', '主人公': 'しゅじんこう', '苗字が4回変わった女子高生': 'みょうじがよんかいかわったじょしこうせい', '今は': 'いまは', '義理の父': 'ぎりのちち', '二人暮らし': 'ふたりぐらし', '父は': 'ちちは', '料理上手': 'りょうりじょうず', '明るい': 'あかるい', '娘は': 'むすめは', '泣きたい時ほど': 'なきたいときほど', '笑ってしまう': 'わらってしまう', '血のつながらない': 'ちのつながらない', '親たちの間で育った': 'おやたちのあいだでそだった', '3人の父': 'さんにんのちち', '2人の母': 'ふたりのはは', '2021年': 'にせんにじゅういちねん', '日本映画': 'にほんえいが', '原作': 'げんさく', '本屋大賞に選ばれた小説': 'ほんやたいしょうにえらばれたしょうせつ', '親から親へ': 'おやからおやへ', '手渡されてきた': 'てわたされてきた', '手渡すあの棒': 'てわたすあのぼう', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n卒業式を前に、ピアノを猛特訓中。主人公は、苗字が4回変わった女子高生。今は、料理上手な義理の父と二人暮らし。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', '映画好き', '邦画'],
  },
});
applyQuizCards({ answer: 'そして、<br>バトンは<br>渡された', info: 'U-NEXT・Hulu｜映画・137分', answerSize: 116 });
