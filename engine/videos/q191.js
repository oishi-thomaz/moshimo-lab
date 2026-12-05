import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #191 東京喰種トーキョーグール（アニメ・日本・第1期 2014年7月〜9月・全12話。Hulu・FOD ほかで見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/tokyo-ghoul（定額：Amazon Prime Video・FOD・Hulu・Netflix・U-NEXT ほか）で2026/12/05確認。
//   Filmarks 4.1・レビュー30,994件 filmarks.com/animes/323/483 ＝第1期）
// 確かめた事実（2026/12/05）：
//   ・Filmarks filmarks.com/animes/323/483 ：カネキが恋した女性は喰種（グール）と呼ばれる怪人だった。襲われたカネキは彼女の臓器を移植され一命を取り留めるが、
//     半喰種となってしまう
//   ・ja.wikipedia.org 東京喰種トーキョーグール ：石田スイの漫画（週刊ヤングジャンプ 2011〜2014年）。人間社会に紛れ込み人を喰らう怪人が蔓延する街。
//     読書好きの平凡な大学生・カネキは喫茶店で知り合った女性と本屋デートをし、別れ際に襲われ瀕死に。手術で臓器を移植され半喰種に。
//     手術後、今まで食べてきた食物を口にできなくなる（喰種は水やコーヒーを除けば人の食べ物を不快に感じる）。喫茶店の店長らに出会い、店員として働く。
//     赫眼は左目だけに現れる。テレビアニメ第1期は2014年7月から9月まで（主題歌の話数から全12話）
// 構成（ヒント6段）：1 本好きの大学生の、初めてのデート・その帰り道、人生が一変する → 2 目覚めると、食べ物の味が変わっていた・何を食べても、のどを通らない
//   → 3 雨の大都会、人ごみの中に・人を襲う怪人が、ひそかに暮らす → 4 居場所をくれたのは、喫茶店の店長・コーヒーだけは、おいしく飲める
//   → 5 2014年の、日本のアニメ・人気漫画が原作の、ダークファンタジー → 6 決め手：人間と怪人、半分ずつの体・左目だけが、赤く染まる
// 襲われる場面・食べる場面・血は見せない。結末・黒幕・物語の後半は言わない。人物・街・店の名前は出さない。アニメの絵・ポスター・ロゴ・
//   有名なデザイン（眼帯・マスク）・有名な場面の構図は使わない。人は汎用の3D
const S = quizStage({ bg: '#1a1c24', floor: '#24262e', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(19110);

const KEN = { skin: '#f1c9a5', hair: '#1a1a20', shirt: '#4a5a6a', pants: '#2a2e3a' };
const GIRL = { skin: '#f4d3b5', hair: '#4a3040', shirt: '#e8e0d4', pants: '#6a4a5a', long: true, skirt: true };
const BOSS = { skin: '#eac2a0', hair: '#c8c8c4', shirt: '#f0ece4', pants: '#2a2a2e', tie: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function book(c) { const b = box(0.16, 0.22, 0.04, mat(c)); return b; }
function cup() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.09, 14), mat('#f4f0e8')); g.add(c);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.01, 16), mat('#f4f0e8')); s.position.y = -0.045; g.add(s);
  const k = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.005, 14), mat('#3a2418')); k.position.y = 0.04; g.add(k); return g; }

// ---------- 1段目. 夕方の本屋の前の通り（x=20）。本を抱えた青年と髪の長い女性が並んで歩く → 街灯がちらつき、女性が立ち止まる ----------
const AX = 20;
{ const fl = box(30, 0.04, 14, mat('#4a4a50')); fl.position.set(AX, 0.03, -4); qs.add(fl);
  const shop = box(8, 4, 3, mat('#6a4a3a')); shop.position.set(AX - 3, 2, -9); qs.add(shop);
  const win = box(5, 2, 0.05, gl('#ffd8a0')); win.position.set(AX - 3, 1.6, -7.47); qs.add(win);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) { const b = book(['#a83a3a', '#3a6a9a', '#e8c070', '#4a7a4a', '#7a4a8a'][(i + r) % 5]); b.position.set(AX - 5.2 + i * 0.32, 1.0 + r * 0.6, -7.42); qs.add(b); }
  for (let i = 0; i < 4; i++) { const b = box(5 + R() * 3, 6 + R() * 6, 4, mat(['#3a3a44', '#4a4450', '#34343e'][i % 3])); b.position.set(AX + 4 + i * 5, b.geometry.parameters.height / 2, -12); qs.add(b); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: '#c87a5a', fog: false })); sky.position.set(AX, 14, -40); qs.add(sky); }
const LAMP1 = new THREE.Group(); { const p = box(0.12, 4, 0.12, mat('#2a2a30')); p.position.y = 2; LAMP1.add(p); const h = box(0.5, 0.2, 0.3, mat('#2a2a30')); h.position.set(0.2, 4, 0); LAMP1.add(h);
  const b = box(0.4, 0.06, 0.24, gl('#fff0c0')); b.position.set(0.2, 3.88, 0); LAMP1.add(b); LAMP1.userData.b = b; } LAMP1.position.set(AX + 2.4, 0, -4.6); qs.add(LAMP1);
const LL1 = new THREE.PointLight('#ffe8b0', 2.2, 8); LL1.position.set(AX + 2.6, 3.6, -4.4); qs.add(LL1);
const KEN1 = person(KEN, AX - 1, -4, Math.PI / 2);
const GIRL1 = person(GIRL, AX - 1, -4.0, Math.PI / 2);
const BK1 = book('#3a6a9a'); BK1.position.set(0, -0.5, 0.12); BK1.rotation.x = -0.4; KEN1.userData.arms[1].add(BK1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tDate = tag('本好きの大学生の、初めてのデート', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tDate);
const tTurn = tag('その帰り道、人生が一変する', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tTurn);

// ---------- 2段目. 白い病室（x=80）。ベッドで目を開ける青年 → 小さな食卓で、皿を前に手が止まる ----------
const BX = 80;
{ const fl = box(10, 0.04, 8, mat('#c8ccd0')); fl.position.set(BX, 0.03, -2.5); qs.add(fl); const wl = box(10, 4, 0.2, mat('#e4e8ec')); wl.position.set(BX, 2, -6.4); qs.add(wl);
  const win = box(1.8, 1.4, 0.05, gl('#cfe4f4')); win.position.set(BX + 2.6, 2.3, -6.28); qs.add(win);
  const bed = box(1.1, 0.5, 2.2, mat('#f4f4f4')); bed.position.set(BX - 1.5, 0.45, -3.5); qs.add(bed); const pil = box(0.8, 0.14, 0.4, mat('#ffffff')); pil.position.set(BX - 1.5, 0.77, -4.3); qs.add(pil);
  const blanket = box(1.14, 0.1, 1.4, mat('#9ab4c8')); blanket.position.set(BX - 1.5, 0.75, -3.0); qs.add(blanket);
  const drip = box(0.05, 1.8, 0.05, mat('#a0a4a8')); drip.position.set(BX - 2.4, 0.9, -4.4); qs.add(drip); const bag = box(0.2, 0.3, 0.06, gl('#e8f4ff', 0.8)); bag.position.set(BX - 2.4, 1.75, -4.4); qs.add(bag); }
const KEN2 = person({ ...KEN, shirt: '#b8d0e0', pants: '#b8d0e0' }, BX - 1.5, -3.6, 0, 0.7); KEN2.rotation.x = -Math.PI / 2; KEN2.position.set(BX - 1.5, 0.82, -2.45);
const TBL2 = new THREE.Group(); TBL2.position.set(BX + 30, 0, -3); qs.add(TBL2);
{ const fl = box(8, 0.04, 6, mat('#8a7a6a')); fl.position.set(0, 0.03, 0); TBL2.add(fl); const wl = box(8, 4, 0.2, mat('#d8d0c4')); wl.position.set(0, 2, -2.6); TBL2.add(wl);
  const tb = box(1.6, 0.08, 1.0, mat('#c8a070')); tb.position.set(0, 0.8, 0); TBL2.add(tb); const lg = box(1.4, 0.76, 0.8, mat('#8a6a4a')); lg.position.set(0, 0.38, 0); TBL2.add(lg);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.03, 24), mat('#ffffff')); plate.position.set(0, 0.86, 0.1); TBL2.add(plate);
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.05 + R() * 0.03, 8, 6), mat(['#e8c070', '#c86a3a', '#6aa04a'][i % 3])); f.position.set(-0.12 + R() * 0.24, 0.9, -0.02 + R() * 0.24); TBL2.add(f); }
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.1, 18), mat('#f4f0e8')); bowl.position.set(-0.45, 0.89, 0.15); TBL2.add(bowl); }
const KEN2B = person(KEN, BX + 30, -3 + 0.85, Math.PI); sit(KEN2B);
const tWake = tag('目覚めると、食べ物の味が変わっていた', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tWake);
const tFood = tag('何を食べても、のどを通らない', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tFood);

// ---------- 3段目. 雨の夜の交差点（x=140）。傘の人ごみ → 路地の奥で、こちらを見る黒い人影の赤い目 ----------
const CX = 140;
{ const fl = box(40, 0.04, 30, mat('#2a2c34')); fl.position.set(CX, 0.02, -8); qs.add(fl);
  for (let i = 0; i < 6; i++) { const st = box(4, 0.02, 0.5, gl('#d8d8dc', 0.6)); st.position.set(CX, 0.05, -2 - i * 1.0); qs.add(st); }
  for (let i = 0; i < 10; i++) { const h = 10 + R() * 18, w = 4 + R() * 2; const b = box(w, h, 4, mat('#2a2a36')); b.position.set(CX - 20 + i * 4.6, h / 2, -20 - R() * 6); qs.add(b);
    for (let y = 1.5; y < h - 1; y += 1.4) for (let x = -1; x <= 1; x++) if (R() < 0.5) { const w2 = box(0.5, 0.4, 0.05, gl(R() < 0.5 ? '#ffe0a0' : '#a0c8ff')); w2.position.set(b.position.x + x * 1.2, y, b.position.z + 2.03); qs.add(w2); } }
  for (let i = 0; i < 6; i++) { const s = box(1.6, 0.8, 0.1, gl(['#ff5a8a', '#5ae0ff', '#ffd050'][i % 3])); s.position.set(CX - 12 + i * 5, 4 + (i % 2) * 2, -17.8); qs.add(s); } }
const RAIN3 = []; for (let i = 0; i < 160; i++) { const d = box(0.012, 0.35, 0.012, gl('#b8c8e0', 0.5)); qs.add(d); RAIN3.push([d, R() * 16 - 8, R() * 14 - 12, R()]); }
const CROWD3 = []; for (let i = 0; i < 12; i++) { const p = person({ skin: ['#f1c9a5', '#e8b98f', '#f4d3b5'][i % 3], hair: ['#1a1a1e', '#4a3a2a', '#2a2a2e'][i % 3], shirt: ['#3a3a44', '#5a4a3a', '#2a3a4a', '#6a6a70'][i % 4], pants: '#2a2a30', long: i % 4 === 1 }, CX - 6 + (i % 6) * 2.2, -3 - Math.floor(i / 6) * 2.6, i % 2 ? Math.PI / 2 : -Math.PI / 2);
  const um = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.25, 10), mat(['#2a2a30', '#8a2a3a', '#3a5a8a', '#e8e4dc'][i % 4])); um.position.set(0.25, 2.25, 0); p.add(um); const st = box(0.02, 0.8, 0.02, mat('#2a2a2a')); st.position.set(0.25, 1.85, 0); p.add(st);
  p.userData.arms[1].rotation.x = -1.0; CROWD3.push(p); }
const ALLEY3 = new THREE.Group(); ALLEY3.position.set(CX + 40, 0, -4); qs.add(ALLEY3);
{ for (const s of [-1, 1]) { const w = box(0.4, 8, 14, mat('#30303a')); w.position.set(s * 1.8, 4, -5); ALLEY3.add(w); } const fl = box(3.6, 0.04, 14, mat('#22222a')); fl.position.set(0, 0.03, -5); ALLEY3.add(fl);
  for (let i = 0; i < 3; i++) { const p = box(0.12, 0.12, 12, mat('#4a4a52')); p.position.set(1.5, 3 + i * 1.2, -5); ALLEY3.add(p); } }
const SHADOW3 = person({ skin: '#0e0e12', hair: '#0e0e12', shirt: '#0e0e12', pants: '#0e0e12' }, CX + 40, -12, 0);
const EYES3 = [-1, 1].map(s => { const e = box(0.07, 0.04, 0.02, gl('#ff2a2a')); e.position.set(s * 0.085, 0.27, 0.2); SHADOW3.userData.head.add(e); return e; });
const tRain = tag('雨の大都会、人ごみの中に', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tRain);
const tHide = tag('人を襲う怪人が、ひそかに暮らす', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tHide);

// ---------- 4段目. 木の内装の喫茶店（x=200）。白髪の店長がカウンターでコーヒーを淹れ、エプロンの青年がカップを手にする ----------
const DX = 200;
{ const fl = box(12, 0.04, 8, mat('#6a4a32')); fl.position.set(DX, 0.03, -2.5); qs.add(fl); const wl = box(12, 5, 0.2, mat('#8a6a4a')); wl.position.set(DX, 2.5, -6.4); qs.add(wl);
  const ct = box(5, 1.0, 0.8, mat('#4a2e1e')); ct.position.set(DX, 0.5, -3.6); qs.add(ct); const top = box(5.2, 0.08, 1.0, mat('#a07a50')); top.position.set(DX, 1.04, -3.6); qs.add(top);
  for (let i = 0; i < 3; i++) { const sh = box(4, 0.06, 0.3, mat('#5a3a24')); sh.position.set(DX, 1.8 + i * 0.6, -6.2); qs.add(sh);
    for (let j = 0; j < 10; j++) { const j1 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.26, 10), mat(['#d8c8a8', '#8a5a3a', '#f0e8d8'][(i + j) % 3])); j1.position.set(DX - 1.8 + j * 0.4, 1.96 + i * 0.6, -6.2); qs.add(j1); } }
  for (let i = 0; i < 3; i++) { const lp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), gl('#ffd890')); lp.position.set(DX - 1.6 + i * 1.6, 3.2, -3.4); qs.add(lp); } }
const CAFE4L = new THREE.PointLight('#ffd8a0', 2.4, 9); CAFE4L.position.set(DX, 3.0, -2.6); qs.add(CAFE4L);
const BOSS4 = person(BOSS, DX - 0.8, -4.4, 0); BOSS4.userData.arms[1].rotation.x = -1.2;
const POT4 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.22, 14), mat('#c8c8cc')); POT4.add(b); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.3, 8), mat('#c8c8cc')); sp.position.set(0.13, 0.05, 0); sp.rotation.z = -0.9; POT4.add(sp); }
POT4.position.set(DX - 0.55, 1.35, -3.6); qs.add(POT4);
const DRIP4 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6), gl('#5a3018')); DRIP4.position.set(DX - 0.38, 1.18, -3.6); qs.add(DRIP4);
const CUP4 = cup(); CUP4.position.set(DX - 0.38, 1.13, -3.6); qs.add(CUP4);
const KEN4 = person({ ...KEN, shirt: '#f0ece4', pants: '#1e1e22', tie: true }, DX + 1.0, -2.6, -0.4);
const APRON4 = box(0.46, 0.7, 0.02, mat('#1e1e22')); APRON4.position.set(0, 0.9, 0.15); KEN4.add(APRON4);
const CUP4B = cup(); CUP4B.position.set(0, -0.62, 0.1); KEN4.userData.arms[0].add(CUP4B); KEN4.userData.arms[0].rotation.x = -1.4;
const STEAM4 = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), gl('#ffffff', 0.5)); qs.add(s); STEAM4.push(s); }
const tCafe = tag('居場所をくれたのは、喫茶店の店長', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tCafe);
const tCoffee = tag('コーヒーだけは、おいしく飲める', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tCoffee);

// ---------- 5段目. 夜の部屋（x=260）。光るテレビと、表紙のない漫画の山、金色の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#2a2630')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#1e1a24')); wl.position.set(EX, 2.5, -5.4); qs.add(wl);
  const tv = box(2.8, 1.7, 0.2, mat('#141418')); tv.position.set(EX, 1.8, -4.6); qs.add(tv); const st = box(2.6, 0.8, 0.8, mat('#3a3240')); st.position.set(EX, 0.4, -4.6); qs.add(st); }
const SCR5 = box(2.6, 1.5, 0.02, gl('#3a4a7a')); SCR5.position.set(EX, 1.8, -4.48); qs.add(SCR5);
const BOOKS5 = []; for (let s = 0; s < 3; s++) for (let i = 0; i < 6 + s * 2; i++) { const b = box(0.5, 0.06, 0.72, mat(['#e8e4dc', '#d8d0c4', '#f4f0e8'][i % 3])); b.position.set(EX - 2.4 + s * 0.7, 0.06 + i * 0.065, -2.6 + s * 0.3); b.rotation.y = R() * 0.3 - 0.15; qs.add(b); BOOKS5.push(b); }
const N14 = tag('2014', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N14);
const t2014 = tag('2014年の、日本のアニメ', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2014);
const tManga = tag('人気漫画が原作の、ダークファンタジー', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tManga);

// ---------- 6段目. 暗い部屋の鏡の前（x=320）。半分ずつ明暗の分かれた青年の顔 → 左目だけが赤く光り、背後に赤い光の帯が伸びる ----------
const FX = 320;
{ const fl = box(10, 0.04, 8, mat('#1a1a20')); fl.position.set(FX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#141418')); wl.position.set(FX, 2.5, -5.4); qs.add(wl); }
const KEN6 = person(KEN, FX, -3, 0);
const REDEYE6 = new THREE.Group(); { const scl = box(0.08, 0.1, 0.025, mat('#0a0a0a')); REDEYE6.add(scl); const ir = box(0.045, 0.05, 0.03, gl('#ff2030')); REDEYE6.add(ir); }
REDEYE6.position.set(0.085, 0.27, 0.2); KEN6.userData.head.add(REDEYE6); // 本人から見て左（画面では右側）
const TENT6 = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); for (let j = 0; j < 14; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.09 - j * 0.004, 8, 6), gl(j % 2 ? '#d8283a' : '#ff4a5a', 0.9)); g.add(s); } g.position.set(FX + 0.15, 1.0, -3.2); qs.add(g); TENT6.push(g); }
const LEFT6 = new THREE.PointLight('#ff5060', 0, 5); LEFT6.position.set(FX + 0.8, 1.9, -2.2); qs.add(LEFT6);
const HALF6 = new THREE.SpotLight('#dfe8ff', 3.0, 8, 0.5, 0.6); HALF6.position.set(FX - 2.5, 2.2, -1.5); HALF6.target.position.set(FX, 1.7, -3); qs.add(HALF6); qs.add(HALF6.target);
const tHalf = tag('人間と怪人、半分ずつの体', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tHalf);
const tEye = tag('左目だけが、赤く染まる', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tEye);

// ---------- shots ----------
const ALL = [tDate, tTurn, tWake, tFood, tRain, tHide, tCafe, tCoffee, t2014, tManga, tHalf, tEye, Q1, N14];
function base() { S.reset(); ALL.forEach(x => x.visible = false); HALF6.intensity = 0; LEFT6.intensity = 0; }

function shotDate(t, quiz = 0) { // 1段目 0〜9：本好きの大学生の、初めてのデート。その帰り道、人生が一変する（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.25, '#2a1418');
  const k = quiz ? 7 : t;
  const w = clamp(k / 4.6); const x = lerp(-1.2, 1.4, w);
  KEN1.position.x = AX + x + 0.4; GIRL1.position.x = AX + x - 0.45; poseWalk(KEN1, k * 6, w < 1 ? 1 : 0); poseWalk(GIRL1, k * 6 + 0.6, w < 1 ? 1 : 0);
  KEN1.userData.arms[1].rotation.x = -0.6; KEN1.userData.head.rotation.y = w < 1 ? 0.5 : 0.3;
  const stop = clamp((k - 4.8) / 0.6); GIRL1.rotation.y = Math.PI / 2 - stop * 1.1; GIRL1.userData.head.rotation.y = stop * 0.4;
  const fl = k > 5 ? (Math.sin(k * 37) > 0.2 ? 1 : 0.15) : 1; LL1.intensity = 2.2 * fl; LAMP1.userData.b.material.color.set(fl > 0.5 ? '#fff0c0' : '#4a4030');
  const u = ease(clamp(t / 9));
  if (quiz) look(AX + 1.6, 1.7, 1.4, AX + 1.4, 1.5, -3.7, 58);
  else look(AX + x + lerp(0.6, 0.2, u), lerp(1.6, 1.7, u), lerp(2.2, 1.4, u), AX + x, 1.5, -3.7, 58);
  Q1.position.set(AX + 1.3, 2.6, -3.7); Q1.userData.pop(0);
  pin(tDate, 1.05); pin(tTurn, 1.05);
  if (!quiz) { tDate.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tDate.visible = false; tTurn.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotFood(t) { // 2段目 9〜17：目覚めると、食べ物の味が変わっていた。何を食べても、のどを通らない
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(BX, -3); S.hemi.intensity = 1.2; S.key.intensity = 0.9; const u = ease(t / 4.3); KEN2.userData.head.rotation.x = 0; KEN2.userData.head.rotation.y = Math.sin(t * 0.8) * 0.2;
    look(BX + lerp(0.8, 0.6, u), lerp(2.6, 2.3, u), lerp(-1.6, -2.0, u), BX - 1.5, 0.9, -3.6, 58); }
  else { S.aim(BX + 30, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7; const v = ease(clamp((t - 4.3) / 3.7));
    const a = KEN2B.userData.arms; a[0].rotation.x = lerp(-1.3, -0.4, clamp((t - 5.2) / 0.8)); a[1].rotation.x = lerp(-1.3, -0.2, clamp((t - 5.4) / 0.8)); KEN2B.userData.head.rotation.x = lerp(0.1, 0.45, v); KEN2B.userData.head.rotation.y = Math.sin(t * 3) * 0.08;
    look(BX + 30 + lerp(0.9, 0.6, v), lerp(1.7, 1.6, v), lerp(-4.8, -4.4, v), BX + 30, 1.1, -2.6, 56); }
  pin(tWake, 1.05); pin(tFood, 1.05);
  tWake.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWake.visible = false; tFood.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRain(t) { // 3段目 17〜25：雨の大都会、人ごみの中に。人を襲う怪人が、ひそかに暮らす
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(CX, -6); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.55, '#06080e');
    CROWD3.forEach((p, i) => { const d = i % 2 ? 1 : -1; p.position.x = CX - 6 + (i % 6) * 2.2 + d * t * 0.7; poseWalk(p, t * 6 + i, 1); p.userData.arms[1].rotation.x = -1.0; });
    RAIN3.forEach(([d, x, z, o]) => d.position.set(CX + x, 6 - ((t * 9 + o * 6) % 6), z));
    const u = ease(t / 4.3); look(CX + lerp(-2, 1, u), lerp(4.4, 3.8, u), lerp(5, 4, u), CX, 1.2, -4, 60); }
  else { S.aim(CX + 40, -8); S.hemi.intensity = 0.3; S.key.intensity = 0.15; S.darken(0.75, '#04040a'); const v = ease(clamp((t - 4.3) / 3.7));
    RAIN3.forEach(([d, x, z, o]) => d.position.set(CX + 40 + x * 0.2, 6 - ((t * 9 + o * 6) % 6), -4 + z * 0.8));
    EYES3.forEach(e => e.scale.setScalar(t > 5.2 ? 1 : 0.01));
    look(CX + 40 + lerp(0.3, 0.1, v), lerp(1.7, 1.75, v), lerp(-1.0, -6.5, v), CX + 40, 1.6, -12, 54); }
  pin(tRain, 1.05); pin(tHide, 1.05);
  tRain.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRain.visible = false; tHide.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCafe(t) { // 4段目 25〜33：居場所をくれたのは、喫茶店の店長。コーヒーだけは、おいしく飲める
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.75; S.key.intensity = 0.5;
  DRIP4.visible = t < 4.3; POT4.rotation.z = t < 4.3 ? 0.5 : 0;
  STEAM4.forEach((s, i) => { const u = ((t * 0.5 + i / 6) % 1); s.position.set(DX + 1.0 - 0.32 + Math.sin(t * 2 + i) * 0.04, 1.75 + u * 0.5, -2.6 + 0.4); s.visible = false; });
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); look(DX + lerp(-1.8, -0.6, u), lerp(1.7, 1.6, u), lerp(-1.2, -1.6, u), DX - 0.6, 1.4, -4.0, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); KEN4.userData.arms[0].rotation.x = lerp(-1.2, -1.5, ease(clamp((t - 4.6) / 1.2))); KEN4.userData.head.rotation.x = -0.1;
    look(DX + lerp(-0.4, 0.0, v), lerp(1.75, 1.7, v), lerp(0.4, 0.1, v), DX + 1.0, 1.55, -2.6, 54); }
  pin(tCafe, 1.05); pin(tCoffee, 1.05);
  tCafe.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCafe.visible = false; tCoffee.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2014年の、日本のアニメ。人気漫画が原作の、ダークファンタジー
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.25; S.darken(0.8, '#04030a');
  SCR5.material.color.setHSL((0.62 + Math.sin(t * 0.7) * 0.05), 0.5, 0.35 + Math.sin(t * 3) * 0.05);
  const late = t > 4.3;
  N14.position.set(EX, 1.85, -4.3); N14.userData.pop((t - 0.9) / 0.3); if (late) N14.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.8, 0.6, u), lerp(1.9, 2.0, u), lerp(1.4, 0.6, u), EX - lerp(0.4, 0.8, u), 1.3, -4, 60);
  pin(t2014, 1.05); pin(tManga, 1.05);
  t2014.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2014.visible = false; tManga.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotEye(t) { // 6段目 42〜49（決め手）：人間と怪人、半分ずつの体。左目だけが、赤く染まる
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.0; S.darken(0.85, '#030306'); HALF6.intensity = 8.0;
  const late = t > 3.4;
  REDEYE6.visible = late; LEFT6.intensity = late ? 1.4 : 0;
  TENT6.forEach((g, i) => { g.visible = late; const a = ease(clamp((t - 3.8 - i * 0.15) / 0.8)); g.children.forEach((s, j) => { const r = j * 0.11 * a; const ang = (i - 1.5) * 0.7; s.position.set(Math.sin(ang) * r + Math.sin(t * 2 + j * 0.6 + i) * 0.05 * j, r * Math.cos(ang) * 0.9 + 0.1 * j, -0.1 * j); }); });
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(-0.2, 0.1, u), 1.75, lerp(-0.6, -1.4, u), FX, 1.75, -3, 56); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(0.1, 0.4, v), lerp(1.75, 1.8, v), lerp(-1.4, 0.4, v), FX + 0.1, lerp(1.75, 1.55, v), -3, 56); }
  pin(tHalf, 1.05); pin(tEye, 1.05);
  if (!late) tHalf.userData.pop((t - 0.3) / 0.35); else tEye.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（帰り道に戻る）
  shotDate(7, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotDate(t, 0) },
  { a: 9, b: 17, f: shotFood },
  { a: 17, b: 25, f: shotRain },
  { a: 25, b: 33, f: shotCafe },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotEye },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '本好きの大学生の、<br>初めてのデート。'],
  [5.0, 9.0, 'その帰り道、<br>人生が一変する。'],
  [9.2, 13.2, '目覚めると、<br>食べ物の味が変わっていた。'],
  [13.2, 17.0, '何を食べても、<br>のどを通らない。'],
  [17.2, 21.0, '雨の大都会、<br>人ごみの中に。'],
  [21.0, 25.0, '人を襲う怪人が、<br>ひそかに暮らす。'],
  [25.2, 29.0, '居場所をくれたのは、<br>喫茶店の店長。'],
  [29.0, 33.0, 'コーヒーだけは、<br>おいしく飲める。'],
  [33.2, 37.4, '2014年の、<br>日本のアニメ。'],
  [37.4, 41.8, '人気漫画が原作の、<br>ダークファンタジー。'],
  [42.2, 45.6, '人間と怪人、<br>半分ずつの体。'],
  [45.6, 49.0, '左目だけが、<br>赤く染まる。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>東京喰種。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q191', v2: true, answer: '東京喰種トーキョーグール',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'mystery', seed: 19110,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'drone', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '東京喰種': 'トーキョーグール', '本好きの大学生': 'ほんずきのだいがくせい', '初めてのデート': 'はじめてのデート', '帰り道': 'かえりみち', '人生が一変する': 'じんせいがいっぺんする', '目覚める': 'めざめる', '食べ物の味': 'たべもののあじ', '変わっていた': 'かわっていた', '何を食べても': 'なにをたべても', 'のどを通らない': 'のどをとおらない', '雨の大都会': 'あめのだいとかい', '人ごみの中': 'ひとごみのなか', '人を襲う怪人': 'ひとをおそうかいじん', 'ひそかに暮らす': 'ひそかにくらす', '居場所': 'いばしょ', '喫茶店の店長': 'きっさてんのてんちょう', '2014年': 'にせんじゅうよねん', '日本のアニメ': 'にほんのアニメ', '人気漫画': 'にんきまんが', '原作': 'げんさく', '人間と怪人': 'にんげんとかいじん', '半分ずつの体': 'はんぶんずつのからだ', '左目': 'ひだりめ', '赤く染まる': 'あかくそまる', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n本好きの大学生の、初めてのデート。その帰り道、人生が一変する。目覚めると、食べ物の味が変わっていた。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'FOD', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: '東京喰種<br><span style="font-size:64px">トーキョーグール</span>', info: 'Hulu・FOD｜日本のアニメ・全12話', answerSize: 120 });
