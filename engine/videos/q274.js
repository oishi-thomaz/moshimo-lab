import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #274 ローマの休日（映画・アメリカ・1953年製作／日本公開1954年・118分。U-NEXT・Hulu・Prime Video・FOD で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/roman-holiday（定額：Amazon Prime Video・FOD・Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/36828/vod（U-NEXT・Hulu 見放題）で2026/12/21確認。
//   Filmarks 4.1・レビュー127,725件 filmarks.com/movies/36828）
// 確かめた事実（2026/12/21）：
//   ・eiga.com/movie/50969 ローマの休日 の解説・あらすじ：ロマンティックコメディの永遠の名作。ヨーロッパを周遊中の某小国の王女は、
//     常に侍従がつきまとう生活に嫌気が差し、滞在中のローマで大使館を脱出。街中で彼女と偶然出会ったアメリカ人新聞記者は、
//     大スクープのチャンスとばかりに、彼女が王女だとは知らないふりをしてガイド役を買って出て、はしゃぐ王女の姿をカメラマンの同僚に撮影させる。
//     つかの間の自由とスリルを満喫するうちに、2人の間には強い恋心が芽生えはじめる。監督 ウィリアム・ワイラー。
//     アカデミー賞で主演女優賞・脚本賞・衣装デザイン賞を受賞。1953年製作／118分／アメリカ・1954年4月27日 日本初公開
// 構成（ヒント6段）：1 ある国の王女が、夜中にこっそり抜け出す・決まりだらけの毎日に、うんざりしていた → 2 街で出会ったのは、アメリカ人の新聞記者・相手が王女と知って、大スクープをねらう
//   → 3 石畳と噴水の、古い都・知らないふりをして、案内役を買って出る → 4 カメラマンの仲間が、こっそり撮影・つかの間の自由の中で、2人に恋心が芽生える
//   → 5 1953年の、アメリカ映画・アカデミー賞で、主演女優賞 → 6 決め手：舞台は、イタリアの首都・タイトルは「○○の休日」
// 結末・2人のその後・写真の行方は言わない。人物の名前・国の名前は出さない。俳優の顔・ポスター・ロゴ・有名な場面の構図
//   （スクーターの2人乗り・石の顔の口に手を入れる場面・階段でジェラートを食べる場面など）と実在の名所の形は使わない。人と街は汎用の3D
const S = quizStage({ bg: '#1e2230', floor: '#a89a84', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(27410);

const PRIN = { skin: '#f4d6c0', hair: '#2a1a12', shirt: '#f4f0e6', pants: '#e8e0d0', long: false, skirt: true };
const JOE = { skin: '#f0c8a8', hair: '#2a2018', shirt: '#d8d0c0', pants: '#5a5a64', tie: true };
const PHOTO = { skin: '#e8c0a0', hair: '#6a4a2a', shirt: '#8a7a5a', pants: '#4a4a54' };
const SERV = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#c8c8c8', '#2a2018', '#6a4a2a'][i % 3], shirt: '#1e2030', pants: '#1e2030', tie: true, long: i === 2, skirt: i === 2 });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function tiara() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#e8d080', metalness: 0.8, roughness: 0.25 }); const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 20, Math.PI), m); band.rotation.x = -Math.PI / 2; g.add(band);
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 6), m); const a = Math.PI * (i + 0.5) / 5; sp.position.set(Math.cos(a) * 0.2, 0.05, -Math.sin(a) * 0.2 + 0.0); g.add(sp); } return g; }
function oldBuilding(x, z, w, h, c) { const b = box(w, h, 3, mat(c)); b.position.set(x, h / 2, z); qs.add(b);
  for (let r = 0; r < Math.floor(h / 1.8); r++) for (let i = 0; i < Math.floor(w / 1.4); i++) { const win = box(0.6, 0.9, 0.05, mat('#4a3a2a')); win.position.set(x - w / 2 + 0.8 + i * 1.4, 1.2 + r * 1.8, z + 1.53); qs.add(win); const sh = box(0.75, 0.08, 0.1, mat('#f4ecd8')); sh.position.set(x - w / 2 + 0.8 + i * 1.4, 1.7 + r * 1.8, z + 1.56); qs.add(sh); } }

// ---------- 1段目. 夜の宮殿のような大使館（x=20）、窓から抜け出す白いドレスの女性 → 部屋の中（x=50）、びっしり書かれた予定表と侍従たち ----------
const AX = 20;
{ const g = box(30, 0.04, 20, mat('#3a4a3a')); g.position.set(AX, 0.03, -6); qs.add(g);
  const pal = box(16, 7, 4, mat('#e8dcc0')); pal.position.set(AX, 3.5, -12); qs.add(pal);
  for (let i = 0; i < 7; i++) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 5, 12), mat('#f4ecd8')); col.position.set(AX - 6 + i * 2, 2.5, -9.8); qs.add(col); }
  for (let i = 0; i < 6; i++) { const w = box(0.9, 1.4, 0.05, gl(i === 4 ? '#ffd890' : '#6a7a9a')); w.position.set(AX - 5 + i * 2, 4.6, -9.97); qs.add(w); }
  const gate = box(6, 0.12, 0.12, mat('#2a2a2e')); gate.position.set(AX, 1.6, -4.5); qs.add(gate); for (let i = 0; i < 16; i++) { const b = box(0.05, 1.6, 0.05, mat('#2a2a2e')); b.position.set(AX - 3 + i * 0.4, 0.8, -4.5); qs.add(b); } }
const PRIN1 = person(PRIN, AX + 4, -8.6, 0);
const MOON1 = new THREE.Mesh(new THREE.SphereGeometry(1.2, 20, 14), gl('#f4f0d8')); MOON1.position.set(AX + 10, 14, -30); qs.add(MOON1);
const RX1 = AX + 30;
room(RX1, 9, 7, '#d8c8a8', '#7a5a3a', -4.5);
{ const ch = box(1.6, 0.8, 0.05, mat('#4a3a2a')); ch.position.set(RX1, 4.2, -4.38); qs.add(ch); }
const SCHED1 = box(2.2, 2.6, 0.04, mat('#f4f0e6')); SCHED1.position.set(RX1 - 1.6, 2.4, -4.36); qs.add(SCHED1);
const ROWS1 = []; for (let i = 0; i < 10; i++) { const r = box(1.8, 0.07, 0.01, mat('#3a3a48')); r.position.set(RX1 - 1.6, 3.4 - i * 0.22, -4.33); qs.add(r); ROWS1.push(r); }
const SERVS1 = [0, 1, 2].map(i => person(SERV(i), RX1 + 0.6 + i * 0.9, -2.8 + (i % 2) * 0.4, -0.4));
const PRIN1B = person(PRIN, RX1 - 0.6, -1.6, Math.PI * 0.8); const TI1 = tiara(); TI1.position.y = 0.55; PRIN1B.userData.head.add(TI1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tEscape = tag('ある国の王女が、夜中にこっそり抜け出す', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tEscape);
const tRules = tag('決まりだらけの毎日に、うんざりしていた', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tRules);

// ---------- 2段目. 夜の広場のベンチ（x=100）、眠そうな女性に上着をかける男 → 新聞社（x=130）、写真と見比べて目を丸くする男 ----------
const BX = 100;
{ const g = box(30, 0.04, 20, mat('#8a7a64')); g.position.set(BX, 0.03, -6); qs.add(g);
  for (let i = 0; i < 4; i++) oldBuilding(BX - 9 + i * 6, -12, 5, 6 + (i % 2) * 1.8, ['#d8a878', '#c89868', '#e0b888', '#c8a080'][i]);
  const bench = box(2.2, 0.1, 0.6, mat('#5a4030')); bench.position.set(BX, 0.5, -3.0); qs.add(bench);
  const lp = box(0.1, 3.4, 0.1, mat('#2a2a2e')); lp.position.set(BX + 1.8, 1.7, -3.4); qs.add(lp); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), gl('#ffe0a0')); bulb.position.set(BX + 1.8, 3.5, -3.4); qs.add(bulb); }
const LIGHT2 = new THREE.PointLight('#ffd890', 3, 8); LIGHT2.position.set(BX + 1.6, 3.2, -2.6); qs.add(LIGHT2);
const PRIN2 = person(PRIN, BX - 0.4, -3.0, 0); PRIN2.userData.legs.forEach(l => l.rotation.x = -1.4); PRIN2.position.y = -0.05; PRIN2.rotation.z = 0.3; PRIN2.userData.head.rotation.z = 0.3;
const JOE2 = person(JOE, BX + 0.8, -2.3, -Math.PI / 2 - 0.4);
const COAT2 = box(0.6, 0.5, 0.06, mat('#6a6a74')); qs.add(COAT2);
const NX2 = BX + 30;
room(NX2, 10, 7, '#c8c0b0', '#6a5a4a', -4.5);
{ for (let i = 0; i < 3; i++) { const dk = box(1.6, 0.08, 0.9, mat('#5a4a3a')); dk.position.set(NX2 - 3 + i * 3, 0.8, -2.8); qs.add(dk); const tw = box(0.5, 0.25, 0.4, mat('#2a2a2e')); tw.position.set(NX2 - 3 + i * 3 + 0.3, 0.97, -2.9); qs.add(tw); }
  const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 4), mat('#8a8a8a')); fan.position.set(NX2, 4.6, -2); qs.add(fan); }
const JOE2B = person(JOE, NX2, -2.0, Math.PI * 0.9);
const PAPER2 = new THREE.Group(); { const pg = box(0.7, 0.9, 0.02, mat('#f4f0e6')); PAPER2.add(pg); const ph = box(0.34, 0.4, 0.01, mat('#8a8a8a')); ph.position.set(0, 0.12, 0.015); PAPER2.add(ph); const tr = tiara(); tr.scale.setScalar(0.5); tr.rotation.x = Math.PI / 2; tr.position.set(0, 0.28, 0.03); PAPER2.add(tr);
  for (let i = 0; i < 4; i++) { const l = box(0.56, 0.035, 0.01, mat('#3a3a48')); l.position.set(0, -0.18 - i * 0.07, 0.015); PAPER2.add(l); } }
PAPER2.position.set(NX2 + 0.05, 1.45, -1.55); PAPER2.rotation.y = Math.PI * 0.9 + Math.PI; qs.add(PAPER2);
const EXC2 = tag('！', { size: 100, w: 140, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.36 }); qs.add(EXC2);
const tMeet = tag('街で出会ったのは、アメリカ人の新聞記者', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tMeet);
const tScoop = tag('相手が王女と知って、大スクープをねらう', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tScoop);

// ---------- 3段目. 昼の石畳の広場（x=180）、丸い噴水と古い柱 → 広場を歩く2人、指さして案内する男 ----------
const CX = 180;
{ const g = box(40, 0.04, 30, mat('#b8a890')); g.position.set(CX, 0.03, -8); qs.add(g);
  for (let i = 0; i < 30; i++) { const st = box(1.0, 0.02, 1.0, mat(['#a89880', '#c0b098'][i % 2])); st.position.set(CX - 6 + (i % 6) * 2.1, 0.06, -2 - Math.floor(i / 6) * 2.1); qs.add(st); }
  for (let i = 0; i < 5; i++) oldBuilding(CX - 14 + i * 7, -18, 6, 7 + (i % 3) * 1.6, ['#d8a070', '#e0b888', '#c88a60', '#e8c898', '#d09868'][i]);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.7, 32), mat('#e8e0d0')); basin.position.set(CX, 0.35, -9); qs.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.05, 32), gl('#6ab0d8')); water.position.set(CX, 0.68, -9); qs.add(water);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 1.8, 16), mat('#e8e0d0')); ped.position.set(CX, 1.2, -9); qs.add(ped);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.4, 0.3, 20), mat('#e8e0d0')); bowl.position.set(CX, 2.2, -9); qs.add(bowl);
  for (let i = 0; i < 4; i++) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 6, 14), mat('#d8c8a8')); col.position.set(CX - 9 + i * 1.6, 3, -13); qs.add(col); }
  const ent = box(7, 0.6, 1.2, mat('#d8c8a8')); ent.position.set(CX - 6.6, 6.2, -13); qs.add(ent); }
const SPRAY3 = []; for (let i = 0; i < 16; i++) { const d = box(0.05, 0.05, 0.05, gl('#c8e8ff', 0.8)); qs.add(d); SPRAY3.push(d); }
const PRIN3 = person(PRIN, CX - 0.4, -4.0, 0); const JOE3 = person(JOE, CX + 0.4, -4.0, 0);
const tCity = tag('石畳と噴水の、古い都', { size: 48, w: 860, bg: '#14161c', sx: 1.85 }); qs.add(tCity);
const tGuide = tag('知らないふりをして、案内役を買って出る', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tGuide);

// ---------- 4段目. カフェのテーブル（x=260）、カメラを構える仲間（ライターの形の小さなカメラは使わない） → 夕暮れの川辺（x=290）、並んで立つ2人とハート ----------
const DX = 260;
{ const g = box(30, 0.04, 20, mat('#b8a890')); g.position.set(DX, 0.03, -6); qs.add(g); for (let i = 0; i < 3; i++) oldBuilding(DX - 6 + i * 6, -10, 5, 6, ['#e0b888', '#d8a070', '#e8c898'][i]);
  const aw = box(6, 0.08, 1.6, mat('#b8302a')); aw.position.set(DX, 2.8, -6.2); aw.rotation.x = 0.25; qs.add(aw);
  for (let i = 0; i < 2; i++) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 20), mat('#f4f4f4')); tb.position.set(DX - 1.2 + i * 2.6, 0.75, -3.4); qs.add(tb); const lg = box(0.06, 0.75, 0.06, mat('#2a2a2e')); lg.position.set(DX - 1.2 + i * 2.6, 0.37, -3.4); qs.add(lg); } }
const PRIN4 = person(PRIN, DX - 1.6, -3.8, 0.4); PRIN4.userData.legs.forEach(l => l.rotation.x = -1.5); PRIN4.position.y = -0.3;
const JOE4 = person(JOE, DX - 0.8, -3.8, -0.4); JOE4.userData.legs.forEach(l => l.rotation.x = -1.5); JOE4.position.y = -0.3;
const PH4 = person(PHOTO, DX + 1.6, -3.0, -Math.PI * 0.6);
const CAM4 = new THREE.Group(); { const b = box(0.3, 0.2, 0.14, mat('#1a1a1e')); CAM4.add(b); const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 12), mat('#2a2a30')); ln.rotation.x = Math.PI / 2; ln.position.z = 0.12; CAM4.add(ln); }
CAM4.position.set(DX + 1.3, 1.55, -3.2); CAM4.rotation.y = -Math.PI * 0.6 + Math.PI; qs.add(CAM4);
const FLASH4 = new THREE.PointLight('#ffffff', 0, 6); FLASH4.position.set(DX + 1.0, 1.6, -3.2); qs.add(FLASH4);
const RV = DX + 30;
{ const g = box(30, 0.04, 6, mat('#c8b8a0')); g.position.set(RV, 0.03, -2); qs.add(g); const river = box(40, 0.05, 20, mat('#4a6a8a')); river.position.set(RV, 0.0, -15); qs.add(river);
  const wall = box(30, 0.9, 0.3, mat('#d8c8a8')); wall.position.set(RV, 0.45, -4.9); qs.add(wall);
  for (let i = 0; i < 4; i++) { const ar = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.4, 8, 20, Math.PI), mat('#d8c8a8')); ar.position.set(RV - 6 + i * 4, 0, -14); qs.add(ar); }
  const br = box(16, 0.4, 2, mat('#d8c8a8')); br.position.set(RV, 2.2, -14); qs.add(br);
  for (let i = 0; i < 5; i++) oldBuilding(RV - 12 + i * 6, -24, 5, 6 + (i % 2) * 2, ['#d8a070', '#e0b888', '#c88a60', '#e8c898', '#d09868'][i]); }
const PRIN4B = person(PRIN, RV - 0.35, -4.2, Math.PI); const JOE4B = person(JOE, RV + 0.35, -4.2, Math.PI);
const HEART4 = tag('♥', { size: 90, w: 140, h: 140, bg: '#e8708a', sx: 0.36 }); qs.add(HEART4);
const tPhoto = tag('カメラマンの仲間が、こっそり撮影', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tPhoto);
const tLove = tag('つかの間の自由の中で、2人に恋心が芽生える', { size: 32, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tLove);

// ---------- 5段目. 夜の部屋（x=340）テレビ 1953 → 授賞式の舞台（x=370）、金の像と「主演女優賞」の札 ----------
const FX5 = 340;
room(FX5, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(FX5, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#c8c8c8')); TV5.position.set(FX5, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, FX5, -1.4, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#d8d8e8', 2.2, 7); L5.position.set(FX5, 1.3, -3.8); qs.add(L5);
const N53 = tag('1953', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N53);
const STX = FX5 + 30;
{ const fl = box(14, 0.6, 6, mat('#3a1a20')); fl.position.set(STX, 0.3, -3); qs.add(fl); const cur = box(14, 7, 0.2, mat('#6a1a2a')); cur.position.set(STX, 3.5, -6); qs.add(cur);
  const pod = box(0.8, 1.1, 0.5, mat('#e8d8b0')); pod.position.set(STX, 1.15, -2.4); qs.add(pod); }
const STAT5 = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#e8c040', metalness: 0.6, roughness: 0.3, emissive: '#5a4010' }); const b = box(0.3, 0.2, 0.3, m); STAT5.add(b); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.7, 12), m); body.position.y = 0.45; STAT5.add(body); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), m); hd.position.y = 0.88; STAT5.add(hd); }
STAT5.position.set(STX, 1.72, -2.4); qs.add(STAT5);
const SPOT5 = new THREE.SpotLight('#fff4d0', 0, 12, 0.4, 0.4); SPOT5.position.set(STX, 6, 1); SPOT5.target.position.set(STX, 1.5, -2.4); qs.add(SPOT5); qs.add(SPOT5.target);
const AW5 = tag('主演女優賞', { size: 60, w: 420, h: 120, bg: '#c83a4a', sx: 0.9 }); qs.add(AW5);
const tYear = tag('1953年の、アメリカ映画', { size: 46, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tYear);
const tAward = tag('アカデミー賞で、主演女優賞', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(tAward);

// ---------- 6段目. 決め手（x=420）。地図の上のブーツ形の国と、首都の赤い印 → 「○○の休日」の札（x=450） ----------
const GX = 420;
{ const wall = box(12, 8, 0.2, mat('#2a2a34')); wall.position.set(GX, 4, -3.4); qs.add(wall); }
const MAP6 = new THREE.Group(); { const sea = box(3.2, 3.8, 0.04, mat('#6a9ac8')); MAP6.add(sea);
  const land = new THREE.Shape(); const pts = [[-0.7, 1.5], [0.5, 1.6], [0.6, 1.2], [0.3, 0.9], [0.4, 0.4], [0.9, -0.2], [1.2, -0.7], [1.0, -0.9], [0.8, -0.6], [0.6, -0.9], [0.5, -0.5], [0.1, -0.1], [-0.2, 0.4], [-0.5, 0.8], [-0.8, 1.0]];
  land.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([x, y]) => land.lineTo(x, y)); land.lineTo(pts[0][0], pts[0][1]);
  const lm = new THREE.Mesh(new THREE.ShapeGeometry(land), mat('#d8c898')); lm.position.z = 0.03; MAP6.add(lm); }
MAP6.position.set(GX, 2.2, -3.2); qs.add(MAP6);
const PINR6 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), gl('#e82a2a')); PINR6.position.set(GX + 0.1, 2.2 + 0.25, -3.1); qs.add(PINR6);
const TBX = GX + 30;
{ const wall = box(14, 8, 0.2, mat('#1e2028')); wall.position.set(TBX, 4, -3.2); qs.add(wall); }
const T6 = tag('○○の休日', { size: 90, w: 600, h: 170, bg: '#f4f0e6', color: '#14161c', sx: 1.7 }); qs.add(T6);
const tCap = tag('舞台は、イタリアの首都', { size: 46, w: 900, bg: '#14161c', sx: 1.9 }); qs.add(tCap);
const tTitle = tag('タイトルは「○○の休日」', { size: 46, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tEscape, tRules, tMeet, tScoop, tCity, tGuide, tPhoto, tLove, tYear, tAward, tCap, tTitle, Q1, EXC2, HEART4, N53, AW5, T6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotEscape(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -7); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.55, '#060a18');
    const u = clamp((k - 0.4) / 3.6); PRIN1.position.set(AX + 4 - u * 3.4, 0, -8.6 + u * 3.6); PRIN1.rotation.y = -0.75; poseWalk(PRIN1, k * 8, u > 0 && u < 1 ? 1 : 0);
    PRIN1.userData.head.rotation.y = Math.sin(k * 2.4) * 0.6;
    look(PRIN1.position.x + 1.6, 2.6, PRIN1.position.z + 3.8, PRIN1.position.x, 0.9, PRIN1.position.z, 58); }
  else { const c = k - 4.4; S.aim(RX1, -2); S.hemi.intensity = 1.1;
    ROWS1.forEach((r, i) => r.scale.x = clamp((c * 6 - i) / 1));
    SERVS1.forEach((p, i) => { p.userData.arms[1].rotation.x = -0.8 + Math.sin(c * 3 + i) * 0.3; });
    PRIN1B.userData.head.rotation.x = 0.3; PRIN1B.userData.arms.forEach(a => a.rotation.z = 0);
    const v = ease(clamp(c / 4.6)); look(RX1 + lerp(1.4, 1.0, v), lerp(1.8, 1.7, v), lerp(2.2, 1.6, v), RX1 - 0.6, 1.8, -3.0, 60); }
  pin(Q1, 0.62, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 && k < 4.4 ? (k - 2.4) / 0.3 : 0));
  pin(tEscape, 1.05); pin(tRules, 1.05);
  if (!quiz) { tEscape.userData.pop((t - 1.0) / 0.35); if (t > 4.4) tEscape.visible = false; tRules.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotMeet(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.6, '#060a18');
    const u = clamp((t - 0.8) / 1.6); COAT2.position.set(lerp(BX + 0.7, BX - 0.35, u), lerp(1.4, 1.0, u), lerp(-2.4, -2.85, u)); COAT2.rotation.set(-0.3, 0, 0.3 * u);
    JOE2.userData.arms.forEach(a => a.rotation.x = -1.0 + u * 0.3);
    const v = ease(t / 4.3); look(BX + lerp(2.4, 2.0, v), lerp(1.9, 1.8, v), lerp(1.8, 1.2, v), BX + 0.1, 0.9, -2.8, 58); }
  else { const c = t - 4.3; S.aim(NX2, -2); S.hemi.intensity = 1.1;
    JOE2B.userData.arms.forEach(a => a.rotation.x = -1.2); EXC2.position.set(NX2 - 0.7, 2.0, -2.0); EXC2.userData.pop((c - 1.2) / 0.25);
    const v = ease(clamp(c / 3.7)); look(NX2 - lerp(0.6, 0.5, v), lerp(1.8, 1.7, v), lerp(1.8, 1.4, v), NX2, 1.4, -2.0, 60); }
  pin(tMeet, 1.05); pin(tScoop, 1.05);
  tMeet.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tMeet.visible = false; tScoop.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCity(t) { // 3段目 17〜25
  base(); lift(0); S.aim(CX, -8); qs.background.set('#a8d0f0'); qs.fog.color.set('#a8d0f0'); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
  SPRAY3.forEach((d, i) => { const a = i / SPRAY3.length * Math.PI * 2; const p = ((t * 0.8 + i * 0.13) % 1); d.position.set(CX + Math.cos(a) * p * 1.6, 2.4 + p * 0.8 - p * p * 2.2, -9 + Math.sin(a) * p * 1.6); });
  if (t < 4.3) { PRIN3.visible = false; JOE3.visible = false;
    const u = ease(t / 4.3); look(CX + lerp(-4, -1, u), lerp(2.0, 2.4, u), lerp(2, 0, u), CX, 2.0, -10, 62); }
  else { const c = t - 4.3; PRIN3.visible = true; JOE3.visible = true;
    const w = c * 0.6; PRIN3.position.set(CX - 2.0 + w, 0, -4.4); JOE3.position.set(CX - 1.2 + w, 0, -4.4); PRIN3.rotation.y = Math.PI / 2; JOE3.rotation.y = Math.PI / 2;
    poseWalk(PRIN3, c * 6, 1); poseWalk(JOE3, c * 6 + 1, 1); JOE3.userData.arms[0].rotation.x = -2.2; JOE3.userData.head.rotation.y = 0.7; PRIN3.userData.head.rotation.y = 0.9;
    const v = ease(clamp(c / 3.7)); look(CX - 1.2 + w, 1.9, 1.2, CX - 1.6 + w, 1.2, -6, 60); }
  pin(tCity, 1.05); pin(tGuide, 1.05);
  tCity.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tCity.visible = false; tGuide.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLove(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); qs.background.set('#a8d0f0'); qs.fog.color.set('#a8d0f0'); S.hemi.intensity = 1.2;
    PH4.userData.arms.forEach(a => a.rotation.x = -1.5); FLASH4.intensity = ((t * 1.3) % 1) < 0.1 && t > 1 ? 8 : 0;
    PRIN4.userData.arms[1].rotation.x = -0.9 + Math.sin(t * 3) * 0.3;
    const u = ease(t / 4.3); look(DX + lerp(0.5, 0.3, u), lerp(2.1, 2.0, u), lerp(2.8, 2.3, u), DX + 0.1, 1.0, -3.4, 60); }
  else { const c = t - 4.3; S.aim(RV, -6); qs.background.set('#f0a878'); qs.fog.color.set('#f0a878'); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
    const g = ease(clamp(c / 2.6)); PRIN4B.position.x = RV - 0.35 + g * 0.08; JOE4B.position.x = RV + 0.35 - g * 0.08; PRIN4B.userData.head.rotation.y = -0.4 * g; JOE4B.userData.head.rotation.y = 0.4 * g;
    HEART4.position.set(RV, 2.3, -4.2); HEART4.userData.pop((c - 1.8) / 0.3);
    const v = ease(clamp(c / 3.7)); look(RV + 0.3, lerp(2.2, 2.3, v), lerp(1.4, 0.8, v), RV, 1.5, -6, 60); }
  pin(tPhoto, 1.05); pin(tLove, 1.05);
  tPhoto.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tPhoto.visible = false; tLove.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(FX5, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0, 0, 0.7 + Math.sin(t * 3.1) * 0.06);
    N53.position.set(FX5, 1.3, -4.6); N53.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(FX5 + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), FX5, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(STX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.7, '#08040a'); SPOT5.intensity = 60;
    STAT5.rotation.y = c * 0.7; AW5.position.set(STX + 0.7, 2.0, -2.4); AW5.userData.pop((c - 0.8) / 0.3);
    const v = ease(clamp(c / 4.7)); look(STX, lerp(2.0, 1.9, v), lerp(2.2, 1.6, v), STX, 1.9, -2.4, 58); }
  pin(tYear, 1.05); pin(tAward, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tAward.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(GX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.7;
    PINR6.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.5); PINR6.visible = t > 1.0;
    look(GX, 2.2, lerp(2.4, 1.6, ease(t / 3.4)), GX, 2.2, -3.2, 60); }
  else { const c = t - 3.4; S.aim(TBX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.5, '#08080a');
    T6.position.set(TBX, 2.2, -3.0); T6.userData.pop((c - 0.2) / 0.3);
    look(TBX, 2.2, lerp(2.4, 2.2, ease(clamp(c / 3.6))), TBX, 2.2, -3, 58); }
  pin(tCap, 1.05); pin(tTitle, 1.05);
  if (!late) tCap.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜の大使館に戻る）
  shotEscape(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotEscape(t, 0) },
  { a: 9, b: 17, f: shotMeet },
  { a: 17, b: 25, f: shotCity },
  { a: 25, b: 33, f: shotLove },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.0, 4.6, 'ある国の王女が、<br>夜中にこっそり抜け出す。'],
  [4.6, 9.0, '決まりだらけの毎日に、<br>うんざりしていた。'],
  [9.2, 13.2, '街で出会ったのは、<br>アメリカ人の新聞記者。'],
  [13.2, 17.0, '相手が王女と知って、<br>大スクープをねらう。'],
  [17.2, 21.0, '石畳と噴水の、<br>古い都。'],
  [21.0, 25.0, '知らないふりをして、<br>案内役を買って出る。'],
  [25.2, 29.0, 'カメラマンの仲間が、<br>こっそり撮影。'],
  [29.0, 33.0, 'つかの間の自由の中で、<br>2人に恋心が芽生える。'],
  [33.2, 37.4, '1953年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'アカデミー賞で、<br>主演女優賞。'],
  [42.2, 45.6, '舞台は、<br>イタリアの首都。'],
  [45.6, 49.0, 'タイトルは、<br>「○○の休日」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ローマの休日。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q274', v2: true, answer: 'ローマの休日',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 27410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'bubble'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.5, 'bubble'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.0, 'poof'], [27.3, 'poof'], [29.4, 'whoosh'], [31.1, 'bubble'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [43.0, 'bubble'], [45.6, 'whoosh'], [46.0, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ローマの休日': 'ローマのきゅうじつ', 'ある国の王女': 'あるくにのおうじょ', '夜中': 'よなか', '抜け出す': 'ぬけだす', '決まりだらけの毎日': 'きまりだらけのまいにち', '街で出会った': 'まちででであった', 'アメリカ人': 'アメリカじん', '新聞記者': 'しんぶんきしゃ', '相手': 'あいて', '王女と知って': 'おうじょとしって', '大スクープ': 'だいスクープ', '石畳': 'いしだたみ', '噴水': 'ふんすい', '古い都': 'ふるいみやこ', '知らないふり': 'しらないふり', '案内役を買って出る': 'あんないやくをかってでる', '仲間': 'なかま', '撮影': 'さつえい', 'つかの間の自由': 'つかのまのじゆう', '2人': 'ふたり', '恋心が芽生える': 'こいごころがめばえる', '1953年': 'せんきゅうひゃくごじゅうさんねん', 'アメリカ映画': 'アメリカえいが', 'アカデミー賞': 'アカデミーしょう', '主演女優賞': 'しゅえんじょゆうしょう', '舞台': 'ぶたい', 'イタリアの首都': 'イタリアのしゅと', '「○○の休日」': 'まるまるのきゅうじつ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nある国の王女が、夜中にこっそり抜け出す。決まりだらけの毎日に、うんざりしていた。街で出会ったのは、アメリカ人の新聞記者。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', '映画好き', '名作映画'],
  },
});
applyQuizCards({ answer: 'ローマの休日', info: 'U-NEXT・Hulu｜映画・118分', answerSize: 130 });
