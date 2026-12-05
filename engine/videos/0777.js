import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit, posePoint } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeTV } from '../scenes/appliances.js';

// もしも大掃除が、散らかした人の担当だったら？（男と女のもしも・台本 S183）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。1年中 脱ぎっぱなし・出しっぱなし で、年末の大掃除の日だけ ここ汚れてるぞ と監督をする夫の回（12月公開の季節）。
// 後半で いつか着る と服をため込んでクローゼットをふさいでいる妻 にも返す
// 数字は使わない（12足・3着・1日は筋の中の数。家事時間の調査の数字は出さない）。実在のゲーム機・家電・ブランドのロゴは出さない
// 妻は笑わない側から始め、後半の服も ため込み の絵だけ（見た目や体型をばかにしない）。夫を見下す言い方にしない（最後は自分から 月1でやる と言う）

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#efe6d6', ground: '#b48a5e' }); hemi.intensity = 1.35;
const OTTO = makeMan({ shirt: '#6a8aa8', pants: '#3b3f4a', hair: '#2a211c' }); S.add(OTTO); const sweatO = makeSweat(); OTTO.userData.head.add(sweatO);
const TSUMA = makeWoman({ shirt: '#c8885a', pants: '#3a4a5a', hair: '#3a2620' }); S.add(TSUMA); const sweatT = makeSweat(); TSUMA.userData.head.add(sweatT);
const ZOUKIN = box(0.26, 0.05, 0.2, mat('#f4f0c8')); S.add(ZOUKIN);
function makeBag(c = '#e8eef4') { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: 0.92 })); b.scale.set(1, 1.25, 1); b.position.y = 0.3; g.add(b); const k = box(0.1, 0.12, 0.1, mat(c)); k.position.y = 0.64; g.add(k); return g; }
const BAGS = [makeBag(), makeBag(), makeBag()]; BAGS.forEach(b => S.add(b));
const VAC = new THREE.Group(); { const b = box(0.36, 0.22, 0.26, mat('#c8242c')); b.position.y = 0.11; VAC.add(b); const p = box(0.04, 0.9, 0.04, mat('#8a8f99')); p.position.set(0.15, 0.6, 0); p.rotation.z = -0.35; VAC.add(p); const h = box(0.3, 0.04, 0.1, mat('#3a3a3a')); h.position.set(-0.05, 0.03, 0.2); VAC.add(h); } S.add(VAC);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：リビング（原点） ----------
room({ x: 0, w: 9, d: 6, h: 3.0, wall: '#efe6d6', floor: '#b48a5e' });
const SOFA = new THREE.Group(); { const base = box(2.2, 0.45, 0.9, mat('#5a7a9a')); base.position.y = 0.22; SOFA.add(base); const back = box(2.2, 0.6, 0.22, mat('#4a6a8a')); back.position.set(0, 0.7, -0.34); SOFA.add(back); for (const s of [-1, 1]) { const a = box(0.22, 0.6, 0.9, mat('#4a6a8a')); a.position.set(s * 1.0, 0.45, 0); SOFA.add(a); } } SOFA.position.set(-0.4, 0, -1.6); S.add(SOFA);
const TV = makeTV(); TV.position.set(2.4, 0.45, -2.6); TV.scale.setScalar(1.2); S.add(TV);
const TVSTAND = box(1.6, 0.45, 0.5, mat('#8a6a48')); TVSTAND.position.set(2.4, 0.22, -2.6); S.add(TVSTAND);
const SOCKS = []; for (let i = 0; i < 12; i++) { const s = box(0.18, 0.05, 0.08, mat(['#3a3a4a', '#c8c8c8', '#6a5a4a', '#2a3a5a'][i % 4])); S.add(s); SOCKS.push(s); }
const CABLES = new THREE.Group(); for (let i = 0; i < 7; i++) { const k = new THREE.Mesh(new THREE.TorusKnotGeometry(0.16 + (i % 3) * 0.04, 0.018, 48, 6, 2 + (i % 3), 3), mat(['#222', '#3a3a3a', '#f4f4f2'][i % 3])); k.position.set((i % 3 - 1) * 0.22, 0.12 + Math.floor(i / 3) * 0.14, (i % 2) * 0.1); k.rotation.set(i, i * 0.7, 0); CABLES.add(k); } S.add(CABLES);
const DESK = makeTable({ w: 1.3, d: 0.7, color: '#a8805a' }); DESK.position.set(-3.0, 0, -2.3); S.add(DESK);
const PAPERS = new THREE.Group(); for (let i = 0; i < 14; i++) { const p = box(0.42, 0.012, 0.3, mat(i % 3 ? '#f4f4f0' : '#e8e4d8')); p.position.set((i % 2) * 0.04, i * 0.016, 0); p.rotation.y = (i % 5) * 0.08; PAPERS.add(p); } PAPERS.position.set(-3.0, 0.74, -2.3); S.add(PAPERS);
const NENGA = new THREE.Group(); { const c = box(0.24, 0.34, 0.01, mat('#fbfaf5')); NENGA.add(c); const r = box(0.16, 0.06, 0.012, mat('#c8242c')); r.position.y = 0.1; NENGA.add(r); } S.add(NENGA);
const shita = label('ここ 汚れてるぞ', { w: 900, size: 110, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(shita);
const dosa = label('ドサッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(dosa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const ichinen = label('散らかすのは 1年中', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.0 }); S.add(ichinen);
const watashi = label('片づけは 年末に私', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.0 }); S.add(watashi);
const kutsushita = label('靴下 12足', { w: 640, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.7 }); S.add(kutsushita);
const cable = label('ケーブル 山盛り', { w: 900, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.95 }); S.add(cable);
const nenga = label('去年の年賀状の 返事', { w: 1000, size: 92, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.1 }); S.add(nenga);
const NUM = ['1か所目', '2か所目', '3か所目'].map(s => { const l = label(s, { w: 600, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.62 }); S.add(l); return l; });
const narabu = label('同じ日に 同じゴミ袋', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(narabu);
const tsuki1 = label('来年は 月1でやる', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(tsuki1);
const hikikae = label('引き換え券', { w: 700, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(hikikae);
const TICKET = new THREE.Group(); { const c = box(0.5, 0.24, 0.01, mat('#f8f0c0')); TICKET.add(c); const h = box(0.5, 0.06, 0.012, mat('#c8242c')); h.position.y = 0.09; TICKET.add(h); const l = label('1年分', { w: 384, size: 90, color: '#2a1a00', sx: 0.3 }); l.position.set(0, -0.03, 0.02); TICKET.add(l); } S.add(TICKET);

// ---------- B：クローゼット（x=50） ----------
const BX = 50;
room({ x: BX, w: 6, d: 5, h: 3.0, wall: '#e8e0d4', floor: '#b48a5e' });
const CLOSET = box(2.8, 2.4, 0.7, mat('#8a6a48')); CLOSET.position.set(BX, 1.2, -2.2); S.add(CLOSET);
const CIN = box(2.6, 2.2, 0.05, mat('#4a3a2a')); CIN.position.set(BX, 1.2, -1.83); S.add(CIN);
const BAR = box(2.5, 0.04, 0.04, mat('#c8ccd4')); BAR.position.set(BX, 2.1, -1.85); S.add(BAR);
const CLOTHES = []; for (let i = 0; i < 10; i++) { const c = box(0.22, 0.9, 0.5, mat(['#c8885a', '#8a6aa8', '#5a8a7a', '#e8b07a', '#c86a7a'][i % 5])); c.position.set(BX - 1.1 + i * 0.245, 1.6, -1.95); S.add(c); CLOTHES.push(c); }
const TAG = label('妻', { w: 256, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.28 }); S.add(TAG);
const itsuka = label('いつか着る', { w: 700, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.8 }); S.add(itsuka);
const DRESS = [0, 1, 2].map(i => { const g = new THREE.Group(); const d = box(0.4, 0.8, 0.12, mat(['#e87a9a', '#7a9ae8', '#e8c84a'][i])); g.add(d); const t = box(0.1, 0.14, 0.01, mat('#fbfaf5')); t.position.set(0.12, 0.3, 0.07); g.add(t); g.position.set(BX - 0.7 + i * 0.7, 1.5, -1.2); S.add(g); return g; });
const nefuda = label('値札つき 3着', { w: 800, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.9 }); S.add(nefuda);

const LABELS = [shita, dosa, katamaru, ichinen, watashi, kutsushita, cable, nenga, ...NUM, narabu, tsuki1, hikikae, TAG, itsuka, nefuda];
const PEOPLE = [OTTO, TSUMA];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatT.userData.set(0);
  ZOUKIN.visible = false; BAGS.forEach(b => b.visible = false); VAC.visible = false; SOCKS.forEach(s => s.visible = false); CABLES.visible = false; NENGA.visible = false; TICKET.visible = false; DRESS.forEach(d => d.visible = false); PAPERS.visible = true;
  S.background.set('#efe6d6'); hemi.intensity = 1.35;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function hand(p, i = 1) { p.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); p.userData.arms[i].localToWorld(v); return v; }
function ottoSofa() { OTTO.visible = true; OTTO.position.set(-0.6, 0.05, -1.45); poseSit(OTTO); OTTO.position.y = 0.05; }
function tsumaVac(x = 1.3, z = -0.7, k = 1) { TSUMA.visible = true; TSUMA.position.set(x, 0, z); TSUMA.rotation.y = -0.9; TSUMA.userData.arms[1].rotation.set(-0.7 * k, 0, 0); VAC.visible = true; VAC.position.set(x - 0.35, 0, z + 0.4); VAC.rotation.y = -0.9; }
function hookCam(u = 0) { look(lerp(1.3, 1.2, u), 1.0, lerp(3.3, 3.0, u), -0.1, 1.7, -1.4, 50); }
function shot0(t) { // 0秒＝サムネ：12月30日、ソファで ここ汚れてるぞ と指さした夫の手に、ぞうきんとゴミ袋がドサッと落ちてくる
  reset(); lift(0); ottoSofa(); posePoint(OTTO, 1); tsumaVac(1.3, -0.7, 1); const on = t > TP;
  const v = hand(OTTO); say(shita, t, -1, 0.45, 0.6, -0.6, 0.85);
  if (on) { const u = easeOut(clamp((t - TP) / 0.3)); ZOUKIN.visible = true; ZOUKIN.position.set(v.x, v.y - 0.05 + (1 - u) * 1.2, v.z + 0.05); BAGS[0].visible = true; BAGS[0].position.set(v.x + 0.45, 0.45 + (1 - u) * 1.4, v.z + 0.1); BAGS[0].scale.setScalar(0.7); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(dosa, t, TP + 0.15, v.x + 0.55, v.y + 0.55, v.z, 0.36); sparkA.init([[v.x, v.y, v.z]], 0.4, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 掃除機をかけていた妻が手を止めて、ぞうきんを持ったまま固まる夫を見る
  reset(); lift(150); ottoSofa(); OTTO.userData.arms[1].rotation.set(-1.0, 0, 0); tsumaVac(1.3, -0.7, 1); TSUMA.rotation.y = -1.2;
  const v = hand(OTTO); ZOUKIN.visible = true; ZOUKIN.position.set(v.x, v.y + 0.06, v.z); BAGS[0].visible = true; BAGS[0].position.set(-0.05, 0.45, -1.3); BAGS[0].scale.setScalar(0.7); sweatO.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.5) say(katamaru, t, d * 0.5, -0.6, 1.95, -1.45, 0.3);
  look(1.6, 1.6, 2.8, 0.3, 1.0, -1.2, 50);
  return S;
}
function sFuman(t, d) { // 妻たちの不満から。散らかすのは1年中、片づけは年末にまとめて私
  reset(); lift(150); TSUMA.visible = true; TSUMA.position.set(0.6, 0, -0.6); TSUMA.rotation.y = 0.2; VAC.visible = true; VAC.position.set(0.2, 0, -0.2);
  if (t > d * 0.15) say(ichinen, t, d * 0.15, 0.6, 2.35, -0.8, 0.9);
  if (t > d * 0.55) say(watashi, t, d * 0.55, 0.6, 1.95, -0.8, 0.9);
  look(0.8, 1.6, 4.2, 0.6, 1.2, -0.8, 50);
  return S;
}
function sSocks(t, d) { // 1か所目。ソファの下から、夫の靴下が12足
  reset(); lift(150); OTTO.visible = true; OTTO.position.set(0.4, 0, -0.6); OTTO.rotation.y = -0.5; OTTO.userData.arms.forEach(a => a.rotation.set(-0.9, 0, 0)); OTTO.rotation.x = 0.35;
  const k = clamp((t - 0.2) / (d * 0.6)); SOCKS.forEach((s, i) => { if (i / 12 > k) return; s.visible = true; s.position.set(-0.9 + (i % 4) * 0.25, 0.03 + Math.floor(i / 4) * 0.05, -0.8 + (i % 3) * 0.05); s.rotation.y = i * 0.6; });
  say(NUM[0], t, 0.1, -0.4, 2.3, -1.2, 0.55);
  if (t > d * 0.5) say(kutsushita, t, d * 0.5, -0.5, 1.0, -0.6, 0.65);
  setHud('散らかした人が担当', '12月30日', 1);
  look(0.6, 1.8, 2.6, -0.3, 0.6, -1.0, 50);
  return S;
}
function sCable(t, d) { // 2か所目。テレビの裏から、夫のゲームのケーブルが、絡まって山盛り
  reset(); lift(150); OTTO.visible = true; OTTO.position.set(1.6, 0, -2.0); OTTO.rotation.y = 0.9; OTTO.userData.arms.forEach(a => a.rotation.set(-1.0, 0, 0)); sweatO.userData.set(0.8, t);
  CABLES.visible = true; CABLES.position.set(2.4, 0.0, -2.0 + (1 - easeOut(clamp(t / 0.8))) * -0.5); CABLES.scale.setScalar(1.3);
  say(NUM[1], t, 0.1, 1.9, 2.15, -2.4, 0.55);
  if (t > d * 0.45) say(cable, t, d * 0.45, 2.1, 1.25, -1.6, 0.85);
  look(0.6, 1.8, 2.2, 2.1, 0.9, -2.2, 50);
  return S;
}
function sNenga(t, d) { // 3か所目。夫の机の書類の山から、去年もらった年賀状の返事が出てくる
  reset(); lift(150); OTTO.visible = true; OTTO.position.set(-3.6, 0, -1.6); OTTO.rotation.y = Math.PI * 0.75; OTTO.userData.arms.forEach(a => a.rotation.set(-1.2, 0, 0));
  const k = easeOut(clamp((t - d * 0.3) / 0.5)); if (k > 0) { NENGA.visible = true; NENGA.position.set(-2.9, 1.0 + k * 0.7, -2.2); NENGA.rotation.set(-0.2, 0.4, 0); }
  say(NUM[2], t, 0.1, -3.0, 2.25, -2.4, 0.55);
  if (t > d * 0.45) say(nenga, t, d * 0.45, -2.9, 2.15, -2.0, 0.95);
  look(-1.3, 1.9, 1.6, -2.9, 1.15, -2.0, 50);
  return S;
}
function sDakeja(t, d) { // でも、散らかした人の担当になったのは、夫だけじゃなかった
  reset(); lift(150); S.background.set('#e8e0d4'); TSUMA.visible = true; TSUMA.position.set(BX + 0.2, 0, -0.6); TSUMA.rotation.y = Math.PI;
  const u = ease(clamp(t / d)); look(BX + lerp(1.4, 0.6, u), 1.7, lerp(3.4, 2.8, u), BX, 1.4, -1.6, 50);
  return S;
}
function sItsuka(t, d) { // クローゼットの奥で、いつか着る 妻の服が、妻の名前の札を付けて待っている
  reset(); lift(150); S.background.set('#e8e0d4'); TSUMA.visible = true; TSUMA.position.set(BX + 1.6, 0, -0.5); TSUMA.rotation.y = -0.8; sweatT.userData.set(clamp(t / d), t);
  if (t > d * 0.2) say(itsuka, t, d * 0.2, BX - 0.3, 2.65, -1.7, 0.75);
  if (t > d * 0.5) say(TAG, t, d * 0.5, BX - 0.2, 1.9, -1.6, 0.3);
  look(BX + 0.4, 1.7, 2.6, BX, 1.5, -1.8, 50);
  return S;
}
function sNefuda(t, d) { // 妻は、値札がついたままのワンピースを、3着見つける
  reset(); lift(150); S.background.set('#e8e0d4'); TSUMA.visible = true; TSUMA.position.set(BX + 1.3, 0, -0.4); TSUMA.rotation.y = -0.9; TSUMA.userData.arms[1].rotation.set(-1.0, 0, 0); sweatT.userData.set(1, t);
  DRESS.forEach((g, i) => { if (t > 0.2 + i * d * 0.15) { g.visible = true; g.scale.setScalar(easeOut(clamp((t - 0.2 - i * d * 0.15) / 0.3))); } });
  if (t > d * 0.6) say(nefuda, t, d * 0.6, BX, 2.4, -1.2, 0.85);
  look(BX + 0.3, 1.7, 2.4, BX, 1.45, -1.2, 50);
  return S;
}
function both(x = 0.2, t = 0) { OTTO.visible = true; OTTO.position.set(x - 0.45, 0, -0.6); TSUMA.visible = true; TSUMA.position.set(x + 0.45, 0, -0.6); [OTTO, TSUMA].forEach((p, i) => { p.userData.arms[1 - i].rotation.set(-0.3, 0, (i ? -1 : 1) * 0.15); }); BAGS.slice(0, 2).forEach((b, i) => { b.visible = true; b.scale.setScalar(0.8); b.position.set(x + (i ? 0.75 : -0.75), 0.0, -0.45); }); }
function sNarabu(t, d) { // 夫と妻は、初めて同じ日に、同じゴミ袋を持って並ぶ
  reset(); lift(150); both(0.2, t);
  if (t > d * 0.4) say(narabu, t, d * 0.4, 0.2, 2.2, -0.7, 0.95);
  look(0.4, 1.5, 4.2, 0.2, 1.05, -0.8, 50);
  return S;
}
function nightRoom() { S.background.set('#2a2838'); hemi.intensity = 1.0; PAPERS.visible = false; CABLES.visible = false; }
function sOmisoka(t, d) { // 大みそかの夜。片づいたリビングで、夫が 来年は月1でやる と言う
  reset(); lift(150); nightRoom(); ottoSofa(); OTTO.userData.arms[1].rotation.set(0, 0, 0.3); TSUMA.visible = true; TSUMA.position.set(0.3, 0.05, -1.45); poseSit(TSUMA); TSUMA.position.y = 0.05;
  if (t > d * 0.45) say(tsuki1, t, d * 0.45, -0.6, 2.05, -1.4, 0.9);
  setHud('散らかした人が担当', '大みそか', 1);
  look(0.0, 1.5, 2.6, -0.2, 1.05, -1.4, 50);
  return S;
}
function sKekka(t, d) { // 結果：散らかした人が片づけたら、大掃除は1日で終わった。重かったのは掃除じゃなく、ひとりで全員分を片づけることだった
  reset(); lift(150); nightRoom(); ottoSofa(); TSUMA.visible = true; TSUMA.position.set(0.3, 0.05, -1.45); poseSit(TSUMA); TSUMA.position.y = 0.05;
  setTop('結果：重かったのは', 'ひとりで全員分', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.4, 0.6, u), 1.6, lerp(3.0, 3.6, u), -0.2, 1.0, -1.4, 50);
  return S;
}
function sHikikae(t, d) { // 大掃除の監督は、手伝いじゃなく、自分の1年分の散らかしを、年末にまとめて人に渡すための、引き換え券だったのかもしれない
  reset(); lift(150); ottoSofa(); posePoint(OTTO, 1); const v = hand(OTTO);
  say(shita, t, 0.1, 0.5, 2.05, -1.3, 0.62);
  if (t > d * 0.35) { TICKET.visible = true; TICKET.position.set(v.x + 0.3, v.y - 0.35, v.z + 0.15); TICKET.scale.setScalar(easeOut(clamp((t - d * 0.35) / 0.3))); }
  if (t > d * 0.68) say(hikikae, t, d * 0.68, v.x + 0.2, v.y + 0.55, v.z, 0.6);
  look(0.8, 1.3, 3.0, -0.2, 1.2, -1.3, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); ottoSofa(); posePoint(OTTO, 1); tsumaVac(1.3, -0.7, 1); const v = hand(OTTO); ZOUKIN.visible = true; ZOUKIN.position.set(v.x, v.y + 0.06, v.z); say(shita, t, -1, 0.45, 0.6, -0.6, 0.85); hookCam(0.6); return S; }

const NARR = { '掃除機': 'そうじき', '妻': 'つま', '手': 'て', '止めて': 'とめて', '持った': 'もった', '固まる': 'かたまる', '夫': 'おっと', '見る': 'みる', '妻たち': 'つまたち', '不満': 'ふまん', '散らかす': 'ちらかす', '1年中': 'いちねんじゅう', '片づけ': 'かたづけ', '年末': 'ねんまつ', '私': 'わたし', '1か所目': 'いっかしょめ', '下': 'した', '靴下': 'くつした', '12足': 'じゅうにそく', '2か所目': 'にかしょめ', '裏': 'うら', '絡まって': 'からまって', '山盛り': 'やまもり', '3か所目': 'さんかしょめ', '机': 'つくえ', '書類': 'しょるい', '山': 'やま', '去年': 'きょねん', '年賀状': 'ねんがじょう', '返事': 'へんじ', '出てくる': 'でてくる', '散らかした': 'ちらかした', '担当': 'たんとう', '奥': 'おく', '着る': 'きる', '服': 'ふく', '名前': 'なまえ', '札': 'ふだ', '付けて': 'つけて', '待っている': 'まっている', '値札': 'ねふだ', '3着': 'さんちゃく', '見つける': 'みつける', '初めて': 'はじめて', '同じ日': 'おなじひ', '同じ': 'おなじ', '袋': 'ぶくろ', '並ぶ': 'ならぶ', '大みそか': 'おおみそか', '夜': 'よる', '片づいた': 'かたづいた', '来年': 'らいねん', '月1': 'つきいち', '言う': 'いう', '結果：': '結果、', '片づけたら': 'かたづけたら', '大掃除': 'おおそうじ', '1日': 'いちにち', '終わった': 'おわった', '重かった': 'おもかった', '掃除': 'そうじ', '全員分': 'ぜんいんぶん', '監督': 'かんとく', '手伝い': 'てつだい', '自分': 'じぶん', '1年分': 'いちねんぶん', '人': 'ひと', '渡す': 'わたす', '引き換え券': 'ひきかえけん', '家': 'いえ', '誰': 'だれ' };
const P = planTimes([
  ['掃除機をかけていた妻が手を止めて、<br>ぞうきんを持ったまま', (t, d) => sKatamaru(t, 2 * d)],
  ['固まる夫を見る。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['妻たちの不満から。<br>散らかすのは1年中、', (t, d) => sFuman(t, 2 * d)],
  ['片づけは年末にまとめて私。', (t, d) => sFuman(t + d, 2 * d)],
  ['1か所目。ソファの下から、<br>夫の靴下が12足。', sSocks],
  ['2か所目。テレビの裏から、<br>夫のゲームのケーブルが、', (t, d) => sCable(t, 2 * d)],
  ['絡まって山盛り。', (t, d) => sCable(t + d, 2 * d)],
  ['3か所目。夫の机の書類の山から、<br>去年もらった年賀状の返事が', (t, d) => sNenga(t, 2 * d)],
  ['出てくる。', (t, d) => sNenga(t + d, 2 * d)],
  ['でも、散らかした人の<br>担当になったのは、', (t, d) => sDakeja(t, 2 * d)],
  ['夫だけじゃなかった。', (t, d) => sDakeja(t + d, 2 * d)],
  ['クローゼットの奥で、<br>いつか着る 妻の服が、', (t, d) => sItsuka(t, 2 * d)],
  ['妻の名前の札を付けて<br>待っている。', (t, d) => sItsuka(t + d, 2 * d)],
  ['妻は、値札がついたままの<br>ワンピースを、3着見つける。', sNefuda],
  ['夫と妻は、初めて同じ日に、<br>同じゴミ袋を持って並ぶ。', sNarabu],
  ['大みそかの夜。片づいたリビングで、<br>夫が 来年は月1でやる と言う。', sOmisoka],
  ['結果：散らかした人が<br>片づけたら、', (t, d) => sKekka(t, 4 * d)],
  ['大掃除は1日で終わった。', (t, d) => sKekka(t + d, 4 * d)],
  ['重かったのは掃除じゃなく、', (t, d) => sKekka(t + 2 * d, 4 * d)],
  ['ひとりで全員分を<br>片づけることだった。', (t, d) => sKekka(t + 3 * d, 4 * d)],
  ['大掃除の監督は、<br>手伝いじゃなく、', (t, d) => sHikikae(t, 4 * d)],
  ['自分の1年分の散らかしを、', (t, d) => sHikikae(t + d, 4 * d)],
  ['年末にまとめて人に渡すための、', (t, d) => sHikikae(t + 2 * d, 4 * d)],
  ['引き換え券だったのかもしれない。', (t, d) => sHikikae(t + 3 * d, 4 * d)],
  ['大掃除、家で<br>誰がいちばんやってる？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0777',
    v2: true,
    tt: 'main',
    hookLine: '12月30日、ソファで ここ汚れてるぞ と指さした夫の手に、ぞうきんとゴミ袋がドサッと落ちてくる。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '恋愛・人間関係',
    title: 'もしも大掃除が、散らかした人の担当だったら？',
    titleHtml: 'もしも大掃除が、<br>散らかした人の<br>担当だったら？',
    mood: 'hopeful', seed: 777, hits: [TP, P.at(9), P.at(16)], risers: [P.at(9)], impacts: [P.at(4, 0.5), P.at(16, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.3), 'bubble'], [P.at(5, 0.3), 'bubble'], [P.at(8, 0.0), 'whoosh'], [P.at(13, 0.3), 'bubble']],
    narr: NARR,
    ask: '大掃除、家で誰がいちばんやってる？',
    caption: 'もしも大掃除が、散らかした人の担当だったら？\n\n掃除機をかけていた妻が手を止めて、ぞうきんを持ったまま固まる夫を見る。\n妻たちの不満から。散らかすのは1年中、片づけは年末にまとめて私。\n1か所目。ソファの下から、夫の靴下が12足。\n2か所目。テレビの裏から、夫のゲームのケーブルが、絡まって山盛り。\n3か所目。夫の机の書類の山から、去年もらった年賀状の返事が出てくる。\nでも、散らかした人の担当になったのは、夫だけじゃなかった。\nクローゼットの奥で、いつか着る 妻の服が、妻の名前の札を付けて待っている。\n妻は、値札がついたままのワンピースを、3着見つける。\n夫と妻は、初めて同じ日に、同じゴミ袋を持って並ぶ。\n大みそかの夜。片づいたリビングで、夫が 来年は月1でやる と言う。\n\n結果：散らかした人が片づけたら、大掃除は1日で終わった。重かったのは掃除じゃなく、ひとりで全員分を片づけることだった。\n大掃除の監督は、手伝いじゃなく、自分の1年分の散らかしを、年末にまとめて人に渡すための、引き換え券だったのかもしれない。\n\n大掃除、家で誰がいちばんやってる？ コメントで教えて。\n\n※登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '大掃除', '年末', '男と女のもしも'],
    endStats: [['散らかした人が片づけたら', '1日で終わった', 'もしもの設定'], ['重かったのは', 'ひとりで全員分', ''], ['大掃除の監督 の正体', '引き換え券', 'かもしれない']],
    sources: '※登場する人物は架空です',
  },
});
