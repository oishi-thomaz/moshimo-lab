import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, comma } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { label, pop, makePhone } from '../satire-kit.js';
import { makeSuit, makeSweat, poseClear, poseSit, makeDeskIsland } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeZashiki, sitZ } from '../scenes/zashiki.js';
import { makeNomiya, makeRegister, makeWallet } from '../scenes/yokocho.js';

// もしも 若いうちは苦労しろ と言う部長が、新人の給料で1か月暮らしたら？（台本 S203・図星（大人の本音））
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。飲み会で 若いうちは苦労しろ と言った部長の財布が、新人の給料袋にパッと入れ替わる
//  → お酌の新人が見つめ、部長が固まる。後半で 俺も苦労したから と言い出す3年目の先輩 にも返す
// 数字（一次資料で確認・2026/12/09）：厚生労働省 令和7(2025)年賃金構造基本統計調査 第10表 新規学卒者の賃金
//  （https://www.mhlw.go.jp/toukei/itiran/roudou/chingin/kouzou/z2025/dl/10.pdf）男女計 大学 262.3千円（所定内給与・額面）。
//  手取り・家賃・部長の給料の数字は出さない。1週目〜3週目・タクシー・ゴルフは筋の中の話。部長の年齢や体型はばかにしない

const GOLD = '#ffd27a', BLUE = '#7fc8ff';
const { S, flat, room, hemi } = makeSet({ bg: '#2a2230', ground: '#5a4a3a' }); hemi.intensity = 1.15;
const BUCHO = makeSuit({ old: true, jacket: '#3a3f4e', tie: '#8a6a3a', glasses: true, bald: true }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const SHINJIN = makeSuit({ jacket: '#2e3442', tie: '#3a6ab2', hair: '#2a1c18' }); S.add(SHINJIN);
const SENPAI = makeSuit({ jacket: '#4a5a6a', tie: '#c8503a', hair: '#3a2a20' }); S.add(SENPAI); const sweatS = makeSweat(); SENPAI.userData.head.add(sweatS);
const KOUHAI = makeSuit({ woman: true, jacket: '#3a4256', hair: '#2a1c18' }); S.add(KOUHAI);
const WALLET = makeWallet('#3a2418'); BUCHO.userData.arms[1].add(WALLET); WALLET.position.set(0, -0.7, 0.1); WALLET.scale.setScalar(1.6);
function makeEnvelope(s = 1) { const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 320; c.height = 480; const x = c.getContext('2d'); x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, 320, 480); x.strokeStyle = '#c8a878'; x.lineWidth = 10; x.strokeRect(10, 10, 300, 460); x.fillStyle = '#3a2a1a'; x.font = '900 96px "Noto Sans CJK JP", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('給', 160, 150); x.fillText('料', 160, 300); x.fillStyle = '#c8242c'; x.font = '900 50px "Noto Sans CJK JP", sans-serif'; x.fillText('新人', 160, 420); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.3 * s, 0.01 * s), [mat('#f4ecd8'), mat('#f4ecd8'), mat('#f4ecd8'), mat('#f4ecd8'), new THREE.MeshBasicMaterial({ map: t }), mat('#f4ecd8')]); g.add(m); return g; }
const ENV = makeEnvelope(1.4); BUCHO.userData.arms[1].add(ENV); ENV.position.set(0, -0.72, 0.12); ENV.rotation.x = -Math.PI / 2 + 0.2; ENV.scale.setScalar(1.5);
const ENV2 = makeEnvelope(1.4); SENPAI.userData.arms[1].add(ENV2); ENV2.position.set(0, -0.72, 0.12); ENV2.rotation.x = -Math.PI / 2 + 0.2;
const BIGENV = makeEnvelope(6); S.add(BIGENV);
const TOKKURI = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.22, 12), mat('#f4f0e6')); b.position.y = 0.11; TOKKURI.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.08, 10), mat('#f4f0e6')); n.position.y = 0.26; TOKKURI.add(n); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.075, 0.03, 12), mat('#2a4a8a')); band.position.y = 0.1; TOKKURI.add(band); } SHINJIN.userData.arms[1].add(TOKKURI); TOKKURI.position.set(0, -0.72, 0.08); TOKKURI.rotation.x = -0.6;

// ---------- A：座敷の飲み会（原点） ----------
const Z = makeZashiki(S, { x: 0, w: 7.4, d: 6, seats: 3 });
const SEATS = Z.userData.seats;
const sparkA = makeSparkles(90, 0.06, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }
const kurou = label('若いうちは 苦労しろ', { w: 1000, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.75 }); S.add(kurou);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.24 }); S.add(pa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.26 }); S.add(katamaru);
const ryokin = label('料金所', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.5 }); S.add(ryokin);
// 料金所のバー
const GATE = new THREE.Group(); { const post = box(0.16, 0.9, 0.16, mat('#e8e4dc')); post.position.y = 0.45; GATE.add(post); const bar = new THREE.Group(); bar.position.y = 0.82; GATE.add(bar); for (let i = 0; i < 6; i++) { const b = box(0.24, 0.07, 0.07, mat(i % 2 ? '#ffffff' : '#e83a2a')); b.position.x = 0.14 + i * 0.24; bar.add(b); } GATE.userData.bar = bar; } S.add(GATE);

// ---------- B：定食屋（x=60）：昼は大盛り／1週目 店の前 ----------
const BX = 60;

flat(24, 14, '#9a9a9e', BX, 0);
const SHOKU = makeNomiya({ word: '定食', noren: '#2a5a3a', lantern: false, w: 3.6 }); SHOKU.position.set(BX, 0, -2.6); S.add(SHOKU);
const TBL = makeTable({ w: 1.0, d: 0.8, h: 0.72, color: '#a8784a' }); S.add(TBL);
const OOMORI = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.12, 14), mat('#f4f0e4')); b.position.y = 0.06; OOMORI.add(b); const r = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff')); r.position.y = 0.11; r.scale.y = 1.4; OOMORI.add(r); } S.add(OOMORI);
const oomori = label('定食の 大盛り', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.7 }); S.add(oomori);
const kazoeru = label('残り いくら…', { w: 768, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.7 }); S.add(kazoeru);
const dayL = new THREE.DirectionalLight(0xffffff, 0.0); dayL.position.set(BX + 4, 10, 8); S.add(dayL);

// ---------- C：駅（x=120）：タクシー → 終電 ----------
const CX = 120;
flat(30, 14, '#8a8680', CX, 0);
const EKI = box(9, 4.2, 3, mat('#c8c2b6')); EKI.position.set(CX, 2.1, -4.5); S.add(EKI);
const ekiSign = label('もしも台駅', { w: 768, size: 110, color: '#fff', bg: 'rgba(40,60,110,.97)', sx: 1.4 }); ekiSign.position.set(CX, 3.4, -2.9); S.add(ekiSign);
for (let i = 0; i < 4; i++) { const g = box(0.2, 1.0, 1.2, mat('#7a8090')); g.position.set(CX - 1.5 + i * 1.0, 0.5, -2.6); S.add(g); }
const ekiL = new THREE.PointLight(0xfff0d0, 14, 14, 1.2); ekiL.position.set(CX, 3.5, 1); S.add(ekiL);
const TAXI = new THREE.Group(); { const b = box(1.9, 0.6, 0.9, mat('#e8c23a')); b.position.y = 0.45; TAXI.add(b); const c = box(1.0, 0.45, 0.82, mat('#e8c23a')); c.position.set(-0.1, 0.95, 0); TAXI.add(c); const w = box(0.9, 0.35, 0.84, new THREE.MeshBasicMaterial({ color: '#3a4a5a' })); w.position.set(-0.1, 0.96, 0); TAXI.add(w); const lamp = box(0.3, 0.12, 0.14, mat('#ffffff')); lamp.position.set(-0.1, 1.24, 0); TAXI.add(lamp); for (const [x, z] of [[-0.6, 0.45], [0.6, 0.45], [-0.6, -0.45], [0.6, -0.45]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 12), mat('#222')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.18, z); TAXI.add(wh); } } S.add(TAXI);
const batsu = label('タクシー ✕', { w: 640, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.75 }); S.add(batsu);
const shuden = label('終電で 帰る', { w: 640, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.75 }); S.add(shuden);

// ---------- D：部長の部屋（x=180）：ゴルフの誘い ----------
const DX = 180;
room({ x: DX, w: 6, d: 5, h: 3.0, wall: '#e8e0d0', floor: '#a8885e' });
const dL = new THREE.PointLight(0xfff0d8, 8, 10, 1.2); dL.position.set(DX, 2.6, 1.5); S.add(dL);
const GOLF = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 1.0, 14), mat('#2a4a3a')); b.position.y = 0.5; GOLF.add(b); for (let i = 0; i < 4; i++) { const c = box(0.04, 0.4, 0.04, mat('#c8ccd4')); c.position.set(-0.09 + i * 0.06, 1.15, 0); GOLF.add(c); const h = box(0.1, 0.06, 0.06, mat('#555')); h.position.set(-0.09 + i * 0.06, 1.36, 0.02); GOLF.add(h); } } GOLF.position.set(DX + 1.3, 0, -1.6); S.add(GOLF);
const PH = makePhone({ w: 0.5, h: 0.95, cw: 420, ch: 800 }); S.add(PH.g);
PH.draw('g', (g, w, h) => { g.fillStyle = '#f4f8fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a8a5a'; g.fillRect(0, 0, w, 110); g.fillStyle = '#fff'; g.font = '900 52px "Noto Sans CJK JP", sans-serif'; g.textAlign = 'center'; g.fillText('取引先', w / 2, 76); g.fillStyle = '#333'; g.font = '900 50px "Noto Sans CJK JP", sans-serif'; g.fillText('日曜 ゴルフ', w / 2, 250); g.fillText('どうですか？', w / 2, 330);
  g.fillStyle = '#9aa0aa'; g.beginPath(); g.roundRect(40, 470, w - 80, 120, 30); g.fill(); g.fillStyle = '#fff'; g.font = '900 56px "Noto Sans CJK JP", sans-serif'; g.fillText('今回は 遠慮します', w / 2, 548); });
const kotowaru = label('初めて 断る', { w: 640, size: 100, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.75 }); S.add(kotowaru);

// ---------- E：オフィス（x=240）：3年目の先輩 ----------
const EX = 240;
room({ x: EX, w: 9, d: 6, h: 3.2, wall: '#e4e7ec', floor: '#8a8f99' });
const DI = makeDeskIsland(2); DI.position.set(EX, 0, -1.2); S.add(DI);
const orekuro = label('俺も 苦労したから', { w: 1000, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.8 }); S.add(orekuro);
const sannenme = label('3年目', { w: 384, size: 110, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.36 }); S.add(sannenme);

// ---------- F：数字（x=300） ----------
const FX = 300;
flat(30, 20, '#2c3446', FX, -2); const BACKF = box(18, 10, 0.2, mat('#242a3a')); BACKF.position.set(FX, 5, -5); S.add(BACKF);
const stF = new THREE.PointLight(0xffffff, 14, 14, 1.2); stF.position.set(FX, 3.5, 3); S.add(stF);
const OUT = ['家賃', '税金', '保険', '光熱費', '奨学金'].map((s, i) => { const l = label(s, { w: 384, size: 100, color: '#fff', bg: 'rgba(214,30,40,.95)', sx: 0.42 }); S.add(l); return l; });

// ---------- G：お会計（x=360）：歓迎会の会費 ----------
const GX = 360;
room({ x: GX, w: 7, d: 5, h: 3.0, wall: '#d8c8a8', floor: '#6a5040' });
const gL = new THREE.PointLight(0xffe0b0, 12, 12, 1.2); gL.position.set(GX, 2.8, 1.5); S.add(gL);
const REG = makeRegister(); REG.position.set(GX + 0.6, 0, -1.4); S.add(REG);
const kaihi = label('歓迎会の会費 全部', { w: 1000, size: 96, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.85 }); S.add(kaihi);
const zero = label('新人 会費0円', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(zero);

const LABELS = [kurou, pa, katamaru, ryokin, oomori, kazoeru, batsu, shuden, kotowaru, orekuro, sannenme, kaihi, zero, ...OUT];
const PEOPLE = [BUCHO, SHINJIN, SENPAI, KOUHAI];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatB.userData.set(0); sweatS.userData.set(0);
  WALLET.visible = false; ENV.visible = false; ENV2.visible = false; ENV.scale.setScalar(1.5); ENV2.scale.setScalar(1); BIGENV.visible = false; TOKKURI.visible = false; GATE.visible = false; OOMORI.visible = false; TBL.visible = false; TAXI.visible = false; PH.g.visible = false;
  hemi.intensity = 1.15; S.background.set('#2a2230'); dayL.intensity = 0;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
function walk(p, t, sp = 6) { const s = Math.sin(t * sp); p.userData.legs[0].rotation.x = s * 0.45; p.userData.legs[1].rotation.x = -s * 0.45; p.userData.arms[0].rotation.x = -s * 0.3; }
const TP = 0.35;
function party(t, swap = 0) { sitZ(BUCHO, SEATS[2]); sitZ(SHINJIN, SEATS[4]); BUCHO.rotation.y = -0.3; SHINJIN.rotation.y = 0.35;
  BUCHO.userData.arms[1].rotation.set(-1.35, 0, -0.25); WALLET.visible = swap < 0.5; ENV.visible = swap >= 0.5;
  SHINJIN.userData.arms[1].rotation.set(-1.2, 0, 0.35); TOKKURI.visible = true; }
function partyCam(u = 0) { look(lerp(0.55, 0.45, u), 1.4, lerp(3.2, 2.9, u), 0.45, 1.62, -0.9, 50); }
function shot0(t) { // 0秒＝サムネ：飲み会で 若いうちは苦労しろ と言った部長の財布が、新人の給料袋にパッと入れ替わる
  reset(); lift(0); party(t, t > TP ? 1 : 0);
  say(kurou, t, -1, 0.5, 1.28, -0.5, 0.85);
  if (t > TP) { ENV.scale.setScalar(1.5 * easeOut(clamp((t - TP) / 0.15))); say(pa, t, TP + 0.1, -0.35, 1.2, -0.4, 0.2); sparkA.init([[-0.1, 0.95, -0.45]], 0.25, 0.3); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  partyCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sKatamaru(t, d) { // 隣でお酌をしていた新人が、とっくりを持ったまま見つめる。部長が固まる
  reset(); lift(120); party(t, 1); SHINJIN.userData.head.rotation.y = 0.35;
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, -0.05, 1.75, -0.85, 0.24); sweatB.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(1.2, 1.0, u), 1.35, lerp(2.6, 2.2, u), 0.6, 1.05, -0.9, 50);
  return S;
}
function sFuman(t, d) { // 新人たちの不満から。苦労しろ と言う部長の昼は、いつも定食の大盛り
  reset(); lift(120); S.background.set('#a8c8e8'); hemi.intensity = 1.35; dayL.intensity = 0.8;
  TBL.visible = true; TBL.position.set(BX, 0, -0.6); stand(BUCHO, BX, -1.1, 0); poseSit(BUCHO); BUCHO.userData.arms[1].rotation.set(-1.2 - Math.abs(Math.sin(t * 10)) * 0.3, 0, -0.1);
  OOMORI.visible = true; OOMORI.position.set(BX - 0.1, 0.75, -0.45); OOMORI.scale.setScalar(1.3);
  if (t > d * 0.4) say(oomori, t, d * 0.4, BX, 2.2, -0.8, 0.7);
  look(BX + 0.6, 1.6, 1.8, BX, 1.1, -0.7, 50);
  return S;
}
function sWeek(i, t, d) { // 1週目 定食屋の前で財布の中身を数える／2週目 タクシー→終電／3週目 ゴルフの誘いを断る
  reset(); lift(140);
  if (i === 0) { S.background.set('#a8c8e8'); hemi.intensity = 1.35; dayL.intensity = 0.8; stand(BUCHO, BX - 0.3, -0.6, 0.25); BUCHO.userData.arms[1].rotation.set(-1.2, 0, -0.1); BUCHO.userData.arms[0].rotation.set(-1.0, 0, 0.3); BUCHO.userData.head.rotation.x = 0.35; ENV.visible = true; if (t > d * 0.45) { say(kazoeru, t, d * 0.45, BX + 0.4, 2.35, -0.6, 0.65); sweatB.userData.set(1, t); } look(BX + 0.7, 1.75, 3.2, BX, 1.55, -1.2, 50); }
  else if (i === 1) { TAXI.visible = true; TAXI.position.set(CX + 1.6, 0, 0.2); const k = clamp(t / (d * 0.5)); stand(BUCHO, CX + lerp(1.0, -0.3, ease(k)), lerp(0.8, -1.2, ease(k)), Math.PI * 0.9); if (k < 1) walk(BUCHO, t); if (t < d * 0.5) say(batsu, t, 0.2, CX + 1.4, 1.75, 0.2, 0.6); else say(shuden, t, d * 0.5, CX - 0.3, 2.45, -1.2, 0.7); look(CX + 0.7, 1.75, 4.6, CX + 0.35, 1.25, -0.4, 50); }
  else { stand(BUCHO, DX, -0.8, 0.2); BUCHO.userData.arms[1].rotation.set(-1.3, 0, -0.1); PH.g.visible = true; PH.g.position.set(DX + 0.35, 1.5, -0.3); PH.g.rotation.y = -0.15; if (t > d * 0.45) say(kotowaru, t, d * 0.45, DX - 0.4, 2.35, -0.8, 0.7); look(DX + 0.6, 1.7, 2.2, DX + 0.2, 1.5, -0.8, 50); }
  setHud('新人の給料で', ['1週目', '2週目', '3週目'][i], 1);
  return S;
}
function office(t) { const s0 = DI.userData.seats[0], s1 = DI.userData.seats[1]; stand(SENPAI, EX + s0.x + 0.6, -1.2 + s0.z + 0.6, -0.4); stand(KOUHAI, EX + s1.x, -1.2 + s1.z, s1.ry); poseSit(KOUHAI); KOUHAI.userData.arms.forEach(a => a.rotation.set(-1.0, 0, 0)); SENPAI.userData.arms[1].rotation.set(-1.2, 0, 0.1); }
function sDakeja(t, d) { // でも、新人の給料で暮らしたのは、部長だけじゃなかった
  reset(); lift(140); S.background.set('#e4e7ec'); hemi.intensity = 1.3; office(t);
  if (t > d * 0.2) say(orekuro, t, d * 0.2, SENPAI.position.x, 2.3, SENPAI.position.z, 0.7);
  const P0 = SENPAI.position; look(P0.x + 1.0, 1.8, P0.z + 2.8, P0.x - 0.2, 1.45, P0.z - 0.2, 50);
  return S;
}
function sSenpai(t, d) { // 後輩に 俺も苦労したから と同じことを言い出した3年目の先輩にも、新人の給料袋
  reset(); lift(140); S.background.set('#e4e7ec'); hemi.intensity = 1.3; office(t); say(sannenme, t, 0.1, SENPAI.position.x + 0.1, 2.1, SENPAI.position.z, 0.3);
  if (t > d * 0.5) { ENV2.visible = true; ENV2.scale.setScalar(easeOut(clamp((t - d * 0.5) / 0.15))); say(pa, t, d * 0.5 + 0.1, SENPAI.position.x - 0.4, 1.55, SENPAI.position.z + 0.3, 0.2); sweatS.userData.set(1, t); }
  const P0 = SENPAI.position; look(P0.x + 0.8, 1.75, P0.z + 3.1, P0.x - 0.1, 1.4, P0.z, 50);
  return S;
}
function sNum(part, t, d) { // 2025年、大学を出た新人の給料は、額面で月26万2,300円／家賃も、税金も、ここから払う
  reset(); lift(300); S.background.set('#242a3a');
  BIGENV.visible = true; BIGENV.position.set(FX, 1.6, 0); BIGENV.rotation.set(0, Math.sin(t * 0.8) * 0.15, 0);
  if (part === 0) { const v = Math.round(262300 * easeOut(clamp((t - 0.3) / 1.4)) / 100) * 100; setTop('2025年 大学卒の新人（額面・月）', comma(v) + '円', fade(t, 0.3, d, 0.25), GOLD); }
  else { setTop('2025年 大学卒の新人（額面・月）', '262,300円', 1, GOLD); OUT.forEach((l, i) => { const k = clamp((t - 0.2 - i * 0.25) / 0.6); if (k <= 0) return; l.visible = true; const a = -0.9 + i * 0.45; l.position.set(FX + Math.sin(a) * (0.6 + k * 0.9), 1.6 + Math.cos(a) * (0.5 + k * 0.9), 0.5); l.userData.size(0.42 * easeOut(k)); }); }
  setHud('厚生労働省', '賃金構造基本統計調査', 1);
  look(FX, 1.6, 4.8, FX, 1.6, 0, 50);
  return S;
}
function sKaihi(t, d) { // 1か月後。部長が、新人の歓迎会の会費を、初めて自分で全部払う
  reset(); lift(140); hemi.intensity = 1.2; stand(BUCHO, GX - 0.1, -1.0, 0.6); BUCHO.userData.arms[1].rotation.set(-1.4, 0, 0); WALLET.visible = true; stand(SHINJIN, GX - 1.3, -0.6, 0.3);
  if (t > d * 0.4) say(kaihi, t, d * 0.4, GX - 0.2, 2.4, -1.0, 0.85);
  setHud('新人の給料で', '1か月後', 1);
  look(GX - 0.2, 1.75, 3.4, GX - 0.3, 1.45, -1.0, 50);
  return S;
}
function sKekka(t, d) { // 結果：新人の給料で暮らして、部長から消えたのは 苦労しろ の一言で、新人に残ったのは、会費ゼロの歓迎会だった
  reset(); lift(140); party(t, 0); WALLET.visible = false; BUCHO.userData.arms[1].rotation.set(-0.5, 0, 0); SHINJIN.userData.arms[1].rotation.set(-0.8, 0, 0.1);
  if (t > d * 0.55) say(zero, t, d * 0.55, 0.6, 1.95, -0.9, 0.7);
  setTop('結果：新人に残ったのは', '会費ゼロの歓迎会', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.2, 0.4, u), 1.55, lerp(3.2, 3.6, u), 0.45, 1.25, -0.9, 50);
  return S;
}
function sRyokin(t, d) { // 若いうちは苦労しろ は、教えじゃなく、自分が通ってきた道の通行料を、新人に払わせる、料金所だったのかもしれない
  reset(); lift(0); party(t, 0);
  if (t < d * 0.55) say(kurou, t, 0.1, 0.5, 1.28, -0.5, 0.85);
  else { GATE.visible = true; GATE.position.set(-0.45, 0.39, -0.2); GATE.scale.setScalar(0.6); GATE.userData.bar.rotation.z = lerp(1.2, 0, easeOut(clamp((t - d * 0.55) / 0.4))); say(ryokin, t, d * 0.62, 0.55, 1.62, -0.55, 0.45); sweatB.userData.set(1, t); }
  look(0.45, 1.45, 3.0, 0.4, 1.12, -0.9, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); party(t, 1); partyCam(0.3); return S; }

const NARR = { '隣': 'となり', 'お酌': 'おしゃく', '新人': 'しんじん', 'とっくり': 'とっくり', '持った': 'もった', '見つめる': 'みつめる', '部長': 'ぶちょう', '固まる': 'かたまる', '不満': 'ふまん', '苦労しろ': 'くろうしろ', '言う': 'いう', '昼': 'ひる', '定食': 'ていしょく', '大盛り': 'おおもり', '1週目': 'いっしゅうめ', '店': 'みせ', '前': 'まえ', '財布': 'さいふ', '中身': 'なかみ', '数える': 'かぞえる', '2週目': 'にしゅうめ', '帰り': 'かえり', '終電': 'しゅうでん', '変わる': 'かわる', '3週目': 'さんしゅうめ', '休み': 'やすみ', '誘い': 'さそい', '初めて': 'はじめて', '断る': 'ことわる', '給料': 'きゅうりょう', '暮らした': 'くらした', '後輩': 'こうはい', '俺': 'おれ', '苦労した': 'くろうした', '同じ': 'おなじ', '言い出した': 'いいだした', '3年目': 'さんねんめ', '先輩': 'せんぱい', '給料袋': 'きゅうりょうぶくろ', '2025年': 'にせんにじゅうごねん', '大学': 'だいがく', '出た': 'でた', '額面': 'がくめん', '月': 'つき', '26万2,300円': 'にじゅうろくまんにせんさんびゃくえん', '家賃': 'やちん', '税金': 'ぜいきん', '払う': 'はらう', '1か月後': 'いっかげつご', '歓迎会': 'かんげいかい', '会費': 'かいひ', '自分': 'じぶん', '全部': 'ぜんぶ', '結果：': '結果、', '暮らして': 'くらして', '消えた': 'きえた', '一言': 'ひとこと', '残った': 'のこった', '若いうち': 'わかいうち', '教え': 'おしえ', '通ってきた': 'とおってきた', '道': 'みち', '通行料': 'つうこうりょう', '払わせる': 'はらわせる', '料金所': 'りょうきんじょ', '初めての': 'はじめての', '何': 'なに', '使った': 'つかった' };
const P = planTimes([
  ['隣でお酌をしていた新人が、<br>とっくりを持ったまま見つめる。', (t, d) => sKatamaru(t, 2 * d)],
  ['部長が固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['新人たちの不満から。<br>苦労しろ と言う部長の昼は、', (t, d) => sFuman(t, 2 * d)],
  ['いつも定食の大盛り。', (t, d) => sFuman(t + d, 2 * d)],
  ['1週目。部長が、いつもの<br>定食屋の前で、', (t, d) => sWeek(0, t, 2 * d)],
  ['財布の中身を数える。', (t, d) => sWeek(0, t + d, 2 * d)],
  ['2週目。部長の帰りが、<br>タクシーから終電に変わる。', (t, d) => sWeek(1, t, d)],
  ['3週目。部長が、休みのゴルフの<br>誘いを、初めて断る。', (t, d) => sWeek(2, t, d)],
  ['でも、新人の給料で暮らした<br>のは、部長だけじゃなかった。', sDakeja],
  ['後輩に 俺も苦労したから と<br>同じことを言い出した', (t, d) => sSenpai(t, 2 * d)],
  ['3年目の先輩にも、<br>新人の給料袋。', (t, d) => sSenpai(t + d, 2 * d)],
  ['2025年、大学を出た<br>新人の給料は、', (t, d) => sNum(0, t, 2 * d)],
  ['額面で月26万2,300円。', (t, d) => sNum(0, t + d, 2 * d)],
  ['家賃も、税金も、<br>ここから払う。', (t, d) => sNum(1, t, d)],
  ['1か月後。部長が、<br>新人の歓迎会の会費を、', (t, d) => sKaihi(t, 2 * d)],
  ['初めて自分で全部払う。', (t, d) => sKaihi(t + d, 2 * d)],
  ['結果：新人の給料で暮らして、<br>部長から消えたのは', (t, d) => sKekka(t, 3 * d)],
  ['苦労しろ の一言で、<br>新人に残ったのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['会費ゼロの歓迎会だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['若いうちは苦労しろ は、<br>教えじゃなく、', (t, d) => sRyokin(t, 3 * d)],
  ['自分が通ってきた道の通行料を、<br>新人に払わせる、', (t, d) => sRyokin(t + d, 3 * d)],
  ['料金所だったのかもしれない。', (t, d) => sRyokin(t + 2 * d, 3 * d)],
  ['初めての給料、何に使った？', sAsk],
], { shot0, endCard, start: 4.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0793',
    v2: true,
    tt: 'main',
    hookLine: '飲み会で 若いうちは苦労しろ と言った部長の財布が、新人の給料袋にパッと入れ替わる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも 若いうちは苦労しろ と言う部長が、新人の給料で1か月暮らしたら？',
    titleHtml: 'もしも 若いうちは<br>苦労しろ と言う<br>部長が、新人の<br>給料で1か月<br>暮らしたら？',
    mood: 'tension', seed: 793, hits: [TP, P.at(10, 0.4), P.at(16)], risers: [P.at(8)], impacts: [P.at(12, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.4), 'meter', 0.3], [P.at(4, 0.5), 'meter', 0.4], [P.at(6, 0.3), 'whoosh'], [P.at(7, 0.6), 'bubble'], [P.at(10, 0.4), 'poof'], [P.at(12, 0.3), 'whoosh']],
    narr: NARR,
    ask: '初めての給料、何に使った？',
    caption: 'もしも 若いうちは苦労しろ と言う部長が、新人の給料で1か月暮らしたら？\n\n隣でお酌をしていた新人が、とっくりを持ったまま見つめる。部長が固まる。\n新人たちの不満から。苦労しろ と言う部長の昼は、いつも定食の大盛り。\n1週目。部長が、いつもの定食屋の前で、財布の中身を数える。\n2週目。部長の帰りが、タクシーから終電に変わる。\n3週目。部長が、休みのゴルフの誘いを、初めて断る。\nでも、新人の給料で暮らしたのは、部長だけじゃなかった。\n後輩に 俺も苦労したから と同じことを言い出した3年目の先輩にも、新人の給料袋。\n2025年、大学を出た新人の給料は、額面で月26万2,300円。家賃も、税金も、ここから払う。\n1か月後。部長が、新人の歓迎会の会費を、初めて自分で全部払う。\n\n結果：新人の給料で暮らして、部長から消えたのは 苦労しろ の一言で、新人に残ったのは、会費ゼロの歓迎会だった。\n若いうちは苦労しろ は、教えじゃなく、自分が通ってきた道の通行料を、新人に払わせる、料金所だったのかもしれない。\n\n初めての給料、何に使った？ コメントで教えて。\n新人のころ一緒に苦労した同期に送って。\n\n出典：厚生労働省 令和7年賃金構造基本統計調査 新規学卒者の賃金（大学卒・男女計 26万2,300円。所定内給与＝額面で、残業代などは含まない）\n※登場する人物・会社・お店は架空です',
    hashtags: ['もしもラボ', 'もしも', '新卒', '初任給', '大人の本音'],
    endStats: [['2025年 大学卒の新人の給料', '26万2,300円', '額面・月（厚生労働省）'], ['家賃も 税金も', 'ここから', ''], ['苦労しろ の正体', '料金所', 'かもしれない']],
    sources: '出典：厚生労働省 令和7年賃金構造基本統計調査<br>※人物・会社・店は架空です',
  },
});
