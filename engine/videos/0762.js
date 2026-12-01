import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeBed, makeAlarm, makeTable } from '../scenes/home.js';

// もしも休日の寝だめを、1時間だけにしたら？（人体の限界・台本 S173）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。平日がんばったから と土日は昼過ぎまで寝て、日曜の夜に眠れない会社員の回
// 数字（一次資料で確認・2026/12/01）：厚生労働省の健康情報サイト（kennet.mhlw.go.jp）の睡眠の解説
//  リーフレット 良い目覚めは良い眠りから（leaf-sleep.pdf の 自分のソーシャルジェットラグを知る）：
//   平日に最低6時間の睡眠時間を確保している人では、休日に短時間（1時間程度）の寝だめをすることで、寝だめをしない場合より寿命が延びると報告されています。
//   ただし、2時間以上の寝だめや平日に睡眠時間が短い人の寝だめには、寿命を延ばす効果がないことに注意が必要です。
//   休日の寝だめの習慣は慢性的な睡眠不足の現れです。
//  解説書（guide-sleep.pdf）：元の研究は米国の成人3,128名（40〜64歳）の観察研究。研究の数字（何%など）は画面に出さない
// 5時間・1週目〜3週目の変化は筋の中の描写。睡眠を削る回ではない。実在のアプリ・ロゴは出さない

const GOLD = '#ffd27a', GREEN = '#9be86a', GRAY = '#b8bcc4';
const { S, flat, room, hemi } = makeSet({ bg: '#e8e0d4', ground: '#8a7a6a' }); hemi.intensity = 1.3;
const ME = makeMan({ shirt: '#8ab0d8', pants: '#8ab0d8', hair: '#2a211c' }); S.add(ME); const sweatM = makeSweat(); ME.userData.head.add(sweatM);
const WIFE = makeWoman({ shirt: '#e8a0b8', hair: '#3a2620', pants: '#4a4f5e' }); S.add(WIFE);
const KID = makeMan({ shirt: '#f2c14e', pants: '#3b3f4a', hair: '#2a2220', scale: 0.62 }); S.add(KID);
const STUDENT = makeMan({ shirt: '#7a8aa8', pants: '#3b3f4a', hair: '#3a2a22' }); S.add(STUDENT);
const HUG = box(0.46, 0.2, 0.34, mat('#f4f0e8')); S.add(HUG); // 抱き枕がわりの枕
const COVER = box(1.4, 0.14, 1.25, mat('#5d7fb3')); S.add(COVER); // 体の上の掛け布団
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; } // 最初の1回だけ（毎コマ決め直すとチラつく）

// ---------- A：寝室（原点） ----------
room({ x: 0, w: 7, d: 5, h: 3.0, wall: '#ece4d6', floor: '#a8865e' });
const BED = makeBed({ blanket: '#7a98c8' }); BED.position.set(0, 0, -1.0); S.add(BED);
const WIN = box(1.6, 1.2, 0.05, new THREE.MeshBasicMaterial({ color: '#cfe6f8' })); WIN.position.set(1.9, 1.7, -2.42); S.add(WIN);
const CUR = [-1, 1].map(s => { const c = box(0.45, 1.5, 0.06, mat('#c8a46a')); c.position.set(1.9 + s * 0.85, 1.65, -2.36); S.add(c); return c; });
const ALARM = makeAlarm(); ALARM.position.set(-1.1, 0.55, -1.9); ALARM.scale.setScalar(0.5); S.add(ALARM);
const NSTAND = box(0.5, 0.55, 0.45, mat('#9a7a58')); NSTAND.position.set(-1.1, 0.275, -1.9); S.add(NSTAND);
const NEDAME = label('寝だめ 5時間', { w: 900, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.05 }); S.add(NEDAME);
const shu = label('シュッ', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.5 }); S.add(shu);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const iibun = label('平日がんばったから 土日は寝だめ', { w: 1300, size: 84, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.55 }); S.add(iibun);
const sunnari = label('すんなり', { w: 640, size: 110, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.75 }); S.add(sunnari);
const zzz = label('Zzz', { w: 384, size: 120, color: '#5a6aa8', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(zzz);
const mae = label('目覚ましの前に', { w: 900, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.0 }); S.add(mae);
const sakiokuri = label('支払いの先送り', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.0 }); S.add(sakiokuri);
const BILL = new THREE.Group(); { const b = box(0.36, 0.48, 0.02, mat('#fbfaf5')); BILL.add(b); const h = box(0.36, 0.09, 0.025, mat('#c8242c')); h.position.y = 0.2; BILL.add(h); for (let i = 0; i < 3; i++) { const l = box(0.26, 0.02, 0.026, mat('#9aa0aa')); l.position.y = 0.06 - i * 0.08; BILL.add(l); } } S.add(BILL);

// ---------- B：居間の昼ごはん（x=50） ----------
const BX = 50;
room({ x: BX, w: 8, d: 6, h: 3.0, wall: '#f2e8d6', floor: '#b8966a' });
const TABLE = makeTable({ w: 1.6, d: 0.9, h: 0.72, color: '#c9a77a' }); TABLE.position.set(BX, 0, -1.2); S.add(TABLE);
const DISHES = []; for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.06, 14), mat('#f4f4f2')); d.position.set(BX - 0.5 + i * 0.5, 0.78, -1.2 + (i === 1 ? 0.2 : -0.1)); S.add(d); const f = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(['#e8a03a', '#7ab060', '#d86a4a'][i])); f.scale.y = 0.6; f.position.set(d.position.x, 0.82, d.position.z); S.add(f); }
const hiru = label('日曜 12:00', { w: 768, size: 110, color: '#fff', bg: 'rgba(30,34,44,.96)', sx: 0.75 }); S.add(hiru);
const issho = label('家族と 昼ごはん', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.0 }); S.add(issho);

// ---------- C：国の解説（x=100） ----------
const CX = 100;
flat(30, 20, '#2c3446', CX, -2);
const BACKC = box(18, 10, 0.2, mat('#242a3a')); BACKC.position.set(CX, 5, -5); S.add(BACKC);
const BOOK = new THREE.Group(); { const c = box(1.6, 2.1, 0.08, mat('#f4f4f0')); BOOK.add(c); const h = box(1.6, 0.36, 0.09, mat('#3a7fd0')); h.position.y = 0.87; BOOK.add(h); for (let i = 0; i < 6; i++) { const l = box(1.2, 0.05, 0.09, mat('#c8ccd4')); l.position.y = 0.45 - i * 0.22; BOOK.add(l); } } BOOK.position.set(CX, 2.0, -1); S.add(BOOK);
const kousei = label('厚生労働省 睡眠の解説', { w: 1100, size: 88, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.5 }); S.add(kousei);
const ROWS = [['平日6時間以上 ＋ 休日1時間', '寿命が延びる報告', '#5ab07a'], ['休日2時間以上の寝だめ', '効果なし', '#8a8f99'], ['平日が短い人の寝だめ', '効果なし', '#8a8f99']].map(([a, b, c]) => { const l = label(a, { w: 1100, size: 80, color: '#fff', bg: 'rgba(30,34,44,.94)', sx: 1.35 }); S.add(l); const r = label(b, { w: 800, size: 88, color: '#fff', bg: c === '#5ab07a' ? 'rgba(60,150,90,.97)' : 'rgba(110,116,128,.97)', sx: 0.95 }); S.add(r); return { l, r }; });
const sain = label('平日の寝不足のサイン', { w: 1000, size: 92, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.25 }); S.add(sain);

// ---------- D：大学生の部屋（x=150） ----------
const DX = 150;
room({ x: DX, w: 7, d: 5, h: 3.0, wall: '#d8d0e0', floor: '#8a7a6a' });
const BED2 = makeBed({ blanket: '#8a7ab0' }); BED2.position.set(DX, 0, -1.0); S.add(BED2);

const LABELS = [NEDAME, shu, katamaru, iibun, sunnari, zzz, mae, sakiokuri, hiru, issho, kousei, sain, ...ROWS.flatMap(x => [x.l, x.r])];
const PEOPLE = [ME, WIFE, KID, STUDENT];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0);
  HUG.visible = false; COVER.visible = false; BILL.visible = false; BOOK.visible = false; S.background.set('#e8e0d4'); hemi.intensity = 1.3; curtain(0);
}
function curtain(k) { CUR.forEach((c, i) => { c.position.x = 1.9 + (i ? 1 : -1) * lerp(0.4, 0.95, k); c.scale.x = lerp(2.0, 0.6, k); }); }
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
// 寝ている会社員（ベッドの上で仰向け。頭は枕の側 -z）
function lieOn(p, bx = 0, eyes = true) {
  p.visible = true; p.rotation.set(-Math.PI / 2, 0, 0); p.position.set(bx, 0.76, 0.95); p.userData.arms.forEach(a => a.rotation.set(0, 0, 0));
  COVER.visible = true; COVER.position.set(bx, 0.93, 0.42);
}
function hug(bx = 0) { HUG.visible = true; HUG.position.set(bx, 1.03, -0.02); ME.userData.arms[0].rotation.set(0, 0, -0.9); ME.userData.arms[1].rotation.set(0, 0, 0.9); }
function bedCam(u = 0) { look(lerp(1.9, 1.75, u), lerp(2.25, 2.15, u), lerp(0.9, 0.75, u), 0.0, 1.32, -0.55, 50); }
function sunday(on = true) { ALARM.userData.set('13:00', '#ff5a4a'); curtain(0.15); }

function shot0(t) { // 0秒＝サムネ：日曜の昼1時、布団の中の会社員の頭の上に、寝だめ 5時間 のタイマーが出て、1時間 にシュッと縮む
  reset(); lift(0); sunday(); lieOn(ME); hug();
  const on = t > TP; const k = on ? easeOut(clamp((t - TP) / 0.3)) : 0;
  NEDAME.userData.set(on ? '寝だめ 1時間' : '寝だめ 5時間');
  NEDAME.position.set(-0.1, 1.42, -0.8); NEDAME.visible = true; const sx = lerp(1.05, 0.95, k) * NEDAME.userData.fit; NEDAME.scale.set(sx, sx * NEDAME.userData.ar, 1);
  if (on) { NEDAME.material.color.set('#ffffff'); sparkA.init([[-0.1, 1.42, -0.8]], 0.6, 0.6); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(shu, t, TP, 0.6, 1.1, -0.3, 0.36); }
  bedCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
// 寝だめのチップ（赤→緑）
function tag(txt, green) { const b = green ? 'rgba(60,150,90,.97)' : 'rgba(214,30,40,.97)'; NEDAME.userData.set(txt); }
function sKatamaru(t, d) { // 枕を抱いたまま、会社員が目を開けて固まる
  reset(); lift(40); sunday(); lieOn(ME); hug(); sweatM.userData.set(clamp(t / d * 2), t); ME.userData.head.rotation.y = 0.0;
  say(NEDAME, t, -1, -0.1, 1.42, -0.8, 0.9); NEDAME.userData.set('寝だめ 1時間');
  if (t > d * 0.45) say(katamaru, t, d * 0.45, 0.35, 1.2, -0.75, 0.3);
  const u = ease(clamp(t / d)); look(lerp(1.7, 1.5, u), 2.0, lerp(0.6, 0.4, u), 0.0, 1.0, -0.75, 50);
  return S;
}
function sIibun(t, d) { // 本人の言い分から。平日がんばったから、土日は寝だめ
  reset(); lift(150); sunday(); lieOn(ME); hug();
  if (t > d * 0.3) say(iibun, t, d * 0.3, -0.1, 1.55, -0.8, 1.15);
  bedCam(0.5);
  return S;
}
function sWeek1(t, d) { // 1週目。日曜の朝、いつもより1時間遅いだけで布団を出て、昼ごはんを家族と食べる
  reset(); lift(150);
  if (t < d * 0.42) { // 布団を出る
    ALARM.userData.set('8:00', '#7fe08a'); curtain(0.9); hemi.intensity = 1.5; ME.visible = true; const k = ease(clamp(t / (d * 0.3)));
    ME.position.set(lerp(0.0, 0.9, k), 0, lerp(0.2, 0.6, k)); ME.rotation.y = lerp(0, 0.6, k); COVER.visible = true; COVER.position.set(0, 0.8, 0.15);
    poseWalk(ME, t * 6, k < 1 ? 0.6 : 0); ME.userData.arms[0].rotation.set(0, 0, -2.6 * k); ME.userData.arms[1].rotation.set(0, 0, 2.6 * k);
    say(ALARM_L, t, 0.1, -0.4, 2.0, -1.7, 1.15);
    look(1.8, 1.8, 3.4, 0.2, 1.2, -0.8, 50);
  } else { // 家族と昼ごはん
    S.background.set('#f2e8d6');
    [[ME, -0.55, -0.55, Math.PI], [WIFE, 0.55, -0.55, Math.PI], [KID, 0.0, -1.85, 0]].forEach(([p, x, z, ry]) => { p.visible = true; p.position.set(BX + x, 0, z); p.rotation.y = ry; poseSit(p); p.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0)); });
    KID.position.y = -0.24; say(hiru, t, d * 0.42, BX - 1.2, 2.0, -2.8, 0.7);
    if (t > d * 0.62) say(issho, t, d * 0.62, BX, 1.75, -1.4, 0.95);
    look(BX + 1.6, 1.9, 2.4, BX, 1.0, -1.2, 50);
  }
  setHud('寝だめは 1時間まで', '1週目', 1);
  return S;
}
const ALARM_L = label('いつもより1時間遅いだけ', { w: 1100, size: 84, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.25 }); S.add(ALARM_L); LABELS.push(ALARM_L);
function night() { S.background.set('#1c2030'); hemi.intensity = 0.55; curtain(0); }
function sWeek2(t, d) { // 2週目。日曜の夜、すんなり眠れる
  reset(); lift(150); night(); ALARM.userData.set('23:00', '#ff5a4a'); lieOn(ME); ME.userData.head.rotation.x = 0;
  if (t > d * 0.3) say(zzz, t, d * 0.3, 0.3, 1.2, -0.8, 0.3);
  if (t > d * 0.5) say(sunnari, t, d * 0.5, -0.1, 1.55, -0.8, 0.65);
  setHud('寝だめは 1時間まで', '2週目', 1);
  bedCam(0.6);
  return S;
}
function sWeek3(t, d) { // 3週目。月曜の朝、目覚ましの前に目が開く
  reset(); lift(150); curtain(0.2); hemi.intensity = 1.2; const k = clamp(t / (d * 0.5)); ALARM.userData.set(k < 1 ? '6:59' : '6:59', '#7fe08a');
  ME.visible = true; ME.position.set(-0.55, 0, -0.9); ME.rotation.y = -Math.PI / 2; poseSit(ME); ME.position.y = -0.39 + 0.16; ME.userData.arms[1].rotation.set(0, 0, 0.3 * k); ME.userData.head.rotation.y = 0.3;
  COVER.visible = true; COVER.position.set(0.1, 0.8, -0.2);
  if (t > d * 0.5) say(mae, t, d * 0.5, -0.7, 2.0, -1.4, 0.85);
  setHud('寝だめは 1時間まで', '3週目', 1);
  look(0.6, 1.75, 2.4, -0.55, 1.25, -1.1, 50);
  return S;
}
function sDemo(t, d) { // でも、寝だめは、本当に意味があるのか
  reset(); lift(150); sunday(); lieOn(ME); hug(); const u = ease(clamp(t / d));
  look(lerp(0.4, 0.15, u), lerp(1.9, 1.6, u), lerp(0.4, -0.1, u), 0.0, 0.85, -0.9, 50);
  return S;
}
function dataCam() { look(CX, 2.3, 4.6, CX, 2.2, -1, 50); }
function sKuni(t, d) { // 国の健康サイトの睡眠の解説に、こう書いてある（厚生労働省）
  reset(); lift(220); S.background.set('#242a3a'); BOOK.visible = true; BOOK.rotation.y = (1 - easeOut(clamp(t / 0.8))) * 0.6;
  say(kousei, t, 0.3, CX, 3.25, -0.6, 1.8);
  dataCam();
  return S;
}
function rows(n, t, t0s) { ROWS.forEach((x, i) => { if (i >= n) return; const y = 2.85 - i * 0.66; say(x.l, t, t0s[i], CX, y, -0.5, 1.6); say(x.r, t, t0s[i] + 0.5, CX, y - 0.3, -0.4, 0.9); }); }
function sRokujikan(t, d) { // 平日に6時間以上寝ている人は、休日に1時間ほどの寝だめで、寿命が延びるという報告がある
  reset(); lift(300); S.background.set('#242a3a'); rows(1, t, [0.3]); say(kousei, t, -1, CX, 3.25, -0.6, 1.8);
  setTop('平日6時間以上の人の休日（厚生労働省）', '寝だめ1時間ほど', fade(t, 0.4, d, 0.25), GREEN);
  dataCam();
  return S;
}
function sTadashi(t, d) { // ただし、2時間以上の寝だめや、平日に寝ていない人の寝だめには、その効果がない
  reset(); lift(300); S.background.set('#242a3a'); rows(3, t, [-1, 0.3, d * 0.45]); say(kousei, t, -1, CX, 3.25, -0.6, 1.8);
  setTop('2時間以上の寝だめ（厚生労働省）', '効果なし', fade(t, 0.4, d, 0.25), GRAY);
  dataCam();
  return S;
}
function sSain(t, d) { // 休日の寝だめのくせは、平日の寝不足のサイン
  reset(); lift(150); STUDENT.visible = true; STUDENT.rotation.set(-Math.PI / 2, 0, 0); STUDENT.position.set(DX, 0.76, 0.95); COVER.visible = true; COVER.position.set(DX, 0.93, 0.42); S.background.set('#d8d0e0');
  if (t > d * 0.35) say(sain, t, d * 0.35, DX - 0.35, 1.55, -0.6, 1.0);
  look(DX + 1.9, 2.25, 0.9, DX, 1.05, -0.55, 50);
  return S;
}
function sKekka(t, d) { // 結果：寝だめを1時間にしたら、月曜の朝がつらくなくなった。足りなかったのは、土日の睡眠じゃなく、平日の6時間だった
  reset(); lift(150); curtain(1); hemi.intensity = 1.5; ALARM.userData.set('7:00', '#7fe08a'); ME.visible = true; ME.position.set(0.7, 0, 0.3); ME.rotation.y = 0.2; ME.userData.arms[0].rotation.set(0, 0, -0.4);
  COVER.visible = true; COVER.position.set(0, 0.8, 0.15);
  setTop('結果：足りなかったのは', '平日の6時間', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(1.8, 2.1, u), 1.8, lerp(2.6, 3.0, u), 0.5, 1.2, -0.8, 50);
  return S;
}
function sSakiokuri(t, d) { // 土日の寝だめは、休けいじゃなく、平日の夜ふかしの支払いを、週末に先送りしていただけだったのかもしれない
  reset(); lift(150); sunday(); lieOn(ME); hug();
  if (t > d * 0.3) { BILL.visible = true; BILL.position.set(0.3, 1.25, -0.2); BILL.rotation.set(-0.5, 0, 0.2); BILL.scale.setScalar(easeOut(clamp((t - d * 0.3) / 0.3))); }
  if (t > d * 0.68) say(sakiokuri, t, d * 0.68, -0.1, 1.6, -0.8, 0.9);
  bedCam(0.8);
  return S;
}
function sAsk(t) { reset(); lift(150); sunday(); lieOn(ME); hug(); say(NEDAME, t, -1, -0.1, 1.42, -0.8, 0.9); NEDAME.userData.set('寝だめ 1時間'); bedCam(0); return S; }

const NARR = { '枕': 'まくら', '抱いた': 'だいた', '会社員': 'かいしゃいん', '目を開けて': 'めをあけて', '固まる': 'かたまる', '本人': 'ほんにん', '言い分': 'いいぶん', '平日': 'へいじつ', '土日': 'どにち', '寝だめ': 'ねだめ', '1週目': 'いっしゅうめ', '日曜': 'にちよう', '朝': 'あさ', '1時間': 'いちじかん', '遅い': 'おそい', '布団': 'ふとん', '出て': 'でて', '昼ごはん': 'ひるごはん', '家族': 'かぞく', '食べる': 'たべる', '2週目': 'にしゅうめ', '夜': 'よる', '眠れる': 'ねむれる', '3週目': 'さんしゅうめ', '月曜': 'げつよう', '目覚まし': 'めざまし', '前': 'まえ', '目が開く': 'めがあく', '本当': 'ほんとう', '意味': 'いみ', '国': 'くに', '健康': 'けんこう', '睡眠': 'すいみん', '解説': 'かいせつ', '書いてある': 'かいてある', '6時間以上': 'ろくじかんいじょう', '寝ている': 'ねている', '休日': 'きゅうじつ', '寿命': 'じゅみょう', '延びる': 'のびる', '報告': 'ほうこく', '2時間以上': 'にじかんいじょう', '寝ていない': 'ねていない', '効果': 'こうか', '寝不足': 'ねぶそく', '結果：': '結果、', '足りなかった': 'たりなかった', '6時間': 'ろくじかん', '休けい': 'きゅうけい', '夜ふかし': 'よふかし', '支払い': 'しはらい', '週末': 'しゅうまつ', '先送り': 'さきおくり', '何時': 'なんじ', '休み': 'やすみ' };
const P = planTimes([
  ['枕を抱いたまま、<br>会社員が目を開けて固まる。', sKatamaru],
  ['本人の言い分から。<br>平日がんばったから、土日は寝だめ。', sIibun],
  ['1週目。日曜の朝、いつもより<br>1時間遅いだけで布団を出て、', (t, d) => sWeek1(t, 2 * d)],
  ['昼ごはんを家族と食べる。', (t, d) => sWeek1(t + d, 2 * d)],
  ['2週目。日曜の夜、<br>すんなり眠れる。', sWeek2],
  ['3週目。月曜の朝、<br>目覚ましの前に目が開く。', sWeek3],
  ['でも、寝だめは、<br>本当に意味があるのか。', sDemo],
  ['国の健康サイトの睡眠の解説に、<br>こう書いてある（厚生労働省）。', sKuni],
  ['平日に6時間以上寝ている人は、<br>休日に1時間ほどの寝だめで、', (t, d) => sRokujikan(t, 2 * d)],
  ['寿命が延びるという<br>報告がある。', (t, d) => sRokujikan(t + d, 2 * d)],
  ['ただし、2時間以上の寝だめや、', (t, d) => sTadashi(t, 2 * d)],
  ['平日に寝ていない人の<br>寝だめには、その効果がない。', (t, d) => sTadashi(t + d, 2 * d)],
  ['休日の寝だめのくせは、<br>平日の寝不足のサイン。', sSain],
  ['結果：寝だめを1時間にしたら、<br>月曜の朝がつらくなくなった。', (t, d) => sKekka(t, 3 * d)],
  ['足りなかったのは、<br>土日の睡眠じゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['平日の6時間だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['土日の寝だめは、<br>休けいじゃなく、', (t, d) => sSakiokuri(t, 3 * d)],
  ['平日の夜ふかしの支払いを、', (t, d) => sSakiokuri(t + d, 3 * d)],
  ['週末に先送りしていただけ<br>だったのかもしれない。', (t, d) => sSakiokuri(t + 2 * d, 3 * d)],
  ['休みの日、何時まで寝てる？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0762',
    v2: true,
    tt: 'main',
    hookLine: '日曜の昼1時、布団の中の会社員の頭の上に、寝だめ 5時間 のタイマーが出て、1時間 にシュッと縮む。',
    series: '人体の限界',
    hookType: 'H1',
    cat: '体・健康',
    title: 'もしも休日の寝だめを、1時間だけにしたら？',
    titleHtml: 'もしも休日の<br>寝だめを、<br>1時間だけにしたら？',
    mood: 'calm', seed: 762, hits: [TP, P.at(9), P.at(15)], risers: [P.at(6)], impacts: [P.at(8, 0.4), P.at(11, 0.4), P.at(15, 0.1)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(2, 0.2), 'alarm'], [P.at(4, 0.4), 'bubble'], [P.at(5, 0.3), 'alarm'], [P.at(12, 0.3), 'meter', 0.4], [P.at(17, 0.3), 'whoosh']],
    narr: NARR,
    ask: '休みの日、何時まで寝てる？',
    caption: 'もしも休日の寝だめを、1時間だけにしたら？\n\n枕を抱いたまま、会社員が目を開けて固まる。\n本人の言い分から。平日がんばったから、土日は寝だめ。\n1週目。日曜の朝、いつもより1時間遅いだけで布団を出て、昼ごはんを家族と食べる。\n2週目。日曜の夜、すんなり眠れる。\n3週目。月曜の朝、目覚ましの前に目が開く。\nでも、寝だめは、本当に意味があるのか。\n国の健康サイトの睡眠の解説に、こう書いてある（厚生労働省）。\n平日に6時間以上寝ている人は、休日に1時間ほどの寝だめで、寿命が延びるという報告がある。\nただし、2時間以上の寝だめや、平日に寝ていない人の寝だめには、その効果がない。\n休日の寝だめのくせは、平日の寝不足のサイン。\n\n結果：寝だめを1時間にしたら、月曜の朝がつらくなくなった。足りなかったのは、土日の睡眠じゃなく、平日の6時間だった。\n土日の寝だめは、休けいじゃなく、平日の夜ふかしの支払いを、週末に先送りしていただけだったのかもしれない。\n\n休みの日、何時まで寝てる？ コメントで教えて。\n\n※登場する人物は架空です。1週目〜3週目の変化はこの回の描写です。眠れない・日中の眠気が強い状態が続く人は医療機関に相談を\n出典：厚生労働省 健康情報サイト 睡眠のリーフレット・解説書 良い目覚めは良い眠りから（平日に最低6時間の睡眠を確保している人では、休日に1時間程度の寝だめで寿命が延びると報告。2時間以上の寝だめや平日の睡眠が短い人の寝だめには効果がない。休日の寝だめの習慣は慢性的な睡眠不足の現れ）',
    hashtags: ['もしもラボ', 'もしも', '寝だめ', '睡眠', '人体の限界'],
    endStats: [['平日の睡眠', '最低6時間', '厚生労働省・睡眠の解説'], ['休日の寝だめ', '1時間ほどまで', '厚生労働省・睡眠の解説'], ['2時間以上の寝だめ', '効果なし', '厚生労働省・睡眠の解説']],
    sources: '出典：厚生労働省 健康情報サイト 睡眠の解説',
  },
});
