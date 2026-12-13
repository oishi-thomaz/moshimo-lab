// クラスLINE 第4話「スタンプ」— 映像・効果音・BGM
// 回収：笑 のスタンプ（右側の吹き出し）＝押してすぐ消そうとした。消えたのは自分の画面からだけ／ナツミがいつも最初に返事をする＝ナツミも黙っていた1人
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood } from '../../engine/noir.js';
import { lockF, sleepKid } from '../../engine/furimasets.js';
import { kid } from '../../engine/ichisets.js';
import { KL, avatar, groupChat, memberList, soraPhoto, waraStamp, sunflower, bedroom, kGate, photoView, aptDoor, schedList } from '../../engine/classsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, mihoS, faceS, cover as coverBase, endCard, talking } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep04.script.js';

const dark = { bgA: '#0c1020', bgB: '#03040a' };
const day = { bgA: '#2a2e36', bgB: '#14161c' };
const warm = { bgA: '#3a3028', bgB: '#14100c' };
const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...dark, ...o });
const dphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...day, ...o });
const wphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...warm, ...o });
const E = lt => ease(clamp(lt));

// 背景：家（夜・リビング）／幼稚園の門（朝）
const homeBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#4a3a30'], [1, '#1a1410']]); fillRR(g, 680, 200, 300, 460, 10, '#2a3348'); line(g, 830, 200, 830, 660, 8, '#5a4a3c'); glow(g, 300, 300, 700, 'rgba(255,200,140,1)', 0.18); };
const gateBack = g => { kGate(g, { dim: 0.12 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.4)']]); };
const hinaSleep = (g, lt, D0, o = {}) => { bedroom(g, { glowA: o.glowA ?? 0.6 }); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.08) }); sleepKid(g, P.hina, kid, { x: 520, y: 700, s: 3.0, t: lt }); g.restore(); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,20,50,.35)'], [1, 'rgba(0,0,8,.55)']]); };
// 名前の札
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 200, 180, 680, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#d8d0b0' }); g.restore(); };
const ring = (p, cx, cy, rx, ry, k, lw = 7) => { if (k <= 0) return; p.save(); p.globalAlpha = clamp(k); p.lineWidth = lw; p.strokeStyle = KL.red; p.beginPath(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2 * clamp(k * 1.2)); p.stroke(); p.restore(); };

// 笑 のスタンプの画面写真（レイカさんが切り取って貼ったもの。第3話の引きと同じ）
const stampCrop = (p, w, h) => {
  sunflower(p, w, h);
  waraStamp(p, w * 0.72, h * 0.55, Math.min(w, h) / 320);
  text(p, '既読 12', w * 0.44, h * 0.7, { size: Math.min(w, h) * 0.075, color: '#5a4a2a', align: 'right', weight: 800 });
  text(p, '21:03', w * 0.44, h * 0.8, { size: Math.min(w, h) * 0.075, color: '#5a4a2a', align: 'right', weight: 800 });
};
// クラスLINE：レイカさんの1通と、朝までに増えたメッセージ
const REIKA = [
  { t: -9, who: 'reika', name: '桐島レイカ', text: 'みなさん。\n本物のミホさんが押したのは、\nこれです', time: '21:30' },
  { t: -9, who: 'reika', name: '桐島レイカ', img: stampCrop, iw: 400, ih: 300, time: '21:30' },
];
const BLAME = [
  { who: '上', name: '上田カオリ', text: 'え、これミホさん？', time: '21:34' },
  { who: '坂', name: '坂本エリ', text: 'ソラくん、かわいそう', time: '22:02' },
  { who: '石', name: '石井マユ', text: '子どもの写真に笑うなんて。\n最低', time: '23:47' },
  { who: '大', name: '大西リカ', text: '説明してください', time: '6:15' },
];
const blame = (n, t0 = 0, dt = 0.5) => [...REIKA, ...BLAME.slice(0, n).map((m, i) => ({ ...m, t: t0 + i * dt }))];
const chat = (t, msgs, o = {}) => (p, w, h) => groupChat(p, w, h, { t, msgs, ...o });

// 遠足の夜の、ひまわり組（ユキさん抜き）（ミホのスマホ。背景はひなの描いたひまわり）
const SG = (stampT = -9, o = {}) => [
  { t: -9, who: 'reika', name: '桐島レイカ', img: (q, iw, ih) => soraPhoto(q, iw, ih), iw: 360, ih: 220, time: '12:41' },
  { t: -9, who: 'reika', name: '桐島レイカ', text: 'ソラくん、今日もひとり笑', time: '12:41' },
  { t: -9, who: '上', name: '上田カオリ', text: 'ママに似たんだね笑', time: '12:44' },
  ...(o.tanaka ? [{ t: -9, who: '田', name: '田中ミキ', text: '笑笑', time: '13:02' }] : []),
  ...(o.noStamp ? [] : [{ t: stampT, me: !o.other, who: 'miho', name: '佐伯ミホ', stamp: true, read: 12, time: '21:03' }]),
];
const secret = (t, msgs, o = {}) => (p, w, h) => groupChat(p, w, h, { t, title: 'ひまわり組（ユキさん抜き）', count: 13, msgs, bgKind: 'sunflower', scroll: 90, ...o });
// スタンプの長押し：送った日時（info）／メニュー（menu）。stampY＝スタンプの吹き出しの上端
function press(p, w, h, { k = 1, mode = 'info', hiTime = 0, hiDel = 0, t = 9, stampY = 776 } = {}) {
  if (k <= 0) return;
  p.save(); p.globalAlpha = clamp(k) * 0.55; p.fillStyle = '#000'; p.fillRect(0, 0, w, h); p.restore();
  p.save(); p.globalAlpha = clamp(k);
  // スタンプだけ浮かせる
  fillRR(p, w - 26 - 160 - 10, stampY - 10, 180, 176, 26, 'rgba(255,255,255,.25)'); waraStamp(p, w - 26 - 80, stampY + 78, 1.0);
  const y0 = stampY - 420, cw = w - 120, cx = 60;
  p.shadowColor = 'rgba(0,0,0,.5)'; p.shadowBlur = 30; fillRR(p, cx, y0, cw, 380, 30, '#fff'); p.shadowColor = 'transparent';
  if (mode === 'info') {
    text(p, 'メッセージの情報', w / 2, y0 + 60, { size: 32, color: KL.sub, weight: 800 });
    line(p, cx + 30, y0 + 104, cx + cw - 30, y0 + 104, 2, '#e3e5ea');
    text(p, '送信', cx + 50, y0 + 170, { size: 34, color: KL.sub, align: 'left', weight: 800 });
    text(p, '11月20日（金）', cx + cw - 50, y0 + 170, { size: 40, color: KL.text, align: 'right', weight: 900 });
    text(p, '21:03', cx + cw - 50, y0 + 260, { size: 92, color: KL.text, align: 'right', weight: 900 });
    text(p, '既読 12', cx + 50, y0 + 330, { size: 30, color: KL.sub, align: 'left', weight: 800 });
    ring(p, cx + cw - 170, y0 + 222, 230, 108, hiTime, 8);
  } else {
    const items = ['返信', 'コピー', '自分の画面から削除'];
    items.forEach((s, i) => {
      const y = y0 + 40 + i * 110;
      if (i === 2 && hiDel > 0) { p.save(); p.globalAlpha *= clamp(hiDel) * (0.55 + 0.3 * Math.sin(t * 6)); fillRR(p, cx + 14, y - 10, cw - 28, 100, 24, 'rgba(255,75,85,.3)'); p.restore(); }
      text(p, s, cx + 60, y + 40, { size: 40, color: i === 2 ? KL.red : KL.text, align: 'left', weight: 800 });
      if (i < 2) line(p, cx + 30, y + 95, cx + cw - 30, y + 95, 2, '#eceef2');
    });
  }
  p.restore();
}
const pressScreen = (o = {}) => (p, w, h) => { const pos = secret(9, SG())(p, w, h); press(p, w, h, { stampY: pos[3] ? pos[3].y : 666, ...o }); };
// 私の画面（スタンプを消したあと）
const SG_GONE = k => (p, w, h) => { secret(9, SG(-9, { noStamp: k >= 1 }))(p, w, h); };

// レイカさんのスマホの古い画面写真：もも組（桐島さん抜き）
const OLD = [
  { t: -9, who: '岡', name: '岡田ナオ', text: '桐島さん、今日も\nひとりで座ってた笑', time: '20:03' },
  { t: -9, who: '吉', name: '吉川マキ', text: '話しかけないでおこ', time: '20:05' },
  { t: -9, who: '岡', name: '岡田ナオ', stamp: true, time: '20:05' },
];
const oldShot = (hiK = 0) => (p, w, h) => {
  p.save(); p.filter = 'saturate(0.7)';
  groupChat(p, w, h, { t: 9, title: 'もも組（桐島さん抜き）', count: 11, msgs: OLD, status: '20:12' });
  p.restore();
  ring(p, w / 2, 40 + 72, w * 0.48, 56, hiK, 8);
};
const oldView = (hiK = 0) => (p, w, h) => photoView(p, w, h, { img: oldShot(hiK), date: '2020年6月12日', time: '20:12', info: 'レイカさんの写真' });

// ナツミさんとの個別のトーク
const NATSU = [
  { who: 'natsumi', name: '森川ナツミ', text: '私も、あのグループ\n全部読んでた', time: '22:41' },
  { who: 'natsumi', name: '森川ナツミ', text: '黙ってたのは、\nミホさんだけじゃない', time: '22:41' },
  { who: 'natsumi', name: '森川ナツミ', text: 'だから、戻ってきて', time: '22:44' },
];
const natsu = (t, times) => (p, w, h) => groupChat(p, w, h, { t, title: '森川ナツミ', count: null, msgs: NATSU.slice(0, times.length).map((m, i) => ({ ...m, t: times[i] })) });
// あのグループで笑った3人（レイカ・上田・田中）
const laughScreen = (k3 = 0, kRead = 0) => (p, w, h) => {
  const pos = groupChat(p, w, h, { t: 9, title: 'ひまわり組（ユキさん抜き）', count: 13, msgs: SG(-9, { tanaka: true }), bgKind: 'sunflower', scroll: 200 });
  for (const i of [1, 2, 3]) { const q = pos[i]; if (q) ring(p, q.x + q.w / 2, q.y + q.h / 2, q.w / 2 + 34, q.h / 2 + 22, k3 - (i - 1) * 0.25, 7); }
  const s = pos[4]; if (s && kRead > 0) ring(p, s.x - 70, s.y + s.h - 40, 80, 36, kRead, 7);
};
// クラスLINE：ナツミさんが本物の私を招待
const INVITE = [...REIKA, ...BLAME.map(m => ({ ...m, t: -9 })), { t: 0, sys: '森川ナツミが佐伯ミホを招待しました' }];

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 4, title: 'スタンプ',
    back: g2 => { bedroom(g2, { glowA: 0.8 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, KL.sun); text(g2, 'このスタンプを押したのは', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1376, 780, 400, 18, '#fff'); g2.restore();
      g2.save(); g2.beginPath(); g2.rect(166, 1392, 748, 368); g2.clip(); g2.translate(166, 1392); soraPhoto(g2, 748, 368, { date: '2026.11.20' }); g2.restore();
      waraStamp(g2, 700, 1600, 1.25);
      fillRR(g2, 800, 1420, 110, 110, 55, KL.red); text(g2, '？', 855, 1477, { size: 76, color: '#fff', weight: 900 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、クラスLINEのトーク画面（笑 のスタンプの画面写真に、私を責めるメッセージ）
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { nphone(g, 0, 1, chat(9, blame(2, -9), { scroll: 260, hi: 1, hiK: 1 }), { y: 700, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt + 9, blame(4, 9 + D0 * 0.1, D0 * 0.2), { scroll: lerp(260, 560, E(lt / D0)), hi: 1, hiK: 1 }), { y: 700, z0: 1.1, z1: 1.2 }); tag(g, 'ひまわり組 保護者', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(9, REIKA, { hi: 1, hiK: inv(D0 * 0.4, D0 * 0.6, lt) }), { y: lerp(700, 760, E(lt / D0)), z0: 1.15, z1: 1.3 }); subBand(g, 0.5); } },
  { at: 'turn', finish: { vignette: 0.55 }, draw(g, lt) { bedroom(g, { glowA: 0.8 }); g.save(); g.globalAlpha = 0.55; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. スタンプ
  { at: 'a1', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => { secret(9, SG())(p, w, h); }, { y: lerp(860, 800, E(lt / D0)), z0: 1.0, z1: 1.15 }); tag(g, '11月20日　遠足の夜', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt + 9, blame(4, 9, 0), { scroll: lerp(200, 640, E(lt / D0)) }), { y: 760, z0: 1.0, z1: 1.08 }); tag(g, '12月11日　朝6時', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt + 9, blame(4, 9, 0), { scroll: 640, hi: 4, hiK: inv(0.2, 0.5, lt) }), { x: lerp(540, 470, E(lt / D0)), y: lerp(760, 820, E(lt / D0)), z0: 1.15, z1: 1.4 }); subBand(g, 0.6); } },
  { at: 'a4', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'tatsuya', ['a4'], { back: homeBack, bgA: '#4a3a30', bgB: '#1a1410', eyes: 'normal', brow: 0.3, mouth: 'line', look: -0.3, lightFrom: 'left' }); card(g, lt, '佐伯タツヤ（38）', 'ミホの夫'); } },
  { at: 'a5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: homeBack, bgA: '#4a3a30', bgB: '#1a1410', eyes: 'narrow', brow: 0.3, mouth: 'line', look: -0.4, lookY: 0.3, phoneLight: true, z0: 1.05, z1: 1.18 }); mood(g, { dark: 0.2 * E(lt / D0) }); } },
  { at: 'a6', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, pressScreen({ k: inv(D0 * 0.15, D0 * 0.4, lt), mode: 'info', t: lt + 9 }), { y: 760, z0: 1.0, z1: 1.1 }); } },
  { at: 'a7', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, pressScreen({ k: 1, mode: 'info', hiTime: inv(0.2, 0.6, lt), t: lt + 9 }), { x: lerp(540, 640, E(lt / D0)), y: lerp(760, 570, E(lt / D0)), z0: 1.1, z1: 1.55 }); subBand(g, 0.6); } },
  { at: 'a8', finish: { vignette: 0.7 }, draw(g, lt, D0) { hinaSleep(g, lt, D0, { glowA: 0.4, z0: 1.05, z1: 1.18 }); tag(g, '11月20日　夜8時', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a9', finish: { vignette: 0.75 }, draw(g, lt, D0) {
    nphone(g, lt, D0, (p, w, h) => { const pos = groupChat(p, w, h, { t: lt, title: 'ひまわり組（ユキさん抜き）', count: 13, msgs: SG(D0 * 0.35), bgKind: 'sunflower', scroll: 90 }); const q = pos[3]; if (q) ring(p, q.x + q.w / 2, q.y + q.h / 2, 120, 116, inv(D0 * 0.55, D0 * 0.8, lt), 8); }, { x: lerp(540, 620, E(lt / D0)), y: lerp(780, 840, E(lt / D0)), z0: 1.05, z1: 1.3 });
    mood(g, { desat: 0.25, dark: 0.15 * E(lt / D0) }); subBand(g, 0.6);
    tag(g, '11月20日　夜9時3分', 540, 1090, { size: 40, bg: '#0b0d12', color: '#fff', alpha: Math.min(inv(0.1, 0.4, lt), 1 - inv(D0 * 0.5, D0 * 0.6, lt)) });
    tag(g, '押したのは、私', 540, 1090, { size: 52, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.6, D0 * 0.8, lt) }); } },

  // ── 中編の頭：子どもの写真に 笑 のスタンプ。押したのは本物の私（前編の最後の画面の続き）
  { at: 'b0', finish: { vignette: 0.65 }, draw(g, lt, D0) {
    nphone(g, lt, D0, (p, w, h) => { const pos = secret(9, SG())(p, w, h); const q = pos && pos[3]; if (q) ring(p, q.x + q.w / 2, q.y + q.h / 2, 120, 116, inv(0.3, 0.7, lt), 8); }, { x: 620, y: 840, z0: 1.3, z1: 1.36 });
    subBand(g, 0.6); tag(g, '押したのは、本物の私', 540, 1090, { size: 44, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },

  // ── 2. 消せなかった
  { at: 'b1', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, pressScreen({ k: inv(D0 * 0.2, D0 * 0.5, lt), mode: 'menu', t: lt + 9 }), { y: 760, z0: 1.0, z1: 1.1 }); mood(g, { desat: 0.25 }); tag(g, 'あの夜', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    const cut = D0 * 0.4;
    if (lt < cut) nphone(g, lt, D0, pressScreen({ k: 1, mode: 'menu', hiDel: inv(0, cut * 0.6, lt), t: lt + 9 }), { y: 640, z0: 1.15, z1: 1.2 });
    else nphone(g, lt, D0, (p, w, h) => { secret(9, SG(-9, { noStamp: true }))(p, w, h); }, { y: 760, z0: 1.1, z1: 1.15 });
    mood(g, { desat: 0.25 }); subBand(g, 0.6);
    tag(g, '私の画面', 540, 1090, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(cut + 0.1, cut + 0.4, lt) }); } },
  { at: 'b3', finish: { vignette: 0.65 }, draw(g, lt, D0) {
    dphone(g, lt, D0, (p, w, h) => { const pos = secret(9, SG(-9, { other: true }))(p, w, h); const q = pos && pos[3]; if (q) ring(p, q.x + q.w / 2, q.y + q.h / 2 + 10, 130, 130, inv(D0 * 0.3, D0 * 0.6, lt), 8); }, { x: lerp(540, 460, E(lt / D0)), y: lerp(760, 860, E(lt / D0)), z0: 1.05, z1: 1.3 });
    subBand(g, 0.6); tag(g, 'みんなの画面', 540, 130, { size: 44, bg: KL.red, color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },

  // ── 3. レイカさん
  { at: 'gate', finish: { vignette: 0.5 }, draw(g, lt) { gateBack(g); } },
  { at: 'b4', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: gateBack, ...day, eyes: 'normal', brow: 0.3, mouth: 'line', look: 0.4, lightFrom: 'left', z0: 1.0, z1: 1.06 }); tag(g, '12月11日　朝', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b5', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, ['b5'], { back: gateBack, ...day, eyes: 'normal', brow: -0.3, mouth: 'line', look: 0.3, lightFrom: 'left', z0: 1.05, z1: 1.12 }); } },
  { at: 'b6', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'reika', ['b6'], { back: gateBack, ...day, eyes: 'narrow', brow: 0.2, mouth: 'line', look: -0.2, lightFrom: 'right', z0: 1.0, z1: 1.1 }); card(g, lt, '桐島レイカ（37）', 'クラスLINEの管理人'); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'reika', ['b7'], { back: gateBack, ...day, eyes: 'narrow', brow: 0.5, mouth: 'frown', look: 0.5, lookY: 0.3, lightFrom: 'right', z0: 1.1, z1: 1.18 }); mood(g, { dark: 0.1 * E(lt / D0) }); } },
  { at: 'b8', finish: { vignette: 0.55 }, draw(g, lt, D0) { dphone(g, lt, D0, oldView(0), { y: lerp(960, 820, E(lt / D0)), z0: 1.0, z1: 1.1, rot: lerp(0.06, 0, E(lt / 0.6)) }); tag(g, 'レイカさんのスマホ', 540, 130, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'b9', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, oldView(inv(D0 * 0.3, D0 * 0.6, lt)), { y: lerp(820, 480, E(lt / 0.8)), z0: 1.1, z1: 1.45 }); subBand(g, 0.6); } },
  { at: 'b10', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'reika', [], { back: gateBack, ...day, eyes: 'narrow', brow: 0.6, mouth: 'frown', look: 0, lightFrom: 'right', z0: 1.1, z1: 1.3 }); mood(g, { dark: 0.3 * E(lt / D0) }); tag(g, '外された側', 540, 200, { size: 48, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },

  // ── 後編の頭：外す側のレイカさんも、昔は外される側（中編の最後の画面の続き）
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, oldView(1), { y: 480, z0: 1.4, z1: 1.48 }); subBand(g, 0.6); } },

  // ── 4. 既読の10人
  { at: 'c1', finish: { vignette: 0.65 }, draw(g, lt) { lockF(g, { t: lt, date: '12月11日 金曜日', clock: '22:41', dim: 0.5, notifs: [{ t: 0.2, app: 'talk', title: '森川ナツミ', body: '私も、あのグループ全部読んでた', time: '22:41' }] }); } },
  { at: 'c2', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, natsu(lt, [0.1]), { y: 700, z0: 1.05, z1: 1.12 }); card(g, lt, '森川ナツミ（34）', 'ひまわり組のママ・いつも最初に返事をする人'); } },
  { at: 'c3', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, natsu(lt + 9, [-9, 9.1]), { y: lerp(760, 700, E(lt / D0)), z0: 1.15, z1: 1.3 }); subBand(g, 0.5); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, laughScreen(inv(D0 * 0.3, D0 * 0.9, lt) * 1.5, 0), { y: 760, z0: 1.0, z1: 1.1 }); tag(g, '笑ったのは、3人', 540, 200, { size: 48, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.6, D0 * 0.8, lt) }); } },
  { at: 'c5', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, laughScreen(1.5, inv(0.2, 0.6, lt)), { x: lerp(540, 660, E(lt / D0)), y: lerp(780, 900, E(lt / D0)), z0: 1.1, z1: 1.4 }); subBand(g, 0.6); tag(g, '残りの10人は、既読だけ', 540, 1090, { size: 44, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'c6', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, natsu(lt + 9, [-9, -9, 9.1]), { y: 700, z0: 1.15, z1: 1.22 }); subBand(g, 0.5); } },
  { at: 'c7', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, INVITE.map(m => m.sys ? { ...m, t: 0.2 } : m), { scroll: 780, hi: 6, hiK: inv(0.4, 0.8, lt), count: 15 }), { y: lerp(760, 720, E(lt / 0.8)), z0: 1.1, z1: 1.55 }); subBand(g, 0.55); } },
  { at: 'c8', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => memberList(p, w, h, { t: lt + 9, hi: inv(D0 * 0.3, D0 * 0.5, lt) > 0 ? [2, 3] : [2], k: inv(0.2, 0.5, lt) }), { y: lerp(760, 700, E(lt / D0)), z0: 1.1, z1: 1.25 }); subBand(g, 0.55); mood(g, { dark: 0.15 * E(lt / D0) }); } },

  // ── 5. 引き
  { at: 'morning', finish: { vignette: 0.5 }, draw(g, lt) { aptDoor(g, { dusk: 0.15, open: 1 }); } },
  { at: 'd1', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: lerp(1100, 1400, E(lt / D0)), z: slow(lt, D0, 1.0, 1.15) }); aptDoor(g, { dusk: 0.15, open: 1 }); g.restore(); tag(g, '12月19日　朝8時58分', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => schedList(p, w, h, { t: lt + 9, hi: inv(D0 * 0.3, D0 * 0.5, lt) }), { y: lerp(960, 700, E(lt / D0)), z0: 1.0, z1: 1.25 }); subBand(g, 0.55); tag(g, 'もう1人の私の、予約の1通', 540, 130, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'd3', finish: { vignette: 0.75 }, draw(g, lt, D0) {
    g.save(); cam(g, { x: 540, y: lerp(600, 330, E(lt / D0)), z: slow(lt, D0, 1.0, 1.5) }); lockF(g, { t: 9, date: '12月19日 土曜日', clock: '8:59', dim: 0.3, notifs: [] }); g.restore();
    tag(g, 'あと1分', 540, 1090, { size: 60, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) });
    mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'ping', vol: 0.8 },
  { at: 'cold', off: 0.1, type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'notif', vol: 0.5 },
  { at: 'k1', off: 0.6, type: 'notif', vol: 0.45 },
  { at: 'k1', off: 1.2, type: 'notif', vol: 0.45 },
  { at: 'k1:end', off: -0.6, type: 'stab', vol: 0.5 },
  { at: 'k2:end', off: -0.4, type: 'subdrop', vol: 0.5 },
  { at: 'turn', type: 'stab', vol: 0.6 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a1', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'a2', type: 'notif', vol: 0.5 },
  { at: 'a2', off: 0.7, type: 'notif', vol: 0.45 },
  { at: 'a3', type: 'hit', vol: 0.5 },
  { at: 'a5', type: 'subdrop', vol: 0.4 },
  { at: 'a6', type: 'tap3', vol: 0.35 },
  { at: 'a7', type: 'riser', vol: 0.4 },
  { at: 'a7:end', off: -0.5, type: 'stab', vol: 0.6 },
  { at: 'a8', type: 'clock', vol: 0.35 },
  { at: 'a9', off: 0.8, type: 'ping', vol: 0.6 },
  { at: 'a9', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'a9:end', off: -0.3, type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b1', type: 'tap3', vol: 0.35 },
  { at: 'b2', type: 'tap3', vol: 0.35 },
  { at: 'b3', type: 'stab', vol: 0.5 },
  { at: 'b6', type: 'hit', vol: 0.45 },
  { at: 'b8', type: 'tap3', vol: 0.3 },
  { at: 'b9', type: 'riser', vol: 0.4 },
  { at: 'b9:end', off: -0.5, type: 'stab', vol: 0.6 },
  { at: 'b10', type: 'subdrop', vol: 0.75 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c1', type: 'notif', vol: 0.6 },
  { at: 'c4', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'c5', type: 'stab', vol: 0.55 },
  { at: 'c7', type: 'ping', vol: 0.6 },
  { at: 'c8', type: 'subdrop', vol: 0.5 },
  { at: 'morning', type: 'clock', vol: 0.4 },
  { at: 'd2', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'd3', type: 'clock', vol: 0.5 },
  { at: 'd3:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a6', mood: 'suspense' },
  { at: 'a9:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b6', mood: 'suspense' },
  { at: 'b10:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c4', mood: 'suspense' },
  { at: 'morning', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
