import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, poseWalk, comma } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit, makeSweat } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable, makeGlass } from '../scenes/home.js';

// もしも日本中のパパに、つわりが来たら？（台本 S213・B 日本中の大きなもしも（男に生理の続編）・STRATEGY.md 00000）
// 2026/12/11 ゆうと承認（投稿サーバーで ok）。妊娠検査薬の2本線と同時に、隣の夫の顔が真っ青になる → 夫がトイレへ駆け込む。妻は検査薬を持ったまま、ぽかん
// 数字（一次資料で確認・2026/12/11）：つわりは妊婦の50〜80%・妊娠5〜6週ごろから始まり12〜16週ごろに軽快（臨床婦人科産科の解説ほか。
//  厚生労働省 妊娠・出産をサポートする 女性にやさしい職場づくりナビ も 5〜6週ごろから）、妊娠悪阻は全妊婦の0.5〜2%とされる
//  （メディカルノートほか。0.1〜0.35% とする文献もあるので とされる と言い、キャプションに書く）、
//  出生数 671,270人（厚生労働省 令和7年（2025）人口動態統計 確定数・2026年9月30日公表）。
//  吐く絵は出さない（口を押さえる・トイレのドアが閉まる まで）。妊婦さんは笑わない。笑う相手は 職場の空気（気合いが足りない）

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff', PINK = '#ff9ec4';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#c8dcec', ground: '#a8a49a' }); hemi.intensity = 1.3;
const OTTO = makeMan({ shirt: '#5a7aa8', pants: '#3a3f4a', hair: '#2a2220' }); S.add(OTTO); const sweatO = makeSweat(); OTTO.userData.head.add(sweatO);
const FACE = OTTO.userData.head.children[0]; FACE.material = FACE.material.clone(); const SKIN0 = FACE.material.color.clone(), PALE = new THREE.Color('#9fc0e4');
function pale(k) { FACE.material.color.copy(SKIN0).lerp(PALE, clamp(k)); }
const TSUMA = makeWoman({ shirt: '#e8a0b8', pants: '#4a4f5a', hair: '#3a2620' }); S.add(TSUMA);
// 妊娠検査薬（白い棒＋判定窓の2本線）
const STICK = new THREE.Group(); { const b = box(0.04, 0.2, 0.02, mat('#f4f4f2')); STICK.add(b); const w = box(0.03, 0.06, 0.005, new THREE.MeshBasicMaterial({ color: '#ffffff' })); w.position.set(0, 0.03, 0.012); STICK.add(w); STICK.userData.lines = [-0.012, 0.012].map(y => { const l = box(0.026, 0.006, 0.003, new THREE.MeshBasicMaterial({ color: '#d0306a' })); l.position.set(0, 0.03 + y, 0.016); STICK.add(l); return l; }); }
TSUMA.userData.arms[0].add(STICK); STICK.position.set(0, -0.7, 0.08); STICK.rotation.x = 1.3;
const BIGSTICK = label('くっきり 2本線', { w: 768, size: 100, color: '#d0306a', bg: 'rgba(255,255,255,.98)', sx: 0.75 }); S.add(BIGSTICK);

// ---------- A：リビング（原点）。右にトイレのドア ----------
room({ x: 0, w: 9, d: 7, h: 3.0, wall: '#efe6d6', floor: '#b48a5e' });
const TDOOR = new THREE.Group(); { const f = box(0.95, 2.1, 0.08, mat('#e8e0d0')); f.position.y = 1.05; TDOOR.add(f); const s = label('WC', { w: 256, h: 160, size: 90, color: '#fff', bg: 'rgba(80,120,180,.97)', sx: 0.3 }); s.position.set(0, 1.75, 0.08); TDOOR.add(s); } TDOOR.position.set(1.9, 0, -3.42); S.add(TDOOR);
const SOFA = box(2.0, 0.45, 0.8, mat('#7a8a6a')); SOFA.position.set(-0.6, 0.22, -2.6); S.add(SOFA);
const sparkA = makeSparkles(120, 0.07, 0xffffff); S.add(sparkA.points); sparkA.init([[-0.2, 1.3, -1.1]], 0.4, 0.5);
const uh = label('うっ', { w: 384, size: 130, color: '#fff', bg: 'rgba(80,120,180,.97)', sx: 0.36 }); S.add(uh);
const pokan = label('…え？', { w: 384, h: 192, size: 120, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.36 }); S.add(pokan);
const taihen = label('大変だね', { w: 640, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.7 }); S.add(taihen);
const maiasa = label('毎朝 吐いてるのに', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,80,120,.96)', sx: 1.0 }); S.add(maiasa);

// ---------- B：満員電車（x=120） ----------
const CX = 120;
flat(14, 4, '#8a8e98', CX, -1);
const CARW = box(14, 2.6, 0.12, mat('#d8dce2')); CARW.position.set(CX, 1.3, -2.6); S.add(CARW);
for (let i = 0; i < 5; i++) { const w = box(1.6, 0.9, 0.05, new THREE.MeshBasicMaterial({ color: '#9fc6e8' })); w.position.set(CX - 5 + i * 2.5, 1.75, -2.52); S.add(w); }
const BAR = box(14, 0.04, 0.04, mat('#c8ccd4')); BAR.position.set(CX, 2.2, -0.6); S.add(BAR);
const RIDERS = []; { const r = rng(5); for (let i = 0; i < 16; i++) { const p = r() < 0.5 ? makeMan({ shirt: ['#2f4a7a', '#59606e', '#8a7a5a', '#3a3f4e'][i % 4], hair: ['#1d1a19', '#9a9a9a', '#4a3020'][i % 3] }) : makeWoman({ shirt: ['#a87ab0', '#7a9ac0', '#c8a070', '#5a6a7a'][i % 4], hair: ['#3a2620', '#1d1a19'][i % 2] }); p.position.set(CX - 3.6 + (i % 8) * 0.95 + (r() - 0.5) * 0.2, 0, -1.7 + Math.floor(i / 8) * 0.85); p.rotation.y = (r() - 0.5) * 1.2; S.add(p); RIDERS.push(p); } }
const nioi = label('におい', { w: 512, size: 110, color: '#fff', bg: 'rgba(120,140,90,.96)', sx: 0.6 }); S.add(nioi);
const tochu = label('途中下車', { w: 640, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.75 }); S.add(tochu);

// ---------- C：飲み会（x=240） ----------
const DX = 240;
room({ x: DX, w: 8, d: 6, h: 2.8, wall: '#e8d8b8', floor: '#8a6a4a' });
const TABLE = makeTable({ w: 2.4, d: 1.0, color: '#a87a4a' }); TABLE.position.set(DX, 0, -1.2); S.add(TABLE);
const KARA = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.04, 18), mat('#f4f4f2')); KARA.add(pl); const r = rng(3); for (let i = 0; i < 8; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 0), mat('#c8782a', { flatShading: true })); k.position.set((r() - 0.5) * 0.3, 0.06 + (i > 5 ? 0.07 : 0), (r() - 0.5) * 0.3); KARA.add(k); } const lem = box(0.08, 0.02, 0.05, mat('#f2e04a')); lem.position.set(0.18, 0.05, 0.1); KARA.add(lem); } KARA.position.set(DX, 0.76, -1.2); S.add(KARA);
const GLASSES = [0, 1, 2, 3].map(i => { const g = makeGlass({ beer: true }); g.position.set(DX - 0.9 + i * 0.6, 0.74, -1.0 + (i % 2) * -0.4); S.add(g); return g; });
const NOMI = [makeSuit({ jacket: '#5a5a6a', tie: '#3a8a5a', hair: '#4a3020' }), makeSuit({ woman: true, jacket: '#4a5a6a', hair: '#3a2620' }), makeSuit({ old: true, bald: true, jacket: '#3a3f4e', tie: '#8a3a3a' })]; NOMI.forEach(p => S.add(p));
const OTTO2 = OTTO; // 同じ夫
const karaage = label('唐揚げ', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(karaage);
const toire = label('トイレへ', { w: 640, size: 110, color: '#fff', bg: 'rgba(80,120,180,.97)', sx: 0.7 }); S.add(toire);
const kiai = label('気合いが 足りない', { w: 900, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.05 }); S.add(kiai);

// ---------- D：数字（x=360） ----------
const EX = 360;
flat(30, 20, '#2c3446', EX, -2); const BACKE = box(18, 10, 0.2, mat('#242a3a')); BACKE.position.set(EX, 5, -6); S.add(BACKE);
const stE = new THREE.PointLight(0xffffff, 14, 16, 1.2); stE.position.set(EX, 3.5, 3); S.add(stE);
// 10人のうち5〜8人（50〜80%）
const TEN = []; { for (let i = 0; i < 10; i++) { const p = makeWoman({ shirt: '#c8c0d0', hair: ['#3a2620', '#1d1a19', '#6a4030'][i % 3] }); p.position.set(EX - 3.15 + i * 0.7, 0, -0.6); S.add(p); TEN.push(p); } }
const TEN_M = TEN.map(p => { const m = p.children.find(c => c.geometry && c.position.y > 1.1 && c.position.y < 1.2); if (m) m.material = m.material.clone(); return m; });
const per = label('50〜80%', { w: 768, size: 140, color: '#fff', bg: 'rgba(214,80,120,.97)', sx: 1.3 }); S.add(per);
// 週の帯（0〜20週）
const WEEKBAR = box(6.0, 0.24, 0.1, mat('#5a6070')); WEEKBAR.position.set(EX, 1.5, 0); S.add(WEEKBAR);
const TSUWARI = box(1, 0.3, 0.12, mat('#d0306a')); S.add(TSUWARI);
const wk = [[5, '5週'], [12, '12週'], [16, '16週']].map(([w, s]) => { const l = label(s, { w: 384, size: 100, color: '#fff', bg: 'rgba(30,34,44,.94)', sx: 0.5 }); S.add(l); return { w, l }; });
const wx = (w) => EX - 3.0 + w * 0.3;
const nyuin = label('入院', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.6 }); S.add(nyuin);
const BED = new THREE.Group(); { const f = box(1.0, 0.4, 2.0, mat('#d8dce2')); f.position.y = 0.4; BED.add(f); const m = box(0.95, 0.12, 1.9, mat('#ffffff')); m.position.y = 0.66; BED.add(m); const pl = box(0.6, 0.1, 0.3, mat('#f4f4f2')); pl.position.set(0, 0.76, -0.75); BED.add(pl); } BED.position.set(EX, 0, -0.8); S.add(BED);
const BABY = label('67万1,270人', { w: 900, size: 130, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.5 }); S.add(BABY);
const CRIBS = []; { for (let i = 0; i < 15; i++) { const g = new THREE.Group(); const c = box(0.5, 0.3, 0.32, mat('#f4f0e8')); c.position.y = 0.55; g.add(c); const bb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat('#f5d3b5')); bb.position.set(0, 0.76, -0.05); g.add(bb); const bl = box(0.36, 0.08, 0.2, mat(['#a8c8f0', '#f8b8c8', '#f4e8a8'][i % 3])); bl.position.set(0, 0.72, 0.06); g.add(bl); const lg = box(0.04, 0.45, 0.04, mat('#c8c8c8')); lg.position.y = 0.2; g.add(lg); g.position.set(EX - 2.4 + (i % 5) * 1.2, 0, -0.5 - Math.floor(i / 5) * 1.1); S.add(g); CRIBS.push(g); } }

// ---------- F：会社の申請（x=480） ----------
const FX = 480;
room({ x: FX, w: 9, d: 7, h: 3.2, wall: '#e6e9ee', floor: '#7d8798' });
const DESK = makeTable({ w: 2.0, d: 1.0, color: '#c9c2b0' }); DESK.position.set(FX, 0, -1.4); S.add(DESK);
const PILE = new THREE.Group(); for (let i = 0; i < 40; i++) { const p = box(0.42, 0.012, 0.3, mat(i % 2 ? '#fbfaf6' : '#f0eee6')); p.position.set((i % 3 - 1) * 0.01, i * 0.016, (i % 2) * 0.01); p.rotation.y = (i % 5 - 2) * 0.04; PILE.add(p); } PILE.position.set(FX, 0.74, -1.4); S.add(PILE);
const BUCHO = makeSuit({ old: true, jacket: '#3a3f4e', tie: '#8a3a3a' }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const shinsei = label('つわり休み 申請', { w: 900, size: 100, color: '#fff', bg: 'rgba(214,80,120,.97)', sx: 1.05 }); S.add(shinsei);
const yasumeru = label('休める会社 一気に', { w: 900, size: 100, color: '#2a1a00', bg: 'rgba(155,232,106,.98)', sx: 1.05 }); S.add(yasumeru);
const imi = label('本当の 意味', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(imi);

const PEOPLE = [OTTO, TSUMA, BUCHO, ...NOMI];
const LABELS = [BIGSTICK, uh, pokan, taihen, maiasa, nioi, tochu, karaage, toire, kiai, per, ...wk.map(x => x.l), nyuin, BABY, shinsei, yasumeru, imi];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatB.userData.set(0); pale(0);
  STICK.userData.lines.forEach(l => l.visible = true); TDOOR.rotation.y = 0; TSUWARI.visible = false; TEN_M.forEach(m => m && m.material.color.set('#c8c0d0'));
  CRIBS.forEach(c => c.visible = false); PILE.children.forEach(c => c.visible = true); BED.visible = false; TEN.forEach(p => p.visible = false); WEEKBAR.visible = false;
  S.background.set('#c8dcec'); S.fog.color.set('#c8dcec'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
const TP = 0.35;
// 妻（左）は検査薬を見せる、夫（右）は隣
function couple(k = 0) { stand(TSUMA, -0.6, -1.3, 0.35); TSUMA.userData.arms[0].rotation.set(-1.5, 0, 0.3); stand(OTTO, 0.35, -1.25, -0.3); pale(k); if (k > 0.3) { OTTO.userData.arms[1].rotation.set(-2.3, 0, -0.5); OTTO.userData.head.rotation.x = 0.15; sweatO.userData.set(1, 0); } }
function livCam(u = 0) { look(lerp(0.0, -0.1, u), 2.1, lerp(4.8, 4.4, u), -0.1, 1.75, -1.3, 50); }
function shot0(t) { // 0秒＝サムネ：妊娠検査薬の2本線と同時に、隣の夫の顔が真っ青になる
  reset(); lift(0); const k = t < TP ? 0 : clamp((t - TP) / 0.25); couple(k);
  say(BIGSTICK, t, -1, -0.65, 0.6, -0.5, 1.0);
  if (t > TP) { sparkA.set(clamp((t - TP) / 0.9)); say(uh, t, TP + 0.12, 0.95, 1.85, -1.1, 0.32); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; sweatO.userData.set(1, t); }
  livCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sToilet(t, d) { // 夫がトイレへ駆け込む。妻は検査薬を持ったまま、ぽかん
  reset(); lift(120); stand(TSUMA, -0.6, -1.3, 0.35); TSUMA.userData.arms[0].rotation.set(-1.5, 0, 0.3);
  const u = clamp((t - 0.2) / (d * 0.45)); if (u < 1) { stand(OTTO, lerp(0.35, 1.9, u), lerp(-1.25, -3.0, u), Math.PI * 0.8); poseWalk(OTTO, t * 14, 1.3); pale(1); OTTO.userData.arms[1].rotation.set(-2.3, 0, -0.5); } TDOOR.rotation.y = u < 1 ? -0.9 : 0;
  if (t > d * 0.55) say(pokan, t, d * 0.55, -0.6, 2.25, -1.2, 0.34);
  const k = ease(clamp(t / d)); look(lerp(0.4, 0.2, k), 1.9, lerp(4.0, 3.6, k), 0.5, 1.4, -2.0, 50);
  return S;
}
function sFuman(t, d) { // 妻たちの不満から。毎朝吐いていても、夫は 大変だね のひと言だけ
  reset(); lift(120); stand(TSUMA, -0.6, -1.3, 0.35); TSUMA.userData.arms[1].rotation.set(-0.6, 0, -0.5); TSUMA.userData.head.rotation.x = 0.2;
  stand(OTTO, 0.6, -2.4, -0.2); OTTO.userData.arms[0].rotation.set(-1.0, 0, 0.3); OTTO.userData.head.rotation.x = 0.4;
  say(maiasa, t, 0.2, -0.6, 2.3, -1.2, 0.95); if (t > d * 0.5) say(taihen, t, d * 0.5, 0.6, 2.4, -2.3, 0.65);
  look(0.1, 1.9, 3.6, 0.0, 1.55, -1.6, 50);
  return S;
}
function sTrain(t, d) { // 5週目。夫、満員電車のにおいに耐えられず、途中下車
  reset(); lift(140); RIDERS.forEach(p => p.visible = true); stand(OTTO, CX + 0.2, -0.5, 0); pale(0.8); OTTO.userData.arms[1].rotation.set(-2.3, 0, -0.5); sweatO.userData.set(1, t);
  say(nioi, t, 0.15, CX - 0.9, 2.45, -0.8, 0.55); if (t > d * 0.5) say(tochu, t, d * 0.5, CX + 0.2, 2.55, -0.4, 0.75);
  setHud('パパのつわり', '5週目', 1);
  look(CX + 0.1, 1.9, 3.8, CX, 1.5, -0.8, 50);
  return S;
}
function sNomi(t, d) { // 8週目。夫、会社の飲み会の唐揚げのにおいで、トイレへ
  reset(); lift(140); S.background.set('#e8d8b8');
  [[-0.8, -2.0, 0], [0.8, -2.0, 0], [-0.8, -0.4, Math.PI]].forEach(([x, z, ry], i) => { const p = NOMI[i]; stand(p, DX + x, z, ry); poseSit(p); if (i < 2) p.userData.arms[1].rotation.set(-1.3, 0, 0); });
  if (t < d * 0.5) { stand(OTTO, DX + 0.8, -0.4, Math.PI); poseSit(OTTO); pale(0.6); }
  else { const u = clamp((t - d * 0.5) / (d * 0.5)); stand(OTTO, DX + 0.8 + u * 2.4, -0.4 + u * 0.4, Math.PI / 2); poseWalk(OTTO, t * 14, 1.2); pale(1); OTTO.userData.arms[1].rotation.set(-2.3, 0, -0.5); say(toire, t, d * 0.5, DX + 1.4, 2.4, -0.4, 0.65); }
  say(karaage, t, 0.15, DX, 1.3, -1.2, 0.55);
  setHud('パパのつわり', '8週目', 1);
  look(DX + 0.4, 2.7, 3.6, DX + 0.2, 1.0, -1.2, 52);
  return S;
}
function sKiai(t, d) { // 10週目。夫、上司に 気合いが足りない と言われる
  reset(); lift(140); S.background.set('#e6e9ee'); stand(BUCHO, FX - 0.5, -2.2, 0.3); BUCHO.userData.arms[1].rotation.set(-1.5, 0, 0); PILE.children.forEach(c => c.visible = false);
  stand(OTTO, FX + 0.6, -0.9, -2.6); pale(0.7); OTTO.userData.head.rotation.x = 0.3; sweatO.userData.set(1, t);
  if (t > d * 0.3) say(kiai, t, d * 0.3, FX - 0.5, 2.5, -2.2, 1.0);
  setHud('パパのつわり', '10週目', 1);
  look(FX + 0.5, 2.0, 4.0, FX, 1.5, -1.6, 50);
  return S;
}
function sPer(t, d) { // つわりは、妊娠した人の50〜80%が経験する
  reset(); lift(170); S.background.set('#242a3a'); TEN.forEach((p, i) => { p.visible = true; if (TEN_M[i] && i < 8 && t > 0.5 + i * 0.12) TEN_M[i].material.color.set(i < 5 ? '#d0306a' : '#e888b0'); });
  if (t > d * 0.45) say(per, t, d * 0.45, EX, 2.7, -0.6, 1.2);
  setTop('つわりを経験する人', '50〜80%', fade(t, d * 0.45, d, 0.25), PINK); setHud('妊娠した人', '10人のうち', 1);
  look(EX, 1.9, 7.0, EX, 1.4, -0.6, 50);
  return S;
}
function sWeeks(t, d) { // 多くは妊娠5〜6週ごろに始まり、12〜16週ごろにおさまる
  reset(); lift(180); S.background.set('#242a3a'); WEEKBAR.visible = true;
  const e = lerp(5, 16, easeOut(clamp((t - 0.4) / (d * 0.6)))); TSUWARI.visible = true; TSUWARI.scale.x = (e - 5) * 0.3; TSUWARI.position.set((wx(5) + wx(e)) / 2, 1.5, 0.02);
  wk.forEach((x, i) => { if (i === 0 || e >= x.w - 0.1) say(x.l, t, i === 0 ? 0.2 : 0.3 + d * 0.6 * (x.w - 5) / 11, wx(x.w), i === 1 ? 2.1 : 0.9, 0.1, 0.75); });
  setTop('つわりの時期（多くの人）', '5〜6週 → 12〜16週', fade(t, 0.3, d, 0.25), PINK); setHud('妊娠', '週', 1);
  look(EX, 1.6, 11.5, EX, 1.5, 0, 50);
  return S;
}
function sNyuin(t, d) { // 0.5〜2%は、入院が必要になるほど重くなる
  reset(); lift(170); S.background.set('#242a3a'); BED.visible = true; if (t > d * 0.35) say(nyuin, t, d * 0.35, EX, 1.7, -0.6, 0.6);
  setTop('入院が必要なほど重い人（とされる）', '0.5〜2%', fade(t, 0.3, d, 0.25), GOLD); setHud('妊娠悪阻', '妊娠した人のうち', 1);
  look(EX + 1.6, 2.2, 3.4, EX, 0.8, -0.8, 50);
  return S;
}
function sBaby(t, d) { // 日本で去年生まれた赤ちゃんは、67万1,270人（2025年）
  reset(); lift(170); S.background.set('#242a3a'); CRIBS.forEach((c, i) => { c.visible = t > 0.2 + i * 0.06; });
  const n = Math.round(671270 * easeOut(clamp((t - 0.3) / 1.6)));
  setTop('2025年に生まれた赤ちゃん', comma(n) + '人', fade(t, 0.3, d, 0.25), GREEN); setHud('厚生労働省', '人口動態統計', 1);
  look(EX, 3.4, 4.6, EX, 0.6, -1.6, 50);
  return S;
}
function sShinsei(t, d) { // 16週目。日本中の会社に、パパのつわり休みの申請が届く
  reset(); lift(140); S.background.set('#e6e9ee'); stand(BUCHO, FX - 0.1, -2.3, 0); sweatB.userData.set(1, t); BUCHO.userData.arms[0].rotation.set(-0.6, 0, 0.3); BUCHO.userData.arms[1].rotation.set(-0.6, 0, -0.3);
  const n = Math.floor(40 * easeOut(clamp((t - 0.2) / (d * 0.7)))); PILE.children.forEach((c, i) => c.visible = i < n);
  if (t > d * 0.3) say(shinsei, t, d * 0.3, FX, 2.6, -1.6, 1.0);
  setHud('パパのつわり', '16週目', 1);
  look(FX + 0.3, 1.9, 2.2, FX, 1.2, -1.5, 50);
  return S;
}
function sKekka(t, d) { // 結果：パパにもつわりが来たら、つわりで休める会社が一気に増えた
  reset(); lift(140); S.background.set('#e6e9ee'); stand(BUCHO, FX - 0.1, -2.3, 0); BUCHO.userData.arms[1].rotation.set(-1.5, 0, 0);
  say(yasumeru, t, 0.2, FX, 2.05, -1.6, 0.9);
  setTop('結果：パパにも来たら', '休める会社が一気に増えた', fade(t, 0.3, d, 0.25), GOLD);
  look(FX + 0.3, 1.9, 2.2, FX, 1.2, -1.5, 50);
  return S;
}
function sImi(t, d) { // 大変だね のひと言は、自分が吐くまで、本当の意味にならなかった
  reset(); lift(120); stand(TSUMA, -0.6, -1.3, 0.35); stand(OTTO, 0.35, -1.25, -0.3); pale(0.5); OTTO.userData.arms[0].rotation.set(-1.2, 0, 0.6); TSUMA.userData.arms[1].rotation.set(-0.5, 0, -0.3);
  if (t < d * 0.5) say(taihen, t, 0.1, 0.35, 2.4, -1.2, 0.65); else say(imi, t, d * 0.5, 0.35, 2.4, -1.2, 0.72);
  livCam(0.5);
  return S;
}
function sAsk(t) { reset(); lift(0); couple(1); say(BIGSTICK, t, -1, -0.7, 2.45, -1.2, 0.7); livCam(0.3); return S; }

const NARR = { '夫': 'おっと', 'トイレ': 'トイレ', '駆け込む': 'かけこむ', '妻': 'つま', '検査薬': 'けんさやく', '持った': 'もった', '妻たち': 'つまたち', '不満': 'ふまん', '毎朝': 'まいあさ', '吐いて': 'はいて', '大変だね': 'たいへんだね', 'ひと言': 'ひとこと', '5週目': 'ごしゅうめ', '満員電車': 'まんいんでんしゃ', '耐えられず': 'たえられず', '途中下車': 'とちゅうげしゃ', '8週目': 'はっしゅうめ', '会社': 'かいしゃ', '飲み会': 'のみかい', '唐揚げ': 'からあげ', '10週目': 'じゅっしゅうめ', '上司': 'じょうし', '気合い': 'きあい', '足りない': 'たりない', '言われる': 'いわれる', '妊娠': 'にんしん', '50〜80%': 'ごじゅっパーセントからはちじゅっパーセント', '経験': 'けいけん', '多く': 'おおく', '5〜6週': 'ごしゅうからろくしゅう', '始まり': 'はじまり', '12〜16週': 'じゅうにしゅうからじゅうろくしゅう', '0.5〜2%': 'れいてんごパーセントからにパーセント', '入院': 'にゅういん', '必要': 'ひつよう', '重く': 'おもく', '日本': 'にほん', '去年': 'きょねん', '生まれた': 'うまれた', '赤ちゃん': 'あかちゃん', '67万1,270人': 'ろくじゅうななまんせんにひゃくななじゅうにん', '2025年': 'にせんにじゅうごねん', '16週目': 'じゅうろくしゅうめ', '日本中': 'にほんじゅう', '休み': 'やすみ', '申請': 'しんせい', '届く': 'とどく', '結果：': '結果、', '来たら': 'きたら', '休める': 'やすめる', '一気に': 'いっきに', '増えた': 'ふえた', '自分': 'じぶん', '吐く': 'はく', '本当の意味': 'ほんとうのいみ', '重かった': 'おもかった', '軽かった': 'かるかった' };
const P = planTimes([
  ['夫がトイレへ駆け込む。', (t, d) => sToilet(t, 2 * d)],
  ['妻は検査薬を持ったまま、<br>ぽかん。', (t, d) => sToilet(t + d, 2 * d)],
  ['妻たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['毎朝吐いていても、夫は<br>大変だね のひと言だけ。', (t, d) => sFuman(t + d, 2 * d)],
  ['5週目。夫、満員電車のにおいに<br>耐えられず、途中下車。', sTrain],
  ['8週目。夫、会社の飲み会の<br>唐揚げのにおいで、トイレへ。', sNomi],
  ['10週目。夫、上司に<br>気合いが足りない と言われる。', sKiai],
  ['つわりは、妊娠した人の<br>50〜80%が経験する。', sPer],
  ['多くは妊娠5〜6週ごろに始まり、', (t, d) => sWeeks(t, 2 * d)],
  ['12〜16週ごろにおさまる。', (t, d) => sWeeks(t + d, 2 * d)],
  ['0.5〜2%は、入院が必要に<br>なるほど重くなる。', sNyuin],
  ['日本で去年生まれた赤ちゃんは、', (t, d) => sBaby(t, 2 * d)],
  ['67万1,270人（2025年）。', (t, d) => sBaby(t + d, 2 * d)],
  ['16週目。日本中の会社に、', (t, d) => sShinsei(t, 2 * d)],
  ['パパのつわり休みの<br>申請が届く。', (t, d) => sShinsei(t + d, 2 * d)],
  ['結果：パパにもつわりが来たら、', (t, d) => sKekka(t, 2 * d)],
  ['つわりで休める会社が<br>一気に増えた。', (t, d) => sKekka(t + d, 2 * d)],
  ['大変だね のひと言は、<br>自分が吐くまで、', (t, d) => sImi(t, 2 * d)],
  ['本当の意味に<br>ならなかった。', (t, d) => sImi(t + d, 2 * d)],
  ['つわり、重かった？ 軽かった？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0801',
    v2: true,
    tt: 'main',
    hookLine: '妊娠検査薬の2本線と同時に、隣の夫の顔が真っ青になる。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '男と女',
    title: 'もしも日本中のパパに、つわりが来たら？',
    titleHtml: 'もしも日本中の<br>パパに、<br>つわりが来たら？',
    mood: 'mystery', seed: 801, hits: [TP, P.at(7, 0.3), P.at(15)], risers: [P.at(6)], impacts: [P.at(7, 0.6), P.at(12, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'whoosh'], [P.at(4, 0.5), 'meter', 0.3], [P.at(5, 1.0), 'whoosh'], [P.at(6, 0.4), 'alarm'], [P.at(13, 0.4), 'meter', 0.4]],
    narr: NARR,
    ask: 'つわり、重かった？ 軽かった？',
    caption: 'もしも日本中のパパに、つわりが来たら？\n\n夫がトイレへ駆け込む。妻は検査薬を持ったまま、ぽかん。\n妻たちの不満から。毎朝吐いていても、夫は 大変だね のひと言だけ。\n5週目。夫、満員電車のにおいに耐えられず、途中下車。\n8週目。夫、会社の飲み会の唐揚げのにおいで、トイレへ。\n10週目。夫、上司に 気合いが足りない と言われる。\nつわりは、妊娠した人の50〜80%が経験する。\n多くは妊娠5〜6週ごろに始まり、12〜16週ごろにおさまる。\n0.5〜2%は、入院が必要になるほど重くなる。\n日本で去年生まれた赤ちゃんは、67万1,270人（2025年）。\n16週目。日本中の会社に、パパのつわり休みの申請が届く。\n\n結果：パパにもつわりが来たら、つわりで休める会社が一気に増えた。\n大変だね のひと言は、自分が吐くまで、本当の意味にならなかった。\n\nつわり、重かった？ 軽かった？ コメントで教えて。\n\n出典：つわりの頻度・時期（臨床婦人科産科の解説ほか、厚生労働省 女性にやさしい職場づくりナビ）、妊娠悪阻（全妊婦の0.5〜2%とされる。メディカルノートほか。0.1〜0.35%とする文献もあります）、厚生労働省 令和7年（2025）人口動態統計 確定数（出生数 671,270人）\n※パパのつわりは もしも の話です。登場する人物・会社は架空です\n\n毎朝つらいのに 大変だね だけの夫に、そのまま送って',
    hashtags: ['もしもラボ', 'もしも', 'つわり', '妊娠', '男と女のもしも'],
    endStats: [['つわりを経験する人', '50〜80%', '妊娠した人のうち'], ['入院が必要なほど重い人', '0.5〜2%', 'とされる'], ['2025年に生まれた赤ちゃん', '67万1,270人', '厚生労働省']],
    sources: '出典：つわりの頻度（医療機関の解説）・妊娠悪阻（メディカルノートほか）<br>厚生労働省 人口動態統計（2025年 確定数）<br>※人物は架空です',
  },
});
