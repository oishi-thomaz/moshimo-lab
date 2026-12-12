import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #227 白い恋人達（曲・桑田佳祐・2001年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/12）：
//   ・日本レコード協会のストリーミング認定 プラチナ（1億回以上。2024年9月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「白い恋人達」、トラック・桑田 佳祐・配信開始 2019-12-20・ビクターエンタテインメント）
//   ・ja.wikipedia.org 白い恋人達：桑田佳祐の7作目のシングル。2001年10月24日に12cmCD・12インチレコードで発売（タイシタレーベル）。
//     オリコン週間1位。2019年12月20日にストリーミング配信開始。タイトルの由来は映画『白い恋人たち』（1968年のフランス映画、
//     グルノーブル冬季オリンピックの記録映画。ja.wikipedia.org 白い恋人たち）と本人が語っている。冬を題材にした曲で、歌詞にクリスマスという言葉は
//     入っていないが、クリスマスや冬になると耳にすることが多く、歌詞の内容は過ぎ去った切ない恋を歌っている。桑田佳祐はサザンオールスターズのボーカル
// 物語：曲が描く状況（冬に、過ぎ去った恋を思い返す人）を、別れたばかりの男の冬の一夜として自分の言葉で作り直したもの（街・部屋・窓・ベンチの場面は創作）。
//   歌詞の言葉・言い回しは使わない（tools/lyric-check.py で j-lyric.net の歌詞と見比べる）。音源・ジャケット・MV の映像や設定・歌手の見た目は使わない。人は汎用の3D
// 構成（ヒント6段）：1 冬の夜、ひとりで歩く街・すれちがうふたり連れが、まぶしい → 2 主人公は、別れたばかりの男・棚には、ふたり分のマグカップ
//   → 3 窓の外は、音もなく白く染まる・渡せなかった贈り物が、そのまま → 4 思い出すのは、楽しかった日ばかり・あの笑顔に、また会えたら
//   → 5 2001年発売、人気バンドのボーカルのソロ曲・オリコン週間1位、再生は1億回超え → 6 決め手：寒くなるたび、街で流れる定番曲・タイトルの由来は、フランス映画
const S = quizStage({ bg: '#141a2a', floor: '#2a2e3a', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(22710);

const HIM = { skin: '#f0c8a8', hair: '#2a2018', shirt: '#4a5a6a', pants: '#2a2a34' };
const HER = { skin: '#f4d3b5', hair: '#3a2418', shirt: '#c86a5a', pants: '#3a3a48', long: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function coat(p, c) { const b = box(0.56, 0.8, 0.34, mat(c)); b.position.y = 1.0; p.add(b); const sc = box(0.44, 0.12, 0.36, mat('#c83a3a')); sc.position.y = 1.46; p.add(sc); return p; }
function sitP(p, y = -0.38) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
// 小さな電球の並んだ木（文字なしの飾り）
function lightTree(x, z, h = 3) { const g = new THREE.Group(); const tr = box(0.2, h * 0.4, 0.2, mat('#4a3a2a')); tr.position.y = h * 0.2; g.add(tr);
  const c = new THREE.Mesh(new THREE.ConeGeometry(h * 0.35, h * 0.8, 10), mat('#24402e')); c.position.y = h * 0.75; g.add(c);
  for (let i = 0; i < 18; i++) { const a = R() * 6.28, y = R(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), gl(['#ffe28a', '#ffffff', '#ffc070'][i % 3])); b.position.set(Math.cos(a) * h * 0.35 * (1 - y) * 1.02, h * 0.35 + y * h * 0.8, Math.sin(a) * h * 0.35 * (1 - y) * 1.02); g.add(b); }
  g.position.set(x, 0, z); qs.add(g); return g; }
function snowField(n, cx, cz, w, d, top = 5) { const arr = []; for (let i = 0; i < n; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 5, 4), gl('#ffffff')); f.userData = { x: cx + (R() - 0.5) * w, z: cz + (R() - 0.5) * d, p: R(), top }; qs.add(f); arr.push(f); } return arr; }
function fall(arr, t, sp = 0.14) { arr.forEach(f => { const u = (t * sp + f.userData.p) % 1; f.position.set(f.userData.x + Math.sin(t + f.userData.p * 9) * 0.1, f.userData.top * (1 - u), f.userData.z); }); }

// ---------- 1段目. 雪の夜の並木道（x=20）。電球の木のあいだを、コートの男がひとりで歩く。向こうから腕を組んだふたり連れ ----------
const AX = 20;
{ const g = box(30, 0.04, 50, mat('#c8d0dc')); g.position.set(AX, 0.02, -14); qs.add(g); const path = box(4, 0.03, 50, mat('#8a8e98')); path.position.set(AX, 0.035, -14); qs.add(path);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) lightTree(AX + s * 3.2, 2 - i * 4.4, 3 + (i % 2) * 0.4);
  for (let i = 0; i < 6; i++) { const b = box(5, 6 + R() * 6, 5, mat(['#2a2e3a', '#323646'][i % 2])); b.position.set(AX + (i % 2 ? 9 : -9), 4, -6 - i * 6); qs.add(b);
    for (let k = 0; k < 4; k++) { const w = box(0.8, 0.6, 0.04, gl('#ffd890')); w.position.set(b.position.x + (i % 2 ? -2.52 : 2.52), 1.5 + k * 1.4, b.position.z - 1 + (k % 2) * 1.6); w.rotation.y = Math.PI / 2; qs.add(w); } } }
const MAN1 = coat(person(HIM, AX + 0.4, -2, Math.PI), '#3a4250');
const PAIR1 = [coat(person({ skin: '#e8c0a0', hair: '#1a1410', shirt: '#6a4a3a', pants: '#2a2a30' }, AX - 0.6, -18, 0), '#8a6a4a'), coat(person({ skin: '#f4d3b5', hair: '#6a4028', shirt: '#e8e0d0', pants: '#4a4a5a', long: true }, AX - 0.05, -18, 0), '#e8e0d0')];
const SNOW1 = snowField(140, AX, -8, 10, 18, 5);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tWalk = tag('冬の夜、ひとりで歩く街', { size: 46, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tWalk);
const tPair = tag('すれちがうふたり連れが、まぶしい', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.15 }); qs.add(tPair);

// ---------- 2段目. 暗い部屋（x=100）。ソファに沈む男 → 棚に並んだ、色ちがいの2つのマグカップ ----------
const BX = 100;
room(BX, 9, 7, '#8a8070', '#4a3e34', -5);
{ const sofa = box(2.4, 0.5, 0.9, mat('#3a4a5a')); sofa.position.set(BX - 1, 0.4, -3.8); qs.add(sofa); const sb = box(2.4, 0.8, 0.3, mat('#3a4a5a')); sb.position.set(BX - 1, 0.9, -4.3); qs.add(sb);
  const shelf = box(1.8, 0.08, 0.5, mat('#8a6a4a')); shelf.position.set(BX + 2.4, 1.5, -4.7); qs.add(shelf); const shelf2 = shelf.clone(); shelf2.position.y = 2.3; qs.add(shelf2);
  for (let i = 0; i < 5; i++) { const bk = box(0.14, 0.4, 0.3, mat(['#6a3a3a', '#3a5a6a', '#8a7a4a'][i % 3])); bk.position.set(BX + 1.9 + i * 0.18, 2.54, -4.7); qs.add(bk); }
  const lamp = box(0.3, 0.4, 0.3, gl('#ffe0a0')); lamp.position.set(BX - 2.6, 1.0, -4.4); qs.add(lamp); }
const MAN2 = person(HIM, BX - 1, -3.7, 0); sitP(MAN2, -0.25);
const MUGS2 = ['#2a6ab0', '#e88aa0'].map((c, i) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.24, 16), mat(c)); g.add(m); const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12), mat(c)); h.position.x = 0.14; h.rotation.y = 0; g.add(h);
  g.position.set(BX + 2.2 + i * 0.4, 1.66, -4.6); qs.add(g); return g; });
const LL2 = new THREE.PointLight('#ffd890', 2.2, 7); LL2.position.set(BX - 2.4, 1.6, -3.6); qs.add(LL2);
const SL2 = new THREE.PointLight('#fff0d0', 0, 4); SL2.position.set(BX + 2.4, 2.2, -3.6); qs.add(SL2);
const tHim = tag('主人公は、別れたばかりの男', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tHim);
const tMugs = tag('棚には、ふたり分のマグカップ', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tMugs);

// ---------- 3段目. 窓辺（x=180）。窓の外で白いものが静かに降り、屋根が白くなっていく → 窓枠に置かれた、リボンの小箱 ----------
const CX = 180;
{ const fl = box(8, 0.04, 6, mat('#5a4a3c')); fl.position.set(CX, 0.03, -1); qs.add(fl);
  for (const sx of [-1, 1]) { const sw = box(0.2, 5, 6, mat('#a89a88')); sw.position.set(CX + sx * 4, 2.5, -1); qs.add(sw); const bw = box(2.4, 5, 0.2, mat('#a89a88')); bw.position.set(CX + sx * 2.8, 2.5, -4); qs.add(bw); }
  const top = box(3.2, 1.5, 0.2, mat('#a89a88')); top.position.set(CX, 4.25, -4); qs.add(top); const bot = box(3.2, 1.15, 0.2, mat('#a89a88')); bot.position.set(CX, 0.575, -4); qs.add(bot); }
const WIN3 = box(3.0, 2.2, 0.04, gl('#1a2440', 0.15)); WIN3.position.set(CX, 2.3, -3.86); qs.add(WIN3);
{ for (const x of [-1.55, 0, 1.55]) { const f = box(0.1, 2.3, 0.12, mat('#e8e0d0')); f.position.set(CX + x, 2.3, -3.82); qs.add(f); } for (const y of [1.15, 3.45]) { const f = box(3.2, 0.12, 0.12, mat('#e8e0d0')); f.position.set(CX, y, -3.82); qs.add(f); }
  const sill = box(3.4, 0.08, 0.5, mat('#e8e0d0')); sill.position.set(CX, 1.1, -3.6); qs.add(sill); }
const ROOFS3 = []; for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.ConeGeometry(2, 1.2, 4), mat('#3a3040')); r.rotation.y = Math.PI / 4; r.position.set(CX - 6 + i * 3, 1.4 + (i % 2) * 0.5, -12 - (i % 3) * 2); qs.add(r); ROOFS3.push(r);
  const h = box(2.6, 2.4, 2.6, mat('#2a2830')); h.position.set(r.position.x, r.position.y - 1.8, r.position.z); qs.add(h); const w = box(0.5, 0.5, 0.04, gl('#ffd890')); w.position.set(r.position.x, r.position.y - 1.4, r.position.z + 1.32); qs.add(w); }
const SNOW3 = snowField(160, CX, -8, 10, 6, 5);
const GIFT3 = new THREE.Group(); { const b = box(0.34, 0.24, 0.26, mat('#2a6a4a')); b.position.y = 0.12; GIFT3.add(b); const r1 = box(0.36, 0.25, 0.05, mat('#e8c060')); r1.position.y = 0.12; GIFT3.add(r1); const r2 = box(0.05, 0.25, 0.28, mat('#e8c060')); r2.position.y = 0.12; GIFT3.add(r2);
  for (const s of [-1, 1]) { const bw = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 10), mat('#e8c060')); bw.position.set(s * 0.05, 0.27, 0); bw.rotation.y = Math.PI / 2; GIFT3.add(bw); } } GIFT3.position.set(CX + 0.7, 1.14, -3.6); qs.add(GIFT3);
const tWhite = tag('窓の外は、音もなく白く染まる', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tWhite);
const tGift = tag('渡せなかった贈り物が、そのまま', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.2 }); qs.add(tGift);

// ---------- 4段目. 公園のベンチ（x=260）。あたたかな色で、並んで笑うふたり（思い出）→ 同じベンチに、雪の中でひとり ----------
const DX = 260;
{ const g = box(30, 0.04, 30, mat('#c8d0dc')); g.position.set(DX, 0.02, -8); qs.add(g);
  const seat = box(2.2, 0.1, 0.6, mat('#8a5a3a')); seat.position.set(DX, 0.5, -4); qs.add(seat); const back = box(2.2, 0.5, 0.08, mat('#8a5a3a')); back.position.set(DX, 0.85, -4.3); qs.add(back);
  for (const s of [-1, 1]) { const l = box(0.08, 0.5, 0.5, mat('#2a2a2a')); l.position.set(DX + s * 1.0, 0.25, -4); qs.add(l); }
  const pole = box(0.12, 3.6, 0.12, mat('#2a2a2a')); pole.position.set(DX + 1.8, 1.8, -4.4); qs.add(pole); const lp = box(0.4, 0.3, 0.4, gl('#ffe0a0')); lp.position.set(DX + 1.8, 3.6, -4.4); qs.add(lp);
  for (let i = 0; i < 6; i++) lightTree(DX - 6 + i * 2.4, -9 - (i % 2) * 2, 2.6); }
const MEM4 = [person(HIM, DX - 0.4, -4.0, 0), person(HER, DX + 0.35, -4.0, 0)]; MEM4.forEach(p => sitP(p, -0.36));
const ALONE4 = person(HIM, DX - 0.1, -4.0, 0); sitP(ALONE4, -0.36);
const PL4 = new THREE.PointLight('#ffd890', 4, 8); PL4.position.set(DX + 1.8, 3.2, -3.6); qs.add(PL4);
const SNOW4 = snowField(140, DX, -5, 8, 6, 4.5);
const tMemory = tag('思い出すのは、楽しかった日ばかり', { size: 38, w: 1000, bg: '#14161c', sx: 2.2 }); qs.add(tMemory);
const tAgain = tag('あの笑顔に、また会えたら', { size: 44, w: 900, bg: SONG_GREEN, sx: 2.0 }); qs.add(tAgain);

// ---------- 5段目. 暗い部屋（x=340）。回る無地のディスクと音のバー、金色の年号 → 1位の札と1億回 ----------
const EX = 340;
{ const fl = box(10, 0.04, 8, mat('#1e2230')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 6, 0.2, mat('#161a26')); wl.position.set(EX, 3, -5.4); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const N01 = tag('2001', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N01);
const N1 = tag('1億回', { size: 100, w: 440, h: 170, bg: SONG_GREEN, color: '#ffffff', sx: 1.45 }); qs.add(N1);
const t2001 = tag('2001年発売、人気バンドのボーカルのソロ曲', { size: 34, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(t2001);
const tRecord = tag('オリコン週間1位、再生は1億回超え', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.2 }); qs.add(tRecord);

// ---------- 6段目. 決め手（x=420）。雪の夜の大通り、電球の木と、文字のないスピーカーから音符のような光 → 雪山の大きなジャンプ台（記録映画のふるさとの冬の祭典をイメージ） ----------
const FX = 420;
{ const g = box(40, 0.04, 50, mat('#c8d0dc')); g.position.set(FX, 0.02, -14); qs.add(g);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) lightTree(FX + s * 4, -2 - i * 4, 3.4);
  for (let i = 0; i < 8; i++) { const h = 6 + R() * 10; const b = box(5, h, 5, mat(['#2a2e3a', '#323646'][i % 2])); b.position.set(FX + (i % 2 ? 10 : -10), h / 2, -4 - Math.floor(i / 2) * 7); qs.add(b);
    for (let k = 0; k < 5; k++) { const w = box(0.04, 0.6, 0.8, gl('#ffd890')); w.position.set(b.position.x + (i % 2 ? -2.52 : 2.52), 1.5 + k * 1.3, b.position.z - 1.2 + (k % 3) * 1.1); qs.add(w); } } }
const SPK6 = new THREE.Group(); { const b = box(0.7, 1.0, 0.5, mat('#2a2a30')); SPK6.add(b); for (const y of [0.22, -0.18]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(y > 0 ? 0.14 : 0.24, y > 0 ? 0.14 : 0.24, 0.04, 16), mat('#5a5a64')); c.rotation.x = Math.PI / 2; c.position.set(0, y, 0.26); SPK6.add(c); } }
SPK6.position.set(FX + 2.2, 2.6, -6); qs.add(SPK6); { const p = box(0.1, 2.1, 0.1, mat('#2a2a2a')); p.position.set(FX + 2.2, 1.05, -6); qs.add(p); }
const NOTES6 = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), gl(SONG_GREEN)); h.scale.set(1.3, 1, 0.6); g.add(h); const st = box(0.025, 0.32, 0.025, gl(SONG_GREEN)); st.position.set(0.1, 0.16, 0); g.add(st); g.userData.p = i / 6; qs.add(g); NOTES6.push(g); }
const SNOW6 = snowField(160, FX, -6, 10, 10, 5);
const MTX = FX + 40;
{ const g = box(80, 0.04, 80, mat('#e8eef4')); g.position.set(MTX, 0.02, -30); qs.add(g);
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(14 + i * 3, 20 + R() * 12, 6), mat(i % 2 ? '#d8e0ea' : '#c8d2de')); m.position.set(MTX - 30 + i * 15, 10, -60 - (i % 2) * 10); qs.add(m); }
  const ramp = box(3, 0.4, 26, mat('#f4f8fc')); ramp.position.set(MTX, 8, -24); ramp.rotation.x = 0.55; qs.add(ramp); const tower = box(3.6, 16, 3.6, mat('#9aa4b4')); tower.position.set(MTX, 8, -36); qs.add(tower);
  for (const s of [-1, 1]) { const rl = box(0.1, 0.6, 26, mat('#c83a3a')); rl.position.set(MTX + s * 1.5, 8.4, -24); rl.rotation.x = 0.55; qs.add(rl); }
  for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.6, 8), mat('#2e4a3a')); t.position.set(MTX + (i % 2 ? 6 : -6) + R() * 2, 1.3, -6 - i * 2.4); qs.add(t); } }
const SNOW6B = snowField(140, MTX, -6, 12, 10, 6);
const tSeason = tag('寒くなるたび、街で流れる定番曲', { size: 40, w: 980, bg: '#14161c', sx: 2.15 }); qs.add(tSeason);
const tFilm = tag('タイトルの由来は、フランス映画', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tFilm);

// ---------- shots ----------
const ALL = [tWalk, tPair, tHim, tMugs, tWhite, tGift, tMemory, tAgain, t2001, tRecord, tSeason, tFilm, Q1, N01, N1];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SL2.intensity = 0; }

function shotStreet(t, quiz = 0) { // 1段目 0〜9：冬の夜、ひとりで歩く街。すれちがうふたり連れが、まぶしい（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -6); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.75, '#060a18');
  const k = quiz ? 3.0 : t;
  const zm = -2 - k * 0.7; MAN1.position.z = zm; poseWalk(MAN1, k * 4, 0.5); MAN1.userData.head.rotation.x = 0.25;
  const zp = -17 + k * 1.1; PAIR1.forEach((p, i) => { p.position.z = zp; poseWalk(p, k * 4 + i, 0.5); p.userData.head.rotation.y = i ? 0.4 : -0.4; });
  PAIR1[0].userData.arms[1].rotation.x = -0.4; PAIR1[1].userData.arms[0].rotation.x = -0.4;
  fall(SNOW1, k);
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(2.0, 1.8, u), lerp(1.8, 1.7, u), zm + lerp(3.8, 3.4, u), AX - 0.3, 1.2, zm - 6, 54);
    pin(Q1, 0.25, 3.4, 0.6); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX - 1.8, lerp(1.4, 1.5, v), zm - 2.6, AX + 0.2, 1.3, zm, 54); if (quiz) { pin(Q1, 0.25, 3.4, 0.6); Q1.userData.pop(1); } }
  pin(tWalk, 1.05); pin(tPair, 1.05);
  if (!quiz) { tWalk.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tWalk.visible = false; tPair.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、別れたばかりの男。棚には、ふたり分のマグカップ
  base(); lift(0); S.aim(BX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.8, '#06080e');
  MAN2.userData.head.rotation.x = 0.4; MAN2.userData.arms.forEach(a => a.rotation.x = -0.5);
  if (t < 4.3) { const u = ease(t / 4.3); look(BX - 1 + lerp(1.2, 0.9, u), lerp(1.4, 1.3, u), lerp(-0.4, -1.2, u), BX - 1, 1.0, -3.8, 56); }
  else { const c = t - 4.3; SL2.intensity = 3; const v = ease(clamp(c / 3.7)); look(BX + 2.4 + lerp(-0.4, -0.2, v), lerp(1.9, 1.8, v), lerp(-2.6, -3.2, v), BX + 2.4, 1.7, -4.6, 52); }
  pin(tHim, 1.05); pin(tMugs, 1.05);
  tHim.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHim.visible = false; tMugs.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWindow(t) { // 3段目 17〜25：窓の外は、音もなく白く染まる。渡せなかった贈り物が、そのまま
  base(); lift(0); S.aim(CX, -8); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.55, '#08101e');
  fall(SNOW3, t, 0.12); const w = clamp(t / 6); ROOFS3.forEach(r => r.material.color.set('#3a3040').lerp(new THREE.Color('#e8eef4'), w));
  if (t < 4.3) { const u = ease(t / 4.3); look(CX + lerp(0.2, 0.1, u), lerp(2.2, 2.3, u), lerp(-0.6, -1.4, u), CX, 2.1, -8, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + 0.7 + lerp(0.6, 0.4, v), lerp(1.6, 1.5, v), lerp(-2.4, -2.7, v), CX + 0.7, 1.25, -3.6, 50); }
  pin(tWhite, 1.05); pin(tGift, 1.05);
  tWhite.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWhite.visible = false; tGift.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBench(t) { // 4段目 25〜33：思い出すのは、楽しかった日ばかり。あの笑顔に、また会えたら
  base(); lift(0); S.aim(DX, -4);
  const now = t > 4.3;
  MEM4.forEach(p => p.visible = !now); ALONE4.visible = now; SNOW4.forEach(f => f.visible = now);
  if (!now) { S.hemi.intensity = 1.0; S.key.intensity = 0.8; qs.background.set('#e8b880'); qs.fog.color.set('#e8b880'); PL4.intensity = 5;
    MEM4[0].userData.head.rotation.y = 0.4 + Math.sin(t * 2) * 0.1; MEM4[1].userData.head.rotation.y = -0.4; MEM4[1].userData.arms[0].rotation.x = -0.6 + Math.sin(t * 3) * 0.2;
    const u = ease(t / 4.3); look(DX + lerp(0.6, 0.3, u), lerp(1.3, 1.2, u), lerp(-1.0, -1.6, u), DX, 0.9, -4, 54); }
  else { const c = t - 4.3; S.hemi.intensity = 0.45; S.key.intensity = 0.2; S.darken(0.8, '#060a18'); PL4.intensity = 3; fall(SNOW4, c);
    ALONE4.userData.head.rotation.x = 0.35; const v = ease(clamp(c / 3.7)); look(DX + lerp(2.6, 2.2, v), lerp(1.6, 1.5, v), lerp(-0.6, -1.0, v), DX, 0.9, -4, 54); }
  pin(tMemory, 1.05); pin(tAgain, 1.05);
  tMemory.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMemory.visible = false; tAgain.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2001年発売、人気バンドのボーカルのソロ曲。オリコン週間1位、再生は1億回超え
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#04060c');
  DISC.rotation.z = -t * 2.2; BARS.userData.update(t);
  N01.position.set(EX, 2.2, -2.2); N01.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N01.visible = false;
  N1.position.set(EX, 2.2, -2.2); N1.userData.pop((t - 4.8) / 0.3);
  const u = ease(clamp(t / 9)); look(EX + lerp(0.3, 0.1, u), lerp(1.7, 1.75, u), lerp(1.8, 1.2, u), EX, 1.6, -2.4, 58);
  pin(t2001, 1.05); pin(tRecord, 1.05);
  t2001.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2001.visible = false; tRecord.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：寒くなるたび、街で流れる定番曲。タイトルの由来は、フランス映画
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -6); S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.75, '#060a18'); fall(SNOW6, t);
    NOTES6.forEach((n, i) => { const u = (t * 0.35 + n.userData.p) % 1; n.position.set(FX + 2.2 - u * 2.2 + Math.sin(u * 8) * 0.2, 2.8 + u * 1.6, -5.6 + u * 1.2); n.visible = true; });
    const u = ease(t / 3.4); look(FX + lerp(-1.2, -0.8, u), lerp(1.8, 1.9, u), lerp(1.0, 0.2, u), FX + 1.2, 2.6, -6, 56); }
  else { const c = t - 3.4; NOTES6.forEach(n => n.visible = false); S.aim(MTX, -20); S.hemi.intensity = 1.0; S.key.intensity = 0.7; qs.background.set('#b8c8dc'); qs.fog.color.set('#b8c8dc'); qs.fog.far = 220; fall(SNOW6B, c);
    const v = ease(clamp(c / 3.6)); look(MTX + lerp(5, 4, v), lerp(2.4, 2.8, v), lerp(4, 2, v), MTX, 9, -26, 60); }
  pin(tSeason, 1.05); pin(tFilm, 1.05);
  if (!late) tSeason.userData.pop((t - 0.3) / 0.35); else tFilm.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（雪の並木道に戻る）
  shotStreet(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotStreet(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotWindow },
  { a: 25, b: 33, f: shotBench },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '冬の夜、<br>ひとりで歩く街。'],
  [4.6, 9.0, 'すれちがうふたり連れが、<br>まぶしい。'],
  [9.2, 13.2, '主人公は、<br>別れたばかりの男。'],
  [13.2, 17.0, '棚には、<br>ふたり分のマグカップ。'],
  [17.2, 21.0, '窓の外は、<br>音もなく白く染まる。'],
  [21.0, 25.0, '渡せなかった贈り物が、<br>そのまま。'],
  [25.2, 29.0, '思い出すのは、<br>楽しかった日ばかり。'],
  [29.0, 33.0, 'あの笑顔に、<br>また会えたら。'],
  [33.2, 37.4, '2001年発売、人気バンドの<br>ボーカルのソロ曲。'],
  [37.4, 41.8, 'オリコン週間1位、<br>再生は1億回超え。'],
  [42.2, 45.6, '寒くなるたび、<br>街で流れる定番曲。'],
  [45.6, 49.0, 'タイトルの由来は、<br>フランス映画。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>桑田佳祐の、白い恋人達。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q227', v2: true, answer: '白い恋人達', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 22710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'drone', 0.3], [4.4, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'bubble', 0.4], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [45.8, 'bubble', 0.4], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '白い恋人達': 'しろいこいびとたち', '桑田佳祐': 'くわたけいすけ', '冬の夜': 'ふゆのよる', 'ひとりで歩く街': 'ひとりであるくまち', 'すれちがうふたり連れ': 'すれちがうふたりづれ', '主人公': 'しゅじんこう', '別れたばかりの男': 'わかれたばかりのおとこ', '棚には': 'たなには', 'ふたり分': 'ふたりぶん', '窓の外': 'まどのそと', '音もなく白く染まる': 'おともなく、しろくそまる', '渡せなかった贈り物': 'わたせなかったおくりもの', '思い出す': 'おもいだす', '楽しかった日': 'たのしかったひ', 'あの笑顔に': 'あのえがおに', 'また会えたら': 'またあえたら', '2001年発売': 'にせんいちねんはつばい', '人気バンド': 'にんきバンド', 'ソロ曲': 'ソロきょく', 'オリコン週間1位': 'オリコンしゅうかんいちい', '再生は1億回超え': 'さいせいは、いちおくかいごえ', '寒くなるたび': 'さむくなるたび', '街で流れる定番曲': 'まちでながれる、ていばんきょく', 'タイトルの由来': 'タイトルのゆらい', 'フランス映画': 'フランスえいが', 'この曲': 'このきょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n冬の夜、ひとりで歩く街。すれちがうふたり連れが、まぶしい。主人公は、別れたばかりの男。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。正解は動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '冬ソング'],
  },
});
applyQuizCards({ answer: '白い恋人達', info: '桑田佳祐｜2001年', answerSize: 140, kind: '曲' });
