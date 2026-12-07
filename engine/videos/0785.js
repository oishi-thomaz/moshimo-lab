import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeCounter, makeBed } from '../scenes/home.js';

// もしも 仕事で疲れてる と言う夫の頭に、疲れの数字が出たら？（図星／男と女のもしも・台本 S188・作り直し 0629）
// 2026/12/07 ゆうと承認（投稿サーバーで ok）。0629 もしも疲れが数字で見えたら？ の冒頭を作り直し（plan/remake.md の24）。
// 帰ってすぐソファで 俺は仕事で疲れてるから と言う夫の頭に 62、赤ちゃんを抱いて洗い物をしていた妻の頭に 98。後半で 夫の満員電車の日を知らなかった妻 にも返す
// 数字（一次資料で確認・2026/12/07）：総務省統計局 統計Today No.190（令和3年社会生活基本調査）6歳未満の子供を持つ夫婦と子供の世帯・週全体平均の家事関連時間
//  夫 1時間54分（114分）、共働き世帯の妻 6時間33分（表2 2021年）
// 疲れの数字（62・98・85・91・90）は演出。実在のベビー用品・家電のロゴは出さない。夫を見下す言い方にしない。妻は笑われる側にしない

const GOLD = '#ffd27a', RED = '#ff6a6a', BLUE = '#8ab0e8', PINK = '#f0a0c0';
const { S, flat, room, hemi } = makeSet({ bg: '#efe6d6', ground: '#b48a5e' }); hemi.intensity = 1.3;
const OTTO = makeMan({ shirt: '#f4f4f2', pants: '#2b3346', hair: '#2a211c' }); S.add(OTTO); const sweatO = makeSweat(); OTTO.userData.head.add(sweatO);
const TIE = box(0.07, 0.36, 0.02, mat('#3a5a8a')); TIE.position.set(0, 1.24, 0.15); TIE.rotation.z = 0.25; OTTO.add(TIE);
const TSUMA = makeWoman({ shirt: '#e8a0b8', pants: '#3a4a6a', hair: '#3a2620' }); S.add(TSUMA); const sweatT = makeSweat(); TSUMA.userData.head.add(sweatT);
function makeBaby() { const g = new THREE.Group(); const b = box(0.24, 0.2, 0.42, mat('#f8f0d8')); g.add(b); const h = box(0.17, 0.17, 0.16, mat('#f5d3b5')); h.position.set(0, 0.05, 0.24); g.add(h); for (const s of [-1, 1]) { const e = box(0.025, 0.025, 0.01, mat('#222')); e.position.set(s * 0.04, 0.08, 0.325); g.add(e); } return g; }
const BABY = makeBaby(); S.add(BABY);
const BOTTLE = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 10), new THREE.MeshLambertMaterial({ color: '#f8f8f2' })); BOTTLE.add(b); const n = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 8), mat('#e8c890')); n.position.y = 0.11; BOTTLE.add(n); } S.add(BOTTLE);
const BAG = box(0.4, 0.3, 0.12, mat('#2a2c32')); S.add(BAG);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// 頭の上の疲れの数字（演出）
function meter(c) { const l = label('62', { w: 384, size: 150, color: '#fff', bg: c, sx: 0.42 }); S.add(l); return l; }
const NO = meter('rgba(214,110,40,.97)'), NT = meter('rgba(214,30,40,.97)');
const pon = label('ポン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.38 }); S.add(pon);
const tsukare = label('俺は 仕事で疲れてるから', { w: 1100, size: 86, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(tsukare);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const jibundake = label('疲れてるのは 自分だけ？', { w: 1100, size: 88, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.05 }); S.add(jibundake);
const nikan = label('30分のつもりが 2時間', { w: 1000, size: 90, color: '#fff', bg: 'rgba(58,60,110,.97)', sx: 1.0 }); S.add(nikan);
const yonaka = label('夜中の ミルク', { w: 700, size: 100, color: '#fff', bg: 'rgba(58,60,110,.97)', sx: 0.7 }); S.add(yonaka);
const wata = label('わたしのほうが 疲れてる', { w: 1100, size: 86, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(wata);
const manin = label('満員電車', { w: 512, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.55 }); S.add(manin);
const sakini = label('高いほうから 先に寝る', { w: 1000, size: 90, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.0 }); S.add(sakini);
const neteii = label('先に寝ていいよ', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.9 }); S.add(neteii);
const yusen = label('優先席', { w: 512, size: 120, color: '#fff', bg: 'rgba(58,127,208,.98)', sx: 0.6 }); S.add(yusen);
const sakini2 = label('家の中で 先に座る', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(sakini2);

// ---------- A：リビング（原点）。左にソファ、右奥に台所 ----------
room({ x: 0, w: 9, d: 6, h: 3.0, wall: '#efe6d6', floor: '#b48a5e' });
const SOFA = new THREE.Group(); { const base = box(1.8, 0.45, 0.9, mat('#7a8a9a')); base.position.y = 0.22; SOFA.add(base); const back = box(1.8, 0.6, 0.22, mat('#6a7a8a')); back.position.set(0, 0.7, -0.34); SOFA.add(back); } SOFA.position.set(-0.55, 0, -0.9); S.add(SOFA);
const KIT = makeCounter({ w: 2.4 }); KIT.position.set(1.1, 0, -2.4); S.add(KIT);
const DISHES = new THREE.Group(); for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.03, 14), mat(i % 2 ? '#f4f2ec' : '#c8d8e8')); d.position.y = i * 0.035; DISHES.add(d); } DISHES.position.set(1.6, 0.95, -2.3); S.add(DISHES);
const GENKAN = box(1.0, 2.1, 0.08, mat('#8a6a4a')); GENKAN.position.set(-3.0, 1.05, -2.9); S.add(GENKAN);

// ---------- B：寝室（x=50） ----------
const BX = 50;
room({ x: BX, w: 7, d: 5, h: 2.8, wall: '#3a3e52', floor: '#5a4a3a' });
const BED1 = makeBed({ blanket: '#e8a0b8' }); BED1.position.set(BX + 0.9, 0, -1.4); S.add(BED1);
const BED2 = makeBed({ blanket: '#7a9ac8' }); BED2.position.set(BX - 0.6, 0, -1.4); S.add(BED2);
const NLAMP = new THREE.PointLight(0xffc890, 6, 6, 1.4); NLAMP.position.set(BX, 1.6, -0.6); S.add(NLAMP);
const CLOCK = label('21:00', { w: 512, size: 120, color: '#7dff8a', bg: 'rgba(20,24,30,.96)', sx: 0.5 }); CLOCK.material.depthTest = true; S.add(CLOCK);

// ---------- C：数字（x=100） ----------
const CX = 100;
flat(30, 20, '#2c3446', CX, -2);
const BACKC = box(18, 10, 0.2, mat('#242a3a')); BACKC.position.set(CX, 5, -5); S.add(BACKC);
const BARS = [['夫', BLUE, 114], ['共働きの妻', PINK, 393]].map(([n, c, v]) => { const b = box(0.9, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 640, size: 96, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.6 }); S.add(l); return { b, l, v }; });

const LABELS = [NO, NT, pon, tsukare, katamaru, jibundake, nikan, yonaka, wata, manin, sakini, neteii, yusen, sakini2, CLOCK, ...BARS.map(b => b.l)];
const PEOPLE = [OTTO, TSUMA];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatT.userData.set(0);
  BABY.visible = false; BOTTLE.visible = false; BAG.visible = false; BARS.forEach(b => b.b.visible = false); TIE.visible = true;
  S.background.set('#efe6d6'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function num(l, p, v, t, t0 = -1, sx = 0.4) { l.userData.set(String(Math.round(v))); p.updateMatrixWorld(); const h = new THREE.Vector3(0, 0.7, 0); p.userData.head.localToWorld(h); say(l, t, t0, h.x, h.y, h.z, sx); }
function hand(p, i = 1, off = [0, -0.66, 0.12]) { p.updateMatrixWorld(); const v = new THREE.Vector3(...off); p.userData.arms[i].localToWorld(v); return v; }
const TP = 0.35;
function ottoSofa() { OTTO.visible = true; OTTO.position.set(-0.55, 0.05, -0.75); poseSit(OTTO); OTTO.position.y = 0.05; OTTO.rotation.y = 0.25; OTTO.userData.arms[0].rotation.set(-0.3, 0, -0.5); }
function babyIn(p, k = 1) { p.userData.arms.forEach((a, i) => a.rotation.set(-1.2, 0, i ? 0.5 : -0.5)); const a = hand(p, 0), b = hand(p, 1); BABY.visible = true; BABY.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.08, (a.z + b.z) / 2 + 0.05); BABY.rotation.set(0, p.rotation.y + Math.PI / 2, 0.15 * Math.sin(k)); }
function tsumaSink(t) { TSUMA.visible = true; TSUMA.position.set(0.95, 0, -1.7); TSUMA.rotation.y = -0.55; babyIn(TSUMA, t * 3); }
function hookCam(u = 0) { look(lerp(0.2, 0.15, u), 2.0, lerp(3.7, 3.5, u), 0.2, 2.05, -1.2, 50); }
function shot0(t) { // 0秒＝サムネ：ソファで 俺は仕事で疲れてるから と言いかけた夫の頭の上に、疲れの数字 62 がポンと出る
  reset(); lift(0); ottoSofa(); tsumaSink(t);
  say(tsukare, t, -1, -0.2, 0.95, 0.2, 0.85);
  if (t > TP) { num(NO, OTTO, 62, t, TP, 0.38); say(pon, t, TP, 0.0, 2.1, -0.5, 0.3); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; sparkA.init([[-0.55, 1.9, -0.7]], 0.3, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 赤ちゃんを抱いて洗い物をしていた妻の頭には、98。夫が見比べて固まる
  reset(); lift(120); ottoSofa(); tsumaSink(t); num(NO, OTTO, 62, t);
  if (t > d * 0.3) num(NT, TSUMA, 98, t, d * 0.3, 0.38);
  if (t > d * 0.6) { OTTO.rotation.y = 0.9; sweatO.userData.set(1, t); say(katamaru, t, d * 0.65, -0.1, 1.5, -0.5, 0.26); }
  const u = ease(clamp(t / d)); look(lerp(0.1, 0.2, u), 1.7, lerp(3.9, 4.2, u), 0.2, 1.4, -1.2, 50);
  return S;
}
function sFuman(t, d) { // 妻たちの不満から。疲れてるのは、自分だけだと思ってる
  reset(); lift(120); tsumaSink(t); TSUMA.rotation.y = -0.2; num(NT, TSUMA, 98, t);
  if (t > d * 0.35) say(jibundake, t, d * 0.35, 0.95, 1.2, -1.0, 0.8);
  look(0.95, 1.7, 1.4, 0.95, 1.6, -1.7, 50);
  return S;
}
function night() { S.background.set('#2a2838'); hemi.intensity = 0.9; }
function sDay1(t, d) { // 1日目。夫が寝かしつけを代わる。30分のつもりが2時間。数字は 62 から 85
  reset(); lift(120); night(); OTTO.visible = true; OTTO.position.set(BX - 0.2, 0, -0.5); OTTO.rotation.y = Math.sin(t * 1.5) * 0.4; TIE.visible = false; babyIn(OTTO, t * 2);
  const k = clamp((t - d * 0.3) / (d * 0.5)); CLOCK.visible = true; CLOCK.position.set(BX + 1.5, 2.1, -2.4); CLOCK.userData.set(k < 0.5 ? '21:00' : k < 1 ? '22:00' : '23:00'); CLOCK.userData.size(0.45);
  num(NO, OTTO, lerp(62, 85, k), t, 0.1, 0.36);
  if (t > d * 0.35) say(nikan, t, d * 0.35, BX - 0.2, 0.95, 0.1, 0.75);
  if (k > 0.7) sweatO.userData.set(1, t);
  setHud('疲れが 数字で見える', '1日目', 1);
  look(BX - 0.1, 1.75, 3.5, BX - 0.1, 1.55, -0.9, 50);
  return S;
}
function sDay3(t, d) { // 3日目。夜中のミルクで、夫の数字が 91
  reset(); lift(120); night(); OTTO.visible = true; OTTO.position.set(BX - 0.2, 0, -0.5); OTTO.rotation.y = 0.2; TIE.visible = false; babyIn(OTTO, t); OTTO.userData.arms[1].rotation.set(-1.5, 0, 0.1); const v = hand(OTTO, 1); BOTTLE.visible = true; BOTTLE.position.set(v.x, v.y + 0.08, v.z); BOTTLE.rotation.x = 1.2;
  CLOCK.visible = true; CLOCK.position.set(BX + 1.5, 2.1, -2.4); CLOCK.userData.set('3:00'); CLOCK.userData.size(0.45);
  num(NO, OTTO, t < d * 0.4 ? 85 : lerp(85, 91, clamp((t - d * 0.4) / 0.6)), t, -1, 0.36); sweatO.userData.set(1, t);
  say(yonaka, t, 0.2, BX - 0.2, 0.95, 0.1, 0.6);
  setHud('疲れが 数字で見える', '3日目', 1);
  look(BX - 0.1, 1.75, 3.5, BX - 0.1, 1.55, -0.9, 50);
  return S;
}
function sWeek(t, d) { // 1週間後。夫の口から、仕事で疲れてる が出なくなる
  reset(); lift(120); OTTO.visible = true; OTTO.position.set(-0.2, 0, -1.2); OTTO.rotation.y = 0.3; TIE.visible = false; num(NO, OTTO, 70, t);
  const u = clamp((t - d * 0.4) / 0.5); say(tsukare, t, 0.1, -0.2, 2.6, -1.2, 0.8); tsukare.material.opacity = 1 - u; if (u >= 1) tsukare.visible = false;
  if (t > d * 0.4) { sparkA.init([[-0.2, 2.6, -1.2]], 0.4, 0.5); sparkA.set(clamp((t - d * 0.4) / 0.8)); }
  setHud('疲れが 数字で見える', '1週間後', 1);
  look(-0.1, 1.85, 2.6, -0.1, 1.75, -1.2, 50);
  return S;
}
function sDakeja(t, d) { // でも、数字が出たのは、夫だけじゃなかった
  reset(); lift(120); tsumaSink(t); BABY.visible = false; TSUMA.userData.arms.forEach(a => a.rotation.set(0, 0, 0)); TSUMA.rotation.y = -0.6; TSUMA.position.set(0.6, 0, -1.4);
  const u = ease(clamp(t / d)); look(lerp(1.6, 1.2, u), 1.7, lerp(1.6, 0.9, u), 0.6, 1.55, -1.4, 50);
  return S;
}
function sManin(t, d) { // わたしのほうが疲れてる が口ぐせの妻も、満員電車から帰った夫の 90 を、初めて見る
  reset(); lift(120); TSUMA.visible = true; TSUMA.position.set(-1.2, 0, -0.6); TSUMA.rotation.y = -2.4;
  say(wata, t, 0.15, -1.6, 2.6, -1.4, 0.85);
  if (t > d * 0.45) { wata.visible = false; OTTO.visible = true; const k = clamp((t - d * 0.45) / (d * 0.25)); OTTO.position.set(-3.0, 0, lerp(-2.5, -2.0, k)); OTTO.rotation.y = 0.4; OTTO.userData.head.rotation.x = 0.2; if (k < 1) poseWalk(OTTO, t * 5, 0.5); OTTO.userData.arms[1].rotation.set(-0.2, 0, 0); const v = hand(OTTO, 1); BAG.visible = true; BAG.position.set(v.x, v.y - 0.12, v.z); sweatO.userData.set(1, t); say(manin, t, d * 0.5, -3.0, 1.15, -1.6, 0.45); }
  if (t > d * 0.7) num(NO, OTTO, 90, t, d * 0.7, 0.36);
  look(-1.0, 1.8, 2.8, -2.0, 1.45, -1.6, 50);
  return S;
}
function bars(ks) { const sc = 2.2 / 393; BARS.forEach((B, i) => { const k = ks[i] || 0; B.b.visible = k > 0; const h = Math.max(0.01, B.v * sc * k); B.b.scale.y = h; B.b.position.set(CX - 0.65 + i * 1.3, h / 2, 0); B.l.visible = k > 0; B.l.position.set(CX - 0.65 + i * 1.3, h + 0.3, 0.3); B.l.userData.size(0.55); }); }
function sData(t, d, which) { // 6歳未満の子がいる家で、夫の家事と育児は1日1時間54分／共働きの妻は、6時間33分
  reset(); lift(380); S.background.set('#242a3a'); const k = easeOut(clamp((t - 0.2) / 1.0));
  if (which === 0) { bars([k]); setTop('6歳未満の子がいる夫（2021年）', '1時間54分', fade(t, 0.3, d, 0.25), BLUE); }
  else { bars([1, k]); setTop('共働きの妻（家事・育児など）', '6時間33分', fade(t, 0.3, d, 0.25), PINK); }
  setHud('総務省 社会生活基本調査', '1日あたり・週平均', 1);
  look(CX, 1.4, 5.2, CX, 1.1, 0, 50);
  return S;
}
function beds(t) { night(); TSUMA.visible = true; TSUMA.position.set(BX + 0.9, 0.62, -0.75); TSUMA.rotation.x = -Math.PI / 2; OTTO.visible = true; OTTO.position.set(BX - 0.3, 0, -0.5); OTTO.rotation.y = -0.4; TIE.visible = false; babyIn(OTTO, t * 2); }
function sMonth(t, d) { // 1か月後。ふたりは、数字の高いほうから先に寝る
  reset(); lift(120); beds(t); num(NT, TSUMA, 96, t, -1, 0.34); NT.position.set(BX + 0.9, 1.35, -1.0); num(NO, OTTO, 64, t, -1, 0.34);
  if (t > d * 0.4) say(sakini, t, d * 0.4, BX + 0.9, 2.0, -1.4, 0.75);
  setHud('疲れが 数字で見える', '1か月後', 1);
  look(BX + 0.25, 2.1, 4.0, BX + 0.25, 1.3, -0.9, 50);
  return S;
}
function sKekka(t, d) { // 結果：疲れが見えて、減ったのは どっちが疲れてるか の言い合いで、増えたのは、先に寝ていいよ と言える夜だった
  reset(); lift(120); beds(t); num(NO, OTTO, 64, t, -1, 0.34);
  if (t > d * 0.62) say(neteii, t, d * 0.62, BX + 0.9, 1.75, -1.0, 0.65);
  setTop('結果：増えたのは', '先に寝ていいよ の夜', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX + 0.3, 2.0, lerp(4.4, 4.8, u), BX + 0.3, 1.45, -0.9, 50);
  return S;
}
function sYusen(t, d) { // 仕事で疲れてる は、ただの報告じゃなく、家の中で先に座るための、優先席だったのかもしれない
  reset(); lift(120); ottoSofa(); num(NO, OTTO, 62, t, -1, 0.36);
  say(tsukare, t, 0.1, -0.55, 2.55, -1.0, 0.8);
  if (t > d * 0.35) { tsukare.visible = false; say(sakini2, t, d * 0.35, -0.55, 2.55, -1.0, 0.8); }
  if (t > d * 0.66) { sakini2.visible = false; say(yusen, t, d * 0.66, -0.55, 2.55, -1.2, 0.6); }
  look(-0.45, 1.8, 2.8, -0.5, 1.6, -0.9, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); ottoSofa(); tsumaSink(t); num(NO, OTTO, 62, t); num(NT, TSUMA, 98, t); hookCam(0.6); return S; }

const NARR = { '赤ちゃん': 'あかちゃん', '抱いて': 'だいて', '洗い物': 'あらいもの', '妻': 'つま', '頭': 'あたま', '98': 'きゅうじゅうはち', '夫': 'おっと', '見比べて': 'みくらべて', '固まる': 'かたまる', '不満': 'ふまん', '疲れてる': 'つかれてる', '自分': 'じぶん', '思ってる': 'おもってる', '1日目': 'いちにちめ', '寝かしつけ': 'ねかしつけ', '代わる': 'かわる', '30分': 'さんじゅっぷん', '2時間': 'にじかん', '数字': 'すうじ', '62': 'ろくじゅうに', '85': 'はちじゅうご', '3日目': 'みっかめ', '夜中': 'よなか', '91': 'きゅうじゅういち', '1週間後': 'いっしゅうかんご', '口': 'くち', '仕事': 'しごと', '出なく': 'でなく', '出た': 'でた', '口ぐせ': 'くちぐせ', '満員電車': 'まんいんでんしゃ', '帰った': 'かえった', '90': 'きゅうじゅう', '初めて': 'はじめて', '見る': 'みる', '6歳未満': 'ろくさいみまん', '子': 'こ', '家': 'いえ', '家事': 'かじ', '育児': 'いくじ', '1日1時間54分': 'いちにちいちじかんごじゅうよんぷん', '共働き': 'ともばたらき', '6時間33分': 'ろくじかんさんじゅうさんぷん', '1か月後': 'いっかげつご', '高い': 'たかい', '先に': 'さきに', '寝る': 'ねる', '結果：': '結果、', '見えて': 'みえて', '減った': 'へった', '言い合い': 'いいあい', '増えた': 'ふえた', '寝て': 'ねて', '言える': 'いえる', '夜': 'よる', '報告': 'ほうこく', '中': 'なか', '座る': 'すわる', '優先席': 'ゆうせんせき', '疲れた': 'つかれた', '言う': 'いう' };
const P = planTimes([
  ['赤ちゃんを抱いて<br>洗い物をしていた妻の頭には、', (t, d) => sKatamaru(t, 3 * d)],
  ['98。', (t, d) => sKatamaru(t + d, 3 * d)],
  ['夫が見比べて固まる。', (t, d) => sKatamaru(t + 2 * d, 3 * d)],
  ['妻たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['疲れてるのは、<br>自分だけだと思ってる。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。夫が寝かしつけを代わる。', (t, d) => sDay1(t, 3 * d)],
  ['30分のつもりが2時間。', (t, d) => sDay1(t + d, 3 * d)],
  ['数字は 62 から 85。', (t, d) => sDay1(t + 2 * d, 3 * d)],
  ['3日目。夜中のミルクで、<br>夫の数字が 91。', sDay3],
  ['1週間後。夫の口から、<br>仕事で疲れてる が出なくなる。', sWeek],
  ['でも、数字が出たのは、<br>夫だけじゃなかった。', sDakeja],
  ['わたしのほうが疲れてる が<br>口ぐせの妻も、', (t, d) => sManin(t, 3 * d)],
  ['満員電車から帰った夫の 90 を、', (t, d) => sManin(t + d, 3 * d)],
  ['初めて見る。', (t, d) => sManin(t + 2 * d, 3 * d)],
  ['6歳未満の子がいる家で、夫の<br>家事と育児は1日1時間54分。', (t, d) => sData(t, d, 0)],
  ['共働きの妻は、6時間33分。', (t, d) => sData(t, d, 1)],
  ['1か月後。ふたりは、<br>数字の高いほうから先に寝る。', sMonth],
  ['結果：疲れが見えて、<br>減ったのは', (t, d) => sKekka(t, 3 * d)],
  ['どっちが疲れてるか<br>の言い合いで、', (t, d) => sKekka(t + d, 3 * d)],
  ['増えたのは、先に寝ていいよ<br>と言える夜だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['仕事で疲れてる は、<br>ただの報告じゃなく、', (t, d) => sYusen(t, 3 * d)],
  ['家の中で先に座るための、', (t, d) => sYusen(t + d, 3 * d)],
  ['優先席だったのかもしれない。', (t, d) => sYusen(t + 2 * d, 3 * d)],
  ['家で 疲れた って先に言うの、<br>どっち？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0785',
    v2: true,
    tt: 'main',
    trial: true,
    remakeOf: '0629',
    hookLine: 'ソファで 俺は仕事で疲れてるから と言いかけた夫の頭の上に、疲れの数字 62 がポンと出る。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '家族・子育て',
    title: 'もしも 仕事で疲れてる と言う夫の頭に、疲れの数字が出たら？',
    titleHtml: 'もしも 仕事で<br>疲れてる と言う<br>夫の頭に、疲れの<br>数字が出たら？',
    mood: 'mystery', seed: 785, hits: [TP, P.at(1), P.at(13)], risers: [P.at(10)], impacts: [P.at(1, 0.1), P.at(14, 0.8), P.at(15, 0.5)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(1, 0.1), 'bubble'], [P.at(2, 0.3), 'meter', 0.3], [P.at(6, 0.2), 'meter', 0.4], [P.at(8, 0.4), 'alarm'], [P.at(9, 0.8), 'poof'], [P.at(12, 0.6), 'bubble']],
    narr: NARR,
    ask: '家で 疲れた って先に言うの、どっち？',
    caption: 'もしも 仕事で疲れてる と言う夫の頭に、疲れの数字が出たら？\n\n赤ちゃんを抱いて洗い物をしていた妻の頭には、98。夫が見比べて固まる。\n妻たちの不満から。疲れてるのは、自分だけだと思ってる。\n1日目。夫が寝かしつけを代わる。30分のつもりが2時間。数字は 62 から 85。\n3日目。夜中のミルクで、夫の数字が 91。\n1週間後。夫の口から、仕事で疲れてる が出なくなる。\nでも、数字が出たのは、夫だけじゃなかった。\nわたしのほうが疲れてる が口ぐせの妻も、満員電車から帰った夫の 90 を、初めて見る。\n6歳未満の子がいる家で、夫の家事と育児は1日1時間54分。\n共働きの妻は、6時間33分。\n1か月後。ふたりは、数字の高いほうから先に寝る。\n\n結果：疲れが見えて、減ったのは どっちが疲れてるか の言い合いで、増えたのは、先に寝ていいよ と言える夜だった。\n仕事で疲れてる は、ただの報告じゃなく、家の中で先に座るための、優先席だったのかもしれない。\n\n家で 疲れた って先に言うの、どっち？ コメントで教えて。\n\n出典：総務省統計局 統計Today No.190（令和3年社会生活基本調査）6歳未満の子供を持つ夫婦と子供の世帯の家事関連時間（家事・介護・看護・育児・買い物。週全体平均）夫 1時間54分、共働き世帯の妻 6時間33分\n※疲れの数字は演出です。登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '夫婦', '育児', '男と女のもしも'],
    endStats: [['6歳未満の子がいる夫（2021年）', '1時間54分', '総務省 社会生活基本調査'], ['共働きの妻', '6時間33分', '家事・育児など'], ['仕事で疲れてる の正体', '優先席', 'かもしれない']],
    sources: '出典：総務省統計局 令和3年社会生活基本調査<br>※疲れの数字は演出。人物は架空です',
  },
});
