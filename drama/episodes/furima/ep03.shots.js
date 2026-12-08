// フリマ 第3話「お下がり」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：お下がりは袋のまま（いつかメイに返すため・5）／マキは3年前より前を言わない（4）
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, vgrad, glow, rgba, cam, text, tag, rr } from '../../engine/core.js';
import { mood, close } from '../../engine/noir.js';
import { living } from '../../engine/noirsets.js';
import { kid } from '../../engine/ichisets.js';
import { FM, lockF, tradeChat, mitsukoNote, gate, soldList, itemPage, bibPhoto, closet, sleepKid } from '../../engine/furimasets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, yuiS, faceS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep03.script.js';

// マキの部屋（夜・小さなアパート。暖色のスタンドの明かり）
const makiRoom = g => { living(g, { dim: 0.5 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(26,20,30,.5)'], [1, 'rgba(6,5,10,.8)']]); glow(g, 860, 420, 520, 'rgba(255,190,130,1)', 0.16); };
const nightBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#121626'], [1, '#05060a']]); glow(g, 860, 300, 700, 'rgba(160,190,255,1)', 0.1); };
const darkBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#1a1620'], [1, '#06060a']]); glow(g, 300, 500, 600, 'rgba(255,120,130,1)', 0.08); };
const nameCard = (g, lt, a1, a2) => { const a = inv(0.2, 0.5, lt); g.save(); g.globalAlpha = a; fillRR(g, 250, 190, 580, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 240, { size: 48, color: '#fff' }); text(g, a2, 540, 292, { size: 30, color: '#c9c2b0' }); g.restore(); };
const label = (g, lt, s, a0 = 0.15) => tag(g, s, 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(a0, a0 + 0.3, lt) });

// クローゼット（寄り・引き）
const closetS = (g, lt, D0, o = {}) => { g.save(); cam(g, { x: o.x ?? 540, y: o.y ?? 900, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.06) }); closet(g, { t: lt, ...o }); g.restore(); };
// マキが袋を胸に抱く（顔の下に袋）
function makiBag(g, lt, D0, S, ids, o = {}) {
  faceS(g, lt, D0, S, 'maki', ids, { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', mouth: 'smile', eyes: 'narrow', brow: 0.1, look: -0.2, lightFrom: 'right', ...o });
  const k = easeOut(inv(0, 0.5, lt));
  g.save(); g.globalAlpha = k; g.translate(540, lerp(1700, 1500, k)); g.rotate(-0.06);
  fillRR(g, -230, -110, 460, 220, 20, '#e98aa8'); fillRR(g, -230, -110, 460, 40, 14, 'rgba(255,255,255,.2)');
  g.lineWidth = 5; g.strokeStyle = 'rgba(235,245,255,.7)'; rr(g, -244, -126, 488, 252, 26); g.stroke();
  g.restore();
}
// 寝顔（リナ）
const rinaSleep = (g, lt, D0, o = {}) => { bg(g, '#141824', '#06070c'); glow(g, 300, 300, 700, 'rgba(255,200,150,1)', 0.08); g.save(); cam(g, { x: o.cx ?? 540, y: o.cy ?? 860, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.08) }); sleepKid(g, P.rina, kid, { x: 540, y: 760, s: 3.0, t: lt }); g.restore(); };
// 実家のアルバムの写真（6歳のユイの寝顔・色あせ）
function albumPhoto(g, w, h) { g.save(); g.translate(w / 2 - 540, h / 2 - 760); sleepKid(g, P.rina, kid, { x: 540, y: 700, s: 2.4, sepia: 1 }); g.restore(); text(g, "'94 8 15", w - 30, h - 40, { size: 40, color: '#ff9a40', align: 'right', weight: 700, font: 'monospace' }); }
function album(g, lt, D0) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#3a2a22'], [1, '#140e0a']]);
  g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.1) });
  fillRR(g, 90, 160, 900, 1180, 14, '#e9e0cc'); for (let i = 0; i < 4; i++) circ(g, 120, 300 + i * 260, 12, '#bba98a');
  g.save(); g.translate(540, 700); g.rotate(-0.04); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 24; fillRR(g, -360, -300, 720, 600, 6, '#fbf7ee'); g.shadowColor = 'transparent';
  g.save(); rr(g, -330, -270, 660, 540, 4); g.clip(); g.translate(-330, -270); albumPhoto(g, 660, 540); g.restore(); g.restore();
  g.restore();
}
// 寝顔を2段で比べる（上＝6歳の私、下＝リナ）
function sleepCompare(g, lt, D0) {
  bg(g, '#0a0a0e', '#050507');
  const k2 = easeOut(inv(0.25, 0.65, lt)), z = slow(lt, D0, 1.0, 1.06);
  const panel = (py, a, draw, lb) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; rr(g, 60, py, 960, 440, 24); g.clip(); draw(py); g.restore();
    g.save(); g.globalAlpha = a; g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.5)'; rr(g, 60, py, 960, 440, 24); g.stroke(); tag(g, lb, 60 + 40 + lb.length * 19, py + 50, { size: 34, bg: '#0b0d12', color: '#fff' }); g.restore();
  };
  panel(120, easeOut(inv(0, 0.3, lt)), py => { g.translate(60, py); g.translate(480, 220); g.scale(z, z); g.translate(-480, -220); albumPhoto(g, 960, 440); }, '6歳の私');
  panel(600, k2, py => { bg(g, '#141824', '#06070c'); g.translate(540, py + 220); g.scale(z, z); g.translate(-540, -(py + 220)); sleepKid(g, P.rina, kid, { x: 540, y: py + 200, s: 2.4 }); }, 'リナ');
}

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 3, title: 'お下がり',
    back: g2 => { closet(g2, { open: 1, light: 1.2 }); },
    face: g2 => { fillRR(g2, 140, 1290, 800, 84, 42, 'rgba(0,0,0,.62)'); circ(g2, 190, 1332, 16, FM.red); text(g2, 'ママ友のクローゼットに、娘の服', 220, 1334, { size: 38, color: '#fff', align: 'left', weight: 800 }); },
  });
}

// 3年前の出品（ユイが出したスタイ）
const BIB = { title: 'スタイ 3枚セット 女の子', price: '500', seller: 'yui_h', img: (p, w, h) => bibPhoto(p, w, h), desc: '4月12日生まれの娘のお下がりです。\n名前入りのスタイも付けます。' };
// カナからの取引メッセージ
const KA9 = { text: '母のノート、\n2ページ目が\n破られていました。', time: '23:52' };
const KA10 = { text: '破ったのは、\n母じゃありません。', time: '23:52' };
const torn = (q, iw, ih) => { mitsukoNote(q, iw, ih, { k: 1 }); q.save(); q.fillStyle = '#1a1820'; q.beginPath(); q.moveTo(iw * 0.62, 0); for (let i = 0; i <= 12; i++) q.lineTo(iw * 0.62 + (i % 2 ? 14 : -10), (ih * i) / 12); q.lineTo(iw, ih); q.lineTo(iw, 0); q.closePath(); q.fill(); q.restore(); };

const SHOTS = [
  // ── 冒頭：1フレーム目から、フリマの売れた記録（maki_n）
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { phone(g, lt, 2, (p, w, h) => soldList(p, w, h, { t: 9, hi: 1, count: 1 }), { z0: 1.0, z1: 1.0 }); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => soldList(p, w, h, { t: 9, hi: 1, count: 1, scroll: lerp(0, 500, ease(inv(0.3, D0, lt))) }), { z0: 1.0, z1: 1.1 }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0) { closetS(g, lt, D0, { open: inv(0, 0.9, lt), z0: 1.0, z1: 1.08 }); label(g, lt, 'ママ友のクローゼット', 0.6); subBand(g, 0.8); } },
  { at: 'k3', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['k3'], { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', mouth: 'smile', eyes: 'narrow', look: -0.2, lightFrom: 'right', z0: 1.12, z1: 1.2 }); mood(g, { dark: 0.15 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. お泊まり
  { at: 'a1', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'normal', brow: -0.4, look: 0.2 }); nameCard(g, lt, '長谷川ユイ（38）', '6年前、娘を取り違えられた'); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: g2 => gate(g2, { dim: 0.25 }), mouth: 'smile', eyes: 'narrow', look: 0.3, lightFrom: 'left' }); nameCard(g, lt, '西田マキ（33）', 'ママ友・maki_n'); } },
  { at: 'a3', finish: { vignette: 0.65 }, draw(g, lt) { lockF(g, { t: lt, date: '12月7日 月曜日', clock: '21:48', dim: 0.4, notifs: [{ t: 0.1, app: 'talk', title: 'マキ', body: '明日、メイちゃん、うちにお泊まりしない？', time: '21:48' }] }); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = inv(0.2, D0 * 0.8, lt); lockF(g, { t: 9, date: '12月7日 月曜日', clock: '21:52', dim: 0.4, notifs: [{ t: 0, app: 'talk', title: 'マキ', body: '明日、メイちゃん、うちにお泊まりしない？', time: '21:48' }] }); g.save(); g.globalAlpha = easeOut(inv(0, 0.3, lt)); fillRR(g, 120, 900, 840, 200, 40, FM.line); const s1 = 'お泊まりは、まだ早いかな。', s2 = '今から少し、行ってもいい？'; const n = Math.floor((s1.length + s2.length) * k); text(g, s1.slice(0, n), 170, 965, { size: 40, color: '#fff', align: 'left' }); text(g, s2.slice(0, Math.max(0, n - s1.length)), 170, 1035, { size: 40, color: '#fff', align: 'left' }); g.restore(); } },
  { at: 'a5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'narrow', brow: -0.5, look: -0.3, phoneLight: true, z0: 1.05, z1: 1.14 }); } },
  { at: 'a6', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['a6'], { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', mouth: 'smile', eyes: 'narrow', look: 0.2, lightFrom: 'right' }); } },
  { at: 'a7', finish: { vignette: 0.65 }, draw(g, lt, D0) { closetS(g, lt, D0, { open: lerp(0, 0.12, ease(inv(D0 * 0.5, D0, lt))), light: 0.4, z0: 1.0, z1: 1.06 }); mood(g, { dark: 0.2 }); } },

  // ── 2. クローゼット
  { at: 'b1', finish: { vignette: 0.55 }, draw(g, lt, D0) { closetS(g, lt, D0, { open: lerp(0.12, 1, ease(inv(0, 0.9, lt))), z0: 1.0, z1: 1.06 }); subBand(g, 0.7); } },
  { at: 'b2', finish: { vignette: 0.55 }, draw(g, lt, D0) { const k = ease(inv(0, D0, lt)); closetS(g, lt, D0, { open: 1, x: lerp(300, 760, k), y: lerp(380, 760, k), z0: 2.0, z1: 2.0 }); subBand(g, 0.8); } },
  { at: 'b3', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => soldList(p, w, h, { t: 9, hi: 1, count: 1 }), { x: 540, y: 700, z0: 1.15, z1: 1.2 }); g.save(); g.globalAlpha = 1 - easeOut(inv(0.4, 0.9, lt)); closet(g, { open: 1 }); g.restore(); subBand(g, 0.9); } },
  { at: 'b4', finish: { vignette: 0.65 }, draw(g, lt, D0) { closetS(g, lt, D0, { open: 1, hi: inv(D0 * 0.15, D0 * 0.15 + 0.7, lt), hand: inv(0, 0.6, lt), x: 540, y: 560, z0: 1.5, z1: 1.6 }); label(g, lt, '送ったときの袋のまま', 0.4); subBand(g, 0.9); } },
  { at: 'b5', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', eyes: 'wide', brow: -0.6, look: 0.8, z0: 1.1, z1: 1.2 }); g.save(); g.globalAlpha = 0.85 * easeOut(inv(0.2, 0.8, lt)); close(g, P.maki, { x: 980, y: 620, s: 3.4, eyes: 'narrow', mouth: 'smile', lightFrom: 'right', look: -0.6 }); g.restore(); mood(g, { dark: 0.2 }); } },
  { at: 'b6', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { makiBag(g, lt, D0, S, ['b6'], { z0: 1.0, z1: 1.06 }); } },
  { at: 'b7', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { makiBag(g, lt, D0, S, ['b7'], { eyes: 'closed', mouth: 'smile', look: 0, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.2 + 0.3 * inv(D0, D0 + 0.5, lt) }); } },

  // ── 後編の頭：クローゼットの14点
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { closetS(g, lt, D0, { open: 1, z0: 1.0, z1: 1.08 }); label(g, lt, '娘のお下がり 14点'); subBand(g, 0.8); } },

  // ── 3. 3年前
  { at: 'c1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, ['c1'], { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', eyes: 'normal', brow: -0.6, look: 0.4 }); } },
  { at: 'c2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['c2'], { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', mouth: 'line', eyes: 'normal', look: -0.1, lightFrom: 'right', z0: 1.05, z1: 1.12 }); label(g, lt, '3年前'); } },
  { at: 'c3', draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => itemPage(p, w, h, { t: lt, ...BIB, hiDesc: inv(0.4, 1.0, lt) })); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => itemPage(p, w, h, { t: 9, ...BIB }), { x: 540, y: 420, z0: 1.45, z1: 1.55 }); subBand(g, 0.9); } },
  { at: 'c5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', mouth: 'line', eyes: 'normal', look: 0.2, lightFrom: 'right', z0: 1.0, z1: 1.1 }); mood(g, { dark: 0.15 }); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: g2 => gate(g2, { dim: 0.15 }), mouth: 'smile', eyes: 'narrow', look: 0.4, lightFrom: 'left', z0: 1.0, z1: 1.08 }); mood(g, { dark: 0.3 * ease(clamp(lt / D0)) }); } },
  { at: 'c7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, ['c7'], { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', eyes: 'wide', brow: -0.6, look: 0.3, z0: 1.08, z1: 1.16 }); } },
  { at: 'c8', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['c8'], { back: darkBack, bgA: '#1a1620', bgB: '#06060a', mouth: 'line', eyes: 'closed', brow: -0.2, look: -0.4, lightFrom: 'right', z0: 1.12, z1: 1.22 }); mood(g, { dark: 0.2 }); } },

  // ── 4. 寝顔
  { at: 'night', finish: { vignette: 0.7 }, draw(g, lt) { makiRoom(g); mood(g, { dark: 0.3 }); } },
  { at: 'd1', finish: { vignette: 0.6 }, draw(g, lt, D0) { rinaSleep(g, lt, D0, {}); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = ease(inv(0, D0, lt)); rinaSleep(g, lt, D0, { cx: lerp(540, 680, k), cy: lerp(860, 1000, k), z0: 1.3, z1: 1.5 }); } },
  { at: 'd3', finish: { vignette: 0.6 }, draw(g, lt, D0) { album(g, lt, D0); label(g, lt, '実家のアルバム'); } },
  { at: 'd4', finish: { vignette: 0.6 }, draw(g, lt, D0) { sleepCompare(g, lt, D0); } },
  { at: 'd5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', eyes: 'wide', brow: -0.6, look: 0, z0: 1.15, z1: 1.3 }); mood(g, { dark: 0.15 }); } },
  { at: 'd6', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, ['d6'], { back: makiRoom, bgA: '#1e1a22', bgB: '#08070a', eyes: 'narrow', brow: -0.7, look: 0.5, z0: 1.05, z1: 1.12 }); } },
  { at: 'd7', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['d7'], { back: darkBack, bgA: '#1a1620', bgB: '#06060a', mouth: 'line', eyes: 'normal', brow: 0, look: -0.5, lightFrom: 'right', z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.15 }); } },
  { at: 'd8', finish: { vignette: 0.7 }, draw(g, lt, D0) { rinaSleep(g, lt, D0, { z0: 1.0, z1: 1.1 }); mood(g, { dark: 0.2 + 0.35 * ease(clamp(lt / D0)) }); } },

  // ── 5. 引き
  { at: 'line', finish: { vignette: 0.65 }, draw(g, lt) { lockF(g, { t: lt, date: '12月7日 月曜日', clock: '23:52', dim: 0.4, notifs: [{ t: 0.15, app: 'urica', title: 'kana_s', body: '母のノート、2ページ目が破られていました。', time: '23:52' }] }); } },
  { at: 'e1', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ img: torn, t: 0 }, { ...KA9, t: 9.1 }], hi: 1 }), { bgA: '#0c0e18', bgB: '#05060a' }); } },
  { at: 'e2', finish: { vignette: 0.7 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ img: torn, t: 0 }, { ...KA9, t: 0 }, { ...KA10, t: 9.1 }], hi: 2, scroll: lerp(0, 200, ease(inv(0, D0, lt))) }), { bgA: '#0c0e18', bgB: '#05060a', z0: 1.04, z1: 1.1 }); } },
  { at: 'e3', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'wide', brow: -0.6, look: lerp(0, -0.8, ease(inv(D0 * 0.4, D0, lt))), phoneLight: true, z0: 1.05, z1: 1.15 }); mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2', type: 'rustle', vol: 0.4 },
  { at: 'k2:end', off: -0.5, type: 'stab', vol: 0.6 },
  { at: 'k3', type: 'subdrop', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a3', type: 'ping', vol: 0.7 },
  { at: 'a4', type: 'tap3', vol: 0.35 },
  { at: 'a6', type: 'clock', vol: 0.3 },
  { at: 'a7', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'b1', type: 'rustle', vol: 0.4 },
  { at: 'b3', type: 'hit', vol: 0.55 },
  { at: 'b4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'b5', type: 'stab', vol: 0.7 },
  { at: 'b6', type: 'rustle', vol: 0.3 },
  { at: 'b7', type: 'riser', vol: 0.45 },
  { at: 'b7:end', off: 0.2, type: 'subdrop', vol: 0.6 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c2', type: 'subdrop', vol: 0.4 },
  { at: 'c3', type: 'tap3', vol: 0.3 },
  { at: 'c5', type: 'stab', vol: 0.55 },
  { at: 'c6', type: 'riser', vol: 0.4 },
  { at: 'c8', type: 'subdrop', vol: 0.55 },
  { at: 'night', type: 'clock', vol: 0.4 },
  { at: 'd3', type: 'rustle', vol: 0.3 },
  { at: 'd4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'd4', off: 0.6, type: 'stab', vol: 0.6 },
  { at: 'd5', type: 'hit', vol: 0.6 },
  { at: 'd7', type: 'riser', vol: 0.45 },
  { at: 'd7:end', off: 0.1, type: 'subdrop', vol: 0.6 },
  { at: 'line', type: 'notif', vol: 0.8 },
  { at: 'e1', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'e2', off: 0.1, type: 'notif', vol: 0.6 },
  { at: 'e3', type: 'riser', vol: 0.5 },
  { at: 'e3:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a7', mood: 'suspense' },
  { at: 'b5', mood: 'thriller' },
  { at: 'b7:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' },
  { at: 'c5', mood: 'suspense' },
  { at: 'night', mood: 'silence' },
  { at: 'd1', mood: 'calm' },
  { at: 'd4', mood: 'suspense' },
  { at: 'line', mood: 'silence' },
  { at: 'e1', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([['a6', 'その夜　マキの部屋', 2.2], ['night', '帰りぎわ', 2.2]]) });
