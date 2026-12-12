import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear } from '../scenes/office.js';
import { planTimes, makeStairs } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { makeRider, rideT } from '../scenes/bike.js';
import { makeDataStage, makeStudyCrowd, makePeds } from '../scenes/datakit.js';

// もしも1か月、毎日自転車で通勤したら？（台本 S216・A 体が気持ちよく変わる1か月・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。満員電車のドアの前に立つ会社員の手に、自転車のカギがポンと落ちてくる。
// 数字（一次資料で確認・2026/12/12）：Celis-Morales CA ほか BMJ 2017;357:j1456（UK Biobank 263,450人・中央値5.0年追跡。
//  自転車通勤は電車・車など（体を動かさない通勤）と比べて全死因死亡 HR 0.59（41%低い）、心血管病・がんも低い。歩き通勤は全死因・がんで有意な差なし）。
//  観察研究と画面に出す。台の高さは 電車・車＝1 とした比（0.59）。歩きは数字を出さない。ヘルメットをかぶった絵（努力義務）、危ない走り方の絵はなし

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, hemi, sun } = makeSet({ bg: '#2a3040', ground: '#5a5a62' });

// ---------- A：駅のホームと満員電車（原点） ----------
const PLAT = box(16, 1.0, 4, mat('#9a9aa2')); PLAT.position.set(0, 0.5, 0); S.add(PLAT);
const EDGE = box(16, 0.02, 0.3, mat('#e8c840')); EDGE.position.set(0, 1.01, -1.8); S.add(EDGE);
const TRAIN = new THREE.Group(); S.add(TRAIN); TRAIN.position.set(0, 0, -3.4);
{ const body = box(14, 2.8, 2.6, mat('#d9dde2')); body.position.set(0, 2.2, 0); TRAIN.add(body); const band = box(14.02, 0.22, 2.62, mat('#1fb3a1')); band.position.set(0, 2.0, 0); TRAIN.add(band);
  for (const x of [-4.5, 4.5]) { const w = box(1.6, 0.8, 0.05, new THREE.MeshBasicMaterial({ color: '#2a3448' })); w.position.set(x, 2.6, 1.31); TRAIN.add(w); } }
const GAP = box(1.5, 2.0, 0.05, new THREE.MeshBasicMaterial({ color: '#f0ead8' })); GAP.position.set(0, 2.0, 1.31); TRAIN.add(GAP);
const DOORS = [-1, 1].map(s => { const d = box(0.75, 2.0, 0.08, mat('#c8ccd2')); d.position.set(s * 0.375, 2.0, 1.36); TRAIN.add(d); const win = box(0.4, 0.6, 0.02, new THREE.MeshBasicMaterial({ color: '#3a4458' })); win.position.set(0, 0.35, 0.05); d.add(win); return d; });
let DOORK = 0;
function setDoors(k) { DOORK = k; DOORS.forEach((d, i) => d.position.x = (i ? 1 : -1) * (0.375 + 0.75 * clamp(k))); }
const INSIDE = []; for (let i = 0; i < 3; i++) { const p = i % 3 === 1 ? makeSuit({ woman: true, jacket: ['#4a5a6a', '#5a4a6a'][i % 2], hair: '#3a2620' }) : makeSuit({ jacket: ['#2e3442', '#3a4256', '#56504a'][i % 3], tie: '#8a3a3a' }); p.position.set(-0.5 + (i % 3) * 0.5, 1.0, -1.95 - Math.floor(i / 3) * 0.06); p.scale.setScalar(0.92); p.rotation.y = (i % 3 - 1) * 0.3; p.visible = i < 4 || i === 5; S.add(p); INSIDE.push(p); }
const ME = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); S.add(ME);
const KEY = new THREE.Group(); { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 16), mat('#ffd84a')); KEY.add(ring); const k = box(0.03, 0.16, 0.012, mat('#ffd84a')); k.position.y = -0.13; KEY.add(k); const tag = box(0.12, 0.08, 0.02, mat('#3fb36a')); tag.position.set(0.1, -0.02, 0); KEY.add(tag); } S.add(KEY);
const kagi = label('自転車のカギ', { w: 768, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.95 }); S.add(kagi);
const pon = label('ポン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.4 }); S.add(pon);
const spark = makeSparkles(70, 0.04, 0xffe08a); S.add(spark.points); spark.init([[0.35, 2.0, 0.4]], 0.25, 0.4);
const STAIRS = makeStairs({ n: 12, w: 2.2 }); STAIRS.position.set(6.5, 1.0, 1.6); STAIRS.rotation.y = -Math.PI / 2; S.add(STAIRS);
const sakasa = label('階段を 逆に', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(sakasa);
const kezura = label('削られていたのは 体', { w: 1100, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.35 }); S.add(kezura);

// ---------- B：朝の川沿い（x=120） ----------
const BX = 120;
flat(60, 6, '#5a8ac8', BX, -7, -0.8); // 川
flat(60, 3, '#7aa858', BX, -3.2, -0.8); // 土手
flat(60, 2.4, '#8a8a90', BX, -0.6, -0.8); // 道
flat(60, 6, '#7aa858', BX, 3.2, -0.8);
const TREES = []; for (let i = 0; i < 8; i++) { const g = new THREE.Group(); const tr = box(0.18, 1.2, 0.18, mat('#6a4a34')); tr.position.y = 0.6; g.add(tr); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 0), mat(i % 2 ? '#8a6a3a' : '#a8743a', { flatShading: true })); c.position.y = 1.6; g.add(c); g.position.set(BX - 21 + i * 6, 0, -2.4); S.add(g); TREES.push(g); }
const BRIDGE = box(1.2, 0.4, 7, mat('#a8a8b0')); BRIDGE.position.set(BX + 9, 1.4, -6.5); S.add(BRIDGE);
const SUNDISC = new THREE.Mesh(new THREE.CircleGeometry(2.2, 28), new THREE.MeshBasicMaterial({ color: '#ffb060', fog: false })); SUNDISC.position.set(BX - 8, 6, -40); S.add(SUNDISC);
const RIDER = makeRider({ shirt: '#3a4a66', helmet: true, basket: true, color: '#3a8a6a' }); S.add(RIDER);
const OTHERS = [makeRider({ woman: true, shirt: '#c87a5a', hair: '#3a2620', color: '#c8c0b0' }), makeRider({ shirt: '#5a7a4a', color: '#8a3a3a' })]; OTHERS.forEach(r => S.add(r));
const kimochi = label('冬の風が 気持ちいい', { w: 1000, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.3 }); S.add(kimochi);
const yasumi = label('休みの日も こぎたい', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.3 }); S.add(yasumi);
const yuuhi = label('カゴに 夕日', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,190,110,.97)', sx: 0.8 }); S.add(yuuhi);
const doko = label('体は どこまで変わる？', { w: 1100, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.35 }); S.add(doko);

// ---------- C：駅の階段（x=60） ----------
const CX = 60;
flat(20, 12, '#9a9aa2', CX, 0);
const ST2 = makeStairs({ n: 14, w: 2.6 }); ST2.position.set(CX, 0, 0); S.add(ST2);
const WALL2 = box(12, 6, 0.2, mat('#d8d8dc')); WALL2.position.set(CX, 3, -5); S.add(WALL2);
const ME2 = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); S.add(ME2);
const TIRED = [makeSuit({ old: true, jacket: '#4a4a5a' }), makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' })]; TIRED.forEach(p => S.add(p));
const hah = label('ハァ…ハァ…', { w: 640, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.75 }); S.add(hah);
const kirenai = label('息が 切れない', { w: 768, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.95 }); S.add(kirenai);

// ---------- D：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const CROWD = makeStudyCrowd(S, { x: DX, z: -3, n: 70, cols: 14, dx: 0.55, dz: 0.6, seed: 216 });
const PA = makePeds(S, { x: DX + 40, names: ['電車・車', '自転車'], gap: 2.2, w: 1.3, d: 0.8, nameSize: 0.85, valSize: 0.9 });
makeDataStage(S, { x: DX + 40 });
const yon = label('41% 低い', { w: 640, size: 120, color: '#2a1a00', bg: 'rgba(155,232,106,.98)', sx: 0.95 }); S.add(yon);
const shinzou = label('心臓・血管の病気 ↓', { w: 1000, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.3 }); S.add(shinzou);
const gan = label('がん ↓', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.7 }); S.add(gan);
const aruki = label('歩き：はっきりした差は 出ず', { w: 1200, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.5 }); S.add(aruki);
const WALKER = makeMan({ shirt: '#8a7a5a', hair: '#1d1a19' }); S.add(WALKER);
const RIDERD = makeRider({ shirt: '#3a4a66', color: '#3a8a6a' }); S.add(RIDERD);

const LABELS = [kagi, pon, sakasa, kezura, kimochi, yasumi, yuuhi, doko, hah, kirenai, yon, shinzou, gan, aruki];
const PEOPLE = [ME, ME2, ...TIRED, WALKER];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  [RIDER, ...OTHERS, RIDERD].forEach(r => { r.visible = false; r.rotation.set(0, 0, 0); });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; KEY.visible = false; setDoors(0.0); INSIDE.forEach(p => p.visible = DOORK > 0.3); 
  CROWD.set(0); PA.hide(); S.background.set('#2a3040'); S.fog.color.set('#2a3040'); hemi.intensity = 1.2; sun.intensity = 0.85; SUNDISC.visible = false;
}
function crowd() { INSIDE.forEach(p => p.visible = DOORK > 0.3); }
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function morningPlat() { S.background.set('#b8d0e8'); S.fog.color.set('#b8d0e8'); hemi.intensity = 1.3; }
function meAtDoor(t, handUp = 1) { ME.visible = true; ME.position.set(0, 1.0, -1.0); ME.rotation.y = Math.PI; ME.userData.arms[1].rotation.set(-1.3 * handUp, 0, 0); }
function shot0(t) { // 0秒＝サムネ：満員電車のドアの前に立つ会社員の手に、自転車のカギがポンと落ちてくる
  reset(); lift(0); morningPlat(); setDoors(1); crowd(); meAtDoor(t, 1); ME.position.set(0.9, 1.0, -0.9); ME.rotation.y = -Math.PI * 0.35; ME.userData.head.rotation.y = 0.3;
  ME.updateMatrixWorld(true); const hv = new THREE.Vector3(0, -0.66, 0.08); ME.userData.arms[1].localToWorld(hv);
  KEY.visible = true; const k = easeOut(clamp((t - TP) / 0.3)); KEY.position.set(hv.x, lerp(hv.y + 1.2, hv.y, t < TP ? 0 : k) + (t < TP ? 0 : 0), hv.z); if (t < TP) KEY.position.y = hv.y + 1.2; KEY.rotation.z = (1 - k) * 2;
  if (t > TP) { say(pon, t, TP + 0.2, hv.x + 0.35, hv.y + 0.4, hv.z + 0.2, 0.36); say(kagi, t, TP + 0.3, 0.0, 2.95, -0.6, 0.95); if (t < TP + 0.6) spark.set(clamp((t - TP) / 0.6)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  const u = ease(clamp(t / 3)); look(lerp(1.7, 1.5, u), 2.9, lerp(4.8, 4.4, u), 0.4, 2.55, -1.6, 50);
  return S;
}
function sClose(t, d) { // 目の前でドアが閉まる。会社員は、ホームの階段を逆に駆け上がる
  reset(); lift(160); morningPlat(); const k = ease(clamp((t - 0.1) / 0.8)); setDoors(1 - k); crowd();
  const run = clamp((t - d * 0.4) / (d * 0.6)); ME.visible = true; ME.position.set(lerp(0, 4.0, ease(run)), 1.0, lerp(-1.0, 0.6, ease(run))); ME.rotation.y = run > 0 ? Math.PI / 2 : Math.PI;
  if (run > 0) { const ph = t * 12; ME.userData.legs[0].rotation.x = Math.sin(ph) * 0.7; ME.userData.legs[1].rotation.x = -Math.sin(ph) * 0.7; ME.userData.arms[0].rotation.x = -Math.sin(ph) * 0.6; ME.userData.arms[1].rotation.x = Math.sin(ph) * 0.6; }
  KEY.visible = false;
  if (t > d * 0.5) say(sakasa, t, d * 0.5, 4.0, 3.0, 0.4, 0.9);
  const u = ease(clamp(t / d)); look(lerp(1.4, 2.6, u), 2.6, lerp(4.0, 5.2, u), lerp(0.2, 2.6, u), 1.8, -0.8, 50);
  return S;
}
function riverMorning() { S.background.set('#c8dcf0'); S.fog.color.set('#c8dcf0'); hemi.intensity = 1.35; sun.intensity = 0.9; }
function sDay1(t, d) { // 1日目。ヘルメットをかぶって、朝の川沿いを走る。冬の風が気持ちいい
  reset(); lift(260); riverMorning(); RIDER.visible = true; RIDER.position.set(BX - 3 + t * 1.2, 0, -0.6); rideT(RIDER, t, 9);
  if (t > d * 0.45) say(kimochi, t, d * 0.45, RIDER.position.x, 2.3, -0.6, 1.2);
  setHud('自転車通勤', '1日目', 1);
  look(RIDER.position.x + 2.2, 1.7, 4.6, RIDER.position.x - 0.1, 0.9, -0.8, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。駅の階段で、息が切れなくなる
  reset(); lift(160); S.background.set('#d8d8dc'); S.fog.color.set('#d8d8dc'); hemi.intensity = 1.3;
  const st = ST2.userData; const s = clamp(t / d) * 10; ME2.visible = true; const [y, z] = st.at(s + 1); ME2.position.set(CX + 0.4, y, z); ME2.rotation.y = Math.PI;
  const ph = t * 8; ME2.userData.legs[0].rotation.x = Math.sin(ph) * 0.6; ME2.userData.legs[1].rotation.x = -Math.sin(ph) * 0.6;
  TIRED.forEach((p, i) => { const [yy, zz] = st.at(s * 0.6 + 2 + i * 1.5); p.visible = true; p.position.set(CX - 0.6 + i * 1.2 - 0.6, yy, zz + 0.3); p.rotation.y = Math.PI; p.rotation.x = -0.2; });
  say(hah, t, 0.2, TIRED[0].position.x + 0.5, TIRED[0].position.y + 2.2, TIRED[0].position.z, 0.7);
  if (t > d * 0.45) say(kirenai, t, d * 0.45, ME2.position.x + 0.3, ME2.position.y + 2.5, ME2.position.z, 0.9);
  setHud('自転車通勤', '1週間後', 1);
  look(CX + 3.6, ME2.position.y + 2.6, ME2.position.z + 5.6, CX, ME2.position.y + 0.7, ME2.position.z - 0.8, 52);
  return S;
}
function sWeek2(t, d) { // 2週間後。休みの日まで、ペダルをこぎたくなる
  reset(); lift(260); riverMorning(); RIDER.visible = true; RIDER.position.set(BX + 2 + t * 1.0, 0, -0.6); rideT(RIDER, t, 8);
  RIDER.userData.p.userData.arms[0].rotation.set(0, 0, 0); // 片手はハンドル、私服の休日
  OTHERS.forEach((r, i) => { r.visible = true; r.position.set(BX + 0.2 + t * 1.0 - i * 1.6, 0, -0.1 - i * 0.2); rideT(r, t + i, 8); });
  if (t > d * 0.35) say(yasumi, t, d * 0.35, RIDER.position.x - 0.6, 2.5, -0.6, 1.25);
  setHud('自転車通勤', '2週間後', 1);
  look(RIDER.position.x + 2.6, 1.8, 4.2, RIDER.position.x - 0.8, 1.0, -0.6, 50);
  return S;
}
function sDoko(t, d) { // でも、通勤を変えるだけで、体はどこまで変わるのか
  reset(); lift(260); riverMorning(); RIDER.visible = true; RIDER.position.set(BX + 6, 0, -0.6); rideT(RIDER, 0, 0); RIDER.userData.p.userData.head.rotation.y = 0.6;
  if (t > 0.3) say(doko, t, 0.3, BX + 6, 2.3, -0.6, 1.25);
  look(BX + 8.0, 1.7, 4.2, BX + 6, 0.9, -0.6, 50);
  return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function sStudy(t, d) { // イギリスの大人、約26万人を追いかけた研究がある（2017年）
  reset(); lift(160); dataBg(); CROWD.set(clamp((t - 0.1) / 1.6), t);
  setTop('イギリスの大人を約5年追跡（UK Biobank）', '約' + Math.round(26 * easeOut(clamp((t - 0.3) / 1.4))) + '万人', fade(t, 0.3, d, 0.25), BLUE);
  setHud('観察研究', '2017年', 1);
  const u = ease(clamp(t / d)); look(DX + lerp(0.6, 0, u), lerp(5.2, 4.6, u), lerp(7.5, 6.6, u), DX, 0.6, -5.5, 50);
  return S;
}
function pedCam() { look(DX + 40, 1.7, 7.4, DX + 40, 1.15, 0, 50); }
function peds(t, grow = 1) { PA.set(0, 2.0, { color: '#8a92a2', val: '1', t: grow ? (t - 0.2) / 0.6 : 1 }); PA.set(1, 2.0 * 0.59, { color: '#4ab06a', val: '0.59', t: grow ? (t - 0.5) / 0.6 : 1 }); }
function sYon(t, d) { // 自転車で通勤していた人は、電車や車の人より、亡くなるリスクが41%低かった
  reset(); lift(330); dataBg(); peds(t, 1);
  if (t > d * 0.55) say(yon, t, d * 0.55, DX + 40 + 1.1, 2.15, 0.3, 0.9);
  setHud('亡くなるリスク（電車・車＝1）', '自転車通勤', 1); if (t > d * 0.55) setTop('自転車で通勤していた人', '41%低い', fade(t, d * 0.55, d, 0.25), GREEN);
  pedCam(); return S;
}
function sAlso(t, d) { // 心臓や血管の病気、がんのリスクも低かった
  reset(); lift(330); dataBg(); PA.set(0, 2.0, { color: '#8a92a2' }); PA.set(1, 1.18, { color: '#4ab06a' });
  say(shinzou, t, 0.2, DX + 40 + 0.9, 2.15, 0.3, 1.2); if (t > d * 0.45) say(gan, t, d * 0.45, DX + 40 + 1.1, 1.7, 0.3, 0.7);
  setHud('自転車通勤', '観察研究', 1);
  pedCam(); return S;
}
function sWalk(t, d) { // 歩いて通勤する人では、はっきりした差は出なかった
  reset(); lift(160); dataBg(); WALKER.visible = true; WALKER.position.set(DX + 40 - 1.2 + t * 0.4, 0, 1.4); WALKER.rotation.y = Math.PI / 2; const ph = t * 6; WALKER.userData.legs[0].rotation.x = Math.sin(ph) * 0.5; WALKER.userData.legs[1].rotation.x = -Math.sin(ph) * 0.5;
  if (t > d * 0.35) say(aruki, t, d * 0.35, DX + 40, 2.6, 1.4, 1.45);
  setHud('歩いて通勤', '観察研究', 1);
  look(DX + 40, 1.6, 5.6, DX + 40, 1.2, 1.2, 50); return S;
}
function sMonth(t, d) { // 1か月後。帰り道、自転車のカゴに夕日が映る
  reset(); lift(260); S.background.set('#e89a6a'); S.fog.color.set('#e89a6a'); hemi.intensity = 1.05; sun.intensity = 0.5; SUNDISC.visible = true;
  RIDER.visible = true; RIDER.position.set(BX - 4 + t * 0.9, 0, -0.6); rideT(RIDER, t, 7); RIDER.userData.bike.userData.basket.material = RIDER.userData.bike.userData.basket.userData.m || (RIDER.userData.bike.userData.basket.userData.m = mat('#ffc890'));
  if (t > d * 0.45) say(yuuhi, t, d * 0.45, RIDER.position.x + 0.6, 1.9, -0.6, 0.8);
  setHud('自転車通勤', '1か月後', 1);
  look(RIDER.position.x + 2.4, 1.7, 4.4, RIDER.position.x + 0.2, 0.9, -0.8, 50);
  return S;
}
function sKekka(t, d) { // 結果：自転車で通う人は、亡くなるリスクが41%低かった
  reset(); lift(330); dataBg(); peds(t, 0); say(yon, t, -1, DX + 40 + 1.1, 2.15, 0.3, 0.9);
  setTop('結果：自転車で通う人の 亡くなるリスク', '41%低い', fade(t, 0.3, d, 0.25), GOLD); setHud('観察研究', 'BMJ 2017', 1);
  pedCam(); return S;
}
function sKezura(t, d) { // 満員電車で削られていたのは、時間だけじゃなく、体のほうだった
  reset(); lift(160); morningPlat(); setDoors(1); crowd(); S.background.set('#9ab0c8'); ME.visible = true; ME.position.set(0.9, 1.0, -0.9); ME.rotation.y = -Math.PI * 0.35;
  if (t > d * 0.5) say(kezura, t, d * 0.5, 0.3, 3.1, -1.4, 1.3);
  const u = ease(clamp(t / d)); look(lerp(1.7, 1.2, u), 2.4, lerp(4.4, 3.6, u), 0.3, 1.9, -1.8, 50);
  return S;
}
function sAsk(t) { return shot0(1.6 + t * 0.2); }

const NARR = {
  '目の前': 'めのまえ', '閉まる': 'しまる', '会社員': 'かいしゃいん', '階段': 'かいだん', '逆に': 'ぎゃくに', '駆け上がる': 'かけあがる', '1日目': 'いちにちめ',
  '朝': 'あさ', '川沿い': 'かわぞい', '走る': 'はしる', '冬': 'ふゆ', '風': 'かぜ', '気持ちいい': 'きもちいい', '1週間後': 'いっしゅうかんご', '駅': 'えき', '息': 'いき', '切れなくなる': 'きれなくなる',
  '2週間後': 'にしゅうかんご', '休み': 'やすみ', '日': 'ひ', '通勤': 'つうきん', '変える': 'かえる', '体': 'からだ', '変わる': 'かわる', '大人': 'おとな', '約26万人': 'やくにじゅうろくまんにん',
  '追いかけた': 'おいかけた', '研究': 'けんきゅう', '自転車': 'じてんしゃ', '電車': 'でんしゃ', '車': 'くるま', '人': 'ひと', '亡くなる': 'なくなる', '41%': 'よんじゅういちパーセント', '低かった': 'ひくかった',
  '心臓': 'しんぞう', '血管': 'けっかん', '病気': 'びょうき', '歩いて': 'あるいて', '差': 'さ', '出なかった': 'でなかった', '1か月後': 'いっかげつご', '帰り道': 'かえりみち', '夕日': 'ゆうひ', '映る': 'うつる',
  '結果：': '結果、', '結果': 'けっか', '通う': 'かよう', '満員': 'まんいん', '削られて': 'けずられて', '時間': 'じかん', '何で': 'なにで', '行ってる': 'いってる',
};
const P = planTimes([
  ['目の前でドアが閉まる。', (t, d) => sClose(t, d + 2.6)],
  ['会社員は、ホームの階段を<br>逆に駆け上がる。', (t, d) => sClose(t + 2.6, d + 2.6)],
  ['1日目。ヘルメットをかぶって、<br>朝の川沿いを走る。', (t, d) => sDay1(t, 2 * d)],
  ['冬の風が気持ちいい。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。駅の階段で、<br>息が切れなくなる。', sWeek1],
  ['2週間後。休みの日まで、<br>ペダルをこぎたくなる。', sWeek2],
  ['でも、通勤を変えるだけで、<br>体はどこまで変わるのか。', sDoko],
  ['イギリスの大人、約26万人を<br>追いかけた研究がある。', sStudy],
  ['自転車で通勤していた人は、<br>電車や車の人より、', (t, d) => sYon(t, 2 * d)],
  ['亡くなるリスクが<br>41%低かった。', (t, d) => sYon(t + d, 2 * d)],
  ['心臓や血管の病気、<br>がんのリスクも低かった。', sAlso],
  ['歩いて通勤する人では、<br>はっきりした差は出なかった。', sWalk],
  ['1か月後。帰り道、', (t, d) => sMonth(t, 2 * d)],
  ['自転車のカゴに夕日が映る。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：自転車で通う人は、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクが<br>41%低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['満員電車で削られていたのは、<br>時間だけじゃなく、', (t, d) => sKezura(t, 2 * d)],
  ['体のほうだった。', (t, d) => sKezura(t + d, 2 * d)],
  ['通勤、何で行ってる？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0805',
    v2: true,
    tt: 'main',
    hookLine: '満員電車のドアの前に立つ会社員の手に、自転車のカギがポンと落ちてくる。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎日自転車で通勤したら？',
    titleHtml: 'もしも1か月、<br>毎日自転車で<br>通勤したら？',
    mood: 'hopeful', seed: 805, hits: [TP, P.at(9, 0.1)], risers: [P.at(6)], impacts: [P.at(9, 0.3), P.at(15, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(0, 0.3), 'whoosh'], [P.at(2, 0.2), 'whoosh'], [P.at(10, 0.4), 'meter', 0.3]],
    narr: NARR,
    ask: '通勤、何で行ってる？',
    caption: 'もしも1か月、毎日自転車で通勤したら？\n\n満員電車のドアの前で、手に自転車のカギがポンと落ちてくる。\n1日目。ヘルメットをかぶって、朝の川沿いを走る。冬の風が気持ちいい。\n1週間後。駅の階段で、息が切れなくなる。\n2週間後。休みの日まで、ペダルをこぎたくなる。\n\nイギリスの大人 約26万人を追いかけた研究（2017年）。\n自転車で通勤していた人は、電車や車の人より、亡くなるリスクが41%低かった。\n心臓や血管の病気、がんのリスクも低かった。歩いて通勤する人では、はっきりした差は出なかった。\n\n結果：自転車で通う人は、亡くなるリスクが41%低かった。\n満員電車で削られていたのは、時間だけじゃなく、体のほうだった。\n\n満員電車がつらい同僚に送って。一緒に始めよう。\n\n通勤、何で行ってる？ コメントで教えて。\n\n※観察研究です。自転車はヘルメットをかぶって、交通ルールを守って。\n出典：Celis-Morales CA ほか BMJ 2017;357:j1456（UK Biobank 263,450人）\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '自転車通勤', '健康', '人体の限界'],
    endStats: [['追いかけた人数（UK Biobank）', '約26万人', 'イギリス・約5年'], ['自転車通勤の 亡くなるリスク', '41%低い', '電車・車と比べて'], ['心臓・血管の病気、がん', 'も低い', '歩き通勤は はっきりした差なし']],
    sources: '出典：Celis-Morales CA ほか BMJ 2017<br>（UK Biobank・観察研究）<br>※人物は架空です',
  },
});
