import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeDoc } from '../scenes/hanko.js';

// もしも町内から、見張りおばさんが消えたら？（社会の消えたら・台本 S196）
// 2026/12/07 ゆうと承認（投稿サーバーで ok）。ゴミの結び方・洗濯物・来客まで窓から見張って、回覧板に名前なしの注意を書くおばさんの窓が、パッとすりガラスに変わる回。
// 後半で 町内の当番を 忙しいから と全部断っている若い世帯 にも返す
// 数字は使わない（1か月・2週間は筋の中の数。町内会や近所トラブルの調査の数字は出さない）。実在の地名・マンション名・自治体のマークは出さない
// おばさんの年齢や見た目をばかにしない（叩くのは 見張って名前なしで注意するふるまい。最後は子どもに気づく人として描く）。若い夫婦は笑わない。子どもが転ぶ絵はけがのないもの

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#bcd8ee', ground: '#9aa088' }); hemi.intensity = 1.3;
const OBA = makeWoman({ shirt: '#9a7ab8', pants: '#4a4a5a', hair: '#6a5a50', scale: 0.95 }); S.add(OBA); const sweatO = makeSweat(); OBA.userData.head.add(sweatO);
const APRON = box(0.46, 0.6, 0.03, mat('#e8d8a8')); APRON.position.set(0, 1.0, 0.155); OBA.add(APRON);
const WIFE = makeWoman({ shirt: '#9ad0a8', pants: '#3a4a6a', hair: '#2a1e18' }); S.add(WIFE);
const HUS = makeMan({ shirt: '#6a8aa8', pants: '#2b3346', hair: '#1d1a19' }); S.add(HUS); const sweatH = makeSweat(); HUS.userData.head.add(sweatH);
const KID = makeMan({ shirt: '#e85a5a', pants: '#3a4a6a', hair: '#2a1e18', scale: 0.58 }); S.add(KID);
const PEN = box(0.025, 0.025, 0.18, mat('#d61e28')); OBA.userData.arms[1].add(PEN); PEN.position.set(0, -0.68, 0.1);
const sparkA = makeSparkles(70, 0.05, 0xffffff); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.4 }); S.add(pa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const musubi = label('ゴミの結び方まで', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(musubi);
const mirareteru = label('見られてる', { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.65 }); S.add(mirareteru);
const aite = label('お茶の 相手がいない', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.95 }); S.add(aite);
const ohayo = label('おはよう', { w: 640, size: 110, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.6 }); S.add(ohayo);
const isogashii = label('忙しいから', { w: 700, size: 104, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.7 }); S.add(isogashii);
const tsuku = label('トン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.38 }); S.add(tsuku);
const issho = label('当番を 一緒に回す', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.9 }); S.add(issho);
const daijobu = label('だいじょうぶ？', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.75 }); S.add(daijobu);
const kao = label('顔と名前を 知ってる', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.95 }); S.add(kao);
const kikkake = label('話しかける きっかけがない', { w: 1100, size: 86, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.05 }); S.add(kikkake);
const nozoki = label('のぞき穴', { w: 640, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(nozoki);

// ---------- A：おばさんの家（原点）。正面の壁は z=0、窓の奥が居間 ----------
flat(30, 20, '#8a9078', 0, 2);
const ROAD = flat(30, 3, '#8a8f99', 0, 3.5, -0.7);
const HOUSE = new THREE.Group(); {
  const wm = mat('#e8dcc8');
  const l = box(1.6, 3.0, 0.2, wm); l.position.set(-1.7, 1.5, 0); HOUSE.add(l);
  const r = box(1.6, 3.0, 0.2, wm); r.position.set(1.7, 1.5, 0); HOUSE.add(r);
  const top = box(1.8, 1.1, 0.2, wm); top.position.set(0, 2.45, 0); HOUSE.add(top);
  const bot = box(1.8, 0.9, 0.2, wm); bot.position.set(0, 0.45, 0); HOUSE.add(bot);
  const roof = box(5.4, 0.25, 4.2, mat('#6a4a3a')); roof.position.set(0, 3.1, -1.9); HOUSE.add(roof);
  const back = box(5, 3, 0.2, mat('#d8ccb8')); back.position.set(0, 1.5, -3.8); HOUSE.add(back);
  for (const s of [-1, 1]) { const w = box(0.2, 3, 3.8, mat('#d8ccb8')); w.position.set(s * 2.5, 1.5, -1.9); HOUSE.add(w); }
  const fl = box(5, 0.05, 3.8, mat('#b48a5e')); fl.position.set(0, 0.02, -1.9); HOUSE.add(fl);
  const fr = mat('#f4f4f2'); for (const [w, h, x, y] of [[1.9, 0.08, 0, 1.9], [1.9, 0.08, 0, 0.9], [0.08, 1.0, -0.95, 1.4], [0.08, 1.0, 0.95, 1.4]]) { const b = box(w, h, 0.26, fr); b.position.set(x, y, 0); HOUSE.add(b); }
} S.add(HOUSE);
const GLASS = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.0), new THREE.MeshLambertMaterial({ color: '#cfe6f8', transparent: true, opacity: 0.18, depthWrite: false })); GLASS.position.set(0, 1.4, 0.06); GLASS.renderOrder = 3; S.add(GLASS);
const CURT = [-1, 1].map(s => { const c = box(0.5, 1.0, 0.04, mat('#e8a0a0')); c.position.set(s * 0.62, 1.4, -0.15); S.add(c); return c; });
function frost(k) { GLASS.material.opacity = lerp(0.18, 0.72, k); GLASS.material.color.set(new THREE.Color('#cfe6f8').lerp(new THREE.Color('#f2f4f6'), k)); }
const KAIRAN = makeDoc({ title: '回覧板', rows: ['ゴミの出し方', 'ネット', '注意'], head: '#3a6aa8', w: 0.5, h: 0.62 }); S.add(KAIRAN);
const LTBL = makeTable({ w: 1.2, d: 0.7, h: 0.7, color: '#a8784a' }); LTBL.position.set(0, 0, -1.6); S.add(LTBL);
const CUPS = [0, 1].map(i => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12), mat('#7a9a6a')); S.add(c); return c; });

// ---------- B：ゴミ置き場（x=50） ----------
const BX = 50;
flat(30, 20, '#8a9078', BX, 0);
const FENCE = box(3.2, 1.4, 0.1, mat('#b8bec6')); FENCE.position.set(BX, 0.7, -1.6); S.add(FENCE);
const BAGS = []; for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshLambertMaterial({ color: '#f2f4f6', transparent: true, opacity: 0.92 })); b.scale.set(1, 0.85, 1); b.position.set(BX - 0.9 + (i % 4) * 0.55, 0.24 + Math.floor(i / 4) * 0.35, -1.1 + (i % 2) * 0.2); S.add(b); BAGS.push(b); }
const NET = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.6, 14, 8), new THREE.MeshBasicMaterial({ color: '#3a7ad0', wireframe: true, transparent: true, opacity: 0.85 })); NET.rotation.x = -Math.PI / 2 + 0.25; S.add(NET);
const NOTICE = makeDoc({ title: '注意！', rows: ['結び方', 'ルール'], head: '#d61e28', w: 0.55, h: 0.7 }); NOTICE.position.set(BX + 0.9, 1.0, -1.53); S.add(NOTICE);
const SIGNG = label('ゴミ置き場', { w: 640, size: 100, color: '#fff', bg: 'rgba(60,110,80,.97)', sx: 0.65 }); S.add(SIGNG);

// ---------- C：若い世帯の玄関（x=100） ----------
const CX = 100;
flat(30, 20, '#8a9078', CX, 0);
const FRONT = box(4, 3, 0.2, mat('#f2efe6')); FRONT.position.set(CX, 1.5, -1.8); S.add(FRONT);
const DOOR = box(1.0, 2.1, 0.08, mat('#8a6a4a')); DOOR.position.set(CX, 1.05, -1.68); S.add(DOOR);
const FUDA = new THREE.Group(); { const b = box(0.36, 0.5, 0.03, mat('#f4e8c0')); FUDA.add(b); } S.add(FUDA);
const FUDAL = label('ゴミ当番', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(244,232,192,.98)', sx: 0.42 }); FUDAL.material.depthTest = true; S.add(FUDAL);
const ROTA = makeDoc({ title: '当番の順番', rows: ['1週目', '2週目', '3週目'], head: '#3a8a6a', w: 0.7, h: 0.9 }); S.add(ROTA);

// ---------- D：雪の朝（x=150） ----------
const DX = 150;
flat(30, 20, '#f4f6f8', DX, 0, -0.75);
const SNOWH = box(5, 3, 0.2, mat('#e8dcc8')); SNOWH.position.set(DX, 1.5, -2.6); S.add(SNOWH);
const SNOWR = box(5.4, 0.3, 1.0, mat('#ffffff')); SNOWR.position.set(DX, 3.1, -2.5); S.add(SNOWR);
const FLAKES = []; for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); f.userData.o = [(i * 0.618 % 1 - 0.5) * 5, (i * 0.37 % 1) * 3.5, (i * 0.13 % 1 - 0.5) * 3]; S.add(f); FLAKES.push(f); }
function snow(t, on) { FLAKES.forEach((f, i) => { f.visible = on; const [x, y, z] = f.userData.o; f.position.set(DX + x + Math.sin(t + i) * 0.1, (y - t * 0.4 % 3.5 + 3.5) % 3.5, z); }); }

const LABELS = [pa, katamaru, musubi, mirareteru, aite, ohayo, isogashii, tsuku, issho, daijobu, kao, kikkake, nozoki, SIGNG, FUDAL];
const PEOPLE = [OBA, WIFE, HUS, KID];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); outside(); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatH.userData.set(0);
  frost(0); KAIRAN.visible = false; CUPS.forEach(c => c.visible = false); NET.visible = false; NOTICE.visible = true; NOTICE.scale.setScalar(1); FUDA.visible = false; ROTA.visible = false; snow(0, false); PEN.visible = false;
  CURT.forEach((c, i) => c.position.x = (i ? 1 : -1) * 0.62);
  S.background.set('#bcd8ee'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function obaWindow(t) { OBA.visible = true; OBA.position.set(0.1, 0, -0.35); OBA.rotation.y = 0; OBA.userData.arms[0].rotation.set(-1.3, 0, -0.3); OBA.userData.head.rotation.y = Math.sin(t * 2) * 0.15; CURT[0].position.x = -0.42; }
function hookCam(u = 0) { look(lerp(0.1, 0.05, u), 1.6, lerp(2.6, 2.4, u), 0.0, 1.62, -0.3, 50); }
function shot0(t) { // 0秒＝サムネ：カーテンのすきまから外をのぞいていたおばさんの窓が、パッと すりガラス に変わる
  reset(); lift(0); obaWindow(t);
  const on = t > TP; frost(on ? easeOut(clamp((t - TP) / 0.12)) : 0);
  if (on) { say(pa, t, TP, -0.35, 1.75, 0.3, 0.3); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; sparkA.init([[0, 1.4, 0.2]], 0.6, 0.6); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function obaTable() { OBA.visible = true; OBA.position.set(0, 0, -2.2); poseSit(OBA); OBA.rotation.y = 0; OBA.userData.arms[1].rotation.set(-1.25, 0, 0.1); OBA.userData.arms[0].rotation.set(-1.1, 0, -0.1); PEN.visible = true; KAIRAN.visible = true; KAIRAN.position.set(0.05, LTBL.userData.topY + 0.01, -1.5); KAIRAN.rotation.set(-Math.PI / 2 + 0.3, 0, 0); }
function inside() { CURT.forEach(c => c.visible = false); HOUSE.children.forEach(c => { if (Math.abs(c.position.z) < 0.01) c.visible = false; }); GLASS.visible = false; }
function outside() { CURT.forEach(c => c.visible = true); HOUSE.children.forEach(c => c.visible = true); GLASS.visible = true; }
function sKatamaru(t, d) { // 回覧板に赤ペンで注意を書きかけていたおばさんが、ペンを持ったまま固まる
  reset(); lift(120); inside(); frost(1); obaTable();
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, 0.0, 2.15, -2.2, 0.28); sweatO.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(0.5, 0.35, u), 1.7, lerp(0.2, -0.1, u), 0.0, 1.15, -2.0, 50);
  return S;
}
function couple(x, z, ry = 0) { WIFE.visible = true; WIFE.position.set(x - 0.4, 0, z); WIFE.rotation.y = ry; HUS.visible = true; HUS.position.set(x + 0.4, 0, z); HUS.rotation.y = ry; }
function sFuman(t, d) { // 越してきた家の不満から。ゴミの結び方まで、見られてる
  reset(); lift(120); outside(); couple(BX - 0.2, -0.2, 0.2); WIFE.userData.arms[1].rotation.set(-0.8, 0, 0);
  SIGNG.visible = true; SIGNG.position.set(BX - 1.35, 1.6, -1.5); SIGNG.userData.size(0.45);
  if (t > d * 0.3) say(musubi, t, d * 0.3, BX - 0.2, 2.4, -0.3, 0.75);
  if (t > d * 0.65) say(mirareteru, t, d * 0.65, BX - 0.2, 2.0, -0.2, 0.5);
  look(BX, 1.7, 4.4, BX - 0.1, 1.45, -0.6, 50);
  return S;
}
function sDay1(t, d) { // 1日目。ゴミ置き場から、名前なしの注意の張り紙が消える
  reset(); lift(120); const k = clamp((t - d * 0.4) / 0.4); NOTICE.scale.setScalar(Math.max(0.001, 1 - k)); if (k > 0) { sparkA.init([[BX + 0.9, 1.0, -1.45]], 0.4, 0.5); sparkA.set(clamp((t - d * 0.4) / 0.8)); }
  SIGNG.visible = true; SIGNG.position.set(BX - 1.35, 1.6, -1.5); SIGNG.userData.size(0.45);
  setHud('見張りおばさんが消えた', '1日目', 1);
  look(BX + 0.4, 1.4, 1.6, BX + 0.6, 1.0, -1.4, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。おばさんが、窓の前で、お茶を飲む相手がいない
  reset(); lift(120); inside(); OBA.visible = true; OBA.position.set(-0.35, 0, -2.2); poseSit(OBA); OBA.userData.arms[1].rotation.set(-1.1, 0, 0); OBA.userData.head.rotation.y = 0.4;
  CUPS.forEach((c, i) => { c.visible = true; c.position.set(-0.3 + i * 0.6, LTBL.userData.topY + 0.05, -1.65); });
  if (t > d * 0.4) say(aite, t, d * 0.4, 0.0, 2.25, -2.0, 0.85);
  setHud('見張りおばさんが消えた', '1週間後', 1);
  look(0.0, 1.75, 0.6, 0.0, 1.3, -2.0, 50);
  return S;
}
function sWeek2(t, d) { // 2週間後。おばさんが初めて、ゴミ置き場で、おはよう と言う
  reset(); lift(120); OBA.visible = true; OBA.position.set(BX - 0.7, 0, -0.3); OBA.rotation.y = 1.0; OBA.userData.arms[1].rotation.set(-0.5, 0, 0.6); WIFE.visible = true; WIFE.position.set(BX + 0.6, 0, -0.4); WIFE.rotation.y = -1.0; WIFE.userData.arms[1].rotation.set(-0.6, 0, 0);
  if (t > d * 0.35) say(ohayo, t, d * 0.35, BX - 0.6, 2.25, -0.3, 0.5);
  setHud('見張りおばさんが消えた', '2週間後', 1);
  look(BX, 1.7, 4.5, BX, 1.5, -0.4, 50);
  return S;
}
function sDakeja(t, d) { // でも、消えたのは、おばさんの見張りだけじゃなかった
  reset(); lift(120); const u = ease(clamp(t / d)); look(CX, 1.5, lerp(4.4, 3.0, u), CX, 1.3, -1.7, 50);
  return S;
}
function sFuda(t, d) { // 当番を 忙しいから と全部断っていた若い世帯の玄関に、ゴミ当番の札が届く
  reset(); lift(120); couple(CX, -0.9, 0); HUS.userData.arms[1].rotation.set(-0.3, 0, 0.9);
  if (t < d * 0.5) say(isogashii, t, 0.15, CX + 0.4, 2.35, -0.9, 0.6);
  else { const k = easeOut(clamp((t - d * 0.5) / 0.3)); FUDA.visible = true; FUDA.position.set(CX - 0.3, lerp(3.2, 1.55, k), -1.6); FUDAL.visible = true; FUDAL.position.set(CX - 0.3, lerp(3.2, 1.55, k), -1.55); FUDAL.userData.size(0.4); if (k >= 1) { say(tsuku, t, d * 0.5 + 0.3, CX + 0.1, 2.0, -1.4, 0.3); sweatH.userData.set(1, t); } }
  look(CX, 1.55, 3.3, CX, 1.4, -1.2, 50);
  return S;
}
function sNet(t, d) { // 若い夫婦が初めて、ゴミ置き場のネットを自分たちでかける
  reset(); lift(120); NOTICE.visible = false; couple(BX, -0.0, Math.PI); WIFE.position.x = BX - 0.9; HUS.position.x = BX + 0.9; WIFE.rotation.y = HUS.rotation.y = Math.PI; [WIFE, HUS].forEach(p => p.userData.arms.forEach(a => a.rotation.set(-1.3, 0, 0)));
  const k = ease(clamp((t - 0.3) / (d * 0.6))); NET.visible = true; NET.position.set(BX, lerp(1.5, 0.7, k), lerp(-0.2, -0.9, k));
  SIGNG.visible = true; SIGNG.position.set(BX - 1.35, 1.6, -1.5); SIGNG.userData.size(0.45);
  look(BX, 2.3, 4.2, BX, 1.1, -0.7, 50);
  return S;
}
function sMonth(t, d) { // 1か月後。おばさんは、見張る代わりに、当番の順番を一緒に回す
  reset(); lift(120); NOTICE.visible = false; NET.visible = true; NET.position.set(BX, 0.7, -0.9); OBA.visible = true; OBA.position.set(BX - 0.5, 0, 0.2); OBA.rotation.y = 0.4; WIFE.visible = true; WIFE.position.set(BX + 0.5, 0, 0.2); WIFE.rotation.y = -0.4;
  ROTA.visible = true; ROTA.position.set(BX, 1.65, 0.45); ROTA.rotation.set(0, 0, 0); OBA.userData.arms[1].rotation.set(-1.2, 0, -0.4); WIFE.userData.arms[0].rotation.set(-1.2, 0, 0.4);
  ['おばさん', '若い夫婦', 'となり'].forEach((s, i) => ROTA.userData.fill(i, t > d * 0.3 + i * 0.4 ? s : ''));
  if (t > d * 0.55) say(issho, t, d * 0.55, BX, 2.4, 0.1, 0.75);
  setHud('見張りおばさんが消えた', '1か月後', 1);
  look(BX, 1.7, 4.4, BX, 1.6, 0.0, 50);
  return S;
}
function sYuki(t, d) { // 雪の朝。転んだ子どもに最初に気づいて声をかけたのは、おばさんだった
  reset(); lift(120); S.background.set('#dfe6ee'); hemi.intensity = 1.4; snow(t, true);
  KID.visible = true; KID.position.set(DX + 0.3, -0.25, -0.4); poseSit(KID); KID.position.y = -0.24 * 0.58 - 0.1; KID.rotation.y = -0.5;
  const k = ease(clamp((t - d * 0.3) / (d * 0.3))); OBA.visible = true; OBA.position.set(DX - lerp(1.6, 0.4, k), 0, -0.6); OBA.rotation.y = 1.3; if (k < 1) poseWalk(OBA, t * 6, 0.6); else { OBA.rotation.x = 0.25; OBA.userData.arms[1].rotation.set(-1.0, 0, 0); }
  if (t > d * 0.55) say(daijobu, t, d * 0.55, DX - 0.4, 2.35, -0.6, 0.7);
  setHud('見張りおばさんが消えた', '雪の朝', 1);
  look(DX, 1.4, 3.0, DX, 1.0, -0.5, 50);
  return S;
}
function sKekka(t, d) { // 結果：見張りが消えて、町内に残ったのは、注意の張り紙じゃなく、顔と名前を知っているご近所だった
  reset(); lift(120); NOTICE.visible = false; NET.visible = true; NET.position.set(BX, 0.7, -0.9);
  [[OBA, -0.9, 0.3], [WIFE, 0, -0.1], [HUS, 0.9, 0.0]].forEach(([p, x, ry]) => { p.visible = true; p.position.set(BX + x, 0, 0.1); p.rotation.y = ry; p.userData.arms[1].rotation.set(-0.3 + Math.sin(t * 2 + x) * 0.1, 0, 0); }); KID.visible = true; KID.position.set(BX - 0.45, 0, 0.5); KID.rotation.y = 0.2;
  if (t > d * 0.62) say(kao, t, d * 0.62, BX, 2.4, 0.0, 0.85);
  setTop('結果：残ったのは', '顔と名前を知るご近所', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX, 1.7, lerp(4.8, 5.2, u), BX, 1.45, -0.2, 50);
  return S;
}
function sNozoki(t, d) { // 窓からの見張りは、意地悪じゃなく、話しかけるきっかけを持てない人が、外とつながるための、のぞき穴だったのかもしれない
  reset(); lift(120); obaWindow(t); OBA.userData.head.rotation.y = 0;
  if (t > d * 0.3) say(kikkake, t, d * 0.3, 0.0, 2.1, 0.3, 0.85);
  if (t > d * 0.66) { kikkake.visible = false; say(nozoki, t, d * 0.66, 0.0, 2.1, 0.3, 0.55); }
  look(0.1, 1.6, 3.2, 0.0, 1.6, -0.3, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); obaWindow(t); frost(1); say(pa, t, -1, -0.35, 1.75, 0.3, 0.3); hookCam(0.6); return S; }

const NARR = { '回覧板': 'かいらんばん', '赤ペン': 'あかぺん', '注意': 'ちゅうい', '書きかけていた': 'かきかけていた', '持った': 'もった', '固まる': 'かたまる', '越して': 'こして', '家': 'いえ', '不満': 'ふまん', '結び方': 'むすびかた', '見られてる': 'みられてる', '1日目': 'いちにちめ', '置き場': 'おきば', '名前': 'なまえ', '張り紙': 'はりがみ', '消える': 'きえる', '1週間後': 'いっしゅうかんご', '窓': 'まど', '前': 'まえ', '飲む': 'のむ', '相手': 'あいて', '2週間後': 'にしゅうかんご', '初めて': 'はじめて', '言う': 'いう', '消えた': 'きえた', '見張り': 'みはり', '当番': 'とうばん', '忙しい': 'いそがしい', '全部': 'ぜんぶ', '断っていた': 'ことわっていた', '若い': 'わかい', '世帯': 'せたい', '玄関': 'げんかん', '札': 'ふだ', '届く': 'とどく', '夫婦': 'ふうふ', '自分たち': 'じぶんたち', '1か月後': 'いっかげつご', '見張る': 'みはる', '代わり': 'かわり', '順番': 'じゅんばん', '一緒': 'いっしょ', '回す': 'まわす', '雪': 'ゆき', '朝': 'あさ', '転んだ': 'ころんだ', '子ども': 'こども', '最初': 'さいしょ', '気づいて': 'きづいて', '声': 'こえ', '結果：': '結果、', '町内': 'ちょうない', '残った': 'のこった', '顔': 'かお', '知っている': 'しっている', '近所': 'きんじょ', '意地悪': 'いじわる', '話しかける': 'はなしかける', '持てない': 'もてない', '人': 'ひと', '外': 'そと', '穴': 'あな', '見張ってる': 'みはってる' };
const P = planTimes([
  ['回覧板に赤ペンで<br>注意を書きかけていた', (t, d) => sKatamaru(t, 2 * d)],
  ['おばさんが、<br>ペンを持ったまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['越してきた家の不満から。', (t, d) => sFuman(t, 2 * d)],
  ['ゴミの結び方まで、見られてる。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。ゴミ置き場から、', (t, d) => sDay1(t, 2 * d)],
  ['名前なしの注意の<br>張り紙が消える。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。おばさんが、<br>窓の前で、', (t, d) => sWeek1(t, 2 * d)],
  ['お茶を飲む相手がいない。', (t, d) => sWeek1(t + d, 2 * d)],
  ['2週間後。おばさんが初めて、', (t, d) => sWeek2(t, 2 * d)],
  ['ゴミ置き場で、おはよう と言う。', (t, d) => sWeek2(t + d, 2 * d)],
  ['でも、消えたのは、<br>おばさんの見張りだけじゃなかった。', sDakeja],
  ['当番を 忙しいから と<br>全部断っていた若い世帯の', (t, d) => sFuda(t, 2 * d)],
  ['玄関に、ゴミ当番の札が届く。', (t, d) => sFuda(t + d, 2 * d)],
  ['若い夫婦が初めて、<br>ゴミ置き場のネットを', (t, d) => sNet(t, 2 * d)],
  ['自分たちでかける。', (t, d) => sNet(t + d, 2 * d)],
  ['1か月後。おばさんは、<br>見張る代わりに、', (t, d) => sMonth(t, 2 * d)],
  ['当番の順番を一緒に回す。', (t, d) => sMonth(t + d, 2 * d)],
  ['雪の朝。転んだ子どもに<br>最初に気づいて', (t, d) => sYuki(t, 2 * d)],
  ['声をかけたのは、<br>おばさんだった。', (t, d) => sYuki(t + d, 2 * d)],
  ['結果：見張りが消えて、<br>町内に残ったのは、', (t, d) => sKekka(t, 3 * d)],
  ['注意の張り紙じゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['顔と名前を知っている<br>ご近所だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['窓からの見張りは、<br>意地悪じゃなく、', (t, d) => sNozoki(t, 4 * d)],
  ['話しかけるきっかけを<br>持てない人が、', (t, d) => sNozoki(t + d, 4 * d)],
  ['外とつながるための、', (t, d) => sNozoki(t + 2 * d, 4 * d)],
  ['のぞき穴だったのかもしれない。', (t, d) => sNozoki(t + 3 * d, 4 * d)],
  ['ご近所に、見張ってる人いる？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0786',
    v2: true,
    tt: 'main',
    hookLine: 'カーテンのすきまから外をのぞいていたおばさんの窓が、パッと すりガラス に変わる。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも町内から、見張りおばさんが消えたら？',
    titleHtml: 'もしも町内から、<br>見張りおばさんが<br>消えたら？',
    mood: 'mystery', seed: 786, hits: [TP, P.at(5, 0.6), P.at(12, 0.8)], risers: [P.at(10)], impacts: [P.at(12, 0.8), P.at(18, 0.2), P.at(21, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(3, 0.3), 'alarm'], [P.at(5, 0.4), 'poof'], [P.at(9, 0.3), 'bubble'], [P.at(12, 0.6), 'whoosh'], [P.at(18, 0.3), 'bubble']],
    narr: NARR,
    ask: 'ご近所に、見張ってる人いる？',
    caption: 'もしも町内から、見張りおばさんが消えたら？\n\n回覧板に赤ペンで注意を書きかけていたおばさんが、ペンを持ったまま固まる。\n越してきた家の不満から。ゴミの結び方まで、見られてる。\n1日目。ゴミ置き場から、名前なしの注意の張り紙が消える。\n1週間後。おばさんが、窓の前で、お茶を飲む相手がいない。\n2週間後。おばさんが初めて、ゴミ置き場で、おはよう と言う。\nでも、消えたのは、おばさんの見張りだけじゃなかった。\n当番を 忙しいから と全部断っていた若い世帯の玄関に、ゴミ当番の札が届く。\n若い夫婦が初めて、ゴミ置き場のネットを自分たちでかける。\n1か月後。おばさんは、見張る代わりに、当番の順番を一緒に回す。\n雪の朝。転んだ子どもに最初に気づいて声をかけたのは、おばさんだった。\n\n結果：見張りが消えて、町内に残ったのは、注意の張り紙じゃなく、顔と名前を知っているご近所だった。\n窓からの見張りは、意地悪じゃなく、話しかけるきっかけを持てない人が、外とつながるための、のぞき穴だったのかもしれない。\n\nご近所に、見張ってる人いる？ コメントで教えて。\n\n※登場する人物・町は架空です',
    hashtags: ['もしもラボ', 'もしも', 'ご近所', '町内会', '社会の消えたら'],
    endStats: [['消えたのは', '見張りおばさん', 'もしもの設定'], ['残ったのは', '顔と名前を知るご近所', ''], ['見張り の正体', 'のぞき穴', 'かもしれない']],
    sources: '※登場する人物・町は架空です',
  },
});
