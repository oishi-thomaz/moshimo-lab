import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #206 ハッピーエンド（曲・back number・2016年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/08）：
//   ・日本レコード協会のストリーミング認定 ダイヤモンド（5億回以上。2026年5月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「ハッピーエンド」、トラック・back number）
//   ・ja.wikipedia.org ハッピーエンド (back numberの曲)：back number の16枚目のシングル。2016年11月16日発売（ユニバーサルシグマ）。
//     映画『ぼくは明日、昨日のきみとデートする』主題歌。オリコン週間3位。カテゴリ 失恋を題材とした楽曲
//   ・歌の内容（歌詞のページ j-lyric.net/artist/a04fdf2/l03d0cc.html を読んで確かめた）：恋人との別れの場面。彼女は本当の気持ちを隠して平気なふりをし、
//     やさしい人のままでいようとする。支えてもらった日々を振り返りながら、最後は別れを受け入れる
// 物語：曲が描く状況（別れの場面で、まだ好きな気持ちを隠して笑う）を、駅の改札で見送る女の人の一夜の話として自分の言葉で作り直したもの
//   （駅・ホーム・電車などの場面は創作）。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、重なる言葉が曲名と文法の切れ端だけなのを確かめた）。
//   音源・ジャケット・映画の映像や設定・出演者・歌手の見た目は使わない。人は汎用の3D
// 構成（ヒント6段）：1 改札の前で、向かい合うふたり・今夜で、終わりにすると決めた → 2 主人公は、まだ彼に恋している女の人・それでも、なんでもない顔で笑ってみせる
//   → 3 終電前のホームに、電車が近づく・涙は、彼の背中が遠ざかるまで我慢 → 4 支えてくれたのは、いつも彼のほうだった・別れぎわくらい、やさしい人でいたい
//   → 5 2016年発売、ロックバンドの曲・映画の主題歌で、再生は5億回超え → 6 決め手：笑ってお別れ、それが彼女の選んだ結末・タイトルは、カタカナ7文字
const S = quizStage({ bg: '#141a2a', floor: '#22283a', fogNear: 26, fogFar: 110 });
const qs = S.scene;
const R = rng(20610);

const HER = { skin: '#f4d3b5', hair: '#3a2a20', shirt: '#d8d0c4', pants: '#4a5a7a', long: true, skirt: true };
const HIM = { skin: '#e8b98f', hair: '#1d1a19', shirt: '#3a4a5a', pants: '#2a2e3a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function smile(p, on) { const h = p.userData.head; if (!h.userData.m) { const m = box(0.14, 0.03, 0.01, gl('#a04a4a')); m.position.set(0, 0.14, 0.195); h.add(m); h.userData.m = m; } h.userData.m.visible = on; }
function gates(cx, cz) { for (let i = 0; i < 5; i++) { const g = box(0.3, 1.0, 1.4, mat('#c8ccd4')); g.position.set(cx - 3 + i * 1.5, 0.5, cz); qs.add(g); const top = box(0.32, 0.04, 0.4, gl(i % 2 ? '#4ad07a' : '#4a90e0')); top.position.set(cx - 3 + i * 1.5, 1.02, cz + 0.4); qs.add(top); } }

// ---------- 1段目. 夜の駅の改札（x=20）。改札をはさんで向かい合うふたり ----------
const AX = 20;
{ const fl = box(16, 0.04, 14, mat('#b8b4ac')); fl.position.set(AX, 0.03, -4); qs.add(fl);
  const back = box(16, 6, 0.2, mat('#3a3e48')); back.position.set(AX, 3, -11); qs.add(back);
  const ceil = box(16, 0.2, 14, mat('#2a2e36')); ceil.position.set(AX, 4.6, -4); qs.add(ceil);
  
  gates(AX, -4.5);
  const board = box(4, 0.9, 0.1, mat('#1a1e28')); board.position.set(AX, 3.6, -10.85); qs.add(board);
  for (let i = 0; i < 3; i++) { const ln = box(3.4, 0.12, 0.02, gl(i ? '#e6b450' : '#ffffff')); ln.position.set(AX, 3.85 - i * 0.24, -10.78); qs.add(ln); } }
const HER1 = person(HER, AX + 0.75, -3.9, Math.PI);
const HIM1 = person(HIM, AX + 0.75, -5.1, 0);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.42 }); qs.add(Q1);
const tFace = tag('改札の前で、向かい合うふたり', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tFace);
const tEnd = tag('今夜で、終わりにすると決めた', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tEnd);

// ---------- 2段目. 同じ改札（x=20）を彼女の正面から。口もとは笑っているが、手はぎゅっと握ったまま ----------
const tLove = tag('主人公は、まだ彼に恋している女の人', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tLove);
const tFine = tag('それでも、なんでもない顔で笑ってみせる', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tFine);
const HEART2 = tag('♥', { size: 90, w: 140, h: 140, bg: 'rgba(0,0,0,0)', color: '#ff6a8a', sx: 0.3 }); qs.add(HEART2);

// ---------- 3段目. 夜のホーム（x=80）。奥から電車の光が近づく。改札の向こうへ歩いていく彼の背中と、立ちつくす彼女 ----------
const BX = 80;
{ const pf = box(6, 1.0, 40, mat('#9a968e')); pf.position.set(BX, 0.5, -14); qs.add(pf);
  const edge = box(0.3, 0.02, 40, gl('#e6c040')); edge.position.set(BX - 2.6, 1.02, -14); qs.add(edge);
  const tr = box(4, 0.1, 60, mat('#2a2620')); tr.position.set(BX - 5, 0.05, -20); qs.add(tr);
  for (let i = 0; i < 6; i++) { const po = box(0.2, 4, 0.2, mat('#5a5e68')); po.position.set(BX + 1.8, 3, -2 - i * 6); qs.add(po); const lt = box(1.6, 0.08, 0.3, gl('#f4f0e0')); lt.position.set(BX + 1.0, 4.9, -2 - i * 6); qs.add(lt); }
  const roof = box(6, 0.15, 40, mat('#3a3e48')); roof.position.set(BX, 5.0, -14); qs.add(roof); }
const TRAIN3 = new THREE.Group(); { const body = box(3, 3.2, 18, mat('#c8ccd4')); body.position.y = 1.9; TRAIN3.add(body); const band = box(3.04, 0.3, 18, mat('#3a8a5a')); band.position.y = 1.4; TRAIN3.add(band);
  for (const s of [-1, 1]) { const hl = box(0.4, 0.3, 0.05, gl('#fff8d0')); hl.position.set(s * 0.9, 1.2, 9.02); TRAIN3.add(hl); }
  for (let i = 0; i < 6; i++) { const w = box(0.05, 1.0, 1.8, gl('#f4e8c0')); w.position.set(1.53, 2.4, -7 + i * 2.8); TRAIN3.add(w); } }
TRAIN3.position.set(BX - 5, 0, -60); qs.add(TRAIN3);
const TRL3 = new THREE.PointLight('#fff4c8', 0, 14); qs.add(TRL3);
const HER3 = person(HER, BX + 0.3, -3.0, Math.PI, 1.0);
const HIM3 = person(HIM, BX - 0.6, -8, Math.PI, 1.0);
const tTrain = tag('終電前のホームに、電車が近づく', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tTrain);
const tHold = tag('涙は、彼の背中が遠ざかるまで我慢', { size: 34, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tHold);

// ---------- 4段目. 思い出の部屋（x=140）。夕方の部屋でうつむく彼女の肩に、彼がそっと手を置く → 今の彼女がひとり窓辺に ----------
const CX = 140;
{ const fl = box(8, 0.04, 7, mat('#8a6a4e')); fl.position.set(CX, 0.03, -2); qs.add(fl); const wl = box(8, 4, 0.2, mat('#e8dccc')); wl.position.set(CX, 2, -5.4); qs.add(wl);
  const sofa = box(2.4, 0.5, 0.9, mat('#6a7a9a')); sofa.position.set(CX, 0.25, -3.8); qs.add(sofa); const sb = box(2.4, 0.7, 0.2, mat('#5a6a8a')); sb.position.set(CX, 0.7, -4.25); qs.add(sb);
  const win = box(2.0, 1.6, 0.04, gl('#f0b070')); win.position.set(CX + 2.2, 2.3, -5.27); qs.add(win); }
const HER4 = person(HER, CX - 0.35, -3.6, 0); HER4.userData.legs.forEach(l => l.rotation.x = -1.5); HER4.position.y = -0.36; HER4.userData.head.rotation.x = 0.4;
const HIM4 = person(HIM, CX + 0.4, -3.6, -0.3); HIM4.userData.legs.forEach(l => l.rotation.x = -1.5); HIM4.position.y = -0.36; HIM4.userData.arms[0].rotation.set(-1.2, 0, 0.6);
const SUN4 = new THREE.PointLight('#ffb070', 2.0, 8); SUN4.position.set(CX + 2, 2.4, -3); qs.add(SUN4);
const tSupport = tag('支えてくれたのは、いつも彼のほうだった', { size: 34, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSupport);
const tKind = tag('別れぎわくらい、やさしい人でいたい', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tKind);

// ---------- 5段目. 暗い部屋（x=200）。回る無地のディスクと音のバー、金色の年号 ----------
const DX = 200;
{ const fl = box(10, 0.04, 8, mat('#1e2230')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(10, 6, 0.2, mat('#161a26')); wl.position.set(DX, 3, -5.4); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(DX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(DX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const N16 = tag('2016', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N16);
const t2016 = tag('2016年発売、ロックバンドの曲', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2016);
const tMovie = tag('映画の主題歌で、再生は5億回超え', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tMovie);

// ---------- 6段目. 小さな劇場（x=260）。舞台の幕がゆっくり閉じていく。前に7つの空いた札 ----------
const FX = 260;
{ const fl = box(14, 0.04, 14, mat('#2a1a1e')); fl.position.set(FX, 0.02, -2); qs.add(fl); const wl = box(14, 8, 0.2, mat('#1a1014')); wl.position.set(FX, 4, -9); qs.add(wl);
  const stg = box(9, 1.0, 4, mat('#6a4a30')); stg.position.set(FX, 0.5, -6.5); qs.add(stg);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const st = box(0.7, 0.8, 0.7, mat('#5a1a24')); st.position.set(FX - 3 + i * 1.0, 0.4, -1.5 + r * 1.3); qs.add(st); } }
const CUR6 = [-1, 1].map(s => { const c = box(4.6, 6, 0.3, mat('#a82a3a')); c.position.set(FX + s * 4.6, 4.0, -8.3); qs.add(c); return c; });
const HER6 = person(HER, FX, -6.3, 0, 1.0);
const SPOT6 = new THREE.SpotLight('#fff0c8', 0, 14, 0.3, 0.4, 1); SPOT6.position.set(FX, 8, -5.5); SPOT6.target.position.set(FX, 1, -6.3); qs.add(SPOT6); qs.add(SPOT6.target);
const BOX6 = [0, 1, 2, 3, 4, 5, 6].map(i => { const b = tag('?', { size: 70, w: 120, h: 120, bg: i % 2 ? '#e6b450' : SONG_GREEN, color: '#14161c', sx: 0.18 }); qs.add(b); return b; });
const tChoice = tag('笑ってお別れ、それが彼女の選んだ結末', { size: 34, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tChoice);
const tSeven = tag('タイトルは、カタカナ7文字', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tSeven);

// ---------- shots ----------
const ALL = [tFace, tEnd, tLove, tFine, tTrain, tHold, tSupport, tKind, t2016, tMovie, tChoice, tSeven, Q1, HEART2, N16, ...BOX6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; TRL3.intensity = 0; SUN4.intensity = 0; SPOT6.intensity = 0; }

function shotGate(t, quiz = 0) { // 1段目 0〜9：改札の前で、向かい合うふたり。今夜で、終わりにすると決めた（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
  const k = quiz ? 3.0 : t;
  smile(HER1, false); HER1.userData.head.rotation.x = 0.15; HIM1.userData.head.rotation.x = 0.1;
  if (k < 4.6) { const u = ease(clamp(k / 4.6)); look(AX + lerp(4.8, 4.2, u), lerp(2.2, 2.1, u), lerp(-4.3, -4.5, u), AX + 0.75, 1.45, -4.5, 56); }
  else { const v = ease(clamp((k - 4.6) / 4.4)); look(AX + lerp(-2.2, -2.6, v), lerp(3.0, 3.2, v), lerp(-1.0, -0.4, v), AX + 0.75, 1.2, -4.5, 56); }
  Q1.position.set(AX + 0.75, 2.35, -4.5); if (k < 4.6) Q1.userData.pop(1); else Q1.visible = false;
  pin(tFace, 1.05); pin(tEnd, 1.05);
  if (!quiz) { tFace.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tFace.visible = false; tEnd.userData.pop((t - 4.8) / 0.35); }
  return qs;
}
function shotSmile(t) { // 2段目 9〜17：主人公は、まだ彼に恋している女の人。それでも、なんでもない顔で笑ってみせる
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
  const late = t > 4.3;
  smile(HER1, late); HER1.userData.head.rotation.x = late ? -0.05 : 0.25;
  HER1.userData.arms.forEach(a => { a.rotation.x = late ? 0 : -0.2; a.rotation.z = (a.position.x > 0 ? -0.08 : 0.08); });
  HEART2.position.set(AX + 1.1, 2.15, -3.9); if (!late) HEART2.userData.pop((t - 1.0) / 0.3);
  if (!late) { const u = ease(t / 4.3); look(AX + lerp(2.3, 2.2, u), lerp(1.95, 1.9, u), lerp(-6.8, -6.4, u), AX + 0.75, 1.55, -3.9, 50); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(1.9, 1.8, v), lerp(1.85, 1.85, v), lerp(-5.6, -5.4, v), AX + 0.75, 1.7, -3.9, 50); }
  pin(tLove, 1.05); pin(tFine, 1.05);
  tLove.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLove.visible = false; tFine.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPlatform(t) { // 3段目 17〜25：終電前のホームに、電車が近づく。涙は、彼の背中が遠ざかるまで我慢
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.4, '#060810');
  const late = t > 4.3;
  TRAIN3.position.z = lerp(-80, -20, ease(clamp(t / 7.5))); TRL3.position.set(BX - 5, 1.4, TRAIN3.position.z + 10); TRL3.intensity = 2.5;
  HIM3.position.z = -6 - t * 0.6; poseWalk(HIM3, t * 6, 1); HIM3.position.y = 1.0 + HIM3.position.y;
  HER3.userData.head.rotation.x = late ? 0.35 : 0.05;
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(1.6, 1.4, u), lerp(2.4, 2.4, u), lerp(1.2, 0.6, u), BX - 1.2, 1.9, -12, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.6, 1.4, v), lerp(2.8, 2.7, v), lerp(-6.4, -5.8, v), BX + 0.3, 2.4, -3.0, 54); }
  pin(tTrain, 1.05); pin(tHold, 1.05);
  tTrain.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTrain.visible = false; tHold.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMemory(t) { // 4段目 25〜33：支えてくれたのは、いつも彼のほうだった。別れぎわくらい、やさしい人でいたい
  base(); S.aim(CX, -3); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.3, '#f0a070'); SUN4.intensity = 2.0;
  const late = t > 4.3;
  HIM4.visible = !late; HER4.userData.head.rotation.x = late ? -0.1 : 0.4; smile(HER4, late);
  const u = ease(t / 8); look(CX + lerp(0.6, 0.3, u), lerp(1.4, 1.3, u), lerp(0.4, -0.2, u), CX, 0.9, -3.6, 56);
  pin(tSupport, 1.05); pin(tKind, 1.05);
  tSupport.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSupport.visible = false; tKind.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2016年発売、ロックバンドの曲。映画の主題歌で、再生は5億回超え
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#0a0e1e');
  const late = t > 4.3;
  DISC.rotation.z = -t * 2.4; DISC.visible = late; BARS.userData.update(t);
  N16.position.set(DX, 2.2, -2.4); N16.userData.pop((t - 0.9) / 0.3); if (late) N16.visible = false;
  const u = ease(t / 9); look(DX + lerp(-0.5, 0.5, u), lerp(2.2, 2.0, u), lerp(2.4, 1.6, u), DX, 2.0, -2.6, 58);
  pin(t2016, 1.05); pin(tMovie, 1.05);
  t2016.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2016.visible = false; tMovie.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStage(t) { // 6段目 42〜49（決め手）：笑ってお別れ、それが彼女の選んだ結末。タイトルは、カタカナ7文字
  base(); if (S.floor) S.floor.visible = false; S.aim(FX, -6); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.5, '#08060a'); SPOT6.intensity = 6;
  const late = t > 3.4;
  smile(HER6, true); HER6.userData.arms[1].rotation.x = -2.6 + Math.sin(t * 5) * 0.2; HER6.userData.arms[1].rotation.z = 0.3;
  const close = ease(clamp((t - 0.5) / 5.5)); CUR6.forEach((c, i) => c.position.x = FX + (i ? 1 : -1) * lerp(4.6, 2.35, close));
  BOX6.forEach((b, i) => { b.position.set(FX - 0.66 + i * 0.22, 1.0, -2.8); if (late) b.userData.pop((t - 3.6 - i * 0.1) / 0.25); else b.visible = false; });
  const u = ease(t / 7); look(FX + lerp(0.3, 0.1, u), lerp(2.3, 2.2, u), lerp(1.6, 0.6, u), FX, 2.1, -6.3, 56);
  pin(tChoice, 1.05); pin(tSeven, 1.05);
  if (!late) tChoice.userData.pop((t - 0.3) / 0.35); else tSeven.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（改札に戻る）
  shotGate(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotGate(t, 0) },
  { a: 9, b: 17, f: shotSmile },
  { a: 17, b: 25, f: shotPlatform },
  { a: 25, b: 33, f: shotMemory },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotStage },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '改札の前で、<br>向かい合うふたり。'],
  [5.0, 9.0, '今夜で、<br>終わりにすると決めた。'],
  [9.2, 13.2, '主人公は、<br>まだ彼に恋している女の人。'],
  [13.2, 17.0, 'それでも、なんでもない顔で<br>笑ってみせる。'],
  [17.2, 21.0, '終電前のホームに、<br>電車が近づく。'],
  [21.0, 25.0, '涙は、彼の背中が<br>遠ざかるまで我慢。'],
  [25.2, 29.0, '支えてくれたのは、<br>いつも彼のほうだった。'],
  [29.0, 33.0, '別れぎわくらい、<br>やさしい人でいたい。'],
  [33.2, 37.4, '2016年発売、<br>ロックバンドの曲。'],
  [37.4, 41.8, '映画の主題歌で、<br>再生は5億回超え。'],
  [42.2, 45.6, '笑ってお別れ、<br>それが彼女の選んだ結末。'],
  [45.6, 49.0, 'タイトルは、<br>カタカナ7文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>バックナンバーの、ハッピーエンド。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q206', v2: true, answer: 'ハッピーエンド', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 20610,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.3], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'バックナンバー': 'バックナンバー', 'ハッピーエンド': 'ハッピーエンド', '改札の前': 'かいさつのまえ', '向かい合う': 'むかいあう', '今夜': 'こんや', '終わりにする': 'おわりにする', '決めた': 'きめた', '主人公': 'しゅじんこう', '彼に恋している女の人': 'かれにこいしているおんなのひと', 'なんでもない顔': 'なんでもないかお', '笑ってみせる': 'わらってみせる', '終電前のホーム': 'しゅうでんまえのホーム', '電車が近づく': 'でんしゃがちかづく', '涙': 'なみだ', '彼の背中': 'かれのせなか', '遠ざかる': 'とおざかる', '我慢': 'がまん', '支えてくれた': 'ささえてくれた', '別れぎわ': 'わかれぎわ', 'やさしい人': 'やさしいひと', '2016年発売': 'にせんじゅうろくねんはつばい', 'ロックバンドの曲': 'ロックバンドのきょく', '映画の主題歌': 'えいがのしゅだいか', '再生は5億回超え': 'さいせいは、ごおくかいごえ', '笑ってお別れ': 'わらっておわかれ', '彼女の選んだ結末': 'かのじょのえらんだけつまつ', 'カタカナ7文字': 'カタカナななもじ', '曲': 'きょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n改札の前で、向かい合うふたり。今夜で、終わりにすると決めた。主人公は、まだ彼に恋している女の人。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '失恋ソング'],
  },
});
applyQuizCards({ answer: 'ハッピーエンド', info: 'back number｜2016年', answerSize: 130, kind: '曲' });
