import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear } from '../scenes/office.js';
import { addKnees, setThighHeat, fitReset, poseWallSit, makeTimer, fmtMS, planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';

// もしも 運動はムリ と言う課長が、毎日2分 空気椅子をしたら？（人体の限界・台本 S175・作り直し 0652）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。0652 もしも毎日空気椅子を30日続けたら？ の冒頭を作り直し（plan/remake.md の21）。
// 走るのもジムもムリ と言う課長が、昼休みの会議室で空気椅子に。後半で 笑っていたのに30秒もたない若手 にも返す
// 数字（一次資料で確認・2026/12/05）：Edwards ほか 2023 British Journal of Sports Medicine 57:1317（doi:10.1136/bjsports-2022-106503）
//   270件のランダム化比較試験・15,827人のネットワークメタ分析。安静時の上の血圧：アイソメトリック（静的）運動 −8.24 mmHg、有酸素運動 −4.49 mmHg
//   下位の種類では、上の血圧を下げる1位が wall squat（空気椅子）（SUCRA 90.4%）
// 1日2分 は もしもの設定（研究のやり方そのものではない）。30秒・1週間・2週間は筋の中の描写。息は止めない・持病は医師に相談 を字幕に残す

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#dfe3ea', ground: '#7d8798' }); hemi.intensity = 1.3;
const KACHO = addKnees(makeSuit({ old: true, jacket: '#3a3f4e', tie: '#3a5a8a', glasses: true })); S.add(KACHO); const sweatK = makeSweat(); KACHO.userData.head.add(sweatK);
const WAKATE = addKnees(makeSuit({ jacket: '#4a4a5a', tie: '#c85a3a' })); S.add(WAKATE); const sweatW = makeSweat(); WAKATE.userData.head.add(sweatW);
const BUKA = [makeSuit({ woman: true, jacket: '#3a6a8a', hair: '#3a2620' }), makeSuit({ jacket: '#5a5a6a', tie: '#3a8a5a' }), makeSuit({ woman: true, jacket: '#6a4a5a', hair: '#2a1e18' })]; BUKA.forEach(p => S.add(p));
const BENTO = BUKA.map((p, i) => { const g = new THREE.Group(); const b = box(0.3, 0.08, 0.22, mat(['#c8242c', '#2a2a30', '#3a6aa8'][i])); g.add(b); const l = box(0.31, 0.03, 0.23, mat('#f4f0e4')); l.position.y = 0.05; g.add(l); g.position.set(0, -0.62, 0.16); p.userData.arms[1].add(g); return g; });
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：昼休みの会議室（原点）。壁は z=-2.0 の板（ドンと迫る） ----------
room({ x: 0, w: 9, d: 7, h: 3.2, wall: '#e6e9ee', floor: '#7d8798' });
const WALLP = box(3.0, 2.6, 0.16, mat('#f2efe8')); S.add(WALLP);
const BOARD = box(2.2, 1.0, 0.05, mat('#fbfcfd')); BOARD.position.set(-2.6, 1.9, -3.4); S.add(BOARD);
const TBL = makeTable({ w: 2.0, d: 0.9, color: '#c9a77a' }); TBL.position.set(2.4, 0, -1.2); S.add(TBL);
const TIMER = makeTimer({ w: 1.0, h: 0.42 }); S.add(TIMER);
const muri = label('運動はムリ', { w: 700, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.85 }); S.add(muri);
const don = label('ドン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(don);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const purupuru = label('ぷるぷる', { w: 600, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.65 }); S.add(purupuru);
const gym = label('走るのも ジムも ムリ', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.15 }); S.add(gym);
const isogashii = label('忙しいんだから', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.0 }); S.add(isogashii);
const moeru = label('30秒で 太ももが燃える', { w: 1000, size: 92, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.15 }); S.add(moeru);
const kabesagasu = label('会議の前に 壁で2分', { w: 1000, size: 92, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.1 }); S.add(kabesagasu);
const kuzureru = label('若手のほうが 先に崩れる', { w: 1100, size: 90, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.25 }); S.add(kuzureru);
const iki = label('息は止めない', { w: 800, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.9 }); S.add(iki);
const isha = label('血圧が高い人・持病がある人は 先に医師に相談', { w: 1500, size: 76, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.75 }); S.add(isha);
const tate = label('言いわけの盾', { w: 800, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.9 }); S.add(tate);
const SHIELD = new THREE.Group(); { const b = box(0.7, 0.95, 0.06, mat('#9aa0aa')); SHIELD.add(b); const r = box(0.76, 1.01, 0.04, mat('#6a707a')); r.position.z = -0.02; SHIELD.add(r); const l = label('運動はムリ', { w: 512, size: 90, color: '#c8242c', sx: 0.62 }); l.position.z = 0.05; SHIELD.add(l); } S.add(SHIELD);

// ---------- B：研究のまとめ（x=60） ----------
const FX = 60;
flat(30, 20, '#2c3446', FX, -2);
const BACKF = box(18, 10, 0.2, mat('#242a3a')); BACKF.position.set(FX, 5, -5); S.add(BACKF);
const PAPERS = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.2, 0.02), new THREE.MeshLambertMaterial({ color: '#f4f4f0' }), 270); PAPERS.frustumCulled = false; S.add(PAPERS);
const _m = new THREE.Matrix4();
function papers(k) { const n = Math.round(270 * clamp(k)); PAPERS.count = n; for (let i = 0; i < n; i++) { const c = i % 18, r = Math.floor(i / 18); _m.makeTranslation(FX - 1.7 + c * 0.2, 0.5 + r * 0.24, -1.0); PAPERS.setMatrixAt(i, _m); } PAPERS.instanceMatrix.needsUpdate = true; }
const study = label('2023年・270の研究・1万5,827人', { w: 1300, size: 82, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.7 }); S.add(study);
// 1位の台
const PODIUM = [[0, 1.0, '#e8c040'], [-1.1, 0.65, '#c8ccd4'], [1.1, 0.45, '#c8885a']].map(([x, h, c]) => { const b = box(1.0, h, 0.8, mat(c)); b.position.set(FX + 30 + x, h / 2, -1.0); S.add(b); return b; });
const CHAMP = addKnees(makeSuit({ old: true, jacket: '#3a3f4e', tie: '#3a5a8a', glasses: true })); S.add(CHAMP);
const CWALL = box(1.0, 1.6, 0.12, mat('#f2efe8')); CWALL.position.set(FX + 30, 1.0 + 0.8, -1.35); S.add(CWALL);
const ichii = label('上の血圧を下げる 1位：空気椅子', { w: 1300, size: 82, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.7 }); S.add(ichii);
// 棒グラフ（下向き。血圧が下がった量）
const GX = 120;
flat(30, 20, '#2c3446', GX, -2);
const BACKG = box(18, 10, 0.2, mat('#242a3a')); BACKG.position.set(GX, 5, -5); S.add(BACKG);
const BARS = [['じっと止まる運動', 8.24, '#ffd27a', -0.85], ['有酸素運動', 4.49, '#8ab0e8', 0.85]].map(([n, v, c, dx]) => { const b = box(1.0, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 760, size: 80, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.95 }); S.add(l); const val = label('', { w: 640, size: 110, color: c, stroke: 14, strokeColor: '#1a1a22', sx: 0.9 }); val.material.depthTest = false; val.renderOrder = 9; S.add(val); return { b, l, val, v, dx, c }; });
function setBar(i, k) { const B = BARS[i]; const h = Math.max(0.001, B.v * 0.15 * k); B.b.visible = k > 0.005; B.b.scale.y = h; B.b.position.set(GX + B.dx, h / 2, -0.5); B.l.visible = k > 0.005; B.l.position.set(GX + B.dx, h + 0.8, -0.3); B.l.userData.size(0.8); B.val.visible = k > 0.05; B.val.userData.set(i === 0 ? (k < 1 ? '−' + (8 * k).toFixed(0) : '約 −8') : (k < 1 ? '−' + (4.5 * k).toFixed(1) : '約 −4.5')); B.val.position.set(GX + B.dx, h + 0.35, -0.3); B.val.userData.size(0.75); }

const LABELS = [muri, don, katamaru, purupuru, gym, isogashii, moeru, kabesagasu, kuzureru, iki, isha, tate, study, ichii, ...BARS.flatMap(B => [B.l, B.val])];
const PEOPLE = [KACHO, WAKATE, CHAMP, ...BUKA];
function reset() {
  PEOPLE.forEach(p => { if (p.userData.knees) fitReset(p); else poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatK.userData.set(0); sweatW.userData.set(0);
  WALLP.position.set(0, 1.3, -1.6); TIMER.visible = false; SHIELD.visible = false; papers(0); BARS.forEach((B, i) => setBar(i, 0)); BENTO.forEach(b => b.visible = true);
  S.background.set('#dfe3ea'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
const WZ = -1.6; // 壁の前面 z = WZ + 0.08
// 空気椅子：背中を壁につけ、+z を向く
function wallSit(p, t, x, { k = 1, shake = 0, hot = 0, slide = 0 } = {}) { p.visible = true; p.position.set(x, 0, WZ + 0.08 + 0.17); p.rotation.set(0, 0, 0); poseWallSit(p, k, shake, t); setThighHeat(p, hot); p.position.y -= slide * 0.45; p.rotation.x = -slide * 0.12; }
function timer(x, s, col = '#7dff8a') { TIMER.visible = true; TIMER.position.set(x - 0.95, 1.45, WZ + 0.1); TIMER.userData.set(s, col); }
function bukaLine(k = 1, t = 0, look = 0) { [[1.3, -0.4], [1.9, -0.8], [2.2, -0.1]].forEach(([x, z], i) => { const p = BUKA[i]; p.visible = true; p.position.set(lerp(x + 1.6, x, k), 0, z); p.rotation.y = -Math.PI / 2 - 0.35; p.userData.arms[1].rotation.set(-0.95, 0, 0); p.userData.head.rotation.x = 0.15 * look; }); }
function hookCam(u = 0) { look(lerp(1.5, 1.3, u), 1.3, lerp(1.9, 1.7, u), -0.3, 1.75, WZ, 50); }
function shot0(t) { // 0秒＝サムネ：昼休みの会議室で 運動はムリ と言いかけた課長の背中に壁がドンと迫って、空気椅子の姿勢のまま 2:00 のタイマーが走り出す
  reset(); lift(0); const on = t > TP; const u = easeOut(clamp((t - TP) / 0.25));
  WALLP.position.z = lerp(WZ - 1.2, WZ, on ? u : 0);
  if (!on) { KACHO.visible = true; KACHO.position.set(0, 0, WZ + 0.25); KACHO.userData.arms[1].rotation.set(-0.6, 0, 0.3); }
  else { wallSit(KACHO, t, 0, { k: u, shake: 1, hot: 0.2 }); timer(0, fmtMS(120 - Math.max(0, t - TP - 0.3)), '#7dff8a'); TIMER.scale.setScalar(easeOut(clamp((t - TP) / 0.2))); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(don, t, TP, 0.55, 1.75, WZ + 0.3, 0.36); }
  say(muri, t, -1, 0.55, 1.0, WZ + 0.7, 0.6);
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 弁当を持った部下たちが、ぷるぷる震える課長の太ももを見て固まる
  reset(); lift(120); wallSit(KACHO, t + 3, 0, { shake: 1.5, hot: 0.35 }); timer(0, fmtMS(116 - t)); sweatK.userData.set(0.6, t);
  bukaLine(ease(clamp(t / (d * 0.35))), t, 1);
  say(purupuru, t, 0.2, -0.2, 2.3, WZ + 0.6, 0.55);
  if (t > d * 0.5) say(katamaru, t, d * 0.5, 1.9, 2.3, 0.5, 0.32);
  const u = ease(clamp(t / d)); lift(300); look(lerp(0.9, 0.8, u), 1.6, lerp(5.2, 4.9, u), 0.9, 1.2, -0.6, 50);
  return S;
}
function sIibun(t, d) { // 課長の言い分から。走るのもジムもムリ。忙しいんだから
  reset(); lift(120); WALLP.position.z = WZ - 1.2; KACHO.visible = true; KACHO.position.set(0.3, 0, -0.3); KACHO.rotation.y = 0.3; KACHO.userData.arms[0].rotation.set(0, 0, -0.5 + Math.sin(t * 4) * 0.15); KACHO.userData.arms[1].rotation.set(0, 0, 0.5 - Math.sin(t * 4) * 0.15);
  say(gym, t, 0.15, 0.3, 2.35, -0.3, 1.0);
  if (t > d * 0.55) say(isogashii, t, d * 0.55, 0.3, 1.25, 0.0, 0.85);
  lift(280); look(0.6, 1.6, 4.4, 0.3, 1.35, -0.3, 50);
  return S;
}
function sDay1(t, d) { // 1日目。30秒で太ももが燃えて、課長が壁からずり落ちる
  reset(); lift(120); const sec = Math.min(30, t * 30 / (d * 0.65)); const sl = ease(clamp((t - d * 0.65) / (d * 0.25)));
  wallSit(KACHO, t, 0, { shake: 1 + sec / 15, hot: sec / 30, slide: sl }); timer(0, fmtMS(120 - sec), sec > 25 ? '#ff5a4a' : '#7dff8a'); sweatK.userData.set(sec / 30, t);
  if (t > d * 0.35) say(moeru, t, d * 0.35, 0.3, 1.95, WZ + 0.4, 0.95);
  setHud('毎日2分 空気椅子', '1日目', 1);
  lift(330); look(2.3, 1.5, WZ + 4.6, 0.0, 1.2, WZ + 0.3, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。課長が、会議の前に、空いている壁を探して2分
  reset(); lift(120); const k = clamp(t / (d * 0.4));
  if (k < 1) { KACHO.visible = true; KACHO.position.set(lerp(1.6, 0, ease(k)), 0, WZ + 0.6); KACHO.rotation.y = -Math.PI / 2; poseWalk(KACHO, t * 6, 0.6); }
  else { const kk = ease(clamp((t - d * 0.4) / 0.4)); wallSit(KACHO, t, 0, { k: kk, shake: 0.6, hot: 0.1 }); timer(0, fmtMS(120 - (t - d * 0.4) * 2)); }
  if (t > d * 0.45) say(kabesagasu, t, d * 0.45, 0.3, 1.95, WZ + 0.4, 0.95);
  setHud('毎日2分 空気椅子', '1週間後', 1);
  lift(330); look(2.4, 1.5, WZ + 4.8, 0.3, 1.2, WZ + 0.3, 50);
  return S;
}
function sWeek2(t, d) { // 2週間後。2分たっても脚が震えにくくなって、笑っていた若手のほうが30秒で崩れる
  reset(); lift(120); const sec = 90 + t * 30 / d;
  wallSit(KACHO, t, -0.6, { shake: 0.15, hot: 0.1 }); timer(-0.05, fmtMS(120 - sec)); TIMER.position.y = 1.85; TIMER.position.x = -1.2;
  const sl = ease(clamp((t - d * 0.55) / (d * 0.25))); wallSit(WAKATE, t, 0.6, { shake: 2.2, hot: 0.9, slide: sl }); sweatW.userData.set(1, t);
  if (t > d * 0.6) say(kuzureru, t, d * 0.6, 0.45, 1.65, WZ + 0.4, 1.05);
  setHud('毎日2分 空気椅子', '2週間後', 1);
  lift(330); look(1.9, 1.5, WZ + 5.0, -0.35, 1.2, WZ + 0.3, 50);
  return S;
}
function sAshi(t, d) { // でも、本当に変わるのは、脚じゃなかった
  reset(); lift(120); wallSit(KACHO, t, 0, { shake: 0.1 }); timer(0, '2:00');
  const u = ease(clamp(t / d)); lift(300); look(lerp(2.1, 0.9, u), lerp(1.3, 1.5, u), lerp(WZ + 4.4, WZ + 2.6, u), 0.0, lerp(1.2, 1.35, u), WZ + 0.3, 50);
  return S;
}
function dataBg() { S.background.set('#242a3a'); hemi.intensity = 1.2; }
function sStudy(t, d) { // 2023年、270の研究・1万5,827人をまとめた分析
  reset(); lift(300); dataBg(); papers(easeOut(clamp((t - 0.2) / (d * 0.7))));
  say(study, t, 0.2, FX, 4.6, -0.6, 2.6);
  setTop('2023年の分析（270の研究）', Math.round(15827 * easeOut(clamp((t - 0.2) / (d * 0.7)))).toLocaleString('ja-JP') + '人', fade(t, 0.3, d, 0.25), GOLD);
  look(FX, 2.6, 8.6, FX, 2.9, -1, 50);
  return S;
}
function sRank(t, d) { // 運動の種類別で、上の血圧を下げる1位が、空気椅子
  reset(); lift(80); dataBg(); CHAMP.visible = true; CHAMP.userData.y0 = 1.0; CHAMP.position.set(FX + 30, 1.0, -1.35 + 0.23); poseWallSit(CHAMP, 1, 0.2, t); CHAMP.userData.y0 = 0;
  if (t > d * 0.45) { say(ichii, t, d * 0.45, FX + 30, 2.75, -0.8, 1.5); }
  look(FX + 30 + 3.4, 2.0, 1.6, FX + 30, 1.6, -1.1, 50);
  return S;
}
function barCam() { look(GX, 1.4, 5.8, GX, 1.1, -0.5, 50); }
function sBar(t, d) { // じっと止まる運動で、上の血圧は平均で約8下がった。走るなどの有酸素運動は約4.5
  reset(); lift(300); dataBg(); const k1 = easeOut(clamp((t + 0.2) / 1.2)); const k2 = easeOut(clamp((t - d * 0.52) / 1.0));
  setBar(0, k1); setBar(1, k2);
  setTop('上の血圧の下がり方（平均・mmHg）', t < d * 0.52 ? '約8' : '約4.5', fade(t, 0.3, d, 0.25), t < d * 0.52 ? GOLD : '#8ab0e8');
  barCam();
  return S;
}
function sIki(t, d) { // ただし息は止めない。血圧が高い人・心臓に持病がある人は、先に医師に相談
  reset(); lift(120); wallSit(KACHO, t, 0, { shake: 0.2 }); timer(0, '1:20');
  if (t < d * 0.3) say(iki, t, 0.15, 0.2, 1.95, WZ + 0.4, 0.8);
  else say(isha, t, d * 0.3, 0.2, 1.95, WZ + 0.4, 1.4);
  lift(330); look(2.1, 1.5, WZ + 4.8, 0.0, 1.2, WZ + 0.3, 50);
  return S;
}
function sKekka(t, d) { // 結果：運動はムリ と言っていた課長に効いたのは、壁と2分だけでできる、動かない運動だった
  reset(); lift(120); wallSit(KACHO, t, 0, { shake: 0.1 }); timer(0, fmtMS(60 - t)); bukaLine(1, t, 0); BUKA.forEach(p => p.userData.head.rotation.x = 0);
  setTop('結果：効いたのは', '壁と2分', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); lift(300); look(lerp(0.9, 1.0, u), 1.7, lerp(4.8, 5.4, u), 0.8, 1.2, -0.8, 50);
  return S;
}
function sTate(t, d) { // 運動はムリ は、時間がない話じゃなく、走るかジムしかないと思いこんで、何もしないでいるための、言いわけの盾だったのかもしれない
  reset(); lift(120); WALLP.position.z = WZ - 1.2; KACHO.visible = true; KACHO.position.set(0.3, 0, -0.3); KACHO.rotation.y = 0.3; KACHO.userData.arms[1].rotation.set(-1.4, 0, 0.1);
  const v = new THREE.Vector3(0, -0.6, 0.1); KACHO.updateMatrixWorld(); KACHO.userData.arms[1].localToWorld(v);
  if (t > d * 0.3) { SHIELD.visible = true; SHIELD.position.set(v.x - 0.15, v.y + 0.25, v.z + 0.15); SHIELD.rotation.y = 0.3; SHIELD.scale.setScalar(0.65 * easeOut(clamp((t - d * 0.3) / 0.3))); }
  if (t > d * 0.68) say(tate, t, d * 0.68, 0.3, 2.35, -0.3, 0.8);
  lift(280); look(0.7, 1.6, 4.2, 0.3, 1.35, -0.3, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); wallSit(KACHO, t, 0, { shake: 1, hot: 0.2 }); timer(0, '2:00'); say(muri, t, -1, 0.55, 1.0, WZ + 0.7, 0.6); hookCam(0.7); return S; }

const NARR = { '弁当': 'べんとう', '部下たち': 'ぶかたち', '震える': 'ふるえる', '課長': 'かちょう', '太もも': 'ふともも', '固まる': 'かたまる', '言い分': 'いいぶん', '走る': 'はしる', '忙しい': 'いそがしい', '1日目': 'いちにちめ', '30秒': 'さんじゅうびょう', '燃えて': 'もえて', '壁': 'かべ', '1週間後': 'いっしゅうかんご', '会議': 'かいぎ', '前': 'まえ', '空いている': 'あいている', '探して': 'さがして', '2分': 'にふん', '2週間後': 'にしゅうかんご', '脚': 'あし', '笑っていた': 'わらっていた', '若手': 'わかて', '崩れる': 'くずれる', '本当に': 'ほんとうに', '変わる': 'かわる', '2023年': 'にせんにじゅうさんねん', '270の研究': 'にひゃくななじゅうのけんきゅう', '1万5,827人': 'いちまんごせんはっぴゃくにじゅうななにん', '分析': 'ぶんせき', '種類別': 'しゅるいべつ', '上の血圧': 'うえのけつあつ', '下げる': 'さげる', '1位': 'いちい', '空気椅子': 'くうきいす', '止まる': 'とまる', '平均': 'へいきん', '約8': 'やくはち', '下がった': 'さがった', '有酸素運動': 'ゆうさんそうんどう', '約4.5': 'やくよんてんご', '息': 'いき', '血圧': 'けつあつ', '高い人': 'たかいひと', '心臓': 'しんぞう', '持病': 'じびょう', '先に': 'さきに', '医師': 'いし', '相談': 'そうだん', '結果：': '結果、', '効いた': 'きいた', '動かない': 'うごかない', '時間': 'じかん', '思いこんで': 'おもいこんで', '何も': 'なにも', '言いわけ': 'いいわけ', '盾': 'たて', '何秒': 'なんびょう' };
const P = planTimes([
  ['弁当を持った部下たちが、<br>ぷるぷる震える課長の太ももを', (t, d) => sKatamaru(t, 2 * d)],
  ['見て固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['課長の言い分から。<br>走るのもジムもムリ。', (t, d) => sIibun(t, 2 * d)],
  ['忙しいんだから。', (t, d) => sIibun(t + d, 2 * d)],
  ['1日目。30秒で太ももが燃えて、<br>課長が壁からずり落ちる。', sDay1],
  ['1週間後。課長が、会議の前に、<br>空いている壁を探して2分。', sWeek1],
  ['2週間後。2分たっても<br>脚が震えにくくなって、', (t, d) => sWeek2(t, 2 * d)],
  ['笑っていた若手のほうが<br>30秒で崩れる。', (t, d) => sWeek2(t + d, 2 * d)],
  ['でも、本当に変わるのは、<br>脚じゃなかった。', sAshi],
  ['2023年、270の研究・<br>1万5,827人をまとめた分析。', sStudy],
  ['運動の種類別で、上の血圧を<br>下げる1位が、空気椅子。', sRank],
  ['じっと止まる運動で、上の血圧は<br>平均で約8下がった。', (t, d) => sBar(t, 2 * d)],
  ['走るなどの有酸素運動は約4.5。', (t, d) => sBar(t + d, 2 * d)],
  ['ただし息は止めない。', (t, d) => sIki(t, 3 * d)],
  ['血圧が高い人・<br>心臓に持病がある人は、', (t, d) => sIki(t + d, 3 * d)],
  ['先に医師に相談。', (t, d) => sIki(t + 2 * d, 3 * d)],
  ['結果：運動はムリ と言っていた<br>課長に効いたのは、', (t, d) => sKekka(t, 3 * d)],
  ['壁と2分だけでできる、', (t, d) => sKekka(t + d, 3 * d)],
  ['動かない運動だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['運動はムリ は、<br>時間がない話じゃなく、', (t, d) => sTate(t, 4 * d)],
  ['走るかジムしかないと<br>思いこんで、', (t, d) => sTate(t + d, 4 * d)],
  ['何もしないでいるための、', (t, d) => sTate(t + 2 * d, 4 * d)],
  ['言いわけの盾だった<br>のかもしれない。', (t, d) => sTate(t + 3 * d, 4 * d)],
  ['空気椅子、何秒もつ？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0771',
    v2: true,
    tt: 'main',
    trial: true,
    remakeOf: '0652',
    hookLine: '昼休みの会議室で 運動はムリ と言いかけた課長の背中に壁がドンと迫って、空気椅子の姿勢のまま 2:00 のタイマーが走り出す。',
    series: '人体の限界',
    hookType: 'H1',
    cat: '体・健康',
    title: 'もしも 運動はムリ と言う課長が、毎日2分 空気椅子をしたら？',
    titleHtml: 'もしも 運動はムリ と<br>言う課長が、毎日2分<br>空気椅子をしたら？',
    mood: 'tension', seed: 771, hits: [TP, P.at(10), P.at(16)], risers: [P.at(8)], impacts: [P.at(9, 0.8), P.at(10, 1.2), P.at(11, 1.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.4], [P.at(4, 0.5), 'meter', 0.7], [P.at(5, 0.3), 'whoosh'], [P.at(7, 0.3), 'meter', 0.6], [P.at(13, 0.2), 'alarm']],
    narr: NARR,
    ask: '空気椅子、何秒もつ？',
    caption: 'もしも 運動はムリ と言う課長が、毎日2分 空気椅子をしたら？\n\n弁当を持った部下たちが、ぷるぷる震える課長の太ももを見て固まる。\n課長の言い分から。走るのもジムもムリ。忙しいんだから。\n1日目。30秒で太ももが燃えて、課長が壁からずり落ちる。\n1週間後。課長が、会議の前に、空いている壁を探して2分。\n2週間後。2分たっても脚が震えにくくなって、笑っていた若手のほうが30秒で崩れる。\nでも、本当に変わるのは、脚じゃなかった。\n2023年、270の研究・1万5,827人をまとめた分析。\n運動の種類別で、上の血圧を下げる1位が、空気椅子。\nじっと止まる運動で、上の血圧は平均で約8下がった。走るなどの有酸素運動は約4.5。\nただし息は止めない。血圧が高い人・心臓に持病がある人は、先に医師に相談。\n\n結果：運動はムリ と言っていた課長に効いたのは、壁と2分だけでできる、動かない運動だった。\n運動はムリ は、時間がない話じゃなく、走るかジムしかないと思いこんで、何もしないでいるための、言いわけの盾だったのかもしれない。\n\n空気椅子、何秒もつ？ コメントで教えて。\n\n※登場する人物は架空です。1日2分 はもしもの設定で、研究のやり方そのものではありません。血圧が高い人・持病がある人は医師に相談してください\n出典：Edwards ほか（2023）British Journal of Sports Medicine 57:1317（270のランダム化比較試験・15,827人。上の血圧：静的運動 −8.24 mmHg・有酸素運動 −4.49 mmHg）',
    hashtags: ['もしもラボ', 'もしも', '空気椅子', '血圧', '人体の限界'],
    endStats: [['上の血圧（静的運動）', '約 −8 mmHg', 'BJSM 2023・270の研究'], ['上の血圧（有酸素運動）', '約 −4.5 mmHg', 'BJSM 2023'], ['運動はムリ の正体', '言いわけの盾', 'かもしれない']],
    sources: '出典：Edwards ほか 2023 British Journal of Sports Medicine',
  },
});
