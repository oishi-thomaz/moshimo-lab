import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { label, pop } from '../satire-kit.js';
import { makeSweat, makeSuit, makeMeetingRoom, makeDeskIsland, poseClear, poseSit, poseSlump, TABLE_Y } from '../scenes/office.js';
import { makeTimer, planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしも1か月、毎日15分の昼寝をしたら？（人体の限界・台本 S161）
// 2026/11/30 ゆうと承認（投稿サーバーで ok）。昼休みもショート動画を見て、午後の会議でこっくりする会社員（と、昼寝はサボり と言う部長）の回
// 数字（一次資料で確認・2026/11/30）：
//  厚生労働省の健康情報サイト（kennet.mhlw.go.jp）の睡眠の解説書 良い目覚めは良い眠りから 知っているようで知らない睡眠のこと（解説書・リーフレット）：
//   どうしても昼寝が必要な場合は昼食後から午後3時の間で、働く世代は30分以内（リタイア世代は15分以内）にとどめる
//  同じサイトの 快眠と生活習慣：昼寝は午後の眠気を解消し活力を与えてくれます。15分程度の長さで十分です
//  不眠の人は昼寝を避ける の文は台本どおり（2026/11/28 の確認）。作業効率が何%上がる などの数字は使わない
//  15分は 30分以内 の中の設定（研究の数字ではない、と画面に出す）。1週間後・2週間後の変化は筋の中の描写。実在のアプリ画面・ロゴは出さない

const GOLD = '#ffd27a', BLUE = '#7fc8ff', GREEN = '#9be86a';
const { S, flat, room, hemi } = makeSet({ bg: '#dfe3e8', ground: '#8a8f99' }); hemi.intensity = 1.3;
const ME = makeSuit({ jacket: '#3a4256', tie: '#3a6ab2' }); S.add(ME); const sweatM = makeSweat(); ME.userData.head.add(sweatM);
const BUCHO = makeSuit({ old: true, bald: true, jacket: '#2a2e38', glasses: true }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const OTHERS = [makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), makeSuit({ jacket: '#56504a', tie: '#5a8a4a' })]; OTHERS.forEach(p => S.add(p));
const DOC = box(0.3, 0.02, 0.42, mat('#fbfaf5')); S.add(DOC);
const PHONE = box(0.12, 0.015, 0.22, mat('#15161c')); S.add(PHONE);
const PSCR = box(0.1, 0.005, 0.19, new THREE.MeshBasicMaterial({ color: '#6aa8e8' })); S.add(PSCR);

// ---------- A：会議室（原点） ----------
const MR = makeMeetingRoom(); S.add(MR); MR.userData.board.set(['定例 14:00']);
const SEATS = MR.userData.seats; // 0,2,4 奥（手前を向く） 1,3,5 手前
const TIMER = makeTimer({ w: 0.9, h: 0.38 }); S.add(TIMER);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points);
const kokkuri = label('こっくり', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.55 }); S.add(kokkuri);
const hatt = label('はっ', { w: 384, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.42 }); S.add(hatt);
const douga = label('動画を見ないと 休んだ気がしない', { w: 1300, size: 82, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.5 }); S.add(douga);
const mabuta = label('まぶたが 落ちてこない', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.1 }); S.add(mabuta);
const sabori = label('昼寝はサボり', { w: 768, size: 100, color: '#fff', bg: 'rgba(110,116,128,.96)', sx: 0.85 }); S.add(sabori);
const kossori = label('こっそり', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(kossori);

// ---------- B：昼休みの席（x=60） ----------
const BX = 60;
room({ x: BX, w: 8, d: 6, h: 3.0, wall: '#e6e9ee', floor: '#8a8f99' });
const DZ = 1.6;
const DI = makeDeskIsland(2); DI.position.set(BX, 0, DZ); S.add(DI);
const DSEATS = DI.userData.seats;
const fuseru = label('スマホを 伏せて', { w: 768, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.9 }); S.add(fuseru);

// ---------- C：国の解説（x=120） ----------
const CX = 120;
flat(30, 20, '#2c3446', CX, -2);
const BACKC = box(18, 8, 0.2, mat('#242a3a')); BACKC.position.set(CX, 4, -6); S.add(BACKC);
const CLOCK = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 40), mat('#fbfaf5')); f.rotation.x = Math.PI / 2; CLOCK.add(f); const r = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 40), mat('#3a3e48')); CLOCK.add(r); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const tk = box(0.05, 0.16, 0.02, mat('#3a3e48')); tk.position.set(Math.sin(a) * 0.85, Math.cos(a) * 0.85, 0.05); tk.rotation.z = -a; CLOCK.add(tk); } } S.add(CLOCK);
const HH = box(0.06, 0.5, 0.02, mat('#2a2e38')); HH.geometry.translate(0, 0.25, 0); S.add(HH);
const MH = box(0.04, 0.75, 0.02, mat('#2a2e38')); MH.geometry.translate(0, 0.37, 0); S.add(MH);
const WEDGE = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32, 0, Math.PI / 3), new THREE.MeshBasicMaterial({ color: '#9be86a', transparent: true, opacity: 0.75 })); S.add(WEDGE);
const mhlw = label('厚生労働省の 睡眠の解説', { w: 1100, size: 88, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 1.45 }); S.add(mhlw);
const gogo3 = label('午後3時前・30分以内', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.35 }); S.add(gogo3);
const yoru = label('夜に眠れない人は なるべく避ける', { w: 1300, size: 82, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.6 }); S.add(yoru);
const settei = label('15分は 30分以内の中の設定', { w: 1200, size: 86, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.5 }); S.add(settei);
const juugo = label('15分程度で十分（同じサイト）', { w: 1200, size: 82, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.45 }); S.add(juugo);

// ---------- 結果・ひねり ----------
const nemuke = label('眠気', { w: 384, size: 110, color: '#fff', bg: 'rgba(110,116,128,.96)', sx: 0.42 }); S.add(nemuke);
const tenimotsu = label('手荷物', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(tenimotsu);
const BAG = new THREE.Group(); { const b = box(0.5, 0.4, 0.2, mat('#6a4a32')); b.position.y = 0.2; BAG.add(b); const h = box(0.24, 0.12, 0.04, mat('#4a3222')); h.position.y = 0.45; BAG.add(h); } S.add(BAG);
const owatta = label('寝落ちせずに 終わった', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.15 }); S.add(owatta);

const LABELS = [kokkuri, hatt, douga, mabuta, sabori, kossori, fuseru, mhlw, gogo3, yoru, settei, juugo, nemuke, tenimotsu, owatta];
const PEOPLE = [ME, BUCHO, ...OTHERS];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); sweatB.userData.set(0);
  TIMER.visible = false; DOC.visible = false; PHONE.visible = false; PSCR.visible = false; CLOCK.visible = false; HH.visible = false; MH.visible = false; WEDGE.visible = false; BAG.visible = false;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function setTimer(s, col, x, y, z, sc = 1) { TIMER.visible = true; TIMER.userData.set(s, col); TIMER.position.set(x, y, z); TIMER.scale.setScalar(sc); }
const TP = 0.3;
// 会議：会社員は奥の真ん中の席（SEATS[2]）、部長はホワイトボードの前に立つ
function meeting(t, nod = 0) {
  const s = SEATS[2]; ME.visible = true; ME.position.set(s.x, 0, s.z); ME.rotation.y = s.ry; poseSit(ME); ME.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0));
  ME.userData.head.rotation.x = nod * (0.45 + Math.sin(t * 2.5) * 0.12);
  ME.updateMatrixWorld(); const v = new THREE.Vector3(0, 0.82, 0.55); ME.localToWorld(v); DOC.visible = true; DOC.position.set(v.x, TABLE_Y + 0.05, -0.95);
  [[OTHERS[0], SEATS[0]], [OTHERS[1], SEATS[4]]].forEach(([p, q]) => { p.visible = true; p.position.set(q.x, 0, q.z); p.rotation.y = q.ry; poseSit(p); p.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0)); });
  BUCHO.visible = true; BUCHO.position.set(1.25, 0, -2.4); BUCHO.rotation.y = -0.5;
}
function thumbCam(u = 0) { look(lerp(0.3, 0.25, u), lerp(2.35, 2.3, u), lerp(1.9, 1.7, u), 0.1, 1.72, -1.7, 50); }
function meetCam(u = 0) { look(lerp(0.35, 0.3, u), lerp(2.6, 2.55, u), lerp(3.0, 2.7, u), 0.3, 1.45, -1.7, 50); }
function shot0(t) { // 0秒＝サムネ：午後2時の会議室で、こっくりした会社員の頭の上に、15:00 のタイマーがパッと出る
  reset(); lift(0); meeting(t, 1);
  say(kokkuri, t, -1, -0.75, 1.25, -1.2, 0.45);
  if (t > TP) { const k = easeOut(clamp((t - TP) / 0.25)); setTimer('15:00', '#7dff8a', 0.0, 1.78, -1.3, 0.6 + 0.25 * k); sparkA.init([[0, 1.78, -1.3]], 0.4, 0.4); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  thumbCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // にらむ部長の前で、資料を持ったまま、会社員がはっと固まる
  reset(); lift(150); meeting(t, t < d * 0.35 ? 1 : 0); BUCHO.userData.arms[1].rotation.set(-1.4, 0, 0.3); BUCHO.rotation.y = -0.9;
  if (t > d * 0.35) { ME.userData.arms.forEach(a => a.rotation.set(-1.4, 0, 0)); ME.userData.head.rotation.x = -0.1; sweatM.userData.set(1, t); say(hatt, t, d * 0.35, -0.45, 1.9, -1.6, 0.36); }
  setTimer('15:00', '#7dff8a', 0.0, 1.78, -1.3, 0.7);
  const u = ease(clamp(t / d)); look(lerp(0.7, 0.6, u), 2.3, lerp(2.4, 2.1, u), 0.6, 1.35, -1.9, 50);
  return S;
}
function deskNap(k = 1, t = 0) { const s = DSEATS[0]; ME.visible = true; ME.position.set(BX + s.x, 0, DZ + s.z); ME.rotation.y = s.ry; poseSlump(ME, k); PHONE.visible = true; PSCR.visible = k < 0.5; PHONE.position.set(BX + s.x + 0.3, TABLE_Y + 0.03, DZ + s.z * 0.45); PSCR.position.set(PHONE.position.x, PHONE.position.y + 0.012, PHONE.position.z); }
function sIibun(t, d) { // 本人の言い分から。昼休みは、動画を見ないと休んだ気がしない
  reset(); lift(150); const s = DSEATS[0]; ME.visible = true; ME.position.set(BX + s.x, 0, DZ + s.z); ME.rotation.y = s.ry; poseSit(ME); ME.userData.arms[1].rotation.set(-1.4, 0, 0.2); ME.userData.head.rotation.x = 0.35;
  ME.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); ME.userData.arms[1].localToWorld(v); PHONE.visible = true; PSCR.visible = true; PHONE.position.copy(v); PHONE.rotation.set(-1.2, 0, 0); PSCR.position.set(v.x, v.y, v.z + 0.012); PSCR.rotation.set(-1.2, 0, 0);
  if (t > d * 0.3) say(douga, t, d * 0.3, BX + s.x + 0.3, 1.6, DZ + s.z, 1.1);
  setHud('昼休み', '12:30', 1);
  look(BX + s.x + 1.1, 2.3, DZ + s.z - 2.7, BX + s.x, 1.0, DZ + s.z + 0.2, 50);
  return S;
}
function sDay1(t, d) { // 1日目。昼休み、スマホを伏せて、15分だけ机に突っ伏す
  reset(); lift(150); PHONE.rotation.set(0, 0, 0); PSCR.rotation.set(0, 0, 0); const k = clamp((t - d * 0.35) / 0.5); deskNap(k, t); const s = DSEATS[0];
  if (t < d * 0.4) say(fuseru, t, 0.2, BX + s.x + 0.3, 1.6, DZ + s.z, 0.75);
  if (k >= 1) { const left = Math.max(0, 900 - Math.floor((t - d * 0.45) * 220)); setTimer(Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), '#7dff8a', BX + s.x, 1.5, DZ + s.z - 0.2, 0.6); }
  setHud('毎日15分の昼寝', '1日目', 1);
  look(BX + s.x + 1.1, 2.3, DZ + s.z - 2.7, BX + s.x, 1.0, DZ + s.z + 0.2, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。午後2時の会議で、まぶたが落ちてこない
  reset(); lift(150); meeting(t, 0); ME.userData.head.rotation.x = -0.05; BUCHO.userData.arms[1].rotation.set(-1.2 + Math.sin(t * 3) * 0.2, 0, 0.3);
  if (t > d * 0.35) say(mabuta, t, d * 0.35, 0.0, 2.05, -1.4, 0.95);
  setHud('毎日15分の昼寝', '1週間後', 1);
  meetCam(0.6);
  return S;
}
function sWeek2(t, d) { // 2週間後。昼寝はサボり と言っていた部長が、こっそり隣で突っ伏している
  reset(); lift(150); deskNap(1, t); const s2 = DSEATS[2]; BUCHO.visible = true; BUCHO.position.set(BX + s2.x, 0, DZ + s2.z); BUCHO.rotation.y = s2.ry; poseSlump(BUCHO, 1);
  say(sabori, t, 0.2, BX + 0.3, 1.5, DZ + s2.z, 0.7); if (t > d * 0.45) { sabori.visible = false; say(kossori, t, d * 0.45, BX + s2.x, 1.45, DZ + s2.z, 0.5); }
  setHud('毎日15分の昼寝', '2週間後', 1);
  look(BX + 0.3, 2.5, DZ + DSEATS[0].z - 2.8, BX, 0.9, DZ + DSEATS[0].z + 0.3, 50);
  return S;
}
function sNaze(t, d) { // でも、なぜ15分なのか
  reset(); lift(150); deskNap(1, t); const s = DSEATS[0]; setTimer('15:00', '#7dff8a', BX + s.x, 1.5, DZ + s.z - 0.2, 0.6);
  const u = ease(clamp(t / d)); look(BX + s.x + lerp(1.1, 1.6, u), lerp(2.3, 2.6, u), DZ + s.z - lerp(2.7, 2.9, u), BX + s.x, 1.0, DZ + s.z + 0.2, 50);
  return S;
}
function clock(minK = 0, wedge = 0) {
  CLOCK.visible = true; CLOCK.scale.setScalar(0.75); CLOCK.position.set(CX, 1.75, -1.2); HH.visible = true; MH.visible = true; HH.scale.setScalar(0.75); MH.scale.setScalar(0.75); HH.position.set(CX, 1.75, -1.13); MH.position.set(CX, 1.75, -1.12);
  const hr = 13 + minK * 2; HH.rotation.z = -(hr % 12) / 12 * Math.PI * 2; MH.rotation.z = -(minK * 2 % 1) * Math.PI * 2;
  WEDGE.visible = wedge > 0; WEDGE.scale.setScalar(0.75); WEDGE.position.set(CX, 1.75, -1.15); WEDGE.material.opacity = 0.7 * wedge;
}
function dataCam() { look(CX, 1.6, 4.6, CX, 1.45, -1.2, 50); }
function sKuni(t, d) { // 国の健康サイトの睡眠の解説に、こう書いてある（厚生労働省）
  reset(); lift(160); clock(clamp(t / d) * 0.5, 0); say(mhlw, t, 0.3, CX, 3.05, -1.0, 1.2);
  setHud('厚生労働省', '健康情報サイト', 1);
  dataCam();
  return S;
}
function sGogo3(t, d) { // 日中に眠いときは、午後3時前までに、30分以内の昼寝が効果的
  reset(); lift(160); clock(0.5 + 0.5 * easeOut(clamp(t / d)), easeOut(clamp((t - d * 0.3) / 0.6))); say(mhlw, t, -1, CX, 3.05, -1.0, 1.2);
  if (t > d * 0.35) say(gogo3, t, d * 0.35, CX, 2.7, -0.9, 1.15);
  setTop('昼寝（働く世代）', '30分以内', fade(t, d * 0.35, d, 0.25), GREEN); setHud('厚生労働省', '睡眠の解説', 1);
  dataCam();
  return S;
}
function sYoru(t, d) { // ただし、夜に眠れない人は、なるべく昼寝を避ける
  reset(); lift(160); clock(1, 0.4); say(yoru, t, 0.3, CX, 2.85, -0.9, 1.4);
  setHud('厚生労働省', '睡眠の解説', 1);
  dataCam();
  return S;
}
function sSettei(t, d) { // 15分は、30分以内 の中の設定。寝すぎないのがコツ
  reset(); lift(160); clock(1, 1); say(settei, t, 0.3, CX, 3.05, -1.0, 1.3); if (t > d * 0.45) say(juugo, t, d * 0.45, CX, 2.7, -0.9, 1.25);
  setTop('この回の昼寝', '15分', fade(t, 0.3, d, 0.25), BLUE); setHud('研究の数字ではない', '設定', 1);
  dataCam();
  return S;
}
function sKekka(t, d) { // 結果：午後3時前の短い昼寝で、午後の会議は寝落ちせずに終わった。変えたのは、昼休みのスマホの15分だけだった
  reset(); lift(150); meeting(t, 0); ME.userData.head.rotation.x = -0.05; BUCHO.userData.arms[1].rotation.set(-1.0, 0, 0.3);
  if (t > d * 0.6) say(owatta, t, d * 0.6, 0.0, 2.1, -1.4, 1.0);
  setTop('結果', '寝落ちなし', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.3, 0.2, u), lerp(2.0, 2.2, u), lerp(3.0, 3.8, u), 0.1, 1.45, -1.5, 50);
  return S;
}
function sTenimotsu(t, d) { // 昼休みの動画は、休けいじゃなく、午後の眠気を、会議室まで持ち込むための、手荷物だったのかもしれない
  reset(); lift(150);
  ME.visible = true; const k = clamp(t / (d * 0.7)); ME.position.set(lerp(-3.4, -1.4, k), 0, 0.8); ME.rotation.y = Math.PI / 2; poseWalk(ME, t * 6, k < 1 ? 0.8 : 0);
  ME.userData.arms[0].rotation.set(0, 0, 0); ME.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0); ME.userData.arms[0].localToWorld(v); v.z += 0.12; BAG.visible = true; BAG.position.set(v.x, v.y - 0.3, v.z); BAG.rotation.y = Math.PI / 2;
  say(nemuke, t, 0.3, BAG.position.x, BAG.position.y + 0.75, BAG.position.z + 0.2, 0.38); if (t > d * 0.55) say(tenimotsu, t, d * 0.55, -1.6, 2.4, 0.6, 0.55);
  look(-1.5, 1.6, 5.6, -1.9, 0.95, 0.5, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); meeting(t, 1); setTimer('15:00', '#7dff8a', 0.0, 1.78, -1.3, 0.85); say(kokkuri, t, -1, -0.75, 1.25, -1.2, 0.45); thumbCam(0); return S; }

const NARR = { 'にらむ': 'にらむ', '部長': 'ぶちょう', '前': 'まえ', '資料': 'しりょう', '持った': 'もった', '会社員': 'かいしゃいん', '固まる': 'かたまる', '本人': 'ほんにん', '言い分': 'いいぶん', '昼休み': 'ひるやすみ', '動画': 'どうが', '見ない': 'みない', '休んだ気': 'やすんだき', '1日目': 'いちにちめ', '伏せて': 'ふせて', '15分': 'じゅうごふん', '机': 'つくえ', '突っ伏す': 'つっぷす', '1週間後': 'いっしゅうかんご', '午後2時': 'ごごにじ', '会議': 'かいぎ', '落ちてこない': 'おちてこない', '2週間後': 'にしゅうかんご', '昼寝': 'ひるね', '言っていた': 'いっていた', '隣': 'となり', '突っ伏している': 'つっぷしている', '国': 'くに', '健康': 'けんこう', '睡眠': 'すいみん', '解説': 'かいせつ', '書いてある': 'かいてある', '日中': 'にっちゅう', '眠い': 'ねむい', '午後3時前': 'ごごさんじまえ', '30分以内': 'さんじゅっぷんいない', '効果的': 'こうかてき', '夜': 'よる', '眠れない': 'ねむれない', '人': 'ひと', '避ける': 'さける', '中': 'なか', '設定': 'せってい', '寝すぎない': 'ねすぎない', '結果：': '結果、', '短い': 'みじかい', '午後': 'ごご', '寝落ち': 'ねおち', '終わった': 'おわった', '変えた': 'かえた', '休けい': 'きゅうけい', '眠気': 'ねむけ', '会議室': 'かいぎしつ', '持ち込む': 'もちこむ', '手荷物': 'てにもつ', '何分': 'なんぷん', '派': 'は' };
const P = planTimes([
  ['にらむ部長の前で、<br>資料を持ったまま、', (t, d) => sKatamaru(t, 2 * d)],
  ['会社員がはっと固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['本人の言い分から。<br>昼休みは、動画を見ないと', (t, d) => sIibun(t, 2 * d)],
  ['休んだ気がしない。', (t, d) => sIibun(t + d, 2 * d)],
  ['1日目。昼休み、スマホを伏せて、<br>15分だけ机に突っ伏す。', sDay1],
  ['1週間後。午後2時の会議で、<br>まぶたが落ちてこない。', sWeek1],
  ['2週間後。昼寝はサボり と<br>言っていた部長が、', (t, d) => sWeek2(t, 2 * d)],
  ['こっそり隣で突っ伏している。', (t, d) => sWeek2(t + d, 2 * d)],
  ['でも、なぜ15分なのか。', sNaze],
  ['国の健康サイトの睡眠の解説に、<br>こう書いてある（厚生労働省）。', sKuni],
  ['日中に眠いときは、<br>午後3時前までに、', (t, d) => sGogo3(t, 2 * d)],
  ['30分以内の昼寝が効果的。', (t, d) => sGogo3(t + d, 2 * d)],
  ['ただし、夜に眠れない人は、<br>なるべく昼寝を避ける。', sYoru],
  ['15分は、30分以内 の中の設定。<br>寝すぎないのがコツ。', sSettei],
  ['結果：午後3時前の短い昼寝で、', (t, d) => sKekka(t, 4 * d)],
  ['午後の会議は<br>寝落ちせずに終わった。', (t, d) => sKekka(t + d, 4 * d)],
  ['変えたのは、昼休みの', (t, d) => sKekka(t + 2 * d, 4 * d)],
  ['スマホの15分だけだった。', (t, d) => sKekka(t + 3 * d, 4 * d)],
  ['昼休みの動画は、休けいじゃなく、<br>午後の眠気を、', (t, d) => sTenimotsu(t, 3 * d)],
  ['会議室まで持ち込むための、', (t, d) => sTenimotsu(t + d, 3 * d)],
  ['手荷物だったのかもしれない。', (t, d) => sTenimotsu(t + 2 * d, 3 * d)],
  ['昼寝、何分する派？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0759',
    v2: true,
    tt: 'main',
    hookLine: '午後2時の会議室で、こっくりした会社員の頭の上に、15:00 のタイマーがパッと出る。',
    series: '人体の限界',
    hookType: 'H1',
    cat: '体・健康',
    title: 'もしも1か月、毎日15分の昼寝をしたら？',
    titleHtml: 'もしも1か月、<br>毎日15分の<br>昼寝をしたら？',
    mood: 'calm', seed: 759, hits: [TP, P.at(14), P.at(20)], risers: [P.at(8)], impacts: [P.at(11, 0.3), P.at(13, 0.3)],
    sfx: [[0.05, 'alarm'], [TP, 'poof'], [P.at(0, 0.6), 'alarm'], [P.at(4, 1.0), 'whoosh'], [P.at(5, 0.4), 'bubble'], [P.at(7, 0.2), 'bubble'], [P.at(12, 0.3), 'alarm']],
    narr: NARR,
    ask: '昼寝、何分する派？',
    caption: 'もしも1か月、毎日15分の昼寝をしたら？\n\nにらむ部長の前で、資料を持ったまま、会社員がはっと固まる。\n本人の言い分から。昼休みは、動画を見ないと休んだ気がしない。\n1日目。昼休み、スマホを伏せて、15分だけ机に突っ伏す。\n1週間後。午後2時の会議で、まぶたが落ちてこない。\n2週間後。昼寝はサボり と言っていた部長が、こっそり隣で突っ伏している。\nでも、なぜ15分なのか。\n国の健康サイトの睡眠の解説に、こう書いてある（厚生労働省）。\n日中に眠いときは、午後3時前までに、30分以内の昼寝が効果的。\nただし、夜に眠れない人は、なるべく昼寝を避ける。\n15分は、30分以内 の中の設定。寝すぎないのがコツ。\n\n結果：午後3時前の短い昼寝で、午後の会議は寝落ちせずに終わった。変えたのは、昼休みのスマホの15分だけだった。\n昼休みの動画は、休けいじゃなく、午後の眠気を、会議室まで持ち込むための、手荷物だったのかもしれない。\n\n昼寝、何分する派？ コメントで教えて。\n\n※登場する人物は架空です。15分はこの回の設定で、研究の数字ではありません。眠れない・日中の眠気が強い状態が続く人は医療機関に相談を\n出典：厚生労働省 健康情報サイト（e-ヘルスネット）睡眠の解説書 良い目覚めは良い眠りから（昼寝は午後3時までの間で、働く世代は30分以内）・快眠と生活習慣（昼寝は15分程度の長さで十分）',
    hashtags: ['もしもラボ', 'もしも', '昼寝', 'パワーナップ', '人体の限界'],
    endStats: [['昼寝（働く世代）', '30分以内', '厚生労働省・睡眠の解説'], ['昼寝の時間帯', '午後3時前', '厚生労働省・睡眠の解説'], ['この回の昼寝', '15分', '30分以内の中の設定']],
    sources: '出典：厚生労働省 健康情報サイト（e-ヘルスネット）',
  },
});
