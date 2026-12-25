// 家計簿 第1話「家賃」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：毎月25日の 給料 と 家賃／テーブルのタッパーとタブレット／画面を見ない夫／私の字／3本目の鍵／夫の分がない部屋
import { W, H, clamp, lerp, inv, ease, fillRR, vgrad, glow, cam, text, tag } from '../../engine/core.js';
import { mood, figure } from '../../engine/noir.js';
import { bedroom } from '../../engine/classsets.js';
import { callView } from '../../engine/okihaisets.js';
import { KB, dayView, entryView, rentList, livingK, tableTop, hiyori, officeK, contract, keyCase, door2, room2, futons, bowls, slippers, genkan2 } from '../../engine/kakeibosets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, sachiS, faceS, tokiS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep01.script.js';

const night = { bgA: '#181424', bgB: '#06050a' };
const liv = { back: g => livingK(g), bgA: '#4a4048', bgB: '#1c181e' };
const bed = { back: g => bedroom(g, { glowA: 1 }), ...night };
const off = { back: g => officeK(g), bgA: '#d4d8d6', bgB: '#8a8e8c' };
const out = { back: g => hiyori(g, { dim: 0.25 }), bgA: '#b4c6d6', bgB: '#a49c8c' };
const rm = { back: g => room2(g, { dim: 0.45, futon: 0 }), bgA: '#4a463e', bgB: '#22211a' };
const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...night, ...o });
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#e4d6fa' }); g.restore(); };
const lab = (g, lt, s, y = 230, o = {}) => tag(g, s, 540, y, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt), ...o });
// 場面全体を寄せる・動かす
const pan = (g, lt, D0, a, b, draw) => { const k = ease(clamp(lt / Math.max(D0, 0.1))); g.save(); cam(g, { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k) }); draw(g); g.restore(); };
const toki = (g, o = {}) => figure(g, P.tokiko, { x: 540, y: 1225, s: 1.75, lightFrom: 'left', ...o });

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 1, title: '家賃',
    back: g2 => { livingK(g2, { lamp: 0.6 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); text(g2, '夫婦の家計簿に、知らない部屋', 540, 1304, { size: 42, color: '#fff' });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 130, 1380, 820, 290, 28, '#fff'); g2.restore(); fillRR(g2, 130, 1380, 22, 290, 11, KB.app);
      text(g2, '12月25日（金）', 190, 1432, { size: 32, color: KB.sub, align: 'left' });
      text(g2, '家賃', 190, 1522, { size: 78, color: KB.red, align: 'left', weight: 900 }); text(g2, '−68,000円', 900, 1522, { size: 78, color: KB.red, align: 'right', weight: 900 });
      text(g2, '入れた人　私', 190, 1618, { size: 42, color: KB.text, align: 'left', weight: 900 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、夜のサチの顔（スマホの光）
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sachiS(g, lt, 1, S, [], { ...bed, eyes: 'wide', brow: -0.5, look: 0.1, phoneLight: true, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) {
    if (lt < 1.3) sachiS(g, lt, D0, S, [], { ...bed, eyes: 'wide', brow: -0.5, look: 0.1, phoneLight: true, z0: 1.1, z1: 1.2 });
    else nphone(g, lt - 1.3, D0 - 1.3, (p, w, h) => dayView(p, w, h, { t: lt + 9, hi: 1, hiK: inv(1.6, 2, lt) }), { y: lerp(960, 820, ease(inv(1.3, D0, lt))), z0: 1.0, z1: 1.18 });
  } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['k2'], { ...bed, eyes: 'wide', brow: -0.6, look: 0, phoneLight: true, z0: 1.15, z1: 1.25 }); } },
  { at: 'k3', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => entryView(p, w, h, { t: lt + 9, amtK: inv(D0 * 0.5, D0 * 0.55, lt), whoK: inv(0.3, 0.6, lt) }), { y: lerp(900, 800, ease(clamp(lt / D0))), z0: 1.05, z1: 1.2 }); subBand(g, 0.6); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 毎月25日
  { at: 'a1', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...liv, eyes: 'normal', brow: 0, mouth: 'line', lightFrom: 'right' }); card(g, lt, '高瀬サチ（35）', '夫と、6歳の娘と、3人暮らし'); } },
  { at: 'a2', draw(g, lt, D0) { pan(g, lt, D0, [540, 880, 1.12], [540, 900, 1.02], g2 => tableTop(g2, { t: lt })); lab(g, lt, '12月26日　夜'); } },
  { at: 'a3', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => dayView(p, w, h, { t: lt + 9, hi: lt < D0 * 0.62 ? 0 : 1, hiK: lt < D0 * 0.62 ? inv(D0 * 0.3, D0 * 0.4, lt) : inv(D0 * 0.62, D0 * 0.7, lt) }), { y: lerp(960, 760, ease(clamp(lt / D0))), z0: 1.0, z1: 1.25 }); } },
  { at: 'a4', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...liv, eyes: 'narrow', brow: 0.3, look: 0.3, mouth: 'frown', lightFrom: 'right' }); lab(g, lt, '3年前に買った、この家'); } },
  { at: 'a5', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['a5'], { ...liv, eyes: 'normal', brow: -0.3, look: 0.6, lightFrom: 'right', z0: 1.05, z1: 1.08 }); } },
  { at: 'a6', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuuji', ['a6'], { ...liv, eyes: 'normal', brow: 0.3, mouth: 'smile', look: -0.4 }); card(g, lt, '高瀬ユウジ（38）', 'サチの夫'); } },
  { at: 'a7', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuuji', [], { ...liv, eyes: 'narrow', brow: -0.2, mouth: 'line', look: 0.9, turn: 0.5, sweat: lt, z0: 1.05, z1: 1.18 }); } },
  { at: 'a8', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => rentList(p, w, h, { t: lt, shown: lerp(1, 9.9, inv(0.1, D0 * 0.72, lt)) })); } },
  { at: 'a9', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => entryView(p, w, h, { t: lt + 9, memoK: inv(0.3, 0.7, lt) }), { y: lerp(940, 860, ease(clamp(lt / D0))), z0: 1.0, z1: 1.15 }); } },
  { at: 'a10', finish: { vignette: 0.55 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 800, 1.0], [420, 860, 1.25], g2 => hiyori(g2, { t: lt, dim: 0.35, hiK: inv(D0 * 0.45, D0 * 0.7, lt) })); lab(g, lt, 'ひより荘'); } },
  { at: 'a11', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['a11'], { ...liv, eyes: 'normal', brow: -0.5, look: -0.3, lightFrom: 'right' }); lab(g, lt, '管理会社に、電話'); } },
  { at: 'a12', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => { callView(p, w, h, { t: lt, name: 'ひより荘 管理会社', sub: '通話中', sec: 24, av: '管', col: KB.app }); }, { y: lerp(960, 900, ease(clamp(lt / D0))), z0: 1.0, z1: 1.12 }); const a = inv(D0 * 0.5, D0 * 0.62, lt); if (a > 0) tag(g, '契約者　高瀬サチ 様', 540, 150, { size: 54, bg: KB.red, color: '#fff', alpha: a }); } },
  { at: 'a13', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...liv, eyes: 'wide', brow: -0.7, look: 0, mouth: 'open', lightFrom: 'right', z0: 1.12, z1: 1.3 }); mood(g, { dark: 0.3 * ease(clamp(lt / D0)) }); } },

  // ── 中編の頭（人の顔から）
  { at: 'b0', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...bed, eyes: 'wide', brow: -0.5, look: 0.2, phoneLight: true, z0: 1.05, z1: 1.14 }); lab(g, lt, 'ひより荘 2号室　契約者：私', 230, { bg: KB.red }); } },

  // ── 2. 契約書と、鍵
  { at: 'b1', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...off, eyes: 'normal', brow: -0.3, look: 0.4, mouth: 'line' }); lab(g, lt, '夫には、言っていない'); } },
  { at: 'b2', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'kanri', ['b2'], { ...off, eyes: 'normal', brow: 0.2, mouth: 'smile', look: -0.2 }); card(g, lt, '管理会社の人', 'ひより荘の担当'); } },
  { at: 'b3', draw(g, lt, D0) { pan(g, lt, D0, [540, 960, 1.0], [540, 800, 1.12], g2 => contract(g2, { t: lt, hiInfo: inv(0.4, 0.8, lt) })); subBand(g, 0.9); } },
  { at: 'b4', finish: { vignette: 0.65 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 860, 1.1], [560, 1130, 1.5], g2 => contract(g2, { t: lt })); subBand(g, 0.9); } },
  { at: 'b5', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { if (lt < D0 * 0.45) { pan(g, lt, D0, [560, 1130, 1.5], [560, 1130, 1.62], g2 => contract(g2, { t: lt, hiName: inv(0.1, 0.4, lt) })); subBand(g, 0.9); } else { sachiS(g, lt - D0 * 0.45, D0 * 0.55, S, [], { ...off, eyes: 'wide', brow: -0.7, look: 0, mouth: 'open', z0: 1.12, z1: 1.28 }); mood(g, { dark: 0.25 }); } } },
  { at: 'b6', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['b6'], { ...off, eyes: 'wide', brow: -0.6, look: 0.4 }); } },
  { at: 'b7', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'kanri', ['b7'], { ...off, eyes: 'normal', brow: 0.4, mouth: 'line', look: -0.3, z0: 1.03, z1: 1.12 }); lab(g, lt, '鍵は、渡してある', 230, { bg: KB.red, alpha: inv(D0 * 0.6, D0 * 0.72, lt) }); } },
  { at: 'b8', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...off, eyes: 'narrow', brow: -0.4, look: -0.5, mouth: 'frown', z0: 1.08, z1: 1.14 }); } },
  { at: 'b9', finish: { vignette: 0.55 }, draw(g, lt, D0) { if (lt < D0 * 0.45) pan(g, lt, D0 * 0.45, [480, 820, 1.05], [400, 860, 1.3], g2 => hiyori(g2, { t: lt })); else pan(g, lt - D0 * 0.45, D0 * 0.55, [540, 800, 1.0], [540, 640, 1.3], g2 => door2(g2, { t: lt, plate: inv(D0 * 0.6, D0 * 0.72, lt) })); } },
  { at: 'b10', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...out, eyes: 'normal', brow: -0.5, lookY: 0.7, mouth: 'line', z0: 1.05, z1: 1.12 }); } },
  { at: 'b11', finish: { vignette: 0.55 }, draw(g, lt, D0) { const k = lt / D0; pan(g, lt, D0, [540, 900, 1.0], [640, 860, 1.14], g2 => keyCase(g2, { t: lt, n: 3, hiK: inv(0.5, 0.6, k) })); const s = k < 0.24 ? '家の鍵' : k < 0.48 ? '自転車の鍵' : 'この1本は？'; lab(g, 9, s, 150, { size: 46, bg: k < 0.48 ? '#0b0d12' : KB.red }); subBand(g, 0.7); } },
  { at: 'b13', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['b13'], { ...out, eyes: 'wide', brow: -0.7, look: 0.2, z0: 1.12, z1: 1.2 }); } },
  { at: 'b12', finish: { vignette: 0.7 }, draw(g, lt, D0) { pan(g, lt, D0, [660, 860, 1.35], [720, 880, 1.7], g2 => door2(g2, { t: lt, key: inv(0, D0 * 0.4, lt), turn: ease(inv(D0 * 0.55, D0 * 0.95, lt)) })); subBand(g, 0.8); } },

  // ── 後編の頭（人の顔から）
  { at: 'c0', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { if (lt < D0 * 0.42) sachiS(g, lt, D0, S, [], { ...out, eyes: 'wide', brow: -0.6, look: 0.1, z0: 1.08, z1: 1.16 }); else pan(g, lt - D0 * 0.42, D0 * 0.58, [640, 860, 1.12], [700, 860, 1.3], g2 => { keyCase(g2, { t: lt, hiK: 1 }); }); subBand(g, lt < D0 * 0.42 ? 0 : 0.7); } },

  // ── 3. 2号室
  { at: 'c1', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['c1'], { back: g2 => genkan2(g2, { open: 1 }), eyes: 'wide', brow: -0.6, look: -0.2, z0: 1.0, z1: 1.06 }); } },
  { at: 'c2', finish: { vignette: 0.55 }, draw(g, lt, D0) { pan(g, lt, D0, [400, 860, 1.25], [600, 900, 1.06], g2 => room2(g2, { t: lt, dim: 0.35 })); lab(g, lt, 'ひより荘　2号室'); } },
  { at: 'c3', finish: { vignette: 0.5 }, draw(g, lt, D0) { pan(g, lt, D0, [500, 880, 1.08], [540, 880, 1.02], g2 => futons(g2, { k2: inv(D0 * 0.35, D0 * 0.5, lt) })); } },
  { at: 'c4', finish: { vignette: 0.5 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 860, 1.0], [580, 780, 1.18], g2 => bowls(g2, { tagK: inv(D0 * 0.4, D0 * 0.55, lt) })); subBand(g, 0.6); } },
  { at: 'c5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { if (lt < D0 * 0.62) { pan(g, lt, D0 * 0.62, [540, 860, 1.0], [540, 680, 1.3], g2 => slippers(g2, { hiK: inv(D0 * 0.3, D0 * 0.42, lt) })); subBand(g, 0.8); } else sachiS(g, lt - D0 * 0.62, D0 * 0.38, S, [], { ...rm, eyes: 'wide', brow: -0.7, lookY: 0.4, mouth: 'open', z0: 1.12, z1: 1.2 }); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [560, 880, 0.98], [560, 840, 1.02], g2 => slippers(g2, { big: 1, foot: ease(inv(D0 * 0.35, D0 * 0.75, lt)) })); subBand(g, 0.8); } },
  { at: 'c7', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { if (lt < D0 * 0.55) pan(g, lt, D0 * 0.55, [540, 900, 1.15], [540, 900, 1.0], g2 => room2(g2, { t: lt, dim: 0.4 })); else sachiS(g, lt - D0 * 0.55, D0 * 0.45, S, [], { ...rm, eyes: 'wide', brow: -0.6, look: 0.5, mouth: 'line', z0: 1.08, z1: 1.18 }); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },

  // ── 4. 引き
  { at: 'click', finish: { vignette: 0.7 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 860, 1.1], [660, 760, 1.4], g2 => genkan2(g2, { t: lt, knob: ease(inv(0.25, 0.6, lt)) })); } },
  { at: 'd1', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { if (lt < D0 * 0.4) sachiS(g, lt, D0, S, [], { ...rm, eyes: 'wide', brow: -0.8, look: 0.8, mouth: 'open', z0: 1.12, z1: 1.18 }); else pan(g, lt - D0 * 0.4, D0 * 0.6, [540, 860, 1.05], [540, 840, 1.12], g2 => genkan2(g2, { t: lt, knob: 1, open: ease(inv(D0 * 0.55, D0 + 0.3, lt)) * 0.5 })); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 860, 1.05], [540, 700, 1.35], g2 => genkan2(g2, { t: lt, open: lerp(0.5, 1, ease(inv(0, 0.8, lt))), draw: g3 => toki(g3) })); lab(g, lt, '夫の母　高瀬トキコ（67）', 150, { alpha: inv(D0 * 0.5, D0 * 0.65, lt), bg: KB.enji }); } },
  { at: 'd3', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['d3'], { back: g2 => genkan2(g2, { open: 1 }), look: 0, z0: 1.0, z1: 1.06 }); } },
  { at: 'd4', finish: { vignette: 0.68 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['d4'], { back: g2 => genkan2(g2, { open: 1 }), look: 0, brow: 0.5, z0: 1.1, z1: 1.18 }); } },
  { at: 'd5', finish: { vignette: 0.78 }, draw(g, lt, D0, S) {
    const k = S.Le('d5') - 0.05;
    if (lt < k) tokiS(g, lt, D0, S, ['d5'], { back: g2 => genkan2(g2, { open: 1 }), look: 0, brow: 0.6, eyes: 'normal', z0: 1.2, z1: 1.36 });
    else { sachiS(g, lt - k, 1.2, S, [], { ...rm, eyes: 'wide', brow: -0.8, look: 0, mouth: 'open', z0: 1.15, z1: 1.3 }); mood(g, { dark: 0.15 + inv(0.4, 1.2, lt - k) * 0.8 }); }
  } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'ping', vol: 0.7 }, { at: 'cold', off: 0.1, type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'k1', off: 1.3, type: 'stab', vol: 0.5 },
  { at: 'k3', type: 'subdrop', vol: 0.6 }, { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'tap3', vol: 0.35 }, { at: 'a3:end', off: -0.7, type: 'stab', vol: 0.6 },
  { at: 'a7', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'a8', type: 'riser', vol: 0.4 },
  { at: 'a9', off: 0.4, type: 'hit', vol: 0.6 }, { at: 'a10:end', off: -0.6, type: 'stab', vol: 0.5 },
  { at: 'a11', off: -0.2, type: 'pickup', vol: 0.5 }, { at: 'a12:end', off: -1.2, type: 'hit', vol: 0.7 }, { at: 'a13', type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 }, { at: 'b2', type: 'rustle', vol: 0.5 }, { at: 'b4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'b5:end', off: -0.8, type: 'stab', vol: 0.7 }, { at: 'b7:end', off: -0.8, type: 'hit', vol: 0.6 },
  { at: 'b9', type: 'steps', vol: 0.35 }, { at: 'b11', type: 'riser', vol: 0.45 }, { at: 'b11:end', off: -0.9, type: 'stab', vol: 0.7 },
  { at: 'b12', type: 'chain', vol: 0.3 }, { at: 'b12:end', off: -0.1, type: 'unlock', vol: 0.9 },
  { at: 'c0', type: 'hit', vol: 0.5 }, { at: 'c1', type: 'creak', vol: 0.5 }, { at: 'c3', type: 'rustle', vol: 0.35 },
  { at: 'c5', type: 'heartbeat', dur: 4, vol: 0.5 }, { at: 'c5:end', off: -1.2, type: 'stab', vol: 0.7 }, { at: 'c7:end', off: -0.6, type: 'subdrop', vol: 0.6 },
  { at: 'click', off: 0.3, type: 'unlock', vol: 1 }, { at: 'd1:end', off: -0.4, type: 'creak', vol: 0.6 }, { at: 'd2:end', off: -1.0, type: 'stab', vol: 0.7 },
  { at: 'd4', type: 'heartbeat', dur: 4, vol: 0.5 }, { at: 'd5', type: 'riser', vol: 0.45 }, { at: 'd5:end', type: 'impact', vol: 0.8 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a8', mood: 'suspense' }, { at: 'a13:end', mood: 'silence' },
  { at: 'b0', mood: 'tension' }, { at: 'b1', mood: 'uneasy' }, { at: 'b4', mood: 'suspense' }, { at: 'b12:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' }, { at: 'c5', mood: 'suspense' }, { at: 'click', mood: 'silence' }, { at: 'd2', mood: 'thriller' }, { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
