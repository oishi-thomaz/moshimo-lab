import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #222 帝一の國（映画・日本・2017年・118分。Netflix・U-NEXT・FOD で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/di-noguo（定額：FOD・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄（U-NEXT・DMM TV・FOD・Netflix 見放題）で2026/12/11確認。
//   Filmarks 3.8・レビュー196,317件 filmarks.com/movies/67551（上映日 2017年4月29日・日本・118分））
// 確かめた事実（2026/12/11）：
//   ・JustWatch の作品紹介（公式のあらすじ）：全国屈指のエリートが集まる超名門・海帝高校に、「総理大臣になって自分の国を作る」という
//     壮大な夢を持った1年生が首席で入学してくる。夢の実現には生徒会長になることが絶対条件で、2年後の生徒会長選挙で優位に立つべく、
//     今年度の立候補者3人のうち有力と見られる先輩に付くことにする。1組のルーム長になった主人公は6組のルーム長と友情を深めるが、
//     ライバルの妨害を受ける。
//   ・ja.wikipedia.org 帝一の國：古屋兎丸による日本の漫画作品。『ジャンプSQ.19』『ジャンプスクエア』（集英社）で連載
// 構成（ヒント6段）：1 高校の生徒会選挙に、みんな本気・ライバルの妨害も、日常茶飯事 → 2 主人公は、首席で入学した1年生・夢は、総理大臣になること
//   → 3 舞台は、エリートが集まる超名門校・生徒会長になることが、絶対条件 → 4 2年後の選挙のため、有力な先輩に付く・別のクラスの長と、友情が芽生える
//   → 5 2017年の、日本映画・原作は、ジャンプスクエアの漫画 → 6 決め手：総理大臣になって、自分の国を作る・学校の中で、本気の権力争い
// 選挙の結果・だれが勝つか・結末は言わない。人物の名前・学校の名前は字幕・札・小物に出さない。映画の映像・ポスター・ロゴ・俳優の顔・
//   有名な場面の構図（ピアノ・太鼓の場面など）は使わない。人は汎用の3D
const S = quizStage({ bg: '#1a2030', floor: '#3a3a40', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(22210);

const UNI = (i, o = {}) => ({ skin: ['#f0c8a8', '#e8c0a0', '#e0b48c'][i % 3], hair: ['#1a1a1a', '#2a2420', '#3a2a1c'][i % 3], shirt: '#1a1c24', pants: '#1a1c24', ...o });
const HERO = UNI(0, { hair: '#141414' });
const SENP = UNI(1, { shirt: '#22263a', pants: '#22263a', hair: '#3a2a1c' });
const RIVAL = UNI(2, { hair: '#5a3a20' });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 6, 0.2, mat(wall)); bw.position.set(x, 3, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 6, d, mat(wall)); sw.position.set(x + s * w / 2, 3, zBack + d / 2); qs.add(sw); } }
function collar(p) { const c = box(0.3, 0.1, 0.3, mat('#0e0f14')); c.position.y = 1.48; p.add(c); for (let i = 0; i < 3; i++) { const b = box(0.04, 0.04, 0.02, mat('#d8b040')); b.position.set(0, 1.36 - i * 0.16, 0.15); p.add(b); } return p; }
function student(o, x, z, ry) { return collar(person(o, x, z, ry)); }

// ---------- 1段目. 講堂（x=20）。演台と投票箱、票を入れる生徒たちの列、ひそひそ話 → 廊下で、だれかのポスターが破られて床に ----------
const AX = 20;
room(AX, 14, 12, '#c8b898', '#8a6a48', -7);
{ const stg = box(8, 0.8, 3, mat('#6a4a30')); stg.position.set(AX, 0.4, -5.4); qs.add(stg); const cur = box(9, 5, 0.1, mat('#8a2a2a')); cur.position.set(AX, 3.3, -6.85); qs.add(cur);
  const pod = box(1.0, 1.1, 0.6, mat('#5a3a20')); pod.position.set(AX, 1.35, -5.0); qs.add(pod); }
const BALLOT1 = box(0.9, 0.8, 0.7, mat('#e0dcd0')); BALLOT1.position.set(AX + 1.8, 0.4, -2.6); qs.add(BALLOT1);
const SLOT1 = box(0.4, 0.02, 0.06, mat('#1a1a1a')); SLOT1.position.set(AX + 1.8, 0.81, -2.6); qs.add(SLOT1);
const SLIP1 = box(0.16, 0.24, 0.01, mat('#f4f0e4')); qs.add(SLIP1);
const LINE1 = []; for (let i = 0; i < 6; i++) LINE1.push(student(UNI(i), AX + 1.8, -1.6 + i * 0.9, Math.PI));
const WHIS1 = [student(UNI(1), AX - 2.2, -2.0, 0.8), student(UNI(2), AX - 1.4, -1.8, -0.9)];
const HALLX = AX + 30;
room(HALLX, 6, 14, '#e0d8c8', '#9a8a70', -9);
{ for (let i = 0; i < 4; i++) { const w = box(1.6, 1.6, 0.04, gl('#9ac8e8')); w.position.set(HALLX - 2.98, 2.4, -7 + i * 3); w.rotation.y = Math.PI / 2; qs.add(w); } }
const POST1 = []; for (let i = 0; i < 3; i++) { const p = box(0.9, 1.2, 0.02, mat(['#f4e0a0', '#a0d0f0', '#f0a0a0'][i])); p.position.set(HALLX + 2.88, 2.0, -6 + i * 2); p.rotation.y = -Math.PI / 2; qs.add(p); POST1.push(p);
  const face = box(0.4, 0.4, 0.02, mat('#c8a888')); face.position.set(HALLX + 2.86, 2.2, -6 + i * 2); face.rotation.y = -Math.PI / 2; qs.add(face); }
const RIV1 = student(RIVAL, HALLX + 1.6, -4.4, Math.PI / 2);
const TORN1 = [0, 1].map(i => { const p = box(0.45, 1.2, 0.02, mat('#a0d0f0')); qs.add(p); return p; });
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const VOTE1 = tag('投票', { size: 56, w: 240, h: 120, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.62 }); qs.add(VOTE1);
const tVote = tag('高校の生徒会選挙に、みんな本気', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tVote);
const tFoul = tag('ライバルの妨害も、日常茶飯事', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tFoul);

// ---------- 2段目. 入学式（x=100）。壇上で一人だけ前に出る新入生、ならぶ生徒の列 → 夜、窓から大きな議事堂のような建物を見上げる ----------
const BX = 100;
room(BX, 16, 14, '#d8ccb4', '#8a6a48', -8);
{ const stg = box(10, 0.8, 3, mat('#6a4a30')); stg.position.set(BX, 0.4, -6.4); qs.add(stg); const bn = box(8, 1.0, 0.06, mat('#f4f0e4')); bn.position.set(BX, 4.2, -7.85); qs.add(bn);
  for (let i = 0; i < 2; i++) { const fl = box(0.9, 1.6, 0.04, mat('#c8a040')); fl.position.set(BX - 4.4 + i * 8.8, 3.4, -7.8); qs.add(fl); } }
const ROWS2 = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) ROWS2.push(student(UNI(r * 7 + c), BX - 4.2 + c * 1.4, -1.0 + r * 1.3, Math.PI));
const HERO2 = student(HERO, BX, -5.6, 0); HERO2.position.y = 0.8;
const SPOT2 = new THREE.SpotLight('#fff0d0', 0, 12, 0.3, 0.5, 1.0); SPOT2.position.set(BX, 6, -3); SPOT2.target.position.set(BX, 0.8, -5.6); qs.add(SPOT2); qs.add(SPOT2.target);
const NIGHTX = BX + 30;
{ const rl = box(8, 0.08, 0.08, mat('#8a8a90')); rl.position.set(NIGHTX, 1.0, -3.4); qs.add(rl); for (let i = 0; i < 5; i++) { const p = box(0.08, 1.0, 0.08, mat('#8a8a90')); p.position.set(NIGHTX - 4 + i * 2, 0.5, -3.4); qs.add(p); }
  const g = box(40, 0.04, 30, mat('#1a2030')); g.position.set(NIGHTX, 0.0, -30); qs.add(g);
  const hall = box(16, 4, 4, mat('#d8d4c8')); hall.position.set(NIGHTX, 4, -30); qs.add(hall); const tw = box(3.2, 6, 3.2, mat('#e0dcd0')); tw.position.set(NIGHTX, 9, -30); qs.add(tw);
  const tp = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3, 4), mat('#c8c4b8')); tp.rotation.y = Math.PI / 4; tp.position.set(NIGHTX, 13.5, -30); qs.add(tp);
  const sl = new THREE.PointLight('#fff0c0', 30, 30); sl.position.set(NIGHTX, 8, -22); qs.add(sl); }
const HERO2b = student(HERO, NIGHTX + 0.6, -2.4, Math.PI);
const N1 = tag('首席', { size: 80, w: 320, h: 150, bg: '#e6b450', color: '#14161c', sx: 1.2 }); qs.add(N1);
const tTop = tag('主人公は、首席で入学した1年生', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tTop);
const tPM = tag('夢は、総理大臣になること', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tPM);

// ---------- 3段目. 超名門校（x=180）。時計塔のある大きな校舎と、そろって歩く生徒たち → 階段のいちばん上に、ひとつだけの立派な椅子 ----------
const CX = 180;
{ const g = box(60, 0.04, 40, mat('#8a9a7a')); g.position.set(CX, 0.02, -10); qs.add(g);
  const main = box(26, 8, 6, mat('#a8583a')); main.position.set(CX, 4, -20); qs.add(main);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { const w = box(1.2, 1.6, 0.04, gl('#f0e8c8')); w.position.set(CX - 11.5 + i * 2.55, 2.4 + r * 3, -16.96); qs.add(w); }
  const tw = box(4, 8, 4, mat('#b8684a')); tw.position.set(CX, 12, -19); qs.add(tw); const clk = new THREE.Mesh(new THREE.CircleGeometry(1.2, 24), mat('#f4f0e4')); clk.position.set(CX, 13, -16.95); qs.add(clk);
  const hand = box(0.08, 0.9, 0.02, mat('#1a1a1a')); hand.position.set(CX, 13.35, -16.9); qs.add(hand); const rf = new THREE.Mesh(new THREE.ConeGeometry(3.2, 3, 4), mat('#3a4a5a')); rf.rotation.y = Math.PI / 4; rf.position.set(CX, 17.5, -19); qs.add(rf);
  for (const k of [-1, 1]) { const gp = box(1.0, 3.6, 1.0, mat('#6a6a6a')); gp.position.set(CX + k * 4, 1.8, -6); qs.add(gp); }
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 8), mat('#2e5a34')); t.position.set(CX - 14 + i * 5.6, 2, -12); qs.add(t); } }
const MARCH3 = []; for (let i = 0; i < 14; i++) { const p = student(UNI(i), CX - 1.6 + (i % 4) * 1.05, 0, Math.PI); p.userData.o = { r: Math.floor(i / 4) }; MARCH3.push(p); }
const STAIRX = CX + 40;
room(STAIRX, 12, 12, '#d8ccb4', '#8a6a48', -10);
{ for (let i = 0; i < 8; i++) { const s = box(5, 0.3, 0.8, mat('#a88a68')); s.position.set(STAIRX, 0.15 + i * 0.3, -1.6 - i * 0.8); s.scale.y = 1 + i; s.position.y = (0.3 * (1 + i)) / 2; qs.add(s); }
  const rug = box(1.4, 0.02, 8, mat('#a82a2a')); rug.position.set(STAIRX, 0.04, -1); qs.add(rug); }
const CHAIR3 = new THREE.Group(); { const m = mat('#7a1e1e'); const seat = box(1.2, 0.3, 1.0, m); seat.position.y = 0.6; CHAIR3.add(seat); const back = box(1.2, 1.8, 0.24, m); back.position.set(0, 1.5, -0.4); CHAIR3.add(back); const top = box(1.4, 0.24, 0.3, mat('#d8b040')); top.position.set(0, 2.5, -0.4); CHAIR3.add(top);
  for (const k of [-1, 1]) { const a = box(0.2, 0.5, 1.0, mat('#d8b040')); a.position.set(k * 0.6, 0.95, 0); CHAIR3.add(a); } } CHAIR3.position.set(STAIRX, 2.4, -8.4); qs.add(CHAIR3);
const CL3 = new THREE.PointLight('#ffe8b0', 0, 8); CL3.position.set(STAIRX, 5.5, -6); qs.add(CL3);
const tElite = tag('舞台は、エリートが集まる超名門校', { size: 38, w: 980, bg: '#14161c', sx: 2.15 }); qs.add(tElite);
const tMust = tag('生徒会長になることが、絶対条件', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tMust);

// ---------- 4段目. 生徒会室（x=260）。有力な先輩の前で、深く頭を下げる主人公 → 夕方の教室、別のクラスの長と握手 ----------
const DX = 260;
room(DX, 10, 8, '#c8b898', '#7a5a40', -5.4);
{ const desk = box(3, 0.9, 1.2, mat('#5a3a20')); desk.position.set(DX, 0.45, -4.0); qs.add(desk); const win = box(3, 2, 0.04, gl('#c8e0f0')); win.position.set(DX, 3.0, -5.28); qs.add(win); }
const SENP4 = student(SENP, DX, -4.8, 0); const HERO4 = student(HERO, DX + 0.2, -2.4, Math.PI);
const AIDES4 = [student(UNI(4), DX - 2.2, -4.2, 0.5), student(UNI(5), DX + 2.2, -4.2, -0.5)];
const CLSX = DX + 40;
room(CLSX, 12, 10, '#e0d4bc', '#a8885a', -6);
{ const bd = box(6, 1.8, 0.06, mat('#2a4a3a')); bd.position.set(CLSX, 2.6, -5.86); qs.add(bd);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const d = box(0.9, 0.06, 0.6, mat('#a8885a')); d.position.set(CLSX - 3 + c * 2, 0.75, -3.6 + r * 1.6); qs.add(d); }
  const win = box(0.04, 2.4, 6, gl('#f0b070')); win.position.set(CLSX - 5.88, 2.6, -2); qs.add(win); }
const SUN4 = new THREE.PointLight('#ffb060', 0, 14); SUN4.position.set(CLSX - 4, 3, -1); qs.add(SUN4);
const HERO4b = student(HERO, CLSX - 0.45, -1.4, Math.PI / 2); const FRND4 = student(UNI(2, { hair: '#4a3a2a' }), CLSX + 0.45, -1.4, -Math.PI / 2);
const tSide = tag('2年後の選挙のため、有力な先輩に付く', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSide);
const tFriend = tag('別のクラスの長と、友情が芽生える', { size: 38, w: 980, bg: '#e24050', sx: 2.15 }); qs.add(tFriend);

// ---------- 5段目. テレビ（x=340）2017 → 本棚にならぶ漫画の背表紙（文字なし） ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb); const sh = box(2.2, 2.6, 0.5, mat('#8a6a4a')); sh.position.set(EX + 2.6, 1.3, -5.0); qs.add(sh); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
const BOOKS5 = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const b = box(0.14, 0.62, 0.42, mat(['#e8e0d0', '#c84a3a', '#2a4a8a', '#e8c040'][(i + r) % 4])); b.position.set(EX + 1.7 + i * 0.16, 0.45 + r * 0.8, -4.7); qs.add(b); BOOKS5.push(b); }
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.2, -1.2, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.PointLight('#ffe8a0', 0, 5); SP5.position.set(EX + 2.6, 2.6, -3.6); qs.add(SP5);
const N17 = tag('2017', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N17);
const t2017 = tag('2017年の、日本映画', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(t2017);
const tManga = tag('原作は、ジャンプスクエアの漫画', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tManga);

// ---------- 6段目. 決め手（x=420）。演台の主人公の後ろに、大きな旗と「國」の札 → 講堂の左右に分かれてにらみ合う2つの派閥 ----------
const FX = 420;
room(FX, 14, 10, '#c8b898', '#8a6a48', -7);
{ const stg = box(8, 0.8, 3, mat('#6a4a30')); stg.position.set(FX, 0.4, -5.4); qs.add(stg); const pod = box(1.0, 1.1, 0.6, mat('#5a3a20')); pod.position.set(FX, 1.35, -4.6); qs.add(pod);
  for (const k of [-1, 1]) { const pole = box(0.08, 4, 0.08, mat('#c8a040')); pole.position.set(FX + k * 2.4, 2.8, -6.4); qs.add(pole); const fl = box(1.4, 1.0, 0.04, mat(k < 0 ? '#c82a2a' : '#1a2a6a')); fl.position.set(FX + k * 2.4 + 0.74, 4.2, -6.4); qs.add(fl); } }
const HERO6 = student(HERO, FX, -5.1, 0); HERO6.position.y = 0.8;
const KUNI6 = tag('國', { size: 120, w: 260, h: 260, bg: '#c8a040', color: '#14161c', sx: 0.95 }); qs.add(KUNI6);
const SIDES6 = []; for (let i = 0; i < 10; i++) { const left = i < 5; const p = student(UNI(i, { shirt: left ? '#1a1c24' : '#24283c', pants: left ? '#1a1c24' : '#24283c' }), FX + (left ? -1 : 1) * (1.0 + (i % 5) * 0.0) + (left ? -1 : 1) * Math.floor((i % 5) / 2) * 0.9, -1.2 - (i % 5) * 0.9 + Math.floor((i % 5) / 2) * 0.9, left ? Math.PI / 2 : -Math.PI / 2); SIDES6.push(p); }
const tKoku = tag('総理大臣になって、自分の国を作る', { size: 38, w: 980, bg: '#14161c', sx: 2.15 }); qs.add(tKoku);
const tWar = tag('学校の中で、本気の権力争い', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tWar);

// ---------- shots ----------
const ALL = [tVote, tFoul, tTop, tPM, tElite, tMust, tSide, tFriend, t2017, tManga, tKoku, tWar, Q1, VOTE1, N1, N17, KUNI6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SPOT2.intensity = 0; CL3.intensity = 0; SUN4.intensity = 0; SP5.intensity = 0; }

function shotVote(t, quiz = 0) { // 1段目 0〜9：高校の生徒会選挙に、みんな本気。ライバルの妨害も、日常茶飯事（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
    const f = (k * 0.8) % 1; SLIP1.position.set(AX + 1.8, 1.4 - f * 0.6, -2.6); SLIP1.visible = f < 0.95; LINE1[0].userData.arms[1].rotation.x = -1.0 - (1 - f) * 0.4;
    WHIS1[0].userData.head.rotation.y = 0.4; WHIS1[1].userData.head.rotation.y = -0.4; WHIS1[0].userData.arms[1].rotation.x = -2.4;
    VOTE1.position.set(AX + 1.8, 1.15, -2.2); VOTE1.userData.pop(quiz ? 1 : (k - 0.4) / 0.3);
    const u = ease(clamp(k / 4.4)); look(AX + lerp(-2.6, -2.2, u), lerp(2.1, 1.9, u), lerp(2.6, 1.8, u), AX + 1.4, 1.0, -1.2, 58);
    Q1.position.set(AX + 0.6, 1.85, -0.6); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(HALLX, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
    const r = clamp((c - 0.8) / 0.5); POST1[1].visible = r <= 0; TORN1.forEach((p, i) => { p.visible = r > 0; p.position.set(HALLX + 2.87 - (i ? r * 0.3 : 0), 2.0 - (i ? r * 1.5 : 0), -4 + (i ? 0.25 : -0.25)); p.rotation.set(0, -Math.PI / 2, i ? r * 1.2 : 0); });
    RIV1.position.set(HALLX + 1.6 - Math.max(0, c - 1.2) * 0.9, 0, -4.4 + Math.max(0, c - 1.2) * 0.5); RIV1.rotation.y = c > 1.2 ? -Math.PI * 0.7 : Math.PI / 2; poseWalk(RIV1, c > 1.2 ? c * 7 : 0, c > 1.2 ? 0.8 : 0); RIV1.userData.arms[1].rotation.x = c < 1.2 ? -1.6 : -0.2;
    const v = ease(clamp(c / 4.6)); look(HALLX + lerp(-1.4, -1.0, v), lerp(1.8, 1.7, v), lerp(0.2, -0.6, v), HALLX + 2.2, 1.5, -4.2, 58); }
  pin(tVote, 1.05); pin(tFoul, 1.05);
  if (!quiz) { tVote.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tVote.visible = false; tFoul.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotEntry(t) { // 2段目 9〜17：主人公は、首席で入学した1年生。夢は、総理大臣になること
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; SPOT2.intensity = 40;
    HERO2.userData.arms.forEach(a => a.rotation.x = 0); N1.position.set(BX + 1.0, 3.1, -5.4); N1.userData.pop((t - 1.2) / 0.3);
    const u = ease(t / 4.3); look(BX + lerp(-1.0, -0.6, u), lerp(2.4, 2.2, u), lerp(2.6, 1.2, u), BX, 1.9, -5.4, 58); }
  else { const c = t - 4.3; S.aim(NIGHTX, -10); S.hemi.intensity = 0.45; S.key.intensity = 0.25; S.darken(0.85, '#02040c');
    HERO2b.userData.head.rotation.x = -0.25; HERO2b.rotation.y = Math.PI;
    const v = ease(clamp(c / 3.7)); look(NIGHTX + lerp(2.0, 1.8, v), lerp(1.3, 1.25, v), lerp(1.4, 0.9, v), NIGHTX - 0.6, 6.0, -30, 56); }
  pin(tTop, 1.05); pin(tPM, 1.05);
  tTop.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTop.visible = false; tPM.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSchool(t) { // 3段目 17〜25：舞台は、エリートが集まる超名門校。生徒会長になることが、絶対条件
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -12); S.hemi.intensity = 1.25; S.key.intensity = 1.2; qs.background.set('#9ac8e8'); qs.fog.color.set('#9ac8e8');
    MARCH3.forEach((p, i) => { p.position.z = -6 - p.userData.o.r * 1.1 - t * 0.9; p.rotation.y = Math.PI; poseWalk(p, t * 6, 0.8); });
    const u = ease(t / 4.3); look(CX + lerp(1.6, 0.6, u), lerp(2.0, 2.6, u), lerp(3.6, 2.4, u), CX, 6.0, -18, 62); }
  else { const c = t - 4.3; S.aim(STAIRX, -6); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.55, '#06080e'); CL3.intensity = 6;
    const v = ease(clamp(c / 3.7)); look(STAIRX + lerp(0.4, 0.2, v), lerp(1.2, 1.6, v), lerp(3.2, 1.6, v), STAIRX, 2.6, -8, 58); }
  pin(tElite, 1.05); pin(tMust, 1.05);
  tElite.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tElite.visible = false; tMust.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotAlly(t) { // 4段目 25〜33：2年後の選挙のため、有力な先輩に付く。別のクラスの長と、友情が芽生える
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
    const b = ease(clamp((t - 0.8) / 0.6)); HERO4.rotation.x = 0; HERO4.userData.head.rotation.x = b * 0.5; HERO4.children.forEach(() => {}); HERO4.rotation.set(0, Math.PI, 0); HERO4.userData.head.rotation.x = b * 0.75; HERO4.userData.arms.forEach(a => a.rotation.x = b * 0.25);
    SENP4.userData.arms[0].rotation.x = -0.3; AIDES4.forEach(p => p.userData.head.rotation.y = 0);
    const u = ease(t / 4.3); look(DX + lerp(2.4, 2.0, u), lerp(1.8, 1.7, u), lerp(0.4, -0.4, u), DX, 1.1, -3.6, 58); }
  else { const c = t - 4.3; S.aim(CLSX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.5; SUN4.intensity = 5; S.darken(0.3, '#e08040');
    const sh = Math.sin(c * 8) * 0.1; HERO4b.userData.arms[1].rotation.x = -1.3 + sh; FRND4.userData.arms[0].rotation.x = -1.3 - sh;
    const v = ease(clamp(c / 3.7)); look(CLSX + lerp(0.3, 0.1, v), lerp(1.7, 1.6, v), lerp(2.8, 2.2, v), CLSX, 1.5, -1.4, 56); }
  pin(tSide, 1.05); pin(tFriend, 1.05);
  tSide.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSide.visible = false; tFriend.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2017年の、日本映画。原作は、ジャンプスクエアの漫画
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.02 + Math.sin(t * 1.3) * 0.04, 0.5, 0.58 + Math.sin(t * 3.1) * 0.06);
  N17.position.set(EX - 1.2, 1.3, -4.6); N17.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N17.visible = false;
  SP5.intensity = t > 4.3 ? 3 : 0;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(2.2, 2.6, v), lerp(1.6, 1.4, v), lerp(-1.2, -2.2, v), EX + 2.6, 1.3, -4.8, 56); }
  pin(t2017, 1.05); pin(tManga, 1.05);
  t2017.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2017.visible = false; tManga.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKoku(t) { // 6段目 42〜49（決め手）：総理大臣になって、自分の国を作る。学校の中で、本気の権力争い
  base(); lift(0); S.aim(FX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
  const late = t > 3.4;
  if (!late) { HERO6.userData.arms[1].rotation.x = -2.6 + Math.sin(t * 3) * 0.2; KUNI6.position.set(FX, 3.6, -6.2); KUNI6.userData.pop((t - 0.6) / 0.3);
    const u = ease(t / 3.4); look(FX + lerp(0.6, 0.3, u), lerp(1.8, 1.9, u), lerp(2.2, 0.8, u), FX, 2.4, -5.4, 58); }
  else { const c = t - 3.4; SIDES6.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = -0.3); p.userData.head.rotation.x = 0.1; });
    const v = ease(clamp(c / 3.6)); look(FX, lerp(3.4, 3.0, v), lerp(3.6, 2.6, v), FX, 0.9, -2.4, 60); }
  pin(tKoku, 1.05); pin(tWar, 1.05);
  if (!late) tKoku.userData.pop((t - 0.3) / 0.35); else tWar.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（講堂に戻る）
  shotVote(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1); VOTE1.visible = true;
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotVote(t, 0) },
  { a: 9, b: 17, f: shotEntry },
  { a: 17, b: 25, f: shotSchool },
  { a: 25, b: 33, f: shotAlly },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKoku },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '高校の生徒会選挙に、<br>みんな本気。'],
  [4.6, 9.0, 'ライバルの妨害も、<br>日常茶飯事。'],
  [9.2, 13.2, '主人公は、首席で<br>入学した1年生。'],
  [13.2, 17.0, '夢は、<br>総理大臣になること。'],
  [17.2, 21.0, '舞台は、エリートが<br>集まる超名門校。'],
  [21.0, 25.0, '生徒会長になることが、<br>絶対条件。'],
  [25.2, 29.0, '2年後の選挙のため、<br>有力な先輩に付く。'],
  [29.0, 33.0, '別のクラスの長と、<br>友情が芽生える。'],
  [33.2, 37.4, '2017年の、<br>日本映画。'],
  [37.4, 41.8, '原作は、<br>ジャンプスクエアの漫画。'],
  [42.2, 45.6, '総理大臣になって、<br>自分の国を作る。'],
  [45.6, 49.0, '学校の中で、<br>本気の権力争い。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>帝一の國。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q222', v2: true, answer: '帝一の國',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 22210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.6, 4.6, 5.2, 9.4, 10.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 43.0, 46.0, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [2.0, 'bubble', 0.3], [4.4, 'whoosh'], [5.2, 'skitter', 0.5], [9.0, 'whoosh'], [10.4, 'meter', 0.4], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [21.8, 'drone', 0.3], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [43.0, 'poof', 0.5], [46.0, 'drone', 0.4], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '帝一の國': 'ていいちのくに', '高校の生徒会選挙': 'こうこうのせいとかいせんきょ', 'みんな本気': 'みんなほんき', 'ライバルの妨害': 'ライバルのぼうがい', '日常茶飯事': 'にちじょうさはんじ', '主人公': 'しゅじんこう', '首席で': 'しゅせきで', '入学した1年生': 'にゅうがくしたいちねんせい', '夢は': 'ゆめは', '総理大臣': 'そうりだいじん', '舞台': 'ぶたい', 'エリートが': 'エリートが', '集まる超名門校': 'あつまるちょうめいもんこう', '生徒会長': 'せいとかいちょう', '絶対条件': 'ぜったいじょうけん', '2年後の選挙': 'にねんごのせんきょ', '有力な先輩に付く': 'ゆうりょくなせんぱいにつく', '別のクラスの長': 'べつのクラスのちょう', '友情が芽生える': 'ゆうじょうがめばえる', '2017年': 'にせんじゅうななねん', '日本映画': 'にほんえいが', '原作': 'げんさく', 'ジャンプスクエアの漫画': 'ジャンプスクエアのまんが', '自分の国を作る': 'じぶんのくにをつくる', '学校の中で': 'がっこうのなかで', '本気の権力争い': 'ほんきのけんりょくあらそい', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n高校の生徒会選挙に、みんな本気。ライバルの妨害も、日常茶飯事。主人公は、首席で入学した1年生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '邦画', '映画好き'],
  },
});
applyQuizCards({ answer: '帝一の國', info: 'Netflix・U-NEXT｜映画・118分', answerSize: 128 });
