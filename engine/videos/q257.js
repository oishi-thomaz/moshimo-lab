import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #257 ロマンスの神様（曲・広瀬香美・1993年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/18）：
//   ・日本レコード協会のストリーミング認定 プラチナ（1億回以上。2025年2月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「ロマンスの神様」、トラック・広瀬 香美・配信開始 2013-07-02）
//   ・ja.wikipedia.org ロマンスの神様：広瀬香美の3枚目のシングル。1993年12月1日にビクターエンタテインメントより発売。作詞・作曲 広瀬香美。
//     スキー用品チェーン・アルペンのCMソングに起用され大ヒット。累計174.9万枚（オリコン調べ）。初のオリコン1位。ウィンターソングの定番。
//     歌詞は合コンでいい男を捕まえたいという女性の本音を描いたもので、歌の主人公はOLの設定
// 物語：曲が描く状況（会社勤めの女性が、出会いを求めて飲み会に行き、となりの人にときめく）を、夜の街・会社・お店・夜空の場面で
//   自分の言葉で作り直したもの（場面の細部は創作）。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で うたてん の歌詞と見比べる）。
//   音源・ジャケット・MV の映像や設定・歌手の見た目は使わない。人と街は汎用の3D、看板・のれんは文字なし
// 構成（ヒント6段）：1 金曜の仕事帰り、向かう先は・男女が集まる、にぎやかな夜の席 → 2 主人公は、会社で働く女の人・未来の恋人を、本気で探している
//   → 3 乾杯のあと、とびきりのほほえみ・となりの席の人が、気になりだす → 4 もしかして、と胸が高鳴る・どうか、この恋を実らせて
//   → 5 1993年発売、100万枚を超えたヒット・スキー用品店のCMで流れた、冬の定番 → 6 決め手：タイトルは、恋の願いを聞いてくれる存在・カタカナ4文字＋の＋漢字2文字
const S = quizStage({ bg: '#1a1e34', floor: '#2a2a36', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(25710);

const HER = { skin: '#f4d0b8', hair: '#3a2418', shirt: '#e8e0f0', pants: '#5a5a7a', long: true, skirt: true };
const GIRL = (i) => ({ skin: '#f4d6c0', hair: ['#5a3a24', '#2a1e18'][i % 2], shirt: ['#e8a0b0', '#a0c8e8'][i % 2], pants: '#4a4a5a', long: true, skirt: true });
const GUY = (i) => ({ skin: ['#e8c0a0', '#f0c8a8', '#dcb090'][i % 3], hair: '#1a1410', shirt: ['#3a4a6a', '#f0f0ea', '#5a3a3a'][i % 3], pants: '#2a2a34', tie: i === 1 });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function glass(col = '#f0c040') { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.2, 10), gl(col, 0.9)); qs.add(g); return g; }
function heart(size = 80) { const h = tag('♥', { size, w: 160, h: 160, bg: 'rgba(0,0,0,0)', color: '#ff5a8a', sx: 0.42 }); qs.add(h); return h; }
function hold(p, obj, arm = 1, off = [0, -0.66, 0.1]) { p.updateMatrixWorld(); const a = p.userData.arms[arm]; a.updateMatrixWorld(); obj.position.copy(new THREE.Vector3(...off).applyMatrix4(a.matrixWorld)); }

// ---------- 1段目. 夜の街（x=20）。会社帰りの女の人が早足で、ちょうちんの灯るお店へ → お店の長いテーブルに、男女が向かい合う ----------
const AX = 20;
{ const road = box(40, 0.04, 14, mat('#3a3a44')); road.position.set(AX, 0.02, -5); qs.add(road);
  for (let i = 0; i < 8; i++) { const h = 6 + R() * 8; const b = box(4.4, h, 4, mat(['#3a3e54', '#4a4458', '#34384c'][i % 3])); b.position.set(AX - 16 + i * 4.6, h / 2, -12); qs.add(b);
    for (let k = 0; k < 6; k++) { const w = box(0.5, 0.6, 0.05, gl(R() > 0.4 ? '#ffd890' : '#2a2e3a')); w.position.set(b.position.x - 1.6 + (k % 3) * 1.6, 1.4 + Math.floor(k / 3) * 2.2, -9.97); qs.add(w); } }
  const shop = box(5, 3.2, 0.3, mat('#5a3a24')); shop.position.set(AX + 3, 1.6, -9.6); qs.add(shop); const door = box(1.4, 2.2, 0.05, gl('#ffcf80')); door.position.set(AX + 3, 1.1, -9.42); qs.add(door);
  for (let i = 0; i < 4; i++) { const ln = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), gl('#ff6a4a')); ln.scale.y = 1.3; ln.position.set(AX + 1.2 + i * 1.2, 2.9, -9.2); qs.add(ln); } }
const HER1 = person(HER, AX, -4, 0);
const BAG1 = box(0.3, 0.24, 0.1, mat('#8a3a4a')); qs.add(BAG1);
const PASS1 = [0, 1, 2].map(i => person(GUY(i), AX - 4 + i * 3.6, -7.2, i % 2 ? Math.PI / 2 : -Math.PI / 2));
const PX = AX + 30;
room(PX, 10, 8, '#8a5a3a', '#5a3a24', -5);
{ const tb = box(5, 0.08, 1.4, mat('#a87a4a')); tb.position.set(PX, 0.82, -2.6); qs.add(tb); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), gl('#ffb060')); l.position.set(PX - 3 + i * 1.5, 3.2, -4.6); qs.add(l); } }
const SEAT1 = [];
for (let i = 0; i < 3; i++) { const g = person(GIRL(i % 2), PX - 1.6 + i * 1.6, -1.6, Math.PI); sit(g); SEAT1.push(g); const m = person(GUY(i), PX - 1.6 + i * 1.6, -3.6, 0); sit(m); SEAT1.push(m); }
const PL1 = new THREE.PointLight('#ffc880', 3, 9); PL1.position.set(PX, 2.6, -2.6); qs.add(PL1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.5 }); qs.add(Q1);
const tFri = tag('金曜の仕事帰り、向かう先は', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tFri);
const tParty = tag('男女が集まる、にぎやかな夜の席', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tParty);

// ---------- 2段目. 夕方の会社（x=100）。パソコンの前で時計を見上げる女の人 → 鏡の前で、髪を整える ----------
const BX = 100;
room(BX, 10, 8, '#d8dce4', '#a8acb4', -5);
{ for (let i = 0; i < 3; i++) { const d = box(1.6, 0.08, 0.9, mat('#e8e8e8')); d.position.set(BX - 2.4 + i * 2.4, 0.8, -2.8); qs.add(d); const pc = box(0.7, 0.45, 0.05, gl('#3a6a9a')); pc.position.set(BX - 2.4 + i * 2.4, 1.15, -3.1); qs.add(pc); }
  const win = box(6, 2.4, 0.05, gl('#f0a070')); win.position.set(BX, 2.6, -4.88); qs.add(win); }
const CLOCK2 = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 28), mat('#ffffff')); f.rotation.x = Math.PI / 2; CLOCK2.add(f); const hA = box(0.04, 0.3, 0.02, mat('#1a1a1a')); hA.position.set(0, 0.13, 0.05); CLOCK2.add(hA); const hB = box(0.22, 0.04, 0.02, mat('#1a1a1a')); hB.position.set(0.1, 0, 0.05); CLOCK2.add(hB); CLOCK2.userData.hand = hA; }
CLOCK2.position.set(BX + 2.6, 3.4, -4.8); qs.add(CLOCK2);
const HER2 = person(HER, BX, -2.0, Math.PI); sit(HER2);
const MX = BX + 30;
room(MX, 6, 6, '#f0e8f0', '#d8d0d8', -3.5);
const MIRROR2 = box(1.6, 1.4, 0.05, gl('#c8d8e8')); MIRROR2.position.set(MX, 1.8, -3.35); qs.add(MIRROR2);
{ const fr = box(1.8, 1.6, 0.03, mat('#e8c8a0')); fr.position.set(MX, 1.8, -3.38); qs.add(fr); }
const HER2B = person(HER, MX, -2.0, Math.PI);
const SPK2 = [0, 1, 2, 3].map(() => { const s = tag('✦', { size: 70, w: 120, h: 120, bg: 'rgba(0,0,0,0)', color: '#ffe080', sx: 0.3 }); qs.add(s); return s; });
const tWork = tag('主人公は、会社で働く女の人', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tWork);
const tTonight = tag('未来の恋人を、本気で探している', { size: 36, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tTonight);

// ---------- 3段目. お店の席（x=180）。グラスを持って笑う女の人 → となりの席の男の人を、ちらりと見る ----------
const CX = 180;
room(CX, 10, 8, '#8a5a3a', '#5a3a24', -5);
{ const tb = box(4, 0.08, 1.4, mat('#a87a4a')); tb.position.set(CX, 0.82, -2.6); qs.add(tb); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), gl('#ffb060')); l.position.set(CX - 2.2 + i * 1.5, 3.2, -4.6); qs.add(l); }
  for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14), mat('#f4f4f4')); p.position.set(CX - 1.6 + i * 0.8, 0.88, -2.6); qs.add(p); } }
const HER3 = person(HER, CX - 0.4, -3.6, 0); sit(HER3);
const MAN3 = person(GUY(0), CX + 0.6, -3.6, 0); sit(MAN3);
const OTH3 = [person(GIRL(1), CX - 0.8, -1.6, Math.PI), person(GUY(2), CX + 0.8, -1.6, Math.PI)]; OTH3.forEach(p => sit(p));
const GL3 = glass(); const GL3B = glass('#e8e0d0');
const L3 = new THREE.PointLight('#ffc880', 3, 8); L3.position.set(CX, 2.6, -2.0); qs.add(L3);
const tSmile = tag('乾杯のあと、とびきりのほほえみ', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSmile);
const tNext = tag('となりの席の人が、気になりだす', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tNext);

// ---------- 4段目. 女の人のアップに、ハートが次々 → 帰り道、星空を見上げて手を合わせる ----------
const HEARTS4 = [0, 1, 2, 3, 4].map(() => heart(80));
const SKX = CX + 40;
{ const g = box(30, 0.04, 20, mat('#2a2a3a')); g.position.set(SKX, 0.02, -6); qs.add(g); for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05 + R() * 0.05, 5, 4), gl('#fff8e0')); s.position.set(SKX - 20 + R() * 40, 4 + R() * 14, -24 - R() * 6); qs.add(s); }
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.4, 28), gl('#fff0c0')); moon.position.set(SKX + 5, 12, -28); qs.add(moon);
  for (let i = 0; i < 4; i++) { const lp = box(0.1, 3.4, 0.1, mat('#5a5a60')); lp.position.set(SKX - 6 + i * 4, 1.7, -8); qs.add(lp); const lb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), gl('#ffe0a0')); lb.position.set(SKX - 6 + i * 4, 3.5, -8); qs.add(lb); } }
const HER4 = person(HER, SKX, -4, Math.PI);
const tBeat = tag('もしかして、と胸が高鳴る', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tBeat);
const tWish = tag('どうか、この恋を実らせて', { size: 44, w: 920, bg: SONG_GREEN, sx: 2.0 }); qs.add(tWish);

// ---------- 5段目. 1993（x=300）。無地のディスクと音のバー → 雪の斜面をすべる、汎用のスキーヤーたち ----------
const EX = 300;
room(EX, 10, 8, '#141c18', '#1a2420', -5);
const DISC5 = makeDisc(SONG_GREEN); DISC5.scale.setScalar(0.7); DISC5.position.set(EX - 0.7, 2.0, -3); qs.add(DISC5);
const BARS5 = makeBars(7, SONG_GREEN); BARS5.position.set(EX + 1.2, 1.0, -3); qs.add(BARS5);
const L5 = new THREE.PointLight('#c8ffd8', 2.2, 8); L5.position.set(EX, 3, -1); qs.add(L5);
const N93 = tag('1993', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N93);
const NM = tag('175万枚', { size: 90, w: 480, h: 160, bg: SONG_GREEN, sx: 1.5 }); qs.add(NM);
const SLX = EX + 40;
const SLOPE5 = new THREE.Group(); { const s = box(40, 0.2, 60, mat('#f4f8fc')); SLOPE5.add(s); for (let i = 0; i < 14; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 7), mat('#2e4e3a')); tr.position.set((i % 2 ? -1 : 1) * (8 + R() * 6), 1.6, -26 + i * 4); SLOPE5.add(tr); } }
SLOPE5.position.set(SLX, 2, -20); SLOPE5.rotation.x = 0.22; qs.add(SLOPE5);
const SKI5 = [0, 1, 2].map(i => { const g = new THREE.Group(); const p = makePerson({ skin: '#f0d0b8', hair: '#2a1e18', shirt: ['#e24050', '#3a8ac8', '#e6b450'][i], pants: '#2a2a34' }); p.userData.legs.forEach(l => l.rotation.x = -0.3); p.rotation.x = -0.25; g.add(p);
  for (const s of [-1, 1]) { const sk = box(0.1, 0.04, 1.8, mat('#1a1a1a')); sk.position.set(s * 0.14, 0.04, 0.1); g.add(sk); } qs.add(g); return g; });
const t1993 = tag('1993年発売、100万枚を超えたヒット', { size: 34, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(t1993);
const tCM = tag('スキー用品店のCMで流れた、冬の定番', { size: 36, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tCM);

// ---------- 6段目. 決め手（x=400）。雲の上にきらめく光と、空から降るハート → 文字のない7枚の札（4枚・1枚・2枚） ----------
const FX = 400;
const CL6 = []; for (let i = 0; i < 22; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.2 + R() * 1.4, 10, 8), gl('#ffe8f0', 0.9)); c.position.set(FX - 16 + R() * 32, -1 - R() * 1.5, -6 - R() * 20); c.scale.y = 0.45; qs.add(c); CL6.push(c); }
const GLOW6 = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 16), gl('#fff4c0')); GLOW6.position.set(FX, 2.6, -8); qs.add(GLOW6);
const RING6 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 8, 40), gl('#ffd860')); RING6.position.set(FX, 2.6, -8); qs.add(RING6);
const HEARTS6 = [0, 1, 2, 3, 4, 5].map(() => heart(70));
const TX = FX + 40;
room(TX, 12, 8, '#1a2420', '#202a26', -5);
const TILES6 = []; { const cols = ['#2eaa5a', '#2eaa5a', '#2eaa5a', '#2eaa5a', '#c8c8c8', '#e6b450', '#e6b450'];
  cols.forEach((c, i) => { const small = i === 4; const t = box(small ? 0.5 : 0.8, small ? 0.5 : 0.8, 0.1, mat(c)); t.position.set(TX - 3.3 + i * 1.0 + (i > 4 ? 0.1 : 0) - (i === 4 ? 0 : 0), small ? 1.55 : 1.7, -3); qs.add(t); TILES6.push(t); }); }
const L6 = new THREE.PointLight('#ffffff', 2.2, 9); L6.position.set(TX, 3, -0.5); qs.add(L6);
const tWho = tag('タイトルは、恋の願いを聞いてくれる存在', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tWho);
const tChars = tag('カタカナ4文字＋の＋漢字2文字', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tChars);

// ---------- shots ----------
const ALL = [tFri, tParty, tWork, tTonight, tSmile, tNext, tBeat, tWish, t1993, tCM, tWho, tChars, Q1, N93, NM, ...SPK2, ...HEARTS4, ...HEARTS6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotFriday(t, quiz = 0) { // 1段目 0〜9：金曜の仕事帰り、向かう先は。男女が集まる、にぎやかな飲み会（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.6) { S.aim(AX, -5); S.hemi.intensity = 0.8; S.key.intensity = 0.5; S.darken(0.3, '#0a0a1a');
    HER1.position.set(AX - 1.2 + k * 0.7, 0, -4 - k * 0.6); HER1.rotation.y = Math.PI - 0.5; poseWalk(HER1, k * 7, 0.8); hold(HER1, BAG1, 0, [0, -0.55, 0]);
    PASS1.forEach((p, i) => { p.position.x = AX - 4 + i * 3.6 + Math.sin(i) * 0 + (i % 2 ? -1 : 1) * k * 0.6; poseWalk(p, k * 5 + i, 0.6); });
    const u = ease(clamp(k / 4.6)); look(AX + lerp(-1.6, -0.8, u), lerp(1.8, 1.9, u), lerp(1.4, 0.2, u), AX + 1.2, 1.5, -6.5, 58); }
  else { const c = k - 4.6; S.aim(PX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.5, '#1a0a06');
    SEAT1.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(c * 2 + i) * 0.25; p.userData.arms[1].rotation.x = -0.9 - Math.sin(c * 3 + i) * 0.2; });
    const v = ease(clamp(c / 4.4)); look(PX + lerp(-3.6, -3.2, v), lerp(2.6, 2.4, v), lerp(0.6, 0.0, v), PX, 1.0, -2.6, 58); }
  pin(Q1, 0.62, 3.4, 0.75); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.6 ? (k - 2.6) / 0.3 : 0));
  pin(tFri, 1.05); pin(tParty, 1.05);
  if (!quiz) { tFri.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tFri.visible = false; tParty.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotOffice(t) { // 2段目 9〜17：主人公は、会社で働く女の人。今夜こそ、すてきな人と出会いたい
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.7;
    HER2.userData.arms.forEach(a => a.rotation.x = -1.2 + Math.sin(t * 12) * 0.05); HER2.userData.head.rotation.x = -0.2 * ease(clamp((t - 1.8) / 0.5)); HER2.userData.head.rotation.y = -0.3 * ease(clamp((t - 1.8) / 0.5));
    CLOCK2.userData.hand.rotation.z = -t * 0.4;
    const u = ease(t / 4.3); look(BX + lerp(2.0, 1.7, u), lerp(1.7, 1.6, u), lerp(-0.2, -0.6, u), BX - 0.2, 1.1, -2.4, 60); }
  else { const c = t - 4.3; S.aim(MX, -2); S.hemi.intensity = 1.1; S.key.intensity = 0.8;
    HER2B.userData.arms[0].rotation.x = -2.6 + Math.sin(c * 4) * 0.15; HER2B.userData.arms[1].rotation.x = -2.2;
    SPK2.forEach((s, i) => { s.position.set(MX - 0.8 + i * 0.5, 2.2 + Math.sin(c * 3 + i) * 0.2, -3.2); s.userData.pop((c - 0.8 - i * 0.25) / 0.3); });
    const v = ease(clamp(c / 3.7)); look(MX + lerp(1.2, 0.9, v), lerp(2.0, 1.95, v), lerp(0.8, 0.2, v), MX - 0.2, 1.7, -2.6, 58); }
  pin(tWork, 1.05); pin(tTonight, 1.05);
  tWork.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWork.visible = false; tTonight.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSeat(t) { // 3段目 17〜25：グラスを手に、とっておきの笑顔。となりの席の人が、気になりだす
  base(); lift(0);
  S.aim(CX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.5, '#1a0a06');
  HER3.userData.arms[1].rotation.x = -1.6; hold(HER3, GL3, 1); MAN3.userData.arms[0].rotation.x = -1.0; hold(MAN3, GL3B, 0);
  if (t < 4.3) { HER3.userData.head.rotation.y = 0; MAN3.userData.head.rotation.y = 0;
    const u = ease(t / 4.3); look(CX + lerp(-0.2, -0.1, u), lerp(1.5, 1.45, u), lerp(-1.9, -2.0, u), CX - 0.3, 1.15, -3.6, 62); }
  else { const c = t - 4.3; HER3.userData.head.rotation.y = -0.5 * ease(clamp((c - 0.4) / 0.4)); MAN3.userData.head.rotation.y = 0.2 * Math.sin(c * 2);
    const v = ease(clamp(c / 3.7)); look(CX + lerp(0.1, 0.1, v), lerp(1.5, 1.45, v), lerp(-1.95, -2.05, v), CX + 0.1, 1.15, -3.6, 60); }
  pin(tSmile, 1.05); pin(tNext, 1.05);
  tSmile.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSmile.visible = false; tNext.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBeat(t) { // 4段目 25〜33：この人かもしれない、と胸が高鳴る。どうか、この恋を実らせて
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.6, '#2a0a14');
    HER3.userData.arms[1].rotation.x = -1.6; hold(HER3, GL3, 1); HER3.userData.head.rotation.y = -0.4;
    HEARTS4.forEach((h, i) => { const k = ((t * 0.8 + i * 0.2) % 1); h.position.set(CX - 0.4 + (i - 2) * 0.22, 1.9 + k * 0.9, -3.3); h.userData.pop((t - 0.6 - i * 0.3) / 0.25); h.scale.multiplyScalar(1 + Math.sin(t * 8 + i) * 0.08); });
    const u = ease(t / 4.3); look(CX + lerp(-0.4, -0.3, u), lerp(1.75, 1.7, u), lerp(-1.6, -2.0, u), CX - 0.4, 1.8, -3.6, 58); }
  else { const c = t - 4.3; S.aim(SKX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.75, '#04061a');
    HER4.userData.arms.forEach(a => a.rotation.set(-1.9, 0, 0)); HER4.userData.arms[0].rotation.z = -0.3; HER4.userData.arms[1].rotation.z = 0.3; HER4.userData.head.rotation.x = -0.4;
    const v = ease(clamp(c / 3.7)); look(SKX + lerp(0.8, 0.5, v), lerp(1.2, 1.1, v), lerp(-0.6, -1.4, v), SKX, 3.2, -10, 62); }
  pin(tBeat, 1.05); pin(tWish, 1.05);
  tBeat.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBeat.visible = false; tWish.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：1993年発売、ミリオンセラーのシングル。スキー用品店のCMソング、冬の定番
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.8, '#020806');
    DISC5.rotation.z = -t * 2.4; BARS5.userData.update(t);
    N93.position.set(EX - 0.7, 3.4, -3); N93.userData.pop((t - 0.8) / 0.3);
    NM.position.set(EX + 1.2, 3.4, -3); NM.userData.pop((t - 2.2) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.3, 0.2, u), lerp(2.3, 2.2, u), lerp(4.0, 3.4, u), EX + 0.2, 2.2, -3, 60); }
  else { const c = t - 4.3; S.aim(SLX, -10); S.hemi.intensity = 1.3; S.key.intensity = 1.0; qs.background.set('#a8d0f0'); qs.fog.color.set('#a8d0f0');
    SKI5.forEach((g, i) => { const z = -30 + c * 5 + i * 3; g.position.set(SLX + Math.sin(c * 1.8 + i * 2) * 3 + (i - 1) * 2.4, 2.1 + Math.sin(0.22) * (-20 - z) * 0 + (-(z + 20)) * Math.tan(0.22) + 0.1, z); g.rotation.y = Math.cos(c * 1.8 + i * 2) * 0.4; });
    const v = ease(clamp(c / 4.7)); look(SLX + lerp(-2.4, -2.0, v), lerp(3.0, 2.8, v), lerp(-3.0, -4.0, v), SLX, 0.9, -15, 60); }
  pin(t1993, 1.05); pin(tCM, 1.05);
  t1993.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1993.visible = false; tCM.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）：タイトルは、恋をかなえてくれる存在。カタカナ4文字＋の＋漢字2文字
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -8); S.hemi.intensity = 1.2; S.key.intensity = 0.8; qs.background.set('#f0c8d8'); qs.fog.color.set('#f0c8d8');
    GLOW6.scale.setScalar(1 + Math.sin(t * 4) * 0.12); RING6.rotation.z = t; RING6.rotation.x = 0.4;
    HEARTS6.forEach((h, i) => { const k = ((t * 0.35 + i / 6) % 1); h.position.set(FX - 2.5 + i, 3.8 - k * 3.2, -7); h.userData.pop((t - 0.4 - i * 0.2) / 0.3); });
    const u = ease(t / 3.4); look(FX + lerp(0.4, 0.2, u), lerp(2.0, 2.2, u), lerp(-1.0, -2.0, u), FX, 2.4, -8, 60); }
  else { const c = t - 3.4; S.aim(TX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.75, '#020806');
    TILES6.forEach((tl, i) => { tl.visible = c > 0.2 + i * 0.14; tl.rotation.y = Math.max(0, 1 - (c - 0.2 - i * 0.14) * 4) * 1.5; });
    const v = ease(clamp(c / 3.6)); look(TX - 0.3, lerp(1.9, 1.8, v), lerp(9.5, 8.5, v), TX - 0.3, 1.7, -3, 62); }
  pin(tWho, 1.05); pin(tChars, 1.05);
  if (!late) tWho.userData.pop((t - 0.3) / 0.35); else tChars.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（夜の街に戻る）
  shotFriday(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotFriday(t, 0) },
  { a: 9, b: 17, f: shotOffice },
  { a: 17, b: 25, f: shotSeat },
  { a: 25, b: 33, f: shotBeat },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '金曜の仕事帰り、<br>向かう先は、'],
  [4.6, 9.0, '男女が集まる、<br>にぎやかな夜の席。'],
  [9.2, 13.2, '主人公は、<br>会社で働く女の人。'],
  [13.2, 17.0, '未来の恋人を、<br>本気で探している。'],
  [17.2, 21.0, '乾杯のあと、<br>とびきりのほほえみ。'],
  [21.0, 25.0, 'となりの席の人が、<br>気になりだす。'],
  [25.2, 29.0, 'もしかして、<br>と胸が高鳴る。'],
  [29.0, 33.0, 'どうか、<br>この恋を実らせて。'],
  [33.2, 37.4, '1993年発売、<br>100万枚を超えたヒット。'],
  [37.4, 41.8, 'スキー用品店のCMで流れた、<br>冬の定番。'],
  [42.2, 45.6, 'タイトルは、恋の願いを<br>聞いてくれる存在。'],
  [45.6, 49.0, 'カタカナ4文字＋の＋<br>漢字2文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ロマンスの神様。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q257', v2: true, answer: 'ロマンスの神様', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'hopeful', seed: 25710,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 34.2, 38.2, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.0, 'bubble'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [25.8, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [42.8, 'bubble'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ロマンスの神様': 'ロマンスのかみさま', '金曜の仕事帰り': 'きんようのしごとがえり', '向かう先': 'むかうさき', '男女が集まる': 'だんじょがあつまる', '夜の席': 'よるのせき', '主人公': 'しゅじんこう', '会社で働く女の人': 'かいしゃではたらくおんなのひと', '未来の恋人': 'みらいのこいびと', '本気で探している': 'ほんきでさがしている', '乾杯': 'かんぱい', 'となりの席の人': 'となりのせきのひと', '気になりだす': 'きになりだす', '胸が高鳴る': 'むねがたかなる', 'この恋を実らせて': 'このこいをみのらせて', '1993年発売': 'せんきゅうひゃくきゅうじゅうさんねんはつばい', '100万枚を超えた': 'ひゃくまんまいをこえた', 'スキー用品店のCMで流れた': 'スキーようひんてんのシーエムでながれた', '冬の定番': 'ふゆのていばん', 'タイトル': 'タイトル', '恋の願い': 'こいのねがい', '聞いてくれる存在': 'きいてくれるそんざい', 'カタカナ4文字＋の＋': 'カタカナよもじ、たす、の、たす、', '漢字2文字': 'かんじふたもじ', 'この曲': 'このきょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n金曜の仕事帰り、向かう先は、男女が集まる、にぎやかな夜の席。主人公は、会社で働く女の人。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。正解は動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '冬うた'],
  },
});
applyQuizCards({ answer: 'ロマンスの神様', info: '広瀬香美｜1993年', answerSize: 120, kind: '曲' });
