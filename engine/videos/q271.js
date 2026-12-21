import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #271 デッドプール＆ウルヴァリン（映画・アメリカ・2024年／日本公開2024年7月24日・128分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/deadpool-3（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/105671/vod（ディズニープラス 見放題）で2026/12/21確認。
//   Filmarks 4.0・レビュー74,429件 filmarks.com/movies/105671）
// 確かめた事実（2026/12/21）：
//   ・Filmarks の作品ページ：上映日 2024年07月24日・アメリカ・128分・アクション コメディ・監督 ショーン・レヴィ
//   ・ja.wikipedia.org デッドプール&ウルヴァリン：2024年のアメリカのスーパーヒーロー映画。デッドプール シリーズの第3弾。今作からマーベル・シネマティック・ユニバースに組み込まれる。
//     主人公はヒーローを引退し、中古車セールスマンとして平凡な生活を送っていた。誕生日の日、時間変異取締局のエージェントが現れ連行される。
//     主人公の時間軸は、要の存在だった男が死亡したため滅亡へ向かっていると知る。マルチバースを訪れて代わりを探し、バーで酔いつぶれている男を連れ帰る。
//     互いに相いれない2人は、砂漠のような虚無の世界で戦う。主人公は人体実験で不死身に近い治癒能力を得た傭兵
// 構成（ヒント6段）：1 ヒーローを引退して、車を売る男・ある日、時間を守る組織に連れて行かれる → 2 主人公は、不死身の体を持つおしゃべりな傭兵・自分の世界が、消えかけていると知る
//   → 3 いくつもの世界を渡り歩いて、人探し・見つけたのは、バーで酔いつぶれた男 → 4 相性最悪の2人が、組むことになる・砂漠のような世界で、殴り合いが止まらない
//   → 5 2024年の、アメリカ映画・マーベルのヒーロー映画、シリーズ3作目 → 6 決め手：相棒は、手から3本の爪が伸びる男・タイトルは、2人のヒーロー名を「＆」でつなぐ
// 結末・敵の正体・戦いの行方・登場するほかのヒーローは言わない。人物の名前・組織名は字幕・札・小物に出さない（看板・画面は文字なし）。
//   俳優の顔・ポスター・ロゴ・ヒーローのマスクやマークや衣装の形・有名な場面の構図は使わない。人・車・建物は汎用の3D、爪は無地の金属の板
const S = quizStage({ bg: '#1e2230', floor: '#3a3a40', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(27110);

const WADE = { skin: '#d8a088', hair: '#2a1a14', shirt: '#a82a2a', pants: '#2a2a30' };
const LOG = { skin: '#e0b090', hair: '#1a1410', shirt: '#5a4a3a', pants: '#2a3048' };
const AGENT = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#c89878'][i % 3], hair: ['#2a2018', '#6a4a2a', '#1a1410'][i % 3], shirt: '#8a6a44', pants: '#8a6a44', tie: true });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function car(color) { const g = new THREE.Group(); const b = box(3.4, 0.7, 1.6, mat(color)); b.position.y = 0.6; g.add(b); const tp = box(1.8, 0.55, 1.45, mat(color)); tp.position.set(-0.2, 1.2, 0); g.add(tp);
  const win = box(1.82, 0.4, 1.47, gl('#a8c8e0', 0.8)); win.position.set(-0.2, 1.22, 0); g.add(win);
  for (const s of [-1, 1]) for (const x of [-1.1, 1.1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), mat('#1a1a1e')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.32, s * 0.8); g.add(w); }
  qs.add(g); return g; }
function portal(c) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.12, 10, 40), gl(c)); const d = new THREE.Mesh(new THREE.CircleGeometry(1.2, 30), gl(c, 0.25)); r.add(d); qs.add(r); return r; }
function claws(color = '#d8dce4') { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness: 0.2 }); for (let i = 0; i < 3; i++) { const b = box(0.03, 0.75, 0.05, m); b.position.set((i - 1) * 0.07, -0.95, 0.04); g.add(b); } return g; }

// ---------- 1段目. 中古車の店（x=20）。旗の下で車を拭く男 → 茶色いスーツの集団に囲まれて、光の扉へ ----------
const AX = 20;
{ const lot = box(30, 0.04, 16, mat('#5a5a5e')); lot.position.set(AX, 0.03, -4); qs.add(lot);
  const office = box(6, 3.4, 3, mat('#e8e0d0')); office.position.set(AX + 6, 1.7, -10); qs.add(office); const win = box(4, 1.4, 0.05, gl('#a8c8e0')); win.position.set(AX + 6, 1.8, -8.47); qs.add(win);
  for (let i = 0; i < 9; i++) { const f = box(0.6, 0.4, 0.02, mat(['#e24050', '#e8c04a', '#4a8ae8'][i % 3])); f.position.set(AX - 8 + i * 2, 4.2 - (i % 2) * 0.15, -7.5); f.rotation.z = (i % 2 ? 0.2 : -0.2); qs.add(f); }
  const line = box(18, 0.02, 0.02, mat('#d8d8d8')); line.position.set(AX, 4.4, -7.5); qs.add(line); }
const CARS1 = ['#3a6ab0', '#e8e4dc', '#5a5a5e', '#c8a040'].map((c, i) => { const v = car(c); v.position.set(AX - 6 + i * 4.2, 0, -4.4); v.rotation.y = 0.3; return v; });
const WADE1 = person(WADE, AX - 1.0, -2.6, 0.3);
const RAG1 = box(0.3, 0.05, 0.3, mat('#e8c04a')); WADE1.userData.arms[1].add(RAG1); RAG1.position.set(0, -0.68, 0);
const AG1 = [0, 1, 2].map(i => person(AGENT(i), AX + 5 + i * 1.0, -1.0 - (i % 2) * 0.6, -Math.PI / 2));
const DOOR1 = portal('#e8a03a'); DOOR1.position.set(AX + 4, 1.5, -2.6); DOOR1.rotation.y = -0.6;
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tRetire = tag('ヒーローを引退して、車を売る男', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tRetire);
const tTaken = tag('ある日、時間を守る組織に連れて行かれる', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tTaken);

// ---------- 2段目. 白い部屋（x=100）、しゃべり続ける男と吹き出し、腕の傷がすぐ消える → 宇宙（x=130）、ひびが入って薄れていく青い星 ----------
const BX = 100;
{ const fl = box(10, 0.04, 8, mat('#c8c0b0')); fl.position.set(BX, 0.03, -2); qs.add(fl); const bw = box(10, 5, 0.2, mat('#d8ccb0')); bw.position.set(BX, 2.5, -5); qs.add(bw);
  for (let i = 0; i < 3; i++) { const c = box(1.6, 0.8, 0.05, mat('#8a6a44')); c.position.set(BX - 3 + i * 3, 3.6, -4.88); qs.add(c); } }
const WADE2 = person(WADE, BX, -2.6, 0.2);
const TALK2 = ['ペラペラ', '！？', 'ねえ聞いてる？'].map((s, i) => { const t = tag(s, { size: 54, w: 140 + s.length * 64, h: 120, bg: '#f4f4f4', color: '#14161c', sx: 0.5 + s.length * 0.18 }); qs.add(t); return t; });
const CUT2 = box(0.04, 0.3, 0.02, gl('#e83030')); WADE2.userData.arms[0].add(CUT2); CUT2.position.set(0, -0.3, 0.1);
const SPX = BX + 30;
const STARS2 = []; for (let i = 0; i < 60; i++) { const s = box(0.05, 0.05, 0.05, gl('#ffffff')); s.position.set(SPX - 14 + R() * 28, R() * 16 - 2, -14 - R() * 6); qs.add(s); STARS2.push(s); }
const PLANET2 = new THREE.Mesh(new THREE.SphereGeometry(2.4, 32, 24), new THREE.MeshStandardMaterial({ color: '#3a7ac8', transparent: true, opacity: 1, emissive: '#0a1a30' })); PLANET2.position.set(SPX, 3, -8); qs.add(PLANET2);
const CRACK2 = []; for (let i = 0; i < 9; i++) { const c = box(1.6 + R(), 0.05, 0.05, gl('#ffd060')); c.position.set(SPX + (R() - 0.5) * 2.4, 3 + (R() - 0.5) * 2.4, -5.65); c.rotation.z = R() * Math.PI; qs.add(c); CRACK2.push(c); }
const BITS2 = []; for (let i = 0; i < 24; i++) { const b = box(0.2, 0.2, 0.2, mat('#3a7ac8')); b.userData.d = new THREE.Vector3(R() - 0.5, R() - 0.5, R() * 0.5).normalize(); qs.add(b); BITS2.push(b); }
const tMerc = tag('主人公は、不死身の体を持つおしゃべりな傭兵', { size: 32, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tMerc);
const tFade = tag('自分の世界が、消えかけていると知る', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tFade);

// ---------- 3段目. 光の扉が並ぶ回廊（x=180）を走り抜ける → 薄暗いバー（x=210）、カウンターで酔いつぶれた男 ----------
const CX = 180;
{ const fl = box(12, 0.04, 40, mat('#2a2438')); fl.position.set(CX, 0.03, -14); qs.add(fl); }
const PORTS3 = ['#e8a03a', '#4ac0e8', '#a04ae8', '#4ae88a', '#e84a6a'].map((c, i) => { const p = portal(c); p.position.set(CX, 1.5, -4 - i * 6); return p; });
const WADE3 = person(WADE, CX, -2, Math.PI);
const BRX = CX + 30;
{ const fl = box(12, 0.04, 8, mat('#4a3020')); fl.position.set(BRX, 0.03, -2); qs.add(fl); const bw = box(12, 5, 0.2, mat('#3a2418')); bw.position.set(BRX, 2.5, -5); qs.add(bw);
  const ctr = box(6, 1.1, 0.9, mat('#5a3a20')); ctr.position.set(BRX, 0.55, -2.6); qs.add(ctr); const top = box(6.2, 0.08, 1.1, mat('#7a5030')); top.position.set(BRX, 1.12, -2.6); qs.add(top);
  for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 10), gl(['#6a8a3a', '#8a4a2a', '#c8a050', '#4a6a8a'][i % 4], 0.85)); b.position.set(BRX - 3 + i * 0.45, 2.0 + (i % 2) * 0.8, -4.7); qs.add(b); }
  const lamp = new THREE.PointLight('#ffb060', 2.2, 8); lamp.position.set(BRX, 3, -1.6); qs.add(lamp); }
const LOG3 = person(LOG, BRX + 0.6, -2.0, Math.PI); LOG3.userData.legs.forEach(l => l.rotation.x = -1.4); LOG3.position.y = -0.1; LOG3.rotation.x = -0.25;
LOG3.userData.head.rotation.x = 0.7; LOG3.userData.arms.forEach(a => a.rotation.x = -1.4);
const GLASS3 = [0, 1, 2, 3].map(i => { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.16, 10), gl('#e8c070', 0.7)); g.position.set(BRX - 0.4 + i * 0.32, 1.24, -2.5 + (i % 2) * 0.15); if (i === 3) { g.rotation.z = Math.PI / 2; g.position.y = 1.2; } qs.add(g); return g; });
const WADE3B = person(WADE, BRX - 1.4, -1.2, Math.PI * 0.8);
const tWorlds = tag('いくつもの世界を渡り歩いて、人探し', { size: 36, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tWorlds);
const tBar = tag('見つけたのは、バーで酔いつぶれた男', { size: 36, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tBar);

// ---------- 4段目. 背中合わせでそっぽを向く2人（x=260）と、間に走る火花 → 砂漠のような世界（x=290）、砂ぼこりの中で取っ組み合い ----------
const DX = 260;
{ const wall = box(12, 8, 0.2, mat('#2a2a34')); wall.position.set(DX, 4, -3.6); qs.add(wall); const fl = box(12, 0.04, 6, mat('#3a3a44')); fl.position.set(DX, 0.03, -1); qs.add(fl); }
const WADE4 = person(WADE, DX - 0.5, -1.6, -Math.PI / 2 + 0.4); const LOG4 = person(LOG, DX + 0.5, -1.6, Math.PI / 2 - 0.4);
WADE4.userData.arms.forEach(a => { a.rotation.x = -0.6; a.rotation.z = 0.6; }); LOG4.userData.arms.forEach(a => { a.rotation.x = -0.6; a.rotation.z = -0.6; });
const ZAP4 = tag('⚡', { size: 90, w: 150, h: 150, bg: '#e6b450', color: '#14161c', sx: 0.42 }); qs.add(ZAP4);
const VS4 = tag('相性 ×', { size: 56, w: 300, h: 120, bg: '#e24050', sx: 0.85 }); qs.add(VS4);
const EX4 = DX + 30;
{ const sand = box(60, 0.04, 40, mat('#c8a46a')); sand.position.set(EX4, 0.03, -12); qs.add(sand);
  for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(3 + R() * 3, 16, 10), mat('#b8945a')); d.scale.y = 0.35; d.position.set(EX4 - 20 + i * 6, 0, -20 - R() * 6); qs.add(d); }
  for (let i = 0; i < 5; i++) { const w = box(0.6 + R(), 2 + R() * 3, 0.6, mat('#6a5a4a')); w.position.set(EX4 - 9 + i * 4.4, 1.2, -9 - R() * 4); w.rotation.z = (R() - 0.5) * 0.6; qs.add(w); } }
const WADE4B = person(WADE, EX4 - 0.5, -2.4, Math.PI / 2); const LOG4B = person(LOG, EX4 + 0.5, -2.4, -Math.PI / 2);
const DUST4 = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.4 + R() * 0.4, 10, 8), gl('#e8d0a0', 0.6)); qs.add(d); DUST4.push(d); }
const tPair = tag('相性最悪の2人が、組むことになる', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tPair);
const tFight = tag('砂漠のような世界で、殴り合いが止まらない', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tFight);

// ---------- 5段目. 夜の部屋（x=340）テレビ 2024 → 映画館の客席（x=370）、スクリーンに 3 の札 ----------
const FX5 = 340;
{ const fl = box(10, 0.04, 8, mat('#6a5040')); fl.position.set(FX5, 0.03, -1.4); qs.add(fl); const bw = box(10, 5, 0.2, mat('#d8ccb8')); bw.position.set(FX5, 2.5, -5.4); qs.add(bw);
  const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(FX5, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(FX5, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, FX5, -1.4, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(FX5, 1.3, -3.8); qs.add(L5);
const N24 = tag('2024', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N24);
const THX = FX5 + 30;
{ const fl = box(14, 0.04, 12, mat('#3a1a20')); fl.position.set(THX, 0.03, -2); qs.add(fl); const scr = box(10, 4.4, 0.1, gl('#e8e8f0')); scr.position.set(THX, 3.4, -8); qs.add(scr);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const s = box(0.8, 0.9, 0.7, mat('#8a2030')); s.position.set(THX - 4 + i * 1.0, 0.45 + r * 0.25, -1 + r * 1.2); qs.add(s); } }
const SEATP5 = [0, 1, 2, 3].map(i => { const p = person({ skin: '#e8c0a0', hair: ['#2a2018', '#5a3a2a'][i % 2], shirt: ['#4a6a8a', '#8a6a4a'][i % 2], pants: '#2a2a30' }, THX - 2.5 + i * 1.7, -0.6, Math.PI); p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = 0.05; return p; });
const N3 = tag('3', { size: 120, w: 220, h: 200, bg: '#c83a4a', sx: 2.0 }); qs.add(N3);
const tYear = tag('2024年の、アメリカ映画', { size: 46, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tYear);
const tMarvel = tag('マーベルのヒーロー映画、シリーズ3作目', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tMarvel);

// ---------- 6段目. 決め手（x=420）。暗がりで、手の甲から3本の金属の爪が伸びる → 2つのマスを「＆」でつなぐ（x=450） ----------
const GX = 420;
{ const wall = box(12, 8, 0.2, mat('#1e1418')); wall.position.set(GX, 4, -3.4); qs.add(wall); }
const LOG6 = person(LOG, GX, -2.2, 0);
const CLAW6 = [claws(), claws()]; LOG6.userData.arms.forEach((a, i) => { a.add(CLAW6[i]); a.rotation.x = -2.7; a.rotation.z = (i ? 1 : -1) * 0.5; });
const GLINT6 = new THREE.PointLight('#c8e0ff', 0, 4); GLINT6.position.set(GX, 2, -0.8); qs.add(GLINT6);
const TBX = GX + 30;
{ const wall = box(14, 8, 0.2, mat('#2a2a34')); wall.position.set(TBX, 4, -3.2); qs.add(wall); }
const BOXA = tag('？？？？？', { size: 52, w: 380, h: 140, bg: '#a82a2a', sx: 1.3 }); qs.add(BOXA);
const AMP6 = tag('＆', { size: 110, w: 160, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.46 }); qs.add(AMP6);
const BOXB = tag('？？？？？', { size: 52, w: 380, h: 140, bg: '#c8a030', color: '#14161c', sx: 1.3 }); qs.add(BOXB);
const tClaw = tag('相棒は、手から3本の爪が伸びる男', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tClaw);
const tTitle = tag('タイトルは、2人のヒーロー名を「＆」でつなぐ', { size: 31, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tRetire, tTaken, tMerc, tFade, tWorlds, tBar, tPair, tFight, tYear, tMarvel, tClaw, tTitle, Q1, ...TALK2, ZAP4, VS4, N24, N3, BOXA, AMP6, BOXB];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotLot(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -4); qs.background.set('#a8c0d8'); qs.fog.color.set('#a8c0d8');
  const k = quiz ? 5.6 : t;
  WADE1.userData.arms[1].rotation.x = -1.0 + Math.sin(k * 6) * 0.3;
  const a = clamp((k - 4.4) / 1.6);
  AG1.forEach((p, i) => { p.visible = k > 4.2; p.position.x = AX + 5 + i * 1.0 - a * (4.6 - i * 0.4); poseWalk(p, k * 6 + i, a > 0 && a < 1 ? 1 : 0); });
  DOOR1.visible = k > 5.0; DOOR1.scale.setScalar(clamp((k - 5.0) / 0.5) + 0.001); DOOR1.material.color.setHSL(0.08, 0.8, 0.55 + Math.sin(k * 6) * 0.08);
  if (k > 4.4) WADE1.userData.head.rotation.y = -0.9;
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(1.6, 1.2, u), lerp(1.8, 1.7, u), lerp(2.2, 1.2, u), AX - 1.0, 1.3, -2.8, 56); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(1.2, 1.6, v), lerp(2.2, 2.4, v), lerp(4.6, 4.0, v), AX + 1.6, 1.3, -2.4, 58); }
  pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 && k < 4.4 ? (k - 2.4) / 0.3 : 0));
  pin(tRetire, 1.05); pin(tTaken, 1.05);
  if (!quiz) { tRetire.userData.pop((t - 1.0) / 0.35); if (t > 4.4) tRetire.visible = false; tTaken.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotMerc(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -2); S.hemi.intensity = 1.2;
    WADE2.userData.arms[1].rotation.x = -0.8 + Math.sin(t * 7) * 0.5; WADE2.userData.head.rotation.y = Math.sin(t * 5) * 0.2;
    TALK2.forEach((b, i) => { b.position.set(BX + [-0.7, 0.8, 0.0][i], 2.45 + [0, 0.25, 0.6][i], -2.4); b.userData.pop((t - 0.6 - i * 0.8) / 0.25); });
    CUT2.scale.y = Math.max(0.01, 1 - clamp((t - 2.6) / 1.2)); CUT2.visible = t > 2.0;
    const u = ease(t / 4.3); look(BX + lerp(0.8, 0.4, u), lerp(1.9, 1.9, u), lerp(2.0, 1.2, u), BX, 1.7, -2.6, 60); }
  else { const c = t - 4.3; S.aim(SPX, -8); qs.background.set('#04040c'); qs.fog.color.set('#04040c'); S.hemi.intensity = 0.9;
    PLANET2.rotation.y = c * 0.3; const f = clamp((c - 1.0) / 2.6); PLANET2.material.opacity = 1 - f * 0.7;
    CRACK2.forEach((cr, i) => { cr.visible = c > 0.4 + i * 0.1; });
    BITS2.forEach((b, i) => { b.visible = c > 1.0; const d = (c - 1.0) * 0.9; b.position.set(SPX + b.userData.d.x * (2.4 + d * (1 + i % 3)), 3 + b.userData.d.y * (2.4 + d * (1 + i % 3)), -8 + b.userData.d.z * 2.4); });
    const v = ease(clamp(c / 3.7)); look(SPX, 3, lerp(4.6, 3.6, v), SPX, 3, -8, 60); }
  pin(tMerc, 1.05); pin(tFade, 1.05);
  tMerc.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tMerc.visible = false; tFade.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSearch(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -10); qs.background.set('#140c24'); qs.fog.color.set('#140c24'); S.hemi.intensity = 0.8;
    const z = -1 - t * 6; WADE3.position.set(CX, 0, z); poseWalk(WADE3, t * 10, 1);
    PORTS3.forEach((p, i) => { p.rotation.z = t * (i % 2 ? 1 : -1); p.visible = p.position.z < z + 0.5; });
    look(CX + 0.8, 3.4, z + 4.4, CX, 1.0, z - 3, 62); }
  else { const c = t - 4.3; S.aim(BRX, -2); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.5, '#0c0604');
    LOG3.userData.head.rotation.z = Math.sin(c * 1.2) * 0.08;
    const v = ease(clamp(c / 3.7)); look(BRX + lerp(-0.6, -0.9, v), lerp(2.0, 1.9, v), lerp(1.4, 0.8, v), BRX + 0.4, 1.2, -2.2, 58); }
  pin(tWorlds, 1.05); pin(tBar, 1.05);
  tWorlds.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tWorlds.visible = false; tBar.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPair(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -2); S.hemi.intensity = 1.0;
    ZAP4.position.set(DX, 2.2, -1.4); ZAP4.userData.pop((t - 0.8) / 0.25); ZAP4.material.rotation = Math.sin(t * 20) * 0.15;
    VS4.visible = false;
    const u = ease(t / 4.3); look(DX, lerp(1.9, 1.8, u), lerp(3.2, 2.6, u), DX, 1.6, -1.6, 60); }
  else { const c = t - 4.3; S.aim(EX4, -4); qs.background.set('#e0b878'); qs.fog.color.set('#e0b878'); S.hemi.intensity = 1.2;
    WADE4B.position.x = EX4 - 0.45 + Math.sin(c * 7) * 0.12; LOG4B.position.x = EX4 + 0.45 + Math.sin(c * 7 + 1) * 0.12;
    WADE4B.userData.arms.forEach((a, i) => a.rotation.x = -1.3 + Math.sin(c * 9 + i * 2) * 0.6); LOG4B.userData.arms.forEach((a, i) => a.rotation.x = -1.3 + Math.sin(c * 9 + i * 2 + 1) * 0.6);
    DUST4.forEach((d, i) => { const a = i / DUST4.length * Math.PI * 2 + c; d.position.set(EX4 + Math.cos(a) * (1.0 + (i % 3) * 0.3), 0.3 + (i % 4) * 0.2, -2.4 + Math.sin(a) * 0.6); });
    const v = ease(clamp(c / 3.7)); look(EX4 + lerp(1.4, 0.8, v), lerp(1.8, 1.7, v), lerp(2.0, 1.4, v), EX4, 1.2, -2.4, 60); }
  pin(tPair, 1.05); pin(tFight, 1.05);
  tPair.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tPair.visible = false; tFight.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(FX5, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N24.position.set(FX5, 1.3, -4.6); N24.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(FX5 + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), FX5, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(THX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.8, '#04060c');
    N3.position.set(THX, 3.4, -7.8); N3.userData.pop((c - 0.8) / 0.3);
    const v = ease(clamp(c / 4.7)); look(THX + lerp(0.6, 0.2, v), lerp(2.6, 2.6, v), lerp(3.4, 2.4, v), THX, 2.6, -8, 60); }
  pin(tYear, 1.05); pin(tMarvel, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tMarvel.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(GX, -2); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.6, '#0a0408');
    const g = clamp((t - 0.8) / 0.5); CLAW6.forEach(c => { c.scale.y = Math.max(0.01, g); c.position.y = (1 - g) * -0.5; });
    GLINT6.intensity = g > 0.9 ? 3 + Math.sin(t * 12) * 1 : 0;
    look(GX, 1.7, lerp(2.6, 2.0, ease(t / 3.4)), GX, 1.3, -2.2, 58); }
  else { const c = t - 3.4; S.aim(TBX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.5, '#08080a');
    BOXA.position.set(TBX - 1.55, 2.2, -3.0); BOXA.userData.pop((c - 0.2) / 0.25);
    AMP6.position.set(TBX, 2.2, -3.0); AMP6.userData.pop((c - 0.6) / 0.25);
    BOXB.position.set(TBX + 1.55, 2.2, -3.0); BOXB.userData.pop((c - 1.0) / 0.25);
    look(TBX, 2.2, lerp(4.8, 4.5, ease(clamp(c / 3.6))), TBX, 2.2, -3, 58); }
  pin(tClaw, 1.05); pin(tTitle, 1.05);
  if (!late) tClaw.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（中古車の店に戻る）
  shotLot(5.6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotLot(t, 0) },
  { a: 9, b: 17, f: shotMerc },
  { a: 17, b: 25, f: shotSearch },
  { a: 25, b: 33, f: shotPair },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.0, 4.6, 'ヒーローを引退して、<br>車を売る男。'],
  [4.6, 9.0, 'ある日、時間を守る組織に<br>連れて行かれる。'],
  [9.2, 13.2, '主人公は、不死身の体を持つ<br>おしゃべりな傭兵。'],
  [13.2, 17.0, '自分の世界が、<br>消えかけていると知る。'],
  [17.2, 21.0, 'いくつもの世界を<br>渡り歩いて、人探し。'],
  [21.0, 25.0, '見つけたのは、<br>バーで酔いつぶれた男。'],
  [25.2, 29.0, '相性最悪の2人が、<br>組むことになる。'],
  [29.0, 33.0, '砂漠のような世界で、<br>殴り合いが止まらない。'],
  [33.2, 37.4, '2024年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'マーベルのヒーロー映画、<br>シリーズ3作目。'],
  [42.2, 45.6, '相棒は、手から<br>3本の爪が伸びる男。'],
  [45.6, 49.0, 'タイトルは、2人のヒーロー名を<br>「＆」でつなぐ。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、デッドプール<br>アンド ウルヴァリン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q271', v2: true, answer: 'デッドプール＆ウルヴァリン',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 27110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'bubble'], [5.0, 'whoosh'], [9.0, 'whoosh'], [9.8, 'bubble'], [10.6, 'bubble'], [11.4, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [25.8, 'buzz', 0.4], [26.8, 'bubble'], [29.4, 'whoosh'], [29.8, 'poof'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [43.0, 'whoosh'], [45.6, 'whoosh'], [46.0, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ヒーロー': 'ヒーロー', '引退して': 'いんたいして', '車を売る男': 'くるまをうるおとこ', 'ある日': 'あるひ', '時間を守る組織': 'じかんをまもるそしき', '連れて行かれる': 'つれていかれる', '主人公': 'しゅじんこう', '不死身の体': 'ふじみのからだ', '傭兵': 'ようへい', '自分の世界': 'じぶんのせかい', '消えかけている': 'きえかけている', '知る': 'しる', 'いくつもの世界': 'いくつものせかい', '渡り歩いて': 'わたりあるいて', '人探し': 'ひとさがし', '見つけた': 'みつけた', '酔いつぶれた男': 'よいつぶれたおとこ', '相性最悪': 'あいしょうさいあく', '2人': 'ふたり', '組む': 'くむ', '砂漠': 'さばく', '殴り合い': 'なぐりあい', '止まらない': 'とまらない', '2024年': 'にせんにじゅうよねん', 'アメリカ映画': 'アメリカえいが', 'ヒーロー映画': 'ヒーローえいが', '3作目': 'さんさくめ', '相棒': 'あいぼう', '手から': 'てから', '3本の爪': 'さんぼんのつめ', '伸びる男': 'のびるおとこ', 'ヒーロー名': 'ヒーローめい', 'つなぐ': 'つなぐ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nヒーローを引退して、車を売る男。ある日、時間を守る組織に連れて行かれる。自分の世界が、消えかけていると知って――。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '映画好き', '洋画', 'マーベル'],
  },
});
applyQuizCards({ answer: 'デッドプール<span style="display:block;font-size:64px;margin:10px 0">＆</span>ウルヴァリン', info: 'Disney+｜映画・128分', answerSize: 112 });
