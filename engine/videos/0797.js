import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, makePerson } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop, makePhone } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeCounter, makeTable, makeAlarm } from '../scenes/home.js';

// もしも スマホやめなさい と言う父の、スマホの時間がテレビに出たら？（台本 S207・図星（大人の本音））
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。ソファで スマホばっかり見るな と言った父のスマホの時間 4:12 が、リビングのテレビにドンと映る
//  → えんぴつを止めた子どもがテレビを見て、父が固まる。後半で 台所でずっと動画を見ている母 にも返す
// 数字（一次資料で確認・2026/12/09）：総務省情報通信政策研究所 令和7年度情報通信メディアの利用時間と情報行動に関する調査報告書
//  （https://www.soumu.go.jp/menu_news/s-news/01iicp01_02000130.html）全年代 平日 インターネット利用時間の平均 183.9分（13〜79歳の1,800人）。
//  ネットの時間（スマホだけでなくパソコンなども含む）なので画面も ネットを使う時間 と書く。4:12・5:03・3時間・夜9時は筋の中の数。
//  実在のアプリ・スマホのロゴなし。子どもは笑わない。父を見下さない（最後はスマホを置く側）

const GOLD = '#ffd27a', BLUE = '#7fc8ff', RED = '#ff5a4a';
const { S, flat, room, hemi } = makeSet({ bg: '#f2e8d8', ground: '#a8885e' }); hemi.intensity = 1.3;
const CHICHI = makeMan({ shirt: '#6a7a5a', pants: '#3a3f4a', hair: '#2a2220' }); S.add(CHICHI); const sweatC = makeSweat(); CHICHI.userData.head.add(sweatC);
const HAHA = makeWoman({ shirt: '#c88a6a', pants: '#3a3f4a', hair: '#3a2620' }); S.add(HAHA); const sweatH = makeSweat(); HAHA.userData.head.add(sweatH);
const KO = makePerson({ skin: '#f5d3b5', hair: '#2a1c18', shirt: '#5a9ae8', pants: '#3a4a6a', scale: 0.62 }); S.add(KO);
function handPhone(p) { const ph = makePhone({ w: 0.09, h: 0.17, cw: 200, ch: 380 }); p.userData.arms[1].add(ph.g); ph.g.position.set(0, -0.68, 0.1); ph.g.rotation.x = -1.2; ph.draw('s', (g, w, h) => { g.fillStyle = '#20242c'; g.fillRect(0, 0, w, h); g.fillStyle = '#5ac88a'; g.fillRect(20, 40, w - 40, 140); g.fillStyle = '#e8a83a'; g.fillRect(20, 200, w - 40, 140); }); return ph; }
const PH_C = handPhone(CHICHI), PH_H = handPhone(HAHA);
const PENCIL = box(0.015, 0.015, 0.16, mat('#f2c14e')); KO.userData.arms[1].add(PENCIL); PENCIL.position.set(0, -0.62, 0.06);

// ---------- A：リビング（原点） ----------
room({ x: 0, w: 9, d: 7, h: 3.0, wall: '#f2e8d8', floor: '#a8885e' });
const lL = new THREE.PointLight(0xfff0d8, 9, 12, 1.2); lL.position.set(0, 2.7, 1.5); S.add(lL);
const SOFA = new THREE.Group(); { const b = box(2.2, 0.45, 0.9, mat('#6a5a8a')); b.position.y = 0.22; SOFA.add(b); const bk = box(2.2, 0.6, 0.25, mat('#6a5a8a')); bk.position.set(0, 0.7, -0.35); SOFA.add(bk); for (const s of [-1, 1]) { const a = box(0.25, 0.4, 0.9, mat('#5a4a7a')); a.position.set(s * 1.0, 0.55, 0); SOFA.add(a); } } SOFA.position.set(0.9, 0, -0.9); SOFA.rotation.y = -Math.PI / 2; S.add(SOFA);
// テレビ（奥の壁の前。画面は canvas）
const TV = new THREE.Group(); { const fr = box(2.3, 1.35, 0.1, mat('#1a1c22')); TV.add(fr); const st = box(1.0, 0.5, 0.4, mat('#5a4030')); st.position.set(0, -0.95, 0.05); TV.add(st); } TV.position.set(-2.3, 1.45, -0.9); TV.rotation.y = Math.PI / 2; S.add(TV);
const tvC = document.createElement('canvas'); tvC.width = 768; tvC.height = 432; const tvT = new THREE.CanvasTexture(tvC); tvT.colorSpace = THREE.SRGBColorSpace;
const TVS = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.23), new THREE.MeshBasicMaterial({ map: tvT })); TVS.position.set(0, 0, 0.055); TV.add(TVS);
let tvKey = '';
function tv(who, time, col = '#ffffff', sub = '今日のスマホの時間') { const k = who + time + col + sub; if (k === tvKey) return; tvKey = k; const g = tvC.getContext('2d'); g.fillStyle = who ? '#101420' : '#2a4a6a'; g.fillRect(0, 0, 768, 432); if (!who) { g.fillStyle = '#4a7aa8'; g.fillRect(60, 80, 300, 200); g.fillStyle = '#e8c86a'; g.beginPath(); g.arc(560, 170, 90, 0, 7); g.fill(); tvT.needsUpdate = true; return; }
  g.fillStyle = '#c8ccd4'; g.font = '900 56px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(who + '　' + sub, 384, 90); g.fillStyle = col; g.font = '900 200px "Noto Sans CJK JP", sans-serif'; g.fillText(time, 384, 270); tvT.needsUpdate = true; }
const DESK = makeTable({ w: 1.0, d: 0.6, h: 0.4, color: '#c8a070' }); DESK.position.set(-0.7, 0, 0.6); S.add(DESK);
const NOTE = box(0.36, 0.01, 0.26, mat('#fbfaf6')); NOTE.position.set(-0.7, 0.44, 0.65); S.add(NOTE);
// 台所（左奥）
const KITCH = makeCounter({ w: 2.4 }); KITCH.position.set(2.4, 0, -2.9); S.add(KITCH);
const sparkA = makeSparkles(110, 0.07, 0xffffff); S.add(sparkA.points); sparkA.init([[-2.2, 1.45, -0.9]], 1.1, 0.5);
const yamenasai = label('スマホばっかり 見るな', { w: 1000, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(yamenasai);
const don = label('ドン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.3 }); S.add(don);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.28 }); S.add(katamaru);
const zutto = label('自分は ずっと見てる', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(zutto);
const fudasign = label('立入禁止', { w: 640, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.75 }); S.add(fudasign);
const hanasu = label('顔を上げて 話す', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(hanasu);

// ---------- B：トイレの前（x=60） ----------
const BX = 60;
room({ x: BX, w: 6, d: 5, h: 3.0, wall: '#e8ecf0', floor: '#b8b0a4' });
const bL = new THREE.PointLight(0xffffff, 8, 10, 1.2); bL.position.set(BX, 2.6, 1.5); S.add(bL);
const DOOR = box(0.9, 2.0, 0.06, mat('#c8a878')); DOOR.position.set(BX + 0.2, 1.0, -2.45); S.add(DOOR);
const WC = label('トイレ', { w: 384, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.38 }); WC.material.depthTest = true; WC.position.set(BX + 0.2, 2.2, -2.38); S.add(WC);
const SHELF = box(0.6, 0.05, 0.3, mat('#a8784a')); SHELF.position.set(BX - 0.9, 1.1, -2.3); S.add(SHELF);
const PH_SHELF = makePhone({ w: 0.12, h: 0.22, cw: 120, ch: 220 }); PH_SHELF.g.rotation.x = -Math.PI / 2; PH_SHELF.g.position.set(BX - 0.9, 1.14, -2.3); S.add(PH_SHELF.g); PH_SHELF.draw('b', (g, w, h) => { g.fillStyle = '#20242c'; g.fillRect(0, 0, w, h); });
const okippa = label('置いていく', { w: 640, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.55 }); S.add(okippa);

// ---------- C：寝室の充電器（x=120） ----------
const CX = 120;
room({ x: CX, w: 6, d: 5, h: 3.0, wall: '#2a3048', floor: '#4a4058' });
const cL = new THREE.PointLight(0xc8d8ff, 6, 10, 1.2); cL.position.set(CX + 1, 2.6, 1.5); S.add(cL);
const NIGHT = box(0.6, 0.55, 0.45, mat('#8a6a4a')); NIGHT.position.set(CX, 0.275, -1.6); S.add(NIGHT);
const PAD = box(0.2, 0.02, 0.2, mat('#e8e8e4')); PAD.position.set(CX - 0.1, 0.565, -1.55); S.add(PAD);
const PH_N = makePhone({ w: 0.12, h: 0.22, cw: 120, ch: 220 }); PH_N.g.rotation.x = -Math.PI / 2; PH_N.g.position.set(CX - 0.1, 0.59, -1.55); S.add(PH_N.g); PH_N.draw('n', (g, w, h) => { g.fillStyle = '#10141c'; g.fillRect(0, 0, w, h); });
const ALARM = makeAlarm(); ALARM.scale.setScalar(0.4); ALARM.position.set(CX + 0.18, 0.55, -1.6); S.add(ALARM);
const ugokanai = label('朝まで 動かない', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.65 }); S.add(ugokanai);

// ---------- D：数字（x=180） ----------
const DX = 180;
flat(30, 20, '#2c3446', DX, -2); const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const stD = new THREE.PointLight(0xffffff, 14, 14, 1.2); stD.position.set(DX, 3.5, 3); S.add(stD);
const CLOCKF = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 40), mat('#fbfaf6')); f.rotation.x = Math.PI / 2; CLOCKF.add(f); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.05, 8, 40), mat('#3a3f4a')); CLOCKF.add(rim); } CLOCKF.position.set(DX, 1.8, 0); S.add(CLOCKF);
const ARC = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.9, 40, 1, Math.PI / 2, -0.01), new THREE.MeshBasicMaterial({ color: '#5a9ae8', side: THREE.DoubleSide })); ARC.position.set(DX, 1.8, 0.06); S.add(ARC);
function arc(min) { ARC.geometry.dispose(); ARC.geometry = new THREE.RingGeometry(0.2, 0.9, 40, 1, Math.PI / 2, -Math.max(0.01, min / 720 * Math.PI * 2)); }
const mina = label('13歳〜79歳 みんな', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.95 }); S.add(mina);

// ---------- E：1か月後（原点のリビング・夜） ----------
const BASKET = new THREE.Group(); { const b = box(0.6, 0.16, 0.35, mat('#c8a060')); b.position.y = 0.08; BASKET.add(b); for (let i = 0; i < 3; i++) { const p = box(0.09, 0.17, 0.012, mat('#20242c')); p.position.set(-0.17 + i * 0.17, 0.2, 0); p.rotation.x = -0.15; BASKET.add(p); } } S.add(BASKET);
const TABLE2 = makeTable({ w: 1.4, d: 0.9, h: 0.72, color: '#c8a070' }); S.add(TABLE2);

const LABELS = [yamenasai, don, katamaru, zutto, fudasign, hanasu, okippa, ugokanai, mina];
const PEOPLE = [CHICHI, HAHA, KO];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatC.userData.set(0); sweatH.userData.set(0);
  PH_C.g.visible = true; PH_H.g.visible = true; BASKET.visible = false; TABLE2.visible = false; S.background.set('#f2e8d8'); hemi.intensity = 1.3; tv('', '');
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
const TP = 0.35;
function family(t, lookTv = 0) { stand(CHICHI, 0.85, -0.9, -Math.PI / 2 + 0.6 - lookTv * 0.6); poseSit(CHICHI); CHICHI.position.y += 0.05; CHICHI.userData.arms[1].rotation.set(-1.3, 0, 0); CHICHI.userData.head.rotation.x = 0.3 * (1 - lookTv);
  stand(KO, -0.7, 1.1, Math.PI - lookTv * 0.9); poseSit(KO); KO.position.y -= 0.05; KO.userData.arms[1].rotation.set(-1.1, 0, 0); KO.userData.head.rotation.x = 0.4 * (1 - lookTv); }
function tvCam(u = 0, ty = 1.85) { look(lerp(2.9, 2.6, u), 2.3, lerp(0.5, 0.3, u), -2.3, ty, -0.9, 50); }
function shot0(t) { // 0秒＝サムネ：ソファで スマホばっかり見るな と言った父のスマホの時間 4:12 が、リビングのテレビにドンと映る
  reset(); lift(0); family(t, 0); tv(t > TP ? '父' : '', '4:12', '#ffd27a');
  say(yamenasai, t, -1, 0.7, 1.55, -0.25, 0.7);
  if (t > TP) { say(don, t, TP + 0.1, -2.1, 2.25, -0.1, 0.3); sparkA.set(clamp((t - TP) / 0.9)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  tvCam(ease(clamp(t / 3)) * 0.4, 2.3);
  return S;
}
function sKatamaru(t, d) { // 宿題をしていた子どもが、えんぴつを止めてテレビを見る。父が固まる
  reset(); lift(120); family(t, clamp((t - 0.2) / 0.5)); tv('父', '4:12', '#ffd27a');
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, 0.85, 1.75, -0.9, 0.24); sweatC.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(1.2, 1.0, u), 1.7, lerp(3.6, 3.2, u), -0.6, 1.3, -0.3, 50);
  return S;
}
function sFuman(t, d) { // 子どもたちの不満から。自分はずっと見てるのに、スマホやめなさい
  reset(); lift(120); family(t, 0); KO.userData.head.rotation.y = 0.6; KO.userData.head.rotation.x = 0;
  if (t > d * 0.1) say(zutto, t, d * 0.1, -0.7, 1.55, 1.1, 0.7);
  if (t > d * 0.55) say(yamenasai, t, d * 0.55, 0.85, 1.75, -0.9, 0.72);
  look(-0.2, 1.6, 3.6, 0.1, 1.1, -0.1, 50);
  return S;
}
function sDay(i, t, d) { // 1日目 3時間をこえる／3日目 トイレに持っていかない／1週間後 充電器の上で朝まで
  reset(); lift(140);
  if (i === 0) { family(t, 0.3); KO.visible = false; S.background.set('#e8b880'); hemi.intensity = 1.1; const m = Math.min(185, Math.round(lerp(150, 186, clamp(t / (d * 0.8))))); tv('父', Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), m >= 180 ? RED : '#ffd27a'); look(1.0, 1.8, 2.0, -1.0, 1.4, -0.9, 50); }
  else if (i === 1) { stand(CHICHI, BX + 0.2, -1.4, Math.PI); PH_C.g.visible = false; if (t > d * 0.4) say(okippa, t, d * 0.4, BX - 0.9, 1.6, -2.2, 0.5); const k = clamp(t / d); CHICHI.position.z = lerp(-0.6, -1.9, k); CHICHI.userData.legs[0].rotation.x = Math.sin(t * 7) * 0.4; CHICHI.userData.legs[1].rotation.x = -Math.sin(t * 7) * 0.4; look(BX + 0.9, 1.8, 2.2, BX - 0.2, 1.3, -2.0, 50); }
  else { S.background.set('#2a3048'); ALARM.userData.set(t > d * 0.5 ? '6:00' : '23:00', '#7dff8a'); if (t > d * 0.45) say(ugokanai, t, d * 0.45, CX, 1.25, -1.5, 0.6); look(CX + 0.5, 1.3, 0.4, CX, 0.6, -1.6, 50); }
  setHud('時間が見えて', ['1日目', '3日目', '1週間後'][i], 1);
  return S;
}
function sDakeja(t, d) { // でも、テレビに時間が出たのは、父だけじゃなかった
  reset(); lift(120); stand(HAHA, 2.4, -2.1, 0.3); HAHA.userData.arms[1].rotation.set(-1.4, 0, 0); HAHA.userData.head.rotation.x = 0.35; tv('', '');
  const u = ease(clamp(t / d)); look(lerp(2.0, 2.2, u), 1.75, lerp(0.6, 0.0, u), 2.4, 1.4, -2.2, 50);
  return S;
}
function sHaha(t, d) { // 台所から父を注意していた母のスマホも、5:03
  reset(); lift(120); stand(HAHA, 2.4, -2.1, 0.3 - (t > d * 0.5 ? 1.2 : 0)); HAHA.userData.arms[1].rotation.set(-1.4, 0, 0); tv(t > d * 0.5 ? '母' : '', '5:03', RED);
  if (t > d * 0.5) { say(don, t, d * 0.5 + 0.1, -2.1, 2.25, -0.1, 0.3); sweatH.userData.set(1, t); tvCam(0.5, 1.3); }
  else look(1.6, 1.8, 1.4, 2.3, 1.35, -2.1, 50);
  return S;
}
function sNum(i, t, d) { // 国の調査で、ネットを使う時間は平日1日183.9分／13歳から79歳まで、みんな平均で、約3時間
  reset(); lift(150); S.background.set('#242a3a');
  const k = i === 0 ? easeOut(clamp((t - 0.2) / 1.3)) : 1; arc(183.9 * k);
  if (i === 0) setTop('ネットを使う時間（平日1日・全年代平均）', (183.9 * k).toFixed(1) + '分', fade(t, 0.3, d, 0.25), BLUE);
  else { setTop('13〜79歳の平均（2025年度）', '約3時間', fade(t, 0.3, d, 0.25), GOLD); say(mina, t, 0.3, DX, 3.0, 0.2, 0.9); }
  setHud('総務省', '情報通信メディアの調査', 1);
  look(DX, 1.8, 5.6, DX, 1.7, 0, 50);
  return S;
}
function sMonth(t, d) { // 1か月後。夜9時、家族のスマホが、テーブルのかごに並ぶ
  reset(); lift(140); S.background.set('#2a3048'); hemi.intensity = 1.0; TABLE2.visible = true; TABLE2.position.set(0.3, 0, -0.6); BASKET.visible = true; BASKET.position.set(0.3, 0.76, -0.6);
  PH_C.g.visible = false; PH_H.g.visible = false; stand(CHICHI, -0.5, -0.6, Math.PI / 2); poseSit(CHICHI); stand(HAHA, 1.1, -0.6, -Math.PI / 2); poseSit(HAHA); stand(KO, 0.3, -1.4, 0); poseSit(KO); KO.position.y += 0.25;
  tv('', ''); setHud('夜9時', '1か月後', 1);
  look(0.6, 1.9, 2.2, 0.3, 0.9, -0.8, 50);
  return S;
}
function sKekka(t, d) { // 結果：時間が見えて、家から消えたのは スマホやめなさい の一言で、増えたのは、顔を上げて話す夕ごはんだった
  reset(); lift(140); TABLE2.visible = true; TABLE2.position.set(0.3, 0, -0.6); BASKET.visible = true; BASKET.position.set(-0.9, 0.42, -0.2); PH_C.g.visible = false; PH_H.g.visible = false;
  stand(CHICHI, -0.5, -0.6, Math.PI / 2); poseSit(CHICHI); CHICHI.userData.head.rotation.y = Math.sin(t * 2) * 0.2; stand(HAHA, 1.1, -0.6, -Math.PI / 2); poseSit(HAHA); stand(KO, 0.3, -1.4, 0); poseSit(KO); KO.position.y += 0.25;
  if (t > d * 0.55) say(hanasu, t, d * 0.55, 0.3, 1.9, -0.6, 0.7);
  setTop('結果：増えたのは', '話す夕ごはん', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.6, 0.9, u), 1.9, lerp(2.2, 2.8, u), 0.3, 1.0, -0.8, 50);
  return S;
}
function sFuda(t, d) { // スマホやめなさい は、しつけじゃなく、自分の画面から子どもを遠ざけるための、立入禁止の札だったのかもしれない
  reset(); lift(0); family(t, 0); tv('父', '4:12', '#ffd27a');
  if (t < d * 0.55) say(yamenasai, t, 0.1, 0.7, 1.55, -0.25, 0.7);
  else { say(fudasign, t, d * 0.58, -1.6, 2.4, -0.9, 0.6); sweatC.userData.set(1, t); }
  tvCam(0.6, 1.3);
  return S;
}
function sAsk(t) { reset(); lift(0); family(t, 1); tv('父', '4:12', '#ffd27a'); tvCam(0.5, 1.3); return S; }

const NARR = { '宿題': 'しゅくだい', '子ども': 'こども', '止めて': 'とめて', '見る': 'みる', '父': 'ちち', '固まる': 'かたまる', '不満': 'ふまん', '自分': 'じぶん', '見てる': 'みてる', '1日目': 'いちにちめ', '時間': 'じかん', '夕ごはん': 'ゆうごはん', '前': 'まえ', '3時間': 'さんじかん', '3日目': 'みっかめ', '持っていく': 'もっていく', '1週間後': 'いっしゅうかんご', '充電器': 'じゅうでんき', '上': 'うえ', '朝': 'あさ', '動かない': 'うごかない', '出た': 'でた', '台所': 'だいどころ', '注意していた': 'ちゅういしていた', '母': 'はは', '5:03': 'ごじかんさんぷん', '国': 'くに', '調査': 'ちょうさ', '使う': 'つかう', '平日': 'へいじつ', '1日': 'いちにち', '183.9分': 'ひゃくはちじゅうさんてんきゅうふん', '13歳': 'じゅうさんさい', '79歳': 'ななじゅうきゅうさい', '平均': 'へいきん', '約3時間': 'やくさんじかん', '1か月後': 'いっかげつご', '夜9時': 'よるくじ', '家族': 'かぞく', '並ぶ': 'ならぶ', '結果：': '結果、', '見えて': 'みえて', '家': 'いえ', '消えた': 'きえた', '一言': 'ひとこと', '増えた': 'ふえた', '顔を上げて': 'かおをあげて', '話す': 'はなす', '遠ざける': 'とおざける', '立入禁止': 'たちいりきんし', '札': 'ふだ', '何時間': 'なんじかん', 'きのう': 'きのう' };
const P = planTimes([
  ['宿題をしていた子どもが、<br>えんぴつを止めて', (t, d) => sKatamaru(t, 2 * d)],
  ['テレビを見る。父が固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['子どもたちの不満から。<br>自分はずっと見てるのに、', (t, d) => sFuman(t, 2 * d)],
  ['スマホやめなさい。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。父の時間が、<br>夕ごはんの前に3時間をこえる。', (t, d) => sDay(0, t, d)],
  ['3日目。父が、トイレに<br>スマホを持っていくのをやめる。', (t, d) => sDay(1, t, d)],
  ['1週間後。父のスマホが、<br>充電器の上で朝まで動かない。', (t, d) => sDay(2, t, d)],
  ['でも、テレビに時間が出たのは、<br>父だけじゃなかった。', sDakeja],
  ['台所から父を<br>注意していた母のスマホも、', (t, d) => sHaha(t, 2 * d)],
  ['5:03。', (t, d) => sHaha(t + d, 2 * d)],
  ['国の調査で、<br>ネットを使う時間は', (t, d) => sNum(0, t, 2 * d)],
  ['平日1日183.9分。', (t, d) => sNum(0, t + d, 2 * d)],
  ['13歳から79歳まで、<br>みんな平均で、約3時間。', (t, d) => sNum(1, t, d)],
  ['1か月後。夜9時、家族のスマホが、<br>テーブルのかごに並ぶ。', sMonth],
  ['結果：時間が見えて、<br>家から消えたのは', (t, d) => sKekka(t, 3 * d)],
  ['スマホやめなさい の一言で、<br>増えたのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['顔を上げて話す<br>夕ごはんだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['スマホやめなさい は、<br>しつけじゃなく、', (t, d) => sFuda(t, 3 * d)],
  ['自分の画面から<br>子どもを遠ざけるための、', (t, d) => sFuda(t + d, 3 * d)],
  ['立入禁止の札<br>だったのかもしれない。', (t, d) => sFuda(t + 2 * d, 3 * d)],
  ['きのうのスマホの時間、<br>何時間だった？', sAsk],
], { shot0, endCard, start: 4.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0797',
    v2: true,
    tt: 'main',
    hookLine: 'ソファで スマホばっかり見るな と言った父のスマホの時間 4:12 が、リビングのテレビにドンと映る。',
    series: '大人の本音',
    hookType: 'H3',
    cat: '家族・子育て',
    title: 'もしも スマホやめなさい と言う父の、スマホの時間がテレビに出たら？',
    titleHtml: 'もしも スマホ<br>やめなさい と言う<br>父の、スマホの<br>時間がテレビに<br>出たら？',
    mood: 'tension', seed: 797, hits: [TP, P.at(9, 0.1), P.at(14)], risers: [P.at(7)], impacts: [P.at(11, 0.6), P.at(12, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(0, 0.4), 'meter', 0.3], [P.at(4, 0.5), 'meter', 0.4], [P.at(5, 0.3), 'whoosh'], [P.at(6, 0.6), 'bubble'], [P.at(9, 0.1), 'alarm']],
    narr: NARR,
    ask: 'きのうのスマホの時間、何時間だった？',
    caption: 'もしも スマホやめなさい と言う父の、スマホの時間がテレビに出たら？\n\n宿題をしていた子どもが、えんぴつを止めてテレビを見る。父が固まる。\n子どもたちの不満から。自分はずっと見てるのに、スマホやめなさい。\n1日目。父の時間が、夕ごはんの前に3時間をこえる。\n3日目。父が、トイレにスマホを持っていくのをやめる。\n1週間後。父のスマホが、充電器の上で朝まで動かない。\nでも、テレビに時間が出たのは、父だけじゃなかった。\n台所から父を注意していた母のスマホも、5:03。\n国の調査で、ネットを使う時間は平日1日183.9分。13歳から79歳まで、みんな平均で、約3時間。\n1か月後。夜9時、家族のスマホが、テーブルのかごに並ぶ。\n\n結果：時間が見えて、家から消えたのは スマホやめなさい の一言で、増えたのは、顔を上げて話す夕ごはんだった。\nスマホやめなさい は、しつけじゃなく、自分の画面から子どもを遠ざけるための、立入禁止の札だったのかもしれない。\n\nきのうのスマホの時間、何時間だった？ コメントで教えて。\n家族のスマホの時間が気になってる人に送って。\n\n出典：総務省情報通信政策研究所 令和7年度 情報通信メディアの利用時間と情報行動に関する調査（全年代・平日のインターネット利用時間の平均 183.9分。13〜79歳の1,800人。スマホ以外のネット利用も含む）\n※4:12・5:03はお話の中の数です。登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', 'スマホ依存', 'スクリーンタイム', '大人の本音'],
    endStats: [['ネットを使う時間（平日1日）', '183.9分', '13〜79歳の平均・総務省'], ['ざっくり', '約3時間', '2025年度の調査'], ['スマホやめなさい の正体', '立入禁止の札', 'かもしれない']],
    sources: '出典：総務省情報通信政策研究所 令和7年度調査<br>※人物は架空です',
  },
});
