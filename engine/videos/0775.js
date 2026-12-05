import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { label, pop, makePhone } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear, poseSit, posePoint } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeKotatsu, makePot, makeSteam } from '../scenes/home.js';
import { makeZashiki, sitZ, makeJug } from '../scenes/zashiki.js';

// もしも 強制参加の飲み会の会費を、1年ぜんぶ貯金したら？（お財布のもしも・台本 S179）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。月に2回 全員参加な と飲み会を開いて会費5,000円を集める部長の前で、会費の封筒が若手の貯金箱に変わる回。
// 後半で 断れないと言いながら毎回2軒目まで付き合って点数を稼ぐ中堅 にも返す（12月公開の忘年会シーズン）
// 数字：5,000円・月2回 は筋の中の条件（画面に 1回5,000円・月2回なら（単純計算） と出す。世間の平均だとは言わない）
//   5,000×2×12＝120,000円（単純計算）。飲み会の参加率・会費の調査の数字は出さない
// 実在の居酒屋チェーン・お酒の銘柄・ロゴは出さない。一気・酔いつぶれる絵はなし（0753 と分ける）。若手は笑わない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#3a2e2a', ground: '#5a4a3a' }); hemi.intensity = 1.2;
const BUCHO = makeSuit({ old: true, bald: true, jacket: '#3a3f4e', tie: '#8a6a3a' }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const WAKA = makeSuit({ woman: true, jacket: '#3a6a8a', hair: '#3a2620' }); S.add(WAKA); const sweatW = makeSweat(); WAKA.userData.head.add(sweatW);
const WAKA2 = makeSuit({ jacket: '#4a4a5a', tie: '#3a8a5a' }); S.add(WAKA2);
const WAKA3 = makeSuit({ woman: true, jacket: '#5a4a5a', hair: '#2a1e18' }); S.add(WAKA3);
const CHUKEN = makeSuit({ jacket: '#2e3442', tie: '#b23a3a', glasses: true }); S.add(CHUKEN); const sweatC = makeSweat(); CHUKEN.userData.head.add(sweatC);
function makePig(color = '#f4a0b8') {
  const g = new THREE.Group(); const M = mat(color);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), M); body.scale.set(1.25, 1, 1); body.position.y = 0.32; g.add(body);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12), mat('#e88aa4')); snout.rotation.z = Math.PI / 2; snout.position.set(0.39, 0.33, 0); g.add(snout);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 6), M); e.position.set(0.22, 0.6, s * 0.12); g.add(e); const ey = box(0.03, 0.04, 0.02, mat('#1a1a1e')); ey.position.set(0.33, 0.42, s * 0.1); ey.rotation.y = Math.PI / 2; g.add(ey); }
  for (const [x, z] of [[-0.18, -0.14], [-0.18, 0.14], [0.18, -0.14], [0.18, 0.14]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 8), M); l.position.set(x, 0.05, z); g.add(l); }
  const slot = box(0.16, 0.02, 0.03, mat('#3a2a2a')); slot.position.set(0, 0.62, 0); g.add(slot);
  return g;
}
const PIG = makePig(); S.add(PIG);
const COINS = []; for (let i = 0; i < 8; i++) { const c = box(0.2, 0.01, 0.1, mat(i % 2 ? '#c8b89a' : '#d8ccb0')); S.add(c); COINS.push(c); } // お札
const ENV = new THREE.Group(); { const e = box(0.24, 0.14, 0.02, mat('#f4f0e4')); ENV.add(e); const t = label('会費', { w: 256, h: 128, size: 80, color: '#c8242c', sx: 0.14 }); t.position.z = 0.02; ENV.add(t); } S.add(ENV);
const sparkA = makeSparkles(90, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：居酒屋の座敷（原点） ----------
const Z = makeZashiki(S, { x: 0, w: 7.4, d: 6, seats: 3 });
const SEATS = Z.userData.seats; Z.userData.lamp.visible = false;
const JUGS = [0, 1, 2, 3].map(i => { const j = makeJug({ liquid: i % 2 ? 'oolong' : 'beer' }); j.position.set(-1.1 + i * 0.75, Z.userData.tableY + 0.03, (i % 2 ? 0.25 : -0.25)); S.add(j); return j; });
const zenin = label('全員参加な', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(zenin);
const charin = label('チャリン', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.55 }); S.add(charin);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const tsuki2 = label('月に2回', { w: 640, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.75 }); S.add(tsuki2);
const kaihi = label('会費 5,000円', { w: 800, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.95 }); S.add(kaihi);

// ---------- B：若手の部屋（x=50） ----------
const BX = 50;
room({ x: BX, w: 8, d: 6, h: 3.0, wall: '#efe6d6', floor: '#b48a5e' });
const TABLE = box(1.2, 0.06, 0.7, mat('#c9a77a')); TABLE.position.set(BX, 0.45, -1.0); S.add(TABLE);
for (const [x, z] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]]) { const l = box(0.06, 0.45, 0.06, mat('#8a6a48')); l.position.set(BX + x, 0.225, -1.0 + z); S.add(l); }
const KOTA = makeKotatsu({ futon: '#c0504a' }); KOTA.position.set(BX + 2.5, 0, -1.0); S.add(KOTA);
const POT = makePot('#3b3f47'); POT.position.set(BX + 2.5, 0.48, -1.0); S.add(POT); POT.userData.lid.visible = false;
const STEAM = makeSteam(8, { w: 0.4, d: 0.3, h: 0.8 }); STEAM.position.set(BX + 2.5, 0.7, -1.0); S.add(STEAM);
const PHONE = makePhone({ w: 0.36, h: 0.72 }); S.add(PHONE.g);
const ryoute = label('両手で 抱えるほど', { w: 900, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.05 }); S.add(ryoute);
const ichiman = label('＋1万円', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.55 }); S.add(ichiman);
const ienabe = label('忘年会の夜は 家で鍋', { w: 1000, size: 92, color: '#fff', bg: 'rgba(192,80,74,.97)', sx: 1.15 }); S.add(ienabe);

// ---------- C：単純計算（x=100） ----------
const DX = 100;
flat(30, 20, '#2c3446', DX, -2);
const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const BARS = []; for (let i = 0; i < 12; i++) { const b = box(0.18, 1, 0.3, mat(i % 2 ? '#e8a0b8' : '#f4b8c8')); S.add(b); BARS.push(b); }
const tanjun = label('1回5,000円・月2回なら（単純計算）', { w: 1300, size: 84, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 1.7 }); S.add(tanjun);
const total = label('', { w: 900, size: 110, color: GOLD, stroke: 14, strokeColor: '#1a1a22', sx: 1.2 }); total.material.depthTest = false; total.renderOrder = 9; S.add(total);

// ---------- D：ひとりのカウンター（x=150） ----------
const CX = 150;
room({ x: CX, w: 8, d: 9, h: 3.0, wall: '#4a3a30', floor: '#3a2e26' });
const COUNTER = box(5, 1.0, 0.7, mat('#8a5a34')); COUNTER.position.set(CX, 0.5, -1.4); S.add(COUNTER);
const CTOP = box(5.1, 0.06, 0.8, mat('#b07a48')); CTOP.position.set(CX, 1.03, -1.4); S.add(CTOP);
const SHELF = box(4.4, 0.06, 0.3, mat('#6a4a30')); SHELF.position.set(CX, 2.0, -4.3); S.add(SHELF);
for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.36, 10), mat(['#4a7a5a', '#8a5a2a', '#e8e0c8'][i % 3])); b.position.set(CX - 1.8 + i * 0.45, 2.21, -4.3); S.add(b); }
const STOOLS = [-1.2, -0.4, 0.4, 1.2].map(x => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14), mat('#c0504a')); s.position.y = 0.72; g.add(s); const p = box(0.06, 0.7, 0.06, mat('#8a8f99')); p.position.y = 0.35; g.add(p); g.position.set(CX + x, 0, -0.75); S.add(g); return g; });
const CJUG = makeJug({ liquid: 'beer' }); CJUG.position.set(CX - 0.4, 1.06, -1.25); S.add(CJUG);
const hitori = label('集める相手が いない', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.15 }); S.add(hitori);
const aiseki = label('相席料', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(aiseki);
const kara = label('空席', { w: 384, size: 100, color: '#fff', bg: 'rgba(90,96,110,.95)', sx: 0.42 }); S.add(kara);

// ---------- E：夜の駅前（x=200） ----------
const EX = 200;
flat(24, 16, '#4a4e58', EX, -2);
const EKI = box(8, 3.4, 1.2, mat('#5a6070')); EKI.position.set(EX, 1.7, -4.5); S.add(EKI);
const EKIWIN = box(5, 1.0, 0.05, new THREE.MeshBasicMaterial({ color: '#ffe0a0' })); EKIWIN.position.set(EX, 1.4, -3.88); S.add(EKIWIN);
const ekisign = label('もしも台駅', { w: 800, size: 100, color: '#fff', bg: 'rgba(40,60,110,.97)', sx: 1.3 }); S.add(ekisign);
const nikenme = label('2軒目は…？', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(nikenme);
const yoyaku = label('旅行 予約完了', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.05 }); S.add(yoyaku);

const LABELS = [zenin, charin, katamaru, tsuki2, kaihi, ryoute, ichiman, ienabe, tanjun, total, hitori, aiseki, kara, ekisign, nikenme, yoyaku];
const PEOPLE = [BUCHO, WAKA, WAKA2, WAKA3, CHUKEN];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; [sweatB, sweatW, sweatC].forEach(s => s.userData.set(0));
  [PIG, ENV, PHONE.g, ...COINS, ...BARS].forEach(o => o.visible = false); PIG.scale.setScalar(1); PIG.rotation.set(0, 0, 0); STEAM.userData.set(0);
  S.background.set('#3a2e2a'); hemi.intensity = 1.2;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function handPos(p, i = 1, off = [0, -0.66, 0.1]) { p.updateMatrixWorld(); const v = new THREE.Vector3(...off); p.userData.arms[i].localToWorld(v); return v; }
function billDrop(t, t0, n = 2, s = 1) { for (let i = 0; i < n; i++) { const c = COINS[i]; const u = clamp((t - t0 - i * 0.2) / 0.45); if (u <= 0 || u >= 1) continue; c.visible = true; c.position.set(PIG.position.x, PIG.position.y + (0.62 + (1 - u) * 0.8) * s, PIG.position.z); c.rotation.set(0, u * 3, Math.PI / 2 * 0.0); } }
const TP = 0.35;
// 座敷：部長は座卓の奥に立つ。若手は右から封筒を差し出す
function zaHook() {
  BUCHO.visible = true; BUCHO.position.set(-0.35, 0, -1.55); BUCHO.rotation.y = 0.5; BUCHO.userData.arms[1].rotation.set(-1.3, 0, 0.2);
  WAKA.visible = true; WAKA.position.set(0.85, 0, -1.25); WAKA.rotation.y = -Math.PI / 2 - 0.25; WAKA.userData.arms[1].rotation.set(-1.25, 0, 0);
  }
function hookCam(u = 0) { look(lerp(0.35, 0.25, u), 1.5, lerp(3.5, 3.2, u), 0.2, 2.1, -1.4, 50); }
function shot0(t) { // 0秒＝サムネ：12月の居酒屋で、部長が 全員参加な と集めた会費の封筒が、チャリンと若手の貯金箱に変わる
  reset(); lift(0); zaHook();
  const v = handPos(WAKA); const on = t > TP;
  say(zenin, t, -1, -0.3, 0.95, -1.0, 0.75);
  if (!on) { ENV.visible = true; ENV.position.set(v.x - 0.05, v.y + 0.05, v.z); ENV.rotation.y = 0.3; }
  else { PIG.visible = true; PIG.position.set(v.x - 0.02, v.y - 0.12, v.z); PIG.rotation.y = -0.4; PIG.scale.setScalar(0.5 * easeOut(clamp((t - TP) / 0.25))); sparkA.init([[v.x, v.y + 0.15, v.z]], 0.35, 0.5); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(charin, t, TP, v.x + 0.3, v.y + 0.5, v.z, 0.4); billDrop(t, TP + 0.1, 2, 0.5); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 封筒を受け取ろうとした部長の手が、空中で止まって固まる
  reset(); lift(120); zaHook(); const v = handPos(WAKA); PIG.visible = true; PIG.position.set(v.x - 0.02, v.y - 0.12, v.z); PIG.rotation.y = -0.4; PIG.scale.setScalar(0.5);
  BUCHO.userData.arms[1].rotation.set(-1.3 + Math.sin(t * 30) * 0.02, 0, 0.2); sweatB.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.4) say(katamaru, t, d * 0.4, -0.45, 2.45, -1.4, 0.32);
  const u = ease(clamp(t / d)); look(lerp(0.9, 0.7, u), 1.8, lerp(1.6, 1.4, u), -0.3, 1.55, -1.5, 50);
  return S;
}
function sFuman(t, d) { // 若手たちの不満から。月に2回、断れない飲み会。会費は毎回5,000円
  reset(); lift(150); sitZ(WAKA, SEATS[0]); sitZ(WAKA2, SEATS[2]); sitZ(WAKA3, SEATS[4]);
  BUCHO.visible = true; BUCHO.position.set(2.45, 0, -0.3); BUCHO.rotation.y = -Math.PI / 2; posePoint(BUCHO, 0.8);
  [WAKA, WAKA2, WAKA3].forEach(p => p.userData.head.rotation.x = 0.25);
  say(tsuki2, t, 0.15, -0.1, 1.8, -0.95, 0.65);
  if (t > d * 0.5) say(kaihi, t, d * 0.5, 0.5, 1.35, -0.95, 0.8);
  look(0.3, 1.9, 3.6, 0.3, 1.0, -0.6, 50);
  return S;
}
function homeBg() { S.background.set('#efe6d6'); hemi.intensity = 1.35; }
function pigOnTable(sc = 0.8) { PIG.visible = true; PIG.position.set(BX - 0.15, 0.48, -1.0); PIG.rotation.y = -Math.PI / 2 + 0.6; PIG.scale.setScalar(sc); }
function sMonth1(t, d) { // 1か月目。若手の貯金箱に、1万円がチャリン
  reset(); lift(150); homeBg(); pigOnTable(0.8); billDrop(t, d * 0.3, 2, 0.8);
  if (t > d * 0.4) say(ichiman, t, d * 0.4, BX - 0.15, 1.35, -1.0, 0.4);
  setHud('会費を貯金', '1か月目', 1);
  const u = ease(clamp(t / d)); look(BX + 0.25, lerp(1.45, 1.35, u), lerp(1.6, 1.4, u), BX - 0.15, 0.95, -1.0, 50);
  return S;
}
function sHalf(t, d) { // 半年後。貯金箱が、両手で抱えるほど重くなる
  reset(); lift(150); homeBg(); WAKA.visible = true; WAKA.position.set(BX + 0.2, 0, -0.6); WAKA.rotation.y = 0.2;
  WAKA.userData.arms[0].rotation.set(-1.1, 0, -0.25); WAKA.userData.arms[1].rotation.set(-1.1, 0, 0.25); sweatW.userData.set(1, t);
  const a = handPos(WAKA, 0, [0, -0.6, 0.25]), b = handPos(WAKA, 1, [0, -0.6, 0.25]);
  PIG.visible = true; PIG.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.2 + Math.sin(t * 9) * 0.01, (a.z + b.z) / 2 + 0.05); PIG.rotation.y = -Math.PI / 2 + 0.4; PIG.scale.setScalar(1.3);
  if (t > d * 0.4) say(ryoute, t, d * 0.4, BX + 0.2, 2.45, -0.8, 0.9);
  setHud('会費を貯金', '半年後', 1);
  look(BX + 0.6, 1.7, 2.6, BX + 0.2, 1.3, -0.6, 50);
  return S;
}
function nabe(t, who = [WAKA, WAKA2]) { STEAM.userData.set(1, t); who.forEach((p, i) => { p.visible = true; p.position.set(BX + 2.5 + (i ? 0.85 : -0.85), 0.0, -1.0); p.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; poseSit(p); p.position.y = -0.55; p.userData.legs.forEach(l => l.rotation.x = -Math.PI / 2); p.userData.arms[1].rotation.set(-1.0 - Math.max(0, Math.sin(t * 2 + i * 2)) * 0.3, 0, 0); }); }
function sNabe(t, d) { // 12月。忘年会の夜、若手は家で、鍋をかこむ
  reset(); lift(150); S.background.set('#2a2838'); hemi.intensity = 1.1; nabe(t);
  if (t > d * 0.35) say(ienabe, t, d * 0.35, BX + 2.5, 1.75, -1.3, 0.95);
  setHud('会費を貯金', '12月', 1);
  const u = ease(clamp(t / d)); look(BX + 2.5 + lerp(0.2, 0.0, u), 1.9, lerp(2.9, 2.6, u), BX + 2.5, 0.9, -1.0, 50);
  return S;
}
function sIkura(t, d) { // でも、1年でいくらになるのか
  reset(); lift(150); homeBg(); pigOnTable(1.4); const u = ease(clamp(t / d));
  look(BX - 0.15 + lerp(0.6, 0.25, u), lerp(1.3, 1.1, u), lerp(0.4, -0.2, u), BX - 0.15, 0.85, -1.0, 50);
  return S;
}
function bars(k) { BARS.forEach((b, i) => { const u = clamp(k * 12 - i); b.visible = u > 0; const h = 0.12 * (i + 1) * easeOut(u); b.scale.y = Math.max(0.01, h); b.position.set(DX - 1.32 + i * 0.24, h / 2, 0); }); }
function sNen(t, d) { // 1回5,000円・月2回なら、1年で12万円（単純計算）
  reset(); lift(420); S.background.set('#242a3a'); const k = clamp((t - 0.3) / 1.8); bars(k);
  setTop('1回5,000円・月2回・1年（単純計算）', (k >= 1 ? 120000 : Math.round(120000 * easeOut(k) / 1000) * 1000).toLocaleString('ja-JP') + '円', fade(t, 0.3, d, 0.25), GOLD); setHud('5,000円 × 2回 × 12か月', '単純計算', 1);
  look(DX, 1.3, 5.8, DX, 0.9, 0, 50);
  return S;
}
function counterBg() { S.background.set('#2a2220'); hemi.intensity = 1.05; }
function bucho1(t) { BUCHO.visible = true; BUCHO.position.set(CX - 0.4, 0.0, -0.75); BUCHO.rotation.y = Math.PI; poseSit(BUCHO); BUCHO.position.y = -0.39 + 0.27; BUCHO.userData.head.rotation.x = 0.25; BUCHO.userData.arms[0].rotation.set(-1.2, 0, 0); }
function sHitori(t, d) { // 一方、部長。会費を集める相手がいなくて、ひとりでカウンターに座る
  reset(); lift(150); counterBg(); bucho1(t);
  if (t > d * 0.45) say(hitori, t, d * 0.45, CX - 0.4, 2.45, -0.75, 0.9);
  const u = ease(clamp(t / d)); look(CX + lerp(0.5, 0.3, u), 1.8, lerp(-3.7, -3.9, u), CX - 0.2, 1.55, -0.75, 50);
  return S;
}
function sEki(t, d) { // 毎回2軒目まで付き合っていた中堅も、行き場をなくして、駅で立ち止まる
  reset(); lift(150); S.background.set('#1e2230'); hemi.intensity = 1.0;
  CHUKEN.visible = true; const k = clamp(t / (d * 0.45)); CHUKEN.position.set(EX + lerp(-2.0, 0, ease(k)), 0, -1.0); CHUKEN.rotation.y = k < 1 ? Math.PI / 2 - 0.3 : 0.2; if (k < 1) poseWalk(CHUKEN, t * 6, 0.6); else { CHUKEN.userData.head.rotation.y = Math.sin(t * 1.5) * 0.4; sweatC.userData.set(0.8, t); }
  say(ekisign, t, -1, EX, 3.6, -3.8, 1.3);
  if (t > d * 0.55) say(nikenme, t, d * 0.55, EX + 0.2, 2.4, -1.0, 0.8);
  look(EX + 0.6, 1.8, 3.2, EX, 1.5, -1.5, 50);
  return S;
}
function sRyokou(t, d) { // 若手は12万円で、行きたかった旅行の予約を入れる
  reset(); lift(150); homeBg(); pigOnTable(1.4);
  WAKA.visible = true; WAKA.position.set(BX + 0.8, 0, -0.7); WAKA.rotation.y = -0.5; WAKA.userData.arms[1].rotation.set(-1.4, 0, 0.1);
  const v = handPos(WAKA); PHONE.g.visible = true; PHONE.g.position.set(v.x, v.y + 0.2, v.z + 0.05); PHONE.g.rotation.set(-0.1, -0.5, 0);
  const done = t > d * 0.45;
  PHONE.draw(done ? 'ok' : 'trip', (g, w, h) => { g.fillStyle = done ? '#e8f6ec' : '#f4f6fa'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a7fd0'; g.fillRect(0, 0, w, 150); g.fillStyle = '#fff'; g.font = '900 70px "Noto Sans CJK JP"'; g.textAlign = 'center'; g.fillText('旅行', w / 2, 100); g.fillStyle = '#7ac0e8'; g.fillRect(40, 200, w - 80, 360); g.fillStyle = '#e8d8a0'; g.fillRect(40, 460, w - 80, 100); g.fillStyle = '#222'; g.font = '900 64px "Noto Sans CJK JP"'; g.fillText('2泊3日', w / 2, 680); g.fillStyle = done ? '#3c9a5a' : '#e8603a'; g.fillRect(60, 800, w - 120, 150); g.fillStyle = '#fff'; g.font = '900 72px "Noto Sans CJK JP"'; g.fillText(done ? '予約完了' : '予約する', w / 2, 900); });
  if (done) say(yoyaku, t, d * 0.45, BX + 0.3, 2.45, -0.8, 1.0);
  look(BX + 0.1, 1.75, 1.6, BX + 0.5, 1.4, -0.8, 50);
  return S;
}
function sKekka(t, d) { // 結果：強制の飲み会をやめて、若手に残ったのは12万円と、自分で選べる夜の時間だった
  reset(); lift(150); S.background.set('#2a2838'); hemi.intensity = 1.1; nabe(t, [WAKA, WAKA3]);
  PIG.visible = true; PIG.position.set(BX + 2.95, 0.48, -0.55); PIG.rotation.y = -Math.PI / 2 + 0.3; PIG.scale.setScalar(0.55);
  setTop('結果（単純計算）', '1年で 12万円', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX + 2.5 + lerp(0.4, 0.6, u), 1.9, lerp(2.8, 3.2, u), BX + 2.5, 0.95, -1.0, 50);
  return S;
}
function sAiseki(t, d) { // 全員参加 の飲み会は、親睦じゃなく、部長がひとりで飲まないための、部下の財布で払わせる、相席料だったのかもしれない
  reset(); lift(150); counterBg(); bucho1(t); BUCHO.userData.head.rotation.y = 0.5;
  say(zenin, t, 0.1, CX - 0.4, 2.5, -0.75, 0.7);
  if (t > d * 0.35) say(kara, t, d * 0.35, CX + 0.4, 1.4, -0.75, 0.36);
  if (t > d * 0.68) say(aiseki, t, d * 0.68, CX + 0.4, 1.85, -0.75, 0.5);
  look(CX + 0.0, 1.8, -3.8, CX, 1.55, -0.75, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); zaHook(); const v = handPos(WAKA); PIG.visible = true; PIG.position.set(v.x - 0.02, v.y - 0.12, v.z); PIG.rotation.y = -0.4; PIG.scale.setScalar(0.5); say(zenin, t, -1, -0.3, 0.95, -1.0, 0.75); hookCam(0.6); return S; }

const NARR = { '封筒': 'ふうとう', '受け取ろう': 'うけとろう', '部長': 'ぶちょう', '手': 'て', '空中': 'くうちゅう', '止まって': 'とまって', '固まる': 'かたまる', '若手たち': 'わかてたち', '若手': 'わかて', '不満': 'ふまん', '月に2回': 'つきにかい', '断れない': 'ことわれない', '飲み会': 'のみかい', '会費': 'かいひ', '毎回': 'まいかい', '5,000円': 'ごせんえん', '1か月目': 'いっかげつめ', '貯金箱': 'ちょきんばこ', '1万円': 'いちまんえん', '半年後': 'はんとしご', '両手': 'りょうて', '抱える': 'かかえる', '重く': 'おもく', '12月': 'じゅうにがつ', '忘年会': 'ぼうねんかい', '夜': 'よる', '家': 'いえ', '鍋': 'なべ', '1年': 'いちねん', '1回': 'いっかい', '月2回': 'つきにかい', '12万円': 'じゅうにまんえん', '単純計算': 'たんじゅんけいさん', '一方': 'いっぽう', '集める': 'あつめる', '相手': 'あいて', '座る': 'すわる', '2軒目': 'にけんめ', '付き合って': 'つきあって', '中堅': 'ちゅうけん', '行き場': 'いきば', '駅': 'えき', '立ち止まる': 'たちどまる', '旅行': 'りょこう', '予約': 'よやく', '結果：': '結果、', '強制': 'きょうせい', '残った': 'のこった', '自分': 'じぶん', '選べる': 'えらべる', '時間': 'じかん', '全員参加': 'ぜんいんさんか', '親睦': 'しんぼく', '飲まない': 'のまない', '部下': 'ぶか', '財布': 'さいふ', '払わせる': 'はらわせる', '相席料': 'あいせきりょう', '職場': 'しょくば', '年に何回': 'ねんになんかい', '行く': 'いく' };
const P = planTimes([
  ['封筒を受け取ろうとした部長の手が、<br>空中で止まって固まる。', sKatamaru],
  ['若手たちの不満から。<br>月に2回、断れない飲み会。', (t, d) => sFuman(t, 2 * d)],
  ['会費は毎回5,000円。', (t, d) => sFuman(t + d, 2 * d)],
  ['1か月目。若手の貯金箱に、<br>1万円がチャリン。', sMonth1],
  ['半年後。貯金箱が、<br>両手で抱えるほど重くなる。', sHalf],
  ['12月。忘年会の夜、<br>若手は家で、鍋をかこむ。', sNabe],
  ['でも、1年でいくらになるのか。', sIkura],
  ['1回5,000円・月2回なら、<br>1年で12万円（単純計算）。', sNen],
  ['一方、部長。<br>会費を集める相手がいなくて、', (t, d) => sHitori(t, 2 * d)],
  ['ひとりでカウンターに座る。', (t, d) => sHitori(t + d, 2 * d)],
  ['毎回2軒目まで<br>付き合っていた中堅も、', (t, d) => sEki(t, 2 * d)],
  ['行き場をなくして、<br>駅で立ち止まる。', (t, d) => sEki(t + d, 2 * d)],
  ['若手は12万円で、行きたかった<br>旅行の予約を入れる。', sRyokou],
  ['結果：強制の飲み会をやめて、', (t, d) => sKekka(t, 3 * d)],
  ['若手に残ったのは12万円と、', (t, d) => sKekka(t + d, 3 * d)],
  ['自分で選べる<br>夜の時間だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['全員参加 の飲み会は、<br>親睦じゃなく、', (t, d) => sAiseki(t, 3 * d)],
  ['部長がひとりで飲まないための、<br>部下の財布で払わせる、', (t, d) => sAiseki(t + d, 3 * d)],
  ['相席料だったのかもしれない。', (t, d) => sAiseki(t + 2 * d, 3 * d)],
  ['職場の飲み会、<br>年に何回行く？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0775',
    v2: true,
    tt: 'main',
    hookLine: '12月の居酒屋で、部長が 全員参加な と集めた会費の封筒が、チャリンと若手の貯金箱に変わる。',
    series: 'お財布のもしも',
    hookType: 'H2',
    cat: 'お金・経済',
    title: 'もしも 強制参加の飲み会の会費を、1年ぜんぶ貯金したら？',
    titleHtml: 'もしも<br>強制参加の飲み会の<br>会費を、1年ぜんぶ<br>貯金したら？',
    mood: 'hopeful', seed: 775, hits: [TP, P.at(7), P.at(14)], risers: [P.at(6)], impacts: [P.at(7, 1.0), P.at(14, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(2, 0.2), 'alarm'], [P.at(3, 0.5), 'bubble'], [P.at(4, 0.5), 'meter', 0.4], [P.at(9, 0.2), 'meter', 0.3], [P.at(12, 0.5), 'bubble']],
    narr: NARR,
    ask: '職場の飲み会、年に何回行く？',
    caption: 'もしも 強制参加の飲み会の会費を、1年ぜんぶ貯金したら？\n\n封筒を受け取ろうとした部長の手が、空中で止まって固まる。\n若手たちの不満から。月に2回、断れない飲み会。会費は毎回5,000円。\n1か月目。若手の貯金箱に、1万円がチャリン。\n半年後。貯金箱が、両手で抱えるほど重くなる。\n12月。忘年会の夜、若手は家で、鍋をかこむ。\nでも、1年でいくらになるのか。\n1回5,000円・月2回なら、1年で12万円（単純計算）。\n一方、部長。会費を集める相手がいなくて、ひとりでカウンターに座る。\n毎回2軒目まで付き合っていた中堅も、行き場をなくして、駅で立ち止まる。\n若手は12万円で、行きたかった旅行の予約を入れる。\n\n結果：強制の飲み会をやめて、若手に残ったのは12万円と、自分で選べる夜の時間だった。\n全員参加 の飲み会は、親睦じゃなく、部長がひとりで飲まないための、部下の財布で払わせる、相席料だったのかもしれない。\n\n職場の飲み会、年に何回行く？ コメントで教えて。\n\n※登場する人物は架空です。金額は 1回5,000円・月2回 とした単純計算（5,000円×2回×12か月＝120,000円）で、世間の平均ではありません',
    hashtags: ['もしもラボ', 'もしも', '忘年会', '飲み会', 'お財布のもしも'],
    endStats: [['1回5,000円 × 月2回 × 12か月', '12万円', '単純計算'], ['残ったもの', '自分で選べる夜の時間', ''], ['全員参加 の正体', '相席料', 'かもしれない']],
    sources: '※金額は 1回5,000円・月2回 とした単純計算',
  },
});
