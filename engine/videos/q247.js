import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #247 007 スカイフォール（映画・イギリス・2012年／日本公開2012年12月1日・143分。Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/007-sukaihuoru（定額：Amazon Prime Video）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/27440（見放題）で2026/12/16確認。
//   Filmarks 3.9・レビュー84,375件 filmarks.com/movies/27440（上映日 2012年12月01日・143分））
// 確かめた事実（2026/12/16）：
//   ・ja.wikipedia.org 007 スカイフォール：2012年のスパイアクション映画、「ジェームズ・ボンド」シリーズ第23作。監督サム・メンデス。
//     アデルが作詞・作曲した主題歌「スカイフォール」。1962年に始まったシリーズの50周年記念作品。ダニエル・クレイグがボンドを演じる3作目。
//     冒頭、仲間（新人女性エージェント）がボスの命令で発砲し、主人公の肩に被弾。高架橋から峡谷に落下し行方不明。3ヵ月後、公式に死亡が認定される。
//     トルコ南西部のビーチで秘かに過ごしていた主人公は、本部爆破のニュースを見て戻る。本部機能は地下壕に移転。復帰試験の成績は惨憺たるもの。
//     ネオンに照らされる高層ビルで狙撃者を追う。海上に浮かぶ豪華な中国宮殿風カジノ。敵は元MI6エージェントで、上司（M）に見捨てられ、Mを深く恨む。
//     最後はスコットランドのグレンコーの荒野にある、空き家となった主人公の生家「スカイフォール」へ向かう
// 構成（ヒント6段）：1 仲間の弾が当たり、高い橋から谷へ落ちた男・3か月後、彼は死んだことにされていた → 2 本部が爆破され、組織は地下へ・戻ってきた男、復帰テストの成績はさんざん
//   → 3 ネオンの高層ビルで、狙撃者を追う・海に浮かぶ、宮殿のようなカジノ → 4 敵は、組織に見捨てられた元スパイ・狙うのは、組織の女性のボス
//   → 5 2012年の、イギリスのスパイ映画・人気シリーズの、50周年の記念作 → 6 決め手：最後に向かうのは、スコットランドの荒野の生家・主題歌は、アデル
// 結末・ボスの運命・最後の戦いの中身は言わない。人物・組織・街・家の名前は字幕・札・小物に出さない（ファイル・画面・看板は文字なし）。
//   俳優の顔・ポスター・ロゴ・銃口のオープニング・テーマ曲・有名な場面の構図（列車の屋根の格闘・ガラス張りのビルの影の格闘・霧の荒野の車と家）は使わない。人と建物は汎用の3D
const S = quizStage({ bg: '#141822', floor: '#262a32', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(24710);

const AGENT = { skin: '#f0c8a8', hair: '#c8a878', shirt: '#2a2e3a', pants: '#2a2e3a', tie: true };
const AGENT_B = { skin: '#f0c8a8', hair: '#c8a878', shirt: '#e8e4dc', pants: '#c8b890' };
const BOSS = { skin: '#f0d0b8', hair: '#e8e4dc', shirt: '#3a3a48', pants: '#3a3a48', long: false };
const FOE = { skin: '#f0d0b0', hair: '#f0e0a0', shirt: '#e8e4dc', pants: '#3a3a40' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }

// ---------- 1段目. 深い谷にかかる高いアーチの橋（x=20）。赤い光の一発のあと、スーツの男が谷底の川へ落ちていく → 明るい浜辺で、ひとりグラスを持つ男 ----------
const AX = 20;
{ for (const s of [-1, 1]) { const cl = box(14, 30, 30, mat('#6a5a48')); cl.position.set(AX + s * 14, 3, -20); qs.add(cl); }
  const river = box(14, 0.05, 40, mat('#2a5a6a')); river.position.set(AX, -11.9, -20); qs.add(river);
  const deck = box(14, 0.6, 2.4, mat('#a89880')); deck.position.set(AX, 18, -20); qs.add(deck);
  for (let i = 0; i < 5; i++) { const p = box(1.2, 30, 1.6, mat('#9a8a72')); p.position.set(AX - 4.8 + i * 2.4, 3, -20); qs.add(p); const a = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.3, 6, 12, Math.PI), mat('#9a8a72')); a.position.set(AX - 3.6 + i * 2.4, 16.4, -20); qs.add(a); } }
const FALL1 = person(AGENT, AX, -18.6, 0, 17);
const FLASH1 = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), gl('#ff3030')); qs.add(FLASH1);
const SPL1 = []; for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), gl('#dff0ff', 0.8)); d.userData.s = [R(), R()]; qs.add(d); SPL1.push(d); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const BCX = AX + 40;
{ const sand = box(30, 0.04, 20, mat('#e8d4a8')); sand.position.set(BCX, 0.02, -6); qs.add(sand); const sea = box(40, 0.05, 30, mat('#3a9ac8')); sea.position.set(BCX, 0.03, -26); qs.add(sea);
  const um = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.5, 10), mat('#e8e4dc')); um.position.set(BCX - 1.2, 2.5, -4.6); qs.add(um); const pole = box(0.06, 2.4, 0.06, mat('#8a6a42')); pole.position.set(BCX - 1.2, 1.2, -4.6); qs.add(pole);
  const tb = box(0.8, 0.7, 0.8, mat('#8a6a42')); tb.position.set(BCX - 0.2, 0.35, -4.4); qs.add(tb); const ch = box(0.7, 0.45, 0.7, mat('#8a6a42')); ch.position.set(BCX + 0.6, 0.25, -4.6); qs.add(ch); }
const BEACH1 = person(AGENT_B, BCX + 0.6, -4.6, -0.6); sit(BEACH1, -0.36);
const GLASS1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 10), gl('#e8b860', 0.85)); qs.add(GLASS1);
const tFall = tag('仲間の弾が当たり、高い橋から谷へ落ちた男', { size: 31, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tFall);
const tDead = tag('3か月後、彼は死んだことにされていた', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tDead);

// ---------- 2段目. 川ぞいの大きな建物の窓から炎（x=100）→ 地下の射撃場、的の外側にばらばらの穴 ----------
const BX = 100;
{ const g = box(40, 0.04, 30, mat('#4a4a50')); g.position.set(BX, 0.02, -8); qs.add(g); const river = box(40, 0.05, 6, mat('#2a3a4a')); river.position.set(BX, 0.04, -1); qs.add(river);
  const hq = box(12, 9, 6, mat('#d8d0b8')); hq.position.set(BX, 4.5, -14); qs.add(hq); const tier = box(8, 3, 4, mat('#c8c0a8')); tier.position.set(BX, 10.5, -14); qs.add(tier);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const w = box(1.2, 1.1, 0.04, gl('#4a6a5a')); w.position.set(BX - 4.4 + c * 1.76, 2 + r * 2.4, -10.96); qs.add(w); } }
const FIRE2 = []; for (let i = 0; i < 10; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.6 + R() * 0.5, 10, 8), gl(['#ff8a2a', '#ffc04a', '#ff5a2a'][i % 3], 0.85)); f.userData.s = [R(), R(), R()]; qs.add(f); FIRE2.push(f); }
const SMOKE2 = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1.0, 8, 6), gl('#3a3a40', 0.5)); m.userData.s = [R(), R()]; qs.add(m); SMOKE2.push(m); }
const RGX = BX + 30;
room(RGX, 8, 16, '#4a4a44', '#3a3a36', -14);
{ for (let i = 0; i < 4; i++) { const l = box(0.6, 0.06, 0.6, gl('#fff0c8')); l.position.set(RGX, 4.9, -12 + i * 3.6); qs.add(l); } const bench = box(3, 1.0, 0.6, mat('#5a4a3a')); bench.position.set(RGX, 0.5, -1.4); qs.add(bench); }
const TARGET2 = new THREE.Group(); { const b = box(1.4, 2.0, 0.04, mat('#e8e4dc')); TARGET2.add(b); const sil = box(0.7, 1.3, 0.01, mat('#2a2a30')); sil.position.set(0, -0.1, 0.03); TARGET2.add(sil); const hd = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), mat('#2a2a30')); hd.position.set(0, 0.75, 0.03); TARGET2.add(hd); }
TARGET2.position.set(RGX, 1.7, -12.6); qs.add(TARGET2);
const HOLES2 = [[-0.55, 0.7], [0.5, -0.6], [-0.6, -0.8], [0.58, 0.85], [0.1, 0.95], [-0.4, 0.15]].map(([x, y]) => { const h = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), mat('#c82a2a')); h.position.set(RGX + x, 1.7 + y, -12.55); qs.add(h); return h; });
const SHOOT2 = person({ ...AGENT, shirt: '#3a3e4a' }, RGX + 0.3, -2.2, Math.PI);
const tBoom = tag('本部が爆破され、組織は地下へ', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tBoom);
const tTest = tag('戻ってきた男、復帰テストの成績はさんざん', { size: 32, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tTest);

// ---------- 3段目. 夜のネオンの高層ビルの中、遠くのビルを狙う狙撃者と、背後から近づく男（x=180）→ 夜の海に浮かぶ、灯りの宮殿のような建物 ----------
const CX = 180;
{ const fl = box(14, 0.04, 10, mat('#1a1a24')); fl.position.set(CX, 0.02, -4); qs.add(fl); const glass = box(14, 6, 0.04, gl('#1a3050', 0.5)); glass.position.set(CX, 3, -8.6); qs.add(glass); }
const NEON3 = []; for (let i = 0; i < 14; i++) { const h = 10 + R() * 22; const b = box(4, h, 4, mat('#0e0e18')); b.position.set(CX - 26 + i * 4, h / 2 - 12, -30 - R() * 10); qs.add(b);
  for (let k = 0; k < 4; k++) { const n = box(3.2, 0.4, 0.04, gl(['#3ae0ff', '#ff3a8a', '#ffd84a', '#8a4aff'][(i + k) % 4])); n.position.set(b.position.x, -8 + k * (h / 4), b.position.z + 2.02); qs.add(n); NEON3.push(n); } }
const SNIPER3 = person({ ...AGENT, shirt: '#1a1a20', hair: '#1a1a1a' }, CX - 1.2, -7.4, Math.PI);
const RIFLE3 = box(0.06, 0.08, 1.2, mat('#0a0a0a')); qs.add(RIFLE3);
const HERO3 = person(AGENT, CX + 2.2, -3.4, -2.6);
const SEX = CX + 40;
{ const sea = box(60, 0.05, 40, mat('#06101c')); sea.position.set(SEX, 0.02, -14); qs.add(sea); }
const PAL3 = new THREE.Group(); { const base = box(10, 1.2, 6, mat('#3a1a14')); base.position.y = 0.6; PAL3.add(base);
  for (let k = 0; k < 3; k++) { const w = 8 - k * 2.2; const fl = box(w, 1.4, 4.4 - k * 1.0, mat('#8a2a1a')); fl.position.y = 1.9 + k * 1.9; PAL3.add(fl);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.72, 0.8, 4), mat('#d8a040')); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.6; rf.position.y = 2.9 + k * 1.9; PAL3.add(rf);
    for (let i = 0; i < 6 - k; i++) { const lw = box(0.5, 0.6, 0.04, gl('#ffd890')); lw.position.set(-w / 2 + 0.9 + i * ((w - 1.8) / Math.max(1, 5 - k)), 1.9 + k * 1.9, 2.24 - k * 0.5); PAL3.add(lw); } } }
PAL3.position.set(SEX, 0, -16); qs.add(PAL3);
const LANT3 = []; for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), gl('#ff5a3a')); l.position.set(SEX - 5 + i * 0.75, 1.4 + Math.sin(i) * 0.1, -12.9); qs.add(l); LANT3.push(l); }
const REF3 = []; for (let i = 0; i < 14; i++) { const r = box(0.4 + R() * 0.8, 0.02, 0.08, gl(['#ffd890', '#ff5a3a'][i % 2], 0.6)); r.position.set(SEX - 5 + R() * 10, 0.06, -12 + R() * 6); qs.add(r); REF3.push(r); }
const tNeon = tag('ネオンの高層ビルで、狙撃者を追う', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tNeon);
const tCasino = tag('海に浮かぶ、宮殿のようなカジノ', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tCasino);

// ---------- 4段目. ガラスの部屋の中、白いシャツの金髪の男が、にやりと笑う（x=260）→ 会議室の長い机の先に、白い髪の女性のボス ----------
const DX = 260;
room(DX, 12, 12, '#2a2e36', '#3a3e46', -8);
{ const cell = new THREE.Group(); for (const [x, z, ry, w] of [[0, -6, 0, 4], [0, -2, 0, 4], [-2, -4, Math.PI / 2, 4], [2, -4, Math.PI / 2, 4]]) { const g = box(w, 3, 0.04, gl('#bfe0ff', 0.25)); g.position.set(x, 1.5, z); g.rotation.y = ry; cell.add(g); }
  cell.position.x = DX; qs.add(cell); const lt = box(3.6, 0.06, 3.6, gl('#e8f4ff')); lt.position.set(DX, 3.05, -4); qs.add(lt); }
const FOE4 = person(FOE, DX, -4.2, 0);
const L4 = new THREE.PointLight('#dfefff', 2.6, 8); L4.position.set(DX, 2.6, -3); qs.add(L4);
const MTX = DX + 30;
room(MTX, 10, 12, '#4a4038', '#3a3028', -9);
{ const tb = box(1.6, 0.08, 7, mat('#5a3a24')); tb.position.set(MTX, 0.8, -4.6); qs.add(tb); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const ch = box(0.5, 0.9, 0.5, mat('#2a2220')); ch.position.set(MTX + s * 1.2, 0.45, -7 + i * 1.6); qs.add(ch); } }
const BOSS4 = person(BOSS, MTX, -8.4, 0); sit(BOSS4, -0.3);
const CHAIR4 = box(0.8, 1.6, 0.4, mat('#2a1a14')); CHAIR4.position.set(MTX, 0.8, -8.85); qs.add(CHAIR4);
const LAMP4 = new THREE.PointLight('#ffd8a0', 2.2, 8); LAMP4.position.set(MTX, 2.6, -6.4); qs.add(LAMP4);
const tFoe = tag('敵は、組織に見捨てられた元スパイ', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tFoe);
const tBoss = tag('狙うのは、組織の女性のボス', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(tBoss);

// ---------- 5段目. 夜の部屋のテレビ 2012（x=340）→ 50本のろうそくが灯るケーキ ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N12 = tag('2012', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N12);
const CKX = EX + 30;
room(CKX, 10, 8, '#2a2228', '#2a2026', -5);
{ const tb = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.8, 24), mat('#3a2a24')); tb.position.set(CKX, 0.4, -2.8); qs.add(tb); }
const CAKE5 = new THREE.Group(); { const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.4, 28), mat('#f4f0e8')); c1.position.y = 0.2; CAKE5.add(c1); const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.35, 28), mat('#f4f0e8')); c2.position.y = 0.57; CAKE5.add(c2);
  const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.91, 0.91, 0.08, 28), mat('#c8a040')); rib.position.y = 0.2; CAKE5.add(rib); } CAKE5.position.set(CKX, 0.8, -2.8); qs.add(CAKE5);
const CAND5 = []; for (let i = 0; i < 50; i++) { const ring = i < 30 ? 0 : 1; const n = ring ? 20 : 30; const a = (i - (ring ? 30 : 0)) / n * Math.PI * 2; const r = ring ? 0.45 : 0.78; const y = ring ? 1.55 : 1.18;
  const g = new THREE.Group(); const c = box(0.025, 0.14, 0.025, mat('#f0e8d0')); c.position.y = 0.07; g.add(c); const f = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), gl('#ffcf5a')); f.position.y = 0.16; g.add(f); g.position.set(CKX + Math.cos(a) * r, y, -2.8 + Math.sin(a) * r); qs.add(g); CAND5.push(g); }
const LC5 = new THREE.PointLight('#ffc860', 2.4, 6); LC5.position.set(CKX, 2.2, -2.4); qs.add(LC5);
const N50 = tag('50', { size: 100, w: 260, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N50);
const t2012 = tag('2012年の、イギリスのスパイ映画', { size: 42, w: 960, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(t2012);
const t50 = tag('人気シリーズの、50周年の記念作', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(t50);

// ---------- 6段目. 決め手（x=420）。くもり空の荒れた丘に、ぽつんと建つ石の家 → 暗い部屋のマイクスタンドと、ゆっくり流れる音符 ----------
const FX = 420;
{ const g = box(60, 0.04, 40, mat('#5a6a4a')); g.position.set(FX, 0.02, -14); qs.add(g); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(8 + R() * 6, 10 + R() * 8, 5), mat(['#4a5a44', '#5a6450', '#3e4a3a'][i % 3])); m.position.set(FX - 30 + i * 10, 4, -42); qs.add(m); }
  for (let i = 0; i < 30; i++) { const b = box(0.4 + R() * 0.6, 0.2, 0.4 + R() * 0.6, mat('#7a6a4a')); b.position.set(FX - 12 + R() * 24, 0.1, -4 - R() * 20); qs.add(b); } }
const HOUSE6 = new THREE.Group(); { const b = box(5, 3.6, 3.4, mat('#8a8478')); b.position.y = 1.8; HOUSE6.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(4, 1.8, 4), mat('#3a3a40')); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.7; rf.position.y = 4.5; HOUSE6.add(rf);
  for (const s of [-1, 1]) { const ch = box(0.6, 1.4, 0.6, mat('#7a746a')); ch.position.set(s * 2, 4.8, 0); HOUSE6.add(ch); } for (const x of [-1.4, 1.4]) { const w = box(0.7, 0.9, 0.04, gl('#3a4048')); w.position.set(x, 2.2, 1.72); HOUSE6.add(w); } const d = box(0.9, 1.7, 0.04, mat('#3a2a20')); d.position.set(0, 0.85, 1.72); HOUSE6.add(d); }
HOUSE6.position.set(FX, 0, -16); qs.add(HOUSE6);
const STGX = FX + 40;
room(STGX, 10, 8, '#141218', '#1a161c', -5);
const STAND6 = new THREE.Group(); { const st = box(0.04, 1.6, 0.04, mat('#2a2a2a')); st.position.y = 0.8; STAND6.add(st); const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16), mat('#2a2a2a')); STAND6.add(ft); const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.24, 12), mat('#9a9aa0')); mic.position.set(0, 1.72, 0.06); mic.rotation.x = 0.5; STAND6.add(mic); }
STAND6.position.set(STGX, 0, -2.8); qs.add(STAND6);
const SP6 = new THREE.SpotLight('#ffe8c0', 0, 12, 0.35, 0.5, 1); SP6.position.set(STGX, 5.5, -1.6); SP6.target.position.set(STGX, 0, -2.8); qs.add(SP6); qs.add(SP6.target);
const NOTES6 = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), gl('#e6b450')); h.scale.set(1.3, 1, 0.6); g.add(h); const st = box(0.025, 0.3, 0.025, gl('#e6b450')); st.position.set(0.1, 0.15, 0); g.add(st); g.userData.p = i / 6; qs.add(g); NOTES6.push(g); }
const tHome = tag('最後に向かうのは、スコットランドの荒野の生家', { size: 30, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tHome);
const tSong = tag('主題歌は、アデル', { size: 48, w: 720, bg: '#e6b450', color: '#14161c', sx: 1.7 }); qs.add(tSong);

// ---------- shots ----------
const ALL = [tFall, tDead, tBoom, tTest, tNeon, tCasino, tFoe, tBoss, t2012, t50, tHome, tSong, Q1, N12, N50];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP6.intensity = 0; }

function shotFall(t, quiz = 0) { // 1段目 0〜9：仲間の弾が当たり、高い橋から谷へ落ちた男。3か月後、彼は死んだことにされていた（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 0.5 : t;
  SPL1.forEach(d => d.visible = false);
  if (k < 4.6) { S.aim(AX, -20); S.hemi.intensity = 1.0; S.key.intensity = 1.0; qs.background.set('#9ab8d0'); qs.fog.color.set('#9ab8d0');
    const hit = k > 0.8; FLASH1.visible = k > 0.7 && k < 1.0; FLASH1.position.set(AX + 0.3, 18.4 + 1.5, -18.5);
    const u = ease(clamp((k - 0.9) / 3.4)); FALL1.position.set(AX + u * 0.6, 18.3 - u * 29, -18.6 + u * 1.2); FALL1.rotation.set(-u * 1.4, 0, u * 0.6);
    FALL1.userData.arms.forEach((a, i) => { a.rotation.x = hit ? -2.6 : 0; a.rotation.z = (i ? -1 : 1) * (hit ? 0.8 : 0); }); FALL1.userData.legs.forEach((l, i) => l.rotation.x = hit ? (i ? 0.5 : -0.4) : 0);
    if (k > 4.3) SPL1.forEach(d => { const [a, b] = d.userData.s; const v = clamp((k - 4.3) / 0.4); d.position.set(AX + 0.6 + (a - 0.5) * 3 * v, -11.8 + b * 3 * v, -17.4 + (b - 0.5) * 2); d.visible = true; });
    const d = ease(clamp((k - 0.9) / 3.4)); look(AX + lerp(7, 4, d), FALL1.position.y + lerp(-1.0, 3.0, d), lerp(2, -8, d), AX + 0.4, FALL1.position.y + 0.8, -18.6, 60);
    pin(Q1, 0.62, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.6; FLASH1.visible = false; S.aim(BCX, -6); S.hemi.intensity = 1.4; S.key.intensity = 1.6; qs.background.set('#bfe4ff'); qs.fog.color.set('#bfe4ff');
    BEACH1.userData.arms[1].rotation.x = -1.4; BEACH1.updateMatrixWorld(); const a = BEACH1.userData.arms[1]; a.updateMatrixWorld(); GLASS1.position.copy(new THREE.Vector3(0, -0.68, 0.08).applyMatrix4(a.matrixWorld)); GLASS1.visible = true;
    BEACH1.userData.head.rotation.y = 0.4;
    const v = ease(clamp(c / 4.4)); look(BCX + lerp(-1.4, -1.0, v), lerp(1.6, 1.5, v), lerp(-1.0, -1.6, v), BCX + 0.4, 0.9, -4.8, 56); }
  if (k < 4.6) GLASS1.visible = false;
  pin(tFall, 1.05); pin(tDead, 1.05);
  if (!quiz) { tFall.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tFall.visible = false; tDead.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotHQ(t) { // 2段目 9〜17：本部が爆破され、組織は地下へ。戻ってきた男、復帰テストの成績はさんざん
  base(); lift(0);
  FIRE2.forEach(f => f.visible = false); SMOKE2.forEach(m => m.visible = false);
  if (t < 4.3) { S.aim(BX, -12); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.8, '#0a0608');
    const b = clamp((t - 0.6) / 0.6);
    FIRE2.forEach(f => { const [a, c, d] = f.userData.s; f.visible = t > 0.6; f.position.set(BX - 2 + a * 4, 4.2 + c * 3 * b, -10.6 + d); f.scale.setScalar(0.4 + b * (0.8 + Math.sin(t * 8 + a * 9) * 0.15)); });
    SMOKE2.forEach(m => { const [a, c] = m.userData.s; m.visible = t > 1.0; m.position.set(BX - 3 + a * 6, 7 + ((t - 1) * 0.8 + c * 3) % 5, -11); });
    const u = ease(t / 4.3); look(BX + lerp(-4, -3, u), lerp(2.0, 2.4, u), lerp(6, 4.6, u), BX, 5, -12, 60); }
  else { const c = t - 4.3; S.aim(RGX, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.5;
    SHOOT2.userData.arms[0].rotation.x = -1.55; SHOOT2.userData.arms[1].rotation.x = -1.5; SHOOT2.userData.arms[0].rotation.z = Math.sin(c * 7) * 0.08;
    HOLES2.forEach((h, i) => h.visible = c > 0.4 + i * 0.45);
    const v = ease(clamp(c / 3.7)); look(RGX + lerp(1.2, 1.0, v), lerp(1.8, 1.75, v), lerp(-5.4, -6.4, v), RGX - 0.2, 1.6, -12.6, 56); }
  pin(tBoom, 1.05); pin(tTest, 1.05);
  tBoom.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoom.visible = false; tTest.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotNeon(t) { // 3段目 17〜25：ネオンの高層ビルで、狙撃者を追う。海に浮かぶ、宮殿のようなカジノ
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -4); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.92, '#02030a');
    NEON3.forEach((n, i) => n.visible = Math.sin(t * 2.5 + i * 1.3) > -0.8);
    SNIPER3.userData.arms.forEach(a => a.rotation.x = -1.5); SNIPER3.updateMatrixWorld(); RIFLE3.position.copy(new THREE.Vector3(0.05, 1.32, 0.6).applyMatrix4(SNIPER3.matrixWorld)); RIFLE3.rotation.y = SNIPER3.rotation.y;
    const w = ease(clamp(t / 3.6)); HERO3.position.set(lerp(CX + 2.4, CX + 0.2, w), 0, lerp(-3.2, -5.8, w)); poseWalk(HERO3, t * 4, w < 1 ? 0.35 : 0); HERO3.rotation.y = Math.atan2(-1.4, -2.6);
    const u = ease(t / 4.3); look(CX + lerp(4.6, 4.2, u), lerp(1.9, 1.85, u), lerp(-2.2, -2.8, u), CX - 0.4, 1.4, -7, 58); }
  else { const c = t - 4.3; S.aim(SEX, -16); S.hemi.intensity = 0.35; S.key.intensity = 0.25; S.darken(0.9, '#030510');
    LANT3.forEach((l, i) => l.position.y = 1.4 + Math.sin(c * 2 + i) * 0.08); REF3.forEach((r, i) => r.scale.x = 1 + Math.sin(c * 3 + i) * 0.2);
    const v = ease(clamp(c / 3.7)); look(SEX + lerp(-6, -4, v), lerp(2.2, 2.6, v), lerp(4, 2, v), SEX, 3.6, -16, 56); }
  pin(tNeon, 1.05); pin(tCasino, 1.05);
  tNeon.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNeon.visible = false; tCasino.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFoe(t) { // 4段目 25〜33：敵は、組織に見捨てられた元スパイ。狙うのは、組織の女性のボス
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#04060a');
    FOE4.userData.arms.forEach((a, i) => { a.rotation.x = -0.2; a.rotation.z = (i ? -1 : 1) * 0.15; }); FOE4.userData.head.rotation.z = 0.15 + Math.sin(t) * 0.05; FOE4.userData.head.rotation.y = t > 2 ? -0.2 : 0;
    const u = ease(t / 4.3); look(DX + lerp(0.8, 0.5, u), lerp(1.8, 1.75, u), lerp(-0.6, -1.4, u), DX, 1.6, -4.2, 54); }
  else { const c = t - 4.3; S.aim(MTX, -6); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.4, '#0a0806');
    BOSS4.userData.arms.forEach(a => a.rotation.x = -1.2); BOSS4.userData.head.rotation.x = -0.05;
    const v = ease(clamp(c / 3.7)); look(MTX + lerp(0.2, 0.1, v), lerp(2.0, 1.9, v), lerp(-2.0, -4.0, v), MTX, 1.3, -8.4, 54); }
  pin(tFoe, 1.05); pin(tBoss, 1.05);
  tFoe.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFoe.visible = false; tBoss.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2012年の、イギリスのスパイ映画。人気シリーズの、50周年の記念作
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N12.position.set(EX, 1.3, -4.6); N12.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(CKX, -3); S.hemi.intensity = 0.25; S.key.intensity = 0.15; S.darken(0.9, '#040304');
    CAND5.forEach((g, i) => { g.visible = c > i * 0.025; g.children[1].scale.setScalar(1 + Math.sin(c * 12 + i) * 0.2); });
    N50.userData.pop((c - 1.6) / 0.3);
    const v = ease(clamp(c / 4.7)); look(CKX + lerp(0.4, 0.2, v), lerp(2.6, 2.4, v), lerp(0.6, 0.0, v), CKX, 1.2, -2.8, 56); pin(N50, 0.25, 3.4, 0.75); }
  pin(t2012, 1.05); pin(t50, 1.05);
  t2012.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2012.visible = false; t50.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHome(t) { // 6段目 42〜49（決め手）：最後に向かうのは、スコットランドの荒野の生家。主題歌は、アデル
  base(); lift(0);
  const late = t > 3.4;
  NOTES6.forEach(n => n.visible = false);
  if (!late) { S.aim(FX, -16); S.hemi.intensity = 0.8; S.key.intensity = 0.5; qs.background.set('#8a949c'); qs.fog.color.set('#8a949c');
    const u = ease(t / 3.4); look(FX + lerp(-6, -4.5, u), lerp(2.0, 2.2, u), lerp(2, 0, u), FX, 2.4, -16, 56); }
  else { const c = t - 3.4; S.aim(STGX, -3); S.hemi.intensity = 0.25; S.key.intensity = 0.15; S.darken(0.9, '#040306'); SP6.intensity = 5;
    NOTES6.forEach((n, i) => { const u = (c * 0.3 + n.userData.p) % 1; n.position.set(STGX - 1 + n.userData.p * 2, 1.4 + u * 1.4, -2.6 + Math.sin(u * 6 + i) * 0.3); n.visible = true; });
    const v = ease(clamp(c / 3.6)); look(STGX + lerp(0.6, 0.4, v), lerp(1.9, 1.8, v), lerp(0.8, 0.2, v), STGX, 1.4, -2.8, 56); }
  pin(tHome, 1.05); pin(tSong, 1.05);
  if (!late) tHome.userData.pop((t - 0.3) / 0.35); else tSong.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（橋に戻る）
  shotFall(0.5, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotFall(t, 0) },
  { a: 9, b: 17, f: shotHQ },
  { a: 17, b: 25, f: shotNeon },
  { a: 25, b: 33, f: shotFoe },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotHome },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '仲間の弾が当たり、<br>高い橋から谷へ落ちた男。'],
  [4.6, 9.0, '3か月後、<br>彼は死んだことにされていた。'],
  [9.2, 13.2, '本部が爆破され、<br>組織は地下へ。'],
  [13.2, 17.0, '戻ってきた男、<br>復帰テストの成績はさんざん。'],
  [17.2, 21.0, 'ネオンの高層ビルで、<br>狙撃者を追う。'],
  [21.0, 25.0, '海に浮かぶ、<br>宮殿のようなカジノ。'],
  [25.2, 29.0, '敵は、組織に<br>見捨てられた元スパイ。'],
  [29.0, 33.0, '狙うのは、<br>組織の女性のボス。'],
  [33.2, 37.4, '2012年の、<br>イギリスのスパイ映画。'],
  [37.4, 41.8, '人気シリーズの、<br>50周年の記念作。'],
  [42.2, 45.6, '最後に向かうのは、<br>スコットランドの荒野の生家。'],
  [45.6, 49.0, '主題歌は、<br>アデル。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>007 スカイフォール。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q247', v2: true, answer: '007 スカイフォール',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 24710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 4.4, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.45], [0.3, 'whoosh'], [0.8, 'poof', 0.4], [1.2, 'whoosh'], [4.4, 'poof', 0.5], [4.8, 'whoosh'], [9.0, 'whoosh'], [9.6, 'poof', 0.6], [13.4, 'whoosh'], [14.0, 'meter', 0.3], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '007': 'ダブルオーセブン', 'スカイフォール': 'スカイフォール', '仲間の弾': 'なかまのたま', '当たり': 'あたり', '高い橋から谷へ落ちた男': 'たかいはしからたにへおちたおとこ', '3か月後': 'さんかげつご', '彼': 'かれ', '死んだ': 'しんだ', '本部が爆破され': 'ほんぶがばくはされ', '組織は地下へ': 'そしきはちかへ', '戻ってきた男': 'もどってきたおとこ', '復帰テスト': 'ふっきテスト', '成績': 'せいせき', '高層ビル': 'こうそうビル', '狙撃者を追う': 'そげきしゃをおう', '海に浮かぶ': 'うみにうかぶ', '宮殿': 'きゅうでん', '敵は': 'てきは', '組織に': 'そしきに', '見捨てられた元スパイ': 'みすてられたもとスパイ', '狙う': 'ねらう', '組織の女性のボス': 'そしきのじょせいのボス', '2012年': 'にせんじゅうにねん', 'スパイ映画': 'スパイえいが', '人気シリーズ': 'にんきシリーズ', '50周年の記念作': 'ごじゅっしゅうねんのきねんさく', '最後に向かう': 'さいごにむかう', '荒野の生家': 'こうやのせいか', '主題歌': 'しゅだいか', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n仲間の弾が当たり、高い橋から谷へ落ちた男。3か月後、彼は死んだことにされていた。本部が爆破され、組織は地下へ。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', '映画好き', '洋画', 'スパイ映画'],
  },
});
applyQuizCards({ answer: '007<br>スカイフォール', info: 'Prime Video｜映画・143分', answerSize: 112 });
