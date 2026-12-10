import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #216 キャプテン・アメリカ／ザ・ファースト・アベンジャー（映画・アメリカ・2011年・124分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/kiyaputenamerika-zahuasutoabenziya（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄（ディズニープラス 見放題）で2026/12/10確認。
//   Filmarks 3.8・レビュー136,450件 filmarks.com/movies/37393（上映日 2011年10月14日・アメリカ・124分））
// 確かめた事実（2026/12/10）：
//   ・ja.wikipedia.org キャプテン・アメリカ/ザ・ファースト・アベンジャー ：アメリカ公開 2011年7月22日、日本公開 2011年10月14日、124分。
//     物語の始まりは1942年。スティーブ・ロジャースは戦争を終わらせたいと願い、出身地を偽って5回入隊を志願したが、貧相な体格と生まれつき病弱な体質のため
//     いずれも不合格。ゴロツキに殴られていたところを親友に助けられる。未来技術の展覧会にある徴兵センターで最後の挑戦をし、アースキン博士に見出されて
//     「スーパーソルジャー計画」の被験者に。超人血清を投与され、照射機でベータ線を浴び、筋骨隆々の超人兵士になる。その後、星条旗をモチーフにした
//     コスチュームを着て「キャプテン・アメリカ」というマスコットとして国内の戦意高揚と戦時国債の販売促進に協力する。盾を使う
//   ・マーベル・シネマティック・ユニバース（ヒーローたちの映画のシリーズ）の1本
// 構成（ヒント6段）：1 入隊の試験に、5回落ちた青年・それでも、あきらめない → 2 主人公は、やせっぽちで体が弱い青年・親友に、いつも助けられてきた
//   → 3 時代は、戦争のまっただ中・街のあちこちで、兵士を募集している → 4 ある博士に選ばれ、秘密の実験へ・注射と光で、体が別人のように
//   → 5 2011年の、アメリカの映画・ヒーローたちが集まる、シリーズの1本 → 6 決め手：星条旗の衣装で、最初はショーの人気者・武器は、丸い盾ひとつ
// 実験のあとの事件・敵の正体・結末は言わない。人物・国・組織・街の名前は字幕・札・小物に出さない（旗・ポスターは無地）。俳優の顔・ポスター・ロゴ・
//   盾の星のデザイン・有名な場面の構図は使わない。人と小物は汎用の3D
const S = quizStage({ bg: '#1c2230', floor: '#3a3a40', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(21610);

const STEVE = { skin: '#f4d3b5', hair: '#c8a060', shirt: '#a89a80', pants: '#5a4a3a' };
const BIG = { skin: '#f4d3b5', hair: '#c8a060', shirt: '#e8e4dc', pants: '#5a5a60' };
const SUIT = { skin: '#f4d3b5', hair: '#c8a060', shirt: '#2a4a9a', pants: '#2a4a9a' };
const OFF = { skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a6a3a', pants: '#4a5a3a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function thin(p) { p.scale.set(0.72, 0.9, 0.72); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function paperX() { const g = new THREE.Group(); const pg = box(0.5, 0.02, 0.66, mat('#f4ecd8')); g.add(pg); for (let k = 0; k < 4; k++) { const ln = box(0.36, 0.022, 0.03, mat('#9a9080')); ln.position.set(0, 0.002, -0.22 + k * 0.1); g.add(ln); }
  const st = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 20), mat('#d0303a')); st.rotation.x = -Math.PI / 2; st.position.set(0.1, 0.015, 0.18); g.add(st); qs.add(g); return g; }

// ---------- 1段目. 古い事務所（x=20）。机ごしの係官が書類に赤いはんこ、積み重なった不合格の書類 → 別のドアに並び直す青年 ----------
const AX = 20;
room(AX, 9, 8, '#c8bca0', '#7a6a50', -6);
{ const dk = box(2.4, 0.08, 1.1, mat('#6a4a30')); dk.position.set(AX, 0.8, -3.6); qs.add(dk); const fr = box(2.4, 0.76, 0.06, mat('#5a3a24')); fr.position.set(AX, 0.4, -3.08); qs.add(fr);
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.25, 12, 1, true), mat('#3a5a3a')); lamp.position.set(AX - 0.8, 1.35, -3.9); qs.add(lamp);
  for (let i = 0; i < 3; i++) { const fl = box(1.0, 1.4, 0.04, mat('#9a8a6a')); fl.position.set(AX - 2.5 + i * 2.5, 2.8, -5.88); qs.add(fl); } }
const OFF1 = person(OFF, AX, -4.4, 0); OFF1.userData.legs.forEach(l => l.rotation.x = -1.5); OFF1.position.y = -0.42;
const STEVE1 = thin(person(STEVE, AX + 0.2, -2.3, Math.PI));
const PAPERS1 = [0, 1, 2, 3, 4].map(i => { const p = paperX(); p.position.set(AX + 0.6 + (R() - 0.5) * 0.1, 0.86 + i * 0.025, -3.6); p.rotation.y = (R() - 0.5) * 0.4; return p; });
const STAMP1 = new THREE.Group(); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 10), mat('#3a2a20')); h.position.y = 0.16; STAMP1.add(h); const b = box(0.16, 0.06, 0.16, mat('#d0303a')); STAMP1.add(b); } qs.add(STAMP1);
const DOORX = AX + 30;
room(DOORX, 9, 8, '#b8b0a0', '#6a6a60', -6);
{ for (let i = 0; i < 2; i++) { const d = box(1.2, 2.4, 0.06, mat('#6a4a30')); d.position.set(DOORX - 1.6 + i * 3.2, 1.2, -5.86); qs.add(d); } }
const LINE1 = [0, 1, 2].map(i => person({ skin: ['#e8c0a0', '#f0c8a8', '#d8b090'][i], hair: '#3a2a20', shirt: ['#6a5a4a', '#4a5a6a', '#7a6a5a'][i], pants: '#3a3a40', scale: 1.08 }, DOORX + 1.6, -4.6 + i * 0.9, Math.PI));
const STEVE1B = thin(person(STEVE, DOORX - 1.0, -2.0, Math.PI / 2));
const N5 = tag('5回', { size: 90, w: 280, h: 150, bg: '#d0303a', sx: 0.9 }); qs.add(N5);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tFive = tag('入隊の試験に、5回落ちた青年', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tFive);
const tAgain = tag('それでも、あきらめない', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tAgain);

// ---------- 2段目. 路地（x=100）。大きな男に押されて倒れる青年 → 手を差しのべる親友 ----------
const BX = 100;
{ const g = box(30, 0.04, 20, mat('#4a4448')); g.position.set(BX, 0.02, -6); qs.add(g);
  for (const s of [-1, 1]) { const w = box(0.6, 6, 14, mat('#6a4a3e')); w.position.set(BX + s * 2.4, 3, -6); qs.add(w); }
  for (let i = 0; i < 3; i++) { const cr = box(0.7, 0.6, 0.7, mat('#8a6a40')); cr.position.set(BX - 1.7, 0.3 + (i === 2 ? 0.6 : 0), -7 + (i % 2) * 0.8); qs.add(cr); } }
const STEVE2 = thin(person(STEVE, BX - 0.2, -5, 0));
const BULLY2 = person({ skin: '#e0b898', hair: '#2a2020', shirt: '#3a3a3a', pants: '#2a2a30', scale: 1.12 }, BX + 0.5, -6.6, Math.PI * 0.9);
const PAL2 = person({ skin: '#f0c8a8', hair: '#3a2a20', shirt: '#5a6a3a', pants: '#4a5a3a' }, BX + 0.9, -3.8, -2.6);
const tWeak = tag('主人公は、やせっぽちで体が弱い青年', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tWeak);
const tPal = tag('親友に、いつも助けられてきた', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tPal);

// ---------- 3段目. 古い街（x=170）。丸い古い車、空を照らすサーチライト → 博覧会の会場、無地の募集の幕と並ぶ若者たち ----------
const CX = 170;
{ const g = box(40, 0.04, 30, mat('#5a5a5e')); g.position.set(CX, 0.02, -8); qs.add(g); const sw = box(40, 0.14, 3, mat('#8a8a8a')); sw.position.set(CX, 0.07, -8); qs.add(sw);
  for (let i = 0; i < 6; i++) { const h = 7 + R() * 6; const b = box(4.4, h, 3, mat(['#8a6a5a', '#9a8a7a', '#7a6a6a'][i % 3])); b.position.set(CX - 12 + i * 4.8, h / 2, -11); qs.add(b);
    for (let k = 0; k < 6; k++) { const w = box(0.8, 1.0, 0.04, gl(R() > 0.4 ? '#f0d890' : '#2a2a30')); w.position.set(CX - 13.2 + i * 4.8 + (k % 3) * 1.2, 2.2 + Math.floor(k / 3) * 2, -9.48); qs.add(w); } } }
const CARS3 = [['#3a3a3a', -3], ['#6a2a2a', 3]].map(([c, x]) => { const g = new THREE.Group(); const b = box(2.6, 0.7, 1.3, mat(c)); b.position.y = 0.6; g.add(b); const top = box(1.4, 0.6, 1.2, mat(c)); top.position.set(-0.2, 1.2, 0); g.add(top);
  for (const a of [-1, 1]) for (const z of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 14), mat('#141414')); w.rotation.x = Math.PI / 2; w.position.set(a * 0.85, 0.3, z * 0.66); g.add(w); }
  g.position.set(CX + x, 0, -5); qs.add(g); g.userData.x = x; return g; });
const BEAMS3 = [-1, 1].map(s => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 1.4, 30, 12, 1, true), gl('#f8f0c8', 0.18)); b.position.set(CX + s * 6, 14, -16); qs.add(b); b.userData.s = s; return b; });
const EXPX = CX + 40;
room(EXPX, 14, 10, '#d8d0bc', '#a89a7a', -7);
{ const ban = box(5, 1.4, 0.06, mat('#3a5a8a')); ban.position.set(EXPX, 3.4, -6.86); qs.add(ban); const stripe = box(5, 0.2, 0.07, mat('#c83a3a')); stripe.position.set(EXPX, 2.8, -6.85); qs.add(stripe);
  const ct = box(3, 1.0, 0.8, mat('#6a4a30')); ct.position.set(EXPX, 0.5, -5.2); qs.add(ct);
  for (let i = 0; i < 3; i++) { const gl2 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshStandardMaterial({ color: '#c8d0e0', metalness: 0.8, roughness: 0.2 })); gl2.position.set(EXPX - 5 + i * 5, 1.2 + (i % 2) * 0.6, -6.0); if (i !== 1) qs.add(gl2); } }
const QUEUE3 = [0, 1, 2, 3, 4].map(i => person({ skin: ['#e8c0a0', '#f0c8a8', '#d8b090'][i % 3], hair: ['#3a2a20', '#1a1410', '#6a4a2a'][i % 3], shirt: ['#6a5a4a', '#4a5a6a', '#7a6a5a', '#5a4a4a', '#4a4a5a'][i], pants: '#3a3a40' }, EXPX - 0.4 + (i % 2) * 0.3, -4.2 + i * 0.9, Math.PI));
const tWar = tag('時代は、戦争のまっただ中', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tWar);
const tRecruit = tag('街のあちこちで、兵士を募集している', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRecruit);

// ---------- 4段目. 実験室（x=260）。白衣の博士と、カプセルに入る青年 → まぶしい光のあと、カプセルから大きな体の男 ----------
const DX = 260;
room(DX, 12, 9, '#c8d0d8', '#7a8088', -6);
{ for (let i = 0; i < 4; i++) { const pn = box(1.2, 1.6, 0.3, mat('#5a6068')); pn.position.set(DX - 4.5 + i * 1.3, 0.8, -5.6); qs.add(pn); for (let k = 0; k < 3; k++) { const lt = box(0.12, 0.12, 0.02, gl(['#f04040', '#40f070', '#f0d040'][k])); lt.position.set(DX - 4.8 + i * 1.3 + k * 0.3, 1.3, -5.44); qs.add(lt); } }
  const gal = box(12, 0.2, 2, mat('#8a9098')); gal.position.set(DX, 3.2, -5.0); qs.add(gal); }
const POD4 = new THREE.Group(); { const back = box(1.4, 2.6, 0.6, mat('#9aa4b0')); back.position.set(0, 1.3, -0.3); POD4.add(back); const top = box(1.5, 0.3, 1.2, mat('#7a8490')); top.position.set(0, 2.7, 0); POD4.add(top);
  const bot = box(1.5, 0.2, 1.2, mat('#7a8490')); bot.position.set(0, 0.1, 0); POD4.add(bot); } POD4.position.set(DX + 1.4, 0, -3.8); qs.add(POD4);
const LID4 = box(1.4, 2.4, 0.06, gl('#a8d0f0', 0.35)); qs.add(LID4);
const DOC4 = person({ skin: '#e8c0a0', hair: '#c8c8c8', shirt: '#f4f4f4', pants: '#4a4a50', bald: true }, DX - 1.2, -3.2, 0.9);
const STEVE4 = thin(person(STEVE, DX + 1.4, -3.75, 0));
const BIG4 = person(BIG, DX + 1.4, -3.75, 0); BIG4.scale.set(1.18, 1.12, 1.18);
const GLOW4 = new THREE.PointLight('#ffffff', 0, 12); GLOW4.position.set(DX + 1.4, 1.6, -2.6); qs.add(GLOW4);
const SYR4 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 10), gl('#80d8f0', 0.8)); b.rotation.z = Math.PI / 2; SYR4.add(b); const n = box(0.12, 0.01, 0.01, mat('#d0d0d0')); n.position.x = 0.2; SYR4.add(n); } qs.add(SYR4);
const tLab = tag('ある博士に選ばれ、秘密の実験へ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tLab);
const tBody = tag('注射と光で、体が別人のように', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tBody);

// ---------- 5段目. テレビ（x=330）2011 → 色ちがいの影のヒーローたちが並ぶ ----------
const EX = 330;
room(EX, 10, 8, '#c8bca8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#8a6ab0', pants: '#4a4a5a' }, EX, -1.4, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N11 = tag('2011', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N11);
const HEROX = EX + 30;
{ const g = box(30, 0.04, 20, mat('#2a2a34')); g.position.set(HEROX, 0.02, -6); qs.add(g); }
const HEROES5 = ['#c83a3a', '#3a8a3a', '#e6b450', '#6a4ab0', '#3a6ac8'].map((c, i) => { const p = person({ skin: '#1a1a22', hair: '#1a1a22', shirt: c, pants: '#1a1a22', scale: 1.05 }, HEROX - 2.4 + i * 1.2, -4 - Math.abs(i - 2) * 0.4, 0); return p; });
const RIM5 = new THREE.SpotLight('#ffffff', 0, 20, 0.6, 0.5, 1); RIM5.position.set(HEROX, 8, 2); RIM5.target.position.set(HEROX, 1, -4); qs.add(RIM5); qs.add(RIM5.target);
const t2011 = tag('2011年の、アメリカの映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2011);
const tSeries = tag('ヒーローたちが集まる、シリーズの1本', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tSeries);

// ---------- 6段目. 決め手（x=400）。舞台の上で手をふる、青い衣装の男（胸に白い星の飾り）と踊り子たち → 丸い銀色の盾のアップ ----------
const FX = 400;
{ const fl = box(16, 0.04, 14, mat('#2a1a1e')); fl.position.set(FX, 0.02, -2); qs.add(fl); const wl = box(16, 8, 0.2, mat('#1a1014')); wl.position.set(FX, 4, -9); qs.add(wl);
  const stg = box(10, 1.0, 4, mat('#6a4a30')); stg.position.set(FX, 0.5, -6.5); qs.add(stg);
  for (const s of [-1, 1]) { const c = box(3, 7, 0.3, mat('#a82a3a')); c.position.set(FX + s * 5.4, 4.0, -8.3); qs.add(c); }
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), gl(['#ffffff', '#e83a3a', '#3a6ae8'][i % 3])); b.position.set(FX - 4.4 + i * 0.8, 6.4 - Math.sin(i / 11 * Math.PI) * 0.6, -7.6); qs.add(b); } }
const HERO6 = person(SUIT, FX, -6.3, 0, 1.0);
{ const st = new THREE.Mesh(new THREE.CircleGeometry(0.12, 5), mat('#ffffff')); st.position.set(0, 1.25, 0.145); HERO6.add(st); const belt = box(0.52, 0.08, 0.3, mat('#c83a3a')); belt.position.set(0, 0.88, 0); HERO6.add(belt);
  for (let k = 0; k < 3; k++) { const s2 = box(0.5, 0.06, 0.29, mat(k % 2 ? '#c83a3a' : '#ffffff')); s2.position.set(0, 1.02 + k * 0.06, 0.001); HERO6.add(s2); } }
const DANCERS6 = [-1, 1].flatMap(s => [1, 2].map(k => person({ skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#e8e4dc', pants: '#c83a3a', long: true, skirt: true }, FX + s * k * 1.1, -6.6, 0, 1.0)));
const SPOT6 = new THREE.SpotLight('#fff0c8', 0, 14, 0.35, 0.4, 1); SPOT6.position.set(FX, 8, -4.5); SPOT6.target.position.set(FX, 1, -6.3); qs.add(SPOT6); qs.add(SPOT6.target);
const SHX = FX + 30;
{ const g = box(20, 0.04, 20, mat('#3a3a40')); g.position.set(SHX, 0.02, -6); qs.add(g); }
const SHIELD6 = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 48), new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: 0.85, roughness: 0.25 })); d.rotation.x = Math.PI / 2; SHIELD6.add(d);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 8, 48), new THREE.MeshStandardMaterial({ color: '#9aa0a8', metalness: 0.9, roughness: 0.2 })); SHIELD6.add(rim); } SHIELD6.position.set(SHX, 1.6, -4); qs.add(SHIELD6);
const SHL6 = new THREE.PointLight('#ffffff', 4, 8); SHL6.position.set(SHX + 1.5, 3, -1.5); qs.add(SHL6);
const tShow = tag('星条旗の衣装で、最初はショーの人気者', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tShow);
const tShield = tag('武器は、丸い盾ひとつ', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(tShield);

// ---------- shots ----------
const ALL = [tFive, tAgain, tWeak, tPal, tWar, tRecruit, tLab, tBody, t2011, tSeries, tShow, tShield, Q1, N5, N11];
function base() { S.reset(); ALL.forEach(x => x.visible = false); RIM5.intensity = 0; SPOT6.intensity = 0; GLOW4.intensity = 0; }

function shotOffice(t, quiz = 0) { // 1段目 0〜9：入隊の試験に、5回落ちた青年。それでも、あきらめない（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.3, '#3a2a10');
    const d = Math.abs(Math.sin(k * 3.2)); STAMP1.position.set(AX + 0.6, 0.95 + d * 0.3, -3.5); OFF1.userData.arms[0].rotation.x = -1.2 - d * 0.4;
    STEVE1.userData.head.rotation.x = 0.25; STEVE1.userData.arms.forEach(a => a.rotation.x = 0);
    N5.position.set(AX + 0.9, 1.55, -3.6); N5.userData.pop(quiz ? 1 : (k - 0.4) / 0.3);
    const u = ease(clamp(k / 4.4)); look(AX + lerp(-1.4, -1.1, u), lerp(2.0, 1.95, u), lerp(-0.6, -1.0, u), AX + 0.4, 1.1, -3.5, 58);
    Q1.position.set(AX + 0.9, 1.55, -3.6); Q1.userData.pop(0); }
  else { const c = k - 4.4; S.aim(DOORX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
    STEVE1B.position.x = DOORX - 1.0 + Math.min(c, 2.2) * 1.0; poseWalk(STEVE1B, c * 7, c < 2.2 ? 1 : 0); STEVE1B.rotation.y = c < 2.2 ? Math.PI / 2 : Math.PI;
    if (c >= 2.2) STEVE1B.position.z = -2.0 + 0.0;
    const v = ease(clamp(c / 4.6)); look(DOORX + lerp(-1.6, -1.2, v), lerp(1.9, 1.8, v), lerp(1.4, 0.8, v), DOORX + 0.8, 1.2, -3.0, 58); }
  pin(tFive, 1.05); pin(tAgain, 1.05);
  if (!quiz) { tFive.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tFive.visible = false; tAgain.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotAlley(t) { // 2段目 9〜17：主人公は、やせっぽちで体が弱い青年。親友に、いつも助けられてきた
  base(); S.aim(BX, -5); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
  if (t < 4.3) { const f = ease(clamp((t - 1.4) / 0.5)); STEVE2.position.set(BX - 0.2, f * 0.2, -5 + f * 0.6); STEVE2.rotation.set(-f * 1.3, 0, 0);
    BULLY2.userData.arms.forEach(a => a.rotation.x = t > 1.0 && t < 1.8 ? -1.5 : -0.2); PAL2.visible = false;
    const u = ease(t / 4.3); look(BX + lerp(0.8, 0.6, u), lerp(1.7, 1.5, u), lerp(-1.4, -2.0, u), BX, 0.9, -5.4, 58); }
  else { const c = t - 4.3; PAL2.visible = true; BULLY2.visible = false;
    STEVE2.position.set(BX - 0.2, 0.2, -4.4); STEVE2.rotation.set(-1.3, 0, 0);
    PAL2.position.set(BX + 0.5, 0, -3.9); PAL2.rotation.y = -2.4; PAL2.userData.arms[1].rotation.x = -1.2 * ease(clamp(c / 0.8));
    const v = ease(clamp(c / 3.7)); look(BX + lerp(-0.8, -0.6, v), lerp(1.6, 1.5, v), lerp(-1.4, -2.0, v), BX + 0.1, 0.7, -4.4, 58); }
  pin(tWeak, 1.05); pin(tPal, 1.05);
  tWeak.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWeak.visible = false; tPal.userData.pop((t - 4.3) / 0.35);
  BULLY2.visible = t < 4.3;
  return qs;
}
function shotCity(t) { // 3段目 17〜25：時代は、戦争のまっただ中。街のあちこちで、兵士を募集している
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -8); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.75, '#06080e');
    CARS3.forEach((g, i) => { g.position.x = CX + g.userData.x + (i ? -1 : 1) * t * 0.9; });
    BEAMS3.forEach(b => { b.rotation.z = b.userData.s * (0.35 + Math.sin(t * 0.8 + b.userData.s) * 0.25); });
    const u = ease(t / 4.3); look(CX + lerp(0.6, 0.2, u), lerp(1.6, 2.0, u), lerp(3.2, 2.4, u), CX, 3.6, -10, 62); }
  else { const c = t - 4.3; S.aim(EXPX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    QUEUE3.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(c * 1.5 + i) * 0.2; });
    const v = ease(clamp(c / 3.7)); look(EXPX + lerp(2.6, 2.0, v), lerp(2.2, 2.1, v), lerp(1.6, 0.8, v), EXPX, 1.8, -5.6, 58); }
  pin(tWar, 1.05); pin(tRecruit, 1.05);
  tWar.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWar.visible = false; tRecruit.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLab(t) { // 4段目 25〜33：ある博士に選ばれ、秘密の実験へ。注射と光で、体が別人のように
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  const after = t > 6.0;
  STEVE4.visible = !after; BIG4.visible = after;
  DOC4.userData.arms[0].rotation.x = t > 0.6 && t < 2.4 ? -1.3 : -0.2; DOC4.userData.head.rotation.y = 0.2;
  const shut = ease(clamp((t - 2.0) / 0.6)) * (1 - ease(clamp((t - 6.2) / 0.6)));
  LID4.position.set(DX + 1.4, 1.35, -3.8 + 0.6 * shut + 0.02); LID4.visible = shut > 0.02; LID4.material.opacity = 0.35;
  SYR4.visible = t > 0.6 && t < 2.2; SYR4.position.set(DX + 0.7, 1.4, -3.4);
  const flash = clamp((t - 4.5) / 0.4) * (1 - clamp((t - 5.8) / 0.4)); GLOW4.intensity = flash * 30; S.darken(flash * 0.0);
  if (after) { BIG4.userData.arms.forEach(a => a.rotation.z = 0); BIG4.position.z = -3.75 + ease(clamp((t - 6.4) / 1.0)) * 0.9; poseWalk(BIG4, t * 5, t > 6.4 && t < 7.4 ? 0.8 : 0); }
  const u = ease(t / 8); look(DX + lerp(-0.2, 0.2, u), lerp(1.9, 1.85, u), lerp(1.6, 0.8, u), DX + 0.6, 1.4, -3.8, 58);
  pin(tLab, 1.05); pin(tBody, 1.05);
  tLab.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLab.visible = false; tBody.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2011年の、アメリカの映画。ヒーローたちが集まる、シリーズの1本
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N11.position.set(EX, 1.3, -4.6); N11.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(HEROX, -4); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.7, '#06080e'); RIM5.intensity = 6;
    HEROES5.forEach((p, i) => { const k = ease(clamp((c - 0.3 - i * 0.25) / 0.4)); p.visible = k > 0.01; p.position.y = (1 - k) * -1.6; });
    const v = ease(clamp(c / 4.7)); look(HEROX + lerp(0.4, 0.0, v), lerp(1.5, 1.4, v), lerp(2.4, 1.6, v), HEROX, 1.2, -4.4, 58); }
  pin(t2011, 1.05); pin(tSeries, 1.05);
  t2011.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2011.visible = false; tSeries.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStage(t) { // 6段目 42〜49（決め手）：星条旗の衣装で、最初はショーの人気者。武器は、丸い盾ひとつ
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -6); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.5, '#08060a'); SPOT6.intensity = 7;
    HERO6.userData.arms[1].rotation.x = -2.7 + Math.sin(t * 6) * 0.2; HERO6.userData.arms[1].rotation.z = 0.3;
    DANCERS6.forEach((p, i) => { p.userData.legs[i % 2].rotation.x = -Math.abs(Math.sin(t * 5 + i)) * 1.2; p.userData.arms.forEach(a => a.rotation.z = (i % 2 ? 1 : -1) * 0.4); });
    const u = ease(t / 3.4); look(FX + lerp(0.3, 0.1, u), lerp(2.4, 2.3, u), lerp(1.4, 0.4, u), FX, 2.1, -6.3, 56); }
  else { const c = t - 3.4; S.aim(SHX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.2; S.darken(0.4, '#06080e');
    SHIELD6.rotation.y = -0.5 + c * 0.25; SHIELD6.rotation.x = -0.15;
    look(SHX + 0.4, 1.8, 1.6 - c * 0.15, SHX, 1.5, -4, 56); }
  pin(tShow, 1.05); pin(tShield, 1.05);
  if (!late) tShow.userData.pop((t - 0.3) / 0.35); else tShield.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（事務所に戻る）
  shotOffice(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotOffice(t, 0) },
  { a: 9, b: 17, f: shotAlley },
  { a: 17, b: 25, f: shotCity },
  { a: 25, b: 33, f: shotLab },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotStage },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '入隊の試験に、<br>5回落ちた青年。'],
  [4.6, 9.0, 'それでも、<br>あきらめない。'],
  [9.2, 13.2, '主人公は、やせっぽちで<br>体が弱い青年。'],
  [13.2, 17.0, '親友に、<br>いつも助けられてきた。'],
  [17.2, 21.0, '時代は、<br>戦争のまっただ中。'],
  [21.0, 25.0, '街のあちこちで、<br>兵士を募集している。'],
  [25.2, 29.0, 'ある博士に選ばれ、<br>秘密の実験へ。'],
  [29.0, 33.0, '注射と光で、<br>体が別人のように。'],
  [33.2, 37.4, '2011年の、<br>アメリカの映画。'],
  [37.4, 41.8, 'ヒーローたちが集まる、<br>シリーズの1本。'],
  [42.2, 45.6, '星条旗の衣装で、<br>最初はショーの人気者。'],
  [45.6, 49.0, '武器は、<br>丸い盾ひとつ。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、キャプテン・アメリカ<br>ザ・ファースト・アベンジャー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q216', v2: true, answer: 'キャプテン・アメリカ／ザ・ファースト・アベンジャー',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 21610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 1.0, 2.0, 4.6, 9.4, 10.6, 13.4, 17.4, 21.4, 25.6, 29.4, 30.0, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [1.0, 'poof', 0.4], [2.0, 'poof', 0.4], [4.4, 'whoosh'], [9.0, 'whoosh'], [10.6, 'poof', 0.5], [13.4, 'whoosh'], [17.0, 'whoosh'], [17.4, 'drone', 0.3], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'alarm', 0.3], [29.6, 'drone', 0.5], [33.0, 'whoosh'], [37.6, 'whoosh'], [38.0, 'bubble'], [42.0, 'whoosh'], [45.6, 'meter', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'キャプテン・アメリカ': 'キャプテン、アメリカ', 'ザ・ファースト・アベンジャー': 'ザ、ファースト、アベンジャー', '入隊の試験': 'にゅうたいのしけん', '5回落ちた青年': 'ごかいおちたせいねん', 'それでも': 'それでも', 'あきらめない': 'あきらめない', '主人公': 'しゅじんこう', 'やせっぽち': 'やせっぽち', '体が弱い青年': 'からだがよわいせいねん', '親友': 'しんゆう', '助けられてきた': 'たすけられてきた', '時代': 'じだい', '戦争': 'せんそう', 'まっただ中': 'まっただなか', '街のあちこち': 'まちのあちこち', '兵士を募集': 'へいしをぼしゅう', 'ある博士': 'あるはかせ', '選ばれ': 'えらばれ', '秘密の実験': 'ひみつのじっけん', '注射と光': 'ちゅうしゃとひかり', '体が別人のように': 'からだがべつじんのように', '2011年': 'にせんじゅういちねん', 'アメリカの映画': 'アメリカのえいが', 'ヒーローたち': 'ヒーローたち', '集まる': 'あつまる', 'シリーズの1本': 'シリーズのいっぽん', '星条旗の衣装': 'せいじょうきのいしょう', '最初': 'さいしょ', 'ショーの人気者': 'ショーのにんきもの', '武器': 'ぶき', '丸い盾ひとつ': 'まるいたてひとつ', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n入隊の試験に、5回落ちた青年。それでも、あきらめない。主人公は、やせっぽちで体が弱い青年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'キャプテン・アメリカ<span style="display:block;font-size:56px;margin-top:10px">／ザ・ファースト・アベンジャー</span>', info: 'Disney+｜映画・124分', answerSize: 86 });
