import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも会社の接待代が、全部給料になったら？（台本 S311・リアル版）
// 背景 engine/real/0886/scenes.py（高い店の個室・夜の店の通り・オフィス・社長室）、人物 sprites.py
// 主役は領収書。飲む絵・女性の接客の絵は出さない。交際費等には贈り物なども入ると必ず出す

const NZ = '国税庁の調査（交際費等）', DIM = (b = 'ko', k = 0.4) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const SK = { x: 330, y: 1490, h: 860, clip: 1100 }, SH = { x: 540, y: 1520, h: 900, clip: 1165 }, SOTO = { x: 880, y: 1200, h: 500 };
// 領収書が吸いこまれる
function ryo(t, n, x0, y0, x1, y1, v = 0.8, hg = 160, sc = 1) { for (let i = 0; i < 9; i++) { const e = $g('ry' + i); if (i >= n) { e.style.opacity = 0; continue; } const ph = (t * v + i / n) % 1, u = ph * ph; e.style.opacity = Math.min(1, ph * 8, (1 - ph) * 7); e.style.left = lerp(x0 + (i % 3) * 40 - 40, x1, u) + 'px'; e.style.top = lerp(y0 - (i % 2) * 40, y1, u) - Math.sin(ph * Math.PI) * hg + 'px'; e.style.transform = `translate(-50%,-50%) rotate(${Math.sin(i * 3.1 + ph * 5) * 24}deg) scale(${sc * (1.05 - 0.7 * u)})`; } }
function fukuro(t, x, y, w, tx = '給料') { const e = $g('fuku'); e.style.opacity = 1; Object.assign(e.style, { left: x + 'px', top: y + 'px', transform: `translate(-50%,-50%) scale(${w / 300 * (1 + 0.04 * Math.sin(t * 9))})` }); html('fukt', tx); }
const html = (id, h) => { const e = $g(id); if (e._h !== h) { e.innerHTML = h; e._h = h; } };
function shot0(t) { shot('ko', t, 3.6, 1.0, 1.05); chr('o_fuku', { ...SOTO, sy: breathe(t) }); chr(t < 0.3 ? 's_ryo' : 's_odo', { ...SK, x: 230, y: 1520, h: 720, sy: breathe(t) }); fukuro(t, 910, 1040, 200); ryo(t + 3, 6, 470, 960, 910, 990, 0.85, 60, 0.95); return S; }
const s44 = [(t, d) => { DIM('ko', 0.42); K.big(t, '4兆4,139億円', '接待・贈り物などの お金', { lab: '1年で', col: GOLD, y: 430, size: 140 }); hud(NZ, '2024年度'); return S; }, (t, d) => { shot('yoru', t, d, 1.0, 1.06); [['w_yoro', 220, 880], ['b_yoro', 860, 930], ['o_yoro', 540, 960]].forEach(([k, x, h], i) => chr(k, { x, y: 1740, h, sy: breathe(t + i), ...hop(t, 0.1 + i * 0.12, 0.32, 36) })); K.rain(t + 3, 80, 1000, 300, 900, { n: 14, k: 0.9 }); top(t, '1人', '約7万4,000円ずつ', GOLD, 0.1); hud('単純計算', '働く人みんなに'); return S; }];
const sSai = [(t, d) => { shot('sha', t, d, 1.0, 1.06); chr('s_saifu', { ...SH, sy: breathe(t) }); hud('太っ腹に 見えた', '社長の 財布'); return S; }, (t, d) => { shot('sha', t, d, 1.08, 1.14); chr('s_ase', { ...SH, sy: breathe(t) }); K.paper(t, 0.15, 800, 700, 400, 480, '<b style="margin-top:44px;font-size:52px">領収書</b><i></i><b style="margin-top:36px;font-size:38px">あて名</b><b style="font-size:92px;color:#c8322e">会社</b>', 6); top(t, '本当は', '会社の 財布', RED, 0.25); return S; }];
const sKuni = [(t, d) => { shot('off', t, d, 1.0, 1.05); chr('w_mae', { x: 700, y: 1740, h: 940, sy: breathe(t) }); ryo(t + 3, 7, 200, 520, 440, 1020, 0.5, 60, 1.1); hud('国が 毎年 調べている', '国税庁'); return S; }, (t, d) => { DIM('off', 0.36); K.paper(t, 0.05, 540, 690, 800, 480, '<b style="margin-top:44px;font-size:48px">会社の 交際費等</b><i></i><b style="margin-top:40px;font-size:108px;color:#c8322e;white-space:nowrap">4兆4,139億円</b><b style="font-size:34px;margin-top:26px">飲み代のほか 贈り物・お祝いなども入る</b>', -3); hud(NZ, '2024年度'); return S; }];
const s121 = (t, d) => { DIM('yoru', 0.5); K.big(t, '約121億円', '4兆4,139億円 ÷ 365日', { lab: '1日で', col: GOLD, y: 430, size: 165 }); K.rain(t + 3, 80, 1000, 760, 1060, { n: 12, k: 0.8 }); hud('単純計算', '毎日'); return S; };
const s14 = [(t, d) => { DIM('yoru', 0.5); K.big(t, '約14万円', '', { lab: '1秒で', col: GOLD, y: 430, size: 190 }); hud('単純計算', '1秒'); return S; }, (t, d) => { DIM('yoru', 0.5); K.big(9, '約' + Math.max(14, Math.min(98, Math.floor((t / d) * 7) * 14)) + '万円', '数えている あいだにも', { lab: Math.max(1, Math.min(7, Math.floor((t / d) * 7))) + '秒で', col: GOLD, y: 430, size: 190 }); hud('単純計算', '読んでいる間'); return S; }, (t, d) => { shot('ko', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.8); chr('s_ryo', { ...SK, sy: breathe(t) }); ryo(t + 3, 8, 560, 640, 900, 1000, 0.8, 60, 1); hud('単純計算', '約7秒'); top(t, '読み終わる ころには', '100万円ごえ', RED, 0.1); return S; }];
const NEN = [['2022年度', 0.75, BLUE, '3兆5,820億'], ['2024年度', 0.924, RED, '4兆4,139億']];
const s35 = [(t, d) => { DIM('ko', 0.36); K.cols(t, NEN.slice(0, 1)); hud(NZ, '2年前'); return S; }, (t, d) => { DIM('ko', 0.36); K.cols(t, NEN, { old: 1 }); hud(NZ, '2年で'); top(t, '増えた 分', '約8,300億円', RED, 0.5); return S; }];
const pair = (t, a, b) => { chr(a, { x: 300, y: 1760, h: 1000, sy: breathe(t) }); chr(b, { x: 810, y: 1760, h: 930, sy: breathe(t + 0.4) }); };
const kuchi = (t, a, b) => Math.sin(t * 17) > 0 ? a : b;
const sIu = [(t, d) => { shot('off', t, d, 1.0, 1.05); pair(t, kuchi(t, 's_iu', 's_iu2'), 'n_jito'); return S; }, (t, d) => { shot('off', t, d, 1.05, 1.1, -0.2, -0.3); pair(t, kuchi(t, 's_iu', 's_iu2'), 'n_jito'); bub('shi', 340, 730, t, 0.08); return S; }];
const sShin = [(t, d) => { shot('off', t, d, 1.0, 1.05); pair(t, 's_iu2', kuchi(t, 'n_kiku', 'n_kiku2')); return S; }, (t, d) => { shot('off', t, d, 1.05, 1.12, 0.2, 0.3); pair(t, 's_ase', kuchi(t, 'n_kiku', 'n_kiku2')); bub('zan', 690, 700, t, 0.08); return S; }];
const s59 = [(t, d) => { DIM('off', 0.36); K.grid(t, 100, BLUE, '働く人 5,932万人（役員を除く）', { total: 100, per: 10 }); hud('総務省の調査', '2026年10月'); return S; }, (t, d) => { DIM('off', 0.36); K.sheet(t, '接待代を 分けると', [['1年の 接待代など', '4兆4,139億円'], ['働く人', '÷ 5,932万人']], { n: 2, y: 370, go: t > d * 0.35 ? ['1人', '約7万4,000円'] : null, last: t > d * 0.35 ? t - d * 0.35 : 9 }); hud('単純計算', '1人分'); return S; }];
const sKek = [(t, d) => { shot('ko', t, d, 1.0, 1.05); chr('s_ase', { ...SK, x: 360, sy: breathe(t) }); ryo(t + 3, 7, 560, 860, 900, 960, 0.8, 60, 0.95); hud('接待代を ぜんぶ 給料に', 'もしも'); return S; }, (t, d) => { shot('off', t, d, 1.0, 1.05); [['w_yoro', 200, 880], ['b_yoro', 880, 930], ['n_yoro', 660, 900], ['o_yoro', 420, 960]].forEach(([k, x, h], i) => chr(k, { x, y: 1700 + i * 16, h, sy: breathe(t + i), ...hop(t, 0.05 + i * 0.1, 0.32, 40) })); top(t, '結果：全員に', '約7万4,000円', GOLD, 0.1); hud('単純計算', '1人あたり'); return S; }, (t, d) => { shot('off', t, d, 1.08, 1.14); chr('o_yoro', { x: 540, y: 1760, h: 1000, sy: breathe(t), ...hop(t, 0.1, 0.32, 44) }); K.rain(t + 3, 60, 1020, 200, 1100, { k: 0.9 }); top(t, '接待を やめたら', '全員に ボーナス', GOLD, 0.05); return S; }];
const sKan = [(t, d) => { shot('off', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.75); pair(t, kuchi(t, 's_iu', 's_iu2'), 'n_jito'); bub('nai', 360, 730, t, 0.1); return S; }, (t, d) => { shot('ko', t, d, 1.0, 1.06); chr('s_ryo', { ...SK, sy: breathe(t) }); chr('o_miru', { ...SOTO, sy: breathe(t + 0.4) }); top(t, 'お金がない 会社にも', '乾杯の お金は あった', GOLD, 0.15); return S; }];
const sAsk = (t, d) => { shot('ko', t, d, 1.0, 1.03); chr('o_fuku', { ...SOTO, sy: breathe(t) }); chr('s_ryo', { ...SK, x: 230, sy: breathe(t) }); fukuro(t, 910, 1010, 200); ryo(t + 3, 6, 470, 900, 910, 960, 0.6, 60, 0.95); return S; };

film({
  dir: '../assets/real0886/', bg: ['ko', 'yoru', 'off', 'sha'],
  sp: ['s_ryo', 's_odo', 's_saifu', 's_iu', 's_iu2', 's_ase', 'o_fuku', 'o_yoro', 'o_miru', 'n_kiku', 'n_kiku2', 'n_jito', 'n_yoro', 'w_yoro', 'w_mae', 'b_yoro'],
  bubs: { shi: ['これは 仕事だから', '#fff', '#c84a4a'], zan: ['じゃあ、残業代 つきますか', '#20242c', '#fff'], nai: ['うちは お金が ない', '#fff', '#c84a4a'] },
  css: `#gfx .ry{position:absolute;width:120px;height:190px;background:#fbfaf4;box-shadow:0 10px 22px rgba(0,0,0,.4);opacity:0;color:#2a2f3a;font-weight:900;text-align:center;font-size:28px;padding-top:12px;box-sizing:border-box;border-radius:6px}#gfx .ry b{display:block;margin:10px 12px 0;height:62px;background:repeating-linear-gradient(#b8b6ac 0 5px,transparent 5px 15px)}#gfx .ry u{display:block;text-decoration:none;color:#c8322e;font-size:30px;margin-top:6px}
#gfx #fuku{position:absolute;width:300px;height:380px;border-radius:16px;background:linear-gradient(#d8b272,#c49a58);box-shadow:0 20px 40px rgba(0,0,0,.45);opacity:0}#gfx #fuku:before{content:"";position:absolute;left:0;right:0;top:0;height:64px;background:#a87c40;border-radius:16px 16px 0 0}#gfx #fukt{position:absolute;left:50px;right:50px;top:110px;height:170px;background:#fbfaf4;color:#20242c;font-size:78px;font-weight:900;display:flex;align-items:center;justify-content:center;border-radius:8px}`,
  html: '<div id="fuku"><div id="fukt"></div></div>' + Array.from({ length: 9 }, (_, i) => `<div class="ry" id="ry${i}">領収書<b></b><u>会社</u></div>`).join(''), ids: ['fuku', ...Array.from({ length: 9 }, (_, i) => 'ry' + i)], shot0, start: 3.6,
  plan: [
    ['1年で、<br>4兆4,139億円。', s44[0]],
    ['1人 約7万4,000円ずつ。', s44[1]],
    ['社長の財布だと<br>思っていたのは、', sSai[0]],
    ['会社の財布だった。', sSai[1]],
    ['国が、会社の接待や<br>贈り物に使ったお金を', sKuni[0]],
    ['数えている（2024年度）。', sKuni[1]],
    ['1日で、約121億円。', s121],
    ['1秒で、約14万円。', s14[0]],
    ['読み終わるころには、', s14[1]],
    ['100万円をこえている。', s14[2]],
    ['2年前は、<br>3兆5,820億円だった。', s35[0]],
    ['2年で、約8,300億円も<br>増えた。', s35[1]],
    ['社長は言う。', sIu[0]],
    ['これは仕事だから。', sIu[1]],
    ['新人は言う。', sShin[0]],
    ['じゃあ、<br>残業代つきますか。', sShin[1]],
    ['働く人5,932万人で<br>割ると、', s59[0]],
    ['1人 約7万4,000円。', s59[1]],
    ['結果：接待をやめたら、', sKek[0]],
    ['全員に 約7万4,000円の', sKek[1]],
    ['ボーナスが出た。', sKek[2]],
    ['お金がない会社でも、', sKan[0]],
    ['乾杯のお金はあった。', sKan[1]],
    ['7万4,000円もらえるなら、<br>何に使う？', sAsk],
  ],
  narr: { '4兆4,139億円': 'よんちょうよんせんひゃくさんじゅうきゅうおくえん', '3兆5,820億円': 'さんちょうごせんはっぴゃくにじゅうおくえん', '8,300億円': 'はっせんさんびゃくおくえん', '7万4,000円': 'ななまんよんせんえん', '121億円': 'ひゃくにじゅういちおくえん', '14万円': 'じゅうよんまんえん', '100万円': 'ひゃくまんえん', '5,932万人': 'ごせんきゅうひゃくさんじゅうにまんにん', '1人': 'ひとり', '1日で': 'いちにちで', '1秒で': 'いちびょうで', '1年で': 'いちねんで', '2年前': 'にねんまえ', '2年で': 'にねんで', '接待': 'せったい', '乾杯': 'かんぱい', '何に': 'なにに', '全員': 'ぜんいん' },
  send: '給料が上がらない とぼやいてる同僚に、7万4,000円 って送って。',
  note: '交際費等には、接待の飲食代のほかに、贈り物やお祝い・お見舞いなども入ります（飲み代だけの金額ではありません）。1人約7万4,000円は、4兆4,139億円を働く人5,932万人（役員を除く雇用者。公務員なども含む）で割った単純計算です。人物とお店は架空です',
  src: '国税庁 令和6年度分・令和4年度分 会社標本調査／総務省 労働力調査（2026年10月）',
  meta: {
    id: '0886', v2: true,
    hookLine: '社長が出した領収書が、店の外の社員の給料袋に吸いこまれていく。',
    series: '大人の本音', hookType: 'H2', cat: '仕事・会社',
    title: 'もしも会社の接待代が、全部給料になったら？',
    titleHtml: 'もしも会社の<br>接待代が、全部<br>給料になったら？',
    mood: 'hopeful', seed: 886, hits: [0.3, [0, 0.1]], risers: [[8]], impacts: [[0, 0.1], [6, 0.1], [9, 0.1], [11, 0.5], [17, 0.8], [19, 0.1]],
    sfx: [[0, 'whoosh'], [[4, 0], 'whoosh'], [[18, 0], 'whoosh']],
    ask: '7万4,000円、何に使う？',
    hashtags: ['もしもラボ', '給料', '会社員', '接待', '大人の本音'],
    endStats: [['会社の 交際費等', '4兆4,139億円', '2024年度'], ['働く人 1人あたり', '約7万4,000円', '単純計算'], ['1秒で', '約14万円', '単純計算']],
    sources: '出典：国税庁 会社標本調査、総務省 労働力調査<br>※交際費等には贈り物やお祝いなども入ります',
  },
});
