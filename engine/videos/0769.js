import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeMeetingRoom, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeBed, makeAlarm, makeCounter } from '../scenes/home.js';

// もしも夜泣きで起きない夫に、泣き声が10倍で聞こえたら？（図星（男と女のもしも）・台本 S167）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。夜泣きのたびに寝たふりをして 俺は明日仕事だから と言う夫の回。
// 後半で うちの子は夜泣きなんてしなかった と言う義母 にも返す（両叩き）
// 数字は使わない（10倍・3回は筋の中の数。睡眠時間・産後うつの調査の数字は出さない）。赤ちゃんは危なくない形で描く（泣き声はメーターと字で見せる）
// ミルクの作り方の手順は言わない（手首で温度を確かめる絵だけ）。妻は笑わない。義母の年齢や見た目をばかにしない。実在の育児用品・ロゴは出さない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#22242e', ground: '#8a7a68' }); hemi.intensity = 0.8;
const OTTO = makeMan({ shirt: '#8a9ab0', pants: '#8a9ab0', hair: '#2a211c' }); S.add(OTTO); const sweatO = makeSweat(); OTTO.userData.head.add(sweatO);
const TSUMA = makeWoman({ shirt: '#e8b0a0', pants: '#e8b0a0', hair: '#3a2620' }); S.add(TSUMA);
const GIBO = makeWoman({ shirt: '#8a6a8a', pants: '#4a4f5e', hair: '#8a8a8a' }); S.add(GIBO); const sweatG = makeSweat(); GIBO.userData.head.add(sweatG);
const OSUIT = makeSuit({ jacket: '#3a4256', tie: '#3a6ab2', hair: '#2a211c' }); S.add(OSUIT); const sweatS = makeSweat(); OSUIT.userData.head.add(sweatS);
const BUKA = [makeSuit({ woman: true, jacket: '#5a4a6a' }), makeSuit({ jacket: '#56504a', tie: '#5a8a4a' })]; BUKA.forEach(p => S.add(p));
function makeBaby() { const g = new THREE.Group(); const b = box(0.24, 0.18, 0.4, mat('#f4f0e8')); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat('#f5d3b5')); h.position.set(0, 0.06, 0.2); g.add(h); for (const s of [-1, 1]) { const e = box(0.02, 0.02, 0.01, mat('#1a1a1e')); e.position.set(s * 0.035, 0.08, 0.295); g.add(e); } const hat = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#bfe0f4')); hat.position.set(0, 0.07, 0.19); g.add(hat); return g; }
const BABY = makeBaby(); S.add(BABY);
const BOTTLE = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 10), mat('#f4f4f2')); BOTTLE.add(b); const n = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.06, 8), mat('#e8c890')); n.position.y = 0.11; BOTTLE.add(n); } S.add(BOTTLE);
const PH = box(0.09, 0.17, 0.02, mat('#15161c')); S.add(PH);
const COVER = box(1.5, 0.14, 1.2, mat('#5d7fb3')); S.add(COVER);
const sparkA = makeSparkles(70, 0.05, 0xffd0d0); S.add(sparkA.points); sparkA.init([[0.45, 1.7, -1.2]], 0.5, 0.6);

// ---------- A：夜の寝室（原点） ----------
room({ x: 0, w: 7, d: 5, h: 3.0, wall: '#c8c0d0', floor: '#8a7a68' });
const BED = makeBed({ blanket: '#7a98c8' }); BED.position.set(0.0, 0, -1.0); BED.scale.x = 1.7; S.add(BED);
const ALARM = makeAlarm(); ALARM.position.set(-1.75, 0.55, -1.9); ALARM.scale.setScalar(0.45); S.add(ALARM);
const NSTAND = box(0.5, 0.55, 0.45, mat('#9a7a58')); NSTAND.position.set(-1.75, 0.275, -1.9); S.add(NSTAND);
const NLAMP = new THREE.PointLight(0xffd8a0, 1.6, 5, 1.5); NLAMP.position.set(-1.6, 1.2, -1.4); S.add(NLAMP);
const METER = label('泣き声 ×10', { w: 768, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.0 }); S.add(METER);
const don = label('ドン', { w: 384, size: 130, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.42 }); S.add(don);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const shigoto = label('俺は明日 仕事だから', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.15 }); S.add(shigoto);
const sankai = label('3回目', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.55 }); S.add(sankai);
const konya = label('今夜は 俺が起きる', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(konya);
const asamade = label('朝まで', { w: 512, size: 120, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.6 }); S.add(asamade);
const NOTE = label('俺は明日 仕事だから', { w: 1000, h: 300, size: 92, color: '#2a2e38', bg: 'rgba(251,250,240,.99)', sx: 1.1 }); S.add(NOTE);
const kotowari = label('ことわり書き', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.85 }); S.add(kotowari);

// ---------- B：台所（x=50） ----------
const BX = 50;
room({ x: BX, w: 7, d: 5, h: 3.0, wall: '#e0dcd0', floor: '#a8a49a' });
const CNT = makeCounter({ w: 3.0 }); CNT.position.set(BX - 0.2, 0, -2.0); S.add(CNT);
const tekubi = label('手首で 温度を確認', { w: 900, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.05 }); S.add(tekubi);

// ---------- C：会議室（x=100） ----------
const CX = 100;
const MR = makeMeetingRoom(); MR.position.x = CX; S.add(MR); MR.userData.board.set(['朝の定例']);
const mabuta = label('まぶたを 指で', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(mabuta);

// ---------- D：義母の家（x=150） ----------
const DX = 150;
room({ x: DX, w: 7, d: 5, h: 3.0, wall: '#d8ccb8', floor: '#9a8468' });
const TATAMI = box(3, 0.04, 2.4, mat('#c8c48a')); TATAMI.position.set(DX, 0.02, -1.2); S.add(TATAMI);
const uchinoko = label('うちの子は 夜泣きしなかった', { w: 1200, size: 84, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.45 }); S.add(uchinoko);
const ayashi = label('あやし方、教えて', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(ayashi);
const METER2 = label('泣き声 ×10', { w: 768, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.9 }); S.add(METER2);

const LABELS = [METER, don, katamaru, shigoto, sankai, konya, asamade, NOTE, kotowari, tekubi, mabuta, uchinoko, ayashi, METER2];
const PEOPLE = [OTTO, TSUMA, GIBO, OSUIT, ...BUKA];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatG.userData.set(0); sweatS.userData.set(0);
  BABY.visible = false; BOTTLE.visible = false; PH.visible = false; COVER.visible = false; COVER.scale.set(1, 1, 1); S.background.set('#22242e'); hemi.intensity = 0.8; NLAMP.intensity = 1.6;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function handPos(p, i = 1, off = [0, -0.66, 0.1]) { p.updateMatrixWorld(); const v = new THREE.Vector3(...off); p.userData.arms[i].localToWorld(v); return v; }
function holdBaby(p) { p.userData.arms[0].rotation.set(-1.1, 0, 0.5); p.userData.arms[1].rotation.set(-1.1, 0, -0.5); const v = handPos(p, 0, [0.2, -0.55, 0.12]); BABY.visible = true; BABY.position.copy(v); BABY.rotation.set(0, p.rotation.y + Math.PI / 2 - 0.2, 0.25); return v; }
const TP = 0.35;
// 夫：寝たふり（仰向け）→ 飛び起きて上体を起こす（k）
function ottoBed(k = 0) { OTTO.visible = true; if (k <= 0) { OTTO.rotation.set(-Math.PI / 2, 0, 0); OTTO.position.set(0.45, 0.76, 0.95); } else { OTTO.rotation.set(0, Math.PI, 0); poseSit(OTTO); OTTO.position.set(0.45, -0.39 + 0.66 + 0.25 * Math.max(0, 1 - k), -1.25); OTTO.userData.arms[0].rotation.set(-0.4 * k, 0, -0.6 * k); OTTO.userData.arms[1].rotation.set(-0.4 * k, 0, 0.6 * k); OTTO.rotation.y = 0; } COVER.visible = true; COVER.position.set(0.45, k > 0 ? 0.92 : 0.93, k > 0 ? -0.35 : 0.5); COVER.scale.set(1, k > 0 ? 2.2 : 1.6, k > 0 ? 1 : 1.45); }
function tsumaBaby() { TSUMA.visible = true; TSUMA.position.set(-1.0, 0, -0.4); TSUMA.rotation.y = 0.5; holdBaby(TSUMA); TSUMA.userData.head.rotation.x = 0.25; }
function hookCam(u = 0) { look(lerp(-0.1, -0.15, u), 2.15, lerp(3.6, 3.4, u), -0.15, 2.12, -1.0, 50); }
function shot0(t) { // 0秒＝サムネ：夜中の寝室で、寝たふりの夫の耳もとに 泣き声×10 のメーターがドンと出て、夫が飛び起きる
  reset(); lift(0); tsumaBaby(); ALARM.userData.set('2:00', '#ff5a4a'); const on = t > TP; ottoBed(on ? easeOut(clamp((t - TP) / 0.3)) : 0);
  if (on) { say(METER, t, TP, -0.1, 1.15, -0.4, 0.8); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(don, t, TP + 0.1, 0.75, 1.9, -1.0, 0.3); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 赤ちゃんを抱いた妻の横で、夫が布団をはねのけたまま固まる
  reset(); lift(120); tsumaBaby(); ALARM.userData.set('2:00', '#ff5a4a'); ottoBed(1); sweatO.userData.set(clamp(t / d * 2), t); say(METER, t, -1, 0.3, 2.55, -1.0, 0.8);
  if (t > d * 0.6) say(katamaru, t, d * 0.6, 0.95, 2.2, -1.1, 0.3);
  const u = ease(clamp(t / d)); look(lerp(0.6, 0.4, u), 2.1, lerp(3.2, 2.9, u), -0.2, 1.45, -1.0, 50);
  return S;
}
function sFuman(t, d) { // 妻たちの不満から。夜泣きのたびに、俺は明日仕事だから
  reset(); lift(120); tsumaBaby(); ALARM.userData.set('3:00', '#ff5a4a'); ottoBed(0); OTTO.rotation.z = 0.0;
  if (t > d * 0.5) say(shigoto, t, d * 0.5, 0.55, 1.45, -0.6, 1.0);
  look(0.3, 2.0, 2.6, -0.1, 1.0, -0.9, 50);
  return S;
}
function sNight1(t, d) { // 1夜目。夫が、泣き声で3回起きる
  reset(); lift(120); tsumaBaby(); const n = Math.min(3, 1 + Math.floor(t / (d / 3))); ALARM.userData.set(['1:00', '3:00', '5:00'][n - 1], '#ff5a4a'); const ph = (t % (d / 3)) / (d / 3); ottoBed(ph < 0.25 ? 0 : 1); if (ph >= 0.25) say(METER, t, -1, 0.3, 2.55, -1.0, 0.8);
  sankai.userData.set(n + '回目'); say(sankai, t, -1, -1.1, 2.2, -1.9, 0.5);
  setHud('泣き声が10倍', '1夜目', 1);
  look(0.4, 2.1, 3.2, -0.2, 1.4, -1.0, 50);
  return S;
}
function sNight3(t, d) { // 3夜目。夫が、ミルクの温度を、手首で確かめる
  reset(); lift(150); S.background.set('#2a2c38'); OTTO.visible = true; OTTO.position.set(BX, 0, -0.9); OTTO.rotation.y = 0.4; OTTO.userData.arms[1].rotation.set(-1.3, 0, -0.35); OTTO.userData.arms[0].rotation.set(-1.0, 0, 0.45);
  const v = handPos(OTTO, 1); BOTTLE.visible = true; BOTTLE.position.set(v.x, v.y + 0.12, v.z); BOTTLE.rotation.z = Math.PI * 0.85;
  if (t > d * 0.45) say(tekubi, t, d * 0.45, BX + 0.1, 2.25, -0.9, 0.95);
  setHud('泣き声が10倍', '3夜目', 1);
  look(BX + 1.0, 1.65, 1.2, BX + 0.1, 1.25, -0.9, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。夫が、会社の会議で、まぶたを指で押し上げる
  reset(); lift(150); S.background.set('#e4e7ec'); hemi.intensity = 1.3; const SE = MR.userData.seats; const s = SE[2]; OSUIT.visible = true; OSUIT.position.set(CX + s.x, 0, s.z); OSUIT.rotation.y = s.ry; poseSit(OSUIT); OSUIT.userData.arms[1].rotation.set(-2.6, 0, -0.35); OSUIT.userData.arms[0].rotation.set(-1.1, 0, 0); sweatS.userData.set(0.6, t);
  [[0, BUKA[0]], [4, BUKA[1]]].forEach(([i, p]) => { const q = SE[i]; p.visible = true; p.position.set(CX + q.x, 0, q.z); p.rotation.y = q.ry; poseSit(p); });
  if (t > d * 0.45) say(mabuta, t, d * 0.45, CX + s.x + 0.2, 1.75, s.z + 0.3, 0.55);
  setHud('泣き声が10倍', '1週間後', 1);
  look(CX + s.x + 1.4, 1.75, s.z + 1.9, CX + s.x, 1.15, s.z, 50);
  return S;
}
function sDemo(t, d) { // でも、10倍で聞こえたのは、夫だけじゃなかった
  reset(); lift(150); S.background.set('#2a2838'); GIBO.visible = true; GIBO.position.set(DX, 0, -1.0); GIBO.rotation.y = 0.2; GIBO.userData.head.rotation.x = 0.2;
  const u = ease(clamp(t / d)); look(DX + lerp(1.6, 1.0, u), 1.7, lerp(2.4, 1.9, u), DX, 1.3, -1.0, 50);
  return S;
}
function sGibo(t, d) { // うちの子は夜泣きしなかった と言っていた義母の家にも、泣き声が10倍で届く
  reset(); lift(150); S.background.set('#2a2838'); GIBO.visible = true; GIBO.position.set(DX, 0, -1.0); GIBO.rotation.y = 0.2;
  if (t < d * 0.5) say(uchinoko, t, 0.1, DX + 0.1, 2.1, -0.9, 1.2);
  else { say(METER2, t, d * 0.5, DX + 0.1, 2.3, -0.9, 0.85); sweatG.userData.set(1, t); GIBO.userData.arms[0].rotation.set(-2.75, 0, 0.32); GIBO.userData.arms[1].rotation.set(-2.75, 0, -0.32); }
  look(DX + 0.8, 1.7, 2.2, DX, 1.35, -1.0, 50);
  return S;
}
function sDenwa(t, d) { // 義母が、夜中に初めて、嫁に電話して あやし方を聞く
  reset(); lift(150); S.background.set('#2a2838'); GIBO.visible = true; GIBO.position.set(DX, 0, -1.0); GIBO.rotation.y = 0.2; GIBO.userData.arms[1].rotation.set(-1.55, 0, 0.3); const v = handPos(GIBO); PH.visible = true; PH.position.copy(v); GIBO.userData.head.rotation.x = 0.15;
  if (t > d * 0.35) say(ayashi, t, d * 0.35, DX + 0.1, 2.2, -0.9, 0.95);
  look(DX + 0.8, 1.7, 2.2, DX, 1.35, -1.0, 50);
  return S;
}
function sKonya(t, d) { // 2週間後。夫が、妻に 今夜は俺が起きる と言う
  reset(); lift(120); NLAMP.intensity = 2.4; OTTO.visible = true; OTTO.position.set(0.5, 0, -0.3); OTTO.rotation.y = -0.7; TSUMA.visible = true; TSUMA.position.set(-0.6, 0, -0.5); TSUMA.rotation.y = 0.6;
  if (t > d * 0.35) say(konya, t, d * 0.35, 0.3, 2.3, -0.3, 0.95);
  setHud('泣き声が10倍', '2週間後', 1);
  look(0.0, 1.75, 2.9, -0.05, 1.35, -0.4, 50);
  return S;
}
function sAsamade(t, d) { // 妻は、久しぶりに朝まで眠る
  reset(); lift(120); S.background.set('#e8dcc8'); hemi.intensity = 1.3; ALARM.userData.set('7:00', '#7fe08a');
  TSUMA.visible = true; TSUMA.rotation.set(-Math.PI / 2, 0, 0); TSUMA.position.set(-0.45, 0.76, 0.95); COVER.visible = true; COVER.position.set(-0.45, 0.82, 0.3);
  if (t > d * 0.4) say(asamade, t, d * 0.4, -0.4, 1.6, -0.8, 0.55);
  look(1.4, 2.2, 1.0, -0.3, 1.0, -0.6, 50);
  return S;
}
function sKekka(t, d) { // 結果：泣き声が10倍で聞こえて、夫が知ったのは、夜泣きは毎晩だったということと、妻が毎晩ひとりで起きていたということだった
  reset(); lift(120); ALARM.userData.set('3:00', '#ff5a4a'); OTTO.visible = true; OTTO.position.set(-0.2, 0, -0.2); OTTO.rotation.y = 0.3; holdBaby(OTTO); OTTO.userData.head.rotation.x = 0.3;
  setTop('結果：夜泣きは', '毎晩だった', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.7, 0.9, u), 1.7, lerp(2.0, 2.7, u), -0.1, 1.2, -0.4, 50);
  return S;
}
function sKotowari(t, d) { // 俺は明日仕事だから は、事情の説明じゃなく、夜中の当番を、妻に毎晩まわすための、ことわり書きだったのかもしれない
  reset(); lift(120); tsumaBaby(); ALARM.userData.set('2:00', '#ff5a4a'); ottoBed(0);
  if (t > d * 0.3) say(NOTE, t, d * 0.3, 0.1, 1.55, -1.3, 1.0);
  if (t > d * 0.68) say(kotowari, t, d * 0.68, 0.1, 2.15, -1.3, 0.75);
  look(0.3, 2.0, 2.6, -0.1, 1.2, -0.9, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); tsumaBaby(); ALARM.userData.set('2:00', '#ff5a4a'); ottoBed(1); say(METER, t, -1, 0.2, 2.55, -1.0, 0.85); hookCam(0); return S; }

const NARR = { '赤ちゃん': 'あかちゃん', '抱いた': 'だいた', '妻': 'つま', '横': 'よこ', '夫': 'おっと', '布団': 'ふとん', '固まる': 'かたまる', '妻たち': 'つまたち', '不満': 'ふまん', '夜泣き': 'よなき', '俺': 'おれ', '明日': 'あした', '仕事': 'しごと', '1夜目': 'いちやめ', '泣き声': 'なきごえ', '3回': 'さんかい', '起きる': 'おきる', '3夜目': 'さんやめ', '温度': 'おんど', '手首': 'てくび', '確かめる': 'たしかめる', '1週間後': 'いっしゅうかんご', '会社': 'かいしゃ', '会議': 'かいぎ', '指': 'ゆび', '押し上げる': 'おしあげる', '10倍': 'じゅうばい', '聞こえた': 'きこえた', 'うちの子': 'うちのこ', '言っていた': 'いっていた', '義母': 'ぎぼ', '家': 'いえ', '届く': 'とどく', '夜中': 'よなか', '初めて': 'はじめて', '嫁': 'よめ', '電話': 'でんわ', '聞く': 'きく', '2週間後': 'にしゅうかんご', '今夜': 'こんや', '言う': 'いう', '久しぶり': 'ひさしぶり', '朝': 'あさ', '眠る': 'ねむる', '結果：': '結果、', '知った': 'しった', '毎晩': 'まいばん', '起きていた': 'おきていた', '事情': 'じじょう', '説明': 'せつめい', '当番': 'とうばん', '書き': 'がき' };
const P = planTimes([
  ['赤ちゃんを抱いた妻の横で、', (t, d) => sKatamaru(t, 2 * d)],
  ['夫が布団をはねのけたまま<br>固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['妻たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['夜泣きのたびに、<br>俺は明日仕事だから。', (t, d) => sFuman(t + d, 2 * d)],
  ['1夜目。夫が、<br>泣き声で3回起きる。', sNight1],
  ['3夜目。夫が、ミルクの温度を、<br>手首で確かめる。', sNight3],
  ['1週間後。夫が、会社の会議で、<br>まぶたを指で押し上げる。', sWeek1],
  ['でも、10倍で聞こえたのは、<br>夫だけじゃなかった。', sDemo],
  ['うちの子は夜泣きしなかった と<br>言っていた義母の家にも、', (t, d) => sGibo(t, 2 * d)],
  ['泣き声が10倍で届く。', (t, d) => sGibo(t + d, 2 * d)],
  ['義母が、夜中に初めて、<br>嫁に電話して あやし方を聞く。', sDenwa],
  ['2週間後。夫が、妻に<br>今夜は俺が起きる と言う。', sKonya],
  ['妻は、久しぶりに<br>朝まで眠る。', sAsamade],
  ['結果：泣き声が10倍で聞こえて、<br>夫が知ったのは、', (t, d) => sKekka(t, 3 * d)],
  ['夜泣きは毎晩だったということと、', (t, d) => sKekka(t + d, 3 * d)],
  ['妻が毎晩ひとりで<br>起きていたということだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['俺は明日仕事だから は、<br>事情の説明じゃなく、', (t, d) => sKotowari(t, 3 * d)],
  ['夜中の当番を、<br>妻に毎晩まわすための、', (t, d) => sKotowari(t + d, 3 * d)],
  ['ことわり書き<br>だったのかもしれない。', (t, d) => sKotowari(t + 2 * d, 3 * d)],
  ['夜泣き、どっちが起きてた？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0769',
    v2: true,
    tt: 'main',
    hookLine: '夜中の寝室で、寝たふりの夫の耳もとに 泣き声×10 のメーターがドンと出て、夫が飛び起きる。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも夜泣きで起きない夫に、泣き声が10倍で聞こえたら？',
    titleHtml: 'もしも夜泣きで<br>起きない夫に、<br>泣き声が10倍で<br>聞こえたら？',
    mood: 'tension', seed: 769, hits: [TP, P.at(9), P.at(14)], risers: [P.at(7)], impacts: [P.at(9, 0.2), P.at(14, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.2), 'alarm'], [P.at(4, 1.2), 'alarm'], [P.at(6, 0.4), 'meter', 0.4], [P.at(9, 0.2), 'alarm'], [P.at(12, 0.3), 'bubble'], [P.at(17, 0.3), 'whoosh']],
    narr: NARR,
    ask: '夜泣き、どっちが起きてた？',
    caption: 'もしも夜泣きで起きない夫に、泣き声が10倍で聞こえたら？\n\n赤ちゃんを抱いた妻の横で、夫が布団をはねのけたまま固まる。\n妻たちの不満から。夜泣きのたびに、俺は明日仕事だから。\n1夜目。夫が、泣き声で3回起きる。\n3夜目。夫が、ミルクの温度を、手首で確かめる。\n1週間後。夫が、会社の会議で、まぶたを指で押し上げる。\nでも、10倍で聞こえたのは、夫だけじゃなかった。\nうちの子は夜泣きしなかった と言っていた義母の家にも、泣き声が10倍で届く。\n義母が、夜中に初めて、嫁に電話して あやし方を聞く。\n2週間後。夫が、妻に 今夜は俺が起きる と言う。\n妻は、久しぶりに朝まで眠る。\n\n結果：泣き声が10倍で聞こえて、夫が知ったのは、夜泣きは毎晩だったということと、妻が毎晩ひとりで起きていたということだった。\n俺は明日仕事だから は、事情の説明じゃなく、夜中の当番を、妻に毎晩まわすための、ことわり書きだったのかもしれない。\n\n夜泣き、どっちが起きてた？ コメントで教えて。\n\n※登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '夜泣き', '育児', '男と女のもしも'],
    endStats: [['夜泣きは', '毎晩だった', 'もしもの結果'], ['起きていたのは', '妻ひとり', 'もしもの結果'], ['俺は明日仕事だから の正体', 'ことわり書き', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
