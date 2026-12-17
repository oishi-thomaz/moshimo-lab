import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #253 ミッション：インポッシブル／デッドレコニング PART ONE（映画・アメリカ・2023年／日本公開2023年7月21日・163分。Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/mission-impossible-7（定額：Amazon Prime Video）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/86239（Prime Video 見放題）で2026/12/17確認。
//   Filmarks 4.0・レビュー82,626件 filmarks.com/movies/86239（上映日 2023年7月21日・163分））
// 確かめた事実（2026/12/17）：
//   ・ja.wikipedia.org ミッション:インポッシブル/デッドレコニング PART ONE：2023年公開のアメリカのスパイアクション映画。シリーズ第7作目。日本公開2023年7月21日。
//     ロシアの次世代潜水艦は推測航法（デッドレコニング）による新しい航行システムの為に高度なAIを搭載。AIは潜航中に暴走し、自らが発射した魚雷をUターンさせて自爆。
//     IMFエージェントのイーサン・ハントは、2つの鍵を組み合わせると十字架型になる特殊な鍵の片割れを手に入れるよう指令を受け、アラビア砂漠に向かう。
//     “エンティティ”は自我を持つ高度なAIで、サイバー空間を伝って世界中のあらゆるAIに自在に侵入する。
//     アブダビの空港で、凄腕の女スリであるグレースに鍵をすり盗られてしまった
//   ・Filmarks の作品ページのあらすじ：イーサン・ハントとIMFチームは、これまでで最も危険な任務に乗り出す。全人類を脅かす恐ろしい新兵器が悪の手に渡る前に追跡する
// 構成（ヒント6段）：1 海の底で、最新の潜水艦が・自分の魚雷に、沈められる → 2 主人公は、極秘組織の工作員・任務は、ある鍵の片方を手に入れること
//   → 3 敵は、意思を持ったAI・世界中のネットに、入り込む → 4 空港の人ごみで・凄腕の女スリに、鍵を盗まれる
//   → 5 2023年の、アメリカ映画・人気スパイシリーズの、7作目 → 6 決め手：2つ合わせると、十字の形になる鍵・タイトルの意味は、推測航法
// 結末（鍵の行方・だれがどうなるか・最後の場面）は言わない。人物・組織・国・街の名前は字幕・札・小物に出さない（空港・画面・地図は文字なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（バイクで崖から飛ぶ・列車の上の戦い・小さな黄色い車のカーチェイス）は使わない。人と乗り物は汎用の3D
const S = quizStage({ bg: '#06203a', floor: null, fogNear: 20, fogFar: 90 });
const qs = S.scene;
const R = rng(25310);

const AGENT = { skin: '#e8c0a0', hair: '#2a1e16', shirt: '#2a2e38', pants: '#1e2028' };
const THIEF = { skin: '#f0d0b8', hair: '#3a2418', shirt: '#a82a3a', pants: '#1a1a22', long: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 十字の鍵の片方（side: -1 左半分 / 1 右半分）
function halfKey(side) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#d8dce4', metalness: 0.8, roughness: 0.25, emissive: '#2a3040' });
  const v = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.08), m); v.position.x = side * 0.06; g.add(v); const h = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), m); h.position.set(side * 0.22, 0.25, 0); g.add(h);
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.1), m); t.position.set(side * 0.13, -0.3 - i * 0.14, 0); g.add(t); }
  const gem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.1), gl('#60c0ff')); gem.position.set(side * 0.03, 0.25, 0.02); g.add(gem); qs.add(g); return g; }

// ---------- 1段目. 暗い海の底（x=20）。大きな潜水艦が魚雷を撃つ → 魚雷がぐるりと戻ってきて、潜水艦に向かう ----------
const AX = 20;
{ const sb = box(80, 0.1, 60, mat('#0e2a3a')); sb.position.set(AX, -6, -20); qs.add(sb); for (let i = 0; i < 18; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + R() * 1.4), mat('#123040')); r.position.set(AX - 30 + R() * 60, -5.6, -10 - R() * 30); qs.add(r); } }
const SUB1 = new THREE.Group(); { const m = mat('#2a3038'); const h = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 14, 20), m); h.rotation.z = Math.PI / 2; SUB1.add(h);
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 14), m); cap.scale.x = 1.8; cap.position.x = s * 7; SUB1.add(cap); }
  const tw = box(2.4, 1.6, 0.8, m); tw.position.set(2, 1.6, 0); SUB1.add(tw); const fin = box(1.2, 0.08, 1.4, m); fin.position.set(2.4, 1.9, 0); SUB1.add(fin);
  const tl = box(0.1, 1.8, 1.8, m); tl.position.set(-8.6, 0, 0); SUB1.add(tl); for (let i = 0; i < 8; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.1, 8), gl('#ffd890')); w.position.set(-4 + i * 1.2, 0.3, 1.11); SUB1.add(w); } }
SUB1.position.set(AX, 0, -12); qs.add(SUB1);
const TORP1 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.6, 10), mat('#8a8a90')); b.rotation.z = Math.PI / 2; TORP1.add(b); const n = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat('#8a8a90')); n.position.x = 0.8; TORP1.add(n); } qs.add(TORP1);
const TRAIL1 = []; for (let i = 0; i < 22; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 4), gl('#c8e8ff', 0.6)); qs.add(b); TRAIL1.push(b); }
const BUB1 = []; for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + R() * 0.08, 6, 4), gl('#a8d8ff', 0.5)); b.userData.s = [R(), R(), R()]; qs.add(b); BUB1.push(b); }
const FLASH1 = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), gl('#ffd8a0', 0.8)); qs.add(FLASH1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tSub = tag('海の底で、最新の潜水艦が', { size: 44, w: 920, bg: '#14161c', sx: 2.0 }); qs.add(tSub);
const tTorp = tag('自分の魚雷に、沈められる', { size: 44, w: 920, bg: '#e24050', sx: 2.0 }); qs.add(tTorp);
// 魚雷の道すじ（前へ出て、大きく回って戻ってくる）
function torpPos(u, out = new THREE.Vector3()) { const sx = AX + 8.6, cy = 0, cz = -12; if (u < 0.35) { const k = u / 0.35; return out.set(sx + k * 8, cy, cz + k * 1.5); }
  const a = (u - 0.35) / 0.65; const ang = a * Math.PI; return out.set(sx + 8 + Math.sin(ang) * 5 - a * 12, cy + Math.sin(ang) * 1.2, cz + 1.5 + (1 - Math.cos(ang)) * 4 - a * 7.5); }

// ---------- 2段目. 夕方の砂漠（x=100）。砂丘を歩く黒い服の男 → 手のひらの上で光る、鍵の片方 ----------
const BX = 100;
{ const g = box(80, 0.04, 60, mat('#d8a868')); g.position.set(BX, 0.02, -15); qs.add(g); for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(4 + R() * 3, 16, 10), mat('#d09858')); d.scale.y = 0.35; d.position.set(BX - 30 + i * 7, 0, -14 - R() * 14); qs.add(d); } }
const SUN2 = new THREE.Mesh(new THREE.CircleGeometry(2.4, 28), gl('#ffb860')); SUN2.position.set(BX + 6, 5, -60); qs.add(SUN2);
const AG2 = person(AGENT, BX, -4, Math.PI / 2);
const HKX = BX + 40;
room(HKX, 6, 5, '#1a1a22', '#2a2a30', -3);
const HAND2 = new THREE.Group(); { const pm = box(0.9, 0.14, 0.8, mat('#e8c0a0')); HAND2.add(pm); for (let i = 0; i < 4; i++) { const f = box(0.16, 0.12, 0.5, mat('#e8c0a0')); f.position.set(-0.3 + i * 0.2, 0.02, -0.62); HAND2.add(f); } const th = box(0.18, 0.12, 0.4, mat('#e8c0a0')); th.position.set(0.55, 0, -0.1); th.rotation.y = -0.6; HAND2.add(th); const sl = box(1.0, 0.3, 0.9, mat('#2a2e38')); sl.position.set(0, -0.05, 0.85); HAND2.add(sl); }
HAND2.position.set(HKX, 1.2, -1.6); qs.add(HAND2);
const KEY2 = halfKey(-1); KEY2.rotation.x = -Math.PI / 2; KEY2.scale.setScalar(0.7);
const GLOW2 = new THREE.PointLight('#60c0ff', 0, 4); GLOW2.position.set(HKX, 1.8, -1.6); qs.add(GLOW2);
const tSpy = tag('主人公は、極秘組織の工作員', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tSpy);
const tKey = tag('任務は、ある鍵の片方を手に入れること', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tKey);

// ---------- 3段目. 暗い部屋の画面の壁（x=180）。光の点と線が画面から画面へ広がる → 地球を包んでいく光の網 ----------
const CX = 180;
room(CX, 14, 8, '#0a0e18', '#0e121c', -6);
const SCR3 = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const s = box(1.8, 1.0, 0.06, gl('#0e1a2a')); s.position.set(CX - 4.75 + c * 1.9, 0.9 + r * 1.1, -5.85); qs.add(s); SCR3.push(s); }
const NODES3 = []; for (let i = 0; i < 30; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), gl('#ff3a4a')); n.position.set(CX - 5 + R() * 10, 0.6 + R() * 4.2, -5.78); n.userData.d = Math.hypot(n.position.x - CX, n.position.y - 2.6); qs.add(n); NODES3.push(n); }
const LINKS3 = []; for (let i = 0; i < 30; i++) { const a = NODES3[i], b = NODES3[(i * 7 + 3) % 30]; const L = a.position.distanceTo(b.position); const l = box(L, 0.02, 0.02, gl('#ff6a6a', 0.7)); l.position.copy(a.position).add(b.position).multiplyScalar(0.5); l.rotation.z = Math.atan2(b.position.y - a.position.y, b.position.x - a.position.x); l.userData.d = Math.max(a.userData.d, b.userData.d); qs.add(l); LINKS3.push(l); }
const GBX = CX + 40;
const EARTH3 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 28, 20), mat('#2a5a9a')); EARTH3.position.set(GBX, 3, -8); qs.add(EARTH3);
for (let i = 0; i < 10; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.6 + R() * 0.4, 10, 8), mat('#4a8a5a')); const a = R() * 6.28, b = (R() - 0.5) * 2; l.position.set(Math.cos(a) * 1.8, b * 1.2, Math.sin(a) * 1.8); l.scale.set(1, 0.5, 1); EARTH3.add(l); }
const NET3 = new THREE.Mesh(new THREE.IcosahedronGeometry(2.45, 2), new THREE.MeshBasicMaterial({ color: '#ff4a5a', wireframe: true, transparent: true, opacity: 0.0 })); NET3.position.copy(EARTH3.position); qs.add(NET3);
const tAI = tag('敵は、意思を持ったAI', { size: 48, w: 860, bg: '#14161c', sx: 1.9 }); qs.add(tAI);
const tNet = tag('世界中のネットに、入り込む', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tNet);

// ---------- 4段目. 明るい空港のロビー（x=260）。人ごみで、赤い服の女が男とすれ違う → 走り去る女の手に鍵、男は空っぽの手を見る ----------
const DX = 260;
{ const fl = box(40, 0.04, 20, mat('#e8e4dc')); fl.position.set(DX, 0.02, -6); qs.add(fl); const bw = box(40, 8, 0.2, gl('#a8c8e0')); bw.position.set(DX, 4, -14); qs.add(bw);
  for (let i = 0; i < 10; i++) { const c = box(0.4, 8, 0.4, mat('#d8d8dc')); c.position.set(DX - 18 + i * 4, 4, -13.6); qs.add(c); } const rf = box(40, 0.3, 20, mat('#f4f4f4')); rf.position.set(DX, 8, -6); qs.add(rf);
  for (let i = 0; i < 4; i++) { const bd = box(2.4, 1.2, 0.1, mat('#1a1a22')); bd.position.set(DX - 6 + i * 4, 5.2, -13.4); qs.add(bd); for (let k = 0; k < 4; k++) { const r = box(2.0, 0.12, 0.02, gl(k % 2 ? '#ffd040' : '#e8e8e8')); r.position.set(DX - 6 + i * 4, 5.6 - k * 0.25, -13.33); qs.add(r); } } }
const CROWD4 = []; for (let i = 0; i < 16; i++) { const p = person({ skin: ['#f0c8a8', '#e8c0a0', '#c89a78'][i % 3], hair: ['#2a2018', '#6a4a2a', '#c8a060'][i % 3], shirt: ['#5a6a8a', '#8a8a8a', '#c8b898', '#6a8a6a'][i % 4], pants: '#3a3a44', long: i % 3 === 0 }, DX - 6 + (i % 8) * 1.6, -6 - Math.floor(i / 8) * 2.4, 0); p.userData.ph = R() * 6; p.userData.dir = i % 2 ? 1 : -1; CROWD4.push(p); }
const AG4 = person(AGENT, DX - 0.6, -3.2, Math.PI / 2);
const TH4 = person(THIEF, DX + 1.4, -3.0, -Math.PI / 2);
const KEY4 = halfKey(-1); KEY4.scale.setScalar(0.32);
const EX4 = tag('！？', { size: 60, w: 200, h: 130, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.5 }); qs.add(EX4);
const tAir = tag('空港の人ごみで', { size: 50, w: 800, bg: '#14161c', sx: 1.8 }); qs.add(tAir);
const tThief = tag('凄腕の女スリに、鍵を盗まれる', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tThief);

// ---------- 5段目. 2023（x=340）。夜の部屋のテレビ → 暗い壁に1枚ずつ灯る7枚の光る板と、「7」 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N23 = tag('2023', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N23);
const PNX = EX + 30;
room(PNX, 14, 8, '#0e0e14', '#141418', -5);
const PAN5 = []; for (let i = 0; i < 7; i++) { const p = box(0.9, 1.2, 0.06, gl('#2a2a30')); p.position.set(PNX - (i < 4 ? 1.65 : 1.1) + (i < 4 ? i : i - 4) * 1.1, i < 4 ? 3.0 : 1.75, -4.85); qs.add(p); PAN5.push(p); }
const N7 = tag('7', { size: 110, w: 170, h: 170, bg: '#e24050', sx: 0.62 }); qs.add(N7);
const t2023 = tag('2023年の、アメリカ映画', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2023);
const t7th = tag('人気スパイシリーズの、7作目', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(t7th);

// ---------- 6段目. 決め手（x=420）。暗い台の上で、2つの鍵が合わさって十字になる → 海図の上のコンパスと定規、引かれていく線 ----------
const FX = 420;
room(FX, 8, 6, '#14161e', '#1a1c24', -4);
{ const pd = box(2.6, 0.9, 1.6, mat('#2a2a34')); pd.position.set(FX, 0.45, -2.2); qs.add(pd); }
const KL6 = halfKey(-1), KR6 = halfKey(1);
const L6 = new THREE.PointLight('#60c0ff', 0, 5); L6.position.set(FX, 2.0, -1.4); qs.add(L6);
const MPX = FX + 30;
room(MPX, 8, 6, '#3a3028', '#4a3a2e', -4);
{ const tb = box(3.6, 0.9, 2.4, mat('#6a4a30')); tb.position.set(MPX, 0.45, -2.2); qs.add(tb); const ch = box(3.2, 0.02, 2.0, mat('#e8dcb8')); ch.position.set(MPX, 0.92, -2.2); qs.add(ch);
  for (let i = 0; i < 5; i++) { const gx = box(3.2, 0.005, 0.01, gl('#b8a888')); gx.position.set(MPX, 0.935, -3.0 + i * 0.4); qs.add(gx); const gz = box(0.01, 0.005, 2.0, gl('#b8a888')); gz.position.set(MPX - 1.2 + i * 0.6, 0.935, -2.2); qs.add(gz); }
  const cs = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.32, 32), gl('#3a3a3a')); cs.rotation.x = -Math.PI / 2; cs.position.set(MPX + 1.0, 0.94, -2.8); qs.add(cs); }
const RULER6 = box(1.8, 0.02, 0.16, gl('#c8e0f0', 0.7)); RULER6.position.set(MPX - 0.2, 0.95, -2.0); RULER6.rotation.y = 0.35; qs.add(RULER6);
const DIV6 = new THREE.Group(); for (const s of [-1, 1]) { const l = box(0.03, 0.6, 0.03, mat('#b8b8c0')); l.position.set(s * 0.1, 0.28, 0); l.rotation.z = s * 0.3; DIV6.add(l); } qs.add(DIV6);
const ROUTE6 = []; for (let i = 0; i < 12; i++) { const d = box(0.1, 0.006, 0.025, gl('#c82a2a')); const u = i / 11; d.position.set(MPX - 1.3 + u * 2.4, 0.94, -1.6 - u * 0.9 + Math.sin(u * 3) * 0.1); d.rotation.y = 0.35; qs.add(d); ROUTE6.push(d); }
const L6b = new THREE.PointLight('#ffe0b0', 2.4, 6); L6b.position.set(MPX, 2.6, -1.2); qs.add(L6b);
const tCross = tag('2つ合わせると、十字の形になる鍵', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCross);
const tDR = tag('タイトルの意味は、推測航法', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tDR);

// ---------- shots ----------
const ALL = [tSub, tTorp, tSpy, tKey, tAI, tNet, tAir, tThief, t2023, t7th, tCross, tDR, Q1, EX4, N23, N7];
function base() { S.reset(); qs.fog.near = 20; qs.fog.far = 90; ALL.forEach(x => x.visible = false); GLOW2.intensity = 0; L6.intensity = 0; }
const _v = new THREE.Vector3(), _w = new THREE.Vector3();

function shotSub(t, quiz = 0) { // 1段目 0〜9：海の底で、最新の潜水艦が、自分の魚雷に、沈められる（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.6 : t;
  S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.aim(AX, -12);
  const u = clamp((k + 0.6) / 7.2); torpPos(u, _v); torpPos(Math.min(1, u + 0.01), _w); TORP1.position.copy(_v); TORP1.lookAt(_w); TORP1.rotateY(-Math.PI / 2); TORP1.visible = u < 0.99;
  TRAIL1.forEach((b, i) => { const uu = u - i * 0.012; b.visible = uu > 0; if (uu > 0) torpPos(uu, b.position); b.material.opacity = 0.6 * (1 - i / 22); });
  SUB1.rotation.z = k > 6.6 ? -0.08 * clamp((k - 6.6) / 2) : 0; SUB1.position.y = k > 6.6 ? -clamp((k - 6.6) / 2.4) * 1.4 : 0;
  FLASH1.visible = k > 6.55 && k < 7.6; FLASH1.position.set(AX + 2, 0, -10.8); FLASH1.scale.setScalar(0.5 + clamp((k - 6.55) / 0.5) * 2.4); FLASH1.material.opacity = 0.8 * (1 - clamp((k - 6.8) / 0.8));
  BUB1.forEach(b => { const [a, c, d] = b.userData.s; b.position.set(AX - 10 + a * 22, -5 + ((c * 10 + k * 0.8) % 10), -6 - d * 12); });
  if (k < 4.6) { const v = ease(clamp(k / 4.6)); look(AX + lerp(-4, -2, v), lerp(2.0, 1.6, v), lerp(10, 8.5, v), AX + 4, 0, -12, 60); }
  else { const c = k - 4.6; const v = ease(clamp(c / 4.4)); look(AX + lerp(9, 8, v), lerp(6.0, 5.4, v), lerp(16, 14, v), AX + 8, 0, -9, 60); }
  pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.6 ? (k - 2.6) / 0.3 : 0));
  pin(tSub, 1.05); pin(tTorp, 1.05);
  if (!quiz) { tSub.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tSub.visible = false; tTorp.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotDesert(t) { // 2段目 9〜17：主人公は、極秘組織の工作員。任務は、ある鍵の片方を手に入れること
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 1.0; S.key.intensity = 1.1; qs.background.set('#f0b878'); qs.fog.color.set('#f0b878'); qs.fog.near = 30; qs.fog.far = 120;
    AG2.position.x = BX - 2 + t * 0.7; poseWalk(AG2, t * 5, 0.8);
    const u = ease(t / 4.3); look(BX + lerp(2.4, 2.6, u), lerp(1.6, 1.5, u), lerp(1.4, 0.8, u), BX + t * 0.7 - 1.4, 1.3, -4, 56); }
  else { const c = t - 4.3; S.aim(HKX, -2); S.hemi.intensity = 0.35; S.key.intensity = 0.3; qs.background.set('#06080e'); qs.fog.color.set('#06080e'); GLOW2.intensity = 3;
    KEY2.position.set(HKX, 1.32 + Math.sin(c * 2) * 0.02, -1.7); KEY2.rotation.set(-Math.PI / 2, 0, c * 0.3);
    const v = ease(clamp(c / 3.7)); look(HKX + lerp(0.6, 0.4, v), lerp(2.6, 2.4, v), lerp(0.2, -0.2, v), HKX, 1.2, -1.7, 52); }
  pin(tSpy, 1.05); pin(tKey, 1.05);
  tSpy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSpy.visible = false; tKey.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotAI(t) { // 3段目 17〜25：敵は、意思を持ったAI。世界中のネットに、入り込む
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -4); S.hemi.intensity = 0.2; S.key.intensity = 0.1; qs.background.set('#04060a'); qs.fog.color.set('#04060a');
    const r = t * 1.6; NODES3.forEach(n => n.visible = n.userData.d < r); LINKS3.forEach(l => l.visible = l.userData.d < r - 0.3);
    SCR3.forEach((s, i) => s.material.color.setHSL(0.6, 0.4, 0.08 + (Math.hypot(s.position.x - CX, s.position.y - 2.6) < r ? 0.06 : 0)));
    const u = ease(t / 4.3); look(CX + lerp(0.4, 0.2, u), lerp(2.4, 2.5, u), lerp(3.4, 2.4, u), CX, 2.6, -5.8, 62); }
  else { const c = t - 4.3; S.aim(GBX, -8); S.hemi.intensity = 0.7; S.key.intensity = 0.6; qs.background.set('#02030a'); qs.fog.color.set('#02030a');
    EARTH3.rotation.y = c * 0.3; NET3.rotation.y = c * 0.3; NET3.material.opacity = 0.75 * clamp(c / 2.4); NET3.scale.setScalar(0.96 + clamp(c / 2.4) * 0.04);
    const v = ease(clamp(c / 3.7)); look(GBX + lerp(0.6, 0.3, v), lerp(3.4, 3.2, v), lerp(1.6, 0.4, v), GBX, 3, -8, 58); }
  pin(tAI, 1.05); pin(tNet, 1.05);
  tAI.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAI.visible = false; tNet.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotAirport(t) { // 4段目 25〜33：空港の人ごみで、凄腕の女スリに、鍵を盗まれる
  base(); lift(0);
  S.aim(DX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.0; qs.background.set('#d8e8f4'); qs.fog.color.set('#d8e8f4'); qs.fog.near = 30; qs.fog.far = 120;
  CROWD4.forEach((p, i) => { p.position.x = DX - 6 + (i % 8) * 1.6 + p.userData.dir * ((t * 0.7 + p.userData.ph) % 2 - 1) * 0.6; p.rotation.y = p.userData.dir > 0 ? Math.PI / 2 : -Math.PI / 2; poseWalk(p, t * 5 + p.userData.ph, 0.7); });
  if (t < 4.3) { const w = clamp(t / 3.2); AG4.position.x = DX - 1.4 + w * 1.2; TH4.position.x = DX + 1.6 - w * 2.4; poseWalk(AG4, t * 5, 0.7); poseWalk(TH4, t * 5 + 1, 0.7);
    const grab = t > 1.7; TH4.userData.arms[1].rotation.x = grab && t < 2.4 ? -0.8 : 0;
    AG4.updateMatrixWorld(); KEY4.visible = true; if (!grab) { KEY4.position.set(AG4.position.x + 0.05, 1.0, AG4.position.z + 0.2); } else { TH4.userData.arms[1].updateMatrixWorld(); KEY4.position.set(0, -0.66, 0.1).applyMatrix4(TH4.userData.arms[1].matrixWorld); }
    KEY4.rotation.set(0, 0, 0.3);
    const u = ease(t / 4.3); look(DX + lerp(0.6, 0.3, u), lerp(2.0, 1.9, u), lerp(1.2, 0.4, u), DX + 0.2, 1.3, -3.1, 58); }
  else { const c = t - 4.3; AG4.position.x = DX - 0.2; AG4.rotation.y = 0.3; AG4.userData.arms[0].rotation.x = -1.2; AG4.userData.head.rotation.x = 0.4;
    TH4.position.x = DX - 0.8 - c * 1.8; TH4.rotation.y = -Math.PI / 2; poseWalk(TH4, c * 8, 1.0); TH4.userData.arms[1].updateMatrixWorld(); KEY4.position.set(0, -0.66, 0.1).applyMatrix4(TH4.userData.arms[1].matrixWorld); KEY4.visible = true;
    EX4.position.set(DX - 0.2, 2.35, -3.2); EX4.userData.pop((c - 0.6) / 0.3);
    const v = ease(clamp(c / 3.7)); look(DX + lerp(1.6, 1.4, v), lerp(1.9, 1.85, v), lerp(0.8, 0.4, v), DX - 0.8, 1.4, -3.1, 60); }
  pin(tAir, 1.05); pin(tThief, 1.05);
  tAir.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAir.visible = false; tThief.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSeries(t) { // 5段目 33〜42：2023年の、アメリカ映画。人気スパイシリーズの、7作目
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N23.position.set(EX, 1.3, -4.6); N23.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(PNX, -3); S.hemi.intensity = 0.2; S.key.intensity = 0.1; S.darken(0.9, '#030306');
    PAN5.forEach((p, i) => p.material.color.set(c > 0.2 + i * 0.25 ? (i === 6 ? '#e24050' : '#e8e8f0') : '#2a2a30'));
    N7.position.set(PNX + 1.1, 1.75, -4.3); N7.userData.pop((c - 2.0) / 0.3);
    const v = ease(clamp(c / 4.7)); look(PNX + lerp(0.3, 0.1, v), lerp(2.1, 2.0, v), lerp(3.4, 2.8, v), PNX, 2.0, -4.8, 58); }
  pin(t2023, 1.05); pin(t7th, 1.05);
  t2023.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2023.visible = false; t7th.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：2つ合わせると、十字の形になる鍵。タイトルの意味は、推測航法
  base(); lift(0);
  const late = t > 3.4;
  KL6.visible = !late; KR6.visible = !late;
  if (!late) { S.aim(FX, -2); S.hemi.intensity = 0.25; S.key.intensity = 0.2; S.darken(0.9, '#020306'); const j = ease(clamp((t - 0.6) / 1.4)); L6.intensity = 1 + j * 3;
    KL6.position.set(FX - lerp(0.9, 0, j), 1.55, -2.2); KR6.position.set(FX + lerp(0.9, 0, j), 1.55, -2.2); KL6.rotation.set(0, Math.sin(t) * 0.2 * (1 - j), 0); KR6.rotation.copy(KL6.rotation);
    const u = ease(t / 3.4); look(FX + lerp(0.2, 0.1, u), lerp(1.8, 1.7, u), lerp(0.6, 0.2, u), FX, 1.55, -2.2, 56); }
  else { const c = t - 3.4; S.aim(MPX, -2); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.5, '#0a0806');
    ROUTE6.forEach((d, i) => d.visible = c > 0.3 + i * 0.2); DIV6.position.set(MPX + 0.6 + Math.sin(c * 1.4) * 0.2, 0.94, -2.6); DIV6.rotation.y = c * 0.6;
    const v = ease(clamp(c / 3.6)); look(MPX + lerp(0.3, 0.2, v), lerp(3.2, 3.0, v), lerp(0.2, -0.2, v), MPX, 0.92, -2.2, 56); }
  pin(tCross, 1.05); pin(tDR, 1.05);
  if (!late) tCross.userData.pop((t - 0.3) / 0.35); else tDR.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（海の底に戻る）
  shotSub(3.6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotSub(t, 0) },
  { a: 9, b: 17, f: shotDesert },
  { a: 17, b: 25, f: shotAI },
  { a: 25, b: 33, f: shotAirport },
  { a: 33, b: 42, f: shotSeries },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '海の底で、<br>最新の潜水艦が、'],
  [4.6, 9.0, '自分の魚雷に、<br>沈められる。'],
  [9.2, 13.2, '主人公は、<br>極秘組織の工作員。'],
  [13.2, 17.0, '任務は、ある鍵の片方を<br>手に入れること。'],
  [17.2, 21.0, '敵は、<br>意思を持ったAI。'],
  [21.0, 25.0, '世界中のネットに、<br>入り込む。'],
  [25.2, 29.0, '空港の<br>人ごみで、'],
  [29.0, 33.0, '凄腕の女スリに、<br>鍵を盗まれる。'],
  [33.2, 37.4, '2023年の、<br>アメリカ映画。'],
  [37.4, 41.8, '人気スパイシリーズの、<br>7作目。'],
  [42.2, 45.6, '2つ合わせると、<br>十字の形になる鍵。'],
  [45.6, 49.0, 'タイトルの意味は、<br>推測航法。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ミッション：インポッシブル<br>デッドレコニング PART ONE。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q253', v2: true, answer: 'ミッション：インポッシブル／デッドレコニング PART ONE',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 25310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 6.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 44.0, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [1.0, 'bubble'], [4.8, 'whoosh'], [5.6, 'alarm', 0.25], [6.6, 'poof', 0.8], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.0, 'meter', 0.3], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.0, 'meter', 0.3], [25.0, 'whoosh'], [27.0, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [40.2, 'bubble'], [42.0, 'whoosh'], [44.0, 'meter', 0.4], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ミッション：インポッシブル': 'ミッションインポッシブル', 'デッドレコニング': 'デッドレコニング', 'PART ONE': 'パートワン', '海の底': 'うみのそこ', '最新の潜水艦': 'さいしんのせんすいかん', '自分の魚雷': 'じぶんのぎょらい', '沈められる': 'しずめられる', '主人公': 'しゅじんこう', '極秘組織の工作員': 'ごくひそしきのこうさくいん', '任務': 'にんむ', 'ある鍵の片方': 'あるかぎのかたほう', '手に入れる': 'てにいれる', '敵は': 'てきは', '意思を持った': 'いしをもった', 'AI': 'エーアイ', '世界中': 'せかいじゅう', '入り込む': 'はいりこむ', '空港の人ごみ': 'くうこうのひとごみ', '凄腕の女スリ': 'すごうでのおんなスリ', '鍵を盗まれる': 'かぎをぬすまれる', '2023年': 'にせんにじゅうさんねん', 'アメリカ映画': 'アメリカえいが', '人気': 'にんき', '7作目': 'ななさくめ', '2つ合わせる': 'ふたつあわせる', '十字の形になる鍵': 'じゅうじのかたちになるかぎ', 'タイトルの意味': 'タイトルのいみ', '推測航法': 'すいそくこうほう', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n海の底で、最新の潜水艦が、自分の魚雷に、沈められる。主人公は、極秘組織の工作員。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', '映画好き', '洋画', 'スパイ映画'],
  },
});
applyQuizCards({ answer: 'ミッション：<br>インポッシブル／<br>デッドレコニング<br>PART ONE', info: 'Prime Video｜映画・163分', answerSize: 84 });
