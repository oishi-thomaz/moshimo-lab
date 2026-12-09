import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #210 リッチマン、プアウーマン（ドラマ・日本・2012年7月9日〜9月17日 フジテレビ系 月9。FOD で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/ritsuchiman-puauman（定額制：FOD・FOD Channel Amazon Channel）で2026/12/09確認。
//   Filmarks 4.1・レビュー31,749件 filmarks.com/dramas/1994/3567）
// 確かめた事実（2026/12/09）：
//   ・ja.wikipedia.org リッチマン、プアウーマン ：フジテレビ系の「月9」枠で2012年7月9日から9月17日まで毎週月曜21時に放送された日本のテレビドラマ。主演 小栗旬。
//     若くしてIT企業を作り上げ億万長者となった社長と、東京大学理学部という高学歴ながら内定がもらえず就職活動に奔走する女子大生（石原さとみ）。
//     生活も価値観も正反対の2人が、衝突を繰り返しながらもお互いを知り惹かれあう「現代版『プリティ・ウーマン』」的恋愛ドラマ。
//     あらすじ：社長は天才と評されるが傍若無人。自社の会社説明会で、内定ゼロの東大生の就活生と出会う。彼女は（とっさに）別の人の名前を名乗る（偽名）。
//     社長は彼女を自社の計画にインターンシップとして参加させる。社員の創造性を引き出すためレクリエーション設備の充実したオフィス。
//     利益を上げられないプログラマーには更新日にただ1行だけの解雇メールを送る。人間不信で無意識に他人をバカにして傷つける言動をする傾向
// 構成（ヒント6段）：1 会社説明会で、ひとりの就活生が手を挙げた・とっさに名乗ったのは、他人の名前 → 2 壇上にいたのは、若くして成功した社長・天才だけど、口が悪くて人を信じない
//   → 3 オフィスは、遊び場みたいなおしゃれな空間・結果を出せない社員には、1行だけのクビのメール → 4 就活生は、インターンとして社長のチームに・ぶつかってばかりの、正反対のふたり
//   → 5 2012年夏の、日本のドラマ・放送は、月曜夜9時の枠 → 6 決め手：主人公は、IT企業のお金持ちの社長・ヒロインは、内定ゼロの東大生
// 結末・名乗った名前の持ち主や理由・社内の対立の中身は言わない。人物・会社・作中のサービスの名前は出さない。俳優の顔・ポスター・ロゴ・
//   有名な場面の構図（大型バイクの二人乗りなど）は使わない。人と小物は汎用の3D、画面や看板は文字なし
const S = quizStage({ bg: '#1a2232', floor: '#2a3040', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(21010);

const BOSS = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#2a2a30', pants: '#1e2028' };
const GIRL = { skin: '#f4d3b5', hair: '#2a1e18', shirt: '#2a2e3a', pants: '#2a2e3a', long: true, skirt: true };
const SUIT = [{ skin: '#f1c9a5', hair: '#1a1a1e', shirt: '#2a2e3a', pants: '#2a2e3a', tie: true }, { skin: '#f4d3b5', hair: '#2a2020', shirt: '#2a2e3a', pants: '#2a2e3a', long: true, skirt: true },
  { skin: '#e8c4a4', hair: '#1a1410', shirt: '#30343e', pants: '#30343e', tie: true }, { skin: '#f4d3b5', hair: '#3a2a20', shirt: '#2a2e3a', pants: '#2a2e3a', skirt: true }];
const STAFF = [{ skin: '#f1c9a5', hair: '#3a2a20', shirt: '#e8a040', pants: '#3a4a6a' }, { skin: '#e8c4a4', hair: '#1a1a1e', shirt: '#5ab0a0', pants: '#2a2e3a' }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#e07090', pants: '#3a3a44', long: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.42; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 6, 0.2, mat(wall)); bw.position.set(x, 3, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 6, d, mat(wall)); sw.position.set(x + s * w / 2, 3, zBack + d / 2); qs.add(sw); } }
function chair(x, z, ry = 0, c = '#3a3e4a') { const g = new THREE.Group(); const st = box(0.5, 0.08, 0.5, mat(c)); st.position.y = 0.45; g.add(st); const bk = box(0.5, 0.6, 0.08, mat(c)); bk.position.set(0, 0.78, -0.22); g.add(bk);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.05, 0.45, 0.05, mat('#7a7e88')); l.position.set(a * 0.2, 0.22, b * 0.2); g.add(l); } g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }

// ---------- 1段目. 会社説明会の会場（x=20）。壇上の社長、並んだ就活生、ひとりが手を挙げる → 頭の上に名札「？」 ----------
const AX = 20;
room(AX, 16, 16, '#3a4256', '#4a4a56', -12);
const STAGE1 = box(10, 0.6, 3, mat('#2a2e3a')); STAGE1.position.set(AX, 0.3, -10); qs.add(STAGE1);
const SCREEN1 = box(7, 3.4, 0.08, gl('#5a8ad0')); SCREEN1.position.set(AX, 3.6, -11.8); qs.add(SCREEN1);
const SCRB1 = []; for (let i = 0; i < 3; i++) { const b = box(1.4, 0.24, 0.02, gl('#e8f0ff')); b.position.set(AX - 1.6 + i * 1.6, 3.0 + (i % 2) * 0.6, -11.74); qs.add(b); SCRB1.push(b); }
const POD1 = box(0.8, 1.1, 0.5, mat('#e8e4dc')); POD1.position.set(AX + 2.6, 1.15, -9.4); qs.add(POD1);
const BOSS1 = person(BOSS, AX, -9.8, 0, 0.6);
const AUD1 = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { if (c === 2 && r === 1) continue; if (c === 2 && r === 0) continue; const x = AX - 4 + c * 1.6, z = -5.6 + r * 1.5; chair(x, z, Math.PI); const p = person(SUIT[(r * 6 + c) % 4], x, z, Math.PI); sit(p); AUD1.push(p); }
chair(AX - 0.8, -4.1, Math.PI);
const GIRL1 = person(GIRL, AX - 0.8, -4.1, Math.PI);
const SPOT1 = new THREE.PointLight('#fff0c8', 0, 6); qs.add(SPOT1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const NAME1 = tag('名前…？', { size: 54, w: 340, h: 120, bg: '#f4f0e6', color: '#14161c', sx: 0.55 }); qs.add(NAME1);
const tHand = tag('会社説明会で、就活生が手を挙げた', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tHand);
const tName = tag('とっさに名乗ったのは、他人の名前', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tName);

// ---------- 2段目. 壇上（x=80）。スポットの中の若い社長、後ろの画面でぐんぐん伸びるグラフ → 腕を組んでそっぽを向く ----------
const BX = 80;
room(BX, 14, 12, '#20242e', '#2a2e3a', -10);
const STAGE2 = box(12, 0.6, 5, mat('#2a2e3a')); STAGE2.position.set(BX, 0.3, -6.5); qs.add(STAGE2);
const SCREEN2 = box(8, 4.2, 0.08, gl('#1a3a6a')); SCREEN2.position.set(BX, 3.8, -9.8); qs.add(SCREEN2);
const BARS2 = []; for (let i = 0; i < 6; i++) { const b = box(0.8, 1, 0.04, gl(['#5ad0a0', '#5ab0e0', '#e6b450'][i % 3])); b.position.set(BX - 2.9 + i * 1.15, 2, -9.72); qs.add(b); BARS2.push(b); }
const ARROW2 = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 4), gl('#e6b450')); ARROW2.rotation.z = -0.6; qs.add(ARROW2);
const BOSS2 = person(BOSS, BX, -6, 0, 0.6);
const SPOT2 = new THREE.SpotLight('#fff4d8', 0, 14, 0.4, 0.5, 1.0); SPOT2.position.set(BX, 7, -3); SPOT2.target.position.set(BX, 0.6, -6); qs.add(SPOT2); qs.add(SPOT2.target);
const tBoss = tag('壇上にいたのは、若くして成功した社長', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tBoss);
const tRude = tag('天才だけど、口が悪くて人を信じない', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tRude);

// ---------- 3段目. 遊び場みたいなオフィス（x=140）。カラフルなソファ・卓球台・すべり台 → 机の社員の画面に、1行だけのメール ----------
const CX = 140;
room(CX, 16, 14, '#e8e4dc', '#c8a878', -12);
{ for (let i = 0; i < 4; i++) { const w = box(2.6, 2.6, 0.04, gl('#9ac8f0')); w.position.set(CX - 5.4 + i * 3.6, 3.2, -11.86); qs.add(w); }
  const tt = box(2.6, 0.08, 1.5, mat('#2a7a4a')); tt.position.set(CX - 3.6, 0.76, -6); qs.add(tt); const net = box(0.04, 0.18, 1.5, gl('#f0f0f0')); net.position.set(CX - 3.6, 0.88, -6); qs.add(net);
  for (const s of [-1, 1]) { const lg = box(0.1, 0.72, 1.3, mat('#3a3a3a')); lg.position.set(CX - 3.6 + s * 1.1, 0.36, -6); qs.add(lg); }
  const sl = box(1.0, 0.08, 4.4, mat('#e8a040')); sl.position.set(CX + 5.4, 1.4, -8.6); sl.rotation.x = 0.62; qs.add(sl); const tw = box(1.2, 2.8, 1.2, mat('#e24a3a')); tw.position.set(CX + 5.4, 1.4, -11); qs.add(tw);
  [['#e24a3a', -1.2], ['#4a8ae0', 0.2], ['#e6b450', 1.6]].forEach(([c, x]) => { const bb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), mat(c)); bb.scale.y = 0.6; bb.position.set(CX + x, 0.33, -9); qs.add(bb); }); }
const PLAY3 = [person(STAFF[0], CX - 4.9, -6, Math.PI / 2), person(STAFF[1], CX - 2.3, -6, -Math.PI / 2)];
const BALL3 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), gl('#ffffff')); qs.add(BALL3);
const DESK3 = box(1.8, 0.08, 0.9, mat('#f4f0e6')); DESK3.position.set(CX + 1.4, 0.76, -3.2); qs.add(DESK3);
for (const s of [-1, 1]) { const lg = box(0.06, 0.72, 0.8, mat('#9a9a9a')); lg.position.set(CX + 1.4 + s * 0.85, 0.36, -3.2); qs.add(lg); }
const MON3 = box(1.1, 0.7, 0.05, gl('#2a3a5a')); MON3.position.set(CX + 1.4, 1.25, -3.5); qs.add(MON3);
const LINE3 = box(0.8, 0.08, 0.01, gl('#ffffff')); LINE3.position.set(CX + 1.4, 1.25, -3.47); qs.add(LINE3);
chair(CX + 1.4, -2.5, Math.PI, '#e8a040');
const WORK3 = person(STAFF[2], CX + 1.4, -2.5, Math.PI); sit(WORK3);
const tPlay = tag('オフィスは、遊び場みたいな空間', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tPlay);
const tMail = tag('結果を出せない社員には、1行だけのクビのメール', { size: 34, w: 1040, bg: '#e24050', sx: 2.2 }); qs.add(tMail);

// ---------- 4段目. ガラスの会議室（x=200）。テーブルをはさんで向き合う社長と就活生 → 書類が舞い、ふたりそっぽ ----------
const DX = 200;
room(DX, 12, 12, '#cfd8e0', '#8a8a92', -10);
{ for (let i = 0; i < 3; i++) { const w = box(3.4, 3.6, 0.04, gl('#7aa8d8')); w.position.set(DX - 3.8 + i * 3.8, 3, -9.86); qs.add(w); }
  for (let i = 0; i < 8; i++) { const h = 2 + R() * 3; const b = box(0.7, h, 0.02, gl('#4a6a98')); b.position.set(DX - 5 + i * 1.4, 1.2 + h / 2, -9.82); qs.add(b); } }
const TABLE4 = box(3.4, 0.1, 1.4, mat('#f4f0e6')); TABLE4.position.set(DX, 0.76, -5); qs.add(TABLE4);
for (const s of [-1, 1]) { const lg = box(0.1, 0.72, 1.2, mat('#9a9a9a')); lg.position.set(DX + s * 1.5, 0.36, -5); qs.add(lg); }
const BOSS4 = person(BOSS, DX + 1.0, -6.2, 0);
const GIRL4 = person(GIRL, DX - 1.0, -3.8, Math.PI);
const PAPER4 = []; for (let i = 0; i < 8; i++) { const p = box(0.3, 0.01, 0.4, gl('#ffffff')); p.userData.v = new THREE.Vector3((R() - 0.5) * 1.6, 0.8 + R() * 0.8, (R() - 0.5) * 1.2); p.userData.r = R() * 6; qs.add(p); PAPER4.push(p); }
const BOLT4 = tag('！', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(BOLT4);
const tIntern = tag('就活生は、インターンとして社長のチームへ', { size: 36, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tIntern);
const tClash = tag('ぶつかってばかりの、正反対のふたり', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tClash);

// ---------- 5段目. 夜の部屋（x=260）。テレビの光、壁の時計が9時を指す、カレンダーの月曜に丸 ----------
const EX = 260;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb);
  const sofa = box(2.6, 0.5, 0.9, mat('#6a7a9a')); sofa.position.set(EX - 1.2, 0.25, -0.6); qs.add(sofa); const sb = box(2.6, 0.7, 0.25, mat('#6a7a9a')); sb.position.set(EX - 1.2, 0.7, -0.15); qs.add(sb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
const CLOCK5 = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 32), mat('#f8f6f0')); f.rotation.x = Math.PI / 2; CLOCK5.add(f);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.05, 8, 32), mat('#3a3030')); CLOCK5.add(rim);
  for (let i = 0; i < 12; i++) { const m = box(0.03, 0.09, 0.02, mat('#3a3030')); const a = i / 12 * Math.PI * 2; m.position.set(Math.sin(a) * 0.45, Math.cos(a) * 0.45, 0.04); m.rotation.z = -a; CLOCK5.add(m); } }
CLOCK5.position.set(EX + 2.6, 3.0, -5.25); qs.add(CLOCK5);
const HOUR5 = box(0.05, 0.28, 0.02, mat('#14161c')); const MIN5 = box(0.035, 0.42, 0.02, mat('#14161c')); qs.add(HOUR5); qs.add(MIN5);
const CAL5 = new THREE.Group(); { const pg = box(1.3, 1.1, 0.02, mat('#ffffff')); CAL5.add(pg); const hd = box(1.3, 0.2, 0.025, mat('#e24050')); hd.position.y = 0.45; CAL5.add(hd);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const d = box(0.1, 0.08, 0.03, mat(c === 0 ? '#e24050' : '#5a5a5a')); d.position.set(-0.51 + c * 0.17, 0.22 - r * 0.2, 0.01); CAL5.add(d); } }
CAL5.position.set(EX + 1.0, 3.0, -5.25); qs.add(CAL5);
const RING5 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 24), gl('#e24050')); RING5.position.set(EX + 1.0 - 0.51 + 0.17, 3.0 + 0.22, -5.2); qs.add(RING5);
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#e8e0d0', pants: '#5a5a6a', long: true }, EX - 1.2, -0.6, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const N12 = tag('2012', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N12);
const t2012 = tag('2012年夏の、日本のドラマ', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(t2012);
const tMon = tag('放送は、月曜夜9時の枠', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tMon);

// ---------- 6段目. 決め手（x=320）。左は夜景の見えるがらんと広い部屋の社長、右は小さな部屋で不採用の封筒の山を前にする東大生 ----------
const FX = 320;
{ const fl = box(16, 0.04, 10, mat('#3a3a44')); fl.position.set(FX, 0.03, -3); qs.add(fl);
  const wall = box(0.3, 6, 10, mat('#d8ccb8')); wall.position.set(FX + 0.4, 3, -3); qs.add(wall);
  const glass = box(7, 5, 0.1, gl('#0c1428')); glass.position.set(FX - 3.4, 2.5, -7.8); qs.add(glass);
  for (let i = 0; i < 26; i++) { const h = 0.6 + R() * 2.8; const b = box(0.35, h, 0.02, gl(R() > 0.5 ? '#e6c870' : '#8ab0e0')); b.position.set(FX - 6.6 + R() * 6.4, 0.4 + h / 2, -7.72); qs.add(b); }
  const sofa = box(2.8, 0.5, 1.0, mat('#f0ece0')); sofa.position.set(FX - 3.6, 0.25, -4.4); qs.add(sofa); const sb = box(2.8, 0.6, 0.25, mat('#f0ece0')); sb.position.set(FX - 3.6, 0.7, -4.95); qs.add(sb);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), gl('#ffe8b0')); lamp.position.set(FX - 5.8, 2.2, -5.6); qs.add(lamp);
  const wr = box(7, 6, 0.2, mat('#c8b8a0')); wr.position.set(FX + 4, 3, -6.2); qs.add(wr);
  const win = box(1.4, 1.2, 0.04, gl('#4a5a7a')); win.position.set(FX + 5, 2.4, -6.08); qs.add(win);
  const ld = box(1.4, 0.08, 0.8, mat('#9a7a50')); ld.position.set(FX + 3, 0.5, -3.6); qs.add(ld);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.06, 0.46, 0.06, mat('#7a5a3a')); l.position.set(FX + 3 + a * 0.6, 0.23, -3.6 + b * 0.32); qs.add(l); } }
const BOSS6 = person(BOSS, FX - 3.0, -3.4, 0.3);
const GLASS6 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.18, 10), gl('#e8c070', 0.85)); qs.add(GLASS6);
const GIRL6 = person({ ...GIRL, shirt: '#e8e0d0', pants: '#5a5a6a' }, FX + 3, -2.6, Math.PI); sit(GIRL6); GIRL6.position.y = -0.62;
const ENV6 = []; for (let i = 0; i < 9; i++) { const e = box(0.5, 0.025, 0.34, mat('#f4f0e6')); e.position.set(FX + 2.8 + (R() - 0.5) * 0.2, 0.56 + i * 0.03, -3.7 + (R() - 0.5) * 0.15); e.rotation.y = (R() - 0.5) * 0.5; qs.add(e); ENV6.push(e); }
const ZERO6 = tag('0', { size: 120, w: 200, h: 200, bg: '#e24050', sx: 0.36 }); qs.add(ZERO6);
const tRich = tag('主人公は、IT企業のお金持ちの社長', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tRich);
const tPoor = tag('ヒロインは、内定ゼロの東大生', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tPoor);

// ---------- shots ----------
const ALL = [tHand, tName, tBoss, tRude, tPlay, tMail, tIntern, tClash, t2012, tMon, tRich, tPoor, Q1, NAME1, BOLT4, N12, ZERO6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotHall(t, quiz = 0) { // 1段目 0〜9：会社説明会で、就活生が手を挙げた。とっさに名乗ったのは、他人の名前（0秒目がサムネ）
  base(); S.aim(AX, -6); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  const k = quiz ? 8.0 : t;
  const up = 1;
  GIRL1.position.y = lerp(-0.42, 0, up); GIRL1.userData.legs.forEach(l => l.rotation.x = lerp(-1.5, 0, up));
  GIRL1.userData.arms[1].rotation.x = 0; GIRL1.userData.arms[1].rotation.z = 2.9;
  AUD1.forEach((p, i) => { p.userData.head.rotation.y = i % 3 === 0 ? (p.position.x < AX - 0.8 ? -0.6 : 0.6) : 0; });
  BOSS1.userData.arms[0].rotation.x = -1.2; BOSS1.userData.arms[0].rotation.z = 0.3;
  SPOT1.position.set(AX - 0.8, 3.0, -5.2); SPOT1.intensity = 5.0;
  SCRB1.forEach((b, i) => b.material.color.setHSL(0.6, 0.3, 0.85 + Math.sin(k * 2 + i) * 0.05));
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(1.6, 1.2, u), lerp(2.5, 2.3, u), lerp(-8.0, -7.4, u), AX - 0.8, 1.5, -4.1, 56); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(0.2, -0.1, v), lerp(1.9, 1.85, v), lerp(-7.2, -6.8, v), AX - 0.8, 1.6, -4.1, 54); }
  if (quiz) look(AX + 1.4, 2.4, -7.7, AX - 0.8, 1.5, -4.1, 56);
  Q1.position.set(AX - 1.7, 2.1, -4.1); Q1.userData.pop(quiz ? 0 : (k < 4.4 ? 1 : 0));
  NAME1.position.set(AX - 1.25, 2.3, -4.2); NAME1.userData.pop(!quiz && k > 4.4 ? (k - 4.9) / 0.3 : 0);
  pin(tHand, 1.05); pin(tName, 1.05);
  if (!quiz) { tHand.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tHand.visible = false; tName.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotStage(t) { // 2段目 9〜17：壇上にいたのは、若くして成功した社長。天才だけど、口が悪くて人を信じない
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.5, '#06080e');
  SPOT2.intensity = 5;
  BARS2.forEach((b, i) => { const h = (0.4 + i * 0.5) * ease(clamp((t - 0.6 - i * 0.18) / 0.8)) + 0.01; b.scale.y = h; b.position.y = 2 + h / 2; });
  ARROW2.position.set(BX + 3.2, 2 + 3.0 * ease(clamp((t - 1.8) / 0.8)) + 0.2, -9.7); ARROW2.visible = t > 1.8;
  const turn = t > 4.3;
  BOSS2.rotation.y = turn ? lerp(0, -0.9, ease(clamp((t - 4.3) / 0.6))) : 0;
  BOSS2.userData.arms.forEach((a, i) => { a.rotation.x = turn ? -1.3 : 0; a.rotation.z = turn ? (i ? -0.9 : 0.9) : 0; });
  BOSS2.userData.head.rotation.x = turn ? -0.15 : 0;
  if (!turn) { const u = ease(t / 4.3); look(BX + lerp(-0.8, -0.4, u), lerp(1.0, 1.3, u), lerp(-1.0, -2.2, u), BX, 2.4, -7, 62); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.2, 1.0, v), lerp(2.2, 2.2, v), lerp(-2.2, -2.6, v), BX, 1.8, -6, 54); }
  pin(tBoss, 1.05); pin(tRude, 1.05);
  tBoss.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoss.visible = false; tRude.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotOffice(t) { // 3段目 17〜25：オフィスは、遊び場みたいな空間。結果を出せない社員には、1行だけのクビのメール
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
  const ph = Math.sin(t * 5);
  BALL3.position.set(CX - 3.6 + ph * 1.1, 0.95 + Math.abs(Math.cos(t * 5)) * 0.35, -6);
  PLAY3[0].userData.arms[1].rotation.x = -0.8 - Math.max(0, -ph) * 0.6; PLAY3[1].userData.arms[1].rotation.x = -0.8 - Math.max(0, ph) * 0.6;
  const mail = t > 4.3;
  MON3.material.color.set(mail ? '#f4f4f4' : '#2a3a5a'); LINE3.visible = mail; LINE3.material.color.set('#e24050');
  WORK3.userData.head.rotation.x = mail ? lerp(0, 0.45, ease(clamp((t - 5.2) / 0.8))) : 0;
  WORK3.userData.arms.forEach(a => a.rotation.x = mail ? lerp(-1.1, -0.2, ease(clamp((t - 5.2) / 0.8))) : -1.1);
  if (!mail) { const u = ease(t / 4.3); look(CX + lerp(-6.2, -4.4, u), lerp(3.0, 2.6, u), lerp(1.4, 0.4, u), CX - 0.8, 1.2, -8, 62); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(3.8, 3.6, v), lerp(1.7, 1.7, v), lerp(-1.6, -2.0, v), CX + 1.4, 1.1, -3.2, 54); }
  pin(tPlay, 1.05); pin(tMail, 1.05);
  tPlay.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPlay.visible = false; tMail.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMeet(t) { // 4段目 25〜33：就活生は、インターンとして社長のチームへ。ぶつかってばかりの、正反対のふたり
  base(); S.aim(DX, -5); lift(0); S.hemi.intensity = 1.15; S.key.intensity = 1.0;
  const clash = t > 4.3;
  if (!clash) { GIRL4.position.set(DX - 1.0 - (1 - ease(clamp(t / 1.6))) * 1.6, 0, -3.8); poseWalk(GIRL4, t * 6, t < 1.6 ? 0.8 : 0); GIRL4.rotation.y = Math.PI + 0.2;
    BOSS4.rotation.y = 0; BOSS4.userData.arms.forEach(a => { a.rotation.x = 0; a.rotation.z = 0; });
    PAPER4.forEach(p => p.visible = false); BOLT4.visible = false;
    const u = ease(t / 4.3); look(DX + lerp(-3.0, -2.4, u), lerp(2.4, 2.2, u), lerp(-0.4, -1.0, u), DX, 1.2, -5, 56); }
  else { const c = t - 4.3; GIRL4.position.set(DX - 1.0, 0, -3.8); poseWalk(GIRL4, 0, 0); GIRL4.userData.arms.forEach(a => a.rotation.x = c < 1.2 ? -1.4 : 0);
    GIRL4.rotation.y = c < 1.6 ? Math.PI : lerp(Math.PI, Math.PI * 2 - 0.4, ease(clamp((c - 1.6) / 0.6)));
    BOSS4.userData.arms.forEach((a, i) => { a.rotation.x = c < 1.6 ? -0.6 : -1.3; a.rotation.z = c < 1.6 ? 0 : (i ? -0.9 : 0.9); });
    BOSS4.rotation.y = c < 1.6 ? 0 : lerp(0, Math.PI - 0.4, ease(clamp((c - 1.6) / 0.6)));
    PAPER4.forEach(p => { p.visible = true; const u = clamp(c * 0.9, 0, 1.6); p.position.set(DX + p.userData.v.x * u, 0.85 + p.userData.v.y * u - u * u * 0.6, -5 + p.userData.v.z * u); p.rotation.set(p.userData.r * u, p.userData.r, p.userData.r * 0.5 * u); });
    BOLT4.position.set(DX, 2.4, -5); BOLT4.userData.pop((c - 0.2) / 0.25);
    const v = ease(clamp(c / 3.7)); look(DX + lerp(0.3, 0, v), lerp(2.4, 2.6, v), lerp(1.2, 1.6, v), DX, 1.2, -5, 58); }
  pin(tIntern, 1.05); pin(tClash, 1.05);
  tIntern.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tIntern.visible = false; tClash.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2012年夏の、日本のドラマ。放送は、月曜夜9時の枠
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.35; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.55 + Math.sin(t * 1.3) * 0.08, 0.7, 0.55 + Math.sin(t * 3.1) * 0.08);
  const ct = t > 4.3 ? 0 : -0.25 * (1 - ease(clamp(t / 4.3)));
  const ha = Math.PI * 2 * (9 / 12) + ct * 0.1, ma = ct * Math.PI * 2;
  HOUR5.position.set(EX + 2.6 + Math.sin(ha) * 0.12, 3.0 + Math.cos(ha) * 0.12, -5.2); HOUR5.rotation.z = -ha;
  MIN5.position.set(EX + 2.6 + Math.sin(ma) * 0.19, 3.0 + Math.cos(ma) * 0.19, -5.19); MIN5.rotation.z = -ma;
  RING5.visible = t > 5.0; RING5.scale.setScalar(ease(clamp((t - 5.0) / 0.3)) + 0.01);
  N12.position.set(EX - 1.2, 1.3, -4.6); N12.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N12.visible = false;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.8, 1.0, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(1.8, 1.8, v), lerp(2.5, 2.6, v), lerp(0.8, 0.2, v), EX + 1.8, 2.7, -5.25, 56); }
  pin(t2012, 1.05); pin(tMon, 1.05);
  t2012.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2012.visible = false; tMon.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：主人公は、IT企業のお金持ちの社長。ヒロインは、内定ゼロの東大生
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.7; S.darken(0.4, '#06080e');
  BOSS6.userData.arms[1].rotation.x = -1.2; GLASS6.position.set(FX - 3.0 - 0.32, 1.32, -3.0);
  GIRL6.userData.arms.forEach(a => a.rotation.x = -1.0); GIRL6.userData.head.rotation.x = 0.3;
  const right = t > 3.4;
  ZERO6.position.set(FX + 2.75, 1.3, -3.75); ZERO6.userData.pop(right ? (t - 4.0) / 0.3 : 0);
  if (!right) { const u = ease(t / 3.4); look(FX + lerp(-1.6, -1.2, u), lerp(1.9, 1.8, u), lerp(1.4, 0.6, u), FX - 3.4, 1.6, -5.4, 60); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(4.6, 4.4, v), lerp(1.9, 1.8, v), lerp(-5.8, -5.6, v), FX + 2.6, 0.8, -2.9, 62); }
  pin(tRich, 1.05); pin(tPoor, 1.05);
  if (!right) tRich.userData.pop((t - 0.3) / 0.35); else tPoor.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：このドラマ、わかった？（説明会の会場に戻る）
  shotHall(8.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotHall(t, 0) },
  { a: 9, b: 17, f: shotStage },
  { a: 17, b: 25, f: shotOffice },
  { a: 25, b: 33, f: shotMeet },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '会社説明会で、<br>就活生が手を挙げた。'],
  [4.6, 9.0, 'とっさに名乗ったのは、<br>他人の名前。'],
  [9.2, 13.2, '壇上にいたのは、<br>若くして成功した社長。'],
  [13.2, 17.0, '天才だけど、口が悪くて<br>人を信じない。'],
  [17.2, 21.0, 'オフィスは、<br>遊び場みたいな空間。'],
  [21.0, 25.0, '結果を出せない社員には、<br>1行だけのクビのメール。'],
  [25.2, 29.0, '就活生は、インターンとして<br>社長のチームへ。'],
  [29.0, 33.0, 'ぶつかってばかりの、<br>正反対のふたり。'],
  [33.2, 37.4, '2012年夏の、<br>日本のドラマ。'],
  [37.4, 41.8, '放送は、<br>月曜夜9時の枠。'],
  [42.2, 45.6, '主人公は、IT企業の<br>お金持ちの社長。'],
  [45.6, 49.0, 'ヒロインは、<br>内定ゼロの東大生。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、リッチマン、<br>プアウーマン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q210', v2: true, answer: 'リッチマン、プアウーマン',
    title: 'このドラマのタイトルは？',
    titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 21010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [1.4, 'bubble'], [4.9, 'poof', 0.5], [9.0, 'whoosh'], [10.0, 'meter', 0.4], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'buzz', 0.4], [25.0, 'whoosh'], [29.4, 'poof', 0.6], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.8, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'リッチマン、プアウーマン': 'リッチマン、プアウーマン', '会社説明会': 'かいしゃせつめいかい', '就活生': 'しゅうかつせい', '手を挙げた': 'てをあげた', '名乗った': 'なのった', '他人の名前': 'たにんのなまえ', '壇上': 'だんじょう', '若くして': 'わかくして', '成功した社長': 'せいこうしたしゃちょう', '天才': 'てんさい', '口が悪くて': 'くちがわるくて', '人を信じない': 'ひとをしんじない', '遊び場': 'あそびば', '空間': 'くうかん', '結果を出せない': 'けっかをだせない', '社員': 'しゃいん', '1行だけ': 'いちぎょうだけ', 'クビ': 'クビ', 'インターン': 'インターン', '社長のチーム': 'しゃちょうのチーム', '正反対': 'せいはんたい', '2012年夏': 'にせんじゅうにねんなつ', '日本のドラマ': 'にほんのドラマ', '放送': 'ほうそう', '月曜夜9時の枠': 'げつようよるくじのわく', '主人公': 'しゅじんこう', 'IT企業': 'アイティーきぎょう', 'お金持ち': 'おかねもち', '内定ゼロ': 'ないていゼロ', '東大生': 'とうだいせい', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\n会社説明会で、就活生が手を挙げた。とっさに名乗ったのは、他人の名前。壇上にいたのは、若くして成功した社長。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'FOD', 'ドラマ好き', '日本のドラマ', '恋愛ドラマ'],
  },
});
applyQuizCards({ answer: 'リッチマン、<br>プアウーマン', info: 'FOD｜日本のドラマ', answerSize: 116 });
