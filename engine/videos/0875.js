import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも未払いの残業代が、今日ぜんぶ振り込まれたら？（台本 S300・リアル版）
// 背景 engine/real/0875/scenes.py（オフィス・社長室）、人物 sprites.py（社員4人・社長・国の調査の人）
// 国の数字は 給料の未払い全体（残業代だけではない）と画面とキャプションに出す。会社名・銀行名は出さない

const SRC = '給料の未払い 全体（厚生労働省）', YR = '2025年';
const DIM = (b = 'kai', k = 0.3) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const MEN = [['c', 165, 1590, 690, 0.0], ['d', 915, 1590, 690, 0.12], ['a', 720, 1740, 790, 0.2], ['k', 370, 1760, 830, 0.05]];
function min(t, pose, o = {}) { MEN.forEach(([k, x, y, h, dl]) => chr(`${k}_${pose}`, { x, y, h, sy: breathe(t + x), ...(o.hop ? hop(t, 0.12 + dl, 0.3, 34) : {}), ...(o.pyon ? { lift: Math.abs(Math.sin(t * 6 + x)) * 26 } : {}), ...(o.dark ? { dark: o.dark } : {}) })); }
const CH = [[60, 782, 0], [570, 796, 0.14], [50, 500, 2.3], [585, 520, 2.45]];
function tsuchi(t, y0 = 0) { CH.forEach(([x, y, d], i) => { const e = $g('tu' + i), u = pop(t, d - 0.12, 0.25); e.style.opacity = t > d - 0.12 ? 1 : 0; e.style.left = x + 'px'; e.style.top = y + y0 - 4 * Math.min(2, Math.max(0, t - d)) + 'px'; e.style.transform = `scale(${0.6 + 0.4 * u}) rotate(${Math.sin(t * 30 + i) * (t < d + 0.5 ? 2 : 0)}deg)`; }); }
function shot0(t) { shot('kai', t, 3.0, 1.0, 1.05); min(t, t < 1.3 ? 'odo' : 'ban', t < 1.3 ? { hop: 1 } : { pyon: 1 }); tsuchi(t); return S; }
const CL = 1165, SH = { x: 540, y: 1520, h: 900, clip: CL };
function koza(t, v, y = 330) { const e = $g('koza'); e.style.opacity = 1; e.style.top = y + 'px'; const s = '¥ ' + Math.max(0, Math.round(v)).toLocaleString(); if ($g('kozn').textContent !== s) $g('kozn').textContent = s; }
const sSha = two((t, d) => { shot('sha', t, d, 1.0, 1.08); const v = t < 0.45; chr(v ? 's_dosshi' : t < d * 0.6 ? 'w_ao' : 'w_atama', { ...SH, sy: breathe(t, v ? 0.8 : 1.6), x: 540 + (v ? 0 : shake(t, 2)) }); koza(t, lerp(98400000, 21300000, ease(clamp((t - d * 0.35) / (d * 0.6))))); if (t > d * 0.45) top(t, '会社の 口座', '減っていく', RED, d * 0.47); return S; });
const sYume = [(t, d) => { shot('kai', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.85); chr('k_think', { x: 540, y: 1760, h: 1000, sy: breathe(t) }); bub('yume', 540, 690, t, 0.2); return S; }, (t, d) => { shot('sha', t, d, 1.0, 1.06); chr('w_ao', { ...SH, x: 400, y: 1520, sy: breathe(t, 1.6) }); chr('g_kuru', { x: 830, y: 1740, h: 1000, sy: breathe(t), ...hop(t, 0.1, 0.3, 20) }); bub('mise', 760, 650, t, 0.25); return S; }];
const s226 = two((t, d) => { DIM(); K.big(t, Math.round(lerp(0, 22605, easeOut(clamp((t - d * 0.2) / (d * 0.5))))).toLocaleString() + '件', '国が 1年で扱った数', { lab: '給料の 未払い', col: GOLD, y: 410, size: 170 }); hud(SRC, YR); return S; });
const s173 = two((t, d) => { DIM(); K.grid(t, 100, RED, 'ひとつ 約1,700人'); hud(SRC, YR); if (t > d * 0.45) top(t, '払われていなかった人', '17万3,016人', RED, d * 0.47); return S; });
const s128 = (t, d) => { DIM('sha', 0.34); K.big(t, '約128億円', '5,800万円', { lab: '払われていなかった 金額', col: RED, y: 400, size: 170 }); hud(SRC, YR); return S; };
const s74 = (t, d) => { DIM(); chr('k_odo', { x: 540, y: 1640, h: 760, sy: breathe(t), dark: 0.7 }); K.big(t, '約7万4,000円', '', { lab: '1人あたり', col: GOLD, y: 380, size: 150 }); hud('128億5,782万円 ÷ 17万3,016人', '単純計算'); return S; };
const HR = [['未払いの 金額', 0.93, GRAY, '約128.6億円'], ['払わせた 金額', 0.93 * 0.855, GREEN, '約110億円']];
const s110 = [(t, d) => { shot('sha', t, d, 1.02, 1.1); chr('w_ao', { ...SH, x: 360, sy: breathe(t, 1.6) }); chr('g_kiku', { x: 820, y: 1740, h: 1000, sy: breathe(t) }); hud('労働基準監督署の 立入調査', '2025年'); return S; }, (t, d) => { DIM('sha', 0.32); K.bars(t, HR, { y: 420, max: 560, old: 1 }); hud(SRC, YR); top(t, 'その年のうちに', '約110億円', GREEN, 0.8); return S; }];
const s96 = (t, d) => { DIM(); K.grid(t, 96, GREEN, `<span style="color:${GREEN}">その年に 解決</span>`); hud('未払いの 件数', '2025年'); top(t, '解決した', '96%', GREEN, 0.6); return S; };
const sKiri = [(t, d) => { DIM('kai', 0.4); const e = $g('kiri'); e.style.opacity = 1; const u = clamp((t - 0.45) / 0.35); $g('kir2').style.transform = `translate(${u * 60}px,${u * u * 420}px) rotate(${u * 26}deg)`; $g('kir2').style.opacity = 1 - u * 0.8; hud('よくある 未払い', 'その1'); return S; }, (t, d) => { shot('sha', t, d, 1.0, 1.06); chr(Math.sin(t * 18) > 0 ? 's_iu' : 's_iu2', { ...SH, x: 400, sy: breathe(t) }); chr('k_zan', { x: 850, y: 1760, h: 930, sy: breathe(t) }); bub('kotei', 480, 560, t, 0.15); hud('よくある 未払い', 'その2'); return S; }];
const sKori = (t, d) => { DIM('kai', 0.22); const e = $g('yama'); e.style.opacity = 1; e.style.transform = `translateY(${Math.sin(t * 1.6) * 8}px)`; $g('yash').style.opacity = clamp((t - 0.5) / 0.5); hud('国が見つけた 未払い', '2025年'); return S; };
const sKekka = [(t, d) => { shot('kai', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.75); chr('k_damaru', { x: 540, y: 1760, h: 960, sy: breathe(t, 0.5), dark: 0.85 }); top(t, '結果：黙っていたら', '0円', GRAY, 0.3); return S; }, (t, d) => { shot('kai', t, d, 1.0, 1.06); min(t, 'ban', { pyon: 1 }); K.rain(t + 3, 60, 1020, 500, 1120, { n: 20 }); hud(SRC, YR); top(t, '相談した人の 所に戻った', '約110億円', GOLD, 0.3); return S; }];
const sServ = [(t, d) => { DIM(); K.paper(t, 0.05, 540, 690, 760, 420, '<b style="margin-top:56px;font-size:60px">サービス残業</b><i></i><b style="margin-top:44px;font-size:50px;color:#8a8f9c">＝ サービス？</b>', -3); return S; }, (t, d) => { DIM(); K.paper(9, 0, 540, 690, 760, 420, '<b style="margin-top:56px;font-size:60px">サービス残業</b><i></i><b style="margin-top:30px;font-size:92px;color:#c8322e">＝ 未払い</b>', -3 + Math.max(0, 1 - t * 4) * shake(t, 1.2)); return S; }];
const sAsk = (t, d) => { shot('kai', t, d, 1.0, 1.03); min(t, 'odo'); tsuchi(3); return S; };

film({
  dir: '../assets/real0875/', bg: ['kai', 'sha'],
  sp: [...['k', 'a', 'c', 'd'].flatMap(k => [k + '_odo', k + '_ban']), 'k_zan', 'k_think', 'k_damaru', 's_dosshi', 's_iu', 's_iu2', 'w_ao', 'w_atama', 'g_kuru', 'g_kiku'],
  bubs: { yume: ['どうせ 夢の話…', '#fff', '#464c5c'], mise: ['記録を 見せてください', '#20242c', '#fff'], kotei: ['固定残業だから', '#20242c', '#fff'] },
  css: `#gfx .tu{position:absolute;width:440px;padding:14px 28px;border-radius:26px;background:rgba(255,255,255,.96);box-shadow:0 14px 34px rgba(0,0,0,.4);opacity:0;color:#2a2f3a;font-weight:900;font-size:30px;box-sizing:border-box}#gfx .tu b{display:block;font-size:62px;line-height:1.15;color:#1f9a4e;white-space:nowrap}
#gfx #koza{position:absolute;left:190px;width:700px;padding:22px 0 26px;border-radius:30px;background:#141821;border:7px solid #3a4150;text-align:center;color:#c8d0e0;font-size:38px;font-weight:900;opacity:0;box-shadow:0 20px 44px rgba(0,0,0,.5);box-sizing:border-box}#gfx #kozn{display:block;font-size:92px;color:#ff8a7a;line-height:1.2;font-variant-numeric:tabular-nums}
#gfx #kiri{position:absolute;left:140px;top:460px;width:800px;height:240px;opacity:0;color:#fff;font-weight:900}#gfx #kiri div{position:absolute;top:0;height:200px;display:flex;align-items:center;justify-content:center;font-size:62px;border-radius:26px;box-shadow:0 14px 30px rgba(0,0,0,.4)}
#gfx #kir1{left:0;width:560px;background:#3a7ac8}#gfx #kir2{left:576px;width:224px;background:#c84a4a}
#gfx #yama{position:absolute;left:90px;top:290px;width:900px;height:720px;opacity:0}#gfx #yama text{fill:#fff;font-weight:900;font-family:"Noto Sans CJK JP",sans-serif}`,
  html: [0, 1, 2, 3].map(i => `<div class="tu" id="tu${i}">入金がありました<b>＋${['74,000', '132,500', '58,200', '96,400'][i]}円</b></div>`).join('') + '<div id="koza">会社の口座<span id="kozn"></span></div><div id="kiri"><div id="kir1">残業 1時間</div><div id="kir2">15分</div></div>'
    + '<svg id="yama" viewBox="0 0 900 720"><path d="M450 40 L590 200 L640 260 L270 260 L330 170 Z" fill="#f4f8fc"/><path d="M450 40 L590 200 L640 260 L470 260 Z" fill="#cfe0ee"/><g id="yash"><path d="M150 268 L760 268 L830 420 L700 620 L480 710 L260 640 L90 440 Z" fill="#4a86b8" opacity=".85"/><path d="M470 268 L760 268 L830 420 L700 620 L480 710 Z" fill="#35699a" opacity=".85"/><text x="455" y="450" font-size="64" text-anchor="middle">見つかって</text><text x="455" y="540" font-size="64" text-anchor="middle">いない分は ？</text></g><rect x="0" y="260" width="900" height="8" fill="#fff" opacity=".7"/><text x="450" y="232" font-size="40" text-anchor="middle" style="fill:#20344a">128億円</text></svg>',
  ids: ['tu0', 'tu1', 'tu2', 'tu3', 'koza', 'kiri', 'yama'], shot0, start: 3.8,
  plan: [
    ['社長の顔から<br>血の気が引く。', sSha[0]],
    ['会社の口座は、逆に<br>減っていく。', sSha[1]],
    ['これは夢の話じゃない。', sYume[0]],
    ['本当に見つかっている。', sYume[1]],
    ['国が1年で扱った、<br>給料の未払いは', s226[0]],
    ['2万2,605件（2025年）。', s226[1]],
    ['払われていなかった人は、', s173[0]],
    ['17万3,016人。', s173[1]],
    ['金額は、<br>約128億5,800万円。', s128],
    ['1人あたり、約7万4,000円。', s74],
    ['国の調査が入って、<br>その年のうちに', s110[0]],
    ['払わせたのは約110億円。', s110[1]],
    ['件数の96%は、<br>その年に解決していた。', s96],
    ['15分の切り捨て。', sKiri[0]],
    ['固定残業だから と言われて<br>出ない分。', sKiri[1]],
    ['これは、見つかった分だけ。', sKori],
    ['結果：黙っていたら0円。', sKekka[0]],
    ['相談した人の所には、<br>約110億円が戻った。', sKekka[1]],
    ['サービス残業は、', sServ[0]],
    ['サービスじゃなく<br>未払いだった。', sServ[1]],
    ['サービス残業、<br>したことある？', sAsk],
  ],
  narr: { '未払い': 'みはらい', '2万2,605件': 'にまんにせんろっぴゃくごけん', '17万3,016人': 'じゅうななまんさんぜんじゅうろくにん', '128億5,800万円': 'ひゃくにじゅうはちおくごせんはっぴゃくまんえん', '7万4,000円': 'ななまんよんせんえん', '110億円': 'ひゃくじゅうおくえん', '1人あたり': 'ひとりあたり', '1年で': 'いちねんで', '15分': 'じゅうごふん', '0円': 'ぜろえん', '血の気': 'ちのけ', '件数': 'けんすう', '分だけ': 'ぶんだけ', '出ない分': 'でないぶん', '所には': 'ところには', '今日': 'きょう', '逆に': 'ぎゃくに' },
  send: 'サービス残業してる友だちに 相談した人には戻ってる って送って。',
  note: '国の数字は、残業代だけでなく給料の未払い全体です（2025年に労働基準監督署が扱った分）。7万4,000円は金額を人数で割った単純計算です。戻った約110億円は、監督署の指導で会社が払った金額で、一部だけ払われた件も含みます。未払いの相談は、近くの労働基準監督署へ。スマホの入金の金額・会社・人物は架空です',
  src: '厚生労働省 賃金不払が疑われる事業場に対する監督指導結果（令和7年）',
  meta: {
    id: '0875', v2: true,
    hookLine: 'スマホの通知が一斉に鳴り、オフィス全員の口座の数字がはね上がる。',
    series: '大人の本音', hookType: 'H2', cat: '仕事・会社',
    title: 'もしも未払いの残業代が、今日ぜんぶ振り込まれたら？',
    titleHtml: '<span style="font-size:.86em">もしも未払いの<br>残業代が、今日ぜんぶ<br>振り込まれたら？</span>',
    mood: 'tension', seed: 875, hits: [0.12, [1, 0.2]], risers: [[7]], impacts: [[1, 0.2], [5, 0.4], [8, 0.2], [11, 0.8], [17, 0.3], [19, 0.1]],
    sfx: [[0, 'whoosh'], [[0, 0.4], 'drone'], [[13, 0.45], 'whoosh']],
    ask: 'サービス残業、したことある？',
    hashtags: ['もしもラボ', 'サービス残業', '残業代', '未払い', '会社員'],
    endStats: [['給料の 未払い', '約128億5,800万円', '2025年・国が扱った分'], ['払われていなかった人', '17万3,016人', '2025年'], ['会社に 払わせた', '約110億円', 'その年のうちに']],
    sources: '出典：厚生労働省 賃金不払が疑われる事業場に対する監督指導結果（令和7年）<br>※残業代だけでなく給料の未払い全体の数字',
  },
});
