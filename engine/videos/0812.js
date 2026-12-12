import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit, makeChair } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { makeDataStage, makePeds } from '../scenes/datakit.js';

// もしも日本中の会社員が、残った有給を12月に全部使ったら？（台本 S223・B 日本中の大きなもしも（12月の季節）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。会社のカレンダーの12月が、全部 有給 の青いハンコで埋まる。
// 数字（一次資料で確認・2026/12/12）：厚生労働省 令和7年就労条件総合調査（2025年12月公表。2024年の労働者1人平均 付与日数18.1日・取得日数12.1日・取得率66.9%。
//  取得率は昭和59年以降で最高）、年次有給休暇の時効は2年（労働基準法115条）。ほぼ2週間は 年末年始の休み＋6日 の単純計算と画面に出す。
//  部長は笑いの小さな役で、見下さない（叩くのは 休みを使い切れない空気）

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#c8d8e8', ground: '#7d8798' });
// カレンダー（2026年12月：1日は火曜）
const cc = document.createElement('canvas'); cc.width = 700; cc.height = 620; const ctex = new THREE.CanvasTexture(cc); ctex.colorSpace = THREE.SRGBColorSpace;
let cKey = ''; function drawCal(stamped, mode = 0, fadeK = 0) { const k = stamped + '|' + mode + '|' + Math.round(fadeK * 10); if (k === cKey) return; cKey = k; const g = cc.getContext('2d'); g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 700, 620);
  g.fillStyle = '#c8242c'; g.fillRect(0, 0, 700, 90); g.fillStyle = '#fff'; g.font = '900 60px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('12月', 350, 66);
  const wd = ['日', '月', '火', '水', '木', '金', '土']; g.font = '700 30px "Noto Sans CJK JP", sans-serif'; wd.forEach((w, i) => { g.fillStyle = i === 0 ? '#c8242c' : i === 6 ? '#2a5ac8' : '#444'; g.fillText(w, 50 + i * 100, 125); });
  for (let d = 1; d <= 31; d++) { const idx = d + 1, c = idx % 7, r = Math.floor(idx / 7); const x = 50 + c * 100, y = 175 + r * 88; const wk = c > 0 && c < 6 && d <= 28;
    g.fillStyle = c === 0 ? '#c8242c' : c === 6 ? '#2a5ac8' : '#333'; g.font = '700 30px sans-serif'; g.fillText(String(d), x - 28, y - 12);
    const on = mode === 1 ? (d >= 22) : (wk && d <= stamped);
    if (on) { g.globalAlpha = 1 - fadeK * (d % 3 === 0 ? 1 : 0.6); g.strokeStyle = mode === 1 ? '#2ac87a' : '#2a6ae8'; g.lineWidth = 6; g.beginPath(); g.arc(x + 10, y + 8, 30, 0, Math.PI * 2); g.stroke(); g.fillStyle = mode === 1 ? '#2ac87a' : '#2a6ae8'; g.font = '900 24px "Noto Sans CJK JP", sans-serif'; g.fillText(mode === 1 ? '休' : '有給', x + 10, y + 17); g.globalAlpha = 1; } }
  ctex.needsUpdate = true; }
// ---------- A：オフィス（原点） ----------
room({ x: 0, w: 10, d: 7, h: 3.2, wall: '#e6e9ee', floor: '#7d8798' });
const CAL = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.55), new THREE.MeshBasicMaterial({ map: ctex })); CAL.position.set(0, 2.05, -3.42); S.add(CAL);
const CALF = box(1.85, 1.65, 0.04, mat('#8a8e98')); CALF.position.set(0, 2.05, -3.46); S.add(CALF);
const DESKS = [-2.2, -0.75, 0.75, 2.2].map(x => { const d = box(1.2, 0.06, 0.7, mat('#e8e4dc')); d.position.set(x, 0.74, -0.6); S.add(d); const l = box(1.1, 0.74, 0.05, mat('#9aa0aa')); l.position.set(x, 0.37, -0.25); S.add(l); return d; });
const CHAIRS = [-2.2, -0.75, 0.75, 2.2].map(x => { const c = makeChair(); c.position.set(x, 0, -1.3); S.add(c); return c; });
const WORK = [makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }), makeSuit({ jacket: '#56504a', tie: '#5a8a4a' }), makeSuit({ woman: true, jacket: '#4a5a6a', hair: '#2a1a14' })]; WORK.forEach(p => S.add(p));
const BUCHO = makeSuit({ old: true, bald: true, jacket: '#2a2e38', glasses: true, tie: '#8a3a3a' }); S.add(BUCHO);
const BAGS = WORK.map(() => { const b = box(0.36, 0.26, 0.12, mat('#3a2e28')); S.add(b); return b; });
const COPIER = new THREE.Group(); { const b = box(1.0, 1.0, 0.7, mat('#e8e8ee')); b.position.y = 0.5; COPIER.add(b); const t = box(0.9, 0.08, 0.6, mat('#9aa0aa')); t.position.y = 1.04; COPIER.add(t); const p = box(0.5, 0.02, 0.35, mat('#fff')); p.position.set(0.3, 0.9, 0.3); COPIER.add(p); } COPIER.position.set(3.6, 0, -2.6); S.add(COPIER);
const PAPER = box(0.3, 0.01, 0.42, mat('#fff')); S.add(PAPER);
const spark = makeSparkles(110, 0.04, 0x9fc8ff); S.add(spark.points); spark.init([[0, 2.05, -3.3]], 0.8, 0.7);
const DON = label('ポンポンポン', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.8 }); S.add(DON);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.4 }); S.add(katamaru);
const iibun = label('休みはあるのに 使い切れない', { w: 1200, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.45 }); S.add(iibun);
const hanbun = label('席が 半分', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.65 }); S.add(hanbun);
const hajimete = label('はじめての コピー', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.0 }); S.add(hajimete);
const oboeta = label('取り方を 覚えた', { w: 768, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.95 }); S.add(oboeta);
const nannichi = label('何日 休めていない？', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(nannichi);
const kieru = label('2年で 消えていく', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.95 }); S.add(kieru);
// ---------- B：新幹線のホーム（x=60） ----------
const BX = 60;
flat(30, 12, '#8a8a92', BX, 0); const PL = box(20, 1.0, 4, mat('#a8a8b0')); PL.position.set(BX, 0.5, 0); S.add(PL);
const EDGE = box(20, 0.02, 0.3, mat('#e8c840')); EDGE.position.set(BX, 1.01, -1.8); S.add(EDGE);
const TRAIN = new THREE.Group(); { const b = box(18, 2.4, 2.4, mat('#f4f4f6')); b.position.y = 2.0; TRAIN.add(b); const band = box(18.02, 0.2, 2.42, mat('#2a5ac8')); band.position.y = 1.7; TRAIN.add(band); for (let i = 0; i < 10; i++) { const w = box(0.9, 0.5, 0.03, new THREE.MeshBasicMaterial({ color: '#2a3448' })); w.position.set(-8 + i * 1.8, 2.4, 1.21); TRAIN.add(w); } } TRAIN.position.set(BX, 0, -3.3); S.add(TRAIN);
const LINE = []; for (let i = 0; i < 12; i++) { const p = i % 3 === 1 ? makeWoman({ shirt: ['#a87ab0', '#c8a070', '#7a9ac0'][i % 3], hair: '#3a2620' }) : makeMan({ shirt: ['#2f4a7a', '#3f8f6b', '#8a7a5a', '#59606e'][i % 4], hair: '#1d1a19' }); S.add(p); LINE.push(p); }
const SUITC = LINE.map((_, i) => { const c = box(0.36, 0.5, 0.2, mat(['#c8242c', '#2a5ac8', '#3a3a40'][i % 3])); S.add(c); return c; });
const kisei = label('帰省 いつもより早く', { w: 1000, size: 100, color: '#fff', bg: 'rgba(42,90,200,.97)', sx: 1.25 }); S.add(kisei);
// ---------- C：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const PA = makePeds(S, { x: DX, names: ['もらえる', '使えた'], gap: 2.2, w: 1.3, d: 0.8, nameSize: 0.7, valSize: 0.95 });
const rate = label('取得率 66.9%（過去最高）', { w: 1100, size: 96, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.4 }); S.add(rate);
const sanbun = label('3分の1は 使われていない', { w: 1100, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.4 }); S.add(sanbun);
const nokori = label('残り 6日', { w: 512, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.65 }); S.add(nokori);

const LABELS = [DON, katamaru, iibun, hanbun, hajimete, oboeta, nannichi, kieru, kisei, rate, sanbun, nokori];
const PEOPLE = [...WORK, BUCHO, ...LINE];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; BAGS.forEach(b => b.visible = false); SUITC.forEach(c => c.visible = false); PAPER.visible = false; PA.hide();
  S.background.set('#c8d8e8'); S.fog.color.set('#c8d8e8'); hemi.intensity = 1.3; sun.intensity = 0.85; drawCal(28);
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function workers(t, present = [1, 1, 1, 1], pack = 0) { WORK.forEach((p, i) => { if (!present[i]) return; p.visible = true; p.position.set(-2.2 + i * 1.47, 0, -1.3); p.rotation.y = 0; poseSit(p); p.userData.arms.forEach(a => a.rotation.x = -1.2); if (pack && i % 2 === 1) { const k = clamp(pack); p.position.y = lerp(p.position.y, 0, k); p.userData.legs.forEach(l => l.rotation.x = lerp(-Math.PI / 2, 0, k)); p.userData.arms[1].rotation.set(-0.3, 0, 0); p.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.05); p.userData.arms[1].localToWorld(v); BAGS[i].visible = true; BAGS[i].position.set(v.x, v.y - 0.12, v.z); } }); }
function bucho(x, z, ry, up = 0) { BUCHO.visible = true; BUCHO.position.set(x, 0, z); BUCHO.rotation.y = ry; BUCHO.userData.head.rotation.x = -0.35 * up; }
function oCam(u = 0) { look(lerp(0.4, 0.2, u), 2.7, lerp(5.2, 4.8, u), 0, 2.45, -2.4, 50); }
function shot0(t) { // 0秒＝サムネ：会社のカレンダーの12月が、全部 有給 の青いハンコで埋まる
  reset(); lift(0); const n = t < TP ? 0 : Math.min(28, Math.floor((t - TP) / 0.02)); drawCal(n); workers(t); bucho(0.6, -2.4, Math.PI * 0.9, 0.6);
  if (t > TP) { say(DON, t, TP, 1.2, 3.0, -3.2, 0.7); if (t < TP + 0.7) spark.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  oCam(ease(clamp(t / 3)) * 0.4); return S;
}
function sKatamaru(t, d) { // 部長がカレンダーを見上げて固まる。若手は、そっと荷物をまとめる
  reset(); lift(160); workers(t, [1, 1, 1, 1], clamp((t - d * 0.4) / 0.8)); bucho(0.6, -2.4, Math.PI * 0.9, 1);
  if (t > 0.3) say(katamaru, t, 0.3, 0.6, 2.25, -2.4, 0.4);
  look(1.6, 2.0, 3.0, 0.2, 1.4, -1.8, 50); return S;
}
function sIibun(t, d) { // 会社員たちの言い分から。休みはあるのに、使い切れない
  reset(); lift(200); drawCal(0); workers(t); if (t > 0.3) say(iibun, t, 0.3, 0, 2.15, -1.2, 1.4);
  look(0, 2.2, 3.6, 0, 1.3, -1.2, 50); return S;
}
function sHanbun(t, d) { // 1日目。オフィスの席が、半分空く
  reset(); lift(200); workers(t, [1, 0, 1, 0]); bucho(2.2, -2.2, -0.3);
  if (t > d * 0.4) say(hanbun, t, d * 0.4, 0, 2.1, -1.2, 0.65);
  setHud('有給を12月に全部', '1日目', 1);
  look(0, 2.6, 3.8, 0, 1.0, -1.2, 50); return S;
}
function sCopy(t, d) { // 1週間後。部長が、初めて自分でコピーを取る
  reset(); lift(200); workers(t, [0, 0, 1, 0]); bucho(2.85, -2.55, Math.PI / 2, 0); BUCHO.userData.arms.forEach(a => a.rotation.x = -1.0); BUCHO.userData.head.rotation.x = 0.4;
  PAPER.visible = true; PAPER.position.set(3.4, 1.1 + Math.max(0, Math.sin(t * 3)) * 0.02, -2.5);
  if (t > d * 0.4) say(hajimete, t, d * 0.4, 3.0, 2.0, -2.4, 0.9);
  setHud('有給を12月に全部', '1週間後', 1);
  look(1.6, 2.0, 1.2, 3.1, 1.25, -2.5, 50); return S;
}
function sNannichi(t, d) { // でも、日本の会社員は、そもそも何日休めていないのか
  reset(); lift(160); drawCal(0); workers(t); if (t > 0.3) say(nannichi, t, 0.3, 0, 3.1, -3.2, 1.1);
  oCam(0.6); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function pedCam() { look(DX, 1.6, 8.2, DX, 1.1, 0, 50); }
function sFuyo(t, d) { // 1人がもらえる有給は、1年で平均18.1日（2024年）
  reset(); lift(330); dataBg(); PA.set(0, 1.9, { color: '#2a6ae8', val: '18.1日', t: (t - 0.2) / 0.7 });
  setHud('1人あたりの有給（平均）', '2024年', 1); setTop('1年でもらえる有給（平均）', '18.1日', fade(t, 0.5, d, 0.25), BLUE); pedCam(); return S;
}
function sShutoku(t, d) { // そのうち実際に使えたのは、12.1日
  reset(); lift(330); dataBg(); PA.set(0, 1.9, { color: '#2a6ae8', val: '18.1日' }); PA.set(1, 1.9 * 12.1 / 18.1, { color: '#4ab06a', val: '12.1日', t: (t - 0.2) / 0.7 });
  setHud('1人あたりの有給（平均）', '2024年', 1); setTop('実際に使えた有給', '12.1日', fade(t, 0.5, d, 0.25), GREEN); pedCam(); return S;
}
function sRate(t, d) { // 取得率は66.9%で、過去最高。それでも3分の1は使われていない
  reset(); lift(330); dataBg(); PA.set(0, 1.9, { color: '#2a6ae8', val: '18.1日' }); PA.set(1, 1.9 * 12.1 / 18.1, { color: '#4ab06a', val: '12.1日' });
  say(rate, t, 0.2, DX, 2.75, 0.3, 1.35); if (t > d * 0.5) say(sanbun, t, d * 0.5, DX, 2.3, 0.3, 1.35);
  setHud('就労条件総合調査（厚生労働省）', '2024年', 1); pedCam(); return S;
}
function sNokori(t, d) { // 残りの6日を12月に足すと、年末年始の休みは、ほぼ2週間になる
  reset(); lift(160); drawCal(0, t > d * 0.35 ? 1 : 0); workers(t, [0, 0, 0, 0]); say(nokori, t, 0.2, -0.45, 2.95, -3.2, 0.5);
  setHud('年末年始の休み ＋ 6日', '単純計算', 1); if (t > d * 0.35) setTop('年末年始の休み（単純計算）', 'ほぼ2週間', fade(t, d * 0.35, d, 0.25), GREEN);
  look(0, 2.2, 1.0, 0, 2.05, -3.4, 50); return S;
}
function sKisei(t, d) { // 年末。帰省の新幹線に、いつもより早い日から人が並ぶ
  reset(); lift(200); S.background.set('#c8d4e4');
  LINE.forEach((p, i) => { p.visible = true; p.position.set(BX - 4 + i * 0.7, 1.0, -1.2 + (i % 2) * 0.15); p.rotation.y = Math.PI / 2 * 0 + Math.PI; p.rotation.y = -Math.PI / 2; SUITC[i].visible = true; SUITC[i].position.set(p.position.x + 0.05, 1.25, p.position.z + 0.35); });
  if (t > d * 0.35) say(kisei, t, d * 0.35, BX + 0.5, 3.1, -1.0, 1.25);
  setHud('有給を12月に全部', '年末', 1);
  const u = ease(clamp(t / d)); look(BX + lerp(5.5, 4.5, u), 3.0, 6.0, BX + 0.5, 1.9, -1.4, 50); return S;
}
function sKekka(t, d) { // 結果：みんなが有給を使い切っても、会社は止まらず、部長がコピーの取り方を覚えた
  reset(); lift(200); workers(t, [0, 0, 1, 0]); bucho(2.85, -2.55, Math.PI / 2, 0); BUCHO.userData.arms.forEach(a => a.rotation.x = -1.0); PAPER.visible = true; PAPER.position.set(3.4, 1.1, -2.5);
  if (t > 0.6) say(oboeta, t, 0.6, 3.0, 2.0, -2.4, 0.9);
  setTop('結果：有給を使い切っても', '会社は止まらなかった', fade(t, 0.3, d, 0.25), GOLD);
  look(1.6, 2.0, 1.2, 3.1, 1.25, -2.5, 50); return S;
}
function sKieru(t, d) { // 有給は、使ったら迷惑なものじゃなく、使わないと、2年で消えていくものだった
  reset(); lift(160); drawCal(28, 0, clamp((t - d * 0.5) / 1.2)); workers(t);
  if (t > d * 0.55) say(kieru, t, d * 0.55, 0, 3.1, -3.2, 0.95);
  setHud('有給の時効（労働基準法）', '2年', 1); oCam(0.4); return S;
}
function sAsk(t) { reset(); lift(160); drawCal(28); workers(t); bucho(0.6, -2.4, Math.PI * 0.9, 0.6); oCam(0.4); return S; }

const NARR = {
  '部長': 'ぶちょう', '見上げて': 'みあげて', '固まる': 'かたまる', '若手': 'わかて', '荷物': 'にもつ', '会社員': 'かいしゃいん', '言い分': 'いいぶん', '休み': 'やすみ', '使い切れない': 'つかいきれない',
  '1日目': 'いちにちめ', '席': 'せき', '半分': 'はんぶん', '空く': 'あく', '1週間後': 'いっしゅうかんご', '初めて': 'はじめて', '自分': 'じぶん', '取る': 'とる', '日本': 'にほん', '何日': 'なんにち',
  '休めて': 'やすめて', '1人': 'ひとり', '有給': 'ゆうきゅう', '1年': 'いちねん', '平均': 'へいきん', '18.1日': 'じゅうはってんいちにち', '実際': 'じっさい', '使えた': 'つかえた', '12.1日': 'じゅうにてんいちにち',
  '取得率': 'しゅとくりつ', '66.9%': 'ろくじゅうろくてんきゅうパーセント', '過去最高': 'かこさいこう', '3分の1': 'さんぶんのいち', '使われて': 'つかわれて', '残り': 'のこり', '6日': 'むいか', '12月': 'じゅうにがつ',
  '足す': 'たす', '年末年始': 'ねんまつねんし', '2週間': 'にしゅうかん', '年末': 'ねんまつ', '帰省': 'きせい', '新幹線': 'しんかんせん', '早い': 'はやい', '日': 'ひ', '人': 'ひと', '並ぶ': 'ならぶ',
  '結果：': '結果、', '結果': 'けっか', '会社': 'かいしゃ', '止まらず': 'とまらず', '取り方': 'とりかた', '覚えた': 'おぼえた', '使った': 'つかった', '迷惑': 'めいわく', '使わない': 'つかわない', '2年': 'にねん',
  '消えて': 'きえて', '今年': 'ことし', '残ってる': 'のこってる',
};
const P = planTimes([
  ['部長がカレンダーを<br>見上げて固まる。', (t, d) => sKatamaru(t, 2 * d)],
  ['若手は、<br>そっと荷物をまとめる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['会社員たちの言い分から。<br>休みはあるのに、使い切れない。', sIibun],
  ['1日目。オフィスの席が、<br>半分空く。', sHanbun],
  ['1週間後。部長が、<br>初めて自分でコピーを取る。', sCopy],
  ['でも、日本の会社員は、<br>そもそも何日休めていないのか。', sNannichi],
  ['1人がもらえる有給は、<br>1年で平均18.1日。（2024年）', sFuyo],
  ['そのうち実際に使えたのは、<br>12.1日。', sShutoku],
  ['取得率は66.9%で、過去最高。', (t, d) => sRate(t, 2 * d)],
  ['それでも3分の1は<br>使われていない。', (t, d) => sRate(t + d, 2 * d)],
  ['残りの6日を12月に足すと、', (t, d) => sNokori(t, 2 * d)],
  ['年末年始の休みは、<br>ほぼ2週間になる。', (t, d) => sNokori(t + d, 2 * d)],
  ['年末。帰省の新幹線に、<br>いつもより早い日から人が並ぶ。', sKisei],
  ['結果：みんなが有給を使い切っても、<br>会社は止まらず、', (t, d) => sKekka(t, 2 * d)],
  ['部長がコピーの取り方を<br>覚えた。', (t, d) => sKekka(t + d, 2 * d)],
  ['有給は、<br>使ったら迷惑なものじゃなく、', (t, d) => sKieru(t, 2 * d)],
  ['使わないと、<br>2年で消えていくものだった。', (t, d) => sKieru(t + d, 2 * d)],
  ['今年の有給、何日残ってる？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0812',
    v2: true,
    tt: 'main',
    hookLine: '会社のカレンダーの12月が、全部 有給 の青いハンコで埋まる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '日本の社会・人口・仕事',
    title: 'もしも日本中の会社員が、残った有給を12月に全部使ったら？',
    titleHtml: 'もしも日本中の<br>会社員が、残った<br>有給を12月に<br>全部使ったら？',
    mood: 'hopeful', seed: 812, hits: [TP, P.at(6, 0.1), P.at(8, 0.1)], risers: [P.at(5)], impacts: [P.at(6, 0.4), P.at(7, 0.3), P.at(8, 0.2), P.at(11, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(1, 0.3), 'whoosh'], [P.at(5, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '今年の有給、何日残ってる？',
    caption: 'もしも日本中の会社員が、残った有給を12月に全部使ったら？\n\n会社のカレンダーの12月が、全部 有給 の青いハンコで埋まる。\n会社員たちの言い分。休みはあるのに、使い切れない。\n1日目。オフィスの席が、半分空く。\n1週間後。部長が、初めて自分でコピーを取る。\n\n1人がもらえる有給は、1年で平均18.1日（2024年）。そのうち実際に使えたのは12.1日。\n取得率は66.9%で過去最高。それでも3分の1は使われていない。\n残りの6日を12月に足すと、年末年始の休みは、ほぼ2週間になる（単純計算）。\n\n結果：みんなが有給を使い切っても、会社は止まらず、部長がコピーの取り方を覚えた。\n有給は、使ったら迷惑なものじゃなく、使わないと、2年で消えていくものだった。\n\n有給を余らせている同僚に送って。12月に使え。\n\n今年の有給、何日残ってる？ コメントで教えて。\n\n出典：厚生労働省 令和7年就労条件総合調査（2024年の状況）、労働基準法115条（有給の時効2年）\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '有給', '年末年始', '会社員'],
    endStats: [['1年でもらえる有給（平均）', '18.1日', '2024年'], ['実際に使えた有給', '12.1日', '取得率66.9%・過去最高'], ['使わなかった有給は', '2年で消える', '労働基準法']],
    sources: '出典：厚生労働省 令和7年就労条件総合調査<br>労働基準法115条<br>※人物は架空です',
  },
});
