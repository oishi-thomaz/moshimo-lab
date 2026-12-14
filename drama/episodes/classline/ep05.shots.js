// クラスLINE 最終話「クラスLINE」— 映像・効果音・BGM
// 回収：ナツミがいつも最初に返事をする（最初の私もはレイカ）／笑のスタンプ（自分の名前で認める）／ひなの寝言「いっしょにたべよ」（ママの分の卵焼き）／運動会のアイコン（春の友だち申請）
import { W, H, clamp, lerp, inv, ease, easeOut, rr, fillRR, circ, ell, line, vgrad, glow, rgba, cam, text, tag, FONT } from '../../engine/core.js';
import { mood } from '../../engine/noir.js';
import { lockF } from '../../engine/furimasets.js';
import { kid } from '../../engine/ichisets.js';
import { KL, avatar, groupChat, memberList, MEMBERS, soraPhoto, kGate, photoView, aptDoor, schedList } from '../../engine/classsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, mihoS, hinaS, faceS, cover as coverBase, endCard, talking } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep05.script.js';

const dark = { bgA: '#0c1020', bgB: '#03040a' };
const day = { bgA: '#2a2e36', bgB: '#14161c' };
const warm = { bgA: '#3a3028', bgB: '#14100c' };
const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...dark, ...o });
const dphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...day, ...o });
const wphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...warm, ...o });
const E = lt => ease(clamp(lt));

// 背景：朝の台所（12月19日）／ユキさんのアパートの前（朝・段ボール）
const kitchen = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#6a5a4a'], [1, '#2a2018']]); fillRR(g, 660, 180, 320, 480, 10, '#c8d8e8'); line(g, 820, 180, 820, 660, 8, '#8a7a6a'); glow(g, 820, 400, 700, 'rgba(255,240,210,1)', 0.25); };
const kitchenO = { back: kitchen, bgA: '#6a5a4a', bgB: '#2a2018' };
const aptBack = g => { aptDoor(g, { dusk: 0.1, open: 1, boxes: 1 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]); };
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 200, 180, 680, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#d8d0b0' }); g.restore(); };
const ring = (p, cx, cy, rx, ry, k, lw = 7) => { if (k <= 0) return; p.save(); p.globalAlpha = clamp(k); p.lineWidth = lw; p.strokeStyle = KL.red; p.beginPath(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2 * clamp(k * 1.2)); p.stroke(); p.restore(); };
const ringQ = (p, q, k, pad = 24) => { if (q) ring(p, q.x + q.w / 2, q.y + q.h / 2, q.w / 2 + pad, q.h / 2 + pad * 0.8, k); };

// ---------- クラスLINE（ひまわり組 保護者）----------
const BEFORE = [
  { t: -9, who: 'reika', name: '桐島レイカ', text: 'みなさん。\n本物のミホさんが押したのは、\nこれです', time: '21:30' },
  { t: -9, who: '石', name: '石井マユ', text: '子どもの写真に笑うなんて。\n最低', time: '23:47' },
  { t: -9, sys: '森川ナツミが佐伯ミホを招待しました' },
];
const MINE_TEXT = '私は、あのグループを、\n全部読んでいました。\n笑のスタンプを押したのも、\n私です。\nユキさん、ソラくん、\nごめんなさい。';
const mine = (t = -9, read = 0) => ({ t, me: true, text: MINE_TEXT, time: '8:59', read: read || '' });
// 最初の「私も」（レイカ）と、続く私も
const REIKA_ME = { who: 'reika', name: '桐島レイカ', text: '私も。\nあのグループを作ったのは、\n私です。', time: '9:11' };
const METOO = [
  { who: 'natsumi', name: '森川ナツミ', text: '私も、全部読んでて、\n黙ってた', time: '9:12' },
  { who: '上', name: '上田カオリ', text: '私も。ごめんなさい', time: '9:12' },
  { who: '坂', name: '坂本エリ', text: '私も', time: '9:13' },
  { who: '田', name: '田中ミキ', text: '私も、笑いました', time: '9:13' },
];
const REIKA_BYE = { who: 'reika', name: '桐島レイカ', text: 'ソラくん、ごめんね', time: '9:20' };
const chat = (t, msgs, o = {}) => (p, w, h) => groupChat(p, w, h, { t, msgs, count: 15, ...o });

// 書いている途中の入力欄（大きく・何行も）。typed＝見えている文字数
function compose(p, w, h, { typed = 0, t = 0, sendK = 0 } = {}) {
  const lines = MINE_TEXT.split('\n'); const ph = 460, y0 = h - ph;
  fillRR(p, 0, y0, w, ph, 0, '#f4f5f7'); line(p, 0, y0, w, y0, 2, '#e3e5ea');
  fillRR(p, 24, y0 + 24, w - 150, ph - 48, 30, '#fff');
  let left = typed, cx = 56, cy = y0 + 70;
  lines.forEach((s, k) => {
    if (left <= 0) return; const sh = [...s].slice(0, left).join(''); left -= [...s].length;
    text(p, sh, 56, y0 + 70 + k * 58, { size: 34, color: KL.text, align: 'left', weight: 700 });
    p.font = `700 34px ${FONT}`; cx = 56 + p.measureText(sh).width; cy = y0 + 70 + k * 58;
  });
  if (Math.sin(t * 8) > 0) line(p, cx + 4, cy - 22, cx + 4, cy + 22, 3, KL.green);
  const full = typed >= [...MINE_TEXT.replace(/\n/g, '')].length;
  circ(p, w - 66, h - 80, 40, full ? KL.green : '#c8ccd2'); p.save(); p.translate(w - 66, h - 80); p.scale(1 + sendK * 0.25, 1 + sendK * 0.25); poly3(p); p.restore();
  // 名前（送る人）
  avatar(p, 'miho', 60, y0 - 40, 26); text(p, '佐伯ミホ（あなた）として送信', 98, y0 - 40, { size: 24, color: KL.sub, align: 'left', weight: 800 });
}
const poly3 = p => { p.beginPath(); p.moveTo(-14, -18); p.lineTo(20, 0); p.lineTo(-14, 18); p.closePath(); p.fillStyle = '#fff'; p.fill(); };
const CHARS = [...MINE_TEXT.replace(/\n/g, '')].length;
// a4〜a6 で打つ文字数（行の切れ目）
const CUTS = (() => { const ls = MINE_TEXT.split('\n').map(s => [...s].length); return [0, ls[0] + ls[1], ls[0] + ls[1] + ls[2] + ls[3], CHARS]; })();
const typing = (from, to) => (g, lt, D0) => {
  const typed = Math.round(lerp(CUTS[from], CUTS[to], clamp(lt / (D0 * 0.85))));
  wphone(g, lt, D0, (p, w, h) => { groupChat(p, w, h, { t: 9, msgs: BEFORE, count: 15, scroll: 20 }); compose(p, w, h, { typed, t: lt }); }, { y: lerp(860, 900, E(lt / D0)), z0: 1.08, z1: 1.16 });
  subBand(g, 0.5);
};

// もう1人の私との個別のトーク
const DM = [
  { t: -9, me: true, text: 'あなた、誰？', time: '2:21', read: true },
  { t: -9, who: 'miho', name: '佐伯ミホ', text: 'あなたが、\n見なかったことにした人', time: '2:22' },
];
const dmChat = (t, extra = []) => (p, w, h) => groupChat(p, w, h, { t, title: '佐伯ミホ', count: null, msgs: [...DM, ...extra] });
// 予約の一覧：取り消し済み
function schedCancel(p, w, h, { k = 1, t = 9 } = {}) {
  schedList(p, w, h, { t, hi: 0 });
  if (k <= 0) return;
  p.save(); p.globalAlpha = clamp(k);
  fillRR(p, 30, 300, w - 60, 280, 24, 'rgba(240,242,246,.72)');
  line(p, 60, 460, w - 60, 400, 6, KL.red);
  p.save(); p.translate(w / 2, 440); p.rotate(-0.1); p.scale(lerp(1.5, 1, easeOut(clamp(k))), lerp(1.5, 1, easeOut(clamp(k))));
  fillRR(p, -230, -56, 460, 112, 18, 'rgba(255,255,255,.9)'); p.lineWidth = 8; p.strokeStyle = KL.red; rr(p, -230, -56, 460, 112, 18); p.stroke();
  text(p, '取り消し済み', 0, -8, { size: 56, color: KL.red, weight: 900 }); text(p, '12月18日　23:52', 0, 36, { size: 26, color: KL.red, weight: 800 });
  p.restore(); p.restore();
}
const schedShot = (k, t = 9) => (p, w, h) => schedCancel(p, w, h, { k, t });

// 既読の数：中の吹き出しの左に 既読 N
const readChat = (read, o = {}) => chat(9, [...BEFORE, mine(-9, read)], { scroll: 330, ...o });

// 入力中（ナツミさん）
function typingDots(p, w, h, { t = 0, on = 1, y = h - 64 } = {}) {
  if (on <= 0) return; p.save(); p.globalAlpha = clamp(on);
  fillRR(p, 24, y - 32, 470, 64, 32, '#fff'); avatar(p, 'natsumi', 62, y, 22);
  text(p, '森川ナツミ が入力中', 96, y, { size: 26, color: KL.sub, align: 'left', weight: 800 });
  for (let i = 0; i < 3; i++) circ(p, 400 + i * 26, y, 7, rgba('#70747e', 0.4 + 0.6 * Math.max(0, Math.sin(t * 7 - i * 0.8))));
  p.restore();
}
// 名前を伏せた最初の返事（吹き出しだけ大きく）
function firstReply(g, lt, D0, { show = 1 } = {}) {
  bg(g, '#0c1020', '#03040a');
  const a = easeOut(inv(0, 0.4, lt)) * show;
  g.save(); g.globalAlpha = a; g.translate(540, 760); g.scale(lerp(0.9, 1, a), lerp(0.9, 1, a));
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -400, -190, 800, 380, 50, '#fff'); g.shadowColor = 'transparent';
  ['私も。', 'あのグループを作ったのは、', '私です。'].forEach((s, k) => text(g, s, -350, -100 + k * 100, { size: 58, color: KL.text, align: 'left', weight: 800 }));
  circ(g, -420, -270, 56, '#3a3e4a'); text(g, '？', -420, -268, { size: 64, color: '#fff', weight: 900 });
  text(g, '9:11', 330, 230, { size: 34, color: '#aab', align: 'right', weight: 700 });
  g.restore();
}

// 遠足の日の、もう1枚の写真：ひなとソラくんの間に、小さなお弁当のふた（ママの分の卵焼き）
const lunch = (p, w, h) => {
  soraPhoto(p, w, h, { withHina: 1, egg: 1, date: '2026.11.20 12:52' });
  const x = w * 0.39, y = h * 0.58 + 70;
  ell(p, x, y + 6, 46, 14, 'rgba(0,0,0,.18)'); ell(p, x, y, 44, 22, '#9ad0e8'); ell(p, x, y - 3, 38, 17, '#c4e6f4');
  fillRR(p, x - 16, y - 12, 32, 16, 5, '#ffd84a'); line(p, x - 6, y - 10, x - 6, y + 2, 2, '#e8b020'); line(p, x + 5, y - 10, x + 5, y + 2, 2, '#e8b020');
};
const PH = { top: 150 };
const lunchView = (k = 0) => (p, w, h) => photoView(p, w, h, { img: (q, iw, ih) => { lunch(q, iw, ih); ring(q, iw * 0.39, ih * 0.58 + 64, 70, 46, k, 6); }, date: '11月20日', time: '12:52', info: 'ユキさんから' });
const yukiDM = (t, hiK = 0) => (p, w, h) => groupChat(p, w, h, { t, title: '小野ユキ', count: null, hi: 1, hiK, msgs: [
  { t: -9, who: 'yuki', name: '小野ユキ', img: lunch, iw: 440, ih: 300, time: '20:14' },
  { t: 0.3, who: 'yuki', name: '小野ユキ', text: 'ひなちゃん、卵焼きを1つ、\nママの分って\n取っておいたの', time: '20:15' },
] });

// 春：友だち申請
function friendReq(p, w, h, { t = 9, hiName = 0, hiIcon = 0 } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#fffaf0'], [1, '#fff1f4']]);
  fillRR(p, 0, 0, w, 140, 0, '#fff'); line(p, 0, 140, w, 140, 2, '#e3e5ea');
  text(p, '‹', 36, 72, { size: 64, color: '#333', weight: 500 }); text(p, '友だち申請', w / 2, 72, { size: 36, color: KL.text, weight: 900 });
  text(p, 'ひかり幼稚園　年長 さくら組 保護者 から', w / 2, 200, { size: 26, color: KL.sub, weight: 700 });
  avatar(p, 'miho', w / 2, 400, 140); ring(p, w / 2, 400, 170, 170, hiIcon, 9);
  text(p, '小野ユキ', w / 2, 610, { size: 64, color: KL.text, weight: 900 }); ring(p, w / 2, 610, 190, 64, hiName, 8);
  text(p, '共通のグループ：1', w / 2, 680, { size: 26, color: KL.sub, weight: 700 });
  fillRR(p, 60, 760, w / 2 - 80, 96, 48, KL.green); text(p, '許可', 60 + (w / 2 - 80) / 2, 808, { size: 36, color: '#fff', weight: 900 });
  fillRR(p, w / 2 + 20, 760, w / 2 - 80, 96, 48, '#e8eaee'); text(p, '拒否', w / 2 + 20 + (w / 2 - 80) / 2, 808, { size: 36, color: '#555', weight: 900 });
}

// ひなとソラ（アパートの前で並ぶ）
function twoKids(g, lt, D0, S, { talkId = null } = {}) {
  aptBack(g);
  g.save(); cam(g, { x: 540, y: 1100, z: slow(lt, D0, 1.0, 1.08) });
  kid(g, P.hina, { x: 300, y: 820, s: 1.8, eyes: 'normal', mouth: 'smile', talk: talkId === 'd1' ? talking(lt, S, ['d1']) * 0.6 : 0, lightFrom: 'left', look: 0.4 });
  kid(g, P.sora, { x: 790, y: 840, s: 1.8, eyes: 'normal', mouth: 'smile', talk: talkId === 'd2' ? talking(lt, S, ['d2']) * 0.6 : 0, lightFrom: 'right', look: -0.4 });
  g.restore();
}

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 5, title: 'クラスLINE',
    back: g2 => { vgrad(g2, -300, -300, W + 600, H + 600, [[0, '#4a3e32'], [1, '#14100c']]); glow(g2, 540, 1500, 900, 'rgba(255,230,180,1)', 0.18); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, KL.sun); text(g2, '本物の私が、ここに書きます', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1376, 780, 330, 18, '#fff'); g2.restore();
      for (const [i, y] of [[0, 1460], [1, 1620]]) { avatar(g2, 'miho', 250, y, 56); text(g2, '佐伯ミホ', 340, y, { size: 54, color: KL.text, align: 'left', weight: 900 }); }
      line(g2, 180, 1540, 900, 1540, 2, '#eceef2');
      fillRR(g2, 760, 1420, 110, 110, 55, KL.red); text(g2, '？', 815, 1477, { size: 76, color: '#fff', weight: 900 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、クラスLINEのトーク画面。8:59。前の話の最後の一言から
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { wphone(g, 0, 1, chat(9, BEFORE, { scroll: 20, caret: 1 }), { y: 760, z0: 1.05, z1: 1.05 }); tag(g, '12月19日　朝8時59分', 540, 200, { size: 44, bg: KL.red, color: '#fff' }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(lt + 9, BEFORE, { scroll: 20, caret: 1 }), { y: 760, z0: 1.05, z1: 1.15 }); tag(g, '12月19日　朝8時59分', 540, 200, { size: 44, bg: KL.red, color: '#fff' }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => schedList(p, w, h, { t: lt + 9, hi: inv(D0 * 0.3, D0 * 0.5, lt) }), { y: lerp(900, 760, E(lt / D0)), z0: 1.0, z1: 1.2 }); subBand(g, 0.55); tag(g, '偽者の予約　9:00', 540, 130, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'turn', finish: { vignette: 0.55 }, draw(g, lt) { kitchen(g); g.save(); g.globalAlpha = 0.6; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 自分の名前で書く
  { at: 'a1', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => schedList(p, w, h, { t: 9, hi: 1 }), { x: 520, y: lerp(640, 600, E(lt / D0)), z0: 1.4, z1: 1.55 }); subBand(g, 0.6); } },
  { at: 'a2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { ...kitchenO, eyes: 'narrow', brow: 0.3, mouth: 'line', look: -0.3, lookY: 0.3, phoneLight: true, z0: 1.0, z1: 1.1 }); tag(g, '12月19日　朝', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a3', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'tatsuya', ['a3'], { ...kitchenO, eyes: 'normal', brow: -0.1, mouth: 'smile', look: -0.3, lightFrom: 'right', z0: 1.0, z1: 1.08 }); } },
  { at: 'a4', finish: { vignette: 0.55 }, draw: typing(0, 1) },
  { at: 'a5', finish: { vignette: 0.55 }, draw: typing(1, 2) },
  { at: 'a6', finish: { vignette: 0.6 }, draw: typing(2, 3) },
  { at: 'a7', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    const cut = D0 * 0.45;
    if (lt < cut) wphone(g, lt, D0, (p, w, h) => { groupChat(p, w, h, { t: 9, msgs: BEFORE, count: 15, scroll: 20 }); compose(p, w, h, { typed: CHARS, t: lt, sendK: inv(cut * 0.5, cut, lt) }); }, { y: 900, z0: 1.16, z1: 1.2 });
    else wphone(g, lt, D0, chat(lt - cut, [...BEFORE, mine(0)], { scroll: 330 }), { y: 800, z0: 1.1, z1: 1.14 });
    tag(g, '8:59　送信', 540, 110, { size: 44, bg: KL.green, color: '#fff', alpha: inv(cut, cut + 0.3, lt) }); } },
  { at: 'a8', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, readChat(2), { y: lerp(800, 900, E(lt / D0)), z0: 1.1, z1: 1.2 }); subBand(g, 0.5); tag(g, '9:00', 540, 110, { size: 56, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) }); mood(g, { desat: 0.15 }); } },
  { at: 'a9', finish: { vignette: 0.65 }, draw(g, lt, D0) { wphone(g, lt, D0, dmChat(lt, [{ t: 0.2, who: 'miho', name: '佐伯ミホ', text: 'あの予約は、\n昨日の夜、取り消しました', time: '9:00' }]), { y: lerp(760, 700, E(lt / D0)), z0: 1.1, z1: 1.25 }); subBand(g, 0.55); tag(g, 'もう1人の私', 540, 130, { size: 40, bg: KL.red, color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'a10', finish: { vignette: 0.7 }, draw(g, lt, D0, S) {
    const cut = D0 * 0.4;
    if (lt < cut) wphone(g, lt, D0, schedShot(inv(0, cut * 0.7, lt)), { y: 760, z0: 1.15, z1: 1.2 });
    else { faceS(g, lt - cut, D0 - cut, S, 'yuki', [], { back: aptBack, ...day, eyes: 'normal', brow: 0.2, mouth: 'line', look: 0.3, lookY: 0.2, lightFrom: 'right', z0: 1.05, z1: 1.2 }); tag(g, '小野ユキ', 540, 200, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(cut, cut + 0.3, lt) }); }
    tag(g, '待っていた', 540, 1090, { size: 52, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.6, D0 * 0.8, lt) }); } },

  // ── 中編の頭：偽者の予約は取り消されていた。書いたのは本物の私
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    const cut = D0 * 0.5;
    if (lt < cut) wphone(g, lt, D0, schedShot(1), { y: 760, z0: 1.2, z1: 1.24 });
    else wphone(g, lt, D0, readChat(2), { y: 800, z0: 1.1, z1: 1.16 });
    subBand(g, 0.55); tag(g, '書いたのは、本物の私', 540, 200, { size: 44, bg: KL.red, color: '#fff', alpha: inv(cut, cut + 0.3, lt) }); } },

  // ── 2. 最初の「私も」
  { at: 'b1', finish: { vignette: 0.55 }, draw(g, lt, D0) { wphone(g, lt, D0, readChat(Math.round(lerp(2, 5, clamp(lt / D0)))), { y: 800, z0: 1.1, z1: 1.18 }); subBand(g, 0.5); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { const n = lt < D0 * 0.3 ? 5 : lt < D0 * 0.6 ? 10 : 13; wphone(g, lt, D0, readChat(n), { x: lerp(540, 470, E(lt / 0.6)), y: lerp(800, 1020, E(lt / 0.6)), z0: 1.2, z1: 1.7 }); subBand(g, 0.6); } },
  { at: 'b3', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { ...kitchenO, eyes: 'narrow', brow: 0.4, mouth: 'frown', look: -0.2, lookY: 0.3, phoneLight: true, z0: 1.05, z1: 1.15 }); mood(g, { dark: 0.15 * E(lt / D0) }); } },
  { at: 'b4', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { hinaS(g, lt, D0, S, ['b4'], { ...kitchenO, mouth: 'smile', look: 0.3 }); } },
  { at: 'b5', finish: { vignette: 0.55 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: lt + 9, hi: [1], k: inv(0.2, 0.5, lt) }), { y: lerp(760, 700, E(lt / D0)), z0: 1.05, z1: 1.15 }); subBand(g, 0.5); } },
  { at: 'b6', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => { const pos = readChat(13)(p, w, h); const q = pos[3]; typingDots(p, w, h, { t: lt, on: (lt % 1.5) < 1.1 ? 1 : 0, y: q ? q.y + q.h + 60 : h * 0.6 }); }, { y: lerp(1000, 1040, E(lt / D0)), z0: 1.15, z1: 1.25 }); subBand(g, 0.5); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0) { firstReply(g, lt, D0, { show: inv(D0 * 0.4, D0 * 0.6, lt) }); tag(g, '9:11　最初の返事', 540, 200, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'b8', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.1) }); firstReply(g, 9, D0); g.restore(); subBand(g, 0.5); } },
  { at: 'b9', finish: { vignette: 0.7 }, draw(g, lt, D0) {
    wphone(g, lt, D0, (p, w, h) => { const pos = groupChat(p, w, h, { t: 9, count: 15, scroll: 560, msgs: [...BEFORE, mine(-9, 13), { t: -9, ...REIKA_ME }] }); const q = pos[4]; if (q) { ring(p, 58, q.y - 2, 50, 50, inv(D0 * 0.2, D0 * 0.5, lt)); ring(p, 190, q.y - 22, 100, 30, inv(D0 * 0.3, D0 * 0.6, lt)); } }, { x: lerp(540, 420, E(lt / D0)), y: lerp(820, 760, E(lt / D0)), z0: 1.1, z1: 1.4 });
    subBand(g, 0.6); tag(g, '桐島レイカ', 540, 1090, { size: 52, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) }); } },

  // ── 後編の頭：いきなり本題。レイカさんのあとに、私もが続く
  { at: 'c0', finish: { vignette: 0.55 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(lt, [...BEFORE, mine(-9, 13), { t: -9, ...REIKA_ME }, ...METOO.map((m, i) => ({ ...m, t: 0.2 + i * D0 * 0.2 }))], { scroll: lerp(560, 1100, E(lt / D0)) }), { y: 800, z0: 1.05, z1: 1.12 }); subBand(g, 0.5); tag(g, '私も', 540, 200, { size: 52, bg: KL.sun, color: '#14120a', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'c1', finish: { vignette: 0.55 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(9, [...BEFORE, mine(-9, 13), { t: -9, ...REIKA_ME }, ...METOO.map(m => ({ ...m, t: -9 }))], { scroll: 1100, hi: 5, hiK: inv(0.2, 0.5, lt) }), { x: lerp(540, 480, E(lt / D0)), y: lerp(800, 700, E(lt / D0)), z0: 1.1, z1: 1.3 }); subBand(g, 0.55); card(g, lt, '森川ナツミ（34）', 'いつも最初に返事をくれる人'); } },
  { at: 'c2', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(lt, [...BEFORE, mine(-9, 13), { t: -9, ...REIKA_ME }, ...METOO.map(m => ({ ...m, t: -9 })), { t: 0.2, ...REIKA_BYE }], { scroll: 1330, hi: 9, hiK: inv(0.4, 0.7, lt) }), { y: lerp(800, 860, E(lt / D0)), z0: 1.1, z1: 1.25 }); subBand(g, 0.55); } },
  { at: 'c3', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(lt, [...BEFORE, mine(-9, 13), { t: -9, ...REIKA_ME }, ...METOO.map(m => ({ ...m, t: -9 })), { t: -9, ...REIKA_BYE }, { t: 0.2, sys: '桐島レイカが退出しました' }], { scroll: 1400, hi: 10, hiK: inv(0.4, 0.7, lt), count: 14 }), { y: lerp(860, 900, E(lt / D0)), z0: 1.15, z1: 1.3 }); subBand(g, 0.55); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    const sw = inv(D0 * 0.35, D0 * 0.55, lt);
    const rows = MEMBERS.filter(r => r[0] !== '桐島レイカ').map((r, i) => i === 2 ? [r[0], sw >= 0.5 ? 'kids' : 'miho'] : r);
    wphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: 9, rows, count: 14, hi: [2], k: inv(0.2, 0.5, lt) }), { x: lerp(540, 430, E(lt / D0)), y: lerp(760, 650, E(lt / D0)), z0: 1.05, z1: 1.7 });
    subBand(g, 0.55); if (sw > 0 && sw < 1) { g.save(); g.globalAlpha = 1 - Math.abs(sw - 0.5) * 2; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); } } },
  { at: 'c5', finish: { vignette: 0.65 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(lt, [...METOO.map(m => ({ ...m, t: -9 })), { t: -9, ...REIKA_BYE }, { t: -9, sys: '桐島レイカが退出しました' }, { t: 0.2, sys: '佐伯ミホが退会しました' }], { scroll: 330, hi: 6, hiK: inv(0.4, 0.7, lt), count: 13 }), { y: lerp(860, 900, E(lt / D0)), z0: 1.15, z1: 1.35 }); subBand(g, 0.55); mood(g, { dark: 0.15 * E(lt / D0) }); } },

  // ── 4. またね／最後の1通
  { at: 'apt', finish: { vignette: 0.5 }, draw(g, lt) { aptBack(g); tag(g, '12月19日　朝', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff' }); } },
  { at: 'd1', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { twoKids(g, lt, D0, S, { talkId: 'd1' }); tag(g, '12月19日　朝', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: 1 - inv(0.6, 0.9, lt) }); } },
  { at: 'd2', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { twoKids(g, lt + 1.5, D0 + 1.5, S, { talkId: 'd2' }); } },
  { at: 'd3', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    const cut = D0 * 0.45;
    if (lt < cut) lockF(g, { t: lt, date: '12月19日 土曜日', clock: '20:14', dim: 0.5, notifs: [{ t: 0.2, app: 'talk', title: '小野ユキ', body: '写真を送信しました', time: '20:14' }] });
    else wphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: lunch, date: '11月20日', time: '12:52', info: 'ユキさんから' }), { y: 860, z0: 1.0, z1: 1.06 }); } },
  { at: 'd4', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, lunchView(inv(D0 * 0.3, D0 * 0.6, lt)), { x: lerp(540, 460, E(lt / D0)), y: lerp(860, 820, E(lt / D0)), z0: 1.05, z1: 1.6 }); subBand(g, 0.6); } },
  { at: 'd5', finish: { vignette: 0.55 }, draw(g, lt, D0) { wphone(g, lt, D0, yukiDM(lt, inv(D0 * 0.3, D0 * 0.5, lt)), { y: lerp(760, 700, E(lt / D0)), z0: 1.05, z1: 1.2 }); subBand(g, 0.55); } },
  { at: 'd6', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, lunchView(1), { x: 460, y: 820, z0: 1.6, z1: 1.9 }); subBand(g, 0.6); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 540, 820, 800, 'rgba(255,220,160,1)', 0.12 * E(lt / D0)); g.restore(); } },

  // ── 5. 引き：春の友だち申請
  { at: 'spring', finish: { vignette: 0.45 }, draw(g, lt) { kGate(g, { dim: 0 }); tag(g, '4月', 540, 200, { size: 48, bg: '#0b0d12', color: '#fff' }); } },
  { at: 'e1', finish: { vignette: 0.55 }, draw(g, lt, D0) {
    const cut = D0 * 0.4;
    if (lt < cut) { kGate(g, { dim: 0 }); tag(g, '4月', 540, 200, { size: 48, bg: '#0b0d12', color: '#fff' }); }
    else lockF(g, { t: lt - cut, date: '4月8日 水曜日', clock: '21:40', dim: 0.4, notifs: [{ t: 0.1, app: 'talk', title: '友だち申請', body: '年長 さくら組 保護者 から', time: '21:40' }] }); } },
  { at: 'e2', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => friendReq(p, w, h, { hiName: inv(D0 * 0.4, D0 * 0.7, lt) }), { y: lerp(800, 700, E(lt / D0)), z0: 1.05, z1: 1.25 }); subBand(g, 0.55); } },
  { at: 'e3', finish: { vignette: 0.75 }, draw(g, lt, D0) {
    nphone(g, lt, D0, (p, w, h) => friendReq(p, w, h, { hiName: 1, hiIcon: inv(D0 * 0.2, D0 * 0.5, lt) }), { y: lerp(700, 520, E(lt / D0)), z0: 1.25, z1: 1.7 });
    subBand(g, 0.6);
    mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'clock', vol: 0.6 },
  { at: 'cold', off: 0.1, type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 2, vol: 0.45 },
  { at: 'k2', type: 'tap3', vol: 0.35 },
  { at: 'k2:end', off: -0.4, type: 'stab', vol: 0.5 },
  { at: 'turn', type: 'stab', vol: 0.6 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a1', type: 'clock', vol: 0.4 },
  { at: 'a4', type: 'tap3', vol: 0.35 },
  { at: 'a5', type: 'tap3', vol: 0.35 },
  { at: 'a6', type: 'tap3', vol: 0.35 },
  { at: 'a7', off: 0.6, type: 'ping', vol: 0.7 },
  { at: 'a8', type: 'clock', vol: 0.5 },
  { at: 'a9', off: 0.2, type: 'notif', vol: 0.6 },
  { at: 'a10', type: 'riser', vol: 0.4 },
  { at: 'a10:end', off: -0.4, type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b1', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'b2', type: 'tap3', vol: 0.3 },
  { at: 'b6', type: 'clock', vol: 0.4 },
  { at: 'b7', off: 0.4, type: 'notif', vol: 0.6 },
  { at: 'b8:end', off: -0.4, type: 'riser', vol: 0.4 },
  { at: 'b9', type: 'stab', vol: 0.6 },
  { at: 'b9:end', off: -0.3, type: 'subdrop', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c0', off: 0.4, type: 'notif', vol: 0.45 },
  { at: 'c0', off: 1.0, type: 'notif', vol: 0.45 },
  { at: 'c0', off: 1.6, type: 'notif', vol: 0.45 },
  { at: 'c3', type: 'ping', vol: 0.5 },
  { at: 'c4', off: 0.6, type: 'stab', vol: 0.5 },
  { at: 'c5', type: 'ping', vol: 0.6 },
  { at: 'c5:end', off: -0.3, type: 'subdrop', vol: 0.5 },
  { at: 'd3', off: 0.2, type: 'notif', vol: 0.6 },
  { at: 'd4', type: 'riser', vol: 0.35 },
  { at: 'spring', type: 'ping', vol: 0.4 },
  { at: 'e1', off: 0.9, type: 'notif', vol: 0.6 },
  { at: 'e2', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'e2:end', off: -0.4, type: 'stab', vol: 0.6 },
  { at: 'e3', type: 'riser', vol: 0.4 },
  { at: 'e3:end', off: 0.3, type: 'subdrop', vol: 0.75 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a4', mood: 'calm' },
  { at: 'a8', mood: 'suspense' },
  { at: 'a10:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b6', mood: 'suspense' },
  { at: 'b9:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'apt', mood: 'calm' },
  { at: 'spring', mood: 'silence' },
  { at: 'e1', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
