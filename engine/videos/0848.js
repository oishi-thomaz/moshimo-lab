import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, shake, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の冬のボーナスが、一斉に消えたら？（台本 S264・リアル版）
// 背景 engine/real/0848/scenes.py（12月のオフィス・リビング・忘年会の座敷・夜の帰り道）、人物 sprites.py（グレーのスーツの会社員・同僚・課長）とテレビ
// 人は叩かない（叩くのは ボーナスは出て当たり前 の空気）。会社名・テレビのメーカーは出さない。数字は 支給した事業所の平均（5人以上）

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0', BLUE = '#9cc8ff';
const DIR = '../assets/real0848/';
const BG = ['office', 'living', 'party', 'town'];
const SP = ['m_stand', 'm_env', 'm_crush', 'm_tag', 'm_think', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 'm_mug', 'm_sigh', 'f_sigh', 'o_sigh', 'f_mug', 'prop_tv'];
const SRC = '毎月勤労統計';

makeGfx({
  bubs: { kusha: ['くしゃっ', '#fff', '#c84a4a'], ate: ['ボーナス払い… あてなし', '#fff', '#c84a4a'], niji: ['2次会は… なし', '#fff', '#3a4a6a'], nani: ['冬のボーナスって いくら？', '#fff', '#464c5c'],
    itsumo: ['いつもどおり', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .env{position:absolute;left:300px;top:790px;width:400px;height:236px;margin-left:-200px;border-radius:14px;background:#f6f2e4;box-shadow:0 20px 44px rgba(0,0,0,.45);opacity:0;overflow:hidden;transform-origin:50% 60%}
#gfx .env:before{content:"";position:absolute;left:0;right:0;top:0;height:120px;background:#ebe4cc;clip-path:polygon(0 0,100% 0,50% 100%)}
#gfx .env b{position:absolute;left:50%;top:110px;width:200px;margin-left:-100px;padding:6px 0;border:5px solid #c84a4a;border-radius:10px;text-align:center;font:900 52px/1.1 "Noto Sans CJK JP",sans-serif;color:#c84a4a}
#gfx .tag{position:absolute;left:50%;top:1000px;width:330px;margin-left:-165px;padding:14px 0;border-radius:12px;background:#ffd84a;text-align:center;font:900 40px/1.2 "Noto Sans CJK JP",sans-serif;color:#2a1a00;box-shadow:0 10px 24px rgba(0,0,0,.3);opacity:0}
#gfx .big{position:absolute;left:50%;top:360px;width:960px;margin-left:-480px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .big b{display:block;font-size:124px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .big span{display:block;font-size:46px;margin-top:12px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars{position:absolute;left:80px;right:80px;top:330px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:150px;margin-bottom:24px}
#gfx .bars .lab{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:60px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:62px;font-size:58px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .grid{position:absolute;left:50%;top:300px;width:620px;margin-left:-310px;opacity:0}
#gfx .grid .g{display:grid;grid-template-columns:repeat(10,1fr);gap:8px}
#gfx .grid .g i{display:block;height:54px;border-radius:8px 8px 4px 4px;background:#5a5e6a}
#gfx .grid .lg{margin-top:18px;text-align:center;color:#fff;font-size:38px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
`,
  html: `<div class="env" id="env"><b>賞与</b></div>
<div class="tag" id="tag">ボーナス払い</div>
<div class="big" id="big"><b id="bigB"></b><span id="bigS"></span></div>
<div class="bars" id="bars">${[0, 1].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>
<div class="grid" id="grid"><div class="g" id="gg">${'<i></i>'.repeat(100)}</div><div class="lg" id="glg">100の事業所なら</div></div>`,
  ids: ['env', 'tag', 'big', 'bars', 'grid'],
});
// ボーナスの封筒が ペラッと空っぽになって くしゃっとつぶれる（t0 からつぶれる）
function env(t, t0, op = 1) {
  const e = $g('env'); e.style.opacity = op;
  const u = clamp((t - t0) / 0.3);
  const s = lerp(1, 0.42, easeOut(u));
  e.style.transform = `scale(${s},${lerp(1, 0.32, easeOut(u))}) rotate(${u * -14}deg)`;
  e.style.filter = `grayscale(${u}) brightness(${1 - 0.25 * u})`;
  e.style.borderRadius = lerp(14, 60, u) + 'px';
}
function big(t, b, s) { $g('big').style.opacity = fade(t, 0.05, 99, 0.25); $g('bigB').textContent = b; $g('bigS').textContent = s; }
function bars(t, rows) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  rows.forEach(([lab, v, col, txt], i) => {
    const r = $g('r' + i); r.style.display = 'block';
    const u = easeOut(clamp((t - 0.15 - i * 0.35) / 0.8));
    const w = 20 + v / 100 * 540 * u;
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    r.children[2].style.left = Math.min(w + 16, 680) + 'px'; r.children[2].textContent = u > 0.95 ? txt : '';
  });
}
function grid(t, k) {
  $g('grid').style.opacity = fade(t, 0.05, 99, 0.25);
  const c = $g('gg').children, n = Math.round(76.5 * clamp((t - 0.2) / 0.8));
  for (let i = 0; i < 100; i++) c[i].style.background = i < n ? GOLD : (k && i >= 77 ? RED : '#5a5e6a');
  $g('glg').innerHTML = k ? `<span style="color:${GOLD}">出した 76.5%</span>　<span style="color:${RED}">出なかった 約4社に1社</span>` : `<span style="color:${GOLD}">冬のボーナスを出した 76.5%</span>`;
}

// ---------- 置き場所 ----------
const TP = 0.3;
const MAN = { x: 720, y: 1760, h: 900 };
function shot0(t) {
  shot('office', t, 3.0, 1.0, 1.03, 0, 0, 0.05, 0.08);
  chr(t < TP ? 'm_env' : 'm_crush', Object.assign({ sy: breathe(t) }, MAN, t > TP ? { x: MAN.x + shake(t, 4) * clamp(1 - (t - TP)) } : {}));
  env(t, TP);
  if (t > TP + 0.2) bub('kusha', 300, 1110, t, TP + 0.2, 2.6);
  return S;
}
function sTv(t, d) {          // ボーナス払いで買う予定だったテレビの前で、会社員が値札を持ったまま固まる
  shot('living', t, d, 1.0, 1.05);
  chr('prop_tv', { x: 380, y: 1300, h: 700 });
  chr('m_tag', Object.assign({ sy: 1 }, { x: 760, y: 1760, h: 900 }));
  const e = $g('tag'); e.style.opacity = 1; e.style.left = '760px'; e.style.top = '1050px'; e.style.transform = `translateX(-50%) rotate(${-4 + Math.sin(t * 2) * 2}deg)`; e.style.marginLeft = 0;
  return S;
}
function sDay1(t, d) {        // 1日目。12月のボーナス払いの予定が、全部あてなしになる
  shot('living', t, d, 1.03, 1.07, 0.2, 0.3, 0, 0.05);
  chr('m_sigh', { x: 600, y: 1760, h: 900, sy: breathe(t, 0.5) });
  bub('ate', 600, 780, t, d * 0.25);
  setHud('日本中の冬のボーナスが消えて', '1日目', 1);
  return S;
}
function sWeek1(t, d) {       // 1週間後。忘年会の2次会が、日本中から消える
  const t0 = d * 0.45;
  if (t < t0) {
    shot('party', t, d, 1.0, 1.05);
    chr('f_sigh', { x: 230, y: 1440, h: 720, clip: 1035 }); chr('m_sigh', { x: 540, y: 1430, h: 720, clip: 1035 }); chr('o_sigh', { x: 850, y: 1440, h: 720, clip: 1035 });
  } else {
    shot('town', t, d, 1.0, 1.05);
    const k = clamp((t - t0) / (d - t0));
    chr(frames(t, ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4'], 0.16), { x: lerp(300, 700, k), y: 1780, h: 900, lift: bob(t, 3, 6), dark: 0.75 });
    bub('niji', lerp(300, 700, k), 820, t, t0 + 0.2);
  }
  setHud('日本中の冬のボーナスが消えて', '1週間後', 1);
  return S;
}
function sQ(t, d) {           // でも、日本の冬のボーナスは、いくら出ていたのか
  shot('office', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 540, y: 1760, h: 920, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 540, 760, t, 0.3);
  return S;
}
const DIM = () => shot('office', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const sBig = (b, s, top) => (t, d) => {
  DIM(); big(t, b, s); setHud(SRC + '（出した事業所の平均）', '2025年冬', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
const EG = ['電気・ガスの会社', 94.1438, GOLD, '94万1,438円'], FD = ['飲食店など', 9.0551, RED, '9万551円'];
const sBars = (rows, top) => (t, d) => {
  DIM(); bars(t, rows); setHud(SRC + '（出した事業所の平均）', '2025年冬', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.6, d, 0.25), top[2]);
  return S;
};
const sGrid = (k, top) => (t, d) => {
  DIM(); grid(t, k); setHud('ボーナスを出した事業所の割合', '2025年冬', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.6, d, 0.25), top[2]);
  return S;
};
function sMonth(t, d) {       // 1か月後。ボーナスがなかった人だけ、いつもどおりの1月を過ごしている
  shot('office', t, d, 1.0, 1.05);
  chr('f_mug', { x: 330, y: 1740, h: 880, sy: breathe(t) });
  chr('m_mug', { x: 760, y: 1760, h: 900, sy: breathe(t + 0.5) });
  bub('itsumo', 330, 780, t, d * 0.3);
  setHud('日本中の冬のボーナスが消えて', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：冬のボーナスが消えても、約4社に1社は、もともと何も変わらなかった
  shot('office', t, d, 1.0, 1.05, 0, 0, 0.05, 0.08);
  chr('f_mug', { x: 330, y: 1740, h: 880, sy: breathe(t) });
  chr('m_mug', { x: 760, y: 1760, h: 900, sy: breathe(t + 0.5) });
  setTop('結果：もともと何も変わらなかった', '約4社に1社', fade(t, 0.3, d, 0.25), GOLD);
  setHud('100−76.5＝23.5%（2025年冬）', '単純計算', 1);
  return S;
}
function sTwist(t, d) {       // ボーナスは日本中の当たり前じゃなく、出る会社だけのごほうびだった
  shot('office', t, d, 1.02, 1.06, 0, 0, 0.05, 0.08);
  chr('m_env', Object.assign({ sy: breathe(t) }, MAN));
  env(t, 99, fade(t, 0.2, 99, 0.3));
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('office', t, d, 1.0, 1.03, 0, 0, 0.05, 0.08);
  chr('m_crush', MAN);
  env(t, -1);
  return S;
}

const NARR = {
  '払い': 'ばらい', '買う': 'かう', '予定': 'よてい', '前': 'まえ', '会社員': 'かいしゃいん', '値札': 'ねふだ', '持った': 'もった', '固まる': 'かたまる', '1日目': 'いちにちめ', '12月': 'じゅうにがつ',
  '全部': 'ぜんぶ', '1週間後': 'いっしゅうかんご', '忘年会': 'ぼうねんかい', '2次会': 'にじかい', '日本中': 'にほんじゅう', '消える': 'きえる', '日本': 'にほん', '冬': 'ふゆ', '出て': 'でて',
  '2025年': 'にせんにじゅうごねん', '1人平均': 'ひとりへいきん', '42万4,889円': 'よんじゅうにまんよんせんはっぴゃくはちじゅうきゅうえん', '前の年': 'まえのとし', '2.8%': 'にてんはちパーセント',
  '電気・ガス': 'でんき、ガス', '会社': 'かいしゃ', '94万1,438円': 'きゅうじゅうよんまんせんよんひゃくさんじゅうはちえん', '飲食店': 'いんしょくてん', '9万551円': 'きゅうまんごひゃくごじゅういちえん',
  '約10倍': 'やくじゅうばい', '差': 'さ', '出した': 'だした', '76.5%': 'ななじゅうろくてんごパーセント', '約4社に1社': 'やくよんしゃにいっしゃ', '最初': 'さいしょ', '1か月後': 'いっかげつご', '人': 'ひと',
  '1月': 'いちがつ', '過ごして': 'すごして', '結果：': '結果、', '結果': 'けっか', '何も': 'なにも', '変わらなかった': 'かわらなかった', '当たり前': 'あたりまえ', '出る': 'でる', '今年': 'ことし', '出た': 'でた', '出なかった': 'でなかった',
};
const P = planTimes([
  ['ボーナス払いで買う予定だった<br>テレビの前で、', (t, d) => sTv(t, 2 * d)],
  ['会社員が値札を<br>持ったまま固まる。', (t, d) => sTv(t + d, 2 * d)],
  ['1日目。12月のボーナス払いの<br>予定が、全部あてなしになる。', sDay1],
  ['1週間後。忘年会の2次会が、<br>日本中から消える。', sWeek1],
  ['でも、日本の冬のボーナスは、<br>いくら出ていたのか。', sQ],
  ['2025年の冬のボーナスは、<br>1人平均 42万4,889円', (t, d) => sBig('42万4,889円', '冬のボーナス 1人平均', null)(t, 2 * d)],
  ['（毎月勤労統計 ボーナスを<br>出した会社の平均）。', (t, d) => sBig('42万4,889円', '冬のボーナス 1人平均', null)(t + d, 2 * d)],
  ['前の年より、2.8%ふえた。', sBig('42万4,889円', '前の年より 2.8%ふえた', ['前の年より', '2.8%ふえた', GREEN])],
  ['電気・ガスの会社は94万1,438円。', (t, d) => sBars([EG, FD], null)(t, 2 * d)],
  ['飲食店などは9万551円。<br>約10倍の差（単純計算）。', (t, d) => sBars([EG, FD], ['94万1,438÷9万551', '約10倍の差', GOLD])(t + d, 2 * d)],
  ['そもそも、冬のボーナスを<br>出した会社は、76.5%。', sGrid(0, ['冬のボーナスを出した', '76.5%', GOLD])],
  ['約4社に1社は、最初から<br>ボーナスがなかった（単純計算）。', sGrid(1, ['最初からボーナスなし', '約4社に1社', RED])],
  ['1か月後。ボーナスが<br>なかった人だけ、', (t, d) => sMonth(t, 2 * d)],
  ['いつもどおりの<br>1月を過ごしている。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：冬のボーナスが消えても、', (t, d) => sKekka(t, 2 * d)],
  ['約4社に1社は、もともと<br>何も変わらなかった。', (t, d) => sKekka(t + d, 2 * d)],
  ['ボーナスは日本中の<br>当たり前じゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['出る会社だけの<br>ごほうびだった。', (t, d) => sTwist(t + d, 2 * d)],
  ['今年の冬のボーナス、<br>出た？ 出なかった？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0848',
    v2: true,
    hookLine: '12月の給料日、会社員の手の中のボーナスの封筒が、ペラッと空っぽになって、くしゃっとつぶれる。',
    series: 'お金のもしも',
    hookType: 'H2',
    cat: 'お金・経済',
    title: 'もしも日本中の冬のボーナスが、一斉に消えたら？',
    titleHtml: 'もしも日本中の<br>冬のボーナスが、<br>一斉に消えたら？',
    mood: 'tension', seed: 848, hits: [TP, P.at(5, 0.3)], risers: [P.at(4)], impacts: [P.at(5, 0.6), P.at(9, 0.6), P.at(10, 0.5), P.at(11, 0.5), P.at(15, 0.3)],
    sfx: [[TP, 'poof'], [P.at(1, 0.3), 'alarm'], [P.at(4, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '今年の冬のボーナス、出た？ 出なかった？',
    caption: 'もしも日本中の冬のボーナスが、一斉に消えたら？\n\n12月の給料日、会社員の手の中のボーナスの封筒が、ペラッと空っぽになって、くしゃっとつぶれる。\nボーナス払いで買う予定だったテレビの前で、会社員が値札を持ったまま固まる。\n1日目。12月のボーナス払いの予定が、全部あてなしになる。\n1週間後。忘年会の2次会が、日本中から消える。\n\n2025年の冬のボーナスは、1人平均 42万4,889円（毎月勤労統計 ボーナスを出した会社の平均）。前の年より、2.8%ふえた。\n電気・ガスの会社は94万1,438円。飲食店などは9万551円。約10倍の差（単純計算）。\nそもそも、冬のボーナスを出した会社は、76.5%。約4社に1社は、最初からボーナスがなかった（単純計算）。\n\n結果：冬のボーナスが消えても、約4社に1社は、もともと何も変わらなかった。\nボーナスは日本中の当たり前じゃなく、出る会社だけのごほうびだった。\n\nボーナス払いを当てにしてる家族に送って。\n\n今年の冬のボーナス、出た？ 出なかった？ コメントで教えて。\n\n※もしもの話です。金額はボーナスを出した事業所（5人以上）で働く人の平均で、2026年冬の数字はまだ出ていないため2025年です。約10倍は 941,438÷90,551、約4社に1社は 100−76.5 の単純計算です。人物は架空です\n出典：厚生労働省 毎月勤労統計調査 令和8年2月分結果速報 特別集計 2025（令和7）年年末賞与（事業所規模5人以上。支給事業所における労働者一人平均賞与額424,889円・前年比2.8%増、電気・ガス業941,438円、飲食サービス業等90,551円、支給事業所数割合76.5%）',
    hashtags: ['もしもラボ', 'もしも', 'ボーナス', '冬のボーナス', 'お金のもしも'],
    endStats: [['冬のボーナス 1人平均', '42万4,889円', '2025年・出した事業所'], ['最初からボーナスなし', '約4社に1社', '出した事業所は76.5%'], ['業種の差', '約10倍', '電気・ガス と 飲食店など']],
    sources: '出典：厚生労働省 毎月勤労統計調査（2025年 年末賞与）<br>※単純計算あり。人物は架空です',
  },
}));
