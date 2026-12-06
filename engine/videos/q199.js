import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #199 時をかける少女（アニメ映画・日本・2006年・100分。Prime Video・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/shi-wokakerushao-nu（定額：Prime Video・Hulu・Netflix）で2026/12/06確認。
//   Filmarks 4.0・レビュー277,545件 filmarks.com/movies/24544）
// 確かめた事実（2026/12/06）：
//   ・Filmarks filmarks.com/movies/24544 ：上映日 2006年7月15日・日本・100分・青春。高校2年生の真琴は、時間を飛び越えて過去に戻る力を手に入れる。
//     男友達2人とカラオケで歌ったり、3人で何度も野球をしたり。何回でもリセットができる。千昭が「俺とつきあえば？」と告げるまでは。残り回数が底をついたとき…
//   ・ja.wikipedia.org 時をかける少女 (2006年の映画) ：2006年公開の日本のSFアニメ映画。筒井康隆の同名小説が原作（原作の約20年後の世界を描く）。
//     東京の下町の高校2年生。理科準備室で不審な人影を目撃し、転倒して不思議な空間に入る。帰り道、自転車のブレーキが故障していることに気づく。
//     抜き打ちテスト・調理実習・カラオケ。千昭から交際を持ちかけられ、タイムリープで告白を「なかったこと」にする。2026年7月に公開20周年の4K版リバイバル上映
// 構成（ヒント6段）：1 誰もいない理科室に、ふしぎな人影・転んだ瞬間、まわりの景色がゆがむ → 2 主人公は、元気な高校2年生・放課後は、男友達2人と野球
//   → 3 夏の下町の、長い坂道・自転車のブレーキが、効かない！ → 4 友だちから突然、つきあえば？・その告白を、なかったことにしたい
//   → 5 2006年の、日本のアニメ映画・何度も映像化された、名作小説がもと → 6 決め手：過去に跳んで、何度でもやり直せる・ただし、使える回数には限りがある
// 結末・人影の正体・千昭の秘密は言わない。人物・学校・町の名前は出さない。アニメの絵・ポスター・ロゴ・有名な場面の構図（跳び上がる少女のポスター・
//   踏切の場面・腕の数字）は使わない。踏切や事故の場面は見せない。人と自転車は汎用の3D
const S = quizStage({ bg: '#8ac4f0', floor: '#7aa860', fogNear: 40, fogFar: 170 });
const qs = S.scene;
const R = rng(19910);

const MAKO = { skin: '#f4d3b5', hair: '#2a2020', shirt: '#f4f4f0', pants: '#c83a3a', skirt: true };
const BOYA = { skin: '#f1c9a5', hair: '#b8703a', shirt: '#f4f4f0', pants: '#3a3e4a' };
const BOYB = { skin: '#e8c4a4', hair: '#1a1a1e', shirt: '#f4f4f0', pants: '#3a3e4a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function ribbon(p, c = '#c83a3a') { const r = box(0.16, 0.08, 0.03, mat(c)); r.position.set(0, 1.42, 0.15); p.add(r); }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function bike(c = '#e8e8ec') { const g = new THREE.Group(); const fm = mat(c);
  for (const x of [-0.55, 0.55]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 24), mat('#1a1a1e')); w.position.set(x, 0.35, 0); g.add(w); }
  const f1 = box(1.0, 0.05, 0.05, fm); f1.position.set(0, 0.42, 0); f1.rotation.z = 0.25; g.add(f1); const f2 = box(0.05, 0.55, 0.05, fm); f2.position.set(-0.2, 0.62, 0); g.add(f2);
  const seat = box(0.24, 0.06, 0.14, mat('#2a2a2e')); seat.position.set(-0.2, 0.92, 0); g.add(seat); const st = box(0.05, 0.62, 0.05, fm); st.position.set(0.5, 0.68, 0); g.add(st);
  const hb = box(0.06, 0.05, 0.6, mat('#8a8a90')); hb.position.set(0.48, 1.0, 0); g.add(hb); const bk = box(0.3, 0.22, 0.34, mat('#9a9aa0')); bk.position.set(0.7, 0.82, 0); g.add(bk);
  return g; }
function cloud(x, y, z, s = 1) { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry((2 + R() * 2) * s, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); b.position.set((R() - 0.5) * 6 * s, R() * 3 * s + i * 0.6 * s, (R() - 0.5) * 2 * s); g.add(b); } g.position.set(x, y, z); qs.add(g); return g; }
function clockFace(r = 0.6) { const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.CircleGeometry(r, 40), gl('#f8f4e8', 0.9)); g.add(f);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.06, 8, 40), gl('#e6b450')); g.add(rim);
  for (let i = 0; i < 12; i++) { const m = box(r * 0.04, r * 0.14, 0.01, gl('#2a2a30')); const a = i / 12 * Math.PI * 2; m.position.set(Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82, 0.01); m.rotation.z = -a; g.add(m); }
  const hh = box(r * 0.06, r * 0.5, 0.01, gl('#2a2a30')); hh.geometry.translate(0, r * 0.25, 0); hh.position.z = 0.02; g.add(hh);
  const mh = box(r * 0.04, r * 0.75, 0.01, gl('#c83a3a')); mh.geometry.translate(0, r * 0.37, 0); mh.position.z = 0.03; g.add(mh);
  g.userData = { hh, mh }; return g; }

// ---------- 1段目. 放課後の理科準備室（x=20）。薄暗い棚の奥に、ぼんやりした人影 → 転んだ少女のまわりで、景色がゆがむ ----------
const AX = 20;
{ const fl = box(8, 0.04, 7, mat('#6a6e76')); fl.position.set(AX, 0.03, -2.5); qs.add(fl);
  const wl = box(8, 3.6, 0.2, mat('#c8ccc0')); wl.position.set(AX, 1.8, -6); qs.add(wl); for (const s of [-1, 1]) { const sw = box(0.2, 3.6, 7, mat('#c8ccc0')); sw.position.set(AX + s * 4, 1.8, -2.5); qs.add(sw); }
  const ceil = box(8.4, 0.2, 7.4, mat('#a8aca0')); ceil.position.set(AX, 3.6, -2.5); qs.add(ceil);
  for (let i = 0; i < 3; i++) { const sh = box(1.6, 2.6, 0.5, mat('#7a5a3a')); sh.position.set(AX - 2.6 + i * 1.8, 1.3, -5.6); qs.add(sh);
    for (let j = 0; j < 8; j++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.26, 10), gl(['#8ad0f0', '#c8f0a0', '#f0c8a0'][j % 3], 0.75)); bt.position.set(AX - 3.2 + i * 1.8 + (j % 4) * 0.36, 0.6 + Math.floor(j / 4) * 1.0, -5.4); qs.add(bt); } }
  const tb = box(2.4, 0.08, 1.0, mat('#2a2a2e')); tb.position.set(AX, 0.85, -3.4); qs.add(tb); const tl = box(2.2, 0.8, 0.8, mat('#5a5e66')); tl.position.set(AX, 0.42, -3.4); qs.add(tl); }
const SHADOW1 = person({ skin: '#1a1a22', hair: '#1a1a22', shirt: '#1a1a22', pants: '#1a1a22' }, AX + 3.0, -4.8, -0.4);
SHADOW1.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.75; } });
const MAKO1 = person(MAKO, AX - 1.3, -1.0, Math.PI - 0.7); ribbon(MAKO1);
const WARP1 = Array.from({ length: 5 }, (_, i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.6 + i * 0.4, 0.04, 8, 40), gl(['#ff7ab8', '#7ad8ff', '#ffe07a', '#a07aff', '#7affb0'][i], 0.7)); qs.add(r); return r; });
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tShadow = tag('誰もいない理科室に、ふしぎな人影', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tShadow);
const tWarp = tag('転んだ瞬間、まわりの景色がゆがむ', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tWarp);

// ---------- 2段目. 夏の河川敷のグラウンド（x=80）。少女がバットを構え、男友達2人が投げて受ける ----------
const BX = 80;
{ const fl = box(40, 0.04, 30, mat('#7aa860')); fl.position.set(BX, 0.03, -10); qs.add(fl);
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(4, 32), mat('#c8a070')); dirt.rotation.x = -Math.PI / 2; dirt.position.set(BX, 0.06, -4); qs.add(dirt);
  const river = box(60, 0.05, 6, gl('#5a9ad0')); river.position.set(BX, 0.05, -22); qs.add(river);
  const bank = box(60, 1.2, 3, mat('#5a8a48')); bank.position.set(BX, 0.6, -27); qs.add(bank);
  for (let i = 0; i < 10; i++) { const h = box(3, 2 + R() * 3, 3, mat(['#e8e0d0', '#d8c8b0', '#c8c8c8'][i % 3])); h.position.set(BX - 24 + i * 5, 1.5, -32); qs.add(h); } }
cloud(BX - 10, 18, -70, 1.4); cloud(BX + 14, 22, -80, 1.8);
const MAKO2 = person({ ...MAKO, shirt: '#f4f4f0' }, BX - 0.4, -2.4, Math.PI / 2); ribbon(MAKO2);
const BAT2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.9, 10), mat('#c8a060')); BAT2.position.set(0, -0.62, 0.3); BAT2.rotation.x = 1.2; MAKO2.userData.arms[0].add(BAT2);
const PITCH2 = person(BOYA, BX + 4.0, -3.2, -Math.PI / 2 - 0.2); ribbon(PITCH2, '#2a3a6a');
const CATCH2 = person(BOYB, BX - 1.8, -2.6, Math.PI / 2); ribbon(CATCH2, '#2a3a6a'); CATCH2.userData.legs.forEach(l => l.rotation.x = -1.2); CATCH2.position.y = -0.35;
const BALL2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat('#ffffff')); qs.add(BALL2);
const tMako = tag('主人公は、元気な高校2年生', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tMako);
const tPlay = tag('放課後は、男友達2人と野球', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tPlay);

// ---------- 3段目. 夏の下町（x=140）。入道雲の下、家並みの間をくだる長い坂道 → 自転車で坂をくだる少女。ブレーキを握っても止まらない ----------
const CX = 140;
const SLOPE = 0.16;
const HILL3 = new THREE.Group(); HILL3.position.set(CX, 0, 0); qs.add(HILL3);
{ const rd = box(5, 0.1, 60, mat('#8a8a90')); rd.position.set(0, 0, -20); rd.rotation.x = SLOPE; HILL3.add(rd);
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const z = -2 - i * 4.5; const y = -z * Math.tan(SLOPE); const h = box(3.4, 2.6 + R(), 3.6, mat(['#e8dcc8', '#c8b8a0', '#d8d0c0', '#b8a890'][(i + (s > 0 ? 1 : 0)) % 4])); h.position.set(s * 4.4, y + 1.3, z); HILL3.add(h);
    const r = box(3.8, 0.3, 4, mat(['#5a5a6a', '#6a3a2a', '#3a4a5a'][i % 3])); r.position.set(s * 4.4, y + 2.9, z); HILL3.add(r); }
  for (let i = 0; i < 6; i++) { const p = box(0.14, 5, 0.14, mat('#6a5a4a')); p.position.set(2.7, (3 + i * 9) * Math.tan(SLOPE) + 2.5, -3 - i * 9); HILL3.add(p); } }
cloud(CX - 4, 34, -90, 2.4); cloud(CX + 12, 30, -85, 1.6);
const BIKE3 = new THREE.Group(); qs.add(BIKE3); const BK3 = bike(); BK3.rotation.y = -Math.PI / 2; BIKE3.add(BK3);
const MAKO3 = makePerson(MAKO); ribbon(MAKO3); MAKO3.position.set(0, 0.1, 0.2); MAKO3.userData.legs.forEach((l, i) => l.rotation.x = -1.1 + i * 0.4); MAKO3.userData.arms.forEach(a => a.rotation.x = -1.3); BIKE3.add(MAKO3);
const tTown = tag('夏の下町の、長い坂道', { size: 48, w: 820, bg: '#14161c', sx: 1.9 }); qs.add(tTown);
const tBrake = tag('自転車のブレーキが、効かない！', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tBrake);

// ---------- 4段目. 夕方の土手（x=200）。並んで歩く2人。男友達が立ち止まって何か言う → 少女の前で、時計の針が逆に回る ----------
const DX = 200;
{ const fl = box(40, 0.04, 30, mat('#6a8a48')); fl.position.set(DX, 0.03, -10); qs.add(fl);
  const path = box(40, 0.06, 2, mat('#c8b080')); path.position.set(DX, 0.06, -3); qs.add(path);
  const river = box(60, 0.05, 8, gl('#e8a070')); river.position.set(DX, 0.05, -14); qs.add(river);
  const bridge = box(40, 0.6, 1.4, mat('#8a6a5a')); bridge.position.set(DX + 6, 3.2, -24); qs.add(bridge); for (let i = 0; i < 5; i++) { const p = box(0.5, 3.2, 0.5, mat('#7a5a4a')); p.position.set(DX - 10 + i * 8, 1.6, -24); qs.add(p); } }
const MAKO4 = person(MAKO, DX - 0.5, -3, Math.PI / 2 - 0.3); ribbon(MAKO4);
const CHI4 = person(BOYB, DX + 0.5, -3, -Math.PI / 2 + 0.3); ribbon(CHI4, '#2a3a6a');
const CLK4 = clockFace(0.5); qs.add(CLK4);
const tAsk = tag('友だちから突然、つきあえば？', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tAsk);
const tUndo = tag('その告白を、なかったことにしたい', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tUndo);

// ---------- 5段目. 夜の部屋（x=260）。机の上に、ページが開いた古い本。金色の年号 ----------
const EX = 260;
{ const fl = box(8, 0.04, 7, mat('#6a4a34')); fl.position.set(EX, 0.03, -2.5); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#3a3e5a')); wl.position.set(EX, 1.8, -6); qs.add(wl);
  const desk = box(2.0, 0.08, 1.0, mat('#a07a50')); desk.position.set(EX, 0.82, -3.4); qs.add(desk); const dl = box(1.8, 0.78, 0.8, mat('#7a5a3a')); dl.position.set(EX, 0.4, -3.4); qs.add(dl);
  const win = box(1.6, 1.2, 0.05, gl('#1a2a5a')); win.position.set(EX + 1.6, 2.2, -5.88); qs.add(win); }
const BOOK5 = new THREE.Group(); { const c = box(0.7, 0.04, 0.5, mat('#8a2a2a')); BOOK5.add(c); for (const s of [-1, 1]) { const p = box(0.32, 0.03, 0.46, mat('#f4ecd8')); p.position.set(s * 0.17, 0.03, 0); p.rotation.z = s * -0.08; BOOK5.add(p); } }
BOOK5.position.set(EX, 0.88, -3.3); qs.add(BOOK5);
const LAMP5 = new THREE.PointLight('#ffd890', 2.0, 5); LAMP5.position.set(EX - 0.6, 1.8, -3.0); qs.add(LAMP5);
const N06 = tag('2006', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N06);
const t2006 = tag('2006年の、日本のアニメ映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2006);
const tNovel = tag('何度も映像化された、名作小説がもと', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tNovel);

// ---------- 6段目. 夏空（x=320）。高く跳んだ少女のまわりを、時計が逆回りに流れる → 光る数字が、ひとつずつ減っていく ----------
const FX = 320;
const SKY6 = new THREE.Group(); SKY6.position.set(FX, 40, 0); qs.add(SKY6);
const BG6 = new THREE.Mesh(new THREE.PlaneGeometry(200, 140), new THREE.MeshBasicMaterial({ color: '#6ab4f0', fog: false })); BG6.position.set(0, 0, -60); SKY6.add(BG6);
cloud(FX - 10, 34, -50, 1.6); cloud(FX + 12, 46, -55, 2.0); cloud(FX + 2, 28, -45, 1.2);
const MAKO6 = makePerson(MAKO); ribbon(MAKO6); MAKO6.position.set(0, -1, -4); MAKO6.userData.arms.forEach(a => a.rotation.x = -2.6); MAKO6.userData.legs[0].rotation.x = -0.9; MAKO6.userData.legs[1].rotation.x = 0.5; SKY6.add(MAKO6);
const CLOCKS6 = Array.from({ length: 6 }, (_, i) => { const c = clockFace(0.35 + (i % 3) * 0.1); SKY6.add(c); return c; });
const CNT6 = ['3', '2', '1'].map(n => { const t = tag(n, { size: 110, w: 170, h: 170, bg: '#e24050', sx: 0.32 }); qs.add(t); return t; });
const tLeap = tag('過去に跳んで、何度でもやり直せる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tLeap);
const tLimit = tag('ただし、使える回数には限りがある', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tLimit);

// ---------- shots ----------
const ALL = [tShadow, tWarp, tMako, tPlay, tTown, tBrake, tAsk, tUndo, t2006, tNovel, tLeap, tLimit, Q1, N06, ...CNT6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); WARP1.forEach(r => r.visible = false); CLK4.visible = false; if (S.floor) S.floor.visible = true; }

function shotLab(t, quiz = 0) { // 1段目 0〜9：誰もいない理科室に、ふしぎな人影。転んだ瞬間、まわりの景色がゆがむ（0秒目がサムネ）
  base(); if (S.floor) S.floor.visible = false; S.aim(AX, -3); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.4, '#1a2030');
  const k = quiz ? 3.5 : t;
  const fallK = clamp((k - 4.8) / 0.6);
  MAKO1.rotation.x = -fallK * 1.2; MAKO1.position.y = fallK * 0.3; MAKO1.userData.arms.forEach(a => a.rotation.x = -fallK * 2.4);
  SHADOW1.visible = k < 4.8; SHADOW1.position.x = AX + 3.0 - Math.sin(k * 0.6) * 0.1;
  WARP1.forEach((r, i) => { r.visible = fallK > 0; r.position.set(AX - 1.3, 0.9, -1.2); r.rotation.set(Math.PI / 2 + Math.sin(k * 2 + i) * 0.4, 0, k * (1 + i * 0.3)); r.scale.setScalar(0.4 + ((k * 0.7 + i * 0.2) % 1) * 0.9); });
  if (k < 4.8) { const u = ease(clamp(k / 4.8)); look(AX + lerp(-3.0, -2.7, u), lerp(2.5, 2.4, u), lerp(1.8, 1.4, u), AX + lerp(1.2, 1.5, u), 1.0, -4.4, 58); }
  else { const v = ease(clamp((k - 4.8) / 4.2)); look(AX + lerp(0.4, 0.6, v), lerp(2.0, 2.2, v), lerp(0.6, 0.8, v), AX - 1.3, 0.7, -1.2, 58); }
  Q1.position.set(AX + 3.0, 2.55, -4.8); if (k < 4.8) Q1.userData.pop(1); else Q1.visible = false;
  pin(tShadow, 1.05); pin(tWarp, 1.05);
  if (!quiz) { tShadow.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tShadow.visible = false; tWarp.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotField(t) { // 2段目 9〜17：主人公は、元気な高校2年生。放課後は、男友達2人と野球
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.4;
  const late = t > 4.3;
  const ph = (t % 2.4) / 2.4;
  PITCH2.userData.arms[0].rotation.x = ph < 0.3 ? -2.6 : -0.4;
  const fly = clamp((ph - 0.3) / 0.35); BALL2.position.set(lerp(BX + 3.7, BX - 0.1, fly), 1.4 - fly * 0.3 + (ph > 0.65 ? (ph - 0.65) * 8 : 0), -3.0 + fly * 0.5 - (ph > 0.65 ? (ph - 0.65) * 10 : 0));
  MAKO2.userData.arms.forEach(a => a.rotation.x = ph > 0.6 && ph < 0.75 ? -1.6 : -2.4); MAKO2.rotation.y = Math.PI / 2 + (ph > 0.6 && ph < 0.75 ? -0.9 : 0);
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(1.4, 1.6, u), lerp(1.6, 1.5, u), lerp(1.8, 1.2, u), BX - 0.4, 1.2, -2.4, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.0, 1.4, v), lerp(2.4, 2.6, v), lerp(4.6, 5.4, v), BX + 1.2, 1.0, -3, 58); }
  pin(tMako, 1.05); pin(tPlay, 1.05);
  tMako.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMako.visible = false; tPlay.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHill(t) { // 3段目 17〜25：夏の下町の、長い坂道。自転車のブレーキが、効かない！
  base(); S.aim(CX, -10); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.3;
  const late = t > 4.3;
  const zAt = (z) => -z * Math.tan(SLOPE);
  if (!late) { BIKE3.visible = false; const u = ease(t / 4.3); look(CX + lerp(-0.6, 0.4, u), zAt(-46) + 3.0, -46 + u * 2, CX, zAt(-20) + 1.0, -14, 60); }
  else { BIKE3.visible = true; const v = clamp((t - 4.3) / 3.7); const z = lerp(-30, -14, v * v); BIKE3.position.set(CX + 0.6, zAt(z) + 0.05, z); BIKE3.rotation.x = SLOPE;
    MAKO3.userData.arms.forEach(a => a.rotation.x = -1.3 + Math.sin(t * 30) * 0.05); MAKO3.userData.head.rotation.x = -0.2;
    look(CX + 2.0, zAt(z + 4.5) + 1.5, z + 4.5, CX + 0.6, zAt(z) + 1.2, z, 60); }
  pin(tTown, 1.05); pin(tBrake, 1.05);
  tTown.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTown.visible = false; tBrake.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBank(t) { // 4段目 25〜33：友だちから突然、つきあえば？ その告白を、なかったことにしたい
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.3, '#f0a070');
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); CHI4.userData.head.rotation.x = 0.1; MAKO4.userData.head.rotation.y = 0;
    look(DX + lerp(-0.2, 0, u), lerp(1.7, 1.6, u), lerp(1.4, 0.8, u), DX, 1.5, -3, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); MAKO4.userData.head.rotation.x = 0.3; MAKO4.userData.arms.forEach(a => a.rotation.x = -0.6);
    CLK4.visible = true; CLK4.position.set(DX + 0.6, 2.1, -2.6); CLK4.userData.hh.rotation.z = t * 2; CLK4.userData.mh.rotation.z = t * 12; CLK4.scale.setScalar(0.6 * ease(clamp((t - 4.6) / 0.4))); CLK4.rotation.y = -0.6;
    look(DX + lerp(-1.8, -1.6, v), lerp(1.9, 1.9, v), lerp(0.6, 0.0, v), DX - 0.4, 1.9, -2.8, 58); }
  pin(tAsk, 1.05); pin(tUndo, 1.05);
  tAsk.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAsk.visible = false; tUndo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBook(t) { // 5段目 33〜42：2006年の、日本のアニメ映画。何度も映像化された、名作小説がもと
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.35; S.darken(0.6, '#0a0e1e');
  const late = t > 4.3;
  N06.position.set(EX, 1.75, -3.6); N06.userData.pop((t - 0.9) / 0.3); if (late) N06.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.4, 0.4, u), lerp(2.0, 1.8, u), lerp(-0.6, -1.2, u), EX, 1.4, -3.4, 58);
  pin(t2006, 1.05); pin(tNovel, 1.05);
  t2006.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2006.visible = false; tNovel.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLeap(t) { // 6段目 42〜49（決め手）：過去に跳んで、何度でもやり直せる。ただし、使える回数には限りがある
  base(); if (S.floor) S.floor.visible = false; S.aim(FX, -4); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.2;
  const late = t > 3.4;
  MAKO6.position.y = -1 + Math.sin(t * 1.2) * 0.2; MAKO6.rotation.y = Math.sin(t * 0.7) * 0.3;
  CLOCKS6.forEach((c, i) => { const a = -t * 0.9 + i / 6 * Math.PI * 2; c.position.set(Math.cos(a) * 1.6, -0.1 + Math.sin(a * 2) * 0.3, -4 + Math.sin(a) * 1.0); c.userData.hh.rotation.z = t * 3 + i; c.userData.mh.rotation.z = t * 14 + i; });
  CNT6.forEach((c, i) => { c.position.set(FX + 0.75, 40 + 0.1, -3.2); const on = late && t - 3.6 >= i * 1.0 && t - 3.6 < (i + 1) * 1.0 + (i === 2 ? 9 : 0); c.userData.pop(on ? (t - 3.6 - i * 1.0) / 0.25 : 0); });
  const u = ease(t / 7);
  look(FX + lerp(-0.6, 0.4, u), 40 + lerp(-0.6, -0.2, u), lerp(1.0, 0.4, u), FX, 40 - 0.3, -4, 58);
  pin(tLeap, 1.05); pin(tLimit, 1.05);
  if (!late) tLeap.userData.pop((t - 0.3) / 0.35); else tLimit.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（理科準備室に戻る）
  shotLab(3.5, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotLab(t, 0) },
  { a: 9, b: 17, f: shotField },
  { a: 17, b: 25, f: shotHill },
  { a: 25, b: 33, f: shotBank },
  { a: 33, b: 42, f: shotBook },
  { a: 42, b: 49, f: shotLeap },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '誰もいない理科室に、<br>ふしぎな人影。'],
  [5.0, 9.0, '転んだ瞬間、<br>まわりの景色がゆがむ。'],
  [9.2, 13.2, '主人公は、<br>元気な高校2年生。'],
  [13.2, 17.0, '放課後は、<br>男友達2人と野球。'],
  [17.2, 21.0, '夏の下町の、<br>長い坂道。'],
  [21.0, 25.0, '自転車のブレーキが、<br>効かない！'],
  [25.2, 29.0, '友だちから突然、<br>つきあえば？'],
  [29.0, 33.0, 'その告白を、<br>なかったことにしたい。'],
  [33.2, 37.4, '2006年の、<br>日本のアニメ映画。'],
  [37.4, 41.8, '何度も映像化された、<br>名作小説がもと。'],
  [42.2, 45.6, '過去に跳んで、<br>何度でもやり直せる。'],
  [45.6, 49.0, 'ただし、使える回数には<br>限りがある。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>時をかける少女。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q199', v2: true, answer: '時をかける少女',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 19910,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '時をかける少女': 'ときをかけるしょうじょ', '誰もいない理科室': 'だれもいないりかしつ', 'ふしぎな人影': 'ふしぎなひとかげ', '転んだ瞬間': 'ころんだしゅんかん', 'まわりの景色': 'まわりのけしき', 'ゆがむ': 'ゆがむ', '主人公': 'しゅじんこう', '元気な高校2年生': 'げんきなこうこうにねんせい', '放課後': 'ほうかご', '男友達2人': 'おとこともだちふたり', '野球': 'やきゅう', '夏の下町': 'なつのしたまち', '長い坂道': 'ながいさかみち', '自転車': 'じてんしゃ', 'ブレーキ': 'ブレーキ', '効かない': 'きかない', '友だちから突然': 'ともだちからとつぜん', 'つきあえば': 'つきあえば', 'その告白': 'そのこくはく', 'なかったことにしたい': 'なかったことにしたい', '2006年': 'にせんろくねん', '日本のアニメ映画': 'にほんのアニメえいが', '何度も映像化された': 'なんどもえいぞうかされた', '名作小説': 'めいさくしょうせつ', '過去に跳んで': 'かこにとんで', '何度でもやり直せる': 'なんどでもやりなおせる', '使える回数': 'つかえるかいすう', '限りがある': 'かぎりがある', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n誰もいない理科室に、ふしぎな人影。転んだ瞬間、まわりの景色がゆがむ。主人公は、元気な高校2年生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Hulu', 'アニメ映画', '映画好き'],
  },
});
applyQuizCards({ answer: '時をかける少女', info: 'Prime Video・Hulu｜アニメ映画・100分', answerSize: 110 });
