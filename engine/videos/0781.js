import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeDeskIsland, poseClear, poseSit, TABLE_Y } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';

// もしもタバコ休憩の多い課長の給料が、1分ずつ減っていったら？（図星／大人の本音・台本 S187・作り直し 0646）
// 2026/12/07 ゆうと承認（投稿サーバーで ok）。0646 もしもタバコ休憩の分だけ給料が引かれたら？ の冒頭を作り直し（plan/remake.md の23）。
// 会議のたびに 1本だけ と喫煙所へ抜けて、電話番を部下に回す課長の名札の上で、給料の数字が1分ずつ減る回。後半で トイレの個室で30分スマホの若手 にも返す
// 数字（一次資料で確認・2026/12/07）：
//  現在習慣的に喫煙している者の割合 男性24.8%（厚生労働省 令和4年 国民健康・栄養調査結果の概要）
//  1か月約13時間は 10分×4回×20日＝800分 の単純計算（画面に（単純計算）と出す）
// 名札の金額は演出（実在の給料ではない）。実在の銘柄・ロゴは出さない。タバコは火をつける前で止め、煙の絵は出さない

const GOLD = '#ffd27a', RED = '#ff6a6a';
const { S, flat, room, hemi } = makeSet({ bg: '#dfe3ea', ground: '#7d8798' }); hemi.intensity = 1.3;
const KACHO = makeSuit({ old: true, bald: true, jacket: '#3a3f4e', tie: '#8a6a3a', glasses: true }); S.add(KACHO); const sweatK = makeSweat(); KACHO.userData.head.add(sweatK);
const BUKA = makeSuit({ woman: true, jacket: '#3a6a8a', hair: '#3a2620' }); S.add(BUKA); const sweatB = makeSweat(); BUKA.userData.head.add(sweatB);
const BUKA2 = makeSuit({ jacket: '#5a5a6a', tie: '#3a8a5a' }); S.add(BUKA2);
const WAKATE = makeMan({ shirt: '#e8e4dc', pants: '#2b3346', hair: '#2a211c' }); S.add(WAKATE); const sweatW = makeSweat(); WAKATE.userData.head.add(sweatW);
// 受話器・ライター・スマホ・ガム（ロゴなし）
const RECV = box(0.07, 0.26, 0.07, mat('#2a2c32')); BUKA.userData.arms[1].add(RECV); RECV.position.set(0, -0.66, 0.06);
const LIGHTER = box(0.06, 0.11, 0.03, mat('#d84a3a')); KACHO.userData.arms[1].add(LIGHTER); LIGHTER.position.set(0, -0.7, 0.07);
const PHONE = box(0.09, 0.17, 0.02, mat('#15161c')); WAKATE.userData.arms[1].add(PHONE); PHONE.position.set(0, -0.68, 0.09); PHONE.rotation.x = -0.6;
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// 名札の上の給料（演出）
const PAY0 = 352000;
const yen = (v) => '給料 ' + Math.round(v).toLocaleString('ja-JP') + '円';
const PAYK = label(yen(PAY0), { w: 900, size: 92, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.0 }); S.add(PAYK);
const PAYW = label(yen(248000), { w: 900, size: 92, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.0 }); S.add(PAYW);
const charin = label('チャリン', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.55 }); S.add(charin);
const charin2 = label('チャリン', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.55 }); S.add(charin2);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const ippon = label('1本だけ', { w: 512, size: 110, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.7 }); S.add(ippon);
const denwa = label('電話番は こっち', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.0 }); S.add(denwa);
const juppun = label('−10分ぶん', { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.7 }); S.add(juppun);
const hikikaesu = label('火をつけずに 戻る', { w: 900, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.0 }); S.add(hikikaesu);
const jibun = label('電話は 自分で取る', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.0 }); S.add(jibun);
const gum = label('ガム', { w: 384, size: 110, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.45 }); S.add(gum);
const sanjuppun = label('個室で 30分', { w: 700, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.8 }); S.add(sanjuppun);
const kyukei = label('休憩 15:00〜', { w: 700, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.85 }); S.add(kyukei);
const namae = label('名前のついた 休み時間', { w: 1100, size: 90, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.2 }); S.add(namae);
const hijo = label('非常口', { w: 512, size: 120, color: '#fff', bg: 'rgba(40,150,80,.98)', sx: 0.62 }); S.add(hijo);
const iwazu = label('誰にも言わずに 席を外す', { w: 1100, size: 88, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.2 }); S.add(iwazu);

// ---------- A：オフィスと喫煙所（原点）。喫煙所は右奥のガラスの部屋 ----------
room({ x: 0, w: 10, d: 7, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(-0.6, 0, -0.6); S.add(DI);
const DESKY = TABLE_Y + 0.03;
const PHONEB = box(0.24, 0.08, 0.2, mat('#2a2c32')); PHONEB.position.set(0.15, DESKY + 0.04, -0.75); S.add(PHONEB);
const BOOTH = new THREE.Group(); {
  const gm = new THREE.MeshLambertMaterial({ color: '#cfe6f8', transparent: true, opacity: 0.35, depthWrite: false });
  const f = box(2.4, 2.5, 0.06, gm); f.position.set(0, 1.25, 1.2); f.renderOrder = 2; BOOTH.add(f);
  const s = box(0.06, 2.5, 2.4, gm); s.position.set(-1.2, 1.25, 0); s.renderOrder = 2; BOOTH.add(s);
  const fr = mat('#9aa0aa'); for (const [x, z, w, d] of [[0, 1.2, 2.5, 0.08], [-1.2, 0, 0.08, 2.5]]) { const b = box(w, 0.08, d, fr); b.position.set(x, 2.5, z); BOOTH.add(b); }
  const ash = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 10), mat('#8a8f99')); ash.position.set(0.3, 0.45, -0.3); BOOTH.add(ash);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.12, 14), mat('#a8adb6')); top.position.set(0.3, 0.95, -0.3); BOOTH.add(top);
} BOOTH.position.set(2.6, 0, -2.2); S.add(BOOTH);
const DOOR = new THREE.Group(); { const d = box(0.85, 2.1, 0.06, new THREE.MeshLambertMaterial({ color: '#b8d8f0', transparent: true, opacity: 0.55, depthWrite: false })); d.position.set(0.42, 1.05, 0); d.renderOrder = 3; DOOR.add(d); const h = box(0.04, 0.3, 0.06, mat('#5a5f6a')); h.position.set(0.75, 1.05, 0.05); DOOR.add(h); } DOOR.position.set(1.42, 0, -0.98); S.add(DOOR);
const SIGNA = label('喫煙所', { w: 512, size: 110, color: '#fff', bg: 'rgba(90,96,110,.97)', sx: 0.7 }); S.add(SIGNA);

// ---------- B：トイレの個室（x=50） ----------
const BX = 50;
room({ x: BX, w: 4, d: 4, h: 3.0, wall: '#e8eef2', floor: '#b8c4cc' });
const TOILET = new THREE.Group(); { const b = box(0.45, 0.42, 0.6, mat('#f6f8fa')); b.position.y = 0.21; TOILET.add(b); const t = box(0.45, 0.6, 0.2, mat('#f6f8fa')); t.position.set(0, 0.7, -0.35); TOILET.add(t); } TOILET.position.set(BX, 0, -1.4); S.add(TOILET);
for (const s of [-1, 1]) { const p = box(0.06, 2.0, 2.6, mat('#c8a8d8')); p.position.set(BX + s * 0.95, 1.0, -0.6); S.add(p); }

// ---------- C：休憩室（x=100） ----------
const CX = 100;
room({ x: CX, w: 9, d: 6, h: 3.2, wall: '#f2ece0', floor: '#a88a6a' });
const BT = makeTable({ w: 2.0, d: 0.9, color: '#c9a77a' }); BT.position.set(CX, 0, -1.2); S.add(BT);
const CUPS = [0, 1, 2].map(i => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.13, 12), mat('#f4f4f2')); c.position.set(CX - 0.5 + i * 0.5, BT.userData.topY + 0.065, -1.0); S.add(c); return c; });
const CLOCK = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 24), mat('#fbfaf5')); c.rotation.x = Math.PI / 2; CLOCK.add(c); const h1 = box(0.03, 0.2, 0.02, mat('#222')); h1.position.set(0, 0.08, 0.04); CLOCK.add(h1); const h2 = box(0.15, 0.03, 0.02, mat('#222')); h2.position.set(0.07, 0, 0.04); CLOCK.add(h2); } CLOCK.position.set(CX + 1.8, 2.3, -2.9); S.add(CLOCK);

// ---------- D：数字（x=150） ----------
const DX = 150;
flat(30, 20, '#2c3446', DX, -2);
const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const FOUR = [0, 1, 2, 3].map(i => { const p = makeMan({ shirt: i === 0 ? '#d84a3a' : '#8a8f99', pants: '#3b3f4a', hair: '#2a211c' }); S.add(p); return p; });
const BLOCKS = []; for (let i = 0; i < 20; i++) { const b = box(0.32, 0.32, 0.32, mat(i % 5 === 4 ? '#ffd27a' : '#e8a0b8')); S.add(b); BLOCKS.push(b); }
const tanjun = label('1回10分 × 1日4回 × 20日', { w: 1200, size: 84, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 1.6 }); S.add(tanjun);

const LABELS = [PAYK, PAYW, charin, charin2, katamaru, ippon, denwa, juppun, hikikaesu, jibun, gum, sanjuppun, kyukei, namae, hijo, iwazu, SIGNA, tanjun];
const PEOPLE = [KACHO, BUKA, BUKA2, WAKATE, ...FOUR];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatK.userData.set(0); sweatB.userData.set(0); sweatW.userData.set(0);
  RECV.visible = false; LIGHTER.visible = false; DI.userData.monitors.forEach(m => m.visible = true); PHONE.visible = false; BLOCKS.forEach(b => b.visible = false); DOOR.rotation.y = 0;
  S.background.set('#dfe3ea');
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function pay(l, p, v, sx = 0.9) { l.userData.set(yen(v)); l.visible = true; p.updateMatrixWorld(); const h = new THREE.Vector3(0, 1.28, 0.32); p.localToWorld(h); l.position.copy(h); l.userData.size(sx); }
const TP = 0.35;
const step = (t, t0, per = 0.45) => t < t0 ? 0 : Math.floor((t - t0) / per) + 1;
function signA() { SIGNA.visible = true; SIGNA.position.set(2.75, 2.7, -0.95); SIGNA.userData.size(0.6); }
function kachoDoor(open = 1) { KACHO.visible = true; KACHO.position.set(1.85, 0, -0.45); KACHO.rotation.y = -0.3; DOOR.rotation.y = 1.2 * open; KACHO.userData.arms[0].rotation.set(-0.9, 0, 0.3); KACHO.userData.arms[1].rotation.set(-1.1, 0, -0.15); LIGHTER.visible = true; }
function bukaSeat(turn = 0) { const s = DI.userData.seats[2]; BUKA.visible = true; BUKA.position.set(-0.6 + s.x, 0, -0.6 + s.z); BUKA.rotation.y = s.ry + turn; poseSit(BUKA); BUKA.userData.arms[1].rotation.set(-2.6, 0, -0.35); RECV.visible = true; }
function buka2Seat() { const s = DI.userData.seats[0]; BUKA2.visible = true; BUKA2.position.set(-0.6 + s.x, 0, -0.6 + s.z); BUKA2.rotation.y = s.ry; poseSit(BUKA2); BUKA2.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0)); }
function hookCam(u = 0) { look(lerp(1.4, 1.35, u), 1.75, lerp(3.5, 3.3, u), 1.35, 1.75, -0.9, 50); }
function shot0(t) { // 0秒＝サムネ：喫煙所のドアを開けた課長の名札の上で、給料の数字がチャリン、チャリンと1分ずつ減りはじめる
  reset(); lift(0); signA(); kachoDoor(1); bukaSeat(0.0); buka2Seat();
  const n = step(t, TP); pay(PAYK, KACHO, PAY0 - n * 60, 0.75);
  if (t > TP) { const k = (t - TP) % 0.45; if (k < 0.3) say(charin, t, t - k, 1.25, 1.75, -0.2, 0.4); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; sparkA.init([[1.85, 1.3, -0.2]], 0.3, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 課長の代わりに電話を取っていた部下が、受話器を持ったまま振り返る。課長はライターを持って固まる
  reset(); lift(120); signA(); kachoDoor(1); bukaSeat(lerp(0, 0.9, ease(clamp(t / (d * 0.3))))); buka2Seat(); sweatB.userData.set(0.6, t);
  pay(PAYK, KACHO, PAY0 - (step(t, 0) + 8) * 60, 0.55);
  if (t > d * 0.55) { sweatK.userData.set(1, t); say(katamaru, t, d * 0.55, 1.85, 2.45, -0.45, 0.3); KACHO.userData.arms[1].rotation.set(-1.4, 0, -0.15); }
  const u = ease(clamp(t / d)); look(lerp(0.6, 0.9, u), 1.8, lerp(4.2, 4.6, u), 1.0, 1.3, -0.9, 50);
  return S;
}
function sFuman(t, d) { // 吸わない部下たちの不満から。課長が抜けるたびに、電話番はこっち
  reset(); lift(120); signA(); bukaSeat(0); buka2Seat();
  KACHO.visible = true; const k = clamp(t / (d * 0.5)); KACHO.position.set(lerp(0.9, 1.9, k), 0, lerp(0.3, -0.6, k)); KACHO.rotation.y = Math.atan2(1.0, -0.9); if (k < 1) poseWalk(KACHO, t * 6, 0.6); DOOR.rotation.y = 1.2 * clamp((t - d * 0.3) / 0.4);
  say(ippon, t, 0.15, 1.6, 2.55, -0.3, 0.55);
  if (t > d * 0.5) say(denwa, t, d * 0.5, 0.2, 2.2, -1.0, 0.8);
  look(0.9, 1.8, 4.6, 0.9, 1.25, -0.8, 50);
  return S;
}
function kitsuen(t, x = 3.1) { KACHO.visible = true; KACHO.position.set(x, 0, -2.4); KACHO.rotation.y = -0.1; KACHO.userData.arms[1].rotation.set(-1.0, 0, 0.1); LIGHTER.visible = true; }
function sKai1(t, d) { // 1回目。1本吸って戻ると、名札の数字がちょうど10分ぶん減っている
  reset(); lift(120); signA(); KACHO.visible = true; const k = clamp(t / (d * 0.45)); KACHO.position.set(lerp(1.9, 1.0, k), 0, lerp(-0.6, 0.4, k)); KACHO.rotation.y = Math.atan2(-0.9, 1.0); if (k < 1) poseWalk(KACHO, t * 6, 0.6);
  const v = PAY0 - 600 * easeOut(clamp((t - d * 0.4) / (d * 0.3)));
  pay(PAYK, KACHO, v, 0.62);
  if (t > d * 0.55) { say(juppun, t, d * 0.55, KACHO.position.x, 2.35, KACHO.position.z, 0.5); sweatK.userData.set(1, t); }
  setHud('給料が1分ずつ減る', '1回目', 1);
  look(1.0, 1.7, 4.0, 1.0, 1.4, -0.2, 50);
  return S;
}
function sKai2(t, d) { // 2回目。課長が、火をつけないまま、喫煙所から引き返す
  reset(); lift(120); signA(); const k = clamp(t / d); KACHO.visible = true; const back = k > 0.4; KACHO.position.set(back ? lerp(1.9, 0.6, (k - 0.4) / 0.6) : lerp(0.8, 1.8, k / 0.4), 0, -0.45); KACHO.rotation.y = back ? -Math.PI / 2 : Math.PI / 2; poseWalk(KACHO, t * 6, 0.6); KACHO.userData.arms[1].rotation.set(-0.6, 0, 0); LIGHTER.visible = true;
  DOOR.rotation.y = back ? 1.2 * clamp(1 - (k - 0.4) * 4) : 1.2 * clamp((k - 0.25) * 6);
  pay(PAYK, KACHO, PAY0 - 600, 0.55);
  if (back) say(hikikaesu, t, d * 0.45, 1.25, 2.6, -0.6, 0.8);
  setHud('給料が1分ずつ減る', '2回目', 1);
  look(1.25, 1.7, 4.4, 1.25, 1.35, -0.6, 50);
  return S;
}
function sKai3(t, d) { // 3回目。課長が、昼休みまでガムをかんで、電話を自分で取る
  reset(); lift(120); buka2Seat(); const s = DI.userData.seats[2]; KACHO.visible = true; KACHO.position.set(-0.6 + s.x, 0, -0.6 + s.z); KACHO.rotation.y = s.ry; poseSit(KACHO);
  KACHO.userData.head.rotation.x = Math.sin(t * 10) * 0.04;
  if (t < d * 0.4) say(gum, t, 0.15, 0.55, 1.95, -1.6, 0.36);
  if (t > d * 0.4) { KACHO.userData.arms[1].rotation.set(-2.6, 0, -0.35); RECV.visible = false; say(jibun, t, d * 0.45, 0.15, 2.3, -1.6, 0.75); }
  pay(PAYK, KACHO, PAY0 - 600, 0.5); PAYK.position.y += 1.2;
  setHud('給料が1分ずつ減る', '3回目', 1);
  DI.userData.monitors[2].visible = false; DI.userData.monitors[3].visible = false; look(0.15, 1.65, 1.5, 0.15, 1.45, -1.6, 50);
  return S;
}
function sDakeja(t, d) { // でも、数字が減りはじめたのは、課長だけじゃなかった
  reset(); lift(120); S.background.set('#c8d4dc'); WAKATE.visible = true; WAKATE.position.set(BX, 0.05, -1.25); poseSit(WAKATE); WAKATE.position.y = 0.05; PHONE.visible = true; WAKATE.userData.arms[1].rotation.set(-1.25, 0, 0.1); WAKATE.userData.head.rotation.x = 0.35;
  const u = ease(clamp(t / d)); look(BX + lerp(0.2, 0.1, u), 1.6, lerp(3.2, 2.2, u), BX, 1.15, -1.2, 50);
  return S;
}
function sToilet(t, d) { // トイレの個室で30分スマホを見ていた若手の名札も、チャリン、チャリン
  reset(); lift(120); WAKATE.visible = true; WAKATE.position.set(BX, 0.05, -1.25); poseSit(WAKATE); WAKATE.position.y = 0.05; PHONE.visible = true; WAKATE.userData.arms[1].rotation.set(-1.25, 0, 0.1); WAKATE.userData.head.rotation.x = 0.35;
  say(sanjuppun, t, 0.15, BX, 2.6, -1.3, 0.75);
  const on = t > d * 0.5; const n = step(t, d * 0.5);
  if (on) { pay(PAYW, WAKATE, 248000 - n * 60, 0.6); PAYW.position.y += 0.75; sanjuppun.visible = false; const k = (t - d * 0.5) % 0.45; if (k < 0.3) say(charin2, t, t - k, BX + 0.35, 2.45, -1.0, 0.38); sweatW.userData.set(1, t); WAKATE.userData.head.rotation.x = 0; }
  look(BX + 0.1, 1.6, 2.4, BX, 1.4, -1.2, 50);
  return S;
}
function dataCam(u = 0) { look(DX, 1.6, lerp(5.0, 5.3, u), DX, 1.5, 0, 50); }
function sNijuyon(t, d) { // タバコを吸う男性は24.8%。4人に1人
  reset(); lift(200); S.background.set('#242a3a'); FOUR.forEach((p, i) => { p.visible = true; p.position.set(DX - 1.05 + i * 0.7, 0, 0); p.scale.setScalar(0.9 * easeOut(clamp((t - 0.1 - i * 0.12) / 0.3)) + 0.001); }); FOUR[0].position.y = Math.max(0, Math.sin(t * 5)) * 0.08;
  setTop('習慣的に吸う男性（2022年）', (24.8 * easeOut(clamp((t - 0.3) / 1.2))).toFixed(1) + '%', fade(t, 0.3, d, 0.25), GOLD); setHud('厚生労働省', '国民健康・栄養調査', 1);
  lift(380); look(DX, 1.4, lerp(6.6, 7.0, ease(clamp(t / d))), DX, 1.0, 0, 50);
  return S;
}
function sJusan(t, d) { // 1回10分を1日4回なら、1か月で約13時間（単純計算）
  reset(); lift(200); S.background.set('#242a3a'); const n = Math.round(20 * clamp((t - 0.3) / (d * 0.6)));
  BLOCKS.forEach((b, i) => { b.visible = i < n; b.position.set(DX - 0.99 + (i % 10) * 0.22, 1.0 + Math.floor(i / 10) * 0.24, 0); b.scale.setScalar(0.62); });
  say(tanjun, t, 0.15, DX, 1.75, 0.3, 1.2);
  setTop('1か月（単純計算）', '約' + Math.round(13 * clamp((t - 0.3) / (d * 0.6))) + '時間', fade(t, 0.3, d, 0.25), RED); setHud('10分×4回×20日＝800分', '単純計算', 1);
  dataCam(0);
  return S;
}
function sKyukei(t, d) { // 1か月後。課長も若手も、決まった時間に、同じ休憩室でひと息つく
  reset(); lift(120); S.background.set('#f2ece0');
  [[KACHO, -0.7], [WAKATE, 0.7], [BUKA, 0]].forEach(([p, x], i) => { p.visible = true; p.position.set(CX + x, 0, i === 2 ? -1.95 : -0.55); p.rotation.y = i === 2 ? 0 : Math.PI + (x < 0 ? 0.3 : -0.3); p.userData.arms[1].rotation.set(-1.0 + Math.sin(t * 2 + i) * 0.1, 0, 0); });
  if (t > d * 0.4) say(kyukei, t, d * 0.4, CX, 2.6, -1.4, 0.85);
  setHud('給料が1分ずつ減る', '1か月後', 1);
  look(CX, 1.9, 3.8, CX, 1.2, -1.2, 50);
  return S;
}
function sKekka(t, d) { // 結果：数字が見えて、減ったのは課長の一服で、増えたのは、誰でも同じだけ取れる、名前のついた休み時間だった
  reset(); lift(120); S.background.set('#f2ece0');
  [[KACHO, -0.6], [WAKATE, 0.6], [BUKA, 0], [BUKA2, 1.2]].forEach(([p, x], i) => { p.visible = true; p.position.set(CX + x, 0, -1.9 + (i % 2) * 0.15); p.rotation.y = (i % 2 ? -0.3 : 0.3); p.userData.arms[1].rotation.set(-1.0, 0, 0); });
  if (t > d * 0.55) say(namae, t, d * 0.55, CX + 0.4, 2.65, -1.4, 1.0);
  setTop('結果：増えたのは', '名前のついた休み時間', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(CX + 0.4, 1.9, lerp(4.4, 4.9, u), CX + 0.4, 1.3, -1.0, 50);
  return S;
}
function sHijo(t, d) { // 1本だけ は、ただの一服じゃなく、席を外すことを誰にも言わずに済ませるための、非常口だったのかもしれない
  reset(); lift(120); signA(); KACHO.visible = true; KACHO.position.set(1.85, 0, -0.45); KACHO.rotation.y = 0.6 + Math.PI; DOOR.rotation.y = 1.2;
  say(ippon, t, 0.1, 1.85, 2.55, -0.3, 0.55);
  if (t > d * 0.35) say(iwazu, t, d * 0.35, 1.5, 2.0, 0.2, 0.95);
  if (t > d * 0.68) { ippon.visible = false; say(hijo, t, d * 0.68, 1.9, 2.55, -0.9, 0.6); }
  look(1.5, 1.7, 4.6, 1.5, 1.4, -0.8, 50);
  return S;
}
function sAsk(t) { reset(); lift(260); signA(); kachoDoor(1); bukaSeat(0.9); buka2Seat(); pay(PAYK, KACHO, PAY0 - step(t, 0) * 60 - 1200, 0.75); hookCam(0.6); return S; }

const NARR = { '課長': 'かちょう', '代わり': 'かわり', '電話': 'でんわ', '取っていた': 'とっていた', '部下': 'ぶか', '受話器': 'じゅわき', '持った': 'もった', '振り返る': 'ふりかえる', '持って': 'もって', '固まる': 'かたまる', '吸わない': 'すわない', '不満': 'ふまん', '抜ける': 'ぬける', '電話番': 'でんわばん', '1回目': 'いっかいめ', '1本': 'いっぽん', '吸って': 'すって', '戻る': 'もどる', '名札': 'なふだ', '数字': 'すうじ', '10分': 'じゅっぷん', '減って': 'へって', '2回目': 'にかいめ', '火': 'ひ', '喫煙所': 'きつえんじょ', '引き返す': 'ひきかえす', '3回目': 'さんかいめ', '昼休み': 'ひるやすみ', '自分': 'じぶん', '取る': 'とる', '減り': 'へり', '個室': 'こしつ', '30分': 'さんじゅっぷん', '見ていた': 'みていた', '若手': 'わかて', '吸う': 'すう', '男性': 'だんせい', '24.8%': 'にじゅうよんてんはちパーセント', '4人に1人': 'よにんにひとり', '1回10分': 'いっかいじゅっぷん', '1日4回': 'いちにちよんかい', '1か月': 'いっかげつ', '約13時間': 'やくじゅうさんじかん', '単純計算': 'たんじゅんけいさん', '1か月後': 'いっかげつご', '決まった': 'きまった', '時間': 'じかん', '同じ': 'おなじ', '休憩室': 'きゅうけいしつ', '結果：': '結果、', '見えて': 'みえて', '減った': 'へった', '一服': 'いっぷく', '増えた': 'ふえた', '誰': 'だれ', '名前': 'なまえ', '休み時間': 'やすみじかん', '席': 'せき', '外す': 'はずす', '言わず': 'いわず', '済ませる': 'すませる', '非常口': 'ひじょうぐち', '職場': 'しょくば', '1日何回': 'いちにちなんかい' };
const P = planTimes([
  ['課長の代わりに電話を<br>取っていた部下が、', (t, d) => sKatamaru(t, 3 * d)],
  ['受話器を持ったまま振り返る。', (t, d) => sKatamaru(t + d, 3 * d)],
  ['課長はライターを持って固まる。', (t, d) => sKatamaru(t + 2 * d, 3 * d)],
  ['吸わない部下たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['課長が抜けるたびに、<br>電話番はこっち。', (t, d) => sFuman(t + d, 2 * d)],
  ['1回目。1本吸って戻ると、', (t, d) => sKai1(t, 2 * d)],
  ['名札の数字がちょうど<br>10分ぶん減っている。', (t, d) => sKai1(t + d, 2 * d)],
  ['2回目。課長が、<br>火をつけないまま、', (t, d) => sKai2(t, 2 * d)],
  ['喫煙所から引き返す。', (t, d) => sKai2(t + d, 2 * d)],
  ['3回目。課長が、<br>昼休みまでガムをかんで、', (t, d) => sKai3(t, 2 * d)],
  ['電話を自分で取る。', (t, d) => sKai3(t + d, 2 * d)],
  ['でも、数字が減りはじめたのは、<br>課長だけじゃなかった。', sDakeja],
  ['トイレの個室で30分<br>スマホを見ていた', (t, d) => sToilet(t, 3 * d)],
  ['若手の名札も、', (t, d) => sToilet(t + d, 3 * d)],
  ['チャリン、チャリン。', (t, d) => sToilet(t + 2 * d, 3 * d)],
  ['タバコを吸う男性は24.8%。<br>4人に1人。', sNijuyon],
  ['1回10分を1日4回なら、1か月で<br>約13時間（単純計算）。', sJusan],
  ['1か月後。課長も若手も、<br>決まった時間に、', (t, d) => sKyukei(t, 2 * d)],
  ['同じ休憩室でひと息つく。', (t, d) => sKyukei(t + d, 2 * d)],
  ['結果：数字が見えて、<br>減ったのは課長の一服で、', (t, d) => sKekka(t, 3 * d)],
  ['増えたのは、誰でも<br>同じだけ取れる、', (t, d) => sKekka(t + d, 3 * d)],
  ['名前のついた<br>休み時間だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['1本だけ は、<br>ただの一服じゃなく、', (t, d) => sHijo(t, 4 * d)],
  ['席を外すことを<br>誰にも言わずに', (t, d) => sHijo(t + d, 4 * d)],
  ['済ませるための、', (t, d) => sHijo(t + 2 * d, 4 * d)],
  ['非常口だったのかもしれない。', (t, d) => sHijo(t + 3 * d, 4 * d)],
  ['職場のタバコ休憩、<br>1日何回までならOK？', sAsk],
], { shot0, endCard, start: 3.8, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0781',
    v2: true,
    tt: 'main',
    trial: true,
    remakeOf: '0646',
    hookLine: '喫煙所のドアを開けた課長の名札の上で、給料の数字がチャリン、チャリンと1分ずつ減りはじめる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしもタバコ休憩の多い課長の給料が、1分ずつ減っていったら？',
    titleHtml: 'もしもタバコ休憩の<br>多い課長の給料が、<br>1分ずつ<br>減っていったら？',
    mood: 'mystery', seed: 781, hits: [TP, P.at(5, 1.0), P.at(15)], risers: [P.at(11)], impacts: [P.at(15, 0.3), P.at(16, 0.8), P.at(19, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.2), 'alarm'], [P.at(6, 0.3), 'bubble'], [P.at(8, 0.2), 'whoosh'], [P.at(13, 0.1), 'bubble'], [P.at(14, 0.1), 'bubble']],
    narr: NARR,
    ask: '職場のタバコ休憩、1日何回までならOK？',
    caption: 'もしもタバコ休憩の多い課長の給料が、1分ずつ減っていったら？\n\n課長の代わりに電話を取っていた部下が、受話器を持ったまま振り返る。課長はライターを持って固まる。\n吸わない部下たちの不満から。課長が抜けるたびに、電話番はこっち。\n1回目。1本吸って戻ると、名札の数字がちょうど10分ぶん減っている。\n2回目。課長が、火をつけないまま、喫煙所から引き返す。\n3回目。課長が、昼休みまでガムをかんで、電話を自分で取る。\nでも、数字が減りはじめたのは、課長だけじゃなかった。\nトイレの個室で30分スマホを見ていた若手の名札も、チャリン、チャリン。\nタバコを吸う男性は24.8%。4人に1人。\n1回10分を1日4回なら、1か月で約13時間（単純計算）。\n1か月後。課長も若手も、決まった時間に、同じ休憩室でひと息つく。\n\n結果：数字が見えて、減ったのは課長の一服で、増えたのは、誰でも同じだけ取れる、名前のついた休み時間だった。\n1本だけ は、ただの一服じゃなく、席を外すことを誰にも言わずに済ませるための、非常口だったのかもしれない。\n\n職場のタバコ休憩、1日何回までならOK？ コメントで教えて。\n\n出典：厚生労働省 令和4年 国民健康・栄養調査（現在習慣的に喫煙している者の割合 男性24.8%）\n※約13時間は 10分×4回×20日＝800分 の単純計算。名札の金額は演出です。登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', 'タバコ休憩', '職場あるある', '大人の本音'],
    endStats: [['習慣的に吸う男性（2022年）', '24.8%', '厚生労働省'], ['1回10分×4回×20日', '約13時間', '単純計算'], ['1本だけ の正体', '非常口', 'かもしれない']],
    sources: '出典：厚生労働省 令和4年 国民健康・栄養調査<br>※約13時間は単純計算。人物・金額は架空です',
  },
});
