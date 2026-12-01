import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeMeetingRoom, makeDeskIsland, poseClear, poseSit, TABLE_Y } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしも喫煙所の部長が、タバコ代を1年ぜんぶ貯金したら？（お財布のもしも・台本 S163・作り直し 0717）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。0717 もしもタバコ代を、1年ぜんぶ貯金したら？ の冒頭を作り直し（plan/remake.md の19）。
// 会議のたびに 1本だけ と喫煙所へ消えて、1箱くらい安いもん と言う部長の手の箱が、チャリンと貯金箱に変わる回。後半で 吸わない部下 のコンビニ代にも返す
// 数字：600円・10分 は条件と筋の中の数（画面に 1日1箱600円なら（単純計算） と出す。店頭価格だとは言わない）
//   600×365＝219,000円、10年で2,190,000円＝約219万円（どれも単純計算）。喫煙率・健康の数字は使わない
// 実在の銘柄・パッケージ・ロゴは出さない（箱は無地）。吸う絵はかっこよく見せない（喫煙所は煙だけ。火のついたタバコは描かない）。コーヒーとお菓子の額は筋の中の話

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#c8d2dc', ground: '#8a8f99' }); hemi.intensity = 1.3;
const BUCHO = makeSuit({ old: true, bald: true, jacket: '#3a3f4e', tie: '#8a6a3a' }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const BUKA = [makeSuit({ woman: true, jacket: '#3a6a8a', hair: '#3a2620' }), makeSuit({ jacket: '#4a4a5a', tie: '#3a8a5a' }), makeSuit({ woman: true, jacket: '#5a4a5a', hair: '#2a1e18' })]; BUKA.forEach(p => S.add(p));
const sweatK = makeSweat(); BUKA[0].userData.head.add(sweatK);
const DOCS = BUKA.map(p => { const d = box(0.26, 0.34, 0.03, mat('#fbfaf5')); d.position.set(0, -0.62, 0.12); d.rotation.x = -0.4; p.userData.arms[1].add(d); return d; });
// 貯金箱（ぶた。0760 と同じ形）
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
const PIG_K = makePig('#a0c8f4'); S.add(PIG_K);
const COINS = []; for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 14), mat(i % 3 ? '#e8c040' : '#c8ccd4')); S.add(c); COINS.push(c); }
const PACK = box(0.09, 0.14, 0.05, mat('#f4f4f2')); S.add(PACK); // 無地の箱
const CUP = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.14, 12), mat('#f4f4f2')); c.position.y = 0.07; CUP.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.02, 12), mat('#7a5a3a')); l.position.y = 0.15; CUP.add(l); } S.add(CUP);
const SNACK = box(0.16, 0.1, 0.05, mat('#e8a03a')); S.add(SNACK);
const TICKETS = new THREE.Group(); for (let i = 0; i < 5; i++) { const c = box(0.1, 0.16, 0.01, mat(i % 2 ? '#f4e8a0' : '#f8f0c0')); c.position.x = i * 0.105; TICKETS.add(c); const h = box(0.1, 0.03, 0.012, mat('#c8242c')); h.position.set(i * 0.105, 0.05, 0); TICKETS.add(h); } S.add(TICKETS);
const sparkA = makeSparkles(90, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; } // 最初の1回だけ（毎コマ決め直すとチラつく）

// ---------- A：喫煙所（原点） ----------
flat(8, 6, '#9aa0a8', 0, -1);
const BACKA = box(8, 3.0, 0.15, mat('#d8dce2')); BACKA.position.set(0, 1.5, -3.2); S.add(BACKA);
const GLASS = [-1, 1].map(s => { const g = box(0.06, 2.4, 3.6, new THREE.MeshLambertMaterial({ color: '#cfe6f8', transparent: true, opacity: 0.35, depthWrite: false })); g.position.set(s * 2.6, 1.2, -1.4); S.add(g); return g; });
const ASH = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 10), mat('#8a8f99')); p.position.y = 0.45; ASH.add(p); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.12, 14), mat('#a8adb6')); t.position.y = 0.95; ASH.add(t); } ASH.position.set(-0.9, 0, -1.9); S.add(ASH);
const SMOKE = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshLambertMaterial({ color: '#e8eaee', transparent: true, opacity: 0.5, depthWrite: false })); S.add(m); SMOKE.push(m); }
function smoke(t, on = true) { SMOKE.forEach((m, i) => { m.visible = on; const u = ((t * 0.12 + i / 8) % 1); m.position.set(-0.9 + Math.sin(i * 2.1 + t * 0.5) * 0.35, 1.2 + u * 1.9, -1.9 + Math.cos(i * 1.7) * 0.3); m.scale.setScalar(0.6 + u * 1.3); m.material.opacity = 0.45 * (1 - u); }); }
const yasui = label('1箱くらい 安いもん', { w: 1000, size: 90, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(yasui);
const charin = label('チャリン', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.55 }); S.add(charin);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const SIGNA = label('喫煙所', { w: 512, size: 110, color: '#fff', bg: 'rgba(90,96,110,.97)', sx: 0.75 }); S.add(SIGNA);
const ippon = label('1本だけ', { w: 512, size: 110, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.7 }); S.add(ippon);
const kaisuu = label('回数券', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(kaisuu);

// ---------- B：会議室（x=50） ----------
const BX = 50;
const MR = makeMeetingRoom(); MR.position.x = BX; S.add(MR); MR.userData.board.set(['定例会議']);
const MSEATS = MR.userData.seats;
const tomaru = label('会議 10分ストップ', { w: 1000, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.2 }); S.add(tomaru);

// ---------- C：部長の机（x=100） ----------
const CX = 100;
room({ x: CX, w: 9, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(CX, 0, -1.2); S.add(DI);
const DESKY = TABLE_Y + 0.03;
const katate = label('片手で 持てない', { w: 900, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.05 }); S.add(katate);
const ryoute = label('両手で 出社', { w: 768, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.95 }); S.add(ryoute);
const onaji = label('同じくらいの 重さ', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.1 }); S.add(onaji);
const DOOR = box(1.0, 2.1, 0.08, mat('#b8a088')); DOOR.position.set(CX + 3.0, 1.05, -2.9); S.add(DOOR);

// ---------- D：単純計算（x=150） ----------
const DX = 150;
flat(30, 20, '#2c3446', DX, -2);
const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const BARS = [['1年', '#e8a0b8'], ['10年', '#ffd27a']].map(([n, c]) => { const b = box(1.0, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 512, size: 100, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.7 }); S.add(l); const v = label('', { w: 760, size: 100, color: c, stroke: 14, strokeColor: '#1a1a22', sx: 1.0 }); v.material.depthTest = false; v.renderOrder = 9; S.add(v); return { b, l, v }; });
const tanjun = label('1日1箱600円なら（単純計算）', { w: 1200, size: 86, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 1.55 }); S.add(tanjun);

const LABELS = [yasui, charin, katamaru, SIGNA, ippon, kaisuu, tomaru, katate, ryoute, onaji, tanjun, ...BARS.flatMap(x => [x.l, x.v])];
const PEOPLE = [BUCHO, ...BUKA];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatB.userData.set(0); sweatK.userData.set(0);
  [PIG, PIG_K, PACK, CUP, SNACK, TICKETS, ...COINS].forEach(o => o.visible = false); PIG.scale.setScalar(1); PIG_K.scale.setScalar(1); PIG.rotation.set(0, 0, 0);
  DOCS.forEach(d => d.visible = true); BARS.forEach(x => x.b.visible = false); smoke(0, false); S.background.set('#c8d2dc');
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function coinDrop(pig, t, t0, n = 1, s = 1) { for (let i = 0; i < n; i++) { const c = COINS[i + (pig === PIG_K ? 8 : 0)]; const u = clamp((t - t0 - i * 0.18) / 0.45); if (u <= 0 || u >= 1) continue; c.visible = true; c.position.set(pig.position.x, pig.position.y + (0.62 + (1 - u) * 0.8) * s, pig.position.z); c.rotation.set(Math.PI / 2, 0, u * 6); } }
function handPos(p, i = 1, off = [0, -0.66, 0.1]) { p.updateMatrixWorld(); const v = new THREE.Vector3(...off); p.userData.arms[i].localToWorld(v); return v; }
const TP = 0.35;
function kitsuen(t) { BUCHO.visible = true; BUCHO.position.set(0.15, 0, -1.4); BUCHO.rotation.y = -0.2; smoke(t); SIGNA.visible = true; SIGNA.position.set(1.4, 2.55, -3.05); SIGNA.scale.set(0.75 * SIGNA.userData.fit, 0.75 * SIGNA.userData.fit * SIGNA.userData.ar, 1); }
function hookCam(u = 0) { look(lerp(0.3, 0.25, u), 1.6, lerp(2.5, 2.3, u), 0.1, 2.05, -1.4, 50); }
function shot0(t) { // 0秒＝サムネ：喫煙所で 1箱くらい安いもん と言った部長の手の中で、タバコの箱がチャリンと貯金箱に変わる
  reset(); lift(0); kitsuen(t); BUCHO.userData.arms[1].rotation.set(-1.25, 0, 0.15);
  const v = handPos(BUCHO); const on = t > TP;
  say(yasui, t, -1, -0.15, 0.95, -1.0, 0.95);
  if (!on) { PACK.visible = true; PACK.position.set(v.x, v.y + 0.05, v.z); }
  else { PIG.visible = true; PIG.position.set(v.x, v.y - 0.12, v.z + 0.05); PIG.rotation.y = -Math.PI / 2 + 0.5; PIG.scale.setScalar(0.5 * easeOut(clamp((t - TP) / 0.25))); sparkA.init([[v.x, v.y + 0.15, v.z]], 0.35, 0.5); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(charin, t, TP, v.x + 0.15, v.y + 0.55, v.z, 0.42); coinDrop(PIG, t, TP + 0.1, 2, 0.5); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function buka(k = 1) { [[1.6, 0.2], [2.2, -0.3], [2.4, 0.5]].forEach(([x, z], i) => { const p = BUKA[i]; p.visible = true; p.position.set(lerp(x + 1.5, x, k), 0, z); p.rotation.y = -Math.PI / 2 - 0.3; p.userData.arms[1].rotation.set(-0.9, 0, 0); }); }
function sKatamaru(t, d) { // 部長を呼びに来た部下たちが、会議の資料を持ったまま固まる
  reset(); lift(120); kitsuen(t); BUCHO.userData.arms[1].rotation.set(-1.25, 0, 0.15); const v = handPos(BUCHO);
  PIG.visible = true; PIG.position.set(v.x, v.y - 0.12, v.z + 0.05); PIG.rotation.y = -Math.PI / 2 + 0.5; PIG.scale.setScalar(0.62);
  buka(ease(clamp(t / (d * 0.35)))); sweatK.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.5) say(katamaru, t, d * 0.5, 1.6, 2.2, 0.2, 0.34);
  const u = ease(clamp(t / d)); look(lerp(0.6, 0.4, u), 1.8, lerp(4.2, 3.9, u), 0.9, 1.3, -0.6, 50);
  return S;
}
function sTomaru(t, d) { // 部下たちの不満から。部長の 1本だけ のたびに、会議が10分止まる
  reset(); lift(150);
  if (t < d * 0.45) { kitsuen(t); BUCHO.userData.arms[1].rotation.set(-0.4, 0, 0); BUCHO.position.x = lerp(0.15, -0.3, clamp(t / (d * 0.4))); say(ippon, t, 0.15, -0.1, 2.25, -1.3, 0.65); look(0.4, 1.8, 3.4, 0.0, 1.4, -1.3, 50); }
  else {
    [[0, 0], [4, 1], [1, 2]].forEach(([i, k]) => { const q = MSEATS[i]; const p = BUKA[k]; p.visible = true; p.position.set(BX + q.x, 0, q.z); p.rotation.y = q.ry; poseSit(p); DOCS[k].visible = false; p.userData.head.rotation.x = 0.2; });
    say(tomaru, t, d * 0.5, BX + 0.6, 2.25, -1.2, 1.05);
    look(BX + 0.9, 2.2, 2.6, BX, 1.0, -1.0, 50);
  }
  return S;
}
function desk() { S.background.set('#e4e7ec'); }
function pigOnDesk(sc = 0.8, x = CX - 0.75) { PIG.visible = true; PIG.position.set(x, DESKY, -1.2 + 0.45); PIG.rotation.y = -Math.PI / 2 + 0.5; PIG.scale.setScalar(sc); }
function deskCam(u = 0) { look(CX - 0.45, lerp(2.4, 2.3, u), lerp(1.5, 1.3, u), CX - 0.75, 0.9, -0.8, 50); }
function sDay1(t, d) { // 1日目。部長の机の貯金箱に、1箱分のお金がチャリン
  reset(); lift(150); desk(); pigOnDesk(0.8); coinDrop(PIG, t, d * 0.3, 4, 0.8);
  if (t > d * 0.35) say(charin, t, d * 0.35, CX - 0.3, 1.95, -0.8, 0.5);
  setHud('タバコ代を貯金', '1日目', 1);
  deskCam(ease(clamp(t / d)));
  return S;
}
function sMonth1(t, d) { // 1か月後。貯金箱が、片手で持てないほど重くなる
  reset(); lift(150); desk(); BUCHO.visible = true; BUCHO.position.set(CX - 1.4, 0, -0.15); BUCHO.rotation.y = 0.9; BUCHO.userData.arms[0].rotation.set(-1.1, 0, 0); sweatB.userData.set(1, t);
  pigOnDesk(1.25); PIG.position.y = DESKY + Math.max(0, Math.sin(t * 9)) * 0.012;
  if (t > d * 0.4) say(katate, t, d * 0.4, CX - 0.95, 1.75, -0.9, 0.85);
  setHud('タバコ代を貯金', '1か月後', 1);
  look(CX + 0.5, 1.9, 2.3, CX - 1.0, 1.1, -0.6, 50);
  return S;
}
function sHalf(t, d) { // 半年後。部長が、貯金箱を両手で抱えて出社する
  reset(); lift(150); desk(); BUCHO.visible = true; const k = clamp(t / d); BUCHO.position.set(lerp(CX + 2.6, CX + 0.4, k), 0, lerp(-2.4, -0.2, k)); BUCHO.rotation.y = Math.atan2(-2.2, 2.2); poseWalk(BUCHO, t * 5, 0.6);
  BUCHO.userData.arms[0].rotation.set(-1.1, 0, -0.25); BUCHO.userData.arms[1].rotation.set(-1.1, 0, 0.25); sweatB.userData.set(1, t);
  const v = handPos(BUCHO, 0, [0.0, -0.6, 0.25]); const w = handPos(BUCHO, 1, [0.0, -0.6, 0.25]); PIG.visible = true; PIG.position.set((v.x + w.x) / 2, (v.y + w.y) / 2 - 0.15, (v.z + w.z) / 2); PIG.rotation.y = BUCHO.rotation.y - Math.PI / 2; PIG.scale.setScalar(1.5);
  if (t > d * 0.4) say(ryoute, t, d * 0.4, CX + 1.0, 2.35, -1.2, 0.9);
  setHud('タバコ代を貯金', '半年後', 1);
  look(CX - 1.2, 2.3, 3.6, CX + 1.0, 1.2, -1.0, 50);
  return S;
}
function sIkura(t, d) { // でも、1年でいくらになるのか
  reset(); lift(150); desk(); pigOnDesk(1.5); const u = ease(clamp(t / d));
  look(CX - 0.75 + lerp(0.6, 0.2, u), lerp(1.5, 1.3, u), lerp(0.9, 0.3, u), CX - 0.75, 1.0, -0.75, 50);
  return S;
}
const H2 = [219000, 2190000];
function bars(ks) { const sc = 0.9 / 219000; BARS.forEach((x, i) => { const k = ks[i] || 0; x.b.visible = k > 0; const h = Math.max(0.01, (i === 0 ? 0.5 : 1.9) * k); x.b.scale.y = h; x.b.position.set(DX - 0.9 + i * 1.8, h / 2, 0); x.l.visible = k > 0; x.l.position.set(DX - 0.9 + i * 1.8, h + 0.85, 0.3); x.l.userData.size(0.55); x.v.visible = k > 0.05; x.v.userData.set(i === 0 ? Math.round(219000 * k).toLocaleString('ja-JP') + '円' : '約' + Math.round(219 * k) + '万円'); x.v.position.set(DX - 0.9 + i * 1.8, h + 0.3, 0.3); x.v.userData.size(0.85); }); }
function dataCam(u = 0) { look(DX, lerp(1.9, 2.1, u), lerp(6.4, 6.8, u), DX, lerp(1.5, 1.7, u), 0, 50); }
function sNen(t, d) { // 1日1箱600円なら、1年で21万9,000円（単純計算）
  reset(); lift(400); S.background.set('#242a3a'); const k = easeOut(clamp((t - 0.3) / 1.2)); bars([k]);
  say(tanjun, t, 0.2, DX, 2.25, 0.3, 1.6);
  setTop('1日1箱600円・1年（単純計算）', Math.round(219000 * k).toLocaleString('ja-JP') + '円', fade(t, 0.3, d, 0.25), '#e8a0b8'); setHud('600円 × 365日', '単純計算', 1);
  dataCam(0);
  return S;
}
function sJuunen(t, d) { // 10年続けたら、約219万円（単純計算）
  reset(); lift(400); S.background.set('#242a3a'); const k = easeOut(clamp((t - 0.3) / 1.4)); bars([1, k]);
  say(tanjun, t, -1, DX, 2.25, 0.3, 1.6);
  setTop('10年続けたら（単純計算）', '約' + Math.round(219 * k) + '万円', fade(t, 0.3, d, 0.25), GOLD); setHud('219,000円 × 10年', '単純計算', 1);
  dataCam(ease(clamp(t / d)));
  return S;
}
function bukaDesk() { const s = DI.userData.seats[3]; const p = BUKA[0]; p.visible = true; p.position.set(CX + s.x, 0, -1.2 + s.z); p.rotation.y = s.ry; poseSit(p); DOCS[0].visible = false; p.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0)); return s; }
function sKonbini(t, d) { // 一方、吸わない部下たち。毎日のコンビニコーヒーとお菓子の分も、貯金箱にチャリン
  reset(); lift(150); desk(); const s = bukaDesk(); const x = CX + s.x, z = -0.62;
  CUP.visible = true; CUP.position.set(x - 0.3, DESKY, z); SNACK.visible = true; SNACK.position.set(x + 0.05, DESKY + 0.05, z + 0.05);
  if (t > d * 0.5) { PIG_K.visible = true; PIG_K.position.set(x + 0.35, DESKY, z - 0.05); PIG_K.rotation.y = -Math.PI / 2 - 0.5; PIG_K.scale.setScalar(0.8 * easeOut(clamp((t - d * 0.5) / 0.25))); coinDrop(PIG_K, t, d * 0.55, 4, 0.8); say(charin, t, d * 0.55, x + 0.4, 1.95, z, 0.5); }
  look(x - 1.3, 2.45, 0.7, x + 0.05, 0.85, z - 0.1, 50);
  return S;
}
function sNarabu(t, d) { // 1年後。部長と部下の貯金箱が、同じくらいの重さで机に並ぶ
  reset(); lift(150); desk(); pigOnDesk(1.5, CX - 0.45); PIG_K.visible = true; PIG_K.position.set(CX + 0.45, DESKY, -0.75); PIG_K.rotation.y = -Math.PI / 2 + 0.5; PIG_K.scale.setScalar(1.4);
  if (t > d * 0.4) say(onaji, t, d * 0.4, CX, 2.05, -0.9, 1.0);
  setHud('タバコ代を貯金', '1年後', 1);
  look(CX + 0.2, 2.0, 2.4, CX, 1.0, -0.8, 50);
  return S;
}
function sKekka(t, d) { // 結果：タバコ代を貯めたら、1年で残ったのは21万9,000円と、毎日のちょっとがいちばん高いという気づきだった
  reset(); lift(150); desk(); BUCHO.visible = true; BUCHO.position.set(CX - 1.5, 0, -0.1); BUCHO.rotation.y = 0.9; BUCHO.userData.head.rotation.x = 0.3; pigOnDesk(1.5);
  setTop('結果（単純計算）', '1年で 21万9,000円', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(CX + lerp(0.5, 0.7, u), 2.0, lerp(2.4, 2.8, u), CX - 1.0, 1.1, -0.6, 50);
  return S;
}
function sKaisuu(t, d) { // 部長の 1本だけ は、休けいじゃなく、毎日600円で買っていた、会議を抜けるための、回数券だったのかもしれない
  reset(); lift(150); kitsuen(t); BUCHO.userData.arms[1].rotation.set(-1.35, 0, 0.1); const v = handPos(BUCHO);
  say(ippon, t, 0.1, 0.05, 2.25, -1.3, 0.65);
  if (t > d * 0.33) { TICKETS.visible = true; TICKETS.position.set(v.x - 0.2, v.y + 0.05, v.z + 0.05); TICKETS.scale.setScalar(easeOut(clamp((t - d * 0.33) / 0.3))); }
  if (t > d * 0.68) say(kaisuu, t, d * 0.68, v.x + 0.1, v.y + 0.45, v.z + 0.1, 0.55);
  look(0.5, 1.75, 2.6, 0.1, 1.35, -1.3, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); kitsuen(t); BUCHO.userData.arms[1].rotation.set(-1.25, 0, 0.15); const v = handPos(BUCHO); PIG.visible = true; PIG.position.set(v.x, v.y - 0.12, v.z + 0.05); PIG.rotation.y = -Math.PI / 2 + 0.5; PIG.scale.setScalar(0.62); look(0.4, 1.7, 2.6, 0.1, 1.4, -1.3, 50); return S; }

const NARR = { '部長': 'ぶちょう', '呼び': 'よび', '来た': 'きた', '部下たち': 'ぶかたち', '会議': 'かいぎ', '資料': 'しりょう', '持った': 'もった', '固まる': 'かたまる', '不満': 'ふまん', '1本': 'いっぽん', '10分': 'じゅっぷん', '止まる': 'とまる', '1日目': 'いちにちめ', '机': 'つくえ', '貯金箱': 'ちょきんばこ', '1箱分': 'ひとはこぶん', '1か月後': 'いっかげつご', '片手': 'かたて', '持てない': 'もてない', '重く': 'おもく', '半年後': 'はんとしご', '両手': 'りょうて', '抱えて': 'かかえて', '出社': 'しゅっしゃ', '1年': 'いちねん', '1日1箱': 'いちにちひとはこ', '600円': 'ろっぴゃくえん', '21万9,000円': 'にじゅういちまんきゅうせんえん', '単純計算': 'たんじゅんけいさん', '10年': 'じゅうねん', '続けたら': 'つづけたら', '約219万円': 'やくにひゃくじゅうきゅうまんえん', '一方': 'いっぽう', '吸わない': 'すわない', '毎日': 'まいにち', '分': 'ぶん', '1年後': 'いちねんご', '同じ': 'おなじ', '重さ': 'おもさ', '並ぶ': 'ならぶ', '結果：': '結果、', 'タバコ代': 'たばこだい', '貯めたら': 'ためたら', '残った': 'のこった', '高い': 'たかい', '気づき': 'きづき', '休けい': 'きゅうけい', '買っていた': 'かっていた', '抜ける': 'ぬける', '回数券': 'かいすうけん', '使ってる': 'つかってる' };
const P = planTimes([
  ['部長を呼びに来た部下たちが、<br>会議の資料を持ったまま固まる。', sKatamaru],
  ['部下たちの不満から。<br>部長の 1本だけ のたびに、', (t, d) => sTomaru(t, 2 * d)],
  ['会議が10分止まる。', (t, d) => sTomaru(t + d, 2 * d)],
  ['1日目。部長の机の貯金箱に、<br>1箱分のお金がチャリン。', sDay1],
  ['1か月後。貯金箱が、<br>片手で持てないほど重くなる。', sMonth1],
  ['半年後。部長が、貯金箱を<br>両手で抱えて出社する。', sHalf],
  ['でも、1年でいくらになるのか。', sIkura],
  ['1日1箱600円なら、1年で<br>21万9,000円（単純計算）。', sNen],
  ['10年続けたら、<br>約219万円（単純計算）。', sJuunen],
  ['一方、吸わない部下たち。', (t, d) => sKonbini(t, 3 * d)],
  ['毎日のコンビニコーヒーと<br>お菓子の分も、', (t, d) => sKonbini(t + d, 3 * d)],
  ['貯金箱にチャリン。', (t, d) => sKonbini(t + 2 * d, 3 * d)],
  ['1年後。部長と部下の貯金箱が、<br>同じくらいの重さで机に並ぶ。', sNarabu],
  ['結果：タバコ代を貯めたら、<br>1年で残ったのは', (t, d) => sKekka(t, 3 * d)],
  ['21万9,000円と、<br>毎日のちょっとが', (t, d) => sKekka(t + d, 3 * d)],
  ['いちばん高いという<br>気づきだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['部長の 1本だけ は、<br>休けいじゃなく、', (t, d) => sKaisuu(t, 3 * d)],
  ['毎日600円で買っていた、', (t, d) => sKaisuu(t + d, 3 * d)],
  ['会議を抜けるための、<br>回数券だったのかもしれない。', (t, d) => sKaisuu(t + 2 * d, 3 * d)],
  ['1日いくら、<br>なんとなく使ってる？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0763',
    v2: true,
    tt: 'main',
    trial: true,
    remakeOf: '0717',
    hookLine: '喫煙所で 1箱くらい安いもん と言った部長の手の中で、タバコの箱がチャリンと貯金箱に変わる。',
    series: 'お財布のもしも',
    hookType: 'H2',
    cat: 'お金・経済',
    title: 'もしも喫煙所の部長が、タバコ代を1年ぜんぶ貯金したら？',
    titleHtml: 'もしも喫煙所の<br>部長が、タバコ代を<br>1年ぜんぶ<br>貯金したら？',
    mood: 'hopeful', seed: 763, hits: [TP, P.at(12), P.at(14)], risers: [P.at(6)], impacts: [P.at(7, 1.0), P.at(8, 1.0), P.at(14, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(2, 0.3), 'alarm'], [P.at(3, 0.5), 'bubble'], [P.at(4, 0.5), 'meter', 0.4], [P.at(5, 0.3), 'whoosh'], [P.at(11, 0.2), 'bubble']],
    narr: NARR,
    ask: '1日いくら、なんとなく使ってる？',
    caption: 'もしも喫煙所の部長が、タバコ代を1年ぜんぶ貯金したら？\n\n部長を呼びに来た部下たちが、会議の資料を持ったまま固まる。\n部下たちの不満から。部長の 1本だけ のたびに、会議が10分止まる。\n1日目。部長の机の貯金箱に、1箱分のお金がチャリン。\n1か月後。貯金箱が、片手で持てないほど重くなる。\n半年後。部長が、貯金箱を両手で抱えて出社する。\nでも、1年でいくらになるのか。\n1日1箱600円なら、1年で21万9,000円（単純計算）。\n10年続けたら、約219万円（単純計算）。\n一方、吸わない部下たち。毎日のコンビニコーヒーとお菓子の分も、貯金箱にチャリン。\n1年後。部長と部下の貯金箱が、同じくらいの重さで机に並ぶ。\n\n結果：タバコ代を貯めたら、1年で残ったのは21万9,000円と、毎日のちょっとがいちばん高いという気づきだった。\n部長の 1本だけ は、休けいじゃなく、毎日600円で買っていた、会議を抜けるための、回数券だったのかもしれない。\n\n1日いくら、なんとなく使ってる？ コメントで教えて。\n\n※登場する人物は架空です。金額は 1日1箱600円 とした単純計算（600円×365日＝219,000円、10年で2,190,000円）で、実際の店頭価格ではありません（定価は銘柄で違います）',
    hashtags: ['もしもラボ', 'もしも', 'タバコ代', '貯金', 'お財布のもしも'],
    endStats: [['1日1箱600円 × 365日', '21万9,000円', '単純計算'], ['10年続けたら', '約219万円', '単純計算'], ['1本だけ の正体', '会議を抜ける回数券', 'かもしれない']],
    sources: '※金額は 1日1箱600円 とした単純計算',
  },
});
