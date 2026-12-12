import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit, makeChair, makeMeetingRoom } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeDataStage, makeStudyCrowd, makePeds } from '../scenes/datakit.js';

// もしも1か月、毎日声を出して笑ったら？（台本 S217・A 体が気持ちよく変わる1か月・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。無表情でスマホを見ていた会社員の口から、ハハハ の文字がボンと飛び出す。
// 数字（一次資料で確認・2026/12/12）：Sakurada K ほか J Epidemiol 2020;30(4):188-193（山形県の健診を受けた40歳以上 17,152人・中央値5.4年。
//  笑う頻度 月1回未満は週1回以上と比べて全死因死亡 HR 1.95（約2倍）、月1回以上週1回未満で心血管病 HR 1.62）。観察研究と画面に出す。台の高さは 週1回以上＝1 とした比

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#c8d4e0', ground: '#7d8798' });
// 口（笑うと大きく開く）
function addMouth(p) { const m = box(0.11, 0.018, 0.02, new THREE.MeshBasicMaterial({ color: '#5a2020' })); m.position.set(0, 0.13, 0.196); p.userData.head.add(m); p.userData.mouth = m; return m; }
function laugh(p, k, t = 0) { const m = p.userData.mouth; if (!m) return; const o = clamp(k) * (0.7 + 0.3 * Math.abs(Math.sin(t * 14))); m.scale.set(1 + o * 0.4, 1 + o * 3.5, 1); m.position.y = 0.13 - o * 0.03; p.userData.head.rotation.x = -0.25 * clamp(k) + Math.sin(t * 14) * 0.04 * k; }

// ---------- A：オフィス（原点） ----------
room({ x: 0, w: 10, d: 7, h: 3.2, wall: '#e6e9ee', floor: '#7d8798' });
const DESKS = [-1.6, 0, 1.6].map(x => { const d = box(1.4, 0.06, 0.8, mat('#e8e4dc')); d.position.set(x, 0.74, -1.2); S.add(d); const l = box(1.3, 0.74, 0.05, mat('#9aa0aa')); l.position.set(x, 0.37, -1.55); S.add(l); const lap = box(0.5, 0.03, 0.34, mat('#30343e')); lap.position.set(x, 0.79, -1.2); S.add(lap); const sc = box(0.5, 0.32, 0.02, mat('#30343e')); sc.position.set(x, 0.95, -1.38); sc.rotation.x = -0.2; S.add(sc); return d; });
const WORK = [makeSuit({ jacket: '#56504a', tie: '#5a8a4a' }), makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }), makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' })]; WORK.forEach(p => { S.add(p); addMouth(p); });
const ME = WORK[1];
const CHAIRS = [-1.6, 0, 1.6].map(x => { const c = makeChair(); c.position.set(x, 0, -2.0); S.add(c); return c; });
const PHONE = box(0.09, 0.17, 0.012, mat('#15161c')); S.add(PHONE);
const haha = label('ハハハ', { w: 640, size: 130, color: '#2a1a00', bg: 'rgba(255,210,122,.98)', sx: 0.9 }); S.add(haha);
const HAHAS = [0, 1, 2, 3].map(i => { const l = label(['ぷっ', 'ハハ', 'あはは', 'ふふ'][i], { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.45 }); S.add(l); return l; });
const BACKS = [makeSuit({ old: true, jacket: '#3a3f4e', tie: '#8a3a3a' }), makeSuit({ woman: true, jacket: '#4a5a6a', hair: '#2a1a14' })]; BACKS.forEach(p => { S.add(p); addMouth(p); });
const spark = makeSparkles(80, 0.04, 0xffe08a); S.add(spark.points); spark.init([[0, 1.85, -1.85]], 0.4, 0.5);
const yasui = label('いちばん安い 健康法', { w: 1000, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.3 }); S.add(yasui);
const nanika = label('体に 何か変わる？', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(nanika);

// ---------- B：帰りの電車（x=60） ----------
const BX = 60;
room({ x: BX, w: 8, d: 4, h: 2.6, wall: '#d8dce2', floor: '#6a6e78' });
const SEAT = box(6, 0.45, 0.6, mat('#3a6ab2')); SEAT.position.set(BX, 0.25, -1.6); S.add(SEAT);
const SBACK = box(6, 0.6, 0.12, mat('#3a6ab2')); SBACK.position.set(BX, 0.75, -1.9); S.add(SBACK);
for (const x of [-2, 0, 2]) { const w = box(1.6, 0.8, 0.04, new THREE.MeshBasicMaterial({ color: '#1e2a40' })); w.position.set(BX + x, 1.6, -1.96); S.add(w); }
const RIDER = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); S.add(RIDER); addMouth(RIDER);
const RPH = box(0.1, 0.18, 0.012, mat('#15161c')); S.add(RPH);
const ippon = label('お笑いの動画 1本だけ', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.25 }); S.add(ippon);
const OTH = [makeSuit({ woman: true, jacket: '#4a5a6a', hair: '#3a2620' }), makeSuit({ old: true, jacket: '#4a4a5a' })]; OTH.forEach(p => S.add(p));

// ---------- C：夕飯（x=120） ----------
const CX = 120;
room({ x: CX, w: 8, d: 6, h: 2.8, wall: '#efe6d6', floor: '#b48a5e' });
const TBL = makeTable({ w: 1.8, d: 1.0, color: '#c9a77a' }); TBL.position.set(CX, 0, -1.0); S.add(TBL);
const FAM = [makeSuit({ jacket: '#f4f4f2', tie: '#c8503a' }), makeWoman({ shirt: '#e8a0a0', hair: '#3a2620' }), makeMan({ shirt: '#f2c14e', hair: '#2a1e1a', scale: 0.65 })]; FAM.forEach(p => { S.add(p); addMouth(p); });
const DISH = []; for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.04, 14), mat('#f4f0e8')); d.position.set(CX - 0.6 + i * 0.4, 0.76, -1.0); S.add(d); DISH.push(d); }
const koe = label('声を出して 笑う', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(koe);
// ---------- D：会議室（x=180） ----------
const DXm = 180;
const MR = makeMeetingRoom(); MR.position.set(DXm, 0, 0); S.add(MR); MR.userData.board.set(['今期の目標']);
const MTG = [makeSuit({ old: true, bald: true, jacket: '#2a2e38', glasses: true }), makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }), makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), makeSuit({ jacket: '#56504a' })]; MTG.forEach(p => { S.add(p); addMouth(p); });
const yawaraka = label('空気が やわらかい', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(yawaraka);

// ---------- E：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const CROWD = makeStudyCrowd(S, { x: DX, z: -3, n: 70, cols: 14, dx: 0.55, dz: 0.6, seed: 217 });
makeDataStage(S, { x: DX + 40 });
const PA = makePeds(S, { x: DX + 40, names: ['週1回以上 笑う', '月1回も 笑わない'], gap: 2.6, w: 1.3, d: 0.8, nameSize: 0.85, valSize: 0.9 });
const nibai = label('約2倍', { w: 512, size: 130, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.8 }); S.add(nibai);
const shinzou = label('心臓・血管の病気も 多い', { w: 1100, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.4 }); S.add(shinzou);
// ---------- F：スマホの写真（x=300） ----------
const FX = 300;
makeDataStage(S, { x: FX, floor: '#3a3448', back: '#2e2a3a' });
const PH = new THREE.Group(); { const b = box(1.6, 3.0, 0.12, mat('#15161c')); PH.add(b); } PH.position.set(FX, 1.7, 0); S.add(PH);
const pc = document.createElement('canvas'); pc.width = 360; pc.height = 680; const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace;
const PSCR = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 2.72), new THREE.MeshBasicMaterial({ map: ptex })); PSCR.position.z = 0.065; PH.add(PSCR);
let pk = -1; function drawPhotos(n) { if (n === pk) return; pk = n; const g = pc.getContext('2d'); g.fillStyle = '#f4f4f6'; g.fillRect(0, 0, 360, 680); for (let i = 0; i < 9; i++) { const x = 12 + (i % 3) * 114, y = 60 + Math.floor(i / 3) * 150; g.fillStyle = i < n ? ['#ffd8a8', '#a8d8ff', '#c8f0b8'][i % 3] : '#d8d8dc'; g.fillRect(x, y, 108, 140); if (i < n) { g.fillStyle = '#f1c9a5'; g.fillRect(x + 34, y + 30, 40, 40); g.fillStyle = '#222'; g.fillRect(x + 42, y + 42, 6, 8); g.fillRect(x + 60, y + 42, 6, 8); g.fillStyle = '#c83a3a'; g.beginPath(); g.arc(x + 54, y + 58, 9, 0, Math.PI); g.fill(); } } ptex.needsUpdate = true; }
const egao = label('笑っている家族 ばかり', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.3 }); S.add(egao);

const LABELS = [haha, ...HAHAS, yasui, nanika, ippon, koe, yawaraka, nibai, shinzou, egao];
const PEOPLE = [...WORK, ...BACKS, RIDER, ...OTH, ...FAM, ...MTG];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; laugh(p, 0); });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; PHONE.visible = false; RPH.visible = false; CROWD.set(0); PA.hide();
  S.background.set('#c8d4e0'); S.fog.color.set('#c8d4e0'); hemi.intensity = 1.25; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function office(t, phone = true) { WORK.forEach((p, i) => { p.visible = true; p.position.set(-1.6 + i * 1.6, 0, -2.0); poseSit(p); p.userData.arms.forEach(a => a.rotation.x = -1.2); });
  if (phone) { ME.userData.arms[1].rotation.set(-1.5, 0, -0.2); ME.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.08); ME.userData.arms[1].localToWorld(v); PHONE.visible = true; PHONE.position.copy(v); PHONE.rotation.set(-0.4, 0, 0); ME.userData.head.rotation.x = 0.3; } }
function oCam(u = 0) { look(lerp(0.3, 0.2, u), 2.3, lerp(3.9, 3.5, u), 0, 1.75, -1.6, 50); }
function shot0(t) { // 0秒＝サムネ：無表情でスマホを見ていた会社員の口から、ハハハ の文字がボンと飛び出す
  reset(); lift(0); office(t, true);
  if (t > TP) { laugh(ME, 1, t); const k = easeOut(clamp((t - TP) / 0.3)); say(haha, t, TP, 0.15, lerp(1.6, 1.95, k), -1.6, 0.75); if (t < TP + 0.6) spark.set(clamp((t - TP) / 0.6)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  oCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sTsurare(t, d) { // 隣の席の同僚が振り向く。つられて、オフィス中がふき出す
  reset(); lift(260); office(t, true); laugh(ME, 1, t);
  const k = ease(clamp((t - 0.2) / 0.5)); WORK[0].userData.head.rotation.y = -0.8 * k; WORK[2].userData.head.rotation.y = 0.8 * k;
  if (t > d * 0.4) { laugh(WORK[0], 1, t + 0.3); laugh(WORK[2], 1, t + 0.6); }
  BACKS.forEach((p, i) => { p.visible = true; p.position.set(-2.8 + i * 5.6, 0, -2.6); p.rotation.y = (i ? -1 : 1) * 0.5; if (t > d * 0.6) laugh(p, 1, t + i); });
  HAHAS.forEach((l, i) => { if (t > d * 0.4 + i * 0.25) say(l, t, d * 0.4 + i * 0.25, [-1.6, 1.6, -2.8, 2.8][i], [2.35, 2.35, 2.6, 2.6][i], [-2.0, -2.0, -2.6, -2.6][i], 0.45); });
  look(0, 2.4, 4.6, 0, 1.4, -1.8, 52);
  return S;
}
function sTrain(t, d) { // 1日目。帰りの電車で、お笑いの動画を1本だけ見る
  reset(); lift(170); S.background.set('#1e2a40'); hemi.intensity = 1.1; RIDER.visible = true; RIDER.position.set(BX, 0.1, -1.55); poseSit(RIDER); RIDER.position.y = 0.1;
  RIDER.userData.arms[1].rotation.set(-1.4, 0, -0.2); RIDER.userData.head.rotation.x = 0.3; RIDER.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.08); RIDER.userData.arms[1].localToWorld(v); RPH.visible = true; RPH.position.copy(v); RPH.rotation.x = -0.4;
  if (t > d * 0.5) laugh(RIDER, 0.6, t);
  OTH.forEach((p, i) => { p.visible = true; p.position.set(BX - 1.6 + i * 3.2, 0.1, -1.55); poseSit(p); p.position.y = 0.1; p.userData.head.rotation.x = 0.35; });
  if (t > 0.4) say(ippon, t, 0.4, BX, 2.15, -1.4, 1.2);
  setHud('毎日 声を出して笑う', '1日目', 1);
  look(BX + 0.4, 1.6, 2.4, BX, 1.1, -1.6, 50); return S;
}
function sDinner(t, d) { // 1週間後。家族と夕飯を食べながら、声を出して笑う
  reset(); lift(170); S.background.set('#f0e4cc'); hemi.intensity = 1.3;
  [[-0.5, -1.8, 0], [0.5, -1.8, 0], [0, -0.2, Math.PI]].forEach(([x, z, ry], i) => { const p = FAM[i]; p.visible = true; p.position.set(CX + x, 0, z); p.rotation.y = ry; poseSit(p); p.userData.arms.forEach(a => a.rotation.x = -1.1); if (i === 2) p.position.y = -0.39 * 0.65 + 0.2; laugh(p, t > d * 0.3 ? 1 : 0, t + i); });
  FAM[2].position.set(CX + 0.75, 0.0, -0.9); FAM[2].rotation.y = -Math.PI / 2; FAM[2].position.y = 0.25;
  if (t > d * 0.4) say(koe, t, d * 0.4, CX, 2.3, -1.6, 1.05);
  setHud('毎日 声を出して笑う', '1週間後', 1);
  look(CX - 0.2, 1.9, 2.4, CX, 1.1, -1.4, 50); return S;
}
function sMeeting(t, d) { // 2週間後。会議の空気まで、少しやわらかくなる
  reset(); lift(170); const seats = MR.userData.seats;
  MTG.forEach((p, i) => { const s = seats[[0, 2, 4, 1][i]]; p.visible = true; p.position.set(DXm + s.x, 0, s.z); p.rotation.y = s.ry; poseSit(p); if (t > d * 0.35 && i < 3) laugh(p, 0.6, t + i); });
  if (t > d * 0.45) say(yawaraka, t, d * 0.45, DXm + 0.2, 2.5, -1.6, 1.05);
  setHud('毎日 声を出して笑う', '2週間後', 1);
  look(DXm + 0.3, 2.3, 3.4, DXm, 1.2, -1.4, 50); return S;
}
function sNanika(t, d) { // でも、笑うだけで、体に何か変わるのか
  reset(); lift(260); office(t, true); laugh(ME, 0.3, t);
  if (t > 0.3) say(nanika, t, 0.3, 0, 2.15, -1.6, 1.0);
  oCam(0.8); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function sStudy(t, d) { // 山形県の40歳以上、約1万7,000人を追いかけた研究がある
  reset(); lift(160); dataBg(); CROWD.set(clamp((t - 0.1) / 1.6), t);
  setTop('山形県の40歳以上を約5年追跡', '約' + Math.round(17000 * easeOut(clamp((t - 0.3) / 1.4))).toLocaleString('en-US') + '人', fade(t, 0.3, d, 0.25), BLUE);
  setHud('観察研究（山形県コホート）', '2020年', 1);
  const u = ease(clamp(t / d)); look(DX + lerp(0.6, 0, u), lerp(5.2, 4.6, u), lerp(7.5, 6.6, u), DX, 0.6, -5.5, 50); return S;
}
function pedCam() { look(DX + 40, 1.7, 9.2, DX + 40, 1.15, 0, 50); }
function sNibai(t, d) { // 声を出して笑うのが月1回もない人は／週1回以上笑う人より、亡くなるリスクが約2倍だった
  reset(); lift(330); dataBg(); PA.set(0, 1.0, { color: '#4ab06a', val: '1', t: (t - 0.2) / 0.5 }); const k = t > d * 0.3; PA.set(1, 1.95, { color: '#d84a3a', val: k ? '1.95' : null, show: k, t: (t - d * 0.3) / 0.7 });
  if (t > d * 0.6) say(nibai, t, d * 0.6, DX + 40 + 1.3, 2.75, 0.3, 0.75);
  setHud('亡くなるリスク（週1回以上笑う人＝1）', '観察研究', 1); if (t > d * 0.6) setTop('月1回も 声を出して笑わない人', '約2倍', fade(t, d * 0.6, d, 0.25), RED);
  pedCam(); return S;
}
function sShinzou(t, d) { // 笑うのが週1回より少ない人は、心臓や血管の病気も多かった
  reset(); lift(330); dataBg(); PA.set(0, 1.0, { color: '#4ab06a' }); PA.set(1, 1.95, { color: '#d84a3a' });
  if (t > 0.3) say(shinzou, t, 0.3, DX + 40, 2.6, 0.3, 1.4);
  setHud('笑うのが 週1回より少ない人', '観察研究', 1); pedCam(); return S;
}
function sPhoto(t, d) { // 1か月後。会社員のスマホの写真が、笑っている家族ばかりになる
  reset(); lift(260); S.background.set('#2e2a3a'); hemi.intensity = 1.2; drawPhotos(Math.min(9, Math.floor(t / (d * 0.6) * 9)));
  if (t > d * 0.55) say(egao, t, d * 0.55, FX, 3.55, 0.3, 1.25);
  setHud('毎日 声を出して笑う', '1か月後', 1);
  look(FX, 1.9, 5.6, FX, 1.9, 0, 50); return S;
}
function sKekka(t, d) { // 結果：笑うのが月1回もない人は、亡くなるリスクが約2倍だった
  reset(); lift(330); dataBg(); PA.set(0, 1.0, { color: '#4ab06a', val: '1' }); PA.set(1, 1.95, { color: '#d84a3a', val: '1.95' }); say(nibai, t, -1, DX + 40 + 1.3, 2.75, 0.3, 0.75);
  setTop('結果：月1回も笑わない人の 亡くなるリスク', '約2倍', fade(t, 0.3, d, 0.25), GOLD); setHud('観察研究', 'J Epidemiol 2020', 1);
  pedCam(); return S;
}
function sYasui(t, d) { // 笑いは、ひまな人のぜいたくじゃなく、いちばん安い健康法だった
  reset(); lift(260); office(t, true); laugh(ME, 1, t); laugh(WORK[0], 1, t + 0.3); laugh(WORK[2], 1, t + 0.6); WORK[0].userData.head.rotation.y = -0.6; WORK[2].userData.head.rotation.y = 0.6;
  if (t > d * 0.55) say(yasui, t, d * 0.55, 0, 2.15, -1.6, 1.15);
  oCam(0.6); return S;
}
function sAsk(t) { reset(); lift(260); office(t, true); laugh(ME, 1, t); oCam(0.4); return S; }

const NARR = {
  '隣': 'となり', '席': 'せき', '同僚': 'どうりょう', '振り向く': 'ふりむく', '中': 'じゅう', '1日目': 'いちにちめ', '帰り': 'かえり', '電車': 'でんしゃ', '笑い': 'わらい', '動画': 'どうが',
  '1本': 'いっぽん', '見る': 'みる', '1週間後': 'いっしゅうかんご', '家族': 'かぞく', '夕飯': 'ゆうはん', '食べながら': 'たべながら', '声': 'こえ', '出して': 'だして', '笑う': 'わらう', '2週間後': 'にしゅうかんご',
  '会議': 'かいぎ', '空気': 'くうき', '少し': 'すこし', '体': 'からだ', '何か': 'なにか', '変わる': 'かわる', '山形県': 'やまがたけん', '40歳以上': 'よんじゅっさいいじょう', '約1万7,000人': 'やくいちまんななせんにん',
  '追いかけた': 'おいかけた', '研究': 'けんきゅう', '月1回': 'つきいっかい', '人': 'ひと', '週1回以上': 'しゅういっかいいじょう', '亡くなる': 'なくなる', '約2倍': 'やくにばい', '週1回': 'しゅういっかい',
  '少ない': 'すくない', '心臓': 'しんぞう', '血管': 'けっかん', '病気': 'びょうき', '多かった': 'おおかった', '1か月後': 'いっかげつご', '会社員': 'かいしゃいん', '写真': 'しゃしん', '笑って': 'わらって',
  '結果：': '結果、', '結果': 'けっか', '笑うの': 'わらうの', '安い': 'やすい', '健康法': 'けんこうほう', '最後': 'さいご', '笑った': 'わらった',
};
const P = planTimes([
  ['隣の席の同僚が振り向く。', (t, d) => sTsurare(t, d + 2.6)],
  ['つられて、<br>オフィス中がふき出す。', (t, d) => sTsurare(t + 2.6, d + 2.6)],
  ['1日目。帰りの電車で、<br>お笑いの動画を1本だけ見る。', sTrain],
  ['1週間後。家族と夕飯を<br>食べながら、声を出して笑う。', sDinner],
  ['2週間後。会議の空気まで、<br>少しやわらかくなる。', sMeeting],
  ['でも、笑うだけで、<br>体に何か変わるのか。', sNanika],
  ['山形県の40歳以上、<br>約1万7,000人を', (t, d) => sStudy(t, 2 * d)],
  ['追いかけた研究がある。', (t, d) => sStudy(t + d, 2 * d)],
  ['声を出して笑うのが<br>月1回もない人は、', (t, d) => sNibai(t, d + 3.4)],
  ['週1回以上笑う人より、<br>亡くなるリスクが約2倍だった。', (t, d) => sNibai(t + 3.4, d + 3.4)],
  ['笑うのが週1回より少ない人は、<br>心臓や血管の病気も多かった。', sShinzou],
  ['1か月後。<br>会社員のスマホの写真が、', (t, d) => sPhoto(t, 2 * d)],
  ['笑っている家族ばかりになる。', (t, d) => sPhoto(t + d, 2 * d)],
  ['結果：笑うのが<br>月1回もない人は、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクが<br>約2倍だった。', (t, d) => sKekka(t + d, 2 * d)],
  ['笑いは、ひまな人の<br>ぜいたくじゃなく、', (t, d) => sYasui(t, 2 * d)],
  ['いちばん安い健康法だった。', (t, d) => sYasui(t + d, 2 * d)],
  ['最後に声を出して笑ったの、<br>いつ？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0808',
    v2: true,
    tt: 'main',
    hookLine: '無表情でスマホを見ていた会社員の口から、ハハハ の文字がボンと飛び出す。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎日声を出して笑ったら？',
    titleHtml: 'もしも1か月、<br>毎日声を出して<br>笑ったら？',
    mood: 'hopeful', seed: 808, hits: [TP, P.at(8, 0.1)], risers: [P.at(5)], impacts: [P.at(8, 0.4), P.at(13, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(1, 0.3), 'bubble'], [P.at(5, 0.3), 'meter', 0.3], [P.at(10, 0.4), 'bubble']],
    narr: NARR,
    ask: '最後に声を出して笑ったの、いつ？',
    caption: 'もしも1か月、毎日声を出して笑ったら？\n\n無表情でスマホを見ていた会社員の口から、ハハハ の文字がボンと飛び出す。\n1日目。帰りの電車で、お笑いの動画を1本だけ見る。\n1週間後。家族と夕飯を食べながら、声を出して笑う。\n2週間後。会議の空気まで、少しやわらかくなる。\n\n山形県の40歳以上、約1万7,000人を追いかけた研究（2020年）。\n声を出して笑うのが月1回もない人は、週1回以上笑う人より、亡くなるリスクが約2倍だった。\n笑うのが週1回より少ない人は、心臓や血管の病気も多かった。\n\n結果：笑うのが月1回もない人は、亡くなるリスクが約2倍だった。\n笑いは、ひまな人のぜいたくじゃなく、いちばん安い健康法だった。\n\n最近笑ってない友だちに、おもしろ動画と一緒に送って。\n\n最後に声を出して笑ったの、いつ？ コメントで教えて。\n\n※観察研究です。\n出典：Sakurada K ほか J Epidemiol 2020;30(4):188-193（山形県コホート 17,152人）\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '笑い', '健康', '人体の限界'],
    endStats: [['追いかけた人数（山形県）', '約1万7,000人', '40歳以上・約5年'], ['月1回も笑わない人の 亡くなるリスク', '約2倍', '週1回以上笑う人と比べて'], ['笑うのが週1回より少ない人', '心臓・血管の病気も多い', '観察研究']],
    sources: '出典：Sakurada K ほか J Epidemiol 2020<br>（山形県コホート・観察研究）<br>※人物は架空です',
  },
});
