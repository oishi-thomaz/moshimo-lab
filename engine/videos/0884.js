import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// タバコを、1日1本だけに減らしたら？（台本 S308・リアル版）
// 背景 engine/real/0884/scenes.py（会社の裏の喫煙所・大学の会議室・夜の部屋）、人物 sprites.py
// 吸う姿を楽しそうに見せない。約半分は 1箱の人の 増えた分の危険 に対する割合（男性・平均）と必ず出す

const KEN = '141の研究の まとめ', DIM = (b = 'kitsu', k = 0.32) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const kem = (t, x, y, k = 1, s = 1) => K.steam(t, x, y, k * 0.8, s);
// 心臓の形（i＝0〜1 の何個目、f＝赤く光る量 0〜1、lab＝上、tx＝中の文字）
function shinzo(t, i, x, y, w, f, { lab = '', tx = '', op = 1 } = {}) {
  const e = $g('hr' + i), b = 1 + 0.05 * Math.max(0, Math.sin(t * 6.5)) ** 3; Object.assign(e.style, { left: x - w / 2 + 'px', top: y - w / 2 + 'px', width: w + 'px', height: w + 'px', opacity: op, transform: `scale(${b})` });
  const P = 'M100,178 C40,132 14,100 14,66 C14,36 36,18 60,18 C78,18 92,28 100,44 C108,28 122,18 140,18 C164,18 186,36 186,66 C186,100 160,132 100,178Z', yy = 178 - 160 * f;
  e.innerHTML = `<defs><clipPath id="hc${i}"><rect x="0" y="${yy}" width="200" height="200"/></clipPath></defs><path d="${P}" fill="rgba(40,46,60,.85)" stroke="#fff" stroke-width="5"/><path d="${P}" fill="#ff3a2e" clip-path="url(#hc${i})"/><text x="100" y="98" font-size="${tx.length > 4 ? 28 : 40}">${tx}</text>` + (lab ? `<text x="100" y="2" font-size="20">${lab}</text>` : '');
}
const M = { x: 760, y: 1830, h: 1020 };
function tobi(t) { for (let i = 0; i < 12; i++) { const u = clamp((t + 0.12 - i * 0.035) / 0.5); if (u >= 1) continue; chr('prop_kesu', { x: 250 + Math.sin(i * 1.9) * 330 * u, y: 1190 - 620 * u + (i % 3) * 30, h: 190, rot: (i % 2 ? 1 : -1) * u * 5, op: 1 - u }); } }
function shot0(t) { shot('kitsu', t, 3.0, 1.0, 1.05); const v = t > 0.45; chr(v ? 'o_odo' : 'o_jiman', { ...M, sy: breathe(t), ...hop(t, 0.46, 0.3, 24) }); chr(t < 0.25 ? 'prop_hako7' : 'prop_hako1', { x: 250, y: 1560, h: 760 }); tobi(t); shinzo(t, 0, 350, 850, 330 * (0.75 + 0.25 * easeOut(clamp((t + 0.25) / 0.6))), 0.5 + 0.5 * clamp((t + 0.2) / 0.6)); kem(t + 3, 560, 1000, 0.8, 1); return S; }
const HAN = '男性・1箱の人の 増えた分とくらべて';
const s50 = [(t, d) => { shot('kitsu', t, d, 1.0, 1.06); chr('o_mune', { x: 540, y: 1750, h: 980, sy: breathe(t) }); hud('冠動脈の 病気の危険', '男性'); return S; }, (t, d) => { DIM(); shinzo(t, 0, 285, 690, 420, 1, { lab: '1日 1箱', tx: '100%' }); shinzo(t, 1, 795, 690, 420, 0.03, { lab: '1日 1本', tx: '?', op: 0.7 }); hud(HAN, '危険'); return S; }, (t, d) => { DIM(); shinzo(t, 0, 285, 690, 420, 1, { lab: '1日 1箱', tx: '100%' }); shinzo(t, 1, 795, 690, 420, 0.46 * ease(clamp(t / 0.5)), { lab: '1日 1本', tx: '約半分' }); hud(HAN, '危険'); return S; }];
const s20 = [(t, d) => { DIM('kitsu', 0.4); K.two(t, { l: '本数', v: '1/20', s: '20本 → 1本', c: BLUE }, { l: '心臓の 危険', v: '約半分', s: '男性・平均', c: RED }, { y: 440, t1: d * 0.45 }); hud('1箱 20本', '1日1本'); top(t, '減ったのは', '約半分だけ', RED, d * 0.5); return S; }];
const s141 = [(t, d) => { shot('dai', t, d, 1.0, 1.06); chr('h_yomu', { x: 540, y: 1500, h: 900, clip: 1090, sy: breathe(t) }); hud('ユニバーシティ・カレッジ・ロンドン', 'イギリス'); return S; }, (t, d) => { shot('dai', t, d, 1.05, 1.1); chr('h_odo', { x: 540, y: 1500, h: 900, clip: 1090, sy: breathe(t) }); [200, 880, 390, 700].forEach((x, i) => { const u = clamp((t - i * 0.16) / 0.2); if (u > 0) chr('prop_ronbun', { x, y: 1230 + (i > 1 ? 70 : 0) - 500 * (1 - u), h: 470 }); }); top(t, '集めた 研究', '141', GOLD, 0.2); return S; }, (t, d) => { DIM('dai', 0.4); K.big(t, '141の研究', 'をまとめて 計算', { lab: '2018年', col: GOLD, y: 420, size: 150 }); hud('ユニバーシティ・カレッジ・ロンドン', '2018年'); return S; }];
const YO = [['研究者の 予想', 0.05, GRAY, '5%くらい'], ['男性の 結果', 0.46, RED, '46%']];
const s5 = [(t, d) => { shot('dai', t, d, 1.0, 1.06); chr('h_iu', { x: 540, y: 1500, h: 900, clip: 1090, sy: breathe(t) }); bub('yos', 560, 530, t, 0.2); hud('20分の1 なら', '予想'); return S; }, (t, d) => { DIM('dai', 0.34); K.bars(t, YO.slice(0, 1), { y: 420, max: 1300 }); hud(KEN + '・1日1本の人', '1箱の人が 100%'); return S; }];
const s46 = [(t, d) => { DIM('dai', 0.34); K.bars(t, YO, { y: 420, max: 1300, old: 1 }); hud(KEN + '・1日1本の人', '1箱の人が 100%'); return S; }, (t, d) => { DIM('dai', 0.34); K.bars(9, YO, { y: 420, max: 1300, old: 2 }); hud(KEN + '・1日1本の人', '1箱の人が 100%'); top(t, '46% ÷ 5%', '予想の 約9倍', RED, 0.05); return S; }];
const s31 = (t, d) => { shot('kitsu', t, d, 1.06, 1.1, 0, 0, 0, 0, 0.75); chr('j_mune', { x: 330, y: 1740, h: 960, sy: breathe(t) }); shinzo(t, 0, 770, 690, 400, 0.31 * ease(clamp(t / 0.5)), { lab: '1日 1本', tx: '31%' }); hud('女性・1箱の人の 増えた分とくらべて', '危険'); return S; };
const C3 = [['吸わない人', 0.42, BLUE, '1倍'], ['1日1本', 0.62, GOLD, '1.48倍'], ['1日1箱', 0.857, RED, '2.04倍']];
const s148 = [(t, d) => { DIM(); K.cols(t, C3.slice(0, 1)); hud('心臓の病気の なりやすさ', '男性'); return S; }, (t, d) => { DIM(); K.cols(t, C3.slice(0, 2), { old: 1 }); hud('心臓の病気の なりやすさ', '男性'); return S; }];
const s204 = [(t, d) => { DIM(); K.cols(t, C3, { old: 2 }); hud('心臓の病気の なりやすさ', '男性'); return S; }, (t, d) => { shot('yo', t, d, 1.0, 1.06); chr('o_gaman', { x: 540, y: 1750, h: 980, sy: breathe(t, 0.7) }); hud('毎日 がまんした 本数', '19本'); return S; }, (t, d) => { DIM(); K.cols(9, C3, { old: 3 }); hud('心臓の病気の なりやすさ', '男性'); top(t, '19本 がまんしても', '2.04 → 1.48倍', RED, 0.05); return S; }];
const s41 = [(t, d) => { DIM('yo', 0.36); K.two(t, { l: '男性', v: '41%', s: '1日1本の 脳卒中', c: RED }, null, { y: 440 }); hud('1箱の人の 増えた分が 100%', '脳卒中'); return S; }, (t, d) => { DIM('yo', 0.36); K.two(t + 9, { l: '男性', v: '41%', s: '1日1本の 脳卒中', c: RED }, { l: '女性', v: '34%', s: '1日1本の 脳卒中', c: PINK }, { y: 440, t1: 9.05 }); hud('1箱の人の 増えた分が 100%', '脳卒中'); return S; }];
const sYame = [(t, d) => { shot('dai', t, d, 1.0, 1.05); chr('h_iu', { x: 540, y: 1500, h: 900, clip: 1090, sy: breathe(t) }); hud(KEN, '2018年'); return S; }, (t, d) => { DIM('dai', 0.4); K.big(t, '減らす', '', { lab: '答えは', col: GRAY, y: 420, size: 190 }); $g('batsu').style.opacity = clamp((t - d * 0.45) / 0.12); hud(KEN, '答え'); return S; }, (t, d) => { shot('kitsu', t, d, 1.0, 1.06); chr('o_yameru', { x: 540, y: 1750, h: 1000, sy: breathe(t), ...hop(t, 0.1, 0.3, 28) }); top(t, '答えは', 'やめる', GREEN, 0.1); return S; }];
const sKek = [(t, d) => { shot('kitsu', t, d, 1.0, 1.05); chr('o_jiman', { x: 640, y: 1750, h: 980, sy: breathe(t) }); chr('prop_hako1', { x: 230, y: 1250, h: 640 }); hud('1日 20本 → 1本', '減らした人'); return S; }, (t, d) => { DIM(); shinzo(t, 0, 285, 690, 420, 1, { lab: '1日 1箱', tx: '100%' }); shinzo(t, 1, 795, 690, 420, lerp(1, 0.46, ease(clamp(t / 0.7))), { lab: '1日 1本', tx: '約半分' }); hud(HAN, '結果'); return S; }, (t, d) => { shot('kitsu', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.85); chr('o_mune', { x: 720, y: 1750, h: 980, sy: breathe(t) }); shinzo(t, 0, 270, 760, 380, 0.46, { tx: '46%' }); top(t, '結果：心臓の 危険は', '約半分しか 減らない', RED, 0.1); return S; }];
const sOmo = [(t, d) => { shot('kitsu', t, d, 1.0, 1.05); chr('o_miage', { x: 540, y: 1770, h: 860, sy: 0.97 + 0.02 * Math.sin(t * 9) }); const u = clamp(t / 0.35); chr('prop_tabako', { x: 940, y: 860 - 500 * (1 - u * u), h: 860, rot: Math.PI / 2 }); return S; }, (t, d) => { shot('kitsu', t, d, 1.05, 1.1, 0, 0); chr('o_miage', { x: 540 + shake(t, 3), y: 1770, h: 860, sy: 0.93 + 0.015 * Math.sin(t * 9), sx: 1.03 }); chr('prop_tabako', { x: 940 + shake(t, 3), y: 890, h: 860, rot: Math.PI / 2 }); top(t, 'いちばん 重かったのは', '最後の 1本', GOLD, 0.15); return S; }];
const sAsk = (t, d) => { shot('kitsu', t, d, 1.0, 1.03); chr('o_jiman', { ...M, sy: breathe(t) }); chr('prop_hako1', { x: 250, y: 1560, h: 760 }); shinzo(t, 0, 350, 760, 330, 1); return S; };

film({
  dir: '../assets/real0884/', bg: ['kitsu', 'dai', 'yo'],
  sp: ['o_jiman', 'o_odo', 'o_gaman', 'o_mune', 'o_yameru', 'o_miage', 'j_mune', 'h_yomu', 'h_iu', 'h_odo', 'prop_hako7', 'prop_hako1', 'prop_tabako', 'prop_kesu', 'prop_ronbun'],
  bubs: { yos: ['5%くらいのはず', '#20242c', '#fff'] },
  css: `#gfx .hr{position:absolute;opacity:0;overflow:visible;filter:drop-shadow(0 0 34px rgba(255,60,40,.65))}#gfx .hr text{fill:#fff;font-weight:900;text-anchor:middle;font-family:"Noto Sans CJK JP",sans-serif;paint-order:stroke;stroke:rgba(0,0,0,.45);stroke-width:6px}
#gfx #batsu{position:absolute;left:190px;top:560px;width:700px;height:26px;border-radius:13px;background:#ff4a3a;transform:rotate(-8deg);opacity:0}`,
  html: '<svg class="hr" id="hr0" viewBox="0 0 200 200"></svg><svg class="hr" id="hr1" viewBox="0 0 200 200"></svg><div id="batsu"></div>', ids: ['hr0', 'hr1', 'batsu'], shot0, start: 3.2,
  plan: [
    ['男性の心臓の危険は、', s50[0]],
    ['1箱吸う人の', s50[1]],
    ['約半分も残っていた。', s50[2]],
    ['20分の1には、<br>ならなかった。', s20[0]],
    ['イギリスの大学が、', s141[0]],
    ['141の研究を', s141[1]],
    ['まとめて計算した<br>（2018年）。', s141[2]],
    ['研究した人たちの予想は、', s5[0]],
    ['1箱の人の5%くらい。', s5[1]],
    ['ところが、男性は46%。', s46[0]],
    ['予想の約9倍。', s46[1]],
    ['女性でも、<br>31%が残っていた。', s31],
    ['吸わない人とくらべると、', s148[0]],
    ['1日1本の男性は、<br>心臓の病気が1.48倍。', s148[1]],
    ['1箱の男性は、2.04倍。', s204[0]],
    ['19本もがまんしたのに、', s204[1]],
    ['差はこれだけ。', s204[2]],
    ['脳卒中でも、男性は41%、', s41[0]],
    ['女性は34%が残っていた。', s41[1]],
    ['だから研究の答えは、', sYame[0]],
    ['減らす ではなく', sYame[1]],
    ['やめる だった。', sYame[2]],
    ['結果：1本まで減らしても、', sKek[0]],
    ['心臓の危険は<br>約半分までしか', sKek[1]],
    ['下がらなかった。', sKek[2]],
    ['いちばん重かったのは、', sOmo[0]],
    ['最後の1本だった。', sOmo[1]],
    ['まわりの喫煙者、<br>減らす派？やめる派？', sAsk],
  ],
  narr: { '1箱': 'ひとはこ', '20分の1': 'にじゅうぶんのいち', '1日1本': 'いちにちいっぽん', '19本': 'じゅうきゅうほん', '1本': 'いっぽん', '141の': 'ひゃくよんじゅういちの', '約9倍': 'やくきゅうばい', '1.48倍': 'いってんよんはちばい', '2.04倍': 'にてんぜろよんばい', '吸う人': 'すうひと', '吸わない': 'すわない', '脳卒中': 'のうそっちゅう', '減らす派': 'へらすは', 'やめる派': 'やめるは', '重かった': 'おもかった' },
  send: '減らしてるから大丈夫 と言う人に、46% って送って。',
  note: '46%・31%などは、1日20本の人の 吸わない人より増えた分の危険 を100%としたときの、1日1本の人の割合です（平均）。病気になる人の割合ではありません。研究をまとめた推計で、個人差があります。禁煙の相談は、禁煙外来や薬局でできます。人物は架空です',
  src: 'Hackshaw A ほか BMJ 2018;360:j5855（ユニバーシティ・カレッジ・ロンドン。141のコホート研究）',
  meta: {
    id: '0884', v2: true,
    hookLine: '箱から19本が消えて、残った1本の横で、心臓が赤く光る。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: 'タバコを、1日1本だけに減らしたら？',
    titleHtml: 'タバコを、1日1本<br>だけに減らしたら？',
    mood: 'tension', seed: 884, hits: [0.45, [2, 0.1]], risers: [[8]], impacts: [[2, 0.1], [9, 0.5], [11, 0.2], [14, 0.6], [23, 0.4], [25, 0.35]],
    sfx: [[0, 'poof'], [[20, 0.8], 'buzz'], [[25, 0], 'whoosh']],
    ask: '減らす派？やめる派？',
    hashtags: ['もしもラボ', 'タバコ', '禁煙', '心臓', '人体の限界'],
    endStats: [['1日1本の 男性', '46%', '1箱の人の増えた危険が100%'], ['1日1本の 女性', '31%', '同じ'], ['研究者の 予想', '5%くらい', '同じ']],
    sources: '出典：Hackshaw ほか BMJ 2018（141の研究のまとめ）<br>※平均の推計。個人差があります',
  },
});
