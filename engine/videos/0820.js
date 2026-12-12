import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit, makeChair } from '../scenes/office.js';
import { planTimes, makeSink, makeToothbrush } from '../scenes/fitness.js';
import { makeSet, makeShelf } from '../scenes/home.js';

// もしも日本中の女に、ヒゲが生えたら？（台本 S227・B 日本中の大きなもしも（男に生理の逆）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。朝の洗面所、鏡を見た女性のあごに、ヒゲがモサッと生える。
// 数字は使わない（ムダ毛処理の時間・脱毛の市場の数字は一次資料で確かめていないので出さない）。
// 女性の見た目を笑わない（笑う相手は ムダ毛ゼロが当たり前 の空気と、男の上司の言いかけ）。実在のカミソリ・脱毛サロンのロゴは出さない

const GOLD = '#ffd27a', GREEN = '#9be86a', PINK = '#ff9ac0', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#d8e4f0', ground: '#8a8a90' });
const BEARDM = mat('#3a2a22');
function addBeard(p, dark = '#3a2a22') { const b = box(0.3, 0.14, 0.06, mat(dark)); b.position.set(0, 0.06, 0.2); p.userData.head.add(b); const m = box(0.16, 0.035, 0.03, mat(dark)); m.position.set(0, 0.155, 0.205); p.userData.head.add(m); p.userData.beard = [b, m]; p.userData.setBeard = (k) => { const v = k > 0.01; b.visible = v; m.visible = v; b.scale.set(1, Math.max(0.01, k), 1); m.scale.set(Math.max(0.01, k), 1, 1); }; p.userData.setBeard(0); return p; }
function addStubble(p) { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const d = box(0.018, 0.018, 0.01, mat('#4a3a32')); d.position.set(-0.1 + (i % 5) * 0.05, 0.04 + Math.floor(i / 5) * 0.04, 0.198); g.add(d); } p.userData.head.add(g); p.userData.stubble = g; g.visible = false; return p; }
function makeRazor(color = '#e88aa8') { const g = new THREE.Group(); const h = box(0.025, 0.16, 0.025, mat(color)); h.position.y = 0.08; g.add(h); const hd = box(0.07, 0.025, 0.03, mat('#c8ccd4')); hd.position.y = 0.17; g.add(hd); return g; }
// ---------- A：朝の洗面所（原点） ----------
room({ x: 0, w: 5, d: 4, h: 2.7, wall: '#eef2f4', floor: '#c8ccd2' });
const SINK = makeSink(); SINK.position.set(-1.75, 0, 0.0); SINK.rotation.y = Math.PI / 2; S.add(SINK);
const SINK2 = makeSink(); SINK2.position.set(-1.75, 0, -1.3); SINK2.rotation.y = Math.PI / 2; S.add(SINK2);
const HER = addBeard(makeWoman({ shirt: '#f2c8d8', hair: '#3a2620' })); S.add(HER);
const HUS = addStubble(makeMan({ shirt: '#a8c0e0', hair: '#1d1a19' })); S.add(HUS);
const TB = makeToothbrush(); S.add(TB);
const RZ = [makeRazor('#e88aa8'), makeRazor('#5a8ad8')]; RZ.forEach(r => S.add(r));
const mosa = label('モサッ', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.5 }); S.add(mosa);
const spark = makeSparkles(70, 0.03, 0xffffff); S.add(spark.points); spark.init([[-1.1, 1.56, -0.4]], 0.15, 0.3);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.32 }); S.add(katamaru);
const iibun = label('男は剃るだけ。女は ムダ毛ゼロが当たり前', { w: 1500, size: 80, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.6 }); S.add(iibun);
const toriai = label('カミソリの 取り合い', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.0 }); S.add(toriai);
const taihen = label('女も大変なんだ…', { w: 900, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.95 }); S.add(taihen);
const sorinokoshi = label('剃り残し', { w: 512, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.55 }); S.add(sorinokoshi);
const hou = label('ツルツルは 世間の目のほう', { w: 1100, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.3 }); S.add(hou);
// ---------- B：会社の女子トイレ（x=60） ----------
const BX = 60;
room({ x: BX, w: 7, d: 4, h: 2.7, wall: '#f2e8ec', floor: '#c8ccd2' });
const ROW = [-1.6, 0, 1.6].map(x => { const s = makeSink(); s.position.set(BX + x, 0, -1.6); S.add(s); return s; });
const OL = [0, 1, 2].map(i => { const p = addBeard(makeSuit({ woman: true, jacket: ['#5a4a6a', '#4a5a6a', '#6a5a4a'][i], hair: ['#3a2620', '#2a1a14', '#5a4034'][i] })); S.add(p); return p; });
const ORZ = OL.map(() => { const r = makeRazor('#c8c8d0'); S.add(r); return r; });
const jori = label('ジョリジョリ', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.75 }); S.add(jori);
// ---------- C：オフィス（x=120） ----------
const CX = 120;
room({ x: CX, w: 8, d: 6, h: 3.0, wall: '#e6e9ee', floor: '#7d8798' });
const BOSS = makeSuit({ old: true, bald: true, jacket: '#2a2e38', glasses: true }); S.add(BOSS);
const SUB = addBeard(makeSuit({ woman: true, jacket: '#3a3f4e', hair: '#3a2620' })); S.add(SUB);
const darashinai = label('そのヒゲ、だらし…', { w: 900, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.0 }); S.add(darashinai);
const damaru = label('…（黙る）', { w: 640, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.75 }); S.add(damaru);
const BOSS_ST = addStubble(BOSS);
const kawatta = label('変わったのは 朝だけ？', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(kawatta);
// ---------- D：ドラッグストア（x=180） ----------
const DX = 180;
flat(16, 10, '#e8e8e2', DX, 0); const DW = box(12, 4, 0.2, mat('#f4f4f0')); DW.position.set(DX, 2, -2.6); S.add(DW);
const SH1 = makeShelf({ w: 2.2, h: 1.8, colors: ['#f29bbb', '#e88aa8', '#ffb8d0'], rows: 3, seed: 3 }); SH1.position.set(DX - 1.25, 0, -2.2); S.add(SH1);
const SH2 = makeShelf({ w: 2.2, h: 1.8, colors: ['#5a8ad8', '#7fa8e8', '#3a6ab2'], rows: 3, seed: 4 }); SH2.position.set(DX + 1.25, 0, -2.2); S.add(SH2);
const SH3 = makeShelf({ w: 4.6, h: 1.8, colors: ['#9aa0aa', '#c8ccd2', '#7a8090', '#e8e8ec'], rows: 3, seed: 5 }); SH3.position.set(DX, 0, -2.2); S.add(SH3);
const SG = [label('女性用', { w: 512, size: 100, color: '#fff', bg: 'rgba(232,90,140,.97)', sx: 0.6 }), label('男性用', { w: 512, size: 100, color: '#fff', bg: 'rgba(60,110,200,.97)', sx: 0.6 }), label('カミソリ', { w: 512, size: 100, color: '#fff', bg: 'rgba(90,96,110,.97)', sx: 0.7 })]; SG.forEach(l => S.add(l));
const kubetsu = label('ピンクと青の区別を やめる', { w: 1100, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.3 }); S.add(kubetsu);
// ---------- E：電車の広告（x=240） ----------
const EX = 240;
room({ x: EX, w: 8, d: 4, h: 2.6, wall: '#d8dce2', floor: '#6a6e78' });
const SEAT = box(6, 0.45, 0.6, mat('#3a6ab2')); SEAT.position.set(EX, 0.25, -1.6); S.add(SEAT);
const AD = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.7), new THREE.MeshBasicMaterial({ color: '#fff4f8', transparent: true })); AD.position.set(EX, 1.95, -1.93); S.add(AD);
const ADT = label('ムダ毛は マナー', { w: 900, size: 110, color: '#c84a7a', sx: 1.6 }); S.add(ADT);
const kieru = label('文字が 消える', { w: 640, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.75 }); S.add(kieru);
const RIDERS = [addBeard(makeWoman({ shirt: '#a87ab0', hair: '#3a2620' })), makeWoman({ shirt: '#7a9ac0', hair: '#2a1a14' }), makeMan({ shirt: '#8a7a5a', hair: '#1d1a19' })]; RIDERS.forEach(p => S.add(p));
// ---------- F：出勤の歩道（x=300） ----------
const FX = 300;
flat(30, 6, '#9a9aa2', FX, 0); const FB = box(20, 6, 0.3, mat('#b8b4ac')); FB.position.set(FX, 3, -3.2); S.add(FB);
const WALK = [0, 1, 2, 3].map(i => { const p = makeSuit({ woman: true, jacket: ['#3a3f4e', '#5a4a6a', '#4a5a6a', '#6a5a4a'][i], hair: ['#3a2620', '#2a1a14', '#5a4034', '#1d1a19'][i] }); addBeard(p); S.add(p); return p; });
const sonomama = label('そのまま 出勤', { w: 768, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.95 }); S.add(sonomama);

const LABELS = [mosa, katamaru, iibun, toriai, taihen, sorinokoshi, hou, jori, darashinai, damaru, kawatta, ...SG, kubetsu, ADT, kieru, sonomama];
const PEOPLE = [HER, HUS, ...OL, BOSS, SUB, ...RIDERS, ...WALK];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; p.userData.setBeard && p.userData.setBeard(1); if (p.userData.stubble) p.userData.stubble.visible = false; });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; TB.visible = false; RZ.forEach(r => r.visible = false); ORZ.forEach(r => r.visible = false);
  SH1.visible = true; SH2.visible = true; SH3.visible = false; AD.material.opacity = 1;
  S.background.set('#d8e4f0'); S.fog.color.set('#d8e4f0'); hemi.intensity = 1.3; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function hand(p, side, obj, off = [0, -0.66, 0.08]) { p.updateMatrixWorld(true); const v = new THREE.Vector3(...off); p.userData.arms[side].localToWorld(v); obj.visible = true; obj.position.copy(v); }
function bath(t, beard = 1) { HER.visible = true; HER.position.set(-1.05, 0, 0.0); HER.rotation.y = -Math.PI / 2; HER.userData.setBeard(beard); HER.userData.head.rotation.y = 0.0;
  HUS.visible = true; HUS.position.set(-1.05, 0, -1.3); HUS.rotation.y = -Math.PI / 2 - 0.3; HUS.userData.arms[1].rotation.set(-2.3, 0, 0.5); hand(HUS, 1, TB); TB.rotation.set(Math.PI / 2, 0, 0); }
function bCam(u = 0) { look(lerp(-1.95, -1.9, u), lerp(2.0, 1.95, u), lerp(2.7, 2.4, u), -0.95, 1.8, -0.6, 50); }
function shot0(t) { // 0秒＝サムネ：朝の洗面所、鏡を見た女性のあごに、ヒゲがモサッと生える
  reset(); lift(0); const k = easeOut(clamp((t - TP) / 0.25)); bath(t, k);
  if (t > TP) { say(mosa, t, TP, -1.0, 2.08, 0.35, 0.4); if (t < TP + 0.6) spark.set(clamp((t - TP) / 0.6)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  bCam(ease(clamp(t / 3)) * 0.4); return S;
}
function sKatamaru(t, d) { // 隣で歯をみがく夫が、歯ブラシをくわえたまま固まる
  reset(); lift(320); bath(t); HUS.userData.head.rotation.y = -0.5 * ease(clamp((t - 0.2) / 0.5)); if (t > d * 0.5) say(katamaru, t, d * 0.5, -1.25, 2.0, -1.2, 0.3);
  look(-1.95, 1.95, 2.6, -0.95, 1.45, -0.8, 50); return S;
}
function sIibun(t, d) { // 女性たちの言い分から。男は剃るだけ。女はムダ毛ゼロが当たり前
  reset(); lift(320); bath(t); if (t > 0.3) say(iibun, t, 0.3, -1.1, 2.05, -0.3, 1.0); look(-1.95, 1.95, 2.6, -0.95, 1.45, -0.8, 50); return S;
}
function sToriai(t, d) { // 1日目。朝の洗面所が、夫婦でカミソリの取り合いになる
  reset(); lift(320); bath(t); TB.visible = false; HUS.rotation.y = -Math.PI; HUS.position.set(-1.0, 0, 0.25); HER.rotation.y = 0; HER.position.set(-1.0, 0, -0.45); HUS.rotation.y = Math.PI; 
  const sw = Math.sin(t * 5) * 0.08; HER.userData.arms[1].rotation.set(-1.5, 0, 0); HUS.userData.arms[0].rotation.set(-1.5, 0, 0); hand(HER, 1, RZ[0]); RZ[0].position.z += 0.15 + sw; RZ[0].rotation.x = Math.PI / 2;
  if (t > d * 0.35) say(toriai, t, d * 0.35, -1.0, 2.15, -0.1, 0.95); setHud('女にヒゲ', '1日目', 1);
  look(1.9, 2.0, 1.4, -1.0, 1.4, -0.1, 50); return S;
}
function sToilet(t, d) { // 1週間後。会社の女子トイレに、カミソリの音が響く
  reset(); lift(220); S.background.set('#f2e8ec'); OL.forEach((p, i) => { p.visible = true; p.position.set(BX - 1.6 + i * 1.6, 0, -0.9); p.rotation.y = Math.PI; p.userData.arms[1].rotation.set(-2.2 + Math.sin(t * 9 + i) * 0.1, 0, 0.4); hand(p, 1, ORZ[i]); });
  if (t > d * 0.35) say(jori, t, d * 0.35, BX, 2.25, -1.0, 0.75); setHud('女にヒゲ', '1週間後', 1);
  look(BX + 0.6, 2.2, 4.0, BX, 1.35, -1.2, 50); return S;
}
function sTaihen(t, d) { // 2週間後。夫が 女も大変なんだな と言いかけて、自分の剃り残しに気づく
  reset(); lift(320); bath(t); TB.visible = false; HUS.rotation.y = -Math.PI / 2; HUS.userData.arms[1].rotation.set(0, 0, 0); HUS.userData.stubble.visible = true;
  say(taihen, t, 0.2, -1.2, 1.9, -1.3, 0.75); if (t > d * 0.55) say(sorinokoshi, t, d * 0.55, -0.85, 1.6, -1.0, 0.45); setHud('女にヒゲ', '2週間後', 1);
  look(-1.95, 1.85, 1.2, -0.95, 1.55, -1.3, 50); return S;
}
function sKawatta(t, d) { // でも、変わったのは、朝の時間だけじゃなかった
  reset(); lift(320); bath(t); if (t > 0.3) say(kawatta, t, 0.3, -1.1, 1.92, -0.3, 0.8); look(-1.95, 1.95, 2.6, -0.95, 1.45, -0.8, 50); return S;
}
function sBoss(t, d) { // 男の上司が、女性の部下に そのヒゲ、だらしないぞ と言いかけて、黙る
  reset(); lift(220); S.background.set('#e6e9ee'); BOSS.visible = true; BOSS.position.set(CX - 0.6, 0, -1.2); BOSS.rotation.y = 1.1; SUB.visible = true; SUB.position.set(CX + 0.6, 0, -1.2); SUB.rotation.y = -1.1;
  const k = t > d * 0.55; BOSS.userData.arms[1].rotation.set(k ? 0 : -1.4, 0, 0); if (k) { BOSS.userData.stubble.visible = true; BOSS.userData.head.rotation.x = 0.3; }
  say(darashinai, t, 0.2, CX - 0.3, 2.05, -1.2, 0.9); if (k) { darashinai.material.opacity = 0.45; say(damaru, t, d * 0.55, CX - 0.6, 1.85, -1.0, 0.7); } else darashinai.material.opacity = 1;
  look(CX, 1.8, 2.4, CX, 1.4, -1.2, 50); return S;
}
function sDrug(t, d) { // ドラッグストアのカミソリ売り場が、ピンクと青の区別をやめる
  reset(); lift(220); S.background.set('#e8e8e2'); const k = t > d * 0.45; SH1.visible = !k; SH2.visible = !k; SH3.visible = k;
  if (!k) { say(SG[0], t, -1, DX - 1.25, 2.2, -2.0, 0.6); say(SG[1], t, -1, DX + 1.25, 2.2, -2.0, 0.6); } else { say(SG[2], t, d * 0.45, DX, 2.2, -2.0, 0.7); say(kubetsu, t, d * 0.55, DX, 2.75, -1.8, 1.25); }
  look(DX, 1.7, 3.8, DX, 1.3, -2.0, 50); return S;
}
function sAd(t, d) { // 電車の広告から、ムダ毛はマナー の文字が消える
  reset(); lift(220); S.background.set('#1e2a40'); RIDERS.forEach((p, i) => { p.visible = true; p.position.set(EX - 1.6 + i * 1.6, 0.1, -1.55); poseSit(p); p.position.y = 0.1; });
  const k = clamp((t - d * 0.4) / 0.8); ADT.visible = k < 1; ADT.position.set(EX, 1.95, -1.9); ADT.userData.size(1.6); ADT.material.opacity = 1 - k; if (t > d * 0.6) say(kieru, t, d * 0.6, EX, 2.5, -1.7, 0.7);
  look(EX, 1.6, 2.6, EX, 1.5, -1.6, 50); return S;
}
function sMonth(t, d) { // 1か月後。ヒゲのある女性も、ない女性も、そのまま出勤する
  reset(); lift(220); S.background.set('#d8e4f0'); WALK.forEach((p, i) => { p.visible = true; p.userData.setBeard(i % 2 ? 0 : 1); p.position.set(FX - 3 + i * 1.6 + t * 0.7, 0, -0.6 + (i % 2) * 0.5); p.rotation.y = Math.PI / 2; const ph = t * 7 + i; p.userData.legs[0].rotation.x = Math.sin(ph) * 0.45; p.userData.legs[1].rotation.x = -Math.sin(ph) * 0.45; });
  if (t > d * 0.4) say(sonomama, t, d * 0.4, FX + 1, 2.5, -0.4, 0.95); setHud('女にヒゲ', '1か月後', 1);
  look(FX + 2.4, 2.0, 6.4, FX + 1.8, 1.2, -0.4, 50); return S;
}
function sKekka(t, d) { // 結果：女にヒゲが生えたら、ムダ毛は マナー から ただの毛 に戻った
  reset(); lift(220); WALK.forEach((p, i) => { p.visible = true; p.userData.setBeard(i % 2 ? 0 : 1); p.position.set(FX - 1.4 + i * 1.0, 0, -0.6 + (i % 2) * 0.3); p.rotation.y = 0.2 * (i - 1.5); });
  setTop('結果：ムダ毛は マナー から', 'ただの毛 に戻った', fade(t, 0.3, d, 0.25), GOLD); look(FX + 0.2, 1.8, 4.0, FX + 0.2, 1.3, -0.4, 50); return S;
}
function sHou(t, d) { // ツルツルが当たり前だったのは、体じゃなく、世間の目のほうだった
  reset(); lift(320); bath(t); if (t > d * 0.5) say(hou, t, d * 0.5, -1.05, 2.05, -0.2, 0.85); bCam(0.5); return S;
}
function sAsk(t) { reset(); lift(150); bath(t); bCam(0.4); return S; }

const NARR = {
  '隣': 'となり', '歯': 'は', '夫': 'おっと', '歯ブラシ': 'はブラシ', '固まる': 'かたまる', '女性': 'じょせい', '言い分': 'いいぶん', '男': 'おとこ', '剃る': 'そる', '女': 'おんな', 'ムダ毛': 'ムダげ',
  '当たり前': 'あたりまえ', '1日目': 'いちにちめ', '朝': 'あさ', '洗面所': 'せんめんじょ', '夫婦': 'ふうふ', '取り合い': 'とりあい', '1週間後': 'いっしゅうかんご', '会社': 'かいしゃ', '女子': 'じょし',
  '音': 'おと', '響く': 'ひびく', '2週間後': 'にしゅうかんご', '大変': 'たいへん', '言いかけて': 'いいかけて', '自分': 'じぶん', '剃り残し': 'そりのこし', '気づく': 'きづく', '変わった': 'かわった', '時間': 'じかん',
  '上司': 'じょうし', '部下': 'ぶか', '黙る': 'だまる', '売り場': 'うりば', '青': 'あお', '区別': 'くべつ', '電車': 'でんしゃ', '広告': 'こうこく', '文字': 'もじ', '消える': 'きえる', '1か月後': 'いっかげつご',
  '出勤': 'しゅっきん', '結果：': '結果、', '結果': 'けっか', '生えたら': 'はえたら', '毛': 'け', '戻った': 'もどった', '体': 'からだ', '世間': 'せけん', '目': 'め', '処理': 'しょり', '毎日': 'まいにち',
};
const P = planTimes([
  ['隣で歯をみがく夫が、<br>歯ブラシをくわえたまま固まる。', sKatamaru],
  ['女性たちの言い分から。<br>男は剃るだけ。', (t, d) => sIibun(t, 2 * d)],
  ['女はムダ毛ゼロが当たり前。', (t, d) => sIibun(t + d, 2 * d)],
  ['1日目。朝の洗面所が、<br>夫婦でカミソリの', (t, d) => sToriai(t, d + 1.8)],
  ['取り合いになる。', (t, d) => sToriai(t + 1.8, d + 1.8)],
  ['1週間後。会社の女子トイレに、<br>カミソリの音が響く。', sToilet],
  ['2週間後。夫が<br>女も大変なんだな と言いかけて、', (t, d) => sTaihen(t, d + 2.4)],
  ['自分の剃り残しに気づく。', (t, d) => sTaihen(t + 2.4, d + 2.4)],
  ['でも、変わったのは、<br>朝の時間だけじゃなかった。', sKawatta],
  ['男の上司が、女性の部下に<br>そのヒゲ、だらしないぞ と', (t, d) => sBoss(t, d + 2.4)],
  ['言いかけて、黙る。', (t, d) => sBoss(t + 2.4, d + 2.4)],
  ['ドラッグストアの<br>カミソリ売り場が、', (t, d) => sDrug(t, 2 * d)],
  ['ピンクと青の区別をやめる。', (t, d) => sDrug(t + d, 2 * d)],
  ['電車の広告から、<br>ムダ毛はマナー の文字が消える。', sAd],
  ['1か月後。ヒゲのある女性も、<br>ない女性も、そのまま出勤する。', sMonth],
  ['結果：女にヒゲが生えたら、', (t, d) => sKekka(t, 2 * d)],
  ['ムダ毛は マナー から<br>ただの毛 に戻った。', (t, d) => sKekka(t + d, 2 * d)],
  ['ツルツルが当たり前だったのは、<br>体じゃなく、', (t, d) => sHou(t, 2 * d)],
  ['世間の目のほうだった。', (t, d) => sHou(t + d, 2 * d)],
  ['ムダ毛の処理、毎日してる？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0820',
    v2: true,
    tt: 'main',
    hookLine: '朝の洗面所、鏡を見た女性のあごに、ヒゲがモサッと生える。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '男と女',
    title: 'もしも日本中の女に、ヒゲが生えたら？',
    titleHtml: 'もしも日本中の<br>女に、ヒゲが<br>生えたら？',
    mood: 'mystery', seed: 820, hits: [TP, P.at(9, 0.1)], risers: [P.at(7)], impacts: [P.at(9, 0.2), P.at(14, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(4, 0.4), 'skitter'], [P.at(7, 0.3), 'meter', 0.3], [P.at(11, 0.6), 'poof']],
    narr: NARR,
    ask: 'ムダ毛の処理、毎日してる？',
    caption: 'もしも日本中の女に、ヒゲが生えたら？\n\n朝の洗面所、鏡を見た女性のあごに、ヒゲがモサッと生える。\n隣で歯をみがく夫が、歯ブラシをくわえたまま固まる。\n女性たちの言い分。男は剃るだけ。女はムダ毛ゼロが当たり前。\n1日目。朝の洗面所が、夫婦でカミソリの取り合いになる。\n1週間後。会社の女子トイレに、カミソリの音が響く。\n2週間後。夫が 女も大変なんだな と言いかけて、自分の剃り残しに気づく。\n\nでも、変わったのは、朝の時間だけじゃなかった。\n男の上司が、女性の部下に そのヒゲ、だらしないぞ と言いかけて、黙る。\nドラッグストアのカミソリ売り場が、ピンクと青の区別をやめる。\n電車の広告から、ムダ毛はマナー の文字が消える。\n\n結果：女にヒゲが生えたら、ムダ毛は マナー から ただの毛 に戻った。\nツルツルが当たり前だったのは、体じゃなく、世間の目のほうだった。\n\n毎朝ムダ毛の処理をしている女友だちに送って。\n\nムダ毛の処理、毎日してる？ コメントで教えて。\n\n※人物・お店・広告は架空です',
    hashtags: ['もしもラボ', 'もしも', 'ムダ毛', 'ヒゲ', '男と女のもしも'],
    endStats: [['朝の洗面所', 'カミソリの取り合い', '1日目'], ['カミソリ売り場', 'ピンクと青の区別をやめる', '2週間後〜'], ['ムダ毛', 'ただの毛 に戻った', '結果']],
    sources: '※人物・お店・広告は架空です<br>（数字は使っていません）',
  },
});
