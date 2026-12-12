import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { poseClear, poseSit, makeChair } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeBed } from '../scenes/home.js';
import { makeDataStage, makePeds } from '../scenes/datakit.js';

// もしも日本中の中学生から、SNSが消えたら？（台本 S231・C ネットの本音（子どものSNS規制）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。教室の中学生たちのスマホの画面から、SNSのアイコンが一斉にポンポン消える。
// 数字（一次資料で確認・2026/12/12）：オーストラリアの16歳未満のSNS利用の禁止（2025年12月10日施行。eSafety Commissioner の2026年1月の発表で、
//  最初の約1か月に約470万の16歳未満のアカウントが停止・削除・制限）、こども家庭庁 令和6年度 青少年のインターネット利用環境実態調査（平日1日あたりのネット利用時間の平均
//  中学生 約5時間2分（302.3分）・高校生 約6時間19分（379.4分））。ネットの時間にはSNS以外も入るので SNSで5時間 とは言わない。政治の賛否は言わない。実在のSNSのロゴは出さない（色の四角だけ）

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#c8dcec', ground: '#8a8a90' });
const UNI = ['#2a3448', '#2a3448', '#3a3f4e'];
function kid(i, woman) { const p = woman ? makeWoman({ shirt: '#2a3448', hair: ['#2a1a14', '#3a2620'][i % 2], pants: '#3a3f5e', skirt: true, scale: 0.86 }) : makeMan({ shirt: UNI[i % 3], hair: '#1d1a19', scale: 0.88 }); const col = box(0.2, 0.06, 0.02, mat('#f4f4f2')); col.position.set(0, 1.45, 0.145); p.add(col); return p; }

// ---------- A：教室（原点） ----------
room({ x: 0, w: 10, d: 8, h: 3.2, wall: '#efe9dc', floor: '#b48a5e' });
const BOARD = box(4.4, 1.3, 0.05, mat('#2f5a44')); BOARD.position.set(0, 1.8, -3.9); S.add(BOARD);
const WIN = box(0.05, 1.4, 5, new THREE.MeshBasicMaterial({ color: '#cfe8ff' })); WIN.position.set(-4.9, 1.8, -0.6); S.add(WIN);
const SEATP = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) SEATP.push([-2.1 + c * 1.4, -2.2 + r * 1.5]);
SEATP.forEach(([x, z]) => { const d = box(0.7, 0.05, 0.5, mat('#d8c8a0')); d.position.set(x, 0.7, z + 0.35); S.add(d); const l = box(0.6, 0.7, 0.04, mat('#8a8e98')); l.position.set(x, 0.35, z + 0.55); S.add(l); const c = makeChair('#8a6a4c'); c.position.set(x, 0, z - 0.25); c.scale.setScalar(0.85); S.add(c); });
const KIDS = SEATP.map((_, i) => { const p = kid(i, i % 2 === 1); S.add(p); return p; });
const KPH = KIDS.map(() => { const ph = box(0.08, 0.15, 0.012, mat('#15161c')); S.add(ph); return ph; });
// 手前の大きなスマホの画面（アイコンは色の四角だけ）
const BIGPH = new THREE.Group(); { const b = box(0.62, 1.2, 0.05, mat('#15161c')); BIGPH.add(b); } S.add(BIGPH);
const bc = document.createElement('canvas'); bc.width = 300; bc.height = 580; const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
const BSCR = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.1), new THREE.MeshBasicMaterial({ map: btex })); BSCR.position.z = 0.027; BIGPH.add(BSCR);
const ICOLS = ['#e84a7a', '#3a8ae8', '#2ac87a', '#f2a83a', '#8a5ae8', '#e84a3a', '#2ab8d8', '#e8c83a', '#6a6a7a'];
let bKey = ''; function drawBig(gone, notif = false) { const k = gone.join('') + notif; if (k === bKey) return; bKey = k; const g = bc.getContext('2d'); g.fillStyle = '#1e2a48'; g.fillRect(0, 0, 300, 580); g.fillStyle = '#fff'; g.font = '900 34px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('10:15', 150, 60);
  for (let i = 0; i < 9; i++) { const x = 30 + (i % 3) * 90, y = 120 + Math.floor(i / 3) * 110; if (i < 6 && gone[i]) { g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, 62, 62); continue; } g.fillStyle = ICOLS[i]; g.beginPath(); g.roundRect(x, y, 70, 70, 16); g.fill(); if (i < 6) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x + 35, y + 35, 16, 0, Math.PI * 2); g.fill(); } else { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x + 20, y + 20, 30, 30); } }
  if (notif) { g.fillStyle = '#e83a3a'; g.beginPath(); g.arc(240, 110, 22, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = '900 22px sans-serif'; g.fillText('99+', 240, 118); } btex.needsUpdate = true; }
const ICONS = [0, 1, 2, 3, 4, 5].map(i => { const l = label('ポン', { w: 384, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.3 }); S.add(l); return l; });
const spark = makeSparkles(90, 0.03, 0xffffff); S.add(spark.points); spark.init([[0, 1.85, 1.2]], 0.3, 0.5);
const meaau = label('目が合う', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.62 }); S.add(meaau);
const tsuuchi0 = label('通知 0件', { w: 512, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.62 }); S.add(tsuuchi0);
const nandomo = label('何度も 見る', { w: 640, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(nandomo);
const kao = label('友だちの 顔を見る時間', { w: 1000, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.3 }); S.add(kao);
const owaranai = label('終わらない 休み時間', { w: 1000, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.3 }); S.add(owaranai);
const aru = label('ある国で もう始まっている', { w: 1100, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.4 }); S.add(aru);

// ---------- B：夜の子ども部屋（x=60） ----------
const BX = 60;
room({ x: BX, w: 7, d: 6, h: 2.8, wall: '#c8c4d8', floor: '#7a6a58' });
const BED = makeBed({ blanket: '#e88aa8' }); BED.position.set(BX, 0, -1.5); S.add(BED);
const GIRL = kid(1, true); S.add(GIRL);
const GPH = box(0.09, 0.17, 0.012, new THREE.MeshBasicMaterial({ color: '#9fd0ff' })); S.add(GPH);
const phL = new THREE.PointLight(0x8ab4ff, 3, 2.2, 1.5); S.add(phL);
const BUZZ = [0, 1, 2].map(i => { const l = label(['ピコン', '通知 99+', 'ピコン'][i], { w: 512, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.55 }); S.add(l); return l; });
const CLOCK = label('1:30', { w: 384, size: 120, color: '#9be86a', bg: 'rgba(14,16,20,.97)', sx: 0.45 }); S.add(CLOCK);
const shinpai = label('親の心配', { w: 512, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.62 }); S.add(shinpai);

// ---------- C：公園（x=120） ----------
const CX = 120;
flat(30, 20, '#7aa858', CX, -2); flat(8, 6, '#c8b088', CX, -1.5, -0.7);
const BENCH = box(2.2, 0.45, 0.5, mat('#8a6a4c')); BENCH.position.set(CX, 0.225, -2.0); S.add(BENCH);
const TREE = new THREE.Group(); { const tr = box(0.25, 1.6, 0.25, mat('#6a4a34')); tr.position.y = 0.8; TREE.add(tr); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), mat('#a8743a', { flatShading: true })); c.position.y = 2.3; TREE.add(c); } TREE.position.set(CX + 2.6, 0, -3.4); S.add(TREE);
const PK = [kid(2, false), kid(3, true), kid(4, false), kid(5, true)]; PK.forEach(p => S.add(p));
const koe = label('しゃべる声が 増える', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.25 }); S.add(koe);
const CARD = new THREE.Group(); { const c = box(0.5, 0.36, 0.02, mat('#fff4d8')); CARD.add(c); const h = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), new THREE.MeshBasicMaterial({ color: '#e84a7a' })); h.position.set(-0.12, 0.05, 0.012); CARD.add(h); } S.add(CARD);
const omedetou = label('手書きの カード', { w: 768, size: 110, color: '#fff', bg: 'rgba(232,74,122,.97)', sx: 0.95 }); S.add(omedetou);

// ---------- D：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const AUS = label('オーストラリア：16歳未満は SNS禁止', { w: 1400, size: 90, color: '#fff', bg: 'rgba(60,90,140,.97)', sx: 1.9 }); S.add(AUS);
const ACC = (() => { const n = 470, cols = 30; const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.115, 0.115, 0.02), mat('#8a92a2'), n); const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { M.makeTranslation(DX - 1.9 + (i % cols) * 0.13, 0.5 + Math.floor(i / cols) * 0.13, -0.4); m.setMatrixAt(i, M); } S.add(m); return m; })();
const XMARK = (() => { const n = 470, cols = 30; const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.02, 0.01), new THREE.MeshBasicMaterial({ color: '#e83a3a' }), n); const M = new THREE.Matrix4(), R = new THREE.Matrix4(); for (let i = 0; i < n; i++) { M.makeTranslation(DX - 1.9 + (i % cols) * 0.13, 0.5 + Math.floor(i / cols) * 0.13, -0.38); R.makeRotationZ(0.785); M.multiply(R); m.setMatrixAt(i, M); } S.add(m); return m; })();
const hitotsu = label('1つ ＝ 1万件', { w: 640, size: 96, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.8 }); S.add(hitotsu);
makeDataStage(S, { x: DX + 40 });
const PA = makePeds(S, { x: DX + 40, names: ['中学生', '高校生'], gap: 2.2, w: 1.3, d: 0.8, nameSize: 0.7, valSize: 1.05 });
const netto = label('SNS以外も ふくむ', { w: 768, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.95 }); S.add(netto);

const LABELS = [...ICONS, meaau, tsuuchi0, nandomo, kao, owaranai, aru, ...BUZZ, CLOCK, shinpai, koe, omedetou, AUS, hitotsu, netto];
const PEOPLE = [...KIDS, GIRL, ...PK];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; KPH.forEach(p => p.visible = false); BIGPH.visible = false; GPH.visible = false; phL.intensity = 0; CARD.visible = false;
  ACC.visible = false; XMARK.visible = false; PA.hide();
  S.background.set('#c8dcec'); S.fog.color.set('#c8dcec'); hemi.intensity = 1.3; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function classroom(t, up = 0, phones = true) { KIDS.forEach((p, i) => { const [x, z] = SEATP[i]; p.visible = true; p.position.set(x, 0, z - 0.2); poseSit(p); const u = p.userData; const k = clamp(up * 1.3 - (i % 4) * 0.08);
  u.arms.forEach(a => a.rotation.set(-1.25, 0, 0)); u.head.rotation.x = 0.45 * (1 - k); u.head.rotation.y = k * (i % 2 ? -0.5 : 0.5);
  if (phones) { p.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.6, 0.08); u.arms[1].localToWorld(v); KPH[i].visible = true; KPH[i].position.copy(v); KPH[i].rotation.set(-0.5, 0, 0); } }); }
function shot0(t) { // 0秒＝サムネ：教室の中学生たちのスマホの画面から、SNSのアイコンが一斉にポンポン消える
  reset(); lift(0); classroom(t, 0); BIGPH.visible = true; BIGPH.position.set(0.0, 1.12, 0.75); BIGPH.rotation.set(-0.15, 0, 0); BIGPH.scale.setScalar(0.62);
  const gone = [0, 1, 2, 3, 4, 5].map(i => t > TP + i * 0.07); drawBig(gone);
  ICONS.forEach((l, i) => { if (t > TP + i * 0.07) { const x = (-0.18 + (i % 3) * 0.18) * 0.62, y = 1.12 + (0.33 - Math.floor(i / 3) * 0.22) * 0.62; say(l, t, TP + i * 0.07, x, y + 0.1 + clamp((t - TP - i * 0.07) * 0.4) * 0.3, 0.85, 0.2); l.material.opacity = 1 - clamp((t - TP - i * 0.07 - 0.6) / 0.4); } });
  if (t > TP && t < TP + 0.8) spark.set(clamp((t - TP) / 0.8)); if (t > TP) el.flash.style.opacity = t < TP + 0.08 ? 0.18 : 0;
  look(0, 1.85, lerp(3.0, 2.85, ease(clamp(t / 3))), 0, 1.4, -1.4, 52);
  return S;
}
function cCam(u = 0) { look(lerp(0.4, 0.2, u), 3.0, lerp(4.4, 4.0, u), 0, 0.9, -1.8, 52); }
function sMeaau(t, d) { // 休み時間、スマホを見ていた全員が、顔を上げて目が合う
  reset(); lift(240); classroom(t, clamp((t - 0.4) / 1.0));
  if (t > d * 0.55) say(meaau, t, d * 0.55, 0, 2.1, -1.6, 0.6);
  cCam(ease(clamp(t / d))); return S;
}
function sNight(t, d) { // 親たちの心配から。夜中まで、通知が鳴りやまない
  reset(); lift(170); S.background.set('#1a2238'); hemi.intensity = 0.7; GIRL.visible = true; GIRL.rotation.set(-Math.PI / 2, 0, 0); GIRL.position.set(BX, 0.72, -0.5);
  GIRL.userData.arms.forEach(a => a.rotation.set(-1.35, 0, 0)); GPH.visible = true; GPH.position.set(BX, 1.4, -1.6); GPH.rotation.set(-Math.PI / 2, 0, 0); phL.position.set(BX, 1.3, -1.6); phL.intensity = 3;
  say(CLOCK, t, -1, BX + 1.1, 1.0, -2.4, 0.42); say(shinpai, t, 0.2, BX - 0.8, 1.85, -2.4, 0.6);
  BUZZ.forEach((l, i) => { const t0 = d * 0.3 + i * 0.5; if (t > t0) say(l, t, t0, BX - 0.4 + i * 0.4, 1.85 + (i % 2) * 0.25, -1.6, 0.5); });
  look(BX + 1.6, 2.6, 1.4, BX, 0.9, -1.6, 50); return S;
}
function sDay1(t, d) { // 1日目。通知が来ない。何度もスマホを見てしまう
  reset(); lift(240); classroom(t, 0); const k = Math.floor(t / 0.6) % 2; KIDS.forEach((p, i) => { p.userData.head.rotation.x = (k + i) % 2 ? 0.45 : 0.0; });
  say(tsuuchi0, t, 0.2, -0.7, 2.0, -1.6, 0.6); if (t > d * 0.45) say(nandomo, t, d * 0.45, 0.8, 2.0, -1.6, 0.72);
  setHud('中学生からSNSが消えた', '1日目', 1); cCam(0.5); return S;
}
function sPark(t, d) { // 1週間後。放課後、公園でしゃべる声が増える
  reset(); lift(240); S.background.set('#f0d8b0'); S.fog.color.set('#f0d8b0'); hemi.intensity = 1.2;
  PK.forEach((p, i) => { p.visible = true; const a = i * Math.PI / 2 + 0.6; p.position.set(CX + Math.cos(a) * 0.8, 0, -0.8 + Math.sin(a) * 0.6); p.rotation.y = Math.atan2(CX - p.position.x, -0.8 - p.position.z); p.userData.head.rotation.y = Math.sin(t * 2 + i) * 0.3; p.userData.arms[1].rotation.x = -0.4 - Math.abs(Math.sin(t * 3 + i)) * 0.6; });
  if (t > d * 0.4) say(koe, t, d * 0.4, CX, 2.2, -0.8, 1.2);
  setHud('中学生からSNSが消えた', '1週間後', 1);
  look(CX + 0.6, 2.2, 3.6, CX, 1.0, -0.9, 50); return S;
}
function sAru(t, d) { // でも、これはもう、ある国で始まっている
  reset(); lift(240); classroom(t, 1, false); if (t > 0.3) say(aru, t, 0.3, 0, 2.05, -1.6, 1.35); cCam(0.7); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function sAus(t, d) { // オーストラリアは、16歳未満のSNSを禁止した（2025年12月から）
  reset(); lift(240); dataBg(); say(AUS, t, 0.2, DX, 2.85, 0, 1.75); ACC.visible = true; ACC.count = Math.floor(470 * clamp((t - 0.3) / 1.4));
  setHud('オーストラリア', '2025年12月から', 1);
  look(DX, 1.6, 8.6, DX, 1.5, 0, 50); return S;
}
function sAcc(t, d) { // 最初の1か月で、子どものアカウント約470万件が止められた
  reset(); lift(240); dataBg(); ACC.visible = true; ACC.count = 470; XMARK.visible = true; XMARK.count = Math.floor(470 * clamp((t - 0.3) / 1.6)); say(hitotsu, t, 0.2, DX, 2.85, 0, 0.8);
  setHud('最初の約1か月（eSafety）', '16歳未満のアカウント', 1); setTop('止められた 子どものアカウント', '約470万件', fade(t, 0.5, d, 0.25), RED);
  look(DX, 1.6, 8.6, DX, 1.5, 0, 50); return S;
}
function pedCam() { look(DX + 40, 1.6, 8.2, DX + 40, 1.1, 0, 50); }
function sTime(t, d) { // 日本の中学生のネットは、平日1日 約5時間2分（2024年度）／高校生は、約6時間19分
  reset(); lift(330); dataBg(); PA.set(0, 1.9 * 302.3 / 379.4, { color: '#4a7ac8', val: '約5時間2分', t: (t - 0.2) / 0.7 }); const k = t > d * 0.6; PA.set(1, 1.9, { color: '#8a5ae8', val: k ? '約6時間19分' : null, show: k, t: (t - d * 0.6) / 0.6 });
  if (t > d * 0.3) say(netto, t, d * 0.3, DX + 40, 2.75, 0.3, 0.9);
  setHud('平日1日のネットの時間（こども家庭庁）', '2024年度', 1); setTop(k ? '高校生' : '日本の中学生', k ? '約6時間19分' : '約5時間2分', fade(t, 0.5, d, 0.25), BLUE);
  pedCam(); return S;
}
function sCard(t, d) { // 1か月後。中学生が、友だちの誕生日を、手書きのカードで祝う
  reset(); lift(240); classroom(t, 1, false); const a = KIDS[1], b = KIDS[2]; a.userData.arms[1].rotation.set(-1.4, 0, 0); a.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.1); a.userData.arms[1].localToWorld(v); CARD.visible = true; CARD.position.copy(v); CARD.rotation.y = Math.PI * 0.2;
  if (t > d * 0.4) say(omedetou, t, d * 0.4, SEATP[1][0] + 0.4, 2.0, SEATP[1][1], 0.9);
  setHud('中学生からSNSが消えた', '1か月後', 1); cCam(0.3); return S;
}
function sKekka(t, d) { // 結果：SNSが消えた中学生は、スマホの代わりに、友だちの顔を見る時間ができた
  reset(); lift(240); classroom(t, 1, false); if (t > 0.4) say(kao, t, 0.4, 0, 2.15, -1.6, 1.25);
  setTop('結果：SNSが消えた中学生は', '友だちの顔を見る時間', fade(t, 0.3, d, 0.25), GOLD); cCam(0.6); return S;
}
function sOwaranai(t, d) { // 子どものSNSは、つながる道具というより、通知に呼び出され続ける、終わらない休み時間だった
  reset(); lift(170); S.background.set('#1a2238'); hemi.intensity = 0.7; GIRL.visible = true; GIRL.rotation.set(-Math.PI / 2, 0, 0); GIRL.position.set(BX, 0.72, -0.5); GIRL.userData.arms.forEach(a => a.rotation.set(-1.35, 0, 0)); GPH.visible = true; GPH.position.set(BX, 1.4, -1.6); GPH.rotation.set(-Math.PI / 2, 0, 0); phL.position.set(BX, 1.3, -1.6); phL.intensity = 3;
  say(CLOCK, t, -1, BX + 1.1, 1.0, -2.4, 0.42); if (t > d * 0.55) say(owaranai, t, d * 0.55, BX, 1.85, -1.8, 1.2);
  look(BX + 1.6, 2.6, 1.4, BX, 0.9, -1.6, 50); return S;
}
function sAsk(t) { reset(); lift(240); classroom(t, 1, false); cCam(0.4); return S; }

const NARR = {
  '休み時間': 'やすみじかん', '見ていた': 'みていた', '全員': 'ぜんいん', '顔': 'かお', '上げて': 'あげて', '目が合う': 'めがあう', '親': 'おや', '心配': 'しんぱい', '夜中': 'よなか', '通知': 'つうち',
  '鳴りやまない': 'なりやまない', '1日目': 'いちにちめ', '来ない': 'こない', '何度も': 'なんども', '見て': 'みて', '1週間後': 'いっしゅうかんご', '放課後': 'ほうかご', '公園': 'こうえん', '声': 'こえ', '増える': 'ふえる',
  '国': 'くに', '始まって': 'はじまって', '16歳未満': 'じゅうろくさいみまん', '禁止': 'きんし', '最初': 'さいしょ', '1か月': 'いっかげつ', '子ども': 'こども', '約470万件': 'やくよんひゃくななじゅうまんけん',
  '止められた': 'とめられた', '日本': 'にほん', '中学生': 'ちゅうがくせい', '平日1日': 'へいじついちにち', '約5時間2分': 'やくごじかんにふん', '高校生': 'こうこうせい', '約6時間19分': 'やくろくじかんじゅうきゅうふん',
  '1か月後': 'いっかげつご', '友だち': 'ともだち', '誕生日': 'たんじょうび', '手書き': 'てがき', '祝う': 'いわう', '結果：': '結果、', '結果': 'けっか', '消えた': 'きえた', '代わり': 'かわり', '見る': 'みる',
  '時間': 'じかん', '道具': 'どうぐ', '呼び出され': 'よびだされ', '続ける': 'つづける', '終わらない': 'おわらない',
};
const P = planTimes([
  ['休み時間、スマホを見ていた<br>全員が、', (t, d) => sMeaau(t, 2 * d)],
  ['顔を上げて目が合う。', (t, d) => sMeaau(t + d, 2 * d)],
  ['親たちの心配から。<br>夜中まで、通知が鳴りやまない。', sNight],
  ['1日目。通知が来ない。<br>何度もスマホを見てしまう。', sDay1],
  ['1週間後。放課後、<br>公園でしゃべる声が増える。', sPark],
  ['でも、これはもう、<br>ある国で始まっている。', sAru],
  ['オーストラリアは、<br>16歳未満のSNSを禁止した。', sAus],
  ['最初の1か月で、', (t, d) => sAcc(t, 2 * d)],
  ['子どものアカウント<br>約470万件が止められた。', (t, d) => sAcc(t + d, 2 * d)],
  ['日本の中学生のネットは、<br>平日1日 約5時間2分。', (t, d) => sTime(t, d + 2.4)],
  ['高校生は、約6時間19分。', (t, d) => sTime(t + 2.4, d + 2.4)],
  ['1か月後。中学生が、<br>友だちの誕生日を、', (t, d) => sCard(t, 2 * d)],
  ['手書きのカードで祝う。', (t, d) => sCard(t + d, 2 * d)],
  ['結果：SNSが消えた中学生は、<br>スマホの代わりに、', (t, d) => sKekka(t, 2 * d)],
  ['友だちの顔を見る時間が<br>できた。', (t, d) => sKekka(t + d, 2 * d)],
  ['子どものSNSは、<br>つながる道具というより、', (t, d) => sOwaranai(t, 2 * d)],
  ['通知に呼び出され続ける、<br>終わらない休み時間だった。', (t, d) => sOwaranai(t + d, 2 * d)],
  ['中学生にSNS、アリ？ ナシ？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0810',
    v2: true,
    tt: 'main',
    hookLine: '教室の中学生たちのスマホの画面から、SNSのアイコンが一斉にポンポン消える。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: 'テクノロジー・ネット',
    title: 'もしも日本中の中学生から、SNSが消えたら？',
    titleHtml: 'もしも日本中の<br>中学生から、<br>SNSが消えたら？',
    mood: 'mystery', seed: 810, hits: [TP, P.at(7, 0.1), P.at(8, 0.1)], risers: [P.at(5)], impacts: [P.at(7, 0.5), P.at(8, 0.3), P.at(12, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(2, 0.3), 'alarm'], [P.at(5, 0.3), 'meter', 0.3], [P.at(15, 0.4), 'alarm']],
    narr: NARR,
    ask: '中学生にSNS、アリ？ ナシ？',
    caption: 'もしも日本中の中学生から、SNSが消えたら？\n\n教室の中学生たちのスマホの画面から、SNSのアイコンが一斉にポンポン消える。\n親たちの心配。夜中まで、通知が鳴りやまない。\n1日目。通知が来ない。何度もスマホを見てしまう。\n1週間後。放課後、公園でしゃべる声が増える。\n\nでも、これはもう、ある国で始まっている。\nオーストラリアは、16歳未満のSNSを禁止した（2025年12月から）。最初の1か月で、子どものアカウント約470万件が止められた。\n日本の中学生のネットは、平日1日 約5時間2分（2024年度・SNS以外もふくむ）。高校生は約6時間19分。\n\n結果：SNSが消えた中学生は、スマホの代わりに、友だちの顔を見る時間ができた。\n子どものSNSは、つながる道具というより、通知に呼び出され続ける、終わらない休み時間だった。\n\n中学生の子がいる友だちに送って。\n\n中学生にSNS、アリ？ ナシ？ コメントで教えて。\n\n出典：オーストラリア eSafety Commissioner（2026年1月の発表）、こども家庭庁 令和6年度 青少年のインターネット利用環境実態調査\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', 'SNS', '中学生', 'スマホ'],
    endStats: [['オーストラリアで止められた 子どものアカウント', '約470万件', '最初の約1か月'], ['日本の中学生のネット（平日1日）', '約5時間2分', '2024年度・SNS以外もふくむ'], ['高校生', '約6時間19分', 'こども家庭庁']],
    sources: '出典：オーストラリア eSafety Commissioner<br>こども家庭庁 青少年のインターネット利用環境実態調査（令和6年度）<br>※人物は架空です',
  },
});
