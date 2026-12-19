import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #260 ホーム・アローン2（映画・アメリカ・1992年／日本公開1992年12月19日・120分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/homuaron2（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/25998/vod（ディズニープラス 見放題）で2026/12/19確認。
//   Filmarks 3.8・レビュー137,453件 filmarks.com/movies/25998）
// 確かめた事実（2026/12/19）：
//   ・ja.wikipedia.org ホーム・アローン2：1992年に公開されたアメリカ合衆国のコメディ映画。1990年の『ホーム・アローン』の続編。監督クリス・コロンバス。
//     クリスマス休暇、一家はマイアミ旅行へ。主人公の少年は空港で家族とはぐれ、父と同じコートの男性を追って飛行機を乗り間違え、一人だけニューヨークへ。
//     父のカバン（現金・手帳・クレジットカード入り）を持っていて、父を騙ってプラザホテルのスイートにチェックイン、ルームサービスを満喫。
//     前作の泥棒二人組が脱獄してニューヨークに上陸、おもちゃ屋（売り上げを小児病院に寄付する店）の強盗を計画。
//     少年は叔父の改装中の家に仕掛けを造り、2人をおびき出す。
//   ・Filmarks の作品ページのあらすじ：ケビンは広い空港で家族とはぐれ、1人だけNY行きの飛行機に乗ってしまう。パパのクレジットカードを使ってニューヨークで豪遊。
//     1年前に家を襲った泥棒2人組が脱獄して、クリスマスの大強盗を計画してニューヨークへ。ケビンは撃退作戦を立てる
// 構成（ヒント6段）：1 クリスマス休暇の、混みあう空港・男の子がひとり、家族とはぐれた → 2 乗った飛行機は、家族と別の行き先・手元には、パパのカバンとカード
//   → 3 泊まったのは、高級ホテルのスイート・ルームサービスで、ひとり豪遊 → 4 街で出くわしたのは、見覚えのある泥棒2人組・ねらうは、おもちゃ屋のクリスマスの売り上げ
//   → 5 1992年の、アメリカのコメディ映画・大ヒット作の、続きのお話 → 6 決め手：空き家にワナをしかけて、泥棒をむかえうつ・今年のクリスマスは、ニューヨークでひとりぼっち
// 結末・最後の再会の場所は言わない。人物の名前・ホテルや店の名前は字幕・札・小物に出さない（看板は文字なし）。地名は6段目まで出さない。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（ペンキ缶・顔に手を当てて叫ぶ・大きなツリーの前の再会）は使わない。人と街は汎用の3D
const S = quizStage({ bg: '#1a2030', floor: '#2a2e3a', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(26010);

const BOY = { skin: '#f6d6bc', hair: '#d8b060', shirt: '#c83a3a', pants: '#3a4a6a', scale: 0.62 };
const BOYC = { skin: '#f6d6bc', hair: '#d8b060', shirt: '#2a4a3a', pants: '#3a4a6a', scale: 0.62 };
const DADC = { skin: '#f0c8a8', hair: '#5a4030', shirt: '#6a5a4a', pants: '#3a3a40' };
const FAM = (i) => ({ skin: ['#f0c8a8', '#f6d6bc', '#f0d0b8', '#e8c0a0'][i % 4], hair: ['#5a4030', '#8a5a2a', '#3a2418', '#c89a50'][i % 4], shirt: ['#6a5a4a', '#8a3a5a', '#3a6a8a', '#e8c060'][i % 4], pants: '#3a3a44', long: i % 2 === 1, scale: i > 1 ? 0.75 : 1 });
const THIEF1 = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#4a3a2a', pants: '#2a2a30', scale: 0.86, bald: true };
const THIEF2 = { skin: '#f0c8a8', hair: '#3a2a1a', shirt: '#5a6a4a', pants: '#2a2a30', scale: 1.12 };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function suitcase(c) { const g = new THREE.Group(); const b = box(0.5, 0.62, 0.22, mat(c)); b.position.y = 0.42; g.add(b); const h = box(0.04, 0.4, 0.04, mat('#2a2a2a')); h.position.set(0, 0.92, 0); g.add(h);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), mat('#1a1a1a')); w.rotation.z = Math.PI / 2; w.position.set(s * 0.18, 0.06, 0); g.add(w); } qs.add(g); return g; }
function gift(c, r, s = 0.4) { const g = new THREE.Group(); const b = box(s, s * 0.8, s, mat(c)); b.position.y = s * 0.4; g.add(b); const a = box(s + 0.01, s * 0.8 + 0.01, s * 0.18, mat(r)); a.position.y = s * 0.4; g.add(a); const b2 = box(s * 0.18, s * 0.8 + 0.01, s + 0.01, mat(r)); b2.position.y = s * 0.4; g.add(b2); qs.add(g); return g; }
function tree(x, z, h = 2.4) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.42 - i * 0.1), h * 0.45, 10), mat('#2a6a3a')); c.position.y = h * (0.3 + i * 0.22); g.add(c); }
  for (let i = 0; i < 10; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), gl(['#ff4a4a', '#ffd860', '#6ac8ff'][i % 3])); const a = i * 2.4, y = 0.3 + (i / 10) * 0.6; o.position.set(Math.cos(a) * h * (0.36 - y * 0.25), h * y, Math.sin(a) * h * (0.36 - y * 0.25)); g.add(o); }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), gl('#ffe060')); st.position.y = h * 1.0; g.add(st); g.position.set(x, 0, z); qs.add(g); return g; }
function plane() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 6, 14), mat('#f0f0f4')); b.rotation.z = Math.PI / 2; g.add(b);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat('#f0f0f4')); nose.position.x = 3; nose.scale.x = 1.4; g.add(nose);
  const w = box(1.6, 0.08, 7, mat('#d8dce4')); w.position.x = 0.2; g.add(w); const tl = box(1.0, 1.4, 0.08, mat('#c83a3a')); tl.position.set(-2.7, 0.8, 0); g.add(tl);
  const ht = box(0.8, 0.06, 2.4, mat('#d8dce4')); ht.position.set(-2.7, 0.1, 0); g.add(ht);
  for (let k = 0; k < 8; k++) { const wn = box(0.16, 0.16, 0.02, gl('#3a4a6a')); wn.position.set(-1.8 + k * 0.5, 0.18, 0.49); g.add(wn); } qs.add(g); return g; }
function towers(x, z, n, seedCol = 0, wide = 4) { for (let i = 0; i < n; i++) { const h = 8 + R() * 14; const b = box(wide, h, 4, mat(['#3a4258', '#4a4a5e', '#343a4e', '#52546a'][(i + seedCol) % 4])); b.position.set(x - (n * (wide + 0.6)) / 2 + i * (wide + 0.6), h / 2, z); qs.add(b);
  for (let k = 0; k < 10; k++) { const w = box(0.5, 0.6, 0.05, gl(R() > 0.35 ? '#ffd890' : '#2a2e3a')); w.position.set(b.position.x - 1.2 + (k % 3) * 1.2, 1.6 + Math.floor(k / 3) * 2.4, z + 2.03); qs.add(w); } } }

// ---------- 1段目. 混みあう空港（x=20）。家族が早足で先へ → 男の子だけが立ち止まり、気づくと家族の姿がない ----------
const AX = 20;
{ const fl = box(40, 0.04, 20, mat('#b8bcc4')); fl.position.set(AX, 0.02, -6); qs.add(fl);
  const wall = box(40, 7, 0.3, mat('#d8dce4')); wall.position.set(AX, 3.5, -14); qs.add(wall);
  for (let i = 0; i < 6; i++) { const w = box(5, 4, 0.05, gl('#8ab8e0')); w.position.set(AX - 15 + i * 6, 3.2, -13.8); qs.add(w); }
  const board = box(5, 1.4, 0.2, mat('#1a1e2a')); board.position.set(AX + 3, 4.6, -13.6); qs.add(board);
  for (let r = 0; r < 4; r++) { const ln = box(4.2, 0.12, 0.02, gl(r % 2 ? '#ffd860' : '#8ae0a0')); ln.position.set(AX + 3, 5.0 - r * 0.26, -13.48); qs.add(ln); }
  for (let i = 0; i < 4; i++) { const d = box(0.9, 0.06, 0.4, mat('#e8c060')); d.position.set(AX - 6 + i * 4, 0.05, -4); qs.add(d); } }
const FAM1 = [0, 1, 2, 3, 4].map(i => person(FAM(i), AX + i * 0.8, -6.6 - (i % 2) * 0.6, Math.PI / 2));
const BAGS1 = FAM1.map((_, i) => suitcase(['#c83a3a', '#3a6aa8', '#e8c060', '#5a8a4a', '#8a4a8a'][i]));
const CROWD1 = [0, 1, 2, 3, 4, 5].map(i => person({ skin: ['#e8c0a0', '#f0c8a8', '#c89878'][i % 3], hair: ['#2a2018', '#6a4a2a', '#1a1410'][i % 3], shirt: ['#4a4a5a', '#7a3a3a', '#3a5a4a', '#5a4a7a'][i % 4], pants: '#2a2a34', long: i % 2 === 0 }, AX - 8 + i * 3, -9.5 + (i % 2) * 1.4, i % 2 ? Math.PI / 2 : -Math.PI / 2));
const BOY1 = person(BOY, AX - 0.6, -4.4, 0.3);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const HUH1 = tag('あれ？', { size: 54, w: 230, h: 120, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.55 }); qs.add(HUH1);
const tAir = tag('クリスマス休暇の、混みあう空港', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tAir);
const tLost = tag('男の子がひとり、家族とはぐれた', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tLost);

// ---------- 2段目. 夕焼けの空（x=100）を飛ぶ飛行機 → 夜の大都会（x=130）。カバンを手に見上げる男の子 ----------
const BX = 100;
const PLANE2 = plane();
const CLOUD2 = []; for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1 + R() * 0.8, 10, 8), gl('#ffe0d0', 0.85)); c.scale.set(2.2, 0.7, 1); c.position.set(BX - 14 + i * 4, -1 + R() * 2.5, -10 - R() * 6); qs.add(c); CLOUD2.push(c); }
const CTX = BX + 30;
{ const g = box(40, 0.04, 20, mat('#3a3a44')); g.position.set(CTX, 0.02, -6); qs.add(g); const walk = box(40, 0.14, 3, mat('#6a6a74')); walk.position.set(CTX, 0.07, -4.2); qs.add(walk);
  towers(CTX, -14, 7, 0); towers(CTX + 4, -22, 6, 2, 5);
  for (let i = 0; i < 5; i++) { const cab = box(1.8, 0.7, 0.9, mat('#f2c14e')); cab.position.set(CTX - 8 + i * 4.4, 0.45, -7.4 - (i % 2) * 1.6); qs.add(cab); } }
const BOY2 = person(BOYC, CTX, -4.2, 0);
const CASE2 = new THREE.Group(); { const b = box(0.42, 0.3, 0.12, mat('#4a3020')); CASE2.add(b); const h = box(0.16, 0.05, 0.04, mat('#2a1a10')); h.position.y = 0.18; CASE2.add(h); } qs.add(CASE2);
const CARD2 = new THREE.Group(); { const c = box(0.5, 0.32, 0.02, mat('#e6b450')); CARD2.add(c); const st = box(0.5, 0.06, 0.025, mat('#3a3a3a')); st.position.y = 0.06; CARD2.add(st); const ch = box(0.08, 0.06, 0.03, mat('#c8c8d0')); ch.position.set(-0.14, -0.04, 0); CARD2.add(ch); } qs.add(CARD2);
const tPlane = tag('乗った飛行機は、家族と別の行き先', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tPlane);
const tCard = tag('手元には、パパのカバンとカード', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tCard);

// ---------- 3段目. 高級ホテルのロビー（x=180）。カウンターに背伸びする男の子 → スイート（x=210）、大きなベッドとワゴンいっぱいのデザート ----------
const CX = 180;
room(CX, 12, 9, '#e8d8b8', '#8a2a2a', -6);
{ const desk = box(4, 1.2, 0.8, mat('#6a4a2a')); desk.position.set(CX, 0.6, -3.6); qs.add(desk); const top = box(4.1, 0.06, 0.9, mat('#d8c8a0')); top.position.set(CX, 1.22, -3.6); qs.add(top);
  for (const s of [-1, 1]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 5, 14), mat('#f0e8d0')); col.position.set(CX + s * 4.4, 2.5, -4.6); qs.add(col); }
  const ch = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 10), gl('#ffe8b0')); ch.position.set(CX, 4.2, -2.8); qs.add(ch); const bell = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 6, 0, 6.3, 0, 1.6), mat('#e6b450')); bell.position.set(CX + 1.2, 1.26, -3.5); qs.add(bell); }
const CLERK3 = person({ skin: '#e8c0a0', hair: '#2a2018', shirt: '#2a2e3a', pants: '#2a2e3a', tie: true }, CX + 0.3, -4.6, 0);
const BOY3 = person(BOYC, CX - 0.2, -2.6, Math.PI);
const L3 = new THREE.PointLight('#ffd8a0', 2.6, 9); L3.position.set(CX, 3.6, -2.4); qs.add(L3);
const SUX = CX + 30;
room(SUX, 12, 9, '#e8dcc0', '#c8b088', -6);
{ const bed = box(3.4, 0.7, 3.2, mat('#f4f0e6')); bed.position.set(SUX - 1.4, 0.35, -3.6); qs.add(bed); const hb = box(3.6, 1.6, 0.2, mat('#8a5a3a')); hb.position.set(SUX - 1.4, 0.9, -5.2); qs.add(hb);
  for (const s of [-1, 1]) { const pl = box(1.1, 0.24, 0.6, mat('#ffffff')); pl.position.set(SUX - 1.4 + s * 0.8, 0.82, -4.7); qs.add(pl); }
  const win = box(3.6, 2.6, 0.04, gl('#1a2a4a')); win.position.set(SUX + 3, 2.6, -5.88); qs.add(win);
  for (let i = 0; i < 14; i++) { const d = box(0.12, 0.12, 0.01, gl('#ffd890')); d.position.set(SUX + 1.5 + R() * 3, 1.5 + R() * 2.2, -5.84); qs.add(d); } }
const CART3 = new THREE.Group(); { const t = box(1.4, 0.06, 0.8, mat('#e8e8ec')); t.position.y = 0.95; CART3.add(t); const t2 = box(1.4, 0.04, 0.8, mat('#c8c8d0')); t2.position.y = 0.35; CART3.add(t2);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.04, 0.95, 0.04, mat('#c8c8d0')); l.position.set(a * 0.66, 0.48, b * 0.36); CART3.add(l); }
  for (let i = 0; i < 4; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.2, 12), gl('#f0f0f4', 0.8)); cup.position.set(-0.5 + i * 0.33, 1.08, 0); CART3.add(cup);
    const ic = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat(['#f8c8d8', '#fff0d0', '#8a5a3a', '#c8e8c0'][i])); ic.position.set(-0.5 + i * 0.33, 1.24, 0); CART3.add(ic);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat('#e83a3a')); ch.position.set(-0.5 + i * 0.33, 1.38, 0); CART3.add(ch); } }
CART3.position.set(SUX + 1.2, 0, -2.6); qs.add(CART3);
const BOY3B = person({ ...BOY, shirt: '#f0f0f4', pants: '#f0f0f4' }, SUX - 1.2, -3.4, 0.2);
const YUM3 = tag('♪', { size: 70, w: 150, h: 130, bg: 'rgba(255,255,255,.92)', color: '#e24050', sx: 0.42 }); qs.add(YUM3);
const tHotel = tag('泊まったのは、高級ホテルのスイート', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tHotel);
const tRoom = tag('ルームサービスで、ひとり豪遊', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(tRoom);

// ---------- 4段目. 夜の路地（x=260）。小さい泥棒と、のっぽの泥棒が男の子を見つける → おもちゃ屋（x=290）の店先、プレゼントの山を指さす2人 ----------
const DX = 260;
{ const g = box(30, 0.04, 20, mat('#34343c')); g.position.set(DX, 0.02, -6); qs.add(g);
  for (const s of [-1, 1]) { const w = box(0.3, 7, 16, mat('#4a3a34')); w.position.set(DX + s * 3.4, 3.5, -8); qs.add(w); }
  const lamp = box(0.4, 0.3, 0.4, gl('#ffd890')); lamp.position.set(DX + 3.0, 3.4, -6); qs.add(lamp); const bin = box(0.8, 1.0, 0.8, mat('#3a4a3a')); bin.position.set(DX - 2.6, 0.5, -7); qs.add(bin);
  for (let i = 0; i < 20; i++) { const sn = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), gl('#ffffff')); sn.position.set(DX - 3 + R() * 6, R() * 5, -4 - R() * 8); qs.add(sn); } }
const T1 = person(THIEF1, DX - 0.5, -7.6, 0);
const T2 = person(THIEF2, DX + 0.5, -7.8, 0);
const BOY4 = person(BOYC, DX, -3.8, Math.PI);
const L4 = new THREE.PointLight('#ffd890', 2.2, 8); L4.position.set(DX + 2.8, 3.2, -6); qs.add(L4);
const BANG4 = tag('！', { size: 90, w: 140, h: 140, bg: '#e24050', sx: 0.42 }); qs.add(BANG4);
const TOX = DX + 30;
{ const g = box(30, 0.04, 20, mat('#5a5a64')); g.position.set(TOX, 0.02, -6); qs.add(g); const front = box(12, 6, 0.4, mat('#8a2a2a')); front.position.set(TOX, 3, -9); qs.add(front);
  for (const s of [-1, 1]) { const win = box(4.2, 3, 0.05, gl('#ffe8b0')); win.position.set(TOX + s * 3, 2.1, -8.76); qs.add(win); }
  const door = box(1.6, 2.6, 0.05, mat('#4a2a1a')); door.position.set(TOX, 1.3, -8.76); qs.add(door); const awn = box(12.4, 0.3, 1.2, mat('#e8c060')); awn.position.set(TOX, 4.2, -8.4); qs.add(awn); }
const GIFTS4 = []; for (let i = 0; i < 12; i++) { const s = (i % 2 ? -1 : 1); const g = gift(['#e24050', '#3a8a5a', '#4a7ac8', '#f2c14e'][i % 4], ['#ffffff', '#ffd860'][i % 2], 0.32 + (i % 3) * 0.1); g.position.set(TOX + s * (2.2 + (i % 3) * 0.7), 0.6 + Math.floor(i / 6) * 0.45, -8.6); GIFTS4.push(g); }
const T1B = person(THIEF1, TOX - 0.7, -5.4, Math.PI * 0.85);
const T2B = person(THIEF2, TOX + 0.5, -5.6, Math.PI * 1.1);
const COIN4 = tag('＄', { size: 80, w: 140, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.42 }); qs.add(COIN4);
const tThief = tag('街で出くわしたのは、見覚えのある泥棒2人組', { size: 32, w: 1040, bg: '#14161c', sx: 2.25 }); qs.add(tThief);
const tToy = tag('ねらうは、おもちゃ屋のクリスマスの売り上げ', { size: 32, w: 1040, bg: '#e24050', sx: 2.25 }); qs.add(tToy);

// ---------- 5段目. 夜の部屋（x=340）テレビ 1992 → 映画館（x=370）、家族連れの客席が大笑い ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); tree(EX + 3.4, -3.6, 2.0); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N92 = tag('1992', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N92);
const CIX = EX + 30;
room(CIX, 14, 12, '#3a1a20', '#2a1418', -8);
const SCR5 = box(9, 4, 0.1, gl('#f8f0e0')); SCR5.position.set(CIX, 3, -7.8); qs.add(SCR5);
const AUD5 = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const p = person(FAM((r * 6 + c) % 4), CIX - 3.75 + c * 1.5, 0.4 + r * 1.6, Math.PI); sit(p, -0.3 + r * 0.35); p.userData.base = -0.3 + r * 0.35; AUD5.push(p); }
const L5B = new THREE.PointLight('#fff0d0', 2.4, 14); L5B.position.set(CIX, 3, -5); qs.add(L5B);
const HAHA5 = [0, 1, 2].map(i => { const t = tag('ハハハ', { size: 54, w: 260, h: 120, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 1.3 }); qs.add(t); return t; });
const t1992 = tag('1992年の、アメリカのコメディ映画', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(t1992);
const tSeq = tag('大ヒット作の、続きのお話', { size: 44, w: 920, bg: '#e24050', sx: 1.95 }); qs.add(tSeq);

// ---------- 6段目. 決め手（x=420）。工事中の空き家、階段にロープとバケツ、床にはおもちゃのワナ → 雪の大都会の夜景（x=450）と、ひとりの男の子 ----------
const FX = 420;
room(FX, 12, 9, '#b8a890', '#8a7a62', -6);
{ for (let i = 0; i < 6; i++) { const st = box(2.2, 0.3, 0.5, mat('#8a6a4a')); st.position.set(FX - 3, 0.15 + i * 0.3, -1.2 - i * 0.5); qs.add(st); }
  const lad = box(0.1, 3, 0.1, mat('#c8a060')); lad.position.set(FX + 3.6, 1.5, -4.4); lad.rotation.z = 0.2; qs.add(lad); const lad2 = lad.clone(); lad2.position.x = FX + 4.2; qs.add(lad2);
  for (let i = 0; i < 3; i++) { const pk = box(0.6, 0.5, 0.6, mat('#c8c0b0')); pk.position.set(FX + 4 - i * 0.7, 0.25, -5.2); qs.add(pk); }
  const sheet = box(3, 2.4, 0.02, gl('#e8e4dc', 0.6)); sheet.position.set(FX + 1, 2.4, -5.88); qs.add(sheet); }
const ROPE6 = box(0.03, 2.2, 0.03, mat('#e8d8a0')); ROPE6.position.set(FX - 1.5, 2.55, -2.6); qs.add(ROPE6);
const BUCK6 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.4, 14), mat('#6a8aa8')); qs.add(BUCK6);
const MARBLE6 = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), gl(['#ff4a4a', '#4ac8ff', '#ffd860', '#8aff8a'][i % 4])); m.position.set(FX - 1.6 + R() * 1.6, 0.07, -1.6 - R() * 1.2); qs.add(m); MARBLE6.push(m); }
const BOY6 = person(BOYC, FX - 0.2, -2.8, -0.3);
const TOOL6 = box(0.3, 0.08, 0.08, mat('#c83a3a')); qs.add(TOOL6);
const WINK6 = tag('ニヤリ', { size: 50, w: 220, h: 110, bg: '#e24050', sx: 0.55 }); qs.add(WINK6);
const NYX = FX + 30;
{ const g = box(40, 0.04, 20, mat('#e8ecf4')); g.position.set(NYX, 0.02, -6); qs.add(g); towers(NYX, -16, 8, 1, 3.6); towers(NYX - 2, -26, 7, 3, 4.6);
  const ter = box(8, 1.2, 3, mat('#c8ccd8')); ter.position.set(NYX, 0.6, -4.4); qs.add(ter);
  const bench = box(1.8, 0.1, 0.5, mat('#6a4a2a')); bench.position.set(NYX, 1.7, -4.2); qs.add(bench); const back = box(1.8, 0.5, 0.08, mat('#6a4a2a')); back.position.set(NYX, 2.05, -4.45); qs.add(back);
  for (const s of [-1, 1]) { const lp = box(0.1, 3, 0.1, mat('#2a2a2a')); lp.position.set(NYX + s * 2.4, 1.5, -4.8); qs.add(lp); const gl2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), gl('#ffe8b0')); gl2.position.set(NYX + s * 2.4, 3.1, -4.8); qs.add(gl2); }
  tree(NYX + 4, -6, 1.6); }
const BOY6B = person(BOYC, NYX, -4.1, 0); sit(BOY6B, 1.38);
const SNOW6 = []; for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), gl('#ffffff')); s.userData.p = R(); s.userData.x = NYX - 4 + R() * 8; s.userData.z = -1 - R() * 7; qs.add(s); SNOW6.push(s); }
const tTrap = tag('空き家にワナをしかけて、泥棒をむかえうつ', { size: 33, w: 1040, bg: '#14161c', sx: 2.25 }); qs.add(tTrap);
const tNY = tag('今年のクリスマスは、ニューヨークでひとりぼっち', { size: 31, w: 1060, bg: '#e6b450', color: '#14161c', sx: 2.3 }); qs.add(tNY);

// ---------- shots ----------
const ALL = [tAir, tLost, tPlane, tCard, tHotel, tRoom, tThief, tToy, t1992, tSeq, tTrap, tNY, Q1, HUH1, YUM3, BANG4, COIN4, N92, ...HAHA5, WINK6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotAirport(t, quiz = 0) { // 1段目 0〜9：クリスマス休暇の、混みあう空港。男の子がひとり、家族とはぐれた（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -5); S.hemi.intensity = 1.25; S.key.intensity = 1.1;
  const k = quiz ? 6.0 : t;
  const go = ease(clamp(k / 7)) * 9; // 家族は右へ進んで、画面の外へ
  FAM1.forEach((p, i) => { p.position.x = AX + 0.2 + i * 0.8 + go; poseWalk(p, k * 7 + i, 0.8); const b = BAGS1[i]; b.position.set(p.position.x - 0.5, 0, p.position.z + 0.25); });
  CROWD1.forEach((p, i) => { const d = i % 2 ? 1 : -1; p.position.x = AX - 8 + i * 3 + d * ((k * 1.2) % 6); poseWalk(p, k * 6 + i, 0.7); });
  BOY1.userData.head.rotation.x = k < 3.6 ? 0.5 : 0; BOY1.userData.arms.forEach(a => a.rotation.x = k < 3.6 ? -0.9 : 0);
  if (k > 3.6) { BOY1.userData.head.rotation.y = Math.sin((k - 3.6) * 2.4) * 0.8; }
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(-0.6, -0.3, u), lerp(2.0, 1.8, u), lerp(2.2, 1.0, u), AX + 0.2, 1.0, -5.4, 58);
    pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX - 0.6 + lerp(0.9, 0.7, v), lerp(1.3, 1.2, v), lerp(-1.6, -2.1, v), AX - 0.6, 0.85, -4.4, 56);
    HUH1.position.set(AX - 0.45, 1.45, -4.3); HUH1.userData.pop((k - 5.2) / 0.3); if (quiz) { pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(1); HUH1.visible = false; } }
  pin(tAir, 1.05); pin(tLost, 1.05);
  if (!quiz) { tAir.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tAir.visible = false; tLost.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotFlight(t) { // 2段目 9〜17：乗った飛行機は、家族と別の行き先。手元には、パパのカバンとカード
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -6); S.hemi.intensity = 1.3; S.key.intensity = 1.0; qs.background.set('#f0a878'); qs.fog.color.set('#f0a878');
    PLANE2.position.set(BX - 4 + t * 1.8, 1.4 + Math.sin(t) * 0.2, -9); PLANE2.rotation.set(0.05, 0, 0.06);
    CLOUD2.forEach((c, i) => { c.position.x = BX - 14 + i * 4 - t * 0.6; });
    const u = ease(t / 4.3); look(BX + lerp(-1.0, 1.4, u), lerp(2.4, 2.2, u), lerp(2.0, 1.4, u), BX + lerp(-2, 2.6, u), 1.4, -9, 58); }
  else { const c = t - 4.3; S.aim(CTX, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.55, '#0a0e1a');
    BOY2.userData.head.rotation.x = -0.45; BOY2.userData.arms[1].rotation.x = -0.4; BOY2.updateMatrixWorld();
    CASE2.position.set(CTX + 0.24, 0.42, -4.1); CARD2.visible = c > 0.8; BOY2.userData.arms[0].rotation.x = c > 0.8 ? -1.6 : 0;
    CARD2.position.set(CTX - 0.22, 1.05, -3.95); CARD2.scale.setScalar(0.55); CARD2.rotation.y = Math.sin(c * 2) * 0.2;
    const v = ease(clamp(c / 3.7)); look(CTX + lerp(0.9, 0.7, v), lerp(1.0, 0.95, v), lerp(-1.4, -1.8, v), CTX, 0.7, -4.6, 54); }
  pin(tPlane, 1.05); pin(tCard, 1.05);
  tPlane.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPlane.visible = false; tCard.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHotel(t) { // 3段目 17〜25：泊まったのは、高級ホテルのスイート。ルームサービスで、ひとり豪遊
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
    BOY3.position.y = Math.max(0, Math.sin(t * 3)) * 0.12; BOY3.userData.arms.forEach(a => a.rotation.x = -2.2);
    CLERK3.userData.head.rotation.x = 0.4; CLERK3.userData.arms[0].rotation.x = -0.6;
    const u = ease(t / 4.3); look(CX + lerp(2.6, 2.2, u), lerp(1.6, 1.5, u), lerp(0.4, -0.2, u), CX, 1.1, -3.4, 58); }
  else { const c = t - 4.3; S.aim(SUX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    sit(BOY3B, 0.3); BOY3B.userData.arms[1].rotation.x = -1.4 - Math.sin(c * 6) * 0.3; BOY3B.userData.head.rotation.y = 0.4;
    YUM3.position.set(SUX - 0.7, 1.55, -3.1); YUM3.userData.pop((c - 0.9) / 0.3);
    const v = ease(clamp(c / 3.7)); look(SUX + lerp(2.6, 2.2, v), lerp(2.0, 1.8, v), lerp(1.2, 0.6, v), SUX, 0.9, -3.2, 58); }
  pin(tHotel, 1.05); pin(tRoom, 1.05);
  tHotel.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHotel.visible = false; tRoom.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotThieves(t) { // 4段目 25〜33：街で出くわしたのは、見覚えのある泥棒2人組。ねらうは、おもちゃ屋のクリスマスの売り上げ
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -6); S.hemi.intensity = 0.5; S.key.intensity = 0.35; S.darken(0.7, '#06080e');
    const u = ease(clamp(t / 2.4)); [T1, T2].forEach((p, i) => { p.position.z = -8.2 + u * 2.0; poseWalk(p, t * 6 + i, u < 1 ? 0.7 : 0); });
    if (t > 2.4) { T1.userData.arms[0].rotation.x = -1.6; T2.userData.arms[1].rotation.x = -1.2; BANG4.position.set(DX, 2.1, -4.0); BANG4.userData.pop((t - 2.5) / 0.3); }
    BOY4.userData.head.rotation.y = t > 2.4 ? 0.0 : 0.6;
    const v = ease(t / 4.3); look(DX + lerp(0.8, 0.6, v), lerp(1.3, 1.2, v), lerp(-1.2, -1.8, v), DX, 1.4, -6.8, 60); }
  else { const c = t - 4.3; S.aim(TOX, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.5, '#0a0c16');
    T1B.userData.arms[0].rotation.x = -1.8; T1B.userData.arms[0].rotation.z = -0.3; T2B.userData.arms.forEach(a => a.rotation.x = -0.6 - Math.sin(c * 4) * 0.2);
    COIN4.position.set(TOX - 0.6, 2.45, -5.4); COIN4.userData.pop((c - 0.8) / 0.3);
    const v = ease(clamp(c / 3.7)); look(TOX + lerp(-0.4, -0.2, v), lerp(1.9, 1.8, v), lerp(-0.6, -1.2, v), TOX, 1.6, -7.6, 60); }
  pin(tThief, 1.05); pin(tToy, 1.05);
  tThief.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tThief.visible = false; tToy.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：1992年の、アメリカのコメディ映画。大ヒット作の、続きのお話
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N92.position.set(EX, 1.3, -4.6); N92.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(CIX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.25; S.darken(0.8, '#05040a');
    SCR5.material.color.setHSL(0.1, 0.4, 0.8 + Math.sin(c * 5) * 0.08);
    AUD5.forEach((p, i) => { const h = Math.max(0, Math.sin(c * 9 + i)) * 0.06; p.position.y = p.userData.base + h; p.userData.head.rotation.x = -0.25 - h * 2; p.userData.arms[i % 2].rotation.x = -0.8 - h * 4; });
    HAHA5.forEach((h, i) => { h.position.set(CIX - 1.3 + i * 1.3, 2.0 + (i % 2) * 0.5, -1.0); h.userData.pop((c - 0.6 - i * 0.4) / 0.3); });
    const v = ease(clamp(c / 4.7)); look(CIX + lerp(0.4, 0.2, v), lerp(3.0, 2.8, v), lerp(-6.4, -6.9, v), CIX, 1.2, 2, 62); }
  pin(t1992, 1.05); pin(tSeq, 1.05);
  t1992.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1992.visible = false; tSeq.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTrap(t) { // 6段目 42〜49（決め手）：空き家にワナをしかけて、泥棒をむかえうつ。今年のクリスマスは、ニューヨークでひとりぼっち
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#100c08');
    const sw = Math.sin(t * 2.2) * 0.12; BUCK6.position.set(FX - 1.5 + sw, 1.35, -2.6); ROPE6.rotation.z = -sw * 0.4;
    BOY6.userData.arms[0].rotation.x = -1.2 - Math.abs(Math.sin(t * 7)) * 0.5; BOY6.updateMatrixWorld();
    TOOL6.position.set(FX - 0.38, 1.05, -2.42); TOOL6.rotation.z = Math.sin(t * 7) * 0.5;
    WINK6.position.set(FX + 0.25, 1.3, -2.5); WINK6.userData.pop((t - 1.6) / 0.3);
    const u = ease(t / 3.4); look(FX + lerp(-0.6, -0.8, u), lerp(2.2, 2.1, u), lerp(2.4, 1.8, u), FX - 0.8, 0.75, -2.6, 62); }
  else { const c = t - 3.4; S.aim(NYX, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.4; qs.background.set('#1a2440'); qs.fog.color.set('#1a2440');
    BOY6B.userData.head.rotation.x = -0.25; BOY6B.userData.arms.forEach(a => a.rotation.x = -0.5);
    SNOW6.forEach((s, i) => { const k = (c * 0.25 + s.userData.p) % 1; s.position.set(s.userData.x + Math.sin(c + i) * 0.2, 4.5 - k * 4.5, s.userData.z); });
    const v = ease(clamp(c / 3.6)); look(NYX + lerp(0.5, 0.3, v), lerp(1.0, 1.1, v), lerp(0.4, -0.2, v), NYX, 2.9, -12, 58); }
  pin(tTrap, 1.05); pin(tNY, 1.05);
  if (!late) tTrap.userData.pop((t - 0.3) / 0.35); else tNY.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（空港に戻る）
  shotAirport(6.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotAirport(t, 0) },
  { a: 9, b: 17, f: shotFlight },
  { a: 17, b: 25, f: shotHotel },
  { a: 25, b: 33, f: shotThieves },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTrap },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'クリスマス休暇の、<br>混みあう空港。'],
  [4.6, 9.0, '男の子がひとり、<br>家族とはぐれた。'],
  [9.2, 13.2, '乗った飛行機は、<br>家族と別の行き先。'],
  [13.2, 17.0, '手元には、<br>パパのカバンとカード。'],
  [17.2, 21.0, '泊まったのは、<br>高級ホテルのスイート。'],
  [21.0, 25.0, 'ルームサービスで、<br>ひとり豪遊。'],
  [25.2, 29.0, '街で出くわしたのは、<br>見覚えのある泥棒2人組。'],
  [29.0, 33.0, 'ねらうは、おもちゃ屋の<br>クリスマスの売り上げ。'],
  [33.2, 37.4, '1992年の、<br>アメリカのコメディ映画。'],
  [37.4, 41.8, '大ヒット作の、<br>続きのお話。'],
  [42.2, 45.6, '空き家にワナをしかけて、<br>泥棒をむかえうつ。'],
  [45.6, 49.0, '今年のクリスマスは、<br>ニューヨークでひとりぼっち。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ホーム・アローン2。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q260', v2: true, answer: 'ホーム・アローン2',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 26010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.6, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.6, 'bubble'], [5.4, 'bubble'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.2, 'bubble'], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.2, 'bubble'], [25.0, 'whoosh'], [27.6, 'buzz', 0.4], [29.4, 'whoosh'], [30.2, 'bubble'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [38.4, 'poof', 0.5], [42.0, 'whoosh'], [43.6, 'bubble'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ホーム・アローン2': 'ホーム・アローン・ツー', 'クリスマス休暇': 'クリスマスきゅうか', '混みあう空港': 'こみあうくうこう', '男の子': 'おとこのこ', '家族とはぐれた': 'かぞくとはぐれた', '乗った飛行機': 'のったひこうき', '別の行き先': 'べつのいきさき', '手元': 'てもと', '泊まった': 'とまった', '高級': 'こうきゅう', '豪遊': 'ごうゆう', '街で出くわした': 'まちででくわした', '見覚え': 'みおぼえ', '泥棒2人組': 'どろぼうふたりぐみ', 'おもちゃ屋': 'おもちゃや', '売り上げ': 'うりあげ', '1992年': 'せんきゅうひゃくきゅうじゅうにねん', '大ヒット作': 'だいヒットさく', '続きのお話': 'つづきのおはなし', '空き家': 'あきや', '泥棒': 'どろぼう', '今年': 'ことし', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nクリスマス休暇の、混みあう空港。男の子がひとり、家族とはぐれた。乗った飛行機は、家族と別の行き先。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '洋画', 'クリスマス映画', '映画好き'],
  },
});
applyQuizCards({ answer: 'ホーム・<br>アローン2', info: 'Disney+｜映画・120分', answerSize: 116 });
