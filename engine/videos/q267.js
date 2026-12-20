import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #267 イミテーション・ゲーム／エニグマと天才数学者の秘密（映画・アメリカ／イギリス・2014年／日本公開2015年3月13日・115分。Prime Video・U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/imiteshiyongemu-enigumatotian-cai-shu-xue-zhe-nomi-mi（定額：Amazon Prime Video・Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/57847/vod（Prime Video・U-NEXT・Hulu 見放題）で2026/12/20確認。
//   Filmarks 3.9・レビュー159,530件 filmarks.com/movies/57847）
// 確かめた事実（2026/12/20）：
//   ・Filmarks の作品ページのあらすじ：第二次世界大戦時、ドイツ軍が誇った世界最強の暗号＜エニグマ＞。世界の運命は、解読不可能と言われた暗号解読に挑んだ、
//     一人の天才数学者アラン・チューリングに託された（上映日 2015年03月13日・アメリカ イギリス・115分・サスペンス 歴史 スリラー）
//   ・ja.wikipedia.org イミテーション・ゲーム/エニグマと天才数学者の秘密：2014年の歴史ドラマ映画。第二次世界大戦中にエニグマ暗号の解読に取り組んだ
//     イギリスの暗号解読者アラン・チューリングを描く。イギリスがドイツに宣戦布告した1939年、ブレッチリー・パークを訪れる。
//     「ドイツ軍が暗号のパターンを毎日変えるため解読が追いつかない」「同僚を見下すチューリングは協調性を欠き、ひとり暗号解読装置の設計に没頭する」
//     「新聞に難解なクロスワードパズルを載せて後任を探す」。第87回アカデミー賞で脚色賞
// 構成（ヒント6段）：1 毎日、意味のわからない文字の通信が届く・誰にも読めない、敵の暗号 → 2 主人公は、人づきあいが苦手な天才数学者・極秘の解読チームに呼ばれる
//   → 3 戦争中の、田舎の大きなお屋敷・仲間を見下して、ひとりで機械の設計に没頭 → 4 暗号の決まりは、毎日変わる・新聞のクロスワードで、仲間を探す
//   → 5 2014年の、アメリカとイギリスの映画・第二次世界大戦の実話がもと → 6 決め手：敵の暗号機の名前は、エニグマ・タイトルは、「まねっこ」のゲーム
// 主人公の秘密・解読の結果・結末は言わない。人物の名前・実在の地名は出さない。暗号の文字は意味のないアルファベット。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人と機械は汎用の3D
const S = quizStage({ bg: '#1e2228', floor: '#3a3a3e', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(26710);

const GENIUS = { skin: '#f0d0b8', hair: '#3a2a1a', shirt: '#6a6a5a', pants: '#4a4a44', tie: true };
const TEAM = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#1a1410', '#6a4a2a', '#3a2a1a'][i % 3], shirt: ['#3a4a5a', '#5a4a3a', '#4a5a4a'][i % 3], pants: '#2a2a30', tie: i !== 2 });
const WOMAN = { skin: '#f4d0b8', hair: '#5a3a24', shirt: '#7a8aa8', pants: '#5a5a6a', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
const ABC = 'QXJRZKWVBMTLPYGHNDCF';
function code(n) { let s = ''; for (let i = 0; i < n; i++) s += ABC[Math.floor(R() * ABC.length)]; return s; }
function strip(txt) { return tag(txt, { size: 44, w: 520, h: 90, bg: '#f4ecd0', color: '#2a2a2a', sx: 1.0 }); }
function machine(w = 3, h = 2.2) { const g = new THREE.Group(); const b = box(w, h, 0.9, mat('#5a4a3a')); b.position.y = h / 2; g.add(b);
  const drums = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 14), mat(['#c83a3a', '#2a2a2a', '#c8a040'][(r + c) % 3])); d.rotation.x = Math.PI / 2; d.position.set(-w / 2 + 0.35 + c * (w - 0.7) / 5, 0.5 + r * 0.55, 0.47); g.add(d); drums.push(d); }
  g.userData.drums = drums; qs.add(g); return g; }

// ---------- 1段目. 夜の通信室（x=20）。ヘッドホンの女性が、ランプの下で紙に文字を書き取る → 紙の帯に意味のない文字が次々と流れる ----------
const AX = 20;
room(AX, 9, 7, '#4a4a42', '#5a4a3a', -5);
{ const desk = box(4, 0.08, 1.2, mat('#6a4a2a')); desk.position.set(AX, 0.8, -3.6); qs.add(desk); const radio = box(1.6, 0.8, 0.6, mat('#3a3a34')); radio.position.set(AX - 0.8, 1.24, -4.0); qs.add(radio);
  for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), mat('#c8c0a0')); k.rotation.x = Math.PI / 2; k.position.set(AX - 1.4 + i * 0.4, 1.2, -3.68); qs.add(k); }
  const paper = box(0.5, 0.01, 0.7, mat('#f4ecd8')); paper.position.set(AX + 0.6, 0.85, -3.4); qs.add(paper);
  const lamp = new THREE.PointLight('#ffd090', 2.4, 6); lamp.position.set(AX + 0.4, 2.2, -3.2); qs.add(lamp); }
const RADIOLED = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), gl('#ff5040')); RADIOLED.position.set(AX - 0.2, 1.5, -3.68); qs.add(RADIOLED);
const OP1 = person(WOMAN, AX + 0.6, -2.7, Math.PI); sit(OP1, -0.1);
{ const hp = box(0.5, 0.06, 0.1, mat('#2a2a2a')); hp.position.set(0, 0.52, 0); OP1.userData.head.add(hp); for (const s of [-1, 1]) { const e = box(0.08, 0.16, 0.14, mat('#2a2a2a')); e.position.set(s * 0.23, 0.3, 0); OP1.userData.head.add(e); } }
const STRIPS1 = [0, 1, 2, 3].map(() => { const s = strip(code(8)); qs.add(s); return s; });
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tMsg = tag('毎日、意味のわからない文字の通信が届く', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tMsg);
const tCode = tag('誰にも読めない、敵の暗号', { size: 44, w: 920, bg: '#e24050', sx: 1.95 }); qs.add(tCode);

// ---------- 2段目. 大学の部屋（x=100）、黒板の数式の前の男 → 黒い車が迎えに来る、極秘の封筒 ----------
const BX = 100;
room(BX, 9, 7, '#8a7a5a', '#6a5040', -5);
{ const bb = box(4.4, 2.0, 0.05, mat('#2a3a30')); bb.position.set(BX, 2.4, -4.88); qs.add(bb); }
const FORM2 = []; for (let i = 0; i < 6; i++) { const t = tag(['∑', 'x²', '∫', 'π', '√', '∞'][i], { size: 70, w: 120, h: 110, bg: 'rgba(0,0,0,0)', color: '#f4f4e8', sx: 0.38 }); t.position.set(BX - 1.6 + (i % 3) * 1.6, 2.0 + Math.floor(i / 3) * 0.8, -4.8); qs.add(t); FORM2.push(t); }
const GEN2 = person(GENIUS, BX + 0.6, -3.8, 0);
const MATES2 = [0, 1].map(i => person(TEAM(i), BX - 2.8 + i * 0.8, -2.4, Math.PI * 0.75));
const ENV2 = new THREE.Group(); { const e = box(0.9, 0.6, 0.03, mat('#c8a878')); ENV2.add(e); const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 16), mat('#a8201a')); seal.rotation.x = Math.PI / 2; seal.position.z = 0.03; ENV2.add(seal); }
qs.add(ENV2);
const SECRET2 = tag('極秘', { size: 64, w: 220, h: 110, bg: '#a8201a', sx: 0.62 }); qs.add(SECRET2);
const tWho = tag('主人公は、人づきあいが苦手な天才数学者', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tWho);
const tCall = tag('極秘の解読チームに呼ばれる', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(tCall);

// ---------- 3段目. 田舎の大きなお屋敷（x=180）と、庭の小屋 → 小屋の中（x=210）、同僚に背を向けて設計図を描く男 ----------
const CX = 180;
{ const g = box(40, 0.04, 24, mat('#5a7a4a')); g.position.set(CX, 0.02, -8); qs.add(g);
  const man = box(12, 6, 5, mat('#b8907a')); man.position.set(CX, 3, -16); qs.add(man); const roof = box(12.6, 0.6, 5.6, mat('#4a4a50')); roof.position.set(CX, 6.3, -16); qs.add(roof);
  for (let i = 0; i < 3; i++) { const tw = box(1.6, 8, 1.6, mat('#a8806a')); tw.position.set(CX - 5 + i * 5, 4, -13.6); qs.add(tw); }
  for (let i = 0; i < 10; i++) { const w = box(0.6, 0.9, 0.05, gl('#ffe0a0')); w.position.set(CX - 5.4 + i * 1.2, 2 + (i % 2) * 2, -13.47); qs.add(w); }
  const hut = box(5, 2.6, 3, mat('#6a6a5a')); hut.position.set(CX + 5, 1.3, -7); qs.add(hut);
  for (let i = 0; i < 6; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 8), mat('#2a4a2a')); tr.position.set(CX - 12 + i * 4.6, 2, -22); qs.add(tr); } }
const GUARD3 = person({ skin: '#e8c0a0', hair: '#3a2a1a', shirt: '#5a5a3a', pants: '#5a5a3a' }, CX + 2.2, -5.2, 0);
const HX = CX + 30;
room(HX, 9, 7, '#7a7a6a', '#5a5048', -5);
{ const tb = box(2.6, 0.08, 1.2, mat('#7a5a3a')); tb.position.set(HX + 1.6, 0.8, -3.6); qs.add(tb); const tb2 = box(2.6, 0.08, 1.2, mat('#7a5a3a')); tb2.position.set(HX - 2.0, 0.8, -2.6); qs.add(tb2);
  const bp = box(1.6, 0.01, 1.0, mat('#3a6aa8')); bp.position.set(HX + 1.6, 0.85, -3.6); qs.add(bp);
  for (let i = 0; i < 5; i++) { const l = box(1.2, 0.012, 0.02, mat('#e8f0ff')); l.position.set(HX + 1.6, 0.86, -3.95 + i * 0.18); qs.add(l); } }
const GEN3 = person(GENIUS, HX + 1.6, -4.5, 0);
const TEAM3 = [0, 1, 2].map(i => person(TEAM(i), HX - 2.8 + i * 0.8, -1.8, Math.PI * 0.85));
const LAUGH3 = tag('…', { size: 60, w: 140, h: 100, bg: 'rgba(255,255,255,.9)', color: '#14161c', sx: 0.42 }); qs.add(LAUGH3);
const tHouse = tag('戦争中の、田舎の大きなお屋敷', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tHouse);
const tAlone = tag('仲間を見下して、ひとりで機械の設計に没頭', { size: 32, w: 1060, bg: '#e24050', sx: 2.3 }); qs.add(tAlone);

// ---------- 4段目. 日めくり（x=260）：紙がめくれるたびに、暗号の文字が入れ替わる → 新聞のマス目（x=290）、鉛筆で解く女性 ----------
const DX = 260;
{ const wall = box(12, 8, 0.2, mat('#3a3430')); wall.position.set(DX, 4, -3.4); qs.add(wall); }
const DAYS4 = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); const p = box(1.8, 1.4, 0.04, mat('#f4ecd8')); g.add(p);
  const n = tag((i + 1) + '日目', { size: 64, w: 300, h: 110, bg: 'rgba(0,0,0,0)', color: '#c83a3a', sx: 0.8 }); n.position.set(0, 0.34, 0.05); n.userData.pop(1); g.add(n);
  const c = tag(code(6), { size: 64, w: 440, h: 110, bg: 'rgba(0,0,0,0)', color: '#2a2a2a', sx: 1.3 }); c.position.set(0, -0.24, 0.05); c.userData.pop(1); g.add(c);
  g.position.set(DX, 2.0, -3.2 + i * 0.01); qs.add(g); return g; });
const NX = DX + 30;
room(NX, 8, 6, '#c8b89a', '#7a5a3a', -5);
{ const tb = box(2.4, 0.08, 1.2, mat('#8a6a4a')); tb.position.set(NX, 0.8, -2.6); qs.add(tb); }
const NEWS4 = new THREE.Group(); { const p = box(1.2, 0.01, 0.9, mat('#e8e4d8')); NEWS4.add(p);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const c = box(0.09, 0.012, 0.09, mat((i * 7 + j * 3) % 5 === 0 ? '#2a2a2a' : '#ffffff')); c.position.set(0.1 + i * 0.1, 0.004, -0.25 + j * 0.1); NEWS4.add(c); }
  for (let i = 0; i < 5; i++) { const l = box(0.35, 0.012, 0.03, mat('#9a9a9a')); l.position.set(-0.33, 0.004, -0.3 + i * 0.14); NEWS4.add(l); } }
NEWS4.position.set(NX, 0.86, -2.5); qs.add(NEWS4);
const WOM4 = person(WOMAN, NX, -1.6, Math.PI); sit(WOM4, -0.1);
const PEN4 = box(0.02, 0.02, 0.22, mat('#e8c040')); qs.add(PEN4);
const BULB4 = tag('！', { size: 90, w: 130, h: 130, bg: '#ffe060', color: '#14161c', sx: 0.42 }); qs.add(BULB4);
const tDaily = tag('暗号の決まりは、毎日変わる', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tDaily);
const tCross = tag('新聞のクロスワードで、仲間を探す', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tCross);

// ---------- 5段目. 夜の部屋（x=340）テレビ 2014 → 古い地図の机（x=370）、戦争中の小さな船と飛行機の駒 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N14 = tag('2014', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N14);
const MX = EX + 30;
{ const fl = box(12, 0.04, 10, mat('#3a3430')); fl.position.set(MX, 0.02, -3); qs.add(fl); const tb = box(4, 0.9, 2.6, mat('#5a4030')); tb.position.set(MX, 0.45, -3); qs.add(tb);
  const sea = box(3.8, 0.02, 2.4, mat('#6a8aa8')); sea.position.set(MX, 0.91, -3); qs.add(sea);
  for (let i = 0; i < 3; i++) { const land = box(0.8 + R() * 0.8, 0.03, 0.5 + R() * 0.6, mat('#c8b890')); land.position.set(MX - 1.2 + i * 1.2, 0.92, -3.8 + R() * 0.6); qs.add(land); } }
const SHIPS5 = []; for (let i = 0; i < 5; i++) { const s = box(0.3, 0.08, 0.1, mat(i < 3 ? '#3a3a3a' : '#5a6a8a')); qs.add(s); SHIPS5.push(s); }
const PLANES5 = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const b = box(0.24, 0.04, 0.05, mat('#4a4a3a')); g.add(b); const w = box(0.06, 0.02, 0.3, mat('#4a4a3a')); g.add(w); qs.add(g); PLANES5.push(g); }
const tYear = tag('2014年の、アメリカとイギリスの映画', { size: 37, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tYear);
const tTrue = tag('第二次世界大戦の、実話がもと', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tTrue);

// ---------- 6段目. 決め手（x=420）。キーボードと回転する歯車のついた暗号機（文字なし） → マス2つ（x=450）：まねっこ＋ゲーム ----------
const FX = 420;
{ const wall = box(12, 8, 0.2, mat('#1e1a18')); wall.position.set(FX, 4, -3.4); qs.add(wall); const tb = box(3, 0.9, 1.4, mat('#4a3a2a')); tb.position.set(FX, 0.45, -2.6); qs.add(tb); }
const ENIG6 = new THREE.Group(); { const b = box(1.4, 0.5, 1.0, mat('#3a2a1a')); b.position.y = 0.25; ENIG6.add(b);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10), mat('#e8e4d8')); k.position.set(-0.55 + c * 0.155 + r * 0.04, 0.52, 0.12 + r * 0.12); ENIG6.add(k); }
  const rotors = []; for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), mat('#8a8a8a')); w.rotation.z = Math.PI / 2; w.position.set(-0.2 + i * 0.2, 0.6, -0.3); ENIG6.add(w); rotors.push(w); }
  ENIG6.userData.rotors = rotors; }
ENIG6.position.set(FX, 0.9, -2.6); qs.add(ENIG6);
const LAMPS6 = []; for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), gl('#5a5040')); l.position.set(FX - 0.55 + i * 0.155, 1.43, -2.75); qs.add(l); LAMPS6.push(l); }
const TX = FX + 30;
{ const wall = box(12, 8, 0.2, mat('#141418')); wall.position.set(TX, 4, -3.2); qs.add(wall); }
const TILES6 = [0, 1].map(i => { const g = new THREE.Group(); const t = box(1.9, 1.3, 0.14, mat(i === 0 ? '#e24050' : '#f4f0e6')); g.add(t);
  const lb = tag(i === 0 ? 'まねっこ' : 'ゲーム', { size: 56, w: 320, h: 120, bg: 'rgba(0,0,0,0)', color: i === 0 ? '#ffffff' : '#14161c', sx: 1.4 }); lb.position.set(0, 0, 0.12); lb.userData.pop(1); g.add(lb);
  g.position.set(TX - 1.05 + i * 2.1, 2.0, -3); qs.add(g); return g; });
const tName = tag('敵の暗号機の名前は、エニグマ', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tName);
const tTitle = tag('タイトルは、「まねっこ」のゲーム', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tMsg, tCode, tWho, tCall, tHouse, tAlone, tDaily, tCross, tYear, tTrue, tName, tTitle, Q1, SECRET2, LAUGH3, BULB4, N14, ...STRIPS1];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotRadio(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.5, '#0a0a08');
  const k = quiz ? 3.0 : t;
  RADIOLED.material.color.set(Math.sin(k * 14) > 0 ? '#ff5040' : '#401410');
  OP1.userData.arms[1].rotation.x = -1.2 + Math.sin(k * 10) * 0.1; OP1.userData.head.rotation.x = 0.3;
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(2.4, 2.0, u), lerp(2.2, 2.0, u), lerp(-0.4, -1.0, u), AX + 0.1, 1.3, -3.6, 56); }
  if (k < 4.4) { STRIPS1[0].position.set(AX - 0.1, 1.95, -2.9); STRIPS1[0].userData.pop(1); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + 0.2, 1.8, lerp(0.4, 0.0, v), AX + 0.2, 1.8, -3.6, 56);
    STRIPS1.forEach((s, i) => { s.position.set(AX + 0.2 + Math.sin(i * 2.1) * 0.5, 2.25 - i * 0.36, -2.2); s.userData.pop((k - 4.7 - i * 0.5) / 0.3); }); }
  pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 && k < 4.4 ? (k - 2.4) / 0.3 : 0));
  pin(tMsg, 1.05); pin(tCode, 1.05);
  if (!quiz) { tMsg.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tMsg.visible = false; tCode.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotCall(t) { // 2段目 9〜17
  base(); lift(0); S.aim(BX, -3); S.hemi.intensity = 0.95; S.key.intensity = 0.8;
  FORM2.forEach(f => { f.userData.pop(1); });
  if (t < 4.3) { GEN2.userData.arms[1].rotation.x = -2.2 + Math.sin(t * 5) * 0.15; GEN2.rotation.y = 0;
    MATES2.forEach((m, i) => { m.userData.head.rotation.y = Math.sin(t + i) * 0.2; });
    const u = ease(t / 4.3); look(BX - lerp(2.6, 2.2, u), lerp(2.2, 2.1, u), lerp(0.6, 0.2, u), BX + 0.3, 1.8, -4.2, 58); }
  else { const c = t - 4.3; GEN2.rotation.y = 0.3; GEN2.userData.arms[0].rotation.x = -0.9;
    const u = ease(clamp(c / 0.8)); ENV2.position.set(BX + 0.95, lerp(3.2, 1.25, u), -3.3); ENV2.rotation.set(-0.2, 0.3, Math.sin(c * 2) * 0.05);
    SECRET2.position.set(BX + 0.95, 1.95, -3.1); SECRET2.userData.pop((c - 0.9) / 0.3);
    look(BX + lerp(-0.4, -0.2, ease(clamp(c / 3.7))), 1.9, lerp(0.4, -0.1, ease(clamp(c / 3.7))), BX + 0.7, 1.6, -3.6, 54); }
  ENV2.visible = t >= 4.3;
  pin(tWho, 1.05); pin(tCall, 1.05);
  tWho.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tWho.visible = false; tCall.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHouse(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -10); S.hemi.intensity = 1.1; S.key.intensity = 1.0; qs.background.set('#a8b0b8'); qs.fog.color.set('#a8b0b8');
    poseWalk(GUARD3, t * 6, 1); GUARD3.position.x = CX + 2.2 - t * 0.6; GUARD3.rotation.y = -Math.PI / 2;
    const u = ease(t / 4.3); look(CX + lerp(-6, -3, u), lerp(3.4, 3.0, u), lerp(4, 2.4, u), CX + 1, 3.0, -13, 60); }
  else { const c = t - 4.3; S.aim(HX, -3); S.hemi.intensity = 0.85; S.key.intensity = 0.7; S.darken(0.2, '#141410');
    GEN3.userData.head.rotation.x = 0.5; GEN3.userData.arms[1].rotation.x = -1.1 + Math.sin(c * 8) * 0.1;
    TEAM3.forEach((m, i) => { m.userData.head.rotation.y = 0.4; m.userData.arms[0].rotation.x = i === 1 ? -0.6 : 0; });
    LAUGH3.position.set(HX - 2.0, 2.4, -1.8); LAUGH3.userData.pop((c - 1.0) / 0.3);
    const v = ease(clamp(c / 3.7)); look(HX + lerp(0.2, 0.0, v), lerp(2.6, 2.5, v), lerp(2.6, 2.2, v), HX + 0.2, 1.2, -3.0, 62); }
  pin(tHouse, 1.05); pin(tAlone, 1.05);
  tHouse.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tHouse.visible = false; tAlone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDaily(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.4, '#0c0a08');
    const cur = Math.min(3, Math.floor(t / 1.05)); const f = t / 1.05 - cur; DAYS4.forEach((d, i) => { d.visible = i === cur; d.rotation.x = 0; d.position.y = 2.0; d.scale.setScalar(i === cur ? 0.6 + 0.4 * ease(clamp(f / 0.25)) : 1); });
    look(DX, 2.0, 0.2, DX, 2.0, -3.2, 54); }
  else { const c = t - 4.3; S.aim(NX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.darken(0.15, '#1a1408');
    DAYS4.forEach(d => d.visible = false);
    WOM4.userData.arms[1].rotation.x = -1.0 + Math.sin(c * 8) * 0.08; WOM4.userData.head.rotation.x = 0.5;
    PEN4.position.set(NX + 0.15 + Math.sin(c * 6) * 0.08, 0.95, -2.3); PEN4.rotation.y = 0.6;
    BULB4.position.set(NX + 0.45, 2.3, -1.6); BULB4.userData.pop((c - 2.2) / 0.3);
    const v = ease(clamp(c / 3.7)); look(NX + lerp(1.4, 1.1, v), lerp(2.4, 2.3, v), lerp(-3.8, -3.6, v), NX, 1.0, -2.2, 54); }
  pin(tDaily, 1.05); pin(tCross, 1.05);
  tDaily.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tDaily.visible = false; tCross.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N14.position.set(EX, 1.3, -4.6); N14.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(MX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.5, '#0a0806');
    SHIPS5.forEach((s, i) => { s.position.set(MX - 1.6 + i * 0.6 + c * (i < 3 ? 0.12 : -0.08), 0.96, -2.6 + Math.sin(i * 2) * 0.4); });
    PLANES5.forEach((p, i) => { p.position.set(MX - 1.2 + i * 0.9 + c * 0.2, 1.3 + i * 0.1, -3.3 + i * 0.3); p.rotation.y = 0.2; });
    const v = ease(clamp(c / 4.7)); look(MX + lerp(1.4, 1.0, v), lerp(2.8, 2.6, v), lerp(0.2, -0.4, v), MX, 0.9, -3, 56); }
  pin(tYear, 1.05); pin(tTrue, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tTrue.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.7; S.darken(0.6, '#0a0604');
    ENIG6.userData.rotors.forEach((r, i) => r.rotation.x = t * (2 + i));
    LAMPS6.forEach((l, i) => l.material.color.set(Math.floor(t * 4) % 8 === i ? '#ffe060' : '#5a5040'));
    look(FX + 0.2, lerp(2.4, 2.2, ease(t / 3.4)), lerp(-0.4, -0.8, ease(t / 3.4)), FX, 1.2, -2.6, 56); }
  else { const c = t - 3.4; S.aim(TX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.75, '#06060a');
    TILES6.forEach((tl, i) => { tl.visible = c > 0.2 + i * 0.3; tl.rotation.y = Math.max(0, 1 - (c - 0.2 - i * 0.3) * 4) * 1.5; });
    look(TX, 1.6, lerp(4.6, 4.0, ease(clamp(c / 3.6))), TX, 1.6, -3, 62); }
  pin(tName, 1.05); pin(tTitle, 1.05);
  if (!late) tName.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（通信室に戻る）
  shotRadio(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRadio(t, 0) },
  { a: 9, b: 17, f: shotCall },
  { a: 17, b: 25, f: shotHouse },
  { a: 25, b: 33, f: shotDaily },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '毎日、意味のわからない<br>文字の通信が届く。'],
  [4.6, 9.0, '誰にも読めない、<br>敵の暗号。'],
  [9.2, 13.2, '主人公は、人づきあいが苦手な<br>天才数学者。'],
  [13.2, 17.0, '極秘の解読チームに<br>呼ばれる。'],
  [17.2, 21.0, '戦争中の、<br>田舎の大きなお屋敷。'],
  [21.0, 25.0, '仲間を見下して、<br>ひとりで機械の設計に没頭。'],
  [25.2, 29.0, '暗号の決まりは、<br>毎日変わる。'],
  [29.0, 33.0, '新聞のクロスワードで、<br>仲間を探す。'],
  [33.2, 37.4, '2014年の、<br>アメリカとイギリスの映画。'],
  [37.4, 41.8, '第二次世界大戦の、<br>実話がもと。'],
  [42.2, 45.6, '敵の暗号機の名前は、<br>エニグマ。'],
  [45.6, 49.0, 'タイトルは、<br>「まねっこ」のゲーム。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>イミテーション・ゲーム。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q267', v2: true, answer: 'イミテーション・ゲーム／エニグマと天才数学者の秘密',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 26710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'meter', 0.3], [2.4, 'bubble'], [4.8, 'bubble'], [5.3, 'bubble'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.2, 'poof'], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [26.0, 'poof'], [27.0, 'poof'], [28.0, 'poof'], [29.4, 'whoosh'], [31.6, 'bubble'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [37.8, 'drone', 0.4], [42.0, 'whoosh'], [42.6, 'meter', 0.4], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'イミテーション・ゲーム': 'イミテーション・ゲーム', '毎日': 'まいにち', '意味のわからない': 'いみのわからない', '文字の通信': 'もじのつうしん', '届く': 'とどく', '誰にも読めない': 'だれにもよめない', '敵の暗号': 'てきのあんごう', '主人公': 'しゅじんこう', '人づきあいが苦手な': 'ひとづきあいがにがてな', '天才数学者': 'てんさいすうがくしゃ', '極秘の解読チーム': 'ごくひのかいどくチーム', '呼ばれる': 'よばれる', '戦争中': 'せんそうちゅう', '田舎の大きなお屋敷': 'いなかのおおきなおやしき', '仲間を見下して': 'なかまをみくだして', '機械の設計に没頭': 'きかいのせっけいにぼっとう', '暗号の決まり': 'あんごうのきまり', '毎日変わる': 'まいにちかわる', '新聞': 'しんぶん', '仲間を探す': 'なかまをさがす', '2014年': 'にせんじゅうよねん', 'アメリカとイギリスの映画': 'アメリカとイギリスのえいが', '第二次世界大戦': 'だいにじせかいたいせん', '実話': 'じつわ', '暗号機の名前': 'あんごうきのなまえ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n毎日、意味のわからない文字の通信が届く。誰にも読めない、敵の暗号。主人公は、人づきあいが苦手な天才数学者。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'イミテーション・<br>ゲーム<span style="display:block;font-size:52px;margin-top:16px">エニグマと天才数学者の秘密</span>', info: 'Prime Video・U-NEXT｜映画・115分', answerSize: 104 });
