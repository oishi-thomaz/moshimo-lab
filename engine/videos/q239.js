import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #239 大阪LOVER（曲・DREAMS COME TRUE・2007年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/15）：
//   ・日本レコード協会のストリーミング認定 ダブル・プラチナ（2億回以上。2026年9月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「大阪LOVER」、トラック・DREAMS COME TRUE・配信開始 2017-10-02）
//   ・ja.wikipedia.org 大阪LOVER：DREAMS COME TRUE の38枚目のシングル。2007年3月7日発売（12cm CD）。作詞・作曲 吉田美和。
//     毎日放送『ごぶごぶ』のエンディングテーマ。オリコン週間7位。日本レコード協会 シングルトラック トリプル・プラチナ。
//     遠距離恋愛をする女性が主人公で、タイトルどおり大阪弁が使われている（主人公は大阪出身ではない設定）。新地付近のタクシー待ちの風景を描いた
// 物語：曲が描く状況（遠くに住む恋人の街へ通う女性、その街の言葉と暮らしへのあこがれ）を、駅・部屋・夜の大通り・窓辺の場面で
//   自分の言葉で作り直したもの（場面の細部は創作）。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で j-lyric.net の歌詞と見比べる）。
//   音源・ジャケット・MV の映像や設定・歌手の見た目は使わない。人と街は汎用の3D、看板・駅名・地図は文字なし
// 構成（ヒント6段）：1 週末になると、彼女は西へ向かう・小さなカバンひとつで、恋人のもとへ → 2 主人公は、遠距離恋愛中の女の人・そばにいられるのは、ほんの数日
//   → 3 夜の大通り、タクシーを待つ長い列・あの人の街の言葉を、まねしてみる → 4 この街の人に、なれたらいいのに・本当は、帰りたくなんかない
//   → 5 2007年発売、人気グループの38枚目のシングル・ストリーミングは2億回超え、カラオケの定番 → 6 決め手：タイトルは、西の大都市の名前・そのあとに、英語で恋人を表す5文字
const S = quizStage({ bg: '#1a1e30', floor: '#2a2e3a', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(23910);

const HER = { skin: '#f4d3b5', hair: '#4a3020', shirt: '#e8a8b8', pants: '#3a3a4a', long: true, skirt: true };
const HIM = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#4a6a8a', pants: '#2a2a30' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function bag(c = '#c86a5a') { const g = new THREE.Group(); const b = box(0.36, 0.3, 0.16, mat(c)); g.add(b); const h = box(0.2, 0.04, 0.04, mat('#3a2a2a')); h.position.y = 0.19; g.add(h); return g; }
function town(cx, cz, n, w, seed) { for (let i = 0; i < n; i++) { const h = 4 + R() * 16; const b = box(3 + R() * 2, h, 3 + R() * 2, mat(['#2a3044', '#323a50', '#262c3e'][i % 3])); b.position.set(cx - w / 2 + (i / n) * w + (R() - 0.5), h / 2, cz - R() * 10); qs.add(b);
  for (let k = 0; k < 8; k++) { const win = box(0.5, 0.4, 0.04, gl(['#ffd890', '#f0f0e0', '#ffb860'][k % 3])); win.position.set(b.position.x - 1 + (k % 3), 1.5 + Math.floor(k / 3) * 2.4 + R() * 1.5, b.position.z + 1.62); win.visible = R() > 0.3; qs.add(win); } } }

// ---------- 1段目. 夜の駅のホーム（x=20）。白い流線形の列車が入ってくる。小さなカバンを持った女性が乗り込む → 窓の外を流れる夜の明かり ----------
const AX = 20;
{ const pf = box(6, 1.0, 60, mat('#8a8a90')); pf.position.set(AX - 3, 0.5, -20); qs.add(pf); const edge = box(0.3, 0.02, 60, gl('#e8d040')); edge.position.set(AX - 0.3, 1.02, -20); qs.add(edge);
  const rail = box(6, 0.1, 80, mat('#3a3a40')); rail.position.set(AX + 3, 0.05, -20); qs.add(rail);
  for (let i = 0; i < 6; i++) { const pole = box(0.2, 4, 0.2, mat('#5a5a66')); pole.position.set(AX - 4.5, 3, -2 - i * 8); qs.add(pole); const lamp = box(2.6, 0.1, 0.5, gl('#f0f4ff')); lamp.position.set(AX - 3.4, 5, -2 - i * 8); qs.add(lamp); }
  const roof = box(7, 0.2, 60, mat('#4a4a54')); roof.position.set(AX - 3, 5.2, -20); qs.add(roof); }
const TRAIN1 = new THREE.Group(); { const body = box(3.0, 3.0, 40, mat('#eef0f4')); body.position.set(0, 1.9, -20); TRAIN1.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), mat('#eef0f4')); nose.scale.set(1, 1, 3); nose.position.set(0, 1.6, 0); TRAIN1.add(nose);
  const line = box(3.04, 0.25, 40, mat('#2a5ab0')); line.position.set(0, 1.2, -20); TRAIN1.add(line);
  for (let i = 0; i < 18; i++) { const w = box(0.04, 0.6, 1.2, gl('#2a3448')); w.position.set(-1.52, 2.4, -4 - i * 2); TRAIN1.add(w); }
  const door = box(0.05, 2.0, 1.2, gl('#ffe8c0')); door.position.set(-1.52, 1.6, -10); door.name = 'door'; TRAIN1.add(door); }
TRAIN1.position.set(AX + 3, 0, 0); qs.add(TRAIN1);
const HER1 = person(HER, AX - 1.4, -8, Math.PI / 2, 1.0); const BAG1 = bag(); HER1.add(BAG1); BAG1.position.set(0.4, 0.6, 0.05);
const LIGHTS1 = []; for (let i = 0; i < 26; i++) { const l = box(0.22, 0.05, 0.02, gl(['#ffd890', '#ff9a60', '#f0f0e0'][i % 3])); l.userData = { y: 0.5 + R() * 3, p: R() }; qs.add(l); LIGHTS1.push(l); }
const SEATX = AX + 30;
room(SEATX, 4, 6, '#d8d4cc', '#7a7a80', -6);
{ const win = box(2.6, 1.2, 0.05, gl('#0a0e1a')); win.position.set(SEATX, 2.0, -5.85); qs.add(win); const seat = box(1.4, 0.5, 0.7, mat('#3a5a8a')); seat.position.set(SEATX - 0.4, 0.5, -4.6); qs.add(seat); const back = box(1.4, 1.0, 0.15, mat('#3a5a8a')); back.position.set(SEATX - 0.4, 1.0, -4.2); qs.add(back); }
const HER1B = person(HER, SEATX - 0.7, -4.6, Math.PI * 0.5); sit(HER1B, -0.2);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tWest = tag('週末になると、彼女は西へ向かう', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tWest);
const tBag = tag('小さなカバンひとつで、恋人のもとへ', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tBag);

// ---------- 2段目. 彼女の部屋（x=100）。壁のカレンダーに、まばらな丸印 → 改札の前、手を振って別れるふたり ----------
const BX = 100;
room(BX, 8, 6, '#e8e0d4', '#a88a6a', -6);
const CAL2 = new THREE.Group(); { const p = box(1.6, 1.4, 0.03, mat('#f8f6f0')); CAL2.add(p); for (let i = 0; i < 35; i++) { const c = box(0.16, 0.12, 0.01, gl('#d8d4cc')); c.position.set(-0.6 + (i % 7) * 0.2, 0.4 - Math.floor(i / 7) * 0.2, 0.02); CAL2.add(c); } }
CAL2.position.set(BX + 0.6, 2.4, -5.88); qs.add(CAL2);
const MARK2 = [3, 4, 17, 18, 31].map(i => { const r = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.1, 16), gl('#e24050')); r.position.set(BX + 0.6 - 0.6 + (i % 7) * 0.2, 2.4 + 0.4 - Math.floor(i / 7) * 0.2, -5.84); qs.add(r); return r; });
const HER2 = person(HER, BX - 0.8, -4.4, Math.PI * 0.85);
const GATEX = BX + 30;
{ const fl = box(14, 0.04, 10, mat('#8a8a90')); fl.position.set(GATEX, 0.03, -3); qs.add(fl); const wl = box(14, 5, 0.2, mat('#5a5e6a')); wl.position.set(GATEX, 2.5, -7); qs.add(wl);
  for (let i = 0; i < 5; i++) { const g = box(0.3, 1.0, 1.4, mat('#c8ccd4')); g.position.set(GATEX - 2.4 + i * 1.2, 0.5, -3.4); qs.add(g); const lt = box(0.12, 0.06, 0.2, gl(i % 2 ? '#40d080' : '#40a0ff')); lt.position.set(GATEX - 2.4 + i * 1.2, 1.02, -2.9); qs.add(lt); } }
const HER2B = person(HER, GATEX - 0.6, -4.6, 0); const HIM2 = person(HIM, GATEX + 0.4, -1.6, Math.PI);
const tLong = tag('主人公は、遠距離恋愛中の女の人', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tLong);
const tDays = tag('そばにいられるのは、ほんの数日', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tDays);

// ---------- 3段目. 夜の大通り（x=180）。並木と光る街並み、空車の灯りをつけたタクシーと、待つ人の長い列 → ふたりで歩く夜道、彼女の口元に小さな吹き出し ----------
const CX = 180;
{ const road = box(16, 0.02, 80, mat('#2a2a32')); road.position.set(CX, 0.03, -20); qs.add(road); const side = box(4, 0.2, 80, mat('#5a5a62')); side.position.set(CX - 10, 0.1, -20); qs.add(side);
  for (let i = 0; i < 12; i++) { const tr = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), mat('#2a4a2a')); tr.position.set(CX - 8.4, 3.4, 4 - i * 6); qs.add(tr); const tk = box(0.25, 2.6, 0.25, mat('#4a3a2a')); tk.position.set(CX - 8.4, 1.3, 4 - i * 6); qs.add(tk); } }
town(CX - 2, -40, 14, 50, 1);
const TAXI3 = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const b = box(1.7, 0.6, 3.8, mat('#2a2a2e')); b.position.y = 0.5; g.add(b); const c = box(1.5, 0.5, 1.8, mat('#2a2a2e')); c.position.set(0, 1.05, -0.2); g.add(c);
  const lamp = box(0.5, 0.2, 0.2, gl('#ff4030')); lamp.position.set(0, 1.4, 0.2); g.add(lamp); for (const k of [-1, 1]) { const h = box(0.3, 0.12, 0.04, gl('#fff6d0')); h.position.set(k * 0.55, 0.6, 1.92); g.add(h); }
  g.position.set(CX - 6.4, 0, 2 - i * 4.6); qs.add(g); TAXI3.push(g); }
const LINE3 = []; for (let i = 0; i < 9; i++) { const p = person({ skin: ['#e8c0a0', '#f0c8a8', '#c89a78'][i % 3], hair: '#1a1410', shirt: ['#2a2a30', '#4a4a58', '#6a3a3a'][i % 3], pants: '#2a2a30', long: i % 4 === 1 }, CX - 9.4, 0.2 - i * 1.0, Math.PI, 0.2); LINE3.push(p); }
const WALKX = CX + 34;
{ const st = box(8, 0.04, 30, mat('#3a3a44')); st.position.set(WALKX, 0.03, -10); qs.add(st); town(WALKX, -24, 8, 24, 2); for (let i = 0; i < 6; i++) { const l = box(0.1, 3.6, 0.1, mat('#5a5a66')); l.position.set(WALKX - 3.6, 1.8, -2 - i * 5); qs.add(l); const lt = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), gl('#ffe0a0')); lt.position.set(WALKX - 3.6, 3.7, -2 - i * 5); qs.add(lt); } }
const HER3 = person(HER, 0, 0, 0); const HIM3 = person(HIM, 0, 0, 0);
const BUB3 = tag('…やんな？', { size: 50, w: 300, h: 120, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.66 }); qs.add(BUB3);
const tTaxi = tag('夜の大通り、タクシーを待つ長い列', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tTaxi);
const tWords = tag('あの人の街の言葉を、まねしてみる', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tWords);

// ---------- 4段目. 窓辺（x=260）。カーテンのそばで、街の灯を見下ろす彼女 → 朝、駅のベンチに置いたカバンと、うつむく横顔 ----------
const DX = 260;
room(DX, 8, 6, '#d8d0c4', '#8a6a4a', -6);
const WIN4 = box(4, 2.6, 0.05, gl('#0e1424')); WIN4.position.set(DX, 2.4, -5.86); qs.add(WIN4);
const CITY4 = []; for (let i = 0; i < 50; i++) { const l = box(0.08, 0.06, 0.01, gl(['#ffd890', '#ff9a60', '#f0f0e0'][i % 3])); l.position.set(DX - 1.9 + R() * 3.8, 1.2 + R() * 1.6, -5.82); qs.add(l); CITY4.push(l); }
for (const s of [-1, 1]) { const c = box(0.6, 3.0, 0.1, mat('#c86a6a')); c.position.set(DX + s * 2.3, 2.4, -5.7); qs.add(c); }
const HER4 = person(HER, DX + 0.3, -4.6, Math.PI);
const BENCHX = DX + 30;
{ const fl = box(12, 1.0, 10, mat('#9a9aa0')); fl.position.set(BENCHX, 0.5, -3); qs.add(fl); const bench = box(2.4, 0.1, 0.6, mat('#6a4a2a')); bench.position.set(BENCHX, 1.5, -4); qs.add(bench); for (const s of [-1, 1]) { const l = box(0.1, 0.5, 0.5, mat('#4a4a50')); l.position.set(BENCHX + s * 1.0, 1.25, -4); qs.add(l); } }
const HER4B = person(HER, BENCHX - 0.4, -4, 0, 1.0); sit(HER4B, 0.62); HER4B.userData.head.rotation.x = 0.35;
const BAG4 = bag(); BAG4.position.set(BENCHX + 0.5, 1.72, -4); qs.add(BAG4);
const SUN4 = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), gl('#ffd8a0')); SUN4.position.set(BENCHX + 4, 5, -14); qs.add(SUN4);
const tLocal = tag('この街の人に、なれたらいいのに', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tLocal);
const tStay = tag('本当は、帰りたくなんかない', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tStay);

// ---------- 5段目. 暗い部屋（x=340）。回る無地のディスクと音のバー、金色の 2007 → 2億回の札とカラオケのマイク ----------
const EX = 340;
{ const fl = box(10, 0.04, 8, mat('#1e2230')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 6, 0.2, mat('#161a26')); wl.position.set(EX, 3, -5.4); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const MIC5 = new THREE.Group(); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.6, 12), mat('#2a2a30')); MIC5.add(h); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: 0.8, roughness: 0.3 })); hd.position.y = 0.36; MIC5.add(hd); }
MIC5.position.set(EX + 0.9, 1.1, -1.6); MIC5.rotation.z = -0.4; qs.add(MIC5);
const N07 = tag('2007', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N07);
const N2 = tag('2億回', { size: 100, w: 440, h: 170, bg: SONG_GREEN, color: '#ffffff', sx: 1.45 }); qs.add(N2);
const t2007 = tag('2007年発売、人気グループの38枚目のシングル', { size: 32, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(t2007);
const tRecord = tag('ストリーミングは2億回超え、カラオケの定番', { size: 34, w: 1020, bg: SONG_GREEN, sx: 2.2 }); qs.add(tRecord);

// ---------- 6段目. 決め手（x=420）。床に広がる文字のない列島の形、東の点から西の点へ光の線 → 空に浮かぶ、5つの空白のマスとハート ----------
const FX = 420;
{ const fl = box(30, 0.04, 30, mat('#141a2a')); fl.position.set(FX, 0.02, -6); qs.add(fl); }
const ISLE6 = new THREE.Group(); { const pts = [[-4.2, 3.2], [-3.4, 2.4], [-2.4, 1.6], [-1.2, 1.0], [0, 0.6], [1.2, 0.2], [2.2, -0.4], [3.0, -1.2], [3.6, -2.2]];
  pts.forEach(([x, z], i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.9 - Math.abs(i - 4) * 0.06, 12, 8), mat('#3a8a5a')); b.scale.set(1.3, 0.12, 0.8); b.position.set(x, 0.1, z); b.rotation.y = -0.5; ISLE6.add(b); }); }
ISLE6.position.set(FX, 0, -6); ISLE6.rotation.y = Math.PI; qs.add(ISLE6);
const DOTE6 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), gl('#ffffff')); DOTE6.position.set(FX - 1.2, 0.35, -6 - 0.2); qs.add(DOTE6);
const DOTW6 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), gl('#ffd040')); DOTW6.position.set(FX + 1.2, 0.35, -6 - 1.0); qs.add(DOTW6);
const TRAIL6 = []; for (let i = 0; i < 20; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), gl('#ffd040')); qs.add(s); TRAIL6.push(s); }
const BOXX = FX + 34;
{ const fl = box(20, 0.04, 20, mat('#1a1e30')); fl.position.set(BOXX, 0.02, -6); qs.add(fl); }
const CELLS6 = []; for (let i = 0; i < 5; i++) { const c = box(0.9, 0.9, 0.08, mat('#f0f0f4')); c.position.set(BOXX - 2.2 + i * 1.1, 2.6, -4); qs.add(c); CELLS6.push(c); }
const HEART6 = new THREE.Group(); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), gl('#e24050')); b.position.set(s * 0.3, 0.2, 0); HEART6.add(b); } { const cn = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.9, 4), gl('#e24050')); cn.rotation.z = Math.PI; cn.rotation.y = Math.PI / 4; cn.position.y = -0.35; HEART6.add(cn); }
HEART6.position.set(BOXX, 4.3, -4); qs.add(HEART6);
const tCity = tag('タイトルは、西の大都市の名前', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCity);
const tFive = tag('そのあとに、英語で恋人を表す5文字', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tFive);

// ---------- shots ----------
const ALL = [tWest, tBag, tLong, tDays, tTaxi, tWords, tLocal, tStay, t2007, tRecord, tCity, tFive, Q1, N07, N2, BUB3];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotTrain(t, quiz = 0) { // 1段目 0〜9：週末になると、彼女は西へ向かう。小さなカバンひとつで、恋人のもとへ（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -8); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.darken(0.3, '#05070e');
    const arr = ease(clamp(k / 2.6)); TRAIN1.position.z = lerp(18, 2, arr);
    const d = TRAIN1.getObjectByName('door'); d.visible = k > 2.8;
    const w = ease(clamp((k - 2.9) / 1.4)); HER1.position.set(AX - 1.4 + w * 1.0, 1.0, -8); poseWalk(HER1, k * 6, w > 0 && w < 1 ? 0.6 : 0); HER1.visible = w < 0.98;
    const u = ease(clamp(k / 4.4)); look(AX - lerp(3.4, 3.0, u), lerp(2.7, 2.6, u), lerp(-3.2, -4.0, u), AX + 0.2, 1.9, -9.0, 58);
    pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(SEATX, -4); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.4, '#05070e');
    HER1B.userData.head.rotation.y = 0.9; HER1B.userData.arms[1].rotation.x = -0.6;
    LIGHTS1.forEach(l => { const u = (c * 0.5 + l.userData.p) % 1; l.position.set(SEATX - 1.3 + u * 2.6, 1.5 + l.userData.y * 0.25, -5.82); });
    const v = ease(clamp(c / 4.6)); look(SEATX + lerp(1.2, 1.0, v), lerp(1.7, 1.6, v), lerp(-1.6, -2.2, v), SEATX - 0.3, 1.5, -5, 58);
    pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(1); }
  pin(tWest, 1.05); pin(tBag, 1.05);
  if (!quiz) { tWest.userData.pop((t - 1.4) / 0.35); if (t > 4.4) tWest.visible = false; tBag.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、遠距離恋愛中の女の人。そばにいられるのは、ほんの数日
  base(); lift(0); HER1.visible = true;
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
    MARK2.forEach((m, i) => m.visible = t > 0.8 + i * 0.4);
    HER2.userData.arms[1].rotation.x = -2.2;
    const u = ease(t / 4.3); look(BX + lerp(-0.4, -0.2, u), lerp(2.2, 2.3, u), lerp(0.4, -0.6, u), BX + 0.3, 2.2, -5.8, 56); }
  else { const c = t - 4.3; S.aim(GATEX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8;
    const w = ease(clamp(c / 2.6)); HER2B.position.z = -4.6 - w * 1.6; HER2B.rotation.y = Math.PI; poseWalk(HER2B, c * 5, w < 1 ? 0.5 : 0);
    HER2B.userData.head.rotation.y = 0.5; HIM2.userData.arms[1].rotation.x = -2.6 + Math.sin(c * 6) * 0.3;
    const v = ease(clamp(c / 3.7)); look(GATEX + lerp(2.2, 1.8, v), lerp(2.2, 2.1, v), lerp(2.4, 1.6, v), GATEX - 0.2, 1.3, -4.4, 58); }
  pin(tLong, 1.05); pin(tDays, 1.05);
  tLong.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLong.visible = false; tDays.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStreet(t) { // 3段目 17〜25：夜の大通り、タクシーを待つ長い列。あの人の街の言葉を、まねしてみる
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -10); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.7, '#04060c');
    TAXI3.forEach((g, i) => { g.position.z = 2 - i * 4.6 + Math.sin(t * 0.8 + i) * 0.1; });
    LINE3.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t + i) * 0.3; });
    const u = ease(t / 4.3); look(CX - lerp(3, 2.4, u), lerp(3.6, 3.2, u), lerp(8, 6.5, u), CX - 8, 1.4, -8, 56); }
  else { const c = t - 4.3; S.aim(WALKX, -6); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.7, '#04060c');
    const z = -2 - c * 0.9; HER3.position.set(WALKX - 0.4, 0, z); HIM3.position.set(WALKX + 0.4, 0, z); HER3.rotation.y = HIM3.rotation.y = Math.PI; poseWalk(HER3, c * 5, 0.5); poseWalk(HIM3, c * 5 + 1, 0.5);
    HER3.userData.head.rotation.y = -0.6; HIM3.userData.head.rotation.y = 0.4;
    BUB3.position.set(WALKX - 0.5, 2.3, z - 0.3); BUB3.userData.pop((c - 1.0) / 0.3);
    const v = ease(clamp(c / 3.7)); look(WALKX + lerp(-1.6, -1.4, v), lerp(2.2, 2.1, v), z - lerp(3.6, 3.2, v), WALKX, 1.6, z, 58); }
  pin(tTaxi, 1.05); pin(tWords, 1.05);
  tTaxi.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTaxi.visible = false; tWords.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWindow(t) { // 4段目 25〜33：この街の人に、なれたらいいのに。本当は、帰りたくなんかない
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.6, '#04060c');
    CITY4.forEach((l, i) => l.visible = Math.sin(t * 2 + i * 1.7) > -0.8);
    HER4.userData.head.rotation.x = -0.1; HER4.userData.arms[0].rotation.x = -0.4;
    const u = ease(t / 4.3); look(DX + lerp(1.8, 1.4, u), lerp(2.0, 2.0, u), lerp(-0.6, -1.4, u), DX + 0.2, 2.0, -5.6, 58); }
  else { const c = t - 4.3; S.aim(BENCHX, -4); S.hemi.intensity = 1.0; S.key.intensity = 1.0; qs.background.set('#f0c8a0'); qs.fog.color.set('#f0c8a0'); qs.fog.near = 20; qs.fog.far = 90;
    HER4B.userData.head.rotation.x = 0.35 + Math.sin(c) * 0.05;
    const v = ease(clamp(c / 3.7)); look(BENCHX + lerp(2.4, 2.0, v), lerp(2.4, 2.3, v), lerp(0.6, 0.0, v), BENCHX, 1.9, -4, 56); }
  pin(tLocal, 1.05); pin(tStay, 1.05);
  tLocal.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLocal.visible = false; tStay.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2007年発売、人気グループの38枚目のシングル。ストリーミングは2億回超え、カラオケの定番
  base(); lift(0); S.aim(EX, -2); S.hemi.intensity = 0.5; S.key.intensity = 0.5; S.darken(0.85, '#04050a');
  DISC.rotation.z = -t * 2; BARS.userData.update(t);
  N07.position.set(EX - 0.35, 2.75, -2.2); N07.userData.pop((t - 1.0) / 0.3); if (t > 4.2) N07.visible = false;
  N2.position.set(EX - 0.35, 2.75, -2.2); N2.userData.pop((t - 5.2) / 0.3);
  const u = ease(clamp(t / 9)); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.3, u), lerp(2.8, 2.0, u), EX, 2.0, -2.6, 58);
  pin(t2007, 1.05); pin(tRecord, 1.05);
  t2007.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2007.visible = false; tRecord.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWest(t) { // 6段目 42〜49（決め手）：タイトルは、西の大都市の名前。そのあとに、英語で恋人を表す5文字
  base(); lift(0);
  const late = t > 3.3;
  if (!late) { S.aim(FX, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.6; S.darken(0.85, '#04050a');
    const g = ease(clamp((t - 0.4) / 2.0)); TRAIL6.forEach((s, i) => { const u = i / (TRAIL6.length - 1); s.visible = u <= g; s.position.set(lerp(DOTE6.position.x, DOTW6.position.x, u), 0.35 + Math.sin(u * Math.PI) * 1.2, lerp(DOTE6.position.z, DOTW6.position.z, u)); });
    DOTW6.scale.setScalar(1 + (g >= 1 ? Math.abs(Math.sin(t * 5)) * 0.5 : 0));
    const u = ease(t / 3.3); look(FX - lerp(0.4, 0.2, u), lerp(6.0, 5.6, u), lerp(1.6, 0.8, u), FX, 0, -6.2, 58); }
  else { const c = t - 3.3; S.aim(BOXX, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.85, '#04050a'); TRAIL6.forEach(s => s.visible = false);
    CELLS6.forEach((cl, i) => { const k = ease(clamp((c - 0.2 - i * 0.18) / 0.3)); cl.scale.setScalar(0.01 + k); });
    HEART6.scale.setScalar(1 + Math.sin(c * 6) * 0.08);
    const v = ease(clamp(c / 3.6)); look(BOXX + lerp(0.4, 0.2, v), lerp(3.2, 3.2, v), lerp(5.6, 5.0, v), BOXX, 3.0, -4, 58); }
  pin(tCity, 1.05); pin(tFive, 1.05);
  if (!late) tCity.userData.pop((t - 0.3) / 0.35); else tFive.userData.pop((t - 3.4) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（駅のホームに戻る）
  shotTrain(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotTrain(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotStreet },
  { a: 25, b: 33, f: shotWindow },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotWest },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.4, 4.6, '週末になると、<br>彼女は西へ向かう。'],
  [4.6, 9.0, '小さなカバンひとつで、<br>恋人のもとへ。'],
  [9.2, 13.2, '主人公は、<br>遠距離恋愛中の女の人。'],
  [13.2, 17.0, 'そばにいられるのは、<br>ほんの数日。'],
  [17.2, 21.0, '夜の大通り、<br>タクシーを待つ長い列。'],
  [21.0, 25.0, 'あの人の街の言葉を、<br>まねしてみる。'],
  [25.2, 29.0, 'この街の人に、<br>なれたらいいのに。'],
  [29.0, 33.0, '本当は、<br>帰りたくなんかない。'],
  [33.2, 37.4, '2007年発売、人気グループの<br>38枚目のシングル。'],
  [37.4, 41.8, 'ストリーミングは2億回超え、<br>カラオケの定番。'],
  [42.2, 45.6, 'タイトルは、<br>西の大都市の名前。'],
  [45.6, 49.0, 'そのあとに、英語で<br>恋人を表す5文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンのうちに、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ドリカムの、<br>大阪LOVER。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q239', v2: true, answer: '大阪LOVER', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 23910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 22.4, 25.6, 29.4, 34.2, 38.2, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.35], [0.3, 'whoosh'], [2.6, 'poof', 0.4], [4.6, 'whoosh'], [9.0, 'whoosh'], [10.0, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.4, 'bubble'], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [38.2, 'meter', 0.4], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.0, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '大阪LOVER': 'おおさかラバー', 'ドリカム': 'ドリカム', '週末': 'しゅうまつ', '彼女は西へ向かう': 'かのじょはにしへむかう', '小さなカバンひとつ': 'ちいさなカバンひとつ', '恋人のもとへ': 'こいびとのもとへ', '主人公': 'しゅじんこう', '遠距離恋愛中': 'えんきょりれんあいちゅう', '女の人': 'おんなのひと', '数日': 'すうじつ', '夜の大通り': 'よるのおおどおり', '待つ長い列': 'まつながいれつ', 'あの人の街の言葉': 'あのひとのまちのことば', 'この街の人': 'このまちのひと', '本当は': 'ほんとうは', '帰りたくなんかない': 'かえりたくなんかない', '2007年発売': 'にせんななねんはつばい', '人気グループ': 'にんきグループ', '38枚目': 'さんじゅうはちまいめ', '2億回超え': 'におくかいごえ', '定番': 'ていばん', '西の大都市の名前': 'にしのだいとしのなまえ', '英語': 'えいご', '恋人を表す5文字': 'こいびとをあらわすごもじ', 'この曲': 'このきょく', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n週末になると、彼女は西へ向かう。小さなカバンひとつで、恋人のもとへ。主人公は、遠距離恋愛中の女の人。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。正解は動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', 'カラオケ'],
  },
});
applyQuizCards({ answer: '大阪LOVER', info: 'DREAMS COME TRUE｜2007年', answerSize: 140, kind: '曲' });
