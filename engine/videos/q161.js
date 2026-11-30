import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #161 ミッション：インポッシブル／フォールアウト（映画・アメリカ・2018年製作・147分。Prime Video・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/mitsushiyon-inpotsushiburu-huoruauto（Amazon Prime Video, Hulu, U-NEXT で見放題）で2026/11/30確認。
//   Filmarks 4.0・レビュー108,680件 filmarks.com/movies/65726）
// 確かめた事実（2026/11/30）：
//   ・映画.com eiga.com/movie/87377 ：2018年製作／147分／アメリカ。主演俳優の人気スパイアクション「ミッション：インポッシブル」シリーズ第6作。
//     盗まれた3つのプルトニウムを回収するミッションについていた主人公と仲間たちだったが、回収目前で何者かによりプルトニウムを奪われてしまう。
//     手がかりはある男の名前だった。主人公の動きに不信感を抱くCIAが、監視役として敏腕エージェントを送り込んでくる。
//     主演俳優は今作でも、ヘリコプターを自ら操縦してアクロバット飛行にも挑戦するなど、数々の危険なスタントをこなした
//   ・Filmarks のあらすじ：標的となった3つの都市の同時核爆発を未然に防ぐ新たなミッション。猶予は72時間。手がかりは正体不明の男の名前のみ
// 構成（ヒント6段）：1 世界のどこかで危険な物質が盗まれた・取り返さないと3つの都市があぶない → 2 主人公は極秘チームのスパイ・回収の目前で横取りされてしまう
//   → 3 残された時間はあと72時間・手がかりはある男の名前だけ → 4 監視役として腕ききの捜査官がつく・味方なのか、それとも
//   → 5 2018年のアメリカ映画・大人気スパイシリーズの6作目 → 6 決め手：主演は危険なスタントを自分でこなす・今回はヘリコプターも自分で操縦
// 結末・黒幕の正体は言わない。登場人物・組織の名前は出さない。俳優の顔・ポスター・ロゴ・テーマ曲は使わない。有名な場面の構図（ヘリコプターの追跡・
// 建物から建物へのジャンプなど）はなぞらない。人は汎用の3D
const S = quizStage({ bg: '#141820', floor: '#2a2c30', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(16110);

const HERO = { skin: '#e8c09a', hair: '#3a2418', shirt: '#2a2e38', pants: '#2a2a30' };
const TEAM = [{ skin: '#f1c9a5', hair: '#c8a060', shirt: '#3a3e48', pants: '#2a2a30' }, { skin: '#8a5a3a', hair: '#0a0a0a', shirt: '#3a3e48', pants: '#2a2a30', bald: true }];
const AGENT = { skin: '#f1c9a5', hair: '#1a1410', shirt: '#1a1a1e', pants: '#1a1a1e', tie: true, scale: 1.12 };
const MASK = { skin: '#1a1a1e', hair: '#1a1a1e', shirt: '#1a1a1e', pants: '#1a1a1e', bald: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function canister(c = '#5af0a0') { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 14), mat('#b8c0c8')); g.add(b); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.12, 14), gl(c)); g.add(r); return g; }
function briefcase() { const g = new THREE.Group(); const b = box(0.5, 0.36, 0.12, mat('#7a7e88')); g.add(b); const h = box(0.18, 0.05, 0.04, mat('#2a2a2e')); h.position.y = 0.21; g.add(h); return g; }

// ---------- 1段目. 夜の保管庫（x=0）。赤い警報ランプ、空っぽになった3つのくぼみ ----------
{ const fl = box(12, 0.04, 10, mat('#3a3e44')); fl.position.set(0, 0.03, -4); qs.add(fl); const wl = box(12, 4, 0.3, mat('#4a4e56')); wl.position.set(0, 2, -8); qs.add(wl);
  for (let i = 0; i < 5; i++) { const rk = box(1.6, 3, 0.8, mat('#5a5e66')); rk.position.set(-5 + i * 2.5, 1.5, -7.2); if (i !== 2) qs.add(rk); } }
const PED1 = box(1.6, 0.9, 0.9, mat('#8a8e96')); PED1.position.set(0, 0.45, -4.4); qs.add(PED1);
const HOLE1 = []; for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 14), mat('#1a1a1e')); h.position.set(-0.45 + i * 0.45, 0.91, -4.4); qs.add(h); HOLE1.push(h); }
const CAN1 = [0, 1, 2].map(i => { const c = canister(); c.position.set(-0.45 + i * 0.45, 1.1, -4.4); qs.add(c); return c; });
const ALARM1 = new THREE.PointLight('#ff2a2a', 0, 14); ALARM1.position.set(0, 3.4, -5); qs.add(ALARM1);
const LAMP1 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), gl('#ff3a3a')); LAMP1.position.set(0, 3.6, -7.8); qs.add(LAMP1);
const CITY1 = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const h = 0.3 + R() * 0.6; const b = box(0.18, h, 0.18, gl('#e6b450')); b.position.set(-0.4 + k * 0.2, h / 2, 0); g.add(b); } g.position.set(-1.6 + i * 1.6, 2.1, -5.6); qs.add(g); CITY1.push(g); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tStolen = tag('世界のどこかで、危険な物質が盗まれた', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tStolen);
const tCities = tag('取り返さないと、3つの都市があぶない', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tCities);

// ---------- 2段目. 夜の港（x=50）。黒い服のチームが車に近づく → 目の前でケースを奪って走り去る影 ----------
const AX = 50;
{ const gr = box(30, 0.04, 20, mat('#2e3034')); gr.position.set(AX, 0.03, -6); qs.add(gr);
  for (let i = 0; i < 4; i++) { const ct = box(2.4, 2.4, 6, mat(['#8a3a2a', '#2a5a8a', '#4a6a3a', '#8a7a2a'][i])); ct.position.set(AX - 6 + i * 4, 1.2, -12); qs.add(ct); }
  const wtr = box(30, 0.04, 20, mat('#0e1a2a')); wtr.position.set(AX, 0.0, -26); qs.add(wtr);
  for (let i = 0; i < 3; i++) { const L = new THREE.PointLight('#ffc890', 1.6, 10); L.position.set(AX - 5 + i * 5, 4, -5); qs.add(L); } }
const VAN2 = box(2.0, 1.6, 3.6, mat('#d8d8dc')); VAN2.position.set(AX + 1.4, 0.8, -7.0); qs.add(VAN2);
const CASE2 = briefcase(); qs.add(CASE2);
const TEAM2 = [HERO, ...TEAM].map((o, i) => person(o, AX - 2.6 + i * 0.9, -3.2 - (i % 2) * 0.4, -0.4));
const THIEF2 = person(MASK, AX + 0.2, -6.4, 0);
const tSpy = tag('主人公は、極秘チームのスパイ', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tSpy);
const tGrab = tag('回収の目前で、横取りされてしまう', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tGrab);

// ---------- 3段目. 作戦室（x=100）。大きな画面に残り時間、机に置かれた名前だけのメモ ----------
const BX = 100;
{ const fl = box(12, 0.04, 10, mat('#2a2c32')); fl.position.set(BX, 0.03, -4); qs.add(fl); const wl = box(12, 4, 0.3, mat('#22262e')); wl.position.set(BX, 2, -8); qs.add(wl);
  const tb = box(3.0, 0.08, 1.6, mat('#3a3e48')); tb.position.set(BX, 0.76, -4.0); qs.add(tb); const tl = box(2.8, 0.72, 1.4, mat('#2a2e36')); tl.position.set(BX, 0.36, -4.0); qs.add(tl);
  for (let i = 0; i < 6; i++) { const m = box(0.9, 0.6, 0.05, gl(['#2a6a8a', '#1a4a6a'][i % 2])); m.position.set(BX - 3.6 + (i % 3) * 1.0 + (i > 2 ? 6.2 : 0), 2.2 + (i % 2) * 0.7, -7.8); qs.add(m); } }
const SCR3 = box(3.2, 1.4, 0.06, gl('#0a0e14')); SCR3.position.set(BX, 2.4, -7.8); qs.add(SCR3);
const TIME3 = tag('72:00:00', { size: 92, w: 520, h: 150, bg: 'rgba(0,0,0,0)', color: '#ff4a3a', sx: 2.4 }); TIME3.position.set(BX, 2.4, -7.7); qs.add(TIME3);
const NOTE3 = box(0.5, 0.01, 0.36, mat('#f4eedc')); NOTE3.position.set(BX + 0.2, 0.81, -3.8); NOTE3.rotation.y = 0.2; qs.add(NOTE3);
const NAME3 = tag('？？？', { size: 70, w: 300, h: 120, bg: '#f4eedc', color: '#14161c', sx: 0.6 }); qs.add(NAME3);
const TEAM3 = [HERO, ...TEAM].map((o, i) => person(o, BX - 1.2 + i * 1.2, -2.6, Math.PI));
const tTime = tag('残された時間は、あと72時間', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tTime);
const tName = tag('手がかりは、ある男の名前だけ', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tName);

// ---------- 4段目. 夜の大通り（x=150）。並んで歩く主人公と、ひとまわり大きな黒いスーツの男。横目でにらむ ----------
const CX = 150;
{ const rd = box(10, 0.04, 30, mat('#2e3036')); rd.position.set(CX, 0.03, -10); qs.add(rd);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const h = 6 + R() * 6; const b = box(4, h, 4, mat('#3a3e4a')); b.position.set(CX + s * 7, h / 2, -2 - i * 5.5); qs.add(b);
    for (let k = 0; k < 6; k++) if (R() > 0.4) { const w = box(0.05, 0.5, 0.6, gl('#ffd890')); w.position.set(CX + s * 4.98, 1.2 + k * 1.2, -1 - i * 5.5 + (k % 2) * 1.2); qs.add(w); } } }
const HERO4 = person(HERO, CX - 0.45, -4, Math.PI);
const AGENT4 = person(AGENT, CX + 0.5, -4, Math.PI);
const tWatch = tag('監視役として、腕ききの捜査官がつく', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tWatch);
const tFoe = tag('味方なのか、それとも……', { size: 52, w: 720, bg: '#e24050', sx: 1.75 }); qs.add(tFoe);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、宙に浮かぶカチンコと「6」の札 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a3a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#8a6aba' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#b08aff', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const CLAP5 = new THREE.Group(); { const b = box(0.9, 0.6, 0.04, mat('#1a1a1a')); CLAP5.add(b); const tp = new THREE.Group(); tp.position.set(-0.45, 0.32, 0); const st = box(0.9, 0.12, 0.04, mat('#f0f0f0')); st.position.x = 0.45; tp.add(st);
  for (let i = 0; i < 4; i++) { const k = box(0.1, 0.12, 0.045, mat('#1a1a1a')); k.position.set(0.1 + i * 0.22, 0, 0); k.rotation.z = 0.5; tp.add(k); } CLAP5.add(tp); CLAP5.userData.top = tp;
  for (let i = 0; i < 3; i++) { const ln = box(0.7, 0.02, 0.05, mat('#e8e8e8')); ln.position.set(0, 0.12 - i * 0.16, 0.01); CLAP5.add(ln); } }
CLAP5.position.set(DX + 0.9, 2.25, -3.4); qs.add(CLAP5);
const N6 = tag('6', { size: 110, w: 160, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.5 }); qs.add(N6);
const t2018 = tag('2018年の、アメリカ映画', { size: 52, w: 720, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2018);
const tSixth = tag('大人気スパイシリーズの、6作目', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tSixth);

// ---------- 6段目. 夕焼けの空港（x=250）。格納庫の前の小さなヘリコプター、乗りこむ主人公、回りはじめる羽根 ----------
const EX = 250;
{ const gr = box(30, 0.04, 30, mat('#3a3a3e')); gr.position.set(EX, 0.03, -10); qs.add(gr);
  const hg = box(12, 6, 8, mat('#6a6e76')); hg.position.set(EX - 2, 3, -18); qs.add(hg); const hd = box(8, 5, 0.1, mat('#1a1a1e')); hd.position.set(EX - 2, 2.5, -13.95); qs.add(hd);
  const pad = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), mat('#4a4a50')); pad.rotation.x = -Math.PI / 2; pad.position.set(EX + 1, 0.05, -7); qs.add(pad);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffb060', fog: false })); sun.position.set(EX + 14, 6, -60); qs.add(sun);
  const L = new THREE.PointLight('#ffb070', 2.6, 30); L.position.set(EX + 4, 8, -2); qs.add(L); }
const HELI6 = new THREE.Group(); { const body = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat('#4a6a9a')); body.scale.set(1.0, 0.85, 1.5); body.position.y = 1.2; HELI6.add(body);
  const gls = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), gl('#8ac8f0', 0.7)); gls.scale.set(0.9, 0.7, 0.8); gls.position.set(0, 1.35, 0.85); HELI6.add(gls);
  const tail = box(0.25, 0.25, 2.6, mat('#4a6a9a')); tail.position.set(0, 1.4, -2.2); HELI6.add(tail); const fin = box(0.08, 0.7, 0.4, mat('#4a6a9a')); fin.position.set(0, 1.7, -3.4); HELI6.add(fin);
  for (const s of [-1, 1]) { const sk = box(0.08, 0.08, 2.4, mat('#1a1a1e')); sk.position.set(s * 0.7, 0.1, 0); HELI6.add(sk); const st = box(0.06, 0.4, 0.06, mat('#1a1a1e')); st.position.set(s * 0.6, 0.3, 0.5); HELI6.add(st); }
  const mast = box(0.1, 0.4, 0.1, mat('#1a1a1e')); mast.position.y = 2.1; HELI6.add(mast);
  const rot = new THREE.Group(); for (let i = 0; i < 2; i++) { const bl = box(5.4, 0.04, 0.22, mat('#1a1a1e')); bl.rotation.y = i * Math.PI / 2; rot.add(bl); } rot.position.y = 2.32; HELI6.add(rot); HELI6.userData.rot = rot; }
HELI6.position.set(EX + 1, 0, -7); HELI6.rotation.y = -0.6; qs.add(HELI6);
const HERO6 = person(HERO, EX - 1.4, -5.2, -0.9);
const tStunt = tag('主演は、危険なスタントを自分でこなす', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tStunt);
const tHeli = tag('今回は、ヘリコプターも自分で操縦', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tHeli);

// ---------- shots ----------
const ALL = [tStolen, tCities, tSpy, tGrab, tTime, tName, tWatch, tFoe, t2018, tSixth, tStunt, tHeli, Q1, N6, NAME3];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotVault(t, quiz = 0) { // 1段目 0〜9：世界のどこかで、危険な物質が盗まれた。取り返さないと、3つの都市があぶない（0秒目がサムネ）
  base(); S.aim(0, -4); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.5, '#060404');
  const gone = quiz || t > 0.8; CAN1.forEach(c => c.visible = !gone);
  ALARM1.intensity = 2 + Math.max(0, Math.sin(t * 6)) * 5; LAMP1.material.color.setHSL(0, 1, 0.3 + Math.max(0, Math.sin(t * 6)) * 0.3);
  const cs = !quiz && t > 4.6; CITY1.forEach((g, i) => { g.visible = cs; g.scale.setScalar(cs ? ease(clamp((t - 4.8 - i * 0.3) / 0.4)) : 0); });
  Q1.position.set(-1.0, 1.55, -4.9); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  if (!cs) look(lerp(0.9, 0.6, u), lerp(2.0, 2.1, u), lerp(-1.4, -1.8, u), 0, 0.9, -4.4, 60);
  else look(lerp(0.4, 0.2, u), lerp(2.0, 2.2, u), lerp(-0.6, -0.8, u), 0, 1.8, -5.2, 62);
  pin(tStolen, 1.05); pin(tCities, 1.05);
  if (!quiz) { tStolen.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tStolen.visible = false; tCities.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotDock(t) { // 2段目 9〜17：主人公は、極秘チームのスパイ。回収の目前で、横取りされてしまう
  base(); S.aim(AX, -6); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.6, '#04060a');
  const k = ease(clamp(t / 4.3)); TEAM2.forEach((p, i) => { p.position.x = AX - 2.6 + i * 0.9 + k * 1.2; p.position.z = -3.2 - (i % 2) * 0.4 - k * 1.2; if (t < 4.3) poseWalk(p, t * 5 + i, 0.5); });
  const gr = t > 4.3; const g = ease(clamp((t - 4.3) / 3.7));
  THIEF2.position.set(AX - 0.2 + g * 2.4, 0, -4.9 + g * 0.6); THIEF2.rotation.y = gr ? Math.PI / 2 : 0; if (gr) poseWalk(THIEF2, t * 12, 1.2); THIEF2.visible = gr;
  if (gr) { THIEF2.updateMatrixWorld(); THIEF2.userData.arms[0].localToWorld(CASE2.position.set(0, -0.7, 0)); } else CASE2.position.set(AX + 0.2, 0.6, -4.9);
  if (gr) TEAM2.forEach(p => { p.rotation.y = 0.8; p.userData.arms[1].rotation.x = -1.2; });
  const u = ease(t / 8);
  if (!gr) look(AX + lerp(-3.0, -2.4, u), lerp(1.9, 1.8, u), lerp(1.2, 0.4, u), AX + 0.4, 1.0, -5.6, 62);
  else look(AX + lerp(4.2, 4.0, g), lerp(1.7, 1.7, g), lerp(-1.0, -1.4, g), AX + 0.6, 1.0, -4.6, 62);
  pin(tSpy, 1.05); pin(tGrab, 1.05);
  tSpy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSpy.visible = false; tGrab.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoom(t) { // 3段目 17〜25：残された時間は、あと72時間。手がかりは、ある男の名前だけ
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.6, '#04060a');
  TIME3.visible = true; TIME3.material.opacity = 0.75 + Math.sin(t * 4) * 0.25;
  TEAM3.forEach((p, i) => { p.userData.head.rotation.x = t > 4.3 ? 0.5 : -0.1; });
  const nm = t > 4.3; NAME3.position.set(BX + 0.2, 1.0, -3.8); NAME3.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 8);
  if (!nm) look(BX + lerp(0.4, 0.0, u), lerp(2.9, 2.8, u), lerp(0.4, -0.4, u), BX, 2.3, -7.6, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.6, 0.4, v), lerp(2.6, 2.5, v), lerp(-1.6, -2.0, v), BX + 0.2, 0.9, -3.9, 58); }
  pin(tTime, 1.05); pin(tName, 1.05);
  tTime.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTime.visible = false; tName.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWalk(t) { // 4段目 25〜33：監視役として、腕ききの捜査官がつく。味方なのか、それとも……
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.55, '#04060a');
  const z = -4 - t * 0.6; HERO4.position.z = z; AGENT4.position.z = z; poseWalk(HERO4, t * 4.4, 0.5); poseWalk(AGENT4, t * 4.4 + 0.4, 0.5);
  const sd = t > 4.3; AGENT4.userData.head.rotation.y = sd ? -0.6 : 0; HERO4.userData.head.rotation.y = sd ? 0.3 : 0;
  const u = ease(t / 8);
  if (!sd) look(CX + lerp(0.4, 0.2, u), lerp(1.8, 1.9, u), z - lerp(3.4, 3.0, u), CX, 1.4, z, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(1.6, 1.3, v), lerp(2.0, 2.0, v), z - lerp(2.2, 2.0, v), CX + 0.3, 1.7, z, 56); }
  pin(tWatch, 1.05); pin(tFoe, 1.05);
  tWatch.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWatch.visible = false; tFoe.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2018年の、アメリカ映画。大人気スパイシリーズの、6作目
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.72, 0.3, 0.45 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  CLAP5.visible = t <= 4.3; CLAP5.rotation.y = -0.3 + Math.sin(t) * 0.2; CLAP5.userData.top.rotation.z = Math.max(0, Math.sin(t * 3)) * 0.4;
  N6.position.set(DX + 0.9, 2.2, -3.4); N6.userData.pop((t - 4.5) / 0.3);
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t2018, 1.05); pin(tSixth, 1.05);
  t2018.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2018.visible = false; tSixth.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHeli(t) { // 6段目 42〜49（決め手）：主演は、危険なスタントを自分でこなす。今回は、ヘリコプターも自分で操縦
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.6; S.darken(0.3, '#3a1a10');
  const on = t > 3.6; HELI6.userData.rot.rotation.y = t * (on ? 18 : 2);
  const k = ease(clamp(t / 3.4)); HERO6.position.set(EX - 1.4 + k * 1.6, 0, -5.2 - k * 1.0); HERO6.visible = !on; if (t < 3.4) poseWalk(HERO6, t * 5, 0.6);
  HELI6.position.y = on ? ease(clamp((t - 4.4) / 2.6)) * 2.2 : 0;
  const u = ease(t / 7);
  look(EX + lerp(3.2, 3.6, u), lerp(1.6, 1.9, u), lerp(-2.0, -1.4, u), EX + 0.4, 1.5 + HELI6.position.y * 0.6, -7, 62);
  pin(tStunt, 1.05); pin(tHeli, 1.05);
  if (t < 3.6) tStunt.userData.pop((t - 0.3) / 0.35); else tHeli.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（保管庫に戻る）
  shotVault(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotVault(t, 0) },
  { a: 9, b: 17, f: shotDock },
  { a: 17, b: 25, f: shotRoom },
  { a: 25, b: 33, f: shotWalk },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotHeli },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '世界のどこかで、<br>危険な物質が盗まれた。'],
  [5.6, 9.0, '取り返さないと、<br>3つの都市があぶない。'],
  [9.2, 13.2, '主人公は、<br>極秘チームのスパイ。'],
  [13.2, 17.0, '回収の目前で、<br>横取りされてしまう。'],
  [17.2, 21.0, '残された時間は、<br>あと72時間。'],
  [21.0, 25.0, '手がかりは、<br>ある男の名前だけ。'],
  [25.2, 29.0, '監視役として、<br>腕ききの捜査官がつく。'],
  [29.0, 33.0, '味方なのか、<br>それとも……'],
  [33.2, 37.4, '2018年の、<br>アメリカ映画。'],
  [37.4, 41.8, '大人気スパイシリーズの、<br>6作目。'],
  [42.2, 45.4, '主演は、危険なスタントを<br>自分でこなす。'],
  [45.4, 49.0, '今回は、ヘリコプターも<br>自分で操縦。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ミッション：<br>インポッシブル／フォールアウト。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q161', v2: true, answer: 'ミッション：インポッシブル／フォールアウト',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 16110,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'drone', 0.4], [5.6, 'bubble'], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.0, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ミッション：インポッシブル／フォールアウト': 'ミッションインポッシブル、フォールアウト', 'ミッション：': 'ミッション', 'インポッシブル／フォールアウト': 'インポッシブル、フォールアウト', '2018年': 'にせんじゅうはちねん', '世界': 'せかい', '危険な物質': 'きけんなぶっしつ', '盗まれた': 'ぬすまれた', '取り返さないと': 'とりかえさないと', '3つの都市': 'みっつのとし', '主人公': 'しゅじんこう', '極秘': 'ごくひ', '回収': 'かいしゅう', '目前': 'もくぜん', '横取り': 'よこどり', '残された時間': 'のこされたじかん', '72時間': 'ななじゅうにじかん', '手がかり': 'てがかり', '男の名前': 'おとこのなまえ', '監視役': 'かんしやく', '腕きき': 'うできき', '捜査官': 'そうさかん', '味方': 'みかた', '映画': 'えいが', '大人気': 'だいにんき', '6作目': 'ろくさくめ', '主演': 'しゅえん', '危険な': 'きけんな', '自分で': 'じぶんで', '今回': 'こんかい', '操縦': 'そうじゅう', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n世界のどこかで、危険な物質が盗まれた。取り返さないと、3つの都市があぶない。主人公は、極秘チームのスパイ。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ミッション：<br>インポッシブル<span style="display:block;font-size:56px;margin-top:10px">／フォールアウト</span>', info: 'Prime Video・U-NEXT｜映画・147分', answerSize: 92 });
