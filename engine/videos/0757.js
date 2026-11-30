import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeOji, makeWoman, makeMan, label, pop } from '../satire-kit.js';
import { makeSweat, poseSit, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしも赤ちゃんに舌打ちした人が、抱っこ係になったら？（図星／大人の本音・台本 S159）
// 2026/11/30 ゆうと承認（投稿サーバーで ok）。電車で赤ちゃんが泣くと聞こえるように舌打ちするおじさん（車内で母親に謝らせる強い側）が痛い目を見る回。
// 後半で 私の時代は と若い母親に説教するおばさん にも返す（男女どちらも）。車内は 0718 と同じ架空の車両
// 数字は使わない（1駅目〜3駅目 は筋の中の時間）。実在の鉄道会社・車両・駅名・ロゴは出さない
// 赤ちゃんは危なくない形で移る（ふわっと光って腕の中へ。落とす・乱暴に扱う絵はなし）。母親は笑わない（謝らされる側）。おじさん・おばさんの年齢や見た目をばかにしない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#d8e4ee', ground: '#8a8a84' }); hemi.intensity = 1.3;

// ---------- 車内（原点）：奥の壁に窓、手前向きの7人掛け ----------
const FLOOR = box(14, 0.1, 4.2, mat('#8a8a84')); FLOOR.position.set(0, -0.05, 0.4); S.add(FLOOR);
const WALL = box(14, 2.7, 0.1, mat('#e4e8ec')); WALL.position.set(0, 1.35, -1.25); S.add(WALL);
const WINM = new THREE.MeshBasicMaterial({ color: '#a8d8f4' });
for (let i = 0; i < 4; i++) { const w = box(1.6, 0.85, 0.02, WINM); w.position.set(-4.5 + i * 3.0, 1.75, -1.19); S.add(w); }
const CEIL = box(14, 0.1, 4.2, mat('#f2f2f0')); CEIL.position.set(0, 2.62, 0.4); S.add(CEIL);
const RAIL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 14, 8), mat('#c8ccd4')); RAIL.rotation.z = Math.PI / 2; RAIL.position.set(0, 2.25, 0.05); S.add(RAIL);
for (let i = 0; i < 14; i++) { const g = new THREE.Group(); const b = box(0.03, 0.22, 0.03, mat('#e8e8e8')); b.position.y = -0.11; g.add(b); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 14), mat('#f2f2f2')); ring.position.y = -0.28; g.add(ring); g.position.set(-3.25 + i * 0.5, 2.25, 0.05); S.add(g); }
const SW = 0.46;
const SEATX = (i) => (i - 3) * SW;
const BASE = box(7 * SW + 0.1, 0.38, 0.55, mat('#5a5e66')); BASE.position.set(0, 0.19, -0.92); S.add(BASE);
for (let i = 0; i < 7; i++) { const c = box(SW - 0.03, 0.08, 0.52, mat(i % 2 ? '#3a6aa8' : '#335f98')); c.position.set(SEATX(i), 0.42, -0.9); S.add(c); }
const BACK = box(7 * SW + 0.1, 0.5, 0.08, mat('#3a6aa8')); BACK.position.set(0, 0.75, -1.16); S.add(BACK);
for (const s of [-1, 1]) { const ar = box(0.08, 0.7, 0.55, mat('#c8ccd4')); ar.position.set(s * (3.5 * SW + 0.1), 0.6, -0.92); S.add(ar); }

// 人
const OJI = makeOji(rng(159), { shirt: '#6a6e7a', bald: true }); S.add(OJI); const sweatO = makeSweat(); OJI.userData.head.add(sweatO);
const MAMA = makeWoman({ shirt: '#e8b8a0', hair: '#3a2620', pants: '#4a4f5e' }); S.add(MAMA);
const OBA = makeWoman({ shirt: '#b87a9a', hair: '#7a6a6a', pants: '#3a3f4e', scale: 0.93 }); S.add(OBA); const sweatB = makeSweat(); OBA.userData.head.add(sweatB);
const SIT = [makeMan({ shirt: '#c8a070', hair: '#2a2220' }), makeWoman({ shirt: '#9ac0e0' }), makeMan({ shirt: '#7a9a6a' })]; SIT.forEach(p => S.add(p));
const BAG = box(0.34, 0.3, 0.16, mat('#c8a078')); S.add(BAG); // マザーズバッグ
// 赤ちゃん（おくるみ。泣くと口が開く）
function makeBaby(color) {
  const g = new THREE.Group();
  const body = box(0.24, 0.22, 0.42, mat(color)); body.position.z = -0.05; g.add(body);
  const head = box(0.2, 0.19, 0.19, mat('#f6d6bc')); head.position.set(0, 0.03, 0.22); g.add(head);
  const hood = box(0.24, 0.12, 0.2, mat(color)); hood.position.set(0, 0.11, 0.2); g.add(hood);
  const eyes = [-1, 1].map(s => { const e = box(0.03, 0.012, 0.01, mat('#2a2220')); e.position.set(s * 0.045, 0.06, 0.318); g.add(e); return e; });
  const mouth = box(0.06, 0.05, 0.01, mat('#a83a3a')); mouth.position.set(0, -0.02, 0.318); g.add(mouth);
  g.userData.cry = (k, t = 0) => { mouth.scale.y = 0.3 + 1.2 * k * (0.8 + 0.2 * Math.sin(t * 20)); eyes.forEach(e => e.scale.y = k > 0.3 ? 1 : 2.5); };
  return g;
}
const BABY = makeBaby('#f4e6a8'); BABY.scale.setScalar(0.9); S.add(BABY);
const BABY2 = makeBaby('#ffe0a0'); BABY2.scale.setScalar(0.95); S.add(BABY2);
const MAMA2 = makeWoman({ shirt: '#a8c8a0', hair: '#2a1a14', pants: '#4a4f5e' }); S.add(MAMA2);

const sparkA = makeSparkles(80, 0.05, 0xfff2c0); S.add(sparkA.points);
const chi = label('チッ', { w: 384, size: 130, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.5 }); S.add(chi);
const een = label('えーん', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.55 }); S.add(een);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const sumimasen = label('すみません…', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.8 }); S.add(sumimasen);
const massugu = label('腕が まっすぐ', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(massugu);
const motto = label('もっと泣く', { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.75 }); S.add(motto);
const suya = label('すやすや', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.65 }); S.add(suya);
const watashi = label('私の時代は…', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.85 }); S.add(watashi);
const komori = label('♪ 子守歌', { w: 640, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.75 }); S.add(komori);
const damatte = label('だまって 席をゆずる', { w: 1000, size: 92, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.1 }); S.add(damatte);
const arigatou = label('ありがとう', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(arigatou);
const sei = label('母親のせいじゃなかった', { w: 1100, size: 90, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.3 }); S.add(sei);
const yobirin = label('呼び鈴', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(yobirin);
const BELL = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.06, 18), mat('#2a2a30')); BELL.add(b); const d = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d8c070')); d.position.y = 0.03; BELL.add(d); const k = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 8), mat('#c8ccd4')); k.position.y = 0.22; BELL.add(k); } S.add(BELL);

const LABELS = [chi, een, katamaru, sumimasen, massugu, motto, suya, watashi, komori, damatte, arigatou, sei, yobirin];
const PEOPLE = [OJI, MAMA, OBA, MAMA2, ...SIT];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatB.userData.set(0);
  BABY.visible = false; BABY2.visible = false; BAG.visible = false; BELL.visible = false; BABY.rotation.set(0, 0, 0); BABY2.rotation.set(0, 0, 0); WINM.color.set('#a8d8f4');
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function sitP(p, i, dx = 0) { p.visible = true; p.position.set(SEATX(i) + dx, 0.05, -0.85); p.rotation.y = 0; poseSit(p); p.position.y += 0.08; }
// 赤ちゃんを抱く腕（hold 0..1：0 はまっすぐ前に突き出す、1 は胸に抱く）。赤ちゃんの位置を返す
function holdBaby(p, b, hold = 1, cry = 0, t = 0, sway = 0) {
  const u = p.userData; const ext = 1 - hold;
  u.arms[0].rotation.set(-1.0 - 0.5 * ext, 0, -0.55 * hold); u.arms[1].rotation.set(-1.0 - 0.5 * ext, 0, 0.55 * hold);
  p.rotation.z = Math.sin(t * 3) * 0.06 * sway;
  p.updateMatrixWorld(); const v = new THREE.Vector3(0, 1.05 + 0.18 * ext, 0.3 + 0.35 * ext); p.localToWorld(v);
  b.visible = true; b.position.copy(v); b.rotation.set(-0.5 * hold, p.rotation.y + Math.PI / 2 * hold, 0); b.userData.cry(cry, t);
  return v;
}
// 座るお母さんのひざの上の赤ちゃん
function babyOnLap(m, b, cry, t) { m.updateMatrixWorld(); const v = new THREE.Vector3(0, 1.08, 0.38); m.localToWorld(v); m.userData.arms.forEach((a, i) => a.rotation.set(-0.9, 0, i ? 0.4 : -0.4)); b.visible = true; b.position.copy(v); b.rotation.set(-0.6, Math.PI / 2, 0); b.userData.cry(cry, t); return v; }
const OJX = 1.1, OJZ = -0.15; // おじさんが立つ場所（母親の前）
function scene(t, { oji = 'stand' } = {}) {
  sitP(MAMA, 3); sitP(SIT[0], 1); sitP(SIT[1], 5); sitP(SIT[2], 6); BAG.visible = true; BAG.position.set(SEATX(2), 0.6, -0.9);
  if (oji === 'stand') { OJI.visible = true; OJI.position.set(OJX, 0, OJZ); OJI.rotation.y = -0.75; OJI.userData.arms[1].rotation.set(-3.0, 0, 0.05); OJI.rotation.z = Math.sin(t * 1.4) * 0.015; }
}
function thumbCam(u = 0) { look(lerp(0.65, 0.55, u), lerp(2.0, 1.95, u), lerp(3.9, 3.6, u), 0.55, 1.75, -0.6, 52); }
function trainCam(u = 0) { look(lerp(0.65, 0.55, u), lerp(1.6, 1.55, u), lerp(3.8, 3.5, u), 0.55, 1.12, -0.6, 52); }
const TP = 0.35;
function shot0(t) { // 0秒＝サムネ：電車で赤ちゃんが泣いた瞬間、チッと舌打ちしたおじさんの腕の中に、赤ちゃんがパッと移る
  reset(); lift(0); scene(t);
  if (t < TP) { const v = babyOnLap(MAMA, BABY, 1, t); say(chi, t, -1, OJX + 0.25, 2.05, OJZ, 0.42); say(een, t, -1, SEATX(3) - 0.2, 1.35, -0.6, 0.42); }
  else { OJI.userData.arms[1].rotation.set(0, 0, 0); const v = holdBaby(OJI, BABY, 1, 1, t); sparkA.init([[v.x, v.y, v.z]], 0.4, 0.4); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(een, t, TP, OJX + 0.75, 1.55, OJZ + 0.2, 0.45); MAMA.userData.arms.forEach(a => a.rotation.set(-0.9, 0, 0)); }
  thumbCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // 泣く赤ちゃんを抱いたまま、おじさんがつり革の下で固まる
  reset(); lift(150); scene(t); OJI.userData.arms[1].rotation.set(0, 0, 0); holdBaby(OJI, BABY, 1, 1, t); sweatO.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.45) say(katamaru, t, d * 0.45, OJX - 0.35, 2.3, OJZ, 0.36);
  const u = ease(clamp(t / d)); look(OJX + lerp(-0.1, -0.2, u), 1.6, lerp(3.0, 2.7, u), OJX - 0.2, 1.25, OJZ, 50);
  return S;
}
function sFuman(t, d) { // 若い親たちの不満から。電車で泣いたら、謝ることしかできない
  reset(); lift(150); scene(t); babyOnLap(MAMA, BABY, 1, t); MAMA.rotation.x = 0.25 * Math.max(0, Math.sin(t * 3)); MAMA.userData.head.rotation.x = 0.35;
  say(sumimasen, t, 0.3, SEATX(3) - 0.3, 1.75, -0.6, 0.65); say(chi, t, d * 0.3, OJX + 0.25, 2.05, OJZ, 0.38);
  trainCam(0.5);
  return S;
}
function sEki(i, t, d) { // 1駅目 腕がまっすぐ／2駅目 もっと泣く／3駅目 やっと眠る
  reset(); lift(150); scene(t); OJI.userData.arms[1].rotation.set(0, 0, 0);
  if (i === 0) { holdBaby(OJI, BABY, 0, 1, t); OJI.userData.head.rotation.x = 0.2; if (t > d * 0.35) say(massugu, t, d * 0.35, OJX - 0.1, 2.25, OJZ, 0.7); }
  if (i === 1) { holdBaby(OJI, BABY, 0.7, 1, t, 2.2); OJI.position.x += Math.sin(t * 3) * 0.05; sweatO.userData.set(0.7, t); if (t > d * 0.35) say(motto, t, d * 0.35, OJX - 0.1, 2.25, OJZ, 0.65); say(een, t, 0.2, OJX + 0.7, 1.7, OJZ + 0.2, 0.55 + 0.1 * Math.sin(t * 10)); }
  if (i === 2) { holdBaby(OJI, BABY, 1, 0, t, 0.5); sweatO.userData.set(1, t); if (t > d * 0.35) say(suya, t, d * 0.35, OJX + 0.6, 1.65, OJZ + 0.2, 0.55); }
  setHud('抱っこ係', ['1駅目', '2駅目', '3駅目'][i], 1);
  const u = ease(clamp(t / d)); look(OJX + lerp(-0.1, -0.2, u), 1.6, lerp(3.1, 2.8, u), OJX - 0.2, 1.25, OJZ, 50);
  return S;
}
function obaScene(t, baby = false) { sitP(OBA, 0); sitP(MAMA2, 1); if (!baby) babyOnLap(MAMA2, BABY2, 0.8, t); }
function sDemo(t, d) { // でも、抱っこ係になったのは、おじさんだけじゃなかった
  reset(); lift(150); scene(t); OJI.userData.arms[1].rotation.set(0, 0, 0); holdBaby(OJI, BABY, 1, 0, t); SIT[0].visible = false; obaScene(t);
  const u = ease(clamp(t / d)); look(lerp(0.4, -0.7, u), 1.6, lerp(2.9, 2.4, u), lerp(0.3, SEATX(0) + 0.2, u), 1.1, -0.7, 52);
  return S;
}
function sOba(t, d) { // 母親に 私の時代は と説教していたおばさんの腕にも、赤ちゃんがパッと移る
  reset(); lift(150); SIT[0].visible = false; const k = t > d * 0.5;
  sitP(OBA, 0); sitP(MAMA2, 1); OBA.userData.head.rotation.y = -0.4;
  if (!k) { babyOnLap(MAMA2, BABY2, 1, t); OBA.userData.arms[1].rotation.set(-0.9, 0, -0.3); say(watashi, t, 0.2, SEATX(0) + 0.25, 1.75, -0.6, 0.6); }
  else { const v = babyOnLap(OBA, BABY2, 1, t); MAMA2.userData.arms.forEach(a => a.rotation.set(-0.3, 0, 0)); sparkA.init([[v.x, v.y, v.z]], 0.4, 0.4); sparkA.set(clamp((t - d * 0.5) / 0.7)); sweatB.userData.set(1, t); say(een, t, d * 0.5, SEATX(0) + 0.1, 1.55, -0.5, 0.42); }
  look(SEATX(0.5) - 0.05, 1.5, 2.7, SEATX(0.5) - 0.05, 1.0, -0.85, 52);
  return S;
}
function sKomori(t, d) { // 説教の続きは、小さな子守歌に変わる
  reset(); lift(150); SIT[0].visible = false; sitP(OBA, 0); sitP(MAMA2, 1); babyOnLap(OBA, BABY2, clamp(1 - t / d * 1.5), t); OBA.rotation.z = Math.sin(t * 2.5) * 0.05; OBA.userData.head.rotation.x = 0.3;
  if (t > d * 0.25) say(komori, t, d * 0.25, SEATX(0) + 0.25, 1.75, -0.6, 0.55);
  look(SEATX(0.5) - 0.05, 1.5, 2.7, SEATX(0.5) - 0.05, 1.0, -0.85, 52);
  return S;
}
function sYuzuru(t, d) { // 次の日。おじさんは、泣き声が聞こえると、だまって席をゆずる
  reset(); lift(150); WINM.color.set('#f4d8a8'); sitP(SIT[1], 5); sitP(SIT[2], 6); const k = clamp((t - d * 0.25) / (d * 0.4));
  if (k < 0.5) { sitP(OJI, 3); OJI.position.y += k * 0.6; } else { OJI.visible = true; OJI.position.set(SEATX(3) + 0.7, 0, -0.2); OJI.rotation.y = -0.6; }
  MAMA.visible = true; if (k < 1) { MAMA.position.set(SEATX(3) + lerp(1.4, 0.0, ease(k)), 0, lerp(0.2, -0.3, k)); MAMA.rotation.y = -Math.PI / 2 * (1 - k); holdBaby(MAMA, BABY, 1, 1, t); } else { sitP(MAMA, 3); babyOnLap(MAMA, BABY, 0.6, t); }
  if (t > d * 0.5) say(damatte, t, d * 0.5, SEATX(3) + 0.3, 2.25, -0.5, 0.95);
  setHud('次の日', '同じ電車', 1);
  trainCam(0.5);
  return S;
}
function sArigatou(t, d) { // 母親は、すみません の代わりに、ありがとう と言う
  reset(); lift(150); WINM.color.set('#f4d8a8'); sitP(SIT[1], 5); sitP(SIT[2], 6); sitP(MAMA, 3); babyOnLap(MAMA, BABY, 0.2, t); MAMA.userData.head.rotation.y = 0.4;
  OJI.visible = true; OJI.position.set(SEATX(3) + 1.0, 0, -0.2); OJI.rotation.y = -0.6; OJI.userData.arms[1].rotation.set(-3.0, 0, 0.05);
  say(sumimasen, t, -1, SEATX(3) - 0.1, 1.8, -0.6, 0.55); if (t > d * 0.4) { sumimasen.visible = false; say(arigatou, t, d * 0.4, SEATX(3) - 0.1, 1.8, -0.6, 0.55); }
  look(SEATX(3) + 0.5, 1.55, 3.0, SEATX(3) + 0.45, 1.15, -0.7, 50);
  return S;
}
function sKekka(t, d) { // 結果：舌打ちが抱っこ係になって分かったのは、泣きやまないのは、母親のせいじゃなかったということだった
  reset(); lift(150); scene(t); OJI.userData.arms[1].rotation.set(0, 0, 0); holdBaby(OJI, BABY, 1, 0.5 + 0.5 * Math.max(0, Math.sin(t * 1.5)), t, 1); sweatO.userData.set(0.6, t); MAMA.userData.arms.forEach(a => a.rotation.set(-0.3, 0, 0));
  if (t > d * 0.6) say(sei, t, d * 0.6, 0.1, 2.35, -0.6, 1.1);
  setTop('結果', '母親のせいじゃない', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.7, 0.65, u), lerp(1.6, 1.8, u), lerp(3.5, 4.1, u), 0.6, 1.15, -0.6, 52);
  return S;
}
function sYobirin(t, d) { // 舌打ちは、マナーの注意じゃなく、自分では何もしないまま、母親に謝らせるための、呼び鈴だったのかもしれない
  reset(); lift(150); scene(t); babyOnLap(MAMA, BABY, 1, t); MAMA.userData.head.rotation.x = 0.35; MAMA.rotation.x = 0.2 * Math.max(0, Math.sin(t * 3));
  OJI.userData.arms[0].rotation.set(-1.1, 0, -0.2); OJI.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.7, 0.1); OJI.userData.arms[0].localToWorld(v); BELL.visible = t > d * 0.3; BELL.position.copy(v); BELL.position.y -= 0.05;
  const ring = Math.floor(t * 1.2) % 2 === 0; if (ring) say(chi, t, Math.floor(t * 1.2) / 1.2, OJX + 0.25, 2.05, OJZ, 0.36);
  if (t > d * 0.55) say(yobirin, t, d * 0.55, OJX - 0.6, 1.95, OJZ, 0.55);
  say(sumimasen, t, 0.4, SEATX(3) - 0.35, 1.75, -0.6, 0.6);
  trainCam(0.4);
  return S;
}
function sAsk(t) { reset(); lift(0); scene(t); babyOnLap(MAMA, BABY, 1, t); say(chi, t, -1, OJX + 0.25, 2.05, OJZ, 0.42); say(een, t, -1, SEATX(3) - 0.2, 1.35, -0.6, 0.42); thumbCam(0); return S; }

const NARR = { '泣く': 'なく', '赤ちゃん': 'あかちゃん', '抱いた': 'だいた', 'つり革': 'つりかわ', '下': 'した', '固まる': 'かたまる', '若い親たち': 'わかいおやたち', '不満': 'ふまん', '電車': 'でんしゃ', '泣いたら': 'ないたら', '謝る': 'あやまる', '1駅目': 'ひとえきめ', '腕': 'うで', '抱けば': 'だけば', '分からず': 'わからず', '2駅目': 'ふたえきめ', '揺れて': 'ゆれて', '泣く。': 'なく。', '3駅目': 'みえきめ', '汗だく': 'あせだく', '胸': 'むね', '眠る': 'ねむる', '抱っこ係': 'だっこがかり', '母親': 'ははおや', '私の時代': 'わたしのじだい', '説教': 'せっきょう', '移る': 'うつる', '続き': 'つづき', '小さな': 'ちいさな', '子守歌': 'こもりうた', '変わる': 'かわる', '次の日': 'つぎのひ', '泣き声': 'なきごえ', '聞こえる': 'きこえる', '席': 'せき', '代わり': 'かわり', '言う': 'いう', '結果：': '結果、', '舌打ち': 'したうち', '分かった': 'わかった', '泣きやまない': 'なきやまない', '注意': 'ちゅうい', '自分': 'じぶん', '何も': 'なにも', '謝らせる': 'あやまらせる', '呼び鈴': 'よびりん', '泣いてたら': 'ないてたら' };
const P = planTimes([
  ['泣く赤ちゃんを抱いたまま、', (t, d) => sKatamaru(t, 2 * d)],
  ['おじさんが<br>つり革の下で固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['若い親たちの不満から。<br>電車で泣いたら、', (t, d) => sFuman(t, 2 * d)],
  ['謝ることしかできない。', (t, d) => sFuman(t + d, 2 * d)],
  ['1駅目。おじさんの腕が、<br>どう抱けばいいか分からず、', (t, d) => sEki(0, t, 2 * d)],
  ['まっすぐのまま。', (t, d) => sEki(0, t + d, 2 * d)],
  ['2駅目。ゆらゆら<br>揺れてみると、もっと泣く。', (t, d) => sEki(1, t, d)],
  ['3駅目。汗だくのおじさんの<br>胸で、赤ちゃんがやっと眠る。', (t, d) => sEki(2, t, d)],
  ['でも、抱っこ係になったのは、<br>おじさんだけじゃなかった。', sDemo],
  ['母親に 私の時代は と<br>説教していたおばさんの腕にも、', (t, d) => sOba(t, 2 * d)],
  ['赤ちゃんがパッと移る。', (t, d) => sOba(t + d, 2 * d)],
  ['説教の続きは、<br>小さな子守歌に変わる。', sKomori],
  ['次の日。おじさんは、<br>泣き声が聞こえると、', (t, d) => sYuzuru(t, 2 * d)],
  ['だまって席をゆずる。', (t, d) => sYuzuru(t + d, 2 * d)],
  ['母親は、すみません の<br>代わりに、ありがとう と言う。', sArigatou],
  ['結果：舌打ちが抱っこ係に<br>なって分かったのは、', (t, d) => sKekka(t, 3 * d)],
  ['泣きやまないのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['母親のせいじゃなかった<br>ということだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['舌打ちは、<br>マナーの注意じゃなく、', (t, d) => sYobirin(t, 3 * d)],
  ['自分では何もしないまま、<br>母親に謝らせるための、', (t, d) => sYobirin(t + d, 3 * d)],
  ['呼び鈴だったのかもしれない。', (t, d) => sYobirin(t + 2 * d, 3 * d)],
  ['電車で赤ちゃんが<br>泣いてたら、どうする？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0757',
    v2: true,
    tt: 'main',
    hookLine: '電車で赤ちゃんが泣いた瞬間、チッと舌打ちしたおじさんの腕の中に、赤ちゃんがパッと移る。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも赤ちゃんに舌打ちした人が、抱っこ係になったら？',
    titleHtml: 'もしも赤ちゃんに<br>舌打ちした人が、<br>抱っこ係に<br>なったら？',
    mood: 'emotional', seed: 757, hits: [TP, P.at(15), P.at(20)], risers: [P.at(8)], impacts: [P.at(10, 0.2), P.at(17, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.3), 'bubble'], [P.at(6, 0.3), 'alarm'], [P.at(7, 0.3), 'bubble'], [P.at(10, 0.1), 'poof'], [P.at(13, 0.2), 'whoosh']],
    narr: NARR,
    ask: '電車で赤ちゃんが泣いてたら、どうする？',
    caption: 'もしも赤ちゃんに舌打ちした人が、抱っこ係になったら？\n\n泣く赤ちゃんを抱いたまま、おじさんがつり革の下で固まる。\n若い親たちの不満から。電車で泣いたら、謝ることしかできない。\n1駅目。おじさんの腕が、どう抱けばいいか分からず、まっすぐのまま。\n2駅目。ゆらゆら揺れてみると、もっと泣く。\n3駅目。汗だくのおじさんの胸で、赤ちゃんがやっと眠る。\nでも、抱っこ係になったのは、おじさんだけじゃなかった。\n母親に 私の時代は と説教していたおばさんの腕にも、赤ちゃんがパッと移る。\n説教の続きは、小さな子守歌に変わる。\n次の日。おじさんは、泣き声が聞こえると、だまって席をゆずる。\n母親は、すみません の代わりに、ありがとう と言う。\n\n結果：舌打ちが抱っこ係になって分かったのは、泣きやまないのは、母親のせいじゃなかったということだった。\n舌打ちは、マナーの注意じゃなく、自分では何もしないまま、母親に謝らせるための、呼び鈴だったのかもしれない。\n\n電車で赤ちゃんが泣いてたら、どうする？ コメントで教えて。\n\n※登場する人物・電車は架空です',
    hashtags: ['もしもラボ', 'もしも', '子育て', '電車', '舌打ち'],
    endStats: [['泣きやまないのは', '母親のせいじゃない', 'もしもの結果'], ['次の日', 'だまって席をゆずる', 'もしもの結果'], ['舌打ちの正体', '呼び鈴', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
