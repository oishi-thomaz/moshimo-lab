import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeOji, makeMan, makeWoman, label, pop, makePhone } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable, makeBench } from '../scenes/home.js';

// もしもSNSから、子どもの顔出し投稿が消えたら？（社会の消えたら・台本 S166）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。子どもの寝顔・テストの点・発表会まで毎日顔出しで投稿していいねを待つママの回。
// 後半で 孫の写真を親戚のグループに全部流すじいじ にも返す（世代と男女をまたぐ両叩き）
// 数字は使わない（3つ・10年は筋の中の数。顔出し投稿の調査の数字は出さない）。実在のSNS・アプリの画面・ロゴ・配色は出さない（架空の画面）
// 子どもの写真は寝顔・ごはん程度（肌の出る写真は描かない）。子どもは笑わない（載せられる側）。ママの年齢や見た目をばかにしない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#d8d0c4', ground: '#8a7a68' }); hemi.intensity = 1.25;
const MAMA = makeWoman({ shirt: '#e8a0b8', hair: '#3a2620', pants: '#4a4f5e' }); S.add(MAMA); const sweatM = makeSweat(); MAMA.userData.head.add(sweatM);
const KID = makeWoman({ shirt: '#f2c14e', hair: '#2a1e18', pants: '#3b5a8a', scale: 0.6 }); S.add(KID);
const TEEN = makeWoman({ shirt: '#2b3346', hair: '#2a1e18', pants: '#2b3346', skirt: true, scale: 0.92 }); S.add(TEEN);
const RIBBON = box(0.16, 0.08, 0.03, mat('#c8242c')); RIBBON.position.set(0, 1.38, 0.15); TEEN.add(RIBBON);
const JIJI = makeOji(rng(11), { shirt: '#7a6a55', bald: true, hair: '#9a9a9a' }); S.add(JIJI); const sweatJ = makeSweat(); JIJI.userData.head.add(sweatJ);
const PH = box(0.09, 0.17, 0.02, mat('#15161c')); S.add(PH); // 手のスマホ
const sparkA = makeSparkles(90, 0.05, 0xffffff); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; } // 最初の1回だけ（毎コマ決め直すとチラつく）

// 大きなスマホ（架空のSNSの画面）
const BIG = makePhone({ w: 1.0, h: 1.96, cw: 540, ch: 1060 }); S.add(BIG.g);
const F = (px, w = 900) => `${w} ${px}px "Noto Sans CJK JP", sans-serif`;
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function head(g, w, title = 'もしもSNS（架空）') { g.fillStyle = '#f4f5f8'; g.fillRect(0, 0, w, 1060); g.fillStyle = '#6a8a7a'; g.fillRect(0, 0, w, 90); g.fillStyle = '#fff'; g.font = F(44); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, w / 2, 47); }
function sleepPic(g, x, y, w, h) { g.fillStyle = '#c8d8f0'; rr(g, x, y, w, h, 16); g.fillStyle = '#f4f0e8'; rr(g, x + 30, y + h * 0.18, w * 0.42, h * 0.3, 20); g.fillStyle = '#f0d0b0'; g.beginPath(); g.arc(x + w * 0.36, y + h * 0.42, h * 0.2, 0, 7); g.fill(); g.fillStyle = '#2a1e18'; g.beginPath(); g.arc(x + w * 0.36, y + h * 0.33, h * 0.2, Math.PI, 0); g.fill(); g.strokeStyle = '#2a2220'; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + w * 0.36 + s * h * 0.08, y + h * 0.44, h * 0.04, 0, Math.PI); g.stroke(); } g.fillStyle = '#7a98c8'; rr(g, x + 20, y + h * 0.58, w - 40, h * 0.36, 20); }
function dinnerPic(g, x, y, w, h) { g.fillStyle = '#e8d8c0'; rr(g, x, y, w, h, 16); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w * 0.32, h * 0.32, 0, 0, 7); g.fill(); g.fillStyle = '#d88a4a'; g.beginPath(); g.ellipse(x + w / 2 - 30, y + h / 2, w * 0.13, h * 0.12, 0, 0, 7); g.fill(); g.fillStyle = '#7ab060'; g.beginPath(); g.ellipse(x + w / 2 + 60, y + h / 2 + 10, w * 0.08, h * 0.08, 0, 0, 7); g.fill(); }
function scr(mode, a = {}) {
  BIG.draw(mode + JSON.stringify(a), (g, w) => {
    head(g, w, mode === 'group' ? '親戚グループ（架空）' : mode === 'search' ? 'もしも検索（架空）' : 'もしもSNS（架空）');
    if (mode === 'post') {
      g.fillStyle = '#fff'; rr(g, 16, 110, w - 32, 760, 18); g.fillStyle = '#2a2e38'; g.font = F(36); g.textAlign = 'left'; g.fillText('新しい投稿', 40, 160); g.font = F(32, 700); g.fillText('寝顔がかわいすぎる', 40, 215);
      if (a.pic) sleepPic(g, 40, 250, w - 80, 440); else { g.strokeStyle = '#c8ccd4'; g.lineWidth = 6; g.setLineDash([18, 12]); g.strokeRect(40, 250, w - 80, 440); g.setLineDash([]); }
      g.fillStyle = a.pressed ? '#3a6a5a' : '#6a8a7a'; rr(g, w / 2 - 130, 740, 260, 90, 45); g.fillStyle = '#fff'; g.font = F(42); g.textAlign = 'center'; g.fillText('投稿する', w / 2, 787);
    }
    if (mode === 'dinner' || mode === 'likes') {
      g.fillStyle = '#fff'; rr(g, 16, 110, w - 32, 720, 18); g.fillStyle = '#2a2e38'; g.font = F(34, 700); g.textAlign = 'left'; g.fillText('今日の晩ごはん', 40, 165); dinnerPic(g, 40, 200, w - 80, 420);
      g.fillStyle = '#e85a7a'; g.font = F(70); g.fillText('♥', 50, 700); g.fillStyle = '#2a2e38'; g.font = F(60); g.fillText(mode === 'likes' ? '3' : '…', 130, 700);
    }
    if (mode === 'group') {
      for (let i = 0; i < 3; i++) { g.fillStyle = i < 2 ? '#fff' : '#d8f0d0'; rr(g, i < 2 ? 16 : 140, 120 + i * 200, w - 156, 170, 18); }
      g.fillStyle = '#6a7080'; g.font = F(34); g.textAlign = 'left'; g.fillText('おばさん：元気？', 40, 205); g.fillText('いとこ：また会おうね', 40, 405);
      g.fillStyle = '#9aa0aa'; g.font = F(40); g.textAlign = 'center'; g.fillText('送れる写真 0枚', w / 2 + 60, 605);
      g.fillStyle = '#e8eaee'; rr(g, 30, 900, w - 60, 100, 50); g.fillStyle = '#9aa0aa'; g.font = F(34); g.fillText('メッセージを入力', w / 2, 950);
    }
    if (mode === 'search') {
      g.fillStyle = '#fff'; rr(g, 24, 120, w - 48, 100, 50); g.fillStyle = '#2a2e38'; g.font = F(40); g.textAlign = 'left'; g.fillText('検索：自分の名前', 60, 172);
      for (let i = 0; i < 3; i++) { g.fillStyle = '#fff'; rr(g, 24, 260 + i * 170, w - 48, 140, 16); g.fillStyle = '#c8ccd4'; rr(g, 50, 290 + i * 170, 300, 26, 10); rr(g, 50, 340 + i * 170, w - 160, 22, 10); }
      g.fillStyle = '#5a6a8a'; g.font = F(44); g.textAlign = 'center'; g.fillText('寝顔の写真は 出てこない', w / 2, 840);
    }
  });
}

// ---------- A：夜の子ども部屋（原点） ----------
room({ x: 0, w: 8, d: 6, h: 3.0, wall: '#d8d0e0', floor: '#9a8468' });
const FUTON = box(1.0, 0.16, 1.7, mat('#f4f0e8')); FUTON.position.set(-0.9, 0.08, -1.6); S.add(FUTON);
const KAKE = box(0.95, 0.14, 1.1, mat('#e8a0b8')); KAKE.position.set(-0.9, 0.3, -1.35); S.add(KAKE);
const PILLOW = box(0.5, 0.12, 0.3, mat('#ffffff')); PILLOW.position.set(-0.9, 0.22, -2.25); S.add(PILLOW);
const LAMPA = new THREE.PointLight(0xffd8a0, 2.6, 8, 1.5); LAMPA.position.set(1.2, 2.2, 0.5); S.add(LAMPA);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.45 }); S.add(pa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const kikanai = label('わたしの顔、わたしに聞いてない', { w: 1300, size: 82, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.55 }); S.add(kikanai);
const meishi = label('名刺', { w: 512, size: 130, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.55 }); S.add(meishi);
const CARD = new THREE.Group(); { const c = box(0.5, 0.3, 0.015, mat('#fbfaf5')); CARD.add(c); } S.add(CARD);
const ihaha = label('いい母親です', { w: 640, size: 90, color: '#2a2e38', sx: 0.42 }); ihaha.material.depthTest = false; ihaha.renderOrder = 8; S.add(ihaha);

// ---------- B：公園（x=60） ----------
const BX = 60;
flat(20, 12, '#8ab870', BX, -1);
const SAND = box(2.2, 0.08, 1.6, mat('#e8d8a8')); SAND.position.set(BX + 1.6, 0.04, -2.0); S.add(SAND);
const SLIDE = new THREE.Group(); { const p = box(0.7, 1.3, 0.7, mat('#e87a5a')); p.position.y = 0.65; SLIDE.add(p); const s = box(0.5, 0.06, 1.8, mat('#f2c14e')); s.position.set(0, 0.7, 1.1); s.rotation.x = 0.6; SLIDE.add(s); } SLIDE.position.set(BX - 2.0, 0, -2.6); S.add(SLIDE);
const TREES = []; for (let i = 0; i < 4; i++) { const t = new THREE.Group(); const tr = box(0.2, 1.2, 0.2, mat('#7a5a3a')); tr.position.y = 0.6; t.add(tr); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0), mat('#5a9a50', { flatShading: true })); c.position.y = 1.6; t.add(c); t.position.set(BX - 4 + i * 2.6, 0, -4.5); S.add(t); TREES.push(t); }
const BAG = box(0.3, 0.26, 0.14, mat('#a86a5a')); S.add(BAG);
const sumaho = label('スマホは バッグの中', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.2 }); S.add(sumaho);

// ---------- C：じいじの家（x=110） ----------
const CX = 110;
room({ x: CX, w: 8, d: 6, h: 3.0, wall: '#e8dcc8', floor: '#a8865e' });
const TATAMI = box(3, 0.04, 2.4, mat('#c8c48a')); TATAMI.position.set(CX, 0.02, -1.2); S.add(TATAMI);
const okuru = label('送るものが ない', { w: 900, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.05 }); S.add(okuru);
const moshimoshi = label('もしもし、元気か？', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(moshimoshi);

// ---------- D：10年後の部屋（x=160） ----------
const DX = 160;
room({ x: DX, w: 7, d: 5, h: 3.0, wall: '#dfe6ee', floor: '#8a7a6a' });
const DESK = makeTable({ w: 1.4, d: 0.7, h: 0.72, color: '#c9a77a' }); DESK.position.set(DX, 0, -1.7); S.add(DESK);
const juunen = label('10年後', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.65 }); S.add(juunen);
const erabu = label('自分で 選んで載せる', { w: 1000, size: 92, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.2 }); S.add(erabu);

const LABELS = [pa, katamaru, kikanai, meishi, ihaha, sumaho, okuru, moshimoshi, juunen, erabu];
const PEOPLE = [MAMA, KID, TEEN, JIJI];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); sweatJ.userData.set(0);
  BIG.g.visible = false; PH.visible = false; CARD.visible = false; BAG.visible = false; TBL.visible = false; S.background.set('#d8d0c4'); hemi.intensity = 1.25;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function handPos(p, i = 1, off = [0, -0.66, 0.1]) { p.updateMatrixWorld(); const v = new THREE.Vector3(...off); p.userData.arms[i].localToWorld(v); return v; }
function phoneIn(p, i = 1) { p.userData.arms[i].rotation.set(-1.3, 0, i ? 0.25 : -0.25); const v = handPos(p, i); PH.visible = true; PH.position.copy(v); PH.rotation.set(-0.3, p.rotation.y, 0); return v; }
function bigAt(x, y, z, s = 1, ry = 0) { BIG.g.visible = true; BIG.g.position.set(x, y, z); BIG.g.scale.setScalar(s); BIG.g.rotation.set(0, ry, 0); }
const TP = 0.35;
function night() { S.background.set('#2a2838'); hemi.intensity = 0.8; }
function sleepKid() { KID.visible = true; KID.rotation.set(-Math.PI / 2, 0, 0); KID.position.set(-0.9, 0.24, -1.0); }
function mamaRoom() { MAMA.visible = true; MAMA.position.set(0.55, 0, -0.9); MAMA.rotation.y = -0.5; phoneIn(MAMA); }
function shot0(t) { // 0秒＝サムネ：ママが投稿した子どもの寝顔の写真が、投稿ボタンを押した瞬間にパッと消える
  reset(); lift(0); night(); sleepKid(); mamaRoom();
  const on = t > TP; scr('post', { pic: !on, pressed: on });
  bigAt(0.2, 1.2, 0.3, 0.5, -0.12);
  if (on) { sparkA.init([[0.2, 1.25, 0.35]], 0.5, 0.6); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(pa, t, TP, 0.45, 1.6, 0.4, 0.32); }
  const u = ease(clamp(t / 3)) * 0.3; look(lerp(0.1, 0.05, u), 1.45, lerp(2.75, 2.6, u), 0.05, 1.62, -0.4, 50);
  return S;
}
function sKatamaru(t, d) { // いいねを待っていたママが、スマホを持ったまま固まる
  reset(); lift(120); night(); sleepKid(); mamaRoom(); sweatM.userData.set(clamp(t / d * 2), t); MAMA.userData.head.rotation.x = 0.35;
  if (t > d * 0.45) say(katamaru, t, d * 0.45, 0.6, 2.15, -0.8, 0.34);
  const u = ease(clamp(t / d)); look(lerp(1.4, 1.2, u), 1.7, lerp(1.8, 1.5, u), 0.1, 1.15, -1.0, 50);
  return S;
}
function sKokoro(t, d) { // 載せられてきた子どもたちの心の声から。わたしの顔、わたしに聞いてない
  reset(); lift(120); S.background.set('#e8e0d0'); KID.visible = true; KID.position.set(-0.6, 0, -0.6); KID.rotation.y = 0.3; KID.userData.head.rotation.x = 0.15;
  MAMA.visible = true; MAMA.position.set(0.8, 0, -1.3); MAMA.rotation.y = -0.5; phoneIn(MAMA);
  if (t > d * 0.45) say(kikanai, t, d * 0.45, -0.1, 1.5, -0.6, 1.05);
  look(0.0, 1.35, 2.7, 0.0, 1.15, -0.8, 50);
  return S;
}
function phoneShot(mode, a, t, d, hud) { reset(); lift(330); S.background.set('#3a3e4a'); scr(mode, a); bigAt(0, 1.6, 0, 0.68); BIG.g.rotation.y = 0; if (hud) setHud('顔出し投稿が消えた', hud, 1); look(0, 1.6, 3.1, 0, 1.6, 0, 50); return S; }
function sDay1(t, d) { // 1日目。ママは、子どもの顔の代わりに、晩ごはんの写真を載せる
  if (t < d * 0.5) { reset(); lift(150); S.background.set('#e8e0d0'); MAMA.visible = true; MAMA.position.set(0.2, 0, -0.9); MAMA.rotation.y = -0.2; phoneIn(MAMA); const TB = TBL; TB.visible = true; setHud('顔出し投稿が消えた', '1日目', 1); look(0.9, 1.7, 1.6, 0.0, 1.0, -1.2, 50); return S; }
  return phoneShot('dinner', {}, t, d, '1日目');
}
const TBL = makeTable({ w: 1.2, d: 0.7, h: 0.72, color: '#c9a77a' }); TBL.position.set(-0.3, 0, -1.6); S.add(TBL); TBL.visible = false;
const PLATE = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.05, 14), mat('#ffffff')); PLATE.position.set(-0.3, 0.77, -1.5); TBL.add(PLATE); PLATE.position.set(0, 0.77, 0.1);
const FOOD = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat('#d88a4a')); FOOD.scale.y = 0.6; FOOD.position.set(0, 0.82, 0.1); TBL.add(FOOD);
function sWeek1(t, d) { // 1週間後。いいねが、3つしかつかない
  phoneShot('likes', {}, t, d, '1週間後'); return S;
}
function park() { S.background.set('#bfe0f0'); hemi.intensity = 1.35; }
function sWeek2(t, d) { // 2週間後。ママが、公園で、スマホを出さずに子どもと遊ぶ
  reset(); lift(150); park(); MAMA.visible = true; KID.visible = true;
  const ph = t * 3; MAMA.position.set(BX + Math.sin(ph * 0.5) * 0.6, 0, -1.0); MAMA.rotation.y = 0.8; poseWalk(MAMA, ph * 2, 0.8); KID.position.set(BX + 0.9 + Math.sin(ph * 0.5 + 0.8) * 0.6, 0, -1.3); KID.rotation.y = -0.8; poseWalk(KID, ph * 2.2, 1);
  BAG.visible = true; BAG.position.set(BX - 1.4, 0.13, -0.6);
  if (t > d * 0.45) say(sumaho, t, d * 0.45, BX + 0.2, 2.05, -0.6, 0.95);
  setHud('顔出し投稿が消えた', '2週間後', 1);
  look(BX + 0.3, 1.8, 3.6, BX + 0.1, 0.9, -1.0, 50);
  return S;
}
function jijiRoom() { S.background.set('#e8dcc8'); JIJI.visible = true; JIJI.position.set(CX, 0, -1.0); JIJI.rotation.y = 0.1; }
function sDemo(t, d) { // でも、困ったのは、ママだけじゃなかった
  reset(); lift(150); jijiRoom(); phoneIn(JIJI); JIJI.userData.head.rotation.x = 0.3;
  const u = ease(clamp(t / d)); look(CX + lerp(1.8, 1.4, u), 1.7, lerp(2.4, 2.0, u), CX, 1.2, -1.0, 50);
  return S;
}
function sJiji(t, d) { // 孫の写真を親戚のグループに全部流していたじいじも、送るものがなくなる
  if (t < d * 0.45) { reset(); lift(150); jijiRoom(); phoneIn(JIJI); sweatJ.userData.set(clamp(t / (d * 0.3)), t); look(CX + 1.0, 1.75, 1.8, CX, 1.3, -1.0, 50); return S; }
  phoneShot('group', {}, t, d); say(okuru, t, d * 0.6, 0, 1.25, 0.4, 0.8); return S;
}
function sDenwa(t, d) { // じいじは、写真の代わりに、孫に電話をかける
  reset(); lift(150); jijiRoom(); phoneIn(JIJI); JIJI.userData.arms[1].rotation.set(-1.55, 0, 0.3); { const v = handPos(JIJI); PH.position.copy(v); PH.rotation.set(-0.1, 0, 0); } JIJI.userData.head.rotation.x = 0.15;
  if (t > d * 0.35) say(moshimoshi, t, d * 0.35, CX - 0.1, 2.1, -0.9, 0.9);
  look(CX + 0.9, 1.75, 2.0, CX, 1.4, -1.0, 50);
  return S;
}
function teenRoom() { S.background.set('#dfe6ee'); TEEN.visible = true; TEEN.position.set(DX - 0.5, 0, -1.2); TEEN.rotation.y = Math.PI / 2; poseSit(TEEN); TEEN.position.y = -0.36; }
function sJuunen(t, d) { // 10年後。中学生になった子どもが、自分の名前を検索しても、寝顔が出てこない
  if (t < d * 0.4) { reset(); lift(150); teenRoom(); phoneIn(TEEN); say(juunen, t, 0.1, DX - 0.5, 2.05, -1.2, 0.55); look(DX + 1.3, 1.5, -0.4, DX - 0.4, 1.15, -1.2, 50); return S; }
  phoneShot('search', {}, t, d); return S;
}
function sErabu(t, d) { // 子どもは、自分の顔を、自分で選んで載せる
  reset(); lift(150); teenRoom(); TEEN.rotation.y = 0.9; TEEN.position.set(DX - 0.4, -0.36, -1.0); phoneIn(TEEN); TEEN.userData.arms[1].rotation.set(-1.7, 0, 0.2);
  if (t > d * 0.4) say(erabu, t, d * 0.4, DX - 0.3, 1.85, -1.0, 0.95);
  look(DX + 0.9, 1.5, 1.3, DX - 0.3, 1.1, -1.0, 50);
  return S;
}
function sKekka(t, d) { // 結果：顔出し投稿が消えて、減ったのはいいねの数で、増えたのは、子どもが自分の顔を自分で決められる時間だった
  reset(); lift(150); park(); MAMA.visible = true; KID.visible = true; MAMA.position.set(BX - 0.35, 0, -1.0); MAMA.rotation.y = 0.5; KID.position.set(BX + 0.45, 0, -1.0); KID.rotation.y = -0.5;
  MAMA.userData.arms[1].rotation.set(-0.5, 0, 0.5); KID.userData.arms[0].rotation.set(-0.5, 0, -0.5);
  setTop('結果：増えたのは', '顔を自分で決める時間', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX + lerp(0.2, 0.0, u), 1.7, lerp(3.0, 3.6, u), BX, 1.0, -1.0, 50);
  return S;
}
function sMeishi(t, d) { // 子どもの顔出しは、成長の記録じゃなく、ママが いい母親 だと見てもらうための、名刺だったのかもしれない
  reset(); lift(150); S.background.set('#e8e0d0'); MAMA.visible = true; MAMA.position.set(0.3, 0, -0.9); MAMA.rotation.y = -0.2; MAMA.userData.arms[1].rotation.set(-1.45, 0, 0.1);
  const v = handPos(MAMA, 1, [0, -0.66, 0.14]);
  if (t > d * 0.3) { CARD.visible = true; CARD.position.set(v.x, v.y + 0.1, v.z + 0.02); CARD.rotation.set(0, MAMA.rotation.y, 0); CARD.scale.setScalar(easeOut(clamp((t - d * 0.3) / 0.3))); ihaha.visible = CARD.scale.x > 0.6; ihaha.position.set(v.x, v.y + 0.1, v.z + 0.06); }
  if (t > d * 0.68) say(meishi, t, d * 0.68, v.x - 0.1, v.y + 0.55, v.z, 0.5);
  look(0.9, 1.7, 1.9, 0.2, 1.3, -0.9, 50);
  return S;
}
function sAsk(t) { reset(); lift(250); night(); sleepKid(); mamaRoom(); scr('post', { pic: false, pressed: true }); bigAt(0.2, 1.2, 0.3, 0.5, -0.12); look(0.05, 1.45, 2.75, 0.05, 1.45, -0.4, 50); return S; }

const NARR = { '待っていた': 'まっていた', '持った': 'もった', '固まる': 'かたまる', '載せられて': 'のせられて', '子どもたち': 'こどもたち', '心の声': 'こころのこえ', '顔': 'かお', '聞いてない': 'きいてない', '1日目': 'いちにちめ', '代わり': 'かわり', '晩ごはん': 'ばんごはん', '写真': 'しゃしん', '載せる': 'のせる', '1週間後': 'いっしゅうかんご', '3つ': 'みっつ', '2週間後': 'にしゅうかんご', '公園': 'こうえん', '出さずに': 'ださずに', '遊ぶ': 'あそぶ', '困った': 'こまった', '孫': 'まご', '親戚': 'しんせき', '全部': 'ぜんぶ', '流していた': 'ながしていた', '送る': 'おくる', '電話': 'でんわ', '10年後': 'じゅうねんご', '中学生': 'ちゅうがくせい', '自分': 'じぶん', '名前': 'なまえ', '検索': 'けんさく', '寝顔': 'ねがお', '出てこない': 'でてこない', '選んで': 'えらんで', '結果：': '結果、', '顔出し': 'かおだし', '投稿': 'とうこう', '消えて': 'きえて', '減った': 'へった', '数': 'かず', '増えた': 'ふえた', '決められる': 'きめられる', '時間': 'じかん', '成長': 'せいちょう', '記録': 'きろく', '母親': 'ははおや', '見て': 'みて', '名刺': 'めいし', '勝手': 'かって' };
const P = planTimes([
  ['いいねを待っていたママが、<br>スマホを持ったまま固まる。', sKatamaru],
  ['載せられてきた子どもたちの<br>心の声から。', (t, d) => sKokoro(t, 2 * d)],
  ['わたしの顔、<br>わたしに聞いてない。', (t, d) => sKokoro(t + d, 2 * d)],
  ['1日目。ママは、<br>子どもの顔の代わりに、', (t, d) => sDay1(t, 2 * d)],
  ['晩ごはんの写真を載せる。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。いいねが、<br>3つしかつかない。', sWeek1],
  ['2週間後。ママが、公園で、<br>スマホを出さずに子どもと遊ぶ。', sWeek2],
  ['でも、困ったのは、<br>ママだけじゃなかった。', sDemo],
  ['孫の写真を親戚のグループに<br>全部流していたじいじも、', (t, d) => sJiji(t, 2 * d)],
  ['送るものがなくなる。', (t, d) => sJiji(t + d, 2 * d)],
  ['じいじは、写真の代わりに、<br>孫に電話をかける。', sDenwa],
  ['10年後。中学生になった<br>子どもが、自分の名前を', (t, d) => sJuunen(t, 2 * d)],
  ['検索しても、寝顔が出てこない。', (t, d) => sJuunen(t + d, 2 * d)],
  ['子どもは、自分の顔を、<br>自分で選んで載せる。', sErabu],
  ['結果：顔出し投稿が消えて、<br>減ったのはいいねの数で、', (t, d) => sKekka(t, 3 * d)],
  ['増えたのは、子どもが<br>自分の顔を自分で決められる', (t, d) => sKekka(t + d, 3 * d)],
  ['時間だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['子どもの顔出しは、<br>成長の記録じゃなく、', (t, d) => sMeishi(t, 3 * d)],
  ['ママが いい母親 だと<br>見てもらうための、', (t, d) => sMeishi(t + d, 3 * d)],
  ['名刺だったのかもしれない。', (t, d) => sMeishi(t + 2 * d, 3 * d)],
  ['子どものころの写真、<br>勝手に載せられてた？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0764',
    v2: true,
    tt: 'main',
    hookLine: 'ママが投稿した子どもの寝顔の写真が、投稿ボタンを押した瞬間にパッと消える。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしもSNSから、子どもの顔出し投稿が消えたら？',
    titleHtml: 'もしもSNSから、<br>子どもの顔出し<br>投稿が消えたら？',
    mood: 'tension', seed: 764, hits: [TP, P.at(12), P.at(15)], risers: [P.at(7)], impacts: [P.at(5, 0.3), P.at(12, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.3), 'bubble'], [P.at(5, 0.4), 'meter', 0.4], [P.at(9, 0.2), 'poof'], [P.at(10, 0.4), 'alarm'], [P.at(13, 0.3), 'bubble'], [P.at(17, 0.3), 'whoosh']],
    narr: NARR,
    ask: '子どものころの写真、勝手に載せられてた？',
    caption: 'もしもSNSから、子どもの顔出し投稿が消えたら？\n\nいいねを待っていたママが、スマホを持ったまま固まる。\n載せられてきた子どもたちの心の声から。わたしの顔、わたしに聞いてない。\n1日目。ママは、子どもの顔の代わりに、晩ごはんの写真を載せる。\n1週間後。いいねが、3つしかつかない。\n2週間後。ママが、公園で、スマホを出さずに子どもと遊ぶ。\nでも、困ったのは、ママだけじゃなかった。\n孫の写真を親戚のグループに全部流していたじいじも、送るものがなくなる。\nじいじは、写真の代わりに、孫に電話をかける。\n10年後。中学生になった子どもが、自分の名前を検索しても、寝顔が出てこない。\n子どもは、自分の顔を、自分で選んで載せる。\n\n結果：顔出し投稿が消えて、減ったのはいいねの数で、増えたのは、子どもが自分の顔を自分で決められる時間だった。\n子どもの顔出しは、成長の記録じゃなく、ママが いい母親 だと見てもらうための、名刺だったのかもしれない。\n\n子どものころの写真、勝手に載せられてた？ コメントで教えて。\n\n※登場する人物・SNSは架空です',
    hashtags: ['もしもラボ', 'もしも', '顔出し', 'SNS', '社会の消えたら'],
    endStats: [['減ったのは', 'いいねの数', 'もしもの結果'], ['増えたのは', '顔を自分で決める時間', 'もしもの結果'], ['顔出し投稿の正体', '名刺', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
