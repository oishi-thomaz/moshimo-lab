import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, makeOji, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeKotatsu, makePot } from '../scenes/home.js';
import { makeWallet } from '../scenes/yokocho.js';
import { rng } from '../lib.js';
import { makeDataStage, makePeds } from '../scenes/datakit.js';

// もしも日本中の年末ジャンボが、一斉に消えたら？（台本 S222・B 日本中の大きなもしも（12月の季節）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。宝くじ売り場の窓口の 年末ジャンボ の旗が、パッと消える。
// 数字（一次資料で確認・2026/12/12）：2026年 年末ジャンボ宝くじ（第1134回全国自治宝くじ）発売予定額1,380億円・1枚300円・1等7億円は1ユニット2,000万枚に1本（福岡県の宝くじのページ）、
//  当せん金は年間発売実績の約47%（令和5年度・総務省 地方財政審議会 議事要旨。東京都・佐賀県の資料も46〜47%）、販売総額の約4割が収益金として発売自治体へ（堺市・香川県のページ）。
//  約550億円は 1,380億円×約4割 の単純計算と画面に出す。30枚・9,000円は筋の中の数。当たる絵・お金が舞う絵・楽しそうに買う絵は出さない（ギャンブルを楽しそうに見せない）。実在のくじの見た目・ロゴは出さない

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#c8d8e8', ground: '#8a8a90' });
// ---------- A：売り場と行列（原点） ----------
flat(30, 16, '#a8a8ae', 0, 0);
const BOOTH = new THREE.Group(); S.add(BOOTH); BOOTH.position.set(0, 0, -3.0);
{ const b = box(2.4, 2.6, 1.6, mat('#e8e2d6')); b.position.y = 1.3; BOOTH.add(b); const r = box(2.7, 0.2, 1.9, mat('#c8242c')); r.position.y = 2.7; BOOTH.add(r);
  const w = box(1.2, 0.6, 0.04, new THREE.MeshBasicMaterial({ color: '#3a4458' })); w.position.set(0, 1.4, 0.82); BOOTH.add(w); const sh = box(1.4, 0.06, 0.3, mat('#c8c0b0')); sh.position.set(0, 1.08, 0.92); BOOTH.add(sh); }
const BOOTHSIGN = label('宝くじ', { w: 512, size: 110, color: '#fff', bg: 'rgba(200,36,44,.98)', sx: 1.0 }); BOOTHSIGN.position.set(0, 3.15, -2.0); S.add(BOOTHSIGN);
const FLAGS = [-1.7, -0.9, 0.9, 1.7].map((x, i) => { const g = new THREE.Group(); const pole = box(0.05, 2.6, 0.05, mat('#bbb')); pole.position.y = 1.3; g.add(pole); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.6), new THREE.MeshBasicMaterial({ color: i % 2 ? '#d8b03a' : '#c8242c', side: THREE.DoubleSide })); f.position.set(0.27, 1.75, 0); g.add(f); g.position.set(x, 0, -1.9); S.add(g); const l = label('年末ジャンボ', { w: 640, size: 100, color: '#fff', bg: 'rgba(200,36,44,.98)', sx: 0.62 }); S.add(l); return { g, l, f }; });
const spark = makeSparkles(140, 0.05, 0xffe08a); S.add(spark.points); spark.init([[0, 1.8, -1.9]], 1.9, 0.9);
const DAD = makeOji(rng(5), { shirt: '#6b7a5a' }); S.add(DAD);
const WALLET = makeWallet(); S.add(WALLET);
const Q = []; { const r = rng(22); for (let i = 0; i < 8; i++) { const p = i % 3 === 1 ? makeWoman({ shirt: ['#a87ab0', '#7a9ac0', '#c8a070'][i % 3], hair: '#3a2620' }) : makeOji(r); S.add(p); Q.push(p); } }
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.45 }); S.add(pa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.4 }); S.add(katamaru);
const yume = label('消えたのは 夢だけ？', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.15 }); S.add(yume);
const kyuusen = label('財布に 9,000円', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.95 }); S.add(kyuusen);
const TIX = []; for (let i = 0; i < 30; i++) { const t = box(0.14, 0.06, 0.005, mat(i % 2 ? '#d8b03a' : '#e8e2d6')); S.add(t); TIX.push(t); }

// ---------- B：こたつ（x=60） ----------
const BX = 60;
room({ x: BX, w: 8, d: 6, h: 2.8, wall: '#efe6d6', floor: '#c8b878' });
const KOT = makeKotatsu({ futon: '#5a6aa8' }); KOT.position.set(BX, 0, -1.2); S.add(KOT);
const FAM = [makeOji(rng(5), { shirt: '#6b7a5a' }), makeWoman({ shirt: '#e8a0a0', hair: '#3a2620' }), makeMan({ shirt: '#3a8a6a', hair: '#2a1e1a', scale: 0.8 })]; FAM.forEach(p => S.add(p));
const TV = box(1.4, 0.8, 0.1, mat('#22252c')); TV.position.set(BX + 2.4, 0.9, -2.6); S.add(TV);
const kaiwa = label('当たったら 何買う？', { w: 1000, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.2 }); S.add(kaiwa);
const POT = makePot('#2a2a30'); S.add(POT);
const MEAT = []; for (let i = 0; i < 5; i++) { const m = box(0.16, 0.02, 0.1, mat('#c84a5a')); S.add(m); MEAT.push(m); }
const sukiyaki = label('すき焼きの肉', { w: 768, size: 110, color: '#fff', bg: 'rgba(200,74,90,.97)', sx: 0.95 }); S.add(sukiyaki);
const ganjitsu = label('元日', { w: 384, size: 120, color: '#fff', bg: 'rgba(200,36,44,.97)', sx: 0.5 }); S.add(ganjitsu);

// ---------- C：公園（x=120） ----------
const CX = 120;
flat(30, 20, '#7aa858', CX, -2); flat(8, 6, '#c8b088', CX, -2, -0.7);
const SLIDE = new THREE.Group(); { const st = box(0.8, 1.8, 0.8, mat('#d84a3a')); st.position.y = 0.9; SLIDE.add(st); const sl = box(0.7, 0.08, 2.6, mat('#e8c840')); sl.position.set(0, 0.95, 1.4); sl.rotation.x = 0.6; SLIDE.add(sl); } SLIDE.position.set(CX - 1.4, 0, -3.0); S.add(SLIDE);
const SWING = new THREE.Group(); { for (const x of [-1, 1]) { const p = box(0.1, 2.2, 0.1, mat('#5a8ac8')); p.position.set(x, 1.1, 0); SWING.add(p); } const top = box(2.2, 0.1, 0.1, mat('#5a8ac8')); top.position.y = 2.2; SWING.add(top); const seat = box(0.5, 0.06, 0.25, mat('#3a3a40')); seat.position.y = 0.5; SWING.add(seat); for (const x of [-0.2, 0.2]) { const c = box(0.02, 1.7, 0.02, mat('#888')); c.position.set(x, 1.35, 0); SWING.add(c); } } SWING.position.set(CX + 1.6, 0, -3.2); S.add(SWING);
const CONE = []; for (const x of [-2.4, -0.4, 2.8]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 8), mat('#ff7a2a')); c.position.set(CX + x, 0.25, -1.6); S.add(c); CONE.push(c); }
const NOTICE = label('遊具の取り替え 1年延期', { w: 1100, size: 92, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.45 }); S.add(NOTICE);
const KIDS = [makeMan({ shirt: '#f2c14e', hair: '#2a1e1a', scale: 0.6 }), makeWoman({ shirt: '#e86a9a', hair: '#3a2620', scale: 0.58 })]; KIDS.forEach(p => S.add(p));

// ---------- D：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const BIG = box(2.6, 1, 1.0, mat('#d8b03a')); BIG.geometry.translate(0, 0.5, 0); BIG.position.set(DX, 0, 0); S.add(BIG);
const BIGV = label('1,380億円', { w: 768, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(BIGV);
// 当せん金（約47%）と 県や市（約4割）と その他 の積み上げ
const SEG = [['#7a9ac0', 0.47], ['#4ab06a', 0.4], ['#8a92a2', 0.13]].map(([c]) => { const b = box(2.6, 1, 1.0, mat(c)); b.geometry.translate(0, 0.5, 0); b.position.set(DX + 40 - 1.0, 0, 0); b.scale.x = 0.6; S.add(b); return b; });
makeDataStage(S, { x: DX + 40 });
const SEGL = [label('当せん金 約47%', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,90,140,.97)', sx: 1.1 }), label('県や市へ 約4割', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 })]; SEGL.forEach(l => S.add(l));
const hanbun = label('半分弱', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.65 }); S.add(hanbun);
const kouen = label('公園・道路に', { w: 640, size: 100, color: '#2a1a00', bg: 'rgba(155,232,106,.97)', sx: 0.8 }); S.add(kouen);
// 2,000万枚に1本
makeDataStage(S, { x: DX + 80 });
const GRID = (() => { const n = 4000, cols = 80; const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.035, 0.005), mat('#e8e2d6'), n); const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { M.makeTranslation(DX + 80 - 3.2 + (i % cols) * 0.081, 0.6 + Math.floor(i / cols) * 0.05, -0.5); m.setMatrixAt(i, M); } S.add(m); return m; })();
const ONE = box(0.07, 0.035, 0.01, new THREE.MeshBasicMaterial({ color: '#ffd84a' })); ONE.position.set(DX + 80 + 0.7, 0.6 + 23 * 0.05, -0.49); S.add(ONE);
const ichi = label('1等は 1本', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(ichi);
const PIG = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), mat('#f2a0b8')); b.scale.set(1.25, 1, 1); b.position.y = 1.0; PIG.add(b); const sn = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12), mat('#e88aa8')); sn.rotation.z = Math.PI / 2; sn.position.set(1.15, 1.0, 0); PIG.add(sn); const slot = box(0.5, 0.05, 0.1, mat('#5a2a3a')); slot.position.set(0, 1.9, 0); PIG.add(slot); for (const [x, z] of [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.4, 8), mat('#e88aa8')); l.position.set(x, 0.2, z); PIG.add(l); } } PIG.position.set(CX + 40, 0, -1.0); S.add(PIG); PIG.rotation.y = -0.5;
makeDataStage(S, { x: CX + 40, floor: '#3a3448', back: '#2e2a3a' });
const chokin = label('町の貯金箱', { w: 768, size: 120, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.0 }); S.add(chokin);

const LABELS = [pa, katamaru, yume, kyuusen, kaiwa, sukiyaki, ganjitsu, NOTICE, BIGV, ...SEGL, hanbun, kouen, ichi, chokin, ...FLAGS.map(f => f.l)];
const PEOPLE = [DAD, ...Q, ...FAM, ...KIDS];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; WALLET.visible = false; TIX.forEach(x => x.visible = false); FLAGS.forEach(f => { f.g.visible = true; f.g.scale.setScalar(1); });
  POT.visible = false; MEAT.forEach(m => m.visible = false); BIG.visible = false; SEG.forEach(b => b.visible = false); GRID.visible = false; ONE.visible = false; BOOTHSIGN.visible = true;
  S.background.set('#c8d8e8'); S.fog.color.set('#c8d8e8'); hemi.intensity = 1.3; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function flags(t, t0, show = true) { FLAGS.forEach((f, i) => { const k = t0 == null ? 0 : clamp((t - t0 - i * 0.04) / 0.2); f.g.visible = k < 1; f.g.scale.set(1 - k, 1 + k * 0.5, 1); f.l.visible = show && k < 0.5; f.l.position.set(f.g.position.x + 0.27, 2.0, -1.85); f.l.userData.size(0.55); f.l.material.rotation = 0; }); if (t0 != null && t > t0 && t < t0 + 0.9) spark.set(clamp((t - t0) / 0.9)); }
function queue(t, leave = 0) { Q.forEach((p, i) => { p.visible = true; const z = -1.0 + (i + 1) * 0.75; const out = clamp(leave * 2 - i * 0.12); p.position.set(Math.sin(i * 2) * 0.12 + out * (i % 2 ? 3.5 : -3.5), 0, z + out * 0.8); p.rotation.y = out > 0 ? (i % 2 ? Math.PI / 2 : -Math.PI / 2) : Math.PI; if (out > 0 && out < 1) { const ph = t * 8 + i; p.userData.legs[0].rotation.x = Math.sin(ph) * 0.5; p.userData.legs[1].rotation.x = -Math.sin(ph) * 0.5; } }); }
function dad(t, open = 1) { DAD.visible = true; DAD.position.set(0, 0, -1.0); DAD.rotation.y = Math.PI; DAD.userData.arms[0].rotation.set(-1.2 * open, 0, 0); DAD.userData.arms[1].rotation.set(-1.2 * open, 0, 0); DAD.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.1); DAD.userData.arms[1].localToWorld(v); WALLET.visible = true; WALLET.position.copy(v); WALLET.rotation.set(0.3, Math.PI, 0); }
function bCam(u = 0) { look(lerp(3.4, 3.0, u), 2.9, lerp(7.8, 7.2, u), 0, 2.45, -1.8, 50); }
function shot0(t) { // 0秒＝サムネ：宝くじ売り場の窓口の 年末ジャンボ の旗が、パッと消える
  reset(); lift(0); flags(t, TP); queue(t, 0); dad(t, 1);
  if (t > TP) { say(pa, t, TP, 1.3, 2.9, -1.9, 0.45); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  bCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sHodoke(t, d) { // 行列の先頭で財布を開けた父が、固まる。後ろの行列が、一斉にほどけていく
  reset(); lift(150); flags(9, 0, false); dad(t, 1); queue(t, clamp((t - d * 0.4) / (d * 0.6)));
  if (t > 0.3) say(katamaru, t, 0.3, 0.1, 2.4, -1.0, 0.4);
  look(3.6, 3.0, 6.4, 0, 1.2, 0.6, 50); return S;
}
function sSaifu(t, d) { // 1日目。毎年30枚買っていた父の財布に、9,000円が残る
  reset(); lift(280); flags(9, 0, false); dad(t, 1); DAD.rotation.y = Math.PI * 0.8;
  if (t > d * 0.45) say(kyuusen, t, d * 0.45, 0.2, 2.5, -0.8, 0.95);
  setHud('年末ジャンボが消えた', '1日目', 1);
  look(3.2, 2.0, 1.4, 0, 1.4, -1.2, 50); return S;
}
function kotatsu(t) { const kp = [[0, -2.05, 0], [-0.95, -1.2, Math.PI / 2], [0.95, -1.2, -Math.PI / 2]]; FAM.forEach((p, i) => { p.visible = true; const [x, z, ry] = kp[i]; p.position.set(BX + x, 0, z); p.rotation.y = ry; poseSit(p); p.position.y = -0.55 * p.scale.y; p.userData.legs.forEach(l => l.rotation.x = -Math.PI / 2); }); }
function sOmisoka(t, d) { // 大みそか。当たったら何買う？ の会話が、こたつから消える
  reset(); lift(170); S.background.set('#2a2a3a'); hemi.intensity = 1.1; kotatsu(t);
  say(kaiwa, t, 0.2, BX, 1.7, -1.4, 1.1); kaiwa.material.opacity = 1 - clamp((t - d * 0.5) / 0.6); if (kaiwa.material.opacity <= 0) kaiwa.visible = false;
  setHud('年末ジャンボが消えた', '大みそか', 1);
  look(BX, 2.4, 2.4, BX, 0.8, -1.4, 50); return S;
}
function sSukiyaki(t, d) { // 元日。父は残った9,000円で、家族にすき焼きの肉を買う
  reset(); lift(170); S.background.set('#f0e4cc'); hemi.intensity = 1.3; kotatsu(t);
  POT.visible = true; POT.position.set(BX, 0.48, -1.2); MEAT.forEach((m, i) => { m.visible = t > d * 0.3 + i * 0.15; m.position.set(BX - 0.12 + (i % 3) * 0.1, 0.71, -1.25 + Math.floor(i / 3) * 0.1); });
  say(ganjitsu, t, 0.2, BX + 0.55, 1.95, -2.2, 0.42); if (t > d * 0.45) say(sukiyaki, t, d * 0.45, BX + 0.3, 1.45, -1.4, 0.9);
  setHud('年末ジャンボが消えた', '元日', 1);
  look(BX, 2.5, 2.2, BX, 0.7, -1.4, 50); return S;
}
function sYume(t, d) { // でも、消えたのは、夢だけじゃなかった
  reset(); lift(150); flags(9, 0, false); dad(t, 0.4); DAD.position.z = -0.6;
  if (t > 0.3) say(yume, t, 0.3, 0, 3.0, -1.6, 1.15);
  bCam(0.8); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function sUri(t, d) { // 今年の年末ジャンボの発売予定額は、1,380億円
  reset(); lift(300); dataBg(); BIG.visible = true; const k = easeOut(clamp((t - 0.2) / 0.8)); BIG.scale.y = Math.max(0.01, 1.8 * k); BIG.scale.x = 0.7;
  if (t > 0.9) say(BIGV, t, 0.9, DX, 1.8 * k + 0.45, 0.4, 1.05);
  setHud('年末ジャンボ（2026年）', '発売予定額', 1); setTop('今年の年末ジャンボの発売予定額', '1,380億円', fade(t, 0.9, d, 0.25), GOLD);
  look(DX, 1.6, 7.4, DX, 1.1, 0, 50); return S;
}
function sIppon(t, d) { // 1等7億円が当たるのは、2,000万枚に1本
  reset(); lift(240); dataBg(); GRID.visible = true; GRID.count = Math.min(4000, Math.floor(4000 * clamp((t - 0.1) / 1.2)));
  if (t > d * 0.45) { ONE.visible = true; say(ichi, t, d * 0.5, DX + 80 + 0.7, 2.2, -0.4, 0.75); }
  setHud('1等7億円', '2,000万枚に1本', 1); setTop('1等が当たるのは', '2,000万枚に1本', fade(t, 0.4, d, 0.25), GOLD);
  look(DX + 80, 1.5, 7.6, DX + 80, 1.3, 0, 50); return S;
}
function segs(t, n, grow = 1) { let y = 0; [0.47, 0.4, 0.13].forEach((f, i) => { const b = SEG[i]; const show = i < n; b.visible = show; const h = 2.4 * f * (grow && i === n - 1 ? easeOut(clamp((t - 0.2) / 0.6)) : 1); b.scale.y = Math.max(0.01, h); b.position.y = y; y += show ? h : 0; }); }
function sModoru(t, d) { // 当せん金で買った人に戻るのは、売上の半分弱（約47%・2023年度）
  reset(); lift(300); dataBg(); segs(t, 1); say(SEGL[0], t, 0.6, DX + 40 + 1.1, 0.6, 0.6, 1.05); if (t > d * 0.5) say(hanbun, t, d * 0.5, DX + 40 - 1.0, 1.4, 0.6, 0.6);
  setHud('売上の行き先', '2023年度', 1);
  look(DX + 40, 1.4, 8.4, DX + 40, 1.1, 0, 50); return S;
}
function sKen(t, d) { // 売上の約4割は、県や市のお金になって、公園や道路に使われている
  reset(); lift(300); dataBg(); segs(t, 2); say(SEGL[0], t, -1, DX + 40 + 1.1, 0.6, 0.6, 1.05); say(SEGL[1], t, 0.6, DX + 40 + 1.1, 1.6, 0.6, 1.05);
  if (t > d * 0.5) say(kouen, t, d * 0.5, DX + 40 + 1.1, 2.15, 0.6, 0.8);
  setHud('売上の行き先', '県や市へ', 1);
  look(DX + 40, 1.4, 8.4, DX + 40, 1.1, 0, 50); return S;
}
function sPark(t, d) { // 春。町の公園の、遊具の取り替えが、1年延びる
  reset(); lift(170); S.background.set('#d8ecf8'); hemi.intensity = 1.35;
  KIDS.forEach((p, i) => { p.visible = true; p.position.set(CX - 0.4 + i * 1.0, 0, -0.6); p.rotation.y = Math.PI + (i ? 0.4 : -0.4); });
  if (t > d * 0.4) say(NOTICE, t, d * 0.4, CX, 2.7, -1.6, 2.0);
  setHud('年末ジャンボが消えた', '春', 1);
  look(CX + 0.4, 2.0, 4.8, CX, 1.3, -2.4, 50); return S;
}
function sKekka(t, d) { // 結果：年末ジャンボが消えたら、父の財布に9,000円が残り、県や市から約550億円の財源が消えた
  reset(); lift(300); dataBg(); segs(t, 2, 0); say(SEGL[1], t, -1, DX + 40 + 1.1, 1.6, 0.6, 1.05); SEG[1].material.color.set(t > d * 0.5 && Math.floor(t * 4) % 2 ? '#2a6a3a' : '#4ab06a');
  setTop('結果：県や市から消える財源（単純計算）', '約550億円', fade(t, 0.3, d, 0.25), GOLD); setHud('1,380億円 × 約4割', '父の財布には 9,000円', 1);
  look(DX + 40, 1.4, 8.4, DX + 40, 1.1, 0, 50); return S;
}
function sChokin(t, d) { // 年末ジャンボは、夢を買う紙じゃなく、日本中で出し合う、町の貯金箱だった
  reset(); lift(260); S.background.set('#2e2a3a'); hemi.intensity = 1.2;
  TIX.forEach((x, i) => { const k = clamp((t - 0.3 - i * 0.06) / 0.5); x.visible = k > 0 && k < 1; x.position.set(CX + 40 + Math.sin(i) * 0.3, lerp(3.4, 1.9, k), -1.0); x.rotation.set(0, 0, i); });
  if (t > d * 0.5) say(chokin, t, d * 0.5, CX + 40, 3.1, -0.8, 1.0);
  look(CX + 40, 1.9, 5.2, CX + 40, 1.3, -1.0, 50); return S;
}
function sAsk(t) { reset(); lift(150); flags(9, 0, false); queue(t, 1); dad(t, 1); bCam(0.4); return S; }

const NARR = {
  '行列': 'ぎょうれつ', '先頭': 'せんとう', '財布': 'さいふ', '開けた': 'あけた', '父': 'ちち', '固まる': 'かたまる', '後ろ': 'うしろ', '一斉に': 'いっせいに', '1日目': 'いちにちめ',
  '毎年30枚': 'まいとしさんじゅうまい', '買って': 'かって', '9,000円': 'きゅうせんえん', '残る': 'のこる', '大みそか': 'おおみそか', '当たったら': 'あたったら', '何買う': 'なにかう', '会話': 'かいわ',
  '消える': 'きえる', '元日': 'がんじつ', '残った': 'のこった', '家族': 'かぞく', '焼き': 'やき', '肉': 'にく', '買う': 'かう', '消えた': 'きえた', '夢': 'ゆめ', '今年': 'ことし', '年末': 'ねんまつ',
  '発売予定額': 'はつばいよていがく', '1,380億円': 'せんさんびゃくはちじゅうおくえん', '1等7億円': 'いっとうななおくえん', '当たる': 'あたる', '2,000万枚に1本': 'にせんまんまいにいっぽん',
  '当せん金': 'とうせんきん', '人': 'ひと', '戻る': 'もどる', '売上': 'うりあげ', '半分弱': 'はんぶんじゃく', '約4割': 'やくよんわり', '県': 'けん', '市': 'し', 'お金': 'おかね', '公園': 'こうえん',
  '道路': 'どうろ', '使われて': 'つかわれて', '春': 'はる', '町': 'まち', '遊具': 'ゆうぐ', '取り替え': 'とりかえ', '1年': 'いちねん', '延びる': 'のびる', '結果：': '結果、', '結果': 'けっか',
  '消えたら': 'きえたら', '約550億円': 'やくごひゃくごじゅうおくえん', '財源': 'ざいげん', '紙': 'かみ', '日本中': 'にっぽんじゅう', '出し合う': 'だしあう', '貯金箱': 'ちょきんばこ', '買わない': 'かわない',
};
const P = planTimes([
  ['行列の先頭で財布を開けた父が、<br>固まる。', (t, d) => sHodoke(t, 2 * d)],
  ['後ろの行列が、<br>一斉にほどけていく。', (t, d) => sHodoke(t + d, 2 * d)],
  ['1日目。毎年30枚買っていた<br>父の財布に、9,000円が残る。', sSaifu],
  ['大みそか。当たったら何買う？<br>の会話が、こたつから消える。', sOmisoka],
  ['元日。父は残った9,000円で、<br>家族にすき焼きの肉を買う。', sSukiyaki],
  ['でも、消えたのは、<br>夢だけじゃなかった。', sYume],
  ['今年の年末ジャンボの<br>発売予定額は、1,380億円。', sUri],
  ['1等7億円が当たるのは、<br>2,000万枚に1本。', sIppon],
  ['当せん金で買った人に戻るのは、', (t, d) => sModoru(t, 2 * d)],
  ['売上の半分弱。<br>（約47%・2023年度）', (t, d) => sModoru(t + d, 2 * d)],
  ['売上の約4割は、<br>県や市のお金になって、', (t, d) => sKen(t, 2 * d)],
  ['公園や道路に使われている。', (t, d) => sKen(t + d, 2 * d)],
  ['春。町の公園の、<br>遊具の取り替えが、1年延びる。', sPark],
  ['結果：年末ジャンボが消えたら、<br>父の財布に9,000円が残り、', (t, d) => sKekka(t, 2 * d)],
  ['県や市から約550億円の<br>財源が消えた。', (t, d) => sKekka(t + d, 2 * d)],
  ['年末ジャンボは、<br>夢を買う紙じゃなく、', (t, d) => sChokin(t, 2 * d)],
  ['日本中で出し合う、<br>町の貯金箱だった。', (t, d) => sChokin(t + d, 2 * d)],
  ['年末ジャンボ、<br>買う？ 買わない？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0809',
    v2: true,
    tt: 'main',
    hookLine: '宝くじ売り場の窓口の 年末ジャンボ の旗が、パッと消える。',
    series: '沼が消えたら',
    hookType: 'H2',
    cat: 'お金・経済',
    title: 'もしも日本中の年末ジャンボが、一斉に消えたら？',
    titleHtml: 'もしも日本中の<br>年末ジャンボが、<br>一斉に消えたら？',
    mood: 'mystery', seed: 809, hits: [TP, P.at(6, 0.1), P.at(9, 0.1)], risers: [P.at(5)], impacts: [P.at(6, 0.9), P.at(7, 0.3), P.at(13, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(1, 0.3), 'whoosh'], [P.at(5, 0.3), 'meter', 0.3], [P.at(15, 0.3), 'bubble']],
    narr: NARR,
    ask: '年末ジャンボ、買う？ 買わない？',
    caption: 'もしも日本中の年末ジャンボが、一斉に消えたら？\n\n宝くじ売り場の 年末ジャンボ の旗が、パッと消える。\n行列の先頭で財布を開けた父が、固まる。\n1日目。毎年30枚買っていた父の財布に、9,000円が残る。\n元日。父は残った9,000円で、家族にすき焼きの肉を買う。\n\n今年の年末ジャンボの発売予定額は 1,380億円。1等7億円が当たるのは 2,000万枚に1本。\n当せん金で買った人に戻るのは、売上の半分弱（約47%・2023年度）。\n売上の約4割は、県や市のお金になって、公園や道路に使われている。\n\n結果：年末ジャンボが消えたら、父の財布に9,000円が残り、県や市から約550億円の財源が消えた（1,380億円×約4割の単純計算）。\n年末ジャンボは、夢を買う紙じゃなく、日本中で出し合う、町の貯金箱だった。\n\n毎年ジャンボを買っている父に送って。\n\n年末ジャンボ、買う？ 買わない？ コメントで教えて。\n\n出典：福岡県 年末ジャンボ宝くじ（第1134回全国自治宝くじ）、総務省 地方財政審議会 議事要旨（令和5年度）、堺市・香川県 宝くじの収益金のページ\n※人物は架空です。くじの見た目は実物と違います',
    hashtags: ['もしもラボ', 'もしも', '年末ジャンボ', '宝くじ', '年末'],
    endStats: [['今年の年末ジャンボ 発売予定額', '1,380億円', '1等7億円は2,000万枚に1本'], ['買った人に戻る当せん金', '約47%', '2023年度・半分弱'], ['県や市から消える財源', '約550億円', '1,380億円×約4割の単純計算']],
    sources: '出典：福岡県 年末ジャンボ宝くじのページ<br>総務省 地方財政審議会 議事要旨・堺市・香川県<br>※人物は架空です',
  },
});
