import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #203 たぶん（曲・YOASOBI・2020年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/07）：
//   ・日本レコード協会のストリーミング認定 ダブル・プラチナ（2億回以上。2023年7月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「たぶん」、トラック・YOASOBI・配信開始 2020-07-20）
//   ・ja.wikipedia.org たぶん (YOASOBIの曲)：YOASOBI の4作目の配信限定シングルとして2020年7月20日にリリース。monogatary.com の「夜遊びコンテストvol.1」で
//     大賞の小説『たぶん』（しなの・著）が原作。映画『たぶん』主題歌。出典のファッションプレスの記事：“別れの朝”を描いたミドルテンポナンバー
//   ・歌の内容（歌詞のページ j-lyric.net/artist/a061652/l0511bf.html を読んで確かめた）：恋人と別れたあと、ひとりで迎える冷えた朝。誰が悪かったのか答えが出ず、
//     戻ってきてほしいと思いながら声にできない
// 物語：曲が描く状況（別れのあとの朝・答えの出ない気持ち）を、自分の言葉で作り直したもの（場面・順番・小物は創作）。
//   歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、重なる言葉が曲名と文法の切れ端だけなのを確かめた）。
//   音源・ジャケット・MV の映像や設定・歌手の見た目は使わない。人は汎用の3D
// 構成（ヒント6段）：1 起きたら、となりが空っぽ・玄関のドアが、静かに閉まった → 2 ゆうべ、ふたりは別れた・ベッドの中で、まだ起き上がれない
//   → 3 棚に並んだまま、おそろいのマグカップ・カーテンのすきまから、冬の光 → 4 どっちのせいか、いくら悩んでもわからない・戻ってきてと、言えないまま
//   → 5 2020年配信、小説から生まれた曲・ストリーミングは、2億回を突破 → 6 決め手：題名は、ひらがな3文字・言い切れないときに、あいまいな返事
const S = quizStage({ bg: '#c8d0dc', floor: '#8a7a68', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(20310);

const HER = { skin: '#f4d6bc', hair: '#3a2a22', shirt: '#e8e4f0', pants: '#8a9ab8', long: true };
const HIM = { skin: '#ecc8a8', hair: '#2a2220', shirt: '#4a5a6a', pants: '#2a2e38' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function mug(c) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.2, 16), mat(c)); g.add(m); const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), mat(c)); h.position.set(0.11, 0, 0); h.rotation.y = 0; g.add(h); return g; }

// 寝室のセット（x=20。1〜4段目で使う）。ベッド・窓とカーテン・棚・玄関へのドア
const AX = 20;
{ const fl = box(8, 0.04, 7, mat('#a08a70')); fl.position.set(AX, 0.03, -2.5); qs.add(fl);
  const wl = box(8, 3.2, 0.2, mat('#d8d4cc')); wl.position.set(AX, 1.6, -6); qs.add(wl);
  for (const s of [-1, 1]) { const w = box(0.2, 3.2, 7, mat('#d0ccc4')); w.position.set(AX + s * 4, 1.6, -2.5); qs.add(w); }
  const ceil = box(8.4, 0.2, 7.4, mat('#e8e4dc')); ceil.position.set(AX, 3.2, -2.5); qs.add(ceil);
  const bed = box(2.2, 0.45, 2.4, mat('#8a6a4a')); bed.position.set(AX - 1.2, 0.25, -4.6); qs.add(bed);
  const mat2 = box(2.1, 0.2, 2.3, mat('#f0ece4')); mat2.position.set(AX - 1.2, 0.56, -4.6); qs.add(mat2);
  const head = box(2.2, 0.9, 0.12, mat('#7a5a3a')); head.position.set(AX - 1.2, 0.7, -5.84); qs.add(head);
  for (const x of [-0.6, 0.5]) { const pl = box(0.75, 0.16, 0.4, mat('#ffffff')); pl.position.set(AX - 1.2 + x, 0.74, -5.5); qs.add(pl); }
  const shelf = box(1.4, 0.06, 0.4, mat('#7a5a3a')); shelf.position.set(AX + 2.2, 1.4, -5.75); qs.add(shelf);
  const door = box(1.0, 2.2, 0.08, mat('#8a6a4a')); door.position.set(AX + 3.9, 1.1, -1.2); door.rotation.y = Math.PI / 2; qs.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#c8b070')); knob.position.set(AX + 3.84, 1.05, -0.85); qs.add(knob); }
const WIN = box(1.6, 1.4, 0.05, gl('#e8f0ff')); WIN.position.set(AX + 0.6, 1.8, -5.88); qs.add(WIN);
const CURT = [-1, 1].map(s => { const c = box(0.75, 1.6, 0.06, mat('#7a8aa8')); c.position.set(AX + 0.6 + s * 0.42, 1.8, -5.8); qs.add(c); return c; });
const BEAM = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 4), gl('#fff4d8', 0.25)); BEAM.position.set(AX + 0.3, 1.4, -4.2); BEAM.rotation.set(-0.9, 0, 0.3); qs.add(BEAM);
const BLANKET = box(2.0, 0.22, 1.7, mat('#9ab0c8')); BLANKET.position.set(AX - 1.2, 0.74, -4.2); qs.add(BLANKET);
const HER1 = person(HER, AX - 1.65, -4.8, 0); HER1.rotation.x = -Math.PI / 2; HER1.position.set(AX - 1.65, 0.8, -3.55);
const HIM1 = person(HIM, AX + 3.0, -1.2, Math.PI / 2);
const MUG_A = mug('#e8a0a0'); MUG_A.position.set(AX + 1.9, 1.53, -5.7); qs.add(MUG_A);
const MUG_B = mug('#a0b8e8'); MUG_B.position.set(AX + 2.4, 1.53, -5.7); qs.add(MUG_B);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.34 }); qs.add(Q1);
const tEmpty = tag('起きたら、となりが空っぽ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tEmpty);
const tDoor = tag('玄関のドアが、静かに閉まった', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tDoor);
const tEnd = tag('ゆうべ、ふたりは別れた', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tEnd);
const tBed = tag('ベッドの中で、まだ起き上がれない', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tBed);
const tMug = tag('棚に並んだまま、おそろいのマグカップ', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tMug);
const tLight = tag('カーテンのすきまから、冬の光', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tLight);
const tWhy = tag('どっちのせいか、いくら悩んでもわからない', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tWhy);
const tBack = tag('戻ってきてと、言えないまま', { size: 42, w: 940, bg: SONG_GREEN, sx: 2.05 }); qs.add(tBack);

// 4段目の回想（x=80）。夕方の台所、ふたりが背中合わせで黙る
const BX = 80;
{ const fl = box(8, 0.04, 7, mat('#a08a70')); fl.position.set(BX, 0.03, -2.5); qs.add(fl);
  const wl = box(8, 3.2, 0.2, mat('#e0c8a8')); wl.position.set(BX, 1.6, -6); qs.add(wl);
  const ct = box(3, 0.9, 0.7, mat('#c8c0b0')); ct.position.set(BX, 0.45, -5.5); qs.add(ct); }
const HER4 = person(HER, BX - 0.45, -3.0, -Math.PI / 2 - 0.2);
const HIM4 = person(HIM, BX + 0.45, -3.0, Math.PI / 2 + 0.2);
const QS4 = [0, 1, 2].map(i => { const q = tag('？', { size: 80, w: 120, h: 120, bg: 'rgba(255,255,255,.9)', color: '#14161c', sx: 0.24 }); qs.add(q); return q; });

// 5段目（x=140）。暗い部屋に、ジャケットのない無地のディスクと音のバー
const CX = 140;
{ const fl = box(8, 0.04, 7, mat('#1a1c24')); fl.position.set(CX, 0.03, -2.5); qs.add(fl); const wl = box(8, 4, 0.2, mat('#14161e')); wl.position.set(CX, 2, -6); qs.add(wl);
  const bk = box(0.5, 0.7, 0.1, mat('#f4ecd8')); bk.position.set(CX - 1.4, 0.5, -2.8); bk.rotation.y = 0.4; qs.add(bk); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(CX, 1.95, -2.6); DISC.scale.setScalar(0.5); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(CX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const LAMP5 = new THREE.PointLight('#c8ffd8', 2.0, 6); LAMP5.position.set(CX, 2.6, -1.2); qs.add(LAMP5);
const N20 = tag('2020', { size: 110, w: 420, h: 170, bg: SONG_GREEN, color: '#ffffff', sx: 0.8 }); qs.add(N20);
const t2020 = tag('2020年配信、小説から生まれた曲', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(t2020);
const tStream = tag('ストリーミングは、2億回を突破', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tStream);

// 6段目（x=200）。3つの箱が並ぶ。ゆらゆら揺れる「？」
const DX = 200;
{ const fl = box(10, 0.04, 8, mat('#20242e')); fl.position.set(DX, 0.03, -3); qs.add(fl); }
const BOX6 = [0, 1, 2].map(i => { const b = tag('？', { size: 90, w: 160, h: 160, bg: '#ffffff', color: SONG_GREEN, sx: 0.34 }); qs.add(b); return b; });
const HIRA6 = tag('ひらがな', { size: 56, w: 360, h: 120, bg: SONG_GREEN, color: '#ffffff', sx: 0.6 }); qs.add(HIRA6);
const tThree = tag('題名は、ひらがな3文字', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tThree);
const tMaybe = tag('言い切れないときに、あいまいな返事', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tMaybe);

// ---------- shots ----------
const ALL = [tEmpty, tDoor, tEnd, tBed, tMug, tLight, tWhy, tBack, t2020, tStream, tThree, tMaybe, Q1, N20, HIRA6, ...QS4, ...BOX6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = false; LAMP5.intensity = 0; HIM1.visible = false; }

function shotWake(t, quiz = 0) { // 1段目 0〜9：起きたら、となりが空っぽ。玄関のドアが、静かに閉まった（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#8090b0');
  const k = quiz ? 3.0 : t;
  HER1.userData.head.rotation.y = k > 1.2 ? 0.5 : 0;
  if (k < 4.8) { const u = ease(clamp(k / 4.8)); look(AX + lerp(-0.2, -0.1, u), lerp(2.2, 2.0, u), lerp(-2.4, -2.9, u), AX - 1.0, 0.75, -5.0, 56); }
  else { const v = clamp((k - 4.8) / 4.2); HIM1.visible = v < 0.5; HIM1.position.set(AX + lerp(3.0, 3.6, v * 2), 0, -1.0); poseWalk(HIM1, k * 6, 0.6);
    look(AX - 1.0, 1.4, -3.6, AX + 3.2, 1.2, -1.1, 56); }
  Q1.position.set(AX - 0.65, 1.25, -5.3); if (k < 4.8) Q1.userData.pop(1); else Q1.visible = false;
  pin(tEmpty, 1.05); pin(tDoor, 1.05);
  if (!quiz) { tEmpty.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tEmpty.visible = false; tDoor.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotBed(t) { // 2段目 9〜17：ゆうべ、ふたりは別れた。ベッドの中で、まだ起き上がれない
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#8090b0');
  const late = t > 4.3;
  HER1.userData.head.rotation.y = late ? -0.3 : 0.4; HER1.userData.arms[1].rotation.x = late ? -2.6 : 0;
  if (!late) { const u = ease(t / 4.3); look(AX + lerp(1.2, 0.8, u), lerp(2.6, 2.5, u), lerp(-1.6, -2.2, u), AX - 1.2, 0.8, -4.6, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX - 1.6, lerp(2.1, 1.9, v), lerp(-3.2, -3.6, v), AX - 1.6, 0.8, -5.5, 56); }
  pin(tEnd, 1.05); pin(tBed, 1.05);
  tEnd.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tEnd.visible = false; tBed.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotShelf(t) { // 3段目 17〜25：棚に並んだまま、おそろいのマグカップ。カーテンのすきまから、冬の光
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); look(AX + lerp(2.0, 2.2, u), lerp(1.8, 1.75, u), lerp(-4.4, -4.7, u), AX + 2.15, 1.55, -5.7, 50); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); CURT[0].position.x = AX + 0.6 - 0.42 - v * 0.05; CURT[1].position.x = AX + 0.6 + 0.42 + v * 0.05;
    look(AX + lerp(0.2, 0.4, v), lerp(1.5, 1.6, v), lerp(-2.6, -3.2, v), AX + 0.6, 1.8, -5.9, 56); }
  BEAM.material.opacity = late ? 0.35 : 0.2;
  pin(tMug, 1.05); pin(tLight, 1.05);
  tMug.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMug.visible = false; tLight.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWhy(t) { // 4段目 25〜33：どっちのせいか、いくら悩んでもわからない。戻ってきてと、言えないまま
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(BX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.darken(0.35, '#f0a070');
    QS4.forEach((q, i) => { q.position.set(BX - 0.6 + i * 0.6, 2.25 + Math.sin(t * 2 + i) * 0.06, -3.0); q.userData.pop((t - 0.8 - i * 0.3) / 0.3); });
    const u = ease(t / 4.3); look(BX + lerp(-0.2, 0.2, u), 1.7, lerp(0.6, 0.0, u), BX, 1.5, -3.0, 56); }
  else { S.aim(AX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#8090b0'); HER1.userData.head.rotation.y = 0.6; HER1.userData.arms[0].rotation.x = -1.4;
    const v = ease(clamp((t - 4.3) / 3.7)); look(AX - 0.4, lerp(1.6, 1.5, v), lerp(-3.6, -3.9, v), AX - 1.6, 0.85, -5.5, 54); }
  pin(tWhy, 1.05); pin(tBack, 1.05);
  tWhy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWhy.visible = false; tBack.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRecord(t) { // 5段目 33〜42：2020年配信、小説から生まれた曲。ストリーミングは、2億回を突破
  base(); S.aim(CX, -3); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.7, '#06080a'); LAMP5.intensity = 2.0;
  const late = t > 4.3;
  DISC.rotation.z = t * 1.4; BARS.userData.update(t);
  N20.position.set(CX, 1.2, -1.3); N20.userData.pop((t - 0.9) / 0.3); if (late) N20.visible = false;
  const u = ease(t / 9); look(CX + lerp(-0.5, 0.5, u), lerp(1.9, 1.8, u), lerp(1.0, 0.6, u), CX, 1.6, -2.4, 58);
  pin(t2020, 1.05); pin(tStream, 1.05);
  t2020.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2020.visible = false; tStream.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）：題名は、ひらがな3文字。言い切れないときに、あいまいな返事
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.6, '#0a0c14');
  const late = t > 3.4;
  BOX6.forEach((b, i) => { b.position.set(DX - 0.5 + i * 0.5, 1.6 + (late ? Math.sin(t * 2.4 + i) * 0.05 : 0), -3.0); b.userData.pop((t - 0.4 - i * 0.25) / 0.25); b.material.rotation = late ? Math.sin(t * 2 + i) * 0.12 : 0; });
  HIRA6.position.set(DX, 2.15, -3.0); HIRA6.userData.pop((t - 1.4) / 0.3);
  const u = ease(t / 7); look(DX + lerp(-0.2, 0.2, u), 1.8, lerp(-0.2, -0.6, u), DX, 1.75, -3.0, 54);
  pin(tThree, 1.05); pin(tMaybe, 1.05);
  if (!late) tThree.userData.pop((t - 0.3) / 0.35); else tMaybe.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（寝室に戻る）
  shotWake(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotWake(t, 0) },
  { a: 9, b: 17, f: shotBed },
  { a: 17, b: 25, f: shotShelf },
  { a: 25, b: 33, f: shotWhy },
  { a: 33, b: 42, f: shotRecord },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '起きたら、<br>となりが空っぽ。'],
  [5.0, 9.0, '玄関のドアが、<br>静かに閉まった。'],
  [9.2, 13.2, 'ゆうべ、<br>ふたりは別れた。'],
  [13.2, 17.0, 'ベッドの中で、<br>まだ起き上がれない。'],
  [17.2, 21.0, '棚に並んだまま、<br>おそろいのマグカップ。'],
  [21.0, 25.0, 'カーテンのすきまから、<br>冬の光。'],
  [25.2, 29.0, 'どっちのせいか、<br>いくら悩んでもわからない。'],
  [29.0, 33.0, '戻ってきてと、<br>言えないまま。'],
  [33.2, 37.4, '2020年配信、<br>小説から生まれた曲。'],
  [37.4, 41.8, 'ストリーミングは、<br>2億回を突破。'],
  [42.2, 45.6, '題名は、<br>ひらがな3文字。'],
  [45.6, 49.0, '言い切れないときに、<br>あいまいな返事。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、YOASOBIの、<br>たぶん。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q203', v2: true, answer: 'たぶん', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 20310,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'YOASOBI': 'ヨアソビ', '起きたら': 'おきたら', 'となりが空っぽ': 'となりがからっぽ', '玄関のドア': 'げんかんのドア', '静かに閉まった': 'しずかにしまった', 'ゆうべ': 'ゆうべ', 'ふたりは別れた': 'ふたりはわかれた', 'ベッドの中': 'ベッドのなか', '起き上がれない': 'おきあがれない', '棚に並んだまま': 'たなにならんだまま', 'おそろいのマグカップ': 'おそろいのマグカップ', 'カーテンのすきま': 'カーテンのすきま', '冬の光': 'ふゆのひかり', 'どっちのせい': 'どっちのせい', 'いくら悩んでもわからない': 'いくらなやんでもわからない', '戻ってきて': 'もどってきて', '言えないまま': 'いえないまま', '2020年配信': 'にせんにじゅうねんはいしん', '小説から生まれた曲': 'しょうせつからうまれたきょく', 'ストリーミング': 'ストリーミング', '2億回を突破': 'におくかいをとっぱ', '題名': 'だいめい', 'ひらがな3文字': 'ひらがなさんもじ', '言い切れない': 'いいきれない', 'あいまいな返事': 'あいまいなへんじ', '曲': 'きょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n起きたら、となりが空っぽ。玄関のドアが、静かに閉まった。ゆうべ、ふたりは別れた。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '失恋ソング'],
  },
});
applyQuizCards({ answer: 'たぶん', info: 'YOASOBI｜2020年', answerSize: 130, kind: '曲' });
