import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, poseWalk, makePerson, SKIN, HAIR, SHIRT, PANTS } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeDeskIsland, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしもモンペのママが、1日だけ担任の先生をやったら？（図星（大人の本音）・台本 S172）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。夜10時に学校へ電話して うちの子だけ劇の主役に・うちの子だけ席を前に と言うママの回。
// 後半で 先生の残業を見て見ぬふりする校長 にも返す（両叩き）
// 数字は使わない（夜10時・1日は筋の中の時間。先生の残業時間の調査の数字は出さない）。実在の学校・教育委員会・ロゴは出さない
// 子どもは笑わない（教室の絵は楽しく）。先生は笑わない。ママの年齢や見た目をばかにしない（叩くのは 夜の電話と うちの子だけ のふるまい）

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#22242e', ground: '#8a7a68' }); hemi.intensity = 1.0;
const MAMA = makeWoman({ shirt: '#c87aa0', hair: '#3a2620', pants: '#3a3f4e' }); S.add(MAMA); const sweatM = makeSweat(); MAMA.userData.head.add(sweatM);
const KOCHO = makeSuit({ old: true, bald: true, jacket: '#3a3f4e', glasses: true }); S.add(KOCHO);
const SENSEI = makeSuit({ woman: true, jacket: '#5a7a6a', hair: '#2a1e18' }); S.add(SENSEI);
const r = rng(23);
const KIDS = []; for (let i = 0; i < 12; i++) { const girl = i % 2 === 0; const k = makePerson({ skin: SKIN[Math.floor(r() * SKIN.length)], hair: HAIR[Math.floor(r() * 4)], shirt: SHIRT[Math.floor(r() * SHIRT.length)], pants: PANTS[Math.floor(r() * PANTS.length)], long: girl, skirt: girl && r() < 0.5, scale: 0.58 + r() * 0.06 }); S.add(k); KIDS.push(k); }
const tearK = makeSweat(); KIDS[5].userData.head.add(tearK);
// 出席簿（クリップボード）とスマホ
const BOOK = new THREE.Group(); { const b = box(0.36, 0.46, 0.03, mat('#2a5aa8')); BOOK.add(b); const c = box(0.16, 0.05, 0.04, mat('#c8ccd4')); c.position.y = 0.23; BOOK.add(c); } S.add(BOOK);
const BOOKL = label('出席簿', { w: 512, size: 110, color: '#fff', sx: 0.3 }); BOOKL.material.depthTest = false; BOOKL.renderOrder = 8; S.add(BOOKL);
const PH = box(0.09, 0.17, 0.02, mat('#15161c')); S.add(PH);
const RECV = box(0.06, 0.24, 0.07, mat('#e8e4dc')); S.add(RECV);
const sparkA = makeSparkles(90, 0.05, 0xffffff); S.add(sparkA.points); sparkA.init([[0.25, 1.3, 0.0]], 0.4, 0.6);

// ---------- A：夜の家（原点） ----------
room({ x: 0, w: 7, d: 5, h: 3.0, wall: '#d8d0c4', floor: '#8a7a68' });
const LAMPA = new THREE.PointLight(0xffd8a0, 2.4, 8, 1.5); LAMPA.position.set(1.2, 2.2, 0.8); S.add(LAMPA);
const CLOCKA = label('22:00', { w: 512, size: 130, color: '#fff', bg: 'rgba(30,34,44,.96)', sx: 0.5 }); S.add(CLOCKA);
const uchinoko = label('うちの子だけ 主役に', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(uchinoko);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.4 }); S.add(pa);

// ---------- B：教室（x=50） ----------
const BX = 50;
room({ x: BX, w: 9, d: 7, h: 3.2, wall: '#efe6d6', floor: '#b8966a' });
const BOARD = box(4.2, 1.3, 0.06, mat('#2f5a44')); BOARD.position.set(BX, 1.75, -3.4); S.add(BOARD);
const KYODAN = box(2.4, 0.18, 1.0, mat('#9a7a58')); KYODAN.position.set(BX, 0.09, -2.6); S.add(KYODAN);
const TDESK = box(1.2, 0.85, 0.6, mat('#c9a77a')); TDESK.position.set(BX + 0.9, 0.6, -2.4); S.add(TDESK);
const DESKS = []; for (let rr = 0; rr < 3; rr++) for (let c = 0; c < 4; c++) { const d = new THREE.Group(); const t = box(0.6, 0.04, 0.45, mat('#d8c098')); t.position.y = 0.55; d.add(t); const l = box(0.5, 0.5, 0.04, mat('#8a8f99')); l.position.set(0, 0.28, 0.2); d.add(l); d.position.set(BX - 1.65 + c * 1.1, 0, -1.2 + rr * 1.0); S.add(d); DESKS.push(d); }
const SENSEI_L = ['先生！', '先生！', '先生！'].map(s => { const l = label(s, { w: 512, size: 110, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.5 }); S.add(l); return l; });
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const MILK = box(0.08, 0.12, 0.08, mat('#f4f4f2')); S.add(MILK);
const PUDDLE = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false })); PUDDLE.rotation.x = -Math.PI / 2; S.add(PUDDLE);
const kyushoku = [['こぼした', 'rgba(58,127,208,.97)'], ['泣いた', 'rgba(214,30,40,.97)'], ['走った', 'rgba(60,140,90,.96)']].map(([s, c]) => { const l = label(s, { w: 512, size: 110, color: '#fff', bg: c, sx: 0.55 }); S.add(l); return l; });
const NOTES = new THREE.Group(); for (let i = 0; i < 12; i++) { const n = box(0.22, 0.03, 0.3, mat(['#f2c14e', '#7ab0e8', '#e88a9a', '#9ad08a'][i % 4])); n.position.set((i % 2) * 0.03, 0.02 + i * 0.032, 0); NOTES.add(n); } S.add(NOTES);
const renraku = label('連絡帳 全員分', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.0 }); S.add(renraku);
const YOYAKU = label('予約席', { w: 512, size: 110, color: '#fff', bg: 'rgba(200,36,44,.98)', sx: 0.42 }); S.add(YOYAKU);
const warikomi = label('割り込み', { w: 640, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(warikomi);

// ---------- C：職員室（x=100） ----------
const CX = 100;
room({ x: CX, w: 9, d: 6, h: 3.2, wall: '#e8e4dc', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(CX - 0.6, 0, -1.4); S.add(DI);
const COPIER = new THREE.Group(); { const b = box(0.9, 1.0, 0.7, mat('#d8dce2')); b.position.y = 0.5; COPIER.add(b); const tp = box(0.8, 0.06, 0.6, mat('#9aa0aa')); tp.position.y = 1.03; COPIER.add(tp); const tr = box(0.5, 0.04, 0.4, mat('#f4f4f2')); tr.position.set(0.55, 0.7, 0); COPIER.add(tr); } COPIER.position.set(CX + 2.2, 0, -1.8); S.add(COPIER);
const PRINTS = []; for (let i = 0; i < 6; i++) { const p = box(0.3, 0.005, 0.4, mat('#fbfaf5')); S.add(p); PRINTS.push(p); }
const suru = label('プリントを 刷る', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.0 }); S.add(suru);
const CLOCKC = label('22:00', { w: 512, size: 130, color: '#fff', bg: 'rgba(30,34,44,.96)', sx: 0.5 }); S.add(CLOCKC);
const TEL = box(0.26, 0.1, 0.2, mat('#e8e4dc')); S.add(TEL);
const TELT = box(0.7, 0.75, 0.5, mat('#9aa0aa')); TELT.position.set(CX - 3.2, 0.375, -1.3); S.add(TELT);
const rinrin = label('うちの子だけ…', { w: 768, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(rinrin);
const ashita = label('明日の朝にしてもらえますか', { w: 1300, size: 82, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.5 }); S.add(ashita);
const arigato = label('ありがとうございます', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.15 }); S.add(arigato);

const LABELS = [CLOCKA, uchinoko, pa, katamaru, ...SENSEI_L, ...kyushoku, renraku, YOYAKU, warikomi, suru, CLOCKC, rinrin, ashita, arigato, BOOKL];
const PEOPLE = [MAMA, KOCHO, SENSEI, ...KIDS];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); tearK.userData.set(0);
  BOOK.visible = false; PH.visible = false; RECV.visible = false; MILK.visible = false; PUDDLE.visible = false; NOTES.visible = false; TEL.visible = false; PRINTS.forEach(p => p.visible = false);
  S.background.set('#22242e'); hemi.intensity = 1.0;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function handPos(p, i = 1, off = [0, -0.66, 0.1]) { p.updateMatrixWorld(); const v = new THREE.Vector3(...off); p.userData.arms[i].localToWorld(v); return v; }
function holdBook(p, s = 1) { p.userData.arms[1].rotation.set(-1.25, 0, -0.2); p.userData.arms[0].rotation.set(-1.0, 0, 0.3); const v = handPos(p, 1, [0, -0.62, 0.14]); BOOK.visible = true; BOOK.position.set(v.x - 0.1, v.y - 0.05, v.z + 0.05); BOOK.rotation.set(-0.35, p.rotation.y, 0); BOOK.scale.setScalar(s); BOOKL.visible = true; BOOKL.position.set(v.x - 0.1, v.y - 0.05, v.z + 0.09); BOOKL.scale.set(0.3 * s * BOOKL.userData.fit, 0.3 * s * BOOKL.userData.fit * BOOKL.userData.ar, 1); return v; }
const TP = 0.35;
function homeNight() { S.background.set('#2a2838'); hemi.intensity = 0.85; MAMA.visible = true; MAMA.position.set(0, 0, -0.9); MAMA.rotation.y = 0.0; }
function hookCam(u = 0) { look(lerp(0.15, 0.1, u), 1.6, lerp(3.1, 2.9, u), 0.05, 1.78, -0.9, 50); }
function shot0(t) { // 0秒＝サムネ：夜10時、学校に電話をかけたママの手の中で、スマホがパッと 出席簿 に変わる
  reset(); lift(0); homeNight(); const on = t > TP;
  say(CLOCKA, t, -1, -1.0, 1.95, -2.4, 0.45);
  if (!on) { MAMA.userData.arms[1].rotation.set(-2.4, 0, -0.5); const v = handPos(MAMA, 1, [0, -0.6, 0]); PH.visible = true; PH.position.copy(v); PH.rotation.set(0, 0, 0.3); say(uchinoko, t, -1, 0.1, 1.15, -0.5, 1.0); }
  else { holdBook(MAMA, 1.1 * easeOut(clamp((t - TP) / 0.25)) + 0.01); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(pa, t, TP, 0.65, 1.15, -0.5, 0.32); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function classroom() { S.background.set('#efe6d6'); hemi.intensity = 1.35; KIDS.forEach((k, i) => { const d = DESKS[i]; k.visible = true; k.position.set(d.position.x, 0, d.position.z + 0.35); k.rotation.y = Math.PI; poseSit(k); k.position.y = -0.39 * k.scale.y + 0.02; k.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0)); }); }
function mamaFront(s = 1) { MAMA.visible = true; MAMA.position.set(BX - 0.2, 0.18, -2.6); MAMA.rotation.y = 0; return holdBook(MAMA, s); }
function classCam(u = 0) { look(BX + lerp(0.4, 0.2, u), 2.3, lerp(2.6, 2.2, u), BX, 1.1, -1.8, 50); }
function sKatamaru(t, d) { // 教壇に立たされたママが、出席簿を持ったまま固まる
  reset(); lift(120); classroom(); mamaFront(0.85); sweatM.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.45) say(katamaru, t, d * 0.45, BX + 0.25, 2.55, -2.6, 0.34);
  const u = ease(clamp(t / d)); look(BX + lerp(0.7, 0.5, u), 2.0, lerp(1.2, 0.9, u), BX - 0.1, 1.5, -2.6, 50);
  return S;
}
function sFuman(t, d) { // 先生たちの不満から。夜10時の電話で、うちの子だけ劇の主役に
  reset(); lift(120); homeNight(); MAMA.userData.arms[1].rotation.set(-2.4, 0, -0.5); const v = handPos(MAMA, 1, [0, -0.6, 0]); PH.visible = true; PH.position.copy(v);
  say(CLOCKA, t, 0.1, -1.0, 1.95, -2.4, 0.45);
  if (t > d * 0.5) say(uchinoko, t, d * 0.5, 0.1, 2.35, -0.8, 1.0);
  look(0.5, 1.75, 2.6, 0.1, 1.45, -0.9, 50);
  return S;
}
function sJikan1(t, d) { // 1時間目。教室の全員が、同時に 先生！ と手を挙げる
  reset(); lift(150); classroom(); mamaFront(1.0); const k = ease(clamp((t - d * 0.3) / 0.3)); KIDS.forEach((p, i) => { p.userData.arms[1].rotation.set(-0.2 * k, 0, 2.9 * k); p.userData.arms[0].rotation.set(-1.1 * (1 - k), 0, 0); });
  if (k > 0.5) SENSEI_L.forEach((l, i) => say(l, t, d * 0.4 + i * 0.12, BX - 1.4 + i * 1.4, 1.6, -0.6 + (i % 2) * 0.6, 0.45));
  setHud('ママが 1日担任', '1時間目', 1);
  look(BX + 1.6, 3.2, 3.4, BX - 0.2, 0.9, -1.5, 50);
  return S;
}
function sKyushoku(t, d) { // 給食。牛乳をこぼした子と、泣き出した子と、走り出した子
  reset(); lift(150); classroom(); mamaFront(0.8); const d0 = DESKS[1];
  MILK.visible = true; MILK.position.set(d0.position.x + 0.1, 0.6, d0.position.z); MILK.rotation.z = Math.PI / 2; PUDDLE.visible = true; PUDDLE.position.set(d0.position.x + 0.15, 0.575, d0.position.z); PUDDLE.renderOrder = 3; say(kyushoku[0], t, 0.15, d0.position.x, 1.35, d0.position.z, 0.45);
  if (t > d * 0.3) { tearK.userData.set(1, t); KIDS[5].userData.arms.forEach(a => a.rotation.set(-2.4, 0, 0)); say(kyushoku[1], t, d * 0.3, DESKS[5].position.x, 1.35, DESKS[5].position.z, 0.45); }
  if (t > d * 0.6) { const k = KIDS[10]; poseClear(k); k.position.set(DESKS[10].position.x + 0.6 + (t - d * 0.6) * 1.2, 0, DESKS[10].position.z + 0.5); k.rotation.y = Math.PI / 2; poseWalk(k, t * 10, 1.2); say(kyushoku[2], t, d * 0.6, k.position.x, 1.35, k.position.z, 0.45); }
  setHud('ママが 1日担任', '給食', 1);
  look(BX + 1.6, 3.2, 3.4, BX - 0.2, 0.8, -1.2, 50);
  return S;
}
function sHoukago(t, d) { // 放課後。ママが、クラス全員の連絡帳に、赤ペンで返事を書く
  reset(); lift(150); S.background.set('#e8c8a0'); hemi.intensity = 1.1; MAMA.visible = true; MAMA.position.set(BX + 0.9, 0.2, -2.95); MAMA.rotation.y = 0; poseSit(MAMA); MAMA.position.y += 0.2; MAMA.userData.arms.forEach(a => a.rotation.set(-1.2, 0, 0)); MAMA.userData.head.rotation.x = 0.35; sweatM.userData.set(0.7, t);
  NOTES.visible = true; NOTES.position.set(BX + 1.3, 1.03, -2.35);
  if (t > d * 0.4) say(renraku, t, d * 0.4, BX + 0.9, 2.3, -2.5, 0.9);
  setHud('ママが 1日担任', '放課後', 1);
  look(BX + 0.5, 1.9, -0.6, BX + 0.9, 1.3, -2.6, 50);
  return S;
}
function shokuin() { S.background.set('#22242e'); hemi.intensity = 1.1; }
function sDemo(t, d) { // でも、困ったのは、ママだけじゃなかった
  reset(); lift(150); shokuin(); KOCHO.visible = true; KOCHO.position.set(CX + 1.4, 0, -1.4); KOCHO.rotation.y = -0.3; KOCHO.userData.head.rotation.x = 0.2;
  const u = ease(clamp(t / d)); look(CX + lerp(0.2, 0.6, u), 1.75, lerp(1.6, 1.0, u), CX + 1.4, 1.3, -1.4, 50);
  return S;
}
function sKocho(t, d) { // 先生の残業を見て見ぬふりしていた校長も、ママの横で、プリントを刷る
  reset(); lift(150); shokuin(); KOCHO.visible = true; KOCHO.position.set(CX + 1.55, 0, -1.25); KOCHO.rotation.y = 0.7; KOCHO.userData.arms[1].rotation.set(-1.1, 0, 0);
  MAMA.visible = true; MAMA.position.set(CX + 0.6, 0, -1.0); MAMA.rotation.y = 0.5; MAMA.userData.arms.forEach(a => a.rotation.set(-1.0, 0, 0));
  if (t > d * 0.4) { PRINTS.forEach((p, i) => { const u = clamp((t - d * 0.4 - i * 0.25) / 0.4); p.visible = u > 0; p.position.set(CX + 2.75, 0.73 + i * 0.006, -1.8 + (1 - u) * 0.0); }); }
  if (t > d * 0.5) say(suru, t, d * 0.5, CX + 1.7, 2.25, -1.4, 0.95);
  look(CX + 0.3, 1.8, 1.4, CX + 1.6, 1.2, -1.5, 50);
  return S;
}
function sDenwa(t, d) { // 夜10時。職員室の電話が鳴る。別の親から、うちの子だけ
  reset(); lift(150); shokuin(); TEL.visible = true; TEL.position.set(CX - 3.2, 0.8 + Math.abs(Math.sin(t * 9)) * 0.02, -1.3);
  say(CLOCKC, t, 0.1, CX - 3.0, 2.3, -2.9, 0.5);
  if (t > d * 0.5) say(rinrin, t, d * 0.5, CX - 3.0, 1.55, -1.2, 0.8);
  look(CX - 2.4, 1.6, 1.0, CX - 3.1, 1.1, -1.4, 50);
  return S;
}
function sAshita(t, d) { // ママが、受話器を持って、明日の朝にしてもらえますか と言う
  reset(); lift(150); shokuin(); MAMA.visible = true; MAMA.position.set(CX - 3.0, 0, -0.7); MAMA.rotation.y = 0.2; MAMA.userData.arms[1].rotation.set(-2.45, 0, 0.12); const v = handPos(MAMA, 1, [0, -0.55, 0]); RECV.visible = true; RECV.position.copy(v); RECV.rotation.set(0, 0, 0.2);
  TEL.visible = true; TEL.position.set(CX - 3.2, 0.8, -1.3);
  if (t > d * 0.45) say(ashita, t, d * 0.45, CX - 2.9, 2.3, -0.6, 1.2);
  look(CX - 2.2, 1.75, 2.0, CX - 3.0, 1.45, -0.9, 50);
  return S;
}
function sArigato(t, d) { // 次の日。ママは、わが子の担任に、ありがとうございます と頭を下げる
  reset(); lift(150); S.background.set('#efe6d6'); hemi.intensity = 1.35; SENSEI.visible = true; SENSEI.position.set(BX + 0.7, 0, -1.6); SENSEI.rotation.y = -0.6;
  MAMA.visible = true; MAMA.position.set(BX - 0.4, 0, -1.2); MAMA.rotation.y = 0.8; const k = ease(clamp((t - d * 0.5) / 0.4)); MAMA.rotation.x = 0.5 * k;
  if (t > d * 0.5) say(arigato, t, d * 0.5, BX + 0.1, 2.35, -1.3, 1.05);
  look(BX + 0.1, 1.8, 1.6, BX + 0.1, 1.3, -1.4, 50);
  return S;
}
function sKekka(t, d) { // 結果：1日担任をやって、ママが知ったのは、うちの子だけ をクラス全員の分聞くのが、先生の毎日だったということだった
  reset(); lift(150); classroom(); KIDS.forEach(p => p.visible = false); MAMA.visible = true; MAMA.position.set(BX + 0.9, 0.2, -2.95); MAMA.rotation.y = 0; poseSit(MAMA); MAMA.position.y += 0.2; MAMA.userData.arms.forEach(a => a.rotation.set(-1.2, 0, 0)); MAMA.userData.head.rotation.x = 0.45;
  NOTES.visible = true; NOTES.position.set(BX + 1.3, 1.03, -2.35); S.background.set('#e8c8a0');
  setTop('結果：先生の毎日は', 'うちの子だけ × 全員分', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX + lerp(0.5, 0.3, u), 2.0, lerp(-0.6, 0.2, u), BX + 0.9, 1.25, -2.6, 50);
  return S;
}
function sWarikomi(t, d) { // うちの子だけ は、わが子への愛情じゃなく、みんなの教室に、自分の子の席だけ予約しようとする、割り込みだったのかもしれない
  reset(); lift(150); classroom(); KIDS[1].visible = false; const dd = DESKS[1]; MAMA.visible = true; MAMA.position.set(dd.position.x + 0.55, 0, dd.position.z + 0.2); MAMA.rotation.y = -1.2; MAMA.userData.arms[1].rotation.set(-0.9 * clamp(t / (d * 0.4)), 0, 0);
  if (t > d * 0.35) say(YOYAKU, t, d * 0.35, dd.position.x, 0.85, dd.position.z, 0.42);
  if (t > d * 0.72) say(warikomi, t, d * 0.72, dd.position.x + 0.3, 1.95, dd.position.z, 0.65);
  look(dd.position.x + 1.6, 2.3, dd.position.z + 3.2, dd.position.x + 0.3, 1.0, dd.position.z, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); homeNight(); holdBook(MAMA, 1.1); say(CLOCKA, t, -1, -1.0, 1.95, -2.4, 0.45); hookCam(0); return S; }

const NARR = { '教壇': 'きょうだん', '立たされた': 'たたされた', '出席簿': 'しゅっせきぼ', '持った': 'もった', '固まる': 'かたまる', '先生たち': 'せんせいたち', '不満': 'ふまん', '夜10時': 'よるじゅうじ', '電話': 'でんわ', '子': 'こ', '劇': 'げき', '主役': 'しゅやく', '1時間目': 'いちじかんめ', '教室': 'きょうしつ', '全員': 'ぜんいん', '同時': 'どうじ', '先生': 'せんせい', '手': 'て', '挙げる': 'あげる', '給食': 'きゅうしょく', '牛乳': 'ぎゅうにゅう', '泣き出した': 'なきだした', '走り出した': 'はしりだした', '放課後': 'ほうかご', '連絡帳': 'れんらくちょう', '赤ペン': 'あかペン', '返事': 'へんじ', '書く': 'かく', '困った': 'こまった', '残業': 'ざんぎょう', '見て見ぬふり': 'みてみぬふり', '校長': 'こうちょう', '横': 'よこ', '刷る': 'する', '職員室': 'しょくいんしつ', '鳴る': 'なる', '別': 'べつ', '親': 'おや', '受話器': 'じゅわき', '明日': 'あした', '朝': 'あさ', '言う': 'いう', '次の日': 'つぎのひ', '担任': 'たんにん', '頭': 'あたま', '下げる': 'さげる', '結果：': '結果、', '1日': 'いちにち', '知った': 'しった', '分': 'ぶん', '聞く': 'きく', '毎日': 'まいにち', '愛情': 'あいじょう', '自分': 'じぶん', '席': 'せき', '予約': 'よやく', '割り込み': 'わりこみ', '学校': 'がっこう' };
const P = planTimes([
  ['教壇に立たされたママが、<br>出席簿を持ったまま固まる。', sKatamaru],
  ['先生たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['夜10時の電話で、<br>うちの子だけ劇の主役に。', (t, d) => sFuman(t + d, 2 * d)],
  ['1時間目。教室の全員が、<br>同時に 先生！ と手を挙げる。', sJikan1],
  ['給食。牛乳をこぼした子と、', (t, d) => sKyushoku(t, 2 * d)],
  ['泣き出した子と、<br>走り出した子。', (t, d) => sKyushoku(t + d, 2 * d)],
  ['放課後。ママが、クラス全員の<br>連絡帳に、赤ペンで返事を書く。', sHoukago],
  ['でも、困ったのは、<br>ママだけじゃなかった。', sDemo],
  ['先生の残業を<br>見て見ぬふりしていた校長も、', (t, d) => sKocho(t, 2 * d)],
  ['ママの横で、プリントを刷る。', (t, d) => sKocho(t + d, 2 * d)],
  ['夜10時。職員室の電話が鳴る。', (t, d) => sDenwa(t, 2 * d)],
  ['別の親から、うちの子だけ。', (t, d) => sDenwa(t + d, 2 * d)],
  ['ママが、受話器を持って、', (t, d) => sAshita(t, 2 * d)],
  ['明日の朝にしてもらえますか<br>と言う。', (t, d) => sAshita(t + d, 2 * d)],
  ['次の日。ママは、<br>わが子の担任に、', (t, d) => sArigato(t, 2 * d)],
  ['ありがとうございます と<br>頭を下げる。', (t, d) => sArigato(t + d, 2 * d)],
  ['結果：1日担任をやって、<br>ママが知ったのは、', (t, d) => sKekka(t, 3 * d)],
  ['うちの子だけ を<br>クラス全員の分聞くのが、', (t, d) => sKekka(t + d, 3 * d)],
  ['先生の毎日だった<br>ということだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['うちの子だけ は、<br>わが子への愛情じゃなく、', (t, d) => sWarikomi(t, 3 * d)],
  ['みんなの教室に、<br>自分の子の席だけ', (t, d) => sWarikomi(t + d, 3 * d)],
  ['予約しようとする、<br>割り込みだったのかもしれない。', (t, d) => sWarikomi(t + 2 * d, 3 * d)],
  ['学校に、<br>クレームの電話をする親いた？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0770',
    v2: true,
    tt: 'main',
    hookLine: '夜10時、学校に電話をかけたママの手の中で、スマホがパッと 出席簿 に変わる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしもモンペのママが、1日だけ担任の先生をやったら？',
    titleHtml: 'もしもモンペの<br>ママが、1日だけ<br>担任の先生を<br>やったら？',
    mood: 'tension', seed: 770, hits: [TP, P.at(10), P.at(17)], risers: [P.at(7)], impacts: [P.at(10, 0.2), P.at(17, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(3, 0.5), 'bubble'], [P.at(4, 0.3), 'bubble'], [P.at(6, 0.4), 'meter', 0.4], [P.at(10, 0.2), 'alarm'], [P.at(13, 0.3), 'bubble'], [P.at(20, 0.3), 'whoosh']],
    narr: NARR,
    ask: '学校に、クレームの電話をする親いた？',
    caption: 'もしもモンペのママが、1日だけ担任の先生をやったら？\n\n教壇に立たされたママが、出席簿を持ったまま固まる。\n先生たちの不満から。夜10時の電話で、うちの子だけ劇の主役に。\n1時間目。教室の全員が、同時に 先生！ と手を挙げる。\n給食。牛乳をこぼした子と、泣き出した子と、走り出した子。\n放課後。ママが、クラス全員の連絡帳に、赤ペンで返事を書く。\nでも、困ったのは、ママだけじゃなかった。\n先生の残業を見て見ぬふりしていた校長も、ママの横で、プリントを刷る。\n夜10時。職員室の電話が鳴る。別の親から、うちの子だけ。\nママが、受話器を持って、明日の朝にしてもらえますか と言う。\n次の日。ママは、わが子の担任に、ありがとうございます と頭を下げる。\n\n結果：1日担任をやって、ママが知ったのは、うちの子だけ をクラス全員の分聞くのが、先生の毎日だったということだった。\nうちの子だけ は、わが子への愛情じゃなく、みんなの教室に、自分の子の席だけ予約しようとする、割り込みだったのかもしれない。\n\n学校に、クレームの電話をする親いた？ コメントで教えて。\n\n※登場する人物・学校は架空です',
    hashtags: ['もしもラボ', 'もしも', 'モンペ', '先生', '大人の本音'],
    endStats: [['先生の毎日', 'うちの子だけ × 全員分', 'もしもの結果'], ['夜10時の電話', '明日の朝に', 'もしもの結果'], ['うちの子だけ の正体', '割り込み', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
