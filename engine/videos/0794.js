import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, randPerson } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeOji, makeMan, makeWoman, label, pop, makePhone } from '../satire-kit.js';
import { makeSweat, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeShelf } from '../scenes/home.js';
import { makeRegister } from '../scenes/yokocho.js';
import { makeHanko, hankoSlam, makeMark, makeDoc } from '../scenes/hanko.js';

// もしも 責任者を呼べ のおじさんが、1日だけ店長をやったら？（台本 S204・図星（大人の本音））
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。レジで 責任者を呼べ と怒鳴ったおじさんの胸に、店長 の名札がバチッと付く
//  → 頭を下げていたアルバイトの学生が顔を上げ、おじさんが固まる。後半で 店員を撮ってさらそうとする若者 にも返す
// 数字（一次資料で確認・2026/12/09）：UAゼンセン 2024年のカスタマーハラスメント調査（サービス業のUAゼンセン組合員・2024年1月18日〜3月18日・有効回答3万3,133件）
//  直近2年以内で迷惑行為の被害にあった人の割合 46.8%（労働政策研究・研修機構 ビジネス・レーバー・トレンド 2024年8・9月号で確認）。
//  厚生労働省 改正労働施策総合推進法のリーフレット：2026年（令和8年）10月1日から カスタマーハラスメント対策が義務化。
//  行為者の年代・性別の割合は出さない。1時間目・10人は筋の中の数。店は架空（もしもマート）。怒鳴る絵は短く、暴力の絵なし。アルバイトは笑わない

const GOLD = '#ffd27a', RED = '#ff4a3a', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#eef0f2', ground: '#c8ccd2' }); hemi.intensity = 1.3;
const OJI = makeOji(rng(204), { shirt: '#7a6a55', bald: true }); S.add(OJI); const sweatO = makeSweat(); OJI.userData.head.add(sweatO);
const APRON = '#3a8a5a';
const BAITO = makeMan({ shirt: APRON, pants: '#2b3346', hair: '#2a1c18' }); S.add(BAITO);
const KYAKU = makeOji(rng(77), { shirt: '#59606e' }); S.add(KYAKU);
const WAKAMONO = makeWoman({ shirt: '#c86a9a', pants: '#2b3346', hair: '#4a3020' }); S.add(WAKAMONO); const sweatW = makeSweat(); WAKAMONO.userData.head.add(sweatW);
const WPH = makePhone({ w: 0.09, h: 0.17, cw: 200, ch: 380 }); WAKAMONO.userData.arms[1].add(WPH.g); WPH.g.position.set(0, -0.68, 0.1); WPH.g.rotation.x = -1.2;
WPH.draw('r', (g, w, h) => { g.fillStyle = '#20242c'; g.fillRect(0, 0, w, h); g.fillStyle = '#e83a3a'; g.beginPath(); g.arc(w / 2, h - 60, 30, 0, 7); g.fill(); });
// 名札（胸に付ける。canvas の札）
function makeTag(text, col = '#ffffff') { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#3a8a5a'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 116); g.fillStyle = '#1a2a1a'; g.font = '900 72px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.13), new THREE.MeshBasicMaterial({ map: t })); return m; }
const TAG_O = makeTag('店長'); TAG_O.position.set(0.1, 1.3, 0.31); OJI.add(TAG_O);
const TAG_W = makeTag('店長'); TAG_W.position.set(0.08, 1.3, 0.16); WAKAMONO.add(TAG_W);
const TAG_B = makeTag('バイト'); TAG_B.scale.setScalar(0.8); TAG_B.position.set(0.08, 1.3, 0.16); BAITO.add(TAG_B);
const QUEUE = []; { const r = rng(41); for (let i = 0; i < 9; i++) { const p = randPerson(r); S.add(p); QUEUE.push(p); } }

// ---------- A：もしもマートのレジ（原点） ----------
room({ x: 0, w: 9, d: 7, h: 3.2, wall: '#eef0f2', floor: '#c8ccd2' });
const shopL = new THREE.PointLight(0xffffff, 10, 14, 1.2); shopL.position.set(0, 3.0, 1.5); S.add(shopL);
const REG = makeRegister(); REG.position.set(0, 0, -0.8); S.add(REG);
const CNTR = box(2.6, 1.0, 0.7, mat('#d8d0c0')); CNTR.position.set(0, 0.5, -0.8); S.add(CNTR);
const SH1 = makeShelf({ w: 3, h: 2, seed: 2 }); SH1.position.set(-2.4, 0, -3.1); S.add(SH1);
const SH2 = makeShelf({ w: 3, h: 2, seed: 5 }); SH2.position.set(2.4, 0, -3.1); S.add(SH2);
const SIGN = label('もしもマート', { w: 900, size: 110, color: '#fff', bg: 'rgba(58,138,90,.97)', sx: 1.6 }); SIGN.material.depthTest = true; SIGN.position.set(0, 2.75, -3.4); S.add(SIGN);
const BAGS = []; for (let i = 0; i < 6; i++) { const b = box(0.24, 0.3, 0.14, mat('#f4f4f0')); b.position.set(-0.9 + i * 0.12, 1.15, -0.65 - (i % 2) * 0.1); S.add(b); BAGS.push(b); }
const sparkA = makeSparkles(80, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }
const yobe = label('責任者を 呼べ！', { w: 900, size: 104, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.85 }); S.add(yobe);
const bachi = label('バチッ', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.3 }); S.add(bachi);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.3 }); S.add(katamaru);
const sumimasen = label('申し訳 ございません', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.8 }); S.add(sumimasen);
const juunin = label('列 10人', { w: 512, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.5 }); S.add(juunin);
const hitori = label('ひとりで 袋づめ', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.7 }); S.add(hitori);
const arigato = label('今日は ありがとう', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.8 }); S.add(arigato);
const fukuro = label('袋 いらないです', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.75 }); S.add(fukuro);
const sagenai = label('頭を下げなくていい 一日', { w: 1100, size: 90, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.0 }); S.add(sagenai);
const bell = label('呼び出しベル', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.65 }); S.add(bell);
const BELL = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d8b04a')); BELL.add(b); const k = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat('#d8b04a')); k.position.y = 0.13; BELL.add(k); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), mat('#3a2a1a')); base.position.y = -0.01; BELL.add(base); } S.add(BELL);
const satsuei = label('撮って さらす', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.7 }); S.add(satsuei);

// ---------- B：数字（x=80） ----------
const BX = 80;
flat(30, 20, '#2c3446', BX, -2); const BACKB = box(18, 10, 0.2, mat('#242a3a')); BACKB.position.set(BX, 5, -5); S.add(BACKB);
const stB = new THREE.PointLight(0xffffff, 14, 14, 1.2); stB.position.set(BX, 3.5, 3); S.add(stB);
const DOTS = []; for (let i = 0; i < 100; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 10), mat('#5a6478')); m.rotation.x = Math.PI / 2; m.position.set(BX - 0.9 + (i % 10) * 0.2, 0.55 + Math.floor(i / 10) * 0.2, 0); S.add(m); DOTS.push(m); }
const DOC = makeDoc({ title: 'カスハラ対策', rows: ['相談の窓口', '従業員を守る', '会社の義務'], head: '#3a6ab2', w: 1.6, h: 2.0 }); DOC.position.set(BX, 1.35, -0.2); S.add(DOC);
const HANKO = makeHanko({ r: 0.32 }); S.add(HANKO);
const MARK = makeMark('義務', { sx: 0.9, sub: '2026.10' }); S.add(MARK);

const LABELS = [yobe, bachi, katamaru, sumimasen, juunin, hitori, arigato, fukuro, sagenai, bell, satsuei];
const PEOPLE = [OJI, BAITO, KYAKU, WAKAMONO, ...QUEUE];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatW.userData.set(0);
  TAG_O.visible = false; TAG_W.visible = false; DOTS.forEach(d => d.visible = false); DOC.visible = false; HANKO.visible = false; MARK.visible = false; BELL.visible = false; BAGS.forEach(b => b.visible = true);
  S.background.set('#eef0f2'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
function walk(p, t, sp = 6) { const s = Math.sin(t * sp); p.userData.legs[0].rotation.x = s * 0.45; p.userData.legs[1].rotation.x = -s * 0.45; }
const TP = 0.35;
function bow(p, k) { p.rotation.x = 0.45 * k; p.userData.head.rotation.x = 0.3 * k; }
// 客側（手前 z=0.2）におじさん、店員側（奥 z=-1.6）にアルバイト
function scene0(t, angry = 1) { stand(OJI, 0.35, 0.25, Math.PI * 0.92); OJI.userData.arms[1].rotation.set(-1.4 * angry, 0, 0.2); OJI.userData.head.rotation.y = 0.0; stand(BAITO, -0.15, -1.6, 0.1); }
function regCam(u = 0) { look(lerp(4.9, 4.6, u), 1.8, -0.5, 0.1, 2.15, -0.5, 50); }
function sideCam(u = 0, y = 1.4) { look(lerp(5.4, 5.0, u), 1.75, -0.68, 0.1, y, -0.68, 50); }
function shot0(t) { // 0秒＝サムネ：レジで 責任者を呼べ と怒鳴ったおじさんの胸に、店長 の名札がバチッと付く
  reset(); lift(0); scene0(t, t < TP ? 1 : 0.6); bow(BAITO, 1);
  say(yobe, t, -1, 0.35, 1.95, -0.3, 0.8);
  if (t > TP) { OJI.rotation.y = Math.PI / 2 + 0.3; TAG_O.visible = true; TAG_O.scale.setScalar(easeOut(clamp((t - TP) / 0.15)) * 1.3); say(bachi, t, TP + 0.1, 0.6, 1.45, 0.75, 0.22); sparkA.init([[0.6, 1.3, 0.35]], 0.2, 0.3); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  regCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sKatamaru(t, d) { // 頭を下げていたアルバイトの学生が、顔を上げる。おじさんが固まる
  reset(); lift(0); scene0(t, 0); OJI.rotation.y = Math.PI / 2 + 0.3; TAG_O.visible = true; TAG_O.scale.setScalar(1.3); bow(BAITO, 1 - clamp((t - 0.2) / 0.5));
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, 0.35, 2.0, 0.25, 0.24); sweatO.userData.set(1, t); }
  sideCam(ease(clamp(t / d)));
  return S;
}
function sFuman(t, d) { // 店員たちの不満から。悪くないのに、毎日頭を下げている
  reset(); lift(120); stand(BAITO, -0.15, -1.6, 0.1); bow(BAITO, 0.5 + 0.5 * Math.abs(Math.sin(t * 2)));
  stand(KYAKU, 0.3, 0.25, Math.PI * 0.92); KYAKU.userData.arms[1].rotation.set(-1.3, 0, 0.2);
  if (t > d * 0.3) say(sumimasen, t, d * 0.3, -0.15, 2.05, -1.6, 0.7);
  sideCam(0.5);
  return S;
}
function ojiClerk(t) { stand(OJI, -0.15, -1.6, 0.1); TAG_O.visible = true; TAG_O.scale.setScalar(1.3); }
function sHour(i, t, d) { // 1時間目 同じ客／3時間目 列10人・ひとりで袋づめ／閉店 ありがとう
  reset(); lift(130); ojiClerk(t);
  if (i === 0) { stand(KYAKU, 0.3, 0.25, Math.PI * 0.92); KYAKU.userData.arms[1].rotation.set(-1.4, 0, 0.2); if (t > d * 0.2) say(yobe, t, d * 0.2, 0.3, 2.05, 0.25, 0.55); if (t > d * 0.5) sweatO.userData.set(1, t); sideCam(0.5); }
  else if (i === 1) { QUEUE.forEach((p, j) => { stand(p, 0.3 - j * 0.0, 0.3 + j * 0.55, Math.PI); }); OJI.userData.arms.forEach((a, j) => a.rotation.set(-1.2 + Math.sin(t * 12 + j * 3) * 0.3, 0, 0)); OJI.rotation.y = 0.1 + Math.sin(t * 6) * 0.3; sweatO.userData.set(1, t); say(juunin, t, 0.2, 0.3, 2.15, 1.6, 0.45); if (t > d * 0.45) say(hitori, t, d * 0.45, -0.15, 2.1, -1.6, 0.6); look(3.0, 2.2, 1.4, -0.1, 1.4, 0.0, 50); }
  else { S.background.set('#2a3040'); hemi.intensity = 1.0; stand(BAITO, 0.6, -1.3, -0.5); OJI.position.x = -0.3; OJI.rotation.y = 0.6; bow(OJI, clamp((t - 0.3) / 0.6)); if (t > d * 0.35) say(arigato, t, d * 0.35, 0.1, 2.15, -1.4, 0.7); look(0.3, 1.7, 2.0, 0.15, 1.5, -1.4, 50); }
  setHud('1日だけ店長', ['1時間目', '3時間目', '閉店'][i], 1);
  return S;
}
function sDakeja(t, d) { // でも、店長をやらされたのは、おじさんだけじゃなかった
  reset(); lift(130); stand(BAITO, -0.15, -1.6, 0.1); bow(BAITO, 0.8); stand(WAKAMONO, 1.0, 0.5, Math.PI * 0.85); WAKAMONO.userData.arms[1].rotation.set(-1.5, 0, 0.1);
  if (t > d * 0.3) say(satsuei, t, d * 0.3, 1.0, 2.25, 0.5, 0.65);
  look(1.9, 1.7, 2.4, 0.5, 1.4, -0.4, 50);
  return S;
}
function sWakamono(t, d) { // 店員の顔をスマホで撮っていた若者の胸にも、店長の名札
  reset(); lift(130); stand(WAKAMONO, 1.0, 0.5, Math.PI * 0.85 - (t > d * 0.5 ? Math.PI * 0.6 : 0)); WAKAMONO.userData.arms[1].rotation.set(t > d * 0.5 ? -0.4 : -1.5, 0, 0.1); stand(BAITO, -0.15, -1.6, 0.1);
  if (t > d * 0.5) { TAG_W.visible = true; TAG_W.scale.setScalar(easeOut(clamp((t - d * 0.5) / 0.15)) * 1.3); say(bachi, t, d * 0.5 + 0.1, 1.4, 1.55, 0.7, 0.2); sweatW.userData.set(1, t); }
  look(1.6, 1.6, 2.6, 1.0, 1.4, 0.4, 50);
  return S;
}
function dots(n, col, k = 1) { DOTS.forEach((d, i) => { d.visible = true; d.material.color.set(i < Math.round(n * k) ? col : '#5a6478'); }); }
function sData(part, t, d) { // 46.8% ／ 2026年10月から義務
  reset(); lift(230); S.background.set('#242a3a');
  if (part === 0) { const k = easeOut(clamp((t - 0.2) / 1.0)); dots(47, RED, k); setTop('客から迷惑行為を受けた（直近2年）', (46.8 * k).toFixed(1) + '%', fade(t, 0.3, d, 0.25), RED); setHud('UAゼンセン', '2024年の調査', 1); look(BX, 1.55, 5.2, BX, 1.45, 0, 50); }
  else { DOC.visible = true; const at = d * 0.35; hankoSlam(HANKO, [BX + 0.35, 0.9, 0.1], t, at, { from: 2.6, up: 1.0 }); if (t > at + 0.28) { MARK.visible = true; MARK.position.set(BX + 0.35, 0.95, 0.2); MARK.userData.size(0.75 * easeOut(clamp((t - at - 0.28) / 0.15))); } setTop('カスハラ対策（2026年10月から）', '会社の義務', fade(t, 0.3, d, 0.25), BLUE); setHud('厚生労働省', '法律の改正', 1); look(BX, 1.6, 4.2, BX, 1.35, 0, 50); }
  return S;
}
function sNextDay(t, d) { // 次の日。おじさんは、レジで 袋いらないです と自分から言う
  reset(); lift(120); scene0(t, 0); OJI.userData.arms[1].rotation.set(-0.3, 0, 0.6); BAGS.forEach(b => b.visible = false);
  if (t > d * 0.3) say(fukuro, t, d * 0.3, 0.35, 2.05, 0.25, 0.65);
  setHud('1日だけ店長', '次の日', 1);
  sideCam(0.3);
  return S;
}
function sKekka(t, d) { // 結果：1日店長をやって、おじさんが手放したのは 責任者を呼べ の一言で、店員が手に入れたのは、頭を下げなくていい一日だった
  reset(); lift(120); scene0(t, 0); OJI.userData.arms[1].rotation.set(-0.2, 0, 0.1); BAITO.userData.arms[1].rotation.set(-1.0, 0, 0);
  if (t > d * 0.55) say(sagenai, t, d * 0.55, -0.15, 2.1, -1.6, 0.85);
  setTop('結果：店員が手に入れたのは', '頭を下げない一日', fade(t, 0.3, d, 0.25), GOLD);
  sideCam(ease(clamp(t / d)), 1.5);
  return S;
}
function sBell(t, d) { // 責任者を呼べ は、正義じゃなく、自分の機嫌の後始末を他人に回す、呼び出しベルだったのかもしれない
  reset(); lift(0); scene0(t, 1); bow(BAITO, 1);
  if (t < d * 0.55) say(yobe, t, 0.1, 0.35, 1.95, -0.3, 0.8);
  else { BELL.visible = true; BELL.position.set(-0.05, 1.08, -0.7); BELL.scale.setScalar(easeOut(clamp((t - d * 0.55) / 0.2)) * 1.4); say(bell, t, d * 0.62, 0.35, 1.95, -0.3, 0.6); sweatO.userData.set(1, t); }
  sideCam(0.6);
  return S;
}
function sAsk(t) { reset(); lift(0); scene0(t, 0.4); OJI.rotation.y = Math.PI / 2 + 0.3; TAG_O.visible = true; TAG_O.scale.setScalar(1.3); sideCam(0.4); return S; }

const NARR = { '頭を下げていた': 'あたまをさげていた', '学生': 'がくせい', '顔を上げる': 'かおをあげる', '固まる': 'かたまる', '店員': 'てんいん', '不満': 'ふまん', '悪くない': 'わるくない', '毎日': 'まいにち', '頭を下げている': 'あたまをさげている', '1時間目': 'いちじかんめ', '前': 'まえ', '責任者を呼べ': 'せきにんしゃをよべ', '言う': 'いう', '客': 'きゃく', '来る': 'くる', '3時間目': 'さんじかんめ', '列': 'れつ', '10人': 'じゅうにん', '袋づめ': 'ふくろづめ', '閉店': 'へいてん', '今日': 'きょう', '頭を下げる': 'あたまをさげる', '店長': 'てんちょう', '撮っていた': 'とっていた', '若者': 'わかもの', '胸': 'むね', '名札': 'なふだ', 'サービス業': 'サービスぎょう', '働く': 'はたらく', '人': 'ひと', '46.8%': 'よんじゅうろくてんはちパーセント', '直近2年': 'ちょっきんにねん', '迷惑行為': 'めいわくこうい', '受けた': 'うけた', '2026年10月': 'にせんにじゅうろくねんじゅうがつ', '対策': 'たいさく', '会社': 'かいしゃ', '義務': 'ぎむ', '次の日': 'つぎのひ', '袋': 'ふくろ', '自分から': 'じぶんから', '結果：': '結果、', '1日店長': 'いちにちてんちょう', '手放した': 'てばなした', '一言': 'ひとこと', '手に入れた': 'てにいれた', '一日': 'いちにち', '正義': 'せいぎ', '自分': 'じぶん', '機嫌': 'きげん', '後始末': 'あとしまつ', '他人': 'たにん', '回す': 'まわす', '呼び出しベル': 'よびだしベル', '店': 'みせ', '見たこと': 'みたこと' };
const P = planTimes([
  ['頭を下げていたアルバイトの<br>学生が、顔を上げる。', (t, d) => sKatamaru(t, 2 * d)],
  ['おじさんが固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['店員たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['悪くないのに、<br>毎日頭を下げている。', (t, d) => sFuman(t + d, 2 * d)],
  ['1時間目。おじさんの前に、<br>責任者を呼べ と言う客が来る。', (t, d) => sHour(0, t, d)],
  ['3時間目。レジの列が10人。<br>おじさんが、ひとりで袋づめ。', (t, d) => sHour(1, t, d)],
  ['閉店。おじさんが、<br>アルバイトに', (t, d) => sHour(2, t, 2 * d)],
  ['今日はありがとう と<br>頭を下げる。', (t, d) => sHour(2, t + d, 2 * d)],
  ['でも、店長をやらされたのは、<br>おじさんだけじゃなかった。', sDakeja],
  ['店員の顔をスマホで<br>撮っていた若者の', (t, d) => sWakamono(t, 2 * d)],
  ['胸にも、店長の名札。', (t, d) => sWakamono(t + d, 2 * d)],
  ['サービス業で働く人の46.8%が、<br>直近2年で客からの', (t, d) => sData(0, t, 2 * d)],
  ['迷惑行為を受けた<br>（2024年の労働組合の調査）。', (t, d) => sData(0, t + d, 2 * d)],
  ['2026年10月から、<br>カスハラ対策は', (t, d) => sData(1, t, 2 * d)],
  ['会社の義務になった<br>（厚生労働省）。', (t, d) => sData(1, t + d, 2 * d)],
  ['次の日。おじさんは、レジで<br>袋いらないです と自分から言う。', sNextDay],
  ['結果：1日店長をやって、<br>おじさんが手放したのは', (t, d) => sKekka(t, 3 * d)],
  ['責任者を呼べ の一言で、<br>店員が手に入れたのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['頭を下げなくていい<br>一日だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['責任者を呼べ は、<br>正義じゃなく、', (t, d) => sBell(t, 3 * d)],
  ['自分の機嫌の後始末を<br>他人に回す、', (t, d) => sBell(t + d, 3 * d)],
  ['呼び出しベル<br>だったのかもしれない。', (t, d) => sBell(t + 2 * d, 3 * d)],
  ['店で 責任者を呼べ って言う人、<br>見たことある？', sAsk],
], { shot0, endCard, start: 4.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0794',
    v2: true,
    tt: 'main',
    hookLine: 'レジで 責任者を呼べ と怒鳴ったおじさんの胸に、店長 の名札がバチッと付く。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも 責任者を呼べ のおじさんが、1日だけ店長をやったら？',
    titleHtml: 'もしも 責任者を呼べ<br>のおじさんが、<br>1日だけ店長を<br>やったら？',
    mood: 'tension', seed: 794, hits: [TP, P.at(10, 0.4), P.at(17)], risers: [P.at(8)], impacts: [P.at(11, 1.0), P.at(13, 0.8)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(0, 0.4), 'meter', 0.3], [P.at(4, 0.4), 'alarm'], [P.at(5, 0.3), 'meter', 0.5], [P.at(7, 0.3), 'bubble'], [P.at(10, 0.4), 'alarm']],
    narr: NARR,
    ask: '店で 責任者を呼べ って言う人、見たことある？',
    caption: 'もしも 責任者を呼べ のおじさんが、1日だけ店長をやったら？\n\n頭を下げていたアルバイトの学生が、顔を上げる。おじさんが固まる。\n店員たちの不満から。悪くないのに、毎日頭を下げている。\n1時間目。おじさんの前に、責任者を呼べ と言う客が来る。\n3時間目。レジの列が10人。おじさんが、ひとりで袋づめ。\n閉店。おじさんが、アルバイトに 今日はありがとう と頭を下げる。\nでも、店長をやらされたのは、おじさんだけじゃなかった。\n店員の顔をスマホで撮っていた若者の胸にも、店長の名札。\nサービス業で働く人の46.8%が、直近2年で客からの迷惑行為を受けた（2024年の労働組合の調査）。\n2026年10月から、カスハラ対策は会社の義務になった（厚生労働省）。\n次の日。おじさんは、レジで 袋いらないです と自分から言う。\n\n結果：1日店長をやって、おじさんが手放したのは 責任者を呼べ の一言で、店員が手に入れたのは、頭を下げなくていい一日だった。\n責任者を呼べ は、正義じゃなく、自分の機嫌の後始末を他人に回す、呼び出しベルだったのかもしれない。\n\n店で 責任者を呼べ って言う人、見たことある？ コメントで教えて。\n\n出典：UAゼンセン 2024年カスタマーハラスメント調査（サービス業の組合員・有効回答3万3,133件。労働政策研究・研修機構 ビジネス・レーバー・トレンド 2024年8・9月号）、厚生労働省 改正労働施策総合推進法（2026年10月1日からカスタマーハラスメント対策が事業主の義務）\n※お店・登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', 'カスハラ', 'アルバイト', '大人の本音'],
    endStats: [['客から迷惑行為を受けた人', '46.8%', 'UAゼンセン 2024年・直近2年'], ['カスハラ対策', '会社の義務', '2026年10月から（厚生労働省）'], ['責任者を呼べ の正体', '呼び出しベル', 'かもしれない']],
    sources: '出典：UAゼンセン 2024年調査（JILPT）／厚生労働省<br>※人物・店は架空です',
  },
});
