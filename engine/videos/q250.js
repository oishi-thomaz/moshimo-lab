import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #250 私の頭の中の消しゴム（映画・韓国・2004年／日本公開2005年10月22日・117分。U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/nae-meori-sogyi-jiugae（定額：Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/10859（U-NEXT・Hulu・WOWOWオンデマンド 見放題）で2026/12/17確認。
//   Filmarks 3.9・レビュー71,676件 filmarks.com/movies/10859（上映日 2005年10月22日・117分））
// 確かめた事実（2026/12/17）：
//   ・Filmarks の作品ページのあらすじ：建設会社の社長令嬢のスジンは、天真爛漫なお嬢様。建築家志望のチョルスとコンビニで運命的な出会いをし、すぐに恋におちる。
//     温かい家族に囲まれて育ったスジンと違い、チョルスは孤独に生きてきた男だったが、結婚することを決意。新婚生活。建築士の試験にも受かる。
//     スジンはある時から物忘れがひどくなり、自分の家への道順すら忘れてしまうようになった。病院で若年性アルツハイマー症だと診断される
//   ・ja.wikipedia.org 私の頭の中の消しゴム：2004年公開の韓国映画（イ・ジェハン監督）。日本公開2005年。原作は日本のテレビドラマ『Pure Soul〜君が僕を忘れても〜』。
//     タイトルの由来は原作ドラマのヒロインの台詞「私の頭の中には消しゴムがあるの」で、同様の台詞を映画のヒロインにも用いた。
//     日本では公開後4週連続第1位、日本での興行収入の累計総額は30億円。チョルスは建設工事現場で現場監督として働く。遂には夫のことさえ記憶から消えていく
// 構成（ヒント6段）：1 このごろ彼女は、物忘れがひどい・自分の家への道さえ、わからなくなる → 2 主人公は、明るいお嬢様・コンビニで出会った男と、恋に落ちる
//   → 3 彼は、建築家をめざす現場の男・孤独に生きてきた彼と、結婚する → 4 病院で告げられた、若年性アルツハイマー・思い出が、少しずつ消えていく
//   → 5 2004年の、韓国映画・日本でも、30億円の大ヒット → 6 決め手：記憶が消えていく病気を・彼女は、頭の中の消しゴムと言う
// 結末（2人の最後・最後の場面）は言わない。人物・国・街の名前は字幕・札・小物に出さない（店・病院・看板は文字なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（コンビニでの飲み物の取り違え）は使わない。人と街は汎用の3D
const S = quizStage({ bg: '#e8c8b0', floor: '#a8a098', fogNear: 40, fogFar: 150 });
const qs = S.scene;
const R = rng(25010);

const SU = { skin: '#f4d6c0', hair: '#3a2418', shirt: '#f0e0e8', pants: '#8a9ab8', long: true, skirt: true };
const CH = { skin: '#e0b898', hair: '#1a1410', shirt: '#5a6a7a', pants: '#3a3e48' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
const HOUSEC = ['#e8dcc8', '#d8d0c4', '#e4d8d0', '#dcd4c8'];
function house(x, z, col, ry = 0) { const g = new THREE.Group(); const b = box(4, 3.2, 4, mat(col)); b.position.y = 1.6; g.add(b); const rf = box(4.3, 0.3, 4.3, mat('#6a5a5a')); rf.position.y = 3.35; g.add(rf);
  for (const s of [-1, 1]) { const w = box(0.9, 0.8, 0.04, gl('#c8d8e8')); w.position.set(s * 1.0, 2.0, 2.02); g.add(w); } const d = box(0.8, 1.5, 0.04, mat('#6a4a3a')); d.position.set(0, 0.75, 2.02); g.add(d);
  g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }

// ---------- 1段目. 夕方の住宅街の四つ角（x=20）。同じような家に囲まれて、立ちつくす女の人 → 上から見た、迷路のような道と小さな人 ----------
const AX = 20;
{ const rd1 = box(40, 0.04, 4, mat('#8a8a8e')); rd1.position.set(AX, 0.03, -6); qs.add(rd1); const rd2 = box(4, 0.04, 40, mat('#8a8a8e')); rd2.position.set(AX, 0.03, -6); qs.add(rd2);
  for (const [dx, dz, ry] of [[-6, -12, 0], [6, -12, 0], [-12, -12, 0], [12, -12, 0], [-6, 0.5, Math.PI], [6, 0.5, Math.PI], [-6, -24, 0], [6, -24, 0]]) house(AX + dx, dz, HOUSEC[(dx + dz + 40) % 4 | 0], ry);
  for (const [dx, dz] of [[-2.4, -3.6], [2.4, -3.6], [-2.4, -8.4], [2.4, -8.4]]) { const p = box(0.12, 3.6, 0.12, mat('#4a4a50')); p.position.set(AX + dx, 1.8, dz); qs.add(p); const l = box(0.4, 0.14, 0.3, gl('#ffe8b0')); l.position.set(AX + dx, 3.6, dz); qs.add(l); } }
const SU1 = person(SU, AX + 0.2, -5.8, 0.3);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const QS1 = [0, 1, 2].map(() => { const t = tag('？', { size: 70, w: 120, h: 120, bg: 'rgba(255,255,255,.92)', color: '#e24050', sx: 0.36 }); qs.add(t); return t; });
const MZX = AX + 40;
{ const g = box(30, 0.04, 30, mat('#b8b0a4')); g.position.set(MZX, 0.02, -6); qs.add(g); }
const MAZE1 = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { if (i === 0 && j === 0) continue; const b = box(1.5, 0.6 + R() * 0.4, 1.5, mat(HOUSEC[(i + j + 8) % 4])); b.position.set(MZX + i * 2.2, 0.35, -6 + j * 2.2); qs.add(b); MAZE1.push(b); }
const TINY1 = person(SU, MZX, -6, 0); TINY1.scale.setScalar(0.7);
const DOTS1 = []; for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.12, 10), gl('#e24050')); d.rotation.x = -Math.PI / 2; const a = [[0, 1.1], [0, 2.2], [1.1, 2.2], [2.2, 2.2], [2.2, 1.1], [2.2, 0], [1.1, 0], [1.1, -1.1], [0, -1.1]][i]; d.position.set(MZX + a[0], 0.06, -6 + a[1]); qs.add(d); DOTS1.push(d); }
const tForgot = tag('このごろ彼女は、物忘れがひどい', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tForgot);
const tWay = tag('自分の家への道さえ、わからなくなる', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tWay);

// ---------- 2段目. 夜の明るいコンビニ（x=100）。お店の前で、男の人と目が合う女の人 → 並んで歩く2人と、ハート ----------
const BX = 100;
{ const g = box(30, 0.04, 16, mat('#5a5a60')); g.position.set(BX, 0.02, -4); qs.add(g);
  const st = box(10, 4, 5, mat('#e8e8ec')); st.position.set(BX, 2, -9); qs.add(st); const gls = box(8, 2.4, 0.06, gl('#fff8e0')); gls.position.set(BX - 0.4, 1.4, -6.47); qs.add(gls);
  const band = box(10, 0.5, 0.1, gl('#3a9a6a')); band.position.set(BX, 3.2, -6.45); qs.add(band); const band2 = box(10, 0.2, 0.1, gl('#e8a030')); band2.position.set(BX, 2.85, -6.45); qs.add(band2);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) { const it = box(0.5, 0.35, 0.1, gl(['#e86a6a', '#6aa8e8', '#e8d06a', '#8ad08a'][(r + c) % 4])); it.position.set(BX - 4 + c * 0.8, 0.7 + r * 0.6, -6.6); qs.add(it); } }
const L2 = new THREE.PointLight('#fff4d8', 4, 10); L2.position.set(BX, 2.4, -4.6); qs.add(L2);
const SU2 = person(SU, BX - 0.8, -4.6, 0.5);
const CH2 = person(CH, BX + 0.9, -4.4, -0.6);
const BAG2 = box(0.3, 0.36, 0.18, mat('#f4f4f4')); qs.add(BAG2);
const HEART2 = tag('♥', { size: 90, w: 140, h: 140, bg: 'rgba(255,255,255,.92)', color: '#e24050', sx: 0.46 }); qs.add(HEART2);
const WKX = BX + 30;
{ const g = box(40, 0.04, 14, mat('#8a8a8e')); g.position.set(WKX, 0.02, -4); qs.add(g); for (let i = 0; i < 8; i++) { const tr = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), mat('#e8a8c0')); tr.position.set(WKX - 14 + i * 4, 3.2, -8); qs.add(tr); const tk = box(0.25, 2.4, 0.25, mat('#6a4a3a')); tk.position.set(WKX - 14 + i * 4, 1.2, -8); qs.add(tk); } }
const SU2B = person(SU, WKX - 0.35, -4, Math.PI / 2); const CH2B = person(CH, WKX + 0.35, -4.4, Math.PI / 2);
const tLady = tag('主人公は、明るいお嬢様', { size: 44, w: 920, bg: '#14161c', sx: 2.0 }); qs.add(tLady);
const tMeet = tag('コンビニで出会った男と、恋に落ちる', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tMeet);

// ---------- 3段目. 工事現場（x=180）。ヘルメットの男が図面を広げる → 小さな新しい家の食卓で、向かい合う2人 ----------
const CX = 180;
{ const g = box(40, 0.04, 20, mat('#a89a80')); g.position.set(CX, 0.02, -6); qs.add(g);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const p = box(0.12, 2.2, 0.12, mat('#c8c8c8')); p.position.set(CX - 3 + i * 2, 1.1 + k * 2.2, -9); qs.add(p); const h = box(2, 0.1, 0.8, mat('#c8a040')); h.position.set(CX - 2 + (i % 3) * 2, 2.2 + k * 2.2, -9); qs.add(h); }
  const cr = box(0.5, 14, 0.5, mat('#e8b830')); cr.position.set(CX + 7, 7, -12); qs.add(cr); const jib = box(12, 0.4, 0.4, mat('#e8b830')); jib.position.set(CX + 3, 14, -12); qs.add(jib); }
const CH3 = person(CH, CX + 0.2, -4, 0.2);
const HELM3 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f4c430')); qs.add(HELM3);
const PLAN3 = box(1.1, 0.02, 0.8, mat('#3a6ab8')); qs.add(PLAN3); const PL3L = []; for (let i = 0; i < 4; i++) { const l = box(0.8, 0.01, 0.02, gl('#e8f0ff')); qs.add(l); PL3L.push(l); }
const HMX = CX + 30;
room(HMX, 8, 6, '#f0e4d0', '#b88a5a', -4);
{ const tb = box(1.6, 0.06, 1.0, mat('#c89a6a')); tb.position.set(HMX, 0.8, -2); qs.add(tb); const lg = box(0.1, 0.76, 0.1, mat('#a8784a')); lg.position.set(HMX, 0.4, -2); qs.add(lg);
  for (const x of [-0.4, 0.4]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), mat('#fafafa')); pl.position.set(HMX + x, 0.85, -2); qs.add(pl); }
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.3, 10), mat('#6a9ac8')); vase.position.set(HMX, 0.98, -2.2); qs.add(vase); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat('#f08aa8')); fl.position.set(HMX, 1.2, -2.2); qs.add(fl); }
const SU3 = person(SU, HMX - 1.2, -2, Math.PI / 2); sit(SU3, -0.36);
const CH3B = person({ ...CH, shirt: '#e8e4dc' }, HMX + 1.2, -2, -Math.PI / 2); sit(CH3B, -0.36);
const L3 = new THREE.PointLight('#ffd8a0', 2.6, 7); L3.position.set(HMX, 2.6, -1.2); qs.add(L3);
const tWork = tag('彼は、建築家をめざす現場の男', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tWork);
const tWed = tag('孤独に生きてきた彼と、結婚する', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tWed);

// ---------- 4段目. 白い診察室（x=260）。医者の前の2人と、光る板の上の頭の絵 → 宙に浮かぶ思い出の写真が、1枚ずつ白く消える ----------
const DX = 260;
room(DX, 8, 6, '#f0f4f6', '#c8d0d4', -4);
{ const desk = box(2, 0.8, 0.9, mat('#e8e8ec')); desk.position.set(DX, 0.4, -2.6); qs.add(desk); const lb = box(1.4, 1.0, 0.06, gl('#e8f4ff')); lb.position.set(DX + 0.4, 2.2, -3.85); qs.add(lb);
  const brain = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), gl('#8a9aaa')); brain.scale.set(1.2, 0.9, 0.2); brain.position.set(DX + 0.4, 2.2, -3.8); qs.add(brain); }
const DOC4 = person({ skin: '#e8c8a8', hair: '#5a5a5a', shirt: '#fafafa', pants: '#8a8a94' }, DX, -3.3, 0);
const SU4 = person(SU, DX - 0.5, -1.3, Math.PI); sit(SU4, -0.36);
const CH4 = person(CH, DX + 0.5, -1.3, Math.PI); sit(CH4, -0.36);
const MMX = DX + 30;
{ const g = box(30, 0.04, 20, mat('#2a2a34')); g.position.set(MMX, 0.02, -6); qs.add(g); }
const PICS4 = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); const f = box(0.9, 0.7, 0.03, gl('#fafafa')); g.add(f); const im = box(0.78, 0.5, 0.035, gl(['#e8a8b8', '#a8c8e8', '#e8d0a0', '#b8e0b0'][i % 4])); im.position.y = 0.04; g.add(im);
  for (const s of [-1, 1]) { const hd = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), gl('#4a3a30')); hd.position.set(s * 0.14, 0.12, 0.03); g.add(hd); const bd = box(0.14, 0.16, 0.01, gl('#4a3a30')); bd.position.set(s * 0.14, -0.04, 0.03); g.add(bd); }
  g.position.set(MMX - 2.4 + (i % 4) * 1.6 + (i > 3 ? 0.8 : 0), 1.2 + (i > 3 ? 1.1 : 0) + Math.sin(i) * 0.2, -4 - (i % 2) * 0.6); g.rotation.z = (R() - 0.5) * 0.3; qs.add(g); PICS4.push(g); }
const SU4B = person(SU, MMX, -2.2, Math.PI);
const tDiag = tag('病院で告げられた、若年性アルツハイマー', { size: 32, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tDiag);
const tFade = tag('思い出が、少しずつ消えていく', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tFade);

// ---------- 5段目. 2004（x=340）。夜の部屋のテレビの前 → 満員の映画館の客席と、30億円 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#e8b8c8')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#7a6a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#ffc0d0', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N04 = tag('2004', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N04);
const THX = EX + 30;
room(THX, 16, 14, '#3a1a24', '#2a1a1e', -8);
const SCR5 = box(10, 4, 0.1, gl('#f4e8e0')); SCR5.position.set(THX, 3.2, -7.8); qs.add(SCR5);
const AUD5 = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { const seat = box(0.8, 0.9, 0.8, mat('#8a1a2a')); seat.position.set(THX - 4 + c * 1.0, 0.45 + r * 0.3, -2 + r * 1.2); qs.add(seat);
  const p = person({ skin: ['#f0c8a8', '#e0b898'][(r + c) % 2], hair: ['#2a2018', '#5a3a24', '#1a1410'][(r * 3 + c) % 3], shirt: ['#5a6a8a', '#8a5a6a', '#6a7a5a', '#e8e0d0'][(r + c) % 4], pants: '#3a3a44', long: (r + c) % 3 === 0 }, THX - 4 + c * 1.0, -2.1 + r * 1.2, Math.PI, r * 0.3); sit(p, -0.1 + r * 0.3); AUD5.push(p); }
const L5b = new THREE.PointLight('#f4e8e0', 0, 16); L5b.position.set(THX, 3, -6); qs.add(L5b);
const N30 = tag('30億円', { size: 96, w: 520, h: 170, bg: '#e24050', sx: 1.6 }); qs.add(N30);
const t2004 = tag('2004年の、韓国映画', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2004);
const tHit = tag('日本でも、30億円の大ヒット', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tHit);

// ---------- 6段目. 決め手（x=420）。机の紙に描いた2人の絵を、大きな消しゴムが少しずつ消していく ----------
const FX = 420;
room(FX, 10, 8, '#4a4050', '#5a4a3e', -5);
{ const desk = box(4, 0.9, 2.4, mat('#8a6a48')); desk.position.set(FX, 0.45, -2.6); qs.add(desk); }
const PAPER6 = box(2.4, 0.02, 1.7, mat('#fbf8f0')); PAPER6.position.set(FX, 0.92, -2.6); qs.add(PAPER6);
// 鉛筆の線（2人と家とハート）。消しゴムが通ったところから消える
const LINES6 = []; function ln(x0, z0, x1, z1) { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); const l = box(L, 0.008, 0.03, gl('#3a3a40')); l.position.set(FX + (x0 + x1) / 2, 0.935, -2.6 + (z0 + z1) / 2); l.rotation.y = -Math.atan2(dz, dx); qs.add(l); LINES6.push(l); }
for (const cx of [-0.55, 0.05]) { for (let k = 0; k < 10; k++) { const a0 = k / 10 * 6.28, a1 = (k + 1) / 10 * 6.28; ln(cx + Math.cos(a0) * 0.13, -0.35 + Math.sin(a0) * 0.13, cx + Math.cos(a1) * 0.13, -0.35 + Math.sin(a1) * 0.13); }
  ln(cx, -0.22, cx, 0.25); ln(cx, 0.25, cx - 0.14, 0.55); ln(cx, 0.25, cx + 0.14, 0.55); ln(cx - 0.2, -0.05, cx + 0.2, -0.05); }
ln(0.45, 0.4, 0.45, -0.05); ln(0.45, -0.05, 0.7, -0.3); ln(0.7, -0.3, 0.95, -0.05); ln(0.95, -0.05, 0.95, 0.4); ln(0.45, 0.4, 0.95, 0.4);
ln(-0.3, -0.55, -0.22, -0.63); ln(-0.22, -0.63, -0.14, -0.55); ln(-0.14, -0.55, -0.22, -0.45); ln(-0.22, -0.45, -0.3, -0.55);
const ERASER6 = new THREE.Group(); { const b = box(0.5, 0.22, 0.24, mat('#fafafa')); ERASER6.add(b); const sl = box(0.3, 0.24, 0.26, mat('#3a6ac8')); sl.position.x = 0.12; ERASER6.add(sl); const st = box(0.06, 0.245, 0.265, mat('#fafafa')); st.position.x = 0.02; ERASER6.add(st); }
ERASER6.scale.setScalar(1.3); qs.add(ERASER6);
const CRUMB6 = []; for (let i = 0; i < 14; i++) { const c = box(0.05, 0.03, 0.03, mat('#e8e4dc')); c.userData.s = [R(), R()]; qs.add(c); CRUMB6.push(c); }
const L6 = new THREE.PointLight('#ffe8c0', 2.6, 6); L6.position.set(FX, 2.6, -1.6); qs.add(L6);
const tSick = tag('記憶が消えていく病気を', { size: 46, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tSick);
const tEraser = tag('彼女は、頭の中の消しゴムと言う', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tEraser);

// ---------- shots ----------
const ALL = [tForgot, tWay, tLady, tMeet, tWork, tWed, tDiag, tFade, t2004, tHit, tSick, tEraser, Q1, ...QS1, HEART2, N04, N30];
function base() { S.reset(); ALL.forEach(x => x.visible = false); L5b.intensity = 0; }
function hold(p, obj, arm = 1, off = [0, -0.62, 0.12]) { p.updateMatrixWorld(); const a = p.userData.arms[arm]; a.updateMatrixWorld(); obj.position.copy(new THREE.Vector3(...off).applyMatrix4(a.matrixWorld)); }

function shotLost(t, quiz = 0) { // 1段目 0〜9：このごろ彼女は、物忘れがひどい。自分の家への道さえ、わからなくなる（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.6) { S.aim(AX, -6); S.hemi.intensity = 1.0; S.key.intensity = 0.9; qs.background.set('#e8b898'); qs.fog.color.set('#e8b898');
    SU1.rotation.y = 0.3 + Math.sin(k * 1.3) * 0.9; SU1.userData.head.rotation.y = Math.sin(k * 2.1) * 0.35; SU1.userData.arms[0].rotation.x = -0.5;
    QS1.forEach((q, i) => { q.position.set(AX + 0.2 + (i - 1) * 0.75, 2.35 + (i % 2) * 0.25, -5.8); q.userData.pop(quiz ? 1 : (k + 0.5 - i * 0.7) / 0.3); });
    const u = ease(clamp(k / 4.6)); look(AX + lerp(1.4, 1.0, u), lerp(2.0, 1.9, u), lerp(-0.2, -1.4, u), AX + 0.2, 1.5, -5.8, 58);
    pin(Q1, 0.5, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.6; S.aim(MZX, -6); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
    DOTS1.forEach((d, i) => d.visible = c > 0.3 + i * 0.35); TINY1.rotation.y = c * 1.6;
    const v = ease(clamp(c / 4.4)); look(MZX + 0.4, lerp(12, 10, v), lerp(-1.0, -2.0, v), MZX, 0, -6, 56); }
  pin(tForgot, 1.05); pin(tWay, 1.05);
  if (!quiz) { tForgot.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tForgot.visible = false; tWay.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotMeet(t) { // 2段目 9〜17：主人公は、明るいお嬢様。コンビニで出会った男と、恋に落ちる
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.75, '#0a0c18');
    SU2.userData.arms[1].rotation.x = -0.3; hold(SU2, BAG2, 1, [0, -0.7, 0]); BAG2.visible = true; SU2.userData.head.rotation.y = Math.sin(t * 1.5) * 0.2 - 0.1;
    CH2.userData.head.rotation.y = 0.2;
    HEART2.position.set(BX + 0.05, 2.5, -4.5); HEART2.userData.pop((t - 2.2) / 0.3);
    const u = ease(t / 4.3); look(BX + lerp(0.3, 0.1, u), lerp(1.9, 1.8, u), lerp(1.6, 0.6, u), BX + 0.05, 1.5, -4.5, 58); }
  else { const c = t - 4.3; S.aim(WKX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.1; qs.background.set('#f4d8e0'); qs.fog.color.set('#f4d8e0'); BAG2.visible = false;
    const x = WKX - 3 + c * 0.9; SU2B.position.x = x - 0.35; CH2B.position.x = x + 0.35; poseWalk(SU2B, c * 5, 0.7); poseWalk(CH2B, c * 5 + 0.4, 0.7);
    SU2B.userData.arms[0].rotation.x = -0.2;
    const v = ease(clamp(c / 3.7)); look(x + lerp(2.8, 2.4, v), 1.6, lerp(1.4, 0.8, v), x, 1.2, -4.2, 58); }
  pin(tLady, 1.05); pin(tMeet, 1.05);
  tLady.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLady.visible = false; tMeet.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWork(t) { // 3段目 17〜25：彼は、建築家をめざす現場の男。孤独に生きてきた彼と、結婚する
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -5); S.hemi.intensity = 1.2; S.key.intensity = 1.2; qs.background.set('#b8d0e8'); qs.fog.color.set('#b8d0e8');
    CH3.userData.head.updateMatrixWorld(); HELM3.position.set(0, 0.48, 0).applyMatrix4(CH3.userData.head.matrixWorld); HELM3.visible = true;
    CH3.userData.arms.forEach(a => a.rotation.x = -0.9); CH3.userData.head.rotation.x = 0.35;
    PLAN3.position.set(CX + 0.2 + 0.12, 1.0, -3.45); PLAN3.rotation.y = 0.2; PLAN3.visible = true;
    PL3L.forEach((l, i) => { l.position.set(CX + 0.32 + (i % 2 ? 0.1 : -0.1), 1.015, -3.7 + i * 0.16); l.rotation.y = 0.2 + (i % 2) * 0.6; l.visible = true; });
    const u = ease(t / 4.3); look(CX + lerp(1.8, 1.4, u), lerp(2.4, 2.2, u), lerp(-0.4, -1.2, u), CX + 0.2, 1.3, -3.8, 58); }
  else { const c = t - 4.3; S.aim(HMX, -2); S.hemi.intensity = 0.8; S.key.intensity = 0.7; HELM3.visible = false; PLAN3.visible = false; PL3L.forEach(l => l.visible = false);
    SU3.userData.head.rotation.z = Math.sin(c * 2) * 0.08; CH3B.userData.arms[0].rotation.x = -0.6 - Math.sin(c * 3) * 0.1;
    const v = ease(clamp(c / 3.7)); look(HMX + lerp(0.2, 0.1, v), lerp(2.6, 2.4, v), lerp(3.6, 3.0, v), HMX, 1.0, -2, 58); }
  pin(tWork, 1.05); pin(tWed, 1.05);
  tWork.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWork.visible = false; tWed.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDoc(t) { // 4段目 25〜33：病院で告げられた、若年性アルツハイマー。思い出が、少しずつ消えていく
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -2); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    DOC4.userData.arms[0].rotation.x = -1.0 - Math.sin(t * 2) * 0.1; CH4.userData.head.rotation.y = -0.3 * ease(clamp((t - 2) / 0.6)); SU4.userData.head.rotation.x = 0.25;
    const u = ease(t / 4.3); look(DX + lerp(2.6, 2.3, u), lerp(2.6, 2.5, u), lerp(0.6, 0.0, u), DX - 0.1, 1.3, -2.4, 58); }
  else { const c = t - 4.3; S.aim(MMX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.8, '#0a0a14');
    PICS4.forEach((g, i) => { const k = clamp((c - 0.6 - i * 0.4) / 0.4); g.children[1].material.color.lerp(new THREE.Color('#fafafa'), k * 0.25); g.children.slice(2).forEach(m => m.visible = k < 0.9); g.position.y += Math.sin(c * 1.5 + i) * 0.002; g.scale.setScalar(1 - k * 0.15); });
    const v = ease(clamp(c / 3.7)); look(MMX + lerp(0.2, 0.1, v), lerp(2.0, 1.9, v), lerp(1.6, 0.8, v), MMX, 1.7, -4, 58); }
  pin(tDiag, 1.05); pin(tFade, 1.05);
  tDiag.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDiag.visible = false; tFade.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHit(t) { // 5段目 33〜42：2004年の、韓国映画。日本でも、30億円の大ヒット
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.95 + Math.sin(t * 1.3) * 0.03, 0.5, 0.75 + Math.sin(t * 3.1) * 0.04);
    N04.position.set(EX, 1.3, -4.6); N04.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(THX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.9, '#040306'); L5b.intensity = 3;
    SCR5.material.color.setHSL(0.05, 0.4, 0.8 + Math.sin(c * 2) * 0.05);
    N30.position.set(THX, 3.3, 1.0); N30.userData.pop((c - 1.2) / 0.3);
    const v = ease(clamp(c / 4.7)); look(THX + lerp(0.6, 0.3, v), lerp(2.6, 2.5, v), lerp(-6.4, -5.6, v), THX, 1.8, 0.6, 60); }
  pin(t2004, 1.05); pin(tHit, 1.05);
  t2004.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2004.visible = false; tHit.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotEraser(t) { // 6段目 42〜49（決め手）：記憶が消えていく病気を、彼女は、頭の中の消しゴムと言う
  base(); lift(0);
  S.aim(FX, -2); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.4, '#0a0a10');
  // 消しゴムは紙の上を左右に往復しながら右へ進む。通ったところの線が消える
  const sweep = clamp((t - 0.6) / 5.6); const ex = -1.1 + sweep * 2.3, ez = Math.sin(t * 9) * 0.45;
  ERASER6.position.set(FX + ex, 1.08, -2.6 + ez); ERASER6.rotation.set(0, 0.3, Math.sin(t * 9) * 0.08); ERASER6.visible = t > 0.4;
  LINES6.forEach(l => { l.visible = (l.position.x - FX) > ex + 0.15 || t < 0.6; });
  CRUMB6.forEach((c, i) => { const [a, b] = c.userData.s; c.visible = t > 1.0; c.position.set(FX - 1.1 + a * Math.max(0.1, ex + 1.1), 0.94, -2.6 + (b - 0.5) * 1.4); c.rotation.y = a * 6; });
  const u = ease(clamp(t / 7)); look(FX + lerp(0.3, 0.2, u), lerp(2.9, 2.6, u), lerp(-0.4, -0.9, u), FX, 0.92, -2.6, 58);
  pin(tSick, 1.05); pin(tEraser, 1.05);
  if (t < 3.4) tSick.userData.pop((t - 0.3) / 0.35); else tEraser.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夕方の四つ角に戻る）
  shotLost(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotLost(t, 0) },
  { a: 9, b: 17, f: shotMeet },
  { a: 17, b: 25, f: shotWork },
  { a: 25, b: 33, f: shotDoc },
  { a: 33, b: 42, f: shotHit },
  { a: 42, b: 49, f: shotEraser },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'このごろ彼女は、<br>物忘れがひどい。'],
  [4.6, 9.0, '自分の家への道さえ、<br>わからなくなる。'],
  [9.2, 13.2, '主人公は、<br>明るいお嬢様。'],
  [13.2, 17.0, 'コンビニで出会った男と、<br>恋に落ちる。'],
  [17.2, 21.0, '彼は、建築家をめざす<br>現場の男。'],
  [21.0, 25.0, '孤独に生きてきた彼と、<br>結婚する。'],
  [25.2, 29.0, '病院で告げられた、<br>若年性アルツハイマー。'],
  [29.0, 33.0, '思い出が、<br>少しずつ消えていく。'],
  [33.2, 37.4, '2004年の、<br>韓国映画。'],
  [37.4, 41.8, '日本でも、<br>30億円の大ヒット。'],
  [42.2, 45.6, '記憶が消えていく<br>病気を、'],
  [45.6, 49.0, '彼女は、<br>頭の中の消しゴムと言う。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>私の頭の中の消しゴム。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q250', v2: true, answer: '私の頭の中の消しゴム',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 25010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [0.6, 'bubble'], [4.8, 'whoosh'], [9.0, 'whoosh'], [11.2, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [38.8, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '私の頭の中の消しゴム': 'わたしのあたまのなかのけしごむ', 'このごろ彼女は': 'このごろかのじょは', '物忘れ': 'ものわすれ', '自分の家への道': 'じぶんのいえへのみち', '主人公': 'しゅじんこう', '明るいお嬢様': 'あかるいおじょうさま', '出会った男': 'であったおとこ', '恋に落ちる': 'こいにおちる', '彼は': 'かれは', '建築家': 'けんちくか', '現場の男': 'げんばのおとこ', '孤独に生きてきた彼': 'こどくにいきてきたかれ', '結婚する': 'けっこんする', '病院で告げられた': 'びょういんでつげられた', '若年性': 'じゃくねんせい', '思い出': 'おもいで', '少しずつ消えていく': 'すこしずつきえていく', '2004年': 'にせんよねん', '韓国映画': 'かんこくえいが', '日本でも': 'にほんでも', '30億円': 'さんじゅうおくえん', '大ヒット': 'だいヒット', '記憶が消えていく': 'きおくがきえていく', '病気': 'びょうき', '彼女は': 'かのじょは', '頭の中の消しゴム': 'あたまのなかのけしごむ', '言う': 'いう', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nこのごろ彼女は、物忘れがひどい。自分の家への道さえ、わからなくなる。主人公は、明るいお嬢様。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', '映画好き', '韓国映画'],
  },
});
applyQuizCards({ answer: '私の頭の中の<br>消しゴム', info: 'U-NEXT・Hulu｜映画・117分', answerSize: 112 });
