import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeWoman, makeMan, label, pop, makePhone } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit, makeSuit, makeDeskIsland } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeBed, makeTable } from '../scenes/home.js';

// もしも日本から、あやしい健康法が消えたら？（社会の消えたら・台本 S158）
// 2026/11/30 ゆうと承認（投稿サーバーで ok）。子どもに 薬は毒・この水で治る と根拠のない健康法を押しつける自然派ママ（家の中で強い側）と、売る会社が困る回。
// 後半で 会社で部下に高い水を勧める健康おじさん にも返す（女叩きの回。若い女性は笑われる側にしない）
// 数字は使わない（月曜・水曜・金曜 は筋の中の時間）。実在の商品・水・お守り・団体・人・ロゴは出さない（全部架空の 奇跡の水・波動のお守り）
// 具体的な病名・効く効かない の医学の話はしない（叩くのは 根拠のない健康法を子どもに押しつけるふるまい）。病気で苦しむ子どもの絵は出さない（せき・熱は軽く）。小児科も架空

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#efe6d6', ground: '#b8a48a' }); hemi.intensity = 1.3;
const MAMA = makeWoman({ shirt: '#c8d8a8', hair: '#6a4a32', pants: '#8a7a5a', skirt: true }); S.add(MAMA); // 自然派ママ
const sweatM = makeSweat(); MAMA.userData.head.add(sweatM);
const KID = makeMan({ shirt: '#f2c14e', hair: '#2a211c', scale: 0.6 }); S.add(KID);
const OJI = makeSuit({ old: true, bald: true, jacket: '#4a4f5e' }); S.add(OJI); const sweatO = makeSweat(); OJI.userData.head.add(sweatO);
const BUKA = makeSuit({ jacket: '#2e3442', tie: '#3a6ab2' }); S.add(BUKA);
const PAPA = makeMan({ shirt: '#4f6a8f', hair: '#1d1a19' }); S.add(PAPA);
// 奇跡の水のボトル
function makeBottle() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.42, 14), new THREE.MeshLambertMaterial({ color: '#8ad8f4', transparent: true, opacity: 0.85 })); b.position.y = 0.21; g.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.08, 10), mat('#d8b040')); c.position.y = 0.46; g.add(c); const l = box(0.185, 0.14, 0.185, mat('#f4e8a0')); l.position.y = 0.22; g.add(l); return g; }
const BOTTLE = makeBottle(); S.add(BOTTLE);
const SHELFB = []; for (let i = 0; i < 8; i++) { const b = makeBottle(); S.add(b); SHELFB.push(b); }
const AMULET = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16), mat('#b89ad8')); d.rotation.x = Math.PI / 2; AMULET.add(d); const s = box(0.01, 0.4, 0.01, mat('#4a3a2a')); s.position.y = 0.2; AMULET.add(s); } S.add(AMULET);
const THERMO = box(0.03, 0.14, 0.02, mat('#f4f4f2')); S.add(THERMO);

// ---------- A：家の居間（原点） ----------
room({ x: 0, w: 8, d: 6, h: 3.0, wall: '#efe6d6', floor: '#b8a48a' });
const SHELF = new THREE.Group(); { const back = box(2.2, 1.9, 0.1, mat('#d8c8a8')); back.position.set(0, 0.95, -0.22); SHELF.add(back); for (let r = 0; r < 3; r++) { const s = box(2.2, 0.05, 0.45, mat('#c8b490')); s.position.set(0, 0.35 + r * 0.6, 0); SHELF.add(s); } } SHELF.position.set(-1.6, 0, -2.6); S.add(SHELF);
const SOFA = new THREE.Group(); { const b = box(2.0, 0.42, 0.85, mat('#a88a6a')); b.position.y = 0.21; SOFA.add(b); const bk = box(2.0, 0.6, 0.2, mat('#987a5a')); bk.position.set(0, 0.65, -0.35); SOFA.add(bk); } SOFA.position.set(1.2, 0, -2.2); S.add(SOFA);
const KISEKI = label('奇跡の水', { w: 512, size: 100, color: '#2a1a00', bg: 'rgba(244,232,160,.98)', sx: 0.7 }); S.add(KISEKI);
const sparkA = makeSparkles(80, 0.05, 0xfff2c0); S.add(sparkA.points);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const karappo = label('空っぽ', { w: 512, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.6 }); S.add(karappo);
const kokoro = label('病院より先に 高い水', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(kokoro);
const kohon = label('こほん', { w: 384, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.42 }); S.add(kohon);
const hadou = label('波動のお守り', { w: 768, size: 96, color: '#fff', bg: 'rgba(140,110,190,.97)', sx: 0.8 }); S.add(hadou);
const PHONE = makePhone({ w: 0.9, h: 1.75, cw: 540, ch: 1050 }); S.add(PHONE.g);
function drawTL(k) { PHONE.draw('tl' + k, (g, W, H) => { g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a6ab2'; g.fillRect(0, 0, W, 110); g.fillStyle = '#fff'; g.font = '900 52px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('タイムライン', W / 2, 72);
  const posts = [['今日のお弁当', '#e8e8e4'], ['〇〇で治りました！', '#fbe0e0'], ['週末のキャンプ', '#e8e8e4'], ['〇〇で治りました！', '#fbe0e0']];
  let y = 140; posts.forEach(([s, c], i) => { if (c === '#fbe0e0' && k >= (i === 1 ? 1 : 2)) return; g.fillStyle = c; g.fillRect(30, y, W - 60, 190); g.fillStyle = '#2a2e38'; g.font = '700 44px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'left'; g.fillText(s, 60, y + 110); y += 220; }); }); }

// ---------- B：小児科の待合室（x=60） ----------
const BX = 60;
room({ x: BX, w: 8, d: 6, h: 3.0, wall: '#e8f2f0', floor: '#c8d8d4' });
const WBENCH = box(3.0, 0.08, 0.5, mat('#e8a07a')); WBENCH.position.set(BX, 0.45, -2.2); S.add(WBENCH);
const WBL = box(3.0, 0.45, 0.4, mat('#c8806a')); WBL.position.set(BX, 0.22, -2.2); S.add(WBL);
const CLINIC = label('もしも台こどもクリニック', { w: 1200, size: 84, color: '#fff', bg: 'rgba(90,170,150,.97)', sx: 2.0 }); CLINIC.position.set(BX, 2.35, -2.8); S.add(CLINIC);
const OTHERK = [makeWoman({ shirt: '#e8a0b8', hair: '#3a2620' }), makeMan({ shirt: '#6ac46a', hair: '#2a211c', scale: 0.55 })]; OTHERK.forEach(p => S.add(p));
const hajimete = label('初めての 小児科', { w: 768, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.9 }); S.add(hajimete);

// ---------- C：会社（x=90） ----------
const CX = 90;
room({ x: CX, w: 8, d: 6, h: 3.0, wall: '#e6e9ee', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(CX, 0, -1.4); S.add(DI);
const takaimizu = label('この水 1本どう？', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(takaimizu);
const hanashi = label('昼休みの話 なし', { w: 900, size: 96, color: '#fff', bg: 'rgba(110,116,128,.96)', sx: 1.0 }); S.add(hanashi);

// ---------- D：売っていた会社の電話（x=120） ----------
const DX = 120;
room({ x: DX, w: 8, d: 6, h: 3.0, wall: '#2c3040', floor: '#3a3e4a' });
const PHONES = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const b = box(0.4, 0.12, 0.3, mat('#e8e8e4')); g.add(b); const r = box(0.36, 0.08, 0.1, mat('#d8d8d4')); r.position.set(0, 0.09, -0.06); g.add(r); const l = box(0.06, 0.02, 0.06, new THREE.MeshBasicMaterial({ color: '#3a3a3a' })); l.position.set(0.12, 0.07, 0.08); g.add(l); g.position.set(DX - 1.6 + (i % 3) * 1.6, 0.78, -1.2 - Math.floor(i / 3) * 1.0); g.userData.lamp = l; S.add(g); PHONES.push(g); }
const DTAB = []; for (let r = 0; r < 2; r++) { const t = makeTable({ w: 4.6, d: 0.7, h: 0.72, color: '#5a5e6a' }); t.position.set(DX, 0, -1.2 - r * 1.0); S.add(t); DTAB.push(t); }
const naranai = label('鳴らない', { w: 512, size: 110, color: '#fff', bg: 'rgba(110,116,128,.96)', sx: 0.7 }); S.add(naranai);
const SIGN = label('奇跡の水 ご注文センター', { w: 1200, size: 84, color: '#2a1a00', bg: 'rgba(244,232,160,.98)', sx: 2.0 }); SIGN.position.set(DX, 2.3, -2.8); S.add(SIGN);

// ---------- E：週末の外食（x=150） ----------
const EX = 150;
room({ x: EX, w: 8, d: 6, h: 3.0, wall: '#8a6a4a', floor: '#6a5040' });
const RTABLE = makeTable({ w: 1.6, d: 0.9, h: 0.72, color: '#c9a77a' }); RTABLE.position.set(EX, 0, -1.4); S.add(RTABLE);
const PLATES = []; for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.04, 16), mat('#f4f0e8')); S.add(p); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), mat(['#e8782a', '#c8a040', '#d84a3a'][i], { flatShading: true })); S.add(f); PLATES.push([p, f]); }
const rest = new THREE.PointLight(0xffd8a8, 10, 8, 1.2); rest.position.set(EX, 2.6, -0.6); S.add(rest);
const gaishoku = label('浮いたお金で 外食', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.05 }); S.add(gaishoku);

// ---------- F：子ども部屋（x=180） ----------
const FX = 180;
room({ x: FX, w: 6, d: 5, h: 3.0, wall: '#e8eef4', floor: '#b8966a' });
const BED = makeBed({ blanket: '#7ab0e0' }); BED.position.set(FX, 0, -1.2); BED.userData.blanket.position.y = 0.82; BED.userData.blanket.position.z = 0.4; S.add(BED);
const KUSURI = box(0.2, 0.02, 0.14, mat('#f4f4f2')); S.add(KUSURI);
const futsuu = label('ふつうに 薬をもらって寝る', { w: 1100, size: 88, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.3 }); S.add(futsuu);

// ---------- 結果・ひねり ----------
const mamorareta = label('守られたのは 子どもの体', { w: 1100, size: 90, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.25 }); S.add(mamorareta);
const SAFE = new THREE.Group(); { const b = box(0.9, 0.9, 0.7, mat('#5a6070')); b.position.y = 0.45; SAFE.add(b); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), mat('#c8ccd4')); d.rotation.x = Math.PI / 2; d.position.set(0.18, 0.5, 0.36); SAFE.add(d); const h = box(0.06, 0.24, 0.05, mat('#c8ccd4')); h.position.set(-0.25, 0.5, 0.37); SAFE.add(h); } S.add(SAFE);
const fuan = label('不安', { w: 384, size: 120, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.45 }); S.add(fuan);
const kashikinko = label('貸金庫', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.65 }); S.add(kashikinko);
const COINS = []; for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), mat('#e8c040')); c.rotation.x = Math.PI / 2; S.add(c); COINS.push(c); }

const LABELS = [KISEKI, katamaru, karappo, kokoro, kohon, hadou, hajimete, takaimizu, hanashi, naranai, gaishoku, futsuu, mamorareta, fuan, kashikinko];
const PEOPLE = [MAMA, KID, OJI, BUKA, PAPA, ...OTHERK];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); sweatO.userData.set(0);
  BOTTLE.visible = false; SHELFB.forEach(b => b.visible = false); AMULET.visible = false; THERMO.visible = false; PHONE.g.visible = false; KUSURI.visible = false; SAFE.visible = false; COINS.forEach(c => c.visible = false); PLATES.forEach(([p, f]) => { p.visible = f.visible = false; });
  PHONES.forEach(p => { p.rotation.z = 0; p.userData.lamp.material.color.set('#3a3a3a'); }); S.background.set('#efe6d6');
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.3;
function shelfFull(n = 8) { SHELFB.forEach((b, i) => { b.visible = i < n; b.position.set(-2.4 + (i % 4) * 0.5, 0.38 + Math.floor(i / 4) * 0.6, -2.55); }); }
// 子どもはソファに座って、ママが熱をはかる
function kidSofa(cough = 0, t = 0) { KID.visible = true; KID.position.set(0.9, 0.06, -2.05); poseSit(KID); KID.position.y += 0.2; KID.userData.head.rotation.x = cough * Math.max(0, Math.sin(t * 8)) * 0.25; }
function mamaThermo(bottle = true) {
  MAMA.visible = true; MAMA.position.set(0.0, 0, -1.4); MAMA.rotation.y = 0.9; MAMA.userData.arms[1].rotation.set(-1.2, 0, 0.2); MAMA.userData.arms[0].rotation.set(-1.0, 0, -0.1);
  MAMA.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.08); MAMA.userData.arms[0].localToWorld(v); const w = new THREE.Vector3(0, -0.66, 0.1); MAMA.userData.arms[1].localToWorld(w);
  THERMO.visible = true; THERMO.position.copy(w);
  if (bottle) { BOTTLE.visible = true; BOTTLE.position.copy(v); BOTTLE.position.y -= 0.25; }
  return v;
}
function homeCam(u = 0) { look(lerp(0.5, 0.45, u), lerp(2.1, 2.05, u), lerp(3.0, 2.8, u), 0.2, 1.75, -1.6, 50); }
function shot0(t) { // 0秒＝サムネ：子どもの熱をはかる母親の手から、奇跡の水 のボトルがパッと消える
  reset(); lift(0); shelfFull(); kidSofa(1, t); const v = mamaThermo(t < TP);
  if (t < TP) say(KISEKI, t, -1, v.x, v.y + 0.35, v.z + 0.1, 0.5);
  else { sparkA.init([[v.x, v.y, v.z]], 0.4, 0.4); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  homeCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // 棚を探した自然派ママが、空っぽの棚の前で固まる
  reset(); lift(150); kidSofa(0.5, t); MAMA.visible = true; MAMA.position.set(-1.6, 0, -1.6); MAMA.rotation.y = Math.PI; MAMA.userData.arms[1].rotation.set(-1.5, 0, 0); sweatM.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.4) { MAMA.rotation.y = Math.PI - 0.6 * clamp((t - d * 0.4) * 2); say(karappo, t, d * 0.4, -1.6, 2.2, -2.4, 0.5); }
  look(-0.3, 1.8, 1.7, -1.7, 1.1, -2.5, 52);
  return S;
}
function sKokoro(t, d) { // 子どもたちの心の声から。せきが出ても、病院より先に、高い水
  reset(); lift(150); shelfFull(); kidSofa(1, t); mamaThermo(true); KID.userData.head.rotation.y = -0.3;
  say(kohon, t, 0.2, 1.4, 1.65, -2.0, 0.38); if (t > d * 0.4) say(kokoro, t, d * 0.4, 0.6, 2.15, -1.8, 0.9);
  look(0.6, 1.7, 2.6, 0.5, 1.15, -1.8, 50);
  return S;
}
function sGetsu(t, d) { // 月曜。首にかける 波動のお守り が、棚から消える
  reset(); lift(150); AMULET.visible = t < d * 0.45; AMULET.position.set(-1.6, 1.35, -2.5);
  if (t < d * 0.45) say(hadou, t, 0.2, -1.6, 1.8, -2.4, 0.55); else { sparkA.init([[-1.6, 1.35, -2.5]], 0.3, 0.3); sparkA.set(clamp((t - d * 0.45) / 0.7)); }
  setHud('あやしい健康法のない家', '月曜', 1);
  look(-1.3, 1.55, 0.7, -1.6, 1.2, -2.5, 50);
  return S;
}
function sSui(t, d) { // 水曜。〇〇で治りました の投稿が、タイムラインから消える
  reset(); lift(0); PHONE.g.visible = true; PHONE.g.scale.setScalar(0.72); PHONE.g.position.set(0, 1.4, -1.0); PHONE.g.rotation.set(0, 0, 0); drawTL(t > d * 0.35 ? (t > d * 0.6 ? 2 : 1) : 0);
  setHud('あやしい健康法のない家', '水曜', 1);
  look(0, 1.3, 1.6, 0, 1.12, -1.0, 50);
  return S;
}
function sKin(t, d) { // 金曜。母親が、初めて子どもを連れて小児科に並ぶ
  reset(); lift(150); MAMA.visible = true; MAMA.position.set(BX - 0.4, 0.06, -2.4); poseSit(MAMA); MAMA.position.y = 0.06 + 0.0; KID.visible = true; KID.position.set(BX + 0.2, 0.06, -2.35); poseSit(KID); KID.position.y = 0.2;
  OTHERK.forEach((p, i) => { p.visible = true; p.position.set(BX + 0.9 + i * 0.5, 0.06, -2.4); poseSit(p); p.position.y = i ? 0.2 : 0.06; });
  if (t > d * 0.35) say(hajimete, t, d * 0.35, BX - 0.1, 1.95, -2.0, 0.8);
  setHud('あやしい健康法のない家', '金曜', 1);
  look(BX + 0.2, 1.7, 2.3, BX + 0.2, 1.15, -2.3, 50);
  return S;
}
function sDemo(t, d) { // でも、困ったのは、ママだけじゃなかった
  reset(); lift(150); const se = DI.userData.seats; OJI.visible = true; OJI.position.set(CX + se[0].x, 0, -1.4 + se[0].z); OJI.rotation.y = se[0].ry; poseSit(OJI); sweatO.userData.set(clamp(t / d), t);
  BUKA.visible = true; BUKA.position.set(CX + se[2].x, 0, -1.4 + se[2].z); BUKA.rotation.y = se[2].ry; poseSit(BUKA);
  const u = ease(clamp(t / d)); look(CX + lerp(1.8, 0.4, u), lerp(2.4, 1.7, u), lerp(3.4, 1.6, u), CX + se[0].x, 1.1, -1.4 + se[0].z, 50);
  return S;
}
function sOji(t, d) { // 会社で部下に高い水を勧めていた健康おじさんも、昼休みの話をなくす
  reset(); lift(150); const se = DI.userData.seats; OJI.visible = true; OJI.position.set(CX - 0.4, 0, -0.3); OJI.rotation.y = 0.5;
  BUKA.visible = true; BUKA.position.set(CX + 0.6, 0, -0.5); BUKA.rotation.y = -0.6;
  const k = t > d * 0.5;
  if (!k) { OJI.userData.arms[1].rotation.set(-1.3, 0, 0); OJI.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); OJI.userData.arms[1].localToWorld(v); BOTTLE.visible = true; BOTTLE.position.copy(v); BOTTLE.position.y -= 0.2; say(takaimizu, t, 0.2, CX - 0.2, 2.2, -0.4, 0.85); }
  else { sparkA.init([[CX - 0.1, 1.0, 0.2]], 0.3, 0.3); sparkA.set(clamp((t - d * 0.5) / 0.6)); sweatO.userData.set(1, t); OJI.userData.head.rotation.x = 0.3; say(hanashi, t, d * 0.55, CX - 0.2, 2.2, -0.4, 0.85); }
  look(CX + 0.2, 1.7, 3.0, CX + 0.1, 1.3, -0.4, 50);
  return S;
}
function sDenwa(t, d) { // 売っていた会社の電話は、鳴らなくなる
  reset(); lift(150); S.background.set('#2c3040'); const ring = t < d * 0.35;
  PHONES.forEach((p, i) => { if (ring) { p.rotation.z = Math.sin(t * 40 + i) * 0.08; p.userData.lamp.material.color.set(Math.sin(t * 12 + i) > 0 ? '#ff4a3a' : '#3a3a3a'); } });
  if (!ring) say(naranai, t, d * 0.4, DX, 1.45, -1.0, 0.55);
  look(DX + 0.2, 1.7, 0.9, DX, 0.85, -1.6, 50);
  return S;
}
function sGaishoku(t, d) { // 浮いたお金で、家族は週末に外食へ
  reset(); lift(150); S.background.set('#3a2a20');
  [[MAMA, -0.55, -2.05, 0], [KID, 0.05, -2.05, 0], [PAPA, 0.65, -2.05, 0]].forEach(([p, x, z, ry]) => { p.visible = true; p.position.set(EX + x, 0.06, z); p.rotation.y = ry; poseSit(p); p.position.y = p === KID ? 0.26 : 0.06; p.userData.arms.forEach(a => a.rotation.set(-1.0 + Math.sin(t * 5 + x * 3) * 0.15, 0, 0)); });
  PLATES.forEach(([p, f], i) => { p.visible = f.visible = true; p.position.set(EX - 0.55 + i * 0.6, 0.77, -1.45); f.position.set(EX - 0.55 + i * 0.6, 0.83, -1.45); });
  if (t > d * 0.3) say(gaishoku, t, d * 0.3, EX, 2.05, -1.8, 0.95);
  setHud('週末', '家族で外食', 1);
  look(EX + 0.1, 1.7, 2.3, EX + 0.05, 1.1, -1.8, 50);
  return S;
}
function sNeru(t, d) { // 子どもは、せきが出たら、ふつうに薬をもらって寝る
  reset(); lift(150); KID.visible = true; KID.position.set(FX, 0.88, -0.6); KID.rotation.set(-Math.PI / 2, 0, 0); KID.userData.head.rotation.x = -0.3;
  KUSURI.visible = true; KUSURI.position.set(FX + 1.1, 0.58, -2.0);
  const NIGHT2 = 0; if (t > d * 0.35) say(futsuu, t, d * 0.35, FX, 1.75, -1.4, 1.1);
  look(FX + 0.9, 2.1, 1.8, FX + 0.1, 0.8, -1.4, 50);
  return S;
}
function sKekka(t, d) { // 結果：あやしい健康法が消えて、守られたのは、母親の信念じゃなく、何も言えなかった子どもの体だった
  reset(); lift(150); KID.visible = true; KID.position.set(0.6 + Math.sin(t * 2) * 0.6, Math.abs(Math.sin(t * 6)) * 0.12, -1.4); KID.rotation.y = Math.cos(t * 2) > 0 ? Math.PI / 2 : -Math.PI / 2; poseWalk(KID, t * 8, 1);
  MAMA.visible = true; MAMA.position.set(-0.8, 0, -1.8); MAMA.rotation.y = 0.5;
  if (t > d * 0.6) say(mamorareta, t, d * 0.6, 0.1, 2.2, -1.6, 1.1);
  setTop('結果', '子どもの体', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(0.2, lerp(1.7, 1.9, u), lerp(3.2, 4.0, u), 0.0, 1.1, -1.6, 50);
  return S;
}
function sKinko(t, d) { // あやしい健康法は、愛情じゃなく、不安を、高いお金で一時的に預かってもらう、貸金庫だったのかもしれない
  reset(); lift(150); SAFE.visible = true; SAFE.position.set(-0.6, 0, -2.0); MAMA.visible = true; MAMA.position.set(0.35, 0, -1.6); MAMA.rotation.y = -0.9; MAMA.userData.arms[1].rotation.set(-1.2, 0, 0);
  const k = clamp((t - d * 0.2) / (d * 0.35)); say(fuan, t, 0.2, lerp(0.3, -0.6, ease(k)), lerp(1.6, 0.6, ease(k)), lerp(-1.2, -1.9, ease(k)), 0.4 * (1 - 0.6 * k));
  COINS.forEach((c, i) => { const u = clamp((t - d * 0.3 - i * 0.15) / 0.5); c.visible = u > 0 && u < 1; c.position.set(lerp(0.3, -0.6, u), lerp(1.2, 0.95, u) + Math.sin(u * 3) * 0.3, lerp(-1.2, -1.9, u)); });
  if (t > d * 0.6) say(kashikinko, t, d * 0.6, -0.6, 1.5, -1.8, 0.55);
  look(0.1, 1.55, 2.4, -0.1, 1.0, -1.8, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); shelfFull(); kidSofa(1, t); const v = mamaThermo(true); say(KISEKI, t, -1, v.x, v.y + 0.35, v.z + 0.1, 0.5); homeCam(0); return S; }

const NARR = { '棚': 'たな', '探した': 'さがした', '自然派': 'しぜんは', '空っぽ': 'からっぽ', '前': 'まえ', '固まる': 'かたまる', '子どもたち': 'こどもたち', '心の声': 'こころのこえ', '出ても': 'でても', '病院': 'びょういん', '先に': 'さきに', '高い水': 'たかいみず', '月曜': 'げつよう', '首': 'くび', '波動': 'はどう', 'お守り': 'おまもり', '消える': 'きえる', '水曜': 'すいよう', '〇〇': 'なになに', '治りました': 'なおりました', '投稿': 'とうこう', '金曜': 'きんよう', '母親': 'ははおや', '初めて': 'はじめて', '子ども': 'こども', '連れて': 'つれて', '小児科': 'しょうにか', '並ぶ': 'ならぶ', '困った': 'こまった', '会社': 'かいしゃ', '部下': 'ぶか', '勧めていた': 'すすめていた', '健康': 'けんこう', '昼休み': 'ひるやすみ', '話': 'はなし', '売っていた': 'うっていた', '電話': 'でんわ', '鳴らなく': 'ならなく', '浮いた': 'ういた', '家族': 'かぞく', '週末': 'しゅうまつ', '外食': 'がいしょく', '薬': 'くすり', '寝る': 'ねる', '結果：': '結果、', '健康法': 'けんこうほう', '消えて': 'きえて', '守られた': 'まもられた', '信念': 'しんねん', '何も': 'なにも', '言えなかった': 'いえなかった', '体': 'からだ', '愛情': 'あいじょう', '不安': 'ふあん', '一時的': 'いちじてき', '預かって': 'あずかって', '貸金庫': 'かしきんこ', '人': 'ひと' };
const P = planTimes([
  ['棚を探した自然派ママが、', (t, d) => sKatamaru(t, 2 * d)],
  ['空っぽの棚の前で固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['子どもたちの心の声から。<br>せきが出ても、', (t, d) => sKokoro(t, 2 * d)],
  ['病院より先に、高い水。', (t, d) => sKokoro(t + d, 2 * d)],
  ['月曜。首にかける 波動の<br>お守り が、棚から消える。', sGetsu],
  ['水曜。〇〇で治りました の<br>投稿が、', (t, d) => sSui(t, 2 * d)],
  ['タイムラインから消える。', (t, d) => sSui(t + d, 2 * d)],
  ['金曜。母親が、初めて子どもを<br>連れて小児科に並ぶ。', sKin],
  ['でも、困ったのは、<br>ママだけじゃなかった。', sDemo],
  ['会社で部下に高い水を<br>勧めていた健康おじさんも、', (t, d) => sOji(t, 2 * d)],
  ['昼休みの話をなくす。', (t, d) => sOji(t + d, 2 * d)],
  ['売っていた会社の電話は、<br>鳴らなくなる。', sDenwa],
  ['浮いたお金で、家族は<br>週末に外食へ。', sGaishoku],
  ['子どもは、せきが出たら、<br>ふつうに薬をもらって寝る。', sNeru],
  ['結果：あやしい健康法が消えて、<br>守られたのは、', (t, d) => sKekka(t, 3 * d)],
  ['母親の信念じゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['何も言えなかった<br>子どもの体だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['あやしい健康法は、<br>愛情じゃなく、不安を、', (t, d) => sKinko(t, 3 * d)],
  ['高いお金で一時的に<br>預かってもらう、', (t, d) => sKinko(t + d, 3 * d)],
  ['貸金庫だったのかもしれない。', (t, d) => sKinko(t + 2 * d, 3 * d)],
  ['まわりに、あやしい健康法に<br>ハマった人いる？', sAsk],
], { shot0, endCard, start: 2.9, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0758',
    v2: true,
    tt: 'main',
    hookLine: '子どもの熱をはかる母親の手から、奇跡の水 のボトルがパッと消える。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '日本の社会・人口・仕事',
    title: 'もしも日本から、あやしい健康法が消えたら？',
    titleHtml: 'もしも日本から、<br>あやしい健康法が<br>消えたら？',
    mood: 'mystery', seed: 758, hits: [TP, P.at(14), P.at(19)], risers: [P.at(8)], impacts: [P.at(10, 0.1), P.at(16, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 1.0), 'poof'], [P.at(5, 0.8), 'poof'], [P.at(7, 0.3), 'bubble'], [P.at(10, 0.1), 'poof'], [P.at(11, 0.1), 'alarm']],
    narr: NARR,
    ask: 'まわりに、あやしい健康法にハマった人いる？',
    caption: 'もしも日本から、あやしい健康法が消えたら？\n\n棚を探した自然派ママが、空っぽの棚の前で固まる。\n子どもたちの心の声から。せきが出ても、病院より先に、高い水。\n月曜。首にかける 波動のお守り が、棚から消える。\n水曜。〇〇で治りました の投稿が、タイムラインから消える。\n金曜。母親が、初めて子どもを連れて小児科に並ぶ。\nでも、困ったのは、ママだけじゃなかった。\n会社で部下に高い水を勧めていた健康おじさんも、昼休みの話をなくす。\n売っていた会社の電話は、鳴らなくなる。\n浮いたお金で、家族は週末に外食へ。\n子どもは、せきが出たら、ふつうに薬をもらって寝る。\n\n結果：あやしい健康法が消えて、守られたのは、母親の信念じゃなく、何も言えなかった子どもの体だった。\nあやしい健康法は、愛情じゃなく、不安を、高いお金で一時的に預かってもらう、貸金庫だったのかもしれない。\n\nまわりに、あやしい健康法にハマった人いる？ コメントで教えて。\n\n※登場する人物・商品・クリニックは架空です。体調が心配なときは医療機関に相談を',
    hashtags: ['もしもラボ', 'もしも', '健康法', '自然派', '子育て'],
    endStats: [['守られたのは', '子どもの体', 'もしもの結果'], ['浮いたお金', '週末の外食', 'もしもの結果'], ['あやしい健康法の正体', '貸金庫', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
