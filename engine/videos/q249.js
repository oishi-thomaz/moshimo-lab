import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #249 ワイルド・スピード EURO MISSION（映画・アメリカ・2013年／日本公開2013年7月6日・130分。Netflix・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/fast-and-furious-6（定額：Amazon Prime Video・Hulu・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/53753（Prime Video・U-NEXT・Hulu・Netflix ほか 見放題）で2026/12/17確認。
//   Filmarks 4.0・レビュー80,127件 filmarks.com/movies/53753（上映日 2013年7月6日・130分））
// 確かめた事実（2026/12/17）：
//   ・ja.wikipedia.org ワイルド・スピード EURO MISSION：2013年公開のアメリカのカーアクション映画。シリーズ第6作目（原題 Fast & Furious 6）。
//     ドミニクたちはブラジルで手に入れた大金で自由を手に入れ、カナリア諸島で静かな生活を送っていた。
//     捜査官ホブスが組織壊滅の協力を要請するためドミニクを訪ねる。手渡された捜査資料には、死んだはずのかつての恋人レティの写真があった。
//     ショウの確保と引き換えに、これまでの罪を帳消しにする事を条件に協力を了承。イギリスを拠点に活動を始める。
//     組織によるハイテク機械、見たこともない改造車に翻弄され取り逃がす。追い詰めた車の運転手はレティだった。
//     レティは爆発で吹き飛ばされたことで記憶喪失になり、ショウに利用されていた。
//     輸送トラックに積み込んでいた戦車を解き放ち、ファミリーはハイウェイで戦闘を繰り広げる
// 構成（ヒント6段）：1 静かな島の暮らしに、捜査官がやってくる・写真に写っていたのは、死んだはずの恋人 → 2 主人公は、凄腕のドライバー・協力すれば、これまでの罪は帳消し
//   → 3 雨の夜の大都市で、カーチェイス・敵は、車をはね飛ばす平べったい車 → 4 追いついた車の運転手は、あの恋人だった・でも彼女は、彼のことを覚えていない
//   → 5 2013年の、アメリカ映画・人気カーアクションシリーズの、6作目 → 6 決め手：高速道路に、戦車が現れる・タイトルの後半は、ヨーロッパでの任務
// 結末（敵の最後・恋人の記憶が戻るか・最後の場面）は言わない。人物・街・国の名前は字幕・札・小物に出さない（写真・書類・地図は文字なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（戦車の正面からの突進・輸送機の滑走路）は使わない。人と車は汎用の3D
const S = quizStage({ bg: '#9ac8e8', floor: '#c8b890', fogNear: 40, fogFar: 160 });
const qs = S.scene;
const R = rng(24910);

const DOM = { skin: '#c89a78', hair: '#c89a78', shirt: '#f0f0ea', pants: '#3a3e4a', bald: true };
const AGENT = { skin: '#8a5a3a', hair: '#8a5a3a', shirt: '#5a6470', pants: '#3a3a40', bald: true };
const HER = { skin: '#e0b090', hair: '#5a3a24', shirt: '#8a2a34', pants: '#2a2a40', long: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 汎用の車（前が +z）。low: 平べったい車
function car(col, low = false) { const g = new THREE.Group(); const h = low ? 0.42 : 0.62;
  const b = box(1.9, h, 4.2, mat(col)); b.position.y = 0.3 + h / 2; g.add(b);
  if (low) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 1.6), mat('#2a2a2e')); w.position.set(0, 0.36, 2.6); w.rotation.x = -0.32; g.add(w); const cb = box(1.3, 0.3, 1.2, gl('#1a2030')); cb.position.set(0, 0.86, -0.6); g.add(cb); }
  else { const tp = box(1.6, 0.5, 2.0, mat(col)); tp.position.set(0, 0.86, -0.3); g.add(tp); const ws = box(1.5, 0.4, 0.04, gl('#1a2030')); ws.position.set(0, 0.88, 0.72); g.add(ws); }
  for (const s of [-1, 1]) for (const z of [-1.35, 1.35]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), mat('#141414')); wh.rotation.z = Math.PI / 2; wh.position.set(s * 0.95, 0.36, z); g.add(wh); }
  for (const s of [-1, 1]) { const hl = box(0.36, 0.14, 0.04, gl('#fff4c8')); hl.position.set(s * 0.62, 0.55, 2.11); g.add(hl); const tl = box(0.36, 0.12, 0.04, gl('#ff3030')); tl.position.set(s * 0.62, 0.58, -2.11); g.add(tl); }
  qs.add(g); return g; }

// ---------- 1段目. 青い海と白い家の島（x=20）。テラスの男に、大柄な捜査官がファイルを持ってくる → テーブルの上の1枚の写真 ----------
const AX = 20;
{ const sea = box(60, 0.05, 40, mat('#2a8ac0')); sea.position.set(AX, 0.02, -30); qs.add(sea); const sand = box(60, 0.06, 14, mat('#e8d8b0')); sand.position.set(AX, 0.04, -4); qs.add(sand);
  const terr = box(9, 0.3, 6, mat('#c8b498')); terr.position.set(AX, 0.15, -3); qs.add(terr);
  const hs = box(7, 3.6, 4, mat('#f4f0e8')); hs.position.set(AX - 1, 1.8, -8); qs.add(hs); const rf = box(7.4, 0.3, 4.4, mat('#c87a4a')); rf.position.set(AX - 1, 3.75, -8); qs.add(rf);
  for (const x of [-3, 1]) { const w = box(1.2, 1.1, 0.04, gl('#7ab0d8')); w.position.set(AX + x, 2.0, -5.98); qs.add(w); }
  for (let i = 0; i < 4; i++) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 4.2, 8), mat('#8a6a4a')); tr.position.set(AX + 5 + i * 2.6, 2.1, -6 - (i % 2) * 2); tr.rotation.z = 0.12; qs.add(tr);
    for (let k = 0; k < 5; k++) { const lf = box(1.8, 0.06, 0.4, mat('#4a9a4a')); lf.position.set(AX + 5.25 + i * 2.6, 4.2, -6 - (i % 2) * 2); lf.rotation.set(0, k * 1.25, -0.35); qs.add(lf); } } }
const TBL1 = box(1.6, 0.06, 1.0, mat('#f4f0e8')); TBL1.position.set(AX + 0.4, 0.95, -2.6); qs.add(TBL1);
{ const lg = box(0.08, 0.66, 0.08, mat('#d8d0c0')); lg.position.set(AX + 0.4, 0.6, -2.6); qs.add(lg); }
const DOM1 = person(DOM, AX - 0.9, -2.8, 0.7, 0.3);
const AG1 = person(AGENT, AX + 4, -1.4, -1.2, 0.3); AG1.scale.setScalar(1.12);
const FILE1 = box(0.36, 0.48, 0.05, mat('#c89a4a')); qs.add(FILE1);
// 写真（白いふち・中は人のかげ。文字なし）
const PHOTO1 = new THREE.Group(); { const f = box(0.8, 0.02, 1.0, mat('#f8f8f4')); PHOTO1.add(f); const im = box(0.66, 0.025, 0.72, mat('#5a6a7a')); im.position.z = -0.06; PHOTO1.add(im);
  const hd = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), gl('#2a2a30')); hd.rotation.x = -Math.PI / 2; hd.position.set(0, 0.03, -0.2); PHOTO1.add(hd);
  const hr = box(0.3, 0.02, 0.3, gl('#1a1a20')); hr.position.set(0, 0.028, -0.12); PHOTO1.add(hr); const bd = box(0.34, 0.02, 0.26, gl('#2a2a30')); bd.position.set(0, 0.03, 0.1); PHOTO1.add(bd); }
PHOTO1.position.set(AX + 0.4, 1.0, -2.6); qs.add(PHOTO1);
const RING1 = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.68, 40), gl('#e24050', 0.9)); RING1.rotation.x = -Math.PI / 2; RING1.position.set(AX + 0.4, 1.02, -2.6); qs.add(RING1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const EX1 = tag('！？', { size: 60, w: 200, h: 130, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.5 }); qs.add(EX1);
const tVisit = tag('静かな島の暮らしに、捜査官がやってくる', { size: 32, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tVisit);
const tPhoto = tag('写真には、死んだはずの恋人', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tPhoto);

// ---------- 2段目. 夜のガレージ（x=100）。車の前に立つ主人公 → 机の上の書類の山が、赤い線で消えていく ----------
const BX = 100;
room(BX, 12, 9, '#3a3a40', '#4a4a50', -6);
const CAR2 = car('#2a2a30'); CAR2.position.set(BX - 0.6, 0.03, -3.2); CAR2.rotation.y = 0.5;
{ const sh = box(3, 1.8, 0.5, mat('#5a4a3a')); sh.position.set(BX + 4, 0.9, -5.6); qs.add(sh); for (let i = 0; i < 6; i++) { const t = box(0.3, 0.3, 0.3, mat(['#c83a3a', '#3a6ac8', '#c8a83a'][i % 3])); t.position.set(BX + 3 + i * 0.4, 1.95, -5.6); qs.add(t); } }
const L2 = new THREE.PointLight('#ffd8a0', 3, 10); L2.position.set(BX, 4, -2); qs.add(L2);
const DOM2 = person(DOM, BX + 1.8, -1.6, -0.5);
const WR2 = box(0.06, 0.4, 0.06, mat('#b8b8c0')); qs.add(WR2);
const DSX = BX + 30;
room(DSX, 8, 6, '#2a2e3a', '#3a3a44', -4);
{ const desk = box(3.2, 0.9, 1.6, mat('#5a3e28')); desk.position.set(DSX, 0.45, -2.4); qs.add(desk); }
const PAPERS2 = []; for (let i = 0; i < 6; i++) { const p = box(0.7, 0.04, 0.9, mat('#f4f0e4')); p.position.set(DSX - 0.9 + (i % 3) * 0.9, 0.94 + Math.floor(i / 3) * 0.05, -2.6 + Math.floor(i / 3) * 0.4); p.rotation.y = (R() - 0.5) * 0.3; qs.add(p);
  const ln = [0, 1, 2].map(k => { const l = box(0.5, 0.01, 0.04, gl('#9aa0aa')); l.position.set(0, 0.025, -0.25 + k * 0.2); p.add(l); return l; });
  const x = box(0.85, 0.012, 0.08, gl('#e24050')); x.position.y = 0.03; x.rotation.y = 0.85; p.add(x); p.userData.x = x; PAPERS2.push(p); }
const tDriver = tag('主人公は、凄腕のドライバー', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tDriver);
const tDeal = tag('協力すれば、これまでの罪は帳消し', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tDeal);

// ---------- 3段目. 雨の夜の大都市（x=180）。ビルの谷間を、低い車と追う車が走る → 低い車が前の車をはね上げる ----------
const CX = 180;
{ const rd = box(60, 0.04, 10, mat('#2a2a32')); rd.position.set(CX + 10, 0.03, -4); qs.add(rd);
  for (let i = 0; i < 14; i++) { const h = 6 + R() * 12; const b = box(5, h, 5, mat(['#3a3e4a', '#4a4a54', '#2e323e'][i % 3])); b.position.set(CX - 20 + i * 5.2, h / 2, -13 - (i % 2) * 2); qs.add(b);
    for (let k = 0; k < 5; k++) { const w = box(0.8, 0.5, 0.04, gl(R() < 0.5 ? '#ffd890' : '#4a5a6a')); w.position.set(CX - 21 + i * 5.2 + (k % 2) * 2, 2 + k * 1.6, -10.45 - (i % 2) * 2); qs.add(w); } }
  for (let i = 0; i < 8; i++) { const lp = box(0.12, 4, 0.12, mat('#3a3a40')); lp.position.set(CX - 16 + i * 7, 2, 1.6); qs.add(lp); const lb = box(0.5, 0.16, 0.3, gl('#ffe8b0')); lb.position.set(CX - 16 + i * 7, 4, 1.4); qs.add(lb); } }
const RAIN = []; for (let i = 0; i < 90; i++) { const d = box(0.02, 0.5, 0.02, gl('#a8c0e0', 0.55)); d.userData.s = [R(), R(), R()]; qs.add(d); RAIN.push(d); }
const LOW3 = car('#1a1a1e', true);
const CHS3 = [car('#c83a2a'), car('#3a5ac8')];
const VIC3 = car('#d8d8dc');
const tChase = tag('雨の夜の大都市で、カーチェイス', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tChase);
const tLow = tag('敵は、車をはね飛ばす平べったい車', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tLow);

// ---------- 4段目. 夜の大通り（x=260）。並んで走る2台 → 車を降りた2人。女は男に背を向け、頭の上に「？」 ----------
const DX = 260;
{ const rd = box(60, 0.04, 12, mat('#24242c')); rd.position.set(DX + 10, 0.03, -4); qs.add(rd); for (let i = 0; i < 12; i++) { const ln = box(2, 0.01, 0.15, gl('#e8e0c0')); ln.position.set(DX - 10 + i * 4, 0.06, -4); qs.add(ln); }
  for (let i = 0; i < 10; i++) { const h = 5 + R() * 8; const b = box(5, h, 4, mat('#2a2e3a')); b.position.set(DX - 14 + i * 5.4, h / 2, -14); qs.add(b); for (let k = 0; k < 4; k++) { const w = box(0.8, 0.5, 0.04, gl(R() < 0.6 ? '#ffd890' : '#3a4a5a')); w.position.set(DX - 15 + i * 5.4 + (k % 2) * 2, 1.6 + k * 1.4, -11.95); qs.add(w); } } }
const RC4 = [car('#8a1a1a'), car('#1a1a1e')];
const STX = DX + 30;
{ const rd = box(20, 0.04, 14, mat('#24242c')); rd.position.set(STX, 0.03, -4); qs.add(rd); for (let i = 0; i < 4; i++) { const lp = box(0.12, 4, 0.12, mat('#3a3a40')); lp.position.set(STX - 6 + i * 4, 2, -8); qs.add(lp); const lb = box(0.5, 0.16, 0.3, gl('#ffe8b0')); lb.position.set(STX - 6 + i * 4, 4, -7.8); qs.add(lb); } }
const CAR4A = car('#8a1a1a'); CAR4A.position.set(STX - 2.6, 0.03, -5.6); CAR4A.rotation.y = 0.2;
const CAR4B = car('#1a1a1e'); CAR4B.position.set(STX + 2.8, 0.03, -5.8); CAR4B.rotation.y = -0.2;
const DOM4 = person(DOM, STX - 0.8, -3.2, 0.9);
const HER4 = person(HER, STX + 1.0, -3.4, -0.9);
const QM4 = tag('？', { size: 90, w: 130, h: 130, bg: 'rgba(255,255,255,.92)', color: '#e24050', sx: 0.42 }); qs.add(QM4);
const L4 = new THREE.PointLight('#ffd8a0', 4, 10); L4.position.set(STX + 0.4, 3.0, -1.4); qs.add(L4);
const tHer = tag('追いついた車の運転手は、あの恋人', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tHer);
const tForget = tag('でも彼女は、彼のことを覚えていない', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tForget);

// ---------- 5段目. 2013（x=340）。ガレージの床に浮かぶ数字 → 6台の車が並び、6台目にライト ----------
const EX = 340;
room(EX, 12, 9, '#3a3a44', '#2a2a30', -6);
const N2013 = tag('2013', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N2013);
const CAR5 = car('#c8a020'); CAR5.position.set(EX, 0.03, -2.6); CAR5.rotation.y = 0.6;
const L5 = new THREE.PointLight('#fff0d0', 3, 10); L5.position.set(EX, 4, -1); qs.add(L5);
const ROWX = EX + 30;
room(ROWX, 20, 24, '#2a2a30', '#3a3a40', -20);
const ROW5 = ['#c83a2a', '#3a5ac8', '#e8e8e8', '#2a8a4a', '#e8a020', '#d82a2a'].map((c, i) => { const g = car(c); g.position.set(ROWX + 5 - i * 1.3, 0.03, -16 + i * 2.6); g.rotation.y = 0.9; return g; });
const N6 = tag('6', { size: 110, w: 170, h: 170, bg: '#e24050', sx: 0.62 }); qs.add(N6);
const SP5 = new THREE.SpotLight('#fff0d0', 0, 14, 0.3, 0.5, 1); SP5.position.set(ROWX - 1.5, 7, 0); SP5.target.position.set(ROWX - 1.5, 0, -3); qs.add(SP5); qs.add(SP5.target);
const t2013 = tag('2013年の、アメリカ映画', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2013);
const t6th = tag('人気カーアクションシリーズの、6作目', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(t6th);

// ---------- 6段目. 決め手（x=420）。高架の高速道路を、緑の戦車が走る → 机の上の大陸の模型に、赤い印と書類 ----------
const FX = 420;
{ const g = box(80, 0.04, 40, mat('#9a9a7a')); g.position.set(FX, 0.02, -10); qs.add(g);
  const hw = box(70, 0.5, 9, mat('#6a6a70')); hw.position.set(FX + 5, 4, -5); qs.add(hw); for (let i = 0; i < 12; i++) { const p = box(1, 4, 1.2, mat('#8a8a90')); p.position.set(FX - 25 + i * 6, 2, -5); qs.add(p); }
  for (const z of [-9.4, -0.6]) { const gr = box(70, 0.5, 0.2, mat('#b8b8c0')); gr.position.set(FX + 5, 4.5, z); qs.add(gr); }
  for (let i = 0; i < 16; i++) { const ln = box(2, 0.01, 0.15, gl('#f0f0e8')); ln.position.set(FX - 25 + i * 4.4, 4.26, -5); qs.add(ln); } }
const TANK = new THREE.Group(); { const hb = box(3.4, 1.0, 6.4, mat('#5a6a3a')); hb.position.y = 0.9; TANK.add(hb); for (const s of [-1, 1]) { const tr = box(0.8, 0.9, 6.8, mat('#2a2a24')); tr.position.set(s * 1.9, 0.5, 0); TANK.add(tr); }
  const tu = box(2.2, 0.8, 2.6, mat('#4e5e34')); tu.position.set(0, 1.8, -0.3); TANK.add(tu); const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4, 10), mat('#3e4a2a')); gun.rotation.x = Math.PI / 2; gun.position.set(0, 1.85, 2.6); TANK.add(gun); }
TANK.rotation.y = Math.PI / 2; qs.add(TANK);
const HWC6 = ['#c83a2a', '#e8e8e8', '#3a5ac8', '#1a1a1e'].map(c => { const g = car(c); g.rotation.y = Math.PI / 2; g.scale.setScalar(0.9); return g; });
const SMOKE6 = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), gl('#c8c0b0', 0.6)); s.userData.s = R(); qs.add(s); SMOKE6.push(s); }
const MPX = FX + 50;
room(MPX, 10, 8, '#2a2e3a', '#3a3a44', -5);
{ const t = box(5, 0.9, 3.4, mat('#4a3424')); t.position.set(MPX, 0.45, -2.6); qs.add(t); const sea = box(4.6, 0.04, 3.0, mat('#3a6a9a')); sea.position.set(MPX, 0.93, -2.6); qs.add(sea); }
const LAND6 = []; [[-1.2, -0.4, 1.6, 1.2], [0.4, -0.8, 1.4, 0.9], [-0.2, 0.4, 1.0, 1.0], [1.2, 0.2, 0.9, 1.3], [-1.6, 0.7, 0.6, 0.5], [0.9, -0.1, 0.7, 0.6]].forEach(([x, z, w, d]) => { const l = box(w, 0.06, d, mat('#7aa86a')); l.position.set(MPX + x, 0.97, -2.6 + z); l.rotation.y = (R() - 0.5) * 0.6; qs.add(l); LAND6.push(l); });
const PINS6 = [[-0.6, -0.5], [0.5, -0.6], [-0.1, 0.3]].map(([x, z]) => { const g = new THREE.Group(); const st = box(0.03, 0.4, 0.03, mat('#e8e8e8')); st.position.y = 0.2; g.add(st); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), gl('#e24050')); hd.position.y = 0.42; g.add(hd); g.position.set(MPX + x, 1.0, -2.6 + z); qs.add(g); return g; });
const FOLD6 = box(0.7, 0.04, 0.95, mat('#c89a4a')); FOLD6.position.set(MPX + 1.7, 0.97, -1.6); FOLD6.rotation.y = 0.3; qs.add(FOLD6);
const L6 = new THREE.PointLight('#ffe0b0', 2.6, 8); L6.position.set(MPX, 3, -1.4); qs.add(L6);
const tTank = tag('高速道路に、戦車が現れる', { size: 44, w: 920, bg: '#14161c', sx: 2.0 }); qs.add(tTank);
const tEuro = tag('タイトルの後半は、ヨーロッパでの任務', { size: 34, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tEuro);

// ---------- shots ----------
const ALL = [tVisit, tPhoto, tDriver, tDeal, tChase, tLow, tHer, tForget, t2013, t6th, tTank, tEuro, Q1, EX1, QM4, N2013, N6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; }
function hold(p, obj, arm = 1, off = [0, -0.62, 0.12]) { p.updateMatrixWorld(); const a = p.userData.arms[arm]; a.updateMatrixWorld(); obj.position.copy(new THREE.Vector3(...off).applyMatrix4(a.matrixWorld)); }

function shotIsle(t, quiz = 0) { // 1段目 0〜9：静かな島の暮らしに、捜査官がやってくる。写真に写っていたのは、死んだはずの恋人（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  S.aim(AX, -4); S.hemi.intensity = 1.3; S.key.intensity = 1.4;
  if (k < 4.6) { const w = ease(clamp(k / 2.6)); AG1.position.set(AX + lerp(2.3, 1.5, w), 0.3, lerp(-1.6, -2.0, w)); poseWalk(AG1, k * 6, 1 - w); AG1.position.y = 0.3;
    AG1.userData.arms[1].rotation.x = -0.9; hold(AG1, FILE1, 1, [0, -0.66, 0.1]); FILE1.rotation.y = AG1.rotation.y; FILE1.visible = true;
    DOM1.userData.head.rotation.y = 0.3; DOM1.userData.arms.forEach(a => a.rotation.x = 0);
    PHOTO1.visible = false; RING1.visible = false;
    EX1.position.set(AX - 0.8, 2.55, -2.8); EX1.userData.pop(quiz ? 1 : (k - 2.2) / 0.3);
    const u = ease(clamp(k / 4.6)); look(AX + lerp(0.4, 0.3, u), lerp(2.4, 2.3, u), lerp(5.6, 4.6, u), AX + 0.3, 1.3, -2.4, 58);
    pin(Q1, 0.5, 3.4, 0.05); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.6; FILE1.visible = false; PHOTO1.visible = true; RING1.visible = c > 1.2; RING1.scale.setScalar(1 + Math.sin(c * 4) * 0.04);
    PHOTO1.position.set(AX + 0.4, 1.0, -2.6 + (1 - ease(clamp(c / 0.6))) * 0.5); PHOTO1.rotation.y = 0.1;
    const v = ease(clamp(c / 4.4)); look(AX + lerp(0.5, 0.42, v), lerp(2.6, 2.25, v), lerp(-1.2, -1.6, v), AX + 0.4, 1.0, -2.62, 56); }
  pin(tVisit, 1.05); pin(tPhoto, 1.05);
  if (!quiz) { tVisit.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tVisit.visible = false; tPhoto.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotDeal(t) { // 2段目 9〜17：主人公は、凄腕のドライバー。協力すれば、これまでの罪は帳消し
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.6; S.darken(0.6, '#0a0a10');
    DOM2.userData.arms[1].rotation.x = -0.5 - Math.sin(t * 2) * 0.1; hold(DOM2, WR2, 1, [0, -0.66, 0.05]); WR2.visible = true; DOM2.userData.head.rotation.y = -0.3;
    const u = ease(t / 4.3); look(BX + lerp(3.6, 3.2, u), lerp(1.9, 1.8, u), lerp(1.8, 1.2, u), BX + 0.4, 1.0, -2.6, 58); }
  else { const c = t - 4.3; S.aim(DSX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.7; S.darken(0.5, '#0a0a10'); WR2.visible = false;
    PAPERS2.forEach((p, i) => { const k = clamp((c - 0.6 - i * 0.35) / 0.3); p.userData.x.visible = k > 0; p.userData.x.scale.x = k; p.visible = c < 3.0 + i * 0.1 || k < 1; if (c > 3.0 + i * 0.1) p.visible = false; });
    const v = ease(clamp(c / 3.7)); look(DSX + lerp(0.2, 0.1, v), lerp(3.0, 2.8, v), lerp(0.4, 0.0, v), DSX, 0.9, -2.4, 56); }
  pin(tDriver, 1.05); pin(tDeal, 1.05);
  tDriver.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDriver.visible = false; tDeal.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotChase(t) { // 3段目 17〜25：雨の夜の大都市で、カーチェイス。敵は、車をはね飛ばす平べったい車
  base(); lift(0);
  S.aim(CX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.85, '#06080e');
  if (t < 4.3) { const x = CX - 8 + t * 5.0; LOW3.position.set(x, 0.03, -3); LOW3.rotation.set(0, Math.PI / 2, 0); CHS3.forEach((c, i) => { c.position.set(x - 5.5 - i * 5, 0.03, -3 - (i ? 2 : -1.2)); c.rotation.set(0, Math.PI / 2, 0); c.visible = true; }); VIC3.visible = false;
    look(x + 4.4, 3.2, 8.6, x - 3.4, 0.6, -3.2, 58); }
  else { const c = t - 4.3; const x = CX + 14 + c * 3.2; LOW3.position.set(x, 0.03, -3); LOW3.rotation.set(0, Math.PI / 2, 0); CHS3.forEach(c2 => c2.visible = false); VIC3.visible = true;
    const fl = clamp((c - 1.0) / 1.2); VIC3.position.set(x + 2.4 + fl * 2.6, 0.03 + Math.sin(fl * Math.PI) * 2.6, -3); VIC3.rotation.set(0, Math.PI / 2, -fl * 3.0);
    if (c < 1.0) VIC3.position.x = x + 4.4 - c * 2.0;
    const v = ease(clamp(c / 3.7)); look(x + lerp(1.4, 2.0, v), 2.6, 9.6, x + 1.8, 1.4, -3, 58); }
  RAIN.forEach(d => { const [a, b, c] = d.userData.s; d.position.set(cam.position.x + (a - 0.5) * 10, ((b * 6 - t * 9) % 6 + 6) % 6, cam.position.z - 2 - c * 6); });
  pin(tChase, 1.05); pin(tLow, 1.05);
  tChase.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tChase.visible = false; tLow.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHer(t) { // 4段目 25〜33：追いついた車の運転手は、あの恋人だった。でも彼女は、彼のことを覚えていない
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.85, '#06080e');
    const x = DX - 6 + t * 4.6; RC4.forEach((c, i) => { c.position.set(x + (i ? 0.6 + Math.sin(t * 2) * 0.4 : 0), 0.03, i ? -5.4 : -2.6); c.rotation.y = Math.PI / 2; });
    look(x + 5.6, 1.3, 1.2, x, 0.9, -4, 58); }
  else { const c = t - 4.3; S.aim(STX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.8, '#06080e');
    DOM4.userData.arms[0].rotation.x = -0.8 * ease(clamp(c / 0.8)); HER4.rotation.y = lerp(-0.9, 1.6, ease(clamp((c - 1.0) / 0.8)));
    QM4.position.set(STX + 1.25, 2.2, -3.4); QM4.userData.pop((c - 1.4) / 0.3);
    const v = ease(clamp(c / 3.7)); look(STX + lerp(0.2, 0.1, v), lerp(1.8, 1.75, v), lerp(1.6, 0.9, v), STX + 0.1, 1.4, -3.3, 56); }
  pin(tHer, 1.05); pin(tForget, 1.05);
  tHer.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHer.visible = false; tForget.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSeries(t) { // 5段目 33〜42：2013年の、アメリカ映画。人気カーアクションシリーズの、6作目
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.7, '#08080c');
    CAR5.rotation.y = 0.6 + t * 0.25; N2013.position.set(EX, 2.6, -2.8); N2013.userData.pop((t - 0.8) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(2.2, 2.0, u), lerp(4.6, 3.8, u), EX, 1.4, -2.8, 58); }
  else { const c = t - 4.3; S.aim(ROWX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.75, '#08080c'); SP5.intensity = c > 1.6 ? 8 : 0;
    ROW5.forEach((g, i) => g.visible = c > 0.15 + i * 0.25);
    N6.position.set(ROWX - 1.5, 2.3, -3); N6.userData.pop((c - 1.7) / 0.3);
    const v = ease(clamp(c / 4.7)); look(ROWX + lerp(2.4, 2.0, v), lerp(4.0, 3.8, v), lerp(5.2, 4.4, v), ROWX - 0.4, 0.8, -7.0, 62); }
  pin(t2013, 1.05); pin(t6th, 1.05);
  t2013.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2013.visible = false; t6th.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTank(t) { // 6段目 42〜49（決め手）：高速道路に、戦車が現れる。タイトルの後半は、ヨーロッパでの任務
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -5); S.hemi.intensity = 1.2; S.key.intensity = 1.2; qs.background.set('#b8d0e0'); qs.fog.color.set('#b8d0e0');
    const x = FX - 10 + t * 3.0; TANK.position.set(x, 4.25, -6.6); HWC6.forEach((g, i) => { g.position.set(x + 7 + i * 4.2 + t * (1.2 + i * 0.3), 4.25, i % 2 ? -3.2 : -7.4); g.visible = true; });
    SMOKE6.forEach((s, i) => { const u = (t * 0.6 + s.userData.s) % 1; s.position.set(x - 3.6 - u * 3, 4.6 + u * 1.4, -6.6 + (s.userData.s - 0.5) * 2); s.scale.setScalar(0.6 + u * 1.4); s.material.opacity = 0.6 * (1 - u); s.visible = true; });
    const u = ease(t / 3.4); look(x + lerp(2, 3, u), 8.0, 12.0, x + 3.0, 4.6, -6.0, 52); }
  else { const c = t - 3.4; S.aim(MPX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.6, '#0a0a10'); HWC6.forEach(g => g.visible = false); SMOKE6.forEach(s => s.visible = false);
    PINS6.forEach((p, i) => { const k = clamp((c - 0.3 - i * 0.35) / 0.25); p.visible = k > 0; p.position.y = 1.0 + (1 - k) * 0.6; });
    const v = ease(clamp(c / 3.6)); look(MPX + lerp(0.6, 0.4, v), lerp(3.0, 2.8, v), lerp(1.4, 0.8, v), MPX, 0.95, -2.5, 56); }
  pin(tTank, 1.05); pin(tEuro, 1.05);
  if (!late) tTank.userData.pop((t - 0.3) / 0.35); else tEuro.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（島のテラスに戻る）
  shotIsle(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotIsle(t, 0) },
  { a: 9, b: 17, f: shotDeal },
  { a: 17, b: 25, f: shotChase },
  { a: 25, b: 33, f: shotHer },
  { a: 33, b: 42, f: shotSeries },
  { a: 42, b: 49, f: shotTank },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '静かな島の暮らしに、<br>捜査官がやってくる。'],
  [4.6, 9.0, '写真に写っていたのは、<br>死んだはずの恋人。'],
  [9.2, 13.2, '主人公は、<br>凄腕のドライバー。'],
  [13.2, 17.0, '協力すれば、<br>これまでの罪は帳消し。'],
  [17.2, 21.0, '雨の夜の大都市で、<br>カーチェイス。'],
  [21.0, 25.0, '敵は、車をはね飛ばす<br>平べったい車。'],
  [25.2, 29.0, '追いついた車の運転手は、<br>あの恋人だった。'],
  [29.0, 33.0, 'でも彼女は、<br>彼のことを覚えていない。'],
  [33.2, 37.4, '2013年の、<br>アメリカ映画。'],
  [37.4, 41.8, '人気カーアクションシリーズの、<br>6作目。'],
  [42.2, 45.6, '高速道路に、<br>戦車が現れる。'],
  [45.6, 49.0, 'タイトルの後半は、<br>ヨーロッパでの任務。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ワイルド・スピード<br>EURO MISSION。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q249', v2: true, answer: 'ワイルド・スピード EURO MISSION',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 24910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.2, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [2.2, 'bubble'], [4.8, 'whoosh'], [5.8, 'meter', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.0, 'meter', 0.3], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.4, 'poof', 0.6], [25.0, 'whoosh'], [29.4, 'whoosh'], [31.0, 'bubble'], [33.0, 'whoosh'], [34.0, 'bubble'], [37.6, 'whoosh'], [39.0, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'meter', 0.4], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ワイルド・スピード': 'ワイルドスピード', 'EURO MISSION': 'ユーロミッション', '静かな島の暮らし': 'しずかなしまのくらし', '捜査官': 'そうさかん', '写真に写っていた': 'しゃしんにうつっていた', '死んだはずの恋人': 'しんだはずのこいびと', '主人公': 'しゅじんこう', '凄腕': 'すごうで', '協力すれば': 'きょうりょくすれば', 'これまでの罪': 'これまでのつみ', '帳消し': 'ちょうけし', '雨の夜の大都市': 'あめのよるのだいとし', '敵': 'てき', '車をはね飛ばす': 'くるまをはねとばす', '平べったい車': 'ひらべったいくるま', '追いついた車の運転手': 'おいついたくるまのうんてんしゅ', '彼女': 'かのじょ', '彼のこと': 'かれのこと', '覚えていない': 'おぼえていない', '2013年': 'にせんじゅうさんねん', 'アメリカ映画': 'アメリカえいが', '人気': 'にんき', '6作目': 'ろくさくめ', '高速道路': 'こうそくどうろ', '戦車が現れる': 'せんしゃがあらわれる', '後半': 'こうはん', '任務': 'にんむ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n静かな島の暮らしに、捜査官がやってくる。写真に写っていたのは、死んだはずの恋人。主人公は、凄腕のドライバー。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ワイルド・スピード<br>EURO MISSION', info: 'Netflix・Hulu｜映画・130分', answerSize: 100 });
