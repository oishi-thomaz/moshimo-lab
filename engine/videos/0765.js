import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeDeskIsland, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeCounter } from '../scenes/home.js';

// もしも職場から、恋人いないの？ いじりが消えたら？（図星（大人の本音）・台本 S169）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。12月になると給湯室で 今年もクリぼっち？ と後輩をいじる先輩の回。
// 後半で いじられ役で笑いを取ってきた中堅 にも返す。12月公開の季節ネタ
// 数字は使わない（5秒・12月24日は筋の中の時間）。実在の会社・ロゴは出さない。後輩は笑わない（聞かれる側。男女どちらも描く）
// 恋人がいない・いることのどちらも笑わない（叩くのは 毎年聞くふるまい）。性的な話題は出さない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#e4e7ec', ground: '#8a8f99' }); hemi.intensity = 1.3;
const SENPAI = makeSuit({ jacket: '#3a4256', tie: '#c8242c', hair: '#2a211c' }); S.add(SENPAI); const sweatS = makeSweat(); SENPAI.userData.head.add(sweatS);
const KOHAI = [makeSuit({ woman: true, jacket: '#5a6a8a', hair: '#3a2620' }), makeSuit({ jacket: '#4a5a4a', tie: '#3a6ab2', hair: '#1d1a19' })]; KOHAI.forEach(p => S.add(p));
const CHUKEN = makeSuit({ jacket: '#56504a', tie: '#8a6a3a', hair: '#4a3a30', old: true }); S.add(CHUKEN); const sweatC = makeSweat(); CHUKEN.userData.head.add(sweatC);
const MUG = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), mat('#e86a5a')); MUG.add(c); const h = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 10), mat('#e86a5a')); h.position.x = 0.07; MUG.add(h); } MUG.position.set(0, -0.66, 0.1); SENPAI.userData.arms[1].add(MUG);
const sparkA = makeSparkles(90, 0.05, 0xffffff); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; } // 最初の1回だけ（毎コマ決め直すとチラつく）
const sparkB = makeSparkles(90, 0.05, 0xffffff); S.add(sparkB.points); sparkB.init([[0.1, 2.3, -0.8]], 0.6, 0.6);

// ---------- A：給湯室（原点） ----------
room({ x: 0, w: 7, d: 5, h: 3.0, wall: '#eef0f2', floor: '#a8adb6' });
const CNT = makeCounter({ w: 3.4 }); CNT.position.set(-0.4, 0, -2.1); S.add(CNT);
const POT = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.3, 12), mat('#c8ccd4')); b.position.y = 0.15; POT.add(b); const h = box(0.04, 0.06, 0.2, mat('#3a3e48')); h.position.y = 0.33; POT.add(h); } POT.position.set(-1.4, 0.95, -2.1); S.add(POT);
const CAL = label('12月', { w: 512, h: 512, size: 120, color: '#c8242c', bg: 'rgba(251,250,245,.99)', sx: 0.55 }); S.add(CAL);
const kuribocchi = label('今年もクリぼっち？', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.15 }); S.add(kuribocchi);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.42 }); S.add(pa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const yotei = label('予定あるの？', { w: 768, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.95 }); S.add(yotei);
const maitoshi = label('毎年', { w: 384, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.45 }); S.add(maitoshi);
const samui = label('今日 寒いね', { w: 768, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(samui);
const gobyou = label('5秒で終了', { w: 640, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.75 }); S.add(gobyou);
const oshi = label('推しのライブがね…', { w: 900, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(oshi);
const saigo = label('最後まで 聞く', { w: 768, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.9 }); S.add(saigo);
const neta = label('ネタが ない', { w: 640, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.8 }); S.add(neta);
const tsuri = label('休みの日は 釣りでね', { w: 1000, size: 90, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.15 }); S.add(tsuri);
const shumatsu = label('週末 何するの？', { w: 900, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(shumatsu);
const FISH = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat('#7a9ab8')); b.scale.set(1.8, 0.8, 0.5); FISH.add(b); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 4), mat('#6a8aa8')); tl.rotation.z = Math.PI / 2; tl.position.x = -0.26; FISH.add(tl); } S.add(FISH);
const LIGHTS = [0, 1].map(i => { const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), mat('#3a3e48')); g.add(st); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), new THREE.MeshBasicMaterial({ color: i ? '#ff7ab0' : '#7ad0ff' })); l.position.y = 0.25; g.add(l); S.add(g); return g; });

// ---------- B：オフィス（x=50） ----------
const BX = 50;
room({ x: BX, w: 9, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(BX, 0, -1.2); S.add(DI);
const CLOCK = label('18:00', { w: 512, size: 130, color: '#fff', bg: 'rgba(30,34,44,.96)', sx: 0.55 }); S.add(CLOCK);
const CAL2 = label('12/24', { w: 512, h: 360, size: 130, color: '#c8242c', bg: 'rgba(251,250,245,.99)', sx: 0.6 }); S.add(CAL2);
const teiji = label('誰にも聞かれず 定時', { w: 1000, size: 92, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.15 }); S.add(teiji);
const nanishiteta = label('何してた？ なし', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.0 }); S.add(nanishiteta);

// ---------- C：家の玄関と勝手口（x=100） ----------
const CX = 100;
flat(16, 8, '#9aa08a', CX, -1);
const HOUSE = new THREE.Group(); { const w = box(5, 2.8, 0.2, mat('#e8dcc8')); w.position.y = 1.4; HOUSE.add(w); const r = box(5.4, 0.3, 1.2, mat('#7a5a4a')); r.position.set(0, 2.95, 0.3); HOUSE.add(r); } HOUSE.position.set(CX, 0, -2.4); S.add(HOUSE);
const GENKAN = box(1.0, 2.0, 0.08, mat('#8a6a4a')); GENKAN.position.set(CX - 1.0, 1.0, -2.26); S.add(GENKAN);
const KATTE = box(0.6, 1.5, 0.08, mat('#a8a49a')); KATTE.position.set(CX + 1.6, 0.75, -2.26); S.add(KATTE);
const genkanL = label('玄関', { w: 384, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.45 }); S.add(genkanL);
const katteL = label('勝手口', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(katteL);
const shiseikatsu = label('後輩の私生活', { w: 768, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.95 }); S.add(shiseikatsu);

const LABELS = [kuribocchi, pa, katamaru, yotei, maitoshi, samui, gobyou, oshi, saigo, neta, tsuri, shumatsu, CLOCK, CAL2, teiji, nanishiteta, genkanL, katteL, shiseikatsu];
const PEOPLE = [SENPAI, ...KOHAI, CHUKEN];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); sparkB.set(0); el.flash.style.opacity = 0; sweatS.userData.set(0); sweatC.userData.set(0);
  MUG.visible = true; FISH.visible = false; LIGHTS.forEach(l => l.visible = false); S.background.set('#e4e7ec');
  CAL.position.set(1.6, 2.0, -2.43); CAL.visible = false; CAL.scale.set(0.55 * CAL.userData.fit, 0.55 * CAL.userData.fit * CAL.userData.ar, 1);
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function kyuto(k = 1) {
  SENPAI.visible = true; SENPAI.position.set(-0.45, 0, -0.9); SENPAI.rotation.y = 0.55; SENPAI.userData.arms[1].rotation.set(-1.2, 0, 0.1);
  KOHAI[0].visible = true; KOHAI[0].position.set(0.65, 0, -0.75); KOHAI[0].rotation.y = -0.65;
}
function hookCam(u = 0) { look(lerp(0.15, 0.1, u), 1.55, lerp(3.5, 3.3, u), 0.1, 1.75, -0.9, 50); }
function shot0(t) { // 0秒＝サムネ：給湯室で 今年もクリぼっち？ と言いかけた先輩の口から、吹き出しがパッと消える
  reset(); lift(0); kyuto();
  if (t < TP) say(kuribocchi, t, -1, 0.05, 1.42, -0.35, 1.0);
  else { sparkA.init([[0.05, 1.42, -0.35]], 0.6, 0.6); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(pa, t, TP, 0.05, 1.42, -0.35, 0.4); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 笑いを取るつもりだった先輩が、マグカップを持ったまま固まる
  reset(); lift(120); kyuto(); sweatS.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.45) say(katamaru, t, d * 0.45, -0.45, 2.15, -0.9, 0.34);
  const u = ease(clamp(t / d)); look(lerp(0.6, 0.4, u), 1.75, lerp(2.0, 1.7, u), -0.3, 1.45, -0.9, 50);
  return S;
}
function sFuman(t, d) { // 後輩たちの不満から。12月になると、毎年 予定あるの？ と聞かれる
  reset(); lift(120); kyuto(); KOHAI[1].visible = true; KOHAI[1].position.set(1.3, 0, -1.2); KOHAI[1].rotation.y = -0.7; KOHAI[0].userData.head.rotation.x = 0.2; KOHAI[1].userData.head.rotation.x = 0.2;
  say(CAL, t, 0.1, 1.2, 2.2, -2.43, 0.5);
  if (t > d * 0.45) { say(yotei, t, d * 0.45, 0.25, 2.3, -0.8, 0.85); say(maitoshi, t, d * 0.6, -0.5, 2.3, -0.8, 0.4); }
  look(0.5, 1.75, 2.8, 0.3, 1.4, -1.0, 50);
  return S;
}
function sDay1(t, d) { // 1日目。先輩が、天気の話をして、5秒で終わる
  reset(); lift(120); kyuto();
  say(samui, t, 0.15, -0.35, 2.2, -0.8, 0.8);
  if (t > d * 0.5) say(gobyou, t, d * 0.5, 0.65, 2.25, -0.7, 0.7);
  setHud('恋人いないの？ いじりが消えた', '1日目', 1);
  look(0.15, 1.75, 2.6, 0.1, 1.45, -0.9, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。先輩が、後輩の 推しのライブ の話を、初めて最後まで聞く
  reset(); lift(120); kyuto(); SENPAI.userData.head.rotation.y = 0.15; KOHAI[0].userData.arms[1].rotation.set(-2.4, 0, 0.2); KOHAI[0].userData.arms[0].rotation.set(-2.4, 0, -0.2);
  KOHAI[0].updateMatrixWorld(); LIGHTS.forEach((l, i) => { const v = new THREE.Vector3(0, -0.7, 0); KOHAI[0].userData.arms[i].localToWorld(v); l.visible = true; l.position.copy(v); l.rotation.set(Math.sin(t * 8 + i) * 0.4, 0, 0); });
  say(oshi, t, 0.1, 0.35, 2.45, -0.7, 0.9);
  if (t > d * 0.55) say(saigo, t, d * 0.55, -0.45, 2.25, -0.8, 0.8);
  setHud('恋人いないの？ いじりが消えた', '1週間後', 1);
  look(0.2, 1.8, 2.8, 0.1, 1.5, -0.9, 50);
  return S;
}
function office() { S.background.set('#e4e7ec'); }
function s24(t, d) { // 12月24日。後輩は、誰にも聞かれずに、定時で帰る
  reset(); lift(150); office(); const k = clamp(t / d); const p = KOHAI[0]; p.visible = true; p.position.set(lerp(BX - 0.6, BX + 2.4, k), 0, 0.5); p.rotation.y = Math.PI / 2; poseWalk(p, t * 6, 0.8);
  SENPAI.visible = true; const s = DI.userData.seats[0]; SENPAI.position.set(BX + s.x, 0, -1.2 + s.z); SENPAI.rotation.y = s.ry; poseSit(SENPAI); MUG.visible = false;
  CAL2.userData.set('12/24'); say(CAL2, t, 0.1, BX - 1.0, 2.2, -2.9, 0.6); say(CLOCK, t, 0.1, BX + 1.4, 2.4, -2.9, 0.5);
  if (t > d * 0.45) say(teiji, t, d * 0.45, BX + 0.6, 1.95, 0.0, 1.0);
  setHud('恋人いないの？ いじりが消えた', '12月24日', 1);
  look(BX + 0.2, 1.8, 4.0, BX + 0.2, 1.2, -0.8, 50);
  return S;
}
function chuken() { CHUKEN.visible = true; CHUKEN.position.set(-0.2, 0, -0.95); CHUKEN.rotation.y = 0.3; }
function sDemo(t, d) { // でも、困ったのは、先輩だけじゃなかった
  reset(); lift(120); chuken(); CHUKEN.userData.head.rotation.x = 0.25; const u = ease(clamp(t / d));
  look(lerp(1.2, 0.8, u), 1.7, lerp(2.6, 2.1, u), -0.2, 1.4, -0.95, 50);
  return S;
}
function sNeta(t, d) { // いじられ役で笑いを取っていた中堅も、ネタをなくす
  reset(); lift(120); chuken(); sweatC.userData.set(clamp(t / (d * 0.4)), t); KOHAI[1].visible = true; KOHAI[1].position.set(1.0, 0, -0.9); KOHAI[1].rotation.y = -0.6;
  if (t > d * 0.5) say(neta, t, d * 0.5, -0.2, 2.2, -0.9, 0.75);
  look(0.5, 1.7, 2.5, 0.2, 1.4, -0.95, 50);
  return S;
}
function sTsuri(t, d) { // 中堅は、自分の休日の釣りの話を、初めてする
  reset(); lift(120); chuken(); CHUKEN.userData.arms[0].rotation.set(-1.3, 0, -0.5); CHUKEN.userData.arms[1].rotation.set(-1.3, 0, 0.5); KOHAI[1].visible = true; KOHAI[1].position.set(1.0, 0, -0.9); KOHAI[1].rotation.y = -0.6;
  CHUKEN.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); CHUKEN.userData.arms[1].localToWorld(v); FISH.visible = true; FISH.position.set(-0.2, v.y + 0.05, v.z + 0.1);
  say(tsuri, t, 0.15, -0.1, 2.3, -0.8, 1.05);
  look(0.5, 1.7, 2.5, 0.2, 1.45, -0.95, 50);
  return S;
}
function sKaiwa(t, d) { // 給湯室の会話が、恋人の有無から、週末の予定に変わる
  reset(); lift(120); kyuto(); KOHAI[1].visible = true; KOHAI[1].position.set(1.3, 0, -1.2); KOHAI[1].rotation.y = -0.7;
  if (t < d * 0.45) say(kuribocchi, t, 0.1, 0.1, 2.3, -0.8, 1.0); else { sparkB.set(clamp((t - d * 0.45) / 0.6)); say(shumatsu, t, d * 0.5, 0.1, 2.3, -0.8, 0.95); }
  look(0.5, 1.75, 2.8, 0.3, 1.45, -1.0, 50);
  return S;
}
function sYokujitsu(t, d) { // クリスマスの翌日。誰も 何してた？ と聞かない
  reset(); lift(150); office(); CAL2.userData.set('12/26');
  [[0, SENPAI], [1, KOHAI[0]], [2, KOHAI[1]], [3, CHUKEN]].forEach(([i, p]) => { const s = DI.userData.seats[i]; p.visible = true; p.position.set(BX + s.x, 0, -1.2 + s.z); p.rotation.y = s.ry; poseSit(p); p.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0)); }); MUG.visible = false;
  say(CAL2, t, 0.1, BX - 1.6, 2.2, -2.9, 0.6);
  if (t > d * 0.4) say(nanishiteta, t, d * 0.4, BX + 0.3, 2.1, -1.2, 0.95);
  look(BX + 2.2, 2.2, 1.8, BX, 1.0, -1.2, 50);
  return S;
}
function sKekka(t, d) { // 結果：恋人いないの？ いじりが消えて、職場から消えたのは笑いじゃなく、聞かれたくないことを、毎年言わされる時間だった
  reset(); lift(120); kyuto(); KOHAI[1].visible = true; KOHAI[1].position.set(1.3, 0, -1.2); KOHAI[1].rotation.y = -0.7; KOHAI[0].userData.arms[1].rotation.set(-0.6, 0, 0.3);
  setTop('結果：消えたのは', '毎年言わされる時間', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.3, 0.6, u), 1.8, lerp(2.6, 3.2, u), 0.2, 1.35, -1.0, 50);
  return S;
}
function sKatteguchi(t, d) { // 恋人いないの？ は、雑談じゃなく、後輩の私生活に、玄関を通らずに入るための、勝手口だったのかもしれない
  reset(); lift(150); S.background.set('#c8dce8'); SENPAI.visible = true; MUG.visible = false;
  const k = ease(clamp((t - d * 0.3) / (d * 0.35))); SENPAI.position.set(lerp(CX - 0.8, CX + 1.6, k), 0, lerp(-0.6, -1.7, k)); SENPAI.rotation.y = Math.atan2(2.4, -1.1); if (k > 0 && k < 1) poseWalk(SENPAI, t * 6, 0.7);
  say(genkanL, t, 0.1, CX - 1.0, 2.25, -2.1, 0.45);
  if (t > d * 0.25) say(shiseikatsu, t, d * 0.25, CX, 3.0, -2.1, 0.95);
  if (t > d * 0.68) say(katteL, t, d * 0.68, CX + 1.6, 1.85, -2.0, 0.55);
  look(CX + 0.4, 1.9, 5.2, CX + 0.4, 1.55, -1.6, 50);
  return S;
}
function sAsk(t) { reset(); lift(200); kyuto(); say(kuribocchi, t, -1, -0.15, 2.3, -0.6, 1.0); hookCam(0); return S; }

const NARR = { '笑い': 'わらい', '取る': 'とる', '先輩': 'せんぱい', '持った': 'もった', '固まる': 'かたまる', '後輩たち': 'こうはいたち', '不満': 'ふまん', '12月': 'じゅうにがつ', '毎年': 'まいとし', '予定': 'よてい', '聞かれる': 'きかれる', '1日目': 'いちにちめ', '天気': 'てんき', '話': 'はなし', '5秒': 'ごびょう', '終わる': 'おわる', '1週間後': 'いっしゅうかんご', '後輩': 'こうはい', '推し': 'おし', '初めて': 'はじめて', '最後': 'さいご', '聞く': 'きく', '12月24日': 'じゅうにがつにじゅうよっか', '誰': 'だれ', '定時': 'ていじ', '帰る': 'かえる', '困った': 'こまった', '役': 'やく', '中堅': 'ちゅうけん', '自分': 'じぶん', '休日': 'きゅうじつ', '釣り': 'つり', '給湯室': 'きゅうとうしつ', '会話': 'かいわ', '恋人': 'こいびと', '有無': 'うむ', '週末': 'しゅうまつ', '変わる': 'かわる', '翌日': 'よくじつ', '何してた': 'なにしてた', '結果：': '結果、', '消えて': 'きえて', '職場': 'しょくば', '消えた': 'きえた', '言わされる': 'いわされる', '時間': 'じかん', '雑談': 'ざつだん', '私生活': 'しせいかつ', '玄関': 'げんかん', '通らず': 'とおらず', '入る': 'はいる', '勝手口': 'かってぐち' };
const P = planTimes([
  ['笑いを取るつもりだった先輩が、<br>マグカップを持ったまま固まる。', sKatamaru],
  ['後輩たちの不満から。<br>12月になると、', (t, d) => sFuman(t, 2 * d)],
  ['毎年 予定あるの？ と聞かれる。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。先輩が、天気の話をして、<br>5秒で終わる。', sDay1],
  ['1週間後。先輩が、後輩の<br>推しのライブ の話を、', (t, d) => sWeek1(t, 2 * d)],
  ['初めて最後まで聞く。', (t, d) => sWeek1(t + d, 2 * d)],
  ['12月24日。後輩は、<br>誰にも聞かれずに、定時で帰る。', s24],
  ['でも、困ったのは、<br>先輩だけじゃなかった。', sDemo],
  ['いじられ役で笑いを取っていた<br>中堅も、ネタをなくす。', sNeta],
  ['中堅は、自分の休日の<br>釣りの話を、初めてする。', sTsuri],
  ['給湯室の会話が、<br>恋人の有無から、', (t, d) => sKaiwa(t, 2 * d)],
  ['週末の予定に変わる。', (t, d) => sKaiwa(t + d, 2 * d)],
  ['クリスマスの翌日。<br>誰も 何してた？ と聞かない。', sYokujitsu],
  ['結果：恋人いないの？<br>いじりが消えて、', (t, d) => sKekka(t, 3 * d)],
  ['職場から消えたのは<br>笑いじゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['聞かれたくないことを、<br>毎年言わされる時間だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['恋人いないの？ は、<br>雑談じゃなく、', (t, d) => sKatteguchi(t, 3 * d)],
  ['後輩の私生活に、<br>玄関を通らずに入るための、', (t, d) => sKatteguchi(t + d, 3 * d)],
  ['勝手口だったのかもしれない。', (t, d) => sKatteguchi(t + 2 * d, 3 * d)],
  ['職場で、<br>恋人いるの？ って聞かれた？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0765',
    v2: true,
    tt: 'main',
    hookLine: '給湯室で 今年もクリぼっち？ と言いかけた先輩の口から、吹き出しがパッと消える。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも職場から、恋人いないの？ いじりが消えたら？',
    titleHtml: 'もしも職場から、<br>恋人いないの？<br>いじりが消えたら？',
    mood: 'tension', seed: 765, hits: [TP, P.at(13), P.at(18)], risers: [P.at(7)], impacts: [P.at(6, 0.3), P.at(15, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(3, 0.6), 'bubble'], [P.at(5, 0.3), 'bubble'], [P.at(6, 0.3), 'alarm'], [P.at(8, 0.5), 'meter', 0.4], [P.at(10, 0.5), 'poof'], [P.at(16, 0.3), 'whoosh']],
    narr: NARR,
    ask: '職場で、恋人いるの？ って聞かれた？',
    caption: 'もしも職場から、恋人いないの？ いじりが消えたら？\n\n笑いを取るつもりだった先輩が、マグカップを持ったまま固まる。\n後輩たちの不満から。12月になると、毎年 予定あるの？ と聞かれる。\n1日目。先輩が、天気の話をして、5秒で終わる。\n1週間後。先輩が、後輩の 推しのライブ の話を、初めて最後まで聞く。\n12月24日。後輩は、誰にも聞かれずに、定時で帰る。\nでも、困ったのは、先輩だけじゃなかった。\nいじられ役で笑いを取っていた中堅も、ネタをなくす。\n中堅は、自分の休日の釣りの話を、初めてする。\n給湯室の会話が、恋人の有無から、週末の予定に変わる。\nクリスマスの翌日。誰も 何してた？ と聞かない。\n\n結果：恋人いないの？ いじりが消えて、職場から消えたのは笑いじゃなく、聞かれたくないことを、毎年言わされる時間だった。\n恋人いないの？ は、雑談じゃなく、後輩の私生活に、玄関を通らずに入るための、勝手口だったのかもしれない。\n\n職場で、恋人いるの？ って聞かれた？ コメントで教えて。\n\n※登場する人物・会社は架空です',
    hashtags: ['もしもラボ', 'もしも', 'クリぼっち', '職場', '大人の本音'],
    endStats: [['消えたのは', '毎年言わされる時間', 'もしもの結果'], ['給湯室の会話', '恋人の有無 → 週末の予定', 'もしもの結果'], ['恋人いないの？ の正体', '勝手口', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
