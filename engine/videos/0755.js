import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { makeSweat, makeSuit, makeMeetingRoom, poseClear, poseSit } from '../scenes/office.js';
import { addKnees, fitReset, makeTimer, planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeDoc } from '../scenes/hanko.js';

// もしもぽっこりお腹の部長が、毎日1分プランクしたら？（人体の限界・台本 S152・作り直し 0708）
// 2026/11/30 ゆうと承認（投稿サーバーで ok）。plan/remake.md の17：0708 の冒頭を、職場の強い側（腹は貫禄 の部長）が0秒で痛い目を見る形に作り直し
// 数字（一次資料で確認・2026/11/30。Crossref の抄録・元の回 0708 で PMC11235748 本文を確認済み）：Park S, Kim YC, Jee YS. Eur J Sport Sci 2024;24(3):330-340（doi:10.1002/ejsc.12086）
//  韓国の若い成人61人（プランク組30人・対照31人）。週3回・12週、ふつう・ひじ・横の3種類を各1分、セットは 3→4→5 と増える
//  1分間の上体起こし プランク組 22.6→35.6回（約55%増＝約1.5倍）
//  お腹がへこむ・腰痛が治る とは言わない。腰痛・妊娠中・持病の人の注意を札で出す。28秒・45秒・30秒は筋の中の時間
// 部長は笑う程度（体型や年齢をばかにしない。お腹は服の上から）

const GOLD = '#ffd27a', RED = '#ff5a5a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#dfe3e8', ground: '#8a8f99' }); hemi.intensity = 1.3;
const BUCHO = addKnees(makeSuit({ old: true, bald: true, jacket: '#6a7488', tie: '#b23a3a' })); S.add(BUCHO);
const sweat = makeSweat(); BUCHO.userData.head.add(sweat);
const REDF = box(0.41, 0.43, 0.39, new THREE.MeshBasicMaterial({ color: '#ff3a2a', transparent: true, opacity: 0, depthWrite: false })); REDF.position.y = 0.24; BUCHO.userData.head.add(REDF);
function redFace(k) { REDF.material.opacity = 0.28 * k; REDF.visible = k > 0.01; }
const BUKA = [makeSuit({ jacket: '#2e3442', tie: '#3a6ab2' }), makeSuit({ woman: true, jacket: '#5a4a6a', hair: '#3a2620' }), addKnees(makeSuit({ jacket: '#4a5a4a', tie: '#c8a030' }))]; BUKA.forEach(p => S.add(p));
const WAKATE = BUKA[2];
const BENTO = BUKA.slice(0, 2).map(() => { const g = new THREE.Group(); const b = box(0.36, 0.08, 0.24, mat('#2a2e38')); g.add(b); const r = box(0.16, 0.02, 0.2, mat('#fbfbf6')); r.position.set(-0.08, 0.05, 0); g.add(r); const o = box(0.12, 0.03, 0.18, mat('#e8782a')); o.position.set(0.09, 0.05, 0); g.add(o); S.add(g); return g; });

// ---------- A：昼休みの会議室（原点） ----------
room({ x: 0, w: 9, d: 7, h: 3.0, wall: '#e6e9ee', floor: '#a8aeb8' });
const LTABLE = makeTable({ w: 3.6, d: 1.0, h: 0.72, color: '#c9a77a' }); LTABLE.position.set(0, 0, -2.6); S.add(LTABLE);
const WBD = box(2.6, 1.1, 0.05, mat('#fbfcfd')); WBD.position.set(1.6, 1.9, -3.4); S.add(WBD);
const WIN0 = box(1.8, 1.2, 0.05, new THREE.MeshBasicMaterial({ color: '#bfe0f0' })); WIN0.position.set(-1.8, 1.9, -3.4); S.add(WIN0);
const MAT = flat(2.2, 0.8, '#5a9ad0', 0, 0, -0.8, 0.012);
const TIMER = makeTimer({ w: 0.9, h: 0.38 }); S.add(TIMER);
const puru = label('プルプル', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.6 }); S.add(puru);
const kanroku = label('腹は 貫禄だ', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.0 }); S.add(kanroku);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const kenshin = label('健康診断の 結果', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.1 }); S.add(kenshin);
const beta = label('ベタッ', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.6 }); S.add(beta);
const kuzureru = label('30秒で 崩れる', { w: 768, size: 100, color: '#fff', bg: 'rgba(110,116,128,.96)', sx: 0.9 }); S.add(kuzureru);
const massugu = label('まっすぐ', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.65 }); S.add(massugu);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); sparkA.init([[0, 0.6, 0]], 0.8, 0.5);
const TIMER2 = makeTimer({ w: 0.7, h: 0.3 }); S.add(TIMER2);

// ---------- B：研究（x=60） ----------
const BX = 60;
flat(30, 20, '#3a3448', BX, -2);
const BACKB = box(18, 8, 0.2, mat('#2c2838')); BACKB.position.set(BX, 4, -9); S.add(BACKB);
const C30 = (() => { const n = 30, cols = 6; const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.6, 0.24), mat('#7fc8ff'), n); const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { M.makeTranslation(BX - 2.9 + (i % cols) * 0.42, 0.3, -1.4 - Math.floor(i / cols) * 0.42); m.setMatrixAt(i, M); } S.add(m); return m; })();
const C31 = (() => { const n = 31, cols = 6; const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.6, 0.24), mat('#9aa0aa'), n); const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { M.makeTranslation(BX + 0.8 + (i % cols) * 0.42, 0.3, -1.4 - Math.floor(i / cols) * 0.42); m.setMatrixAt(i, M); } S.add(m); return m; })();
const lab30 = label('プランク 30人', { w: 768, size: 96, color: '#fff', bg: 'rgba(52,128,230,.96)', sx: 1.3 }); lab30.position.set(BX - 1.85, 1.2, -0.6); S.add(lab30);
const lab31 = label('しない 31人', { w: 768, size: 96, color: '#fff', bg: 'rgba(110,116,130,.96)', sx: 1.3 }); lab31.position.set(BX + 1.85, 1.2, -0.6); S.add(lab31);
const KINDS = ['ふつう', 'ひじ', '横'].map(s => { const l = label(s, { w: 384, size: 100, color: '#fff', bg: 'rgba(230,120,30,.98)', sx: 0.55 }); S.add(l); return l; });
const BARB = [['はじめ', '#9aa0aa'], ['12週後', '#e8782a']].map(([n, c]) => { const b = box(0.9, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 512, size: 92, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.7 }); S.add(l); const v = label('', { w: 600, size: 110, color: c, stroke: 14, strokeColor: '#1a1a22', sx: 0.85 }); v.material.depthTest = false; v.renderOrder = 9; S.add(v); return { b, l, v }; });
const muri = label('腰が痛い人は 無理しない', { w: 1100, size: 90, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.6 }); S.add(muri);
const chiisai = label('若い人の 小さな研究', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 1.15 }); S.add(chiisai);
const hekomu = label('お腹がへこむ とは言っていない', { w: 1200, size: 86, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 1.6 }); S.add(hekomu);

// ---------- C：部長の机（x=100） ----------
const CX = 100;
room({ x: CX, w: 8, d: 6, h: 3.0, wall: '#dfe3e8', floor: '#8a8f99' });
const DESK = makeTable({ w: 1.8, d: 0.9, h: 0.74, color: '#8a6a4c' }); DESK.position.set(CX, 0, -1.6); S.add(DESK);
const DRAWER = new THREE.Group(); { const b = box(0.9, 0.18, 0.7, mat('#7a5a3e')); DRAWER.add(b); const h = box(0.3, 0.04, 0.04, mat('#c8b070')); h.position.set(0, 0, 0.37); DRAWER.add(h); } S.add(DRAWER);
const KDOC = makeDoc({ title: '健康診断', rows: ['腹囲', '血圧', '判定'], head: '#c8242c', w: 0.6, h: 0.8 }); KDOC.userData.fill(2, '要再検査'); S.add(KDOC);
const futa = label('ふた', { w: 384, size: 130, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.55 }); S.add(futa);

const LABELS = [puru, kanroku, katamaru, kenshin, beta, kuzureru, massugu, muri, chiisai, hekomu, futa, ...KINDS, ...BARB.flatMap(x => [x.l, x.v])];
function reset() {
  [BUCHO, WAKATE].forEach(p => { fitReset(p); p.visible = false; p.position.set(0, -50, 0); });
  BUKA.slice(0, 2).forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); el.flash.style.opacity = 0; sweat.userData.set(0); redFace(0); sparkA.set(0);
  TIMER.visible = false; TIMER2.visible = false; BARB.forEach(x => x.b.visible = false); C30.visible = C31.visible = true; lab30.visible = lab31.visible = true; BENTO.forEach(b => b.visible = false); KDOC.visible = false;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
// プランク：k=1 まっすぐ（ひじで支える）… 0 お腹が床。頭は +x
function plank(p, x, z, k = 1, shake = 0, t = 0, ry = Math.PI / 2) {
  const s = p.scale.y; const th = Math.PI / 2 - 0.42 * k; p.visible = true; p.rotation.set(th, ry, 0);
  p.position.set(x, (0.06 + 0.1 * (1 - k)) * s + Math.sin(t * 40) * 0.006 * shake, z);
  p.userData.arms.forEach((a, i) => a.rotation.set(-th + Math.sin(t * 45 + i) * 0.03 * shake, 0, (i ? -1 : 1) * 0.05));
  p.userData.head.rotation.x = -0.9;
}
function setTimer(T, s, col, x, y, z, sc = 1) { T.visible = true; T.userData.set(s, col); T.position.set(x, y, z); T.scale.setScalar(sc); }
const mmss = (sec) => sec >= 60 ? '1:00' : '0:' + String(Math.max(0, sec)).padStart(2, '0');
// 部下2人：弁当を持って立つ（右手に弁当）
function bukaStand(look = 1) {
  BUKA.slice(0, 2).forEach((p, i) => { p.visible = true; p.position.set(-0.55 + i * 1.1, 0, -1.35 - i * 0.15); p.rotation.y = 0.15 - i * 0.3; p.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0)); p.userData.head.rotation.x = 0.35 * look;
    p.updateMatrixWorld(); const v = new THREE.Vector3(0, 0.95, 0.45); p.localToWorld(v); BENTO[i].visible = true; BENTO[i].position.copy(v); BENTO[i].rotation.y = p.rotation.y; });
}
const BX0 = -0.85, BZ0 = 0.0; // 部長がプランクする位置（頭は +x）
const TP = 0.25;
function thumbCam(u = 0) { look(lerp(0.25, 0.15, u), lerp(1.9, 1.85, u), lerp(4.0, 3.8, u), 0.0, 0.7, -0.3, 50); }
function floorCam(u = 0) { look(lerp(0.25, 0.15, u), lerp(1.9, 1.8, u), lerp(4.0, 3.7, u), 0.0, 0.4, -0.3, 50); }
function shot0(t) { // 0秒＝サムネ：昼休みの会議室で、床に伏せた部長の頭の上に 1:00 のタイマーが出て、お腹がプルプル震える
  reset(); lift(0); plank(BUCHO, BX0, BZ0, 0.9, t > TP ? 1.6 : 0, t); bukaStand(1);
  const k = easeOut(clamp(t / 0.25)); setTimer(TIMER, t > TP ? mmss(60 - Math.floor((t - TP) * 2)) : '1:00', '#7dff8a', 0.0, 1.0, BZ0, 0.6 + 0.4 * k);
  if (t > TP) { sweat.userData.set(clamp((t - TP) / 0.6), t); say(puru, t, TP + 0.1, 0.75, 0.35, BZ0 + 0.4, 0.45); }
  thumbCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // 腹は貫禄だ と言っていた部長を見て、部下たちが弁当を持ったまま固まる
  reset(); lift(150); plank(BUCHO, BX0, BZ0, 0.9, 1.2, t); bukaStand(1); sweat.userData.set(1, t); redFace(clamp(t / d));
  if (t > d * 0.4) say(katamaru, t, d * 0.4, 0.0, 2.3, -1.4, 0.36);
  const u = ease(clamp(t / d)); look(lerp(0.7, 0.5, u), 1.7, lerp(3.7, 3.3, u), 0.0, 0.95, -0.7, 50);
  return S;
}
function sKanroku(t, d) { // 部下たちの不満から。健康診断の結果が出るたびに、腹は貫禄、と聞かされる
  reset(); lift(150); BUCHO.visible = true; BUCHO.position.set(0.6, 0, -0.3); BUCHO.rotation.y = -0.3; BUCHO.userData.arms[1].rotation.set(-0.5, 0, -0.6); BUCHO.userData.arms[0].rotation.set(-0.5, 0, 0.6); bukaStand(0.2);
  BUKA.slice(0, 2).forEach(p => p.rotation.y = 0.5);
  say(kenshin, t, 0.2, 0.6, 2.55, -0.3, 0.9); if (t > d * 0.45) say(kanroku, t, d * 0.45, 1.25, 1.85, 0.0, 0.8);
  look(0.6, 1.8, 3.8, 0.1, 1.3, -0.3, 50);
  return S;
}
function sDay1(t, d) { // 1日目。1分のはずが、28秒でお腹が床につく
  reset(); lift(150); const sec = Math.min(28, Math.floor(t * 28 / (d * 0.65))); const fall = sec >= 28;
  plank(BUCHO, BX0, BZ0, fall ? lerp(0.9, 0, clamp((t - d * 0.65) / 0.25)) : 0.9, 1 + sec / 14, t); sweat.userData.set(clamp(sec / 10), t); redFace(sec / 40);
  setTimer(TIMER, mmss(60 - sec), fall ? RED : '#7dff8a', 0.0, 1.15, BZ0, 0.75);
  if (fall) say(beta, t, d * 0.65, 0.3, 0.3, BZ0 + 0.5, 0.5);
  setHud('ぽっこりお腹の部長', '1日目', 1);
  floorCam(0.6);
  return S;
}
function sWeek1(t, d) { // 1週間後。45秒。笑っていた若手が横で挑戦して、30秒で崩れる
  reset(); lift(150); const sec = Math.min(45, Math.floor(t * 45 / (d * 0.6)));
  plank(BUCHO, BX0, BZ0, 0.95, 0.6, t); sweat.userData.set(0.6, t); setTimer(TIMER, mmss(60 - sec), '#ffd27a', 0.0, 1.15, BZ0, 0.7);
  const s2 = Math.min(30, Math.floor(t * 30 / (d * 0.55))); const fall = s2 >= 30;
  plank(WAKATE, BX0, BZ0 + 1.05, fall ? lerp(1, 0, clamp((t - d * 0.55) / 0.25)) : 1, 2, t); setTimer(TIMER2, mmss(60 - s2), fall ? RED : '#7dff8a', 0.0, 0.75, BZ0 + 1.05, 0.55);
  if (fall) say(kuzureru, t, d * 0.55, 0.0, 1.2, BZ0 + 1.05, 0.6);
  setHud('ぽっこりお腹の部長', '1週間後', 1);
  look(0.3, 3.0, 4.4, 0.0, 0.3, 0.4, 50);
  return S;
}
function sMonth(t, d) { // 1か月後。タイマーが 0:00 になっても、部長の体がまっすぐのまま
  reset(); lift(150); const sec = Math.min(60, Math.floor(t * 60 / (d * 0.45)));
  plank(BUCHO, BX0, BZ0, 1, 0, t); setTimer(TIMER, sec >= 60 ? '0:00' : mmss(60 - sec), sec >= 60 ? '#9be86a' : '#7dff8a', 0.0, 1.15, BZ0, 0.75);
  if (sec >= 60) { sparkA.set(clamp((t - d * 0.45) / 0.8)); say(massugu, t, d * 0.5, 0.75, 0.35, BZ0 + 0.4, 0.5); }
  bukaStand(1); BUKA.slice(0, 2).forEach(p => p.userData.head.rotation.x = 0.3);
  setHud('ぽっこりお腹の部長', '1か月後', 1);
  floorCam(0.8);
  return S;
}
function sDoko(t, d) { // でも、1分のプランクで、体はどこまで変わるのか
  reset(); lift(150); plank(BUCHO, BX0, BZ0, 1, 0.3, t);
  const u = ease(clamp(t / d)); look(lerp(0.6, 1.4, u), lerp(1.0, 2.2, u), lerp(2.2, 4.0, u), 0.0, 0.45, BZ0, 50);
  return S;
}
function studyCam(u = 0) { look(BX, lerp(4.2, 4.5, u), lerp(8.4, 9.0, u), BX, 0.7, -2.0, 50); }
function sStudy(t, d) { // 韓国の大学生61人で、12週間確かめた研究がある
  reset(); lift(160); studyCam(ease(clamp(t / d)));
  setTop('プランクの研究（韓国・2024年）', Math.round(61 * easeOut(clamp((t - 0.3) / 1.2))) + '人', fade(t, 0.3, d, 0.25), BLUE); setHud('20代前半の大学生', '12週間', 1);
  return S;
}
function sKinds(t, d) { // 1分ずつのプランクを3種類、週に3回
  reset(); lift(150); const ph = Math.min(2, Math.floor(t / (d / 3)));
  if (ph === 2) { BUCHO.visible = true; BUCHO.rotation.set(0, Math.PI / 2, 1.2); BUCHO.position.set(BX0 + 0.3, 0.06, BZ0); BUCHO.userData.arms[0].rotation.set(0, 0, -1.2); BUCHO.userData.arms[1].rotation.set(0, 0, 0.4); BUCHO.rotation.set(0, 0, 0); BUCHO.rotation.z = 1.2; BUCHO.rotation.y = 0; }
  else plank(BUCHO, BX0, BZ0, ph === 1 ? 0.75 : 1, 0.4, t);
  say(KINDS[ph], t, ph * d / 3, 0.0, 1.2, BZ0, 0.5);
  setHud('各1分・3〜5セット', '週3回・指導つき', 1);
  floorCam(0.5);
  return S;
}
function barCam() { look(BX + 0.0, 1.6, 6.6, BX, 1.2, 0.6, 50); }
function sSitup(t, d) { // 上体起こしの回数は、平均22.6回から35.6回に増えた
  reset(); lift(220); C30.visible = C31.visible = false; lab30.visible = lab31.visible = false; const k = easeOut(clamp((t - 0.5) / 1.2)); const hs = [22.6 / 21, lerp(22.6, 35.6, k) / 21];
  BARB.forEach((x, i) => { const h = hs[i]; x.b.visible = true; x.b.scale.y = h; x.b.position.set(BX - 0.7 + i * 1.4, h / 2, 0.6); x.l.visible = true; x.l.position.set(BX - 0.7 + i * 1.4, h + 0.75, 0.9); x.l.userData.size(0.55); x.v.visible = true; x.v.userData.set((i ? lerp(22.6, 35.6, k) : 22.6).toFixed(1) + '回'); x.v.position.set(BX - 0.7 + i * 1.4, h + 0.3, 0.9); });
  setTop('1分間の上体起こし（プランク組・平均）', '+' + Math.round(55 * k) + '%', fade(t, 0.5, d, 0.25), GREEN); setHud('Park ほか', 'Eur J Sport Sci 2024年', 1);
  barCam();
  return S;
}
function sChui(t, d) { // ただし若い人の小さな研究。腰が痛い人は無理しないで
  reset(); lift(160); studyCam(1); say(chiisai, t, 0.2, BX, 2.2, -0.6, 1.1); if (t > d * 0.4) say(muri, t, d * 0.4, BX, 1.55, 0.2, 1.45);
  return S;
}
function sKekka(t, d) { // 結果：1分ずつのプランクを12週続けて、上体起こしが約1.5倍できる体になった。お腹がへこむとは、研究は言っていない
  reset(); lift(150); plank(BUCHO, BX0, BZ0, 1, 0, t); setTimer(TIMER, '0:00', '#9be86a', 0.0, 1.15, BZ0, 0.75); sparkA.set(clamp(t / 2));
  if (t > d * 0.62) say(hekomu, t, d * 0.62, 0.0, 1.85, -0.6, 1.3);
  setTop('結果', '上体起こし 約1.5倍', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.2, 0.3, u), lerp(1.4, 1.7, u), lerp(3.1, 3.9, u), 0.0, 0.75, -0.3, 50);
  return S;
}
function sFuta(t, d) { // 腹は貫禄 は、自信の言葉じゃなく、健康診断の紙を、引き出しにしまうための、ふただったのかもしれない
  reset(); lift(150); BUCHO.visible = true; BUCHO.position.set(CX - 1.2, 0, -1.3); BUCHO.rotation.y = Math.PI / 2 + 0.3; BUCHO.userData.arms.forEach(a => a.rotation.set(-0.9, 0, 0));
  const k = clamp((t - d * 0.25) / (d * 0.3)); const o = 1 - ease(clamp((t - d * 0.6) / (d * 0.15)));
  DRAWER.position.set(CX, 0.6, -1.6 + 0.55 * (k < 1 ? ease(clamp(t / (d * 0.2))) : o));
  KDOC.visible = true; KDOC.rotation.set(-Math.PI / 2, 0, 0); KDOC.position.set(CX, lerp(1.1, 0.7, ease(k)), DRAWER.position.z);
  KDOC.visible = t < d * 0.7;
  if (t > d * 0.6) say(futa, t, d * 0.65, CX + 0.5, 1.3, -1.1, 0.5);
  if (t > d * 0.2) say(kanroku, t, d * 0.2, CX - 0.9, 1.95, -1.3, 0.65);
  look(CX + 0.4, 1.8, 2.9, CX - 0.4, 1.0, -1.4, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); plank(BUCHO, BX0, BZ0, 0.9, 1.2, t); bukaStand(1); sweat.userData.set(0.6, t); setTimer(TIMER, mmss(60 - Math.floor(t * 2)), '#7dff8a', 0.0, 1.0, BZ0, 1.0); thumbCam(0); return S; }

const NARR = { '腹': 'はら', '貫禄': 'かんろく', '言っていた': 'いっていた', '部長': 'ぶちょう', '見て': 'みて', '部下たち': 'ぶかたち', '弁当': 'べんとう', '持った': 'もった', '固まる': 'かたまる', '不満': 'ふまん', '健康診断': 'けんこうしんだん', '結果': 'けっか', '出る': 'でる', '聞かされる': 'きかされる', '1日目': 'いちにちめ', '1分': 'いっぷん', '28秒': 'にじゅうはちびょう', 'お腹': 'おなか', '床': 'ゆか', '1週間後': 'いっしゅうかんご', '45秒': 'よんじゅうごびょう', '笑っていた': 'わらっていた', '若手': 'わかて', '横': 'よこ', '挑戦': 'ちょうせん', '30秒': 'さんじゅうびょう', '崩れる': 'くずれる', '1か月後': 'いっかげつご', '0:00': 'ゼロ', '体': 'からだ', '変わる': 'かわる', '韓国': 'かんこく', '大学生': 'だいがくせい', '61人': 'ろくじゅういちにん', '12週間': 'じゅうにしゅうかん', '確かめた': 'たしかめた', '研究': 'けんきゅう', '1分ずつ': 'いっぷんずつ', '3種類': 'さんしゅるい', '週に3回': 'しゅうにさんかい', '上体起こし': 'じょうたいおこし', '回数': 'かいすう', '平均': 'へいきん', '22.6回': 'にじゅうにてんろっかい', '35.6回': 'さんじゅうごてんろっかい', '増えた': 'ふえた', '若い人': 'わかいひと', '小さな': 'ちいさな', '腰': 'こし', '痛い': 'いたい', '無理': 'むり', '結果：': '結果、', '12週': 'じゅうにしゅう', '続けて': 'つづけて', '約1.5倍': 'やくいってんごばい', '言っていない': 'いっていない', '自信': 'じしん', '言葉': 'ことば', '紙': 'かみ', '引き出し': 'ひきだし', '今': 'いま', '何秒': 'なんびょう' };
const P = planTimes([
  ['腹は貫禄だ と言っていた<br>部長を見て、', (t, d) => sKatamaru(t, 2 * d)],
  ['部下たちが弁当を<br>持ったまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['部下たちの不満から。<br>健康診断の結果が出るたびに、', (t, d) => sKanroku(t, 2 * d)],
  ['腹は貫禄、と聞かされる。', (t, d) => sKanroku(t + d, 2 * d)],
  ['1日目。1分のはずが、<br>28秒でお腹が床につく。', sDay1],
  ['1週間後。45秒。<br>笑っていた若手が横で挑戦して、', (t, d) => sWeek1(t, 2 * d)],
  ['30秒で崩れる。', (t, d) => sWeek1(t + d, 2 * d)],
  ['1か月後。タイマーが<br>0:00 になっても、', (t, d) => sMonth(t, 2 * d)],
  ['部長の体がまっすぐのまま。', (t, d) => sMonth(t + d, 2 * d)],
  ['でも、1分のプランクで、<br>体はどこまで変わるのか。', sDoko],
  ['韓国の大学生61人で、<br>12週間確かめた研究がある。', sStudy],
  ['1分ずつのプランクを<br>3種類、週に3回。', sKinds],
  ['上体起こしの回数は、', (t, d) => sSitup(t, 2 * d)],
  ['平均22.6回から<br>35.6回に増えた。', (t, d) => sSitup(t + d, 2 * d)],
  ['ただし若い人の小さな研究。<br>腰が痛い人は無理しないで。', sChui],
  ['結果：1分ずつのプランクを<br>12週続けて、', (t, d) => sKekka(t, 3 * d)],
  ['上体起こしが約1.5倍<br>できる体になった。', (t, d) => sKekka(t + d, 3 * d)],
  ['お腹がへこむとは、<br>研究は言っていない。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['腹は貫禄 は、自信の言葉じゃなく、', (t, d) => sFuta(t, 3 * d)],
  ['健康診断の紙を、<br>引き出しにしまうための、', (t, d) => sFuta(t + d, 3 * d)],
  ['ふただったのかもしれない。', (t, d) => sFuta(t + 2 * d, 3 * d)],
  ['今やってみて。<br>プランク、何秒いけた？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0755',
    v2: true,
    trial: true,
    remakeOf: '0708',
    tt: 'main',
    hookLine: '昼休みの会議室で、床に伏せた部長の頭の上に 1:00 のタイマーが出て、ベルトの上のお腹がプルプル震える。',
    series: '人体の限界',
    hookType: 'H1',
    cat: '体・健康',
    title: 'もしもぽっこりお腹の部長が、毎日1分プランクしたら？',
    titleHtml: 'もしもぽっこりお腹<br>の部長が、毎日<br>1分プランクしたら？',
    mood: 'hopeful', seed: 755, hits: [TP, P.at(15), P.at(20)], risers: [P.at(9)], impacts: [P.at(10, 0.6), P.at(13, 0.5)],
    sfx: [[0.05, 'alarm'], [TP, 'meter', 0.3], [P.at(0, 0.3), 'bubble'], [P.at(4, 2.0), 'poof'], [P.at(6, 0.2), 'poof'], [P.at(8, 0.3), 'bubble'], [P.at(14, 0.5), 'alarm'], [P.at(20, 0.3), 'whoosh']],
    narr: NARR,
    ask: '今やってみて。プランク、何秒いけた？',
    caption: 'もしもぽっこりお腹の部長が、毎日1分プランクしたら？\n\n腹は貫禄だ と言っていた部長を見て、部下たちが弁当を持ったまま固まる。\n部下たちの不満から。健康診断の結果が出るたびに、腹は貫禄、と聞かされる。\n1日目。1分のはずが、28秒でお腹が床につく。\n1週間後。45秒。笑っていた若手が横で挑戦して、30秒で崩れる。\n1か月後。タイマーが 0:00 になっても、部長の体がまっすぐのまま。\nでも、1分のプランクで、体はどこまで変わるのか。\n韓国の大学生61人で、12週間確かめた研究がある。\n1分ずつのプランクを3種類、週に3回。\n上体起こしの回数は、平均22.6回から35.6回に増えた。\nただし若い人の小さな研究。腰が痛い人は無理しないで。\n\n結果：1分ずつのプランクを12週続けて、上体起こしが約1.5倍できる体になった。お腹がへこむとは、研究は言っていない。\n腹は貫禄 は、自信の言葉じゃなく、健康診断の紙を、引き出しにしまうための、ふただったのかもしれない。\n\n※研究は20代前半の大学生で、ふつう・ひじ・横のプランクを各1分、3〜5セットずつ、指導つきで週3回。腰痛・妊娠中・持病のある人は無理をしないで。登場する人物は架空です\n\n今やってみて。プランク、何秒いけた？ コメントで教えて。\n\n出典：Park ほか European Journal of Sport Science（2024年）韓国の大学生61人のランダム化比較試験（1分間の上体起こし 22.6回→35.6回）',
    hashtags: ['もしもラボ', 'もしも', 'プランク', '体幹', '人体の限界'],
    endStats: [['プランクの研究', '61人・12週間', '韓国・2024年'], ['1分間の上体起こし', '22.6回→35.6回', 'プランク組の平均'], ['プランク', '各1分×3種類', '週3回']],
    sources: '出典：Park ほか European Journal of Sport Science（2024年）',
  },
});
