import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, rng } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { cedar, setCedarEnv, HERO, setPollen, puff } from '../scenes/cedar.js';
import { farm, setFarmEnv, setRice, setVeg, makeFarmer } from '../scenes/farm.js';
import { makeRiceBowl } from '../scenes/foodlineup.js';
import { makeDataStage, makePeds } from '../scenes/datakit.js';

// もしも世界中から、花粉が一瞬で消えたら？（台本 S225・B 日本中の大きなもしも（蚊の絶滅の型）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。スギ林から立ちのぼる黄色い花粉の雲が、パッと消える。
// 数字（一次資料で確認・2026/12/12）：松原篤ほか 鼻アレルギーの全国疫学調査2019（日本耳鼻咽喉科学会会報 2020;123(6)。耳鼻咽喉科医とその家族が対象）：
//  花粉症全体42.5%・スギ花粉症38.8%（1998年16.2%）。IPBES 花粉媒介者の評価報告書 政策決定者向け要約（2016・環境省訳）：世界の主要な食用作物の約75%が動物の送粉に少なくとも部分的に依存。
//  稲は風で受粉するが、花粉そのものがないと実らない（植物の受粉のしくみ）。冬のうちに来る春の話として出す

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', BLUE = '#7fc8ff', YEL = '#ffe07a';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#c8dcec', ground: '#8a8a90' });
// ---------- A：スギ林（cedar） ----------
const ME = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); cedar.add(ME);
const MASK = [0.0, 0.03].map((z, i) => { const m = box(0.3, 0.16, 0.04, mat(i ? '#e8eef8' : '#ffffff')); m.position.set(0, 0.12, 0.2 + z); ME.userData.head.add(m); return m; });
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); cedar.add(pa);
const spark = makeSparkles(300, 0.12, 0xffe9a0); cedar.add(spark.points); spark.init([[0.5, 4, -4], [-2, 5, -6], [3, 5, -6]], 3.0, 1.6);
const hakkushon = label('は…はっ…', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.7 }); cedar.add(hakkushon);
const gusha = label('目も鼻も ぐしゃぐしゃ', { w: 1000, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.2 }); cedar.add(gusha);
const shinkokyu = label('マスクを外して 深呼吸', { w: 1000, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.2 }); cedar.add(shinkokyu);
const dake = label('消えたのは 花粉症だけ？', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); cedar.add(dake);
// ---------- B：ベランダの洗濯物（S 原点） ----------
room({ x: 0, w: 8, d: 4, h: 3.0, wall: '#e8e4dc', floor: '#9a9aa2', left: false });
const RAIL = box(6, 0.9, 0.08, mat('#c8ccd2')); RAIL.position.set(0, 0.45, 1.2); S.add(RAIL);
const POLE = box(4.4, 0.05, 0.05, mat('#9aa0aa')); POLE.position.set(0, 2.1, 0.2); S.add(POLE);
const CLOTHES = []; for (let i = 0; i < 6; i++) { const c = box(0.5, 0.6, 0.03, mat(['#f4f4f2', '#7fb0e8', '#f2c14e', '#e88aa8', '#9be86a', '#f4f4f2'][i])); c.position.set(-1.8 + i * 0.72, 1.75, 0.2); S.add(c); CLOTHES.push(c); }
const hoseru = label('ベランダに 干せる', { w: 768, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.95 }); S.add(hoseru);
// ---------- C：花と実（x=60） ----------
const CX = 60;
flat(30, 20, '#86a85a', CX, -2);
const TREE = new THREE.Group(); { const tr = box(0.3, 1.8, 0.3, mat('#6a4a34')); tr.position.y = 0.9; TREE.add(tr); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), mat('#4a8a4a', { flatShading: true })); c.position.y = 2.6; TREE.add(c); } TREE.position.set(CX, 0, -2); S.add(TREE);
const FLOWERS = []; { const r = rng(5); for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), mat('#ffd0e0')); const a = r() * 6.28, b = r() * 1.2; f.position.set(CX + Math.cos(a) * 1.3 * Math.cos(b - 0.6), 2.6 + Math.sin(b - 0.6) * 1.2, -2 + Math.sin(a) * 1.3 * Math.cos(b - 0.6)); S.add(f); FLOWERS.push(f); } }
const FRUITS = FLOWERS.map(f => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mat('#d83a3a')); m.position.copy(f.position); S.add(m); return m; });
const minaranai = label('花は 実をつけられない', { w: 1000, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.2 }); S.add(minaranai);
// ---------- D：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const PA = makePeds(S, { x: DX, names: ['花粉症', 'スギ花粉症'], gap: 2.2, w: 1.3, d: 0.8, nameSize: 0.8, valSize: 0.95 });
makeDataStage(S, { x: DX + 40 });
const PB = makePeds(S, { x: DX + 40, names: ['1998年', '2019年'], gap: 2.2, w: 1.3, d: 0.8, nameSize: 0.7, valSize: 0.95 });
const nibai = label('20年で 2倍以上', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.95 }); S.add(nibai);
makeDataStage(S, { x: DX + 80 });
const CROPS = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); const b = new THREE.Mesh(i === 0 ? new THREE.SphereGeometry(0.45, 10, 8) : i === 1 ? new THREE.IcosahedronGeometry(0.45, 0) : i === 2 ? new THREE.CylinderGeometry(0.3, 0.4, 0.8, 8) : new THREE.ConeGeometry(0.4, 0.9, 8), mat(['#d83a3a', '#f2a83a', '#9a5ad8', '#8ab04a'][i], { flatShading: true })); b.position.y = 0.5; g.add(b); g.position.set(DX + 80 - 1.8 + i * 1.2, 0.3, 0); S.add(g); return g; });
const BEES = [0, 1, 2].map(i => { const l = label('虫・鳥', { w: 384, size: 90, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(l); return l; });
const yonbun = label('主な作物の 約4分の3', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(yonbun);
// ---------- E：田んぼ（farm） ----------
const FARMER = makeFarmer(rng(4)); farm.add(FARMER);
const hitotsubu = label('1粒も 実らない', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.6 }); farm.add(hitotsubu);
const aki = label('秋', { w: 256, size: 120, color: '#fff', bg: 'rgba(200,120,40,.97)', sx: 0.6 }); farm.add(aki);
// ---------- F：ごはん（x=120） ----------
const FX = 120;
makeDataStage(S, { x: FX, floor: '#3a3448', back: '#2e2a3a' });
const BOWL = makeRiceBowl(); BOWL.scale.setScalar(2.2); BOWL.position.set(FX, 0, 0); S.add(BOWL);
const daikin = label('ささやかな 代金', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.95 }); S.add(daikin);

const LABELS = [pa, hakkushon, gusha, shinkokyu, dake, hoseru, minaranai, nibai, ...BEES, yonbun, hitotsubu, aki, daikin];
function reset() {
  poseClear(ME); ME.rotation.set(0, 0, 0); ME.position.set(0, -50, 0); ME.visible = false; MASK.forEach(m => m.visible = true);
  poseClear(FARMER); FARMER.visible = false;
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; PA.hide(); PB.hide(); FRUITS.forEach(f => f.visible = false); FLOWERS.forEach(f => f.visible = true);
  setCedarEnv('clear'); setPollen(0, 0); puff(0, 0); HERO.forEach(h => h.userData.flowers(false)); setFarmEnv('day'); setRice(1, 0); setVeg(1);
  S.background.set('#c8dcec'); S.fog.color.set('#c8dcec'); hemi.intensity = 1.3; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function pollen(t, k) { setCedarEnv(k > 0.5 ? 'haze' : 'clear'); setPollen(k, t); puff(k, t); HERO.forEach(h => h.userData.flowers(k > 0)); }
function me(t, sneeze = 0) { ME.visible = true; ME.position.set(0.4, 0, 6.2); ME.rotation.y = 0.2; ME.userData.head.rotation.x = -0.45 * sneeze; ME.userData.arms[1].rotation.set(-0.6 * sneeze, 0, 0); }
function fCam(u = 0) { look(lerp(0.5, 0.4, u), lerp(2.1, 2.0, u), lerp(10.4, 10.0, u), 0.4, 2.05, -4, 54); }
function shot0(t) { // 0秒＝サムネ：スギ林から立ちのぼる黄色い花粉の雲が、パッと消える
  reset(); lift(0); const k = t < TP ? 1 : 0; pollen(t, k); me(t, 0.3);
  if (!k) { say(pa, t, TP, 0.4, 3.2, 2.5, 0.9); if (t < TP + 1.2) spark.set(clamp((t - TP) / 1.2)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  fCam(ease(clamp(t / 3)) * 0.4); return cedar;
}
function sKushami(t, d) { // マスクを二重にしていた会社員が、くしゃみの途中で止まる
  reset(); lift(240); pollen(t, 0); me(t, t < d * 0.5 ? clamp(t / (d * 0.4)) : 1); if (t > 0.3) say(hakkushon, t, 0.3, 0.7, 2.25, 6.2, 0.62);
  look(1.6, 1.7, 8.6, 0.4, 1.4, 6.2, 50); return cedar;
}
function sNegai(t, d) { // 花粉症の人たちの願いから。毎年2月から、目も鼻もぐしゃぐしゃ
  reset(); lift(240); pollen(t, 1); me(t, 0.2); ME.userData.arms.forEach(a => a.rotation.set(-2.6 + Math.sin(t * 9) * 0.1, 0, 0)); if (t > 0.3) say(gusha, t, 0.3, 0.4, 2.05, 6.2, 1.05);
  look(1.8, 1.9, 9.8, 0.4, 1.5, 6.2, 50); return cedar;
}
function sDay1(t, d) { // 1日目。春の朝、マスクを外して深呼吸
  reset(); lift(240); pollen(t, 0); me(t, 0); const k = t > d * 0.35; MASK.forEach(m => m.visible = !k); if (k) { ME.userData.arms[0].rotation.set(0, 0, -2.4); ME.userData.arms[1].rotation.set(0, 0, 2.4); ME.userData.head.rotation.x = -0.2; }
  if (t > d * 0.45) say(shinkokyu, t, d * 0.45, 0.4, 2.45, 6.2, 1.15); setHud('花粉が消えた', '1日目', 1);
  look(1.6, 1.8, 9.2, 0.4, 1.5, 6.2, 50); return cedar;
}
function sWeek1(t, d) { // 1週間後。洗濯物を、ベランダに干せる
  reset(); lift(220); CLOTHES.forEach((c, i) => { c.rotation.y = Math.sin(t * 2 + i) * 0.15; }); if (t > d * 0.4) say(hoseru, t, d * 0.4, 0, 2.6, 0.3, 0.95); setHud('花粉が消えた', '1週間後', 1);
  look(0.8, 1.6, 6.8, 0, 1.4, 0, 50); return S;
}
function sDake(t, d) { // でも、消えたのは、花粉症だけじゃなかった
  reset(); lift(160); pollen(t, 0); me(t, 0); MASK.forEach(m => m.visible = false); if (t > 0.3) say(dake, t, 0.3, 0.6, 4.2, 1.5, 1.3); fCam(0.8); return cedar;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function pedCam(x) { look(x, 1.6, 8.2, x, 1.1, 0, 50); }
function sRate(t, d) { // 日本人の花粉症は42.5%。スギ花粉症だけで38.8%（2019年の全国調査）
  reset(); lift(330); dataBg(); PA.set(0, 1.9, { color: '#e8b83a', val: '42.5%', t: (t - 0.2) / 0.6 }); const k = t > d * 0.45; PA.set(1, 1.9 * 38.8 / 42.5, { color: '#c8923a', val: k ? '38.8%' : null, show: k, t: (t - d * 0.45) / 0.6 });
  setHud('鼻アレルギーの全国疫学調査', '2019年', 1); setTop(k ? 'スギ花粉症' : '日本人の花粉症', k ? '38.8%' : '42.5%', fade(t, 0.4, d, 0.25), YEL); pedCam(DX); return S;
}
function sNibai(t, d) { // スギ花粉症は、20年で2倍以上に増えていた（1998年は16.2%）
  reset(); lift(330); dataBg(); PB.set(0, 1.9 * 16.2 / 38.8, { color: '#a8a070', val: '16.2%', t: (t - 0.2) / 0.5 }); PB.set(1, 1.9, { color: '#c8923a', val: '38.8%', t: (t - 0.6) / 0.6 });
  if (t > d * 0.5) say(nibai, t, d * 0.5, DX + 40, 2.75, 0.3, 0.95); setHud('スギ花粉症', '1998年→2019年', 1); pedCam(DX + 40); return S;
}
function sMi(t, d) { // ところが、花粉がないと、花は実をつけられない
  reset(); lift(220); const k = clamp((t - d * 0.4) / 0.8); FLOWERS.forEach((f, i) => { f.visible = true; f.scale.setScalar(Math.max(0.01, 1 - k * ((i % 3) * 0.3 + 0.1))); }); if (t > d * 0.45) say(minaranai, t, d * 0.45, CX, 4.6, -1.0, 1.2);
  look(CX + 0.6, 2.6, 4.6, CX, 2.6, -2, 50); return S;
}
function sYonbun(t, d) { // 世界の主な作物の約4分の3は、虫や鳥に花粉を運んでもらって、実りがよくなっている
  reset(); lift(300); dataBg(); CROPS.forEach((c, i) => { const k = easeOut(clamp((t - 0.2 - i * 0.15) / 0.4)); c.scale.setScalar(Math.max(0.01, k)); });
  BEES.forEach((l, i) => { if (t > d * 0.35 + i * 0.2) say(l, t, d * 0.35 + i * 0.2, DX + 80 - 1.8 + i * 1.2, 1.65 + Math.sin(t * 4 + i) * 0.05, 0.2, 0.4); }); if (t > d * 0.5) say(yonbun, t, d * 0.5, DX + 80, 2.45, 0.3, 1.15);
  setHud('IPBES 花粉媒介者の評価（2016）', '世界の主な作物', 1); if (t > d * 0.5) setTop('虫や鳥の受粉で実りがよくなる作物', '約4分の3', fade(t, d * 0.5, d, 0.25), GREEN);
  look(DX + 80, 1.6, 9.0, DX + 80, 1.2, 0, 50); return S;
}
function sAki(t, d) { // 秋。田んぼの稲に、1粒も米が実らない
  reset(); lift(220); setFarmEnv('dusk'); setRice(1, 0.15); FARMER.visible = true; FARMER.position.set(-2.4, 0, -3.2); FARMER.rotation.y = Math.PI * 0.9; FARMER.userData.head.rotation.x = 0.4;
  say(aki, t, 0.2, -4.0, 2.6, -4.0, 0.55); if (t > d * 0.4) say(hitotsubu, t, d * 0.4, -2.4, 2.4, -3.2, 1.5); setHud('花粉が消えた', '秋', 1);
  look(-1.0, 2.6, 2.4, -2.6, 1.0, -5, 50); return farm;
}
function sKekka(t, d) { // 結果：花粉が消えたら、日本人の4割が花粉症から救われ、そして日本中のお米が実らなくなった
  reset(); lift(220); setFarmEnv('dusk'); setRice(1, 0.15); FARMER.visible = true; FARMER.position.set(-2.4, 0, -3.2); FARMER.rotation.y = Math.PI * 0.9; FARMER.userData.head.rotation.x = 0.4;
  setTop('結果：花粉症から救われた人は 4割。でも', 'お米が実らない', fade(t, 0.3, d, 0.25), GOLD); setHud('花粉症 42.5%（2019年）', '稲も花粉で実る', 1);
  look(-1.0, 2.6, 2.4, -2.6, 1.0, -5, 50); return farm;
}
function sDaikin(t, d) { // 春のくしゃみは、毎日ごはんが食べられることの、ささやかな代金だった
  reset(); lift(260); S.background.set('#2e2a3a'); hemi.intensity = 1.2; if (t > d * 0.5) say(daikin, t, d * 0.5, FX, 2.45, 0.4, 0.95);
  look(FX, 2.0, 7.2, FX, 1.5, 0, 50); return S;
}
function sAsk(t) { reset(); lift(150); pollen(t, 0); me(t, 0); MASK.forEach(m => m.visible = false); fCam(0.4); return cedar; }

const NARR = {
  '二重': 'にじゅう', '会社員': 'かいしゃいん', '途中': 'とちゅう', '止まる': 'とまる', '花粉症': 'かふんしょう', '人': 'ひと', '願い': 'ねがい', '毎年2月': 'まいとしにがつ', '目': 'め', '鼻': 'はな',
  '1日目': 'いちにちめ', '春': 'はる', '朝': 'あさ', '外して': 'はずして', '深呼吸': 'しんこきゅう', '1週間後': 'いっしゅうかんご', '洗濯物': 'せんたくもの', '干せる': 'ほせる', '消えた': 'きえた',
  '日本人': 'にほんじん', '42.5%': 'よんじゅうにてんごパーセント', 'スギ花粉症': 'スギかふんしょう', '38.8%': 'さんじゅうはってんはちパーセント', '2019年': 'にせんじゅうきゅうねん', '全国調査': 'ぜんこくちょうさ',
  '20年': 'にじゅうねん', '2倍以上': 'にばいいじょう', '増えて': 'ふえて', '1998年': 'せんきゅうひゃくきゅうじゅうはちねん', '16.2%': 'じゅうろくてんにパーセント', '花粉': 'かふん', '花': 'はな', '実': 'み',
  '世界': 'せかい', '主な': 'おもな', '作物': 'さくもつ', '約4分の3': 'やくよんぶんのさん', '虫': 'むし', '鳥': 'とり', '運んで': 'はこんで', '実り': 'みのり', '秋': 'あき', '田んぼ': 'たんぼ', '稲': 'いね',
  '1粒': 'ひとつぶ', '米': 'こめ', '実らない': 'みのらない', '結果：': '結果、', '結果': 'けっか', '消えたら': 'きえたら', '4割': 'よんわり', '救われ': 'すくわれ', '日本中': 'にっぽんじゅう', '実らなく': 'みのらなく',
  '毎日': 'まいにち', '食べられる': 'たべられる', '代金': 'だいきん',
};
const P = planTimes([
  ['マスクを二重にしていた会社員が、<br>くしゃみの途中で止まる。', sKushami],
  ['花粉症の人たちの願いから。<br>毎年2月から、', (t, d) => sNegai(t, 2 * d)],
  ['目も鼻もぐしゃぐしゃ。', (t, d) => sNegai(t + d, 2 * d)],
  ['1日目。春の朝、<br>マスクを外して深呼吸。', sDay1],
  ['1週間後。洗濯物を、<br>ベランダに干せる。', sWeek1],
  ['でも、消えたのは、<br>花粉症だけじゃなかった。', sDake],
  ['日本人の花粉症は42.5%。<br>スギ花粉症だけで38.8%。', (t, d) => sRate(t, d + 2.0)],
  ['（2019年の全国調査）', (t, d) => sRate(t + 2.0, d + 2.0)],
  ['スギ花粉症は、20年で<br>2倍以上に増えていた。', (t, d) => sNibai(t, d + 2.0)],
  ['（1998年は16.2%）', (t, d) => sNibai(t + 2.0, d + 2.0)],
  ['ところが、花粉がないと、<br>花は実をつけられない。', sMi],
  ['世界の主な作物の約4分の3は、', (t, d) => sYonbun(t, 2 * d)],
  ['虫や鳥に花粉を運んでもらって、<br>実りがよくなっている。', (t, d) => sYonbun(t + d, 2 * d)],
  ['秋。田んぼの稲に、<br>1粒も米が実らない。', sAki],
  ['結果：花粉が消えたら、日本人の<br>4割が花粉症から救われ、', (t, d) => sKekka(t, 2 * d)],
  ['そして日本中のお米が<br>実らなくなった。', (t, d) => sKekka(t + d, 2 * d)],
  ['春のくしゃみは、毎日ごはんが<br>食べられることの、', (t, d) => sDaikin(t, 2 * d)],
  ['ささやかな代金だった。', (t, d) => sDaikin(t + d, 2 * d)],
  ['花粉症、ある？ ない？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0818',
    v2: true,
    tt: 'main',
    hookLine: 'スギ林から立ちのぼる黄色い花粉の雲が、パッと消える。',
    hookType: 'H2',
    cat: '生き物・動物',
    title: 'もしも世界中から、花粉が一瞬で消えたら？',
    titleHtml: 'もしも世界中から、<br>花粉が一瞬で<br>消えたら？',
    mood: 'mystery', seed: 818, hits: [TP, P.at(6, 0.1), P.at(10, 0.1)], risers: [P.at(5)], impacts: [P.at(6, 0.3), P.at(8, 0.5), P.at(11, 0.3), P.at(13, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'whoosh'], [P.at(5, 0.3), 'meter', 0.3], [P.at(12, 0.3), 'meter', 0.5]],
    narr: NARR,
    ask: '花粉症、ある？ ない？',
    caption: 'もしも世界中から、花粉が一瞬で消えたら？\n\nスギ林から立ちのぼる黄色い花粉の雲が、パッと消える。\nマスクを二重にしていた会社員が、くしゃみの途中で止まる。\n1日目。春の朝、マスクを外して深呼吸。\n1週間後。洗濯物を、ベランダに干せる。\n\nでも、消えたのは、花粉症だけじゃなかった。\n日本人の花粉症は42.5%。スギ花粉症だけで38.8%（2019年の全国調査）。20年で2倍以上に増えていた（1998年は16.2%）。\nところが、花粉がないと、花は実をつけられない。\n世界の主な作物の約4分の3は、虫や鳥に花粉を運んでもらって、実りがよくなっている。\n\n結果：花粉が消えたら、日本人の4割が花粉症から救われ、そして日本中のお米が実らなくなった。\n春のくしゃみは、毎日ごはんが食べられることの、ささやかな代金だった。\n\n花粉症の友だちに送って。\n\n花粉症、ある？ ない？ コメントで教えて。\n\n出典：松原篤ほか 鼻アレルギーの全国疫学調査2019（日本耳鼻咽喉科学会会報2020・耳鼻咽喉科医とその家族が対象）、IPBES 花粉媒介者の評価報告書 政策決定者向け要約（2016・環境省訳）\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '花粉症', 'スギ花粉', '花粉'],
    endStats: [['日本人の花粉症', '42.5%', 'スギ花粉症は38.8%・2019年'], ['スギ花粉症', '20年で2倍以上', '1998年は16.2%'], ['虫や鳥の受粉で実りがよくなる作物', '約4分の3', 'IPBES（2016）']],
    sources: '出典：鼻アレルギーの全国疫学調査2019<br>IPBES 花粉媒介者の評価報告書（2016）<br>※人物は架空です',
  },
});
