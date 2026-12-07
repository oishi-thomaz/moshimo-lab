import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #201 王様ランキング（アニメ・日本・2021年10月〜2022年3月・全23話。Netflix・FOD で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/wang-yang-rankingu（シーズン1・23エピソード。定額：Netflix・FOD・Hulu・U-NEXT・Amazon Prime Video ほか）で2026/12/07確認。
//   Filmarks 4.2・レビュー30,316件 filmarks.com/animes/1489/1989）
// 確かめた事実（2026/12/07）：
//   ・JustWatch の作品紹介（公式のあらすじ）：国の豊かさ、抱えている強者どもの数、そして王様自身がいかに勇者のごとく強いか、それらを総合的にランキングしたもの、
//     それが王様ランキング。主人公のボッジは、王様ランキング7位のボッス王が統治する王国の第一王子。生まれつき耳が聞こえず、まともに剣すら振れぬほど非力であり、
//     家臣はもちろん民衆からも「とても王の器ではない」と蔑まれていた。そんなボッジにできた初めての友達、カゲ。カゲとの出会い、そして小さな勇気によって、人生は大きく動きだす
//   ・ja.wikipedia.org 王様ランキング：十日草輔の漫画。漫画投稿サービス『マンガハック』で2017年5月から更新。テレビアニメは2021年10月から2022年3月まで
//     フジテレビ『ノイタミナ』枠ほかで2クール放送。アニメーション制作 WIT STUDIO。ボッジは巨人の両親を持ちながら体が小さく、耳が聞こえず言葉も話せない。
//     強さに憧れ、王になることを夢見ている。カゲは目玉のついた影のような生き物で、ボッジの言葉を唯一理解できる。父ボッスは巨人族の戦士
// 構成（ヒント6段）：1 お城の広間で、みんながひそひそ笑う・笑われているのは、この国の王子 → 2 主人公は、耳が聞こえない小さな王子・剣を持ち上げるのも、ひと苦労
//   → 3 父の王は、山のような大男・みんなが言う、王の器じゃない → 4 はじめての友だちは、影のような生き物・言葉がなくても、気持ちが通じる
//   → 5 2021年の、日本のテレビアニメ・原作は、ネットで始まった漫画 → 6 決め手：国の強さを、王様の順位で競う世界・小さな王子は、立派な王様になれるのか
// 人物・国の名前は出さない。後半の展開・出生の秘密・誰が敵かは言わない。アニメの絵・キャラクターのデザイン・ポスター・ロゴ・有名な場面の構図は使わない。人と城は汎用の3D
const S = quizStage({ bg: '#a8d0f0', floor: '#7aa860', fogNear: 40, fogFar: 170 });
const qs = S.scene;
const R = rng(20110);

const PRINCE = { skin: '#f4d6bc', hair: '#3a2a1e', shirt: '#f4f0e6', pants: '#3a4a7a', scale: 0.62 };
const NOBLE = (c, h = '#3a2a1e') => ({ skin: ['#f0cca8', '#e8c09a', '#f4d6bc'][Math.floor(R() * 3)], hair: h, shirt: c, pants: '#3a3030' });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function crown(p, s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * s, 0.17 * s, 0.1 * s, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#e6b450', side: THREE.DoubleSide, metalness: 0.4, roughness: 0.4 })); g.add(b);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.04 * s, 0.1 * s, 6), mat('#e6b450')); sp.position.set(Math.cos(a) * 0.16 * s, 0.09 * s, Math.sin(a) * 0.16 * s); g.add(sp); }
  g.position.y = 1.97; p.add(g); return g; }
function cape(p, c = '#c83a3a') { const k = box(0.5, 0.95, 0.04, mat(c)); k.position.set(0, 1.0, -0.17); p.add(k); return k; }
function shadowFriend() { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), gl('#16141e', 0.92)); body.scale.set(1, 1.25, 0.9); body.position.y = 0.38; g.add(body);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), gl('#ffffff')); e.position.set(s * 0.1, 0.5, 0.26); g.add(e); const pp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), gl('#14161c')); pp.position.set(s * 0.1, 0.5, 0.33); g.add(pp); }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 10), gl('#16141e', 0.85)); tail.position.y = 0.05; tail.rotation.x = Math.PI; g.add(tail); return g; }
function sword(len = 0.7) { const g = new THREE.Group(); const b = box(0.06, len, 0.02, mat('#d8dce4')); b.position.y = -len / 2 - 0.08; g.add(b); const h = box(0.2, 0.04, 0.05, mat('#8a6a30')); h.position.y = -0.06; g.add(h); return g; }

// ---------- 1段目. 城の広間（x=20）。赤いじゅうたんの両側に並ぶ家来たち。口元を隠してひそひそ → 列の先に、小さな王子がぽつんと立つ ----------
const AX = 20;
{ const fl = box(12, 0.04, 16, mat('#c8c0b0')); fl.position.set(AX, 0.03, -6); qs.add(fl);
  const rug = box(1.8, 0.02, 14, mat('#a82a2a')); rug.position.set(AX, 0.06, -6); qs.add(rug);
  const back = box(12, 7, 0.2, mat('#d8d0c0')); back.position.set(AX, 3.5, -13.5); qs.add(back);
  for (const s of [-1, 1]) { const w = box(0.2, 7, 16, mat('#cfc6b4')); w.position.set(AX + s * 6, 3.5, -6); qs.add(w);
    for (let i = 0; i < 4; i++) { const win = box(0.05, 2.2, 1.0, gl('#bfe0ff')); win.position.set(AX + s * 5.88, 3.6, -1 - i * 3.4); qs.add(win); } }
  for (const s of [-1, 1]) { const b = box(1.2, 3.4, 0.04, mat('#3a4a9a')); b.position.set(AX + s * 2.6, 4.4, -13.35); qs.add(b); } }
const COURT1 = [];
for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const p = person(NOBLE(['#5a7a4a', '#8a6a3a', '#6a5a8a', '#3a6a8a', '#8a4a4a'][(i + (s > 0 ? 2 : 0)) % 5]), AX + s * 1.6, -2.5 - i * 1.7, s > 0 ? -Math.PI / 2 - 0.3 : Math.PI / 2 + 0.3); p.userData.arms[1].rotation.x = -2.2; p.userData.arms[1].rotation.z = s * 0.4; COURT1.push(p); }
const PR1 = person(PRINCE, AX, -10.8, 0); crown(PR1); cape(PR1);
const BUB1 = [0, 1, 2, 3].map(i => { const b = tag('…', { size: 60, w: 160, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.36 }); qs.add(b); return b; });
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.42 }); qs.add(Q1);
const tLaugh = tag('お城の広間で、みんながひそひそ笑う', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tLaugh);
const tWho = tag('笑われているのは、この国の王子', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tWho);

// ---------- 2段目. 城の中庭（x=80）。小さな王子が、両手で剣を持ち上げようとして、ふらつく ----------
const BX = 80;
{ const fl = box(30, 0.04, 24, mat('#b8b0a0')); fl.position.set(BX, 0.03, -8); qs.add(fl);
  const wall = box(30, 5, 1, mat('#c8c0b0')); wall.position.set(BX, 2.5, -14); qs.add(wall);
  for (let i = 0; i < 10; i++) { const m = box(1.2, 0.8, 1, mat('#c8c0b0')); m.position.set(BX - 13.5 + i * 3, 5.4, -14); qs.add(m); }
  const rack = box(2.4, 0.1, 0.3, mat('#6a4a2a')); rack.position.set(BX + 2.6, 1.2, -5); qs.add(rack); }
const PR2 = person(PRINCE, BX, -4, 0.3); crown(PR2); cape(PR2);
const SW2 = sword(0.9); PR2.add(SW2);
const tDeaf = tag('主人公は、耳が聞こえない小さな王子', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tDeaf);
const tHeavy = tag('剣を持ち上げるのも、ひと苦労', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tHeavy);

// ---------- 3段目. 玉座の間（x=140）。山のように大きな王と、その足もとの小さな王子 → 柱の陰で、ひそひそ話す家来 ----------
const CX = 140;
{ const fl = box(16, 0.04, 16, mat('#c8c0b0')); fl.position.set(CX, 0.03, -6); qs.add(fl);
  const back = box(16, 10, 0.2, mat('#d8d0c0')); back.position.set(CX, 5, -13); qs.add(back);
  const th = box(3.4, 0.6, 2.4, mat('#e6b450')); th.position.set(CX, 0.3, -11.4); qs.add(th);
  const thb = box(3.4, 5.4, 0.4, mat('#e6b450')); thb.position.set(CX, 3, -12.6); qs.add(thb);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 9, 16), mat('#efe8dc')); c.position.set(CX + s * 4.2, 4.5, -6); qs.add(c); } }
const KING3 = person({ skin: '#e8c09a', hair: '#5a3a22', shirt: '#7a2a2a', pants: '#3a2a22', scale: 2.4 }, CX, -10.6, 0); crown(KING3, 1.0); cape(KING3, '#5a1a1a');
const PR3 = person(PRINCE, CX + 0.9, -8.6, -0.2); crown(PR3); cape(PR3);
const GOS3 = [person(NOBLE('#6a5a8a'), CX + 4.9, -5.2, -0.9), person(NOBLE('#3a6a8a', '#8a6a4a'), CX + 5.5, -5.9, -2.0)];
GOS3.forEach(p => { p.userData.arms[1].rotation.x = -2.2; });
const tGiant = tag('父の王は、山のような大男', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tGiant);
const tNot = tag('みんなが言う、王の器じゃない', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tNot);

// ---------- 4段目. 夕方の草原（x=200）。王子と、目玉のついた黒い影のような生き物が並んで座る ----------
const DX = 200;
{ const fl = box(40, 0.04, 30, mat('#7aa050')); fl.position.set(DX, 0.03, -10); qs.add(fl);
  for (let i = 0; i < 8; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(6 + R() * 4, 16, 10), mat('#5a8a40')); h.position.set(DX - 30 + i * 9, -3, -30 - R() * 6); qs.add(h); }
  const castle = box(4, 6, 3, mat('#d8d0c0')); castle.position.set(DX + 10, 3, -26); qs.add(castle);
  for (const s of [-1, 1]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 9, 12), mat('#d8d0c0')); tw.position.set(DX + 10 + s * 2.4, 4.5, -26); qs.add(tw); const rf = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2, 12), mat('#3a4a9a')); rf.position.set(DX + 10 + s * 2.4, 10, -26); qs.add(rf); } }
const PR4 = person(PRINCE, DX - 0.35, -3, 0.25); crown(PR4); cape(PR4); PR4.userData.legs.forEach(l => l.rotation.x = -1.5); PR4.position.y = -0.3;
const KAGE4 = shadowFriend(); KAGE4.position.set(DX + 0.45, 0.02, -3.0); KAGE4.rotation.y = -0.3; qs.add(KAGE4);
const HEART4 = tag('♥', { size: 90, w: 140, h: 140, bg: 'rgba(0,0,0,0)', color: '#ff6a8a', sx: 0.3 }); qs.add(HEART4);
const tFriend = tag('はじめての友だちは、影のような生き物', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tFriend);
const tHeart = tag('言葉がなくても、気持ちが通じる', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tHeart);

// ---------- 5段目. 夜の机（x=260）。開いた本と、大きな年号 ----------
const EX = 260;
{ const fl = box(8, 0.04, 7, mat('#6a4a34')); fl.position.set(EX, 0.03, -2.5); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2a2e4a')); wl.position.set(EX, 1.8, -6); qs.add(wl);
  const desk = box(2.0, 0.08, 1.0, mat('#a07a50')); desk.position.set(EX, 0.82, -3.4); qs.add(desk); const dl = box(1.8, 0.78, 0.8, mat('#7a5a3a')); dl.position.set(EX, 0.4, -3.4); qs.add(dl); }
const TAB5 = box(0.9, 0.04, 0.6, mat('#1a1a22')); TAB5.position.set(EX - 0.2, 0.9, -3.3); qs.add(TAB5);
const SCR5 = box(0.82, 0.01, 0.52, gl('#bfe0ff')); SCR5.position.set(EX - 0.2, 0.93, -3.3); qs.add(SCR5);
const LAMP5 = new THREE.PointLight('#ffd890', 2.0, 5); LAMP5.position.set(EX - 0.6, 1.8, -3.0); qs.add(LAMP5);
const N21 = tag('2021', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N21);
const t2021 = tag('2021年の、日本のテレビアニメ', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2021);
const tWeb = tag('原作は、ネットで始まった漫画', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tWeb);

// ---------- 6段目. 夜空の大階段（x=320）。番号の付いた王冠が、上へ上へと並ぶ。いちばん下に小さな王子 ----------
const FX = 320;
{ const bg = new THREE.Mesh(new THREE.PlaneGeometry(200, 140), new THREE.MeshBasicMaterial({ color: '#1a2050', fog: false })); bg.position.set(FX, 30, -60); qs.add(bg);
  for (let i = 0; i < 80; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.08 + R() * 0.1, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); st.position.set(FX + (R() - 0.5) * 80, 2 + R() * 40, -55); qs.add(st); } }
const STEPS6 = [];
for (let i = 0; i < 10; i++) { const st = box(2.4, 0.4, 1.4, mat('#d8d0c0')); st.position.set(FX, 0.2 + i * 0.8, -3 - i * 1.4); qs.add(st);
  const c = new THREE.Group(); crown(c, 1.6).position.y = 0; c.position.set(FX, 0.75 + i * 0.8, -3 - i * 1.4); qs.add(c);
  const n = tag(`${10 - i}位`, { size: 70, w: 220, h: 120, bg: i === 9 ? '#e6b450' : '#3a4a9a', color: i === 9 ? '#14161c' : '#ffffff', sx: 0.5 }); qs.add(n); STEPS6.push({ c, n, y: 1.35 + i * 0.8, z: -3 - i * 1.4 }); }
const PR6 = person(PRINCE, FX, -1.6, Math.PI); crown(PR6); cape(PR6);
const tRank = tag('国の強さを、王様の順位で競う世界', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tRank);
const tDream = tag('小さな王子は、立派な王様になれるのか', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tDream);

// ---------- shots ----------
const ALL = [tLaugh, tWho, tDeaf, tHeavy, tGiant, tNot, tFriend, tHeart, t2021, tWeb, tRank, tDream, Q1, N21, HEART4, ...BUB1, ...STEPS6.map(s => s.n)];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; LAMP5.intensity = 0; }

function shotHall(t, quiz = 0) { // 1段目 0〜9：お城の広間で、みんながひそひそ笑う。笑われているのは、この国の王子（0秒目がサムネ）
  base(); if (S.floor) S.floor.visible = false; S.aim(AX, -6); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  const k = quiz ? 3.0 : t;
  COURT1.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(k * 3 + i) * 0.25; p.position.y = Math.abs(Math.sin(k * 6 + i)) * 0.03; });
  [2, 5, 4, 7].forEach((ci, i) => { const p = COURT1[ci]; const b = BUB1[i]; b.position.set(p.position.x + (p.position.x > AX ? -0.2 : 0.2), 2.2, p.position.z); b.userData.pop((k - 0.3 - i * 0.25) / 0.25); });
  if (k < 4.8) { const u = ease(clamp(k / 4.8)); look(AX + lerp(-0.1, 0, u), lerp(1.7, 1.6, u), lerp(-3.6, -4.4, u), AX, 1.2, -10.4, 58); }
  else { const v = ease(clamp((k - 4.8) / 4.2)); BUB1.forEach(b => b.visible = false); PR1.userData.head.rotation.x = 0.3;
    look(AX + lerp(0.3, 0.2, v), lerp(1.0, 0.95, v), lerp(-8.2, -8.8, v), AX, 0.95, -10.8, 56); }
  Q1.position.set(AX, 1.72, -10.8); if (k < 4.8) Q1.userData.pop(1); else Q1.visible = false;
  pin(tLaugh, 1.05); pin(tWho, 1.05);
  if (!quiz) { tLaugh.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tLaugh.visible = false; tWho.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotYard(t) { // 2段目 9〜17：主人公は、耳が聞こえない小さな王子。剣を持ち上げるのも、ひと苦労
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.4;
  const late = t > 4.3;
  if (!late) { SW2.visible = false; PR2.userData.arms.forEach(a => a.rotation.x = 0); PR2.rotation.z = 0;
    const u = ease(t / 4.3); look(BX + lerp(0.5, 0.3, u), lerp(1.0, 0.9, u), lerp(-1.6, -2.2, u), BX, 0.85, -4, 54); }
  else { const v = clamp((t - 4.3) / 3.7); SW2.visible = true; const lift2 = Math.min(1, v * 2.5) * (0.6 + Math.sin(t * 9) * 0.15);
    PR2.userData.arms.forEach(a => a.rotation.x = -1.2 * lift2); SW2.position.set(0, 0.9 + lift2 * 0.25, 0.42); SW2.rotation.set(-0.2 - lift2 * 0.6, 0, Math.PI + Math.sin(t * 7) * 0.25);
    PR2.rotation.z = Math.sin(t * 5) * 0.08; PR2.position.x = BX + Math.sin(t * 4) * 0.05;
    look(BX + lerp(1.4, 1.2, v), lerp(0.9, 0.95, v), lerp(-1.6, -2.0, v), BX, 0.8, -4, 56); }
  pin(tDeaf, 1.05); pin(tHeavy, 1.05);
  tDeaf.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDeaf.visible = false; tHeavy.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotThrone(t) { // 3段目 17〜25：父の王は、山のような大男。みんなが言う、王の器じゃない
  base(); S.aim(CX, -8); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); look(CX + lerp(1.6, 1.4, u), lerp(0.5, 0.6, u), lerp(-5.0, -5.6, u), CX + 0.2, lerp(2.4, 4.2, u), -10.6, 60); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); GOS3.forEach((p, i) => p.userData.head.rotation.y = Math.sin(t * 3 + i) * 0.3);
    look(CX + lerp(7.6, 7.3, v), lerp(1.7, 1.6, v), lerp(-2.6, -3.0, v), CX + 3.0, 1.2, -7.2, 56); }
  pin(tGiant, 1.05); pin(tNot, 1.05);
  tGiant.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGiant.visible = false; tNot.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFriend(t) { // 4段目 25〜33：はじめての友だちは、影のような生き物。言葉がなくても、気持ちが通じる
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.35, '#f0a070');
  const late = t > 4.3;
  KAGE4.position.y = 0.02 + Math.abs(Math.sin(t * 2.4)) * 0.08; KAGE4.rotation.z = Math.sin(t * 1.6) * 0.08;
  if (late) { PR4.userData.arms[1].rotation.x = -0.8 - Math.sin(t * 4) * 0.4; PR4.userData.arms[1].rotation.z = 0.3; PR4.userData.head.rotation.y = -0.5;
    HEART4.position.set(DX + 0.05, 1.55, -3.0); HEART4.userData.pop((t - 5.0) / 0.3); }
  const u = ease(t / 8); look(DX + lerp(0.2, 0.05, u), lerp(1.0, 0.9, u), lerp(-0.6, -1.0, u), DX + 0.05, 0.65, -3, 56);
  pin(tFriend, 1.05); pin(tHeart, 1.05);
  tFriend.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFriend.visible = false; tHeart.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2021年の、日本のテレビアニメ。原作は、ネットで始まった漫画
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.35; S.darken(0.6, '#0a0e1e'); LAMP5.intensity = 2.0;
  const late = t > 4.3;
  N21.position.set(EX, 1.75, -3.6); N21.userData.pop((t - 0.9) / 0.3); if (late) N21.visible = false;
  const u = ease(t / 9); look(EX + lerp(-0.4, 0.4, u), lerp(2.0, 1.8, u), lerp(-0.6, -1.2, u), EX, 1.4, -3.4, 58);
  pin(t2021, 1.05); pin(tWeb, 1.05);
  t2021.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2021.visible = false; tWeb.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRank(t) { // 6段目 42〜49（決め手）：国の強さを、王様の順位で競う世界。小さな王子は、立派な王様になれるのか
  base(); if (S.floor) S.floor.visible = false; S.aim(FX, -8); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  const late = t > 3.4;
  STEPS6.forEach((s, i) => { s.n.position.set(FX + 1.6, s.y, s.z); s.n.userData.pop((t - 0.2 - i * 0.12) / 0.25); s.c.rotation.y = t * 0.8 + i; });
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(4.5, 4.0, u), lerp(3.0, 5.0, u), lerp(2.0, 0.5, u), FX, lerp(3.0, 5.0, u), -10, 60); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); PR6.userData.head.rotation.x = -0.5;
    look(FX + lerp(-0.9, -0.7, v), lerp(1.1, 1.2, v), lerp(1.6, 1.0, v), FX + 0.1, 2.2, -8, 62); }
  pin(tRank, 1.05); pin(tDream, 1.05);
  if (!late) tRank.userData.pop((t - 0.3) / 0.35); else tDream.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（広間に戻る）
  shotHall(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotHall(t, 0) },
  { a: 9, b: 17, f: shotYard },
  { a: 17, b: 25, f: shotThrone },
  { a: 25, b: 33, f: shotFriend },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotRank },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, 'お城の広間で、<br>みんながひそひそ笑う。'],
  [5.0, 9.0, '笑われているのは、<br>この国の王子。'],
  [9.2, 13.2, '主人公は、耳が聞こえない<br>小さな王子。'],
  [13.2, 17.0, '剣を持ち上げるのも、<br>ひと苦労。'],
  [17.2, 21.0, '父の王は、<br>山のような大男。'],
  [21.0, 25.0, 'みんなが言う、<br>王の器じゃない。'],
  [25.2, 29.0, 'はじめての友だちは、<br>影のような生き物。'],
  [29.0, 33.0, '言葉がなくても、<br>気持ちが通じる。'],
  [33.2, 37.4, '2021年の、<br>日本のテレビアニメ。'],
  [37.4, 41.8, '原作は、<br>ネットで始まった漫画。'],
  [42.2, 45.6, '国の強さを、<br>王様の順位で競う世界。'],
  [45.6, 49.0, '小さな王子は、<br>立派な王様になれるのか。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>王様ランキング。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q201', v2: true, answer: '王様ランキング',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'hopeful', seed: 20110,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '王様ランキング': 'おうさまランキング', 'お城の広間': 'おしろのひろま', 'ひそひそ笑う': 'ひそひそわらう', '笑われている': 'わらわれている', 'この国の王子': 'このくにのおうじ', '主人公': 'しゅじんこう', '耳が聞こえない': 'みみがきこえない', '小さな王子': 'ちいさなおうじ', '剣を持ち上げる': 'けんをもちあげる', 'ひと苦労': 'ひとくろう', '父の王': 'ちちのおう', '山のような大男': 'やまのようなおおおとこ', 'みんなが言う': 'みんながいう', '王の器': 'おうのうつわ', '友だち': 'ともだち', '影のような生き物': 'かげのようないきもの', '言葉': 'ことば', '気持ちが通じる': 'きもちがつうじる', '2021年': 'にせんにじゅういちねん', '日本のテレビアニメ': 'にほんのテレビアニメ', '原作': 'げんさく', 'ネットで始まった漫画': 'ネットではじまったまんが', '国の強さ': 'くにのつよさ', '王様の順位で競う世界': 'おうさまのじゅんいできそうせかい', '立派な王様': 'りっぱなおうさま', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\nお城の広間で、みんながひそひそ笑う。笑われているのは、この国の王子。主人公は、耳が聞こえない小さな王子。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'FOD', '日本のアニメ', 'アニメ好き'],
  },
});
applyQuizCards({ answer: '王様ランキング', info: 'Netflix・FOD｜アニメ・全23話', answerSize: 110 });
