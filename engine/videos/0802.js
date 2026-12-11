import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, poseWalk, comma } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit, poseCheer, makeSweat } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeKotatsu, makePot, makeSteam, makeGlass, makeTable } from '../scenes/home.js';
import { makeNomiya, setYokochoEnv } from '../scenes/yokocho.js';

// もしも日本中の忘年会が、一斉に消えたら？（台本 S214・B 日本中の大きなもしも（12月の季節）・STRATEGY.md 00000）
// 2026/12/11 ゆうと承認（投稿サーバーで ok）。12月のカレンダーの 忘年会 の文字が、全部ペリッとはがれ落ちる
//  → 幹事の若手がガッツポーズ。乾杯のグラスを持った部長が固まる。
// 数字（一次資料で確認・2026/12/11）：東京商工リサーチ 2026年 忘・新年会に関するアンケート（tsr-net.co.jp/data/detail/1203400_1527.html）
//  実施する 56.5%・実施しない 43.4%・コロナ禍前は約8割が実施、実施しない理由 開催ニーズが高くない 63.7%・
//  参加に抵抗感を示す従業員が増えた 39.6%・労働時間としてカウントされる恐れ 15.0%。居酒屋の売上の数字は出さない

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#c8dcec', ground: '#8a8f98' }); hemi.intensity = 1.3;
const KANJI = makeSuit({ jacket: '#3a4a66', tie: '#3a8ac8' }); S.add(KANJI);
const BUCHO = makeSuit({ old: true, bald: true, jacket: '#3a3f4e', tie: '#8a3a3a' }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const BGLASS = makeGlass({ beer: true }); BUCHO.userData.arms[1].add(BGLASS); BGLASS.position.set(0, -0.72, 0.08);
const TENCHO = makeMan({ shirt: '#3a3a3a', pants: '#2b2b2b', hair: '#1d1a19' }); S.add(TENCHO); const sweatT = makeSweat(); TENCHO.userData.head.add(sweatT);
{ const hachi = box(0.44, 0.08, 0.42, mat('#e8e8e8')); hachi.position.y = 1.97; TENCHO.userData.head.add(hachi); hachi.position.y = 0.42; }
const FAM = [makeWoman({ shirt: '#e8a070', hair: '#3a2620' }), makeMan({ shirt: '#7a9a6a', hair: '#1d1a19', scale: 0.7 })]; FAM.forEach(p => S.add(p));

// ---------- A：オフィスの壁のカレンダー（原点） ----------
room({ x: 0, w: 9, d: 7, h: 3.2, wall: '#e6e9ee', floor: '#7d8798' });
const cc = document.createElement('canvas'); cc.width = 1024; cc.height = 900; const ctex = new THREE.CanvasTexture(cc); ctex.colorSpace = THREE.SRGBColorSpace;
const CW = 3.0, CH = 2.64, CY = 1.72;
const CAL = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshBasicMaterial({ map: ctex })); CAL.position.set(0, CY, -3.42); S.add(CAL);
const PARTY_DAYS = [3, 9, 11, 15, 18, 22];
const cell = (d) => { const first = 2; const i = d - 1 + first; return [ (i % 7) * 140 + 22, Math.floor(i / 7) * 128 + 200 ]; };
let calKey = ''; function drawCal(left) { const k = String(left); if (k === calKey) return; calKey = k; const g = cc.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 900); g.fillStyle = '#c8242c'; g.fillRect(0, 0, 1024, 120); g.fillStyle = '#fff'; g.font = '900 84px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('12月', 512, 64);
  g.font = '700 40px "Noto Sans CJK JP", sans-serif'; ['日', '月', '火', '水', '木', '金', '土'].forEach((w, i) => { g.fillStyle = i === 0 ? '#c8242c' : i === 6 ? '#3a6ab2' : '#333'; g.fillText(w, i * 140 + 92, 160); });
  for (let d = 1; d <= 31; d++) { const [x, y] = cell(d); g.strokeStyle = '#d8d8d8'; g.lineWidth = 2; g.strokeRect(x, y - 10, 140, 128); g.fillStyle = '#444'; g.font = '700 36px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'left'; g.fillText(String(d), x + 10, y + 18); }
  g.textAlign = 'center'; PARTY_DAYS.forEach((d, i) => { if (i >= left) return; const [x, y] = cell(d); g.fillStyle = '#f2c14e'; g.fillRect(x + 8, y + 44, 124, 64); g.fillStyle = '#2a1a00'; g.font = '900 34px "Noto Sans CJK JP", sans-serif'; g.fillText('忘年会', x + 70, y + 77); });
  ctex.needsUpdate = true; }
// はがれ落ちる 忘年会 の札（3D）
const STICKERS = PARTY_DAYS.map((d) => { const l = label('忘年会', { w: 384, size: 100, color: '#2a1a00', bg: 'rgba(242,193,78,1)', sx: 0.38 }); S.add(l); const [x, y] = cell(d); l.userData.home = [ (x + 70) / 1024 * CW - CW / 2, CY + CH / 2 - (y + 77) / 900 * CH ]; return l; });
const sparkA = makeSparkles(140, 0.07, 0xffffff); S.add(sparkA.points); sparkA.init([[0, 1.6, -3.2]], 1.4, 0.4);
const peri = label('ペリッ', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.45 }); S.add(peri);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.3 }); S.add(katamaru);
const yatta = label('よっしゃ', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.5 }); S.add(yatta);

// ---------- B：夜の帰り道と家（x=120） ----------
const CX = 120;
flat(40, 6, '#6a6e78', CX, 0.2);
const HOUSE = new THREE.Group(); { const b = box(3.0, 2.6, 2.4, mat('#e8d8c0')); b.position.y = 1.3; HOUSE.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.2, 4), mat('#6a4a3a')); r.rotation.y = Math.PI / 4; r.position.y = 3.2; HOUSE.add(r); const d = box(0.7, 1.4, 0.05, mat('#6a4a30')); d.position.set(-0.6, 0.7, 1.22); HOUSE.add(d); const w = box(0.9, 0.7, 0.05, new THREE.MeshBasicMaterial({ color: '#ffe0a0' })); w.position.set(0.7, 1.5, 1.22); HOUSE.add(w); } HOUSE.position.set(CX + 4, 0, -2.6); S.add(HOUSE);
const LAMPS = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const p = box(0.1, 3.4, 0.1, mat('#5a5e66')); p.position.y = 1.7; g.add(p); const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2c0' })); l.position.y = 3.45; g.add(l); g.position.set(CX - 6 + i * 4, 0, -1.4); S.add(g); }
const kinyo = label('金曜 19時', { w: 640, size: 110, color: '#fff', bg: 'rgba(40,60,110,.96)', sx: 0.75 }); S.add(kinyo);
const massugu = label('まっすぐ 家へ', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.9 }); S.add(massugu);

// ---------- C：家のこたつと鍋（x=240） ----------
const DX = 240;
room({ x: DX, w: 8, d: 6, h: 2.8, wall: '#efe6d6', floor: '#b48a5e' });
const KOTA = makeKotatsu(); KOTA.position.set(DX, 0, -1.2); S.add(KOTA);
const POT = makePot('#3b3f47'); POT.position.set(DX, 0.5, -1.2); S.add(POT); const STEAM = makeSteam(16, { w: 0.5, d: 0.5, h: 1.0 }); STEAM.position.set(DX, 0.7, -1.2); S.add(STEAM);
const kaihi = label('浮いた会費で 鍋', { w: 900, size: 100, color: '#fff', bg: 'rgba(200,80,58,.97)', sx: 1.0 }); S.add(kaihi);

// ---------- D：駅前の居酒屋（x=360） ----------
const EX = 360;
flat(30, 8, '#5a5e66', EX, 0.5);
const NOMIYA = makeNomiya({ word: '酒' }); NOMIYA.position.set(EX - 1.4, 0, -2.4); S.add(NOMIYA);
const yc = document.createElement('canvas'); yc.width = 512; yc.height = 720; const ytex = new THREE.CanvasTexture(yc); ytex.colorSpace = THREE.SRGBColorSpace;
{ const g = yc.getContext('2d'); g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, 512, 720); g.fillStyle = '#fbfaf6'; g.fillRect(16, 16, 480, 688); g.fillStyle = '#c8242c'; g.font = '900 56px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('ご予約', 256, 84); g.strokeStyle = '#cccccc'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(40, 140 + i * 70); g.lineTo(472, 140 + i * 70); g.stroke(); } g.fillStyle = '#999'; g.font = '700 30px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'left'; for (let i = 0; i < 8; i++) g.fillText('12/' + (4 + i * 3), 44, 130 + i * 70); ytex.needsUpdate = true; }
const YOYAKU = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.12), new THREE.MeshBasicMaterial({ map: ytex })); YOYAKU.position.set(EX + 0.6, 1.45, -1.0); S.add(YOYAKU);
const YSTAND = box(0.06, 0.9, 0.06, mat('#3a3a3a')); YSTAND.position.set(EX + 0.6, 0.45, -1.02); S.add(YSTAND);
const masshiro = label('予約表 まっ白', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(masshiro);

// ---------- E：数字（x=480） ----------
const FX = 480;
flat(30, 20, '#2c3446', FX, -2); const BACKF = box(18, 10, 0.2, mat('#242a3a')); BACKF.position.set(FX, 5, -6); S.add(BACKF);
const stF = new THREE.PointLight(0xffffff, 14, 16, 1.2); stF.position.set(FX, 3.5, 3); S.add(stF);
const BARS = ['コロナ前', '2026年'].map((n, i) => { const b = box(1.0, 1, 0.5, mat(i ? '#c8242c' : '#8a92a2')); S.add(b); const l = label(n, { w: 512, size: 100, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.62 }); S.add(l); const v = label('', { w: 512, size: 110, color: '#fff', bg: i ? 'rgba(214,30,40,.97)' : 'rgba(110,116,128,.96)', sx: 0.62 }); S.add(v); return { b, l, v }; });
const RB = [['開きたい人が少ない', 63.7], ['参加をいやがる社員', 39.6], ['労働時間に数えられる', 15.0]].map(([n, p]) => { const b = box(1, 0.42, 0.3, mat('#d07a3a')); S.add(b); const l = label(n, { w: 900, size: 84, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 1.3 }); S.add(l); const v = label(p.toFixed(1) + '%', { w: 512, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(v); return { b, l, v, p }; });

// ---------- F：昼の会社のケーキ（原点の部屋を使う） ----------
const TABLE = makeTable({ w: 2.2, d: 1.0, color: '#d8d0c0' }); TABLE.position.set(0, 0, -1.2); S.add(TABLE);
const CAKES = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.09, 12, 1, false, 0, Math.PI * 1.6), mat('#fbf4e8')); c.position.y = 0.05; g.add(c); const st = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat('#e8303a')); st.position.y = 0.11; g.add(st); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 10), mat('#ffffff')); cup.position.set(0.17, 0.045, 0); g.add(cup); g.position.set(-0.75 + i * 0.5, 0.74, -1.2 + (i % 2) * 0.2); S.add(g); CAKES.push(g); }
const MATES = [makeSuit({ woman: true, jacket: '#4a5a6a', hair: '#3a2620' }), makeSuit({ jacket: '#5a5a6a', tie: '#3a8a5a', hair: '#4a3020' })]; MATES.forEach(p => S.add(p));
const cake = label('ケーキとコーヒー 30分', { w: 1000, size: 96, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.25 }); S.add(cake);
const kuuki = label('断れない空気', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.9 }); S.add(kuuki);

const PEOPLE = [KANJI, BUCHO, TENCHO, ...FAM, ...MATES];
const LABELS = [...STICKERS, peri, katamaru, yatta, kinyo, massugu, kaihi, masshiro, ...BARS.flatMap(x => [x.l, x.v]), ...RB.flatMap(x => [x.l, x.v]), cake, kuuki];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatB.userData.set(0); sweatT.userData.set(0); BGLASS.visible = true;
  BARS.forEach(x => x.b.visible = false); RB.forEach(x => x.b.visible = false); TABLE.visible = false; CAKES.forEach(c => c.visible = false); STEAM.userData.set && STEAM.userData.set(0, 0); drawCal(0);
  S.background.set('#c8dcec'); S.fog.color.set('#c8dcec'); hemi.intensity = 1.3; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
const TP = 0.35;
// 札がはがれて落ちる（k 0..1。i ごとに少しずらす）
function peel(t, t0) { drawCal(0); STICKERS.forEach((l, i) => { const u = clamp((t - t0 - i * 0.05) / 0.9); const [hx, hy] = l.userData.home; l.visible = true; l.position.set(hx + Math.sin(i * 2.3) * 0.3 * u, hy - 3.2 * u * u, -3.3 + u * 0.8); l.material.rotation = (i % 2 ? 1 : -1) * 1.2 * u; l.userData.size(0.38); if (u >= 1) l.visible = false; }); }
function people(cheer, t) { stand(KANJI, -1.45, -1.0, 0.35); stand(BUCHO, 1.45, -1.0, -0.35); BUCHO.userData.arms[1].rotation.set(-1.7, 0, 0); if (cheer) { poseCheer(KANJI, t); } }
function calCam(u = 0) { look(0.0, 1.5, lerp(5.0, 4.7, u), 0.0, 2.3, -3.4, 50); }
function shot0(t) { // 0秒＝サムネ：12月のカレンダーの 忘年会 の文字が、全部ペリッとはがれ落ちる
  reset(); lift(0); people(false, t);
  if (t < TP) drawCal(6); else { peel(t, TP); sparkA.set(clamp((t - TP) / 0.9)); say(peri, t, TP + 0.05, 1.2, 1.0, -3.0, 0.55); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  calCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sGuts(t, d) { // 幹事の若手がガッツポーズ。乾杯のグラスを持った部長が固まる
  reset(); lift(120); drawCal(0); people(true, t);
  say(yatta, t, 0.2, -1.1, 2.45, -1.4, 0.5); if (t > d * 0.5) { say(katamaru, t, d * 0.5, 1.1, 2.4, -1.5, 0.3); sweatB.userData.set(1, t); }
  look(0.0, 1.8, 4.6, 0.0, 1.6, -1.6, 50);
  return S;
}
function sHome(t, d) { // 1週間後。金曜の夜、まっすぐ家に帰れる
  reset(); lift(140); S.background.set('#1c2440'); S.fog.color.set('#1c2440'); hemi.intensity = 0.8; sun.intensity = 0.3;
  const x = CX - 4 + 2.4 * t; stand(KANJI, x, 0.4, Math.PI / 2); poseWalk(KANJI, t * 8, 1.0);
  say(kinyo, t, 0.1, CX - 1.6, 2.9, -1.2, 0.7); if (t > d * 0.5) say(massugu, t, d * 0.5, x, 2.35, 0.4, 0.85);
  setHud('忘年会が消えて', '1週間後', 1);
  look(x + 0.6, 1.9, 6.0, x + 0.8, 1.4, -0.8, 50);
  return S;
}
function sNabe(t, d) { // 2週間後。浮いた会費で、家族と鍋
  reset(); lift(140); S.background.set('#e8dcc8');
  stand(KANJI, DX - 0.95, -1.2, Math.PI / 2); poseSit(KANJI); KANJI.position.y = -0.55; stand(FAM[0], DX + 0.95, -1.2, -Math.PI / 2); poseSit(FAM[0]); FAM[0].position.y = -0.55; stand(FAM[1], DX, -2.1, 0); poseSit(FAM[1]); FAM[1].position.y = -0.38;
  STEAM.userData.set(0.45, t); if (t > d * 0.35) say(kaihi, t, d * 0.35, DX, 2.1, -1.2, 1.0);
  setHud('忘年会が消えて', '2週間後', 1);
  look(DX + 0.3, 2.5, 3.6, DX, 0.7, -1.3, 52);
  return S;
}
function sTencho(t, d) { // でも、駅前の居酒屋の店長は、真っ白な予約表の前で立ち尽くす
  reset(); lift(140); S.background.set('#1c2440'); S.fog.color.set('#1c2440'); setYokochoEnv(S, hemi, 'night'); NOMIYA.userData.light && NOMIYA.userData.light(1);
  stand(TENCHO, EX + 0.1, -0.6, -0.4); TENCHO.userData.head.rotation.x = 0.25; sweatT.userData.set(t > d * 0.5 ? 1 : 0, t);
  if (t > d * 0.45) say(masshiro, t, d * 0.45, EX + 0.6, 2.35, -1.0, 0.85);
  const u = ease(clamp(t / d)); look(EX + lerp(1.4, 1.0, u), 1.8, lerp(3.8, 3.3, u), EX + 0.2, 1.4, -1.0, 50);
  return S;
}
function barCam() { look(FX, 1.7, 7.0, FX, 1.2, 0, 50); }
function sJisshi(i, t, d) { // 0：今年、忘年会や新年会をやる会社は56.5% ／ 1：コロナの前は、約8割の会社がやっていた
  reset(); lift(300); S.background.set('#242a3a');
  const H = [0.8 * 3.2, 0.565 * 3.2]; BARS.forEach((x, j) => { if (i === 0 && j === 0) return; x.b.visible = true; const k = (i === 1 && j === 1) ? 1 : easeOut(clamp((t - 0.2) / 1.0)); const h = Math.max(0.001, H[j] * k); x.b.scale.y = h; x.b.position.set(FX + (j ? 0.75 : -0.75), h / 2, 0); x.l.visible = true; x.l.position.set(FX + (j ? 0.75 : -0.75), 0.25, 0.4); x.l.userData.size(0.6); if (k > 0.95) { x.v.visible = true; x.v.userData.set(j ? '56.5%' : '約8割'); x.v.position.set(FX + (j ? 0.75 : -0.75), h + 0.35, 0.2); x.v.userData.size(0.6); } });
  if (i === 0) setTop('忘・新年会をやる会社（2026年）', '56.5%', fade(t, 0.3, d, 0.25), RED); else setTop('コロナの前は', '約8割', fade(t, 0.3, d, 0.25), BLUE);
  setHud('東京商工リサーチ', '忘・新年会の調査', 1);
  barCam();
  return S;
}
function sRiyu(n, t, d) { // やめた理由（n 本目まで）
  reset(); lift(300); S.background.set('#242a3a');
  RB.forEach((x, j) => { if (j > n) return; const k = j < n ? 1 : easeOut(clamp((t - 0.2) / 0.9)); const w = Math.max(0.001, x.p / 100 * 3.6 * k); x.b.visible = true; x.b.scale.x = w; x.b.position.set(FX - 1.6 + w / 2, 2.4 - j * 0.95, 0); x.l.visible = true; x.l.position.set(FX - 0.05, 2.85 - j * 0.95, 0.1); x.l.userData.size(1.25); if (k > 0.95) { x.v.visible = true; x.v.position.set(FX - 1.6 + w + 0.45, 2.4 - j * 0.95, 0.2); x.v.userData.size(0.55); } });
  const lab = ['やめた理由 1位', 'やめた理由 2位', '心配していること'][n]; const val = ['63.7%', '39.6%', '15.0%'][n];
  setTop(lab, val, fade(t, 0.3, d, 0.25), GOLD); setHud('東京商工リサーチ', '実施しない会社の理由', 1);
  look(FX, 1.7, 7.0, FX, 1.6, 0, 50);
  return S;
}
function sCake(t, d) { // 年末。忘年会の代わりに、昼の会社で ケーキとコーヒー の30分ができる
  reset(); lift(140); TABLE.visible = true; CAKES.forEach(c => c.visible = true); BGLASS.visible = false;
  stand(KANJI, -0.6, -0.4, Math.PI); stand(MATES[0], 0.6, -0.4, Math.PI); stand(BUCHO, 0, -2.0, 0); stand(MATES[1], -0.9, -2.0, 0.2);
  [KANJI, MATES[0], BUCHO, MATES[1]].forEach((p, i) => p.userData.arms[1].rotation.set(-0.9 + Math.sin(t * 2 + i) * 0.1, 0, 0));
  if (t > d * 0.35) say(cake, t, d * 0.35, 0, 2.45, -1.0, 1.2);
  setHud('忘年会の代わり', '年末の昼', 1);
  look(0.3, 2.5, 4.4, 0, 1.15, -1.3, 52);
  return S;
}
function sKekka(t, d) { // 結果：今年、忘年会をやらない会社は4割を超えていた
  reset(); lift(300); S.background.set('#242a3a'); BARS.forEach((x, j) => { x.b.visible = true; const h = (j ? 0.434 : 0.2) * 3.2; x.b.scale.y = h; x.b.position.set(FX + (j ? 0.75 : -0.75), h / 2, 0); });
  BARS[0].b.visible = false; BARS[1].l.visible = true; BARS[1].l.userData.set('やらない'); BARS[1].l.position.set(FX + 0.75, 0.25, 0.4); BARS[1].l.userData.size(0.6);
  BARS[1].v.visible = true; BARS[1].v.userData.set('43.4%'); BARS[1].v.position.set(FX + 0.75, 0.434 * 3.2 + 0.35, 0.2); BARS[1].v.userData.size(0.6);
  setTop('結果：忘年会をやらない会社', '4割超え（43.4%）', fade(t, 0.3, d, 0.25), GOLD); setHud('東京商工リサーチ', '2026年', 1);
  barCam();
  return S;
}
function sKuuki(t, d) { // 忘年会は、1年を忘れる会じゃなく、断れない空気を忘れる日になった
  reset(); lift(120); drawCal(0); people(false, t); BUCHO.userData.arms[1].rotation.set(-0.3, 0, 0);
  if (t > d * 0.5) say(kuuki, t, d * 0.5, 0, 2.35, -1.4, 1.1);
  calCam(0.6);
  return S;
}
function sAsk(t) { reset(); lift(0); drawCal(0); people(true, t); calCam(0.3); return S; }

const NARR = { '幹事': 'かんじ', '若手': 'わかて', '乾杯': 'かんぱい', '持った': 'もった', '部長': 'ぶちょう', '固まる': 'かたまる', '1週間後': 'いっしゅうかんご', '金曜': 'きんよう', '夜': 'よる', '家': 'いえ', '帰れる': 'かえれる', '2週間後': 'にしゅうかんご', '浮いた': 'ういた', '会費': 'かいひ', '家族': 'かぞく', '鍋': 'なべ', '駅前': 'えきまえ', '居酒屋': 'いざかや', '店長': 'てんちょう', '真っ白': 'まっしろ', '予約表': 'よやくひょう', '前': 'まえ', '立ち尽くす': 'たちつくす', '今年': 'ことし', '年末': 'ねんまつ', '忘年会': 'ぼうねんかい', '新年会': 'しんねんかい', '会社': 'かいしゃ', '56.5%': 'ごじゅうろくてんごパーセント', '東京商工リサーチ': 'とうきょうしょうこうリサーチ', '約8割': 'やくはちわり', 'やめた': 'やめた', '理由1位': 'りゆういちい', '開きたい': 'ひらきたい', '人': 'ひと', '少ない': 'すくない', '63.7%': 'ろくじゅうさんてんななパーセント', '2位': 'にい', '参加': 'さんか', '社員': 'しゃいん', '増えた': 'ふえた', '39.6%': 'さんじゅうきゅうてんろくパーセント', '15%': 'じゅうごパーセント', '労働時間': 'ろうどうじかん', '数えられる': 'かぞえられる', '心配': 'しんぱい', '代わり': 'かわり', '昼': 'ひる', '30分': 'さんじゅっぷん', '結果：': '結果、', '4割': 'よんわり', '超えて': 'こえて', '1年': 'いちねん', '忘れる': 'わすれる', '会': 'かい', '断れない': 'ことわれない', '空気': 'くうき', '日': 'ひ' };
const P = planTimes([
  ['幹事の若手がガッツポーズ。', (t, d) => sGuts(t, 2 * d)],
  ['乾杯のグラスを持った部長が<br>固まる。', (t, d) => sGuts(t + d, 2 * d)],
  ['1週間後。金曜の夜、<br>まっすぐ家に帰れる。', sHome],
  ['2週間後。浮いた会費で、<br>家族と鍋。', sNabe],
  ['でも、駅前の居酒屋の店長は、', (t, d) => sTencho(t, 2 * d)],
  ['真っ白な予約表の前で<br>立ち尽くす。', (t, d) => sTencho(t + d, 2 * d)],
  ['今年の年末、忘年会や新年会を<br>やる会社は56.5%。', (t, d) => sJisshi(0, t, d)],
  ['（東京商工リサーチ）', (t, d) => sJisshi(0, t + 3, d + 3)],
  ['コロナの前は、<br>約8割の会社がやっていた。', (t, d) => sJisshi(1, t, d)],
  ['やめた会社の理由1位は、', (t, d) => sRiyu(0, t, 2 * d)],
  ['そもそも開きたい人が<br>少ない（63.7%）', (t, d) => sRiyu(0, t + d, 2 * d)],
  ['2位は、参加をいやがる社員が<br>増えた（39.6%）', (t, d) => sRiyu(1, t, d)],
  ['15%の会社は、労働時間に<br>数えられるのを心配している。', (t, d) => sRiyu(2, t, d)],
  ['年末。忘年会の代わりに、<br>昼の会社で', (t, d) => sCake(t, 2 * d)],
  ['ケーキとコーヒー の<br>30分ができる。', (t, d) => sCake(t + d, 2 * d)],
  ['結果：今年、忘年会をやらない<br>会社は4割を超えていた。', sKekka],
  ['忘年会は、<br>1年を忘れる会じゃなく、', (t, d) => sKuuki(t, 2 * d)],
  ['断れない空気を忘れる日に<br>なった。', (t, d) => sKuuki(t + d, 2 * d)],
  ['今年、忘年会ある？ ない？', sAsk],
], { shot0, endCard, start: 3.3, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0802',
    v2: true,
    tt: 'main',
    hookLine: '12月のカレンダーの 忘年会 の文字が、全部ペリッとはがれ落ちる。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '日本の社会・人口・仕事',
    title: 'もしも日本中の忘年会が、一斉に消えたら？',
    titleHtml: 'もしも日本中の<br>忘年会が、<br>一斉に消えたら？',
    mood: 'mystery', seed: 802, hits: [TP, P.at(6, 0.4), P.at(14)], risers: [P.at(5)], impacts: [P.at(6, 1.2), P.at(9, 1.0)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.2), 'bubble'], [P.at(2, 0.2), 'whoosh'], [P.at(4, 0.5), 'meter', 0.3], [P.at(12, 0.5), 'bubble']],
    narr: NARR,
    ask: '今年、忘年会ある？ ない？',
    caption: 'もしも日本中の忘年会が、一斉に消えたら？\n\n幹事の若手がガッツポーズ。乾杯のグラスを持った部長が固まる。\n1週間後。金曜の夜、まっすぐ家に帰れる。\n2週間後。浮いた会費で、家族と鍋。\nでも、駅前の居酒屋の店長は、真っ白な予約表の前で立ち尽くす。\n今年の年末、忘年会や新年会をやる会社は56.5%（東京商工リサーチ）。\nコロナの前は、約8割の会社がやっていた。\nやめた会社の理由1位は、そもそも開きたい人が少ない（63.7%）。\n2位は、参加をいやがる社員が増えた（39.6%）。\n15%の会社は、労働時間に数えられるのを心配している。\n年末。忘年会の代わりに、昼の会社で ケーキとコーヒー の30分ができる。\n\n結果：今年、忘年会をやらない会社は4割を超えていた。\n忘年会は、1年を忘れる会じゃなく、断れない空気を忘れる日になった。\n\n今年、忘年会ある？ ない？ コメントで教えて。\n\n出典：東京商工リサーチ 2026年 忘・新年会に関するアンケート調査（実施する 56.5%・実施しない 43.4%・コロナ禍前は約8割が実施。実施しない理由 開催ニーズが高くない 63.7%・参加に抵抗感を示す従業員が増えた 39.6%・労働時間としてカウントされる恐れ 15.0%）\n※登場する人物・会社・お店は架空です\n\n忘年会に行きたくない同僚・友だちに、そっと送って',
    hashtags: ['もしもラボ', 'もしも', '忘年会', '年末', '社会の消えたら'],
    endStats: [['忘・新年会をやる会社（2026年）', '56.5%', '東京商工リサーチ'], ['やめた理由1位 開きたい人が少ない', '63.7%', '実施しない会社'], ['忘年会 の正体', '断れない空気', 'を忘れる日に']],
    sources: '出典：東京商工リサーチ 2026年 忘・新年会に関するアンケート<br>※人物・会社・お店は架空です',
  },
});
