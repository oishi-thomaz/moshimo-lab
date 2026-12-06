import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #196 ホットスポット（ドラマ・日本・2025年。Netflix・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/hotsutosupotsuto（定額：Hulu・Netflix）で2026/12/06確認。
//   Filmarks 4.2・レビュー44,738件 filmarks.com/dramas/15835/21429）
// 確かめた事実（2026/12/06）：
//   ・Filmarks filmarks.com/dramas/15835/21429 ：山梨県、富士山の麓ののどかな町で暮らす41歳の清美。地元のビジネスホテルで働き、娘を女手一つで育てる
//     シングルマザー。毎朝娘のお弁当を作って出勤し、同僚とフロント業務をこなす。先輩の高橋は影が薄い。数か月に一度、地元の幼馴染とご飯を食べながら
//     近況報告。仕事帰りに自転車で交通事故に遭いそうになり、地球外生命体に命を救われる。絶対に他言できない秘密を、我慢できずに幼馴染に話してしまう。
//     宇宙人と一緒に地元の平和を守る、地元系エイリアン・ヒューマン・コメディー
//   ・ja.wikipedia.org ホットスポット (テレビドラマ) ：2025年1月12日〜3月16日 日本テレビ系 日曜ドラマ。脚本 バカリズム、主演 市川実日子。
//     自転車での帰宅中、先輩の高橋に自転車ごと宙に抱きかかえられて救われる。高橋は「私は宇宙人」と明かす。Filmarks Awards 2025 TVドラマ部門 最優秀賞
// 構成（ヒント6段）：1 仕事帰りの自転車で、事故にあいそうに・その瞬間、自転車ごと宙に浮いた → 2 主人公は、娘を育てるシングルマザー・地元のホテルのフロントで働く
//   → 3 山に囲まれた、のどかな町・幼なじみと集まって、近況報告 → 4 影の薄い先輩に、とんでもない秘密・内緒の約束…なのに、友だちに話しちゃう
//   → 5 2025年の、日本のドラマ・脚本は、人気のお笑い芸人 → 6 決め手：先輩の正体は、宇宙人・地元の平和を、こっそり守る
// 結末・宇宙人の目的や能力の中身は言わない。人物・ホテル・町の名前は出さない（大きな山の形は5段目まで出さない）。俳優の顔・ポスター・ロゴ・
//   有名な場面の構図は使わない。人と自転車と車は汎用の3D、看板は文字なし
const S = quizStage({ bg: '#1c2434', floor: '#2a3040', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(19610);

const KIYO = { skin: '#f4d3b5', hair: '#3a2a20', shirt: '#7a9ab8', pants: '#3a3e4a', long: true };
const SENPAI = { skin: '#e8c4a4', hair: '#2a2420', shirt: '#2a3a5a', pants: '#2a2e3a' };
const DAUGHTER = { skin: '#f4d3b5', hair: '#2a2020', shirt: '#e8e4dc', pants: '#2a3a5a', long: true, skirt: true, scale: 0.85 };
const F1 = { skin: '#f1c9a5', hair: '#5a3a28', shirt: '#d87a6a', pants: '#3a3a44', long: true };
const F2 = { skin: '#f4d3b5', hair: '#1a1a1e', shirt: '#8ab87a', pants: '#4a3e3a' };
const UNI = '#2a3a5a';
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function glasses(p) { const g = new THREE.Group(); for (const s of [-1, 1]) { const f = box(0.12, 0.08, 0.02, mat('#141414')); f.position.set(s * 0.085, 0.27, 0.2); g.add(f); const l = box(0.09, 0.05, 0.01, gl('#cfe0f0', 0.7)); l.position.set(s * 0.085, 0.27, 0.212); g.add(l); } const b = box(0.06, 0.02, 0.02, mat('#141414')); b.position.set(0, 0.28, 0.2); g.add(b); p.userData.head.add(g); return g; }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function bike(c = '#c8d0d8') { // ママチャリ（前は +x）
  const g = new THREE.Group(); const fm = mat(c);
  for (const x of [-0.55, 0.55]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 24), mat('#1a1a1e')); w.position.set(x, 0.35, 0); g.add(w); const h = box(0.06, 0.06, 0.06, mat('#8a8a90')); h.position.set(x, 0.35, 0); g.add(h); }
  const f1 = box(1.0, 0.05, 0.05, fm); f1.position.set(0, 0.42, 0); f1.rotation.z = 0.25; g.add(f1);
  const f2 = box(0.05, 0.55, 0.05, fm); f2.position.set(-0.2, 0.62, 0); g.add(f2);
  const seat = box(0.24, 0.06, 0.14, mat('#2a2a2e')); seat.position.set(-0.2, 0.92, 0); g.add(seat);
  const st = box(0.05, 0.62, 0.05, fm); st.position.set(0.5, 0.68, 0); g.add(st);
  const hb = box(0.06, 0.05, 0.6, mat('#8a8a90')); hb.position.set(0.48, 1.0, 0); g.add(hb);
  const bk = box(0.3, 0.22, 0.34, mat('#9a9aa0')); bk.position.set(0.7, 0.82, 0); g.add(bk);
  const lt = box(0.04, 0.08, 0.08, gl('#fff6d0')); lt.position.set(0.86, 0.72, 0); g.add(lt);
  return g; }
function car(c) { const g = new THREE.Group(); const b = box(2.6, 0.7, 1.3, new THREE.MeshStandardMaterial({ color: c, metalness: 0.4, roughness: 0.4 })); b.position.y = 0.55; g.add(b);
  const cab = box(1.4, 0.5, 1.2, mat('#2a3040')); cab.position.set(-0.2, 1.1, 0); g.add(cab);
  for (const x of [-0.85, 0.85]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 14), mat('#141416')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.28, s * 0.62); g.add(w); }
  for (const s of [-1, 1]) { const hl = box(0.04, 0.14, 0.28, gl('#fffbe8')); hl.position.set(1.31, 0.6, s * 0.4); g.add(hl); }
  return g; }

// ---------- 1段目. 夕暮れの田舎道（x=20）。自転車をこぐ女性の横から、車のライトが迫る → 自転車ごと、ふわっと宙に浮く ----------
const AX = 20;
{ const rd = box(40, 0.04, 6, mat('#3a3e48')); rd.position.set(AX, 0.03, -3); qs.add(rd);
  const cr = box(6, 0.045, 30, mat('#3a3e48')); cr.position.set(AX + 6, 0.035, -8); qs.add(cr);
  for (let i = 0; i < 10; i++) { const d = box(1.2, 0.02, 0.12, gl('#e8e8e8')); d.position.set(AX - 18 + i * 4, 0.06, -3); qs.add(d); }
  for (let i = 0; i < 8; i++) { const f = box(4, 0.3, 4, mat(i % 2 ? '#4a6a3a' : '#5a7a40')); f.position.set(AX - 16 + i * 4.4, 0.15, -10); qs.add(f); }
  for (let i = 0; i < 5; i++) { const p = box(0.14, 5, 0.14, mat('#5a4a3a')); p.position.set(AX - 12 + i * 6, 2.5, -6.2); qs.add(p); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 50), new THREE.MeshBasicMaterial({ color: '#3a3050', fog: false })); sky.position.set(AX, 14, -70); qs.add(sky); }
const BIKE1 = new THREE.Group(); qs.add(BIKE1);
const BK1 = bike(); BIKE1.add(BK1);
const KIYO1 = makePerson({ ...KIYO, shirt: '#c8b8a0' }); KIYO1.position.set(-0.2, 0.1, 0); KIYO1.rotation.y = Math.PI / 2; KIYO1.userData.legs.forEach((l, i) => l.rotation.x = -1.1 + i * 0.4); KIYO1.userData.arms.forEach(a => a.rotation.x = -1.2); BIKE1.add(KIYO1);
const CAR1 = car('#e8e8ec'); CAR1.rotation.y = -Math.PI / 2; qs.add(CAR1);
const BEAM1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 6, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#fff8d8', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })); qs.add(BEAM1);
const SEN1 = person({ ...SENPAI, shirt: UNI }, AX, -3, 0); glasses(SEN1); SEN1.visible = false;
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tBike = tag('仕事帰りの自転車で、事故にあいそうに', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tBike);
const tFloat = tag('その瞬間、自転車ごと宙に浮いた', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tFloat);

// ---------- 2段目. 朝の台所（x=80）。娘のお弁当を詰める母 → ビジネスホテルのフロントに、制服の3人 ----------
const BX = 80;
{ const fl = box(10, 0.04, 8, mat('#c8b090')); fl.position.set(BX, 0.03, -2.5); qs.add(fl); const wl = box(10, 4, 0.2, mat('#e8e0d0')); wl.position.set(BX, 2, -6.4); qs.add(wl);
  const ct = box(3.2, 0.9, 0.7, mat('#8a6a4a')); ct.position.set(BX, 0.45, -3.9); qs.add(ct); const top = box(3.3, 0.05, 0.8, mat('#e8e4dc')); top.position.set(BX, 0.92, -3.9); qs.add(top);
  const win = box(1.6, 1.0, 0.05, gl('#cfe4f4')); win.position.set(BX + 0.6, 2.2, -6.28); qs.add(win);
  const tb = box(1.4, 0.06, 1.0, mat('#b89060')); tb.position.set(BX - 2.6, 0.75, -4.8); qs.add(tb); for (const s of [-1, 1]) { const lg = box(0.08, 0.72, 0.08, mat('#8a6a4a')); lg.position.set(BX - 2.6 + s * 0.6, 0.36, -4.8); qs.add(lg); } }
const BENTO2 = new THREE.Group(); { const b = box(0.5, 0.12, 0.34, mat('#c83a3a')); BENTO2.add(b); const rice = box(0.22, 0.02, 0.3, mat('#f8f8f0')); rice.position.set(-0.12, 0.07, 0); BENTO2.add(rice);
  const ume = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat('#c82a3a')); ume.position.set(-0.12, 0.09, 0); BENTO2.add(ume);
  for (let i = 0; i < 3; i++) { const o = box(0.08, 0.05, 0.08, mat(['#f0c040', '#5aa04a', '#a0603a'][i])); o.position.set(0.06 + (i % 2) * 0.1, 0.08, -0.08 + i * 0.08); BENTO2.add(o); } }
BENTO2.position.set(BX, 1.0, -3.8); qs.add(BENTO2);
const KIYO2 = person({ ...KIYO, shirt: '#c8b8a0' }, BX, -4.6, 0); KIYO2.userData.arms.forEach(a => a.rotation.x = -0.9);
const GIRL2 = person(DAUGHTER, BX - 3.1, -4.8, Math.PI / 2); sit(GIRL2, -0.3);
const FRONT2 = new THREE.Group(); FRONT2.position.set(BX + 40, 0, 0); qs.add(FRONT2);
{ const fl = box(12, 0.04, 9, mat('#d8d0c0')); fl.position.set(0, 0.03, -2.5); FRONT2.add(fl); const wl = box(12, 4, 0.2, mat('#b8c0c8')); wl.position.set(0, 2, -6.6); FRONT2.add(wl);
  const desk = box(5, 1.05, 0.8, mat('#6a5040')); desk.position.set(0, 0.53, -3.0); FRONT2.add(desk); const top = box(5.1, 0.05, 0.9, mat('#e8e4dc')); top.position.set(0, 1.08, -3.0); FRONT2.add(top);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e6b450')); bell.position.set(0.9, 1.1, -2.8); FRONT2.add(bell);
  for (let i = 0; i < 12; i++) { const k = box(0.16, 0.22, 0.04, mat('#e6b450')); k.position.set(-1.8 + (i % 6) * 0.3, 2.0 + Math.floor(i / 6) * 0.4, -6.46); FRONT2.add(k); }
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), mat('#f4f4f4')); clock.position.set(1.8, 2.8, -6.48); FRONT2.add(clock); }
const STAFF2 = [[KIYO, -0.9], [F1, 0.3], [{ ...F2, long: true }, 1.4]].map(([o, x]) => { const p = makePerson({ ...o, shirt: UNI }); p.position.set(x, 0, -4.0); FRONT2.add(p); const sc = box(0.3, 0.1, 0.05, mat('#e6b450')); sc.position.set(0, 1.42, 0.15); p.add(sc); return p; });
const tMom = tag('主人公は、娘を育てるシングルマザー', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tMom);
const tHotel = tag('地元のホテルのフロントで働く', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tHotel);

// ---------- 3段目. 山に囲まれた、のどかな町（x=140）→ ファミレスのテーブルで、幼なじみ3人がおしゃべり ----------
const CX = 140;
{ const fl = box(120, 0.04, 80, mat('#5a7a48')); fl.position.set(CX, 0.02, -30); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(200, 70), new THREE.MeshBasicMaterial({ color: '#8ab8e0', fog: false })); sky.position.set(CX, 20, -100); qs.add(sky);
  for (let i = 0; i < 7; i++) { const h = 10 + R() * 8; const m = new THREE.Mesh(new THREE.ConeGeometry(14 + R() * 6, h, 7), mat(['#3a5a3a', '#4a6a44', '#365436'][i % 3])); m.position.set(CX - 48 + i * 16, h / 2 - 1, -80 - R() * 8); qs.add(m); }
  for (let i = 0; i < 14; i++) { const x = CX - 22 + (i % 7) * 6.5 + R() * 2, z = -22 - Math.floor(i / 7) * 9 - R() * 3; const h = box(3, 2.4, 3, mat(['#e8e0d0', '#d8c8b0', '#c8c8c8'][i % 3])); h.position.set(x, 1.2, z); qs.add(h);
    const r = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.2, 4), mat(['#6a3a2a', '#3a4a6a', '#5a5a5a'][i % 3])); r.rotation.y = Math.PI / 4; r.position.set(x, 3.0, z); qs.add(r); }
  for (let i = 0; i < 10; i++) { const tr = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), mat('#3a6a34')); tr.position.set(CX - 26 + i * 6, 1.4, -14 - R() * 4); qs.add(tr); } }
const FAM3 = new THREE.Group(); FAM3.position.set(CX + 40, 0, 0); qs.add(FAM3);
{ const fl = box(10, 0.04, 8, mat('#c8a878')); fl.position.set(0, 0.03, -2.5); FAM3.add(fl); const wl = box(10, 4, 0.2, mat('#e8d8b8')); wl.position.set(0, 2, -6.4); FAM3.add(wl);
  const win = box(5, 1.8, 0.05, gl('#a8d0f0')); win.position.set(0, 2.2, -6.28); FAM3.add(win);
  const tb = box(1.8, 0.08, 1.0, mat('#e8e4dc')); tb.position.set(0, 0.78, -3.6); FAM3.add(tb); const lg = box(0.12, 0.74, 0.12, mat('#8a8a90')); lg.position.set(0, 0.38, -3.6); FAM3.add(lg);
  for (const z of [-4.5, -2.7]) { const sf = box(2.0, 0.5, 0.6, mat('#b83a3a')); sf.position.set(0, 0.35, z); FAM3.add(sf); const bk = box(2.0, 0.8, 0.2, mat('#b83a3a')); bk.position.set(0, 0.9, z + (z < -3.6 ? -0.35 : 0.35)); FAM3.add(bk); }
  for (let i = 0; i < 3; i++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 10), gl('#d8a84a', 0.85)); g.position.set(-0.6 + i * 0.6, 0.9, -3.6 + (i % 2 ? 0.25 : -0.25)); FAM3.add(g); }
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 18), mat('#f8f8f8')); pl.position.set(0.1, 0.83, -3.6); FAM3.add(pl);
  const fd = box(0.24, 0.06, 0.14, mat('#e0903a')); fd.position.set(0.1, 0.87, -3.6); FAM3.add(fd); }
const FR3 = [[KIYO, -0.5, -4.4, 0], [F1, 0.5, -4.4, 0], [F2, 0.0, -2.8, Math.PI]].map(([o, x, z, ry]) => { const p = makePerson(o); p.position.set(x, -0.38, z); p.rotation.y = ry; p.userData.legs.forEach(l => l.rotation.x = -1.5); FAM3.add(p); return p; });
const tTown = tag('山に囲まれた、のどかな町', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tTown);
const tFriends = tag('幼なじみと集まって、近況報告', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tFriends);

// ---------- 4段目. ホテルの事務所（x=200）。眼鏡の地味な先輩の頭上に「？」→ ファミレスで「ここだけの話」と顔を寄せる3人 ----------
const DX = 200;
{ const fl = box(10, 0.04, 8, mat('#a8a49a')); fl.position.set(DX, 0.03, -2.5); qs.add(fl); const wl = box(10, 4, 0.2, mat('#c8ccd0')); wl.position.set(DX, 2, -6.4); qs.add(wl);
  for (let i = 0; i < 2; i++) { const d = box(1.6, 0.06, 0.8, mat('#e8e4dc')); d.position.set(DX - 2 + i * 3.6, 0.75, -4.6); qs.add(d); const pc = box(0.5, 0.36, 0.04, mat('#2a2a2e')); pc.position.set(DX - 2 + i * 3.6, 1.0, -4.8); qs.add(pc); }
  const cab = box(1.2, 1.8, 0.5, mat('#8a9098')); cab.position.set(DX + 3.8, 0.9, -5.9); qs.add(cab);
  const cal = box(0.7, 0.9, 0.02, mat('#f4f4f4')); cal.position.set(DX - 3.2, 2.4, -6.28); qs.add(cal); }
const SEN4 = person({ ...SENPAI, shirt: UNI }, DX, -3.4, 0); glasses(SEN4);
const Q4 = tag('？', { size: 100, w: 140, h: 140, bg: '#4a6ab8', sx: 0.42 }); qs.add(Q4);
const FAM4 = new THREE.Group(); FAM4.position.set(DX + 40, 0, 0); qs.add(FAM4);
{ const fl = box(10, 0.04, 8, mat('#c8a878')); fl.position.set(0, 0.03, -2.5); FAM4.add(fl); const wl = box(10, 4, 0.2, mat('#e8d8b8')); wl.position.set(0, 2, -6.4); FAM4.add(wl);
  const tb = box(1.8, 0.08, 1.0, mat('#e8e4dc')); tb.position.set(0, 0.78, -3.6); FAM4.add(tb); const lg = box(0.12, 0.74, 0.12, mat('#8a8a90')); lg.position.set(0, 0.38, -3.6); FAM4.add(lg);
  for (const z of [-4.5, -2.7]) { const sf = box(2.0, 0.5, 0.6, mat('#b83a3a')); sf.position.set(0, 0.35, z); FAM4.add(sf); } }
const FR4 = [[KIYO, -0.4, -4.3, 0], [F1, 0.45, -4.3, 0], [F2, 0.0, -2.9, Math.PI]].map(([o, x, z, ry]) => { const p = makePerson(o); p.position.set(x, -0.38, z); p.rotation.y = ry; p.userData.legs.forEach(l => l.rotation.x = -1.5); FAM4.add(p); return p; });
const tSecret = tag('影の薄い先輩に、とんでもない秘密', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSecret);
const tTell = tag('内緒の約束…なのに、友だちに話しちゃう', { size: 34, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tTell);

// ---------- 5段目. 夕焼けの湖畔（x=260）。雪をかぶった大きな山と、金色の年号 ----------
const EX = 260;
{ const fl = box(80, 0.04, 40, mat('#4a6a3a')); fl.position.set(EX, 0.03, -10); qs.add(fl);
  const lake = box(60, 0.05, 20, gl('#4a6a9a')); lake.position.set(EX, 0.05, -30); qs.add(lake);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(200, 150), new THREE.MeshBasicMaterial({ color: '#f0a070', fog: false })); sky.position.set(EX, 20, -86); qs.add(sky);
  const mt = new THREE.Mesh(new THREE.ConeGeometry(40, 26, 32), mat('#4a5a7a')); mt.position.set(EX, 12, -80); qs.add(mt);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(14.2, 9.2, 32), mat('#f4f4f8')); cap.position.set(EX, 20.4, -79.6); qs.add(cap);
  for (let i = 0; i < 8; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.6, 7), mat('#2a4a2a')); tr.position.set(EX - 12 + i * 3.2 + R(), 1.3, -14 - R() * 3); qs.add(tr); } }
const N25 = tag('2025', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 4.2 }); qs.add(N25);
const t2025 = tag('2025年の、日本のドラマ', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2025);
const tWriter = tag('脚本は、人気のお笑い芸人', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tWriter);

// ---------- 6段目. 夜の町はずれ（x=320）。地味な先輩の目が光り、手のひらから光の輪 → 夜空を見上げる先輩と、町の明かり ----------
const FX = 320;
{ const fl = box(40, 0.04, 30, mat('#2a3428')); fl.position.set(FX, 0.03, -10); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(160, 70), new THREE.MeshBasicMaterial({ color: '#101834', fog: false })); sky.position.set(FX, 20, -90); qs.add(sky);
  for (let i = 0; i < 60; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.08, 4, 3), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); st.position.set(FX - 50 + R() * 100, 8 + R() * 30, -88); qs.add(st); }
  for (let i = 0; i < 30; i++) { const l = box(0.3, 0.2, 0.1, gl(R() < 0.6 ? '#ffd890' : '#a8c8ff')); l.position.set(FX - 24 + R() * 48, 0.4 + R() * 1.5, -30 - R() * 10); qs.add(l); }
  const lp = box(0.1, 3.6, 0.1, mat('#3a3a40')); lp.position.set(FX - 2, 1.8, -4); qs.add(lp); const lb = box(0.4, 0.1, 0.3, gl('#fff0c8')); lb.position.set(FX - 1.8, 3.6, -4); qs.add(lb); }
const SEN6 = person({ ...SENPAI, shirt: UNI }, FX, -3, 0); glasses(SEN6);
const EYES6 = [-1, 1].map(s => { const e = box(0.1, 0.05, 0.02, gl('#7affe0')); e.position.set(s * 0.085, 0.27, 0.225); SEN6.userData.head.add(e); return e; });
const RINGS6 = [0, 1, 2].map(i => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 30), gl('#7affe0', 0.8)); r.rotation.x = Math.PI / 2; qs.add(r); return r; });
const GLOW6 = new THREE.PointLight('#7affe0', 0, 6); qs.add(GLOW6);
const tAlien = tag('先輩の正体は、宇宙人！？', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tAlien);
const tPeace = tag('地元の平和を、こっそり守る', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tPeace);

// ---------- shots ----------
const ALL = [tBike, tFloat, tMom, tHotel, tTown, tFriends, tSecret, tTell, t2025, tWriter, tAlien, tPeace, Q1, Q4, N25];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotBike(t, quiz = 0) { // 1段目 0〜9：仕事帰りの自転車で、事故にあいそうに。その瞬間、自転車ごと宙に浮いた（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.35, '#1a1020');
  const k = quiz ? 3.6 : t;
  const ride = clamp(k / 4.4); BIKE1.position.set(AX - 1.4 + ride * 1.4, 0, -3); BIKE1.rotation.y = 0;
  const up = ease(clamp((k - 4.6) / 1.2));
  CAR1.position.set(AX + 6, 0, lerp(-14, -5.2, clamp(k / 4.6)) + clamp((k - 4.6) / 3) * 0.6); BEAM1.position.set(CAR1.position.x, 0.7, CAR1.position.z + 3.6); BEAM1.rotation.set(-Math.PI / 2, 0, 0); BEAM1.visible = false;
  CAR1.position.x = AX + 1.6; BEAM1.position.x = AX + 1.6;
  SEN1.visible = up > 0; BIKE1.position.y = up * 2.0; BIKE1.rotation.z = up * 0.12;
  SEN1.position.set(AX + 0.1, up * 1.0, -2.3); SEN1.rotation.y = Math.PI; SEN1.userData.arms.forEach(a => a.rotation.x = -2.9);
  KIYO1.userData.head.rotation.y = up > 0 ? 0.6 : -0.7 + ride * 0.2; KIYO1.userData.arms.forEach(a => a.rotation.x = up > 0 ? -2.6 : -1.2);
  if (quiz) look(AX - 1.0, 1.7, 3.4, AX + 0.6, 1.1, -3.6, 58);
  else if (k < 4.6) { const u = ease(k / 4.6); look(AX + lerp(-2.0, -1.0, u), lerp(1.7, 1.7, u), lerp(3.4, 3.4, u), AX + lerp(-0.6, 0.6, u), 1.1, -3.6, 58); }
  else { const v = ease(clamp((k - 4.6) / 4.4)); look(AX + lerp(3.0, 3.4, v), lerp(1.6, 1.4, v), lerp(4.2, 5.0, v), AX + 0.2, 1.9, -3, 60); }
  Q1.position.set(BIKE1.position.x + 0.2, 2.35, -3); if (quiz || k < 4.6) Q1.userData.pop(1); else Q1.visible = false;
  pin(tBike, 1.05); pin(tFloat, 1.05);
  if (!quiz) { tBike.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tBike.visible = false; tFloat.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotMorning(t) { // 2段目 9〜17：主人公は、娘を育てるシングルマザー。地元のホテルのフロントで働く
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(BX, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.2; const u = ease(t / 4.3);
    KIYO2.userData.arms.forEach((a, i) => a.rotation.x = -0.9 + Math.sin(t * 5 + i) * 0.12); GIRL2.userData.head.rotation.y = -0.4;
    look(BX + lerp(0.2, -0.4, u), lerp(2.1, 2.0, u), lerp(0.4, -0.4, u), BX - 0.8, 1.1, -4.3, 58); }
  else { S.aim(BX + 40, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.1; const v = ease(clamp((t - 4.3) / 3.7));
    STAFF2.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 1.5 + i) * 0.15; p.userData.arms[0].rotation.x = -0.4; });
    STAFF2[0].userData.arms[1].rotation.x = t > 6 ? -1.0 : -0.3;
    look(BX + 40 + lerp(-0.6, -0.3, v), lerp(1.9, 1.8, v), lerp(1.6, 0.8, v), BX + 40 + 0.2, 1.3, -3.8, 58); }
  pin(tMom, 1.05); pin(tHotel, 1.05);
  tMom.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMom.visible = false; tHotel.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTown(t) { // 3段目 17〜25：山に囲まれた、のどかな町。幼なじみと集まって、近況報告
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(CX, -25); S.hemi.intensity = 1.2; S.key.intensity = 1.2; const u = ease(t / 4.3); look(CX + lerp(-6, 2, u), lerp(10, 9, u), lerp(8, 4, u), CX, 5, -60, 60); }
  else { S.aim(CX + 40, -3); S.hemi.intensity = 1.2; S.key.intensity = 1.0; const v = ease(clamp((t - 4.3) / 3.7));
    FR3.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 2 + i * 2) * 0.3; p.userData.arms[i % 2].rotation.x = -0.8 + Math.sin(t * 6 + i) * 0.3; });
    look(CX + 40 + lerp(1.8, 1.4, v), lerp(2.2, 2.0, v), lerp(-0.6, -1.0, v), CX + 40, 1.0, -3.6, 58); }
  pin(tTown, 1.05); pin(tFriends, 1.05);
  tTown.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTown.visible = false; tFriends.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSecret(t) { // 4段目 25〜33：影の薄い先輩に、とんでもない秘密。内緒の約束…なのに、友だちに話しちゃう
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(DX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8; const u = ease(t / 4.3);
    SEN4.userData.head.rotation.y = Math.sin(t * 0.8) * 0.1;
    Q4.position.set(DX, 2.6, -3.4); Q4.userData.pop((t - 1.2) / 0.3);
    look(DX + lerp(0.6, 0.3, u), lerp(1.9, 1.85, u), lerp(0.8, -0.2, u), DX, 1.75, -3.4, 58); }
  else { S.aim(DX + 40, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9; const v = ease(clamp((t - 4.3) / 3.7));
    FR4.forEach((p, i) => { p.rotation.x = 0; p.userData.head.rotation.x = 0.25; });
    FR4[0].rotation.y = 0.15; FR4[1].rotation.y = -0.15; FR4[0].userData.arms[1].rotation.x = -2.2; FR4[0].userData.arms[1].rotation.z = 0.3;
    FR4[2].position.z = -2.9 - v * 0.2; FR4[1].userData.arms[0].rotation.x = -0.9;
    look(DX + 40 + lerp(0.3, 0.1, v), lerp(3.4, 3.2, v), lerp(-0.6, -1.0, v), DX + 40, 0.9, -3.8, 58); }
  pin(tSecret, 1.05); pin(tTell, 1.05);
  tSecret.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSecret.visible = false; tTell.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2025年の、日本のドラマ。脚本は、人気のお笑い芸人
  base(); S.aim(EX, -20); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.2, '#f0a070');
  const late = t > 4.3;
  N25.position.set(EX, 4.2, -14); N25.userData.pop((t - 0.9) / 0.3); if (late) N25.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-2, 2, u), lerp(2.6, 3.2, u), lerp(4, 2, u), EX, 9, -60, 58);
  pin(t2025, 1.05); pin(tWriter, 1.05);
  t2025.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2025.visible = false; tWriter.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotAlien(t) { // 6段目 42〜49（決め手）：先輩の正体は、宇宙人！？ 地元の平和を、こっそり守る
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.5, '#050814');
  const late = t > 3.4;
  const g = clamp((t - 0.8) / 0.6);
  EYES6.forEach(e => e.visible = g > 0.5);
  SEN6.userData.arms[1].rotation.x = -1.4 * g; GLOW6.intensity = 2.4 * g; GLOW6.position.set(FX - 0.3, 1.2, -2.4);
  RINGS6.forEach((r, i) => { const k = ((t * 0.8 + i / 3) % 1); r.visible = g > 0.5; r.position.set(FX - 0.32, 1.1 + k * 0.9, -2.5); r.scale.setScalar(0.6 + k * 1.4); r.material.opacity = 0.8 * (1 - k); });
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(0.5, 0.3, u), lerp(1.9, 1.8, u), lerp(0.2, -0.6, u), FX, 1.6, -3, 56); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); SEN6.userData.head.rotation.x = -0.3 * v; look(FX + lerp(1.6, 2.4, v), lerp(1.4, 1.8, v), lerp(1.6, 2.6, v), FX - 1, 2.6, -12, 60); }
  pin(tAlien, 1.05); pin(tPeace, 1.05);
  if (!late) tAlien.userData.pop((t - 0.3) / 0.35); else tPeace.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：このドラマ、わかった？（夕暮れの道に戻る）
  shotBike(3.6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBike(t, 0) },
  { a: 9, b: 17, f: shotMorning },
  { a: 17, b: 25, f: shotTown },
  { a: 25, b: 33, f: shotSecret },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotAlien },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '仕事帰りの自転車で、<br>事故にあいそうに。'],
  [5.0, 9.0, 'その瞬間、<br>自転車ごと宙に浮いた。'],
  [9.2, 13.2, '主人公は、娘を育てる<br>シングルマザー。'],
  [13.2, 17.0, '地元のホテルの<br>フロントで働く。'],
  [17.2, 21.0, '山に囲まれた、<br>のどかな町。'],
  [21.0, 25.0, '幼なじみと集まって、<br>近況報告。'],
  [25.2, 29.0, '影の薄い先輩に、<br>とんでもない秘密。'],
  [29.0, 33.0, '内緒の約束…なのに、<br>友だちに話しちゃう。'],
  [33.2, 37.4, '2025年の、<br>日本のドラマ。'],
  [37.4, 41.8, '脚本は、<br>人気のお笑い芸人。'],
  [42.2, 45.6, '先輩の正体は、<br>宇宙人！？'],
  [45.6, 49.0, '地元の平和を、<br>こっそり守る。'],
  [49.2, 52.0, 'このドラマ、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ホットスポット。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q196', v2: true, answer: 'ホットスポット',
    title: 'このドラマのタイトルは？',
    titleHtml: 'このドラマの<br>タイトルは？',
    mood: 'hopeful', seed: 19610,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [26.2, 'poof', 0.4], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [43.0, 'drone', 0.4], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ホットスポット': 'ホットスポット', '仕事帰り': 'しごとがえり', '自転車': 'じてんしゃ', '事故にあいそうに': 'じこにあいそうに', 'その瞬間': 'そのしゅんかん', '宙に浮いた': 'ちゅうにういた', '主人公': 'しゅじんこう', '娘を育てる': 'むすめをそだてる', 'シングルマザー': 'シングルマザー', '地元': 'じもと', 'フロントで働く': 'フロントではたらく', '山に囲まれた': 'やまにかこまれた', 'のどかな町': 'のどかなまち', '幼なじみ': 'おさななじみ', '集まって': 'あつまって', '近況報告': 'きんきょうほうこく', '影の薄い先輩': 'かげのうすいせんぱい', 'とんでもない秘密': 'とんでもないひみつ', '内緒の約束': 'ないしょのやくそく', '友だちに話しちゃう': 'ともだちにはなしちゃう', '2025年': 'にせんにじゅうごねん', '日本のドラマ': 'にほんのドラマ', '脚本': 'きゃくほん', '人気のお笑い芸人': 'にんきのおわらいげいにん', '先輩の正体': 'せんぱいのしょうたい', '宇宙人': 'うちゅうじん', '平和': 'へいわ', 'こっそり守る': 'こっそりまもる', 'ドラマ': 'ドラマ', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'このドラマのタイトル、わかる？\n仕事帰りの自転車で、事故にあいそうに。その瞬間、自転車ごと宙に浮いた。主人公は、娘を育てるシングルマザー。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'Hulu', 'ドラマ好き', '日本のドラマ'],
  },
});
applyQuizCards({ answer: 'ホットスポット', info: 'Netflix・Hulu｜日本のドラマ', answerSize: 116 });
