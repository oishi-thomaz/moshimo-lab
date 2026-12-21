import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #273 シックス・センス（映画・アメリカ・1999年／日本公開1999年10月30日・107分。Netflix・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/the-sixth-sense（定額：Amazon Prime Video・Netflix）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/12100/vod（Netflix 見放題）で2026/12/21確認。
//   Filmarks 4.0・レビュー202,443件 filmarks.com/movies/12100）
// 確かめた事実（2026/12/21）：
//   ・eiga.com/movie/45233 シックス・センス の解説・あらすじ：死者の姿が見える少年と彼を担当する小児精神科医の交流を描いた、
//     M・ナイト・シャマラン監督のサスペンススリラー。これまで多くの子どもたちを救ってきた小児精神科医。10年前に担当した患者を救えなかったことが、
//     心に大きな影を落とした。1年後、8歳の少年のカウンセリングを担当することに。少年は誰にも言えない秘密を抱えており、周囲に心を閉ざしていた。
//     2人は交流を続けるうちに心を通わせていき、ついに少年は秘密を打ち明ける。少年は、死者の姿が見えるというのだった。
//     1999年製作／107分／アメリカ・原題 The Sixth Sense・劇場公開日 1999年10月30日
//   ・Filmarks の作品ページ：上映日 1999年10月30日・アメリカ・107分・ホラー ミステリー
// 構成（ヒント6段）：1 8歳の男の子が、誰にも言えない秘密を抱えている・まわりの誰にも、心を開かない → 2 主人公は、子どもの心を診るお医者さん・昔、ひとりの患者を救えなかった
//   → 3 静かな町の、古い家・カウンセリングが、始まる → 4 少しずつ、2人は心を通わせていく・そしてついに、男の子が秘密を打ち明ける
//   → 5 1999年の、アメリカ映画・ジャンルは、サスペンス・スリラー → 6 決め手：男の子には、死んだ人の姿が見える・タイトルは、英語で「第六感」
// 結末・どんでん返しの中身・登場人物の身に起きていることは言わない（ほのめかす演出もしない。医者が撃たれる場面も出さない）。人物の名前は出さない。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（テントの中・教会など）は使わない。人と家は汎用の3D、見える人の姿は半透明の汎用の人形
const S = quizStage({ bg: '#2a3040', floor: '#3a3a40', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(27310);

const BOY = { skin: '#f0c8a8', hair: '#6a4a30', shirt: '#8a9ab0', pants: '#3a3a48', scale: 0.66 };
const DOC = { skin: '#f0c8a8', hair: '#c8b098', shirt: '#4a3a3a', pants: '#2a2a30' };
const KID = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#2a2018', '#d8b860', '#5a3a2a'][i % 3], shirt: ['#c84a4a', '#4a8ac8', '#e8c04a'][i % 3], pants: '#3a3a48', scale: 0.66 });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function ghost(x, z, ry = 0) { const p = makePerson({ skin: '#d8e4f0', hair: '#b8c4d4', shirt: '#c8d4e4', pants: '#b8c4d4' }); p.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: '#c8dcf4', transparent: true, opacity: 0.45, depthWrite: false }); } }); p.position.set(x, 0, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.3) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function house(x, z, c) { const g = new THREE.Group(); const b = box(4, 3.4, 3, mat(c)); b.position.y = 1.7; g.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.8, 4), mat('#3a3a44')); r.position.y = 4.3; r.rotation.y = Math.PI / 4; g.add(r);
  for (let i = 0; i < 4; i++) { const w = box(0.7, 0.8, 0.05, gl('#ffd890', 0.9)); w.position.set(-1.2 + (i % 2) * 2.4, 1.2 + Math.floor(i / 2) * 1.5, 1.53); g.add(w); }
  const door = box(0.8, 1.6, 0.06, mat('#4a2a1a')); door.position.set(0, 0.8, 1.54); g.add(door); g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 校庭（x=20）。輪になって遊ぶ子どもたちから離れて、ひとりで立つ男の子 → 男の子の胸元に、鍵のかかった小箱 ----------
const AX = 20;
{ const g = box(30, 0.04, 20, mat('#8a8a7a')); g.position.set(AX, 0.03, -6); qs.add(g); const sch = box(18, 6, 4, mat('#a87a5a')); sch.position.set(AX, 3, -16); qs.add(sch);
  for (let i = 0; i < 10; i++) { const w = box(1.0, 1.0, 0.05, gl('#c8d8e8')); w.position.set(AX - 7 + i * 1.6, 1.6 + (i % 2) * 2.4, -13.97); qs.add(w); }
  for (let i = 0; i < 5; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3, 8), mat('#6a5a3a')); tr.position.set(AX - 10 + i * 5, 1.5, -11); qs.add(tr); } }
const KIDS1 = [0, 1, 2, 0, 1].map((k, i) => person(KID(k), AX - 4 + Math.cos(i / 5 * Math.PI * 2) * 1.2, -5 + Math.sin(i / 5 * Math.PI * 2) * 1.2, 0));
const BOY1 = person(BOY, AX + 1.2, -2.4, -0.3);
const LOCK1 = new THREE.Group(); { const b = box(0.36, 0.28, 0.24, mat('#6a4a2a')); LOCK1.add(b); const lk = box(0.1, 0.12, 0.04, mat('#e8c040')); lk.position.set(0, 0, 0.13); LOCK1.add(lk); const sh = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12, Math.PI), mat('#e8c040')); sh.position.set(0, 0.07, 0.13); LOCK1.add(sh); }
qs.add(LOCK1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tSecret = tag('8歳の男の子の、誰にも言えない秘密', { size: 38, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tSecret);
const tClosed = tag('まわりの誰にも、心を開かない', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(tClosed);

// ---------- 2段目. 診察室（x=100）、子どもの絵が並ぶ壁と、ノートを持つ医者 → 夜の書斎（x=130）、古いカルテを前に肩を落とす医者 ----------
const BX = 100;
room(BX, 10, 7, '#d8d0c0', '#8a6a4a', -4.5);
{ for (let i = 0; i < 6; i++) { const d = box(0.8, 0.6, 0.03, gl(['#f4e8a0', '#a0d8f4', '#f4b0c0'][i % 3])); d.position.set(BX - 3 + i * 1.2, 2.8 + (i % 2) * 0.5, -4.38); qs.add(d); const s = box(0.3, 0.3, 0.02, mat(['#e24050', '#4a8ae8', '#3a9a5a'][i % 3])); s.position.set(BX - 3 + i * 1.2, 2.8 + (i % 2) * 0.5, -4.36); qs.add(s); }
  const dk = box(2.0, 0.8, 1.0, mat('#6a4a2a')); dk.position.set(BX + 2.2, 0.4, -3.2); qs.add(dk);
  const toys = [box(0.3, 0.3, 0.3, mat('#e24050')), box(0.3, 0.3, 0.3, mat('#4a8ae8')), box(0.3, 0.3, 0.3, mat('#e8c04a'))]; toys.forEach((t, i) => { t.position.set(BX - 2.6 + i * 0.4, 0.2 + (i === 1 ? 0.3 : 0), -3.6); qs.add(t); }); }
const DOC2 = person(DOC, BX, -2.6, 0.2);
const NOTE2 = box(0.3, 0.4, 0.04, mat('#f4f0e6')); DOC2.userData.arms[0].add(NOTE2); NOTE2.position.set(0, -0.6, 0.12);
const SX2 = BX + 30;
room(SX2, 8, 6, '#3a3028', '#4a3424', -4);
{ const dk = box(2.4, 0.08, 1.2, mat('#5a3a20')); dk.position.set(SX2, 0.8, -2.4); qs.add(dk); const lampP = box(0.08, 0.5, 0.08, mat('#c8a040')); lampP.position.set(SX2 + 0.9, 1.1, -2.6); qs.add(lampP);
  const sh = box(0.4, 0.25, 0.4, gl('#ffe0a0')); sh.position.set(SX2 + 0.9, 1.45, -2.6); qs.add(sh); }
const FILE2 = box(0.6, 0.03, 0.45, mat('#e8d8a8')); FILE2.position.set(SX2 - 0.2, 0.86, -2.3); qs.add(FILE2);
const PHOTO2 = box(0.22, 0.28, 0.01, mat('#a8b0b8')); PHOTO2.position.set(SX2 - 0.25, 0.89, -2.3); PHOTO2.rotation.x = -Math.PI / 2; qs.add(PHOTO2);
const DOC2B = person(DOC, SX2, -1.4, Math.PI); sit(DOC2B, -0.22); DOC2B.userData.head.rotation.x = 0.5;
const LAMP2 = new THREE.PointLight('#ffc070', 2.4, 6); LAMP2.position.set(SX2 + 0.9, 1.6, -2.2); qs.add(LAMP2);
const tDoc = tag('主人公は、子どもの心を診るお医者さん', { size: 36, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tDoc);
const tPast = tag('昔、ひとりの患者を救えなかった', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tPast);

// ---------- 3段目. 曇り空の静かな住宅街（x=180）、レンガの古い家 → 家の中（x=210）、向かい合って座る医者と男の子 ----------
const CX = 180;
{ const g = box(40, 0.04, 24, mat('#6a6a60')); g.position.set(CX, 0.03, -8); qs.add(g);
  for (let i = 0; i < 5; i++) house(CX - 12 + i * 6, -10, ['#8a4a3a', '#7a5a4a', '#9a6a5a'][i % 3]);
  for (let i = 0; i < 8; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3.4, 6), mat('#5a4a3a')); tr.position.set(CX - 14 + i * 4, 1.7, -5); qs.add(tr); } }
const FX3 = CX + 30;
room(FX3, 9, 7, '#c8b8a0', '#7a5a3a', -4.5);
{ const rug = box(3.2, 0.02, 2.2, mat('#8a3a3a')); rug.position.set(FX3, 0.05, -2.2); qs.add(rug); const win = box(1.6, 2.0, 0.05, gl('#a8b8c8')); win.position.set(FX3 + 2.4, 2.4, -4.38); qs.add(win);
  for (const s of [-1, 1]) { const ch = box(0.8, 0.5, 0.8, mat('#5a4a3a')); ch.position.set(FX3 + s * 1.1, 0.25, -2.2); qs.add(ch); } }
const DOC3 = person(DOC, FX3 - 1.1, -2.2, Math.PI / 2); sit(DOC3, -0.36);
const BOY3 = person(BOY, FX3 + 1.1, -2.2, -Math.PI / 2); sit(BOY3, 0.02);
const tTown = tag('静かな町の、古い家', { size: 50, w: 840, bg: '#14161c', sx: 1.8 }); qs.add(tTown);
const tTalk = tag('カウンセリングが、始まる', { size: 46, w: 900, bg: '#e24050', sx: 1.9 }); qs.add(tTalk);

// ---------- 4段目. 公園のベンチ（x=260）、並んで座る2人のあいだの距離が縮まる → 夜の部屋（x=290）、男の子が耳打ちし、小箱のふたが開く ----------
const DX = 260;
{ const g = box(30, 0.04, 20, mat('#6a7a4a')); g.position.set(DX, 0.03, -6); qs.add(g); const bench = box(2.6, 0.1, 0.6, mat('#7a5030')); bench.position.set(DX, 0.5, -2.4); qs.add(bench);
  const back = box(2.6, 0.5, 0.08, mat('#7a5030')); back.position.set(DX, 0.85, -2.7); qs.add(back);
  for (let i = 0; i < 6; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.6, 8), mat(['#8a5a2a', '#a8702a'][i % 2])); tr.position.set(DX - 10 + i * 4, 1.8, -8 - (i % 2) * 2); qs.add(tr); } }
const DOC4 = person(DOC, DX - 1.0, -2.3, 0); sit(DOC4, -0.36);
const BOY4 = person(BOY, DX + 1.0, -2.3, 0); sit(BOY4, 0.02);
const HEART4 = tag('♥', { size: 90, w: 140, h: 140, bg: '#e8708a', sx: 0.34 }); qs.add(HEART4);
const NX4 = DX + 30;
room(NX4, 8, 6, '#3a4058', '#4a3a3a', -4);
{ const bed = box(1.4, 0.4, 2.2, mat('#5a6a9a')); bed.position.set(NX4 - 1.6, 0.3, -2.6); qs.add(bed); }
const DOC4B = person(DOC, NX4 + 0.5, -1.6, -Math.PI / 2 - 0.3); sit(DOC4B, -0.36);
const BOY4B = person(BOY, NX4 - 0.4, -1.6, Math.PI / 2 + 0.3); sit(BOY4B, -0.06);
const LID4 = new THREE.Group(); { const b = box(0.5, 0.3, 0.34, mat('#6a4a2a')); b.position.y = 0.15; LID4.add(b); const lid = box(0.52, 0.06, 0.36, mat('#7a5a3a')); lid.position.set(0, 0.33, 0); LID4.add(lid); LID4.userData.lid = lid; const glow = new THREE.PointLight('#a8d8ff', 0, 3); glow.position.y = 0.5; LID4.add(glow); LID4.userData.glow = glow; }
LID4.position.set(NX4, 0.04, -1.0); qs.add(LID4);
const tClose = tag('少しずつ、2人は心を通わせていく', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tClose);
const tTell = tag('そしてついに、男の子が秘密を打ち明ける', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tTell);

// ---------- 5段目. 夜の部屋（x=340）テレビ 1999 → 暗い廊下（x=370）、ドアのすき間の光と「サスペンス」の札 ----------
const FX5 = 340;
room(FX5, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(FX5, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(FX5, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, FX5, -1.4, Math.PI); sit(VIEW5, -0.42);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(FX5, 1.3, -3.8); qs.add(L5);
const N99 = tag('1999', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N99);
const HX = FX5 + 30;
{ const fl = box(3, 0.04, 14, mat('#3a2a20')); fl.position.set(HX, 0.03, -6); qs.add(fl); for (const s of [-1, 1]) { const w = box(0.2, 4, 14, mat('#4a4440')); w.position.set(HX + s * 1.5, 2, -6); qs.add(w); }
  const end = box(3, 4, 0.2, mat('#4a4440')); end.position.set(HX, 2, -13); qs.add(end); const door = box(1.0, 2.2, 0.06, mat('#2a1a14')); door.position.set(HX, 1.1, -12.88); qs.add(door);
  const crack = box(0.05, 2.2, 0.02, gl('#ffe8b0')); crack.position.set(HX + 0.5, 1.1, -12.84); qs.add(crack); }
const HL5 = new THREE.PointLight('#ffe0a0', 1.6, 5); HL5.position.set(HX + 0.5, 1.2, -12.2); qs.add(HL5);
const SUS5 = tag('サスペンス・スリラー', { size: 56, w: 640, h: 130, bg: '#c83a4a', sx: 1.7 }); qs.add(SUS5);
const tYear = tag('1999年の、アメリカ映画', { size: 46, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tYear);
const tGenre = tag('ジャンルは、サスペンス・スリラー', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tGenre);

// ---------- 6段目. 決め手（x=420）。男の子のまわりに、半透明の人の姿がいくつも立つ → 「第六感」の札と 6th（x=450） ----------
const GX = 420;
room(GX, 10, 7, '#2a2e3a', '#3a3030', -4.5);
const BOY6 = person(BOY, GX, -1.6, 0);
const GH6 = [[-1.6, -2.6, 0.4], [1.5, -2.8, -0.4], [-0.6, -3.6, 0.1], [0.8, -3.4, -0.2]].map(([x, z, r]) => ghost(GX + x, z, r));
const TBX = GX + 30;
{ const wall = box(14, 8, 0.2, mat('#1e2028')); wall.position.set(TBX, 4, -3.2); qs.add(wall); }
const SIX6 = tag('6th SENSE', { size: 70, w: 520, h: 140, bg: '#f4f0e6', color: '#14161c', sx: 1.5 }); qs.add(SIX6);
const DAI6 = tag('＝ 第六感', { size: 64, w: 420, h: 130, bg: '#e6b450', color: '#14161c', sx: 1.2 }); qs.add(DAI6);
const tSee = tag('男の子には、死んだ人の姿が見える', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSee);
const tTitle = tag('タイトルは、英語で「第六感」', { size: 42, w: 960, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tSecret, tClosed, tDoc, tPast, tTown, tTalk, tClose, tTell, tYear, tGenre, tSee, tTitle, Q1, HEART4, N99, SUS5, SIX6, DAI6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotYard(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -4); qs.background.set('#9aa4b0'); qs.fog.color.set('#9aa4b0'); S.hemi.intensity = 1.1;
  const k = quiz ? 3.0 : t;
  KIDS1.forEach((p, i) => { const a = i / 5 * Math.PI * 2 + k * 0.8; p.position.set(AX - 4 + Math.cos(a) * 1.2, 0, -5 + Math.sin(a) * 1.2); p.rotation.y = -a; poseWalk(p, k * 7 + i, 1); });
  BOY1.userData.head.rotation.x = 0.35; BOY1.userData.arms.forEach(a => a.rotation.x = -0.5);
  LOCK1.visible = k > 4.4; LOCK1.position.set(AX + 1.2 + 0.0, 0.62, -2.4 + 0.3); LOCK1.rotation.y = -0.3; LOCK1.scale.setScalar(clamp((k - 4.4) / 0.4) + 0.001);
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(3.4, 2.8, u), lerp(1.4, 1.3, u), lerp(1.6, 0.8, u), AX - 0.4, 0.8, -3.4, 60); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(1.9, 1.7, v), lerp(1.0, 0.95, v), lerp(-0.4, -0.9, v), AX + 1.1, 0.8, -2.4, 56); }
  pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 && k < 4.4 ? (k - 2.4) / 0.3 : 0));
  pin(tSecret, 1.05); pin(tClosed, 1.05);
  if (!quiz) { tSecret.userData.pop((t - 1.0) / 0.35); if (t > 4.4) tSecret.visible = false; tClosed.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotDoc(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -2); S.hemi.intensity = 1.2;
    DOC2.userData.arms[0].rotation.x = -0.9; DOC2.userData.head.rotation.x = 0.2 + Math.sin(t) * 0.1;
    const u = ease(t / 4.3); look(BX + lerp(1.4, 1.0, u), lerp(1.7, 1.7, u), lerp(1.4, 0.8, u), BX, 1.5, -3.0, 60); }
  else { const c = t - 4.3; S.aim(SX2, -2); S.hemi.intensity = 0.45; S.key.intensity = 0.25; S.darken(0.6, '#0a0806');
    const v = ease(clamp(c / 3.7)); look(SX2 + lerp(2.0, 1.8, v), lerp(2.0, 1.9, v), lerp(-0.6, -0.9, v), SX2 - 0.2, 0.9, -2.3, 58); }
  pin(tDoc, 1.05); pin(tPast, 1.05);
  tDoc.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tDoc.visible = false; tPast.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHome(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -8); qs.background.set('#8a94a0'); qs.fog.color.set('#8a94a0'); S.hemi.intensity = 0.9;
    const u = ease(t / 4.3); look(CX + lerp(-4, 0, u), lerp(2.2, 2.6, u), 3, CX, 2.2, -10, 60); }
  else { const c = t - 4.3; S.aim(FX3, -2); S.hemi.intensity = 0.9;
    BOY3.userData.head.rotation.x = 0.35 - clamp(c / 3) * 0.2; DOC3.userData.arms[1].rotation.x = -0.6 + Math.sin(c * 2) * 0.15;
    const v = ease(clamp(c / 3.7)); look(FX3 + lerp(0.4, 0.2, v), lerp(1.8, 1.7, v), lerp(3.2, 2.7, v), FX3, 0.9, -2.2, 60); }
  pin(tTown, 1.05); pin(tTalk, 1.05);
  tTown.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tTown.visible = false; tTalk.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBond(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); qs.background.set('#c8b8a0'); qs.fog.color.set('#c8b8a0'); S.hemi.intensity = 1.1;
    const g = ease(clamp((t - 0.6) / 2.6)); DOC4.position.x = DX - 1.0 + g * 0.45; BOY4.position.x = DX + 1.0 - g * 0.45;
    DOC4.userData.head.rotation.y = 0.5 * g; BOY4.userData.head.rotation.y = -0.5 * g;
    HEART4.position.set(DX, 1.7, -2.3); HEART4.userData.pop((t - 2.8) / 0.3);
    const u = ease(t / 4.3); look(DX, lerp(1.4, 1.3, u), lerp(2.6, 2.1, u), DX, 0.9, -2.4, 60); }
  else { const c = t - 4.3; S.aim(NX4, -2); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.6, '#04060c');
    BOY4B.rotation.y = Math.PI / 2 + 0.3; BOY4B.userData.head.rotation.x = 0.1; BOY4B.userData.arms[1].rotation.x = -0.8;
    const o = clamp((c - 1.4) / 1.0); LID4.userData.lid.rotation.x = -o * 1.4; LID4.userData.lid.position.set(0, 0.33 + o * 0.12, -o * 0.16); LID4.userData.glow.intensity = o * 3;
    const v = ease(clamp(c / 3.7)); look(NX4 + lerp(0.2, 0.1, v), lerp(1.4, 1.3, v), lerp(1.4, 0.9, v), NX4, 0.6, -1.4, 60); }
  pin(tClose, 1.05); pin(tTell, 1.05);
  tClose.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tClose.visible = false; tTell.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(FX5, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N99.position.set(FX5, 1.3, -4.6); N99.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(FX5 + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), FX5, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(HX, -6); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.8, '#04040a');
    HL5.intensity = 1.6 + Math.sin(c * 7) * 0.4;
    SUS5.position.set(HX, 2.4, -9); SUS5.userData.pop((c - 0.8) / 0.3);
    const v = ease(clamp(c / 4.7)); look(HX, 1.6, lerp(-1, -3, v), HX, 1.5, -12, 58); }
  pin(tYear, 1.05); pin(tGenre, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tGenre.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(GX, -2); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.6, '#04060c');
    GH6.forEach((g, i) => { const a = clamp((t - 0.5 - i * 0.4) / 0.6); g.visible = a > 0; g.traverse(o => { if (o.isMesh) o.material.opacity = 0.45 * a; }); });
    BOY6.userData.head.rotation.y = Math.sin(t * 1.4) * 0.5;
    look(GX, 1.5, lerp(2.4, 1.8, ease(t / 3.4)), GX, 1.1, -2.6, 62); }
  else { const c = t - 3.4; S.aim(TBX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.5, '#08080a');
    SIX6.position.set(TBX, 2.55, -3.0); SIX6.userData.pop((c - 0.2) / 0.3);
    DAI6.position.set(TBX, 1.85, -3.0); DAI6.userData.pop((c - 0.9) / 0.3);
    look(TBX, 2.2, lerp(2.6, 2.4, ease(clamp(c / 3.6))), TBX, 2.1, -3, 58); }
  pin(tSee, 1.05); pin(tTitle, 1.05);
  if (!late) tSee.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（校庭に戻る）
  shotYard(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotYard(t, 0) },
  { a: 9, b: 17, f: shotDoc },
  { a: 17, b: 25, f: shotHome },
  { a: 25, b: 33, f: shotBond },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.0, 4.6, '8歳の男の子が、誰にも<br>言えない秘密を抱えている。'],
  [4.6, 9.0, 'まわりの誰にも、<br>心を開かない。'],
  [9.2, 13.2, '主人公は、子どもの心を<br>診るお医者さん。'],
  [13.2, 17.0, '昔、ひとりの患者を<br>救えなかった。'],
  [17.2, 21.0, '静かな町の、<br>古い家。'],
  [21.0, 25.0, 'カウンセリングが、<br>始まる。'],
  [25.2, 29.0, '少しずつ、2人は<br>心を通わせていく。'],
  [29.0, 33.0, 'そしてついに、男の子が<br>秘密を打ち明ける。'],
  [33.2, 37.4, '1999年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'ジャンルは、<br>サスペンス・スリラー。'],
  [42.2, 45.6, '男の子には、<br>死んだ人の姿が見える。'],
  [45.6, 49.0, 'タイトルは、<br>英語で「第六感」。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>シックス・センス。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q273', v2: true, answer: 'シックス・センス',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 27310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'bubble'], [4.8, 'poof'], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [17.4, 'drone', 0.4], [21.4, 'whoosh'], [25.0, 'whoosh'], [28.0, 'bubble'], [29.4, 'whoosh'], [30.8, 'meter', 0.3], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [42.6, 'drone', 0.5], [45.6, 'whoosh'], [46.0, 'bubble'], [46.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'シックス・センス': 'シックス・センス', '8歳の男の子': 'はっさいのおとこのこ', '誰にも': 'だれにも', '言えない秘密': 'いえないひみつ', '抱えている': 'かかえている', '心を開かない': 'こころをひらかない', '主人公': 'しゅじんこう', '子どもの心': 'こどものこころ', '診る': 'みる', 'お医者さん': 'おいしゃさん', '昔': 'むかし', 'ひとりの患者': 'ひとりのかんじゃ', '救えなかった': 'すくえなかった', '静かな町': 'しずかなまち', '古い家': 'ふるいいえ', '始まる': 'はじまる', '少しずつ': 'すこしずつ', '2人': 'ふたり', '心を通わせていく': 'こころをかよわせていく', '秘密を打ち明ける': 'ひみつをうちあける', '1999年': 'せんきゅうひゃくきゅうじゅうきゅうねん', 'アメリカ映画': 'アメリカえいが', 'ジャンル': 'ジャンル', '死んだ人の姿が見える': 'しんだひとのすがたがみえる', '英語': 'えいご', '第六感': 'だいろっかん', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n8歳の男の子が、誰にも言えない秘密を抱えている。まわりの誰にも、心を開かない。担当するのは、子どもの心を診るお医者さん。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'PrimeVideo', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'シックス・センス', info: 'Netflix・Prime Video｜映画・107分', answerSize: 100 });
