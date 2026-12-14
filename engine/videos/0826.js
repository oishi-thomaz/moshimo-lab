import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、毎日20分 緑の中で過ごしたら？（台本 S236・リアル版）
// 背景 engine/real/0826/scenes.py（ビルの谷間→木と芝生・公園のベンチ・並木道）、人物とスマホ sprites.py

const GOLD = '#ffd27a', GREEN = '#7ff0a0';
const DIR = '../assets/real0826/';
const BG = ['street0', 'street1', 'bench', 'path'];
const SP = ['k_stand', 'k_phone', 'k_drop', 'k_sit1', 'k_sit2', 'k_think', 'k_happy', 'k_walk1', 'k_walk2', 'k_walk3', 'k_walk4', 'prop_phone'];

makeGfx({
  bubs: { posu: ['ポスッ', '#fff', '#3a8a4a'], minai: ['スマホは 見ない', '#2a1a00', '#fff'], kata: ['肩の力が ぬける〜', '#fff', '#3a8a4a'], namiki: ['わざと こっちの道', '#2a1a00', '#ffd27a'],
    nani: ['座ってるだけで 変わる？', '#fff', '#464c5c'], bench: ['近所の公園の ベンチ', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .drop{position:absolute;left:50%;top:330px;width:300px;height:420px;margin-left:-150px;opacity:0}
#gfx .curve{position:absolute;left:90px;right:90px;top:330px;height:560px;opacity:0}
#gfx .tile{position:absolute;left:50%;top:360px;width:640px;margin-left:-320px;padding:40px 30px;border-radius:30px;background:rgba(20,40,30,.75);color:#fff;text-align:center;font-weight:900;opacity:0;box-shadow:0 20px 50px rgba(0,0,0,.4)}
#gfx .tile b{display:block;font-size:118px;white-space:nowrap;color:#7ff0a0;line-height:1.1}
#gfx .tile span{font-size:44px}
`,
  html: `<svg class="drop" id="drop" viewBox="0 0 100 140"><path d="M50 6 C30 40 14 62 14 88 C14 112 30 132 50 132 C70 132 86 112 86 88 C86 62 70 40 50 6Z" fill="#9ad0ff" stroke="#fff" stroke-width="3"/><text x="50" y="100" font-size="22" font-weight="900" text-anchor="middle" fill="#1a3a5a">唾液</text></svg>
<svg class="curve" id="curve" viewBox="0 0 900 560"><line x1="60" y1="40" x2="60" y2="500" stroke="#fff" stroke-width="5"/><line x1="60" y1="500" x2="880" y2="500" stroke="#fff" stroke-width="5"/>
<text x="70" y="30" fill="#fff" font-size="34" font-weight="900">ストレスのホルモン</text><text x="700" y="545" fill="#fff" font-size="32" font-weight="900">時間</text>
<path id="cBase" d="M60 120 L860 220" stroke="#9aa0b0" stroke-width="10" fill="none" stroke-dasharray="20 14"/><path id="cNat" d="M60 120 L860 420" stroke="#7ff0a0" stroke-width="14" fill="none"/>
<text x="610" y="200" fill="#c8ccd8" font-size="30" font-weight="900">ふだんの下がり方</text><text x="520" y="470" fill="#7ff0a0" font-size="32" font-weight="900">自然の中</text></svg>
<div class="tile" id="tile"><span>いちばん効率がいい</span><b>20〜30分</b><span>歩いても 座っても 同じ</span></div>`,
  ids: ['drop', 'curve', 'tile'],
});

// ---------- 置き場所 ----------
const TP = 0.35;
const ST = { x: 540, y: 1700, h: 900 };
const SIT = { x: 500, y: 1474, h: 700 };
function phoneOnGrass(t, t0) {
  if (t < t0) return;
  const u = clamp((t - t0) / 0.3);
  chr('prop_phone', { x: 660, y: lerp(1400, 1780, ease(u)), h: 560, rot: (1 - u) * 1.2 });
}
function shot0(t) {
  swap('street0', 'street1', t, TP, 0.15, 3.0, 1.0, 1.03, 0, 0, 0, 0.05);
  chr(t < TP ? 'k_phone' : 'k_drop', Object.assign({ sy: breathe(t) }, ST, t >= TP ? hop(t, TP, 0.3, 25) : {}));
  phoneOnGrass(t, TP);
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.25 : 0;
  return S;
}
function sOchiru(t, d) {    // 握りしめていたスマホが手からすべり落ち、芝生の上にポスッと落ちる
  shot('street1', t, d, 1.03, 1.08, 0, 0, 0.05, 0.1);
  const t0 = d * 0.35;
  chr(t < t0 ? 'k_phone' : 'k_drop', Object.assign({ sy: breathe(t) }, ST));
  phoneOnGrass(t, t0);
  if (t > t0 + 0.3) bub('posu', 650, 1350, t, t0 + 0.3);
  return S;
}
function sDay1(t, d) {      // 1日目。昼休み、近所の公園のベンチへ。スマホは見ない
  shot('bench', t, d, 1.0, 1.05);
  const k = clamp(t / (d * 0.6));
  if (k < 1) chr(frames(t, ['k_walk1', 'k_walk2', 'k_walk3', 'k_walk4']), { x: lerp(820, 560, k), y: lerp(1850, 1500, k), h: lerp(1000, 720, k), lift: bob(t, 3.2, 8) });
  else chr('k_sit2', SIT);
  bub('minai', 540, 760, t, d * 0.6);
  setHud('毎日20分 緑の中', '1日目', 1);
  return S;
}
function sWeek1(t, d) {     // 1週間後。木の下に座っているだけで、肩の力が抜けていく
  shot('bench', t, d, 1.03, 1.1, 0, 0, 0, 0.15);
  const k = clamp(t / d);
  chr(t < d * 0.4 ? 'k_sit2' : 'k_sit1', Object.assign({}, SIT, { sy: 1 - 0.04 * ease(k) + 0.008 * Math.sin(t * 3) }));
  bub('kata', 520, 860, t, d * 0.4);
  setHud('毎日20分 緑の中', '1週間後', 1);
  return S;
}
function sWeek2(t, d) {     // 2週間後。帰り道、わざと並木道を通る
  shot('path', t, d, 1.0, 1.05);
  const k = clamp(t / d);
  chr(frames(t, ['k_walk1', 'k_walk2', 'k_walk3', 'k_walk4']), { x: lerp(560, 640, k), y: lerp(1850, 1420, k), h: lerp(1000, 560, k), lift: bob(t, 3.2, 8) });
  bub('namiki', 560, 700, t, 0.4);
  setHud('毎日20分 緑の中', '2週間後', 1);
  return S;
}
function sNani(t, d) {      // でも、ただ座っているだけで、何が変わるのか
  shot('bench', t, d, 1.0, 1.05);
  chr('k_think', { x: 760, y: 1700, h: 900, sy: breathe(t) });
  bub('nani', 700, 760, t, 0.4);
  return S;
}
function sStudy(t, d) {     // アメリカで、街に住む36人に、8週間、自然の中で過ごしてもらった研究がある
  shot('bench', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  setTop('アメリカの街に住む人 8週間', Math.round(36 * easeOut(clamp((t - 0.2) / 1.2))) + '人', fade(t, 0.2, d, 0.25), GREEN);
  setHud('小さな研究（36人）', '2019年', 1);
  return S;
}
function sDaeki(t, d) {     // 唾液で、ストレスのホルモン（コルチゾール）を測った
  shot('bench', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  const e = $g('drop'); e.style.opacity = fade(t, 0.1, 99, 0.25); e.style.transform = `translateY(${-Math.abs(Math.sin(t * 2.5)) * 20}px) scale(${0.7 + 0.3 * pop(t, 0.1, 0.4)})`;
  setHud('ストレスのホルモン', 'コルチゾール', 1);
  return S;
}
function sSagaru(t, d) {    // 自然の中にいると、ふだんの下がり方に加えて、1時間あたり21.3%下がった
  shot('bench', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  $g('curve').style.opacity = fade(t, 0.05, 99, 0.25);
  const k = easeOut(clamp((t - 0.3) / (d * 0.6)));
  $g('cNat').setAttribute('d', `M60 120 L${60 + 800 * k} ${120 + 300 * k}`);
  setHud('小さな研究（36人）', '2019年', 1);
  if (t > d * 0.45) setTop('ふだんの下がり方に加えて 1時間あたり', '21.3% 低下', fade(t, d * 0.45, d, 0.25), GREEN);
  return S;
}
function sKoritsu(t, d) {   // いちばん効率がよかったのは、20〜30分。歩いても、座っていても同じだった
  shot('bench', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  const e = $g('tile'); e.style.opacity = fade(t, 0.1, 99, 0.25); e.style.transform = `scale(${0.85 + 0.15 * pop(t, 0.1, 0.4)})`;
  setHud('小さな研究（36人）', '2019年', 1);
  return S;
}
function sMonth(t, d) {     // 1か月後。会社員の昼休みのスマホの時間が、公園の時間に変わる
  shot('bench', t, d, 1.0, 1.06);
  chr(frames(t, ['k_sit1', 'k_sit2'], 1.0), Object.assign({ sy: breathe(t, 0.5) }, SIT));
  hearts(t, 0.6, 500, 950);
  setHud('毎日20分 緑の中', '1か月後', 1);
  return S;
}
function sKekka(t, d) {     // 結果：毎日20分、緑の中にいるだけで、ストレスのホルモンが下がっていた
  shot('street1', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr(t < d * 0.4 ? 'k_drop' : 'k_happy', Object.assign({ sy: breathe(t) }, ST, hop(t, d * 0.4, 0.4, 35)));
  setTop('結果：毎日20分 緑の中で ストレスのホルモン', '下がっていた', fade(t, 0.3, d, 0.25), GOLD);
  setHud('小さな研究（36人）', '2019年', 1);
  return S;
}
function sBench(t, d) {     // 疲れを取るのに必要だったのは、高いマッサージじゃなく、近所の公園のベンチだった
  shot('bench', t, d, 1.0, 1.08, 0, 0, 0, 0.1);
  chr('k_sit1', Object.assign({ sy: breathe(t, 0.5) }, SIT));
  if (t > d * 0.45) bub('bench', 500, 860, t, d * 0.45);
  return S;
}
function sAsk(t, d) { shot('street1', t, d, 1.03, 1.05, 0, 0, 0.05, 0.05); chr('k_drop', Object.assign({ sy: breathe(t) }, ST)); phoneOnGrass(9, 0); return S; }

const NARR = {
  '握りしめていた': 'にぎりしめていた', '手': 'て', 'すべり落ち': 'すべりおち', '芝生': 'しばふ', '上': 'うえ', '落ちる': 'おちる', '1日目': 'いちにちめ', '昼休み': 'ひるやすみ', '近所': 'きんじょ', '公園': 'こうえん',
  '見ない': 'みない', '1週間後': 'いっしゅうかんご', '木': 'き', '下': 'した', '座っている': 'すわっている', '肩': 'かた', '力': 'ちから', '抜けていく': 'ぬけていく', '2週間後': 'にしゅうかんご', '帰り道': 'かえりみち',
  '並木道': 'なみきみち', '通る': 'とおる', '何': 'なに', '変わる': 'かわる', '街': 'まち', '住む': 'すむ', '36人': 'さんじゅうろくにん', '8週間': 'はっしゅうかん', '自然': 'しぜん', '中': 'なか', '過ごして': 'すごして',
  '研究': 'けんきゅう', '唾液': 'だえき', '測った': 'はかった', '下がり方': 'さがりかた', '加えて': 'くわえて', '1時間': 'いちじかん', '21.3%': 'にじゅういってんさんパーセント', '下がった': 'さがった', '効率': 'こうりつ',
  '20〜30分': 'にじゅっぷんから、さんじゅっぷん', '歩いても': 'あるいても', '座っていても': 'すわっていても', '同じ': 'おなじ', '1か月後': 'いっかげつご', '会社員': 'かいしゃいん', '時間': 'じかん', '結果：': '結果、', '結果': 'けっか',
  '毎日': 'まいにち', '20分': 'にじゅっぷん', '緑': 'みどり', '下がっていた': 'さがっていた', '疲れ': 'つかれ', '取る': 'とる', '必要': 'ひつよう', '高い': 'たかい', '家': 'いえ', '何分': 'なんぷん',
};
const P = planTimes([
  ['握りしめていたスマホが、<br>手からすべり落ち、', (t, d) => sOchiru(t, 2 * d)],
  ['芝生の上に、ポスッと落ちる。', (t, d) => sOchiru(t + d, 2 * d)],
  ['1日目。昼休み、<br>近所の公園のベンチへ。', (t, d) => sDay1(t, 2 * d)],
  ['スマホは見ない。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。木の下に座っている<br>だけで、肩の力が抜けていく。', sWeek1],
  ['2週間後。帰り道、<br>わざと並木道を通る。', sWeek2],
  ['でも、ただ座っているだけで、<br>何が変わるのか。', sNani],
  ['アメリカで、街に住む36人に、', (t, d) => sStudy(t, 2 * d)],
  ['8週間、自然の中で<br>過ごしてもらった研究がある。', (t, d) => sStudy(t + d, 2 * d)],
  ['唾液で、ストレスのホルモン<br>（コルチゾール）を測った。', sDaeki],
  ['自然の中にいると、<br>ふだんの下がり方に加えて、', (t, d) => sSagaru(t, 2 * d)],
  ['1時間あたり<br>21.3%下がった。', (t, d) => sSagaru(t + d, 2 * d)],
  ['いちばん効率がよかったのは、<br>20〜30分。', (t, d) => sKoritsu(t, 2 * d)],
  ['歩いても、座っていても<br>同じだった。', (t, d) => sKoritsu(t + d, 2 * d)],
  ['1か月後。会社員の<br>昼休みのスマホの時間が、', (t, d) => sMonth(t, 2 * d)],
  ['公園の時間に変わる。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：毎日20分、<br>緑の中にいるだけで、', (t, d) => sKekka(t, 2 * d)],
  ['ストレスのホルモンが<br>下がっていた。', (t, d) => sKekka(t + d, 2 * d)],
  ['疲れを取るのに必要だったのは、<br>高いマッサージじゃなく、', (t, d) => sBench(t, 2 * d)],
  ['近所の公園の<br>ベンチだった。', (t, d) => sBench(t + d, 2 * d)],
  ['家からいちばん近い公園まで、<br>歩いて何分？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0826',
    v2: true,
    hookLine: 'ビルの谷間に立つ会社員のまわりに、一瞬で木と芝生がバサッと生えてくる。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎日20分 緑の中で過ごしたら？',
    titleHtml: 'もしも1か月、<br>毎日20分<br>緑の中で<br>過ごしたら？',
    mood: 'hopeful', seed: 826, hits: [TP, P.at(11, 0.3)], risers: [P.at(6)], impacts: [P.at(11, 0.6), P.at(12, 0.5), P.at(17, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(1, 0.3), 'bubble'], [P.at(6, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '家からいちばん近い公園まで、歩いて何分？',
    caption: 'もしも1か月、毎日20分 緑の中で過ごしたら？\n\nビルの谷間に立つ会社員のまわりに、一瞬で木と芝生が生えてくる。\n握りしめていたスマホが、手からすべり落ちる。\n1日目。昼休み、近所の公園のベンチへ。スマホは見ない。\n1週間後。木の下に座っているだけで、肩の力が抜けていく。\n2週間後。帰り道、わざと並木道を通る。\n\nアメリカで、街に住む36人に、8週間、自然の中で過ごしてもらった研究がある（2019年）。\n唾液で、ストレスのホルモン（コルチゾール）を測った。\n自然の中にいると、ふだんの下がり方に加えて、1時間あたり21.3%下がった。\nいちばん効率がよかったのは、20〜30分。歩いても、座っていても同じだった。\n\n結果：毎日20分、緑の中にいるだけで、ストレスのホルモンが下がっていた。\n疲れを取るのに必要だったのは、高いマッサージじゃなく、近所の公園のベンチだった。\n\n昼休みもスマホを見続けてる同僚に送って。\n\n家からいちばん近い公園まで、歩いて何分？ コメントで教えて。\n\n※36人の小さな研究です。病気が治るという意味ではありません。人物は架空です\n出典：Hunter MR, Gillespie BW, Chen SY. Frontiers in Psychology 2019;10:722（街に住む36人・8週間。唾液のコルチゾールは1日の自然な低下に加えて1時間あたり21.3%低下。効率は20〜30分が最大。座る・歩くで差なし）',
    hashtags: ['もしもラボ', 'もしも', '公園', 'ストレス', '人体の限界'],
    endStats: [['研究に参加した人', '36人', 'アメリカ・8週間'], ['ストレスのホルモン', '1時間 21.3%↓', 'ふだんの下がり方に加えて'], ['いちばん効率がいい', '20〜30分', '歩いても座っても']],
    sources: '出典：Hunter MR ほか Frontiers in Psychology 2019<br>（小さな研究・36人）<br>※人物は架空です',
  },
}));
