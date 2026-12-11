import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #219 ジュラシック・ワールド（映画・アメリカ・2015年・125分。U-NEXT・Prime Video・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/jurassic-world（定額：Amazon Prime Video・Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄（Prime Video・U-NEXT・Hulu 見放題）で2026/12/11確認。
//   Filmarks 3.8・レビュー216,893件 filmarks.com/movies/56668（上映日 2015年8月5日・アメリカ・125分））
// 確かめた事実（2026/12/11）：
//   ・JustWatch の作品紹介（公式のあらすじ）：最新遺伝子工学で太古の恐竜たちをよみがえらせたが、22年前に来訪者の一部が命を落とす悲劇が起きた
//     コスタリカ沖の島。島はテーマパーク「ジュラシック・ワールド」として生まれ変わり、毎日2万人の観光客が押し寄せる名所になった。
//     だが突然、新種の恐竜がおりから逃げる事故が起きる。
//   ・ja.wikipedia.org ジュラシック・ワールド：2015年のアメリカのSFアクション映画。「ジュラシック・パーク」シリーズの第4作。
//     パークの運営責任者の女性は、訪ねてきた甥の兄弟に構う間もないほど多忙。主人公の男はヴェロキラプトルの調教師。
//     新種は遺伝子操作で生み出されたハイブリッド恐竜。内部の防壁に真新しい爪痕が残されていた
// 構成（ヒント6段）：1 檻の壁に、真新しい爪あと・いるはずの何かが、見つからない → 2 主人公は、動物の調教師の男・気の荒い群れを、手なずけている
//   → 3 舞台は、南の島のテーマパーク・毎日、2万人の客が押し寄せる → 4 パークの責任者は、仕事に追われる女性・遊びに来た甥っ子の兄弟は、ほったらかし
//   → 5 2015年の、アメリカ映画・あの悲劇から、22年後の物語 → 6 決め手：客のお目当ては、よみがえった恐竜・遺伝子で作った新種が、檻から逃げた
// 新種がどうなるか・だれが助かるか・結末は言わない。人物の名前・恐竜の名前・パークの名前は字幕・札・小物に出さない。映画の映像・ポスター・ロゴ・
//   有名な場面の構図（球体の乗り物・水槽の巨大な海の生き物の餌やり・ラプトルと並んでバイクで走る場面など）は使わない。人と恐竜は汎用の3D
const S = quizStage({ bg: '#18222a', floor: '#2a3a2a', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(21910);

const MAN = { skin: '#e0b48c', hair: '#3a2a1c', shirt: '#7a6a4a', pants: '#3a3a30' };
const BOSS = { skin: '#f4d3b5', hair: '#c8642a', shirt: '#f0ece4', pants: '#e8e2d8', long: true, skirt: true };
const TEEN = { skin: '#f0c8a8', hair: '#4a3a2a', shirt: '#4a6aa0', pants: '#3a3a44', scale: 0.92 };
const KID = { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#e8a040', pants: '#4a5a6a', scale: 0.7 };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function palm(x, z, h = 4) { const g = new THREE.Group(); const tr = box(0.22, h, 0.22, mat('#7a5a3a')); tr.position.y = h / 2; tr.rotation.z = 0.08; g.add(tr);
  for (let i = 0; i < 6; i++) { const lf = box(1.8, 0.06, 0.4, mat(i % 2 ? '#3a7a3a' : '#2e6a34')); lf.position.set(Math.cos(i * 1.05) * 0.8, h, Math.sin(i * 1.05) * 0.8); lf.rotation.y = -i * 1.05; lf.rotation.z = -0.35; g.add(lf); }
  g.position.set(x, 0, z); qs.add(g); return g; }
// 汎用の大きな二足の恐竜（箱の組み合わせ）
function dino(c = '#6a7064', s = 1) { const g = new THREE.Group(); const m = mat(c);
  const body = box(1.3, 1.2, 2.6, m); body.position.set(0, 2.4, 0); body.rotation.x = -0.15; g.add(body);
  const neck = box(0.8, 1.0, 0.8, m); neck.position.set(0, 3.1, 1.3); neck.rotation.x = 0.5; g.add(neck);
  const head = new THREE.Group(); head.position.set(0, 3.5, 1.9); g.add(head);
  const sk = box(0.8, 0.7, 1.4, m); sk.position.z = 0.5; head.add(sk);
  const jaw = box(0.7, 0.24, 1.2, mat('#545a50')); jaw.position.set(0, -0.42, 0.45); head.add(jaw);
  for (let i = 0; i < 6; i++) { const t = box(0.06, 0.14, 0.06, mat('#f0ecd8')); t.position.set((i % 2 ? 0.28 : -0.28), -0.3, 0.2 + Math.floor(i / 2) * 0.35); head.add(t); }
  for (const k of [-1, 1]) { const e = box(0.08, 0.1, 0.16, gl('#ffd040')); e.position.set(k * 0.41, 0.15, 0.6); head.add(e); }
  const tail = box(0.6, 0.6, 2.8, m); tail.position.set(0, 2.5, -2.4); tail.rotation.x = 0.12; g.add(tail);
  const tip = box(0.3, 0.3, 1.6, m); tip.position.set(0, 2.3, -4.4); g.add(tip);
  const legs = []; for (const k of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(k * 0.55, 2.2, -0.2); const th = box(0.5, 1.3, 0.7, m); th.position.y = -0.6; lg.add(th); const sh = box(0.32, 1.0, 0.32, m); sh.position.set(0, -1.6, -0.1); lg.add(sh); const ft = box(0.5, 0.16, 0.8, m); ft.position.set(0, -2.12, 0.15); lg.add(ft); g.add(lg); legs.push(lg);
    const ar = box(0.14, 0.5, 0.14, m); ar.position.set(k * 0.6, 2.4, 1.2); ar.rotation.x = -0.8; g.add(ar); }
  g.userData = { head, jaw, legs }; g.scale.setScalar(s); qs.add(g); return g; }

// ---------- 1段目. 夜の檻（x=20）。高いコンクリートの壁に、ライトで照らされた3本の爪あと → 管理室のモニター、赤い点が見つからない ----------
const AX = 20;
{ const g = box(30, 0.04, 20, mat('#3a3a34')); g.position.set(AX, 0.02, -6); qs.add(g);
  const wall = box(14, 9, 0.6, mat('#8a8a84')); wall.position.set(AX, 4.5, -5); qs.add(wall);
  for (let i = 0; i < 5; i++) { const seam = box(0.06, 9, 0.02, mat('#6a6a64')); seam.position.set(AX - 6 + i * 3, 4.5, -4.69); qs.add(seam); }
  for (let i = 0; i < 3; i++) { const cl = box(0.14, 2.4, 0.04, mat('#2a2622')); cl.position.set(AX - 0.5 + i * 0.45, 2.4 - i * 0.05, -4.68); cl.rotation.z = 0.35; qs.add(cl);
    const cw = box(0.06, 2.2, 0.05, mat('#d8d4c8')); cw.position.set(AX - 0.44 + i * 0.45, 2.4 - i * 0.05, -4.66); cw.rotation.z = 0.35; qs.add(cw); }
  for (let i = 0; i < 8; i++) { const gr = box(0.5 + R() * 0.6, 0.5 + R() * 0.8, 0.5, mat(['#2e5a2e', '#3a6a34'][i % 2])); gr.position.set(AX - 6 + i * 1.7, 0.3, -3.6 - R() * 0.6); qs.add(gr); } }
const WORK1 = person({ skin: '#e8c0a0', hair: '#2a2420', shirt: '#4a5a3a', pants: '#2a2a28' }, AX + 2.3, -2.4, -0.6);
const TORCH1 = new THREE.SpotLight('#fff2c8', 0, 12, 0.4, 0.5, 1.0); TORCH1.position.set(AX + 2.0, 1.6, -2.0); TORCH1.target.position.set(AX, 2.4, -4.7); qs.add(TORCH1); qs.add(TORCH1.target);
const CTRLX = AX + 30;
{ const fl = box(10, 0.04, 8, mat('#2a2e36')); fl.position.set(CTRLX, 0.03, -2); qs.add(fl); const bw = box(10, 5, 0.2, mat('#1e2228')); bw.position.set(CTRLX, 2.5, -5.6); qs.add(bw);
  const desk = box(4, 0.8, 1.0, mat('#3a3e48')); desk.position.set(CTRLX, 0.4, -3.6); qs.add(desk); }
const MON1 = box(4.4, 2.4, 0.06, gl('#0e2a3a')); MON1.position.set(CTRLX, 2.6, -5.45); qs.add(MON1);
const MAP1 = new THREE.Group(); { for (let i = 0; i < 9; i++) { const c = box(1.2, 0.6, 0.02, gl(i === 4 ? '#3a6a4a' : '#1e4a5a')); c.position.set((i % 3 - 1) * 1.36, (Math.floor(i / 3) - 1) * 0.72, 0); MAP1.add(c); } }
MAP1.position.set(CTRLX, 2.6, -5.4); qs.add(MAP1);
const DOT1 = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), gl('#ff4040')); DOT1.position.set(CTRLX, 2.6, -5.37); qs.add(DOT1);
const OP1 = person({ skin: '#f0c8a8', hair: '#2a2420', shirt: '#3a4a6a', pants: '#2a2a30' }, CTRLX - 0.4, -2.6, Math.PI);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tClaw = tag('檻の壁に、真新しい爪あと', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tClaw);
const tGone = tag('いるはずの何かが、見つからない', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tGone);

// ---------- 2段目. 調教（x=100）。柵の中、片手を前に出す男と、草むらから光る目がいくつも → 男の前で止まる黒い影 ----------
const BX = 100;
{ const g = box(30, 0.04, 20, mat('#5a6a3a')); g.position.set(BX, 0.02, -6); qs.add(g);
  for (let i = 0; i < 12; i++) { const p = box(0.14, 3.2, 0.14, mat('#6a6a68')); p.position.set(BX - 6 + i * 1.1, 1.6, -7); qs.add(p); }
  const rail = box(13, 0.12, 0.12, mat('#6a6a68')); rail.position.set(BX - 0, 3.0, -7); qs.add(rail); const rail2 = rail.clone(); rail2.position.y = 1.6; qs.add(rail2);
  for (let i = 0; i < 10; i++) { const gr = box(0.8 + R(), 0.8 + R() * 0.6, 0.6, mat(['#3a6a2a', '#4a7a34', '#2e5a26'][i % 3])); gr.position.set(BX - 4 + i * 0.9, 0.45, -5.2 + R() * 0.6); qs.add(gr); }
  for (let i = 0; i < 4; i++) palm(BX - 8 + i * 5, -12, 4.5); }
const TRAIN2 = person(MAN, BX + 0.4, -1.6, Math.PI);
const EYES2 = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); for (const k of [-1, 1]) { const e = box(0.09, 0.06, 0.02, gl('#ffd040')); e.position.set(k * 0.12, 0, 0); g.add(e); } g.position.set(BX - 1.4 + i * 1.3, 1.0 + (i % 2) * 0.15, -4.5); qs.add(g); EYES2.push(g); }
const SHAD2 = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const sm = mat('#1e221c'); const b = box(0.5, 0.5, 1.2, sm); b.position.y = 0.8; g.add(b); const h = box(0.3, 0.3, 0.6, sm); h.position.set(0, 1.15, 0.7); g.add(h); const t = box(0.16, 0.16, 1.0, sm); t.position.set(0, 0.85, -1.0); g.add(t);
  for (const k of [-1, 1]) { const l = box(0.14, 0.6, 0.18, sm); l.position.set(k * 0.18, 0.3, -0.1); g.add(l); const e = box(0.06, 0.05, 0.02, gl('#ffd040')); e.position.set(k * 0.1, 1.2, 1.0); g.add(e); }
  g.position.set(BX - 1.2 + i * 1.2, 0, -3.8); qs.add(g); SHAD2.push(g); }
const tTrain = tag('主人公は、動物の調教師の男', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tTrain);
const tPack = tag('気の荒い群れを、手なずけている', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tPack);

// ---------- 3段目. 南の島のテーマパーク（x=180）。ヤシの木、カラフルな建物、大勢の客 → 入場ゲートを次々にくぐる人の流れ ----------
const CX = 180;
{ const g = box(60, 0.04, 40, mat('#d8ccb0')); g.position.set(CX, 0.02, -10); qs.add(g);
  const sea = box(80, 0.02, 30, gl('#2a8ab0')); sea.position.set(CX, 0.01, -42); qs.add(sea);
  for (let i = 0; i < 6; i++) { const h = 3 + R() * 3; const b = box(4, h, 3, mat(['#e8a040', '#e86a5a', '#5ab0c8', '#f0e0b0', '#8ac070', '#e8c860'][i])); b.position.set(CX - 13 + i * 5.2, h / 2, -15); qs.add(b);
    const rf = box(4.4, 0.3, 3.4, mat('#f4f0e4')); rf.position.set(CX - 13 + i * 5.2, h + 0.15, -15); qs.add(rf); }
  for (let i = 0; i < 8; i++) palm(CX - 14 + i * 4, -9 - (i % 2) * 2, 4 + R() * 1.5);
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(9, 12, 7), mat(['#2e5a34', '#3a6a3a'][i % 2])); m.position.set(CX - 20 + i * 14, 6, -30); qs.add(m); } }
const CROWD3 = []; for (let i = 0; i < 26; i++) { const p = person({ skin: ['#f4d3b5', '#e0b48c', '#c8946a', '#f0c8a8'][i % 4], hair: ['#2a2420', '#6a4a2a', '#c8a060', '#1a1a1a'][i % 4], shirt: ['#e85a5a', '#5a8ac8', '#f0d060', '#70b070', '#f0f0f0', '#c070c0'][i % 6], pants: ['#3a3a44', '#6a5a4a', '#2a3a5a'][i % 3], long: i % 3 === 0, scale: i % 7 === 0 ? 0.7 : 1 }, CX - 7 + (i % 9) * 1.6 + R() * 0.5, -3 - Math.floor(i / 9) * 2 - R(), R() * 6); CROWD3.push(p); }
const GATEX = CX + 40;
{ const g = box(30, 0.04, 20, mat('#d8ccb0')); g.position.set(GATEX, 0.02, -6); qs.add(g);
  for (const k of [-1, 1]) { const p = box(1.2, 7, 1.2, mat('#7a5a3a')); p.position.set(GATEX + k * 4, 3.5, -6); qs.add(p); }
  const beam = box(10, 1.2, 1.4, mat('#6a4a2a')); beam.position.set(GATEX, 7.4, -6); qs.add(beam);
  for (let i = 0; i < 6; i++) palm(GATEX - 12 + i * 4.8, -12, 5); }
const FLOW3 = []; for (let i = 0; i < 18; i++) { const p = person({ skin: ['#f4d3b5', '#e0b48c', '#c8946a'][i % 3], hair: ['#2a2420', '#6a4a2a', '#1a1a1a'][i % 3], shirt: ['#e85a5a', '#5a8ac8', '#f0d060', '#70b070', '#f0f0f0'][i % 5], pants: '#3a3a44', long: i % 2 === 0 }, GATEX, 0, Math.PI); p.userData.o = { x: -2.4 + (i % 5) * 1.2, ph: R() * 10, k: i }; FLOW3.push(p); }
const N2M = tag('1日 2万人', { size: 70, w: 520, h: 150, bg: '#e6b450', color: '#14161c', sx: 3.6 }); qs.add(N2M);
const tIsland = tag('舞台は、南の島のテーマパーク', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tIsland);
const tCrowd = tag('毎日、2万人の客が押し寄せる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tCrowd);

// ---------- 4段目. 責任者（x=260）。白い服の女性が電話をしながら早足、後ろで待つ兄弟 → 人ごみの中、兄弟だけで歩いていく ----------
const DX = 260;
{ const g = box(30, 0.04, 20, mat('#cfc6b4')); g.position.set(DX, 0.02, -6); qs.add(g); const bw = box(16, 6, 0.3, gl('#8ab8d0', 0.9)); bw.position.set(DX, 3, -6); qs.add(bw);
  for (let i = 0; i < 6; i++) { const fr = box(0.12, 6, 0.32, mat('#e8e8e8')); fr.position.set(DX - 7.5 + i * 3, 3, -6); qs.add(fr); }
  for (let i = 0; i < 3; i++) palm(DX - 6 + i * 6, -9, 4.5); }
const BOSS4 = person(BOSS, DX, -3, 0);
const PHONE4 = box(0.08, 0.16, 0.02, mat('#1a1a1a')); qs.add(PHONE4);
const TEEN4 = person(TEEN, DX - 2.2, -2.2, 0.6); const KID4 = person(KID, DX - 1.6, -2.0, 0.6);
const WALKX = DX + 40;
{ const g = box(30, 0.04, 20, mat('#d8ccb0')); g.position.set(WALKX, 0.02, -6); qs.add(g); for (let i = 0; i < 6; i++) palm(WALKX - 10 + i * 4, -10, 4.5);
  for (let i = 0; i < 4; i++) { const b = box(3, 3 + i % 2, 2.4, mat(['#e86a5a', '#5ab0c8', '#e8c860', '#8ac070'][i])); b.position.set(WALKX - 7 + i * 4.6, 1.6, -13); qs.add(b); } }
const TEEN4b = person(TEEN, WALKX, -3, Math.PI / 2); const KID4b = person(KID, WALKX, -2.4, Math.PI / 2);
const MOB4 = []; for (let i = 0; i < 10; i++) { const p = person({ skin: ['#f4d3b5', '#e0b48c', '#c8946a'][i % 3], hair: '#2a2420', shirt: ['#e85a5a', '#5a8ac8', '#f0d060', '#70b070', '#f0f0f0'][i % 5], pants: '#3a3a44', long: i % 2 === 0 }, WALKX - 6 + i * 1.4, -5 - (i % 2) * 1.2, -Math.PI / 2); MOB4.push(p); }
const tBoss = tag('パークの責任者は、仕事に追われる女性', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tBoss);
const tNeph = tag('遊びに来た甥っ子の兄弟は、ほったらかし', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tNeph);

// ---------- 5段目. 夜の部屋のテレビ（x=340）2015 → 壁のカレンダーがめくれて「22年後」 ----------
const EX = 340;
{ const fl = box(10, 0.04, 8, mat('#5a4a3a')); fl.position.set(EX, 0.03, -2); qs.add(fl); const bw = box(10, 5, 0.2, mat('#c8bca8')); bw.position.set(EX, 2.5, -5.4); qs.add(bw);
  const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.2, -1.2, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const CAL5 = []; for (let i = 0; i < 6; i++) { const p = box(1.0, 1.2, 0.02, mat(i === 5 ? '#f4f0e4' : '#e8e2d4')); p.position.set(EX + 2.4, 2.4, -5.25 + i * 0.005); qs.add(p); CAL5.push(p); }
const N15 = tag('2015', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N15);
const N22 = tag('22年後', { size: 90, w: 420, h: 170, bg: '#e24050', sx: 1.4 }); qs.add(N22);
const t2015 = tag('2015年の、アメリカ映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2015);
const t22 = tag('あの悲劇から、22年後の物語', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(t22);

// ---------- 6段目. 決め手（x=420）。ジャングルの柵の向こうに、首をのばす大きな恐竜 → こわれた檻の扉と、夜の森を歩きだす大きな影 ----------
const FX = 420;
{ const g = box(40, 0.04, 30, mat('#3a5a2e')); g.position.set(FX, 0.02, -8); qs.add(g);
  for (let i = 0; i < 9; i++) palm(FX - 12 + i * 3, -14 - (i % 2) * 2, 5 + R() * 2);
  for (let i = 0; i < 10; i++) { const p = box(0.14, 2.4, 0.14, mat('#6a6a68')); p.position.set(FX - 4 + i * 0.9, 1.2, -2.6); qs.add(p); }
  const rl = box(9, 0.1, 0.1, mat('#6a6a68')); rl.position.set(FX + 0.05, 2.2, -2.6); qs.add(rl); }
const DINO6 = dino('#6a7a5a', 1.2); DINO6.position.set(FX, 0, -8); DINO6.rotation.y = 0.5;
const KIDS6 = [person(TEEN, FX + 2.2, -1.8, Math.PI + 0.3), person(KID, FX + 2.9, -1.8, Math.PI + 0.3)];
const NIGHTX = FX + 40;
{ const g = box(40, 0.04, 30, mat('#1e2a1e')); g.position.set(NIGHTX, 0.02, -8); qs.add(g);
  const wl = box(6, 9, 0.6, mat('#6a6a64')); wl.position.set(NIGHTX - 6, 4.5, -6); qs.add(wl); const wr = wl.clone(); wr.position.x = NIGHTX + 6; qs.add(wr);
  for (let i = 0; i < 10; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.4, 6, 7), mat('#1a3020')); tr.position.set(NIGHTX - 14 + i * 3.2, 3, -16 - (i % 2) * 2); qs.add(tr); } }
const DOOR6 = box(6, 8, 0.4, mat('#4a4a46')); DOOR6.position.set(NIGHTX - 4.6, 4, -4.4); DOOR6.rotation.y = 0.9; DOOR6.rotation.z = 0.12; qs.add(DOOR6);
const BIG6 = dino('#c8ccc4', 1.35); BIG6.position.set(NIGHTX, 0, -10); BIG6.rotation.y = 0;
const ML6 = new THREE.PointLight('#c8d8ff', 6, 22); ML6.position.set(NIGHTX + 3, 7, 0); qs.add(ML6);
const tDino = tag('客のお目当ては、よみがえった恐竜', { size: 38, w: 980, bg: '#14161c', sx: 2.15 }); qs.add(tDino);
const tNew = tag('遺伝子で作った新種が、檻から逃げた', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tNew);

// ---------- shots ----------
const ALL = [tClaw, tGone, tTrain, tPack, tIsland, tCrowd, tBoss, tNeph, t2015, t22, tDino, tNew, Q1, N2M, N15, N22];
function base() { S.reset(); ALL.forEach(x => x.visible = false); TORCH1.intensity = 0; }

function shotCage(t, quiz = 0) { // 1段目 0〜9：檻の壁に、真新しい爪あと。いるはずの何かが、見つからない（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -4); S.hemi.intensity = 0.45; S.key.intensity = 0.25; S.darken(0.7, '#04060a'); TORCH1.intensity = 30;
    WORK1.userData.arms[1].rotation.x = -1.4; WORK1.userData.head.rotation.x = -0.25;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(0.9, 0.6, u), lerp(2.0, 2.2, u), lerp(2.6, 1.6, u), AX + 0.5, 2.4, -4.7, 58);
    Q1.position.set(AX + 1.5, 3.2, -4.3); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(CTRLX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.8, '#04060a');
    DOT1.visible = Math.floor(c * 3) % 2 === 0; DOT1.position.x = CTRLX + Math.sin(c * 2.2) * 1.5; DOT1.material.color.set(c > 2.4 ? '#5a5a5a' : '#ff4040');
    OP1.userData.head.rotation.y = Math.sin(c * 1.5) * 0.4;
    const v = ease(clamp(c / 4.6)); look(CTRLX + lerp(1.4, 1.0, v), lerp(2.0, 2.1, v), lerp(0.6, -0.4, v), CTRLX, 2.3, -5.4, 56); }
  pin(tClaw, 1.05); pin(tGone, 1.05);
  if (!quiz) { tClaw.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tClaw.visible = false; tGone.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotTrain(t) { // 2段目 9〜17：主人公は、動物の調教師の男。気の荒い群れを、手なずけている
  base(); lift(0); S.aim(BX, -4); S.hemi.intensity = 1.0; S.key.intensity = 1.0;
  TRAIN2.userData.arms[1].rotation.x = -1.5; TRAIN2.userData.arms[0].rotation.x = -0.2;
  if (t < 4.3) { SHAD2.forEach(s => s.visible = false); EYES2.forEach((e, i) => { e.visible = t > 0.8 + i * 0.5; });
    const u = ease(t / 4.3); look(BX + lerp(-1.2, -0.8, u), lerp(1.6, 1.5, u), lerp(1.6, 0.8, u), BX - 0.2, 1.0, -4.0, 58); }
  else { const c = t - 4.3; EYES2.forEach(e => e.visible = false);
    SHAD2.forEach((s, i) => { s.visible = true; const f = ease(clamp((c - i * 0.3) / 1.6)); s.position.set(BX - 1.2 + i * 1.2, 0, lerp(-4.4, -3.2, f)); s.rotation.y = 0; });
    const v = ease(clamp(c / 3.7)); look(BX + lerp(3.4, 3.0, v), lerp(2.4, 2.3, v), lerp(2.2, 1.6, v), BX - 0.3, 0.8, -3.2, 56); }
  pin(tTrain, 1.05); pin(tPack, 1.05);
  tTrain.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTrain.visible = false; tPack.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPark(t) { // 3段目 17〜25：舞台は、南の島のテーマパーク。毎日、2万人の客が押し寄せる
  base(); lift(0); S.hemi.intensity = 1.35; S.key.intensity = 1.3; S.darken(0.0);
  qs.background.set('#8ac8e8'); qs.fog.color.set('#8ac8e8');
  if (t < 4.3) { S.aim(CX, -8); CROWD3.forEach((p, i) => poseWalk(p, t * 6 + i, 0.6));
    const u = ease(t / 4.3); look(CX + lerp(-3, 1, u), lerp(6.5, 5.5, u), lerp(9, 7, u), CX, 1.5, -8, 60); }
  else { const c = t - 4.3; S.aim(GATEX, -6);
    FLOW3.forEach(p => { const o = p.userData.o; const z = 4 - ((c * 1.6 + o.k * 0.55) % 10); p.position.set(GATEX + o.x, 0, z); p.rotation.y = Math.PI; poseWalk(p, c * 7 + o.ph, 0.9); });
    N2M.position.set(GATEX, 5.2, -5.6); N2M.userData.pop((c - 0.6) / 0.3);
    const v = ease(clamp(c / 3.7)); look(GATEX + lerp(1.6, 0.8, v), lerp(2.2, 2.6, v), lerp(7, 6, v), GATEX, 4.2, -6, 62); }
  pin(tIsland, 1.05); pin(tCrowd, 1.05);
  tIsland.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tIsland.visible = false; tCrowd.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBoss(t) { // 4段目 25〜33：パークの責任者は、仕事に追われる女性。遊びに来た甥っ子の兄弟は、ほったらかし
  base(); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.1; qs.background.set('#8ac8e8'); qs.fog.color.set('#8ac8e8');
  if (t < 4.3) { S.aim(DX, -3);
    BOSS4.position.set(DX + 0.6 - t * 0.5, 0, -3 + t * 0.2); BOSS4.rotation.y = -1.2; poseWalk(BOSS4, t * 8, 0.8); BOSS4.userData.arms[1].rotation.x = -2.6;
    PHONE4.position.set(BOSS4.position.x + Math.cos(BOSS4.rotation.y) * 0.32 * -1, 1.62, BOSS4.position.z + Math.sin(BOSS4.rotation.y) * 0.32); PHONE4.visible = true;
    TEEN4.userData.head.rotation.y = 0.5; KID4.userData.arms.forEach(a => a.rotation.x = -0.3);
    const u = ease(t / 4.3); look(DX + lerp(1.0, 0.0, u), lerp(1.7, 1.6, u), lerp(3.4, 2.6, u), DX - 0.8, 1.1, -2.8, 58); }
  else { const c = t - 4.3; S.aim(WALKX, -4); PHONE4.visible = false;
    TEEN4b.position.x = WALKX - 2 + c * 0.9; KID4b.position.x = WALKX - 2.4 + c * 0.9; poseWalk(TEEN4b, c * 7, 0.9); poseWalk(KID4b, c * 8 + 1, 1);
    MOB4.forEach((p, i) => { p.position.x = WALKX + 5 - i * 1.3 - c * 0.8; poseWalk(p, c * 6 + i, 0.7); });
    const v = ease(clamp(c / 3.7)); look(WALKX - 1 + c * 0.7, 1.5, lerp(2.6, 2.0, v), WALKX - 1 + c * 0.9, 0.8, -2.8, 58); }
  pin(tBoss, 1.05); pin(tNeph, 1.05);
  tBoss.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoss.visible = false; tNeph.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2015年の、アメリカ映画。あの悲劇から、22年後の物語
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.3 + Math.sin(t * 1.3) * 0.05, 0.5, 0.55 + Math.sin(t * 3.1) * 0.06);
  N15.position.set(EX - 1.2, 1.3, -4.6); N15.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N15.visible = false;
  CAL5.forEach((p, i) => { const f = clamp((t - 4.6 - i * 0.25) / 0.2); p.visible = i === 5 || f < 1; p.rotation.x = -f * 1.4; p.position.y = 2.4 + f * 0.3; });
  N22.position.set(EX + 2.4, 2.4, -5.0); N22.userData.pop((t - 6.0) / 0.3);
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + 2.2, lerp(2.4, 2.4, v), lerp(-1.4, -2.0, v), EX + 2.4, 2.3, -5.2, 56); }
  pin(t2015, 1.05); pin(t22, 1.05);
  t2015.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2015.visible = false; t22.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDino(t) { // 6段目 42〜49（決め手）：客のお目当ては、よみがえった恐竜。遺伝子で作った新種が、檻から逃げた
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -6); S.hemi.intensity = 1.2; S.key.intensity = 1.1; qs.background.set('#9ad0ea'); qs.fog.color.set('#9ad0ea');
    DINO6.userData.head.rotation.x = -0.1 + Math.sin(t * 1.4) * 0.08; DINO6.userData.jaw.rotation.x = Math.max(0, Math.sin(t * 2)) * 0.25; KIDS6[1].userData.arms[1].rotation.x = -2.6;
    const u = ease(t / 3.4); look(FX + lerp(-1.8, -1.2, u), lerp(2.0, 2.3, u), lerp(3.4, 2.4, u), FX + 0.4, 3.0, -7, 62); }
  else { const c = t - 3.4; S.aim(NIGHTX, -6); S.hemi.intensity = 0.75; S.key.intensity = 0.5; S.darken(0.75, '#02040a'); BIG6.rotation.y = 0.55;
    BIG6.position.set(NIGHTX - 1 + c * 0.8, 0, -10 + c * 1.1); BIG6.userData.legs.forEach((l, i) => l.rotation.x = Math.sin(c * 4 + i * Math.PI) * 0.4); BIG6.userData.jaw.rotation.x = c > 2 ? 0.3 : 0.05;
    const v = ease(clamp(c / 3.6)); look(NIGHTX + lerp(4.6, 4.0, v), lerp(2.4, 2.1, v), lerp(8.0, 6.6, v), NIGHTX, 3.4, -6, 60); }
  pin(tDino, 1.05); pin(tNew, 1.05);
  if (!late) tDino.userData.pop((t - 0.3) / 0.35); else tNew.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（檻の壁に戻る）
  shotCage(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCage(t, 0) },
  { a: 9, b: 17, f: shotTrain },
  { a: 17, b: 25, f: shotPark },
  { a: 25, b: 33, f: shotBoss },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotDino },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '檻の壁に、<br>真新しい爪あと。'],
  [4.6, 9.0, 'いるはずの何かが、<br>見つからない。'],
  [9.2, 13.2, '主人公は、<br>動物の調教師の男。'],
  [13.2, 17.0, '気の荒い群れを、<br>手なずけている。'],
  [17.2, 21.0, '舞台は、南の島の<br>テーマパーク。'],
  [21.0, 25.0, '毎日、2万人の客が<br>押し寄せる。'],
  [25.2, 29.0, 'パークの責任者は、<br>仕事に追われる女性。'],
  [29.0, 33.0, '遊びに来た甥っ子の兄弟は、<br>ほったらかし。'],
  [33.2, 37.4, '2015年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'あの悲劇から、<br>22年後の物語。'],
  [42.2, 45.6, '客のお目当ては、<br>よみがえった恐竜。'],
  [45.6, 49.0, '遺伝子で作った新種が、<br>檻から逃げた。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ジュラシック・ワールド。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q219', v2: true, answer: 'ジュラシック・ワールド',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 21910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.8, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.2, 'whoosh'], [1.0, 'drone', 0.4], [2.8, 'buzz', 0.4], [4.4, 'whoosh'], [5.0, 'alarm', 0.3], [9.0, 'whoosh'], [10.0, 'skitter', 0.4], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'bubble'], [33.0, 'whoosh'], [39.0, 'meter', 0.4], [42.0, 'whoosh'], [43.0, 'drone', 0.5], [46.0, 'howl', 0.4], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ジュラシック・ワールド': 'ジュラシック・ワールド', '檻の壁': 'おりのかべ', '真新しい爪あと': 'まあたらしいつめあと', 'いるはずの何か': 'いるはずのなにか', '見つからない': 'みつからない', '主人公': 'しゅじんこう', '動物の調教師の男': 'どうぶつのちょうきょうしのおとこ', '気の荒い群れ': 'きのあらいむれ', '手なずけている': 'てなずけている', '舞台': 'ぶたい', '南の島': 'みなみのしま', 'テーマパーク': 'テーマパーク', '毎日': 'まいにち', '2万人の客': 'にまんにんのきゃく', '押し寄せる': 'おしよせる', 'パークの責任者': 'パークのせきにんしゃ', '仕事に追われる女性': 'しごとにおわれるじょせい', '遊びに来た': 'あそびにきた', '甥っ子の兄弟': 'おいっこのきょうだい', 'ほったらかし': 'ほったらかし', '2015年': 'にせんじゅうごねん', 'アメリカ映画': 'アメリカえいが', 'あの悲劇': 'あのひげき', '22年後の物語': 'にじゅうにねんごのものがたり', '客のお目当て': 'きゃくのおめあて', 'よみがえった恐竜': 'よみがえったきょうりゅう', '遺伝子で作った新種': 'いでんしでつくったしんしゅ', '檻から逃げた': 'おりからにげた', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n檻の壁に、真新しい爪あと。いるはずの何かが、見つからない。主人公は、動物の調教師の男。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'PrimeVideo', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ジュラシック・<br>ワールド', info: 'U-NEXT・Prime Video｜映画・125分', answerSize: 116 });
