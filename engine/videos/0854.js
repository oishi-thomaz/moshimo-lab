import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも1か月、毎日だれかと5分しゃべったら？（台本 S270・リアル版）
// 背景 engine/real/0854/scenes.py（夜のワンルーム：黙ったスマホ → 着信で明るく・給湯室・実家の台所）、人物 sprites.py（会社員・同僚・母）
// 観察研究のまとめなので 観察研究 と出す。5分で1.5倍 とは言わない（研究は5分の会話を測っていない）。タバコと比べない。孤独な人を笑わない

const CL = 1148, ME = { x: 520, y: 1565, h: 850, clip: CL };
const TP = 0.35;
function shot0(t) {
  swap('dark', 'ring', t, TP, 0.08, 3.0, 1.0, 1.04, 0, 0, 0, 0.1);
  chr(t < TP + 0.15 ? 'm_bento' : 'm_odoroki', { ...ME, dark: t < TP ? 0.5 : 1, tint: t < TP ? '#7f86b8' : undefined, sy: breathe(t), ...(t > TP + 0.15 ? hop(t, TP + 0.15, 0.35, 22) : {}) });
  ring(t, TP);
  return S;
}
function ring(t, t0, x = 760, y = 1050) {      // 着信のしるし（波とふるえる電話）
  const e = $g('ring'); e.style.opacity = t > t0 ? 1 : 0; e.style.left = x + 'px'; e.style.top = y + 'px';
  const ph = ((t - t0) * 1.6) % 1; e.children[0].style.transform = `scale(${0.6 + ph * 1.5})`; e.children[0].style.opacity = 1 - ph; e.children[1].style.transform = `rotate(${Math.sin(t * 50) * 9}deg) scale(${pop(t, t0, 0.25)})`;
}
const sMoshi = two((t, d) => {
  shot('ring', t, d, 1.04, 1.1, 0, 0, 0.05, 0.05); const t0 = d * 0.55;
  chr(t < t0 ? 'm_odoroki' : 'm_call', { ...ME, sy: breathe(t) }); if (t < t0) ring(t, -1); else bub('moshi', 540, 700, t, t0 + 0.1);
  return S;
});
const sDay1 = two((t, d) => {
  shot('ring', t, d, 1.0, 1.06); chr(Math.sin(t * 16) > 0 ? 'm_call' : 'm_calls', { ...ME, sy: breathe(t) });
  if (t > d * 0.5) bub('kasure', 540, 700, t, d * 0.55); hud('毎日 だれかと5分しゃべる', '1日目'); top(t, '今日はじめて出した声', '夜9時', BLUE, 0.5);
  return S;
});
const sWeek = two((t, d) => {
  shot('kyuto', t, d, 1.0, 1.05); const l = t > d * 0.5;
  chr('m_mug', { x: 330, y: 1750, h: 900, sy: breathe(t) }); chr(l ? 'n_warai' : 'n_mug', { x: 760, y: 1735, h: 880, sy: breathe(t + 0.4), ...hop(t, d * 0.5, 0.3, 14) });
  bub('samui', 350, 760, t, 0.3, d * 0.5); if (l) bub('nee', 750, 760, t, d * 0.52);
  hud('毎日 だれかと5分しゃべる', '1週間後'); return S;
});
const sHaha = two((t, d) => {      // 母との電話が 5分から20分にのびる
  const v = t < d * 0.45, q = v ? t : t - d * 0.45;
  if (v) { shot('night', t, d, 1.0, 1.05); chr('m_warai', { ...ME, sy: breathe(t) }); }
  else { shot('jikka', q, d * 0.55, 1.0, 1.05); chr(Math.sin(q * 3) > 0.2 ? 'h_warai' : 'h_call', { x: 560, y: 1760, h: 900, sy: breathe(t) }); }
  const min = Math.round(lerp(5, 20, clamp((t - d * 0.3) / (d * 0.5))));
  hud('毎日 だれかと5分しゃべる', '2週間後'); top(t, '実家の母との電話', min + '分', GOLD, 0.2); return S;
});
const sQ = (t, d) => { shot('night', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d))); chr('m_think', { x: 540, y: 1790, h: 950, sy: breathe(t), dark: 0.95 }); bub('nani', 540, 740, t, 0.3); return S; };
const DIM = () => shot('dark', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.7);
const sKodoku = two((t, d) => { DIM(); K.grid(t, 39, BLUE, '孤独を感じることが ある人'); hud('内閣府 1万871人の調査', '2024年'); top(t, '孤独を感じることがある', '約4割', BLUE); return S; });
const sKen = [0, 1, 2].map(k => (t, d) => {
  DIM(); hud('観察研究のまとめ', '2010年');
  K.big(t, ['148の研究', '約31万人', '平均7.5年'][k], ['世界の研究を まとめて分析', '人とのつながりを 調べた', '追いかけた'][k], { col: [GOLD, BLUE, GREEN][k], y: 420 }); return S;
});
const YW = ['つながりが 弱い人', 1 / 1.6, GRAY, '基準'], TS = ['つながりが 強い人', 1.5 / 1.6, GREEN, '1.5倍', GREEN];
const s15 = two((t, d) => { DIM(); const v = t < d * 0.45; K.bars(v ? t : t - d * 0.45, v ? [YW] : [YW, TS], { y: 420, max: 600, old: v ? 0 : 1 }); hud('生きのびる見込み（オッズ・観察研究）', '2010年'); if (!v) top(t, '人とのつながりが強い人', '1.5倍', GREEN, d * 0.55); return S; });
const sKiken = two((t, d) => { DIM(); K.two(t, { l: '人との<br>つながりの差', v: '並ぶ', s: '同じくらいの大きさ', c: GREEN }, { l: '昔から知られる<br>体の危険因子', v: '並ぶ', s: '同じくらいの大きさ', c: RED }, { t1: d * 0.4 }); hud('観察研究のまとめ', '2010年'); return S; });
const sMonth = two((t, d) => {
  shot('night', t, d, 1.0, 1.05); chr('m_yomu', { x: 270, y: 1565, h: 850, clip: CL, sy: breathe(t) });
  K.chat(t, 'メッセージ', [[0.3, 'また明日'], [0.9, 'また明日ー', 1], [1.6, 'また電話してね'], [2.3, 'うん また明日', 1]], 420); $g('kchat').style.transform = 'translateX(190px) scale(.82)';
  hud('毎日 だれかと5分しゃべる', '1か月後'); return S;
});
const sKekka = two((t, d) => { shot('kyuto', t, d, 1.0, 1.05); chr('m_mug', { x: 330, y: 1750, h: 900, sy: breathe(t) }); chr('n_warai', { x: 760, y: 1735, h: 880, sy: breathe(t + 0.4) }); top(t, '結果：つながりが強い人の 生きのびる見込み', '1.5倍', GOLD, 0.3); hud('観察研究のまとめ（オッズ）', '2010年'); return S; });
const sTwist = two((t, d) => { shot('night', t, d, 1.02, 1.08); chr(t < d * 0.5 ? 'm_yomu' : 'm_warai', { ...ME, sy: breathe(t) }); if (t > d * 0.5) hearts(t, 0.8, 540, 760); return S; });
const sAsk = (t, d) => { shot('ring', t, d, 1.0, 1.03); chr('m_odoroki', { ...ME, sy: breathe(t) }); ring(t, -1); return S; };

film({
  dir: '../assets/real0854/', bg: ['dark', 'ring', 'night', 'kyuto', 'jikka'],
  sp: ['m_bento', 'm_odoroki', 'm_call', 'm_calls', 'm_think', 'm_warai', 'm_mug', 'm_yomu', 'n_mug', 'n_warai', 'h_call', 'h_warai'],
  bubs: { moshi: ['もしもし？', '#2a1a00', '#ffd27a'], kasure: ['も…もしもし（かすれ声）', '#fff', '#3a4a6a'], samui: ['今日 さむいな', '#20242c', '#ffffff'], nee: ['雪 ふるかも！', '#2a1a00', '#ffd27a'], nani: ['しゃべるだけで？', '#fff', '#464c5c'] },
  css: `#gfx .ring{position:absolute;width:0;height:0;opacity:0}#gfx .ring i{position:absolute;left:-90px;top:-90px;width:168px;height:168px;border:7px solid #9fe0ff;border-radius:50%}#gfx .ring b{position:absolute;left:-62px;top:-62px;width:124px;height:124px;border-radius:50%;background:#3fbf6a;color:#fff;font-size:30px;line-height:124px;text-align:center;box-shadow:0 0 60px rgba(140,220,255,.9)}`,
  html: '<div class="ring" id="ring"><i></i><b>着信</b></div>', ids: ['ring'],
  shot0,
  plan: [
    ['コンビニ弁当を食べていた<br>一人暮らしの会社員が、', sMoshi[0]],
    ['思わず もしもし と声を出す。', sMoshi[1]],
    ['1日目。今日はじめて出した<br>声が、夜の9時。', sDay1[0]],
    ['かすれている。', sDay1[1]],
    ['1週間後。昼休みに、', sWeek[0]],
    ['同僚と天気の話を5分。', sWeek[1]],
    ['2週間後。実家の母との<br>電話が、', sHaha[0]],
    ['5分から20分にのびる。', sHaha[1]],
    ['でも、しゃべるだけで、<br>体まで変わるのか。', sQ],
    ['日本で、孤独を感じることが<br>ある人は、', sKodoku[0]],
    ['約4割（2024年 内閣府<br>1万871人の調査）。', sKodoku[1]],
    ['148の研究、', sKen[0]],
    ['約31万人を、', sKen[1]],
    ['平均7.5年追いかけた分析が<br>ある（2010年）。', sKen[2]],
    ['人とのつながりが強い人は、', s15[0]],
    ['弱い人より、生きのびる<br>見込みが1.5倍だった。', s15[1]],
    ['その差は、昔から知られる', sKiken[0]],
    ['体の危険因子と並ぶ<br>大きさだった。', sKiken[1]],
    ['1か月後。会社員のスマホには、', sMonth[0]],
    ['また明日 のメッセージが<br>並んでいる。', sMonth[1]],
    ['結果：人とのつながりが<br>強い人は、', sKekka[0]],
    ['生きのびる見込みが<br>1.5倍だった。', sKekka[1]],
    ['いちばん近い相手は、', sTwist[0]],
    ['スマホの連絡先の中にいた。', sTwist[1]],
    ['今日、だれかと<br>5分しゃべった？', sAsk],
  ],
  narr: { '一人暮らし': 'ひとりぐらし', '夜の9時': 'よるのくじ', '5分から20分': 'ごふんから にじゅっぷん', '5分': 'ごふん', '同僚': 'どうりょう', '母': 'はは', '約4割': 'やくよんわり', '148の研究': 'ひゃくよんじゅうはちの けんきゅう', '約31万人': 'やくさんじゅういちまんにん', '人との': 'ひととの', '強い人': 'つよいひと', '弱い人': 'よわいひと', '危険因子': 'きけんいんし', '並ぶ': 'ならぶ', 'また明日': 'またあした', '今日': 'きょう', '一日': 'いちにち' },
  send: 'しばらく話してない親や友だちに これ見たから電話した って送って。',
  note: '観察研究のまとめなので、しゃべれば長生きできると決まったわけではありません。5分は始めやすい長さとして題にしたもので、研究が測った長さではありません。1.5倍はオッズ比です。人物は架空です',
  src: 'Holt-Lunstad J ほか PLoS Med 2010;7(7):e1000316（148研究・308,849人・平均7.5年。生存のオッズ比1.50）／内閣府 人々のつながりに関する基礎調査（令和6年。孤独感 しばしばある・常に4.3%、時々15.4%、たまに19.6%の合計39.3%）',
  meta: {
    id: '0854',
    v2: true,
    hookLine: '夜のワンルームで、ずっと黙っていたスマホに着信がパッと光り、暗い部屋が明るくなる。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、毎日だれかと5分しゃべったら？',
    titleHtml: 'もしも1か月、<br>毎日だれかと<br>5分しゃべったら？',
    mood: 'emotional', seed: 854, hits: [TP, [9, 0.3]], risers: [[8]], impacts: [[10, 0.4], [12, 0.4], [15, 0.6], [21, 0.4]],
    sfx: [[TP, 'buzz'], [TP + 0.6, 'buzz'], [[4, 0.2], 'whoosh'], [[8, 0.3], 'meter', 0.4]],
    ask: '今日、だれかと5分しゃべった？',
    hashtags: ['もしもラボ', 'もしも', '電話', '一人暮らし', '人体の限界'],
    endStats: [['つながりが強い人の 生きのびる見込み', '1.5倍', '観察研究'], ['分析した人数', '約31万人', '148の研究'], ['孤独を感じることがある', '約4割', '2024年']],
    sources: '出典：Holt-Lunstad ほか PLoS Medicine 2010・内閣府 人々のつながりに関する基礎調査（2024年）<br>※観察研究。人物は架空です',
  },
});
