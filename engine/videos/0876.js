import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// 3週間、ベッドから出なかったら？（台本 S296・リアル版）
// 背景 engine/real/0876/scenes.py（昼の寝室・研究の病室・公園の道）、人物 sprites.py（20歳の5人と、50歳になった同じ5人）
// 5人の小さい研究と出す。病気で寝ている人の話にしない。体型・年齢を笑わない

const KEN = 'ダラスの寝たきり研究（男性5人）', GO = [['p', 130], ['q', 335], ['r', 540], ['s', 745], ['t', 950]];
const DIM = (b = 'ken', k = 0.3) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const Y = { x: 400, y: 1730, h: 900 };
function shot0(t) {       // 布団に飛び込んだ体が、起き上がると50歳の歩き方
  shot('heya', t, 3.0, 1.0, 1.05); const v = t < 0.3;
  if (v) chr('y_tobi', { x: lerp(560, 830, t / 0.3), y: lerp(1500, 1330, t / 0.3), h: 860, lift: 60 * Math.sin((t / 0.3 * 0.7 + 0.3) * Math.PI), rot: -0.25 - t * 1.2 });
  else { const w = t - 0.3; chr(Math.floor(w / 0.42) % 2 ? 'y_yobo1' : 'y_yobo2', { x: lerp(640, 400, ease(clamp(w / 2.2))), y: 1730, h: 880, rot: 0.1 + Math.sin(w * 7.5) * 0.03, sy: 0.97 }); el.flash.style.opacity = w < 0.08 ? 0.3 : 0; bub('go', lerp(640, 400, ease(clamp(w / 2.2))) + 20, 810, t, 0.45); }
  return S;
}
const RB = [['30年の 老化', 0.41, BLUE, '−12%'], ['3週間の 寝たきり', 0.93, RED, '−27%']];
const s30 = [(t, d) => { shot('heya', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.8); chr(Math.floor(t / 0.42) % 2 ? 'y_yobo1' : 'y_yobo2', { x: 540 - 30 * t, y: 1740, h: 960, rot: 0.1 + Math.sin(t * 7.5) * 0.03 }); hud('ベッドから 出ない生活', '3週間後'); top(t, '体力は', 'ガクッと落ちた', RED, 0.2); return S; }, (t, d) => { DIM('heya'); K.bars(t, RB, { y: 420, max: 620 }); hud('体が 酸素を使う力（最大）', '同じ5人'); return S; }];
function go5(t, suf, o = {}) { GO.forEach(([k, x], i) => { const u = o.step ? pop(t, 0.05 + i * o.step, 0.28) : 1; if (u > 0.02) chr((o.pre || '') + k + suf, { x, y: 1470 + (i % 2) * 50, h: 700, sy: u * breathe(t + i), sx: 0.7 + 0.3 * u, ...(o.lift ? { lift: Math.abs(Math.sin(t * o.lift + i * 0.9)) * 22 } : {}), dark: o.dark || 1 }); }); }
const s1966 = two((t, d) => { shot('ken', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.8); chr('h_miru', { x: 300, y: 1720, h: 920, sy: breathe(t) }); K.paper(t, d * 0.42, 720, 660, 460, 330, '<b style="margin-top:40px;font-size:40px">実験の 記録</b><i></i><b style="margin-top:22px;font-size:100px;color:#c8322e">1966年</b>', 5); return S; });
const s5 = [(t, d) => { shot('ken', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.8); go5(t, '_waka', { step: d * 0.1 }); hud(KEN, '20歳'); return S; }, (t, d) => { shot('ken', t, d, 1.0, 1.06); chr('p_neru', { x: 610, y: 1330, h: 760, clip: 1010, sy: breathe(t, 0.4) }); chr('h_miru', { x: 200, y: 1740, h: 900, sy: breathe(t) }); hud(KEN, '寝たきり 開始'); return S; }];
const sDame = [(t, d) => { shot('ken', t, d, 1.05, 1.1); const v = t > d * 0.3 && t < d * 0.62; chr(v ? 'p_okiru' : 'p_neru', { x: 610, y: v ? 1290 : 1330, h: 760, clip: 1010, sy: breathe(t, 0.5) }); chr('h_dame', { x: 200, y: 1740, h: 900, sy: breathe(t) }); if (t > d * 0.35) bub('dame', 300, 800, t, d * 0.36); hud(KEN, '起きるの 禁止'); return S; }, (t, d) => { shot('ken', t, d, 1.1, 1.14, 0, 0, 0, 0, 0.75); chr('p_neru', { x: 610, y: 1330, h: 760, clip: 1010, sy: breathe(t, 0.5), dark: 0.8 }); hud('ベッドの上で', '3週間'); top(t, '寝たまま', Math.round(lerp(1, 21, clamp(t / (d * 0.65)))) + '日目', GOLD, 0.05); return S; }];
const sTen = [(t, d) => { shot('heya', t, d, 1.0, 1.05); chr('y_goro', { x: 850, y: 1330, h: 760, clip: 1050, sy: breathe(t, 0.6) }); hearts(t, clamp(t / 0.4), 850, 640); hud('ベッドから 出ない生活', '1日目'); bub('sai', 640, 560, t, 0.25); return S; }, (t, d) => { shot('heya', t, d, 1.05, 1.1); chr('y_phone', { x: 850, y: 1330, h: 760, clip: 1050, sy: breathe(t, 0.6) }); hud('ベッドから 出ない生活', '1日目'); ['学校', 'バイト'].forEach((s, i) => { const e = $g('nai' + i), u = pop(t, 0.2 + i * 0.35, 0.3); e.style.opacity = t > 0.2 + i * 0.35 ? 1 : 0; e.style.transform = `scale(${u})`; }); return S; }];
const s27 = [(t, d) => { shot('heya', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.55); chr('y_yobo2', { x: 780, y: 1720, h: 860, dark: 0.8, sy: breathe(t, 1.6) }); K.batt(t, 0, 350, 660, lerp(1, 0.98, t / d), { w: 400, lab: '体が 酸素を使う力' }); hud(KEN, '3週間後'); return S; }, (t, d) => { shot('heya', t, d, 1.05, 1.08, 0, 0, 0, 0, 0.55); chr('y_yobo1', { x: 780, y: 1720, h: 860, dark: 0.8, sy: breathe(t, 1.6) }); K.batt(t, 0, 350, 660, lerp(1, 0.73, ease(clamp(t / 0.8))), { w: 400, lab: '体が 酸素を使う力' }); hud(KEN, '3週間後'); top(t, 'たった3週間で', '−27%', RED, 0.3); return S; }];
const s50 = two((t, d) => { shot('ken', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.85); if (t < d * 0.3) go5(t, '_waka'); else go5(t - d * 0.3, '_toshi', { pre: 'o', step: 0.12 }); hud('同じ 5人', t < d * 0.3 ? '20歳' : '30年後'); return S; });
const s12 = [(t, d) => { shot('ken', t, d, 1.05, 1.08, 0, 0, 0, 0, 0.75); go5(t, '_toshi', { pre: 'o', dark: 0.9 }); hud('30年で 落ちた体力は', '50歳'); return S; }, (t, d) => { DIM(); K.batt(t, 0, 540, 640, lerp(1, 0.88, ease(clamp(t / 0.7))), { w: 520, lab: '体が 酸素を使う力' }); hud(KEN, '30年後'); top(t, '30年ぶんの 老化で', '−12%', BLUE, 0.3); return S; }];
const sOmoi = [(t, d) => { DIM('heya'); K.bars(t, RB.slice(0, 1), { y: 420, max: 620 }); hud('体が 酸素を使う力（最大）', '同じ5人'); return S; }, (t, d) => { DIM('heya'); K.bars(t, RB, { y: 420, max: 620, old: 1 }); hud('体が 酸素を使う力（最大）', '同じ5人'); top(t, '3週間の 寝たきりが', '2倍以上 重い', RED, 0.8); return S; }];
const RUN = [['uq', 110, 1500, 660, 0.1], ['ur', 960, 1500, 660, 0.2], ['us', 330, 1590, 740, 0.05], ['ut', 760, 1590, 740, 0.25], ['up', 545, 1740, 880, 0]];
function hashi(t, dk = 1) { RUN.forEach(([k, x, y, h, o]) => chr(`${k}_run${1 + Math.floor((t + o) / 0.22) % 2}`, { x: x + Math.sin(t * 1.3 + x) * 14, y, h, lift: Math.abs(Math.sin((t + o) * Math.PI / 0.22)) * 20, dark: dk })); }
const sTsu = [(t, d) => { shot('ken', t, d, 1.0, 1.06, 0, 0, 0, 0, lerp(0.5, 0.95, clamp(t / d))); chr('op_toshi', { x: 540, y: 1740, h: 960, sy: breathe(t) }); bub('mada', 540, 700, t, 0.3); return S; }, (t, d) => { shot('michi', t, d, 1.0, 1.1); hashi(t); hud('走る・こぐ・歩く を 少しずつ', '半年'); top(t, '50歳の 5人が', '運動スタート', GREEN, 0.3); return S; }];
const L3 = [['20歳', 100, '基準'], ['50歳', 88, '−12%'], ['半年 運動', 100, '戻った']];
const sKekka = two((t, d) => { if (t < d * 0.76) { DIM('michi', 0.36); K.line(t, L3, 80, 104, GREEN, { d: d * 0.62 }); } else { shot('michi', t, d, 1.05, 1.1); chr('up_guts', { x: 540, y: 1740, h: 960, sy: breathe(t), ...hop(t, d * 0.77, 0.32, 40) }); } hud(KEN + '・平均', t < d * 0.4 ? '50歳' : '半年後'); if (t > d * 0.55) top(t, '結果：50歳の体力は', '20歳と同じ所へ', GOLD, d * 0.56); return S; });
const sToshi = two((t, d) => { shot('michi', t, d, 1.0, 1.1); hashi(t); if (t > d * 0.45) top(t, '老けさせるのは', '年齢だけじゃない', GOLD, d * 0.47); return S; });
const sAsk = (t, d) => { shot('heya', t, d, 1.0, 1.03); chr('y_goro', { x: 850, y: 1330, h: 760, clip: 1050, sy: breathe(t, 0.6) }); return S; };

film({
  dir: '../assets/real0876/', bg: ['heya', 'ken', 'michi'],
  sp: ['y_tobi', 'y_yobo1', 'y_yobo2', 'y_goro', 'y_phone', 'p_neru', 'p_okiru', 'h_miru', 'h_dame', 'up_guts', ...['p', 'q', 'r', 's', 't'].flatMap(k => [k + '_waka', `o${k}_toshi`, `u${k}_run1`, `u${k}_run2`])],
  bubs: { go: ['体が 50歳…？', '#fff', '#c84a4a'], dame: ['起きちゃ だめです', '#20242c', '#fff'], sai: ['最高〜', '#2a1a00', '#ffd27a'], mada: ['まだ 続きがある', '#2a1a00', '#ffd27a'] },
  css: `#gfx .nai{position:absolute;left:90px;padding:18px 44px;border-radius:26px;background:rgba(255,255,255,.95);color:#2a3a5a;font-size:56px;font-weight:900;opacity:0;box-shadow:0 12px 28px rgba(0,0,0,.35)}#gfx .nai b{color:#c84a4a}`,
  html: ['学校', 'バイト'].map((s, i) => `<div class="nai" id="nai${i}" style="top:${420 + i * 140}px">${s} <b>なし</b></div>`).join(''), ids: ['nai0', 'nai1'], shot0,
  plan: [
    ['3週間後、体力は', s30[0]],
    ['30年分より大きく<br>落ちていた。', s30[1]],
    ['これは想像じゃない。', s1966[0]],
    ['1966年に本当にやった<br>実験だ。', s1966[1]],
    ['アメリカの大学が、<br>20歳の男5人を', s5[0]],
    ['ベッドに寝かせた。', s5[1]],
    ['起き上がるのも<br>歩くのも禁止。', sDame[0]],
    ['それを3週間。', sDame[1]],
    ['1日目は天国。', sTen[0]],
    ['学校もバイトもない。', sTen[1]],
    ['3週間後。体が<br>酸素を使う力が、', s27[0]],
    ['27%落ちていた。', s27[1]],
    ['30年後、同じ5人を', s50[0]],
    ['もう一度呼んで<br>測ってみた。', s50[1]],
    ['50歳になった5人の<br>低下は、', s12[0]],
    ['12%。', s12[1]],
    ['つまり、30年の老化より、', sOmoi[0]],
    ['3週間の寝たきりのほうが<br>重かった。', sOmoi[1]],
    ['でも続きがある。', sTsu[0]],
    ['50歳の5人が<br>半年運動した。', sTsu[1]],
    ['結果：体力は、', sKekka[0]],
    ['20歳のころと同じ所まで<br>戻った。', sKekka[1]],
    ['体を老けさせていたのは、', sToshi[0]],
    ['年齢だけじゃなかった。', sToshi[1]],
    ['休みの日、<br>最長で何時間寝てた？', sAsk],
  ],
  narr: { '3週間後': 'さんしゅうかんご', '3週間': 'さんしゅうかん', '30年分': 'さんじゅうねんぶん', '30年後': 'さんじゅうねんご', '30年': 'さんじゅうねん', '1966年': 'せんきゅうひゃくろくじゅうろくねん', '20歳': 'はたち', '50歳': 'ごじゅっさい', '男5人': 'おとこ ごにん', '5人': 'ごにん', '半年': 'はんとし', '老化': 'ろうか', '老けさせて': 'ふけさせて', '最長で': 'さいちょうで', '何時間': 'なんじかん', '測って': 'はかって', '低下': 'ていか', '重かった': 'おもかった', '同じ所': 'おなじところ' },
  send: '休みの日ずっと寝てる友だちに 3週間で30年分 って送って。',
  note: '20歳の男性5人だけの小さい研究です。落ちた・戻ったは、体が酸素を使う力（最大酸素摂取量）の5人の平均で、体全体が若返った・老けたという意味ではありません。真似しないでください。病気やけがで休んでいるときは、医師の指示に従ってください。人物は架空です',
  src: 'McGuire DK ほか Circulation 2001;104:1350-1366（ダラスの研究の30年後）／Mitchell JH ほか Circulation 2019;140:1293-1295',
  meta: {
    id: '0876', v2: true,
    hookLine: '布団に飛び込んだ20歳の体が、起き上がると50歳の歩き方になっている。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: '3週間、ベッドから出なかったら？',
    titleHtml: '3週間、ベッドから<br>出なかったら？',
    mood: 'mystery', seed: 876, hits: [0.3, [1, 0.6]], risers: [[10]], impacts: [[1, 0.6], [11, 0.3], [15, 0.3], [17, 0.8], [21, 0.5]],
    sfx: [[0.05, 'whoosh'], [[3, 0], 'whoosh'], [[12, 0.8], 'whoosh']],
    ask: '休みの日、最長で何時間寝た？',
    hashtags: ['もしもラボ', '寝たきり', '運動不足', '体力', '人体の限界'],
    endStats: [['3週間の 寝たきり', '−27%', '体が酸素を使う力'], ['30年の 老化', '−12%', '同じ5人'], ['50歳から 半年運動', '20歳と同じ所へ', '5人の平均']],
    sources: '出典：McGuire ほか Circulation 2001、Mitchell ほか Circulation 2019<br>※男性5人の小さい研究。真似しないでください',
  },
});
