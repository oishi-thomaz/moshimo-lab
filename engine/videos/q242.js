import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #242 ミッション：インポッシブル／ローグ・ネイション（映画・アメリカ・2015年／日本公開2015年8月7日・131分。U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/mission-impossible-rogue-nation（定額：Amazon Prime Video・Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/59249/vod（U-NEXT・Hulu・WOWOWオンデマンド・J:COM STREAM 見放題）で2026/12/15確認。
//   Filmarks 3.9・レビュー120,713件 filmarks.com/movies/59249（上映日 2015年08月07日・131分・アメリカ））
// 確かめた事実（2026/12/15）：
//   ・ja.wikipedia.org ミッション:インポッシブル/ローグ・ネイション：2015年のアメリカ映画。シリーズ5作目。監督クリストファー・マッカリー、主演トム・クルーズ。
//     CIA長官の働きかけで主人公の組織は解体されCIAに統合される。主人公は、各国諜報機関の元工作員で構成される犯罪組織を追う。
//     謎の女性諜報員（イギリスの潜入捜査官）が物語に関わる。ウィーン国立歌劇場で首相の暗殺未遂事件。モロッコの発電所の地下施設に潜入し、組織の秘密情報を入手
// 構成（ヒント6段）：1 オペラの舞台の上に、3人の狙撃手・狙われているのは、ある国の首相 → 2 主人公は、凄腕のスパイ・ところが、所属する組織が解体される
//   → 3 砂漠の国の発電所、その地下へ潜入・狙うのは、敵の組織の秘密の情報 → 4 敵か味方か、謎の女スパイ・追うのは、元スパイたちの闇の組織
//   → 5 2015年の、アメリカ映画・人気スパイシリーズの5作目 → 6 決め手：タイトルの後半は、ならず者の国家という意味・不可能な任務に挑む、スパイシリーズ
// 結末・黒幕の正体・女スパイの本当の立場は言わない。人物・組織・街の名前は字幕・札・小物に出さない（旗・ファイル・画面は文字なし）。
//   俳優の顔・ポスター・ロゴ・テーマ曲・有名な場面の構図（離陸する輸送機の扉にしがみつく場面・水中の場面・オペラの天井裏の格闘）は使わない。人と建物は汎用の3D
const S = quizStage({ bg: '#14141c', floor: '#22222a', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(24210);

const HERO = { skin: '#e8c0a0', hair: '#2a1e18', shirt: '#1a1a22', pants: '#1a1a22', tie: true };
const SHE = { skin: '#f0c8a8', hair: '#4a3020', shirt: '#14141a', pants: '#14141a', long: true };
const BLACK = { skin: '#d8b090', hair: '#1a1410', shirt: '#101014', pants: '#101014' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function rifle(p) { const r = box(0.06, 0.06, 1.1, mat('#2a2a2e')); r.position.set(0, -0.55, 0.45); p.userData.arms[1].add(r); p.userData.arms[1].rotation.x = -1.5; p.userData.arms[0].rotation.x = -1.4; return r; }

// ---------- 1段目. 豪華な歌劇場（x=20）。赤い客席と金の桟敷、舞台で歌う人 → 舞台の上の暗い足場に、銃を構えた3つの影。赤い照準の光が客席の一点へ ----------
const AX = 20;
{ const fl = box(24, 0.04, 26, mat('#5a1a1e')); fl.position.set(AX, 0.02, -8); qs.add(fl);
  const stage = box(14, 1.2, 6, mat('#4a3020')); stage.position.set(AX, 0.6, -18); qs.add(stage); const back = box(16, 12, 0.3, mat('#2a1414')); back.position.set(AX, 6, -21); qs.add(back);
  for (const s of [-1, 1]) { const cur = box(3, 10, 0.3, mat('#a8141e')); cur.position.set(AX + s * 7.5, 5, -15.2); qs.add(cur); for (let r = 0; r < 4; r++) { const box_ = box(0.6, 1.4, 8, mat('#c8a040')); box_.position.set(AX + s * 11.6, 3 + r * 2.4, -6); qs.add(box_); const sh = box(0.4, 1.2, 7.6, gl('#2a0a0a')); sh.position.set(AX + s * 11.3, 3 + r * 2.4, -6); qs.add(sh); } }
  for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) { const st = box(0.7, 0.8, 0.6, mat('#9a1a22')); st.position.set(AX - 6 + c * 1.1, 0.4 + r * 0.18, -10 + r * 1.3); qs.add(st); }
  const ch = new THREE.Mesh(new THREE.SphereGeometry(1.2, 14, 10), gl('#ffe8a0', 0.9)); ch.position.set(AX + 6, 12.5, -2); qs.add(ch); const chl = new THREE.PointLight('#ffd890', 6, 30); chl.position.set(AX + 6, 11.5, -2); qs.add(chl);
  const truss = box(16, 0.3, 0.6, mat('#2a2a30')); truss.position.set(AX, 10.5, -17); qs.add(truss); }
const SINGER1 = person({ skin: '#f0c8a8', hair: '#6a4a33', shirt: '#d8c8a0', pants: '#d8c8a0', long: true, skirt: true }, AX, -18, 0, 1.2);
const SNIPE1 = [-4, 0, 4].map(x => { const p = person(BLACK, AX + x, -17.2, 0, 10.65); rifle(p); return p; });
const BEAM1 = SNIPE1.map(() => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), gl('#ff2020', 0.8)); qs.add(b); return b; });
const TARGET1 = person({ skin: '#e8c0a0', hair: '#c8c8c8', shirt: '#2a2a30', pants: '#2a2a30', tie: true }, AX + 2.2, -3.4, Math.PI, 0.9); sit(TARGET1, 0.5);
const DOT1 = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), gl('#ff2020')); qs.add(DOT1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tSnipe = tag('オペラの舞台の上に、3人の狙撃手', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSnipe);
const tPM = tag('狙われているのは、ある国の首相', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tPM);

// ---------- 2段目. 夜の石畳の街（x=100）。コートの襟を立てて歩く男 → 秘密のオフィスの電気が一つずつ消え、箱を運び出す人たち ----------
const BX = 100;
{ const g = box(12, 0.04, 40, mat('#4a4844')); g.position.set(BX, 0.02, -14); qs.add(g); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const b = box(5, 9, 6, mat(['#6a6258', '#5a5650', '#7a7060'][i % 3])); b.position.set(BX + s * 7.5, 4.5, -2 - i * 6.4); qs.add(b);
    for (let k = 0; k < 4; k++) { const w = box(0.04, 1.0, 0.7, gl(k % 2 ? '#ffd890' : '#2a2a30')); w.position.set(BX + s * 4.98, 2 + Math.floor(k / 2) * 3, -3 - i * 6.4 + (k % 2) * 2); qs.add(w); } }
  for (let i = 0; i < 4; i++) { const l = box(0.1, 3.4, 0.1, mat('#2a2a30')); l.position.set(BX - 4.2, 1.7, -4 - i * 8); qs.add(l); const lt = new THREE.PointLight('#ffd890', 3, 8); lt.position.set(BX - 4.2, 3.4, -4 - i * 8); qs.add(lt); const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), gl('#ffe0a0')); b.position.copy(lt.position); qs.add(b); } }
const HERO2 = person(HERO, BX, -6, Math.PI); { const coat = box(0.6, 0.9, 0.34, mat('#3a3a40')); coat.position.y = 1.05; HERO2.add(coat); }
const OFFX = BX + 34;
room(OFFX, 14, 10, '#3a3e48', '#4a4e58', -7);
const DESKS2 = []; for (let i = 0; i < 6; i++) { const d = box(1.6, 0.8, 0.8, mat('#5a5e68')); d.position.set(OFFX - 4 + (i % 3) * 4, 0.4, -5 + Math.floor(i / 3) * 3); qs.add(d); const m = box(0.8, 0.5, 0.05, gl('#4a8ac8')); m.position.set(d.position.x, 1.1, d.position.z - 0.2); qs.add(m); DESKS2.push(m); }
const LAMPS2 = []; for (let i = 0; i < 4; i++) { const l = box(2.4, 0.08, 0.4, gl('#f0f4ff')); l.position.set(OFFX - 4.5 + i * 3, 4.9, -3); qs.add(l); LAMPS2.push(l); }
const MOVERS2 = [0, 1].map(i => { const p = person({ skin: '#e8c0a0', hair: '#2a2018', shirt: '#6a6a70', pants: '#3a3a40' }, 0, 0, 0); const bx = box(0.6, 0.4, 0.4, mat('#a8885a')); bx.position.set(0, 1.15, 0.35); p.add(bx); p.userData.arms.forEach(a => a.rotation.x = -1.2); return p; });
const tSpy = tag('主人公は、凄腕のスパイ', { size: 46, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tSpy);
const tShut = tag('ところが、所属する組織が解体される', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tShut);

// ---------- 3段目. 砂漠の国の発電所（x=180）。白い四角い街並みと太いパイプの施設 → 地下の通路、青い光の並ぶ機械の部屋 ----------
const CX = 180;
{ const g = box(80, 0.04, 80, mat('#d8b888')); g.position.set(CX, 0.02, -20); qs.add(g);
  for (let i = 0; i < 16; i++) { const h = 2 + R() * 3; const b = box(3 + R() * 2, h, 3 + R() * 2, mat(['#e8dcc8', '#f0e4d0', '#d8c8b0'][i % 3])); b.position.set(CX - 20 + (i % 8) * 4.5, h / 2, i < 8 ? -6 : -26); qs.add(b); }
  for (let i = 0; i < 3; i++) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3, 10, 16), mat('#c8c4bc')); tw.position.set(CX - 4 + i * 6, 5, -16); qs.add(tw); }
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 20, 10), mat('#8a8a90')); p.rotation.z = Math.PI / 2; p.position.set(CX, 1 + i * 0.9, -11); qs.add(p); } }
const SUNC = new THREE.Mesh(new THREE.CircleGeometry(3, 24), gl('#fff0c0')); SUNC.position.set(CX + 14, 18, -60); qs.add(SUNC);
const UNDX = CX + 40;
room(UNDX, 6, 24, '#2a3040', '#20242e', -20);
const RACKS3 = []; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const r = box(0.8, 2.6, 1.6, mat('#1a1e28')); r.position.set(UNDX + s * 2.4, 1.3, -2 - i * 3); qs.add(r); for (let k = 0; k < 6; k++) { const l = box(0.02, 0.06, 0.2, gl(k % 3 ? '#40a0ff' : '#40ff90')); l.position.set(UNDX + s * 1.99, 0.5 + k * 0.36, -2 - i * 3 + (R() - 0.5) * 1.2); qs.add(l); RACKS3.push(l); } }
const HERO3 = person(HERO, UNDX, -2, Math.PI);
const tPlant = tag('砂漠の国の発電所、その地下へ潜入', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tPlant);
const tData = tag('狙うのは、敵の組織の秘密の情報', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tData);

// ---------- 4段目. 夜の屋上（x=260）。風にコートをなびかせて立つ女と、少し離れて向き合う男 → 暗い部屋の机に広がる、文字のない地図と顔の写っていない写真、赤い糸でつながる ----------
const DX = 260;
{ const roof = box(16, 0.4, 14, mat('#3a3a40')); roof.position.set(DX, 0.2, -5); qs.add(roof); const edge = box(16, 0.8, 0.3, mat('#4a4a52')); edge.position.set(DX, 0.8, -12); qs.add(edge); }
for (let i = 0; i < 14; i++) { const h = 6 + R() * 18; const b = box(5, h, 5, mat('#1e2230')); b.position.set(DX - 28 + i * 4.4, h / 2 - 8, -28 - R() * 10); qs.add(b); for (let k = 0; k < 5; k++) { const w = box(0.5, 0.4, 0.04, gl('#ffd890')); w.position.set(b.position.x - 1 + (k % 3), b.position.y + h / 2 - 2 - k * 1.4, b.position.z + 2.52); qs.add(w); } }
const SHE4 = person(SHE, DX + 1.4, -6, -Math.PI / 2 - 0.3, 0.4); const COAT4 = box(0.62, 1.0, 0.36, mat('#1a1a20')); COAT4.position.y = 1.0; SHE4.add(COAT4);
const HERO4 = person(HERO, DX - 1.4, -5.4, Math.PI / 2 + 0.3, 0.4);
const BOARDX = DX + 34;
room(BOARDX, 8, 6, '#2a2a30', '#3a3632', -6);
{ const tb = box(4, 0.08, 2.4, mat('#4a3a2a')); tb.position.set(BOARDX, 1.0, -3.4); qs.add(tb); const mp = box(3.2, 0.01, 1.8, mat('#c8c0a8')); mp.position.set(BOARDX, 1.05, -3.4); qs.add(mp); }
const PICS4 = []; for (let i = 0; i < 6; i++) { const p = box(0.36, 0.01, 0.46, mat('#e8e4dc')); p.position.set(BOARDX - 1.3 + (i % 3) * 1.3, 1.07, -3.9 + Math.floor(i / 3) * 1.0); p.rotation.y = (R() - 0.5) * 0.3; qs.add(p); const sil = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), gl('#3a3a40')); sil.rotation.x = -Math.PI / 2; sil.position.set(p.position.x, 1.08, p.position.z - 0.05); qs.add(sil); PICS4.push(p); }
const THREADS4 = []; [[0, 4], [1, 4], [2, 4], [3, 4], [5, 4]].forEach(([a, b]) => { const pa = PICS4[a].position, pb = PICS4[b].position; const len = Math.hypot(pb.x - pa.x, pb.z - pa.z); const th = box(0.015, 0.01, len, gl('#e02030')); th.position.set((pa.x + pb.x) / 2, 1.09, (pa.z + pb.z) / 2); th.rotation.y = Math.atan2(pb.x - pa.x, pb.z - pa.z); qs.add(th); THREADS4.push(th); });
const LAMP4 = new THREE.SpotLight('#ffe0b0', 40, 8, 0.6, 0.5, 1.2); LAMP4.position.set(BOARDX, 3.6, -3.2); LAMP4.target.position.set(BOARDX, 1, -3.4); qs.add(LAMP4); qs.add(LAMP4.target);
const tShe = tag('敵か味方か、謎の女スパイ', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tShe);
const tGroup = tag('追うのは、元スパイたちの闇の組織', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tGroup);

// ---------- 5段目. 映画館（x=340）。暗い客席とスクリーンの光、金色の 2015 → 星空に浮かぶ5枚のフィルムの枠、5枚目に光 ----------
const EX = 340;
{ const fl = box(14, 0.04, 12, mat('#2a1e22')); fl.position.set(EX, 0.03, -2); qs.add(fl); const scr = box(8, 4, 0.1, gl('#e8d0b0')); scr.position.set(EX, 3, -7.8); scr.name = 'scr5'; qs.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const st = box(0.7, 0.9, 0.6, mat('#8a2a2a')); st.position.set(EX - 3 + c * 1.0, 0.45 + r * 0.25, -2 + r * 1.1); qs.add(st); } }
const SCR5 = qs.getObjectByName('scr5');
const N15 = tag('2015', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N15);
const FRAMEX = EX + 32;
const STARS5 = []; for (let i = 0; i < 80; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 4, 3), gl('#ffffff')); s.position.set(FRAMEX + (R() - 0.5) * 16, R() * 8, -8 - R() * 6); qs.add(s); STARS5.push(s); }
const FRAMES5 = [0, 1, 2, 3, 4].map(i => { const g = new THREE.Group(); const f = box(0.9, 0.7, 0.05, mat('#2a2a30')); g.add(f); const in_ = box(0.76, 0.54, 0.06, gl(i === 4 ? '#e6b450' : '#4a4a58')); g.add(in_); g.position.set(FRAMEX - 2.0 + i * 1.0, 2.4, -4); qs.add(g); return g; });
const N5 = tag('5', { size: 110, w: 190, h: 170, bg: '#e24050', sx: 0.62 }); qs.add(N5);
const t2015 = tag('2015年の、アメリカ映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2015);
const tFifth = tag('人気スパイシリーズの5作目', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tFifth);

// ---------- 6段目. 決め手（x=420）。荒れた丘の上にはためく、紋章のない黒い旗と、黒服の集団の影 → 暗闇を走る導火線の火花 ----------
const FX = 420;
{ const g = box(40, 0.04, 40, mat('#2a2a2e')); g.position.set(FX, 0.02, -10); qs.add(g); const hill = new THREE.Mesh(new THREE.SphereGeometry(8, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#34343a')); hill.scale.y = 0.35; hill.position.set(FX, 0, -12); qs.add(hill); }
const POLE6 = box(0.1, 5, 0.1, mat('#5a5a60')); POLE6.position.set(FX, 5.3, -12); qs.add(POLE6);
const FLAG6 = []; for (let i = 0; i < 8; i++) { const f = box(0.36, 1.6, 0.03, mat('#0c0c10')); f.position.set(FX + 0.25 + i * 0.36, 7.0, -12); qs.add(f); FLAG6.push(f); }
const CROWD6 = []; for (let i = 0; i < 9; i++) { const p = person(BLACK, FX - 4 + i * 1.0, -8.6 + (i % 2) * 0.6, 0, 1.4); CROWD6.push(p); }
const FUSEX = FX + 34;
{ const g = box(20, 0.04, 20, mat('#0a0a0e')); g.position.set(FUSEX, 0.02, -6); qs.add(g); }
const FUSE6 = []; for (let i = 0; i < 40; i++) { const s = box(0.16, 0.05, 0.05, mat('#8a7a5a')); s.position.set(FUSEX - 6 + i * 0.3, 0.5 + Math.sin(i * 0.3) * 0.3, -4 - Math.sin(i * 0.15) * 0.8); qs.add(s); FUSE6.push(s); }
const SPARK6 = []; for (let i = 0; i < 20; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04 + R() * 0.04, 4, 3), gl(i % 2 ? '#ffd040' : '#ff8030')); s.userData = { a: R() * 6.28, p: R() }; qs.add(s); SPARK6.push(s); }
const SL6 = new THREE.PointLight('#ffb040', 5, 6); qs.add(SL6);
const tRogue = tag('タイトルの後半は、ならず者の国家という意味', { size: 32, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tRogue);
const tImp = tag('不可能な任務に挑む、スパイシリーズ', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tImp);

// ---------- shots ----------
const ALL = [tSnipe, tPM, tSpy, tShut, tPlant, tData, tShe, tGroup, t2015, tFifth, tRogue, tImp, Q1, N15, N5];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function beam(m, from, to) { _a.copy(from); _b.copy(to); const len = _a.distanceTo(_b); m.position.copy(_a).add(_b).multiplyScalar(0.5); m.scale.set(1, len, 1); m.lookAt(_b); m.rotateX(Math.PI / 2); }

function shotOpera(t, quiz = 0) { // 1段目 0〜9：オペラの舞台の上に、3人の狙撃手。狙われているのは、ある国の首相（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -8); S.hemi.intensity = 0.7; S.key.intensity = 0.6; S.darken(0.5, '#06040a');
  const k = quiz ? 3.0 : t;
  SINGER1.userData.arms.forEach((a, i) => a.rotation.x = -1.6 - Math.sin(k * 2 + i) * 0.3);
  const tgt = new THREE.Vector3(AX + 2.2, 2.2, -3.4);
  const on = true; DOT1.visible = k > 4.4 || quiz; DOT1.position.set(AX + 2.2, 2.3, -3.18);
  SNIPE1.forEach((p, i) => { BEAM1[i].visible = on; beam(BEAM1[i], new THREE.Vector3(p.position.x, 11.8, -16.6), tgt.clone().add(new THREE.Vector3((i - 1) * 0.1 * (1 - clamp((k - 1) / 3)), 0, 0))); });
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(-4, -3, u), lerp(7, 7.5, u), lerp(7, 5.5, u), AX, lerp(8.2, 8.6, u), -14, 60); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(5.0, 4.4, v), lerp(3.0, 2.9, v), lerp(0.6, 0.0, v), AX + 2.2, 2.2, -3.6, 56); }
  pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0));
  pin(tSnipe, 1.05); pin(tPM, 1.05);
  if (!quiz) { tSnipe.userData.pop((t - 1.4) / 0.35); if (t > 4.4) tSnipe.visible = false; tPM.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotSpy(t) { // 2段目 9〜17：主人公は、凄腕のスパイ。ところが、所属する組織が解体される
  base(); lift(0); BEAM1.forEach(b => b.visible = false); DOT1.visible = false;
  if (t < 4.3) { S.aim(BX, -6); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.7, '#04060c');
    const z = -6 - t * 1.0; HERO2.position.set(BX, 0, z); poseWalk(HERO2, t * 5, 0.6);
    const u = ease(t / 4.3); look(BX + lerp(1.2, 1.0, u), lerp(1.7, 1.6, u), z - lerp(3.4, 3.0, u), BX, 1.6, z, 56); }
  else { const c = t - 4.3; S.aim(OFFX, -3); S.hemi.intensity = 0.6 - c * 0.08; S.key.intensity = 0.5; S.darken(0.3 + c * 0.1, '#04060c');
    LAMPS2.forEach((l, i) => l.visible = c < 0.8 + i * 0.7); DESKS2.forEach((m, i) => m.material.color.set(c > 0.5 + i * 0.4 ? '#14161c' : '#4a8ac8'));
    MOVERS2.forEach((p, i) => { const z = -2 + c * 1.2 - i * 1.4; p.position.set(OFFX - 1 + i * 1.6, 0, z); poseWalk(p, c * 5 + i, 0.5); });
    const v = ease(clamp(c / 3.7)); look(OFFX + lerp(2.8, 2.4, v), lerp(2.6, 2.5, v), lerp(4.4, 3.6, v), OFFX, 1.2, -3, 60); }
  pin(tSpy, 1.05); pin(tShut, 1.05);
  tSpy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSpy.visible = false; tShut.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPlant(t) { // 3段目 17〜25：砂漠の国の発電所、その地下へ潜入。狙うのは、敵の組織の秘密の情報
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -12); S.hemi.intensity = 1.3; S.key.intensity = 1.7; qs.background.set('#f0d8a8'); qs.fog.color.set('#f0d8a8'); qs.fog.near = 30; qs.fog.far = 120;
    const u = ease(t / 4.3); look(CX + lerp(-8, -4, u), lerp(4, 5, u), lerp(10, 8, u), CX, 4, -14, 58); }
  else { const c = t - 4.3; S.aim(UNDX, -8); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.7, '#02040a');
    RACKS3.forEach((l, i) => l.visible = Math.sin(c * 6 + i * 2.1) > -0.5);
    const z = -2 - c * 0.9; HERO3.position.set(UNDX, 0, z); poseWalk(HERO3, c * 4, 0.4);
    const v = ease(clamp(c / 3.7)); look(UNDX + lerp(0.6, 0.4, v), lerp(1.9, 1.8, v), z + lerp(3.2, 2.8, v), UNDX, 1.4, z - 4, 60); }
  pin(tPlant, 1.05); pin(tData, 1.05);
  tPlant.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPlant.visible = false; tData.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotShe(t) { // 4段目 25〜33：敵か味方か、謎の女スパイ。追うのは、元スパイたちの闇の組織
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -5); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.5, '#04060c');
    SHE4.userData.head.rotation.y = Math.sin(t * 0.7) * 0.2; COAT4.rotation.x = Math.sin(t * 4) * 0.05;
    const u = ease(t / 4.3); look(DX + lerp(3.6, 3.0, u), lerp(2.2, 2.1, u), lerp(-1.0, -1.8, u), DX + 0.8, 1.8, -6, 56); }
  else { const c = t - 4.3; S.aim(BOARDX, -3); S.hemi.intensity = 0.2; S.key.intensity = 0.15; S.darken(0.85, '#04040a');
    THREADS4.forEach((th, i) => th.visible = c > 0.4 + i * 0.4);
    const v = ease(clamp(c / 3.7)); look(BOARDX + lerp(0.4, 0.2, v), lerp(3.6, 3.4, v), lerp(-1.0, -1.6, v), BOARDX, 1.0, -3.4, 58); }
  pin(tShe, 1.05); pin(tGroup, 1.05);
  tShe.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tShe.visible = false; tGroup.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2015年の、アメリカ映画。人気スパイシリーズの5作目
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.9, '#04040a');
    SCR5.material.color.setHSL(0.06 + Math.sin(t) * 0.02, 0.5, 0.65 + Math.sin(t * 3) * 0.05);
    N15.position.set(EX, 3.0, -7.4); N15.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.3, u), lerp(2.6, 1.6, u), EX, 2.4, -7.6, 58); }
  else { const c = t - 4.3; S.aim(FRAMEX, -4); S.hemi.intensity = 0.7; S.key.intensity = 0.7; S.darken(0.9, '#04040a');
    FRAMES5.forEach((f, i) => { f.position.y = 2.4 + (i === 4 ? ease(clamp((c - 1.0) / 0.5)) * 0.4 : 0); f.rotation.y = Math.sin(c + i) * 0.1; });
    N5.position.set(FRAMEX + 2.0, 3.6, -3.8); N5.userData.pop((c - 1.3) / 0.3);
    const v = ease(clamp(c / 4.7)); look(FRAMEX + lerp(0.6, 0.4, v), lerp(2.7, 2.7, v), lerp(4.0, 3.4, v), FRAMEX + 0.3, 2.8, -4, 58); }
  pin(t2015, 1.05); pin(tFifth, 1.05);
  t2015.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2015.visible = false; tFifth.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFuse(t) { // 6段目 42〜49（決め手）：タイトルの後半は、ならず者の国家という意味。不可能な任務に挑む、スパイシリーズ
  base(); lift(0);
  const late = t > 3.3;
  if (!late) { S.aim(FX, -10); S.hemi.intensity = 0.5; S.key.intensity = 0.5; qs.background.set('#3a3440'); qs.fog.color.set('#3a3440'); qs.fog.near = 20; qs.fog.far = 80;
    FLAG6.forEach((f, i) => { f.position.z = -12 + Math.sin(t * 5 - i * 0.7) * 0.12 * i; f.rotation.y = Math.cos(t * 5 - i * 0.7) * 0.3; });
    const u = ease(t / 3.3); look(FX + lerp(-1.0, -0.6, u), lerp(3.2, 3.6, u), lerp(2.0, 0.8, u), FX + 0.6, 4.0, -11, 58); }
  else { const c = t - 3.3; S.aim(FUSEX, -4); S.hemi.intensity = 0.1; S.key.intensity = 0.05; S.darken(1, '#020204');
    const n = Math.floor(clamp(c / 3.6) * FUSE6.length); FUSE6.forEach((s, i) => s.visible = i >= n);
    const head = FUSE6[Math.min(n, FUSE6.length - 1)].position; SL6.position.set(head.x, head.y + 0.3, head.z);
    SPARK6.forEach(s => { const u = (c * 3 + s.userData.p) % 1; s.position.set(head.x + Math.cos(s.userData.a) * u * 0.5, head.y + u * 0.6, head.z + Math.sin(s.userData.a) * u * 0.5); });
    look(head.x - 0.4, 1.6, head.z + 3.0, head.x + 0.6, 0.6, head.z, 56); }
  pin(tRogue, 1.05); pin(tImp, 1.05);
  if (!late) tRogue.userData.pop((t - 0.3) / 0.35); else tImp.userData.pop((t - 3.4) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（歌劇場に戻る）
  shotOpera(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotOpera(t, 0) },
  { a: 9, b: 17, f: shotSpy },
  { a: 17, b: 25, f: shotPlant },
  { a: 25, b: 33, f: shotShe },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotFuse },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.4, 4.6, 'オペラの舞台の上に、<br>3人の狙撃手。'],
  [4.6, 9.0, '狙われているのは、<br>ある国の首相。'],
  [9.2, 13.2, '主人公は、<br>凄腕のスパイ。'],
  [13.2, 17.0, 'ところが、<br>所属する組織が解体される。'],
  [17.2, 21.0, '砂漠の国の発電所、<br>その地下へ潜入。'],
  [21.0, 25.0, '狙うのは、<br>敵の組織の秘密の情報。'],
  [25.2, 29.0, '敵か味方か、<br>謎の女スパイ。'],
  [29.0, 33.0, '追うのは、<br>元スパイたちの闇の組織。'],
  [33.2, 37.4, '2015年の、<br>アメリカ映画。'],
  [37.4, 41.8, '人気スパイシリーズの、<br>5作目。'],
  [42.2, 45.6, 'タイトルの後半は、<br>ならず者の国家という意味。'],
  [45.6, 49.0, '不可能な任務に挑む、<br>スパイシリーズ。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ミッション：インポッシブル<br>ローグ・ネイション。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q242', v2: true, answer: 'ミッション：インポッシブル／ローグ・ネイション',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 24210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 1.0, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.45], [0.3, 'whoosh'], [1.0, 'meter', 0.4], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.2, 'poof', 0.3], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.4, 'meter', 0.3], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [45.8, 'meter', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ミッション：インポッシブル': 'ミッションインポッシブル', 'ローグ・ネイション': 'ローグネイション', 'オペラの舞台': 'オペラのぶたい', '3人の狙撃手': 'さんにんのそげきしゅ', '狙われている': 'ねらわれている', 'ある国の首相': 'あるくにのしゅしょう', '主人公': 'しゅじんこう', '凄腕': 'すごうで', '所属する組織': 'しょぞくするそしき', '解体される': 'かいたいされる', '砂漠の国の発電所': 'さばくのくにのはつでんしょ', '地下へ潜入': 'ちかへせんにゅう', '狙う': 'ねらう', '敵の組織': 'てきのそしき', '秘密の情報': 'ひみつのじょうほう', '敵か味方か': 'てきかみかたか', '謎の女スパイ': 'なぞのおんなスパイ', '追う': 'おう', '元スパイ': 'もとスパイ', '闇の組織': 'やみのそしき', '2015年': 'にせんじゅうごねん', 'アメリカ映画': 'アメリカえいが', '人気スパイシリーズ': 'にんきスパイシリーズ', '5作目': 'ごさくめ', '後半': 'こうはん', 'ならず者の国家': 'ならずもののこっか', '意味': 'いみ', '不可能な任務': 'ふかのうなにんむ', '挑む': 'いどむ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nオペラの舞台の上に、3人の狙撃手。狙われているのは、ある国の首相。主人公は、凄腕のスパイ。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ミッション：<br>インポッシブル／<br>ローグ・<br>ネイション', info: 'U-NEXT・Hulu｜映画・131分', answerSize: 92 });
