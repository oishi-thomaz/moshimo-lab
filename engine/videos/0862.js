import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中のパパが、半年 育休を取ったら？（台本 S276・リアル版）
// 背景 engine/real/0862/scenes.py（会社のフロア・朝5時の台所・平日の昼の公園）、人物 sprites.py（部長・抱っこひものパパ・パパ友・ベビーカー）
// 育休を短く取ったパパ本人を笑わない（叩くのは 取るだけ育休 にさせる仕組み）。部長も懲らしめない（驚くだけ）。取得率と期間は調査の年度が違うので分けて出す

const FD = [['佐藤', 610, 815], ['鈴木', 890, 830], ['高橋', 530, 955], ['田中', 800, 965], ['伊藤', 640, 1095], ['山本', 920, 1100]];
const TP = [0.1, 0.18, 0.26, 0.34, 0.42, 0.5];
const B = { x: 250, y: 1770, h: 930 };
function fuda(t, dark = 1) {     // 名札が パタパタと 育休中 に裏返る
  FD.forEach(([n, x, y], i) => { const e = $g('fu' + i), u = clamp((t - TP[i]) / 0.2), g = u > 0.5; e.style.opacity = 1; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.transform = `translate(-50%,-50%) scale(1,${Math.abs(Math.cos(u * Math.PI))})`; e.style.filter = `brightness(${dark})`; e.textContent = g ? '育休中' : n; e.style.background = g ? '#7ff0c0' : '#fbfaf4'; e.style.color = g ? '#0c3a2a' : '#2a2f3a'; });
}
function shot0(t) { shot('office', t, 3.0, 1.0, 1.04); chr(t < 0.55 ? 'b_miru' : 'b_otosu', { ...B, sy: breathe(t), ...hop(t, 0.55, 0.35, 26) }); fuda(t); return S; }
const sBucho = two((t, d) => { shot('office', t, d, 1.0, 1.08, 0, -0.2, 0, 0.1); fuda(9); const v = t < d * 0.55; chr(v ? 'b_miru' : 'b_otosu', { ...B, sy: breathe(t), x: B.x + (v ? 0 : shake(t, 3)) }); if (!v) bub('are', 280, 800, t, d * 0.58); return S; });
const clk = (t, a, sub) => { const e = $g('toki'); e.style.opacity = fade(t, 0.1, 99, 0.2); e.innerHTML = `${a}<i>${sub}</i>`; };
const sMilk = two((t, d) => { shot('yoake', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.92); chr(t < d * 0.55 ? 'p_milk' : 'p_milk2', { x: 540, y: 1770, h: 930, sy: breathe(t, 0.6), rot: Math.sin(t * 1.6) * 0.03 }); clk(t, '5:00', 'ミルクの時間'); hud('日本中のパパが 育休', '1日目'); return S; });
function koen(t, st, dark = 1) { chr(st[2], { x: 850, y: 1700, h: 850, dark, sy: breathe(t + 0.8) }); chr(st[1], { x: 520, y: 1690, h: 850, dark, sy: breathe(t + 0.4) }); chr('prop_car', { x: 650, y: 1770, h: 800, dark }); chr(st[0], { x: 215, y: 1755, h: 890, dark, sy: breathe(t) }); }
const sKoen = two((t, d) => { shot('park', t, d, 1.0, 1.05); koen(t, ['p_smile', 'q_unazuku', 'r_smile']); if (t > d * 0.4) bub('oto', 530, 790, t, d * 0.45); hud('平日の昼の公園', '1週間後'); return S; });
const sQ = (t, d) => { shot('yoake', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.65, clamp(t / d))); chr('p_think', { x: 540, y: 1790, h: 950, sy: breathe(t) }); bub('nani', 540, 740, t, 0.3); return S; };
const DIM = () => shot('office', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.28), KH = '雇用均等基本調査';
const s40 = two((t, d) => { DIM(); K.grid(t, 41, BLUE, '育休を取った 男性'); hud(KH, '2024年度'); top(t, 'はじめて4割をこえた', '40.5%', BLUE, d * 0.4); return S; });
const s86 = (t, d) => { DIM(); K.two(t + 9, { l: 'パパ', v: '40.5%', c: BLUE }, null); K.two(t, { l: 'パパ', v: '40.5%', c: BLUE }, { l: 'ママ', v: '86.6%', c: PINK }, { t0: -1, t1: 0.4 }); hud('育休を取った割合（' + KH + '）', '2024年度'); return S; };
const s37 = two((t, d) => { DIM(); K.grid(t, 38, RED, 'パパの育休の長さ：2週間未満'); hud(KH + '（別の年の調査）', '2023年度'); top(t, '2週間未満（単純計算）', '37.7%', RED, d * 0.4); return S; });
const s15 = (t, d) => { DIM(); K.grid(9, 38, RED, `<span style="color:${GOLD}">黄色＝5日未満</span>`, { from: 38, n2: Math.round(16 * clamp((t - 0.2) / 0.6)), col2: GOLD }); hud(KH, '2023年度'); top(t, '5日未満も', '15.7%', GOLD, 0.5); return S; };
const sMama = two((t, d) => { DIM(); K.two(t, { l: 'パパの約4割', v: '2週間未満', c: RED }, { l: 'ママで 最多', v: '12〜18か月', s: '32.7%', c: PINK }, { t1: d * 0.25 }); [...document.querySelectorAll('#ktwo b')].forEach(b => { b.style.fontSize = '72px'; }); hud(KH, '2023年度'); return S; });
const sMonth = two((t, d) => { shot('park', t, d, 1.0, 1.06); koen(t, [t < d * 0.5 ? 'p_hanasu' : 'p_smile', t < d * 0.5 ? 'q_unazuku' : 'q_hanasu', 'r_unazuku']); if (t < d * 0.5) bub('kotsu', 260, 780, t, 0.4); else bub('sore', 560, 780, t, d * 0.52); hud('日本中のパパが 育休', '1か月後'); return S; });
const sKekka = [0, 1, 2].map(i => (t, d) => { shot('yoake', t + i * d, 3 * d, 1.0, 1.06, 0, 0, 0, 0, 0.9); chr(i < 2 ? 'p_milk' : 'p_milk2', { x: 540, y: 1770, h: 930, sy: breathe(t, 0.6) }); hud(i ? '育休の長さ（2023年度）' : '育休を取った（2024年度）', KH); top(t, ['結果：パパの育休は', 'でも そのうち', '2週間も たたずに'][i], ['4割まで来た', '4割近く', '終わっていた'][i], i ? RED : GOLD, 0.15); return S; });
const sTwist = two((t, d) => { const v = t < d * 0.5; if (v) { shot('park', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.95); koen(t, ['p_smile', 'q_unazuku', 'r_smile']); } else { shot('yoake', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.6); chr('p_milk2', { x: 540, y: 1770, h: 930, dark: 0.75, sy: breathe(t, 0.5), rot: Math.sin(t * 1.6) * 0.03 }); clk(t - d * 0.5, '3:00', 'また 泣いた'); } return S; });
const sAsk = (t, d) => { shot('office', t, d, 1.0, 1.03); chr('b_otosu', { ...B, sy: breathe(t) }); fuda(9); return S; };

film({
  dir: '../assets/real0862/', bg: ['office', 'yoake', 'park'],
  sp: ['b_miru', 'b_otosu', 'p_milk', 'p_milk2', 'p_think', 'p_hanasu', 'p_smile', 'q_hanasu', 'q_unazuku', 'r_smile', 'r_unazuku', 'prop_car'],
  bubs: { are: ['…だれも いない', '#fff', '#464c5c'], oto: ['あ、どうも', '#20242c', '#fff'], nani: ['今は どれくらい？', '#fff', '#464c5c'], kotsu: ['背中トントンは？', '#2a1a00', '#ffd27a'], sore: ['うち それで寝た！', '#20242c', '#fff'] },
  css: `#gfx .fu{position:absolute;width:230px;height:92px;border-radius:12px;border:5px solid #c8ccd4;text-align:center;font-size:52px;line-height:84px;font-weight:900;box-shadow:0 10px 22px rgba(0,0,0,.4);opacity:0}
#gfx .toki{position:absolute;left:50%;top:480px;width:420px;margin-left:-210px;padding:16px 0 20px;border-radius:36px;background:#121318;border:7px solid #2c2e36;text-align:center;color:#9cc8ff;font-size:120px;line-height:1.05;font-weight:900;opacity:0;box-shadow:0 18px 40px rgba(0,0,0,.4)}#gfx .toki i{display:block;font-style:normal;font-size:36px;color:#c8d0e0;margin-top:6px}`,
  html: `${FD.map((_, i) => `<div class="fu" id="fu${i}"></div>`).join('')}<div class="toki" id="toki"></div>`, ids: [...FD.map((_, i) => 'fu' + i), 'toki'],
  shot0,
  plan: [
    ['部長が、空っぽになった<br>フロアを見わたして、', sBucho[0]],
    ['コーヒーを落としそうになる。', sBucho[1]],
    ['1日目。パパたちは、', sMilk[0]],
    ['朝5時のミルクからスタート。', sMilk[1]],
    ['1週間後。平日の昼の公園に、', sKoen[0]],
    ['ベビーカーのパパが<br>3人並ぶ。', sKoen[1]],
    ['でも、今のパパの育休は、<br>どれくらいなのか。', sQ],
    ['育休を取った男性は、40.5%。', s40[0]],
    ['はじめて4割をこえた<br>（2024年度 国の調査）。', s40[1]],
    ['ママは、86.6%。', s86],
    ['ただ、パパの育休の長さは、', s37[0]],
    ['2週間未満が37.7%（2023年度<br>同じ調査・単純計算）。', s37[1]],
    ['5日未満も、15.7%。', s15],
    ['ママの長さでいちばん多いのは、', sMama[0]],
    ['12〜18か月。32.7%。', sMama[1]],
    ['1か月後。公園のベンチで、<br>パパどうしが', sMonth[0]],
    ['寝かしつけのコツを<br>教えあっている。', sMonth[1]],
    ['結果：パパの育休は<br>4割まで来た。', sKekka[0]],
    ['でも、その4割近くは、', sKekka[1]],
    ['2週間もたたずに<br>終わっていた。', sKekka[2]],
    ['半年の育休は、<br>いちばん長い夏休みじゃなく、', sTwist[0]],
    ['いちばん長い夜勤だった。', sTwist[1]],
    ['パパの育休、何か月が<br>ちょうどいい？', sAsk],
  ],
  narr: { '育休': 'いくきゅう', '朝5時': 'あさごじ', '3人': 'さんにん', '4割': 'よんわり', '2週間未満': 'にしゅうかんみまん', '2週間も': 'にしゅうかんも', '5日未満': 'いつかみまん', '12〜18か月': 'じゅうにから じゅうはっかげつ', '夜勤': 'やきん', '何か月': 'なんかげつ', '並ぶ': 'ならぶ', '今の': 'いまの', '寝かしつけ': 'ねかしつけ', '来た': 'きた', '半年': 'はんとし', '昼の': 'ひるの', '部長': 'ぶちょう' },
  send: '育休を迷ってる夫や これから父親になる同僚に 2週間未満が37.7% って送って。',
  note: '取得率は2024年度、期間は2023年度の調査で、調べた人が違います。37.7%は5日未満15.7%と5日〜2週間未満22.0%の単純計算です。人物と会社は架空です',
  src: '厚生労働省 令和6年度雇用均等基本調査（育児休業取得率 男性40.5%・女性86.6%。労働政策研究・研修機構の紹介記事）／令和5年度雇用均等基本調査（取得期間 男性5日未満15.7%・5日〜2週間未満22.0%、女性12か月〜18か月未満32.7%）',
  meta: {
    id: '0862',
    v2: true,
    hookLine: 'オフィスの男性社員の席の名札が、パタパタと一斉に 育休中 に裏返る。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '男女・家族',
    title: 'もしも日本中のパパが、半年 育休を取ったら？',
    titleHtml: 'もしも日本中の<br>パパが、半年<br>育休を取ったら？',
    mood: 'hopeful', seed: 862, hits: [0.2, [7, 0.3]], risers: [[6]], impacts: [[7, 0.6], [9, 0.5], [11, 0.5], [14, 0.4], [18, 0.4]],
    sfx: [[0.1, 'skitter'], [[2, 0.2], 'whoosh'], [[4, 0.2], 'whoosh'], [[6, 0.3], 'meter', 0.4]],
    ask: 'パパの育休、何か月がちょうどいい？',
    hashtags: ['もしもラボ', 'もしも', '育休', 'パパ', '男と女のもしも'],
    endStats: [['育休を取った パパ', '40.5%', '2024年度'], ['そのうち 2週間未満', '37.7%', '2023年度'], ['ママの育休で 最多', '12〜18か月', '2023年度']],
    sources: '出典：厚生労働省 雇用均等基本調査（2024年度・2023年度）<br>※取得率と期間は調査の年度が違います。人物は架空です',
  },
});
