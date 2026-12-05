// フリマ 第1話「ネームバンド」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：家のバンドは 2,980グラム／メイはママにもパパにも似てない／マキがベビーカーのことを知っている
import { W, H, clamp, lerp, inv, ease, easeOut, noise1, fillRR, circ, line, vgrad, glow, rgba, cam, text, tag, rr } from '../../engine/core.js';
import { mood } from '../../engine/noir.js';
import { living } from '../../engine/noirsets.js';
import { FM, lockF, stroller, band, table, kiribako, techo, itemPage, tradeChat, mitsukoNote, gate } from '../../engine/furimasets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, yuiS, meiS, faceS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep01.script.js';

// 2本のネームバンド：ベビーカーから出てきたほう（手書き・足形・3240）と、うちの箱のほう（印刷・2980）
const B1 = { weight: '3240', print: false, foot: true, seed: 3 };
const B2 = { weight: '2980', print: true, foot: false };
const livingBack = g => { living(g, { dim: 0.1 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(20,14,10,.25)'], [1, 'rgba(10,8,8,.55)']]); };
const nightBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#121626'], [1, '#05060a']]); glow(g, 860, 300, 700, 'rgba(160,190,255,1)', 0.1); };
const gateBack = g => { gate(g, { dim: 0.15 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,.45)']]); };

// ポケットから出てきたネームバンド（k 0..1＝出てくる量）。後ろにベビーカーの持ち手と車輪
function pull(g, lt, k, { z = 1, y0 = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#3a3540'], [1, '#16141a']]);
  g.save(); cam(g, { x: 540, y: 900 + y0, z });
  // 奥のベビーカーのフレーム
  g.save(); g.globalAlpha = 0.55; line(g, 860, 120, 980, 1100, 26, '#9aa0ac'); fillRR(g, 760, 70, 220, 60, 30, '#30333b'); g.restore();
  // ポケットの布（下半分）
  vgrad(g, -200, 1000, W + 400, 1000, [[0, '#4a5a6e'], [1, '#2a3442']]);
  // バンド（ポケットの口から上がってくる）
  g.save(); rr(g, -300, -600, W + 600, 1640, 0); g.clip();
  band(g, 540, lerp(1150, 720, easeOut(clamp(k))), 1.05, { ...B1, rot: lerp(0.25, -0.05, easeOut(clamp(k))), curl: 1 });
  g.restore();
  // 手前のポケットの縁とステッチ
  vgrad(g, -200, 1030, W + 400, 140, [[0, '#55667c'], [1, '#3e4c5e']]);
  g.save(); g.setLineDash([18, 14]); line(g, -200, 1060, W + 200, 1060, 4, 'rgba(255,255,255,.3)'); g.restore();
  g.restore();
  tag(g, 'フリマで買った中古のベビーカー', 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8' });
}
// テーブルの上に2本（hi＝体重を囲む、pan＝上のバンド→下のバンド）
function twoBands(g, lt, D0, { z0 = 1, z1 = 1.05, hi1 = 0, hi2 = 0, y = 780, x = 540, glow1 = 0 } = {}) {
  table(g, {});
  g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) });
  if (glow1) glow(g, 540, 500, 520, 'rgba(255,170,190,1)', 0.25 * glow1);
  band(g, 540, 500, 0.95, { ...B1, rot: -0.04, hiW: hi1 });
  band(g, 540, 880, 0.95, { ...B2, rot: 0.03, hiW: hi2 });
  tag(g, 'ベビーカーのポケット', 250, 360, { size: 30, bg: '#1a1d24', color: '#fff' });
  tag(g, 'うちの箱', 190, 740, { size: 30, bg: '#1a1d24', color: '#fff' });
  g.restore();
}
// 取引メッセージ
const ME1 = { me: true, text: 'ポケットのネームバンドは、\nどこで手に入れたんですか。', time: '14:31' };
const KA1 = { text: '母の遺品です。\n母は、さくら産院の\n助産師でした。', time: '14:34' };
const KA2 = { text: '先月、亡くなりました。\n母のノートに、\nこう書いてありました。', time: '14:35' };
const KA3 = { img: (p, w, h) => mitsukoNote(p, w, h, { k: 1 }) };
const KA4 = { text: '2時50分の子のお母さんの名前、\n知りたいですか。', time: '23:12' };
const ME2 = { me: true, text: 'はい', time: '23:14' };
const KA5 = { text: '西田マキさんです。', time: '23:15' };

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 1, title: 'ネームバンド',
    back: g2 => { table(g2, {}); band(g2, 540, 1460, 1.0, { ...B1, rot: -0.06 }); stroller(g2, 900, 1900, 0.9, { pocket: 1 }); },
    face: g2 => { fillRR(g2, 140, 1290, 800, 84, 42, 'rgba(0,0,0,.62)'); circ(g2, 190, 1332, 16, FM.red); text(g2, 'フリマのベビーカーに、私の名前', 220, 1334, { size: 38, color: '#fff', align: 'left', weight: 800 }); },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、ポケットのネームバンド
  { at: 'cold', off: -0.3, finish: { vignette: 0.5 }, draw(g, lt) { pull(g, lt, 0.55 + lt * 0.3); } },
  { at: 'k1', finish: { vignette: 0.5 }, draw(g, lt, D0) { pull(g, lt, lerp(0.7, 1, ease(clamp(lt / 1.2))), { z: slow(lt, D0, 1.0, 1.18), y0: lerp(0, -160, ease(clamp(lt / D0))) }); } },
  { at: 'turn', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: livingBack, eyes: 'wide', brow: -0.5, look: 0.6, z0: 1.08, z1: 1.12 }); } },
  { at: 'k2', draw(g, lt, D0, S) { meiS(g, lt, D0, S, ['k2'], { back: livingBack, mouth: 'smile', look: -0.4, cheek: 0.3 }); } },
  { at: 'k3', finish: { vignette: 0.6 }, draw(g, lt, D0) { table(g, { dim: 0.2 }); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.25, 1.45) }); band(g, 540, 820, 1.0, { ...B1, rot: -0.04 }); g.restore(); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 2本目
  { at: 'a1', draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: livingBack, eyes: 'normal', brow: 0, mouth: 'smile' }); const a = inv(0.2, 0.5, lt); g.save(); g.globalAlpha = a; fillRR(g, 250, 190, 580, 130, 20, 'rgba(10,12,18,.88)'); text(g, '長谷川ユイ（38）', 540, 240, { size: 48, color: '#fff' }); text(g, '春に2人目が生まれる', 540, 292, { size: 30, color: '#c9c2b0' }); g.restore(); } },
  { at: 'a2', draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => itemPage(p, w, h, { t: lt, soldA: inv(0.3, 0.6, lt) })); } },
  { at: 'a3', draw(g, lt, D0) { livingBack(g); g.save(); cam(g, { x: lerp(540, 420, ease(clamp(lt / D0))), y: lerp(980, 820, ease(clamp(lt / D0))), z: slow(lt, D0, 1.0, 1.5) }); stroller(g, 600, 1500, 1.35, { pocket: 1 }); g.restore(); } },
  { at: 'a4', finish: { vignette: 0.55 }, draw(g, lt, D0) { table(g, {}); g.save(); cam(g, { x: lerp(500, 600, ease(clamp(lt / D0))), y: 820, z: slow(lt, D0, 1.5, 1.65) }); band(g, 540, 840, 1.0, { ...B1, rot: -0.03 }); g.restore(); subBand(g, 0.6); } },
  { at: 'a5', finish: { vignette: 0.6 }, draw(g, lt, D0) { table(g, { dim: 0.1 }); g.save(); cam(g, { x: 720, y: 870, z: slow(lt, D0, 1.9, 2.1) }); band(g, 540, 840, 1.0, { ...B1, rot: -0.03 }); g.restore(); subBand(g, 0.7); tag(g, '娘のメイが生まれた病院', 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'a6', draw(g, lt, D0, S) { yuiS(g, lt, D0, S, ['a6'], { back: livingBack, eyes: 'wide', brow: -0.4, look: 0.4 }); } },
  { at: 'a7', draw(g, lt, D0) { table(g, {}); g.save(); cam(g, { x: 540, y: 800, z: slow(lt, D0, 1.0, 1.06) }); kiribako(g, 540, 800, 1.2, { open: 0 }); g.restore(); } },
  { at: 'a8', draw(g, lt, D0) { table(g, {}); g.save(); cam(g, { x: 540, y: 800, z: slow(lt, D0, 1.0, 1.2) }); kiribako(g, 540, 800, 1.2, { open: ease(inv(0.1, 1.2, lt)) }); g.restore(); } },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D0) { twoBands(g, lt, D0, { z0: 1.0, z1: 1.08, glow1: 1 }); } },

  // ── 2. 体重
  { at: 'b1', draw(g, lt, D0) { twoBands(g, lt, D0, { z0: 1.08, z1: 1.14 }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { twoBands(g, lt, D0, { z0: 1.14, z1: 1.3, x: 460, y: 440 }); } },
  { at: 'b3', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = ease(inv(D0 * 0.4, D0 * 0.6, lt)); twoBands(g, lt, D0, { z0: 1.6, z1: 1.6, x: 420, y: lerp(660, 1040, k), hi1: inv(0.3, 0.9, lt), hi2: inv(D0 * 0.6, D0 * 0.6 + 0.6, lt) }); subBand(g, 0.8); } },
  { at: 'b4', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: lerp(760, 800, ease(clamp(lt / D0))), z: slow(lt, D0, 1.0, 1.12) }); techo(g, { t: lt, hi: inv(D0 * 0.45, D0 * 0.45 + 0.6, lt) }); g.restore(); subBand(g, 0.6); } },
  { at: 'b5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: livingBack, eyes: 'wide', brow: -0.6, look: -0.2, z0: 1.05, z1: 1.18 }); mood(g, { dark: 0.15 * ease(clamp(lt / D0)) }); } },

  // ── 後編の頭：フリマのベビーカーから出てきた2本目
  { at: 'c0', finish: { vignette: 0.55 }, draw(g, lt, D0) { livingBack(g); g.save(); cam(g, { x: 540, y: 960, z: slow(lt, D0, 1.0, 1.05) }); stroller(g, 760, 1560, 1.2, { pocket: 1 }); g.restore(); vgrad(g, 0, 300, W, 900, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); band(g, 500, 720, 0.85, { ...B1, rot: -0.08 }); tag(g, 'フリマで買ったベビーカー', 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); } },

  // ── 3. 出品者
  { at: 'c2', draw(g, lt, D0, S) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt, msgs: [{ ...ME1, t: 0.4 }] })); } },
  { at: 'c4', draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ ...ME1, t: 0 }, { ...KA1, t: 9.2 }], hi: 1 })); } },
  { at: 'c5', draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ ...ME1, t: 0 }, { ...KA1, t: 0 }, { ...KA2, t: 9.1 }, { ...KA3, t: 9 + D0 * 0.6 }], scroll: lerp(0, 330, ease(inv(D0 * 0.5, D0 * 0.8, lt))) })); } },
  { at: 'c6', finish: { vignette: 0.65 }, draw(g, lt, D0) { bg(g, '#120f0c', '#060505'); g.save(); cam(g, { x: 540, y: 600, z: slow(lt, D0, 1.0, 1.08) }); g.translate(100, 260); g.rotate(-0.02); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -10, -10, 900, 560, 8, '#e9dfc8'); g.shadowColor = 'transparent'; g.scale(880 / 470, 540 / 330); mitsukoNote(g, 470, 330, { k: inv(D0 * 0.45, D0 * 0.65, lt) }); g.restore(); } },
  { at: 'c7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: livingBack, eyes: 'wide', brow: -0.5, look: 0, z0: 1.1, z1: 1.2 }); } },
  { at: 'c8', draw(g, lt, D0, S) { meiS(g, lt, D0, S, ['c8'], { back: livingBack, mouth: 'line', eyes: 'normal', look: 0.3, brow: 0.3 }); } },
  { at: 'c9', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { meiS(g, lt, D0, S, [], { back: livingBack, mouth: 'smile', eyes: 'normal', look: -0.2, z0: 1.1, z1: 1.25 }); } },

  // ── 4. 引き
  { at: 'night', finish: { vignette: 0.7 }, draw(g, lt) { lockF(g, { t: lt, clock: '23:12', dim: 0.4, notifs: [] }); } },
  { at: 'd1', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 700, z: slow(lt, D0, 1.0, 1.05) }); lockF(g, { t: lt, clock: '23:12', dim: 0.4, notifs: [{ t: 0.3, title: 'kana_s さんからメッセージ', body: '取引メッセージが届きました', time: '23:12' }] }); g.restore(); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ ...KA3, t: 0 }, { ...KA4, t: 9.2 }], hi: 1 }), { bgA: '#0c0e18', bgB: '#05060a' }); } },
  { at: 'd3', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ ...KA3, t: 0 }, { ...KA4, t: 0 }, { ...ME2, t: 9 + D0 * 0.55 }] }), { bgA: '#0c0e18', bgB: '#05060a' }); } },
  { at: 'd4', finish: { vignette: 0.65 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ ...KA4, t: 0 }, { ...ME2, t: 0 }, { ...KA5, t: 9.1 }], hi: 2 }), { bgA: '#0c0e18', bgB: '#05060a', x: 540, y: lerp(560, 600, ease(clamp(lt / D0))), z0: 1.2, z1: 1.3 }); subBand(g, 0.7); } },
  { at: 'd5', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: gateBack, mouth: 'smile', eyes: 'normal', look: 0.3, lightFrom: 'left' }); const a = inv(0.3, 0.6, lt); g.save(); g.globalAlpha = a; fillRR(g, 250, 190, 580, 130, 20, 'rgba(10,12,18,.88)'); text(g, '西田マキ（33）', 540, 240, { size: 48, color: '#fff' }); text(g, 'いちばん仲のいいママ友', 540, 292, { size: 30, color: '#c9c2b0' }); g.restore(); } },
  { at: 'line', finish: { vignette: 0.65 }, draw(g, lt) { lockF(g, { t: lt, clock: '23:16', dim: 0.4, notifs: [{ t: 0.15, app: 'talk', title: 'マキ', body: 'ユイちゃん。ベビーカー、もう届いた？', time: '23:16' }] }); } },
  { at: 'd6', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 600, z: slow(lt, D0, 1.08, 1.18) }); lockF(g, { t: 9, clock: '23:16', dim: 0.4, notifs: [{ t: 0, app: 'talk', title: 'マキ', body: 'ユイちゃん。ベビーカー、もう届いた？', time: '23:16' }] }); g.restore(); subBand(g, 0.7); } },
  { at: 'd7', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'wide', brow: -0.6, look: lerp(0, -0.8, ease(inv(D0 * 0.4, D0, lt))), phoneLight: true, z0: 1.05, z1: 1.15 }); mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'rustle', vol: 0.6 },
  { at: 'cold', type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'turn', type: 'stab', vol: 0.6 },
  { at: 'k3', type: 'subdrop', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', off: 0.3, type: 'notif', vol: 0.5 },
  { at: 'a3', type: 'rustle', vol: 0.4 },
  { at: 'a4', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'a5', off: 0.4, type: 'stab', vol: 0.5 },
  { at: 'a8', type: 'boxopen', vol: 0.5 },
  { at: 'a9', type: 'hit', vol: 0.7 },
  { at: 'b2', type: 'riser', vol: 0.4 },
  { at: 'b3', off: 0.4, type: 'stab', vol: 0.45 },
  { at: 'b4', type: 'rustle', vol: 0.4 },
  { at: 'b4:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'b5', type: 'riser', vol: 0.45 },
  { at: 'b5:end', off: 0.2, type: 'subdrop', vol: 0.6 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c2', type: 'tap3', vol: 0.35 },
  { at: 'c4', off: 0.1, type: 'notif', vol: 0.6 },
  { at: 'c5', off: 0.1, type: 'notif', vol: 0.5 },
  { at: 'c6', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'c6:end', off: -0.8, type: 'stab', vol: 0.7 },
  { at: 'c7', type: 'subdrop', vol: 0.5 },
  { at: 'night', type: 'clock', vol: 0.4 },
  { at: 'd1', off: 0.3, type: 'notif', vol: 0.8 },
  { at: 'd2', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'd3', type: 'tap3', vol: 0.35 },
  { at: 'd4', off: 0.1, type: 'notif', vol: 0.6 },
  { at: 'd4', off: 0.5, type: 'hit', vol: 0.7 },
  { at: 'line', type: 'ping', vol: 0.8 },
  { at: 'd6', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'd7', type: 'riser', vol: 0.5 },
  { at: 'd7:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'calm' },
  { at: 'a7', mood: 'uneasy' },
  { at: 'b2', mood: 'suspense' },
  { at: 'b5:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' },
  { at: 'c6', mood: 'suspense' },
  { at: 'c8', mood: 'uneasy' },
  { at: 'night', mood: 'silence' },
  { at: 'd2', mood: 'tension' },
  { at: 'line', mood: 'silence' },
  { at: 'd6', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([['a7', 'その日の夕方', 2.4]]) });
