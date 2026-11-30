import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #163 アバウト・タイム～愛おしい時間について～（映画・イギリス・2013年製作・124分。U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/about-time（U-NEXT で見放題）で2026/11/30確認。
//   Filmarks 4.1・レビュー300,329件 filmarks.com/movies/56354）
// 確かめた事実（2026/11/30）：
//   ・映画.com eiga.com/movie/79496 ：2013年製作／124分／イギリス。「ラブ・アクチュアリー」のリチャード・カーティス監督が、タイムトラベルを
//     繰り返す青年が本当の愛や幸せとは何かに気づく姿を描いたロマンティックコメディ。イギリス南西部に住む青年は自分に自信がなく、ずっと恋人が
//     できずにいた。21歳の誕生日に、一家に生まれた男たちにはタイムトラベル能力があることを父親から知らされた青年は、恋人を得るため
//     タイムトラベルを繰り返すようになり、やがて魅力的な女性と出会う。しかし、タイムトラベルが引き起こした不運によって、その出会いが
//     なかったことになってしまい、再び時間をやり直した青年はなんとか彼女の愛を勝ち取るが……
// 構成（ヒント6段）：1 21歳の誕生日、父に話があると呼ばれた・うちの家の男には、ひみつがある → 2 主人公は自分に自信のない青年・恋人ができたことがない
//   → 3 海辺の町の、ちょっと変わった家族・のんびりおだやかな毎日 → 4 やっと好きな人に出会えた・なのに、その出会いがなかったことに
//   → 5 2013年のイギリス映画・監督はラブ・アクチュアリーと同じ人 → 6 決め手：主人公の家の男は、過去に戻れる・何度もやり直して、恋をかなえようとする
// 結末・家族に起きること・最後に気づくことは言わない。登場人物の名前・地名は出さない。俳優の顔・ポスター・ロゴは使わない。
// 有名な場面の構図（暗い場所でこぶしをにぎる・真っ暗なレストランでの出会い・雨の結婚式など）はなぞらない。人は汎用の3D
const S = quizStage({ bg: '#1a2230', floor: '#3a3a36', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(16310);

const HERO = { skin: '#f4d3b5', hair: '#8a4a2a', shirt: '#4a6a8a', pants: '#3a3a44' };
const DAD = { skin: '#e8c09a', hair: '#9a9a9a', shirt: '#6a5a4a', pants: '#3a3a3a', scale: 1.05 };
const MOM = { skin: '#f1c9a5', hair: '#c8a060', shirt: '#8a4a5a', pants: '#3a3a44', long: true, skirt: true };
const SIS = { skin: '#f4d3b5', hair: '#8a4a2a', shirt: '#e8b040', pants: '#4a6a5a', long: true, skirt: true };
const HER = { skin: '#f4d3b5', hair: '#3a2418', shirt: '#4a7ac8', pants: '#2a3248', long: true, skirt: true };
const PARTY = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#c84a4a', pants: '#2a2a30' }, { skin: '#e0b08a', hair: '#6a4a2a', shirt: '#e8c040', pants: '#3a3a40', long: true, skirt: true }, { skin: '#c8956a', hair: '#1a1410', shirt: '#4ac88a', pants: '#2a2a30' }, { skin: '#f4d3b5', hair: '#c8a060', shirt: '#c84ab0', pants: '#3a3a40', long: true, skirt: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, y = -0.3) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }

// ---------- 1段目. 朝の書斎（x=0）。本棚とひじかけいすの父、テーブルにろうそくの立ったケーキ、呼ばれて入ってくる主人公 ----------
{ const fl = box(10, 0.04, 8, mat('#7a5a3a')); fl.position.set(0, 0.03, -4); qs.add(fl); const wl = box(10, 4, 0.3, mat('#5a4a3a')); wl.position.set(0, 2, -7.6); qs.add(wl);
  for (let i = 0; i < 4; i++) { const sh = box(1.8, 3.2, 0.5, mat('#4a3424')); sh.position.set(-3.6 + i * 2.4, 1.6, -7.2); qs.add(sh);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { const b = box(0.18, 0.5 + R() * 0.15, 0.36, mat(['#8a3a3a', '#3a5a7a', '#c8a060', '#4a6a4a', '#e8e0d0'][(r + k + i) % 5])); b.position.set(-4.3 + i * 2.4 + k * 0.22, 0.55 + r * 0.75, -6.95); qs.add(b); } }
  const win = box(1.6, 1.8, 0.05, gl('#ffe8b0')); win.position.set(3.9, 2.2, -7.42); qs.add(win);
  const rug = box(4.4, 0.02, 3.0, mat('#8a3a3a')); rug.position.set(0, 0.06, -4.2); qs.add(rug);
  const L = new THREE.PointLight('#ffd8a0', 2.2, 12); L.position.set(2, 3.4, -2); qs.add(L); }
const CHAIR1 = new THREE.Group(); { const s = box(1.0, 0.45, 0.9, mat('#6a2a2a')); s.position.y = 0.3; CHAIR1.add(s); const b = box(1.0, 0.9, 0.2, mat('#6a2a2a')); b.position.set(0, 0.85, -0.38); CHAIR1.add(b);
  for (const x of [-1, 1]) { const a = box(0.18, 0.35, 0.9, mat('#6a2a2a')); a.position.set(x * 0.5, 0.62, 0); CHAIR1.add(a); } }
CHAIR1.position.set(-1.2, 0, -5.0); CHAIR1.rotation.y = 0.45; qs.add(CHAIR1);
const DAD1 = person(DAD, -1.2, -4.9, 0.45); sit(DAD1, -0.18);
const TABLE1 = box(1.0, 0.06, 0.7, mat('#5a3a24')); TABLE1.position.set(0.4, 0.62, -4.2); qs.add(TABLE1);
{ const lg = box(0.9, 0.6, 0.6, mat('#4a3020')); lg.position.set(0.4, 0.3, -4.2); qs.add(lg); }
const CAKE1 = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.2, 20), mat('#f4ece0')); c.position.y = 0.1; CAKE1.add(c); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 20), mat('#e85a7a')); t.position.y = 0.21; CAKE1.add(t);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const cd = box(0.025, 0.12, 0.025, mat('#8ac8f0')); cd.position.set(Math.cos(a) * 0.17, 0.29, Math.sin(a) * 0.17); CAKE1.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), gl('#ffc040')); fl.position.set(Math.cos(a) * 0.17, 0.37, Math.sin(a) * 0.17); CAKE1.add(fl); } }
CAKE1.position.set(0.4, 0.65, -4.2); qs.add(CAKE1);
const HERO1 = person(HERO, 2.2, -2.0, -2.2);
const N21 = tag('21', { size: 90, w: 180, h: 150, bg: '#e6b450', color: '#14161c', sx: 0.5 }); qs.add(N21);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCall = tag('21歳の誕生日、父に「話がある」と呼ばれた', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCall);
const tSecret = tag('うちの家の男には、ひみつがある', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tSecret);

// ---------- 2段目. にぎやかなホームパーティ（x=50）。踊る人たちと、壁ぎわでグラスを持ってひとり立つ主人公 ----------
const AX = 50;
{ const fl = box(12, 0.04, 9, mat('#6a5a4a')); fl.position.set(AX, 0.03, -4); qs.add(fl); const wl = box(12, 4, 0.3, mat('#3a3a4a')); wl.position.set(AX, 2, -8.4); qs.add(wl);
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), gl(['#ff6a6a', '#ffe070', '#6ad0ff', '#8aff8a'][i % 4])); b.position.set(AX - 5 + i * 0.9, 3.3 - Math.sin(i * 0.9) * 0.2, -8.1); qs.add(b); }
  const L = new THREE.PointLight('#ffb0d0', 2.0, 12); L.position.set(AX, 3.4, -3); qs.add(L); }
const DANCE2 = PARTY.map((o, i) => person(o, AX - 1.6 + i * 1.1, -5.2 - (i % 2) * 0.6, 0.3 * (i % 2 ? 1 : -1)));
const HERO2 = person(HERO, AX + 3.0, -3.2, -1.2);
const GLASS2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 10), gl('#f0e0a0', 0.8)); qs.add(GLASS2);
const tShy = tag('主人公は、自分に自信のない青年', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tShy);
const tNone = tag('恋人ができたことがない', { size: 52, w: 720, bg: '#e24050', sx: 1.75 }); qs.add(tNone);

// ---------- 3段目. 海辺の家（x=100）。崖の上の大きな家、芝生でお茶をする家族、遠くの海 ----------
const BX = 100;
{ const gr = box(30, 0.04, 20, mat('#6a9a5a')); gr.position.set(BX, 0.03, -8); qs.add(gr);
  const sea = box(80, 0.02, 40, mat('#4a8ab8')); sea.position.set(BX, -0.6, -40); qs.add(sea);
  const cliff = box(30, 0.7, 1, mat('#a89a7a')); cliff.position.set(BX, -0.3, -18.4); qs.add(cliff);
  const hs = box(7, 4, 4, mat('#e8e0d0')); hs.position.set(BX - 5, 2, -12); qs.add(hs); const rf = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), mat('#5a5a6a')); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.6); rf.position.set(BX - 5, 5.1, -12); qs.add(rf);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const w = box(0.8, 0.9, 0.05, gl('#ffe8b0')); w.position.set(BX - 7.4 + c * 1.6, 1.2 + r * 1.6, -9.97); qs.add(w); }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff0c0', fog: false })); sun.position.set(BX + 18, 9, -70); qs.add(sun); }
const TBL3 = box(1.6, 0.06, 1.0, mat('#f4f0e8')); TBL3.position.set(BX, 0.72, -6); qs.add(TBL3);
{ const lg = box(1.5, 0.7, 0.9, mat('#e8e0d0')); lg.position.set(BX, 0.35, -6); qs.add(lg); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 10), mat('#ffffff')); c.position.set(BX - 0.5 + i * 0.33, 0.8, -6 + (i % 2 ? 0.2 : -0.2)); qs.add(c); } }
const FAM3 = [person(DAD, BX - 1.1, -6, Math.PI / 2), person(MOM, BX + 1.1, -6, -Math.PI / 2), person(SIS, BX, -6.9, 0), person(HERO, BX, -5.1, Math.PI)];
FAM3.forEach(p => sit(p, -0.28));
const KITE3 = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.9, 4), mat('#e84a4a')); KITE3.position.set(BX + 3, 5, -10); qs.add(KITE3);
const tSea = tag('海辺の町の、ちょっと変わった家族', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tSea);
const tCalm = tag('毎日は、のんびりおだやか', { size: 50, w: 780, bg: '#e24050', sx: 1.8 }); qs.add(tCalm);

// ---------- 4段目. 夜の小さなカフェ（x=150）。向かい合うふたり → 相手が消えて、空っぽのいす ----------
const CX = 150;
{ const fl = box(10, 0.04, 8, mat('#5a4030')); fl.position.set(CX, 0.03, -4); qs.add(fl); const wl = box(10, 4, 0.3, mat('#3a2a2a')); wl.position.set(CX, 2, -7.6); qs.add(wl);
  for (let i = 0; i < 3; i++) { const lp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), gl('#ffd080')); lp.position.set(CX - 2 + i * 2, 2.6, -4.6); qs.add(lp); const cd = box(0.02, 1.3, 0.02, mat('#2a2a2a')); cd.position.set(CX - 2 + i * 2, 3.3, -4.6); qs.add(cd); }
  const L = new THREE.PointLight('#ffc070', 2.4, 10); L.position.set(CX, 2.6, -4); qs.add(L); }
const TBL4 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 20), mat('#e8dcc8')); TBL4.position.set(CX, 0.74, -4.6); qs.add(TBL4);
{ const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 8), mat('#2a2a2a')); lg.position.set(CX, 0.36, -4.6); qs.add(lg); const cdl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 8), mat('#f4f0e0')); cdl.position.set(CX, 0.83, -4.6); qs.add(cdl); }
const CHAIRS4 = [-1, 1].map(s => { const g = new THREE.Group(); const st = box(0.42, 0.05, 0.42, mat('#6a3a2a')); st.position.y = 0.46; g.add(st); const bk = box(0.42, 0.5, 0.05, mat('#6a3a2a')); bk.position.set(0, 0.72, -0.2); g.add(bk);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.04, 0.46, 0.04, mat('#3a2a1a')); l.position.set(a * 0.18, 0.23, b * 0.18); g.add(l); } g.position.set(CX + s * 0.85, 0, -4.6); g.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; qs.add(g); return g; });
const HERO4 = person(HERO, CX - 0.8, -4.6, Math.PI / 2); sit(HERO4, -0.38);
const HER4 = person(HER, CX + 0.8, -4.6, -Math.PI / 2); sit(HER4, -0.38);
const HEART4 = tag('♥', { size: 80, w: 130, h: 130, bg: '#e24050', sx: 0.3 }); qs.add(HEART4);
const tMeet = tag('やっと、好きな人に出会えた', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tMeet);
const tGone = tag('なのに、その出会いが「なかったこと」に', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tGone);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、宙に浮かぶカチンコと「2013」の札 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#3a4a6a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#c88a6a' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#ffb08a', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const CLAP5 = new THREE.Group(); { const b = box(0.9, 0.6, 0.04, mat('#1a1a1a')); CLAP5.add(b); const tp = new THREE.Group(); tp.position.set(-0.45, 0.32, 0); const st = box(0.9, 0.12, 0.04, mat('#f0f0f0')); st.position.x = 0.45; tp.add(st);
  for (let i = 0; i < 4; i++) { const k = box(0.1, 0.12, 0.045, mat('#1a1a1a')); k.position.set(0.1 + i * 0.22, 0, 0); k.rotation.z = 0.5; tp.add(k); } CLAP5.add(tp); CLAP5.userData.top = tp;
  for (let i = 0; i < 3; i++) { const ln = box(0.7, 0.02, 0.05, mat('#e8e8e8')); ln.position.set(0, 0.12 - i * 0.16, 0.01); CLAP5.add(ln); } }
CLAP5.position.set(DX + 0.9, 2.25, -3.4); qs.add(CLAP5);
const N2013 = tag('2013', { size: 90, w: 260, h: 150, bg: '#e6b450', color: '#14161c', sx: 0.62 }); qs.add(N2013);
const t2013 = tag('2013年の、イギリス映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2013);
const tDir = tag('監督は、ラブ・アクチュアリーと同じ人', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tDir);

// ---------- 6段目. 夕暮れの廊下（x=250）。逆回りする大きな時計の針、宙を舞うカレンダーの紙、立ちつくす主人公 ----------
const EX = 250;
{ const fl = box(8, 0.04, 8, mat('#6a5040')); fl.position.set(EX, 0.03, -4); qs.add(fl); const wl = box(8, 4, 0.3, mat('#3a3040')); wl.position.set(EX, 2, -7.6); qs.add(wl);
  const L = new THREE.PointLight('#ffb070', 2.4, 12); L.position.set(EX + 1, 3, -2); qs.add(L); }
const CLOCK6 = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), mat('#f4ece0')); CLOCK6.add(f); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.08, 8, 40), mat('#8a6a3a')); CLOCK6.add(rim);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const m = box(0.06, 0.18, 0.02, mat('#2a2a2a')); m.position.set(Math.sin(a) * 1.1, Math.cos(a) * 1.1, 0.02); m.rotation.z = -a; CLOCK6.add(m); }
  const hh = new THREE.Group(); const h1 = box(0.08, 0.6, 0.03, mat('#1a1a1a')); h1.position.y = 0.3; hh.add(h1); hh.position.z = 0.04; CLOCK6.add(hh);
  const mh = new THREE.Group(); const m1 = box(0.05, 0.95, 0.03, mat('#1a1a1a')); m1.position.y = 0.47; mh.add(m1); mh.position.z = 0.06; CLOCK6.add(mh); CLOCK6.userData = { hh, mh }; }
CLOCK6.position.set(EX, 2.4, -7.4); qs.add(CLOCK6);
const PAGES6 = []; for (let i = 0; i < 10; i++) { const g = new THREE.Group(); const p = box(0.36, 0.42, 0.01, mat('#f4f4f0')); g.add(p); const tp = box(0.36, 0.1, 0.012, mat('#e24050')); tp.position.y = 0.16; g.add(tp); qs.add(g); PAGES6.push(g); }
const HERO6 = person(HERO, EX - 0.4, -4.4, 0.3);
const tBack = tag('主人公の家の男は、過去に戻れる', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tBack);
const tRedo = tag('何度もやり直して、恋をかなえようとする', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tRedo);

// ---------- shots ----------
const ALL = [tCall, tSecret, tShy, tNone, tSea, tCalm, tMeet, tGone, t2013, tDir, tBack, tRedo, Q1, N21, N2013, HEART4];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotStudy(t, quiz = 0) { // 1段目 0〜9：21歳の誕生日、父に「話がある」と呼ばれた。うちの家の男には、ひみつがある（0秒目がサムネ）
  base(); S.aim(0, -4); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
  const k = quiz ? 1 : ease(clamp(t / 4.2)); HERO1.position.set(2.2 - k * 1.2, 0, -2.0 - k * 1.6); HERO1.rotation.y = lerp(-2.2, -2.6, k);
  if (!quiz && t < 4.2) poseWalk(HERO1, t * 5, 0.5); else { HERO1.userData.legs.forEach(l => l.rotation.x = 0); HERO1.userData.arms.forEach(a => a.rotation.x = 0); HERO1.position.y = 0; }
  const sp = !quiz && t > 4.6; DAD1.userData.arms[1].rotation.x = sp ? -1.0 - Math.sin(t * 4) * 0.15 : 0; DAD1.userData.head.rotation.y = sp ? 0.4 : 0;
  N21.position.set(0.4, 1.35, -4.2); N21.visible = !sp || quiz; N21.userData.pop(1); if (sp) N21.visible = false;
  Q1.position.set(-0.35, 1.95, -4.7); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  if (quiz || t < 4.6) look(lerp(1.6, 1.3, u), lerp(1.9, 1.8, u), lerp(1.0, 0.4, u), -0.3, 1.0, -4.4, 60);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(lerp(0.9, 0.7, v), lerp(1.6, 1.6, v), lerp(-1.6, -2.0, v), -1.2, 1.1, -4.9, 54); }
  pin(tCall, 1.05); pin(tSecret, 1.05);
  if (!quiz) { tCall.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tCall.visible = false; tSecret.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotParty(t) { // 2段目 9〜17：主人公は、自分に自信のない青年。恋人ができたことがない
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.5, '#08060a');
  DANCE2.forEach((p, i) => { p.rotation.y = Math.sin(t * 2 + i) * 0.6; p.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.12; p.userData.arms[0].rotation.x = -1.5 + Math.sin(t * 5 + i) * 0.6; p.userData.arms[1].rotation.x = -1.2 - Math.sin(t * 5 + i) * 0.6; });
  HERO2.userData.arms[0].rotation.x = -0.9; HERO2.updateMatrixWorld(); HERO2.userData.arms[0].localToWorld(GLASS2.position.set(0, -0.66, 0.05));
  const lone = t > 4.3; HERO2.userData.head.rotation.x = lone ? 0.35 : 0;
  const u = ease(t / 8);
  if (!lone) look(AX + lerp(4.8, 4.6, u), lerp(1.7, 1.7, u), lerp(-0.6, -1.0, u), AX + 0.4, 1.2, -4.6, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(0.4, 0.7, v), lerp(1.7, 1.7, v), lerp(-1.2, -1.5, v), AX + 3.0, 1.2, -3.2, 60); }
  pin(tShy, 1.05); pin(tNone, 1.05);
  tShy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tShy.visible = false; tNone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSea(t) { // 3段目 17〜25：海辺の町の、ちょっと変わった家族。毎日は、のんびりおだやか
  base(); S.aim(BX, -8); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
  qs.background.set('#9ac8e8'); qs.fog.color.set('#9ac8e8');
  KITE3.position.set(BX + 3 + Math.sin(t) * 0.5, 5 + Math.sin(t * 1.7) * 0.3, -10); KITE3.rotation.z = Math.sin(t * 2) * 0.3;
  FAM3.forEach((p, i) => { p.userData.arms[1].rotation.x = -0.6 - Math.max(0, Math.sin(t * 2 + i * 1.3)) * 0.6; p.userData.head.rotation.y = Math.sin(t * 0.8 + i) * 0.3; });
  const u = ease(t / 8);
  if (t < 4.3) look(BX + lerp(5, 4, u), lerp(2.4, 2.2, u), lerp(1.2, 0.4, u), BX - 1, 1.6, -8, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.6, 1.3, v), lerp(1.7, 1.6, v), lerp(-2.6, -3.0, v), BX, 0.9, -6, 56); }
  pin(tSea, 1.05); pin(tCalm, 1.05);
  tSea.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSea.visible = false; tCalm.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCafe(t) { // 4段目 25〜33：やっと、好きな人に出会えた。なのに、その出会いが「なかったこと」に
  base(); S.aim(CX, -4); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.5, '#080406');
  const gone = t > 4.3; HER4.visible = !gone;
  HERO4.userData.head.rotation.y = 0; HERO4.userData.arms[0].rotation.x = gone ? -0.2 : -0.9 - Math.sin(t * 3) * 0.1;
  if (!gone) { HER4.userData.arms[1].rotation.x = -0.9 - Math.sin(t * 3 + 1) * 0.15; HER4.userData.head.rotation.z = Math.sin(t * 2) * 0.08; }
  HEART4.position.set(CX, 1.5, -4.6); HEART4.userData.pop((t - 1.2) / 0.3); if (gone) HEART4.visible = false;
  const u = ease(t / 8);
  if (!gone) look(CX + lerp(0.2, 0.0, u), lerp(1.6, 1.6, u), lerp(-1.6, -2.0, u), CX, 1.1, -4.6, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.1, 0.0, v), lerp(1.7, 1.7, v), lerp(-1.6, -1.9, v), CX, 0.85, -4.6, 60); }
  pin(tMeet, 1.05); pin(tGone, 1.05);
  tMeet.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMeet.visible = false; tGone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2013年の、イギリス映画。監督は、ラブ・アクチュアリーと同じ人
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.06, 0.4, 0.5 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  CLAP5.visible = t <= 4.3; CLAP5.rotation.y = -0.3 + Math.sin(t) * 0.2; CLAP5.userData.top.rotation.z = Math.max(0, Math.sin(t * 3)) * 0.4;
  N2013.position.set(DX + 0.9, 2.2, -3.4); N2013.userData.pop((t - 4.5) / 0.3);
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t2013, 1.05); pin(tDir, 1.05);
  t2013.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2013.visible = false; tDir.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotClock(t) { // 6段目 42〜49（決め手）：主人公の家の男は、過去に戻れる。何度もやり直して、恋をかなえようとする
  base(); S.aim(EX, -4); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.35, '#2a1408');
  const sp = 1 + ease(clamp(t / 4)) * 6; CLOCK6.userData.mh.rotation.z = t * sp * 1.2; CLOCK6.userData.hh.rotation.z = t * sp * 0.1;
  PAGES6.forEach((g, i) => { const ph = (t * 0.5 + i / PAGES6.length) % 1; g.visible = t > 0.6; g.position.set(EX - 1.6 + (i % 5) * 0.8 + Math.sin(t + i) * 0.2, 0.4 + ph * 3.2, -5.6 + (i % 3) * 0.4); g.rotation.set(Math.sin(t * 2 + i) * 0.6, t * 1.5 + i, Math.sin(t + i) * 0.4); });
  HERO6.userData.head.rotation.x = -0.3; HERO6.rotation.y = 0.3 + Math.sin(t * 0.7) * 0.1;
  const u = ease(t / 7);
  look(EX + lerp(1.8, 1.4, u), lerp(1.4, 1.5, u), lerp(-0.4, -1.0, u), EX - 0.2, 2.0, -6.4, 62);
  pin(tBack, 1.05); pin(tRedo, 1.05);
  if (t < 3.6) tBack.userData.pop((t - 0.3) / 0.35); else tRedo.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（書斎に戻る）
  shotStudy(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotStudy(t, 0) },
  { a: 9, b: 17, f: shotParty },
  { a: 17, b: 25, f: shotSea },
  { a: 25, b: 33, f: shotCafe },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotClock },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '21歳の誕生日、<br>父に「話がある」と呼ばれた。'],
  [5.6, 9.0, 'うちの家の男には、<br>ひみつがある。'],
  [9.2, 13.2, '主人公は、<br>自分に自信のない青年。'],
  [13.2, 17.0, '恋人が、<br>できたことがない。'],
  [17.2, 21.0, '海辺の町の、<br>ちょっと変わった家族。'],
  [21.0, 25.0, '毎日は、<br>のんびりおだやか。'],
  [25.2, 29.0, 'やっと、<br>好きな人に出会えた。'],
  [29.0, 33.0, 'なのに、その出会いが<br>「なかったこと」に。'],
  [33.2, 37.4, '2013年の、<br>イギリス映画。'],
  [37.4, 41.8, '監督は、<br>ラブ・アクチュアリーと同じ人。'],
  [42.2, 45.4, '主人公の家の男は、<br>過去に戻れる。'],
  [45.4, 49.0, '何度もやり直して、<br>恋をかなえようとする。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>アバウト・タイム。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q163', v2: true, answer: 'アバウト・タイム～愛おしい時間について～',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 16310,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.0, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'アバウト・タイム': 'アバウトタイム', '21歳': 'にじゅういっさい', '誕生日': 'たんじょうび', '父': 'ちち', '話がある': 'はなしがある', '呼ばれた': 'よばれた', '家の男': 'いえのおとこ', '主人公': 'しゅじんこう', '自分': 'じぶん', '自信': 'じしん', '青年': 'せいねん', '恋人': 'こいびと', '海辺の町': 'うみべのまち', '変わった': 'かわった', '家族': 'かぞく', '毎日': 'まいにち', '好きな人': 'すきなひと', '出会えた': 'であえた', '出会い': 'であい', '2013年': 'にせんじゅうさんねん', 'イギリス映画': 'イギリスえいが', '監督': 'かんとく', 'ラブ・アクチュアリー': 'ラブアクチュアリー', '同じ人': 'おなじひと', '過去': 'かこ', '戻れる': 'もどれる', '何度も': 'なんども', '恋': 'こい', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n21歳の誕生日、父に「話がある」と呼ばれた。うちの家の男には、ひみつがある。主人公は、自分に自信のない青年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', '映画好き', '洋画', '恋愛映画'],
  },
});
applyQuizCards({ answer: 'アバウト・タイム<span style="display:block;font-size:52px;margin-top:10px">～愛おしい時間について～</span>', info: 'U-NEXT｜イギリス映画・124分', answerSize: 100 });
