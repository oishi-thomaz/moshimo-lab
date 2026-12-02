import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #177 虹（曲・菅田将暉・2020年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/02）：
//   ・日本レコード協会のストリーミング認定 トリプル・プラチナ（3億回以上。2023年10月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「虹」、トラック・菅田 将暉・配信開始 2020-11-10）
//   ・ソニーミュージック公式 sonymusic.co.jp/artist/masakisuda/info/522712 ：新曲「虹」が映画『STAND BY ME ドラえもん 2』主題歌に決定！11/25にリリース！
//     sonymusic.co.jp/artist/masakisuda/info/524266 ：「虹」本日リリース！
//   ・ja.wikipedia.org 虹 (菅田将暉の曲) ：2020年11月10日先行配信、11月25日 CD 発売。菅田将暉の5枚目のシングル。作詞・作曲 石崎ひゅーい。
//     映画『STAND BY ME ドラえもん 2』（2020年11月公開）の主題歌
//   ・UtaTen の解説 utaten.com/specialArticle/index/5892 ：結婚を控えた、気が弱くて涙もろい男性が相手に向けたウェディングソング。
//     弱い自分を支えてくれた相手への感謝と、いいときも悪いときもそばにいるという誓い
// 物語：曲が描く状況（気が弱く涙もろい男が、支えてくれた相手と結婚する。ふつうの毎日の幸せと、式の日にうまく言えない感謝）を、
//   式の前の夜にスピーチを書けない青年の話として自分の言葉で作り直したもの（視点・場面・順番は創作）。
//   歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、重なる言葉が曲名と文法の切れ端だけなのを確かめた）。
//   音源・ジャケット・MV の映像や設定（夫婦の出産など）・歌手の見た目・映画やアニメの絵とキャラクターは使わない。人は汎用の3D。虹は6段目まで見せない
// 構成（ヒント6段）：1 式の前の夜、男はずっと泣いている・スピーチの紙は、まだ白いまま → 2 主人公は、気が弱くて涙もろい青年・つまずくたび、彼女が手をさしのべた
//   → 3 ふたりで暮らす、小さな部屋・なんでもない朝が、宝物だった → 4 式の日、親と友だちの前で・お礼を言おうとして、声がつまる
//   → 5 2020年発売、俳優としても人気の歌手のシングル・国民的アニメの映画の主題歌、再生は3億回をこえた → 6 決め手：雨のあとの空にかかる、7色のアーチ・タイトルは、漢字1文字
const S = quizStage({ bg: '#1a2034', floor: '#3a3a40', fogNear: 30, fogFar: 130 });
const qs = S.scene;
const R = rng(17710);

const MAN = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#e8e4da', pants: '#3a3e4a' };
const GROOM = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#2a2e3a', pants: '#2a2e3a', tie: true };
const HER = { skin: '#f4d3b5', hair: '#4a3020', shirt: '#e8a8a0', pants: '#5a6a8a', long: true, skirt: true };
const BRIDE = { skin: '#f4d3b5', hair: '#4a3020', shirt: '#fbfaf6', pants: '#fbfaf6', long: true, skirt: true };
const GUESTS = [{ skin: '#e0b08a', hair: '#8a8a8a', shirt: '#3a3a44', pants: '#2a2a30' }, { skin: '#f1c9a5', hair: '#5a4030', shirt: '#b8708a', pants: '#3a3a44', long: true, skirt: true }, { skin: '#e8b98f', hair: '#1a1a22', shirt: '#4a5a7a', pants: '#2a2e3a' }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#8aa070', pants: '#3a3a44', long: true, skirt: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, -d / 2 + 2); qs.add(fl); const wl = box(w, 6, 0.2, mat(wall)); wl.position.set(x, 3, -d + 2); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 6, d, mat(wall)); sw.position.set(x + s * w / 2, 3, -d / 2 + 2); qs.add(sw); } const ce = box(w, 0.2, d, mat('#141418')); ce.position.set(x, 4.2, -d / 2 + 2); qs.add(ce); }
const TEARS = []; for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), gl('#9ad8ff')); d.visible = false; qs.add(d); TEARS.push(d); }
function tears(p, t, on = true) { p.updateMatrixWorld(); TEARS.forEach((d, i) => { d.visible = on; if (!on) return; const k = (t * 0.9 + i / 6) % 1; const s = i % 2 ? 1 : -1; p.userData.head.localToWorld(d.position.set(s * 0.085, 0.2 - k * 0.3, 0.21)); }); }

// ---------- 1段目. 夜の部屋（x=20）。机でうつむく男、白い紙と、止まったペン ----------
const AX = 20;
room(AX, 7, 6, '#2a3044', '#4a3a30');
const DESK1 = box(1.8, 0.1, 0.9, mat('#8a6a4a')); DESK1.position.set(AX, 0.78, -1.8); qs.add(DESK1);
for (const sx of [-1, 1]) { const lg = box(0.08, 0.75, 0.8, mat('#6a5038')); lg.position.set(AX + sx * 0.82, 0.38, -1.8); qs.add(lg); }
const PAPER1 = box(0.42, 0.01, 0.56, mat('#fbfaf6')); PAPER1.position.set(AX - 0.1, 0.84, -1.6); qs.add(PAPER1);
const PEN1 = box(0.03, 0.03, 0.3, mat('#2a2a30')); PEN1.position.set(AX + 0.22, 0.85, -1.5); PEN1.rotation.y = 0.5; qs.add(PEN1);
const LAMP1 = new THREE.PointLight('#ffd8a0', 3, 5); LAMP1.position.set(AX + 0.5, 1.8, -1.6); qs.add(LAMP1);
{ const lp = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.25, 12, 1, true), mat('#d8c8a0')); lp.position.set(AX + 0.6, 1.5, -2.0); qs.add(lp); const ls = box(0.03, 0.7, 0.03, mat('#5a5a60')); ls.position.set(AX + 0.6, 1.15, -2.0); qs.add(ls); }
const SUIT1 = new THREE.Group(); { const s = box(0.6, 0.9, 0.08, mat('#2a2e3a')); SUIT1.add(s); const h = box(0.5, 0.04, 0.04, mat('#8a8a8a')); h.position.y = 0.48; SUIT1.add(h); } SUIT1.position.set(AX + 2.6, 2.2, -3.8); qs.add(SUIT1);
const MAN1 = person(MAN, AX, -1.0, Math.PI); sit(MAN1); { const ch = box(0.6, 0.5, 0.6, mat('#5a4a3a')); ch.position.set(AX, 0.25, -0.95); qs.add(ch); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCry = tag('式の前の夜、男はずっと泣いている', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCry);
const tWhite = tag('スピーチの紙は、まだ白いまま', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(tWhite);

// ---------- 2段目. 昼の公園の道（x=70）。つまずいて転ぶ青年、手をさしのべる彼女 ----------
const BX = 70;
{ const fl = box(30, 0.04, 30, mat('#7aa060')); fl.position.set(BX, 0.02, -8); qs.add(fl); const path = box(3, 0.05, 30, mat('#d8c8a0')); path.position.set(BX, 0.04, -8); qs.add(path);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ color: '#a8d0f0', fog: false })); sky.position.set(BX, 12, -40); qs.add(sky);
  for (let i = 0; i < 8; i++) { const tr = new THREE.Group(); const tk = box(0.3, 1.6, 0.3, mat('#6a4a30')); tk.position.y = 0.8; tr.add(tk); const lf = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), mat('#4a8a4a')); lf.position.y = 2.2; tr.add(lf); tr.position.set(BX + (i % 2 ? 3.4 : -3.4), 0, -2 - Math.floor(i / 2) * 4); qs.add(tr); } }
const MAN2 = person(MAN, BX - 0.3, -2.5, 0);
const HER2 = person(HER, BX + 0.6, -3.6, -0.5);
const tWeak = tag('主人公は、気が弱くて涙もろい青年', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tWeak);
const tHand = tag('つまずくたび、彼女が手をさしのべた', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tHand);

// ---------- 3段目. 朝の小さな部屋（x=120）。テーブルにふたり分の朝ごはん、窓辺に鉢植え ----------
const CX = 120;
room(CX, 7, 6, '#e8dcc8', '#b89a78');
{ const win = box(2.4, 1.6, 0.05, gl('#cfe8ff')); win.position.set(CX + 1.2, 2.2, -3.88); qs.add(win); const sun = new THREE.PointLight('#fff0c8', 3, 8); sun.position.set(CX + 1.2, 2.4, -2.8); qs.add(sun);
  const sill = box(2.6, 0.08, 0.3, mat('#f4f0e8')); sill.position.set(CX + 1.2, 1.38, -3.75); qs.add(sill);
  for (let i = 0; i < 3; i++) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.2, 10), mat('#c86a4a')); pot.position.set(CX + 0.5 + i * 0.7, 1.52, -3.72); qs.add(pot); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat('#5aa04a')); lf.position.set(CX + 0.5 + i * 0.7, 1.75, -3.72); qs.add(lf); } }
const TABLE3 = box(1.4, 0.08, 0.9, mat('#f0e6d4')); TABLE3.position.set(CX, 0.75, -1.8); qs.add(TABLE3);
{ const lg = box(0.1, 0.72, 0.1, mat('#a88a6a')); lg.position.set(CX, 0.37, -1.8); qs.add(lg);
  for (const sx of [-1, 1]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.03, 16), mat('#ffffff')); pl.position.set(CX + sx * 0.4, 0.81, -1.8); qs.add(pl); const eg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), mat('#f4c040')); eg.position.set(CX + sx * 0.4, 0.83, -1.8); qs.add(eg);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 10), mat(sx < 0 ? '#5a8ac8' : '#e88a8a')); cup.position.set(CX + sx * 0.4, 0.86, -2.1); qs.add(cup); } }
const MAN3 = person(MAN, CX - 0.95, -1.8, Math.PI / 2); sit(MAN3);
const HER3 = person(HER, CX + 0.95, -1.8, -Math.PI / 2); sit(HER3);
const tRoom = tag('ふたりで暮らす、小さな部屋', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tRoom);
const tMorning = tag('なんでもない朝が、宝物だった', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(tMorning);

// ---------- 4段目. 式場（x=170）。白い花のアーチ、マイクの前の新郎、となりの新婦、客席の親と友だち ----------
const DX = 170;
room(DX, 12, 10, '#f0e8dc', '#c8b8a0');
{ const arch = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.12, 8, 24, Math.PI), mat('#fbfaf6')); arch.position.set(DX, 1.4, -7.4); qs.add(arch);
  for (let i = 0; i < 12; i++) { const a = i / 11 * Math.PI; const f = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mat(i % 2 ? '#ffffff' : '#f4c8d0')); f.position.set(DX + Math.cos(a) * 1.5, 1.4 + Math.sin(a) * 1.5, -7.3); qs.add(f); }
  for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.06, 20), mat('#ffffff')); tb.position.set(DX + sx * 2.6, 0.75, -4.6 + i * 1.9); qs.add(tb); } }
const MIC4 = new THREE.Group(); { const st = box(0.03, 1.3, 0.03, mat('#2a2a30')); st.position.y = 0.65; MIC4.add(st); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#3a3a40')); hd.position.y = 1.35; MIC4.add(hd); } MIC4.position.set(DX - 0.3, 0, -6.2); qs.add(MIC4);
const GROOM4 = person(GROOM, DX - 0.3, -6.7, 0);
const BRIDE4 = person(BRIDE, DX + 0.5, -6.8, -0.15);
const GUEST4 = []; for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) { const g = person(GUESTS[(i * 2 + (sx > 0)) % 4], DX + sx * 2.6 + (sx > 0 ? -0.75 : 0.75), -4.6 + i * 1.9, sx > 0 ? -2.2 : 2.2); sit(g); GUEST4.push(g); }
const tGuests = tag('式の日、親と友だちの前で', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tGuests);
const tChoke = tag('お礼を言おうとして、声がつまる', { size: 48, w: 820, bg: SONG_GREEN, sx: 1.85 }); qs.add(tChoke);

// ---------- 5段目. 夜の部屋（x=220）。無地のディスクと音のバー ----------
const EX = 220;
{ const fl = box(8, 0.04, 7, mat('#2a2a34')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(8, 8, 0.2, mat('#1e2230')); wl.position.set(EX, 4, -5.2); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const L5 = new THREE.PointLight('#a0ffc0', 2.5, 7); L5.position.set(EX, 2.4, -1.0); qs.add(L5);
const N2020 = tag('2020', { size: 96, w: 300, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N2020);
const t2020 = tag('2020年発売、俳優としても人気の歌手のシングル', { size: 34, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(t2020);
const tMovie = tag('国民的アニメの映画の主題歌、再生は3億回超え', { size: 34, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tMovie);

// ---------- 6段目. 雨のあとの丘の上の教会（x=270）。空に7色のアーチが少しずつかかる ----------
const FX = 270;
{ const fl = box(60, 0.04, 60, mat('#6aa05a')); fl.position.set(FX, 0.02, -14); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ color: '#9ac8ec', fog: false })); sky.position.set(FX, 20, -70); qs.add(sky);
  const ch = box(3, 3, 3, mat('#fbfaf6')); ch.position.set(FX + 3, 1.5, -10); qs.add(ch); const rf = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.6, 4), mat('#c87a5a')); rf.rotation.y = Math.PI / 4; rf.position.set(FX + 3, 3.8, -10); qs.add(rf);
  const tw = box(0.9, 2.4, 0.9, mat('#fbfaf6')); tw.position.set(FX + 3, 5.4, -10); qs.add(tw); const dr = box(0.8, 1.3, 0.05, mat('#8a5a3a')); dr.position.set(FX + 3, 0.65, -8.48); qs.add(dr);
  for (let i = 0; i < 6; i++) { const pd = new THREE.Mesh(new THREE.CircleGeometry(0.3 + R() * 0.3, 14), gl('#b8d8f0')); pd.rotation.x = -Math.PI / 2; pd.position.set(FX - 3 + R() * 6, 0.05, -2 - R() * 6); qs.add(pd); } }
const ARCS = ['#e84a4a', '#f08a3a', '#f0d040', '#5ab85a', '#4a9ae0', '#4a5ac8', '#8a5ac0'].map((c, i) => { const a = new THREE.Mesh(new THREE.TorusGeometry(16 - i * 0.6, 0.3, 6, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, fog: false })); a.position.set(FX, 0, -50); qs.add(a); return a; });
const GROOM6 = person(GROOM, FX - 0.4, -4, Math.PI * 0.9);
const BRIDE6 = person(BRIDE, FX + 0.4, -4, Math.PI * 1.1);
const tArch = tag('雨のあとの空にかかる、7色のアーチ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tArch);
const tOne = tag('タイトルは、漢字1文字', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(tOne);

// ---------- shots ----------
const ALL = [tCry, tWhite, tWeak, tHand, tRoom, tMorning, tGuests, tChoke, t2020, tMovie, tArch, tOne, Q1, N2020];
function base() { S.reset(); ALL.forEach(x => x.visible = false); TEARS.forEach(d => d.visible = false); }

function shotNight(t, quiz = 0) { // 1段目 0〜9：式の前の夜、男はずっと泣いている。スピーチの紙は、まだ白いまま（0秒目がサムネ）
  base(); S.aim(AX, -2); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#06070c');
  const k = quiz ? 1.0 : t; const paper = !quiz && t > 4.6;
  MAN1.userData.head.rotation.x = 0.45; MAN1.userData.arms.forEach((a, i) => a.rotation.x = -1.1 - (i ? Math.sin(k * 1.4) * 0.15 : 0));
  tears(MAN1, k, !paper);
  Q1.position.set(AX + 0.25, 2.3, 0.6); Q1.userData.pop(0);
  const u = ease(t / 4.6);
  if (!paper) look(AX + lerp(-0.6, -0.4, u), lerp(1.9, 1.85, u), lerp(-3.4, -3.2, u), AX, 1.5, -1.0, 54);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(0.5, 0.35, v), lerp(2.3, 2.1, v), lerp(-2.8, -2.6, v), AX - 0.05, 0.85, -1.6, 54); }
  pin(tCry, 1.0); pin(tWhite, 1.0);
  if (!quiz) { tCry.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tCry.visible = false; tWhite.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotPark(t) { // 2段目 9〜17：主人公は、気が弱くて涙もろい青年。つまずくたび、彼女が手をさしのべた
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
  const fall = t > 4.3; const k = ease(clamp((t - 4.3) / 0.6));
  if (!fall) { MAN2.position.set(BX - 0.3, 0, -3.6 + t * 0.25); MAN2.rotation.set(0, 0, 0); poseWalk(MAN2, t * 5, 0.7); MAN2.userData.head.rotation.x = 0.35; HER2.visible = false; }
  else { MAN2.position.set(BX - 0.3, 0.25 * (1 - k) + 0.05, -2.5); MAN2.rotation.set(-1.25 * k, 0, 0); poseWalk(MAN2, 0, 0); MAN2.userData.arms.forEach(a => a.rotation.x = -2.4 * k);
    HER2.visible = true; HER2.position.set(BX + 0.2, 0, -3.9 + Math.min(1, (t - 4.3) / 2) * 0.1); HER2.rotation.y = Math.PI * 0.95; HER2.userData.arms[0].rotation.x = -1.2 * ease(clamp((t - 5.0) / 0.8)); HER2.userData.head.rotation.x = 0.4; }
  const u = ease(t / 8);
  if (!fall) look(BX + lerp(1.6, 1.3, u), lerp(1.6, 1.5, u), lerp(1.4, 0.6, u), BX - 0.3, 1.3, -3, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(3.4, 3.1, v), lerp(1.7, 1.6, v), lerp(0.4, 0.0, v), BX - 0.1, 0.7, -3.2, 58); }
  pin(tWeak, 1.0); pin(tHand, 1.0);
  tWeak.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWeak.visible = false; tHand.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMorning(t) { // 3段目 17〜25：ふたりで暮らす、小さな部屋。なんでもない朝が、宝物だった
  base(); S.aim(CX, -2); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 0.9;
  MAN3.userData.arms.forEach((a, i) => a.rotation.x = -0.9 + (i ? Math.sin(t * 2) * 0.15 : 0)); HER3.userData.arms.forEach((a, i) => a.rotation.x = -0.9 + (i ? 0 : Math.sin(t * 2 + 1) * 0.15));
  MAN3.userData.head.rotation.z = Math.sin(t * 1.5) * 0.06; HER3.userData.head.rotation.z = -Math.sin(t * 1.5) * 0.06;
  const u = ease(t / 8);
  look(CX + lerp(-0.4, 0.3, u), lerp(2.0, 1.9, u), lerp(1.6, 1.0, u), CX, 1.1, -2.2, 58);
  pin(tRoom, 1.0); pin(tMorning, 1.0);
  tRoom.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRoom.visible = false; tMorning.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHall(t) { // 4段目 25〜33：式の日、親と友だちの前で。お礼を言おうとして、声がつまる
  base(); S.aim(DX, -5); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 0.9;
  const choke = t > 4.3;
  GUEST4.forEach((g, i) => { g.userData.head.rotation.y = Math.sin(t + i) * 0.1; });
  GROOM4.userData.head.rotation.x = choke ? 0.35 : 0; GROOM4.userData.arms[0].rotation.x = choke ? -1.7 : -0.3; BRIDE4.userData.head.rotation.y = choke ? 0.6 : 0.2;
  tears(GROOM4, t, choke);
  const u = ease(t / 4.3);
  if (!choke) look(DX + lerp(-0.4, 0.2, u), lerp(2.4, 2.2, u), lerp(0.8, 0.2, u), DX, 1.2, -6.6, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(-0.2, -0.3, v), lerp(1.75, 1.75, v), lerp(-4.4, -4.9, v), DX - 0.1, 1.6, -6.7, 52); }
  pin(tGuests, 1.0); pin(tChoke, 1.0);
  tGuests.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGuests.visible = false; tChoke.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFacts(t) { // 5段目 33〜42：2020年発売、俳優としても人気の歌手のシングル。国民的アニメの映画の主題歌、再生は3億回超え
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.8, '#04060a');
  DISC.rotation.z = t * 1.4; DISC.rotation.y = Math.sin(t * 0.6) * 0.3; BARS.userData.update(t);
  N2020.position.set(EX, 3.25, -2.6); N2020.userData.pop((t - 1.4) / 0.3); if (t > 4.3) N2020.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.3, 0.3, u), 2.1, lerp(1.8, 1.2, u), EX, 1.9, -2.6, 60);
  pin(t2020, 1.0); pin(tMovie, 1.0);
  t2020.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2020.visible = false; tMovie.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRainbow(t) { // 6段目 42〜49（決め手）：雨のあとの空にかかる、7色のアーチ。タイトルは、漢字1文字
  base(); S.aim(FX, -6); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.1;
  ARCS.forEach((a, i) => { a.visible = t > 0.4 + i * 0.25; a.material.opacity = 0.85 * clamp((t - 0.4 - i * 0.25) / 0.4); });
  GROOM6.userData.head.rotation.x = -0.35; BRIDE6.userData.head.rotation.x = -0.35; GROOM6.userData.arms[1].rotation.x = -2.4 * ease(clamp((t - 1.0) / 0.6));
  const u = ease(t / 7);
  look(FX + lerp(0.6, 0.2, u), lerp(0.9, 1.0, u), lerp(2.6, 1.8, u), FX, 5.5, -30, 66);
  pin(tArch, 1.0); pin(tOne, 1.0);
  if (t < 3.6) tArch.userData.pop((t - 0.3) / 0.35); else tOne.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（夜の部屋に戻る）
  shotNight(1.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotNight(t, 0) },
  { a: 9, b: 17, f: shotPark },
  { a: 17, b: 25, f: shotMorning },
  { a: 25, b: 33, f: shotHall },
  { a: 33, b: 42, f: shotFacts },
  { a: 42, b: 49, f: shotRainbow },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '式の前の夜、<br>男はずっと泣いている。'],
  [5.6, 9.0, 'スピーチの紙は、<br>まだ白いまま。'],
  [9.2, 13.2, '主人公は、気が弱くて<br>涙もろい青年。'],
  [13.2, 17.0, 'つまずくたび、<br>彼女が手をさしのべた。'],
  [17.2, 21.0, 'ふたりで暮らす、<br>小さな部屋。'],
  [21.0, 25.0, 'なんでもない朝が、<br>宝物だった。'],
  [25.2, 29.0, '式の日、<br>親と友だちの前で。'],
  [29.0, 33.0, 'お礼を言おうとして、<br>声がつまる。'],
  [33.2, 37.4, '2020年発売、俳優としても<br>人気の歌手のシングル。'],
  [37.4, 41.8, '国民的アニメの映画の主題歌。<br>再生は3億回超え。'],
  [42.2, 45.4, '雨のあとの空にかかる、<br>7色のアーチ。'],
  [45.4, 49.0, 'タイトルは、<br>漢字1文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>菅田将暉の、虹。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q177', v2: true, answer: '虹', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 17710,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.0, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '菅田将暉': 'すだまさき', '虹': 'にじ', '式の前の夜': 'しきのまえのよる', '男': 'おとこ', '泣いて': 'ないて', '紙': 'かみ', '白い': 'しろい', '主人公': 'しゅじんこう', '気が弱くて': 'きがよわくて', '涙もろい': 'なみだもろい', '青年': 'せいねん', '彼女': 'かのじょ', '手を': 'てを', '暮らす': 'くらす', '小さな部屋': 'ちいさなへや', '朝': 'あさ', '宝物': 'たからもの', '式の日': 'しきのひ', '親と': 'おやと', '友だち': 'ともだち', '前で': 'まえで', 'お礼': 'おれい', '声': 'こえ', '涙': 'なみだ', '2020年発売': 'にせんにじゅうねんはつばい', '俳優': 'はいゆう', '人気': 'にんき', '歌手': 'かしゅ', '国民的': 'こくみんてき', '映画': 'えいが', '主題歌': 'しゅだいか', '再生': 'さいせい', '3億回超え': 'さんおくかいごえ', '雨のあと': 'あめのあと', '空': 'そら', '7色': 'なないろ', '漢字1文字': 'かんじいちもじ', '曲': 'きょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n式の前の夜、男はずっと泣いている。スピーチの紙は、まだ白いまま。主人公は、気が弱くて涙もろい青年。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', 'ウェディングソング'],
  },
});
applyQuizCards({ answer: '虹', info: '菅田将暉｜2020年', answerSize: 160, kind: '曲' });
