import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeWoman, label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTrash, makeTable } from '../scenes/home.js';

// もしも 楽でいいよな と言った夫に、家事の請求書が来たら？（図星／男と女のもしも・台本 S153・作り直し 0706）
// 2026/11/30 ゆうと承認（投稿サーバーで ok）。plan/remake.md の18：0706 の冒頭を、言った本人（夫）が0秒で痛い目を見る形に作り直し
// ソファで 楽でいいよな と言った夫のおでこに請求書がバシッ → リモコンを持って固まる → 1枚目 財布・2枚目 ATM・3枚目 紙の芯
// 数字（一次資料で確認・2026/11/30。内閣府 経済社会総合研究所 2021musyou00.pdf の表）：無償労働の貨幣評価（2021年・機会費用法）
//  家事活動の1人あたり年間評価額：無業有配偶の女性 2,989千円（約299万円）、男性 604千円（約60万円）。約300万円は 298.9万円の丸め
// 請求書の金額は伏せ字（筋の中の描写）。実在の銀行・ATM・ロゴは出さない。妻は笑わない

const GOLD = '#ffd27a', RED = '#ff8a7a', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#e8dccc', ground: '#a8988a' }); hemi.intensity = 1.3;
const OTTO = makeSuit({ jacket: '#6a7a8a', tie: '#b23a3a' }); S.add(OTTO);
const sweatO = makeSweat(); OTTO.userData.head.add(sweatO);
const TSUMA = makeWoman({ shirt: '#d88a6a', hair: '#3a2620', pants: '#4a4f5e', scale: 0.97 }); S.add(TSUMA);
const APRON = box(0.42, 0.55, 0.04, mat('#f0e0c0')); APRON.position.set(0, 1.0, 0.16); TSUMA.add(APRON);
const KID = makeWoman({ shirt: '#f2c14e', hair: '#3a2620', pants: '#3a5a8a', scale: 0.6 }); S.add(KID);
const SCHOOLBAG = box(0.3, 0.32, 0.16, mat('#c8242c')); SCHOOLBAG.position.set(0, 1.15, -0.2); KID.add(SCHOOLBAG);
const REMOTE = box(0.06, 0.04, 0.2, mat('#1a1a1e')); REMOTE.position.set(0, -0.64, 0.08); OTTO.userData.arms[1].add(REMOTE);
const WALLET = box(0.22, 0.16, 0.08, mat('#5a3a22')); S.add(WALLET);
const CORE = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 14, 1, true), mat('#b08a5a', { side: THREE.DoubleSide })); CORE.rotation.z = Math.PI / 2; S.add(CORE);

// 請求書（canvas）。rows の行を順に書き、cross 本まで手書きの線で消す
const INVC = document.createElement('canvas'); INVC.width = 640; INVC.height = 860; const INVT = new THREE.CanvasTexture(INVC); INVT.colorSpace = THREE.SRGBColorSpace; let invKey = '';
const ROWS = ['朝ごはん', 'お弁当', '晩ごはん', '洗濯', '掃除', '子どもの送り迎え', 'トイレットペーパーの補充', 'ゴミ袋のセット'];
function drawInv(n, cross = 0) {
  const k = n + ':' + cross; if (k === invKey) return; invKey = k; const g = INVC.getContext('2d');
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 640, 860); g.fillStyle = '#c8242c'; g.fillRect(0, 0, 640, 120);
  g.fillStyle = '#fff'; g.font = '900 70px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('家事の請求書', 320, 62);
  g.textAlign = 'left';
  for (let i = 0; i < Math.min(n, ROWS.length); i++) {
    const y = 170 + i * 68; g.fillStyle = '#2a2e38'; g.font = '700 40px "Noto Sans CJK JP", sans-serif'; g.fillText(ROWS[i], 40, y); g.fillStyle = '#9aa0aa'; g.fillText('¥', 540, y);
    g.strokeStyle = '#d8d0c0'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, y + 30); g.lineTo(610, y + 30); g.stroke();
    if (i < cross) { g.strokeStyle = '#2a5ab0'; g.lineWidth = 7; g.beginPath(); g.moveTo(30, y + 4); for (let x = 30; x <= 600; x += 30) g.lineTo(x, y + 4 + Math.sin(x * 0.07 + i) * 4); g.stroke(); }
  }
  g.fillStyle = '#c8242c'; g.font = '900 64px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('合計 ¥ ???,???', 320, 790);
  INVT.needsUpdate = true;
}
const INV = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.61), new THREE.MeshBasicMaterial({ map: INVT, side: THREE.DoubleSide })); S.add(INV);

// ---------- A：居間（原点）：ソファとテレビ ----------
room({ x: 0, w: 9, d: 7, h: 3.0, wall: '#efe6d6', floor: '#b8a48a' });
const SOFA = new THREE.Group(); { const b = box(2.4, 0.42, 0.9, mat('#5a7a8a')); b.position.y = 0.21; SOFA.add(b); const bk = box(2.4, 0.62, 0.22, mat('#4a6a7a')); bk.position.set(0, 0.68, -0.38); SOFA.add(bk); for (const s of [-1, 1]) { const a = box(0.22, 0.55, 0.9, mat('#4a6a7a')); a.position.set(s * 1.2, 0.3, 0); SOFA.add(a); } } SOFA.position.set(0, 0, -1.9); S.add(SOFA);
const RUG = flat(3.2, 2.0, '#c8a070', 0, -0.9);
const PLANT = new THREE.Group(); { const p = box(0.3, 0.35, 0.3, mat('#8a5a3a')); p.position.y = 0.17; PLANT.add(p); const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), mat('#4a8a4a', { flatShading: true })); l.position.y = 0.65; PLANT.add(l); } PLANT.position.set(-2.4, 0, -2.8); S.add(PLANT);
const LAUNDRY = new THREE.Group(); { const b = box(0.55, 0.3, 0.38, mat('#d8c8a0')); LAUNDRY.add(b); ['#f4f4f2', '#7fa8d8', '#e88a9a'].forEach((c, i) => { const s = box(0.4, 0.06, 0.28, mat(c)); s.position.set(0, 0.17 + i * 0.05, 0); LAUNDRY.add(s); }); } S.add(LAUNDRY);
const bashi = label('バシッ', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.55 }); S.add(bashi);
const sparkA = makeSparkles(80, 0.05, 0xffffff); S.add(sparkA.points); sparkA.init([[0, 1.45, -1.6]], 0.5, 0.5);
const raku = label('専業主婦は 楽でいいよな', { w: 1100, size: 92, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.6 }); S.add(raku);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const yasumi = label('休みなし', { w: 512, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.75 }); S.add(yasumi);
const BLAB = ['1枚目', '2枚目', '3枚目'].map(s => { const l = label(s, { w: 512, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.6 }); S.add(l); return l; });
const usuku = label('みるみる 薄くなる', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.2 }); S.add(usuku);
const BILLS = []; for (let i = 0; i < 6; i++) { const b = box(0.2, 0.01, 0.1, mat('#c8d8b8')); S.add(b); BILLS.push(b); }

// ---------- B：ATM（x=60） ----------
const BX = 60;
room({ x: BX, w: 7, d: 6, h: 3.0, wall: '#dfe4ea', floor: '#9aa4ae' });
const ATMS = [-0.9, 0.9].map(dx => { const g = new THREE.Group(); const b = box(1.0, 1.45, 0.7, mat('#c8ced6')); b.position.y = 0.72; g.add(b); const sc = box(0.6, 0.4, 0.02, new THREE.MeshBasicMaterial({ color: '#4a9ad8' })); sc.position.set(0, 1.12, 0.36); sc.rotation.x = -0.3; g.add(sc); const sl = box(0.4, 0.04, 0.02, mat('#2a2e38')); sl.position.set(0, 0.78, 0.36); g.add(sl); g.position.set(BX + dx, 0, -2.6); S.add(g); return g; });
const ATMSIGN = label('ATM', { w: 384, size: 110, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.6 }); ATMSIGN.position.set(BX, 2.4, -2.8); S.add(ATMSIGN);
const hikidashi = label('お引き出し', { w: 640, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.9 }); S.add(hikidashi);

// ---------- C：トイレ（x=90） ----------
const CX = 90;
room({ x: CX, w: 3.2, d: 3.0, h: 2.8, wall: '#e8f0ee', floor: '#c8d0cc', left: true, right: true });
const TOILET = new THREE.Group(); { const b = box(0.42, 0.42, 0.55, mat('#fbfbf8')); b.position.set(0, 0.21, 0.05); TOILET.add(b); const tk = box(0.48, 0.55, 0.22, mat('#fbfbf8')); tk.position.set(0, 0.7, -0.25); TOILET.add(tk); const lid = box(0.44, 0.04, 0.5, mat('#eef0ee')); lid.position.set(0, 0.44, 0.07); TOILET.add(lid); } TOILET.position.set(CX - 0.6, 0, -1.2); S.add(TOILET);
const HOLDER = box(0.22, 0.06, 0.16, mat('#b8bec6')); HOLDER.position.set(CX + 0.45, 0.8, -1.42); S.add(HOLDER);
const shin = label('紙が ない', { w: 640, size: 100, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.8 }); S.add(shin);

// ---------- D：国の計算（x=120） ----------
const DX = 120;
flat(30, 20, '#3a3448', DX, -2);
const BACKD = box(16, 8, 0.2, mat('#2c2838')); BACKD.position.set(DX, 4, -6); S.add(BACKD);
const BC = [['専業主婦（妻）', '#e85a7a'], ['男性 1人あたり', '#5a9ae8']].map(([n, c]) => { const b = box(0.9, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 760, size: 84, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.95 }); S.add(l); const v = label('', { w: 640, size: 110, color: c, stroke: 14, strokeColor: '#1a1a22', sx: 0.95 }); v.material.depthTest = false; v.renderOrder = 9; S.add(v); return { b, l, v }; });
const naikaku = label('内閣府の推計（2021年）', { w: 1000, size: 84, color: '#2a1a00', bg: 'rgba(255,255,255,.95)', sx: 1.5 }); S.add(naikaku);

// ---------- E：ゴミ袋（x=180） ----------
const EX = 180;
room({ x: EX, w: 8, d: 6, h: 3.0, wall: '#f2ece0', floor: '#c9b8a0' });
const TRASH = makeTrash(); TRASH.position.set(EX + 0.6, 0, -1.6); S.add(TRASH);
const NEWBAG = box(0.6, 0.02, 0.6, mat('#dfe8ee')); S.add(NEWBAG);
const damatte = label('黙って セット', { w: 768, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 1.0 }); S.add(damatte);

// ---------- 結果・ひねり ----------
const harawazu = label('払わずに済ませていた 約300万円', { w: 1300, size: 84, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.85 }); S.add(harawazu);
const DESK = makeTable({ w: 1.4, d: 0.7, h: 0.72, color: '#c9a77a' }); DESK.position.set(-2.4, 0, -1.6); S.add(DESK);
const PILE = []; for (let i = 0; i < 5; i++) { const e = box(0.42, 0.02, 0.28, mat(['#f4ecd8', '#fffdf6', '#efe4cc'][i % 3])); S.add(e); PILE.push(e); }
const okurijou = label('送り状：楽でいいよな', { w: 1100, size: 90, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.55 }); S.add(okurijou);

const LABELS = [bashi, raku, katamaru, yasumi, ...BLAB, usuku, hikidashi, shin, naikaku, damatte, harawazu, okurijou, ...BC.flatMap(x => [x.l, x.v])];
function clearP(p) { p.userData.arms.forEach(a => a.rotation.set(0, 0, 0)); p.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); p.userData.head.rotation.set(0, 0, 0); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; }
function reset() {
  [OTTO, TSUMA, KID].forEach(clearP); LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatO.userData.set(0);
  INV.visible = false; INV.rotation.set(0, 0, 0); REMOTE.visible = true; WALLET.visible = false; CORE.visible = false; LAUNDRY.visible = false; BILLS.forEach(b => b.visible = false);
  BC.forEach(x => x.b.visible = false); NEWBAG.visible = false; TRASH.userData.open(0); PILE.forEach(e => e.visible = false);
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.3;
// ソファに座る夫（右手にリモコン）
function sofaOtto(arm = 0.9) { OTTO.visible = true; OTTO.position.set(0, 0.06, -1.75); poseSit(OTTO); OTTO.position.y += 0.06; OTTO.userData.arms[1].rotation.set(-arm, 0, 0.15); }
function wifeStand(x = 1.7, z = -1.2, ry = -0.7) { TSUMA.visible = true; TSUMA.position.set(x, 0, z); TSUMA.rotation.y = ry; TSUMA.userData.arms.forEach(a => a.rotation.set(-0.9, 0, 0)); TSUMA.updateMatrixWorld(); const v = new THREE.Vector3(0, 0.75, 0.42); TSUMA.localToWorld(v); LAUNDRY.visible = true; LAUNDRY.position.copy(v); LAUNDRY.rotation.y = ry; }
// おでこに貼りつく請求書（k=1 で顔の前にぴったり）
function foreheadInv(k, s = 0.34) { OTTO.updateMatrixWorld(); const h = new THREE.Vector3(); OTTO.userData.head.getWorldPosition(h); drawInv(8, 0); INV.visible = true; INV.position.set(lerp(h.x + 0.9, h.x, k), lerp(h.y + 1.2, h.y + 0.22, k), lerp(h.z + 0.6, h.z + 0.24, k)); INV.rotation.set(-0.1, 0, lerp(0.8, 0.06, k)); INV.scale.setScalar(s); }
function holdInv(p, s = 0.36, up = 1.25) { p.userData.arms.forEach((a, i) => a.rotation.set(-up, 0, i ? 0.25 : -0.25)); p.updateMatrixWorld(); const v = new THREE.Vector3(0, 1.2, 0.5); p.localToWorld(v); INV.visible = true; INV.position.copy(v); INV.rotation.set(-0.2, p.rotation.y, 0); INV.scale.setScalar(s); }
function sofaCam(u = 0) { look(lerp(0.2, 0.25, u), lerp(1.85, 1.8, u), lerp(4.0, 3.7, u), 0.25, 1.6, -1.5, 50); }
function shot0(t) { // 0秒＝サムネ：ソファで 楽でいいよな と言った夫のおでこに、家事 の請求書がバシッと貼りつく
  reset(); lift(0); sofaOtto(0.9); wifeStand(1.2, -1.7, -0.75);
  say(raku, t, -1, 0.25, 0.62, -0.7, 1.05);
  foreheadInv(easeOut(clamp((t - 0.05) / (TP - 0.05))));
  if (t > TP) { sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; say(bashi, t, TP, -0.55, 1.75, -1.4, 0.42); OTTO.userData.head.rotation.x = -0.12 * Math.max(0, 1 - (t - TP) * 4); }
  sofaCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // 請求書をはがした夫が、金額を見て、リモコンを持ったまま固まる
  reset(); lift(150); sofaOtto(0.9); const k = clamp(t / (d * 0.35));
  if (k < 1) foreheadInv(1 - 0.3 * k); else { OTTO.userData.arms[0].rotation.set(-1.3, 0, -0.2); OTTO.updateMatrixWorld(); const v = new THREE.Vector3(-0.15, 1.3, 0.45); OTTO.localToWorld(v); drawInv(8, 0); INV.visible = true; INV.position.copy(v); INV.rotation.set(-0.25, 0, 0.1); INV.scale.setScalar(0.34); OTTO.userData.head.rotation.x = 0.3; sweatO.userData.set(1, t); }
  if (t > d * 0.55) say(katamaru, t, d * 0.55, 0.75, 2.1, -1.6, 0.36);
  const u = ease(clamp(t / d)); look(lerp(0.6, 0.45, u), 1.55, lerp(2.4, 2.1, u), 0.0, 1.2, -1.7, 50);
  return S;
}
function sFuman(t, d) { // 妻たちの不満から。毎日休みなく動いているのに、楽でいいよな、と言われる
  reset(); lift(150); sofaOtto(0.9); const ph = t * 1.6; wifeStand(lerp(1.9, -1.9, (Math.sin(ph) + 1) / 2), -0.8, Math.cos(ph) > 0 ? -Math.PI / 2 : Math.PI / 2);
  TSUMA.userData.legs[0].rotation.x = Math.sin(t * 9) * 0.4; TSUMA.userData.legs[1].rotation.x = -Math.sin(t * 9) * 0.4;
  say(yasumi, t, 0.2, 0.8, 2.3, -1.6, 0.55); if (t > d * 0.45) say(raku, t, d * 0.45, -0.6, 2.35, -1.6, 1.2);
  sofaCam(0.5);
  return S;
}
function sSaifu(t, d) { // 1枚目。毎日3回のごはん。夫の財布が、みるみる薄くなる
  reset(); lift(150); sofaOtto(1.2); OTTO.userData.arms[1].rotation.set(-1.25, 0, 0.2); REMOTE.visible = false; OTTO.userData.head.rotation.x = 0.35;
  OTTO.updateMatrixWorld(); const v = new THREE.Vector3(0.32, 0.95, 0.62); OTTO.localToWorld(v); const k = clamp(t / (d * 0.8));
  WALLET.visible = true; WALLET.position.copy(v); WALLET.scale.set(1.4, 1.4, lerp(1.6, 0.12, ease(k)));
  BILLS.forEach((b, i) => { const u = clamp(k * 6 - i); b.visible = u > 0 && u < 1; b.position.set(v.x + u * 1.4, v.y + Math.sin(u * 3) * 0.5, v.z + u * 0.2); b.rotation.set(u * 4, u * 3, 0); });
  sweatO.userData.set(k, t); say(BLAB[0], t, 0.1, 0.15, 2.3, -1.9, 0.45); if (t > d * 0.4) say(usuku, t, d * 0.4, 0.75, 1.75, -1.3, 0.75);
  setHud('家事の請求書', '1枚目', 1);
  look(0.5, 1.45, 2.3, 0.15, 1.05, -1.5, 50);
  return S;
}
function sATM(t, d) { // 2枚目。洗濯と子どもの送り迎え。夫が、ATMの前に並ぶ
  reset(); lift(150); OTTO.visible = true; OTTO.position.set(BX + 0.9, 0, -1.7); OTTO.rotation.y = Math.PI + 0.2; REMOTE.visible = false; OTTO.userData.arms[1].rotation.set(-1.0, 0, 0); OTTO.userData.head.rotation.x = 0.15;
  KID.visible = true; KID.position.set(BX - 1.4, 0, -0.8); KID.rotation.y = 0.6; KID.userData.arms[1].rotation.set(-0.6, 0, 0);
  drawInv(6, 0); INV.visible = true; INV.position.set(BX - 0.4, 1.55, -1.2); INV.rotation.set(0, 0.25, 0.04); INV.scale.setScalar(0.62);
  say(BLAB[1], t, 0.1, BX - 0.4, 2.55, -1.2, 0.5); if (t > d * 0.45) say(hikidashi, t, d * 0.45, BX + 0.9, 2.35, -2.0, 0.8);
  setHud('家事の請求書', '2枚目', 1);
  const u = ease(clamp(t / d)); look(BX + lerp(0.2, 0.4, u), 1.7, lerp(3.4, 3.1, u), BX + 0.2, 1.3, -1.8, 50);
  return S;
}
function sShin(t, d) { // 3枚目。トイレットペーパーの補充。夫が、トイレで紙の芯を見つめる
  reset(); lift(150); OTTO.visible = true; OTTO.position.set(CX + 0.15, 0, -0.55); OTTO.rotation.y = 0.15; REMOTE.visible = false; OTTO.userData.arms[1].rotation.set(-1.5, 0, 0.35); OTTO.userData.head.rotation.x = 0.4;
  OTTO.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.05); OTTO.userData.arms[1].localToWorld(v); CORE.visible = true; CORE.position.copy(v); CORE.rotation.set(0, 0.2, Math.PI / 2); sweatO.userData.set(clamp(t / d), t);
  say(BLAB[2], t, 0.1, CX - 0.6, 2.15, -1.3, 0.45); if (t > d * 0.45) say(shin, t, d * 0.45, CX + 0.75, 2.15, -1.0, 0.55);
  setHud('家事の請求書', '3枚目', 1);
  look(CX + 0.9, 1.9, 2.9, CX - 0.05, 1.0, -1.0, 52);
  return S;
}
function sHontou(t, d) { // でも、全部で本当はいくらになるのか
  reset(); lift(150); sofaOtto(0.9); OTTO.userData.head.rotation.x = 0.3; holdInv(OTTO, 0.36, 1.1); OTTO.userData.arms[1].rotation.set(-1.1, 0, -0.25); REMOTE.visible = false;
  const u = ease(clamp(t / d)); look(lerp(0.3, 0.1, u), lerp(1.5, 1.35, u), lerp(1.4, 0.7, u), 0.05, 1.25, -1.2, 50);
  return S;
}
function barCam() { look(DX, 1.7, 8.2, DX, 1.5, 0, 50); }
function bars(k1, k2) { const hs = [2.4 * k1, 2.4 * (60.4 / 298.9) * k2]; BC.forEach((x, i) => { const h = Math.max(0.01, hs[i]); x.b.visible = true; x.b.scale.y = h; x.b.position.set(DX - 0.8 + i * 1.6, h / 2, 0); x.l.visible = true; x.l.position.set(DX - 0.8 + i * 1.6, 0.25, 0.7); x.l.userData.size(0.8); }); }
function sKuni(t, d) { // 国の計算では、専業主婦の家事は1年で約299万円分（2021年）
  reset(); lift(230); const k = easeOut(clamp((t - d * 0.3) / 1.2)); bars(k, 0); BC[1].b.visible = false; BC[1].l.visible = false;
  if (k > 0.05) { BC[0].v.visible = true; BC[0].v.userData.set('約' + Math.round(299 * k) + '万円'); BC[0].v.position.set(DX - 0.8, 2.4 * k + 0.35, 0.3); }
  naikaku.visible = true; naikaku.position.set(DX, 3.3, 0); naikaku.userData.size(1.3);
  setTop('家事の値段（無業の妻・1人1年・2021年）', '約' + Math.round(299 * k) + '万円', fade(t, d * 0.3, d, 0.25), RED); setHud('内閣府', '無償労働の貨幣評価', 1);
  barCam();
  return S;
}
function sDansei(t, d) { // 男性1人あたりの家事は、1年で約60万円分
  reset(); lift(230); const k = easeOut(clamp((t - 0.3) / 1.0)); bars(1, k);
  BC[0].v.visible = true; BC[0].v.userData.set('約299万円'); BC[0].v.position.set(DX - 0.8, 2.75, 0.3);
  if (k > 0.05) { BC[1].v.visible = true; BC[1].v.userData.set('約' + Math.round(60 * k) + '万円'); BC[1].v.position.set(DX + 0.8, 2.4 * (60.4 / 298.9) * k + 0.35, 0.3); }
  naikaku.visible = true; naikaku.position.set(DX, 3.3, 0); naikaku.userData.size(1.3);
  setTop('家事の値段（男性・1人1年・2021年）', '約' + Math.round(60 * k) + '万円', fade(t, 0.3, d, 0.25), BLUE); setHud('内閣府', '無償労働の貨幣評価', 1);
  barCam();
  return S;
}
function sGomi(t, d) { // 週末。夫が、黙ってゴミ袋を新しくセットする
  reset(); lift(150); OTTO.visible = true; OTTO.position.set(EX + 0.0, 0, -1.25); OTTO.rotation.y = 0.6; REMOTE.visible = false;
  OTTO.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0)); OTTO.rotation.x = 0.2; TRASH.userData.open(1); NEWBAG.visible = true; NEWBAG.position.set(EX + 0.6, lerp(1.3, 0.85, clamp((t - 0.3) / 0.8)), -1.6);
  if (t > d * 0.45) say(damatte, t, d * 0.45, EX + 0.3, 2.15, -1.4, 0.9);
  setHud('請求書のあと', '週末', 1);
  look(EX + 0.4, 1.8, 2.9, EX + 0.3, 1.1, -1.4, 50);
  return S;
}
function sGyou(t, d) { // 請求書の行が、1行ずつ、夫の字で消えていく
  reset(); lift(280); INV.visible = true; drawInv(8, Math.min(6, Math.floor(t / (d / 7)))); INV.position.set(EX, 1.7, -1.2); INV.scale.setScalar(1.15);
  look(EX, 1.7, 3.1, EX, 1.7, -1.2, 50);
  return S;
}
function sKekka(t, d) { // 結果：楽な人はいなかった。いたのは、約300万円分の仕事を、払わずに済ませていた人だった
  reset(); lift(150); sofaOtto(0.9); REMOTE.visible = false; OTTO.userData.head.rotation.x = 0.25; drawInv(8, 6); holdInv(OTTO, 0.34, 1.1); wifeStand(1.75, -1.2, -0.75);
  if (t > d * 0.55) say(harawazu, t, d * 0.55, 0.15, 2.5, -1.6, 1.6);
  setTop('結果', '約300万円', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(0.15, lerp(1.6, 1.8, u), lerp(3.4, 4.2, u), 0.15, 1.15, -1.5, 50);
  return S;
}
function sOkuri(t, d) { // 楽でいいよな は、感想じゃなく、自分の分の請求書を、妻の机に置いていくための、送り状だったのかもしれない
  reset(); lift(150); sofaOtto(0.9);
  const n = Math.min(5, Math.floor(t / (d / 6)) + 1); PILE.forEach((e, i) => { e.visible = i < n; e.position.set(-2.4 + (i % 2) * 0.05, 0.76 + i * 0.03, -1.6); e.rotation.y = (i % 3 - 1) * 0.15; });
  if (t > d * 0.3) say(okurijou, t, d * 0.3, -1.9, 1.75, -1.6, 1.2);
  look(-1.4, 1.6, 1.7, -2.0, 1.0, -1.6, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); sofaOtto(0.9); wifeStand(1.2, -1.7, -0.75); foreheadInv(1); OTTO.userData.head.rotation.x = 0; sofaCam(0); return S; }

const NARR = { '請求書': 'せいきゅうしょ', 'はがした': 'はがした', '夫': 'おっと', '金額': 'きんがく', '見て': 'みて', '持った': 'もった', '固まる': 'かたまる', '妻たち': 'つまたち', '不満': 'ふまん', '毎日': 'まいにち', '休みなく': 'やすみなく', '動いている': 'うごいている', '楽': 'らく', '言われる': 'いわれる', '1枚目': 'いちまいめ', '3回': 'さんかい', '財布': 'さいふ', '薄く': 'うすく', '2枚目': 'にまいめ', '洗濯': 'せんたく', '子ども': 'こども', '送り迎え': 'おくりむかえ', '前': 'まえ', '並ぶ': 'ならぶ', '3枚目': 'さんまいめ', '補充': 'ほじゅう', '紙の芯': 'かみのしん', '見つめる': 'みつめる', '全部': 'ぜんぶ', '本当は': 'ほんとうは', '国': 'くに', '計算': 'けいさん', '専業主婦': 'せんぎょうしゅふ', '家事': 'かじ', '1年': 'いちねん', '約299万円分': 'やくにひゃくきゅうじゅうきゅうまんえんぶん', '男性1人あたり': 'だんせいひとりあたり', '約60万円分': 'やくろくじゅうまんえんぶん', '週末': 'しゅうまつ', '黙って': 'だまって', 'ゴミ袋': 'ごみぶくろ', '新しく': 'あたらしく', '行': 'ぎょう', '1行ずつ': 'いちぎょうずつ', '字': 'じ', '消えていく': 'きえていく', '結果：': '結果、', '人': 'ひと', '約300万円分': 'やくさんびゃくまんえんぶん', '仕事': 'しごと', '払わずに': 'はらわずに', '済ませていた': 'すませていた', '感想': 'かんそう', '自分の分': 'じぶんのぶん', '妻の机': 'つまのつくえ', '置いていく': 'おいていく', '送り状': 'おくりじょう', '月': 'つき', '払う': 'はらう' };
const P = planTimes([
  ['請求書をはがした夫が、<br>金額を見て、', (t, d) => sKatamaru(t, 2 * d)],
  ['リモコンを持ったまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['妻たちの不満から。毎日<br>休みなく動いているのに、', (t, d) => sFuman(t, 2 * d)],
  ['楽でいいよな、と言われる。', (t, d) => sFuman(t + d, 2 * d)],
  ['1枚目。毎日3回のごはん。', (t, d) => sSaifu(t, 2 * d)],
  ['夫の財布が、<br>みるみる薄くなる。', (t, d) => sSaifu(t + d, 2 * d)],
  ['2枚目。洗濯と<br>子どもの送り迎え。', (t, d) => sATM(t, 2 * d)],
  ['夫が、ATMの前に並ぶ。', (t, d) => sATM(t + d, 2 * d)],
  ['3枚目。トイレットペーパーの<br>補充。', (t, d) => sShin(t, 2 * d)],
  ['夫が、トイレで<br>紙の芯を見つめる。', (t, d) => sShin(t + d, 2 * d)],
  ['でも、全部で本当は<br>いくらになるのか。', sHontou],
  ['国の計算では、<br>専業主婦の家事は', (t, d) => sKuni(t, 2 * d)],
  ['1年で約299万円分<br>（2021年）。', (t, d) => sKuni(t + d, 2 * d)],
  ['男性1人あたりの家事は、<br>1年で約60万円分。', sDansei],
  ['週末。夫が、黙って<br>ゴミ袋を新しくセットする。', sGomi],
  ['請求書の行が、1行ずつ、<br>夫の字で消えていく。', sGyou],
  ['結果：楽な人はいなかった。', (t, d) => sKekka(t, 3 * d)],
  ['いたのは、約300万円分の仕事を、', (t, d) => sKekka(t + d, 3 * d)],
  ['払わずに済ませていた<br>人だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['楽でいいよな は、感想じゃなく、<br>自分の分の請求書を、', (t, d) => sOkuri(t, 3 * d)],
  ['妻の机に置いていくための、', (t, d) => sOkuri(t + d, 3 * d)],
  ['送り状だったのかもしれない。', (t, d) => sOkuri(t + 2 * d, 3 * d)],
  ['家事、月いくらなら払う？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0752',
    v2: true,
    trial: true,
    remakeOf: '0706',
    tt: 'main',
    hookLine: 'ソファで 専業主婦は楽でいいよな と言った夫のおでこに、家事 の請求書がバシッと貼りつく。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも 楽でいいよな と言った夫に、家事の請求書が来たら？',
    titleHtml: 'もしも 楽でいいよな<br>と言った夫に、家事<br>の請求書が来たら？',
    mood: 'tension', seed: 752, hits: [TP, P.at(16), P.at(21)], risers: [P.at(10)], impacts: [P.at(12, 0.4), P.at(13, 1.0), P.at(17, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.3), 'bubble'], [P.at(6, 0.3), 'bubble'], [P.at(8, 0.3), 'bubble'], [P.at(14, 0.3), 'whoosh'], [P.at(21, 0.3), 'alarm']],
    narr: NARR,
    ask: '家事、月いくらなら払う？',
    caption: 'もしも 楽でいいよな と言った夫に、家事の請求書が来たら？\n\n請求書をはがした夫が、金額を見て、リモコンを持ったまま固まる。\n妻たちの不満から。毎日休みなく動いているのに、楽でいいよな、と言われる。\n1枚目。毎日3回のごはん。夫の財布が、みるみる薄くなる。\n2枚目。洗濯と子どもの送り迎え。夫が、ATMの前に並ぶ。\n3枚目。トイレットペーパーの補充。夫が、トイレで紙の芯を見つめる。\nでも、全部で本当はいくらになるのか。\n国の計算では、専業主婦の家事は1年で約299万円分（2021年）。\n男性1人あたりの家事は、1年で約60万円分。\n週末。夫が、黙ってゴミ袋を新しくセットする。\n請求書の行が、1行ずつ、夫の字で消えていく。\n\n結果：楽な人はいなかった。いたのは、約300万円分の仕事を、払わずに済ませていた人だった。\n楽でいいよな は、感想じゃなく、自分の分の請求書を、妻の机に置いていくための、送り状だったのかもしれない。\n\n家事、月いくらなら払う？ コメントで教えて。\n\n※登場する人物は架空です。金額は内閣府の推計（家事の時間を、働いたら得られた賃金で計算する方法）\n出典：内閣府 経済社会総合研究所「無償労働の貨幣評価」（2021年の値。家事活動の1人あたり年間評価額：無業有配偶の女性 298.9万円・男性 60.4万円）',
    hashtags: ['もしもラボ', 'もしも', '専業主婦', '家事', '夫婦'],
    endStats: [['専業主婦の家事', '約299万円／年', '内閣府の推計・2021年'], ['男性1人あたりの家事', '約60万円／年', '内閣府の推計・2021年'], ['楽でいいよな', '送り状', 'かもしれない']],
    sources: '出典：内閣府 経済社会総合研究所「無償労働の貨幣評価」（2021年の値）',
  },
});
