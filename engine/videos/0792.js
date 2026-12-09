import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop, makePhone } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear } from '../scenes/office.js';
import { planTimes, makeTimer, fmtMS, makeSink, makeToothbrush } from '../scenes/fitness.js';
import { makeSet, makeCounter, makeMirror } from '../scenes/home.js';

// もしも 歯医者は痛くなってから の課長が、1か月 フロスをしたら？（台本 S202・人体の限界）
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。歯医者は痛くなってから と笑った課長の口元に、赤い 4mm のものさしがピタッと出る（口の外）
//  → 給湯室でフロスをしていた部下が振り返り、課長が固まる。後半で 歯みがきを1分で済ませる若手 にも返す
// 数字（一次資料で確認・2026/12/09）：厚生労働省 令和4年歯科疾患実態調査結果の概要（https://www.mhlw.go.jp/content/10804000/001112405.pdf）
//  表19 歯周ポケット（4mm以上）のある者の割合 15歳以上の総数 47.9%。
//  7.歯や口の清掃状況 デンタルフロスや歯間ブラシを用いた歯間部清掃を行っている者は全体で 50.9%。
//  フロスで歯周病が治る・何mm減る とは言わない。3分・1分・2週間は筋の中の数。血の絵・口の中のアップなし。ロゴなし

const GOLD = '#ffd27a', RED = '#ff4a3a', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#e4e7ec', ground: '#8a8f99' }); hemi.intensity = 1.3;
const KACHO = makeSuit({ old: true, jacket: '#3a3f4e', tie: '#3a6ab2', glasses: true }); S.add(KACHO); const sweatK = makeSweat(); KACHO.userData.head.add(sweatK);
const BUKA = makeSuit({ woman: true, jacket: '#5a6a8a', hair: '#3a2620' }); S.add(BUKA);
const WAKATE = makeMan({ shirt: '#e8e4dc', pants: '#2b3346', hair: '#2a211c' }); S.add(WAKATE); const sweatW = makeSweat(); WAKATE.userData.head.add(sweatW);
const BRUSH = makeToothbrush(); WAKATE.userData.arms[1].add(BRUSH); BRUSH.position.set(0, -0.72, 0.06); BRUSH.rotation.x = -1.4;
// フロス（両手の間の白い糸）
const FLOSS = box(0.24, 0.006, 0.006, new THREE.MeshBasicMaterial({ color: '#ffffff' })); S.add(FLOSS);
// 4mm のものさし（赤）
function makeRuler(scale = 1) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 200; const g = c.getContext('2d');
  g.fillStyle = '#e8302a'; g.beginPath(); g.roundRect(4, 4, 632, 192, 26); g.fill();
  g.fillStyle = '#fff'; for (let i = 0; i <= 12; i++) { const x = 40 + i * 46; g.fillRect(x - 3, 8, 6, i % 4 === 0 ? 70 : 40); }
  g.font = '900 104px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4mm', 320, 140);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.64 * scale, 0.2 * scale), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false })); m.renderOrder = 5; S.add(m); return m;
}
const RULER = makeRuler(1), RULER2 = makeRuler(1);

// ---------- A：給湯室（原点） ----------
room({ x: 0, w: 8, d: 6, h: 3.0, wall: '#eef0f2', floor: '#a8acb4' });
const CNT = makeCounter({ w: 3.2 }); CNT.position.set(0.6, 0, -2.6); S.add(CNT);
const POT = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 14), mat('#c8ccd4')); POT.position.set(1.6, 1.1, -2.6); S.add(POT);
const sparkA = makeSparkles(70, 0.05, 0xffffff); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }
const itaku = label('歯医者は 痛くなってから', { w: 1100, size: 90, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(itaku);
const pita = label('ピタッ', { w: 512, size: 110, color: '#222', bg: 'rgba(255,210,122,.97)', sx: 0.3 }); S.add(pita);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.3 }); S.add(katamaru);
const shinkei = label('神経質だな', { w: 640, size: 104, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.6 }); S.add(shinkei);
const atobarai = label('後払い', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.55 }); S.add(atobarai);
const warawarezu = label('笑われずに みがける', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.95 }); S.add(warawarezu);

// ---------- B：課長の家の洗面台（x=60） ----------
const BX = 60;
room({ x: BX, w: 6, d: 5, h: 3.0, wall: '#dfe8ee', floor: '#c8c2b6' });
const MIR = makeMirror(1.2, 1.0); MIR.position.set(BX, 0, -2.3); S.add(MIR);
const bL = new THREE.PointLight(0xffffff, 8, 8, 1.2); bL.position.set(BX, 2.6, 1.0); S.add(bL);
const TIMER = makeTimer({ w: 0.7, h: 0.3 }); S.add(TIMER);
const PHONE = makePhone({ w: 0.42, h: 0.8, cw: 420, ch: 800 }); S.add(PHONE.g);
PHONE.draw('y', (g, w, h) => { g.fillStyle = '#f4f8fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a8ac8'; g.fillRect(0, 0, w, 120); g.fillStyle = '#fff'; g.font = '900 60px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('もしも歯科', w / 2, 82);
  g.fillStyle = '#333'; g.font = '900 52px "Noto Sans CJK JP", sans-serif'; g.fillText('ご予約', w / 2, 240); g.fillText('土曜 10:00', w / 2, 340);
  g.fillStyle = '#3aa86a'; g.beginPath(); g.roundRect(50, 470, w - 100, 140, 36); g.fill(); g.fillStyle = '#fff'; g.font = '900 64px "Noto Sans CJK JP", sans-serif'; g.fillText('予約する', w / 2, 562); });
const jibunkara = label('自分から 予約', { w: 768, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.75 }); S.add(jibunkara);

// ---------- C：若手の洗面台（x=120） ----------
const CX = 120;
room({ x: CX, w: 6, d: 5, h: 3.0, wall: '#e8e2f0', floor: '#b8b0a4' });
const SINK = makeSink(); SINK.position.set(CX, 0, -2.0); S.add(SINK);
const MIR2 = box(1.1, 0.9, 0.04, new THREE.MeshBasicMaterial({ color: '#cfe4ee' })); MIR2.position.set(CX, 1.75, -2.3); S.add(MIR2);
const cL = new THREE.PointLight(0xffffff, 8, 8, 1.2); cL.position.set(CX, 2.6, 1.0); S.add(cL);
const TIMER2 = makeTimer({ w: 0.6, h: 0.26 }); S.add(TIMER2);
const ippun = label('歯みがき 1分', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.7 }); S.add(ippun);

// ---------- D：国の調査（x=180） ----------
const DX = 180;
flat(30, 20, '#2c3446', DX, -2); const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const stD = new THREE.PointLight(0xffffff, 14, 14, 1.2); stD.position.set(DX, 3.5, 2); S.add(stD);
// 10×10 の人のマス（47.9% / 50.9% を色で）
const DOTS = []; for (let i = 0; i < 100; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 10), mat('#5a6478')); m.rotation.x = Math.PI / 2; m.position.set(DX - 0.9 + (i % 10) * 0.2, 0.55 + Math.floor(i / 10) * 0.2, 0); S.add(m); DOTS.push(m); }
const chosa = label('令和4年 歯科疾患実態調査', { w: 1100, size: 90, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.3 }); S.add(chosa);

const LABELS = [itaku, pita, katamaru, shinkei, atobarai, warawarezu, jibunkara, ippun, chosa];
const PEOPLE = [KACHO, BUKA, WAKATE];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatK.userData.set(0); sweatW.userData.set(0);
  RULER.visible = false; RULER2.visible = false; FLOSS.visible = false; TIMER.visible = false; TIMER2.visible = false; PHONE.g.visible = false; BRUSH.visible = false;
  DOTS.forEach(d => d.visible = false);
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
const TP = 0.35;
function headPos(p) { const v = new THREE.Vector3(); p.userData.head.getWorldPosition(v); return v; }
function flossPose(p, t, speed = 10) { p.userData.arms[0].rotation.set(-2.1, 0, 0.55); p.userData.arms[1].rotation.set(-2.1, 0, -0.55); p.updateMatrixWorld(true); const h = headPos(p); FLOSS.visible = true; FLOSS.position.set(h.x + Math.sin(p.rotation.y) * 0.22, h.y + 0.08 + Math.sin(t * speed) * 0.015, h.z + Math.cos(p.rotation.y) * 0.22); FLOSS.rotation.y = p.rotation.y; }
function ruler(R, p, k, side = 1) { p.updateMatrixWorld(true); const h = headPos(p); R.visible = k > 0; R.position.set(h.x + 0.04, h.y + 0.06, h.z + 0.32); R.scale.setScalar(0.72 * Math.max(0.01, easeOut(clamp(k)))); }
function pantry(t, laugh = 1) { stand(KACHO, -0.4, -0.6, 0.3); KACHO.userData.head.rotation.x = -0.12 * laugh + Math.sin(t * 14) * 0.04 * laugh; KACHO.userData.arms[0].rotation.set(0, 0, 0.2); KACHO.userData.arms[1].rotation.set(-0.5 * laugh, 0, -0.3);
  stand(BUKA, 0.6, -1.5, Math.PI * 0.85); }
function pantryCam(u = 0) { look(lerp(0.15, 0.05, u), 1.7, lerp(3.1, 2.8, u), 0.1, 1.95, -0.9, 50); }
function shot0(t) { // 0秒＝サムネ：歯医者は痛くなってから と笑った課長の口元に、赤い 4mm のものさしがピタッと出る
  reset(); lift(0); pantry(t, t < TP ? 1 : 0); flossPose(BUKA, t);
  say(itaku, t, -1, 0.25, 1.25, -0.2, 0.8);
  if (t > TP) { ruler(RULER, KACHO, (t - TP) / 0.15, -1); say(pita, t, TP + 0.1, 0.25, 1.95, -0.2, 0.2); sparkA.init([[-0.36, 1.68, -0.3]], 0.25, 0.3); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  pantryCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sKatamaru(t, d) { // 給湯室でフロスをしていた部下が、手を止めて振り返る。課長が固まる
  reset(); lift(120); pantry(t, 0); ruler(RULER, KACHO, 1, -1); const turn = clamp((t - 0.2) / 0.5); BUKA.rotation.y = lerp(Math.PI * 0.85, -0.5, turn); flossPose(BUKA, 0, 0);
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, -0.4, 2.3, -0.5, 0.26); sweatK.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(0.9, 0.7, u), 1.75, lerp(3.6, 3.2, u), 0.15, 1.5, -1.0, 50);
  return S;
}
function sFuman(t, d) { // 部下たちの不満から。フロスをしていると、神経質だな と笑われる
  reset(); lift(120); pantry(t, 1); stand(BUKA, 0.6, -1.5, -0.4); flossPose(BUKA, t);
  if (t > d * 0.35) say(shinkei, t, d * 0.35, -0.55, 2.3, -0.5, 0.55);
  look(0.6, 1.75, 3.4, 0.2, 1.5, -1.0, 50);
  return S;
}
function mirrorKacho(t) { stand(KACHO, BX, -1.3, 0.35); }
function sDay(i, t, d) { // 1日目 3分 → 1週間後 1分 → 2週間後 自分から予約
  reset(); lift(150);
  if (i < 2) { mirrorKacho(t); flossPose(KACHO, t, i === 0 ? 4 : 14); TIMER.visible = true; TIMER.position.set(BX + 0.5, 2.05, -1.6); const sec = i === 0 ? Math.min(180, Math.round(t * 60)) : Math.min(60, Math.round(t * 20)); TIMER.userData.set(fmtMS(sec), i === 0 ? '#ff8a6a' : '#7dff8a'); if (i === 0 && t > d * 0.5) sweatK.userData.set(1, t); }
  else { stand(KACHO, BX, -1.0, 0.2); KACHO.userData.arms[1].rotation.set(-1.3, 0, -0.1); PHONE.g.visible = true; PHONE.g.position.set(BX + 0.35, 1.5, -0.55); PHONE.g.rotation.y = -0.2; if (t > d * 0.45) say(jibunkara, t, d * 0.45, BX - 0.1, 2.4, -1.0, 0.7); }
  setHud('毎日フロス', ['1日目', '1週間後', '2週間後'][i], 1);
  look(BX + 1.1, 1.75, 1.8, BX + 0.1, 1.6, -1.3, 50);
  return S;
}
function wakate(t, brush = true) { stand(WAKATE, CX, -1.2, 0.3); if (brush) { BRUSH.visible = true; WAKATE.userData.arms[1].rotation.set(-2.0 + Math.sin(t * 20) * 0.06, 0, -0.5); } }
function sDakeja(t, d) { // でも、ものさしが出たのは、課長だけじゃなかった
  reset(); lift(150); wakate(t); TIMER2.visible = true; TIMER2.position.set(CX + 0.45, 2.05, -1.6); TIMER2.userData.set(fmtMS(Math.min(60, Math.round(t * 20))), '#7dff8a');
  if (t > d * 0.3) say(ippun, t, d * 0.3, CX - 0.5, 2.4, -1.2, 0.65);
  const u = ease(clamp(t / d)); look(CX + lerp(1.3, 1.0, u), 1.75, lerp(2.4, 2.0, u), CX + 0.1, 1.6, -1.2, 50);
  return S;
}
function sWakate(t, d) { // 歯みがきを1分で済ませていた若手の口元にも、4mm
  reset(); lift(150); wakate(t, t < d * 0.4); TIMER2.visible = true; TIMER2.position.set(CX + 0.45, 2.05, -1.6); TIMER2.userData.set('1:00', '#ff8a6a');
  if (t > d * 0.5) { ruler(RULER2, WAKATE, (t - d * 0.5) / 0.15, -1); say(pita, t, d * 0.5 + 0.1, CX - 0.6, 1.4, -0.8, 0.22); sweatW.userData.set(1, t); }
  look(CX + 0.9, 1.75, 1.9, CX + 0.0, 1.6, -1.2, 50);
  return S;
}
function dots(n, col, k = 1) { DOTS.forEach((d, i) => { d.visible = true; d.material.color.set(i < Math.round(n * k) ? col : '#5a6478'); }); }
function sData(part, t, d) { // 国の調査／4mm以上の歯周ポケット 47.9%／フロスや歯間ブラシ 50.9%
  reset(); lift(230);
  if (part === 0) { dots(0, RED); say(chosa, t, 0.2, DX, 2.75, 0.2, 1.0); setTop('厚生労働省（2022年）', '歯科疾患実態調査', fade(t, 0.3, d, 0.25), BLUE); }
  else if (part === 1) { const k = easeOut(clamp((t - 0.2) / 1.0)); dots(48, RED, k); setTop('4mm以上の歯周ポケットがある人（15歳以上）', (47.9 * k).toFixed(1) + '%', fade(t, 0.3, d, 0.25), RED); }
  else { const k = easeOut(clamp((t - 0.2) / 1.0)); dots(51, '#5ac88a', k); setTop('フロスや歯間ブラシで そうじしている人', (50.9 * k).toFixed(1) + '%', fade(t, 0.3, d, 0.25), '#5ac88a'); }
  setHud('厚生労働省', '令和4年の調査', 1);
  look(DX, 1.55, 5.2, DX, 1.45, 0, 50);
  return S;
}
function sKekka(t, d) { // 結果：フロスを1か月続けて、課長が失ったのは 痛くなってから の口ぐせで、部署に増えたのは、笑われずに歯をみがける給湯室だった
  reset(); lift(120); stand(KACHO, -0.55, -0.6, 0.35); stand(BUKA, 0.6, -1.5, -0.4); flossPose(BUKA, t);
  if (t > d * 0.55) say(warawarezu, t, d * 0.55, 0.3, 2.4, -1.0, 0.85);
  setTop('結果：部署に増えたのは', '笑われない給湯室', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.4, 0.7, u), 1.75, lerp(3.6, 4.2, u), 0.2, 1.5, -1.0, 50);
  return S;
}
function sAtobarai(t, d) { // 痛くなってから は、我慢強さじゃなく、見えない場所の請求を先のばしにする、後払いだったのかもしれない
  reset(); lift(120); pantry(t, t < d * 0.4 ? 1 : 0); stand(BUKA, 0.6, -1.5, Math.PI * 0.85); flossPose(BUKA, t);
  if (t < d * 0.4) say(itaku, t, 0.1, 0.25, 1.25, -0.2, 0.8);
  else { ruler(RULER, KACHO, (t - d * 0.4) / 0.15, -1); }
  if (t > d * 0.66) { say(atobarai, t, d * 0.66, -0.4, 2.4, -0.6, 0.5); sweatK.userData.set(1, t); }
  pantryCam(0.6);
  return S;
}
function sAsk(t) { reset(); lift(150); pantry(t, 0); ruler(RULER, KACHO, 1, -1); stand(BUKA, 0.6, -1.5, -0.4); flossPose(BUKA, t); look(0.3, 1.75, 3.8, 0.1, 1.55, -1.0, 50); return S; }

const NARR = { '給湯室': 'きゅうとうしつ', '部下': 'ぶか', '手を止めて': 'てをとめて', '振り返る': 'ふりかえる', '課長': 'かちょう', '固まる': 'かたまる', '不満': 'ふまん', '神経質': 'しんけいしつ', '笑われる': 'わらわれる', '1日目': 'いちにちめ', '初めて': 'はじめて', '歯の間': 'はのあいだ', '糸': 'いと', '通す': 'とおす', '3分': 'さんぷん', '1週間後': 'いっしゅうかんご', '手': 'て', '慣れて': 'なれて', '1分': 'いっぷん', '終わる': 'おわる', '2週間後': 'にしゅうかんご', '自分から': 'じぶんから', '歯医者': 'はいしゃ', '予約': 'よやく', '出た': 'でた', '歯みがき': 'はみがき', '済ませていた': 'すませていた', '若手': 'わかて', '口元': 'くちもと', '4mm': 'よんミリ', '国': 'くに', '調査': 'ちょうさ', '令和4年': 'れいわよねん', '歯科疾患実態調査': 'しかしっかんじったいちょうさ', '15歳以上': 'じゅうごさいいじょう', '4mm以上': 'よんミリいじょう', '歯周ポケット': 'ししゅうポケット', '人': 'ひと', '47.9%': 'よんじゅうななてんきゅうパーセント', '歯間ブラシ': 'しかんブラシ', '50.9%': 'ごじゅってんきゅうパーセント', '結果：': '結果、', '1か月': 'いっかげつ', '続けて': 'つづけて', '失った': 'うしなった', '痛くなってから': 'いたくなってから', '口ぐせ': 'くちぐせ', '部署': 'ぶしょ', '増えた': 'ふえた', '歯': 'は', '我慢強さ': 'がまんづよさ', '見えない': 'みえない', '場所': 'ばしょ', '請求': 'せいきゅう', '先のばし': 'さきのばし', '後払い': 'あとばらい', '毎日': 'まいにち' };
const P = planTimes([
  ['給湯室でフロスをしていた<br>部下が、手を止めて振り返る。', (t, d) => sKatamaru(t, 2 * d)],
  ['課長が固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['部下たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['フロスをしていると、<br>神経質だな と笑われる。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。課長が、初めて<br>歯の間に糸を通す。3分かかる。', (t, d) => sDay(0, t, d)],
  ['1週間後。課長の手が慣れて、<br>1分で終わる。', (t, d) => sDay(1, t, d)],
  ['2週間後。課長が、<br>自分から歯医者を予約する。', (t, d) => sDay(2, t, d)],
  ['でも、ものさしが出たのは、<br>課長だけじゃなかった。', sDakeja],
  ['歯みがきを1分で<br>済ませていた若手の', (t, d) => sWakate(t, 2 * d)],
  ['口元にも、4mm。', (t, d) => sWakate(t + d, 2 * d)],
  ['国の調査<br>（令和4年歯科疾患実態調査）。', (t, d) => sData(0, t, d)],
  ['15歳以上で、4mm以上の<br>歯周ポケットがある人は47.9%。', (t, d) => sData(1, t, d)],
  ['フロスや歯間ブラシで<br>歯の間をそうじしている人は、', (t, d) => sData(2, t, 2 * d)],
  ['50.9%。', (t, d) => sData(2, t + d, 2 * d)],
  ['結果：フロスを1か月続けて、<br>課長が失ったのは', (t, d) => sKekka(t, 3 * d)],
  ['痛くなってから の口ぐせで、<br>部署に増えたのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['笑われずに歯をみがける<br>給湯室だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['痛くなってから は、<br>我慢強さじゃなく、', (t, d) => sAtobarai(t, 3 * d)],
  ['見えない場所の請求を<br>先のばしにする、', (t, d) => sAtobarai(t + d, 3 * d)],
  ['後払いだったのかもしれない。', (t, d) => sAtobarai(t + 2 * d, 3 * d)],
  ['フロス、毎日してる？', sAsk],
], { shot0, endCard, start: 4.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0792',
    v2: true,
    tt: 'main',
    hookLine: '歯医者は痛くなってから と笑った課長の口元に、赤い 4mm のものさしがピタッと出る。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '体・健康',
    title: 'もしも 歯医者は痛くなってから の課長が、1か月 フロスをしたら？',
    titleHtml: 'もしも 歯医者は<br>痛くなってから の<br>課長が、1か月<br>フロスをしたら？',
    mood: 'calm', seed: 792, hits: [TP, P.at(9, 0.2), P.at(14)], risers: [P.at(7)], impacts: [P.at(11, 0.3), P.at(13, 0.1)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(0, 0.4), 'meter', 0.3], [P.at(4, 0.3), 'meter', 0.4], [P.at(5, 0.4), 'bubble'], [P.at(6, 0.6), 'bubble'], [P.at(9, 0.2), 'alarm']],
    narr: NARR,
    ask: 'フロス、毎日してる？',
    caption: 'もしも 歯医者は痛くなってから の課長が、1か月 フロスをしたら？\n\n給湯室でフロスをしていた部下が、手を止めて振り返る。課長が固まる。\n部下たちの不満から。フロスをしていると、神経質だな と笑われる。\n1日目。課長が、初めて歯の間に糸を通す。3分かかる。\n1週間後。課長の手が慣れて、1分で終わる。\n2週間後。課長が、自分から歯医者を予約する。\nでも、ものさしが出たのは、課長だけじゃなかった。\n歯みがきを1分で済ませていた若手の口元にも、4mm。\n国の調査（令和4年歯科疾患実態調査）。15歳以上で、4mm以上の歯周ポケットがある人は47.9%。フロスや歯間ブラシで歯の間をそうじしている人は、50.9%。\n\n結果：フロスを1か月続けて、課長が失ったのは 痛くなってから の口ぐせで、部署に増えたのは、笑われずに歯をみがける給湯室だった。\n痛くなってから は、我慢強さじゃなく、見えない場所の請求を先のばしにする、後払いだったのかもしれない。\n\nフロス、毎日してる？ コメントで教えて。\n\n出典：厚生労働省 令和4年歯科疾患実態調査結果の概要（歯周ポケット4mm以上のある者の割合 15歳以上 47.9%、デンタルフロスや歯間ブラシで歯間部清掃を行っている者 50.9%）\n※登場する人物・歯科医院は架空です',
    hashtags: ['もしもラボ', 'もしも', 'フロス', '歯周病', '人体の限界'],
    endStats: [['4mm以上の歯周ポケット（15歳以上）', '47.9%', '令和4年 歯科疾患実態調査'], ['フロスや歯間ブラシを使う人', '50.9%', '厚生労働省'], ['痛くなってから の正体', '後払い', 'かもしれない']],
    sources: '出典：厚生労働省 令和4年歯科疾患実態調査<br>※人物・医院は架空です',
  },
});
