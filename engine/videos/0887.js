import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// イヤホンの音を、ずっと大音量にしてたら？（台本 S309・リアル版）
// 背景 engine/real/0887/scenes.py（通勤電車・改札・夜の部屋）、人物 sprites.py
// 大音量＝100デシベルと決めた場合の計算と出す。イヤホン・スマホはブランドなし

const WHO = 'WHOの 安全な 音量の目安', DIM = (b = 'den', k = 0.36) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const YU = t => Math.sin(t * 1.9) * 0.1; // 電車のゆれ
// 音の波：両耳に刺さる弧（x・y＝顔のまん中、s＝大きさ、k＝強さ）
function nami(t, x, y, s = 1, k = 1) { const e = $g('nami'); e.style.opacity = k; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.transform = `scale(${s})`; let h = ''; for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const ph = (t * 1.9 + i / 4) % 1, r = 300 - 190 * ph, a = 0.5; h += `<path d="M${d * r * Math.cos(a)},${-r * Math.sin(a)}A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${d * r * Math.cos(a)},${r * Math.sin(a)}" fill="none" stroke="${i % 2 ? '#ff5a48' : '#ffb03a'}" stroke-width="${10 + 12 * ph}" stroke-linecap="round" opacity="${Math.sin(ph * Math.PI)}"/>`; } e.innerHTML = h; }
// 耳の残り時間（m＝残りの秒）
function nokori(t, x, y, m, w = 440) { const e = $g('nok'); e.style.opacity = 1; Object.assign(e.style, { left: x + 'px', top: y + 'px', transform: `translate(-50%,-50%) scale(${w / 440})` }); $g('nokv').textContent = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`; $g('nokb').style.width = m / 1200 * 100 + '%'; $g('nokb').style.background = m < 400 ? '#ff4a3a' : m < 800 ? '#ffc23a' : '#5ae07a'; $g('nokv').style.color = m < 400 ? '#ff7a6a' : '#fff'; }
const CR = [['p', 90, 1560, 780], ['q', 985, 1560, 760], ['r', 250, 1500, 720], ['t', 840, 1500, 700]];
const shu = (t, dk = 0.8, suf = '_tsuri') => [2, 3, 0, 1].forEach(i => { const [k, x, y, h] = CR[i]; chr(k + suf, { x: x + 8 * Math.sin(t * 1.9 + i * 0.4), y, h, sy: breathe(t + i), dark: dk }); });
const nori = t => (Math.floor(t / 0.24) % 2 ? 'o_nori1' : 'o_nori2');
function shot0(t) { shot('den', t, 3.6, 1.0, 1.05, YU(t), YU(t)); shu(t, 0.7); chr(t < 1.3 ? nori(t) : 'o_odo', { x: 540 + 6 * Math.sin(t * 1.9), y: 1960, h: 1200, sy: breathe(t), ...hop(t, 1.3, 0.3, 20) }); nami(t, 540, 960, 1.15); nokori(t, 540, 1310, Math.max(0, 1200 - 1200 * clamp((t + 0.1) / 3.4))); return S; }
function kyoku(t, n) { for (let i = 0; i < 5; i++) { const e = $g('ky' + i), u = clamp((t - i * 0.16) / 0.2); e.style.opacity = u; e.style.transform = `scale(${0.6 + 0.4 * easeBack(u)})`; e.className = 'ky' + (i < n ? ' on' : ''); } }
const s5 = [(t, d) => { DIM(); K.batt(t, 0, 540, 640, 1, { w: 560, lab: '耳の 1週間分', tx: '20分' }); hud('100デシベルの とき', '1週間分'); return S; }, (t, d) => { DIM(); const u = clamp((t - 0.1) / (d * 0.6)); K.batt(t, 0, 540, 640, 1 - u, { w: 560, lab: '耳の 1週間分', tx: u >= 1 ? '0分' : Math.round(20 - 20 * u) + '分' }); kyoku(9, Math.floor(u * 5 + 0.01)); hud('4分 × 5曲 ＝ 20分', '5曲'); top(t, '耳の 残り', '0分', RED, d * 0.6); return S; }];
const sGetu = [(t, d) => { shot('gate', t, d, 1.0, 1.06); chr('o_walk' + (1 + Math.floor(t / 0.15) % 4), { x: lerp(300, 620, t / d), y: 1750, h: 980, lift: -bob(t, 3.3, 10) }); hud('月曜の 朝', '出勤前'); nami(t, lerp(300, 620, t / d), 880, 0.7, 0.9); return S; }, (t, d) => { shot('gate', t, d, 1.05, 1.1); chr('o_odo', { x: 540, y: 1750, h: 980, sy: breathe(t), ...hop(t, 0.1, 0.3, 24) }); nokori(t, 540, 560, 0, 520); hud('あと 6日 あるのに', '月曜の 朝'); return S; }];
const sWho = [(t, d) => { DIM('heya', 0.42); K.paper(t, 0.05, 540, 680, 780, 460, '<b style="margin-top:46px;font-size:46px">世界保健機関</b><b style="font-size:150px;color:#1a6ab0;margin-top:0">WHO</b><i></i><b style="margin-top:30px;font-size:46px">耳を守れる 時間の目安</b>', -3); hud('音の 大きさごとに', '1週間分'); return S; }, (t, d) => { shot('heya', t, d, 1.0, 1.06); chr('o_miru', { x: 540, y: 1750, h: 980, sy: breathe(t) }); hud(WHO, '1週間分'); top(t, '耳にも', '使える 時間が ある', GOLD, 0.15); return S; }];
const DB = [['80dB', 0.95, GREEN, '40時間'], ['90dB', 0.095, GOLD, '4時間'], ['100dB', 0.0079, RED, '20分'], ['110dB', 0.001, RED, '2分半']];
const s80 = [(t, d) => { shot('den', t, d, 1.0, 1.05, YU(t), YU(t)); shu(t, 0.75, '_iya'); chr('o_miru', { x: 540, y: 1800, h: 1040, sy: breathe(t) }); hud(WHO, '80デシベル'); return S; }, (t, d) => { DIM(); K.cols(t, DB.slice(0, 1)); hud(WHO, '1週間に'); return S; }];
const s90 = [(t, d) => { shot('den', t, d, 1.06, 1.1, YU(t), YU(t)); shu(t, 0.7); chr(nori(t), { x: 540, y: 1800, h: 1040, sy: breathe(t) }); nami(t, 540, 860, 0.8, 0.8); hud('音を 上げた', '90デシベル'); return S; }, (t, d) => { DIM(); K.cols(t, DB.slice(0, 2), { old: 1 }); hud(WHO, '1週間に'); top(t, '10デシベル 上げると', '10分の1に', RED, 0.5); return S; }];
const s100 = [(t, d) => { shot('heya', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.6); chr('prop_dryer', { x: 540 + shake(t, 4), y: 1010, h: 860, rot: 0.04 * Math.sin(t * 30) }); hud('ドライヤーと 同じくらいの音', '100デシベル'); return S; }, (t, d) => { DIM(); K.cols(t, DB.slice(0, 3), { old: 2 }); hud(WHO, '1週間に'); top(t, '100デシベルは', '20分', RED, 0.4); return S; }];
const s110 = (t, d) => { DIM(); K.cols(t, DB, { old: 3 }); hud(WHO, '1週間に'); top(t, '110デシベルは', '2分半', RED, 0.2); return S; };
const s79 = [(t, d) => { shot('den', t, d, 1.0, 1.05, YU(t), YU(t)); shu(t, 0.75, '_iya'); chr(nori(t), { x: 540, y: 1800, h: 1040, sy: breathe(t) }); hud('総務省の調査（平日・往復）', '2021年'); top(t, '通勤・通学の 往復', '平均 79分', GOLD, 0.15); return S; }, (t, d) => { DIM('gate', 0.42); K.big(t, '395分', '79分 × 5日', { lab: '月〜金で', col: GOLD, y: 430, size: 190 }); hud('単純計算', '1週間'); return S; }];
function haco(t, s) { const e = $g('hac'); e.style.opacity = 1; const c = $g('hacg').children; for (let i = 0; i < 20; i++) { const u = s ? 1 : clamp((t - i * 0.07) / 0.15); c[i].style.setProperty('--w', (1 - u) * 100 + '%'); } }
const s20 = [(t, d) => { shot('den', t, d, 1.05, 1.1, YU(t), YU(t)); shu(t, 0.7); chr(nori(t), { x: 540, y: 1800, h: 1040, sy: breathe(t) }); nami(t, 540, 860, 0.95); hud('ドライヤーなみの 音で', '100デシベル'); return S; }, (t, d) => { DIM(); haco(t); hud('395分 ÷ 20分（単純計算）', '1週間で'); return S; }];
const sSe = [(t, d) => { shot('gate', t, d, 1.0, 1.06); [['p_iya', 170, 1700, 900], ['q_iya', 400, 1740, 900], ['t_iya', 690, 1740, 880], ['r_iya', 920, 1700, 930]].forEach(([k, x, y, h], i) => chr(k, { x, y, h, sy: breathe(t + i) })); hud('12〜34歳', '世界の 若者'); return S; }, (t, d) => { DIM('gate', 0.42); K.big(t, '6.7億〜13.5億人', '耳を いためる おそれ（推計）', { lab: '世界で', col: RED, y: 440, size: 116 }); hud('BMJ Global Health の研究', '2022年'); return S; }];
const sKek = [(t, d) => { shot('den', t, d, 1.0, 1.05, YU(t), YU(t)); shu(t, 0.7); chr('o_itai', { x: 540 + shake(t, 2), y: 1800, h: 1040, sy: breathe(t) }); nami(t, 540, 860, 0.95); hud('100デシベルの 場合', '月〜金'); return S; }, (t, d) => { DIM('den', 0.4); K.big(t, '約20週間分', '', { lab: '結果：たった 1週間で 耳の', col: RED, y: 440, size: 168 }); hud('395分 ÷ 20分（単純計算）', '1週間で'); return S; }];
// 耳の細胞（毛の列）：k＝たおれる割合
function ke(t, k) { const e = $g('ke'); e.style.opacity = 1; const c = $g('keg').children; for (let i = 0; i < 24; i++) { const d = ((i * 7) % 24) / 24 < k; c[i].style.transform = `rotate(${d ? 62 + (i % 3) * 8 : Math.sin(t * 5 + i * 0.5) * 7}deg)`; c[i].style.background = d ? '#7a6a6a' : 'linear-gradient(#ffd0b0,#f08a6a)'; } }
const sSai = [(t, d) => { DIM('heya', 0.36); ke(t, 0.75 * clamp(t / (d * 0.8))); hud('音を 感じる 細胞（イメージ図）', '耳の奥'); return S; }, (t, d) => { shot('heya', t, d, 1.0, 1.06); chr('o_nani', { x: 540, y: 1750, h: 980, sy: breathe(t) }); bub('nani', 560, 720, t, 0.15); hud('音を 感じる 細胞は', 'WHO'); top(t, 'こわれると', '戻らない ことがある', RED, 0.15); return S; }, (t, d) => { shot('heya', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.7); chr('o_sage', { x: 540, y: 1800, h: 1000, sy: breathe(t) }); const e = $g('onr'); e.style.opacity = 1; const v = lerp(100, 60, ease(clamp((t - 0.15) / (d * 0.55)))); $g('onb').style.width = v + '%'; $g('onb').style.background = v > 80 ? '#ff4a3a' : v > 62 ? '#ffc23a' : '#5ae07a'; $g('ont').textContent = '音量 ' + Math.round(v) + '%'; hud('WHOの すすめ', '最大の 60%まで'); return S; }];
const sAsk = (t, d) => { shot('den', t, d, 1.0, 1.03, YU(t), YU(t)); shu(t, 0.75); chr(nori(t), { x: 540, y: 1960, h: 1200, sy: breathe(t) }); nami(t, 540, 960, 1.05); return S; };

film({
  dir: '../assets/real0887/', bg: ['den', 'gate', 'heya'],
  sp: ['o_nori1', 'o_nori2', 'o_itai', 'o_odo', 'o_miru', 'o_nani', 'o_sage', 'o_walk1', 'o_walk2', 'o_walk3', 'o_walk4', ...['p', 'q', 'r', 't'].flatMap(k => [k + '_tsuri', k + '_iya']), 'prop_dryer'],
  bubs: { nani: ['え？ なんて？', '#20242c', '#fff'] },
  css: `#gfx #nami{position:absolute;width:2px;height:2px;overflow:visible;opacity:0;filter:drop-shadow(0 0 14px rgba(255,90,60,.7))}
#gfx #nok{position:absolute;width:440px;padding:16px 28px 24px;border-radius:30px;background:rgba(16,20,30,.9);border:5px solid #fff;box-sizing:border-box;color:#fff;font-weight:900;text-align:center;font-size:36px;opacity:0;box-shadow:0 16px 36px rgba(0,0,0,.45)}#gfx #nokv{font-size:112px;line-height:1.1}#gfx #nokt{height:26px;border-radius:13px;background:rgba(255,255,255,.2);overflow:hidden}#gfx #nokb{height:100%}
#gfx .ky{position:absolute;top:830px;width:150px;height:150px;border-radius:30px;background:rgba(255,255,255,.22);border:5px solid #fff;box-sizing:border-box;color:#fff;font-size:88px;font-weight:900;display:flex;align-items:center;justify-content:center;opacity:0}#gfx .ky.on{background:#ff5a48}
#gfx #hac{position:absolute;left:110px;top:330px;width:860px;opacity:0;color:#fff;font-weight:900;text-align:center;font-size:52px;text-shadow:0 4px 14px rgba(0,0,0,.7)}#gfx #hacg{display:grid;grid-template-columns:repeat(5,1fr);gap:22px 26px;margin-bottom:22px}#gfx #hacg i{height:104px;border:7px solid #fff;border-radius:18px;padding:7px;box-sizing:border-box;background:rgba(200,50,40,.55);display:block}#gfx #hacg i:before{content:"";display:block;height:100%;width:var(--w,100%);border-radius:7px;background:#5ae07a}
#gfx #ke{position:absolute;left:90px;top:430px;width:900px;height:520px;border-radius:40px;background:linear-gradient(#5a2a34,#8a3a44);border:7px solid #fff;box-sizing:border-box;opacity:0;overflow:hidden}#gfx #keg{position:absolute;left:30px;right:30px;bottom:110px;height:260px;display:flex;justify-content:space-between}#gfx #keg i{width:20px;height:100%;border-radius:10px;transform-origin:50% 100%;display:block}#gfx #ke:after{content:"";position:absolute;left:0;right:0;bottom:0;height:125px;background:#d87a6a;border-radius:60px 60px 0 0}
#gfx #onr{position:absolute;left:120px;top:500px;width:840px;opacity:0;color:#fff;font-weight:900;text-align:center;font-size:92px;text-shadow:0 4px 14px rgba(0,0,0,.7)}#gfx #ont2{height:80px;border-radius:40px;border:8px solid #fff;background:rgba(0,0,0,.35);overflow:hidden;box-sizing:border-box;margin-top:20px}#gfx #onb{height:100%}`,
  html: `<svg id="nami"></svg><div id="nok">耳の 残り時間<div id="nokv"></div><div id="nokt"><div id="nokb"></div></div></div>` + [0, 1, 2, 3, 4].map(i => `<div class="ky" id="ky${i}" style="left:${105 + i * 180}px">♪</div>`).join('') + `<div id="hac"><div id="hacg">${'<i></i>'.repeat(20)}</div>約20週間分を 使った</div><div id="ke"><div id="keg">${'<i></i>'.repeat(24)}</div></div><div id="onr"><div id="ont"></div><div id="ont2"><div id="onb"></div></div></div>`, ids: ['nami', 'nok', 'ky0', 'ky1', 'ky2', 'ky3', 'ky4', 'hac', 'ke', 'onr'], shot0, start: 3.5,
  plan: [
    ['耳の1週間分は、', s5[0]],
    ['たった5曲で<br>なくなっていた。', s5[1]],
    ['月曜の朝、<br>会社に着く前に', sGetu[0]],
    ['使い切っている。', sGetu[1]],
    ['WHOが出している、<br>耳を守れる', sWho[0]],
    ['時間の目安がある。', sWho[1]],
    ['80デシベルなら、', s80[0]],
    ['1週間に40時間まで<br>聴ける。', s80[1]],
    ['90デシベルに<br>上げると、', s90[0]],
    ['一気に4時間。', s90[1]],
    ['100デシベル。<br>ドライヤーと同じ音なら、', s100[0]],
    ['1週間で20分。', s100[1]],
    ['110デシベルは、<br>たったの2分半。', s110],
    ['通勤の往復は、<br>平均79分。', s79[0]],
    ['5日で395分。', s79[1]],
    ['ずっと100デシベルなら、', s20[0]],
    ['1週間で約20週間分を<br>使っている。', s20[1]],
    ['世界で、耳をいためる<br>聴き方をしている若者は、', sSe[0]],
    ['6億7,000万〜<br>13億5,000万人（推計）。', sSe[1]],
    ['結果：大音量の通勤<br>1週間で、', sKek[0]],
    ['耳の約20週間分を<br>使っていた。', sKek[1]],
    ['こわれた耳の細胞は、', sSai[0]],
    ['元に戻らないことがある。', sSai[1]],
    ['音量は、<br>最大の60%まで。', sSai[2]],
    ['イヤホンの音量、<br>いつも何%？', sAsk],
  ],
  narr: { 'WHO': 'ダブリューエイチオー', '20週間分': 'にじゅっしゅうかんぶん', '1週間分': 'いっしゅうかんぶん', '1週間': 'いっしゅうかん', '5曲': 'ごきょく', '80デシベル': 'はちじゅうデシベル', '90デシベル': 'きゅうじゅうデシベル', '100デシベル': 'ひゃくデシベル', '110デシベル': 'ひゃくじゅうデシベル', '40時間': 'よんじゅうじかん', '4時間': 'よじかん', '20分': 'にじゅっぷん', '2分半': 'にふんはん', '79分': 'ななじゅうきゅうふん', '395分': 'さんびゃくきゅうじゅうごふん', '5日で': 'いつかで', '6億7,000万〜': 'ろくおくななせんまんから', '13億5,000万人': 'じゅうさんおくごせんまんにん', '大音量': 'だいおんりょう', '何%': 'なんパーセント', '聴ける': 'きける', '聴き方': 'ききかた', '元に': 'もとに', '最大の': 'さいだいの', '一気に': 'いっきに' },
  send: 'イヤホンから音がもれてる友だちに、耳の残り0分 って送って。',
  note: '大音量＝100デシベルと決めた場合の単純計算です（1曲4分、395分÷週20分＝約20）。実際の音の大きさは、スマホとイヤホンの組み合わせで変わります。WHOの目安をこえた人が、みんな耳を悪くするという意味ではありません。聞こえにくさや耳鳴りが続くときは、耳鼻科で相談してください。人物は架空です',
  src: 'WHO Deafness and hearing loss: Safe listening／Dillard LK ほか BMJ Global Health 2022;7:e010501（12〜34歳）／総務省 令和3年社会生活基本調査',
  meta: {
    id: '0887', v2: true,
    hookLine: '満員電車で、耳の残り時間が20分から一気に0になる。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: 'イヤホンの音を、ずっと大音量にしてたら？',
    titleHtml: 'イヤホンの音を、<br>ずっと大音量に<br>してたら？',
    mood: 'tension', seed: 887, hits: [0.1, [1, 1.2]], risers: [[10]], impacts: [[1, 1.2], [9, 0.4], [11, 0.4], [12, 0.3], [18, 0.1], [20, 0.1]],
    sfx: [[0, 'buzz'], [[1, 0.1], 'meter', 0.8], [[21, 0.2], 'buzz']],
    ask: 'イヤホンの音量、いつも何%？',
    hashtags: ['もしもラボ', 'イヤホン', '難聴', '通勤', '人体の限界'],
    endStats: [['100デシベルの 目安', '1週間に 20分', 'WHO'], ['通勤の 往復', '平均79分', '2021年'], ['通勤 1週間で', '耳の 約20週間分', '単純計算']],
    sources: '出典：WHO、Dillard ほか BMJ Global Health 2022、総務省<br>※100デシベルで聴いた場合の単純計算',
  },
});
