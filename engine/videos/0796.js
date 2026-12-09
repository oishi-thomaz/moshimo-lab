import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop, makePhone } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしも 女は運転が下手 と言う夫の車に、バックのやり直し回数が出たら？（台本 S206・図星（男と女のもしも））
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。女は運転が下手だからな と言ってバックを始めた夫のハンドルの上に、やり直し 1 の数字がポンと出る
//  → 助手席の妻がスマホを持ったまま数字を見て、夫が固まる。後半で 右、右、もっと右 とだけ言う妻 にも返す
// 数字は使わない（やり直しの回数・30センチは筋の中の数。男女の事故件数などの統計は出さない。男と女のどちらが上手 とも言わない）。
// 実在の車・カーナビのロゴなし。ぶつける・事故の絵なし。夫を見下さない（最後は黙って練習する）。妻も笑われる側にしない

const GOLD = '#ffd27a', RED = '#ff4a3a';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#a8c8e8', ground: '#7a7e86' }); hemi.intensity = 1.3;
const OTTO = makeMan({ shirt: '#4a5a7a', pants: '#2b3346', hair: '#2a2220' }); S.add(OTTO); const sweatO = makeSweat(); OTTO.userData.head.add(sweatO);
const TSUMA = makeWoman({ shirt: '#e8a8b8', pants: '#3a3f4a', hair: '#3a2620' }); S.add(TSUMA); const sweatT = makeSweat(); TSUMA.userData.head.add(sweatT);
const PH = makePhone({ w: 0.09, h: 0.17, cw: 200, ch: 380 }); TSUMA.userData.arms[1].add(PH.g); PH.g.position.set(0, -0.68, 0.1); PH.g.rotation.x = -1.2;
PH.draw('p', (g, w, h) => { g.fillStyle = '#20242c'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a9ae8'; g.fillRect(20, 40, w - 40, 120); });

// ---------- 車（屋根なしで中が見える。前は +z） ----------
const CAR = new THREE.Group(); S.add(CAR);
{ const bodyM = mat('#d8dce4'), darkM = mat('#30343e');
  const lower = box(1.8, 0.6, 3.8, bodyM); lower.position.y = 0.55; CAR.add(lower);
  const hood = box(1.78, 0.12, 1.1, bodyM); hood.position.set(0, 0.9, 1.3); CAR.add(hood);
  const trunk = box(1.78, 0.12, 0.7, bodyM); trunk.position.set(0, 0.9, -1.55); CAR.add(trunk);
  for (const s of [-1, 1]) { const door = box(0.1, 0.32, 2.0, bodyM); door.position.set(s * 0.85, 1.0, -0.15); CAR.add(door); }
  const dash = box(1.6, 0.22, 0.3, darkM); dash.position.set(0, 1.05, 0.72); CAR.add(dash);
  for (const x of [-0.42, 0.42]) { const seat = box(0.6, 0.14, 0.55, mat('#5a4a40')); seat.position.set(x, 0.86, -0.15); CAR.add(seat); const back = box(0.6, 0.65, 0.12, mat('#5a4a40')); back.position.set(x, 1.22, -0.48); CAR.add(back); }
  for (const [x, z] of [[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 16), mat('#1e1e22')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.33, z); CAR.add(w); }
  for (const s of [-1, 1]) { const l = box(0.34, 0.12, 0.05, new THREE.MeshBasicMaterial({ color: '#fff8d8' })); l.position.set(s * 0.6, 0.72, 1.91); CAR.add(l); const r = box(0.3, 0.1, 0.05, new THREE.MeshBasicMaterial({ color: '#ff5040' })); r.position.set(s * 0.6, 0.72, -1.91); CAR.add(r); }
}
const WHEEL = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 20), mat('#22252c')); WHEEL.position.set(0.42, 1.25, 0.52); WHEEL.rotation.x = -0.5; CAR.add(WHEEL);
const MIRRORS = [-1, 1].map(s => { const g = new THREE.Group(); const m = box(0.22, 0.14, 0.06, mat('#d8dce4')); m.position.x = s * 0.11; g.add(m); g.position.set(s * 0.92, 1.15, 0.55); CAR.add(g); return g; });
// ハンドルの上の数字（車の子）
const COUNT = label('やり直し 1', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.7 }); COUNT.position.set(0.42, 2.12, 0.5); CAR.add(COUNT);
const COUNT2 = label('言い直し 4', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,80,140,.97)', sx: 0.7 }); COUNT2.position.set(-0.42, 1.85, 0.5); CAR.add(COUNT2);
function seat(p, x) { p.visible = true; p.position.set(x, 0.42, -0.2); p.rotation.set(0, 0, 0); poseSit(p); p.position.y += 0.5; }

// ---------- A：スーパーの駐車場（原点） ----------
flat(40, 30, '#6a6e76', 0, -4);
for (let i = 0; i < 7; i++) { flat(0.1, 5.0, '#f4f4f0', -6 + i * 2.5, -6.5, -0.7, 0.02); }
const MART = box(14, 4, 4, mat('#e8e0d0')); MART.position.set(0, 2, -12); S.add(MART);
const MSIGN = label('もしもスーパー', { w: 900, size: 110, color: '#fff', bg: 'rgba(214,90,40,.97)', sx: 3.2 }); MSIGN.material.depthTest = true; MSIGN.position.set(0, 3.2, -9.9); S.add(MSIGN);
const PARKED = [-5, 0, 2.5].map((x, i) => { const c = box(1.8, 1.2, 3.8, mat(['#5a7ab0', '#b05a5a', '#e8e8e8'][i])); c.position.set(x, 0.6, -6.5); S.add(c); return c; });

// ---------- B：実家の車庫（x=80） ----------
const BX = 80;
flat(30, 20, '#9a9690', BX, -3);
const HOUSE = new THREE.Group(); { const b = box(6, 3.2, 4, mat('#e8d8c0')); b.position.set(-1.5, 1.6, -7); HOUSE.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.6, 4), mat('#6a4a3a')); r.rotation.y = Math.PI / 4; r.position.set(-1.5, 4.0, -7); HOUSE.add(r); } HOUSE.position.x = BX; S.add(HOUSE);
const GARAGE = new THREE.Group(); { const back = box(2.6, 2.4, 0.15, mat('#c8c0b0')); back.position.set(0, 1.2, -4.0); GARAGE.add(back); for (const s of [-1, 1]) { const w = box(0.15, 2.4, 4.2, mat('#c8c0b0')); w.position.set(s * 1.3, 1.2, -2.0); GARAGE.add(w); } const roof = box(2.9, 0.15, 4.4, mat('#8a8078')); roof.position.set(0, 2.45, -2.0); GARAGE.add(roof); } GARAGE.position.x = BX + 2.6; S.add(GARAGE);
const mirror = label('ミラー たたみ忘れ', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(mirror);

// ---------- C：夜の駐車場（x=160） ----------
const CX = 160;
flat(40, 30, '#3a3e46', CX, -4);
for (let i = 0; i < 7; i++) { flat(0.1, 5.0, '#d8d8d0', CX - 6 + i * 2.5, -6.5, -0.7, 0.02); }
const POLE = new THREE.Group(); { const p = box(0.15, 5, 0.15, mat('#5a5e66')); p.position.y = 2.5; POLE.add(p); const l = box(0.8, 0.15, 0.4, new THREE.MeshBasicMaterial({ color: '#fff4d0' })); l.position.set(0.3, 5, 0); POLE.add(l); } POLE.position.set(CX - 3, 0, -3); S.add(POLE);
const nightL = new THREE.PointLight(0xfff0d0, 0, 20, 1.2); nightL.position.set(CX - 2.6, 4.8, -3); S.add(nightL);
const kawarou = label('代わろうか？', { w: 640, size: 104, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.65 }); S.add(kawarou);

const sparkA = makeSparkles(80, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }
const heta = label('女は 運転が下手だからな', { w: 1100, size: 90, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(heta);
const pon = label('ポン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.24 }); S.add(pon);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.26 }); S.add(katamaru);
const onnawa = label('女は〜', { w: 512, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.5 }); S.add(onnawa);
const migi = label('右、右、もっと右', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.8 }); S.add(migi);
const damatte = label('黙って 1回で', { w: 768, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.7 }); S.add(damatte);
const sanju = label('あと 30センチ', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.7 }); S.add(sanju);
const ikkaime = label('黙ってとめる 1回目', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.85 }); S.add(ikkaime);
const klaxon = label('クラクション', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.6 }); S.add(klaxon);
// 数字の板（男か女か は書いていない）
const BOARD = new THREE.Group(); { const b = box(2.4, 1.6, 0.08, mat('#fbfaf6')); BOARD.add(b); } S.add(BOARD);
const brows = ['やり直し 7', '言い直し 4'].map((s, i) => { const l = label(s, { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(240,240,236,.98)', sx: 0.9 }); S.add(l); return l; });
const nashi = label('男・女 の欄は ない', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(nashi);

const LABELS = [heta, pon, katamaru, onnawa, migi, damatte, sanju, ikkaime, klaxon, mirror, kawarou, nashi, ...brows];
function reset() {
  [OTTO, TSUMA].forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); COUNT.visible = false; COUNT2.visible = false; sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatT.userData.set(0);
  CAR.position.set(0, 0, 0); CAR.rotation.set(0, 0, 0); MSIGN.visible = false; MIRRORS.forEach(m => m.rotation.y = 0); BOARD.visible = false; PH.g.visible = true;
  S.background.set('#a8c8e8'); hemi.intensity = 1.3; sun.intensity = 0.85; nightL.intensity = 0;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
// 車の中の2人（車ごと動く）。夫は右（運転席 x=0.42）、妻は左（助手席 x=-0.42）
function riders(look2 = 0) { CAR.add(OTTO); CAR.add(TSUMA); seat(OTTO, 0.42); seat(TSUMA, -0.42); OTTO.userData.arms.forEach(a => a.rotation.set(-1.2, 0, 0)); OTTO.userData.head.rotation.y = 0.5 * (1 - look2); TSUMA.userData.arms[1].rotation.set(-1.1, 0, 0.1); TSUMA.userData.head.rotation.y = -0.4 * look2; }
function count(n, t, t0, col = '#ff4a3a') { COUNT.userData.set('やり直し ' + n); COUNT.material.color.set('#ffffff'); pop(COUNT, t, t0, 0.2, 0.7); }
function placeCar(x, z, ry) { CAR.position.set(x, 0, z); CAR.rotation.y = ry; }
function carCam(u = 0, cx = 0, cz = 0, ry = 0) { const d = lerp(4.6, 4.2, u); look(cx + Math.sin(ry) * d + 0.5, 2.7, cz + Math.cos(ry) * d, cx, 2.25, cz, 50); }
function shot0(t) { // 0秒＝サムネ：女は運転が下手だからな と言ってバックを始めた夫のハンドルの上に、やり直し 1 の数字がポンと出る
  reset(); lift(0); placeCar(0, -2 - t * 0.15, 0); riders(0);
  say(heta, t, -1, CAR.position.x + 0.35, 1.35, CAR.position.z + 1.6, 0.95);
  if (t > TP) { count(1, t, TP); say(pon, t, TP + 0.1, CAR.position.x + 0.95, 2.15, CAR.position.z + 0.5, 0.2); sparkA.init([[0.42, 1.75, -1.5]], 0.3, 0.4); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  carCam(ease(clamp(t / 3)) * 0.3, CAR.position.x, CAR.position.z, 0);
  return S;
}
function sKatamaru(t, d) { // 助手席の妻が、スマホを持ったまま数字を見る。夫が固まる
  reset(); lift(120); placeCar(0, -2.45, 0); riders(clamp((t - 0.2) / 0.5)); COUNT.visible = true; COUNT.userData.set('やり直し 1'); COUNT.scale.set(0.7 * COUNT.userData.fit, 0.7 * COUNT.userData.fit * COUNT.userData.ar, 1);
  TSUMA.userData.head.rotation.x = -0.25;
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, 0.42, 1.95, -2.4, 0.22); sweatO.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(-0.6, -0.4, u), 2.2, lerp(0.9, 0.6, u), 0.0, 1.45, -2.45, 50);
  return S;
}
function sFuman(t, d) { // 妻たちの不満から。運転のたびに、助手席で 女は〜 と言われる
  reset(); lift(120); placeCar(0, -2.45, 0); riders(0); OTTO.userData.head.rotation.y = -0.5; TSUMA.userData.head.rotation.x = 0.25;
  if (t > d * 0.35) say(onnawa, t, d * 0.35, 0.3, 2.15, -2.2, 0.45);
  look(-0.3, 2.2, 0.8, 0.0, 1.45, -2.45, 50);
  return S;
}
function backing(t, d, n, cx, cz) { // 切り返し：前後に動きながら角度を変える
  const k = t / d; const ph = Math.sin(k * Math.PI * n) ; const ang = lerp(0.9, 0.1, ease(clamp(k)));
  placeCar(cx + ph * 0.5 + Math.sin(ang) * 1.2, cz + Math.cos(k * Math.PI * n) * 0.4 - k * 1.5, ang);
  const c = Math.min(n, 1 + Math.floor(k * n)); COUNT.visible = true; COUNT.userData.set('やり直し ' + c); COUNT.scale.set(1.2 * COUNT.userData.fit, 1.2 * COUNT.userData.fit * COUNT.userData.ar, 1);
}
function sPlace(i, t, d) { // スーパー 3／実家の車庫 5／夜の駐車場 7
  reset(); lift(140); riders(0);
  if (i === 0) { MSIGN.visible = true; backing(t, d, 3, 0, -2.0); look(0.8, 5.2, 6.2, 0.0, 1.0, -3.2, 50); }
  else if (i === 1) { backing(t, d, 5, BX + 2.6, -0.5); MIRRORS.forEach(m => m.rotation.y = 0); if (t > d * 0.45) { say(mirror, t, d * 0.45, BX + 2.6, 3.4, -1.6, 0.85); MIRRORS[1].rotation.y = Math.sin(t * 20) * 0.05; } look(BX + 3.4, 5.2, 6.0, BX + 2.6, 1.0, -1.8, 50); }
  else { S.background.set('#141a28'); hemi.intensity = 0.75; sun.intensity = 0.2; nightL.intensity = 18; backing(t, d, 7, CX, -2.0); sweatO.userData.set(1, t); if (t > d * 0.45) { say(kawarou, t, d * 0.45, CAR.position.x - 0.6, 2.55, CAR.position.z, 0.6); TSUMA.userData.head.rotation.y = -0.6; } look(CX + 0.8, 5.2, 6.2, CX, 1.0, -3.2, 50); }
  setHud('やり直し', ['スーパーの駐車場', '実家の車庫', '夜の駐車場'][i], 1);
  return S;
}
function sDakeja(t, d) { // でも、数字が出たのは、夫だけじゃなかった
  reset(); lift(120); placeCar(0, -2.45, 0); riders(0); COUNT.visible = true; COUNT.userData.set('やり直し 7'); COUNT.scale.set(0.7 * COUNT.userData.fit, 0.7 * COUNT.userData.fit * COUNT.userData.ar, 1);
  const u = ease(clamp(t / d)); look(lerp(0.4, -0.3, u), 2.3, lerp(1.6, 1.0, u), lerp(0.3, -0.3, u), 1.5, -2.45, 50);
  return S;
}
function sMigi(t, d) { // 助手席から 右、右、もっと右 とだけ言っていた妻の前にも、言い直し 4
  reset(); lift(120); placeCar(0, -2.45, 0); riders(0); TSUMA.userData.head.rotation.y = 0.3; TSUMA.userData.arms[0].rotation.set(-1.4, 0, -0.5 + Math.sin(t * 8) * 0.2); PH.g.visible = false;
  if (t < d * 0.5) say(migi, t, 0.15, -0.5, 2.25, -2.0, 0.75);
  else { pop(COUNT2, t, d * 0.5, 0.2, 0.7); say(pon, t, d * 0.5 + 0.1, -1.2, 2.1, -2.0, 0.2); sweatT.userData.set(1, t); }
  look(-0.6, 2.2, 0.7, -0.3, 1.55, -2.45, 50);
  return S;
}
function sNext(i, t, d) { // 次の週。夫は、黙って1回でとめる練習／妻は、右 じゃなく、あと30センチ で言う
  reset(); lift(140); riders(0);
  const k = ease(clamp(t / (d * 0.8))); placeCar(0, lerp(0.5, -2.0, k), 0); COUNT.visible = true; COUNT.userData.set('やり直し 0'); COUNT.scale.set(0.7 * COUNT.userData.fit, 0.7 * COUNT.userData.fit * COUNT.userData.ar, 1);
  if (i === 0) { if (t > d * 0.35) say(damatte, t, d * 0.35, 0.4, 2.8, CAR.position.z, 1.1); }
  else { TSUMA.userData.arms[0].rotation.set(-1.4, 0, -0.4); if (t > d * 0.3) say(sanju, t, d * 0.3, -0.4, 2.8, CAR.position.z, 1.1); }
  setHud('やり直し', '次の週', 1);
  look(0.9, 4.0, 4.6, 0.0, 1.2, -2.0, 50);
  return S;
}
function sBoard(t, d) { // 数字が並んでも、男か女か は、どこにも書いていなかった
  reset(); lift(0); S.background.set('#2c3446'); hemi.intensity = 1.1;
  BOARD.visible = true; BOARD.position.set(CX, 2.0, -12); brows.forEach((l, i) => { pop(l, t, 0.2 + i * 0.3, 0.25, 0.9); l.position.set(CX, 2.6 - i * 0.5, -11.9); });
  if (t > d * 0.5) say(nashi, t, d * 0.5, CX, 1.6, -11.8, 0.95);
  look(CX, 1.9, -8.4, CX, 1.6, -12, 50);
  return S;
}
function sKekka(t, d) { // 結果：やり直しが見えて、夫が手放したのは 女は運転が下手 の一言で、車に残ったのは、黙ってとめる1回目だった
  reset(); lift(140); riders(0); placeCar(0, -2.0, 0); OTTO.userData.head.rotation.y = 0;
  if (t > d * 0.55) say(ikkaime, t, d * 0.55, 0.0, 2.9, -2.0, 1.3);
  setTop('結果：車に残ったのは', '黙ってとめる 1回目', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.9, 1.4, u), lerp(4.0, 4.6, u), lerp(4.6, 5.4, u), 0.0, 1.2, -2.0, 50);
  return S;
}
function sKlaxon(t, d) { // 女は運転が下手 は、教えじゃなく、自分の切り返しを数えられないようにする、クラクションだったのかもしれない
  reset(); lift(0); placeCar(0, -2.2, 0); riders(0);
  if (t < d * 0.55) say(heta, t, 0.1, 0, 2.75, -1.6, 0.9);
  else { say(klaxon, t, d * 0.58, 0.3, 2.75, -1.6, 0.7); OTTO.position.y += Math.sin(t * 40) * 0.01; sweatO.userData.set(1, t); el.flash.style.opacity = t > d * 0.58 && t < d * 0.58 + 0.06 ? 0.15 : 0; }
  carCam(0.5, 0, -2.2, 0);
  return S;
}
function sAsk(t) { reset(); lift(150); placeCar(0, -2.45, 0); riders(0.5); COUNT.visible = true; COUNT.userData.set('やり直し 1'); COUNT.scale.set(0.7 * COUNT.userData.fit, 0.7 * COUNT.userData.fit * COUNT.userData.ar, 1); look(0.6, 2.9, 1.9, 0.0, 1.5, -2.45, 50); return S; }

const NARR = { '助手席': 'じょしゅせき', '妻': 'つま', '持った': 'もった', '数字': 'すうじ', '見る': 'みる', '夫': 'おっと', '固まる': 'かたまる', '不満': 'ふまん', '運転': 'うんてん', '女': 'おんな', '言われる': 'いわれる', '駐車場': 'ちゅうしゃじょう', 'やり直し': 'やりなおし', '実家': 'じっか', '車庫': 'しゃこ', '忘れる': 'わすれる', '夜': 'よる', '代わろうか': 'かわろうか', '出た': 'でた', '右': 'みぎ', '言っていた': 'いっていた', '前': 'まえ', '言い直し': 'いいなおし', '次の週': 'つぎのしゅう', '黙って': 'だまって', '1回': 'いっかい', '練習': 'れんしゅう', '30センチ': 'さんじゅっセンチ', '言う': 'いう', '並んでも': 'ならんでも', '男': 'おとこ', '書いていなかった': 'かいていなかった', '結果：': '結果、', '見えて': 'みえて', '手放した': 'てばなした', '下手': 'へた', '一言': 'ひとこと', '車': 'くるま', '残った': 'のこった', '1回目': 'いっかいめ', '教え': 'おしえ', '自分': 'じぶん', '切り返し': 'きりかえし', '数えられない': 'かぞえられない', '車庫入れ': 'しゃこいれ' };
const P = planTimes([
  ['助手席の妻が、スマホを<br>持ったまま数字を見る。', (t, d) => sKatamaru(t, 2 * d)],
  ['夫が固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['妻たちの不満から。<br>運転のたびに、', (t, d) => sFuman(t, 2 * d)],
  ['助手席で 女は〜 と言われる。', (t, d) => sFuman(t + d, 2 * d)],
  ['スーパーの駐車場。<br>やり直し 3。', (t, d) => sPlace(0, t, d)],
  ['実家の車庫。やり直し 5。<br>夫がミラーをたたむのを忘れる。', (t, d) => sPlace(1, t, d)],
  ['夜の駐車場。やり直し 7。<br>妻が 代わろうか と言う。', (t, d) => sPlace(2, t, d)],
  ['でも、数字が出たのは、<br>夫だけじゃなかった。', sDakeja],
  ['助手席から 右、右、もっと右<br>とだけ言っていた', (t, d) => sMigi(t, 2 * d)],
  ['妻の前にも、言い直し 4。', (t, d) => sMigi(t + d, 2 * d)],
  ['次の週。夫は、<br>黙って1回でとめる練習。', (t, d) => sNext(0, t, d)],
  ['妻は、右 じゃなく、<br>あと30センチ で言う。', (t, d) => sNext(1, t, d)],
  ['数字が並んでも、男か女か は、<br>どこにも書いていなかった。', sBoard],
  ['結果：やり直しが見えて、<br>夫が手放したのは', (t, d) => sKekka(t, 3 * d)],
  ['女は運転が下手 の一言で、<br>車に残ったのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['黙ってとめる1回目だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['女は運転が下手 は、<br>教えじゃなく、', (t, d) => sKlaxon(t, 3 * d)],
  ['自分の切り返しを<br>数えられないようにする、', (t, d) => sKlaxon(t + d, 3 * d)],
  ['クラクション<br>だったのかもしれない。', (t, d) => sKlaxon(t + 2 * d, 3 * d)],
  ['車庫入れ、1回でいける？', sAsk],
], { shot0, endCard, start: 4.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0796',
    v2: true,
    tt: 'main',
    hookLine: '女は運転が下手だからな と言ってバックを始めた夫のハンドルの上に、やり直し 1 の数字がポンと出る。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '家族・子育て',
    title: 'もしも 女は運転が下手 と言う夫の車に、バックのやり直し回数が出たら？',
    titleHtml: 'もしも 女は運転が<br>下手 と言う夫の<br>車に、バックの<br>やり直し回数が<br>出たら？',
    mood: 'tension', seed: 796, hits: [TP, P.at(9, 0.3), P.at(13)], risers: [P.at(7)], impacts: [P.at(6, 0.4), P.at(12, 0.6)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(0, 0.4), 'meter', 0.3], [P.at(4, 0.3), 'meter', 0.3], [P.at(5, 0.3), 'meter', 0.4], [P.at(6, 0.3), 'meter', 0.6], [P.at(9, 0.3), 'alarm'], [P.at(10, 0.3), 'bubble']],
    narr: NARR,
    ask: '車庫入れ、1回でいける？',
    caption: 'もしも 女は運転が下手 と言う夫の車に、バックのやり直し回数が出たら？\n\n助手席の妻が、スマホを持ったまま数字を見る。夫が固まる。\n妻たちの不満から。運転のたびに、助手席で 女は〜 と言われる。\nスーパーの駐車場。やり直し 3。\n実家の車庫。やり直し 5。夫がミラーをたたむのを忘れる。\n夜の駐車場。やり直し 7。妻が 代わろうか と言う。\nでも、数字が出たのは、夫だけじゃなかった。\n助手席から 右、右、もっと右 とだけ言っていた妻の前にも、言い直し 4。\n次の週。夫は、黙って1回でとめる練習。妻は、右 じゃなく、あと30センチ で言う。\n数字が並んでも、男か女か は、どこにも書いていなかった。\n\n結果：やり直しが見えて、夫が手放したのは 女は運転が下手 の一言で、車に残ったのは、黙ってとめる1回目だった。\n女は運転が下手 は、教えじゃなく、自分の切り返しを数えられないようにする、クラクションだったのかもしれない。\n\n車庫入れ、1回でいける？ コメントで教えて。\n\n※回数はお話の中の数です。登場する人物・車・お店は架空です',
    hashtags: ['もしもラボ', 'もしも', '車庫入れ', '夫婦', '男と女のもしも'],
    endStats: [['夫の やり直し', '7回', '夜の駐車場（お話の中の数）'], ['妻の 言い直し', '4回', '右、右、もっと右'], ['女は運転が下手 の正体', 'クラクション', 'かもしれない']],
    sources: '※回数はお話の中の数です<br>※人物・車・店は架空です',
  },
});
