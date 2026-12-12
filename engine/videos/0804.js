import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeSteam } from '../scenes/home.js';
import { makeZashiki, sitZ, makeJug } from '../scenes/zashiki.js';
import { makeNomiya, makeRamen } from '../scenes/yokocho.js';
import { makeDataStage, makePeds } from '../scenes/datakit.js';

// もしも50歳の男の、3人に1人が独身になったら？（台本 S228・C ネットの本音・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。50歳の同窓会で、男たちの左手の指輪が3人に1人ポロッと消える。
// 数字（一次資料で確認・2026/12/12）：国立社会保障・人口問題研究所 人口統計資料集 表6-23（50歳時の未婚割合。国勢調査の45〜49歳と50〜54歳の平均・不詳補完値）
//  2020年 男28.25%・女17.81%、2015年 男24.77%（女14.89%）。30人×28.25%＝約8人、1÷0.2825＝約3.5 は単純計算と画面に出す。
// 独身の人を笑わない（叩くのは 何か問題があるんでしょ という世間の空気）。実在の店・ロゴは出さない

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff', PINK = '#ff9ac0';
const { S, flat, hemi, sun } = makeSet({ bg: '#2a2228', ground: '#3a3438' }); hemi.intensity = 1.25;
// ---------- A：同窓会の座敷（原点） ----------
const Z = makeZashiki(S, { x: 0, w: 7.4, d: 6, seats: 3 });
const SEATS = Z.userData.seats; // 0,2,4 奥（カメラを向く） 1,3,5 手前
const MEN = [
  makeSuit({ old: true, jacket: '#3a4256', tie: '#c8a030', hair: '#6a6a6a' }), makeSuit({ old: true, bald: true, jacket: '#2e3442', tie: '#3a6ab2', glasses: true }),
  makeSuit({ old: true, jacket: '#3a4a3a', tie: '#c8503a', glasses: true }),
]; MEN.forEach(p => S.add(p));
const MSEAT = [0, 2, 4]; // 奥の3席（カメラを向く）
const SINGLE = [1]; // 3人に1人（まん中の人）の指輪が消える
const ringM = new THREE.MeshBasicMaterial({ color: '#ffd84a' });
const RINGS = MEN.map(p => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 8, 18), ringM); r.position.set(0, -0.56, 0); r.rotation.x = Math.PI / 2; p.userData.arms[1].add(r); return r; });
const FALL = SINGLE.map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 8, 18), ringM); S.add(r); return r; });
const JUGS = MEN.map(() => { const j = makeJug({ liquid: 'beer', h: 0.24 }); S.add(j); return j; });
const spark = makeSparkles(80, 0.05, 0xffe08a); S.add(spark.points); spark.init([[SEATS[2].x + 0.35, 1.9, SEATS[2].z + 0.2]], 0.3, 0.5);
const poro = label('ポロッ', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(poro);
const sannin = label('3人に1人', { w: 640, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.95 }); S.add(sannin);
const seken = label('何か問題 あるんでしょ', { w: 1100, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.45 }); S.add(seken);
const DOKU = [0].map(() => { const l = label('独身', { w: 384, size: 110, color: '#2a1a00', bg: 'rgba(155,232,106,.97)', sx: 0.42 }); S.add(l); return l; });
const juken = label('受験の話', { w: 512, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.62 }); S.add(juken);
const oshi = label('推しの話', { w: 512, size: 100, color: '#fff', bg: 'rgba(240,110,160,.97)', sx: 0.62 }); S.add(oshi);
const kintore = label('筋トレの話', { w: 640, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.72 }); S.add(kintore);
const moshi = label('本当に もしも？', { w: 900, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(moshi);

// ---------- B：ラーメン屋（x=120・夜） ----------
const BX = 120;
flat(30, 14, '#3a3a42', BX, 0);
const SHOP = makeNomiya({ w: 3.4, h: 3.0, body: '#5a3a2a', noren: '#8a2a2a', word: '麺' }); SHOP.position.set(BX, 0, -2.6); S.add(SHOP);
const NEI = [makeNomiya({ body: '#4a4a3a', word: '酒' }), makeNomiya({ body: '#3a4a4a', word: '食' })]; NEI[0].position.set(BX - 3.8, 0, -2.8); NEI[1].position.set(BX + 3.8, 0, -2.8); NEI.forEach(n => S.add(n));
const shopLight = new THREE.PointLight(0xffd8a0, 18, 10, 1.2); shopLight.position.set(BX, 2.5, 1.0); S.add(shopLight);
const WALKER = makeSuit({ old: true, jacket: '#3a4256', tie: '#c8a030', hair: '#6a6a6a' }); S.add(WALKER);
const RAMEN = makeRamen(); S.add(RAMEN);
const COUNTER = box(2.6, 0.9, 0.55, mat('#8a5a34')); COUNTER.position.set(BX, 0.45, -1.0); S.add(COUNTER);
const STOOL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 12), mat('#c8242c')); STOOL.position.set(BX, 0.275, -0.35); S.add(STOOL);
const STEAM = makeSteam(12, { w: 0.4, d: 0.3, h: 0.7 }); S.add(STEAM);
const manzoku = label('満足', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(155,232,106,.97)', sx: 0.5 }); S.add(manzoku);

// ---------- C：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const PA = makePeds(S, { x: DX, names: ['男', '女'], gap: 2.0, w: 1.2, d: 0.8, nameSize: 0.5, valSize: 1.0 });
const PB = makePeds(S, { x: DX + 40, names: ['2015年', '2020年'], gap: 2.0, w: 1.2, d: 0.8, nameSize: 0.7, valSize: 1.0 });
makeDataStage(S, { x: DX + 40 });
const pt = label('5年で +3.5ポイント', { w: 1000, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.4 }); S.add(pt);
// 同窓会の男30人（8人が独身）
const EX = DX + 80;
makeDataStage(S, { x: EX });
const THIRTY = []; for (let i = 0; i < 30; i++) { const p = makeMan({ shirt: ['#2f4a7a', '#3f8f6b', '#8a7a5a', '#59606e', '#6a5a7a'][i % 5], hair: ['#1d1a19', '#9a9a9a', '#6a6a6a'][i % 3], bald: i % 4 === 1 }); p.position.set(EX - 3.6 + (i % 10) * 0.8, 0, -1.0 - Math.floor(i / 10) * 1.1); S.add(p); THIRTY.push(p); }
const EIGHT = [2, 6, 9, 13, 17, 21, 24, 28];
const GREENS = EIGHT.map(i => { const p = makeMan({ shirt: '#5ac85a', hair: THIRTY[i].userData.head ? '#1d1a19' : '#1d1a19' }); p.position.copy(THIRTY[i].position); p.visible = false; S.add(p); return p; });
const discM = new THREE.MeshBasicMaterial({ color: '#9be86a', transparent: true, depthWrite: false });
const DISCS = EIGHT.map(i => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), discM); d.rotation.x = -Math.PI / 2; d.position.set(THIRTY[i].position.x, 0.02, THIRTY[i].position.z); d.renderOrder = -0.7; S.add(d); return d; });
const hachi = label('8人は 独身', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(155,232,106,.97)', sx: 1.0 }); S.add(hachi);
const futsuu = label('ふつうの人', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(futsuu);

const LABELS = [poro, sannin, seken, ...DOKU, juken, oshi, kintore, moshi, manzoku, pt, hachi, futsuu];
function reset() {
  [...MEN, WALKER].forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; PA.hide(); PB.hide();
  RINGS.forEach(r => r.visible = true); FALL.forEach(r => r.visible = false); JUGS.forEach(j => j.visible = false); RAMEN.visible = false; STEAM.visible = false;
  S.background.set('#2a2228'); S.fog.color.set('#2a2228'); hemi.intensity = 1.25; sun.intensity = 0.85; DISCS.forEach(d => d.visible = false); GREENS.forEach(p => p.visible = false); discM.opacity = 1;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
// 座らせる。toast 0..1 でジョッキを上げる、lookHand 0..1 で左手を見る
function seat(toast = 0, lookHand = 0, t = 0) { // toast 0..1 で右手のジョッキと左手を上げる、lookHand 0..1 で左手を見下ろす
  MEN.forEach((p, i) => {
    sitZ(p, SEATS[MSEAT[i]]); const u = p.userData; const lh = SINGLE.includes(i) ? lookHand : 0;
    u.arms[0].rotation.set(-1.0 - 0.9 * toast, 0, 0.35);
    u.arms[1].rotation.set(-1.25 - 0.25 * toast * (1 - lh) + 0.15 * lh, 0, -0.25); u.head.rotation.x = 0.45 * lh; u.head.rotation.y = -0.35 * lh;
    p.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.05); u.arms[0].localToWorld(v); JUGS[i].visible = true; JUGS[i].position.set(v.x, v.y - 0.12, v.z);
  });
}
function dropRings(t, t0) { // 指輪がポロッと落ちる
  SINGLE.forEach((si, k) => {
    const u = clamp((t - t0) / 0.5); if (u <= 0) return; RINGS[si].visible = false;
    const p = MEN[si]; p.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.56, 0); p.userData.arms[1].localToWorld(v);
    const r = FALL[k]; r.visible = u < 1; r.position.set(v.x + 0.1 * u, lerp(v.y, Z.userData.tableY + 0.05, u * u), v.z + 0.4 * u); r.rotation.set(u * 6, u * 3, 0);
  });
  if (t > t0 && t < t0 + 0.6) spark.set(clamp((t - t0) / 0.6));
}
function zCam(u = 0) { look(0, lerp(2.0, 1.9, u), lerp(4.9, 4.5, u), 0, 1.0, -0.9, 50); }
function shot0(t) { // 0秒＝サムネ：50歳の同窓会で、男たちの左手の指輪が、3人に1人ポロッと消える
  reset(); lift(0); seat(1, 0, t); dropRings(t, TP);
  if (t > TP) { say(poro, t, TP, SEATS[2].x + 0.62, 1.55, SEATS[2].z + 0.35, 0.55); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  zCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sFreeze(t, d) { // 乾杯しかけた男たちが、自分の左手を見て固まる
  reset(); lift(240); const k = ease(clamp((t - 0.2) / 0.6)); seat(1 - k * 0.6, k, t); SINGLE.forEach(i => RINGS[i].visible = false);
  FALL.forEach(r => { r.visible = true; r.position.set(SEATS[2].x + 0.1, Z.userData.tableY + 0.05, SEATS[2].z + 0.4); r.rotation.set(Math.PI / 2, 0, 0); });
  if (t > d * 0.5) say(sannin, t, d * 0.5, 0, 2.05, -1.0, 0.9);
  zCam(0.5);
  return S;
}
function sSeken(t, d) { // 世間の声から。50歳で独身なんて、何か問題があるんでしょ
  reset(); lift(240); seat(0.2, 0.6, t); SINGLE.forEach(i => RINGS[i].visible = false);
  if (t > 0.3) say(seken, t, 0.3, 0.3, 1.8, -0.9, 1.2);
  const u = ease(clamp(t / d)); look(lerp(0.6, 0.3, u), 1.7, lerp(2.6, 2.2, u), SEATS[2].x, 1.2, SEATS[2].z, 50);
  return S;
}
function sIchiji(t, d) { // 1次会。独身の男は、テーブルに3人に1人
  reset(); lift(240); seat(0.3, 0, t); SINGLE.forEach(i => RINGS[i].visible = false);
  SINGLE.forEach((si, k) => { if (t > 0.4 + k * 0.3) say(DOKU[k], t, 0.4 + k * 0.3, SEATS[MSEAT[si]].x, 1.75, SEATS[MSEAT[si]].z, 0.45); });
  setHud('同窓会', '1次会', 1);
  zCam(0.3);
  return S;
}
function sNiji(t, d) { // 2次会。子どもの受験の話より、推しと筋トレの話で盛り上がる
  reset(); lift(240); seat(0.6 + Math.sin(t * 5) * 0.1, 0, t); SINGLE.forEach(i => RINGS[i].visible = false); hemi.intensity = 1.05;
  say(juken, t, 0.2, SEATS[0].x + 0.2, 1.85, SEATS[0].z, 0.6);
  if (t > d * 0.45) { say(oshi, t, d * 0.45, SEATS[2].x, 2.05, SEATS[2].z, 0.62); say(kintore, t, d * 0.55, SEATS[4].x - 0.2, 1.85, SEATS[4].z, 0.7); juken.material.opacity = 0.45; } else juken.material.opacity = 1;
  setHud('同窓会', '2次会', 1);
  zCam(0.2);
  return S;
}
function sMoshi(t, d) { // でも、これは本当に もしも なのか
  reset(); lift(240); seat(0, 0.3, t); SINGLE.forEach(i => RINGS[i].visible = false); hemi.intensity = 0.9;
  if (t > 0.3) say(moshi, t, 0.3, 0, 2.05, -1.0, 1.0);
  zCam(0.8);
  return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function pedCam(x) { look(x, 1.6, 8.0, x, 1.25, 0, 50); }
function sMan(t, d) { // 50歳で一度も結婚していない男は、28.25%（2020年）
  reset(); lift(330); dataBg(); PA.set(0, 2.0, { color: '#4a7ac8', val: t > 0.9 ? '28.25%' : null, t: (t - 0.3) / 0.8 });
  setHud('50歳で 結婚したことがない', '2020年', 1); if (t > 0.9) setTop('50歳時の未婚割合・男（2020年）', '28.25%', fade(t, 0.9, d, 0.25), BLUE);
  pedCam(DX); return S;
}
function sWoman(t, d) { // 女は、17.81%
  reset(); lift(330); dataBg(); PA.set(0, 2.0, { color: '#4a7ac8', val: '28.25%' }); PA.set(1, 1.26, { color: '#c85a8a', val: t > 0.8 ? '17.81%' : null, t: (t - 0.2) / 0.8 });
  setHud('50歳で 結婚したことがない', '2020年', 1); if (t > 0.8) setTop('50歳時の未婚割合・女（2020年）', '17.81%', fade(t, 0.8, d, 0.25), PINK);
  pedCam(DX); return S;
}
function sFive(t, d) { // 5年前（2015年）は、男24.77%。5年で3.5ポイント増えた
  reset(); lift(330); dataBg(); PB.set(0, 1.75, { color: '#7a8aa8', val: '24.77%', t: (t - 0.2) / 0.7 });
  const k = t > d * 0.5 ? 1 : 0; PB.set(1, 2.0, { color: '#4a7ac8', val: k ? '28.25%' : null, show: k > 0, t: (t - d * 0.5) / 0.6 });
  if (t > d * 0.7) say(pt, t, d * 0.7, DX + 40, 3.1, 0.2, 1.4);
  setHud('50歳で 結婚したことがない・男', '5年で', 1);
  pedCam(DX + 40); return S;
}
function sThirty(t, d) { // 同窓会の男が30人いれば、8人は独身（単純計算）
  reset(); lift(200); dataBg();
  THIRTY.forEach((p, i) => { p.visible = t > 0.1 + (i % 10) * 0.03 + Math.floor(i / 10) * 0.1; p.position.y = 0; poseClear(p); });
  const k = t > d * 0.5; EIGHT.forEach((ii, i) => { const on = k && t > d * 0.5 + i * 0.06; DISCS[i].visible = on; GREENS[i].visible = on; if (on) THIRTY[ii].visible = false; });
  if (k) say(hachi, t, d * 0.55, EX, 2.6, -1.0, 1.0);
  setHud('同窓会の男', '30人', 1); if (k) setTop('30人 × 28.25%（単純計算）', '8人', fade(t, d * 0.5, d, 0.25), GREEN);
  look(EX, 4.6, 8.2, EX, 0.9, -2.0, 50); return S;
}
function sRamen(t, d) { // 帰り道。独身の男が、ひとりでラーメン屋ののれんをくぐる。満足そう
  reset(); lift(120); S.background.set('#141826'); S.fog.color.set('#141826'); hemi.intensity = 0.95;
  const k = clamp(t / (d * 0.5)); WALKER.visible = true; const ph = t * 7;
  if (k < 1) { WALKER.position.set(BX - 3.2 + 3.2 * ease(k), 0, 0.3); WALKER.rotation.y = Math.PI / 2; WALKER.userData.legs[0].rotation.x = Math.sin(ph) * 0.4; WALKER.userData.legs[1].rotation.x = -Math.sin(ph) * 0.4; }
  else { WALKER.position.set(BX, 0, -0.3); WALKER.rotation.y = Math.PI; WALKER.userData.legs.forEach(l => l.rotation.x = -Math.PI / 2); WALKER.position.y = -0.3; WALKER.userData.arms.forEach(a => a.rotation.x = -1.1); WALKER.userData.head.rotation.x = 0.25; }
  RAMEN.visible = true; RAMEN.position.set(BX, 0.9, -0.95); STEAM.visible = true; STEAM.position.set(BX, 1.05, -0.95); STEAM.userData.set(1, t);
  if (t > d * 0.6) say(manzoku, t, d * 0.6, BX + 0.7, 2.3, -0.6, 0.5);
  const u = ease(clamp(t / d)); look(BX + lerp(2.6, 2.0, u), lerp(2.0, 1.8, u), lerp(5.0, 3.4, u), BX, 1.2, -1.2, 50);
  return S;
}
function sKekka(t, d) { // 結果：50歳の男の約3.5人に1人は、もう独身だった
  reset(); lift(330); dataBg(); PA.set(0, 2.0, { color: '#4a7ac8', val: '28.25%' }); PA.set(1, 1.26, { color: '#c85a8a', val: '17.81%' });
  setTop('結果：50歳の男の（単純計算）', '約3.5人に1人', fade(t, 0.3, d, 0.25), GOLD); setHud('人口統計資料集', '2020年', 1);
  pedCam(DX); return S;
}
function sFutsuu(t, d) { // 50歳で独身は、何か問題がある人じゃなく、同窓会に8人いる、ふつうの人だった
  reset(); lift(200); dataBg(); THIRTY.forEach(p => { p.visible = true; poseClear(p); }); EIGHT.forEach((ii, i) => { DISCS[i].visible = true; GREENS[i].visible = true; THIRTY[ii].visible = false; });
  if (t > d * 0.5) say(futsuu, t, d * 0.5, EX, 2.6, -1.0, 0.95);
  look(EX, 4.2, 7.4, EX, 0.9, -1.8, 50); return S;
}
function sAsk(t) { reset(); lift(0); seat(1, 0, t); SINGLE.forEach(i => RINGS[i].visible = false); zCam(0.4); return S; }

const NARR = {
  '50歳': 'ごじゅっさい', '男': 'おとこ', '女': 'おんな', '3人に1人': 'さんにんにひとり', '独身': 'どくしん', '乾杯': 'かんぱい', '左手': 'ひだりて', '固まる': 'かたまる',
  '世間': 'せけん', '声': 'こえ', '何か': 'なにか', '問題': 'もんだい', '1次会': 'いちじかい', '2次会': 'にじかい', '子ども': 'こども', '受験': 'じゅけん', '話': 'はなし',
  '推し': 'おし', '筋トレ': 'きんとれ', '盛り上がる': 'もりあがる', '本当に': 'ほんとうに', '一度も': 'いちども', '結婚': 'けっこん', '28.25%': 'にじゅうはってんにごパーセント',
  '17.81%': 'じゅうななてんはちいちパーセント', '5年前': 'ごねんまえ', '24.77%': 'にじゅうよんてんななななパーセント', '5年で3.5ポイント': 'ごねんでさんてんごポイント', '増えた': 'ふえた',
  '同窓会': 'どうそうかい', '30人': 'さんじゅうにん', '8人': 'はちにん', '帰り道': 'かえりみち', '屋': 'や', '満足': 'まんぞく', '結果：': '結果、', '約3.5人に1人': 'やくさんてんごにんにひとり',
  '結果': 'けっか', '人じゃなく': 'ひとじゃなく', '人だった': 'ひとだった', '50歳で独身': 'ごじゅっさいでどくしん',
};
const P = planTimes([
  ['乾杯しかけた男たちが、<br>自分の左手を見て固まる。', sFreeze],
  ['世間の声から。<br>50歳で独身なんて、', (t, d) => sSeken(t, 2 * d)],
  ['何か問題があるんでしょ。', (t, d) => sSeken(t + d, 2 * d)],
  ['1次会。独身の男は、<br>テーブルに3人に1人。', sIchiji],
  ['2次会。子どもの受験の話より、', (t, d) => sNiji(t, 2 * d)],
  ['推しと筋トレの話で<br>盛り上がる。', (t, d) => sNiji(t + d, 2 * d)],
  ['でも、これは本当に<br>もしも なのか。', sMoshi],
  ['50歳で一度も<br>結婚していない男は、', (t, d) => sMan(t, 2 * d)],
  ['28.25%。（2020年）', (t, d) => sMan(t + d, 2 * d)],
  ['女は、17.81%。', sWoman],
  ['5年前（2015年）は、<br>男24.77%。', (t, d) => sFive(t, 2 * d)],
  ['5年で3.5ポイント増えた。', (t, d) => sFive(t + d, 2 * d)],
  ['同窓会の男が30人いれば、', (t, d) => sThirty(t, 2 * d)],
  ['8人は独身。（単純計算）', (t, d) => sThirty(t + d, 2 * d)],
  ['帰り道。独身の男が、ひとりで<br>ラーメン屋ののれんをくぐる。', (t, d) => sRamen(t, d + 1.6)],
  ['満足そう。', (t, d) => sRamen(t + 1.6, d + 1.6)],
  ['結果：50歳の男の<br>約3.5人に1人は、', (t, d) => sKekka(t, 2 * d)],
  ['もう独身だった。', (t, d) => sKekka(t + d, 2 * d)],
  ['50歳で独身は、<br>何か問題がある人じゃなく、', (t, d) => sFutsuu(t, 2 * d)],
  ['同窓会に8人いる、<br>ふつうの人だった。', (t, d) => sFutsuu(t + d, 2 * d)],
  ['50歳で独身、アリ？ ナシ？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0804',
    v2: true,
    tt: 'main',
    hookLine: '50歳の同窓会で、男たちの左手の指輪が、3人に1人ポロッと消える。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '日本の社会・人口・仕事',
    title: 'もしも50歳の男の、3人に1人が独身になったら？',
    titleHtml: 'もしも50歳の男の、<br>3人に1人が<br>独身になったら？',
    mood: 'mystery', seed: 804, hits: [TP, P.at(8, 0.1), P.at(13, 0.1)], risers: [P.at(6)], impacts: [P.at(8, 0.2), P.at(13, 0.2), P.at(16, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(3, 0.4), 'bubble'], [P.at(6, 0.3), 'meter', 0.3], [P.at(14, 0.5), 'bubble']],
    narr: NARR,
    ask: '50歳で独身、アリ？ ナシ？',
    caption: 'もしも50歳の男の、3人に1人が独身になったら？\n\n50歳の同窓会で、男たちの左手の指輪が、3人に1人ポロッと消える。\n世間は言う。50歳で独身なんて、何か問題があるんでしょ。\nでも、これは本当に もしも なのか。\n\n50歳で一度も結婚していない男は 28.25%（2020年）。女は 17.81%。\n5年前（2015年）の男は 24.77%。5年で3.5ポイント増えた。\n同窓会の男が30人いれば、8人は独身（単純計算）。\n\n結果：50歳の男の約3.5人に1人は、もう独身だった。\n50歳で独身は、何か問題がある人じゃなく、同窓会に8人いる、ふつうの人だった。\n\n独身の友だち・同級生に送って。\n\n50歳で独身、アリ？ ナシ？ コメントで教えて。\n\n出典：国立社会保障・人口問題研究所 人口統計資料集 表6-23（50歳時の未婚割合・総務省 国勢調査より。45〜49歳と50〜54歳の平均）\n※人物は架空です',
    hashtags: ['もしもラボ', 'もしも', '独身', '50歳', '同窓会'],
    endStats: [['50歳で結婚したことがない男', '28.25%', '2020年・女は17.81%'], ['5年前（2015年）の男', '24.77%', '5年で+3.5ポイント'], ['同窓会の男30人なら', '8人は独身', '単純計算']],
    sources: '出典：国立社会保障・人口問題研究所<br>人口統計資料集 表6-23（国勢調査）<br>※人物は架空です',
  },
});
