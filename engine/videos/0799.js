import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, poseWalk, comma } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { label, pop } from '../satire-kit.js';
import { makeSuit, poseClear } from '../scenes/office.js';
import { planTimes, makeStairs } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしも1か月、毎日10分だけ早歩きを足したら？（台本 S211・A 体が気持ちよく変わる1か月・STRATEGY.md 00000）
// 2026/12/11 ゆうと承認（投稿サーバーで ok）。エレベーターを待つ会社員の足元に +10分 の札がポンと出る
//  → ボタンを押しかけた指が止まり、横の階段だけがふっと明るくなる。
// 数字（一次資料で確認・2026/12/11）：厚生労働省 アクティブガイド（健康づくりのための身体活動指針）の +10（プラス・テン）
//  死亡リスク2.8%・生活習慣病3.6%・がん3.2%・ロコモ・認知症8.8% の低下が示唆（kennet.mhlw.go.jp・研究班のメタ解析）、
//  健康づくりのための身体活動・座位行動基準のファクトシート 1日10分で生活習慣病発症や死亡のリスクが約3%低下と推定、
//  令和元年 国民健康・栄養調査 20歳以上の歩数の平均 6,278歩。推定・見込みなので画面でも 見込まれている と言う

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#b8d4ec', ground: '#8a9078' }); hemi.intensity = 1.3;
const ME = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); S.add(ME);
const BAG = box(0.36, 0.28, 0.1, mat('#2a2a2e')); BAG.position.set(0, -0.72, 0.05); ME.userData.arms[0].add(BAG);

// ---------- A：会社のロビー（原点）。左にエレベーター、右に階段 ----------
room({ x: 0, w: 10, d: 7, h: 3.6, wall: '#dde2e8', floor: '#8a8f98' });
const ELEV = new THREE.Group(); { const fr = box(1.5, 2.5, 0.12, mat('#9aa2ae')); fr.position.y = 1.25; ELEV.add(fr); for (const sd of [-1, 1]) { const d = box(0.62, 2.2, 0.06, mat('#c8ced6')); d.position.set(sd * 0.33, 1.1, 0.08); ELEV.add(d); } const ind = box(0.6, 0.18, 0.04, new THREE.MeshBasicMaterial({ color: '#1a1c22' })); ind.position.set(0, 2.62, 0.08); ELEV.add(ind); } ELEV.position.set(-0.9, 0, -3.42); S.add(ELEV);
const BTN = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), new THREE.MeshBasicMaterial({ color: '#f2f2f2' })); BTN.rotation.x = Math.PI / 2; BTN.position.set(0.05, 1.15, -3.32); S.add(BTN);
const STAIRS = makeStairs({ n: 10, w: 1.2 }); STAIRS.position.set(1.15, 0, -0.5); S.add(STAIRS);
const STAIR_M = []; STAIRS.traverse(o => { if (o.material && o.material.emissive && !STAIR_M.includes(o.material)) STAIR_M.push(o.material); });
const stairLight = new THREE.PointLight(0xfff0c0, 0, 6, 1.4); stairLight.position.set(1.15, 2.4, -1.2); S.add(stairLight);
const sparkA = makeSparkles(140, 0.08, 0xfff2c0); S.add(sparkA.points); sparkA.init([[0.0, 0.5, 0.2]], 0.7, 0.6);
const PLUS = label('+10分', { w: 640, size: 130, color: '#fff', bg: 'rgba(60,150,90,.98)', sx: 0.9 }); S.add(PLUS);
const pon = label('ポン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.36 }); S.add(pon);
const nani = label('10分で 何が変わる？', { w: 960, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(nani);
const kaidan = label('足が 勝手に 階段へ', { w: 960, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(kaidan);

// ---------- B：まち（x=120）：駅への道・コンビニ・夜の帰り道 ----------
const CX = 120;
flat(60, 6, '#9a9a9e', CX, 0.2); flat(60, 2, '#c8c0b0', CX, 2.2, -0.75);
const r0 = rng(21);
const BLDG = []; for (let i = 0; i < 14; i++) { const h = 3 + r0() * 4; const b = box(3.2, h, 2.4, mat(['#e8d8c0', '#c8d0dc', '#d8c8b8', '#b8c4b0'][i % 4])); b.position.set(CX - 24 + i * 3.6, h / 2, -3.4); S.add(b); BLDG.push(b); const wm = new THREE.MeshBasicMaterial({ color: '#cfe4f4' }); for (let j = 0; j < 2; j++) { const w = box(0.7, 0.6, 0.05, wm); w.position.set(CX - 24 + i * 3.6 - 0.7 + j * 1.4, h - 1.2, -2.18); S.add(w); BLDG.push(w); } }
const SHOP = new THREE.Group(); { const b = box(3.2, 2.6, 2.0, mat('#f4f4f0')); b.position.y = 1.3; SHOP.add(b); const aw = box(3.4, 0.25, 0.5, mat('#4a8ac8')); aw.position.set(0, 2.3, 1.2); SHOP.add(aw); const d = box(1.4, 1.7, 0.05, new THREE.MeshBasicMaterial({ color: '#fff4c8' })); d.position.set(0, 0.85, 1.02); SHOP.add(d); } S.add(SHOP);
const SHOP2 = SHOP.clone(); S.add(SHOP2);
const LAMPS = []; for (let i = 0; i < 8; i++) { const g = new THREE.Group(); const p = box(0.1, 3.4, 0.1, mat('#5a5e66')); p.position.y = 1.7; g.add(p); const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2c0' })); l.position.y = 3.45; g.add(l); g.position.set(CX - 21 + i * 6, 0, -1.6); S.add(g); LAMPS.push(g); }
const STEPS = label('0歩', { w: 640, size: 120, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.8 }); S.add(STEPS);
const tooku = label('いつもより 10分長く', { w: 960, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(tooku);
const ikken = label('1軒 先まで', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.85 }); S.add(ikken);
const kimochi = label('夜風が 気持ちいい', { w: 900, size: 100, color: '#fff', bg: 'rgba(40,60,110,.96)', sx: 1.0 }); S.add(kimochi);

// ---------- C：数字（x=240） ----------
const DX = 240;
flat(30, 20, '#2c3446', DX, -2); const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -6); S.add(BACKD);
const stD = new THREE.PointLight(0xffffff, 14, 16, 1.2); stD.position.set(DX, 3.5, 3); S.add(stD);
const BIG10 = label('+10', { w: 768, size: 240, color: '#fff', bg: 'rgba(60,150,90,.98)', sx: 2.0 }); S.add(BIG10);
const plusTen = label('プラス・テン', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.1 }); S.add(plusTen);
const PED = label('6,278歩', { w: 768, size: 150, color: '#fff', bg: 'rgba(30,34,44,.96)', sx: 1.4 }); S.add(PED);
const BARS = []; [['今のまま', '#9aa0aa', 2.0], ['+10分', '#3a8a5a', 1.94]].forEach(([n, c, h]) => { const b = box(0.9, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 640, size: 100, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.6 }); S.add(l); const v = label('', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.6 }); S.add(v); BARS.push({ b, l, v, h }); });

const LABELS = [PLUS, pon, nani, kaidan, STEPS, tooku, ikken, kimochi, BIG10, plusTen, PED, ...BARS.flatMap(x => [x.l, x.v])];
function reset() {
  poseClear(ME); ME.rotation.set(0, 0, 0); ME.position.set(0, -50, 0); ME.visible = false; BAG.visible = true; SHOP.visible = SHOP2.visible = false;
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; BARS.forEach(x => x.b.visible = false);
  stairLight.intensity = 0; glow(0); BTN.material.color.set('#f2f2f2');
  S.background.set('#b8d4ec'); S.fog.color.set('#b8d4ec'); hemi.intensity = 1.3; LAMPS.forEach(l => l.children[1].material.color.set('#e8e4d0'));
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
const TP = 0.35;
// 会社員はエレベーターの前（こちら向きの斜め）。右手をボタンへ
function waiting(press = 1) { stand(ME, -0.45, -2.0, -0.45); ME.userData.arms[1].rotation.set(-1.5 * press, 0, 0.25 * press); }
function glow(k) { stairLight.intensity = 10 * k; STAIR_M.forEach(m => m.emissive.setRGB(0.45 * k, 0.36 * k, 0.08 * k)); }
function lobby(u = 0) { look(lerp(0.45, 0.35, u), 1.75, lerp(4.4, 4.0, u), 0.3, 1.15, -1.8, 52); }
function shot0(t) { // 0秒＝サムネ：エレベーターを待つ会社員の足元に、+10分 の札がポンと出る
  reset(); lift(0); waiting(1);
  if (t > TP) { const k = easeOut(clamp((t - TP) / 0.2)); PLUS.visible = true; PLUS.position.set(-0.45, lerp(0.1, 0.42, k), -1.4); PLUS.userData.size(1.0 * (0.4 + 0.6 * k)); say(pon, t, TP + 0.1, 0.3, 0.85, -1.3, 0.34); sparkA.set(clamp((t - TP) / 0.9)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  else { PLUS.visible = true; PLUS.position.set(-0.45, 0.42, -1.4); PLUS.userData.size(1.0); }
  glow(clamp((t - TP - 0.3) / 0.6));
  const u0 = ease(clamp(t / 3)); look(lerp(0.5, 0.4, u0), 2.0, lerp(5.8, 5.4, u0), 0.3, 1.55, -1.8, 52);
  return S;
}
function sStop(t, d) { // ボタンを押しかけた指が止まる。横の階段だけが、ふっと明るくなる
  reset(); lift(120); waiting(t < d * 0.3 ? 1 : 0.85); ME.userData.head.rotation.y = -0.6 * ease(clamp((t - d * 0.35) / 0.4));
  PLUS.visible = true; PLUS.position.set(-0.45, 2.35, -1.9); PLUS.userData.size(0.7); glow(ease(clamp((t - d * 0.35) / 0.6)));
  const u = ease(clamp(t / d)); look(lerp(0.7, 0.5, u), 1.7, lerp(4.0, 3.6, u), 0.3, 1.25, -1.8, 52);
  return S;
}
function walkCity(t, d, { night = false, x0 = -10, hud = '', time = '', lab = null, shop = false } = {}) {
  reset(); lift(140); BAG.visible = true;
  if (night) { S.background.set('#1c2440'); S.fog.color.set('#1c2440'); hemi.intensity = 0.75; LAMPS.forEach(l => l.children[1].material.color.set('#fff2c0')); }
  const x = CX + x0 + 3.2 * t; stand(ME, x, 0.4, Math.PI / 2); poseWalk(ME, t * 8.5, 1.0); ME.rotation.x = 0.05;
  SHOP.position.set(CX + x0 + 6, 0, -2.4); SHOP2.position.set(CX + x0 + 13, 0, -2.4); SHOP.visible = SHOP2.visible = shop;
  const n = Math.round(1000 * easeOut(clamp(t / d))); STEPS.userData.set('+' + comma(n) + '歩');
  if (!lab) say(STEPS, t, 0.1, x, 2.45, 0.4, 0.75);
  else if (t < d * 0.45) say(STEPS, t, 0.1, x, 2.45, 0.4, 0.75); else say(lab, t, d * 0.45, x, 2.45, 0.4, lab.userData.sx);
  setHud(hud, time, 1);
  look(x + 0.3, 1.8, 6.6, x + 0.3, 1.35, 0, 50);
  return S;
}
function sDay1(t, d) { return walkCity(t, d, { x0: -18, hud: '毎日 +10分', time: '1日目', lab: tooku }); }
function sWeek1(t, d) { return walkCity(t, d, { x0: -4, hud: '昼休み', time: '1週間後', lab: ikken, shop: true }); }
function sWeek2(t, d) { return walkCity(t, d, { night: true, x0: 8, hud: '帰り道', time: '2週間後', lab: kimochi }); }
function sNani(t, d) { // でも、たった10分で、何が変わるのか
  reset(); lift(130); stand(ME, CX + 2, 0.4, 0.3); ME.userData.arms[1].rotation.set(0, 0, 0.4); ME.userData.head.rotation.z = 0.15;
  if (t > d * 0.25) say(nani, t, d * 0.25, CX + 2, 2.5, 0.4, 1.0);
  look(CX + 2.4, 1.8, 4.2, CX + 2, 1.6, 0.2, 50);
  return S;
}
function numCam(u = 0) { look(DX, 1.8, lerp(6.4, 6.0, u), DX, 1.5, -0.5, 50); }
function sAvg(t, d) { // 日本の20歳以上の平均は、1日6,278歩
  reset(); lift(160); S.background.set('#242a3a');
  const n = Math.round(6278 * easeOut(clamp((t - 0.3) / 1.4))); PED.userData.set(comma(n) + '歩'); say(PED, t, 0.1, DX, 1.9, -0.5, 1.4);
  setTop('20歳以上の平均（令和元年）', comma(n) + '歩', fade(t, 0.3, d, 0.25), BLUE); setHud('国民健康・栄養調査', '1日の歩数', 1);
  numCam(ease(clamp(t / d)));
  return S;
}
function sTen(t, d) { // 厚生労働省は、今より10分多く体を動かす プラス・テン をすすめている
  reset(); lift(160); S.background.set('#242a3a');
  say(BIG10, t, 0.15, DX, 2.1, -0.5, 1.6); if (t > d * 0.45) say(plusTen, t, d * 0.45, DX, 0.9, -0.3, 1.0);
  setHud('厚生労働省', 'アクティブガイド', 1);
  numCam(ease(clamp(t / d)));
  return S;
}
function bars(vals, k = 1) { BARS.forEach((x, i) => { x.b.visible = true; const h = i === 0 ? x.h : lerp(x.h, vals.h, k); x.b.scale.y = h; x.b.position.set(DX - 0.8 + i * 1.6, h / 2, 0.2); x.l.visible = true; x.l.position.set(DX - 0.8 + i * 1.6, 0.25, 0.75); x.l.userData.size(0.6); if (i === 1 && vals.v) { x.v.visible = true; x.v.userData.set(vals.v); x.v.position.set(DX + 0.8, h + 0.35, 0.3); x.v.userData.size(0.6); } }); }
function sRisk(t, d) { // 1日10分増やすと、生活習慣病になったり亡くなったりするリスクが、約3%下がると推定
  reset(); lift(330); S.background.set('#242a3a'); const k = easeOut(clamp((t - d * 0.4) / 1.0)); bars({ h: 2.0 * 0.97, v: k > 0.9 ? '約3%↓' : '' }, k);
  if (t > d * 0.4) setTop('生活習慣病・死亡のリスク（推定）', '約3%下がる', fade(t, d * 0.4, d, 0.25), GREEN);
  setHud('1日 +10分', '厚生労働省', 1);
  look(DX, 1.5, 7.6, DX, 1.2, 0, 50);
  return S;
}
function sRoko(t, d) { // ロコモや認知症になるリスクは、8.8%下がると見込まれている（アクティブガイド）
  reset(); lift(330); S.background.set('#242a3a'); const k = easeOut(clamp((t - 0.3) / 1.0)); bars({ h: 2.0 * (1 - 0.088 * 2.2), v: k > 0.9 ? '8.8%↓' : '' }, k);
  setTop('ロコモ・認知症のリスク（見込み）', '8.8%下がる', fade(t, 0.3, d, 0.25), GOLD);
  setHud('1日 +10分', 'アクティブガイド', 1);
  look(DX, 1.5, 7.6, DX, 1.2, 0, 50);
  return S;
}
function sMonth(t, d) { // 1か月後。エレベーターの前で、足が勝手に階段へ向く
  reset(); lift(120); glow(1);
  const u = clamp(t / d); if (u < 0.35) { waiting(0); ME.rotation.y = lerp(-0.45, 0.67, ease(u / 0.35)); }
  else { const w = clamp((u - 0.35) / 0.65); const sx = lerp(-0.45, 1.15, ease(clamp(w / 0.45))); const sz = w < 0.45 ? lerp(-2.0, -0.35, ease(w / 0.45)) : lerp(-0.35, -2.6, (w - 0.45) / 0.55); stand(ME, sx, sz, w < 0.45 ? 0.67 : Math.PI); poseWalk(ME, t * 8, 1.0); ME.position.y += w < 0.45 ? 0 : Math.max(0, (-0.5 - sz) / 0.3) * 0.17; }
  if (u > 0.4) say(kaidan, t, d * 0.4, 0.2, 2.7, -1.8, 1.0);
  setHud('毎日 +10分', '1か月後', 1);
  look(0.6, 1.9, 5.4, 0.4, 1.35, -1.6, 52);
  return S;
}
function sKekka(t, d) { // 結果：毎日10分足すだけで、ロコモや認知症のリスクは8.8%下がると見込まれていた
  reset(); lift(330); S.background.set('#242a3a'); bars({ h: 2.0 * (1 - 0.088 * 2.2), v: '8.8%↓' }, 1);
  setTop('結果：毎日10分足すだけで', 'ロコモ・認知症 8.8%↓', fade(t, 0.3, d, 0.25), GOLD); setHud('見込み', 'アクティブガイド', 1);
  look(DX, 1.5, 7.6, DX, 1.2, 0, 50);
  return S;
}
function sTooMawari(t, d) { // 運動は、ジムに通うことじゃなく、いつもの道を10分遠回りすることだった
  reset(); lift(140); const x = CX - 6 + 2.6 * t; stand(ME, x, 0.4, Math.PI / 2); poseWalk(ME, t * 8, 1.0);
  if (t > d * 0.55) say(tooku, t, d * 0.55, x, 2.45, 0.4, 1.1);
  look(x + 0.3, 1.8, 6.6, x + 0.3, 1.35, 0, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); waiting(1); PLUS.visible = true; PLUS.position.set(-0.45, 2.4, -1.9); PLUS.userData.size(0.75); glow(1); look(0.4, 2.0, 5.4, 0.3, 1.55, -1.8, 52); return S; }

const NARR = { 'ボタン': 'ボタン', '押しかけた': 'おしかけた', '指': 'ゆび', '止まる': 'とまる', '横': 'よこ', '階段': 'かいだん', '明るく': 'あかるく', '1日目': 'いちにちめ', '駅': 'えき', '遠回り': 'とおまわり', '10分': 'じゅっぷん', '長く': 'ながく', '歩く': 'あるく', '1週間後': 'いっしゅうかんご', '昼休み': 'ひるやすみ', '1軒先': 'いっけんさき', '2週間後': 'にしゅうかんご', '帰り道': 'かえりみち', 'ひと駅手前': 'ひとえきてまえ', '降りる': 'おりる', '冬': 'ふゆ', '夜風': 'よかぜ', '気持ちいい': 'きもちいい', '何が': 'なにが', '変わる': 'かわる', '日本': 'にほん', '20歳以上': 'はたちいじょう', '平均': 'へいきん', '1日6,278歩': 'いちにちろくせんにひゃくななじゅうはっぽ', '令和元年 国民健康・栄養調査': 'れいわがんねん こくみんけんこう・えいようちょうさ', '厚生労働省': 'こうせいろうどうしょう', '多く': 'おおく', '体': 'からだ', '動かす': 'うごかす', 'プラス・テン': 'プラステン', '1日10分': 'いちにちじゅっぷん', '増やす': 'ふやす', '生活習慣病': 'せいかつしゅうかんびょう', '亡くなったり': 'なくなったり', '約3%': 'やくさんパーセント', '下がる': 'さがる', '推定': 'すいてい', '認知症': 'にんちしょう', '8.8%': 'はってんはちパーセント', '見込まれて': 'みこまれて', '1か月後': 'いっかげつご', '前': 'まえ', '足': 'あし', '勝手に': 'かってに', '向く': 'むく', '結果：': '結果、', '毎日10分': 'まいにちじゅっぷん', '足す': 'たす', '運動': 'うんどう', '通う': 'かよう', '道': 'みち', '今日': 'きょう', '何分': 'なんぷん', '歩いた': 'あるいた' };
const P = planTimes([
  ['ボタンを押しかけた指が<br>止まる。', (t, d) => sStop(t, 2 * d)],
  ['横の階段だけが、<br>ふっと明るくなる。', (t, d) => sStop(t + d, 2 * d)],
  ['1日目。駅まで遠回り。', (t, d) => sDay1(t, 2 * d)],
  ['いつもより10分長く歩く。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。昼休み、<br>コンビニを1軒先まで歩く。', sWeek1],
  ['2週間後。帰り道、<br>ひと駅手前で降りる。', (t, d) => sWeek2(t, 2 * d)],
  ['冬の夜風が気持ちいい。', (t, d) => sWeek2(t + d, 2 * d)],
  ['でも、たった10分で、<br>何が変わるのか。', sNani],
  ['日本の20歳以上の平均は、<br>1日6,278歩。', (t, d) => sAvg(t, 2 * d)],
  ['（令和元年 国民健康・栄養調査）', (t, d) => sAvg(t + d, 2 * d)],
  ['厚生労働省は、今より10分<br>多く体を動かす', (t, d) => sTen(t, 2 * d)],
  ['プラス・テン をすすめている。', (t, d) => sTen(t + d, 2 * d)],
  ['1日10分増やすと、生活習慣病に<br>なったり亡くなったりするリスクが、', (t, d) => sRisk(t, 2 * d)],
  ['約3%下がると<br>推定されている。', (t, d) => sRisk(t + d, 2 * d)],
  ['ロコモや認知症になるリスクは、', (t, d) => sRoko(t, 2 * d)],
  ['8.8%下がると<br>見込まれている。', (t, d) => sRoko(t + d, 2 * d)],
  ['1か月後。エレベーターの前で、', (t, d) => sMonth(t, 2 * d)],
  ['足が勝手に階段へ向く。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：毎日10分足すだけで、<br>ロコモや認知症のリスクは', (t, d) => sKekka(t, 2 * d)],
  ['8.8%下がると<br>見込まれていた。', (t, d) => sKekka(t + d, 2 * d)],
  ['運動は、<br>ジムに通うことじゃなく、', (t, d) => sTooMawari(t, 2 * d)],
  ['いつもの道を10分<br>遠回りすることだった。', (t, d) => sTooMawari(t + d, 2 * d)],
  ['今日、何分歩いた？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0799',
    v2: true,
    tt: 'main',
    hookLine: 'エレベーターを待つ会社員の足元に、+10分 の札がポンと出る。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎日10分だけ早歩きを足したら？',
    titleHtml: 'もしも1か月、<br>毎日10分だけ<br>早歩きを足したら？',
    mood: 'hopeful', seed: 799, hits: [TP, P.at(10, 0.1), P.at(18)], risers: [P.at(7)], impacts: [P.at(13, 0.3), P.at(15, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(0, 0.5), 'meter', 0.2], [P.at(2, 0.2), 'whoosh'], [P.at(4, 0.2), 'whoosh'], [P.at(5, 0.2), 'whoosh'], [P.at(16, 0.5), 'bubble']],
    narr: NARR,
    ask: '今日、何分歩いた？',
    caption: 'もしも1か月、毎日10分だけ早歩きを足したら？\n\nボタンを押しかけた指が止まる。横の階段だけが、ふっと明るくなる。\n1日目。駅まで遠回り。いつもより10分長く歩く。\n1週間後。昼休み、コンビニを1軒先まで歩く。\n2週間後。帰り道、ひと駅手前で降りる。冬の夜風が気持ちいい。\nでも、たった10分で、何が変わるのか。\n日本の20歳以上の平均は、1日6,278歩（令和元年 国民健康・栄養調査）。\n厚生労働省は、今より10分多く体を動かす プラス・テン をすすめている。\n1日10分増やすと、生活習慣病になったり亡くなったりするリスクが、約3%下がると推定されている。\nロコモや認知症になるリスクは、8.8%下がると見込まれている（アクティブガイド）。\n1か月後。エレベーターの前で、足が勝手に階段へ向く。\n\n結果：毎日10分足すだけで、ロコモや認知症のリスクは8.8%下がると見込まれていた。\n運動は、ジムに通うことじゃなく、いつもの道を10分遠回りすることだった。\n\n今日、何分歩いた？ コメントで教えて。\n\n出典：厚生労働省 アクティブガイド（健康づくりのための身体活動指針）の +10（死亡2.8%・生活習慣病3.6%・がん3.2%・ロコモ・認知症8.8% の低下が示唆）、健康づくりのための身体活動・座位行動基準のファクトシート（1日10分で約3%低下と推定）、令和元年 国民健康・栄養調査（20歳以上の歩数の平均 6,278歩）\n※研究にもとづく推定・見込みです。登場する人物・会社は架空です\n\n運動不足の家族や同僚に、これなら一緒にできるって送って',
    hashtags: ['もしもラボ', 'もしも', 'ウォーキング', 'プラステン', '人体の限界'],
    endStats: [['20歳以上の平均歩数', '6,278歩', '令和元年 国民健康・栄養調査'], ['1日 +10分で', '約3%↓', '生活習慣病・死亡（推定）'], ['ロコモ・認知症', '8.8%↓', 'アクティブガイド（見込み）']],
    sources: '出典：厚生労働省 アクティブガイド・身体活動基準<br>令和元年 国民健康・栄養調査<br>※人物は架空です',
  },
});
