import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #169 ターミナル（映画・アメリカ・2004年製作・129分。Prime Video・Netflix ほかで見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/the-terminal（Amazon Prime Video, Netflix, Hulu, U-NEXT で見放題）で2026/11/30確認。
//   Filmarks 3.9・レビュー204,085件 filmarks.com/movies/268）
// 確かめた事実（2026/11/30）：
//   ・映画.com eiga.com/movie/1193/ ：2004年製作／129分／アメリカ。監督 スティーブン・スピルバーグ、主演 トム・ハンクス。空港内に長期間にわたって
//     足止めされてしまった男と、そこで働く人々の交流を描いたヒューマンドラマ。東欧の小国から来た男はニューヨークの空港に降り立つが、
//     入国手続きの直前に祖国でクーデターが起こり、パスポートが無効になる。入国を拒否され、祖国にも戻れなくなった彼は、仕方なく空港ターミナル内で
//     暮らし始める。最初は言葉すら通じず苦労するが、独学で英語を身につけ、従業員たちとも親しくなっていく
//   ・JustWatch のあらすじ：入国許可が下りるまで空港の構内で暮らすことに。空港内で仕事を見つけ、偶然知り合ったフライトアテンダントと親しくなる
//   ・Filmarks：上映日 2004年12月18日・129分・ジャンル ドラマ コメディ
// 構成（ヒント6段）：1 空港の入国審査で、男は足止めされた・パスポートが、突然使えなくなった → 2 主人公は、東欧の小さな国から来た男・旅の途中で、祖国にクーデター
//   → 3 行き交う大勢の旅行者と、出発の案内板・英語は、ほとんど話せない → 4 空港で働く人たちと、少しずつ仲良くなる・客室乗務員の女性に、恋をする
//   → 5 2004年の、アメリカ映画・監督は、スティーヴン・スピルバーグ → 6 決め手：空港の中だけで、暮らすことになった男・主演は、トム・ハンクス
// 彼がニューヨークに来た理由・結末は言わない。登場人物の名前・国の名前・空港の名前は出さない。映画の映像・ポスター・俳優の顔は使わない。人は汎用の3D
const S = quizStage({ bg: '#1c2230', floor: '#c8ccd0', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(16910);

const MAN = { skin: '#e8c09a', hair: '#4a3426', shirt: '#6a5a48', pants: '#3a3630' };
const OFFICER = { skin: '#d9a57c', hair: '#1d1a19', shirt: '#2a3a5a', pants: '#1f2430', tie: true };
const ATTEND = { skin: '#f4d3b5', hair: '#6b4a33', shirt: '#1f2f5a', pants: '#1f2f5a', long: true, skirt: true };
const STAFF = [{ skin: '#d9a57c', hair: '#1a1a22', shirt: '#e8e4da', pants: '#3b3f4a' }, { skin: '#f1c9a5', hair: '#9a9a9a', shirt: '#3f6f9a', pants: '#2b3346' }, { skin: '#c89a74', hair: '#2c2421', shirt: '#d97a3a', pants: '#3b3f4a' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function suitcase(c = '#5a3a2a') { const g = new THREE.Group(); const b = box(0.42, 0.6, 0.22, mat(c)); b.position.y = 0.36; g.add(b); const h = box(0.18, 0.04, 0.04, mat('#2a2a2a')); h.position.y = 0.7; g.add(h);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), mat('#1a1a1a')); w.rotation.z = Math.PI / 2; w.position.set(s * 0.15, 0.04, 0); g.add(w); } return g; }
function hall(x, wallC = '#e0e2e6', floorC = '#c8ccd0') { const fl = box(30, 0.04, 16, mat(floorC)); fl.position.set(x, 0.03, -6); qs.add(fl); const wl = box(30, 6, 0.3, mat(wallC)); wl.position.set(x, 3, -13); qs.add(wl);
  const ce = box(30, 0.2, 16, mat('#f0f0f2')); ce.position.set(x, 5.4, -6); qs.add(ce); for (let i = 0; i < 6; i++) { const lt = box(3, 0.04, 0.4, gl('#ffffff')); lt.position.set(x - 10 + i * 4, 5.28, -5); qs.add(lt); } }
function plane(x, y, z, s = 1) { const g = new THREE.Group(); const fu = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6, 16), mat('#f4f4f6')); fu.rotation.z = Math.PI / 2; g.add(fu);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat('#f4f4f6')); nose.position.x = 3; g.add(nose); const wg = box(1.4, 0.08, 6, mat('#d8dce4')); wg.position.set(0.2, -0.1, 0); g.add(wg);
  const tl = box(0.9, 1.3, 0.08, mat('#3a6ab0')); tl.position.set(-2.7, 0.8, 0); g.add(tl); g.position.set(x, y, z); g.scale.setScalar(s); qs.add(g); return g; }

// ---------- 1段目. 入国審査のカウンター（x=0）。ガラスの向こうの係官、スーツケースの男、カウンターの上のパスポート ----------
hall(0);
{ for (let i = 0; i < 3; i++) { const bt = box(1.6, 1.1, 0.8, mat('#5a6270')); bt.position.set(-3 + i * 3, 0.55, -6.4); qs.add(bt); const gs = box(1.6, 0.9, 0.04, gl('#bcd4e6', 0.35)); gs.position.set(-3 + i * 3, 1.55, -6.05); qs.add(gs); }
  for (let i = 0; i < 8; i++) { const pl = box(0.06, 0.9, 0.06, mat('#9aa0a8')); pl.position.set(-4 + i * 1.1, 0.45, -3.6); qs.add(pl); } const rope = box(7.7, 0.05, 0.05, mat('#2a4a8a')); rope.position.set(-0.15, 0.85, -3.6); qs.add(rope); }
const OFF1 = person(OFFICER, 0, -6.95, 0); OFF1.position.y = 0.05;
const MAN1 = person(MAN, 0.05, -5.35, Math.PI);
const SC1 = suitcase(); SC1.position.set(0.6, 0, -5.2); qs.add(SC1);
const PP1 = box(0.16, 0.02, 0.22, mat('#7a1f2a')); PP1.position.set(0, 1.12, -6.1); qs.add(PP1);
const LAMP1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), gl('#40c060')); LAMP1.position.set(0.7, 1.75, -6.0); qs.add(LAMP1);
const NG1 = tag('✕', { size: 110, w: 150, h: 150, bg: '#c83a3a', sx: 0.5 }); qs.add(NG1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#2f6fb0', sx: 0.5 }); qs.add(Q1);
const tStop = tag('空港の入国審査で、男は足止めされた', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tStop);
const tPass = tag('パスポートが、突然使えなくなった', { size: 44, w: 900, bg: '#2f6fb0', sx: 2.0 }); qs.add(tPass);

// ---------- 2段目. 空港のテレビの前（x=50）。赤く光るニュース画面と、呆然と見上げる男 ----------
const AX = 50;
hall(AX, '#d8dade');
const TV2 = box(3.2, 1.9, 0.14, mat('#121214')); TV2.position.set(AX, 3.2, -12.7); qs.add(TV2);
const SCR2 = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.7), new THREE.MeshBasicMaterial({ color: '#c83a2a' })); SCR2.position.set(AX, 3.2, -12.62); qs.add(SCR2);
const FIRE2 = []; for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 8), gl('#ffb040')); f.position.set(AX - 1 + i * 0.5, 2.7, -12.6); qs.add(f); FIRE2.push(f); }
const BAR2 = box(3.0, 0.3, 0.02, gl('#14161c')); BAR2.position.set(AX, 2.48, -12.6); qs.add(BAR2);
const MAN2 = person(MAN, AX + 0.3, -9.0, Math.PI);
const SC2 = suitcase(); SC2.position.set(AX + 0.9, 0, -8.9); qs.add(SC2);
const CROWD2 = [0, 1, 2].map(i => person(STAFF[i], AX - 2.2 + i * 1.0 + (i > 1 ? 2.8 : 0), -9.6 - (i % 2) * 0.4, Math.PI));
const tFrom = tag('主人公は、東欧の小さな国から来た男', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tFrom);
const tCoup = tag('旅の途中で、祖国にクーデター', { size: 46, w: 860, bg: '#2f6fb0', sx: 1.95 }); qs.add(tCoup);

// ---------- 3段目. 広いロビー（x=100）。行き交う旅行者、案内板、窓の外の飛行機 ----------
const BX = 100;
hall(BX, '#9ab0c8');
{ for (let i = 0; i < 5; i++) { const w = box(5.4, 4.2, 0.05, gl('#a8d0ec')); w.position.set(BX - 12 + i * 6, 2.6, -12.8); qs.add(w); }
  const bd = box(4.4, 1.8, 0.12, mat('#14161c')); bd.position.set(BX - 3, 3.6, -9); qs.add(bd);
  for (let r = 0; r < 6; r++) { const row = box(1.6, 0.14, 0.02, gl('#ffd040')); row.position.set(BX - 4.2, 4.25 - r * 0.25, -8.93); qs.add(row); const st = box(0.8, 0.14, 0.02, gl(r % 3 === 1 ? '#ff5a4a' : '#7ae07a')); st.position.set(BX - 1.6, 4.25 - r * 0.25, -8.93); qs.add(st); }
  const pole = box(0.12, 2.8, 0.12, mat('#5a6270')); pole.position.set(BX - 3, 1.4, -9); qs.add(pole); }
plane(BX + 4, 2.0, -22, 1.4);
const WALK3 = []; for (let i = 0; i < 10; i++) { const p = makePerson({ skin: ['#f1c9a5', '#e8b98f', '#d9a57c', '#f5d3b5'][i % 4], hair: ['#1d1a19', '#4a3426', '#9a9a9a', '#6b4a33'][i % 4], shirt: ['#2f4a7a', '#e05a4f', '#3f8f6b', '#f2c14e', '#8e6bbf', '#4fa3d1', '#d97a3a', '#c94f7c'][i % 8], pants: '#2b3346', long: i % 3 === 0, skirt: i % 5 === 0 }); qs.add(p);
  const sc = suitcase(['#3a4a6a', '#8a3a3a', '#2a2a2a', '#5a6a3a'][i % 4]); sc.scale.setScalar(0.9); qs.add(sc); WALK3.push({ p, sc, dir: i % 2 ? 1 : -1, z: -4 - (i % 5) * 1.3, ph: R() * 10 }); }
const MAN3 = person(MAN, BX + 0.4, -5.0, 0.2);
const tLobby = tag('行き交う大勢の旅行者と、出発の案内板', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tLobby);
const tEng = tag('英語は、ほとんど話せない', { size: 50, w: 760, bg: '#2f6fb0', sx: 1.8 }); qs.add(tEng);
const DOTS3 = tag('…？', { size: 80, w: 220, h: 140, bg: '#ffffff', color: '#14161c', sx: 0.5 }); qs.add(DOTS3);

// ---------- 4段目. 搭乗口の近く（x=150）。掃除のカートの男、売店の店員、客室乗務員の女性、ハートの札 ----------
const CX = 150;
hall(CX, '#e6e2da');
{ const shop = box(3, 1.1, 0.8, mat('#c89a5a')); shop.position.set(CX - 3.2, 0.55, -8); qs.add(shop); const aw = box(3.2, 0.12, 1.2, mat('#d84a3a')); aw.position.set(CX - 3.2, 2.6, -7.9); qs.add(aw);
  for (let i = 0; i < 4; i++) { const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.16, 10), mat('#f4f0e8')); cu.position.set(CX - 4.2 + i * 0.6, 1.18, -8); qs.add(cu); }
  const cart = box(0.7, 0.8, 0.5, mat('#f2c14e')); cart.position.set(CX + 2.6, 0.4, -6.8); qs.add(cart); const mop = box(0.05, 1.4, 0.05, mat('#8a6a4a')); mop.position.set(CX + 2.95, 0.9, -6.6); mop.rotation.z = -0.2; qs.add(mop); }
const STF4 = [person(STAFF[0], CX - 3.2, -8.8, 0), person(STAFF[1], CX + 2.1, -6.8, -0.6), person(STAFF[2], CX - 1.6, -7.2, 0.5)];
const MAN4 = person(MAN, CX - 0.2, -5.6, 0.3);
const ATT4 = person(ATTEND, CX + 1.0, -5.2, -1.4);
const SCARF4 = box(0.3, 0.08, 0.3, mat('#c83a3a')); qs.add(SCARF4);
const ROLL4 = suitcase('#1f2f5a'); qs.add(ROLL4);
const HEART4 = tag('♥', { size: 90, w: 140, h: 140, bg: 'rgba(0,0,0,0)', color: '#e04a6a', sx: 0.32 }); qs.add(HEART4);
const tFriends = tag('空港で働く人たちと、少しずつ仲良くなる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tFriends);
const tLove = tag('客室乗務員の女性に、恋をする', { size: 46, w: 860, bg: '#2f6fb0', sx: 1.95 }); qs.add(tLove);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、「129分」の札 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#4a5a3a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#7aaaca' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#9ac8ff', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const N129 = tag('129分', { size: 80, w: 300, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.62 }); qs.add(N129);
const CLAP5 = new THREE.Group(); { const b = box(0.6, 0.4, 0.04, mat('#1a1a1a')); CLAP5.add(b); const tp = box(0.62, 0.1, 0.04, mat('#f0f0f0')); tp.position.set(0, 0.26, 0); tp.rotation.z = 0.25; CLAP5.add(tp); for (let k = 0; k < 4; k++) { const st = box(0.06, 0.1, 0.045, mat('#1a1a1a')); st.position.set(-0.22 + k * 0.15, 0.27 + k * 0.035, 0); CLAP5.add(st); } }
qs.add(CLAP5);
const t2004 = tag('2004年の、アメリカ映画', { size: 50, w: 780, bg: '#e6b450', color: '#14161c', sx: 1.8 }); qs.add(t2004);
const tDir = tag('監督は、スティーヴン・スピルバーグ', { size: 40, w: 960, bg: '#2f6fb0', sx: 2.1 }); qs.add(tDir);

// ---------- 6段目. 夜の搭乗口（x=250）。並んだ椅子で眠る男とスーツケース、窓の外の夜の飛行機と月 ----------
const EX = 250;
hall(EX, '#3a4050', '#8a8e96');
{ for (let i = 0; i < 4; i++) { const w = box(5.4, 4.2, 0.05, gl('#0e1830')); w.position.set(EX - 9 + i * 6, 2.6, -12.8); qs.add(w); }
  const mn = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), new THREE.MeshBasicMaterial({ color: '#f4f0d0', fog: false })); mn.position.set(EX + 4, 4, -30); qs.add(mn); }
plane(EX - 2, 1.6, -20, 1.3);
for (let i = 0; i < 6; i++) { const st = box(0.6, 0.08, 0.55, mat('#2a3a6a')); st.position.set(EX - 1.5 + i * 0.62, 0.45, -6.6); qs.add(st); const bk = box(0.6, 0.5, 0.06, mat('#2a3a6a')); bk.position.set(EX - 1.5 + i * 0.62, 0.72, -6.9); qs.add(bk); }
{ const leg = box(3.8, 0.06, 0.06, mat('#8a8e96')); leg.position.set(EX + 0.05, 0.2, -6.6); qs.add(leg); }
const MAN6W = new THREE.Group(); const MAN6 = makePerson({ ...MAN, shirt: '#8a7a64' }); MAN6.rotation.x = -Math.PI / 2; MAN6W.add(MAN6); MAN6W.rotation.y = Math.PI / 2; MAN6W.position.set(EX + 1.25, 0.64, -6.6); qs.add(MAN6W);
const BLK6 = box(1.4, 0.06, 0.5, mat('#9a5a4a')); BLK6.position.set(EX + 0.75, 0.82, -6.6); qs.add(BLK6);
const SC6 = suitcase(); SC6.position.set(EX - 2.2, 0, -6.2); qs.add(SC6);
const L6 = new THREE.PointLight('#ffe8c0', 2.4, 7); L6.position.set(EX + 0.8, 2.6, -5.2); qs.add(L6);
const ZZ6 = tag('Zz', { size: 70, w: 160, h: 120, bg: 'rgba(0,0,0,0)', color: '#cfe0ff', sx: 0.4 }); qs.add(ZZ6);
const tLive = tag('空港の中だけで、暮らすことになった男', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tLive);
const tStar = tag('主演は、トム・ハンクス', { size: 50, w: 760, bg: '#e6b450', color: '#14161c', sx: 1.8 }); qs.add(tStar);

// ---------- shots ----------
const ALL = [tStop, tPass, tFrom, tCoup, tLobby, tEng, tFriends, tLove, t2004, tDir, tLive, tStar, Q1, NG1, DOTS3, HEART4, N129, ZZ6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotGate(t, quiz = 0) { // 1段目 0〜9：空港の入国審査で、男は足止めされた。パスポートが、突然使えなくなった（0秒目がサムネ）
  base(); S.aim(0, -6); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 0.9;
  qs.background.set('#d8dce2'); qs.fog.color.set('#d8dce2');
  const ng = !quiz && t > 4.6;
  LAMP1.material.color.set(ng ? '#e03a3a' : '#40c060');
  OFF1.userData.arms[1].rotation.x = ng ? -1.2 : -0.3; OFF1.userData.head.rotation.y = ng ? Math.sin(t * 4) * 0.25 : 0;
  MAN1.userData.arms[0].rotation.x = ng ? -0.6 : 0; MAN1.userData.head.rotation.x = ng ? 0.15 : 0;
  NG1.position.set(0.15, 1.75, -6.0); NG1.userData.pop((t - 5.0) / 0.3); if (quiz) NG1.visible = false;
  Q1.position.set(-1.0, 1.5, -5.6); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  if (quiz || t < 4.6) look(lerp(-1.8, -1.6, u), lerp(1.8, 1.75, u), lerp(-2.4, -2.8, u), -0.1, 1.2, -6.0, 58);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(lerp(1.4, 1.3, v), lerp(1.7, 1.65, v), lerp(-3.6, -3.9, v), 0, 1.35, -6.1, 52); }
  pin(tStop, 1.05); pin(tPass, 1.05);
  if (!quiz) { tStop.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tStop.visible = false; tPass.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotNews(t) { // 2段目 9〜17：主人公は、東欧の小さな国から来た男。旅の途中で、祖国にクーデター
  base(); S.aim(AX, -9); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.7;
  qs.background.set('#c8ccd2'); qs.fog.color.set('#c8ccd2');
  const nw = t > 4.3;
  SCR2.material.color.set(nw ? (Math.sin(t * 6) > 0 ? '#d83a2a' : '#a82a20') : '#5a7aa8');
  FIRE2.forEach((f, i) => { f.visible = nw; f.scale.y = 0.8 + Math.abs(Math.sin(t * 7 + i)) * 0.6; });
  MAN2.userData.head.rotation.x = nw ? -0.35 : 0; MAN2.userData.arms[0].rotation.x = nw ? -0.3 : 0;
  const u = ease(t / 8);
  if (!nw) look(AX + lerp(1.2, 1.0, u), lerp(1.75, 1.7, u), lerp(-11.2, -11.0, u), AX + 0.3, 1.45, -9.0, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(-0.6, -0.4, v), lerp(1.4, 1.5, v), lerp(-6.4, -6.8, v), AX + 0.1, 2.5, -12, 60); }
  pin(tFrom, 1.05); pin(tCoup, 1.05);
  tFrom.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFrom.visible = false; tCoup.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLobby(t) { // 3段目 17〜25：行き交う大勢の旅行者と、出発の案内板。英語は、ほとんど話せない
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
  qs.background.set('#bcd8ec'); qs.fog.color.set('#bcd8ec');
  WALK3.forEach((w, i) => { const x = BX + w.dir * (((t * 1.1 + w.ph) % 14) - 7); w.p.position.set(x, 0, w.z); w.p.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2; poseWalk(w.p, t * 7 + i, 1);
    w.sc.position.set(x - w.dir * 0.55, 0, w.z + 0.25); w.sc.rotation.y = w.p.rotation.y; });
  MAN3.userData.head.rotation.y = Math.sin(t * 1.5) * 0.5;
  DOTS3.position.set(BX + 0.75, 2.25, -5.0); DOTS3.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 8);
  look(BX + lerp(0.8, 1.2, u), lerp(1.9, 1.8, u), lerp(0.6, 0.0, u), BX - 0.4, 1.8, -7, 64);
  pin(tLobby, 1.05); pin(tEng, 1.05);
  tLobby.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLobby.visible = false; tEng.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFriends(t) { // 4段目 25〜33：空港で働く人たちと、少しずつ仲良くなる。客室乗務員の女性に、恋をする
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 1.15; S.key.intensity = 0.9;
  qs.background.set('#e0d8cc'); qs.fog.color.set('#e0d8cc');
  const lv = t > 4.3;
  STF4.forEach((p, i) => { p.userData.arms[1].rotation.x = !lv ? -1.6 + Math.sin(t * 5 + i) * 0.4 : -0.1; });
  MAN4.userData.arms[1].rotation.x = !lv ? -1.6 + Math.sin(t * 5) * 0.4 : 0; MAN4.rotation.y = lv ? 0.9 : 0.3;
  ATT4.position.x = CX + 1.0 + (lv ? 0 : (1 - ease(clamp(t / 4))) * 2); ATT4.userData.head.rotation.y = lv ? 0.3 : 0;
  ATT4.updateMatrixWorld(); const nk = new THREE.Vector3(0, 1.45, 0.1); ATT4.localToWorld(nk); SCARF4.position.copy(nk); SCARF4.rotation.y = ATT4.rotation.y;
  ROLL4.position.set(ATT4.position.x + 0.35, 0, ATT4.position.z - 0.3);
  HEART4.position.set(CX + 0.45, 1.95, -5.35); HEART4.userData.pop((t - 4.8) / 0.3); if (lv) HEART4.position.y = 1.95 + Math.sin(t * 4) * 0.05;
  const u = ease(t / 8);
  if (!lv) look(CX + lerp(-0.2, 0.2, u), lerp(1.9, 1.85, u), lerp(-1.2, -1.6, u), CX - 0.3, 1.2, -7.0, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.6, 0.5, v), lerp(1.6, 1.6, v), lerp(-2.4, -2.7, v), CX + 0.4, 1.45, -5.4, 54); }
  pin(tFriends, 1.05); pin(tLove, 1.05);
  tFriends.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFriends.visible = false; tLove.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2004年の、アメリカ映画。監督は、スティーヴン・スピルバーグ
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.57, 0.4, 0.58 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  N129.position.set(DX + 0.8, 2.1, -3.4); N129.userData.pop((t - 1.0) / 0.3);
  CLAP5.visible = t > 4.3; CLAP5.position.set(DX - 0.2, 0.95, -2.0); CLAP5.scale.setScalar(ease(clamp((t - 4.4) / 0.4)) * 0.9 + 0.001); CLAP5.children[1].rotation.z = t > 5.0 ? 0 : 0.25;
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t2004, 1.05); pin(tDir, 1.05);
  t2004.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2004.visible = false; tDir.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotNight(t) { // 6段目 42〜49（決め手）：空港の中だけで、暮らすことになった男。主演は、トム・ハンクス
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 0.95; S.key.intensity = 0.6; S.darken(0.45, '#04060e');
  ZZ6.position.set(EX - 0.9, 1.25 + Math.sin(t * 2) * 0.08, -6.4); ZZ6.userData.pop((t - 1.0) / 0.3);
  const u = ease(t / 7);
  if (t < 3.6) look(EX + lerp(0.0, -0.2, u), lerp(1.9, 1.85, u), lerp(-4.4, -4.7, u), EX - 0.1, 0.7, -6.6, 58);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(EX + lerp(-1.0, -0.8, v), lerp(2.2, 2.1, v), lerp(-2.0, -2.4, v), EX + 0.3, 1.2, -8.0, 62); }
  pin(tLive, 1.05); pin(tStar, 1.05);
  if (t < 3.6) tLive.userData.pop((t - 0.3) / 0.35); else tStar.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（入国審査に戻る）
  shotGate(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotGate(t, 0) },
  { a: 9, b: 17, f: shotNews },
  { a: 17, b: 25, f: shotLobby },
  { a: 25, b: 33, f: shotFriends },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotNight },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '空港の入国審査で、<br>男は足止めされた。'],
  [5.6, 9.0, 'パスポートが、<br>突然使えなくなった。'],
  [9.2, 13.2, '主人公は、東欧の<br>小さな国から来た男。'],
  [13.2, 17.0, '旅の途中で、<br>祖国にクーデター。'],
  [17.2, 21.0, '行き交う大勢の旅行者と、<br>出発の案内板。'],
  [21.0, 25.0, '英語は、<br>ほとんど話せない。'],
  [25.2, 29.0, '空港で働く人たちと、<br>少しずつ仲良くなる。'],
  [29.0, 33.0, '客室乗務員の女性に、<br>恋をする。'],
  [33.2, 37.4, '2004年の、<br>アメリカ映画。'],
  [37.4, 41.8, '監督は、<br>スティーヴン・スピルバーグ。'],
  [42.2, 45.4, '空港の中だけで、<br>暮らすことになった男。'],
  [45.4, 49.0, '主演は、<br>トム・ハンクス。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ターミナル。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q169', v2: true, answer: 'ターミナル',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 16910,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.0, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '空港': 'くうこう', '入国審査': 'にゅうこくしんさ', '男': 'おとこ', '足止め': 'あしどめ', '突然': 'とつぜん', '使えなく': 'つかえなく', '主人公': 'しゅじんこう', '東欧': 'とうおう', '小さな国': 'ちいさなくに', '来た': 'きた', '旅の途中': 'たびのとちゅう', '祖国': 'そこく', '行き交う': 'ゆきかう', '大勢': 'おおぜい', '旅行者': 'りょこうしゃ', '出発': 'しゅっぱつ', '案内板': 'あんないばん', '英語': 'えいご', '話せない': 'はなせない', '働く': 'はたらく', '人たち': 'ひとたち', '少しずつ': 'すこしずつ', '仲良く': 'なかよく', '客室乗務員': 'きゃくしつじょうむいん', '女性': 'じょせい', '恋': 'こい', '2004年': 'にせんよねん', '映画': 'えいが', '監督': 'かんとく', '暮らす': 'くらす', '主演': 'しゅえん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n空港の入国審査で、男は足止めされた。パスポートが、突然使えなくなった。主人公は、東欧の小さな国から来た男。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Netflix', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ターミナル', info: 'Prime Video・Netflix｜映画・129分', answerSize: 128 });
