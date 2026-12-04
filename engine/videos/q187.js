import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #187 怪獣の花唄（曲・Vaundy・2020年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/04）：
//   ・日本レコード協会のストリーミング認定 ダイヤモンド（5億回以上。2024年1月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「怪獣の花唄」、トラック・Vaundy・配信開始 2020-05-11）
//   ・Vaundy 公式サイト vaundy.jp/feature/biography ：2022年12月31日 第73回紅白歌合戦で「おもかげ」とともに披露。「オリコン年間カラオケランキング 2023」1位、
//     「DAM年間カラオケランキング2024」で2年連続1位。ストリーミング累計 2025年9月17日に10億回再生を突破（ソロアーティスト史上最年少）。2021年3月 マルハニチロのTVCMに起用
//   ・ja.wikipedia.org 怪獣の花唄 ：2020年5月11日に配信限定で先行リリース、1stアルバム『strobo』（2020年5月27日）の4曲目
//   ・UtaTen の解説 utaten.com/specialArticle/index/8187 ：主人公が、かつて一緒に過ごし、ギターを弾きながら楽しそうに歌っていた友人を思い出し、その歌をもう一度聴きたいと願う。
//     子どもから大人へ移る時期の不安と、過去を大切にしたい思い
// 物語：曲が描く状況（大人になった主人公が、楽しそうに歌っていた友だちとの日々を思い出し、またあの歌を、と願う）を、古いカセットテープを見つけた会社員の話として
//   自分の言葉で作り直したもの（視点・場面・順番は創作）。友だちが亡くなったとは描かない。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、
//   重なる言葉が曲名と文法の切れ端だけなのを確かめた）。音源・ジャケット・MV の映像や設定・歌手の見た目は使わない。人は汎用の3D
// 構成（ヒント6段）：1 部屋の奥から出てきた、古いカセット・再生すると、あの日がよみがえる → 2 大人になって、毎日を無難にこなすだけ・でも胸の奥に、ずっと残る友だちがいる
//   → 3 夕焼けの屋上、ラジカセのとなりの友だち・誰よりも楽しそうに、大きく口をあけて → 4 あの笑顔に、また会いたい・今度は自分が、あの曲をうたう番
//   → 5 2020年発売、10億回再生のロック・2年連続で、カラオケ年間1位 → 6 決め手：題名には、空想の巨大な生き物・鼻歌と同じ読みの言葉も入っている
const S = quizStage({ bg: '#1a1e2c', floor: '#262a36', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(18710);

const ME = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#e8e4dc', pants: '#3a3e4a' };
const ME_SUIT = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#3a4050', pants: '#2a2e38', tie: true };
const BOY = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#f0f0ec', pants: '#2a3048', scale: 0.92 };
const PAL = { skin: '#e8b98f', hair: '#6a4a2a', shirt: '#f0f0ec', pants: '#2a3048', scale: 0.92 };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function boombox(c = '#c8c4bc') { const g = new THREE.Group(); const b = box(0.9, 0.46, 0.26, mat(c)); g.add(b);
  for (const s of [-1, 1]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 20), mat('#2a2a2e')); sp.rotation.x = Math.PI / 2; sp.position.set(s * 0.28, -0.02, 0.14); g.add(sp); }
  const deck = box(0.26, 0.16, 0.02, mat('#3a3e48')); deck.position.set(0, 0.0, 0.14); g.add(deck); const hd = box(0.7, 0.04, 0.04, mat('#8a8e96')); hd.position.set(0, 0.32, 0); g.add(hd);
  for (const s of [-1, 1]) { const p = box(0.04, 0.1, 0.04, mat('#8a8e96')); p.position.set(s * 0.33, 0.27, 0); g.add(p); } return g; }
function tape() { const g = new THREE.Group(); const b = box(0.4, 0.26, 0.05, mat('#2a2a30')); g.add(b); const lb = box(0.34, 0.1, 0.01, mat('#e8e0c8')); lb.position.set(0, 0.05, 0.03); g.add(lb);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), mat('#e8e8e8')); r.rotation.x = Math.PI / 2; r.position.set(s * 0.09, -0.05, 0); g.add(r); } return g; }

// ---------- 1段目. 夜の部屋（x=20）。開いた押し入れの前、ほこりをかぶったカセットテープを取り出す男、床に古いラジカセ ----------
const AX = 20;
{ const fl = box(8, 0.04, 7, mat('#6a5a48')); fl.position.set(AX, 0.03, -2.5); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#c8bca8')); wl.position.set(AX, 1.8, -6); qs.add(wl);
  const sw = box(0.2, 3.6, 7, mat('#b8ac98')); sw.position.set(AX - 4, 1.8, -2.5); qs.add(sw);
  const cl = box(2.4, 2.6, 0.9, mat('#3a3028')); cl.position.set(AX + 1.2, 1.3, -5.5); qs.add(cl); const shelf = box(2.3, 0.06, 0.8, mat('#8a7458')); shelf.position.set(AX + 1.2, 1.3, -5.45); qs.add(shelf);
  for (let i = 0; i < 3; i++) { const bx = box(0.6, 0.4, 0.5, mat(['#c8a878', '#a89070', '#d8c098'][i])); bx.position.set(AX + 0.4 + i * 0.7, 1.55, -5.4); qs.add(bx); }
  const lamp = new THREE.PointLight('#ffd8a0', 1.6, 7); lamp.position.set(AX + 0.5, 2.6, -2.5); qs.add(lamp); }
const ME1 = person(ME, AX + 0.4, -3.9, 0.25);
const GT1 = tape(); GT1.position.set(AX + 0.9, 1.4, -5.2); qs.add(GT1);
const BB1 = boombox(); BB1.position.set(AX - 0.4, 0.26, -3.2); BB1.rotation.y = 0.6; qs.add(BB1);
const DUST1 = []; for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 4, 3), gl('#fff4d8', 0.8)); qs.add(d); DUST1.push(d); }
const NOTE1 = []; for (let i = 0; i < 4; i++) { const n = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), gl('#ffd878')); n.add(h); const st = box(0.015, 0.18, 0.015, gl('#ffd878')); st.position.set(0.05, 0.09, 0); n.add(st); qs.add(n); NOTE1.push(n); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.5 }); qs.add(Q1);
const tFound = tag('部屋の奥から出てきた、古いカセット', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tFound);
const tBack = tag('再生すると、あの日がよみがえる', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tBack);

// ---------- 2段目. 夜のオフィス（x=80）。ひとりだけ残ってパソコンに向かう男、窓に映るビルの灯り ----------
const BX = 80;
{ const fl = box(12, 0.04, 9, mat('#4a4e58')); fl.position.set(BX, 0.03, -3); qs.add(fl); const wl = box(12, 4, 0.2, mat('#2a3040')); wl.position.set(BX, 2, -7.2); qs.add(wl);
  for (let i = 0; i < 4; i++) { const w = box(2.4, 2.2, 0.05, gl('#1a2238')); w.position.set(BX - 4.2 + i * 2.8, 2.2, -7.08); qs.add(w);
    for (let j = 0; j < 6; j++) { const l = box(0.14, 0.1, 0.02, gl(R() < 0.6 ? '#ffe0a0' : '#5a6a8a')); l.position.set(BX - 5.1 + i * 2.8 + R() * 1.8, 1.4 + R() * 1.6, -7.04); qs.add(l); } }
  for (let i = 0; i < 4; i++) { const d = box(1.6, 0.06, 0.9, mat('#c8c4bc')); d.position.set(BX - 3 + (i % 2) * 3.6, 0.76, -2.4 - Math.floor(i / 2) * 2.4); qs.add(d); } }
const PC2 = box(0.6, 0.4, 0.04, gl('#a8d0f0')); PC2.position.set(BX - 3, 1.02, -2.7); qs.add(PC2);
const PCL2 = new THREE.PointLight('#a8d0f0', 1.4, 3); PCL2.position.set(BX - 3, 1.2, -2.2); qs.add(PCL2);
const ME2 = person(ME_SUIT, BX - 3, -1.8, Math.PI); sit(ME2, -0.36); ME2.userData.arms.forEach(a => a.rotation.x = -1.2);
const tDull = tag('大人になって、毎日を無難にこなすだけ', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tDull);
const tFriend = tag('でも胸の奥に、ずっと残る友だちがいる', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tFriend);

// ---------- 3段目. 夕焼けの学校の屋上（x=140）。ラジカセの横で両手を広げて歌う友だちと、となりで笑う少年 ----------
const CX = 140;
{ const fl = box(14, 0.3, 10, mat('#9a9088')); fl.position.set(CX, 0.15, -3); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), new THREE.MeshBasicMaterial({ color: '#f0a060', fog: false })); sky.position.set(CX, 14, -60); qs.add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(3, 32), new THREE.MeshBasicMaterial({ color: '#ffe0a0', fog: false })); sun.position.set(CX + 6, 6, -58); qs.add(sun);
  for (let i = 0; i < 15; i++) { const p = box(0.05, 1.8, 0.05, mat('#5a6a5a')); p.position.set(CX - 7 + i, 1.2, -7.9); qs.add(p); }
  for (const y of [0.5, 2.0]) { const r = box(14, 0.05, 0.05, mat('#5a6a5a')); r.position.set(CX, y, -7.9); qs.add(r); }
  for (let i = 0; i < 9; i++) { const h = box(3, 3 + R() * 5, 3, mat('#6a5a6a')); h.position.set(CX - 20 + i * 5, 0, -30 - R() * 10); qs.add(h); } }
const PAL3 = person(PAL, CX - 0.5, -4.6, 0.25, 0.3);
const GT3 = boombox('#c84a2a'); GT3.position.set(CX - 1.5, 0.53, -4.3); GT3.rotation.y = 0.5; qs.add(GT3);
const MOUTH3 = box(0.16, 0.09, 0.02, mat('#5a1a1a')); MOUTH3.position.set(0, 0.12, 0.2); PAL3.userData.head.add(MOUTH3);
const BOY3 = person(BOY, CX + 0.9, -4.4, -0.5, 0.3); sit(BOY3, -0.05);
const SUN3 = new THREE.PointLight('#ffb070', 1.8, 14); SUN3.position.set(CX + 2, 3, -6); qs.add(SUN3);
const NOTE3 = []; for (let i = 0; i < 6; i++) { const n = NOTE1[0].clone(); qs.add(n); NOTE3.push(n); }
const tRoof = tag('夕焼けの屋上、ラジカセのとなりの友だち', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tRoof);
const tLoud = tag('誰よりも楽しそうに、大きく口をあけて', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tLoud);

// ---------- 4段目. 夜の川沿いの道（x=200）。スーツの男が古いラジカセを肩にさげて歩き出す ----------
const DX = 200;
{ const rd = box(5, 0.04, 40, mat('#4a4c54')); rd.position.set(DX, 0.03, -10); qs.add(rd); const rv = box(14, 0.03, 40, mat('#1e2a44')); rv.position.set(DX - 9.5, 0.02, -10); qs.add(rv);
  for (let i = 0; i < 6; i++) { const p = box(0.1, 3.4, 0.1, mat('#5a5e66')); p.position.set(DX + 2.6, 1.7, 2 - i * 7); qs.add(p); const lp = box(0.4, 0.1, 0.3, gl('#ffe4b0')); lp.position.set(DX + 2.4, 3.4, 2 - i * 7); qs.add(lp); }
  for (let i = 0; i < 12; i++) { const b = box(2, 2 + R() * 8, 2, mat('#232838')); b.position.set(DX - 20 + i * 3.5, 0, -40); qs.add(b); } }
const SL4 = new THREE.PointLight('#ffe0b0', 1.8, 9); SL4.position.set(DX + 1.5, 3.2, -4); qs.add(SL4);
const ME4 = person(ME_SUIT, DX, -2, Math.PI);
const CASE4 = new THREE.Group(); { const c = box(0.5, 0.36, 0.16, mat('#3a2e24')); CASE4.add(c); const st = box(0.04, 0.5, 0.02, mat('#2a2018')); st.position.set(0.12, 0.3, 0.06); st.rotation.z = -0.5; CASE4.add(st); } CASE4.position.set(0.32, 0.8, 0.0); ME4.add(CASE4);
const tSmile = tag('あの笑顔に、また会いたい', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tSmile);
const tTurn = tag('今度は自分が、あの曲をうたう番', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tTurn);

// ---------- 5段目. 暗い部屋（x=260）。回る無地のディスクと音のバー、金色の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#1e2230')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 6, 0.2, mat('#161a26')); wl.position.set(EX, 3, -5.4); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const N20 = tag('2020', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N20);
const N1 = tag('1位', { size: 110, w: 420, h: 170, bg: SONG_GREEN, color: '#ffffff', sx: 0.9 }); qs.add(N1);
const t2020 = tag('2020年発売、10億回再生のロック', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2020);
const tKara = tag('2年連続で、カラオケ年間1位', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(tKara);

// ---------- 6段目. 夜の原っぱ（x=320）。遠くの山の向こうから顔を出す、大きな角のある生き物の影と、浮かぶ音符 ----------
const FX = 320;
{ const fl = box(40, 0.04, 30, mat('#2a3a2e')); fl.position.set(FX, 0.03, -8); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: '#1e2a4a', fog: false })); sky.position.set(FX, 14, -50); qs.add(sky);
  for (let i = 0; i < 40; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.06, 4, 3), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false })); st.position.set(FX - 30 + R() * 60, 10 + R() * 20, -49); qs.add(st); }
  for (const [x, h] of [[-8, 4], [0, 3], [8, 5]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(7, h, 4), mat('#1a2420')); m.position.set(FX + x, h / 2, -26); qs.add(m); } }
const BEAST6 = new THREE.Group(); { const m = mat('#3a5a4a');
  const body = box(4, 4.6, 3, m); body.position.y = 2.3; BEAST6.add(body); const head = box(2.6, 2.0, 2.4, m); head.position.set(0, 5.4, 0.5); BEAST6.add(head);
  for (const s of [-1, 1]) { const horn = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.2, 6), mat('#c8c0a0')); horn.position.set(s * 0.9, 6.9, 0.4); horn.rotation.z = -s * 0.3; BEAST6.add(horn);
    const eye = box(0.4, 0.3, 0.05, gl('#ffe070')); eye.position.set(s * 0.6, 5.6, 1.72); BEAST6.add(eye); const arm = box(0.9, 2.4, 0.9, m); arm.position.set(s * 2.5, 2.8, 0.4); arm.rotation.z = s * 0.3; BEAST6.add(arm); }
  const spikes = [0, 1, 2].map(i => { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 4), mat('#2a4a3a')); sp.position.set(0, 3.2 + i * 1.1, -1.6); sp.rotation.x = -0.6; BEAST6.add(sp); return sp; });
  const mouth = box(1.2, 0.3, 0.05, mat('#1a1a1a')); mouth.position.set(0, 4.85, 1.72); BEAST6.add(mouth); }
BEAST6.position.set(FX, 0, -20); qs.add(BEAST6);
const FLOW6 = []; for (let i = 0; i < 14; i++) { const f = new THREE.Group(); const st = box(0.03, 0.3, 0.03, mat('#3a7a3a')); st.position.y = 0.15; f.add(st); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(['#f0c040', '#f070a0', '#ffffff'][i % 3])); bl.position.y = 0.32; f.add(bl);
  f.position.set(FX - 3 + R() * 6, 0, -2 - R() * 5); qs.add(f); FLOW6.push(f); }
const NOTE6 = []; for (let i = 0; i < 8; i++) { const n = NOTE1[0].clone(); n.scale.setScalar(3); qs.add(n); NOTE6.push(n); }
const BOY6 = person(ME, FX - 0.6, -3, Math.PI);
const tBeast = tag('題名には、空想の巨大な生き物', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tBeast);
const tHum = tag('鼻歌と同じ読みの言葉も入っている', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tHum);

// ---------- shots ----------
const ALL = [tFound, tBack, tDull, tFriend, tRoof, tLoud, tSmile, tTurn, t2020, tKara, tBeast, tHum, Q1, N20, N1];
function base() { S.reset(); ALL.forEach(x => x.visible = false); NOTE1.forEach(n => n.visible = false); }
function notes(arr, t, x, y, z, spread = 1, speed = 0.5) { arr.forEach((n, i) => { const u = (t * speed + i / arr.length) % 1; n.visible = true; n.position.set(x + Math.sin(i * 2.3 + t) * spread * 0.6, y + u * 2.2 * spread, z + Math.cos(i * 1.7) * 0.3); n.rotation.z = Math.sin(t * 2 + i) * 0.3; }); }

function shotRoom(t, quiz = 0) { // 1段目 0〜9：部屋の奥から出てきた、古いカセット。再生すると、あの日がよみがえる（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.5;
  const k = quiz ? 7 : t;
  const pull = ease(clamp((k - 0.5) / 2.5));
  GT1.position.set(AX + lerp(0.9, 0.5, pull), lerp(1.55, 1.15, pull), lerp(-5.2, -3.5, pull)); GT1.rotation.y = lerp(0, 0.25, pull); GT1.rotation.x = lerp(0, -0.3, pull);
  ME1.userData.arms.forEach((a, i) => a.rotation.x = lerp(-0.4, -1.3, pull));
  ME1.userData.head.rotation.x = 0.35 * pull;
  DUST1.forEach((d, i) => { const u = (k * 0.15 + i * 0.07) % 1; d.position.set(AX + 0.6 + Math.sin(i * 3.1) * 0.8, 0.6 + u * 2.2, -4.4 + Math.cos(i * 2.3) * 0.5); });
  if (k > 4.6) notes(NOTE1, k, AX - 0.4, 0.7, -3.2, 0.8, 0.4);
  const u = ease(clamp(t / 9));
  if (quiz) look(AX - 0.6, 1.8, -0.6, AX + 0.4, 1.2, -3.8, 56);
  else look(AX + lerp(-1.2, -0.6, u), lerp(1.9, 1.7, u), lerp(0.2, -1.0, u), AX + 0.4, 1.15, -3.8, 56);
  Q1.position.set(AX + 0.5, 2.5, -3.9); Q1.userData.pop(0);
  pin(tFound, 1.05); pin(tBack, 1.05);
  if (!quiz) { tFound.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tFound.visible = false; tBack.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotOffice(t) { // 2段目 9〜17：大人になって、毎日を無難にこなすだけ。でも心の中に、ずっと残る友だちがいる
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.4);
  ME2.userData.arms.forEach((a, i) => a.rotation.x = -1.2 + Math.sin(t * 12 + i * 2) * 0.05);
  const late = t > 4.3; ME2.userData.head.rotation.y = late ? 0.6 : 0;
  const u = ease(t / 4.3);
  if (!late) look(BX + lerp(-0.4, -1.2, u), lerp(2.4, 2.2, u), lerp(1.6, 0.8, u), BX - 3, 1.0, -2.4, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-0.1, -0.4, v), lerp(1.9, 1.8, v), lerp(-0.4, -0.8, v), BX - 3, 1.05, -2.2, 56); }
  pin(tDull, 1.05); pin(tFriend, 1.05);
  tDull.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDull.visible = false; tFriend.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoof(t) { // 3段目 17〜25：夕焼けの屋上、ラジカセのとなりの友だち。誰よりも楽しそうに、大きく口をあけて
  base(); S.aim(CX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.scene.background.set('#e89a60'); S.scene.fog.color.set('#e89a60');
  PAL3.userData.arms.forEach((a, i) => { a.rotation.x = -0.3; a.rotation.z = (i ? -1 : 1) * (1.6 + Math.sin(t * 4 + i) * 0.3); }); PAL3.userData.head.rotation.x = -0.3 + Math.sin(t * 3) * 0.06; PAL3.rotation.y = 0.25 + Math.sin(t * 1.5) * 0.15; PAL3.position.y = 0.3 + Math.abs(Math.sin(t * 4)) * 0.08;
  MOUTH3.scale.y = 1 + Math.abs(Math.sin(t * 6)) * 1.4; BOY3.userData.head.rotation.y = -0.6;
  notes(NOTE3, t, CX - 0.4, 1.8, -4.4, 1.0, 0.35);
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); look(CX + lerp(-3.4, -2.8, u), lerp(1.7, 1.6, u), lerp(-0.8, -1.4, u), CX + 0.2, 1.2, -4.6, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(1.0, 0.8, v), lerp(1.6, 1.5, v), lerp(-1.0, -1.4, v), CX - 0.5, 1.5, -4.6, 56); }
  pin(tRoof, 1.05); pin(tLoud, 1.05);
  tRoof.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRoof.visible = false; tLoud.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWalk(t) { // 4段目 25〜33：あの笑顔に、もう一度会いたい。今度は自分が、あの曲を口ずさむ番
  base(); S.aim(DX, -4); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.5);
  const late = t > 4.3;
  const z = -2 - (late ? (t - 4.3) * 0.9 : 0); ME4.position.z = z; poseWalk(ME4, t * 6, late ? 1 : 0); ME4.userData.head.rotation.x = late ? -0.2 : 0.25;
  if (late) notes(NOTE1, t, DX, 2.1, z, 0.6, 0.5);
  if (!late) { const u = ease(t / 4.3); look(DX + lerp(0.8, 0.6, u), lerp(1.7, 1.6, u), lerp(-5.4, -5.0, u), DX, 1.5, -2, 54); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(1.6, 1.2, v), lerp(2.2, 2.0, v), z + lerp(3.6, 3.2, v), DX, 1.4, z - 1.0, 58); }
  pin(tSmile, 1.05); pin(tTurn, 1.05);
  tSmile.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSmile.visible = false; tTurn.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDisc(t) { // 5段目 33〜42：2020年発売、10億回再生のロック。2年連続で、カラオケ年間1位
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.85, '#02030a');
  DISC.rotation.z = t * 1.4; DISC.rotation.y = Math.sin(t * 0.6) * 0.3; BARS.userData.update(t);
  N20.position.set(EX + 0.66, 2.5, -2.3); N20.userData.pop((t - 0.9) / 0.3); if (t > 4.2) N20.visible = false;
  N1.position.set(EX + 0.66, 2.5, -2.3); N1.userData.pop((t - 4.7) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(-0.5, 0.5, u), lerp(1.9, 1.8, u), lerp(1.8, 1.2, u), EX, 1.9, -2.6, 58);
  pin(t2020, 1.05); pin(tKara, 1.05);
  t2020.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2020.visible = false; tKara.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBeast(t) { // 6段目 42〜49（決め手）：題名には、空想の巨大な生き物。鼻歌と同じ読みの言葉も入っている
  base(); S.aim(FX, -10); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.5, '#0a0e1e');
  const rise = ease(clamp(t / 2.4)); BEAST6.position.y = lerp(-5.5, 0, rise); BEAST6.rotation.z = Math.sin(t * 1.6) * 0.05;
  FLOW6.forEach((f, i) => f.rotation.z = Math.sin(t * 2 + i) * 0.15);
  BOY6.userData.head.rotation.x = -0.4;
  const late = t > 3.4;
  if (late) notes(NOTE6, t, FX, 5.0, -18, 2.4, 0.3); else NOTE6.forEach(n => n.visible = false);
  const u = ease(t / 7);
  look(FX + lerp(1.2, 0.8, u), lerp(1.4, 1.8, u), lerp(1.8, 1.4, u), FX, lerp(3.2, 4.2, u), -18, 60);
  pin(tBeast, 1.05); pin(tHum, 1.05);
  if (!late) tBeast.userData.pop((t - 0.3) / 0.35); else tHum.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（部屋に戻る）
  shotRoom(7, 1);
  ALL.forEach(x => x.visible = false); NOTE1.forEach(n => n.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRoom(t, 0) },
  { a: 9, b: 17, f: shotOffice },
  { a: 17, b: 25, f: shotRoof },
  { a: 25, b: 33, f: shotWalk },
  { a: 33, b: 42, f: shotDisc },
  { a: 42, b: 49, f: shotBeast },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '部屋の奥から出てきた、<br>古いカセット。'],
  [5.0, 9.0, '再生すると、<br>あの日がよみがえる。'],
  [9.2, 13.2, '大人になって、<br>毎日を無難にこなすだけ。'],
  [13.2, 17.0, 'でも胸の奥に、<br>ずっと残る友だちがいる。'],
  [17.2, 21.0, '夕焼けの屋上、<br>ラジカセのとなりの友だち。'],
  [21.0, 25.0, '誰よりも楽しそうに、<br>大きく口をあけて。'],
  [25.2, 29.0, 'あの笑顔に、<br>また会いたい。'],
  [29.0, 33.0, '今度は自分が、<br>あの曲をうたう番。'],
  [33.2, 37.4, '2020年発売、<br>10億回再生のロック。'],
  [37.4, 41.8, '2年連続で、<br>カラオケ年間1位。'],
  [42.2, 45.6, '題名には、<br>空想の巨大な生き物。'],
  [45.6, 49.0, '鼻歌と同じ読みの言葉も、<br>入っている。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>バウンディの、怪獣の花唄。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q187', v2: true, answer: '怪獣の花唄', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 18710,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'bubble', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'バウンディ': 'バウンディ', '怪獣の花唄': 'かいじゅうのはなうた', '部屋の奥': 'へやのおく', '出てきた': 'でてきた', '古いカセット': 'ふるいカセット', '再生すると': 'さいせいすると', 'あの日': 'あのひ', 'よみがえる': 'よみがえる', '大人になって': 'おとなになって', '毎日': 'まいにち', '無難にこなす': 'ぶなんにこなす', '胸の奥': 'むねのおく', '残る': 'のこる', '友だち': 'ともだち', '夕焼けの屋上': 'ゆうやけのおくじょう', 'ラジカセのとなり': 'ラジカセのとなり', '誰よりも': 'だれよりも', '楽しそうに': 'たのしそうに', '大きく口をあけて': 'おおきくくちをあけて', '笑顔': 'えがお', 'また会いたい': 'またあいたい', '今度は自分': 'こんどはじぶん', 'あの曲': 'あのきょく', 'うたう番': 'うたうばん', '2020年発売': 'にせんにじゅうねんはつばい', '10億回再生': 'じゅうおくかいさいせい', '2年連続': 'にねんれんぞく', 'カラオケ年間1位': 'カラオケねんかんいちい', '題名': 'だいめい', '空想の巨大な生き物': 'くうそうのきょだいないきもの', '鼻歌と同じ読み': 'はなうたとおなじよみ', '言葉': 'ことば', '入っている': 'はいっている', '曲': 'きょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n部屋の奥から出てきた、古いカセット。再生すると、あの日がよみがえる。大人になって、毎日を無難にこなすだけ。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', 'カラオケ'],
  },
});
applyQuizCards({ answer: '怪獣の花唄', info: 'Vaundy｜2020年', answerSize: 140, kind: '曲' });
