import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #212 湯を沸かすほどの熱い愛（映画・日本・2016年・125分。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/tang-wofei-kasuhodonore-iai（定額制：Netflix・U-NEXT ほか）で2026/12/09確認。
//   Filmarks 4.1・レビュー161,358件 filmarks.com/movies/62772（上映日 2016年10月29日・日本・125分））
// 確かめた事実（2026/12/09）：
//   ・Filmarks filmarks.com/movies/62772 ：中野量太監督、宮沢りえ出演。銭湯「幸の湯」を営む幸野家。しかし、父が1年前にふらっと出奔し銭湯は休業状態。
//     母・双葉は、持ち前の明るさと強さで、パートをしながら、娘を育てていた。そんなある日、突然…
//   ・ja.wikipedia.org 湯を沸かすほどの熱い愛 ：2016年10月29日公開の日本の映画。主演 宮沢りえ。脚本・監督 中野量太。第40回日本アカデミー賞で6部門受賞（うち2部門で最優秀賞）。
//     夫の失踪とともに銭湯を休み、パン屋店員のバイトで娘を支えていた。職場で倒れ、末期ガンで2〜3か月の余命と告げられる。落ち込むが、
//     残されたやるべき仕事の多さを悟り立ち上がる。いじめに悩み不登校寸前の娘を立ち直らせること。行方不明の夫を連れ戻し、銭湯を再度開店すること
// 構成（ヒント6段）：1 ある日、パート先で母が倒れた・告げられたのは、余命2〜3か月 → 2 夫は1年前に、ふらっと家出・母はひとりで、娘を育ててきた
//   → 3 でも母は、落ち込むより先に立ち上がる・やるべきことが、山ほどある → 4 学校でいじめられる娘を、強くしたい・家出した夫を、連れ戻したい
//   → 5 2016年の、日本の映画・日本アカデミー賞で、6部門を受賞 → 6 決め手：家は、休んだままの銭湯・もう一度、のれんを出したい
// 結末・ラストの中身・旅の行き先と目的・後半に出てくる人のことは言わない。人物・店の名前は出さない（銭湯は6段目まで出さない）。俳優の顔・ポスター・ロゴ・
//   有名な場面の構図（煙突から上がる煙など）は使わない。人と小物は汎用の3D、のれんや看板は文字なし
const S = quizStage({ bg: '#1c2230', floor: '#3a3a44', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(21210);

const MOM = { skin: '#f4d3b5', hair: '#3a2a20', shirt: '#e8a8a0', pants: '#4a4a5a', long: true };
const GIRL = { skin: '#f4d3b5', hair: '#1a1410', shirt: '#f0f0f0', pants: '#2a3a5a', long: true, skirt: true, scale: 0.9 };
const DAD = { skin: '#e8c4a4', hair: '#4a3a2a', shirt: '#7a8a6a', pants: '#3a3a44' };
const KIDS = [{ skin: '#f1c9a5', hair: '#1a1a1e', shirt: '#f0f0f0', pants: '#2a3a5a', long: true, skirt: true, scale: 0.9 }, { skin: '#f4d3b5', hair: '#3a2a20', shirt: '#f0f0f0', pants: '#2a3a5a', long: true, skirt: true, scale: 0.9 }, { skin: '#e8c4a4', hair: '#2a2020', shirt: '#f0f0f0', pants: '#2a3a5a', skirt: true, scale: 0.9 }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function apron(p) { const a = box(0.44, 0.7, 0.02, mat('#f4f0e6')); a.position.set(0, 1.0, 0.15); p.add(a); }

// ---------- 1段目. パン屋（x=20）。棚にパン、レジの母がふらついて倒れ、トレーが落ちる → 病院の長いすにひとり ----------
const AX = 20;
room(AX, 10, 9, '#f0e0c0', '#b08a60', -6);
const BREAD1 = []; { for (let r = 0; r < 3; r++) { const sh = box(4, 0.06, 0.6, mat('#8a6040')); sh.position.set(AX - 2, 0.8 + r * 0.7, -5.5); qs.add(sh);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(['#c88a40', '#d8a050', '#b87030'][(i + r) % 3])); b.scale.set(1.2, 0.7, 0.9); b.position.set(AX - 3.6 + i * 0.64, 0.98 + r * 0.7, -5.5); qs.add(b); BREAD1.push(b); } }
  const ct = box(2.6, 1.0, 0.8, mat('#e8dcc8')); ct.position.set(AX + 2, 0.5, -3.4); qs.add(ct); const reg = box(0.5, 0.35, 0.4, mat('#3a3a44')); reg.position.set(AX + 2.8, 1.18, -3.4); qs.add(reg);
  const win = box(3, 2.2, 0.04, gl('#cfe4f4')); win.position.set(AX + 2, 2.4, -5.88); qs.add(win); }
const MOM1 = person(MOM, AX + 1.4, -4.2, 0); apron(MOM1);
const TRAY1 = new THREE.Group(); { const tr = box(0.7, 0.04, 0.45, mat('#c8c0b0')); TRAY1.add(tr); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat('#c88a40')); b.scale.y = 0.7; b.position.set(-0.2 + i * 0.2, 0.08, 0); TRAY1.add(b); } } qs.add(TRAY1);
const HOSP1X = AX + 30;
room(HOSP1X, 12, 8, '#e4ecee', '#b8c4c8', -6);
{ for (let i = 0; i < 4; i++) { const d = box(1.2, 2.3, 0.06, mat('#a8c0c8')); d.position.set(HOSP1X - 4.5 + i * 3, 1.15, -5.86); qs.add(d); }
  const bench = box(2.4, 0.08, 0.6, mat('#5a7a9a')); bench.position.set(HOSP1X, 0.46, -4.2); qs.add(bench); for (const s of [-1, 1]) { const l = box(0.06, 0.46, 0.5, mat('#8a9aa8')); l.position.set(HOSP1X + s * 1.1, 0.23, -4.2); qs.add(l); } }
const MOM1B = person({ ...MOM, shirt: '#c8a8a0' }, HOSP1X - 0.4, -4.1, 0); sit(MOM1B);
const PAPER1 = box(0.3, 0.02, 0.4, mat('#ffffff')); qs.add(PAPER1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tFall = tag('ある日、パート先で母が倒れた', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tFall);
const tLife = tag('告げられたのは、余命2〜3か月', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tLife);

// ---------- 2段目. 夜の台所（x=100）。食卓にだれも座らないいす、伏せた写真立て → 母と娘のふたりの夕ごはん ----------
const BX = 100;
room(BX, 9, 8, '#d8c8a8', '#8a6a4a', -5);
{ const tb = box(2.2, 0.08, 1.2, mat('#a07850')); tb.position.set(BX, 0.75, -2.6); qs.add(tb); for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.08, 0.72, 0.08, mat('#7a5a3a')); l.position.set(BX + a * 1.0, 0.36, -2.6 + b * 0.5); qs.add(l); }
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 16, 1, true), mat('#e8c070')); lamp.position.set(BX, 2.8, -2.6); qs.add(lamp);
  const sink = box(2.6, 0.9, 0.6, mat('#c8c4bc')); sink.position.set(BX + 2.6, 0.45, -4.6); qs.add(sink); }
function chair2(x, z, ry) { const g = new THREE.Group(); const st = box(0.48, 0.06, 0.48, mat('#8a6a4a')); st.position.y = 0.45; g.add(st); const bk = box(0.48, 0.6, 0.06, mat('#8a6a4a')); bk.position.set(0, 0.78, -0.21); g.add(bk);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.05, 0.45, 0.05, mat('#6a4a2a')); l.position.set(a * 0.2, 0.22, b * 0.2); g.add(l); } g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }
const EMPTY2 = chair2(BX + 0.5, -3.5, 0); chair2(BX - 0.5, -1.7, Math.PI); chair2(BX + 0.5, -1.7, Math.PI);
const CUP2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.16, 12), mat('#5a7a9a')); CUP2.position.set(BX + 0.5, 0.87, -3.0); qs.add(CUP2);
const FRAME2 = box(0.3, 0.03, 0.4, mat('#6a4a2a')); FRAME2.position.set(BX - 0.6, 0.8, -3.0); qs.add(FRAME2);
const MOM2 = person({ ...MOM, shirt: '#e8c8a0' }, BX - 0.5, -1.7, Math.PI); sit(MOM2);
const GIRL2 = person(GIRL, BX + 0.5, -1.7, Math.PI); sit(GIRL2, -0.38);
const BOWLS2 = []; for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.1, 14), mat('#f4f0e6')); b.position.set(BX - 0.5 + i, 0.84, -2.25); qs.add(b); BOWLS2.push(b); }
const L2 = new THREE.PointLight('#ffd890', 2.4, 7); L2.position.set(BX, 2.5, -2.6); qs.add(L2);
const tGone = tag('夫は1年前に、ふらっと家出', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tGone);
const tAlone = tag('母はひとりで、娘を育ててきた', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tAlone);

// ---------- 3段目. 夕方の土手（x=160）。立ち上がって歩き出す母 → 書き出したやることリスト ----------
const CX = 160;
{ const g = box(40, 0.04, 30, mat('#6a8a4a')); g.position.set(CX, 0.02, -8); qs.add(g); const road = box(40, 0.06, 2.2, mat('#a09080')); road.position.set(CX, 0.05, -4); qs.add(road);
  const river = box(40, 0.05, 6, mat('#5a8ab0')); river.position.set(CX, 0.04, -12); qs.add(river);
  for (let i = 0; i < 8; i++) { const h = 3 + R() * 4; const b = box(2.6, h, 2.6, mat(['#a8a098', '#b8b0a0', '#98a0a8'][i % 3])); b.position.set(CX - 16 + i * 4.4, h / 2, -20); qs.add(b); } }
const MOM3 = person(MOM, CX - 1.6, -4, Math.PI / 2);
const LIST3 = new THREE.Group(); { const pg = box(1.6, 2.0, 0.03, mat('#fffaf0')); LIST3.add(pg); LIST3.userData.marks = [];
  for (let i = 0; i < 4; i++) { const bx = box(0.16, 0.16, 0.02, mat('#3a3a44')); bx.position.set(-0.6, 0.65 - i * 0.42, 0.02); LIST3.add(bx); const ln = box(0.95, 0.06, 0.02, mat('#8a8a94')); ln.position.set(0.12, 0.65 - i * 0.42, 0.02); LIST3.add(ln);
    const mk = box(0.2, 0.05, 0.03, mat('#e24050')); mk.position.set(-0.6, 0.65 - i * 0.42, 0.04); mk.rotation.z = 0.7; LIST3.add(mk); LIST3.userData.marks.push(mk); } } qs.add(LIST3);
const tUp = tag('でも母は、落ち込むより先に立ち上がる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tUp);
const tTodo = tag('やるべきことが、山ほどある', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tTodo);

// ---------- 4段目. 教室（x=220）。机でうつむく娘と、ひそひそ話す同級生 → 夜道で地図を広げ、夫をさがす母 ----------
const DX = 220;
room(DX, 10, 9, '#e8e4d4', '#a08060', -6);
{ const bd = box(4.4, 1.6, 0.06, mat('#2a4a3a')); bd.position.set(DX, 2.2, -5.86); qs.add(bd);
  for (let i = 0; i < 3; i++) { const w = box(0.06, 1.8, 1.4, gl('#cfe4f4')); w.position.set(DX + 4.88, 2.2, -4.4 + i * 2); qs.add(w); } }
function desk4(x, z) { const t = box(0.7, 0.05, 0.5, mat('#c8a070')); t.position.set(x, 0.7, z); qs.add(t); const l = box(0.6, 0.66, 0.06, mat('#8a8a90')); l.position.set(x, 0.35, z - 0.2); qs.add(l); }
desk4(DX, -3.2);
const GIRL4 = person(GIRL, DX, -2.6, Math.PI); sit(GIRL4, -0.38);
const KIDS4 = KIDS.map((o, i) => person(o, DX + 1.4 + i * 0.55, -3.6 - (i % 2) * 0.5, -2.4 + i * 0.3));
const WHIS4 = tag('ひそひそ', { size: 46, w: 260, h: 110, bg: 'rgba(20,22,28,.85)', sx: 0.65 }); qs.add(WHIS4);
const NIGHT4X = DX + 30;
{ const g = box(20, 0.04, 20, mat('#2a2e3a')); g.position.set(NIGHT4X, 0.02, -6); qs.add(g);
  for (let i = 0; i < 5; i++) { const h = 3 + R() * 2; const b = box(3, h, 3, mat('#3a3e4a')); b.position.set(NIGHT4X - 7 + i * 3.6, h / 2, -10); qs.add(b);
    for (let k = 0; k < 2; k++) { const w = box(0.7, 0.6, 0.04, gl(R() > 0.4 ? '#e6c870' : '#3a3e4a')); w.position.set(NIGHT4X - 7.6 + i * 3.6 + k * 1.2, 1.6, -8.48); qs.add(w); } }
  const pole = box(0.12, 4, 0.12, mat('#6a6a70')); pole.position.set(NIGHT4X + 1.8, 2, -4.6); qs.add(pole); }
const LAMP4 = new THREE.PointLight('#ffe0a0', 0, 9); LAMP4.position.set(NIGHT4X + 1.8, 3.8, -4.4); qs.add(LAMP4);
const MOM4 = person({ ...MOM, shirt: '#a87a6a' }, NIGHT4X, -4.2, 0);
const MAP4 = box(0.6, 0.45, 0.02, mat('#f0e8d0')); qs.add(MAP4);
const tBully = tag('学校でいじめられる娘を、強くしたい', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tBully);
const tFind = tag('家出した夫を、連れ戻したい', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tFind);

// ---------- 5段目. 夜の部屋（x=300）。テレビの光 2016 → 棚に並ぶ金色のトロフィー ----------
const EX = 300;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb);
  const shelf = box(2.4, 0.1, 0.5, mat('#8a6a4a')); shelf.position.set(EX + 2.4, 1.4, -5.0); qs.add(shelf); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
const CUPS5 = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.06, 0.3, 14), new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.7, roughness: 0.3 })); b.position.y = 0.32; g.add(b);
  const st = box(0.06, 0.14, 0.06, mat('#c8983a')); st.position.y = 0.12; g.add(st); const ba = box(0.22, 0.06, 0.22, mat('#3a3030')); ba.position.y = 0.03; g.add(ba); g.position.set(EX + 1.45 + i * 0.38, 1.45, -5.0); qs.add(g); CUPS5.push(g); }
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.2, -1.2, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.PointLight('#ffe8a0', 0, 5); SP5.position.set(EX + 2.4, 2.4, -3.8); qs.add(SP5);
const N16 = tag('2016', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N16);
const t2016 = tag('2016年の、日本の映画', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(t2016);
const tAward = tag('日本アカデミー賞で、6部門を受賞', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tAward);

// ---------- 6段目. 決め手（x=360）。シャッターの閉まった銭湯 → 母が無地ののれんを掛け、湯船に湯気 ----------
const FX = 360;
{ const g = box(30, 0.04, 20, mat('#8a8a90')); g.position.set(FX, 0.02, -6); qs.add(g);
  const bd = box(8, 4.4, 4, mat('#c8b8a0')); bd.position.set(FX, 2.2, -8); qs.add(bd);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 5.2, 1.6, 4, 1), mat('#4a5a6a')); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.62; roof.position.set(FX, 5.2, -8); qs.add(roof);
  const ent = box(2.6, 2.6, 0.1, mat('#4a3a2a')); ent.position.set(FX, 1.3, -5.96); qs.add(ent);
  const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 9, 12), mat('#9a8a7a')); chim.position.set(FX + 3.2, 4.5, -10.4); qs.add(chim);
  for (let i = 0; i < 2; i++) { const w = box(1.2, 0.8, 0.04, gl('#3a3e4a')); w.position.set(FX - 2.8 + i * 5.6, 2.6, -5.98); qs.add(w); } }
const SHUT6 = box(2.5, 2.5, 0.08, mat('#9aa0a8')); qs.add(SHUT6);
const SLATS6 = []; for (let i = 0; i < 8; i++) { const s = box(2.5, 0.03, 0.02, mat('#7a8088')); qs.add(s); SLATS6.push(s); }
const NOREN6 = new THREE.Group(); { for (let i = 0; i < 3; i++) { const c = box(0.8, 1.0, 0.02, mat('#2a4a8a')); c.position.set(-0.84 + i * 0.84, 0, 0); NOREN6.add(c); } const bar = box(2.7, 0.06, 0.06, mat('#6a4a2a')); bar.position.y = 0.52; NOREN6.add(bar); } qs.add(NOREN6);
const MOM6 = person(MOM, FX - 1.6, -4.8, Math.PI);
const BATHX = FX + 30;
room(BATHX, 10, 8, '#cfe0e8', '#d8dcdc', -6);
{ for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) { const t = box(0.9, 0.7, 0.02, mat((r + c) % 2 ? '#b8d0dc' : '#c8dce6')); t.position.set(BATHX - 4.5 + c, 0.4 + r * 0.75, -5.88); qs.add(t); }
  const tub = box(5, 0.7, 2.4, mat('#e8e8e4')); tub.position.set(BATHX, 0.35, -4.2); qs.add(tub); }
const WATER6 = box(4.7, 0.04, 2.1, gl('#7ac8e8', 0.9)); WATER6.position.set(BATHX, 0.66, -4.2); qs.add(WATER6);
const STEAM6 = []; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), gl('#ffffff', 0.35)); s.userData = { x: BATHX - 2 + R() * 4, z: -5 + R() * 1.6, p: R() }; qs.add(s); STEAM6.push(s); }
const tBath = tag('家は、休んだままの銭湯', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tBath);
const tNoren = tag('もう一度、のれんを出したい', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tNoren);

// ---------- shots ----------
const ALL = [tFall, tLife, tGone, tAlone, tUp, tTodo, tBully, tFind, t2016, tAward, tBath, tNoren, Q1, WHIS4, N16];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotBakery(t, quiz = 0) { // 1段目 0〜9：ある日、パート先で母が倒れた。告げられたのは、余命2〜3か月（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
    const f = ease(clamp((k - 2.2) / 0.7));
    MOM1.rotation.set(0, 0.2, f * 1.48); MOM1.position.set(AX + 1.4 - f * 0.2, f * 0.2, -4.2 + f * 0.6); MOM1.userData.arms.forEach(a => a.rotation.x = k < 2.2 ? -1.0 : -1.0 - f * 1.4);
    MOM1.userData.head.rotation.x = k > 1.2 && k < 2.4 ? 0.35 : 0;
    const d = clamp((k - 2.2) / 0.6); TRAY1.position.set(AX + 1.6, Math.max(0.05, 1.15 - d * d * 1.1), -3.6 + d * 0.3); TRAY1.rotation.set(d * 0.8, 0, d * 0.6);
    const u = ease(clamp(k / 4.4)); look(AX + lerp(-2.4, -2.0, u), lerp(2.6, 2.4, u), lerp(2.2, 1.4, u), AX + 0.6, 0.8, -4.2, 58);
    Q1.position.set(AX + 1.5, 1.6, -3.0); Q1.userData.pop(quiz ? 0 : (k > 2.6 ? 1 : 0)); }
  else { S.aim(HOSP1X, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.6;
    MOM1B.userData.head.rotation.x = 0.45; MOM1B.userData.arms.forEach(a => a.rotation.x = -0.9); PAPER1.position.set(HOSP1X - 0.4, 0.62, -3.55); PAPER1.rotation.x = -0.4;
    const v = ease(clamp((k - 4.4) / 4.6)); look(HOSP1X + lerp(3.0, 2.4, v), lerp(1.8, 1.6, v), lerp(1.2, 0.6, v), HOSP1X - 0.4, 0.9, -4.1, 56); }
  pin(tFall, 1.05); pin(tLife, 1.05);
  if (!quiz) { tFall.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tFall.visible = false; tLife.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotHome(t) { // 2段目 9〜17：夫は1年前に、ふらっと家出。母はひとりで、娘を育ててきた
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.7, '#06080e');
  const two = t > 4.3;
  MOM2.visible = GIRL2.visible = two; BOWLS2.forEach(b => b.visible = two);
  MOM2.userData.arms[1].rotation.x = -1.1 + Math.sin(t * 3) * 0.15; GIRL2.userData.arms[0].rotation.x = -1.1 + Math.sin(t * 3 + 1) * 0.15; GIRL2.userData.head.rotation.y = -0.3;
  if (!two) { const u = ease(t / 4.3); look(BX + lerp(1.6, 1.2, u), lerp(1.5, 1.4, u), lerp(-0.4, -1.0, u), BX + 0.4, 0.8, -3.4, 54); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-0.2, 0.2, v), lerp(2.0, 1.9, v), lerp(-5.0, -4.6, v), BX, 0.9, -1.7, 58); }
  pin(tGone, 1.05); pin(tAlone, 1.05);
  tGone.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGone.visible = false; tAlone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotUp(t) { // 3段目 17〜25：でも母は、落ち込むより先に立ち上がる。やるべきことが、山ほどある
  base(); S.aim(CX, -4); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0; S.darken(0.3, '#e89a60');
  const list = t > 4.3;
  MOM3.position.set(CX - 1.6 + Math.max(0, t - 0.8) * 0.9, 0, -4); poseWalk(MOM3, t * 6, t > 0.8 ? 1 : 0); MOM3.userData.head.rotation.x = t > 0.8 ? -0.15 : 0.4;
  LIST3.visible = list; LIST3.userData.marks.forEach((m, i) => m.visible = t > 5.0 + i * 0.6);
  if (!list) { const u = ease(t / 4.3); look(CX + lerp(2.6, 3.6, u), lerp(1.4, 1.5, u), lerp(-1.2, -1.4, u), CX + lerp(-1.4, 1.6, u), 1.3, -4, 56); }
  else { LIST3.position.set(CX + 6, 1.7, -2.2); LIST3.rotation.y = -0.15; const v = ease(clamp((t - 4.3) / 3.7)); look(CX + 6.4, 1.8, lerp(1.4, 1.0, v), CX + 6, 1.55, -2.2, 56); }
  pin(tUp, 1.05); pin(tTodo, 1.05);
  tUp.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tUp.visible = false; tTodo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGoal(t) { // 4段目 25〜33：学校でいじめられる娘を、強くしたい。家出した夫を、連れ戻したい
  base(); lift(0);
  const night = t > 4.3;
  if (!night) { S.aim(DX, -4); S.hemi.intensity = 1.15; S.key.intensity = 1.0;
    GIRL4.userData.head.rotation.x = 0.5; GIRL4.userData.arms.forEach(a => a.rotation.x = -0.9);
    KIDS4.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 3 + i) * 0.2; p.userData.arms[i % 2].rotation.x = -1.6; });
    WHIS4.position.set(DX + 1.9, 2.2, -3.8); WHIS4.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(DX + lerp(-1.6, -1.2, u), lerp(1.7, 1.6, u), lerp(0.4, -0.2, u), DX + 0.5, 1.0, -3.2, 56); }
  else { S.aim(NIGHT4X, -5); S.hemi.intensity = 0.7; S.key.intensity = 0.3; S.darken(0.9, '#04060c'); LAMP4.intensity = 5;
    const c = t - 4.3; MOM4.position.set(NIGHT4X + Math.min(c, 1.6) * 0.8, 0, -4.2); poseWalk(MOM4, c * 6, c < 1.6 ? 0.9 : 0); MOM4.rotation.y = c < 1.6 ? Math.PI / 2 : lerp(Math.PI / 2, 0, ease(clamp((c - 1.6) / 0.5)));
    if (c > 1.8) { MOM4.userData.arms.forEach(a => a.rotation.x = -1.2); MAP4.visible = true; MAP4.position.set(MOM4.position.x, 1.25, -3.75); MAP4.rotation.x = -0.6; } else MAP4.visible = false;
    MOM4.userData.head.rotation.x = c > 1.8 ? 0.35 : 0;
    const v = ease(clamp(c / 3.7)); look(NIGHT4X + lerp(1.6, 1.4, v), lerp(1.8, 1.7, v), lerp(0.6, -0.2, v), NIGHT4X + 1.0, 1.2, -4.2, 56); }
  pin(tBully, 1.05); pin(tFind, 1.05);
  tBully.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBully.visible = false; tFind.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2016年の、日本の映画。日本アカデミー賞で、6部門を受賞
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.08 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
  N16.position.set(EX - 1.2, 1.3, -4.6); N16.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N16.visible = false;
  CUPS5.forEach((c, i) => { c.visible = t > 4.3 + i * 0.35; c.scale.setScalar(ease(clamp((t - 4.3 - i * 0.35) / 0.25)) + 0.001); });
  SP5.intensity = t > 4.3 ? 2.4 : 0;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(2.4, 2.4, v), lerp(1.75, 1.7, v), lerp(-1.0, -1.4, v), EX + 2.4, 1.45, -5.0, 58); }
  pin(t2016, 1.05); pin(tAward, 1.05);
  t2016.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2016.visible = false; tAward.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBath(t) { // 6段目 42〜49（決め手）：家は、休んだままの銭湯。もう一度、のれんを出したい
  base(); lift(0);
  const open = t > 3.4;
  if (!open) { S.aim(FX, -6); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.2, '#e8a070');
    SHUT6.position.set(FX, 1.3, -5.9); SHUT6.visible = true; SLATS6.forEach((s, i) => { s.visible = true; s.position.set(FX, 0.3 + i * 0.3, -5.85); });
    NOREN6.visible = false; MOM6.position.set(FX - 1.6, 0, -3.4); MOM6.rotation.y = Math.PI; MOM6.userData.arms.forEach(a => a.rotation.x = 0);
    const u = ease(t / 3.4); look(FX + lerp(-1.0, -0.4, u), lerp(2.2, 2.4, u), lerp(4.8, 3.6, u), FX, 3.0, -8, 60); }
  else { const c = t - 3.4;
    if (c < 1.6) { S.aim(FX, -6); S.hemi.intensity = 1.1; S.key.intensity = 1.0; S.darken(0.2, '#e8a070');
      SHUT6.visible = false; SLATS6.forEach(s => s.visible = false);
      MOM6.position.set(FX - 0.2, 0, -5.4); MOM6.rotation.y = Math.PI; MOM6.userData.arms.forEach(a => a.rotation.x = -2.8);
      NOREN6.visible = true; NOREN6.position.set(FX, lerp(2.9, 2.2, ease(clamp(c / 0.8))), -5.85);
      look(FX + 0.6, 1.9, -1.2, FX, 2.0, -5.9, 58); }
    else { S.aim(BATHX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
      STEAM6.forEach(s => { const u = (c * 0.4 + s.userData.p) % 1; s.position.set(s.userData.x + Math.sin(u * 6) * 0.2, 0.8 + u * 2.4, s.userData.z); s.scale.setScalar(0.6 + u * 1.2); s.material.opacity = 0.4 * (1 - u); });
      const v = ease(clamp((c - 1.6) / 2.0)); look(BATHX + lerp(1.2, 0.8, v), lerp(2.2, 2.0, v), lerp(1.2, 0.8, v), BATHX, 0.9, -4.2, 58); } }
  pin(tBath, 1.05); pin(tNoren, 1.05);
  if (!open) tBath.userData.pop((t - 0.3) / 0.35); else tNoren.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（パン屋に戻る）
  shotBakery(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBakery(t, 0) },
  { a: 9, b: 17, f: shotHome },
  { a: 17, b: 25, f: shotUp },
  { a: 25, b: 33, f: shotGoal },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotBath },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'ある日、パート先で<br>母が倒れた。'],
  [4.6, 9.0, '告げられたのは、<br>余命2〜3か月。'],
  [9.2, 13.2, '夫は1年前に、<br>ふらっと家出。'],
  [13.2, 17.0, '母はひとりで、<br>娘を育ててきた。'],
  [17.2, 21.0, 'でも母は、落ち込むより<br>先に立ち上がる。'],
  [21.0, 25.0, 'やるべきことが、<br>山ほどある。'],
  [25.2, 29.0, '学校でいじめられる娘を、<br>強くしたい。'],
  [29.0, 33.0, '家出した夫を、<br>連れ戻したい。'],
  [33.2, 37.4, '2016年の、<br>日本の映画。'],
  [37.4, 41.8, '日本アカデミー賞で、<br>6部門を受賞。'],
  [42.2, 45.6, '家は、休んだままの<br>銭湯。'],
  [45.6, 49.0, 'もう一度、<br>のれんを出したい。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、湯を沸かすほどの<br>熱い愛。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q212', v2: true, answer: '湯を沸かすほどの熱い愛',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 21210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'poof', 0.5], [4.4, 'whoosh'], [5.0, 'drone', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'bubble'], [22.0, 'bubble'], [25.0, 'whoosh'], [26.0, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '湯を沸かすほどの熱い愛': 'ゆをわかすほどの、あついあい', 'ある日': 'あるひ', 'パート先': 'パートさき', '母が倒れた': 'ははがたおれた', '告げられた': 'つげられた', '余命2〜3か月': 'よめい、にさんかげつ', '夫は1年前に': 'おっとはいちねんまえに', 'ふらっと家出': 'ふらっといえで', '母はひとりで': 'はははひとりで', '娘を育ててきた': 'むすめをそだててきた', 'でも母は': 'でもははは', '落ち込む': 'おちこむ', '先に立ち上がる': 'さきにたちあがる', 'やるべきこと': 'やるべきこと', '山ほど': 'やまほど', '学校': 'がっこう', '娘を': 'むすめを', '強くしたい': 'つよくしたい', '家出した夫': 'いえでしたおっと', '連れ戻したい': 'つれもどしたい', '2016年': 'にせんじゅうろくねん', '日本の映画': 'にほんのえいが', '日本アカデミー賞': 'にっぽんアカデミーしょう', '6部門を受賞': 'ろくぶもんをじゅしょう', '家は': 'いえは', '休んだまま': 'やすんだまま', '銭湯': 'せんとう', 'もう一度': 'もういちど', 'のれん': 'のれん', '出したい': 'だしたい', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nある日、パート先で母が倒れた。夫は1年前に、ふらっと家出。母はひとりで、娘を育ててきた。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '邦画', '映画好き'],
  },
});
applyQuizCards({ answer: '湯を沸かすほどの<br>熱い愛', info: 'Netflix・U-NEXT｜映画・125分', answerSize: 100 });
