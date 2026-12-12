import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeWoman, makeMan, label, pop } from '../satire-kit.js';
import { poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { grocer, setStock, setGrocerLight } from '../scenes/grocer.js';
import { makeRegister } from '../scenes/yokocho.js';
import { makeOil } from '../scenes/foodlineup.js';
import { makeDataStage, makePeds } from '../scenes/datakit.js';

// もしも日本中の値上げが、1年だけ止まったら？（台本 S230・C ネットの本音（値上げ疲れ）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。スーパーの値札が、一斉に 去年の値段 にパタパタ戻る。
// 数字（一次資料で確認・2026/12/12）：帝国データバンク 食品主要195社 価格改定動向調査（2026年の飲食料品の値上げは2万品目超え・2年連続。
//  2025年は2万609品目。2026年の値上げ要因は原材料高が9割以上（91.3%））。2026年の累計は集計時点で2万187〜2万368と記事ごとに違うので 2万品目を超えた とだけ言う。
//  実在のたこ焼きチェーン・お菓子のブランドは出さない（袋は無地）。値札の金額は出さない（去年の値段 の札だけ）

const GOLD = '#ffd27a', RED = '#ff7a6a', BLUE = '#7fc8ff';
const { S, flat, hemi, sun } = makeSet({ bg: '#c8dcec', ground: '#8a8a90' });
// ---------- A：スーパー（grocer） ----------
setStock({ veg: 1, egg: 1, rice: 1 });
const TAGP = []; for (let i = 0; i < 10; i++) { const x = 0.9 + (i % 5) * 0.85, y = 0.65 + Math.floor(i / 5) * 1.05; TAGP.push([x, y, -3.0]); }
for (let i = 0; i < 4; i++) TAGP.push([-4.0 + i * 1.0, 1.35, 1.5]);
const TAGS = TAGP.map(([x, y, z]) => { const up = label('値上げ', { w: 384, size: 100, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.42 }); const dn = label('去年の値段', { w: 512, size: 92, color: '#fff', bg: 'rgba(40,110,200,.98)', sx: 0.5 }); up.position.set(x, y, z); dn.position.set(x, y, z); grocer.add(up); grocer.add(dn); return { up, dn }; });
const MAMA = makeWoman({ shirt: '#c87a5a', hair: '#3a2620' }); grocer.add(MAMA);
const BASKET = box(0.45, 0.25, 0.32, mat('#d83a3a')); grocer.add(BASKET);
const nidomi = label('え？', { w: 384, size: 130, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.38 }); grocer.add(nidomi);
const pata = label('パタパタ', { w: 640, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); grocer.add(pata);
const kyuuryou = label('給料 → そのまま', { w: 900, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.0 }); grocer.add(kyuuryou);
const nefuda = label('値札 ↑ 毎月', { w: 768, size: 100, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.9 }); grocer.add(nefuda);
const spark = makeSparkles(120, 0.04, 0x9fd0ff); grocer.add(spark.points); spark.init([[2.6, 1.2, -3.0]], 2.0, 0.8);

// ---------- B：たこ焼きの屋台とレジ（S の原点） ----------
flat(30, 14, '#8a8a90', 0, 0);
const STALL = box(3.2, 1.0, 1.2, mat('#c8a070')); STALL.position.set(0, 0.5, -1.6); S.add(STALL);
const ROOF = box(3.6, 0.15, 1.8, mat('#d84a3a')); ROOF.position.set(0, 2.6, -1.6); S.add(ROOF);
for (const x of [-1.5, 1.5]) { const p = box(0.1, 1.6, 0.1, mat('#7a5a3a')); p.position.set(x, 1.8, -1.0); S.add(p); }
const PLATE = box(1.4, 0.08, 0.7, mat('#2a2a30')); PLATE.position.set(-0.4, 1.04, -1.6); S.add(PLATE);
for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat('#c8783a')); b.position.set(-0.9 + (i % 6) * 0.2, 1.12, -1.75 + Math.floor(i / 6) * 0.25); S.add(b); }
const MENU = label('たこ焼き 去年の値段', { w: 1000, size: 100, color: '#fff', bg: 'rgba(40,110,200,.98)', sx: 1.5 }); S.add(MENU);
const COOK = makeMan({ shirt: '#f4f4f2', hair: '#1d1a19' }); S.add(COOK);
const REG = makeRegister(); REG.position.set(60, 0, -1.0); S.add(REG);
flat(14, 10, '#d8d4cc', 60, 0);
const RWALL = box(12, 4, 0.2, mat('#e8eef2')); RWALL.position.set(60, 2, -3); S.add(RWALL);
const MAMA2 = makeWoman({ shirt: '#c87a5a', hair: '#3a2620' }); S.add(MAMA2);
const CASHIER = makeMan({ shirt: '#5f9a6a', hair: '#3a2620' }); S.add(CASHIER);
const yasui = label('思ったより安い', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.1 }); S.add(yasui);
const dore = label('どれだけ 上がってた？', { w: 1100, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.3 }); S.add(dore);

// ---------- C：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const PA = makePeds(S, { x: DX, names: ['2025年', '2026年'], gap: 2.2, w: 1.3, d: 0.8, nameSize: 0.7, valSize: 1.05 });
makeDataStage(S, { x: DX + 40 });
const TEN = []; for (let i = 0; i < 10; i++) { const b = box(0.5, 0.5, 0.5, mat(i < 9 ? '#d84a3a' : '#8a92a2')); b.position.set(DX + 40 - 1.6 + (i % 5) * 0.8, 0.3 + Math.floor(i / 5) * 0.7, 0); S.add(b); TEN.push(b); }
const genzai = label('原材料が 高くなったから', { w: 1200, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.5 }); S.add(genzai);
makeDataStage(S, { x: DX + 80 });
const FLOUR = new THREE.Group(); { const b = box(0.8, 1.1, 0.4, mat('#f4f0e6')); b.position.y = 0.55; FLOUR.add(b); const band = box(0.82, 0.25, 0.42, mat('#d8b860')); band.position.y = 0.7; FLOUR.add(band); } FLOUR.position.set(DX + 80 - 1.1, 0, 0); S.add(FLOUR);
const OIL = makeOil(); OIL.scale.setScalar(2.2); OIL.position.set(DX + 80 + 1.1, 0, 0); S.add(OIL);
const komugi = label('小麦 高いまま', { w: 768, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.9 }); S.add(komugi);
const abura = label('油 高いまま', { w: 640, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.8 }); S.add(abura);
// ---------- D：お菓子の袋（x=120） ----------
const BX = 120;
makeDataStage(S, { x: BX, floor: '#3a3448', back: '#2e2a3a' });
const BAG = new THREE.Group(); { const b = box(1.4, 1.9, 0.5, mat('#e8b83a')); b.position.y = 0.95; BAG.add(b); const w = box(0.9, 0.7, 0.02, new THREE.MeshBasicMaterial({ color: '#fff4c8' })); w.position.set(0, 1.0, 0.26); BAG.add(w); const top = box(1.42, 0.12, 0.3, mat('#c8982a')); top.position.y = 1.9; BAG.add(top); } BAG.position.set(BX, 0, 0); S.add(BAG);
const PRICE = label('値段は そのまま', { w: 768, size: 100, color: '#fff', bg: 'rgba(40,110,200,.98)', sx: 0.95 }); S.add(PRICE);
const nakami = label('中身だけ 小さく', { w: 768, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.95 }); S.add(nakami);
const CHIPS = []; for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 10), mat('#f2c860', { flatShading: true })); c.rotation.x = Math.PI / 2 - 0.3; c.position.set(BX - 1.4 + (i % 6) * 0.56, 2.75 - Math.floor(i / 6) * 0.55, 0.4); S.add(c); CHIPS.push(c); }
const maisuu = label('止まったのは ポテチの枚数', { w: 1200, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.45 }); S.add(maisuu);

const GLAB = [...TAGS.flatMap(t => [t.up, t.dn]), nidomi, pata, kyuuryou, nefuda];
const LABELS = [MENU, yasui, dore, genzai, komugi, abura, PRICE, nakami, maisuu];
function reset() {
  [MAMA, MAMA2, COOK, CASHIER].forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  [...GLAB, ...LABELS].forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; BASKET.visible = false; PA.hide();
  TEN.forEach(b => b.visible = false); CHIPS.forEach(c => c.visible = false); BAG.scale.setScalar(1);
  S.background.set('#c8dcec'); S.fog.color.set('#c8dcec'); hemi.intensity = 1.3; setGrocerLight('day');
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function tags(t, t0) { TAGS.forEach((g, i) => { const k = clamp((t - t0 - i * 0.025) / 0.12); g.up.visible = k < 0.5; g.dn.visible = k >= 0.5; const sy = Math.abs(Math.cos(k * Math.PI)); const s = k < 0.5 ? g.up : g.dn; s.scale.y = s.scale.x * s.userData.ar * Math.max(0.05, sy); }); }
function mama(x, z, look2 = 0, t = 0) { MAMA.visible = true; MAMA.position.set(x, 0, z); MAMA.rotation.y = 0.35; MAMA.userData.arms[0].rotation.set(-0.5, 0, 0.1); MAMA.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.6, 0.1); MAMA.userData.arms[0].localToWorld(v); BASKET.visible = true; BASKET.position.set(v.x, v.y - 0.15, v.z); MAMA.userData.head.rotation.y = look2; }
function gCam(u = 0) { look(lerp(2.9, 2.6, u), 2.3, lerp(4.4, 4.0, u), 2.6, 1.85, -3.0, 52); }
function shot0(t) { // 0秒＝サムネ：スーパーの値札が、一斉に 去年の値段 にパタパタ戻る
  reset(); lift(0); tags(t, TP); mama(2.6, -1.2, 0.0, t);
  if (t > TP) { say(pata, t, TP + 0.1, 3.6, 2.4, -2.6, 0.7); if (t < TP + 0.8) spark.set(clamp((t - TP) / 0.8)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  gCam(ease(clamp(t / 3)) * 0.4);
  return grocer;
}
function sNidomi(t, d) { // カゴを持った主婦が、卵のパックの前で二度見する
  reset(); lift(150); tags(9, 0); const k = t < d * 0.3 ? 0 : t < d * 0.45 ? 1 : t < d * 0.6 ? 0 : 1; mama(2.6, -1.4, 0, t); MAMA.rotation.y = Math.PI * 0.9; MAMA.userData.head.rotation.y = k ? -0.7 : 0.2; MAMA.userData.head.rotation.x = k ? -0.1 : 0.2;
  if (t > d * 0.6) say(nidomi, t, d * 0.6, 2.9, 2.2, -1.4, 0.36);
  look(4.4, 2.0, 1.6, 2.6, 1.4, -2.4, 50);
  return grocer;
}
function sHonne(t, d) { // 世間の本音から。給料は上がらないのに、値札だけ毎月上がる
  reset(); lift(150); TAGS.forEach(g => { g.up.visible = true; g.dn.visible = false; g.up.userData.size(0.42); }); mama(2.6, -1.4, 0, t); MAMA.rotation.y = Math.PI * 0.9; MAMA.userData.head.rotation.x = 0.2;
  say(kyuuryou, t, 0.3, 2.0, 2.75, -2.4, 0.95); if (t > d * 0.45) say(nefuda, t, d * 0.45, 3.2, 2.25, -2.4, 0.85);
  gCam(0.6); return grocer;
}
function sTako(t, d) { // 1日目。たこ焼き屋のメニューが、去年の値段のまま
  reset(); lift(180); COOK.visible = true; COOK.position.set(0.5, 0, -2.6); COOK.userData.arms.forEach(a => a.rotation.x = -1.0 + Math.sin(t * 6) * 0.1);
  say(MENU, t, 0.3, 0, 3.05, -1.0, 1.4);
  setHud('値上げが止まった', '1日目', 1);
  const u = ease(clamp(t / d)); look(lerp(1.0, 0.6, u), 2.2, lerp(5.6, 5.0, u), 0, 1.7, -1.6, 50);
  return S;
}
function sReg(t, d) { // 1週間後。レジで、思ったより安い と声が出る
  reset(); lift(180); S.background.set('#e8eef2'); MAMA2.visible = true; MAMA2.position.set(60.3, 0, 0.2); MAMA2.rotation.y = Math.PI; CASHIER.visible = true; CASHIER.position.set(60, 0, -1.8);
  if (t > d * 0.4) say(yasui, t, d * 0.4, 60.2, 2.5, -0.4, 1.05);
  setHud('値上げが止まった', '1週間後', 1);
  look(61.6, 1.9, 2.8, 60, 1.3, -1.0, 50);
  return S;
}
function sDore(t, d) { // でも、そもそも、どれだけ上がっていたのか
  reset(); lift(150); TAGS.forEach(g => { g.up.visible = true; g.dn.visible = false; g.up.userData.size(0.42); });
  if (t > 0.3) say(dore, t, 0.3, 2.6, 2.6, -2.4, 1.2);
  look(2.6, 2.1, 3.6, 2.6, 1.6, -3.0, 52); return grocer;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function pedCam(x) { look(x, 1.6, 8.2, x, 1.1, 0, 50); }
function sNum(t, d) { // 2026年に値上げされた食べ物は、2万品目を超えた（帝国データバンク）／2025年も、2万609品目
  reset(); lift(330); dataBg(); PA.set(1, 1.9, { color: '#d84a3a', val: '2万品目超', t: (t - 0.2) / 0.7 });
  const k = t > d * 0.55; PA.set(0, 1.9 * 1.01, { color: '#c86a5a', val: k ? '2万609品目' : null, show: k, t: (t - d * 0.55) / 0.6 });
  setHud('飲食料品の値上げ（帝国データバンク）', k ? '2025年' : '2026年', 1); setTop(k ? '2025年の値上げ' : '2026年の値上げ', k ? '20,609品目' : '2万品目超', fade(t, 0.4, d, 0.25), RED);
  pedCam(DX); return S;
}
function sTen(t, d) { // 値上げの理由の9割以上は、原材料が高くなったから
  reset(); lift(300); dataBg(); TEN.forEach((b, i) => { const k = easeOut(clamp((t - 0.2 - i * 0.07) / 0.3)); b.visible = k > 0; b.scale.setScalar(Math.max(0.01, k)); });
  if (t > d * 0.5) say(genzai, t, d * 0.5, DX + 40, 2.2, 0, 1.45);
  setHud('2026年の値上げの理由', '原材料高', 1); setTop('原材料高が理由（2026年）', '9割以上', fade(t, 0.5, d, 0.25), RED);
  look(DX + 40, 1.8, 9.0, DX + 40, 1.0, 0, 50); return S;
}
function sTakai(t, d) { // 値札を止めても、小麦も油も、高いまま
  reset(); lift(260); dataBg(); say(komugi, t, 0.3, DX + 80 - 1.1, 1.75, 0.2, 0.85); if (t > d * 0.4) say(abura, t, d * 0.4, DX + 80 + 1.1, 1.75, 0.2, 0.75);
  setHud('値札を 止めても', '原材料', 1);
  look(DX + 80, 1.6, 7.4, DX + 80, 0.9, 0, 50); return S;
}
function bag(t, shrink, chips = 0, t0 = 0) { BAG.scale.set(1 - 0.18 * shrink, 1 - 0.2 * shrink, 1); }
function sMonth(t, d) { // 1か月後。お菓子の袋が、値段はそのまま、中身だけ少し小さくなる
  reset(); lift(260); dataBg(); S.background.set('#2e2a3a'); bag(t, ease(clamp((t - d * 0.45) / 0.8)));
  say(PRICE, t, 0.3, BX - 0.9, 2.45, 0.4, 0.95); if (t > d * 0.5) say(nakami, t, d * 0.5, BX + 0.9, 1.9, 0.4, 0.95);
  setHud('値上げが止まった', '1か月後', 1);
  look(BX, 1.6, 7.0, BX, 1.2, 0, 50); return S;
}
function sKekka(t, d) { // 結果：値上げが止まっても、原材料の値上がりは止まらず、袋の中身が減っていった
  reset(); lift(260); S.background.set('#2e2a3a'); hemi.intensity = 1.2; bag(t, 1); say(nakami, t, -1, BX + 0.9, 1.9, 0.4, 0.95);
  setTop('結果：値札は止まっても', '袋の中身が減った', fade(t, 0.3, d, 0.25), GOLD); setHud('原材料高', '9割以上', 1);
  look(BX, 1.6, 7.0, BX, 1.2, 0, 50); return S;
}
function sMaisuu(t, d) { // 値札が止まっても、物価は止まらない。止まったのは、袋の中のポテチの枚数だった
  reset(); lift(260); S.background.set('#2e2a3a'); hemi.intensity = 1.2; bag(t, 1); const n = t < d * 0.5 ? 12 : 12 - Math.min(3, Math.floor((t - d * 0.5) / 0.35) + 1);
  CHIPS.forEach((c, i) => c.visible = i < n);
  if (t > d * 0.6) say(maisuu, t, d * 0.6, BX, 3.5, 0.6, 1.6);
  look(BX, 2.0, 8.4, BX, 1.6, 0, 50); return S;
}
function sAsk(t) { reset(); lift(200); tags(9, 0); mama(2.6, -1.2, 0, t); gCam(0.4); return grocer; }

const NARR = {
  '持った': 'もった', '主婦': 'しゅふ', '卵': 'たまご', '前': 'まえ', '二度見': 'にどみ', '世間': 'せけん', '本音': 'ほんね', '給料': 'きゅうりょう', '上がらない': 'あがらない', '値札': 'ねふだ',
  '毎月': 'まいつき', '上がる': 'あがる', '1日目': 'いちにちめ', '焼き屋': 'やきや', '去年': 'きょねん', '値段': 'ねだん', '1週間後': 'いっしゅうかんご', '思ったより': 'おもったより', '安い': 'やすい',
  '声': 'こえ', '出る': 'でる', '上がって': 'あがって', '2026年': 'にせんにじゅうろくねん', '値上げ': 'ねあげ', '食べ物': 'たべもの', '2万品目': 'にまんひんもく', '超えた': 'こえた',
  '2025年': 'にせんにじゅうごねん', '2万609品目': 'にまんろっぴゃくきゅうひんもく', '理由': 'りゆう', '9割以上': 'きゅうわりいじょう', '原材料': 'げんざいりょう', '高く': 'たかく',
  '止めても': 'とめても', '小麦': 'こむぎ', '油': 'あぶら', '高いまま': 'たかいまま', '1か月後': 'いっかげつご', '菓子': 'かし', '袋': 'ふくろ', '中身': 'なかみ', '少し': 'すこし', '小さく': 'ちいさく',
  '結果：': '結果、', '結果': 'けっか', '止まっても': 'とまっても', '値上がり': 'ねあがり', '止まらず': 'とまらず', '減って': 'へって', '物価': 'ぶっか', '止まらない': 'とまらない', '止まった': 'とまった',
  '枚数': 'まいすう', '最近': 'さいきん', '高くなった': 'たかくなった', '思う': 'おもう',
};
const P = planTimes([
  ['カゴを持った主婦が、<br>卵のパックの前で二度見する。', sNidomi],
  ['世間の本音から。<br>給料は上がらないのに、', (t, d) => sHonne(t, 2 * d)],
  ['値札だけ毎月上がる。', (t, d) => sHonne(t + d, 2 * d)],
  ['1日目。たこ焼き屋のメニューが、<br>去年の値段のまま。', sTako],
  ['1週間後。レジで、<br>思ったより安い と声が出る。', sReg],
  ['でも、そもそも、<br>どれだけ上がっていたのか。', sDore],
  ['2026年に値上げされた食べ物は、<br>2万品目を超えた。', (t, d) => sNum(t, 2 * d)],
  ['2025年も、2万609品目。<br>（帝国データバンク）', (t, d) => sNum(t + d, 2 * d)],
  ['値上げの理由の9割以上は、<br>原材料が高くなったから。', sTen],
  ['値札を止めても、<br>小麦も油も、高いまま。', sTakai],
  ['1か月後。お菓子の袋が、<br>値段はそのまま、', (t, d) => sMonth(t, 2 * d)],
  ['中身だけ少し小さくなる。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：値上げが止まっても、<br>原材料の値上がりは止まらず、', (t, d) => sKekka(t, 2 * d)],
  ['袋の中身が減っていった。', (t, d) => sKekka(t + d, 2 * d)],
  ['値札が止まっても、<br>物価は止まらない。', (t, d) => sMaisuu(t, 2 * d)],
  ['止まったのは、<br>袋の中のポテチの枚数だった。', (t, d) => sMaisuu(t + d, 2 * d)],
  ['最近いちばん高くなったと<br>思うもの、なに？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0807',
    v2: true,
    tt: 'main',
    hookLine: 'スーパーの値札が、一斉に 去年の値段 にパタパタ戻る。',
    series: 'お財布のもしも',
    hookType: 'H2',
    cat: 'お金・経済',
    title: 'もしも日本中の値上げが、1年だけ止まったら？',
    titleHtml: 'もしも日本中の<br>値上げが、1年だけ<br>止まったら？',
    mood: 'mystery', seed: 807, hits: [TP, P.at(6, 0.1), P.at(8, 0.1)], risers: [P.at(5)], impacts: [P.at(6, 0.3), P.at(8, 0.3), P.at(12, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'skitter'], [P.at(0, 0.6), 'bubble'], [P.at(5, 0.3), 'meter', 0.3], [P.at(11, 0.3), 'poof']],
    narr: NARR,
    ask: '最近いちばん高くなったと思うもの、なに？',
    caption: 'もしも日本中の値上げが、1年だけ止まったら？\n\nスーパーの値札が、一斉に 去年の値段 にパタパタ戻る。\n世間の本音。給料は上がらないのに、値札だけ毎月上がる。\n1日目。たこ焼き屋のメニューが、去年の値段のまま。\n1週間後。レジで、思ったより安い と声が出る。\n\n2026年に値上げされた食べ物は、2万品目を超えた。2025年も 2万609品目（帝国データバンク）。\n値上げの理由の9割以上は、原材料が高くなったから。\n値札を止めても、小麦も油も、高いまま。\n\n結果：値上げが止まっても、原材料の値上がりは止まらず、袋の中身が減っていった。\n値札が止まっても、物価は止まらない。止まったのは、袋の中のポテチの枚数だった。\n\n値上げにうんざりしている家族に送って。\n\n最近いちばん高くなったと思うもの、なに？ コメントで教えて。\n\n出典：帝国データバンク 食品主要195社 価格改定動向調査（2025年・2026年）\n※人物・お店・商品は架空です',
    hashtags: ['もしもラボ', 'もしも', '値上げ', '物価高', 'お財布のもしも'],
    endStats: [['2026年に値上げされた食べ物', '2万品目超', '2年連続'], ['2025年の値上げ', '20,609品目', '帝国データバンク'], ['値上げの理由', '原材料高が9割以上', '2026年']],
    sources: '出典：帝国データバンク<br>食品主要195社 価格改定動向調査<br>※人物・お店・商品は架空です',
  },
});
