import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、毎朝 納豆を1パック食べたら？（台本 S234・リアル版）
// 背景 engine/real/0821/scenes.py（冬の朝の食卓・ダイニング・和室の布団・冷蔵庫）、人物と納豆のパック sprites.py

const GOLD = '#ffd27a', GREEN = '#7ff0a0';
const DIR = '../assets/real0821/';
const BG = ['dinT', 'dinM', 'bed', 'fridge'];
const SP = ['k_stand', 'k_bread', 'k_frozen1', 'k_frozen2', 'k_putback', 'k_shut', 'k_eat1', 'k_eat2', 'k_mix1', 'k_mix2', 'k_think', 'k_stretch1', 'k_stretch2',
  'k_happy', 'k_fridge', 'k_nod1', 'k_nod2', 'k_walk1', 'k_walk2', 'k_walk3', 'k_walk4', 'prop_natto0', 'prop_natto1'];

makeGfx({
  bubs: { kusai: ['うっ、におう…', '#fff', '#6a5a3a'], tsuru: ['からし、ネギ、くるくる', '#2a1a00', '#ffd27a'], atsu: ['ごはん、あったかい', '#fff', '#c8642a'],
    honto: ['本当に 変わる？', '#fff', '#464c5c'], mata: ['今日も 1パック', '#2a1a00', '#fff'], shiroi: ['いつもの 白いパック', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .crowd{position:absolute;left:70px;right:70px;top:300px;display:grid;grid-template-columns:repeat(12,1fr);gap:16px 10px;opacity:0}
#gfx .crowd .w{height:84px;position:relative}
#gfx .crowd .w:before{content:"";position:absolute;left:50%;top:0;width:32px;height:32px;margin-left:-16px;border-radius:9px;background:#f1c9a5}
#gfx .crowd .w:after{content:"";position:absolute;left:50%;top:36px;width:46px;height:46px;margin-left:-23px;border-radius:9px;background:var(--c)}
#gfx .bars{position:absolute;left:150px;right:150px;top:330px;height:690px;opacity:0}
#gfx .bars .bar{position:absolute;bottom:90px;width:250px;border-radius:22px 22px 0 0;box-shadow:0 14px 30px rgba(0,0,0,.35)}
#gfx .bars .lab{position:absolute;bottom:0;width:330px;margin-left:-40px;text-align:center;color:#fff;font-size:40px;font-weight:900;line-height:1.15}
#gfx .bars .val{position:absolute;width:330px;margin-left:-40px;text-align:center;color:#fff;font-size:64px;font-weight:900;text-shadow:0 4px 12px rgba(0,0,0,.5)}
#gfx .bigheart{position:absolute;left:50%;top:420px;width:420px;height:420px;margin-left:-210px;opacity:0}
`,
  html: `<div class="crowd" id="crowd"></div>
<div class="bars" id="bars"><div class="bar" id="barA" style="left:20px;background:#8a90a0"></div><div class="bar" id="barB" style="right:20px;background:#5ad08a"></div>
<div class="val" id="valA" style="left:20px"></div><div class="val" id="valB" style="right:-20px"></div>
<div class="lab" style="left:20px">いちばん<br>少ない人</div><div class="lab" style="right:-20px">いちばん<br>多い人</div></div>
<svg class="bigheart" id="bigheart" viewBox="0 0 100 100"><path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 20 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88Z" fill="#ff5a6e"/><path d="M14 46 H34 L40 34 L48 60 L56 40 L62 46 H86" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/></svg>`,
  ids: ['crowd', 'bars', 'bigheart'],
});
const CROWD = []; for (let i = 0; i < 72; i++) { const d = document.createElement('div'); d.className = 'w'; d.style.setProperty('--c', ['#6a8fd0', '#c88a5a', '#7ab07a', '#f0a0b0', '#9a9aa8'][i % 5]); $g('crowd').appendChild(d); CROWD.push(d); }

// ---------- 置き場所 ----------
const TP = 0.35;                                  // 0.35秒でパックがパカッと開く
const T_CLIP = 1172, M_CLIP = 1075;               // 食卓の奥の線（座った人の腰から下を隠す）
const seatT = (n, t, o = {}) => chr(n, Object.assign({ x: 560, y: 1690, h: 900, clip: T_CLIP, sy: breathe(t) }, o));
const seatM = (n, t, o = {}) => chr(n, Object.assign({ x: 540, y: 1480, h: 720, clip: M_CLIP, sy: breathe(t) }, o));
function natto(t, k, o = {}) {   // ごはん（白い茶わん）の上のパック。k＝0 閉じている／1 開いている
  const p = k ? pop(t, TP, 0.3) : 1;
  chr(k ? 'prop_natto1' : 'prop_natto0', Object.assign({ x: 462, y: 1226, h: 230, sx: 0.85 + 0.15 * p, sy: 0.85 + 0.15 * p }, o));
}

function shot0(t) {
  shot('dinT', t, 3.2, 1.1, 1.12, 0, 0, 1, 1);
  const open = t >= TP;
  seatT(open ? 'k_frozen1' : 'k_bread', t, open ? hop(t, TP, 0.3, 30) : {});
  natto(t, open);
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.25 : 0;
  return S;
}
function sTomaru(t, d) {  // 菓子パンをかじりかけた会社員の手が止まる。パンがすっと皿に戻る
  shot('dinT', t, d, 1.03, 1.08, 0, 0, 0.05, 0.1);
  const back = t > d * 0.5;
  seatT(back ? 'k_putback' : frames(t, ['k_frozen1', 'k_frozen2'], 0.5), t, back ? {} : { sx: 1 + 0.004 * Math.sin(t * 40) });
  natto(t + 5, 1);
  return S;
}
function sDay1(t, d) {    // 1日目。においが気になって、ひと口目は目をつぶる
  shot('dinT', t, d, 1.0, 1.05, 0, 0.1, 0, 0.05);
  seatT(t > d * 0.45 ? 'k_shut' : 'k_mix1', t);
  if (t < d * 0.45) natto(t + 5, 1);
  bub('kusai', 760, 740, t, 0.3, d * 0.45);
  setHud('毎朝 納豆1パック', '1日目', 1);
  return S;
}
function sWeek1(t, d) {   // 1週間後。からしとネギを入れる手つきが、慣れてくる
  shot('dinM', t, d, 1.02, 1.08, 0, 0, 0, 0.1);
  seatM(frames(t, ['k_mix1', 'k_mix2'], 0.16), t);
  bub('tsuru', 560, 690, t, 0.5);
  setHud('毎朝 納豆1パック', '1週間後', 1);
  return S;
}
function sWeek2(t, d) {   // 2週間後。寒い朝でも、あったかいごはんが楽しみで布団から出られる
  if (t < d * 0.55) {
    shot('bed', t, d * 0.55, 1.0, 1.05, 0, 0, 0, 0.05);
    chr(t < d * 0.25 ? 'k_stretch1' : 'k_stretch2', Object.assign({ x: 250, y: 1500, h: 1000 }, hop(t, d * 0.25, 0.4, 40)));
  } else {
    const u = t - d * 0.55;
    shot('dinT', u, d * 0.45, 1.0, 1.04);
    seatT(frames(u, ['k_eat1', 'k_eat2'], 0.22), u); natto(5, 1);
    bub('atsu', 760, 740, u, 0.2);
  }
  setHud('毎朝 納豆1パック', '2週間後', 1);
  return S;
}
function sHonto(t, d) {   // でも、納豆で、本当に何かが変わるのか
  shot('dinM', t, d, 1.0, 1.06, 0, 0.2, 0, 0.05);
  chr('k_think', { x: 860, y: 1450, h: 760, sy: breathe(t) });
  bub('honto', 860, 680, t, 0.4);
  return S;
}
function sStudy(t, d) {   // 日本の45〜74歳、約9万3,000人を、約15年追いかけた研究がある
  shot('dinM', t, d, 1.06, 1.08, 0, 0, 0, 0, 0.3);
  $g('crowd').style.opacity = 1;
  CROWD.forEach((e, i) => { e.style.opacity = t > 0.15 + i * 0.025 ? 1 : 0; });
  setTop('日本の45〜74歳を 約15年', '約' + (9.3 * easeOut(clamp((t - 0.3) / 1.6))).toFixed(1) + '万人', fade(t, 0.3, d, 0.25), GOLD);
  setHud('国立がん研究センターなど', '観察研究', 1);
  return S;
}
function bars(t, d, showB) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  const kA = easeOut(clamp((t - 0.2) / 0.8)), kB = showB ? easeOut(clamp((t - showB) / 0.9)) : 0;
  const H = 520;
  $g('barA').style.height = (H * kA) + 'px'; $g('barB').style.height = (H * 0.9 * kB) + 'px';
  $g('valA').style.bottom = (90 + H * kA + 10) + 'px'; $g('valB').style.bottom = (90 + H * 0.9 * kB + 10) + 'px';
  $g('valA').textContent = kA > 0.05 ? '1' : ''; $g('valB').textContent = kB > 0.05 ? '約0.9' : '';
  $g('valB').style.opacity = kB;
}
function sRisk(t, d) {    // 納豆やみそ（発酵した大豆）をいちばん多く食べていた人は ／ いちばん少ない人より、亡くなるリスクが約1割低かった
  shot('dinM', 0, 1, 1.08, 1.08, 0, 0, 0, 0, 0.3);
  bars(t, d, d * 0.45);
  setHud('亡くなるリスク（いちばん少ない人＝1）', '観察研究', 1);
  if (t > d * 0.5) setTop('発酵した大豆をいちばん多く食べた人', '約1割 低い', fade(t, d * 0.5, d, 0.25), GREEN);
  return S;
}
function sHeart(t, d) {   // 納豆を食べる人は、心臓や血管の病気で亡くなるリスクも低かった
  shot('dinM', 0, 1, 1.08, 1.08, 0, 0, 0, 0, 0.3);
  const e = $g('bigheart'); e.style.opacity = fade(t, 0.1, 99, 0.25); e.style.transform = `scale(${0.7 + 0.3 * pop(t, 0.1, 0.4) + 0.04 * Math.sin(t * 7)})`;
  setHud('納豆を食べる人', '心臓や血管の病気', 1);
  return S;
}
function sFridge(t, d) {  // 1か月後。会社員の冷蔵庫に、3パック入りが2つ並ぶ
  shot('fridge', t, d, 1.0, 1.07, 0, 0, 0, 0.1);
  chr('k_fridge', { x: 170, y: 2050, h: 1400, sy: breathe(t) });
  bub('mata', 620, 560, t, d * 0.4);
  setHud('毎朝 納豆1パック', '1か月後', 1);
  return S;
}
function sKekka(t, d) {   // 結果：発酵した大豆をよく食べる人は、亡くなるリスクが約1割低かった
  shot('dinT', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  seatT(t < d * 0.5 ? frames(t, ['k_eat1', 'k_eat2'], 0.25) : 'k_happy', t);
  natto(5, 1);
  hearts(t, clamp((t - d * 0.5) / 0.6) * 0.8, 560, 760);
  setTop('結果：発酵した大豆をよく食べる人の 亡くなるリスク', '約1割 低い', fade(t, 0.3, d, 0.25), GOLD);
  setHud('観察研究', 'BMJ 2020', 1);
  return S;
}
function sShiroi(t, d) {  // 長生きの近道は、高いサプリじゃなく、冷蔵庫の奥の、いつもの白いパックだった
  shot('fridge', t, d, 1.07, 1.14, 0, 0, 0.1, 0.25);
  chr('k_fridge', { x: 170, y: 2050, h: 1400, sy: breathe(t) });
  if (t > d * 0.45) bub('shiroi', 560, 900, t, d * 0.45);
  return S;
}
function sAsk(t, d) { shot('dinT', t, d, 1.0, 1.02); seatT(frames(t, ['k_frozen1', 'k_frozen2'], 0.5), t); natto(5, 1); return S; }

const NARR = {
  '菓子パン': 'かしパン', '会社員': 'かいしゃいん', '手': 'て', '止まる': 'とまる', '皿': 'さら', '戻る': 'もどる', '1日目': 'いちにちめ', '気になって': 'きになって', 'ひと口目': 'ひとくちめ', '目': 'め',
  '1週間後': 'いっしゅうかんご', '入れる': 'いれる', '手つき': 'てつき', '慣れてくる': 'なれてくる', '2週間後': 'にしゅうかんご', '寒い': 'さむい', '朝': 'あさ', '楽しみ': 'たのしみ', '布団': 'ふとん', '出られる': 'でられる',
  '納豆': 'なっとう', '本当に': 'ほんとうに', '何か': 'なにか', '変わる': 'かわる', '日本': 'にほん', '45〜74歳': 'よんじゅうごから、ななじゅうよんさい', '約9万3,000人': 'やく、きゅうまんさんぜんにん', '約15年': 'やく、じゅうごねん',
  '追いかけた': 'おいかけた', '研究': 'けんきゅう', '多く': 'おおく', '食べていた': 'たべていた', '人': 'ひと', '少ない': 'すくない', '亡くなる': 'なくなる', '約1割': 'やく、いちわり', '低かった': 'ひくかった',
  '食べる': 'たべる', '心臓': 'しんぞう', '血管': 'けっかん', '病気': 'びょうき', '1か月後': 'いっかげつご', '冷蔵庫': 'れいぞうこ', '3パック入り': 'さんパックいり', '2つ': 'ふたつ', '並ぶ': 'ならぶ',
  '結果：': '結果、', '結果': 'けっか', '発酵した': 'はっこうした', '大豆': 'だいず', '長生き': 'ながいき', '近道': 'ちかみち', '高い': 'たかい', '奥': 'おく', '白い': 'しろい', '毎日': 'まいにち', '派': 'は',
};
const P = planTimes([
  ['菓子パンをかじりかけた<br>会社員の手が止まる。', (t, d) => sTomaru(t, 2 * d)],
  ['パンがすっと皿に戻る。', (t, d) => sTomaru(t + d, 2 * d)],
  ['1日目。においが気になって、<br>ひと口目は目をつぶる。', sDay1],
  ['1週間後。からしとネギを<br>入れる手つきが、慣れてくる。', sWeek1],
  ['2週間後。寒い朝でも、<br>あったかいごはんが楽しみで', (t, d) => sWeek2(t, 2 * d)],
  ['布団から出られる。', (t, d) => sWeek2(t + d, 2 * d)],
  ['でも、納豆で、本当に<br>何かが変わるのか。', sHonto],
  ['日本の45〜74歳、<br>約9万3,000人を、', (t, d) => sStudy(t, 2 * d)],
  ['約15年追いかけた<br>研究がある。', (t, d) => sStudy(t + d, 2 * d)],
  ['納豆やみそ（発酵した大豆）を<br>いちばん多く食べていた人は、', (t, d) => sRisk(t, 2 * d)],
  ['いちばん少ない人より、<br>亡くなるリスクが約1割低かった。', (t, d) => sRisk(t + d, 2 * d)],
  ['納豆を食べる人は、<br>心臓や血管の病気で', (t, d) => sHeart(t, 2 * d)],
  ['亡くなるリスクも<br>低かった。', (t, d) => sHeart(t + d, 2 * d)],
  ['1か月後。会社員の冷蔵庫に、<br>3パック入りが2つ並ぶ。', sFridge],
  ['結果：発酵した大豆を<br>よく食べる人は、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクが<br>約1割低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['長生きの近道は、<br>高いサプリじゃなく、', (t, d) => sShiroi(t, 2 * d)],
  ['冷蔵庫の奥の、<br>いつもの白いパックだった。', (t, d) => sShiroi(t + d, 2 * d)],
  ['納豆、毎日食べる派？<br>食べない派？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0821',
    v2: true,
    hookLine: '冬の朝、湯気の立つごはんの上で、納豆のパックがパカッと開く。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎朝 納豆を1パック食べたら？',
    titleHtml: 'もしも1か月、<br>毎朝 納豆を<br>1パック<br>食べたら？',
    mood: 'hopeful', seed: 821, hits: [TP, P.at(10, 0.3)], risers: [P.at(6)], impacts: [P.at(10, 0.6), P.at(15, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(2, 0.4), 'buzz'], [P.at(6, 0.3), 'meter', 0.3], [P.at(13, 0.3), 'bubble']],
    narr: NARR,
    ask: '納豆、毎日食べる派？ 食べない派？',
    caption: 'もしも1か月、毎朝 納豆を1パック食べたら？\n\n冬の朝、湯気の立つごはんの上で、納豆のパックがパカッと開く。\n1日目。においが気になって、ひと口目は目をつぶる。\n1週間後。からしとネギを入れる手つきが、慣れてくる。\n2週間後。寒い朝でも、あったかいごはんが楽しみで布団から出られる。\n\n日本の45〜74歳、約9万3,000人を約15年追いかけた研究がある。\n納豆やみそ（発酵した大豆）をいちばん多く食べていた人は、いちばん少ない人より、亡くなるリスクが約1割低かった。\n納豆を食べる人は、心臓や血管の病気で亡くなるリスクも低かった。\n\n結果：発酵した大豆をよく食べる人は、亡くなるリスクが約1割低かった。\n長生きの近道は、高いサプリじゃなく、冷蔵庫の奥の、いつもの白いパックだった。\n\n納豆ぎらいの家族、朝ごはんを抜く同僚に送って。これなら続く。\n\n納豆、毎日食べる派？ 食べない派？ コメントで教えて。\n\n※観察研究です（納豆だけで1割下がる、という意味ではありません）。大豆アレルギーの人は食べないで。\n出典：Katagiri R ほか BMJ 2020;368:m34（国立がん研究センターなどの多目的コホート研究 JPHC。45〜74歳 92,915人・平均14.8年。発酵性大豆食品の摂取が最も多い群は最も少ない群より全死亡のリスク 男0.90・女0.89）\n※人物・商品は架空です',
    hashtags: ['もしもラボ', 'もしも', '納豆', '朝ごはん', '人体の限界'],
    endStats: [['追いかけた人数', '約9万3,000人', '日本の45〜74歳・約15年'], ['発酵した大豆をいちばん多く食べた人', '約1割 低い', '亡くなるリスク（観察研究）'], ['納豆を食べる人', '心臓・血管も', 'リスクが低かった']],
    sources: '出典：Katagiri R ほか BMJ 2020（JPHC研究）<br>（観察研究）<br>※人物・商品は架空です',
  },
}));
