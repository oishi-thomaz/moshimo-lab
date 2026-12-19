import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、毎日コーヒーを3杯飲んだら？（台本 S259・リアル版）
// 背景 engine/real/0844/scenes.py（冬の朝の食卓とマグ3つ・給湯室・オフィス）、人物 sprites.py（紺のセーターの会社員・同僚）
// 観察研究なので 観察研究 と出す。カフェインに弱い人・妊娠中の人・寝る前は控える を出す。コーヒーのブランドは出さない

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0';
const DIR = '../assets/real0844/';
const BG = ['mugs0', 'mugs1', 'kyuto', 'office'];
const SP = ['m_stand', 'm_sleepy', 'm_fuu', 'm_sip', 'm_talk', 'm_think', 'm_happy', 'w_talk', 'w_laugh', 'prop_mymug'];
const CAUTION = '観察研究（カフェインに弱い人・妊娠中は控えめに）';

makeGfx({
  bubs: { tototo: ['トトトッ', '#2a1a00', '#ffd27a'], fuu: ['ふーっ', '#fff', '#5a6a8a'], asa: ['朝の1杯', '#2a1a00', '#ffd27a'], hiru: ['昼の1杯', '#2a1a00', '#ffd27a'],
    san: ['3時の1杯', '#2a1a00', '#ffd27a'], hitoyasumi: ['ちょっと休も', '#2a1a00', '#ffd27a'], nani: ['飲むだけで 変わる？', '#fff', '#464c5c'], my: ['マイマグ', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .steam{position:absolute;width:60px;height:180px;margin-left:-30px;opacity:0;pointer-events:none}
#gfx .steam i{position:absolute;left:20px;bottom:0;width:22px;height:120px;border-radius:12px;background:linear-gradient(to top,rgba(255,255,255,.75),rgba(255,255,255,0));filter:blur(6px)}
#gfx .study{position:absolute;left:50%;top:330px;width:880px;margin-left:-440px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .study b{display:block;font-size:116px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .study span{display:block;font-size:46px;margin-top:10px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .cols{position:absolute;left:60px;right:60px;top:300px;height:660px;opacity:0;display:flex;align-items:flex-end;justify-content:space-between;color:#fff;font-weight:900}
#gfx .cols .c{position:relative;width:220px;height:100%}
#gfx .cols .bar{position:absolute;left:24px;right:24px;bottom:90px;border-radius:18px 18px 0 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .cols .lab{position:absolute;left:-10px;right:-10px;bottom:24px;text-align:center;font-size:36px;white-space:nowrap}
#gfx .cols .val{position:absolute;left:-20px;right:-20px;text-align:center;font-size:50px;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .cups{position:absolute;left:50%;top:-50px;transform:translateX(-50%);font-size:40px;white-space:nowrap}
`,
  html: `${[0, 1, 2].map(i => `<div class="steam" id="st${i}"><i></i><i style="left:2px;height:150px"></i><i style="left:38px;height:100px"></i></div>`).join('')}
<div class="study" id="study"><b id="stB">約9万1,000人</b><span id="stS">40〜69歳を 平均18.7年 追いかけた</span></div>
<div class="cols" id="cols">${['飲まない', '1〜2杯', '3〜4杯', '5杯以上'].map((l, i) => `<div class="c" id="c${i}"><div class="bar"></div><div class="val"></div><div class="lab">${l}</div></div>`).join('')}</div>`,
  ids: ['st0', 'st1', 'st2', 'study', 'cols'],
});
// マグから立つ湯気
const MUGS = [[250, 930], [560, 905], [860, 930]];
function steam(t, k = 1) {
  MUGS.forEach(([x, y], i) => {
    const e = $g('st' + i); e.style.left = x + 'px'; e.style.top = (y - 190) + 'px'; e.style.opacity = k * (0.75 + 0.25 * Math.sin(t * 3 + i));
    [...e.children].forEach((c, j) => { c.style.transform = `translate(${Math.sin(t * 2.2 + i + j * 1.7) * 10}px,${-((t * 30 + j * 40) % 40)}px) scaleY(${0.8 + 0.2 * Math.sin(t * 2 + j)})`; });
  });
}
// 飲まない人＝100 として、亡くなるリスク（下向きに減る）
const RISK = [100, 85, 76, 85];
function cols(t, show, hi) {
  $g('cols').style.opacity = fade(t, 0.05, 99, 0.25);
  for (let i = 0; i < 4; i++) {
    const c = $g('c' + i), on = i === 0 || show.includes(i);
    const k = i === 0 ? 1 : (on ? easeOut(clamp((t - 0.2 - show.indexOf(i) * 0.35) / 0.8)) : 0);
    const v = lerp(100, RISK[i], k), hpx = (v - 50) * 10;
    const bar = c.children[0]; bar.style.height = hpx + 'px';
    bar.style.background = i === 0 ? '#8a90a0' : (hi === i ? GREEN : (on ? '#7fc8a0' : '#5a5e6a'));
    bar.style.opacity = on ? 1 : 0.35;
    c.children[1].style.bottom = (hpx + 100) + 'px';
    c.children[1].textContent = i === 0 ? '基準' : (on && k > 0.95 ? (100 - RISK[i]) + '%低い' : '');
    c.children[1].style.color = hi === i ? GREEN : '#fff';
  }
}

// ---------- 置き場所（食卓の向こうに立つ。食卓より下は隠す） ----------
const TP = 0.3;
const BEHIND = { x: 560, y: 1480, h: 900, clip: 880 };
function shot0(t) {
  swap('mugs0', 'mugs1', t, TP - 0.05, 0.15, 3.0, 1.0, 1.03, 0, 0, 0.05, 0.08);
  steam(t, clamp((t - TP) / 0.3));
  if (t > TP) bub('tototo', 560, 870, t, TP, 2.6);
  el.flash.style.opacity = t > TP && t < TP + 0.06 ? 0.18 : 0;
  return S;
}
function sFuu(t, d) {         // 寝ぼけ顔の会社員が、マグを両手で包んで、ふーっと白い息をつく
  shot('mugs1', t, d, 1.03, 1.08, 0, 0, 0.08, 0.12);
  const t0 = d * 0.5;
  chr(t < t0 ? 'm_sleepy' : 'm_fuu', Object.assign({ sy: breathe(t, 0.6) }, BEHIND));
  steam(t);
  if (t > t0) bub('fuu', 560, 560, t, t0);
  return S;
}
function sDay1(t, d) {        // 1日目。朝の1杯、昼の1杯、3時の1杯
  const k = Math.min(2, Math.floor(t / d * 3));
  if (k === 0) { shot('mugs1', t, d, 1.0, 1.03); chr('m_sip', Object.assign({ sy: breathe(t) }, BEHIND)); steam(t); bub('asa', 560, 560, t, 0.2); }
  else if (k === 1) { shot('office', t, d, 1.0, 1.04); chr('m_sip', { x: 560, y: 1700, h: 860, sy: breathe(t) }); bub('hiru', 560, 760, t, d / 3 + 0.1); }
  else { shot('kyuto', t, d, 1.0, 1.04); chr('m_sip', { x: 540, y: 1760, h: 900, sy: breathe(t) }); bub('san', 540, 760, t, d * 2 / 3 + 0.1); }
  setHud('毎日 コーヒー3杯', '1日目', 1);
  return S;
}
function sWeek1(t, d) {       // 1週間後。3時の1杯が、同僚とのひと休みになる
  shot('kyuto', t, d, 1.0, 1.05);
  chr('m_talk', { x: 330, y: 1760, h: 900, sy: breathe(t) });
  chr(t > d * 0.45 ? 'w_laugh' : 'w_talk', Object.assign({ x: 760, y: 1740, h: 860, sy: breathe(t + 0.4) }, hop(t, d * 0.45, 0.3, 14)));
  bub('hitoyasumi', 760, 780, t, 0.3);
  setHud('毎日 コーヒー3杯', '1週間後', 1);
  return S;
}
function sQ(t, d) {           // でも、コーヒーを飲むだけで、何が変わるのか
  shot('kyuto', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 540, y: 1760, h: 920, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 540, 760, t, 0.3);
  return S;
}
function sStudy(t, d) {
  shot('mugs1', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.32);
  $g('study').style.opacity = fade(t, 0.05, 99, 0.25);
  setHud('観察研究（国立がん研究センターなど）', '2015年', 1);
  return S;
}
const sCols = (show, hi, top) => (t, d) => {
  shot('mugs1', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.32);
  cols(t, show, hi);
  setHud(CAUTION, '2015年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sMonth(t, d) {       // 1か月後。会社員の机に、マイマグが1つふえている。3杯目は夕方まで
  shot('office', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr('prop_mymug', { x: 560, y: 1080, h: 330, ...pop(t, 0.2) > 0 ? { sx: pop(t, 0.2), sy: pop(t, 0.2) } : { op: 0 } });
  bub('my', 560, 830, t, d * 0.3);
  setHud('毎日 コーヒー3杯（3杯目は夕方まで）', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：1日3〜4杯飲む人は、飲まない人より、亡くなるリスクが24%低かった
  shot('mugs1', t, d, 1.0, 1.06, 0, 0, 0.05, 0.08);
  chr('m_happy', Object.assign({ sy: breathe(t) }, BEHIND));
  steam(t);
  setTop('結果：1日3〜4杯で 亡くなるリスク', '24%低い', fade(t, 0.3, d, 0.25), GOLD);
  setHud(CAUTION, '2015年', 1);
  return S;
}
function sTwist(t, d) {       // 体にいい1杯は、我慢じゃなく、ほっとひと息つく時間だった
  shot('mugs1', t, d, 1.03, 1.08, 0, 0, 0.08, 0.12);
  chr(t < d * 0.5 ? 'm_sip' : 'm_fuu', Object.assign({ sy: breathe(t, 0.6) }, BEHIND));
  steam(t);
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('mugs1', t, d, 1.0, 1.03, 0, 0, 0.05, 0.08);
  steam(t);
  return S;
}

const NARR = {
  '寝ぼけ顔': 'ねぼけがお', '会社員': 'かいしゃいん', '両手': 'りょうて', '包んで': 'つつんで', '白い息': 'しろいいき', '1日目': 'いちにちめ', '朝': 'あさ', '1杯': 'いっぱい', '昼': 'ひる', '3時': 'さんじ',
  '1週間後': 'いっしゅうかんご', '同僚': 'どうりょう', 'ひと休み': 'ひとやすみ', '飲む': 'のむ', '何': 'なに', '変わる': 'かわる', '日本': 'にほん', '40〜69歳': 'よんじゅうからろくじゅうきゅうさい',
  '約9万1,000人': 'やくきゅうまんせんにん', '平均18.7年': 'へいきんじゅうはちてんななねん', '追いかけた': 'おいかけた', '研究': 'けんきゅう', '飲まない': 'のまない', '比べて': 'くらべて', '1日1〜2杯': 'いちにちいちからにはい',
  '人': 'ひと', '亡くなる': 'なくなる', '15%': 'じゅうごパーセント', '低かった': 'ひくかった', '1日3〜4杯': 'いちにちさんからよんはい', '24%': 'にじゅうよんパーセント', '5杯以上': 'ごはいいじょう', '差': 'さ',
  '縮んだ': 'ちぢんだ', '1か月後': 'いっかげつご', '机': 'つくえ', '3杯目': 'さんばいめ', '夕方': 'ゆうがた', '結果：': '結果、', '結果': 'けっか', '体': 'からだ', '我慢': 'がまん', '時間': 'じかん', '1日3杯': 'いちにちさんばい', '届いてる': 'とどいてる',
};
const P = planTimes([
  ['寝ぼけ顔の会社員が、<br>マグを両手で包んで、', (t, d) => sFuu(t, 2 * d)],
  ['ふーっと<br>白い息をつく。', (t, d) => sFuu(t + d, 2 * d)],
  ['1日目。朝の1杯、<br>昼の1杯、3時の1杯。', sDay1],
  ['1週間後。3時の1杯が、<br>同僚とのひと休みになる。', sWeek1],
  ['でも、コーヒーを飲むだけで、<br>何が変わるのか。', sQ],
  ['日本で、40〜69歳の<br>約9万1,000人を、', (t, d) => sStudy(t, 2 * d)],
  ['平均18.7年追いかけた<br>研究がある。', (t, d) => sStudy(t + d, 2 * d)],
  ['コーヒーを飲まない人に<br>比べて、', sCols([], null, null)],
  ['1日1〜2杯の人は、亡くなる<br>リスクが15%低かった。', sCols([1], 1, ['1日1〜2杯', '15%低い', GREEN])],
  ['1日3〜4杯の人は、<br>24%低かった。', sCols([1, 2], 2, ['1日3〜4杯', '24%低い', GREEN])],
  ['ただし5杯以上だと、<br>差は15%に縮んだ。', sCols([1, 2, 3], 3, ['5杯以上', '15%に縮んだ', GOLD])],
  ['1か月後。会社員の机に、<br>マイマグが1つふえている。', (t, d) => sMonth(t, 2 * d)],
  ['3杯目は夕方まで。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：1日3〜4杯飲む人は、<br>飲まない人より、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクが<br>24%低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['体にいい1杯は、<br>我慢じゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['ほっとひと息つく<br>時間だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['あなたのコーヒー、<br>1日3杯に届いてる？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0844',
    v2: true,
    hookLine: '冬の朝の台所で、空っぽのマグカップ3つに、湯気の立つコーヒーがトトトッと一斉に注がれる。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、毎日コーヒーを3杯飲んだら？',
    titleHtml: 'もしも1か月、<br>毎日コーヒーを<br>3杯飲んだら？',
    mood: 'calm', seed: 844, hits: [TP, P.at(8, 0.3)], risers: [P.at(4)], impacts: [P.at(8, 0.8), P.at(9, 0.7), P.at(13, 0.3)],
    sfx: [[TP, 'bubble'], [P.at(1, 0.2), 'whoosh'], [P.at(4, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: 'あなたのコーヒー、1日3杯に届いてる？',
    caption: 'もしも1か月、毎日コーヒーを3杯飲んだら？\n\n冬の朝の台所で、空っぽのマグカップ3つに、湯気の立つコーヒーがトトトッと一斉に注がれる。\n寝ぼけ顔の会社員が、マグを両手で包んで、ふーっと白い息をつく。\n1日目。朝の1杯、昼の1杯、3時の1杯。\n1週間後。3時の1杯が、同僚とのひと休みになる。\n\n日本で、40〜69歳の約9万1,000人を、平均18.7年追いかけた研究がある（国立がん研究センターなど 2015年・観察研究）。\nコーヒーを飲まない人に比べて、1日1〜2杯の人は、亡くなるリスクが15%低かった。\n1日3〜4杯の人は、24%低かった。ただし5杯以上だと、差は15%に縮んだ。\n\n結果：1日3〜4杯飲む人は、飲まない人より、亡くなるリスクが24%低かった。\n体にいい1杯は、我慢じゃなく、ほっとひと息つく時間だった。\n\n毎朝コーヒーがないと起きられない同僚に送って。\n\nあなたのコーヒー、1日3杯に届いてる？ コメントで教えて。\n\n※もしもの話です。観察研究で、コーヒーを飲めば長生きするわけではありません。カフェインに弱い人・妊娠中の人・寝る前は控えめにしてください。人物は架空です\n出典：Saito E ほか Am J Clin Nutr 2015;101(5):1029-1037（JPHC Study。がん・脳卒中・心臓病のない40〜69歳 90,914人・平均18.7年追跡。飲まない人に比べ全死亡のハザード比 1〜2杯0.85・3〜4杯0.76・5杯以上0.85）',
    hashtags: ['もしもラボ', 'もしも', 'コーヒー', '健康習慣', '人体の限界'],
    endStats: [['亡くなるリスク', '24%低い', '1日3〜4杯'], ['1日1〜2杯', '15%低い', '飲まない人と比べて'], ['追いかけた人', '約9万1,000人', '日本・平均18.7年']],
    sources: '出典：Saito ほか Am J Clin Nutr 2015（JPHC Study・観察研究）<br>※人物は架空です',
  },
}));
