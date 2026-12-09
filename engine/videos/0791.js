import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeFridge, makeCounter } from '../scenes/home.js';
import { makeZashiki, sitZ, makeJug } from '../scenes/zashiki.js';

// もしも 飲めないの？ と言う部長のジョッキに、アルコールのグラムが出たら？（台本 S201・人体の限界）
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。忘年会で 飲めないの？ とジョッキを向けた部長の手元に 20g がドン
//  → ウーロン茶の新人が見上げ、部長が固まる。後半で 毎晩9%の缶を2本あける若手 にも返す
// 数字（一次資料で確認・2026/12/09）：厚生労働省 健康に配慮した飲酒に関するガイドライン（令和6年2月）
//  純アルコール量＝摂取量(ml)×アルコール濃度(度数/100)×0.8。例 5%のビール500ml＝20g（https://www.mhlw.go.jp/stf/newpage_38541.html）
//  生活習慣病のリスクを高める飲酒量 1日当たりの純アルコール摂取量 男性40g以上・女性20g以上（健康日本21（第三次））、
//  一時多量飲酒 1回の飲酒機会で純アルコール摂取量60g以上（同ガイドライン https://www.mhlw.go.jp/content/12200000/001564141.pdf）
//  72g は 500×0.09×0.8×2 の計算（画面に（計算））。飲んで騒ぐ絵・酔いつぶれる絵はなし。ビール・チューハイのロゴなし。新人は笑わない

const GOLD = '#ffd27a', RED = '#ff5a4a', YEL = '#ffd23a';
const { S, flat, room, hemi } = makeSet({ bg: '#2a2230', ground: '#5a4a3a' }); hemi.intensity = 1.15;
const Z = makeZashiki(S, { x: 0, w: 7.4, d: 6, seats: 3 });
const SEATS = Z.userData.seats; // 0,2,4 は奥（こちら向き） 1,3,5 は手前
const BUCHO = makeSuit({ old: true, jacket: '#3a3f4e', tie: '#8a3a3a', glasses: true, bald: true }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const SHINJIN = makeSuit({ woman: true, jacket: '#2e3442', hair: '#2a1c18' }); S.add(SHINJIN);
const OTHER = makeSuit({ jacket: '#4a5a6a', tie: '#3a6a4a' }); S.add(OTHER);
const WAKATE = makeMan({ shirt: '#5a8a6a', pants: '#3a3f4a', hair: '#2a2220' }); S.add(WAKATE); const sweatW = makeSweat(); WAKATE.userData.head.add(sweatW);
const JUG = makeJug({ liquid: 'beer' }); BUCHO.userData.arms[1].add(JUG); JUG.position.set(0, -0.82, 0.08); JUG.rotation.x = Math.PI / 2;
const OOLONG = makeJug({ liquid: 'oolong', h: 0.2 }); SHINJIN.userData.arms[1].add(OOLONG); OOLONG.position.set(0, -0.74, 0.08); OOLONG.rotation.x = Math.PI / 2;

const sparkA = makeSparkles(90, 0.06, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }
const nomenai = label('飲めないの？', { w: 768, size: 104, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.75 }); S.add(nomenai);
const GRAM = label('20g', { w: 512, size: 140, color: '#fff', bg: 'rgba(40,44,56,.97)', sx: 0.55 }); S.add(GRAM);
const don = label('ドン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.36 }); S.add(don);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.3 }); S.add(katamaru);
const kanpai = label('乾杯のたびに', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.75 }); S.add(kanpai);
const spec = label('5% 中ジョッキ 500ml', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.95 }); S.add(spec);
const saigo = label('ウーロン茶のまま 最後まで', { w: 1100, size: 90, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.05 }); S.add(saigo);
const aiseki = label('相席券', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.55 }); S.add(aiseki);
const TICKET = new THREE.Group(); { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff6dc'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#c8242c'; g.lineWidth = 12; g.strokeRect(14, 14, 484, 228); g.fillStyle = '#c8242c'; g.font = '900 92px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3杯目 相席', 256, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; TICKET.add(new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }))); } S.add(TICKET);

// ---------- B：厚生労働省のガイドライン（x=80） ----------
const BX = 80;
flat(30, 20, '#2c3446', BX, -2); const BACKB = box(18, 10, 0.2, mat('#242a3a')); BACKB.position.set(BX, 5, -5); S.add(BACKB);
const stB = new THREE.PointLight(0xffffff, 14, 14, 1.2); stB.position.set(BX, 3.5, 2); S.add(stB);
const BARS = [['女性', 20, '#ff9ab8'], ['男性', 40, '#7fc8ff'], ['一時多量', 60, RED]].map(([n, v, c]) => { const b = box(0.85, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 512, size: 96, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.5 }); S.add(l); const vl = label(v + 'g以上', { w: 512, size: 100, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.5 }); S.add(vl); return { b, l, vl, v }; });
const GUIDE = label('飲酒のガイドライン', { w: 1000, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.3 }); S.add(GUIDE);

// ---------- C：若手の台所（x=160） ----------
const CX = 160;
room({ x: CX, w: 7, d: 5, h: 3.0, wall: '#e8e2d6', floor: '#a8885e' });
const cL = new THREE.PointLight(0xfff0d8, 8, 10, 1.2); cL.position.set(CX, 2.6, 1.5); S.add(cL);
const FR = makeFridge(); FR.position.set(CX - 0.4, 0, -2.0); S.add(FR);
const CNTR = makeCounter({ w: 2.4 }); CNTR.position.set(CX + 1.6, 0, -2.1); S.add(CNTR);
function makeCan() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.27, 14), mat('#c8ccd4')); b.position.y = 0.135; g.add(b); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.077, 0.077, 0.12, 14), mat('#3a6ab2')); band.position.y = 0.14; g.add(band); return g; }
const CANS = [makeCan(), makeCan()]; CANS.forEach((c, i) => { FR.userData.shelf.add(c); c.position.set(-0.18 + i * 0.2, 1.07, -0.25); });
const GRAM2 = label('72g（計算）', { w: 768, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.75 }); S.add(GRAM2);
const tsuyoi = label('酒は 強いほう', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.75 }); S.add(tsuyoi);
const kei = label('9% 500ml × 2本', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(kei);

const LABELS = [nomenai, GRAM, don, katamaru, kanpai, spec, saigo, aiseki, GUIDE, GRAM2, tsuyoi, kei, ...BARS.flatMap(b => [b.l, b.vl])];
const PEOPLE = [BUCHO, SHINJIN, OTHER, WAKATE];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatB.userData.set(0); sweatW.userData.set(0);
  BARS.forEach(b => b.b.visible = false); JUG.userData.setLevel(1); TICKET.visible = false; FR.userData.open(0); hemi.intensity = 1.15;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function party(reach = 1) { sitZ(BUCHO, SEATS[2]); sitZ(SHINJIN, SEATS[4]); sitZ(OTHER, SEATS[0]);
  BUCHO.rotation.y = -0.35; BUCHO.userData.arms[1].rotation.set(-1.25 * reach - 0.2, 0, -0.35 * reach); BUCHO.userData.head.rotation.y = -0.25;
  SHINJIN.rotation.y = 0.25; SHINJIN.userData.arms[1].rotation.set(-0.9, 0, 0.1);
  OTHER.rotation.y = 0.3; OTHER.userData.arms[1].rotation.set(-0.9, 0, 0); }
function gram(txt, col, x = 0.5, y = 1.55, z = -0.6, s = 0.5) { GRAM.userData.set(txt); GRAM.material.color.set(col); GRAM.visible = true; GRAM.position.set(x, y, z); GRAM.userData.size(s); }
function partyCam(u = 0) { look(lerp(0.55, 0.45, u), 1.4, lerp(3.4, 3.1, u), 0.45, 1.62, -0.9, 50); }
function shot0(t) { // 0秒＝サムネ：忘年会で 飲めないの？ とジョッキを向けた部長の手元に、20g の数字がドンと出る
  reset(); lift(0); party(1);
  say(nomenai, t, -1, 1.05, 1.32, -0.7, 0.42);
  if (t > TP) { const k = easeOut(clamp((t - TP) / 0.15)); gram('20g', '#ffffff', -0.3, 1.08, -0.45, 0.5 * (0.4 + 0.6 * k)); say(don, t, TP + 0.1, 0.05, 1.28, -0.45, 0.22); sparkA.init([[0.45, 1.2, -0.5]], 0.3, 0.4); sparkA.set(clamp((t - TP) / 0.8)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  partyCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sKatamaru(t, d) { // ウーロン茶を持っていた新人が、グラスを持ったまま見上げる。部長が固まる
  reset(); lift(120); party(1); gram('20g', '#ffffff', 0.5, 1.5, -0.6, 0.42); SHINJIN.userData.head.rotation.x = -0.35 * clamp((t - 0.2) / 0.4); SHINJIN.userData.head.rotation.y = 0.3;
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, -0.05, 1.75, -0.85, 0.26); sweatB.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(1.2, 1.0, u), 1.35, lerp(2.6, 2.2, u), 0.6, 1.05, -0.9, 50);
  return S;
}
function sFuman(t, d) { // 飲めない新人たちの不満から。乾杯のたびに、飲めないの？
  reset(); lift(120); party(1); SHINJIN.userData.head.rotation.x = 0.3;
  if (t > d * 0.1) say(kanpai, t, d * 0.1, 1.15, 1.75, -0.8, 0.6);
  if (t > d * 0.55) say(nomenai, t, d * 0.55, -0.3, 1.6, -0.8, 0.5);
  look(1.6, 1.3, 2.4, 0.8, 1.05, -0.9, 50);
  return S;
}
function sCup(i, t, d) { // 1杯目 20g（白）→ 2杯目 40g（黄）→ 3杯目 60g（赤く点滅）
  reset(); lift(120); party(0.5); JUG.userData.setLevel(1 - (t / d) * 0.6);
  const g = [20, 40, 60][i], col = ['#ffffff', YEL, RED][i];
  const prev = [0, 20, 40][i]; const v = Math.round(lerp(prev, g, easeOut(clamp((t - 0.2) / 0.8))));
  const blink = i === 2 && Math.floor(t * 4) % 2 === 1;
  gram(v + 'g', blink ? '#ffffff' : col, 0.25, 1.55, -0.7, 0.5);
  if (i === 0 && t > 0.3) say(spec, t, 0.3, -0.35, 1.95, -0.9, 0.7);
  if (i === 2) sweatB.userData.set(1, t);
  setHud('部長の数字', ['1杯目', '2杯目', '3杯目'][i], 1);
  look(0.15, 1.4, 2.6, 0.1, 1.2, -0.9, 50);
  return S;
}
function bars(ks) { BARS.forEach((B, i) => { const k = ks[i] || 0; B.b.visible = k > 0; const h = Math.max(0.01, B.v / 25 * k); B.b.scale.y = h; B.b.position.set(BX - 1.2 + i * 1.2, h / 2, 0); B.l.visible = k > 0; B.l.position.set(BX - 1.2 + i * 1.2, 0.3, 0.4); B.l.userData.size(0.45); B.vl.visible = k > 0.98; B.vl.position.set(BX - 1.2 + i * 1.2, h + 0.3, 0.3); B.vl.userData.size(0.48); }); }
function sGuide(part, t, d) { // 厚生労働省の飲酒のガイドライン／生活習慣病のリスクを高める量…／1回で60g以上は、一時多量飲酒
  reset(); lift(380);
  if (part === 0) { say(GUIDE, t, 0.2, BX, 1.6, 0, 1.1); setTop('厚生労働省（2024年2月）', '飲酒のガイドライン', fade(t, 0.3, d, 0.25), '#7fc8ff'); }
  else if (part === 1) { const k = easeOut(clamp((t - 0.2) / 1.0)); bars([k, k, 0]); setTop('生活習慣病のリスクを高める量（1日）', '男性40g・女性20g以上', fade(t, 0.3, d, 0.25), GOLD); }
  else { const k = easeOut(clamp((t - 0.2) / 1.0)); bars([1, 1, k]); setTop('1回の飲み会で 60g以上は', '一時多量飲酒', fade(t, 0.3, d, 0.25), RED); }
  setHud('厚生労働省', '純アルコール量', 1);
  look(BX, 1.5, 7.6, BX, 1.3, 0, 50);
  return S;
}
function wakate(t) { WAKATE.visible = true; WAKATE.position.set(CX + 0.6, 0, -0.6); WAKATE.rotation.y = -0.7; WAKATE.userData.arms[0].rotation.set(-1.2, 0, 0.3); }
function sDakeja(t, d) { // でも、数字が出たのは、部長だけじゃなかった
  reset(); lift(120); wakate(t); FR.userData.open(clamp(t / (d * 0.6)) * 0.6);
  if (t > d * 0.4) say(tsuyoi, t, d * 0.4, CX + 0.8, 2.45, -0.6, 0.7);
  const u = ease(clamp(t / d)); look(CX + lerp(1.4, 1.1, u), 1.7, lerp(3.4, 3.0, u), CX + 0.0, 1.35, -1.4, 50);
  return S;
}
function sWakate(t, d) { // 毎晩9%の500ml缶を2本あけていた若手の冷蔵庫にも、72g
  reset(); lift(120); wakate(t); FR.userData.open(0.6);
  say(kei, t, 0.15, CX - 0.4, 2.35, -1.2, 0.75);
  if (t > d * 0.5) { kei.visible = false; say(GRAM2, t, d * 0.5, CX - 0.4, 2.3, -1.1, 0.7); say(don, t, d * 0.5 + 0.1, CX + 0.25, 2.55, -1.0, 0.22); sweatW.userData.set(1, t); }
  look(CX + 0.6, 1.6, 2.6, CX - 0.2, 1.45, -1.6, 50);
  return S;
}
function sKekka(t, d) { // 結果：グラムが見えて、部長が手放したのは3杯目で、新人が手に入れたのは、ウーロン茶のまま最後までいられる忘年会だった
  reset(); lift(120); party(0); BUCHO.userData.arms[1].rotation.set(-0.6, 0, 0); JUG.userData.setLevel(0.3); BUCHO.userData.head.rotation.y = 0;
  SHINJIN.userData.arms[1].rotation.set(-1.2, 0, 0.1);
  if (t > d * 0.55) say(saigo, t, d * 0.55, 0.6, 1.9, -0.9, 0.9);
  setTop('結果：新人が手に入れたのは', 'ウーロン茶で最後まで', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.0, 0.3, u), 1.6, lerp(3.4, 3.8, u), 0.3, 1.2, -0.9, 50);
  return S;
}
function sAiseki(t, d) { // 飲めないの？ は、気づかいじゃなく、自分の3杯目に誰かを付き合わせるための、相席券だったのかもしれない
  reset(); lift(120); party(1);
  if (t < d * 0.6) say(nomenai, t, 0.1, -0.35, 1.55, -0.8, 0.5);
  else { TICKET.visible = true; TICKET.position.set(0.45, 1.3, -0.55); TICKET.scale.setScalar(easeOut(clamp((t - d * 0.6) / 0.25))); say(aiseki, t, d * 0.66, 0.45, 1.75, -0.6, 0.45); sweatB.userData.set(1, t); }
  partyCam(0.6);
  return S;
}
function sAsk(t) { reset(); lift(0); party(1); gram('60g', RED, -0.3, 1.08, -0.45, 0.45); look(0.5, 1.45, 3.4, 0.45, 1.15, -0.9, 50); return S; }

const NARR = { 'ウーロン茶': 'ウーロンちゃ', '持っていた': 'もっていた', '新人': 'しんじん', '持った': 'もった', '見上げる': 'みあげる', '部長': 'ぶちょう', '固まる': 'かたまる', '飲めない': 'のめない', '不満': 'ふまん', '乾杯': 'かんぱい', '1杯目': 'いっぱいめ', '5%': 'ごパーセント', '生ビール': 'なまビール', '中ジョッキ': 'ちゅうジョッキ', '500ml': 'ごひゃくミリリットル', '数字': 'すうじ', '20g': 'にじゅうグラム', '2杯目': 'にはいめ', '40g': 'よんじゅうグラム', '黄色': 'きいろ', '変わる': 'かわる', '3杯目': 'さんばいめ', '60g': 'ろくじゅうグラム', '赤く': 'あかく', '点滅': 'てんめつ', '厚生労働省': 'こうせいろうどうしょう', '飲酒': 'いんしゅ', '生活習慣病': 'せいかつしゅうかんびょう', '高める': 'たかめる', '量': 'りょう', '1日': 'いちにち', '男性': 'だんせい', '女性': 'じょせい', '以上': 'いじょう', '1回': 'いっかい', '一時多量飲酒': 'いちじたりょういんしゅ', '出た': 'でた', '毎晩': 'まいばん', '9%': 'きゅうパーセント', '缶': 'かん', '2本': 'にほん', '若手': 'わかて', '冷蔵庫': 'れいぞうこ', '72g': 'ななじゅうにグラム', '結果：': '結果、', '見えて': 'みえて', '手放した': 'てばなした', '手に入れた': 'てにいれた', '最後': 'さいご', '忘年会': 'ぼうねんかい', '気づかい': 'きづかい', '自分': 'じぶん', '誰か': 'だれか', '付き合わせる': 'つきあわせる', '相席券': 'あいせきけん', '何杯目': 'なんばいめ' };
const P = planTimes([
  ['ウーロン茶を持っていた新人が、<br>グラスを持ったまま見上げる。', (t, d) => sKatamaru(t, 2 * d)],
  ['部長が固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['飲めない新人たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['乾杯のたびに、飲めないの？', (t, d) => sFuman(t + d, 2 * d)],
  ['1杯目。5%の生ビール、<br>中ジョッキ500ml。', (t, d) => sCup(0, t, 2 * d)],
  ['部長の数字は20g。', (t, d) => sCup(0, t + d, 2 * d)],
  ['2杯目。40g。<br>数字が黄色に変わる。', (t, d) => sCup(1, t, d)],
  ['3杯目。60g。<br>数字が赤く点滅する。', (t, d) => sCup(2, t, d)],
  ['厚生労働省の<br>飲酒のガイドライン。', (t, d) => sGuide(0, t, d)],
  ['生活習慣病のリスクを<br>高める量は、1日', (t, d) => sGuide(1, t, 2 * d)],
  ['男性40g以上、女性20g以上。', (t, d) => sGuide(1, t + d, 2 * d)],
  ['1回で60g以上は、<br>一時多量飲酒。', (t, d) => sGuide(2, t, d)],
  ['でも、数字が出たのは、<br>部長だけじゃなかった。', sDakeja],
  ['毎晩9%の500ml缶を<br>2本あけていた若手の', (t, d) => sWakate(t, 2 * d)],
  ['冷蔵庫にも、72g。', (t, d) => sWakate(t + d, 2 * d)],
  ['結果：グラムが見えて、<br>部長が手放したのは3杯目で、', (t, d) => sKekka(t, 3 * d)],
  ['新人が手に入れたのは、<br>ウーロン茶のまま', (t, d) => sKekka(t + d, 3 * d)],
  ['最後までいられる<br>忘年会だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['飲めないの？ は、<br>気づかいじゃなく、', (t, d) => sAiseki(t, 3 * d)],
  ['自分の3杯目に<br>誰かを付き合わせるための、', (t, d) => sAiseki(t + d, 3 * d)],
  ['相席券だったのかもしれない。', (t, d) => sAiseki(t + 2 * d, 3 * d)],
  ['忘年会、何杯目でやめてる？', sAsk],
], { shot0, endCard, start: 4.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0791',
    v2: true,
    tt: 'main',
    hookLine: '忘年会で 飲めないの？ とジョッキを向けた部長の手元に、20g の数字がドンと出る。',
    series: '人体の限界',
    hookType: 'H3',
    cat: '体・健康',
    title: 'もしも 飲めないの？ と言う部長のジョッキに、アルコールのグラムが出たら？',
    titleHtml: 'もしも 飲めないの？<br>と言う部長の<br>ジョッキに、<br>アルコールの<br>グラムが出たら？',
    mood: 'tension', seed: 791, hits: [TP, P.at(6, 0.3), P.at(7, 0.3)], risers: [P.at(12)], impacts: [P.at(7, 0.5), P.at(11, 0.5), P.at(14, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(0, 0.5), 'meter', 0.3], [P.at(4, 0.3), 'bubble'], [P.at(6, 0.3), 'meter', 0.5], [P.at(7, 0.3), 'alarm'], [P.at(12, 0.4), 'whoosh']],
    narr: NARR,
    ask: '忘年会、何杯目でやめてる？',
    caption: 'もしも 飲めないの？ と言う部長のジョッキに、アルコールのグラムが出たら？\n\nウーロン茶を持っていた新人が、グラスを持ったまま見上げる。部長が固まる。\n飲めない新人たちの不満から。乾杯のたびに、飲めないの？\n1杯目。5%の生ビール、中ジョッキ500ml。部長の数字は20g。\n2杯目。40g。数字が黄色に変わる。\n3杯目。60g。数字が赤く点滅する。\n厚生労働省の飲酒のガイドライン。生活習慣病のリスクを高める量は、1日 男性40g以上、女性20g以上。1回で60g以上は、一時多量飲酒。\nでも、数字が出たのは、部長だけじゃなかった。\n毎晩9%の500ml缶を2本あけていた若手の冷蔵庫にも、72g（計算）。\n\n結果：グラムが見えて、部長が手放したのは3杯目で、新人が手に入れたのは、ウーロン茶のまま最後までいられる忘年会だった。\n飲めないの？ は、気づかいじゃなく、自分の3杯目に誰かを付き合わせるための、相席券だったのかもしれない。\n\n忘年会、何杯目でやめてる？ コメントで教えて。\n\n出典：厚生労働省 健康に配慮した飲酒に関するガイドライン（2024年2月。純アルコール量＝飲んだ量(ml)×度数/100×0.8、生活習慣病のリスクを高める量 男性40g以上・女性20g以上、一時多量飲酒 60g以上）\n※72gは 500ml×9%×0.8×2本 の計算です。登場する人物・お店は架空です',
    hashtags: ['もしもラボ', 'もしも', '忘年会', 'アルハラ', '人体の限界'],
    endStats: [['中ジョッキ1杯（5%・500ml）', '20g', '純アルコール量'], ['リスクを高める量（1日）', '男性40g・女性20g', '厚生労働省 2024年'], ['飲めないの？ の正体', '相席券', 'かもしれない']],
    sources: '出典：厚生労働省 健康に配慮した飲酒に関するガイドライン（2024年）<br>※人物・店は架空です',
  },
});
