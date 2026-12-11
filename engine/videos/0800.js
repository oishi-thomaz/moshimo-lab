import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, comma } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeBed, makeTable } from '../scenes/home.js';

// もしも1か月、毎晩きっちり7時間寝たら？（台本 S212・A 体が気持ちよく変わる1か月・STRATEGY.md 00000）
// 2026/12/11 ゆうと承認（投稿サーバーで ok）。夜中1時、スマホを見ていた会社員の頭の上に、残り7時間 の目覚ましがドンと出る
//  → 動画の再生ボタンがスッと消えて、部屋の電気がふっと暗くなる。
// 数字（一次資料で確認・2026/12/11）：Tamakoshi A ほか Sleep 2004;27(1):51-54（JACC研究。40〜79歳 104,010人・平均9.9年追跡。
//  死亡リスクが最も低いのは7時間、短くても長くても高い）、Ikehara S ほか Sleep 2009;32(3):295-301（98,634人。男女とも7時間で最も低いU字）。
//  観察研究なので画面に 観察研究 と出す。4時間・10時間は U字の両端の例として言うだけで、リスク比の数字は出さない（台の高さもイメージ）

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#1a2238', ground: '#3a3a44' });
const ME = makeMan({ shirt: '#7a8aa8', pants: '#4a5468', hair: '#1d1a19' }); S.add(ME);
const PHONE = new THREE.Group(); { const b = box(0.09, 0.17, 0.012, mat('#15161c')); PHONE.add(b); } S.add(PHONE);
const pc = document.createElement('canvas'); pc.width = 180; pc.height = 340; const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace;
const PSCR = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.155), new THREE.MeshBasicMaterial({ map: ptex })); PSCR.position.z = -0.007; PSCR.rotation.y = Math.PI; PHONE.add(PSCR);
let pKey = ''; function drawPhone(play) { const k = String(play); if (k === pKey) return; pKey = k; const g = pc.getContext('2d'); g.fillStyle = play ? '#3a6ab2' : '#050608'; g.fillRect(0, 0, 180, 340); if (play) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(65, 130); g.lineTo(125, 170); g.lineTo(65, 210); g.fill(); } ptex.needsUpdate = true; }
const phoneLight = new THREE.PointLight(0x8ab4ff, 0, 2.2, 1.5); S.add(phoneLight);

// ---------- A：寝室（原点） ----------
room({ x: 0, w: 7, d: 6, h: 3.0, wall: '#c8c4d8', floor: '#7a6a58' });
const BED = makeBed({ blanket: '#4a6aa8' }); BED.position.set(0, 0, -1.5); S.add(BED);
const STAND = box(0.5, 0.55, 0.45, mat('#8a6a4c')); STAND.position.set(1.15, 0.275, -2.4); S.add(STAND);
const CHARGER = box(0.12, 0.03, 0.2, mat('#e8e8ec')); CHARGER.position.set(1.15, 0.565, -2.35); S.add(CHARGER);
const WIN = box(1.4, 1.1, 0.05, new THREE.MeshBasicMaterial({ color: '#2a3458' })); WIN.position.set(-1.6, 1.8, -2.92); S.add(WIN);
const lampL = new THREE.PointLight(0xffd9a0, 10, 8, 1.3); lampL.position.set(0.8, 2.6, 0.5); S.add(lampL);
const ALARM = label('残り 7:00:00', { w: 900, size: 120, color: '#ff5a4a', bg: 'rgba(14,16,20,.97)', sx: 1.3 }); S.add(ALARM);
const don = label('ドン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.36 }); S.add(don);
const CLOCK = label('23:00', { w: 640, size: 130, color: '#9be86a', bg: 'rgba(14,16,20,.97)', sx: 0.7 }); S.add(CLOCK);
const nemurenai = label('眠れない…', { w: 640, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.8 }); S.add(nemurenai);
const sakini = label('目覚ましより 先に', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.1 }); S.add(sakini);
const seikai = label('7時間は 正解？', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(seikai);
const juuden = label('スマホは 充電器へ', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(juuden);
const kari = label('朝の自分から 借りてた', { w: 1000, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.25 }); S.add(kari);
const sparkA = makeSparkles(120, 0.06, 0xbfd8ff); S.add(sparkA.points); sparkA.init([[0.0, 1.2, -1.1]], 0.3, 0.5);

// ---------- B：会議室（x=120） ----------
const CX = 120;
room({ x: CX, w: 9, d: 7, h: 3.2, wall: '#e6e9ee', floor: '#7d8798' });
const TABLE = makeTable({ w: 3.2, d: 1.2, color: '#c9a77a' }); TABLE.position.set(CX, 0, -1.2); S.add(TABLE);
const BOARD = box(2.4, 1.2, 0.05, mat('#f8f8f6')); BOARD.position.set(CX, 1.9, -3.4); S.add(BOARD);
const MATES = [makeSuit({ jacket: '#5a5a6a', tie: '#3a8a5a', hair: '#4a3020' }), makeSuit({ woman: true, jacket: '#4a5a6a', hair: '#3a2620' }), makeSuit({ old: true, jacket: '#3a3f4e', tie: '#8a3a3a' })]; MATES.forEach(p => S.add(p));
const MESUIT = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); S.add(MESUIT);
const akubi = label('あくびが 出ない', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(akubi);
const gogo = label('午後3時', { w: 512, size: 110, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.6 }); S.add(gogo);

// ---------- C：研究（x=240）：人の群れと、睡眠時間の台 ----------
const DX = 240;
flat(40, 30, '#2c3446', DX, -4); const BACKD = box(24, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -14); S.add(BACKD);
const stD = new THREE.PointLight(0xffffff, 20, 22, 1.1); stD.position.set(DX, 4.5, 4); S.add(stD);
const CROWD = []; { const r = rng(12); for (let i = 0; i < 70; i++) { const w = r() < 0.5; const p = w ? makeWoman({ shirt: ['#a87ab0', '#7a9ac0', '#c8a070', '#8ab08a'][i % 4], hair: ['#3a2620', '#9a9a9a', '#1d1a19'][i % 3] }) : makeMan({ shirt: ['#2f4a7a', '#3f8f6b', '#8a7a5a', '#59606e'][i % 4], hair: ['#1d1a19', '#9a9a9a', '#6a4a2a'][i % 3], bald: r() < 0.3 }); p.position.set(DX - 6 + (i % 10) * 1.3 + (r() - 0.5) * 0.3, 0, -2 - Math.floor(i / 10) * 1.4); p.rotation.y = (r() - 0.5) * 0.5; S.add(p); CROWD.push(p); } }
const HOURS = [4, 5, 6, 7, 8, 9, 10]; const HH = [2.0, 1.6, 1.25, 1.0, 1.15, 1.45, 1.9]; // 台の高さはU字のイメージ（数字ではない）
const PEDS = HOURS.map((h, i) => { const b = box(0.62, 1, 0.5, mat('#8a92a2')); S.add(b); const l = label(h + '時間', { w: 384, size: 96, color: '#fff', bg: 'rgba(30,34,44,.94)', sx: 0.62 }); S.add(l); return { b, l, x: DX + (i - 3) * 0.82, h: HH[i] }; });
const hikui = label('いちばん 低い', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(155,232,106,.98)', sx: 0.95 }); S.add(hikui);
const UPS = PEDS.map(() => { const l = label('↑', { w: 192, h: 192, size: 120, color: '#fff', bg: 'rgba(214,60,50,.95)', sx: 0.28 }); S.add(l); return l; });
const yofukashi = label('夜ふかし', { w: 512, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.62 }); S.add(yofukashi);
const nedame = label('寝だめ', { w: 512, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.62 }); S.add(nedame);
const GREEN_M = mat('#4ab06a'), GRAY_M = PEDS[0].b.material, RED_M = mat('#c85a4a');

const LABELS = [ALARM, don, CLOCK, nemurenai, sakini, seikai, juuden, kari, akubi, gogo, hikui, yofukashi, nedame, ...UPS, ...PEDS.map(p => p.l)];
const PEOPLE = [ME, MESUIT, ...MATES];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; PHONE.visible = false; phoneLight.intensity = 0;
  CROWD.forEach(c => c.visible = false); PEDS.forEach(p => { p.b.visible = false; p.b.material = GRAY_M; });
  S.background.set('#1a2238'); S.fog.color.set('#1a2238'); hemi.intensity = 0.9; sun.intensity = 0.4; lampL.intensity = 10; WIN.material.color.set('#2a3458');
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
// 寝ている人：ベッドの上にあお向け（頭は枕の側）
function lying(sitUp = 0) { ME.visible = true; if (sitUp < 0.5) { ME.rotation.set(-Math.PI / 2 * (1 - sitUp * 2) * 1, 0, 0); ME.position.set(0, 0.72, -0.45); } else { ME.rotation.set(0, 0, 0); ME.position.set(0, -0.08, -2.0); ME.userData.legs.forEach(l => l.rotation.x = -Math.PI / 2); } }
function phoneUp(play, t = 0) { PHONE.visible = true; drawPhone(play); ME.userData.arms[0].rotation.set(-1.35, 0, 0.25); ME.userData.arms[1].rotation.set(-1.35, 0, -0.25); PHONE.position.set(0, 1.45, -1.85); PHONE.rotation.set(-Math.PI / 2, 0, 0); phoneLight.position.set(0, 1.3, -1.85); phoneLight.intensity = play ? 3 : 0; }
function bedCam(u = 0) { look(lerp(1.7, 1.5, u), 2.9, lerp(2.6, 2.3, u), 0.0, 1.15, -1.7, 52); }
function shot0(t) { // 0秒＝サムネ：夜中1時、スマホを見ていた会社員の頭の上に、残り7時間 の目覚ましがドンと出る
  reset(); lift(0); lying(0); phoneUp(true, t); hemi.intensity = 1.0;
  if (t > TP) { const k = easeOut(clamp((t - TP) / 0.18)); ALARM.visible = true; ALARM.position.set(0, lerp(2.4, 1.72, k), -1.35); ALARM.userData.size(1.0 * (0.5 + 0.5 * k)); say(don, t, TP + 0.1, 0.8, 1.95, -1.3, 0.28); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  else { ALARM.visible = true; ALARM.position.set(0, 1.72, -1.35); ALARM.userData.size(1.0); }
  CLOCK.userData.set('1:00'); say(CLOCK, t, -1, 0.95, 0.95, -2.3, 0.4);
  bedCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sDark(t, d) { // 動画の再生ボタンがスッと消えて、部屋の電気がふっと暗くなる
  reset(); lift(120); lying(0); const k = ease(clamp((t - d * 0.3) / 0.5)); phoneUp(k < 0.5, t); if (k > 0 && k < 1) sparkA.set(k);
  hemi.intensity = lerp(1.0, 0.55, k); lampL.intensity = lerp(10, 2.5, k);
  ALARM.visible = true; ALARM.position.set(0, 1.95, -1.9); ALARM.userData.size(0.9);
  const u = ease(clamp(t / d)); look(lerp(0.9, 0.7, u), 2.3, lerp(1.5, 1.3, u), 0.0, 1.0, -2.0, 52);
  return S;
}
function sDay1(t, d) { // 1日目。23時に布団へ。眠れなくて、天井を見る
  reset(); lift(130); lying(0); hemi.intensity = 0.6; lampL.intensity = 3; CLOCK.userData.set('23:00'); say(CLOCK, t, 0.1, -1.0, 1.25, -2.6, 0.55);
  if (t > d * 0.5) say(nemurenai, t, d * 0.5, 0.0, 1.7, -2.0, 0.8);
  setHud('毎晩 7時間', '1日目', 1);
  bedCam(ease(clamp(t / d)));
  return S;
}
function sWeek1(t, d) { // 1週間後。目覚ましより先に、目が開く
  reset(); lift(130); S.background.set('#a8c8e8'); hemi.intensity = 1.2; sun.intensity = 0.8; WIN.material.color.set('#cfe8ff'); lampL.intensity = 4;
  lying(ease(clamp((t - d * 0.25) / 0.6))); CLOCK.userData.set('5:58'); say(CLOCK, t, 0.1, -1.0, 1.25, -2.6, 0.55);
  if (t > d * 0.5) say(sakini, t, d * 0.5, 0.2, 2.15, -2.0, 1.0);
  setHud('毎晩 7時間', '1週間後', 1);
  look(1.6, 2.0, 2.6, 0.0, 1.2, -2.0, 52);
  return S;
}
function sWeek2(t, d) { // 2週間後。午後の会議で、あくびが出ない
  reset(); lift(140); S.background.set('#c8dcec'); hemi.intensity = 1.3; sun.intensity = 0.85;
  [[-1.0, -2.0, 0], [1.0, -2.0, 0], [-1.0, -0.4, Math.PI]].forEach(([x, z, ry], i) => { const p = MATES[i]; p.visible = true; p.position.set(CX + x, 0, z); p.rotation.y = ry; poseSit(p); p.userData.head.rotation.x = i < 2 ? 0.25 + Math.sin(t * 2 + i) * 0.05 : 0; });
  MESUIT.visible = true; MESUIT.position.set(CX + 1.0, 0, -0.4); MESUIT.rotation.y = Math.PI; poseSit(MESUIT);
  MESUIT.position.set(CX + 0.3, 0, -2.0); MESUIT.rotation.y = 0; poseSit(MESUIT); MESUIT.userData.arms[1].rotation.set(-1.2, 0, 0); MATES[1].visible = false;
  say(gogo, t, 0.1, CX - 0.9, 2.5, -3.3, 0.55); if (t > d * 0.4) say(akubi, t, d * 0.4, CX + 0.3, 2.35, -2.0, 1.0);
  setHud('毎晩 7時間', '2週間後', 1);
  look(CX + 0.1, 2.0, 3.4, CX, 1.1, -1.8, 52);
  return S;
}
function sSeikai(t, d) { // でも、7時間は、本当に正解なのか
  reset(); lift(130); lying(1); hemi.intensity = 0.7; ME.userData.head.rotation.z = 0.15; ME.userData.arms[1].rotation.set(0, 0, 0.4);
  if (t > d * 0.25) say(seikai, t, d * 0.25, 0.0, 2.1, -2.0, 1.0);
  look(1.4, 1.9, 2.2, 0.0, 1.3, -2.0, 52);
  return S;
}
function sStudy(t, d) { // 日本の40〜79歳、約10万人を、10年近く追いかけた研究がある（JACC研究）
  reset(); lift(160); S.background.set('#242a3a'); hemi.intensity = 1.2; sun.intensity = 0.8;
  CROWD.forEach((p, i) => { p.visible = t > 0.2 + (i % 10) * 0.05; });
  setTop('40〜79歳を約10年追跡（JACC研究）', '約' + comma(Math.round(10 * easeOut(clamp((t - 0.3) / 1.4)))) + '万人', fade(t, 0.3, d, 0.25), BLUE);
  setHud('観察研究', '日本の大人', 1);
  const u = ease(clamp(t / d)); look(DX + lerp(0.5, 0, u), lerp(5.0, 4.4, u), lerp(8.5, 7.5, u), DX, 0.8, -5, 50);
  return S;
}
function peds(t, mode) { // mode 0 並ぶ / 1 7時間が緑 / 2 ほかが赤い↑ / 3 夜ふかしと寝だめ
  PEDS.forEach((p, i) => { p.b.visible = true; const h = p.h * (mode === 0 ? easeOut(clamp((t - 0.2 - i * 0.08) / 0.5)) : 1); p.b.scale.y = Math.max(0.001, h); p.b.position.set(p.x, h / 2, 0); p.l.visible = true; p.l.position.set(p.x, -0.0 + 0.0, 0.45); p.l.userData.size(0.72);
    if (mode >= 1 && i === 3) p.b.material = GREEN_M; if (mode >= 2 && i !== 3) { p.b.material = RED_M; UPS[i].visible = true; UPS[i].position.set(p.x, h + 0.3, 0.1); UPS[i].userData.size(0.34); } });
}
function pedCam() { look(DX, 1.5, 11.0, DX, 1.0, 0, 50); }
function sBest(t, d) { // 亡くなるリスクがいちばん低かったのは、男女とも7時間の人
  reset(); lift(300); S.background.set('#242a3a'); hemi.intensity = 1.2; const k = t > d * 0.45 ? 1 : 0; peds(t, k);
  if (k) say(hikui, t, d * 0.45, PEDS[3].x, 1.45, 0.3, 0.9);
  setHud('亡くなるリスク（イメージ）', '睡眠時間', 1);
  if (k) setTop('男女とも いちばん低い', '7時間', fade(t, d * 0.45, d, 0.25), GREEN);
  pedCam();
  return S;
}
function sUp(t, d) { // それより短くても、長くても、リスクは上がっていった
  reset(); lift(300); S.background.set('#242a3a'); hemi.intensity = 1.2; peds(t, t > d * 0.2 ? 2 : 1);
  setHud('亡くなるリスク（イメージ）', '睡眠時間', 1);
  pedCam();
  return S;
}
function sLose(t, d) { // 4時間の夜ふかしも、10時間の寝だめも、7時間に負けていた
  reset(); lift(300); S.background.set('#242a3a'); hemi.intensity = 1.2; peds(t, 2);
  say(yofukashi, t, 0.2, PEDS[0].x + 0.25, PEDS[0].h + 0.9, 0.2, 0.75); if (t > d * 0.35) say(nedame, t, d * 0.35, PEDS[6].x - 0.25, PEDS[6].h + 0.9, 0.2, 0.75);
  if (t > d * 0.6) say(hikui, t, d * 0.6, PEDS[3].x, 1.45, 0.3, 0.9);
  setHud('亡くなるリスク（イメージ）', '睡眠時間', 1);
  pedCam();
  return S;
}
function sMonth(t, d) { // 1か月後。23時になると、スマホが勝手に充電器に戻っている
  reset(); lift(130); lying(0); hemi.intensity = 0.65; lampL.intensity = 3; CLOCK.userData.set('23:00'); say(CLOCK, t, 0.1, -1.0, 1.25, -2.6, 0.55);
  PHONE.visible = true; drawPhone(false); PHONE.position.set(1.15, 0.6, -2.35); PHONE.rotation.set(-Math.PI / 2, 0, 0);
  if (t > d * 0.4) say(juuden, t, d * 0.4, 0.8, 1.85, -2.2, 1.0);
  setHud('毎晩 7時間', '1か月後', 1);
  look(1.9, 2.3, 2.2, 0.4, 0.9, -2.1, 52);
  return S;
}
function sKekka(t, d) { // 結果：いちばん長生きだったのは、7時間寝る人だった
  reset(); lift(300); S.background.set('#242a3a'); hemi.intensity = 1.2; peds(t, 2); say(hikui, t, -1, PEDS[3].x, 1.45, 0.3, 0.9);
  setTop('結果：いちばん長生きだったのは', '7時間寝る人', fade(t, 0.3, d, 0.25), GOLD); setHud('観察研究', 'JACC研究', 1);
  pedCam();
  return S;
}
function sKari(t, d) { // 夜ふかしで取り戻していた自分の時間は、朝の自分から借りていただけだった
  reset(); lift(120); lying(0); phoneUp(true, t); hemi.intensity = 0.8; CLOCK.userData.set('2:00'); say(CLOCK, t, -1, -1.0, 1.25, -2.6, 0.55);
  if (t > d * 0.55) say(kari, t, d * 0.55, 0.0, 1.85, -2.0, 1.2);
  bedCam(0.5);
  return S;
}
function sAsk(t) { reset(); lift(0); lying(0); phoneUp(true, t); hemi.intensity = 1.0; ALARM.visible = true; ALARM.position.set(0, 1.72, -1.35); ALARM.userData.size(1.0); CLOCK.userData.set('1:00'); say(CLOCK, t, -1, 0.95, 0.95, -2.3, 0.4); bedCam(0.3); return S; }

const NARR = { '動画': 'どうが', '再生': 'さいせい', '消えて': 'きえて', '部屋': 'へや', '電気': 'でんき', '暗く': 'くらく', '1日目': 'いちにちめ', '23時': 'にじゅうさんじ', '布団': 'ふとん', '眠れなくて': 'ねむれなくて', '天井': 'てんじょう', '見る': 'みる', '1週間後': 'いっしゅうかんご', '目覚まし': 'めざまし', '先に': 'さきに', '目が開く': 'めがあく', '2週間後': 'にしゅうかんご', '午後': 'ごご', '会議': 'かいぎ', '出ない': 'でない', '7時間': 'しちじかん', '本当に': 'ほんとうに', '正解': 'せいかい', '日本': 'にほん', '40〜79歳': 'よんじゅっさいからななじゅうきゅうさい', '約10万人': 'やくじゅうまんにん', '10年近く': 'じゅうねんちかく', '追いかけた': 'おいかけた', '研究': 'けんきゅう', '亡くなる': 'なくなる', '低かった': 'ひくかった', '男女': 'だんじょ', '人': 'ひと', '短くても': 'みじかくても', '長くても': 'ながくても', '上がって': 'あがって', '4時間': 'よじかん', '夜ふかし': 'よふかし', '10時間': 'じゅうじかん', '寝だめ': 'ねだめ', '負けて': 'まけて', '1か月後': 'いっかげつご', '勝手に': 'かってに', '充電器': 'じゅうでんき', '戻って': 'もどって', '結果：': '結果、', '長生き': 'ながいき', '寝る': 'ねる', '取り戻して': 'とりもどして', '自分': 'じぶん', '時間': 'じかん', '朝': 'あさ', '借りて': 'かりて', '昨日': 'きのう', '何時間': 'なんじかん', '寝た': 'ねた' };
const P = planTimes([
  ['動画の再生ボタンが<br>スッと消えて、', (t, d) => sDark(t, 2 * d)],
  ['部屋の電気が<br>ふっと暗くなる。', (t, d) => sDark(t + d, 2 * d)],
  ['1日目。23時に布団へ。', (t, d) => sDay1(t, 2 * d)],
  ['眠れなくて、天井を見る。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。目覚ましより先に、<br>目が開く。', sWeek1],
  ['2週間後。午後の会議で、<br>あくびが出ない。', sWeek2],
  ['でも、7時間は、<br>本当に正解なのか。', sSeikai],
  ['日本の40〜79歳、約10万人を、', (t, d) => sStudy(t, 2 * d)],
  ['10年近く追いかけた研究がある。<br>（JACC研究）', (t, d) => sStudy(t + d, 2 * d)],
  ['亡くなるリスクが<br>いちばん低かったのは、', (t, d) => sBest(t, 2 * d)],
  ['男女とも7時間の人。', (t, d) => sBest(t + d, 2 * d)],
  ['それより短くても、長くても、<br>リスクは上がっていった。', sUp],
  ['4時間の夜ふかしも、<br>10時間の寝だめも、', (t, d) => sLose(t, 2 * d)],
  ['7時間に負けていた。', (t, d) => sLose(t + d, 2 * d)],
  ['1か月後。23時になると、', (t, d) => sMonth(t, 2 * d)],
  ['スマホが勝手に<br>充電器に戻っている。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：いちばん長生きだったのは、', (t, d) => sKekka(t, 2 * d)],
  ['7時間寝る人だった。', (t, d) => sKekka(t + d, 2 * d)],
  ['夜ふかしで取り戻していた<br>自分の時間は、', (t, d) => sKari(t, 2 * d)],
  ['朝の自分から<br>借りていただけだった。', (t, d) => sKari(t + d, 2 * d)],
  ['昨日、何時間寝た？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0800',
    v2: true,
    tt: 'main',
    hookLine: '夜中1時、スマホを見ていた会社員の頭の上に、残り7時間 の目覚ましがドンと出る。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎晩きっちり7時間寝たら？',
    titleHtml: 'もしも1か月、<br>毎晩きっちり<br>7時間寝たら？',
    mood: 'calm', seed: 800, hits: [TP, P.at(10, 0.1), P.at(16)], risers: [P.at(6)], impacts: [P.at(10, 0.2), P.at(17, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(0, 0.6), 'poof'], [P.at(4, 0.3), 'alarm'], [P.at(11, 0.4), 'meter', 0.3], [P.at(15, 0.4), 'bubble']],
    narr: NARR,
    ask: '昨日、何時間寝た？',
    caption: 'もしも1か月、毎晩きっちり7時間寝たら？\n\n動画の再生ボタンがスッと消えて、部屋の電気がふっと暗くなる。\n1日目。23時に布団へ。眠れなくて、天井を見る。\n1週間後。目覚ましより先に、目が開く。\n2週間後。午後の会議で、あくびが出ない。\nでも、7時間は、本当に正解なのか。\n日本の40〜79歳、約10万人を、10年近く追いかけた研究がある（JACC研究）。\n亡くなるリスクがいちばん低かったのは、男女とも7時間の人。\nそれより短くても、長くても、リスクは上がっていった。\n4時間の夜ふかしも、10時間の寝だめも、7時間に負けていた。\n1か月後。23時になると、スマホが勝手に充電器に戻っている。\n\n結果：いちばん長生きだったのは、7時間寝る人だった。\n夜ふかしで取り戻していた自分の時間は、朝の自分から借りていただけだった。\n\n昨日、何時間寝た？ コメントで教えて。\n\n出典：Tamakoshi A ほか Sleep 2004;27(1):51-54（JACC研究・40〜79歳 104,010人・平均9.9年追跡）、Ikehara S ほか Sleep 2009;32(3):295-301（98,634人・男女とも7時間で死亡リスクが最も低い）\n※観察研究です。台の高さはイメージで、リスクの大きさを表す数字ではありません。登場する人物は架空です\n\n夜ふかしの友だち・パートナーに、7時間寝てって送って',
    hashtags: ['もしもラボ', 'もしも', '睡眠', '7時間睡眠', '人体の限界'],
    endStats: [['追いかけた人数（JACC研究）', '約10万人', '40〜79歳・約10年'], ['亡くなるリスクがいちばん低い', '7時間', '男女とも・観察研究'], ['夜ふかしの時間 の正体', '朝の自分から借りてた', 'だけだった']],
    sources: '出典：Tamakoshi A ほか Sleep 2004（JACC研究）<br>Ikehara S ほか Sleep 2009<br>※観察研究・人物は架空です',
  },
});
