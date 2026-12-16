import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #244 ノッティングヒルの恋人（映画・イギリス・1999年／日本公開1999年9月4日・123分。U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/notting-hill（定額：U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/35869（U-NEXT 見放題）で2026/12/16確認。
//   Filmarks 4.0・レビュー118,185件 filmarks.com/movies/35869（上映日 1999年09月04日・123分））
// 確かめた事実（2026/12/16）：
//   ・ja.wikipedia.org ノッティングヒルの恋人：1999年のイギリスのロマンティック・コメディ映画。監督ロジャー・ミッシェル、脚本リチャード・カーティス。
//     出演ジュリア・ロバーツ、ヒュー・グラント。ロンドン西部のノッティング・ヒルを舞台に、冴えない書店主とハリウッド女優の恋愛を描く。
//     バツイチの冴えない男が旅行書専門の書店を営む。大して儲かっていないその店に、ある日どこかで見たような女性が訪れる。それはハリウッドのスター女優。
//     同居人は芸術家でかなりの変人。主人公は雑誌の記者になりすまして（ホテルで）女優と再会し、妹の誕生会に誘う。
//     ごく普通の家族と友人たちのパーティーで、女優はこれまでの女優人生では得られなかった安らぎを覚え、主人公に惹かれていく。
//     主題歌「She」エルヴィス・コステロ（シャルル・アズナヴールの曲のカバー）
// 構成（ヒント6段）：1 小さな本屋に、見覚えのある客・その人は、世界的な大スターだった → 2 店主は、さえないバツイチの男・旅の本しか置いていない、売れない店
//   → 3 家に帰れば、変わり者の同居人・会うために、雑誌の記者のふりをする → 4 妹の誕生会に、大スターを連れていく・ふつうの仲間との夜が、彼女を変えていく
//   → 5 1999年の、イギリスの恋愛映画・本屋の店主と、ハリウッド女優の恋 → 6 決め手：主演は、ジュリア・ロバーツとヒュー・グラント・主題歌は、エルヴィス・コステロのShe
// 恋の行方・結末（記者会見の場面）は言わない。人物・店・街の名前は字幕・札・小物に出さない（看板・本・雑誌は文字なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（街角でぶつかってジュースがこぼれる場面・季節が移る通りを歩く場面）は使わない。人と街は汎用の3D
const S = quizStage({ bg: '#1e2230', floor: '#3a3c44', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(24410);

const WILL = { skin: '#f0c8a8', hair: '#5a3a22', shirt: '#4a5a7a', pants: '#3a3a40' };
const STAR = { skin: '#f2d2b8', hair: '#7a4a2a', shirt: '#1a1a20', pants: '#1a1a20', long: true };
const STAR_D = { skin: '#f2d2b8', hair: '#7a4a2a', shirt: '#c83a4a', pants: '#c83a4a', long: true, skirt: true };
const SPIKE = { skin: '#f0c8a8', hair: '#c8b070', shirt: '#e8d84a', pants: '#3a6a3a' };
const SIS = { skin: '#f0c8a8', hair: '#c86a3a', shirt: '#e88ab0', pants: '#4a3a5a', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
const BOOKC = ['#c84a3a', '#3a6a9a', '#e6b450', '#5a8a5a', '#e8e0d0', '#8a4a8a', '#4a8a9a', '#d87a3a'];
function shelf(x, z, w = 3, rows = 4, ry = 0) { const g = new THREE.Group(); const back = box(w, rows * 0.5 + 0.2, 0.3, mat('#6a4a30')); back.position.y = (rows * 0.5 + 0.2) / 2; g.add(back);
  for (let r = 0; r < rows; r++) { let cx = -w / 2 + 0.1; while (cx < w / 2 - 0.15) { const bw = 0.07 + R() * 0.07, bh = 0.3 + R() * 0.12; const b = box(bw, bh, 0.22, mat(BOOKC[Math.floor(R() * BOOKC.length)])); b.position.set(cx + bw / 2, 0.15 + r * 0.5 + bh / 2, 0.1); g.add(b); cx += bw + 0.01; } }
  g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }
function globe() { const g = new THREE.Group(); const st = box(0.06, 0.3, 0.06, mat('#8a6a3a')); st.position.y = 0.15; g.add(st);
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), mat('#4a8ac8')); s.position.y = 0.45; g.add(s);
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.08 + R() * 0.05, 8, 6), mat('#6aa86a')); const a = R() * 6.28, b = (R() - 0.5) * 2; l.position.set(Math.cos(a) * 0.19, 0.45 + b * 0.12, Math.sin(a) * 0.19); l.scale.set(1, 0.5, 1); g.add(l); } return g; }
function hat(col = '#1a1a20') { const g = new THREE.Group(); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 20), mat(col)); g.add(br); const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.2, 18), mat(col)); cr.position.y = 0.1; g.add(cr); return g; }
function glasses() { const g = new THREE.Group(); for (const s of [-1, 1]) { const l = box(0.15, 0.1, 0.02, mat('#0a0a0a')); l.position.x = s * 0.09; g.add(l); } return g; }

// ---------- 1段目. 小さな本屋（x=20）。帽子とサングラスの女性が入ってきて、カウンターの店主が固まる → まぶしいフラッシュの中を歩く、赤いドレスの女性 ----------
const AX = 20;
room(AX, 10, 8, '#e8dcc4', '#8a6a4a', -5);
shelf(AX - 3.2, -4.7, 3, 5); shelf(AX + 0.2, -4.7, 3, 5); shelf(AX - 4.8, -2.2, 2.6, 4, Math.PI / 2);
{ const ct = box(2.2, 1.0, 0.7, mat('#7a5a3a')); ct.position.set(AX + 2.6, 0.5, -2.0); qs.add(ct); const reg = box(0.4, 0.3, 0.3, mat('#3a3a40')); reg.position.set(AX + 3.1, 1.15, -2.0); qs.add(reg);
  const door = box(1.2, 2.4, 0.06, gl('#cfe6f8')); door.position.set(AX + 4.92, 1.2, -0.5); door.rotation.y = Math.PI / 2; qs.add(door); }
const GLOBE1 = globe(); GLOBE1.position.set(AX + 1.7, 1.0, -1.9); qs.add(GLOBE1);
const WILL1 = person(WILL, AX + 2.6, -2.9, 0);
const STAR1 = person(STAR, AX + 3.9, -0.4, -1.4);
const HAT1 = hat(); qs.add(HAT1); const GL1 = glasses(); qs.add(GL1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const EX1 = tag('！？', { size: 60, w: 200, h: 130, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.5 }); qs.add(EX1);
const RCX = AX + 30;
{ const g = box(30, 0.04, 20, mat('#2a2a34')); g.position.set(RCX, 0.02, -6); qs.add(g); const carpet = box(2.4, 0.05, 18, mat('#b82a3a')); carpet.position.set(RCX, 0.05, -6); qs.add(carpet);
  for (const s of [-1, 1]) { const rope = box(0.06, 0.06, 16, mat('#e6b450')); rope.position.set(RCX + s * 1.5, 0.9, -6); qs.add(rope); } }
const STAR1B = person(STAR_D, RCX, -6, 0);
const FANS1 = []; for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; const p = person({ skin: '#e8c0a0', hair: '#2a2420', shirt: ['#3a3e4a', '#5a5a64', '#2a2e3a'][i % 3], pants: '#2a2a30' }, RCX + s * 2.3, -10 + Math.floor(i / 2) * 1.6, s > 0 ? -Math.PI / 2 : Math.PI / 2); FANS1.push(p); }
const FLASH1 = FANS1.map(() => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), gl('#ffffff')); qs.add(f); return f; });
const tShop = tag('小さな本屋に、見覚えのある客', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tShop);
const tStar = tag('その人は、世界的な大スターだった', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tStar);

// ---------- 2段目. カウンターでほおづえをつく男（x=100）→ だれもいない店、旅の本と地図と地球儀 ----------
const BX = 100;
room(BX, 10, 8, '#e8dcc4', '#8a6a4a', -5);
shelf(BX - 3.2, -4.7, 3, 5); shelf(BX + 0.2, -4.7, 3, 5);
{ const ct = box(2.2, 1.0, 0.7, mat('#7a5a3a')); ct.position.set(BX + 2.6, 0.5, -2.0); qs.add(ct); }
const WILL2 = person(WILL, BX + 2.6, -2.9, 0);
const CLOCK2 = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), mat('#f4f0e6')); CLOCK2.add(f); const h = box(0.03, 0.2, 0.01, mat('#1a1a1a')); h.position.set(0, 0.08, 0.01); CLOCK2.add(h); } CLOCK2.position.set(BX + 2.6, 3.4, -4.88); qs.add(CLOCK2);
const HAND2 = box(0.02, 0.28, 0.01, mat('#c83a3a')); HAND2.position.set(BX + 2.6, 3.4, -4.86); qs.add(HAND2);
const SIGH2 = tag('はぁ…', { size: 52, w: 240, h: 120, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.55 }); qs.add(SIGH2);
const EMX = BX + 30;
room(EMX, 10, 8, '#e8dcc4', '#8a6a4a', -5);
shelf(EMX - 3.4, -4.7, 3, 5); shelf(EMX - 0.2, -4.7, 3, 5); shelf(EMX + 3.2, -4.7, 3, 5);
{ const tb = box(2.4, 0.06, 1.2, mat('#8a6a48')); tb.position.set(EMX, 0.8, -1.8); qs.add(tb); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(0.08, 0.78, 0.08, mat('#6a4a30')); l.position.set(EMX + a * 1.1, 0.39, -1.8 + b * 0.5); qs.add(l); }
  const map = box(1.2, 0.01, 0.8, mat('#e8dcb0')); map.position.set(EMX - 0.4, 0.84, -1.8); qs.add(map); for (let i = 0; i < 4; i++) { const c = box(0.2 + R() * 0.2, 0.012, 0.15 + R() * 0.15, mat('#8ab87a')); c.position.set(EMX - 0.7 + R() * 0.6, 0.845, -2.0 + R() * 0.4); qs.add(c); } }
const GLOBE2 = globe(); GLOBE2.position.set(EMX + 0.7, 0.83, -1.8); qs.add(GLOBE2);
const DUST2 = []; for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), gl('#fff0c0', 0.7)); d.userData.s = [R(), R(), R()]; qs.add(d); DUST2.push(d); }
const tWill = tag('店主は、さえないバツイチの男', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tWill);
const tTravel = tag('旅の本しか置いていない、売れない店', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tTravel);

// ---------- 3段目. 散らかった部屋で、派手な服の同居人が変なポーズ（x=180）→ ホテルの一室、ノートを手にカチコチで座る男 ----------
const CX = 180;
room(CX, 9, 7, '#c8d0b0', '#7a6a5a', -5);
{ for (let i = 0; i < 8; i++) { const c = box(0.3 + R() * 0.4, 0.05, 0.3 + R() * 0.3, mat(BOOKC[i % 8])); c.position.set(CX - 3 + R() * 6, 0.06, -4 + R() * 3.5); c.rotation.y = R() * 3; qs.add(c); }
  const fr = box(0.5, 0.9, 0.5, mat('#e8e8e8')); fr.position.set(CX + 3.4, 0.45, -4.3); qs.add(fr); const cv = box(1.0, 1.2, 0.05, mat('#f0e8d8')); cv.position.set(CX - 2.8, 1.6, -4.85); qs.add(cv);
  for (let i = 0; i < 4; i++) { const sp = box(0.2 + R() * 0.3, 0.15 + R() * 0.3, 0.01, mat(['#e24050', '#4a8ac8', '#e6b450', '#5a8a5a'][i])); sp.position.set(CX - 3.1 + R() * 0.6, 1.3 + R() * 0.6, -4.82); qs.add(sp); } }
const SPIKE3 = person(SPIKE, CX + 0.4, -2.6, 0.2);
const WILL3 = person(WILL, CX - 1.4, -1.4, 0.7);
const BOWL3 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.12, 14), mat('#f0f0f0')); qs.add(BOWL3);
const HTX = CX + 30;
room(HTX, 10, 8, '#e8dcc0', '#b89a7a', -5);
{ const sofa = box(2.2, 0.5, 0.9, mat('#e8e0d0')); sofa.position.set(HTX + 1.4, 0.3, -3.2); qs.add(sofa); const sb = box(2.2, 0.8, 0.25, mat('#e8e0d0')); sb.position.set(HTX + 1.4, 0.8, -3.6); qs.add(sb);
  const ch = box(0.8, 0.5, 0.8, mat('#c8a878')); ch.position.set(HTX - 1.2, 0.3, -2.4); qs.add(ch);
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 12), mat('#f4f0f8')); fl.position.set(HTX + 0.1, 0.95, -2.8); qs.add(fl); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(['#f8c8d8', '#fff0a0', '#e24050'][i % 3])); b.position.set(HTX + 0.1 + Math.cos(i) * 0.12, 1.25 + (i % 2) * 0.08, -2.8 + Math.sin(i) * 0.12); qs.add(b); }
  const tb = box(0.9, 0.6, 0.6, mat('#8a6a48')); tb.position.set(HTX + 0.1, 0.3, -2.8); qs.add(tb);
  const win = box(3, 2.2, 0.04, gl('#cfe6f8')); win.position.set(HTX, 2.6, -4.88); qs.add(win); }
const STAR3 = person(STAR, HTX + 1.4, -3.0, 0); sit(STAR3, -0.3);
const WILL3B = person(WILL, HTX - 1.2, -2.3, 0.6); sit(WILL3B, -0.32);
const NOTE3 = box(0.24, 0.32, 0.03, mat('#f4f0e6')); qs.add(NOTE3);
const SWEAT3 = [0, 1].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), gl('#9ad0ff')); qs.add(d); return d; });
const tRoomie = tag('家に帰れば、変わり者の同居人', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tRoomie);
const tFake = tag('会うために、雑誌の記者のふりをする', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tFake);

// ---------- 4段目. 小さな家の食卓（x=260）。ロウソクのケーキと仲間たち、端の席に大スター → 灯りの下で、くつろいで笑う彼女 ----------
const DX = 260;
room(DX, 10, 8, '#e8d4b8', '#8a6a4a', -5);
{ const tb = box(3.4, 0.08, 1.4, mat('#a87a50')); tb.position.set(DX, 0.78, -2.6); qs.add(tb); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(0.1, 0.76, 0.1, mat('#7a5a3a')); l.position.set(DX + a * 1.6, 0.38, -2.6 + b * 0.6); qs.add(l); }
  for (let i = 0; i < 5; i++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.04, 16), mat('#ffffff')); pl.position.set(DX - 1.2 + i * 0.6, 0.84, -2.6 + (i % 2 ? 0.4 : -0.4)); qs.add(pl); }
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 16, 1, true), mat('#e8c060')); lamp.position.set(DX, 2.9, -2.6); qs.add(lamp); }
const CAKE4 = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 20), mat('#f8f0f0')); c.position.y = 0.11; CAKE4.add(c); const ic = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.04, 20), mat('#f0a0b8')); ic.position.y = 0.22; CAKE4.add(ic);
  for (let i = 0; i < 5; i++) { const cd = box(0.025, 0.12, 0.025, mat(['#7ab8e8', '#f8e070', '#f0a0b8'][i % 3])); const a = i * 1.256; cd.position.set(Math.cos(a) * 0.18, 0.3, Math.sin(a) * 0.18); CAKE4.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), gl('#ffd060')); fl.position.set(Math.cos(a) * 0.18, 0.38, Math.sin(a) * 0.18); CAKE4.add(fl); } }
CAKE4.position.set(DX, 0.82, -2.6); qs.add(CAKE4);
const GUESTS4 = [person(SIS, DX - 0.6, -3.6, 0), person(WILL, DX + 0.6, -3.6, 0), person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a8a5a', pants: '#3a3a40' }, DX - 2.2, -2.6, Math.PI / 2), person({ skin: '#f0c8a8', hair: '#c8a060', shirt: '#8a5a8a', pants: '#3a3a40', long: true }, DX + 2.2, -2.6, -Math.PI / 2), person(STAR_D, DX, -1.5, Math.PI)];
GUESTS4.forEach(p => sit(p, -0.32));
const L4 = new THREE.PointLight('#ffd8a0', 3, 8); L4.position.set(DX, 2.5, -2.4); qs.add(L4);
const tParty = tag('妹の誕生会に、大スターを連れていく', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tParty);
const tChange = tag('ふつうの仲間との夜が、彼女を変えていく', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tChange);
const SMILE4 = tag('♪', { size: 70, w: 150, h: 130, bg: 'rgba(255,255,255,.92)', color: '#e24050', sx: 0.42 }); qs.add(SMILE4);

// ---------- 5段目. 夜の部屋のテレビ 1999（x=340）→ 夜の通り、本屋の前の街灯の下に、男女ふたり ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N99 = tag('1999', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N99);
const STX = EX + 30;
{ const g = box(30, 0.04, 20, mat('#4a4a52')); g.position.set(STX, 0.02, -6); qs.add(g); const walk = box(14, 0.12, 3, mat('#8a8a90')); walk.position.set(STX, 0.06, -6.5); qs.add(walk);
  const cols = ['#f0c8d0', '#c8e0f0', '#f8e8b0', '#d0e8c8', '#e8d0f0']; for (let i = 0; i < 5; i++) { const h = box(2.6, 5, 3, mat(cols[i])); h.position.set(STX - 5.2 + i * 2.6, 2.5, -9.6); qs.add(h);
    for (const yy of [1.4, 3.4]) { const w = box(0.8, 0.9, 0.04, gl(yy < 2 && i === 2 ? '#ffe0a0' : '#ffe8c0')); w.position.set(STX - 5.2 + i * 2.6, yy, -8.08); qs.add(w); } }
  const shopW = box(2.0, 1.4, 0.04, gl('#ffd890')); shopW.position.set(STX, 1.3, -8.06); qs.add(shopW);
  const pole = box(0.1, 3.4, 0.1, mat('#2a2a2a')); pole.position.set(STX + 1.6, 1.7, -5.4); qs.add(pole); const lp = box(0.4, 0.3, 0.4, gl('#ffe8b0')); lp.position.set(STX + 1.6, 3.5, -5.4); qs.add(lp); }
const LS5 = new THREE.PointLight('#ffd8a0', 3, 8); LS5.position.set(STX + 1.4, 3.2, -5.2); qs.add(LS5);
const COUPLE5 = [person(WILL, STX - 0.4, -5.6, 0.5), person(STAR_D, STX + 0.4, -5.6, -0.5)];
const t1999 = tag('1999年の、イギリスの恋愛映画', { size: 44, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t1999);
const tLove = tag('本屋の店主と、ハリウッド女優の恋', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tLove);

// ---------- 6段目. 決め手（x=420）。映画館の暗い客席、光るスクリーンに向かうふたつの影 → レコードプレーヤーから、ゆっくり流れる音符 ----------
const FX = 420;
room(FX, 12, 12, '#1a1418', '#2a1a20', -8);
const SCREEN6 = box(7, 3.6, 0.06, gl('#b8b0a4')); SCREEN6.position.set(FX, 3.0, -7.85); qs.add(SCREEN6);
for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const st = box(0.7, 0.5, 0.6, mat('#8a2a34')); st.position.set(FX - 3 + c, 0.25 + r * 0.18, -3 + r * 1.1); qs.add(st); const bk = box(0.7, 0.7, 0.14, mat('#8a2a34')); bk.position.set(FX - 3 + c, 0.75 + r * 0.18, -2.75 + r * 1.1); qs.add(bk); }
const SPOT6 = [-1, 1].map(s => { const l = new THREE.SpotLight(s < 0 ? '#ffd8e0' : '#d8e8ff', 0, 16, 0.35, 0.5, 1); l.position.set(FX + s * 2.2, 6, -4); l.target.position.set(FX + s * 1.3, 2.8, -7.8); qs.add(l); qs.add(l.target); return l; });
const SIL6 = [person(WILL, FX - 0.5, -2.7, Math.PI), person(STAR_D, FX + 0.5, -2.7, Math.PI)]; SIL6.forEach(p => sit(p, -0.05));
const PLX = FX + 30;
room(PLX, 9, 7, '#e8dcc4', '#8a6a4a', -5);
{ const tb = box(1.8, 0.8, 0.9, mat('#7a5a3a')); tb.position.set(PLX, 0.4, -3.2); qs.add(tb); const pb = box(1.0, 0.16, 0.8, mat('#3a2a20')); pb.position.set(PLX, 0.88, -3.2); qs.add(pb); }
const REC6 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.012, 28), mat('#0e0e10')); REC6.position.set(PLX - 0.05, 0.97, -3.2); qs.add(REC6);
const LBL6 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.014, 16), mat('#e6b450')); LBL6.position.set(PLX - 0.05, 0.975, -3.2); qs.add(LBL6);
const NOTES6 = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), gl('#e6b450')); h.scale.set(1.3, 1, 0.6); g.add(h); const st = box(0.025, 0.3, 0.025, gl('#e6b450')); st.position.set(0.1, 0.15, 0); g.add(st); g.userData.p = i / 6; qs.add(g); NOTES6.push(g); }
const tCast = tag('主演は、ジュリア・ロバーツとヒュー・グラント', { size: 31, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tCast);
const tSong = tag('主題歌は、エルヴィス・コステロのShe', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tSong);

// ---------- shots ----------
const ALL = [tShop, tStar, tWill, tTravel, tRoomie, tFake, tParty, tChange, t1999, tLove, tCast, tSong, Q1, EX1, SIGH2, SMILE4, N99];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SPOT6.forEach(l => l.intensity = 0); }
function wear(p, h, g) { p.updateMatrixWorld(); const hd = p.userData.head; hd.updateMatrixWorld();
  h.position.copy(new THREE.Vector3(0, 0.56, 0).applyMatrix4(hd.matrixWorld)); h.quaternion.copy(hd.getWorldQuaternion(new THREE.Quaternion()));
  g.position.copy(new THREE.Vector3(0, 0.27, 0.205).applyMatrix4(hd.matrixWorld)); g.quaternion.copy(h.quaternion); }

function shotShop(t, quiz = 0) { // 1段目 0〜9：小さな本屋に、見覚えのある客。その人は、世界的な大スターだった（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.6) { S.aim(AX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    const u1 = ease(clamp(k / 2.0)); STAR1.position.set(lerp(AX + 4.1, AX + 3.6, u1), 0, lerp(-0.3, -0.8, u1)); STAR1.rotation.y = -0.9; poseWalk(STAR1, k * 5, u1 < 1 ? 0.5 : 0);
    STAR1.userData.head.rotation.y = -0.5; wear(STAR1, HAT1, GL1); HAT1.visible = GL1.visible = true;
    const fr = k > 1.6; WILL1.userData.head.rotation.y = fr ? 0.7 : 0; WILL1.userData.arms[1].rotation.x = fr ? -0.5 : 0; GLOBE1.children[1].rotation.y = k * 0.4;
    EX1.position.set(AX + 2.5, 2.35, -2.6); EX1.userData.pop(quiz ? 1 : (k - 2.0) / 0.3);
    const u = ease(clamp(k / 4.6)); look(AX + lerp(1.4, 1.6, u), lerp(1.75, 1.7, u), lerp(3.6, 3.0, u), AX + 3.1, 1.4, -1.6, 58);
    pin(Q1, -0.35, 3.4, -0.75); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.6; HAT1.visible = GL1.visible = false; S.aim(RCX, -6); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.7, '#08060c');
    const z = -9 + c * 0.9; STAR1B.position.set(RCX, 0, z); poseWalk(STAR1B, c * 4, 0.45); STAR1B.userData.arms[0].rotation.x = -0.3; STAR1B.userData.arms[0].rotation.z = 0.6;
    FANS1.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = -1.6); FLASH1[i].position.set(p.position.x + (i % 2 ? -0.35 : 0.35), 1.75, p.position.z); FLASH1[i].visible = Math.sin(c * 9 + i * 2.7) > 0.55; });
    const v = ease(clamp(c / 4.4)); look(RCX + lerp(0.8, 0.5, v), lerp(2.2, 2.1, v), z + lerp(5.4, 4.8, v), RCX, 1.4, z - 1.5, 62); }
  if (k < 4.6) FLASH1.forEach(f => f.visible = false);
  pin(tShop, 1.05); pin(tStar, 1.05);
  if (!quiz) { tShop.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tShop.visible = false; tStar.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotOwner(t) { // 2段目 9〜17：店主は、さえないバツイチの男。旅の本しか置いていない、売れない店
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
    WILL2.userData.arms[0].rotation.x = -1.9; WILL2.userData.arms[0].rotation.z = 0.25; WILL2.userData.head.rotation.z = 0.25; WILL2.userData.head.rotation.x = 0.15;
    HAND2.rotation.z = -t * 0.8; HAND2.position.set(BX + 2.6 + Math.sin(-t * 0.8) * -0.0, 3.4, -4.86);
    SIGH2.position.set(BX + 1.9, 2.45, -2.6); SIGH2.userData.pop((t - 1.4) / 0.3);
    const u = ease(t / 4.3); look(BX + lerp(1.6, 1.8, u), lerp(1.8, 1.75, u), lerp(1.0, 0.4, u), BX + 2.6, 1.5, -2.8, 56); }
  else { const c = t - 4.3; S.aim(EMX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8;
    GLOBE2.children[1].rotation.y = c * 0.3;
    DUST2.forEach(d => { const [a, b, e] = d.userData.s; d.position.set(EMX - 2 + a * 4, 0.9 + ((c * 0.15 + b) % 1) * 2, -3 + e * 2.4); });
    const v = ease(clamp(c / 3.7)); look(EMX + lerp(-1.6, -1.2, v), lerp(2.2, 2.0, v), lerp(1.4, 0.8, v), EMX, 1.2, -2.4, 60); }
  DUST2.forEach(d => d.visible = t >= 4.3);
  pin(tWill, 1.05); pin(tTravel, 1.05);
  tWill.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWill.visible = false; tTravel.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoomie(t) { // 3段目 17〜25：家に帰れば、変わり者の同居人。会うために、雑誌の記者のふりをする
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    SPIKE3.userData.arms[0].rotation.x = -2.6 + Math.sin(t * 4) * 0.3; SPIKE3.userData.arms[1].rotation.x = -1.2; SPIKE3.userData.arms[0].rotation.z = 0.4; SPIKE3.rotation.y = 0.2 + Math.sin(t * 2) * 0.4; SPIKE3.position.y = Math.abs(Math.sin(t * 5)) * 0.1;
    SPIKE3.userData.legs[0].rotation.x = -0.6; SPIKE3.userData.head.rotation.z = Math.sin(t * 3) * 0.2;
    SPIKE3.updateMatrixWorld(); const a = SPIKE3.userData.arms[1]; a.updateMatrixWorld(); BOWL3.position.copy(new THREE.Vector3(0, -0.7, 0.1).applyMatrix4(a.matrixWorld));
    WILL3.userData.head.rotation.z = -0.15;
    const u = ease(t / 4.3); look(CX + lerp(-0.4, -0.2, u), lerp(1.9, 1.85, u), lerp(1.6, 1.0, u), CX - 0.3, 1.3, -2.2, 58); }
  else { const c = t - 4.3; S.aim(HTX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    WILL3B.userData.arms.forEach(a => a.rotation.x = -1.2); WILL3B.updateMatrixWorld(); NOTE3.position.copy(new THREE.Vector3(0, 1.05, 0.5).applyMatrix4(WILL3B.matrixWorld)); NOTE3.rotation.set(-0.8, WILL3B.rotation.y, 0);
    WILL3B.position.x = HTX - 1.2 + Math.sin(c * 20) * 0.008; STAR3.userData.head.rotation.y = -0.5; STAR3.userData.head.rotation.z = 0.1;
    SWEAT3.forEach((d, i) => { const u = (c * 0.8 + i / 2) % 1; d.position.set(HTX - 1.05 + i * 0.25, 1.95 - u * 0.4, -2.0); d.visible = true; });
    const v = ease(clamp(c / 3.7)); look(HTX + lerp(0.0, 0.1, v), lerp(1.9, 1.85, v), lerp(2.6, 2.0, v), HTX + 0.1, 1.0, -2.8, 62); }
  if (t < 4.3) SWEAT3.forEach(d => d.visible = false);
  pin(tRoomie, 1.05); pin(tFake, 1.05);
  tRoomie.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRoomie.visible = false; tFake.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotParty(t) { // 4段目 25〜33：妹の誕生会に、大スターを連れていく。ふつうの仲間との夜が、彼女を変えていく
  base(); lift(0); S.aim(DX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#1a1008');
  GUESTS4.forEach((p, i) => { p.userData.arms[0].rotation.x = -1.0 - Math.sin(t * 3 + i) * 0.2; p.userData.head.rotation.y = Math.sin(t * 1.5 + i) * 0.3; });
  if (t < 4.3) { GUESTS4[0].userData.arms.forEach(a => a.rotation.x = -2.6 + Math.sin(t * 6) * 0.2);
    const u = ease(t / 4.3); look(DX + lerp(2.8, 2.5, u), lerp(2.4, 2.3, u), lerp(0.8, 0.4, u), DX - 0.2, 1.0, -2.6, 60); }
  else { const c = t - 4.3; const st = GUESTS4[4]; st.userData.head.rotation.x = -0.15; st.userData.head.rotation.y = 0; st.position.y = -0.32 + Math.abs(Math.sin(c * 4)) * 0.03;
    SMILE4.userData.pop((c - 0.8) / 0.3);
    const v = ease(clamp(c / 3.7)); look(DX + lerp(-0.1, 0.0, v), lerp(1.95, 1.9, v), lerp(-3.55, -3.45, v), DX, 1.5, -1.5, 62); pin(SMILE4, 0.45, 3.0, 0.65); }
  pin(tParty, 1.05); pin(tChange, 1.05);
  tParty.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tParty.visible = false; tChange.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：1999年の、イギリスの恋愛映画。本屋の店主と、ハリウッド女優の恋
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N99.position.set(EX, 1.3, -4.6); N99.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(STX, -6); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.75, '#06081a');
    COUPLE5[0].userData.head.rotation.y = 0.2; COUPLE5[1].userData.head.rotation.y = -0.2; COUPLE5[0].userData.arms[1].rotation.x = -0.4; COUPLE5[1].userData.arms[0].rotation.x = -0.4;
    const v = ease(clamp(c / 4.7)); look(STX + lerp(1.0, 0.6, v), lerp(1.7, 1.75, v), lerp(-0.6, -1.4, v), STX, 1.6, -6.4, 58); }
  pin(t1999, 1.05); pin(tLove, 1.05);
  t1999.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1999.visible = false; tLove.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCast(t) { // 6段目 42〜49（決め手）：主演は、ジュリア・ロバーツとヒュー・グラント。主題歌は、エルヴィス・コステロのShe
  base(); lift(0);
  const late = t > 3.4;
  NOTES6.forEach(n => n.visible = false);
  if (!late) { S.aim(FX, -4); S.hemi.intensity = 0.25; S.key.intensity = 0.15; S.darken(0.9, '#040306');
    SPOT6.forEach((l, i) => l.intensity = 5 * clamp((t - 0.2 - i * 0.3) / 0.4)); SIL6[0].userData.head.rotation.y = t > 1.6 ? -0.4 : 0; SIL6[1].userData.head.rotation.y = t > 1.8 ? 0.4 : 0;
    const u = ease(t / 3.4); look(FX + lerp(0.3, 0.1, u), lerp(2.1, 2.0, u), lerp(2.2, 1.6, u), FX, 2.3, -7.8, 60); }
  else { const c = t - 3.4; S.aim(PLX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.3, '#2a1a10');
    REC6.rotation.y = c * 3; LBL6.rotation.y = c * 3;
    NOTES6.forEach((n, i) => { const u = (c * 0.3 + n.userData.p) % 1; n.position.set(PLX - 1 + n.userData.p * 2, 1.2 + u * 1.4, -3.0 + Math.sin(u * 6 + i) * 0.3); n.visible = true; });
    const v = ease(clamp(c / 3.6)); look(PLX + lerp(0.5, 0.3, v), lerp(2.2, 2.1, v), lerp(0.6, 0.0, v), PLX, 1.3, -3.2, 58); }
  pin(tCast, 1.05); pin(tSong, 1.05);
  if (!late) tCast.userData.pop((t - 0.3) / 0.35); else tSong.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（本屋に戻る）
  shotShop(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotShop(t, 0) },
  { a: 9, b: 17, f: shotOwner },
  { a: 17, b: 25, f: shotRoomie },
  { a: 25, b: 33, f: shotParty },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotCast },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '小さな本屋に、<br>見覚えのある客。'],
  [4.6, 9.0, 'その人は、<br>世界的な大スターだった。'],
  [9.2, 13.2, '店主は、<br>さえないバツイチの男。'],
  [13.2, 17.0, '旅の本しか置いていない、<br>売れない店。'],
  [17.2, 21.0, '家に帰れば、<br>変わり者の同居人。'],
  [21.0, 25.0, '会うために、<br>雑誌の記者のふりをする。'],
  [25.2, 29.0, '妹の誕生会に、<br>大スターを連れていく。'],
  [29.0, 33.0, 'ふつうの仲間との夜が、<br>彼女を変えていく。'],
  [33.2, 37.4, '1999年の、<br>イギリスの恋愛映画。'],
  [37.4, 41.8, '本屋の店主と、<br>ハリウッド女優の恋。'],
  [42.2, 45.6, '主演は、ジュリア・ロバーツと<br>ヒュー・グラント。'],
  [45.6, 49.0, '主題歌は、<br>エルヴィス・コステロのShe。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ノッティングヒルの恋人。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q244', v2: true, answer: 'ノッティングヒルの恋人',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 24410,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.0, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [2.0, 'bubble'], [4.8, 'whoosh'], [5.4, 'meter', 0.3], [9.0, 'whoosh'], [10.4, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [30.2, 'bubble'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ノッティングヒルの恋人': 'ノッティングヒルのこいびと', '小さな本屋': 'ちいさなほんや', '見覚えのある客': 'みおぼえのあるきゃく', 'その人': 'そのひと', '世界的な大スター': 'せかいてきなだいスター', '店主': 'てんしゅ', '男': 'おとこ', '旅の本': 'たびのほん', '置いていない': 'おいていない', '売れない店': 'うれないみせ', '家に帰れば': 'いえにかえれば', '変わり者の同居人': 'かわりもののどうきょにん', '会うために': 'あうために', '雑誌の記者': 'ざっしのきしゃ', '妹の誕生会': 'いもうとのたんじょうかい', '大スター': 'だいスター', '連れていく': 'つれていく', '仲間との夜': 'なかまとのよる', '彼女を変えていく': 'かのじょをかえていく', '1999年': 'せんきゅうひゃくきゅうじゅうきゅうねん', '恋愛映画': 'れんあいえいが', 'ハリウッド女優の恋': 'ハリウッドじょゆうのこい', '主演': 'しゅえん', '主題歌': 'しゅだいか', 'She': 'シー', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n小さな本屋に、見覚えのある客。その人は、世界的な大スターだった。店主は、さえないバツイチの男。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', '映画好き', '洋画', '恋愛映画'],
  },
});
applyQuizCards({ answer: 'ノッティングヒルの<br>恋人', info: 'U-NEXT｜映画・123分', answerSize: 104 });
