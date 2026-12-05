import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { label, pop, makePhone } from '../satire-kit.js';
import { makeSuit, makeSweat, makeDeskIsland, makeChair, poseClear, poseSit, TABLE_Y } from '../scenes/office.js';
import { makeTimer, planTimes } from '../scenes/fitness.js';
import { makeSet, makeCounter, makePot } from '../scenes/home.js';

// もしも座りっぱなしのお局が、30分ごとに立ったら？（人体の限界・台本 S177）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。朝から夕方までイスから立たず、お茶もコピーも郵便も ちょっと行ってきて と新人に頼むお局の回。
// 後半で 昼休みもイスでスマホを見たまま動かない新人 にも返す
// 一次資料で確認（2026/12/05）：厚生労働省 健康づくりのための身体活動・運動ガイド2023 推奨シート 成人版（https://www.mhlw.go.jp/content/001195866.pdf）
//   推奨事項：座位行動（座りっぱなし）の時間が長くなりすぎないように注意する
//   本文：長時間の座位行動をできる限り頻繁に（例えば、30分ごとに）中断（ブレイク）することが、食後血糖値や中性脂肪、インスリン抵抗性などの心血管代謝疾患のリスク低下に重要であることも報告されています
// 病気のリスクが何%下がる などの数字は出さない。1週間後・2週間後の変化は筋の中の描写（体の数値の変化は言わない）。お局の年齢や見た目をばかにしない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#e4e7ec', ground: '#8a8f99' }); hemi.intensity = 1.3;
const OTSUBONE = makeSuit({ woman: true, jacket: '#7a4a5a', hair: '#4a3026', glasses: true }); S.add(OTSUBONE); const sweatO = makeSweat(); OTSUBONE.userData.head.add(sweatO);
const SHINJIN = makeSuit({ woman: true, jacket: '#3a6a8a', hair: '#2a1e18' }); S.add(SHINJIN); const sweatS = makeSweat(); SHINJIN.userData.head.add(sweatS);
const SHINJIN2 = makeSuit({ jacket: '#4a4a5a', tie: '#3a8a5a' }); S.add(SHINJIN2);
const PAPER = box(0.32, 0.12, 0.24, mat('#fbfaf5')); SHINJIN.userData.arms[1].add(PAPER); PAPER.position.set(0, -0.62, 0.16);
const ENVS = [OTSUBONE, SHINJIN2].map(p => { const e = box(0.24, 0.14, 0.02, mat('#f4f0e4')); e.position.set(0, -0.66, 0.1); e.rotation.x = -0.3; p.userData.arms[1].add(e); return e; });
const PHONE = makePhone({ w: 0.12, h: 0.24 }); SHINJIN2.userData.arms[1].add(PHONE.g); PHONE.g.position.set(0, -0.66, 0.14); PHONE.g.rotation.x = -1.0;
PHONE.draw('v', (g, w, h) => { g.fillStyle = '#2a3048'; g.fillRect(0, 0, w, h); g.fillStyle = '#7ac0e8'; g.fillRect(30, 120, w - 60, 400); });
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：事務所（原点） ----------
room({ x: 0, w: 10, d: 8, h: 3.2, wall: '#e8eaee', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(0, 0, -1.2); S.add(DI);
const SEATS = DI.userData.seats; // 0,1 = x -0.75（-z 側 / +z 側）、2,3 = x 0.75
const CHAIR = makeChair('#5a3a4a'); S.add(CHAIR); // お局のイス（持ち上がる）
const TIMER = makeTimer({ w: 0.9, h: 0.38 }); S.add(TIMER);
const COPIER = new THREE.Group(); { const b = box(0.9, 1.0, 0.7, mat('#d8dbe0')); b.position.y = 0.5; COPIER.add(b); const t = box(0.9, 0.12, 0.7, mat('#b8bcc4')); t.position.y = 1.06; COPIER.add(t); const p = box(0.5, 0.04, 0.3, mat('#fbfaf5')); p.position.set(0, 1.14, 0); COPIER.add(p); const s = box(0.3, 0.12, 0.02, new THREE.MeshBasicMaterial({ color: '#6aa8e8' })); s.position.set(0.2, 0.95, 0.36); COPIER.add(s); } COPIER.position.set(3.4, 0, -3.2); S.add(COPIER);
const kopi = label('コピー取ってきて', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(kopi);
const guitto = label('グイッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(guitto);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const TASKS = [['お茶', '#3c9a5a'], ['コピー', '#3a7fd0'], ['郵便', '#c8242c']].map(([s, c]) => { const l = label(s, { w: 384, size: 110, color: '#fff', bg: c, sx: 0.5 }); S.add(l); return l; });
const chotto = label('ちょっと行ってきて', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(chotto);
const haa = label('はぁ…', { w: 384, size: 110, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(haa);
const jibun = label('自分で コピー機へ', { w: 900, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.0 }); S.add(jibun);

// ---------- B：給湯室（x=50） ----------
const BX = 50;
room({ x: BX, w: 6, d: 5, h: 3.0, wall: '#eef0e8', floor: '#9aa0a8' });
const CTR = makeCounter({ w: 2.6 }); CTR.position.set(BX, 0, -2.0); S.add(CTR);
const POT = makePot('#c8ccd4'); POT.position.set(BX + 0.6, 0.95, -2.0); S.add(POT);
const CUP = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 12), mat('#f4f4f2')); c.position.y = 0.06; CUP.add(c); const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.01, 12), mat('#8aa848')); tea.position.y = 0.11; CUP.add(tea); } S.add(CUP);
const ocha = label('自分のお茶は 自分で', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(ocha);

// ---------- C：廊下（x=100） ----------
const CX = 100;
room({ x: CX, w: 10, d: 4, h: 3.0, wall: '#e0e4ea', floor: '#8a8f99' });
const POST = new THREE.Group(); { const b = box(0.5, 1.2, 0.4, mat('#c8242c')); b.position.y = 0.6; POST.add(b); const s = box(0.3, 0.04, 0.05, mat('#222')); s.position.set(0, 1.0, 0.21); POST.add(s); } POST.position.set(CX + 2.6, 0, -1.6); S.add(POST);
const tsuite = label('新人まで ついて歩く', { w: 1000, size: 92, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.1 }); S.add(tsuite);

// ---------- D：国のガイド（x=150） ----------
const DX = 150;
flat(30, 20, '#2c3446', DX, -2);
const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const BOOK = new THREE.Group(); { const c = box(1.6, 2.1, 0.08, mat('#f4f4f0')); BOOK.add(c); const h = box(1.6, 0.36, 0.09, mat('#3c9a5a')); h.position.y = 0.87; BOOK.add(h); for (let i = 0; i < 6; i++) { const l = box(1.2, 0.05, 0.09, mat('#c8ccd4')); l.position.y = 0.45 - i * 0.22; BOOK.add(l); } } BOOK.position.set(DX, 2.0, -1); S.add(BOOK);
const kousei = label('厚生労働省 運動のガイド', { w: 1100, size: 88, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.8 }); S.add(kousei);
const ROWS = [['座りっぱなしを 長くしすぎない', 'rgba(70,80,130,.97)'], ['こまめに 例えば30分ごとに 中断', 'rgba(58,127,208,.97)'], ['血糖値や中性脂肪の リスク低下に大事', 'rgba(60,150,90,.97)']].map(([s, c]) => { const l = label(s, { w: 1400, size: 80, color: '#fff', bg: c, sx: 1.7 }); S.add(l); return l; });

// ---------- E：リモコン ----------
const REMOTE = new THREE.Group(); { const b = box(0.12, 0.34, 0.05, mat('#2a2c34')); REMOTE.add(b); for (let i = 0; i < 6; i++) { const k = box(0.03, 0.03, 0.02, mat(i === 0 ? '#c8242c' : '#9aa0aa')); k.position.set((i % 2 - 0.5) * 0.05, 0.1 - Math.floor(i / 2) * 0.06, 0.03); REMOTE.add(k); } } S.add(REMOTE);
const rimokon = label('リモコン', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(rimokon);

const LABELS = [kopi, guitto, katamaru, ...TASKS, chotto, haa, jibun, ocha, tsuite, kousei, ...ROWS, rimokon];
const PEOPLE = [OTSUBONE, SHINJIN, SHINJIN2];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatS.userData.set(0);
  TIMER.visible = false; CHAIR.position.set(SEATS[1].x, 0, -1.2 + SEATS[1].z + 0.15); CHAIR.rotation.set(0, 0, 0); CUP.visible = false; BOOK.visible = false; REMOTE.visible = false;
  PAPER.visible = true; ENVS.forEach(e => e.visible = false); PHONE.g.visible = false;
  S.background.set('#e4e7ec'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
const OX = SEATS[1].x, OZ = -1.2 + SEATS[1].z; const RY_O = -Math.PI / 2 + 0.45; // お局の席（+z 側。カメラの方を向く）
function seated(p, x = OX, z = OZ) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = Math.PI; poseSit(p); }
// お局は +z 側の席で、机に向かう（背中がカメラ）。サムネは横から
function otsuboneSit(t, rise = 0) {
  const p = OTSUBONE; p.visible = true; p.position.set(OX, 0, OZ); p.rotation.y = RY_O;
  const k = clamp(rise); p.userData.legs.forEach(l => l.rotation.x = -Math.PI / 2 * (1 - k)); p.position.y = -0.39 * (1 - k) + 0.25 * Math.sin(Math.PI * k) * 0.6;
  CHAIR.position.y = 0.55 * Math.sin(Math.PI * Math.min(1, k * 1.2)) * (k < 1 ? 1 : 0); CHAIR.rotation.x = -0.3 * k;
}
function timer(x, y, z, s = '30:00', col = '#7dff8a', sc = 1, ry = -0.9) { TIMER.visible = true; TIMER.position.set(x, y, z); TIMER.rotation.y = ry; TIMER.userData.set(s, col); TIMER.scale.setScalar(sc); }
function hookCam(u = 0) { look(OX - lerp(3.6, 3.3, u), 1.15, OZ + lerp(1.8, 1.6, u), OX + 0.1, 1.6, OZ - 0.25, 50); }
function shot0(t) { // 0秒＝サムネ：朝9時、イスに座ったまま コピー取ってきて と言いかけたお局の机に 30:00 のタイマーがパッと出て、イスがグイッと持ち上がる
  reset(); lift(0); const on = t > TP; const u = easeOut(clamp((t - TP) / 0.45));
  otsuboneSit(t, on ? u : 0); OTSUBONE.userData.arms[1].rotation.set(-1.2, 0, 0.2);
  say(kopi, t, -1, OX - 1.0, 1.05, OZ + 0.6, 0.62);
  if (on) { timer(OX, 1.55, -1.1, '30:00', '#7dff8a', easeOut(clamp((t - TP) / 0.2))); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(guitto, t, TP + 0.1, OX - 0.4, 0.6, OZ + 0.5, 0.36); sparkA.init([[OX, 1.55, -1.1]], 0.4, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // コピー用紙を抱えて走りかけた新人が、立ち上がったお局を見て固まる
  reset(); lift(150); otsuboneSit(t, 1); timer(OX, 1.55, -1.1, '29:5' + (9 - Math.floor(t) % 10));
  const k = clamp(t / (d * 0.35)); SHINJIN.visible = true; SHINJIN.position.set(lerp(OX - 2.6, OX - 1.3, ease(k)), 0, OZ + 0.9); SHINJIN.rotation.y = Math.PI / 2 - 0.3; SHINJIN.userData.arms[1].rotation.set(-0.9, 0, 0); SHINJIN.userData.arms[0].rotation.set(-0.9, 0, 0); if (k < 1) poseWalk(SHINJIN, t * 9, 0.8); else sweatS.userData.set(1, t);
  if (t > d * 0.5) say(katamaru, t, d * 0.5, OX - 1.3, 2.3, OZ + 0.9, 0.3);
  const u = ease(clamp(t / d)); look(OX - lerp(1.6, 1.4, u), 1.5, OZ + lerp(5.0, 4.7, u), OX - 0.6, 1.0, OZ + 0.2, 50);
  return S;
}
function sFuman(t, d) { // 新人たちの不満から。お茶もコピーも郵便も、全部 ちょっと行ってきて
  reset(); lift(150); seated(OTSUBONE); OTSUBONE.rotation.y = RY_O; seated(SHINJIN, SEATS[2].x, -1.2 + SEATS[2].z); SHINJIN.rotation.y = 0; SHINJIN.userData.head.rotation.x = 0.25; OTSUBONE.userData.arms[1].rotation.set(-1.4, 0, 0.3);
  TASKS.forEach((l, i) => { if (t > 0.2 + i * d * 0.12) say(l, t, 0.2 + i * d * 0.12, -0.6 + i * 0.6, 2.0, -1.2, 0.42); });
  if (t > d * 0.55) say(chotto, t, d * 0.55, OX + 0.2, 1.55, OZ + 0.4, 0.95);
  look(OX - 2.0, 1.9, OZ + 4.2, 0.0, 0.95, -1.2, 50);
  return S;
}
function sDay1(t, d) { // 1日目。30分ごとに立つたびに、お局がため息。でも、自分でコピー機へ
  reset(); lift(150); const k = clamp((t - d * 0.3) / (d * 0.55));
  if (t < d * 0.3) { otsuboneSit(t, 1); timer(OX, 1.55, -1.1, '0:00', '#ff5a4a', 1, 0.3); say(haa, t, 0.15, OX + 0.3, 2.35, OZ, 0.38); }
  else { OTSUBONE.visible = true; OTSUBONE.position.set(lerp(OX, 3.4, ease(k)), 0, lerp(OZ, -2.4, ease(k))); OTSUBONE.rotation.y = Math.atan2(3.4 - OX, -2.4 - OZ); if (k < 1) poseWalk(OTSUBONE, t * 6, 0.6); else { OTSUBONE.rotation.y = Math.PI; OTSUBONE.userData.arms.forEach(a => a.rotation.set(-0.9, 0, 0)); } say(jibun, t, d * 0.35, 2.4, 2.55, -2.4, 0.95); }
  setHud('30分ごとに立つ', '1日目', 1);
  look(-1.2, 1.8, 4.6, 1.3, 1.0, -1.8, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。お局が、給湯室で、自分のお茶を自分で入れる
  reset(); lift(150); OTSUBONE.visible = true; OTSUBONE.position.set(BX + 0.3, 0, -1.4); OTSUBONE.rotation.y = Math.PI; OTSUBONE.userData.arms[1].rotation.set(-1.3, 0, -0.1); OTSUBONE.userData.arms[0].rotation.set(-1.1, 0, 0.1);
  CUP.visible = true; CUP.position.set(BX + 0.1, 0.95, -1.85);
  if (t > d * 0.4) say(ocha, t, d * 0.4, BX + 0.2, 2.4, -1.6, 0.95);
  setHud('30分ごとに立つ', '1週間後', 1);
  look(BX + 2.4, 1.7, 1.4, BX + 0.1, 1.0, -1.6, 50);
  return S;
}
function sWeek2(t, d) { // 2週間後。昼休みもイスでスマホを見ていた新人まで、お局について郵便を出しに歩く
  reset(); lift(150); const k = clamp(t / d);
  if (t < d * 0.35) { seated(SHINJIN2, SEATS[3].x, -1.2 + SEATS[3].z); SHINJIN2.rotation.y = Math.PI; PHONE.g.visible = true; SHINJIN2.userData.arms[1].rotation.set(-1.1, 0, 0); SHINJIN2.userData.head.rotation.x = 0.4; look(SEATS[3].x + 3.0, 1.45, -1.2 + SEATS[3].z + 1.6, SEATS[3].x, 0.9, -1.2 + SEATS[3].z, 50); setHud('30分ごとに立つ', '2週間後', 1); return S; }
  [OTSUBONE, SHINJIN2].forEach((p, i) => { p.visible = true; p.position.set(CX - 2.2 + k * 4.0 - i * 1.0, 0, -0.9 + i * 0.1); p.rotation.y = Math.PI / 2; poseWalk(p, t * 6 + i, 0.6); ENVS[i].visible = true; p.userData.arms[1].rotation.x = -0.5; });
  if (t > d * 0.5) say(tsuite, t, d * 0.5, CX + 0.2, 2.45, -1.0, 1.05);
  setHud('30分ごとに立つ', '2週間後', 1);
  look(CX + 0.4, 1.7, 5.4, CX + 0.2, 1.0, -1.0, 50);
  return S;
}
function sNaze(t, d) { // でも、なぜ30分なのか
  reset(); lift(150); timer(OX, 1.55, -1.1, '30:00', '#7dff8a'); seated(OTSUBONE); OTSUBONE.rotation.y = RY_O;
  const u = ease(clamp(t / d)); look(OX - lerp(3.0, 1.6, u), 1.6, OZ + lerp(1.6, 0.6, u), OX, 1.4, -1.1, 50);
  return S;
}
function dataBg() { S.background.set('#242a3a'); hemi.intensity = 1.2; }
function dataCam() { look(DX, 2.3, 4.6, DX, 2.2, -1, 50); }
function sKuni(t, d) { // 国の運動のガイドに、こう書いてある（厚生労働省）
  reset(); lift(220); dataBg(); BOOK.visible = true; BOOK.rotation.y = (1 - easeOut(clamp(t / 0.8))) * 0.6;
  say(kousei, t, 0.3, DX, 3.15, -0.6, 1.8);
  dataCam();
  return S;
}
function sRow(t, d, i) { // ガイドの文を1行ずつ
  reset(); lift(240); dataBg(); say(kousei, t, -1, DX, 3.15, -0.6, 1.8);
  ROWS.forEach((l, j) => { if (j < i) say(l, t, -1, DX, 2.6 - j * 0.55, -0.5, 1.7); else if (j === i) say(l, t, 0.2, DX, 2.6 - j * 0.55, -0.5, 1.7); });
  setTop('厚生労働省の運動のガイド', i === 1 ? '例えば30分ごとに' : i === 0 ? '座りっぱなしに注意' : '血糖値・中性脂肪', fade(t, 0.3, d, 0.25), i === 1 ? GOLD : '#9ad0a8');
  dataCam();
  return S;
}
function sKekka(t, d) { // 結果：30分ごとに立ったら、お局の机から ちょっと行ってきて が消えた。動いたのは新人じゃなく、お局の脚だった
  reset(); lift(150); OTSUBONE.visible = true; OTSUBONE.position.set(OX, 0, OZ + 0.3); OTSUBONE.rotation.y = 0.3; timer(0.1, 1.6, -1.1, '30:00', '#7dff8a', 1, 0);
  seated(SHINJIN, SEATS[2].x, -1.2 + SEATS[2].z); SHINJIN.rotation.y = 0; SHINJIN.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0));
  setTop('結果：動いたのは', 'お局の脚', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(OX + lerp(1.2, 1.4, u), 1.6, OZ + lerp(5.0, 5.6, u), OX + 0.6, 1.0, -0.9, 50);
  return S;
}
function sRimokon(t, d) { // ちょっと行ってきて は、仕事の頼みごとじゃなく、自分のイスから立たないでいるための、リモコンだったのかもしれない
  reset(); lift(120); seated(OTSUBONE); OTSUBONE.rotation.y = RY_O; OTSUBONE.userData.arms[1].rotation.set(-1.3, 0, 0.2);
  say(chotto, t, 0.1, OX - 0.6, 1.75, OZ + 0.5, 0.85);
  if (t > d * 0.33) { OTSUBONE.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.12); OTSUBONE.userData.arms[1].localToWorld(v); REMOTE.visible = true; REMOTE.position.copy(v); REMOTE.rotation.set(-0.3, -0.6, 0); REMOTE.scale.setScalar(easeOut(clamp((t - d * 0.33) / 0.3))); }
  if (t > d * 0.68) say(rimokon, t, d * 0.68, OX - 1.0, 1.25, OZ + 0.5, 0.5);
  look(OX - 3.0, 1.5, OZ + 2.0, OX - 0.2, 1.0, OZ - 0.1, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); otsuboneSit(t, 1); OTSUBONE.userData.arms[1].rotation.set(-1.2, 0, 0.2); timer(OX, 1.55, -1.1, '30:00'); lift(0); hookCam(0.7); return S; }

const NARR = { 'コピー用紙': 'こぴーようし', '抱えて': 'かかえて', '走りかけた': 'はしりかけた', '新人': 'しんじん', '立ち上がった': 'たちあがった', 'お局': 'おつぼね', '固まる': 'かたまる', '新人たち': 'しんじんたち', '不満': 'ふまん', 'お茶': 'おちゃ', '郵便': 'ゆうびん', '全部': 'ぜんぶ', '行ってきて': 'いってきて', '1日目': 'いちにちめ', '30分': 'さんじゅっぷん', '立つ': 'たつ', 'ため息': 'ためいき', '自分': 'じぶん', 'コピー機': 'こぴーき', '1週間後': 'いっしゅうかんご', '給湯室': 'きゅうとうしつ', '入れる': 'いれる', '2週間後': 'にしゅうかんご', '昼休み': 'ひるやすみ', '見ていた': 'みていた', '出しに': 'だしに', '歩く': 'あるく', '国': 'くに', '運動': 'うんどう', '書いてある': 'かいてある', '厚生労働省': 'こうせいろうどうしょう', '座りっぱなし': 'すわりっぱなし', '時間': 'じかん', '長く': 'ながく', '注意': 'ちゅうい', '長く座る': 'ながくすわる', '中断': 'ちゅうだん', '食後': 'しょくご', '血糖値': 'けっとうち', '中性脂肪': 'ちゅうせいしぼう', '下げる': 'さげる', '大事': 'だいじ', '報告': 'ほうこく', '結果：': '結果、', '立ったら': 'たったら', '机': 'つくえ', '消えた': 'きえた', '動いた': 'うごいた', '脚': 'あし', '仕事': 'しごと', '頼みごと': 'たのみごと', '立たない': 'たたない', '1日': 'いちにち', '何時間': 'なんじかん', '座ってる': 'すわってる' };
const P = planTimes([
  ['コピー用紙を抱えて<br>走りかけた新人が、', (t, d) => sKatamaru(t, 2 * d)],
  ['立ち上がったお局を見て<br>固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['新人たちの不満から。<br>お茶もコピーも郵便も、', (t, d) => sFuman(t, 2 * d)],
  ['全部 ちょっと行ってきて。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。30分ごとに立つたびに、<br>お局がため息。', (t, d) => sDay1(t, 2 * d)],
  ['でも、自分でコピー機へ。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。お局が、給湯室で、<br>自分のお茶を自分で入れる。', sWeek1],
  ['2週間後。昼休みもイスで<br>スマホを見ていた新人まで、', (t, d) => sWeek2(t, 2 * d)],
  ['お局について<br>郵便を出しに歩く。', (t, d) => sWeek2(t + d, 2 * d)],
  ['でも、なぜ30分なのか。', sNaze],
  ['国の運動のガイドに、<br>こう書いてある（厚生労働省）。', sKuni],
  ['座りっぱなしの時間が、長く<br>なりすぎないように注意する。', (t, d) => sRow(t, d, 0)],
  ['長く座るのを、<br>できるだけこまめに、', (t, d) => sRow(t, 2 * d, 1)],
  ['たとえば30分ごとに<br>中断する。', (t, d) => sRow(t + d, 2 * d, 1)],
  ['それが、食後の血糖値や<br>中性脂肪などのリスクを', (t, d) => sRow(t, 2 * d, 2)],
  ['下げるのに大事だと<br>報告されている。', (t, d) => sRow(t + d, 2 * d, 2)],
  ['結果：30分ごとに立ったら、<br>お局の机から', (t, d) => sKekka(t, 4 * d)],
  ['ちょっと行ってきて が消えた。', (t, d) => sKekka(t + d, 4 * d)],
  ['動いたのは新人じゃなく、', (t, d) => sKekka(t + 2 * d, 4 * d)],
  ['お局の脚だった。', (t, d) => sKekka(t + 3 * d, 4 * d)],
  ['ちょっと行ってきて は、<br>仕事の頼みごとじゃなく、', (t, d) => sRimokon(t, 3 * d)],
  ['自分のイスから<br>立たないでいるための、', (t, d) => sRimokon(t + d, 3 * d)],
  ['リモコンだったのかもしれない。', (t, d) => sRimokon(t + 2 * d, 3 * d)],
  ['1日、何時間座ってる？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0773',
    v2: true,
    tt: 'main',
    hookLine: '朝9時、イスに座ったまま コピー取ってきて と言いかけたお局の机に 30:00 のタイマーがパッと出て、イスがグイッと持ち上がる。',
    series: '人体の限界',
    hookType: 'H1',
    cat: '体・健康',
    title: 'もしも座りっぱなしのお局が、30分ごとに立ったら？',
    titleHtml: 'もしも<br>座りっぱなしの<br>お局が、30分ごとに<br>立ったら？',
    mood: 'calm', seed: 773, hits: [TP, P.at(13), P.at(17)], risers: [P.at(9)], impacts: [P.at(13, 0.4), P.at(17, 0.2)],
    sfx: [[0.05, 'alarm'], [TP, 'whoosh'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.2), 'alarm'], [P.at(6, 0.3), 'bubble'], [P.at(8, 0.3), 'whoosh'], [P.at(9, 0.2), 'alarm']],
    narr: NARR,
    ask: '1日、何時間座ってる？',
    caption: 'もしも座りっぱなしのお局が、30分ごとに立ったら？\n\nコピー用紙を抱えて走りかけた新人が、立ち上がったお局を見て固まる。\n新人たちの不満から。お茶もコピーも郵便も、全部 ちょっと行ってきて。\n1日目。30分ごとに立つたびに、お局がため息。でも、自分でコピー機へ。\n1週間後。お局が、給湯室で、自分のお茶を自分で入れる。\n2週間後。昼休みもイスでスマホを見ていた新人まで、お局について郵便を出しに歩く。\nでも、なぜ30分なのか。\n国の運動のガイドに、こう書いてある（厚生労働省）。\n座りっぱなしの時間が、長くなりすぎないように注意する。\n長く座るのを、できるだけこまめに、たとえば30分ごとに中断する。\nそれが、食後の血糖値や中性脂肪などのリスクを下げるのに大事だと報告されている。\n\n結果：30分ごとに立ったら、お局の机から ちょっと行ってきて が消えた。動いたのは新人じゃなく、お局の脚だった。\nちょっと行ってきて は、仕事の頼みごとじゃなく、自分のイスから立たないでいるための、リモコンだったのかもしれない。\n\n1日、何時間座ってる？ コメントで教えて。\n\n※登場する人物は架空です\n出典：厚生労働省 健康づくりのための身体活動・運動ガイド2023（推奨シート 成人版）',
    hashtags: ['もしもラボ', 'もしも', '座りっぱなし', 'お局', '人体の限界'],
    endStats: [['座りっぱなし', '長くなりすぎないように', '厚生労働省・運動のガイド'], ['こまめに中断', '例えば30分ごと', '厚生労働省・運動のガイド'], ['ちょっと行ってきて の正体', 'リモコン', 'かもしれない']],
    sources: '出典：厚生労働省 健康づくりのための身体活動・運動ガイド2023',
  },
});
