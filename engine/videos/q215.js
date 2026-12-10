import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #215 水平線（曲・back number・2021年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/10）：
//   ・日本レコード協会のストリーミング認定 ダイヤモンド（5億回以上。2024年4月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「水平線」、トラック・back number・配信開始 2021-08-13）
//   ・ja.wikipedia.org 水平線 (back numberの曲)：配信限定シングルとして2021年8月13日に配信（UNIVERSAL SIGMA）。CD は2023年のアルバム『ユーモア』で初収録。
//     新型コロナウイルスの影響で中止になった2020年のインターハイを目指していた高校生に向けて書き下ろされた。大会運営を担当する生徒たちからの手紙がきっかけ。
//     2020年8月18日（本来の開会式の日）に公式YouTubeでリリックビデオ公開。Billboard JAPAN Streaming Songs で9週連続1位、Hot 100 最高2位。
//   ・歌の内容（歌詞のページ j-lyric.net/artist/a04fdf2/l0559ca.html を読んで確かめた）：望みが崩れて悲しみの中にいる相手に、語り手が誠実に寄り添い、
//     誰にも気づかれない寂しさを抱えながらも、相手が自分なりに前を向いていけるよう願う
// 物語：曲が描く状況（目指していたものを失って沈む人と、そばで見守る人）を、大会が中止になった高校生の話として自分の言葉で作り直したもの
//   （体育館・部屋・川べりなどの場面は創作）。歌詞の言葉・言い回しは使わない（2026/12/10 は j-lyric.net への接続が切れて tools/lyric-check.py が動かなかったので、歌詞のページを読み込んで
//   字幕・札・キャプション・カバーの文字と同じ基準（漢字・カタカナを含む2文字以上、ひらがな4文字以上）で見比べ、重なりが曲名と答えの行だけなのを確かめた。
//   誰にも・答え が重なったので 家族にも話せず・正解は に直した）。
//   音源・ジャケット・リリックビデオの映像・歌手の見た目は使わない。人は汎用の3D
// 構成（ヒント6段）：1 目標にしてきた大会が、中止になった・3年間の練習が、行き場をなくす → 2 主人公は、部活にすべてをかけた高校生・家族にも話せず、部屋に閉じこもる
//   → 3 静かな体育館に、ボールがひとつ転がる・しまったユニフォームを、また広げてしまう → 4 そばにいる人は、無理に励まさない・くやしさごと、ゆっくり歩き出す
//   → 5 2021年配信、ロックバンドの曲・再生は5億回超え → 6 決め手：中止になった高校生の大会に向けて書かれた歌・タイトルは、漢字3文字
const S = quizStage({ bg: '#1a2030', floor: '#2a2e3a', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(21510);

const HER = { skin: '#f4d3b5', hair: '#1a1410', shirt: '#2a5aa8', pants: '#1e2a4a', long: true };
const PAL = { skin: '#f0c8a8', hair: '#3a2a20', shirt: '#e8e4dc', pants: '#3a3a44', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function uniform(c = '#2a5aa8') { const g = new THREE.Group(); const b = box(0.7, 0.02, 0.8, mat(c)); g.add(b); for (const s of [-1, 1]) { const sl = box(0.3, 0.02, 0.24, mat(c)); sl.position.set(s * 0.48, 0, -0.26); g.add(sl); }
  const nb = box(0.3, 0.03, 0.3, mat('#ffffff')); nb.position.set(0, 0.01, 0.06); g.add(nb); qs.add(g); return g; }

// ---------- 1段目. 学校の廊下（x=20）。掲示板の前で立ち止まる生徒、貼り紙に赤いバツ → 誰もいない夕方の競技場 ----------
const AX = 20;
room(AX, 10, 8, '#e0dccc', '#9a8a70', -6);
{ const bd = box(3.6, 2.0, 0.08, mat('#a07a4a')); bd.position.set(AX, 1.9, -5.86); qs.add(bd);
  for (let i = 0; i < 4; i++) { const pp = box(0.6, 0.8, 0.02, mat(['#f4f0e6', '#e8f0f8', '#f8ecd8', '#f0f0f0'][i])); pp.position.set(AX - 1.3 + i * 0.86 + (i > 1 ? 0.0 : 0), 2.0 + (i % 2) * 0.1, -5.8); qs.add(pp); } }
const NOTICE1 = new THREE.Group(); { const pg = box(1.1, 1.4, 0.02, mat('#ffffff')); NOTICE1.add(pg); for (let k = 0; k < 4; k++) { const ln = box(0.8, 0.05, 0.02, mat('#8a8a94')); ln.position.set(0, 0.45 - k * 0.2, 0.015); NOTICE1.add(ln); }
  for (const s of [-1, 1]) { const x = box(0.12, 1.1, 0.02, mat('#e24050')); x.rotation.z = s * 0.7; x.position.set(0, -0.15, 0.03); NOTICE1.add(x); } } NOTICE1.position.set(AX + 0.2, 1.95, -5.76); qs.add(NOTICE1);
const HER1 = person(HER, AX + 0.2, -3.6, Math.PI);
const BAG1 = box(0.5, 0.36, 0.2, mat('#3a3a44')); qs.add(BAG1);
const TRACKX = AX + 30;
{ const g = box(40, 0.04, 30, mat('#4a7a4a')); g.position.set(TRACKX, 0.02, -8); qs.add(g);
  const tr = new THREE.Mesh(new THREE.RingGeometry(8, 11, 48), mat('#b8583a')); tr.rotation.x = -Math.PI / 2; tr.scale.set(1.6, 1, 1); tr.position.set(TRACKX, 0.05, -14); qs.add(tr);
  for (let i = 0; i < 4; i++) { const ln = new THREE.Mesh(new THREE.RingGeometry(8.7 + i * 0.6, 8.75 + i * 0.6, 48), mat('#f0f0f0')); ln.rotation.x = -Math.PI / 2; ln.scale.set(1.6, 1, 1); ln.position.set(TRACKX, 0.06, -14); qs.add(ln); }
  for (let r = 0; r < 5; r++) { const st = box(30, 0.5, 1.0, mat(['#8a8a94', '#7a7a84'][r % 2])); st.position.set(TRACKX, 0.25 + r * 0.5, -30 - r * 1.0); qs.add(st); } }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tStop = tag('目標にしてきた大会が、中止になった', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tStop);
const tLost = tag('3年間の練習が、行き場をなくす', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tLost);

// ---------- 2段目. 夕方の部屋（x=100）。ベッドの上でひざを抱える → 閉じたドアの前に置かれたままの、運動靴とバッグ ----------
const BX = 100;
room(BX, 8, 7, '#e8dcc8', '#a08868', -5);
{ const bed = box(2.0, 0.5, 3.0, mat('#f0ece4')); bed.position.set(BX - 2.2, 0.25, -3.2); qs.add(bed); const pil = box(1.2, 0.2, 0.5, mat('#c8d8e8')); pil.position.set(BX - 2.2, 0.6, -4.4); qs.add(pil);
  const win = box(1.6, 1.4, 0.04, gl('#e8a060')); win.position.set(BX - 0.6, 2.6, -4.88); qs.add(win);
  const door = box(1.0, 2.2, 0.06, mat('#8a6a4a')); door.position.set(BX + 2.6, 1.1, -4.86); qs.add(door);
  for (const s of [-1, 1]) { const sh = box(0.2, 0.12, 0.34, mat('#f4f4f4')); sh.position.set(BX + 2.4 + s * 0.14, 0.06, -4.2); qs.add(sh); }
  const bag = box(0.7, 0.5, 0.3, mat('#2a5aa8')); bag.position.set(BX + 3.0, 0.25, -4.3); qs.add(bag); }
const HER2 = person({ ...HER, shirt: '#8a9ab0' }, BX - 2.2, -3.0, 0); HER2.position.y = -0.36; HER2.userData.legs.forEach(l => l.rotation.x = -1.9); HER2.userData.arms.forEach(a => { a.rotation.x = -1.1; });
const SUN2 = new THREE.PointLight('#ffb070', 3, 9); SUN2.position.set(BX - 0.6, 2.6, -3.6); qs.add(SUN2);
const tAll = tag('主人公は、部活にすべてをかけた高校生', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tAll);
const tAlone = tag('家族にも話せず、部屋に閉じこもる', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tAlone);

// ---------- 3段目. 体育館（x=160）。誰もいない床に、ボールがひとつ転がる → 部屋で、たたんだユニフォームを広げる ----------
const CX = 160;
room(CX, 16, 14, '#d8c8a8', '#c8a070', -10);
{ for (let i = 0; i < 4; i++) { const w = box(2.4, 1.2, 0.04, gl('#f0d8a8')); w.position.set(CX - 6 + i * 4, 3.8, -9.88); qs.add(w); }
  const ln = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.68, 40), mat('#f4f4f4')); ln.rotation.x = -Math.PI / 2; ln.position.set(CX, 0.06, -4); qs.add(ln);
  const mid = box(16, 0.01, 0.08, mat('#f4f4f4')); mid.position.set(CX, 0.06, -4); qs.add(mid);
  const hoop = box(1.6, 1.0, 0.06, mat('#f4f4f4')); hoop.position.set(CX, 3.2, -9.6); qs.add(hoop); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 6, 20), mat('#e86a2a')); rim.rotation.x = Math.PI / 2; rim.position.set(CX, 2.8, -9.2); qs.add(rim); }
const BALL3 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), mat('#e8a040')); qs.add(BALL3);
const ROOM3X = CX + 30;
room(ROOM3X, 8, 7, '#e8dcc8', '#a08868', -5);
{ const bed = box(3.0, 0.5, 2.0, mat('#f0ece4')); bed.position.set(ROOM3X, 0.25, -3.6); qs.add(bed); }
const HER3 = person({ ...HER, shirt: '#8a9ab0' }, ROOM3X, -2.2, Math.PI);
const UNI3 = uniform();
const tBall = tag('静かな体育館に、ボールがひとつ転がる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tBall);
const tUni = tag('しまったユニフォームを、また広げてしまう', { size: 36, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tUni);

// ---------- 4段目. 夕方の階段（x=230）。となりに座る友だち、何も言わない → 川べりを並んで歩き出す ----------
const DX = 230;
{ const g = box(30, 0.04, 20, mat('#6a7a5a')); g.position.set(DX, 0.02, -6); qs.add(g);
  for (let i = 0; i < 4; i++) { const st = box(6, 0.3, 0.6, mat('#b8b0a0')); st.position.set(DX, 0.15 + i * 0.3, -3.6 - i * 0.6); qs.add(st); }
  const bld = box(10, 6, 3, mat('#d8d0c0')); bld.position.set(DX, 3, -7.2); qs.add(bld); }
const HER4 = person(HER, DX - 0.45, -3.4, 0); sit(HER4, 0.18); HER4.userData.head.rotation.x = 0.45;
const PAL4 = person(PAL, DX + 0.45, -3.4, 0); sit(PAL4, 0.18);
const DOT4 = tag('…', { size: 60, w: 150, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.42 }); qs.add(DOT4);
const RIVX = DX + 30;
{ const g = box(40, 0.04, 20, mat('#6a8a4a')); g.position.set(RIVX, 0.02, -6); qs.add(g); const path = box(40, 0.06, 1.6, mat('#c8b890')); path.position.set(RIVX, 0.05, -3); qs.add(path);
  const riv = box(40, 0.05, 7, mat('#5a8ab0')); riv.position.set(RIVX, 0.04, -9); qs.add(riv);
  for (let i = 0; i < 6; i++) { const h = 2 + R() * 3; const b = box(2.6, h, 2.6, mat(['#a8a098', '#b8b0a0', '#98a0a8'][i % 3])); b.position.set(RIVX - 12 + i * 4.8, h / 2, -16); qs.add(b); } }
const WALK4 = [person(HER, RIVX - 2, -3, Math.PI / 2), person(PAL, RIVX - 2.8, -2.9, Math.PI / 2)];
const tQuiet = tag('そばにいる人は、無理に励まさない', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tQuiet);
const tWalk = tag('くやしさごと、ゆっくり歩き出す', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tWalk);

// ---------- 5段目. 暗い部屋（x=300）。回る無地のディスクと音のバー、金色の年号 ----------
const EX = 300;
{ const fl = box(10, 0.04, 8, mat('#1e2230')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 6, 0.2, mat('#161a26')); wl.position.set(EX, 3, -5.4); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const N21 = tag('2021', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N21);
const N5 = tag('5億回', { size: 100, w: 440, h: 170, bg: SONG_GREEN, color: '#ffffff', sx: 1.45 }); qs.add(N5);
const t2021 = tag('2021年配信、ロックバンドの曲', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2021);
const tPlay = tag('再生は5億回超え', { size: 48, w: 700, bg: SONG_GREEN, sx: 1.6 }); qs.add(tPlay);

// ---------- 6段目. 決め手（x=360）。机の上の、生徒たちから届いた手紙 → 遠くまでまっすぐ続く1本の線と、3つの空いた札 ----------
const FX = 360;
room(FX, 8, 7, '#d8ccb8', '#7a5a40', -5);
{ const dk = box(3, 0.08, 1.4, mat('#6a4a30')); dk.position.set(FX, 0.8, -3.6); qs.add(dk); }
const LETTERS6 = []; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); const env = box(0.7, 0.02, 0.45, mat(['#fffaf0', '#f4ecd8', '#eef4f8'][i % 3])); g.add(env); const fl = box(0.7, 0.025, 0.12, mat('#e8dcc0')); fl.position.z = -0.16; g.add(fl);
  g.position.set(FX - 0.8 + i * 0.4, 0.86 + i * 0.03, -3.6 + (i % 2) * 0.15); g.rotation.y = (i - 2) * 0.15; qs.add(g); LETTERS6.push(g); }
const VIEWX = FX + 40;
{ const sea = box(200, 0.04, 200, mat('#3a6a9a')); sea.position.set(VIEWX, 0.03, -100); qs.add(sea); const sand = box(40, 0.06, 6, mat('#d8c8a0')); sand.position.set(VIEWX, 0.06, 0); qs.add(sand); }
const BOX6 = [0, 1, 2].map(i => { const b = tag('?', { size: 70, w: 120, h: 120, bg: i % 2 ? '#e6b450' : SONG_GREEN, color: '#14161c', sx: 0.3 }); qs.add(b); return b; });
const tLetter = tag('中止になった高校生の大会に向けて書かれた歌', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tLetter);
const tThree = tag('タイトルは、漢字3文字', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(tThree);

// ---------- shots ----------
const ALL = [tStop, tLost, tAll, tAlone, tBall, tUni, tQuiet, tWalk, t2021, tPlay, tLetter, tThree, Q1, DOT4, N21, N5, ...BOX6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; }

function shotNotice(t, quiz = 0) { // 1段目 0〜9：目標にしてきた大会が、中止になった。3年間の練習が、行き場をなくす（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -4); S.hemi.intensity = 1.15; S.key.intensity = 1.0;
    HER1.userData.head.rotation.x = -0.1; const d = clamp((k - 2.0) / 0.4); BAG1.position.set(AX + 0.55, lerp(0.9, 0.18, d * d), -3.5); BAG1.rotation.z = d * 0.4;
    HER1.userData.arms[1].rotation.x = 0; HER1.userData.arms[0].rotation.x = k < 2.0 ? 0 : -0.3;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(-0.7, -0.5, u), lerp(1.9, 1.85, u), lerp(-0.6, -1.1, u), AX + 0.35, 1.6, -5.0, 58);
    Q1.position.set(AX + 1.0, 1.4, -5.0); Q1.userData.pop(quiz ? 0 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(TRACKX, -10); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.darken(0.45, '#e8905a');
    const v = ease(clamp(c / 4.6)); look(TRACKX + lerp(-3, -1, v), lerp(3.0, 2.6, v), lerp(2.0, 0.6, v), TRACKX, 1.0, -14, 58); }
  pin(tStop, 1.05); pin(tLost, 1.05);
  if (!quiz) { tStop.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tStop.visible = false; tLost.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、部活にすべてをかけた高校生。家族にも話せず、部屋に閉じこもる
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.5, '#3a2010');
  HER2.userData.head.rotation.x = 0.6;
  if (t < 4.3) { const u = ease(t / 4.3); look(BX + lerp(0.4, 0.0, u), lerp(1.5, 1.45, u), lerp(0.6, 0.0, u), BX - 2.2, 1.1, -3.0, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.2, 1.4, v), lerp(1.4, 1.3, v), lerp(-1.4, -2.0, v), BX + 2.6, 0.6, -4.4, 56); }
  pin(tAll, 1.05); pin(tAlone, 1.05);
  tAll.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAll.visible = false; tAlone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGym(t) { // 3段目 17〜25：静かな体育館に、ボールがひとつ転がる。しまったユニフォームを、また広げてしまう
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -5); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.darken(0.3, '#e0a060');
    const u = ease(clamp(t / 4.3)); BALL3.position.set(CX - 2.5 + u * 3.5, 0.24, -4 + u * 0.8); BALL3.rotation.z = -u * 14;
    look(CX + lerp(-0.6, 0.0, u), lerp(1.2, 1.4, u), lerp(1.6, 1.2, u), CX + lerp(-1.6, 0.6, u), 0.5, -4, 56); }
  else { const c = t - 4.3; S.aim(ROOM3X, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.4, '#3a2010');
    HER3.userData.arms.forEach(a => a.rotation.x = -1.2); HER3.userData.head.rotation.x = 0.5;
    const o = ease(clamp((c - 0.4) / 1.4)); UNI3.position.set(ROOM3X, lerp(0.52, 1.3, o), lerp(-3.4, -2.6, o)); UNI3.rotation.x = lerp(0, -1.3, o); UNI3.scale.setScalar(lerp(0.6, 1, o));
    const v = ease(clamp(c / 3.7)); look(ROOM3X + lerp(0.9, 0.6, v), lerp(1.8, 1.7, v), lerp(-4.6, -4.4, v), ROOM3X, 1.2, -2.4, 56); }
  pin(tBall, 1.05); pin(tUni, 1.05);
  tBall.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBall.visible = false; tUni.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFriend(t) { // 4段目 25〜33：そばにいる人は、無理に励まさない。くやしさごと、ゆっくり歩き出す
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.4, '#e8905a');
    PAL4.userData.head.rotation.y = -0.4; DOT4.position.set(DX + 0.75, 1.75, -3.4); DOT4.userData.pop((t - 1.4) / 0.3);
    const u = ease(t / 4.3); look(DX + lerp(0.3, 0.0, u), lerp(1.7, 1.6, u), lerp(1.4, 0.9, u), DX, 0.9, -3.4, 56); }
  else { const c = t - 4.3; S.aim(RIVX, -5); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.5, '#e8905a');
    WALK4.forEach((p, i) => { p.position.x = RIVX - 2 - i * 0.8 + c * 0.7; poseWalk(p, c * 5 + i, 0.8); });
    const v = ease(clamp(c / 3.7)); look(RIVX + lerp(1.2, 1.8, v), lerp(1.5, 1.5, v), lerp(2.4, 2.0, v), RIVX + lerp(-1.6, -0.6, v), 1.1, -3, 56); }
  pin(tQuiet, 1.05); pin(tWalk, 1.05);
  tQuiet.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tQuiet.visible = false; tWalk.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2021年配信、ロックバンドの曲。再生は5億回超え
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#0a0e1e');
  const late = t > 4.3;
  DISC.rotation.z = -t * 2.4; DISC.visible = !late; BARS.userData.update(t);
  N21.position.set(EX, 2.2, -2.4); N21.userData.pop((t - 0.9) / 0.3); if (late) N21.visible = false;
  N5.position.set(EX, 2.2, -2.4); if (late) N5.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 9); look(EX + lerp(-0.5, 0.5, u), lerp(2.2, 2.0, u), lerp(2.4, 1.6, u), EX, 2.0, -2.6, 58);
  pin(t2021, 1.05); pin(tPlay, 1.05);
  t2021.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2021.visible = false; tPlay.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLine(t) { // 6段目 42〜49（決め手）：中止になった高校生の大会に向けて書かれた歌。タイトルは、漢字3文字
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
    LETTERS6.forEach((g, i) => { g.visible = t > 0.3 + i * 0.35; });
    const u = ease(t / 3.4); look(FX + lerp(0.2, 0.0, u), lerp(2.4, 2.1, u), lerp(-1.4, -2.0, u), FX, 0.8, -3.6, 56); }
  else { const c = t - 3.4; if (S.floor) S.floor.visible = false; S.aim(VIEWX, -10); S.hemi.intensity = 1.1; S.key.intensity = 0.9; S.darken(0.35, '#f0b070');
    BOX6.forEach((b, i) => { b.position.set(VIEWX - 0.7 + i * 0.7, 1.5, -3.2); b.userData.pop((c - 0.4 - i * 0.15) / 0.25); });
    look(VIEWX, 1.6, 1.0, VIEWX, 1.2, -30, 56); }
  pin(tLetter, 1.05); pin(tThree, 1.05);
  if (!late) tLetter.userData.pop((t - 0.3) / 0.35); else tThree.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（掲示板の前に戻る）
  shotNotice(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotNotice(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotGym },
  { a: 25, b: 33, f: shotFriend },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotLine },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '目標にしてきた大会が、<br>中止になった。'],
  [4.6, 9.0, '3年間の練習が、<br>行き場をなくす。'],
  [9.2, 13.2, '主人公は、部活に<br>すべてをかけた高校生。'],
  [13.2, 17.0, '家族にも話せず、<br>部屋に閉じこもる。'],
  [17.2, 21.0, '静かな体育館に、<br>ボールがひとつ転がる。'],
  [21.0, 25.0, 'しまったユニフォームを、<br>また広げてしまう。'],
  [25.2, 29.0, 'そばにいる人は、<br>無理に励まさない。'],
  [29.0, 33.0, 'くやしさごと、<br>ゆっくり歩き出す。'],
  [33.2, 37.4, '2021年配信、<br>ロックバンドの曲。'],
  [37.4, 41.8, '再生は、<br>5億回超え。'],
  [42.2, 45.6, '中止になった高校生の大会に<br>向けて書かれた歌。'],
  [45.6, 49.0, 'タイトルは、<br>漢字3文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>バックナンバーの、水平線。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q215', v2: true, answer: '水平線', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 21510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.0, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.0, 'poof', 0.4], [4.4, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [17.6, 'bubble'], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.6, 'bubble'], [29.2, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'バックナンバー': 'バックナンバー', '水平線': 'すいへいせん', '目標': 'もくひょう', '大会': 'たいかい', '中止になった': 'ちゅうしになった', '3年間': 'さんねんかん', '練習': 'れんしゅう', '行き場': 'いきば', '主人公': 'しゅじんこう', '部活': 'ぶかつ', '高校生': 'こうこうせい', '家族にも話せず': 'かぞくにもはなせず', '部屋': 'へや', '閉じこもる': 'とじこもる', '静かな体育館': 'しずかなたいいくかん', '転がる': 'ころがる', '広げて': 'ひろげて', '無理に励まさない': 'むりにはげまさない', '歩き出す': 'あるきだす', '2021年配信': 'にせんにじゅういちねんはいしん', 'ロックバンドの曲': 'ロックバンドのきょく', '再生': 'さいせい', '5億回超え': 'ごおくかいごえ', '向けて書かれた歌': 'むけてかかれたうた', '漢字3文字': 'かんじさんもじ', '曲': 'きょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n目標にしてきた大会が、中止になった。3年間の練習が、行き場をなくす。主人公は、部活にすべてをかけた高校生。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。正解は動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '部活'],
  },
});
applyQuizCards({ answer: '水平線', info: 'back number｜2021年', answerSize: 150, kind: '曲' });
