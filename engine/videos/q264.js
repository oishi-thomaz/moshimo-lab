import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #264 ベイビー・ドライバー（映画・イギリス／アメリカ・2017年／日本公開2017年8月19日・113分。Prime Video・U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/baby-driver（定額：Amazon Prime Video・Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/63840/vod（Prime Video・U-NEXT・Hulu 見放題）で2026/12/19確認。
//   Filmarks 4.0・レビュー196,332件 filmarks.com/movies/63840）
// 確かめた事実（2026/12/19）：
//   ・Filmarks の作品ページのあらすじ：天才的なドライビング・センスを買われ、犯罪組織の“逃がし屋”として活躍する若きドライバー、通称「ベイビー」。
//     子供のころの事故の後遺症で耳鳴りが激しいが、音楽にノって外界から完璧に遮断されると、耳鳴りは消える。運命の女の子と出会い、犯罪現場から足を洗うことを決意。
//     しかし組織のボスに彼女の存在を嗅ぎ付けられ、無謀な強盗に手を貸すことになる（上映日 2017年08月19日・イギリス アメリカ・113分・アクション 音楽）
//   ・ja.wikipedia.org ベイビー・ドライバー：2017年公開のアクション映画。監督エドガー・ライト。冒頭、青年が車内で音楽にノっている間に3人組が銀行に押し入り、
//     青年の車で逃走。仕事中にお気に入りの音楽を聴く。必要なこと以外は言葉を発しない。ウェイトレスのデボラと出会う。
//     ボスは彼を手放す気はない。冒頭のカーチェイスは赤いスバル・インプレッサWRX。第90回アカデミー賞で音響編集賞・録音賞・編集賞にノミネート
// 構成（ヒント6段）：1 銀行の前で、赤い車が待っている・運転席の青年は、音楽にノっている → 2 主人公は、無口な若いドライバー・仕事は、強盗の逃がし屋
//   → 3 子どもの頃の事故で、耳鳴りが止まない・音楽を聴いている間だけ、それが消える → 4 食堂で出会った、ウェイトレスに恋をする・足を洗いたいのに、ボスが手放してくれない
//   → 5 2017年の、イギリスとアメリカの映画・カーチェイスが、音楽のリズムに合わせて進む → 6 決め手：主人公のあだ名は、赤ちゃん・タイトルは、そのあだ名＋運転手
// 結末・強盗の行方は言わない。人物の名前は6段目まで出さない（あだ名の意味だけ）。銀行・店の看板は文字なし。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人と車は汎用の3D
const S = quizStage({ bg: '#1e2430', floor: '#3a3a42', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(26410);

const BOY = { skin: '#f0c8a8', hair: '#6a4a2a', shirt: '#2a2a30', pants: '#3a4a6a' };
const CREW = (i) => ({ skin: ['#e8c0a0', '#c89878', '#f0c8a8'][i], hair: ['#1a1410', '#1a1410', '#3a2a1a'][i], shirt: '#1a1a20', pants: '#1a1a20', long: i === 2 });
const WAIT = { skin: '#f4d0b8', hair: '#3a2418', shirt: '#e8e4f0', pants: '#e8a8b8', long: true, skirt: true };
const BOSS = { skin: '#e8c0a0', hair: '#5a5a5a', shirt: '#2a2e3a', pants: '#2a2e3a', tie: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function car(col, police = false) { const g = new THREE.Group(); const b = box(3.6, 0.7, 1.7, mat(col)); b.position.y = 0.6; g.add(b);
  const tp = box(1.9, 0.55, 1.5, mat(col)); tp.position.set(-0.2, 1.22, 0); g.add(tp);
  for (const s of [-1, 1]) { const w = box(1.7, 0.4, 0.04, gl('#2a3a4a')); w.position.set(-0.2, 1.24, s * 0.76); g.add(w); for (const x of [-1.1, 1.1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), mat('#111')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.32, s * 0.86); g.add(wh); } }
  const ws = box(0.04, 0.5, 1.4, gl('#3a4a5a')); ws.position.set(0.76, 1.2, 0); g.add(ws);
  if (police) { const sr = box(0.8, 0.16, 0.3, gl('#3060ff')); sr.position.set(-0.2, 1.58, 0); g.add(sr); g.userData.siren = sr; }
  qs.add(g); return g; }
function earbuds(p) { for (const s of [-1, 1]) { const e = box(0.06, 0.1, 0.06, mat('#f4f4f4')); e.position.set(s * 0.22, 1.72, 0.02); p.add(e); } }
function notes(n, col = '#e6b450') { const a = []; for (let i = 0; i < n; i++) { const t = tag(['♪', '♫'][i % 2], { size: 70, w: 120, h: 120, bg: 'rgba(0,0,0,0)', color: col, sx: 0.32 }); t.userData.p = i / n; qs.add(t); a.push(t); } return a; }

// ---------- 1段目. 昼の街の銀行の前（x=20）。赤い車がエンジンをかけたまま待つ → 運転席の青年が、イヤホンで音楽にノる ----------
const AX = 20;
{ const g = box(40, 0.04, 20, mat('#5a5a62')); g.position.set(AX, 0.02, -6); qs.add(g); const walk = box(40, 0.14, 4, mat('#a8a8b0')); walk.position.set(AX, 0.07, -9); qs.add(walk);
  const bank = box(12, 7, 3, mat('#d8d0c0')); bank.position.set(AX, 3.5, -12.5); qs.add(bank);
  for (let i = 0; i < 4; i++) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 5, 14), mat('#f0ece0')); col.position.set(AX - 4.2 + i * 2.8, 2.5, -10.8); qs.add(col); }
  const step = box(10, 0.4, 1.2, mat('#e8e4d8')); step.position.set(AX, 0.2, -10.6); qs.add(step); const door = box(1.6, 2.6, 0.05, mat('#3a3a40')); door.position.set(AX, 1.5, -10.98); qs.add(door); }
const CAR1 = car('#c8202a'); CAR1.position.set(AX, 0, -6.2);
const DRV1 = person(BOY, AX + 0.2, -5.85, Math.PI / 2); sit(DRV1, -0.05); earbuds(DRV1);
const NOTES1 = notes(4);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tWait = tag('銀行の前で、赤い車が待っている', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tWait);
const tGroove = tag('運転席の青年は、音楽にノっている', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tGroove);

// ---------- 2段目. 黒い服の3人が車へ走りこむ（x=20 の続き）→ 高速道路（x=100）、パトカーをかわして走る赤い車 ----------
const CREW2 = [0, 1, 2].map(i => person(CREW(i), AX - 1 + i, -9.6, Math.PI));
const BAG2 = CREW2.map(() => { const b = box(0.4, 0.3, 0.26, mat('#2a2a2a')); qs.add(b); return b; });
const BX = 100;
{ const road = box(80, 0.04, 14, mat('#3a3a40')); road.position.set(BX, 0.02, -6); qs.add(road);
  for (let i = 0; i < 20; i++) { const ln = box(1.6, 0.02, 0.12, mat('#f0f0f0')); ln.position.set(BX - 38 + i * 4, 0.05, -6); qs.add(ln); }
  for (let i = 0; i < 10; i++) { const h = 6 + R() * 8; const b = box(4, h, 4, mat(['#4a4e60', '#5a5468'][i % 2])); b.position.set(BX - 30 + i * 6.5, h / 2, -18); qs.add(b); } }
const CAR2 = car('#c8202a');
const COPS2 = [car('#f0f0f0', true), car('#f0f0f0', true)];
const tWho = tag('主人公は、無口な若いドライバー', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tWho);
const tJob = tag('仕事は、強盗の逃がし屋', { size: 46, w: 900, bg: '#e24050', sx: 1.9 }); qs.add(tJob);

// ---------- 3段目. 白い部屋（x=180）、耳をおさえる青年と、広がるギザギザの波 → 青年がイヤホンをつけると、波が静まり音符が流れる ----------
const CX = 180;
room(CX, 8, 7, '#c8ccd4', '#8a8e98', -5);
const BOY3 = person(BOY, CX, -2.6, 0);
const BUDS3 = []; for (const s of [-1, 1]) { const e = box(0.06, 0.1, 0.06, mat('#f4f4f4')); BOY3.userData.head.add(e); e.position.set(s * 0.22, 0.24, 0.02); BUDS3.push(e); }
const WAVE3 = []; for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 4, 12), gl('#e24050', 0.8)); qs.add(r); WAVE3.push(r); }
const NOTES3 = notes(5, '#2e9ad8');
const tRing = tag('子どもの頃の事故で、耳鳴りが止まない', { size: 35, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tRing);
const tMusic = tag('音楽を聴いている間だけ、それが消える', { size: 35, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tMusic);

// ---------- 4段目. 夜の食堂（x=260）、カウンター越しに笑うウェイトレス → 奥の席（x=290）、スーツの男が指をさし、青年がうつむく ----------
const DX = 260;
room(DX, 10, 8, '#e8d0b0', '#c84a4a', -5);
{ const ct = box(5, 1.0, 0.8, mat('#e8e4dc')); ct.position.set(DX, 0.5, -3.2); qs.add(ct); const top = box(5.1, 0.08, 0.9, mat('#c83a3a')); top.position.set(DX, 1.04, -3.2); qs.add(top);
  for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 14), mat('#c83a3a')); st.position.set(DX - 1.8 + i * 1.2, 0.75, -2.3); qs.add(st); }
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), gl('#ffe0a0')); l.position.set(DX - 1.6 + i * 1.6, 3.2, -3); qs.add(l); } }
const WAIT4 = person(WAIT, DX + 0.3, -3.9, 0);
const BOY4 = person(BOY, DX - 0.6, -2.3, Math.PI); sit(BOY4, 0.1);
const CUP4 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.14, 12), mat('#f4f0e6')); CUP4.position.set(DX - 0.5, 1.15, -3.0); qs.add(CUP4);
const HRT4 = tag('♥', { size: 90, w: 160, h: 160, bg: 'rgba(0,0,0,0)', color: '#ff5a8a', sx: 0.42 }); qs.add(HRT4);
const BTX = DX + 30;
room(BTX, 9, 7, '#5a3a3a', '#3a2a2a', -5);
{ const tb = box(1.8, 0.08, 1.0, mat('#c8c0b0')); tb.position.set(BTX, 0.78, -2.8); qs.add(tb); const seat = box(2.2, 1.0, 0.5, mat('#8a2a2a')); seat.position.set(BTX, 0.5, -3.7); qs.add(seat); const seat2 = seat.clone(); seat2.position.z = -1.9; qs.add(seat2); }
const BOSS4 = person(BOSS, BTX, -3.5, 0); sit(BOSS4, -0.2);
const BOY4B = person(BOY, BTX, -2.1, Math.PI); sit(BOY4B, -0.2);
const tLove = tag('食堂で出会った、ウェイトレスに恋をする', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tLove);
const tBoss = tag('足を洗いたいのに、ボスが手放してくれない', { size: 33, w: 1040, bg: '#e24050', sx: 2.25 }); qs.add(tBoss);

// ---------- 5段目. 夜の部屋（x=340）テレビ 2017 → 夜の立体駐車場（x=370）、音のバーに合わせて曲がる赤い車 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N17 = tag('2017', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N17);
const PKX = EX + 30;
{ const fl = box(30, 0.04, 20, mat('#5a5a60')); fl.position.set(PKX, 0.02, -6); qs.add(fl); const ce = box(30, 0.3, 20, mat('#6a6a70')); ce.position.set(PKX, 3.4, -6); qs.add(ce);
  for (let i = 0; i < 6; i++) { const p = box(0.5, 3.4, 0.5, mat('#8a8a90')); p.position.set(PKX - 7.5 + i * 3, 1.7, -9); qs.add(p); const l = box(1.2, 0.1, 0.3, gl('#f0f0ff')); l.position.set(PKX - 7.5 + i * 3, 3.2, -5); qs.add(l); } }
const CAR5 = car('#c8202a');
const BARS5 = []; for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1, 0.2), gl('#e6b450')); b.position.set(PKX - 3.2 + i * 0.8, 0.5, -9.4); qs.add(b); BARS5.push(b); }
const tYear = tag('2017年の、イギリスとアメリカの映画', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tYear);
const tBeat = tag('カーチェイスが、音楽のリズムに合わせて進む', { size: 32, w: 1060, bg: '#e24050', sx: 2.3 }); qs.add(tBeat);

// ---------- 6段目. 決め手（x=420）。ほ乳びんと、ハンドル → マス2つ（x=450）：あだ名（赤ちゃん）＋運転手 ----------
const FX = 420;
{ const wall = box(12, 8, 0.2, mat('#2a1a24')); wall.position.set(FX, 4, -3.2); qs.add(wall); }
const BOTTLE6 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 18), gl('#f4f8ff', 0.9)); BOTTLE6.add(b); const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.55, 18), mat('#ffffff')); milk.position.y = -0.16; BOTTLE6.add(milk);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 18), mat('#7ac8f0')); cap.position.y = 0.5; BOTTLE6.add(cap); const nip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), mat('#f0c890')); nip.scale.y = 1.6; nip.position.y = 0.72; BOTTLE6.add(nip); }
BOTTLE6.position.set(FX - 1.0, 2.0, -2.6); qs.add(BOTTLE6);
const WHEEL6 = new THREE.Group(); { const r = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 30), mat('#2a2a2a')); WHEEL6.add(r); for (let i = 0; i < 3; i++) { const s = box(0.08, 0.55, 0.06, mat('#3a3a3a')); s.position.y = -0.27; const g = new THREE.Group(); g.add(s); g.rotation.z = i * 2.09; WHEEL6.add(g); } const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16), mat('#c8202a')); hub.rotation.x = Math.PI / 2; WHEEL6.add(hub); }
WHEEL6.position.set(FX + 1.0, 2.0, -2.6); qs.add(WHEEL6);
const PLUS6 = tag('＋', { size: 100, w: 140, h: 140, bg: 'rgba(0,0,0,0)', color: '#ffffff', sx: 0.4 }); qs.add(PLUS6);
const TX = FX + 30;
{ const wall = box(12, 8, 0.2, mat('#1a1418')); wall.position.set(TX, 4, -3.2); qs.add(wall); }
const TILES6 = [0, 1].map(i => { const g = new THREE.Group(); const t = box(1.7, 1.3, 0.14, mat(i === 0 ? '#e24050' : '#f4f0e6')); g.add(t);
  const lb = tag(i === 0 ? '赤ちゃん' : '運転手', { size: 44, w: 260, h: 100, bg: 'rgba(0,0,0,0)', color: i === 0 ? '#ffffff' : '#14161c', sx: 0.95 }); lb.position.set(0, 0, 0.12); lb.userData.pop(1); g.add(lb);
  g.position.set(TX - 1.0 + i * 2.0, 2.0, -3); qs.add(g); return g; });
const tNick = tag('主人公のあだ名は、赤ちゃん', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tNick);
const tTitle = tag('タイトルは、そのあだ名＋運転手', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tWait, tGroove, tWho, tJob, tRing, tMusic, tLove, tBoss, tYear, tBeat, tNick, tTitle, Q1, HRT4, N17, PLUS6, ...NOTES1, ...NOTES3];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }
function flow(arr, t, x, y, z, spread = 0.8) { arr.forEach((n, i) => { const k = (t * 0.45 + n.userData.p) % 1; n.position.set(x + Math.sin(k * 6 + i) * spread * 0.4, y + k * 1.2, z); n.userData.pop(1); n.scale.multiplyScalar(1 - k * 0.3); }); }

function shotBank(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -6); S.hemi.intensity = 1.25; S.key.intensity = 1.2; qs.background.set('#a8c8e8'); qs.fog.color.set('#a8c8e8');
  const k = quiz ? 3.0 : t;
  CAR1.position.y = Math.abs(Math.sin(k * 12)) * 0.015;
  DRV1.userData.head.rotation.x = Math.sin(k * 7) * 0.12; DRV1.userData.head.rotation.z = Math.sin(k * 3.5) * 0.08; DRV1.userData.arms.forEach((a, i) => a.rotation.x = -1.2 + Math.sin(k * 7 + i * 3) * 0.15);
  CREW2.forEach(p => p.visible = false); BAG2.forEach(b => b.visible = false);
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(-4.6, -4.0, u), lerp(2.6, 2.4, u), lerp(1.8, 1.2, u), AX, 1.0, -7.2, 58);
    pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(1.0, 0.8, v), lerp(2.3, 2.2, v), lerp(-3.0, -3.4, v), AX + 0.2, 1.35, -5.85, 54);
    flow(NOTES1, k, AX + 0.7, 1.9, -5.3); if (quiz) { pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(1); NOTES1.forEach(n => n.visible = false); } }
  pin(tWait, 1.05); pin(tGroove, 1.05);
  if (!quiz) { tWait.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tWait.visible = false; tGroove.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotChase(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(AX, -6); S.hemi.intensity = 1.25; S.key.intensity = 1.2; qs.background.set('#a8c8e8'); qs.fog.color.set('#a8c8e8');
    CREW2.forEach((p, i) => { p.visible = true; const u = ease(clamp((t - 0.3 * i) / 2.2)); p.position.set(AX - 1 + i + (AX - 0.6 - (AX - 1 + i)) * u * 0.6, 0, lerp(-9.6, -7.2, u)); p.rotation.y = 0; poseWalk(p, t * 10 + i, u < 1 ? 1 : 0);
      BAG2[i].visible = true; BAG2[i].position.set(p.position.x + 0.32, 0.8, p.position.z); });
    DRV1.userData.head.rotation.x = Math.sin(t * 7) * 0.12;
    const u = ease(t / 4.3); look(AX + lerp(4.0, 3.6, u), lerp(2.0, 1.9, u), lerp(-1.0, -1.6, u), AX - 0.4, 1.0, -7.6, 58); }
  else { const c = t - 4.3; S.aim(BX, -6); S.hemi.intensity = 1.2; S.key.intensity = 1.1; qs.background.set('#f0b080'); qs.fog.color.set('#f0b080');
    const x = BX - 6 + c * 4; CAR2.position.set(x, 0, -6 + Math.sin(c * 2.4) * 2.2); CAR2.rotation.y = -Math.cos(c * 2.4) * 0.5;
    COPS2.forEach((p, i) => { p.position.set(x - 5 - i * 4, 0, -6 + Math.sin(c * 2.4 - 1 - i) * 2.2); p.rotation.y = -Math.cos(c * 2.4 - 1 - i) * 0.5; p.userData.siren.material.color.set(Math.sin(c * 14 + i) > 0 ? '#ff2a2a' : '#3060ff'); });
    look(x + 3.4, 3.0, 2.6, x - 1.2, 0.6, -6, 60); }
  pin(tWho, 1.05); pin(tJob, 1.05);
  tWho.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWho.visible = false; tJob.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotEars(t) { // 3段目 17〜25
  base(); lift(0); S.aim(CX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
  const calm = t > 4.3;
  BUDS3.forEach(b => b.visible = calm);
  if (!calm) { BOY3.userData.arms.forEach((a, i) => { a.rotation.x = -2.6; a.rotation.z = (i ? -1 : 1) * 0.75; }); BOY3.userData.head.rotation.x = 0.25; BOY3.position.x = CX + Math.sin(t * 30) * 0.01;
    WAVE3.forEach((w, i) => { const k = (t * 0.9 + i / 4) % 1; w.position.set(CX, 1.75, -3.0); w.scale.setScalar(0.9 + k * 2.2); w.material.opacity = 0.9 * (1 - k); w.rotation.y = 0; w.visible = true; }); }
  else { const c = t - 4.3; BOY3.userData.arms.forEach(a => { a.rotation.x = -0.1; a.rotation.z = 0; }); BOY3.userData.head.rotation.x = Math.sin(c * 6) * 0.1; BOY3.userData.head.rotation.z = Math.sin(c * 3) * 0.08;
    WAVE3.forEach(w => w.visible = false); flow(NOTES3, c, CX, 2.0, -2.4, 1.6); }
  const u = ease(clamp(t / 8)); look(CX + lerp(0.8, 0.5, u), lerp(1.8, 1.75, u), lerp(0.6, -0.2, u), CX, 1.5, -2.6, 58);
  pin(tRing, 1.05); pin(tMusic, 1.05);
  tRing.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRing.visible = false; tMusic.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDiner(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.3, '#1a0c0c');
    WAIT4.userData.arms[0].rotation.x = -0.9; WAIT4.userData.head.rotation.z = Math.sin(t * 2) * 0.1; BOY4.userData.head.rotation.x = -0.1;
    HRT4.position.set(DX - 0.1, 1.75, -3.0); HRT4.userData.pop((t - 1.6) / 0.3);
    const u = ease(t / 4.3); look(DX + lerp(2.4, 2.2, u), lerp(1.9, 1.85, u), lerp(-0.8, -1.2, u), DX - 0.3, 1.3, -3.2, 56); }
  else { const c = t - 4.3; S.aim(BTX, -3); S.hemi.intensity = 0.55; S.key.intensity = 0.4; S.darken(0.6, '#0a0606');
    BOSS4.userData.arms[1].rotation.x = -1.5; BOSS4.userData.arms[1].rotation.z = -0.1; BOY4B.userData.head.rotation.x = 0.4;
    const v = ease(clamp(c / 3.7)); look(BTX + lerp(3.6, 3.4, v), lerp(2.0, 1.95, v), lerp(-1.4, -1.6, v), BTX, 0.75, -2.8, 58); }
  pin(tLove, 1.05); pin(tBoss, 1.05);
  tLove.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLove.visible = false; tBoss.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N17.position.set(EX, 1.3, -4.6); N17.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(PKX, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.5, '#0a0a10');
    const beat = Math.floor(c * 2.2); BARS5.forEach((b, i) => { const h = 0.3 + Math.abs(Math.sin(beat * 1.7 + i * 0.9)) * 2.0; b.scale.y = h; b.position.y = h / 2; });
    const a = c * 1.3; CAR5.position.set(PKX + Math.sin(a) * 3.2, 0, -5.4 + Math.cos(a) * 1.4); CAR5.rotation.y = a + Math.PI / 2 + Math.sin(c * 4.4) * 0.15;
    const v = ease(clamp(c / 4.7)); look(PKX + lerp(0.6, 0.2, v), lerp(2.4, 2.2, v), lerp(3.6, 3.0, v), PKX, 0.8, -6, 60); }
  pin(tYear, 1.05); pin(tBeat, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tBeat.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotName(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.6, '#0a0408');
    BOTTLE6.rotation.z = Math.sin(t * 2) * 0.15; WHEEL6.rotation.z = Math.sin(t * 2.5) * 0.6;
    PLUS6.position.set(FX, 2.0, -2.5); PLUS6.userData.pop((t - 1.2) / 0.3); WHEEL6.visible = t > 1.4;
    look(FX, 1.9, lerp(3.4, 3.0, ease(t / 3.4)), FX, 1.9, -2.6, 60); }
  else { const c = t - 3.4; S.aim(TX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.75, '#08040a');
    TILES6.forEach((tl, i) => { tl.visible = c > 0.2 + i * 0.3; tl.rotation.y = Math.max(0, 1 - (c - 0.2 - i * 0.3) * 4) * 1.5; });
    look(TX, 1.6, lerp(4.6, 4.0, ease(clamp(c / 3.6))), TX, 1.6, -3, 62); }
  pin(tNick, 1.05); pin(tTitle, 1.05);
  if (!late) tNick.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（銀行の前に戻る）
  shotBank(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBank(t, 0) },
  { a: 9, b: 17, f: shotChase },
  { a: 17, b: 25, f: shotEars },
  { a: 25, b: 33, f: shotDiner },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotName },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '銀行の前で、<br>赤い車が待っている。'],
  [4.6, 9.0, '運転席の青年は、<br>音楽にノっている。'],
  [9.2, 13.2, '主人公は、<br>無口な若いドライバー。'],
  [13.2, 17.0, '仕事は、<br>強盗の逃がし屋。'],
  [17.2, 21.0, '子どもの頃の事故で、<br>耳鳴りが止まない。'],
  [21.0, 25.0, '音楽を聴いている間だけ、<br>それが消える。'],
  [25.2, 29.0, '食堂で出会った、<br>ウェイトレスに恋をする。'],
  [29.0, 33.0, '足を洗いたいのに、<br>ボスが手放してくれない。'],
  [33.2, 37.4, '2017年の、<br>イギリスとアメリカの映画。'],
  [37.4, 41.8, 'カーチェイスが、<br>音楽のリズムに合わせて進む。'],
  [42.2, 45.6, '主人公のあだ名は、<br>赤ちゃん。'],
  [45.6, 49.0, 'タイトルは、<br>そのあだ名＋運転手。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ベイビー・ドライバー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q264', v2: true, answer: 'ベイビー・ドライバー',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 26410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.6, 'bubble'], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'whoosh'], [13.8, 'alarm', 0.4], [17.0, 'whoosh'], [17.6, 'buzz', 0.4], [21.4, 'whoosh'], [21.8, 'bubble'], [25.0, 'whoosh'], [27.0, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [43.4, 'bubble'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ベイビー・ドライバー': 'ベイビー・ドライバー', '銀行の前': 'ぎんこうのまえ', '赤い車': 'あかいくるま', '待っている': 'まっている', '運転席の青年': 'うんてんせきのせいねん', '音楽にノっている': 'おんがくにのっている', '主人公': 'しゅじんこう', '無口な若いドライバー': 'むくちなわかいドライバー', '仕事': 'しごと', '強盗の逃がし屋': 'ごうとうのにがしや', '子どもの頃の事故': 'こどものころのじこ', '耳鳴り': 'みみなり', '止まない': 'やまない', '音楽を聴いている間だけ': 'おんがくをきいているあいだだけ', '消える': 'きえる', '食堂で出会った': 'しょくどうででああった', '恋をする': 'こいをする', '足を洗いたい': 'あしをあらいたい', '手放して': 'てばなして', '2017年': 'にせんじゅうななねん', 'イギリスとアメリカの映画': 'イギリスとアメリカのえいが', '音楽のリズムに合わせて進む': 'おんがくのリズムにあわせてすすむ', 'あだ名': 'あだな', '赤ちゃん': 'あかちゃん', '＋運転手': 'たす、うんてんしゅ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n銀行の前で、赤い車が待っている。運転席の青年は、音楽にノっている。主人公は、無口な若いドライバー。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ベイビー・<br>ドライバー', info: 'Prime Video・U-NEXT｜映画・113分', answerSize: 124 });
