import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { makeDataStage, makePeds } from '../scenes/datakit.js';

// もしも日本から、クリスマスが消えたら？（台本 S224・B 日本中の大きなもしも（12月の季節）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。駅前の大きなクリスマスツリーが、イルミネーションごとシュッと消える。
// 数字（一次資料で確認・2026/12/12）：総務省統計局 家計調査通信 466号（2012年12月）：2011年 ケーキを購入した世帯の割合 1〜11月は30%前後・12月52.9%（二人以上の世帯）、
//  2011年12月のケーキ支出1,384円のうち24日が468円（約3分の1）、単身世帯のケーキ年間支出 女性3,681円・男性1,614円（約2.3倍・2009〜2011年平均）。
//  年が古いので画面に（2011年）。半分から3割に戻った は 12月以外の月の割合を使った単純計算と画面に出す。実在のケーキ店・キャラクターは出さない

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', PINK = '#ff9ac0';
const { S, flat, hemi, sun } = makeSet({ bg: '#141a2c', ground: '#3a3a44' });

// ---------- A：夜の駅前広場（原点） ----------
flat(30, 20, '#6a6a74', 0, -2);
const STN = box(14, 6, 3, mat('#b8b4ac')); STN.position.set(0, 3, -9); S.add(STN);
const STW = box(10, 1.2, 0.05, new THREE.MeshBasicMaterial({ color: '#ffe8b8' })); STW.position.set(0, 2.2, -7.47); S.add(STW);
const STSIGN = label('もしも台駅', { w: 768, size: 100, color: '#1a1a22', bg: 'rgba(250,250,250,.97)', sx: 1.6 }); STSIGN.position.set(0, 4.8, -7.3); S.add(STSIGN);
const TREE = new THREE.Group(); S.add(TREE); TREE.position.set(0, 0, -3.6);
{ const pot = box(1.2, 0.6, 1.2, mat('#8a2a2a')); pot.position.y = 0.3; TREE.add(pot);
  [[1.9, 1.6, 1.3], [1.5, 1.4, 2.4], [1.1, 1.2, 3.4], [0.7, 1.0, 4.3]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), mat('#2f7a4a', { flatShading: true })); c.position.y = y; TREE.add(c); });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshBasicMaterial({ color: '#ffe060' })); star.position.y = 5.0; TREE.add(star); }
const BULBS = []; { const cols = ['#ffe060', '#ff5a6a', '#7fc8ff', '#ffffff']; for (let i = 0; i < 70; i++) { const y = 0.9 + (i / 70) * 3.6; const r = lerp(1.75, 0.35, (y - 0.9) / 3.6); const a = i * 2.39; const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), new THREE.MeshBasicMaterial({ color: cols[i % 4] })); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); TREE.add(b); BULBS.push(b); } }
const treeLight = new THREE.PointLight(0xffe0a0, 16, 9, 1.3); treeLight.position.set(0, 2.5, -2.0); S.add(treeLight);
const plazaLight = new THREE.PointLight(0xdfe6ff, 10, 16, 1.1); plazaLight.position.set(2, 4, 3); S.add(plazaLight);
const sparkT = makeSparkles(160, 0.07, 0xfff0b0); S.add(sparkT.points); sparkT.init([[0, 2.6, -3.6]], 1.6, 2.0);
const ME = makeSuit({ jacket: '#3a4256', tie: '#c8503a' }); S.add(ME);
const CAKEBOX = new THREE.Group(); { const b = box(0.36, 0.26, 0.36, mat('#f6f2ea')); b.position.y = 0.13; CAKEBOX.add(b); const r = box(0.38, 0.03, 0.06, mat('#c8242c')); r.position.y = 0.27; CAKEBOX.add(r); const r2 = box(0.06, 0.03, 0.38, mat('#c8242c')); r2.position.y = 0.27; CAKEBOX.add(r2); } S.add(CAKEBOX);
const shu = label('シュッ', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(shu);
const PASSERS = [makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), makeSuit({ jacket: '#56504a' }), makeWoman({ shirt: '#c87a5a', hair: '#2a1a14' })]; PASSERS.forEach(p => S.add(p));
const KADO = new THREE.Group(); { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.6, 12), mat('#c8a060')); pot.position.y = 0.3; KADO.add(pot); [[0, 1.5], [-0.2, 1.2], [0.2, 1.0]].forEach(([x, h]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, h, 10), mat('#4a9a4a')); b.position.set(x, 0.6 + h / 2, 0); KADO.add(b); }); const pine = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mat('#2a6a3a', { flatShading: true })); pine.position.set(0, 0.85, 0.2); KADO.add(pine); } S.add(KADO);
const KADO2 = KADO.clone(); S.add(KADO2);
const kadomatsu = label('門松が 早めに', { w: 768, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.95 }); S.add(kadomatsu);
const iiwake = label('1年に1日の 言い訳', { w: 1000, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.3 }); S.add(iiwake);
const dare = label('いちばん困るのは 誰？', { w: 1100, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.35 }); S.add(dare);

// ---------- B：ケーキ屋（x=120） ----------
const BX = 120;
flat(30, 14, '#5a5a62', BX, 0);
const SHOPB = box(8, 4, 3, mat('#f2e6d8')); SHOPB.position.set(BX, 2, -4); S.add(SHOPB);
const AWN = box(8.2, 0.2, 1.4, mat('#c84a5a')); AWN.position.set(BX, 3.2, -2.0); S.add(AWN);
const SHOPN = label('ケーキ', { w: 640, size: 120, color: '#fff', bg: 'rgba(200,74,90,.98)', sx: 1.4 }); SHOPN.position.set(BX, 3.75, -2.4); S.add(SHOPN);
const CASE = box(5, 1.0, 1.0, mat('#e8e8ee')); CASE.position.set(BX, 0.5, -2.2); S.add(CASE);
const GLASS = box(5, 0.8, 1.0, new THREE.MeshLambertMaterial({ color: '#dff0ff', transparent: true, opacity: 0.25, depthWrite: false })); GLASS.position.set(BX, 1.4, -2.2); GLASS.renderOrder = 3; S.add(GLASS);
const caseLight = new THREE.PointLight(0xfff0e0, 5, 6, 1.2); caseLight.position.set(BX, 2.0, -0.8); S.add(caseLight);
const CAKES = []; for (let i = 0; i < 8; i++) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.22, 16), mat('#fbf6ec')); c.position.y = 0.11; g.add(c); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 4), mat('#e82a3a')); const a = k * 1.25; b.position.set(Math.cos(a) * 0.14, 0.25, Math.sin(a) * 0.14); g.add(b); } g.position.set(BX - 2.0 + (i % 4) * 1.3, 1.02, -2.45 + Math.floor(i / 4) * 0.5); S.add(g); CAKES.push(g); }
const POSTERS = [-1.5, 1.5].map(x => { const l = label('予約受付中', { w: 640, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.1 }); l.position.set(BX + x, 2.5, -2.45); S.add(l); return l; });
const CLERK = makeSuit({ woman: true, jacket: '#f4f4f2', hair: '#3a2620' }); S.add(CLERK);
const nokotta = label('並んだまま', { w: 640, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.8 }); S.add(nokotta);
const WOMAN = makeWoman({ shirt: '#a87ab0', hair: '#3a2620' }); S.add(WOMAN);
const PUDDING = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.16, 14), mat('#f2d06a')); p.position.y = 0.08; PUDDING.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 14), mat('#7a4a1e')); c.position.y = 0.17; PUDDING.add(c); } S.add(PUDDING);
const purin = label('自分にプリン', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.95 }); S.add(purin);
const PHONE = label('12/25（金） デート', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(PHONE);
const heijitsu = label('ただの平日', { w: 640, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(heijitsu);
const COUPLE = [makeSuit({ jacket: '#3a4a66', tie: '#3a6ab2' }), makeWoman({ shirt: '#e86a7a', hair: '#3a2620' })]; COUPLE.forEach(p => S.add(p));

// ---------- C：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const PA = makePeds(S, { x: DX, names: ['ほかの月', '12月'], gap: 2.2, w: 1.3, d: 0.8, nameSize: 0.8, valSize: 0.95 });
makeDataStage(S, { x: DX + 40 });
const PB = makePeds(S, { x: DX + 40, names: ['12月の ケーキ代', '24日だけ'], gap: 2.4, w: 1.3, d: 0.8, nameSize: 0.95, valSize: 0.95 });
makeDataStage(S, { x: DX + 80 });
const PC = makePeds(S, { x: DX + 80, names: ['男性', '女性'], gap: 2.2, w: 1.3, d: 0.8, nameSize: 0.6, valSize: 0.95 });
const sanbun = label('約3分の1', { w: 640, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.9 }); S.add(sanbun);
const nitensan = label('約2.3倍', { w: 640, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.85 }); S.add(nitensan);
const modotta = label('3割に 戻った', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.95 }); S.add(modotta);

const LABELS = [shu, kadomatsu, iiwake, dare, nokotta, purin, PHONE, heijitsu, sanbun, nitensan, modotta, ...POSTERS];
const PEOPLE = [ME, ...PASSERS, CLERK, WOMAN, ...COUPLE];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkT.set(0); el.flash.style.opacity = 0; CAKEBOX.visible = false; PUDDING.visible = false; KADO.visible = false; KADO2.visible = false;
  TREE.visible = true; TREE.scale.setScalar(1); treeLight.intensity = 16; PA.hide(); PB.hide(); PC.hide(); CAKES.forEach(c => c.visible = true);
  S.background.set('#141a2c'); S.fog.color.set('#141a2c'); hemi.intensity = 1.1; sun.intensity = 0.4;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function treeGone(t, t0) { const k = clamp((t - t0) / 0.35); if (k <= 0) return; TREE.scale.set(1 - k, 1 + k * 0.6, 1 - k); TREE.visible = k < 1; treeLight.intensity = 16 * (1 - k); if (k < 1 || t < t0 + 0.9) sparkT.set(clamp((t - t0) / 0.9)); }
function meCake(x, z, ry, walk = 0, t = 0) { ME.visible = true; ME.position.set(x, 0, z); ME.rotation.y = ry; const u = ME.userData; u.arms[1].rotation.set(-0.9, 0, 0); ME.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.1); u.arms[1].localToWorld(v); CAKEBOX.visible = true; CAKEBOX.position.set(v.x, v.y - 0.25, v.z); if (walk) { const ph = t * 9; u.legs[0].rotation.x = Math.sin(ph) * 0.5 * walk; u.legs[1].rotation.x = -Math.sin(ph) * 0.5 * walk; u.arms[0].rotation.x = -Math.sin(ph) * 0.4 * walk; } }
function plazaCam(u = 0) { look(lerp(1.4, 1.0, u), 3.1, lerp(9.0, 8.4, u), 0, 3.1, -3.6, 50); }
function shot0(t) { // 0秒＝サムネ：駅前の大きなクリスマスツリーが、イルミネーションごとシュッと消える
  reset(); lift(0); treeGone(t, TP); meCake(1.5, -0.8, -Math.PI * 0.8, t < TP ? 1 : 0, t);
  if (t > TP) { say(shu, t, TP, 1.6, 4.4, -3.4, 0.6); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  plazaCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sStop(t, d) { // ケーキの箱を持って急いでいた会社員が、ツリーのあった場所の前で止まる
  reset(); lift(200); TREE.visible = false; treeLight.intensity = 0; const k = clamp(t / (d * 0.5));
  meCake(lerp(3.6, 0.9, ease(k)), lerp(1.2, -1.6, ease(k)), -Math.PI * 0.8, k < 1 ? 1 : 0, t); if (k >= 1) ME.userData.head.rotation.x = -0.3;
  PASSERS.forEach((p, i) => { p.visible = true; p.position.set(-4 + i * 2.6 + t * 0.4 * (i % 2 ? -1 : 1), 0, 0.4 + i * 0.5); p.rotation.y = (i % 2 ? -1 : 1) * Math.PI / 2; });
  plazaCam(0.5 + 0.5 * ease(clamp(t / d)));
  return S;
}
function shopNight() { S.background.set('#1a1e2e'); S.fog.color.set('#1a1e2e'); hemi.intensity = 1.2; }
function sPoster(t, d) { // 12月24日。ケーキ屋の 予約受付中 の札が、全部はがれる
  reset(); lift(170); shopNight(); CLERK.visible = true; CLERK.position.set(BX + 0.5, 0, -3.0); CLERK.userData.arms[1].rotation.x = -1.2;
  POSTERS.forEach((p, i) => { const k = clamp((t - d * 0.35 - i * 0.25) / 0.5); p.visible = k < 1; p.position.y = 2.5 - k * k * 2.5; p.material.rotation = k * 0.8; p.userData.size(1.1); });
  setHud('もしもクリスマスが消えたら', '12月24日', 1);
  look(BX, 2.3, 8.2, BX, 1.9, -2.4, 50);
  return S;
}
function sDate(t, d) { // 25日。デートの予定が、ただの平日になる
  reset(); lift(170); TREE.visible = false; COUPLE.forEach((p, i) => { p.visible = true; p.position.set(-0.6 + i * 1.2, 0, 0.6); p.rotation.y = (i ? -1 : 1) * 0.4; });
  say(PHONE, t, 0.2, 0, 2.55, 0.6, 1.1); if (t > d * 0.45) { say(heijitsu, t, d * 0.45, 0.5, 2.15, 0.8, 0.85); PHONE.material.opacity = 0.5; } else PHONE.material.opacity = 1;
  setHud('もしもクリスマスが消えたら', '12月25日', 1);
  look(0, 1.9, 4.6, 0, 1.6, 0.2, 50);
  return S;
}
function sDare(t, d) { // でも、クリスマスが消えて、いちばん困るのは誰なのか
  reset(); lift(150); TREE.visible = false; treeLight.intensity = 0; meCake(1.0, -1.6, -Math.PI * 0.75, 0, t); ME.userData.head.rotation.x = -0.25;
  if (t > 0.3) say(dare, t, 0.3, 0.6, 3.4, -2.0, 1.3);
  look(2.2, 2.2, 3.4, 0.6, 1.9, -2.0, 50);
  return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function pedCam(x) { look(x, 1.6, 8.2, x, 1.1, 0, 50); }
function sBuy(t, d) { // 12月にケーキを買う家は、52.9%。ほかの月は30%前後（家計調査・2011年）
  reset(); lift(330); dataBg(); PA.set(1, 1.9, { color: '#c84a5a', val: '52.9%', t: (t - 0.2) / 0.7 });
  const k = t > d * 0.5; PA.set(0, 1.9 * 30 / 52.9, { color: '#8a92a2', val: k ? '30%前後' : null, show: k, t: (t - d * 0.5) / 0.6 });
  setHud('ケーキを買った世帯の割合', '2011年', 1); setTop('12月にケーキを買った家（家計調査）', '52.9%', fade(t, 0.5, d, 0.25), PINK);
  pedCam(DX); return S;
}
function sDay24(t, d) { // 12月のケーキ代の約3分の1は、24日の1日だけで使われていた
  reset(); lift(330); dataBg(); PB.set(0, 1.9, { color: '#8a92a2', val: '1,384円', t: (t - 0.2) / 0.6 }); PB.set(1, 1.9 * 468 / 1384, { color: '#c84a5a', val: '468円', show: t > d * 0.4, t: (t - d * 0.4) / 0.6 });
  if (t > d * 0.6) say(sanbun, t, d * 0.6, DX + 40 + 1.2, 1.9, 0.3, 0.85);
  setHud('1世帯の12月のケーキ代', '2011年', 1);
  pedCam(DX + 40); return S;
}
function sSingle(t, d) { // ひとり暮らしでケーキにお金を使うのは、女性が男性の約2.3倍
  reset(); lift(330); dataBg(); PC.set(0, 1.9 * 1614 / 3681, { color: '#4a7ac8', val: '1,614円', t: (t - 0.2) / 0.6 }); PC.set(1, 1.9, { color: '#c85a8a', val: '3,681円', t: (t - 0.5) / 0.7 });
  if (t > d * 0.55) say(nitensan, t, d * 0.55, DX + 80 - 1.1, 1.9, 0.3, 0.8);
  setHud('ひとり暮らしの ケーキ代（1年）', '2009〜2011年', 1);
  pedCam(DX + 80); return S;
}
function sLeft(t, d) { // 24日の夜。ケーキ屋の冷蔵庫に、いちごのケーキが並んだまま
  reset(); lift(170); shopNight(); POSTERS.forEach(p => p.visible = false); CLERK.visible = true; CLERK.position.set(BX - 0.5, 0, -3.0); CLERK.userData.head.rotation.x = 0.3;
  if (t > d * 0.4) say(nokotta, t, d * 0.4, BX, 2.3, -2.2, 0.8);
  setHud('もしもクリスマスが消えたら', '24日の夜', 1);
  const u = ease(clamp(t / d)); look(BX + lerp(1.2, 0.6, u), 2.0, lerp(4.6, 4.0, u), BX, 1.3, -2.3, 50);
  return S;
}
function sPurin(t, d) { // ひとり暮らしの女性が、ケーキの代わりに、自分にプリンを買って帰る
  reset(); lift(170); shopNight(); POSTERS.forEach(p => p.visible = false); const k = clamp(t / d);
  WOMAN.visible = true; WOMAN.position.set(BX - 2.5 + 4 * k, 0, 0.6); WOMAN.rotation.y = Math.PI / 2; const ph = t * 7; WOMAN.userData.legs[0].rotation.x = Math.sin(ph) * 0.45; WOMAN.userData.legs[1].rotation.x = -Math.sin(ph) * 0.45;
  WOMAN.userData.arms[1].rotation.x = -0.9; WOMAN.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.1); WOMAN.userData.arms[1].localToWorld(v); PUDDING.visible = true; PUDDING.position.set(v.x, v.y - 0.05, v.z);
  if (t > d * 0.35) say(purin, t, d * 0.35, WOMAN.position.x, 2.5, 0.6, 0.95);
  look(BX + 0.5, 1.8, 5.0, BX + 0.3, 1.3, 0, 50);
  return S;
}
function sKado(t, d) { // 年末。ツリーの代わりに、駅前に門松が早めに立つ
  reset(); lift(300); TREE.visible = false; treeLight.intensity = 0; S.background.set('#1e2436'); KADO.visible = true; KADO.position.set(-0.9, 0, -3.6); KADO2.visible = true; KADO2.position.set(0.9, 0, -3.6);
  const k = easeOut(clamp((t - 0.2) / 0.6)); KADO.scale.setScalar(Math.max(0.01, k)); KADO2.scale.setScalar(Math.max(0.01, k));
  if (t > d * 0.45) say(kadomatsu, t, d * 0.45, 0, 2.9, -3.4, 1.2);
  setHud('もしもクリスマスが消えたら', '年末', 1);
  look(0.8, 2.2, 3.4, 0, 1.6, -3.6, 50);
  return S;
}
function sKekka(t, d) { // 結果：クリスマスが消えたら、ケーキを買う家は、半分から3割に戻った
  reset(); lift(330); dataBg(); const k = ease(clamp((t - 0.4) / 1.2)); PA.set(1, 1.9 * lerp(1, 30 / 52.9, k), { color: '#c84a5a', val: k < 0.5 ? '52.9%' : '30%前後' }); PA.set(0, 1.9 * 30 / 52.9, { color: '#8a92a2', val: '30%前後' });
  if (k >= 1) say(modotta, t, 1.6, DX + 1.1, 2.4, 0.3, 0.9);
  setTop('結果：12月にケーキを買う家（単純計算）', '半分→3割', fade(t, 0.3, d, 0.25), GOLD); setHud('家計調査', '2011年', 1);
  pedCam(DX); return S;
}
function endPlaza(t) { TREE.visible = false; treeLight.intensity = 0; KADO.visible = true; KADO.position.set(-0.9, 0, -3.6); KADO2.visible = true; KADO2.position.set(0.9, 0, -3.6); meCake(1.5, -0.8, -Math.PI * 0.8, 0, t); }
function sIiwake(t, d) { // クリスマスは、お祝いの日というより、日本中がケーキを買っていい、1年に1日の言い訳だった
  reset(); lift(260); plazaCam(0.4); endPlaza(t);
  if (t > d * 0.55) say(iiwake, t, d * 0.55, 0.3, 3.4, -1.2, 2.6);
  return S;
}
function sAsk(t) { reset(); lift(260); plazaCam(0.4); endPlaza(t); return S; }

const NARR = {
  '箱': 'はこ', '持って': 'もって', '急いで': 'いそいで', '会社員': 'かいしゃいん', '場所': 'ばしょ', '前': 'まえ', '止まる': 'とまる', '12月24日': 'じゅうにがつにじゅうよっか',
  '屋': 'や', '予約受付中': 'よやくうけつけちゅう', '札': 'ふだ', '全部': 'ぜんぶ', '25日': 'にじゅうごにち', '予定': 'よてい', '平日': 'へいじつ', '消えて': 'きえて', '困る': 'こまる', '誰': 'だれ',
  '12月': 'じゅうにがつ', '買う': 'かう', '家': 'いえ', '52.9%': 'ごじゅうにてんきゅうパーセント', '月': 'つき', '30%前後': 'さんじゅっパーセントぜんご', '代': 'だい', '約3分の1': 'やくさんぶんのいち',
  '24日': 'にじゅうよっか', '1日': 'いちにち', '使われて': 'つかわれて', '暮らし': 'ぐらし', 'お金': 'おかね', '使う': 'つかう', '女性': 'じょせい', '男性': 'だんせい', '約2.3倍': 'やくにてんさんばい',
  '夜': 'よる', '冷蔵庫': 'れいぞうこ', '並んだまま': 'ならんだまま', '代わり': 'かわり', '自分': 'じぶん', '帰る': 'かえる', '年末': 'ねんまつ', '駅前': 'えきまえ', '門松': 'かどまつ', '早めに': 'はやめに', '立つ': 'たつ',
  '結果：': '結果、', '結果': 'けっか', '消えたら': 'きえたら', '半分': 'はんぶん', '3割': 'さんわり', '戻った': 'もどった', '祝い': 'いわい', '日本中': 'にっぽんじゅう', '1年に1日': 'いちねんにいちにち', '言い訳': 'いいわけ', '今年': 'ことし',
};
const P = planTimes([
  ['ケーキの箱を持って<br>急いでいた会社員が、', (t, d) => sStop(t, 2 * d)],
  ['ツリーのあった場所の前で<br>止まる。', (t, d) => sStop(t + d, 2 * d)],
  ['12月24日。ケーキ屋の<br>予約受付中 の札が、', (t, d) => sPoster(t, 2 * d)],
  ['全部はがれる。', (t, d) => sPoster(t + d, 2 * d)],
  ['25日。デートの予定が、<br>ただの平日になる。', sDate],
  ['でも、クリスマスが消えて、<br>いちばん困るのは誰なのか。', sDare],
  ['12月にケーキを買う家は、<br>52.9%。', (t, d) => sBuy(t, 2 * d)],
  ['ほかの月は30%前後。<br>（家計調査・2011年）', (t, d) => sBuy(t + d, 2 * d)],
  ['12月のケーキ代の約3分の1は、', (t, d) => sDay24(t, 2 * d)],
  ['24日の1日だけで<br>使われていた。', (t, d) => sDay24(t + d, 2 * d)],
  ['ひとり暮らしで<br>ケーキにお金を使うのは、', (t, d) => sSingle(t, 2 * d)],
  ['女性が男性の約2.3倍。', (t, d) => sSingle(t + d, 2 * d)],
  ['24日の夜。ケーキ屋の冷蔵庫に、<br>いちごのケーキが並んだまま。', sLeft],
  ['ひとり暮らしの女性が、<br>ケーキの代わりに、', (t, d) => sPurin(t, 2 * d)],
  ['自分にプリンを買って帰る。', (t, d) => sPurin(t + d, 2 * d)],
  ['年末。ツリーの代わりに、<br>駅前に門松が早めに立つ。', sKado],
  ['結果：クリスマスが消えたら、<br>ケーキを買う家は、', (t, d) => sKekka(t, 2 * d)],
  ['半分から3割に戻った。', (t, d) => sKekka(t + d, 2 * d)],
  ['クリスマスは、<br>お祝いの日というより、', (t, d) => sIiwake(t, 2 * d)],
  ['日本中がケーキを買っていい、<br>1年に1日の言い訳だった。', (t, d) => sIiwake(t + d, 2 * d)],
  ['今年、ケーキ買う？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0806',
    v2: true,
    tt: 'main',
    hookLine: '駅前の大きなクリスマスツリーが、イルミネーションごとシュッと消える。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '日本の社会・人口・仕事',
    title: 'もしも日本から、クリスマスが消えたら？',
    titleHtml: 'もしも日本から、<br>クリスマスが<br>消えたら？',
    mood: 'mystery', seed: 806, hits: [TP, P.at(6, 0.1), P.at(11, 0.1)], risers: [P.at(5)], impacts: [P.at(6, 0.3), P.at(11, 0.3), P.at(17, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(2, 0.6), 'whoosh'], [P.at(5, 0.3), 'meter', 0.3], [P.at(15, 0.4), 'bubble']],
    narr: NARR,
    ask: '今年、ケーキ買う？',
    caption: 'もしも日本から、クリスマスが消えたら？\n\n駅前の大きなクリスマスツリーが、イルミネーションごとシュッと消える。\n12月24日。ケーキ屋の 予約受付中 の札が、全部はがれる。\n25日。デートの予定が、ただの平日になる。\n\n12月にケーキを買う家は 52.9%。ほかの月は30%前後（家計調査・2011年）。\n12月のケーキ代の約3分の1は、24日の1日だけで使われていた。\nひとり暮らしでケーキにお金を使うのは、女性が男性の約2.3倍。\n\n結果：クリスマスが消えたら、ケーキを買う家は、半分から3割に戻った（単純計算）。\nクリスマスは、お祝いの日というより、日本中がケーキを買っていい、1年に1日の言い訳だった。\n\nクリスマスの予定がない友だちに送って。\n\n今年、ケーキ買う？ コメントで教えて。\n\n出典：総務省統計局 家計調査通信 466号（2012年12月・二人以上の世帯／単身世帯 2009〜2011年平均）\n※人物・お店は架空です',
    hashtags: ['もしもラボ', 'もしも', 'クリスマス', 'クリスマスケーキ', '12月'],
    endStats: [['12月にケーキを買う家', '52.9%', 'ほかの月は30%前後・2011年'], ['12月のケーキ代のうち 24日', '約3分の1', '1,384円のうち468円'], ['ひとり暮らしのケーキ代', '女性は男性の約2.3倍', '2009〜2011年平均']],
    sources: '出典：総務省統計局 家計調査通信 466号<br>（2011年・家計調査）<br>※人物・お店は架空です',
  },
});
