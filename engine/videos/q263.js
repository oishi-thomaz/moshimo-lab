import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #263 アントマン（映画・アメリカ・2015年／日本公開2015年9月19日・117分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/antoman（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/57007/vod（ディズニープラス 見放題）で2026/12/19確認。
//   Filmarks 3.8・レビュー160,372件 filmarks.com/movies/57007）
// 確かめた事実（2026/12/19）：
//   ・ja.wikipedia.org アントマン (映画)：2015年のアメリカのスーパーヒーロー映画。マーベル・シネマティック・ユニバースの第12作目。監督ペイトン・リード。
//     窃盗罪で服役していた主人公は出所して更生を誓うが、前科が知られるとクビになり、養育費の未払いを理由に娘と会うことも禁止される。
//     泥棒仲間と富豪の屋敷に忍び込み金庫を開けると、中は金属のヘルメットと革のスーツ。着てみると体がアリのサイズに縮小。
//     屋敷の主は天才科学者で、侵入者を待っていた。弟子だった男が縮小技術を軍事に転用して売りさばく計画。阻止するには弟子の本拠に潜入するしかない。
//     「娘に顔向けできないコソ泥として一生を過ごすよりはマシだ」と説得される。キャッチコピー「身長1.5cmになった男は、ヒーローになれるのか？」
//   ・Filmarks の作品ページのあらすじ：仕事も家庭も失った男に残された最後のチャンスは、身長わずか1.5cmになれる驚異の“スーツ”を着用し、
//     特殊能力を持つ“アントマン”となること。最愛の娘のために猛特訓を開始した彼は、本当のヒーローとなれるのか
// 構成（ヒント6段）：1 出所したばかりの男が、また金庫を開ける・中にあったのは、お金ではなく、古いスーツ → 2 主人公は、元泥棒のお父さん・仕事も続かず、娘にも会えない
//   → 3 スーツの持ち主は、年老いた天才科学者・その発明を、元弟子が兵器にしようとしている → 4 たのまれたのは、元弟子の会社にしのびこむこと・娘に胸をはれる、父親になるために
//   → 5 2015年の、アメリカ映画・マーベルのヒーロー映画 → 6 決め手：スーツを着ると、体が1.5cmに縮む・仲間は、たくさんのアリ
// 結末・敵との戦いの行方は言わない。人物の名前・会社名は字幕・札・小物に出さない（看板・画面は文字なし）。
//   俳優の顔・ポスター・ロゴ・ヒーローのマークや衣装の形・有名な場面の構図は使わない。スーツとヘルメットは無地の汎用の形、人と建物は汎用の3D
const S = quizStage({ bg: '#181c28', floor: '#2a2c34', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(26310);

const MAN = { skin: '#f0c8a8', hair: '#4a3020', shirt: '#4a5a6a', pants: '#2a2e3a' };
const KID = { skin: '#f6d6bc', hair: '#c89a50', shirt: '#f0a8c8', pants: '#5a5a8a', long: true, skirt: true, scale: 0.55 };
const OLD = { skin: '#e8c8b0', hair: '#d8d8d8', shirt: '#6a5a4a', pants: '#3a3a40' };
const BAD = { skin: '#f0d0b8', hair: '#c8c8c8', shirt: '#1a1a20', pants: '#1a1a20', tie: true, bald: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 無地のスーツとヘルメット（ヒーローの衣装の形はまねない）
function suit() { const g = new THREE.Group(); const t = box(0.5, 0.7, 0.26, mat('#5a3a3a')); t.position.y = 0.35; g.add(t); for (const s of [-1, 1]) { const a = box(0.14, 0.6, 0.16, mat('#5a3a3a')); a.position.set(s * 0.34, 0.38, 0); g.add(a); }
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), mat('#8a8a94')); h.position.y = 0.95; g.add(h); const v = box(0.3, 0.12, 0.06, gl('#ff6a5a')); v.position.set(0, 0.98, 0.2); g.add(v); qs.add(g); return g; }
function ant(s = 1) { const g = new THREE.Group(); const c = mat('#3a1a14');
  [[0, 0.5], [0.42, 0.36], [0.8, 0.44]].forEach(([x, r]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), c); b.position.set(x - 0.4, r, 0); b.scale.y = 0.8; g.add(b); });
  for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const l = box(0.05, 0.05, 0.7, c); l.position.set(-0.1 + i * 0.3, 0.25, sd * 0.4); l.rotation.x = sd * 0.5; g.add(l); }
  for (const sd of [-1, 1]) { const an = box(0.03, 0.03, 0.5, c); an.position.set(0.75, 0.75, sd * 0.15); an.rotation.set(sd * 0.4, sd * 0.6, -0.6); g.add(an); }
  g.scale.setScalar(s); qs.add(g); return g; }

// ---------- 1段目. 夜の屋敷の地下（x=20）。男が金庫のダイヤルを回す → 扉が開き、中に無地のスーツとヘルメット ----------
const AX = 20;
room(AX, 10, 8, '#3a3440', '#2a2630', -5);
const SAFE1 = new THREE.Group(); { const b = box(1.6, 1.8, 1.2, mat('#5a5e68')); b.position.y = 0.9; SAFE1.add(b); const inn = box(1.3, 1.5, 0.05, mat('#1a1a20')); inn.position.set(0, 0.95, 0.58); SAFE1.add(inn); }
SAFE1.position.set(AX, 0, -4.2); qs.add(SAFE1);
const DOOR1 = new THREE.Group(); { const d = box(1.5, 1.7, 0.12, mat('#6a6e78')); d.position.set(0.75, 0, 0); DOOR1.add(d); const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 20), mat('#c8c8d0')); dial.rotation.x = Math.PI / 2; dial.position.set(0.75, 0.1, 0.08); DOOR1.add(dial); DOOR1.userData.dial = dial; }
DOOR1.position.set(AX - 0.75, 0.95, -3.55); qs.add(DOOR1);
const SUIT1 = suit(); SUIT1.position.set(AX, 0.3, -3.45); SUIT1.scale.setScalar(0.9);
const GLOW1 = new THREE.PointLight('#ffb070', 0, 5); GLOW1.position.set(AX, 1.4, -3.4); qs.add(GLOW1);
const THIEF1 = person({ ...MAN, shirt: '#1a1a20', pants: '#1a1a20' }, AX - 1.2, -2.8, 0.7);
const TORCH1 = new THREE.SpotLight('#fff0d0', 6, 10, 0.4, 0.5); qs.add(TORCH1); qs.add(TORCH1.target);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tSafe = tag('出所したばかりの男が、また金庫を開ける', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tSafe);
const tSuit = tag('中にあったのは、お金ではなく、古いスーツ', { size: 33, w: 1040, bg: '#e24050', sx: 2.25 }); qs.add(tSuit);

// ---------- 2段目. 小さな店（x=100）、エプロン姿の男が店長に肩をたたかれ、エプロンをはずす → 家の玄関（x=130）、ドア越しに手をふる娘、間に立つ大人 ----------
const BX = 100;
room(BX, 10, 8, '#e8e0d0', '#a89878', -5);
{ const ct = box(3, 1.0, 0.8, mat('#8a5a3a')); ct.position.set(BX - 1.5, 0.5, -3.6); qs.add(ct);
  for (let i = 0; i < 6; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.22, 10), mat(['#f4f0e6', '#c8a878'][i % 2])); cup.position.set(BX - 2.6 + i * 0.4, 1.12, -3.6); qs.add(cup); }
  const menu = box(2.4, 1.0, 0.04, mat('#2a2a2a')); menu.position.set(BX - 1.5, 3.0, -4.88); qs.add(menu); }
const MAN2 = person({ ...MAN, shirt: '#e8e4dc' }, BX + 0.6, -2.8, -0.3);
const APRON2 = box(0.46, 0.7, 0.04, mat('#3a6a4a')); qs.add(APRON2);
const BOSS2 = person({ skin: '#e0b494', hair: '#2a2018', shirt: '#3a3a44', pants: '#2a2a30' }, BX + 1.6, -3.0, -1.6);
const HX = BX + 30;
{ const g = box(30, 0.04, 20, mat('#6a8a5a')); g.position.set(HX, 0.02, -6); qs.add(g); const h = box(6, 4, 4, mat('#e8dcc8')); h.position.set(HX, 2, -9); qs.add(h);
  const d = box(1.2, 2.2, 0.05, mat('#6a4a3a')); d.position.set(HX, 1.1, -6.97); qs.add(d); const pth = box(1.4, 0.05, 3, mat('#c8c0b0')); pth.position.set(HX, 0.04, -5.4); qs.add(pth); }
const KID2 = person(KID, HX + 0.1, -6.6, 0);
const MOM2 = person({ skin: '#f0d0b8', hair: '#5a3a24', shirt: '#6a7aa8', pants: '#3a3a44', long: true }, HX - 0.6, -6.2, 0.3);
const MAN2B = person(MAN, HX + 0.4, -3.2, Math.PI);
const STOP2 = tag('✕', { size: 80, w: 130, h: 130, bg: '#e24050', sx: 0.4 }); qs.add(STOP2);
const tWho = tag('主人公は、元泥棒のお父さん', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tWho);
const tLost = tag('仕事も続かず、娘にも会えない', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tLost);

// ---------- 3段目. 古い研究室（x=180）、白髪の科学者とガラスケースのスーツ → ガラス張りの会社（x=210）、黒い服の男が光る模型を見つめる ----------
const CX = 180;
room(CX, 10, 8, '#6a5a48', '#4a3a2a', -5);
{ for (let i = 0; i < 3; i++) { const sh = box(2.6, 0.06, 0.5, mat('#8a6a4a')); sh.position.set(CX - 3, 1.2 + i * 0.8, -4.6); qs.add(sh);
    for (let k = 0; k < 5; k++) { const bk = box(0.16, 0.5, 0.36, mat(['#8a3a3a', '#3a5a8a', '#5a8a3a', '#c8a050'][k % 4])); bk.position.set(CX - 4 + k * 0.4, 1.48 + i * 0.8, -4.6); qs.add(bk); } }
  const desk = box(2.2, 0.08, 1.0, mat('#7a5a3a')); desk.position.set(CX + 0.4, 0.82, -3.0); qs.add(desk);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.24, 10), gl(['#6ae0a0', '#e0a06a', '#a06ae0', '#6ac8e0'][i], 0.8)); f.position.set(CX - 0.2 + i * 0.3, 0.98, -3.0); qs.add(f); } }
const CASE3 = box(1.1, 1.8, 0.8, gl('#c8e8ff', 0.25)); CASE3.position.set(CX + 2.6, 0.9, -3.8); qs.add(CASE3);
const SUIT3 = suit(); SUIT3.position.set(CX + 2.6, 0.4, -3.8);
const OLD3 = person(OLD, CX + 1.4, -2.4, -0.4);
const LAB3 = new THREE.PointLight('#ffd8a0', 2.4, 8); LAB3.position.set(CX, 3, -2); qs.add(LAB3);
const OX = CX + 30;
room(OX, 12, 9, '#d8e0e8', '#9aa4b0', -6);
{ for (let i = 0; i < 4; i++) { const w = box(2.4, 3.6, 0.04, gl('#3a5a8a', 0.8)); w.position.set(OX - 4.2 + i * 2.8, 2.6, -5.88); qs.add(w); }
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.9, 20), mat('#e8ecf0')); ped.position.set(OX, 0.45, -3.4); qs.add(ped); }
const MODEL3 = suit(); MODEL3.position.set(OX, 0.9, -3.4); MODEL3.scale.setScalar(0.5); MODEL3.children.forEach(c => { if (c.material && c.material.color) c.material = gl('#f2d040', 0.9); });
const HOLO3 = new THREE.PointLight('#f2d040', 3, 6); HOLO3.position.set(OX, 2, -3); qs.add(HOLO3);
const BAD3 = person(BAD, OX + 1.2, -2.4, -0.8);
const tOld = tag('スーツの持ち主は、年老いた天才科学者', { size: 35, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tOld);
const tBad = tag('その発明を、元弟子が兵器にしようとしている', { size: 32, w: 1060, bg: '#e24050', sx: 2.3 }); qs.add(tBad);

// ---------- 4段目. 夜のガラスのビル（x=260）、屋根の上の男と老科学者が見下ろす → 公園（x=290）、娘を抱きあげる父 ----------
const DX = 260;
{ const g = box(40, 0.04, 30, mat('#2a2a34')); g.position.set(DX, 0.02, -10); qs.add(g); const tw = box(8, 14, 8, gl('#3a5a8a', 0.9)); tw.position.set(DX, 7, -16); qs.add(tw);
  for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) { const w = box(0.8, 0.5, 0.05, gl(R() > 0.5 ? '#a8d0ff' : '#1a2a44')); w.position.set(DX - 3 + c * 1.2, 1.2 + r * 1.3, -11.96); qs.add(w); }
  const roof = box(6, 0.3, 4, mat('#4a4a52')); roof.position.set(DX + 4, 5, -4); qs.add(roof); }
const ROOF4 = [person(MAN, DX + 3.6, -3.6, Math.PI * 0.9, 5.15), person(OLD, DX + 4.6, -3.8, Math.PI * 1.05, 5.15)];
const TGT4 = tag('◎', { size: 90, w: 140, h: 140, bg: '#e24050', sx: 0.42 }); qs.add(TGT4);
const PKX = DX + 30;
{ const g = box(30, 0.04, 20, mat('#7aa85a')); g.position.set(PKX, 0.02, -6); qs.add(g);
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), mat('#4a8a4a')); t.position.set(PKX - 8 + i * 3.2, 2.6, -11); qs.add(t); const tr = box(0.3, 2, 0.3, mat('#6a4a2a')); tr.position.set(PKX - 8 + i * 3.2, 1, -11); qs.add(tr); } }
const DAD4 = person(MAN, PKX, -4, 0);
const KID4 = person(KID, PKX, -3.6, Math.PI);
const HRT4 = tag('♥', { size: 90, w: 160, h: 160, bg: 'rgba(0,0,0,0)', color: '#ff5a8a', sx: 0.42 }); qs.add(HRT4);
const tSneak = tag('たのまれたのは、元弟子の会社にしのびこむこと', { size: 31, w: 1060, bg: '#14161c', sx: 2.3 }); qs.add(tSneak);
const tProud = tag('娘に胸をはれる、父親になるために', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tProud);

// ---------- 5段目. 夜の部屋（x=340）テレビ 2015 → 映画館（x=370）、歓声をあげる客席 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N15 = tag('2015', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N15);
const CIX = EX + 30;
room(CIX, 14, 12, '#1a1a2a', '#141420', -8);
const SCR5 = box(9, 4, 0.1, gl('#ff7a4a')); SCR5.position.set(CIX, 3, -7.8); qs.add(SCR5);
const AUD5 = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const p = person({ skin: ['#e8c0a0', '#f0c8a8', '#c89878'][(r + c) % 3], hair: '#2a2018', shirt: ['#3a4a6a', '#6a3a3a', '#3a6a4a', '#e8c060'][(r * 6 + c) % 4], pants: '#2a2a34' }, CIX - 3.75 + c * 1.5, 0.4 + r * 1.6, Math.PI); sit(p, -0.3 + r * 0.35); p.userData.base = -0.3 + r * 0.35; AUD5.push(p); }
const L5B = new THREE.PointLight('#ffb080', 2.4, 14); L5B.position.set(CIX, 3, -5); qs.add(L5B);
const tYear = tag('2015年の、アメリカ映画', { size: 46, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tYear);
const tHero = tag('マーベルのヒーロー映画', { size: 46, w: 900, bg: '#e24050', sx: 1.9 }); qs.add(tHero);

// ---------- 6段目. 決め手（x=420）。ヘルメットの男がみるみる小さくなる → 床の上（x=450）、小さな男と、大きなアリの群れ ----------
const FX = 420;
room(FX, 10, 8, '#c8c0b0', '#a08a6a', -5);
const HERO6 = person({ ...MAN, shirt: '#5a3a3a', pants: '#5a3a3a' }, FX, -2.6, 0);
const HELM6 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), mat('#8a8a94')); qs.add(HELM6);
const VIS6 = box(0.3, 0.12, 0.06, gl('#ff6a5a')); qs.add(VIS6);
const RING6 = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.02, 6, 30), gl('#ff8a6a', 0.7)); r.rotation.x = Math.PI / 2; qs.add(r); RING6.push(r); }
const AX6 = FX + 30;
{ const fl = box(20, 0.04, 20, mat('#c8a878')); fl.position.set(AX6, 0.02, -6); qs.add(fl);
  for (let i = 0; i < 12; i++) { const g = box(19, 0.01, 0.03, mat('#a8885a')); g.position.set(AX6, 0.05, -1 - i * 0.8); qs.add(g); }
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, 2.6, 20), mat('#f4f0e6')); cup.position.set(AX6 + 3, 1.3, -8); qs.add(cup); }
const TINY6 = person({ ...MAN, shirt: '#5a3a3a', pants: '#5a3a3a', scale: 0.45 }, AX6, -3.2, 0.3);
const TH6 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), mat('#8a8a94')); qs.add(TH6);
const ANTS6 = []; for (let i = 0; i < 6; i++) { const a = ant(2.0 + (i % 2) * 0.4); a.userData.p = i; ANTS6.push(a); }
const tSmall = tag('スーツを着ると、体が1.5cmに縮む', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSmall);
const tAnts = tag('仲間は、たくさんのアリ', { size: 46, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tAnts);

// ---------- shots ----------
const ALL = [tSafe, tSuit, tWho, tLost, tOld, tBad, tSneak, tProud, tYear, tHero, tSmall, tAnts, Q1, STOP2, TGT4, HRT4, N15];
function base() { S.reset(); ALL.forEach(x => x.visible = false); GLOW1.intensity = 0; }

function shotSafe(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.25; S.darken(0.8, '#04040a');
  const k = quiz ? 3.0 : t;
  THIEF1.userData.arms[0].rotation.x = -1.4; THIEF1.userData.arms[1].rotation.x = -1.2;
  TORCH1.position.set(AX - 1.0, 1.7, -2.6); TORCH1.target.position.set(AX, 1.0, -4.0);
  const open = ease(clamp((k - 4.6) / 1.2)); DOOR1.rotation.y = -open * 1.6; DOOR1.userData.dial.rotation.y = k * 3;
  GLOW1.intensity = open * 3; SUIT1.visible = open > 0.05;
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(1.6, 1.3, u), lerp(1.7, 1.6, u), lerp(0.6, 0.0, u), AX - 0.5, 1.0, -3.8, 60);
    pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(0.9, 0.6, v), lerp(1.4, 1.35, v), lerp(-0.4, -1.0, v), AX - 0.1, 0.8, -4.0, 58);
    if (quiz) { pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(1); } }
  pin(tSafe, 1.05); pin(tSuit, 1.05);
  if (!quiz) { tSafe.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tSafe.visible = false; tSuit.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotFather(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    BOSS2.userData.arms[1].rotation.x = -1.6; BOSS2.userData.arms[1].rotation.z = -0.3; MAN2.userData.head.rotation.x = 0.35;
    const off = ease(clamp((t - 1.8) / 1.2)); APRON2.position.set(BX + 0.6 + off * 0.7, 1.15 - off * 0.3, -2.62 + off * 0.2); APRON2.rotation.z = off * 0.6; MAN2.userData.arms[0].rotation.x = -off * 0.9;
    const u = ease(t / 4.3); look(BX + lerp(-0.6, -0.4, u), lerp(1.8, 1.75, u), lerp(1.2, 0.6, u), BX + 0.9, 1.2, -2.9, 58); }
  else { const c = t - 4.3; S.aim(HX, -6); S.hemi.intensity = 1.2; S.key.intensity = 1.1; qs.background.set('#a8c8e8'); qs.fog.color.set('#a8c8e8');
    KID2.userData.arms[1].rotation.x = -2.6 + Math.sin(c * 6) * 0.3; MOM2.userData.arms[0].rotation.x = -1.4; MOM2.userData.arms[0].rotation.z = -0.4;
    MAN2B.userData.arms[0].rotation.x = -1.2 * clamp(c / 1.0); STOP2.position.set(HX - 0.3, 2.3, -6.0); STOP2.userData.pop((c - 1.2) / 0.3);
    const v = ease(clamp(c / 3.7)); look(HX + lerp(2.6, 2.4, v), lerp(1.9, 1.8, v), lerp(-1.6, -2.0, v), HX - 0.2, 0.9, -5.6, 56); }
  pin(tWho, 1.05); pin(tLost, 1.05);
  tWho.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWho.visible = false; tLost.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLab(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.3, '#100c08');
    OLD3.userData.arms[0].rotation.x = -1.3; OLD3.userData.head.rotation.y = -0.4; SUIT3.rotation.y = Math.sin(t) * 0.2;
    const u = ease(t / 4.3); look(CX + lerp(0.4, 0.6, u), lerp(1.8, 1.7, u), lerp(1.0, 0.4, u), CX + 1.9, 1.2, -3.4, 58); }
  else { const c = t - 4.3; S.aim(OX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    MODEL3.rotation.y = c * 1.2; MODEL3.position.y = 0.9 + Math.sin(c * 2) * 0.05; BAD3.userData.arms.forEach(a => a.rotation.x = -0.5); BAD3.userData.head.rotation.y = -0.2;
    const v = ease(clamp(c / 3.7)); look(OX + lerp(-1.4, -1.2, v), lerp(1.7, 1.65, v), lerp(0.6, 0.0, v), OX + 0.4, 1.1, -3.0, 56); }
  pin(tOld, 1.05); pin(tBad, 1.05);
  tOld.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tOld.visible = false; tBad.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMission(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -8); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.8, '#04060e');
    ROOF4[1].userData.arms[0].rotation.x = -1.6; ROOF4[0].userData.head.rotation.x = 0.1;
    TGT4.position.set(DX, 6.8, -11.6); TGT4.scale.multiplyScalar(1); TGT4.userData.pop((t - 1.4) / 0.3); if (t > 1.7) TGT4.scale.multiplyScalar(2.2);
    const u = ease(t / 4.3); look(DX + lerp(6.0, 5.6, u), lerp(7.2, 7.0, u), lerp(-0.4, -0.8, u), DX + 0.8, 6.0, -12, 58); }
  else { const c = t - 4.3; S.aim(PKX, -5); S.hemi.intensity = 1.3; S.key.intensity = 1.2; qs.background.set('#a8d8f8'); qs.fog.color.set('#a8d8f8');
    const lift2 = ease(clamp(c / 1.0)); KID4.position.y = lift2 * 0.9; KID4.position.z = -3.6 - lift2 * 0.2; DAD4.userData.arms.forEach(a => a.rotation.x = -1.4);
    KID4.userData.arms.forEach(a => { a.rotation.x = -2.6; }); HRT4.position.set(PKX + 0.6, 2.1, -3.6); HRT4.userData.pop((c - 1.2) / 0.3);
    const v = ease(clamp(c / 3.7)); look(PKX + lerp(1.8, 1.6, v), lerp(1.8, 1.75, v), lerp(-0.6, -1.2, v), PKX, 1.5, -3.9, 56); }
  pin(tSneak, 1.05); pin(tProud, 1.05);
  tSneak.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSneak.visible = false; tProud.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N15.position.set(EX, 1.3, -4.6); N15.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(CIX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.25; S.darken(0.8, '#05040a');
    SCR5.material.color.setHSL(0.05 + Math.sin(c * 2) * 0.05, 0.8, 0.6 + Math.sin(c * 7) * 0.1);
    AUD5.forEach((p, i) => { const h = Math.max(0, Math.sin(c * 7 + i)) * 0.05; p.position.y = p.userData.base + h; p.userData.arms.forEach(a => a.rotation.x = -2.6 - h * 4); });
    const v = ease(clamp(c / 4.7)); look(CIX + lerp(0.4, 0.2, v), lerp(3.0, 2.8, v), lerp(-6.4, -6.9, v), CIX, 1.2, 2, 62); }
  pin(tYear, 1.05); pin(tHero, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tHero.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTiny(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
    const sh = ease(clamp((t - 0.8) / 2.0)); const sc = lerp(1, 0.08, sh); HERO6.scale.setScalar(sc);
    HELM6.position.set(FX, 1.74 * sc, -2.6); HELM6.scale.setScalar(sc); VIS6.position.set(FX, 1.76 * sc, -2.6 + 0.22 * sc); VIS6.scale.setScalar(sc);
    RING6.forEach((r, i) => { const k = (t * 1.2 + i / 3) % 1; r.position.set(FX, 0.1 + k * 1.8 * (1 - sh * 0.8), -2.6); r.scale.setScalar(lerp(1.2, 0.2, sh)); r.visible = t > 0.6 && t < 3.0; });
    const u = ease(t / 3.4); look(FX + 0.3, lerp(1.6, 0.9, u), lerp(1.2, 0.2, u), FX, lerp(1.1, 0.2, u), -2.6, 58); }
  else { const c = t - 3.4; S.aim(AX6, -5); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
    TINY6.userData.arms[1].rotation.x = -2.6; TH6.position.set(AX6, 0.79, -3.2); TH6.scale.setScalar(0.45);
    ANTS6.forEach((a, i) => { const x = -3.4 + i * 1.36; a.position.set(AX6 + x + Math.sin(c * 2 + i) * 0.15, 0, -6.4 - (i % 2) * 1.4 + Math.abs(x) * 0.4); a.rotation.y = Math.PI / 2 + x * 0.15; });
    const v = ease(clamp(c / 3.6)); look(AX6 + lerp(0.4, 0.2, v), lerp(1.9, 2.0, v), lerp(1.4, 0.8, v), AX6, 0.2, -5.2, 60); }
  pin(tSmall, 1.05); pin(tAnts, 1.05);
  if (!late) tSmall.userData.pop((t - 0.3) / 0.35); else tAnts.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（金庫に戻る）
  shotSafe(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotSafe(t, 0) },
  { a: 9, b: 17, f: shotFather },
  { a: 17, b: 25, f: shotLab },
  { a: 25, b: 33, f: shotMission },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTiny },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '出所したばかりの男が、<br>また金庫を開ける。'],
  [4.6, 9.0, '中にあったのは、お金ではなく、<br>古いスーツ。'],
  [9.2, 13.2, '主人公は、<br>元泥棒のお父さん。'],
  [13.2, 17.0, '仕事も続かず、<br>娘にも会えない。'],
  [17.2, 21.0, 'スーツの持ち主は、<br>年老いた天才科学者。'],
  [21.0, 25.0, 'その発明を、元弟子が<br>兵器にしようとしている。'],
  [25.2, 29.0, 'たのまれたのは、<br>元弟子の会社にしのびこむこと。'],
  [29.0, 33.0, '娘に胸をはれる、<br>父親になるために。'],
  [33.2, 37.4, '2015年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'マーベルの、<br>ヒーロー映画。'],
  [42.2, 45.6, 'スーツを着ると、<br>体が1.5cmに縮む。'],
  [45.6, 49.0, '仲間は、<br>たくさんのアリ。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>アントマン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q263', v2: true, answer: 'アントマン',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 26310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.6, 'bubble'], [5.0, 'poof', 0.5], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.6, 'buzz', 0.35], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.6, 'bubble'], [29.4, 'whoosh'], [30.6, 'bubble'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [43.0, 'poof', 0.6], [45.6, 'whoosh'], [46.0, 'skitter', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'アントマン': 'アントマン', '出所したばかりの男': 'しゅっしょしたばかりのおとこ', '金庫を開ける': 'きんこをあける', '中にあった': 'なかにあった', 'お金': 'おかね', '古いスーツ': 'ふるいスーツ', '主人公': 'しゅじんこう', '元泥棒': 'もとどろぼう', 'お父さん': 'おとうさん', '仕事も続かず': 'しごともつづかず', '娘にも会えない': 'むすめにもあえない', '持ち主': 'もちぬし', '年老いた天才科学者': 'としおいたてんさいかがくしゃ', '発明': 'はつめい', '元弟子': 'もとでし', '兵器': 'へいき', '会社': 'かいしゃ', '娘に胸をはれる': 'むすめにむねをはれる', '父親': 'ちちおや', '2015年': 'にせんじゅうごねん', 'アメリカ映画': 'アメリカえいが', 'ヒーロー映画': 'ヒーローえいが', '着ると': 'きると', '体が1.5cmに縮む': 'からだがいってんごセンチにちぢむ', '仲間': 'なかま', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n出所したばかりの男が、また金庫を開ける。中にあったのは、お金ではなく、古いスーツ。主人公は、元泥棒のお父さん。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '映画好き', '洋画', 'マーベル'],
  },
});
applyQuizCards({ answer: 'アントマン', info: 'Disney+｜映画・117分', answerSize: 140 });
