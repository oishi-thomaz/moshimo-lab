// 母子手帳 第2話「招待」— 映像・効果音・BGM
// 回収：写真の畳の部屋＝母の部屋／帰り道の写真＝母。置く：破られた12月18日のページ（第4話）・雪
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, ell, line, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure, C } from '../../engine/noir.js';
import { BS, KIDS, oldPhoto, nowPhoto, recordFeed, memberShare, lockB, kitchen, aptOutside, tatamiNow, boshiBook, diaryPage, letterEnv, snow } from '../../engine/boshisets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, naoS, faceS, yoshieS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep02.script.js';

const kitBack = g => kitchen(g, { dawn: 0.5 });
const kit = { bgA: '#3a3a40', bgB: '#1a1a1e' };
const dusk = { bgA: '#5a4a40', bgB: '#1c1612' };
const room = { bgA: '#5a4a36', bgB: '#201810' };
// アパートのドア口（外の廊下から。開いたドアのすき間に暗い部屋）
const doorBack = g => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#6a5a4c'], [1, '#2a221c']]);
  fillRR(g, -300, -300, 560, H + 600, 0, '#1a1410'); glow(g, 120, 700, 500, 'rgba(255,200,140,1)', 0.08);
  fillRR(g, 760, -300, 620, H + 600, 0, '#8c8270'); line(g, 770, -300, 770, H + 300, 10, '#6a6050'); circ(g, 830, 980, 16, '#d8c890');
};
const roomBack = g => tatamiNow(g, { dark: 0.45, desk: false });

// 写真（33年前。右下にオレンジの日付）
const ph = (scene, day, o = {}) => (p, w, h) => oldPhoto(p, w, h, { scene, stamp: `'93 12 ${day}`, ...o });
// 今のこはるの写真
const kh = scene => (p, w, h) => oldPhoto(p, w, h, { scene, P: KIDS.koharu, mole: false, border: false, old: 0, stamp: null });
const way = (p, w, h) => nowPhoto(p, w, h, { mom: P.nao, figureFn: figure });
const MINE = [
  { date: '12月14日（月）', time: '19:40', temp: '36.7', text: 'おにぎり、ぜんぶ食べた。', img: kh('meal'), author: 'ママ' },
  { date: '12月9日（水）', time: '19:12', temp: '36.9', text: '保育園で、どんぐり拾い。', img: kh('park'), author: 'ママ' },
  { date: '12月8日（火）', time: '20:30', temp: '37.0', text: 'お風呂、いやいや。', img: kh('bath'), author: 'パパ' },
];
const DIARY = [
  { date: '12月12日', temp: '36.8', text: 'お風呂で、はじめて\n10まで数えた。' },
  { date: '12月13日', temp: '36.5', text: 'おひるねのあと、\nごきげん。' },
  { date: '12月14日', temp: '36.7', text: 'おにぎりを、\nひとりで食べた。' },
  { date: '12月15日', temp: '36.8', text: '今朝は、ごきげん。' },
];
const DIARY2 = [
  { date: '12月16日', temp: '37.0', text: 'すこし、せきが出る。' },
  { date: '12月17日', temp: '37.6', text: 'ごはんを、残した。\n夜、工場を休めない。' },
];

const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { bgA: '#2a2420', bgB: '#0c0a08', ...o });
const feed = (lt, entries, o = {}) => (p, w, h) => recordFeed(p, w, h, { t: lt + 9, entries, ...o });
const PX = 90, PY = 260, PW = 900, PH = 760;
const camP = (g, lt, D0, c = {}) => cam(g, { x: c.x ?? 540, y: c.y ?? 640, z: slow(lt, D0, c.z0 ?? 1.0, c.z1 ?? 1.05), sy: -320 });
const photoBig = (g, lt, D0, draw, c = {}) => {
  bg(g, '#141210', '#060505');
  g.save(); camP(g, lt, D0, c);
  g.save(); g.translate(PX, PY); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, 0, 0, PW, PH, 6, '#000'); g.shadowColor = 'transparent'; draw(g, PW, PH); g.restore();
  g.restore();
};
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#cfe8d8' }); g.restore(); };
const diaryShot = (g, lt, D0, o = {}, c = {}) => { bg(g, '#1a1612', '#080605'); g.save(); camP(g, lt, D0, c); diaryPage(g, { x: 60, y: 260, w: 960, h: 760, t: lt, ...o }); g.restore(); };
// 母の手が、私の手首をつかむ
const grabHands = (g, lt, D0) => {
  bg(g, '#2a2018', '#0a0806'); tatamiNow(g, { dark: 0.7, desk: false });
  const k = easeOut(inv(0, 0.35, lt)), sh = Math.sin(lt * 40) * 3 * k;
  g.save(); cam(g, { x: 540, y: 700, z: slow(lt, D0, 1.0, 1.12) });
  // ナオの腕（左下から）
  line(g, -100, 1150, 430, 720, 150, P.nao.top); line(g, 430, 720, 560, 620, 110, C.skin); ell(g, 600, 590, 80, 62, C.skin, -0.6);
  // 母の手（右から）
  const hx = lerp(820, 470, k) + sh, hy = lerp(780, 700, k);
  line(g, 1250, 900, hx + 130, hy + 40, 160, P.yoshie.top); ell(g, hx, hy, 105, 82, '#e2b8a0', 0.4);
  for (let i = 0; i < 4; i++) line(g, hx - 60 + i * 34, hy - 50, hx - 90 + i * 34, hy + 60, 26, '#dcb098');
  line(g, hx + 60, hy - 40, hx + 10, hy + 40, 30, '#dcb098');
  g.restore();
};

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 2, title: '招待',
    back: g2 => { tatamiNow(g2, { dark: 0.2, desk: false }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, BS.app); text(g2, 'ばあばを招待したのは、夫', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 200, 28, '#fff'); g2.restore();
      circ(g2, 240, 1480, 50, '#e8d8c0'); text(g2, 'ば', 240, 1482, { size: 48, color: '#7a5a3a', weight: 900 });
      text(g2, 'ばあば', 320, 1450, { size: 50, color: BS.text, align: 'left', weight: 900 }); text(g2, 'パパが招待　11月20日', 320, 1515, { size: 34, color: BS.red, align: 'left', weight: 800 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、ドアを開けた母の顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yoshieS(g, 0, 1, S, [], { back: doorBack, eyes: 'normal', brow: 0.2, look: 0.3, z0: 1.12, z1: 1.12 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yoshieS(g, lt, D0, S, [], { back: doorBack, eyes: 'normal', brow: 0.2, look: 0.3, z0: 1.12, z1: 1.22 }); tag(g, '8年ぶりの母', 540, 230, { size: 42, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'k2', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yoshieS(g, lt, D0, S, ['k2'], { back: doorBack, eyes: 'normal', brow: 0.5, look: 0.1, mouth: 'line', z0: 1.25, z1: 1.35 }); } },
  { at: 'turn', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { ...dusk, eyes: 'wide', brow: -0.6, look: -0.2, z0: 1.08, z1: 1.14 }); } },
  { at: 'k3', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 700, z: slow(lt, D0, 1.05, 1.15) }); lockB(g, { t: 9, date: '12月16日 水曜日', clock: '6:00', dim: 0.4, notifs: [{ t: 0, title: 'こはるの記録', body: '記録した人：ばあば', time: '6:00', img: ph('tatami', 15) }] }); g.restore(); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 手紙
  { at: 'a1', draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'normal', brow: -0.2, mouth: 'line', lightFrom: 'right', look: 0.3 }); card(g, lt, '早川ナオ（36）', '母とは8年会っていない'); } },
  { at: 'a2', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', [], { back: kitBack, ...kit, eyes: 'narrow', brow: 0.4, mouth: 'frown', look: -0.5 }); card(g, lt, '早川リョウ（38）', 'ナオの夫'); } },
  { at: 'a3', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', ['a3'], { back: kitBack, ...kit, eyes: 'narrow', brow: 0.5, mouth: 'frown', look: -0.7, z0: 1.05, z1: 1.12 }); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { bg(g, '#2a2620', '#0c0a08'); g.save(); camP(g, lt, D0, { z0: 1.0, z1: 1.1 }); letterEnv(g, { x: 140, y: 380, hiFrom: inv(D0 * 0.2, D0 * 0.45, lt) }); g.restore(); } },
  { at: 'a5', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', ['a5'], { back: kitBack, ...kit, eyes: 'normal', brow: 0.3, mouth: 'line', look: 0.2 }); } },
  { at: 'a6', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, MINE, { showAuthor: false }), { bgA: '#3a3a40', bgB: '#1a1a1e' }); tag(g, 'こはるの写真', 540, 1110, { size: 36, bg: BS.app, color: '#0a1a10', alpha: inv(0.4, 0.7, lt) }); } },
  { at: 'a7', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => memberShare(p, w, h, { t: lt + 9, hi: [2], k: inv(0.3, 0.6, lt), invK: inv(0.6, 0.9, lt) }), { bgA: '#3a3a40', bgB: '#1a1a1e' }); } },
  { at: 'a8', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', ['a8'], { back: kitBack, ...kit, eyes: 'narrow', brow: 0.6, mouth: 'frown', look: -0.8, z0: 1.08, z1: 1.16 }); } },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, MINE, { showAuthor: false }), { bgA: '#3a3a40', bgB: '#1a1a1e', z0: 1.0, z1: 1.1 }); tag(g, '11月20日から 毎日', 540, 1110, { size: 36, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); mood(g, { dark: 0.15 * ease(clamp(lt / D0)) }); } },
  { at: 'a10', finish: { vignette: 0.75 }, draw(g, lt, D0) { photoBig(g, lt, D0, way, { x: lerp(540, 760, ease(inv(0, D0 * 0.7, lt))), y: 640, z0: 1.0, z1: 1.4 }); tag(g, '撮ったのは、母', 540, 200, { size: 42, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); mood(g, { dark: 0.25 * ease(inv(D0 * 0.5, D0 + 0.6, lt)) }); } },

  // ── 中編の頭：8年会っていない母
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0) { photoBig(g, lt, D0, way, { z0: 1.05, z1: 1.12 }); tag(g, '8年 会っていない母', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },

  // ── 2. どちらさま
  { at: 'b1', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 860, z: slow(lt, D0, 1.0, 1.06) }); aptOutside(g, { t: lt, dusk: 0.55 }); g.restore(); tag(g, '12月16日　午後', 540, 230, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: lerp(540, 400, ease(inv(0, D0 * 0.8, lt))), y: lerp(860, 640, ease(inv(0, D0 * 0.8, lt))), z: slow(lt, D0, 1.0, 1.6) }); aptOutside(g, { t: lt, dusk: 0.55, hiDoor: 2, hiK: inv(D0 * 0.4, D0 * 0.6, lt) }); g.restore(); } },
  { at: 'b3', draw(g, lt, D0, S) { naoS(g, lt, D0, S, ['b3'], { ...dusk, eyes: 'normal', brow: -0.4, mouth: 'line', look: 0.4 }); } },
  { at: 'b4', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yoshieS(g, lt, D0, S, ['b4'], { back: doorBack, eyes: 'normal', brow: 0.5, look: 0.1, z0: 1.15, z1: 1.25 }); card(g, lt, '白石ヨシエ（62）', 'ナオの母'); } },
  { at: 'b5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { ...dusk, eyes: 'wide', brow: -0.6, mouth: 'open', look: 0.2, z0: 1.05, z1: 1.18 }); mood(g, { dark: 0.15 * ease(clamp(lt / D0)) }); } },
  { at: 'b6', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 960, z: slow(lt, D0, 1.0, 1.06) }); tatamiNow(g, { dark: 0.15, book: 1 }); figure(g, P.yoshie, { x: 760, y: 1560, s: 1.7, lightFrom: 'left', look: -0.3 }); g.restore(); } },
  { at: 'b6b', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yoshieS(g, lt, D0, S, ['b6b'], { back: roomBack, ...room, eyes: 'narrow', brow: -0.1, mouth: 'smile', look: -0.3, z0: 1.0, z1: 1.06 }); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    g.save(); cam(g, { x: 540, y: 960, z: slow(lt, D0, 1.0, 1.05) }); tatamiNow(g, { dark: 0.15, desk: false }); g.restore();
    const a = easeOut(inv(D0 * 0.3, D0 * 0.5, lt));
    g.save(); g.globalAlpha = a; g.translate(500, 170); g.rotate(0.04); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; fillRR(g, 0, 0, 520, 440, 4, '#000'); g.shadowColor = 'transparent'; ph('tatami', 15)(g, 520, 440); g.restore();
    tag(g, '33年前の写真', 760, 660, { size: 36, bg: BS.red, color: '#fff', alpha: a });
  } },
  { at: 'b7b', finish: { vignette: 0.65 }, draw(g, lt, D0) {
    const z = slow(lt, D0, 1.3, 1.9);
    g.save(); cam(g, { x: lerp(400, 220, ease(inv(0, D0 * 0.6, lt))), y: lerp(800, 640, ease(inv(0, D0 * 0.6, lt))), z }); tatamiNow(g, { dark: 0.2, desk: false });
    // 使い捨てのカメラ（テレビの上）
    g.save(); g.translate(170, 560); g.rotate(-0.05); fillRR(g, 0, 0, 150, 84, 10, '#2f8a4a'); fillRR(g, 0, 0, 150, 26, 8, '#f2c230'); circ(g, 92, 52, 24, '#1a1a1a'); circ(g, 92, 52, 14, '#4a5a6a'); fillRR(g, 16, 36, 34, 22, 4, '#dfe8ee'); fillRR(g, 116, -10, 22, 12, 3, '#222'); g.restore();
    g.restore();
    const r = inv(D0 * 0.35, D0 * 0.6, lt); if (r > 0) { g.save(); g.globalAlpha = clamp(r); g.lineWidth = 8; g.strokeStyle = BS.red; g.beginPath(); g.ellipse(540, 640, 220 * z / 1.9, 150 * z / 1.9, 0, 0, Math.PI * 2 * clamp(r * 1.2)); g.stroke(); g.restore(); }
  } },
  { at: 'b8', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, [MINE[0]]), room); } },
  { at: 'b9', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yoshieS(g, lt, D0, S, ['b9'], { back: roomBack, ...room, eyes: 'narrow', brow: -0.2, mouth: 'smile', look: 0.5, phoneLight: true, z0: 1.05, z1: 1.15 }); } },
  { at: 'b10', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: roomBack, ...room, eyes: 'wide', brow: -0.7, mouth: 'line', look: -0.4, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 後編の頭：こはるを3歳の私だと思っている
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    bg(g, '#141210', '#060505'); g.save(); camP(g, lt, D0, {});
    g.save(); g.translate(60, 380); kh('park')(g, 460, 400); g.restore(); g.save(); g.translate(560, 380); ph('tatami', 15)(g, 460, 400); g.restore(); g.restore();
    tag(g, 'こはる', 290, 330, { size: 34, bg: '#e8eaee', color: '#333', alpha: inv(0.2, 0.5, lt) }); tag(g, '3歳の私', 790, 330, { size: 34, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) });
    text(g, '＝', 540, 580, { size: 90, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) });
  } },

  // ── 3. 日記
  { at: 'c1', finish: { vignette: 0.6 }, draw(g, lt, D0) { bg(g, '#2a2018', '#0a0806'); g.save(); camP(g, lt, D0, { z0: 1.0, z1: 1.1 }); g.save(); g.translate(270, 240); g.rotate(-0.03); boshiBook(g, 540, 780, { hiName: inv(D0 * 0.45, D0 * 0.7, lt) }); g.restore(); g.restore(); } },
  { at: 'c2', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY }, { z0: 1.05, z1: 1.12 }); tag(g, '育児日記　1993年', 540, 200, { size: 38, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'c3', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY, hi: 3, hiK: inv(0.2, 0.5, lt) }, { x: 300, y: 900, z0: 1.3, z1: 1.45 }); subBand(g, 0.5); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    diaryShot(g, lt, D0, { entries: DIARY, hi: 3, hiK: 1 }, { z0: 1.0, z1: 1.04 });
    const a = easeOut(inv(D0 * 0.3, D0 * 0.5, lt)); g.save(); g.globalAlpha = a; g.translate(600, 640); g.rotate(0.05);
    fillRR(g, 0, 0, 400, 340, 26, '#fff'); fillRR(g, 0, 0, 400, 70, 26, BS.app); text(g, 'すくすく手帳', 200, 36, { size: 28, color: '#fff', weight: 900 });
    text(g, '12月15日（火）6:00', 26, 112, { size: 24, color: BS.sub, align: 'left', weight: 800 }); text(g, '体温 36.8℃', 26, 170, { size: 40, color: BS.text, align: 'left', weight: 900 }); text(g, '今朝は、ごきげん。', 26, 236, { size: 32, color: BS.text, align: 'left', weight: 700 });
    text(g, '記録した人：ばあば', 26, 300, { size: 24, color: BS.red, align: 'left', weight: 800 }); g.restore();
    tag(g, 'まったく同じ', 540, 200, { size: 40, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) });
  } },
  { at: 'c5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { yoshieS(g, lt, D0, S, [], { back: g2 => tatamiNow(g2, { dark: 0.75, desk: false }), bgA: '#1a2030', bgB: '#06080c', eyes: 'narrow', brow: 0, mouth: 'line', look: 0.6, phoneLight: true, z0: 1.05, z1: 1.12 }); tag(g, '毎朝 6:00', 540, 230, { size: 42, bg: BS.app, color: '#0a1a10', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { left: DIARY2, entries: DIARY, torn: true, tornK: inv(D0 * 0.6, D0 * 0.9, lt) }, { z0: 1.0, z1: 1.06 }); } },
  { at: 'c7', finish: { vignette: 0.7 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { left: DIARY2, torn: true }, { x: lerp(540, 800, ease(inv(0, D0 * 0.6, lt))), y: 640, z0: 1.0, z1: 1.35 }); tag(g, '12月18日', 540, 200, { size: 44, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); } },
  { at: 'c8', finish: { vignette: 0.75 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { left: DIARY2, torn: true }, { x: 640, y: 640, z0: 1.3, z1: 1.5 }); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },

  // ── 4. 引き
  { at: 'grab', finish: { vignette: 0.75 }, draw(g, lt, D0) { grabHands(g, lt, D0); } },
  { at: 'c9', finish: { vignette: 0.75 }, draw(g, lt, D0) { grabHands(g, lt + 0.4, D0 + 0.4); } },
  { at: 'c10', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { yoshieS(g, lt, D0, S, ['c10'], { back: roomBack, ...room, eyes: 'wide', brow: -0.6, mouth: 'open', look: 0, z0: 1.1, z1: 1.3 }); snow(g, lt, { a: 0.7 * ease(inv(D0 * 0.4, D0, lt)) }); } },
  { at: 'c11', finish: { vignette: 0.8 }, draw(g, lt, D0) {
    bg(g, '#0a0c12', '#020305'); snow(g, lt + 3, { a: 0.6 });
    const a = easeOut(inv(0.1, 0.5, lt));
    g.save(); g.shadowColor = 'rgba(255,75,85,.9)'; g.shadowBlur = 40; text(g, '12月18日', 540, 620, { size: 150, color: '#f4f6f8', weight: 900, alpha: a }); g.restore();
    tag(g, 'あさって', 540, 840, { size: 64, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) });
    mood(g, { dark: inv(D0 * 0.7, D0 + 0.9, lt) * 0.8 });
  } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2', off: 0.2, type: 'stab', vol: 0.6 },
  { at: 'turn', type: 'subdrop', vol: 0.5 },
  { at: 'k3', off: 0.2, type: 'notif', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a3', type: 'riser', vol: 0.35 },
  { at: 'a4', off: 0.3, type: 'stab', vol: 0.6 },
  { at: 'a7', type: 'tap3', vol: 0.35 },
  { at: 'a7:end', off: -0.7, type: 'hit', vol: 0.6 },
  { at: 'a9', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'a10', type: 'riser', vol: 0.45 },
  { at: 'a10:end', off: -0.8, type: 'stab', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b2', type: 'clock', vol: 0.35 },
  { at: 'b3', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'b4', off: 0.1, type: 'stab', vol: 0.6 },
  { at: 'b5', type: 'subdrop', vol: 0.5 },
  { at: 'b7', type: 'riser', vol: 0.4 },
  { at: 'b7:end', off: -0.7, type: 'hit', vol: 0.6 },
  { at: 'b9', off: 0.3, type: 'stab', vol: 0.7 },
  { at: 'b10', type: 'subdrop', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c2', type: 'tap3', vol: 0.3 },
  { at: 'c4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'c4:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'c6', type: 'riser', vol: 0.45 },
  { at: 'c7', type: 'hit', vol: 0.7 },
  { at: 'c8', type: 'subdrop', vol: 0.6 },
  { at: 'grab', type: 'impact', vol: 0.7 },
  { at: 'c10', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'c10:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'c11', off: 0.2, type: 'hit', vol: 0.7 },
  { at: 'c11:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a9', mood: 'suspense' },
  { at: 'a10:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b4', mood: 'suspense' },
  { at: 'b10:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c6', mood: 'suspense' },
  { at: 'grab', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
