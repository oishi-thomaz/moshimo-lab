import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable, makeSteam } from '../scenes/home.js';
import { makeZashiki, sitZ, makeJug } from '../scenes/zashiki.js';
import { makeRiceBowl } from '../scenes/foodlineup.js';
import { makeDataStage, makePeds } from '../scenes/datakit.js';

// もしも30歳から、基礎代謝の数字が頭の上に出たら？（台本 S229・C ネットの本音（年々太りやすくなる）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。焼肉屋で同じ量を食べる、25歳の娘と55歳の母の頭の上に、基礎代謝の数字がピコンと出る。
// 数字（一次資料で確認・2026/12/12）：厚生労働省 日本人の食事摂取基準（2025年版）策定検討会報告書 基礎代謝基準値（kcal/kg体重/日）
//  女性 18〜29歳22.1・30〜49歳21.9・50〜64歳20.7、男性 18〜29歳23.7・30〜49歳22.5・50〜64歳21.8。
//  1,171・1,097kcal は 53kg×基準値 の単純計算、74kcal×365日＝約2万7,000kcal も単純計算と画面に出す。ごはん1杯150g 234kcal（日本食品標準成分表 八訂）。
//  飲み会の人たちの数字も 体重×基準値 の単純計算（架空の人）。体脂肪何kg とは言わない。母の体型を笑わない

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', BLUE = '#7fc8ff', PINK = '#ff9ac0';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#2a2228', ground: '#3a3438' });
// ---------- A：焼肉屋（原点） ----------
room({ x: 0, w: 8, d: 6, h: 3.0, wall: '#5a4234', floor: '#3a2e28' });
const TBL = makeTable({ w: 1.6, d: 0.9, color: '#5a3a28' }); TBL.position.set(0, 0, -1.2); S.add(TBL);
const GRILL = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 20), mat('#2a2a2e')); GRILL.position.set(0, 0.77, -1.2); S.add(GRILL);
const NET = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.01, 20), mat('#8a8a90')); NET.position.set(0, 0.81, -1.2); S.add(NET);
const MEAT = []; for (let i = 0; i < 6; i++) { const m = box(0.12, 0.02, 0.08, mat('#c8584a')); m.position.set(-0.15 + (i % 3) * 0.15, 0.83, -1.3 + Math.floor(i / 3) * 0.18); m.rotation.y = i; S.add(m); MEAT.push(m); }
const SMOKE = makeSteam(8, { w: 0.5, d: 0.4, h: 1.2 }); SMOKE.scale.setScalar(0.4); SMOKE.position.set(0, 0.85, -1.2); S.add(SMOKE);
const lampY = new THREE.PointLight(0xffd8a8, 12, 6, 1.2); lampY.position.set(0, 2.4, -0.8); S.add(lampY);
const DAUGHTER = makeWoman({ shirt: '#e8a0c0', hair: '#3a2620' }); S.add(DAUGHTER);
const MOTHER = makeWoman({ shirt: '#7a8ab0', hair: '#5a4a40' }); S.add(MOTHER);
const TONG = box(0.03, 0.03, 0.34, mat('#c0c4cc')); S.add(TONG);
const KD = label('1,171kcal', { w: 640, size: 120, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.62 }); S.add(KD);
const KM = label('1,097kcal', { w: 640, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.62 }); S.add(KM);
const A25 = label('25歳', { w: 256, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.28 }); S.add(A25);
const A55 = label('55歳', { w: 256, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.28 }); S.add(A55);
const piko = label('ピコン', { w: 384, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.36 }); S.add(piko);
const spark = makeSparkles(80, 0.035, 0xfff0b0); S.add(spark.points); spark.init([[-0.55, 2.0, -1.2], [0.55, 2.0, -1.2]], 0.3, 0.4);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.34 }); S.add(katamaru);
const honne = label('食べる量は同じ なのに 体重だけ増える', { w: 1500, size: 84, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.6 }); S.add(honne);
const BOWL = makeRiceBowl(); BOWL.scale.setScalar(0.3); S.add(BOWL);
const okawari = label('おかわり？', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.5 }); S.add(okawari);
const shoene = label('省エネに なっていた', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.0 }); S.add(shoene);
const honto = label('年をとると 代謝は下がる？', { w: 1100, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.25 }); S.add(honto);
// ---------- B：飲み会（x=60） ----------
const BX = 60;
const Z = makeZashiki(S, { x: BX, w: 7.4, d: 6, seats: 3 });
const SEATS = Z.userData.seats;
const NOMI = [makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }), makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), makeSuit({ old: true, bald: true, jacket: '#2a2e38', glasses: true })]; NOMI.forEach(p => S.add(p));
const NK = ['1,422kcal', '1,095kcal', '1,482kcal'].map((s, i) => { const l = label(s, { w: 640, size: 120, color: '#fff', bg: ['rgba(60,150,90,.97)', 'rgba(60,110,180,.97)', 'rgba(214,30,40,.97)'][i], sx: 0.62 }); S.add(l); return l; });
const NJ = NOMI.map(() => { const j = makeJug({ liquid: 'beer', h: 0.22 }); S.add(j); return j; });
const tanjun = label('体重 × 基礎代謝基準値（単純計算）', { w: 1400, size: 80, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 1.5 }); S.add(tanjun);
// ---------- C：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const PF = makePeds(S, { x: DX, names: ['18〜29歳', '30〜49歳', '50〜64歳'], gap: 1.6, w: 1.0, d: 0.8, nameSize: 0.7, valSize: 0.75 });
makeDataStage(S, { x: DX + 40 });
const PM = makePeds(S, { x: DX + 40, names: ['18〜29歳', '50〜64歳'], gap: 2.0, w: 1.2, d: 0.8, nameSize: 0.75, valSize: 0.85 });
const womanL = label('女性', { w: 384, size: 110, color: '#fff', bg: 'rgba(200,90,138,.97)', sx: 0.45 }); S.add(womanL);
const manL = label('男性', { w: 384, size: 110, color: '#fff', bg: 'rgba(74,122,200,.97)', sx: 0.45 }); S.add(manL);
const shita = label('台の高さは 差を大きく表示', { w: 900, size: 92, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 1.0 }); S.add(shita);
makeDataStage(S, { x: DX + 80 });
const BIGB = makeRiceBowl(); BIGB.scale.setScalar(2.2); BIGB.position.set(DX + 80, 0, 0); S.add(BIGB);
const THIRD = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2 / 3, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff8a6a' })); THIRD.scale.set(2.25, 2.25 * 0.6, 2.25); THIRD.position.set(DX + 80, 0.34 * 2.2 + 0.01, 0); S.add(THIRD);
const kcal74 = label('1日 約74kcal', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.95 }); S.add(kcal74);
const meshi = label('ごはん1杯 234kcal', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(meshi);
const sanbun = label('3分の1杯ぶん', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,190,150,.98)', sx: 0.85 }); S.add(sanbun);

const LABELS = [KD, KM, A25, A55, piko, katamaru, honne, okawari, shoene, honto, ...NK, tanjun, womanL, manL, shita, kcal74, meshi, sanbun];
const PEOPLE = [DAUGHTER, MOTHER, ...NOMI];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; TONG.visible = false; BOWL.visible = false; NJ.forEach(j => j.visible = false); SMOKE.visible = false;
  PF.hide(); PM.hide(); BIGB.visible = false; THIRD.visible = false; S.background.set('#2a2228'); S.fog.color.set('#2a2228'); hemi.intensity = 1.25; sun.intensity = 0.6;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function yakiniku(t, freeze = 0) { SMOKE.visible = true; SMOKE.userData.set(1, t);
  [[DAUGHTER, -0.55], [MOTHER, 0.55]].forEach(([p, x], i) => { p.visible = true; p.position.set(x, 0, -2.0); poseSit(p); p.userData.arms.forEach(a => a.rotation.x = -1.2); p.userData.head.rotation.x = 0.2; });
  MOTHER.userData.arms[1].rotation.set(-1.45, 0, 0.1); MOTHER.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.15); MOTHER.userData.arms[1].localToWorld(v); TONG.visible = true; TONG.position.copy(v); TONG.rotation.x = 0.3;
  if (freeze) MOTHER.userData.head.rotation.x = -0.35 * freeze; }
function yCam(u = 0) { look(lerp(0.3, 0.1, u), 2.2, lerp(1.9, 1.6, u), 0, 1.8, -1.8, 52); }
function heads(t, t0) { if (t <= t0) return; say(KD, t, t0, -0.55, 1.9, -2.0, 0.5); say(KM, t, t0 + 0.06, 0.55, 1.9, -2.0, 0.5); say(A25, t, t0, -0.55, 1.68, -1.95, 0.2); say(A55, t, t0 + 0.06, 0.55, 1.68, -1.95, 0.2); }
function shot0(t) { // 0秒＝サムネ：焼肉屋で同じ量を食べる、25歳の娘と55歳の母の頭の上に、基礎代謝の数字がピコンと出る
  reset(); lift(0); yakiniku(t); heads(t, TP);
  if (t > TP) { say(piko, t, TP + 0.1, 0.0, 1.78, -1.9, 0.3); if (t < TP + 0.6) spark.set(clamp((t - TP) / 0.6)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  yCam(ease(clamp(t / 3)) * 0.4); return S;
}
function sKatamaru(t, d) { // 娘は1,171kcal。母は1,097kcal。母がトングを持ったまま固まる
  reset(); lift(200); yakiniku(t, t > d * 0.5 ? 1 : 0); heads(9, 0);
  if (t > d * 0.55) say(katamaru, t, d * 0.55, 0.85, 1.75, -1.9, 0.3);
  setTop('基礎代謝（53kg×基準値・単純計算）', t < d * 0.5 ? '娘 1,171kcal' : '母 1,097kcal', fade(t, 0.2, d, 0.25), t < d * 0.5 ? GREEN : RED);
  yCam(0.6); return S;
}
function sHonne(t, d) { // アラフォーたちの本音から。食べる量は同じなのに、体重だけ増える
  reset(); lift(200); yakiniku(t, 0.5); heads(9, 0); if (t > 0.3) say(honne, t, 0.3, 0, 2.15, -1.9, 1.5);
  yCam(0.8); return S;
}
function sOkawari(t, d) { // 1日目。母は、ごはんのおかわりの前に、頭の上の数字を見上げる
  reset(); lift(330); yakiniku(t); MOTHER.userData.head.rotation.x = -0.5 * ease(clamp((t - d * 0.3) / 0.5)); MOTHER.userData.arms[0].rotation.x = -1.5; MOTHER.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.1); MOTHER.userData.arms[0].localToWorld(v); BOWL.visible = true; BOWL.position.set(v.x, v.y - 0.08, v.z);
  say(KM, t, -1, 0.55, 1.9, -2.0, 0.5); say(okawari, t, 0.2, 0.0, 1.65, -1.6, 0.42);
  setHud('頭の上に 基礎代謝', '1日目', 1);
  look(1.8, 2.0, 0.9, 0.3, 1.5, -2.0, 50); return S;
}
function sNomikai(t, d) { // 1週間後。会社の飲み会で、全員の頭の上に数字が並ぶ
  reset(); lift(220); S.background.set('#2a2228');
  NOMI.forEach((p, i) => { const s = SEATS[i * 2]; sitZ(p, s); p.userData.arms[0].rotation.x = -1.3; p.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.05); p.userData.arms[0].localToWorld(v); NJ[i].visible = true; NJ[i].position.set(v.x, v.y - 0.12, v.z); if (t > 0.3 + i * 0.25) say(NK[i], t, 0.3 + i * 0.25, s.x, 1.55, s.z, 0.5); });
  if (t > d * 0.5) say(tanjun, t, d * 0.5, BX, 2.15, -1.6, 1.45);
  setHud('頭の上に 基礎代謝', '1週間後', 1);
  look(BX, 2.3, 5.0, BX, 1.1, -0.9, 50); return S;
}
function sHonto(t, d) { // でも、本当に、年をとると代謝は下がるのか
  reset(); lift(200); yakiniku(t); heads(9, 0); if (t > 0.3) say(honto, t, 0.3, 0, 2.15, -1.9, 1.2); yCam(0.6); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
const H = (v) => (v - 18) / (24 - 18) * 1.9; // 台の高さ（18kcal を床にした 見やすさのための軸）
function pedCam(x) { look(x, 1.6, 8.4, x, 1.1, 0, 50); }
function sWoman1(t, d) { // 体重1kgあたりの基礎代謝は、18〜29歳の女性で22.1kcal
  reset(); lift(330); dataBg(); PF.set(0, H(22.1), { color: '#c85a8a', val: '22.1', t: (t - 0.2) / 0.6 }); say(womanL, t, 0.1, DX - 0.8, 2.75, 0.3, 0.42); say(shita, t, 0.3, DX + 0.6, 2.75, 0.3, 0.95);
  setHud('基礎代謝基準値（kcal）', '食事摂取基準2025年版', 1); setTop('18〜29歳の女性（体重1kgあたり）', '22.1kcal', fade(t, 0.4, d, 0.25), PINK);
  pedCam(DX); return S;
}
function sWoman2(t, d) { // 30〜49歳で21.9kcal。50〜64歳で20.7kcal
  reset(); lift(330); dataBg(); PF.set(0, H(22.1), { color: '#c85a8a', val: '22.1' }); PF.set(1, H(21.9), { color: '#b8628a', val: '21.9', t: (t - 0.2) / 0.5 }); const k = t > d * 0.5; PF.set(2, H(20.7), { color: '#d84a3a', val: k ? '20.7' : null, show: k, t: (t - d * 0.5) / 0.5 });
  say(womanL, t, -1, DX, 2.75, 0.3, 0.42); setHud('基礎代謝基準値（kcal）', '女性・体重1kgあたり', 1);
  setTop(k ? '50〜64歳の女性' : '30〜49歳の女性', k ? '20.7kcal' : '21.9kcal', fade(t, 0.3, d, 0.25), k ? RED : PINK); pedCam(DX); return S;
}
function sMan(t, d) { // 男性も、23.7kcal から 21.8kcal に下がる
  reset(); lift(330); dataBg(); PM.set(0, H(23.7), { color: '#4a7ac8', val: '23.7', t: (t - 0.2) / 0.5 }); PM.set(1, H(21.8), { color: '#d84a3a', val: '21.8', show: t > d * 0.4, t: (t - d * 0.4) / 0.5 });
  say(manL, t, 0.1, DX + 40, 2.75, 0.3, 0.42); setHud('基礎代謝基準値（kcal）', '男性・体重1kgあたり', 1); pedCam(DX + 40); return S;
}
function sDiff(t, d) { // 同じ53kgでも、25歳と55歳の差は、1日約74kcal（単純計算）
  reset(); lift(300); dataBg(); BIGB.visible = true; say(kcal74, t, 0.3, DX + 80, 2.4, 0.4, 0.95);
  setHud('53kg × (22.1 − 20.7)', '単純計算', 1); setTop('25歳と55歳の差（単純計算）', '1日 約74kcal', fade(t, 0.3, d, 0.25), RED);
  look(DX + 80, 2.0, 7.2, DX + 80, 1.5, 0, 50); return S;
}
function sMeshi(t, d) { // ごはん1杯は234kcal。毎日、ごはん3分の1杯ぶん、何もしなくても燃えにくくなっていた
  reset(); lift(300); dataBg(); BIGB.visible = true; THIRD.visible = t > d * 0.4; say(meshi, t, 0.2, DX + 80, 2.45, 0.4, 1.05); if (t > d * 0.45) say(sanbun, t, d * 0.45, DX + 80, 1.95, 0.6, 0.85);
  setHud('ごはん1杯150g', '日本食品標準成分表', 1);
  look(DX + 80, 2.0, 7.2, DX + 80, 1.5, 0, 50); return S;
}
function sKekka(t, d) { // 結果：同じ量を食べても、55歳の母は、1年で約2万7,000kcal 燃えにくくなっていた
  reset(); lift(300); yakiniku(t); say(KM, t, -1, 0.55, 1.9, -2.0, 0.5); say(A55, t, -1, 0.55, 1.68, -1.95, 0.2);
  setTop('結果：55歳の母が 1年で燃えにくくなった分（単純計算）', '約2万7,000kcal', fade(t, 0.3, d, 0.25), GOLD); setHud('74kcal × 365日', '単純計算', 1);
  yCam(0.5); return S;
}
function sShoene(t, d) { // 太ったのは、食べすぎじゃなく、体が毎日ちょっとずつ、省エネになっていただけだった
  reset(); lift(300); yakiniku(t); say(KM, t, -1, 0.55, 1.9, -2.0, 0.5); MOTHER.userData.head.rotation.x = 0;
  if (t > d * 0.5) say(shoene, t, d * 0.5, 0.0, 2.15, -1.9, 0.95);
  yCam(0.5); return S;
}
function sAsk(t) { reset(); lift(150); yakiniku(t); heads(9, 0); yCam(0.4); return S; }

const NARR = {
  '娘': 'むすめ', '1,171kcal': 'せんひゃくななじゅういちキロカロリー', '母': 'はは', '1,097kcal': 'せんきゅうじゅうななキロカロリー', '持った': 'もった', '固まる': 'かたまる', '本音': 'ほんね',
  '食べる': 'たべる', '量': 'りょう', '同じ': 'おなじ', '体重': 'たいじゅう', '増える': 'ふえる', '1日目': 'いちにちめ', '前': 'まえ', '頭': 'あたま', '上': 'うえ', '数字': 'すうじ', '見上げる': 'みあげる',
  '1週間後': 'いっしゅうかんご', '会社': 'かいしゃ', '飲み会': 'のみかい', '全員': 'ぜんいん', '並ぶ': 'ならぶ', '本当に': 'ほんとうに', '年': 'とし', '代謝': 'たいしゃ', '下がる': 'さがる',
  '体重1kg': 'たいじゅういちキロ', '基礎代謝': 'きそたいしゃ', '18〜29歳': 'じゅうはっさいからにじゅうきゅうさい', '女性': 'じょせい', '22.1kcal': 'にじゅうにてんいちキロカロリー',
  '30〜49歳': 'さんじゅっさいからよんじゅうきゅうさい', '21.9kcal': 'にじゅういってんきゅうキロカロリー', '50〜64歳': 'ごじゅっさいからろくじゅうよんさい', '20.7kcal': 'にじゅってんななキロカロリー',
  '男性': 'だんせい', '23.7kcal': 'にじゅうさんてんななキロカロリー', '21.8kcal': 'にじゅういってんはちキロカロリー', '53kg': 'ごじゅうさんキロ', '25歳': 'にじゅうごさい', '55歳': 'ごじゅうごさい',
  '差': 'さ', '1日約74kcal': 'いちにちやくななじゅうよんキロカロリー', '1杯': 'いっぱい', '234kcal': 'にひゃくさんじゅうよんキロカロリー', '毎日': 'まいにち', '3分の1杯': 'さんぶんのいっぱい',
  '何も': 'なにも', '燃えにくく': 'もえにくく', '結果：': '結果、', '結果': 'けっか', '1年': 'いちねん', '約2万7,000kcal': 'やくにまんななせんキロカロリー', '太った': 'ふとった', '食べすぎ': 'たべすぎ',
  '体': 'からだ', '省エネ': 'しょうエネ', '20代': 'にじゅうだい', '何kg': 'なんキロ', '増えた': 'ふえた',
};
const P = planTimes([
  ['娘は1,171kcal。母は1,097kcal。', (t, d) => sKatamaru(t, 2 * d)],
  ['母がトングを持ったまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['アラフォーたちの本音から。<br>食べる量は同じなのに、', (t, d) => sHonne(t, 2 * d)],
  ['体重だけ増える。', (t, d) => sHonne(t + d, 2 * d)],
  ['1日目。母は、<br>ごはんのおかわりの前に、', (t, d) => sOkawari(t, 2 * d)],
  ['頭の上の数字を見上げる。', (t, d) => sOkawari(t + d, 2 * d)],
  ['1週間後。会社の飲み会で、<br>全員の頭の上に数字が並ぶ。', sNomikai],
  ['でも、本当に、<br>年をとると代謝は下がるのか。', sHonto],
  ['体重1kgあたりの基礎代謝は、<br>18〜29歳の女性で22.1kcal。', sWoman1],
  ['30〜49歳で21.9kcal。<br>50〜64歳で20.7kcal。', sWoman2],
  ['男性も、23.7kcal から<br>21.8kcal に下がる。', sMan],
  ['同じ53kgでも、<br>25歳と55歳の差は、', (t, d) => sDiff(t, 2 * d)],
  ['1日約74kcal。（単純計算）', (t, d) => sDiff(t + d, 2 * d)],
  ['ごはん1杯は234kcal。', (t, d) => sMeshi(t, d + 3.6)],
  ['毎日、ごはん3分の1杯ぶん、<br>何もしなくても燃えにくくなっていた。', (t, d) => sMeshi(t + 3.6, d + 3.6)],
  ['結果：同じ量を食べても、<br>55歳の母は、1年で', (t, d) => sKekka(t, 2 * d)],
  ['約2万7,000kcal<br>燃えにくくなっていた。', (t, d) => sKekka(t + d, 2 * d)],
  ['太ったのは、食べすぎじゃなく、', (t, d) => sShoene(t, 2 * d)],
  ['体が毎日ちょっとずつ、<br>省エネになっていただけだった。', (t, d) => sShoene(t + d, 2 * d)],
  ['20代のころより、何kg増えた？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0813',
    v2: true,
    tt: 'main',
    hookLine: '焼肉屋で同じ量を食べる、25歳の娘と55歳の母の頭の上に、基礎代謝の数字がピコンと出る。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '体・健康',
    title: 'もしも30歳から、基礎代謝の数字が頭の上に出たら？',
    titleHtml: 'もしも30歳から、<br>基礎代謝の数字が<br>頭の上に出たら？',
    mood: 'mystery', seed: 813, hits: [TP, P.at(7, 0.1), P.at(10, 0.1)], risers: [P.at(6)], impacts: [P.at(7, 0.3), P.at(8, 0.6), P.at(10, 0.3), P.at(13, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(5, 0.3), 'bubble'], [P.at(6, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '20代のころより、何kg増えた？',
    caption: 'もしも30歳から、基礎代謝の数字が頭の上に出たら？\n\n焼肉屋で同じ量を食べる、25歳の娘と55歳の母の頭の上に、基礎代謝の数字がピコンと出る。\n娘は1,171kcal。母は1,097kcal（53kg×基準値の単純計算）。\nアラフォーたちの本音。食べる量は同じなのに、体重だけ増える。\n\n体重1kgあたりの基礎代謝は、18〜29歳の女性で22.1kcal、30〜49歳で21.9kcal、50〜64歳で20.7kcal（日本人の食事摂取基準2025年版）。\n男性も、23.7kcal から 21.8kcal に下がる。\n同じ53kgでも、25歳と55歳の差は、1日約74kcal（単純計算）。\nごはん1杯は234kcal。毎日、ごはん3分の1杯ぶん、何もしなくても燃えにくくなっていた。\n\n結果：同じ量を食べても、55歳の母は、1年で約2万7,000kcal燃えにくくなっていた（74kcal×365日の単純計算）。\n太ったのは、食べすぎじゃなく、体が毎日ちょっとずつ、省エネになっていただけだった。\n\nアラフォーの友だち・母に送って。\n\n20代のころより、何kg増えた？ コメントで教えて。\n\n出典：厚生労働省 日本人の食事摂取基準（2025年版）基礎代謝基準値、日本食品標準成分表（八訂）\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '基礎代謝', 'アラフォー', 'ダイエット'],
    endStats: [['女性の基礎代謝（体重1kgあたり）', '22.1→20.7kcal', '18〜29歳→50〜64歳'], ['53kgで 25歳と55歳の差', '1日 約74kcal', 'ごはん3分の1杯ぶん・単純計算'], ['1年では', '約2万7,000kcal', '単純計算']],
    sources: '出典：厚生労働省 日本人の食事摂取基準（2025年版）<br>日本食品標準成分表（八訂）<br>※人物は架空です',
  },
});
