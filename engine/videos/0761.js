import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeMeetingRoom, makeDeskIsland, poseClear, poseSit, poseSlump } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeAlarm, makeTable } from '../scenes/home.js';

// もしも寝てない自慢の部長の顔に、寝不足がそのまま出たら？（図星（大人の本音）・台本 S168）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。朝礼で 昨日も3時間しか寝てない と自慢して、部下に 気合いが足りない と言う部長の顔に、
// 真っ黒なクマがドンと出る回。後半で オールした と自慢する大学生 にも返す（世代をまたぐ両叩き）
// 数字は使わない（3時間・3日目・2週間は筋の中の数。睡眠時間と病気のリスクの数字は出さない）。クマは黒い影の程度（病気や傷に見せない）
// 徹夜をよいこととして描かない。部長の年齢や見た目をばかにしない（叩くのは 自慢して部下に求めるふるまい）。実在の大学・会社のロゴは出さない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#dfe3e8', ground: '#8a8f99' }); hemi.intensity = 1.3;
const BUCHO = makeSuit({ old: true, bald: true, jacket: '#2e3442', tie: '#8a2a2a' }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const BUKA = [makeSuit({ woman: true, jacket: '#4a4f62', hair: '#3a2620' }), makeSuit({ jacket: '#3a4a5a', tie: '#3a6ab2' }), makeSuit({ woman: true, jacket: '#5a4a5a', hair: '#2a1e18' }), makeSuit({ jacket: '#56504a', tie: '#5a8a4a' })]; BUKA.forEach(p => S.add(p));
const STUDENT = makeMan({ shirt: '#7a8aa8', pants: '#3b3f4a', hair: '#3a2a22' }); S.add(STUDENT);
const HOOD = box(0.46, 0.2, 0.3, mat('#6a7a98')); HOOD.position.set(0, 1.46, -0.12); STUDENT.add(HOOD);
// クマ（目の下の黒い影）。k で濃さと広がり
function makeKuma(head) {
  const m = new THREE.MeshBasicMaterial({ color: '#2a1e30', transparent: true, opacity: 0 });
  const ks = [-1, 1].map(s => { const k = box(0.1, 0.05, 0.012, m); k.position.set(s * 0.085, 0.205, 0.198); head.add(k); return k; });
  return (k) => { m.opacity = 0.9 * clamp(k * 1.5); ks.forEach(x => { x.visible = k > 0.01; x.scale.set(1 + k * 0.5, 1 + k * 1.3, 1); x.position.y = 0.21 - k * 0.025; }); };
}
const kumaB = makeKuma(BUCHO.userData.head);
const kumaS = makeKuma(STUDENT.userData.head);
const GL = new THREE.Group(); { const gm = mat('#222'); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16), gm); l.position.set(s * 0.085, 0.265, 0.205); GL.add(l); } const br = box(0.06, 0.012, 0.01, gm); br.position.set(0, 0.27, 0.205); GL.add(br); } BUCHO.userData.head.add(GL);
const sparkA = makeSparkles(70, 0.05, 0xd8c8ff); S.add(sparkA.points); sparkA.init([[0, 1.72, -1.3]], 0.3, 0.6);

// ---------- A：朝礼（原点） ----------
room({ x: 0, w: 9, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const WB = box(2.6, 1.1, 0.06, mat('#f8f8f6')); WB.position.set(-1.6, 1.7, -2.85); S.add(WB);
const WBT = label('朝礼', { w: 512, size: 120, color: '#1a2a6a', sx: 0.9 }); WBT.material.depthTest = true; WBT.position.set(-1.6, 1.8, -2.78); S.add(WBT);
const CLOCK = label('9:00', { w: 512, size: 130, color: '#fff', bg: 'rgba(30,34,44,.96)', sx: 0.55 }); S.add(CLOCK);
const DOOR = box(1.0, 2.1, 0.08, mat('#b8a088')); DOOR.position.set(3.2, 1.05, -2.86); S.add(DOOR);
const BAG = box(0.38, 0.28, 0.1, mat('#3a2a22')); BAG.position.set(0, -0.62, 0.05); BUCHO.userData.arms[0].add(BAG);
const jiman = label('昨日も3時間しか寝てない', { w: 1200, size: 86, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.45 }); S.add(jiman);
const don = label('ドン', { w: 384, size: 130, color: '#fff', bg: 'rgba(60,40,80,.96)', sx: 0.45 }); S.add(don);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const kiai = label('君たちは 気合いが足りない', { w: 1200, size: 86, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.45 }); S.add(kiai);
const fuchi = label('メガネのふちまで', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,40,80,.96)', sx: 1.0 }); S.add(fuchi);
const yotei = label('今日の予定から', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(yotei);
const nashi = label('睡眠時間の話 なし', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.1 }); S.add(nashi);
const teiji = label('定時', { w: 512, size: 130, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.55 }); S.add(teiji);
const kekka = label('段取りの遅れ', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.0 }); S.add(kekka);
const shoutai = label('招待状', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(shoutai);
const ENV = new THREE.Group(); { const e = box(0.42, 0.28, 0.02, mat('#fbfaf5')); ENV.add(e); const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.12, 3), mat('#ece8dc')); f.rotation.set(Math.PI / 2, 0, Math.PI); f.scale.set(1, 1, 0.12); f.position.set(0, 0.07, 0.012); ENV.add(f); const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), mat('#c8242c')); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0.02, 0.02); ENV.add(sl); } S.add(ENV);

// ---------- B：会議室（x=50） ----------
const BX = 50;
const MR = makeMeetingRoom(); MR.position.x = BX; S.add(MR); MR.userData.board.set(['定例会議']);
const MSEATS = MR.userData.seats;
const DOC = label('資料', { w: 512, h: 640, size: 120, color: '#1a2a6a', bg: 'rgba(251,250,245,.99)', sx: 0.42 }); DOC.material.rotation = Math.PI; S.add(DOC);
const sakasa = label('逆さま', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.6 }); S.add(sakasa);

// ---------- C：昼休みの机（x=100） ----------
const CX = 100;
room({ x: CX, w: 9, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(CX, 0, -1.0); S.add(DI); const DSEATS = DI.userData.seats;
const zzz = label('Zzz', { w: 384, size: 120, color: '#5a6aa8', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(zzz);
const hiru = label('12:30', { w: 512, size: 130, color: '#fff', bg: 'rgba(30,34,44,.96)', sx: 0.55 }); S.add(hiru);

// ---------- D：大学生の部屋（x=150） ----------
const DX = 150;
room({ x: DX, w: 7, d: 5, h: 3.0, wall: '#d8d0e0', floor: '#8a7a6a' });
const DESK = makeTable({ w: 1.4, d: 0.7, h: 0.72, color: '#c9a77a' }); DESK.position.set(DX, 0, -1.6); S.add(DESK);
const PC = new THREE.Group(); { const b = box(0.5, 0.02, 0.34, mat('#9aa0aa')); PC.add(b); const s = box(0.5, 0.32, 0.02, mat('#9aa0aa')); s.position.set(0, 0.16, -0.17); PC.add(s); const g = box(0.46, 0.28, 0.005, new THREE.MeshBasicMaterial({ color: '#8ac0f0' })); g.position.set(0, 0.16, -0.158); PC.add(g); } PC.position.set(DX, 0.75, -1.65); S.add(PC);
const ALARM = makeAlarm(); ALARM.position.set(DX + 0.55, 0.74, -1.75); ALARM.scale.setScalar(0.45); S.add(ALARM);
const all = label('オールした', { w: 768, size: 110, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(all);
const don2 = label('ドン', { w: 384, size: 130, color: '#fff', bg: 'rgba(60,40,80,.96)', sx: 0.45 }); S.add(don2);
const teishutsu = label('夜12時前に 提出', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.05 }); S.add(teishutsu);

const LABELS = [jiman, don, katamaru, kiai, fuchi, yotei, nashi, teiji, kekka, shoutai, sakasa, zzz, hiru, all, don2, teishutsu, CLOCK, DOC];
const PEOPLE = [BUCHO, ...BUKA, STUDENT];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatB.userData.set(0);
  kumaB(0); kumaS(0); GL.visible = false; BAG.visible = false; ENV.visible = false; S.background.set('#dfe3e8');
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
// 朝礼の並び：部長は奥（手前を向く）、部下は手前に背中
function chorei(buka = true) {
  BUCHO.visible = true; BUCHO.position.set(0, 0, -1.5);
  [[-1.55, 0.5], [-0.8, 0.9], [0.8, 0.9], [1.55, 0.5]].forEach(([x, z], i) => { const p = BUKA[i]; p.visible = buka; p.position.set(x, 0, z); p.rotation.y = Math.PI + Math.atan2(x, z + 1.5) * 0.9; });
}
function clap(k) { BUKA.forEach(p => { p.userData.arms[0].rotation.set(-1.2 * k, 0, -0.45 * k); p.userData.arms[1].rotation.set(-1.2 * k, 0, 0.45 * k); }); }
function choreiCam(u = 0) { look(lerp(0.5, 0.3, u), lerp(1.85, 1.8, u), lerp(3.6, 3.2, u), 0.0, 1.45, -1.3, 50); }
function hookCam(u = 0) { look(0.0, lerp(1.6, 1.62, u), lerp(1.95, 1.75, u), 0.0, 2.2, -1.5, 50); }
function faceCam(u = 0) { look(lerp(0.35, 0.2, u), 1.85, lerp(1.4, 1.1, u), 0.0, 1.62, -1.5, 50); }

function shot0(t) { // 0秒＝サムネ：朝礼で 昨日も3時間しか寝てない と言った部長の顔に、真っ黒なクマがドンと出る
  reset(); lift(0); chorei(false); BUCHO.userData.arms[1].rotation.set(-0.35, 0, 0.15);
  say(jiman, t, -1, 0.0, 1.22, -1.1, 1.05);
  const on = t > TP; const k = on ? easeOut(clamp((t - TP) / 0.25)) : 0; kumaB(k);
  if (on) { sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(don, t, TP, 0.48, 1.85, -1.2, 0.34); }
  clap(0.6);
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 拍手をしかけた部下たちが、手を合わせたまま固まる
  reset(); lift(120); chorei(); kumaB(1); clap(1); BUKA.forEach(p => { p.userData.head.rotation.x = -0.05; });
  if (t > d * 0.45) say(katamaru, t, d * 0.45, 0.55, 2.35, 0.75, 0.34);
  choreiCam(ease(clamp(t / d)));
  return S;
}
function sFuman(t, d) { // 部下たちの不満から。寝てない自慢のあとは、決まって 君たちは気合いが足りない
  reset(); lift(120); chorei(); kumaB(1); BUCHO.userData.arms[1].rotation.set(-1.4, 0, 0);
  say(jiman, t, 0.1, 0.0, 2.55, -1.4, 1.2);
  if (t > d * 0.5) { jiman.visible = false; say(kiai, t, d * 0.5, 0.0, 2.55, -1.4, 1.25); }
  BUKA.forEach(p => p.userData.head.rotation.x = 0.25);
  choreiCam(0.5);
  return S;
}
function sDay1(t, d) { // 1日目。部長のクマが、メガネのふちまで広がる
  reset(); lift(80); chorei(); GL.visible = true; kumaB(1 + 0.6 * ease(clamp(t / (d * 0.6)))); sweatB.userData.set(0.6, t);
  if (t > d * 0.45) say(fuchi, t, d * 0.45, 0.0, 2.3, -1.3, 0.9);
  setHud('寝不足が顔に出る', '1日目', 1);
  faceCam(ease(clamp(t / d)));
  return S;
}
function sDay3(t, d) { // 3日目。会議中、部長が、資料を逆さまに持つ
  reset(); lift(150); const s = MSEATS[2]; BUCHO.visible = true; BUCHO.position.set(BX + s.x, 0, s.z); BUCHO.rotation.y = s.ry; poseSit(BUCHO); GL.visible = true; kumaB(1.5);
  BUCHO.userData.arms.forEach(a => a.rotation.set(-1.3, 0, 0)); BUCHO.userData.head.rotation.x = 0.15;
  [[0, BUKA[0]], [4, BUKA[1]], [3, BUKA[3]]].forEach(([i, p]) => { const q = MSEATS[i]; p.visible = true; p.position.set(BX + q.x, 0, q.z); p.rotation.y = q.ry; poseSit(p); });
  DOC.visible = true; DOC.position.set(BX + s.x + 0.05, 1.0, s.z + 0.55); DOC.scale.set(0.3 * DOC.userData.fit, 0.3 * DOC.userData.fit * DOC.userData.ar, 1);
  if (t > d * 0.45) say(sakasa, t, d * 0.45, BX + s.x + 0.6, 1.75, s.z + 0.5, 0.45);
  setHud('寝不足が顔に出る', '3日目', 1);
  look(BX + s.x + 1.5, 1.9, s.z + 1.8, BX + s.x, 1.1, s.z, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。部長が、昼休みに、こっそり机で目を閉じる
  reset(); lift(150); const s = DSEATS[1]; BUCHO.visible = true; BUCHO.position.set(CX + s.x, 0, -1.0 + s.z); BUCHO.rotation.y = s.ry; GL.visible = true; kumaB(1.5);
  poseSlump(BUCHO, ease(clamp(t / (d * 0.5))));
  if (t > d * 0.5) say(zzz, t, d * 0.5, CX + s.x + 0.1, 1.55, -1.0 + s.z - 0.2, 0.36);
  say(hiru, t, 0.1, CX - 1.6, 2.0, -2.8, 0.5);
  setHud('寝不足が顔に出る', '1週間後', 1);
  look(CX + s.x + 2.0, 1.75, -1.0 + s.z + 1.6, CX + s.x - 0.2, 1.05, -1.0 + s.z - 0.3, 50);
  return S;
}
function student(sit = true) { STUDENT.visible = true; STUDENT.position.set(DX, 0, -0.95); STUDENT.rotation.y = Math.PI; if (sit) { poseSit(STUDENT); STUDENT.userData.arms.forEach(a => a.rotation.set(-1.2, 0, 0)); } }
function sDemo(t, d) { // でも、顔に出たのは、部長だけじゃなかった
  reset(); lift(120); S.background.set('#2a2c3a'); student(true); ALARM.userData.set('4:00', '#ff5a4a');
  const u = ease(clamp(t / d)); look(DX + lerp(1.6, 1.2, u), 1.6, lerp(0.4, 0.1, u), DX, 1.1, -1.5, 50);
  return S;
}
function sAll(t, d) { // オールした と自慢していた大学生の顔にも、クマがドンと出る
  reset(); lift(100); student(false); STUDENT.rotation.y = 0.35; STUDENT.position.set(DX - 0.5, 0, -0.6); ALARM.userData.set('9:00', '#ff5a4a');
  say(all, t, 0.1, DX - 0.5, 2.15, -0.6, 0.75);
  const t0 = d * 0.55; const k = t > t0 ? easeOut(clamp((t - t0) / 0.25)) : 0; kumaS(k);
  if (t > t0) say(don2, t, t0, DX + 0.05, 1.5, -0.4, 0.32);
  look(DX - 0.25, 1.85, 1.7, DX - 0.5, 1.75, -0.6, 50);
  return S;
}
function sTeishutsu(t, d) { // 大学生は、初めて、課題を夜12時前に出す
  reset(); lift(150); S.background.set('#2a2c3a'); student(true); kumaS(0.5); ALARM.userData.set('23:58', '#7fe08a');
  if (t > d * 0.45) say(teishutsu, t, d * 0.45, DX, 1.75, -1.6, 0.85);
  look(DX + 1.6, 1.7, 1.3, DX + 0.1, 1.15, -1.5, 50);
  return S;
}
function sWeek2(t, d) { // 2週間後。部長の朝礼から、睡眠時間の話が消える
  reset(); lift(120); chorei(); kumaB(0.35); BUCHO.userData.arms[1].rotation.set(-0.5, 0, 0.3);
  say(yotei, t, 0.1, 0.0, 2.5, -1.4, 0.9);
  if (t > d * 0.5) say(nashi, t, d * 0.5, 0.0, 3.0, -1.4, 1.0);
  setHud('寝不足が顔に出る', '2週間後', 1);
  choreiCam(0.3);
  return S;
}
function sTeiji(t, d) { // 部長は、定時に、部下より先に帰る
  reset(); lift(120); BUCHO.visible = true; const k = clamp(t / d); BUCHO.position.set(lerp(0.6, 2.9, k), 0, lerp(-0.5, -2.2, k)); BUCHO.rotation.y = Math.atan2(2.3, -1.7); poseWalk(BUCHO, t * 6, 0.8); kumaB(0.3);
  BAG.visible = true;
  [[-1.5, 0.3], [-0.5, 0.6]].forEach(([x, z], i) => { const p = BUKA[i]; p.visible = true; p.position.set(x, 0, z); p.rotation.y = 0.9; p.userData.head.rotation.y = 0.3; });
  say(CLOCK, t, -1, 1.5, 2.6, -2.8, 0.5); CLOCK.userData.set('18:00');
  if (t > d * 0.35) say(teiji, t, d * 0.35, 2.4, 2.7, -2.0, 0.5);
  look(-0.6, 1.8, 3.4, 1.4, 1.3, -1.6, 50);
  return S;
}
function sKekka(t, d) { // 結果：寝不足が顔に出て、分かったのは、寝ていないのは頑張りじゃなく、段取りが遅れていた証拠だったということだった
  reset(); lift(120); chorei(); kumaB(0.25); GL.visible = false;
  if (t > d * 0.55) say(kekka, t, d * 0.55, 0.0, 2.6, -1.4, 0.95);
  setTop('結果：寝てないのは', '段取りの遅れ', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); choreiCam(u);
  return S;
}
function sShoutai(t, d) { // 寝てない自慢は、努力の証明じゃなく、終わらない仕事に、部下も同じ時間だけ付き合わせるための、招待状だったのかもしれない
  reset(); lift(120); chorei(); kumaB(1); CLOCK.userData.set('23:00');
  BUCHO.userData.arms[1].rotation.set(-1.4, 0, 0); BUCHO.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); BUCHO.userData.arms[1].localToWorld(v);
  if (t > d * 0.3) { ENV.visible = true; ENV.position.copy(v); ENV.scale.setScalar(easeOut(clamp((t - d * 0.3) / 0.3))); }
  if (t > d * 0.68) say(shoutai, t, d * 0.68, v.x + 0.1, v.y + 0.55, v.z + 0.2, 0.55);
  say(CLOCK, t, -1, 1.8, 2.6, -2.8, 0.5);
  choreiCam(0.6 + 0.4 * ease(clamp(t / d)));
  return S;
}
function sAsk(t) { reset(); lift(330); chorei(false); kumaB(1); BUCHO.userData.arms[1].rotation.set(-0.35, 0, 0.15); say(jiman, t, -1, 0.0, 2.42, -1.4, 1.05); hookCam(0); return S; }

const NARR = { '拍手': 'はくしゅ', '部下たち': 'ぶかたち', '合わせた': 'あわせた', '固まる': 'かたまる', '不満': 'ふまん', '寝てない': 'ねてない', '自慢': 'じまん', '決まって': 'きまって', '君たち': 'きみたち', '気合い': 'きあい', '足りない': 'たりない', '1日目': 'いちにちめ', '部長': 'ぶちょう', 'クマ': 'くま', 'ふち': 'ふち', '広がる': 'ひろがる', '3日目': 'みっかめ', '会議中': 'かいぎちゅう', '資料': 'しりょう', '逆さま': 'さかさま', '持つ': 'もつ', '1週間後': 'いっしゅうかんご', '昼休み': 'ひるやすみ', '机': 'つくえ', '目を閉じる': 'めをとじる', '顔': 'かお', '出た': 'でた', 'オール': 'おーる', '大学生': 'だいがくせい', '出る': 'でる', '初めて': 'はじめて', '課題': 'かだい', '夜12時前': 'よるじゅうにじまえ', '出す': 'だす', '2週間後': 'にしゅうかんご', '朝礼': 'ちょうれい', '睡眠時間': 'すいみんじかん', '話': 'はなし', '消える': 'きえる', '定時': 'ていじ', '先に': 'さきに', '帰る': 'かえる', '結果：': '結果、', '寝不足': 'ねぶそく', '分かった': 'わかった', '寝ていない': 'ねていない', '頑張り': 'がんばり', '段取り': 'だんどり', '遅れていた': 'おくれていた', '証拠': 'しょうこ', '努力': 'どりょく', '証明': 'しょうめい', '終わらない': 'おわらない', '仕事': 'しごと', '同じ': 'おなじ', '付き合わせる': 'つきあわせる', '招待状': 'しょうたいじょう', '人': 'ひと' };
const P = planTimes([
  ['拍手をしかけた部下たちが、<br>手を合わせたまま固まる。', sKatamaru],
  ['部下たちの不満から。<br>寝てない自慢のあとは、', (t, d) => sFuman(t, 2 * d)],
  ['決まって<br>君たちは気合いが足りない。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。部長のクマが、<br>メガネのふちまで広がる。', sDay1],
  ['3日目。会議中、部長が、<br>資料を逆さまに持つ。', sDay3],
  ['1週間後。部長が、昼休みに、<br>こっそり机で目を閉じる。', sWeek1],
  ['でも、顔に出たのは、<br>部長だけじゃなかった。', sDemo],
  ['オールした と自慢していた<br>大学生の顔にも、', (t, d) => sAll(t, 2 * d)],
  ['クマがドンと出る。', (t, d) => sAll(t + d, 2 * d)],
  ['大学生は、初めて、<br>課題を夜12時前に出す。', sTeishutsu],
  ['2週間後。部長の朝礼から、<br>睡眠時間の話が消える。', sWeek2],
  ['部長は、定時に、<br>部下より先に帰る。', sTeiji],
  ['結果：寝不足が顔に出て、<br>分かったのは、', (t, d) => sKekka(t, 3 * d)],
  ['寝ていないのは<br>頑張りじゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['段取りが遅れていた<br>証拠だったということだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['寝てない自慢は、<br>努力の証明じゃなく、', (t, d) => sShoutai(t, 3 * d)],
  ['終わらない仕事に、<br>部下も同じ時間だけ', (t, d) => sShoutai(t + d, 3 * d)],
  ['付き合わせるための、<br>招待状だったのかもしれない。', (t, d) => sShoutai(t + 2 * d, 3 * d)],
  ['寝てない自慢する人、<br>まわりにいる？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0761',
    v2: true,
    tt: 'main',
    hookLine: '朝礼で 昨日も3時間しか寝てない と言った部長の顔に、真っ黒なクマがドンと出る。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも寝てない自慢の部長の顔に、寝不足がそのまま出たら？',
    titleHtml: 'もしも寝てない<br>自慢の部長の顔に、<br>寝不足が<br>そのまま出たら？',
    mood: 'tension', seed: 761, hits: [TP, P.at(8), P.at(14)], risers: [P.at(6)], impacts: [P.at(8, 0.2), P.at(14, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(3, 0.5), 'meter', 0.4], [P.at(4, 0.4), 'bubble'], [P.at(5, 0.4), 'bubble'], [P.at(9, 0.4), 'alarm'], [P.at(10, 0.4), 'poof'], [P.at(15, 0.3), 'whoosh']],
    narr: NARR,
    ask: '寝てない自慢する人、まわりにいる？',
    caption: 'もしも寝てない自慢の部長の顔に、寝不足がそのまま出たら？\n\n拍手をしかけた部下たちが、手を合わせたまま固まる。\n部下たちの不満から。寝てない自慢のあとは、決まって 君たちは気合いが足りない。\n1日目。部長のクマが、メガネのふちまで広がる。\n3日目。会議中、部長が、資料を逆さまに持つ。\n1週間後。部長が、昼休みに、こっそり机で目を閉じる。\nでも、顔に出たのは、部長だけじゃなかった。\nオールした と自慢していた大学生の顔にも、クマがドンと出る。\n大学生は、初めて、課題を夜12時前に出す。\n2週間後。部長の朝礼から、睡眠時間の話が消える。\n部長は、定時に、部下より先に帰る。\n\n結果：寝不足が顔に出て、分かったのは、寝ていないのは頑張りじゃなく、段取りが遅れていた証拠だったということだった。\n寝てない自慢は、努力の証明じゃなく、終わらない仕事に、部下も同じ時間だけ付き合わせるための、招待状だったのかもしれない。\n\n寝てない自慢する人、まわりにいる？ コメントで教えて。\n\n※登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '寝てない自慢', '睡眠不足', '大人の本音'],
    endStats: [['寝てないのは', '段取りの遅れ', 'もしもの結果'], ['朝礼の話題', '睡眠時間 → 今日の予定', 'もしもの結果'], ['寝てない自慢の正体', '招待状', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
