import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk, rng } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeOji, makeWoman, makeMan, label, pop, makePhone } from '../satire-kit.js';
import { makeSuit, makeSweat, makeDeskIsland, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeZashiki, sitZ, makeJug } from '../scenes/zashiki.js';
import { makeChair } from '../scenes/office.js';

// もしも 若い子がいい と言うおぢのアプリに、同い年しか出なかったら？（男と女のもしも・台本 S176・作り直し 0628）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。0628 もしも男が年下に興味がなかったら？ の冒頭を作り直し（plan/remake.md の22）。
// 飲み会のたびにマッチングアプリを見せて 若い子がいい と言う50代のおぢの画面が、同い年だけになる回。後半で 年下の彼がいい と言っていた50代の女の部長 にも返す
// 数字は使わない（夫婦の年齢差の統計は出さない。50代・1か月は筋の中の数）。実在のマッチングアプリの画面・ロゴ・配色は出さない（架空の画面）
// 20代の後輩（若い女性）は笑われる側にしない（ほっとして席を立つ側）。おぢ・部長の見た目や年齢そのものをばかにしない（叩くのは 若い子がいい と見せびらかすふるまい）。性的にきわどい絵なし

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#3a2e2a', ground: '#5a4a3a' }); hemi.intensity = 1.2;
const OJI = makeOji(rng(7), { shirt: '#6b7a5a', bald: true }); S.add(OJI); const sweatO = makeSweat(); OJI.userData.head.add(sweatO);
const KOUHAI = makeWoman({ shirt: '#f29bbb', hair: '#3a2620' }); S.add(KOUHAI);
const KOUHAI2 = makeMan({ shirt: '#4f6a8f', hair: '#1d1a19' }); S.add(KOUHAI2);
const ONAJI = [makeWoman({ shirt: '#8a6aa8', hair: '#6a6a6a', skin: '#e8c4a5' }), makeWoman({ shirt: '#5a8a7a', hair: '#4a3a30', skin: '#e8c4a5' }), makeWoman({ shirt: '#c8885a', hair: '#7a7a7a', skin: '#e8c4a5' })]; ONAJI.forEach(p => S.add(p));
const BUCHO = makeSuit({ woman: true, jacket: '#5a3a4a', hair: '#5a4a40', glasses: true }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const OJI2 = makeOji(rng(11), { shirt: '#59606e' }); S.add(OJI2);
const BLIND = box(0.46, 0.12, 0.06, mat('#1a1a22')); OJI.userData.head.add(BLIND); BLIND.position.set(0, 0.27, 0.2);
// アプリの画面（架空）。young：20代の顔、same：同い年の顔
function faces(g, w, h, kind) {
  g.fillStyle = '#fbf6f8'; g.fillRect(0, 0, w, h); g.fillStyle = '#e86a8a'; g.fillRect(0, 0, w, 120); g.fillStyle = '#fff'; g.font = '900 56px "Noto Sans CJK JP"'; g.textAlign = 'center'; g.fillText('さがす', w / 2, 82);
  const ages = kind === 'young' ? [23, 25, 24, 27, 22, 26] : [52, 54, 51, 53, 55, 52];
  for (let i = 0; i < 6; i++) { const x = 40 + (i % 2) * 240, y = 150 + Math.floor(i / 2) * 300; g.fillStyle = '#ffffff'; g.fillRect(x, y, 220, 280); g.fillStyle = kind === 'young' ? ['#3a2620', '#c8a070', '#2a1e18'][i % 3] : ['#8a8a8a', '#a8a8a8', '#6a5a50'][i % 3]; g.beginPath(); g.arc(x + 110, y + 100, 62, Math.PI, 0); g.fill(); g.fillStyle = '#f5d3b5'; g.beginPath(); g.arc(x + 110, y + 112, 52, 0, Math.PI * 2); g.fill(); g.fillStyle = '#222'; g.fillRect(x + 88, y + 100, 10, 14); g.fillRect(x + 122, y + 100, 10, 14); g.fillStyle = '#333'; g.font = '900 48px "Noto Sans CJK JP"'; g.fillText(ages[i] + '歳', x + 110, y + 240); }
}
const PH = makePhone({ w: 0.5, h: 1.0 }); S.add(PH.g);
const PH2 = makePhone({ w: 0.36, h: 0.72 }); S.add(PH2.g);
const sparkA = makeSparkles(80, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：飲み会の座敷（原点） ----------
const Z = makeZashiki(S, { x: 0, w: 7.4, d: 6, seats: 3 }); Z.userData.lamp.visible = false;
const SEATS = Z.userData.seats;
const JUGS = [0, 1, 2].map(i => { const j = makeJug({ liquid: i % 2 ? 'oolong' : 'beer' }); j.position.set(-1.0 + i * 0.9, Z.userData.tableY + 0.03, 0.2); S.add(j); return j; });
const wakai = label('若い子がいい', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(wakai);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.42 }); S.add(pa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const hotto = label('ほっ', { w: 384, size: 120, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.42 }); S.add(hotto);
const iine = label('若い子は いいね', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(iine);

// ---------- B：喫茶店（x=50） ----------
const BX = 50;
room({ x: BX, w: 8, d: 6, h: 3.0, wall: '#e8dcc4', floor: '#8a6a48' });
const TBL = makeTable({ w: 1.2, d: 0.8, color: '#b07a48' }); TBL.position.set(BX, 0, -1.0); S.add(TBL);
const CH = [-1, 1].map(s => { const c = makeChair('#6a4a30'); c.position.set(BX + s * 0.95, 0, -1.0); c.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; S.add(c); return c; });
const CUPS = [-1, 1].map(s => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12), mat('#f4f4f2')); c.position.set(BX + s * 0.3, 0.77, -1.0); S.add(c); return c; });
const WIN = box(2.4, 1.2, 0.05, new THREE.MeshBasicMaterial({ color: '#cfe8ff' })); WIN.position.set(BX - 1.5, 1.8, -2.9); S.add(WIN);
const chokin = label('貯金は？', { w: 600, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.7 }); S.add(chokin);
const kenshin = label('健康診断は？', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.85 }); S.add(kenshin);
const buyuuden = label('昔はモテてさ…', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(buyuuden);
const shiran = label('ふーん', { w: 512, size: 100, color: '#555', bg: 'rgba(230,230,230,.97)', sx: 0.55 }); S.add(shiran);
const sugoine = label('すごいね待ち', { w: 800, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(sugoine);
const saki = label('先に帰る', { w: 600, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.65 }); S.add(saki);
const warikan = label('割り勘で 昼のお茶', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.0 }); S.add(warikan);
const mukidashi = label('若さで埋めていた差', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.1 }); S.add(mukidashi);
const mekakushi = label('目隠し', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(mekakushi);
const NUM = ['1人目', '2人目', '3人目'].map(s => { const l = label(s, { w: 512, size: 100, color: '#fff', bg: 'rgba(232,106,138,.97)', sx: 0.55 }); S.add(l); return l; });

// ---------- C：部長の机（x=100） ----------
const CX = 100;
room({ x: CX, w: 8, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const DI = makeDeskIsland(1); DI.position.set(CX, 0, -1.4); S.add(DI);
const toshishita = label('年下の彼がいい', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(toshishita);
const kaji = label('家事はできる？', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(kaji);

const LABELS = [wakai, pa, katamaru, hotto, iine, chokin, kenshin, buyuuden, shiran, sugoine, saki, warikan, mukidashi, mekakushi, ...NUM, toshishita, kaji];
const PEOPLE = [OJI, KOUHAI, KOUHAI2, ...ONAJI, BUCHO, OJI2];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatB.userData.set(0);
  PH.g.visible = false; PH2.g.visible = false; BLIND.visible = false; CUPS.forEach(c => c.visible = true);
  S.background.set('#3a2e2a'); hemi.intensity = 1.2;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
// 座敷：おぢは奥の席（カメラを向く）、後輩は左どなり
function zaHook(standK = 0) {
  sitZ(OJI, SEATS[2]); OJI.userData.arms[0].rotation.set(-1.45, 0, -0.3);
  if (standK <= 0) { sitZ(KOUHAI, SEATS[0]); KOUHAI.rotation.y = 0.5; }
  else { KOUHAI.visible = true; KOUHAI.position.set(SEATS[0].x - 0.4 * standK, 0, SEATS[0].z + 0.1); KOUHAI.rotation.y = lerp(0.5, -1.2, standK); }
  sitZ(KOUHAI2, SEATS[4]); KOUHAI2.rotation.y = -0.4;
}
function phoneAt(kind) { OJI.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); OJI.userData.arms[0].localToWorld(v); PH.g.visible = true; PH.g.position.set(v.x - 0.05, v.y + 0.38, v.z + 0.1); PH.g.rotation.set(-0.1, 0.15, 0); PH.draw(kind, (g, w, h) => faces(g, w, h, kind)); return PH.g.position; }
function hookCam(u = 0) { look(lerp(-0.7, -0.6, u), 1.2, lerp(3.4, 3.1, u), -0.55, 1.75, -1.0, 50); }
function shot0(t) { // 0秒＝サムネ：飲み会の席で 若い子がいい とアプリを見せたおぢの画面から、20代の写真が一斉に消えて、同い年の顔だけが並ぶ
  reset(); lift(0); zaHook(0); const on = t > TP;
  const p = phoneAt(on ? 'same' : 'young');
  say(wakai, t, -1, -0.55, 0.62, -0.2, 0.6);
  if (on) { el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(pa, t, TP, p.x - 0.45, p.y + 0.45, p.z, 0.32); sparkA.init([[p.x, p.y, p.z]], 0.5, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sHotto(t, d) { // スマホを見せられていた20代の後輩が、ほっとして席を立つ。おぢは画面を持ったまま固まる
  reset(); lift(120); const k = ease(clamp((t - d * 0.15) / (d * 0.4))); zaHook(k); phoneAt('same'); sweatO.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.2) say(hotto, t, d * 0.2, SEATS[0].x - 0.1, 1.9, SEATS[0].z + 0.2, 0.34);
  if (t > d * 0.6) say(katamaru, t, d * 0.6, SEATS[2].x + 0.3, 1.75, SEATS[2].z, 0.3);
  lift(0); look(-0.5, 1.5, 3.8, -0.5, 1.3, -1.0, 50);
  return S;
}
function sFuman(t, d) { // 後輩たちの不満から。飲み会のたびに、隣の席で 若い子はいいね
  reset(); lift(120); zaHook(0); OJI.userData.arms[1].rotation.set(-0.6, 0, 0.2); OJI.rotation.y = -0.4; KOUHAI.userData.head.rotation.x = 0.3;
  if (t > d * 0.35) say(iine, t, d * 0.35, -0.2, 1.95, SEATS[2].z, 0.9);
  look(-0.6, 1.6, 3.2, -0.6, 1.0, -1.0, 50);
  return S;
}
function cafe(onna, t) { S.background.set('#e8dcc4'); hemi.intensity = 1.35; OJI.visible = true; OJI.position.set(BX - 0.95, 0, -1.0); OJI.rotation.y = Math.PI / 2; poseSit(OJI); if (onna) { onna.visible = true; onna.position.set(BX + 0.95, 0, -1.0); onna.rotation.y = -Math.PI / 2; poseSit(onna); } }
function cafeCam(u = 0) { look(BX + lerp(0.2, 0.0, u), 1.7, lerp(4.6, 4.3, u), BX, 1.15, -1.0, 50); }
function sDate1(t, d) { // 1人目。同い年の女性とマッチ。最初の質問は、貯金は？健康診断は？
  reset(); lift(120); cafe(ONAJI[0], t); say(NUM[0], t, 0.1, BX, 2.6, -1.6, 0.6);
  if (t > d * 0.45) say(chokin, t, d * 0.45, BX + 0.5, 2.15, -0.9, 0.75);
  if (t > d * 0.7) say(kenshin, t, d * 0.7, BX + 0.4, 1.75, -0.8, 0.9);
  if (t > d * 0.5) sweatO.userData.set(0.8, t);
  cafeCam(ease(clamp(t / d)));
  return S;
}
function sDate2(t, d) { // 2人目。若い子には通じた武勇伝が、ひとことも通じない
  reset(); lift(120); cafe(ONAJI[1], t); say(NUM[1], t, 0.1, BX, 2.6, -1.6, 0.6); OJI.userData.arms.forEach((a, i) => a.rotation.set(-1.2 + Math.sin(t * 6 + i) * 0.3, 0, 0));
  say(buyuuden, t, 0.3, BX - 0.4, 2.15, -0.9, 0.9);
  if (t > d * 0.6) say(shiran, t, d * 0.6, BX + 0.6, 1.75, -0.9, 0.55);
  cafeCam(0.5);
  return S;
}
function sDate3(t, d) { // 3人目。おぢの すごいね待ち の沈黙に、相手が先に帰る
  reset(); lift(120); const k = clamp((t - d * 0.5) / (d * 0.45));
  if (k <= 0) cafe(ONAJI[2], t); else { cafe(null, t); const p = ONAJI[2]; p.visible = true; p.position.set(BX + 0.95 + ease(k) * 1.8, 0, -1.0 + ease(k) * 0.8); p.rotation.y = Math.PI / 2 - 0.4; poseWalk(p, t * 6, 0.6); }
  say(NUM[2], t, 0.1, BX, 2.6, -1.6, 0.6);
  say(sugoine, t, 0.3, BX - 0.4, 2.15, -0.9, 0.9);
  if (k > 0) { say(saki, t, d * 0.5, BX + 0.8, 1.75, -0.6, 0.7); sweatO.userData.set(1, t); }
  cafeCam(0.8);
  return S;
}
function sOjiDake(t, d) { // でも、同い年しか出なくなったのは、おぢだけじゃなかった
  reset(); lift(120); zaHook(0); KOUHAI.visible = false; phoneAt('same');
  const u = ease(clamp(t / d)); look(lerp(-0.5, 0.6, u), 1.6, lerp(2.4, 3.6, u), lerp(-0.6, 0.0, u), 1.2, -1.0, 50);
  return S;
}
function buchoDesk() { S.background.set('#e4e7ec'); hemi.intensity = 1.3; BUCHO.visible = true; BUCHO.position.set(CX, 0, 0.2); BUCHO.rotation.y = 0.25; BUCHO.userData.arms[1].rotation.set(-1.45, 0, 0.1); BUCHO.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); BUCHO.userData.arms[1].localToWorld(v); PH2.g.visible = true; PH2.g.position.set(v.x - 0.05, v.y + 0.25, v.z + 0.12); PH2.g.rotation.set(-0.1, 0.25, 0); }
function sBucho(t, d) { // 年下の彼がいい と言っていた50代の女の部長の画面にも、同い年だけが並ぶ
  reset(); lift(120); buchoDesk(); const on = t > d * 0.5; PH2.draw(on ? 'same' : 'young', (g, w, h) => faces(g, w, h, on ? 'same' : 'young'));
  say(toshishita, t, 0.2, CX - 0.2, 2.45, 0.2, 0.9);
  if (on) { el.flash.style.opacity = t < d * 0.5 + 0.08 ? 0.18 : 0; sweatB.userData.set(0.8, t); }
  look(CX + 0.3, 1.6, 4.0, CX + 0.1, 1.3, 0.2, 50);
  return S;
}
function sKaji(t, d) { // 部長も、同い年の男に 家事はできる？ と聞かれて黙る
  reset(); lift(120); cafe(null, t); OJI.visible = false; BUCHO.visible = true; BUCHO.position.set(BX - 0.95, 0, -1.0); BUCHO.rotation.y = Math.PI / 2; poseSit(BUCHO);
  OJI2.visible = true; OJI2.position.set(BX + 0.95, 0, -1.0); OJI2.rotation.y = -Math.PI / 2; poseSit(OJI2);
  say(kaji, t, 0.3, BX + 0.4, 2.15, -0.9, 0.9);
  if (t > d * 0.55) { say(katamaru, t, d * 0.55, BX - 0.95, 2.1, -1.0, 0.3); sweatB.userData.set(1, t); }
  cafeCam(0.4);
  return S;
}
function sWarikan(t, d) { // 1か月後。おぢは初めて、同い年の女性と、割り勘で、昼のお茶をする
  reset(); lift(120); cafe(ONAJI[0], t); OJI.userData.arms[1].rotation.set(-1.0, 0, 0); ONAJI[0].userData.arms[1].rotation.set(-1.0, 0, 0);
  if (t > d * 0.35) say(warikan, t, d * 0.35, BX, 2.35, -1.2, 0.95);
  setHud('同い年だけのアプリ', '1か月後', 1);
  cafeCam(ease(clamp(t / d)));
  return S;
}
function sMukidashi(t, d) { // 若さで埋めてもらっていた差が、全部むき出しになった
  reset(); lift(120); cafe(ONAJI[0], t); OJI.userData.head.rotation.x = 0.25;
  if (t > d * 0.3) say(mukidashi, t, d * 0.3, BX, 2.35, -1.2, 1.0);
  const u = ease(clamp(t / d)); look(BX - lerp(1.4, 1.8, u), 1.55, lerp(1.4, 1.0, u), BX - 0.9, 1.25, -1.0, 50);
  return S;
}
function sKekka(t, d) { // 結果：年下ばかり選んでいたのは、若い子が好きだったからじゃなく、同い年に比べられたくなかったからだった
  reset(); lift(120); cafe(ONAJI[0], t); OJI.userData.arms[1].rotation.set(-1.0, 0, 0);
  setTop('結果：本当は 同い年に', '比べられたくなかった', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX + lerp(0.2, 0.3, u), 1.6, lerp(3.4, 4.0, u), BX, 1.0, -1.0, 50);
  return S;
}
function sMekakushi(t, d) { // 若い子がいい は、好みの話じゃなく、自分の値段を見ないで済ませるための、目隠しだったのかもしれない
  reset(); lift(120); zaHook(0); KOUHAI.visible = false; OJI.userData.arms[1].rotation.set(-0.3, 0, 0.2);
  say(wakai, t, 0.1, SEATS[2].x, 1.75, SEATS[2].z + 0.3, 0.55);
  if (t > d * 0.4) { BLIND.visible = true; BLIND.scale.set(easeOut(clamp((t - d * 0.4) / 0.3)), 1, 1); }
  if (t > d * 0.68) say(mekakushi, t, d * 0.68, SEATS[2].x - 0.6, 1.75, SEATS[2].z + 0.2, 0.55);
  look(SEATS[2].x, 1.4, 1.6, SEATS[2].x, 1.25, SEATS[2].z, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); zaHook(0); phoneAt('same'); say(wakai, t, -1, -0.55, 0.62, -0.2, 0.6); hookCam(0.6); return S; }

const NARR = { '見せられていた': 'みせられていた', '20代': 'にじゅうだい', '後輩': 'こうはい', '席': 'せき', '立つ': 'たつ', '画面': 'がめん', '持った': 'もった', '固まる': 'かたまる', '後輩たち': 'こうはいたち', '不満': 'ふまん', '飲み会': 'のみかい', '隣': 'となり', '若い子': 'わかいこ', '1人目': 'ひとりめ', '同い年': 'おないどし', '女性': 'じょせい', '最初': 'さいしょ', '質問': 'しつもん', '貯金': 'ちょきん', '健康診断': 'けんこうしんだん', '2人目': 'ふたりめ', '通じた': 'つうじた', '武勇伝': 'ぶゆうでん', '通じない': 'つうじない', '3人目': 'さんにんめ', '待ち': 'まち', '沈黙': 'ちんもく', '相手': 'あいて', '先に': 'さきに', '帰る': 'かえる', '出なくなった': 'でなくなった', '年下': 'としした', '彼': 'かれ', '言っていた': 'いっていた', '50代': 'ごじゅうだい', '女': 'おんな', '部長': 'ぶちょう', '並ぶ': 'ならぶ', '男': 'おとこ', '家事': 'かじ', '聞かれて': 'きかれて', '黙る': 'だまる', '1か月後': 'いっかげつご', '初めて': 'はじめて', '割り勘': 'わりかん', '昼': 'ひる', 'お茶': 'おちゃ', '若さ': 'わかさ', '埋めて': 'うめて', '差': 'さ', '全部': 'ぜんぶ', '結果：': '結果、', '選んでいた': 'えらんでいた', '好き': 'すき', '比べられ': 'くらべられ', '好み': 'このみ', '話': 'はなし', '自分': 'じぶん', '値段': 'ねだん', '見ないで': 'みないで', '済ませる': 'すませる', '目隠し': 'めかくし', '年の差恋愛': 'としのされんあい' };
const P = planTimes([
  ['スマホを見せられていた<br>20代の後輩が、', (t, d) => sHotto(t, 3 * d)],
  ['ほっとして席を立つ。', (t, d) => sHotto(t + d, 3 * d)],
  ['おぢは画面を持ったまま固まる。', (t, d) => sHotto(t + 2 * d, 3 * d)],
  ['後輩たちの不満から。<br>飲み会のたびに、', (t, d) => sFuman(t, 2 * d)],
  ['隣の席で 若い子はいいね。', (t, d) => sFuman(t + d, 2 * d)],
  ['1人目。同い年の女性とマッチ。', (t, d) => sDate1(t, 2 * d)],
  ['最初の質問は、<br>貯金は？健康診断は？', (t, d) => sDate1(t + d, 2 * d)],
  ['2人目。若い子には通じた<br>武勇伝が、ひとことも通じない。', sDate2],
  ['3人目。おぢの すごいね待ち の<br>沈黙に、相手が先に帰る。', sDate3],
  ['でも、同い年しか出なくなったのは、<br>おぢだけじゃなかった。', sOjiDake],
  ['年下の彼がいい と言っていた<br>50代の女の部長の画面にも、', (t, d) => sBucho(t, 2 * d)],
  ['同い年だけが並ぶ。', (t, d) => sBucho(t + d, 2 * d)],
  ['部長も、同い年の男に<br>家事はできる？ と聞かれて黙る。', sKaji],
  ['1か月後。おぢは初めて、<br>同い年の女性と、', (t, d) => sWarikan(t, 2 * d)],
  ['割り勘で、昼のお茶をする。', (t, d) => sWarikan(t + d, 2 * d)],
  ['若さで埋めてもらっていた差が、<br>全部むき出しになった。', sMukidashi],
  ['結果：年下ばかり<br>選んでいたのは、', (t, d) => sKekka(t, 3 * d)],
  ['若い子が好きだったからじゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['同い年に比べられたく<br>なかったからだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['若い子がいい は、<br>好みの話じゃなく、', (t, d) => sMekakushi(t, 3 * d)],
  ['自分の値段を見ないで<br>済ませるための、', (t, d) => sMekakushi(t + d, 3 * d)],
  ['目隠しだったのかもしれない。', (t, d) => sMekakushi(t + 2 * d, 3 * d)],
  ['年の差恋愛、あり？なし？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0772',
    v2: true,
    tt: 'main',
    trial: true,
    remakeOf: '0628',
    hookLine: '飲み会の席で 若い子がいい とアプリを見せたおぢの画面から、20代の写真が一斉に消えて、同い年の顔だけが並ぶ。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '恋愛・人間関係',
    title: 'もしも 若い子がいい と言うおぢのアプリに、同い年しか出なかったら？',
    titleHtml: 'もしも 若い子が<br>いい と言うおぢの<br>アプリに、同い年<br>しか出なかったら？',
    mood: 'mystery', seed: 772, hits: [TP, P.at(9), P.at(16)], risers: [P.at(9)], impacts: [P.at(11, 0.1), P.at(16, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(6, 0.3), 'alarm'], [P.at(8, 0.6), 'whoosh'], [P.at(11, 0.0), 'poof'], [P.at(12, 0.5), 'meter', 0.4]],
    narr: NARR,
    ask: '年の差恋愛、あり？なし？',
    caption: 'もしも 若い子がいい と言うおぢのアプリに、同い年しか出なかったら？\n\nスマホを見せられていた20代の後輩が、ほっとして席を立つ。おぢは画面を持ったまま固まる。\n後輩たちの不満から。飲み会のたびに、隣の席で 若い子はいいね。\n1人目。同い年の女性とマッチ。最初の質問は、貯金は？健康診断は？\n2人目。若い子には通じた武勇伝が、ひとことも通じない。\n3人目。おぢの すごいね待ち の沈黙に、相手が先に帰る。\nでも、同い年しか出なくなったのは、おぢだけじゃなかった。\n年下の彼がいい と言っていた50代の女の部長の画面にも、同い年だけが並ぶ。\n部長も、同い年の男に 家事はできる？ と聞かれて黙る。\n1か月後。おぢは初めて、同い年の女性と、割り勘で、昼のお茶をする。\n若さで埋めてもらっていた差が、全部むき出しになった。\n\n結果：年下ばかり選んでいたのは、若い子が好きだったからじゃなく、同い年に比べられたくなかったからだった。\n若い子がいい は、好みの話じゃなく、自分の値段を見ないで済ませるための、目隠しだったのかもしれない。\n\n年の差恋愛、あり？なし？ コメントで教えて。\n\n※登場する人物・アプリは架空です',
    hashtags: ['もしもラボ', 'もしも', '年の差恋愛', 'マッチングアプリ', '男と女のもしも'],
    endStats: [['アプリに出るのは', '同い年だけ', 'もしもの設定'], ['むき出しになったのは', '若さで埋めていた差', ''], ['若い子がいい の正体', '目隠し', 'かもしれない']],
    sources: '※登場する人物・アプリは架空です',
  },
});
