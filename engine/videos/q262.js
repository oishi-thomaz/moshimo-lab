import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #262 Lovers Again（曲・EXILE・2007年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/19）：
//   ・日本レコード協会のストリーミング認定 プラチナ（1億回以上。2025年11月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「Lovers Again」、トラック・EXILE・配信開始 2015-02-23。ゴールドは2023年7月度）
//   ・ja.wikipedia.org Lovers Again：EXILEの22枚目のシングル。2007年1月17日に rhythm zone から発売。作詞 松尾潔、作曲・編曲 Jin Nakamura。
//     第一興商の年間カラオケリクエストランキングで2007年3位・2008年2位・2009年6位、7年連続で20位以内。
//     2025年11月にストリーミング再生1億回でプラチナ認定（Billboard JAPAN の集計でも1億回超え）
//   ・UtaTen の解説記事（utaten.com/specialArticle/index/7910）：2007年リリースの冬の名曲。別れた男女の切ない恋心を描いた歌
//   ・歌詞との重なり（tools/lyric-check.py、j-lyric.net/artist/a000607/l009ac5.html）：曲名の切れ端（gain・ver・ove）だけ
// 物語：曲が描く状況（冬、別れた恋人への気持ちが残っていて、もう一度やり直したいと願う）を、冬の夕方の街・ひとりの部屋・並木道の場面で
//   自分の言葉で作り直したもの（場面の細部は創作）。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で j-lyric の歌詞と見比べる）。
//   音源・ジャケット・MV の映像や設定・歌手の見た目は使わない。人と街は汎用の3D、看板は文字なし
// 構成（ヒント6段）：1 冬の夕方、人ごみで足が止まる・すれちがったのは、別れた恋人に似た人 → 2 主人公は、恋人と別れた男・寒い季節を、ひとりきりでやりすごす
//   → 3 白い息と、光る並木道・去年は2人で、この道を歩いた → 4 しまいこんだ気持ちが、また動きだす・前みたいに、となりにいたい
//   → 5 2007年発売、冬のカラオケで何年も上位・ストリーミング1億回をこえた、男性ダンス&ボーカル集団の曲 → 6 決め手：タイトルは、英語の2つの単語・訳すと、恋人たちが、ふたたび
const S = quizStage({ bg: '#1a2034', floor: '#2a2e3c', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(26210);

const HIM = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#2a2e3a', pants: '#2a2a34' };
const HER = { skin: '#f4d0b8', hair: '#4a2a1a', shirt: '#e8e0d8', pants: '#6a4a5a', long: true, skirt: true };
const CR = (i) => ({ skin: ['#e8c0a0', '#f0c8a8', '#d8b090'][i % 3], hair: ['#2a2018', '#5a3a24', '#1a1410'][i % 3], shirt: ['#4a4a5a', '#6a3a3a', '#3a5a4a', '#5a4a6a'][i % 4], pants: '#2a2a34', long: i % 2 === 0, skirt: i % 4 === 0 });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function scarf(p, c) { const s = box(0.46, 0.12, 0.34, mat(c)); s.position.y = 1.5; p.add(s); }
function street(x, z) { const g = box(40, 0.04, 20, mat('#4a4a54')); g.position.set(x, 0.02, z); qs.add(g);
  for (let i = 0; i < 8; i++) { const h = 6 + R() * 8; const b = box(4.4, h, 4, mat(['#3a3e54', '#4a4458', '#34384c'][i % 3])); b.position.set(x - 16 + i * 4.6, h / 2, z - 8); qs.add(b);
    for (let k = 0; k < 6; k++) { const w = box(0.5, 0.6, 0.05, gl(R() > 0.4 ? '#ffd890' : '#2a2e3a')); w.position.set(b.position.x - 1.6 + (k % 3) * 1.6, 1.4 + Math.floor(k / 3) * 2.2, z - 5.97); qs.add(w); } } }
function snow(n, x0, w, z0, d) { const a = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), gl('#ffffff')); s.userData = { p: R(), x: x0 - w / 2 + R() * w, z: z0 - R() * d }; qs.add(s); a.push(s); } return a; }
function fall(a, t) { a.forEach((s, i) => { const k = (t * 0.22 + s.userData.p) % 1; s.position.set(s.userData.x + Math.sin(t + i) * 0.15, 4.6 - k * 4.6, s.userData.z); }); }
function heart(size = 80, col = '#ff5a8a') { const h = tag('♥', { size, w: 160, h: 160, bg: 'rgba(0,0,0,0)', color: col, sx: 0.42 }); qs.add(h); return h; }

// ---------- 1段目. 冬の夕方の街（x=20）。行きかう人の中で、男が立ち止まって振り返る → スカーフの女の人が、遠ざかっていく ----------
const AX = 20;
street(AX, -6);
const CROWD1 = [0, 1, 2, 3, 4, 5].map(i => person(CR(i), AX - 6 + i * 2.4, -5.5 - (i % 2) * 1.6, i % 2 ? Math.PI / 2 : -Math.PI / 2));
const HIM1 = person(HIM, AX - 0.4, -3.4, 0); scarf(HIM1, '#8a2a2a');
const HER1 = person(HER, AX + 1.0, -5.0, -Math.PI / 2); scarf(HER1, '#e8a0b0');
const SN1 = snow(36, AX, 10, -1, 8);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.5 }); qs.add(Q1);
const EX1 = tag('！', { size: 80, w: 130, h: 130, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.4 }); qs.add(EX1);
const tStop = tag('冬の夕方、人ごみで足が止まる', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tStop);
const tLike = tag('すれちがったのは、別れた恋人に似た人', { size: 35, w: 1020, bg: SONG_GREEN, sx: 2.2 }); qs.add(tLike);

// ---------- 2段目. ひとりの部屋（x=100）。窓の外は雪、マグカップは1つ → 夜道を、ひとりで歩く（x=130） ----------
const BX = 100;
room(BX, 9, 7, '#5a5a6a', '#4a4038', -5);
{ const win = box(2.8, 2.0, 0.04, gl('#18203a')); win.position.set(BX + 1.4, 2.5, -4.88); qs.add(win);
  const sofa = box(2.4, 0.5, 0.9, mat('#3a4a5a')); sofa.position.set(BX - 0.6, 0.3, -2.4); qs.add(sofa); const sb = box(2.4, 0.8, 0.25, mat('#3a4a5a')); sb.position.set(BX - 0.6, 0.85, -2.85); qs.add(sb);
  const tb = box(1.0, 0.4, 0.6, mat('#6a5040')); tb.position.set(BX - 0.6, 0.2, -1.4); qs.add(tb);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 12), mat('#e8e4dc')); mug.position.set(BX - 0.4, 0.47, -1.4); qs.add(mug); }
const HIM2 = person({ ...HIM, shirt: '#5a5a6a' }, BX - 0.6, -2.3, 0); sit(HIM2, -0.1);
const SN2 = snow(24, BX + 1.4, 2.6, -4.95, 0.05);
const LP2 = new THREE.PointLight('#ffd8a0', 1.6, 6); LP2.position.set(BX - 2, 2, -1.5); qs.add(LP2);
const WX = BX + 30;
street(WX, -6);
const HIM2B = person(HIM, WX + 3, -3.6, -Math.PI / 2); scarf(HIM2B, '#8a2a2a');
const SN2B = snow(36, WX, 10, -1, 8);
const tWho = tag('主人公は、恋人と別れた男', { size: 44, w: 920, bg: '#14161c', sx: 1.95 }); qs.add(tWho);
const tAlone = tag('寒い季節を、ひとりきりでやりすごす', { size: 34, w: 1020, bg: SONG_GREEN, sx: 2.2 }); qs.add(tAlone);

// ---------- 3段目. 光る並木道（x=180）、白い息の男 → 同じ道を歩く、去年の2人（x=210、セピア） ----------
const CX = 180;
function avenue(x) { const g = box(40, 0.04, 20, mat('#3a3a44')); g.position.set(x, 0.02, -6); qs.add(g); const walk = box(4, 0.06, 30, mat('#8a8070')); walk.position.set(x, 0.04, -8); qs.add(walk);
  const lights = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const tr = box(0.2, 2.4, 0.2, mat('#3a2a20')); tr.position.set(x + s * 2.6, 1.2, -2 - i * 3); qs.add(tr);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), mat('#2a3a2a')); cr.position.set(x + s * 2.6, 2.8, -2 - i * 3); qs.add(cr);
    for (let k = 0; k < 8; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), gl('#ffe6a0')); const a = k * 0.8; l.position.set(x + s * 2.6 + Math.cos(a) * 1.02, 2.6 + Math.sin(k * 1.7) * 0.6, -2 - i * 3 + Math.sin(a) * 1.02); qs.add(l); lights.push(l); } } return lights; }
const LIGHTS3 = avenue(CX);
const HIM3 = person(HIM, CX, -3.2, 0); scarf(HIM3, '#8a2a2a');
const BREATH3 = [0, 1, 2].map(() => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), gl('#ffffff', 0.6)); qs.add(b); return b; });
const PX = CX + 30;
avenue(PX);
const PAIR3 = [person({ ...HIM, shirt: '#6a5a4a' }, PX - 0.3, -6, 0), person({ ...HER, shirt: '#e8d0b0' }, PX + 0.3, -6, 0)];
const tAve = tag('白い息と、光る並木道', { size: 46, w: 900, bg: '#14161c', sx: 1.9 }); qs.add(tAve);
const tLast = tag('去年は2人で、この道を歩いた', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tLast);

// ---------- 4段目. 夜の橋の上（x=260）、男の胸に小さな光がともる → 遠くの女の人へ、手をのばす（x=290） ----------
const DX = 260;
{ const water = box(40, 0.04, 30, gl('#0e1830')); water.position.set(DX, 0, -10); qs.add(water); const br = box(30, 0.4, 3, mat('#6a6a74')); br.position.set(DX, 1.0, -3); qs.add(br);
  const rail = box(30, 0.1, 0.1, mat('#c8c8d0')); rail.position.set(DX, 2.1, -4.4); qs.add(rail);
  for (let i = 0; i < 12; i++) { const p = box(0.06, 0.9, 0.06, mat('#c8c8d0')); p.position.set(DX - 8 + i * 1.5, 1.65, -4.4); qs.add(p); }
  for (let i = 0; i < 16; i++) { const l = box(0.4, 0.5, 0.05, gl('#ffd890')); l.position.set(DX - 15 + i * 2, 1.5 + R() * 4, -18); qs.add(l); } }
const HIM4 = person(HIM, DX, -3.2, 0, 1.2); scarf(HIM4, '#8a2a2a');
const GLOW4 = heart(70, '#ffb0c8');
const SN4 = snow(30, DX, 8, -1, 6);
const FAR4 = person(HER, DX + 30, -9, Math.PI, 0); scarf(FAR4, '#e8a0b0');
const HIM4B = person(HIM, DX + 30, -3.0, Math.PI, 0); scarf(HIM4B, '#8a2a2a');
const SN4B = snow(30, DX + 30, 8, -1, 10);
{ const g = box(20, 0.04, 20, mat('#e8ecf4')); g.position.set(DX + 30, 0.02, -6); qs.add(g); }
const tMove = tag('しまいこんだ気持ちが、また動きだす', { size: 37, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tMove);
const tBack = tag('前みたいに、となりにいたい', { size: 42, w: 960, bg: SONG_GREEN, sx: 2.05 }); qs.add(tBack);

// ---------- 5段目. 夜の部屋（x=340）、無地のディスクと 2007 → カラオケの部屋（x=370）、マイクと音のバー ----------
const EX = 340;
room(EX, 10, 8, '#2a2a3a', '#3a3440', -5);
const DISC5 = makeDisc(); DISC5.position.set(EX, 1.35, -3.6); DISC5.scale.setScalar(0.7); qs.add(DISC5);
const N07 = tag('2007', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N07);
const L5 = new THREE.PointLight('#8affb0', 2.0, 8); L5.position.set(EX, 2.6, -1.4); qs.add(L5);
const KX = EX + 30;
room(KX, 9, 7, '#3a2a4a', '#2a2030', -5);
{ const scr = box(3.2, 1.8, 0.06, gl('#2a6a8a')); scr.position.set(KX, 2.4, -4.88); qs.add(scr); const sofa = box(4, 0.5, 0.9, mat('#8a2a4a')); sofa.position.set(KX, 0.3, -1.2); qs.add(sofa); }
const BARS5 = makeBars(9); BARS5.position.set(KX, 1.2, -4.7); qs.add(BARS5);
const SING5 = person({ ...HIM, shirt: '#4a6a8a' }, KX - 0.5, -2.4, 0.3);
const MIC5 = box(0.06, 0.26, 0.06, mat('#2a2a2a')); qs.add(MIC5);
const FR5 = [person(CR(1), KX + 0.8, -1.2, Math.PI), person(CR(2), KX + 1.6, -1.2, Math.PI)]; FR5.forEach(p => sit(p, -0.12));
const L5B = new THREE.PointLight('#d080ff', 2.4, 9); L5B.position.set(KX, 3, -2); qs.add(L5B);
const tYear = tag('2007年発売、冬のカラオケで何年も上位', { size: 32, w: 1040, bg: '#e6b450', color: '#14161c', sx: 2.25 }); qs.add(tYear);
const tStream = tag('ストリーミング1億回をこえた、男性ダンス&ボーカル集団の曲', { size: 31, w: 1060, bg: SONG_GREEN, sx: 2.3 }); qs.add(tStream);

// ---------- 6段目. 決め手（x=420）。英語のマス2つ → 2つのハートが近づいて重なる（x=450） ----------
const FX = 420;
{ const wall = box(12, 8, 0.2, mat('#101a14')); wall.position.set(FX, 4, -3.2); qs.add(wall); }
const TILES6 = [0, 1].map(i => { const g = new THREE.Group(); const t = box(1.6, 1.3, 0.14, mat(i === 0 ? SONG_GREEN : '#f4f0e6')); g.add(t);
  const lb = tag(i === 0 ? '英語①' : '英語②', { size: 44, w: 260, h: 100, bg: 'rgba(0,0,0,0)', color: i === 0 ? '#ffffff' : '#14161c', sx: 0.95 }); lb.position.set(0, 0, 0.12); lb.userData.pop(1); g.add(lb);
  g.position.set(FX - 0.95 + i * 1.9, 2.0, -3); qs.add(g); return g; });
const HX = FX + 30;
{ const g = box(20, 0.04, 20, mat('#e8ecf4')); g.position.set(HX, 0.02, -6); qs.add(g); }
const H6 = [heart(120), heart(120, '#ff8ab0')];
const PAIR6 = [person(HIM, HX - 1.4, -4, Math.PI / 2), person(HER, HX + 1.4, -4, -Math.PI / 2)]; scarf(PAIR6[0], '#8a2a2a'); scarf(PAIR6[1], '#e8a0b0');
const SN6 = snow(36, HX, 10, -1, 8);
const tEng = tag('タイトルは、英語の2つの単語', { size: 46, w: 900, bg: '#14161c', sx: 1.9 }); qs.add(tEng);
const tMean = tag('訳すと、恋人たちが、ふたたび', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tMean);

// ---------- shots ----------
const ALL = [tStop, tLike, tWho, tAlone, tAve, tLast, tMove, tBack, tYear, tStream, tEng, tMean, Q1, EX1, GLOW4, N07, ...H6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotCrowd(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -5); S.hemi.intensity = 0.8; S.key.intensity = 0.6; qs.background.set('#3a3a5a'); qs.fog.color.set('#3a3a5a');
  const k = quiz ? 3.0 : t; fall(SN1, k);
  CROWD1.forEach((p, i) => { const d = i % 2 ? 1 : -1; p.position.x = AX - 6 + i * 2.4 + d * ((k * 0.9) % 4); poseWalk(p, k * 6 + i, 0.7); });
  const u = clamp(k / 7); HER1.position.x = AX + 0.6 + u * 4.2; poseWalk(HER1, k * 6, 0.8);
  HIM1.rotation.y = k > 3.2 ? lerp(0, 1.2, ease(clamp((k - 3.2) / 0.8))) : 0; HIM1.userData.head.rotation.y = k > 3.6 ? 0.4 : 0;
  if (k < 4.4) { const v = ease(clamp(k / 4.4)); look(AX + lerp(-1.6, -1.2, v), lerp(1.9, 1.8, v), lerp(1.8, 0.8, v), AX + 0.4, 1.3, -4.5, 58);
    pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX - 2.6, lerp(1.8, 1.75, v), lerp(0.2, -0.4, v), AX + 1.8, 1.2, -5.0, 56);
    EX1.position.set(AX - 0.1, 1.55, -3.3); EX1.userData.pop((k - 4.8) / 0.3); if (quiz) { pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(1); EX1.visible = false; } }
  pin(tStop, 1.05); pin(tLike, 1.05);
  if (!quiz) { tStop.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tStop.visible = false; tLike.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotAlone(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.35; S.darken(0.6, '#06080e'); fall(SN2, t);
    SN2.forEach(s => s.position.y = 1.6 + (s.position.y / 4.6) * 1.8);
    HIM2.userData.head.rotation.y = 0.5; HIM2.userData.arms.forEach(a => a.rotation.x = -0.4);
    const u = ease(t / 4.3); look(BX + lerp(-2.4, -2.0, u), lerp(1.9, 1.8, u), lerp(1.4, 0.8, u), BX + 0.2, 1.2, -3.2, 58); }
  else { const c = t - 4.3; S.aim(WX, -5); S.hemi.intensity = 0.55; S.key.intensity = 0.4; qs.background.set('#141a2e'); qs.fog.color.set('#141a2e'); fall(SN2B, c);
    HIM2B.position.x = WX + 2 - c * 0.9; poseWalk(HIM2B, c * 5, 0.6); HIM2B.userData.head.rotation.x = 0.35;
    const v = ease(clamp(c / 3.7)); look(WX + lerp(-1.0, -1.4, v), 1.6, lerp(0.8, 0.4, v), WX + 0.4, 1.1, -3.6, 56); }
  pin(tWho, 1.05); pin(tAlone, 1.05);
  tWho.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWho.visible = false; tAlone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotAvenue(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -5); S.hemi.intensity = 0.45; S.key.intensity = 0.3; qs.background.set('#101428'); qs.fog.color.set('#101428');
    LIGHTS3.forEach((l, i) => l.visible = Math.sin(t * 3 + i) > -0.6);
    HIM3.position.z = -3.2 - t * 0.3; poseWalk(HIM3, t * 4, 0.5);
    BREATH3.forEach((b, i) => { const k = (t * 0.8 + i / 3) % 1; b.position.set(CX + 0.5, 1.6 + k * 0.4, HIM3.position.z + 0.3 + k * 0.4); b.scale.setScalar(0.6 + k * 1.5); b.material.opacity = 0.6 * (1 - k); });
    const u = ease(t / 4.3); look(CX + lerp(0.9, 0.7, u), lerp(1.8, 1.75, u), lerp(-0.2, -1.0, u) - t * 0.3, CX, 1.5, -6, 58); }
  else { const c = t - 4.3; S.aim(PX, -5); S.hemi.intensity = 1.0; S.key.intensity = 0.7; qs.background.set('#c8a878'); qs.fog.color.set('#c8a878');
    PAIR3.forEach((p, i) => { p.position.z = -4 - c * 0.5; poseWalk(p, c * 5 + i * 3, 0.6); p.userData.arms[i ? 0 : 1].rotation.z = i ? -0.35 : 0.35; });
    const v = ease(clamp(c / 3.7)); look(PX + 0.6, 1.8, lerp(1.0, 0.4, v), PX, 1.3, -6, 58); }
  pin(tAve, 1.05); pin(tLast, 1.05);
  tAve.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAve.visible = false; tLast.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHeart(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.75, '#04060e'); fall(SN4, t);
    HIM4.userData.arms[0].rotation.x = -0.9; HIM4.userData.head.rotation.x = 0.3;
    GLOW4.position.set(DX, 2.4, -3.0); GLOW4.userData.pop((t - 1.0) / 0.4); const s = 1 + Math.sin(t * 6) * 0.1; GLOW4.scale.multiplyScalar(t > 1.4 ? s : 1);
    const u = ease(t / 4.3); look(DX + lerp(0.8, 0.6, u), lerp(2.6, 2.5, u), lerp(1.2, 0.6, u), DX, 2.4, -3.4, 58); }
  else { const c = t - 4.3; S.aim(DX + 30, -5); S.hemi.intensity = 0.7; S.key.intensity = 0.5; qs.background.set('#28304a'); qs.fog.color.set('#28304a'); fall(SN4B, c);
    HIM4B.userData.arms[1].rotation.x = -1.5 * ease(clamp(c / 1.4)); FAR4.position.z = -9 - c * 0.4; poseWalk(FAR4, c * 4, 0.5); FAR4.rotation.y = Math.PI;
    const v = ease(clamp(c / 3.7)); look(DX + 30 - 0.8, 1.9, lerp(-0.4, -0.8, v), DX + 30, 1.0, -9, 56); }
  pin(tMove, 1.05); pin(tBack, 1.05);
  tMove.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMove.visible = false; tBack.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.7, '#04080a');
    DISC5.rotation.z = t * 1.5; N07.position.set(EX, 2.35, -3.4); N07.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX, lerp(1.9, 1.8, u), lerp(2.4, 1.8, u), EX, 1.75, -3.6, 58); }
  else { const c = t - 4.3; S.aim(KX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#0a0410'); BARS5.userData.update(c);
    SING5.userData.arms[1].rotation.x = -1.9; SING5.updateMatrixWorld(); MIC5.position.set(KX - 0.32, 1.72, -2.05); MIC5.rotation.x = -0.6;
    SING5.userData.arms[0].rotation.x = -1.2 - Math.sin(c * 3) * 0.3; FR5.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = -2.4 - Math.abs(Math.sin(c * 6 + i)) * 0.3); });
    const v = ease(clamp(c / 4.7)); look(KX + lerp(1.4, 1.1, v), lerp(1.9, 1.8, v), lerp(1.4, 0.9, v), KX - 0.2, 1.4, -3.2, 58); }
  pin(tYear, 1.05); pin(tStream, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tStream.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.75, '#020806');
    TILES6.forEach((tl, i) => { tl.visible = t > 0.4 + i * 0.4; tl.rotation.y = Math.max(0, 1 - (t - 0.4 - i * 0.4) * 4) * 1.5; });
    look(FX, 1.7, lerp(4.4, 3.8, ease(t / 3.4)), FX, 1.7, -3, 62); }
  else { const c = t - 3.4; S.aim(HX, -5); S.hemi.intensity = 1.0; S.key.intensity = 0.6; qs.background.set('#3a3050'); qs.fog.color.set('#3a3050'); fall(SN6, c);
    const u = ease(clamp(c / 2.4)); PAIR6[0].position.x = HX - 1.4 + u * 0.95; PAIR6[1].position.x = HX + 1.4 - u * 0.95; PAIR6.forEach((p, i) => poseWalk(p, c * 5 + i, u < 1 ? 0.6 : 0));
    H6[0].position.set(HX - 0.6 + u * 0.45, 2.6, -4); H6[1].position.set(HX + 0.6 - u * 0.45, 2.6, -4); H6.forEach(h => h.userData.pop((c - 0.2) / 0.3));
    look(HX, 1.8, lerp(1.6, 1.0, ease(clamp(c / 3.6))), HX, 1.6, -4, 58); }
  pin(tEng, 1.05); pin(tMean, 1.05);
  if (!late) tEng.userData.pop((t - 0.3) / 0.35); else tMean.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（冬の街に戻る）
  shotCrowd(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCrowd(t, 0) },
  { a: 9, b: 17, f: shotAlone },
  { a: 17, b: 25, f: shotAvenue },
  { a: 25, b: 33, f: shotHeart },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '冬の夕方、<br>人ごみで足が止まる。'],
  [4.6, 9.0, 'すれちがったのは、<br>別れた恋人に似た人。'],
  [9.2, 13.2, '主人公は、<br>恋人と別れた男。'],
  [13.2, 17.0, '寒い季節を、<br>ひとりきりでやりすごす。'],
  [17.2, 21.0, '白い息と、<br>光る並木道。'],
  [21.0, 25.0, '去年は2人で、<br>この道を歩いた。'],
  [25.2, 29.0, 'しまいこんだ気持ちが、<br>また動きだす。'],
  [29.0, 33.0, '前みたいに、<br>となりにいたい。'],
  [33.2, 37.4, '2007年発売、冬のカラオケで<br>何年も上位。'],
  [37.4, 41.8, 'ストリーミング1億回をこえた、<br>男性ダンス&ボーカル集団の曲。'],
  [42.2, 45.6, 'タイトルは、<br>英語の2つの単語。'],
  [45.6, 49.0, '訳すと、恋人たちが、<br>ふたたび。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>Lovers Again。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q262', v2: true, answer: 'Lovers Again', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 26210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 34.2, 38.2, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [4.6, 'whoosh'], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.2, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [42.6, 'bubble'], [43.0, 'bubble'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'Lovers Again': 'ラヴァーズ・アゲイン', '冬の夕方': 'ふゆのゆうがた', '人ごみ': 'ひとごみ', '足が止まる': 'あしがとまる', '別れた恋人': 'わかれたこいびと', '似た人': 'にたひと', '主人公': 'しゅじんこう', '恋人と別れた男': 'こいびととわかれたおとこ', '寒い季節': 'さむいきせつ', '白い息': 'しろいいき', '光る並木道': 'ひかるなみきみち', '去年は2人で': 'きょねんはふたりで', 'この道を歩いた': 'このみちをあるいた', '気持ち': 'きもち', '動きだす': 'うごきだす', '前みたいに': 'まえみたいに', '2007年発売': 'にせんななねんはつばい', '何年も上位': 'なんねんもじょうい', '1億回': 'いちおくかい', '男性ダンス&ボーカル集団の曲': 'だんせいダンスアンドボーカルしゅうだんのきょく', '英語の2つの単語': 'えいごのふたつのたんご', '訳すと': 'やくすと', '恋人たち': 'こいびとたち', 'この曲': 'このきょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n冬の夕方、人ごみで足が止まる。すれちがったのは、別れた恋人に似た人。主人公は、恋人と別れた男。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。正解は動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '冬うた'],
  },
});
applyQuizCards({ answer: 'Lovers Again', info: 'EXILE｜2007年', answerSize: 120, kind: '曲' });
