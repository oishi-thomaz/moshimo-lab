import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSweat, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { makeDoc } from '../scenes/hanko.js';

// もしも日本から、熱があっても出勤 が消えたら？（社会の消えたら・台本 S195）
// 2026/12/07 ゆうと承認（投稿サーバーで ok）。38度の熱のバイトにも 代わりを見つけてから休んで と言う女の店長の店で、熱のある人の前では自動ドアが開かなくなる回。
// 後半で マスクで熱をかくして来る若手 と 37度9分で来た店長自身 にも返す
// 数字（一次資料で確認・2026/12/07）：学校保健安全法施行規則 第19条第2号イ（e-Gov 法令検索）
//  インフルエンザ…にあつては、発症した後五日を経過し、かつ、解熱した後二日（幼児にあつては、三日）を経過するまで（学校の出席停止の期間の基準）
// 会社や店に法律の決まりがあるかないかは言わない（店長が自分の店の決まりにする筋だけ）。38度2分・37度9分・3人・1人は筋の中の数
// 実在のコンビニ・チェーンのロゴは出さない（架空の店）。熱の人を苦しそうに倒れる絵にしない。店長の見た目や年齢をばかにしない。若手は笑わない

const GOLD = '#ffd27a', RED = '#ff6a6a';
const { S, flat, room, hemi } = makeSet({ bg: '#bcd8ee', ground: '#9a9a94' }); hemi.intensity = 1.3;
const APRON = '#3a8a6a';
function apron(p, c = APRON) { const a = box(0.46, 0.7, 0.03, mat(c)); a.position.set(0, 1.0, 0.155); p.add(a); return a; }
const TENCHO = makeWoman({ shirt: '#e8e4dc', pants: '#3a3a44', hair: '#4a3428', scale: 1.0 }); apron(TENCHO); S.add(TENCHO); const sweatT = makeSweat(); TENCHO.userData.head.add(sweatT);
const BAITO = makeWoman({ shirt: '#9ac0e8', pants: '#2b3346', hair: '#2a1e18' }); S.add(BAITO); const sweatB = makeSweat(); BAITO.userData.head.add(sweatB);
const WAKATE = makeMan({ shirt: '#c8885a', pants: '#2b3346', hair: '#1d1a19' }); S.add(WAKATE); const sweatW = makeSweat(); WAKATE.userData.head.add(sweatW);
const MASK = box(0.3, 0.16, 0.03, mat('#f8f8f6')); MASK.position.set(0, 0.16, 0.2); WAKATE.userData.head.add(MASK);
const STAFF = [makeMan({ shirt: '#e8e4dc', hair: '#2a211c' }), makeWoman({ shirt: '#e8e4dc', hair: '#5a3a28' }), makeMan({ shirt: '#e8e4dc', hair: '#3a2a20' })]; STAFF.forEach(p => { apron(p); S.add(p); });
// 体温計（手に持つ）
function makeThermo() { const g = new THREE.Group(); const b = box(0.04, 0.16, 0.025, mat('#f4f4f2')); g.add(b); const s = box(0.03, 0.05, 0.01, new THREE.MeshBasicMaterial({ color: '#c8e8c8' })); s.position.set(0, 0.03, 0.014); g.add(s); return g; }
const TH_B = makeThermo(); BAITO.userData.arms[1].add(TH_B); TH_B.position.set(0, -0.68, 0.08);
const TH_T = makeThermo(); TENCHO.userData.arms[1].add(TH_T); TH_T.position.set(0, -0.68, 0.08);
const sparkA = makeSparkles(60, 0.05, 0xd8ecff); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

const t382 = label('38.2℃', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.6 }); S.add(t382);
const t379 = label('37.9℃', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.6 }); S.add(t379);
const pita = label('ピタッ', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.5 }); S.add(pita);
const akanai = label('開きません', { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.7 }); S.add(akanai);
const kawari = label('代わりを 見つけてから', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(kawari);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const FUMAN = [['熱があっても', 'rgba(214,30,40,.97)'], ['代わりを探してから 休め', 'rgba(70,76,92,.96)']].map(([s, c]) => { const l = label(s, { w: 1000, size: 90, color: '#fff', bg: c, sx: 1.0 }); S.add(l); return l; });
const hitori = label('ひとりで 回す', { w: 700, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.8 }); S.add(hitori);
const sannin = label('いつもなら 3人', { w: 800, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.85 }); S.add(sannin);
const hitoride = label('1人で 止まる', { w: 700, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.8 }); S.add(hitoride);
const meiwaku = label('迷惑かけたくない', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(meiwaku);
const tenchodakara = label('店長だから', { w: 640, size: 104, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.7 }); S.add(tenchodakara);
const zenin = label('残りの 全員', { w: 700, size: 104, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.8 }); S.add(zenin);
const shiwayose = label('しわ寄せ', { w: 512, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.6 }); S.add(shiwayose);
const kaikin = label('皆勤賞', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(kaikin);

// ---------- A：架空の店（原点）。正面のガラスは z=0、店の中は z<0 ----------
flat(14, 8, '#b8b4aa', 0, 3);
const STORE = new THREE.Group(); const FRONT = new THREE.Group(); S.add(FRONT); {
  const wall = mat('#f2efe6');
  const back = box(8, 3.2, 0.14, wall); back.position.set(0, 1.6, -4); STORE.add(back);
  for (const s of [-1, 1]) { const w = box(0.14, 3.2, 4, wall); w.position.set(s * 4, 1.6, -2); STORE.add(w); }
  const fl = box(8, 0.06, 4, mat('#d8d4c8')); fl.position.set(0, 0.03, -2); STORE.add(fl);
  const roof = box(8.4, 0.3, 4.4, mat('#4a8a6a')); roof.position.set(0, 3.3, -2); STORE.add(roof);
  const gm = new THREE.MeshLambertMaterial({ color: '#d8ecf8', transparent: true, opacity: 0.28, depthWrite: false });
  for (const [x, w] of [[-2.45, 3.1], [2.45, 3.1]]) { const g = box(w, 2.6, 0.05, gm); g.position.set(x, 1.3, 0); g.renderOrder = 2; FRONT.add(g); }
  const top = box(8, 0.6, 0.12, mat('#f2efe6')); top.position.set(0, 2.9, 0); FRONT.add(top);
  for (const x of [-3.95, -0.9, 0.9, 3.95]) { const f = box(0.1, 2.6, 0.12, mat('#8a8f99')); f.position.set(x, 1.3, 0); FRONT.add(f); }
} S.add(STORE);
const SIGN = label('もしもマート', { w: 900, size: 100, color: '#fff', bg: 'rgba(58,138,106,.98)', sx: 1.4 }); SIGN.material.depthTest = true; SIGN.renderOrder = 0; S.add(SIGN);
const DOORS = [-1, 1].map(s => { const g = new THREE.Group(); const p = box(0.88, 2.5, 0.05, new THREE.MeshLambertMaterial({ color: '#cfe6f8', transparent: true, opacity: 0.45, depthWrite: false })); p.renderOrder = 3; p.position.y = 1.25; g.add(p); const fr = box(0.9, 0.06, 0.07, mat('#8a8f99')); fr.position.y = 2.5; g.add(fr); const fr2 = fr.clone(); fr2.position.y = 0.03; g.add(fr2); g.userData.s = s; g.position.set(s * 0.45, 0, 0.06); S.add(g); return g; });
function doors(k) { DOORS.forEach(g => { g.position.x = g.userData.s * (0.45 + 0.8 * k); }); }
const COUNTER = box(2.6, 1.0, 0.7, mat('#c9a77a')); COUNTER.position.set(1.0, 0.5, -2.2); S.add(COUNTER);
const REG = new THREE.Group(); { const b = box(0.5, 0.25, 0.4, mat('#3a3d46')); REG.add(b); const s = box(0.4, 0.28, 0.05, new THREE.MeshBasicMaterial({ color: '#6aa8e8' })); s.position.set(0, 0.28, -0.1); s.rotation.x = -0.3; REG.add(s); } REG.position.set(0.5, 1.13, -2.2); S.add(REG);
const FRYER = new THREE.Group(); { const b = box(0.8, 1.0, 0.6, mat('#b8bec6')); b.position.y = 0.5; FRYER.add(b); const o = box(0.6, 0.04, 0.4, mat('#d8a03a')); o.position.y = 1.02; FRYER.add(o); } FRYER.position.set(-1.6, 0, -3.45); S.add(FRYER);
const SHELF = new THREE.Group(); for (let i = 0; i < 3; i++) { const sh = box(1.6, 0.05, 0.45, mat('#d8dce2')); sh.position.y = 0.4 + i * 0.5; SHELF.add(sh); for (let j = 0; j < 5; j++) { const it = box(0.22, 0.28, 0.22, mat(['#e85a5a', '#5a9ae8', '#f2c14e', '#6ac46a', '#c58bff'][(i + j) % 5])); it.position.set(-0.6 + j * 0.3, 0.57 + i * 0.5, 0); SHELF.add(it); } } SHELF.position.set(-2.0, 0, -1.6); S.add(SHELF);
// 裏口の貼り紙
const BACKDOOR = box(1.0, 2.1, 0.06, mat('#8a7a6a')); BACKDOOR.position.set(2.8, 1.05, -3.9); S.add(BACKDOOR);
const RULE = makeDoc({ title: '店の決まり', rows: ['熱が出たら', '発症した後', '熱が下がって'], head: '#3a8a6a', w: 0.8, h: 1.0 }); RULE.position.set(2.8, 1.45, -3.85); S.add(RULE);
const LIST = makeDoc({ title: '急に休める人', rows: ['月', '火', '水', '木'], head: '#3a6aa8', w: 0.8, h: 1.0 }); S.add(LIST);
const AWARD = makeDoc({ title: '皆勤賞', rows: ['熱の日', '代わり'], head: '#c8a040', w: 0.8, h: 1.0 }); S.add(AWARD);

// ---------- B：家（x=50）。熱の人は家で休むだけ ----------
const BX = 50;
room({ x: BX, w: 7, d: 5, h: 3.0, wall: '#efe6d6', floor: '#b48a5e' });
const BED = new THREE.Group(); { const f = box(1.1, 0.4, 2.1, mat('#8a6a4a')); f.position.y = 0.2; BED.add(f); const m = box(1.0, 0.18, 2.0, mat('#f4f2ec')); m.position.y = 0.48; BED.add(m); const pl = box(0.6, 0.14, 0.35, mat('#ffffff')); pl.position.set(0, 0.62, -0.75); BED.add(pl); const bl = box(1.05, 0.12, 1.3, mat('#9ac0e8')); bl.position.set(0, 0.62, 0.3); BED.add(bl); } BED.position.set(BX - 0.8, 0, -1.2); S.add(BED);

const LABELS = [t382, t379, pita, akanai, kawari, katamaru, ...FUMAN, hitori, sannin, hitoride, meiwaku, tenchodakara, zenin, shiwayose, kaikin, SIGN];
const PEOPLE = [TENCHO, BAITO, WAKATE, ...STAFF];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; p.userData.body && 0; });
  STAFF.forEach(p => setSick(p, 0));
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatT.userData.set(0); sweatB.userData.set(0); sweatW.userData.set(0);
  TH_B.visible = false; TH_T.visible = false; SHELF.visible = true; FRONT.visible = true; DOORS.forEach(g => g.visible = true); LIST.visible = false; AWARD.visible = false; doors(0);
  SIGN.position.set(0, 3.0, 0.15); SIGN.userData.size(1.4);
  S.background.set('#bcd8ee'); hemi.intensity = 1.3;
}
// 熱の人：顔が赤く（頭の色だけ。苦しそうな絵にしない）
const SICK = new Map();
function setSick(p, k) { if (!SICK.has(p)) { const ms = []; p.userData.head.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHexString() === 'f5d3b5' || (o.isMesh && o.material.color && o.material.color.getHexString() === 'f1c9a5')) ms.push([o.material, o.material.color.clone()]); }); SICK.set(p, ms); } SICK.get(p).forEach(([m, c]) => m.color.copy(c).lerp(new THREE.Color('#f08a7a'), k)); }
function inside() { FRONT.visible = false; DOORS.forEach(g => g.visible = false); }
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function baitoOut(x = -0.3, z = 1.0) { BAITO.visible = true; BAITO.position.set(x, 0, z); BAITO.rotation.y = 1.1; BAITO.userData.arms[1].rotation.set(-1.35, 0, 0.2); TH_B.visible = true; setSick(BAITO, 0.6); }
function tenchoReg() { TENCHO.visible = true; TENCHO.position.set(0.5, 0, -2.85); TENCHO.rotation.y = 0.15; }
function hookCam(u = 0) { look(lerp(0.35, 0.3, u), 1.6, lerp(4.0, 3.7, u), 0.0, 1.5, -0.6, 50); }
function shot0(t) { // 0秒＝サムネ：38度2分の体温計を持ったバイトが店に入ろうとした瞬間、自動ドアがピタッと閉じたまま開かなくなる
  reset(); lift(0); baitoOut(); tenchoReg();
  const on = t > TP;
  doors(on ? lerp(0.18, 0, easeOut(clamp((t - TP) / 0.15))) : 0.18 * clamp(t / TP));
  say(t382, t, -1, -0.05, 1.5, 1.35, 0.4);
  if (on) { say(pita, t, TP, 0.45, 2.1, 0.3, 0.4); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; sparkA.init([[0, 1.3, 0.15]], 0.5, 0.6); sparkA.set(clamp((t - TP) / 0.7)); if (t > TP + 0.9) say(akanai, t, TP + 0.9, 0.45, 1.75, 0.3, 0.5); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 代わりを見つけてから と言いかけた店長が、レジの前でひとり固まる
  reset(); lift(120); tenchoReg(); baitoOut();
  say(kawari, t, 0.15, 0.5, 2.25, -2.6, 0.7);
  if (t > d * 0.5) { kawari.visible = false; say(katamaru, t, d * 0.5, 0.5, 2.3, -2.7, 0.3); sweatT.userData.set(1, t); }
  const u = ease(clamp(t / d)); inside(); look(0.5, 1.95, lerp(1.0, 0.6, u), 0.5, 1.45, -2.8, 50);
  return S;
}
function sFuman(t, d) { // バイトたちの不満から。熱があっても、代わりを探してから休め
  reset(); lift(120); baitoOut(-0.3, 1.3); BAITO.rotation.y = 0.2; tenchoReg();
  FUMAN.forEach((l, i) => { const t0 = 0.2 + i * d * 0.4; if (t > t0) say(l, t, t0, -0.3, 2.55 - i * 0.42, 1.2, 0.95); });
  look(-0.2, 1.7, 5.6, -0.2, 1.75, 0.6, 50);
  return S;
}
function sDay1(t, d) { // 1日目。店長が、レジと揚げ物を、ひとりで行ったり来たり
  reset(); lift(120); TENCHO.visible = true; const ph = (t * 0.55) % 2; const k = ph < 1 ? ease(ph) : ease(2 - ph); TENCHO.position.set(lerp(0.2, -1.3, k), 0, lerp(-2.85, -2.8, k)); TENCHO.rotation.y = (Math.floor(t * 0.55 * 1) % 2 === 0 ? -1 : 1) * Math.PI / 2; poseWalk(TENCHO, t * 7, 0.8); sweatT.userData.set(1, t);
  SHELF.visible = false; if (t > d * 0.4) say(hitori, t, d * 0.4, -0.5, 2.3, -2.6, 0.6);
  setHud('熱があっても出勤 が消えた', '1日目', 1);
  inside(); look(-0.5, 1.9, 2.2, -0.5, 1.3, -2.8, 50);
  return S;
}
function sDay3(t, d) { // 3日目。店長が、急に休める人のリストを、自分で作る
  reset(); lift(120); TENCHO.visible = true; TENCHO.position.set(1.6, 0, -2.85); TENCHO.rotation.y = Math.PI - 0.1 + Math.PI; TENCHO.rotation.y = 0.2; TENCHO.userData.arms[1].rotation.set(-1.3, 0, 0.1);
  LIST.visible = true; LIST.position.set(2.35, 1.55, -2.3); LIST.rotation.set(0, -0.3, 0);
  const n = Math.floor(clamp((t - 0.3) / (d * 0.6)) * 4.99); ['田中さん', '佐藤さん', '鈴木さん', '高橋さん'].forEach((s, i) => LIST.userData.fill(i, i < n ? s : ''));
  setHud('熱があっても出勤 が消えた', '3日目', 1);
  inside(); look(1.9, 1.8, 0.8, 1.9, 1.45, -2.5, 50);
  return S;
}
function sWeek(t, d) { // 1週間後。いつもなら3人にうつる熱が、1人で止まる
  reset(); lift(120); S.background.set('#efe6d6');
  BAITO.visible = true; BAITO.position.set(BX - 0.8, 0.62, -1.2); BAITO.rotation.x = -Math.PI / 2; BAITO.position.z = -0.25; setSick(BAITO, 0.6); BAITO.position.y = 0.72;
  STAFF.forEach((p, i) => { p.visible = true; p.position.set(BX + 0.6 + i * 0.75, 0, -1.6 + (i % 2) * 0.3); p.rotation.y = -0.3; });
  const first = t < d * 0.5; STAFF.forEach(p => setSick(p, first ? clamp((t - 0.3) / 0.8) * 0.8 : 0));
  if (first) say(sannin, t, 0.2, BX + 0.6, 2.45, -1.0, 0.8); else say(hitoride, t, d * 0.5, BX - 0.6, 1.8, -0.9, 0.65);
  setHud('熱があっても出勤 が消えた', '1週間後', 1);
  look(BX + 0.2, 2.1, 5.2, BX + 0.2, 1.1, -1.2, 50);
  return S;
}
function sDakeja(t, d) { // でも、ドアが開かなかったのは、バイトだけじゃなかった
  reset(); lift(120); SIGN.visible = true; SIGN.position.set(0, 3.0, 0.3); SIGN.userData.size(1.3); const u = ease(clamp(t / d)); look(lerp(0.2, 0, u), 1.5, lerp(5.5, 3.6, u), 0, 1.4, 0, 50);
  return S;
}
function sMask(t, d) { // 迷惑かけたくない と、マスクで熱をかくして来た若手の前でも、ドアは開かない
  reset(); lift(120); WAKATE.visible = true; const k = clamp(t / (d * 0.35)); WAKATE.position.set(0.1, 0, lerp(2.6, 1.0, k)); WAKATE.rotation.y = Math.PI; if (k < 1) poseWalk(WAKATE, t * 6, 0.6); setSick(WAKATE, 0.5);
  say(meiwaku, t, 0.2, 0.1, 2.45, 1.0, 0.75);
  if (t > d * 0.55) { say(pita, t, d * 0.55, 0.0, 1.45, 0.3, 0.42); sweatW.userData.set(1, t); WAKATE.rotation.y = Math.PI * 0.85; }
  look(1.0, 1.7, 5.2, 0.1, 1.5, 0.6, 50);
  return S;
}
function sTencho379(t, d) { // 37度9分で 店長だから と来た店長の前でも
  reset(); lift(120); TENCHO.visible = true; TENCHO.position.set(-0.4, 0, 0.9); TENCHO.rotation.y = Math.PI - 0.95; TENCHO.userData.arms[1].rotation.set(-1.35, 0, 0.2); TH_T.visible = true; setSick(TENCHO, 0.45);
  say(t379, t, 0.15, -0.15, 1.55, 1.25, 0.42);
  if (t > d * 0.35) say(tenchodakara, t, d * 0.35, 0.05, 2.25, 0.9, 0.5);
  if (t > d * 0.6) { say(pita, t, d * 0.6, 0.45, 1.95, 0.3, 0.4); sweatT.userData.set(1, t); }
  look(0.75, 1.7, 4.2, 0.05, 1.6, -0.4, 50);
  return S;
}
function sGakko(t, d) { // 学校なら、インフルは 発症した後5日、かつ熱が下がって2日 は休む決まり
  reset(); lift(120); S.background.set('#efe6d6'); BAITO.visible = true; BAITO.position.set(BX - 0.8, 0.72, -0.25); BAITO.rotation.x = -Math.PI / 2; setSick(BAITO, 0.3);
  setTop('学校のインフル（出席停止）', t < d * 0.5 ? '発症した後 5日' : 'かつ 熱が下がって 2日', fade(t, 0.3, d, 0.25), t < d * 0.5 ? GOLD : '#8ab0e8'); setHud('学校保健安全法施行規則', '第19条', 1);
  look(BX - 0.2, 2.4, 1.4, BX - 0.8, 0.8, -1.0, 50);
  return S;
}
function sRule(t, d) { // 店長は、同じ日数を、店の決まりとして紙に書いて、裏口に貼る
  reset(); lift(120); TENCHO.visible = true; TENCHO.position.set(1.7, 0, -3.0); TENCHO.rotation.y = 2.3; TENCHO.userData.arms[1].rotation.set(-2.2, 0, 0.3);
  const n = Math.floor(clamp((t - 0.2) / (d * 0.5)) * 3.99); ['休む', '5日', '2日'].forEach((s, i) => RULE.userData.fill(i, i < n ? s : ''));
  look(3.1, 1.8, -1.3, 2.5, 1.5, -3.9, 50);
  return S;
}
function sKekka(t, d) { // 結果：熱があっても出勤が消えて、店が失ったのは、無理して来ていた1人で、守ったのは、うつらずに済んだ残りの全員だった
  reset(); lift(120); tenchoReg(); STAFF.forEach((p, i) => { p.visible = true; p.position.set(-1.6 + i * 0.75, 0, -2.6); p.rotation.y = 0.1 * (i - 1); p.userData.arms[1].rotation.set(-0.4 + Math.sin(t * 2 + i) * 0.1, 0, 0); });
  if (t > d * 0.6) say(zenin, t, d * 0.6, -0.4, 2.65, -2.6, 0.75);
  setTop('結果：守ったのは', 'うつらずに済んだ 全員', fade(t, 0.3, d, 0.25), GOLD);
  inside(); const u = ease(clamp(t / d)); look(lerp(-0.3, -0.2, u), 1.8, lerp(1.5, 2.0, u), -0.3, 1.35, -2.6, 50);
  return S;
}
function sKaikin(t, d) { // 熱があっても来た は、責任感じゃなく、休めない店のしわ寄せを、いちばん弱い人の体で払わせる、皆勤賞だったのかもしれない
  reset(); lift(120); baitoOut(-0.2, 1.0); BAITO.rotation.y = 0.15; BAITO.userData.arms[0].rotation.set(-1.2, 0, -0.2);
  if (t > d * 0.3) say(shiwayose, t, d * 0.3, -0.2, 2.4, 1.0, 0.5);
  if (t > d * 0.62) { shiwayose.visible = false; AWARD.visible = true; AWARD.position.set(-0.05, 1.35, 1.45); AWARD.rotation.set(0, 0, 0); AWARD.scale.setScalar(0.7 * easeOut(clamp((t - d * 0.62) / 0.3))); AWARD.userData.fill(0, '出勤'); AWARD.userData.fill(1, 'なし'); say(kaikin, t, d * 0.7, -0.2, 2.4, 1.0, 0.55); }
  look(-0.2, 1.6, 3.8, -0.2, 1.6, 1.0, 50);
  return S;
}
function sAsk(t) { reset(); lift(200); baitoOut(); tenchoReg(); say(t382, t, -1, -0.05, 1.5, 1.35, 0.4); say(akanai, t, -1, 0.45, 1.75, 0.3, 0.5); hookCam(0.6); return S; }

const NARR = { '代わり': 'かわり', '見つけて': 'みつけて', '言いかけた': 'いいかけた', '店長': 'てんちょう', '前': 'まえ', '固まる': 'かたまる', '不満': 'ふまん', '熱': 'ねつ', '探して': 'さがして', '休め': 'やすめ', '1日目': 'いちにちめ', '揚げ物': 'あげもの', '行ったり来たり': 'いったりきたり', '3日目': 'みっかめ', '急に': 'きゅうに', '休める': 'やすめる', '人': 'ひと', '自分': 'じぶん', '作る': 'つくる', '1週間後': 'いっしゅうかんご', '3人': 'さんにん', '1人': 'ひとり', '止まる': 'とまる', '開かなかった': 'ひらかなかった', '迷惑': 'めいわく', '来た': 'きた', '若手': 'わかて', '開かない': 'ひらかない', '37度9分': 'さんじゅうななどきゅうぶ', '学校': 'がっこう', '発症した後5日': 'はっしょうしたあといつか', '下がって2日': 'さがってふつか', '休む': 'やすむ', '決まり': 'きまり', '同じ': 'おなじ', '日数': 'にっすう', '店': 'みせ', '紙': 'かみ', '書いて': 'かいて', '裏口': 'うらぐち', '貼る': 'はる', '結果：': '結果、', '出勤': 'しゅっきん', '消えて': 'きえて', '失った': 'うしなった', '無理': 'むり', '守った': 'まもった', '済んだ': 'すんだ', '残り': 'のこり', '全員': 'ぜんいん', '責任感': 'せきにんかん', '弱い': 'よわい', '体': 'からだ', '払わせる': 'はらわせる', '皆勤賞': 'かいきんしょう', '寄せ': 'よせ' };
const P = planTimes([
  ['代わりを見つけてから と<br>言いかけた店長が、', (t, d) => sKatamaru(t, 2 * d)],
  ['レジの前でひとり固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['バイトたちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['熱があっても、<br>代わりを探してから休め。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。店長が、<br>レジと揚げ物を、', (t, d) => sDay1(t, 2 * d)],
  ['ひとりで行ったり来たり。', (t, d) => sDay1(t + d, 2 * d)],
  ['3日目。店長が、<br>急に休める人のリストを、', (t, d) => sDay3(t, 2 * d)],
  ['自分で作る。', (t, d) => sDay3(t + d, 2 * d)],
  ['1週間後。いつもなら<br>3人にうつる熱が、', (t, d) => sWeek(t, 2 * d)],
  ['1人で止まる。', (t, d) => sWeek(t + d, 2 * d)],
  ['でも、ドアが開かなかったのは、<br>バイトだけじゃなかった。', sDakeja],
  ['迷惑かけたくない と、<br>マスクで熱をかくして来た', (t, d) => sMask(t, 2 * d)],
  ['若手の前でも、ドアは開かない。', (t, d) => sMask(t + d, 2 * d)],
  ['37度9分で 店長だから と<br>来た店長の前でも。', sTencho379],
  ['学校なら、インフルは<br>発症した後5日、', (t, d) => sGakko(t, 2 * d)],
  ['かつ熱が下がって2日<br>は休む決まり。', (t, d) => sGakko(t + d, 2 * d)],
  ['店長は、同じ日数を、<br>店の決まりとして', (t, d) => sRule(t, 2 * d)],
  ['紙に書いて、裏口に貼る。', (t, d) => sRule(t + d, 2 * d)],
  ['結果：熱があっても<br>出勤が消えて、', (t, d) => sKekka(t, 3 * d)],
  ['店が失ったのは、<br>無理して来ていた1人で、', (t, d) => sKekka(t + d, 3 * d)],
  ['守ったのは、うつらずに<br>済んだ残りの全員だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['熱があっても来た は、<br>責任感じゃなく、', (t, d) => sKaikin(t, 4 * d)],
  ['休めない店のしわ寄せを、', (t, d) => sKaikin(t + d, 4 * d)],
  ['いちばん弱い人の体で払わせる、', (t, d) => sKaikin(t + 2 * d, 4 * d)],
  ['皆勤賞だったのかもしれない。', (t, d) => sKaikin(t + 3 * d, 4 * d)],
  ['熱があっても、<br>出勤したことある？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0782',
    v2: true,
    tt: 'main',
    hookLine: '38度2分の体温計を持ったバイトが店に入ろうとした瞬間、自動ドアがピタッと閉じたまま開かなくなる。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも日本から、熱があっても出勤 が消えたら？',
    titleHtml: 'もしも日本から、<br>熱があっても出勤<br>が消えたら？',
    mood: 'mystery', seed: 782, hits: [TP, P.at(9), P.at(14)], risers: [P.at(10)], impacts: [P.at(14, 0.3), P.at(15, 0.3), P.at(20, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.3), 'alarm'], [P.at(6, 0.3), 'bubble'], [P.at(9, 0.1), 'bubble'], [P.at(12, 0.1), 'poof'], [P.at(13, 1.0), 'poof']],
    narr: NARR,
    ask: '熱があっても、出勤したことある？',
    caption: 'もしも日本から、熱があっても出勤 が消えたら？\n\n代わりを見つけてから と言いかけた店長が、レジの前でひとり固まる。\nバイトたちの不満から。熱があっても、代わりを探してから休め。\n1日目。店長が、レジと揚げ物を、ひとりで行ったり来たり。\n3日目。店長が、急に休める人のリストを、自分で作る。\n1週間後。いつもなら3人にうつる熱が、1人で止まる。\nでも、ドアが開かなかったのは、バイトだけじゃなかった。\n迷惑かけたくない と、マスクで熱をかくして来た若手の前でも、ドアは開かない。\n37度9分で 店長だから と来た店長の前でも。\n学校なら、インフルは 発症した後5日、かつ熱が下がって2日 は休む決まり。\n店長は、同じ日数を、店の決まりとして紙に書いて、裏口に貼る。\n\n結果：熱があっても出勤が消えて、店が失ったのは、無理して来ていた1人で、守ったのは、うつらずに済んだ残りの全員だった。\n熱があっても来た は、責任感じゃなく、休めない店のしわ寄せを、いちばん弱い人の体で払わせる、皆勤賞だったのかもしれない。\n\n熱があっても、出勤したことある？ コメントで教えて。\n\n出典：学校保健安全法施行規則 第19条（学校の出席停止の期間の基準。インフルエンザは 発症した後5日を経過し、かつ、解熱した後2日（幼児は3日）を経過するまで）\n※登場する人物・店は架空です',
    hashtags: ['もしもラボ', 'もしも', 'インフルエンザ', 'バイト', '社会の消えたら'],
    endStats: [['学校のインフル（出席停止）', '発症後5日 かつ 解熱後2日', '学校保健安全法施行規則'], ['守ったのは', '残りの全員', ''], ['熱でも出勤 の正体', '皆勤賞', 'かもしれない']],
    sources: '出典：学校保健安全法施行規則 第19条<br>※人物・店は架空です',
  },
});
