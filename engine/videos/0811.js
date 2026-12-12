import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit, makeChair } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeCounter, makeSteam } from '../scenes/home.js';
import { makeDataStage, makeStudyCrowd, makePeds } from '../scenes/datakit.js';

// もしも1か月、毎日緑茶を5杯飲んだら？（台本 S218・A 体が気持ちよく変わる1か月・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。会社員の机の甘いジュースのペットボトルが、湯気の立つ湯のみにポンと変わる。
// 数字（一次資料で確認・2026/12/12）：Saito E ほか Ann Epidemiol 2015;25(7):512-518（JPHC研究 40〜69歳 90,914人・18.7年追跡。
//  緑茶1日1杯未満と比べ5杯以上で全死因死亡 HR 男0.87・女0.83。心疾患（男女）・脳血管疾患（男）の死亡と逆の関連）。観察研究と画面に出す。
//  カフェインに弱い人・妊娠中の人は飲みすぎ注意 を画面に出す。お茶のブランドは出さない（無地の湯のみ・水筒）。台の高さは 1杯未満＝1 とした比

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#c8d8e8', ground: '#7d8798' });
function makeCup() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.13, 14), mat('#e8e0cc')); c.position.y = 0.065; g.add(c); const t = new THREE.Mesh(new THREE.CircleGeometry(0.068, 14), mat('#8ab04a')); t.rotation.x = -Math.PI / 2; t.position.y = 0.125; g.add(t); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.077, 0.077, 0.03, 14), mat('#3a6a4a')); band.position.y = 0.09; g.add(band); return g; }
// ---------- A：オフィスの机（原点） ----------
room({ x: 0, w: 9, d: 7, h: 3.2, wall: '#e6e9ee', floor: '#7d8798' });
const DESK = box(1.6, 0.06, 0.8, mat('#e8e4dc')); DESK.position.set(0, 0.74, -1.2); S.add(DESK);
const DLEG = box(1.5, 0.74, 0.05, mat('#9aa0aa')); DLEG.position.set(0, 0.37, -1.55); S.add(DLEG);
const LAP = box(0.5, 0.32, 0.02, mat('#30343e')); LAP.position.set(-0.35, 0.95, -1.38); LAP.rotation.x = -0.2; S.add(LAP);
const CH = makeChair(); CH.position.set(0, 0, -2.0); S.add(CH);
const ME = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); S.add(ME);
const BOTTLE = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 12), new THREE.MeshLambertMaterial({ color: '#ff8a3a', transparent: true, opacity: 0.85 })); b.position.y = 0.12; BOTTLE.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 8), mat('#fff')); c.position.y = 0.26; BOTTLE.add(c); const l = box(0.125, 0.07, 0.125, mat('#e84a3a')); l.position.y = 0.12; BOTTLE.add(l); } S.add(BOTTLE);
const CUP = makeCup(); S.add(CUP); const STEAM = makeSteam(8, { w: 0.3, d: 0.3, h: 1.2 }); STEAM.scale.setScalar(0.35); S.add(STEAM);
const FIVE = [0, 1, 2, 3, 4].map(() => { const c = makeCup(); S.add(c); return c; });
const TIMES = ['朝', '昼', '3時', '夕方', '夜'].map(s => { const l = label(s, { w: 256, size: 100, color: '#fff', bg: 'rgba(60,110,80,.97)', sx: 0.28 }); S.add(l); return l; });
const pon = label('ポン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.4 }); S.add(pon);
const spark = makeSparkles(70, 0.035, 0xd8ffd0); S.add(spark.points); spark.init([[0.35, 0.9, -1.1]], 0.2, 0.4);
const fu = label('肩が ふっと下がる', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.05 }); S.add(fu);
const honto = label('お茶で 本当に変わる？', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(honto);
// ---------- B：自販機（x=60） ----------
const BX = 60;
flat(20, 12, '#9a9aa2', BX, 0); const BW = box(12, 4, 0.2, mat('#d8d8dc')); BW.position.set(BX, 2, -2.4); S.add(BW);
const VEND = new THREE.Group(); { const b = box(1.2, 1.9, 0.8, mat('#e8e8ee')); b.position.y = 0.95; VEND.add(b); const f = box(1.0, 1.0, 0.02, new THREE.MeshBasicMaterial({ color: '#f4f8ff' })); f.position.set(0, 1.35, 0.41); VEND.add(f); for (let i = 0; i < 12; i++) { const c = box(0.1, 0.22, 0.02, mat(['#e84a3a', '#3a8ae8', '#f2c83a', '#2ac87a'][i % 4])); c.position.set(-0.38 + (i % 6) * 0.15, 1.6 - Math.floor(i / 6) * 0.42, 0.43); VEND.add(c); } } VEND.position.set(BX - 0.8, 0, -1.8); S.add(VEND);
const WALKER = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); S.add(WALKER);
const sudoori = label('素通り', { w: 512, size: 120, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.6 }); S.add(sudoori);
// ---------- C：給湯室（x=120） ----------
const CX = 120;
room({ x: CX, w: 7, d: 5, h: 3.0, wall: '#eef0e8', floor: '#9a9aa2' });
const CNT = makeCounter({ w: 3.6 }); CNT.position.set(CX, 0, -2.0); S.add(CNT);
const KYUSU = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mat('#3a5a3a')); b.scale.y = 0.8; b.position.y = 0.13; KYUSU.add(b); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.18, 8), mat('#3a5a3a')); sp.rotation.z = -1.0; sp.position.set(0.18, 0.15, 0); KYUSU.add(sp); const h = box(0.04, 0.04, 0.22, mat('#6a4a34')); h.position.set(-0.2, 0.17, 0); h.rotation.y = 0.3; KYUSU.add(h); const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 10), mat('#3a5a3a')); lid.position.y = 0.26; KYUSU.add(lid); } KYUSU.position.set(CX + 0.3, 0.95, -1.95); S.add(KYUSU);
const KSTEAM = makeSteam(8, { w: 0.4, d: 0.4, h: 1.4 }); KSTEAM.scale.setScalar(0.35); S.add(KSTEAM);
const MATES = [makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), makeSuit({ old: true, jacket: '#3a3f4e', tie: '#8a3a3a' }), makeSuit({ jacket: '#56504a', tie: '#5a8a4a' })]; MATES.forEach(p => S.add(p));
const MCUPS = MATES.map(() => { const c = makeCup(); S.add(c); return c; });
const tamari = label('お茶好きの たまり場', { w: 1000, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.2 }); S.add(tamari);
const kyuusu = label('急須の中に あった', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(kyuusu);
// ---------- D：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const CROWD = makeStudyCrowd(S, { x: DX, z: -3, n: 70, cols: 14, dx: 0.55, dz: 0.6, seed: 218 });
makeDataStage(S, { x: DX + 40 });
const PA = makePeds(S, { x: DX + 40, names: ['1杯未満', '5杯以上・男', '5杯以上・女'], gap: 1.6, w: 1.0, d: 0.8, nameSize: 0.7, valSize: 0.7 });
const L13 = label('13% 低い', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(155,232,106,.98)', sx: 0.65 }); S.add(L13);
const L17 = label('17% 低い', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(155,232,106,.98)', sx: 0.65 }); S.add(L17);
const shinzou = label('心臓・脳の血管の病気も ↓', { w: 1100, size: 92, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.4 }); S.add(shinzou);
// ---------- E：カバンと水筒（x=180） ----------
const EX = 180;
makeDataStage(S, { x: EX, floor: '#3a3448', back: '#2e2a3a' });
const BAG = new THREE.Group(); { const b = box(1.6, 1.1, 0.5, mat('#3a2e28')); b.position.y = 0.55; BAG.add(b); const h = box(0.8, 0.08, 0.08, mat('#2a201a')); h.position.y = 1.35; BAG.add(h); for (const x of [-0.4, 0.4]) { const s = box(0.08, 0.3, 0.08, mat('#2a201a')); s.position.set(x, 1.2, 0); BAG.add(s); } } BAG.position.set(EX, 0, 0); S.add(BAG);
const FLASK = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 14), mat('#5aa87a')); b.position.y = 0.45; FLASK.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 14), mat('#e8e8ee')); c.position.y = 0.98; FLASK.add(c); } FLASK.position.set(EX + 0.3, 0.6, 0.0); S.add(FLASK);
const suitou = label('お茶の水筒', { w: 640, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.8 }); S.add(suitou);
const chuui = label('カフェインに弱い人・妊娠中の人は 飲みすぎ注意', { w: 1500, size: 80, color: '#2a1a00', bg: 'rgba(255,255,255,.95)', sx: 1.9 }); S.add(chuui);

const LABELS = [...TIMES, pon, fu, honto, sudoori, tamari, kyuusu, L13, L17, shinzou, suitou, chuui];
const PEOPLE = [ME, WALKER, ...MATES];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; BOTTLE.visible = false; CUP.visible = false; STEAM.visible = false; KSTEAM.visible = false; FIVE.forEach(c => c.visible = false); MCUPS.forEach(c => c.visible = false);
  CROWD.set(0); PA.hide(); S.background.set('#c8d8e8'); S.fog.color.set('#c8d8e8'); hemi.intensity = 1.3; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function sit(drink = 0) { ME.visible = true; ME.position.set(0, 0, -2.0); poseSit(ME); ME.userData.arms[0].rotation.set(-1.2, 0, 0); ME.userData.arms[1].rotation.set(-1.2 - 0.6 * drink, 0, -0.2 * drink); ME.userData.head.rotation.x = 0.15 - 0.2 * drink; }
function dCam(u = 0) { look(lerp(1.0, 0.8, u), 2.0, lerp(2.2, 1.9, u), 0.15, 1.45, -1.4, 50); }
function shot0(t) { // 0秒＝サムネ：会社員の机の甘いジュースのペットボトルが、湯気の立つ湯のみにポンと変わる
  reset(); lift(0); sit(0); const k = t > TP; BOTTLE.visible = !k; BOTTLE.position.set(0.35, 0.77, -1.05); CUP.visible = k; CUP.position.set(0.35, 0.77, -1.05);
  if (k) { const s = easeOut(clamp((t - TP) / 0.25)); CUP.scale.setScalar(Math.max(0.01, s) * 1.6); STEAM.visible = true; STEAM.position.set(0.35, 1.0, -1.05); STEAM.userData.set(1, t); say(pon, t, TP, 0.6, 1.25, -1.0, 0.36); if (t < TP + 0.6) spark.set(clamp((t - TP) / 0.6)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  else BOTTLE.scale.setScalar(1.6);
  dCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sSusuru(t, d) { // 一口すする。冬の朝、こわばっていた肩が、ふっと下がる
  reset(); lift(300); S.background.set('#d8e4f0'); const k = ease(clamp((t - 0.2) / 0.8)); sit(k * (t < d * 0.6 ? 1 : 0.4));
  ME.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.1); ME.userData.arms[1].localToWorld(v); CUP.visible = true; CUP.scale.setScalar(1.3); CUP.position.set(v.x, v.y - 0.08, v.z); STEAM.visible = true; STEAM.position.copy(CUP.position).add(new THREE.Vector3(0, 0.18, 0)); STEAM.userData.set(1, t);
  const sh = t > d * 0.5 ? 1 : 0; ME.userData.arms[0].rotation.z = 0; ME.position.y -= 0.04 * sh;
  if (t > d * 0.5) say(fu, t, d * 0.5, 0, 2.05, -1.8, 1.0);
  look(0.6, 1.6, 1.4, 0, 1.35, -1.8, 50); return S;
}
function sFive(t, d) { // 1日目。朝・昼・3時・夕方・夜。湯のみが5つ並ぶ
  reset(); lift(320); sit(0); FIVE.forEach((c, i) => { const t0 = 0.3 + i * (d - 1.0) / 5; c.visible = t > t0; c.position.set(-0.5 + i * 0.25, 0.77, -0.95); c.scale.setScalar(1.2); if (t > t0) say(TIMES[i], t, t0, -0.5 + i * 0.25, 1.02, -0.9, 0.13); });
  setHud('毎日 緑茶5杯', '1日目', 1);
  look(0.0, 1.7, 1.5, -0.0, 1.05, -1.1, 50); return S;
}
function sVend(t, d) { // 1週間後。自販機の前を、素通りできる
  reset(); lift(200); S.background.set('#e0e4ea'); const k = clamp(t / d); WALKER.visible = true; WALKER.position.set(BX - 3 + 5 * k, 0, -0.6); WALKER.rotation.y = Math.PI / 2; const ph = t * 7; WALKER.userData.legs[0].rotation.x = Math.sin(ph) * 0.45; WALKER.userData.legs[1].rotation.x = -Math.sin(ph) * 0.45;
  if (t > d * 0.45) say(sudoori, t, d * 0.45, BX - 0.6, 2.4, -1.2, 0.6);
  setHud('毎日 緑茶5杯', '1週間後', 1);
  look(BX + 0.4, 1.7, 4.0, BX - 0.4, 1.2, -1.2, 50); return S;
}
function sTamari(t, d) { // 2週間後。給湯室が、お茶好きのたまり場になる
  reset(); lift(220); S.background.set('#eef0e8'); KSTEAM.visible = true; KSTEAM.position.set(CX + 0.3, 1.25, -1.95); KSTEAM.userData.set(1, t);
  MATES.forEach((p, i) => { p.visible = true; p.position.set(CX - 1.0 + i * 1.0, 0, -0.8 + (i % 2) * 0.2); p.rotation.y = Math.PI + (i - 1) * -0.5; p.rotation.y = (i - 1) * 0.5 + (i === 1 ? 0 : 0); p.userData.arms[1].rotation.set(-1.3, 0, 0); p.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.1); p.userData.arms[1].localToWorld(v); MCUPS[i].visible = true; MCUPS[i].position.set(v.x, v.y - 0.08, v.z); MCUPS[i].scale.setScalar(1.2); });
  if (t > d * 0.4) say(tamari, t, d * 0.4, CX, 2.35, -1.0, 1.15);
  setHud('毎日 緑茶5杯', '2週間後', 1);
  look(CX, 1.8, 2.6, CX, 1.3, -1.2, 50); return S;
}
function sHonto(t, d) { // でも、お茶で、本当に何か変わるのか
  reset(); lift(300); sit(0); CUP.visible = true; CUP.scale.setScalar(1.3); CUP.position.set(0.35, 0.77, -1.05); STEAM.visible = true; STEAM.position.set(0.35, 1.0, -1.05); STEAM.userData.set(1, t); ME.userData.head.rotation.y = 0.4;
  if (t > 0.3) say(honto, t, 0.3, 0, 2.05, -1.8, 1.15);
  look(0.6, 1.6, 1.4, 0, 1.35, -1.8, 50); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function sStudy(t, d) { // 日本の40〜69歳、約9万人を、18年以上追いかけた研究がある（JPHC研究）
  reset(); lift(160); dataBg(); CROWD.set(clamp((t - 0.1) / 1.6), t);
  setTop('40〜69歳を18年以上追跡（JPHC研究）', '約' + Math.round(9 * easeOut(clamp((t - 0.3) / 1.4))) + '万人', fade(t, 0.3, d, 0.25), BLUE);
  setHud('観察研究', '日本の大人', 1);
  const u = ease(clamp(t / d)); look(DX + lerp(0.6, 0, u), lerp(5.2, 4.6, u), lerp(7.5, 6.6, u), DX, 0.6, -5.5, 50); return S;
}
function pedCam() { look(DX + 40, 1.6, 9.6, DX + 40, 1.1, 0, 50); }
function peds(t, n) { PA.set(0, 2.0, { color: '#8a92a2', val: '1' }); if (n >= 1) PA.set(1, 2.0 * 0.87, { color: '#4a9a6a', val: '0.87', t: n === 1 ? (t - 0.4) / 0.6 : 1 }); if (n >= 2) PA.set(2, 2.0 * 0.83, { color: '#4ab06a', val: '0.83', t: n === 2 ? (t - 0.2) / 0.6 : 1 }); }
function sMan(t, d) { // 緑茶を1日5杯以上飲む男性は、1杯未満の人より、亡くなるリスクが13%低かった
  reset(); lift(330); dataBg(); peds(t, 1); if (t > d * 0.6) say(L13, t, d * 0.6, DX + 40, 2.55, 0.3, 0.6);
  setHud('亡くなるリスク（1杯未満＝1）', '観察研究', 1); if (t > d * 0.6) setTop('緑茶1日5杯以上・男性', '13%低い', fade(t, d * 0.6, d, 0.25), GREEN);
  pedCam(); return S;
}
function sWoman(t, d) { // 女性は、17%低かった
  reset(); lift(330); dataBg(); peds(t, 2); say(L13, t, -1, DX + 40, 2.55, 0.3, 0.6); if (t > d * 0.4) say(L17, t, d * 0.4, DX + 40 + 1.6, 2.45, 0.3, 0.6);
  setHud('亡くなるリスク（1杯未満＝1）', '観察研究', 1); if (t > d * 0.4) setTop('緑茶1日5杯以上・女性', '17%低い', fade(t, d * 0.4, d, 0.25), GREEN);
  pedCam(); return S;
}
function sShinzou(t, d) { // 心臓や脳の血管の病気で亡くなるリスクも、低かった
  reset(); lift(330); dataBg(); PA.set(0, 2.0, { color: '#8a92a2' }); PA.set(1, 1.74, { color: '#4a9a6a' }); PA.set(2, 1.66, { color: '#4ab06a' });
  if (t > 0.3) say(shinzou, t, 0.3, DX + 40, 2.75, 0.3, 1.4);
  setHud('緑茶をよく飲む人', 'JPHC研究', 1); pedCam(); return S;
}
function sBag(t, d) { // 1か月後。会社員のカバンに、お茶の入った水筒が入っている
  reset(); lift(260); S.background.set('#2e2a3a'); hemi.intensity = 1.2; const k = easeOut(clamp((t - 0.3) / 0.8)); FLASK.position.y = lerp(1.6, 0.6, k);
  if (t > d * 0.45) say(suitou, t, d * 0.45, EX - 0.7, 1.75, 0.3, 0.8);
  say(chuui, t, 0.4, EX, 2.2, 0.3, 1.9);
  setHud('毎日 緑茶5杯', '1か月後', 1);
  look(EX, 1.5, 5.2, EX, 1.3, 0, 50); return S;
}
function sKekka(t, d) { // 結果：1日5杯の緑茶で、亡くなるリスクは男性13%・女性17%低かった
  reset(); lift(330); dataBg(); peds(t, 2); say(L13, t, -1, DX + 40, 2.55, 0.3, 0.6); say(L17, t, -1, DX + 40 + 1.6, 2.45, 0.3, 0.6);
  setTop('結果：1日5杯の緑茶で 亡くなるリスク（男性・女性）', '13%・17%低い', fade(t, 0.3, d, 0.25), GOLD); setHud('観察研究', 'JPHC研究', 1);
  pedCam(); return S;
}
function sKyusu(t, d) { // 健康は、高いサプリじゃなく、給湯室の急須の中にあった
  reset(); lift(220); S.background.set('#eef0e8'); KSTEAM.visible = true; KSTEAM.position.set(CX + 0.3, 1.25, -1.95); KSTEAM.userData.set(1, t);
  if (t > d * 0.5) say(kyuusu, t, d * 0.5, CX + 0.3, 1.85, -1.8, 1.05);
  const u = ease(clamp(t / d)); look(CX + lerp(0.9, 0.6, u), 1.55, lerp(0.2, -0.4, u), CX + 0.3, 1.15, -1.95, 50); return S;
}
function sAsk(t) { reset(); lift(150); sit(0); CUP.visible = true; CUP.scale.setScalar(1.6); CUP.position.set(0.35, 0.77, -1.05); STEAM.visible = true; STEAM.position.set(0.35, 1.0, -1.05); STEAM.userData.set(1, t); dCam(0.4); return S; }

const NARR = {
  '一口': 'ひとくち', '冬': 'ふゆ', '朝': 'あさ', '肩': 'かた', '下がる': 'さがる', '1日目': 'いちにちめ', '昼': 'ひる', '3時': 'さんじ', '夕方': 'ゆうがた', '夜': 'よる', '湯のみ': 'ゆのみ', '5つ': 'いつつ',
  '並ぶ': 'ならぶ', '1週間後': 'いっしゅうかんご', '自販機': 'じはんき', '前': 'まえ', '素通り': 'すどおり', '2週間後': 'にしゅうかんご', '給湯室': 'きゅうとうしつ', '茶好き': 'ちゃずき', '茶': 'ちゃ',
  '本当に': 'ほんとうに', '何か': 'なにか', '変わる': 'かわる', '日本': 'にほん', '40〜69歳': 'よんじゅっさいからろくじゅうきゅうさい', '約9万人': 'やくきゅうまんにん', '18年以上': 'じゅうはちねんいじょう',
  '追いかけた': 'おいかけた', '研究': 'けんきゅう', 'JPHC研究': 'ジェイピーエイチシーけんきゅう', '緑茶': 'りょくちゃ', '1日5杯以上': 'いちにちごはいいじょう', '飲む': 'のむ', '男性': 'だんせい', '1杯未満': 'いっぱいみまん',
  '人': 'ひと', '亡くなる': 'なくなる', '13%': 'じゅうさんパーセント', '低かった': 'ひくかった', '女性': 'じょせい', '17%': 'じゅうななパーセント', '心臓': 'しんぞう', '脳': 'のう', '血管': 'けっかん', '病気': 'びょうき',
  '1か月後': 'いっかげつご', '会社員': 'かいしゃいん', '入った': 'はいった', '水筒': 'すいとう', '入って': 'はいって', '結果：': '結果、', '結果': 'けっか', '1日5杯': 'いちにちごはい', '健康': 'けんこう',
  '高い': 'たかい', '急須': 'きゅうす', '中': 'なか', '今日': 'きょう', '何杯': 'なんばい', '飲んだ': 'のんだ',
};
const P = planTimes([
  ['一口すする。冬の朝、', (t, d) => sSusuru(t, 2 * d)],
  ['こわばっていた肩が、<br>ふっと下がる。', (t, d) => sSusuru(t + d, 2 * d)],
  ['1日目。朝・昼・3時・夕方・夜。<br>湯のみが5つ並ぶ。', sFive],
  ['1週間後。自販機の前を、<br>素通りできる。', sVend],
  ['2週間後。給湯室が、<br>お茶好きのたまり場になる。', sTamari],
  ['でも、お茶で、<br>本当に何か変わるのか。', sHonto],
  ['日本の40〜69歳、約9万人を、<br>18年以上追いかけた研究がある。', sStudy],
  ['緑茶を1日5杯以上飲む男性は、<br>1杯未満の人より、', (t, d) => sMan(t, 2 * d)],
  ['亡くなるリスクが<br>13%低かった。', (t, d) => sMan(t + d, 2 * d)],
  ['女性は、17%低かった。', sWoman],
  ['心臓や脳の血管の病気で<br>亡くなるリスクも、低かった。', sShinzou],
  ['1か月後。会社員のカバンに、', (t, d) => sBag(t, 2 * d)],
  ['お茶の入った水筒が入っている。', (t, d) => sBag(t + d, 2 * d)],
  ['結果：1日5杯の緑茶で、<br>亡くなるリスクは', (t, d) => sKekka(t, 2 * d)],
  ['男性13%・女性17%<br>低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['健康は、高いサプリじゃなく、', (t, d) => sKyusu(t, 2 * d)],
  ['給湯室の急須の中にあった。', (t, d) => sKyusu(t + d, 2 * d)],
  ['今日、お茶何杯飲んだ？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0811',
    v2: true,
    tt: 'main',
    hookLine: '会社員の机の甘いジュースのペットボトルが、湯気の立つ湯のみにポンと変わる。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎日緑茶を5杯飲んだら？',
    titleHtml: 'もしも1か月、<br>毎日緑茶を<br>5杯飲んだら？',
    mood: 'hopeful', seed: 811, hits: [TP, P.at(8, 0.1)], risers: [P.at(5)], impacts: [P.at(8, 0.3), P.at(9, 0.3), P.at(13, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(2, 0.3), 'bubble'], [P.at(5, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '今日、お茶何杯飲んだ？',
    caption: 'もしも1か月、毎日緑茶を5杯飲んだら？\n\n会社員の机の甘いジュースが、湯気の立つ湯のみにポンと変わる。\n1日目。朝・昼・3時・夕方・夜。湯のみが5つ並ぶ。\n1週間後。自販機の前を、素通りできる。\n2週間後。給湯室が、お茶好きのたまり場になる。\n\n日本の40〜69歳、約9万人を18年以上追いかけた研究（JPHC研究）。\n緑茶を1日5杯以上飲む男性は、1杯未満の人より、亡くなるリスクが13%低かった。女性は17%低かった。\n心臓や脳の血管の病気で亡くなるリスクも、低かった。\n\n結果：1日5杯の緑茶で、亡くなるリスクは男性13%・女性17%低かった。\n健康は、高いサプリじゃなく、給湯室の急須の中にあった。\n\nコーヒーとジュースばかりの同僚に送って。お茶にしよ。\n\n今日、お茶何杯飲んだ？ コメントで教えて。\n\n※観察研究です。カフェインに弱い人・妊娠中の人は飲みすぎ注意。\n出典：Saito E ほか Ann Epidemiol 2015;25(7):512-518（JPHC研究 90,914人）\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '緑茶', '健康', '人体の限界'],
    endStats: [['追いかけた人数（JPHC研究）', '約9万人', '40〜69歳・18年以上'], ['1日5杯以上の 亡くなるリスク', '男性13%・女性17%低い', '1杯未満と比べて'], ['心臓・脳の血管の病気', 'も低い', '観察研究']],
    sources: '出典：Saito E ほか Ann Epidemiol 2015<br>（JPHC研究・観察研究）<br>※人物は架空です',
  },
});
