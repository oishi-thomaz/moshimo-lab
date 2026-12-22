import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中の荷物が、全部置き配になったら？（台本 S278・リアル版）
// 背景 engine/real/0855/scenes.py（マンションの廊下・部屋の中・荷物のトラック）、人物 sprites.py（配達員・パジャマの人・段ボール）
// 置き配を盗む話は描かない（不安の一言だけ）。補償の中身・約款の施行日は言わない。宅配会社のロゴ・トラックの色は出さない。約4億個は単純計算

const D = { x: 610, y: 1560, h: 800 }, BX = { x: 235, y: 1610, h: 640 };
const TP = 0.22;
function box(t, t0, o = BX) { const u = clamp((t - t0) / 0.18); if (t < t0) return; const q = u >= 1 ? Math.max(0, 1 - (t - t0 - 0.18) / 0.16) : 0; chr('prop_box', { ...o, lift: (1 - u * u) * 760, sx: 1 + 0.07 * q, sy: 1 - 0.1 * q }); }
function shot0(t) {
  shot('roka', t, 3.0, 1.0, 1.04, 0, 0, 0, 0.05);
  const p = t > TP; chr(p ? 'd_tomaru' : 'd_osu', { ...D, sy: breathe(t), ...(p ? hop(t, TP, 0.32, 34) : {}) }); box(t, 0);
  if (t < TP + 0.35) { bub('pin', 800, 900, 9, 0, 99); $g('b_pin').style.opacity = 1 - clamp((t - TP) / 0.2); }
  return S;
}
const sGuts = two((t, d) => {       // パジャマで息をひそめていた人が、ガッツポーズ
  shot('heya', t, d, 1.0, 1.06); const t0 = d * 0.5, g = t > t0;
  chr(g ? 'p_guts' : 'p_hisomu', { x: 540, y: 1565, h: 860, clip: 1148, sy: breathe(t, g ? 1.4 : 0.6), ...hop(t, t0, 0.4, 50) });
  if (g) bub('yatta', 540, 720, t, t0 + 0.1); else bub('shi', 540, 720, t, 0.3);
  return S;
});
const sNet = two((t, d) => {
  shot('roka', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.6); chr('d_think', { x: 640, y: 1560, h: 800, dark: 0.6, sy: breathe(t) }); box(9, 0, { ...BX, dark: 0.6 });
  bub('hosho', 560, 740, t, 0.3); hud('ネットの本音（はてな匿名ダイアリー）', '12月'); return S;
});
const DIM = (k = 'full') => shot(k, 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.32);
const sKuni = two((t, d) => {       // 国は12月、置き配や宅配ボックスを、渡し方の1つとしてルールに入れると発表
  shot('roka', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.4);
  K.paper(t, 0.1, 540, 640, 640, 480, `<b style="margin-top:34px;font-size:38px;color:#7a8090">荷物の渡し方のルール</b><i></i><b style="margin-top:26px">手渡し ✓</b><b style="margin-top:20px;color:#c8402e;opacity:${t > d * 0.35 ? 1 : 0}">置き配 ✓</b><b style="margin-top:20px;color:#c8402e;opacity:${t > d * 0.5 ? 1 : 0}">宅配ボックス ✓</b><i></i>`, -3);
  hud('国土交通省の発表', '2026年12月'); return S;
});
const sQ = (t, d) => { shot('roka', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.65, clamp(t / d))); chr('d_think', { x: 640, y: 1600, h: 860, sy: breathe(t) }); box(9, 0); bub('nani', 620, 720, t, 0.3); return S; };
const sOku = two((t, d) => { DIM(); K.big(t, '51億6,178万個', '日本の宅配便 1年分', { col: GOLD, y: 440, size: 124 }); hud('国土交通省', '2025年度'); return S; });
const sSai = two((t, d) => { DIM(); K.grid(t, 8, RED, `<span style="color:${RED}">もう一度 運ぶ荷物</span>`, { sq: true }); hud('大手6社の調査', '2026年10月'); top(t, '2回目の配達になる', '8.1%', RED, 0.5); return S; });
const s4oku = two((t, d) => { DIM(); K.big(t, '約4億個', '51.6億個 × 8.1%（単純計算）', { lab: 'もう一度 運ばれている荷物', col: RED, y: 400, size: 170 }); hud('1年なら', '推計'); return S; });
const sTiki = [0, 1].map(k => (t, d) => { DIM(); K.bars(t, [['都市部', 0.9, RED, '9.0%'], ['地方', 0.66, BLUE, '6.6%']].slice(0, k + 1), { y: 430, old: k }); hud('2回目の配達になる割合', '2026年10月'); return S; });
const sUke = two((t, d) => { DIM(); K.grid(t, 31, GREEN, '置き配などで 受け取る人'); hud('国土交通省の調査', '2026年10月'); top(t, '対面なしの受け取り', '30.9%', GREEN, 0.5); return S; });
const sYoko = (t, d) => { DIM(); K.two(t, { l: '4月', v: '31.0%', c: GRAY }, { l: '10月', v: '30.9%', c: GREEN }, { t1: 0.6 }); hud('置き配などで受け取る人', '2026年'); top(t, '半年で', 'ほぼ横ばい', '#fff', 1.0); return S; };
const sMonth = two((t, d) => {
  swap('full', 'kara', t, d * 0.42, 0.25, d, 1.0, 1.06); const e = t > d * 0.45;
  chr(e ? 'd_happy' : 'd_stand', { x: 300, y: 1760, h: 900, sy: breathe(t), ...hop(t, d * 0.45, 0.4, 44) }); if (e) bub('karappo', 330, 790, t, d * 0.5);
  hud('日本中の荷物が 全部置き配', '1か月後'); return S;
});
const sKekka = two((t, d) => {
  shot('kara', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.9); chr('d_happy', { x: 540, y: 1780, h: 920, sy: breathe(t), lift: Math.abs(Math.sin(t * 5)) * 16 });
  const v = t < d * 0.5; hud('8.1% からの単純計算', '1年'); top(t, '結果：年に約4億個の運び直しが', v ? '約4億個' : 'ゼロ', v ? RED : GOLD, 0.2); return S;
});
const sTwist = two((t, d) => { shot('roka', t, d, 1.1, 1.22, -0.5, -0.8, 0.3, 0.5); box(9, 0); if (t > d * 0.35) bub('dare', 270, 1130, t, d * 0.4); return S; });
const sAsk = (t, d) => { shot('roka', t, d, 1.0, 1.03); chr('d_tomaru', { ...D, sy: breathe(t) }); box(9, 0); return S; };

film({
  dir: '../assets/real0855/', bg: ['roka', 'heya', 'full', 'kara'],
  sp: ['d_osu', 'd_tomaru', 'd_think', 'd_stand', 'd_happy', 'p_hisomu', 'p_guts', 'prop_box'],
  bubs: { pin: ['ピンポー…', '#20242c', '#ffffff'], shi: ['（しーっ…）', '#fff', '#464c5c'], yatta: ['よしっ！', '#2a1a00', '#ffd27a'], hosho: ['盗まれたら だれが補償？', '#fff', '#464c5c'], nani: ['何が 変わる？', '#fff', '#464c5c'], karappo: ['もう 空っぽ！', '#2a1a00', '#ffd27a'], dare: ['だれが守る？', '#fff', '#464c5c'] },
  shot0,
  plan: [
    ['部屋の中で、パジャマで<br>息をひそめていた人が、', sGuts[0]],
    ['ドアの前の荷物に<br>ガッツポーズ。', sGuts[1]],
    ['ネットの本音から。置き配、<br>盗まれたらだれが補償する？', sNet[0]],
    ['（はてな匿名ダイアリー 12月）', sNet[1]],
    ['国は12月、置き配や<br>宅配ボックスを、', sKuni[0]],
    ['荷物の渡し方の1つとして<br>ルールに入れると発表した。', sKuni[1]],
    ['でも、置き配で、<br>何が変わるのか。', sQ],
    ['宅配便は、1年に<br>51億6,178万個', sOku[0]],
    ['（2025年度 国土交通省）。', sOku[1]],
    ['そのうち、2回目の配達に<br>なるのは、', sSai[0]],
    ['8.1%（2026年10月）。', sSai[1]],
    ['1年なら、約4億個が、', s4oku[0]],
    ['もう一度運ばれている<br>（単純計算）。', s4oku[1]],
    ['都市部では9.0%。', sTiki[0]],
    ['地方は6.6%。', sTiki[1]],
    ['置き配や宅配ボックスで<br>受け取る人は、', sUke[0]],
    ['30.9%。', sUke[1]],
    ['半年前から、ほぼ横ばい。', sYoko],
    ['1か月後。ドライバーの<br>トラックは、', sMonth[0]],
    ['夕方にはもう<br>空っぽになっている。', sMonth[1]],
    ['結果：全部置き配になったら、', sKekka[0]],
    ['年に約4億個の運び直しが、<br>ゼロになる計算だった。', sKekka[1]],
    ['残った心配は、<br>ドアの前の荷物を', sTwist[0]],
    ['だれが守るのか、だけだった。', sTwist[1]],
    ['あなたは置き配派？<br>手渡し派？', sAsk],
  ],
  narr: { '置き配派': 'おきはいは', '手渡し派': 'てわたしは', '置き配': 'おきはい', '盗まれたら': 'ぬすまれたら', '宅配便': 'たくはいびん', '51億6,178万個': 'ごじゅういちおく ろくせんひゃくななじゅうはちまんこ', '約4億個': 'やくよんおくこ', '2回目': 'にかいめ', '渡し方の1つ': 'わたしかたのひとつ', '国は': 'くには', '12月': 'じゅうにがつ', '1年に': 'いちねんに', '1年なら': 'いちねんなら', '年に約': 'ねんにやく', '横ばい': 'よこばい', '息をひそめて': 'いきをひそめて', '運び直し': 'はこびなおし' },
  send: 'いつも再配達を頼んじゃう家族に 年4億個 って送って。',
  note: '約4億個は、宅配便の個数に大手6社の再配達率をかけた単純計算です。30.9%は宅配ボックスなども含みます。人物と会社は架空です',
  src: '国土交通省 報道発表 宅配便の多様な受取方法の普及に向けたガイドラインを策定しました（2026年12月18日。再配達率8.1%・都市部9.0%・地方6.6%・多様な受取方法の利用率30.9%）／国土交通省 令和7年度 宅配便・メール便取扱実績（51億6,178万個）',
  meta: {
    id: '0855',
    v2: true,
    hookLine: 'マンションの廊下で、インターホンを押しかけた配達員の前に、ダンボールがドサッと置かれ、ピンポーンの音が消える。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中の荷物が、全部置き配になったら？',
    titleHtml: 'もしも日本中の<br>荷物が、全部<br>置き配になったら？',
    mood: 'hopeful', seed: 855, hits: [0.18, [7, 0.3]], risers: [[6]], impacts: [[7, 0.6], [10, 0.4], [11, 0.6], [16, 0.3], [21, 0.5]],
    sfx: [[[1, 0.1], 'whoosh'], [[2, 0.3], 'whoosh'], [[6, 0.3], 'meter', 0.4], [[19, 0.0], 'whoosh']],
    ask: 'あなたは置き配派？ 手渡し派？',
    hashtags: ['もしもラボ', 'もしも', '置き配', '再配達', '大人の本音'],
    endStats: [['もう一度 運ばれる荷物', '約4億個', '1年・単純計算'], ['2回目の配達になる', '8.1%', '2026年10月'], ['置き配などで受け取る人', '30.9%', '2026年10月']],
    sources: '出典：国土交通省 報道発表（2026年12月18日）・宅配便等取扱実績（2025年度）<br>※人物と会社は架空です',
  },
});
