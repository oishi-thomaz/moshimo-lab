import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #234 過保護のカホコ（ドラマ・日本・2017年7月12日〜9月13日 日本テレビ系 水曜ドラマ・全10話。Prime Video・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/guo-bao-hu-nokahoko（定額：Amazon Prime Video）と
//   Filmarks の作品ページの配信欄 filmarks.com/dramas/1118/2391/vod（Prime Video・Hulu 見放題）で2026/12/14確認。
//   Filmarks 3.8・レビュー30,643件 filmarks.com/dramas/1118/2391）
// 確かめた事実（2026/12/14）：
//   ・ja.wikipedia.org 過保護のカホコ：2017年7月12日〜9月13日、日本テレビ系 水曜ドラマ、全10話。脚本 遊川和彦、主演 高畑充希（民放ドラマ初主演）。
//     エンディングテーマ 星野源「Family Song」。
//     あらすじ：ヒロインは全ての行動を親任せにする過保護の性格の箱入り娘で、外泊はおろか買物すらしたことがない。
//     性格が全く反対な青年との出逢いで、人生観が一変する。
//     主人公〈22〉は究極の箱入り娘。就活中だが内定が取れずにいる。喜びや不安が高まると「私、こんなの初めて!!」と叫ぶのが口癖。
//     母は駅への送迎や弁当作り、服のコーディネート（娘が2着を示し、母が指差した方を着る）、就活や色恋にも口出しする。夕食後には幼少期の娘のビデオを観るのが日課。
//     相手の青年〈24〉は同じ大学の美学生で、画家としての一本立ちを夢見て、ピザの宅配等のアルバイトで生計を立てている。思ったことはズバズバ言う。
// 構成（ヒント6段）：1 この家では、毎朝ママが服を決める・着るのは、22歳の大学生の娘 → 2 主人公は、買い物もしたことがない女の子・駅の送り迎えも、お弁当も、親まかせ
//   → 3 夜は家族で、子どもの頃のビデオを見る・就職活動は、まだ1社も受からない → 4 そこに現れたのは、口の悪い美大生・ピザを配りながら、画家を目指している
//   → 5 2017年の、日本のドラマ・箱入り娘が、はじめて世間を知る物語 → 6 決め手：口ぐせは、私、こんなの初めて！・エンディングは、星野源のFamily Song
// 恋の行方・家族の秘密・結末は言わない。人物の名前は字幕・札・小物に出さない（看板・本・服は文字なしの無地）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人と家は汎用の3D
const S = quizStage({ bg: '#1e2432', floor: '#3a3e48', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(23410);

const GIRL = { skin: '#f6d6bc', hair: '#2a1a12', shirt: '#f0a8b8', pants: '#e8dcc8', long: true, skirt: true };
const GIRL_PJ = { skin: '#f6d6bc', hair: '#2a1a12', shirt: '#c8d8f0', pants: '#c8d8f0', long: true };
const MOM = { skin: '#f0c8a8', hair: '#3a2418', shirt: '#8a5a7a', pants: '#3a3040', long: true, skirt: true };
const DAD = { skin: '#e8c0a0', hair: '#2a2420', shirt: '#e8e4dc', pants: '#3a3e4a', tie: true };
const BOY = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#3a3a40', pants: '#2a3446' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// ハンガーにかかったワンピース（文字なし）
function dress(c) { const g = new THREE.Group(); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI), mat('#c8c8d0')); hk.position.y = 0.62; g.add(hk);
  const bar = box(0.44, 0.03, 0.03, mat('#c8c8d0')); bar.position.y = 0.56; g.add(bar); const top = box(0.36, 0.4, 0.06, mat(c)); top.position.y = 0.34; g.add(top);
  const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.5, 12), mat(c)); sk.scale.z = 0.3; sk.position.y = -0.1; g.add(sk); return g; }
function house(x, z, col, roof) { const g = new THREE.Group(); const b = box(4, 3, 4, mat(col)); b.position.y = 1.5; g.add(b);
  const rf = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.8, 4), mat(roof)); rf.rotation.y = Math.PI / 4; rf.position.y = 3.9; g.add(rf);
  for (const s of [-1, 1]) { const w = box(0.9, 0.8, 0.04, gl('#ffe8b0')); w.position.set(s * 1.0, 1.9, 2.02); g.add(w); }
  const d = box(0.8, 1.5, 0.04, mat('#6a4a3a')); d.position.set(0, 0.75, 2.02); g.add(d); g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 朝の子ども部屋（x=20）。ママが2着のワンピースを両手でかかげる → パジャマの娘は、ママが指さすほうを受け取る ----------
const AX = 20;
room(AX, 10, 8, '#f4e4e0', '#c8a888', -6);
{ const bed = box(2.2, 0.5, 3, mat('#f0d0d8')); bed.position.set(AX + 3, 0.25, -4); qs.add(bed); const pl = box(0.9, 0.2, 0.5, mat('#ffffff')); pl.position.set(AX + 3, 0.6, -5.2); qs.add(pl);
  const win = box(1.8, 1.6, 0.04, gl('#cfe8fa')); win.position.set(AX - 1.6, 2.6, -5.88); qs.add(win);
  for (let i = 0; i < 4; i++) { const st = box(0.5, 0.5, 0.5, mat(['#f8c8d8', '#fff0c0', '#c8e8f8', '#e8d8f8'][i])); st.position.set(AX - 4.2, 0.25 + i * 0.5, -5.4); qs.add(st); } }
const MOM1 = person(MOM, AX - 0.6, -3.4, 0.25);
const DRESS1 = [dress('#f0a8b8'), dress('#a8c8e8')]; DRESS1.forEach(d => qs.add(d));
const GIRL1 = person(GIRL_PJ, AX + 0.9, -2.6, -0.6);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const PT1 = tag('こっち', { size: 52, w: 260, h: 120, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.62 }); qs.add(PT1);
const tMom = tag('この家では、毎朝ママが服を決める', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tMom);
const tGirl = tag('着るのは、22歳の大学生の娘', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tGirl);

// ---------- 2段目. 小さなお店のレジ（x=100）。財布を持ったまま固まる娘 → 駅前のロータリー、車から降りる娘に、ママがお弁当を手わたす ----------
const BX = 100;
room(BX, 10, 8, '#e8e4d8', '#a8a090', -6);
{ const ct = box(2.6, 1.0, 0.8, mat('#6a8a7a')); ct.position.set(BX + 0.6, 0.5, -3.6); qs.add(ct); const reg = box(0.5, 0.36, 0.4, mat('#3a3a40')); reg.position.set(BX + 1.2, 1.18, -3.6); qs.add(reg);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const it = box(0.3, 0.36, 0.26, mat(['#e86a5a', '#f2c14e', '#4fa3d1', '#5d8c3a', '#e9e4da'][(r + c) % 5])); it.position.set(BX - 4 + c * 0.5, 0.6 + r * 0.7, -5.6); qs.add(it); }
  for (let r = 0; r < 3; r++) { const sh = box(3.2, 0.06, 0.5, mat('#c8c0b0')); sh.position.set(BX - 2.75, 0.4 + r * 0.7, -5.6); qs.add(sh); } }
const CLERK2 = person({ skin: '#e8c0a0', hair: '#4a3426', shirt: '#4a7a6a', pants: '#2a2a30' }, BX + 0.9, -4.4, 0);
const GIRL2 = person(GIRL, BX + 0.4, -2.5, Math.PI);
const WALLET2 = box(0.2, 0.12, 0.05, mat('#e88aa0')); qs.add(WALLET2);
const DOTS2 = tag('…', { size: 60, w: 180, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.45 }); qs.add(DOTS2);
const STX = BX + 30;
{ const g = box(30, 0.04, 20, mat('#8a8a90')); g.position.set(STX, 0.02, -6); qs.add(g); const st = box(10, 4, 3, mat('#d8d4cc')); st.position.set(STX, 2, -11); qs.add(st);
  const rf = box(11, 0.3, 4, mat('#6a7a8a')); rf.position.set(STX, 4.15, -11); qs.add(rf); const ent = box(2.4, 2.4, 0.04, gl('#9ab8d0')); ent.position.set(STX, 1.2, -9.48); qs.add(ent);
  const curb = box(14, 0.2, 0.3, mat('#c8c8c8')); curb.position.set(STX, 0.1, -7.6); qs.add(curb); }
const CAR2 = new THREE.Group(); { const b = box(3.6, 0.8, 1.7, mat('#e8e4e0')); b.position.y = 0.6; CAR2.add(b); const tp = box(2.0, 0.6, 1.5, mat('#e8e4e0')); tp.position.set(-0.2, 1.3, 0); CAR2.add(tp);
  for (const s of [-1, 1]) { const w = box(1.8, 0.45, 0.04, gl('#3a4a5a')); w.position.set(-0.2, 1.3, s * 0.76); CAR2.add(w); for (const x of [-1.1, 1.1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), mat('#1a1a1a')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.32, s * 0.86); CAR2.add(wh); } } }
CAR2.position.set(STX - 0.6, 0, -6.4); qs.add(CAR2);
const MOM2 = person(MOM, STX - 1.3, -5.2, 0.4);
const GIRL2B = person(GIRL, STX + 0.2, -5.0, -0.6);
const BENTO2 = new THREE.Group(); { const b = box(0.34, 0.16, 0.24, mat('#f2c14e')); BENTO2.add(b); const k = box(0.36, 0.05, 0.05, mat('#e24050')); k.position.y = 0.09; BENTO2.add(k); } qs.add(BENTO2);
const tShop = tag('主人公は、買い物もしたことがない女の子', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tShop);
const tRide = tag('駅の送り迎えも、お弁当も、親まかせ', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRide);

// ---------- 3段目. 夜のリビング（x=180）。ソファに並ぶ両親と娘が、テレビに映る小さな子どもを見ている → 面接の部屋、3人の面接官の前で、赤い ✕ が並ぶ ----------
const CX = 180;
room(CX, 10, 8, '#e8d8c0', '#8a6a4a', -5.4);
{ const tvb = box(2.6, 0.5, 0.6, mat('#3a3030')); tvb.position.set(CX, 0.25, -4.8); qs.add(tvb);
  const sofa = box(3.4, 0.5, 1.0, mat('#7a5a4a')); sofa.position.set(CX, 0.35, -0.9); qs.add(sofa); const sb = box(3.4, 0.9, 0.3, mat('#7a5a4a')); sb.position.set(CX, 0.9, -0.3); qs.add(sb);
  const lamp = box(0.3, 0.5, 0.3, gl('#ffe0a0')); lamp.position.set(CX + 2.6, 1.2, -0.8); qs.add(lamp); }
const TV3 = box(2.4, 1.4, 0.08, gl('#f8e0b0')); TV3.position.set(CX, 1.3, -4.9); qs.add(TV3);
const KID3 = makePerson({ skin: '#f6d6bc', hair: '#2a1a12', shirt: '#f0a8b8', pants: '#f0a8b8', long: true, skirt: true, scale: 0.42 }); KID3.position.set(CX, 0.68, -4.82); qs.add(KID3);
const FAM3 = [person(DAD, CX - 1.1, -1.0, Math.PI), person(GIRL, CX, -1.0, Math.PI), person(MOM, CX + 1.1, -1.0, Math.PI)]; FAM3.forEach(p => sit(p, -0.3));
const L3 = new THREE.PointLight('#ffd8a0', 2.4, 7); L3.position.set(CX, 1.4, -3.6); qs.add(L3);
const IVX = CX + 30;
room(IVX, 10, 8, '#d8dce4', '#7a7a84', -6);
{ const tb = box(4, 0.08, 0.9, mat('#5a4a3a')); tb.position.set(IVX, 0.78, -4.4); qs.add(tb); const fr = box(4, 0.7, 0.06, mat('#4a3a2a')); fr.position.set(IVX, 0.42, -4.0); qs.add(fr); }
const BOARD3 = [-1.3, 0, 1.3].map((x, i) => { const p = person({ skin: ['#e8c0a0', '#f0c8a8', '#e0b898'][i], hair: ['#5a5a5a', '#1a1410', '#3a2a20'][i], shirt: '#2a2e3a', pants: '#2a2e3a', tie: i !== 1 }, IVX + x, -4.9, 0); sit(p, -0.3); return p; });
const GIRL3 = person({ ...GIRL, shirt: '#2a2e3a', pants: '#2a2e3a' }, IVX, -1.6, Math.PI); sit(GIRL3, -0.32);
const CHAIR3 = box(0.6, 0.06, 0.6, mat('#3a3a40')); CHAIR3.position.set(IVX, 0.48, -1.55); qs.add(CHAIR3);
const X3 = [0, 1, 2].map(() => { const t = tag('✕', { size: 90, w: 150, h: 150, bg: '#e24050', sx: 0.42 }); qs.add(t); return t; });
const tVideo = tag('夜は家族で、子どもの頃のビデオを見る', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tVideo);
const tJob = tag('就職活動は、まだ1社も受からない', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tJob);

// ---------- 4段目. 夜の住宅街（x=260）。屋根に箱をのせたバイクで、黒い服の青年が乗りつける → 散らかった小さな部屋で、キャンバスに絵の具をのせる青年 ----------
const DX = 260;
{ const g = box(40, 0.04, 20, mat('#4a4a52')); g.position.set(DX, 0.02, -6); qs.add(g); house(DX - 4, -10, '#e8dcc8', '#7a3a3a'); house(DX + 4, -10, '#d8e0e8', '#3a4a6a');
  const pole = box(0.12, 3.6, 0.12, mat('#2a2a2a')); pole.position.set(DX + 1.4, 1.8, -6.6); qs.add(pole); const lp = box(0.4, 0.2, 0.4, gl('#ffe8b0')); lp.position.set(DX + 1.4, 3.6, -6.6); qs.add(lp); }
const BIKE4 = new THREE.Group(); { const b = box(1.3, 0.5, 0.4, mat('#c83a3a')); b.position.y = 0.6; BIKE4.add(b); for (const x of [-0.55, 0.55]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 14), mat('#1a1a1a')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.28, 0); BIKE4.add(wh); }
  const bx = box(0.6, 0.5, 0.5, mat('#f4f0e6')); bx.position.set(-0.5, 1.15, 0); BIKE4.add(bx); const hb = box(0.06, 0.5, 0.6, mat('#3a3a3a')); hb.position.set(0.6, 1.0, 0); BIKE4.add(hb); } qs.add(BIKE4);
const BOY4 = person(BOY, DX, -5.2, -Math.PI / 2);
const PIZZA4 = box(0.5, 0.08, 0.5, mat('#f4f0e6')); qs.add(PIZZA4);
const HUH4 = tag('は？', { size: 54, w: 200, h: 120, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.5 }); qs.add(HUH4);
const PNX = DX + 30;
room(PNX, 8, 7, '#c8c0b0', '#6a5a4a', -5);
{ for (let i = 0; i < 6; i++) { const c = box(0.8 + R() * 0.4, 0.6 + R() * 0.4, 0.04, mat(['#e86a5a', '#4fa3d1', '#f2c14e', '#5d8c3a'][i % 4])); c.position.set(PNX - 3.4 + i * 0.5, 0.4 + (i % 2) * 0.1, -4.8 + i * 0.04); c.rotation.y = 0.1 * (i % 3); qs.add(c); }
  const mat2 = box(2, 0.12, 1, mat('#8a8a9a')); mat2.position.set(PNX + 2.4, 0.06, -3.8); qs.add(mat2); }
const EASEL4 = new THREE.Group(); { for (const s of [-1, 1]) { const l = box(0.06, 2.0, 0.06, mat('#8a6a4a')); l.position.set(s * 0.4, 1.0, 0); l.rotation.z = s * -0.12; EASEL4.add(l); }
  const cv = box(1.2, 0.9, 0.05, mat('#f8f4ea')); cv.position.set(0, 1.5, 0.06); EASEL4.add(cv); } EASEL4.position.set(PNX - 0.4, 0, -3.4); qs.add(EASEL4);
const STROKES4 = [0, 1, 2, 3, 4].map(i => { const s = box(0.12 + i * 0.03, 0.1, 0.01, mat(['#e86a5a', '#4fa3d1', '#f2c14e', '#e86a5a', '#5d8c3a'][i])); s.position.set(PNX - 0.8 + i * 0.18, 1.3 + (i % 3) * 0.18, -3.31); s.visible = false; qs.add(s); return s; });
const BOY4B = person(BOY, PNX + 0.5, -2.7, -2.4);
const tBoy = tag('そこに現れたのは、口の悪い美大生', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tBoy);
const tPaint = tag('ピザを配りながら、画家を目指している', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tPaint);

// ---------- 5段目. 夜の部屋（x=340）テレビ 2017 → 大きなリボンの箱のふたが開いて、中から娘が外の世界へ一歩ふみ出す ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N17 = tag('2017', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N17);
const BOXX = EX + 30;
{ const g = box(30, 0.04, 20, mat('#9ac87a')); g.position.set(BOXX, 0.02, -6); qs.add(g);
  for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.4, 8), mat('#4a8a5a')); t.position.set(BOXX - 9 + i * 3, 1.2, -12 - (i % 2) * 2); qs.add(t); }
  for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(['#f8c8d8', '#fff0a0', '#ffffff'][i % 3])); f.position.set(BOXX - 4 + R() * 8, 0.1, -2 - R() * 6); qs.add(f); } }
const GBOX5 = new THREE.Group(); { const b = box(1.8, 1.4, 1.8, mat('#f4f0f4')); b.position.y = 0.7; GBOX5.add(b); const r1 = box(1.84, 1.42, 0.2, mat('#e24050')); r1.position.y = 0.7; GBOX5.add(r1); const r2 = box(0.2, 1.42, 1.84, mat('#e24050')); r2.position.y = 0.7; GBOX5.add(r2); }
GBOX5.position.set(BOXX, 0, -5); qs.add(GBOX5);
const LID5 = new THREE.Group(); { const l = box(2.0, 0.24, 2.0, mat('#f4f0f4')); LID5.add(l); const r = box(2.02, 0.26, 0.2, mat('#e24050')); LID5.add(r); for (const s of [-1, 1]) { const bw = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 14), mat('#e24050')); bw.position.set(s * 0.2, 0.24, 0); bw.rotation.y = Math.PI / 2; LID5.add(bw); } } qs.add(LID5);
const GIRL5 = person(GIRL, BOXX, 0, -5);
const t2017 = tag('2017年の、日本のドラマ', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(t2017);
const tWorld = tag('箱入り娘が、はじめて世間を知る物語', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tWorld);

// ---------- 6段目. 決め手（x=420）。はじめてのバス停で、両手を上げてキラキラする娘 → 食卓を囲む家族と、宙に浮かぶ音符 ----------
const FX = 420;
{ const g = box(40, 0.04, 20, mat('#8a8a90')); g.position.set(FX, 0.02, -6); qs.add(g); const walk = box(12, 0.12, 3, mat('#c8c4bc')); walk.position.set(FX, 0.06, -5.2); qs.add(walk);
  const sh = box(3, 0.1, 1.4, mat('#4a6a8a')); sh.position.set(FX + 1.4, 2.6, -6.2); qs.add(sh); for (const s of [-1, 1]) { const p = box(0.1, 2.6, 0.1, mat('#4a6a8a')); p.position.set(FX + 1.4 + s * 1.3, 1.3, -6.7); qs.add(p); }
  const bench = box(1.8, 0.1, 0.5, mat('#8a6a4a')); bench.position.set(FX + 1.4, 0.55, -6.4); qs.add(bench);
  for (let i = 0; i < 5; i++) { const b = box(4, 5 + R() * 4, 4, mat(['#c8c0b0', '#b8c0c8'][i % 2])); b.position.set(FX - 10 + i * 5, 3, -14); qs.add(b); } }
const BUS6 = new THREE.Group(); { const b = box(6, 2.4, 2.2, mat('#f4f0e6')); b.position.y = 1.5; BUS6.add(b); const st = box(6.02, 0.4, 2.22, mat('#3a8a5a')); st.position.y = 0.8; BUS6.add(st);
  for (let k = 0; k < 5; k++) { const w = box(0.9, 0.8, 0.04, gl('#9ab8d0')); w.position.set(-2.2 + k * 1.1, 2.1, 1.12); BUS6.add(w); } } BUS6.position.set(FX + 6, 0, -8.6); qs.add(BUS6);
const GIRL6 = person(GIRL, FX - 0.2, -4.8, 0.3);
const SPARK6 = [0, 1, 2, 3, 4, 5].map(i => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), gl(['#ffe060', '#ffffff', '#f8a8c8'][i % 3])); s.userData.p = i / 6; qs.add(s); return s; });
const WOW6 = tag('！！', { size: 70, w: 200, h: 130, bg: '#e24050', sx: 0.5 }); qs.add(WOW6);
const DINX = FX + 30;
room(DINX, 10, 8, '#f0e4d0', '#a07a5a', -6);
{ const tb = box(2.8, 0.08, 1.4, mat('#a87a50')); tb.position.set(DINX, 0.78, -3.4); qs.add(tb); for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.1, 0.76, 0.1, mat('#7a5a3a')); l.position.set(DINX + a * 1.3, 0.38, -3.4 + b * 0.6); qs.add(l); }
  for (let i = 0; i < 4; i++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.04, 16), mat('#ffffff')); pl.position.set(DINX - 0.9 + i * 0.6, 0.84, -3.4 + (i % 2 ? 0.35 : -0.35)); qs.add(pl); }
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 16, 1, true), mat('#e8c060')); lamp.position.set(DINX, 2.8, -3.4); qs.add(lamp); }
const FAM6 = [person(DAD, DINX - 1.9, -3.4, Math.PI / 2), person(MOM, DINX + 1.9, -3.4, -Math.PI / 2), person(GIRL, DINX, -4.5, 0)]; FAM6.forEach(p => sit(p, -0.32));
const LD6 = new THREE.PointLight('#ffd8a0', 3, 7); LD6.position.set(DINX, 2.4, -3.2); qs.add(LD6);
const NOTES6 = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), gl('#e6b450')); h.scale.set(1.3, 1, 0.6); g.add(h); const st = box(0.025, 0.32, 0.025, gl('#e6b450')); st.position.set(0.1, 0.16, 0); g.add(st); g.userData.p = i / 6; qs.add(g); NOTES6.push(g); }
const tFirst = tag('口ぐせは、私、こんなの初めて！', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tFirst);
const tSong = tag('エンディングは、星野源のFamily Song', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tSong);

// ---------- shots ----------
const ALL = [tMom, tGirl, tShop, tRide, tVideo, tJob, tBoy, tPaint, t2017, tWorld, tFirst, tSong, Q1, PT1, DOTS2, ...X3, HUH4, N17, WOW6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotMorning(t, quiz = 0) { // 1段目 0〜9：この家では、毎朝ママが服を決める。着るのは、22歳の大学生の娘（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -3); S.hemi.intensity = 1.25; S.key.intensity = 1.1;
  const k = quiz ? 3.0 : t;
  MOM1.userData.arms.forEach(a => { a.rotation.x = -1.5; a.rotation.z = 0; });
  const ch = k > 5.6; // ママが指さして、娘が受け取る
  DRESS1.forEach((d, i) => { const s = i ? 1 : -1; d.position.set(AX - 0.6 + s * 0.62, 1.5, -2.7); d.rotation.y = 0.25; d.visible = true; });
  if (ch) { MOM1.userData.arms[0].rotation.x = -1.2; const u = ease(clamp((k - 5.6) / 1.4)); DRESS1[0].position.set(lerp(AX - 1.22, AX + 0.75, u), 1.5 - u * 0.45, lerp(-2.7, -2.2, u)); GIRL1.userData.arms[1].rotation.x = -1.1 * u; }
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(0.5, 0.4, u), lerp(1.75, 1.7, u), lerp(1.9, 1.5, u), AX - 0.1, 1.35, -2.9, 58);
    pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(2.6, 2.3, v), lerp(1.9, 1.85, v), lerp(1.8, 1.4, v), AX, 1.25, -2.9, 58);
    PT1.position.set(AX - 1.25, 2.25, -2.7); PT1.userData.pop((k - 5.0) / 0.3); if (quiz) { pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(1); PT1.visible = false; } }
  GIRL1.userData.head.rotation.y = 0.3; GIRL1.userData.head.rotation.x = 0.1;
  pin(tMom, 1.05); pin(tGirl, 1.05);
  if (!quiz) { tMom.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tMom.visible = false; tGirl.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotShop(t) { // 2段目 9〜17：主人公は、買い物もしたことがない女の子。駅の送り迎えも、お弁当も、親まかせ
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    GIRL2.userData.arms[0].rotation.x = -0.9; WALLET2.position.set(BX + 0.68, 1.0, -2.9); GIRL2.userData.head.rotation.x = 0.25; GIRL2.position.x = BX + 0.4 + Math.sin(t * 9) * 0.01;
    CLERK2.userData.arms[1].rotation.x = -0.7; CLERK2.userData.head.rotation.z = 0.15;
    DOTS2.position.set(BX + 0.3, 2.45, -2.5); DOTS2.userData.pop((t - 1.2) / 0.3);
    const u = ease(t / 4.3); look(BX + lerp(-2.3, -2.1, u), lerp(1.8, 1.75, u), lerp(-4.3, -4.5, u), BX + 0.5, 1.35, -2.8, 56); }
  else { const c = t - 4.3; S.aim(STX, -6); S.hemi.intensity = 1.25; S.key.intensity = 1.15;
    MOM2.userData.arms[1].rotation.x = -1.3; GIRL2B.userData.arms[0].rotation.x = -1.2 * clamp(c / 1.2);
    const u2 = ease(clamp(c / 1.4)); BENTO2.position.set(lerp(STX - 1.0, STX - 0.4, u2), 1.18, -4.85);
    const v = ease(clamp(c / 3.7)); look(STX + lerp(-0.2, -0.5, v), lerp(2.1, 2.0, v), lerp(-0.6, -1.3, v), STX - 0.5, 1.2, -5.2, 56); }
  pin(tShop, 1.05); pin(tRide, 1.05);
  tShop.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tShop.visible = false; tRide.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotNight(t) { // 3段目 17〜25：夜は家族で、子どもの頃のビデオを見る。就職活動は、まだ1社も受からない
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.8, '#06080e');
    KID3.rotation.y = Math.sin(t * 2) * 0.4; poseWalk(KID3, t * 5, 0.6); KID3.position.y = 0.68;
    FAM3.forEach((p, i) => { p.userData.head.rotation.y = 0; p.userData.arms[i % 2].rotation.x = i === 2 ? -0.6 - Math.sin(t * 3) * 0.2 : -0.3; });
    const u = ease(t / 4.3); look(CX + lerp(0.9, 0.7, u), lerp(2.0, 1.9, u), lerp(2.6, 1.9, u), CX, 1.0, -2.8, 58); }
  else { const c = t - 4.3; S.aim(IVX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    BOARD3.forEach((p, i) => { p.userData.head.rotation.x = 0.15; p.userData.head.rotation.z = (i - 1) * 0.1; });
    GIRL3.userData.head.rotation.x = c > 1.4 ? 0.35 : 0; GIRL3.userData.arms.forEach(a => a.rotation.x = -0.9);
    X3.forEach((x, i) => { x.position.set(IVX - 1.3 + i * 1.3, 2.25, -4.7); x.userData.pop((c - 0.6 - i * 0.45) / 0.25); });
    const v = ease(clamp(c / 3.7)); look(IVX + lerp(0.7, 0.5, v), lerp(2.0, 1.9, v), lerp(1.8, 1.3, v), IVX, 1.4, -3.4, 62); }
  pin(tVideo, 1.05); pin(tJob, 1.05);
  tVideo.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tVideo.visible = false; tJob.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBoy(t) { // 4段目 25〜33：そこに現れたのは、口の悪い美大生。ピザを配りながら、画家を目指している
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -6); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.7, '#080a14');
    const u = ease(clamp(t / 1.6)); BIKE4.position.set(DX - 4 + u * 3.2, 0, -6.2); BOY4.position.set(DX - 4 + u * 3.2 + 0.1, 0.25, -6.2); BOY4.userData.legs.forEach(l => l.rotation.x = -0.9); BOY4.userData.arms.forEach(a => a.rotation.x = -1.2);
    if (t > 1.8) { BOY4.position.set(DX - 0.2, 0, -5.2); BOY4.rotation.y = 0.2; BOY4.userData.legs.forEach(l => l.rotation.x = 0); BOY4.userData.arms[0].rotation.x = -1.3; BOY4.userData.arms[1].rotation.x = 0; BOY4.userData.head.rotation.z = 0.15;
      PIZZA4.visible = true; PIZZA4.position.set(DX - 0.5, 1.15, -4.8); HUH4.position.set(DX - 0.2, 2.45, -5.0); HUH4.userData.pop((t - 2.4) / 0.3); } else PIZZA4.visible = false;
    const v = ease(t / 4.3); look(DX + lerp(1.4, 1.1, v), lerp(1.9, 1.8, v), lerp(-1.0, -1.6, v), DX - 0.4, 1.3, -5.6, 58); }
  else { const c = t - 4.3; PIZZA4.visible = false; S.aim(PNX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
    BOY4B.userData.arms[1].rotation.x = -1.4 - Math.sin(c * 5) * 0.25; BOY4B.userData.head.rotation.x = 0.05;
    STROKES4.forEach((s, i) => s.visible = c > 0.4 + i * 0.5);
    const v = ease(clamp(c / 3.7)); look(PNX + lerp(1.8, 1.6, v), lerp(2.0, 1.9, v), lerp(0.4, 0.0, v), PNX - 0.1, 1.3, -3.2, 56); }
  pin(tBoy, 1.05); pin(tPaint, 1.05);
  tBoy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoy.visible = false; tPaint.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2017年の、日本のドラマ。箱入り娘が、はじめて世間を知る物語
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N17.position.set(EX, 1.3, -4.6); N17.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(BOXX, -5); S.hemi.intensity = 1.3; S.key.intensity = 1.2; qs.background.set('#a8d0f0'); qs.fog.color.set('#a8d0f0');
    const o = ease(clamp((c - 0.3) / 1.2)); LID5.position.set(BOXX - o * 1.6, 1.52 + o * 0.6 - o * o * 0.9, -5); LID5.rotation.z = o * 1.1;
    const s = ease(clamp((c - 1.2) / 2.2)); GIRL5.position.set(BOXX, lerp(0.2, 0, s), lerp(-5, -3.4, s)); poseWalk(GIRL5, c * 5, s < 1 && s > 0 ? 0.6 : 0); GIRL5.userData.head.rotation.y = Math.sin(c * 2) * 0.4;
    GIRL5.visible = c > 1.0;
    const v = ease(clamp(c / 4.7)); look(BOXX + lerp(2.2, 1.8, v), lerp(2.2, 2.0, v), lerp(1.4, 0.8, v), BOXX, 1.2, -4.4, 58); }
  pin(t2017, 1.05); pin(tWorld, 1.05);
  t2017.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2017.visible = false; tWorld.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFirst(t) { // 6段目 42〜49（決め手）：口ぐせは、私、こんなの初めて！ エンディングは、星野源のFamily Song
  base(); lift(0);
  const late = t > 3.4;
  NOTES6.forEach(n => n.visible = false); SPARK6.forEach(s => s.visible = false);
  if (!late) { S.aim(FX, -6); S.hemi.intensity = 1.25; S.key.intensity = 1.1; qs.background.set('#b8d8f0'); qs.fog.color.set('#b8d8f0');
    BUS6.position.x = FX + 6 - ease(clamp(t / 1.6)) * 4;
    GIRL6.userData.arms.forEach((a, i) => { a.rotation.x = -2.8; a.rotation.z = (i ? -1 : 1) * 0.3; }); GIRL6.position.y = Math.abs(Math.sin(t * 6)) * 0.12;
    SPARK6.forEach((s, i) => { const u = (t * 0.6 + s.userData.p) % 1; const a = s.userData.p * 6.28 + t; s.position.set(FX - 0.2 + Math.cos(a) * 0.8, 1.2 + u * 1.6, -4.8 + Math.sin(a) * 0.5); s.rotation.y = t * 3; s.visible = true; });
    WOW6.position.set(FX + 0.45, 2.55, -4.7); WOW6.userData.pop((t - 0.6) / 0.3);
    const u = ease(t / 3.4); look(FX + lerp(0.6, 0.4, u), lerp(1.8, 1.75, u), lerp(-1.4, -2.0, u), FX - 0.1, 1.4, -4.8, 56); }
  else { const c = t - 3.4; S.aim(DINX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.3, '#2a1a10');
    FAM6.forEach((p, i) => { p.userData.arms[0].rotation.x = -1.0 - Math.sin(c * 3 + i) * 0.15; p.userData.head.rotation.x = 0.1; });
    NOTES6.forEach((n, i) => { const u = (c * 0.3 + n.userData.p) % 1; n.position.set(DINX - 1.2 + n.userData.p * 2.4, 1.5 + u * 0.8, -3.6 + Math.sin(u * 6 + i) * 0.3); n.visible = true; });
    const v = ease(clamp(c / 3.6)); look(DINX + lerp(0.5, 0.3, v), lerp(2.4, 2.3, v), lerp(0.2, -0.3, v), DINX, 1.1, -3.6, 58); }
  pin(tFirst, 1.05); pin(tSong, 1.05);
  if (!late) tFirst.userData.pop((t - 0.3) / 0.35); else tSong.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：このドラマ、わかった？（朝の部屋に戻る）
  shotMorning(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotMorning(t, 0) },
  { a: 9, b: 17, f: shotShop },
  { a: 17, b: 25, f: shotNight },
  { a: 25, b: 33, f: shotBoy },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotFirst },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'この家では、毎朝<br>ママが服を決める。'],
  [4.6, 9.0, '着るのは、<br>22歳の大学生の娘。'],
  [9.2, 13.2, '主人公は、買い物も<br>したことがない女の子。'],
  [13.2, 17.0, '駅の送り迎えも、お弁当も、<br>親まかせ。'],
  [17.2, 21.0, '夜は家族で、<br>子どもの頃のビデオを見る。'],
  [21.0, 25.0, '就職活動は、<br>まだ1社も受からない。'],
  [25.2, 29.0, 'そこに現れたのは、<br>口の悪い美大生。'],
  [29.0, 33.0, 'ピザを配りながら、<br>画家を目指している。'],
  [33.2, 37.4, '2017年の、<br>日本のドラマ。'],
  [37.4, 41.8, '箱入り娘が、<br>はじめて世間を知る物語。'],
  [42.2, 45.6, '口ぐせは、<br>私、こんなの初めて！'],
  [45.6, 49.0, 'エンディングは、<br>星野源のFamily Song。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>過保護のカホコ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q234', v2: true, answer: '過保護のカホコ',
    title: 'このドラマのタイトルは？',
    titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 23410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.6, 'bubble'], [5.0, 'bubble'], [9.0, 'whoosh'], [10.4, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [21.9, 'buzz', 0.35], [22.4, 'buzz', 0.35], [22.8, 'buzz', 0.35], [25.0, 'whoosh'], [27.6, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.8, 'poof', 0.5], [42.0, 'whoosh'], [42.8, 'bubble'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '過保護のカホコ': 'かほごのカホコ', 'この家': 'このいえ', '毎朝': 'まいあさ', '服を決める': 'ふくをきめる', '着るのは': 'きるのは', '22歳': 'にじゅうにさい', '大学生の娘': 'だいがくせいのむすめ', '主人公': 'しゅじんこう', '買い物': 'かいもの', '女の子': 'おんなのこ', '駅の送り迎え': 'えきのおくりむかえ', 'お弁当': 'おべんとう', '親まかせ': 'おやまかせ', '夜は家族で': 'よるはかぞくで', '子どもの頃': 'こどものころ', '見る': 'みる', '就職活動': 'しゅうしょくかつどう', '1社も受からない': 'いっしゃもうからない', '現れた': 'あらわれた', '口の悪い美大生': 'くちのわるいびだいせい', '配りながら': 'くばりながら', '画家を目指している': 'がかをめざしている', '2017年': 'にせんじゅうななねん', '日本のドラマ': 'にほんのドラマ', '箱入り娘': 'はこいりむすめ', '世間を知る物語': 'せけんをしるものがたり', '口ぐせ': 'くちぐせ', '私、こんなの初めて': 'わたし、こんなのはじめて', '星野源': 'ほしのげん', 'Family Song': 'ファミリーソング', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\nこの家では、毎朝ママが服を決める。着るのは、22歳の大学生の娘。主人公は、買い物もしたことがない女の子。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Hulu', '日本のドラマ', 'ドラマ好き'],
  },
});
applyQuizCards({ answer: '過保護のカホコ', info: 'Prime Video・Hulu｜日本のドラマ', answerSize: 120 });
