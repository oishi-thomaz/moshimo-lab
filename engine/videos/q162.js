import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #162 【推しの子】（アニメ・日本・2023年4月12日〜・第1期 全11話。Prime Video・Hulu ほかで見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/tui-shinozi（Amazon Prime Video, Disney Plus, Hulu, Netflix, U-NEXT で見放題）で2026/11/30確認。
//   Filmarks 4.1・レビュー42,884件 filmarks.com/animes/3613/4883）
// 確かめた事実（2026/11/30）：
//   ・JustWatch の作品紹介：「この芸能界(せかい)において嘘は武器だ」地方都市で働く産婦人科医・ゴロー。ある日"推し"のアイドル「B小町」のアイが
//     彼の前に現れた。彼女はある禁断の秘密を抱え……
//   ・公式サイト ichigoproduction.com/Season1/story/ ：「この芸能界において嘘は武器だ」。『アイの隠し子であること』『前世の記憶を持つこと』
//     2つの大きな秘密を抱えた兄妹の物語
//   ・Filmarks：2023年4月12日〜・制作 動画工房・原作 赤坂アカ×横槍メンゴ（集英社）・オープニング YOASOBI「アイドル」。
//     第1話：産婦人科医の患者が、推しのアイドルだったところから物語が始まる
//   ・Billboard JAPAN billboard-japan.com/d_news/detail/126333 ：主題歌「アイドル」は 2023年6月10日付の米ビルボード Global Excl. U.S. で、
//     日本語楽曲で初めて1位
// 構成（ヒント6段）：1 田舎の病院に、テレビで見るアイドルがやって来た・しかも、だれにも言えない秘密を抱えて → 2 主人公はこの病院の産婦人科の先生・じつはその子の大ファン
//   → 3 きらびやかな舞台のうらがわ・この世界では、うそは武器になる → 4 ある双子の兄と妹・2人は大きな秘密を2つ抱えている
//   → 5 2023年に始まった日本のアニメ・主題歌は日本語の曲で初めて世界のチャート1位 → 6 決め手：主人公が生まれ変わった先は……・大好きなアイドルの子ども
// 第1話の結末（アイドルの身に起きること）・その後の展開・犯人は言わない。登場人物・グループの名前は出さない。アニメの絵・キャラクターの見た目
//   （星の形の瞳など）・ロゴ・主題歌の音は使わない。人は汎用の3D
const S = quizStage({ bg: '#141626', floor: '#2a2c38', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(16210);

const IDOL = { skin: '#f8dcc4', hair: '#5a2a6a', shirt: '#2a2a34', pants: '#2a2a34', long: true, skirt: true };
const DOC = { skin: '#e8c09a', hair: '#2a2018', shirt: '#f4f4f4', pants: '#4a5a6a' };
const KID_B = { skin: '#f8dcc4', hair: '#e8d070', shirt: '#2a3a5a', pants: '#2a2a30', scale: 0.62 };
const KID_G = { skin: '#f8dcc4', hair: '#e8d070', shirt: '#c85a7a', pants: '#c85a7a', long: true, skirt: true, scale: 0.62 };
const FANS = [{ skin: '#f1c9a5', hair: '#1a1410', shirt: '#3a3e4a', pants: '#2a2a30' }, { skin: '#e8c09a', hair: '#3a2418', shirt: '#4a3a5a', pants: '#2a2a30', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#2a2018', shirt: '#3a4a3a', pants: '#2a2a30' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function disguise(p) { const cap = box(0.46, 0.1, 0.46, mat('#1a1a22')); cap.position.y = 0.52; p.userData.head.add(cap); const br = box(0.44, 0.03, 0.18, mat('#1a1a22')); br.position.set(0, 0.48, 0.28); p.userData.head.add(br);
  const gs = box(0.36, 0.08, 0.02, mat('#0a0a0e')); gs.position.set(0, 0.28, 0.205); p.userData.head.add(gs); const mk = box(0.26, 0.14, 0.02, mat('#f4f4f4')); mk.position.set(0, 0.12, 0.2); p.userData.head.add(mk); }
function coat(p) { const c = box(0.54, 0.78, 0.3, mat('#fafafa')); c.position.y = 1.08; p.add(c); }
function penlight(c) { const g = new THREE.Group(); const h = box(0.05, 0.12, 0.05, mat('#2a2a30')); g.add(h); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 10), gl(c)); s.position.y = 0.22; g.add(s); return g; }
function star(c, r = 0.3) { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } return new THREE.Mesh(new THREE.ShapeGeometry(sh), gl(c)); }

// ---------- 1段目. 夜の田舎の病院のロビー（x=0）。長いす・受付、窓の外は暗い山。帽子とサングラスとマスクの少女が入ってくる ----------
{ const fl = box(12, 0.04, 10, mat('#b8c0bc')); fl.position.set(0, 0.03, -4); qs.add(fl); const wl = box(12, 4, 0.3, mat('#d8e0dc')); wl.position.set(0, 2, -8); qs.add(wl);
  for (let i = 0; i < 3; i++) { const w = box(1.8, 1.4, 0.06, gl('#0a1020')); w.position.set(-4 + i * 4, 2.3, -7.83); qs.add(w); const m = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.6, 4), gl('#1a2a2a')); m.position.set(-4 + i * 4, 1.85, -7.78); qs.add(m); }
  for (let i = 0; i < 2; i++) { const bn = box(2.4, 0.1, 0.6, mat('#5a7a8a')); bn.position.set(-3 + i * 6, 0.45, -5.6); qs.add(bn); const bb = box(2.4, 0.5, 0.1, mat('#5a7a8a')); bb.position.set(-3 + i * 6, 0.7, -5.9); qs.add(bb); }
  const cn = box(2.4, 1.0, 0.7, mat('#c8b08a')); cn.position.set(3.4, 0.5, -3.0); qs.add(cn);
  const L = new THREE.PointLight('#e8fff4', 1.8, 12); L.position.set(0, 3.6, -3); qs.add(L); }
const GIRL1 = person(IDOL, -1.2, -1.9, Math.PI * 0.85); disguise(GIRL1);
const NURSE1 = person({ skin: '#f1c9a5', hair: '#2a2018', shirt: '#f4c8d8', pants: '#f4c8d8', long: true }, 3.4, -3.9, 0);
const TV1 = box(1.4, 0.8, 0.06, mat('#111114')); TV1.position.set(0, 2.8, -7.8); qs.add(TV1);
const TVS1 = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.7), new THREE.MeshBasicMaterial({ color: '#ff7ac8' })); TVS1.position.set(0, 2.8, -7.76); qs.add(TVS1);
const STAR1 = star('#ffe070', 0.18); STAR1.position.set(0, 2.8, -7.74); qs.add(STAR1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#8e5bd0', sx: 0.5 }); qs.add(Q1);
const tCome = tag('田舎の病院に、テレビで見るアイドルが来た', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCome);
const tSecret = tag('しかも、だれにも言えない秘密を抱えて', { size: 40, w: 980, bg: '#8e5bd0', sx: 2.1 }); qs.add(tSecret);

// ---------- 2段目. 診察室（x=50）。白衣の先生、机の引き出しから光るペンライト ----------
const AX = 50;
{ const fl = box(10, 0.04, 8, mat('#c8d0cc')); fl.position.set(AX, 0.03, -4); qs.add(fl); const wl = box(10, 4, 0.3, mat('#e4ece8')); wl.position.set(AX, 2, -7); qs.add(wl);
  const dk = box(1.8, 0.08, 0.8, mat('#b8a888')); dk.position.set(AX - 0.6, 0.78, -5.2); qs.add(dk); const dl = box(1.7, 0.74, 0.7, mat('#a89878')); dl.position.set(AX - 0.6, 0.37, -5.2); qs.add(dl);
  const pc = box(0.7, 0.45, 0.05, mat('#1a1a1e')); pc.position.set(AX - 1.0, 1.08, -5.5); qs.add(pc); const ps = box(0.64, 0.38, 0.01, gl('#8ad0f0')); ps.position.set(AX - 1.0, 1.08, -5.47); qs.add(ps);
  const bd = box(0.9, 0.5, 2.0, mat('#f0f0f0')); bd.position.set(AX + 2.6, 0.45, -5.0); qs.add(bd); const cu = box(0.04, 2.4, 2.4, mat('#a8d0e0')); cu.position.set(AX + 1.6, 1.4, -4.4); qs.add(cu);
  const L = new THREE.PointLight('#fff8f0', 1.8, 10); L.position.set(AX, 3.4, -3); qs.add(L); }
const DOC2 = person(DOC, AX + 0.2, -4.4, -0.5); coat(DOC2);
const PEN2 = penlight('#ff6ab8'); qs.add(PEN2);
const GLOW2 = new THREE.PointLight('#ff6ab8', 0, 3); qs.add(GLOW2);
const tDoc = tag('主人公は、この病院の産婦人科の先生', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tDoc);
const tFan = tag('じつは、その子の大ファン', { size: 52, w: 760, bg: '#8e5bd0', sx: 1.8 }); qs.add(tFan);

// ---------- 3段目. ライブ会場の舞台そで（x=100）。まぶしい舞台と客席の光の海、そでの暗がりに黒い服の大人たち ----------
const BX = 100;
{ const st = box(10, 0.6, 5, mat('#2a2a34')); st.position.set(BX, 0.3, -6); qs.add(st);
  const bk = box(10, 6, 0.3, mat('#14141c')); bk.position.set(BX, 3, -8.6); qs.add(bk);
  for (let i = 0; i < 7; i++) { const b = box(0.12, 4.6, 0.12, gl(['#ff6ab8', '#6ad0ff', '#ffe070'][i % 3])); b.position.set(BX - 4.2 + i * 1.4, 2.9, -8.4); qs.add(b); }
  for (const s of [-1, 1]) { const cu = box(1.4, 6, 0.3, mat('#5a1a2a')); cu.position.set(BX + s * 5.4, 3, -5.4); qs.add(cu); } }
const SPOT3 = []; for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 20, 1, true), gl(['#ff8ad0', '#ffffff', '#8ad8ff'][i], 0.16)); c.position.set(BX - 2.6 + i * 2.6, 3.6, -6); qs.add(c); SPOT3.push(c); }
const SINGER3 = person({ skin: '#f8dcc4', hair: '#5a2a6a', shirt: '#ff8ad0', pants: '#ff8ad0', long: true, skirt: true }, BX, -6.2, 0, 0.6);
const SEA3 = []; for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), gl(['#ff6ab8', '#6ad0ff', '#ffe070', '#ffffff'][i % 4])); s.position.set(BX - 5 + (i % 10) * 1.1, 1.3 + R() * 0.3, -0.5 - Math.floor(i / 10) * 0.8); qs.add(s); SEA3.push(s); }
const SUITS3 = [0, 1].map(i => person({ skin: '#e8c09a', hair: '#1a1410', shirt: '#1a1a1e', pants: '#1a1a1e', tie: true }, BX + 5.0 + i * 0.6, -3.6 - i * 0.6, -0.8 - i * 0.3, 0.6));
const tBack = tag('きらびやかな舞台の、うらがわ', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tBack);
const tLie = tag('この世界では、うそは武器になる', { size: 46, w: 860, bg: '#8e5bd0', sx: 1.95 }); qs.add(tLie);

// ---------- 4段目. 夕方の子ども部屋（x=150）。テレビの前に並んですわる小さな双子、宙に浮かぶ2つの鍵 ----------
const CX = 150;
{ const fl = box(9, 0.04, 8, mat('#c8a888')); fl.position.set(CX, 0.03, -3); qs.add(fl); const wl = box(9, 3.6, 0.2, mat('#f0dcc8')); wl.position.set(CX, 1.8, -6.6); qs.add(wl);
  const win = box(1.8, 1.4, 0.05, gl('#ffb070')); win.position.set(CX + 2.6, 2.1, -6.45); qs.add(win);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.8, 28), mat('#e8c8d8')); rug.rotation.x = -Math.PI / 2; rug.position.set(CX, 0.06, -3.4); qs.add(rug);
  const L = new THREE.PointLight('#ffc890', 1.8, 10); L.position.set(CX + 2, 3, -2); qs.add(L); }
const TV4 = box(1.8, 1.1, 0.1, mat('#121214')); TV4.position.set(CX - 0.4, 1.1, -6.2); qs.add(TV4);
const TVS4 = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.96), new THREE.MeshBasicMaterial({ color: '#ff8ad0' })); TVS4.position.set(CX - 0.4, 1.1, -6.14); qs.add(TVS4);
const TWINS4 = [person(KID_B, CX - 0.8, -3.4, Math.PI), person(KID_G, CX - 0.0, -3.4, Math.PI)];
TWINS4.forEach(p => { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.3; });
const LOCK4 = [0, 1].map(i => { const g = new THREE.Group(); const b = box(0.3, 0.26, 0.1, gl('#e6b450')); g.add(b); const sh = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 16, Math.PI), gl('#c8c8d0')); sh.position.y = 0.13; g.add(sh); qs.add(g); return g; });
const tTwins = tag('主人公は、ある双子の兄', { size: 52, w: 760, bg: '#14161c', sx: 1.8 }); qs.add(tTwins);
const tTwo = tag('兄と妹は、大きな秘密を2つ抱えている', { size: 40, w: 980, bg: '#8e5bd0', sx: 2.1 }); qs.add(tTwo);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、宙に浮かぶ地球儀と「1」の札 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a5a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#8a6aba' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#b08aff', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const GLOBE5 = new THREE.Group(); { const s = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), mat('#3a7ac8')); GLOBE5.add(s);
  for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mat('#5aa04a')); const a = i * 1.3, b = (i % 3 - 1) * 0.5; c.position.set(Math.cos(a) * Math.cos(b) * 0.34, Math.sin(b) * 0.34, Math.sin(a) * Math.cos(b) * 0.34); GLOBE5.add(c); } }
GLOBE5.position.set(DX + 0.8, 1.55, -3.4); qs.add(GLOBE5);
const N1 = tag('1位', { size: 90, w: 220, h: 150, bg: '#e6b450', color: '#14161c', sx: 0.55 }); qs.add(N1);
const t2023 = tag('2023年に始まった、日本のアニメ', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2023);
const tChart = tag('主題歌は、日本語の曲で初の世界チャート1位', { size: 36, w: 1000, bg: '#8e5bd0', sx: 2.15 }); qs.add(tChart);

// ---------- 6段目. 夜明けの新生児室（x=250）。ゆりかごの赤ちゃん、窓の外で光るペンライト、天井で回る星のモビール ----------
const EX = 250;
{ const fl = box(9, 0.04, 8, mat('#e8e0e8')); fl.position.set(EX, 0.03, -3); qs.add(fl); const wl = box(9, 3.6, 0.2, mat('#f4e8f0')); wl.position.set(EX, 1.8, -6.6); qs.add(wl);
  const win = box(2.4, 1.4, 0.05, gl('#ffc8a0')); win.position.set(EX + 2.2, 2.1, -6.45); qs.add(win);
  const L = new THREE.PointLight('#ffd8e8', 2.0, 10); L.position.set(EX, 3, -2); qs.add(L); }
const CRIB6 = new THREE.Group(); { const b = box(1.2, 0.08, 0.8, mat('#f4f0e8')); b.position.y = 0.7; CRIB6.add(b);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lg = box(0.06, 0.9, 0.06, mat('#f4f0e8')); lg.position.set(sx * 0.57, 0.45, sz * 0.37); CRIB6.add(lg); }
  for (let i = 0; i < 9; i++) for (const sz of [-1, 1]) { const r = box(0.03, 0.4, 0.03, mat('#f4f0e8')); r.position.set(-0.52 + i * 0.13, 0.94, sz * 0.37); CRIB6.add(r); }
  const bl = box(1.0, 0.1, 0.6, mat('#f8c8d8')); bl.position.y = 0.78; CRIB6.add(bl); }
CRIB6.position.set(EX, 0, -3.6); qs.add(CRIB6);
const BABY6 = new THREE.Group(); { const hd = box(0.24, 0.22, 0.22, mat('#f8dcc4')); hd.position.y = 0.92; BABY6.add(hd); const hr = box(0.25, 0.06, 0.23, mat('#e8d070')); hr.position.y = 1.04; BABY6.add(hr);
  for (const s of [-1, 1]) { const e = box(0.04, 0.04, 0.01, mat('#121212')); e.position.set(s * 0.05, 0.93, 0.112); BABY6.add(e); } }
BABY6.position.set(EX - 0.1, 0, -3.5); qs.add(BABY6);
const MOB6 = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = star(['#ffe070', '#ff8ad0', '#8ad8ff'][i % 3], 0.12); const a = i / 5 * Math.PI * 2; s.position.set(Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4); MOB6.add(s); }
MOB6.position.set(EX, 1.75, -3.6); qs.add(MOB6);
const PEN6 = penlight('#ff6ab8'); PEN6.position.set(EX + 0.62, 1.15, -3.25); PEN6.rotation.z = -0.4; qs.add(PEN6);
const HEART6 = tag('♥', { size: 80, w: 130, h: 130, bg: '#ff6ab8', sx: 0.28 }); qs.add(HEART6);
const tReborn = tag('主人公が生まれ変わった先は……', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tReborn);
const tChild = tag('大好きなアイドルの、子ども', { size: 50, w: 800, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(tChild);

// ---------- shots ----------
const ALL = [tCome, tSecret, tDoc, tFan, tBack, tLie, tTwins, tTwo, t2023, tChart, tReborn, tChild, Q1, N1, HEART6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); PEN2.visible = false; LOCK4.forEach(g => g.visible = false); }

function shotLobby(t, quiz = 0) { // 1段目 0〜9：田舎の病院に、テレビで見るアイドルが来た。しかも、だれにも言えない秘密を抱えて（0秒目がサムネ）
  base(); S.aim(0, -4); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.5; S.darken(0.4, '#04060a');
  const k = quiz ? 1 : ease(clamp(t / 4.4)); GIRL1.position.set(-1.2 + k * 0.6, 0, -1.9 - k * 1.2); GIRL1.rotation.y = lerp(Math.PI * 0.85, Math.PI * 0.8, k);
  if (!quiz && t < 4.4) poseWalk(GIRL1, t * 5, 0.5); else { GIRL1.userData.legs.forEach(l => l.rotation.x = 0); GIRL1.userData.arms.forEach(a => a.rotation.x = 0); GIRL1.position.y = 0; GIRL1.userData.arms[1].rotation.x = -0.4; }
  NURSE1.userData.head.rotation.y = k > 0.6 ? -0.5 : 0;
  TVS1.material.color.setHSL(0.9, 0.7, 0.6 + Math.sin(t * 3) * 0.08);
  Q1.position.set(-0.4, 2.35, -3.4); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  if (quiz || t < 4.4) look(lerp(1.4, 1.0, u), lerp(1.8, 1.7, u), lerp(2.2, 1.6, u), -0.6, 1.2, -3.2, 60);
  else { const v = ease(clamp((t - 4.4) / 4.6)); look(lerp(1.3, 1.1, v), lerp(1.65, 1.6, v), lerp(-1.0, -1.4, v), -0.4, 1.5, -3.2, 52); }
  pin(tCome, 1.05); pin(tSecret, 1.05);
  if (!quiz) { tCome.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tCome.visible = false; tSecret.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotExam(t) { // 2段目 9〜17：主人公は、この病院の産婦人科の先生。じつは、その子の大ファン
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.95; S.key.intensity = 0.6;
  const fan = t > 4.3; DOC2.rotation.y = fan ? -0.2 : -0.5;
  const pk = ease(clamp((t - 4.4) / 0.8)); DOC2.userData.arms[0].rotation.x = fan ? lerp(0, -2.4, pk) : 0; DOC2.userData.arms[0].rotation.z = fan ? Math.sin(t * 6) * 0.25 : 0;
  PEN2.visible = fan; GLOW2.intensity = fan ? 0.8 : 0;
  if (fan) { DOC2.updateMatrixWorld(); DOC2.userData.arms[0].localToWorld(PEN2.position.set(0, -0.7, 0)); PEN2.rotation.set(0, 0, -DOC2.userData.arms[0].rotation.z); GLOW2.position.copy(PEN2.position); }
  const u = ease(t / 8);
  if (!fan) look(AX + lerp(1.8, 1.5, u), lerp(1.7, 1.7, u), lerp(-1.4, -1.8, u), AX + 0.1, 1.3, -4.6, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(1.3, 1.1, v), lerp(1.8, 1.9, v), lerp(-1.8, -2.1, v), AX + 0.0, 1.7, -4.5, 56); }
  pin(tDoc, 1.05); pin(tFan, 1.05);
  tDoc.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDoc.visible = false; tFan.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStage(t) { // 3段目 17〜25：きらびやかな舞台の、うらがわ。この世界では、うそは武器になる
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.7, '#020206');
  SPOT3.forEach((c, i) => { c.rotation.z = Math.sin(t * 1.3 + i) * 0.35; });
  SEA3.forEach((s, i) => { s.position.y = 1.3 + Math.abs(Math.sin(t * 5 + i)) * 0.3; });
  SINGER3.userData.arms[1].rotation.x = -2.6 + Math.sin(t * 4) * 0.2; SINGER3.rotation.y = Math.sin(t * 1.5) * 0.3;
  const back = t > 4.3; SUITS3.forEach((p, i) => p.userData.head.rotation.y = back ? 0.4 : 0);
  const u = ease(t / 8);
  if (!back) look(BX + lerp(-0.6, 0.6, u), lerp(1.8, 2.0, u), lerp(2.6, 2.0, u), BX, 1.8, -6, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(7.2, 7.0, v), lerp(1.9, 1.9, v), lerp(-1.0, -1.4, v), BX + 2.4, 1.7, -5.2, 58); }
  pin(tBack, 1.05); pin(tLie, 1.05);
  tBack.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBack.visible = false; tLie.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTwins(t) { // 4段目 25〜33：主人公は、ある双子の兄。兄と妹は、大きな秘密を2つ抱えている
  base(); S.aim(CX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.5;
  TVS4.material.color.setHSL(0.9, 0.6, 0.62 + Math.sin(t * 3) * 0.08);
  const two = t > 4.3; TWINS4.forEach((p, i) => p.userData.head.rotation.y = two ? (i ? 0.5 : -0.5) : 0);
  LOCK4.forEach((g, i) => { g.visible = two; const s = ease(clamp((t - 4.5 - i * 0.3) / 0.4)); g.scale.setScalar(s * 0.5); g.position.set(CX - 0.58 + i * 0.36, 0.95 + Math.sin(t * 2 + i) * 0.03, -3.7); g.rotation.y = Math.PI + Math.sin(t + i) * 0.3; });
  const u = ease(t / 8);
  if (!two) look(CX + lerp(-1.8, -1.6, u), lerp(1.4, 1.4, u), lerp(-5.4, -5.2, u), CX - 0.4, 0.35, -3.4, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(-0.4, -0.4, v), lerp(1.3, 1.35, v), lerp(-6.0, -5.8, v), CX - 0.4, 0.55, -3.4, 56); }
  pin(tTwins, 1.05); pin(tTwo, 1.05);
  tTwins.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTwins.visible = false; tTwo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2023年に始まった、日本のアニメ。主題歌は、日本語の曲で初の世界チャート1位
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.78, 0.35, 0.45 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  GLOBE5.visible = t > 4.3; GLOBE5.rotation.y = t * 0.8; GLOBE5.scale.setScalar(ease(clamp((t - 4.3) / 0.4)));
  N1.position.set(DX - 0.7, 1.6, -3.4); N1.userData.pop((t - 4.8) / 0.3);
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.7, u), lerp(1.8, 0.8, u), DX + 0.1, 1.7, -4.8, 62);
  pin(t2023, 1.05); pin(tChart, 1.05);
  t2023.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2023.visible = false; tChart.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotNursery(t) { // 6段目 42〜49（決め手）：主人公が生まれ変わった先は……。大好きなアイドルの、子ども
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.6; S.darken(0.15, '#3a1a2a');
  MOB6.rotation.y = t * 0.6;
  const kid = t > 3.6; HEART6.position.set(EX - 0.1, 1.38, -3.5); HEART6.userData.pop((t - 3.9) / 0.3);
  BABY6.rotation.y = Math.sin(t * 1.5) * 0.15;
  const u = ease(t / 7);
  if (!kid) look(EX + lerp(1.6, 1.2, u), lerp(1.9, 1.8, u), lerp(-0.6, -1.4, u), EX, 1.0, -3.6, 54);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(EX + lerp(1.3, 1.1, v), lerp(1.75, 1.7, v), lerp(-1.3, -1.5, v), EX, 1.05, -3.5, 54); }
  pin(tReborn, 1.05); pin(tChild, 1.05);
  if (t < 3.6) tReborn.userData.pop((t - 0.3) / 0.35); else tChild.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（病院のロビーに戻る）
  shotLobby(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotLobby(t, 0) },
  { a: 9, b: 17, f: shotExam },
  { a: 17, b: 25, f: shotStage },
  { a: 25, b: 33, f: shotTwins },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotNursery },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '田舎の病院に、<br>テレビで見るアイドルが来た。'],
  [5.6, 9.0, 'しかも、だれにも<br>言えない秘密を抱えて。'],
  [9.2, 13.2, '主人公は、この病院の<br>産婦人科の先生。'],
  [13.2, 17.0, 'じつは、<br>その子の大ファン。'],
  [17.2, 21.0, 'きらびやかな舞台の、<br>うらがわ。'],
  [21.0, 25.0, 'この世界では、<br>うそは武器になる。'],
  [25.2, 29.0, '主人公は、<br>ある双子の兄。'],
  [29.0, 33.0, '兄と妹は、大きな秘密を<br>2つ抱えている。'],
  [33.2, 37.4, '2023年に始まった、<br>日本のアニメ。'],
  [37.4, 41.8, '主題歌は、日本語の曲で<br>初の世界チャート1位。'],
  [42.2, 45.4, '主人公が<br>生まれ変わった先は……'],
  [45.4, 49.0, '大好きなアイドルの、<br>子ども。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>推しの子。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q162', v2: true, answer: '【推しの子】',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'tension', seed: 16210,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'drone', 0.4], [5.6, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.0, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '推しの子': 'おしのこ', '田舎': 'いなか', '病院': 'びょういん', 'アイドルが来た': 'アイドルがきた', '言えない': 'いえない', '秘密': 'ひみつ', '抱えて': 'かかえて', '主人公': 'しゅじんこう', '産婦人科': 'さんふじんか', '先生': 'せんせい', '大ファン': 'だいファン', '舞台': 'ぶたい', '世界': 'せかい', '武器': 'ぶき', '双子': 'ふたご', '兄と妹': 'あにといもうと', '兄': 'あに', '大きな': 'おおきな', '2つ': 'ふたつ', '2023年': 'にせんにじゅうさんねん', '始まった': 'はじまった', '日本': 'にほん', '主題歌': 'しゅだいか', '日本語': 'にほんご', '曲': 'きょく', '初の': 'はつの', '1位': 'いちい', '生まれ変わった先': 'うまれかわったさき', '大好き': 'だいすき', '子ども': 'こども', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n田舎の病院に、テレビで見るアイドルが来た。しかも、だれにも言えない秘密を抱えて。主人公は、この病院の産婦人科の先生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Hulu', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: '【推しの子】', info: 'Prime Video・Hulu｜日本のアニメ・全11話', answerSize: 130 });
