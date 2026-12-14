import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #236 オデッセイ（映画・アメリカ・2015年／日本公開2016年2月5日・141分。ディズニープラスで見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/odetsusei（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/59606/vod（ディズニープラス 見放題）で2026/12/14確認。
//   Filmarks 3.8・レビュー200,691件 filmarks.com/movies/59606）
// 確かめた事実（2026/12/14）：
//   ・ja.wikipedia.org オデッセイ (映画)：原題 The Martian。2015年のアメリカ映画、SF映画。監督 リドリー・スコット、主演 マット・デイモン。
//     原作 アンディ・ウィアー『火星の人』。上映時間141分。世界興行収入 約6.3億ドル、日本 35.4億円。
//     2035年、有人火星探査の調査隊が激しい砂嵐に襲われ撤退を決める。植物学者の主人公は飛来物とともに吹き飛ばされて行方不明になり、
//     死亡したと見なされて仲間は帰還する。しかし主人公は生きていて、4年後の次の調査隊が来るまで生き延びることを決意する。
//     居住ユニットの備蓄を確かめ、火星の土でジャガイモ畑を作り、水素と酸素から水を作る。
//     地球の担当者は衛星画像でソーラーパネルの清掃やローバーの移動に気づき、生存を確信する。昔の無人探査機を掘り出して地球と交信する
// 構成（ヒント6段）：1 すさまじい砂嵐で、チームは撤退・ひとりだけ、取り残された → 2 主人公は、植物の研究者・次の迎えが来るのは、4年後
//   → 3 基地の外は、息もできない世界・食べ物は、とても足りない → 4 遠い管制室が、彼の生存に気づく・古い探査機を掘り出して、交信を試みる
//   → 5 2015年の、アメリカのSF映画・主演マット・デイモン、監督リドリー・スコット → 6 決め手：舞台は火星、たったひとりのサバイバル・火星の土で、ジャガイモを育てる
// 救出の結末・仲間の決断・事故の中身は言わない。人物の名前・ミッション名・機関名は字幕・札・小物に出さない（旗・ロゴ・ワッペンは無地）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人と基地は汎用の3D
const S = quizStage({ bg: '#2a1a14', floor: '#8a4a2a', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(23610);

const SUIT = { skin: '#f0c8a8', hair: '#8a6a3a', shirt: '#eceae4', pants: '#eceae4' };
const CREW = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#c89a78'][i % 3], hair: ['#1a1410', '#4a3426', '#2a2018'][i % 3], shirt: '#eceae4', pants: '#eceae4', long: i === 1 });
const HAB_WEAR = { skin: '#f0c8a8', hair: '#8a6a3a', shirt: '#5a6a7a', pants: '#3a4250' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
// 宇宙服のヘルメット（顔の前が透明な球）とバックパック
function helmet(p, vis = 0.25) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), new THREE.MeshStandardMaterial({ color: '#d8e8f8', transparent: true, opacity: vis, roughness: 0.1, metalness: 0.3 })); h.position.y = 1.74; p.add(h);
  const bp = box(0.44, 0.56, 0.22, mat('#c8c8cc')); bp.position.set(0, 1.18, -0.25); p.add(bp); return p; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function rocks(cx, cz, n, w, d) { for (let i = 0; i < n; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + R() * 1.2), mat(['#7a3a22', '#8a4a2a', '#6a3020'][i % 3])); r.position.set(cx + (R() - 0.5) * w, 0.1, cz - R() * d); r.rotation.set(R(), R(), R()); qs.add(r); } }
function dune(cx, cz) { for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(8 + R() * 6, 12, 8), mat(['#9a5430', '#a85c34', '#8a4a2a'][i % 3])); m.scale.y = 0.25; m.position.set(cx - 30 + i * 12, 0, cz - 30 - R() * 15); qs.add(m); } }

// ---------- 1段目. 砂嵐の荒れ地（x=20）。白い服の4人が、小型ロケットへ走る。飛んできた板が1人をはじく → 砂に倒れたひとりの向こうで、ロケットが空へ ----------
const AX = 20;
dune(AX, -10); rocks(AX, -2, 16, 24, 20);
const SHIP1 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.6, 4.2, 12), mat('#d8d8dc')); b.position.y = 2.6; SHIP1.add(b); const n = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.6, 12), mat('#d8d8dc')); n.position.y = 5.5; SHIP1.add(n);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; const l = box(0.12, 1.2, 0.12, mat('#8a8a90')); l.position.set(Math.cos(a) * 1.6, 0.5, Math.sin(a) * 1.6); l.rotation.z = Math.cos(a) * 0.3; l.rotation.x = -Math.sin(a) * 0.3; SHIP1.add(l); }
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 10), gl('#ffb040', 0.9)); fl.rotation.x = Math.PI; fl.position.y = -0.4; fl.name = 'flame'; SHIP1.add(fl); }
SHIP1.position.set(AX + 3, 0, -12); qs.add(SHIP1);
const CREW1 = [0, 1, 2].map(i => helmet(person(CREW(i), AX + 1 + i * 0.8, -6 - i * 0.6, Math.PI * 0.85)));
const HERO1 = helmet(person(SUIT, AX - 0.6, -3.4, Math.PI * 0.85));
const PANEL1 = box(1.2, 0.05, 0.7, mat('#3a4a6a')); qs.add(PANEL1);
const DUST1 = []; for (let i = 0; i < 160; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.04 + R() * 0.05, 4, 3), gl(['#e8a060', '#c87a40', '#f0b878'][i % 3], 0.75)); d.userData = { y: R() * 5, z: -R() * 16 + 2, p: R() }; qs.add(d); DUST1.push(d); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tStorm = tag('すさまじい砂嵐で、チームは撤退', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tStorm);
const tLeft = tag('ひとりだけ、取り残された', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tLeft);

// ---------- 2段目. ドームの中の作業室（x=100）。植物の鉢と顕微鏡の机 → 壁にびっしり並ぶ、日数の線 ----------
const BX = 100;
room(BX, 10, 8, '#d8dce0', '#9aa0a8', -6);
{ const dk = box(3.4, 0.08, 1.0, mat('#c8ccd0')); dk.position.set(BX - 0.8, 0.85, -4.6); qs.add(dk); for (const a of [-1, 1]) { const l = box(0.08, 0.85, 0.9, mat('#8a8e94')); l.position.set(BX - 0.8 + a * 1.6, 0.42, -4.6); qs.add(l); }
  const mic = new THREE.Group(); const mb = box(0.3, 0.06, 0.3, mat('#2a2a30')); mic.add(mb); const ma = box(0.08, 0.5, 0.08, mat('#2a2a30')); ma.position.set(0, 0.28, -0.08); mic.add(ma); const mt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), mat('#5a5a64')); mt.position.set(0, 0.48, 0.02); mt.rotation.x = 0.5; mic.add(mt); mic.position.set(BX - 1.8, 0.9, -4.6); qs.add(mic);
  for (let i = 0; i < 4; i++) { const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.2, 10), mat('#a86a4a')); pt.position.set(BX - 0.8 + i * 0.4, 1.0, -4.6); qs.add(pt); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mat('#5aa85a')); lf.position.set(BX - 0.8 + i * 0.4, 1.2, -4.6); qs.add(lf); }
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 10, 24, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#e8eaee', side: THREE.BackSide })); arch.rotation.z = Math.PI / 2; arch.position.set(BX, 0, -2); qs.add(arch); }
const HERO2 = person(HAB_WEAR, BX - 1.4, -3.7, Math.PI); sit(HERO2, -0.3);
const WALLX = BX + 30;
room(WALLX, 8, 6, '#c8ccd2', '#8a8e94', -5);
const TALLY2 = []; for (let g = 0; g < 8; g++) for (let k = 0; k < 5; k++) { const st = box(0.03, 0.26, 0.01, mat('#2a2e3a')); if (k === 4) { st.rotation.z = 1.1; st.scale.y = 1.5; st.position.set(WALLX - 2.4 + (g % 4) * 1.3 + 0.24, 2.6 - Math.floor(g / 4) * 0.6, -4.88); } else st.position.set(WALLX - 2.4 + (g % 4) * 1.3 + k * 0.12, 2.6 - Math.floor(g / 4) * 0.6, -4.88); st.userData.i = g * 5 + k; qs.add(st); TALLY2.push(st); }
const HERO2B = person(HAB_WEAR, WALLX - 0.2, -3.2, Math.PI);
const N4Y = tag('4年', { size: 100, w: 300, h: 160, bg: '#e6b450', color: '#14161c', sx: 1.0 }); qs.add(N4Y);
const tBot = tag('主人公は、植物の研究者', { size: 46, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tBot);
const tWait = tag('次の迎えが来るのは、4年後', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tWait);

// ---------- 3段目. エアロックの扉（x=180）。扉が開くと、外は赤い荒れ地と薄い空。ヘルメットをかぶった男が一歩出る → 棚に残る、わずかな食料のパック ----------
const CX = 180;
dune(CX, -16); rocks(CX, -8, 14, 20, 14);
const DOOR3 = new THREE.Group(); { for (const s of [-1, 1]) { const fr = box(4, 3.2, 0.3, mat('#b8bcc4')); fr.position.set(s * 3.0, 1.6, 0); DOOR3.add(fr); } const tp = box(2.0, 0.8, 0.3, mat('#b8bcc4')); tp.position.set(0, 2.8, 0); DOOR3.add(tp); const ins = box(8, 3.2, 3, mat('#9aa0a8')); ins.position.set(0, 3.6, 1.6); DOOR3.add(ins); } DOOR3.position.set(CX, 0, -2); qs.add(DOOR3);
const HOLE3 = box(2.0, 2.4, 0.32, mat('#1a1a20')); HOLE3.position.set(CX, 1.2, -2); qs.add(HOLE3);
const LEAF3 = [-1, 1].map(s => { const d = box(1.0, 2.4, 0.1, mat('#d8dce0')); d.position.set(CX + s * 0.5, 1.2, -1.82); d.userData.s = s; qs.add(d); return d; });
const HERO3 = helmet(person(SUIT, CX, -1.2, Math.PI), 0.3);
const SHELFX = CX + 30;
room(SHELFX, 8, 6, '#d0d4da', '#8a8e94', -5);
{ for (let r = 0; r < 3; r++) { const sh = box(3, 0.06, 0.5, mat('#9aa0a8')); sh.position.set(SHELFX, 0.6 + r * 0.7, -4.6); qs.add(sh); } }
const FOOD3 = [0, 1, 2].map(i => { const p = box(0.3, 0.4, 0.2, mat(['#e8e4dc', '#c8d8e8', '#e8d8c0'][i])); p.position.set(SHELFX - 1.0 + i * 0.4, 0.84, -4.6); qs.add(p); return p; });
const HERO3B = person(HAB_WEAR, SHELFX + 0.8, -3.2, -2.6);
const tAir = tag('基地の外は、息もできない世界', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tAir);
const tFood = tag('食べ物は、とても足りない', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tFood);

// ---------- 4段目. 遠い管制室（x=260）。並んだ画面の前で、ひとりが画面の小さな点を指さす → 荒れ地で、砂に埋もれた古い機械を掘り出す宇宙服の男 ----------
const DX = 260;
room(DX, 12, 9, '#2a2e3a', '#3a3e48', -6);
const SCR4 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const s = box(1.6, 0.9, 0.06, gl(['#3a6a9a', '#2a5a7a', '#4a7a6a'][(r + c) % 3])); s.position.set(DX - 2.7 + c * 1.8, 1.8 + r * 1.05, -5.8); qs.add(s); SCR4.push(s); }
const BIG4 = box(2.4, 1.4, 0.06, gl('#a85c34')); BIG4.position.set(DX, 2.3, -5.7); qs.add(BIG4);
const DOT4 = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), gl('#ffffff')); DOT4.position.set(DX + 0.3, 2.2, -5.66); qs.add(DOT4);
{ const desk = box(8, 0.08, 1.2, mat('#4a4e58')); desk.position.set(DX, 0.8, -3.6); qs.add(desk); }
const STAFF4 = [-2, -0.6, 0.8, 2.2].map((x, i) => { const p = person({ skin: ['#e8c0a0', '#c89a78', '#f0c8a8', '#e0b898'][i], hair: ['#1a1410', '#2a2018', '#6a4a33', '#1a1a22'][i], shirt: ['#e8e4dc', '#5a7a9a', '#e8e4dc', '#8a6a5a'][i], pants: '#2a2e3a', long: i === 2 }, DX + x, -3.0, Math.PI); return p; });
const RING4 = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 24), gl('#ffe060')); RING4.position.set(DX + 0.3, 2.2, -5.65); qs.add(RING4);
const DIGX = DX + 34;
dune(DIGX, -14); rocks(DIGX, -6, 12, 20, 12);
const PROBE4 = new THREE.Group(); { const b = box(0.9, 0.5, 0.9, mat('#c8b890')); b.position.y = 0.25; PROBE4.add(b); for (let i = 0; i < 3; i++) { const pn = box(0.8, 0.03, 0.6, mat('#3a4a6a')); pn.position.set(Math.cos(i * 2.1) * 0.8, 0.1, Math.sin(i * 2.1) * 0.8); pn.rotation.y = -i * 2.1; PROBE4.add(pn); }
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 8, 0, Math.PI * 2, 0, 1.0), mat('#e8e8e8')); dish.position.y = 0.8; dish.rotation.x = Math.PI; dish.name = 'dish'; PROBE4.add(dish); const st = box(0.05, 0.4, 0.05, mat('#8a8a8a')); st.position.y = 0.6; PROBE4.add(st); }
PROBE4.position.set(DIGX, 0, -4); qs.add(PROBE4);
const SAND4 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 8), mat('#a85c34')); SAND4.scale.y = 0.6; SAND4.position.set(DIGX, 0, -4); qs.add(SAND4);
const HERO4 = helmet(person(SUIT, DIGX + 1.1, -3.4, -1.2), 0.3);
const SIG4 = tag('…ピッ', { size: 50, w: 240, h: 110, bg: 'rgba(20,22,28,.85)', color: '#7ae0a0', sx: 0.56 }); qs.add(SIG4);
const tNotice = tag('遠い管制室が、彼の生存に気づく', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tNotice);
const tProbe = tag('古い探査機を掘り出して、交信を試みる', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tProbe);

// ---------- 5段目. 映画館（x=340）。暗い客席とスクリーンの光、金色の 2015 → 星空に浮かぶフィルムのリール ----------
const EX = 340;
{ const fl = box(14, 0.04, 12, mat('#2a1e22')); fl.position.set(EX, 0.03, -2); qs.add(fl); const scr = box(8, 4, 0.1, gl('#e8d0b0')); scr.position.set(EX, 3, -7.8); scr.name = 'scr'; qs.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const st = box(0.7, 0.9, 0.6, mat('#8a2a2a')); st.position.set(EX - 3 + c * 1.0, 0.45 + r * 0.25, -2 + r * 1.1); qs.add(st); } }
const SCR5 = qs.getObjectByName('scr');
const N15 = tag('2015', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N15);
const REELX = EX + 30;
const STARS5 = []; for (let i = 0; i < 80; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 4, 3), gl('#ffffff')); s.position.set(REELX + (R() - 0.5) * 16, R() * 8, -8 - R() * 6); qs.add(s); STARS5.push(s); }
const REEL5 = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 32), mat('#b8bcc4')); d.rotation.x = Math.PI / 2; REEL5.add(d);
  for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 14), mat('#14161c')); h.rotation.x = Math.PI / 2; h.position.set(Math.cos(i * 1.256) * 0.55, Math.sin(i * 1.256) * 0.55, 0); REEL5.add(h); } }
REEL5.position.set(REELX, 2.2, -4); qs.add(REEL5);
const t2015 = tag('2015年の、アメリカのSF映画', { size: 44, w: 920, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2015);
const tStar = tag('主演マット・デイモン、監督リドリー・スコット', { size: 32, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tStar);

// ---------- 6段目. 決め手（x=420）。宇宙に浮かぶ赤い惑星 → ドームの中、土の畝に並ぶ緑の芽と、ライトの下でしゃがむ男 ----------
const FX = 420;
const PLANET6 = new THREE.Mesh(new THREE.SphereGeometry(3.2, 40, 30), new THREE.MeshStandardMaterial({ color: '#c0603a', roughness: 0.9 })); PLANET6.position.set(FX, 3.2, -10); qs.add(PLANET6);
const SPOTS6 = []; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.3 + R() * 0.5, 10, 8), mat(['#8a3a22', '#e08050', '#a04a2a'][i % 3])); const a = R() * 6.28, b = (R() - 0.5) * 2.4; s.position.set(Math.cos(a) * Math.cos(b) * 3.05, Math.sin(b) * 3.05, Math.sin(a) * Math.cos(b) * 3.05); s.scale.set(1, 1, 0.25); s.lookAt(0, 0, 0); PLANET6.add(s); }
const STARS6 = []; for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 4, 3), gl('#ffffff')); s.position.set(FX + (R() - 0.5) * 30, R() * 14 - 2, -16 - R() * 6); qs.add(s); STARS6.push(s); }
const FARMX = FX + 34;
room(FARMX, 10, 9, '#d8dce0', '#9aa0a8', -6);
const SPROUTS6 = []; for (let r = 0; r < 4; r++) { const bed = box(7, 0.2, 0.6, mat('#a85c34')); bed.position.set(FARMX, 0.12, -5 + r * 1.0); qs.add(bed);
  for (let c = 0; c < 10; c++) { const sp = new THREE.Group(); const st = box(0.03, 0.18, 0.03, mat('#4a8a3a')); st.position.y = 0.09; sp.add(st); for (const s of [-1, 1]) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), mat('#6ac85a')); lf.scale.set(1.4, 0.5, 0.8); lf.position.set(s * 0.06, 0.18, 0); sp.add(lf); } sp.position.set(FARMX - 3.1 + c * 0.68, 0.22, -5 + r * 1.0); sp.userData.d = (r * 10 + c) / 40; qs.add(sp); SPROUTS6.push(sp); } }
const GROW6 = []; for (let i = 0; i < 3; i++) { const l = box(2, 0.08, 0.3, gl('#f0d8ff')); l.position.set(FARMX - 2.6 + i * 2.6, 3.0, -3.6); qs.add(l); GROW6.push(l); }
const LG6 = new THREE.PointLight('#f0d0ff', 3, 9); LG6.position.set(FARMX, 2.8, -3.4); qs.add(LG6);
const POTATO6 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat('#b8945a')); POTATO6.scale.set(1.3, 0.9, 1); qs.add(POTATO6);
const HERO6 = person(HAB_WEAR, FARMX + 1.4, -1.8, Math.PI * 0.85);
const tMars = tag('舞台は火星、たったひとりのサバイバル', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tMars);
const tPotato = tag('火星の土で、ジャガイモを育てる', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tPotato);

// ---------- shots ----------
const ALL = [tStorm, tLeft, tBot, tWait, tAir, tFood, tNotice, tProbe, t2015, tStar, tMars, tPotato, Q1, N4Y, SIG4, N15];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotStorm(t, quiz = 0) { // 1段目 0〜9：すさまじい砂嵐で、チームは撤退。ひとりだけ、取り残された（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -6); S.hemi.intensity = 0.8; S.key.intensity = 0.5; qs.background.set('#a8603a'); qs.fog.color.set('#a8603a'); qs.fog.near = 6; qs.fog.far = 40;
  const k = quiz ? 3.0 : t;
  DUST1.forEach(d => { const u = (k * 0.9 + d.userData.p) % 1; d.position.set(AX - 10 + u * 20, d.userData.y + Math.sin(u * 9) * 0.2, d.userData.z); });
  const flame = SHIP1.getObjectByName('flame');
  if (k < 4.4) { SHIP1.position.y = 0; flame.visible = false;
    CREW1.forEach((p, i) => { p.position.set(AX + 1 + i * 0.8 + k * 0.25, 0, -6 - i * 0.6 - k * 0.5); poseWalk(p, k * 7 + i, 0.9); });
    HERO1.position.set(AX - 0.6 + Math.min(k, 2.6) * 0.25, 0, -3.4 - Math.min(k, 2.6) * 0.5); poseWalk(HERO1, k * 7, k < 2.6 ? 0.9 : 0);
    if (k > 2.6) { const f = ease(clamp((k - 2.6) / 0.8)); HERO1.rotation.z = -f * 1.3; HERO1.position.y = -f * 0.4; HERO1.position.x = AX - 0.6 + 0.65 - f * 1.2; }
    else HERO1.rotation.z = 0;
    PANEL1.position.set(AX + 4 - k * 1.6, 1.2 + Math.sin(k * 5) * 0.2, -4.6); PANEL1.rotation.set(k * 3, k * 2, 0); PANEL1.visible = k < 3.6;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(-2.2, -2.6, u), lerp(1.7, 1.8, u), lerp(1.8, 1.4, u), AX + 1.2, 1.3, -5.6, 58);
    pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.4; PANEL1.visible = false; CREW1.forEach(p => p.visible = false); flame.visible = true; flame.scale.y = 1 + Math.sin(c * 20) * 0.1;
    SHIP1.position.y = ease(clamp(c / 4.6)) * 14;
    HERO1.position.set(AX - 1.7, 0.25, -4.4); HERO1.rotation.z = 1.5; HERO1.userData.arms[0].rotation.x = -0.4 - Math.sin(c * 2) * 0.3;
    const v = ease(clamp(c / 4.6)); look(AX - 1.0, lerp(1.3, 1.4, v), lerp(-0.4, -0.7, v), AX - 0.2, lerp(0.8, 3.4, v), -8, 62);
    if (quiz) { CREW1.forEach(p => p.visible = true); pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(1); } }
  if (quiz) { CREW1.forEach(p => p.visible = true); }
  pin(tStorm, 1.05); pin(tLeft, 1.05);
  if (!quiz) { tStorm.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tStorm.visible = false; tLeft.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotLab(t) { // 2段目 9〜17：主人公は、植物の研究者。次の迎えが来るのは、4年後
  base(); lift(0); CREW1.forEach(p => p.visible = true);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    HERO2.userData.arms[1].rotation.x = -1.2 - Math.sin(t * 3) * 0.1; HERO2.userData.head.rotation.x = 0.3;
    const u = ease(t / 4.3); look(BX + lerp(1.2, 0.9, u), lerp(1.9, 1.85, u), lerp(-1.2, -1.6, u), BX - 1.0, 1.1, -4.3, 56); }
  else { const c = t - 4.3; S.aim(WALLX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
    TALLY2.forEach(s => s.visible = s.userData.i < 8 + c * 12);
    HERO2B.userData.arms[1].rotation.x = -2.0; HERO2B.userData.head.rotation.x = -0.15;
    N4Y.position.set(WALLX + 1.1, 2.05, -4.4); N4Y.userData.pop((c - 1.0) / 0.3);
    const v = ease(clamp(c / 3.7)); look(WALLX + lerp(1.4, 1.2, v), lerp(2.0, 1.95, v), lerp(0.6, 0.2, v), WALLX, 1.9, -4.6, 58); }
  pin(tBot, 1.05); pin(tWait, 1.05);
  tBot.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBot.visible = false; tWait.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotAir(t) { // 3段目 17〜25：基地の外は、息もできない世界。食べ物は、とても足りない
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -4); S.hemi.intensity = 0.9; S.key.intensity = 1.0; qs.background.set('#d8a080'); qs.fog.color.set('#d8a080'); qs.fog.near = 12; qs.fog.far = 70;
    const o = ease(clamp((t - 0.4) / 1.2)); LEAF3.forEach(d => d.position.x = CX + d.userData.s * (0.5 + o * 0.95)); HOLE3.visible = false;
    const w = ease(clamp((t - 1.4) / 2.4)); HERO3.position.set(CX, 0, lerp(-1.2, -3.6, w)); poseWalk(HERO3, t * 4, w > 0 && w < 1 ? 0.5 : 0);
    const u = ease(t / 4.3); look(CX + lerp(0.4, 0.3, u), lerp(1.8, 1.9, u), lerp(1.6, 1.0, u), CX, 1.4, -5, 58); }
  else { const c = t - 4.3; S.aim(SHELFX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#10141c');
    HERO3B.userData.arms[0].rotation.x = -1.3; HERO3B.userData.head.rotation.x = 0.2; FOOD3.forEach((f, i) => f.position.y = 0.84);
    const v = ease(clamp(c / 3.7)); look(SHELFX + lerp(0.2, 0.0, v), lerp(1.9, 1.8, v), lerp(-0.2, -0.8, v), SHELFX - 0.1, 1.1, -4.2, 58); }
  pin(tAir, 1.05); pin(tFood, 1.05);
  tAir.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAir.visible = false; tFood.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotControl(t) { // 4段目 25〜33：遠い管制室が、彼の生存に気づく。古い探査機を掘り出して、交信を試みる
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.6, '#04060c');
    SCR4.forEach((s, i) => s.material.color.setHSL(0.55 + (i % 3) * 0.04, 0.5, 0.35 + Math.sin(t * 2 + i) * 0.05));
    STAFF4[1].userData.arms[1].rotation.x = t > 1.0 ? -2.0 : -0.3; STAFF4.forEach((p, i) => { if (i !== 1) p.userData.head.rotation.y = t > 1.6 ? (i < 1 ? -0.5 : 0.4) : 0; });
    RING4.visible = t > 1.2; RING4.scale.setScalar(1 + Math.sin(t * 6) * 0.15);
    const u = ease(t / 4.3); look(DX + lerp(0.6, 0.4, u), lerp(2.0, 2.0, u), lerp(0.8, 0.2, u), DX, 1.9, -5, 58); }
  else { const c = t - 4.3; S.aim(DIGX, -4); S.hemi.intensity = 0.9; S.key.intensity = 1.0; qs.background.set('#d8a080'); qs.fog.color.set('#d8a080'); qs.fog.near = 12; qs.fog.far = 70;
    const d = ease(clamp(c / 2.4)); SAND4.scale.set(1 - d * 0.6, 0.6 - d * 0.45, 1 - d * 0.6); PROBE4.position.y = -0.5 + d * 0.5;
    HERO4.userData.arms.forEach(a => a.rotation.x = -1.0 - Math.abs(Math.sin(c * 5)) * 0.5 * (1 - d)); HERO4.userData.head.rotation.x = 0.3;
    PROBE4.getObjectByName('dish').rotation.z = c > 2.6 ? Math.sin(c * 2) * 0.4 : 0;
    SIG4.position.set(DIGX - 0.2, 1.8, -4); SIG4.userData.pop((c - 2.6) / 0.3);
    const v = ease(clamp(c / 3.7)); look(DIGX + lerp(2.4, 2.2, v), lerp(1.8, 1.7, v), lerp(-0.6, -1.0, v), DIGX + 0.4, 0.8, -3.9, 58); }
  pin(tNotice, 1.05); pin(tProbe, 1.05);
  tNotice.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNotice.visible = false; tProbe.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2015年の、アメリカのSF映画。主演マット・デイモン、監督リドリー・スコット
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.9, '#04040a');
    SCR5.material.color.setHSL(0.06 + Math.sin(t) * 0.02, 0.5, 0.65 + Math.sin(t * 3) * 0.05);
    N15.position.set(EX, 3.0, -7.4); N15.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.3, u), lerp(2.6, 1.6, u), EX, 2.4, -7.6, 58); }
  else { const c = t - 4.3; S.aim(REELX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.9; S.darken(0.9, '#04040a');
    REEL5.rotation.z = -c * 1.5;
    const v = ease(clamp(c / 4.7)); look(REELX + lerp(0.6, 0.3, v), lerp(2.4, 2.3, v), lerp(0.6, 0.0, v), REELX, 2.2, -4, 56); }
  pin(t2015, 1.05); pin(tStar, 1.05);
  t2015.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2015.visible = false; tStar.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMars(t) { // 6段目 42〜49（決め手）：舞台は火星、たったひとりのサバイバル。火星の土で、ジャガイモを育てる
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -10); S.hemi.intensity = 0.4; S.key.intensity = 1.6; qs.background.set('#04050a'); qs.fog.color.set('#04050a'); qs.fog.near = 60; qs.fog.far = 200;
    PLANET6.rotation.y = t * 0.15;
    const u = ease(t / 3.4); look(FX + lerp(0.8, 0.4, u), lerp(3.4, 3.3, u), lerp(2.6, 1.6, u), FX, 3.2, -10, 56); }
  else { const c = t - 3.4; S.aim(FARMX, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
    SPROUTS6.forEach(sp => { const g = ease(clamp((c - sp.userData.d * 1.6) / 0.6)); sp.scale.setScalar(0.2 + g * 1.0); });
    HERO6.userData.legs.forEach(l => l.rotation.x = -1.2); HERO6.position.y = -0.3; HERO6.userData.arms[0].rotation.x = -1.4; HERO6.userData.head.rotation.x = 0.3;
    POTATO6.position.set(FARMX + 1.25, 1.0, -1.45);
    const v = ease(clamp(c / 3.6)); look(FARMX + lerp(2.8, 2.5, v), lerp(2.2, 2.1, v), lerp(1.0, 0.6, v), FARMX + 0.2, 0.7, -3.0, 58); }
  pin(tMars, 1.05); pin(tPotato, 1.05);
  if (!late) tMars.userData.pop((t - 0.3) / 0.35); else tPotato.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（砂嵐の荒れ地に戻る）
  shotStorm(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotStorm(t, 0) },
  { a: 9, b: 17, f: shotLab },
  { a: 17, b: 25, f: shotAir },
  { a: 25, b: 33, f: shotControl },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotMars },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'すさまじい砂嵐で、<br>チームは撤退。'],
  [4.6, 9.0, 'ひとりだけ、<br>取り残された。'],
  [9.2, 13.2, '主人公は、<br>植物の研究者。'],
  [13.2, 17.0, '次の迎えが来るのは、<br>4年後。'],
  [17.2, 21.0, '基地の外は、<br>息もできない世界。'],
  [21.0, 25.0, '食べ物は、<br>とても足りない。'],
  [25.2, 29.0, '遠い管制室が、<br>彼の生存に気づく。'],
  [29.0, 33.0, '古い探査機を掘り出して、<br>交信を試みる。'],
  [33.2, 37.4, '2015年の、<br>アメリカのSF映画。'],
  [37.4, 41.8, '主演マット・デイモン、<br>監督リドリー・スコット。'],
  [42.2, 45.6, '舞台は火星、<br>たったひとりのサバイバル。'],
  [45.6, 49.0, '火星の土で、<br>ジャガイモを育てる。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>オデッセイ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q236', v2: true, answer: 'オデッセイ',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 23610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 3.0, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.4], [0.3, 'whoosh'], [3.0, 'poof', 0.6], [4.6, 'whoosh'], [5.0, 'drone', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [17.6, 'poof', 0.4], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.2, 'meter', 0.4], [29.4, 'whoosh'], [31.6, 'bubble'], [33.0, 'whoosh'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'オデッセイ': 'オデッセイ', 'すさまじい砂嵐': 'すさまじいすなあらし', 'チームは撤退': 'チームはてったい', '取り残された': 'とりのこされた', '主人公': 'しゅじんこう', '植物の研究者': 'しょくぶつのけんきゅうしゃ', '次の迎え': 'つぎのむかえ', '来る': 'くる', '4年後': 'よねんご', '基地の外': 'きちのそと', '息もできない世界': 'いきもできないせかい', '食べ物': 'たべもの', '足りない': 'たりない', '遠い管制室': 'とおいかんせいしつ', '彼の生存に気づく': 'かれのせいぞんにきづく', '古い探査機': 'ふるいたんさき', '掘り出して': 'ほりだして', '交信を試みる': 'こうしんをこころみる', '2015年': 'にせんじゅうごねん', 'アメリカのSF映画': 'アメリカのエスエフえいが', '主演': 'しゅえん', '監督': 'かんとく', '舞台は火星': 'ぶたいはかせい', '火星の土': 'かせいのつち', '育てる': 'そだてる', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nすさまじい砂嵐で、チームは撤退。ひとりだけ、取り残された。主人公は、植物の研究者。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '洋画', '映画好き', 'SF映画'],
  },
});
applyQuizCards({ answer: 'オデッセイ', info: 'Disney+｜映画・141分', answerSize: 130 });
