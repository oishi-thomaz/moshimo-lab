import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// 2週間、加工食品だけで暮らしたら？（台本 S297・リアル版）
// 背景 engine/real/0879/scenes.py（加工食品だらけの冷蔵庫・泊まりの部屋・手作りの食卓）、人物 sprites.py（食べる人・研究で泊まる人・研究の人・小物）
// 体型をからかわない。悪いのは食べる人ではなく食品の作り。商品名・ロゴは出さない

const KEN = 'アメリカ国立衛生研究所 20人', DIM = (b = 'rei', k = 0.26) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const FX = [['prop_fukuro', -260, -250, 430], ['prop_pan', 210, -210, 470], ['prop_ham', -330, 30, 400], ['prop_pan', 330, 60, 400], ['prop_fukuro', 90, -330, 380]];
function hajike(t, t0, cx, cy, k = 1) { FX.forEach(([n, dx, dy, h], i) => { const u = pop(t, t0 + i * 0.07, 0.4); if (t > t0 + i * 0.07) chr(n, { x: cx + dx * u * k, y: cy + dy * u * k + 90 + Math.sin(t * 2 + i) * 14, h: h * (0.4 + 0.6 * u), rot: Math.sin(t * 1.7 + i * 2) * 0.16 }); }); }
function shot0(t) { shot('rei', t, 3.0, 1.0, 1.06); hajike(t, -0.12, 600, 990, 1); chr('s_ake', { x: 270, y: 1830, h: 900, sy: breathe(t), ...hop(t, 0.1, 0.3, 24) }); return S; }
const tb = (t, a = 's_tabe', f = 3.2) => a + (Math.sin(t * f * Math.PI) > 0 ? 1 : 2);
const sSuki = [(t, d) => { shot('rei', t, d, 1.04, 1.1, 0, 0, 0, 0, 0.8); chr(tb(t), { x: 540, y: 1780, h: 1000, sy: breathe(t) }); hud('加工食品だけの 生活', '好きなだけ'); return S; }, (t, d) => { shot('rei', t, d, 1.08, 1.12, 0, 0, 0, 0, 0.3); K.big(t, '＋0.9kg', '20人の 平均', { lab: '2週間後の 体重', col: RED, y: 400, size: 200 }); hud(KEN, '2週間後'); return S; }];
const sByo = [(t, d) => { shot('byo', t, d, 1.0, 1.06); chr('h_iu', { x: 250, y: 1740, h: 920, sy: breathe(t) }); chr('b_tatsu', { x: 780, y: 1760, h: 960, sy: breathe(t + 0.4) }); hud(KEN, '泊まりこみ'); return S; }, (t, d) => { DIM('byo', 0.32); K.grid(t, 20, GOLD, '20人が 4週間 泊まりこみ', { total: 20, per: 5 }); hud(KEN, '2019年'); return S; }];
const sDasu = [(t, d) => { shot('byo', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.55); [['prop_pan', 230, 620], ['prop_ham', 540, 600], ['prop_fukuro', 850, 560]].forEach(([n, x, h], i) => { const u = pop(t, 0.1 + i * d * 0.2, 0.3); if (t > 0.1 + i * d * 0.2) chr(n, { x, y: 900 + Math.sin(t * 2 + i) * 10, h: h * u }); const e = $g('na' + i); e.style.opacity = clamp((t - 0.2 - i * d * 0.2) / 0.2); }); hud('2週間の 食事 その1', '加工食品'); return S; }, (t, d) => { shot('byo', t, d, 1.04, 1.08); chr(tb(t, 'b_tabe'), { x: 540, y: 1770, h: 1000, sy: breathe(t) }); hud('2週間の 食事 その1', '超加工食品'); return S; }];
const TE = ['肉', '野菜', '果物', '豆'];
const sTe = [(t, d) => { shot('te', t, d, 1.0, 1.08); hud('2週間の 食事 その2', '手作り'); return S; }, (t, d) => { shot('te', t, d, 1.08, 1.12, 0, 0, 0, 0, 0.7); TE.forEach((s, i) => { const e = $g('te' + i), u = pop(t, 0.1 + i * 0.22, 0.3); e.style.opacity = t > 0.1 + i * 0.22 ? 1 : 0; e.style.transform = `scale(${u})`; }); hud('2週間の 食事 その2', '手作りだけ'); return S; }];
const F4 = ['カロリー', '糖', '脂', '塩'].map((l, i) => ({ l, v: '同じ', c: [GOLD, PINK, GREEN, BLUE][i] }));
const sShi = [(t, d) => { shot('byo', t, d, 1.0, 1.05); chr('h_miru', { x: 540, y: 1760, h: 980, sy: breathe(t) }); bub('shi', 560, 740, t, 0.15); hud('出した 量', '同じ条件'); return S; }, (t, d) => { DIM('byo', 0.3); K.four(t, F4, { y: 360, step: 0.28 }); hud('出した食事の 中身', '2つとも'); return S; }];
const sChi = (t, d) => { DIM('byo', 0.3); K.two(t, { l: '超加工食品', v: '加工', c: RED }, { l: '手作り', v: 'そのまま', c: GREEN }, { t1: 0.4, y: 430 }); hud('ちがうのは', 'これだけ'); return S; };
const KC = [['手作りの 2週間', 0.6, GREEN, '基準'], ['加工食品の 2週間', 0.6 * 1.2 + 0.1, RED, '＋508kcal']];
const s508 = [(t, d) => { shot('byo', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.8); chr(tb(t, 'b_tabe', 5), { x: 540, y: 1770, h: 1000, sy: breathe(t, 1.4) }); hud(KEN, '超加工食品の2週間'); return S; }, (t, d) => { DIM('byo', 0.3); K.big(t, '＋508kcal', '手作りの 2週間とくらべて', { lab: '食べた量・1日', col: RED, y: 410, size: 170 }); hud(KEN, '1日あたり'); return S; }];
const sGoh = [(t, d) => { shot('te', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.42); [330, 750].forEach((x, i) => { const u = pop(t, 0.1 + i * 0.3, 0.3); if (t > 0.1 + i * 0.3) { chr('prop_gohan', { x, y: 880, h: 900 * u }); K.steam(t + i, x, 600, 0.8, 1.3); } }); hud('1杯150g 約234kcal（単純計算）', '毎日'); top(t, 'ごはん茶碗', '約2杯分', GOLD, 0.6); return S; }, (t, d) => { shot('byo', t, d, 1.0, 1.05); chr(tb(t, 'b_tabe'), { x: 540, y: 1770, h: 1000, sy: breathe(t) }); bub('futu', 540, 700, t, 0.2); return S; }];
const sHeru = [(t, d) => { shot('te', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.6); chr(tb(t, 'b_yasai', 2), { x: 540, y: 1770, h: 1000, sy: breathe(t) }); hud('2週間の 食事 その2', '手作り'); return S; }, (t, d) => { DIM('te', 0.36); K.big(t, '−0.9kg', '20人の 平均', { lab: '2週間後の 体重', col: GREEN, y: 400, size: 200 }); hud(KEN, '2週間後'); return S; }];
const sSa = [(t, d) => { DIM('byo', 0.3); K.two(t, { l: '加工食品<br>2週間', v: '＋0.9', c: RED, s: 'kg' }, { l: '手作り<br>2週間', v: '−0.9', c: GREEN, s: 'kg' }, { t1: 0.35, y: 400 }); hud(KEN, '同じ人'); return S; }, (t, d) => { DIM('byo', 0.3); K.two(9, { l: '加工食品<br>2週間', v: '＋0.9', c: RED, s: 'kg' }, { l: '手作り<br>2週間', v: '−0.9', c: GREEN, s: 'kg' }, { y: 400 }); hud(KEN, '同じ人'); top(t, '2週間ずつで', '差は 約1.8kg', GOLD, 0.15); return S; }];
const sKekka = [(t, d) => { shot('rei', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.75); chr('s_think', { x: 540, y: 1780, h: 1000, sy: breathe(t) }); return S; }, (t, d) => { shot('rei', t, d, 1.05, 1.1, 0, 0, 0, 0, 0.85); chr('s_hotto', { x: 540, y: 1780, h: 1000, sy: breathe(t), ...hop(t, 0.2, 0.3, 26) }); top(t, '結果：食べすぎは', '意志のせいじゃない', GOLD, 0.3); return S; }];
const sTo = [(t, d) => { shot('rei', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.75); hajike(t, 0, 560, 860, 0.95); return S; }, (t, d) => { shot('rei', t, d, 1.06, 1.12); chr('s_tomaranai', { x: 540, y: 1790 + shake(t, 3), h: 1000, sy: breathe(t, 1.8) }); top(t, '食品の作りが', '止まらせない', RED, 0.15); return S; }];
const sAsk = (t, d) => { shot('rei', t, d, 1.0, 1.03); hajike(9 + t, 0, 600, 990, 1); chr('s_ake', { x: 270, y: 1830, h: 900, sy: breathe(t) }); return S; };

film({
  dir: '../assets/real0879/', bg: ['rei', 'byo', 'te'],
  sp: ['s_ake', 's_tabe1', 's_tabe2', 's_think', 's_tomaranai', 's_hotto', 'b_tabe1', 'b_tabe2', 'b_yasai1', 'b_yasai2', 'b_tatsu', 'h_miru', 'h_iu', 'prop_pan', 'prop_fukuro', 'prop_ham', 'prop_gohan'],
  bubs: { shi: ['しかけは 1つだけ', '#2a1a00', '#ffd27a'], futu: ['ふつうに 食べてるだけ', '#20242c', '#fff'] },
  css: `#gfx .na{position:absolute;top:920px;width:300px;margin-left:-150px;text-align:center;color:#fff;font-size:46px;font-weight:900;text-shadow:0 4px 14px rgba(0,0,0,.8);opacity:0}
#gfx .te{position:absolute;width:300px;padding:24px 0;text-align:center;border-radius:30px;background:rgba(255,255,255,.95);color:#2f6a3a;font-size:70px;font-weight:900;opacity:0;box-shadow:0 14px 30px rgba(0,0,0,.4)}`,
  html: ['菓子パン', 'ハム', 'スナック'].map((s, i) => `<div class="na" id="na${i}" style="left:${230 + i * 310}px">${s}</div>`).join('') + TE.map((s, i) => `<div class="te" id="te${i}" style="left:${200 + (i % 2) * 380}px;top:${400 + Math.floor(i / 2) * 180}px">${s}</div>`).join(''), ids: ['na0', 'na1', 'na2', 'te0', 'te1', 'te2', 'te3'], shot0,
  plan: [
    ['好きなだけ食べていい。', sSuki[0]],
    ['2週間後、体重は<br>約0.9kg増えていた。', sSuki[1]],
    ['アメリカの国の研究所が、<br>20人を病院に泊めて', sByo[0]],
    ['調べた（2019年）。', sByo[1]],
    ['出すのは、菓子パン・ハム・<br>スナックのような', sDasu[0]],
    ['超加工食品だけ。', sDasu[1]],
    ['もう片方の2週間は、', sTe[0]],
    ['肉・野菜・果物・豆の<br>手作りだけ。', sTe[1]],
    ['しかけは1つ。出した量の', sShi[0]],
    ['カロリーも、糖も、<br>脂も、塩も同じ。', sShi[1]],
    ['違うのは、加工されて<br>いるかどうかだけ。', sChi],
    ['なのに、超加工食品の<br>2週間は、', s508[0]],
    ['1日に508kcal<br>多く食べていた。', s508[1]],
    ['ごはん茶碗2杯分を、', sGoh[0]],
    ['毎日だれも気づかずに。', sGoh[1]],
    ['手作りの2週間では、', sHeru[0]],
    ['逆に約0.9kg減った。', sHeru[1]],
    ['同じ人が、<br>同じだけ出されて、', sSa[0]],
    ['差は約1.8kg。', sSa[1]],
    ['結果：食べすぎていたのは、', sKekka[0]],
    ['意志が弱いから<br>じゃなかった。', sKekka[1]],
    ['止まらないように作られた', sTo[0]],
    ['食べ物だった。', sTo[1]],
    ['止まらなくなる食べ物、何？', sAsk],
  ],
  narr: { '0.9kg': 'れいてんきゅうキロ', '1.8kg': 'いってんはちキロ', '508kcal': 'ごひゃくはちキロカロリー', '20人': 'にじゅうにん', '2杯分': 'にはいぶん', '2週間': 'にしゅうかん', '超加工': 'ちょうかこう', '茶碗': 'ちゃわん', '1つ': 'ひとつ', '1日に': 'いちにちに', '脂も': 'あぶらも', '糖も': 'とうも', '塩も': 'しおも', '片方': 'かたほう', '逆に': 'ぎゃくに', '食べ物、何？': 'たべもの、なに？', '出すのは': 'だすのは', '出した量': 'だしたりょう' },
  send: 'お菓子が止まらない友だちに、意志のせいじゃない って送って。',
  note: '20人が2つの食事を2週間ずつ食べた研究です。食事は好きなだけ食べてよく、出した量のカロリー・糖・脂・塩などをそろえていました。体重は平均で、個人差があります。止まらないように作られた、はこの研究からの言い回しで、くわしい理由はまだ研究中です。ごはん2杯分は1杯150g・約234kcalの単純計算です。人物は架空です',
  src: 'Hall KD ほか Cell Metabolism 2019;30(1):67-77（アメリカ国立衛生研究所）／文部科学省 日本食品標準成分表',
  meta: {
    id: '0879', v2: true,
    hookLine: '冷蔵庫を開けると、中が菓子パンとソーセージとお菓子で埋めつくされている。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: '2週間、加工食品だけで暮らしたら？',
    titleHtml: '2週間、加工食品<br>だけで暮らしたら？',
    mood: 'mystery', seed: 879, hits: [0.1, [1, 0.2]], risers: [[10]], impacts: [[1, 0.2], [12, 0.2], [16, 0.2], [18, 0.2], [20, 0.4]],
    sfx: [[0, 'whoosh'], [[4, 0.1], 'whoosh'], [[21, 0], 'whoosh']],
    ask: '止まらなくなる食べ物、何？',
    hashtags: ['もしもラボ', '加工食品', '食べすぎ', 'お菓子', '人体の限界'],
    endStats: [['加工食品の 2週間', '＋0.9kg', '20人の平均'], ['手作りの 2週間', '−0.9kg', '同じ人たち'], ['食べた量の差', '1日 508kcal', 'ごはん約2杯分']],
    sources: '出典：Hall ほか Cell Metabolism 2019;30(1):67-77、日本食品標準成分表<br>※20人の平均。個人差があります',
  },
});
