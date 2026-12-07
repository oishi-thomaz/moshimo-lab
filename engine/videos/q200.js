import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #200 グラディエーター（映画・アメリカ・2000年・155分。U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/gladiator（定額：U-NEXT・Amazon Prime Video）で2026/12/07確認。
//   Filmarks の作品ページの配信欄でも U-NEXT 見放題（Prime Video はレンタル・購入の表示）なので、答えのカードは U-NEXT だけにした。
//   Filmarks 3.9・レビュー60,315件 filmarks.com/movies/4648）
// 確かめた事実（2026/12/07）：
//   ・Filmarks filmarks.com/movies/4648 ：上映日 2000年6月17日・アメリカ・155分・アクション／歴史。アカデミー賞 2001年 第73回 作品賞・主演男優賞ほか
//   ・JustWatch の作品紹介（配給の紹介文）：古代ローマ帝国が舞台。西暦180年、皇帝に絶大な信頼を置かれていた歴戦の勇者マキシマスは、次期皇帝の任を依頼される。
//     しかしその晩、皇帝は息子によって暗殺。罠にはまったマキシマスは、処刑の危機に陥る
//   ・ja.wikipedia.org グラディエーター：2000年公開のアメリカの歴史映画。監督リドリー・スコット。第73回アカデミー賞作品賞。軍団長マキシマスは皇帝と息子コモドゥスの
//     確執に巻き込まれて家族を殺され、自らも奴隷に堕とされる。皇帝の座を襲ったコモドゥスへの復讐を誓い、剣闘士として名を上げつつ彼に接近する機会を窺う。
//     属州アフリカの町の奴隷市場で売られ、小さな剣闘士団に買われる
// 構成（ヒント6段）：1 王様から、あとを継いでくれと頼まれる・その夜、王様が急に亡くなる → 2 主人公は、勝ち続けてきた将軍・ある夜を境に、すべてを奪われる
//   → 3 砂ぼこりの町で、奴隷として売られる・買われた先で、剣を持たされる → 4 王の座についたのは、あの夜の息子・狙うのはただ一人、その男への復讐
//   → 5 2000年の、アメリカ映画・アカデミー賞で、作品賞 → 6 決め手：巨大な円形の闘技場で、命がけの戦い・勝ち続けて、仇に近づいていく
// 結末（最後の戦いの結果）は言わない。人物の名前は出さない。俳優の顔・ポスター・有名な場面の構図（麦畑に手をかざす場面・親指を下に向ける場面）は使わない。
//   血や残酷な場面は見せない。人・兵士・闘技場は汎用の3D
const S = quizStage({ bg: '#1a1612', floor: '#5a4a36', fogNear: 40, fogFar: 170 });
const qs = S.scene;
const R = rng(20010);

const GEN = { skin: '#e8c0a0', hair: '#2a2018', shirt: '#8a2a24', pants: '#4a3a2a' };
const KING = { skin: '#f0d0b8', hair: '#d8d8d8', shirt: '#6a3a8a', pants: '#6a3a8a' };
const SON = { skin: '#f2d4bc', hair: '#3a2a1e', shirt: '#f0ece0', pants: '#f0ece0' };
const SOLD = { skin: '#e0b898', hair: '#2a2018', shirt: '#a83a30', pants: '#5a4a3a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function armor(p, c = '#b89a50') { const a = box(0.54, 0.4, 0.32, mat(c)); a.position.y = 1.26; p.add(a); for (const s of [-1, 1]) { const sh = box(0.2, 0.08, 0.24, mat(c)); sh.position.set(s * 0.32, 1.48, 0); p.add(sh); } }
function cape(p, c = '#8a1a18') { const k = box(0.5, 0.95, 0.04, mat(c)); k.position.set(0, 1.0, -0.17); k.rotation.x = 0.08; p.add(k); return k; }
function wreath(p, c = '#e6b450') { const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 24), mat(c)); w.rotation.x = Math.PI / 2; w.position.y = 1.98; p.add(w); return w; }
function robe(p, c) { const r = box(0.56, 0.9, 0.34, mat(c)); r.position.y = 0.48; p.add(r); }
function sword(len = 0.75) { const g = new THREE.Group(); const b = box(0.06, len, 0.02, mat('#d8dce4')); b.position.y = -len / 2 - 0.08; g.add(b); const h = box(0.2, 0.04, 0.05, mat('#8a6a30')); h.position.y = -0.06; g.add(h); return g; }
function shield(c = '#a83a30') { const s = box(0.5, 0.8, 0.06, mat(c)); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16), mat('#e6b450')); b.rotation.x = Math.PI / 2; b.position.z = 0.04; s.add(b); return s; }

// ---------- 1段目. 夜の大きな天幕（x=20）。ろうそくの灯り。年老いた王が、将軍の肩に手を置く → 灯りが消え、床に金色の冠が落ちている ----------
const AX = 20;
{ const fl = box(9, 0.04, 8, mat('#5a4030')); fl.position.set(AX, 0.03, -2.5); qs.add(fl);
  const rug = box(3.4, 0.02, 2.4, mat('#7a2a2a')); rug.position.set(AX, 0.06, -2.4); qs.add(rug);
  const back = box(9, 4.2, 0.1, mat('#c8b48a')); back.position.set(AX, 2.1, -6.4); qs.add(back);
  for (const s of [-1, 1]) { const w = box(0.1, 4.2, 8, mat('#b8a47a')); w.position.set(AX + s * 4.5, 2.1, -2.5); qs.add(w); }
  for (const x of [-2.6, 2.6]) { const p = box(0.18, 4.0, 0.18, mat('#6a4a2a')); p.position.set(AX + x, 2.0, -5.6); qs.add(p); }
  const tb = box(1.4, 0.06, 0.8, mat('#6a4a2a')); tb.position.set(AX + 2.0, 0.85, -4.4); qs.add(tb); const tl = box(1.2, 0.82, 0.6, mat('#4a3420')); tl.position.set(AX + 2.0, 0.42, -4.4); qs.add(tl); }
const CANDLES1 = [-0.4, 0, 0.4].map((x) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), mat('#f4ecd8')); c.position.set(AX + 2.0 + x, 1.03, -4.4); qs.add(c);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), gl('#ffc860')); f.position.set(AX + 2.0 + x, 1.24, -4.4); qs.add(f); return f; });
const LAMP1 = new THREE.PointLight('#ffb060', 3.0, 9); LAMP1.position.set(AX + 1.6, 1.8, -3.6); qs.add(LAMP1);
const KING1 = person(KING, AX + 0.45, -3.2, -0.5); robe(KING1, '#6a3a8a'); const CROWN1 = wreath(KING1);
const GEN1 = person(GEN, AX - 0.55, -2.9, 0.6); armor(GEN1); cape(GEN1);
const CROWNF = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 24), mat('#e6b450')); CROWNF.rotation.x = Math.PI / 2 - 0.25; CROWNF.position.set(AX + 0.3, 0.1, -2.6); qs.add(CROWNF);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tAsk = tag('王様から、あとを継いでくれと頼まれる', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tAsk);
const tDie = tag('その夜、王様が急に亡くなる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tDie);

// ---------- 2段目. 夕暮れの野営地（x=80）。盾を並べた兵士の列の前に立つ将軍 → 炎の色に染まる空、ひざをつく将軍 ----------
const BX = 80;
{ const fl = box(40, 0.04, 30, mat('#5a5a3a')); fl.position.set(BX, 0.03, -10); qs.add(fl);
  for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.2, 4), mat(['#c8b48a', '#b8a47a'][i % 2])); t.position.set(BX - 12 + i * 4, 1.1, -16 - (i % 2) * 3); t.rotation.y = Math.PI / 4; qs.add(t); }
  for (let i = 0; i < 9; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.0, 4, 8), mat('#2a3a22')); tr.position.set(BX - 16 + i * 4, 2, -24); qs.add(tr); } }
const ROWS2 = [];
for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const p = person(SOLD, BX - 2.5 + i * 1.0, -6 - r * 1.2, 0); const sh = shield(); sh.position.set(0, 0.95, 0.24); p.add(sh); ROWS2.push(p); }
const GEN2 = person(GEN, BX, -3.2, Math.PI); armor(GEN2); const CAPE2 = cape(GEN2);
const tGen = tag('主人公は、勝ち続けてきた将軍', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tGen);
const tLost = tag('ある夜を境に、すべてを奪われる', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tLost);

// ---------- 3段目. 砂ぼこりの町（x=140）。日干しれんがの家並みと市場 → 小さな木の囲いの中で、剣を渡される男 ----------
const CX = 140;
{ const fl = box(40, 0.04, 30, mat('#c8a26a')); fl.position.set(CX, 0.03, -10); qs.add(fl);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const h = box(3, 2.2 + R() * 1.6, 3, mat(['#d8b888', '#c8a878', '#e0c498'][(i + (s > 0 ? 1 : 0)) % 3])); h.position.set(CX + s * 5.5, 1.3, -4 - i * 4); qs.add(h); }
  for (let i = 0; i < 3; i++) { const aw = box(2.2, 0.06, 1.4, mat(['#c83a30', '#3a6ab0', '#e6b450'][i])); aw.position.set(CX - 3.6, 2.0, -4 - i * 4); aw.rotation.z = -0.2; qs.add(aw); }
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 1.2, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#8a6a44', side: THREE.DoubleSide })); ring.position.set(CX, 0.6, -24); qs.add(ring); }
const DUST3 = Array.from({ length: 40 }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05 + R() * 0.06, 6, 5), gl('#e8d0a0', 0.5)); d.userData.o = [R() * 8 - 4, R() * 3, R() * 10 - 12]; qs.add(d); return d; });
const LINE3 = [0, 1, 2, 3].map(i => { const p = person({ skin: ['#e0b898', '#c8a080', '#e8c4a4', '#b88a6a'][i], hair: '#2a2018', shirt: '#a89a80', pants: '#6a5a44' }, CX - 1.8 + i * 1.2, -8.5, 0.1 * (i - 1.5)); p.userData.head.rotation.x = 0.3; return p; });
const ROPE3 = box(4.6, 0.04, 0.04, mat('#6a4a2a')); ROPE3.position.set(CX, 0.95, -8.2); qs.add(ROPE3);
const MERCH3 = person({ skin: '#d8b090', hair: '#1a1a1a', shirt: '#3a6ab0', pants: '#2a2a2a' }, CX + 2.6, -7.0, -0.9); robe(MERCH3, '#3a6ab0'); MERCH3.userData.arms[1].rotation.x = -1.6;
const GEN3 = person({ ...GEN, shirt: '#a89a80' }, CX + 0.4, -22.6, Math.PI - 0.3);
const SW3 = sword(); SW3.rotation.x = -1.2; GEN3.userData.arms[1].add(SW3); SW3.position.set(0, -0.6, 0);
const BUYER3 = person({ skin: '#d8b090', hair: '#1a1a1a', shirt: '#4a3a6a', pants: '#3a2a2a' }, CX - 0.8, -23.4, 0.7); robe(BUYER3, '#4a3a6a');
const tSand = tag('砂ぼこりの町で、奴隷として売られる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSand);
const tSword = tag('買われた先で、剣を持たされる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tSword);

// ---------- 4段目. 大理石の宮殿（x=200）。高い玉座に座る若い王 → 柱の陰から見上げる、剣を持った男 ----------
const DX = 200;
{ const fl = box(20, 0.04, 16, mat('#d8d4cc')); fl.position.set(DX, 0.03, -6); qs.add(fl);
  const back = box(20, 8, 0.2, mat('#e8e4dc')); back.position.set(DX, 4, -13); qs.add(back);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 7, 16), mat('#f0ece4')); c.position.set(DX + s * (2.5 + i * 0.0) , 3.5, -2 - i * 2); qs.add(c); }
  const st = box(3.4, 0.6, 2.4, mat('#c8c0b0')); st.position.set(DX, 0.3, -10.8); qs.add(st); const st2 = box(2.4, 0.5, 1.6, mat('#c8c0b0')); st2.position.set(DX, 0.85, -11.0); qs.add(st2);
  const th = box(1.3, 0.2, 0.9, mat('#e6b450')); th.position.set(DX, 1.55, -11.2); qs.add(th); const thb = box(1.3, 1.6, 0.18, mat('#e6b450')); thb.position.set(DX, 2.3, -11.6); qs.add(thb);
  const ban = box(1.2, 4, 0.04, mat('#8a1a2a')); ban.position.set(DX - 3.2, 4.5, -12.85); qs.add(ban); const ban2 = ban.clone(); ban2.position.x = DX + 3.2; qs.add(ban2); }
const SON4 = person(SON, DX, -11.1, 0, 0.6); SON4.userData.legs.forEach(l => l.rotation.x = -1.5); SON4.position.y = 1.65 - 0.86 + 0.02; const W4 = wreath(SON4); robe(SON4, '#f0ece0');
const PURP4 = box(0.56, 0.5, 0.05, mat('#6a3a8a')); PURP4.position.set(0.0, 1.2, -0.17); SON4.add(PURP4);
const GEN4 = person({ ...GEN, shirt: '#a89a80' }, DX - 0.9, -4.2, Math.PI - 0.2); const SW4 = sword(); SW4.rotation.x = 0.1; GEN4.userData.arms[1].add(SW4); SW4.position.set(0, -0.6, 0);
const tSon = tag('王の座についたのは、あの夜の息子', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSon);
const tRev = tag('狙うのはただ一人、その男への復讐', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRev);

// ---------- 5段目. 暗い舞台（x=260）。金色の月桂冠と、大きな年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#2a2420')); fl.position.set(EX, 0.03, -3); qs.add(fl); const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 1.0, 24), mat('#e8e4dc')); ped.position.set(EX, 0.5, -3.4); qs.add(ped); }
const LAUREL5 = new THREE.Group(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 1.7 + Math.PI * 0.65; const lf = box(0.16, 0.06, 0.04, mat('#e6b450')); lf.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0); lf.rotation.z = a + 0.6; LAUREL5.add(lf); }
LAUREL5.position.set(EX, 1.6, -3.4); qs.add(LAUREL5);
const SPOT5 = new THREE.PointLight('#ffe0a0', 3.0, 7); SPOT5.position.set(EX, 3.0, -1.6); qs.add(SPOT5);
const N00 = tag('2000', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N00);
const t2000 = tag('2000年の、アメリカ映画', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(t2000);
const tAward = tag('アカデミー賞で、作品賞を受賞', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tAward);

// ---------- 6段目. 巨大な円形の闘技場（x=320）。何段も重なる観客席、砂の上の戦士 ----------
const FX = 320;
const ARENA = new THREE.Group(); ARENA.position.set(FX, 0, -14); qs.add(ARENA);
{ const sand = new THREE.Mesh(new THREE.CircleGeometry(12, 48), mat('#d8b880')); sand.rotation.x = -Math.PI / 2; sand.position.y = 0.05; ARENA.add(sand);
  for (let k = 0; k < 4; k++) { const r = 12.5 + k * 2.4; const w = new THREE.Mesh(new THREE.CylinderGeometry(r + 1.2, r, 2.6, 56, 1, true), new THREE.MeshStandardMaterial({ color: ['#c8b08a', '#bca47e', '#b09872', '#a48c66'][k], side: THREE.DoubleSide })); w.position.y = 1.3 + k * 2.6; ARENA.add(w);
    for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2; const c = box(0.4, 0.6, 0.4, mat(['#c83a30', '#3a6ab0', '#e8e0d0', '#e6b450', '#6a8a4a'][(i + k) % 5])); c.position.set(Math.cos(a) * (r + 0.6), 2.9 + k * 2.6, Math.sin(a) * (r + 0.6)); c.userData.ph = R() * 6; ARENA.add(c); } }
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const arch = box(0.6, 1.6, 0.3, mat('#4a3a2a')); arch.position.set(Math.cos(a) * 12.4, 0.8, Math.sin(a) * 12.4); arch.rotation.y = -a + Math.PI / 2; ARENA.add(arch); } }
const FANS6 = ARENA.children.filter(c => c.userData.ph != null);
const GEN6 = person(GEN, FX, -14, 0); armor(GEN6, '#9a9aa4'); const SW6 = sword(); SW6.rotation.x = -0.4; GEN6.userData.arms[1].add(SW6); SW6.position.set(0, -0.6, 0);
const SH6 = shield('#8a6a44'); SH6.position.set(0.0, -0.5, 0.18); GEN6.userData.arms[0].add(SH6);
const FOE6 = person({ skin: '#d8b090', hair: '#1a1a1a', shirt: '#5a5a62', pants: '#3a3a3e' }, FX + 2.4, -15.2, -2.0); armor(FOE6, '#6a6a72'); const SWF6 = sword(); FOE6.userData.arms[1].add(SWF6); SWF6.position.set(0, -0.6, 0);
const tArena = tag('巨大な円形の闘技場で、命がけの戦い', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tArena);
const tWin = tag('勝ち続けて、仇に近づいていく', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tWin);

// ---------- shots ----------
const ALL = [tAsk, tDie, tGen, tLost, tSand, tSword, tSon, tRev, t2000, tAward, tArena, tWin, Q1, N00];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; LAMP1.intensity = 0; SPOT5.intensity = 0; }

function shotTent(t, quiz = 0) { // 1段目 0〜9：王様から、あとを継いでくれと頼まれる。その夜、王様が急に亡くなる（0秒目がサムネ）
  base(); if (S.floor) S.floor.visible = false; S.aim(AX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.3, '#1a1008');
  const k = quiz ? 3.0 : t;
  const after = k >= 4.8;
  KING1.visible = !after; CROWNF.visible = after;
  LAMP1.intensity = after ? 0.7 : 3.0; CANDLES1.forEach(f => f.visible = !after);
  KING1.userData.arms[0].rotation.x = -1.4; KING1.userData.arms[0].rotation.z = -0.3;
  GEN1.userData.head.rotation.x = 0.15;
  if (!after) { const u = ease(clamp(k / 4.8)); look(AX + lerp(-0.3, 0.0, u), lerp(1.9, 1.8, u), lerp(0.4, -0.2, u), AX, 1.55, -3.1, 56); }
  else { const v = ease(clamp((k - 4.8) / 4.2)); S.darken(0.55, '#0a0604'); look(AX + lerp(0.9, 0.7, v), lerp(1.6, 1.3, v), lerp(-0.6, -1.1, v), AX + 0.3, 0.2, -2.6, 56); }
  Q1.position.set(AX - 0.05, 2.75, -3.05); if (!after) Q1.userData.pop(1); else Q1.visible = false;
  pin(tAsk, 1.05); pin(tDie, 1.05);
  if (!quiz) { tAsk.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tAsk.visible = false; tDie.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotCamp(t) { // 2段目 9〜17：主人公は、勝ち続けてきた将軍。ある夜を境に、すべてを奪われる
  base(); S.aim(BX, -4); lift(0);
  const late = t > 4.3;
  CAPE2.rotation.x = 0.08 + Math.sin(t * 3) * 0.05;
  if (!late) { S.hemi.intensity = 1.0; S.key.intensity = 1.1; S.darken(0.2, '#f0a060');
    GEN2.rotation.y = Math.PI; GEN2.position.y = 0; GEN2.userData.legs.forEach(l => l.rotation.x = 0); GEN2.userData.arms[1].rotation.x = -0.2 - ease(clamp(t / 1.5)) * 2.4;
    const u = ease(t / 4.3); look(BX + lerp(-1.4, -1.0, u), lerp(1.3, 1.5, u), lerp(-0.6, -0.9, u), BX + 0.2, 1.6, -5.8, 58); }
  else { S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.55, '#a02a10');
    GEN2.rotation.y = 0; GEN2.userData.legs[0].rotation.x = -1.5; GEN2.userData.legs[1].rotation.x = 0; GEN2.position.y = -0.38; GEN2.userData.arms[1].rotation.x = 0; GEN2.userData.head.rotation.x = 0.35;
    const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.6, 1.2, v), lerp(1.4, 1.3, v), lerp(0.6, -0.2, v), BX, 1.0, -3.2, 58); }
  ROWS2.forEach(p => p.visible = !late);
  pin(tGen, 1.05); pin(tLost, 1.05);
  tGen.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGen.visible = false; tLost.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTown(t) { // 3段目 17〜25：砂ぼこりの町で、奴隷として売られる。買われた先で、剣を持たされる
  base(); S.aim(CX, -12); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.5; S.darken(0.25, '#e8c890');
  const late = t > 4.3;
  DUST3.forEach((d, i) => { const o = d.userData.o; d.position.set(CX + ((o[0] + t * 1.5) % 8) - 4 + (late ? 0 : 0), 0.3 + o[1], (late ? -20 : 0) + o[2]); });
  if (!late) { const u = ease(t / 4.3); look(CX + lerp(-0.6, 0.2, u), lerp(1.9, 1.8, u), lerp(-2.0, -3.4, u), CX + 0.3, 1.3, -8.4, 58); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); SW3.visible = v > 0.15; GEN3.userData.arms[1].rotation.x = -0.4 - v * 0.6;
    look(CX + lerp(2.6, 2.3, v), lerp(1.7, 1.6, v), lerp(-19.2, -19.6, v), CX - 0.1, 1.3, -23.0, 58); }
  pin(tSand, 1.05); pin(tSword, 1.05);
  tSand.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSand.visible = false; tSword.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPalace(t) { // 4段目 25〜33：王の座についたのは、あの夜の息子。狙うのはただ一人、その男への復讐
  base(); S.aim(DX, -6); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); look(DX + lerp(-0.6, 0.0, u), lerp(1.4, 1.7, u), lerp(-4.5, -6.4, u), DX, 2.2, -11.1, 52); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(-1.9, -1.7, v), lerp(1.9, 1.8, v), lerp(-1.6, -2.0, v), DX - 0.2, 1.9, -10.0, 56); }
  pin(tSon, 1.05); pin(tRev, 1.05);
  tSon.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSon.visible = false; tRev.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2000年の、アメリカ映画。アカデミー賞で、作品賞を受賞
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.7, '#0a0806'); SPOT5.intensity = 3.0;
  const late = t > 4.3;
  LAUREL5.rotation.y = Math.sin(t * 0.8) * 0.5;
  N00.position.set(EX, 2.55, -3.4); N00.userData.pop((t - 0.9) / 0.3); if (late) N00.visible = false;
  const u = ease(t / 9); look(EX + lerp(-0.5, 0.5, u), lerp(2.0, 1.8, u), lerp(0.4, -0.2, u), EX, 1.8, -3.4, 58);
  pin(t2000, 1.05); pin(tAward, 1.05);
  t2000.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2000.visible = false; tAward.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotArena(t) { // 6段目 42〜49（決め手）：巨大な円形の闘技場で、命がけの戦い。勝ち続けて、仇に近づいていく
  base(); S.aim(FX, -14); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.5; S.darken(0.15, '#f0d8a0');
  const late = t > 3.4;
  FANS6.forEach(c => { c.position.y = c.position.y - (c.userData.dy || 0); c.userData.dy = Math.abs(Math.sin(t * 6 + c.userData.ph)) * 0.25; c.position.y += c.userData.dy; });
  const sw = Math.sin(t * 5);
  GEN6.userData.arms[1].rotation.x = -1.2 + sw * 0.8; FOE6.userData.arms[1].rotation.x = -1.0 - sw * 0.7;
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(-9, -6, u), lerp(10, 6, u), lerp(-2, -4, u), FX + 0.8, 1.2, -14.6, 60); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(-2.2, -2.0, v), lerp(1.5, 1.4, v), lerp(-11.2, -11.8, v), FX + 0.6, 1.4, -14.4, 56); }
  pin(tArena, 1.05); pin(tWin, 1.05);
  if (!late) tArena.userData.pop((t - 0.3) / 0.35); else tWin.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（天幕に戻る）
  shotTent(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotTent(t, 0) },
  { a: 9, b: 17, f: shotCamp },
  { a: 17, b: 25, f: shotTown },
  { a: 25, b: 33, f: shotPalace },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotArena },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '王様から、<br>あとを継いでくれと頼まれる。'],
  [5.0, 9.0, 'その夜、<br>王様が急に亡くなる。'],
  [9.2, 13.2, '主人公は、<br>勝ち続けてきた将軍。'],
  [13.2, 17.0, 'ある夜を境に、<br>すべてを奪われる。'],
  [17.2, 21.0, '砂ぼこりの町で、<br>奴隷として売られる。'],
  [21.0, 25.0, '買われた先で、<br>剣を持たされる。'],
  [25.2, 29.0, '王の座についたのは、<br>あの夜の息子。'],
  [29.0, 33.0, '狙うのはただ一人、<br>その男への復讐。'],
  [33.2, 37.4, '2000年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'アカデミー賞で、<br>作品賞を受賞。'],
  [42.2, 45.6, '巨大な円形の闘技場で、<br>命がけの戦い。'],
  [45.6, 49.0, '勝ち続けて、<br>仇に近づいていく。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>グラディエーター。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q200', v2: true, answer: 'グラディエーター',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 20010,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'グラディエーター': 'グラディエーター', '王様': 'おうさま', 'あとを継いでくれ': 'あとをついでくれ', '頼まれる': 'たのまれる', 'その夜': 'そのよる', '急に亡くなる': 'きゅうになくなる', '主人公': 'しゅじんこう', '勝ち続けてきた将軍': 'かちつづけてきたしょうぐん', 'ある夜を境に': 'あるよるをさかいに', '奪われる': 'うばわれる', '砂ぼこりの町': 'すなぼこりのまち', '奴隷': 'どれい', '売られる': 'うられる', '買われた先': 'かわれたさき', '剣を持たされる': 'けんをもたされる', '王の座': 'おうのざ', 'あの夜の息子': 'あのよるのむすこ', '狙う': 'ねらう', 'ただ一人': 'ただひとり', 'その男': 'そのおとこ', '復讐': 'ふくしゅう', '2000年': 'にせんねん', 'アメリカ映画': 'アメリカえいが', 'アカデミー賞': 'アカデミーしょう', '作品賞を受賞': 'さくひんしょうをじゅしょう', '巨大な円形の闘技場': 'きょだいなえんけいのとうぎじょう', '命がけの戦い': 'いのちがけのたたかい', '勝ち続けて': 'かちつづけて', '仇に近づいていく': 'かたきにちかづいていく', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n王様から、あとを継いでくれと頼まれる。その夜、王様が急に亡くなる。主人公は、勝ち続けてきた将軍。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', '洋画', '名作映画', '映画好き'],
  },
});
applyQuizCards({ answer: 'グラディエーター', info: 'U-NEXT｜映画・155分', answerSize: 104 });
