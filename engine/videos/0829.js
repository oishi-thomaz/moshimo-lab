import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の事務職が、一斉に職人になったら？（台本 S245・リアル版）
// 背景 engine/real/0829/scenes.py（オフィス・朝の工事現場・新しいマンションの部屋）、人物 sprites.py

const GOLD = '#ffd27a', RED = '#ff6a6a', ORANGE = '#ffb04a';
const DIR = '../assets/real0829/';
const BG = ['officeF', 'site', 'room0', 'room1'];
const SP = ['m_stand', 'm_frozen1', 'm_frozen2', 'm_wstand', 'm_tired', 'm_sleep', 'm_switch', 'm_happy', 'm_look', 'f_wstand', 'f_tired', 'f_happy'];

makeGfx({
  bubs: { e: ['えっ、今日から現場？', '#fff', '#d01c28'], sonogo: ['手に職、その後は？', '#fff', '#464c5c'], asa7: ['朝7時 集合', '#2a1a00', '#ffd27a'], gussuri: ['ぐっすり', '#fff', '#3a5a8a'],
    tariru: ['事務の仕事、足りてる？', '#fff', '#464c5c'], pa: ['パッ', '#2a1a00', '#ffd27a'], antei: ['手に職', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .jobs{position:absolute;left:70px;right:70px;top:320px;opacity:0}
#gfx .job{position:relative;height:150px;margin-bottom:36px}
#gfx .job .lab{position:absolute;left:0;top:0;color:#fff;font-size:42px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .job .bar{position:absolute;left:0;top:60px;height:72px;border-radius:0 18px 18px 0;box-shadow:0 8px 20px rgba(0,0,0,.35)}
#gfx .job .val{position:absolute;top:58px;color:#fff;font-size:62px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6);white-space:nowrap}
#gfx .mm{position:absolute;left:80px;right:80px;top:380px;text-align:center;color:#fff;font-weight:900;opacity:0;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .mm div{font-size:46px;margin-bottom:6px}
#gfx .mm b{display:block;font-size:110px;margin-bottom:40px}
`,
  html: `<div class="jobs" id="jobs">
<div class="job" id="j0"><div class="lab">一般事務</div><div class="bar" style="background:#8a90a0"></div><div class="val"></div></div>
<div class="job" id="j1"><div class="lab">電気工事</div><div class="bar" style="background:#ffb04a"></div><div class="val"></div></div>
<div class="job" id="j2"><div class="lab">建物の骨組み（建設躯体工事）</div><div class="bar" style="background:#ff7a4a"></div><div class="val"></div></div></div>
<div class="mm" id="mm"><div>一般事務の仕事を 探している人</div><b id="mmA">0人</b><div>求人</div><b id="mmB" style="color:#ffd27a">0件</b></div>`,
  ids: ['jobs', 'mm'],
});
const JOBS = [[0.30, '0.30件'], [3.21, '3.21件'], [8.55, '8.55件']];
function jobs(t, n) {
  $g('jobs').style.opacity = 1;
  JOBS.forEach(([v, s], i) => {
    const r = $g('j' + i), on = i < n; r.style.opacity = on ? 1 : 0.15;
    const w = Math.max(18, 760 * v / 8.55) * (on ? easeOut(clamp((t - (i === n - 1 ? 0.15 : -9)) / 0.8)) : 0);
    r.children[1].style.width = w + 'px'; r.children[2].style.left = (Math.min(w, 560) + 20) + 'px'; r.children[2].textContent = on ? '1人に ' + s : '';
  });
}

// ---------- 置き場所 ----------
const TP = 0.35;
const OF = { x: 540, y: 1720, h: 920 };
function shot0(t) {
  shot('officeF', t, 3.0, 1.04, 1.07, 0, 0, 0.1, 0.12);
  chr(t < TP ? 'm_stand' : 'm_frozen1', Object.assign({ sy: breathe(t) }, OF, t >= TP ? hop(t, TP, 0.3, 25) : {}));
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.3 : 0;
  return S;
}
function sKatamaru(t, d) {  // ワイシャツの会社員が、ヘルメットを持ち上げたまま固まる
  shot('officeF', t, d, 1.07, 1.12, 0, 0, 0.12, 0.15);
  chr(frames(t, ['m_frozen1', 'm_frozen2'], 0.5), Object.assign({}, OF, { sx: 1 + 0.004 * Math.sin(t * 40) }));
  bub('e', 560, 760, t, 0.3);
  return S;
}
function sHonne(t, d) {     // ネットの本音から。手に職に逃げた人の、その後が気になる
  shot('site', t, d, 1.0, 1.04);
  chr('m_wstand', { x: 540, y: 1760, h: 960, sy: breathe(t) });
  bub('sonogo', 540, 760, t, 0.4);
  return S;
}
function sDay1(t, d) {      // 1日目。元事務職たちが、朝7時の現場に集まる
  shot('site', t, d, 1.0, 1.05);
  const k = easeOut(clamp(t / (d * 0.5)));
  chr('f_wstand', { x: lerp(-100, 330, k), y: 1720, h: 900, lift: k < 1 ? bob(t, 3, 6) : 0, sy: breathe(t) });
  chr('m_wstand', { x: lerp(1180, 750, k), y: 1760, h: 960, lift: k < 1 ? bob(t, 3, 6) : 0, sy: breathe(t + 0.3) });
  bub('asa7', 540, 700, t, d * 0.4);
  setHud('事務職が 職人に', '1日目', 1);
  return S;
}
function sWeek1(t, d) {     // 1週間後。指の皮がむける。でも、帰りの電車でぐっすり眠れる
  shot('site', t, d, 1.0, 1.05, 0, 0, 0, 0, t < d * 0.5 ? 1 : 0.8);
  chr(t < d * 0.5 ? 'm_tired' : 'm_sleep', { x: 540, y: 1760, h: 960, sy: breathe(t, 0.4) });
  if (t > d * 0.5) bub('gussuri', 540, 760, t, d * 0.5);
  setHud('事務職が 職人に', '1週間後', 1);
  return S;
}
function sTariru(t, d) {    // でも、そもそも、事務の仕事は足りているのか
  shot('officeF', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_stand', Object.assign({ sy: breathe(t) }, OF));
  bub('tariru', 540, 760, t, 0.3);
  return S;
}
function sJimu(t, d) {      // ハローワークで、一般事務の仕事は1人に0.30件
  shot('officeF', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  jobs(t, 1);
  setHud('厚生労働省 一般職業紹介状況（季節調整なし）', '2026年10月', 1);
  setTop('一般事務の仕事', '1人に 0.30件', fade(t, 0.4, d, 0.25), RED);
  return S;
}
function sMM(t, d) {        // 探している人 約40万6,000人に、求人は約12万3,000件
  shot('officeF', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  $g('mm').style.opacity = fade(t, 0.05, 99, 0.25);
  $g('mmA').textContent = '約' + Math.round(406213 * easeOut(clamp((t - 0.2) / 1.2)) / 1000) / 10 + '万人';
  $g('mmB').textContent = '約' + Math.round(122582 * easeOut(clamp((t - d * 0.45) / 1.0)) / 1000) / 10 + '万件';
  setHud('ハローワーク', '2026年10月', 1);
  return S;
}
const sJob = (n, top) => (t, d) => {
  shot('site', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  jobs(t, n);
  setHud('ハローワーク（季節調整なし）', '2026年10月', 1);
  setTop(top[0], top[1], fade(t, 0.4, d, 0.25), ORANGE);
  return S;
};
function sAkari(t, d) {     // 1か月後。元事務職の手で、新しいマンションの部屋に、初めて明かりがつく
  const on = t > d * 0.5;
  shot(on ? 'room1' : 'room0', t, d, 1.0, 1.05);
  chr(on ? 'm_look' : 'm_switch', Object.assign({ x: 330, y: 1700, h: 920, sy: breathe(t) }, on ? hop(t, d * 0.5, 0.35, 25) : {}));
  if (on) bub('pa', 560, 520, t, d * 0.5);
  el.flash.style.opacity = on && t < d * 0.5 + 0.08 ? 0.3 : 0;
  setHud('事務職が 職人に', '1か月後', 1);
  return S;
}
function sKekka(t, d) {     // 結果：事務の仕事は1人に0.3件。職人の仕事は、1人に3件から8件あった
  shot('room1', t, d, 1.0, 1.06);
  chr('m_happy', { x: 330, y: 1700, h: 920, sy: breathe(t) });
  chr('f_happy', { x: 760, y: 1680, h: 880, sy: breathe(t + 0.4) });
  setTop(t < d * 0.5 ? '結果：事務の仕事' : '結果：職人の仕事', t < d * 0.5 ? '1人に 0.3件' : '1人に 3〜8件', fade(t, 0.3, d, 0.25), GOLD);
  setHud('ハローワーク（季節調整なし）', '2026年10月', 1);
  return S;
}
function sAntei(t, d) {     // 安定していたのは、事務のイスじゃなく、手に職のほうだった
  if (t < d * 0.45) { shot('officeF', t, d * 0.45, 1.0, 1.04, 0, 0, 0, 0, 0.85); }
  else { shot('room1', t - d * 0.45, d * 0.55, 1.03, 1.08); chr('m_look', { x: 450, y: 1700, h: 920, sy: breathe(t) }); bub('antei', 480, 760, t, d * 0.5); }
  return S;
}
function sAsk(t, d) { shot('officeF', t, d, 1.07, 1.1, 0, 0, 0.12, 0.14); chr('m_frozen1', Object.assign({ sy: breathe(t) }, OF)); return S; }

const NARR = {
  '会社員': 'かいしゃいん', '持ち上げた': 'もちあげた', '固まる': 'かたまる', '本音': 'ほんね', '手に職': 'てにしょく', '逃げた': 'にげた', '人': 'ひと', '後': 'ご', '気になる': 'きになる', '1日目': 'いちにちめ',
  '元事務職': 'もとじむしょく', '朝7時': 'あさしちじ', '現場': 'げんば', '集まる': 'あつまる', '1週間後': 'いっしゅうかんご', '指': 'ゆび', '皮': 'かわ', '帰り': 'かえり', '電車': 'でんしゃ', '眠れる': 'ねむれる',
  '事務': 'じむ', '仕事': 'しごと', '足りている': 'たりている', '一般事務': 'いっぱんじむ', '1人': 'ひとり', '0.30件': 'れいてんさんまるけん', '探している': 'さがしている', '約40万6,000人': 'やく、よんじゅうまんろくせんにん',
  '求人': 'きゅうじん', '約12万3,000件': 'やく、じゅうにまんさんぜんけん', '電気工事': 'でんきこうじ', '3.21件': 'さんてんにいちけん', '建物': 'たてもの', '骨組み': 'ほねぐみ', '8.55件': 'はちてんごごけん', '1か月後': 'いっかげつご',
  '手': 'て', '新しい': 'あたらしい', '部屋': 'へや', '初めて': 'はじめて', '明かり': 'あかり', '結果：': '結果、', '結果': 'けっか', '0.3件': 'れいてんさんけん', '職人': 'しょくにん', '3件': 'さんけん', '8件': 'はっけん',
  '安定していた': 'あんていしていた', '事務職': 'じむしょく',
};
const P = planTimes([
  ['ワイシャツの会社員が、', (t, d) => sKatamaru(t, 2 * d)],
  ['ヘルメットを<br>持ち上げたまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['ネットの本音から。', (t, d) => sHonne(t, 2 * d)],
  ['手に職に逃げた人の、<br>その後が気になる。', (t, d) => sHonne(t + d, 2 * d)],
  ['1日目。元事務職たちが、<br>朝7時の現場に集まる。', sDay1],
  ['1週間後。指の皮がむける。', (t, d) => sWeek1(t, 2 * d)],
  ['でも、帰りの電車で<br>ぐっすり眠れる。', (t, d) => sWeek1(t + d, 2 * d)],
  ['でも、そもそも、<br>事務の仕事は足りているのか。', sTariru],
  ['ハローワークで、一般事務の<br>仕事は1人に0.30件。', sJimu],
  ['探している人 約40万6,000人に、<br>求人は約12万3,000件。', sMM],
  ['電気工事の仕事は、<br>1人に3.21件。', sJob(2, ['電気工事の仕事', '1人に 3.21件'])],
  ['建物の骨組みをつくる仕事は、<br>1人に8.55件。', sJob(3, ['建物の骨組みをつくる仕事', '1人に 8.55件'])],
  ['1か月後。元事務職の手で、<br>新しいマンションの部屋に、', (t, d) => sAkari(t, 2 * d)],
  ['初めて明かりがつく。', (t, d) => sAkari(t + d, 2 * d)],
  ['結果：事務の仕事は<br>1人に0.3件。', (t, d) => sKekka(t, 2 * d)],
  ['職人の仕事は、<br>1人に3件から8件あった。', (t, d) => sKekka(t + d, 2 * d)],
  ['安定していたのは、<br>事務のイスじゃなく、', (t, d) => sAntei(t, 2 * d)],
  ['手に職のほうだった。', (t, d) => sAntei(t + d, 2 * d)],
  ['事務と職人、<br>やるならどっち？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0829',
    v2: true,
    hookLine: 'オフィスのノートパソコンが一斉にパタンと閉じて、机の上にヘルメットと工具ベルトがドンと置かれる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: 'お金・仕事',
    title: 'もしも日本中の事務職が、一斉に職人になったら？',
    titleHtml: 'もしも<br>日本中の事務職が、<br>一斉に<br>職人になったら？',
    mood: 'tension', seed: 829, hits: [TP, P.at(11, 0.3)], risers: [P.at(7)], impacts: [P.at(8, 0.6), P.at(10, 0.4), P.at(11, 0.5), P.at(15, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(4, 0.3), 'alarm'], [P.at(7, 0.3), 'meter', 0.4], [P.at(13, 0.0), 'bubble']],
    narr: NARR,
    ask: '事務と職人、やるならどっち？',
    caption: 'もしも日本中の事務職が、一斉に職人になったら？\n\nオフィスのノートパソコンが一斉に閉じて、机の上にヘルメットと工具ベルトが置かれる。\nワイシャツの会社員が、ヘルメットを持ち上げたまま固まる。\nネットの本音から。手に職に逃げた人の、その後が気になる。\n1日目。元事務職たちが、朝7時の現場に集まる。\n1週間後。指の皮がむける。でも、帰りの電車でぐっすり眠れる。\n\nハローワークで、一般事務の仕事は1人に0.30件（2026年10月）。\n探している人 約40万6,000人に、求人は約12万3,000件。\n電気工事の仕事は、1人に3.21件。\n建物の骨組みをつくる仕事は、1人に8.55件。\n\n結果：事務の仕事は1人に0.3件。職人の仕事は、1人に3件から8件あった。\n安定していたのは、事務のイスじゃなく、手に職のほうだった。\n\n事務職から転職を考えてる友だちに送って。\n\n事務と職人、やるならどっち？ コメントで教えて。\n\n※もしもの話です。ハローワークの数字（季節調整なし）。事務職も職人も、どちらの仕事も尊敬しています。人物・会社は架空です\n出典：厚生労働省 一般職業紹介状況（令和8年10月分）参考統計表 職業別（常用・パート含む）（一般事務従事者 有効求人122,582・有効求職406,213・有効求人倍率0.30倍、電気工事従事者3.21倍、建設躯体工事従事者8.55倍）',
    hashtags: ['もしもラボ', 'もしも', '事務職', '職人', '大人の本音'],
    endStats: [['一般事務の仕事', '1人に0.30件', 'ハローワーク 2026年10月'], ['電気工事の仕事', '1人に3.21件', '季節調整なし'], ['建物の骨組みをつくる仕事', '1人に8.55件', '建設躯体工事']],
    sources: '出典：厚生労働省 一般職業紹介状況（令和8年10月分）<br>※人物・会社は架空です',
  },
}));
