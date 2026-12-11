import * as THREE from 'three';
import { rng, clamp, lerp, ease, easeOut, fade, mat, box, poseWalk, comma } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { poseClear, makeSweat } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { makeWallet } from '../scenes/yokocho.js';

// もしも日本中の観光地が、地元の人だけ安くなったら？（台本 S215・C ネットの本音（京都の二重価格）・STRATEGY.md 00000）
// 2026/12/11 ゆうと承認（投稿サーバーで ok）。観光地の切符売り場の値札が、地元 と 観光客 の2つにパカッと割れる
//  → 地元のおばあちゃんがにっこり。隣の観光客の家族が、財布を持ったまま固まる。
// 数字（一次資料で確認・2026/12/11）：京都市の市バス運賃の条例改正案（2026/11/17 発表・現行230円→市民200円・市民以外360円・
//  2027年度中の導入を目指す・公共交通の二重価格は全国初。12/8 に市議会で可決。共同通信・熊本日日新聞ほか）、
//  姫路城 2026年3月1日から 市民1,000円・市民以外2,500円（18歳以上）、2026年3月の収入 約2億7,000万円（前年同期 約1億4,000万円）
//  （姫路市長の4月7日の定例会見。Business Insider Japan）。
//  線引きは 住んでいるか で、国籍や外国人の話にしない。政治の賛否は言わず、質問で見る人に聞く。実在のバス会社の色・お城の写真は使わない（架空の絵）

const GOLD = '#ffd27a', GREEN = '#9be86a', RED = '#ff7a6a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#b8d4ec', ground: '#b8b0a0' }); hemi.intensity = 1.3;
const BABA = makeWoman({ shirt: '#8a6a9a', pants: '#4a4a52', hair: '#d8d8d8', skin: '#f0cdb0' }); S.add(BABA);
const PAPA = makeMan({ shirt: '#e8a040', pants: '#3a3f4a', hair: '#2a2220' }); S.add(PAPA); const sweatP = makeSweat(); PAPA.userData.head.add(sweatP);
const MAMA = makeWoman({ shirt: '#5ab0c8', pants: '#3a3f4a', hair: '#6a4030' }); S.add(MAMA);
const KID = makeMan({ shirt: '#f2c14e', pants: '#3a5a8a', hair: '#1d1a19', scale: 0.62 }); S.add(KID);
const WALLET = makeWallet('#8a4a2a'); PAPA.userData.arms[1].add(WALLET); WALLET.position.set(0, -0.7, 0.08); WALLET.scale.setScalar(1.6);
const KISEI = makeMan({ shirt: '#4a6a8a', pants: '#2b3346', hair: '#1d1a19' }); S.add(KISEI); const sweatK = makeSweat(); KISEI.userData.head.add(sweatK);
const CASE = new THREE.Group(); { const b = box(0.4, 0.55, 0.22, mat('#c83a3a')); b.position.y = 0.33; CASE.add(b); const h = box(0.04, 0.3, 0.04, mat('#3a3a3a')); h.position.y = 0.75; CASE.add(h); } S.add(CASE);

// ---------- A：観光地の切符売り場（原点） ----------
const BOOTH = new THREE.Group(); { const b = box(3.0, 2.6, 1.6, mat('#e8dcc4')); b.position.y = 1.3; BOOTH.add(b); const r = box(3.4, 0.25, 2.0, mat('#5a3a2a')); r.position.y = 2.72; BOOTH.add(r); const w = box(1.0, 0.7, 0.05, new THREE.MeshBasicMaterial({ color: '#cfe4f4' })); w.position.set(0.7, 1.35, 0.82); BOOTH.add(w); const c = box(1.2, 0.08, 0.3, mat('#8a6a4a')); c.position.set(0.7, 1.0, 0.92); BOOTH.add(c); } BOOTH.position.set(0, 0, -2.6); S.add(BOOTH);
const PINE = []; { const r = rng(4); for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const tr = box(0.22, 1.4, 0.22, mat('#6a4a3a')); tr.position.y = 0.7; g.add(tr); const lf = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 7), mat('#3a7a4a')); lf.position.y = 2.0; g.add(lf); g.position.set([-3.2, 3.2, -4.4, 4.4][i], 0, -3.2 - r() * 0.8); S.add(g); PINE.push(g); } }
// 値札：1枚の 大人 1,500円 が、左右 地元 1,000円 / 観光客 2,500円 に割れる
const ONE = label('大人 1,500円', { w: 900, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.98)', sx: 1.4 }); S.add(ONE);
const JIMOTO = label('地元 1,000円', { w: 768, size: 110, color: '#fff', bg: 'rgba(60,150,90,.98)', sx: 1.15 }); S.add(JIMOTO);
const KANKO = label('観光客 2,500円', { w: 900, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.3 }); S.add(KANKO);
const sparkA = makeSparkles(140, 0.08, 0xfff2c0); S.add(sparkA.points); sparkA.init([[0, 2.9, -1.6]], 0.6, 0.6);
const paka = label('パカッ', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(paka);
const nikkori = label('にっこり', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.55 }); S.add(nikkori);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.3 }); S.add(katamaru);
const kaado = label('住所の分かるカード', { w: 1000, size: 90, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.15 }); S.add(kaado);
const takai = label('どこへ行っても 高い列', { w: 1000, size: 90, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.2 }); S.add(takai);
const jimotoNano = label('地元なのに…', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(jimotoNano);
const yasui = label('いちばん安い 旅行先', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(155,232,106,.98)', sx: 1.2 }); S.add(yasui);
const LINE_SIGN = [label('地元', { w: 384, size: 110, color: '#fff', bg: 'rgba(60,150,90,.98)', sx: 0.5 }), label('観光客', { w: 512, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.62 })]; LINE_SIGN.forEach(l => S.add(l));
const QUEUE = []; { const r = rng(8); for (let i = 0; i < 9; i++) { const p = r() < 0.5 ? makeMan({ shirt: ['#e8a040', '#5ab0c8', '#8ab08a', '#c87a9a'][i % 4], hair: ['#2a2220', '#6a4030', '#9a9a9a'][i % 3] }) : makeWoman({ shirt: ['#f29bbb', '#7a9ac0', '#c8a070', '#6ac4a0'][i % 4], hair: ['#3a2620', '#1d1a19', '#9a6a3a'][i % 3] }); p.userData.r = r(); S.add(p); QUEUE.push(p); } }

// ---------- B：バス停（x=120） ----------
const CX = 120;
flat(40, 6, '#7a7e86', CX, 0.6);
const BUS = new THREE.Group(); { const b = box(8.0, 2.6, 2.4, mat('#f4f4f0')); b.position.y = 1.6; BUS.add(b); const st = box(8.02, 0.35, 2.42, mat('#3a6ab2')); st.position.y = 0.75; BUS.add(st); for (let i = 0; i < 6; i++) { const w = box(1.0, 0.9, 0.05, new THREE.MeshBasicMaterial({ color: '#9fc6e8' })); w.position.set(-3.0 + i * 1.2, 2.0, 1.22); BUS.add(w); } for (const x of [-2.6, 2.6]) for (const z of [-1.1, 1.1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), mat('#222')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.45, z); BUS.add(wh); } } BUS.position.set(CX + 1.0, 0, -2.2); S.add(BUS);
const PACK = []; { const r = rng(11); for (let i = 0; i < 12; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(['#2a2220', '#6a4030', '#9a6a3a', '#1d1a19'][i % 4])); h.position.set(CX - 2.2 + (i % 6) * 1.2 + (r() - 0.5) * 0.3, 2.05 + (r() - 0.5) * 0.15, -1.0); S.add(h); PACK.push(h); } }
const STOP = new THREE.Group(); { const p = box(0.08, 2.2, 0.08, mat('#6a6e78')); p.position.y = 1.1; STOP.add(p); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 18), mat('#3a6ab2')); s.rotation.x = Math.PI / 2; s.position.y = 2.25; STOP.add(s); } STOP.position.set(CX - 3.4, 0, -0.4); S.add(STOP);
const manin = label('満員で 乗れない', { w: 900, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 1.05 }); S.add(manin);

// ---------- C：数字（x=240）。バスの運賃の板と、お城 ----------
const DX = 240;
flat(40, 24, '#2c3446', DX, -3); const BACKD = box(24, 12, 0.2, mat('#242a3a')); BACKD.position.set(DX, 6, -9); S.add(BACKD);
const stD = new THREE.PointLight(0xffffff, 18, 20, 1.1); stD.position.set(DX, 4, 4); S.add(stD);
const FARE = [label('今 230円', { w: 640, size: 110, color: '#fff', bg: 'rgba(110,116,128,.96)', sx: 0.85 }), label('市民 200円', { w: 640, size: 110, color: '#fff', bg: 'rgba(60,150,90,.98)', sx: 0.85 }), label('市民以外 360円', { w: 900, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.15 })]; FARE.forEach(l => S.add(l));
const zenkoku = label('公共交通で 全国初', { w: 1000, size: 96, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.25 }); S.add(zenkoku);
const CASTLE = new THREE.Group(); { const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.1, 1.0, 4, 1), mat('#8a8a86', { flatShading: true })); base.rotation.y = Math.PI / 4; base.position.y = 0.5; CASTLE.add(base); const tiers = [[2.2, 0.8], [1.7, 0.7], [1.25, 0.6]]; let y = 1.0; tiers.forEach(([w, h]) => { const wall = box(w, h, w * 0.8, mat('#f8f8f4')); wall.position.y = y + h / 2; CASTLE.add(wall); const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.82, 0.45, 4), mat('#4a5058', { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8; roof.position.y = y + h + 0.18; CASTLE.add(roof); y += h + 0.3; }); } CASTLE.position.set(DX, 0, -3.5); S.add(CASTLE);
const CBAR = [['去年の3月', 1.4, '#8a92a2'], ['今年の3月', 2.7, '#c8a030']].map(([n, v, c]) => { const b = box(0.9, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 640, size: 96, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.75 }); S.add(l); const t = label('約' + (v === 2.7 ? '2億7,000' : '1億4,000') + '万円', { w: 768, size: 96, color: '#fff', bg: v === 2.7 ? 'rgba(200,150,40,.98)' : 'rgba(110,116,128,.96)', sx: 0.95 }); S.add(t); return { b, l, t, v }; });
const CPRICE = [label('市民 1,000円', { w: 768, size: 100, color: '#fff', bg: 'rgba(60,150,90,.98)', sx: 1.0 }), label('市民以外 2,500円', { w: 900, size: 100, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.2 })]; CPRICE.forEach(l => S.add(l));
const bai = label('ほぼ 2倍', { w: 640, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.85 }); S.add(bai);

const PEOPLE = [BABA, PAPA, MAMA, KID, KISEI, ...QUEUE];
const LABELS = [ONE, JIMOTO, KANKO, paka, nikkori, katamaru, kaado, takai, jimotoNano, yasui, ...LINE_SIGN, manin, ...FARE, zenkoku, ...CBAR.flatMap(x => [x.l, x.t]), ...CPRICE, bai];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatP.userData.set(0); sweatK.userData.set(0); CASE.visible = false;
  CBAR.forEach(x => x.b.visible = false); PACK.forEach(h => h.visible = true);
  S.background.set('#b8d4ec'); S.fog.color.set('#b8d4ec'); hemi.intensity = 1.3; sun.intensity = 0.85;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
const TP = 0.35;
// 値札の割れ（k 0..1）
function split(t, k) { const Y = 2.4, Z = -1.55; if (k <= 0) { ONE.visible = true; ONE.position.set(0, Y, Z); ONE.userData.size(2.0); return; } if (k < 0.15) { ONE.visible = true; ONE.position.set(0, Y, Z); ONE.userData.size(2.0 * (1 - k / 0.15)); } const u = easeOut(clamp((k - 0.1) / 0.9)); JIMOTO.visible = KANKO.visible = true; JIMOTO.position.set(lerp(0, -1.0, u), Y + 0.15 * u, Z); KANKO.position.set(lerp(0, 1.0, u), Y - 0.15 * u, Z); JIMOTO.userData.size(1.35 * (0.3 + 0.7 * u)); KANKO.userData.size(1.6 * (0.3 + 0.7 * u)); }
function cast(happy = 0, froze = 0, t = 0) { stand(BABA, -0.9, -0.5, 0.25); BABA.userData.head.rotation.x = 0.0; if (happy) BABA.userData.arms[1].rotation.set(-0.6, 0, -0.3);
  stand(PAPA, 0.55, -0.45, -0.25); PAPA.userData.arms[1].rotation.set(-1.3, 0, 0); stand(MAMA, 1.25, -0.8, -0.4); stand(KID, 0.95, -0.1, -0.3); if (froze) { sweatP.userData.set(1, t); PAPA.userData.head.rotation.x = -0.15; } }
function boothCam(u = 0) { look(lerp(0.1, 0.0, u), 1.7, lerp(6.8, 6.4, u), 0.0, 2.5, -1.4, 50); }
function shot0(t) { // 0秒＝サムネ：観光地の切符売り場の値札が、地元 と 観光客 の2つにパカッと割れる
  reset(); lift(0); cast(0, 0, t); split(t, t < TP ? 0 : clamp((t - TP) / 0.35));
  if (t > TP) { sparkA.set(clamp((t - TP) / 0.9)); say(paka, t, TP + 0.1, 0.0, 3.05, -1.5, 0.5); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  boothCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sNikkori(t, d) { // 地元のおばあちゃんがにっこり。隣の観光客の家族が、財布を持ったまま固まる
  reset(); lift(120); cast(1, t > d * 0.5, t); split(t, 1);
  say(nikkori, t, 0.2, -0.9, 2.2, -0.4, 0.55); if (t > d * 0.5) say(katamaru, t, d * 0.5, 0.55, 2.2, -0.4, 0.3);
  look(0.1, 1.8, 5.4, 0.0, 1.6, -0.9, 50);
  return S;
}
function sBus(t, d) { // 地元の人の言い分から。毎朝のバスが観光客で満員で、乗れない
  reset(); lift(140); stand(BABA, CX - 2.1, 0.3, 0.5); BABA.userData.head.rotation.x = -0.1;
  BUS.position.x = CX + 1.0 + Math.max(0, (t - d * 0.6)) * 1.5;
  if (t > d * 0.35) say(manin, t, d * 0.35, CX - 0.6, 3.6, -1.0, 1.4);
  setHud('地元の人の言い分', '毎朝', 1);
  look(CX - 1.0, 2.2, 8.8, CX - 0.6, 1.7, -1.5, 50);
  return S;
}
function lines(t, d, { kankoMany = false } = {}) { // 左に地元の短い列、右に観光客の長い列
  const nL = 2, nR = kankoMany ? 7 : 4;
  QUEUE.forEach((p, i) => { if (i < nL) stand(p, -0.9, -0.9 + i * 0.75, Math.PI); else if (i < nL + nR) stand(p, 0.9, -0.9 + (i - nL) * 0.75, Math.PI); });
  say(LINE_SIGN[0], t, -1, -0.9, 2.5, -1.5, 0.5); say(LINE_SIGN[1], t, -1, 0.9, 2.5, -1.5, 0.62);
  JIMOTO.visible = KANKO.visible = true; JIMOTO.position.set(-0.85, 2.95, -1.55); KANKO.position.set(0.95, 2.95, -1.55); JIMOTO.userData.size(0.8); KANKO.userData.size(0.95);
}
function sDay1(t, d) { // 1日目。地元の人は、住所の分かるカードを見せて安い列へ
  reset(); lift(150); lines(t, d); stand(BABA, -0.9, lerp(1.4, 0.7, clamp(t / d)), Math.PI); poseWalk(BABA, t * 6, 0.6); BABA.userData.arms[1].rotation.set(-1.4, 0, 0);
  if (t > d * 0.3) say(kaado, t, d * 0.3, -0.6, 2.3, 0.7, 1.5);
  setHud('地元の人だけ安い', '1日目', 1);
  look(0.0, 3.8, 8.4, 0.0, 1.5, -0.6, 50);
  return S;
}
function sWeek1(t, d) { // 1週間後。観光客は、どこへ行っても高い列
  reset(); lift(150); lines(t, d, { kankoMany: true }); stand(PAPA, 0.9, 4.4, Math.PI); stand(MAMA, 1.5, 4.6, Math.PI); sweatP.userData.set(1, t);
  if (t > d * 0.3) say(takai, t, d * 0.3, 0.2, 2.3, 3.2, 1.0);
  setHud('地元の人だけ安い', '1週間後', 1);
  look(-1.8, 3.4, 8.6, 0.3, 1.2, 0.4, 50);
  return S;
}
function sHajimari(t, d) { // でも、これはもう、本当に始まりかけている
  reset(); lift(120); cast(0, 1, t); split(t, 1);
  const u = ease(clamp(t / d)); look(lerp(0.0, 0.0, u), 2.0, lerp(4.6, 6.0, u), 0.0, 1.8, -1.4, 50);
  return S;
}
function fareCam() { look(DX, 2.2, 6.4, DX, 2.1, 0, 50); }
function sKyoto(i, t, d) { // 0：京都市は、市バスを市民200円・市民以外360円にする案を出した（2026年11月） ／ 1：公共交通では全国で初めて。2027年度中に始める予定
  reset(); lift(170); S.background.set('#242a3a'); CASTLE.visible = false;
  say(FARE[0], t, i ? -1 : 0.1, DX, 2.95, 0, 1.2); if (i || t > d * 0.3) say(FARE[1], t, i ? -1 : d * 0.3, DX - 0.95, 2.1, 0, 1.15); if (i || t > d * 0.55) say(FARE[2], t, i ? -1 : d * 0.55, DX + 0.9, 1.4, 0, 1.5);
  if (i && t > 0.3) say(zenkoku, t, 0.3, DX, 3.75, 0.2, 1.6);
  if (!i) setTop('京都市の市バス（大人・均一区間）', '市民以外 360円', fade(t, d * 0.55, d, 0.25), RED); else setTop('2027年度中に', '始める予定', fade(t, 0.3, d, 0.25), GOLD);
  setHud('京都市の案', '2026年11月', 1);
  fareCam();
  return S;
}
function castleCam(u = 0) { look(DX + lerp(0.3, 0, u), 2.6, lerp(7.4, 6.8, u), DX, 2.0, -2.5, 50); }
function sHimeji(t, d) { // 姫路城は今年の3月から、市民1,000円・市民以外2,500円
  reset(); lift(170); S.background.set('#9ab8d8'); CASTLE.visible = true;
  say(CPRICE[0], t, 0.3, DX - 0.9, 3.9, -1.2, 1.4); if (t > d * 0.4) say(CPRICE[1], t, d * 0.4, DX + 0.8, 3.2, -1.0, 1.7);
  setHud('姫路城（18歳以上）', '2026年3月から', 1);
  castleCam(ease(clamp(t / d)));
  return S;
}
function cbars(t, both) { CBAR.forEach((x, j) => { if (!both && j === 1) return; const k = j === 0 ? 1 : easeOut(clamp((t - 0.2) / 1.0)); const h = Math.max(0.001, x.v * k); x.b.visible = true; x.b.scale.y = h; x.b.position.set(DX + (j ? 0.75 : -0.75), h / 2, 0.8); x.l.visible = true; x.l.position.set(DX + (j ? 0.75 : -0.75), 0.25, 1.3); x.l.userData.size(0.7); if (k > 0.95) { x.t.visible = true; x.t.position.set(DX + (j ? 0.75 : -0.75), h + 0.35, 1.0); x.t.userData.size(0.85); } }); }
function sShunyu(t, d) { // 3月の入場料の収入は、約2億7,000万円。前の年のほぼ2倍
  reset(); lift(330); S.background.set('#242a3a'); CASTLE.visible = false; cbars(t, true);
  if (t > d * 0.6) say(bai, t, d * 0.6, DX - 0.75, 2.3, 1.0, 0.8);
  setTop('姫路城 3月の収入', '約2億7,000万円', fade(t, 0.3, d, 0.25), GOLD); setHud('姫路市長の会見', '2026年4月', 1);
  look(DX, 1.9, 8.6, DX, 1.6, 0.8, 50);
  return S;
}
function sKisei(t, d) { // 年末。実家に帰った人が、地元なのに 観光客の値段 を払わされる
  reset(); lift(120); split(t, 1); stand(KISEI, 0.55, -0.5, -0.2); KISEI.userData.arms[1].rotation.set(-1.3, 0, 0); CASE.visible = true; CASE.position.set(1.05, 0, -0.3); stand(BABA, -0.9, -0.6, 0.6);
  if (t > d * 0.45) { say(jimotoNano, t, d * 0.45, 0.55, 2.3, -0.4, 0.8); sweatK.userData.set(1, t); }
  setHud('地元の人だけ安い', '年末', 1);
  look(0.3, 1.8, 4.2, 0.2, 1.55, -0.9, 50);
  return S;
}
function sKekka(t, d) { // 結果：地元の人だけ安くしたお城は、収入がほぼ2倍になった
  reset(); lift(330); S.background.set('#242a3a'); CASTLE.visible = false; cbars(10, true); say(bai, t, -1, DX - 0.75, 2.3, 1.0, 0.8);
  setTop('結果：地元の人だけ安くしたお城', '収入 ほぼ2倍', fade(t, 0.3, d, 0.25), GOLD); setHud('姫路城', '2026年3月', 1);
  look(DX, 1.9, 8.6, DX, 1.6, 0.8, 50);
  return S;
}
function sYasui(t, d) { // 住んでいる町が、いちばん安い旅行先になる時代が、もう始まっていた
  reset(); lift(120); cast(1, 0, t); split(t, 1); BABA.userData.arms[1].rotation.set(-0.6, 0, -0.3);
  if (t > d * 0.5) say(yasui, t, d * 0.5, -0.4, 2.85, -0.8, 1.1);
  boothCam(0.6);
  return S;
}
function sAsk(t) { reset(); lift(0); cast(1, 1, t); split(t, 1); boothCam(0.3); return S; }

const NARR = { '地元': 'じもと', '笑顔': 'えがお', '隣': 'となり', '観光客': 'かんこうきゃく', '家族': 'かぞく', '財布': 'さいふ', '持った': 'もった', '固まる': 'かたまる', '人': 'ひと', '言い分': 'いいぶん', '毎朝': 'まいあさ', '満員': 'まんいん', '乗れない': 'のれない', '1日目': 'いちにちめ', '住所': 'じゅうしょ', '分かる': 'わかる', '見せて': 'みせて', '安い': 'やすい', '列': 'れつ', '1週間後': 'いっしゅうかんご', '行っても': 'いっても', '高い': 'たかい', '本当に': 'ほんとうに', '始まり': 'はじまり', '京都市': 'きょうとし', '市バス': 'しバス', '市民200円': 'しみんにひゃくえん', '市民以外360円': 'しみんいがいさんびゃくろくじゅうえん', '案': 'あん', '出した': 'だした', '2026年11月': 'にせんにじゅうろくねんじゅういちがつ', '公共交通': 'こうきょうこうつう', '全国': 'ぜんこく', '初めて': 'はじめて', '2027年度中': 'にせんにじゅうななねんどちゅう', '予定': 'よてい', '姫路城': 'ひめじじょう', '今年': 'ことし', '3月': 'さんがつ', '市民1,000円': 'しみんせんえん', '市民以外2,500円': 'しみんいがいにせんごひゃくえん', '入場料': 'にゅうじょうりょう', '収入': 'しゅうにゅう', '約2億7,000万円': 'やくにおくななせんまんえん', '前の年': 'まえのとし', '2倍': 'にばい', '年末': 'ねんまつ', '実家': 'じっか', '帰った': 'かえった', '値段': 'ねだん', '払わされる': 'はらわされる', '結果：': '結果、', '安くした': 'やすくした', 'お城': 'おしろ', '住んでいる': 'すんでいる', '町': 'まち', '旅行先': 'りょこうさき', '時代': 'じだい', '賛成': 'さんせい', '反対': 'はんたい' };
const P = planTimes([
  ['地元のおばあちゃんがにっこり。', (t, d) => sNikkori(t, 3 * d)],
  ['隣の観光客の家族が、', (t, d) => sNikkori(t + d, 3 * d)],
  ['財布を持ったまま固まる。', (t, d) => sNikkori(t + 2 * d, 3 * d)],
  ['地元の人の言い分から。', (t, d) => sBus(t, 2 * d)],
  ['毎朝のバスが観光客で満員で、<br>乗れない。', (t, d) => sBus(t + d, 2 * d)],
  ['1日目。地元の人は、<br>住所の分かるカードを見せて', (t, d) => sDay1(t, 2 * d)],
  ['安い列へ。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。観光客は、<br>どこへ行っても高い列。', sWeek1],
  ['でも、これはもう、<br>本当に始まりかけている。', sHajimari],
  ['京都市は、市バスを市民200円・<br>市民以外360円にする案を出した', (t, d) => sKyoto(0, t, d)],
  ['（2026年11月）', (t, d) => sKyoto(0, t + 3, d + 3)],
  ['公共交通では全国で初めて。<br>2027年度中に始める予定。', (t, d) => sKyoto(1, t, d)],
  ['姫路城は今年の3月から、<br>市民1,000円・市民以外2,500円。', sHimeji],
  ['3月の入場料の収入は、<br>約2億7,000万円。', (t, d) => sShunyu(t, 2 * d)],
  ['前の年のほぼ2倍。', (t, d) => sShunyu(t + d, 2 * d)],
  ['年末。実家に帰った人が、', (t, d) => sKisei(t, 2 * d)],
  ['地元なのに 観光客の値段 を<br>払わされる。', (t, d) => sKisei(t + d, 2 * d)],
  ['結果：地元の人だけ安くした<br>お城は、', (t, d) => sKekka(t, 2 * d)],
  ['収入がほぼ2倍になった。', (t, d) => sKekka(t + d, 2 * d)],
  ['住んでいる町が、<br>いちばん安い旅行先になる', (t, d) => sYasui(t, 2 * d)],
  ['時代が、もう始まっていた。', (t, d) => sYasui(t + d, 2 * d)],
  ['地元の人だけ安い、<br>賛成？ 反対？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0803',
    v2: true,
    tt: 'main',
    hookLine: '観光地の切符売り場の値札が、地元 と 観光客 の2つにパカッと割れる。',
    series: 'お財布のもしも',
    hookType: 'H2',
    cat: 'お金・経済',
    title: 'もしも日本中の観光地が、地元の人だけ安くなったら？',
    titleHtml: 'もしも日本中の<br>観光地が、<br>地元の人だけ<br>安くなったら？',
    mood: 'mystery', seed: 803, hits: [TP, P.at(9, 0.5), P.at(17)], risers: [P.at(8)], impacts: [P.at(13, 1.2), P.at(14, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.2), 'bubble'], [P.at(4, 0.5), 'meter', 0.3], [P.at(7, 0.3), 'whoosh'], [P.at(16, 0.4), 'meter', 0.3]],
    narr: NARR,
    ask: '地元の人だけ安い、賛成？ 反対？',
    caption: 'もしも日本中の観光地が、地元の人だけ安くなったら？\n\n地元のおばあちゃんがにっこり。隣の観光客の家族が、財布を持ったまま固まる。\n地元の人の言い分から。毎朝のバスが観光客で満員で、乗れない。\n1日目。地元の人は、住所の分かるカードを見せて安い列へ。\n1週間後。観光客は、どこへ行っても高い列。\nでも、これはもう、本当に始まりかけている。\n京都市は、市バスを市民200円・市民以外360円にする案を出した（2026年11月）。\n公共交通では全国で初めて。2027年度中に始める予定。\n姫路城は今年の3月から、市民1,000円・市民以外2,500円。\n3月の入場料の収入は、約2億7,000万円。前の年のほぼ2倍。\n年末。実家に帰った人が、地元なのに 観光客の値段 を払わされる。\n\n結果：地元の人だけ安くしたお城は、収入がほぼ2倍になった。\n住んでいる町が、いちばん安い旅行先になる時代が、もう始まっていた。\n\n地元の人だけ安い、賛成？ 反対？ コメントで教えて。\n\n出典：京都市 市バス運賃の条例改正案（2026年11月発表・大人均一区間 現行230円→市民200円・市民以外360円・2027年度中の導入を目指す。12月8日に市議会で可決）、姫路城の入城料（2026年3月1日から 18歳以上 市民1,000円・市民以外2,500円）、姫路市長の定例会見（2026年4月7日。3月の収入 約2億7,000万円・前年同期 約1億4,000万円。Business Insider Japan）\n※登場する人物・お店・バス・お城の絵は架空です\n\n京都・姫路に行く予定の人、年末に帰省する人に送って',
    hashtags: ['もしもラボ', 'もしも', '二重価格', '観光', 'お財布のもしも'],
    endStats: [['京都市の市バス（案）', '市民200円・市民以外360円', '2027年度中に導入予定'], ['姫路城 3月の収入', '約2億7,000万円', '前の年のほぼ2倍'], ['住んでいる町 の正体', 'いちばん安い旅行先', 'になる時代']],
    sources: '出典：京都市 市バス運賃の条例改正案（2026年11月）<br>姫路市長の定例会見（2026年4月）<br>※人物・お店・お城の絵は架空です',
  },
});
