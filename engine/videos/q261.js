import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #261 怒り（映画・日本・2016年9月17日公開・142分。U-NEXT・Netflix・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/nu-ri（定額：Amazon Prime Video・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/60578/vod（U-NEXT・Netflix 見放題）で2026/12/19確認。
//   Filmarks 3.9・レビュー175,390件 filmarks.com/movies/60578）
// 確かめた事実（2026/12/19）：
//   ・Filmarks の作品ページのあらすじ：ある夏の暑い日に八王子で夫婦殺人事件が起こった。窓は閉め切られ、蒸し風呂状態の現場には、『怒』の血文字が残されていた。
//     犯人は顔を整形し、全国に逃亡を続ける。事件から一年後。千葉と東京と沖縄に、素性の知れない３人の男が現れた。
//     殺人犯を追う警察は、新たな手配写真を公開した。その顔は、出会った男に似ていた。愛した人は、殺人犯だったのか？それでも、あなたを信じたい。
//     （上映日 2016年09月17日・日本・142分・ミステリー・東宝）
//   ・ja.wikipedia.org 怒り (小説)：吉田修一の小説。2016年9月に監督李相日、主演渡辺謙で映画化。房総、東京、沖縄に身元不明の3人の男がそれぞれ現れ、
//     怪しまれながらも次第に周囲に受け入れられる。警察が犯人の整形手術後のモンタージュ写真をテレビ番組で公表したのをきっかけに、人間関係に揺らぎが生まれる。
//     千葉編（漁港の父と娘）・東京編（同居する2人の男）・沖縄編（無人島で暮らす男と高校生）。音楽 坂本龍一
// 構成（ヒント6段）：1 ある夏、郊外の家で夫婦が殺された・犯人は顔を変えて、逃げ続けている → 2 1年後、3つの町に、素性の知れない男が現れた・過去を語らない男を、周りは受け入れていく
//   → 3 漁港の町、大都会、南の島・それぞれの場所で、新しい暮らしが始まる → 4 ある日テレビに、犯人の新しい手配写真・その顔は、そばにいる男に似ていた
//   → 5 2016年の、日本のミステリー映画・愛した人を、信じられるか → 6 決め手：現場の壁に残された、漢字ひと文字・タイトルは、その字＋ひらがな1文字
// 犯人がだれか・結末は言わない。人物の名前・地名は字幕・札・小物に出さない（看板・テレビ・張り紙は文字なし、顔は描かない）。
//   事件の場面は家の外とパトカーの光だけで、血や現場の中は見せない。俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人と町は汎用の3D
const S = quizStage({ bg: '#1c2028', floor: '#2a2c32', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(26110);

const MAN = (i) => ({ skin: ['#e8c0a0', '#e0b494', '#d8a888'][i], hair: ['#1a1410', '#2a2018', '#1a1612'][i], shirt: ['#5a6a7a', '#3a3a40', '#e8e4dc'][i], pants: ['#3a3a44', '#2a2a30', '#5a6a5a'][i] });
const DAD = { skin: '#d8a888', hair: '#6a6a6a', shirt: '#3a4a6a', pants: '#3a3a40' };
const GIRL = { skin: '#f4d0b8', hair: '#3a2418', shirt: '#e8a0b0', pants: '#5a5a7a', long: true, skirt: true };
const CITY = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#2a2a34', pants: '#2a2a34' };
const TEEN = { skin: '#d8a888', hair: '#1a1410', shirt: '#f0f0f0', pants: '#2a3a5a', long: true, skirt: true };
const COP = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#2a3a5a', pants: '#2a3a5a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function house(x, z, col, roof) { const g = new THREE.Group(); const b = box(5, 3.2, 4.4, mat(col)); b.position.y = 1.6; g.add(b);
  const rf = new THREE.Mesh(new THREE.ConeGeometry(4.0, 1.8, 4), mat(roof)); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.9; rf.position.y = 4.1; g.add(rf);
  for (const s of [-1, 1]) { const w = box(1.0, 0.9, 0.04, mat('#5a5048')); w.position.set(s * 1.4, 2.0, 2.22); g.add(w); const cu = box(1.0, 0.9, 0.02, mat('#c8c0a8')); cu.position.set(s * 1.4, 2.0, 2.25); g.add(cu); }
  const d = box(0.9, 1.7, 0.04, mat('#5a4030')); d.position.set(0, 0.85, 2.22); g.add(d); g.position.set(x, 0, z); qs.add(g); return g; }
function blankPoster() { const g = new THREE.Group(); const p = box(0.9, 1.2, 0.02, mat('#f4f0e6')); g.add(p);
  const hd = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), mat('#3a3a40')); hd.position.set(0, 0.18, 0.012); g.add(hd);
  const sh = box(0.62, 0.3, 0.005, mat('#3a3a40')); sh.position.set(0, -0.2, 0.012); g.add(sh);
  for (let k = 0; k < 3; k++) { const ln = box(0.66 - k * 0.12, 0.04, 0.005, mat('#9a9aa0')); ln.position.set(0, -0.42 - k * 0.07, 0.012); g.add(ln); } qs.add(g); return g; }

// ---------- 1段目. 夏の夕方の住宅街（x=20）。1軒の家の前に、赤い光を回すパトカーと、黄色いテープ → 駅の掲示板に貼られた、顔のない張り紙 ----------
const AX = 20;
{ const g = box(40, 0.04, 20, mat('#6a6a64')); g.position.set(AX, 0.02, -6); qs.add(g); house(AX - 7, -11, '#d8d0c0', '#5a4a3a'); house(AX + 7, -11, '#c8d0d0', '#3a4a5a'); }
const HOUSE1 = house(AX, -10, '#e8dcc8', '#6a3a2a');
const TAPE1 = []; for (let i = 0; i < 3; i++) { const t = box(i === 1 ? 6 : 0.04, 0.06, i === 1 ? 0.03 : 3, mat('#f2d040')); TAPE1.push(t); qs.add(t); }
TAPE1[1].position.set(AX, 0.95, -6.4); TAPE1[0].position.set(AX - 3, 0.95, -7.9); TAPE1[2].position.set(AX + 3, 0.95, -7.9);
for (const s of [-1, 1]) { const p = box(0.08, 1.0, 0.08, mat('#e8e8e8')); p.position.set(AX + s * 3, 0.5, -6.4); qs.add(p); }
const CAR1 = new THREE.Group(); { const b = box(3.6, 0.8, 1.7, mat('#f0f0f0')); b.position.y = 0.6; CAR1.add(b); const lw = box(3.62, 0.4, 1.72, mat('#1a1a1a')); lw.position.y = 0.42; CAR1.add(lw);
  const tp = box(2.0, 0.6, 1.5, mat('#f0f0f0')); tp.position.set(-0.2, 1.3, 0); CAR1.add(tp);
  for (const s of [-1, 1]) for (const x of [-1.1, 1.1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), mat('#111')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.32, s * 0.86); CAR1.add(wh); } }
CAR1.position.set(AX + 2.6, 0, -3.6); CAR1.rotation.y = 0.35; qs.add(CAR1);
const SIREN1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.3), gl('#ff2a2a')); qs.add(SIREN1);
const RED1 = new THREE.PointLight('#ff3030', 0, 12); qs.add(RED1);
const COPS1 = [person(COP, AX - 1.6, -5.6, Math.PI * 0.1), person(COP, AX + 1.2, -5.8, -Math.PI * 0.1)];
const PSX = AX + 30;
{ const wall = box(10, 5, 0.3, mat('#a8a49c')); wall.position.set(PSX, 2.5, -6); qs.add(wall); const fl = box(14, 0.04, 10, mat('#8a8a84')); fl.position.set(PSX, 0.02, -2); qs.add(fl);
  const brd = box(4.2, 2.4, 0.1, mat('#6a5a40')); brd.position.set(PSX, 1.9, -5.8); qs.add(brd); }
const POST1 = [0, 1, 2].map(i => { const p = blankPoster(); p.position.set(PSX - 1.3 + i * 1.3, 1.95, -5.72); p.scale.setScalar(i === 1 ? 1.15 : 0.95); return p; });
const WALKER1 = person(MAN(0), PSX + 2.4, -3.4, -Math.PI / 2);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCase = tag('ある夏、郊外の家で夫婦が殺された', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCase);
const tRun = tag('犯人は顔を変えて、逃げ続けている', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRun);

// ---------- 2段目. 3つの道（x=100）。3人の男が、それぞれ別の方角から歩いてくる → 漁港の食堂（x=130）、年配の男が見知らぬ男にご飯をよそう ----------
const BX = 100;
{ const g = box(40, 0.04, 30, mat('#4a4a50')); g.position.set(BX, 0.02, -8); qs.add(g);
  for (let i = 0; i < 3; i++) { const rd = box(1.6, 0.05, 16, mat('#7a7a80')); rd.position.set(BX - 4 + i * 4, 0.04, -10); rd.rotation.y = (i - 1) * 0.35; qs.add(rd); }
  for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.6, 8), mat('#3a5a3a')); t.position.set(BX - 12 + i * 3, 1.3, -18 - (i % 2) * 2); qs.add(t); } }
const WALK2 = [0, 1, 2].map(i => person(MAN(i), BX - 2 + i * 2, -14, 0));
const BAG2 = WALK2.map(() => { const b = box(0.36, 0.46, 0.2, mat('#5a4a3a')); qs.add(b); return b; });
const DNX = BX + 30;
room(DNX, 10, 8, '#c8b898', '#8a7a62', -5);
{ const tb = box(2.4, 0.08, 1.2, mat('#a87a50')); tb.position.set(DNX, 0.78, -2.6); qs.add(tb); for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.08, 0.76, 0.08, mat('#7a5a3a')); l.position.set(DNX + a * 1.1, 0.38, -2.6 + b * 0.5); qs.add(l); }
  const win = box(2.6, 1.4, 0.04, gl('#9ac8e0')); win.position.set(DNX - 2, 2.6, -4.88); qs.add(win); const sea = box(2.5, 0.5, 0.03, gl('#3a7ab0')); sea.position.set(DNX - 2, 2.2, -4.86); qs.add(sea); }
const DAD2 = person(DAD, DNX + 1.0, -3.4, -0.6);
const NEW2 = person(MAN(0), DNX - 0.5, -1.7, Math.PI * 0.9); sit(NEW2, -0.3);
const BOWL2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.12, 14), mat('#f4f0e6')); qs.add(BOWL2);
const RICE2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 6, 0, 6.3, 0, 1.4), mat('#ffffff')); qs.add(RICE2);
const tThree = tag('1年後、3つの町に、素性の知れない男が現れた', { size: 31, w: 1060, bg: '#14161c', sx: 2.3 }); qs.add(tThree);
const tAccept = tag('過去を語らない男を、周りは受け入れていく', { size: 33, w: 1040, bg: '#e24050', sx: 2.25 }); qs.add(tAccept);

// ---------- 3段目. 夕暮れの漁港（x=180）、船と防波堤と、並んで座る父と娘と男 → 夜の大都会の部屋（x=210）／南の島の浜辺（x=240） ----------
const CX = 180;
{ const sea = box(40, 0.04, 20, gl('#2a5a7a')); sea.position.set(CX, 0.0, -12); qs.add(sea); const dock = box(16, 0.6, 6, mat('#8a8a84')); dock.position.set(CX, 0.3, -2.5); qs.add(dock);
  for (let i = 0; i < 3; i++) { const bt = new THREE.Group(); const h = box(3, 0.7, 1.2, mat(['#f0f0f0', '#3a6aa8', '#e8c060'][i])); h.position.y = 0.4; bt.add(h); const cb = box(1, 0.8, 0.9, mat('#e8e8e8')); cb.position.set(-0.6, 1.1, 0); bt.add(cb); bt.position.set(CX - 5 + i * 4.4, 0, -8 - (i % 2) * 2); qs.add(bt); }
  for (let i = 0; i < 4; i++) { const bx = box(0.6, 0.4, 0.5, mat('#4a7ac8')); bx.position.set(CX + 4 + (i % 2) * 0.7, 0.8 + Math.floor(i / 2) * 0.4, -2); qs.add(bx); } }
const PORT3 = [person(DAD, CX - 1.2, -4.6, Math.PI), person(GIRL, CX, -4.6, Math.PI), person(MAN(0), CX + 1.2, -4.6, Math.PI)]; PORT3.forEach(p => { sit(p, 0.18); });
const TKX = CX + 30;
room(TKX, 9, 7, '#8a8a94', '#5a5048', -5);
{ const win = box(4, 2.4, 0.04, gl('#0e1428')); win.position.set(TKX, 2.6, -4.88); qs.add(win);
  for (let i = 0; i < 20; i++) { const d = box(0.1, 0.12, 0.01, gl('#ffd890')); d.position.set(TKX - 1.8 + R() * 3.6, 1.6 + R() * 2.0, -4.84); qs.add(d); }
  const tb = box(1.4, 0.4, 0.8, mat('#6a5040')); tb.position.set(TKX, 0.2, -2.4); qs.add(tb); }
const TK3 = [person(CITY, TKX - 0.9, -2.4, Math.PI / 2), person(MAN(1), TKX + 0.9, -2.4, -Math.PI / 2)]; TK3.forEach(p => sit(p, -0.5));
const LT3 = new THREE.PointLight('#ffd8a0', 2.2, 6); LT3.position.set(TKX, 2.4, -2); qs.add(LT3);
const ISX = TKX + 30;
{ const sea = box(40, 0.04, 30, gl('#3ac8c8')); sea.position.set(ISX, 0.0, -16); qs.add(sea); const sand = box(30, 0.2, 10, mat('#f0e0b0')); sand.position.set(ISX, 0.1, -2); qs.add(sand);
  for (let i = 0; i < 3; i++) { const tr = box(0.2, 3, 0.2, mat('#8a6a4a')); tr.position.set(ISX - 6 + i * 1.3, 1.5, -4 + i * 0.4); tr.rotation.z = 0.15; qs.add(tr); const lf = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.5, 6), mat('#3a8a4a')); lf.position.set(ISX - 5.8 + i * 1.3, 3.1, -4 + i * 0.4); qs.add(lf); }
  const tent = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.4, 4), mat('#e8a040')); tent.rotation.y = Math.PI / 4; tent.position.set(ISX + 2.6, 0.9, -4.2); qs.add(tent); }
const IS3 = [person(MAN(2), ISX + 0.8, -3.0, -0.4), person(TEEN, ISX - 0.4, -2.6, 0.5)];
const tPlaces = tag('漁港の町、大都会、南の島', { size: 44, w: 920, bg: '#14161c', sx: 1.95 }); qs.add(tPlaces);
const tLife = tag('それぞれの場所で、新しい暮らしが始まる', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tLife);

// ---------- 4段目. 夜の茶の間（x=300）、テレビに顔のない手配写真 → 振り返る女の人と、背中を向けた男（x=330）、？が浮かぶ ----------
const DX = 300;
room(DX, 10, 8, '#c8b898', '#7a6a52', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(DX, 0.25, -4.8); qs.add(tvb); const lamp = box(0.3, 0.5, 0.3, gl('#ffe0a0')); lamp.position.set(DX - 3, 1.2, -3.6); qs.add(lamp); }
const TV4 = box(2.2, 1.3, 0.08, gl('#c8d8e8')); TV4.position.set(DX, 1.25, -4.9); qs.add(TV4);
const FACE4 = new THREE.Group(); { const hd = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), mat('#3a3a44')); hd.position.y = 0.12; FACE4.add(hd); const sh = box(0.9, 0.34, 0.01, mat('#3a3a44')); sh.position.y = -0.4; FACE4.add(sh); }
FACE4.position.set(DX, 1.3, -4.84); qs.add(FACE4);
const WATCH4 = [person(DAD, DX - 0.7, -1.4, Math.PI), person(GIRL, DX + 0.7, -1.4, Math.PI)]; WATCH4.forEach(p => sit(p, -0.3));
const L4 = new THREE.PointLight('#c8d8ff', 2.4, 7); L4.position.set(DX, 1.4, -3.4); qs.add(L4);
const DBX = DX + 30;
room(DBX, 10, 8, '#b8a888', '#6a5a44', -5);
const HIM4 = person(MAN(0), DBX + 1.2, -3.6, Math.PI * 0.95);
const HER4 = person(GIRL, DBX - 0.8, -2.2, Math.PI * 0.35);
const QQ4 = tag('？', { size: 90, w: 140, h: 140, bg: '#e24050', sx: 0.42 }); qs.add(QQ4);
const tTV = tag('ある日テレビに、犯人の新しい手配写真', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tTV);
const tLike = tag('その顔は、そばにいる男に似ていた', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tLike);

// ---------- 5段目. 夜の部屋（x=380）テレビ 2016 → 夕暮れの堤防（x=410）、つないだ手が、ためらって離れる ----------
const EX = 380;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N16 = tag('2016', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N16);
const SEX = EX + 30;
{ const sea = box(40, 0.04, 20, gl('#e89a6a')); sea.position.set(SEX, 0.0, -14); qs.add(sea); const wall = box(20, 1.0, 2, mat('#9a9a94')); wall.position.set(SEX, 0.5, -4); qs.add(wall);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 14), gl('#ffcf70')); sun.position.set(SEX + 3, 2.2, -24); qs.add(sun); }
const HE5 = person(MAN(0), SEX + 0.45, -4.0, Math.PI, 1.0);
const SHE5 = person(GIRL, SEX - 0.45, -4.0, Math.PI, 1.0);
const tYear = tag('2016年の、日本のミステリー映画', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tYear);
const tTrust = tag('愛した人を、信じられるか', { size: 46, w: 920, bg: '#e24050', sx: 1.95 }); qs.add(tTrust);

// ---------- 6段目. 決め手（x=460）。閉め切った部屋の白い壁に、黒く塗りつぶした大きな跡（読めない）と、カメラのフラッシュ → 2枚のマス（x=490）、漢字1つ＋ひらがな1つ ----------
const FX = 460;
room(FX, 9, 7, '#e8e4d8', '#8a7a62', -5);
const MARK6 = new THREE.Group(); { for (let i = 0; i < 6; i++) { const s = box(0.3 + R() * 0.8, 0.14 + R() * 0.1, 0.01, mat('#2a1a1c')); s.position.set(-0.6 + R() * 1.2, -0.6 + R() * 1.2, 0); s.rotation.z = R() * 3; MARK6.add(s); } }
MARK6.position.set(FX, 2.4, -4.88); qs.add(MARK6);
const SHEET6 = box(2.6, 2.2, 0.02, mat('#f4f0e6')); SHEET6.position.set(FX, 2.4, -4.86); qs.add(SHEET6);
const DET6 = person(COP, FX - 0.8, -2.6, Math.PI * 0.95);
const DET6B = person({ ...COP, shirt: '#4a4a52', pants: '#3a3a40' }, FX + 0.9, -2.8, Math.PI * 1.05);
const FLASH6 = new THREE.PointLight('#ffffff', 0, 10); FLASH6.position.set(FX + 0.4, 2, -1.6); qs.add(FLASH6);
const TX = FX + 30;
{ const wall = box(12, 8, 0.2, mat('#1a1418')); wall.position.set(TX, 4, -3.2); qs.add(wall); }
const TILES6 = [0, 1].map(i => { const g = new THREE.Group(); const t = box(1.5, 1.5, 0.14, mat(i === 0 ? '#e24050' : '#f4f0e6')); g.add(t);
  const lb = tag(i === 0 ? '漢字' : 'ひらがな', { size: 44, w: 260, h: 100, bg: 'rgba(0,0,0,0)', color: i === 0 ? '#ffffff' : '#14161c', sx: 0.95 }); lb.position.set(0, 0, 0.12); lb.userData.pop(1); g.add(lb);
  g.position.set(TX - 0.9 + i * 1.8, 2.0, -3); qs.add(g); return g; });
const tMark = tag('現場の壁に残された、漢字ひと文字', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tMark);
const tTitle = tag('タイトルは、その字＋ひらがな1文字', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tCase, tRun, tThree, tAccept, tPlaces, tLife, tTV, tLike, tYear, tTrust, tMark, tTitle, Q1, QQ4, N16];
function base() { S.reset(); ALL.forEach(x => x.visible = false); RED1.intensity = 0; FLASH6.intensity = 0; }

function shotCase(t, quiz = 0) { // 1段目 0〜9：ある夏、郊外の家で夫婦が殺された。犯人は顔を変えて、逃げ続けている（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -8); S.hemi.intensity = 0.7; S.key.intensity = 0.6; S.darken(0.45, '#3a1a20');
    const on = Math.sin(k * 9) > 0; SIREN1.position.set(AX + 2.4, 1.72, -3.65); SIREN1.material.color.set(on ? '#ff2a2a' : '#2a5aff');
    RED1.position.set(AX + 2.4, 2.4, -3.2); RED1.color.set(on ? '#ff3030' : '#3060ff'); RED1.intensity = 4;
    COPS1.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(k * 0.8 + i) * 0.4; });
    const u = ease(clamp(k / 4.4)); look(AX + lerp(-0.4, 0.0, u), lerp(2.4, 2.2, u), lerp(5.6, 4.6, u), AX + 0.6, 1.2, -7, 60);
    pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); S.aim(PSX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#1a1a20');
    WALKER1.position.x = PSX + 2.4 - v * 4.4; poseWalk(WALKER1, k * 6, 0.8);
    look(PSX + lerp(0.3, 0.1, v), lerp(1.7, 1.6, v), lerp(-0.2, -1.0, v), PSX, 1.7, -5.7, 58); }
  pin(tCase, 1.05); pin(tRun, 1.05);
  if (!quiz) { tCase.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tCase.visible = false; tRun.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotStranger(t) { // 2段目 9〜17：1年後、3つの町に、素性の知れない男が現れた。過去を語らない男を、周りは受け入れていく
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -10); S.hemi.intensity = 1.0; S.key.intensity = 0.9; qs.background.set('#c8b8a0'); qs.fog.color.set('#c8b8a0');
    WALK2.forEach((p, i) => { const a = (1 - i) * 0.35; const d = 2 + t * 0.8; p.position.set(BX - 2.2 + i * 2.2 - Math.sin(a) * (14 - d) * 0.15, 0, -14 + d); p.rotation.y = a * 0.6; poseWalk(p, t * 6 + i, 0.8);
      p.updateMatrixWorld(); BAG2[i].position.set(p.position.x, 1.15, p.position.z - 0.22); });
    const u = ease(t / 4.3); look(BX, lerp(2.4, 2.2, u), lerp(-2.0, -3.4, u), BX, 0.9, -12, 62); }
  else { const c = t - 4.3; S.aim(DNX, -3); S.hemi.intensity = 1.05; S.key.intensity = 0.85; BAG2.forEach(b => b.position.y = -5);
    DAD2.userData.arms[0].rotation.x = -1.2 * clamp(c / 1.2); const u2 = ease(clamp(c / 1.4));
    BOWL2.position.set(lerp(DNX + 0.6, DNX - 0.3, u2), 0.88 + Math.sin(u2 * 3.14) * 0.3, lerp(-3.0, -2.3, u2)); RICE2.position.set(BOWL2.position.x, BOWL2.position.y + 0.05, BOWL2.position.z);
    NEW2.userData.head.rotation.x = 0.2 + (c > 2 ? -0.15 : 0); NEW2.userData.arms[0].rotation.x = c > 1.5 ? -1.0 : -0.4;
    const v = ease(clamp(c / 3.7)); look(DNX + lerp(-2.8, -2.6, v), lerp(1.8, 1.75, v), lerp(-0.6, -1.0, v), DNX + 0.4, 0.9, -2.8, 58); }
  pin(tThree, 1.05); pin(tAccept, 1.05);
  tThree.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tThree.visible = false; tAccept.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPlaces(t) { // 3段目 17〜25：漁港の町、大都会、南の島。それぞれの場所で、新しい暮らしが始まる
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.8; qs.background.set('#f0a878'); qs.fog.color.set('#f0a878');
    PORT3.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t + i) * 0.2; p.userData.legs.forEach(l => l.rotation.x = -1.4); });
    const u = ease(t / 4.3); look(CX + lerp(-0.8, -0.4, u), lerp(2.6, 2.5, u), lerp(2.6, 1.8, u), CX, 1.0, -8, 58); }
  else if (t < 6.2) { const c = t - 4.3; S.aim(TKX, -3); S.hemi.intensity = 0.55; S.key.intensity = 0.4; S.darken(0.6, '#06080e');
    TK3.forEach((p, i) => { p.userData.arms[i].rotation.x = -1.0 - Math.sin(c * 4 + i) * 0.15; });
    look(TKX + 0.2, 2.3, 2.2 - c * 0.2, TKX, 0.8, -3, 58); }
  else { const c = t - 6.2; S.aim(ISX, -4); S.hemi.intensity = 1.35; S.key.intensity = 1.3; qs.background.set('#9ad8f0'); qs.fog.color.set('#9ad8f0');
    IS3[1].userData.arms[1].rotation.x = -1.2 - Math.sin(c * 5) * 0.4; IS3[0].userData.head.rotation.y = 0.4;
    look(ISX + 0.2 + c * 0.1, 1.6, 2.2 - c * 0.3, ISX + 0.2, 1.2, -4, 58); }
  pin(tPlaces, 1.05); pin(tLife, 1.05);
  tPlaces.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPlaces.visible = false; tLife.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPhoto(t) { // 4段目 25〜33：ある日テレビに、犯人の新しい手配写真。その顔は、そばにいる男に似ていた
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.8, '#05060a');
    FACE4.scale.setScalar(0.6 + ease(clamp((t - 0.6) / 1.4)) * 0.6);
    WATCH4.forEach((p, i) => { p.userData.head.rotation.x = 0; p.userData.head.rotation.y = t > 2.6 ? (i ? 0.5 : -0.5) : 0; });
    const u = ease(t / 4.3); look(DX + lerp(2.0, 1.7, u), lerp(1.9, 1.8, u), lerp(1.4, 0.8, u), DX - 0.2, 1.1, -4.4, 58); }
  else { const c = t - 4.3; S.aim(DBX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.5, '#0a0a10');
    HER4.userData.head.rotation.y = 0.3; HER4.userData.arms.forEach(a => a.rotation.x = -0.3);
    HIM4.userData.arms[0].rotation.x = -0.8 - Math.sin(c * 2) * 0.1;
    QQ4.position.set(DBX - 0.2, 1.75, -2.4); QQ4.userData.pop((c - 1.0) / 0.3);
    const v = ease(clamp(c / 3.7)); look(DBX + lerp(-2.0, -1.8, v), lerp(1.8, 1.75, v), lerp(0.8, 0.3, v), DBX + 0.4, 1.3, -3.0, 56); }
  pin(tTV, 1.05); pin(tLike, 1.05);
  tTV.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTV.visible = false; tLike.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2016年の、日本のミステリー映画。愛した人を、信じられるか
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N16.position.set(EX, 1.3, -4.6); N16.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(SEX, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.7; qs.background.set('#e8a070'); qs.fog.color.set('#e8a070');
    sit(HE5, 0.6); sit(SHE5, 0.6); const apart = ease(clamp((c - 1.6) / 1.4));
    HE5.userData.arms[0].rotation.set(-0.5 + apart * 0.4, 0, -0.4 + apart * 0.5); SHE5.userData.arms[1].rotation.set(-0.5 + apart * 0.4, 0, 0.4 - apart * 0.5);
    SHE5.userData.head.rotation.y = -0.4 * apart; SHE5.position.x = SEX - 0.45 - apart * 0.25;
    const v = ease(clamp(c / 4.7)); look(SEX + lerp(0.3, 0.1, v), lerp(1.7, 1.6, v), lerp(1.4, 0.8, v), SEX, 1.2, -6, 56); }
  pin(tYear, 1.05); pin(tTrust, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tTrust.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMark(t) { // 6段目 42〜49（決め手）：現場の壁に残された、漢字ひと文字。タイトルは、その字＋ひらがな1文字
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.55; S.key.intensity = 0.4; S.darken(0.5, '#10080a');
    const off = ease(clamp((t - 0.4) / 1.2)); SHEET6.position.y = 2.4 + off * 3.2; // 白い布がめくれて、跡が見える
    DET6.userData.head.rotation.x = -0.3; DET6B.userData.arms.forEach(a => a.rotation.x = -1.4);
    FLASH6.intensity = (t > 1.8 && (t % 0.9) < 0.12) ? 6 : 0;
    const u = ease(t / 3.4); look(FX + lerp(0.2, 0.1, u), lerp(1.8, 1.9, u), lerp(1.4, 0.6, u), FX, 2.0, -4.8, 58); }
  else { const c = t - 3.4; S.aim(TX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.75, '#08040a');
    TILES6.forEach((tl, i) => { tl.visible = c > 0.2 + i * 0.3; tl.rotation.y = Math.max(0, 1 - (c - 0.2 - i * 0.3) * 4) * 1.5; });
    const v = ease(clamp(c / 3.6)); look(TX, lerp(1.6, 1.6, v), lerp(4.4, 3.8, v), TX, 1.6, -3, 62); }
  pin(tMark, 1.05); pin(tTitle, 1.05);
  if (!late) tMark.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夏の住宅街に戻る）
  shotCase(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCase(t, 0) },
  { a: 9, b: 17, f: shotStranger },
  { a: 17, b: 25, f: shotPlaces },
  { a: 25, b: 33, f: shotPhoto },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotMark },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'ある夏、郊外の家で<br>夫婦が殺された。'],
  [4.6, 9.0, '犯人は顔を変えて、<br>逃げ続けている。'],
  [9.2, 13.2, '1年後、3つの町に、<br>素性の知れない男が現れた。'],
  [13.2, 17.0, '過去を語らない男を、<br>周りは受け入れていく。'],
  [17.2, 21.0, '漁港の町、大都会、<br>南の島。'],
  [21.0, 25.0, 'それぞれの場所で、<br>新しい暮らしが始まる。'],
  [25.2, 29.0, 'ある日テレビに、<br>犯人の新しい手配写真。'],
  [29.0, 33.0, 'その顔は、<br>そばにいる男に似ていた。'],
  [33.2, 37.4, '2016年の、<br>日本のミステリー映画。'],
  [37.4, 41.8, '愛した人を、<br>信じられるか。'],
  [42.2, 45.6, '現場の壁に残された、<br>漢字ひと文字。'],
  [45.6, 49.0, 'タイトルは、その字＋<br>ひらがな1文字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>怒り。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q261', v2: true, answer: '怒り',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 26110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'drone', 0.6], [2.6, 'whoosh'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [23.2, 'whoosh'], [25.0, 'whoosh'], [26.0, 'drone', 0.5], [29.4, 'whoosh'], [30.4, 'bubble'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [44.2, 'poof', 0.4], [45.6, 'whoosh'], [46.0, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '怒り': 'いかり', 'ある夏': 'あるなつ', '郊外の家': 'こうがいのいえ', '夫婦': 'ふうふ', '殺された': 'ころされた', '犯人': 'はんにん', '顔を変えて': 'かおをかえて', '逃げ続けている': 'にげつづけている', '1年後': 'いちねんご', '3つの町': 'みっつのまち', '素性の知れない男': 'すじょうのしれないおとこ', '現れた': 'あらわれた', '過去を語らない男': 'かこをかたらないおとこ', '周り': 'まわり', '受け入れていく': 'うけいれていく', '漁港の町': 'ぎょこうのまち', '大都会': 'だいとかい', '南の島': 'みなみのしま', '場所': 'ばしょ', '新しい暮らし': 'あたらしいくらし', '始まる': 'はじまる', 'ある日': 'あるひ', '手配写真': 'てはいしゃしん', 'その顔': 'そのかお', '似ていた': 'にていた', '2016年': 'にせんじゅうろくねん', '日本のミステリー映画': 'にほんのミステリーえいが', '愛した人': 'あいしたひと', '信じられるか': 'しんじられるか', '現場の壁': 'げんばのかべ', '残された': 'のこされた', '漢字ひと文字': 'かんじひともじ', 'その字': 'そのじ', 'ひらがな1文字': 'ひらがないちもじ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nある夏、郊外の家で事件が起きた。犯人は顔を変えて、逃げ続けている。1年後、3つの町に、素性の知れない男が現れた。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Netflix', '邦画', 'ミステリー'],
  },
});
applyQuizCards({ answer: '怒り', info: 'U-NEXT・Netflix｜映画・142分', answerSize: 150 });
