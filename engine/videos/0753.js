import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeBench } from '../scenes/home.js';
import { makeZashiki, sitZ, makeJug } from '../scenes/zashiki.js';

// もしも飲み会から、一気コールが消えたら？（社会の消えたら・台本 S155）
// 2026/11/30 ゆうと承認（投稿サーバーで ok）。忘年会で新人に いっき！いっき！ と手をたたく先輩（強い側）が困る回。後半で 一気で場をもたせてもらっていた部長 に返す
// 数字（一次資料で確認・2026/11/30）：東京消防庁 急性アルコール中毒に注意（救急搬送のデータ）
//  令和6年（2024年）の急性アルコール中毒の救急搬送人員 14,190人（令和5年 13,906人）。男女ともに20歳代が抜きんでて多い。
//  気温が高い時期と冬の忘年会シーズンに搬送が多い。年代別・月別の人数は使わない（画面にも数を出さない）
//  一気が搬送の原因だとは言わない（飲みすぎの危なさの裏付けとしてだけ）。画面に 東京消防庁の管内・2024年 と出す
// 飲む絵・つぶれる絵をかっこよく見せない。実在のお酒の銘柄・居酒屋のロゴは出さない。未成年は出さない

const GOLD = '#ffd27a', RED = '#ff8a7a';
const { S, flat, hemi } = makeSet({ bg: '#2a2228', ground: '#3a3438' }); hemi.intensity = 1.25;
const Z = makeZashiki(S, { x: 0, w: 7.4, d: 6, seats: 3 });
const SEATS = Z.userData.seats; // 0,2,4 奥（カメラを向く） 1,3,5 手前
const SENPAI = makeSuit({ jacket: '#3a4256', tie: '#c8a030' }); S.add(SENPAI); // 一気コールの先輩
const SHINJIN = makeSuit({ jacket: '#2e3442', tie: '#3a6ab2' }); S.add(SHINJIN); // 新人
const sweatS = makeSweat(); SHINJIN.userData.head.add(sweatS);
const BUCHO = makeSuit({ old: true, bald: true, jacket: '#2a2e38', glasses: true }); S.add(BUCHO);
const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const OTHERS = [makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), makeSuit({ jacket: '#56504a', tie: '#5a8a4a' }), makeSuit({ woman: true, jacket: '#4a5a6a', hair: '#2a1a14' })]; OTHERS.forEach(p => S.add(p));
const JUG = makeJug({ liquid: 'beer', h: 0.26 }); S.add(JUG); // 新人のジョッキ
const JUGS = [0, 1, 2, 3].map(() => { const j = makeJug({ liquid: 'beer', h: 0.22 }); S.add(j); return j; });
const SMALL = makeJug({ liquid: 'beer', h: 0.14 }); S.add(SMALL); // 部長のグラス
const ikki = label('いっき！ いっき！', { w: 900, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.3 }); S.add(ikki);
const shiin = label('シーン…', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.7 }); S.add(shiin);
const sparkA = makeSparkles(90, 0.06, 0xffffff); S.add(sparkA.points); sparkA.init([[0.45, 0.8, 0.3]], 0.7, 0.6);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const nori = label('ノリが悪い', { w: 640, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(nori);
const nomenai = label('飲めません', { w: 640, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.75 }); S.add(nomenai);
const HAI = ['1杯目', '2杯目', '3杯目'].map(s => { const l = label(s, { w: 512, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.55 }); S.add(l); return l; });
const oolong = label('ウーロン茶', { w: 640, size: 100, color: '#fff', bg: 'rgba(138,74,30,.97)', sx: 0.8 }); S.add(oolong);
const chibi = label('ちびちび', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.65 }); S.add(chibi);
const BLAB = label('話：昔の自慢', { w: 768, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.0 }); S.add(BLAB);
const morite = label('場がもたない', { w: 768, size: 100, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.95 }); S.add(morite);

// ---------- B：帰り道と駅のベンチ（x=60・夜） ----------
const BX = 60;
flat(30, 12, '#4a4a52', BX, 0);
const PLAT = box(14, 0.4, 3, mat('#8a8a90')); PLAT.position.set(BX, 0.2, -2.0); S.add(PLAT);
const EDGE = box(14, 0.05, 0.25, mat('#e8c840')); EDGE.position.set(BX, 0.42, -0.6); S.add(EDGE);
const BENCH = makeBench(); BENCH.position.set(BX, 0.4, -2.6); S.add(BENCH);
const ROOF = box(14, 0.15, 3.4, mat('#5a5e68')); ROOF.position.set(BX, 3.4, -2.2); S.add(ROOF);
for (const dx of [-5, 0, 5]) { const p = box(0.15, 3.0, 0.15, mat('#6a6e78')); p.position.set(BX + dx, 1.9, -3.3); S.add(p); const l = box(1.2, 0.08, 0.3, new THREE.MeshBasicMaterial({ color: '#f4f8ff' })); l.position.set(BX + dx, 3.3, -2.2); S.add(l); }
const stationLight = new THREE.PointLight(0xf0f4ff, 16, 12, 1.2); stationLight.position.set(BX, 3.0, -1.0); S.add(stationLight);
const NAMEB = label('もしも台', { w: 640, size: 100, color: '#1a1a22', bg: 'rgba(250,250,250,.97)', sx: 1.0 }); NAMEB.position.set(BX - 3.0, 2.6, -3.2); S.add(NAMEB);
const daremo = label('誰も つぶれていない', { w: 1024, size: 96, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.35 }); S.add(daremo);
const jibun = label('自分の足で 帰る', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.2 }); S.add(jibun);
const WALKERS = [makeSuit({ jacket: '#3a4256' }), makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), makeSuit({ jacket: '#2e3442', tie: '#3a6ab2' }), makeSuit({ jacket: '#56504a' })]; WALKERS.forEach(p => S.add(p));

// ---------- C：救急搬送（x=120） ----------
const CX = 120;
flat(30, 20, '#2c2a36', CX, -2);
const BACKC = box(18, 8, 0.2, mat('#24222e')); BACKC.position.set(CX, 4, -9); S.add(BACKC);
const DOTS = (() => { const n = 1419, cols = 43; const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.2, 0.09), mat('#ff8a7a'), n); const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { M.makeTranslation(CX - 2.6 + (i % cols) * 0.124, 0.1, 0.6 - Math.floor(i / cols) * 0.2); m.setMatrixAt(i, M); } m.count = 0; m.frustumCulled = false; S.add(m); return m; })();
const hitori = label('1つ ＝ 10人', { w: 640, size: 96, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.95 }); S.add(hitori);
const tfd = label('東京消防庁の管内・2024年', { w: 1100, size: 84, color: '#2a1a00', bg: 'rgba(255,255,255,.95)', sx: 1.55 }); S.add(tfd);
const nijuu = label('20代が ずば抜けて多い', { w: 1100, size: 92, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.55 }); S.add(nijuu);
const fuyu = label('冬の忘年会の季節にも 増える', { w: 1200, size: 86, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.7 }); S.add(fuyu);
const YOUNG = [0, 1, 2, 3, 4].map(i => { const p = i % 2 ? makeSuit({ woman: true, jacket: ['#5a4a6a', '#4a5a6a'][i % 2], hair: '#3a2620' }) : makeSuit({ jacket: ['#2e3442', '#3a4256', '#56504a'][i % 3] }); S.add(p); return p; });

// ---------- 結果・ひねり ----------
const tsubusu = label('新人を酔いつぶす時間', { w: 1100, size: 92, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.5 }); S.add(tsubusu);
const ainote = label('合いの手', { w: 640, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.8 }); S.add(ainote);
const tsumaranai = label('つまらない話', { w: 768, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.95 }); S.add(tsumaranai);

const LABELS = [ikki, shiin, katamaru, nori, nomenai, ...HAI, oolong, chibi, BLAB, morite, daremo, jibun, hitori, tfd, nijuu, fuyu, tsubusu, ainote, tsumaranai];
const PEOPLE = [SENPAI, SHINJIN, BUCHO, ...OTHERS, ...WALKERS, ...YOUNG];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  S.background.set('#2a2228'); LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatS.userData.set(0); sweatB.userData.set(0);
  [JUG, SMALL, ...JUGS].forEach(j => { j.visible = false; j.rotation.set(0, 0, 0); j.userData.setLevel(1); }); JUG.userData.setLiquid('beer'); DOTS.count = 0;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.3, TY = Z.userData.tableY;
// 座敷の並び：新人 奥の真ん中(2)、部長 奥の右(4)、ほか 奥の左(0)・手前
function party({ senpai = 'stand' } = {}) {
  sitZ(SHINJIN, SEATS[2]); sitZ(BUCHO, SEATS[4]); sitZ(OTHERS[0], SEATS[0]); sitZ(OTHERS[1], { x: SEATS[0].x - 0.75, z: -0.15, ry: Math.PI / 2 }); sitZ(OTHERS[2], { x: SEATS[4].x + 0.75, z: -0.15, ry: -Math.PI / 2 });
  JUGS.forEach((j, i) => { j.visible = true; const s = [SEATS[0], SEATS[1], SEATS[5], SEATS[3]][i]; j.position.set(s.x + 0.25, TY + 0.03, s.z * 0.3); });
  if (senpai === 'stand') { SENPAI.visible = true; SENPAI.position.set(SEATS[2].x - 0.6, 0, SEATS[2].z - 0.55); SENPAI.rotation.y = 0.35; }
  else if (senpai === 'sit') { sitZ(SENPAI, SEATS[0]); OTHERS[0].visible = false; }
}
// 新人がジョッキを両手で持つ（k=1 で胸の前）
function holdJug(p, j, k = 1, kind = 'beer') { p.userData.arms.forEach((a, i) => a.rotation.set(-1.0 * k - 0.2, 0, (i ? 0.35 : -0.35) * k)); p.updateMatrixWorld(); const v = new THREE.Vector3(0, 1.05, 0.42); p.localToWorld(v); j.visible = true; j.position.copy(v); j.userData.setLiquid(kind); j.scale.setScalar(1.15); }
function clap(p, t, on = 1) { const c = on ? Math.abs(Math.sin(t * 9)) : 0.6; p.userData.arms[0].rotation.set(-1.25, 0, 0.55 - c * 0.45); p.userData.arms[1].rotation.set(-1.25, 0, -0.55 + c * 0.45); }
function partyCam(u = 0) { look(lerp(0.1, 0.0, u), lerp(2.0, 1.95, u), lerp(3.9, 3.5, u), 0.0, 1.35, -0.9, 50); }
function shot0(t) { // 0秒＝サムネ：忘年会の座敷で、先輩が いっき！いっき！ と手をたたいた瞬間、その声がパッと消える
  reset(); lift(0); party(); holdJug(SHINJIN, JUG); sweatS.userData.set(1, t);
  clap(SENPAI, t, t < TP ? 1 : 0);
  if (t < TP) say(ikki, t, -1, 0.45, 0.75, 0.3, 0.95);
  else { sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(shiin, t, TP + 0.1, 0.45, 0.75, 0.3, 0.6); }
  partyCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // ジョッキを持たされた新人の前で、先輩が手をたたく形のまま固まる
  reset(); lift(120); party(); holdJug(SHINJIN, JUG); clap(SENPAI, t, 0); SENPAI.userData.head.rotation.x = -0.1; sweatS.userData.set(0.6, t);
  if (t > d * 0.45) say(katamaru, t, d * 0.45, SEATS[2].x - 0.2, 2.45, -1.4, 0.36);
  const u = ease(clamp(t / d)); look(lerp(0.0, -0.2, u), 1.8, lerp(2.9, 2.5, u), -0.3, 1.35, -1.2, 50);
  return S;
}
function sFuman(t, d) { // 新人たちの不満から。飲めないと言っても、ノリが悪い、と言われる
  reset(); lift(120); party(); holdJug(SHINJIN, JUG, 0.6); SHINJIN.userData.head.rotation.x = 0.3; SENPAI.userData.arms[1].rotation.set(-1.5, 0, 0.3);
  say(nomenai, t, 0.2, SEATS[2].x + 0.7, 1.6, -0.9, 0.6); if (t > d * 0.45) say(nori, t, d * 0.45, SEATS[2].x - 0.6, 2.5, -1.2, 0.7);
  partyCam(0.5);
  return S;
}
function sIppai(t, d) { // 1杯目。新人が、ジョッキをウーロン茶に持ちかえる
  reset(); lift(120); party({ senpai: 'sit' }); const k = clamp((t - d * 0.35) / 0.3); holdJug(SHINJIN, JUG, 1, k > 0.5 ? 'oolong' : 'beer'); if (k > 0 && k < 1) JUG.rotation.y = k * 6.28;
  if (t > d * 0.35) { sparkA.set(clamp((t - d * 0.35) / 0.6)); }
  if (t > d * 0.5) say(oolong, t, d * 0.5, SEATS[2].x + 0.55, 1.4, -0.6, 0.45);
  setHud('一気コールのない忘年会', '1杯目', 1);
  look(SEATS[2].x + 0.1, 1.3, 2.6, SEATS[2].x, 0.72, -0.95, 50);
  return S;
}
function sNihai(t, d) { // 2杯目。部長が、自分のペースで、ちびちび飲み始める
  reset(); lift(120); party({ senpai: 'sit' }); holdJug(SHINJIN, JUG, 0.6, 'oolong');
  const sip = (Math.sin(t * 2.5) + 1) / 2; BUCHO.userData.arms[1].rotation.set(-1.2 - sip * 0.9, 0, 0.3); BUCHO.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.08); BUCHO.userData.arms[1].localToWorld(v); SMALL.visible = true; SMALL.position.copy(v); SMALL.userData.setLevel(1 - t / d * 0.3);
  if (t > d * 0.4) say(chibi, t, d * 0.4, SEATS[4].x - 0.45, 1.35, -0.6, 0.42);
  setHud('一気コールのない忘年会', '2杯目', 1);
  look(SEATS[4].x - 0.3, 1.3, 2.6, SEATS[4].x, 0.72, -0.95, 50);
  return S;
}
function benchCam(u = 0) { look(BX + lerp(0.3, 0.0, u), 2.0, lerp(4.6, 4.2, u), BX, 1.0, -2.4, 50); }
function sSanbai(t, d) { // 3杯目。帰りの駅のベンチに、誰もつぶれていない
  reset(); lift(150); S.background.set('#1a1c2a');
  WALKERS.forEach((p, i) => { p.visible = true; const x = BX - 3.5 + ((t * 0.9 + i * 1.8) % 7); p.visible = false; });
  say(HAI[2], t, 0.1, BX - 0.6, 2.4, -2.0, 0.5); say(daremo, t, 0.6, BX + 0.1, 1.55, -2.2, 1.1);
  setHud('一気コールのない忘年会', '3杯目', 1);
  benchCam(ease(clamp(t / d)));
  return S;
}
function sKomatta(t, d) { // でも、困ったのは、コールの先輩だけじゃなかった
  reset(); lift(120); S.background.set('#2a2228'); party({ senpai: 'sit' }); holdJug(SHINJIN, JUG, 0.6, 'oolong'); sweatB.userData.set(clamp(t / d), t); BUCHO.userData.head.rotation.y = -0.4;
  const u = ease(clamp(t / d)); look(lerp(0.0, SEATS[4].x - 0.3, u), lerp(2.0, 1.35, u), lerp(3.6, 2.4, u), lerp(0.0, SEATS[4].x, u), lerp(1.15, 0.75, u), -0.95, 50);
  return S;
}
function sBucho(t, d) { // 一気で場をもたせてもらっていた部長は、自分の話で盛り上げることになる
  reset(); lift(120); party({ senpai: 'sit' }); holdJug(SHINJIN, JUG, 0.6, 'oolong'); sweatB.userData.set(1, t);
  BUCHO.userData.arms[1].rotation.set(-1.3 + Math.sin(t * 5) * 0.25, 0, 0.4); BUCHO.userData.head.rotation.z = Math.sin(t * 3) * 0.06;
  say(morite, t, 0.2, SEATS[2].x, 2.4, -1.2, 0.7); if (t > d * 0.45) say(BLAB, t, d * 0.45, SEATS[4].x - 0.4, 1.95, -0.6, 0.7);
  OTHERS.forEach((p, i) => p.userData.head.rotation.x = 0.25);
  partyCam(0.6);
  return S;
}
function dataCam(u = 0) { look(CX, lerp(5.2, 4.6, u), lerp(6.0, 5.2, u), CX, 0.0, -1.6, 50); }
function sData(t, d) { // 東京消防庁の管内だけで、急性アルコール中毒の救急搬送は1年で14,190人（2024年）
  reset(); lift(160); S.background.set('#1e1c28'); const k = easeOut(clamp((t - 0.4) / (d * 0.55))); DOTS.count = Math.round(1419 * k);
  say(hitori, t, 0.3, CX - 0.6, 2.0, 0.2, 0.7); if (t > d * 0.35) say(tfd, t, d * 0.35, CX, 2.6, -0.6, 1.2);
  setTop('急性アルコール中毒の救急搬送（2024年）', Math.round(14190 * k).toLocaleString('ja-JP') + '人', fade(t, 0.4, d, 0.25), RED); setHud('東京消防庁の管内', '1年', 1);
  dataCam(ease(clamp(t / d)));
  return S;
}
function sNijuu(t, d) { // 男女とも、ずば抜けて多いのは20代。冬の忘年会の季節にも増える
  reset(); lift(160); S.background.set('#1e1c28'); DOTS.count = 1419;
  YOUNG.forEach((p, i) => { p.visible = true; p.position.set(CX - 2.0 + i * 1.0, 0, 1.6); p.rotation.y = 0; p.scale.setScalar(0.9); });
  say(nijuu, t, 0.25, CX, 2.85, 1.2, 1.4); if (t > d * 0.5) say(fuyu, t, d * 0.5, CX, 2.25, 1.6, 1.5);
  setHud('東京消防庁の管内', '2024年', 1);
  look(CX, 2.6, 6.4, CX, 1.4, 0.8, 50);
  return S;
}
function sKaeru(t, d) { // コールのない忘年会は、いつもより早く、全員が自分の足で帰る
  reset(); lift(150); S.background.set('#1a1c2a'); YOUNG.forEach(p => p.scale.setScalar(1));
  [SHINJIN, SENPAI, BUCHO, OTHERS[0], OTHERS[2]].forEach((p, i) => { p.visible = true; p.position.set(BX - 2.2 + i * 1.05 + t * 0.35, 0.4, -1.3 - (i % 2) * 0.35); p.rotation.y = Math.PI / 2; poseWalk(p, t * 6 + i, 0.8); });
  if (t > d * 0.35) say(jibun, t, d * 0.35, BX + 0.6, 2.75, -2.4, 1.1);
  benchCam(0.5);
  return S;
}
function sKekka(t, d) { // 結果：一気コールが消えて、忘年会から消えたのは、盛り上がりじゃなく、新人を酔いつぶすための時間だった
  reset(); lift(120); S.background.set('#2a2228'); party({ senpai: 'sit' }); holdJug(SHINJIN, JUG, 0.6, 'oolong'); OTHERS.forEach(p => p.userData.arms[1].rotation.set(-1.0, 0, 0.2));
  if (t > d * 0.55) say(tsubusu, t, d * 0.55, -0.2, 2.55, -0.9, 1.35);
  setTop('結果', '酔いつぶす時間 0', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(-0.2, 0.0, u), lerp(2.1, 2.3, u), lerp(3.4, 4.2, u), -0.2, 1.25, -0.8, 50);
  return S;
}
function sAinote(t, d) { // 一気コールは、場を盛り上げる声じゃなく、話がつまらない大人の代わりに、新人の体を差し出す、合いの手だったのかもしれない
  reset(); lift(120); S.background.set('#2a2228'); party(); holdJug(SHINJIN, JUG, 1, 'beer'); clap(SENPAI, t, 1); sweatS.userData.set(1, t);
  BUCHO.userData.arms[1].rotation.set(-1.2 + Math.sin(t * 4) * 0.2, 0, 0.4);
  say(tsumaranai, t, 0.3, SEATS[4].x - 0.6, 2.25, -0.9, 0.65); if (t > d * 0.5) say(ainote, t, d * 0.5, SEATS[2].x - 0.3, 2.55, -1.2, 0.65);
  partyCam(0.2 + 0.6 * ease(clamp(t / d)));
  return S;
}
function sAsk(t) { reset(); lift(0); party(); holdJug(SHINJIN, JUG); clap(SENPAI, t, 0); say(shiin, t, -1, 0.45, 0.75, 0.3, 0.6); partyCam(0); return S; }

const NARR = { 'ジョッキ': 'じょっき', '持たされた': 'もたされた', '新人': 'しんじん', '前': 'まえ', '先輩': 'せんぱい', '手': 'て', '形': 'かたち', '固まる': 'かたまる', '新人たち': 'しんじんたち', '不満': 'ふまん', '飲めない': 'のめない', '言っても': 'いっても', '悪い': 'わるい', '言われる': 'いわれる', '1杯目': 'いっぱいめ', '持ちかえる': 'もちかえる', '2杯目': 'にはいめ', '部長': 'ぶちょう', '自分': 'じぶん', '飲み始める': 'のみはじめる', '3杯目': 'さんばいめ', '帰り': 'かえり', '駅': 'えき', '誰も': 'だれも', '困った': 'こまった', '一気': 'いっき', '場': 'ば', '話': 'はなし', '盛り上げる': 'もりあげる', '東京消防庁': 'とうきょうしょうぼうちょう', '管内': 'かんない', '急性アルコール中毒': 'きゅうせいアルコールちゅうどく', '救急搬送': 'きゅうきゅうはんそう', '1年': 'いちねん', '14,190人': 'いちまんよんせんひゃくきゅうじゅうにん', '男女': 'だんじょ', '多い': 'おおい', '20代': 'にじゅうだい', '冬': 'ふゆ', '忘年会': 'ぼうねんかい', '季節': 'きせつ', '増える': 'ふえる', '早く': 'はやく', '全員': 'ぜんいん', '足': 'あし', '帰る': 'かえる', '結果：': '結果、', '消えて': 'きえて', '消えた': 'きえた', '盛り上がり': 'もりあがり', '酔いつぶす': 'よいつぶす', '時間': 'じかん', '声': 'こえ', '大人': 'おとな', '代わり': 'かわり', '体': 'からだ', '差し出す': 'さしだす', '合いの手': 'あいのて', '飲み会': 'のみかい', '一気させられた': 'いっきさせられた' };
const P = planTimes([
  ['ジョッキを持たされた<br>新人の前で、', (t, d) => sKatamaru(t, 2 * d)],
  ['先輩が手をたたく形のまま<br>固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['新人たちの不満から。<br>飲めないと言っても、', (t, d) => sFuman(t, 2 * d)],
  ['ノリが悪い、と言われる。', (t, d) => sFuman(t + d, 2 * d)],
  ['1杯目。新人が、ジョッキを<br>ウーロン茶に持ちかえる。', sIppai],
  ['2杯目。部長が、自分のペースで、<br>ちびちび飲み始める。', sNihai],
  ['3杯目。帰りの駅のベンチに、<br>誰もつぶれていない。', sSanbai],
  ['でも、困ったのは、<br>コールの先輩だけじゃなかった。', sKomatta],
  ['一気で場を<br>もたせてもらっていた部長は、', (t, d) => sBucho(t, 2 * d)],
  ['自分の話で<br>盛り上げることになる。', (t, d) => sBucho(t + d, 2 * d)],
  ['東京消防庁の管内だけで、<br>急性アルコール中毒の', (t, d) => sData(t, 2 * d)],
  ['救急搬送は1年で14,190人<br>（2024年）。', (t, d) => sData(t + d, 2 * d)],
  ['男女とも、ずば抜けて<br>多いのは20代。', (t, d) => sNijuu(t, 2 * d)],
  ['冬の忘年会の季節にも増える。', (t, d) => sNijuu(t + d, 2 * d)],
  ['コールのない忘年会は、<br>いつもより早く、', (t, d) => sKaeru(t, 2 * d)],
  ['全員が自分の足で帰る。', (t, d) => sKaeru(t + d, 2 * d)],
  ['結果：一気コールが消えて、<br>忘年会から消えたのは、', (t, d) => sKekka(t, 3 * d)],
  ['盛り上がりじゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['新人を酔いつぶすための<br>時間だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['一気コールは、場を盛り上げる<br>声じゃなく、', (t, d) => sAinote(t, 4 * d)],
  ['話がつまらない大人の代わりに、', (t, d) => sAinote(t + d, 4 * d)],
  ['新人の体を差し出す、', (t, d) => sAinote(t + 2 * d, 4 * d)],
  ['合いの手だったのかもしれない。', (t, d) => sAinote(t + 3 * d, 4 * d)],
  ['飲み会で、<br>一気させられたことある？', sAsk],
], { shot0, endCard, start: 2.9, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0753',
    v2: true,
    tt: 'main',
    hookLine: '忘年会の座敷で、先輩が いっき！いっき！ と手をたたいた瞬間、その声がパッと消える。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '日本の社会・人口・仕事',
    title: 'もしも飲み会から、一気コールが消えたら？',
    titleHtml: 'もしも飲み会から、<br>一気コールが<br>消えたら？',
    mood: 'tension', seed: 753, hits: [TP, P.at(16), P.at(22)], risers: [P.at(7)], impacts: [P.at(11, 0.3), P.at(12, 0.5), P.at(18, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.6), 'poof'], [P.at(6, 0.3), 'whoosh'], [P.at(8, 0.3), 'meter', 0.4], [P.at(10, 0.3), 'alarm'], [P.at(14, 0.3), 'whoosh']],
    narr: NARR,
    ask: '飲み会で、一気させられたことある？',
    caption: 'もしも飲み会から、一気コールが消えたら？\n\nジョッキを持たされた新人の前で、先輩が手をたたく形のまま固まる。\n新人たちの不満から。飲めないと言っても、ノリが悪い、と言われる。\n1杯目。新人が、ジョッキをウーロン茶に持ちかえる。\n2杯目。部長が、自分のペースで、ちびちび飲み始める。\n3杯目。帰りの駅のベンチに、誰もつぶれていない。\nでも、困ったのは、コールの先輩だけじゃなかった。\n一気で場をもたせてもらっていた部長は、自分の話で盛り上げることになる。\n東京消防庁の管内だけで、急性アルコール中毒の救急搬送は1年で14,190人（2024年）。\n男女とも、ずば抜けて多いのは20代。冬の忘年会の季節にも増える。\nコールのない忘年会は、いつもより早く、全員が自分の足で帰る。\n\n結果：一気コールが消えて、忘年会から消えたのは、盛り上がりじゃなく、新人を酔いつぶすための時間だった。\n一気コールは、場を盛り上げる声じゃなく、話がつまらない大人の代わりに、新人の体を差し出す、合いの手だったのかもしれない。\n\n飲み会で、一気させられたことある？ コメントで教えて。\n\n※登場する人物は架空です。お酒は20歳になってから。飲めない人に飲ませないで\n出典：東京消防庁「急性アルコール中毒に注意」（東京消防庁の管内の救急搬送人員 2024年 14,190人。男女ともに20歳代が多い）',
    hashtags: ['もしもラボ', 'もしも', '忘年会', '一気コール', 'アルハラ'],
    endStats: [['急性アルコール中毒の救急搬送', '14,190人', '東京消防庁の管内・2024年'], ['いちばん多い年代', '20代', '男女とも'], ['一気コール', '合いの手', 'かもしれない']],
    sources: '出典：東京消防庁「急性アルコール中毒に注意」（2024年）',
  },
});
