import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #184 Re:ゼロから始める異世界生活（アニメ・日本・第1期 2016年4月4日〜・全25話。Prime Video・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp 検索「Re:ゼロから始める異世界生活」（2016年のテレビ番組。定額制：Amazon Prime Video・Disney Plus 4シーズン、Netflix・Hulu 2シーズン、U-NEXT・FOD 1シーズン ほか）で
//   2026/12/03確認。Filmarks 4.1・レビュー30,035件 filmarks.com/animes/22/40 ＝第1期）
// 確かめた事実（2026/12/03）：
//   ・公式サイト re-zero-anime.jp ／ Filmarks のあらすじ：コンビニからの帰り道、突如として異世界へと召喚されてしまった少年、菜月昴。
//     目の前に広がるファンタジーな異世界に目を輝かせるスバルだったが、自分を召喚したであろう美少女の姿はどこにも見当たらない。やがて右も左もわからない状況にスバルは頭をかかえてしまう
//   ・公式サイト re-zero-anime.jp ：4th season 放送中（2026年）
//   ・ja.wikipedia.org Re:ゼロから始める異世界生活 ：長月達平によるライトノベル。小説投稿サイト「小説家になろう」にて2012年4月より連載が始まり、MF文庫J（KADOKAWA）より2014年1月から刊行。
//     能力は、自身の死により時間を巻き戻して記憶を引き継げる「死に戻り」。徽章を奪った少女を追いつめた（第1章）
//   ・ja.wikipedia.org Re:ゼロから始める異世界生活 (アニメ) ：放送開始 第1期 2016年4月4日・第1期 全25話
// 構成（ヒント6段）：1 コンビニの帰り道、一瞬で景色が変わった・目の前には、見たこともない街 → 2 特別な力は、何ひとつない・右も左も、わからない
//   → 3 まるで、ファンタジーの世界・知り合いは、ひとりもいない → 4 助けてくれた少女の、力になりたい・盗まれた大切なものを、一緒に探す
//   → 5 2016年放送の、日本のアニメ・原作は、ネット小説から生まれたライトノベル → 6 決め手：死ぬたびに、あの瞬間へ戻される・記憶を持ったまま、何度でもやり直す
// 結末・敵や黒幕・誰が死ぬかは言わない。登場人物の名前は出さない。アニメの絵・キャラクターの見た目（ジャージ・銀髪・メイド服）・ロゴは使わない。
//   死ぬ場面は見せない（白く光って時計が逆に回るだけ）。人は汎用の3D、店や看板は文字のない無地
const S = quizStage({ bg: '#141a2c', floor: '#3a3a40', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(18410);

const BOY = { skin: '#f1c9a5', hair: '#1a1a1e', shirt: '#3a6ab0', pants: '#3a3a44' };
const GIRL = { skin: '#f4d3b5', hair: '#7a5a8a', shirt: '#e8e4f0', pants: '#6a5aa0', long: true, skirt: true };
const TOWN = [{ skin: '#e0b08a', hair: '#5a3a24', shirt: '#8a6a3a', pants: '#4a3a2a' }, { skin: '#f4d3b5', hair: '#c8a060', shirt: '#6a8a5a', pants: '#5a4a3a', long: true, skirt: true }, { skin: '#d9a57c', hair: '#2a2018', shirt: '#7a4a5a', pants: '#3a3a3a' }, { skin: '#f1c9a5', hair: '#8a3a2a', shirt: '#5a6a8a', pants: '#4a3a2a' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function bag(p) { const b = box(0.24, 0.3, 0.12, gl('#f4f4f0', 0.92)); b.position.set(0, -0.78, 0.04); p.userData.arms[1].add(b); return b; }
function house(x, z, w, h, c, rc, ry = 0) { const g = new THREE.Group(); const b = box(w, h, 3, mat(c)); b.position.y = h / 2; g.add(b);
  const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.6, 4), mat(rc)); rf.rotation.y = Math.PI / 4; rf.position.y = h + 0.8; rf.scale.z = 3 / w; g.add(rf);
  for (let i = 0; i < 2; i++) { const wn = box(0.5, 0.6, 0.05, gl(R() > 0.4 ? '#ffd890' : '#4a4a52')); wn.position.set(-w / 4 + i * w / 2, h * 0.62, 1.53); g.add(wn); }
  const dr = box(0.7, 1.3, 0.05, mat('#4a3020')); dr.position.set(0, 0.65, 1.53); g.add(dr); g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }
function stall(x, z, c) { const g = new THREE.Group(); const t = box(1.6, 0.8, 0.8, mat('#7a5a3a')); t.position.y = 0.4; g.add(t); const cl = box(1.8, 0.08, 1.0, mat(c)); cl.position.y = 1.9; g.add(cl);
  for (const s of [-1, 1]) { const p = box(0.06, 1.9, 0.06, mat('#5a4030')); p.position.set(s * 0.8, 0.95, 0.4); g.add(p); }
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(['#d83a3a', '#e8c040', '#7ac04a'][i % 3])); f.position.set(-0.5 + (i % 3) * 0.5, 0.88, -0.15 + Math.floor(i / 3) * 0.25); g.add(f); }
  g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 夜のコンビニの前（x=20）→ 一瞬の光 → 昼の石畳の街（x=50） ----------
const AX = 20, AX2 = 50;
{ const fl = box(20, 0.04, 16, mat('#3a3a40')); fl.position.set(AX, 0.02, -4); qs.add(fl);
  const st = box(8, 3.2, 4, mat('#e8e8e8')); st.position.set(AX, 1.6, -9); qs.add(st); const gw = box(7, 2.2, 0.05, gl('#f4fff0')); gw.position.set(AX, 1.2, -6.97); qs.add(gw);
  const band = box(8.04, 0.5, 4.04, gl('#3aa86a')); band.position.set(AX, 2.8, -9); qs.add(band); const band2 = box(8.06, 0.16, 4.06, gl('#e86a3a')); band2.position.set(AX, 2.45, -9); qs.add(band2);
  for (let i = 0; i < 4; i++) { const sh = box(1.2, 1.4, 0.4, mat(['#e8c040', '#5a8ad8', '#e85a5a', '#8ad85a'][i])); sh.position.set(AX - 2.4 + i * 1.6, 0.7, -7.6); qs.add(sh); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: '#0a0e1c', fog: false })); sky.position.set(AX, 12, -40); qs.add(sky); }
const STL1 = new THREE.PointLight('#f0fff0', 2.6, 10); STL1.position.set(AX, 2, -5.6); qs.add(STL1);
{ const fl = box(24, 0.04, 20, mat('#9a8a74')); fl.position.set(AX2, 0.02, -6); qs.add(fl); for (let i = 0; i < 40; i++) { const c = box(0.9, 0.02, 0.9, mat(i % 2 ? '#8a7a64' : '#a89880')); c.position.set(AX2 - 5 + (i % 10) * 1.05, 0.04, -1 - Math.floor(i / 10) * 1.05); qs.add(c); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: '#8ac0f0', fog: false })); sky.position.set(AX2, 12, -40); qs.add(sky);
  for (let i = 0; i < 5; i++) { house(AX2 - 8 + i * 4, -11, 3.4, 3 + R() * 2, ['#e8d8b8', '#d8c0a0', '#c8b8a8'][i % 3], ['#a84a3a', '#5a6a8a', '#8a5a3a'][i % 3]); } }
const BOY1 = person(BOY, AX, -3, 0); const BAG1 = bag(BOY1);
const RUNE1 = new THREE.Group(); { const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.03, 6, 48), gl('#b89aff')); r1.rotation.x = Math.PI / 2; RUNE1.add(r1); const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.02, 6, 6), gl('#d8c8ff')); r2.rotation.x = Math.PI / 2; RUNE1.add(r2); for (let i = 0; i < 8; i++) { const d = box(0.08, 0.01, 0.08, gl('#d8c8ff')); const a = i / 8 * Math.PI * 2; d.position.set(Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75); RUNE1.add(d); } } qs.add(RUNE1);
const RL1 = new THREE.PointLight('#a080ff', 0, 4); qs.add(RL1);
const WALK1 = TOWN.map((o, i) => { const p = person(o, AX2 - 4 + i * 2.4, -6 - (i % 2) * 1.5, i % 2 ? Math.PI / 2 : -Math.PI / 2); p.userData.x0 = p.position.x; p.userData.d = i % 2 ? 1 : -1; return p; });
const FLASH1 = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false })); FLASH1.renderOrder = 7; qs.add(FLASH1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tShift = tag('コンビニの帰り道、一瞬で景色が変わった', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tShift);
const tTown = tag('目の前には、見たこともない街', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tTown);

// ---------- 2段目. にぎやかな市場（x=100）。屋台と行き交う人の中、頭をかかえる少年 ----------
const BX = 100;
{ const fl = box(24, 0.04, 20, mat('#9a8a74')); fl.position.set(BX, 0.02, -6); qs.add(fl); const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: '#8ac0f0', fog: false })); sky.position.set(BX, 12, -40); qs.add(sky);
  for (let i = 0; i < 5; i++) house(BX - 8 + i * 4, -11, 3.4, 3 + R() * 2, ['#e8d8b8', '#d8c0a0', '#c8b8a8'][i % 3], ['#a84a3a', '#5a6a8a', '#8a5a3a'][i % 3]); }
const STALLS2 = [stall(BX - 3, -6.5, '#c84a4a'), stall(BX + 0.2, -7, '#4a8ac8'), stall(BX + 3.4, -6.5, '#e8c040')];
const CROWD2 = []; for (let i = 0; i < 7; i++) { const p = person(TOWN[i % 4], BX - 5 + i * 1.6, -3.6 - (i % 3) * 0.8, i % 2 ? Math.PI / 2 : -Math.PI / 2); p.userData.x0 = p.position.x; p.userData.d = i % 2 ? 1 : -1; CROWD2.push(p); }
const BOY2 = person(BOY, BX, -2.4, 0.3); const BAG2 = bag(BOY2);
const tNoPower = tag('特別な力は、何ひとつない', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tNoPower);
const tLost = tag('右も左も、わからない', { size: 50, w: 780, bg: '#e24050', sx: 1.85 }); qs.add(tLost);

// ---------- 3段目. 丘から見る王国（x=150）。遠くの城と塔、空を飛ぶ大きな鳥 → ひとりで石段に座る少年 ----------
const CX = 150;
{ const fl = box(40, 0.04, 40, mat('#5a8a4a')); fl.position.set(CX, 0.02, -10); qs.add(fl); const sky = new THREE.Mesh(new THREE.PlaneGeometry(56, 90), new THREE.MeshBasicMaterial({ color: '#f0b088', fog: false })); sky.position.set(CX, 30, -60); qs.add(sky);
  const castle = new THREE.Group(); const m = mat('#d8d0c0'); const keep = box(6, 6, 4, m); keep.position.y = 3; castle.add(keep);
  for (const s of [-1, 1]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 9, 12), m); tw.position.set(s * 4, 4.5, 0); castle.add(tw); const rf = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 12), mat('#4a5a9a')); rf.position.set(s * 4, 10.2, 0); castle.add(rf); }
  const ct = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 11, 12), m); ct.position.y = 5.5; castle.add(ct); const crf = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3, 12), mat('#4a5a9a')); crf.position.y = 12.5; castle.add(crf);
  castle.position.set(CX, 0, -34); qs.add(castle);
  for (let i = 0; i < 9; i++) house(CX - 14 + i * 3.6, -22 - (i % 2) * 3, 2.6, 2.4 + R(), ['#e8d8b8', '#d8c0a0', '#c8b8a8'][i % 3], ['#a84a3a', '#5a6a8a', '#8a5a3a'][i % 3]);
  for (let i = 0; i < 4; i++) { const s = box(3, 0.3, 0.8, mat('#9a948a')); s.position.set(CX, 0.15 + i * 0.3, -2 - i * 0.8); qs.add(s); } }
const BIRD3 = new THREE.Group(); { const b = box(0.6, 0.3, 1.6, mat('#3a2a3a')); BIRD3.add(b); for (const s of [-1, 1]) { const w = box(2.2, 0.06, 0.8, mat('#3a2a3a')); w.position.x = s * 1.3; BIRD3.add(w); } } qs.add(BIRD3);
const BOY3 = person(BOY, CX + 0.4, -4.5, Math.PI); BOY3.userData.legs.forEach(l => l.rotation.x = -1.5); BOY3.position.y = 0.8;
const tFantasy = tag('まるで、ファンタジーの世界', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tFantasy);
const tAlone = tag('知り合いは、ひとりもいない', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tAlone);

// ---------- 4段目. 夕方の路地（x=200）。少年に手をさしのべる少女 → 走っていく小さな影を、ふたりで追う ----------
const DX = 200;
{ const fl = box(8, 0.04, 30, mat('#8a7a64')); fl.position.set(DX, 0.02, -8); qs.add(fl);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) house(DX + s * 4.2, 2 - i * 4, 3.2, 4 + R() * 2, ['#c8b098', '#b8a088', '#d8c0a0'][i % 3], ['#7a3a2a', '#4a4a6a'][i % 2], s * -Math.PI / 2);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: '#f0a070', fog: false })); sky.position.set(DX, 12, -40); qs.add(sky); }
const BOY4 = person(BOY, DX - 0.5, -4, 0.6);
const GIRL4 = person(GIRL, DX + 0.6, -4.4, -0.8);
const THIEF4 = person({ skin: '#f1c9a5', hair: '#e8d070', shirt: '#4a3a2a', pants: '#3a2a20', scale: 0.8 }, DX, -12, Math.PI);
const BADGE4 = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), gl('#e8d070')); qs.add(BADGE4);
const tHelp = tag('助けてくれた少女の、力になりたい', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tHelp);
const tStolen = tag('盗まれた大切なものを、一緒に探す', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tStolen);

// ---------- 5段目. 夜の部屋（x=260）。テレビの光と、机に積んだ無地の文庫本、光るノートパソコン ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#5a4a40')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#c8bca8')); wl.position.set(EX, 2.5, -5.4); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, 8, mat('#bab0a0')); sw.position.set(EX + s * 5, 2.5, -2); qs.add(sw); }
  const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.4, 0.25, -4.8); qs.add(tvb); const desk = box(1.8, 0.75, 0.9, mat('#8a6a4a')); desk.position.set(EX + 2, 0.375, -4.5); qs.add(desk); }
const TV5 = box(2.2, 1.3, 0.08, gl('#8a6ae0')); TV5.position.set(EX - 1.4, 1.25, -4.9); qs.add(TV5);
const BOOKS5 = []; for (let i = 0; i < 7; i++) { const b = box(0.42, 0.09, 0.6, mat(['#e8e0d0', '#4a6ab0', '#c84a5a', '#e8e0d0'][i % 4])); b.position.set(EX + 1.6 + (R() - 0.5) * 0.06, 0.8 + i * 0.095, -4.4); b.rotation.y = (R() - 0.5) * 0.2; qs.add(b); BOOKS5.push(b); }
const PC5 = new THREE.Group(); { const base = box(0.7, 0.03, 0.5, mat('#9a9aa0')); PC5.add(base); const scr = box(0.7, 0.46, 0.02, gl('#cfe8ff')); scr.position.set(0, 0.24, -0.24); scr.rotation.x = -0.2; PC5.add(scr); for (let i = 0; i < 5; i++) { const l = box(0.5, 0.02, 0.005, gl('#4a5a7a')); l.position.set(0, 0.38 - i * 0.06, -0.226); l.rotation.x = -0.2; PC5.add(l); } } PC5.position.set(EX + 2.4, 0.77, -4.3); qs.add(PC5);
const L5 = new THREE.PointLight('#b8a0ff', 2.2, 7); L5.position.set(EX - 1.4, 1.3, -3.8); qs.add(L5);
const N16 = tag('2016', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N16);
const t2016 = tag('2016年放送の、日本のアニメ', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(t2016);
const tNovel = tag('原作は、ネット小説から生まれたライトノベル', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tNovel);

// ---------- 6段目. 白い何もない空間（x=320）。逆に回る大きな時計（数字なし）と立ちつくす少年 → 白く光って、市場の同じ場所に立っている ----------
const FX = 320;
{ const fl = box(30, 0.04, 30, mat('#2a2a36')); fl.position.set(FX, 0.02, -6); qs.add(fl); }
const CLOCK6 = new THREE.Group(); { const face = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.1, 48), gl('#f4f0e4')); face.rotation.x = Math.PI / 2; CLOCK6.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.12, 8, 48), mat('#c8a050')); CLOCK6.add(rim);
  for (let i = 0; i < 12; i++) { const tk = box(0.08, 0.3, 0.02, gl('#2a2a2a')); const a = i / 12 * Math.PI * 2; tk.position.set(Math.sin(a) * 2.1, Math.cos(a) * 2.1, 0.07); tk.rotation.z = -a; CLOCK6.add(tk); } }
CLOCK6.position.set(FX, 3.4, -8); qs.add(CLOCK6);
const HAND6 = box(0.1, 1.7, 0.03, gl('#1a1a1a')); HAND6.geometry.translate(0, 0.85, 0); HAND6.position.set(FX, 3.4, -7.9); qs.add(HAND6);
const HAND6b = box(0.14, 1.1, 0.03, gl('#1a1a1a')); HAND6b.geometry.translate(0, 0.55, 0); HAND6b.position.set(FX, 3.4, -7.88); qs.add(HAND6b);
const BOY6 = person(BOY, FX, -4.4, 0);
const MARKFL6 = box(16, 0.04, 16, mat('#a89880')); MARKFL6.position.set(FX, 0.04, -6); qs.add(MARKFL6);
const MARKET6 = [stall(FX - 2.6, -6.5, '#c84a4a'), stall(FX + 2.6, -6.5, '#e8c040')];
const WHITE6 = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false })); WHITE6.renderOrder = 7; qs.add(WHITE6);
const tDeath = tag('死ぬたびに、あの瞬間へ戻される', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tDeath);
const tRetry = tag('記憶を持ったまま、何度でもやり直す', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tRetry);

// ---------- shots ----------
const ALL = [tShift, tTown, tNoPower, tLost, tFantasy, tAlone, tHelp, tStolen, t2016, tNovel, tDeath, tRetry, Q1, N16];
function base() { S.reset(); ALL.forEach(x => x.visible = false); FLASH1.material.opacity = 0; WHITE6.material.opacity = 0; }
function flashIn(m, k) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); m.position.copy(cam.position).addScaledVector(_f, 0.5); m.quaternion.copy(cam.quaternion); m.material.opacity = k; }

function shotStore(t, quiz = 0) { // 1段目 0〜9：コンビニの帰り道、一瞬で景色が変わった。目の前には、見たこともない街（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 7 : t; const away = k > 4.4;
  if (!away) { S.aim(AX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.7, '#04060c');
    BOY1.position.set(AX, 0, -5.6 + k * 0.55); BOY1.rotation.y = 0; poseWalk(BOY1, k * 6, 0.8);
    RUNE1.visible = true; RUNE1.position.set(AX, 0.06, -5.6 + k * 0.55); RUNE1.rotation.y = k * 1.2; RUNE1.scale.setScalar(0.8 + k * 0.12 + Math.sin(k * 6) * 0.04); RL1.position.set(AX, 0.4, RUNE1.position.z); RL1.intensity = 1.2 + k * 0.5;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(1.6, 1.2, u), lerp(1.6, 1.5, u), lerp(1.6, 0.8, u), AX - 0.2, 1.4, -5, 60); }
  else { S.aim(AX2, -6); S.hemi.intensity = 1.3; S.key.intensity = 1.3; RUNE1.visible = false; RL1.intensity = 0;
    BOY1.position.set(AX2, 0, -2.6); BOY1.rotation.y = Math.PI; poseWalk(BOY1, 0, 0); BOY1.userData.head.rotation.y = Math.sin(k * 1.3) * 0.5;
    WALK1.forEach((p, i) => { p.position.x = p.userData.x0 + p.userData.d * (k - 4.4) * 0.8; poseWalk(p, k * 6 + i, 0.8); });
    const v = ease(clamp((k - 4.4) / 4.6)); look(AX2 + lerp(0.8, 0.4, v), lerp(1.7, 1.9, v), lerp(0.2, 0.8, v), AX2, 2.0, -10, 60); }
  if (!quiz && k > 3.9 && k < 5.0) flashIn(FLASH1, 1 - Math.abs(k - 4.4) / 0.5);
  Q1.position.set(AX2 + 0.6, 3.0, -6); Q1.userData.pop(0);
  pin(tShift, 1.05); pin(tTown, 1.05);
  if (!quiz) { tShift.userData.pop((t - 1.6) / 0.35); if (t > 4.3) tShift.visible = false; tTown.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotMarket(t) { // 2段目 9〜17：特別な力は、何ひとつない。右も左も、わからない
  base(); S.aim(BX, -5); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.3;
  CROWD2.forEach((p, i) => { p.position.x = p.userData.x0 + p.userData.d * t * 0.7; poseWalk(p, t * 6 + i, 0.8); });
  const lost = t > 4.3;
  BOY2.userData.arms[0].rotation.x = lost ? -2.9 : -0.2; BOY2.userData.arms[1].rotation.x = lost ? -2.9 : 0; BOY2.userData.head.rotation.x = lost ? 0.3 : 0; BOY2.userData.head.rotation.y = lost ? 0 : Math.sin(t * 2) * 0.6;
  BOY2.userData.arms[0].rotation.z = lost ? -0.4 : 0; BOY2.userData.arms[1].rotation.z = lost ? 0.4 : 0;
  const u = ease(t / 8);
  if (!lost) look(BX + lerp(0.6, 0.3, u), lerp(1.7, 1.6, u), lerp(0.8, 0.4, u), BX, 1.3, -3, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-1.6, -1.0, v), lerp(2.4, 2.6, v), lerp(1.6, 2.4, v), BX, 1.2, -3.2, 60); }
  pin(tNoPower, 1.05); pin(tLost, 1.05);
  tNoPower.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNoPower.visible = false; tLost.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHill(t) { // 3段目 17〜25：まるで、ファンタジーの世界。知り合いは、ひとりもいない
  base(); S.aim(CX, -10); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0; S.darken(0.15, '#3a2018');
  BIRD3.position.set(CX - 12 + t * 3, 11 + Math.sin(t) * 0.6, -26); BIRD3.children[1].rotation.z = Math.sin(t * 4) * 0.4; BIRD3.children[2].rotation.z = -Math.sin(t * 4) * 0.4;
  const alone = t > 4.3;
  const u = ease(t / 4.3);
  if (!alone) look(CX + lerp(-0.6, 0.0, u), lerp(2.0, 2.4, u), lerp(1.6, 1.0, u), CX, 5, -30, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(-0.2, 0.0, v), lerp(2.3, 2.2, v), lerp(1.6, 1.0, v), CX + 0.4, 2.0, -20, 58); }
  pin(tFantasy, 1.05); pin(tAlone, 1.05);
  tFantasy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFantasy.visible = false; tAlone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotAlley(t) { // 4段目 25〜33：助けてくれた少女の、力になりたい。盗まれた大切なものを、一緒に探す
  base(); S.aim(DX, -6); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.2, '#3a1a10');
  const chase = t > 4.3;
  if (!chase) { BOY4.position.set(DX - 0.5, 0, -4); BOY4.rotation.y = 0.6; GIRL4.position.set(DX + 0.6, 0, -4.4); GIRL4.rotation.y = -0.8; GIRL4.userData.arms[0].rotation.x = -1.2; BOY4.userData.arms[1].rotation.x = -1.0 * ease(clamp((t - 1.0) / 1.0));
    poseWalk(BOY4, 0, 0); poseWalk(GIRL4, 0, 0); THIEF4.visible = false; BADGE4.visible = false;
    const u = ease(t / 4.3); look(DX + lerp(-1.6, -1.2, u), lerp(1.6, 1.6, u), lerp(-0.6, -1.2, u), DX + 0.1, 1.3, -4.3, 56); }
  else { const v = clamp((t - 4.3) / 3.7); THIEF4.visible = true; BADGE4.visible = true;
    BOY4.position.set(DX - 0.5, 0, -4 - v * 6); BOY4.rotation.y = Math.PI; GIRL4.position.set(DX + 0.5, 0, -4.2 - v * 6); GIRL4.rotation.y = Math.PI; GIRL4.userData.arms[0].rotation.x = 0; BOY4.userData.arms[1].rotation.x = 0;
    poseWalk(BOY4, t * 10, 1.2); poseWalk(GIRL4, t * 10 + 1, 1.2);
    THIEF4.position.set(DX + Math.sin(t * 2) * 0.4, 0, -12 - v * 6); poseWalk(THIEF4, t * 12, 1.3); BADGE4.position.set(THIEF4.position.x + 0.3, 1.05 + Math.sin(t * 12) * 0.05, THIEF4.position.z + 0.15); BADGE4.rotation.y = t * 4;
    look(DX + 0.4, 1.8, BOY4.position.z + 3.6, DX, 1.2, BOY4.position.z - 6, 58); }
  pin(tHelp, 1.05); pin(tStolen, 1.05);
  tHelp.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHelp.visible = false; tStolen.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoom(t) { // 5段目 33〜42：2016年放送の、日本のアニメ。原作は、ネット小説から生まれたライトノベル
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.72 + Math.sin(t * 1.3) * 0.06, 0.6, 0.6 + Math.sin(t * 3.1) * 0.08);
  N16.position.set(EX - 1.4, 1.3, -4.6); N16.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N16.visible = false;
  const books = t > 4.3;
  if (!books) { const u = ease(t / 4.3); look(EX + lerp(0.0, -0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.2, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(1.0, 1.4, v), lerp(1.9, 1.8, v), lerp(-1.8, -2.4, v), EX + 2, 1.0, -4.4, 54); }
  pin(t2016, 1.05); pin(tNovel, 1.05);
  t2016.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2016.visible = false; tNovel.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotClock(t) { // 6段目 42〜49（決め手）：死ぬたびに、あの瞬間へ戻される。記憶を持ったまま、何度でもやり直す
  base(); S.aim(FX, -5); lift(0);
  const back = t > 3.4;
  if (!back) { S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.85, '#06040c'); CLOCK6.visible = HAND6.visible = HAND6b.visible = true; MARKET6.forEach(m => m.visible = false); MARKFL6.visible = false;
    HAND6.rotation.z = t * 6; HAND6b.rotation.z = t * 0.9; BOY6.userData.head.rotation.x = -0.25; BOY6.userData.arms.forEach(a => a.rotation.x = 0);
    const u = ease(t / 3.4); look(FX + lerp(0.6, 0.3, u), lerp(1.6, 1.8, u), lerp(1.2, 0.4, u), FX, 2.6, -7, 58);
    if (t > 2.6) flashIn(WHITE6, clamp((t - 2.6) / 0.8)); }
  else { S.hemi.intensity = 1.3; S.key.intensity = 1.3; S.scene.background.set('#8ac0f0'); S.scene.fog.color.set('#8ac0f0'); CLOCK6.visible = HAND6.visible = HAND6b.visible = false; MARKET6.forEach(m => m.visible = true); MARKFL6.visible = true;
    BOY6.userData.head.rotation.x = 0; BOY6.userData.head.rotation.y = Math.sin((t - 3.4) * 2) * 0.4; BOY6.userData.arms.forEach(a => a.rotation.x = -0.4);
    const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(1.4, 1.8, v), lerp(1.8, 1.9, v), lerp(-1.0, -0.4, v), FX - 0.8, 1.2, -5.6, 60);
    flashIn(WHITE6, 1 - clamp((t - 3.4) / 0.6)); }
  pin(tDeath, 1.05); pin(tRetry, 1.05);
  if (!back) tDeath.userData.pop((t - 0.3) / 0.35); else tRetry.userData.pop((t - 3.6) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（見知らぬ街に戻る）
  shotStore(7, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotStore(t, 0) },
  { a: 9, b: 17, f: shotMarket },
  { a: 17, b: 25, f: shotHill },
  { a: 25, b: 33, f: shotAlley },
  { a: 33, b: 42, f: shotRoom },
  { a: 42, b: 49, f: shotClock },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 4.6, 'コンビニの帰り道、<br>一瞬で景色が変わった。'],
  [4.6, 9.0, '目の前には、<br>見たこともない街。'],
  [9.2, 13.2, '特別な力は、<br>何ひとつない。'],
  [13.2, 17.0, '右も左も、<br>わからない。'],
  [17.2, 21.0, 'まるで、<br>ファンタジーの世界。'],
  [21.0, 25.0, '知り合いは、<br>ひとりもいない。'],
  [25.2, 29.0, '助けてくれた少女の、<br>力になりたい。'],
  [29.0, 33.0, '盗まれた大切なものを、<br>一緒に探す。'],
  [33.2, 37.4, '2016年放送の、<br>日本のアニメ。'],
  [37.4, 41.8, '原作は、ネット小説から<br>生まれたライトノベル。'],
  [42.2, 45.6, '死ぬたびに、<br>あの瞬間へ戻される。'],
  [45.6, 49.0, '記憶を持ったまま、<br>何度でもやり直す。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>リゼロから始める異世界生活。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q184', v2: true, answer: 'Re:ゼロから始める異世界生活',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'mystery', seed: 18410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.4, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.4, 56.4],
    sfx: [[0.2, 'whoosh'], [4.0, 'drone', 0.4], [4.4, 'poof', 0.6], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.3], [25.0, 'whoosh'], [29.2, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [44.6, 'drone', 0.5], [45.4, 'poof', 0.6], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'リゼロから始める異世界生活': 'リゼロからはじめるいせかいせいかつ', 'コンビニの帰り道': 'コンビニのかえりみち', '一瞬で景色が変わった': 'いっしゅんでけしきがかわった', '目の前': 'めのまえ', '見たこともない街': 'みたこともないまち', '特別な力': 'とくべつなちから', '何ひとつ': 'なにひとつ', '右も左も': 'みぎもひだりも', '世界': 'せかい', '知り合い': 'しりあい', '助けてくれた少女': 'たすけてくれたしょうじょ', '力になりたい': 'ちからになりたい', '盗まれた大切なもの': 'ぬすまれたたいせつなもの', '一緒に探す': 'いっしょにさがす', '2016年放送': 'にせんじゅうろくねんほうそう', '日本のアニメ': 'にほんのアニメ', '原作': 'げんさく', 'ネット小説': 'ネットしょうせつ', '生まれた': 'うまれた', '死ぬたびに': 'しぬたびに', 'あの瞬間へ戻される': 'あのしゅんかんへもどされる', '記憶を持ったまま': 'きおくをもったまま', '何度でも': 'なんどでも', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\nコンビニの帰り道、一瞬で景色が変わった。目の前には、見たこともない街。特別な力は、何ひとつない。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'U-NEXT', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: 'Re:ゼロから始める<br>異世界生活', info: 'Prime Video・U-NEXT｜日本のアニメ', answerSize: 96 });
