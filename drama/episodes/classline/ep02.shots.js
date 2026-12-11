// クラスLINE 第2話「既読」— 映像・効果音・BGM
// 回収：画面写真の背景のひまわり＝写したのはひな／運動会のアイコン＝共有アルバムの写真／メンバーに小野ユキがいない＝11/26 に退会させられていた
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood } from '../../engine/noir.js';
import { lockF } from '../../engine/furimasets.js';
import { KL, avatar, groupChat, memberList, MEMBERS, secretShot, bedroom, kGate, photoView, cameraRoll, cellShot, cellSun, cellSora, cellKids, sharedAlbum, aptDoor } from '../../engine/classsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, mihoS, hinaS, faceS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep02.script.js';

const DATE = '12月10日 木曜日';
const dark = { bgA: '#0c1020', bgB: '#03040a' };
const day = { bgA: '#2a2e36', bgB: '#14161c' };
const gateBack = g => { kGate(g, { dim: 0.12 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.4)']]); };
// 家（夜・リビングの暖かい明かり）
const homeBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#4a3a30'], [1, '#1a1410']]); fillRR(g, 680, 200, 300, 460, 10, '#2a3348'); line(g, 830, 200, 830, 660, 8, '#5a4a3c'); glow(g, 300, 300, 700, 'rgba(255,200,140,1)', 0.18); };
const aptBack = g => { aptDoor(g, { dusk: 0.55 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,.5)']]); };
const SHOT = { who: 'miho', name: '佐伯ミホ', img: (p, w, h) => { p.save(); p.scale(w / 768, h / 968); secretShot(p, 768, 968, {}); p.restore(); }, iw: 300, ih: 378, time: '2:16' };
const shotImg = (p, w, h) => { p.save(); const s = Math.min(w / 768, h / 968); p.translate((w - 768 * s) / 2, (h - 968 * s) / 2); p.scale(s, s); secretShot(p, 768, 968, {}); p.restore(); };
const chat = (lt, msgs, o = {}) => (p, w, h) => groupChat(p, w, h, { t: lt + 9, msgs, ...o });
// 写真アプリの一覧（ひなの絵と2人の写真のあいだに、あの画面写真）
const kidsC = k => (p, cw) => cellKids(p, cw, k);
const ROLL = [cellSun, kidsC(1), cellSora, kidsC(0), cellShot, cellSun, kidsC(2), cellSun, kidsC(1), cellSun, kidsC(0), cellSun];
const ALBUM = [cellShot, kidsC(0), cellSun, kidsC(1), cellSora, kidsC(2), cellSun, kidsC(0), cellSun];
// 名前の札
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#d8d0b0' }); g.restore(); };
// 11月26日のクラスLINE（思い出・少しくすませる）
const N26 = [
  { t: 0, who: 'reika', name: '桐島レイカ', text: 'ユキさん、引っ越すらしいので\n抜けてもらいました🌻', time: '21:12' },
  { t: 0, sys: '桐島レイカが小野ユキを退会させました' },
  { t: 0, who: 'natsumi', name: '森川ナツミ', text: '了解です', time: '21:14' },
];
// 今朝のクラスLINE（ナツミさんが送ってきた画面写真）
const TODAY = [
  { t: 0, who: 'reika', name: '桐島レイカ', text: '昨夜の件は、\n管理人の私が対応しました', time: '7:02' },
  { t: 0, who: 'miho', name: '佐伯ミホ', text: 'ユキさんが消された夜も、\n私は黙っていました。', time: '7:48' },
];

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 2, title: '既読',
    back: g2 => { kGate(g2, { dim: 0.45 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, KL.sun); text(g2, '写したのは、私のスマホ', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 280, 28, '#fff'); g2.restore();
      for (const [i, me] of [[0, true], [1, false]]) { const y = 1450 + i * 132; avatar(g2, 'miho', 240, y, 50); text(g2, '佐伯ミホ', 320, y, { size: 48, color: KL.text, align: 'left', weight: 900 }); if (me) { fillRR(g2, 690, y - 24, 190, 48, 24, KL.red); text(g2, '退会', 785, y + 1, { size: 28, color: '#fff' }); } else { fillRR(g2, 760, y - 30, 70, 60, 30, KL.red); text(g2, '？', 795, y + 1, { size: 40, color: '#fff', weight: 900 }); } }
      line(g2, 180, 1516, 900, 1516, 2, '#eceef2');
    },
  });
}

const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...dark, ...o });
const dphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...day, ...o });

const SHOTS = [
  // ── 冒頭：1フレーム目から、同じアイコンが2つ並んだメンバーの一覧
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { nphone(g, 0, 1, (p, w, h) => memberList(p, w, h, { t: 9, hi: [2, 3], k: 1 }), { y: 760, z0: 1.18, z1: 1.18 }); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: 9 + lt, hi: [2, 3], k: 1 }), { y: 760, z0: 1.18, z1: 1.32 }); } },
  { at: 'k2', finish: { vignette: 0.65 }, draw(g, lt, D0) { const rows = MEMBERS.filter(r => r[2] !== 'あなた'); nphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: 9 + lt, rows, count: 14, hi: [2], k: inv(0.2, 0.5, lt) }), { y: 760, z0: 1.2, z1: 1.28 }); } },
  { at: 'turn', finish: { vignette: 0.55 }, draw(g, lt) { gateBack(g); g.save(); g.globalAlpha = 0.6; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); } },
  { at: 'k3', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'reika', ['k3'], { back: gateBack, eyes: 'narrow', brow: -0.2, mouth: 'smile', look: -0.3, lightFrom: 'left', z0: 1.05, z1: 1.15 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 幼稚園の門
  { at: 'a1', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: gateBack, ...day, eyes: 'normal', brow: -0.3, mouth: 'line', look: -0.5, lightFrom: 'left', z0: 1.0, z1: 1.06 }); tag(g, '12月10日　朝', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0) { dphone(g, lt, D0, chat(lt, [{ who: 'miho', name: '佐伯ミホ', text: '私、ずっと黙っていました。', time: '2:13', read: '', t: 0 }, { ...SHOT, t: 0 }], { scroll: 0, hi: 1 })); tag(g, '既読 14', 540, 1170, { size: 44, bg: KL.red, color: '#fff', alpha: inv(0.4, 0.7, lt) }); } },
  { at: 'a3', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'reika', ['a3'], { back: gateBack, eyes: 'narrow', brow: -0.2, mouth: 'smile', look: -0.2, lightFrom: 'left' }); card(g, lt, '桐島レイカ（37）', 'クラス役員・グループの管理人'); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'reika', ['a4'], { back: gateBack, eyes: 'narrow', brow: -0.6, mouth: 'line', look: -0.1, lightFrom: 'left', z0: 1.1, z1: 1.2 }); mood(g, { dark: 0.15 * ease(clamp(lt / D0)) }); } },
  { at: 'a5', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, ['a5'], { back: gateBack, ...day, eyes: 'wide', brow: -0.5, mouth: 'open', look: 0.4, lightFrom: 'left' }); } },
  { at: 'a6', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'reika', ['a6'], { back: gateBack, eyes: 'narrow', brow: -0.3, mouth: 'smile', look: -0.4, lightFrom: 'left', z0: 1.05, z1: 1.1 }); } },
  { at: 'a7', finish: { vignette: 0.5 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => cameraRoll(p, w, h, { t: lt + 9, cells: ROLL, hi: 4, hiK: inv(D0 * 0.5, D0 * 0.7, lt), sub: '12月8日' }), { y: lerp(960, 820, ease(inv(D0 * 0.4, D0, lt))), z0: 1.0, z1: 1.25 }); subBand(g, 0.5); } },
  { at: 'a8', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: shotImg, date: '12月8日', time: '19:40', hiTime: inv(D0 * 0.5, D0 * 0.75, lt) }), { y: lerp(960, 640, ease(inv(D0 * 0.45, D0 * 0.75, lt))), z0: 1.0, z1: 1.35 }); subBand(g, 0.6); } },
  { at: 'a9', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: gateBack, ...day, eyes: 'wide', brow: -0.6, mouth: 'line', look: 0.1, phoneLight: true, z0: 1.05, z1: 1.15 }); } },
  { at: 'a10', finish: { vignette: 0.75 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: shotImg, date: '12月8日', time: '19:40', hiTime: 1 }), { y: 960, z0: 1.0, z1: 1.08 }); mood(g, { dark: 0.35 * ease(clamp(lt / D0)) }); tag(g, '撮ったのは、誰？', 540, 1170, { size: 48, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); } },

  // ── 中編の頭：私のスマホに残っていた画面
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: shotImg, date: '12月8日', time: '19:40', hiTime: inv(0.3, 0.6, lt) }), { y: 820, z0: 1.12, z1: 1.2 }); } },

  // ── 2. 写したのは
  { at: 'b1', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: homeBack, bgA: '#4a3a30', bgB: '#1a1410', eyes: 'normal', brow: -0.3, mouth: 'line', look: 0.4, lightFrom: 'left' }); tag(g, '12月8日　夜7時40分＝お風呂', 540, 200, { size: 38, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b2', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'tatsuya', ['b2'], { back: homeBack, bgA: '#4a3a30', bgB: '#1a1410', eyes: 'normal', brow: 0.1, mouth: 'smile', look: -0.3, lightFrom: 'left' }); card(g, lt, '佐伯タツヤ（38）', 'ミホの夫'); } },
  { at: 'b3', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, ['b3'], { back: homeBack, bgA: '#4a3a30', bgB: '#1a1410', eyes: 'normal', brow: -0.4, mouth: 'line', look: 0.5, lightFrom: 'left' }); } },
  { at: 'b4', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { hinaS(g, lt, D0, S, ['b4'], { back: homeBack, eyes: 'normal', mouth: 'smile', look: -0.2 }); card(g, lt, '佐伯ひな（5）', 'ひまわり組・ソラくんのいちばんの友だち'); } },
  { at: 'b5', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { hinaS(g, lt, D0, S, ['b5'], { back: homeBack, eyes: 'normal', mouth: 'frown', brow: 0.3, look: 0.3, z0: 1.08, z1: 1.16 }); } },
  { at: 'b6', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: homeBack, bgA: '#4a3a30', bgB: '#1a1410', eyes: 'wide', brow: -0.6, mouth: 'open', look: 0.3, lightFrom: 'left', z0: 1.05, z1: 1.15 }); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },
  { at: 'b7', finish: { vignette: 0.5 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => sharedAlbum(p, w, h, { t: lt + 9, cells: ALBUM, hi: 0, hiK: inv(D0 * 0.4, D0 * 0.6, lt) })); } },
  { at: 'b8', finish: { vignette: 0.5 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => sharedAlbum(p, w, h, { t: lt + 9, cells: ALBUM }), { x: 420, y: 560, z0: 1.3, z1: 1.4 }); } },
  { at: 'b9', finish: { vignette: 0.5 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => sharedAlbum(p, w, h, { t: lt + 9, cells: ALBUM }), { y: lerp(900, 1100, ease(clamp(lt / D0))), z0: 1.1, z1: 1.3 }); subBand(g, 0.6); } },
  { at: 'b10', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => sharedAlbum(p, w, h, { t: lt + 9, cells: ALBUM, hiMembers: inv(0.2, 0.5, lt) }), { x: 500, y: 420, z0: 1.45, z1: 1.55 }); subBand(g, 0.5); } },
  { at: 'b11', finish: { vignette: 0.75 }, draw(g, lt, D0) {
    bg(g, '#12141c', '#05060a'); g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.08) });
    avatar(g, 'yuki', 540, 560, 170); text(g, '小野ユキ', 540, 800, { size: 56, color: '#fff' }); tag(g, '既読', 540, 880, { size: 40, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.35, D0 * 0.5, lt) });
    g.restore(); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) });
  } },

  // ── 後編の頭：ユキさんに届いていた
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => sharedAlbum(p, w, h, { t: lt + 9, cells: ALBUM, hi: 0, hiK: 1, hiMembers: 1 }), { y: 800, z0: 1.12, z1: 1.2 }); subBand(g, 0.6); } },

  // ── 3. 既読
  { at: 'apt', finish: { vignette: 0.6 }, draw(g, lt) { aptBack(g); } },
  { at: 'c1', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: lerp(900, 1200, ease(clamp(lt / D0))), z: slow(lt, D0, 1.0, 1.15) }); aptBack(g); g.restore(); tag(g, '12月10日　夕方', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'c2', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, chat(lt, [{ who: 'natsumi', name: '森川ナツミ', text: 'ユキさん、クラスLINEに\nいないでしょ', time: '16:52', t: 0.1 }], { title: '森川ナツミ', count: null, hi: 0, hiK: inv(0.4, 0.7, lt) })); card(g, lt, '森川ナツミ（34）', 'いつも最初に返事をくれるママ'); } },
  { at: 'c3', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, chat(lt, [{ who: 'natsumi', name: '森川ナツミ', text: 'ユキさん、クラスLINEに\nいないでしょ', time: '16:52', t: 0 }, { who: 'natsumi', name: '森川ナツミ', text: '11月26日に、\n退会させられてた', time: '16:53', t: 9.2 }], { title: '森川ナツミ', count: null, hi: 1, hiK: inv(0.5, 0.8, lt) })); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = ease(inv(0, D0 * 0.5, lt)); nphone(g, lt, D0, chat(lt, N26, { hi: 1, hiK: inv(D0 * 0.3, D0 * 0.55, lt) }), { z0: 1.0, z1: 1.12 }); g.save(); g.globalAlpha = 0.18; g.fillStyle = '#c8a46a'; g.fillRect(0, 0, W, H); g.restore(); tag(g, '11月26日の夜', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: k }); } },
  { at: 'c5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: g2 => bedroom(g2, { glowA: 1 }), ...dark, eyes: 'narrow', brow: 0.4, mouth: 'frown', look: -0.5, phoneLight: true, z0: 1.05, z1: 1.12 }); g.save(); g.globalAlpha = 0.14; g.fillStyle = '#c8a46a'; g.fillRect(0, 0, W, H); g.restore(); tag(g, '既読', 540, 200, { size: 44, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0) { const rows = MEMBERS.filter(r => r[2] !== 'あなた'); dphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: 9, rows, count: 14, scroll: lerp(0, 520, ease(inv(0.2, D0, lt))) })); tag(g, '小野ユキの名前は、ない', 540, 1170, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) }); } },
  { at: 'c7', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, chat(lt, [{ who: 'natsumi', name: '森川ナツミ', text: '11月26日に、\n退会させられてた', time: '16:53', t: 0 }, { who: 'natsumi', name: '森川ナツミ', text: 'それと、今朝の', time: '16:55', t: 9.1 }, { who: 'natsumi', name: '森川ナツミ', img: (p, w, h) => { p.save(); p.scale(w / 768, h / 1024); groupChat(p, 768, 1024, { t: 9, msgs: TODAY, count: 15 }); p.restore(); }, iw: 300, ih: 400, time: '16:55', t: 9 + D0 * 0.4 }], { title: '森川ナツミ', count: null, hi: 2, hiK: inv(D0 * 0.6, D0 * 0.8, lt) })); } },
  { at: 'c8', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, TODAY, { hi: 1, hiK: inv(0.5, 0.9, lt) }), { y: lerp(960, 760, ease(inv(0.3, D0, lt))), z0: 1.0, z1: 1.25 }); subBand(g, 0.6); } },
  { at: 'c9', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: aptBack, bgA: '#2a2e3a', bgB: '#101218', eyes: 'wide', brow: -0.7, mouth: 'line', look: 0.2, phoneLight: true, z0: 1.05, z1: 1.18 }); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },

  // ── 4. 引き
  { at: 'door', finish: { vignette: 0.65 }, draw(g, lt) { aptDoor(g, { dusk: 0.6, open: 0 }); } },
  { at: 'd1', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 960, z: slow(lt, D0, 1.0, 1.1) }); aptDoor(g, { dusk: 0.6, open: ease(inv(0.1, D0, lt)) }); g.restore(); } },
  { at: 'd2', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuki', ['d2'], { back: g2 => aptDoor(g2, { dusk: 0.6, open: 1 }), bgA: '#3a3028', bgB: '#14100c', eyes: 'normal', brow: 0.1, mouth: 'line', look: 0, lightFrom: 'right', z0: 1.0, z1: 1.22 }); card(g, lt, '小野ユキ（32）', 'ソラくんのママ', 0.4); mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'ping', vol: 0.8 },
  { at: 'cold', off: 0.1, type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2', type: 'subdrop', vol: 0.5 },
  { at: 'turn', type: 'stab', vol: 0.6 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', off: 0.3, type: 'hit', vol: 0.5 },
  { at: 'a4', type: 'stab', vol: 0.5 },
  { at: 'a7', type: 'tap3', vol: 0.35 },
  { at: 'a7:end', off: -0.8, type: 'hit', vol: 0.5 },
  { at: 'a8', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'a8:end', off: -0.8, type: 'stab', vol: 0.6 },
  { at: 'a9', type: 'riser', vol: 0.45 },
  { at: 'a10', type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b1', type: 'clock', vol: 0.35 },
  { at: 'b4', type: 'riser', vol: 0.35 },
  { at: 'b5:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'b6', type: 'subdrop', vol: 0.6 },
  { at: 'b7', type: 'tap3', vol: 0.35 },
  { at: 'b10', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'b10:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'b11', type: 'subdrop', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c2', type: 'notif', vol: 0.6 },
  { at: 'c3', off: 0.2, type: 'notif', vol: 0.6 },
  { at: 'c3:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'c4', type: 'riser', vol: 0.4 },
  { at: 'c5', type: 'subdrop', vol: 0.5 },
  { at: 'c7', off: 0.3, type: 'notif', vol: 0.6 },
  { at: 'c8', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'c8:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'c9', type: 'subdrop', vol: 0.6 },
  { at: 'door', type: 'clock', vol: 0.4 },
  { at: 'd1', type: 'hit', vol: 0.6 },
  { at: 'd2', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'd2:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a7', mood: 'suspense' },
  { at: 'a10:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b6', mood: 'suspense' },
  { at: 'b11:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c4', mood: 'uneasy' },
  { at: 'c8', mood: 'suspense' },
  { at: 'd1', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
