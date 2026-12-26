import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// 毎日6時間睡眠を、2週間続けたら？（台本 S294・リアル版）
// 背景 engine/real/0872/scenes.py（朝の寝室・オフィス・研究の部屋）、人物 sprites.py（会社員・徹夜明けの人・8時間の組・先輩・目覚まし）
// 6時間は 研究では ベッドにいる時間。折れ線は形だけのイメージ図と画面に出す。寝不足の人を笑わない

const KEN = 'アメリカの大学の研究 48人', P = { x: 420, y: 1720, h: 880 };
const DIM = (b = 'ken', k = 0.28) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
function shot0(t) {      // 目覚ましを止めたのに、頭の電池は赤いまま
  const on = t < 0.3; shot('heya', t, 3.0, 1.0, 1.05); chr(on ? 'p_meza' : 'p_meza2', { ...P, x: 470, sy: breathe(t), ...hop(t, 0.32, 0.3, 26) });
  chr('prop_meza', { x: 215 + (on ? shake(t, 7) : 0), y: 1240, h: 330, rot: on ? shake(t, 0.03) : 0 }); K.batt(t + 0.12, 0, 505, 735, 0.16, { w: 270 }); return S;
}
const TW = (t, d, k) => {          // 6時間 × 2週間 と 徹夜明けが、同じ電池
  shot('kai', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.8); chr('m_fura', { x: 285, y: 1700, h: 900, sy: breathe(t, 0.5), rot: Math.sin(t * 1.7) * 0.035 }); chr('t_fura', { x: 800, y: 1700, h: 900, sy: breathe(t + 0.5, 0.5), rot: Math.sin(t * 1.7 + 1) * -0.035 });
  K.batt(t, 0, 285, 640, lerp(k ? 0.13 : 0.55, 0.13, clamp(t / 0.6)), { w: 270, lab: '6時間 × 2週間' }); K.batt(t, 1, 790, 640, 0.13, { w: 270, lab: '徹夜明け' }); $g('eq').style.opacity = 1; $g('eq').style.transform = `translate(-50%,-50%) scale(${1 + 0.12 * Math.abs(Math.sin(t * 5))})`;
};
const sOnaji = [(t, d) => { TW(t, d, 0); hud('毎日6時間睡眠', '2週間後'); return S; }, (t, d) => { TW(t, d, 1); hud('毎日6時間睡眠', '2週間後'); top(t, '頭の状態は', '徹夜明けと同じ', RED, 0.1); return S; }];
const sKizu = two((t, d) => { shot('kai', t, d, 1.0, 1.08); chr('m_heiki', { x: 540, y: 1760, h: 1000, sy: breathe(t) }); K.batt(t, 0, 540, 600, 0.13, { w: 300 }); bub('hei', 760, 830, t, 0.25); if (t > d * 0.45) top(t, '本人は', '気づいていない', RED, d * 0.47); return S; });
const sHito = two((t, d) => { DIM(); K.grid(t, 48, GOLD, '21〜38歳の 48人', { total: 48, per: 8 }); hud(KEN, '2003年'); return S; });
const KU = [['8時間', 0.95, GREEN, '8時間'], ['6時間', 0.71, GOLD, '6時間'], ['4時間', 0.475, RED, '4時間']].map(r => ['の組', ...r.slice(1)]);
const sKumi = two((t, d) => { DIM(); K.cols(t, KU); hud(KEN, '寝る時間'); if (t > d * 0.55) top(t, 'この生活を', '14日間', GOLD, d * 0.57); return S; });
// 折れ線（形だけ）。n＝見せる線の数、u＝今の線の伸び
function sen(n, u) {
  const X = i => 80 + i * 60, L = [[GREEN, '8時間', i => 150 + Math.sin(i * 1.3) * 6], [GOLD, '6時間', i => 150 + i * 17 + Math.sin(i * 1.9) * 7], [RED, '4時間', i => 150 + i * 28 + Math.sin(i * 1.6) * 8]];
  let o = '<line x1="60" y1="590" x2="900" y2="590" stroke="rgba(255,255,255,.55)" stroke-width="4"/><text x="80" y="640" font-size="36" text-anchor="middle">1日目</text><text x="860" y="640" font-size="36" text-anchor="middle">14日目</text><text x="150" y="40" font-size="38" text-anchor="middle">反応の速さ</text>';
  L.slice(0, n).forEach(([c, l, f], k) => { const m = (k === n - 1 ? clamp(u) : 1) * 13; let p = `M${X(0)},${f(0)}`; for (let i = 1; i <= 13; i++) { if (m >= i) p += `L${X(i)},${f(i)}`; else if (m > i - 1) { const q = m - i + 1; p += `L${lerp(X(i - 1), X(i), q)},${lerp(f(i - 1), f(i), q)}`; } } const a = Math.min(m, 13); o += `<path d="${p}" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`; if (m > 1) o += `<text x="${Math.max(190, Math.min(X(a), 790))}" y="${f(Math.round(a)) + (k ? 74 : -34)}" font-size="46" text-anchor="middle" style="fill:${c}">${l}</text>`; });
  const e = $g('kline'); e.innerHTML = o; e.style.opacity = 1;
}
const NZ = '線の形は イメージ図';
const s8 = (t, d) => { shot('ken', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.42); sen(1, t / (d * 0.6)); chr('e_osu', { x: 840, y: 1130, h: 470, sy: breathe(t) }); hud('反応のテスト（' + NZ + '）', '14日間'); top(t, '8時間の組', '落ちない', GREEN, 0.5); return S; };
const s6 = two((t, d) => { shot('ken', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.42); sen(2, t / (d * 0.8)); chr(Math.sin(t * 1.8) > 0.2 ? 'm_osu2' : 'm_osu', { x: 250, y: 1130, h: 470, sy: breathe(t, 0.5) }); hud('反応のテスト（' + NZ + '）', '14日間'); top(t, '6時間の組', '毎日 遅くなる', GOLD, d * 0.4); return S; });
const s14 = [(t, d) => { shot('ken', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.42); sen(3, t / (d * 0.6)); hud('反応のテスト（' + NZ + '）', '14日目'); return S; },
  (t, d) => { DIM('kai', 0.3); K.big(t, '2晩の徹夜', 'と 同じ落ち方（最大）', { lab: '6時間以下を 14日間', col: RED, y: 420 }); hud(KEN, '14日目'); return S; }];
const sJiko = two((t, d) => { DIM(); K.bars(t, [['本当の 反応の落ち方', 0.95, RED, '大きく落ちた'], ['眠気の 自己採点', 0.17, BLUE, '少しだけ']], { y: 420, max: 560, old: t > d * 0.5 ? 1 : 0 }); if (t > d * 0.5) K.bars(t - d * 0.5, [['本当の 反応の落ち方', 0.95, RED, '大きく落ちた'], ['眠気の 自己採点', 0.17, BLUE, '少しだけ']], { y: 420, max: 560, old: 1 }); hud('棒の長さは イメージ図', '14日目'); return S; });
const sOre = two((t, d) => { shot('kai', t, d, 1.02, 1.1); chr(Math.sin(t * 19) > 0 ? 'b_mune' : 'b_mune2', { x: 330, y: 1720, h: 980, sy: breathe(t) }); chr('m_think', { x: 810, y: 1740, h: 950, sy: breathe(t + 0.4) }); K.batt(t, 0, 330, 560, 0.1, { w: 230 }); K.batt(t, 1, 800, 590, 0.1, { w: 230 }); bub('ore', 540, 480, t, 0.15, d * 0.52); if (t > d * 0.55) top(t, 'そう言う人ほど', '自分では 分からない', RED, d * 0.57); return S; });
const s36 = two((t, d) => { DIM('heya', 0.3); const v = t < d * 0.6; K.two(t, { l: '男性', v: '36.2%', c: BLUE, s: '6時間未満' }, { l: '女性', v: '38.9%', c: PINK, s: '6時間未満' }, { t0: d * 0.36, t1: d * 0.6, y: 430 }); if (t < d * 0.36) K.big(t, '6時間未満', '日本に どれくらいいる？', { lab: '睡眠', col: GOLD, y: 410 }); hud('厚生労働省 国民健康・栄養調査', '2024年'); return S; });
const sKekka = two((t, d) => { TW(t, d, 1); hud('毎日6時間睡眠', '2週間後'); top(t, '結果：頭の状態は', '徹夜と同じ', GOLD, d * 0.4); return S; });
const sNibu = [(t, d) => { shot('kai', t, d, 1.0, 1.06); chr('m_heiki', { x: 540, y: 1760, h: 1000, sy: breathe(t) }); K.batt(t, 0, 540, 600, 0.13, { w: 300 }); bub('nare', 760, 830, t, 0.2); return S; }, (t, d) => { shot('kai', t, d, 1.06, 1.12, 0, 0, 0, 0, lerp(1, 0.7, clamp(t))); chr('m_fura2', { x: 540, y: 1760, h: 1000, sy: breathe(t, 0.5), rot: Math.sin(t * 1.7) * 0.03 }); K.batt(t, 0, 540, 600, 0.1, { w: 300 }); top(t, '頭が', '鈍くなっていた', RED, 0.2); return S; }];
const sAsk = (t, d) => { shot('heya', t, d, 1.0, 1.03); chr('p_meza', { ...P, x: 470, sy: breathe(t) }); chr('prop_meza', { x: 215, y: 1240, h: 330 }); K.batt(t, 0, 505, 735, 0.16, { w: 270 }); return S; };

film({
  dir: '../assets/real0872/', bg: ['heya', 'kai', 'ken'],
  sp: ['p_meza', 'p_meza2', 'm_fura', 'm_fura2', 'm_heiki', 'm_osu', 'm_osu2', 'm_think', 't_fura', 'e_osu', 'b_mune', 'b_mune2', 'prop_meza'],
  bubs: { hei: ['ぜんぜん 平気', '#20242c', '#fff'], ore: ['俺は 6時間で平気', '#2a1a00', '#ffd27a'], nare: ['もう 慣れた', '#20242c', '#fff'] },
  css: '#gfx #eq{position:absolute;left:540px;top:640px;color:#fff;font-size:150px;font-weight:900;text-shadow:0 6px 18px rgba(0,0,0,.7);opacity:0}',
  html: '<div id="eq">＝</div>', ids: ['eq'], shot0,
  plan: [
    ['2週間後、頭は', sOnaji[0]],
    ['徹夜明けと同じ状態に<br>なっていた。', sOnaji[1]],
    ['しかも本人は、', sKizu[0]],
    ['そのことに<br>気づいていない。', sKizu[1]],
    ['アメリカの大学が、<br>21〜38歳の48人を', sHito[0]],
    ['集めて試した（2003年）。', sHito[1]],
    ['寝る時間は、8時間・<br>6時間・4時間。', sKumi[0]],
    ['これを14日間。', sKumi[1]],
    ['8時間の組は、2週間ずっと<br>成績が落ちない。', s8],
    ['6時間の組は、', s6[0]],
    ['毎日ちょっとずつ<br>反応が遅くなる。', s6[1]],
    ['14日目。6時間以下の組の<br>落ち方は、', s14[0]],
    ['最大で2晩寝ていない人と<br>同じ。', s14[1]],
    ['なのに、眠気の自己採点は、', sJiko[0]],
    ['少し上がっただけ。', sJiko[1]],
    ['つまり、俺は6時間で平気 と<br>言う人ほど、', sOre[0]],
    ['自分では分からない。', sOre[1]],
    ['日本で睡眠6時間未満の<br>人は、', s36[0]],
    ['男性36.2%、女性38.9%<br>（2024年 国の調査）。', s36[1]],
    ['結果：6時間睡眠は<br>2週間で、', sKekka[0]],
    ['徹夜と同じ頭になっていた。', sKekka[1]],
    ['平気になったんじゃない。', sNibu[0]],
    ['鈍くなっただけだった。', sNibu[1]],
    ['昨日、何時間寝た？', sAsk],
  ],
  narr: { '徹夜明け': 'てつやあけ', '徹夜': 'てつや', '21〜38歳': 'にじゅういっさいから さんじゅうはっさい', '48人': 'よんじゅうはちにん', '8時間': 'はちじかん', '6時間未満': 'ろくじかんみまん', '6時間以下': 'ろくじかんいか', '6時間': 'ろくじかん', '4時間': 'よじかん', '14日間': 'じゅうよっかかん', '14日目': 'じゅうよっかめ', '2週間': 'にしゅうかん', '2晩': 'ふたばん', '自己採点': 'じこさいてん', '俺': 'おれ', '平気': 'へいき', '鈍く': 'にぶく', '昨日': 'きのう', '何時間': 'なんじかん', '組': 'くみ', '遅く': 'おそく' },
  send: '俺は6時間で平気 って言ってる人に、そのまま送って。',
  note: '研究の6時間は、ベッドにいる時間です。落ち方は反応の速さなどのテストの成績で、最大で2晩の徹夜と同じくらいでした。個人差があります。グラフの線と棒の長さは形だけのイメージ図です。眠れない日が続くときは、医師に相談してください。人物は架空です',
  src: 'Van Dongen HPA ほか Sleep 2003;26(2):117-126（48人・14日間）／厚生労働省 令和6年 国民健康・栄養調査',
  meta: {
    id: '0872', v2: true,
    hookLine: '目覚ましを止めた会社員の頭の上で、電池が赤く点滅している。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: '毎日6時間睡眠を、2週間続けたら？',
    titleHtml: '毎日6時間睡眠を、<br>2週間続けたら？',
    mood: 'tension', seed: 872, hits: [0.3, [1, 0.1]], risers: [[11]], impacts: [[1, 0.1], [12, 0.7], [18, 0.4], [20, 0.4]],
    sfx: [[0, 'alarm'], [[0, 0.1], 'whoosh'], [[10, 0], 'meter', 0.5]],
    ask: '昨日、何時間寝た？',
    hashtags: ['もしもラボ', '睡眠', '寝不足', '6時間睡眠', '人体の限界'],
    endStats: [['6時間以下を 14日間', '2晩の徹夜と同じ', '最大'], ['調べた人', '48人', '21〜38歳・2003年'], ['日本の 6時間未満', '男36.2% 女38.9%', '2024年']],
    sources: '出典：Van Dongen ほか Sleep 2003、厚生労働省 令和6年 国民健康・栄養調査<br>※6時間はベッドにいる時間。個人差があります',
  },
});
