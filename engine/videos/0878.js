import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも会社の飲み会に、残業代が出たら？（台本 S299・リアル版）
// 背景 engine/real/0878/scenes.py（座敷の飲み会・夜の飲み屋の通り・次の日の会社）、人物 sprites.py（部長・新人・同僚4人・社長）
// 主役は 残業代のメーター。飲む絵は 乾杯の一瞬だけ。若い女性を笑わない

const CL = 1100, B = { x: 235, y: 1740, h: 960 }, SEKI = [['a', 470, 1390, 640], ['c', 640, 1400, 660], ['d', 810, 1390, 640], ['e', 975, 1400, 650]], N = { x: 810, y: 1790, h: 890 };
const CHIN = '厚生労働省 賃金構造基本統計調査';
const DIM = (b = 'za', k = 0.3) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
function seki(t, pose, o = {}) { SEKI.forEach(([k, x, y, h], i) => chr(`${k}_${typeof pose === 'function' ? pose(k) : pose}`, { x, y, h, clip: CL, sy: breathe(t + i * 0.6), ...o })); }
// 残業代のメーター（タクシーの料金のような箱）
function meter(v, { x = 540, y = 560, s = 1, lab = '残業代メーター' } = {}) { const e = $g('met'); e.style.opacity = 1; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.transform = `translate(-50%,-50%) scale(${s})`; const q = Math.round(v).toLocaleString() + '円'; if ($g('metn').textContent !== q) $g('metn').textContent = q; if ($g('metl').textContent !== lab) $g('metl').textContent = lab; }
function shot0(t) { shot('za', t, 3.0, 1.0, 1.05); seki(t, 'shin'); chr(t < 1.1 ? 'b_kanpai' : Math.sin(t * 18) > 0 ? 'b_buyu' : 'b_buyu2', { ...B, sy: breathe(t), ...hop(t, 0.02, 0.3, 24) }); chr('n_shin', { ...N, sy: breathe(t + 0.5) }); meter(t < 0.2 ? 0 : 89 * Math.floor(1 + (t - 0.2) * 5), { x: 640, y: 830, s: 0.7 + 0.05 * Math.max(0, 1 - Math.abs(t - 0.25) * 6) }); return S; }
const sBuyu = [(t, d) => { shot('za', t, d, 1.04, 1.1, -0.2, -0.2); seki(t, 'shin'); chr(Math.sin(t * 18) > 0 ? 'b_buyu' : 'b_buyu2', { ...B, sy: breathe(t) }); chr('n_shin', { ...N, sy: breathe(t + 0.5) }); meter(lerp(1300, 3600, t / d), { x: 690, y: 490, s: 0.9 }); bub('ore', 290, 775, t, 0.15); hud('会社の飲み会に 残業代', '2時間'); return S; },
  (t, d) => { shot('za', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.5); seki(t, 'kira', { dark: 0.6 }); meter(lerp(3600, 5322, ease(clamp(t / 0.6))), { y: 560, s: 1.25, lab: '1人分の 残業代' }); hud('会社の飲み会に 残業代', '2時間'); top(t, '部長の 武勇伝で', '1人 約5,300円', GOLD, 0.6); return S; }];
const sMotto = two((t, d) => { shot('za', t, d, 1.0, 1.08, 0, 0.3); seki(t, 'kira'); chr(Math.sin(t * 18) > 0 ? 'b_buyu' : 'b_buyu2', { ...B, sy: breathe(t) }); chr(t < d * 0.4 ? 'n_kira' : 'n_motto', { ...N, sy: breathe(t + 0.5), ...hop(t, d * 0.42, 0.3, 40) }); if (t > d * 0.42) bub('motto', 740, 720, t, d * 0.44); meter(5322 + 89 * Math.floor(t * 4), { x: 640, y: 480, s: 0.75 }); return S; });
const sKei = [(t, d) => { DIM(); K.big(t, '34万600円', '1か月・平均', { lab: 'フルタイムの 給料', col: '#fff', y: 410, size: 150 }); hud(CHIN, '2025年'); return S; }, (t, d) => { DIM(); K.big(t, '約2,130円', '34万600円 ÷ 160時間', { lab: '1時間にすると', col: GOLD, y: 410, size: 160 }); hud('単純計算', '1時間'); return S; }];
const s25 = [(t, d) => { DIM(); $g('jik').style.opacity = 1; $g('jik2').style.width = 30 * ease(clamp((t - 0.4) / 0.6)) + '%'; hud('労働基準法 第37条', '1日'); return S; }, (t, d) => { DIM(); K.two(t, { l: 'ふつうの 1時間', v: '2,130円', c: GRAY }, { l: '残業の 1時間', v: '2,660円', c: GOLD }, { t0: -1, t1: 0.15, y: 430 }); hud('労働基準法 第37条', '残業'); top(t, '法律で', '25%増し', RED, 0.6); return S; }];
const s53 = [(t, d) => { DIM(); K.sheet(t, '2時間の 飲み会', [['1時間', '2,129円'], ['25%増し', '× 1.25'], ['2時間', '× 2']], { y: 330, go: t > 0.5 ? ['1人', '約5,300円'] : null, last: t > 0.5 ? t - 0.5 : 9 }); hud('単純計算', '1人分'); return S; }, (t, d) => { shot('za', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.55); seki(t, 'kira', { dark: 0.65 }); meter(lerp(5322, 53220, ease(clamp(t / 0.7))), { y: 560, s: 1.25, lab: '10人分の 残業代' }); hud('単純計算', '10人'); top(t, '2時間で', '約5万3,000円', GOLD, 0.7); return S; }];
const sNi = [(t, d) => { shot('za', t, d, 1.0, 1.05); seki(t, 'kira'); chr('b_iku', { x: 400, y: 1760, h: 1000, sy: breathe(t), ...hop(t, 0.1, 0.32, 34) }); chr('n_kira', { ...N, sy: breathe(t) }); return S; }, (t, d) => { shot('za', t, d, 1.05, 1.1); seki(t, 'kira'); chr('b_iku', { x: 400, y: 1760, h: 1000, sy: breathe(t) }); chr('n_kira', { ...N, sy: breathe(t) }); bub('niken', 480, 700, t, 0.1); return S; }];
const RT = [['d', 900, 1430, 620], ['e', 700, 1440, 640], ['a', 175, 1500, 700], ['c', 910, 1640, 830], ['n', 700, 1760, 900], ['b', 380, 1760, 940]];
function aruku(t, dk = 1) { RT.forEach(([k, x, y, h], i) => chr(`${k}_${frames(t + i * 0.17, ['walk1', 'walk2', 'walk3', 'walk4'], 0.14)}`, { x: x + Math.sin(t + i) * 10, y, h, lift: -bob(t + i * 0.3, 1.8, 14), dark: dk })); }
const sKoe = [(t, d) => { shot('michi', t, d, 1.0, 1.06); aruku(t); meter(lerp(82000, 104600, clamp(t / d)), { y: 520, s: 1.1, lab: '10人分の 残業代' }); hud('会社の飲み会に 残業代', '2軒目へ'); if (t > d * 0.5) top(t, 'メーターが', '10万円を 超えた', RED, d * 0.55); return S; }, (t, d) => { shot('michi', t, d, 1.06, 1.14); aruku(t); meter(104600 + 443 * Math.floor(t * 4), { y: 520, s: 1.1, lab: '10人分の 残業代' }); hud('会社の飲み会に 残業代', '2軒目へ'); return S; }];
const sDen = [(t, d) => { shot('michi', t, d, 1.0, 1.05); const v = t > d * 0.45; if (!v) chr('b_call', { x: 540 + shake(t, 3), y: 1760, h: 1000, sy: breathe(t) }); else chr('b_call', { x: 540, y: 1760, h: 1000, sy: breathe(t, 1.5) }); bub('pru', 540, 680, t, 0.1); hud('会社の飲み会に 残業代', '3軒目の前'); return S; }, (t, d) => { shot('kai', t, d, 1.05, 1.12, 0, 0, 0, 0, 0.62); chr(Math.sin(t * 20) > 0 ? 's_call' : 's_call2', { x: 540, y: 1760, h: 1000, sy: breathe(t, 1.4) }); bub('kai', 540, 680, t, 0.08); return S; }];
const sTsugi = [(t, d) => { shot('kai', t, d, 1.0, 1.05); chr('n_think', { x: 540, y: 1760, h: 960, sy: breathe(t) }); hud('会社の飲み会に 残業代', '次の日'); return S; }, (t, d) => { shot('kai', t, d, 1.05, 1.08, 0, 0, 0, 0, 0.75); chr('n_kaeru', { x: 770, y: 1760, h: 960, sy: breathe(t), ...hop(t, 0.5, 0.3, 36) }); K.paper(t, 0.1, 370, 660, 560, 420, '<b style="margin-top:44px;font-size:44px">お知らせ</b><i></i><b style="margin-top:44px;font-size:60px;line-height:1.4">強制の 飲み会<br><span style="color:#c8322e">なし</span></b>', -4); hud('会社の飲み会に 残業代', '次の日'); return S; }];
const sNoko = [(t, d) => { shot('za', t, d, 1.0, 1.05); ['a', 'c', 'e'].forEach((k, i) => chr(`${k}_warau`, { x: 320 + i * 220, y: 1390, h: 660, clip: CL, sy: breathe(t + i), op: clamp((t - i * 0.2) / 0.2) })); return S; }, (t, d) => { shot('za', t, d, 1.05, 1.12); ['a', 'c', 'e'].forEach((k, i) => chr(`${k}_warau`, { x: 320 + i * 220, y: 1390, h: 660, clip: CL, sy: breathe(t + i), lift: Math.abs(Math.sin(t * 5 + i)) * 14 })); bub('tano', 540, 640, t, 0.15); top(t, '残ったのは', '行きたい人だけ', GREEN, 0.3); return S; }];
const sKekka = [(t, d) => { shot('za', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.6); seki(t, 'kira', { dark: 0.7 }); meter(lerp(0, 53220, ease(clamp(t / d))), { y: 560, s: 1.25, lab: '10人分の 残業代' }); hud('10人・2時間（単純計算）', '飲み会 1回'); return S; }, (t, d) => { shot('za', t, d, 1.05, 1.08, 0, 0, 0, 0, 0.6); seki(t, 'kira', { dark: 0.7 }); meter(53220, { y: 560, s: 1.25 + 0.04 * Math.max(0, 1 - t * 4), lab: '10人分の 残業代' }); hud('10人・2時間（単純計算）', '飲み会 1回'); top(t, '結果：残業代は', '約5万3,000円', GOLD, 0.15); return S; }];
const sTada = [(t, d) => { shot('za', t, d, 1.0, 1.06); seki(t, 'shin'); chr(Math.sin(t * 18) > 0 ? 'b_buyu' : 'b_buyu2', { ...B, sy: breathe(t) }); chr('n_shin', { ...N, sy: breathe(t + 0.5) }); meter(0, { x: 660, y: 520, s: 0.95, lab: '今の 飲み会' }); return S; }, (t, d) => { shot('za', t, d, 1.06, 1.1, 0, 0, 0, 0, 0.7); seki(t, 'shin', { dark: 0.8 }); chr('b_buyu2', { ...B, sy: breathe(t), dark: 0.8 }); chr('n_shin', { ...N, sy: breathe(t + 0.5), dark: 0.8 }); meter(0, { x: 660, y: 520, s: 0.95, lab: '今の 飲み会' }); top(t, 'タダだから', '長かった', GOLD, 0.1); return S; }];
const sAsk = (t, d) => { shot('za', t, d, 1.0, 1.03); seki(t, 'shin'); chr('b_kanpai', { ...B, sy: breathe(t) }); chr('n_shin', { ...N, sy: breathe(t + 0.5) }); meter(0, { x: 640, y: 830, s: 0.7 }); return S; };

film({
  dir: '../assets/real0878/', bg: ['za', 'michi', 'kai'],
  sp: ['b_kanpai', 'b_buyu', 'b_buyu2', 'b_iku', 'b_call', 's_call', 's_call2', 'n_motto', 'n_think', 'n_kaeru', 'a_warau', 'c_warau', 'e_warau', ...['n', 'a', 'c', 'd', 'e'].flatMap(k => [k + '_shin', k + '_kira']), ...['b', 'n', 'a', 'c', 'd', 'e'].flatMap(k => [1, 2, 3, 4].map(i => `${k}_walk${i}`))],
  bubs: { ore: ['おれの 若いころはな', '#20242c', '#fff'], motto: ['もっと 聞きたいです！', '#2a1a00', '#ffd27a'], niken: ['よし、2軒目！', '#20242c', '#fff'], pru: ['プルルルル…', '#fff', '#c84a4a'], kai: ['今すぐ 解散しろ！', '#fff', '#c84a4a'], tano: ['今日は 来たくて来た', '#2a1a00', '#ffd27a'] },
  css: `#gfx #met{position:absolute;width:620px;padding:20px 0 24px;border-radius:30px;background:#14161c;border:10px solid #c8922a;box-sizing:border-box;text-align:center;color:#ffd27a;font-weight:900;font-size:40px;opacity:0;box-shadow:0 20px 44px rgba(0,0,0,.55)}#gfx #metn{display:block;margin:10px 30px 0;padding:6px 0;border-radius:14px;background:#2a0c0a;color:#ff5a3c;font-size:104px;line-height:1.15;font-variant-numeric:tabular-nums;text-shadow:0 0 24px rgba(255,80,50,.65)}
#gfx #jik{position:absolute;left:90px;top:520px;width:900px;height:150px;opacity:0;color:#fff;font-weight:900;font-size:50px;display:flex;overflow:visible}#gfx #jik div{height:100%;display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden}#gfx #jik1{width:70%;background:#3a7ac8;border-radius:26px 0 0 26px}#gfx #jik2{width:0;background:#c84a4a;border-radius:0 26px 26px 0}`,
  html: '<div id="met"><span id="metl"></span><span id="metn"></span></div><div id="jik"><div id="jik1">1日 8時間</div><div id="jik2">残業</div></div>', ids: ['met', 'jik'], shot0,
  plan: [
    ['部長の武勇伝2時間で、', sBuyu[0]],
    ['1人 約5,300円。', sBuyu[1]],
    ['新人は初めて、部長の話を', sMotto[0]],
    ['もっと聞きたいと思った。', sMotto[1]],
    ['計算はこう。平均の給料は、', sKei[0]],
    ['1時間 約2,130円。', sKei[1]],
    ['1日8時間を超えたら、', s25[0]],
    ['法律で25%増し。', s25[1]],
    ['2時間で、1人 約5,300円。', s53[0]],
    ['10人なら 約5万3,000円。', s53[1]],
    ['部長が言う。', sNi[0]],
    ['よし、2軒目いくぞ。', sNi[1]],
    ['メーターは10万円を超える。', sKoe[0]],
    ['全員、笑顔でついていく。', sKoe[1]],
    ['3軒目の前で、社長から<br>電話が鳴る。', sDen[0]],
    ['今すぐ解散しろ。', sDen[1]],
    ['次の日。会社から、', sTsugi[0]],
    ['強制の飲み会が消えた。', sTsugi[1]],
    ['残ったのは、本当に<br>行きたい人だけの', sNoko[0]],
    ['飲み会だった。', sNoko[1]],
    ['結果：10人の<br>飲み会1回で、', sKekka[0]],
    ['残業代は<br>約5万3,000円。', sKekka[1]],
    ['タダだから長かった。', sTada[0]],
    ['それだけだった。', sTada[1]],
    ['会社の飲み会、行きたい？<br>行きたくない？', sAsk],
  ],
  narr: { '武勇伝': 'ぶゆうでん', '2時間': 'にじかん', '1人 約5,300円': 'ひとり やくごせんさんびゃくえん', '1時間 約2,130円': 'いちじかん やくにせんひゃくさんじゅうえん', '1日8時間': 'いちにちはちじかん', '25%増し': 'にじゅうごパーセントまし', '5万3,000円': 'ごまんさんぜんえん', '10人': 'じゅうにん', '10万円': 'じゅうまんえん', '2軒目': 'にけんめ', '3軒目': 'さんげんめ', '次の日': 'つぎのひ', '新人': 'しんじん', '行きたい': 'いきたい', '行きたくない': 'いきたくない', '1回': 'いっかい' },
  send: '次の飲み会の幹事に、10人で5万3,000円 って送って。',
  note: '残業代は、フルタイムで働く人の平均の給料（月34万600円）を月160時間で割り、25%増しで2時間・10人分をかけた単純計算です。今の飲み会に残業代が出るかは、参加が強制かどうかなどで変わります。お酒は20歳から。人物と会社は架空です',
  src: '厚生労働省 令和7年賃金構造基本統計調査（月340,600円）／労働基準法 第37条（25%以上の割増）',
  meta: {
    id: '0878', v2: true,
    hookLine: '部長の 乾杯！ と同時に、残業代のメーターがカチッと回りはじめる。',
    series: '大人の本音', hookType: 'H2', cat: '仕事・会社',
    title: 'もしも会社の飲み会に、残業代が出たら？',
    titleHtml: 'もしも会社の<br>飲み会に、残業代が<br>出たら？',
    mood: 'hopeful', seed: 878, hits: [0.2, [1, 0.6]], risers: [[11]], impacts: [[1, 0.6], [7, 0.6], [9, 0.7], [12, 1.2], [17, 0.2], [21, 0.1]],
    sfx: [[0, 'whoosh'], [[14, 0.1], 'buzz'], [[17, 0.1], 'whoosh']],
    ask: '会社の飲み会、行きたい？',
    hashtags: ['もしもラボ', '飲み会', '新年会', '残業代', '会社員'],
    endStats: [['2時間の 飲み会', '1人 約5,300円', '単純計算'], ['10人なら', '約5万3,000円', '単純計算'], ['残業の 割増', '25%以上', '労働基準法']],
    sources: '出典：厚生労働省 令和7年賃金構造基本統計調査、労働基準法 第37条<br>※月160時間で割った単純計算',
  },
});
