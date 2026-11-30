import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeWoman, makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, poseSit, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeShelf, makeFridge, makeTable } from '../scenes/home.js';

// もしも毎晩の缶チューハイ代を、1年ぜんぶ貯金したら？（お財布のもしも・台本 S151）
// 2026/11/30 ゆうと承認（投稿サーバーで ok）。今日もがんばった と毎晩コンビニでロング缶とつまみを買う会社員が、貯金箱の重さで気づく回。
// 後半で 飲まないけど毎晩デリバリーのデザートを頼む同居人 にも返す（両叩き）。0717 タバコ代 の 毎日のちょっと×1年 をお酒の側で
// 数字：1本150円・つまみ150円 は条件の数（画面に 1本150円なら（単純計算） と出す。店頭価格だとは言わない）
//   150×365＝54,750円、300×365＝109,500円、10年で1,095,000円＝約110万円（どれも単純計算）
// 飲酒量・健康の数字は使わない。実在の銘柄・パッケージ・ロゴ・コンビニは出さない（缶は無地、店は架空の もしもマート）。飲む絵はかっこよく見せない。デザートの額は筋の中の話

const GOLD = '#ffd27a', RED = '#ff8a7a';
const { S, flat, room, hemi } = makeSet({ bg: '#d8e0e8', ground: '#a8a49a' }); hemi.intensity = 1.3;
const ME = makeSuit({ jacket: '#4a5060', tie: '#8a6a3a', hair: '#2a211c' }); S.add(ME); const sweatM = makeSweat(); ME.userData.head.add(sweatM);
const TENIN = makeMan({ shirt: '#5aa070', hair: '#2a2220' }); S.add(TENIN);
const DOUKYO = makeWoman({ shirt: '#e8a0b8', hair: '#3a2620', pants: '#4a4f5e' }); S.add(DOUKYO); const sweatD = makeSweat(); DOUKYO.userData.head.add(sweatD);
const BAGH = new THREE.Group(); { const b = box(0.32, 0.36, 0.14, new THREE.MeshLambertMaterial({ color: '#f4f4f2', transparent: true, opacity: 0.92 })); b.position.y = -0.2; BAGH.add(b); } BAGH.position.set(0, -0.62, 0.05); ME.userData.arms[0].add(BAGH); // レジ袋

// 貯金箱（ぶた）
function makePig(color = '#f4a0b8') {
  const g = new THREE.Group(); const M = mat(color);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), M); body.scale.set(1.25, 1, 1); body.position.y = 0.32; g.add(body);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12), mat('#e88aa4')); snout.rotation.z = Math.PI / 2; snout.position.set(0.39, 0.33, 0); g.add(snout);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 6), M); e.position.set(0.22, 0.6, s * 0.12); g.add(e); const ey = box(0.03, 0.04, 0.02, mat('#1a1a1e')); ey.position.set(0.33, 0.42, s * 0.1); ey.rotation.y = Math.PI / 2; g.add(ey); }
  for (const [x, z] of [[-0.18, -0.14], [-0.18, 0.14], [0.18, -0.14], [0.18, 0.14]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 8), M); l.position.set(x, 0.05, z); g.add(l); }
  const slot = box(0.16, 0.02, 0.03, mat('#3a2a2a')); slot.position.set(0, 0.62, 0); g.add(slot);
  return g;
}
const PIG = makePig('#f4a0b8'); S.add(PIG);
const PIG_D = makePig('#a0c8f4'); S.add(PIG_D);
const COINS = []; for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 14), mat(i % 3 ? '#e8c040' : '#c8ccd4')); S.add(c); COINS.push(c); }
// 無地のロング缶とつまみ
const CAN = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 14), mat('#8ab8e8')); c.position.y = 0.12; CAN.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.061, 0.061, 0.06, 14), mat('#f4f4f2')); b.position.y = 0.14; CAN.add(b); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.02, 14), mat('#c8ccd4')); top.position.y = 0.25; CAN.add(top); } S.add(CAN);
const TSUMA = box(0.18, 0.12, 0.06, mat('#e8a03a')); S.add(TSUMA);
const DESSERT = new THREE.Group(); { const b = box(0.3, 0.16, 0.3, mat('#f4f0e8')); b.position.y = 0.08; DESSERT.add(b); const r = box(0.31, 0.03, 0.31, mat('#e87a9a')); r.position.y = 0.1; DESSERT.add(r); } S.add(DESSERT);

// ---------- A：コンビニのレジ（原点） ----------
room({ x: 0, w: 9, d: 6, h: 3.0, wall: '#eef0f2', floor: '#c8ccd2' });
const shopL = new THREE.PointLight(0xffffff, 8, 12, 1.2); shopL.position.set(0, 2.8, 1.5); S.add(shopL);
const REG = box(2.6, 1.0, 0.7, mat('#e8e4dc')); REG.position.set(0, 0.5, -1.2); S.add(REG);
const REGT = box(2.7, 0.05, 0.8, mat('#b8bcc4')); REGT.position.set(0, 1.02, -1.2); S.add(REGT);
const SH = makeShelf({ w: 3.4, h: 1.6, rows: 3, seed: 5 }); SH.position.set(0, 1.0, -2.85); S.add(SH);
const sparkA = makeSparkles(90, 0.05, 0xfff2c0); S.add(sparkA.points);
const charin = label('チャリン', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.6 }); S.add(charin);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const ganbatta = label('今日もがんばったから 1本だけ', { w: 1300, size: 84, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.55 }); S.add(ganbatta);

// ---------- B：家の台所と居間（x=60） ----------
const BX = 60;
room({ x: BX, w: 8, d: 6, h: 3.0, wall: '#efe6d6', floor: '#b8966a' });
const FRIDGE = makeFridge(); FRIDGE.position.set(BX - 2.2, 0, -2.4); S.add(FRIDGE);
const TABLE = makeTable({ w: 1.4, d: 0.8, h: 0.72, color: '#c9a77a' }); TABLE.position.set(BX, 0, -1.4); S.add(TABLE);
const SOFA = new THREE.Group(); { const b = box(2.0, 0.42, 0.85, mat('#8a9ab0')); b.position.y = 0.21; SOFA.add(b); const bk = box(2.0, 0.6, 0.2, mat('#7a8aa0')); bk.position.set(0, 0.65, -0.35); SOFA.add(bk); } SOFA.position.set(BX + 2.0, 0, -2.3); S.add(SOFA);
const kyuuryou = label('冷蔵庫の代わりに 貯金箱', { w: 1100, size: 88, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.3 }); S.add(kyuuryou);
const katate = label('片手で 持ち上がらない', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.15 }); S.add(katate);
const onaji = label('同じくらい 使っていた', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.15 }); S.add(onaji);
const DAYS = ['給料日', 'ボーナスの日', '年末'].map(s => { const l = label(s, { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.65 }); S.add(l); return l; });

// ---------- C：夜の道（x=100） ----------
const CX = 100;
flat(30, 10, '#4a4a52', CX, 0);
const SHOP = new THREE.Group(); { const w = box(5, 3.0, 0.3, mat('#e8eaec')); w.position.y = 1.5; SHOP.add(w); const g = box(3.6, 1.8, 0.05, new THREE.MeshBasicMaterial({ color: '#fff8e0' })); g.position.set(0, 1.0, 0.17); SHOP.add(g); const n = box(4.6, 0.45, 0.06, new THREE.MeshBasicMaterial({ color: '#5aa070' })); n.position.set(0, 2.65, 0.18); SHOP.add(n); } SHOP.position.set(CX + 1.2, 0, -2.6); S.add(SHOP);
const SIGN = label('もしもマート', { w: 768, size: 100, color: '#fff', sx: 1.6 }); SIGN.material.depthTest = false; SIGN.renderOrder = 7; SIGN.position.set(CX + 1.2, 2.65, -2.3); S.add(SIGN);
const shopGlow = new THREE.PointLight(0xfff4d0, 10, 7, 1.4); shopGlow.position.set(CX + 1.2, 1.4, -1.4); S.add(shopGlow);
const toori = label('通り過ぎて 帰る', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.1 }); S.add(toori);
const PASS = new THREE.Group(); { const c = box(0.5, 0.32, 0.02, mat('#f4e8a0')); PASS.add(c); const h = box(0.5, 0.08, 0.025, mat('#c8242c')); h.position.y = 0.12; PASS.add(h); } S.add(PASS);
const tsuukou = label('通行証', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(tsuukou);
const ganbatta2 = label('今日もがんばった', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(ganbatta2);

// ---------- D：単純計算（x=140） ----------
const DX = 140;
flat(30, 20, '#2c3446', DX, -2);
const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const BARS = [['缶だけ・1年', '#8ab8e8'], ['缶＋つまみ・1年', '#e8a03a'], ['缶＋つまみ・10年', '#ffd27a']].map(([n, c]) => { const b = box(0.8, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 640, size: 84, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.85 }); S.add(l); const v = label('', { w: 700, size: 100, color: c, stroke: 14, strokeColor: '#1a1a22', sx: 0.9 }); v.material.depthTest = false; v.renderOrder = 9; S.add(v); return { b, l, v }; });
const tanjun = label('1本150円なら（単純計算）', { w: 1100, size: 86, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 1.45 }); S.add(tanjun);

const LABELS = [charin, katamaru, ganbatta, kyuuryou, katate, onaji, ...DAYS, toori, tsuukou, ganbatta2, tanjun, ...BARS.flatMap(x => [x.l, x.v])];
const PEOPLE = [ME, TENIN, DOUKYO];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); sweatD.userData.set(0);
  [PIG, PIG_D, CAN, TSUMA, DESSERT, PASS, ...COINS].forEach(o => o.visible = false); PIG.scale.setScalar(1); PIG_D.scale.setScalar(1); PIG.rotation.set(0, 0, 0); BAGH.visible = true; BARS.forEach(x => x.b.visible = false);
  S.background.set('#d8e0e8'); FRIDGE.userData.open(0);
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function coinDrop(pig, t, t0, n = 1, s = 1) { for (let i = 0; i < n; i++) { const c = COINS[i]; const u = clamp((t - t0 - i * 0.18) / 0.45); if (u <= 0 || u >= 1) continue; c.visible = true; c.position.set(pig.position.x, pig.position.y + (0.62 + (1 - u) * 0.8) * s, pig.position.z); c.rotation.set(Math.PI / 2, 0, u * 6); } }
const TP = 0.35;
function reg() { TENIN.visible = true; TENIN.position.set(0.1, 0, -2.0); ME.visible = true; ME.position.set(0.15, 0, -0.35); ME.rotation.y = Math.PI; ME.userData.arms[1].rotation.set(-1.0, 0, 0); }
function regCam(u = 0) { look(lerp(2.5, 2.3, u), 2.15, lerp(0.6, 0.4, u), 0.0, 1.62, -1.1, 50); }
function goods(on = true) { CAN.visible = on; CAN.position.set(-0.1, 1.05, -1.15); CAN.scale.setScalar(1.6); TSUMA.visible = on; TSUMA.position.set(0.25, 1.15, -1.1); TSUMA.scale.setScalar(1.6); }
function shot0(t) { // 0秒＝サムネ：コンビニのレジに置いたロング缶とつまみが、チャリンと貯金箱に変わる
  reset(); lift(0); reg(); const on = t > TP; goods(!on);
  if (on) { PIG.visible = true; PIG.position.set(0.05, 1.05, -1.15); PIG.rotation.y = -Math.PI / 2 + 0.6; PIG.scale.setScalar(0.9 * easeOut(clamp((t - TP) / 0.25))); sparkA.init([[0.15, 1.3, -1.15]], 0.35, 0.5); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(charin, t, TP, 0.15, 1.95, -1.1, 0.5); coinDrop(PIG, t, TP + 0.1, 2, 0.75); }
  regCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // レジ袋を持ったまま、会社員が固まる
  reset(); lift(150); reg(); PIG.visible = true; PIG.position.set(0.15, 1.05, -1.15); PIG.rotation.y = -Math.PI / 2 + 0.6; PIG.scale.setScalar(0.9); sweatM.userData.set(clamp(t / d * 2), t); ME.userData.head.rotation.x = 0.3;
  if (t > d * 0.45) say(katamaru, t, d * 0.45, 0.15, 2.2, -0.3, 0.36);
  const u = ease(clamp(t / d)); look(lerp(2.8, 2.6, u), 1.95, lerp(1.2, 1.0, u), 0.1, 1.35, -0.7, 50);
  return S;
}
function sIibun(t, d) { // 本人の言い分から。今日もがんばったから、1本だけ
  reset(); lift(150); reg(); goods(true); ME.userData.arms[1].rotation.set(-1.0, 0, 0); ME.userData.head.rotation.x = 0.1;
  if (t > d * 0.3) say(ganbatta, t, d * 0.3, 0.9, 2.2, -0.3, 1.0);
  regCam(0.5);
  return S;
}
function home() { S.background.set('#efe6d6'); }
function sKyuryo(t, d) { // 給料日。冷蔵庫の代わりに、貯金箱に1本分
  reset(); lift(150); home(); ME.visible = true; ME.position.set(BX - 0.6, 0, -0.8); ME.rotation.y = 0.4; BAGH.visible = false; ME.userData.arms[1].rotation.set(-1.0, 0, 0);
  PIG.visible = true; PIG.position.set(BX, 0.75, -1.4); PIG.rotation.y = -Math.PI / 2 + 0.4; PIG.scale.setScalar(0.8); FRIDGE.userData.open(clamp(1 - t / (d * 0.4)) * 0.6);
  coinDrop(PIG, t, d * 0.35, 4, 0.8); if (t > d * 0.45) say(kyuuryou, t, d * 0.45, BX - 0.3, 2.15, -1.2, 1.0);
  setHud('缶チューハイ代を貯金', '給料日', 1);
  look(BX - 0.2, 1.9, 2.9, BX - 0.5, 1.15, -1.4, 50);
  return S;
}
function sBonus(t, d) { // ボーナスの日。貯金箱が、片手で持ち上がらない
  reset(); lift(150); home(); ME.visible = true; ME.position.set(BX - 0.55, 0, -0.75); ME.rotation.y = 0.5; BAGH.visible = false; ME.userData.arms[1].rotation.set(-0.9, 0, 0.1); ME.rotation.x = 0.15; sweatM.userData.set(1, t);
  PIG.visible = true; PIG.position.set(BX, 0.75 + Math.max(0, Math.sin(t * 9)) * 0.015, -1.4); PIG.rotation.y = -Math.PI / 2 + 0.4; PIG.scale.setScalar(1.5);
  if (t > d * 0.4) say(katate, t, d * 0.4, BX - 0.2, 2.15, -1.2, 0.95);
  setHud('缶チューハイ代を貯金', 'ボーナスの日', 1);
  look(BX - 0.1, 1.9, 2.9, BX - 0.3, 1.1, -1.4, 50);
  return S;
}
function nightStreet() { S.background.set('#1a1c2a'); }
function sNenmatsu(t, d) { // 年末。会社員が、コンビニの明かりの前を通り過ぎて帰る
  reset(); lift(150); nightStreet(); BAGH.visible = false; ME.visible = true; ME.position.set(CX - 1.6 + t * 0.9, 0, -0.8); ME.rotation.y = Math.PI / 2; poseWalk(ME, t * 6, 0.8);
  if (t > d * 0.4) say(toori, t, d * 0.4, CX + 0.4, 2.3, -1.2, 0.95);
  setHud('缶チューハイ代を貯金', '年末', 1);
  look(CX + 0.5, 1.8, 4.4, CX + 0.6, 1.4, -1.2, 50);
  return S;
}
function sIkura(t, d) { // でも、毎晩の1本で、1年でいくらになるのか
  reset(); lift(150); home(); PIG.visible = true; PIG.position.set(BX, 0.75, -1.4); PIG.rotation.y = -Math.PI / 2 + 0.4; PIG.scale.setScalar(1.5);
  const u = ease(clamp(t / d)); look(BX + lerp(0.2, 0.0, u), lerp(1.4, 1.2, u), lerp(0.4, -0.3, u), BX, 1.05, -1.4, 50);
  return S;
}
const H3 = [54750, 109500, 1095000];
function bars(ks) { const sc = 2.4 / 109500; BARS.forEach((x, i) => { const k = ks[i] || 0; x.b.visible = k > 0; const h = Math.max(0.01, (i < 2 ? H3[i] * sc : 3.6) * k); x.b.scale.y = h; x.b.position.set(DX - 1.3 + i * 1.3, h / 2, 0); x.l.visible = k > 0; x.l.position.set(DX - 1.3 + i * 1.3, 0.25, 0.6); x.l.userData.size(0.85); x.v.visible = k > 0.05; x.v.userData.set((Math.round(H3[i] * k)).toLocaleString('ja-JP') + '円'); x.v.position.set(DX - 1.3 + i * 1.3, h + 0.3, 0.3); x.v.userData.size(0.75); }); }
function dataCam(u = 0) { look(DX, lerp(1.9, 2.3, u), lerp(7.6, 8.4, u), DX, lerp(1.6, 2.0, u), 0, 50); }
function sKan(t, d) { // 1本150円なら、1年で54,750円（単純計算）
  reset(); lift(200); const k = easeOut(clamp((t - 0.3) / 1.2)); bars([k]);
  say(tanjun, t, 0.2, DX, 4.1, 0, 1.3);
  setTop('缶チューハイ 毎晩1本・1年（単純計算）', Math.round(54750 * k).toLocaleString('ja-JP') + '円', fade(t, 0.3, d, 0.25), '#8ab8e8'); setHud('150円 × 365日', '単純計算', 1);
  dataCam(0);
  return S;
}
function sTsumami(t, d) { // つまみも1つ150円なら、1年で109,500円
  reset(); lift(200); const k = easeOut(clamp((t - 0.3) / 1.2)); bars([1, k]);
  say(tanjun, t, -1, DX, 4.1, 0, 1.3);
  setTop('缶＋つまみ 毎晩・1年（単純計算）', Math.round(109500 * k).toLocaleString('ja-JP') + '円', fade(t, 0.3, d, 0.25), '#e8a03a'); setHud('300円 × 365日', '単純計算', 1);
  dataCam(0);
  return S;
}
function sJuunen(t, d) { // 10年続けたら、約110万円（単純計算）
  reset(); lift(200); const k = easeOut(clamp((t - 0.3) / 1.4)); bars([1, 1, k]);
  setTop('缶＋つまみ 毎晩・10年（単純計算）', '約' + Math.round(110 * k) + '万円', fade(t, 0.3, d, 0.25), GOLD); setHud('109,500円 × 10年', '単純計算', 1);
  dataCam(ease(clamp(t / d)));
  return S;
}
function sDoukyo(t, d) { // 一方、飲まない同居人。毎晩のデリバリーのデザートで、同じくらい使っていた
  reset(); lift(150); home(); DOUKYO.visible = true; DOUKYO.position.set(BX + 2.0, 0.06, -2.15); poseSit(DOUKYO); DOUKYO.position.y = 0.1; DOUKYO.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0));
  DESSERT.visible = true; DESSERT.position.set(BX + 1.35, 0.43, -2.15); DESSERT.scale.setScalar(1.3); const late = t > d * 0.5;
  if (late) { PIG_D.visible = true; PIG_D.position.set(BX + 0.9, 0, -1.7); PIG_D.rotation.y = -Math.PI / 2 + 0.6; PIG_D.scale.setScalar(1.25); sweatD.userData.set(1, t); say(onaji, t, d * 0.55, BX + 1.6, 2.15, -1.6, 1.0); }
  look(BX + 1.5, 1.8, 2.0, BX + 1.5, 1.05, -1.8, 50);
  return S;
}
function sKekka(t, d) { // 結果：毎晩の1本とつまみを貯金箱に入れたら、1年で約11万円。ごほうびの代金は、毎晩、自分の財布から出ていた
  reset(); lift(150); home(); ME.visible = true; ME.position.set(BX - 0.6, 0, -0.8); ME.rotation.y = 0.4; BAGH.visible = false; ME.userData.head.rotation.x = 0.3;
  PIG.visible = true; PIG.position.set(BX, 0.75, -1.4); PIG.rotation.y = -Math.PI / 2 + 0.4; PIG.scale.setScalar(1.5);
  setTop('結果（単純計算）', '1年で 約11万円', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX - lerp(0.2, 0.3, u), lerp(1.8, 2.0, u), lerp(2.0, 2.8, u), BX - 0.3, 1.05, -1.4, 50);
  return S;
}
function sTsuukou(t, d) { // 今日もがんばった は、ごほうびの言葉じゃなく、毎晩コンビニに寄るための、通行証だったのかもしれない
  reset(); lift(150); nightStreet(); ME.visible = true; const k = clamp(t / (d * 0.4)); ME.position.set(CX - 0.6 + k * 1.2, 0, -1.2); ME.rotation.y = Math.PI / 2 + k * 0.9; poseWalk(ME, t * 6, k < 1 ? 0.8 : 0);
  if (k >= 1) { ME.userData.arms[1].rotation.set(-1.5, 0, 0); ME.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.08); ME.userData.arms[1].localToWorld(v); PASS.visible = true; PASS.position.copy(v); PASS.rotation.y = ME.rotation.y; say(ganbatta2, t, d * 0.42, v.x, v.y + 0.45, v.z + 0.2, 0.75); }
  if (t > d * 0.62) say(tsuukou, t, d * 0.62, CX + 0.6, 2.3, -1.4, 0.6);
  look(CX + 1.2, 1.8, 3.6, CX + 0.6, 1.35, -1.4, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); reg(); goods(true); regCam(0); return S; }

const NARR = { 'レジ袋': 'レジぶくろ', '持った': 'もった', '会社員': 'かいしゃいん', '固まる': 'かたまる', '本人': 'ほんにん', '言い分': 'いいぶん', '今日': 'きょう', '1本': 'いっぽん', '給料日': 'きゅうりょうび', '冷蔵庫': 'れいぞうこ', '代わり': 'かわり', '貯金箱': 'ちょきんばこ', '1本分': 'いっぽんぶん', '片手': 'かたて', '持ち上がらない': 'もちあがらない', '年末': 'ねんまつ', '明かり': 'あかり', '前': 'まえ', '通り過ぎて': 'とおりすぎて', '帰る': 'かえる', '毎晩': 'まいばん', '1年': 'いちねん', '150円': 'ひゃくごじゅうえん', '54,750円': 'ごまんよんせんななひゃくごじゅうえん', '単純計算': 'たんじゅんけいさん', '1つ': 'ひとつ', '109,500円': 'じゅうまんきゅうせんごひゃくえん', '10年': 'じゅうねん', '続けたら': 'つづけたら', '約110万円': 'やくひゃくじゅうまんえん', '一方': 'いっぽう', '飲まない': 'のまない', '同居人': 'どうきょにん', '同じくらい': 'おなじくらい', '使っていた': 'つかっていた', '結果：': '結果、', '入れたら': 'いれたら', '約11万円': 'やくじゅういちまんえん', '代金': 'だいきん', '自分': 'じぶん', '財布': 'さいふ', '出ていた': 'でていた', '言葉': 'ことば', '寄る': 'よる', '通行証': 'つうこうしょう', '1回': 'いっかい', '使ってる': 'つかってる' };
const P = planTimes([
  ['レジ袋を持ったまま、<br>会社員が固まる。', sKatamaru],
  ['本人の言い分から。<br>今日もがんばったから、1本だけ。', sIibun],
  ['給料日。冷蔵庫の代わりに、<br>貯金箱に1本分。', sKyuryo],
  ['ボーナスの日。貯金箱が、<br>片手で持ち上がらない。', sBonus],
  ['年末。会社員が、<br>コンビニの明かりの前を', (t, d) => sNenmatsu(t, 2 * d)],
  ['通り過ぎて帰る。', (t, d) => sNenmatsu(t + d, 2 * d)],
  ['でも、毎晩の1本で、<br>1年でいくらになるのか。', sIkura],
  ['1本150円なら、<br>1年で54,750円（単純計算）。', sKan],
  ['つまみも1つ150円なら、<br>1年で109,500円。', sTsumami],
  ['10年続けたら、<br>約110万円（単純計算）。', sJuunen],
  ['一方、飲まない同居人。<br>毎晩のデリバリーのデザートで、', (t, d) => sDoukyo(t, 2 * d)],
  ['同じくらい使っていた。', (t, d) => sDoukyo(t + d, 2 * d)],
  ['結果：毎晩の1本とつまみを<br>貯金箱に入れたら、', (t, d) => sKekka(t, 4 * d)],
  ['1年で約11万円。', (t, d) => sKekka(t + d, 4 * d)],
  ['ごほうびの代金は、毎晩、', (t, d) => sKekka(t + 2 * d, 4 * d)],
  ['自分の財布から出ていた。', (t, d) => sKekka(t + 3 * d, 4 * d)],
  ['今日もがんばった は、<br>ごほうびの言葉じゃなく、', (t, d) => sTsuukou(t, 3 * d)],
  ['毎晩コンビニに寄るための、', (t, d) => sTsuukou(t + d, 3 * d)],
  ['通行証だったのかもしれない。', (t, d) => sTsuukou(t + 2 * d, 3 * d)],
  ['毎晩のコンビニ、<br>1回いくら使ってる？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0760',
    v2: true,
    tt: 'main',
    hookLine: 'コンビニのレジに置いたロング缶とつまみが、チャリンと貯金箱に変わる。',
    series: 'お財布のもしも',
    hookType: 'H2',
    cat: 'お金・経済',
    title: 'もしも毎晩の缶チューハイ代を、1年ぜんぶ貯金したら？',
    titleHtml: 'もしも毎晩の<br>缶チューハイ代を、<br>1年ぜんぶ<br>貯金したら？',
    mood: 'hopeful', seed: 760, hits: [TP, P.at(12), P.at(18)], risers: [P.at(6)], impacts: [P.at(7, 1.0), P.at(8, 1.0), P.at(9, 1.0), P.at(13, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(2, 0.6), 'bubble'], [P.at(3, 0.5), 'meter', 0.4], [P.at(4, 0.3), 'whoosh'], [P.at(11, 0.3), 'bubble']],
    narr: NARR,
    ask: '毎晩のコンビニ、1回いくら使ってる？',
    caption: 'もしも毎晩の缶チューハイ代を、1年ぜんぶ貯金したら？\n\nレジ袋を持ったまま、会社員が固まる。\n本人の言い分から。今日もがんばったから、1本だけ。\n給料日。冷蔵庫の代わりに、貯金箱に1本分。\nボーナスの日。貯金箱が、片手で持ち上がらない。\n年末。会社員が、コンビニの明かりの前を通り過ぎて帰る。\nでも、毎晩の1本で、1年でいくらになるのか。\n1本150円なら、1年で54,750円（単純計算）。\nつまみも1つ150円なら、1年で109,500円。\n10年続けたら、約110万円（単純計算）。\n一方、飲まない同居人。毎晩のデリバリーのデザートで、同じくらい使っていた。\n\n結果：毎晩の1本とつまみを貯金箱に入れたら、1年で約11万円。ごほうびの代金は、毎晩、自分の財布から出ていた。\n今日もがんばった は、ごほうびの言葉じゃなく、毎晩コンビニに寄るための、通行証だったのかもしれない。\n\n毎晩のコンビニ、1回いくら使ってる？ コメントで教えて。\n\n※登場する人物・店は架空です。金額は 缶1本150円・つまみ1つ150円 とした単純計算（150円×365日＝54,750円、300円×365日＝109,500円、10年で1,095,000円）で、実際の店頭価格ではありません。お酒は20歳になってから',
    hashtags: ['もしもラボ', 'もしも', '貯金', '缶チューハイ', 'お財布のもしも'],
    endStats: [['缶だけ 毎晩・1年', '54,750円', '1本150円なら（単純計算）'], ['缶＋つまみ 毎晩・1年', '109,500円', '1つ150円なら（単純計算）'], ['缶＋つまみ 毎晩・10年', '約110万円', '単純計算']],
    sources: '※金額は 1本150円・つまみ150円 とした単純計算',
  },
});
