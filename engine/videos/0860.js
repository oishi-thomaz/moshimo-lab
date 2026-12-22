import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも1か月、毎朝 朝ごはんを食べたら？（台本 S271・リアル版）
// 背景 engine/real/0860/scenes.py（朝の食卓：空っぽ → おにぎり → 卵焼き → お茶・冬の朝の台所・会社）、人物 sprites.py（コートの会社員・同僚）
// 観察研究と出す。朝ごはんで脳卒中が防げる とは言わない。分類は 週0〜2回。塩分の多い朝ごはんを勧める絵にしない（みそ汁は出さない）

const BK = 885, M = { x: 400, y: 1530, h: 1080, clip: BK };         // 食卓の向こう（寄った絵）
const ASA = ['asa0', 'asa1', 'asa2', 'asa3'], PO = [0.12, 0.28, 0.44];
const Z = [1.42, 1.48, -0.05, -0.05, -0.36, -0.36];                 // お皿に寄る
const pt = (x, y, z, px, py) => [540 + (x - 540) * z - px * (z - 1) * 540, 960 + (y - 960) * z + py * (z - 1) * 960];
function yuge(t, k = 1, z = Z[0], px = Z[2], py = Z[4]) { const [x, y] = pt(778, 975, z, px, py); K.steam(t, x, y - 10, k, 1.2); }
function shot0(t) {
  const n = PO.filter(p => t >= p).length;
  if (n) swap(ASA[n - 1], ASA[n], t, PO[n - 1], 0.05, 3.0, ...Z); else shot('asa0', t, 3.0, ...Z);
  if (t > PO[2]) yuge(t, clamp((t - PO[2]) / 0.4)); el.flash.style.opacity = PO.some(p => t > p && t < p + 0.04) ? 0.12 : 0; return S;
}
const sNioi = two((t, d) => {       // 靴をはきかけていた会社員が、においにつられて振り返る
  shot('dai', t, d, 1.0, 1.06); const v = t < d * 0.5, k = clamp(t / (d * 0.5));
  if (v) chr(frames(t, ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4'], 0.15), { x: lerp(500, 640, k), y: 1770, h: 920, lift: bob(t, 3.4, 7), flip: true });
  else { chr('m_furikaeri', { x: 640, y: 1770, h: 920, sy: breathe(t), ...hop(t, d * 0.5, 0.35, 36) }); bub('nioi', 620, 790, t, d * 0.55); }
  return S;
});
const sDay1 = two((t, d) => { const v = t > d * 0.5; shot('asa1', t, d, 1.0, 1.06); chr(v ? 'm_nigiri' : 'm_nemui', { ...M, sy: breathe(t, v ? 1 : 0.5) }); if (v) bub('uma', 410, 440, t, d * 0.55); hud('毎朝 朝ごはん', '1日目'); top(t, '5分早く起きて', 'おにぎり1個', GOLD, d * 0.45); return S; });
const sWeek = two((t, d) => { shot('office', t, d, 1.0, 1.05); chr('s_kaigi', { x: 330, y: 1770, h: 920, sy: breathe(t) }); chr('n_unazuku', { x: 780, y: 1745, h: 880, sy: breathe(t + 0.4), rot: Math.sin(t * 5) * 0.015 }); if (t > d * 0.5) bub('naranai', 340, 790, t, d * 0.52); hud('昼前の会議', '1週間後'); return S; });
const sYuge = two((t, d) => { shot('asa3', t, d, 1.1, 1.2, 0, 0, -0.3, -0.35); chr('m_ocha', { ...M, sy: breathe(t, 0.7) }); yuge(t, 1.2, 1.15, 0, -0.32); hud('毎朝 朝ごはん', '2週間後'); return S; });
const sQ = (t, d) => { shot('dai', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.65, clamp(t / d))); chr('m_think', { x: 540, y: 1790, h: 950, sy: breathe(t) }); bub('nani', 540, 740, t, 0.3); return S; };
const DIM = () => shot('dai', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.28);
const sKen = [0, 1].map(k => (t, d) => { DIM(); K.big(t, ['約8万3,000人', '15年'][k], ['45〜74歳の 日本人', '追いかけた研究'][k], { col: [GOLD, BLUE][k], lab: '国立がん研究センターなど' }); hud('観察研究', '2016年'); return S; });
const sKura = [0, 1].map(k => (t, d) => { DIM(); K.two(k ? 9 : t, { l: '朝ごはん', v: '毎日', c: GREEN }, k ? { l: '朝ごはん', v: '週0〜2回', c: RED } : null, {}); if (k) K.two(t + 0.5, { l: '朝ごはん', v: '毎日', c: GREEN }, { l: '朝ごはん', v: '週0〜2回', c: RED }, { t0: -1, t1: 0.6 }); hud('食べる回数で くらべた', '観察研究'); return S; });
const BA = ['毎日 食べる人', 100 / 160, GRAY, '基準'], NS = ['週0〜2回：脳卒中', 118 / 160, GOLD, '18%多い', GOLD], NK = ['週0〜2回：脳出血', 136 / 160, RED, '36%多い', RED];
const s18 = two((t, d) => { DIM(); const v = t < d * 0.4; K.bars(v ? t : t - d * 0.4, v ? [BA] : [BA, NS], { y: 380, max: 600, old: v ? 0 : 1 }); hud('脳卒中（観察研究）', '15年'); if (!v) top(t, '朝ごはんが 週0〜2回の人', '18%多い', GOLD, d * 0.5); return S; });
const s36 = two((t, d) => { DIM(); const v = t < d * 0.45; K.bars(v ? 9 : t - d * 0.45, v ? [BA, NS] : [BA, NS, NK], { y: 340, max: 600, old: 2 }); hud('脳の血管が破れる 脳出血（観察研究）', ''); if (!v) top(t, '脳出血は', '36%多い', RED, d * 0.5); return S; });
const sMonth = two((t, d) => {
  const v = t < d * 0.5; if (v) { shot('asa3', t, d, 1.0, 1.06); chr('m_ocha', { ...M, sy: breathe(t, 0.7) }); yuge(t, 1, 1.02, 0, 0); }
  else { shot('dai', t, d, 1.0, 1.06); const k = clamp((t - d * 0.5) / (d * 0.5)); chr(frames(t, ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4'], 0.14), { x: lerp(420, 860, k), y: 1770, h: 920, lift: bob(t, 3.6, 8), flip: true }); bub('itte', lerp(420, 800, k), 790, t, d * 0.52); }
  hud('毎朝 朝ごはん', '1か月後'); return S;
});
const sKekka = two((t, d) => { shot('asa3', t, d, 1.0, 1.05); chr('m_nigiri', { ...M, sy: breathe(t) }); yuge(t, 0.9, 1.02, 0, 0); hud('毎日食べる人とくらべて（観察研究）', ''); top(t, '結果：朝ごはんを抜く人は 脳出血が', '36%多い', GOLD, 0.3); return S; });
const sTwist = two((t, d) => { shot('dai', t, d, 1.0, 1.06); chr(t < d * 0.5 ? 'm_think' : 'm_guts', { x: 540, y: 1780, h: 930, sy: breathe(t), ...hop(t, d * 0.5, 0.35, 30) }); const e = $g('toki'); e.style.opacity = fade(t, 0.2, 99, 0.2); e.textContent = t < d * 0.5 ? '6:30' : '15年後'; return S; });
const sAsk = (t, d) => { shot('asa3', t, d, ...Z); yuge(t); return S; };

film({
  dir: '../assets/real0860/', bg: [...ASA, 'dai', 'office'],
  sp: ['m_furikaeri', 'm_nigiri', 'm_nemui', 'm_ocha', 'm_think', 'm_guts', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 's_kaigi', 'n_unazuku'],
  bubs: { nioi: ['…いいにおい！', '#2a1a00', '#ffd27a'], uma: ['うまっ', '#2a1a00', '#ffd27a'], naranai: ['お腹 鳴らない！', '#2a1a00', '#ffd27a'], nani: ['体の何が 変わる？', '#fff', '#464c5c'], itte: ['いってきます！', '#2a1a00', '#ffd27a'] },
  css: '#gfx .toki{position:absolute;left:50%;top:560px;width:420px;margin-left:-210px;padding:16px 0 20px;border-radius:36px;background:#121318;border:7px solid #2c2e36;text-align:center;color:#ffd27a;font-size:96px;line-height:1.1;font-weight:900;opacity:0;box-shadow:0 18px 40px rgba(0,0,0,.4)}',
  html: '<div class="toki" id="toki"></div>', ids: ['toki'],
  shot0,
  plan: [
    ['コートを着て、玄関で靴を<br>はきかけていた会社員が、', sNioi[0]],
    ['においにつられて振り返る。', sNioi[1]],
    ['1日目。5分早く起きて、', sDay1[0]],
    ['おにぎりを1個だけ。', sDay1[1]],
    ['1週間後。昼前の会議で、', sWeek[0]],
    ['お腹が鳴らなくなる。', sWeek[1]],
    ['2週間後。朝の台所に、', sYuge[0]],
    ['湯気が立つのが<br>当たり前になる。', sYuge[1]],
    ['でも、朝ごはんだけで、<br>体の何が変わるのか。', sQ],
    ['日本で、45〜74歳の<br>約8万3,000人を、', sKen[0]],
    ['15年追いかけた研究がある<br>（2016年）。', sKen[1]],
    ['朝ごはんを毎日食べる人と、', sKura[0]],
    ['週に0〜2回しか食べない人を<br>くらべた。', sKura[1]],
    ['週0〜2回の人は、', s18[0]],
    ['脳卒中が18%多かった。', s18[1]],
    ['中でも、脳の血管が破れる', s36[0]],
    ['脳出血 は、36%多かった。', s36[1]],
    ['1か月後。会社員は、あたたかい<br>お茶を飲みきってから、', sMonth[0]],
    ['玄関を出る。', sMonth[1]],
    ['結果：朝ごはんを抜く人は、', sKekka[0]],
    ['毎日食べる人より、脳出血が<br>36%多かった。', sKekka[1]],
    ['朝の5分の使い道で、', sTwist[0]],
    ['15年後の数字が分かれていた。', sTwist[1]],
    ['今朝、朝ごはん食べた？', sAsk],
  ],
  narr: { '5分': 'ごふん', '1個': 'いっこ', '昼前': 'ひるまえ', '45〜74歳': 'よんじゅうごから ななじゅうよんさい', '約8万3,000人': 'やくはちまんさんぜんにん', '15年': 'じゅうごねん', '0〜2回': 'ぜろから にかい', '週に': 'しゅうに', '週0': 'しゅうぜろ', '中でも': 'なかでも', '脳出血': 'のうしゅっけつ', '脳卒中': 'のうそっちゅう', '抜く': 'ぬく', '今朝': 'けさ', '体の何': 'からだのなに', '使い道': 'つかいみち' },
  send: '毎朝なにも食べずに家を出る家族に 明日はおにぎり1個 って送って。',
  note: '観察研究なので、朝ごはんを食べれば脳卒中が防げると決まったわけではありません。同じ研究で、心臓病には差がありませんでした。抜く人は、朝ごはんが週0〜2回の人です。人物は架空です',
  src: 'Kubota Y ほか Stroke 2016;47(2):477-481（JPHC研究。45〜74歳 82,772人・1995〜2010年。朝食が毎日の人に比べ週0〜2回の人は 脳卒中 HR 1.18・脳出血 HR 1.36）',
  meta: {
    id: '0860',
    v2: true,
    hookLine: '冬の朝6時半の台所で、空っぽだったお皿に、おにぎり・卵焼き・湯気の立つお茶が、ポン、ポン、ポンと現れる。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、毎朝 朝ごはんを食べたら？',
    titleHtml: 'もしも1か月、<br>毎朝 朝ごはんを<br>食べたら？',
    mood: 'calm', seed: 860, hits: [PO[0], [9, 0.3]], risers: [[8]], impacts: [[9, 0.6], [14, 0.4], [16, 0.5], [20, 0.4]],
    sfx: [[PO[0], 'poof'], [PO[1], 'poof'], [PO[2], 'poof'], [[1, 0.1], 'whoosh'], [[8, 0.3], 'meter', 0.4]],
    ask: '今朝、朝ごはん食べた？',
    hashtags: ['もしもラボ', 'もしも', '朝ごはん', '朝活', '人体の限界'],
    endStats: [['朝ごはんが 週0〜2回の人', '脳出血 36%多い', '観察研究'], ['脳卒中は', '18%多い', '観察研究'], ['調べた人数', '約8万3,000人', '15年']],
    sources: '出典：Kubota ほか Stroke 2016（JPHC研究）<br>※観察研究。心臓病には差がなかった。人物は架空です',
  },
});
