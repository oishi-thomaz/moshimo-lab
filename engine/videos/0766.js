import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeBed, makeAlarm } from '../scenes/home.js';

// もしもスヌーズ5回の人が、毎朝カーテンを開けたら？（人体の限界・台本 S174）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。朝が弱い が口ぐせで、毎朝5回鳴るスヌーズで同居人を先に起こしてしまう会社員の回（冬の朝の季節）
// 数字（一次資料で確認・2026/12/01）：厚生労働省の健康情報サイト（kennet.mhlw.go.jp）の睡眠の解説書 良い目覚めは良い眠りから（guide-sleep.pdf）：
//   朝日を浴び、日中は明るく、夜は暗い環境を心がけることで体内時計が整いやすくなります。朝はカーテンを開け、室内に光を取り入れましょう。
//   夜は室内照明を弱くして光の量を減らし、できるだけ暗い環境で眠りましょう
// 数字は使わない（5回・2回・3週間は筋の中の数。何分早く起きられる などの数字は出さない）。実在の目覚まし・アプリ・ロゴは出さない。同居人は笑わない（起こされる側）

const GOLD = '#ffd27a', SUN = '#ffe8a0';
const { S, flat, room, hemi } = makeSet({ bg: '#2a2838', ground: '#8a7a6a' }); hemi.intensity = 0.7;
const ME = makeMan({ shirt: '#8ab0d8', pants: '#8ab0d8', hair: '#2a211c' }); S.add(ME); const sweatM = makeSweat(); ME.userData.head.add(sweatM);
const DOUKYO = makeWoman({ shirt: '#c8a0d8', pants: '#c8a0d8', hair: '#3a2620' }); S.add(DOUKYO); const sweatD = makeSweat(); DOUKYO.userData.head.add(sweatD);
const COVER = box(1.4, 0.14, 1.25, mat('#5d7fb3')); S.add(COVER);
const COVER2 = box(1.4, 0.14, 1.25, mat('#b88ab8')); S.add(COVER2);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; } // 最初の1回だけ（毎コマ決め直すとチラつく）

// ---------- A：会社員の寝室（原点） ----------
room({ x: 0, w: 7, d: 5, h: 3.0, wall: '#ece4d6', floor: '#a8865e' });
const BED = makeBed({ blanket: '#7a98c8' }); BED.position.set(0, 0, -1.0); S.add(BED);
const WIN = box(1.6, 1.3, 0.05, new THREE.MeshBasicMaterial({ color: '#2a3048' })); WIN.position.set(1.9, 1.7, -2.42); S.add(WIN);
const CUR = [-1, 1].map(s => { const c = box(0.45, 1.55, 0.06, mat('#c8a46a')); c.position.set(1.9 + s * 0.85, 1.65, -2.36); S.add(c); return c; });
const RAIL = box(2.3, 0.05, 0.08, mat('#8a6a4a')); RAIL.position.set(1.9, 2.47, -2.34); S.add(RAIL);
const BEAM = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.02, 3.2), new THREE.MeshBasicMaterial({ color: SUN, transparent: true, opacity: 0, depthWrite: false })); BEAM.position.set(1.4, 0.02, -0.9); BEAM.rotation.y = 0.35; BEAM.renderOrder = -0.7; S.add(BEAM);
const NSTAND = box(0.5, 0.55, 0.45, mat('#9a7a58')); NSTAND.position.set(-1.1, 0.275, -1.9); S.add(NSTAND);
const ALARM = makeAlarm(); ALARM.position.set(-1.1, 0.55, -1.9); ALARM.scale.setScalar(0.5); S.add(ALARM);
// カーテンのひも（引き手つき）
function makeCord(r = 0.012, tr = 0.04) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.9, 6), mat('#f4f0e8')); c.position.y = -0.45; g.add(c); const t = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr * 0.6, tr * 3, 10), mat('#e8a03a')); t.position.y = -0.95; g.add(t); return g; }
const CORD = makeCord(0.022, 0.07); S.add(CORD);
const HAND = new THREE.Group(); { const h = box(0.14, 0.1, 0.16, mat('#f1c9a5')); HAND.add(h); const f = box(0.14, 0.035, 0.04, mat('#f1c9a5')); f.position.set(-0.13, 0.02, -0.02); HAND.add(f); const s = box(0.16, 0.14, 0.24, mat('#8ab0d8')); s.position.set(0.2, 0, 0); HAND.add(s); } S.add(HAND); // 目覚ましが変わったひも
const CORD_W = makeCord(); CORD_W.position.set(1.0, 2.42, -2.3); S.add(CORD_W); // 窓のひも
const snooze = label('スヌーズ 5回目', { w: 900, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.0 }); S.add(snooze);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.42 }); S.add(pa);
const mabushii = label('まぶしい', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,232,160,.98)', sx: 0.75 }); S.add(mabushii);
const nikai = label('スヌーズ 5回 → 2回', { w: 1000, size: 96, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.15 }); S.add(nikai);
const saki = label('目覚ましより 先に', { w: 900, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.05 }); S.add(saki);
const yowai = label('朝が弱いから…', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(yowai);
const kuchiguse = label('口ぐせ', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(kuchiguse);

// ---------- B：同居人の部屋（x=50） ----------
const BX = 50;
room({ x: BX, w: 7, d: 5, h: 3.0, wall: '#e0d8e8', floor: '#9a8468' });
const BED2 = makeBed({ blanket: '#b88ab8' }); BED2.position.set(BX, 0, -1.0); S.add(BED2);
const WALLN = label('ピピピ ×5', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.9 }); S.add(WALLN);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const sakini = label('こっちが 先に起きる', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.15 }); S.add(sakini);

// ---------- C：国の解説（x=100） ----------
const CX = 100;
flat(30, 20, '#2c3446', CX, -2);
const BACKC = box(18, 10, 0.2, mat('#242a3a')); BACKC.position.set(CX, 5, -5); S.add(BACKC);
const BOOK = new THREE.Group(); { const c = box(1.6, 2.1, 0.08, mat('#f4f4f0')); BOOK.add(c); const h = box(1.6, 0.36, 0.09, mat('#3a7fd0')); h.position.y = 0.87; BOOK.add(h); for (let i = 0; i < 6; i++) { const l = box(1.2, 0.05, 0.09, mat('#c8ccd4')); l.position.y = 0.45 - i * 0.22; BOOK.add(l); } } BOOK.position.set(CX, 2.0, -1); S.add(BOOK);
const kousei = label('厚生労働省 睡眠の解説', { w: 1100, size: 88, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.8 }); S.add(kousei);
const ROWS = [['朝日を浴びる', 'rgba(255,190,90,.97)'], ['昼は明るく', 'rgba(230,170,60,.97)'], ['夜は暗く', 'rgba(70,80,130,.97)'], ['体内時計が 整いやすい', 'rgba(60,150,90,.97)']].map(([s, c]) => { const l = label(s, { w: 1000, size: 92, color: '#fff', bg: c, sx: 1.4 }); S.add(l); return l; });
const ROWS2 = [['朝：カーテンを開けて 光を入れる', 'rgba(255,190,90,.97)'], ['夜：明かりを弱く 暗くして眠る', 'rgba(70,80,130,.97)']].map(([s, c]) => { const l = label(s, { w: 1300, size: 84, color: '#fff', bg: c, sx: 1.9 }); S.add(l); return l; });

const LABELS = [snooze, pa, mabushii, nikai, saki, yowai, kuchiguse, WALLN, katamaru, sakini, kousei, ...ROWS, ...ROWS2];
const PEOPLE = [ME, DOUKYO];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); sweatD.userData.set(0);
  COVER.visible = false; COVER2.visible = false; CORD.visible = false; HAND.visible = false; ALARM.visible = true; ALARM.scale.setScalar(0.5); BOOK.visible = false; light(0); curtain(0);
}
function curtain(k) { CUR.forEach((c, i) => { c.position.x = 1.9 + (i ? 1 : -1) * lerp(0.4, 0.95, k); c.scale.x = lerp(2.0, 0.6, k); }); CORD_W.position.x = lerp(1.0, 0.85, k); }
function light(k) { S.background.set(new THREE.Color('#2a2838').lerp(new THREE.Color('#f4ead8'), k)); hemi.intensity = lerp(0.7, 1.45, k); WIN.material.color.set(new THREE.Color('#2a3048').lerp(new THREE.Color('#fff4d0'), k)); BEAM.material.opacity = 0.35 * k; }
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function lieOn(p, cover, bx = 0) { p.visible = true; p.rotation.set(-Math.PI / 2, 0, 0); p.position.set(bx, 0.76, 0.95); cover.visible = true; cover.position.set(bx, 0.93, 0.42); }
function reach(k = 1) { ME.userData.arms[0].rotation.set(0, 0, -1.2 * k); }
function hookCam(u = 0) { look(lerp(-0.35, -0.45, u), 1.5, lerp(0.2, 0.05, u), -1.0, 1.25, -1.75, 50); }
function shot0(t) { // 0秒＝サムネ：朝6時、5回目のスヌーズを押そうとした会社員の指の先で、目覚ましがパッとカーテンのひもに変わる
  reset(); lift(0); light(0.18); lieOn(ME, COVER); reach(1); ALARM.userData.set('6:00', '#ff5a4a'); ALARM.scale.setScalar(0.6);
  const on = t > TP; ALARM.visible = !on;
  say(snooze, t, -1, -0.95, 1.12, -1.75, 0.55); HAND.visible = true; HAND.position.set(-0.62 + (on ? 0.04 : 0), 0.78, -1.72);
  if (on) { CORD.visible = true; CORD.position.set(-1.1, 1.55, -1.9); CORD.scale.setScalar(easeOut(clamp((t - TP) / 0.25))); sparkA.init([[-1.1, 0.8, -1.9]], 0.4, 0.5); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(pa, t, TP, -0.55, 1.05, -1.6, 0.3); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function doukyo() { DOUKYO.visible = true; DOUKYO.position.set(BX + 0.0, 0.5, -1.25); poseSit(DOUKYO); DOUKYO.position.y = 0.2; DOUKYO.userData.legs.forEach(l => l.rotation.x = -Math.PI / 2); COVER2.visible = true; COVER2.position.set(BX, 0.8, -0.2); DOUKYO.userData.arms[0].rotation.set(-2.75, 0, 0.32); DOUKYO.userData.arms[1].rotation.set(-2.75, 0, -0.32); }
function sKatamaru(t, d) { // 隣の部屋で起こされ続けてきた同居人が、耳をふさいだまま固まる
  reset(); lift(120); S.background.set('#2a2838'); doukyo(); sweatD.userData.set(clamp(t / d * 2), t);
  say(WALLN, t, 0.1, BX - 1.4, 2.2, -2.4, 0.8);
  if (t > d * 0.5) say(katamaru, t, d * 0.5, BX + 0.5, 1.95, -1.2, 0.32);
  const u = ease(clamp(t / d)); look(BX + lerp(0.9, 0.7, u), 1.6, lerp(1.6, 1.4, u), BX, 1.15, -1.2, 50);
  return S;
}
function sFuman(t, d) { // 同居人の不満から。毎朝、5回鳴るアラームで、こっちが先に起きる
  reset(); lift(120); S.background.set('#2a2838'); doukyo(); DOUKYO.userData.arms.forEach(a => a.rotation.set(-0.3, 0, 0)); DOUKYO.userData.head.rotation.x = 0.2;
  say(WALLN, t, 0.1, BX - 1.0, 2.2, -2.4, 0.8);
  if (t > d * 0.5) say(sakini, t, d * 0.5, BX, 2.0, -1.2, 1.0);
  look(BX + 0.8, 1.7, 1.9, BX, 1.2, -1.2, 50);
  return S;
}
function bedCam(u = 0) { look(lerp(1.9, 1.75, u), lerp(2.25, 2.15, u), lerp(0.9, 0.75, u), 0.0, 1.32, -0.55, 50); }
function sDay1(t, d) { // 1日目。ひもを引くと、まぶしい朝の光。会社員が、布団の中で顔をしかめる
  reset(); lift(120); const k = ease(clamp((t - d * 0.12) / (d * 0.18))); curtain(k); light(k); ALARM.userData.set('6:00', '#ff5a4a');
  if (t < d * 0.4) { ME.visible = true; ME.position.set(0.95, 0, -1.6); ME.rotation.y = Math.PI; ME.userData.arms[1].rotation.set(-2.4 + k * 0.6, 0, 0); look(-0.4, 1.7, 1.6, 1.4, 1.5, -2.0, 50); }
  else { lieOn(ME, COVER); ME.userData.head.rotation.y = 0.3; sweatM.userData.set(0.6, t); say(mabushii, t, d * 0.55, -0.1, 1.55, -0.8, 0.7); bedCam(0.5); }
  setHud('起きてすぐ カーテン', '1日目', 1);
  return S;
}
function sWeek1(t, d) { // 1週間後。スヌーズが、5回から2回に減る
  reset(); lift(120); light(0.5); curtain(0.6); lieOn(ME, COVER); reach(0.6); ALARM.userData.set('2回', '#7fe08a');
  if (t > d * 0.35) say(nikai, t, d * 0.35, -0.8, 1.45, -1.7, 0.9);
  setHud('起きてすぐ カーテン', '1週間後', 1);
  hookCam(0.5);
  return S;
}
function sWeek3(t, d) { // 3週間後。目覚ましより先に、会社員が自分でカーテンを開ける
  reset(); lift(120); const k = ease(clamp((t - d * 0.45) / (d * 0.3))); curtain(k); light(0.15 + 0.85 * k); ALARM.userData.set('5:58', '#ff5a4a');
  ME.visible = true; ME.position.set(1.9, 0, -1.6); ME.rotation.y = Math.PI; ME.userData.arms[0].rotation.set(-2.0, 0, -0.5 * k); ME.userData.arms[1].rotation.set(-2.0, 0, 0.5 * k);
  if (t > d * 0.55) say(saki, t, d * 0.55, 0.6, 2.35, -1.6, 0.9);
  setHud('起きてすぐ カーテン', '3週間後', 1);
  look(-0.6, 1.7, 1.9, 1.0, 1.4, -1.9, 50);
  return S;
}
function sNaze(t, d) { // でも、なぜカーテンなのか
  reset(); lift(120); light(0.2); curtain(0.1); const u = ease(clamp(t / d));
  look(lerp(0.6, 1.3, u), 1.7, lerp(0.8, -0.4, u), 1.9, 1.7, -2.4, 50);
  return S;
}
function dataBg() { S.background.set('#242a3a'); hemi.intensity = 1.2; }
function dataCam() { look(CX, 2.3, 4.6, CX, 2.2, -1, 50); }
function sKuni(t, d) { // 国の健康サイトの睡眠の解説に、こう書いてある（厚生労働省）
  reset(); lift(220); dataBg(); BOOK.visible = true; BOOK.rotation.y = (1 - easeOut(clamp(t / 0.8))) * 0.6;
  say(kousei, t, 0.3, CX, 3.15, -0.6, 1.8);
  dataCam();
  return S;
}
function rows(t, t0s) { ROWS.forEach((l, i) => { if (t0s[i] == null) return; say(l, t, t0s[i], CX, 2.8 - i * 0.5, -0.5, i === 3 ? 1.6 : 1.3); }); }
function sAsahi(t, d) { // 朝日を浴びて、昼は明るく、夜は暗く。それで体内時計が整いやすくなる
  reset(); lift(240); dataBg(); say(kousei, t, -1, CX, 3.15, -0.6, 1.8);
  rows(t, [0.2, d * 0.2, d * 0.35, d * 0.6]);
  dataCam();
  return S;
}
function sAsaYoru(t, d) { // 朝はカーテンを開けて、部屋に光を入れる。夜は部屋の明かりを弱くして、暗いところで眠る
  reset(); lift(240); dataBg(); say(kousei, t, -1, CX, 3.15, -0.6, 1.8);
  say(ROWS2[0], t, 0.2, CX, 2.6, -0.5, 1.9); if (t > d * 0.5) say(ROWS2[1], t, d * 0.5, CX, 1.95, -0.5, 1.9);
  setTop('厚生労働省の睡眠の解説', t < d * 0.5 ? '朝はカーテンを開ける' : '夜は暗くして眠る', fade(t, 0.3, d, 0.25), t < d * 0.5 ? GOLD : '#9ab0f0');
  dataCam();
  return S;
}
function sKekka(t, d) { // 結果：起きてすぐカーテンを開けたら、スヌーズが減った。変えたのは目覚ましじゃなく、朝の光だった
  reset(); lift(120); curtain(1); light(1); ALARM.userData.set('6:00', '#7fe08a'); ME.visible = true; ME.position.set(1.4, 0, -1.4); ME.rotation.y = 0.3; ME.userData.arms[0].rotation.set(0, 0, -2.6); ME.userData.arms[1].rotation.set(0, 0, 2.6);
  setTop('結果：変えたのは', '朝の光', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(-0.2, -0.5, u), 1.75, lerp(1.8, 2.3, u), 1.1, 1.35, -1.6, 50);
  return S;
}
function sKuchiguse(t, d) { // 朝が弱い は、体質の話じゃなく、暗い部屋のまま、目覚ましに起こしてもらう毎日の、口ぐせだったのかもしれない
  reset(); lift(120); lieOn(ME, COVER); reach(0.7); ALARM.userData.set('6:00', '#ff5a4a');
  say(yowai, t, 0.15, -0.1, 1.6, -0.8, 0.9);
  if (t > d * 0.68) say(kuchiguse, t, d * 0.68, -0.8, 1.2, -1.7, 0.55);
  bedCam(0.3);
  return S;
}
function sAsk(t) { reset(); lift(0); light(0.18); lieOn(ME, COVER); reach(1); ALARM.userData.set('6:00', '#ff5a4a'); ALARM.scale.setScalar(0.6); HAND.visible = true; HAND.position.set(-0.62, 0.78, -1.72); say(snooze, t, -1, -0.95, 1.12, -1.75, 0.55); look(-0.2, 1.5, 0.2, -0.85, 0.85, -1.75, 50); return S; }

const NARR = { '隣': 'となり', '部屋': 'へや', '起こされ': 'おこされ', '続けてきた': 'つづけてきた', '同居人': 'どうきょにん', '耳': 'みみ', '固まる': 'かたまる', '不満': 'ふまん', '毎朝': 'まいあさ', '5回': 'ごかい', '鳴る': 'なる', '先に': 'さきに', '起きる': 'おきる', '1日目': 'いちにちめ', '引く': 'ひく', '朝': 'あさ', '光': 'ひかり', '会社員': 'かいしゃいん', '布団': 'ふとん', '中': 'なか', '顔': 'かお', '1週間後': 'いっしゅうかんご', '2回': 'にかい', '減る': 'へる', '3週間後': 'さんしゅうかんご', '目覚まし': 'めざまし', '自分': 'じぶん', '開ける': 'あける', '国': 'くに', '健康': 'けんこう', '睡眠': 'すいみん', '解説': 'かいせつ', '書いてある': 'かいてある', '朝日': 'あさひ', '浴びて': 'あびて', '昼': 'ひる', '明るく': 'あかるく', '夜': 'よる', '暗く': 'くらく', '体内時計': 'たいないどけい', '整い': 'ととのい', '開けて': 'あけて', '入れる': 'いれる', '明かり': 'あかり', '弱く': 'よわく', '暗い': 'くらい', '眠る': 'ねむる', '結果：': '結果、', '開けたら': 'あけたら', '減った': 'へった', '変えた': 'かえた', '弱い': 'よわい', '体質': 'たいしつ', '話': 'はなし', '毎日': 'まいにち', '口ぐせ': 'くちぐせ', '何回': 'なんかい', '押す': 'おす' };
const P = planTimes([
  ['隣の部屋で<br>起こされ続けてきた同居人が、', (t, d) => sKatamaru(t, 2 * d)],
  ['耳をふさいだまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['同居人の不満から。毎朝、<br>5回鳴るアラームで、', (t, d) => sFuman(t, 2 * d)],
  ['こっちが先に起きる。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。ひもを引くと、<br>まぶしい朝の光。', (t, d) => sDay1(t, 2 * d)],
  ['会社員が、布団の中で<br>顔をしかめる。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。スヌーズが、<br>5回から2回に減る。', sWeek1],
  ['3週間後。目覚ましより先に、', (t, d) => sWeek3(t, 2 * d)],
  ['会社員が自分で<br>カーテンを開ける。', (t, d) => sWeek3(t + d, 2 * d)],
  ['でも、なぜカーテンなのか。', sNaze],
  ['国の健康サイトの睡眠の解説に、<br>こう書いてある（厚生労働省）。', sKuni],
  ['朝日を浴びて、昼は明るく、<br>夜は暗く。', (t, d) => sAsahi(t, 2 * d)],
  ['それで体内時計が<br>整いやすくなる。', (t, d) => sAsahi(t + d, 2 * d)],
  ['朝はカーテンを開けて、<br>部屋に光を入れる。', (t, d) => sAsaYoru(t, 2 * d)],
  ['夜は部屋の明かりを弱くして、<br>暗いところで眠る。', (t, d) => sAsaYoru(t + d, 2 * d)],
  ['結果：起きてすぐ<br>カーテンを開けたら、', (t, d) => sKekka(t, 3 * d)],
  ['スヌーズが減った。', (t, d) => sKekka(t + d, 3 * d)],
  ['変えたのは目覚ましじゃなく、<br>朝の光だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['朝が弱い は、<br>体質の話じゃなく、', (t, d) => sKuchiguse(t, 3 * d)],
  ['暗い部屋のまま、<br>目覚ましに起こしてもらう', (t, d) => sKuchiguse(t + d, 3 * d)],
  ['毎日の、<br>口ぐせだったのかもしれない。', (t, d) => sKuchiguse(t + 2 * d, 3 * d)],
  ['スヌーズ、何回押す？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0766',
    v2: true,
    tt: 'main',
    hookLine: '朝6時、5回目のスヌーズを押そうとした会社員の指の先で、目覚ましがパッとカーテンのひもに変わる。',
    series: '人体の限界',
    hookType: 'H1',
    cat: '体・健康',
    title: 'もしもスヌーズ5回の人が、毎朝カーテンを開けたら？',
    titleHtml: 'もしも<br>スヌーズ5回の人が、<br>毎朝カーテンを<br>開けたら？',
    mood: 'calm', seed: 766, hits: [TP, P.at(12), P.at(16)], risers: [P.at(9)], impacts: [P.at(6, 0.4), P.at(13, 0.3), P.at(16, 0.1)],
    sfx: [[0.05, 'alarm'], [TP, 'poof'], [P.at(0, 0.2), 'alarm'], [P.at(2, 0.3), 'alarm'], [P.at(4, 0.4), 'whoosh'], [P.at(6, 0.3), 'alarm'], [P.at(8, 0.2), 'whoosh'], [P.at(15, 0.2), 'whoosh'], [P.at(19, 0.2), 'alarm']],
    narr: NARR,
    ask: 'スヌーズ、何回押す？',
    caption: 'もしもスヌーズ5回の人が、毎朝カーテンを開けたら？\n\n隣の部屋で起こされ続けてきた同居人が、耳をふさいだまま固まる。\n同居人の不満から。毎朝、5回鳴るアラームで、こっちが先に起きる。\n1日目。ひもを引くと、まぶしい朝の光。会社員が、布団の中で顔をしかめる。\n1週間後。スヌーズが、5回から2回に減る。\n3週間後。目覚ましより先に、会社員が自分でカーテンを開ける。\nでも、なぜカーテンなのか。\n国の健康サイトの睡眠の解説に、こう書いてある（厚生労働省）。\n朝日を浴びて、昼は明るく、夜は暗く。それで体内時計が整いやすくなる。\n朝はカーテンを開けて、部屋に光を入れる。\n夜は部屋の明かりを弱くして、暗いところで眠る。\n\n結果：起きてすぐカーテンを開けたら、スヌーズが減った。変えたのは目覚ましじゃなく、朝の光だった。\n朝が弱い は、体質の話じゃなく、暗い部屋のまま、目覚ましに起こしてもらう毎日の、口ぐせだったのかもしれない。\n\nスヌーズ、何回押す？ コメントで教えて。\n\n※登場する人物は架空です。5回・2回・3週間はこの回の描写です。眠れない・朝起きられない状態が続く人は医療機関に相談を\n出典：厚生労働省 健康情報サイト 睡眠の解説書 良い目覚めは良い眠りから（朝日を浴び、日中は明るく、夜は暗い環境を心がけることで体内時計が整いやすくなる。朝はカーテンを開け、室内に光を取り入れる。夜は室内照明を弱くし、できるだけ暗い環境で眠る）',
    hashtags: ['もしもラボ', 'もしも', 'スヌーズ', '朝活', '人体の限界'],
    endStats: [['朝', 'カーテンを開けて光を入れる', '厚生労働省・睡眠の解説'], ['夜', '明かりを弱く 暗くして眠る', '厚生労働省・睡眠の解説'], ['朝が弱い の正体', '口ぐせ', 'かもしれない']],
    sources: '出典：厚生労働省 健康情報サイト 睡眠の解説',
  },
});
