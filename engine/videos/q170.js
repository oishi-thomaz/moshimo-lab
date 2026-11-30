import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #170 Subtitle（曲・Official髭男dism・2022年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/11/30）：
//   ・日本レコード協会のストリーミング認定 ダイヤモンド（5億回以上。2024年1月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「Subtitle」、トラック・Official髭男dism・配信開始 2022-10-12・ポニーキャニオン）
//   ・Real Sound realsound.jp/2022/10/post-1147469.html ：2022年10月12日に配信リリース。10月6日スタートのフジテレビ系木曜劇場『silent』の
//     主題歌として書き下ろされた楽曲。季節を感じさせる一曲
//   ・UtaTen：作詞・作曲 藤原聡
// 物語：曲が描く状況（冬、思い上がりで大切な人を傷つけたと気づいた主人公 → うまく言えない気持ちを、時間がかかっても届けたい →
//   物語の下に出る字幕のように、そっとそばで支える存在になりたい）を自分の言葉で作り直したもの。
//   歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、重なる言葉が曲名と文法の切れ端だけなのを確かめた）。
//   音源・ジャケット・MV の映像や設定・歌手の見た目・ドラマの映像や設定（手話など）は使わない。人は汎用の3D。字幕（曲名の意味）は6段目まで見せない
// 構成（ヒント6段）：1 冬の夜、スマホに打った長い文・送らずに、また全部消した → 2 主人公は、大切な人を、悲しませた人・相手のことは全部わかってると思っていた
//   → 3 白い息がのぼる、夜の駅前・待ち合わせまで、あと5分 → 4 上手に話せなくてもいい・少しずつでも、本当の気持ちを届けたい
//   → 5 2022年、ドラマのために書かれた曲・ストリーミングは5億回をこえた → 6 決め手：映画で、セリフの下に出る文字・英語のタイトル、アルファベット8文字
const S = quizStage({ bg: '#121a2a', floor: '#2a2e36', fogNear: 30, fogFar: 110 });
const qs = S.scene;
const R = rng(17010);

const HIM = { skin: '#f1c9a5', hair: '#1d1a19', shirt: '#3a4a6a', pants: '#2a2a30' };
const COAT = { skin: '#f1c9a5', hair: '#1d1a19', shirt: '#4a3a2e', pants: '#2a2a30' };
const HER = { skin: '#f4d3b5', hair: '#4a2e20', shirt: '#c8c0d8', pants: '#5a5a70', long: true };
const HERCOAT = { skin: '#f4d3b5', hair: '#4a2e20', shirt: '#a85a5a', pants: '#3a3a48', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function phone() { const g = new THREE.Group(); const b = box(0.12, 0.24, 0.02, mat('#1a1a1e')); g.add(b); const s = box(0.11, 0.22, 0.005, gl('#9ad0ff')); s.position.z = 0.012; g.add(s); return g; }
function room(x, wallC = '#262a38', floorC = '#4a4038') { const fl = box(10, 0.04, 8, mat(floorC)); fl.position.set(x, 0.03, -4); qs.add(fl); const wl = box(10, 4, 0.3, mat(wallC)); wl.position.set(x, 2, -7.6); qs.add(wl); }

// ---------- 1段目. 冬の夜の部屋（x=0）。ベッドに腰かけてスマホを見つめる主人公、宙に浮かんでは消える文の行 ----------
room(0);
{ const win = box(1.6, 1.4, 0.05, gl('#1a2850')); win.position.set(1.8, 2.3, -7.42); qs.add(win);
  const bed = box(2.0, 0.45, 2.4, mat('#6a7aa0')); bed.position.set(-0.4, 0.22, -6.0); qs.add(bed); const pl = box(0.8, 0.14, 0.4, mat('#f0f0ec')); pl.position.set(-0.4, 0.52, -6.9); qs.add(pl);
  const L = new THREE.PointLight('#ffd8a0', 1.8, 8); L.position.set(-1.6, 2.2, -5); qs.add(L); }
const HIM1 = person(HIM, -0.2, -5.2, 0.25); HIM1.userData.legs.forEach(l => l.rotation.x = -1.5); HIM1.position.y = -0.36 + 0.1;
HIM1.userData.arms.forEach((a, i) => { a.rotation.x = -1.1; a.rotation.z = (i ? -1 : 1) * 0.35; });
const PH1 = phone(); qs.add(PH1);
const GLOW1 = new THREE.PointLight('#9ad0ff', 1.2, 2.5); qs.add(GLOW1);
const LINES1 = []; for (let i = 0; i < 6; i++) { const ln = box(0.5 + (i % 3) * 0.18, 0.07, 0.01, gl('#ffffff', 0.9)); qs.add(ln); LINES1.push(ln); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.5 }); qs.add(Q1);
const tType = tag('冬の夜、スマホに打った長い文', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tType);
const tErase = tag('送らずに、また全部消した', { size: 50, w: 780, bg: SONG_GREEN, sx: 1.8 }); qs.add(tErase);

// ---------- 2段目. セピア色の思い出（x=50）。背を向けて去っていく人と、立ちつくす主人公 ----------
const AX = 50;
room(AX, '#5a5048', '#6a5a48');
{ const tb = box(1.4, 0.06, 0.8, mat('#7a5a3a')); tb.position.set(AX - 1.8, 0.75, -5.6); qs.add(tb); for (const s of [-1, 1]) { const l = box(0.05, 0.75, 0.05, mat('#5a4030')); l.position.set(AX - 1.8 + s * 0.6, 0.37, -5.6); qs.add(l); }
  const door = box(1.0, 2.2, 0.06, mat('#3a2a20')); door.position.set(AX + 2.4, 1.1, -7.42); qs.add(door); const lt = box(0.9, 2.1, 0.02, gl('#ffe8b8')); lt.position.set(AX + 2.4, 1.07, -7.38); qs.add(lt); }
const HIM2 = person(HIM, AX - 0.8, -4.6, 0.6);
const HER2 = person(HER, AX + 1.4, -5.6, Math.PI - 0.4);
const CRACK2 = tag('…', { size: 90, w: 160, h: 130, bg: '#ffffff', color: '#14161c', sx: 0.4 }); qs.add(CRACK2);
const tHurt = tag('主人公は、大切な人を、悲しませた人', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tHurt);
const tKnew = tag('相手のことは全部わかってると、思っていた', { size: 38, w: 1000, bg: SONG_GREEN, sx: 1.95 }); qs.add(tKnew);

// ---------- 3段目. 夜の駅前（x=100）。明かりのついた駅舎、時計の柱、白い息をはいて待つ主人公 ----------
const BX = 100;
{ const gr = box(30, 0.04, 20, mat('#3a3e48')); gr.position.set(BX, 0.03, -6); qs.add(gr);
  const st = box(10, 4.2, 3, mat('#5a5e6a')); st.position.set(BX, 2.1, -13); qs.add(st); const rf = box(10.6, 0.3, 3.6, mat('#3a3e48')); rf.position.set(BX, 4.3, -13); qs.add(rf);
  for (let i = 0; i < 6; i++) { const w = box(1.0, 1.4, 0.05, gl('#ffd890')); w.position.set(BX - 4 + i * 1.6, 2.4, -11.47); qs.add(w); }
  const ent = box(2.2, 2.4, 0.05, gl('#fff0c8')); ent.position.set(BX, 1.2, -11.47); qs.add(ent);
  const cp = box(0.14, 3.0, 0.14, mat('#2a2e36')); cp.position.set(BX + 1.0, 1.5, -8.2); qs.add(cp); const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 28), mat('#f4f2ea')); cf.rotation.x = Math.PI / 2; cf.position.set(BX + 1.0, 3.1, -8.12); qs.add(cf);
  const ch = box(0.04, 0.3, 0.02, mat('#1a1a1a')); ch.position.set(BX + 1.0, 3.22, -8.04); qs.add(ch); const cm = box(0.04, 0.24, 0.02, mat('#1a1a1a')); cm.position.set(BX + 1.07, 3.04, -8.04); cm.rotation.z = -2.3; qs.add(cm);
  const pl = new THREE.PointLight('#ffd890', 3, 14); pl.position.set(BX, 2.5, -10); qs.add(pl);
  for (let i = 0; i < 3; i++) { const tr = box(0.2, 1.6, 0.2, mat('#3a2a20')); tr.position.set(BX + 2 + i * 1.8, 0.8, -8.5); qs.add(tr); const lv = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), mat('#2a3a30')); lv.position.set(BX + 2 + i * 1.8, 2.0, -8.5); qs.add(lv); } }
const HIM3 = person(COAT, BX - 0.6, -6.2, 0.3);
const SCARF3 = box(0.46, 0.12, 0.34, mat('#c8a040')); SCARF3.position.set(BX - 0.6, 1.47, -6.2); SCARF3.rotation.y = 0.3; qs.add(SCARF3);
const BREATH3 = []; for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), gl('#ffffff', 0.6)); qs.add(b); BREATH3.push(b); }
const WALK3 = [0, 1, 2].map(i => person({ skin: '#e8c09a', hair: '#2a2018', shirt: ['#3a3a48', '#5a3a3a', '#3a4a3a'][i], pants: '#22222a', long: i === 1 }, BX + 1.5 + i * 1.2, -9.4 + i * 0.3, -Math.PI / 2));
const M5 = tag('あと5分', { size: 70, w: 360, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.78 }); qs.add(M5);
const tBreath = tag('白い息がのぼる、夜の駅前', { size: 50, w: 780, bg: '#14161c', sx: 1.8 }); qs.add(tBreath);
const tMeet = tag('待ち合わせまで、あと5分', { size: 50, w: 780, bg: SONG_GREEN, sx: 1.8 }); qs.add(tMeet);

// ---------- 4段目. 公園のベンチ（x=150）。少しはなれて座るふたり、間で少しずつ大きくなる小さな光 ----------
const CX = 150;
{ const gr = box(16, 0.04, 12, mat('#2a3a30')); gr.position.set(CX, 0.03, -6); qs.add(gr);
  for (let i = 0; i < 2; i++) { const lp = box(0.1, 2.8, 0.1, mat('#2a2e36')); lp.position.set(CX - 2.6 + i * 5.2, 1.4, -6.6); qs.add(lp); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), gl('#ffe8b0')); bl.position.set(CX - 2.6 + i * 5.2, 2.85, -6.6); qs.add(bl); const L = new THREE.PointLight('#ffe0a0', 2.2, 6); L.position.set(CX - 2.6 + i * 5.2, 2.7, -6.4); qs.add(L); } }
const BENCH4 = new THREE.Group(); { const s = box(2.0, 0.08, 0.5, mat('#6a4a30')); s.position.y = 0.45; BENCH4.add(s); const b = box(2.0, 0.4, 0.06, mat('#6a4a30')); b.position.set(0, 0.75, -0.24); BENCH4.add(b); for (const x of [-0.9, 0.9]) { const l = box(0.06, 0.45, 0.45, mat('#2a2a2a')); l.position.set(x, 0.22, 0); BENCH4.add(l); } }
BENCH4.position.set(CX, 0, -6.4); qs.add(BENCH4);
const HIM4 = person(COAT, CX - 0.65, -6.25, 0.15); HIM4.userData.legs.forEach(l => l.rotation.x = -1.5); HIM4.position.y = -0.36; HIM4.userData.arms.forEach(a => a.rotation.x = -0.5);
const HER4 = person(HERCOAT, CX + 0.65, -6.25, -0.15); HER4.userData.legs.forEach(l => l.rotation.x = -1.5); HER4.position.y = -0.36; HER4.userData.arms.forEach(a => a.rotation.x = -0.5);
const ORB4 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), gl('#ffe080')); qs.add(ORB4); const ORBL4 = new THREE.PointLight('#ffd060', 1.5, 3); qs.add(ORBL4);
const tPlain = tag('上手に話せなくてもいい', { size: 50, w: 780, bg: '#14161c', sx: 1.8 }); qs.add(tPlain);
const tReach = tag('少しずつでも、本当の気持ちを届けたい', { size: 40, w: 980, bg: SONG_GREEN, sx: 1.95 }); qs.add(tReach);

// ---------- 5段目. 暗いステージ（x=200）。無地のディスクと音のバー、「5億回」の札 ----------
const FX = 200;
{ const fl = box(10, 0.04, 8, mat('#14141a')); fl.position.set(FX, 0.03, -3); qs.add(fl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(FX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(FX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const N5 = tag('5億回', { size: 80, w: 300, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.62 }); qs.add(N5);
const t2022 = tag('2022年、ドラマのために書かれた曲', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2022);
const t5oku = tag('ストリーミングは、5億回をこえた', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(t5oku);

// ---------- 6段目. 映画館（x=250）。大きなスクリーンにふたりの影、その下に白い字幕の帯 ----------
const EX = 250;
{ const fl = box(12, 0.04, 12, mat('#2a1a1e')); fl.position.set(EX, 0.03, -4); qs.add(fl); const wl = box(12, 6, 0.3, mat('#1a1014')); wl.position.set(EX, 3, -10.2); qs.add(wl);
  for (const s of [-1, 1]) { const cu = box(1.0, 5, 0.3, mat('#7a1a24')); cu.position.set(EX + s * 4.3, 2.6, -9.9); qs.add(cu); }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const se = box(0.6, 0.5, 0.5, mat('#8a2a34')); se.position.set(EX - 2.4 + c * 0.8, 0.3 + r * 0.25, -3.6 + r * 1.1); qs.add(se); const bk = box(0.6, 0.6, 0.12, mat('#7a2430')); bk.position.set(EX - 2.4 + c * 0.8, 0.75 + r * 0.25, -3.35 + r * 1.1); qs.add(bk); } }
const SCREEN6 = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.6), new THREE.MeshBasicMaterial({ color: '#c8d8e8' })); SCREEN6.position.set(EX, 3.2, -10.0); qs.add(SCREEN6);
const SIL6 = []; for (const s of [-1, 1]) { const g = new THREE.Group(); const bd = box(0.7, 1.6, 0.02, gl('#2a3448')); bd.position.y = 0.8; g.add(bd); const hd = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), gl('#2a3448')); hd.position.y = 1.9; g.add(hd); g.position.set(EX + s * 1.1, 1.75, -9.98); qs.add(g); SIL6.push(g); }
const SUBBAR6 = box(3.6, 0.36, 0.01, gl('#0a0a0e', 0.75)); SUBBAR6.position.set(EX, 1.95, -9.96); qs.add(SUBBAR6);
const SUBTXT6 = []; for (let i = 0; i < 9; i++) { const d = box(0.24, 0.05, 0.01, gl('#ffffff')); d.position.set(EX - 1.4 + i * 0.35, 1.95, -9.95); qs.add(d); SUBTXT6.push(d); }
const VIEW6 = person(COAT, EX - 1.2, -2.6, Math.PI); VIEW6.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW6.position.y = -0.36 + 0.4;
const tUnder = tag('映画で、セリフの下に出る文字', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tUnder);
const tAlpha = tag('英語のタイトル、アルファベット8文字', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tAlpha);

// ---------- shots ----------
const ALL = [tType, tErase, tHurt, tKnew, tBreath, tMeet, tPlain, tReach, t2022, t5oku, tUnder, tAlpha, Q1, CRACK2, M5, N5];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotRoom(t, quiz = 0) { // 1段目 0〜9：冬の夜、スマホに打った長い文。送らずに、また全部消した（0秒目がサムネ）
  base(); S.aim(0, -5); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.4, '#05060c');
  HIM1.updateMatrixWorld(); const hp = new THREE.Vector3(0, -0.62, 0.05); HIM1.userData.arms[0].localToWorld(hp);
  PH1.position.set(hp.x + 0.12, hp.y + 0.08, hp.z); PH1.rotation.set(-0.5, 0.25, 0); GLOW1.position.set(hp.x + 0.1, hp.y + 0.3, hp.z + 0.3);
  HIM1.userData.head.rotation.x = 0.4;
  const er = !quiz && t > 5.4;
  LINES1.forEach((ln, i) => { const shown = quiz ? true : clamp((t - 0.4 - i * 0.55) / 0.3); const gone = er ? clamp((t - 5.6 - (5 - i) * 0.18) / 0.2) : 0;
    ln.visible = shown > 0 && gone < 1; ln.scale.set(Math.max(0.001, shown * (1 - gone)), 1, 1); ln.position.set(-0.6 + (ln.geometry.parameters.width / 2) * ln.scale.x, 2.45 - i * 0.16, -4.9); });
  Q1.position.set(0.55, 2.3, -4.9); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  if (quiz || t < 4.6) look(lerp(0.9, 0.8, u), lerp(1.9, 1.85, u), lerp(-1.6, -2.0, u), -0.1, 1.7, -5.2, 58);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(lerp(0.7, 0.6, v), lerp(1.7, 1.65, v), lerp(-2.4, -2.7, v), -0.2, 1.6, -5.1, 54); }
  pin(tType, 1.05); pin(tErase, 1.05);
  if (!quiz) { tType.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tType.visible = false; tErase.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotMemory(t) { // 2段目 9〜17：主人公は、大切な人を、悲しませた人。相手のことは全部わかってると、思っていた
  base(); S.aim(AX, -5); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6;
  qs.background.set('#6a5a48'); qs.fog.color.set('#6a5a48');
  const k = ease(clamp(t / 6));
  HER2.position.set(AX + 1.4 + k * 0.9, 0, -5.6 - k * 1.0); HER2.userData.legs[0].rotation.x = Math.sin(t * 6) * 0.3 * (k < 1 ? 1 : 0); HER2.userData.legs[1].rotation.x = -HER2.userData.legs[0].rotation.x;
  HIM2.userData.arms[0].rotation.x = t > 4.3 ? -0.2 : -1.1; HIM2.userData.head.rotation.x = t > 4.3 ? 0.4 : 0;
  CRACK2.position.set(AX + 0.3, 2.2, -5.0); CRACK2.userData.pop((t - 1.2) / 0.3); if (t > 4.1) CRACK2.visible = false;
  const u = ease(t / 8);
  look(AX + lerp(-1.6, -1.2, u), lerp(1.8, 1.75, u), lerp(-1.0, -1.4, u), AX + 0.4, 1.3, -5.4, 58);
  pin(tHurt, 1.05); pin(tKnew, 1.05);
  tHurt.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHurt.visible = false; tKnew.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStation(t) { // 3段目 17〜25：白い息がのぼる、夜の駅前。待ち合わせまで、あと5分
  base(); S.aim(BX, -7); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.55, '#050814');
  HIM3.userData.head.rotation.y = Math.sin(t * 0.8) * 0.3; HIM3.userData.arms.forEach(a => a.rotation.x = -0.25);
  BREATH3.forEach((b, i) => { const ph = (t * 0.6 + i / BREATH3.length) % 1; b.position.set(BX - 0.35 + ph * 0.45, 1.74 + ph * 0.7, -5.9 + ph * 0.2); b.scale.setScalar(0.6 + ph * 1.6); b.material.opacity = 0.6 * (1 - ph); });
  WALK3.forEach((p, i) => { p.position.x = BX + 1.5 + i * 1.2 - ((t * 0.9 + i) % 6); p.userData.legs[0].rotation.x = Math.sin(t * 7 + i) * 0.4; p.userData.legs[1].rotation.x = -p.userData.legs[0].rotation.x; });
  M5.position.set(BX + 1.0, 2.45, -7.9); M5.userData.pop((t - 4.7) / 0.3);
  const u = ease(t / 8);
  look(BX + lerp(0.5, 0.3, u), lerp(1.9, 1.85, u), lerp(-2.4, -2.8, u), BX - 0.05, 1.95, -7.2, 60);
  pin(tBreath, 1.05); pin(tMeet, 1.05);
  tBreath.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBreath.visible = false; tMeet.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBench(t) { // 4段目 25〜33：上手に話せなくてもいい。少しずつでも、本当の気持ちを届けたい
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.55, '#050814');
  const g = ease(clamp(t / 7.5));
  ORB4.position.set(CX, 1.25 + Math.sin(t * 2) * 0.04, -6.0); ORB4.scale.setScalar(0.4 + g * 1.4); ORBL4.position.copy(ORB4.position); ORBL4.intensity = 0.6 + g * 2.4;
  HIM4.userData.head.rotation.y = t > 4.3 ? 0.35 : 0; HER4.userData.head.rotation.y = t > 5.5 ? -0.35 : 0;
  const u = ease(t / 8);
  look(CX + lerp(-0.3, 0.3, u), lerp(1.4, 1.35, u), lerp(-3.0, -3.4, u), CX, 1.1, -6.2, 56);
  pin(tPlain, 1.05); pin(tReach, 1.05);
  tPlain.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPlain.visible = false; tReach.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFacts(t) { // 5段目 33〜42：2022年、ドラマのために書かれた曲。ストリーミングは、5億回をこえた
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.8, '#020204');
  DISC.rotation.z = t * 1.4; DISC.rotation.y = Math.sin(t * 0.6) * 0.3; BARS.userData.update(t);
  N5.position.set(FX + 0.9, 1.4, -2.2); N5.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 9);
  look(FX + lerp(-0.4, 0.4, u), lerp(1.8, 1.7, u), lerp(3.0, 2.4, u), FX, 1.6, -2.2, 62);
  pin(t2022, 1.05); pin(t5oku, 1.05);
  t2022.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2022.visible = false; t5oku.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCinema(t) { // 6段目 42〜49（決め手）：映画で、セリフの下に出る文字。英語のタイトル、アルファベット8文字
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.85, '#020204');
  SUBTXT6.forEach((d, i) => { d.visible = (t * 2.2) % 3 > 0.6 && i < 3 + Math.floor((t * 4) % 7); });
  SIL6[0].rotation.z = Math.sin(t * 0.7) * 0.03; SIL6[1].rotation.z = -Math.sin(t * 0.7) * 0.03;
  const u = ease(t / 7);
  if (t < 3.6) look(EX + lerp(0.6, 0.4, u), lerp(1.8, 1.8, u), lerp(1.6, 1.2, u), EX, 2.4, -10, 60);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(EX + lerp(0.2, 0.1, v), lerp(2.3, 2.3, v), lerp(-4.2, -4.8, v), EX, 2.4, -10, 58); }
  pin(tUnder, 1.05); pin(tAlpha, 1.05);
  if (t < 3.6) tUnder.userData.pop((t - 0.3) / 0.35); else tAlpha.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（冬の夜の部屋に戻る）
  shotRoom(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRoom(t, 0) },
  { a: 9, b: 17, f: shotMemory },
  { a: 17, b: 25, f: shotStation },
  { a: 25, b: 33, f: shotBench },
  { a: 33, b: 42, f: shotFacts },
  { a: 42, b: 49, f: shotCinema },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '冬の夜、<br>スマホに打った長い文。'],
  [5.6, 9.0, '送らずに、<br>また全部消した。'],
  [9.2, 13.2, '主人公は、大切な人を<br>悲しませた人。'],
  [13.2, 17.0, '相手のことは全部<br>わかってると、思っていた。'],
  [17.2, 21.0, '白い息がのぼる、<br>夜の駅前。'],
  [21.0, 25.0, '待ち合わせまで、<br>あと5分。'],
  [25.2, 29.0, '上手に<br>話せなくてもいい。'],
  [29.0, 33.0, '少しずつでも、<br>本当の気持ちを届けたい。'],
  [33.2, 37.4, '2022年、ドラマのために<br>書かれた曲。'],
  [37.4, 41.8, 'ストリーミングは、<br>5億回をこえた。'],
  [42.2, 45.4, '映画で、セリフの<br>下に出る文字。'],
  [45.4, 49.0, '英語のタイトル、<br>アルファベット8文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>Subtitle。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q170', v2: true, answer: 'Subtitle', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'hopeful', seed: 17010,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.0, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'Subtitle': 'サブタイトル', '冬の夜': 'ふゆのよる', '打った': 'うった', '長い文': 'ながいぶん', '送らずに': 'おくらずに', '全部': 'ぜんぶ', '消した': 'けした', '主人公': 'しゅじんこう', '大切な人': 'たいせつなひと', '悲しませた': 'かなしませた', '相手': 'あいて', '思っていた': 'おもっていた', '白い息': 'しろいいき', '夜の駅前': 'よるのえきまえ', '待ち合わせ': 'まちあわせ', '5分': 'ごふん', '上手に話せなくても': 'じょうずにはなせなくても', '少しずつ': 'すこしずつ', '本当の気持ち': 'ほんとうのきもち', '届けたい': 'とどけたい', '2022年': 'にせんにじゅうにねん', '書かれた曲': 'かかれたきょく', '5億回': 'ごおくかい', '映画': 'えいが', '下に出る文字': 'したにでるもじ', '英語': 'えいご', '8文字': 'はちもじ', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n冬の夜、スマホに打った長い文。送らずに、また全部消した。主人公は、大切な人を、悲しませた人。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '冬の歌'],
  },
});
applyQuizCards({ answer: 'Subtitle', info: 'Official髭男dism｜2022年', answerSize: 128, kind: '曲' });
