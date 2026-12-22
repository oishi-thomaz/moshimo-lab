import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中の恋人が、3か月で結婚したら？（台本 S281・リアル版）
// 背景 engine/real/0858/scenes.py（窓ぎわのカフェ・朝の寝室・夜のリビング）、人物 sprites.py（彼女と彼氏）
// 数字は全部 初婚どうしの夫婦。勢い婚も長い交際も笑わない。離婚の数字は使わない。カフェ・アプリのロゴは出さない

const G = { x: 255, y: 1640, h: 880, clip: TB() }, B = { x: 830, y: 1660, h: 910, clip: TB() };
function TB() { return 1084; }      // テーブルの奥のふち
const TP = 0.28, SRC = '初婚どうしの夫婦';
const KON = (n = '') => `<b style="margin-top:26px;font-size:62px;letter-spacing:14px;color:#a83a4a">婚姻届</b><i></i><i style="margin-top:34px"></i><i style="margin-top:34px"></i>${n}`;
function kon(t, t0) { K.paper(t, t0, 540, 945, 330, 250, KON(), -5); }
function couple(t, g = 'g_suto2', b = 'b_fork2', dark = 1) { chr(g, { ...G, dark, sy: breathe(t) }); chr(b, { ...B, dark, sy: breathe(t + 0.5) }); }
function noti(t, t0) { [[255, 0], [830, 0.08]].forEach(([x, dl], i) => { const e = $g('no' + i), u = pop(t, t0 + dl, 0.25); e.style.opacity = clamp((t - t0 - dl) / 0.08); e.style.left = x + 'px'; e.style.transform = `translate(-50%,0) scale(${u})`; }); }
function shot0(t) {
  shot('cafe', t, 3.0, 1.0, 1.04, 0, 0, 0, 0.1); const g = t > TP + 0.12;
  couple(t, g ? 'g_suto2' : 'g_suto', g ? 'b_fork2' : 'b_fork'); noti(t, -1 + (t < 0.02 ? 0.9 : 0)); kon(t, TP);
  el.flash.style.opacity = t > TP + 0.14 && t < TP + 0.2 ? 0.25 : 0; return S;
}
const sKata = two((t, d) => { const v = t < d * 0.55; shot('cafe', t, d, 1.22, 1.3, v ? -0.8 : 0.85, v ? -0.85 : 0.9, 0, 0); couple(t); kon(9, 0); return S; });
const sNet = two((t, d) => { shot('cafe', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.6); couple(t, 'g_suto2', 'b_fork2', 0.6); kon(9, 0); bub('ikioi', 540, 760, t, 0.3); hud('ネットの本音（ガールズちゃんねる）', '12月'); return S; });
const sNeru = two((t, d) => {       // おたがいの寝相を、まだ知らない
  shot('neru', t, d, 1.12, 1.2, 0.7, 0.8, 0.1, 0.15);
  chr('b_neru', { x: 975, y: 1490, h: 680, clip: 1165, sy: breathe(t) }); chr('g_neru', { x: 800, y: 1470, h: 680, clip: 1165, sy: breathe(t, 0.5), rot: 0.08 * Math.sin(t * 1.3) + 0.06 }); bub('zzz', 760, 800, t, 0.4);
  hud('日本中の恋人が 3か月で結婚', '1日目'); return S;
});
const sKenka = two((t, d) => {      // はじめての大げんかは、トイレットペーパーの向き
  shot('living', t, d, 1.0, 1.06); const s = Math.sin(t * 9) * 5;
  chr('g_okoru', { x: 300 + s, y: 1760, h: 880, sy: breathe(t, 1.6) }); chr('b_okoru', { x: 790 - s, y: 1775, h: 920, sy: breathe(t + 0.4, 1.6) });
  if (t < d * 0.5) bub('omote', 320, 800, t, 0.4); else bub('ura', 760, 780, t, d * 0.5); hud('日本中の恋人が 3か月で結婚', '1週間後'); return S;
});
const sQ = (t, d) => { shot('cafe', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.65, clamp(t / d))); chr('g_think', { ...G, sy: breathe(t) }); chr('b_think', { ...B, sy: breathe(t + 0.5) }); bub('nani', 540, 740, t, 0.3); return S; };
const DIM = () => shot('cafe', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.28);
const s43 = two((t, d) => { DIM(); K.two(t, { l: 'もしもの2人', v: '3か月', c: GRAY }, { l: '夫婦の 平均の<br>交際期間', v: '4.3年', c: GOLD }, { t1: d * 0.3 }); hud(SRC, '2021年'); return S; });
const sDeai = two((t, d) => { DIM(); K.two(t, { l: '出会った年齢<br>夫', v: '26.4歳', c: BLUE }, { l: '出会った年齢<br>妻', v: '24.9歳', c: PINK }, { t1: d * 0.5 }); hud(SRC, '2021年'); return S; });
const RE = ['恋愛で結婚', 0.96, PINK, '4.9年'], NE = ['ネットで出会った', 2.8 / 4.9 * 0.96, BLUE, '2.8年'];
const sRen = [0, 1].map(k => (t, d) => { DIM(); K.bars(t, [RE, NE].slice(0, k + 1), { y: 420, old: k }); hud('交際期間（' + SRC + '）', '2021年'); return S; });
const sWari = [0, 1].map(k => (t, d) => {
  DIM(); K.cols(t, [['2015〜18年の結婚', 0.44, GRAY, '6.0%'], ['2018〜21年の結婚', 1, BLUE, '13.6%']].slice(k ? 0 : 1), { old: k ? 0 : 0 }); hud('ネットで出会った夫婦の割合', SRC); if (k) top(t, '前の調査から', '2倍以上', BLUE, 0.7); return S;
});
const sMonth = two((t, d) => {      // まだ相手の嫌いな食べ物を知らない
  shot('living', t, d, 1.0, 1.05); chr('g_smile', { x: 310, y: 1760, h: 880, sy: breathe(t) }); chr(t > d * 0.5 ? 'b_hatena' : 'b_smile', { x: 780, y: 1775, h: 920, sy: breathe(t + 0.4) });
  bub('piman', 320, 790, t, 0.4, d * 0.5); if (t > d * 0.5) bub('eh', 770, 770, t, d * 0.52); hud('日本中の恋人が 3か月で結婚', '1か月後'); return S;
});
const sKekka = two((t, d) => { shot('cafe', t, d, 1.0, 1.05); couple(t, 'g_smile', 'b_smile'); hud(SRC, '2021年'); top(t, '結果：結婚までの 平均の交際期間', '4.3年', GOLD, 0.3); return S; });
const sTwist = two((t, d) => { shot('cafe', t, d, 1.03, 1.1, 0, 0, 0, 0, 0.92); couple(t, 'g_smile', 'b_smile'); if (t > d * 0.45) { hearts(t, 0.8, 540, 880); top(t, 'ネットで出会った2人', '2.8年', BLUE, d * 0.45); } return S; });
const sAsk = (t, d) => { shot('cafe', t, d, 1.0, 1.03); couple(t); kon(9, 0); return S; };

film({
  dir: '../assets/real0858/', bg: ['cafe', 'neru', 'living'],
  sp: ['g_suto', 'g_suto2', 'g_okoru', 'g_neru', 'g_think', 'g_smile', 'b_fork', 'b_fork2', 'b_okoru', 'b_neru', 'b_think', 'b_smile', 'b_hatena'],
  bubs: { ikioi: ['結婚は 勢いって本当？', '#fff', '#464c5c'], zzz: ['ぐぅ…', '#fff', '#3a4a6a'], omote: ['手前に 出すの！', '#fff', '#c84a4a'], ura: ['いや 奥でしょ！', '#fff', '#3a5a9a'], nani: ['ふつうは 何年？', '#fff', '#464c5c'], piman: ['今日 ピーマンね', '#2a1a00', '#ffd27a'], eh: ['え…（きらい）', '#fff', '#464c5c'] },
  css: `#gfx .no{position:absolute;top:1125px;padding:12px 26px;border-radius:24px;background:rgba(255,255,255,.96);color:#c83a5a;font-size:40px;font-weight:900;white-space:nowrap;box-shadow:0 12px 28px rgba(0,0,0,.35);opacity:0}`,
  html: '<div class="no" id="no0">♥ 交際3か月</div><div class="no" id="no1">♥ 交際3か月</div>', ids: ['no0', 'no1'],
  shot0,
  plan: [
    ['ストローをくわえた彼女と、', sKata[0]],
    ['ケーキにフォークを刺した<br>ままの彼氏が、同時に固まる。', sKata[1]],
    ['ネットの本音から。<br>結婚は勢いって本当？', sNet[0]],
    ['（ガールズちゃんねる 12月）', sNet[1]],
    ['1日目。おたがいの寝相を、', sNeru[0]],
    ['まだ知らない。', sNeru[1]],
    ['1週間後。はじめての<br>大げんかは、', sKenka[0]],
    ['トイレットペーパーの向き。', sKenka[1]],
    ['でも、ふつうは、どれくらい<br>付き合って結婚しているのか。', sQ],
    ['夫婦の平均の交際期間は、', s43[0]],
    ['4.3年（2021年<br>出生動向基本調査）。', s43[1]],
    ['出会った年齢は、夫26.4歳、', sDeai[0]],
    ['妻24.9歳。', sDeai[1]],
    ['恋愛で結婚した夫婦は4.9年。', sRen[0]],
    ['ネットで出会った夫婦は<br>2.8年。', sRen[1]],
    ['ネットで出会った夫婦は、<br>全体の13.6%。', sWari[0]],
    ['前の調査の6.0%から<br>2倍以上。', sWari[1]],
    ['1か月後。勢いで結婚した2人は、', sMonth[0]],
    ['まだ相手の嫌いな食べ物を<br>知らない。', sMonth[1]],
    ['結果：日本の夫婦は、<br>勢いどころか、', sKekka[0]],
    ['平均4.3年付き合ってから<br>結婚していた。', sKekka[1]],
    ['いちばん勢いがあったのは、', sTwist[0]],
    ['ネットで出会った2人の<br>2.8年だった。', sTwist[1]],
    ['結婚まで、何年付き合うのが<br>ちょうどいい？', sAsk],
  ],
  narr: { '3か月': 'さんかげつ', '寝相': 'ねぞう', '刺した': 'さした', '勢い': 'いきおい', '2人': 'ふたり', '夫26.4歳': 'おっと にじゅうろくてんよんさい', '妻24.9歳': 'つま にじゅうよんてんきゅうさい', '2倍以上': 'にばいいじょう', '嫌いな': 'きらいな', '向き': 'むき', '何年': 'なんねん', '彼女': 'かのじょ', '彼氏': 'かれし' },
  send: '付き合って長い恋人や、勢いで結婚した友だちに 平均4.3年 って送って。',
  note: '数字は全部、調査の前5年間に結婚した初婚どうしの夫婦です。2倍以上は単純計算です。人物は架空です',
  src: '国立社会保障・人口問題研究所 第16回出生動向基本調査 結果の概要（2021年。平均交際期間4.3年・恋愛結婚4.9年・ネットで知り合った夫婦2.8年・平均知り合い年齢 夫26.4歳 妻24.9歳・ネットで知り合った夫婦の割合 6.0%→13.6%）',
  meta: {
    id: '0858',
    v2: true,
    hookLine: 'カフェで向かい合うカップルのスマホに 交際3か月 の通知がパッと光り、テーブルに婚姻届がバンと現れる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '男女・家族',
    title: 'もしも日本中の恋人が、3か月で結婚したら？',
    titleHtml: 'もしも日本中の<br>恋人が、3か月で<br>結婚したら？',
    mood: 'hopeful', seed: 858, hits: [TP + 0.15, [9, 0.3]], risers: [[8]], impacts: [[10, 0.4], [14, 0.5], [16, 0.6], [20, 0.4]],
    sfx: [[TP, 'whoosh'], [[2, 0.3], 'whoosh'], [[6, 0.2], 'whoosh'], [[8, 0.3], 'meter', 0.4]],
    ask: '結婚まで、何年付き合うのがちょうどいい？',
    hashtags: ['もしもラボ', 'もしも', '結婚', 'カップル', '大人の本音'],
    endStats: [['夫婦の 平均の交際期間', '4.3年', '初婚どうし・2021年'], ['ネットで出会った夫婦', '2.8年', '初婚どうし・2021年'], ['ネットで出会った割合', '6.0% → 13.6%', '2倍以上']],
    sources: '出典：国立社会保障・人口問題研究所 第16回出生動向基本調査（2021年）<br>※初婚どうしの夫婦。人物は架空です',
  },
});
