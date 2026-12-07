import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop, makePhone } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeDoc } from '../scenes/hanko.js';

// もしも 勉強しなさい と言うママが、子どもと同じテストを受けたら？（図星／大人の本音・台本 S191）
// 2026/12/07 ゆうと承認（投稿サーバーで ok）。ソファでスマホを見ながら 勉強しなさい と言うママの前に、子どもと同じテストがバンと置かれる回。
// 後半で テレビの前から 宿題やったか と聞くだけのパパ にも返す
// 数字は使わない（夜8時は筋の中の時刻。学力や勉強時間の調査の数字は出さない）。テストは架空（実在の学校・塾・教材のロゴは出さない）
// ママの見た目や学歴をばかにしない（叩くのは スマホを見ながら命令するふるまい）。子どもは笑わない（親を見る側）

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#efe6d6', ground: '#b48a5e' }); hemi.intensity = 1.3;
const MAMA = makeWoman({ shirt: '#e8a0b8', pants: '#3a4a6a', hair: '#3a2620' }); S.add(MAMA); const sweatM = makeSweat(); MAMA.userData.head.add(sweatM);
const PAPA = makeMan({ shirt: '#6a8aa8', pants: '#3b3f4a', hair: '#2a211c' }); S.add(PAPA); const sweatP = makeSweat(); PAPA.userData.head.add(sweatP);
const KID = makeMan({ shirt: '#f2c14e', pants: '#3a4a6a', hair: '#2a1e18', scale: 0.62 }); S.add(KID);
const PH = makePhone({ w: 0.18, h: 0.34 }); MAMA.userData.arms[1].add(PH.g); PH.g.position.set(0, -0.7, 0.12); PH.g.rotation.x = -0.9;
function phoneScr(kind) { return (g, w, h) => { g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
  if (kind === 'feed') { for (let i = 0; i < 4; i++) { g.fillStyle = ['#e8a0b8', '#9ad0a8', '#c8a0d8', '#9ac0e8'][i]; g.fillRect(40, 60 + i * 250, w - 80, 200); } }
  if (kind === 'auto') { g.fillStyle = '#3a7fd0'; g.fillRect(0, 0, w, 160); g.fillStyle = '#fff'; g.font = '900 64px "Noto Sans CJK JP"'; g.fillText('自動返信', w / 2, 110); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(40, 420, w - 80, 170, 30); g.fill(); g.fillStyle = '#222'; g.font = '900 60px "Noto Sans CJK JP"'; g.fillText('勉強しなさい', w / 2, 525); }
}; }
const PEN = [0, 1, 2].map(() => { const p = box(0.02, 0.02, 0.2, mat('#f2c14e')); S.add(p); return p; });
const BOOKS = [0, 1, 2].map(i => { const b = new THREE.Group(); const c = box(0.34, 0.03, 0.26, mat(['#c8242c', '#3a6aa8', '#3a8a6a'][i])); b.add(c); const pg = box(0.32, 0.02, 0.24, mat('#fbfaf5')); pg.position.y = 0.025; b.add(pg); S.add(b); return b; });
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

const benkyo = label('勉強しなさい', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.85 }); S.add(benkyo);
const ban = label('バン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(ban);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const FUMAN = [['自分は スマホなのに', 'rgba(70,76,92,.96)'], ['勉強しなさい', 'rgba(214,30,40,.97)']].map(([s, c]) => { const l = label(s, { w: 1000, size: 92, color: '#fff', bg: c, sx: 1.0 }); S.add(l); return l; });
const Q1 = label('3/4 ÷ 2/5 ＝ ?', { w: 900, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(Q1);
const Q2 = label('ほうこく を 漢字で', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(Q2);
const yomeru = label('読めるのに 書けない', { w: 1000, size: 92, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.0 }); S.add(yomeru);
const chime = label('キーンコーン', { w: 800, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.8 }); S.add(chime);
const minaoshi = label('見直し 終わり', { w: 800, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.8 }); S.add(minaoshi);
const shukudai = label('宿題 やったか', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.85 }); S.add(shukudai);
const eigo = label('英語の 聞き取り', { w: 900, size: 96, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.95 }); S.add(eigo);
const hatena = label('？？？', { w: 512, size: 120, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.55 }); S.add(hatena);
const yoru8 = label('夜 8:00', { w: 512, size: 120, color: '#fff', bg: 'rgba(58,60,110,.97)', sx: 0.6 }); S.add(yoru8);
const iwareru = label('言われる前に', { w: 800, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.85 }); S.add(iwareru);
const senaka = label('親の 背中', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.7 }); S.add(senaka);
const jido = label('自動返信', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.7 }); S.add(jido);
const tenso = label('宿題を 転送', { w: 700, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.75 }); S.add(tenso);

// ---------- A：リビング（原点）。ソファと低い机、右にテレビ ----------
room({ x: 0, w: 9, d: 6, h: 3.0, wall: '#efe6d6', floor: '#b48a5e' });
const SOFA = new THREE.Group(); { const base = box(2.0, 0.45, 0.9, mat('#7a8a9a')); base.position.y = 0.22; SOFA.add(base); const back = box(2.0, 0.6, 0.22, mat('#6a7a8a')); back.position.set(0, 0.7, -0.34); SOFA.add(back); } SOFA.position.set(0.2, 0, -1.9); S.add(SOFA);
const LOW = makeTable({ w: 1.5, d: 0.7, h: 0.42, color: '#c9a77a' }); LOW.position.set(0.2, 0, -0.85); S.add(LOW);
const LOWY = LOW.userData.topY;
const CUSHION = box(0.45, 0.22, 0.45, mat('#c86a7a')); CUSHION.position.set(-0.85, 0.11, -0.85); S.add(CUSHION);
const TEST = makeDoc({ title: 'テスト', rows: ['1', '2', '3'], head: '#c8242c', w: 0.42, h: 0.56 }); S.add(TEST);
const KTEST = makeDoc({ title: 'ドリル', rows: ['1', '2', '3'], head: '#3a6aa8', w: 0.36, h: 0.48 }); S.add(KTEST);
const TV = new THREE.Group(); { const b = box(1.4, 0.82, 0.08, mat('#1b1e26')); b.position.y = 1.1; TV.add(b); const sc = box(1.3, 0.72, 0.01, new THREE.MeshBasicMaterial({ color: '#6aa8e8' })); sc.position.set(0, 1.1, 0.045); TV.add(sc); const st = box(1.6, 0.5, 0.45, mat('#8a6a4a')); st.position.y = 0.25; TV.add(st); } TV.position.set(3.3, 0, -1.2); TV.rotation.y = -Math.PI / 2; S.add(TV);
const ARMCHAIR = new THREE.Group(); { const b = box(0.9, 0.45, 0.85, mat('#8a6a4a')); b.position.y = 0.22; ARMCHAIR.add(b); const bk = box(0.9, 0.6, 0.2, mat('#7a5a3a')); bk.position.set(0, 0.7, -0.33); ARMCHAIR.add(bk); } ARMCHAIR.position.set(1.7, 0, -0.9); ARMCHAIR.rotation.y = Math.PI / 2; S.add(ARMCHAIR);

// ---------- B：夜8時の食卓（x=50） ----------
const BX = 50;
room({ x: BX, w: 8, d: 6, h: 3.0, wall: '#e8dcc8', floor: '#a88a6a' });
const DT = makeTable({ w: 1.8, d: 1.0, h: 0.72, color: '#b8875a' }); DT.position.set(BX, 0, -1.3); S.add(DT);
const LAMP = new THREE.PointLight(0xffd8a8, 8, 7, 1.3); LAMP.position.set(BX, 2.4, -1.0); S.add(LAMP);
const CLOCK = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 24), mat('#fbfaf5')); c.rotation.x = Math.PI / 2; CLOCK.add(c); const h1 = box(0.03, 0.18, 0.02, mat('#222')); h1.position.set(0, 0.08, 0.04); CLOCK.add(h1); const h2 = box(0.03, 0.24, 0.02, mat('#222')); h2.position.set(0, -0.11, 0.04); h2.rotation.z = 0.0; CLOCK.add(h2); } CLOCK.position.set(BX + 1.9, 2.2, -2.9); CLOCK.children[1].rotation.z = Math.PI * 2 / 3; CLOCK.children[1].position.set(0.07, -0.04, 0.04); S.add(CLOCK);

const LABELS = [benkyo, ban, katamaru, ...FUMAN, Q1, Q2, yomeru, chime, minaoshi, shukudai, eigo, hatena, yoru8, iwareru, senaka, jido, tenso];
const PEOPLE = [MAMA, PAPA, KID];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); sweatP.userData.set(0);
  TV.children[2].visible = true; TV.position.y = 0; PH.g.visible = false; PH.g.rotation.x = -0.9; PH.g.scale.setScalar(1); TEST.visible = false; TEST.scale.setScalar(1); KTEST.visible = false; PEN.forEach(p => p.visible = false); BOOKS.forEach(b => b.visible = false);
  S.background.set('#efe6d6'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function mamaSofa(phone = true) { MAMA.visible = true; MAMA.position.set(0.35, 0.05, -1.75); poseSit(MAMA); MAMA.position.y = 0.05; MAMA.rotation.y = -0.1; if (phone) { MAMA.userData.arms[1].rotation.set(-1.2, 0, 0.15); PH.g.visible = true; PH.draw('feed', phoneScr('feed')); } }
function kidCushion(look = 0) { KID.visible = true; KID.position.set(-0.85, 0.22, -0.85); poseSit(KID); KID.position.y += 0.22; KID.rotation.y = Math.PI / 2 - 0.25 + look; KID.userData.arms[1].rotation.set(-1.2, 0, 0); KTEST.visible = true; KTEST.position.set(-0.5, LOWY + 0.005, -0.85); KTEST.rotation.set(-Math.PI / 2, 0, -Math.PI / 2 + 0.2); PEN[1].visible = true; PEN[1].position.set(-0.45, LOWY + 0.02, -0.75); PEN[1].rotation.y = 0.7; }
function testOn(k = 1) { TEST.visible = true; const y = LOWY + 0.005 + (1 - k) * 0.6; TEST.position.set(0.45, y, -0.8); TEST.rotation.set(-Math.PI / 2 + 0.35 * (1 - k), 0, 0.1); PEN[0].visible = k > 0.95; PEN[0].position.set(0.75, LOWY + 0.02, -0.7); PEN[0].rotation.y = 0.4; }
function hookCam(u = 0) { look(lerp(0.05, 0.0, u), 1.75, lerp(2.6, 2.4, u), -0.05, 1.72, -1.2, 50); }
function shot0(t) { // 0秒＝サムネ：ソファでスマホを持ったまま 勉強しなさい と言いかけたママの前に、子どもと同じテスト用紙と鉛筆がバンと置かれる
  reset(); lift(0); mamaSofa(); kidCushion();
  say(benkyo, t, -1, -0.05, 1.3, -0.7, 0.5);
  const on = t > TP; testOn(on ? easeOut(clamp((t - TP) / 0.12)) : 0); TEST.visible = on;
  if (on) { say(ban, t, TP, 0.5, 1.05, -0.45, 0.28); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; sparkA.init([[0.45, LOWY + 0.05, -0.8]], 0.4, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 隣で計算ドリルを開いていた子どもが、鉛筆を止めてママを見る。ママが固まる
  reset(); lift(120); mamaSofa(); testOn(1); const k = ease(clamp((t - 0.3) / 0.6)); kidCushion(-0.9 * k); KID.userData.head.rotation.y = -0.3 * k;
  if (t > d * 0.55) { say(katamaru, t, d * 0.55, 0.35, 2.05, -1.75, 0.3); sweatM.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(-0.6, -0.4, u), 1.5, lerp(1.9, 1.6, u), -0.1, 0.95, -1.2, 50);
  return S;
}
function sFuman(t, d) { // 子どもたちの不満から。自分はスマホなのに、勉強しなさい
  reset(); lift(120); mamaSofa(); kidCushion();
  FUMAN.forEach((l, i) => { const t0 = 0.2 + i * d * 0.4; if (t > t0) say(l, t, t0, -0.2, 2.25 - i * 0.38, -1.4, 0.85); });
  look(-0.2, 1.6, 2.9, -0.2, 1.3, -1.2, 50);
  return S;
}
function testing(t, pen = 0) { mamaSofa(false); MAMA.position.z = -1.55; MAMA.userData.arms[1].rotation.set(-1.0, 0, 0.1); MAMA.userData.head.rotation.x = 0.35; testOn(1); PEN[0].position.set(0.5, LOWY + 0.05, -0.75); PEN[0].rotation.y = 0.4 + Math.sin(t * pen * 12) * 0.2 * pen; }
function sQ1(t, d) { // 1問目。分数のわり算で、ママの鉛筆が止まる
  reset(); lift(120); testing(t, t < d * 0.45 ? 1 : 0); kidCushion();
  say(Q1, t, 0.2, 0.35, 2.0, -1.4, 0.7);
  if (t > d * 0.55) { sweatM.userData.set(1, t); say(katamaru, t, d * 0.55, 0.85, 1.85, -1.4, 0.26); }
  setHud('子どもと同じテスト', '1問目', 1);
  look(0.3, 1.75, 1.3, 0.3, 1.3, -1.3, 50);
  return S;
}
function sQ2(t, d) { // 2問目。漢字の書き取り。読めるのに、書けない
  reset(); lift(120); testing(t, 0.5); kidCushion();
  say(Q2, t, 0.2, 0.35, 2.0, -1.4, 0.7);
  if (t > d * 0.5) { Q2.visible = false; say(yomeru, t, d * 0.5, 0.35, 2.0, -1.4, 0.8); sweatM.userData.set(1, t); }
  setHud('子どもと同じテスト', '2問目', 1);
  look(0.3, 1.75, 1.3, 0.3, 1.3, -1.3, 50);
  return S;
}
function sQ3(t, d) { // 3問目。チャイムが鳴る。子どもはもう、見直しまで終わっている
  reset(); lift(120); testing(t, 0); kidCushion(); KID.userData.arms[1].rotation.set(0, 0, 0); KID.userData.arms[0].rotation.set(0, 0, 0);
  say(chime, t, 0.2, 0.0, 1.95, -1.4, 0.6);
  if (t > d * 0.45) { chime.visible = false; say(minaoshi, t, d * 0.45, -0.75, 1.5, -0.8, 0.6); sweatM.userData.set(1, t); }
  setHud('子どもと同じテスト', '3問目', 1);
  look(-0.2, 1.55, 2.5, -0.2, 1.25, -1.1, 50);
  return S;
}
function papaChair() { TV.children[2].visible = false; TV.position.y = 0.6; PAPA.visible = true; PAPA.position.set(1.7, 0.05, -0.85); poseSit(PAPA); PAPA.position.y = 0.05; PAPA.rotation.y = Math.PI / 2; }
function sDakeja(t, d) { // でも、テストが届いたのは、ママだけじゃなかった
  reset(); lift(120); papaChair(); PAPA.userData.arms[1].rotation.set(-0.9, 0, 0);
  const u = ease(clamp(t / d)); look(lerp(4.3, 4.1, u), 1.7, lerp(1.6, 1.2, u), 1.7, 1.45, -0.85, 50);
  return S;
}
function sPapa(t, d) { // テレビの前から 宿題やったか と聞くだけだったパパの前にも、英語の聞き取りの問題
  reset(); lift(120); papaChair();
  say(shukudai, t, 0.15, 1.75, 2.35, -0.9, 0.6);
  if (t > d * 0.5) { shukudai.visible = false; TEST.visible = true; TEST.position.set(2.2, 0.95, -0.85); TEST.rotation.set(0, -Math.PI / 2, 0); TEST.scale.setScalar(easeOut(clamp((t - d * 0.5) / 0.2))); say(eigo, t, d * 0.5, 1.75, 2.35, -0.9, 0.7); say(ban, t, d * 0.5, 2.3, 1.4, -0.4, 0.3); }
  look(4.1, 1.7, 1.2, 1.75, 1.45, -0.85, 50);
  return S;
}
function sKikenai(t, d) { // パパは、1問目の英語が、聞き取れない
  reset(); lift(120); papaChair(); PAPA.userData.arms[0].rotation.set(-2.6, 0, -0.4); sweatP.userData.set(1, t); TEST.visible = true; TEST.position.set(2.2, 0.95, -0.85); TEST.rotation.set(0, -Math.PI / 2, 0); TEST.scale.setScalar(1);
  if (t > d * 0.35) say(hatena, t, d * 0.35, 1.75, 2.35, -0.9, 0.45);
  look(4.1, 1.7, 1.2, 1.75, 1.45, -0.85, 50);
  return S;
}
function dinner(t, books = true) {
  S.background.set('#e8dcc8');
  [[MAMA, -0.5, -1.95, 0], [PAPA, 0.5, -1.95, 0], [KID, 0, -0.55, Math.PI]].forEach(([p, x, z, ry], i) => { p.visible = true; p.position.set(BX + x, 0, z); p.rotation.y = ry; poseSit(p); if (p === KID) p.position.y += 0.3; p.userData.arms.forEach(a => a.rotation.set(-1.15, 0, 0)); p.userData.head.rotation.x = 0.3; });
  if (books) BOOKS.forEach((b, i) => { b.visible = true; b.position.set(BX + [-0.5, 0.5, 0][i], 0.76, [-1.55, -1.55, -0.95][i]); });
}
function sYoru8(t, d) { // 次の日から、夜8時。ママもパパも、子どもと同じ机で、自分の本を開く
  reset(); lift(120); dinner(t, t > d * 0.4);
  if (t < d * 0.6) say(yoru8, t, 0.15, BX, 2.45, -2.4, 0.6);
  setHud('次の日から', '夜8時', 1);
  look(BX, 2.4, 1.6, BX, 1.0, -1.3, 50);
  return S;
}
function sIwareru(t, d) { // 子どもは、言われる前に、ドリルを開いている
  reset(); lift(120); dinner(t); KID.userData.head.rotation.x = 0.45;
  if (t > d * 0.35) say(iwareru, t, d * 0.35, BX, 1.85, -0.5, 0.7);
  look(BX + 0.2, 1.7, -2.9, BX, 1.0, -0.6, 50);
  return S;
}
function sKekka(t, d) { // 結果：テストを受けて、親から消えたのは 勉強しなさい の一言で、子どもに残ったのは、隣で鉛筆を動かす親の背中だった
  reset(); lift(120); dinner(t); KID.userData.head.rotation.x = 0.1;
  if (t > d * 0.62) say(senaka, t, d * 0.62, BX, 2.25, -2.0, 0.6);
  setTop('結果：子どもに残ったのは', '親の背中', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX + lerp(0.1, 0.2, u), 2.4, lerp(1.0, 1.4, u), BX, 1.0, -1.5, 50);
  return S;
}
function sJido(t, d) { // 勉強しなさい は、応援じゃなく、自分がもうやらなくていいはずの宿題を、子どもに転送しておく、自動返信だったのかもしれない
  reset(); lift(120); mamaSofa(); kidCushion();
  PH.g.rotation.x = 0.2; PH.g.scale.setScalar(1.6);
  say(benkyo, t, 0.1, 0.35, 2.0, -1.75, 0.55);
  if (t > d * 0.3) { benkyo.visible = false; say(tenso, t, d * 0.3, 0.35, 2.0, -1.75, 0.55); }
  if (t > d * 0.62) { tenso.visible = false; PH.draw('auto', phoneScr('auto')); say(jido, t, d * 0.66, 0.35, 2.0, -1.75, 0.55); }
  look(0.4, 1.5, 0.8, 0.35, 1.35, -1.75, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); mamaSofa(); kidCushion(-0.9); testOn(1); say(benkyo, t, -1, 0.35, 2.35, -1.75, 0.5); hookCam(0.6); return S; }

const NARR = { '隣': 'となり', '計算': 'けいさん', '開いていた': 'ひらいていた', '子ども': 'こども', '鉛筆': 'えんぴつ', '止めて': 'とめて', '見る': 'みる', '固まる': 'かたまる', '不満': 'ふまん', '自分': 'じぶん', '勉強': 'べんきょう', '1問目': 'いちもんめ', '分数': 'ぶんすう', '止まる': 'とまる', '2問目': 'にもんめ', '漢字': 'かんじ', '書き取り': 'かきとり', '読める': 'よめる', '書けない': 'かけない', '3問目': 'さんもんめ', '鳴る': 'なる', '見直し': 'みなおし', '終わって': 'おわって', '届いた': 'とどいた', '宿題': 'しゅくだい', '聞く': 'きく', '前': 'まえ', '英語': 'えいご', '聞き取り': 'ききとり', '問題': 'もんだい', '聞き取れない': 'ききとれない', '次の日': 'つぎのひ', '夜8時': 'よるはちじ', '同じ': 'おなじ', '机': 'つくえ', '本': 'ほん', '開く': 'ひらく', '言われる': 'いわれる', '開いている': 'ひらいている', '結果：': '結果、', '受けて': 'うけて', '親': 'おや', '消えた': 'きえた', '一言': 'ひとこと', '残った': 'のこった', '動かす': 'うごかす', '背中': 'せなか', '応援': 'おうえん', '転送': 'てんそう', '自動返信': 'じどうへんしん', '言われてた': 'いわれてた' };
const P = planTimes([
  ['隣で計算ドリルを<br>開いていた子どもが、', (t, d) => sKatamaru(t, 3 * d)],
  ['鉛筆を止めてママを見る。', (t, d) => sKatamaru(t + d, 3 * d)],
  ['ママが固まる。', (t, d) => sKatamaru(t + 2 * d, 3 * d)],
  ['子どもたちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['自分はスマホなのに、<br>勉強しなさい。', (t, d) => sFuman(t + d, 2 * d)],
  ['1問目。分数のわり算で、', (t, d) => sQ1(t, 2 * d)],
  ['ママの鉛筆が止まる。', (t, d) => sQ1(t + d, 2 * d)],
  ['2問目。漢字の書き取り。', (t, d) => sQ2(t, 2 * d)],
  ['読めるのに、書けない。', (t, d) => sQ2(t + d, 2 * d)],
  ['3問目。チャイムが鳴る。', (t, d) => sQ3(t, 2 * d)],
  ['子どもはもう、<br>見直しまで終わっている。', (t, d) => sQ3(t + d, 2 * d)],
  ['でも、テストが届いたのは、<br>ママだけじゃなかった。', sDakeja],
  ['テレビの前から 宿題やったか<br>と聞くだけだったパパの前にも、', (t, d) => sPapa(t, 2 * d)],
  ['英語の聞き取りの問題。', (t, d) => sPapa(t + d, 2 * d)],
  ['パパは、1問目の英語が、<br>聞き取れない。', sKikenai],
  ['次の日から、夜8時。', (t, d) => sYoru8(t, 2 * d)],
  ['ママもパパも、子どもと<br>同じ机で、自分の本を開く。', (t, d) => sYoru8(t + d, 2 * d)],
  ['子どもは、言われる前に、<br>ドリルを開いている。', sIwareru],
  ['結果：テストを受けて、<br>親から消えたのは', (t, d) => sKekka(t, 3 * d)],
  ['勉強しなさい の一言で、<br>子どもに残ったのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['隣で鉛筆を動かす<br>親の背中だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['勉強しなさい は、<br>応援じゃなく、', (t, d) => sJido(t, 4 * d)],
  ['自分がもうやらなくて<br>いいはずの宿題を、', (t, d) => sJido(t + d, 4 * d)],
  ['子どもに転送しておく、', (t, d) => sJido(t + 2 * d, 4 * d)],
  ['自動返信だったのかもしれない。', (t, d) => sJido(t + 3 * d, 4 * d)],
  ['子どものころ、<br>勉強しなさい 言われてた？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0783',
    v2: true,
    tt: 'main',
    hookLine: 'ソファでスマホを持ったまま 勉強しなさい と言いかけたママの前に、子どもと同じテスト用紙と鉛筆がバンと置かれる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '家族・子育て',
    title: 'もしも 勉強しなさい と言うママが、子どもと同じテストを受けたら？',
    titleHtml: 'もしも 勉強しなさい<br>と言うママが、<br>子どもと同じ<br>テストを受けたら？',
    mood: 'mystery', seed: 783, hits: [TP, P.at(5, 1.0), P.at(9)], risers: [P.at(11)], impacts: [P.at(9, 0.2), P.at(13, 0.2), P.at(20, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(6, 0.2), 'meter', 0.4], [P.at(8, 0.2), 'meter', 0.4], [P.at(9, 0.1), 'alarm'], [P.at(12, 1.2), 'poof'], [P.at(15, 0.3), 'bubble']],
    narr: NARR,
    ask: '子どものころ、勉強しなさい 言われてた？',
    caption: 'もしも 勉強しなさい と言うママが、子どもと同じテストを受けたら？\n\n隣で計算ドリルを開いていた子どもが、鉛筆を止めてママを見る。ママが固まる。\n子どもたちの不満から。自分はスマホなのに、勉強しなさい。\n1問目。分数のわり算で、ママの鉛筆が止まる。\n2問目。漢字の書き取り。読めるのに、書けない。\n3問目。チャイムが鳴る。子どもはもう、見直しまで終わっている。\nでも、テストが届いたのは、ママだけじゃなかった。\nテレビの前から 宿題やったか と聞くだけだったパパの前にも、英語の聞き取りの問題。\nパパは、1問目の英語が、聞き取れない。\n次の日から、夜8時。ママもパパも、子どもと同じ机で、自分の本を開く。\n子どもは、言われる前に、ドリルを開いている。\n\n結果：テストを受けて、親から消えたのは 勉強しなさい の一言で、子どもに残ったのは、隣で鉛筆を動かす親の背中だった。\n勉強しなさい は、応援じゃなく、自分がもうやらなくていいはずの宿題を、子どもに転送しておく、自動返信だったのかもしれない。\n\n子どものころ、勉強しなさい 言われてた？ コメントで教えて。\n\n※登場する人物・テストは架空です',
    hashtags: ['もしもラボ', 'もしも', '勉強しなさい', '子育て', '大人の本音'],
    endStats: [['消えたのは', '勉強しなさい', 'もしもの設定'], ['子どもに残ったのは', '親の背中', ''], ['勉強しなさい の正体', '自動返信', 'かもしれない']],
    sources: '※登場する人物・テストは架空です',
  },
});
