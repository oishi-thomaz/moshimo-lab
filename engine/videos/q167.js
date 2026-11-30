import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #167 ダイ・ハード（映画・アメリカ・1988年製作・131分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/daihado（Disney Plus で見放題）で2026/11/30確認。
//   Filmarks 3.9・レビュー68,956件 filmarks.com/movies/10042）
// 確かめた事実（2026/11/30）：
//   ・映画.com eiga.com/movie/46445 ：1988年製作／131分／アメリカ。テロリストによる高層ビル占拠事件に運悪く巻き込まれた刑事の奮闘を描き、
//     主演俳優を一躍スターの座に押し上げた大ヒットアクション。クリスマスイブのロサンゼルス。ニューヨーク市警の刑事は別居中の妻に会うため、
//     彼女が働く日系企業の超高層ビルを訪れる。その直後、テロリストの集団がビルに侵入し、1フロアを占拠してしまう。リーダーは社員たちを
//     人質に取り、金庫室にある6億4000万ドルの無記名債券を要求。刑事は孤立無援の中、たった1人でテロリストに立ち向かう
// 構成（ヒント6段）：1 クリスマスイブ、高層ビルでパーティ・突然、武装した集団がフロアを占拠 → 2 主人公は、たまたま居合わせた刑事・別居中の妻に会いに来ただけ
//   → 3 社員たちは全員人質に・助けてくれる味方はいない → 4 犯人のねらいは金庫の中の大金・刑事はたったひとりで立ち向かう
//   → 5 1988年のアメリカ映画・主演俳優を一躍スターにした大ヒット作 → 6 決め手：舞台は日本の会社の超高層ビル・金庫の中身は6億4000万ドル
// 結末・犯人たちの結末は言わない。登場人物・会社・ビルの名前は出さない。俳優の顔・ポスター・ロゴは使わない。有名な場面の構図
//   （通気ダクトをはう・屋上から飛び降りる・はだしで割れたガラスの上を歩くなど）はなぞらない。武器は見せない。人は汎用の3D
const S = quizStage({ bg: '#0e1420', floor: '#2a2c34', fogNear: 40, fogFar: 160 });
const qs = S.scene;
const R = rng(16710);

const HERO = { skin: '#e8c09a', hair: '#5a4030', shirt: '#6a5a48', pants: '#3a3a40' };
const WIFE = { skin: '#f1c9a5', hair: '#8a5a2a', shirt: '#8a2a3a', pants: '#2a2a30', long: true, skirt: true };
const GUEST = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#2a2a34', pants: '#2a2a34', tie: true }, { skin: '#e0b08a', hair: '#6a4a2a', shirt: '#c83a5a', pants: '#3a3a40', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#1a1410', shirt: '#2a2a34', pants: '#2a2a34', tie: true }, { skin: '#f1c9a5', hair: '#c8a060', shirt: '#3a7a8a', pants: '#3a3a40', long: true, skirt: true }, { skin: '#c8956a', hair: '#1a1410', shirt: '#2a2a34', pants: '#2a2a34', tie: true }];
const BAD = { skin: '#26262c', hair: '#1a1a1e', shirt: '#14141a', pants: '#14141a', bald: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function xtree() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.7 - i * 0.18, 0.8, 10), mat('#2a6a3a')); c.position.y = 0.6 + i * 0.45; g.add(c); }
  const tk = box(0.14, 0.3, 0.14, mat('#5a3a24')); tk.position.y = 0.15; g.add(tk); const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), gl('#ffe070')); st.position.y = 1.85; g.add(st);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, h = 0.4 + (i / 14) * 1.2, r = 0.62 - (i / 14) * 0.45; const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), gl(['#ff4a4a', '#ffd040', '#4ad0ff'][i % 3])); b.position.set(Math.cos(a) * r, h, Math.sin(a) * r); g.add(b); } return g; }

// ---------- 6段目で使う夜の超高層ビル（x=0）。ひとつだけ明るいフロア ----------
const TOWER = new THREE.Group(); { const b = box(8, 40, 8, mat('#3a4250')); b.position.y = 20; TOWER.add(b);
  for (let f = 0; f < 26; f++) for (let k = 0; k < 6; k++) { const lit = f === 14 || R() > 0.85; const w = box(1.0, 0.8, 0.05, gl(lit ? (f === 14 ? '#ffd890' : '#c8d8f0') : '#141a24')); w.position.set(-3.1 + k * 1.24, 1.5 + f * 1.5, 4.03); TOWER.add(w); } }
TOWER.position.set(0, 0, -30); qs.add(TOWER);
for (let i = 0; i < 6; i++) { const h = 6 + R() * 10; const b = box(5, h, 5, mat('#252b36')); b.position.set(-18 + i * 7 + (i > 2 ? 4 : 0), h / 2, -40 - R() * 8); if (Math.abs(b.position.x) > 6) qs.add(b); }
const STARS1 = []; for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); s.position.set(-30 + R() * 60, 30 + R() * 30, -80); qs.add(s); STARS1.push(s); }
const TREE1 = xtree(); TREE1.position.set(-0.62, 22.55, -25.9); TREE1.scale.setScalar(0.42); TREE1.visible = false; qs.add(TREE1);
// ---------- 1段目. 高層階のパーティ会場（x=20）。夜景の窓、大きなクリスマスツリー、グラスを上げる社員たち → 黒い服の集団が入ってくる ----------
const FX = 20;
{ const fl = box(12, 0.04, 9, mat('#5a4a40')); fl.position.set(FX, 0.03, -4); qs.add(fl); const wl = box(12, 3.6, 0.2, mat('#1a2030')); wl.position.set(FX, 1.8, -8.5); qs.add(wl);
  for (let i = 0; i < 5; i++) { const w = box(2.0, 2.6, 0.04, gl('#203050')); w.position.set(FX - 4.6 + i * 2.3, 1.8, -8.38); qs.add(w); for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), gl('#ffd890')); c.position.set(FX - 5.3 + i * 2.3 + R() * 1.6, 0.8 + R() * 1.8, -8.34); qs.add(c); } }
  const L = new THREE.PointLight('#ffe0b0', 2.4, 14); L.position.set(FX, 3.2, -4); qs.add(L);
  const tb = box(2.4, 0.06, 0.8, mat('#f4f0e8')); tb.position.set(FX + 3.2, 0.8, -6.6); qs.add(tb); const tl = box(2.2, 0.76, 0.7, mat('#e8e4dc')); tl.position.set(FX + 3.2, 0.4, -6.6); qs.add(tl); }
const TREE1b = xtree(); TREE1b.position.set(FX - 0.4, 0, -7.6); TREE1b.scale.setScalar(1.7); qs.add(TREE1b);
const PARTY1 = GUEST.map((o, i) => person(o, FX - 1.8 + i * 0.95, -5.0 - (i % 2) * 0.6, (i % 2 ? 0.5 : -0.5)));
const BAD1 = [0, 1, 2].map(i => person(BAD, FX + 5.5 + i * 0.7, -2.6 - i * 0.4, -1.4));
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tEve = tag('クリスマスイブ、高層ビルでパーティ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tEve);
const tTake = tag('突然、武装した集団がフロアを占拠', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tTake);

// ---------- 2段目. ビルの受付ロビー（x=60）。プレゼントの箱を持った主人公、エレベーターの前 ----------
const AX = 60;
{ const fl = box(12, 0.04, 9, mat('#8a8a90')); fl.position.set(AX, 0.03, -4); qs.add(fl); const wl = box(12, 4, 0.3, mat('#5a5a64')); wl.position.set(AX, 2, -8.5); qs.add(wl);
  for (let i = 0; i < 3; i++) { const el = box(1.4, 2.4, 0.06, mat('#b8b0a0')); el.position.set(AX - 2.4 + i * 2.4, 1.2, -8.32); qs.add(el); const ln = box(0.02, 2.4, 0.07, mat('#3a3a40')); ln.position.set(AX - 2.4 + i * 2.4, 1.2, -8.3); qs.add(ln); const lp = box(0.3, 0.1, 0.05, gl('#ffb040')); lp.position.set(AX - 2.4 + i * 2.4, 2.6, -8.3); qs.add(lp); }
  const L = new THREE.PointLight('#e8f0ff', 2.0, 14); L.position.set(AX, 3.4, -4); qs.add(L); }
const HERO2 = person(HERO, AX - 3, -2.8, 2.6);
const GIFT2 = new THREE.Group(); { const b = box(0.42, 0.32, 0.32, mat('#c83a3a')); GIFT2.add(b); const r1 = box(0.44, 0.06, 0.06, mat('#ffd040')); r1.position.y = 0; GIFT2.add(r1); const r2 = box(0.06, 0.34, 0.34, mat('#ffd040')); GIFT2.add(r2); const bw = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 6, 10), mat('#ffd040')); bw.position.y = 0.2; GIFT2.add(bw); }
qs.add(GIFT2);
const WIFE2 = person(WIFE, AX + 1.6, -6.4, 0); WIFE2.visible = false;
const PHOTO2 = new THREE.Group(); { const f = box(0.7, 0.9, 0.04, mat('#c8a060')); PHOTO2.add(f); const p = box(0.56, 0.74, 0.01, mat('#e8e0d0')); p.position.z = 0.025; PHOTO2.add(p); const h1 = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), mat('#5a4030')); h1.position.set(-0.12, 0.12, 0.035); PHOTO2.add(h1); const h2 = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), mat('#8a5a2a')); h2.position.set(0.12, 0.12, 0.035); PHOTO2.add(h2); const crack = box(0.02, 0.8, 0.005, mat('#3a3a3a')); crack.position.set(0, 0, 0.04); PHOTO2.add(crack); }
qs.add(PHOTO2);
const tCop = tag('主人公は、たまたま居合わせた刑事', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tCop);
const tWife = tag('別居中の妻に、会いに来ただけ', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tWife);

// ---------- 3段目. 占拠されたフロア（x=110）。床にすわらされた社員たち、見張る黒い服の男、窓の外に夜景 ----------
const BX = 110;
{ const fl = box(12, 0.04, 9, mat('#5a4a40')); fl.position.set(BX, 0.03, -4); qs.add(fl); const wl = box(12, 3.6, 0.2, mat('#1a2030')); wl.position.set(BX, 1.8, -8.5); qs.add(wl);
  for (let i = 0; i < 5; i++) { const w = box(2.0, 2.6, 0.04, gl('#182438')); w.position.set(BX - 4.6 + i * 2.3, 1.8, -8.38); qs.add(w); for (let k = 0; k < 8; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), gl(['#ffd890', '#c8d8f0'][k % 2])); c.position.set(BX - 5.4 + i * 2.3 + R() * 1.8, 0.6 + R() * 1.4, -8.34); qs.add(c); } }
  const L = new THREE.PointLight('#c8d0e8', 1.6, 14); L.position.set(BX, 3.2, -4); qs.add(L); }
const HOST3 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const p = person(GUEST[(r * 5 + c) % 5], BX - 2.4 + c * 1.1, -5.6 - r * 1.1, 0); p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.55; p.userData.arms.forEach(a => { a.rotation.x = -2.9; a.rotation.z = 0; }); HOST3.push(p); }
const GUARD3 = [person(BAD, BX + 3.4, -4.0, -1.0), person(BAD, BX - 3.6, -7.4, 0.6)];
const HERO3 = person(HERO, BX + 7.5, -6.2, -1.6);
{ const pil = box(0.8, 3.6, 0.8, mat('#4a4a54')); pil.position.set(BX + 6.6, 1.8, -6.2); qs.add(pil); }
const tHost = tag('社員たちは、全員人質に', { size: 52, w: 760, bg: '#14161c', sx: 1.8 }); qs.add(tHost);
const tAlone = tag('助けてくれる味方は、いない', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tAlone);

// ---------- 4段目. 地下の金庫室（x=160）。大きな丸い金庫の扉、中に積まれた札束の山 → 階段のかげで身がまえる主人公 ----------
const CX = 160;
{ const fl = box(10, 0.04, 8, mat('#3a3a40')); fl.position.set(CX, 0.03, -4); qs.add(fl); const wl = box(10, 4, 0.3, mat('#4a4e58')); wl.position.set(CX, 2, -7.6); qs.add(wl);
  const L = new THREE.PointLight('#d0e0ff', 2.0, 12); L.position.set(CX, 3.4, -3); qs.add(L); }
const VAULT4 = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.3, 40), mat('#a8acb4')); d.rotation.x = Math.PI / 2; VAULT4.add(d); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.1, 8, 40), mat('#6a6e78')); VAULT4.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.4, 20), mat('#5a5e68')); hub.rotation.x = Math.PI / 2; VAULT4.add(hub); for (let i = 0; i < 3; i++) { const sp = box(1.3, 0.08, 0.08, mat('#5a5e68')); sp.position.z = 0.22; sp.rotation.z = i * Math.PI / 3; VAULT4.add(sp); } }
VAULT4.position.set(CX - 1.2, 1.6, -7.3); qs.add(VAULT4);
const CASH4 = []; for (let i = 0; i < 18; i++) { const c = box(0.36, 0.1, 0.18, mat('#7aa86a')); const b = box(0.1, 0.102, 0.182, mat('#e8e0c8')); c.add(b); c.position.set(CX + 0.6 + (i % 3) * 0.4, 0.06 + Math.floor(i / 6) * 0.1, -6.4 + (Math.floor(i / 3) % 2) * 0.22); qs.add(c); CASH4.push(c); }
const BAD4 = person(BAD, CX + 0.2, -5.6, 0.3);
const HERO4 = person(HERO, CX + 3.2, -2.8, -2.4);
const tAim = tag('犯人のねらいは、金庫の中の大金', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tAim);
const tSolo = tag('刑事は、たったひとりで立ち向かう', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tSolo);

// ---------- 5段目. 夜の居間のテレビ（x=210）。光る画面とソファ、宙に浮かぶカチンコと星の札 ----------
const DX = 210;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a3a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#ba8a6a' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#ffb08a', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const CLAP5 = new THREE.Group(); { const b = box(0.9, 0.6, 0.04, mat('#1a1a1a')); CLAP5.add(b); const tp = new THREE.Group(); tp.position.set(-0.45, 0.32, 0); const st = box(0.9, 0.12, 0.04, mat('#f0f0f0')); st.position.x = 0.45; tp.add(st);
  for (let i = 0; i < 4; i++) { const k = box(0.1, 0.12, 0.045, mat('#1a1a1a')); k.position.set(0.1 + i * 0.22, 0, 0); k.rotation.z = 0.5; tp.add(k); } CLAP5.add(tp); CLAP5.userData.top = tp;
  for (let i = 0; i < 3; i++) { const ln = box(0.7, 0.02, 0.05, mat('#e8e8e8')); ln.position.set(0, 0.12 - i * 0.16, 0.01); CLAP5.add(ln); } }
CLAP5.position.set(DX + 0.9, 2.25, -3.4); qs.add(CLAP5);
const STAR5 = tag('★', { size: 100, w: 160, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.5 }); qs.add(STAR5);
const t1988 = tag('1988年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t1988);
const tStar = tag('主演俳優を、一躍スターにした大ヒット作', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tStar);

// ---------- 6段目. 夜空にそびえる超高層ビル（x=0 の塔をもう一度、近くから）。積み上がる札束の数字 ----------
const tJapan = tag('舞台は、日本の会社の超高層ビル', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tJapan);
const tSum = tag('金庫の中身は、6億4000万ドル', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(tSum);
const N640 = tag('$640,000,000', { size: 70, w: 560, h: 130, bg: '#2a6a3a', color: '#ffffff', sx: 1.05 }); qs.add(N640);

// ---------- shots ----------
const ALL = [tEve, tTake, tCop, tWife, tHost, tAlone, tAim, tSolo, t1988, tStar, tJapan, tSum, Q1, STAR5, N640];
function base() { S.reset(); ALL.forEach(x => x.visible = false); WIFE2.visible = false; }

function shotTower(t, quiz = 0) { // 1段目 0〜9：クリスマスイブ、高層ビルでパーティ。突然、武装した集団がフロアを占拠（0秒目がサムネ）
  base(); S.aim(FX, -4); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.5; S.darken(0.3, '#020408');
  const inv = !quiz && t > 4.6; const k = inv ? ease(clamp((t - 4.8) / 3.0)) : 0;
  BAD1.forEach((p, i) => { p.visible = inv; p.position.set(FX + 5.5 + i * 0.7 - k * 3.2, 0, -2.6 - i * 0.4 - k * 1.0); if (inv && k < 1) poseWalk(p, t * 6 + i, 0.6); });
  PARTY1.forEach((p, i) => { p.rotation.y = lerp(i % 2 ? 0.5 : -0.5, 1.4, k); p.userData.arms.forEach((a, j) => a.rotation.x = inv ? -2.8 * k : (j ? -0.6 - Math.max(0, Math.sin(t * 3 + i)) * 0.5 : 0)); if (!inv) p.position.y = Math.abs(Math.sin(t * 4 + i)) * 0.05; });
  TREE1b.rotation.y = t * 0.3;
  Q1.position.set(FX + 0.9, 3.0, -7.4); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  if (!inv) look(FX + lerp(-0.6, -0.2, u), lerp(1.9, 1.9, u), lerp(0.8, 0.2, u), FX - 0.2, 1.6, -6.2, 62);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(FX + lerp(-1.4, -1.0, v), lerp(2.0, 2.0, v), lerp(1.4, 0.8, v), FX + 0.8, 1.1, -4.6, 62); }
  pin(tEve, 1.05); pin(tTake, 1.05);
  if (!quiz) { tEve.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tEve.visible = false; tTake.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotLobby(t) { // 2段目 9〜17：主人公は、たまたま居合わせた刑事。別居中の妻に、会いに来ただけ
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.6;
  const k = ease(clamp(t / 4.3)); HERO2.position.set(AX - 3 + k * 2.4, 0, -2.8 - k * 2.4); HERO2.rotation.y = 2.4; if (t < 4.3) poseWalk(HERO2, t * 5, 0.5); else { HERO2.userData.legs.forEach(l => l.rotation.x = 0); HERO2.position.y = 0; }
  HERO2.userData.arms[0].rotation.x = -0.9; HERO2.updateMatrixWorld(); HERO2.userData.arms[0].localToWorld(GIFT2.position.set(0, -0.62, 0.12)); GIFT2.rotation.y = HERO2.rotation.y;
  const wf = t > 4.3; PHOTO2.visible = wf; PHOTO2.position.set(AX + 0.2, 1.9, -6.2); PHOTO2.scale.setScalar(ease(clamp((t - 4.4) / 0.4))); PHOTO2.rotation.y = Math.sin(t) * 0.15;
  const u = ease(t / 8);
  if (!wf) look(AX + lerp(0.6, 0.4, u), lerp(1.8, 1.8, u), lerp(0.4, -0.4, u), AX - 2.0, 1.1, -4.2, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(1.6, 1.4, v), lerp(1.8, 1.8, v), lerp(-2.2, -2.5, v), AX - 0.3, 1.5, -5.6, 56); }
  pin(tCop, 1.05); pin(tWife, 1.05);
  tCop.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCop.visible = false; tWife.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHostage(t) { // 3段目 17〜25：社員たちは、全員人質に。助けてくれる味方は、いない
  base(); S.aim(BX, -5); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.45, '#020408');
  GUARD3[0].rotation.y = -1.0 + Math.sin(t * 0.8) * 0.5; GUARD3[1].rotation.y = 0.6 - Math.sin(t * 0.7) * 0.4;
  const al = t > 4.3; HERO3.userData.head.rotation.y = al ? 0.4 : 0; HERO3.position.x = BX + 7.5 - (al ? ease(clamp((t - 4.4) / 1.2)) * 0.5 : 0);
  const u = ease(t / 8);
  if (!al) look(BX + lerp(-0.8, 0.0, u), lerp(2.6, 2.8, u), lerp(-0.4, -0.8, u), BX, 0.6, -6, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(8.6, 8.5, v), lerp(1.7, 1.7, v), lerp(-3.4, -3.8, v), BX + 6.6, 1.4, -6.4, 56); }
  pin(tHost, 1.05); pin(tAlone, 1.05);
  tHost.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHost.visible = false; tAlone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotVault(t) { // 4段目 25〜33：犯人のねらいは、金庫の中の大金。刑事は、たったひとりで立ち向かう
  base(); S.aim(CX, -5); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.35, '#020408');
  VAULT4.rotation.z = t * 0.15; BAD4.userData.arms[0].rotation.x = -1.2;
  const so = t > 4.3; const k = ease(clamp((t - 4.4) / 2.6)); HERO4.position.set(CX + 3.2 - k * 1.0, 0, -2.8 - k * 0.8); if (so && k < 1) poseWalk(HERO4, t * 5, 0.5);
  const u = ease(t / 8);
  if (!so) look(CX + lerp(-0.4, 0.2, u), lerp(1.8, 1.8, u), lerp(-1.6, -2.2, u), CX, 1.0, -6.4, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(5.6, 5.3, v), lerp(1.9, 1.9, v), lerp(0.4, 0.0, v), CX + 1.0, 1.1, -4.8, 58); }
  pin(tAim, 1.05); pin(tSolo, 1.05);
  tAim.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAim.visible = false; tSolo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：1988年の、アメリカ映画。主演俳優を、一躍スターにした大ヒット作
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.06, 0.4, 0.5 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  CLAP5.visible = t <= 4.3; CLAP5.rotation.y = -0.3 + Math.sin(t) * 0.2; CLAP5.userData.top.rotation.z = Math.max(0, Math.sin(t * 3)) * 0.4;
  STAR5.position.set(DX + 0.9, 2.2, -3.4); STAR5.userData.pop((t - 4.5) / 0.3);
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t1988, 1.05); pin(tStar, 1.05);
  t1988.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1988.visible = false; tStar.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTop(t) { // 6段目 42〜49（決め手）：舞台は、日本の会社の超高層ビル。金庫の中身は、6億4000万ドル
  base(); S.aim(0, -30); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.55, '#020408');
  TREE1.rotation.y = t * 0.3;
  const u = ease(t / 7);
  look(lerp(-6, 6, u), lerp(4, 8, u), lerp(14, 12, u), 0, 20, -30, 60);
  N640.position.set(0, 20.5, -24); N640.scale.multiplyScalar(1); N640.userData.pop((t - 3.9) / 0.3);
  if (t > 3.6) { N640.position.copy(cam.position); cam.getWorldDirection(_f); N640.position.addScaledVector(_f, 3.4); N640.position.y -= 0.2; }
  pin(tJapan, 1.05); pin(tSum, 1.05);
  if (t < 3.6) tJapan.userData.pop((t - 0.3) / 0.35); else tSum.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜のビルに戻る）
  shotTower(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotTower(t, 0) },
  { a: 9, b: 17, f: shotLobby },
  { a: 17, b: 25, f: shotHostage },
  { a: 25, b: 33, f: shotVault },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotTop },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, 'クリスマスイブ、<br>高層ビルでパーティ。'],
  [5.6, 9.0, '突然、武装した集団が<br>フロアを占拠。'],
  [9.2, 13.2, '主人公は、<br>たまたま居合わせた刑事。'],
  [13.2, 17.0, '別居中の妻に、<br>会いに来ただけ。'],
  [17.2, 21.0, '社員たちは、<br>全員人質に。'],
  [21.0, 25.0, '助けてくれる味方は、<br>いない。'],
  [25.2, 29.0, '犯人のねらいは、<br>金庫の中の大金。'],
  [29.0, 33.0, '刑事は、たったひとりで<br>立ち向かう。'],
  [33.2, 37.4, '1988年の、<br>アメリカ映画。'],
  [37.4, 41.8, '主演俳優を、一躍スターにした<br>大ヒット作。'],
  [42.2, 45.4, '舞台は、日本の会社の<br>超高層ビル。'],
  [45.4, 49.0, '金庫の中身は、<br>6億4000万ドル。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ダイ・ハード。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q167', v2: true, answer: 'ダイ・ハード',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 16710,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.0, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ダイ・ハード': 'ダイハード', '超高層ビル': 'ちょうこうそうビル', '高層ビル': 'こうそうビル', '突然': 'とつぜん', '武装': 'ぶそう', '集団': 'しゅうだん', '占拠': 'せんきょ', '主人公': 'しゅじんこう', '居合わせた': 'いあわせた', '刑事': 'けいじ', '別居中': 'べっきょちゅう', '妻': 'つま', '会いに来た': 'あいにきた', '社員': 'しゃいん', '全員': 'ぜんいん', '人質': 'ひとじち', '助けて': 'たすけて', '味方': 'みかた', '犯人': 'はんにん', '金庫': 'きんこ', '中の': 'なかの', '大金': 'たいきん', '立ち向かう': 'たちむかう', '1988年': 'せんきゅうひゃくはちじゅうはちねん', 'アメリカ映画': 'アメリカえいが', '主演俳優': 'しゅえんはいゆう', '一躍': 'いちやく', '大ヒット作': 'だいヒットさく', '舞台': 'ぶたい', '日本': 'にほん', '会社': 'かいしゃ', '中身': 'なかみ', '6億4000万ドル': 'ろくおくよんせんまんドル', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nクリスマスイブ、高層ビルでパーティ。突然、武装した集団がフロアを占拠。主人公は、たまたま居合わせた刑事。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '映画好き', '洋画', 'クリスマス映画'],
  },
});
applyQuizCards({ answer: 'ダイ・ハード', info: 'Disney+｜映画・131分', answerSize: 140 });
