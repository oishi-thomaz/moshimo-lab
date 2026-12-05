import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop, makePhone } from '../satire-kit.js';
import { makeSweat, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeBed } from '../scenes/home.js';

// もしも1か月、布団にスマホを持ち込まなかったら？（人体の限界・台本 S178）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。夜中まで布団でショート動画を見て、毎朝 寝た気がしない と言う会社員の回。
// 後半で 子どもには 寝室にスマホは禁止 と言いながら自分は布団で見ている親 にも返す
// 一次資料で確認（2026/12/05）：厚生労働省 健康づくりのための睡眠ガイド2023（https://www.mhlw.go.jp/content/001305530.pdf）
//   良質な睡眠のための環境づくり：寝室にはスマートフォンやタブレット端末を持ち込まず、できるだけ暗くして寝ることが良い睡眠につながる
//   本文：照明器具やスマートフォンにはLEDが使用されており、体内時計への影響が強い短波長光（ブルーライト）が多く含まれている
// 数字は使わない（1時・30分・1週間・2週間は筋の中の数。何分早く眠れる などは言わない）。実在のアプリ・SNSの画面・ロゴは出さない。睡眠を削る回ではない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#1e2234', ground: '#6a5a4a' }); hemi.intensity = 0.85;
const ME = makeMan({ shirt: '#8ab0d8', pants: '#8ab0d8', hair: '#2a211c' }); S.add(ME); const sweatM = makeSweat(); ME.userData.head.add(sweatM);
const OYA = makeWoman({ shirt: '#c8a0d8', pants: '#c8a0d8', hair: '#3a2620' }); S.add(OYA); const sweatO = makeSweat(); OYA.userData.head.add(sweatO);
const KID = makeMan({ shirt: '#f2c14e', pants: '#3a6aa8', hair: '#2a211c', scale: 0.62 }); S.add(KID);
const COVER = box(1.4, 0.14, 1.25, mat('#5d7fb3')); S.add(COVER);
const COVER2 = box(1.4, 0.14, 1.25, mat('#b88ab8')); S.add(COVER2);
function screenDraw(g, w, h) { g.fillStyle = '#20263a'; g.fillRect(0, 0, w, h); const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#ff8a6a'); grd.addColorStop(1, '#6a8aff'); g.fillStyle = grd; g.fillRect(20, 60, w - 40, h - 220); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w / 2 - 50, h / 2 - 140); g.lineTo(w / 2 + 70, h / 2 - 80); g.lineTo(w / 2 - 50, h / 2 - 20); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(w - 70, h - 520 + i * 120, 30, 0, 7); g.fill(); } }
const PH = makePhone({ w: 0.16, h: 0.32 }); S.add(PH.g); PH.draw('v', screenDraw);
const PH2 = makePhone({ w: 0.16, h: 0.32 }); S.add(PH2.g); PH2.draw('v', screenDraw);
const GLOW = new THREE.PointLight(0x9ab8ff, 0, 3, 1.5); S.add(GLOW);
const sparkA = makeSparkles(60, 0.05, 0xcfe0ff); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：会社員の寝室（原点）と廊下（x>2.2） ----------
room({ x: 0, w: 9, d: 5, h: 3.0, wall: '#d8d0c4', floor: '#a8865e' });
const BED = makeBed({ blanket: '#7a98c8' }); BED.position.set(0, 0, -1.0); S.add(BED);
const DOORF = box(0.9, 2.1, 0.06, mat('#5a4a3a')); DOORF.position.set(-2.0, 1.05, -2.45); S.add(DOORF); // 寝室と廊下のしきり（手前は戸口）

const SHELF = box(0.6, 0.9, 0.35, mat('#8a6a48')); SHELF.position.set(-1.7, 0.45, -1.9); S.add(SHELF);
const CHG = box(0.08, 0.05, 0.08, mat('#f4f4f2')); CHG.position.set(-1.7, 0.93, -1.8); S.add(CHG);
const CORD = box(0.02, 0.5, 0.02, mat('#f4f4f2')); CORD.position.set(-1.7, 0.7, -2.06); S.add(CORD);
const HLAMP = new THREE.PointLight(0xffd8a0, 6, 5, 1.4); HLAMP.position.set(-1.7, 2.2, -1.2); S.add(HLAMP);
const ichiji = label('夜中の1時', { w: 700, size: 100, color: '#fff', bg: 'rgba(40,48,80,.95)', sx: 0.75 }); S.add(ichiji);
const shu = label('シュッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.42 }); S.add(shu);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const gohoubi = label('1日の ごほうび', { w: 800, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.9 }); S.add(gohoubi);
const tenjou = label('天井を見つめて 30分', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.1 }); S.add(tenjou);
const sonomama = label('そのまま 眠れる夜', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,110,180,.97)', sx: 1.0 }); S.add(sonomama);
const ZZZ = label('Zzz', { w: 384, size: 120, color: '#cfe0ff', stroke: 10, strokeColor: '#1a2030', sx: 0.42 }); S.add(ZZZ);

// ---------- B：朝の電車（x=50） ----------
const BX = 50;
flat(10, 6, '#7a7e88', BX, -1);
const TBACK = box(9, 2.6, 0.12, mat('#c8ccd4')); TBACK.position.set(BX, 1.3, -1.6); S.add(TBACK);
const TWIN = [-2.4, 0, 2.4].map(x => { const w = box(1.6, 0.8, 0.05, new THREE.MeshBasicMaterial({ color: '#cfe8ff' })); w.position.set(BX + x, 1.75, -1.52); S.add(w); return w; });
const SEAT = box(8.6, 0.45, 0.6, mat('#3a6a8a')); SEAT.position.set(BX, 0.22, -1.2); S.add(SEAT);
const RAIL = box(8.6, 0.04, 0.04, mat('#c8ccd4')); RAIL.position.set(BX, 2.1, -0.4); S.add(RAIL);
const STRAP = new THREE.Group(); { const s = box(0.03, 0.3, 0.03, mat('#c8ccd4')); s.position.y = -0.15; STRAP.add(s); const r = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 12), mat('#f4f4f2')); r.position.y = -0.36; STRAP.add(r); } STRAP.position.set(BX + 0.1, 2.1, -0.4); S.add(STRAP);
const OTHERS = [0, 1, 2].map(i => { const p = makeMan({ shirt: ['#4a4a5a', '#6a5a4a', '#3a4a5a'][i], pants: '#2b3346', hair: '#2a211c' }); S.add(p); return p; });
const mabuta = label('まぶたが 落ちてこない', { w: 1000, size: 92, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(mabuta);

// ---------- C：親の寝室（x=100） ----------
const CX = 100;
room({ x: CX, w: 7, d: 5, h: 3.0, wall: '#e0d8e8', floor: '#9a8468' });
const BED2 = makeBed({ blanket: '#b88ab8' }); BED2.position.set(CX, 0, -1.0); S.add(BED2);
const POSTER = new THREE.Group(); { const b = box(1.1, 0.7, 0.03, mat('#fbfaf5')); POSTER.add(b); const l = label('寝室スマホ禁止', { w: 700, size: 90, color: '#c8242c', sx: 0.95 }); l.position.z = 0.03; POSTER.add(l); } POSTER.position.set(CX - 1.3, 1.8, -2.4); S.add(POSTER);
const kinshi = label('子どもには 禁止', { w: 800, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.9 }); S.add(kinshi);

// ---------- D：国のガイド（x=150） ----------
const DX = 150;
flat(30, 20, '#2c3446', DX, -2);
const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const BOOK = new THREE.Group(); { const c = box(1.6, 2.1, 0.08, mat('#f4f4f0')); BOOK.add(c); const h = box(1.6, 0.36, 0.09, mat('#3a7fd0')); h.position.y = 0.87; BOOK.add(h); for (let i = 0; i < 6; i++) { const l = box(1.2, 0.05, 0.09, mat('#c8ccd4')); l.position.y = 0.45 - i * 0.22; BOOK.add(l); } } BOOK.position.set(DX, 2.0, -1); S.add(BOOK);
const kousei = label('厚生労働省 睡眠のガイド', { w: 1100, size: 88, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.8 }); S.add(kousei);
const ROWS = [['寝室に スマホ・タブレットを 持ち込まない', 'rgba(70,80,130,.97)'], ['できるだけ 暗くして寝る', 'rgba(40,50,90,.97)'], ['→ 良い睡眠につながる', 'rgba(60,150,90,.97)'], ['スマホの光 ＝ 体内時計への影響が強い光', 'rgba(58,127,208,.97)']].map(([s, c]) => { const l = label(s, { w: 1400, size: 78, color: '#fff', bg: c, sx: 1.75 }); S.add(l); return l; });
const maegari = label('前借り', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(maegari);
const nemuke = label('明日のねむけ', { w: 700, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.8 }); S.add(nemuke);

const LABELS = [ichiji, shu, katamaru, gohoubi, tenjou, sonomama, ZZZ, mabuta, kinshi, kousei, ...ROWS, maegari, nemuke];
const PEOPLE = [ME, OYA, KID, ...OTHERS];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); sweatO.userData.set(0);
  COVER.visible = false; COVER2.visible = false; PH.g.visible = false; PH2.g.visible = false; GLOW.intensity = 0; BOOK.visible = false;
  S.background.set('#1e2234'); hemi.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function lieOn(p, cover, bx = 0) { p.visible = true; p.rotation.set(-Math.PI / 2, 0, 0); p.position.set(bx, 0.76, 0.95 - 1.0 + 0.0); cover.visible = true; cover.position.set(bx, 0.93, 0.42 - 0.0); }
function lie(p, cover, bx = 0) { p.visible = true; p.rotation.set(-Math.PI / 2, 0, 0); p.position.set(bx, 0.76, -0.05); cover.visible = true; cover.position.set(bx, 0.93, -0.58); p.userData.legs.forEach(l => l.visible = true); }
function hold(p, ph, k = 1) { p.userData.arms.forEach((a, i) => a.rotation.set(-1.45 * k, 0, (i ? -1 : 1) * 0.35 * k)); p.updateMatrixWorld(); const v = new THREE.Vector3(0.3, -0.62, 0.1); p.userData.arms[1].localToWorld(v); const w = new THREE.Vector3(-0.3, -0.62, 0.1); p.userData.arms[0].localToWorld(w); ph.g.visible = true; ph.g.position.set((v.x + w.x) / 2, (v.y + w.y) / 2 + 0.06, (v.z + w.z) / 2); ph.g.rotation.set(Math.PI / 2, Math.PI, 0); return ph.g.position; }
const CHGP = new THREE.Vector3(-1.7, 1.05, -1.8);
function fly(ph, from, u) { const e = ease(u); ph.g.visible = true; ph.g.position.set(lerp(from.x, CHGP.x, e), lerp(from.y, CHGP.y, e) + Math.sin(Math.PI * e) * 1.0, lerp(from.z, CHGP.z, e)); ph.g.rotation.set(Math.PI / 2 * (1 - e), Math.PI * (1 - e) + e * 6, 0); }
function dark(k = 0) { S.background.set(new THREE.Color('#1e2234').lerp(new THREE.Color('#2e3448'), k)); hemi.intensity = 0.85 + 0.2 * k; }
function hookCam(u = 0) { look(lerp(1.9, 2.1, u), 2.7, lerp(1.6, 1.8, u), -0.75, 1.45, -1.7, 50); }
function shot0(t) { // 0秒＝サムネ：夜中の1時、布団でショート動画を見ていた会社員の手から、スマホがシュッと抜けて、廊下の充電器へ飛んでいく
  reset(); lift(0); dark(0); lie(ME, COVER); const on = t > TP; ME.userData.head.rotation.y = 0;
  const p0 = hold(ME, PH, 1).clone();
  if (!on) { GLOW.intensity = 2.5; GLOW.position.set(p0.x, p0.y + 0.2, p0.z); }
  else { const u = clamp((t - TP) / 0.9); fly(PH, p0, u); GLOW.intensity = 2.5 * (1 - u); GLOW.position.copy(PH.g.position); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; say(shu, t, TP, p0.x - 0.5, p0.y + 0.35, p0.z, 0.34); sparkA.init([[p0.x, p0.y, p0.z]], 0.3, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  say(ichiji, t, -1, 0.5, 0.95, -0.4, 0.55);
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 暗い部屋で、空っぽの手を上げたまま、会社員が固まる
  reset(); lift(150); dark(0); lie(ME, COVER); hold(ME, PH, 1); PH.g.visible = false; sweatM.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.45) say(katamaru, t, d * 0.45, 0.45, 1.75, -1.5, 0.3);
  const u = ease(clamp(t / d)); look(lerp(1.7, 1.5, u), 2.7, lerp(0.9, 0.7, u), -0.1, 0.9, -1.5, 50);
  return S;
}
function sIibun(t, d) { // 本人の言い分から。寝る前の動画だけが、1日のごほうび
  reset(); lift(150); dark(0); lie(ME, COVER); const p0 = hold(ME, PH, 1); GLOW.intensity = 2.5; GLOW.position.set(p0.x, p0.y + 0.2, p0.z);
  if (t > d * 0.45) say(gohoubi, t, d * 0.45, 0.2, 1.95, -1.6, 0.75);
  look(1.7, 2.7, 0.9, -0.1, 0.9, -1.5, 50);
  return S;
}
function bedCam(u = 0) { look(lerp(1.7, 1.5, u), lerp(2.7, 2.6, u), lerp(0.9, 0.7, u), -0.1, 0.9, -1.5, 50); }
function sDay1(t, d) { // 1日目。スマホのない布団で、天井を見つめて30分
  reset(); lift(150); dark(0.1); lie(ME, COVER); ME.userData.arms.forEach(a => a.rotation.set(0, 0, 0)); ME.userData.head.rotation.y = Math.sin(t * 0.8) * 0.2;
  if (t > d * 0.35) say(tenjou, t, d * 0.35, 0.2, 1.95, -1.6, 0.9);
  setHud('布団にスマホなし', '1日目', 1);
  bedCam(ease(clamp(t / d)));
  return S;
}
function sWeek1(t, d) { // 1週間後。目を閉じると、そのまま眠れる夜が増える
  reset(); lift(150); dark(0.1); lie(ME, COVER); ME.userData.arms.forEach(a => a.rotation.set(0, 0, 0)); ME.userData.head.rotation.z = 0.15;
  say(ZZZ, t, 0.3, 0.35, 1.1 + Math.sin(t * 2) * 0.05, -1.8, 0.34);
  if (t > d * 0.45) say(sonomama, t, d * 0.45, 0.2, 1.95, -1.6, 0.85);
  setHud('布団にスマホなし', '1週間後', 1);
  bedCam(0.5);
  return S;
}
function sWeek2(t, d) { // 2週間後。朝の電車で、まぶたが落ちてこない
  reset(); lift(150); S.background.set('#cfe8ff'); hemi.intensity = 1.35;
  ME.visible = true; ME.position.set(BX + 0.1, 0, -0.35); ME.userData.arms[1].rotation.set(0, 0, 2.75); ME.position.x += Math.sin(t * 1.3) * 0.02;
  OTHERS.forEach((p, i) => { p.visible = true; p.position.set(BX - 1.6 + i * 1.6 + (i === 1 ? 1.6 : 0), 0, -1.1); p.rotation.y = 0; p.position.y = -0.39; p.userData.legs.forEach(l => l.rotation.x = -Math.PI / 2); p.userData.head.rotation.x = 0.45 + Math.sin(t * 1.5 + i) * 0.05; });
  if (t > d * 0.4) say(mabuta, t, d * 0.4, BX + 0.1, 2.55, -0.4, 1.0);
  setHud('布団にスマホなし', '2週間後', 1);
  look(BX + 0.6, 1.6, 3.6, BX + 0.1, 1.15, -0.6, 50);
  return S;
}
function sNukeru(t, d) { // でも、スマホが抜けたのは、会社員だけじゃなかった
  reset(); lift(150); dark(0.1); const u = ease(clamp(t / d)); PH.g.visible = true; PH.g.position.copy(CHGP); PH.g.rotation.set(0, 0, 0); PH2.g.visible = true; PH2.g.position.set(CHGP.x + 0.22, CHGP.y, CHGP.z); PH2.g.rotation.set(0, 0, 0);
  look(lerp(-0.6, -1.1, u), 1.5, lerp(0.6, -0.3, u), -1.6, 1.0, -1.8, 50);
  return S;
}
function oyaBed(t) { lie(OYA, COVER2, CX); }
function sOya(t, d) { // 子どもに 寝室にスマホは禁止 と言っていた親の布団からも、スマホが抜けていく
  reset(); lift(150); dark(0.05); oyaBed(t); const p0 = hold(OYA, PH2, 1).clone(); const on = t > d * 0.5;
  KID.visible = true; KID.position.set(CX - 1.4, 0, -0.6); KID.rotation.y = 0.6;
  say(kinshi, t, 0.2, CX - 0.6, 2.25, -1.0, 0.6);
  if (!on) { GLOW.intensity = 2.5; GLOW.position.set(p0.x, p0.y + 0.2, p0.z); }
  else { const u = clamp((t - d * 0.5) / 0.9); PH2.g.visible = true; PH2.g.position.set(lerp(p0.x, CX - 2.6, ease(u)), p0.y + Math.sin(Math.PI * u) * 0.8, lerp(p0.z, -1.5, ease(u))); OYA.userData.arms.forEach(a => a.rotation.set(-1.45, 0, 0)); sweatO.userData.set(1, t); say(shu, t, d * 0.5, CX - 0.9, 1.9, -1.5, 0.34); }
  look(CX - 0.5, 2.7, 3.0, CX - 0.6, 1.0, -1.3, 50);
  return S;
}
function dataBg() { S.background.set('#242a3a'); hemi.intensity = 1.2; }
function dataCam() { look(DX, 2.3, 4.6, DX, 2.2, -1, 50); }
function sKuni(t, d) { // 国の睡眠のガイドに、こう書いてある（厚生労働省）
  reset(); lift(220); dataBg(); BOOK.visible = true; BOOK.rotation.y = (1 - easeOut(clamp(t / 0.8))) * 0.6;
  say(kousei, t, 0.3, DX, 3.15, -0.6, 1.8);
  dataCam();
  return S;
}
function sRows(t, d, k0, k1) { // ガイドの文を1行ずつ
  reset(); lift(240); dataBg(); say(kousei, t, -1, DX, 3.15, -0.6, 1.8);
  ROWS.forEach((l, j) => { if (j < k0) say(l, t, -1, DX, 2.6 - j * 0.5, -0.5, 1.75); else if (j <= k1) say(l, t, 0.2 + (j - k0) * d * 0.25, DX, 2.6 - j * 0.5, -0.5, 1.75); });
  dataCam();
  return S;
}
function sKekka(t, d) { // 結果：布団からスマホを出しただけで、寝つきが変わった。足りなかったのは睡眠時間じゃなく、暗い寝室だった
  reset(); lift(150); dark(0.05); lie(ME, COVER); ME.userData.arms.forEach(a => a.rotation.set(0, 0, 0)); say(ZZZ, t, 0.3, 0.35, 1.1 + Math.sin(t * 2) * 0.05, -1.8, 0.34);
  PH.g.visible = true; PH.g.position.copy(CHGP); PH.g.rotation.set(0, 0, 0);
  setTop('結果：足りなかったのは', '暗い寝室', fade(t, 0.3, d, 0.25), '#9ab0f0');
  const u = ease(clamp(t / d)); lift(100); look(lerp(1.9, 2.1, u), 2.8, lerp(1.6, 2.0, u), -0.75, 1.0, -1.7, 50);
  return S;
}
function sMaegari(t, d) { // 寝る前の動画は、ごほうびじゃなく、明日のねむけを、今夜のうちに借りておく、前借りだったのかもしれない
  reset(); lift(150); dark(0); lie(ME, COVER); const p0 = hold(ME, PH, 1); GLOW.intensity = 2.5; GLOW.position.set(p0.x, p0.y + 0.2, p0.z);
  say(gohoubi, t, 0.1, 0.2, 1.95, -1.6, 0.75);
  if (t > d * 0.3) { gohoubi.visible = false; say(nemuke, t, d * 0.3, 0.2, 1.95, -1.6, 0.7); }
  if (t > d * 0.7) say(maegari, t, d * 0.7, 0.6, 1.5, -1.3, 0.5);
  look(1.7, 2.7, 0.9, -0.1, 0.9, -1.5, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); dark(0); lie(ME, COVER); const p0 = hold(ME, PH, 1); GLOW.intensity = 2.5; GLOW.position.set(p0.x, p0.y + 0.2, p0.z); say(ichiji, t, -1, 0.5, 0.95, -0.4, 0.55); hookCam(0.6); return S; }

const NARR = { '暗い部屋': 'くらいへや', '空っぽ': 'からっぽ', '手': 'て', '上げた': 'あげた', '会社員': 'かいしゃいん', '固まる': 'かたまる', '本人': 'ほんにん', '言い分': 'いいぶん', '寝る前': 'ねるまえ', '動画': 'どうが', '1日': 'いちにち', '1日目': 'いちにちめ', '布団': 'ふとん', '天井': 'てんじょう', '見つめて': 'みつめて', '30分': 'さんじゅっぷん', '1週間後': 'いっしゅうかんご', '目': 'め', '閉じる': 'とじる', '眠れる': 'ねむれる', '夜': 'よる', '増える': 'ふえる', '2週間後': 'にしゅうかんご', '朝': 'あさ', '電車': 'でんしゃ', '落ちて': 'おちて', '抜けた': 'ぬけた', '子ども': 'こども', '寝室': 'しんしつ', '禁止': 'きんし', '言っていた': 'いっていた', '親': 'おや', '抜けていく': 'ぬけていく', '国': 'くに', '睡眠': 'すいみん', '書いてある': 'かいてある', '厚生労働省': 'こうせいろうどうしょう', '持ち込まず': 'もちこまず', '暗くして': 'くらくして', '寝る': 'ねる', '良い': 'よい', '照明': 'しょうめい', '光': 'ひかり', '体内時計': 'たいないどけい', '影響': 'えいきょう', '強い': 'つよい', '多く': 'おおく', '含まれる': 'ふくまれる', '結果：': '結果、', '出した': 'だした', '寝つき': 'ねつき', '変わった': 'かわった', '足りなかった': 'たりなかった', '睡眠時間': 'すいみんじかん', '明日': 'あした', '今夜': 'こんや', '借りて': 'かりて', '前借り': 'まえがり', '持ち込む': 'もちこむ', '派': 'は' };
const P = planTimes([
  ['暗い部屋で、空っぽの手を<br>上げたまま、会社員が固まる。', sKatamaru],
  ['本人の言い分から。', (t, d) => sIibun(t, 2 * d)],
  ['寝る前の動画だけが、<br>1日のごほうび。', (t, d) => sIibun(t + d, 2 * d)],
  ['1日目。スマホのない布団で、<br>天井を見つめて30分。', sDay1],
  ['1週間後。目を閉じると、<br>そのまま眠れる夜が増える。', sWeek1],
  ['2週間後。朝の電車で、<br>まぶたが落ちてこない。', sWeek2],
  ['でも、スマホが抜けたのは、<br>会社員だけじゃなかった。', sNukeru],
  ['子どもに 寝室にスマホは禁止 と<br>言っていた親の布団からも、', (t, d) => sOya(t, 2 * d)],
  ['スマホが抜けていく。', (t, d) => sOya(t + d, 2 * d)],
  ['国の睡眠のガイドに、<br>こう書いてある（厚生労働省）。', sKuni],
  ['寝室にはスマホやタブレットを<br>持ち込まず、', (t, d) => sRows(t, d, 0, 0)],
  ['できるだけ暗くして寝ることが、<br>良い睡眠につながる。', (t, d) => sRows(t, d, 1, 2)],
  ['スマホや照明の光には、<br>体内時計への影響が強い光が', (t, d) => sRows(t, 2 * d, 3, 3)],
  ['多く含まれる。', (t, d) => sRows(t + d, 2 * d, 4, 4)],
  ['結果：布団からスマホを<br>出しただけで、', (t, d) => sKekka(t, 4 * d)],
  ['寝つきが変わった。', (t, d) => sKekka(t + d, 4 * d)],
  ['足りなかったのは<br>睡眠時間じゃなく、', (t, d) => sKekka(t + 2 * d, 4 * d)],
  ['暗い寝室だった。', (t, d) => sKekka(t + 3 * d, 4 * d)],
  ['寝る前の動画は、<br>ごほうびじゃなく、', (t, d) => sMaegari(t, 3 * d)],
  ['明日のねむけを、<br>今夜のうちに借りておく、', (t, d) => sMaegari(t + d, 3 * d)],
  ['前借りだったのかもしれない。', (t, d) => sMaegari(t + 2 * d, 3 * d)],
  ['スマホ、布団に持ち込む派？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0774',
    v2: true,
    tt: 'main',
    hookLine: '夜中の1時、布団でショート動画を見ていた会社員の手から、スマホがシュッと抜けて、廊下の充電器へ飛んでいく。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '体・健康',
    title: 'もしも1か月、布団にスマホを持ち込まなかったら？',
    titleHtml: 'もしも1か月、布団に<br>スマホを持ち込ま<br>なかったら？',
    mood: 'calm', seed: 774, hits: [TP, P.at(10), P.at(14)], risers: [P.at(6)], impacts: [P.at(10, 0.3), P.at(14, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'whoosh'], [P.at(0, 0.3), 'meter', 0.3], [P.at(3, 0.3), 'meter', 0.2], [P.at(5, 0.2), 'bubble'], [P.at(8, 0.0), 'whoosh']],
    narr: NARR,
    ask: 'スマホ、布団に持ち込む派？',
    caption: 'もしも1か月、布団にスマホを持ち込まなかったら？\n\n暗い部屋で、空っぽの手を上げたまま、会社員が固まる。\n本人の言い分から。寝る前の動画だけが、1日のごほうび。\n1日目。スマホのない布団で、天井を見つめて30分。\n1週間後。目を閉じると、そのまま眠れる夜が増える。\n2週間後。朝の電車で、まぶたが落ちてこない。\nでも、スマホが抜けたのは、会社員だけじゃなかった。\n子どもに 寝室にスマホは禁止 と言っていた親の布団からも、スマホが抜けていく。\n国の睡眠のガイドに、こう書いてある（厚生労働省）。\n寝室にはスマホやタブレットを持ち込まず、できるだけ暗くして寝ることが、良い睡眠につながる。\nスマホや照明の光には、体内時計への影響が強い光が多く含まれる。\n\n結果：布団からスマホを出しただけで、寝つきが変わった。足りなかったのは睡眠時間じゃなく、暗い寝室だった。\n寝る前の動画は、ごほうびじゃなく、明日のねむけを、今夜のうちに借りておく、前借りだったのかもしれない。\n\nスマホ、布団に持ち込む派？ コメントで教えて。\n\n※登場する人物は架空です\n出典：厚生労働省 健康づくりのための睡眠ガイド2023',
    hashtags: ['もしもラボ', 'もしも', '睡眠', '寝る前スマホ', '人体の限界'],
    endStats: [['寝室', 'スマホ・タブレットを持ち込まない', '厚生労働省・睡眠ガイド'], ['寝るとき', 'できるだけ暗く', '厚生労働省・睡眠ガイド'], ['寝る前の動画 の正体', '前借り', 'かもしれない']],
    sources: '出典：厚生労働省 健康づくりのための睡眠ガイド2023',
  },
});
