import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeDeskIsland, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeShelf } from '../scenes/home.js';

// もしも 産休は迷惑 と言うお局が、1か月育児をしたら？（図星（大人の本音）・台本 S171）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。産休に入る後輩に おめでとう の前に 迷惑なんだけど とため息をつくお局の回。
// 後半で その分の仕事を 女同士で回して と押しつけて知らん顔の課長 にも返す（両叩き）
// 数字は使わない（1か月・3週間は筋の中の時間。授乳の間隔など育児の数字は言わない）。赤ちゃんは危なくない形で描く（落とす・乱暴に扱う絵はなし）
// 授乳は 哺乳びん の絵だけ。産休を取る後輩は笑わない。お局の年齢や見た目をばかにしない（叩くのは 迷惑なんだけど のふるまい）。法律・制度の中身は言わない。実在の会社・ロゴは出さない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#e4e7ec', ground: '#8a8f99' }); hemi.intensity = 1.3;
const TSUBO = makeSuit({ woman: true, jacket: '#6a4a5a', hair: '#5a4a40' }); S.add(TSUBO); const sweatT = makeSweat(); TSUBO.userData.head.add(sweatT);
const KOHAI = makeSuit({ woman: true, jacket: '#8aa0c8', hair: '#3a2620' }); S.add(KOHAI);
const BELLY = box(0.4, 0.3, 0.16, mat('#8aa0c8')); BELLY.position.set(0, 1.0, 0.18); KOHAI.add(BELLY);
const KACHO = makeSuit({ old: true, jacket: '#2e3442', tie: '#3a6ab2', glasses: true }); S.add(KACHO); const sweatK = makeSweat(); KACHO.userData.head.add(sweatK);
// 手帳（canvas で中身を描きかえる）
const PC = document.createElement('canvas'); PC.width = 800; PC.height = 560; const PT = new THREE.CanvasTexture(PC); PT.colorSpace = THREE.SRGBColorSpace;
const PLAN = new THREE.Group(); { const c = box(1.06, 0.76, 0.04, mat('#7a3a4a')); PLAN.add(c); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), new THREE.MeshBasicMaterial({ map: PT })); p.position.z = 0.022; PLAN.add(p); } S.add(PLAN);
let planKey = '';
function plan(ikuji) { const k = ikuji ? 'i' : 'w'; if (k === planKey) return; planKey = k; const g = PC.getContext('2d'); g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, 800, 560); g.fillStyle = '#c8c4b8'; g.fillRect(398, 0, 4, 560);
  const rows = ikuji ? [['2:00', '授乳'], ['3:00', 'おむつ'], ['4:00', '夜泣き'], ['5:00', '授乳'], ['6:00', 'おむつ'], ['7:00', '夜泣き']] : [['9:00', '朝礼'], ['10:00', '会議'], ['13:00', '来客'], ['15:00', '会議'], ['17:00', '報告'], ['18:00', '']];
  g.textBaseline = 'middle'; rows.forEach(([a, b], i) => { const x = i < 3 ? 20 : 420, y = 90 + (i % 3) * 160; g.fillStyle = '#6a7080'; g.font = '700 44px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'left'; g.fillText(a, x, y); g.fillStyle = ikuji ? '#c8242c' : '#2a2e38'; g.font = '900 64px "Noto Sans CJK JP", sans-serif'; g.fillText(b, x + 140, y); g.fillStyle = '#e0dcd0'; g.fillRect(x, y + 60, 360, 3); }); PT.needsUpdate = true; }
const PEN = box(0.02, 0.02, 0.22, mat('#2a2e38')); PEN.position.set(0, -0.66, 0.14); TSUBO.userData.arms[1].add(PEN);
// 赤ちゃん（くるまれた姿）と哺乳びん
function makeBaby() { const g = new THREE.Group(); const b = box(0.24, 0.18, 0.4, mat('#f4f0e8')); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat('#f5d3b5')); h.position.set(0, 0.06, 0.2); g.add(h); for (const s of [-1, 1]) { const e = box(0.02, 0.02, 0.01, mat('#1a1a1e')); e.position.set(s * 0.035, 0.08, 0.295); g.add(e); } const hat = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f2c4d0')); hat.position.set(0, 0.07, 0.19); g.add(hat); return g; }
const BABY = makeBaby(); S.add(BABY);
const BOTTLE = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 10), mat('#f4f4f2')); BOTTLE.add(b); const n = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.06, 8), mat('#e8c890')); n.position.y = 0.11; BOTTLE.add(n); } S.add(BOTTLE);
const BASKET = box(0.4, 0.22, 0.28, mat('#e86a5a')); S.add(BASKET);
const sparkA = makeSparkles(90, 0.05, 0xffffff); S.add(sparkA.points); sparkA.init([[-0.25, 1.05, 0.75]], 0.5, 0.6);

// ---------- A：オフィス（原点） ----------
room({ x: 0, w: 9, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(0, 0, -1.6); S.add(DI); const SEATS = DI.userData.seats;
const meiwaku = label('迷惑なんだけど', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(meiwaku);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.42 }); S.add(pa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const omedetou = label('おめでとう の前に', { w: 900, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.05 }); S.add(omedetou);
const PILE = new THREE.Group(); for (let i = 0; i < 9; i++) { const d = box(0.34, 0.05, 0.44, mat(i % 2 ? '#fbfaf5' : '#eceae0')); d.position.set((i % 3 - 1) * 0.02, 0.03 + i * 0.055, 0); PILE.add(d); } S.add(PILE);
const zenbu = label('後輩の仕事 全部', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.05 }); S.add(zenbu);
const shinsei = label('増員の申請', { w: 768, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.9 }); S.add(shinsei);
const FUSEN = box(0.16, 0.16, 0.01, mat('#f8e070')); S.add(FUSEN);
const okaeri = label('おかえり', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(248,224,112,.98)', sx: 0.7 }); S.add(okaeri);
const yoroshiku = label('よろしくお願いします', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.15 }); S.add(yoroshiku);
const fuman = label('人を増やさない 会社への不満', { w: 1200, size: 84, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.45 }); S.add(fuman);
const migawari = label('身代わり', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(migawari);

// ---------- B：夜の家（x=50） ----------
const BX = 50;
room({ x: BX, w: 7, d: 5, h: 3.0, wall: '#d8d0c4', floor: '#8a7a68' });
const SOFA = new THREE.Group(); { const b = box(2.0, 0.42, 0.85, mat('#8a9ab0')); b.position.y = 0.21; SOFA.add(b); const bk = box(2.0, 0.6, 0.2, mat('#7a8aa0')); bk.position.set(0, 0.65, -0.35); SOFA.add(bk); } SOFA.position.set(BX, 0, -1.6); S.add(SOFA);
const TV = new THREE.Group(); { const b = box(1.4, 0.85, 0.08, mat('#1a1c22')); b.position.y = 1.1; TV.add(b); const s = box(1.3, 0.75, 0.01, new THREE.MeshBasicMaterial({ color: '#8ac0f0' })); s.position.set(0, 1.1, 0.045); TV.add(s); const st = box(0.8, 0.5, 0.4, mat('#9a7a58')); st.position.y = 0.25; TV.add(st); } TV.position.set(BX + 1.6, 0, 0.6); TV.rotation.y = Math.PI + 0.5; S.add(TV);
const CLOCKB = label('3:00', { w: 512, size: 130, color: '#fff', bg: 'rgba(30,34,44,.96)', sx: 0.5 }); S.add(CLOCKB);
const nandomo = label('何度も 起きる', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(nandomo);
const zzz = label('Zzz', { w: 384, size: 120, color: '#5a6aa8', bg: 'rgba(255,255,255,.95)', sx: 0.38 }); S.add(zzz);
const tatta = label('立ったまま', { w: 640, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.75 }); S.add(tatta);

// ---------- C：スーパー（x=100） ----------
const CX = 100;
room({ x: CX, w: 9, d: 6, h: 3.2, wall: '#eef0f2', floor: '#c8ccd2' });
const SH1 = makeShelf({ w: 3.4, h: 1.6, rows: 3, seed: 3 }); SH1.position.set(CX - 1.0, 0, -2.6); S.add(SH1);
const SH2 = makeShelf({ w: 3.0, h: 1.6, rows: 3, seed: 8 }); SH2.position.set(CX + 2.4, 0, -2.6); S.add(SH2);
const katate = label('片手に 赤ちゃん', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.0 }); S.add(katate);

// ---------- D：課長の机（x=150） ----------
const DX = 150;
room({ x: DX, w: 8, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const KDESK = new THREE.Group(); { const t = box(1.8, 0.06, 0.8, mat('#c9b48a')); t.position.y = 0.74; KDESK.add(t); const f = box(1.8, 0.7, 0.05, mat('#a8946a')); f.position.set(0, 0.37, 0.38); KDESK.add(f); } KDESK.position.set(DX, 0, -1.2); S.add(KDESK);
const KCH = new THREE.Group(); { const b = box(0.55, 0.9, 0.08, mat('#2a2e38')); b.position.set(0, 0.95, -0.25); KCH.add(b); } KCH.position.set(DX, 0, -1.85); S.add(KCH);
const LABELS = [meiwaku, pa, katamaru, omedetou, zenbu, shinsei, okaeri, yoroshiku, fuman, migawari, CLOCKB, nandomo, zzz, tatta, katate];
const PEOPLE = [TSUBO, KOHAI, KACHO];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatT.userData.set(0); sweatK.userData.set(0);
  PLAN.visible = false; PLAN.scale.setScalar(1); PEN.visible = false; BABY.visible = false; BOTTLE.visible = false; BASKET.visible = false; PILE.visible = false; FUSEN.visible = false; BELLY.visible = true; S.background.set('#e4e7ec'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function handPos(p, i = 1, off = [0, -0.66, 0.1]) { p.updateMatrixWorld(); const v = new THREE.Vector3(...off); p.userData.arms[i].localToWorld(v); return v; }
const TP = 0.35;
// お局は手前で手帳を持つ（手帳は胸の前に大きく）
function tsuboPlan(ikuji, x = -0.35, z = 0.2) { TSUBO.visible = true; TSUBO.position.set(x, 0, z); TSUBO.rotation.y = 0.25; TSUBO.userData.arms[0].rotation.set(-1.2, 0, 0.35); TSUBO.userData.arms[1].rotation.set(-1.2, 0, -0.35); PEN.visible = false; plan(ikuji); PLAN.visible = true; PLAN.position.set(x + 0.1, 1.05, z + 0.55); PLAN.rotation.set(-0.35, 0.25, 0); PLAN.scale.setScalar(0.8); }
function kohaiStand() { KOHAI.visible = true; KOHAI.position.set(0.95, 0, -0.35); KOHAI.rotation.y = -0.7; }
function hookCam(u = 0) { look(lerp(0.05, 0.0, u), 1.6, lerp(3.7, 3.5, u), 0.0, 1.72, -0.2, 50); }
function shot0(t) { // 0秒＝サムネ：産休の後輩に 迷惑なんだけど と言ったお局の手帳が、全部 授乳・おむつ・夜泣き の予定にパッと書き換わる
  reset(); lift(0); kohaiStand(); const on = t > TP; tsuboPlan(on);
  say(meiwaku, t, -1, 0.5, 2.05, -0.1, 0.8);
  if (on) { sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(pa, t, TP, -0.55, 1.45, 0.75, 0.3); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 手帳を開いたお局が、ペンを持ったまま固まる
  reset(); lift(120); kohaiStand(); tsuboPlan(true); sweatT.userData.set(clamp(t / d * 2), t); TSUBO.userData.head.rotation.x = 0.3;
  if (t > d * 0.45) say(katamaru, t, d * 0.45, -0.3, 2.2, 0.2, 0.34);
  const u = ease(clamp(t / d)); look(lerp(0.9, 0.7, u), 1.8, lerp(2.4, 2.1, u), -0.1, 1.45, 0.1, 50);
  return S;
}
function sFuman(t, d) { // 産休を取る人たちの不満から。おめでとう の前に、迷惑なんだけど
  reset(); lift(120); kohaiStand(); KOHAI.userData.head.rotation.x = 0.25; TSUBO.visible = true; TSUBO.position.set(-0.4, 0, -0.1); TSUBO.rotation.y = 0.8; TSUBO.userData.arms[1].rotation.set(-0.5, 0, 0);
  if (t > d * 0.25) say(omedetou, t, d * 0.25, 0.3, 2.4, -0.2, 0.9);
  if (t > d * 0.55) say(meiwaku, t, d * 0.55, 0.1, 2.05, -0.1, 0.85);
  look(0.3, 1.75, 3.4, 0.25, 1.4, -0.3, 50);
  return S;
}
function night() { S.background.set('#22242e'); hemi.intensity = 0.75; }
function holdBaby(p, i = 0) { p.userData.arms[0].rotation.set(-1.1, 0, 0.5); p.userData.arms[1].rotation.set(-1.1, 0, -0.5); const v = handPos(p, 0, [0.2, -0.55, 0.12]); BABY.visible = true; BABY.position.copy(v); BABY.rotation.set(0, p.rotation.y + Math.PI / 2 - 0.2, 0.25); return v; }
function sDay1(t, d) { // 1日目。お局が、夜中に何度も起きる授乳で、朝を迎える
  reset(); lift(150); night(); TSUBO.visible = true; TSUBO.position.set(BX - 0.2, 0, -1.35); TSUBO.rotation.y = 0.2; poseSit(TSUBO); TSUBO.position.y = -0.39 + 0.05; const v = holdBaby(TSUBO);
  BOTTLE.visible = true; BOTTLE.position.set(v.x + 0.18, v.y + 0.1, v.z + 0.15); BOTTLE.rotation.z = 1.0; TSUBO.userData.head.rotation.x = 0.3 + Math.sin(t * 2) * 0.08;
  CLOCKB.userData.set(t < d * 0.5 ? '3:00' : '6:00'); say(CLOCKB, t, 0.1, BX - 1.4, 2.2, -2.4, 0.5);
  if (t > d * 0.35) say(nandomo, t, d * 0.35, BX + 0.4, 2.1, -1.2, 0.85);
  setHud('お局が 育児', '1日目', 1);
  look(BX + 0.6, 1.6, 1.3, BX - 0.2, 1.0, -1.3, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。お局が、スーパーで、片手に赤ちゃん、片手に買い物かご
  reset(); lift(150); S.background.set('#eef0f2'); TSUBO.visible = true; const k = clamp(t / d); TSUBO.position.set(CX - 1.4 + k * 1.6, 0, -0.9); TSUBO.rotation.y = Math.PI / 2; poseWalk(TSUBO, t * 5, 0.5);
  TSUBO.userData.arms[0].rotation.set(-1.1, 0, 0.5); const v = handPos(TSUBO, 0, [0.2, -0.55, 0.12]); BABY.visible = true; BABY.position.copy(v); BABY.rotation.set(0, Math.PI, 0.25);
  TSUBO.userData.arms[1].rotation.set(0.1, 0, 0); const w = handPos(TSUBO, 1, [0, -0.7, 0]); BASKET.visible = true; BASKET.position.set(w.x, w.y - 0.1, w.z); sweatT.userData.set(1, t);
  if (t > d * 0.45) say(katate, t, d * 0.45, CX - 1.4 + k * 1.6, 2.2, -0.9, 0.9);
  setHud('お局が 育児', '1週間後', 1);
  look(CX - 1.2 + k * 1.6, 1.7, 2.8, CX - 1.3 + k * 1.6, 1.2, -0.9, 50);
  return S;
}
function sWeek3(t, d) { // 3週間後。お局が、昼のテレビを、立ったまま寝て見る
  reset(); lift(150); S.background.set('#e8e0d4'); TSUBO.visible = true; TSUBO.position.set(BX + 0.2, 0, -0.4); TSUBO.rotation.y = 0.9; holdBaby(TSUBO); TSUBO.userData.head.rotation.x = 0.45 + Math.sin(t * 1.5) * 0.1;
  if (t > d * 0.3) say(zzz, t, d * 0.3, BX + 0.45, 2.2, -0.4, 0.34);
  if (t > d * 0.5) say(tatta, t, d * 0.5, BX - 0.3, 2.3, -0.5, 0.7);
  setHud('お局が 育児', '3週間後', 1);
  look(BX - 1.6, 1.75, 3.0, BX + 0.2, 1.4, -0.4, 50);
  return S;
}
function kachoDesk() { KACHO.visible = true; KACHO.position.set(DX, 0, -1.85); KACHO.rotation.y = 0; poseSit(KACHO); KACHO.userData.arms.forEach(a => a.rotation.set(-1.2, 0, 0)); return { x: DX, z: -1.2 }; }
function sDemo(t, d) { // でも、困ったのは、お局だけじゃなかった
  reset(); lift(150); kachoDesk(); const u = ease(clamp(t / d));
  look(DX + lerp(1.2, 0.5, u), 1.75, lerp(2.2, 1.6, u), DX, 1.15, -1.5, 50);
  return S;
}
function sKacho(t, d) { // 仕事を 女同士で回して と押しつけていた課長の机に、後輩の仕事が全部戻る
  reset(); lift(150); kachoDesk(); PILE.visible = true; const k = easeOut(clamp((t - d * 0.4) / 0.5)); PILE.position.set(DX + 0.45, 0.77, -1.15); PILE.scale.set(1, 0.2 + k * 1.6, 1); if (k > 0.5) sweatK.userData.set(1, t);
  if (t > d * 0.6) say(zenbu, t, d * 0.6, DX, 2.25, -1.3, 0.9);
  look(DX + 0.6, 1.8, 1.9, DX + 0.1, 1.2, -1.4, 50);
  return S;
}
function sShinsei(t, d) { // 課長は、初めて、代わりの人を増やす申請を書く
  reset(); lift(150); kachoDesk(); PILE.visible = true; PILE.position.set(DX + 0.55, 0.77, -1.15); PILE.scale.set(1, 1.8, 1); KACHO.userData.head.rotation.x = 0.35;
  if (t > d * 0.4) say(shinsei, t, d * 0.4, DX - 0.3, 1.95, -1.1, 0.8);
  look(DX + 0.3, 1.8, 1.8, DX, 1.2, -1.4, 50);
  return S;
}
function kohaiDesk() { const s = SEATS[2]; return s; }
function sOkaeri(t, d) { // 1か月後。お局は、復帰した後輩の机に、黙って付せんを貼る。おかえり
  reset(); lift(150); const s = SEATS[2]; const dx = s.x, dz = -1.6 + s.z - 0.45; TSUBO.visible = true; TSUBO.position.set(dx - 0.5, 0, dz + 0.9); TSUBO.rotation.y = Math.PI - 0.5; TSUBO.userData.arms[1].rotation.set(-0.9 * clamp(t / (d * 0.3)), 0, 0);
  if (t > d * 0.3) { FUSEN.visible = true; FUSEN.position.set(dx, 0.79, dz + 0.1); FUSEN.rotation.x = -Math.PI / 2; }
  if (t > d * 0.55) say(okaeri, t, d * 0.55, dx, 1.35, dz + 0.1, 0.55);
  setHud('お局が 育児', '1か月後', 1);
  look(dx + 1.2, 2.0, dz + 1.8, dx, 0.95, dz, 50);
  return S;
}
function sYoroshiku(t, d) { // 後輩は、迷惑かけます の代わりに、よろしくお願いします と言う
  reset(); lift(150); KOHAI.visible = true; BELLY.visible = false; KOHAI.position.set(0.5, 0, -0.2); KOHAI.rotation.y = -0.6; TSUBO.visible = true; TSUBO.position.set(-0.5, 0, -0.4); TSUBO.rotation.y = 0.7;
  KACHO.visible = true; KACHO.position.set(-0.2, 0, -1.2); KACHO.rotation.y = 0.2;
  if (t > d * 0.45) say(yoroshiku, t, d * 0.45, 0.4, 2.3, -0.2, 1.05);
  look(0.2, 1.75, 3.0, 0.0, 1.35, -0.4, 50);
  return S;
}
function sKekka(t, d) { // 結果：迷惑なんだけど が育児になって、お局が知ったのは、産休は休みじゃなく、休みのない仕事だったということだった
  reset(); lift(150); night(); TSUBO.visible = true; TSUBO.position.set(BX - 0.2, 0, -1.35); TSUBO.rotation.y = 0.2; poseSit(TSUBO); TSUBO.position.y = -0.34; holdBaby(TSUBO); TSUBO.userData.head.rotation.x = 0.35;
  CLOCKB.userData.set('4:00'); say(CLOCKB, t, -1, BX - 1.0, 1.95, -2.4, 0.45);
  setTop('結果：産休は', '休みのない仕事', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX + lerp(0.6, 0.8, u), 1.6, lerp(1.4, 2.0, u), BX - 0.2, 1.0, -1.3, 50);
  return S;
}
function sMigawari(t, d) { // 迷惑なんだけど は、本音じゃなく、人を増やさない会社への不満を、いちばん言いやすい後輩にぶつけるための、身代わりだったのかもしれない
  reset(); lift(150); kohaiStand(); TSUBO.visible = true; TSUBO.position.set(-0.4, 0, -0.1); TSUBO.rotation.y = 0.8; KACHO.visible = true; KACHO.position.set(-0.3, 0, -1.6); KACHO.rotation.y = 0.3; KACHO.userData.head.rotation.y = -0.5;
  say(meiwaku, t, 0.1, -0.2, 2.15, -0.1, 0.85);
  if (t > d * 0.25) say(fuman, t, d * 0.25, -0.2, 2.55, -1.5, 1.25);
  if (t > d * 0.75) say(migawari, t, d * 0.75, 1.0, 2.2, -0.35, 0.55);
  look(0.3, 1.9, 3.3, 0.15, 1.5, -0.6, 50);
  return S;
}
function sAsk(t) { reset(); lift(200); kohaiStand(); tsuboPlan(true); say(meiwaku, t, -1, 0.7, 2.05, -0.1, 0.8); hookCam(0); return S; }

const NARR = { '手帳': 'てちょう', '開いた': 'ひらいた', 'お局': 'おつぼね', '持った': 'もった', '固まる': 'かたまる', '産休': 'さんきゅう', '取る': 'とる', '人たち': 'ひとたち', '不満': 'ふまん', '前': 'まえ', '迷惑': 'めいわく', '1日目': 'いちにちめ', '夜中': 'よなか', '何度も': 'なんども', '起きる': 'おきる', '授乳': 'じゅにゅう', '朝': 'あさ', '迎える': 'むかえる', '1週間後': 'いっしゅうかんご', '片手': 'かたて', '赤ちゃん': 'あかちゃん', '買い物': 'かいもの', '3週間後': 'さんしゅうかんご', '昼': 'ひる', '立った': 'たった', '寝て': 'ねて', '見る': 'みる', '困った': 'こまった', '仕事': 'しごと', '女同士': 'おんなどうし', '回して': 'まわして', '押しつけて': 'おしつけて', '課長': 'かちょう', '机': 'つくえ', '後輩': 'こうはい', '全部': 'ぜんぶ', '戻る': 'もどる', '初めて': 'はじめて', '代わり': 'かわり', '人': 'ひと', '増やす': 'ふやす', '申請': 'しんせい', '書く': 'かく', '1か月後': 'いっかげつご', '復帰': 'ふっき', '黙って': 'だまって', '付せん': 'ふせん', '貼る': 'はる', '願い': 'ねがい', '言う': 'いう', '結果：': '結果、', '育児': 'いくじ', '知った': 'しった', '休み': 'やすみ', '本音': 'ほんね', '増やさない': 'ふやさない', '会社': 'かいしゃ', '言いやすい': 'いいやすい', '身代わり': 'みがわり', '職場': 'しょくば', '気まずい': 'きまずい', '空気': 'くうき' };
const P = planTimes([
  ['手帳を開いたお局が、<br>ペンを持ったまま固まる。', sKatamaru],
  ['産休を取る人たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['おめでとう の前に、<br>迷惑なんだけど。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。お局が、夜中に何度も<br>起きる授乳で、朝を迎える。', sDay1],
  ['1週間後。お局が、スーパーで、', (t, d) => sWeek1(t, 2 * d)],
  ['片手に赤ちゃん、<br>片手に買い物かご。', (t, d) => sWeek1(t + d, 2 * d)],
  ['3週間後。お局が、<br>昼のテレビを、', (t, d) => sWeek3(t, 2 * d)],
  ['立ったまま寝て見る。', (t, d) => sWeek3(t + d, 2 * d)],
  ['でも、困ったのは、<br>お局だけじゃなかった。', sDemo],
  ['仕事を 女同士で回して と<br>押しつけていた課長の机に、', (t, d) => sKacho(t, 2 * d)],
  ['後輩の仕事が全部戻る。', (t, d) => sKacho(t + d, 2 * d)],
  ['課長は、初めて、<br>代わりの人を増やす申請を書く。', sShinsei],
  ['1か月後。お局は、<br>復帰した後輩の机に、', (t, d) => sOkaeri(t, 2 * d)],
  ['黙って付せんを貼る。おかえり。', (t, d) => sOkaeri(t + d, 2 * d)],
  ['後輩は、迷惑かけます<br>の代わりに、', (t, d) => sYoroshiku(t, 2 * d)],
  ['よろしくお願いします と言う。', (t, d) => sYoroshiku(t + d, 2 * d)],
  ['結果：迷惑なんだけど が<br>育児になって、', (t, d) => sKekka(t, 3 * d)],
  ['お局が知ったのは、<br>産休は休みじゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['休みのない仕事だった<br>ということだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['迷惑なんだけど は、<br>本音じゃなく、', (t, d) => sMigawari(t, 4 * d)],
  ['人を増やさない会社への不満を、', (t, d) => sMigawari(t + d, 4 * d)],
  ['いちばん言いやすい後輩に<br>ぶつけるための、', (t, d) => sMigawari(t + 2 * d, 4 * d)],
  ['身代わりだったのかもしれない。', (t, d) => sMigawari(t + 3 * d, 4 * d)],
  ['職場の産休、<br>気まずい空気あった？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0768',
    v2: true,
    tt: 'main',
    hookLine: '産休の後輩に 迷惑なんだけど と言ったお局の手帳が、全部 授乳・おむつ・夜泣き の予定にパッと書き換わる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも 産休は迷惑 と言うお局が、1か月育児をしたら？',
    titleHtml: 'もしも 産休は迷惑<br>と言うお局が、<br>1か月育児をしたら？',
    mood: 'tension', seed: 768, hits: [TP, P.at(10), P.at(16)], risers: [P.at(8)], impacts: [P.at(10, 0.4), P.at(17, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(3, 0.3), 'alarm'], [P.at(4, 0.4), 'meter', 0.4], [P.at(7, 0.3), 'bubble'], [P.at(10, 0.4), 'poof'], [P.at(13, 0.4), 'bubble'], [P.at(19, 0.3), 'whoosh']],
    narr: NARR,
    ask: '職場の産休、気まずい空気あった？',
    caption: 'もしも 産休は迷惑 と言うお局が、1か月育児をしたら？\n\n手帳を開いたお局が、ペンを持ったまま固まる。\n産休を取る人たちの不満から。おめでとう の前に、迷惑なんだけど。\n1日目。お局が、夜中に何度も起きる授乳で、朝を迎える。\n1週間後。お局が、スーパーで、片手に赤ちゃん、片手に買い物かご。\n3週間後。お局が、昼のテレビを、立ったまま寝て見る。\nでも、困ったのは、お局だけじゃなかった。\n仕事を 女同士で回して と押しつけていた課長の机に、後輩の仕事が全部戻る。\n課長は、初めて、代わりの人を増やす申請を書く。\n1か月後。お局は、復帰した後輩の机に、黙って付せんを貼る。おかえり。\n後輩は、迷惑かけます の代わりに、よろしくお願いします と言う。\n\n結果：迷惑なんだけど が育児になって、お局が知ったのは、産休は休みじゃなく、休みのない仕事だったということだった。\n迷惑なんだけど は、本音じゃなく、人を増やさない会社への不満を、いちばん言いやすい後輩にぶつけるための、身代わりだったのかもしれない。\n\n職場の産休、気まずい空気あった？ コメントで教えて。\n\n※登場する人物・会社は架空です',
    hashtags: ['もしもラボ', 'もしも', '産休', 'お局', '大人の本音'],
    endStats: [['産休は', '休みのない仕事', 'もしもの結果'], ['課長の机', '後輩の仕事が全部', 'もしもの結果'], ['迷惑なんだけど の正体', '身代わり', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
