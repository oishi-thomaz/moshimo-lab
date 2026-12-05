import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeDeskIsland, poseClear, poseSit, posePoint, TABLE_Y } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしも 前にも言ったよね が、録音で確かめられたら？（大人の本音・台本 S184）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。一度も教えていないことを 前にも言ったよね と新人に言う30代の先輩の頭の上に、再生ボタンが出る回。
// 後半で メモを取らずに 聞いてません と言い張る新人 にも返す
// 数字は使わない（3日前・1か月は筋の中の数）。実在のアプリ・録音機器のロゴは出さない。人に黙って録音することをすすめる話にしない（もしもの世界で 言葉がその場で再生される だけ）
// 先輩の年齢や見た目をばかにしない（叩くのは 教えずに責めるふるまい）。新人は若い男性（若い女性は笑われる側にしない）

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#e4e7ec', ground: '#8a8f99' }); hemi.intensity = 1.3;
const SENPAI = makeSuit({ woman: true, jacket: '#4a4a6a', hair: '#3a2620' }); S.add(SENPAI); const sweatS = makeSweat(); SENPAI.userData.head.add(sweatS);
const SHINJIN = makeSuit({ jacket: '#3a4a5a', tie: '#6a8a3a' }); S.add(SHINJIN); const sweatN = makeSweat(); SHINJIN.userData.head.add(sweatN);
const SHINJIN2 = makeSuit({ jacket: '#5a4a3a', tie: '#3a6aa8', hair: '#4a3020' }); S.add(SHINJIN2);
const NOTE = new THREE.Group(); { const a = box(0.22, 0.02, 0.3, mat('#fbfaf5')); a.position.x = -0.11; a.rotation.z = 0.08; NOTE.add(a); const b = box(0.22, 0.02, 0.3, mat('#fbfaf5')); b.position.x = 0.11; b.rotation.z = -0.08; NOTE.add(b); const c = box(0.02, 0.025, 0.3, mat('#3a6aa8')); NOTE.add(c); } S.add(NOTE);
// 再生ボタン（頭の上に出る）と音の波
function makePlay() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshBasicMaterial({ color: '#d61e28' })); g.add(c); const r = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.26, 32), new THREE.MeshBasicMaterial({ color: '#ffffff' })); g.add(r); const sh = new THREE.Shape(); sh.moveTo(-0.07, -0.1); sh.lineTo(0.11, 0); sh.lineTo(-0.07, 0.1); sh.lineTo(-0.07, -0.1); const tri = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#ffffff' })); tri.position.z = 0.005; g.add(tri); const W = []; for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.2), new THREE.MeshBasicMaterial({ color: '#ffffff' })); b.position.set(0.36 + i * 0.06, 0, 0); g.add(b); W.push(b); } g.userData.wave = (t, on = 1) => W.forEach((b, i) => { b.visible = on > 0; b.scale.y = 0.3 + Math.abs(Math.sin(t * 9 + i * 1.3)) * 1.2 * on; }); return g; }
const PLAY = makePlay(); S.add(PLAY);
const PLAY2 = makePlay(); S.add(PLAY2);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：事務所（原点） ----------
room({ x: 0, w: 10, d: 8, h: 3.2, wall: '#e8eaee', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(0, 0, -1.6); S.add(DI);
const SEATS = DI.userData.seats;
const maenimo = label('前にも言ったよね', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(maenimo);
const pon = label('ポン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(pon);
const mikka = label('3日前の声', { w: 640, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.7 }); S.add(mikka);
const lunch = label('ランチどこ行く？', { w: 900, size: 96, color: '#3a3a3a', bg: 'rgba(230,236,244,.97)', sx: 0.95 }); S.add(lunch);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const osowatte = label('教わってない', { w: 800, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(osowatte);
const tekitou = label('適当にやっといて', { w: 900, size: 96, color: '#3a3a3a', bg: 'rgba(230,236,244,.97)', sx: 0.95 }); S.add(tekitou);
const betsu = label('教えた相手は 別の新人', { w: 1100, size: 90, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.2 }); S.add(betsu);
const kakunin = label('言ったか 自分で確認', { w: 1000, size: 92, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.1 }); S.add(kakunin);
const kiitemasen = label('聞いてません', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.85 }); S.add(kiitemasen);
const haihai = label('はい、はい（メモなし）', { w: 1100, size: 90, color: '#3a3a3a', bg: 'rgba(230,236,244,.97)', sx: 1.15 }); S.add(haihai);
const noteL = label('ノートを開いて 聞く', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(noteL);
const ryouhou = label('どちらも 減った', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.0 }); S.add(ryouhou);
const hoken = label('保険', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.45 }); S.add(hoken);
const NUM = ['1回目', '2回目', '3回目'].map(s => { const l = label(s, { w: 512, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.55 }); S.add(l); return l; });
const HOKENDOC = new THREE.Group(); { const c = box(0.42, 0.56, 0.01, mat('#fbfaf5')); HOKENDOC.add(c); const h = box(0.42, 0.1, 0.012, mat('#3a7fd0')); h.position.y = 0.23; HOKENDOC.add(h); for (let i = 0; i < 4; i++) { const l = box(0.3, 0.025, 0.012, mat('#c8ccd4')); l.position.y = 0.08 - i * 0.08; HOKENDOC.add(l); } } S.add(HOKENDOC);

const LABELS = [maenimo, pon, mikka, lunch, katamaru, osowatte, tekitou, betsu, kakunin, kiitemasen, haihai, noteL, ryouhou, hoken, ...NUM];
const PEOPLE = [SENPAI, SHINJIN, SHINJIN2];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatS.userData.set(0); sweatN.userData.set(0);
  PLAY.visible = false; PLAY2.visible = false; NOTE.visible = false; HOKENDOC.visible = false;
  S.background.set('#e4e7ec'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
// 先輩は立って、座っている新人の横から言う
const SX = -0.55, SZ = 0.15; // 先輩の立ち位置
const NS = SEATS[3]; const NX = NS.x, NZ = -1.6 + NS.z; // 新人の席（+z 側。机に向かう）
function scene(t, { point = 1, turn = 1 } = {}) {
  SENPAI.visible = true; SENPAI.position.set(SX, 0, SZ); SENPAI.rotation.y = 1.75; posePoint(SENPAI, point);
  SHINJIN.visible = true; SHINJIN.position.set(NX, 0, NZ); SHINJIN.rotation.y = Math.PI - 1.2 * turn; poseSit(SHINJIN);
}
function play(P, x, y, z, t, t0 = -1, sc = 1) { P.visible = true; P.position.set(x, y, z); P.lookAt(cam.position); const u = t0 < 0 ? 1 : easeOut(clamp((t - t0) / 0.25)); P.scale.setScalar(sc * u); P.userData.wave(t, u); }
function hookCam(u = 0) { look(lerp(-0.3, -0.2, u), 1.0, lerp(4.8, 4.5, u), 0.05, 1.65, -0.3, 50); }
function shot0(t) { // 0秒＝サムネ：新人に 前にも言ったよね と言った先輩の頭の上に、再生ボタンがポンと出て、録音が勝手に流れはじめる
  reset(); lift(0); scene(t); const on = t > TP;
  say(maenimo, t, -1, 0.35, 0.75, 0.3, 0.95);
  if (on) { play(PLAY, 0.0, 1.45, 0.3, t, TP, 0.8); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(pon, t, TP, -0.35, 1.85, 0.3, 0.32); sparkA.init([[0.0, 1.45, 0.3]], 0.4, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function officeCam(u = 0) { lift(0); look(lerp(-0.3, -0.1, u), 1.6, lerp(4.6, 4.3, u), 0.1, 1.25, -0.3, 50); }
function sKatamaru(t, d) { // 流れてきたのは、何も教えていない3日前の先輩の声。先輩が固まる
  reset(); lift(120); scene(t); play(PLAY, SX - 0.1, 2.3, SZ, t, -1, 0.8);
  if (t > 0.2) say(mikka, t, 0.2, SX - 0.9, 1.85, SZ + 0.3, 0.6);
  if (t > d * 0.3) say(lunch, t, d * 0.3, SX + 0.7, 2.55, SZ, 0.8);
  if (t > d * 0.7) { say(katamaru, t, d * 0.7, SX + 0.5, 2.1, SZ + 0.2, 0.3); sweatS.userData.set(1, t); }
  officeCam(ease(clamp(t / d)));
  return S;
}
function sFuman(t, d) { // 新人たちの不満から。教わってないことを、前にも言ったよね
  reset(); lift(120); scene(t, { point: 1, turn: 0.8 }); SHINJIN.userData.head.rotation.x = 0.3;
  if (t > 0.2) say(osowatte, t, 0.2, NX + 0.1, 2.1, NZ, 0.8);
  if (t > d * 0.5) say(maenimo, t, d * 0.5, SX - 0.3, 2.45, SZ, 0.9);
  officeCam(0.5);
  return S;
}
function sPlay(t, d, n) { // n回目の再生
  reset(); lift(120); scene(t, { point: 0.4 }); play(PLAY, SX - 0.1, 2.3, SZ, t, 0.2, 0.8);
  say(NUM[n], t, 0.1, SX - 0.9, 1.85, SZ + 0.3, 0.5);
  if (n === 0 && t > d * 0.35) say(tekitou, t, d * 0.35, SX + 0.7, 2.55, SZ, 0.85);
  if (n === 1) { SHINJIN2.visible = true; SHINJIN2.position.set(SX + 1.0, 0, SZ + 0.6); SHINJIN2.rotation.y = -1.2; if (t > d * 0.4) say(betsu, t, d * 0.4, SX + 0.8, 2.55, SZ, 1.0); sweatS.userData.set(0.8, t); }
  if (n === 2) { posePoint(SENPAI, 0); SENPAI.userData.arms[1].rotation.set(-2.6, 0, 0.2); SENPAI.userData.head.rotation.x = -0.25; if (t > d * 0.4) say(kakunin, t, d * 0.4, SX + 0.7, 2.55, SZ, 0.95); }
  officeCam(0.5);
  return S;
}
function sDakeja(t, d) { // でも、録音で確かめられたのは、先輩だけじゃなかった
  reset(); lift(120); scene(t, { point: 0 });
  const u = ease(clamp(t / d)); lift(0); look(lerp(-0.1, NX + 0.9, u), 1.55, lerp(4.3, NZ + 3.2, u), lerp(0.1, NX - 0.2, u), 1.3, NZ, 50);
  return S;
}
function shinjinCam() { lift(0); look(NX + 0.9, 1.5, NZ + 3.2, NX - 0.2, 1.3, NZ - 0.2, 50); }
function sKiitemasen(t, d) { // 聞いてません と言い張っていた新人の録音も、再生される
  reset(); lift(120); scene(t, { point: 0, turn: 1 }); SHINJIN.userData.arms[1].rotation.set(-0.8, 0, 0.3);
  say(kiitemasen, t, 0.15, NX - 0.25, 1.75, NZ + 0.4, 0.75);
  if (t > d * 0.5) { play(PLAY2, NX + 0.1, 1.95, NZ, t, d * 0.5, 0.65); sweatN.userData.set(1, t); }
  shinjinCam();
  return S;
}
function sHaihai(t, d) { // そこには、うなずきながら、メモを取らずに聞いている自分の声
  reset(); lift(120); scene(t, { point: 0, turn: 1 }); play(PLAY2, NX + 0.1, 1.95, NZ, t, -1, 0.65); SHINJIN.userData.head.rotation.x = Math.max(0, Math.sin(t * 5)) * 0.25; sweatN.userData.set(1, t);
  if (t > d * 0.25) say(haihai, t, d * 0.25, NX - 0.2, 2.3, NZ, 0.95);
  shinjinCam();
  return S;
}
function sNote(t, d) { // 新人は、その日から、ノートを開いて話を聞く
  reset(); lift(120); scene(t, { point: 0.6, turn: 1 }); SHINJIN.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0));
  NOTE.visible = true; NOTE.position.set(NX - 0.1, TABLE_Y + 0.06, NZ - 0.45); NOTE.rotation.y = 1.2 - 0.6;
  if (t > d * 0.4) say(noteL, t, d * 0.4, NX - 0.3, 2.3, NZ, 1.0);
  officeCam(0.7);
  return S;
}
function sRyouhou(t, d) { // 1か月後。職場から、前にも言ったよね と 聞いてません が、両方減る
  reset(); lift(120); scene(t, { point: 0.5, turn: 1 }); NOTE.visible = true; NOTE.position.set(NX - 0.1, TABLE_Y + 0.06, NZ - 0.45); SHINJIN.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0));
  const k = clamp((t - d * 0.3) / (d * 0.3));
  maenimo.position.set(SX - 0.6, 2.75, SZ); maenimo.visible = true; maenimo.scale.set(0.85 * maenimo.userData.fit * (1 - k * 0.6), 0.85 * maenimo.userData.fit * maenimo.userData.ar * (1 - k * 0.6), 1); maenimo.material.opacity = 1 - k * 0.7;
  kiitemasen.position.set(NX - 0.2, 2.35, NZ); kiitemasen.visible = true; kiitemasen.scale.set(0.75 * kiitemasen.userData.fit * (1 - k * 0.6), 0.75 * kiitemasen.userData.fit * kiitemasen.userData.ar * (1 - k * 0.6), 1); kiitemasen.material.opacity = 1 - k * 0.7;
  if (t > d * 0.65) say(ryouhou, t, d * 0.65, 0.0, 1.85, -0.3, 0.95);
  setHud('言葉が再生される職場', '1か月後', 1);
  officeCam(0.6);
  return S;
}
function sKekka(t, d) { // 結果：録音が残るようになって、減ったのは怒る声で、増えたのは、最初の1回をていねいに教える時間だった
  reset(); lift(120); scene(t, { point: 0.7, turn: 1 }); SENPAI.position.set(NX - 0.75, 0, NZ + 0.25); SENPAI.rotation.y = 1.8; SENPAI.rotation.x = 0.12; NOTE.visible = true; NOTE.position.set(NX - 0.1, TABLE_Y + 0.06, NZ - 0.45); SHINJIN.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0));
  setTop('結果：増えたのは', 'ていねいに教える時間', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); lift(0); look(NX - lerp(0.6, 0.8, u), 1.6, NZ + lerp(4.6, 5.2, u), NX - 0.5, 1.2, NZ - 0.2, 50);
  return S;
}
function sHoken(t, d) { // 前にも言ったよね は、確認じゃなく、教えたつもりの自分を、新人のせいにしておくための、保険だったのかもしれない
  reset(); lift(120); scene(t, { point: 1 });
  say(maenimo, t, 0.1, SX - 0.9, 0.95, SZ + 0.4, 0.8);
  if (t > d * 0.35) { SENPAI.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); SENPAI.userData.arms[0].localToWorld(v); SENPAI.userData.arms[0].rotation.set(-1.2, 0, 0); SENPAI.updateMatrixWorld(); const w = new THREE.Vector3(0, -0.66, 0.12); SENPAI.userData.arms[0].localToWorld(w); HOKENDOC.visible = true; HOKENDOC.position.copy(w); HOKENDOC.position.y += 0.2; HOKENDOC.lookAt(cam.position); HOKENDOC.scale.setScalar(easeOut(clamp((t - d * 0.35) / 0.3))); }
  if (t > d * 0.68) say(hoken, t, d * 0.68, SX - 0.55, 2.3, SZ + 0.3, 0.42);
  lift(0); look(-0.6, 1.5, 3.4, -0.3, 1.35, -0.1, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); scene(t); play(PLAY, 0.0, 1.45, 0.3, t, -1, 0.8); say(maenimo, t, -1, 0.35, 0.75, 0.3, 0.95); hookCam(0.6); return S; }

const NARR = { '流れて': 'ながれて', '何も': 'なにも', '教えていない': 'おしえていない', '3日前': 'みっかまえ', '先輩': 'せんぱい', '声': 'こえ', '固まる': 'かたまる', '新人たち': 'しんじんたち', '新人': 'しんじん', '不満': 'ふまん', '教わって': 'おそわって', '前にも': 'まえにも', '言った': 'いった', '1回目': 'いっかいめ', '再生': 'さいせい', '適当': 'てきとう', '言っていない': 'いっていない', '2回目': 'にかいめ', '教えた': 'おしえた', '相手': 'あいて', '別': 'べつ', '3回目': 'さんかいめ', '前': 'まえ', '自分': 'じぶん', '確かめる': 'たしかめる', '録音': 'ろくおん', '確かめられた': 'たしかめられた', '聞いてません': 'きいてません', '言い張っていた': 'いいはっていた', '再生される': 'さいせいされる', '取らずに': 'とらずに', '聞いている': 'きいている', '日': 'ひ', '開いて': 'ひらいて', '話': 'はなし', '聞く': 'きく', '1か月後': 'いっかげつご', '職場': 'しょくば', '両方': 'りょうほう', '減る': 'へる', '結果：': '結果、', '残る': 'のこる', '減った': 'へった', '怒る': 'おこる', '増えた': 'ふえた', '最初': 'さいしょ', '1回': 'いっかい', '時間': 'じかん', '確認': 'かくにん', '教えたつもり': 'おしえたつもり', '保険': 'ほけん', '言われた': 'いわれた' };
const P = planTimes([
  ['流れてきたのは、<br>何も教えていない', (t, d) => sKatamaru(t, 2 * d)],
  ['3日前の先輩の声。<br>先輩が固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['新人たちの不満から。<br>教わってないことを、', (t, d) => sFuman(t, 2 * d)],
  ['前にも言ったよね。', (t, d) => sFuman(t + d, 2 * d)],
  ['1回目。再生すると、先輩は<br>適当にやっといて', (t, d) => sPlay(t, 2 * d, 0)],
  ['としか言っていない。', (t, d) => sPlay(t + d, 2 * d, 0)],
  ['2回目。再生すると、先輩が<br>教えた相手は、別の新人だった。', (t, d) => sPlay(t, d, 1)],
  ['3回目。先輩は 前にも の前に、<br>言ったかどうかを', (t, d) => sPlay(t, 2 * d, 2)],
  ['自分で確かめるようになる。', (t, d) => sPlay(t + d, 2 * d, 2)],
  ['でも、録音で確かめられたのは、<br>先輩だけじゃなかった。', sDakeja],
  ['聞いてません と言い張っていた<br>新人の録音も、再生される。', sKiitemasen],
  ['そこには、うなずきながら、<br>メモを取らずに聞いている', (t, d) => sHaihai(t, 2 * d)],
  ['自分の声。', (t, d) => sHaihai(t + d, 2 * d)],
  ['新人は、その日から、<br>ノートを開いて話を聞く。', sNote],
  ['1か月後。職場から、<br>前にも言ったよね と', (t, d) => sRyouhou(t, 2 * d)],
  ['聞いてません が、両方減る。', (t, d) => sRyouhou(t + d, 2 * d)],
  ['結果：録音が残るようになって、', (t, d) => sKekka(t, 3 * d)],
  ['減ったのは怒る声で、<br>増えたのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['最初の1回をていねいに<br>教える時間だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['前にも言ったよね は、<br>確認じゃなく、', (t, d) => sHoken(t, 3 * d)],
  ['教えたつもりの自分を、<br>新人のせいにしておくための、', (t, d) => sHoken(t + d, 3 * d)],
  ['保険だったのかもしれない。', (t, d) => sHoken(t + 2 * d, 3 * d)],
  ['前にも言ったよね、<br>言われたことある？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0778',
    v2: true,
    tt: 'main',
    hookLine: '新人に 前にも言ったよね と言った先輩の頭の上に、再生ボタンがポンと出て、録音が勝手に流れはじめる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '仕事・職場',
    title: 'もしも 前にも言ったよね が、録音で確かめられたら？',
    titleHtml: 'もしも<br>前にも言ったよね<br>が、録音で<br>確かめられたら？',
    mood: 'mystery', seed: 778, hits: [TP, P.at(9), P.at(16)], risers: [P.at(9)], impacts: [P.at(6, 0.6), P.at(16, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.2), 'bubble'], [P.at(6, 0.2), 'bubble'], [P.at(10, 0.4), 'poof'], [P.at(13, 0.3), 'bubble']],
    narr: NARR,
    ask: '前にも言ったよね、言われたことある？',
    caption: 'もしも 前にも言ったよね が、録音で確かめられたら？\n\n流れてきたのは、何も教えていない3日前の先輩の声。先輩が固まる。\n新人たちの不満から。教わってないことを、前にも言ったよね。\n1回目。再生すると、先輩は 適当にやっといて としか言っていない。\n2回目。再生すると、先輩が教えた相手は、別の新人だった。\n3回目。先輩は 前にも の前に、言ったかどうかを自分で確かめるようになる。\nでも、録音で確かめられたのは、先輩だけじゃなかった。\n聞いてません と言い張っていた新人の録音も、再生される。\nそこには、うなずきながら、メモを取らずに聞いている自分の声。\n新人は、その日から、ノートを開いて話を聞く。\n1か月後。職場から、前にも言ったよね と 聞いてません が、両方減る。\n\n結果：録音が残るようになって、減ったのは怒る声で、増えたのは、最初の1回をていねいに教える時間だった。\n前にも言ったよね は、確認じゃなく、教えたつもりの自分を、新人のせいにしておくための、保険だったのかもしれない。\n\n前にも言ったよね、言われたことある？ コメントで教えて。\n\n※登場する人物は架空です。人の会話を無断で録音することをすすめるものではありません',
    hashtags: ['もしもラボ', 'もしも', '前にも言ったよね', '新人', '大人の本音'],
    endStats: [['減ったのは', '怒る声', 'もしもの設定'], ['増えたのは', 'ていねいに教える時間', ''], ['前にも言ったよね の正体', '保険', 'かもしれない']],
    sources: '※登場する人物は架空です',
  },
});
