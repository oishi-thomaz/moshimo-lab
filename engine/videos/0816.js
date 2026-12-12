import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit, makeChair } from '../scenes/office.js';
import { planTimes, makeStairs } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeZashiki, sitZ, makeJug } from '../scenes/zashiki.js';

// もしも日本中の人が、見た目だけ10歳若返ったら？（台本 S233・C ネットの本音（34歳になるのが苦痛）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。34歳の誕生日のケーキのろうそくを吹き消した瞬間、女性の顔が24歳の顔にポンと戻る。
// 数字は使わない（筋の中の 34歳・10歳 だけ）。女性の見た目・年齢を笑わない（叩くのは 年齢で人を決める空気と、いい年して と言う人）。
// 実在のアプリのロゴ・芸能人は出さない（スマホの画面は無地の写真と 加工 のスイッチだけ）

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', PINK = '#ff9ac0';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#2a2230', ground: '#3a3438' });
// 若返り：髪にツヤ・ほおに赤み（顔の作りは同じローポリ。白髪まじり→黒髪、ほうれい線の影→なし）
function ageable(p) { const u = p.userData; const lines = [-1, 1].map(s => { const l = box(0.02, 0.09, 0.01, new THREE.MeshBasicMaterial({ color: '#b88a6a' })); l.position.set(s * 0.11, 0.12, 0.196); u.head.add(l); return l; }); const cheeks = [-1, 1].map(s => { const c = box(0.06, 0.03, 0.01, new THREE.MeshBasicMaterial({ color: '#ff9a9a' })); c.position.set(s * 0.12, 0.19, 0.197); u.head.add(c); return c; }); u.setYoung = (k) => { lines.forEach(l => l.visible = k < 0.5); cheeks.forEach(c => c.visible = k >= 0.5); }; u.setYoung(0); return p; }
// ---------- A：誕生日（原点） ----------
room({ x: 0, w: 8, d: 6, h: 2.8, wall: '#e8d8d0', floor: '#8a6a58' });
const TBL = makeTable({ w: 1.6, d: 0.9, color: '#c9a77a' }); TBL.position.set(0, 0, -1.2); S.add(TBL);
const CAKE = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 18), mat('#fbf6ec')); c.position.y = 0.09; CAKE.add(c); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), mat('#e82a3a')); const a = k * 1.05; b.position.set(Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.15); CAKE.add(b); } } CAKE.position.set(0, 0.76, -1.15); S.add(CAKE);
const CANDLES = []; for (let i = 0; i < 4; i++) { const c = box(0.02, 0.12, 0.02, mat(['#7fc8ff', '#ff9ac0', '#9be86a', '#ffd27a'][i])); c.position.set(-0.09 + i * 0.06, 1.0, -1.15); S.add(c); const f = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffb030' })); f.scale.y = 1.6; f.position.set(-0.09 + i * 0.06, 1.09, -1.15); S.add(f); CANDLES.push(f); }
const candleL = new THREE.PointLight(0xffb060, 4, 3, 1.5); candleL.position.set(0, 1.2, -1.15); S.add(candleL);
const HER = ageable(makeWoman({ shirt: '#c87a9a', hair: '#5a4a44' })); S.add(HER);
const FR = [makeWoman({ shirt: '#7a9ac0', hair: '#2a1a14' }), makeMan({ shirt: '#5a8a6a', hair: '#1d1a19' })]; FR.forEach(p => S.add(p));
const CRACK = FR.map(() => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 10), mat('#ffd84a')); S.add(c); return c; });
const AGE = label('34歳', { w: 384, size: 120, color: '#fff', bg: 'rgba(120,110,130,.96)', sx: 0.42 }); S.add(AGE);
const AGE24 = label('24歳の顔', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.98)', sx: 0.55 }); S.add(AGE24);
const pon = label('ポン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.36 }); S.add(pon);
const spark = makeSparkles(110, 0.035, 0xfff0d0); S.add(spark.points); spark.init([[0, 1.75, -2.0]], 0.35, 0.4);
const KAT = FR.map(() => { const l = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.3 }); S.add(l); return l; });
const kowai = label('34歳になるのが こわい', { w: 1000, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.2 }); S.add(kowai);
const nedan = label('34歳', { w: 384, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.42 }); S.add(nedan);
const seken = label('値札をつけてくる 世間', { w: 1000, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.2 }); S.add(seken);
// ---------- B：街の人（1日目）と居酒屋のカウンター（x=60） ----------
const BX = 60;
flat(30, 12, '#6a6a74', BX, 0); const BW = box(16, 5, 0.2, mat('#8a7a6a')); BW.position.set(BX, 2.5, -6); S.add(BW);
const CROWD = []; for (let i = 0; i < 8; i++) { const p = ageable(i % 2 ? makeWoman({ shirt: ['#a87ab0', '#7a9ac0', '#c8a070', '#8ab08a'][i % 4], hair: '#3a2620' }) : makeMan({ shirt: ['#2f4a7a', '#3f8f6b', '#8a7a5a', '#59606e'][i % 4], hair: '#3a3330' })); S.add(p); CROWD.push(p); }
const juusai = label('一晩で 10歳若く', { w: 900, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.98)', sx: 1.05 }); S.add(juusai);
const CNT = box(5, 1.0, 0.7, mat('#8a5a34')); CNT.position.set(BX, 0.5, -2.2); S.add(CNT);
const STAFF = makeMan({ shirt: '#2a2a30', hair: '#1d1a19' }); S.add(STAFF);
const KAKUNIN = [0, 1, 2].map(() => { const l = label('年齢確認', { w: 512, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.5 }); S.add(l); return l; });
const CARDS = [0, 1, 2].map(() => { const c = box(0.12, 0.08, 0.01, mat('#e8e0c8')); S.add(c); return c; });
// ---------- C：スマホの画面（x=120） ----------
const CX = 120;
flat(20, 12, '#3a3448', CX, 0, -0.8); const CBK = box(16, 8, 0.2, mat('#2e2a3a')); CBK.position.set(CX, 4, -6); S.add(CBK);
const PH = new THREE.Group(); { const b = box(1.6, 3.0, 0.12, mat('#15161c')); PH.add(b); } PH.position.set(CX, 1.8, 0); S.add(PH);
const pc = document.createElement('canvas'); pc.width = 360; pc.height = 680; const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace;
const PSCR = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 2.72), new THREE.MeshBasicMaterial({ map: ptex })); PSCR.position.z = 0.065; PH.add(PSCR);
let pk = ''; function drawApp(on) { const k = String(on); if (k === pk) return; pk = k; const g = pc.getContext('2d'); g.fillStyle = '#fff4f6'; g.fillRect(0, 0, 360, 680); g.fillStyle = '#f2c8d8'; g.fillRect(30, 60, 300, 380); g.fillStyle = '#f1c9a5'; g.fillRect(130, 160, 100, 100); g.fillStyle = '#3a2620'; g.fillRect(122, 140, 116, 36); g.fillStyle = '#222'; g.fillRect(152, 195, 12, 16); g.fillRect(196, 195, 12, 16);
  if (on) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(30, 60, 300, 380); g.fillStyle = '#ffb0c8'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(60 + i * 35, 90 + (i % 3) * 20, 8, 0, Math.PI * 2); g.fill(); } }
  g.fillStyle = '#333'; g.font = '900 34px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'left'; g.fillText('加工', 40, 520); g.fillStyle = on ? '#2ac87a' : '#c8c8cc'; g.beginPath(); g.roundRect(220, 488, 100, 48, 24); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(on ? 296 : 244, 512, 20, 0, Math.PI * 2); g.fill(); ptex.needsUpdate = true; }
const kakou = label('写真の加工が 消える', { w: 1000, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.2 }); S.add(kakou);
// ---------- D：飲み会（x=180） ----------
const DXZ = 180;
const Z = makeZashiki(S, { x: DXZ, w: 7.4, d: 6, seats: 3 }); const SEATS = Z.userData.seats;
const NOMI = [ageable(makeSuit({ old: true, bald: true, jacket: '#2a2e38', glasses: true })), ageable(makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' })), ageable(makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }))]; NOMI.forEach(p => S.add(p));
const NJ = NOMI.map(() => { const j = makeJug({ liquid: 'beer', h: 0.22 }); S.add(j); return j; });
const iitoshi = label('いい年して', { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.75 }); S.add(iitoshi);
const mada = label('まだ言う', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.6 }); S.add(mada);
const kawaranai = label('変わらなかったもの', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(kawaranai);
// ---------- E：面接（x=240） ----------
const EX = 240;
room({ x: EX, w: 8, d: 6, h: 2.8, wall: '#e6e9ee', floor: '#7d8798' });
const DESK = box(1.8, 0.06, 0.8, mat('#c9a77a')); DESK.position.set(EX, 0.74, -1.6); S.add(DESK); const DL = box(1.7, 0.74, 0.05, mat('#8a6a4c')); DL.position.set(EX, 0.37, -1.25); S.add(DL);
const ITV = makeSuit({ old: true, jacket: '#2a2e38', glasses: true, tie: '#3a6ab2' }); S.add(ITV);
const CAND = ageable(makeSuit({ woman: true, jacket: '#2a2e38', hair: '#3a2620' })); S.add(CAND);
const RESUME = new THREE.Group(); { const p = box(0.4, 0.01, 0.55, mat('#fbfbf8')); RESUME.add(p); } RESUME.position.set(EX, 0.78, -1.5); S.add(RESUME);
const rireki = label('履歴書：34歳', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(rireki);
const kaotsuki = label('顔つきが 変わる', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.95 }); S.add(kaotsuki);
const mitame = label('見た目は 24歳', { w: 640, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.98)', sx: 0.8 }); S.add(mitame);
// ---------- F：階段の部長（x=300） ----------
const FX = 300;
flat(20, 12, '#9a9aa2', FX, 0); const ST = makeStairs({ n: 14, w: 2.4 }); ST.position.set(FX, 0, 0); S.add(ST); const FW = box(12, 6, 0.2, mat('#d8d8dc')); FW.position.set(FX, 3, -5); S.add(FW);
const BUCHO = ageable(makeSuit({ old: true, jacket: '#2a2e38', tie: '#8a3a3a' })); S.add(BUCHO);
const koshi = label('腰をさすりながら', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(koshi);
const chiisai = label('34歳です…', { w: 640, size: 90, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.5 }); S.add(chiisai);

const LABELS = [AGE, AGE24, pon, ...KAT, kowai, nedan, seken, juusai, ...KAKUNIN, kakou, iitoshi, mada, kawaranai, rireki, kaotsuki, mitame, koshi, chiisai];
const PEOPLE = [HER, ...FR, ...CROWD, STAFF, ...NOMI, ITV, CAND, BUCHO];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; p.userData.setYoung && p.userData.setYoung(1); });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; CRACK.forEach(c => c.visible = false); CARDS.forEach(c => c.visible = false); NJ.forEach(j => j.visible = false); CANDLES.forEach(c => c.visible = true); candleL.intensity = 4;
  HER.userData.head.children.forEach(() => {}); S.background.set('#2a2230'); S.fog.color.set('#2a2230'); hemi.intensity = 1.2; sun.intensity = 0.6;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
const HAIR_OLD = new THREE.Color('#6a5e58'), HAIR_YOUNG = new THREE.Color('#2a1a14');
function hairOf(p) { return p.userData.head.children.filter(c => c.material && c.material.color && c.position.y > 0.3).map(c => c.material); }
const HER_HAIR = (() => { const s = new Set(); HER.userData.head.children.forEach(c => { if (c.material && c.position.y !== 0.24 && c.geometry && c.geometry.parameters && c.geometry.parameters.width > 0.03 && c.position.y > 0.15 && c.position.z < 0.19) s.add(c.material); }); return [...s]; })();
function herYoung(k) { HER.userData.setYoung(k); HER_HAIR.forEach(m => m.color.copy(HAIR_OLD).lerp(HAIR_YOUNG, clamp(k))); }
function party(t, blow = 0) { HER.visible = true; HER.position.set(0, 0, -2.0); poseSit(HER); HER.userData.arms.forEach(a => a.rotation.x = -1.0); HER.userData.head.rotation.x = 0.25 * blow;
  FR.forEach((p, i) => { p.visible = true; p.position.set(i ? 1.2 : -1.2, 0, -1.3); p.rotation.y = i ? -1.1 : 1.1; p.userData.arms[1].rotation.set(-1.5, 0, 0); p.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.08); p.userData.arms[1].localToWorld(v); CRACK[i].visible = true; CRACK[i].position.copy(v); CRACK[i].rotation.x = -1.2; }); }
function pCam(u = 0) { look(lerp(0.3, 0.1, u), 2.05, lerp(2.4, 2.1, u), 0, 1.55, -1.7, 52); }
function shot0(t) { // 0秒＝サムネ：34歳の誕生日のケーキのろうそくを吹き消した瞬間、女性の顔が24歳の顔にポンと戻る
  reset(); lift(0); party(t, t < TP ? 1 : 0); const k = t > TP ? 1 : 0; herYoung(k); CANDLES.forEach(c => c.visible = !k); candleL.intensity = k ? 0 : 4;
  if (!k) say(AGE, t, -1, 0, 1.88, -2.0, 0.4); else { say(AGE24, t, TP, 0, 1.9, -2.0, 0.55); say(pon, t, TP, 0.45, 1.65, -1.9, 0.3); if (t < TP + 0.6) spark.set(clamp((t - TP) / 0.6)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  pCam(ease(clamp(t / 3)) * 0.4); return S;
}
function sKatamaru(t, d) { // 祝っていた友だちが、クラッカーを持ったまま固まる
  reset(); lift(220); party(t); herYoung(1); CANDLES.forEach(c => c.visible = false); candleL.intensity = 0; FR.forEach((p, i) => { p.userData.head.rotation.y = (i ? 0.5 : -0.5); if (t > d * 0.4) say(KAT[i], t, d * 0.4, p.position.x, 1.85, p.position.z, 0.3); });
  look(0, 2.2, 3.0, 0, 1.2, -1.5, 52); return S;
}
function sKowai(t, d) { // ネットの本音から。34歳になるのが、こわい
  reset(); lift(220); party(t); herYoung(0); say(AGE, t, -1, 0, 2.0, -2.0, 0.4); if (t > 0.3) say(kowai, t, 0.3, 0, 2.35, -1.8, 1.15);
  pCam(0.6); return S;
}
function crowd(t, young = 1) { CROWD.forEach((p, i) => { p.visible = true; p.position.set(BX - 3.2 + (i % 4) * 2.1 + (i > 3 ? 1 : 0), 0, -1.8 + (i > 3 ? 1.4 : 0)); p.rotation.y = (i % 3 - 1) * 0.3; p.userData.setYoung(young); }); }
function sDay1(t, d) { // 1日目。日本中の人の見た目が、一晩で10歳若くなる
  reset(); lift(220); S.background.set('#c8d4e0'); const k = t > d * 0.35 ? 1 : 0; crowd(t, k); if (k && t < d * 0.35 + 0.6) spark.set(clamp((t - d * 0.35) / 0.6));
  if (k) say(juusai, t, d * 0.35, BX, 2.55, -1.2, 1.05); setHud('見た目だけ 10歳若返る', '1日目', 1);
  look(BX, 2.2, 5.6, BX, 1.2, -1.2, 50); return S;
}
function sKakunin(t, d) { // 1週間後。居酒屋で、全員が年齢確認される
  reset(); lift(220); S.background.set('#2a2230'); STAFF.visible = true; STAFF.position.set(BX, 0, -2.9);
  [0, 1, 2].forEach(i => { const p = CROWD[i * 2 + (i === 1 ? 1 : 0)]; p.visible = true; p.position.set(BX - 1.5 + i * 1.5, 0, -1.4); p.rotation.y = Math.PI; p.userData.arms[1].rotation.set(-1.3, 0, 0); p.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, -0.06); p.userData.arms[1].localToWorld(v); p.rotation.y = Math.PI; CARDS[i].visible = t > 0.3 + i * 0.3; CARDS[i].position.copy(v); if (t > 0.3 + i * 0.3) say(KAKUNIN[i], t, 0.3 + i * 0.3, p.position.x, 2.2, p.position.z, 0.48); });
  setHud('見た目だけ 10歳若返る', '1週間後', 1); STAFF.position.set(BX + 2.2, 0, -2.9); STAFF.rotation.y = -0.6; look(BX + 0.6, 2.1, -4.6, BX, 1.4, -1.4, 50); return S;
}
function sApp(t, d) { // 2週間後。マッチングアプリから、写真の加工が消える
  reset(); lift(240); S.background.set('#2e2a3a'); hemi.intensity = 1.2; drawApp(t < d * 0.4); if (t > d * 0.5) say(kakou, t, d * 0.5, CX, 3.1, 0.3, 1.2);
  setHud('見た目だけ 10歳若返る', '2週間後', 1); look(CX, 1.9, 5.6, CX, 1.9, 0, 50); return S;
}
function nomikai(t) { NOMI.forEach((p, i) => { const s = SEATS[i * 2]; sitZ(p, s); p.userData.arms[0].rotation.x = -1.3; p.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.05); p.userData.arms[0].localToWorld(v); NJ[i].visible = true; NJ[i].position.set(v.x, v.y - 0.12, v.z); }); }
function sKawaranai(t, d) { // でも、見た目が若くなっても、変わらなかったものがある
  reset(); lift(220); nomikai(t); if (t > 0.3) say(kawaranai, t, 0.3, DXZ, 2.05, -1.2, 1.05); look(DXZ, 2.0, 3.8, DXZ, 1.0, -0.9, 50); return S;
}
function sIitoshi(t, d) { // 飲み会で いい年して と言う人は、まだ言う
  reset(); lift(220); nomikai(t); NOMI[0].userData.arms[1].rotation.set(-1.4, 0, 0.2); say(iitoshi, t, 0.3, SEATS[0].x + 0.5, 1.75, SEATS[0].z, 0.7); if (t > d * 0.5) say(mada, t, d * 0.5, DXZ + 0.4, 2.1, -1.2, 0.55);
  look(DXZ, 2.0, 3.8, DXZ, 1.0, -0.9, 50); return S;
}
function sMensetsu(t, d) { // 見た目は24歳なのに、34歳 と書いた履歴書だけで、面接官の顔つきが変わる
  reset(); lift(220); S.background.set('#e6e9ee'); ITV.visible = true; ITV.position.set(EX, 0, -2.3); poseSit(ITV); ITV.userData.arms.forEach(a => a.rotation.x = -1.2); const k = t > d * 0.55 ? 1 : 0; ITV.userData.head.rotation.x = k ? 0.35 : 0; ITV.userData.head.rotation.z = k ? 0.15 : 0;
  CAND.visible = true; CAND.position.set(EX + 0.2, 0, -0.5); CAND.rotation.y = Math.PI; poseSit(CAND); CAND.userData.setYoung(1);
  say(mitame, t, 0.2, EX + 1.1, 2.05, -0.4, 0.7); if (t > d * 0.3) say(rireki, t, d * 0.3, EX - 1.0, 0.95, -1.2, 0.8); if (k) say(kaotsuki, t, d * 0.55, EX, 2.1, -2.3, 0.9);
  look(EX + 2.6, 2.2, 2.4, EX, 1.25, -1.4, 50); return S;
}
function sKoshi(t, d) { // 若く見える部長も、腰をさすりながら、階段を上る
  reset(); lift(200); S.background.set('#d8d8dc'); const s = clamp(t / d) * 5; const [y, z] = ST.userData.at(s + 1); BUCHO.visible = true; BUCHO.position.set(FX, y, z); BUCHO.rotation.y = Math.PI; BUCHO.rotation.x = 0.25; BUCHO.userData.arms[0].rotation.set(0.6, 0, 0.5); BUCHO.userData.arms[1].rotation.set(0.6, 0, -0.5);
  const ph = t * 3; BUCHO.userData.legs[0].rotation.x = -Math.max(0, Math.sin(ph)) * 0.6; BUCHO.userData.legs[1].rotation.x = -Math.max(0, -Math.sin(ph)) * 0.6;
  if (t > d * 0.4) say(koshi, t, d * 0.4, FX + 0.4, y + 2.2, z, 1.0);
  look(FX + 3.2, y + 2.4, z + 4.8, FX, y + 1.0, z - 0.4, 52); return S;
}
function sChiisai(t, d) { // 1か月後。34歳の女性が、年齢を言うときだけ、少し声が小さくなる
  reset(); lift(220); S.background.set('#e6e9ee'); ITV.visible = true; ITV.position.set(EX, 0, -2.3); poseSit(ITV); CAND.visible = true; CAND.position.set(EX + 0.2, 0, -0.5); CAND.rotation.y = Math.PI; poseSit(CAND); CAND.userData.head.rotation.x = 0.3;
  if (t > d * 0.4) say(chiisai, t, d * 0.4, EX + 0.6, 1.65, -0.6, 0.42); setHud('見た目だけ 10歳若返る', '1か月後', 1);
  look(EX + 2.6, 2.0, 2.0, EX + 0.1, 1.15, -1.0, 50); return S;
}
function sKekka(t, d) { // 結果：見た目が10歳若返っても、年齢で人を決める空気は、1歳も若返らなかった
  reset(); lift(220); S.background.set('#c8d4e0'); crowd(t, 1); setTop('結果：見た目は10歳若返っても', '空気は1歳も若返らない', fade(t, 0.3, d, 0.25), GOLD);
  look(BX, 2.2, 5.6, BX, 1.2, -1.2, 50); return S;
}
function sSeken(t, d) { // こわかったのは、年をとることじゃなく、年齢で値札をつけてくる世間のほうだった
  reset(); lift(220); party(t); herYoung(1); CANDLES.forEach(c => c.visible = false); candleL.intensity = 0; say(nedan, t, 0.4, 0, 2.0, -2.0, 0.42); nedan.material.rotation = 0.2; if (t > d * 0.55) say(seken, t, d * 0.55, 0, 2.4, -1.8, 1.15);
  pCam(0.6); return S;
}
function sAsk(t) { reset(); lift(150); party(t); herYoung(1); CANDLES.forEach(c => c.visible = false); candleL.intensity = 0; say(AGE24, t, -1, 0, 2.05, -2.0, 0.55); pCam(0.4); return S; }

const NARR = {
  '祝って': 'いわって', '友だち': 'ともだち', '持った': 'もった', '固まる': 'かたまる', '本音': 'ほんね', '34歳': 'さんじゅうよんさい', '1日目': 'いちにちめ', '日本中': 'にっぽんじゅう', '人': 'ひと',
  '見た目': 'みため', '一晩': 'ひとばん', '10歳': 'じゅっさい', '若く': 'わかく', '1週間後': 'いっしゅうかんご', '居酒屋': 'いざかや', '全員': 'ぜんいん', '年齢確認': 'ねんれいかくにん', '2週間後': 'にしゅうかんご',
  '写真': 'しゃしん', '加工': 'かこう', '消える': 'きえる', '変わらなかった': 'かわらなかった', '飲み会': 'のみかい', '年': 'とし', '言う': 'いう', '24歳': 'にじゅうよんさい', '書いた': 'かいた', '履歴書': 'りれきしょ',
  '面接官': 'めんせつかん', '顔つき': 'かおつき', '変わる': 'かわる', '若く見える': 'わかくみえる', '部長': 'ぶちょう', '腰': 'こし', '階段': 'かいだん', '上る': 'のぼる', '1か月後': 'いっかげつご', '女性': 'じょせい',
  '年齢': 'ねんれい', '少し': 'すこし', '声': 'こえ', '小さく': 'ちいさく', '結果：': '結果、', '結果': 'けっか', '若返っても': 'わかがえっても', '決める': 'きめる', '空気': 'くうき', '1歳': 'いっさい', '若返らなかった': 'わかがえらなかった',
  '値札': 'ねふだ', '世間': 'せけん', '平気': 'へいき',
};
const P = planTimes([
  ['祝っていた友だちが、<br>クラッカーを持ったまま固まる。', sKatamaru],
  ['ネットの本音から。<br>34歳になるのが、こわい。', sKowai],
  ['1日目。日本中の人の見た目が、<br>一晩で10歳若くなる。', sDay1],
  ['1週間後。居酒屋で、<br>全員が年齢確認される。', sKakunin],
  ['2週間後。マッチングアプリから、<br>写真の加工が消える。', sApp],
  ['でも、見た目が若くなっても、<br>変わらなかったものがある。', sKawaranai],
  ['飲み会で いい年して と<br>言う人は、まだ言う。', sIitoshi],
  ['見た目は24歳なのに、<br>34歳 と書いた履歴書だけで、', (t, d) => sMensetsu(t, d + 2.6)],
  ['面接官の顔つきが変わる。', (t, d) => sMensetsu(t + 2.6, d + 2.6)],
  ['若く見える部長も、<br>腰をさすりながら、', (t, d) => sKoshi(t, d + 1.6)],
  ['階段を上る。', (t, d) => sKoshi(t + 1.6, d + 1.6)],
  ['1か月後。34歳の女性が、<br>年齢を言うときだけ、', (t, d) => sChiisai(t, 2 * d)],
  ['少し声が小さくなる。', (t, d) => sChiisai(t + d, 2 * d)],
  ['結果：見た目が10歳若返っても、<br>年齢で人を決める空気は、', (t, d) => sKekka(t, 2 * d)],
  ['1歳も若返らなかった。', (t, d) => sKekka(t + d, 2 * d)],
  ['こわかったのは、<br>年をとることじゃなく、', (t, d) => sSeken(t, 2 * d)],
  ['年齢で値札をつけてくる<br>世間のほうだった。', (t, d) => sSeken(t + d, 2 * d)],
  ['年齢を言うの、イヤ？ 平気？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0816',
    v2: true,
    tt: 'main',
    hookLine: '34歳の誕生日のケーキのろうそくを吹き消した瞬間、女性の顔が24歳の顔にポンと戻る。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中の人が、見た目だけ10歳若返ったら？',
    titleHtml: 'もしも日本中の人が、<br>見た目だけ<br>10歳若返ったら？',
    mood: 'mystery', seed: 816, hits: [TP, P.at(6, 0.1), P.at(8, 0.1)], risers: [P.at(5)], impacts: [P.at(8, 0.2), P.at(12, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(2, 0.6), 'poof'], [P.at(5, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '年齢を言うの、イヤ？ 平気？',
    caption: 'もしも日本中の人が、見た目だけ10歳若返ったら？\n\n34歳の誕生日のケーキのろうそくを吹き消した瞬間、女性の顔が24歳の顔にポンと戻る。\nネットの本音。34歳になるのが、こわい。\n1日目。日本中の人の見た目が、一晩で10歳若くなる。\n1週間後。居酒屋で、全員が年齢確認される。\n2週間後。マッチングアプリから、写真の加工が消える。\n\nでも、見た目が若くなっても、変わらなかったものがある。\n飲み会で いい年して と言う人は、まだ言う。\n見た目は24歳なのに、34歳 と書いた履歴書だけで、面接官の顔つきが変わる。\n若く見える部長も、腰をさすりながら、階段を上る。\n\n結果：見た目が10歳若返っても、年齢で人を決める空気は、1歳も若返らなかった。\nこわかったのは、年をとることじゃなく、年齢で値札をつけてくる世間のほうだった。\n\n年齢を気にしている友だちに送って。気にしてるのは世間のほう。\n\n年齢を言うの、イヤ？ 平気？ コメントで教えて。\n\n※人物・アプリは架空です',
    hashtags: ['もしもラボ', 'もしも', '年齢', 'アラサー', '大人の本音'],
    endStats: [['見た目', '10歳若返った', '日本中の全員'], ['いい年して と言う人', 'まだ言う', '飲み会'], ['年齢で人を決める空気', '1歳も若返らない', '結果']],
    sources: '※人物・アプリは架空です<br>（数字は筋の中の 34歳・10歳 だけ）',
  },
});
