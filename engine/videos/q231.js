import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #231 サマータイムレンダ（日本のアニメ・2022年・全25話。Disney+・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/samataimurenda（定額：Disney Plus・Hulu・Netflix・U-NEXT・Prime Video ほか）と
//   Filmarks の作品ページの配信欄（ディズニープラス・Hulu・Netflix・U-NEXT・Prime Video ほか 見放題）で2026/12/13確認。
//   Filmarks 4.2・レビュー44,277件 filmarks.com/animes/2266/2917）
// 確かめた事実（2026/12/13）：
//   ・公式サイト summertime-anime.com の INTRODUCTION（Filmarks・JustWatch の紹介文も同じ）：幼馴染の訃報を聞いた主人公は、2年ぶりに故郷である
//     和歌山市・日都ヶ島に帰ってきた。家族や友人との再会。滞りなく行われていく葬儀。しかし親友は「潮の死には不審な点があり、他殺の可能性がある」と告げる。
//     翌日、近隣の一家が突如として全員消えてしまう事件が発生。主人公はある不吉な噂を耳にする。「自分にそっくりな“影”を見た者は死ぬ」。
//     さらに幼馴染の妹が「お姉ちゃんが亡くなる3日前に影を見た」と言いだす。紀淡海峡に浮かぶ夏の小さな離島で、時をかけるSFサスペンス
//   ・公式サイトの STORY は第1〜25話。©田中靖規／集英社（原作は漫画）
// 構成（ヒント6段）：1 幼なじみの、訃報が届いた・その死には、不審な点がある → 2 主人公は、2年ぶりに島へ帰った青年・葬儀の翌日、近所の一家が全員消えた
//   → 3 セミの鳴く、夏の小さな島・自分にそっくりな影を見たら、死ぬ → 4 幼なじみの妹が、打ち明ける・お姉ちゃんは死ぬ3日前に、影を見た
//   → 5 2022年の、日本のアニメ・原作は漫画、全25話 → 6 決め手：舞台は、和歌山の小さな離れ島・時をかける、夏のSFサスペンス
// 影の正体・幼なじみの死の真相・犯人・結末・物語のしかけ（何度も同じ日に戻るかどうかなど）は言わない。人物の名前・島の名前は字幕・札・小物に出さない
//   （地名は6段目の 和歌山 だけ）。アニメの絵・ポスター・ロゴ・キャラクターの見た目は使わない。人と島は汎用の3D、看板や札は文字なし
const S = quizStage({ bg: '#8ab8e0', floor: '#c8b890', fogNear: 40, fogFar: 180 });
const qs = S.scene;
const R = rng(23110);

const HERO = { skin: '#f0c8a8', hair: '#2a1e18', shirt: '#f4f4f4', pants: '#3a4050' };
const PAL = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#5a7a9a', pants: '#3a3a40' };
const SIS = { skin: '#f4d3b5', hair: '#3a2418', shirt: '#e8e0d0', pants: '#3a4a6a', long: true, skirt: true };
const MOURN = [{ skin: '#f0c8a8', hair: '#1a1410', shirt: '#14141a', pants: '#14141a' }, { skin: '#e8c0a0', hair: '#5a5a5a', shirt: '#14141a', pants: '#14141a' }, { skin: '#f4d3b5', hair: '#2a1e18', shirt: '#14141a', pants: '#14141a', long: true, skirt: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function seiza(p) { p.userData.legs.forEach(l => { l.rotation.x = -1.5; }); p.position.y -= 0.5; return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function house(x, z, ry = 0, wall = '#e8e0d0', roof = '#4a5a6a') { const g = new THREE.Group(); const b = box(3, 2.2, 2.6, mat(wall)); b.position.y = 1.1; g.add(b);
  const r = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.2, 4), mat(roof)); r.rotation.y = Math.PI / 4; r.scale.z = 0.85; r.position.y = 2.8; g.add(r);
  const w = box(0.8, 0.6, 0.04, gl('#3a4a5a')); w.position.set(0.6, 1.3, 1.32); g.add(w); const d = box(0.6, 1.2, 0.04, mat('#6a4a30')); d.position.set(-0.7, 0.6, 1.32); g.add(d);
  g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }
function shadowMan() { const p = makePerson({ skin: '#0a0a0e', hair: '#0a0a0e', shirt: '#0a0a0e', pants: '#0a0a0e' }); p.traverse(o => { if (o.isMesh) o.material = new THREE.MeshBasicMaterial({ color: '#08080c', transparent: true, opacity: 0.92 }); }); qs.add(p); return p; }

// ---------- 1段目. 夏の葬儀（x=20）。白い花の祭壇の前に並ぶ喪服の人たち（遺影は置かない） → 縁側で、親友が主人公に耳打ち ----------
const AX = 20;
room(AX, 10, 9, '#d8ccb0', '#c8b878', -6.4);
{ for (let i = 0; i < 3; i++) { const st = box(5 - i * 1.2, 0.5, 1.0 - i * 0.2, mat('#f4f4f4')); st.position.set(AX, 0.25 + i * 0.5, -5.6 + i * 0.2); qs.add(st); }
  for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(i % 5 ? '#f8f8f0' : '#e8e0a0')); f.position.set(AX - 2.3 + (i % 13) * 0.38, 1.0 + Math.floor(i / 13) * 0.5 + (i % 2) * 0.1, -5.4 + Math.floor(i / 13) * 0.2); qs.add(f); }
  for (const s of [-1, 1]) { const c = box(0.08, 0.5, 0.08, gl('#fff8e0')); c.position.set(AX + s * 0.6, 1.85, -5.3); qs.add(c); const fl = box(0.06, 0.1, 0.06, gl('#ffb040')); fl.position.set(AX + s * 0.6, 2.15, -5.3); qs.add(fl);
    const lan = box(0.5, 0.9, 0.5, gl('#f4f0e0')); lan.position.set(AX + s * 3.4, 1.6, -5.2); qs.add(lan); }
  const panel = box(1.0, 1.2, 0.06, mat('#3a3a3a')); panel.position.set(AX, 2.4, -5.5); qs.add(panel); // 写真は入れない黒い板
  const curt = box(9.6, 4.6, 0.05, mat('#14141a')); curt.position.set(AX, 2.4, -6.25); qs.add(curt);
  for (let i = 0; i < 6; i++) { const st = box(0.28, 0.2, 0.28, mat('#5a5a5a')); st.position.set(AX - 1.6 + (i % 3) * 1.6, 0.06, -3.4 + Math.floor(i / 3) * 1.4); qs.add(st); } }
const MOURN1 = []; for (let i = 0; i < 6; i++) { const p = seiza(person(MOURN[i % 3], AX - 1.6 + (i % 3) * 1.6, -3.4 + Math.floor(i / 3) * 1.4, Math.PI)); p.userData.head.rotation.x = 0.35; MOURN1.push(p); }
const HERO1 = person({ ...HERO, shirt: '#14141a', pants: '#14141a' }, AX + 3.6, -0.6, Math.PI + 0.3);
const PAL1 = person({ ...PAL, shirt: '#14141a', pants: '#14141a' }, AX + 4.1, -0.3, Math.PI + 0.6);
const VX = AX + 40; // 縁側
{ const deck = box(8, 0.4, 2.2, mat('#a8885a')); deck.position.set(VX, 0.2, -2); qs.add(deck); const wall = box(8, 3.4, 0.2, mat('#d8ccb0')); wall.position.set(VX, 1.9, -3.2); qs.add(wall);
  for (let i = 0; i < 4; i++) { const sh = box(1.8, 2.6, 0.06, mat('#f4f0e4')); sh.position.set(VX - 2.7 + i * 1.8, 1.7, -3.05); qs.add(sh); for (let k = 0; k < 3; k++) { const b = box(1.8, 0.03, 0.07, mat('#8a6a4a')); b.position.set(VX - 2.7 + i * 1.8, 0.9 + k * 0.8, -3.0); qs.add(b); } }
  const eave = box(8.4, 0.2, 3.2, mat('#3a3a40')); eave.position.set(VX, 3.6, -2.0); qs.add(eave);
  const gd = box(30, 0.04, 20, mat('#6a9a4a')); gd.position.set(VX, 0.02, 6); qs.add(gd);
  for (let i = 0; i < 5; i++) { const tr = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), mat('#3a7a3a')); tr.position.set(VX - 8 + i * 4, 2.6, 8 + (i % 2) * 2); qs.add(tr); const tk = box(0.3, 1.6, 0.3, mat('#5a3a2a')); tk.position.set(VX - 8 + i * 4, 0.8, 8 + (i % 2) * 2); qs.add(tk); } }
const HERO1B = person({ ...HERO, shirt: '#14141a', pants: '#14141a' }, VX - 0.4, -1.8, 0, 0.4); HERO1B.userData.legs.forEach(l => l.rotation.x = -1.5); HERO1B.position.y = 0.1;
const PAL1B = person({ ...PAL, shirt: '#14141a', pants: '#14141a' }, VX + 0.3, -1.8, -0.5, 0.4); PAL1B.userData.legs.forEach(l => l.rotation.x = -1.5); PAL1B.position.y = 0.1;
{ const g = new THREE.Group(); for (const s of [-1, 1]) { const lens = box(0.13, 0.09, 0.01, gl('#c8e0f0', 0.5)); lens.position.set(s * 0.09, 0.27, 0.205); g.add(lens); } const br = box(0.32, 0.02, 0.01, mat('#2a2a2a')); br.position.set(0, 0.3, 0.205); g.add(br); PAL1B.userData.head.add(g); PAL1.userData.head.add(g.clone()); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tNews = tag('幼なじみの、訃報が届いた', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tNews);
const tOdd = tag('その死には、不審な点がある', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tOdd);

// ---------- 2段目. フェリーの甲板（x=100）。海の向こうの緑の島を見つめる白いシャツの青年 → 夜の家。明かりがつき、食卓に茶わんが並んだまま、だれもいない ----------
const BX = 100;
const SEA = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: '#2a7ab0', metalness: 0.3, roughness: 0.3 })); SEA.rotation.x = -Math.PI / 2; SEA.position.set(BX, 0.4, -110); qs.add(SEA);
{ const deck = box(6, 0.3, 8, mat('#e8e8e8')); deck.position.set(BX, 1.2, 0); qs.add(deck); for (const s of [-1, 1]) { const rl = box(0.06, 0.9, 8, mat('#f4f4f4')); rl.position.set(BX + s * 3, 1.8, 0); qs.add(rl); }
  const fr = box(6, 0.9, 0.06, mat('#f4f4f4')); fr.position.set(BX, 1.8, -4); qs.add(fr); for (let i = 0; i < 7; i++) { const pp = box(0.06, 0.9, 0.06, mat('#d8d8d8')); pp.position.set(BX - 3 + i, 1.8, -4); qs.add(pp); }
  const hull = box(6.2, 1.2, 8.4, mat('#2a4a7a')); hull.position.set(BX, 0.5, 0); qs.add(hull); }
const ISLE2 = new THREE.Group(); { const m = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3a8a4a')); m.scale.set(2.4, 0.9, 1); ISLE2.add(m);
  for (let i = 0; i < 12; i++) { const h = box(0.9, 0.7, 0.8, mat(['#f0ece0', '#e0d8c8'][i % 2])); h.position.set(-14 + i * 2.4, 0.4, 7 + (i % 3) * 0.6); ISLE2.add(h); const r = box(1.0, 0.2, 0.9, mat('#5a6a7a')); r.position.set(-14 + i * 2.4, 0.85, 7 + (i % 3) * 0.6); ISLE2.add(r); } }
ISLE2.position.set(BX - 4, 0.4, -70); qs.add(ISLE2);
const HERO2 = person(HERO, BX + 0.6, -3.2, Math.PI, 1.35);
const HX = BX + 40; // 夜の家
room(HX, 8, 6, '#c8b898', '#8a6a4a', -4);
{ const tb = box(2.0, 0.08, 1.1, mat('#7a5a3a')); tb.position.set(HX, 0.75, -1.8); qs.add(tb); for (const sx of [-0.9, 0.9]) for (const sz of [-0.45, 0.45]) { const l = box(0.08, 0.75, 0.08, mat('#5a3a2a')); l.position.set(HX + sx, 0.37, -1.8 + sz); qs.add(l); }
  for (let i = 0; i < 4; i++) { const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.1, 12), mat('#f4f0e8')); bowl.position.set(HX - 0.6 + (i % 2) * 1.2, 0.84, -2.15 + Math.floor(i / 2) * 0.7); qs.add(bowl);
    const ch = box(0.42, 0.06, 0.42, mat('#6a4a30')); ch.position.set(HX - 0.6 + (i % 2) * 1.2, 0.46, -2.75 + Math.floor(i / 2) * 1.9); qs.add(ch); const cb = box(0.42, 0.6, 0.06, mat('#6a4a30')); cb.position.set(HX - 0.6 + (i % 2) * 1.2, 0.78, -2.95 + Math.floor(i / 2) * 2.3); qs.add(cb); }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.2, 12), mat('#3a3a3a')); pot.position.set(HX, 0.89, -1.8); qs.add(pot);
  const lampC = box(0.02, 1.0, 0.02, mat('#2a2a2a')); lampC.position.set(HX, 3.2, -1.8); qs.add(lampC); const lampS = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.3, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c0', side: THREE.DoubleSide })); lampS.position.set(HX, 2.6, -1.8); qs.add(lampS);
  const tv = box(1.0, 0.6, 0.08, gl('#5a8ac8')); tv.position.set(HX + 2.6, 1.0, -3.8); qs.add(tv); const tvs = box(1.2, 0.5, 0.5, mat('#4a3a2a')); tvs.position.set(HX + 2.6, 0.25, -3.7); qs.add(tvs);
  const door = box(0.9, 2.0, 0.06, mat('#8a6a4a')); door.position.set(HX - 3.2, 1.0, -3.4); door.rotation.y = 1.2; qs.add(door); }
const HL2 = new THREE.PointLight('#fff0c0', 3, 8); HL2.position.set(HX, 2.5, -1.8); qs.add(HL2);
const tBack = tag('主人公は、2年ぶりに島へ帰った青年', { size: 38, w: 1020, bg: '#14161c', sx: 2.25 }); qs.add(tBack);
const tGone = tag('葬儀の翌日、近所の一家が全員消えた', { size: 38, w: 1020, bg: '#e24050', sx: 2.25 }); qs.add(tGone);

// ---------- 3段目. 夏の島の道（x=180）。海ぞいの坂道・電柱・瓦屋根 → 夕暮れの道。歩く男の後ろに、同じ形の黒い影が立つ ----------
const CX = 180;
{ const rd = box(3.2, 0.05, 60, mat('#8a8a88')); rd.position.set(CX, 0.04, -20); qs.add(rd); const wall = box(0.5, 0.9, 60, mat('#b8b0a0')); wall.position.set(CX + 1.9, 0.45, -20); qs.add(wall);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#2a8ac0', metalness: 0.3, roughness: 0.3 })); sea.rotation.x = -Math.PI / 2; sea.position.set(CX + 42, -0.2, -20); qs.add(sea);
  for (let i = 0; i < 8; i++) { const pole = box(0.16, 6, 0.16, mat('#8a8070')); pole.position.set(CX - 1.9, 3, -2 - i * 7); qs.add(pole); const arm = box(1.0, 0.08, 0.08, mat('#8a8070')); arm.position.set(CX - 1.9, 5.6, -2 - i * 7); qs.add(arm); }
  for (let i = 0; i < 7; i++) { const w = box(0.03, 0.03, 7, mat('#2a2a2a')); w.position.set(CX - 1.6, 5.5, -5.5 - i * 7); qs.add(w); }
  for (let i = 0; i < 6; i++) house(CX - 5.4, -3 - i * 7, Math.PI / 2, ['#e8e0d0', '#d8ccb8', '#f0e8d8'][i % 3], ['#4a5a6a', '#3a3a44', '#6a4a3a'][i % 3]);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(20, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3a7a3a')); hill.position.set(CX - 22, 0, -50); qs.add(hill);
  const vm = box(0.8, 1.7, 0.6, mat('#e8e8f0')); vm.position.set(CX - 1.4, 0.85, -9); qs.add(vm); const vmL = box(0.6, 0.8, 0.02, gl('#c8e8ff')); vmL.position.set(CX - 1.4, 1.1, -8.69); qs.add(vmL); }
const WALK3 = person({ skin: '#e8c0a0', hair: '#3a3a3a', shirt: '#7a8a6a', pants: '#4a4a40' }, CX + 0.3, -8, Math.PI);
const SHADOW3 = shadowMan(); SHADOW3.position.set(CX + 0.3, 0, -5.4); SHADOW3.rotation.y = Math.PI;
const tSummer = tag('セミの鳴く、夏の小さな島', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tSummer);
const tShadow = tag('自分にそっくりな影を見たら、死ぬ', { size: 38, w: 1020, bg: '#e24050', sx: 2.25 }); qs.add(tShadow);

// ---------- 4段目. 夕方の堤防（x=260）。並んで座る青年と少女 → 少女の顔のアップ。遠くの道に小さな黒い影 ----------
const DX = 260;
{ const sw = box(30, 1.2, 1.6, mat('#a8a49a')); sw.position.set(DX, 0.6, -2); qs.add(sw);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(70, 80), new THREE.MeshStandardMaterial({ color: '#c86a4a', metalness: 0.5, roughness: 0.2 })); sea.rotation.x = -Math.PI / 2; sea.position.set(DX, 0.1, -44); qs.add(sea);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(4, 20, 12), gl('#ffc860')); sun.position.set(DX + 8, 5, -90); qs.add(sun);
  const rd = box(30, 0.05, 6, mat('#8a8a88')); rd.position.set(DX, 0.04, 2.4); qs.add(rd); }
const HERO4 = person(HERO, DX - 0.5, -2.2, Math.PI); HERO4.userData.legs.forEach(l => l.rotation.x = -1.5); HERO4.position.y = 0.78;
const SIS4 = person(SIS, DX + 0.5, -2.2, Math.PI); SIS4.userData.legs.forEach(l => l.rotation.x = -1.5); SIS4.position.y = 0.78;
const SH4 = shadowMan(); SH4.position.set(DX + 1.4, 0, 6.5); SH4.rotation.y = Math.PI;
const tSis = tag('幼なじみの妹が、打ち明ける', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tSis);
const t3days = tag('お姉ちゃんは死ぬ3日前に、影を見た', { size: 38, w: 1020, bg: '#e24050', sx: 2.25 }); qs.add(t3days);

// ---------- 5段目. 部屋のテレビ（x=340）2022 → 机の上に、無地の表紙の漫画本が積み重なり、25 の札 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#a8885a', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.6, 0.25, -4.8); qs.add(tvb); const desk = box(2.0, 0.08, 1.0, mat('#8a6a4a')); desk.position.set(EX + 2.2, 0.9, -4.4); qs.add(desk);
  for (const s of [-1, 1]) { const l = box(0.08, 0.9, 0.08, mat('#6a4a2a')); l.position.set(EX + 2.2 + s * 0.9, 0.45, -4.4); qs.add(l); } }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.6, 1.25, -4.9); qs.add(TV5);
const BOOKS5 = []; for (let i = 0; i < 7; i++) { const b = box(0.5, 0.09, 0.72, mat(['#e8e0cc', '#d8e0e8', '#e8d8d0'][i % 3])); b.position.set(EX + 2.2 + (i % 2) * 0.03, 0.99 + i * 0.095, -4.4); b.rotation.y = (R() - 0.5) * 0.2; qs.add(b); BOOKS5.push(b); }
const VIEW5 = person(HERO, EX - 1.6, -1.2, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.6, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.SpotLight('#ffe8a0', 0, 5, 0.35, 0.5, 1); SP5.position.set(EX + 2.2, 2.8, -3.6); SP5.target.position.set(EX + 2.2, 1.0, -4.4); qs.add(SP5); qs.add(SP5.target);
const N22 = tag('2022', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N22);
const t2022 = tag('2022年の、日本のアニメ', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2022);
const tManga = tag('原作は漫画、全25話', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tManga);

// ---------- 6段目. 決め手（x=420）。暗い海に浮かぶ小さな島の模型 → 島の上で、大きな時計の針が勢いよく回る ----------
const FX = 420;
{ const sea = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.1, 40), new THREE.MeshStandardMaterial({ color: '#1e5a8a', metalness: 0.3, roughness: 0.3 })); sea.position.set(FX, 0.9, -3); qs.add(sea);
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.9, 40), mat('#3a2e24')); tbl.position.set(FX, 0.42, -3); qs.add(tbl); }
const ISLE6 = new THREE.Group(); { const m = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3a8a4a')); m.scale.set(1.4, 0.6, 1); ISLE6.add(m);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const h = box(0.22, 0.16, 0.2, mat(i % 2 ? '#f0ece0' : '#e0d4c0')); h.position.set(Math.cos(a) * 1.85, 0.08, Math.sin(a) * 1.32); h.rotation.y = -a; ISLE6.add(h); const r = box(0.26, 0.06, 0.24, mat('#4a5a6a')); r.position.set(Math.cos(a) * 1.85, 0.19, Math.sin(a) * 1.32); r.rotation.y = -a; ISLE6.add(r); }
  const lh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.6, 10), mat('#f4f4f4')); lh.position.set(1.95, 0.3, 0.5); ISLE6.add(lh); const lt = box(0.12, 0.1, 0.12, gl('#ffe080')); lt.position.set(1.95, 0.64, 0.5); ISLE6.add(lt);
  const pier = box(0.6, 0.04, 0.16, mat('#8a8070')); pier.position.set(0.4, 0.02, 1.55); pier.rotation.y = 1.4; ISLE6.add(pier); }
ISLE6.position.set(FX, 0.95, -3); qs.add(ISLE6);
const CLOCK6 = new THREE.Group(); { const face = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.06, 40), mat('#f4f0e4')); face.rotation.x = Math.PI / 2; CLOCK6.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 8, 40), mat('#e6b450')); CLOCK6.add(rim);
  for (let i = 0; i < 12; i++) { const tk = box(0.05, 0.16, 0.02, mat('#2a2a2a')); const a = i / 12 * Math.PI * 2; tk.position.set(Math.sin(a) * 0.82, Math.cos(a) * 0.82, 0.04); tk.rotation.z = -a; CLOCK6.add(tk); }
  const hh = box(0.07, 0.5, 0.02, mat('#2a2a2a')); hh.geometry.translate(0, 0.25, 0); hh.position.z = 0.06; CLOCK6.add(hh); CLOCK6.userData.h = hh;
  const mh = box(0.05, 0.75, 0.02, mat('#c83a3a')); mh.geometry.translate(0, 0.37, 0); mh.position.z = 0.07; CLOCK6.add(mh); CLOCK6.userData.m = mh; }
CLOCK6.position.set(FX, 3.0, -3); qs.add(CLOCK6);
const SUN6 = new THREE.PointLight('#ffd890', 2.4, 10); SUN6.position.set(FX + 1, 4, 0); qs.add(SUN6);
const tWaka = tag('舞台は、和歌山の小さな離れ島', { size: 42, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tWaka);
const tTime = tag('時をかける、夏のSFサスペンス', { size: 42, w: 960, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tTime);

// ---------- shots ----------
const ALL = [tNews, tOdd, tBack, tGone, tSummer, tShadow, tSis, t3days, t2022, tManga, tWaka, tTime, Q1, N22];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; SEA.visible = false; }

function shotFuneral(t, quiz = 0) { // 1段目 0〜9：幼なじみの、訃報が届いた。その死には、不審な点がある（0秒目がサムネ）
  base(); lift(0);
  const k = t;
  if (k < 4.4) { S.aim(AX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.4; S.darken(0.5, '#1a1810');
    MOURN1.forEach((p, i) => p.userData.head.rotation.x = 0.35 + Math.sin(k * 0.6 + i) * 0.05);
    HERO1.userData.head.rotation.x = 0.25;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(4.6, 4.2, u), lerp(2.6, 2.4, u), lerp(2.2, 1.4, u), AX - 0.2, 1.1, -4.6, 56);
    pin(Q1, 0.3, 3.4, -0.55); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(VX, -2); qs.background.set('#a8d0f0'); qs.fog.color.set('#a8d0f0'); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
    PAL1B.userData.head.rotation.y = -0.4; PAL1B.position.x = VX + 0.3 - ease(clamp(c / 1.2)) * 0.12; HERO1B.userData.head.rotation.y = 0.2; HERO1B.userData.head.rotation.x = 0.1;
    const v = ease(clamp(c / 4.6)); look(VX + lerp(0.2, 0.1, v), lerp(1.7, 1.65, v), lerp(2.4, 1.8, v), VX, 1.15, -1.8, 52); if (quiz) { pin(Q1, 0.3, 3.4, -0.55); Q1.userData.pop(1); } }
  pin(tNews, 1.05); pin(tOdd, 1.05);
  if (!quiz) { tNews.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tNews.visible = false; tOdd.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotFerry(t) { // 2段目 9〜17：主人公は、2年ぶりに島へ帰った青年。葬儀の翌日、近所の一家が全員消えた
  base(); lift(0);
  if (t < 4.3) { SEA.visible = true; S.aim(BX, -2); qs.background.set('#a8d0f0'); qs.fog.color.set('#a8d0f0'); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
    HERO2.userData.arms.forEach(a => a.rotation.x = -0.5); HERO2.userData.head.rotation.x = -0.05;
    const u = ease(t / 4.3); look(BX + lerp(1.8, 1.6, u), lerp(3.0, 2.9, u), lerp(1.4, 0.6, u), BX - 0.6, 2.4, -12, 56); }
  else { const c = t - 4.3; S.aim(HX, -2); S.hemi.intensity = 0.45; S.key.intensity = 0.2; S.darken(0.9, '#04060e');
    HL2.intensity = 3 + Math.sin(c * 9) * 0.15;
    const v = ease(clamp(c / 3.7)); look(HX + lerp(2.4, 2.0, v), lerp(2.3, 2.1, v), lerp(1.6, 1.0, v), HX - 0.2, 0.8, -2.0, 56); }
  pin(tBack, 1.05); pin(tGone, 1.05);
  tBack.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBack.visible = false; tGone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoad(t) { // 3段目 17〜25：セミの鳴く、夏の小さな島。自分にそっくりな影を見たら、死ぬ
  base(); lift(0); S.aim(CX, -8);
  if (t < 4.3) { qs.background.set('#8ac8f0'); qs.fog.color.set('#8ac8f0'); S.hemi.intensity = 1.3; S.key.intensity = 1.3; SHADOW3.visible = false;
    WALK3.position.z = -8 - t * 0.5; poseWalk(WALK3, t * 5, 0.8); WALK3.rotation.y = Math.PI;
    const u = ease(t / 4.3); look(CX + lerp(1.2, 0.8, u), lerp(2.4, 2.2, u), lerp(2, 0, u), CX - 0.8, 2.6, -24, 58); }
  else { const c = t - 4.3; qs.background.set('#d87a5a'); qs.fog.color.set('#d87a5a'); S.hemi.intensity = 0.6; S.key.intensity = 0.4;
    WALK3.position.z = -9.6; WALK3.rotation.y = 0; WALK3.userData.legs.forEach(l => l.rotation.x = 0); WALK3.userData.arms.forEach(a => a.rotation.x = 0); WALK3.userData.head.rotation.y = 0;
    SHADOW3.visible = c > 0.6; SHADOW3.position.set(CX + 0.3, 0, -6.6); SHADOW3.rotation.y = Math.PI;
    const v = ease(clamp(c / 3.7)); look(CX + lerp(-1.6, -1.4, v), lerp(1.7, 1.65, v), lerp(-12.6, -12.2, v), CX + 0.3, 1.4, -7.4, 56); }
  pin(tSummer, 1.05); pin(tShadow, 1.05);
  tSummer.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSummer.visible = false; tShadow.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSeawall(t) { // 4段目 25〜33：幼なじみの妹が、打ち明ける。お姉ちゃんは死ぬ3日前に、影を見た
  base(); lift(0); S.aim(DX, -2); qs.background.set('#e8906a'); qs.fog.color.set('#e8906a'); S.hemi.intensity = 0.8; S.key.intensity = 0.7;
  if (t < 4.3) { SH4.visible = false; SIS4.userData.head.rotation.x = 0.3; HERO4.userData.head.rotation.y = -0.4;
    const u = ease(t / 4.3); look(DX + lerp(-2.0, -1.7, u), lerp(2.3, 2.2, u), lerp(-6.8, -6.3, u), DX, 1.85, -2.2, 54); }
  else { const c = t - 4.3; SH4.visible = true; SIS4.userData.head.rotation.x = 0.05; SIS4.userData.head.rotation.y = -0.15;
    const v = ease(clamp(c / 3.7)); look(DX + lerp(1.6, 1.5, v), lerp(2.2, 2.15, v), lerp(-6.4, -6.0, v), DX + 0.6, 2.0, -1.6, 48); }
  pin(tSis, 1.05); pin(t3days, 1.05);
  tSis.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSis.visible = false; t3days.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2022年の、日本のアニメ。原作は漫画、全25話
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.55 + Math.sin(t * 1.3) * 0.05, 0.5, 0.55 + Math.sin(t * 3.1) * 0.06);
  N22.position.set(EX - 1.6, 1.3, -4.6); N22.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N22.visible = false;
  SP5.intensity = t > 4.5 ? 28 : 0; BOOKS5.forEach((b, i) => b.visible = t < 4.3 || (t - 4.5) > i * 0.15);
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.2, 0.0, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.4, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(2.0, 2.1, v), lerp(2.3, 2.1, v), lerp(-1.2, -1.8, v), EX + 2.2, 1.6, -4.4, 52); }
  pin(t2022, 1.05); pin(tManga, 1.05);
  t2022.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2022.visible = false; tManga.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：舞台は、和歌山の小さな離れ島。時をかける、夏のSFサスペンス
  base(); lift(0); S.aim(FX, -2); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.85, '#06080e');
  const late = t > 3.4;
  ISLE6.rotation.y = t * 0.1;
  CLOCK6.visible = late; if (late) { const c = t - 3.4; const sp = ease(clamp(c / 0.8)); CLOCK6.userData.m.rotation.z = -(c * 9) * sp; CLOCK6.userData.h.rotation.z = -(c * 0.75) * sp; CLOCK6.scale.setScalar(0.4 + 0.6 * ease(clamp(c / 0.5))); }
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(0.6, 0.4, u), lerp(4.0, 3.7, u), lerp(5.6, 4.8, u), FX, 0.9, -3, 52); }
  else { const c = t - 3.4; const v = ease(clamp(c / 3.6)); look(FX + lerp(0.3, 0.2, v), lerp(2.4, 2.3, v), lerp(3.4, 3.0, v), FX, 2.2, -3, 54); }
  pin(tWaka, 1.05); pin(tTime, 1.05);
  if (!late) tWaka.userData.pop((t - 0.3) / 0.35); else tTime.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（葬儀の場面に戻る）
  shotFuneral(3.6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotFuneral(t, 0) },
  { a: 9, b: 17, f: shotFerry },
  { a: 17, b: 25, f: shotRoad },
  { a: 25, b: 33, f: shotSeawall },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '幼なじみの、<br>訃報が届いた。'],
  [4.6, 9.0, 'その死には、<br>不審な点がある。'],
  [9.2, 13.2, '主人公は、2年ぶりに<br>島へ帰った青年。'],
  [13.2, 17.0, '葬儀の翌日、<br>近所の一家が全員消えた。'],
  [17.2, 21.0, 'セミの鳴く、<br>夏の小さな島。'],
  [21.0, 25.0, '自分にそっくりな影を<br>見たら、死ぬ。'],
  [25.2, 29.0, '幼なじみの妹が、<br>打ち明ける。'],
  [29.0, 33.0, 'お姉ちゃんは死ぬ3日前に、<br>影を見た。'],
  [33.2, 37.4, '2022年の、<br>日本のアニメ。'],
  [37.4, 41.8, '原作は漫画、<br>全25話。'],
  [42.2, 45.6, '舞台は、和歌山の<br>小さな離れ島。'],
  [45.6, 49.0, '時をかける、<br>夏のSFサスペンス。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>サマータイムレンダ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q231', v2: true, answer: 'サマータイムレンダ',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'mystery', seed: 23110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'drone', 0.4], [4.4, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [13.6, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'whoosh'], [21.8, 'drone', 0.5], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [45.6, 'whoosh'], [45.8, 'meter', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'サマータイムレンダ': 'サマータイムレンダ', '幼なじみ': 'おさななじみ', '訃報が届いた': 'ふほうがとどいた', '死には': 'しには', '不審な点': 'ふしんなてん', '主人公': 'しゅじんこう', '2年ぶり': 'にねんぶり', '島へ帰った青年': 'しまへかえったせいねん', '葬儀の翌日': 'そうぎのよくじつ', '近所の一家': 'きんじょのいっか', '全員消えた': 'ぜんいんきえた', 'セミの鳴く': 'セミのなく', '夏の小さな島': 'なつのちいさなしま', '自分': 'じぶん', '影を': 'かげを', '見たら、死ぬ': 'みたら、しぬ', '妹が': 'いもうとが', '打ち明ける': 'うちあける', 'お姉ちゃん': 'おねえちゃん', '死ぬ3日前': 'しぬみっかまえ', '影を見た': 'かげをみた', '2022年': 'にせんにじゅうにねん', '日本のアニメ': 'にほんのアニメ', '原作は漫画': 'げんさくはまんが', '全25話': 'ぜんにじゅうごわ', '舞台': 'ぶたい', '和歌山': 'わかやま', '小さな離れ島': 'ちいさなはなれじま', '時をかける': 'ときをかける', '夏のSFサスペンス': 'なつのエスエフサスペンス', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n幼なじみの、訃報が届いた。その死には、不審な点がある。主人公は、2年ぶりに島へ帰った青年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'Hulu', '日本のアニメ', 'アニメ好き'],
  },
});
applyQuizCards({ answer: 'サマータイム<br>レンダ', info: 'Disney+・Hulu｜日本のアニメ・全25話', answerSize: 124 });
