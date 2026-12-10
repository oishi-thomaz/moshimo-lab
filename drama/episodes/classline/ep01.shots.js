// クラスLINE 第1話「もう1人の私」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：画面写真の背景はひなのひまわり／もう1人の私のアイコンは運動会の写真／メンバーに小野ユキがいない／ひなの寝言
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood } from '../../engine/noir.js';
import { lockF, sleepKid } from '../../engine/furimasets.js';
import { kid } from '../../engine/ichisets.js';
import { KL, avatar, groupChat, memberList, MEMBERS, secretShot, soraPhoto, bedroom, sunflower } from '../../engine/classsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, mihoS, faceS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep01.script.js';

const DATE = '12月10日 木曜日';
const nightBack = g => bedroom(g, { glowA: 1 });
const dark = { bgA: '#0c1020', bgB: '#03040a' };
// 夜中のクラスLINE（昼間の連絡のあとに、2時13分の もう1人の私）
const DAY = [
  { t: 0, who: 'reika', name: '桐島レイカ', text: '明日の保護者会は\n10時からです🌻', time: '18:02' },
  { t: 0, who: 'natsumi', name: '森川ナツミ', text: '了解です！', time: '18:03' },
  { t: 0, who: '上', name: '上田カオリ', text: 'ありがとうございます', time: '18:10' },
];
const F1 = { who: 'miho', name: '佐伯ミホ', text: 'みなさんに、謝らなければ\nいけないことがあります。', time: '2:13' };
const F2 = { who: 'miho', name: '佐伯ミホ', text: '私、ずっと黙っていました。', time: '2:13' };
const NA1 = { who: 'natsumi', name: '森川ナツミ', text: 'ミホさん？\nこんな時間にどうしたの？', time: '2:15' };
const RE1 = { who: 'reika', name: '桐島レイカ', text: '謝るって、何を？', time: '2:15' };
const SHOT = { who: 'miho', name: '佐伯ミホ', img: (p, w, h) => { p.save(); p.scale(w / 768, h / 968); secretShot(p, 768, 968, {}); p.restore(); }, iw: 300, ih: 378, time: '2:16' };
const LEFT = { sys: '桐島レイカが佐伯ミホを退会させました' };
const chat = (lt, D0, msgs, o = {}) => (p, w, h) => groupChat(p, w, h, { t: lt + 9, msgs, ...o });

// スマホの画面（夜）
const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...dark, ...o });
// 寝ているひな
const hinaSleep = (g, lt, D0, o = {}) => { bedroom(g, { glowA: o.glowA ?? 0.6 }); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.08) }); sleepKid(g, P.hina, kid, { x: 520, y: 700, s: 3.0, t: lt }); g.restore(); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,20,50,.35)'], [1, 'rgba(0,0,8,.55)']]); };
// 名前の札
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#d8d0b0' }); g.restore(); };
// 画面写真を大きく（スマホの中）
const shotPhone = (g, lt, D0, o = {}, so = {}) => nphone(g, lt, D0, (p, w, h) => secretShot(p, w, h, { t: lt, ...so }), o);

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 1, title: 'もう1人の私',
    back: g2 => { bedroom(g2, { glowA: 1.4 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, KL.sun); text(g2, 'クラスLINEに、私がもう1人いる', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 280, 28, '#fff'); g2.restore();
      for (const [i, me] of [[0, true], [1, false]]) { const y = 1450 + i * 132; avatar(g2, 'miho', 240, y, 50); text(g2, '佐伯ミホ', 320, y, { size: 48, color: KL.text, align: 'left', weight: 900 }); if (me) { fillRR(g2, 720, y - 24, 140, 48, 24, '#e8eaee'); text(g2, 'あなた', 790, y + 1, { size: 28, color: '#333' }); } else { fillRR(g2, 760, y - 30, 70, 60, 30, KL.red); text(g2, '？', 795, y + 1, { size: 40, color: '#fff', weight: 900 }); } }
      line(g2, 180, 1516, 900, 1516, 2, '#eceef2');
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、夜中のロック画面に私の名前
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { g.save(); cam(g, { x: 540, y: 700, z: 1.1 }); lockF(g, { t: 9, date: DATE, clock: '2:13', dim: 0.5, notifs: [{ t: 0, app: 'talk', title: 'ひまわり組 保護者', body: '佐伯ミホ：みなさんに、謝らなければ…', time: '2:13' }] }); g.restore(); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: lerp(700, 660, ease(clamp(lt / D0))), z: slow(lt, D0, 1.1, 1.3) }); lockF(g, { t: 9, date: DATE, clock: '2:13', dim: 0.5, notifs: [{ t: 0, app: 'talk', title: 'ひまわり組 保護者', body: '佐伯ミホ：みなさんに、謝らなければ…', time: '2:13' }] }); const a = inv(D0 * 0.4, D0 * 0.55, lt); g.save(); g.globalAlpha = a; g.lineWidth = 7; g.strokeStyle = KL.red; g.beginPath(); g.ellipse(180, 688, 100, 34, 0, 0, 7 * a); g.stroke(); g.restore(); g.restore(); } },
  { at: 'turn', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: nightBack, ...dark, eyes: 'wide', brow: -0.5, look: 0.2, phoneLight: true, z0: 1.08, z1: 1.12 }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [...DAY, { ...F1, t: 9.3 }], { hi: 3, hiK: inv(0.6, 1, lt) })); } },
  { at: 'k3', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: nightBack, ...dark, eyes: 'wide', brow: -0.6, look: -0.3, phoneLight: true, z0: 1.12, z1: 1.2 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. もう1人の私
  { at: 'a1', draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: nightBack, ...dark, eyes: 'normal', brow: -0.1, mouth: 'line', phoneLight: true }); card(g, lt, '佐伯ミホ（35）', '娘のひなは、幼稚園の年中'); } },
  { at: 'a2', draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, DAY, { hi: -1 })); tag(g, '14家族のグループ', 540, 1170, { size: 40, bg: KL.sun, color: '#14120a', alpha: inv(0.4, 0.7, lt) }); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt, D0) { hinaSleep(g, lt, D0); tag(g, '2時13分', 540, 230, { size: 44, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [...DAY, { ...F1, t: 0 }, { ...F2, t: 9.2 }], { hi: 4, hiK: inv(0.5, 0.9, lt) })); } },
  { at: 'a5', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [...DAY, { ...F1, t: 0 }, { ...F2, t: 0 }], { hi: lt < D0 * 0.45 ? -1 : 4, hiK: inv(D0 * 0.45, D0 * 0.6, lt) }), { x: lerp(540, 430, ease(inv(D0 * 0.35, D0 * 0.6, lt))), y: lerp(960, 800, ease(inv(D0 * 0.35, D0 * 0.6, lt))), z0: 1.0, z1: 1.35 }); subBand(g, 0.6); } },
  { at: 'a6', draw(g, lt, D0, S) { mihoS(g, lt, D0, S, ['a6'], { back: nightBack, ...dark, eyes: 'wide', brow: -0.5, look: 0.5, phoneLight: true }); } },
  { at: 'a7', draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: lt, scroll: lerp(0, 480, ease(inv(0.4, D0, lt))) })); } },
  { at: 'a8', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: lt + 9, countK: inv(0.1, 0.4, lt) }), { y: lerp(960, 700, ease(clamp(lt / 0.6))), z0: 1.15, z1: 1.3 }); } },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: lt + 9, hi: inv(D0 * 0.35, D0 * 0.5, lt) > 0 ? [2, 3] : [2], k: inv(0.2, 0.5, lt) })); } },
  { at: 'a10', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    bg(g, '#0e1220', '#04050a'); g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.06) });
    for (const [x, lbl] of [[300, 'あなた'], [780, '？']]) { circ(g, x, 700, 200, 'rgba(255,255,255,.08)'); avatar(g, 'miho', x, 700, 180); text(g, '佐伯ミホ', x, 960, { size: 52, color: '#fff' }); tag(g, lbl, x, 1040, { size: 34, bg: lbl === '？' ? KL.red : '#e8eaee', color: lbl === '？' ? '#fff' : '#333' }); }
    g.restore(); const a = inv(D0 * 0.5, D0 * 0.65, lt); tag(g, '運動会の、ひなと私', 540, 300, { size: 40, bg: KL.sun, color: '#14120a', alpha: a });
  } },
  { at: 'a11', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: nightBack, ...dark, eyes: 'wide', brow: -0.7, look: 0, phoneLight: true, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 中編の頭：もう1人の私
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: 9, hi: [3], k: 1 }), { y: 700, z0: 1.12, z1: 1.18 }); } },

  // ── 2. 画面写真
  { at: 'b1', draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [...DAY.slice(1), { ...F1, t: 0 }, { ...F2, t: 0 }, { ...NA1, t: 9.15 }], { scroll: 120, hi: 4 })); } },
  { at: 'b2', draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [...DAY.slice(1), { ...F1, t: 0 }, { ...F2, t: 0 }, { ...NA1, t: 0 }, { ...RE1, t: 9.1 }], { scroll: 260, hi: 5 })); } },
  { at: 'b2b', draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [...DAY.slice(1), { ...F1, t: 0 }, { ...F2, t: 0 }, { ...NA1, t: 0 }, { ...RE1, t: 0 }], { scroll: 260, hi: 4, hiK: inv(0.2, 0.5, lt) }), { x: 420, y: 880, z0: 1.25, z1: 1.32 }); } },
  { at: 'b3', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [{ ...F2, t: 0 }, { ...NA1, t: 0 }, { ...RE1, t: 0 }, { ...SHOT, t: 9.3 }], { scroll: 0, hi: 3, hiK: inv(0.8, 1.2, lt) })); } },
  { at: 'b4', finish: { vignette: 0.6 }, draw(g, lt, D0) { shotPhone(g, lt, D0, { y: lerp(900, 640, ease(inv(0.2, D0, lt))), z0: 1.0, z1: 1.3 }, { hiHead: inv(D0 * 0.35, D0 * 0.6, lt) }); } },
  { at: 'b5', draw(g, lt, D0) {
    bg(g, '#1a1e28', '#0a0c12'); g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.08) }); g.save(); g.translate(120, 380); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -12, -12, 864, 624, 16, '#fff'); g.shadowColor = 'transparent'; soraPhoto(g, 840, 600, {}); g.restore(); g.restore();
    tag(g, '小野ソラ（5）', 540, 250, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) }); tag(g, 'ひなのいちばんの友だち', 540, 1140, { size: 38, bg: KL.sun, color: '#14120a', alpha: inv(D0 * 0.45, D0 * 0.6, lt) });
  } },
  { at: 'b6', finish: { vignette: 0.6 }, draw(g, lt, D0) { shotPhone(g, lt, D0, { x: 470, y: 560, z0: 1.4, z1: 1.5 }, { hiHead: 1 }); tag(g, '作ったのは、管理人の桐島レイカ', 540, 200, { size: 38, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); subBand(g, 0.5); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0) { shotPhone(g, lt, D0, { x: lerp(540, 470, ease(clamp(lt / D0))), y: lerp(760, 700, ease(clamp(lt / D0))), z0: 1.3, z1: 1.55 }, { hiPhoto: inv(D0 * 0.5, D0 * 0.8, lt) }); subBand(g, 0.6); } },
  { at: 'b8', finish: { vignette: 0.65 }, draw(g, lt, D0) { shotPhone(g, lt, D0, { x: lerp(540, 640, ease(clamp(lt / D0))), y: lerp(900, 1000, ease(clamp(lt / D0))), z0: 1.2, z1: 1.45 }, { hiStamp: inv(D0 * 0.25, D0 * 0.5, lt) }); subBand(g, 0.7); } },
  { at: 'b9', finish: { vignette: 0.7 }, draw(g, lt, D0) { shotPhone(g, lt, D0, { x: 700, y: 980, z0: 1.7, z1: 1.85 }, { hiStamp: 1 }); subBand(g, 0.7); } },
  { at: 'b9b', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: nightBack, ...dark, eyes: 'narrow', brow: 0.4, mouth: 'frown', look: -0.6, phoneLight: true, z0: 1.05, z1: 1.12 }); } },
  { at: 'b10', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = ease(inv(0, D0 * 0.6, lt)); bg(g, '#1a1e28', '#0a0c12'); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.05) }); g.save(); g.translate(140, 260); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -10, -10, 820, 1120, 20, '#fff'); g.shadowColor = 'transparent'; sunflower(g, 800, 1100); g.globalAlpha = 1 - k; secretShot(g, 800, 1100, {}); g.restore(); g.restore(); tag(g, 'ひなが描いたひまわり', 540, 210, { size: 40, bg: KL.sun, color: '#14120a', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'b11', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: nightBack, ...dark, eyes: 'wide', brow: -0.7, look: -0.2, phoneLight: true, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 後編の頭：私のスマホの画面
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { shotPhone(g, lt, D0, { z0: 1.0, z1: 1.06 }, { hiBg: 0 }); const a = inv(0.3, 0.6, lt); g.save(); g.globalAlpha = a; g.lineWidth = 8; g.strokeStyle = KL.red; g.beginPath(); g.ellipse(250, 170, 130, 40, 0, 0, 7 * a); g.stroke(); g.restore(); tag(g, '12月8日 19:40', 540, 1170, { size: 38, bg: '#0b0d12', color: '#fff', alpha: a }); } },

  // ── 3. 退会
  { at: 'dm', finish: { vignette: 0.65 }, draw(g, lt) { lockF(g, { t: lt, date: DATE, clock: '2:19', dim: 0.5, notifs: [{ t: 0.1, app: 'talk', title: '桐島レイカ', body: 'ミホさん、どういうつもり？', time: '2:19' }] }); } },
  { at: 'c1', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [{ who: 'reika', name: '桐島レイカ', text: 'ミホさん、どういうつもり？', time: '2:19', t: 0 }, { who: 'reika', name: '桐島レイカ', text: '今すぐ消して。', time: '2:19', t: 9 + D0 * 0.5 }], { title: '桐島レイカ', count: null, hi: 1, hiK: inv(D0 * 0.6, D0 * 0.8, lt) })); } },
  { at: 'c2', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'reika', [], { bgA: '#2a2630', bgB: '#100e14', eyes: 'narrow', brow: -0.3, mouth: 'line', look: 0.2, lightFrom: 'left' }); card(g, lt, '桐島レイカ（37）', 'クラス役員・グループの管理人'); } },
  { at: 'c3', draw(g, lt, D0, S) { mihoS(g, lt, D0, S, ['c3'], { back: nightBack, ...dark, eyes: 'wide', brow: -0.5, look: 0.3, phoneLight: true }); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) { const s = '違います。私じゃありません'; const n = Math.floor(s.length * clamp(lt / (D0 * 0.6))); nphone(g, lt, D0, chat(lt, D0, [{ ...NA1, t: 0 }, { ...RE1, t: 0 }, { ...SHOT, t: 0 }, { ...LEFT, t: 9 + D0 * 0.8 }], { scroll: 120, inputText: lt < D0 * 0.8 ? s.slice(0, n) : '', caret: lt < D0 * 0.8 ? 1 : 0, hi: 3 })); if (lt > D0 * 0.8) { g.save(); g.globalAlpha = 0.4 * (1 - inv(D0 * 0.8, D0 * 0.8 + 0.3, lt)); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); } } },
  { at: 'c5', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => { groupChat(p, w, h, { t: 9 + lt, msgs: [{ ...RE1, t: 0 }, { ...SHOT, t: 0 }, { ...LEFT, t: 0 }], scroll: 120, hi: 2 }); fillRR(p, 0, h - 150, w, 150, 0, '#e9ebef'); text(p, 'このグループには参加していません', w / 2, h - 75, { size: 30, color: KL.sub, weight: 800 }); }, { y: lerp(960, 1040, ease(clamp(lt / D0))), z0: 1.0, z1: 1.2 }); } },
  { at: 'c6', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: nightBack, ...dark, eyes: 'wide', brow: -0.6, mouth: 'open', look: 0, phoneLight: true, z0: 1.05, z1: 1.18 }); } },
  { at: 'c7', finish: { vignette: 0.7 }, draw(g, lt, D0) { const rows = MEMBERS.filter(r => r[2] !== 'あなた'); nphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: 9, rows, count: 14, hi: [2], k: inv(0.3, 0.6, lt) })); mood(g, { dark: 0.15 }); } },

  // ── 4. 引き
  { at: 'night', finish: { vignette: 0.75 }, draw(g, lt) { lockF(g, { t: 9, date: DATE, clock: '2:31', dim: 0.7, notifs: [] }); } },
  { at: 'd1', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [{ sys: '佐伯ミホ さんとのトーク', t: 0 }], { title: '佐伯ミホ', count: null, inputText: 'あなた、誰？'.slice(0, Math.floor(6 * inv(D0 * 0.3, D0, lt))), caret: 1 })); } },
  { at: 'd2', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [{ sys: '佐伯ミホ さんとのトーク', t: 0 }, { me: true, text: 'あなた、誰？', time: '2:31', t: 9 + D0 * 0.6 }], { title: '佐伯ミホ', count: null })); } },
  { at: 'd3', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => { groupChat(p, w, h, { t: 9, msgs: [{ sys: '佐伯ミホ さんとのトーク', t: 0 }, { me: true, text: 'あなた、誰？', time: '2:31', read: lt > 0.5 ? true : '', t: 0 }], title: '佐伯ミホ', count: null }); }, { x: 640, y: 560, z0: 1.5, z1: 1.6 }); } },
  { at: 'd4', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, D0, [{ sys: '佐伯ミホ さんとのトーク', t: 0 }, { me: true, text: 'あなた、誰？', time: '2:31', read: true, t: 0 }, { who: 'miho', name: '佐伯ミホ', text: 'あなたが、\n見なかったことにした人。', time: '2:31', t: 9.4 }], { title: '佐伯ミホ', count: null, hi: 2, hiK: inv(1.0, 1.4, lt) }), { y: lerp(900, 700, ease(inv(0.5, D0, lt))), z0: 1.0, z1: 1.3 }); subBand(g, 0.6); } },
  { at: 'd5', finish: { vignette: 0.7 }, draw(g, lt, D0) { hinaSleep(g, lt, D0, { glowA: 0.9, z0: 1.05, z1: 1.15 }); } },
  { at: 'd6', finish: { vignette: 0.8 }, draw(g, lt, D0) { hinaSleep(g, lt, D0, { glowA: 1, z0: 1.3, z1: 1.45 }); mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'ping', vol: 0.8 },
  { at: 'cold', off: 0.1, type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'turn', type: 'stab', vol: 0.6 },
  { at: 'k2', off: 0.3, type: 'notif', vol: 0.5 },
  { at: 'k3', type: 'subdrop', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a3', type: 'clock', vol: 0.35 },
  { at: 'a4', off: 0.2, type: 'notif', vol: 0.6 },
  { at: 'a5', type: 'riser', vol: 0.35 },
  { at: 'a5:end', off: -0.8, type: 'stab', vol: 0.5 },
  { at: 'a7', type: 'tap3', vol: 0.35 },
  { at: 'a8', type: 'hit', vol: 0.6 },
  { at: 'a9', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'a9:end', off: -0.9, type: 'stab', vol: 0.7 },
  { at: 'a10', type: 'riser', vol: 0.45 },
  { at: 'a11', type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b1', off: 0.1, type: 'notif', vol: 0.5 },
  { at: 'b2', off: 0.1, type: 'notif', vol: 0.5 },
  { at: 'b3', off: 0.3, type: 'notif', vol: 0.7 },
  { at: 'b4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'b4:end', off: -0.8, type: 'stab', vol: 0.6 },
  { at: 'b7', type: 'riser', vol: 0.4 },
  { at: 'b8', off: 0.4, type: 'hit', vol: 0.6 },
  { at: 'b9', type: 'heartbeat', dur: 3, vol: 0.55 },
  { at: 'b9:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'b10', type: 'riser', vol: 0.45 },
  { at: 'b11', type: 'subdrop', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'dm', off: 0.1, type: 'ping', vol: 0.8 },
  { at: 'c1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'c4', type: 'tap3', vol: 0.35 },
  { at: 'c4:end', off: -0.5, type: 'hit', vol: 0.8 },
  { at: 'c5', type: 'stab', vol: 0.6 },
  { at: 'c6', type: 'subdrop', vol: 0.6 },
  { at: 'night', type: 'clock', vol: 0.4 },
  { at: 'd2', type: 'tap3', vol: 0.35 },
  { at: 'd3', off: 0.5, type: 'hit', vol: 0.6 },
  { at: 'd4', off: 0.4, type: 'notif', vol: 0.7 },
  { at: 'd4', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'd4:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'd6', type: 'riser', vol: 0.4 },
  { at: 'd6:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a7', mood: 'suspense' },
  { at: 'a11:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b4', mood: 'suspense' },
  { at: 'b11:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c6', mood: 'silence' },
  { at: 'c7', mood: 'uneasy' },
  { at: 'd2', mood: 'tension' },
  { at: 'd4', mood: 'thriller' },
  { at: 'd5', mood: 'silence' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
