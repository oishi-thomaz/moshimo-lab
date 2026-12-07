// フリマ 第2話「ママ友」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：maki_n の14点／リナの左きき・右だけのえくぼ（ユイと同じ）／メイの目元はマキと同じ
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, vgrad, glow, rgba, cam, text, tag, rr } from '../../engine/core.js';
import { mood, close } from '../../engine/noir.js';
import { living } from '../../engine/noirsets.js';
import { kid } from '../../engine/ichisets.js';
import { FM, lockF, stroller, band, table, tradeChat, mitsukoNote, gate, soldList, bloodCard } from '../../engine/furimasets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, yuiS, meiS, faceS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep02.script.js';

// 2本のネームバンド（第1話と同じ）：ベビーカーから出てきたほう（手書き・足形・3240）と、うちの箱のほう（印刷・2980）
const B1 = { weight: '3240', print: false, foot: true, seed: 3 };
const B2 = { weight: '2980', print: true, foot: false };
const livingBack = g => { living(g, { dim: 0.1 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(20,14,10,.25)'], [1, 'rgba(10,8,8,.55)']]); };
const nightLiving = g => { living(g, { dim: 0.55 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,14,30,.45)'], [1, 'rgba(4,5,10,.75)']]); };
const nightBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#121626'], [1, '#05060a']]); glow(g, 860, 300, 700, 'rgba(160,190,255,1)', 0.1); };
const gateBack = g => { gate(g, { dim: 0.15 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,.45)']]); };
const darkBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#1a1620'], [1, '#06060a']]); glow(g, 300, 500, 600, 'rgba(255,120,130,1)', 0.08); };
const nameCard = (g, lt, a1, a2) => { const a = inv(0.2, 0.5, lt); g.save(); g.globalAlpha = a; fillRR(g, 250, 190, 580, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 240, { size: 48, color: '#fff' }); text(g, a2, 540, 292, { size: 30, color: '#c9c2b0' }); g.restore(); };

// テーブルの上に2本
function twoBands(g, lt, D0, { z0 = 1, z1 = 1.05, y = 780, x = 540, glow1 = 0 } = {}) {
  table(g, {});
  g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) });
  if (glow1) glow(g, 540, 500, 520, 'rgba(255,170,190,1)', 0.25 * glow1);
  band(g, 540, 500, 0.95, { ...B1, rot: -0.04 });
  band(g, 540, 880, 0.95, { ...B2, rot: 0.03 });
  g.restore();
}
// リナの顔（左手を振る・右にだけえくぼ）。dimple＝えくぼを赤い丸で示す 0..1、wave＝手を振る 0..1
function rinaS(g, lt, D0, S, ids = [], { dimple = 0, wave = 1, z0 = 1.0, z1 = 1.05, cx = 540, cy = 820, smile = true } = {}) {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  gateBack(g);
  g.save(); cam(g, { x: cx, y: cy, z: slow(lt, D0, z0, z1) });
  const x = 540, y = 700, r = 66 * 3.4;
  kid(g, P.rina, { x, y, s: 3.4, eyes: smile ? 'narrow' : 'normal', mouth: smile ? 'smile' : 'line', talk: tk * 0.6, lightFrom: 'left', look: 0.1 });
  // 右（見る側から左）の頬にだけ、えくぼ
  if (smile) { g.save(); g.lineWidth = 7; g.strokeStyle = 'rgba(150,70,70,.6)'; g.beginPath(); g.arc(x - r * 0.5, y + r * 0.48, r * 0.07, 0.3, 2.6); g.stroke(); g.restore(); }
  if (dimple > 0) { g.save(); g.globalAlpha = clamp(dimple); g.lineWidth = 8; g.strokeStyle = FM.red; g.beginPath(); g.arc(x - r * 0.5, y + r * 0.48, r * 0.2, 0, 7 * clamp(dimple)); g.stroke(); g.restore(); }
  // 左手（見る側から右）で手を振る
  if (wave > 0) {
    const sw = Math.sin(lt * 7) * 0.25 * wave, hx = x + r * 1.35, hy = y + r * 0.55;
    g.save(); g.translate(hx, hy + r * 1.2); g.rotate(0.25 + sw);
    fillRR(g, -r * 0.16, -r * 1.25, r * 0.32, r * 1.0, r * 0.14, P.rina.top2);
    g.translate(0, -r * 1.3); circ(g, 0, 0, r * 0.2, '#e9c7a8');
    for (let i = 0; i < 4; i++) fillRR(g, -r * 0.17 + i * r * 0.11, -r * 0.42, r * 0.09, r * 0.3, r * 0.045, '#e9c7a8');
    fillRR(g, r * 0.16, -r * 0.12, r * 0.2, r * 0.09, r * 0.045, '#e9c7a8');
    g.restore();
  }
  g.restore();
}
// タクヤの顔
const takuyaS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  nightLiving(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); close(g, P.takuya, { y: 720, s: 3.6, eyes: 'normal', brow: 0.1, mouth: 'smile', talk: tk * 0.6, lightFrom: 'right', ...o }); g.restore();
};
// 目元を2段で比べる（上＝メイ、下＝マキ）。枠の真ん中に目が来るように顔を置く
function eyesCompare(g, lt, D0) {
  bg(g, '#0a0a0e', '#050507');
  const k2 = easeOut(inv(D0 * 0.35, D0 * 0.35 + 0.4, lt)), z = slow(lt, D0, 1.0, 1.08);
  const panel = (py, a, draw, label) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; rr(g, 60, py, 960, 440, 24); g.clip(); draw(py + 220); g.restore();
    g.save(); g.globalAlpha = a; g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.5)'; rr(g, 60, py, 960, 440, 24); g.stroke(); tag(g, label, 170, py + 50, { size: 34, bg: '#0b0d12', color: '#fff' }); g.restore();
  };
  panel(120, easeOut(inv(0, 0.3, lt)), cy => { nightBack(g); g.translate(540, cy); g.scale(z, z); g.translate(-540, -cy); const r = 66 * 4.2; kid(g, P.mei, { x: 540, y: cy - r * 0.1, s: 4.2, eyes: 'normal', mouth: 'line', lightFrom: 'right' }); }, 'メイ');
  panel(600, k2, cy => { gateBack(g); g.translate(540, cy); g.scale(z, z); g.translate(-540, -cy); const r = 66 * 4.2; close(g, P.maki, { x: 540, y: cy - r * 0.1, s: 4.2, eyes: 'normal', mouth: 'smile', lightFrom: 'left' }); }, 'マキ');
}

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 2, title: 'ママ友',
    back: g2 => { gate(g2, { dim: 0.3 }); g2.save(); cam(g2, { x: 540, y: 1500, z: 1.0 }); close(g2, P.maki, { x: 540, y: 1560, s: 3.0, eyes: 'normal', mouth: 'smile', lightFrom: 'left', look: 0.2 }); g2.restore(); },
    face: g2 => { fillRR(g2, 140, 1290, 800, 84, 42, 'rgba(0,0,0,.62)'); circ(g2, 190, 1332, 16, FM.red); text(g2, '娘を取り違えた相手は、ママ友', 220, 1334, { size: 38, color: '#fff', align: 'left', weight: 800 }); },
  });
}

// 取引メッセージ（第1話の続き）
const KA5 = { text: '西田マキさんです。', time: '23:15' };
const ME1 = { me: true, text: '西田さんは、どうして\nベビーカーのことを\n知ってるんですか。', time: '23:31' };
const KA6 = { text: 'ごめんなさい。\n1週間前、西田さんにも\n連絡しました。', time: '23:40' };
const KA7 = { text: '西田さんは、\nこう言いました。', time: '23:41' };
const KA8 = { text: '「ユイちゃんには、言わないで」', time: '23:41' };

const SHOTS = [
  // ── 冒頭：1フレーム目から、2本のネームバンド
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { twoBands(g, lt, 2, { z0: 1.0, z1: 1.0, glow1: 1 }); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { twoBands(g, lt, D0, { z0: 1.0, z1: 1.12, glow1: 1 }); tag(g, '6年前に取り違えられた娘', 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); subBand(g, 0.6); } },
  { at: 'k2', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: gateBack, mouth: 'smile', eyes: 'normal', look: 0.3, lightFrom: 'left', z0: 1.0, z1: 1.08 }); tag(g, 'もう1人の母親', 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'k3', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['k3'], { back: gateBack, mouth: 'smile', eyes: 'narrow', look: 0.1, lightFrom: 'left', z0: 1.1, z1: 1.18 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 言わないで
  { at: 'a1', finish: { vignette: 0.55 }, draw(g, lt, D0) { livingBack(g); g.save(); cam(g, { x: 540, y: 960, z: slow(lt, D0, 1.0, 1.05) }); stroller(g, 760, 1560, 1.2, { pocket: 1 }); g.restore(); band(g, 500, 760, 0.85, { ...B1, rot: -0.08 }); nameCard(g, lt, '長谷川ユイ（38）', 'フリマでベビーカーを買った'); } },
  { at: 'a2', draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ img: (q, iw, ih) => mitsukoNote(q, iw, ih, { k: 1 }), t: 0 }, { ...KA5, t: 0 }], hi: 1 })); } },
  { at: 'a3', finish: { vignette: 0.65 }, draw(g, lt) { lockF(g, { t: lt, clock: '23:16', dim: 0.4, notifs: [{ t: 0.15, app: 'talk', title: 'マキ', body: 'ユイちゃん。ベビーカー、もう届いた？', time: '23:16' }] }); } },
  { at: 'a4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'wide', brow: -0.6, look: -0.4, phoneLight: true, z0: 1.05, z1: 1.12 }); } },
  { at: 'a5', draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ ...KA5, t: 0 }, { ...ME1, t: 9.3 }] }), { bgA: '#0c0e18', bgB: '#05060a' }); } },
  { at: 'a6', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ ...KA5, t: 0 }, { ...ME1, t: 0 }, { ...KA6, t: 9.15 }], hi: 2 }), { bgA: '#0c0e18', bgB: '#05060a' }); } },
  { at: 'a7', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ ...KA5, t: 0 }, { ...ME1, t: 0 }, { ...KA6, t: 0 }, { ...KA7, t: 9.1 }, { ...KA8, t: 9 + D0 * 0.7 }], scroll: lerp(0, 230, ease(inv(0, D0, lt))) }), { bgA: '#0c0e18', bgB: '#05060a' }); } },
  { at: 'a8', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['a8'], { back: darkBack, bgA: '#1a1620', bgB: '#06060a', mouth: 'line', eyes: 'narrow', brow: -0.3, look: -0.3, lightFrom: 'left', phoneLight: true, z0: 1.12, z1: 1.22 }); mood(g, { dark: 0.2 }); tag(g, '1週間前', 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: gateBack, mouth: 'smile', eyes: 'narrow', look: 0.2, lightFrom: 'left', z0: 1.0, z1: 1.1 }); tag(g, 'この1週間', 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.2, 0.5, lt) }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 2. 売れた記録
  { at: 'b1', draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => soldList(p, w, h, { t: lt })); } },
  { at: 'b2', draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => soldList(p, w, h, { t: 9, scroll: lerp(0, 1350, ease(inv(0.2, D0, lt))) })); } },
  { at: 'b3', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => soldList(p, w, h, { t: lt + 9, count: 1, scroll: lerp(1350, 0, ease(inv(0, 0.6, lt))) }), { x: 540, y: 420, z0: 1.3, z1: 1.36 }); subBand(g, 0.9); } },
  { at: 'b4', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => soldList(p, w, h, { t: 9, hi: inv(0.3, 1.2, lt) }), { x: 520, y: 640, z0: 1.25, z1: 1.35 }); subBand(g, 0.9); } },
  { at: 'b5', finish: { vignette: 0.7 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => soldList(p, w, h, { t: 9, hi: 1, scroll: lerp(0, 600, ease(inv(0, D0, lt))) }), { x: 440, y: 470, z0: 1.8, z1: 1.95 }); subBand(g, 0.97); } },
  { at: 'b6', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: gateBack, mouth: 'smile', eyes: 'normal', look: 0.4, lightFrom: 'left', z0: 1.05, z1: 1.2 }); nameCard(g, lt, '西田マキ（33）', 'maki_n'); mood(g, { dark: 0.15 + 0.2 * ease(clamp(lt / D0)) }); } },

  // ── 後編の頭：ママ友が買っていたお下がり
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => soldList(p, w, h, { t: 9, hi: 1, count: 1 })); } },

  // ── 3. 幼稚園の門
  { at: 'c1', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: gateBack, mouth: 'smile', eyes: 'narrow', look: 0.3, lightFrom: 'left' }); } },
  { at: 'c2', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['c2'], { back: gateBack, mouth: 'smile', eyes: 'normal', look: 0.5, lightFrom: 'left', z0: 1.05, z1: 1.12 }); } },
  { at: 'c3', draw(g, lt, D0, S) { yuiS(g, lt, D0, S, ['c3'], { back: gateBack, mouth: 'smile', eyes: 'normal', brow: -0.3, look: -0.4 }); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: gateBack, mouth: 'line', eyes: 'normal', brow: -0.5, look: 0.2, z0: 1.1, z1: 1.18 }); } },
  { at: 'c5', draw(g, lt, D0, S) { rinaS(g, lt, D0, S, ['c5'], {}); nameCard(g, lt, '西田リナ（6）', 'マキの娘・メイの親友'); } },
  { at: 'c6', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { const k = ease(inv(D0 * 0.45, D0 * 0.6, lt)); rinaS(g, lt, D0, S, [], { dimple: inv(D0 * 0.6, D0 * 0.6 + 0.6, lt), z0: 1.0, z1: 1.0, cx: lerp(820, 420, k), cy: lerp(760, 860, k) }); } },
  { at: 'c7', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: gateBack, eyes: 'wide', brow: -0.6, look: 0, z0: 1.15, z1: 1.3 }); mood(g, { dark: 0.15 }); } },

  // ── 4. 血液型
  { at: 'night', finish: { vignette: 0.7 }, draw(g, lt) { nightLiving(g); } },
  { at: 'd1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, ['d1'], { back: nightLiving, bgA: '#1a1a24', bgB: '#06060a', eyes: 'normal', brow: -0.3, look: 0.4, mouth: 'line' }); } },
  { at: 'd2', draw(g, lt, D0, S) { takuyaS(g, lt, D0, S, ['d2'], { look: -0.3 }); nameCard(g, lt, '長谷川タクヤ（40）', 'ユイの夫'); } },
  { at: 'd3', finish: { vignette: 0.6 }, draw(g, lt) { bg(g, '#14161e', '#06070a'); bloodCard(g, { t: lt }); } },
  { at: 'd4', finish: { vignette: 0.65 }, draw(g, lt, D0) { bg(g, '#14161e', '#06070a'); g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.06) }); bloodCard(g, { t: 9, k: inv(0.2, 0.6, lt), x: inv(D0 * 0.55, D0 * 0.55 + 0.4, lt) }); g.restore(); } },
  { at: 'd5', draw(g, lt, D0, S) { takuyaS(g, lt, D0, S, ['d5'], { eyes: 'narrow', look: 0.2, z0: 1.05, z1: 1.1 }); } },
  { at: 'd6', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { meiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'closed', mouth: 'line', look: 0, z0: 1.0, z1: 1.12 }); } },
  { at: 'd7', finish: { vignette: 0.6 }, draw(g, lt, D0) { eyesCompare(g, lt, D0); } },

  // ── 5. 引き
  { at: 'line', finish: { vignette: 0.65 }, draw(g, lt) { lockF(g, { t: lt, date: '12月7日 月曜日', clock: '21:48', dim: 0.4, notifs: [{ t: 0.15, app: 'talk', title: 'マキ', body: '明日、メイちゃん、うちにお泊まりしない？', time: '21:48' }] }); } },
  { at: 'e1', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 620, z: slow(lt, D0, 1.0, 1.05) }); lockF(g, { t: 9, date: '12月7日 月曜日', clock: '21:48', dim: 0.4, notifs: [{ t: 0, app: 'talk', title: 'マキ', body: '明日、メイちゃん、うちにお泊まりしない？', time: '21:48' }] }); g.restore(); subBand(g, 0.7); } },
  { at: 'e2', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 960, z: slow(lt, D0, 1.0, 1.02) }); lockF(g, { t: lt + 9, date: '12月7日 月曜日', clock: '21:48', dim: 0.4, notifs: [{ t: 0, app: 'talk', title: 'マキ', body: '明日、メイちゃん、うちにお泊まりしない？', time: '21:48' }, { t: 9.1, app: 'talk', title: 'マキ', body: 'リナが、どうしてもって。', time: '21:48' }] }); g.restore(); subBand(g, 0.7); } },
  { at: 'e3', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'wide', brow: -0.6, look: lerp(0, -0.8, ease(inv(D0 * 0.4, D0, lt))), phoneLight: true, z0: 1.05, z1: 1.15 }); mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2', type: 'stab', vol: 0.6 },
  { at: 'k3', type: 'subdrop', vol: 0.45 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', off: 0.2, type: 'notif', vol: 0.5 },
  { at: 'a3', type: 'ping', vol: 0.7 },
  { at: 'a4', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'a5', type: 'tap3', vol: 0.35 },
  { at: 'a6', off: 0.1, type: 'notif', vol: 0.6 },
  { at: 'a7', off: 0.1, type: 'notif', vol: 0.5 },
  { at: 'a8', type: 'stab', vol: 0.7 },
  { at: 'a9', type: 'riser', vol: 0.4 },
  { at: 'a9:end', off: 0.1, type: 'subdrop', vol: 0.5 },
  { at: 'b1', type: 'tap3', vol: 0.3 },
  { at: 'b2', type: 'rustle', vol: 0.3 },
  { at: 'b3', off: 0.3, type: 'hit', vol: 0.5 },
  { at: 'b4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'b5', type: 'stab', vol: 0.7 },
  { at: 'b6', type: 'riser', vol: 0.45 },
  { at: 'b6:end', off: 0.2, type: 'subdrop', vol: 0.6 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c5', off: 0.2, type: 'ping', vol: 0.3 },
  { at: 'c6:end', off: -0.6, type: 'stab', vol: 0.55 },
  { at: 'c7', type: 'subdrop', vol: 0.5 },
  { at: 'night', type: 'clock', vol: 0.4 },
  { at: 'd3', type: 'tap3', vol: 0.3 },
  { at: 'd4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'd4:end', off: -0.7, type: 'hit', vol: 0.7 },
  { at: 'd6', type: 'riser', vol: 0.4 },
  { at: 'd7', off: 0.6, type: 'stab', vol: 0.65 },
  { at: 'line', type: 'ping', vol: 0.8 },
  { at: 'e1', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'e2', off: 0.1, type: 'ping', vol: 0.6 },
  { at: 'e3', type: 'riser', vol: 0.5 },
  { at: 'e3:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a6', mood: 'suspense' },
  { at: 'a9:end', mood: 'silence' },
  { at: 'b1', mood: 'uneasy' },
  { at: 'b4', mood: 'suspense' },
  { at: 'b6:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' },
  { at: 'c1', mood: 'calm' },
  { at: 'c6', mood: 'uneasy' },
  { at: 'night', mood: 'silence' },
  { at: 'd1', mood: 'uneasy' },
  { at: 'd3', mood: 'suspense' },
  { at: 'line', mood: 'silence' },
  { at: 'e1', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([['c1', '次の朝', 2.2], ['night', 'その夜', 2.2]]) });
