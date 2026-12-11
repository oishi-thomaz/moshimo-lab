import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, poseWalk, comma } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, makeSweat } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしも毎日1万歩じまんの課長に、週2日でいい がバレたら？（台本 S200・人体の限界・作り直し 0741）
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。朝礼で 今日も1万歩 と歩数計を見せた女の課長の頭の上に 週2日でいい の札がバン
//  → 平日歩けない部下たちが顔を見合わせ、課長が固まる。
// 数字（元の回 0741 で一次資料を確認・2026/11/23）：Inoue ほか JAMA Network Open 2023年（PMC10051082・京都大学のリポジトリ）。
//  アメリカの成人3,101人（NHANES 2005〜2006年）を10年追跡。1日8,000歩以上の日が週0日の人と比べた10年の全死因死亡のリスク差（調整後）
//  週1〜2日 −14.9%・週3〜7日 −16.5%。画面は 研究の調整後の差 と出す。1万歩の根拠の話・日本人の歩数は使わない。
//  課長の年齢や体型をばかにしない（叩くのは 部下に押しつけるふるまい）

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#b8d4ec', ground: '#8a9078' }); hemi.intensity = 1.3;
const KACHO = makeSuit({ woman: true, jacket: '#c8503a', hair: '#3a2620' }); S.add(KACHO); const sweatK = makeSweat(); KACHO.userData.head.add(sweatK);
const PED = new THREE.Group(); { const b = box(0.14, 0.2, 0.05, mat('#22252c')); PED.add(b); const sc = box(0.11, 0.12, 0.01, new THREE.MeshBasicMaterial({ color: '#9be86a' })); sc.position.set(0, 0.02, 0.03); PED.add(sc); }
KACHO.userData.arms[1].add(PED); PED.position.set(0, -0.68, 0.1);
const BUKA = [makeSuit({ jacket: '#3a4256', tie: '#3a6ab2' }), makeSuit({ woman: true, jacket: '#4a5a6a', hair: '#1d1a19' }), makeSuit({ jacket: '#5a5a6a', tie: '#3a8a5a', hair: '#4a3020' })];
BUKA.forEach(p => S.add(p)); const sweatB = makeSweat(); BUKA[0].userData.head.add(sweatB);
const ME = makeSuit({ jacket: '#3a4256', tie: '#3a6ab2' }); S.add(ME);
const BAG = box(0.34, 0.36, 0.14, mat('#f2c94c')); BAG.position.set(0, -0.75, 0.05); ME.userData.arms[0].add(BAG);

// ---------- A：朝礼（原点）。課長が前、部下3人が向かい合う ----------
room({ x: 0, w: 9, d: 7, h: 3.3, wall: '#e6e9ee', floor: '#7d8798' });
for (let i = 0; i < 3; i++) { const w = box(1.6, 1.1, 0.05, new THREE.MeshBasicMaterial({ color: '#9fc6e8' })); w.position.set(-2.6 + i * 2.6, 2.0, -3.42); S.add(w); }
const sparkA = makeSparkles(140, 0.09, 0xfff2c0); S.add(sparkA.points); sparkA.init([[0.0, 2.6, -0.6]], 0.9, 0.6);
const ichiman = label('今日も 1万歩！', { w: 768, size: 104, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(ichiman);
const STEP = label('10,000歩', { w: 640, size: 110, color: '#fff', bg: 'rgba(30,34,44,.96)', sx: 0.6 }); S.add(STEP);
const FUDA = label('週2日で いい', { w: 900, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.3 }); S.add(FUDA);
const ban = label('バン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(ban);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.36 }); S.add(katamaru);
const imiNai = label('毎日 歩かないと 意味ない', { w: 1100, size: 90, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.3 }); S.add(imiNai);
const muri = label('平日は ムリ', { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.8 }); S.add(muri);
const trophy = label('トロフィー', { w: 640, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.85 }); S.add(trophy);
const TROPHY = new THREE.Group(); { const gm = mat('#e8b830'); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.1, 0.32, 14), gm); cup.position.y = 0.42; TROPHY.add(cup); const st = box(0.05, 0.2, 0.05, gm); st.position.y = 0.17; TROPHY.add(st); const ba = box(0.26, 0.08, 0.2, mat('#5a3a2a')); ba.position.y = 0.04; TROPHY.add(ba); } S.add(TROPHY);

// ---------- C：まち（x=120）：家と会社の往復・土曜の買い物・日曜の公園 ----------
const CX = 120;
flat(40, 6, '#9a9a9e', CX, 0.2); flat(40, 2, '#c8c0b0', CX, 2.2, -0.75);
const HOUSE = new THREE.Group(); { const b = box(2.2, 2.0, 2.0, mat('#e8d8c0')); b.position.y = 1.0; HOUSE.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.0, 4), mat('#8a4a3a')); r.rotation.y = Math.PI / 4; r.position.y = 2.5; HOUSE.add(r); const d = box(0.6, 1.1, 0.05, mat('#6a4a30')); d.position.set(0, 0.55, 1.02); HOUSE.add(d); } HOUSE.position.set(CX - 4.0, 0, -2.2); S.add(HOUSE);
const OFFICE = new THREE.Group(); { const b = box(2.4, 4.4, 2.0, mat('#a8b4c4')); b.position.y = 2.2; OFFICE.add(b); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const w = box(0.5, 0.5, 0.05, new THREE.MeshBasicMaterial({ color: '#cfe4f4' })); w.position.set(-0.7 + j * 0.7, 1.0 + i * 0.9, 1.02); OFFICE.add(w); } } OFFICE.position.set(CX + 4.0, 0, -2.2); S.add(OFFICE);
const SHOP = new THREE.Group(); { const b = box(3.0, 2.6, 2.0, mat('#d8e8d0')); b.position.y = 1.3; SHOP.add(b); const aw = box(3.2, 0.2, 0.6, mat('#3a8a5a')); aw.position.set(0, 2.2, 1.2); SHOP.add(aw); const d = box(1.2, 1.6, 0.05, new THREE.MeshBasicMaterial({ color: '#fff4c8' })); d.position.set(0, 0.8, 1.02); SHOP.add(d); } SHOP.position.set(CX + 30, 0, -2.2); S.add(SHOP);
flat(40, 6, '#9a9a9e', CX + 30, 0.2);
flat(30, 12, '#7aa86a', CX + 60, -1.0);
{ const r = rng(31); for (let i = 0; i < 8; i++) { const g = new THREE.Group(); const tr = box(0.2, 1.4, 0.2, mat('#7a5a3a')); tr.position.y = 0.7; g.add(tr); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.9 + r() * 0.3, 10, 8), mat(['#5a9a5a', '#6aa86a', '#4a8a4a'][i % 3])); lf.position.y = 1.9; g.add(lf); g.position.set(CX + 52 + i * 2.2, 0, -3.5 - r() * 1.5); S.add(g); } }
const COUNT = label('0歩', { w: 640, size: 120, color: '#fff', bg: 'rgba(60,140,90,.97)', sx: 0.8 }); S.add(COUNT);
const oufuku = label('部下は 往復だけ', { w: 900, size: 100, color: '#fff', bg: 'rgba(110,116,128,.96)', sx: 1.0 }); S.add(oufuku);
const hiruyasumi = label('課長は 昼休みも', { w: 900, size: 100, color: '#fff', bg: 'rgba(200,80,58,.97)', sx: 1.0 }); S.add(hiruyasumi);

// ---------- D：研究（x=240） ----------
const DX = 240;
flat(30, 20, '#3a3448', DX, -2); const BACKD = box(16, 7, 0.2, mat('#2c2838')); BACKD.position.set(DX, 3.5, -10); S.add(BACKD);
const CROWD = []; { const r = rng(9); for (let i = 0; i < 48; i++) { const w = r() < 0.5; const p = w ? makeWoman({ shirt: ['#a87ab0', '#7a9ac0', '#c8a070', '#8ab08a'][i % 4], hair: ['#3a2620', '#9a6a3a', '#1d1a19'][i % 3] }) : makeMan({ shirt: ['#2f4a7a', '#3f8f6b', '#8a7a5a', '#59606e'][i % 4], hair: ['#1d1a19', '#9a9a9a', '#6a4a2a'][i % 3], bald: r() < 0.2 }); p.position.set(DX - 5.5 + (i % 8) * 1.55 + (r() - 0.5) * 0.3, 0, -1 - Math.floor(i / 8) * 1.5); p.rotation.y = (r() - 0.5) * 0.5; S.add(p); CROWD.push(p); } }
const BARS = []; [['週0日', '#9aa0aa', 1.6], ['週1〜2日', '#5ab07a', 1.2], ['週3〜7日', '#3a8a5a', 1.15]].forEach(([n, c, h]) => { const b = box(0.7, 1, 0.4, mat(c)); S.add(b); const l = label(n, { w: 640, size: 100, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.6 }); S.add(l); const v = label('', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,140,90,.97)', sx: 0.55 }); S.add(v); BARS.push({ b, l, v, h }); });
const imi = label('週2日で 意味ある？', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.1 }); S.add(imi);

const PEOPLE = [KACHO, ME, ...BUKA];
const LABELS = [ichiman, STEP, FUDA, ban, katamaru, imiNai, muri, trophy, COUNT, oufuku, hiruyasumi, imi, ...BARS.flatMap(x => [x.l, x.v])];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatK.userData.set(0); sweatB.userData.set(0); BAG.visible = false; PED.visible = true; TROPHY.visible = false;
  CROWD.forEach(c => c.visible = false); BARS.forEach(x => x.b.visible = false); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
const TP = 0.35;
// 課長は奥（z=-1.2）でこちら向き。部下3人は手前で背中〜横顔（後ろ姿にならないよう斜めに）
function kacho(show = 1) { stand(KACHO, 0, -1.2, 0); KACHO.userData.arms[1].rotation.set(-1.9 * show, 0, 0.15); }
function bukas(look2 = 0) { [[-1.3, 1.0, -0.5 + Math.PI], [1.3, 1.0, 0.5 + Math.PI], [-2.3, 0.2, -0.9 + Math.PI]].forEach(([x, z, ry], i) => { stand(BUKA[i], x, z, ry + 0.85 * (i === 0 ? 1 : i === 1 ? -1 : 0) * look2 + Math.PI * 0.0); }); }
function chorei(u = 0) { look(lerp(0.3, 0.2, u), 1.9, lerp(3.4, 3.1, u), 0.0, 2.45, -1.2, 50); }
function shot0(t) { // 0秒＝サムネ：朝礼で 今日も1万歩 と歩数計を見せた課長の頭の上に、週2日でいい の札がバンと出る
  reset(); lift(0); kacho(1); bukas(0);
  say(ichiman, t, -1, -0.62, 1.45, -0.9, 0.55); STEP.visible = true; STEP.position.set(0.5, 1.72, -0.85); STEP.userData.size(0.4);
  if (t > TP) { const k = easeOut(clamp((t - TP) / 0.18)); FUDA.visible = true; FUDA.position.set(0, lerp(3.0, 2.12, k), -1.2); FUDA.userData.size(1.0 * (0.5 + 0.5 * k)); say(ban, t, TP + 0.1, 0.62, 2.35, -1.0, 0.26); sparkA.set(clamp((t - TP) / 0.9)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  chorei(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // 平日は歩けない部下たちが顔を見合わせる。課長は歩数計を持ったまま固まる
  reset(); lift(130); kacho(1); bukas(clamp((t - 0.2) / 0.5)); FUDA.visible = true; FUDA.position.set(0, 2.45, -1.2); FUDA.userData.size(0.95);
  STEP.visible = true; STEP.position.set(0.55, 1.75, -0.9); STEP.userData.size(0.45);
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, -0.55, 2.05, -1.0, 0.3); sweatK.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(1.2, 0.9, u), 1.7, lerp(5.0, 4.4, u), 0.0, 1.7, -0.3, 50);
  return S;
}
function sFuman(t, d) { // 部下たちの不満から。平日は家と会社の往復だけ。なのに、毎日歩かないと意味ない
  reset(); lift(130); kacho(0.6); KACHO.userData.arms[0].rotation.set(-1.4, 0, -0.2); bukas(0); sweatB.userData.set(t > d * 0.5 ? 1 : 0, t);
  say(imiNai, t, 0.2, 0.0, 2.45, -1.2, 1.1);
  if (t > d * 0.55) say(muri, t, d * 0.55, -1.3, 2.25, 1.0, 0.7);
  look(-0.6, 1.8, 5.2, -0.2, 1.75, -0.2, 50);
  return S;
}
function sWeekday(t, d) { // 月曜から金曜。部下は往復だけ。課長は昼休みも歩く
  reset(); lift(140); const k = (t / d * 2) % 2; const x = CX - 3.2 + (k < 1 ? k : 2 - k) * 6.4; stand(ME, x, 0.3, k < 1 ? Math.PI / 2 : -Math.PI / 2); poseWalk(ME, t * 7, 0.9);
  if (t < d * 0.5) say(oufuku, t, 0.2, x, 2.4, 0.3, 0.9);
  else { const kx = CX + lerp(-1.5, 2.5, (t - d * 0.5) / (d * 0.5)); stand(KACHO, kx, 1.6, Math.PI / 2); poseWalk(KACHO, t * 9, 1.0); say(hiruyasumi, t, d * 0.5, kx, 2.4, 1.6, 0.9); }
  setHud('8,000歩の日', '月〜金', 1);
  look(CX, 2.2, 7.4, CX, 1.5, -0.5, 50);
  return S;
}
function stepCount(t, d, x, z) { const n = Math.round(lerp(0, 8000, easeOut(clamp((t - 0.2) / (d * 0.75))))); COUNT.userData.set(comma(n) + '歩'); say(COUNT, t, 0.1, x, 2.4, z, 0.8); }
function sSat(t, d) { // 土曜。部下は買い物ついでに、8,000歩
  reset(); lift(140); const x = CX + 30 + lerp(-3, 1.5, clamp(t / d)); stand(ME, x, 0.3, Math.PI / 2); poseWalk(ME, t * 7, 0.9); BAG.visible = true; stepCount(t, d, x, 0.3);
  setHud('8,000歩の日', '土曜', 1);
  look(x + 0.6, 1.9, 5.4, x + 0.6, 1.4, -0.5, 50);
  return S;
}
function sSun(t, d) { // 日曜。公園まで歩いて、8,000歩
  reset(); lift(140); const x = CX + 60 + lerp(-3, 1.5, clamp(t / d)); stand(ME, x, -0.6, Math.PI / 2); poseWalk(ME, t * 7, 0.9); stepCount(t, d, x, -0.6);
  setHud('8,000歩の日', '日曜', 1);
  look(x + 0.6, 1.9, 4.8, x + 0.6, 1.4, -1.2, 50);
  return S;
}
function sImi(t, d) { // でも、週2日で、本当に意味があるのか
  reset(); lift(130); kacho(0); KACHO.userData.arms[0].rotation.set(0, 0, -0.5); KACHO.userData.arms[1].rotation.set(0, 0, 0.5); KACHO.userData.head.rotation.z = 0.15; PED.visible = false;
  if (t > d * 0.3) say(imi, t, d * 0.3, 0.0, 2.45, -1.1, 1.0);
  look(0.3, 1.8, 3.8, 0.0, 1.6, -1.2, 50);
  return S;
}
function crowdCam(u = 0) { look(DX + lerp(0.5, 0.0, u), lerp(4.2, 3.6, u), lerp(7.5, 6.5, u), DX, 0.8, -3.5, 50); }
function sStudy(t, d) { // アメリカの大人3,101人を10年追った研究がある（2023年・京都大学ほか）
  reset(); lift(160); CROWD.forEach((p, i) => { p.visible = t > 0.2 + (i % 8) * 0.06; });
  setTop('歩数の研究（2023年・京都大学ほか）', comma(Math.round(3101 * easeOut(clamp((t - 0.3) / 1.4)))) + '人', fade(t, 0.3, d, 0.25), BLUE); setHud('アメリカの大人', '10年', 1);
  crowdCam(ease(clamp(t / d)));
  return S;
}
function barCam() { look(DX + 0.1, 1.6, 7.8, DX, 0.8, 0.6, 50); }
function bars(show, vals) { BARS.forEach((x, i) => { if (i >= show) return; x.b.visible = true; x.b.scale.y = x.h; x.b.position.set(DX - 1.2 + i * 1.2, x.h / 2, 0.6); x.l.visible = true; x.l.position.set(DX - 1.2 + i * 1.2, 0.3, 1.0); x.l.userData.size(0.5); if (vals[i]) { x.v.visible = true; x.v.userData.set(vals[i]); x.v.position.set(DX - 1.2 + i * 1.2, x.h + 0.3, 0.7); x.v.userData.size(0.5); } }); }
function sRisk(t, d) { // 8,000歩以上の日が週0日の人と比べて、週1〜2日の人は、10年の死亡リスクが14.9%低かった
  reset(); lift(140); const ph = t / d; bars(ph < 0.35 ? 1 : 2, ['基準', ph > 0.68 ? '−14.9%' : '']);
  setHud('10年の死亡リスク', '研究の調整後の差', 1);
  if (ph > 0.68) setTop('週1〜2日の人（2023年の研究）', '14.9%低い', fade(t, d * 0.68, d, 0.25), GREEN);
  barCam();
  return S;
}
function sRisk2(t, d) { // 週3〜7日の人は、16.5%低かった
  reset(); lift(140); bars(3, ['基準', '−14.9%', t > d * 0.3 ? '−16.5%' : '']);
  setHud('10年の死亡リスク', '研究の調整後の差', 1);
  setTop('週3〜7日の人（2023年の研究）', '16.5%低い', fade(t, d * 0.3, d, 0.25), GREEN);
  barCam();
  return S;
}
function sMonth(t, d) { // 1か月後。朝礼から歩数の話が消えて、課長も週末にまとめて歩く
  reset(); lift(140); const x = CX + 60 + lerp(-2.5, 1.5, clamp(t / d)); stand(KACHO, x, -0.6, Math.PI / 2); poseWalk(KACHO, t * 7, 0.9); PED.visible = false;
  stand(ME, x - 1.6, 0.2, Math.PI / 2); poseWalk(ME, t * 7 + 1, 0.9);
  setHud('週末にまとめて', '1か月後', 1);
  look(x - 0.4, 1.9, 6.4, x - 0.8, 1.4, -0.6, 50);
  return S;
}
function sKekka(t, d) { // 結果：週2日の8,000歩で、10年の死亡リスクは14.9%低かった。毎日歩く課長と、ほとんど変わらなかった
  reset(); lift(140); bars(3, ['基準', '−14.9%', '−16.5%']);
  setTop('結果：週2日の8,000歩で', '14.9%低い', fade(t, 0.3, d, 0.25), GOLD); setHud('10年の死亡リスク', '研究の調整後の差', 1);
  barCam();
  return S;
}
function sTrophy(t, d) { // 毎日1万歩は、体のためというより、朝礼で見せるための、トロフィーだったのかもしれない
  reset(); lift(130); kacho(1); bukas(0);
  if (t < d * 0.55) { STEP.visible = true; STEP.position.set(0.55, 1.75, -0.9); STEP.userData.size(0.45); say(ichiman, t, 0.1, -0.95, 1.95, -1.0, 0.75); }
  else { PED.visible = false; TROPHY.visible = true; TROPHY.position.set(0.3, 1.55, -0.85); TROPHY.scale.setScalar(easeOut(clamp((t - d * 0.55) / 0.3))); say(trophy, t, d * 0.6, 0.0, 2.55, -1.1, 0.75); sweatK.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(0.5, 0.3, u), 1.8, lerp(5.0, 4.4, u), 0.0, 1.8, -0.8, 50);
  return S;
}
function sAsk(t) { reset(); lift(130); kacho(1); bukas(1); FUDA.visible = true; FUDA.position.set(0, 2.45, -1.2); FUDA.userData.size(0.95); chorei(0.5); return S; }

const NARR = { '平日': 'へいじつ', '歩けない': 'あるけない', '部下': 'ぶか', '顔を見合わせる': 'かおをみあわせる', '課長': 'かちょう', '歩数計': 'ほすうけい', '持った': 'もった', '固まる': 'かたまる', '不満': 'ふまん', '家と会社': 'いえとかいしゃ', '往復': 'おうふく', '毎日': 'まいにち', '歩かない': 'あるかない', '意味ない': 'いみない', '月曜から金曜': 'げつようからきんよう', '昼休み': 'ひるやすみ', '歩く': 'あるく', '土曜': 'どよう', '買い物': 'かいもの', '8,000歩': 'はっせんぽ', '日曜': 'にちよう', '公園': 'こうえん', '歩いて': 'あるいて', '週2日': 'しゅうふつか', '本当に': 'ほんとうに', '意味': 'いみ', '大人': 'おとな', '3,101人': 'さんぜんひゃくいちにん', '10年': 'じゅうねん', '追った': 'おった', '研究': 'けんきゅう', '2023年': 'にせんにじゅうさんねん', '京都大学': 'きょうとだいがく', '8,000歩以上の日': 'はっせんぽいじょうのひ', '週0日': 'しゅうぜろにち', '比べて': 'くらべて', '週1〜2日': 'しゅういちからふつか', '死亡リスク': 'しぼうリスク', '14.9%': 'じゅうよんてんきゅうパーセント', '低かった': 'ひくかった', '週3〜7日': 'しゅうみっかからなのか', '16.5%': 'じゅうろくてんごパーセント', '1か月後': 'いっかげつご', '朝礼': 'ちょうれい', '歩数': 'ほすう', '話': 'はなし', '消えて': 'きえて', '週末': 'しゅうまつ', '結果：': '結果、', '変わらなかった': 'かわらなかった', '毎日1万歩': 'まいにちいちまんぽ', '体のため': 'からだのため', '見せる': 'みせる', '昨日': 'きのう', '何歩': 'なんぽ' };
const P = planTimes([
  ['平日は歩けない部下たちが、<br>顔を見合わせる。', (t, d) => sKatamaru(t, 2 * d)],
  ['課長は、歩数計を持ったまま<br>固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['部下たちの不満から。<br>平日は家と会社の往復だけ。', (t, d) => sFuman(t, 2 * d)],
  ['なのに、<br>毎日歩かないと意味ない。', (t, d) => sFuman(t + d, 2 * d)],
  ['月曜から金曜。部下は往復だけ。<br>課長は昼休みも歩く。', sWeekday],
  ['土曜。部下は買い物ついでに、<br>8,000歩。', sSat],
  ['日曜。公園まで歩いて、<br>8,000歩。', sSun],
  ['でも、週2日で、<br>本当に意味があるのか。', sImi],
  ['アメリカの大人3,101人を<br>10年追った研究がある。', (t, d) => sStudy(t, 2 * d)],
  ['（2023年・京都大学ほか）', (t, d) => sStudy(t + d, 2 * d)],
  ['8,000歩以上の日が<br>週0日の人と比べて、', (t, d) => sRisk(t, 3 * d)],
  ['週1〜2日の人は、<br>10年の死亡リスクが', (t, d) => sRisk(t + d, 3 * d)],
  ['14.9%低かった。', (t, d) => sRisk(t + 2 * d, 3 * d)],
  ['週3〜7日の人は、<br>16.5%低かった。', sRisk2],
  ['1か月後。朝礼から歩数の話が<br>消えて、', (t, d) => sMonth(t, 2 * d)],
  ['課長も週末にまとめて歩く。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：週2日の8,000歩で、<br>10年の死亡リスクは', (t, d) => sKekka(t, 3 * d)],
  ['14.9%低かった。', (t, d) => sKekka(t + d, 3 * d)],
  ['毎日歩く課長と、<br>ほとんど変わらなかった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['毎日1万歩は、<br>体のためというより、', (t, d) => sTrophy(t, 3 * d)],
  ['朝礼で見せるための、', (t, d) => sTrophy(t + d, 3 * d)],
  ['トロフィーだったのかもしれない。', (t, d) => sTrophy(t + 2 * d, 3 * d)],
  ['昨日、何歩歩いた？', sAsk],
], { shot0, endCard, start: 4.0, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0790',
    v2: true,
    tt: 'main',
    trial: true,
    remakeOf: '0741',
    hookLine: '朝礼で 今日も1万歩 と歩数計を見せた課長の頭の上に、週2日でいい の札がバンと出る。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '体・健康',
    title: 'もしも毎日1万歩じまんの課長に、週2日でいい がバレたら？',
    titleHtml: 'もしも毎日1万歩<br>じまんの課長に、<br>週2日でいい が<br>バレたら？',
    mood: 'hopeful', seed: 790, hits: [TP, P.at(12, 0.2), P.at(17)], risers: [P.at(7)], impacts: [P.at(12, 0.2), P.at(13, 0.6)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(0, 0.4), 'meter', 0.3], [P.at(4, 0.3), 'whoosh'], [P.at(5, 0.5), 'bubble'], [P.at(6, 0.5), 'bubble'], [P.at(14, 0.3), 'whoosh']],
    narr: NARR,
    ask: '昨日、何歩歩いた？',
    caption: 'もしも毎日1万歩じまんの課長に、週2日でいい がバレたら？\n\n平日は歩けない部下たちが、顔を見合わせる。課長は、歩数計を持ったまま固まる。\n部下たちの不満から。平日は家と会社の往復だけ。なのに、毎日歩かないと意味ない。\n月曜から金曜。部下は往復だけ。課長は昼休みも歩く。\n土曜。部下は買い物ついでに、8,000歩。日曜。公園まで歩いて、8,000歩。\nでも、週2日で、本当に意味があるのか。\nアメリカの大人3,101人を10年追った研究がある（2023年・京都大学ほか）。\n8,000歩以上の日が週0日の人と比べて、週1〜2日の人は、10年の死亡リスクが14.9%低かった。週3〜7日の人は、16.5%低かった。\n1か月後。朝礼から歩数の話が消えて、課長も週末にまとめて歩く。\n\n結果：週2日の8,000歩で、10年の死亡リスクは14.9%低かった。毎日歩く課長と、ほとんど変わらなかった。\n毎日1万歩は、体のためというより、朝礼で見せるための、トロフィーだったのかもしれない。\n\n昨日、何歩歩いた？ コメントで教えて。\n毎日1万歩がんばってる人に送って。\n\n出典：Inoue K ほか（京都大学ほか）Association of Daily Step Patterns With Mortality in US Adults. JAMA Network Open 2023（アメリカの成人3,101人・10年追跡。8,000歩以上の日が週0日の人と比べた全死因死亡のリスクの差、調整後）\n※登場する人物・会社は架空です',
    hashtags: ['もしもラボ', 'もしも', '1万歩', 'ウォーキング', '人体の限界'],
    endStats: [['週1〜2日 8,000歩の人', '14.9%低い', '10年の死亡リスク・2023年'], ['週3〜7日の人', '16.5%低い', '研究の調整後の差'], ['毎日1万歩 の正体', 'トロフィー', 'かもしれない']],
    sources: '出典：Inoue ほか JAMA Netw Open 2023（京都大学ほか）<br>※人物・会社は架空です',
  },
});
