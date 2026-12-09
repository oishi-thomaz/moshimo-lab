import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, makePerson, SKIN } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear, poseSit, makeDeskIsland } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしも 保育士は遊んでるだけ と言う部長が、1日だけ保育園の先生をやったら？（台本 S205・図星（大人の本音））
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。保育士なんて遊んでるだけでしょ と言いかけた50代の女の部長の首に、保育園のエプロンと名札がパッと付く
//  → お迎えの電話を受けていた部下が振り返り、部長が固まる。後半で お迎えに連絡なしで1時間遅れるパパ にも返す
// 数字（一次資料で確認・2026/12/09）：児童福祉施設の設備及び運営に関する基準（昭和23年厚生省令第63号・e-Gov 法令検索）第33条第2項
//  保育士の数は、乳児おおむね三人につき一人以上、満一歳以上満三歳に満たない幼児おおむね六人につき一人以上、
//  満三歳以上満四歳に満たない幼児おおむね十五人につき一人以上、満四歳以上の幼児おおむね二十五人につき一人以上とする。
//  保育士の給料・人数・離職の数字は出さない。時刻は筋の中の時刻。実在の保育園・キャラクターなし。子どもは笑わない・けがの絵なし

const GOLD = '#ffd27a', PINK = '#ff8ab0', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#fdf4e4', ground: '#c8b08a' }); hemi.intensity = 1.35;
const BUCHO = makeSuit({ woman: true, jacket: '#5a3a5a', hair: '#6a5a58' }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const BUKA = makeSuit({ woman: true, jacket: '#3a5a7a', hair: '#2a1c18' }); S.add(BUKA);
const PAPA = makeMan({ shirt: '#4a6a8a', pants: '#2b3346', hair: '#2a2220' }); S.add(PAPA); const sweatP = makeSweat(); PAPA.userData.head.add(sweatP);
const RECV = box(0.06, 0.2, 0.06, mat('#22252c')); BUKA.userData.arms[1].add(RECV); RECV.position.set(0, -0.7, 0.06);
// エプロンと名札
function makeApron(color = PINK, txt = 'せんせい') { const g = new THREE.Group(); const a = box(0.42, 0.62, 0.03, mat(color)); a.position.set(0, 1.08, 0.165); g.add(a); const p = box(0.22, 0.12, 0.035, mat('#ffffff')); p.position.set(0, 0.92, 0.18); g.add(p);
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff8e0'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#f2a03a'; x.lineWidth = 12; x.strokeRect(6, 6, 244, 116); x.fillStyle = '#3a2a1a'; x.font = '900 60px "Noto Sans CJK JP", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.12), new THREE.MeshBasicMaterial({ map: t })); tag.position.set(0.08, 1.3, 0.19); g.add(tag); return g; }
const APRON_B = makeApron(PINK); BUCHO.add(APRON_B);
const APRON_P = makeApron('#7ac8a8'); PAPA.add(APRON_P);
// 子ども25人（4歳・5歳）
const KIDS = []; { const r = rng(205); const shirts = ['#f2c14e', '#5a9ae8', '#e85a5a', '#6ac46a', '#c58bff', '#f29bbb', '#5ac8c8']; for (let i = 0; i < 25; i++) { const k = makePerson({ skin: SKIN[Math.floor(r() * SKIN.length)], hair: r() < 0.5 ? '#2a1c18' : '#4a3020', shirt: shirts[i % shirts.length], pants: '#3a4a6a', long: r() < 0.45, scale: 0.5 + r() * 0.06 }); k.userData.ph = r() * 6; S.add(k); KIDS.push(k); } }

// ---------- A：オフィス（原点） ----------
room({ x: 0, w: 9, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(0.3, 0, -1.6); S.add(DI);
const sparkA = makeSparkles(90, 0.06, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }
const asonde = label('保育士なんて 遊んでるだけ…', { w: 1100, size: 90, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.85 }); S.add(asonde);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.24 }); S.add(pa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.26 }); S.add(katamaru);
const asobi = label('遊び と言われる', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.65 }); S.add(asobi);
const itteoide = label('行っておいで', { w: 768, size: 104, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.65 }); S.add(itteoide);
const mekakushi = label('目かくし', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.5 }); S.add(mekakushi);
const BLIND = box(0.46, 0.1, 0.05, mat('#2a2a30')); BUCHO.userData.head.add(BLIND); BLIND.position.set(0, 0.27, 0.22);

// ---------- B：保育園（x=60） ----------
const BX = 60;
room({ x: BX, w: 9, d: 7, h: 3.0, wall: '#fbe8c8', floor: '#d8b888' });
const bL = new THREE.PointLight(0xfff4e0, 10, 14, 1.2); bL.position.set(BX, 2.8, 1.5); S.add(bL);
for (let i = 0; i < 5; i++) { const f = box(0.7, 0.5, 0.04, mat(['#f2c14e', '#5a9ae8', '#e85a5a', '#6ac46a', '#c58bff'][i])); f.position.set(BX - 3 + i * 1.5, 2.3, -3.42); S.add(f); }
const CLOCK = label('8:00', { w: 384, size: 110, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.5 }); S.add(CLOCK);
const nijugo = label('25人', { w: 384, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.45 }); S.add(nijugo);
const SENSEI = ['せんせい！', 'トイレ！', 'くつした！', 'とられた！'].map(s => { const l = label(s, { w: 512, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.42 }); S.add(l); return l; });
const MILK = new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), mat('#ffffff', { depthWrite: false })); MILK.rotation.x = -Math.PI / 2; MILK.renderOrder = 1; S.add(MILK);
const TRAYS = []; for (let i = 0; i < 6; i++) { const t = box(0.3, 0.03, 0.22, mat('#f4f0e6')); S.add(t); TRAYS.push(t); }
const TABLE = box(2.6, 0.04, 0.9, mat('#e8c890')); TABLE.position.set(BX, 0.42, -0.6); S.add(TABLE);
for (const [x, z] of [[-1.2, -0.35], [1.2, -0.35], [-1.2, 0.35], [1.2, 0.35]]) { const l = box(0.05, 0.42, 0.05, mat('#a8784a')); l.position.set(BX + x, 0.21, -0.6 + z); S.add(l); }
const ugokenai = label('動けない', { w: 512, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.5 }); S.add(ugokenai);

// ---------- C：となりのクラス（x=120） ----------
const CX = 120;
room({ x: CX, w: 9, d: 7, h: 3.0, wall: '#d8eef0', floor: '#c8b08a' });
const cL = new THREE.PointLight(0xfff4e0, 10, 14, 1.2); cL.position.set(CX, 2.8, 1.5); S.add(cL);
const ichijikan = label('連絡なしで 1時間遅れ', { w: 1000, size: 92, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.8 }); S.add(ichijikan);

// ---------- D：国の基準（x=180） ----------
const DX = 180;
flat(30, 20, '#2c3446', DX, -2); const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const stD = new THREE.PointLight(0xffffff, 14, 14, 1.2); stD.position.set(DX, 3.5, 3); S.add(stD);
const DOTS = []; for (let i = 0; i < 25; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 12), mat('#f2c14e')); m.rotation.x = Math.PI / 2; m.position.set(DX - 0.8 + (i % 5) * 0.4, 0.9 + Math.floor(i / 5) * 0.32, 0); S.add(m); DOTS.push(m); }
const TEACH = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), mat(PINK)); TEACH.rotation.x = Math.PI / 2; S.add(TEACH);
const hitori = label('保育士 1人', { w: 640, size: 100, color: '#fff', bg: 'rgba(214,80,130,.97)', sx: 0.55 }); S.add(hitori);
const kids4 = label('4歳以上 25人', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.65 }); S.add(kids4);
const kids3 = label('3歳 15人', { w: 640, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.55 }); S.add(kids3);

const LABELS = [asonde, pa, katamaru, asobi, itteoide, mekakushi, CLOCK, nijugo, ...SENSEI, ugokenai, ichijikan, hitori, kids4, kids3];
const PEOPLE = [BUCHO, BUKA, PAPA, ...KIDS];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatB.userData.set(0); sweatP.userData.set(0);
  APRON_B.visible = false; APRON_P.visible = false; RECV.visible = false; BLIND.visible = false; MILK.visible = false; TRAYS.forEach(t => t.visible = false); DOTS.forEach(d => d.visible = false); TEACH.visible = false;
  S.background.set('#fdf4e4'); hemi.intensity = 1.35;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
const TP = 0.35;
function office(t, apron = 0) { stand(BUCHO, -0.5, 0.2, 0.45); BUCHO.userData.arms[1].rotation.set(-0.7, 0, -0.4); APRON_B.visible = apron > 0; APRON_B.scale.setScalar(Math.max(0.01, apron));
  const s = DI.userData.seats[0]; stand(BUKA, 0.3 + s.x + 0.2, -1.6 + s.z + 0.3, -0.4); BUKA.userData.arms[1].rotation.set(-2.3, 0, -0.55); RECV.visible = true; RECV.position.set(0, -0.72, 0.06); }
function offCam(u = 0) { look(lerp(0.5, 0.35, u), 1.75, lerp(4.6, 4.2, u), -0.15, 2.2, -0.4, 50); }
function shot0(t) { // 0秒＝サムネ：保育士なんて遊んでるだけでしょ と言いかけた部長の首に、保育園のエプロンと名札がパッと付く
  reset(); lift(0); office(t, t > TP ? easeOut(clamp((t - TP) / 0.15)) : 0);
  say(asonde, t, -1, -0.15, 1.92, 0.45, 0.95);
  if (t > TP) { say(pa, t, TP + 0.1, 0.2, 1.6, 0.4, 0.2); sparkA.init([[-0.45, 1.15, 0.45]], 0.3, 0.4); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  offCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sKatamaru(t, d) { // お迎えの電話を受けていた部下が、受話器を持ったまま振り返る。部長が固まる
  reset(); lift(120); office(t, 1); BUKA.rotation.y = lerp(-0.4, 0.6, clamp((t - 0.2) / 0.5));
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, -0.5, 2.05, 0.25, 0.24); sweatB.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(0.9, 0.7, u), 1.7, lerp(3.6, 3.3, u), -0.15, 1.45, -0.5, 50);
  return S;
}
function sFuman(t, d) { // 子どもを預けて働く部下たちの不満から。先生の仕事を、遊び と言われる
  reset(); lift(120); office(t, 0); BUCHO.rotation.y = 0.9; BUCHO.userData.arms[1].rotation.set(-1.4, 0, 0);
  if (t > d * 0.45) say(asobi, t, d * 0.45, 0.6, 2.15, -1.0, 0.6);
  look(1.4, 1.75, 2.8, 0.1, 1.45, -0.6, 50);
  return S;
}
function kids(n, t, mode = 'sit', cx = BX, cz = -0.2, spread = 1) { KIDS.forEach((k, i) => { if (i >= n) return; k.visible = true; const col = i % 7, row = Math.floor(i / 7); let x = cx - 1.8 + col * 0.6 + (row % 2) * 0.3, z = cz + 0.4 + row * 0.45; if (mode === 'rush') { x = cx + Math.sin(k.userData.ph) * 1.2 * spread; z = cz + 0.6 + Math.cos(k.userData.ph * 1.3) * 0.7; k.position.y = Math.abs(Math.sin(t * 9 + k.userData.ph)) * 0.05; k.userData.arms[1].rotation.set(-2.4 + Math.sin(t * 8 + i) * 0.3, 0, 0); } k.position.set(x, k.position.y, z); k.rotation.y = mode === 'rush' ? Math.atan2(cx - x, (cz - 0.6) - z) : Math.PI; if (mode === 'sit') { poseSit(k); } if (mode === 'eat') { poseSit(k); k.position.z = -0.6 + (i % 2 ? 0.55 : -0.55); k.position.x = cx - 1.1 + (i >> 1) * 0.42; k.rotation.y = i % 2 ? Math.PI : 0; if ((i >> 1) > 5) k.visible = false; } }); }
function teacher(p, x, z, ry = 0) { stand(p, x, z, ry); }
function sTime(i, t, d) { // 朝8時 25人／10時 一斉に呼ぶ／12時 牛乳をふく
  reset(); lift(140); APRON_B.visible = true;
  if (i === 0) { teacher(BUCHO, BX, -1.6, 0); kids(25, t, 'sit'); KIDS.forEach(k => k.rotation.y = Math.PI); CLOCK.userData.set('8:00'); if (t > d * 0.4) say(nijugo, t, d * 0.4, BX + 0.75, 2.05, -1.6, 0.42); look(BX, 3.3, 4.8, BX, 0.9, -1.0, 50); }
  else if (i === 1) { teacher(BUCHO, BX, -0.2, 0); kids(25, t, 'rush', BX, -0.8, 1); BUCHO.rotation.y = Math.sin(t * 5) * 0.6; sweatB.userData.set(1, t); CLOCK.userData.set('10:00'); SENSEI.forEach((l, j) => { if (t > 0.3 + j * 0.35) say(l, t, 0.3 + j * 0.35, BX - 0.9 + (j % 2) * 1.8, 1.25 + Math.floor(j / 2) * 0.35, 0.4, 0.38); }); look(BX, 2.3, 3.4, BX, 1.0, -0.4, 50); }
  else { teacher(BUCHO, BX + 0.5, 0.2, -0.3); BUCHO.rotation.x = 0.5; BUCHO.userData.head.rotation.x = 0.3; BUCHO.userData.arms.forEach((a, j) => a.rotation.set(-1.0 + Math.sin(t * 10 + j * 3) * 0.2, 0, 0)); kids(12, t, 'eat'); TRAYS.forEach((tr, j) => { tr.visible = j < 4; tr.position.set(BX - 1.0 + j * 0.42, 0.45, -0.6); }); MILK.visible = true; MILK.position.set(BX + 0.45, 0.02, 0.75); CLOCK.userData.set('12:00'); sweatB.userData.set(1, t); look(BX + 0.3, 2.3, 4.2, BX + 0.2, 0.6, 0.2, 50); }
  CLOCK.visible = true; CLOCK.position.set(BX + 1.0, 1.75, -3.3); CLOCK.userData.size(0.45);
  setHud('1日だけ先生', ['朝8時', '10時', '12時'][i], 1);
  return S;
}
function dots(n, k = 1) { DOTS.forEach((d, i) => { d.visible = i < Math.round(n * k); }); TEACH.visible = true; TEACH.position.set(DX + 1.25, 1.55, 0); }
function sRule(i, t, d) { // 国の決まりでは、4歳以上の子ども25人に、保育士は1人以上／3歳の子なら、15人に1人以上
  reset(); lift(260); S.background.set('#242a3a');
  const k = easeOut(clamp((t - 0.2) / 0.9)); dots(i === 0 ? 25 : 15, k);
  say(hitori, t, 0.5, DX + 1.15, 1.95, 0, 0.45); say(i === 0 ? kids4 : kids3, t, 0.3, DX, 2.6, 0, 0.6);
  setTop('国の基準（保育士の数）', i === 0 ? '4歳以上 25人に1人' : '3歳 15人に1人', fade(t, 0.3, d, 0.25), i === 0 ? GOLD : BLUE);
  setHud('厚生省令', '児童福祉施設の基準', 1);
  look(DX + 0.25, 1.6, 5.8, DX + 0.25, 1.55, 0, 50);
  return S;
}
function sDakeja(t, d) { // でも、1日先生をやったのは、部長だけじゃなかった
  reset(); lift(140); stand(PAPA, CX + 0.3, 0.6, 0.3); PAPA.userData.arms[1].rotation.set(-0.4, 0, 0); S.background.set('#e8f2f4');
  if (t > d * 0.3) say(ichijikan, t, d * 0.3, CX + 0.3, 2.0, 0.6, 0.7);
  look(CX + 0.9, 1.7, 3.2, CX + 0.3, 1.4, 0.3, 50);
  return S;
}
function sPapa(t, d) { // お迎えに連絡なしで1時間遅れていたパパも、となりのクラスで25人の前に
  reset(); lift(140); S.background.set('#e8f2f4'); stand(PAPA, CX, -1.6, 0); APRON_P.visible = true; APRON_P.scale.setScalar(easeOut(clamp((t - 0.2) / 0.2))); kids(25, t, t > d * 0.5 ? 'rush' : 'sit', CX, -0.8, 1); if (t <= d * 0.5) KIDS.forEach(k => k.rotation.y = Math.PI);
  if (t > d * 0.5) { sweatP.userData.set(1, t); PAPA.rotation.y = Math.sin(t * 5) * 0.5; }
  say(nijugo, t, 0.3, CX + 0.8, 2.3, -1.6, 0.42);
  look(CX, 2.4, 3.4, CX, 1.0, -0.6, 50);
  return S;
}
function sEvening(t, d) { // 夕方6時。部長が、園の床に座りこんだまま動けない
  reset(); lift(140); hemi.intensity = 1.0; S.background.set('#f0c890'); APRON_B.visible = true; stand(BUCHO, BX, -0.6, 0.2); poseSit(BUCHO); BUCHO.position.y = -0.55; BUCHO.userData.arms.forEach(a => a.rotation.set(0, 0, 0)); BUCHO.userData.head.rotation.x = 0.35; sweatB.userData.set(1, t);
  CLOCK.visible = true; CLOCK.userData.set('18:00'); CLOCK.position.set(BX - 0.9, 1.9, -3.3); CLOCK.userData.size(0.45);
  if (t > d * 0.35) say(ugokenai, t, d * 0.35, BX + 0.1, 1.55, -0.6, 0.45);
  setHud('1日だけ先生', '夕方6時', 1);
  const u = ease(clamp(t / d)); look(BX + lerp(1.0, 0.7, u), 1.4, lerp(2.6, 2.2, u), BX, 0.9, -0.8, 50);
  return S;
}
function sKekka(t, d) { // 結果：…部下に届いたのは、お迎えの電話に 行っておいで と言われる夕方だった
  reset(); lift(120); office(t, 0); BUCHO.rotation.y = 0.9; BUCHO.userData.arms[1].rotation.set(-0.3, 0, 0.6); BUKA.rotation.y = 0.6;
  if (t > d * 0.55) say(itteoide, t, d * 0.55, 0.1, 2.05, -0.6, 0.6);
  setTop('結果：部下に届いたのは', '行っておいで の夕方', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(1.4, 1.6, u), 1.7, lerp(2.8, 3.3, u), 0.0, 1.45, -0.5, 50);
  return S;
}
function sMekakushi(t, d) { // 遊んでるだけ は、ただの悪口じゃなく、25人の毎日を見ないで済ませるための、目かくしだったのかもしれない
  reset(); lift(0); office(t, 0);
  if (t < d * 0.6) say(asonde, t, 0.1, -0.1, 1.72, 0.45, 0.85);
  else { BLIND.visible = true; BLIND.scale.set(easeOut(clamp((t - d * 0.6) / 0.2)), 1, 1); say(mekakushi, t, d * 0.66, -0.15, 1.92, 0.45, 0.5); sweatB.userData.set(1, t); }
  look(0.6, 1.7, 3.5, -0.1, 1.45, -0.4, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); office(t, 1); look(0.7, 1.7, 3.3, 0.0, 1.45, -0.4, 50); return S; }

const NARR = { 'お迎え': 'おむかえ', '電話': 'でんわ', '受けていた': 'うけていた', '部下': 'ぶか', '受話器': 'じゅわき', '持った': 'もった', '振り返る': 'ふりかえる', '部長': 'ぶちょう', '固まる': 'かたまる', '子ども': 'こども', '預けて': 'あずけて', '働く': 'はたらく', '不満': 'ふまん', '先生': 'せんせい', '仕事': 'しごと', '遊び': 'あそび', '言われる': 'いわれる', '朝8時': 'あさはちじ', '前': 'まえ', '4歳': 'よんさい', '5歳': 'ごさい', '25人': 'にじゅうごにん', '10時': 'じゅうじ', '一斉に': 'いっせいに', '呼ぶ': 'よぶ', '12時': 'じゅうにじ', '給食': 'きゅうしょく', '配り終える': 'くばりおえる', '牛乳': 'ぎゅうにゅう', '国': 'くに', '決まり': 'きまり', '4歳以上': 'よんさいいじょう', '保育士': 'ほいくし', '1人以上': 'ひとりいじょう', '3歳': 'さんさい', '子': 'こ', '15人': 'じゅうごにん', '1人': 'ひとり', '1日': 'いちにち', '連絡': 'れんらく', '1時間': 'いちじかん', '遅れていた': 'おくれていた', '夕方6時': 'ゆうがたろくじ', '園': 'えん', '床': 'ゆか', '座りこんだ': 'すわりこんだ', '動けない': 'うごけない', '結果：': '結果、', '消えた': 'きえた', '遊んでる': 'あそんでる', '一言': 'ひとこと', '届いた': 'とどいた', '行っておいで': 'いっておいで', '夕方': 'ゆうがた', '悪口': 'わるくち', '毎日': 'まいにち', '見ないで': 'みないで', '済ませる': 'すませる', '目かくし': 'めかくし', '保育園': 'ほいくえん' };
const P = planTimes([
  ['お迎えの電話を受けていた<br>部下が、受話器を持ったまま', (t, d) => sKatamaru(t, 2 * d)],
  ['振り返る。部長が固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['子どもを預けて働く<br>部下たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['先生の仕事を、<br>遊び と言われる。', (t, d) => sFuman(t + d, 2 * d)],
  ['朝8時。部長の前に、<br>4歳と5歳の子どもが25人。', (t, d) => sTime(0, t, d)],
  ['10時。トイレ、けんか、くつ下。<br>25人が一斉に部長を呼ぶ。', (t, d) => sTime(1, t, d)],
  ['12時。部長が、給食を<br>配り終える前に、', (t, d) => sTime(2, t, 2 * d)],
  ['こぼれた牛乳をふく。', (t, d) => sTime(2, t + d, 2 * d)],
  ['国の決まりでは、4歳以上の<br>子ども25人に、保育士は1人以上。', (t, d) => sRule(0, t, d)],
  ['3歳の子なら、<br>15人に1人以上。', (t, d) => sRule(1, t, d)],
  ['でも、1日先生をやったのは、<br>部長だけじゃなかった。', sDakeja],
  ['お迎えに連絡なしで<br>1時間遅れていたパパも、', (t, d) => sPapa(t, 2 * d)],
  ['となりのクラスで<br>25人の前に。', (t, d) => sPapa(t + d, 2 * d)],
  ['夕方6時。部長が、園の床に<br>座りこんだまま動けない。', sEvening],
  ['結果：1日先生をやって、<br>部長から消えたのは', (t, d) => sKekka(t, 3 * d)],
  ['遊んでるだけ の一言で、<br>部下に届いたのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['お迎えの電話に 行っておいで<br>と言われる夕方だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['遊んでるだけ は、<br>ただの悪口じゃなく、', (t, d) => sMekakushi(t, 3 * d)],
  ['25人の毎日を<br>見ないで済ませるための、', (t, d) => sMekakushi(t + d, 3 * d)],
  ['目かくしだったのかもしれない。', (t, d) => sMekakushi(t + 2 * d, 3 * d)],
  ['保育園の先生、<br>1日だけできる？', sAsk],
], { shot0, endCard, start: 4.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0795',
    v2: true,
    tt: 'main',
    hookLine: '保育士なんて遊んでるだけでしょ と言いかけた部長の首に、保育園のエプロンと名札がパッと付く。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも 保育士は遊んでるだけ と言う部長が、1日だけ保育園の先生をやったら？',
    titleHtml: 'もしも 保育士は<br>遊んでるだけ と<br>言う部長が、1日だけ<br>保育園の先生を<br>やったら？',
    mood: 'tension', seed: 795, hits: [TP, P.at(12, 0.4), P.at(14)], risers: [P.at(10)], impacts: [P.at(8, 0.6), P.at(9, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.4), 'meter', 0.3], [P.at(4, 0.5), 'bubble'], [P.at(5, 0.3), 'alarm'], [P.at(6, 0.3), 'meter', 0.4], [P.at(11, 0.3), 'whoosh'], [P.at(13, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '保育園の先生、1日だけできる？',
    caption: 'もしも 保育士は遊んでるだけ と言う部長が、1日だけ保育園の先生をやったら？\n\nお迎えの電話を受けていた部下が、受話器を持ったまま振り返る。部長が固まる。\n子どもを預けて働く部下たちの不満から。先生の仕事を、遊び と言われる。\n朝8時。部長の前に、4歳と5歳の子どもが25人。\n10時。トイレ、けんか、くつ下。25人が一斉に部長を呼ぶ。\n12時。部長が、給食を配り終える前に、こぼれた牛乳をふく。\n国の決まりでは、4歳以上の子ども25人に、保育士は1人以上。3歳の子なら、15人に1人以上。\nでも、1日先生をやったのは、部長だけじゃなかった。\nお迎えに連絡なしで1時間遅れていたパパも、となりのクラスで25人の前に。\n夕方6時。部長が、園の床に座りこんだまま動けない。\n\n結果：1日先生をやって、部長から消えたのは 遊んでるだけ の一言で、部下に届いたのは、お迎えの電話に 行っておいで と言われる夕方だった。\n遊んでるだけ は、ただの悪口じゃなく、25人の毎日を見ないで済ませるための、目かくしだったのかもしれない。\n\n保育園の先生、1日だけできる？ コメントで教えて。\n\n出典：児童福祉施設の設備及び運営に関する基準（昭和23年厚生省令第63号）第33条第2項（保育士の数 満4歳以上の幼児おおむね25人につき1人以上、満3歳以上満4歳に満たない幼児おおむね15人につき1人以上）\n※登場する人物・会社・保育園は架空です',
    hashtags: ['もしもラボ', 'もしも', '保育士', '保育園', '大人の本音'],
    endStats: [['4歳以上の子ども', '25人に1人', '保育士の数（国の基準）'], ['3歳の子ども', '15人に1人', '児童福祉施設の基準 第33条'], ['遊んでるだけ の正体', '目かくし', 'かもしれない']],
    sources: '出典：児童福祉施設の設備及び運営に関する基準 第33条<br>※人物・会社・園は架空です',
  },
});
