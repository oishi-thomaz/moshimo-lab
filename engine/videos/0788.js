import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeDeskIsland, poseClear, poseSit, TABLE_Y } from '../scenes/office.js';
import { makeTimer, fmtMS, planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';

// もしも早飯じまんの部長が、昼ごはんに15分かけたら？（人体の限界・台本 S190）
// 2026/12/07 ゆうと承認（投稿サーバーで ok）。昼の定食を5分でかきこんで 早飯も仕事のうち と言い、ゆっくり食べる部下を急かす部長の茶わんの上に 15:00 のタイマー（H1）。
// 後半で 画面を見ながら3分でおにぎりを流しこむ若手 にも返す
// 数字（一次資料で確認・2026/12/07）：Ohkuma T ほか（九州大学）Association between eating rate and obesity: a systematic review and meta-analysis.
//  Int J Obes 2015;39(11):1589-96（PubMed 26100137）。23の研究、早食いの肥満のオッズ比 2.15（95%信頼区間 1.84〜2.51）。
//  結論に ゆっくり食べる介入が体重に効くかはさらに研究が必要 とあるので、画面にも まだ確かめている途中 を出す。約2倍 は 2.15 の言い換え（画面に（オッズ比2.15））
// 5分・15分・3分は筋の中の数。実在の定食チェーンのロゴは出さない。部長の体型をばかにしない（叩くのは 部下を急かすふるまい）

const GOLD = '#ffd27a', BLUE = '#8ab0e8';
const { S, flat, room, hemi } = makeSet({ bg: '#efe6d6', ground: '#8a6a4a' }); hemi.intensity = 1.3;
const BUCHO = makeSuit({ old: true, jacket: '#3a3f4e', tie: '#8a6a3a', glasses: true, bald: true }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const BUKA = makeSuit({ woman: true, jacket: '#3a6a8a', hair: '#3a2620' }); S.add(BUKA); const sweatK = makeSweat(); BUKA.userData.head.add(sweatK);
const BUKA2 = makeSuit({ jacket: '#5a5a6a', tie: '#3a8a5a' }); S.add(BUKA2);
const WAKATE = makeMan({ shirt: '#e8e4dc', pants: '#2b3346', hair: '#2a211c' }); S.add(WAKATE); const sweatW = makeSweat(); WAKATE.userData.head.add(sweatW);
const HASHI = new THREE.Group(); for (const s of [-1, 1]) { const h = box(0.012, 0.012, 0.24, mat('#8a5a34')); h.position.set(s * 0.012, 0, 0.1); HASHI.add(h); } BUCHO.userData.arms[1].add(HASHI); HASHI.position.set(0, -0.66, 0.06); HASHI.rotation.x = 0.4;
const SOUP = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.07, 14), mat('#6a2a1a')); SOUP.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.01, 14), mat('#c89a5a')); s.position.y = 0.03; SOUP.add(s); } BUKA.userData.arms[1].add(SOUP); SOUP.position.set(0, -0.68, 0.1);
const ONIGIRI = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 3), mat('#f8f8f2')); ONIGIRI.rotation.x = Math.PI / 2; WAKATE.userData.arms[1].add(ONIGIRI); ONIGIRI.position.set(0, -0.7, 0.08);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

const TIMER = makeTimer({ w: 0.8, h: 0.34 }); S.add(TIMER);
const TIMER2 = makeTimer({ w: 0.7, h: 0.3 }); S.add(TIMER2);
const hayameshi = label('早飯も 仕事のうち', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(hayameshi);
const don = label('ドン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.36 }); S.add(don);
const pita = label('ピタッ', { w: 512, size: 110, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.4 }); S.add(pita);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const gofun = label('部長 5分で 完食', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(gofun);
const tatsu = label('こっちも 立たないと', { w: 1000, size: 92, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.9 }); S.add(tatsu);
const teMochi = label('手持ちぶさた', { w: 800, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.7 }); S.add(teMochi);
const onaka = label('おなか いっぱい', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.7 }); S.add(onaka);
const modoranakute = label('先に戻らなくて いい', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.9 }); S.add(modoranakute);
const sanpun = label('画面を見ながら 3分', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.9 }); S.add(sanpun);
const suwatte = label('最後まで 座っていい', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.9 }); S.add(suwatte);
const enchou = label('延長戦', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.6 }); S.add(enchou);
const akashi = label('仕事ができる 証？', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(akashi);

// ---------- A：定食屋（原点）。机をはさんで 部長（左）と部下（右） ----------
room({ x: 0, w: 8, d: 6, h: 3.0, wall: '#efe0c8', floor: '#8a6a4a' });
const TBL = makeTable({ w: 1.0, d: 1.4, h: 0.72, color: '#a8784a' }); TBL.position.set(0, 0, -1.4); S.add(TBL);
const TY = TBL.userData.topY;
function makeTray(x, z) {
  const g = new THREE.Group(); const t = box(0.46, 0.02, 0.34, mat('#3a2a20')); g.add(t);
  const rice = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.07, 14), mat('#f4f0e4')); b.position.y = 0.045; rice.add(b); const r = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff')); r.position.y = 0.075; rice.add(r); } rice.position.set(-0.1, 0, 0.06); g.add(rice);
  const soup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.07, 14), mat('#6a2a1a')); soup.position.set(0.1, 0.045, 0.06); g.add(soup);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.02, 16), mat('#f4f4f2')); plate.position.set(0, 0.02, -0.08); g.add(plate);
  const food = box(0.14, 0.04, 0.08, mat('#d8903a')); food.position.set(0, 0.05, -0.08); g.add(food);
  g.position.set(x, TY + 0.01, z); g.userData.rice = rice; g.userData.food = food; S.add(g); return g;
}
const TRAY_B = makeTray(0, -1.85); TRAY_B.rotation.y = 0;
const TRAY_K = makeTray(0, -0.95); TRAY_K.rotation.y = Math.PI;
const NOREN = box(2.0, 0.6, 0.04, mat('#2a3a6a')); NOREN.position.set(-2.2, 2.4, -2.9); S.add(NOREN);
const MENU = label('本日の定食', { w: 640, size: 100, color: '#2a1a00', bg: 'rgba(244,232,200,.98)', sx: 0.7 }); MENU.material.depthTest = true; S.add(MENU);

// ---------- B：オフィス（x=50） ----------
const BX = 50;
room({ x: BX, w: 9, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(BX, 0, -1.2); S.add(DI);

// ---------- C：数字（x=100） ----------
const CX = 100;
flat(30, 20, '#2c3446', CX, -2);
const BACKC = box(18, 10, 0.2, mat('#242a3a')); BACKC.position.set(CX, 5, -5); S.add(BACKC);
const BARS = [['ゆっくり', BLUE, 1], ['早食い', '#ff8a6a', 2.15]].map(([n, c, v]) => { const b = box(0.9, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 640, size: 96, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.55 }); S.add(l); return { b, l, v }; });

const LABELS = [hayameshi, don, pita, katamaru, gofun, tatsu, teMochi, onaka, modoranakute, sanpun, suwatte, enchou, akashi, MENU, ...BARS.map(b => b.l)];
const PEOPLE = [BUCHO, BUKA, BUKA2, WAKATE];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatB.userData.set(0); sweatK.userData.set(0); sweatW.userData.set(0);
  TIMER.visible = false; TIMER2.visible = false; DI.userData.monitors.forEach(m => m.visible = true); SOUP.visible = false; ONIGIRI.visible = false; HASHI.visible = true; BARS.forEach(b => b.b.visible = false);
  TRAY_B.userData.rice.scale.setScalar(1); TRAY_B.userData.food.visible = true; TRAY_K.visible = true; TRAY_B.visible = true;
  MENU.visible = false; MENU.position.set(1.6, 2.2, -2.9); MENU.userData.size(0.6);
  S.background.set('#efe6d6'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function bucho(eat = 0, t = 0) { BUCHO.visible = true; BUCHO.position.set(0, 0, -2.3); poseSit(BUCHO); BUCHO.rotation.y = 0; BUCHO.userData.arms[0].rotation.set(-1.15, 0, 0.15); BUCHO.userData.arms[1].rotation.set(-1.2 - eat * Math.abs(Math.sin(t * 14)) * 0.5, 0, -0.1); BUCHO.userData.head.rotation.x = 0.25; }
function buka(t = 0) { BUKA.visible = true; BUKA.position.set(0, 0, -0.5); poseSit(BUKA); BUKA.rotation.y = Math.PI; BUKA.userData.arms[1].rotation.set(-1.5, 0, -0.1); SOUP.visible = true; }
function timer(s, col = '#7dff8a', x = -0.35, y = 1.98, z = -2.0) { TIMER.visible = true; TIMER.position.set(x, y, z); TIMER.userData.set(s, col); }
function hookCam(u = 0) { look(lerp(1.85, 1.75, u), 1.85, lerp(0.7, 0.5, u), 0.0, 1.85, -1.6, 50); }
function shot0(t) { // 0秒＝サムネ：定食屋で 早飯も仕事のうち と箸をかきこんだ部長の茶わんの上に、15:00 のタイマーがドンと出て、箸がピタッと止まる
  reset(); lift(0); const on = t > TP; bucho(on ? 0 : 1, t); buka(t); MENU.visible = true;
  say(hayameshi, t, -1, -0.2, 1.45, -1.6, 0.65);
  timer(on ? '15:00' : '15:00', '#7dff8a'); TIMER.scale.setScalar(on ? easeOut(clamp((t - TP) / 0.15)) * 1 : 0.001); TIMER.visible = on;
  if (on) { BUCHO.userData.arms[1].rotation.set(-1.45, 0, -0.1); say(don, t, TP, -0.75, 1.75, -1.6, 0.26); say(pita, t, TP + 0.15, -0.35, 1.05, -1.5, 0.3); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; sparkA.init([[-0.35, 1.98, -2.0]], 0.3, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 向かいで急いで食べていた部下が、みそ汁を持ったまま固まる
  reset(); lift(120); bucho(0); BUCHO.userData.arms[1].rotation.set(-1.45, 0, -0.1); buka(t); timer(fmtMS(900 - t)); MENU.visible = false;
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, 0.0, 2.25, -0.5, 0.28); sweatK.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(-1.0, -0.8, u), 1.7, lerp(1.0, 0.7, u), 0.0, 1.3, -1.0, 50);
  return S;
}
function sFuman(t, d) { // 部下たちの不満から。部長が5分で食べ終わると、こっちも立たないといけない
  reset(); lift(120); buka(t); BUCHO.visible = true; BUCHO.position.set(0.9, 0, -2.4); BUCHO.rotation.y = -0.6; HASHI.visible = false; TRAY_B.userData.rice.scale.setScalar(0.4); TRAY_B.userData.food.visible = false;
  say(gofun, t, 0.15, 0.6, 2.05, -2.2, 0.65);
  if (t > d * 0.5) say(tatsu, t, d * 0.5, -0.2, 1.7, -0.5, 0.65);
  look(-1.2, 1.7, 1.4, 0.2, 1.35, -1.4, 50);
  return S;
}
function sDay1(t, d) { // 1日目。部長がひと口ごとに箸を置く。5分で手持ちぶさた
  reset(); lift(120); bucho(0); buka(t); const put = Math.sin(t * 2.5) > 0; BUCHO.userData.arms[1].rotation.set(put ? -0.9 : -1.4, 0, -0.1); timer(fmtMS(900 - t * 30));
  if (t > d * 0.5) { say(teMochi, t, d * 0.5, 0.65, 2.3, -2.2, 0.6); BUCHO.userData.arms[1].rotation.set(-0.9, 0, -0.1); BUCHO.userData.head.rotation.y = Math.sin(t * 2) * 0.3; }
  setHud('昼ごはんに 15分', '1日目', 1);
  look(1.6, 1.8, -0.4, 0.0, 1.65, -1.9, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。部長が、ごはんの途中で、おなかいっぱい と言う
  reset(); lift(120); bucho(0); buka(t); BUCHO.userData.arms[1].rotation.set(-0.9, 0, -0.1); TRAY_B.userData.rice.scale.setScalar(0.7); timer(fmtMS(420 - t * 20));
  if (t > d * 0.35) say(onaka, t, d * 0.35, 0.65, 2.3, -2.2, 0.6);
  setHud('昼ごはんに 15分', '1週間後', 1);
  look(1.6, 1.8, -0.4, 0.0, 1.65, -1.9, 50);
  return S;
}
function sWeek2(t, d) { // 2週間後。部長が初めて、部下に 先に戻らなくていい と言う
  reset(); lift(120); BUCHO.visible = true; BUCHO.position.set(0.4, 0, -2.6); BUCHO.rotation.y = -0.4; BUCHO.userData.arms[1].rotation.set(-0.5, 0, 0.6); HASHI.visible = false; TRAY_B.userData.rice.scale.setScalar(0.3); TRAY_B.userData.food.visible = false; buka(t); BUKA.userData.arms[1].rotation.set(-1.1, 0, -0.1);
  if (t > d * 0.35) say(modoranakute, t, d * 0.35, 0.0, 2.0, -2.0, 0.7);
  setHud('昼ごはんに 15分', '2週間後', 1);
  look(-1.3, 1.7, 1.0, 0.1, 1.45, -1.5, 50);
  return S;
}
function wakateDesk(t) { const s = DI.userData.seats[0]; WAKATE.visible = true; WAKATE.position.set(BX + s.x, 0, -1.2 + s.z); WAKATE.rotation.y = s.ry; poseSit(WAKATE); WAKATE.userData.arms[0].rotation.set(-1.2, 0, 0); WAKATE.userData.arms[1].rotation.set(-1.6 - Math.abs(Math.sin(t * 8)) * 0.4, 0, 0); ONIGIRI.visible = true; return s; }
function sDakeja(t, d) { // でも、15分のタイマーが出たのは、部長だけじゃなかった
  reset(); lift(120); S.background.set('#e4e7ec'); wakateDesk(t); DI.userData.monitors[0].visible = false; DI.userData.monitors[1].visible = false;
  const u = ease(clamp(t / d)); look(BX - 0.75, 1.65, lerp(1.6, 0.7, u), BX - 0.75, 1.3, -1.9, 50);
  return S;
}
function sWakate(t, d) { // 画面を見ながら3分でおにぎりを流しこんでいた若手の机にも、15:00
  reset(); lift(120); S.background.set('#e4e7ec'); const s = wakateDesk(t); DI.userData.monitors[0].visible = false; DI.userData.monitors[1].visible = false;
  say(sanpun, t, 0.15, BX + s.x, 1.9, -1.9, 0.65);
  if (t > d * 0.5) { sanpun.visible = false; TIMER2.visible = true; TIMER2.position.set(BX + s.x, 1.25, -1.45); TIMER2.scale.setScalar(easeOut(clamp((t - d * 0.5) / 0.2))); TIMER2.userData.set('15:00'); say(don, t, d * 0.5, BX + s.x + 0.45, 1.6, -1.4, 0.28); sweatW.userData.set(1, t); WAKATE.userData.arms[1].rotation.set(-1.2, 0, 0); }
  look(BX + s.x, 1.65, 0.6, BX + s.x, 1.45, -1.9, 50);
  return S;
}
function bars(ks) { BARS.forEach((B, i) => { const k = ks[i] || 0; B.b.visible = k > 0; const h = Math.max(0.01, B.v * 0.55 * k); B.b.scale.y = h; B.b.position.set(CX - 0.65 + i * 1.3, h / 2, 0); B.l.visible = k > 0; B.l.position.set(CX - 0.65 + i * 1.3, h + 0.3, 0.3); B.l.userData.size(0.5); }); }
function sData(t, d, part) { // 2015年、九州大学などのチームが23の研究をまとめた分析／早食いの人は…約2倍／ただし…まだ確かめている途中
  reset(); lift(380); S.background.set('#242a3a'); MENU.visible = false;
  if (part === 0) { bars([1, 0]); setTop('2015年の分析（九州大学など）', Math.round(23 * easeOut(clamp((t - 0.2) / 1.0))) + 'の研究', fade(t, 0.3, d, 0.25), GOLD); }
  else if (part === 1) { const k = easeOut(clamp((t - 0.3) / 1.0)); bars([1, k]); setTop('早食いの人の肥満（オッズ比2.15）', '約2倍', fade(t, 0.3, d, 0.25), '#ff8a6a'); }
  else { bars([1, 1]); setTop('ゆっくり食べれば やせるか', 'まだ確かめている途中', fade(t, 0.3, d, 0.25), BLUE); }
  setHud('Int J Obes 2015', '23の研究の分析', 1);
  look(CX, 1.4, 5.0, CX, 1.1, 0, 50);
  return S;
}
function sKekka(t, d) { // 結果：昼ごはんに15分かけて、部長が失ったのは早飯の自慢で、部署が手に入れたのは、最後まで座っていていい昼休みだった
  reset(); lift(120); bucho(0); BUCHO.userData.arms[1].rotation.set(-0.9, 0, -0.1); BUCHO.userData.head.rotation.x = 0; buka(t); BUKA.userData.arms[1].rotation.set(-1.1, 0, -0.1); BUKA2.visible = true; BUKA2.position.set(0.75, 0, -1.4); poseSit(BUKA2); BUKA2.rotation.y = -Math.PI / 2; timer('15:00', '#ffd27a', 0.35, 2.0, -2.2);
  if (t > d * 0.6) say(suwatte, t, d * 0.6, 0.0, 2.35, -1.4, 0.85);
  setTop('結果：手に入れたのは', '最後まで座れる昼休み', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(-1.9, -2.1, u), 1.9, lerp(0.6, 0.9, u), 0.0, 1.6, -1.4, 50);
  return S;
}
function sEnchou(t, d) { // 早飯は、仕事ができる証じゃなく、昼休みまで部下ごと仕事にしてしまう、延長戦だったのかもしれない
  reset(); lift(120); bucho(1, t); buka(t);
  say(hayameshi, t, 0.1, -0.3, 2.1, -1.6, 0.7);
  if (t > d * 0.3) { hayameshi.visible = false; say(akashi, t, d * 0.3, -0.3, 2.1, -1.6, 0.7); }
  if (t > d * 0.66) { akashi.visible = false; say(enchou, t, d * 0.66, -0.3, 2.1, -1.6, 0.55); sweatK.userData.set(1, t); }
  look(1.85, 1.65, 0.3, 0.0, 1.55, -1.45, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); bucho(0); BUCHO.userData.arms[1].rotation.set(-1.45, 0, -0.1); buka(t); timer(fmtMS(900 - t)); hookCam(0.6); return S; }

const NARR = { '向かい': 'むかい', '急いで': 'いそいで', '食べていた': 'たべていた', '部下': 'ぶか', '汁': 'しる', '持った': 'もった', '固まる': 'かたまる', '不満': 'ふまん', '部長': 'ぶちょう', '5分': 'ごふん', '食べ終わる': 'たべおわる', '立たない': 'たたない', '1日目': 'いちにちめ', '口': 'くち', '箸': 'はし', '置く': 'おく', '手持ちぶさた': 'てもちぶさた', '1週間後': 'いっしゅうかんご', '途中': 'とちゅう', '言う': 'いう', '2週間後': 'にしゅうかんご', '初めて': 'はじめて', '先に': 'さきに', '戻らなくて': 'もどらなくて', '15分': 'じゅうごふん', '出た': 'でた', '画面': 'がめん', '見ながら': 'みながら', '3分': 'さんぷん', '流しこんでいた': 'ながしこんでいた', '若手': 'わかて', '机': 'つくえ', '15:00': 'じゅうごふん', '2015年': 'にせんじゅうごねん', '九州大学': 'きゅうしゅうだいがく', '23': 'にじゅうさん', '研究': 'けんきゅう', '分析': 'ぶんせき', '早食い': 'はやぐい', '人': 'ひと', '食べる': 'たべる', '肥満': 'ひまん', '割合': 'わりあい', '約2倍': 'やくにばい', '確かめている': 'たしかめている', '結果：': '結果、', '昼': 'ひる', '失った': 'うしなった', '早飯': 'はやめし', '自慢': 'じまん', '部署': 'ぶしょ', '手に入れた': 'てにいれた', '最後': 'さいご', '座って': 'すわって', '昼休み': 'ひるやすみ', '仕事': 'しごと', '証': 'あかし', '延長戦': 'えんちょうせん', '何分': 'なんぷん' };
const P = planTimes([
  ['向かいで急いで<br>食べていた部下が、', (t, d) => sKatamaru(t, 2 * d)],
  ['みそ汁を持ったまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['部下たちの不満から。<br>部長が5分で食べ終わると、', (t, d) => sFuman(t, 2 * d)],
  ['こっちも立たないといけない。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。部長が<br>ひと口ごとに箸を置く。', (t, d) => sDay1(t, 2 * d)],
  ['5分で手持ちぶさた。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。部長が、<br>ごはんの途中で、', (t, d) => sWeek1(t, 2 * d)],
  ['おなかいっぱい と言う。', (t, d) => sWeek1(t + d, 2 * d)],
  ['2週間後。部長が初めて、', (t, d) => sWeek2(t, 2 * d)],
  ['部下に 先に戻らなくていい<br>と言う。', (t, d) => sWeek2(t + d, 2 * d)],
  ['でも、15分のタイマーが出たのは、<br>部長だけじゃなかった。', sDakeja],
  ['画面を見ながら3分で<br>おにぎりを流しこんでいた', (t, d) => sWakate(t, 2 * d)],
  ['若手の机にも、15:00。', (t, d) => sWakate(t + d, 2 * d)],
  ['2015年、九州大学などの<br>チームが23の研究を', (t, d) => sData(t, 2 * d, 0)],
  ['まとめた分析。', (t, d) => sData(t + d, 2 * d, 0)],
  ['早食いの人は、<br>ゆっくり食べる人より、', (t, d) => sData(t, 2 * d, 1)],
  ['肥満になっている割合が約2倍。', (t, d) => sData(t + d, 2 * d, 1)],
  ['ただし、ゆっくり食べれば<br>やせるかは、', (t, d) => sData(t, 2 * d, 2)],
  ['まだ確かめている途中。', (t, d) => sData(t + d, 2 * d, 2)],
  ['結果：昼ごはんに15分かけて、<br>部長が失ったのは早飯の自慢で、', (t, d) => sKekka(t, 3 * d)],
  ['部署が手に入れたのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['最後まで座っていていい<br>昼休みだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['早飯は、<br>仕事ができる証じゃなく、', (t, d) => sEnchou(t, 3 * d)],
  ['昼休みまで部下ごと<br>仕事にしてしまう、', (t, d) => sEnchou(t + d, 3 * d)],
  ['延長戦だったのかもしれない。', (t, d) => sEnchou(t + 2 * d, 3 * d)],
  ['昼ごはん、何分で食べてる？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0788',
    v2: true,
    tt: 'main',
    hookLine: '定食屋で 早飯も仕事のうち と箸をかきこんだ部長の茶わんの上に、15:00 のタイマーがドンと出て、箸がピタッと止まる。',
    series: '人体の限界',
    hookType: 'H1',
    cat: '体・健康',
    title: 'もしも早飯じまんの部長が、昼ごはんに15分かけたら？',
    titleHtml: 'もしも早飯じまんの<br>部長が、昼ごはんに<br>15分かけたら？',
    mood: 'calm', seed: 788, hits: [TP, P.at(9, 0.4), P.at(12)], risers: [P.at(10)], impacts: [P.at(13, 0.3), P.at(16, 0.2), P.at(19, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(0, 0.3), 'meter', 0.3], [P.at(3, 0.2), 'alarm'], [P.at(5, 0.2), 'meter', 0.3], [P.at(7, 0.3), 'bubble'], [P.at(9, 0.4), 'bubble'], [P.at(12, 0.2), 'alarm']],
    narr: NARR,
    ask: '昼ごはん、何分で食べてる？',
    caption: 'もしも早飯じまんの部長が、昼ごはんに15分かけたら？\n\n向かいで急いで食べていた部下が、みそ汁を持ったまま固まる。\n部下たちの不満から。部長が5分で食べ終わると、こっちも立たないといけない。\n1日目。部長がひと口ごとに箸を置く。5分で手持ちぶさた。\n1週間後。部長が、ごはんの途中で、おなかいっぱい と言う。\n2週間後。部長が初めて、部下に 先に戻らなくていい と言う。\nでも、15分のタイマーが出たのは、部長だけじゃなかった。\n画面を見ながら3分でおにぎりを流しこんでいた若手の机にも、15:00。\n2015年、九州大学などのチームが23の研究をまとめた分析。\n早食いの人は、ゆっくり食べる人より、肥満になっている割合が約2倍。\nただし、ゆっくり食べればやせるかは、まだ確かめている途中。\n\n結果：昼ごはんに15分かけて、部長が失ったのは早飯の自慢で、部署が手に入れたのは、最後まで座っていていい昼休みだった。\n早飯は、仕事ができる証じゃなく、昼休みまで部下ごと仕事にしてしまう、延長戦だったのかもしれない。\n\n昼ごはん、何分で食べてる？ コメントで教えて。\n\n出典：Ohkuma T ほか（九州大学）Association between eating rate and obesity: a systematic review and meta-analysis. Int J Obes 2015;39:1589-96（23の研究。早食いの肥満のオッズ比2.15。ゆっくり食べる介入が体重に効くかはさらに研究が必要）\n※約2倍はオッズ比2.15の言い換えです。登場する人物・店は架空です',
    hashtags: ['もしもラボ', 'もしも', '早食い', '昼休み', '人体の限界'],
    endStats: [['早食いの人の肥満（23の研究）', '約2倍', 'オッズ比2.15・2015年'], ['ゆっくり食べればやせるか', 'まだ確かめ中', ''], ['早飯 の正体', '延長戦', 'かもしれない']],
    sources: '出典：Ohkuma ほか Int J Obes 2015（九州大学）<br>※人物・店は架空です',
  },
});
