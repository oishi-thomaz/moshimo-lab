import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear } from '../scenes/office.js';
import { addKnees, fitReset, poseRun, makeStairs, makeEscalator, planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { makeDoc } from '../scenes/hanko.js';

// もしも駅から、エスカレーターを歩く人が消えたら？（社会の消えたら・台本 S182）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。朝の駅でエスカレーターの片側を駆け上がり、立ち止まっている人のカバンにぶつかって舌打ちするサラリーマンの回。
// 後半で 空けないとにらまれるから と毎朝片側を空けてきた人たち にも返す
// 一次資料で確認（2026/12/05）：埼玉県 埼玉県エスカレーターの安全な利用の促進に関する条例（https://www.pref.saitama.lg.jp/a0310/escalator.html）
//   施行期日 令和3年10月1日。利用者の義務：立ち止まった状態でエスカレーターを利用しなければならない
// ほかの自治体の条例・罰則・事故件数・輸送力の数字は出さない（確かめていない）。5分・2週間は筋の中の数。実在の鉄道会社・駅名・ロゴは出さない（架空の駅）。けがや転落の絵はなし

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#d8dee6', ground: '#8a8f99' }); hemi.intensity = 1.3;
const SAL = addKnees(makeSuit({ jacket: '#2e3442', tie: '#b23a3a' })); S.add(SAL); const sweatS = makeSweat(); SAL.userData.head.add(sweatS);
const BAG = box(0.38, 0.28, 0.1, mat('#2a2220')); SAL.userData.arms[0].add(BAG); BAG.position.set(0, -0.7, 0);
const LINE = [0, 1, 2].map(i => { const p = addKnees(makeSuit({ jacket: ['#3a3f4e', '#4a4a5a', '#2a3040'][i], tie: ['#3a5a8a', '#6a8a3a', '#8a6a3a'][i], old: i === 1 })); S.add(p); const b = box(0.36, 0.26, 0.12, mat('#1e1a18')); b.position.set(0, -0.55, 0.22); b.rotation.x = -0.6; p.userData.arms[1].add(b); return p; });
const RIGHT = [0, 1, 2, 3].map(i => { const p = i % 2 ? makeWoman({ shirt: ['#c8a0d8', '#8ab0d8', '#e8b07a', '#9ad0a8'][i], pants: '#2b3346' }) : makeMan({ shirt: ['#6a8aa8', '#8a6a5a', '#5a7a5a', '#7a6a8a'][i], pants: '#2b3346' }); S.add(p); return p; });
const sweatR = makeSweat(); RIGHT[1].userData.head.add(sweatR);
const KIDS = [makeMan({ shirt: '#f2c14e', pants: '#3a6aa8', scale: 0.6 }), makeWoman({ shirt: '#9ad0a8', pants: '#2b3346' })]; KIDS.forEach(p => S.add(p));
const OLD = makeMan({ shirt: '#8a8a7a', pants: '#3b3f4a', hair: '#bbbbbb', bald: true }); S.add(OLD);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：架空の もしも台駅 の上りエスカレーター（原点） ----------
flat(14, 14, '#b9bcc4', 0, -3);
const WALL = box(14, 6, 0.2, mat('#e4e7ec')); WALL.position.set(0, 3, -9); S.add(WALL);
const ESC = makeEscalator({ n: 20, rise: 0.17, run: 0.3, w: 1.3 }); ESC.position.set(0, 0, 0); S.add(ESC);
const STAIRS = makeStairs({ n: 20, rise: 0.17, run: 0.3, w: 1.6 }); STAIRS.position.set(1.75, 0, 0); S.add(STAIRS);
const UPPER = box(6, 3.4, 3, mat('#b9bcc4')); UPPER.position.set(0.5, 1.7, -7.5); S.add(UPPER);
const SIGN = label('もしも台駅', { w: 800, size: 100, color: '#fff', bg: 'rgba(40,60,110,.97)', sx: 1.2 }); S.add(SIGN); SIGN.position.set(-1.6, 4.6, -6.2);
const L = 20 * 0.3, H = 20 * 0.17;
function onEsc(p, d, x) { p.visible = true; const dd = clamp(d, 0, L); p.position.set(x, dd * H / L + 0.03, -dd); p.rotation.y = Math.PI; }
function onStair(p, d, x) { p.visible = true; const dd = clamp(d, 0, L); p.position.set(1.75 + x, dd * H / L + 0.06, -dd); p.rotation.y = Math.PI; }
const pita = label('ピタッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(pita);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const chi = label('チッ', { w: 384, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.42 }); S.add(chi);
const katagawa = label('片側を 空けないと…', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(katagawa);
const niretsu = label('2列で 立ったまま', { w: 900, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.0 }); S.add(niretsu);
const ikigire = label('階段で 息切れ', { w: 800, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.9 }); S.add(ikigire);
const tesuri = label('片側の手すりしか つかめない人', { w: 1300, size: 84, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.45 }); S.add(tesuri);
const oikoshi = label('追い越し車線', { w: 800, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.9 }); S.add(oikoshi);
const niramu = label('空けないと にらまれる', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.1 }); S.add(niramu);

// ---------- B：家の玄関（x=50） ----------
const BX = 50;
room({ x: BX, w: 7, d: 5, h: 3.0, wall: '#efe6d6', floor: '#b48a5e' });
const DOOR = box(1.0, 2.1, 0.08, mat('#8a6a48')); DOOR.position.set(BX + 1.2, 1.05, -2.42); S.add(DOOR);
const CLOCK = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 24), mat('#f4f4f2')); f.rotation.x = Math.PI / 2; CLOCK.add(f); const r = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.03, 6, 24), mat('#3a3a3a')); CLOCK.add(r); } CLOCK.position.set(BX - 0.8, 2.1, -2.42); S.add(CLOCK);
const HANDS = [0.22, 0.3].map((h, i) => { const m = box(0.03, h, 0.02, mat('#222')); m.geometry.translate(0, h / 2, 0); m.position.set(BX - 0.8, 2.1, -2.36); S.add(m); return m; });
const gofun = label('家を 5分早く', { w: 800, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.9 }); S.add(gofun);

// ---------- C：条例（x=100） ----------
const CX = 100;
flat(30, 20, '#2c3446', CX, -2);
const BACKC = box(18, 10, 0.2, mat('#242a3a')); BACKC.position.set(CX, 5, -5); S.add(BACKC);
const DOC = makeDoc({ title: 'エスカレーターの条例', rows: ['県', '乗り方', '施行'], head: '#3a7fd0', w: 2.2, h: 2.2 }); DOC.position.set(CX, 2.1, -1); S.add(DOC); DOC.userData.fill(0, '埼玉県'); DOC.userData.fill(1, '立ち止まって乗る'); DOC.userData.fill(2, '2021年10月1日');
const jourei = label('埼玉県の条例（2021年10月から）', { w: 1300, size: 82, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.75 }); S.add(jourei);
const kimari = label('片側空け ＝ 決まりじゃない', { w: 1300, size: 82, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.75 }); S.add(kimari);

const LABELS = [pita, katamaru, chi, katagawa, niretsu, ikigire, tesuri, oikoshi, niramu, gofun, jourei, kimari];
const PEOPLE = [SAL, ...LINE, ...RIGHT, ...KIDS, OLD];
function reset() {
  PEOPLE.forEach(p => { if (p.userData.knees) fitReset(p); else poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatS.userData.set(0); sweatR.userData.set(0); DOC.visible = false;
  S.background.set('#d8dee6'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
const XL = -0.32, XR = 0.32; // エスカレーターの左側（歩く側）・右側（立つ側）
function flow(t) { ESC.userData.flow(t); }
function hookCam(u = 0) { look(lerp(-3.8, -3.5, u), 3.0, lerp(3.4, 3.1, u), 0.0, 2.45, -2.3, 50); }
function shot0(t) { // 0秒＝サムネ：朝8時の駅、エスカレーターの片側を駆け上がろうとしたサラリーマンの足が、段の上でピタッと止まる
  reset(); lift(0); flow(t); const on = t > TP;
  const d = 1.4 + (on ? TP * 1.8 + (t - TP) * 0.3 : t * 1.8);
  onEsc(SAL, d, XL); if (!on) poseRun(SAL, t * 12, 1); else { SAL.userData.legs.forEach(l => l.rotation.x = 0); SAL.rotation.x = 0; SAL.userData.arms[1].rotation.set(0, 0, 0.25 * (1 - clamp((t - TP) / 0.3))); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(pita, t, TP, XL - 0.7, SAL.position.y + 0.9, -d + 0.4, 0.36); sparkA.init([[XL, SAL.position.y + 0.1, -d]], 0.3, 0.5); sparkA.set(clamp((t - TP) / 0.6)); }
  [0, 1].forEach(i => onEsc(RIGHT[i], 1.0 + i * 1.3 + (t * 0.3), XR));
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 後ろに続いていたサラリーマンたちも、カバンを抱えたまま一列で固まる
  reset(); lift(120); flow(t + 3); const base = 2.4 + t * 0.3; onEsc(SAL, base, XL);
  LINE.forEach((p, i) => { onEsc(p, base - 0.65 * (i + 1), XL); p.userData.arms[1].rotation.set(-0.9, 0, 0); });
  RIGHT.slice(0, 2).forEach((p, i) => onEsc(p, base - 0.3 - i * 1.3, XR));
  if (t > d * 0.4) say(katamaru, t, d * 0.4, XL - 0.5, base * H / L + 2.1, -base + 1.3, 0.3);
  lift(0); look(-3.6, 3.2 + base * 0.3, 2.8 - base * 0.6, 0.0, 0.9 + base * H / L * 0.8, -base + 0.6, 50);
  return S;
}
function sFuman(t, d) { // 立ち止まって乗る人たちの不満から。片側を空けないと、後ろから舌打ち
  reset(); lift(120); flow(t + 6); const base = 2.0 + t * 0.3;
  onEsc(RIGHT[1], base, XL + 0.15); RIGHT[1].userData.head.rotation.y = 0.4; sweatR.userData.set(0.8, t);
  onEsc(SAL, base - 0.65, XL); SAL.userData.arms[1].rotation.set(-0.5, 0, 0);
  if (t > d * 0.15) say(katagawa, t, d * 0.15, 0.2, base * H / L + 2.3, -base + 0.4, 0.9);
  if (t > d * 0.55) say(chi, t, d * 0.55, XL - 0.55, base * H / L + 1.5, -base + 0.65, 0.36);
  lift(0); look(-3.4, 3.2 + base * 0.3, 2.6 - base * 0.6, 0.0, 0.9 + base * H / L * 0.8, -base + 0.4, 50);
  return S;
}
function escWide(t) { lift(0); look(-4.8, 4.0, 3.6, 0.3, 1.9, -2.8, 50); }
function sDay1(t, d) { // 1日目。サラリーマンは、2列に並んで、立ったまま運ばれる
  reset(); lift(120); flow(t + 9); const sp = t * 0.3;
  [SAL, LINE[0], LINE[1]].forEach((p, i) => onEsc(p, 1.4 + i * 1.4 + sp, XL)); RIGHT.slice(0, 3).forEach((p, i) => onEsc(p, 0.9 + i * 1.5 + sp, XR));
  SAL.userData.head.rotation.x = 0.2; sweatS.userData.set(0.6, t);
  if (t > d * 0.4) say(niretsu, t, d * 0.4, 0.0, 3.6, -1.2, 1.3);
  setHud('エスカレーターを歩かない', '1日目', 1);
  escWide(t);
  return S;
}
function sWeek1(t, d) { // 1週間後。隣の階段を駆け上がって、息を切らす
  reset(); lift(120); flow(t + 12); const dd = 0.8 + t * 1.1; onStair(SAL, dd, 0); poseRun(SAL, t * 10, 1); sweatS.userData.set(1, t);
  [LINE[0], LINE[1]].forEach((p, i) => onEsc(p, 1.2 + i * 1.4 + t * 0.3, XL)); RIGHT.slice(0, 2).forEach((p, i) => onEsc(p, 0.7 + i * 1.5 + t * 0.3, XR));
  if (t > d * 0.45) say(ikigire, t, d * 0.45, 1.75, dd * H / L + 2.5, -dd, 0.85);
  setHud('エスカレーターを歩かない', '1週間後', 1);
  lift(0); look(5.6, 3.4 + dd * 0.3, 2.8 - dd * 0.5, 1.4, 0.9 + dd * H / L * 0.8, -dd, 50);
  return S;
}
function sWeek2(t, d) { // 2週間後。サラリーマンが、家を5分早く出る
  reset(); lift(150); S.background.set('#efe6d6'); const k = clamp(t / d);
  SAL.visible = true; SAL.position.set(lerp(BX - 0.6, BX + 1.0, ease(k)), 0, -1.4); SAL.rotation.y = Math.PI / 2 + 0.3; poseWalk(SAL, t * 6, 0.6);
  HANDS[0].rotation.z = -Math.PI * 2 * (7 + 25 / 60) / 12; HANDS[1].rotation.z = -Math.PI * 2 * 25 / 60;
  if (t > d * 0.35) say(gofun, t, d * 0.35, BX + 0.2, 2.55, -1.6, 0.85);
  setHud('エスカレーターを歩かない', '2週間後', 1);
  look(BX + 0.0, 1.7, 3.6, BX + 0.1, 1.3, -1.6, 50);
  return S;
}
function sTada(t, d) { // でも、これは、ただのもしもじゃない
  reset(); lift(120); flow(t + 15); RIGHT.slice(0, 3).forEach((p, i) => onEsc(p, 1.0 + i * 1.5 + t * 0.3, XR)); [LINE[0], LINE[1]].forEach((p, i) => onEsc(p, 1.6 + i * 1.5 + t * 0.3, XL));
  const u = ease(clamp(t / d)); lift(0); look(lerp(-4.8, -3.0, u), lerp(4.0, 3.2, u), lerp(3.6, 1.6, u), 0.0, lerp(1.2, 1.6, u), lerp(-2.8, -2.6, u), 50);
  return S;
}
function dataBg() { S.background.set('#242a3a'); hemi.intensity = 1.2; }
function sJourei(t, d) { // 埼玉県には、エスカレーターは立ち止まって乗る と決めた条例がある（2021年10月から）
  reset(); lift(250); dataBg(); DOC.visible = true; DOC.rotation.y = (1 - easeOut(clamp(t / 0.8))) * 0.5;
  say(jourei, t, 0.3, CX, 3.75, -0.6, 2.5);
  setTop('埼玉県の条例（2021年10月1日から）', '立ち止まって乗る', fade(t, 0.3, d, 0.25), GOLD);
  look(CX, 2.4, 6.4, CX, 2.4, -1, 50);
  return S;
}
function sKimari(t, d) { // 片側を空ける は、決まりじゃなかった
  reset(); lift(250); dataBg(); DOC.visible = true;
  say(kimari, t, 0.2, CX, 3.75, -0.6, 2.5);
  look(CX, 2.4, 6.4, CX, 2.4, -1, 50);
  return S;
}
function sAketekita(t, d) { // 空けないとにらまれるから と、毎朝片側を空けてきた人たちも、2列で並ぶ
  reset(); lift(120); flow(t + 18); const sp = t * 0.3; const k = ease(clamp((t - d * 0.4) / (d * 0.3)));
  RIGHT.forEach((p, i) => { const left = i % 2 === 1 && k > 0; onEsc(p, 0.8 + i * 0.9 + sp, left ? lerp(XR, XL, k) : XR); });
  if (t < d * 0.45) say(niramu, t, 0.2, 0.0, 3.6, -1.2, 1.3); else say(niretsu, t, d * 0.45, 0.0, 3.6, -1.2, 1.3);
  escWide(t);
  return S;
}
function sAnshin(t, d) { // 片側の手すりしかつかめない人も、子ども連れも、安心して乗れる
  reset(); lift(120); flow(t + 21); const sp = t * 0.3;
  onEsc(OLD, 1.4 + sp, XL); OLD.userData.arms[0].rotation.set(0, 0, -0.45); OLD.userData.arms[1].rotation.set(0, 0, 0);
  onEsc(KIDS[1], 2.6 + sp, XR); onEsc(KIDS[0], 2.6 + sp, XL + 0.05); KIDS[1].userData.arms[0].rotation.set(0, 0, -0.5);
  onEsc(RIGHT[0], 0.5 + sp, XR);
  if (t > d * 0.2) say(tesuri, t, d * 0.2, -0.6, 3.5, -1.2, 1.5);
  lift(0); look(-4.0, 3.4, 2.8, 0.0, 1.8, -2.2, 50);
  return S;
}
function sKekka(t, d) { // 結果：歩く人が消えて、遅れたのは急いでいた人の朝の数歩で、守られたのは、片側に立てなかった人たちだった
  reset(); lift(120); flow(t + 24); const sp = t * 0.3;
  onEsc(OLD, 1.2 + sp, XL); OLD.userData.arms[0].rotation.set(0, 0, -0.45); onEsc(KIDS[1], 2.5 + sp, XR); onEsc(KIDS[0], 2.5 + sp, XL + 0.05); onEsc(RIGHT[0], 3.8 + sp, XR); onEsc(RIGHT[2], 0.5 + sp, XR);
  onStair(SAL, 1.5 + (t % 4) * 1.0, 0); poseRun(SAL, t * 9, 0.8);
  setTop('結果：守られたのは', '片側に立てなかった人', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); lift(0); look(lerp(-4.8, -5.2, u), 4.2, lerp(3.6, 4.2, u), 0.8, 1.9, -2.8, 50);
  return S;
}
function sOikoshi(t, d) { // 片側空けは、マナーじゃなく、急いでいる人のために、毎朝みんなで空けてきた、追い越し車線だったのかもしれない
  reset(); lift(120); flow(t + 27); const sp = t * 0.3; RIGHT.forEach((p, i) => onEsc(p, 0.6 + i * 1.3 + sp, XR));
  if (t > d * 0.35) { onEsc(SAL, 0.5 + (t - d * 0.35) * 1.6, XL); poseRun(SAL, t * 12, 1); }
  if (t > d * 0.68) say(oikoshi, t, d * 0.68, XL - 0.2, 3.3, -1.6, 0.8);
  escWide(t);
  return S;
}
function sAsk(t) { reset(); lift(0); flow(t); onEsc(SAL, 2.2, XL); [0, 1].forEach(i => onEsc(RIGHT[i], 1.0 + i * 1.3, XR)); say(pita, t, -1, XL - 0.7, 2.2 * H / L + 0.9, -2.2 + 0.4, 0.36); hookCam(0.6); return S; }

const NARR = { '後ろ': 'うしろ', '続いていた': 'つづいていた', '抱えた': 'かかえた', '一列': 'いちれつ', '固まる': 'かたまる', '立ち止まって': 'たちどまって', '乗る': 'のる', '人たち': 'ひとたち', '不満': 'ふまん', '片側': 'かたがわ', '空けない': 'あけない', '舌打ち': 'したうち', '1日目': 'いちにちめ', '2列': 'にれつ', '並んで': 'ならんで', '立った': 'たった', '運ばれる': 'はこばれる', '1週間後': 'いっしゅうかんご', '隣': 'となり', '階段': 'かいだん', '駆け上がって': 'かけあがって', '息': 'いき', '切らす': 'きらす', '2週間後': 'にしゅうかんご', '家': 'いえ', '5分': 'ごふん', '早く': 'はやく', '出る': 'でる', '埼玉県': 'さいたまけん', '決めた': 'きめた', '条例': 'じょうれい', '2021年10月': 'にせんにじゅういちねんじゅうがつ', '空ける': 'あける', '決まり': 'きまり', 'にらまれる': 'にらまれる', '毎朝': 'まいあさ', '空けてきた': 'あけてきた', '手すり': 'てすり', '子ども連れ': 'こどもづれ', '安心': 'あんしん', '乗れる': 'のれる', '結果：': '結果、', '歩く人': 'あるくひと', '消えて': 'きえて', '遅れた': 'おくれた', '急いでいた': 'いそいでいた', '朝': 'あさ', '数歩': 'すうほ', '守られた': 'まもられた', '立てなかった': 'たてなかった', '片側空け': 'かたがわあけ', '急いでいる': 'いそいでいる', '追い越し車線': 'おいこししゃせん', '歩く派': 'あるくは', '立ち止まる派': 'たちどまるは' };
const P = planTimes([
  ['後ろに続いていた<br>サラリーマンたちも、', (t, d) => sKatamaru(t, 2 * d)],
  ['カバンを抱えたまま<br>一列で固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['立ち止まって乗る人たちの<br>不満から。', (t, d) => sFuman(t, 2 * d)],
  ['片側を空けないと、<br>後ろから舌打ち。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。サラリーマンは、2列に<br>並んで、立ったまま運ばれる。', sDay1],
  ['1週間後。隣の階段を<br>駆け上がって、息を切らす。', sWeek1],
  ['2週間後。サラリーマンが、<br>家を5分早く出る。', sWeek2],
  ['でも、これは、<br>ただのもしもじゃない。', sTada],
  ['埼玉県には、エスカレーターは<br>立ち止まって乗る と決めた', (t, d) => sJourei(t, 2 * d)],
  ['条例がある（2021年10月から）。', (t, d) => sJourei(t + d, 2 * d)],
  ['片側を空ける は、<br>決まりじゃなかった。', sKimari],
  ['空けないとにらまれるから と、<br>毎朝片側を空けてきた人たちも、', (t, d) => sAketekita(t, 2 * d)],
  ['2列で並ぶ。', (t, d) => sAketekita(t + d, 2 * d)],
  ['片側の手すりしか<br>つかめない人も、', (t, d) => sAnshin(t, 2 * d)],
  ['子ども連れも、<br>安心して乗れる。', (t, d) => sAnshin(t + d, 2 * d)],
  ['結果：歩く人が消えて、', (t, d) => sKekka(t, 3 * d)],
  ['遅れたのは<br>急いでいた人の朝の数歩で、', (t, d) => sKekka(t + d, 3 * d)],
  ['守られたのは、片側に<br>立てなかった人たちだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['片側空けは、マナーじゃなく、<br>急いでいる人のために、', (t, d) => sOikoshi(t, 3 * d)],
  ['毎朝みんなで空けてきた、', (t, d) => sOikoshi(t + d, 3 * d)],
  ['追い越し車線だった<br>のかもしれない。', (t, d) => sOikoshi(t + 2 * d, 3 * d)],
  ['エスカレーター、<br>歩く派？立ち止まる派？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0776',
    v2: true,
    tt: 'main',
    hookLine: '朝8時の駅、エスカレーターの片側を駆け上がろうとしたサラリーマンの足が、段の上でピタッと止まる。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも駅から、エスカレーターを歩く人が消えたら？',
    titleHtml: 'もしも駅から、<br>エスカレーターを<br>歩く人が消えたら？',
    mood: 'tension', seed: 776, hits: [TP, P.at(8), P.at(15)], risers: [P.at(7)], impacts: [P.at(9, 0.2), P.at(10, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(3, 0.4), 'alarm'], [P.at(5, 0.3), 'meter', 0.5], [P.at(6, 0.2), 'bubble'], [P.at(20, 0.1), 'whoosh']],
    narr: NARR,
    ask: 'エスカレーター、歩く派？立ち止まる派？',
    caption: 'もしも駅から、エスカレーターを歩く人が消えたら？\n\n後ろに続いていたサラリーマンたちも、カバンを抱えたまま一列で固まる。\n立ち止まって乗る人たちの不満から。片側を空けないと、後ろから舌打ち。\n1日目。サラリーマンは、2列に並んで、立ったまま運ばれる。\n1週間後。隣の階段を駆け上がって、息を切らす。\n2週間後。サラリーマンが、家を5分早く出る。\nでも、これは、ただのもしもじゃない。\n埼玉県には、エスカレーターは立ち止まって乗る と決めた条例がある（2021年10月から）。\n片側を空ける は、決まりじゃなかった。\n空けないとにらまれるから と、毎朝片側を空けてきた人たちも、2列で並ぶ。\n片側の手すりしかつかめない人も、子ども連れも、安心して乗れる。\n\n結果：歩く人が消えて、遅れたのは急いでいた人の朝の数歩で、守られたのは、片側に立てなかった人たちだった。\n片側空けは、マナーじゃなく、急いでいる人のために、毎朝みんなで空けてきた、追い越し車線だったのかもしれない。\n\nエスカレーター、歩く派？立ち止まる派？ コメントで教えて。\n\n※登場する人物・駅は架空です\n出典：埼玉県 埼玉県エスカレーターの安全な利用の促進に関する条例（令和3年10月1日施行）',
    hashtags: ['もしもラボ', 'もしも', 'エスカレーター', '片側空け', '社会の消えたら'],
    endStats: [['埼玉県の条例', '立ち止まって乗る', '2021年10月1日から'], ['片側空け', '決まりじゃない', ''], ['片側空け の正体', '追い越し車線', 'かもしれない']],
    sources: '出典：埼玉県 エスカレーターの安全な利用の促進に関する条例',
  },
});
