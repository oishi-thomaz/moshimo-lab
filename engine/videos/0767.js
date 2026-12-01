import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeOji, makeMan, makeWoman, label, pop, makePhone } from '../satire-kit.js';
import { makeSuit, makeSweat, poseSit, makeDeskIsland, makeMeetingRoom } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしもクソリプおじさんのアイコンが、本人の顔になったら？（社会の消えたら・台本 S164・作り直し 0707）
// 2026/12/01 ゆうと承認（投稿サーバーで ok）。0707 もしもSNSから、匿名が消えたら？ の冒頭を作り直し（plan/remake.md の20）。
// 夜の居間で料理の写真に まずそう と送った瞬間、おじさんのアイコンが本人の顔写真に変わり、横の娘が見つけて固まる回。後半で裏垢の若手に返す両叩き
// 数字は使わない（誹謗中傷の相談件数は出さない）。実在のSNS・アプリのロゴ・画面の配色・実在の人物の投稿は出さない（架空の画面。顔写真は架空の人物）
// 実名や顔をさらすことをよいこととして描かない（自分の顔が自分のアイコンになるだけ。本名は出さない）。悪口の文面は まずそう・説教 程度。娘は笑わない（見つける側）

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#d8d4e0', ground: '#9a98a8' }); hemi.intensity = 1.3;
const OJI = makeOji(rng(14), { shirt: '#7a6a55', bald: true }); S.add(OJI);
const sweatO = makeSweat(); OJI.userData.head.add(sweatO);
const OPHONE = box(0.09, 0.17, 0.02, mat('#15161c')); OPHONE.position.set(0, -0.66, 0.08); OJI.userData.arms[1].add(OPHONE);
const WAKATE = makeMan({ shirt: '#e8e4dc', hair: '#3a2a1e', pants: '#3a3f4e' }); S.add(WAKATE);
const sweatW = makeSweat(); WAKATE.userData.head.add(sweatW);
const WPHONE = box(0.09, 0.17, 0.02, mat('#15161c')); WPHONE.position.set(0, -0.66, 0.08); WAKATE.userData.arms[1].add(WPHONE);
const BOSS = makeSuit({ jacket: '#3a4256', tie: '#3a6ab2', old: true }); S.add(BOSS);

// 大きなスマホ（架空のSNSの画面）
const BIG = makePhone({ w: 1.25, h: 2.45, cw: 540, ch: 1060 }); S.add(BIG.g);
const F = (px, w = 900) => `${w} ${px}px "Noto Sans CJK JP", sans-serif`;
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function anonIcon(g, x, y, r) { g.fillStyle = '#b8bcc8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#e8eaf0'; g.beginPath(); g.arc(x, y - r * 0.2, r * 0.38, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + r * 0.62, r * 0.62, r * 0.4, 0, Math.PI, 0); g.fill(); }
function faceIcon(g, x, y, r) { g.fillStyle = '#f0d0b0'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#9a9a9a'; g.fillRect(x - r * 0.95, y - r * 0.5, r * 0.25, r * 0.6); g.fillRect(x + r * 0.7, y - r * 0.5, r * 0.25, r * 0.6); g.fillStyle = '#1a1a1a'; g.fillRect(x - r * 0.38, y - r * 0.15, r * 0.16, r * 0.24); g.fillRect(x + r * 0.22, y - r * 0.15, r * 0.16, r * 0.24); g.fillStyle = '#2a2220'; g.fillRect(x - r * 0.3, y + r * 0.32, r * 0.6, r * 0.1); }
function header(g, w) { g.fillStyle = '#f4f5f8'; g.fillRect(0, 0, w, 1060); g.fillStyle = '#5a5e8a'; g.fillRect(0, 0, w, 90); g.fillStyle = '#fff'; g.font = F(46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('もしもSNS（架空）', w / 2, 47); }
function post(g, w, y, who, body, pic) { g.fillStyle = '#fff'; rr(g, 16, y, w - 32, pic ? 330 : 190, 18); anonIcon(g, 70, y + 56, 34); g.fillStyle = '#2a2e38'; g.textAlign = 'left'; g.font = F(34); g.fillText(who, 120, y + 52); g.font = F(34, 700); g.fillText(body, 40, y + 130); if (pic) { g.fillStyle = pic; rr(g, 40, y + 170, w - 80, 140, 14); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, y + 240, 50, 0, 7); g.fill(); g.fillStyle = '#e88a3a'; g.beginPath(); g.arc(w / 2, y + 240, 34, 0, 7); g.fill(); } }
function replyBox(g, w, y, face, text, del) {
  g.fillStyle = '#fff'; rr(g, 16, y, w - 32, 300, 18); if (face) faceIcon(g, 80, y + 70, 48); else anonIcon(g, 80, y + 70, 48);
  g.fillStyle = '#6a7080'; g.textAlign = 'left'; g.font = F(face ? 42 : 36); g.fillText('ななしのおじ', 145, y + 72);
  g.fillStyle = '#2a2e38'; g.font = F(52); g.fillText(text, 40, y + 190); if (del) { g.strokeStyle = '#c8242c'; g.lineWidth = 8; g.beginPath(); g.moveTo(36, y + 190); g.lineTo(60 + g.measureText(text).width, y + 190); g.stroke(); }
  g.fillStyle = '#5a5e8a'; rr(g, w - 200, y + 230, 160, 52, 26); g.fillStyle = '#fff'; g.font = F(32); g.textAlign = 'center'; g.fillText('送信', w - 120, y + 257);
}
function scr(mode, a = {}) {
  const key = mode + JSON.stringify(a);
  BIG.draw(key, (g, w, h) => {
    header(g, w);
    if (mode === 'reply') { post(g, w, 110, a.who || '料理好き', a.body || '今日の晩ごはん', a.pic); replyBox(g, w, 480, a.face, a.text || '', a.del); }
    if (mode === 'like') { post(g, w, 110, '旅行好き', '初めての一人旅', '#7fc8e8'); g.fillStyle = '#fff'; rr(g, 16, 470, w - 32, 140, 18); g.fillStyle = '#e85a7a'; g.font = F(96); g.textAlign = 'center'; g.fillText('♥', w / 2 - 70, 545); g.fillStyle = '#2a2e38'; g.font = F(48); g.fillText('いいね', w / 2 + 70, 545); faceIcon(g, 80, 700, 40); g.fillStyle = '#6a7080'; g.font = F(36); g.textAlign = 'left'; g.fillText('ななしのおじ', 135, 702); }
    if (mode === 'ura') { g.fillStyle = '#fff'; rr(g, 16, 110, w - 32, 340, 18); faceIcon(g, 80, 175, 46); g.fillStyle = '#c8242c'; g.font = F(38); g.textAlign = 'left'; g.fillText('会社やめたい垢', 140, 178); g.fillStyle = '#2a2e38'; g.font = F(46); g.fillText('うちの上司、', 40, 290); g.fillText('ほんとに無理…', 40, 360); if (!a.real) { g.fillStyle = '#3a3e4a'; g.beginPath(); g.arc(80, 175, 48, 0, 7); g.fill(); } }
    if (mode === 'quiet') { for (let i = 0; i < 4; i++) { g.fillStyle = '#fff'; rr(g, 16, 110 + i * 230, w - 32, 200, 18); anonIcon(g, 70, 165 + i * 230, 30); g.fillStyle = '#c8ccd4'; rr(g, 120, 150 + i * 230, 260, 26, 10); rr(g, 40, 220 + i * 230, w - 120, 26, 10); } g.fillStyle = '#9aa0aa'; g.font = F(40); g.textAlign = 'center'; g.fillText('新しい返信は ありません', w / 2, 1010); }
    if (mode === 'thanks') { post(g, w, 110, '道案内した人', '駅で迷ってた人を案内した', null); replyBox(g, w, 340, true, 'ありがとう', false); }
  });
}

// ---------- A：夜の居間（原点） ----------
room({ x: 0, w: 9, d: 7, h: 3.0, wall: '#d8d0c4', floor: '#8a7a68' });
const SOFA = new THREE.Group(); { const b = box(2.2, 0.45, 0.9, mat('#5a6a8a')); b.position.y = 0.22; SOFA.add(b); const bk = box(2.2, 0.6, 0.2, mat('#4a5a7a')); bk.position.set(0, 0.7, -0.4); SOFA.add(bk); } SOFA.position.set(-0.4, 0, -1.6); S.add(SOFA);
const LAMP = new THREE.PointLight(0xffd8a0, 2.2, 8, 1.5); LAMP.position.set(-1.6, 2.4, 0); S.add(LAMP);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.45 }); S.add(pa);
const jitsumei = label('アイコンが 本人の顔に', { w: 1000, size: 92, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.2 }); S.add(jitsumei);
const sparkA = makeSparkles(90, 0.05, 0xffffff); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; } // 最初の1回だけ（毎コマ決め直すとチラつく）
const iitai = label('知らない人に 説教と悪口', { w: 1200, size: 88, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.6 }); S.add(iitai);
const VICT = [makeWoman({ shirt: '#e8a0b8', hair: '#3a2620' }), makeMan({ shirt: '#7aa0c8', hair: '#2a2220' }), makeWoman({ shirt: '#9ad0a0', hair: '#5a3a28' })]; VICT.forEach(p => S.add(p));
const TSU = ['1通目', '2通目', '3通目'].map(s => { const l = label(s, { w: 512, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.6 }); S.add(l); return l; });

// ---------- B：若手の机（x=60） ----------
const BX = 60;
room({ x: BX, w: 9, d: 7, h: 3.2, wall: '#e6e9ee', floor: '#7d8798' });
const ISL = makeDeskIsland(2); ISL.position.set(BX, 0, -0.8); S.add(ISL);
const demo = label('顔が出たのは おじさんだけじゃない', { w: 1300, size: 84, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.85 }); S.add(demo);
const uraaka = label('裏垢も 本人の顔', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.05 }); S.add(uraaka);

// ---------- C：会議室（x=120） ----------
const CX = 120;
const MR = makeMeetingRoom(); MR.position.set(CX, 0, 0); S.add(MR);
const soudan = label('相談の時間 ください', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.4 }); S.add(soudan);

// ---------- 結果・ひねり ----------
const shizuka = label('なぜか 静か', { w: 640, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(shizuka);
const ienai = label('顔を出しては 言えない言葉', { w: 1200, size: 88, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.7 }); S.add(ienai);
const fukumen = label('透明マント', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.9 }); S.add(fukumen);
const MANT = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 1.55, 16, 1, true), new THREE.MeshLambertMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide })); MANT.renderOrder = 5; S.add(MANT);
const MUSUME = makeWoman({ shirt: '#9ad0c0', hair: '#3a2620', pants: '#4a4f5e' }); S.add(MUSUME); const sweatG = makeSweat(); MUSUME.userData.head.add(sweatG);
const GPHONE = box(0.09, 0.17, 0.02, mat('#15161c')); GPHONE.position.set(0, -0.66, 0.08); MUSUME.userData.arms[1].add(GPHONE);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const nidomi = label('二度見', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.6 }); S.add(nidomi);
const buchoL = label('部長の顔', { w: 640, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.7 }); S.add(buchoL);

const LABELS = [pa, jitsumei, iitai, demo, uraaka, soudan, shizuka, ienai, fukumen, katamaru, nidomi, buchoL, ...TSU];
function clearP(p) { p.userData.arms.forEach(a => a.rotation.set(0, 0, 0)); p.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); p.userData.head.rotation.set(0, 0, 0); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; }
function reset() {
  [OJI, WAKATE, BOSS, MUSUME, ...VICT].forEach(clearP); LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0); sweatW.userData.set(0); sweatG.userData.set(0);
  BIG.g.visible = false; BIG.g.rotation.set(0, 0, 0); BIG.g.scale.setScalar(1); MANT.visible = false; OPHONE.visible = true; WPHONE.visible = true; GPHONE.visible = true;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function ojiSofa() { OJI.visible = true; OJI.position.set(-0.75, 0.05, -1.45); OJI.rotation.y = 0.15; poseSit(OJI); OJI.position.y += 0.06; OJI.userData.arms[1].rotation.set(-1.25, 0, 0.15); OJI.userData.head.rotation.x = 0.3; }
function musume(look2 = 0) { MUSUME.visible = true; MUSUME.position.set(0.3, 0.05, -1.45); MUSUME.rotation.y = -0.1; poseSit(MUSUME); MUSUME.position.y += 0.06; MUSUME.userData.arms[1].rotation.set(-1.25, 0, 0.15); MUSUME.userData.head.rotation.set(0.3 - look2 * 0.25, look2 * -0.7, 0); }
function bigAt(x, y, z, s, ry = -0.1) { BIG.g.visible = true; BIG.g.position.set(x, y, z); BIG.g.scale.setScalar(s); BIG.g.rotation.y = ry; }
function sofaCam(u = 0) { look(lerp(0.1, 0.05, u), 1.55, lerp(3.6, 3.35, u), -0.15, 1.62, -1.0, 50); }
function shot0(t) { // 0秒＝サムネ：夜の居間で、料理の写真に まずそう と送った瞬間、おじさんのアイコンが本人の顔写真にパッと変わる
  reset(); lift(0); ojiSofa(); musume(0); const on = t > TP;
  scr('reply', { pic: '#f4d8a8', text: 'まずそう', face: on }); bigAt(0.2, 0.92, 0.45, 0.4, -0.08);
  if (on) { sparkA.init([[0.02, 1.18, 0.5]], 0.5, 0.6); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(pa, t, TP, -0.32, 1.22, 0.5, 0.28); }
  sofaCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // ソファの横でスマホを見ていた娘が、父の顔のアイコンを見つけて固まる
  reset(); lift(150); ojiSofa(); musume(clamp((t - d * 0.5) / 0.4)); if (t > d * 0.55) sweatG.userData.set(1, t);
  scr('reply', { pic: '#f4d8a8', text: 'まずそう', face: true }); bigAt(0.75, 1.4, -0.6, 0.36, -0.35);
  if (t > d * 0.7) say(katamaru, t, d * 0.7, 0.3, 2.2, -1.4, 0.32);
  const u = ease(clamp(t / d)); look(lerp(0.9, 0.6, u), 1.65, lerp(1.6, 1.3, u), 0.0, 1.35, -1.3, 50);
  return S;
}
function sIitai(t, d) { // リプを送られた人たちの不満から。顔が見えないと思って、知らない人に説教と悪口
  reset(); lift(150); VICT.forEach((p, i) => { p.visible = true; p.position.set(-1.3 + i * 1.3, 0, -1.0 - (i === 1 ? 0.3 : 0)); p.rotation.y = (i - 1) * -0.25; p.userData.arms[1].rotation.set(-1.2, 0, 0.1); p.userData.head.rotation.x = 0.2; });
  if (t > d * 0.45) say(iitai, t, d * 0.45, 0, 2.45, -1.1, 1.45);
  look(0.1, 1.85, 4.2, 0, 1.4, -1.1, 50);
  return S;
}
function phoneCam(u = 0) { look(lerp(0.15, 0.05, u), 1.45, lerp(2.2, 2.0, u), 0.05, 1.42, 0.3, 50); }
function deskW() { const st = ISL.userData.seats[1]; WAKATE.visible = true; WAKATE.position.set(BX + st.x, 0, -0.8 + st.z); WAKATE.rotation.y = 0; poseSit(WAKATE); WAKATE.userData.arms[1].rotation.set(-1.35, 0, 0.1); WAKATE.userData.arms[0].rotation.set(-1.1, 0, 0); WAKATE.userData.head.rotation.x = 0.3; return st; }
function sTsu1(t, d) { // 1通目。会社の部下が、部長の顔のリプを見つけて二度見する
  reset(); lift(230); const st = deskW(); const k = t > d * 0.45 ? Math.sin(clamp((t - d * 0.45) / 0.5) * Math.PI) : 0; WAKATE.userData.head.rotation.y = k * 0.6; WAKATE.userData.head.rotation.x = 0.3 - k * 0.3;
  scr('reply', { who: '料理好き', body: '今日の晩ごはん', pic: '#f4d8a8', text: 'まずそう', face: true }); bigAt(BX + st.x + 0.6, 1.5, -0.8 + st.z + 0.9, 0.36, -0.15);
  say(TSU[0], t, 0.1, BX + st.x - 0.3, 2.25, -0.8 + st.z + 0.3, 0.45); say(buchoL, t, 0.3, BX + st.x + 0.6, 2.05, -0.8 + st.z + 1.0, 0.55);
  if (t > d * 0.5) say(nidomi, t, d * 0.5, BX + st.x - 0.1, 1.95, -0.8 + st.z + 0.3, 0.5);
  setHud('アイコンが本人の顔に', '1通目', 1);
  look(BX + st.x + 0.35, 1.75, -0.8 + st.z + 3.8, BX + st.x + 0.25, 1.5, -0.8 + st.z, 50);
  return S;
}
function sTsu(i, t, d) {
  reset(); lift(225); ojiSofa(); bigAt(-0.05, 1.42, 0.3, 0.3, 0);
  const k = clamp((t - 0.2) / (d * 0.45)); const del = t > d * 0.7;
  if (i === 1) { const s = '最近の若者は…'; scr('reply', { who: '新社会人', body: '初めてのお給料！', pic: null, text: del ? '' : s.slice(0, Math.ceil(k * s.length)), face: true }); }
  if (i === 2) scr('like');
  say(TSU[i], t, 0.1, 0.27, 1.74, 0.5, 0.15);
  setHud('アイコンが本人の顔に', ['1通目', '2通目', '3通目'][i], 1);
  phoneCam(ease(clamp(t / d)));
  return S;
}
function sDemo(t, d) { // でも、顔が出たのは、おじさんだけじゃなかった
  reset(); lift(150); const st = deskW();
  if (t > d * 0.4) say(demo, t, d * 0.4, BX + st.x, 2.2, -0.8 + st.z, 1.55);
  const u = ease(clamp(t / d)); look(BX + st.x + lerp(1.4, 0.5, u), lerp(2.4, 2.0, u), -0.8 + st.z + lerp(5.2, 4.0, u), BX + st.x, 1.35, -0.8 + st.z, 50);
  return S;
}
function sUra(t, d) { // 裏垢で会社の愚痴を書いていた若手のアイコンも、本人の顔になる
  reset(); lift(230); const st = deskW(); const real = t > d * 0.55; if (real) sweatW.userData.set(1, t);
  scr('ura', { real }); bigAt(BX + st.x + 0.6, 1.5, -0.8 + st.z + 0.9, 0.36, -0.15);
  if (real) { el.flash.style.opacity = t < d * 0.55 + 0.08 ? 0.2 : 0; say(uraaka, t, d * 0.55, BX + st.x + 0.1, 2.2, -0.8 + st.z + 0.3, 0.9); }
  look(BX + st.x + 0.35, 1.75, -0.8 + st.z + 3.8, BX + st.x + 0.25, 1.5, -0.8 + st.z, 50);
  return S;
}
function sSoudan(t, d) { // 若手は愚痴を書く代わりに、上司に相談の時間を取ってもらう
  reset(); lift(150); WAKATE.visible = true; WAKATE.position.set(CX - 0.7, 0, -0.6); WAKATE.rotation.y = 0.9; WAKATE.userData.arms[1].rotation.set(-0.6, 0, 0.2); WPHONE.visible = false;
  BOSS.visible = true; BOSS.position.set(CX + 0.7, 0, -0.9); BOSS.rotation.y = -0.9; BOSS.userData.head.rotation.x = 0.1;
  if (t > d * 0.35) say(soudan, t, d * 0.35, CX - 0.4, 2.35, -0.6, 1.2);
  look(CX + 0.1, 1.8, 3.6, CX, 1.3, -0.8, 50);
  return S;
}
function sArigatou(t, d) { // 1か月後。おじさんは顔のまま、初めて知らない人に ありがとう と送る
  reset(); lift(150); ojiSofa(); OJI.userData.head.rotation.x = 0.2; scr('thanks'); bigAt(0.1, 1.4, -0.2, 0.42, -0.2);
  setHud('アイコンが本人の顔に', '1か月後', 1);
  look(0.2, 1.7, 2.6, -0.3, 1.35, -0.8, 50);
  return S;
}
function sShizuka(t, d) { // タイムラインが、なぜか静かになる
  reset(); lift(225); ojiSofa(); scr('quiet'); bigAt(-0.05, 1.42, 0.3, 0.3, 0);
  if (t > d * 0.45) say(shizuka, t, d * 0.45, 0.24, 1.74, 0.5, 0.2);
  phoneCam(ease(clamp(t / d)));
  return S;
}
function sKekka(t, d) { // 結果：アイコンが顔になって、減ったのは言いたいことじゃなく、顔を出しては言えない言葉だった
  reset(); lift(150); ojiSofa(); musume(0); OJI.userData.head.rotation.x = 0.1; scr('quiet'); bigAt(0.5, 1.35, -0.3, 0.33, -0.25);
  if (t > d * 0.55) say(ienai, t, d * 0.55, -0.1, 2.45, -1.0, 1.55);
  setTop('結果', '言えない言葉が 減った', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.2, 0.3, u), lerp(1.8, 2.0, u), lerp(3.4, 4.2, u), -0.15, 1.3, -1.0, 50);
  return S;
}
function sMant(t, d) { // 匿名のアイコンは、自由の印じゃなく、家族にも部下にも見せられない自分を隠す、透明マントだったのかもしれない
  reset(); lift(150); ojiSofa(); OJI.userData.head.rotation.x = 0.0; musume(0.8); const k = easeOut(clamp((t - d * 0.4) / 0.5));
  MANT.visible = k > 0; MANT.position.set(OJI.position.x, 0.9 + (1 - k) * 1.2, OJI.position.z + 0.05); MANT.material.opacity = 0.4 * k;
  if (t > d * 0.7) say(fukumen, t, d * 0.7, -0.75, 2.55, -1.3, 0.8);
  look(-0.1, 1.7, 2.9, -0.4, 1.45, -1.3, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); ojiSofa(); musume(0); scr('reply', { pic: '#f4d8a8', text: 'まずそう', face: true }); bigAt(0.55, 1.45, -0.6, 0.33, -0.25); look(0.2, 1.8, 3.4, -0.1, 1.35, -1.0, 50); return S; }

const NARR = { 'ソファ': 'そふぁ', '横': 'よこ', '見ていた': 'みていた', '娘': 'むすめ', '父': 'ちち', '顔': 'かお', '見つけて': 'みつけて', '固まる': 'かたまる', '送られた': 'おくられた', '人たち': 'ひとたち', '不満': 'ふまん', '見えない': 'みえない', '思って': 'おもって', '知らない人': 'しらないひと', '説教': 'せっきょう', '悪口': 'わるぐち', '1通目': 'いっつうめ', '会社': 'かいしゃ', '部下': 'ぶか', '部長': 'ぶちょう', '二度見': 'にどみ', '2通目': 'にとおめ', '書きかけて': 'かきかけて', '画面': 'がめん', '自分': 'じぶん', '見て': 'みて', '消す': 'けす', '3通目': 'さんつうめ', '結局': 'けっきょく', '押す': 'おす', '出た': 'でた', '裏垢': 'うらあか', '愚痴': 'ぐち', '書いていた': 'かいていた', '若手': 'わかて', '本人': 'ほんにん', '書く': 'かく', '代わりに': 'かわりに', '上司': 'じょうし', '相談': 'そうだん', '時間': 'じかん', '取って': 'とって', '1か月後': 'いっかげつご', '初めて': 'はじめて', '送る': 'おくる', '静か': 'しずか', '結果：': '結果、', '減った': 'へった', '言いたいこと': 'いいたいこと', '出しては': 'だしては', '言えない': 'いえない', '言葉': 'ことば', '匿名': 'とくめい', '自由': 'じゆう', '印': 'しるし', '家族': 'かぞく', '見せられない': 'みせられない', '隠す': 'かくす', '透明': 'とうめい', 'クソリプ': 'クソリプ' };
const P = planTimes([
  ['ソファの横で<br>スマホを見ていた娘が、', (t, d) => sKatamaru(t, 2 * d)],
  ['父の顔のアイコンを<br>見つけて固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['リプを送られた人たちの<br>不満から。', (t, d) => sIitai(t, 2 * d)],
  ['顔が見えないと思って、<br>知らない人に説教と悪口。', (t, d) => sIitai(t + d, 2 * d)],
  ['1通目。会社の部下が、', (t, d) => sTsu1(t, 2 * d)],
  ['部長の顔のリプを見つけて<br>二度見する。', (t, d) => sTsu1(t + d, 2 * d)],
  ['2通目。説教を書きかけて、<br>画面の自分の顔を見て、消す。', (t, d) => sTsu(1, t, d)],
  ['3通目。結局、<br>いいね だけ押す。', (t, d) => sTsu(2, t, d)],
  ['でも、顔が出たのは、<br>おじさんだけじゃなかった。', sDemo],
  ['裏垢で会社の愚痴を<br>書いていた若手のアイコンも、', (t, d) => sUra(t, 2 * d)],
  ['本人の顔になる。', (t, d) => sUra(t + d, 2 * d)],
  ['若手は愚痴を書く代わりに、', (t, d) => sSoudan(t, 2 * d)],
  ['上司に相談の時間を<br>取ってもらう。', (t, d) => sSoudan(t + d, 2 * d)],
  ['1か月後。おじさんは顔のまま、', (t, d) => sArigatou(t, 2 * d)],
  ['初めて知らない人に<br>ありがとう と送る。', (t, d) => sArigatou(t + d, 2 * d)],
  ['タイムラインが、<br>なぜか静かになる。', sShizuka],
  ['結果：アイコンが顔になって、', (t, d) => sKekka(t, 3 * d)],
  ['減ったのは<br>言いたいことじゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['顔を出しては<br>言えない言葉だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['匿名のアイコンは、<br>自由の印じゃなく、', (t, d) => sMant(t, 3 * d)],
  ['家族にも部下にも見せられない<br>自分を隠す、', (t, d) => sMant(t + d, 3 * d)],
  ['透明マント<br>だったのかもしれない。', (t, d) => sMant(t + 2 * d, 3 * d)],
  ['クソリプ、<br>もらったことある？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0767',
    v2: true,
    tt: 'main',
    trial: true,
    remakeOf: '0707',
    hookLine: '夜の居間で、料理の写真に まずそう と送った瞬間、おじさんのアイコンが本人の顔写真にパッと変わる。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: 'テクノロジー・ネット',
    title: 'もしもクソリプおじさんのアイコンが、本人の顔になったら？',
    titleHtml: 'もしも<br>クソリプおじさんの<br>アイコンが、本人の<br>顔になったら？',
    mood: 'tension', seed: 767, hits: [TP, P.at(10), P.at(16)], risers: [P.at(8)], impacts: [P.at(5, 0.6), P.at(10, 0.2), P.at(18, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(1, 0.4), 'meter', 0.3], [P.at(5, 0.6), 'whoosh'], [P.at(6, 1.4), 'whoosh'], [P.at(7, 0.6), 'bubble'], [P.at(10, 0.1), 'alarm'], [P.at(21, 0.2), 'whoosh']],
    narr: NARR,
    ask: 'クソリプ、もらったことある？',
    caption: 'もしもクソリプおじさんのアイコンが、本人の顔になったら？\n\nソファの横でスマホを見ていた娘が、父の顔のアイコンを見つけて固まる。\nリプを送られた人たちの不満から。顔が見えないと思って、知らない人に説教と悪口。\n1通目。会社の部下が、部長の顔のリプを見つけて二度見する。\n2通目。説教を書きかけて、画面の自分の顔を見て、消す。\n3通目。結局、いいね だけ押す。\nでも、顔が出たのは、おじさんだけじゃなかった。\n裏垢で会社の愚痴を書いていた若手のアイコンも、本人の顔になる。\n若手は愚痴を書く代わりに、上司に相談の時間を取ってもらう。\n1か月後。おじさんは顔のまま、初めて知らない人に ありがとう と送る。\nタイムラインが、なぜか静かになる。\n\n結果：アイコンが顔になって、減ったのは言いたいことじゃなく、顔を出しては言えない言葉だった。\n匿名のアイコンは、自由の印じゃなく、家族にも部下にも見せられない自分を隠す、透明マントだったのかもしれない。\n\nクソリプ、もらったことある？ コメントで教えて。\n\n※風刺ネタです。アイコンが顔になるのは、もしもの設定です。SNSの画面・名前・登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', 'クソリプ', 'SNS', '社会の消えたら'],
    endStats: [['顔になったもの', 'SNSのアイコン', 'もしもの設定'], ['減ったもの', '顔を出しては 言えない言葉', 'もしもの結果'], ['匿名のアイコンの正体', '透明マント', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
