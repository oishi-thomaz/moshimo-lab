import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #213 メン・イン・ブラック（映画・アメリカ・1997年・97分。U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/meninburatsuku（定額：Amazon Prime Video・Hulu・U-NEXT ほか）と
//   Filmarks の作品ページの配信欄（U-NEXT・Hulu・TELASA 見放題）で2026/12/10確認。
//   Filmarks 3.8・レビュー199,866件 filmarks.com/movies/17675（上映日 1997年12月6日・アメリカ・97分））
// 確かめた事実（2026/12/10）：
//   ・ja.wikipedia.org メン・イン・ブラック (映画) ：1997年のアメリカのSFアクションコメディ映画。監督バリー・ソネンフェルド。
//     トミー・リー・ジョーンズとウィル・スミスが、地球に住む地球外生命体を監督し、その存在を一般の人間から隠す秘密組織の2人のエージェントを演じる。シリーズ1作目。
//     ストーリー：ニューヨーク市警の刑事が犯人を追い詰めるが、犯人は普通の人間ではなかった。話は奇天烈すぎて疑われる。黒い背広服の男 K が現れ、
//     刑事を組織にスカウト。集められたエリートに混じってテストを受け、ただ一人合格。地球上には1500体ものエイリアンが人間に姿を変えるなどして生活している。
//     任務はエイリアンを監視し、その存在を世間から隠すこと。クレジットカードの信用情報・運転免許・社会保障番号・指紋まで一切の過去を抹消する。
//     寡黙なベテランの K とコンビを組む。刑事は口が達者で、凄腕の敏腕刑事だった。K が赤い光を浴びせて記憶を消す（ニューラライズ）。黒のスーツ着用
// 構成（ヒント6段）：1 追いつめた犯人は、人間じゃなかった・誰に話しても、信じてもらえない → 2 主人公は、口が達者な若い刑事・ある男に、秘密の試験に誘われる
//   → 3 合格したのは、ただひとり・過去の記録は、すべて消される → 4 組むのは、無口なベテランの相棒・仕事は、ある秘密を世間から隠すこと
//   → 5 1997年の、アメリカの映画・地球には、1500の宇宙人が暮らしている → 6 決め手：制服は、黒いスーツとサングラス・見た人の記憶は、光で消す
// 中盤以降の事件の中身・敵の正体・結末は言わない。人物・組織・街の名前は字幕・札・小物に出さない。俳優の顔・ポスター・ロゴ・
//   有名な場面の構図（2人が並んで銃を構える絵など）は使わない。人と宇宙人は汎用の3D（宇宙人は丸い形の生き物だけ）
const S = quizStage({ bg: '#141a26', floor: '#2a2e38', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(21310);

const COP = { skin: '#7a5238', hair: '#141210', shirt: '#4a6a9a', pants: '#2a2e3a' };
const SUSP = { skin: '#d8c0a8', hair: '#3a3028', shirt: '#6a5a4a', pants: '#3a3a40' };
const VET = { skin: '#e0b898', hair: '#7a6a5a', shirt: '#16181c', pants: '#16181c', tie: true };
const AGENT = { ...COP, shirt: '#16181c', pants: '#16181c', tie: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function shades(p) { const s = box(0.36, 0.08, 0.03, mat('#050505')); s.position.set(0, 0.28, 0.2); p.userData.head.add(s); return s; }
function alien(c, s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), mat(c)); b.scale.y = 1.2; b.position.y = 0.36; g.add(b);
  for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat('#ffffff')); e.position.set(k * 0.11, 0.5, 0.25); g.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), mat('#101010')); pu.position.set(k * 0.11, 0.5, 0.31); g.add(pu);
    const an = box(0.03, 0.3, 0.03, mat(c)); an.position.set(k * 0.12, 0.85, 0); an.rotation.z = -k * 0.3; g.add(an); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), gl('#f4f070')); tip.position.set(k * 0.17, 1.0, 0); g.add(tip); }
  g.scale.setScalar(s); qs.add(g); return g; }

// ---------- 1段目. 夜の路地（x=20）。刑事が追いつめた男の目が緑に光る → 署で話しても肩をすくめる同僚 ----------
const AX = 20;
{ const g = box(30, 0.04, 20, mat('#2a2c34')); g.position.set(AX, 0.02, -6); qs.add(g);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 6 + R() * 4; const b = box(4, h, 4, mat(['#3a3438', '#34383e', '#40383a'][i % 3])); b.position.set(AX + s * 5, h / 2, -2 - i * 4.4); qs.add(b);
    for (let k = 0; k < 3; k++) { const w = box(0.7, 0.9, 0.04, gl(R() > 0.5 ? '#e8c870' : '#24262c')); w.position.set(AX + s * 2.98, 2.2 + k * 1.6, -2 - i * 4.4 + (R() - 0.5) * 2); w.rotation.y = Math.PI / 2; qs.add(w); } }
  const wall = box(6, 3.2, 0.4, mat('#4a4448')); wall.position.set(AX, 1.6, -14); qs.add(wall);
  for (let i = 0; i < 3; i++) { const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 12), mat('#4a5a4a')); bin.position.set(AX - 2.4, 0.45, -12.6 + i * 0.8); qs.add(bin); } }
const LAMP1 = new THREE.PointLight('#ffd8a0', 5, 14); LAMP1.position.set(AX, 4, -9); qs.add(LAMP1);
const COP1 = person(COP, AX, -6, Math.PI);
const SUS1 = person(SUSP, AX + 0.4, -12.8, 0);
const EYES1 = []; for (const k of [-1, 1]) { const e = box(0.08, 0.05, 0.02, gl('#7aff7a')); e.position.set(k * 0.085, 0.27, 0.205); SUS1.userData.head.add(e); EYES1.push(e); }
const SX = AX + 30;
room(SX, 10, 8, '#8a9aa8', '#5a5e66', -6);
{ for (let i = 0; i < 3; i++) { const d = box(1.6, 0.06, 0.9, mat('#8a7a6a')); d.position.set(SX - 3 + i * 3, 0.76, -3.5); qs.add(d); const l = box(1.5, 0.7, 0.06, mat('#5a5a60')); l.position.set(SX - 3 + i * 3, 0.38, -3.9); qs.add(l); }
  const bd = box(3, 1.6, 0.05, mat('#e8e4d8')); bd.position.set(SX + 2, 2.4, -5.86); qs.add(bd);
  for (let i = 0; i < 5; i++) { const pp = box(0.4, 0.5, 0.02, mat(['#f0f0e8', '#f4e0a0', '#dfe8f0'][i % 3])); pp.position.set(SX + 1 + (i % 3) * 0.9, 2.5 + Math.floor(i / 3) * -0.6, -5.82); qs.add(pp); } }
const COP1B = person(COP, SX - 0.6, -2.6, Math.PI / 2 + 0.3);
const MATES1 = [0, 1, 2].map(i => person({ skin: ['#f0c8a8', '#c89878', '#e0b898'][i], hair: '#2a2420', shirt: '#5a6a8a', pants: '#2a2e3a' }, SX + 0.8 + i * 0.7, -2.4 - (i % 2) * 0.6, -Math.PI / 2 - 0.3 + i * 0.2));
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const HAHA1 = tag('まさか', { size: 46, w: 240, h: 110, bg: 'rgba(20,22,28,.85)', sx: 0.6 }); qs.add(HAHA1);
const tNot = tag('追いつめた犯人は、人間じゃなかった', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tNot);
const tNoOne = tag('誰に話しても、信じてもらえない', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tNoOne);

// ---------- 2段目. 街角（x=100）。身ぶり手ぶりでしゃべり続ける刑事 → 名刺のようなカードを差し出す、背広の男の手 ----------
const BX = 100;
{ const g = box(30, 0.04, 20, mat('#6a6a70')); g.position.set(BX, 0.02, -6); qs.add(g); const sw = box(30, 0.14, 4, mat('#9a9a9e')); sw.position.set(BX, 0.07, -5); qs.add(sw);
  for (let i = 0; i < 5; i++) { const h = 7 + R() * 5; const b = box(4.4, h, 3, mat(['#a89080', '#8a7a70', '#b0a090'][i % 3])); b.position.set(BX - 9 + i * 4.6, h / 2, -9); qs.add(b);
    for (let k = 0; k < 6; k++) { const w = box(0.8, 1.0, 0.04, gl('#cfe0f0')); w.position.set(BX - 10.2 + i * 4.6 + (k % 3) * 1.2, 2.2 + Math.floor(k / 3) * 1.8, -7.48); qs.add(w); } }
  const stand = box(1.4, 1.1, 0.8, mat('#c84a3a')); stand.position.set(BX + 3.4, 0.7, -5.6); qs.add(stand); }
const COP2 = person(COP, BX - 0.5, -4.6, 0.5);
const PAL2 = person({ skin: '#e8c0a0', hair: '#4a3a2a', shirt: '#8a6a5a', pants: '#3a3a40' }, BX + 0.6, -4.4, -0.7);
const BUB2 = tag('ぺらぺら', { size: 44, w: 260, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.62 }); qs.add(BUB2);
const HAND2 = new THREE.Group(); { const sl = box(0.2, 0.2, 1.0, mat('#16181c')); HAND2.add(sl); const cuff = box(0.21, 0.21, 0.08, mat('#f0f0f0')); cuff.position.z = 0.52; HAND2.add(cuff);
  const hd = box(0.16, 0.08, 0.2, mat('#e0b898')); hd.position.z = 0.66; HAND2.add(hd); const card = box(0.42, 0.01, 0.26, mat('#f4f4f4')); card.position.set(0, 0.05, 0.8); HAND2.add(card); } qs.add(HAND2);
const tTalk = tag('主人公は、口が達者な若い刑事', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tTalk);
const tInvite = tag('ある男に、秘密の試験に誘われる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tInvite);

// ---------- 3段目. 試験会場（x=160）。いすに座った受験者が並び、ひとりだけ丸 → 書類やカードが1枚ずつ消える ----------
const CX = 160;
room(CX, 12, 10, '#d8dce0', '#8a8e96', -7);
const EXAM3 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = CX - 3.3 + c * 2.2, z = -4.6 + r * 2.2;
  const d = box(1.1, 0.06, 0.7, mat('#e8e4dc')); d.position.set(x, 0.76, z); qs.add(d); const l = box(1.0, 0.7, 0.06, mat('#9a9aa0')); l.position.set(x, 0.38, z - 0.3); qs.add(l);
  const me = r === 1 && c === 1; const p = person(me ? COP : { skin: ['#f0c8a8', '#e0b898', '#c89878'][(r + c) % 3], hair: '#2a2420', shirt: '#4a5a3a', pants: '#3a4a2a' }, x, z + 0.55, Math.PI);
  p.userData.legs.forEach(g => g.rotation.x = -1.5); p.position.y = -0.42; EXAM3.push(p); }
const OK3 = tag('◯', { size: 96, w: 150, h: 150, bg: '#e24050', sx: 0.5 }); qs.add(OK3);
const FILES3 = []; { const cols = ['#f4f0e0', '#e8f0f8', '#f8e8d8', '#e8e8e8']; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const pg = box(1.1, 1.4, 0.03, gl(cols[i], 1)); g.add(pg);
    for (let k = 0; k < 4; k++) { const ln = box(0.8, 0.06, 0.02, gl('#8a8a94', 1)); ln.position.set(0, 0.4 - k * 0.24, 0.02); g.add(ln); }
    const ph = box(0.3, 0.36, 0.02, gl('#9aa0a8', 1)); ph.position.set(-0.3, 0.52, 0.03); g.add(ph); g.position.set(CX + 30 - 1.8 + i * 1.2, 1.7, -3); g.rotation.z = (i - 1.5) * 0.08; qs.add(g); FILES3.push(g); } }
const FP3 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 24), gl('#3a3a44', 1)); qs.add(FP3);
const tOnly = tag('合格したのは、ただひとり', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tOnly);
const tErase = tag('過去の記録は、すべて消される', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tErase);

// ---------- 4段目. 車の中（x=220）。だまって前を見るベテランと、しゃべる若者 → 公園の大きな布の下に何か、気づかず歩く人たち ----------
const DX = 220;
{ const g = box(30, 0.04, 20, mat('#3a3e46')); g.position.set(DX, 0.02, -6); qs.add(g);
  const car = box(2.4, 0.9, 4.4, mat('#14161a')); car.position.set(DX, 0.6, -4); qs.add(car); const roof = box(2.2, 0.08, 2.4, mat('#14161a')); roof.position.set(DX, 2.2, -4.2); qs.add(roof);
  for (const s of [-1, 1]) { const pl = box(0.08, 1.2, 0.08, mat('#14161a')); pl.position.set(DX + s * 1.05, 1.6, -3.0); qs.add(pl); }
  const ws = box(2.1, 1.1, 0.03, gl('#8ab0d0', 0.25)); ws.position.set(DX, 1.65, -2.98); ws.rotation.x = -0.25; qs.add(ws); }
const VET4 = person(VET, DX - 0.5, -4.2, 0); VET4.position.y = 0.1; VET4.userData.legs.forEach(l => l.rotation.x = -1.5);
const COP4 = person(AGENT, DX + 0.5, -4.2, 0); COP4.position.y = 0.1; COP4.userData.legs.forEach(l => l.rotation.x = -1.5);
const BUB4 = tag('ぺらぺら', { size: 44, w: 260, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.62 }); qs.add(BUB4);
const DOT4 = tag('…', { size: 60, w: 150, h: 110, bg: 'rgba(20,22,28,.85)', sx: 0.42 }); qs.add(DOT4);
const PX = DX + 30;
{ const g = box(30, 0.04, 20, mat('#5a8a4a')); g.position.set(PX, 0.02, -6); qs.add(g); const path = box(30, 0.05, 2, mat('#b0a890')); path.position.set(PX, 0.04, -2.5); qs.add(path);
  for (let i = 0; i < 6; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3, 8), mat('#3a6a3a')); tr.position.set(PX - 10 + i * 4, 2.2, -10); qs.add(tr); } }
const SHEET4 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d8d4c8')); SHEET4.scale.set(1.3, 1.0, 1); SHEET4.position.set(PX, 0, -5.4); qs.add(SHEET4);
const WALK4 = [0, 1, 2].map(i => person({ skin: ['#f0c8a8', '#c89878', '#e8c0a0'][i], hair: '#3a2a20', shirt: ['#e8a040', '#5a8ac8', '#c85a6a'][i], pants: '#3a3a44', long: i === 1, skirt: i === 1 }, PX - 3 + i * 1.4, -2.5, Math.PI / 2));
const tPartner = tag('組むのは、無口なベテランの相棒', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tPartner);
const tHide = tag('仕事は、ある秘密を世間から隠すこと', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tHide);

// ---------- 5段目. テレビの部屋（x=300）1997 → 人ごみの中に、ひそかにまぎれる丸い宇宙人たち ----------
const EX = 300;
room(EX, 10, 8, '#c8bca8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#8a6ab0', pants: '#4a4a5a' }, EX, -1.4, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N97 = tag('1997', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N97);
const CROWDX = EX + 30;
{ const g = box(30, 0.04, 20, mat('#8a8a90')); g.position.set(CROWDX, 0.02, -6); qs.add(g);
  for (let i = 0; i < 5; i++) { const h = 8 + R() * 4; const b = box(4.4, h, 3, mat(['#a8a0a0', '#9098a8', '#b0a898'][i % 3])); b.position.set(CROWDX - 9 + i * 4.6, h / 2, -12); qs.add(b); } }
const CROWD5 = []; for (let i = 0; i < 12; i++) { const p = person({ skin: ['#f0c8a8', '#c89878', '#e8c0a0', '#7a5238'][i % 4], hair: ['#2a2420', '#6a4a2a', '#1a1a1a'][i % 3], shirt: ['#e8a040', '#5a8ac8', '#c85a6a', '#6aa86a', '#d8d0c0'][i % 5], pants: '#3a3a44', long: i % 3 === 0, skirt: i % 4 === 0 }, CROWDX - 5 + (i % 6) * 2 + (R() - 0.5), -4 - Math.floor(i / 6) * 2.4, (R() - 0.5) * 2); p.userData.ph = R() * 6; CROWD5.push(p); }
const ALI5 = [['#7ac85a', -1.7, -2.4], ['#a87ad8', 0.5, -4.6], ['#e8a050', 1.9, -2.2]].map(([c, x, z]) => { const a = alien(c, 1.1); a.position.set(CROWDX + x, 0, z); return a; });
const t1997 = tag('1997年の、アメリカの映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t1997);
const tAlien = tag('地球には、1500の宇宙人が暮らしている', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tAlien);

// ---------- 6段目. 決め手（x=360）。白い廊下を歩く、黒いスーツとサングラスの2人 → ペン型の道具が光り、見ていた人たちがぽかん ----------
const FX = 360;
room(FX, 6, 24, '#eef0f2', '#d8dce0', -20);
{ for (let i = 0; i < 6; i++) { const lt = box(1.6, 0.04, 0.6, gl('#ffffff')); lt.position.set(FX, 4.9, -18 + i * 3.6); qs.add(lt); } }
const VET6 = person(VET, FX - 0.5, -6, 0); const COP6 = person(AGENT, FX + 0.5, -6, 0); shades(VET6); shades(COP6);
const PEN6 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 10), new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: 0.8, roughness: 0.25 })); PEN6.add(b);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), gl('#ffffff')); tip.position.y = 0.27; PEN6.add(tip); } qs.add(PEN6);
const FLASH6 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), gl('#ffffff', 0.0)); qs.add(FLASH6);
const WIT6X = FX + 30;
{ const g = box(30, 0.04, 20, mat('#6a6a70')); g.position.set(WIT6X, 0.02, -6); qs.add(g);
  for (let i = 0; i < 4; i++) { const h = 7 + R() * 3; const b = box(4.4, h, 3, mat(['#a89080', '#8a7a70', '#b0a090'][i % 3])); b.position.set(WIT6X - 7 + i * 4.6, h / 2, -10); qs.add(b); } }
const WIT6 = [0, 1, 2].map(i => person({ skin: ['#f0c8a8', '#c89878', '#e8c0a0'][i], hair: '#3a2a20', shirt: ['#e8a040', '#5a8ac8', '#c85a6a'][i], pants: '#3a3a44', long: i === 2, skirt: i === 2 }, WIT6X - 1.2 + i * 1.2, -5, 0));
const HUH6 = tag('？？？', { size: 50, w: 280, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.65 }); qs.add(HUH6);
const tSuit = tag('制服は、黒いスーツとサングラス', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tSuit);
const tFlash = tag('見た人の記憶は、光で消す', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tFlash);

// ---------- shots ----------
const ALL = [tNot, tNoOne, tTalk, tInvite, tOnly, tErase, tPartner, tHide, t1997, tAlien, tSuit, tFlash, Q1, HAHA1, BUB2, OK3, BUB4, DOT4, N97, HUH6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotAlley(t, quiz = 0) { // 1段目 0〜9：追いつめた犯人は、人間じゃなかった。誰に話しても、信じてもらえない（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.2 : t;
  if (k < 4.4) { S.aim(AX, -9); S.hemi.intensity = 0.85; S.key.intensity = 0.5; S.darken(0.6, '#04060c');
    COP1.position.set(AX, 0, lerp(-6, -10.2, ease(clamp(k / 2.2)))); poseWalk(COP1, k * 9, k < 2.2 ? 1 : 0); COP1.rotation.y = Math.PI;
    COP1.userData.arms[1].rotation.x = k > 2.2 ? -1.5 : COP1.userData.arms[1].rotation.x;
    SUS1.userData.head.rotation.y = k > 2.4 ? 0 : 0.6; EYES1.forEach(e => e.visible = true);
    const u = ease(clamp(k / 4.4)); look(AX + lerp(-1.4, -0.9, u), lerp(1.7, 1.75, u), lerp(-8.2, -9.6, u), AX + 0.3, 1.5, -12.8, 54);
    Q1.position.set(AX - 0.45, 2.15, -12.4); Q1.userData.pop(quiz ? 0 : (k > 2.8 ? (k - 2.8) / 0.3 : 0)); }
  else { S.aim(SX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    const c = k - 4.4; COP1B.userData.arms.forEach((a, i) => a.rotation.x = -1.2 + Math.sin(c * 6 + i * 2) * 0.5);
    MATES1.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.z = 0); p.userData.arms[0].rotation.x = -0.3; p.userData.head.rotation.z = Math.sin(c * 2 + i) * 0.15; p.userData.arms.forEach((a, j) => a.rotation.z = (j ? -1 : 1) * 0.7 * ease(clamp((c - 0.8) / 0.4))); });
    HAHA1.position.set(SX + 1.6, 2.6, -2.6); HAHA1.userData.pop((c - 1.0) / 0.3);
    const v = ease(clamp(c / 4.6)); look(SX + lerp(0.4, 0.2, v), lerp(1.9, 1.8, v), lerp(2.4, 1.6, v), SX + 0.4, 1.3, -2.6, 58); }
  pin(tNot, 1.05); pin(tNoOne, 1.05);
  if (!quiz) { tNot.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tNot.visible = false; tNoOne.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotStreet(t) { // 2段目 9〜17：主人公は、口が達者な若い刑事。ある男に、秘密の試験に誘われる
  base(); S.aim(BX, -5); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
  COP2.userData.arms.forEach((a, i) => a.rotation.x = -1.0 + Math.sin(t * 7 + i * 2) * 0.6); COP2.userData.head.rotation.x = Math.sin(t * 9) * 0.08;
  PAL2.userData.head.rotation.z = 0.15;
  if (t < 4.3) { BUB2.position.set(BX - 0.45, 2.05, -4.4); BUB2.userData.pop((t - 0.8) / 0.3); HAND2.visible = false;
    const u = ease(t / 4.3); look(BX + lerp(-0.2, 0.0, u), lerp(1.7, 1.65, u), lerp(-1.2, -1.8, u), BX, 1.5, -4.5, 56); }
  else { const c = t - 4.3; HAND2.visible = true; HAND2.position.set(BX - 0.4, 1.25, lerp(-1.6, -2.8, ease(clamp(c / 0.8)))); HAND2.rotation.y = 0;
    COP2.userData.arms.forEach(a => a.rotation.x = -0.3); COP2.userData.head.rotation.x = 0.15; COP2.rotation.y = Math.PI * 0.95 + 0.0;
    COP2.position.set(BX - 0.4, 0, -4.4);
    const v = ease(clamp(c / 3.7)); look(BX + lerp(0.9, 0.7, v), lerp(1.75, 1.7, v), lerp(-0.2, -0.6, v), BX - 0.4, 1.4, -3.6, 56); }
  pin(tTalk, 1.05); pin(tInvite, 1.05);
  tTalk.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTalk.visible = false; tInvite.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotExam(t) { // 3段目 17〜25：合格したのは、ただひとり。過去の記録は、すべて消される
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    EXAM3.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = -1.1); p.userData.head.rotation.x = 0.35; });
    const me = EXAM3[5]; me.userData.head.rotation.x = t > 1.8 ? -0.1 : 0.35;
    OK3.position.set(me.position.x, 2.5, me.position.z); OK3.userData.pop((t - 2.0) / 0.3);
    const u = ease(t / 4.3); look(CX + lerp(0.8, 0.2, u), lerp(3.6, 3.0, u), lerp(2.6, 1.6, u), CX - 0.8, 1.0, -3.6, 56); }
  else { const c = t - 4.3; S.aim(CX + 30, -3); S.hemi.intensity = 1.1; S.key.intensity = 1.0; S.darken(0.6, '#0a0c14');
    FILES3.forEach((f, i) => { const k = clamp((c - 0.5 - i * 0.6) / 0.5); f.children.forEach(m => m.material.opacity = 1 - k); f.visible = k < 1; f.position.y = 1.7 + k * 0.3; });
    FP3.position.set(CX + 30 + 2.9, 1.3, -3); const kf = clamp((c - 3.0) / 0.4); FP3.material.opacity = 1 - kf; FP3.visible = kf < 1;
    const v = ease(clamp(c / 3.7)); look(CX + 30 + 0.4, 1.8, lerp(1.6, 1.3, v), CX + 30 + 0.4, 1.6, -3, 56); }
  pin(tOnly, 1.05); pin(tErase, 1.05);
  tOnly.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tOnly.visible = false; tErase.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPartner(t) { // 4段目 25〜33：組むのは、無口なベテランの相棒。仕事は、ある秘密を世間から隠すこと
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.5, '#0a0c14');
    COP4.userData.arms.forEach((a, i) => a.rotation.x = -1.0 + Math.sin(t * 7 + i * 2) * 0.5); COP4.userData.head.rotation.y = -0.4;
    BUB4.position.set(DX + 0.45, 2.2, -4.0); BUB4.userData.pop((t - 0.8) / 0.3); DOT4.position.set(DX - 0.75, 2.2, -4.0); DOT4.userData.pop((t - 2.0) / 0.3);
    const u = ease(t / 4.3); look(DX + lerp(0.2, 0.0, u), lerp(1.95, 1.9, u), lerp(-0.4, -1.0, u), DX, 1.4, -4.2, 58); }
  else { const c = t - 4.3; S.aim(PX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
    SHEET4.scale.y = 1.0 + Math.sin(c * 5) * 0.06; SHEET4.position.x = PX + Math.sin(c * 3.3) * 0.05;
    WALK4.forEach((p, i) => { p.position.x = PX - 4.4 + i * 1.6 + c * 0.9; poseWalk(p, c * 7 + i, 1); });
    const v = ease(clamp(c / 3.7)); look(PX + lerp(-1.0, -0.4, v), lerp(2.0, 1.9, v), lerp(3.6, 3.0, v), PX, 1.0, -4.0, 56); }
  pin(tPartner, 1.05); pin(tHide, 1.05);
  tPartner.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPartner.visible = false; tHide.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotEarth(t) { // 5段目 33〜42：1997年の、アメリカの映画。地球には、1500の宇宙人が暮らしている
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.58 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N97.position.set(EX, 1.3, -4.6); N97.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(CROWDX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
    CROWD5.forEach((p, i) => { poseWalk(p, c * 6 + p.userData.ph, 0.6); });
    ALI5.forEach((a, i) => { const k = ease(clamp((c - 0.6 - i * 0.6) / 0.4)); a.scale.setScalar(0.001 + k * 1.1); a.position.y = Math.abs(Math.sin(c * 4 + i)) * 0.12; a.rotation.y = Math.sin(c * 2 + i) * 0.4; });
    const v = ease(clamp(c / 4.7)); look(CROWDX + lerp(0.6, 0.2, v), lerp(3.2, 2.9, v), lerp(5.4, 4.4, v), CROWDX, 0.9, -4.4, 58); }
  pin(t1997, 1.05); pin(tAlien, 1.05);
  t1997.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1997.visible = false; tAlien.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSuits(t) { // 6段目 42〜49（決め手）：制服は、黒いスーツとサングラス。見た人の記憶は、光で消す
  base(); lift(0);
  const fl = t > 3.4;
  if (!fl) { S.aim(FX, -6); S.hemi.intensity = 1.3; S.key.intensity = 1.0;
    [VET6, COP6].forEach((p, i) => { p.position.z = -6 + t * 0.9; poseWalk(p, t * 6 + i * 0.4, 1); p.rotation.y = 0; });
    const u = ease(t / 3.4); look(FX + lerp(0.6, 0.3, u), lerp(1.75, 1.7, u), lerp(-0.4, 0.4, u) + t * 0.9, FX, 1.6, -6 + t * 0.9, 50); }
  else { const c = t - 3.4; S.aim(WIT6X, -5); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
    PEN6.position.set(WIT6X, 1.7, -2.4); PEN6.rotation.x = Math.PI / 2;
    const f = clamp((c - 0.5) / 0.15) * (1 - clamp((c - 0.9) / 0.6)); FLASH6.position.set(WIT6X, 1.7, -3.0); FLASH6.scale.setScalar(0.3 + f * 3); FLASH6.material.opacity = f * 0.9;
    WIT6.forEach((p, i) => { p.userData.head.rotation.z = c > 1.4 ? Math.sin(c * 2 + i) * 0.2 : 0; p.userData.arms.forEach(a => a.rotation.x = c > 1.4 ? 0 : -0.4); });
    HUH6.position.set(WIT6X, 2.8, -4.8); HUH6.userData.pop((c - 1.6) / 0.3);
    const v = ease(clamp(c / 3.6)); look(WIT6X + lerp(0.5, 0.2, v), lerp(1.9, 1.85, v), lerp(-0.4, -1.0, v), WIT6X, 1.5, -5, 60); }
  pin(tSuit, 1.05); pin(tFlash, 1.05);
  if (!fl) tSuit.userData.pop((t - 0.3) / 0.35); else tFlash.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（路地に戻る）
  shotAlley(3.2, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotAlley(t, 0) },
  { a: 9, b: 17, f: shotStreet },
  { a: 17, b: 25, f: shotExam },
  { a: 25, b: 33, f: shotPartner },
  { a: 33, b: 42, f: shotEarth },
  { a: 42, b: 49, f: shotSuits },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '追いつめた犯人は、<br>人間じゃなかった。'],
  [4.6, 9.0, '誰に話しても、<br>信じてもらえない。'],
  [9.2, 13.2, '主人公は、口が達者な<br>若い刑事。'],
  [13.2, 17.0, 'ある男に、<br>秘密の試験に誘われる。'],
  [17.2, 21.0, '合格したのは、<br>ただひとり。'],
  [21.0, 25.0, '過去の記録は、<br>すべて消される。'],
  [25.2, 29.0, '組むのは、無口な<br>ベテランの相棒。'],
  [29.0, 33.0, '仕事は、ある秘密を<br>世間から隠すこと。'],
  [33.2, 37.4, '1997年の、<br>アメリカの映画。'],
  [37.4, 41.8, '地球には、1500の<br>宇宙人が暮らしている。'],
  [42.2, 45.6, '制服は、黒いスーツと<br>サングラス。'],
  [45.6, 49.0, '見た人の記憶は、<br>光で消す。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>メン・イン・ブラック。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q213', v2: true, answer: 'メン・イン・ブラック',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 21310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 19.2, 21.4, 25.6, 29.4, 37.6, 42.4, 45.9, 56.4],
    sfx: [[0.2, 'whoosh'], [2.6, 'drone', 0.4], [4.4, 'whoosh'], [9.0, 'whoosh'], [10.0, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [19.2, 'meter', 0.4], [21.4, 'poof', 0.5], [25.0, 'whoosh'], [27.2, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [38.4, 'bubble'], [42.0, 'whoosh'], [45.9, 'poof', 0.6], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'メン・イン・ブラック': 'メン、イン、ブラック', '追いつめた犯人': 'おいつめたはんにん', '人間じゃなかった': 'にんげんじゃなかった', '誰に話しても': 'だれにはなしても', '信じてもらえない': 'しんじてもらえない', '主人公': 'しゅじんこう', '口が達者な': 'くちがたっしゃな', '若い刑事': 'わかいけいじ', 'ある男に': 'あるおとこに', '秘密の試験': 'ひみつのしけん', '誘われる': 'さそわれる', '合格した': 'ごうかくした', 'ただひとり': 'ただひとり', '過去の記録': 'かこのきろく', 'すべて消される': 'すべてけされる', '組む': 'くむ', '無口な': 'むくちな', 'ベテランの相棒': 'ベテランのあいぼう', '仕事': 'しごと', 'ある秘密を': 'あるひみつを', '世間から隠す': 'せけんからかくす', '1997年': 'せんきゅうひゃくきゅうじゅうななねん', 'アメリカの映画': 'アメリカのえいが', '地球には': 'ちきゅうには', '1500の': 'せんごひゃくの', '宇宙人': 'うちゅうじん', '暮らしている': 'くらしている', '制服': 'せいふく', '黒いスーツ': 'くろいスーツ', 'サングラス': 'サングラス', '見た人の記憶': 'みたひとのきおく', '光で消す': 'ひかりでけす', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n追いつめた犯人は、人間じゃなかった。誰に話しても、信じてもらえない。主人公は、口が達者な若い刑事。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', '洋画', '映画好き'],
  },
});
applyQuizCards({ answer: 'メン・イン・<br>ブラック', info: 'U-NEXT・Hulu｜映画・97分', answerSize: 104 });
