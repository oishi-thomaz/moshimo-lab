import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #197 君はロックを聴かない（曲・あいみょん・2017年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/06）：
//   ・日本レコード協会のストリーミング認定 ダイヤモンド（5億回以上。2026年10月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「君はロックを聴かない」、トラック・あいみょん・配信開始 2017-07-02）
//   ・ja.wikipedia.org 君はロックを聴かない ：あいみょんのメジャー3枚目のシングル。unBORDE から 2017年8月2日発売。好きな女の子への想いを募らせる
//     男の子の青春の片思いを歌う。全国AM/FMラジオ計42局でパワープレイ/ヘビーローテーション。作詞・作曲 あいみょん（シンガーソングライター）
//   ・歌の内容（歌詞のページ j-lyric.net/artist/a05996f/l041a92.html を読んで確かめた）：落ち込んでいる好きな子に、自分の好きな音楽で気持ちを届けたいと願う、男の子の片思い
// 物語：曲が描く状況（好きな子への片思いと、自分の好きな音楽で振り向かせたい気持ち）を、放課後の同級生の話として自分の言葉で作り直したもの
//   （視点・場面・順番は創作）。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、重なる言葉が曲名と文法の切れ端だけなのを確かめた）。
//   音源・ジャケット・MV の映像や設定（廃墟・古いビデオカメラ）・歌手の見た目は使わない。人は汎用の3D。レコードなど歌詞に出てくる小物は出さない
// 構成（ヒント6段）：1 放課後、窓ぎわでうつむくあの子・失恋したって、うわさで聞いた → 2 ぼくは、目立たない同級生・とりえは、大好きな音楽だけ
//   → 3 夕方の部屋で、音量を上げる・ギターが、窓ガラスをふるわせる → 4 あの子の好みとは、まるで違う音・それでも、好きな曲で振り向かせたい
//   → 5 2017年発売、シンガーソングライターの曲・ストリーミングは、5億回を突破 → 6 決め手：題名に、カタカナ3文字の音楽ジャンル・「君は」で始まる、10文字の題名
const S = quizStage({ bg: '#2a2230', floor: '#3a3038', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(19710);

const BOY = { skin: '#f1c9a5', hair: '#2a2420', shirt: '#f4f4f0', pants: '#2a3048' };
const GIRL = { skin: '#f4d3b5', hair: '#3a2a22', shirt: '#f4f4f0', pants: '#3a4a6a', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function ribbon(p, c = '#b8303a') { const r = box(0.16, 0.08, 0.03, mat(c)); r.position.set(0, 1.42, 0.15); p.add(r); }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function desk(x, z) { const g = new THREE.Group(); const t = box(0.7, 0.04, 0.5, mat('#c8a070')); t.position.y = 0.72; g.add(t); const fr = box(0.66, 0.7, 0.04, mat('#7a7e86')); fr.position.set(0, 0.36, -0.22); g.add(fr);
  const ch = box(0.42, 0.04, 0.4, mat('#c8a070')); ch.position.set(0, 0.44, 0.45); g.add(ch); const cb = box(0.42, 0.4, 0.04, mat('#c8a070')); cb.position.set(0, 0.66, 0.66); g.add(cb);
  g.position.set(x, 0, z); qs.add(g); return g; }
function guitar(c = '#c82a2a') { // 無地のエレキギター（ネックは +y）
  const g = new THREE.Group(); const b = box(0.42, 0.5, 0.08, mat(c)); g.add(b); const b2 = box(0.32, 0.22, 0.08, mat(c)); b2.position.set(-0.04, 0.32, 0); g.add(b2);
  const pg = box(0.16, 0.2, 0.01, mat('#f4f4f0')); pg.position.set(0.06, -0.04, 0.045); g.add(pg);
  const nk = box(0.07, 0.8, 0.04, mat('#8a5a2a')); nk.position.set(0, 0.8, 0.02); g.add(nk); const hd = box(0.1, 0.16, 0.04, mat('#1a1a1e')); hd.position.set(0, 1.26, 0.02); g.add(hd);
  for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 10), mat('#e8e8ec')); k.rotation.x = Math.PI / 2; k.position.set(0.12, -0.12 - i * 0.07, 0.05); g.add(k); }
  return g; }
function speaker(h = 1.2) { const g = new THREE.Group(); const b = box(0.7, h, 0.5, mat('#1a1a1e')); b.position.y = h / 2; g.add(b);
  const cones = []; for (const y of [h * 0.32, h * 0.72]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 24), mat('#3a3a40')); c.rotation.x = Math.PI / 2; c.position.set(0, y, 0.26); g.add(c); cones.push(c); }
  g.userData.cones = cones; return g; }
function rings(n, color) { return Array.from({ length: n }, () => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 32), gl(color, 0.7)); qs.add(r); return r; }); }

// ---------- 1段目. 夕方の教室（x=20）。窓ぎわの席で、机に顔をふせるあの子。入口から見ている男の子 ----------
const AX = 20;
{ const fl = box(12, 0.04, 10, mat('#a07850')); fl.position.set(AX, 0.03, -3); qs.add(fl);
  const back = box(12, 3.6, 0.2, mat('#e8e0cc')); back.position.set(AX, 1.8, -8); qs.add(back);
  const bb = box(4.4, 1.3, 0.05, mat('#2a4a3a')); bb.position.set(AX - 1, 1.9, -7.88); qs.add(bb);
  const wall = box(0.2, 3.6, 10, mat('#e8e0cc')); wall.position.set(AX + 4.4, 1.8, -3); qs.add(wall);
  for (let i = 0; i < 3; i++) { const w = box(0.05, 1.6, 2.2, gl('#ffb870')); w.position.set(AX + 4.28, 2.0, -6.4 + i * 2.8); qs.add(w); }
  const cur = box(0.06, 2.2, 0.5, mat('#e8dca8')); cur.position.set(AX + 4.2, 1.9, -7.4); qs.add(cur); }
for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) desk(AX - 2.4 + i * 1.5 + (i === 3 ? 0.7 : 0), -6 + j * 1.6);
const SUN1 = new THREE.PointLight('#ffa860', 3.0, 10); SUN1.position.set(AX + 3.6, 2.4, -4.2); qs.add(SUN1);
const GIRL1 = person(GIRL, AX + 2.75, -4.0, 0); sit(GIRL1, -0.36); ribbon(GIRL1); GIRL1.userData.head.rotation.x = 0.9; GIRL1.userData.arms.forEach(a => a.rotation.x = -1.4);
const BOY1 = person(BOY, AX - 3.4, -0.6, Math.PI / 2 + 0.5); ribbon(BOY1, '#2a3a6a');
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.5 }); qs.add(Q1);
const tDown = tag('放課後、窓ぎわでうつむくあの子', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tDown);
const tRumor = tag('失恋したって、うわさで聞いた', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tRumor);

// ---------- 2段目. 昼休みの廊下（x=80）。にぎやかな輪の外で、ひとりヘッドホンの男の子 → 目を閉じて、音に乗る ----------
const BX = 80;
{ const fl = box(6, 0.04, 30, mat('#b8b0a0')); fl.position.set(BX, 0.03, -10); qs.add(fl);
  for (const s of [-1, 1]) { const w = box(0.2, 3.4, 30, mat('#e8e0cc')); w.position.set(BX + s * 3, 1.7, -10); qs.add(w); }
  for (let i = 0; i < 5; i++) { const w = box(0.05, 1.4, 1.8, gl('#bfe0f8')); w.position.set(BX - 2.88, 2.0, -2 - i * 5); qs.add(w); } }
const CROWD2 = []; for (let i = 0; i < 5; i++) { const p = person({ ...(i % 2 ? GIRL : BOY), hair: ['#2a2420', '#5a3a28', '#1a1a1e'][i % 3] }, BX + 1.0 + Math.cos(i * 1.26) * 0.9, -6 + Math.sin(i * 1.26) * 0.9, -i * 1.26 - Math.PI / 2); CROWD2.push(p); }
const BOY2 = person(BOY, BX - 1.6, -2.6, 0.4);
const PHONES2 = new THREE.Group(); { const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 20, Math.PI), mat('#1a1a1e')); band.position.y = 0.3; PHONES2.add(band); for (const s of [-1, 1]) { const c = box(0.08, 0.16, 0.14, mat(SONG_GREEN)); c.position.set(s * 0.23, 0.26, 0); PHONES2.add(c); } }
BOY2.userData.head.add(PHONES2);
const NOTES2 = makeBars(7, SONG_GREEN, 0.12, 0.06); NOTES2.position.set(BX - 0.85, 1.55, -2.4); NOTES2.scale.set(0.7, 0.3, 0.7); qs.add(NOTES2);
const tPlain = tag('ぼくは、目立たない同級生', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tPlain);
const tMusic = tag('とりえは、大好きな音楽だけ', { size: 44, w: 900, bg: SONG_GREEN, sx: 2.0 }); qs.add(tMusic);

// ---------- 3段目. 夕方の自分の部屋（x=140）。ギターと大きなスピーカー。音量のつまみを回すと、窓ガラスがふるえる ----------
const CX = 140;
{ const fl = box(8, 0.04, 7, mat('#8a6a4a')); fl.position.set(CX, 0.03, -2.5); qs.add(fl);
  const wl = box(8, 3.6, 0.2, mat('#5a6a8a')); wl.position.set(CX, 1.8, -6); qs.add(wl); const sw = box(0.2, 3.6, 7, mat('#5a6a8a')); sw.position.set(CX - 4, 1.8, -2.5); qs.add(sw);
  const bed = box(2.0, 0.5, 1.2, mat('#3a5a8a')); bed.position.set(CX + 2.6, 0.25, -4.8); qs.add(bed);
  const rug = box(2.4, 0.02, 1.8, mat('#c86a3a')); rug.position.set(CX, 0.05, -2.6); qs.add(rug); }
const WIN3 = box(1.6, 1.2, 0.05, gl('#ff9a5a')); WIN3.position.set(CX + 0.4, 2.2, -5.88); qs.add(WIN3);
const SPK3 = [speaker(1.3), speaker(1.3)]; SPK3.forEach((s, i) => { s.position.set(CX - 1.2 + i * 3.0, 0, -5.4); qs.add(s); });
const AMP3 = box(0.6, 0.3, 0.3, mat('#2a2a2e')); AMP3.position.set(CX + 0.4, 0.95, -5.5); qs.add(AMP3);
const TABLE3 = box(1.2, 0.8, 0.5, mat('#6a4a2a')); TABLE3.position.set(CX + 0.4, 0.4, -5.5); qs.add(TABLE3);
const KNOB3 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16), mat('#e6b450')); KNOB3.rotation.x = Math.PI / 2; KNOB3.position.set(CX + 0.55, 0.98, -5.33); qs.add(KNOB3);
const GTR3 = guitar('#c82a2a'); GTR3.position.set(CX - 2.6, 0.6, -4.8); GTR3.rotation.set(-0.15, 0.4, 0.1); qs.add(GTR3);
const BOY3 = person({ ...BOY, shirt: '#3a5a3a' }, CX - 0.3, -4.8, Math.PI + 0.5);
const RING3 = rings(4, '#ffe0a0');
const tLoud = tag('夕方の部屋で、音量を上げる', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tLoud);
const tShake = tag('ギターが、窓ガラスをふるわせる', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tShake);

// ---------- 4段目. 夕方の中庭（x=200）。ベンチのあの子に、小さなスピーカーを差し出す男の子 → あの子が顔を上げる ----------
const DX = 200;
{ const fl = box(14, 0.04, 12, mat('#6a8a4a')); fl.position.set(DX, 0.03, -4); qs.add(fl);
  const path = box(2, 0.05, 12, mat('#c8b898')); path.position.set(DX + 2, 0.05, -4); qs.add(path);
  const sch = box(14, 6, 2, mat('#e8e0cc')); sch.position.set(DX, 3, -10); qs.add(sch);
  for (let i = 0; i < 12; i++) { const w = box(1.0, 0.8, 0.05, gl('#ffd0a0')); w.position.set(DX - 5.5 + (i % 6) * 2.2, 1.6 + Math.floor(i / 6) * 2.2, -8.97); qs.add(w); }
  const bench = box(1.8, 0.1, 0.5, mat('#8a6a4a')); bench.position.set(DX, 0.48, -3.6); qs.add(bench); for (const s of [-1, 1]) { const l = box(0.08, 0.46, 0.4, mat('#3a3a40')); l.position.set(DX + s * 0.8, 0.23, -3.6); qs.add(l); }
  for (let i = 0; i < 3; i++) { const tr = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), mat('#4a7a3a')); tr.position.set(DX - 5 + i * 5, 2.6, -7.4); qs.add(tr); const tk = box(0.2, 2, 0.2, mat('#6a4a2a')); tk.position.set(DX - 5 + i * 5, 1, -7.4); qs.add(tk); } }
const GIRL4 = person(GIRL, DX - 0.3, -3.65, 0); sit(GIRL4, -0.1); ribbon(GIRL4);
const BOY4 = person(BOY, DX + 0.9, -2.5, -Math.PI / 2 - 0.5); ribbon(BOY4, '#2a3a6a');
const MINI4 = box(0.26, 0.16, 0.1, mat(SONG_GREEN)); MINI4.position.set(0, -0.66, 0.12); BOY4.userData.arms[1].add(MINI4);
const RING4 = rings(3, SONG_GREEN);
const tDiff = tag('あの子の好みとは、まるで違う音', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tDiff);
const tTurn = tag('それでも、好きな曲で振り向かせたい', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tTurn);

// ---------- 5段目. 暗い部屋（x=260）。回る無地のディスクと音のバー、緑の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#1e2028')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#161820')); wl.position.set(EX, 2.5, -5.4); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 1.95, -2.6); DISC.scale.setScalar(0.5); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const N17 = tag('2017', { size: 110, w: 420, h: 170, bg: SONG_GREEN, color: '#ffffff', sx: 0.8 }); qs.add(N17);
const t2017 = tag('2017年発売、シンガーソングライターの曲', { size: 34, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(t2017);
const tPlays = tag('ストリーミングは、5億回を突破', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tPlays);

// ---------- 6段目. ステージ（x=320）。スポットライトの中の、無地のエレキギター → 10文字ぶんの四角（3〜5文字目が緑） ----------
const FX = 320;
{ const fl = box(14, 0.04, 10, mat('#1a1a20')); fl.position.set(FX, 0.03, -3); qs.add(fl);
  const st = box(6, 0.4, 3, mat('#2a2a30')); st.position.set(FX, 0.2, -3); qs.add(st);
  const wl = box(14, 6, 0.2, mat('#101014')); wl.position.set(FX, 3, -6); qs.add(wl);
  for (let i = 0; i < 4; i++) { const sp = speaker(1.0); sp.position.set(FX - 2.6 + (i % 2) * 0.75 + (i > 1 ? 4.45 : 0), 0.4, -4.2); qs.add(sp); } }
const GTR6 = guitar('#2eaa5a'); GTR6.position.set(FX, 1.0, -3.0); GTR6.rotation.z = -0.2; qs.add(GTR6);
const STAND6 = box(0.05, 0.6, 0.05, mat('#3a3a40')); STAND6.position.set(FX, 0.7, -3.1); qs.add(STAND6);
const SPOT6 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false })); SPOT6.position.set(FX, 3.0, -3.0); qs.add(SPOT6);
const SL6 = new THREE.PointLight('#fff4d8', 2.6, 6); SL6.position.set(FX, 3.2, -2.2); qs.add(SL6);
const BOX6 = Array.from({ length: 10 }, (_, i) => { const lab = i === 0 ? '君' : i === 1 ? 'は' : '　'; const g = i >= 2 && i <= 4; const b = tag(lab, { size: 80, w: 150, h: 150, bg: g ? SONG_GREEN : '#ffffff', color: '#14161c', sx: 0.21 }); qs.add(b); return b; });
const tGenre = tag('題名に、カタカナ3文字の音楽ジャンル', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tGenre);
const tTen = tag('「君は」で始まる、10文字の題名', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tTen);

// ---------- shots ----------
const ALL = [tDown, tRumor, tPlain, tMusic, tLoud, tShake, tDiff, tTurn, t2017, tPlays, tGenre, tTen, Q1, N17, ...BOX6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotClass(t, quiz = 0) { // 1段目 0〜9：放課後、窓ぎわでうつむくあの子。失恋したって、うわさで聞いた（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.2, '#ff9a5a');
  const k = quiz ? 6 : t;
  GIRL1.userData.head.rotation.x = 0.9 + Math.sin(k * 1.2) * 0.05;
  const late = !quiz && t > 4.6;
  if (quiz || !late) { const u = ease(clamp(k / 4.6)); look(AX + lerp(-0.4, 0.2, u), lerp(2.3, 2.1, u), lerp(1.0, 0.2, u), AX + 2.5, 0.9, -4.2, 58); }
  else { const v = ease(clamp((t - 4.6) / 4.4)); BOY1.userData.head.rotation.y = 0.15; look(AX + lerp(-0.6, -0.9, v), lerp(1.8, 1.75, v), lerp(2.6, 2.0, v), AX - 3.3, 1.3, -0.6, 56); }
  Q1.position.set(AX + 2.0, 1.45, -4.6); if (quiz || !late) Q1.userData.pop(1); else Q1.visible = false;
  pin(tDown, 1.05); pin(tRumor, 1.05);
  if (!quiz) { tDown.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tDown.visible = false; tRumor.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotHall(t) { // 2段目 9〜17：ぼくは、目立たない同級生。とりえは、大好きな音楽だけ
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
  const late = t > 4.3;
  CROWD2.forEach((p, i) => { p.userData.arms[i % 2].rotation.x = -0.6 + Math.sin(t * 5 + i) * 0.4; p.userData.head.rotation.y = Math.sin(t * 2 + i) * 0.3; });
  PHONES2.visible = true; NOTES2.visible = late; NOTES2.userData.update(t);
  BOY2.userData.head.rotation.x = late ? -0.15 : 0.2; BOY2.position.y = late ? Math.abs(Math.sin(t * 5)) * 0.04 : 0;
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(-0.2, -0.6, u), lerp(1.9, 1.8, u), lerp(2.4, 1.2, u), BX - 0.6, 1.4, -4.4, 58); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-0.3, -0.6, v), lerp(1.9, 1.85, v), lerp(0.2, -0.4, v), BX - 1.5, 1.8, -2.6, 56); }
  pin(tPlain, 1.05); pin(tMusic, 1.05);
  tPlain.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPlain.visible = false; tMusic.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoom(t) { // 3段目 17〜25：夕方の部屋で、音量を上げる。ギターの音が、窓をふるわせる
  base(); S.aim(CX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.25, '#ff9a5a');
  const late = t > 4.3;
  const vol = clamp((t - 1.0) / 2.5); KNOB3.rotation.y = vol * 3;
  BOY3.userData.arms[1].rotation.x = late ? -0.2 : -0.9;
  const amp = late ? 1 : vol;
  SPK3.forEach((s, i) => s.userData.cones.forEach(c => c.scale.set(1 + Math.abs(Math.sin(t * 22 + i)) * 0.25 * amp, 1, 1 + Math.abs(Math.sin(t * 22 + i)) * 0.25 * amp)));
  WIN3.position.x = CX + 0.4 + (late ? Math.sin(t * 50) * 0.03 : 0);
  RING3.forEach((r, i) => { const k = ((t * 0.9 + i / 4) % 1); r.visible = amp > 0.3; const s = SPK3[i % 2]; r.position.set(s.position.x, 0.9, s.position.z + 0.4 + k * 1.2); r.scale.setScalar(0.8 + k * 2); r.material.opacity = 0.7 * (1 - k); });
  if (!late) { const u = ease(t / 4.3); look(CX + lerp(1.9, 1.6, u), lerp(1.6, 1.5, u), lerp(-2.8, -3.3, u), CX + 0.3, 1.0, -5.4, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); BOY3.rotation.y = Math.PI + 0.2 - v * 0.6; BOY3.userData.legs[0].rotation.x = Math.sin(t * 10) * 0.2; look(CX + lerp(-0.4, 0.2, v), lerp(2.0, 2.1, v), lerp(0.8, 0.2, v), CX + 0.2, 1.7, -5.2, 60); }
  pin(tLoud, 1.05); pin(tShake, 1.05);
  tLoud.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLoud.visible = false; tShake.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYard(t) { // 4段目 25〜33：あの子の好みとは、まるで違う音。それでも、この音で振り向かせたい
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.2, '#ff9a5a');
  const late = t > 4.3;
  BOY4.userData.arms[1].rotation.x = -1.3;
  GIRL4.userData.head.rotation.x = late ? lerp(0.6, -0.1, clamp((t - 5.0) / 1.2)) : 0.6; GIRL4.userData.head.rotation.y = late ? lerp(0, 0.6, clamp((t - 5.0) / 1.2)) : 0;
  RING4.forEach((r, i) => { const k = ((t * 0.8 + i / 3) % 1); r.visible = true; MINI4.getWorldPosition(_u); r.position.set(_u.x - k * 0.8, _u.y, _u.z - k * 0.4); r.rotation.y = Math.PI / 2; r.scale.setScalar(0.4 + k * 1.4); r.material.opacity = 0.7 * (1 - k); });
  if (!late) { const u = ease(t / 4.3); look(DX + lerp(-1.2, -0.8, u), lerp(1.8, 1.7, u), lerp(1.4, 0.8, u), DX + 0.2, 1.0, -3.2, 58); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(0.6, 0.4, v), lerp(1.6, 1.5, v), lerp(0.6, 0.0, v), DX + 0.1, 1.1, -3.4, 54); }
  pin(tDiff, 1.05); pin(tTurn, 1.05);
  tDiff.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDiff.visible = false; tTurn.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDisc(t) { // 5段目 33〜42：2017年発売、シンガーソングライターの曲。ストリーミングは、5億回を突破
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.8, '#04050a');
  DISC.rotation.z = -t * 1.6; BARS.userData.update(t);
  const late = t > 4.3;
  N17.position.set(EX, 2.85, -2.5); N17.userData.pop((t - 0.9) / 0.3); if (late) N17.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.6, 0.6, u), lerp(2.2, 2.0, u), lerp(2.0, 1.4, u), EX, 1.9, -2.6, 60);
  pin(t2017, 1.05); pin(tPlays, 1.05);
  t2017.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2017.visible = false; tPlays.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStage(t) { // 6段目 42〜49（決め手）：題名に、カタカナ3文字の音楽ジャンル。「君は」で始まる、10文字の題名
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.6, '#06060c');
  const late = t > 3.4;
  GTR6.rotation.y = Math.sin(t * 0.8) * 0.3;
  BOX6.forEach((b, i) => { b.position.set(FX - 0.99 + i * 0.22, 2.35, -2.6); b.userData.pop(late ? (t - 3.7 - i * 0.12) / 0.25 : 0); });
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(0.6, 0.3, u), lerp(1.6, 1.5, u), lerp(-0.6, -1.2, u), FX, 1.5, -3, 54); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(0.2, 0, v), lerp(2.0, 2.0, v), lerp(1.8, 2.2, v), FX, 1.85, -2.8, 56); }
  pin(tGenre, 1.05); pin(tTen, 1.05);
  if (!late) tGenre.userData.pop((t - 0.3) / 0.35); else tTen.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（夕方の教室に戻る）
  shotClass(6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotClass(t, 0) },
  { a: 9, b: 17, f: shotHall },
  { a: 17, b: 25, f: shotRoom },
  { a: 25, b: 33, f: shotYard },
  { a: 33, b: 42, f: shotDisc },
  { a: 42, b: 49, f: shotStage },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '放課後、窓ぎわで<br>うつむくあの子。'],
  [5.0, 9.0, '失恋したって、<br>うわさで聞いた。'],
  [9.2, 13.2, 'ぼくは、<br>目立たない同級生。'],
  [13.2, 17.0, 'とりえは、<br>大好きな音楽だけ。'],
  [17.2, 21.0, '夕方の部屋で、<br>音量を上げる。'],
  [21.0, 25.0, 'ギターが、<br>窓ガラスをふるわせる。'],
  [25.2, 29.0, 'あの子の好みとは、<br>まるで違う音。'],
  [29.0, 33.0, 'それでも、好きな曲で<br>振り向かせたい。'],
  [33.2, 37.4, '2017年発売、<br>シンガーソングライターの曲。'],
  [37.4, 41.8, 'ストリーミングは、<br>5億回を突破。'],
  [42.2, 45.6, '題名に、カタカナ3文字の<br>音楽ジャンル。'],
  [45.6, 49.0, '「君は」で始まる、<br>10文字の題名。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、あいみょんの、<br>君はロックを聴かない。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q197', v2: true, answer: '君はロックを聴かない', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'hopeful', seed: 19710,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'bubble', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'あいみょん': 'あいみょん', '君はロックを聴かない': 'きみはロックをきかない', '放課後': 'ほうかご', '窓ぎわ': 'まどぎわ', 'うつむくあの子': 'うつむくあのこ', '失恋した': 'しつれんした', 'うわさで聞いた': 'うわさできいた', '目立たない同級生': 'めだたないどうきゅうせい', 'とりえ': 'とりえ', '大好きな音楽': 'だいすきなおんがく', '夕方の部屋': 'ゆうがたのへや', '音量を上げる': 'おんりょうをあげる', 'ギター': 'ギター', '窓ガラスをふるわせる': 'まどガラスをふるわせる', 'あの子の好み': 'あのこのこのみ', 'まるで違う音': 'まるでちがうおと', '好きな曲で': 'すきなきょくで', '振り向かせたい': 'ふりむかせたい', '2017年発売': 'にせんじゅうななねんはつばい', 'シンガーソングライター': 'シンガーソングライター', '曲': 'きょく', 'ストリーミング': 'ストリーミング', '5億回を突破': 'ごおくかいをとっぱ', '題名': 'だいめい', 'カタカナ3文字': 'カタカナさんもじ', '音楽ジャンル': 'おんがくジャンル', '「君は」で始まる': 'きみはではじまる', '10文字': 'じゅうもじ', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n放課後、窓ぎわでうつむくあの子。失恋したって、うわさで聞いた。ぼくは、目立たない同級生。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '片想いソング'],
  },
});
applyQuizCards({ answer: '君はロックを聴かない', info: 'あいみょん｜2017年', answerSize: 80, kind: '曲' });
