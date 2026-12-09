import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop, makePhone } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear, posePoint } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable, makeBed } from '../scenes/home.js';
import { makeYokocho, makeRamen, setYokochoEnv } from '../scenes/yokocho.js';

// もしも締めのラーメンに後輩を連れていく部長が、1か月 締めをやめたら？（台本 S199・人体の限界・作り直し 0712）
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。締め行くぞ と指さしたラーメン屋の暖簾が消える → 終電を見ていた後輩が顔を上げ、部長が固まる。
// 後半で 毎晩寝る前にスマホで夜食を頼んでいる若手 にも返す
// 数字（2026/12/09 一次資料で確認・元の回 0712 と同じ）：20歳以上の男性の食塩摂取量の平均 10.7g/日（厚生労働省 令和5年国民健康・栄養調査 結果の概要）、
//   食塩相当量の目標量 成人男性 7.5g未満（日本人の食事摂取基準 2025年版）。ラーメン1杯の塩分は使わない。回数・10分は筋の中の数。店・アプリは架空

const GOLD = '#ffd27a', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#1c2338', ground: '#3a3a40' });
setYokochoEnv(S, hemi, 'night'); hemi.intensity = 1.2;
const BUCHO = makeSuit({ old: true, jacket: '#3a3f4e', tie: '#8a3a3a', glasses: true, bald: true }); S.add(BUCHO);
const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const blush = [-1, 1].map(s => { const m = box(0.07, 0.04, 0.01, new THREE.MeshBasicMaterial({ color: '#ff7a7a' })); m.position.set(s * 0.12, 0.02, 0.2); BUCHO.userData.head.add(m); return m; });
const KOH = makeSuit({ jacket: '#4a5a7a', tie: '#3a6a9a', hair: '#2a2220' }); S.add(KOH);
const WAKATE = makeMan({ shirt: '#c86a4a', pants: '#3a3f4a', hair: '#3a2a20' }); S.add(WAKATE);
const sweatW = makeSweat(); WAKATE.userData.head.add(sweatW);
// 後輩の手のスマホ（終電の時間）
const KPH = makePhone({ w: 0.09, h: 0.17, cw: 270, ch: 520 }); KOH.userData.arms[1].add(KPH.g); KPH.g.position.set(0, -0.68, 0.1); KPH.g.rotation.x = -1.2;
KPH.draw('t', (g, w, h) => { g.fillStyle = '#10141c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 64px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('終電', w / 2, 170); g.fillStyle = '#ffd27a'; g.font = '900 84px "Noto Sans CJK JP", sans-serif'; g.fillText('0:12', w / 2, 290); });

// ---------- A：夜の横丁（原点）。真ん中が らーめん の店 ----------
const YK = makeYokocho(S, { x: 0, z: 0, n: 5, words: ['やきとり', '酒', 'らーめん', 'おでん', '酒場'] });
const RAMEN_SHOP = YK.userData.shops[2];
const sparkA = makeSparkles(110, 0.07, 0xfff2c0); S.add(sparkA.points); sparkA.init([[0, 2.0, -0.9]], 0.7, 0.4);
const ikuzo = label('締め 行くぞ！', { w: 768, size: 104, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(ikuzo);
const suu = label('スッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.45 }); S.add(suu);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.5 }); S.add(katamaru);
const shime = label('締めまでが 飲み会', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(shime);
const nemui = label('終電 もう出た…', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(nemui);
const ato = label('ラーメン屋の 跡', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.15 }); S.add(ato);
const BOWL = makeRamen(); S.add(BOWL);
// ---------- E：ラーメン屋の中（x=240）。回想 ----------
const EX = 240;
room({ x: EX, w: 8, d: 6, h: 3.0, wall: '#d8c8a8', floor: '#6a5040' });
const inL = new THREE.PointLight(0xffe0b0, 14, 12, 1.2); inL.position.set(EX, 2.8, 1.5); S.add(inL);
const CNT = makeTable({ w: 3.0, d: 0.6, h: 1.0, color: '#b08a63' }); CNT.position.set(EX, 0, -1.2); S.add(CNT);
const KITCH = box(3.2, 1.0, 0.8, mat('#9a9a9e')); KITCH.position.set(EX, 0.5, -2.4); S.add(KITCH);
const CLOCK = label('0:40', { w: 384, size: 110, color: '#ff6a5a', bg: 'rgba(20,22,28,.96)', sx: 0.5 }); S.add(CLOCK);

// ---------- B：コンビニの棚（x=60） ----------
const BX = 60;
room({ x: BX, w: 8, d: 6, h: 3.2, wall: '#eef0f2', floor: '#c8ccd2' });
const shopL = new THREE.PointLight(0xffffff, 10, 12, 1.2); shopL.position.set(BX, 2.9, 1); S.add(shopL);
const SHELF = new THREE.Group(); S.add(SHELF); SHELF.position.set(BX, 0, -2.4);
{ const frame = box(3.2, 2.0, 0.08, mat('#c8ccd4')); frame.position.set(0, 1.0, -0.28); SHELF.add(frame);
  const cols = ['#e85a5a', '#f2c14e', '#5a9ae8', '#e8e2d6', '#6ac46a'];
  for (let r = 0; r < 3; r++) { const sh = box(3.2, 0.04, 0.62, mat('#b8bcc4')); sh.position.set(0, 0.45 + r * 0.55, 0.02); SHELF.add(sh);
    for (let c = 0; c < 9; c++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.26, 12), mat('#f4f2ec')); cup.position.set(-1.4 + c * 0.35, 0.6 + r * 0.55, 0.15); SHELF.add(cup); const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.02, 12), mat(cols[(c + r) % 5])); lid.position.set(-1.4 + c * 0.35, 0.74 + r * 0.55, 0.15); SHELF.add(lid); } } }
const juppun = label('10分', { w: 384, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.5 }); S.add(juppun);

// ---------- C：駅の改札（x=120） ----------
const CX = 120;
flat(30, 14, '#8a8680', CX, 0);
const EKI = box(9, 4.2, 3, mat('#c8c2b6')); EKI.position.set(CX, 2.1, -4.5); S.add(EKI);
const ekiSign = label('もしも台駅', { w: 768, size: 110, color: '#fff', bg: 'rgba(40,60,110,.97)', sx: 1.4 }); ekiSign.position.set(CX, 3.4, -2.9); S.add(ekiSign);
for (let i = 0; i < 4; i++) { const g = box(0.2, 1.0, 1.2, mat('#7a8090')); g.position.set(CX - 1.5 + i * 1.0, 0.5, -2.6); S.add(g); }
const ekiL = new THREE.PointLight(0xfff0d0, 14, 14, 1.2); ekiL.position.set(CX, 3.5, 1); S.add(ekiL);
const kiwotsukete = label('気をつけて 帰れよ', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(kiwotsukete);
const shuden = label('終電で 帰れた夜', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.2 }); S.add(shuden);
const CAL = new THREE.Group(); S.add(CAL);
{ const c = document.createElement('canvas'); c.width = 512; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 512, 400); g.fillStyle = '#c8242c'; g.fillRect(0, 0, 512, 70); g.fillStyle = '#fff'; g.font = '900 46px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('終電で帰れた夜', 256, 50);
  for (let i = 0; i < 28; i++) { const x = 40 + (i % 7) * 66, y = 110 + Math.floor(i / 7) * 70; g.strokeStyle = '#c8c2b6'; g.lineWidth = 2; g.strokeRect(x - 26, y - 26, 56, 56); if ([3, 6, 10, 13, 17, 20, 24, 27].includes(i)) { g.strokeStyle = '#3a9a5a'; g.lineWidth = 9; g.beginPath(); g.arc(x + 2, y + 2, 20, 0, 7); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({ map: t })); CAL.add(m); }
const kagi = label('改札の 鍵', { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.9 }); S.add(kagi);

// ---------- F：若手の部屋（x=300）。寝る前の夜食の注文 ----------
const FX = 300;
room({ x: FX, w: 7, d: 5, h: 3.0, wall: '#3a4058', floor: '#5a4a3a' });
const fL = new THREE.PointLight(0xc8d8ff, 9, 10, 1.2); fL.position.set(FX + 1, 2.6, 1.5); S.add(fL);
const BED = makeBed({ blanket: '#4a6a9a' }); BED.position.set(FX, 0, -1.0); S.add(BED);
const BIG = makePhone({ w: 0.62, h: 1.15, cw: 540, ch: 1000 }); S.add(BIG.g);
function drawOrder(btn) { BIG.draw('o' + btn, (g, w, h) => { g.fillStyle = '#fbf6ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8743a'; g.fillRect(0, 0, w, 130); g.fillStyle = '#fff'; g.font = '900 64px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('夜食', w / 2, 90);
  [['からあげ', 270], ['ラーメン', 430], ['ポテト', 590]].forEach(([s, y]) => { g.fillStyle = '#efe4d2'; g.fillRect(40, y - 70, w - 80, 120); g.fillStyle = '#3a2a1a'; g.font = '900 56px "Noto Sans CJK JP", sans-serif'; g.fillText(s, w / 2, y + 12); });
  if (btn) { g.fillStyle = '#e83a3a'; g.beginPath(); g.roundRect(60, 760, w - 120, 150, 40); g.fill(); g.fillStyle = '#fff'; g.font = '900 72px "Noto Sans CJK JP", sans-serif'; g.fillText('注文する', w / 2, 860); }
  else { g.strokeStyle = '#c8c2b6'; g.setLineDash([18, 14]); g.lineWidth = 6; g.beginPath(); g.roundRect(60, 760, w - 120, 150, 40); g.stroke(); g.setLineDash([]); } }); }
const sparkF = makeSparkles(60, 0.04, 0xffffff); S.add(sparkF.points); { const i0 = sparkF.init; let done = false; sparkF.init = (...a) => { if (!done) { done = true; i0(...a); } }; }
const mainichi = label('毎晩 寝る前に', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(mainichi);

// ---------- D：数字のスタジオ（x=180） ----------
const DX = 180;
room({ x: DX, w: 10, d: 6, h: 4, wall: '#2a3048', floor: '#3a4058' });
const stL = new THREE.PointLight(0xffffff, 14, 14, 1.2); stL.position.set(DX, 3.5, 2); S.add(stL);
function makeSaltBar(color) { const g = new THREE.Group(); const b = box(1.1, 1, 1.1, mat(color)); b.geometry.translate(0, 0.5, 0); g.add(b); const cap = box(1.14, 0.06, 1.14, mat('#ffffff')); g.add(cap); g.userData.set = (h) => { b.scale.y = Math.max(0.001, h); cap.position.y = h; }; S.add(g); return g; }
const BAR1 = makeSaltBar('#e8e4dc'); BAR1.position.set(DX - 0.8, 0, -1.2);
const BAR2 = makeSaltBar('#7fc8ff'); BAR2.position.set(DX + 0.8, 0, -1.2);
const lab1 = label('いま 10.7g', { w: 640, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(lab1);
const lab2 = label('目標 7.5g未満', { w: 768, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.0 }); S.add(lab2);
const LINE = box(3.0, 0.04, 0.04, new THREE.MeshBasicMaterial({ color: '#ff5a4a' })); S.add(LINE);

const LABELS = [ikuzo, suu, katamaru, shime, nemui, ato, juppun, kiwotsukete, shuden, kagi, mainichi, lab1, lab2, CLOCK];
function reset() {
  [BUCHO, KOH, WAKATE].forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); sparkF.set(0); el.flash.style.opacity = 0; sweatB.userData.set(0); sweatW.userData.set(0);
  YK.userData.shops.forEach(s => { s.userData.setNoren(1); s.userData.light(1); });
  BOWL.visible = false; CAL.visible = false; LINE.visible = false; KPH.g.visible = false; BIG.g.visible = false;
  BAR1.userData.set(0); BAR2.userData.set(0);
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
function walk(p, t, sp = 6) { const s = Math.sin(t * sp); p.userData.legs[0].rotation.x = s * 0.45; p.userData.legs[1].rotation.x = -s * 0.45; p.userData.arms[0].rotation.x = -s * 0.3; p.userData.arms[1].rotation.x = s * 0.3; }
const TP = 0.35;
function buchoPoint() { stand(BUCHO, -0.65, 2.3, Math.PI * 0.58); posePoint(BUCHO, 1); BUCHO.userData.arms[1].rotation.set(-1.55, 0, 0.15); }
function kohPhone(up = 0) { stand(KOH, 0.65, 2.7, -0.3 - up * 0.7); KOH.userData.arms[1].rotation.set(-1.1, 0, -0.1); KPH.g.visible = true; KOH.userData.head.rotation.x = 0.35 * (1 - up); }
function yCam(u = 0) { look(lerp(0.3, 0.1, u), 1.9, lerp(7.6, 7.0, u), 0.0, 2.25, 0.8, 50); }
function shot0(t) { // 0秒＝サムネ：飲み会の帰り道、部長が 締め行くぞ と指さしたラーメン屋の暖簾が、スッと消える
  reset(); lift(0); buchoPoint(); kohPhone(0);
  say(ikuzo, t, -1, -0.45, 1.55, 2.6, 0.75);
  const on = t > TP; const k = clamp((t - TP) / 0.3);
  RAMEN_SHOP.userData.setNoren(1 - k); RAMEN_SHOP.userData.light(1 - k * 0.85);
  if (on) { sparkA.set(clamp((t - TP) / 0.8)); say(suu, t, TP, 0.2, 1.6, 1.2, 0.45); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  yCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // 終電の時間を見ていた後輩が、スマホを持ったまま顔を上げる。部長は指をさしたまま固まる
  reset(); lift(150); buchoPoint(); RAMEN_SHOP.userData.setNoren(0); RAMEN_SHOP.userData.light(0.15);
  const up = clamp((t - 0.3) / 0.5); kohPhone(up);
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, -0.65, 2.3, 2.3, 0.3); sweatB.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(0.4, 0.2, u), 1.7, lerp(6.0, 5.4, u), 0.0, 1.6, 2.4, 50);
  return S;
}
function sFuman(t, d) { // 後輩たちの不満から。締めまでが飲み会、と毎回夜中の2軒目（回想）
  reset(); lift(150);
  stand(BUCHO, EX - 0.5, -0.6, 0.25); stand(KOH, EX + 0.5, -0.6, -0.1); KOH.userData.head.rotation.x = 0.35; KOH.userData.arms[0].rotation.set(-0.2, 0, 0);
  BUCHO.userData.arms[1].rotation.set(-1.2, 0, 0); BOWL.visible = true; BOWL.position.set(EX + 0.5, 1.03, -1.15); BOWL.scale.setScalar(1.3);
  if (t > d * 0.2) say(shime, t, d * 0.2, EX - 0.4, 2.3, -0.6, 1.0);
  if (t > d * 0.6) { say(nemui, t, d * 0.6, EX + 0.8, 2.0, -0.5, 0.8); say(CLOCK, t, d * 0.6, EX + 1.4, 2.5, -2.8, 0.45); }
  look(EX + 0.3, 1.8, 3.2, EX, 1.3, -0.9, 50);
  return S;
}
function s1(t, d) { // 1回目。部長の足が、ラーメン屋の跡の前で止まる
  reset(); lift(150); RAMEN_SHOP.userData.setNoren(0); RAMEN_SHOP.userData.light(0.15);
  const k = clamp(t / (d * 0.5)); stand(BUCHO, lerp(-3.0, 0.1, ease(k)), 1.0, k < 1 ? Math.PI / 2 : -0.15); if (k < 1) walk(BUCHO, t); else BUCHO.userData.head.rotation.x = -0.1;
  stand(KOH, lerp(-3.8, -0.9, ease(k)), 1.3, Math.PI / 2); if (k < 1) walk(KOH, t + 1);
  if (t > d * 0.55) say(ato, t, d * 0.55, 0.0, 2.65, -0.3, 1.0);
  setHud('締めをやめて', '1回目', 1);
  look(0.8, 1.9, 6.2, -0.2, 1.5, -0.5, 50);
  return S;
}
function s2(t, d) { // 2回目。部長が、コンビニのカップ麺の棚の前で、10分立ち尽くす
  reset(); lift(150); stand(BUCHO, BX + 0.2, -1.2, Math.PI); BUCHO.userData.head.rotation.x = 0.15; BUCHO.userData.arms[1].rotation.set(-0.9 * clamp(t / d * 2), 0, 0.1);
  if (t > d * 0.45) say(juppun, t, d * 0.45, BX + 0.6, 2.05, -1.2, 0.45);
  setHud('締めをやめて', '2回目', 1);
  const u = ease(clamp(t / d)); look(BX + lerp(2.2, 1.9, u), 1.9, lerp(1.6, 1.3, u), BX - 0.3, 1.25, -2.0, 52);
  return S;
}
function s3(t, d) { // 3回目。部長が、改札で 気をつけて帰れよ と手を振る
  reset(); lift(150); stand(BUCHO, CX + 0.2, 0.6, Math.PI * 0.9); BUCHO.userData.arms[1].rotation.set(-2.8, 0, -0.2 + Math.sin(t * 8) * 0.25);
  stand(KOH, CX - 0.9, -1.4 - Math.min(t * 0.2, 0.5), 0.15); KOH.userData.arms[1].rotation.set(-2.6, 0, -0.2 + Math.sin(t * 8 + 1) * 0.25);
  if (t > d * 0.3) say(kiwotsukete, t, d * 0.3, CX + 0.4, 2.45, 0.6, 1.0);
  setHud('締めをやめて', '3回目', 1);
  look(CX + 0.9, 1.9, 5.8, CX - 0.2, 1.3, -0.6, 50);
  return S;
}
function wakateBed(t) { stand(WAKATE, FX + 0.1, -0.6, 0.15); WAKATE.position.y = 0.2; WAKATE.userData.legs.forEach(l => l.rotation.x = -Math.PI / 2); WAKATE.userData.arms[0].rotation.set(-1.2, 0, 0.2); WAKATE.userData.arms[1].rotation.set(-1.2, 0, -0.2); WAKATE.userData.head.rotation.x = 0.3; BIG.g.visible = true; BIG.g.position.set(FX + 0.15, 1.45, 0.38); BIG.g.rotation.set(-0.15, 0.1, 0); }
function sDakeja(t, d) { // でも、締めをやめたのは、部長だけじゃなかった
  reset(); lift(150); S.background.set('#1c2338'); wakateBed(t); drawOrder(true);
  if (t > d * 0.3) say(mainichi, t, d * 0.3, FX - 0.9, 2.35, -0.6, 0.85);
  const u = ease(clamp(t / d)); look(FX + lerp(1.6, 1.2, u), 1.8, lerp(3.4, 2.8, u), FX + 0.1, 1.3, -0.4, 50);
  return S;
}
function sWakate(t, d) { // 毎晩、寝る前にスマホで夜食を頼んでいた若手の画面からも、注文のボタンが消える
  reset(); lift(300); wakateBed(t); const gone = t > d * 0.55; drawOrder(!gone);
  if (gone) { sparkF.init([[FX + 0.15, 1.05, 0.3]], 0.25, 0.4); sparkF.set(clamp((t - d * 0.55) / 0.7)); say(suu, t, d * 0.55, FX + 0.4, 1.9, 0.45, 0.32); sweatW.userData.set(1, t); }
  look(FX + 0.25, 1.5, 2.5, FX + 0.15, 1.42, 0.38, 50);
  return S;
}
function studio() { stand(BUCHO, DX - 1.9, -0.2, 0.55); BUCHO.userData.head.rotation.y = 0.3; }
const H1 = 10.7 / 4.5, H2 = 7.5 / 4.5;
function sNum(i, t, d) { // 数字：男性の食塩 1日平均 10.7g → 目標 7.5g未満
  reset(); lift(380);
  const k1 = i === 0 ? easeOut(clamp((t - 0.3) / 1.4)) : 1; BAR1.userData.set(H1 * k1);
  const k2 = i === 1 ? easeOut(clamp((t - 0.3) / 1.2)) : 0; BAR2.userData.set(H2 * k2);
  if (k1 > 0.98) say(lab1, t, i === 0 ? 1.7 : 0, DX - 0.8, H1 + 0.45, -0.6, 0.75);
  if (k2 > 0.98) { say(lab2, t, 1.5, DX + 0.8, H2 + 0.45, -0.6, 0.9); LINE.visible = true; LINE.position.set(DX, H2, -0.6); }
  if (i === 0) setTop('男性の食塩 1日平均（2023年）', `${(10.7 * k1).toFixed(1)}g`, fade(t, 0.2, d, 0.2), GOLD);
  if (i === 1) setTop('国の目標量（成人男性・2025年版）', `${(7.5 * k2).toFixed(1)}g未満`, fade(t, 0.2, d, 0.2), BLUE);
  setHud('厚生労働省', i === 0 ? '国民健康・栄養調査' : '食事摂取基準', 1);
  look(DX, 2.0, 6.4, DX, 1.75, -1.0, 50);
  return S;
}
function sShuden(t, d) { // 1か月後。後輩は、初めて終電で帰れた夜を数える
  reset(); lift(150); stand(KOH, CX - 0.3, 0.3, 0.2); KOH.userData.arms[1].rotation.set(-1.3, 0, 0.1); KOH.userData.head.rotation.x = 0.2;
  CAL.visible = true; CAL.position.set(CX + 0.55, 1.55, 0.6); CAL.rotation.y = -0.25;
  setHud('締めをやめて', '1か月後', 1);
  const u = ease(clamp(t / d)); look(CX + lerp(0.8, 0.6, u), 1.75, lerp(4.6, 4.2, u), CX + 0.15, 1.6, 0.2, 50);
  return S;
}
function sKekka(t, d) { // 結果：締めをやめて、部長が減らしたのは夜中の塩で、後輩が取り戻したのは、終電で帰れる夜だった
  reset(); lift(150); stand(BUCHO, CX + 0.6, 1.0, Math.PI * 0.9); BUCHO.userData.arms[1].rotation.set(-2.6, 0, -0.2 + Math.sin(t * 6) * 0.2);
  stand(KOH, CX - 0.8, lerp(-1.6, -2.4, clamp(t / d)), Math.PI); walk(KOH, t, 5);
  setTop('結果：後輩が取り戻したのは', '終電で帰れる夜', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(CX + lerp(1.4, 1.0, u), 1.9, lerp(5.6, 6.2, u), CX - 0.2, 1.3, -0.8, 50);
  return S;
}
function sKagi(t, d) { // 締めのラーメンは、腹ごしらえじゃなく、後輩を帰さないための、改札の鍵だったのかもしれない
  reset(); lift(150); buchoPoint(); RAMEN_SHOP.userData.setNoren(1); RAMEN_SHOP.userData.light(1); kohPhone(1);
  if (t < d * 0.6) say(ikuzo, t, 0.1, -0.45, 1.55, 2.6, 0.75);
  if (t > d * 0.6) { say(kagi, t, d * 0.6, -0.2, 2.9, 0.4, 0.85); sweatB.userData.set(1, t); }
  lift(150); const u = ease(clamp(t / d)); yCam(u * 0.5);
  return S;
}
function sAsk(t) { reset(); lift(150); buchoPoint(); kohPhone(1); RAMEN_SHOP.userData.setNoren(0); RAMEN_SHOP.userData.light(0.15); yCam(0.3); return S; }

const NARR = { '終電': 'しゅうでん', '時間': 'じかん', '見ていた': 'みていた', '後輩': 'こうはい', '持った': 'もった', '顔を上げる': 'かおをあげる', '部長': 'ぶちょう', '指をさした': 'ゆびをさした', '固まる': 'かたまる', '不満': 'ふまん', '締め': 'しめ', '飲み会': 'のみかい', '毎回': 'まいかい', '夜中': 'よなか', '2軒目': 'にけんめ', '1回目': 'いっかいめ', '足': 'あし', '跡': 'あと', '前': 'まえ', '止まる': 'とまる', '2回目': 'にかいめ', 'カップ麺': 'カップめん', '棚': 'たな', '10分': 'じゅっぷん', '立ち尽くす': 'たちつくす', '3回目': 'さんかいめ', '改札': 'かいさつ', '気をつけて帰れよ': 'きをつけてかえれよ', '手を振る': 'てをふる', '毎晩': 'まいばん', '寝る前': 'ねるまえ', '夜食': 'やしょく', '頼んでいた': 'たのんでいた', '若手': 'わかて', '画面': 'がめん', '注文': 'ちゅうもん', '消える': 'きえる', '日本': 'にほん', '男性': 'だんせい', '1日': 'いちにち', '塩': 'しお', '平均': 'へいきん', '10.7グラム': 'じゅってんななグラム', '国': 'くに', '決めた': 'きめた', '目標': 'もくひょう', '7.5グラム': 'ななてんごグラム', '未満': 'みまん', '1か月後': 'いっかげつご', '初めて': 'はじめて', '帰れた': 'かえれた', '帰れる': 'かえれる', '数える': 'かぞえる', '結果：': '結果、', '減らした': 'へらした', '取り戻した': 'とりもどした', '腹ごしらえ': 'はらごしらえ', '帰さない': 'かえさない', '鍵': 'かぎ', '我慢': 'がまん', '飲んだ': 'のんだ' };
const P = planTimes([
  ['終電の時間を見ていた後輩が、<br>スマホを持ったまま顔を上げる。', (t, d) => sKatamaru(t, 2 * d)],
  ['部長は、指をさしたまま<br>固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['後輩たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['締めまでが飲み会、と<br>毎回夜中の2軒目。', (t, d) => sFuman(t + d, 2 * d)],
  ['1回目。部長の足が、<br>ラーメン屋の跡の前で止まる。', s1],
  ['2回目。部長が、コンビニの<br>カップ麺の棚の前で、', (t, d) => s2(t, 2 * d)],
  ['10分立ち尽くす。', (t, d) => s2(t + d, 2 * d)],
  ['3回目。部長が、改札で<br>気をつけて帰れよ と手を振る。', s3],
  ['でも、締めをやめたのは、<br>部長だけじゃなかった。', sDakeja],
  ['毎晩、寝る前にスマホで<br>夜食を頼んでいた若手の', (t, d) => sWakate(t, 2 * d)],
  ['画面からも、<br>注文のボタンが消える。', (t, d) => sWakate(t + d, 2 * d)],
  ['日本の男性が1日にとっている<br>塩は、平均10.7グラム。', (t, d) => sNum(0, t, d)],
  ['国が決めた目標は、<br>7.5グラム未満。', (t, d) => sNum(1, t, d)],
  ['1か月後。後輩は、初めて<br>終電で帰れた夜を数える。', sShuden],
  ['結果：締めをやめて、<br>部長が減らしたのは夜中の塩で、', (t, d) => sKekka(t, 2 * d)],
  ['後輩が取り戻したのは、<br>終電で帰れる夜だった。', (t, d) => sKekka(t + d, 2 * d)],
  ['締めのラーメンは、<br>腹ごしらえじゃなく、', (t, d) => sKagi(t, 3 * d)],
  ['後輩を帰さないための、', (t, d) => sKagi(t + d, 3 * d)],
  ['改札の鍵だったのかもしれない。', (t, d) => sKagi(t + 2 * d, 3 * d)],
  ['飲んだあとのラーメン、<br>我慢できる？', sAsk],
], { shot0, endCard, start: 4.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0789',
    v2: true,
    tt: 'main',
    trial: true,
    remakeOf: '0712',
    hookLine: '飲み会の帰り道、部長が 締め行くぞ と指さしたラーメン屋の暖簾が、スッと消える。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '体・健康',
    title: 'もしも締めのラーメンに後輩を連れていく部長が、1か月 締めをやめたら？',
    titleHtml: 'もしも締めの<br>ラーメンに後輩を<br>連れていく部長が、<br>1か月 締めを<br>やめたら？',
    mood: 'hopeful', seed: 789, hits: [TP, P.at(10, 0.5), P.at(14)], risers: [P.at(8)], impacts: [P.at(11, 1.7), P.at(12, 1.5)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.5), 'meter', 0.3], [P.at(4, 0.3), 'whoosh'], [P.at(6, 0.2), 'alarm'], [P.at(7, 0.3), 'whoosh'], [P.at(10, 0.5), 'poof'], [P.at(13, 0.4), 'bubble']],
    narr: NARR,
    ask: '飲んだあとのラーメン、我慢できる？',
    caption: 'もしも締めのラーメンに後輩を連れていく部長が、1か月 締めをやめたら？\n\n終電の時間を見ていた後輩が、スマホを持ったまま顔を上げる。部長は、指をさしたまま固まる。\n後輩たちの不満から。締めまでが飲み会、と毎回夜中の2軒目。\n1回目。部長の足が、ラーメン屋の跡の前で止まる。\n2回目。部長が、コンビニのカップ麺の棚の前で、10分立ち尽くす。\n3回目。部長が、改札で 気をつけて帰れよ と手を振る。\nでも、締めをやめたのは、部長だけじゃなかった。\n毎晩、寝る前にスマホで夜食を頼んでいた若手の画面からも、注文のボタンが消える。\n日本の男性が1日にとっている塩は、平均10.7グラム。国が決めた目標は、7.5グラム未満。\n1か月後。後輩は、初めて終電で帰れた夜を数える。\n\n結果：締めをやめて、部長が減らしたのは夜中の塩で、後輩が取り戻したのは、終電で帰れる夜だった。\n締めのラーメンは、腹ごしらえじゃなく、後輩を帰さないための、改札の鍵だったのかもしれない。\n\n飲んだあとのラーメン、我慢できる？ コメントで教えて。\n\n出典：厚生労働省 令和5年国民健康・栄養調査 結果の概要（20歳以上の男性の食塩摂取量の平均）、日本人の食事摂取基準（2025年版）の食塩相当量の目標量\n※お店・アプリ・登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '締めのラーメン', '終電', '人体の限界'],
    endStats: [['男性の食塩 1日平均', '10.7g', '2023年 国民健康・栄養調査'], ['国の目標量（成人男性）', '7.5g未満', '日本人の食事摂取基準 2025年版'], ['締めのラーメンの正体', '改札の鍵', 'かもしれない']],
    sources: '厚生労働省 令和5年国民健康・栄養調査／日本人の食事摂取基準（2025年版）<br>※人物・店は架空です',
  },
});
