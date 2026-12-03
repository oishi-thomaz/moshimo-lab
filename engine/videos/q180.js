import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #180 マイティ・ソー バトルロイヤル（映画・アメリカ・2017年・131分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/maiteiso-batoruroiyaru（定額制は Disney Plus。Amazon Video・FOD・Apple TV Store はレンタル）で
//   2026/12/03確認。Filmarks 4.0・レビュー108,427件 filmarks.com/movies/73802）
// 確かめた事実（2026/12/03）：
//   ・公式サイト marvel.disney.co.jp/movie/thor-br ：アベンジャーズの一員として地球を守るために戦ってきたソー。彼の前に突如現れたのは、“死の女神・ヘラ”。
//     アベンジャーズのメンバーですら持ち上げることができない、ソーの究極の武器・ムジョルニアをいとも簡単に破壊すると、圧倒的なパワーでアスガルドへ攻撃をはじめる。
//     ヘラの野望を知ったソーは、盟友ハルク、宿敵ロキらと破天荒なチーム“リベンジャーズ”を結成し、極限バトルに挑む！ 劇場公開日 2017年11月3日。監督 タイカ・ワイティティ
//   ・同 キャラクター紹介：ソー＝武器はムジョルニアと呼ばれる究極のハンマー。ヘラによって破壊され、惑星サカールに飛ばされてしまう。現地で囚われていた。
//     グランドマスター＝格闘マニアのクレイジーな独裁者。宇宙の辺境にある惑星サカールを独裁する統治者。格闘大会を主催し、絶対王者ハルクの挑戦者として、ヴァルキリーからソーを譲り受ける。
//     ヴァルキリー＝賞金稼ぎとしてソーを捕縛。グランドマスターに売り渡す。ロキ＝ソーの弟。だが、２人に血縁はない。嘘や裏切りは日常茶飯事
//   ・Filmarks filmarks.com/movies/73802 ：上映日 2017年11月03日・製作国 アメリカ・上映時間 131分
// 構成（ヒント6段）：1 突然現れた、黒い衣の女・最強のはずの武器が、粉々に → 2 飛ばされたのは、ガラクタだらけの星・捕まって、格闘大会に売られる
//   → 3 星を治めるのは、格闘マニアの独裁者・客席は、戦いを見て大さわぎ → 4 対戦相手は、かつての仲間・嘘つきの弟とも組んで、故郷を守れるか
//   → 5 2017年の、アメリカ映画・型破りなチームで、極限バトルに挑む → 6 決め手：雷の神が、愛用のハンマーを失った・闘技場で待っていたのは、緑の巨人
// 結末・敵の目的や秘密は言わない。人物・星・チームの名前は出さない。俳優の顔・ポスター・ロゴ・ヒーローの有名な見た目（赤いマント・兜・ハンマーの形）は使わない。
// 有名な場面の構図（闘技場でハルクと向き合って構える・虹の橋）はなぞらない。人は汎用の3D、武器は色や模様のない汎用の形（光る四角い塊）
const S = quizStage({ bg: '#1a1a2c', floor: '#2a2a34', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(18010);

const HERO = { skin: '#f1c9a5', hair: '#d8b070', shirt: '#4a4e5a', pants: '#2a2e3a', long: true, scale: 1.08 };
const WOMAN = { skin: '#e8d8d0', hair: '#141418', shirt: '#141418', pants: '#141418', long: true, skirt: true, scale: 1.08 };
const BROTHER = { skin: '#f4d3b5', hair: '#141414', shirt: '#2a4a3a', pants: '#1a1a1e', long: true };
const RULER = { skin: '#e0b08a', hair: '#3a3028', shirt: '#e6b450', pants: '#5a3a8a' };
const GUARD = { skin: '#c89070', hair: '#1a1410', shirt: '#6a5a4a', pants: '#3a3028' };
const CROWD = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#c84a3a', pants: '#2a2e3a' }, { skin: '#9ab0e0', hair: '#1a1a22', shirt: '#3a7a5a', pants: '#3a3a44', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#d8c060', pants: '#2a2e3a' }, { skin: '#c8a0d8', hair: '#1a1410', shirt: '#4a6aa0', pants: '#2a2e3a' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sky(x, c, y = 20, z = -60) { const s = new THREE.Mesh(new THREE.PlaneGeometry(56, 60), new THREE.MeshBasicMaterial({ color: c, fog: false })); s.position.set(x, y, z); qs.add(s); return s; }

// ---------- 1段目. 石の大広間（x=20）。光る武器を持つ男、奥から黒い衣の女 → 武器が砕け散る ----------
const AX = 20;
{ const fl = box(16, 0.04, 16, mat('#3a3a44')); fl.position.set(AX, 0.02, -4); qs.add(fl); const wl = box(16, 10, 0.3, mat('#22222c')); wl.position.set(AX, 5, -12); qs.add(wl);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 9, 12), mat('#4a4a56')); c.position.set(AX + s * 4.5, 4.5, -2 - i * 3.4); qs.add(c); }
  for (const s of [-1, 1]) { const sw = box(0.3, 10, 16, mat('#22222c')); sw.position.set(AX + s * 8, 5, -4); qs.add(sw); }
  for (let i = 0; i < 4; i++) { const fire = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), gl('#ffb04a')); fire.position.set(AX - 3 + i * 2, 4.2, -11.7); qs.add(fire); } }
const HERO1 = person(HERO, AX - 0.9, -2.6, 2.4);
HERO1.userData.arms[1].rotation.x = -1.2;
const WEAPON = box(0.42, 0.42, 0.62, new THREE.MeshStandardMaterial({ color: '#9ab8e8', emissive: '#4a7ad8', emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.3 })); qs.add(WEAPON);
const GLOW1 = new THREE.PointLight('#8ab0ff', 3, 6); qs.add(GLOW1);
const SHARDS = []; for (let i = 0; i < 18; i++) { const s = box(0.08 + R() * 0.1, 0.08 + R() * 0.1, 0.08 + R() * 0.1, gl('#9ab8e8')); s.userData.v = new THREE.Vector3(R() - 0.5, R() * 0.8, R() - 0.3).normalize().multiplyScalar(1.4 + R() * 1.6); s.userData.r = R() * 6; qs.add(s); SHARDS.push(s); }
const WOMAN1 = person(WOMAN, AX + 1.4, -7, Math.PI + 0.4);
const HAND1 = new THREE.PointLight('#5aff8a', 0, 5); qs.add(HAND1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tWoman = tag('突然現れた、黒い衣の女', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tWoman);
const tBreak = tag('最強のはずの武器が、粉々に', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tBreak);

// ---------- 2段目. ガラクタの星（x=80）。オレンジの空、積み上がった鉄くず、落ちてくるガラクタ → 両腕をつかまれて連れていかれる ----------
const BX = 80;
{ const fl = box(40, 0.04, 40, mat('#6a5a48')); fl.position.set(BX, 0.02, -10); qs.add(fl); sky(BX, '#e8884a'); }
const JUNK = []; for (let i = 0; i < 46; i++) { const c = ['#7a6a5a', '#5a6a7a', '#8a4a3a', '#4a5a4a', '#9a8a6a'][i % 5]; const j = box(0.6 + R() * 1.6, 0.4 + R() * 1.2, 0.6 + R() * 1.6, mat(c));
  const a = Math.PI * 1.05 + R() * Math.PI * 0.9, r = 4 + R() * 12; j.position.set(BX + Math.cos(a) * r, 0.3 + R() * 1.2 + (r > 9 ? R() * 2 : 0), -10 + Math.sin(a) * r * 0.8); j.rotation.set(R(), R() * 3, R()); qs.add(j); JUNK.push(j); }
const FALL2 = []; for (let i = 0; i < 6; i++) { const f = box(0.5 + R() * 0.6, 0.3, 0.6, mat('#6a6a72')); qs.add(f); FALL2.push(f); }
const HERO2 = person(HERO, BX, -4, 0.2);
const GUARDS2 = [person(GUARD, BX - 0.7, -4.6, 0.2), person(GUARD, BX + 0.7, -4.6, 0.2)];
const tJunk = tag('飛ばされたのは、ガラクタだらけの星', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tJunk);
const tSold = tag('捕まって、格闘大会に売られる', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tSold);

// ---------- 3段目. 色とりどりの光の宴（x=140）。派手な衣の独裁者が高い席で手を広げる → 客席で騒ぐ人々と紙吹雪 ----------
const CX = 140;
{ const fl = box(20, 0.04, 16, mat('#1e1a2a')); fl.position.set(CX, 0.02, -4); qs.add(fl); const wl = box(20, 9, 0.3, mat('#2a1e3a')); wl.position.set(CX, 4.5, -11); qs.add(wl); }
const NEON3 = []; for (let i = 0; i < 9; i++) { const n = box(0.18, 5, 0.18, gl(['#ff4a9a', '#4ae0ff', '#ffe04a'][i % 3])); n.position.set(CX - 8 + i * 2, 4, -10.6); qs.add(n); NEON3.push(n); }
for (const s of [-1, 1]) { const sw = box(0.3, 9, 16, mat('#2a1e3a')); sw.position.set(CX + s * 10, 4.5, -4); qs.add(sw); }
const STAGE3 = box(4, 1.6, 2.4, mat('#4a3a6a')); STAGE3.position.set(CX, 0.8, -7); qs.add(STAGE3);
const RULER3 = person(RULER, CX, -7, 0, 1.6);
const ROBE3 = box(0.8, 1.0, 0.36, mat('#e6b450')); ROBE3.position.set(CX, 2.35, -7); qs.add(ROBE3);
const FANS3 = []; for (let i = 0; i < 12; i++) FANS3.push(person(CROWD[i % 4], CX - 4.4 + (i % 6) * 1.7 + R() * 0.3, -1.6 - Math.floor(i / 6) * 1.5, Math.PI + (R() - 0.5) * 0.4));
const CONF3 = []; for (let i = 0; i < 40; i++) { const c = box(0.08, 0.08, 0.01, gl(['#ff4a9a', '#4ae0ff', '#ffe04a', '#ffffff'][i % 4])); qs.add(c); CONF3.push(c); }
const tRuler = tag('星を治めるのは、格闘マニアの独裁者', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tRuler);
const tCheer = tag('客席は、戦いを見て大さわぎ', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tCheer);

// ---------- 4段目. 闘技場の入口（x=200）。暗い門の奥に大きな影 → 黒い髪の弟と並んで、遠くの故郷の空を見る ----------
const DX = 200;
{ const fl = box(30, 0.04, 30, mat('#8a7458')); fl.position.set(DX, 0.02, -8); qs.add(fl); sky(DX, '#d8a070');
  const gate = box(6, 6, 0.6, mat('#3a3434')); gate.position.set(DX, 3, -12); qs.add(gate); }
const DOOR4 = box(3.2, 4.2, 0.2, gl('#0a0808')); DOOR4.position.set(DX, 2.1, -11.6); qs.add(DOOR4);
const SHADOW4 = person({ skin: '#1a1a1a', hair: '#0a0a0a', shirt: '#1a1a1a', pants: '#1a1a1a', scale: 1.9 }, DX, -11.4, 0);
const EYES4 = [-1, 1].map(s => { const e = box(0.1, 0.05, 0.02, gl('#cfe8a0')); e.position.set(DX + s * 0.16, 3.4, -10.6); qs.add(e); return e; });
const HERO4 = person(HERO, DX - 0.3, -4, Math.PI);
const BRO4 = person(BROTHER, DX + 0.8, -4.2, Math.PI);
const HOME4 = new THREE.Group(); { for (let i = 0; i < 7; i++) { const tw = box(0.7, 2 + R() * 3.5, 0.7, gl('#e6c070')); tw.position.set(-4 + i * 1.3, 1.5, 0); HOME4.add(tw); } } HOME4.position.set(DX, 4, -30); qs.add(HOME4);
const tFoe = tag('対戦相手は、かつての仲間', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tFoe);
const tBro = tag('嘘つきの弟とも、手を組む', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tBro);

// ---------- 5段目. 夜の映画館の前（x=260）。光る看板（文字なし）と並ぶ人々、金色の年号 ----------
const EX = 260;
{ const fl = box(20, 0.04, 16, mat('#2a2a30')); fl.position.set(EX, 0.02, -4); qs.add(fl); sky(EX, '#141a30');
  const bld = box(12, 8, 3, mat('#3a2a30')); bld.position.set(EX, 4, -10); qs.add(bld); }
const MARQ5 = box(9, 1.6, 0.3, gl('#ffe0a0')); MARQ5.position.set(EX, 4.6, -8.3); qs.add(MARQ5);
const BULBS5 = []; for (let i = 0; i < 20; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), gl('#fff4c8')); b.position.set(EX - 4.6 + (i % 10) * 1.02, i < 10 ? 5.5 : 3.7, -8.1); qs.add(b); BULBS5.push(b); }
const DOORS5 = box(4, 2.6, 0.1, gl('#ffcc80')); DOORS5.position.set(EX, 1.3, -8.45); qs.add(DOORS5);
const LINE5 = []; for (let i = 0; i < 9; i++) LINE5.push(person(CROWD[i % 4], EX - 3.6 + i * 0.9, -5.6 + (i % 2) * 0.4, Math.PI));
const N17 = tag('2017', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N17);
const t2017 = tag('2017年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2017);
const tTeam = tag('型破りなチームで、極限バトルに挑む', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tTeam);

// ---------- 6段目. 昼の闘技場（x=320）。雷を手から放つ男、足もとに砕けた四角い塊 → 向こうに立つ緑の巨人 ----------
const FX = 320;
{ const fl = box(30, 0.04, 30, mat('#b89a70')); fl.position.set(FX, 0.02, -6); qs.add(fl); sky(FX, '#f0b070');
  for (let i = 0; i < 24; i++) { const a = Math.PI + (i / 23) * Math.PI; const st = box(2.2, 3 + (i % 3), 1.6, mat('#6a5a6a')); st.position.set(FX + Math.cos(a) * 13, 1.5, -6 + Math.sin(a) * 9); st.rotation.y = -a; qs.add(st); } }
const HERO6 = person(HERO, FX - 1.4, -4, 0.6);
const BITS6 = []; for (let i = 0; i < 7; i++) { const b = box(0.14 + R() * 0.1, 0.1, 0.14 + R() * 0.1, mat('#7a8aa8')); b.position.set(FX - 1.0 + R() * 0.8, 0.06, -3.2 + R() * 0.6); b.rotation.y = R() * 3; qs.add(b); BITS6.push(b); }
const BOLTS6 = []; for (let i = 0; i < 7; i++) { const b = box(0.05, 0.6, 0.05, gl('#e0f0ff')); qs.add(b); BOLTS6.push(b); }
const ZAP6 = new THREE.PointLight('#bfe0ff', 0, 7); ZAP6.position.set(FX - 1.0, 1.1, -3.0); qs.add(ZAP6);
const GIANT6 = person({ skin: '#5a9a4a', hair: '#1a1a14', shirt: '#5a9a4a', pants: '#6a5a4a', scale: 2.1 }, FX + 2.4, -7, -0.4);
const tThunder = tag('雷の神が、愛用のハンマーを失った', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tThunder);
const tGiant = tag('闘技場で待っていたのは、緑の巨人', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tGiant);

// ---------- shots ----------
const ALL = [tWoman, tBreak, tJunk, tSold, tRuler, tCheer, tFoe, tBro, t2017, tTeam, tThunder, tGiant, Q1, N17];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotHall(t, quiz = 0) { // 1段目 0〜9：突然現れた、黒い衣の女。最強のはずの武器が、粉々に（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.85; S.key.intensity = 0.7; S.darken(0.45, '#06060c');
  const k = quiz ? 3.0 : t; const broke = k > 4.8;
  const wp = new THREE.Vector3(AX - 0.62, 1.05, -2.95);
  WEAPON.visible = !broke; WEAPON.position.copy(wp); WEAPON.rotation.set(0.2, k * 0.6, 0.1);
  GLOW1.position.copy(wp); GLOW1.intensity = broke ? 0 : 2.6 + Math.sin(k * 9) * 0.6;
  const wz = lerp(-7, -4.4, ease(clamp(k / 4.2)));
  WOMAN1.position.set(AX + 1.0, 0, wz); WOMAN1.rotation.y = -0.45; if (k < 4.2) poseWalk(WOMAN1, k * 5, 0.6); else poseWalk(WOMAN1, 0, 0);
  WOMAN1.userData.arms[1].rotation.x = k > 4.2 ? -1.4 : 0;
  HAND1.position.set(AX + 0.7, 1.4, wz + 0.6); HAND1.intensity = k > 4.2 && k < 5.6 ? 3 : 0;
  SHARDS.forEach(s => { s.visible = broke && !quiz; const u = Math.max(0, k - 4.8); s.position.copy(wp).addScaledVector(s.userData.v, u * 1.2); s.position.y = Math.max(0.05, s.position.y - u * u * 0.9); s.rotation.set(u * s.userData.r, u * 2, 0); });
  HERO1.userData.arms[1].rotation.x = broke ? -0.4 : -1.2;
  if (!broke || quiz) { const u = ease(t / 4.8); look(AX + lerp(1.6, 1.3, u), lerp(1.9, 1.8, u), lerp(2.8, 2.2, u), AX + 0.1, 1.2, -4.4, 56); }
  else { const v = ease(clamp((t - 4.8) / 4.2)); look(AX + lerp(1.6, 1.4, v), lerp(1.6, 1.7, v), lerp(1.8, 1.4, v), AX - 0.4, 1.1, -3.6, 58); }
  Q1.position.set(AX + 1.0, 2.9, -4.4); Q1.userData.pop(0);
  pin(tWoman, 1.05); pin(tBreak, 1.05);
  if (!quiz) { tWoman.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tWoman.visible = false; tBreak.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotJunk(t) { // 2段目 9〜17：飛ばされたのは、ガラクタだらけの星。捕まって、格闘大会に売られる
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
  const caught = t > 4.3;
  FALL2.forEach((f, i) => { const u = ((t * 0.9 + i * 0.37) % 2.2); f.position.set(BX - 5 + i * 2, 12 - u * 6, -12 - i); f.rotation.set(u * 2, i, u); });
  GUARDS2.forEach((g, i) => { g.visible = caught; g.position.set(BX + (i ? 0.62 : -0.62), 0, -4 - (caught ? lerp(0, 1.4, ease(clamp((t - 4.3) / 3.7))) : 0)); g.rotation.y = Math.PI; g.userData.arms[i ? 0 : 1].rotation.z = i ? -0.5 : 0.5; });
  HERO2.rotation.y = caught ? Math.PI : 0.2; HERO2.position.z = -4 - (caught ? lerp(0, 1.4, ease(clamp((t - 4.3) / 3.7))) : 0);
  if (caught) { poseWalk(HERO2, t * 6, 0.5); GUARDS2.forEach((g, i) => poseWalk(g, t * 6 + i, 0.5)); } else { poseWalk(HERO2, 0, 0); HERO2.userData.head.rotation.y = Math.sin(t * 0.9) * 0.6; }
  const u = ease(t / 8);
  if (!caught) look(BX + lerp(2.6, 2.0, u), lerp(2.0, 2.4, u), lerp(2.8, 2.2, u), BX, 1.8, -9, 60);
  else look(BX + 1.2, 1.9, 1.4, BX, 1.2, -6, 56);
  pin(tJunk, 1.05); pin(tSold, 1.05);
  tJunk.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tJunk.visible = false; tSold.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotParty(t) { // 3段目 17〜25：星を治めるのは、格闘マニアの独裁者。客席は、戦いを見て大さわぎ
  base(); S.aim(CX, -5); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.5; S.darken(0.5, '#0a0612');
  NEON3.forEach((n, i) => n.material.color.setHSL((i * 0.11 + t * 0.15) % 1, 0.9, 0.55));
  RULER3.userData.arms.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (1.0 + Math.sin(t * 2) * 0.2); });
  const cheer = t > 4.3;
  FANS3.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = cheer ? -2.6 + Math.sin(t * 8 + i) * 0.3 : 0); p.position.y = cheer ? Math.abs(Math.sin(t * 7 + i)) * 0.12 : 0; });
  CONF3.forEach((c, i) => { c.visible = cheer; const u = ((t - 4.3) * 0.8 + i * 0.13) % 3; c.position.set(CX - 5 + (i % 10) * 1.1, 6 - u * 2, -2 - (i % 4) * 1.2); c.rotation.set(t * 3 + i, i, t * 2); });
  const u = ease(t / 4.3);
  if (!cheer) look(CX + lerp(-0.8, -0.4, u), lerp(2.6, 2.8, u), lerp(-2.2, -3.2, u), CX, 2.8, -7, 54);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(2.6, 2.0, v), lerp(2.4, 2.2, v), lerp(3.2, 2.6, v), CX - 0.6, 1.2, -2.4, 60); }
  pin(tRuler, 1.05); pin(tCheer, 1.05);
  tRuler.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRuler.visible = false; tCheer.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGate(t) { // 4段目 25〜33：対戦相手は、かつての仲間。嘘つきの弟とも組んで、故郷を守れるか
  base(); S.aim(DX, -8); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 1.0;
  const bro = t > 4.3;
  EYES4.forEach(e => e.visible = !bro && Math.sin(t * 2.4) > -0.6);
  SHADOW4.position.z = -11.4 + Math.min(t, 4) * 0.12;
  BRO4.visible = bro; HOME4.visible = bro;
  const u = ease(t / 4.3);
  if (!bro) look(DX + lerp(-2.6, -2.2, u), lerp(1.9, 2.0, u), lerp(1.6, 1.0, u), DX - 0.2, 2.2, -11, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); HERO4.rotation.y = Math.PI; BRO4.rotation.y = Math.PI; look(DX + lerp(0.6, 0.4, v), lerp(1.8, 1.9, v), lerp(0.8, 0.4, v), DX + 0.2, 1.9, -12, 62); }
  pin(tFoe, 1.05); pin(tBro, 1.05);
  tFoe.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFoe.visible = false; tBro.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTheater(t) { // 5段目 33〜42：2017年の、アメリカ映画。型破りなチームで、極限バトルに挑む
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#04060c');
  BULBS5.forEach((b, i) => b.material.color.set(Math.sin(t * 6 + i * 0.9) > 0 ? '#fff4c8' : '#8a6a3a'));
  LINE5.forEach((p, i) => { p.position.z = -5.6 + (i % 2) * 0.4 - Math.min(t * 0.2, 1.2); poseWalk(p, t * 4 + i, 0.3); });
  N17.position.set(EX, 4.6, -8.0); N17.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(-0.6, 0.6, u), lerp(2.6, 2.8, u), lerp(1.8, 0.8, u), EX, 3.4, -8.3, 60);
  pin(t2017, 1.05); pin(tTeam, 1.05);
  t2017.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2017.visible = false; tTeam.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotArena(t) { // 6段目 42〜49（決め手）：雷の神が、愛用のハンマーを失った。闘技場で待っていたのは、緑の巨人
  base(); S.aim(FX, -5); lift(0); S.hemi.intensity = 1.4; S.key.intensity = 1.4;
  const giant = t > 3.4;
  HERO6.userData.arms.forEach(a => a.rotation.x = -1.3); HERO6.rotation.y = giant ? 0.9 : 0.4;
  BOLTS6.forEach((b, i) => { b.visible = Math.sin(t * 19 + i * 2.3) > 0.1; const a = i * 0.9 + t * 3; b.position.set(FX - 1.4 + Math.cos(a) * 0.5, 1.4 + Math.sin(i * 1.7) * 0.5, -3.55 + Math.sin(a) * 0.3); b.rotation.set(0, 0, a); });
  ZAP6.intensity = 1 + Math.abs(Math.sin(t * 17)) * 1.5;
  GIANT6.visible = giant; GIANT6.userData.arms.forEach(a => a.rotation.z = 0.25 * (a.position.x > 0 ? -1 : 1));
  if (!giant) { const u = ease(t / 3.4); look(FX + lerp(0.4, 0.6, u), lerp(1.7, 1.6, u), lerp(0.0, -0.4, u), FX - 1.3, 1.0, -3.8, 58); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(-3.4, -3.0, v), lerp(1.8, 1.9, v), lerp(0.8, 0.2, v), FX + 1.4, 2.2, -6.4, 60); }
  pin(tThunder, 1.05); pin(tGiant, 1.05);
  if (!giant) tThunder.userData.pop((t - 0.3) / 0.35); else tGiant.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（大広間に戻る）
  shotHall(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotHall(t, 0) },
  { a: 9, b: 17, f: shotJunk },
  { a: 17, b: 25, f: shotParty },
  { a: 25, b: 33, f: shotGate },
  { a: 33, b: 42, f: shotTheater },
  { a: 42, b: 49, f: shotArena },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '突然現れた、<br>黒い衣の女。'],
  [5.0, 9.0, '最強のはずの武器が、<br>粉々に。'],
  [9.2, 13.2, '飛ばされたのは、<br>ガラクタだらけの星。'],
  [13.2, 17.0, '捕まって、<br>格闘大会に売られる。'],
  [17.2, 21.0, '星を治めるのは、<br>格闘マニアの独裁者。'],
  [21.0, 25.0, '客席は、<br>戦いを見て大さわぎ。'],
  [25.2, 29.0, '対戦相手は、<br>かつての仲間。'],
  [29.0, 33.0, '嘘つきの弟とも組んで、<br>故郷を守れるか。'],
  [33.2, 37.4, '2017年の、<br>アメリカ映画。'],
  [37.4, 41.8, '型破りなチームで、<br>極限バトルに挑む。'],
  [42.2, 45.6, '雷の神が、<br>愛用のハンマーを失った。'],
  [45.6, 49.0, '闘技場で待っていたのは、<br>緑の巨人。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>マイティ・ソー バトルロイヤル。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q180', v2: true, answer: 'マイティ・ソー バトルロイヤル',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 18010,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.2, 'whoosh'], [4.9, 'poof', 0.6], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.2, 'bubble'], [25.0, 'whoosh'], [25.6, 'drone', 0.4], [29.2, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [42.4, 'buzz', 0.4], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'マイティ・ソー バトルロイヤル': 'マイティ・ソー、バトルロイヤル', '突然現れた': 'とつぜんあらわれた', '黒い衣の女': 'くろいころものおんな', '最強': 'さいきょう', '武器': 'ぶき', '粉々': 'こなごな', '飛ばされた': 'とばされた', '星': 'ほし', '捕まって': 'つかまって', '格闘大会': 'かくとうたいかい', '売られる': 'うられる', '治める': 'おさめる', '格闘マニア': 'かくとうマニア', '独裁者': 'どくさいしゃ', '客席': 'きゃくせき', '戦い': 'たたかい', '大さわぎ': 'おおさわぎ', '対戦相手': 'たいせんあいて', '仲間': 'なかま', '嘘つきの弟': 'うそつきのおとうと', '組んで': 'くんで', '故郷を守れるか': 'こきょうをまもれるか', '2017年': 'にせんじゅうななねん', 'アメリカ映画': 'アメリカえいが', '型破り': 'かたやぶり', '極限': 'きょくげん', '挑む': 'いどむ', '雷の神': 'かみなりのかみ', '愛用': 'あいよう', '失った': 'うしなった', '闘技場': 'とうぎじょう', '待っていた': 'まっていた', '緑の巨人': 'みどりのきょじん', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n突然現れた、黒い衣の女。最強のはずの武器が、粉々に。飛ばされたのは、ガラクタだらけの星。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'マイティ・ソー<br>バトルロイヤル', info: 'Disney+｜映画・131分', answerSize: 104 });
