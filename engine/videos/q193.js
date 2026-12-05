import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #193 粉雪（曲・レミオロメン・2005年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/05）：
//   ・日本レコード協会のストリーミング認定 プラチナ（1億回以上。2025年12月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「粉雪」、トラック・レミオロメン・配信開始 2019-10-02）
//   ・ja.wikipedia.org 粉雪 (レミオロメンの曲) ：日本のロックバンド・レミオロメンのメジャー7作目のシングル。2005年11月16日発売。
//     テレビドラマ『1リットルの涙』の挿入歌（バンド初のテレビドラマタイアップ）。オリコン最高2位、シングルで初の年間チャート入り。第60回NHK紅白歌合戦に初出場
//   ・歌の内容（歌詞のページ j-lyric.net/artist/a000776/l008cf0.html を読んで確かめた）：思いの行き違いがありながら、
//     冬の空の下で相手を思い、そばにいて支えたいと願う
// 物語：曲が描く状況（ぶつかり合う二人と、相手のそばにいたいという気持ち）を、ケンカ別れした夜に引き返す会社員の話として
//   自分の言葉で作り直したもの（視点・場面・順番は創作）。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、
//   重なる言葉が曲名と文法の切れ端だけなのを確かめた）。音源・ジャケット・MV の映像や設定・歌手の見た目・ドラマの場面は使わない。人は汎用の3D
// 構成（ヒント6段）：1 ケンカしたまま、改札で別れた夜・言えなかった一言が、のどに残る → 2 ぶつかる日が、増えていく・やっぱり、となりにいてほしい
//   → 3 ひとりの帰り道、空から細かい粒・街灯の光の中で、ふと立ち止まる → 4 強がるのは、もうやめよう・引き返して、あの人のもとへ走る
//   → 5 2005年発売、ロックバンドの名曲・ドラマの挿入歌で、大ヒット → 6 決め手：題名は、さらさらと細かい雪・ひらがなで書くと、4文字
const S = quizStage({ bg: '#1a2030', floor: '#262c38', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(19310);

const HE = { skin: '#f1c9a5', hair: '#2a2420', shirt: '#3a3e4a', pants: '#2a2e3a' };
const SHE = { skin: '#f4d3b5', hair: '#5a3a28', shirt: '#c8a890', pants: '#4a3a44', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function scarf(p, c) { const s = box(0.46, 0.12, 0.32, mat(c)); s.position.y = 1.47; p.add(s); return s; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function flakes(n, cx, cz, w, d, h = 6) { const a = []; for (let i = 0; i < n; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.025 + R() * 0.02, 5, 4), gl('#ffffff', 0.9)); qs.add(f); a.push([f, cx + (R() - 0.5) * w, cz + (R() - 0.5) * d, R() * h, R() * 6]); } return a; }
function fall(a, t, h = 6, sp = 0.5) { a.forEach(([f, x, z, o, p]) => f.position.set(x + Math.sin(t * 0.8 + p) * 0.15, h - ((t * sp + o) % h), z)); }

// ---------- 1段目. 夜の駅の改札（x=20）。ゲートの前で、背を向けて反対へ歩き出す二人 ----------
const AX = 20;
{ const fl = box(16, 0.04, 12, mat('#5a5e66')); fl.position.set(AX, 0.03, -4); qs.add(fl);
  const wl = box(16, 5, 0.3, mat('#3a3e48')); wl.position.set(AX, 2.5, -9); qs.add(wl);
  for (let i = 0; i < 5; i++) { const g = box(0.3, 1.0, 1.4, mat('#8a8e98')); g.position.set(AX - 3 + i * 1.5, 0.5, -5.6); qs.add(g); const lp = box(0.1, 0.06, 0.3, gl(i % 2 ? '#5ae07a' : '#5ab4ff')); lp.position.set(AX - 3 + i * 1.5, 1.03, -5.2); qs.add(lp); }
  for (let i = 0; i < 4; i++) { const l = box(2.4, 0.08, 0.5, gl('#f4f4ff')); l.position.set(AX - 4.5 + i * 3, 4.6, -4); qs.add(l); }
  const board = box(4, 0.8, 0.1, gl('#1e2228')); board.position.set(AX, 3.6, -8.8); qs.add(board); for (let i = 0; i < 6; i++) { const d = box(0.4, 0.12, 0.02, gl('#ffb040')); d.position.set(AX - 1.5 + i * 0.6, 3.6, -8.74); qs.add(d); } }
const HE1 = person(HE, AX + 0.5, -3.4, Math.PI / 2); scarf(HE1, '#8a2a3a');
const SHE1 = person(SHE, AX - 0.5, -3.4, -Math.PI / 2); scarf(SHE1, '#e8e4dc');
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.5 }); qs.add(Q1);
const tFight = tag('ケンカしたまま、改札で別れた夜', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tFight);
const tWord = tag('言えなかった一言が、のどに残る', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tWord);

// ---------- 2段目. 暗い部屋（x=80）。ソファでスマホの光を見つめる男 → 机の上の二人の写真立て（顔のない人形の写真） ----------
const BX = 80;
{ const fl = box(10, 0.04, 8, mat('#5a4a3e')); fl.position.set(BX, 0.03, -2.5); qs.add(fl); const wl = box(10, 4, 0.2, mat('#4a4450')); wl.position.set(BX, 2, -6.4); qs.add(wl);
  const win = box(2, 1.6, 0.05, gl('#2a3a5a')); win.position.set(BX + 2.4, 2.2, -6.28); qs.add(win);
  const sofa = box(2.4, 0.5, 1.0, mat('#6a5a7a')); sofa.position.set(BX - 0.6, 0.35, -4.4); qs.add(sofa); const back = box(2.4, 0.7, 0.3, mat('#6a5a7a')); back.position.set(BX - 0.6, 0.9, -4.9); qs.add(back);
  const desk = box(1.4, 0.06, 0.7, mat('#a07a50')); desk.position.set(BX + 2.0, 0.8, -4.6); qs.add(desk); const dl = box(1.2, 0.76, 0.5, mat('#7a5a3a')); dl.position.set(BX + 2.0, 0.38, -4.6); qs.add(dl); }
const HE2 = person({ ...HE, shirt: '#5a6a7a' }, BX - 0.6, -4.3, 0); sit(HE2, -0.2); HE2.userData.arms.forEach(a => a.rotation.x = -1.0); HE2.userData.head.rotation.x = 0.4;
const PHONE2 = box(0.1, 0.18, 0.02, gl('#cfe8ff')); PHONE2.position.set(0, -0.62, 0.1); PHONE2.rotation.x = -0.6; HE2.userData.arms[1].add(PHONE2);
const PL2 = new THREE.PointLight('#cfe8ff', 1.4, 3); PL2.position.set(BX - 0.5, 1.1, -3.6); qs.add(PL2);
const FRAME2 = new THREE.Group(); { const f = box(0.5, 0.4, 0.04, mat('#e8e4dc')); FRAME2.add(f); const p = box(0.42, 0.32, 0.01, gl('#c8d8e8')); p.position.z = 0.025; FRAME2.add(p);
  for (const [x, c] of [[-0.08, '#3a3e4a'], [0.08, '#c8a890']]) { const b = box(0.07, 0.12, 0.01, gl(c)); b.position.set(x, -0.05, 0.032); FRAME2.add(b); const h = box(0.06, 0.06, 0.01, gl('#f1c9a5')); h.position.set(x, 0.05, 0.032); FRAME2.add(h); } }
FRAME2.position.set(BX + 2.0, 1.03, -4.6); FRAME2.rotation.x = -0.15; qs.add(FRAME2);
const tApart = tag('ぶつかる日が、増えていく', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tApart);
const tStay = tag('やっぱり、となりにいてほしい', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tStay);

// ---------- 3段目. 住宅街の夜道（x=140）。街灯の光の輪の中に、細かい白い粒が落ちてくる ----------
const CX = 140;
{ const fl = box(14, 0.04, 40, mat('#3a3e46')); fl.position.set(CX, 0.02, -12); qs.add(fl);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const h = box(3, 2.6, 3, mat(['#5a5048', '#4a4a54', '#6a5e50'][i % 3])); h.position.set(CX + s * 5.5, 1.3, -4 - i * 5); qs.add(h);
    const r = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.2, 4), mat('#3a3a44')); r.rotation.y = Math.PI / 4; r.position.set(CX + s * 5.5, 3.2, -4 - i * 5); qs.add(r);
    if (i % 2) { const w = box(0.05, 0.6, 0.8, gl('#ffd890')); w.position.set(CX + s * 3.97, 1.4, -4 - i * 5); qs.add(w); } } }
const LAMPS3 = []; for (let i = 0; i < 4; i++) { const p = box(0.1, 4, 0.1, mat('#2a2a30')); p.position.set(CX + 2.2, 2, -2 - i * 8); qs.add(p); const b = box(0.4, 0.1, 0.3, gl('#fff0c8')); b.position.set(CX + 1.9, 4, -2 - i * 8); qs.add(b);
  const c = new THREE.Mesh(new THREE.ConeGeometry(1.8, 4, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false })); c.position.set(CX + 1.9, 2, -2 - i * 8); qs.add(c);
  const l = new THREE.PointLight('#ffe8b8', 1.6, 7); l.position.set(CX + 1.9, 3.6, -2 - i * 8); qs.add(l); LAMPS3.push(l); }
const HE3 = person(HE, CX + 1.2, -6, Math.PI); scarf(HE3, '#8a2a3a');
const SNOW3 = flakes(260, CX + 1, -6, 10, 14);
const tAlone = tag('ひとりの帰り道、空から細かい粒', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tAlone);
const tStop = tag('街灯の光の中で、ふと立ち止まる', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tStop);

// ---------- 4段目. 来た道を走って戻る男（x=200）→ 駅前のベンチで、うつむく女性の前に立つ ----------
const DX = 200;
{ const fl = box(14, 0.04, 30, mat('#3e424a')); fl.position.set(DX, 0.03, -10); qs.add(fl);
  for (let i = 0; i < 4; i++) { const p = box(0.1, 4, 0.1, mat('#2a2a30')); p.position.set(DX - 2.4, 2, -2 - i * 7); qs.add(p); const b = box(0.4, 0.1, 0.3, gl('#fff0c8')); b.position.set(DX - 2.1, 4, -2 - i * 7); qs.add(b); }
  for (let i = 0; i < 8; i++) { const b = box(4, 4 + R() * 6, 3, mat('#34343e')); b.position.set(DX + 5, b.geometry.parameters.height / 2, -2 - i * 4); qs.add(b); } }
const HE4 = person(HE, DX, -12, 0); scarf(HE4, '#8a2a3a');
const PLAZA4 = new THREE.Group(); PLAZA4.position.set(DX + 40, 0, 0); qs.add(PLAZA4);
{ const fl = box(10, 0.04, 8, mat('#6a6e76')); fl.position.set(0, 0.03, -2); PLAZA4.add(fl); const wl = box(10, 4, 0.3, mat('#4a4e58')); wl.position.set(0, 2, -5.6); PLAZA4.add(wl);
  const bench = box(1.8, 0.1, 0.5, mat('#8a6a4a')); bench.position.set(0, 0.48, -3.6); PLAZA4.add(bench); for (const s of [-1, 1]) { const l = box(0.08, 0.46, 0.4, mat('#3a3a40')); l.position.set(s * 0.8, 0.23, -3.6); PLAZA4.add(l); }
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 24), gl('#f4f0e8')); clk.rotation.x = Math.PI / 2; clk.position.set(1.8, 3.0, -5.4); PLAZA4.add(clk); }
const SHE4 = person(SHE, DX + 40 - 0.2, -3.5, 0); sit(SHE4, -0.1); scarf(SHE4, '#e8e4dc'); SHE4.userData.head.rotation.x = 0.4;
const HE4B = person(HE, DX + 40 + 0.2, -2.1, Math.PI + 0.1); scarf(HE4B, '#8a2a3a');
const SNOW4 = flakes(160, DX + 40, -3, 8, 6);
const SNOW4A = flakes(160, DX, -8, 8, 16);
const tPride = tag('強がるのは、もうやめよう', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tPride);
const tRun = tag('引き返して、あの人のもとへ走る', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tRun);

// ---------- 5段目. 暗い部屋（x=260）。回る無地のディスクと音のバー、緑の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#1e2028')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#161820')); wl.position.set(EX, 2.5, -5.4); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 1.95, -2.6); DISC.scale.setScalar(0.5); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const SNOW5 = flakes(80, EX, -3, 6, 3, 5);
const N05 = tag('2005', { size: 110, w: 420, h: 170, bg: SONG_GREEN, color: '#ffffff', sx: 0.8 }); qs.add(N05);
const t2005 = tag('2005年発売、ロックバンドの名曲', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(t2005);
const tDrama = tag('ドラマの挿入歌で、大ヒット', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tDrama);

// ---------- 6段目. 夜空の下（x=320）。差し出した手のひらに、さらさらの細かい雪 → ひらがな4文字ぶんの4つの四角 ----------
const FX = 320;
{ const fl = box(20, 0.04, 14, mat('#d8dce4')); fl.position.set(FX, 0.03, -5); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ color: '#1a2238', fog: false })); sky.position.set(FX, 10, -30); qs.add(sky); }
const HAND6 = new THREE.Group(); { const palm = box(0.5, 0.08, 0.55, mat('#f1c9a5')); HAND6.add(palm); for (let i = 0; i < 4; i++) { const f = box(0.09, 0.06, 0.32, mat('#f1c9a5')); f.position.set(-0.18 + i * 0.12, 0.0, -0.42); HAND6.add(f); }
  const th = box(0.1, 0.06, 0.25, mat('#f1c9a5')); th.position.set(0.3, 0.02, -0.05); th.rotation.y = -0.6; HAND6.add(th); const sl = box(0.56, 0.3, 0.5, mat('#3a3e4a')); sl.position.set(0, -0.05, 0.5); HAND6.add(sl); }
HAND6.position.set(FX, 1.4, -2.6); qs.add(HAND6);
const PILE6 = []; for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.02, 4, 3), gl('#ffffff')); s.position.set(FX - 0.2 + R() * 0.4, 1.46, -2.6 - 0.2 + R() * 0.45); qs.add(s); PILE6.push(s); }
const SNOW6 = flakes(220, FX, -3, 6, 6, 5);
const BOX6 = [0, 1, 2, 3].map(i => { const b = tag('　', { size: 80, w: 150, h: 150, bg: '#ffffff', sx: 0.36 }); qs.add(b); return b; });
const tPowder = tag('題名は、さらさらと細かい雪', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tPowder);
const tFour = tag('ひらがなで書くと、4文字', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(tFour);

// ---------- shots ----------
const ALL = [tFight, tWord, tApart, tStay, tAlone, tStop, tPride, tRun, t2005, tDrama, tPowder, tFour, Q1, N05, ...BOX6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotGate(t, quiz = 0) { // 1段目 0〜9：ケンカしたまま、改札で別れた夜。言えなかった一言が、のどに残る（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.6; S.darken(0.3);
  const k = quiz ? 6 : t;
  const w = clamp((k - 0.6) / 6);
  HE1.position.x = AX + 0.5 + w * 3.2; SHE1.position.x = AX - 0.5 - w * 3.2; poseWalk(HE1, k * 5, w > 0 && w < 1 ? 1 : 0); poseWalk(SHE1, k * 5 + 1, w > 0 && w < 1 ? 1 : 0);
  HE1.userData.head.rotation.y = k > 5 ? lerp(0, 1.1, clamp((k - 5) / 0.8)) : 0;
  const u = ease(clamp(t / 9));
  if (quiz) look(AX, 1.8, 4.2, AX, 1.3, -3.6, 60);
  else look(AX + lerp(-0.4, 0.4, u), lerp(1.6, 1.8, u), lerp(2.4, 4.2, u), AX, 1.3, -3.6, 60);
  Q1.position.set(AX, 2.8, -4.0); Q1.userData.pop(0);
  pin(tFight, 1.05); pin(tWord, 1.05);
  if (!quiz) { tFight.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tFight.visible = false; tWord.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：ぶつかる日が、増えていく。やっぱり、となりにいてほしい
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.25; S.darken(0.55, '#06070e');
  PL2.intensity = 1.2 + Math.sin(t * 2) * 0.2;
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); look(BX - 0.6 + lerp(1.4, 0.8, u), lerp(1.6, 1.5, u), lerp(-1.6, -2.2, u), BX - 0.6, 1.0, -4.3, 58); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + 2.0 + lerp(0.3, 0.1, v), lerp(1.3, 1.2, v), lerp(-3.4, -3.8, v), BX + 2.0, 1.03, -4.6, 50); }
  pin(tApart, 1.05); pin(tStay, 1.05);
  tApart.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tApart.visible = false; tStay.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStreet(t) { // 3段目 17〜25：ひとりの帰り道、空から細かい粒。街灯の光の中で、ふと立ち止まる
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.2; S.darken(0.5, '#06080e');
  fall(SNOW3, t, 6, 0.45);
  const late = t > 4.3;
  const w = clamp(t / 4.3); HE3.position.z = lerp(-4, -9.6, w); poseWalk(HE3, t * 5, late ? 0 : 1);
  HE3.userData.head.rotation.x = late ? lerp(0, -0.5, clamp((t - 4.6) / 1)) : 0;
  if (!late) { look(CX + 0.4, 2.0, HE3.position.z + 4.2, CX + 1.2, 1.4, HE3.position.z - 2, 60); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.0, 0.3, v), lerp(1.6, 1.5, v), lerp(-13.4, -12.8, v), CX + 1.2, 2.0, -9.6, 60); }
  pin(tAlone, 1.05); pin(tStop, 1.05);
  tAlone.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAlone.visible = false; tStop.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRun(t) { // 4段目 25〜33：強がるのは、もうやめよう。引き返して、あの人のもとへ走る
  base(); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.4, '#06080e');
  const late = t > 4.3;
  if (!late) { S.aim(DX, -8); fall(SNOW4A, t, 6, 0.5); const w = clamp(t / 4.3); HE4.position.z = lerp(-14, -6, w); HE4.rotation.y = 0; poseWalk(HE4, t * 11, 1.4);
    look(DX + 1.4, 1.5, HE4.position.z + 3.6, DX, 1.3, HE4.position.z, 60); }
  else { S.aim(DX + 40, -3); fall(SNOW4, t, 6, 0.4); const v = ease(clamp((t - 4.3) / 3.7)); SHE4.userData.head.rotation.x = lerp(0.4, -0.2, clamp((t - 5.6) / 0.8));
    look(DX + 40 + lerp(3.0, 2.6, v), lerp(1.6, 1.5, v), lerp(-1.0, -1.4, v), DX + 40, 1.0, -2.8, 56); }
  pin(tPride, 1.05); pin(tRun, 1.05);
  tPride.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPride.visible = false; tRun.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDisc(t) { // 5段目 33〜42：2005年発売、ロックバンドの名曲。ドラマの挿入歌で、大ヒット
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.8, '#04050a');
  DISC.rotation.z = -t * 1.6; BARS.userData.update(t); fall(SNOW5, t, 5, 0.35);
  const late = t > 4.3;
  N05.position.set(EX, 2.85, -2.5); N05.userData.pop((t - 0.9) / 0.3); if (late) N05.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.6, 0.6, u), lerp(2.2, 2.0, u), lerp(2.0, 1.4, u), EX, 1.9, -2.6, 60);
  pin(t2005, 1.05); pin(tDrama, 1.05);
  t2005.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2005.visible = false; tDrama.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPowder(t) { // 6段目 42〜49（決め手）：題名は、さらさらと細かい雪。ひらがなで書くと、4文字
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.4; S.darken(0.35, '#0a0e1a');
  fall(SNOW6, t, 5, 0.3);
  PILE6.forEach((s, i) => s.visible = i < 8 + t * 4);
  const late = t > 3.4;
  BOX6.forEach((b, i) => { b.position.set(FX - 0.66 + i * 0.44, 2.5, -2.8); b.userData.pop(late ? (t - 3.8 - i * 0.25) / 0.3 : 0); });
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(0.6, 0.3, u), lerp(2.4, 2.2, u), lerp(-1.0, -1.4, u), FX, 1.45, -2.6, 54); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(0.2, 0, v), lerp(2.2, 2.2, v), lerp(0.4, 1.0, v), FX, 2.0, -2.7, 56); }
  pin(tPowder, 1.05); pin(tFour, 1.05);
  if (!late) tPowder.userData.pop((t - 0.3) / 0.35); else tFour.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（改札に戻る）
  shotGate(6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotGate(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotStreet },
  { a: 25, b: 33, f: shotRun },
  { a: 33, b: 42, f: shotDisc },
  { a: 42, b: 49, f: shotPowder },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, 'ケンカしたまま、<br>改札で別れた夜。'],
  [5.0, 9.0, '言えなかった一言が、<br>のどに残る。'],
  [9.2, 13.2, 'ぶつかる日が、<br>増えていく。'],
  [13.2, 17.0, 'やっぱり、<br>となりにいてほしい。'],
  [17.2, 21.0, 'ひとりの帰り道、<br>空から細かい粒。'],
  [21.0, 25.0, '街灯の光の中で、<br>ふと立ち止まる。'],
  [25.2, 29.0, '強がるのは、<br>もうやめよう。'],
  [29.0, 33.0, '引き返して、<br>あの人のもとへ走る。'],
  [33.2, 37.4, '2005年発売、<br>ロックバンドの名曲。'],
  [37.4, 41.8, 'ドラマの挿入歌で、<br>大ヒット。'],
  [42.2, 45.6, '題名は、<br>さらさらと細かい雪。'],
  [45.6, 49.0, 'ひらがなで書くと、<br>4文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>レミオロメンの、粉雪。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q193', v2: true, answer: '粉雪', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 19310,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'bubble', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'レミオロメン': 'レミオロメン', '粉雪': 'こなゆき', 'ケンカしたまま': 'ケンカしたまま', '改札で別れた夜': 'かいさつでわかれたよる', '言えなかった一言': 'いえなかったひとこと', '残る': 'のこる', 'ぶつかる日': 'ぶつかるひ', '増えていく': 'ふえていく', 'ひとりの帰り道': 'ひとりのかえりみち', '空から細かい粒': 'そらからこまかいつぶ', '街灯の光の中': 'がいとうのひかりのなか', '立ち止まる': 'たちどまる', '強がる': 'つよがる', '引き返して': 'ひきかえして', 'あの人': 'あのひと', '走る': 'はしる', '2005年発売': 'にせんごねんはつばい', 'ロックバンドの名曲': 'ロックバンドのめいきょく', '挿入歌': 'そうにゅうか', '大ヒット': 'だいヒット', '題名': 'だいめい', '細かい雪': 'こまかいゆき', '書くと': 'かくと', '4文字': 'よんもじ', '曲': 'きょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\nケンカしたまま、改札で別れた夜。言えなかった一言が、のどに残る。ぶつかる日が、増えていく。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '冬うた'],
  },
});
applyQuizCards({ answer: '粉雪', info: 'レミオロメン｜2005年', answerSize: 150, kind: '曲' });
