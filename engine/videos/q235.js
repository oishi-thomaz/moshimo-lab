import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #235 トリセツ（曲・西野カナ・2015年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/14）：
//   ・日本レコード協会のストリーミング認定 プラチナ（1億回以上。2023年12月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「トリセツ」、トラック・西野 カナ・配信開始 2015-09-19）
//   ・ja.wikipedia.org トリセツ (曲)：西野カナの27枚目のシングル。2015年9月9日にマキシシングル・デジタル・ダウンロードで発売（SME Records）。
//     映画『ヒロイン失格』の主題歌。曲名は女性への取扱説明書の意味で、本人は「男性になかなか理解してもらえない女性の内面、乙女心を
//     『取扱説明書』になぞらえて描いた曲」と述べている。オリコン週間6位。2015年の第66回NHK紅白歌合戦で歌唱。
//     現在では Dear Bride とともに結婚式の定番ソングとなっている
// 物語：曲が描く状況（恋人に、わかってほしい自分の内面を伝える女性）を、彼女が手作りの冊子を渡すふたりの話として自分の言葉で作り直したもの
//   （公園・カフェ・部屋・駅の場面は創作）。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で j-lyric.net の歌詞と見比べる）。
//   音源・ジャケット・MV の映像や設定・歌手の見た目は使わない。人は汎用の3D
// 構成（ヒント6段）：1 恋人になって半年、彼女から一冊の冊子・ページをめくると、彼女のことがびっしり → 2 主人公は、恋をしている女の子・自分の面倒くささは、わかっている
//   → 3 夜のカフェ、ふたりの間に沈黙・言ってほしいことほど、口に出せない → 4 朝、いつもとちがう色を身につける・それでも、この人と並んで歩きたい
//   → 5 2015年発売、恋愛映画の主題歌・紅白でも歌われ、再生は1億回超え → 6 決め手：タイトルは、家電についてくる冊子の略・カタカナ4文字、結婚式の定番曲
const S = quizStage({ bg: '#1e2234', floor: '#3a3e48', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(23510);

const HER = { skin: '#f6d6bc', hair: '#5a3424', shirt: '#f2a0b0', pants: '#f4ece0', long: true, skirt: true };
const HIM = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#4a6a9a', pants: '#2a2e3a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sitP(p, y = -0.38) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 文字のない、手作りの小さな冊子（ピンクの表紙・ハートのシール）
function booklet() { const g = new THREE.Group(); const cv = box(0.34, 0.46, 0.04, mat('#f8b8c8')); g.add(cv); const pg = box(0.32, 0.44, 0.03, mat('#fffaf0')); pg.position.set(0.01, 0, -0.03); g.add(pg);
  const h = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), mat('#e24050')); h.position.set(0, 0.06, 0.021); g.add(h); const st = box(0.36, 0.03, 0.05, mat('#e8c060')); st.position.y = -0.17; g.add(st); return g; }
function treeAt(x, z, h = 3) { const g = new THREE.Group(); const tr = box(0.24, h * 0.45, 0.24, mat('#5a4030')); tr.position.y = h * 0.22; g.add(tr);
  const c = new THREE.Mesh(new THREE.SphereGeometry(h * 0.32, 10, 8), mat(['#6aa86a', '#5a9a5a', '#7ab87a'][Math.floor(R() * 3)])); c.position.y = h * 0.6; g.add(c); g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 昼の公園のベンチ（x=20）。彼女が両手で、ピンクの小さな冊子を差し出す → 彼がページをめくると、手書きの行がびっしり ----------
const AX = 20;
{ const g = box(40, 0.04, 40, mat('#8ab86a')); g.position.set(AX, 0.02, -10); qs.add(g); const path = box(40, 0.03, 3, mat('#d8c8a8')); path.position.set(AX, 0.035, -2); qs.add(path);
  const seat = box(2.2, 0.1, 0.6, mat('#a86a3a')); seat.position.set(AX, 0.5, -4); qs.add(seat); const back = box(2.2, 0.5, 0.08, mat('#a86a3a')); back.position.set(AX, 0.85, -4.3); qs.add(back);
  for (const s of [-1, 1]) { const l = box(0.08, 0.5, 0.5, mat('#3a3a3a')); l.position.set(AX + s * 1.0, 0.25, -4); qs.add(l); }
  for (let i = 0; i < 7; i++) treeAt(AX - 9 + i * 3, -10 - (i % 2) * 3, 3 + R()); }
const HER1 = person(HER, AX + 0.45, -4.0, -0.35); sitP(HER1, -0.36);
const HIM1 = person(HIM, AX - 0.45, -4.0, 0.35); sitP(HIM1, -0.36);
const BOOK1 = booklet(); qs.add(BOOK1);
const OPEN1 = new THREE.Group(); { for (const s of [-1, 1]) { const pg = box(0.4, 0.52, 0.02, mat('#fffaf0')); pg.position.x = s * 0.21; pg.rotation.y = -s * 0.18; OPEN1.add(pg);
    for (let r = 0; r < 9; r++) { const ln = box(0.3 - (r % 3) * 0.04, 0.018, 0.005, mat(r % 4 === 0 ? '#e24050' : '#5a5a6a')); ln.position.set(s * 0.21 - 0.01, 0.2 - r * 0.048, 0.015); ln.rotation.y = -s * 0.18; OPEN1.add(ln); } } } qs.add(OPEN1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tGift = tag('恋人になって半年、彼女から一冊の冊子', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tGift);
const tPages = tag('ページをめくると、彼女のことがびっしり', { size: 34, w: 1020, bg: SONG_GREEN, sx: 2.2 }); qs.add(tPages);

// ---------- 2段目. 夜の部屋（x=100）。机でペンを走らせる彼女 → 鏡の前で、ほおをふくらませる彼女と、ゆれる「もやもや」 ----------
const BX = 100;
room(BX, 9, 7, '#e8d8d8', '#8a6a5a', -5);
{ const dk = box(2.2, 0.08, 1.0, mat('#c8a070')); dk.position.set(BX - 1.2, 0.8, -4.2); qs.add(dk); for (const a of [-1, 1]) { const l = box(0.08, 0.8, 0.9, mat('#a88050')); l.position.set(BX - 1.2 + a * 1.0, 0.4, -4.2); qs.add(l); }
  const lamp = box(0.24, 0.4, 0.24, gl('#ffe0a0')); lamp.position.set(BX - 2.0, 1.04, -4.4); qs.add(lamp);
  for (let i = 0; i < 4; i++) { const pp = box(0.3, 0.02, 0.4, mat('#fffaf0')); pp.position.set(BX - 1.6 + i * 0.25, 0.85 + i * 0.01, -4.1); pp.rotation.y = (R() - 0.5) * 0.5; qs.add(pp); }
  const mir = box(1.2, 1.8, 0.06, gl('#c8d8e8')); mir.position.set(BX + 2.2, 1.6, -4.85); qs.add(mir); const fr = box(1.36, 1.96, 0.04, mat('#e8c8a0')); fr.position.set(BX + 2.2, 1.6, -4.9); qs.add(fr); }
const HER2 = person(HER, BX - 1.2, -3.4, Math.PI); sitP(HER2, -0.3);
const HER2B = person(HER, BX + 2.2, -3.4, -0.35);
const L2 = new THREE.PointLight('#ffd890', 2.4, 6); L2.position.set(BX - 1.8, 1.6, -3.6); qs.add(L2);
const MOYA2 = tag('もやもや', { size: 50, w: 300, h: 120, bg: 'rgba(255,255,255,.92)', color: '#5a5a6a', sx: 0.72 }); qs.add(MOYA2);
const tHer = tag('主人公は、恋をしている女の子', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tHer);
const tSelf = tag('自分の面倒くささは、わかっている', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tSelf);

// ---------- 3段目. 夜のカフェ（x=180）。向かい合うふたり、カップから湯気、目をそらす彼女 → 窓ガラスに映る、口を結んだ彼女の横顔 ----------
const CX = 180;
room(CX, 10, 8, '#5a4a40', '#3a2e28', -5.4);
{ const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 20), mat('#c8a070')); tb.position.set(CX, 0.78, -2.6); qs.add(tb); const leg = box(0.1, 0.76, 0.1, mat('#3a3a3a')); leg.position.set(CX, 0.38, -2.6); qs.add(leg);
  for (let i = 0; i < 3; i++) { const w = box(2.4, 2.2, 0.04, gl('#1a2440')); w.position.set(CX - 3 + i * 3, 2.2, -5.28); qs.add(w); }
  for (let i = 0; i < 5; i++) { const lp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), gl('#ffd890')); lp.position.set(CX - 4 + i * 2, 3.4, -3); qs.add(lp); }
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.12, 12), mat('#ffffff')); c.position.set(CX + s * 0.25, 0.87, -2.6); qs.add(c); } }
const HER3 = person(HER, CX + 0.95, -2.6, -Math.PI / 2); sitP(HER3, -0.3);
const HIM3 = person(HIM, CX - 0.95, -2.6, Math.PI / 2); sitP(HIM3, -0.3);
const STEAM3 = [0, 1, 2, 3].map(i => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), gl('#ffffff', 0.5)); s.userData.p = i / 4; qs.add(s); return s; });
const L3 = new THREE.PointLight('#ffc880', 3, 7); L3.position.set(CX, 2.4, -2.2); qs.add(L3);
const SIL3 = tag('………', { size: 50, w: 280, h: 110, bg: 'rgba(20,22,28,.85)', color: '#ffffff', sx: 0.66 }); qs.add(SIL3);
const tCafe = tag('夜のカフェ、ふたりの間に沈黙', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCafe);
const tWish = tag('言ってほしいことほど、口に出せない', { size: 36, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tWish);

// ---------- 4段目. 朝の玄関（x=260）。新しい色のスカーフを巻いた彼女が、ちらっと彼を見る → 夕方の川ぞいの道、並んで歩くふたり ----------
const DX = 260;
room(DX, 8, 7, '#f0e8dc', '#b8a080', -5);
{ const dr = box(1.2, 2.4, 0.06, mat('#8a6a4a')); dr.position.set(DX + 2.2, 1.2, -4.9); qs.add(dr); const sh = box(1.6, 0.5, 0.4, mat('#c8b090')); sh.position.set(DX - 2.4, 0.25, -4.6); qs.add(sh);
  const fl = box(0.3, 0.5, 0.3, mat('#e8e4dc')); fl.position.set(DX - 2.4, 0.75, -4.6); qs.add(fl); const fw = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat('#f8c8d8')); fw.position.set(DX - 2.4, 1.1, -4.6); qs.add(fw); }
const HER4 = person(HER, DX + 0.5, -3.0, -0.5);
const SCARF4 = box(0.56, 0.12, 0.36, mat('#e6b450')); SCARF4.position.set(0, 1.46, 0); HER4.add(SCARF4);
const HIM4 = person(HIM, DX - 0.8, -2.6, 0.7);
const GLANCE4 = tag('ちらっ', { size: 50, w: 240, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.56 }); qs.add(GLANCE4);
const RVX = DX + 30;
{ const g = box(40, 0.04, 30, mat('#7aa85a')); g.position.set(RVX, 0.02, -8); qs.add(g); const rv = box(40, 0.05, 6, mat('#5a8ab8')); rv.position.set(RVX, 0.04, -9); qs.add(rv);
  const road = box(40, 0.06, 2.4, mat('#d8c8a8')); road.position.set(RVX, 0.05, -4.6); qs.add(road);
  for (let i = 0; i < 8; i++) treeAt(RVX - 14 + i * 4, -2.2, 2.6 + R()); for (let i = 0; i < 6; i++) { const b = box(4, 4 + R() * 6, 4, mat(['#c8b8a8', '#a8a0b0'][i % 2])); b.position.set(RVX - 12 + i * 5, 3, -18); qs.add(b); } }
const PAIR4 = [person(HER, RVX, -4.6, Math.PI / 2), person(HIM, RVX, -4.15, Math.PI / 2)];
const tNotice = tag('朝、いつもとちがう色を身につける', { size: 38, w: 1000, bg: '#14161c', sx: 2.1 }); qs.add(tNotice);
const tWalk = tag('それでも、この人と並んで歩きたい', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tWalk);

// ---------- 5段目. 暗い部屋（x=340）。回る無地のディスクと音のバー、金色の年号 → 1億回の札 ----------
const EX = 340;
{ const fl = box(10, 0.04, 8, mat('#1e2230')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 6, 0.2, mat('#161a26')); wl.position.set(EX, 3, -5.4); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const N15 = tag('2015', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N15);
const N1 = tag('1億回', { size: 100, w: 440, h: 170, bg: SONG_GREEN, color: '#ffffff', sx: 1.45 }); qs.add(N1);
const t2015 = tag('2015年発売、恋愛映画の主題歌', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(t2015);
const tRecord = tag('紅白でも歌われ、再生は1億回超え', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tRecord);

// ---------- 6段目. 決め手（x=420）。新しい白い家電の箱から、薄い冊子が出てくる → 白い花のアーチの下、拍手に包まれるふたり ----------
const FX = 420;
room(FX, 9, 7, '#e8e4dc', '#a89a88', -5);
const APP6 = new THREE.Group(); { const b = box(1.4, 1.0, 1.0, mat('#c89a6a')); b.position.y = 0.5; APP6.add(b); const fl = box(1.42, 0.06, 0.5, mat('#b88a5a')); fl.position.set(0, 1.03, 0.24); fl.rotation.x = -0.9; APP6.add(fl);
  const mw = box(1.0, 0.6, 0.7, mat('#f4f4f4')); mw.position.y = 0.9; APP6.add(mw); const dr = box(0.6, 0.44, 0.02, gl('#2a2e3a')); dr.position.set(-0.12, 0.9, 0.36); APP6.add(dr); const kb = box(0.18, 0.44, 0.02, mat('#c8c8d0')); kb.position.set(0.36, 0.9, 0.36); APP6.add(kb); }
APP6.position.set(FX, 0, -3.4); qs.add(APP6);
const MAN6 = new THREE.Group(); { const c = box(0.36, 0.5, 0.03, mat('#f4f4f8')); MAN6.add(c); const st = box(0.36, 0.08, 0.035, mat('#4a7ab8')); st.position.y = 0.16; MAN6.add(st); for (let r = 0; r < 4; r++) { const ln = box(0.24, 0.02, 0.035, mat('#9aa0aa')); ln.position.y = 0.02 - r * 0.06; MAN6.add(ln); } } qs.add(MAN6);
const WEDX = FX + 30;
{ const g = box(30, 0.04, 20, mat('#e8e0d4')); g.position.set(WEDX, 0.02, -6); qs.add(g); const aisle = box(1.6, 0.03, 12, mat('#f4f0f4')); aisle.position.set(WEDX, 0.04, -4); qs.add(aisle);
  for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI; const f = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat(i % 2 ? '#ffffff' : '#f8d8e0')); f.position.set(WEDX + Math.cos(a) * 1.6, Math.sin(a) * 2.8, -6); qs.add(f); }
  for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { const b = box(2.2, 0.4, 0.5, mat('#f4f0ea')); b.position.set(WEDX + s * 2.2, 0.45, -3 + r * 1.4); qs.add(b); } }
const BRIDE6 = person({ ...HER, shirt: '#ffffff', pants: '#ffffff' }, WEDX + 0.35, -6, 0); const GROOM6 = person({ ...HIM, shirt: '#2a2e3a', pants: '#2a2e3a', tie: true }, WEDX - 0.35, -6, 0);
const GUESTS6 = []; for (let r = 0; r < 2; r++) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const p = person({ skin: ['#f0c8a8', '#e8c0a0'][k], hair: '#2a2018', shirt: ['#8a7ab8', '#6aa8a0', '#e8a07a', '#5a6a8a'][(r + k) % 4], pants: '#3a3a44', long: k === 1 }, WEDX + s * (1.6 + k * 1.0), -2.2 + r * 1.4, Math.PI); p.userData.ph = R() * 6; GUESTS6.push(p); }
const PETALS6 = []; for (let i = 0; i < 40; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.06), new THREE.MeshBasicMaterial({ color: ['#f8c8d8', '#ffffff', '#ffe0a0'][i % 3], side: THREE.DoubleSide })); p.userData = { x: WEDX + (R() - 0.5) * 4, z: -6 + R() * 3, p: R() }; qs.add(p); PETALS6.push(p); }
const tAbbr = tag('タイトルは、家電についてくる冊子の略', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tAbbr);
const tWed = tag('カタカナ4文字、結婚式の定番曲', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tWed);

// ---------- shots ----------
const ALL = [tGift, tPages, tHer, tSelf, tCafe, tWish, tNotice, tWalk, t2015, tRecord, tAbbr, tWed, Q1, MOYA2, SIL3, GLANCE4, N15, N1];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotPark(t, quiz = 0) { // 1段目 0〜9：恋人になって半年、彼女から一冊の冊子。ページをめくると、彼女のことがびっしり（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -4); S.hemi.intensity = 1.3; S.key.intensity = 1.2; qs.background.set('#a8d0f0'); qs.fog.color.set('#a8d0f0');
  const k = quiz ? 3.0 : t;
  HER1.userData.arms.forEach(a => { a.rotation.x = -1.3; a.rotation.z = 0; }); HER1.userData.head.rotation.x = 0.15;
  HIM1.userData.head.rotation.y = -0.2;
  if (k < 4.4) { OPEN1.visible = false; BOOK1.visible = true; const u = ease(clamp(k / 1.4)); BOOK1.position.set(AX + lerp(0.35, 0.05, u), 0.95, -3.5); BOOK1.rotation.set(-0.2, -0.3, 0);
    HIM1.userData.arms.forEach(a => a.rotation.x = -0.4);
    const v = ease(clamp(k / 4.4)); look(AX + lerp(0.5, 0.3, v), lerp(1.6, 1.55, v), lerp(0.6, 0.1, v), AX, 0.95, -3.8, 56);
    pin(Q1, 0.74, 3.4, -0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.4; BOOK1.visible = false; OPEN1.visible = true; OPEN1.position.set(AX - 0.3, 1.0, -3.45); OPEN1.rotation.set(-0.6, 0.25, 0);
    HIM1.userData.arms.forEach(a => a.rotation.x = -1.2); HIM1.userData.head.rotation.x = 0.4;
    const v = ease(clamp(c / 4.6)); look(AX + lerp(-0.6, -0.5, v), lerp(1.9, 1.8, v), lerp(-2.6, -2.8, v), AX - 0.3, 1.0, -3.5, 50); if (quiz) { pin(Q1, 0.74, 3.4, -0.7); Q1.userData.pop(1); } }
  pin(tGift, 1.05); pin(tPages, 1.05);
  if (!quiz) { tGift.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tGift.visible = false; tPages.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、恋をしている女の子。自分の面倒くささは、わかっている
  base(); lift(0); S.aim(BX, -3);
  if (t < 4.3) { S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.75, '#06080e');
    HER2.userData.arms[1].rotation.x = -1.2 - Math.sin(t * 8) * 0.08; HER2.userData.head.rotation.x = 0.35;
    const u = ease(t / 4.3); look(BX - 1.2 + lerp(2.0, 1.8, u), lerp(1.7, 1.65, u), lerp(-2.9, -3.0, u), BX - 1.3, 1.0, -3.9, 56); }
  else { const c = t - 4.3; S.hemi.intensity = 1.0; S.key.intensity = 0.8;
    HER2B.userData.arms.forEach((a, i) => { a.rotation.x = -0.4; a.rotation.z = (i ? -1 : 1) * 0.5; }); HER2B.userData.head.rotation.z = Math.sin(c * 2) * 0.12;
    MOYA2.position.set(BX + 2.55 + Math.sin(c * 2) * 0.05, 2.0, -3.2); MOYA2.userData.pop((c - 0.6) / 0.3);
    const v = ease(clamp(c / 3.7)); look(BX + 2.2 + lerp(-0.9, -0.7, v), lerp(1.8, 1.75, v), lerp(-0.8, -1.1, v), BX + 2.2, 1.6, -3.6, 56); }
  pin(tHer, 1.05); pin(tSelf, 1.05);
  tHer.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHer.visible = false; tSelf.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCafe(t) { // 3段目 17〜25：夜のカフェ、ふたりの間に沈黙。言ってほしいことほど、口に出せない
  base(); lift(0); S.aim(CX, -3); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.7, '#0a0806');
  STEAM3.forEach((s, i) => { const u = (t * 0.35 + s.userData.p) % 1; s.position.set(CX + (i % 2 ? 0.25 : -0.25) + Math.sin(u * 6) * 0.03, 0.95 + u * 0.5, -2.6); s.scale.setScalar(1 + u); });
  HER3.userData.head.rotation.y = 0.5; HER3.userData.head.rotation.x = 0.2; HIM3.userData.head.rotation.x = 0.1; HER3.userData.arms.forEach(a => a.rotation.x = -0.9); HIM3.userData.arms.forEach(a => a.rotation.x = -0.9);
  if (t < 4.3) { SIL3.position.set(CX, 2.15, -2.6); SIL3.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(CX + lerp(0.2, 0.1, u), lerp(2.0, 1.9, u), lerp(0.6, 0.0, u), CX, 1.1, -2.6, 56); }
  else { const c = t - 4.3; const v = ease(clamp(c / 3.7)); look(CX + 0.95 + lerp(-0.2, -0.15, v), lerp(1.55, 1.5, v), lerp(-1.0, -1.25, v), CX + 0.95, 1.4, -2.75, 46);
    HER3.userData.head.rotation.y = lerp(0.5, 0.9, v); }
  pin(tCafe, 1.05); pin(tWish, 1.05);
  tCafe.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCafe.visible = false; tWish.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWalk(t) { // 4段目 25〜33：朝、いつもとちがう色を身につける。それでも、この人と並んで歩きたい
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    HER4.userData.head.rotation.y = t > 1.2 ? 0.6 : 0; HER4.userData.arms[1].rotation.x = -0.9; HIM4.userData.head.rotation.x = 0.3; HIM4.userData.arms[0].rotation.x = -0.8;
    GLANCE4.position.set(DX + 0.6, 2.45, -3.0); GLANCE4.userData.pop((t - 1.4) / 0.3);
    const u = ease(t / 4.3); look(DX + lerp(0.6, 0.4, u), lerp(1.9, 1.85, u), lerp(1.4, 0.8, u), DX, 1.3, -2.8, 58); }
  else { const c = t - 4.3; S.aim(RVX, -5); S.hemi.intensity = 1.0; S.key.intensity = 0.9; qs.background.set('#f0b880'); qs.fog.color.set('#f0b880');
    PAIR4.forEach((p, i) => { p.position.x = RVX - 2 + c * 0.9; poseWalk(p, c * 5 + i * 0.3, 0.6); });
    PAIR4[0].userData.arms[1].rotation.x = 0; PAIR4[1].userData.arms[0].rotation.x = 0; PAIR4[0].userData.head.rotation.y = 0.3;
    const v = ease(clamp(c / 3.7)); const px = RVX - 2 + c * 0.9; look(px + 2.6, lerp(1.7, 1.6, v), lerp(-1.4, -1.6, v), px, 1.1, -4.4, 56); }
  pin(tNotice, 1.05); pin(tWalk, 1.05);
  tNotice.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNotice.visible = false; tWalk.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2015年発売、恋愛映画の主題歌。紅白でも歌われ、再生は1億回超え
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#04060c');
  DISC.rotation.z = -t * 2.2; BARS.userData.update(t);
  N15.position.set(EX, 2.2, -2.2); N15.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N15.visible = false;
  N1.position.set(EX, 2.2, -2.2); N1.userData.pop((t - 4.8) / 0.3);
  const u = ease(clamp(t / 9)); look(EX + lerp(0.3, 0.1, u), lerp(1.7, 1.75, u), lerp(1.8, 1.2, u), EX, 1.6, -2.4, 58);
  pin(t2015, 1.05); pin(tRecord, 1.05);
  t2015.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2015.visible = false; tRecord.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：タイトルは、家電についてくる冊子の略。カタカナ4文字、結婚式の定番曲
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    const u = ease(clamp((t - 0.4) / 1.6)); MAN6.position.set(FX + 0.3, 1.25 + u * 0.75, -3.15); MAN6.rotation.set(-0.15, -0.2, Math.sin(t * 2) * 0.05);
    const v = ease(t / 3.4); look(FX + lerp(0.8, 0.6, v), lerp(1.9, 1.85, v), lerp(-0.6, -1.0, v), FX + 0.1, 1.45, -3.3, 54); }
  else { const c = t - 3.4; S.aim(WEDX, -5); S.hemi.intensity = 1.3; S.key.intensity = 1.1; qs.background.set('#f4e8e0'); qs.fog.color.set('#f4e8e0');
    GUESTS6.forEach(p => { const a = Math.abs(Math.sin(c * 9 + p.userData.ph)); p.userData.arms.forEach((ar, i) => { ar.rotation.x = -1.3; ar.rotation.z = (i ? 1 : -1) * (0.2 + a * 0.25); }); });
    BRIDE6.userData.arms[0].rotation.x = -0.5; GROOM6.userData.arms[1].rotation.x = -0.5;
    PETALS6.forEach(p => { const u = (c * 0.25 + p.userData.p) % 1; p.position.set(p.userData.x + Math.sin(u * 9 + p.userData.p * 6) * 0.2, 3.6 * (1 - u), p.userData.z); p.rotation.set(u * 9, u * 7, 0); });
    const v = ease(clamp(c / 3.6)); look(WEDX + lerp(0.6, 0.3, v), lerp(2.1, 2.0, v), lerp(1.4, 0.6, v), WEDX, 1.4, -5.6, 60); }
  pin(tAbbr, 1.05); pin(tWed, 1.05);
  if (!late) tAbbr.userData.pop((t - 0.3) / 0.35); else tWed.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（公園のベンチに戻る）
  shotPark(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotPark(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotCafe },
  { a: 25, b: 33, f: shotWalk },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '恋人になって半年、<br>彼女から一冊の冊子。'],
  [4.6, 9.0, 'ページをめくると、<br>彼女のことがびっしり。'],
  [9.2, 13.2, '主人公は、<br>恋をしている女の子。'],
  [13.2, 17.0, '自分の面倒くささは、<br>わかっている。'],
  [17.2, 21.0, '夜のカフェ、<br>ふたりの間に沈黙。'],
  [21.0, 25.0, '言ってほしいことほど、<br>口に出せない。'],
  [25.2, 29.0, '朝、いつもとちがう色を<br>身につける。'],
  [29.0, 33.0, 'それでも、この人と<br>並んで歩きたい。'],
  [33.2, 37.4, '2015年発売、<br>恋愛映画の主題歌。'],
  [37.4, 41.8, '紅白でも歌われ、<br>再生は1億回超え。'],
  [42.2, 45.6, 'タイトルは、家電に<br>ついてくる冊子の略。'],
  [45.6, 49.0, 'カタカナ4文字、<br>結婚式の定番曲。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>西野カナの、トリセツ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q235', v2: true, answer: 'トリセツ', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'hopeful', seed: 23510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.2, 'whoosh'], [2.6, 'bubble'], [4.4, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.0, 'bubble', 0.4], [17.0, 'whoosh'], [18.2, 'drone', 0.3], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.6, 'bubble', 0.4], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [45.8, 'bubble', 0.4], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'トリセツ': 'トリセツ', '西野カナ': 'にしのカナ', '恋人になって半年': 'こいびとになってはんとし', '彼女から': 'かのじょから', '一冊の冊子': 'いっさつのさっし', 'めくる': 'めくる', '彼女のこと': 'かのじょのこと', '主人公': 'しゅじんこう', '恋をしている': 'こいをしている', '女の子': 'おんなのこ', '自分の面倒くささ': 'じぶんのめんどうくささ', '夜のカフェ': 'よるのカフェ', 'ふたりの間に沈黙': 'ふたりのあいだに、ちんもく', '言ってほしいこと': 'いってほしいこと', '口に出せない': 'くちにだせない', 'いつもとちがう色': 'いつもとちがういろ', '身につける': 'みにつける', 'この人と': 'このひとと', '並んで歩きたい': 'ならんであるきたい', '2015年発売': 'にせんじゅうごねんはつばい', '恋愛映画の主題歌': 'れんあいえいがのしゅだいか', '紅白でも歌われ': 'こうはくでもうたわれ', '再生は1億回超え': 'さいせいは、いちおくかいごえ', 'タイトル': 'タイトル', '家電に': 'かでんに', '冊子の略': 'さっしのりゃく', 'カタカナ4文字': 'カタカナよもじ', '結婚式の定番曲': 'けっこんしきの、ていばんきょく', 'この曲': 'このきょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n恋人になって半年、彼女から一冊の冊子。ページをめくると、彼女のことがびっしり。主人公は、恋をしている女の子。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。正解は動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', 'ラブソング'],
  },
});
applyQuizCards({ answer: 'トリセツ', info: '西野カナ｜2015年', answerSize: 150, kind: '曲' });
