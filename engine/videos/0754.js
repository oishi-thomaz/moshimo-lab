import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeWoman, makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear, poseSit, makeMeetingRoom } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeDoc } from '../scenes/hanko.js';
import { makeZashiki, sitZ, makeJug } from '../scenes/zashiki.js';

// もしも日本から、学歴マウントが消えたら？（図星／大人の本音・台本 S156）
// 2026/11/30 ゆうと承認（投稿サーバーで ok）。飲み会で どこの大学？ と聞いて自分の大学の話を始めるおじさん（強い側）が痛い目を見る回。
// 後半で ママ友に夫の大学をそれとなく伝える妻 にも返す（男女どちらも）
// 数字は使わない（偏差値の札に数を書かない。1杯目〜3杯目・20年前 は筋の中の時間）。実在の大学名・校章・学校の建物は出さない
// 学歴が低い人・高い人のどちらも笑わない（叩くのは 学歴で人を見下すふるまい）。受験生を笑わない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#2a2228', ground: '#3a3438' }); hemi.intensity = 1.25;
const Z = makeZashiki(S, { x: 0, w: 7.4, d: 6, seats: 3 });
const SEATS = Z.userData.seats, TY = Z.userData.tableY;
const OJI = makeSuit({ old: true, bald: true, jacket: '#3a3f4e', glasses: true }); S.add(OJI); // 学歴マウントおじさん
const sweatO = makeSweat(); OJI.userData.head.add(sweatO);
const KOHAI = [makeSuit({ jacket: '#2e3442', tie: '#3a6ab2' }), makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), makeSuit({ jacket: '#56504a', tie: '#5a8a4a' })]; KOHAI.forEach(p => S.add(p));
const JUG = makeJug({ liquid: 'beer', h: 0.24 }); S.add(JUG);
const JUGS = [0, 1, 2].map(() => { const j = makeJug({ liquid: 'beer', h: 0.22 }); S.add(j); return j; });
const HENSA = label('偏差値', { w: 512, size: 120, color: '#fff', bg: 'rgba(58,90,170,.98)', sx: 0.7 }); S.add(HENSA);
const oreno = label('俺の大学ではさ…', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(oreno);
const sparkA = makeSparkles(90, 0.06, 0xfff2c0); S.add(sparkA.points); sparkA.init([[0, 1.58, -0.95]], 0.6, 0.6);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const doko = label('どこの大学？', { w: 768, size: 104, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(doko);
const kanpai = label('かんぱい！', { w: 640, size: 104, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(kanpai);
const shigoto = label('今の仕事の話', { w: 768, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.85 }); S.add(shigoto);
const MENU = makeDoc({ title: 'お品書き', rows: ['からあげ', '枝豆', 'だし巻き', '焼きおにぎり'], head: '#8a2a3a', w: 0.55, h: 0.75 }); ['580', '380', '480', '420'].forEach((v, i) => MENU.userData.fill(i, v + '円')); S.add(MENU);
const yomiage = label('からあげ…580円…', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(yomiage);
const unun = label('うんうん', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.6 }); S.add(unun);
const saigo = label('最後まで 聞く', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.85 }); S.add(saigo);

// ---------- B：ママ友のカフェ（x=60） ----------
const BX = 60;
room({ x: BX, w: 8, d: 6, h: 3.0, wall: '#f0e2cc', floor: '#b89a78' });
const CTABLE = makeTable({ w: 1.4, d: 0.8, h: 0.72, color: '#e8dcc8' }); CTABLE.position.set(BX, 0, -1.2); S.add(CTABLE);
const CUPS = [-0.4, 0.4].map(dx => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12), mat('#fbfbf6')); c.position.set(BX + dx, 0.8, -1.2); S.add(c); return c; });
const WIN = box(2.6, 1.4, 0.05, new THREE.MeshBasicMaterial({ color: '#bfe0f0' })); WIN.position.set(BX, 1.7, -2.92); S.add(WIN);
const TSUMA = makeWoman({ shirt: '#e8a0b0', hair: '#3a2620', pants: '#4a4f5e' }); S.add(TSUMA);
const MAMA = makeWoman({ shirt: '#9ac0d8', hair: '#5a3a2a', pants: '#3a3f4e' }); S.add(MAMA);
const sweatT = makeSweat(); TSUMA.userData.head.add(sweatT);
const otto = label('うちの夫の大学はね…', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(otto);
const kirifuda = label('切り札', { w: 512, size: 120, color: '#fff', bg: 'rgba(200,40,60,.98)', sx: 0.6 }); S.add(kirifuda);
const CARD = new THREE.Group(); { const c = box(0.36, 0.5, 0.01, mat('#fbfbf6')); CARD.add(c); const r = box(0.3, 0.44, 0.012, mat('#c8242c')); r.position.z = 0.002; CARD.add(r); } S.add(CARD);
const sparkB = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkB.points); sparkB.init([[BX - 0.25, 1.7, -1.5]], 0.4, 0.5);

// ---------- C：公園（x=90）：子どもの友だち ----------
const CX = 90;
flat(30, 20, '#8ab06a', CX, -2);
const SAND = flat(3, 2, '#e0cc98', CX + 0.8, -2.2);
const SLIDE = new THREE.Group(); { const s = box(0.5, 0.06, 2.0, mat('#e8603a')); s.position.set(0, 0.8, 0); s.rotation.x = 0.55; SLIDE.add(s); const l = box(0.5, 1.4, 0.1, mat('#3a7fd0')); l.position.set(0, 0.7, -0.95); SLIDE.add(l); } SLIDE.position.set(CX - 2.0, 0, -2.6); S.add(SLIDE);
const KIDS = [0, 1, 2].map(i => { const p = makeMan({ shirt: ['#f2c14e', '#6ac46a', '#e87a9a'][i], hair: '#2a211c', scale: 0.55 }); S.add(p); return p; });
const OYA = makeWoman({ shirt: '#c8b0e0', hair: '#3a2620', pants: '#4a4f5e' }); S.add(OYA);
const LIST = makeDoc({ title: 'お友だち', rows: ['○○くん', '△△ちゃん', '□□くん'], head: '#3a6ab2', w: 0.5, h: 0.6 }); ['親：?', '親：?', '親：?'].forEach((v, i) => LIST.userData.fill(i, v)); S.add(LIST);
const wakaranai = label('選び方が 分からない', { w: 1024, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.25 }); S.add(wakaranai);

// ---------- D：面接（x=120） ----------
const DX = 120;
const MR = makeMeetingRoom(); MR.position.set(DX, 0, 0); S.add(MR);
const MENSETSU = [makeSuit({ old: true, jacket: '#2a2e38' }), makeSuit({ woman: true, jacket: '#3a3f4e', hair: '#2a1a14' })]; MENSETSU.forEach(p => S.add(p));
const OUBO = makeSuit({ jacket: '#1e222c', tie: '#3a6ab2' }); S.add(OUBO);
const nanio = label('何をしてきましたか？', { w: 1000, size: 92, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.2 }); S.add(nanio);

// ---------- 結果・ひねり ----------
const nyushi = label('20年前の入試', { w: 768, size: 100, color: '#fff', bg: 'rgba(110,116,128,.96)', sx: 0.9 }); S.add(nyushi);
const raishu = label('来週の仕事', { w: 640, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.8 }); S.add(raishu);
const koshin = label('自慢の更新 なし', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.05 }); S.add(koshin);
const ID = new THREE.Group(); { const c = box(0.86, 0.54, 0.02, mat('#e8e0c8')); ID.add(c); const ph = box(0.24, 0.3, 0.025, mat('#9aa0aa')); ph.position.set(-0.24, 0.0, 0.002); ID.add(ph); } S.add(ID);
const IDLAB = label('学生証', { w: 384, size: 100, color: '#5a4a3a', sx: 0.36 }); IDLAB.material.depthTest = false; IDLAB.renderOrder = 8; S.add(IDLAB);
const IDOLD = label('20年前', { w: 384, size: 90, color: '#a03a2a', sx: 0.32 }); IDOLD.material.depthTest = false; IDOLD.renderOrder = 8; S.add(IDOLD);
const furui = label('古い身分証', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.85 }); S.add(furui);

const LABELS = [HENSA, oreno, katamaru, doko, kanpai, shigoto, yomiage, unun, saigo, otto, kirifuda, wakaranai, nanio, nyushi, raishu, koshin, IDLAB, IDOLD, furui];
const PEOPLE = [OJI, ...KOHAI, TSUMA, MAMA, ...KIDS, OYA, ...MENSETSU, OUBO];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); sparkB.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatT.userData.set(0);
  [JUG, ...JUGS].forEach(j => j.visible = false); MENU.visible = false; CARD.visible = false; LIST.visible = false; ID.visible = false; MR.userData.board.set([]);
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.3;
function party() {
  sitZ(OJI, SEATS[2]); sitZ(KOHAI[0], SEATS[0]); sitZ(KOHAI[1], SEATS[4]); sitZ(KOHAI[2], { x: SEATS[4].x + 0.75, z: -0.15, ry: -Math.PI / 2 });
  JUGS.forEach((j, i) => { j.visible = true; const s = [SEATS[0], SEATS[4], SEATS[5]][i]; j.position.set(s.x + 0.25, TY + 0.03, s.z * 0.3); });
}
function holdJug(p, j, k = 1) { p.userData.arms[1].rotation.set(-1.1 * k - 0.1, 0, 0.2); p.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.08); p.userData.arms[1].localToWorld(v); j.visible = true; j.position.copy(v); j.position.y -= 0.12; }
function partyCam(u = 0) { look(lerp(0.1, 0.0, u), lerp(2.0, 1.95, u), lerp(3.9, 3.5, u), 0.0, 1.35, -0.9, 50); }
function ojiCam(u = 0) { look(lerp(0.15, 0.05, u), 1.35, lerp(2.7, 2.4, u), 0.0, 0.8, -0.95, 50); }
function shot0(t) { // 0秒＝サムネ：飲み会で 俺の大学ではさ と言いかけたおじさんの頭の上から、偏差値 の札がパッと消える
  reset(); lift(0); party(); holdJug(OJI, JUG); OJI.userData.arms[0].rotation.set(-0.9, 0, -0.3);
  say(oreno, t, -1, 0.55, 0.75, 0.3, 0.9);
  if (t < TP) say(HENSA, t, -1, 0.0, 1.58, -0.95, 0.62);
  else { sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  partyCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // 話の続きが出てこないおじさんが、ジョッキを持ったまま固まる
  reset(); lift(120); party(); holdJug(OJI, JUG); OJI.userData.arms[0].rotation.set(-0.9, 0, -0.3); sweatO.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.45) say(katamaru, t, d * 0.45, 0.55, 1.55, -0.95, 0.34);
  ojiCam(ease(clamp(t / d)));
  return S;
}
function sFuman(t, d) { // 後輩たちの不満から。乾杯のあと、まず聞かれるのは どこの大学？
  reset(); lift(120); party(); const late = t > d * 0.45;
  if (!late) { [OJI, KOHAI[0], KOHAI[1]].forEach(p => p.userData.arms[1].rotation.set(-2.3, 0, 0.1)); say(kanpai, t, 0.2, 0.0, 0.75, 0.3, 0.7); }
  else { holdJug(OJI, JUG); OJI.userData.arms[0].rotation.set(-1.3, 0, 0.5); KOHAI[0].userData.head.rotation.x = 0.25; say(doko, t, d * 0.45, 0.0, 0.75, 0.3, 0.8); }
  partyCam(0.5);
  return S;
}
function sShigoto(t, d) { // 1杯目。おじさんが、大学の代わりに、今の仕事の話を始める
  reset(); lift(120); party(); holdJug(OJI, JUG, 0.6); OJI.userData.arms[0].rotation.set(-1.0 + Math.sin(t * 4) * 0.2, 0, -0.3);
  if (t > d * 0.3) say(shigoto, t, d * 0.3, 0.6, 1.45, -0.6, 0.6);
  setHud('学歴マウントのない飲み会', '1杯目', 1);
  ojiCam(0.3);
  return S;
}
function sMenu(t, d) { // 2杯目。話すことがなくなって、メニューを読み上げる
  reset(); lift(120); party(); OJI.userData.arms.forEach((a, i) => a.rotation.set(-1.2, 0, i ? 0.25 : -0.25)); OJI.userData.head.rotation.x = 0.3;
  OJI.updateMatrixWorld(); const v = new THREE.Vector3(0, 1.25, 0.5); OJI.localToWorld(v); MENU.visible = true; MENU.position.copy(v); MENU.rotation.set(-0.25, 0, 0);
  if (t > d * 0.35) say(yomiage, t, d * 0.35, 0.2, 1.6, -0.6, 0.75);
  setHud('学歴マウントのない飲み会', '2杯目', 1);
  ojiCam(0.5);
  return S;
}
function sUnun(t, d) { // 3杯目。高卒の後輩の話に、初めて最後までうなずく
  reset(); lift(120); party(); OJI.userData.head.rotation.y = 0.5; OJI.userData.head.rotation.x = 0.15 + Math.max(0, Math.sin(t * 5)) * 0.25;
  KOHAI[1].userData.arms[1].rotation.set(-1.0 + Math.sin(t * 4) * 0.25, 0, 0.3); KOHAI[1].userData.head.rotation.y = -0.4;
  say(unun, t, 0.3, 0.1, 1.5, -0.6, 0.45); if (t > d * 0.45) say(saigo, t, d * 0.45, 0.9, 1.65, -0.6, 0.6);
  setHud('学歴マウントのない飲み会', '3杯目', 1);
  look(0.6, 1.4, 2.8, 0.55, 0.8, -0.95, 50);
  return S;
}
function cafeCam(u = 0) { look(BX + lerp(0.2, 0.0, u), 1.6, lerp(3.2, 2.8, u), BX, 1.05, -1.2, 50); }
function cafe() { TSUMA.visible = true; TSUMA.position.set(BX - 0.55, 0.06, -1.75); poseSit(TSUMA); TSUMA.position.y += 0.06; MAMA.visible = true; MAMA.position.set(BX + 0.65, 0.06, -1.2); MAMA.rotation.y = -Math.PI / 2; poseSit(MAMA); MAMA.position.y += 0.06; }
function sKomatta(t, d) { // でも、困ったのは、おじさんだけじゃなかった
  reset(); lift(120); party(); sweatO.userData.set(1, t);
  const u = ease(clamp(t / d)); look(lerp(0.0, 0.0, u), lerp(1.95, 3.0, u), lerp(3.5, 5.8, u), 0.0, 1.0, -0.9, 50);
  return S;
}
function sMama(t, d) { // ママ友に、夫の大学をそれとなく伝えていた妻も、話の切り札をなくす
  reset(); lift(0); cafe(); TSUMA.userData.arms[1].rotation.set(-0.9 + Math.sin(t * 4) * 0.15, 0, 0.3);
  const k = clamp((t - d * 0.55) / 0.3);
  if (t < d * 0.55) { say(otto, t, 0.3, BX - 0.1, 2.1, -1.4, 0.95); CARD.visible = true; CARD.position.set(BX - 0.25, 1.7, -1.5); CARD.rotation.z = 0.15; say(kirifuda, t, 0.6, BX + 0.2, 1.55, -1.3, 0.42); }
  else { sparkB.set(clamp((t - d * 0.55) / 0.7)); sweatT.userData.set(1, t); TSUMA.userData.head.rotation.x = 0.25; }
  setHud('ママ友のお茶会', '学歴マウントなし', 1);
  cafeCam(ease(clamp(t / d)));
  return S;
}
function sKoen(t, d) { // 子どもの友だちを、親の大学で選んでいた家も、選び方が分からなくなる
  reset(); lift(120);
  KIDS.forEach((p, i) => { p.visible = true; const a = t * 1.2 + i * 2.1; p.position.set(CX + 0.8 + Math.cos(a) * 0.8, 0, -2.2 + Math.sin(a) * 0.6); p.rotation.y = -a; poseWalk(p, t * 8 + i, 1); });
  OYA.visible = true; OYA.position.set(CX - 0.7, 0, -0.9); OYA.rotation.y = 0.3; OYA.userData.arms.forEach((a, i) => a.rotation.set(-1.2, 0, i ? 0.25 : -0.25)); OYA.userData.head.rotation.x = 0.3;
  OYA.updateMatrixWorld(); const v = new THREE.Vector3(0, 1.15, 0.45); OYA.localToWorld(v); LIST.visible = true; LIST.position.copy(v); LIST.rotation.set(-0.3, 0.3, 0);
  if (t > d * 0.4) say(wakaranai, t, d * 0.4, CX - 0.2, 2.35, -1.2, 1.05);
  look(CX + 0.2, 1.8, 3.4, CX, 1.1, -1.4, 50);
  return S;
}
function sMensetsu(t, d) { // 面接では、大学の名前の代わりに、何をしてきたかだけを聞かれる
  reset(); lift(120); MR.userData.board.set(['何をしてきましたか？']);
  const se = MR.userData.seats; MENSETSU.forEach((p, i) => { const s = se[i * 2 + 1 === 3 ? 3 : i * 2 + 1]; p.visible = true; p.position.set(DX + [-1.3, 1.3][i], 0, 0.55); p.rotation.y = Math.PI; poseSit(p); });
  OUBO.visible = true; OUBO.position.set(DX + 0.0, 0, -1.75); poseSit(OUBO); OUBO.userData.arms[1].rotation.set(-0.8 + Math.sin(t * 4) * 0.15, 0, 0.2);
  look(DX + 0.3, 2.5, 3.4, DX + 0.2, 1.2, -1.6, 50);
  return S;
}
function sWadai(t, d) { // 飲み会の話題が、20年前の入試から、来週の仕事に変わる
  reset(); lift(120); party(); holdJug(OJI, JUG, 0.6); OJI.userData.arms[0].rotation.set(-1.0 + Math.sin(t * 4) * 0.2, 0, -0.3); KOHAI[0].userData.arms[1].rotation.set(-1.0, 0, 0.2);
  const sw = t > d * 0.5; say(nyushi, t, 0.2, -0.1, 1.7, -0.6, 0.75); if (sw) { nyushi.visible = false; say(raishu, t, d * 0.5, -0.1, 1.7, -0.6, 0.7); sparkA.set(clamp((t - d * 0.5) / 0.6)); }
  partyCam(0.6);
  return S;
}
function sKekka(t, d) { // 結果：学歴マウントが消えて、話せなくなったのは、20年前の1回の試験のあと、自慢を更新してこなかった人だった
  reset(); lift(120); party(); holdJug(OJI, JUG, 0.5); OJI.userData.head.rotation.x = 0.3; sweatO.userData.set(0.6, t);
  if (t > d * 0.55) say(koshin, t, d * 0.55, 0.0, 1.7, -0.6, 0.85);
  setTop('結果', '20年前で 止まっていた', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.1, 0.0, u), lerp(1.6, 1.9, u), lerp(2.9, 3.7, u), 0.0, 1.0, -0.9, 50);
  return S;
}
function sMibun(t, d) { // 学歴マウントは、自慢じゃなく、今の自分を見せずに済ませるための、古い身分証だったのかもしれない
  reset(); lift(160); party();
  const v = new THREE.Vector3(0, TY + 0.42, -0.35); ID.visible = true; ID.scale.setScalar(1.0); OJI.userData.head.rotation.x = 0.35; ID.position.copy(v); ID.rotation.set(-0.1, 0, 0.05);
  IDLAB.visible = true; IDLAB.position.set(v.x + 0.15, v.y + 0.12, v.z + 0.03); IDLAB.userData.size(0.34); IDOLD.visible = true; IDOLD.position.set(v.x + 0.15, v.y - 0.1, v.z + 0.03); IDOLD.userData.size(0.3);
  if (t > d * 0.5) say(furui, t, d * 0.5, 0.0, 1.62, -0.6, 0.5);
  look(0.05, 1.25, 1.9, 0.0, 0.95, -0.6, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); party(); holdJug(OJI, JUG); OJI.userData.arms[0].rotation.set(-0.9, 0, -0.3); say(oreno, t, -1, 0.55, 0.75, 0.3, 0.9); partyCam(0); return S; }

const NARR = { '話': 'はなし', '続き': 'つづき', '出てこない': 'でてこない', 'ジョッキ': 'じょっき', '持った': 'もった', '固まる': 'かたまる', '後輩たち': 'こうはいたち', '不満': 'ふまん', '乾杯': 'かんぱい', '聞かれる': 'きかれる', '大学': 'だいがく', '1杯目': 'いっぱいめ', '代わり': 'かわり', '今': 'いま', '仕事': 'しごと', '始める': 'はじめる', '2杯目': 'にはいめ', '話す': 'はなす', '読み上げる': 'よみあげる', '3杯目': 'さんばいめ', '高卒': 'こうそつ', '後輩': 'こうはい', '初めて': 'はじめて', '最後': 'さいご', '困った': 'こまった', 'ママ友': 'ママとも', '夫': 'おっと', '伝えていた': 'つたえていた', '妻': 'つま', '切り札': 'きりふだ', '子ども': 'こども', '友だち': 'ともだち', '親': 'おや', '選んでいた': 'えらんでいた', '家': 'いえ', '選び方': 'えらびかた', '分からなく': 'わからなく', '面接': 'めんせつ', '名前': 'なまえ', '何': 'なに', '飲み会': 'のみかい', '話題': 'わだい', '20年前': 'にじゅうねんまえ', '入試': 'にゅうし', '来週': 'らいしゅう', '変わる': 'かわる', '結果：': '結果、', '学歴': 'がくれき', '消えて': 'きえて', '話せなく': 'はなせなく', '1回': 'いっかい', '試験': 'しけん', '自慢': 'じまん', '更新': 'こうしん', '人': 'ひと', '自分': 'じぶん', '見せずに': 'みせずに', '済ませる': 'すませる', '古い': 'ふるい', '身分証': 'みぶんしょう', '初対面': 'しょたいめん' };
const P = planTimes([
  ['話の続きが出てこない<br>おじさんが、', (t, d) => sKatamaru(t, 2 * d)],
  ['ジョッキを持ったまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['後輩たちの不満から。<br>乾杯のあと、', (t, d) => sFuman(t, 2 * d)],
  ['まず聞かれるのは<br>どこの大学？', (t, d) => sFuman(t + d, 2 * d)],
  ['1杯目。おじさんが、<br>大学の代わりに、', (t, d) => sShigoto(t, 2 * d)],
  ['今の仕事の話を始める。', (t, d) => sShigoto(t + d, 2 * d)],
  ['2杯目。話すことがなくなって、<br>メニューを読み上げる。', sMenu],
  ['3杯目。高卒の後輩の話に、<br>初めて最後までうなずく。', sUnun],
  ['でも、困ったのは、<br>おじさんだけじゃなかった。', sKomatta],
  ['ママ友に、夫の大学を<br>それとなく伝えていた妻も、', (t, d) => sMama(t, 2 * d)],
  ['話の切り札をなくす。', (t, d) => sMama(t + d, 2 * d)],
  ['子どもの友だちを、<br>親の大学で選んでいた家も、', (t, d) => sKoen(t, 2 * d)],
  ['選び方が分からなくなる。', (t, d) => sKoen(t + d, 2 * d)],
  ['面接では、大学の名前の<br>代わりに、', (t, d) => sMensetsu(t, 2 * d)],
  ['何をしてきたかだけを<br>聞かれる。', (t, d) => sMensetsu(t + d, 2 * d)],
  ['飲み会の話題が、<br>20年前の入試から、', (t, d) => sWadai(t, 2 * d)],
  ['来週の仕事に変わる。', (t, d) => sWadai(t + d, 2 * d)],
  ['結果：学歴マウントが消えて、<br>話せなくなったのは、', (t, d) => sKekka(t, 3 * d)],
  ['20年前の1回の試験のあと、', (t, d) => sKekka(t + d, 3 * d)],
  ['自慢を更新してこなかった<br>人だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['学歴マウントは、自慢じゃなく、', (t, d) => sMibun(t, 3 * d)],
  ['今の自分を見せずに<br>済ませるための、', (t, d) => sMibun(t + d, 3 * d)],
  ['古い身分証<br>だったのかもしれない。', (t, d) => sMibun(t + 2 * d, 3 * d)],
  ['初対面で、<br>大学を聞かれたことある？', sAsk],
], { shot0, endCard, start: 2.9, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0754',
    v2: true,
    tt: 'main',
    hookLine: '飲み会で 俺の大学ではさ と言いかけたおじさんの頭の上から、偏差値 の札がパッと消える。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも日本から、学歴マウントが消えたら？',
    titleHtml: 'もしも日本から、<br>学歴マウントが<br>消えたら？',
    mood: 'tension', seed: 754, hits: [TP, P.at(17), P.at(22)], risers: [P.at(8)], impacts: [P.at(10, 0.2), P.at(16, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.3), 'bubble'], [P.at(6, 0.3), 'bubble'], [P.at(7, 0.3), 'bubble'], [P.at(10, 0.1), 'poof'], [P.at(16, 0.1), 'whoosh']],
    narr: NARR,
    ask: '初対面で、大学を聞かれたことある？',
    caption: 'もしも日本から、学歴マウントが消えたら？\n\n話の続きが出てこないおじさんが、ジョッキを持ったまま固まる。\n後輩たちの不満から。乾杯のあと、まず聞かれるのは どこの大学？\n1杯目。おじさんが、大学の代わりに、今の仕事の話を始める。\n2杯目。話すことがなくなって、メニューを読み上げる。\n3杯目。高卒の後輩の話に、初めて最後までうなずく。\nでも、困ったのは、おじさんだけじゃなかった。\nママ友に、夫の大学をそれとなく伝えていた妻も、話の切り札をなくす。\n子どもの友だちを、親の大学で選んでいた家も、選び方が分からなくなる。\n面接では、大学の名前の代わりに、何をしてきたかだけを聞かれる。\n飲み会の話題が、20年前の入試から、来週の仕事に変わる。\n\n結果：学歴マウントが消えて、話せなくなったのは、20年前の1回の試験のあと、自慢を更新してこなかった人だった。\n学歴マウントは、自慢じゃなく、今の自分を見せずに済ませるための、古い身分証だったのかもしれない。\n\n初対面で、大学を聞かれたことある？ コメントで教えて。\n\n※登場する人物・大学は架空です',
    hashtags: ['もしもラボ', 'もしも', '学歴マウント', '学歴', '飲み会'],
    endStats: [['話せなくなった人', '自慢を更新しなかった人', 'もしもの結果'], ['飲み会の話題', '入試 → 来週の仕事', 'もしもの結果'], ['学歴マウントの正体', '古い身分証', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
