import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #166 ヴァイオレット・エヴァーガーデン（アニメ・日本・2018年1月10日〜・全13話。Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/vuaioretsutoevuagaden（Netflix で見放題）で2026/11/30確認。
//   Filmarks 4.4・レビュー45,597件 filmarks.com/animes/47/72）
// 確かめた事実（2026/11/30）：
//   ・JustWatch の作品紹介：元軍人の主人公が見つけたのは、手紙を代筆する仕事。手紙を通して触れる様々な人の気持ちが、愛を知らない彼女の心に
//     優しい光を灯す
//   ・JustWatch の特別編集版の紹介：幼い頃から兵士として戦場に送られ、心に深い傷を負った少女は手紙の代筆を始め、人々の思いを言葉にして届けてゆく
//   ・Filmarks：2018年1月10日〜・全13話・制作 京都アニメーション・原作 暁佳奈・監督 石立太一。各話の概要：戦争で両腕を失った少女が、
//     手紙の代筆をする「自動手記人形」として働きながら、人々の思いに触れ、かつて上官から告げられた「愛してる」の意味を探していく
// 構成（ヒント6段）：1 戦争が終わり、少女は病院で目を覚ました・最後に聞いた言葉の意味が、わからない → 2 主人公は、子どものころから戦場にいた少女・気持ちを言葉にするのが苦手
//   → 3 戦争が終わったばかりの港町・人々は手紙で思いを伝えあう → 4 大切な人に言われた「愛してる」・その意味を知りたい
//   → 5 2018年の日本のアニメ・全13話、京都のアニメ会社が制作 → 6 決め手：仕事は、人の代わりに手紙を書くこと・金属の両腕で、タイプライターを打つ
// 大切な人がどうなったか・結末は言わない。登場人物の名前・地名・会社の名前は出さない。アニメの絵・キャラクターの見た目（服・ブローチなど）・ロゴは使わない。
// 両腕のこと・手紙を書く仕事は6段目まで見せない。人は汎用の3D
const S = quizStage({ bg: '#1a2030', floor: '#4a4a48', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(16610);

const GIRL = { skin: '#f8e0cc', hair: '#e8d090', shirt: '#2a3a6a', pants: '#2a3a6a', long: true, skirt: true };
const PATIENT = { skin: '#f8e0cc', hair: '#e8d090', shirt: '#f0f0f0', pants: '#f0f0f0', long: true };
const SOLDIER = { skin: '#e8c09a', hair: '#3a3020', shirt: '#5a6a4a', pants: '#4a5a3a' };
const TOWN = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#8a4a3a', pants: '#3a3a40' }, { skin: '#e0b08a', hair: '#6a4a2a', shirt: '#e8d8a8', pants: '#5a4a6a', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#8a5a2a', shirt: '#4a6a8a', pants: '#3a3a40' }, { skin: '#f1c9a5', hair: '#1a1410', shirt: '#a85a7a', pants: '#3a3a40', long: true, skirt: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function envelope(c = '#f4ecd8') { const g = new THREE.Group(); const b = box(0.36, 0.24, 0.01, mat(c)); g.add(b); const f = box(0.26, 0.012, 0.012, mat('#c8a070')); f.position.set(0, 0.02, 0.008); f.rotation.z = 0.45; g.add(f); const f2 = f.clone(); f2.rotation.z = -0.45; g.add(f2); const sl = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), mat('#b83a3a')); sl.position.set(0, -0.01, 0.01); g.add(sl); return g; }

// ---------- 1段目. 朝の病室（x=0）。白いカーテン、窓から光、ベッドで目を覚ます少女。外の空にうすい煙 ----------
{ const fl = box(10, 0.04, 8, mat('#d8d4c8')); fl.position.set(0, 0.03, -4); qs.add(fl); const wl = box(10, 4, 0.3, mat('#ece8dc')); wl.position.set(0, 2, -7.6); qs.add(wl);
  const win = box(2.0, 1.8, 0.05, gl('#cfe4f4')); win.position.set(1.4, 2.2, -7.42); qs.add(win); for (const x of [0.4, 2.4]) { const cu = box(0.4, 2.4, 0.06, mat('#f8f8f4')); cu.position.set(x, 2.0, -7.3); qs.add(cu); }
  for (let i = 0; i < 4; i++) { const sm = new THREE.Mesh(new THREE.SphereGeometry(0.18 + i * 0.05, 8, 6), gl('#a8b0b8', 0.6)); sm.position.set(1.9 + i * 0.08, 2.0 + i * 0.22, -7.36); qs.add(sm); }
  const L = new THREE.PointLight('#fff4e0', 2.6, 12); L.position.set(1.4, 3, -5); qs.add(L); }
const BED1 = new THREE.Group(); { const f = box(1.3, 0.5, 2.4, mat('#c8ccd0')); f.position.y = 0.25; BED1.add(f); const m = box(1.2, 0.18, 2.3, mat('#ffffff')); m.position.y = 0.58; BED1.add(m);
  const bl = box(1.24, 0.14, 1.5, mat('#e8eef4')); bl.position.set(0, 0.7, 0.4); BED1.add(bl); const hb = box(1.3, 0.8, 0.08, mat('#a8acb0')); hb.position.set(0, 0.7, -1.2); BED1.add(hb); }
BED1.position.set(-0.4, 0, -5.2); qs.add(BED1);
const GIRL1 = person(PATIENT, -0.4, -5.8, 0); GIRL1.userData.legs.forEach(l => { l.rotation.x = -1.5; l.visible = false; }); GIRL1.position.y = -0.18; GIRL1.userData.arms.forEach(a => a.visible = false);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#8e5bd0', sx: 0.5 }); qs.add(Q1);
const tWake = tag('戦争が終わり、少女は病院で目を覚ました', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tWake);
const tWord = tag('最後に聞いた言葉の意味が、わからない', { size: 40, w: 980, bg: '#8e5bd0', sx: 2.1 }); qs.add(tWord);

// ---------- 2段目. 夕暮れの野営地（x=50）。テントと鉄条網、兵士たちの中にひとり立つ小さな少女 ----------
const AX = 50;
{ const gr = box(30, 0.04, 20, mat('#5a5040')); gr.position.set(AX, 0.03, -8); qs.add(gr);
  for (let i = 0; i < 3; i++) { const tn = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.8, 4), mat('#5a6a4a')); tn.rotation.y = Math.PI / 4; tn.position.set(AX - 4 + i * 4, 0.9, -11); qs.add(tn); }
  for (let i = 0; i < 9; i++) { const p = box(0.08, 1.0, 0.08, mat('#4a3a2a')); p.position.set(AX - 6 + i * 1.5, 0.5, -7.6); qs.add(p); }
  for (let k = 0; k < 3; k++) { const w = box(12, 0.02, 0.02, mat('#8a8a8a')); w.position.set(AX, 0.3 + k * 0.3, -7.6); qs.add(w); }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff9a5a', fog: false })); sun.position.set(AX + 10, 4, -60); qs.add(sun); }
const SOL2 = [0, 1, 2, 3].map(i => person(SOLDIER, AX - 1.8 + i * 1.2 + (i > 1 ? 0.8 : 0), -4.6 - (i % 2) * 0.5, 0));
const GIRL2 = person({ ...GIRL, shirt: '#5a6a4a', pants: '#4a5a3a', scale: 0.72 }, AX + 0.2, -4.4, 0);
const tSoldier = tag('主人公は、子どものころから戦場にいた少女', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSoldier);
const tFeel = tag('気持ちを言葉にするのが、苦手', { size: 48, w: 820, bg: '#8e5bd0', sx: 1.85 }); qs.add(tFeel);

// ---------- 3段目. 港町（x=100）。石畳と色とりどりの家、海と帆船、空を舞う封筒 ----------
const BX = 100;
{ const gr = box(30, 0.04, 20, mat('#a89a88')); gr.position.set(BX, 0.03, -6); qs.add(gr); const sea = box(80, 0.02, 40, mat('#3a7ab0')); sea.position.set(BX, -0.2, -36); qs.add(sea);
  for (let i = 0; i < 7; i++) { const h = 3 + R() * 2; const b = box(2.0, h, 2.0, mat(['#e8c8a0', '#c87a6a', '#e8e0c8', '#8aa8c8', '#d8b070'][i % 5])); b.position.set(BX - 7 + i * 2.2, h / 2, -12); qs.add(b);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.0, 4), mat('#8a3a2a')); rf.rotation.y = Math.PI / 4; rf.position.set(BX - 7 + i * 2.2, h + 0.5, -12); qs.add(rf);
    for (let k = 0; k < 2; k++) { const w = box(0.4, 0.5, 0.05, gl('#3a4a6a')); w.position.set(BX - 7.5 + i * 2.2 + k * 1.0, h - 1.0, -10.97); qs.add(w); } }
  const ship = new THREE.Group(); const hl = box(3, 0.6, 0.9, mat('#5a3a2a')); ship.add(hl); for (let k = 0; k < 2; k++) { const ms = box(0.08, 2.4, 0.08, mat('#3a2a1a')); ms.position.set(-0.6 + k * 1.2, 1.4, 0); ship.add(ms); const sl = box(0.9, 1.4, 0.02, mat('#f4f0e4')); sl.position.set(-0.6 + k * 1.2, 1.5, 0.06); ship.add(sl); } ship.position.set(BX + 6, 0.2, -24); qs.add(ship); }
const TOWN3 = TOWN.map((o, i) => person(o, BX - 2 + i * 1.3, -6.0 - (i % 2) * 1.2, i % 2 ? 0.6 : -0.6));
const ENV3 = []; for (let i = 0; i < 9; i++) { const e = envelope(); e.scale.setScalar(1.7); qs.add(e); ENV3.push(e); }
const tPort = tag('戦争が終わったばかりの、港町', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tPort);
const tLetter = tag('人々は、手紙で思いを伝えあう', { size: 48, w: 820, bg: '#8e5bd0', sx: 1.85 }); qs.add(tLetter);

// ---------- 4段目. 夕焼けの丘（x=150）。一本の木の下にたたずむ少女、宙に浮かぶ言葉と「？」 ----------
const CX = 150;
{ const hl = new THREE.Mesh(new THREE.SphereGeometry(12, 24, 16), mat('#6a8a4a')); hl.scale.set(1, 0.25, 1); hl.position.set(CX, -2.4, -8); qs.add(hl);
  const tr = box(0.3, 2.4, 0.3, mat('#5a3a24')); tr.position.set(CX + 1.4, 1.6, -7.4); qs.add(tr); const lv = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 10), mat('#4a7a3a')); lv.position.set(CX + 1.4, 3.2, -7.4); qs.add(lv);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffb070', fog: false })); sun.position.set(CX - 10, 4, -60); qs.add(sun); }
const GIRL4 = person(GIRL, CX, -6.4, -0.3, 0.4);
const LOVE4 = tag('「愛してる」', { size: 64, w: 440, h: 130, bg: '#f4ecd8', color: '#8e3a5a', sx: 0.9 }); qs.add(LOVE4);
const QQ4 = tag('？', { size: 90, w: 130, h: 130, bg: '#8e5bd0', sx: 0.36 }); qs.add(QQ4);
const tLove = tag('大切な人に言われた「愛してる」', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tLove);
const tMean = tag('その意味を、知りたい', { size: 54, w: 700, bg: '#8e5bd0', sx: 1.7 }); qs.add(tMean);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、「13」の札 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#3a4a6a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#7a9aca' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#9ab8ff', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const N13 = tag('全13話', { size: 80, w: 300, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.62 }); qs.add(N13);
const t2018 = tag('2018年の、日本のアニメ', { size: 50, w: 780, bg: '#e6b450', color: '#14161c', sx: 1.8 }); qs.add(t2018);
const tKyoto = tag('京都のアニメ会社が、制作', { size: 50, w: 780, bg: '#8e5bd0', sx: 1.8 }); qs.add(tKyoto);

// ---------- 6段目. ランプの灯る書き物机（x=250）。タイプライターを打つ金属の両手、積み上がる封筒 ----------
const EX = 250;
{ const fl = box(8, 0.04, 8, mat('#6a5040')); fl.position.set(EX, 0.03, -4); qs.add(fl); const wl = box(8, 4, 0.3, mat('#4a3a34')); wl.position.set(EX, 2, -7.6); qs.add(wl);
  const L = new THREE.PointLight('#ffd090', 2.6, 8); L.position.set(EX - 0.8, 1.8, -4.4); qs.add(L);
  const lp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.24, 14, 1, true), mat('#3a6a4a')); lp.position.set(EX - 0.8, 1.45, -5.0); qs.add(lp); const lb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), gl('#fff0b0')); lb.position.set(EX - 0.8, 1.36, -5.0); qs.add(lb);
  const ls = box(0.03, 0.5, 0.03, mat('#2a2a2a')); ls.position.set(EX - 0.8, 1.1, -5.0); qs.add(ls); }
const DESK6 = box(2.2, 0.08, 1.1, mat('#6a4028')); DESK6.position.set(EX, 0.8, -4.8); qs.add(DESK6);
{ const lg = box(2.1, 0.76, 1.0, mat('#4a2c1c')); lg.position.set(EX, 0.38, -4.8); qs.add(lg); }
const TW6 = new THREE.Group(); { const b = box(0.7, 0.18, 0.5, mat('#1e1e22')); b.position.y = 0.09; TW6.add(b); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 12), mat('#2a2a2e')); pl.rotation.z = Math.PI / 2; pl.position.set(0, 0.24, -0.2); TW6.add(pl);
  const pp = box(0.5, 0.42, 0.01, mat('#f8f4ea')); pp.position.set(0, 0.45, -0.22); pp.rotation.x = -0.25; TW6.add(pp);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const kk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 8), mat('#e8e4d8')); kk.position.set(-0.28 + k * 0.07 + r * 0.02, 0.19 + r * 0.01, 0.16 - r * 0.07); TW6.add(kk); } }
TW6.position.set(EX + 0.1, 0.84, -4.8); qs.add(TW6);
const GIRL6 = person(GIRL, EX + 0.1, -4.05, Math.PI); GIRL6.userData.legs.forEach(l => l.rotation.x = -1.5); GIRL6.position.y = -0.3;
GIRL6.userData.arms.forEach(a => { a.children.forEach(c => { c.material = new THREE.MeshStandardMaterial({ color: '#c8d0dc', metalness: 0.35, roughness: 0.3, emissive: '#3a404c' }); }); });
const STACK6 = []; for (let i = 0; i < 8; i++) { const e = envelope(['#f4ecd8', '#e8dcc8', '#f8f0e0'][i % 3]); e.rotation.x = -Math.PI / 2; e.rotation.z = (i % 3 - 1) * 0.15; e.position.set(EX + 0.85, 0.85 + i * 0.012, -4.9); qs.add(e); STACK6.push(e); }
const tJob = tag('仕事は、人の代わりに手紙を書くこと', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tJob);
const tArms = tag('金属の両腕で、タイプライターを打つ', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tArms);

// ---------- shots ----------
const ALL = [tWake, tWord, tSoldier, tFeel, tPort, tLetter, tLove, tMean, t2018, tKyoto, tJob, tArms, Q1, LOVE4, QQ4, N13];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotWard(t, quiz = 0) { // 1段目 0〜9：戦争が終わり、少女は病院で目を覚ました。最後に聞いた言葉の意味が、わからない（0秒目がサムネ）
  base(); S.aim(0, -5); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
  GIRL1.rotation.x = 0; GIRL1.position.z = -5.8; GIRL1.position.y = -0.18; GIRL1.rotation.y = quiz ? 0.3 : lerp(0.0, 0.3, ease(clamp(t / 3)));
  GIRL1.userData.head.rotation.y = !quiz && t > 4.6 ? 0.5 : 0; GIRL1.userData.head.rotation.x = !quiz && t > 4.6 ? -0.15 : 0;
  Q1.position.set(0.5, 1.95, -5.6); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  if (quiz || t < 4.6) look(lerp(1.4, 1.1, u), lerp(1.9, 1.8, u), lerp(-1.6, -2.0, u), -0.3, 1.0, -5.6, 58);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(lerp(0.4, 0.3, v), lerp(1.5, 1.5, v), lerp(-3.4, -3.7, v), -0.4, 1.25, -5.8, 52); }
  pin(tWake, 1.05); pin(tWord, 1.05);
  if (!quiz) { tWake.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tWake.visible = false; tWord.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotCamp(t) { // 2段目 9〜17：主人公は、子どものころから戦場にいた少女。気持ちを言葉にするのが、苦手
  base(); S.aim(AX, -6); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.6; S.darken(0.35, '#3a1a10');
  SOL2.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 0.5 + i) * 0.2; });
  const fe = t > 4.3; GIRL2.userData.head.rotation.x = fe ? 0.3 : 0;
  const u = ease(t / 8);
  if (!fe) look(AX + lerp(-0.8, -0.4, u), lerp(1.6, 1.5, u), lerp(0.4, -0.2, u), AX + 0.2, 1.0, -4.6, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(0.7, 0.6, v), lerp(1.3, 1.3, v), lerp(-1.7, -2.0, v), AX + 0.2, 0.95, -4.4, 56); }
  pin(tSoldier, 1.05); pin(tFeel, 1.05);
  tSoldier.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSoldier.visible = false; tFeel.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPort(t) { // 3段目 17〜25：戦争が終わったばかりの、港町。人々は、手紙で思いを伝えあう
  base(); S.aim(BX, -8); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
  qs.background.set('#a8d0ec'); qs.fog.color.set('#a8d0ec');
  TOWN3.forEach((p, i) => { p.userData.arms[1].rotation.x = -0.9 + Math.sin(t * 2 + i) * 0.1; });
  const lt = t > 4.3; ENV3.forEach((e, i) => { e.visible = lt; const ph = (t * 0.25 + i / ENV3.length) % 1; e.position.set(BX - 3 + (i % 5) * 1.5 + Math.sin(t + i) * 0.3, 1.4 + ph * 3, -6.5 - (i % 3) * 0.6); e.rotation.set(Math.sin(t * 2 + i) * 0.4, t + i, Math.sin(t + i) * 0.3); });
  const u = ease(t / 8);
  look(BX + lerp(-1.0, 0.6, u), lerp(2.0, 2.2, u), lerp(1.0, 0.4, u), BX, 2.0, -9, 62);
  pin(tPort, 1.05); pin(tLetter, 1.05);
  tPort.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPort.visible = false; tLetter.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHill(t) { // 4段目 25〜33：大切な人に言われた「愛してる」。その意味を、知りたい
  base(); S.aim(CX, -7); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.25, '#ff9a6a');
  GIRL4.userData.head.rotation.x = -0.2;
  LOVE4.position.set(CX - 0.1, 2.75, -6.4); LOVE4.userData.pop((t - 1.0) / 0.35);
  QQ4.position.set(CX + 0.8, 2.3, -6.4); QQ4.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 8);
  look(CX + lerp(-0.2, 0.2, u), lerp(1.7, 1.8, u), lerp(-2.0, -2.4, u), CX, 2.0, -6.6, 58);
  pin(tLove, 1.05); pin(tMean, 1.05);
  tLove.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLove.visible = false; tMean.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2018年の、日本のアニメ。京都のアニメ会社が、制作
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.6, 0.4, 0.55 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  N13.position.set(DX + 0.8, 2.1, -3.4); N13.userData.pop((t - 1.0) / 0.3);
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t2018, 1.05); pin(tKyoto, 1.05);
  t2018.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2018.visible = false; tKyoto.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDesk(t) { // 6段目 42〜49（決め手）：仕事は、人の代わりに手紙を書くこと。金属の両腕で、タイプライターを打つ
  base(); S.aim(EX, -5); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.5, '#0a0604');
  GIRL6.userData.arms.forEach((a, i) => { a.rotation.x = -1.25 + Math.max(0, Math.sin(t * 14 + i * 1.6)) * 0.12; a.rotation.z = (i ? -1 : 1) * 0.12; });
  const u = ease(t / 7);
  if (t < 3.6) look(EX + lerp(1.0, 0.8, u), lerp(1.7, 1.65, u), lerp(-6.6, -6.4, u), EX + 0.1, 1.05, -4.3, 58);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(EX + lerp(1.7, 1.6, v), lerp(1.5, 1.45, v), lerp(-5.9, -5.8, v), EX + 0.1, 1.0, -4.4, 52); }
  pin(tJob, 1.05); pin(tArms, 1.05);
  if (t < 3.6) tJob.userData.pop((t - 0.3) / 0.35); else tArms.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（病室に戻る）
  shotWard(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotWard(t, 0) },
  { a: 9, b: 17, f: shotCamp },
  { a: 17, b: 25, f: shotPort },
  { a: 25, b: 33, f: shotHill },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotDesk },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '戦争が終わり、<br>少女は病院で目を覚ました。'],
  [5.6, 9.0, '最後に聞いた言葉の意味が、<br>わからない。'],
  [9.2, 13.2, '主人公は、子どものころから<br>戦場にいた少女。'],
  [13.2, 17.0, '気持ちを言葉にするのが、<br>苦手。'],
  [17.2, 21.0, '戦争が終わったばかりの、<br>港町。'],
  [21.0, 25.0, '人々は、手紙で<br>思いを伝えあう。'],
  [25.2, 29.0, '大切な人に言われた、<br>「愛してる」。'],
  [29.0, 33.0, 'その意味を、<br>知りたい。'],
  [33.2, 37.4, '2018年の、<br>日本のアニメ。'],
  [37.4, 41.8, '京都のアニメ会社が、<br>制作。'],
  [42.2, 45.4, '仕事は、人の代わりに<br>手紙を書くこと。'],
  [45.4, 49.0, '金属の両腕で、<br>タイプライターを打つ。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ヴァイオレット・<br>エヴァーガーデン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q166', v2: true, answer: 'ヴァイオレット・エヴァーガーデン',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'hopeful', seed: 16610,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.0, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ヴァイオレット・エヴァーガーデン': 'ヴァイオレットエヴァーガーデン', 'ヴァイオレット・': 'ヴァイオレット', '戦争': 'せんそう', '終わり': 'おわり', '少女': 'しょうじょ', '病院': 'びょういん', '目を覚ました': 'めをさました', '最後に聞いた言葉': 'さいごにきいたことば', '意味': 'いみ', '主人公': 'しゅじんこう', '子ども': 'こども', '戦場': 'せんじょう', '気持ち': 'きもち', '言葉': 'ことば', '苦手': 'にがて', '終わった': 'おわった', '港町': 'みなとまち', '人々': 'ひとびと', '手紙': 'てがみ', '思い': 'おもい', '伝えあう': 'つたえあう', '大切な人': 'たいせつなひと', '言われた': 'いわれた', '愛してる': 'あいしてる', '知りたい': 'しりたい', '2018年': 'にせんじゅうはちねん', '日本': 'にほん', '京都': 'きょうと', '会社': 'がいしゃ', '制作': 'せいさく', '仕事': 'しごと', '代わり': 'かわり', '書く': 'かく', '金属': 'きんぞく', '両腕': 'りょううで', '打つ': 'うつ', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n戦争が終わり、少女は病院で目を覚ました。最後に聞いた言葉の意味が、わからない。主人公は、子どものころから戦場にいた少女。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'アニメ好き', '日本のアニメ', '泣けるアニメ'],
  },
});
applyQuizCards({ answer: 'ヴァイオレット・<br>エヴァーガーデン', info: 'Netflix｜日本のアニメ・全13話', answerSize: 104 });
