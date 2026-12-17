// 母子手帳 第3話「日記」— 映像・効果音・BGM
// 回収：記録の6時＝夜勤の帰り／耳の下のほくろ＝母が毎晩なでていた。置く：破られた12月18日（第4話）・雪・こはるの熱
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, ell, line, poly, vgrad, glow, rgba, mix, rng, cam, text, tag, SERIF } from '../../engine/core.js';
import { mood, figure, close, C } from '../../engine/noir.js';
import { sleepKid } from '../../engine/furimasets.js';
import { kid } from '../../engine/ichisets.js';
import { BS, KIDS, kidFace, oldPhoto, recordFeed, morningRoom, kitchen, tatamiNow, diaryPage, letterEnv, snow } from '../../engine/boshisets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, naoS, faceS, yoshieS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep03.script.js';

// 夜の台所（日記を読む）
const nightBack = g => { kitchen(g, { dawn: 0 }); g.fillStyle = 'rgba(6,8,14,.55)'; g.fillRect(-300, -300, W + 600, H + 600); glow(g, 300, 900, 700, 'rgba(255,200,130,1)', 0.16); };
const night = { bgA: '#1e1c22', bgB: '#08080c' };
const room = { bgA: '#5a4a36', bgB: '#201810' };
// 33年前の母（29）：髪が黒い。工場では白い帽子
const YY = { ...P.yoshie, hairC: '#2a1c14' };
const YW = { ...YY, top: '#eef0ee', top2: '#d8dcd8' };
// 5歳のナオ（体操服）
const NAO5 = { ...KIDS.nao3, top: '#f6f6f4', top2: '#e2e2de', bottom: '#2a3a7a' };

const ph = (scene, day, o = {}) => (p, w, h) => oldPhoto(p, w, h, { scene, stamp: `'93 12 ${day}`, ...o });
const run5 = (p, w, h) => oldPhoto(p, w, h, { scene: 'park', P: NAO5, stamp: "'95 10 08", mouth: 'smile' });

const DIARY_APR = [
  { date: '4月1日', temp: '36.6', text: '今日から、駅前の工場。\n夜10時から、朝6時まで。' },
  { date: '4月2日', temp: '36.8', text: '朝6時、帰る。\nナオ、今朝もごきげん。' },
  { date: '4月3日', temp: '36.7', text: 'ナオが眠ってから、\n家を出る。ごめんね。' },
  { date: '4月4日', temp: '36.8', text: '朝6時、帰る。\nナオ、ぐっすり。' },
];
const DIARY_MOLE = [
  { date: '5月2日', temp: '36.7', text: '耳の下のほくろを\nなでると、すぐ眠る。' },
  { date: '5月3日', temp: '36.6', text: 'ほくろをなでて、\n10時に家を出る。' },
  { date: '5月4日', temp: '36.8', text: '耳の下のほくろ。\nすぐ眠った。' },
  { date: '5月5日', temp: '36.9', text: 'こどもの日。\nほくろをなでて、眠る。' },
  { date: '5月6日', temp: '36.7', text: '耳の下のほくろを\nなでると、すぐ眠る。' },
  { date: '5月7日', temp: '36.8', text: 'ほくろ。今夜も、\nすぐ眠った。' },
  { date: '5月8日', temp: '36.6', text: '耳の下のほくろを\nなでて、家を出る。' },
  { date: '5月9日', temp: '36.7', text: 'ほくろをなでると、\nわらって眠る。' },
];
const DIARY_OCT = [
  { date: '10月4日', temp: '36.7', text: 'かけっこの練習。\nナオ、はやい。' },
  { date: '10月5日', temp: '36.6', text: '工場、休めない。\nごめんね。' },
  { date: '10月6日', temp: '36.8', text: 'おべんとうは、\nとなりの奥さんに。' },
  { date: '10月7日', temp: '36.7', text: '明日は、運動会。\nナオ、はりきってる。' },
  { date: '10月8日', temp: '36.8', text: '運動会。行けなかった。\n工場で、ナオの写真を\nずっと見ていた。\nかけっこ、1等だったって。\n見たかった。' },
];
const DIARY_DEC = [
  { date: '12月16日', temp: '37.0', text: 'すこし、せきが出る。' },
  { date: '12月17日', temp: '37.6', text: 'ごはんを、残した。\n夜、工場を休めない。' },
];
const FEED = [
  { date: '12月16日（水）', temp: '37.0', text: 'すこし、せきが出る。', img: ph('tatami', 16, { mouth: 'line' }), author: 'ばあば' },
  { date: '12月15日（火）', temp: '36.8', text: '今朝は、ごきげん。', img: ph('tatami', 15), author: 'ばあば' },
];

const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...night, ...o });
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
const ringAt = (g, x, y, rx, ry, k, w = 8) => { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); g.lineWidth = w; g.strokeStyle = BS.red; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2 * clamp(k * 1.2)); g.stroke(); g.restore(); };
const diaryShot = (g, lt, D0, o = {}, c = {}) => { bg(g, '#1a1612', '#080605'); g.save(); camP(g, lt, D0, c); diaryPage(g, { x: 60, y: 260, w: 960, h: 760, t: lt, ...o }); g.restore(); };

// しわくちゃの写真（折れ目の線）
const crumple = (draw, seed = 3) => (p, w, h) => {
  draw(p, w, h); const R = rng(seed);
  p.save();
  for (let i = 0; i < 9; i++) { const x0 = R() * w, y0 = R() * h, x1 = x0 + (R() - 0.5) * w * 0.9, y1 = y0 + (R() - 0.5) * h * 0.9; line(p, x0, y0, x1, y1, Math.max(2, w * 0.004), 'rgba(255,255,255,.35)'); line(p, x0 + 3, y0 + 3, x1 + 3, y1 + 3, Math.max(2, w * 0.004), 'rgba(40,20,0,.25)'); }
  p.globalCompositeOperation = 'multiply'; p.fillStyle = 'rgba(220,200,170,.35)'; p.fillRect(0, 0, w, h);
  p.restore();
};
const crumpled = crumple(run5);

// 33年前の母（29）の顔
const youngS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#3a3a3a', o.bgB || '#121212');
  if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) });
  close(g, o.P || YY, { y: 720, s: 3.6, eyes: 'normal', brow: 0, mouth: 'line', talk: tk * 0.6, lightFrom: 'left', ...o });
  if (o.capW) { const r = 66 * 3.6; g.beginPath(); g.ellipse(540, 720 - r * 0.62, r * 1.08, r * 0.62, 0, Math.PI, 0); g.closePath(); g.fillStyle = '#f2f4f2'; g.fill(); line(g, 540 - r * 1.05, 720 - r * 0.6, 540 + r * 1.05, 720 - r * 0.6, r * 0.08, '#d6dad6'); }
  g.restore();
  if (o.sepia) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(240,180,110,.35)'; g.fillRect(0, 0, W, H); g.restore(); }
};
// 夜の弁当工場（ベルトコンベアに弁当）
const factoryBack = (g, t = 0) => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#26302e'], [1, '#0a0e0e']]);
  for (let i = 0; i < 3; i++) { fillRR(g, 80 + i * 340, 110, 240, 22, 8, '#e8f4f0'); glow(g, 200 + i * 340, 130, 300, 'rgba(210,255,240,1)', 0.13); }
  fillRR(g, -100, 1040, W + 200, 60, 6, '#5a6466');
  const off = (t * 90) % 170;
  for (let x = -200 + off; x < W + 100; x += 170) { fillRR(g, x, 990, 130, 56, 8, '#e8e0d0'); fillRR(g, x + 8, 998, 114, 40, 6, '#c89a5a'); circ(g, x + 40, 1016, 12, '#f4f0e8'); }
  fillRR(g, -100, 1100, W + 200, 900, 0, '#161c1c');
};
// 夜中の暗い部屋で目を覚ました3歳の私（33年前）
const aloneKid = (g, lt, D0, wide = false) => {
  bg(g, '#141820', '#05060a'); tatamiNow(g, { dark: 0.82, desk: false });
  g.save(); cam(g, { x: 540, y: wide ? 900 : 820, z: slow(lt, D0, wide ? 0.62 : 1.0, wide ? 0.58 : 1.08) });
  kidFace(g, KIDS.nao3, { x: 540, y: 720, s: 3.0, eyes: 'wide', mouth: wide ? 'line' : 'open', look: wide ? 0 : -0.6, lightFrom: 'right' });
  // ふとん
  g.beginPath(); g.moveTo(-200, 1150); g.quadraticCurveTo(540, 1010, 1300, 1170); g.lineTo(1300, 2000); g.lineTo(-200, 2000); g.closePath(); g.fillStyle = '#5a4a6a'; g.fill();
  g.restore();
  vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(20,30,70,.35)'], [1, 'rgba(0,0,10,.55)']]);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(240,190,130,.25)'; g.fillRect(0, 0, W, H); g.restore();
};
// 寝ている子（33年前のナオ／今のこはる）
const sleeping = (g, lt, D0, Pk, o = {}) => {
  if (o.old) { bg(g, '#141820', '#05060a'); tatamiNow(g, { dark: 0.7, desk: false }); } else morningRoom(g, { dawn: 0.05, glowA: 0 });
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.08) }); sleepKid(g, Pk, kid, { x: 520, y: 700, s: 3.0, t: lt });
  if (o.hot) { g.save(); g.globalAlpha = clamp(o.hot); g.translate(520, 700); g.rotate(-0.42); for (const sd of [-1, 1]) ell(g, sd * 66 * 3 * 0.5, 66 * 3 * 0.42, 66 * 3 * 0.26, 66 * 3 * 0.16, 'rgba(255,60,60,.45)'); circ(g, 66 * 3 * 0.75, -66 * 3 * 0.35, 66 * 3 * 0.07, '#bfe0ff'); g.restore(); }
  if (o.hand) { // 母の指が、耳の下のほくろをなでる（上から手をのばす）
    const k = Math.sin(lt * 2.4) * 14, fx = 452 + k, fy = 866 + k * 0.3;
    circ(g, 443, 869, 6, '#3a2420');
    line(g, fx - 110, fy - 30, -200, fy - 330, 84, YY.top);
    ell(g, fx - 80, fy - 20, 70, 48, '#e2b8a0', 0.35);
    for (let i = 0; i < 3; i++) line(g, fx - 60, fy - 40 + i * 22, fx - 4, fy - 14 + i * 16, 20, '#dcb098');
  }
  g.restore();
  vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,20,50,.3)'], [1, 'rgba(0,0,8,.5)']]);
  if (o.old) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(240,190,130,.3)'; g.fillRect(0, 0, W, H); g.restore(); }
};
// 日記6冊（机の上に積む）
const notebooks = (g, lt, D0) => {
  bg(g, '#2a2420', '#0c0a08'); nightBack(g);
  g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.08) });
  fillRR(g, -100, 1010, W + 200, 60, 6, '#5a4430');
  const cols = ['#c8b48a', '#b8c4a0', '#d0a890', '#a8b8c8', '#c8c0a0', '#b8a8c0'];
  for (let i = 0; i < 6; i++) {
    const a = easeOut(inv(i * 0.12, i * 0.12 + 0.25, lt)); if (a <= 0) continue;
    const y = 930 - i * 96 - (1 - a) * 60;
    g.save(); g.globalAlpha = a; g.translate(540 + (i % 2 ? 14 : -10), y); g.rotate((i % 3 - 1) * 0.02);
    fillRR(g, -300, 0, 600, 86, 6, cols[i]); fillRR(g, -300, 0, 46, 86, 4, 'rgba(0,0,0,.25)');
    text(g, `育児日記　${1990 + i}`, 20, 44, { size: 36, color: '#2a2018', weight: 700, font: SERIF });
    g.restore();
  }
  g.restore();
  tag(g, '6冊', 540, 230, { size: 50, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) });
};
// 5歳の運動会（親の席が並び、1つだけ空いている）
const undokai = (g, lt, D0) => {
  bg(g, '#141210', '#060505');
  g.save(); camP(g, lt, D0, { z0: 1.0, z1: 1.08 });
  g.save(); g.translate(PX, PY); g.beginPath(); g.rect(0, 0, PW, PH); g.clip();
  vgrad(g, 0, 0, PW, PH * 0.5, [[0, '#a8c8e0'], [1, '#d8e4e8']]); vgrad(g, 0, PH * 0.5, PW, PH * 0.5, [[0, '#c8b088'], [1, '#a89068']]);
  // 万国旗
  g.beginPath(); g.moveTo(-20, 80); g.quadraticCurveTo(PW / 2, 200, PW + 20, 80); g.lineWidth = 3; g.strokeStyle = '#555'; g.stroke();
  const fl = ['#d83a3a', '#f2c230', '#3a7ad8', '#3aa860', '#f4f4f4'];
  for (let i = 0; i < 14; i++) { const x = 20 + i * 66, y = 80 + Math.sin((x / PW) * Math.PI) * 60; poly(g, [[x, y], [x + 50, y + 4], [x + 24, y + 50]], fl[i % 5]); }
  // 保護者の席（ビニールシート）
  const seats = [{ P: P.ryo }, { P: P.nao }, null, { P: { ...P.nao, top: '#7a9ab8', hairC: '#3a2a20' } }, { P: { ...P.ryo, top: '#9a6a5a', glasses: false } }];
  seats.forEach((s, i) => { const x = 110 + i * 170; fillRR(g, x - 74, 600, 148, 70, 6, ['#4a8ad8', '#e8a040', '#3aa860', '#d84a6a', '#8a6ad8'][i]); if (s) figure(g, s.P, { x, y: 640, s: 0.62, lightFrom: 'left', look: 0.2 }); });
  ringAt(g, 110 + 2 * 170, 560, 100, 150, inv(D0 * 0.35, D0 * 0.6, lt), 7);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(240,176,112,.42)'; g.fillRect(0, 0, PW, PH); g.restore();
  text(g, "'95 10 08", PW * 0.95, PH * 0.93, { size: 50, color: '#ff9a3a', align: 'right', weight: 800, font: '"DejaVu Sans Mono", monospace' });
  g.restore(); g.restore();
  tag(g, '5歳の運動会', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) });
};
// 手紙（便せん）。lines の行を順に出す。hi＝赤く光らせる行の範囲 [from, to]
const letterPaper = (g, lt, D0, lines, { hi = null, hiK = 0, show = 99, c = {} } = {}) => {
  bg(g, '#2a2620', '#0c0a08');
  g.save(); camP(g, lt, D0, { z0: 1.0, z1: 1.05, ...c });
  g.save(); g.translate(110, 250); g.rotate(-0.012);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; fillRR(g, 0, 0, 860, 780, 6, '#f8f4ea'); g.shadowColor = 'transparent';
  for (let y = 120; y < 760; y += 84) line(g, 40, y, 820, y, 2, 'rgba(110,140,180,.35)');
  if (hi && hiK > 0) { g.save(); g.globalAlpha = clamp(hiK) * (0.5 + 0.25 * Math.sin(lt * 6)); fillRR(g, 30, 50 + hi[0] * 84, 800, (hi[1] - hi[0] + 1) * 84, 10, 'rgba(255,75,85,.25)'); g.restore(); }
  lines.forEach((s, i) => { const a = clamp(show - i); if (a > 0) text(g, s, 60, 92 + i * 84, { size: 46, color: '#1a1a2a', align: 'left', weight: 500, font: SERIF, alpha: a }); });
  g.restore(); g.restore();
};
const LETTER = ['ナオへ', 'お母さんは、これから、', 'いろんなことを、忘れていきます。', '忘れる前に、この日記を、', '渡したかった。', '12月18日のページは、', 'お母さんが、破りました。', '思い出したくない夜でした。'];
// 体温計（38.9）
const thermo = (g, lt, D0) => {
  bg(g, '#141822', '#05070a'); morningRoom(g, { dawn: 0.0, glowA: 0 }); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
  g.save(); cam(g, { x: 540, y: 700, z: slow(lt, D0, 1.0, 1.15) });
  g.save(); g.translate(540, 680); g.rotate(-0.12);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -120, -400, 240, 820, 120, '#f2f4f6'); g.shadowColor = 'transparent';
  fillRR(g, -90, -300, 180, 330, 22, '#b8c8b8'); fillRR(g, -80, -290, 160, 310, 18, '#cad8c8');
  const blink = lt < 0.6 ? (Math.sin(lt * 30) > 0 ? 1 : 0.3) : 1;
  text(g, '38.9', 0, -170, { size: 92, color: '#151a15', weight: 900, font: '"DejaVu Sans Mono", monospace', alpha: blink });
  text(g, '℃', 0, -70, { size: 50, color: '#151a15', weight: 900, alpha: blink });
  circ(g, 0, 140, 34, '#d8dce0'); fillRR(g, -26, 420, 52, 150, 26, '#c0c6cc');
  g.restore();
  ringAt(g, 520, 560, 190, 170, inv(D0 * 0.3, D0 * 0.5, lt), 9);
  g.restore();
};

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 3, title: '日記',
    back: g2 => { bg(g2, '#2a2018', '#0a0806'); diaryPage(g2, { x: 60, y: 260, w: 960, h: 760, entries: DIARY_APR }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, BS.app); text(g2, '33年前の、母の育児日記', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 220, 28, '#f2ead6'); g2.restore();
      text(g2, '4月2日　36.8度', 200, 1440, { size: 38, color: '#5a3a2a', align: 'left', weight: 800, font: SERIF });
      text(g2, '朝6時、帰る。', 200, 1500, { size: 44, color: '#2a2a40', align: 'left', weight: 700, font: SERIF });
      text(g2, 'ナオ、今朝もごきげん。', 200, 1560, { size: 44, color: '#2a2a40', align: 'left', weight: 700, font: SERIF });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、夜中に日記を開いたナオの顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { naoS(g, 0, 1, S, [], { back: nightBack, ...night, eyes: 'wide', brow: -0.5, look: 0.4, lookY: 0.6, phoneLight: true, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: nightBack, ...night, eyes: 'wide', brow: -0.5, look: 0.4, lookY: 0.6, phoneLight: true, z0: 1.1, z1: 1.2 }); tag(g, '8年会っていない母の、育児日記', 540, 230, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY_APR, hi: 1, hiK: inv(0.2, 0.5, lt) }, { x: 300, y: 560, z0: 1.3, z1: 1.45 }); subBand(g, 0.5); } },
  { at: 'turn', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: nightBack, ...night, eyes: 'wide', brow: -0.7, look: 0, z0: 1.15, z1: 1.2 }); } },
  { at: 'k3', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    morningRoom(g, { t: lt, dawn: 0.3, glowA: 0 });
    const a = easeOut(inv(0.1, 0.5, lt));
    g.save(); g.shadowColor = 'rgba(53,208,127,.9)'; g.shadowBlur = 40; text(g, '6:00', 540, 640, { size: 230, color: '#f4f6fa', weight: 500, alpha: a }); g.restore();
    tag(g, '毎朝 6:00 の記録', 540, 860, { size: 44, bg: BS.app, color: '#0a1a10', alpha: inv(D0 * 0.4, D0 * 0.6, lt) });
  } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 母のいない夜
  { at: 'a1', draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: nightBack, ...night, eyes: 'normal', brow: -0.2, mouth: 'line', look: 0.3 }); card(g, lt, '早川ナオ（36）', '3歳の娘の母親'); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, FEED, { showAuthor: true, hiAuthor: inv(D0 * 0.4, D0 * 0.6, lt) })); tag(g, '記録した人：私の母', 540, 1110, { size: 36, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) }); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY_APR }, { z0: 1.0, z1: 1.06 }); tag(g, '33年前の育児日記', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { notebooks(g, lt, D0); } },
  { at: 'a5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: nightBack, ...night, eyes: 'narrow', brow: 0.3, mouth: 'line', look: -0.4, z0: 1.05, z1: 1.12 }); } },
  { at: 'a6', finish: { vignette: 0.75 }, draw(g, lt, D0) { aloneKid(g, lt, D0); tag(g, '33年前', 540, 200, { size: 38, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a7', finish: { vignette: 0.8 }, draw(g, lt, D0) { aloneKid(g, lt, D0, true); tag(g, '3歳の私', 540, 200, { size: 38, bg: BS.red, color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'a8', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: nightBack, ...night, eyes: 'narrow', brow: 0.5, mouth: 'frown', look: 0.4, z0: 1.05, z1: 1.14 }); tag(g, '8年前', 540, 230, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY_APR, hi: 0, hiK: inv(D0 * 0.3, D0 * 0.5, lt) }, { x: 300, y: 400, z0: 1.25, z1: 1.4 }); subBand(g, 0.5); tag(g, '1993年', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a10', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { youngS(g, lt, D0, S, [], { back: g2 => tatamiNow(g2, { dark: 0.8, desk: false }), bgA: '#1a1c24', bgB: '#06070a', eyes: 'narrow', brow: -0.3, mouth: 'frown', look: -0.7, lookY: 0.6, sepia: true, z0: 1.0, z1: 1.08 }); card(g, lt, '母　白石ヨシエ（29）', '1993年'); } },
  { at: 'a11', finish: { vignette: 0.7 }, draw(g, lt, D0, S) {
    youngS(g, lt, D0, S, [], { back: g2 => { tatamiNow(g2, { dark: 0.5, desk: false }); g2.fillStyle = 'rgba(80,120,200,.25)'; g2.fillRect(0, 0, W, H); }, bgA: '#2a3446', bgB: '#0c1018', eyes: 'narrow', brow: 0.2, mouth: 'smile', look: -0.5, lookY: 0.5, bags: true, sepia: true, z0: 1.05, z1: 1.2 });
    tag(g, '朝 6:00', 540, 200, { size: 44, bg: BS.app, color: '#0a1a10', alpha: inv(0.2, 0.5, lt) });
    tag(g, '工場から、帰ってきた', 540, 290, { size: 40, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.45, D0 * 0.65, lt) });
    mood(g, { dark: 0.2 * ease(inv(D0 * 0.6, D0 + 0.6, lt)) });
  } },

  // ── 中編の頭：私が眠っている夜、母は工場で働いていた
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { youngS(g, lt, D0, S, [], { P: YW, capW: true, back: g2 => factoryBack(g2, lt), bgA: '#26302e', bgB: '#0a0e0e', eyes: 'narrow', brow: 0, mouth: 'line', look: 0.3, lookY: 0.8, bags: true, sepia: true, z0: 1.0, z1: 1.08 }); tag(g, '夜10時〜朝6時　駅前の工場', 540, 200, { size: 38, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },

  // ── 2. ほくろと運動会
  { at: 'b1', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY_MOLE }, { z0: 1.0, z1: 1.06 }); tag(g, 'ほとんど毎日', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY_MOLE, hi: 0, hiK: inv(0.2, 0.5, lt) }, { x: 300, y: 400, z0: 1.3, z1: 1.45 }); subBand(g, 0.5); } },
  { at: 'b3', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: nightBack, ...night, eyes: 'wide', brow: -0.5, mouth: 'line', look: 0.5, mole: true, moleK: inv(D0 * 0.3, D0 * 0.6, lt), z0: 1.05, z1: 1.2 }); } },
  { at: 'b4', finish: { vignette: 0.7 }, draw(g, lt, D0) { sleeping(g, lt, D0, KIDS.nao3, { old: true, hand: true }); tag(g, '毎晩', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: nightBack, ...night, eyes: 'narrow', brow: 0.4, mouth: 'frown', look: -0.3, z0: 1.05, z1: 1.12 }); } },
  { at: 'b6', finish: { vignette: 0.6 }, draw(g, lt, D0) { undokai(g, lt, D0); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY_OCT }, { z0: 1.0, z1: 1.06 }); tag(g, '1995年10月8日', 540, 200, { size: 42, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'b8', finish: { vignette: 0.65 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY_OCT }, { x: 780, y: 360, z0: 1.4, z1: 1.5 }); subBand(g, 0.5); } },
  { at: 'b9', finish: { vignette: 0.65 }, draw(g, lt, D0, S) {
    youngS(g, lt, D0, S, [], { P: YW, capW: true, back: g2 => factoryBack(g2, lt), bgA: '#26302e', bgB: '#0a0e0e', eyes: 'narrow', brow: -0.3, mouth: 'smile', look: 0.2, lookY: 1, sepia: true, z0: 1.05, z1: 1.12 });
    const a = easeOut(inv(D0 * 0.2, D0 * 0.45, lt)); g.save(); g.globalAlpha = a; g.translate(560, 900); g.rotate(-0.08); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; fillRR(g, 0, 0, 380, 300, 4, '#000'); g.shadowColor = 'transparent'; crumpled(g, 380, 300); g.restore();
  } },
  { at: 'b10', finish: { vignette: 0.6 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { entries: DIARY_OCT }, { x: 780, y: 560, z0: 1.4, z1: 1.5 }); subBand(g, 0.5); tag(g, 'かけっこ 1等', 540, 200, { size: 42, bg: BS.app, color: '#0a1a10', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); } },
  { at: 'b11', finish: { vignette: 0.65 }, draw(g, lt, D0) { photoBig(g, lt, D0, crumpled, { z0: 1.0, z1: 1.12 }); tag(g, '5歳の私', 540, 200, { size: 40, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'b12', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: nightBack, ...night, eyes: 'narrow', brow: -0.7, mouth: 'frown', look: 0.2, lookY: 0.6, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 後編の頭：母は、私を捨てていなかった
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    bg(g, '#141210', '#060505'); g.save(); camP(g, lt, D0, {});
    g.save(); g.translate(60, 380); g.rotate(-0.03); crumpled(g, 460, 400); g.restore(); g.save(); g.translate(560, 380); g.rotate(0.02); diaryPage(g, { x: 0, y: 0, w: 460, h: 400, entries: [] }); g.restore();
    text(g, '運動会。行けなかった。', 790, 470, { size: 30, color: '#2a2a40', weight: 500, font: SERIF }); text(g, '工場で、ナオの写真を', 790, 530, { size: 30, color: '#2a2a40', weight: 500, font: SERIF }); text(g, 'ずっと見ていた。', 790, 590, { size: 30, color: '#2a2a40', weight: 500, font: SERIF });
    g.restore();
    tag(g, '母が、工場で見ていた写真', 540, 230, { size: 38, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) });
  } },

  // ── 3. 手紙
  { at: 'c1', finish: { vignette: 0.6 }, draw(g, lt, D0) { bg(g, '#2a2620', '#0c0a08'); nightBack(g); g.save(); camP(g, lt, D0, { z0: 1.0, z1: 1.1 }); letterEnv(g, { x: 140, y: 380, from: 'ナオへ', addr: '白石ヨシエ', hiFrom: inv(D0 * 0.3, D0 * 0.55, lt) }); g.restore(); } },
  { at: 'c2', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', ['c2'], { back: nightBack, ...night, eyes: 'narrow', brow: 0.5, mouth: 'frown', look: -0.6, z0: 1.05, z1: 1.12 }); } },
  { at: 'c3', finish: { vignette: 0.6 }, draw(g, lt, D0) { letterPaper(g, lt, D0, LETTER, { show: 1 + (D0 > 0 ? lt / D0 * 2.2 : 3), hi: [1, 2], hiK: inv(D0 * 0.5, D0 * 0.7, lt) }); } },
  { at: 'c4', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yoshieS(g, lt, D0, S, [], { back: g2 => tatamiNow(g2, { dark: 0.55, desk: false }), ...room, eyes: 'narrow', brow: -0.4, mouth: 'line', look: 0.4, lookY: 0.6, z0: 1.0, z1: 1.08 }); } },
  { at: 'c5', finish: { vignette: 0.65 }, draw(g, lt, D0) { letterPaper(g, lt, D0, LETTER, { show: 5 + (D0 > 0 ? lt / D0 * 2.5 : 3), hi: [5, 6], hiK: inv(D0 * 0.5, D0 * 0.7, lt), c: { x: 540, y: 800, z0: 1.15, z1: 1.25 } }); } },
  { at: 'c6', finish: { vignette: 0.75 }, draw(g, lt, D0) { diaryShot(g, lt, D0, { left: DIARY_DEC, torn: true }, { x: lerp(540, 760, ease(inv(0, D0 * 0.7, lt))), y: 640, z0: 1.0, z1: 1.3 }); tag(g, '破ったのは、母', 540, 200, { size: 44, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); mood(g, { dark: 0.15 * ease(clamp(lt / D0)) }); } },
  { at: 'c7', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: nightBack, ...night, eyes: 'wide', brow: -0.6, mouth: 'line', look: 0.3, lookY: 0.6, z0: 1.1, z1: 1.22 }); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },

  // ── 4. 引き
  { at: 'hot', finish: { vignette: 0.75 }, draw(g, lt, D0) { sleeping(g, lt, D0, KIDS.koharu, { hot: 0.6 }); } },
  { at: 'c8', finish: { vignette: 0.75 }, draw(g, lt, D0) { sleeping(g, lt + 0.4, D0 + 0.4, KIDS.koharu, { hot: 0.6 + 0.4 * clamp(lt / D0) }); tag(g, '12月17日　夜', 540, 230, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'c9', finish: { vignette: 0.75 }, draw(g, lt, D0, S) {
    bg(g, '#0e1420', '#04060a'); morningRoom(g, { dawn: 0.05, glowA: 0 });
    g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.05, 1.15) });
    kidFace(g, KIDS.koharu, { x: 540, y: 700, s: 3.4, eyes: 'closed', mouth: 'open', talk: talking(lt, S, ['c9']) * 0.6, lightFrom: 'left', sweat: lt * 2, cheek: true });
    for (const sd of [-1, 1]) ell(g, 540 + sd * 66 * 3.4 * 0.55, 700 + 66 * 3.4 * 0.42, 66 * 3.4 * 0.22, 66 * 3.4 * 0.14, 'rgba(255,60,60,.4)');
    g.restore(); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,20,50,.25)'], [1, 'rgba(0,0,8,.45)']]);
  } },
  { at: 'c10', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: g2 => morningRoom(g2, { dawn: 0.05, glowA: 0 }), bgA: '#101826', bgB: '#04060a', eyes: 'wide', brow: -0.7, mouth: 'open', look: -0.5, lookY: 0.7, z0: 1.1, z1: 1.2 }); } },
  { at: 'c11', finish: { vignette: 0.75 }, draw(g, lt, D0) { thermo(g, lt, D0); } },
  { at: 'c12', finish: { vignette: 0.8 }, draw(g, lt, D0) {
    bg(g, '#0a0c12', '#020305'); snow(g, lt + 3, { a: 0.6 });
    const a = easeOut(inv(0.1, 0.5, lt));
    g.save(); g.shadowColor = 'rgba(255,75,85,.9)'; g.shadowBlur = 40; text(g, '12月18日', 540, 620, { size: 150, color: '#f4f6f8', weight: 900, alpha: a }); g.restore();
    tag(g, '明日', 540, 840, { size: 64, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) });
    mood(g, { dark: inv(D0 * 0.7, D0 + 0.9, lt) * 0.8 });
  } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2', type: 'tap3', vol: 0.3 },
  { at: 'turn', type: 'subdrop', vol: 0.5 },
  { at: 'k3', off: 0.2, type: 'clock', vol: 0.45 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a4', type: 'tap3', vol: 0.35 },
  { at: 'a5', type: 'riser', vol: 0.3 },
  { at: 'a6', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'a8', off: 0.3, type: 'stab', vol: 0.5 },
  { at: 'a9', type: 'clock', vol: 0.35 },
  { at: 'a11', type: 'riser', vol: 0.45 },
  { at: 'a11:end', off: -0.8, type: 'stab', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b3', off: 0.3, type: 'stab', vol: 0.55 },
  { at: 'b5', type: 'subdrop', vol: 0.5 },
  { at: 'b7', type: 'riser', vol: 0.4 },
  { at: 'b8', type: 'hit', vol: 0.6 },
  { at: 'b9', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'b12', type: 'subdrop', vol: 0.6 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c1', type: 'tap3', vol: 0.3 },
  { at: 'c3', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'c5', type: 'riser', vol: 0.45 },
  { at: 'c5:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'c6', type: 'hit', vol: 0.6 },
  { at: 'c7', type: 'subdrop', vol: 0.6 },
  { at: 'hot', type: 'impact', vol: 0.6 },
  { at: 'c9', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'c11', type: 'notif', vol: 0.5 },
  { at: 'c11:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'c12', off: 0.2, type: 'hit', vol: 0.7 },
  { at: 'c12:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a9', mood: 'suspense' },
  { at: 'a11:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b5', mood: 'suspense' },
  { at: 'b12:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' },
  { at: 'c5', mood: 'suspense' },
  { at: 'hot', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
