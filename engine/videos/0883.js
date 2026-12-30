import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも余った有給を、会社が買い取ったら？（台本 S310・リアル版）
// 背景 engine/real/0883/scenes.py（オフィス・社長室・飲食の店）、人物 sprites.py（社員・同僚・社長・部長・店員）
// 叩くのは仕組み（余ってもタダ）。紙幣の絵柄は出さない。今の法律では買い上げの予約はできないと必ず出す

const SRC = '厚労省の調査（30人以上の会社）', DIM = (b = 'off', k = 0.34) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const SH = { x: 540, y: 1520, h: 900, clip: 1165 };
// 有給の札 → 1万円札に裏返りながら飛ぶ（i＝何枚目、ph＝0〜1、出どころ→行き先）
function fuda(i, ph, x0, y0, x1, y1, hg = 200) {
  const e = $g('fu' + i), on = ph > 0 && ph < 1; e.style.opacity = on ? Math.min(1, ph * 8, (1 - ph) * 8) : 0; if (!on) return;
  const u = ease(ph), x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(ph * Math.PI) * hg, c = Math.cos(ph * Math.PI * 1.0 / 0.55 > Math.PI ? Math.PI : ph * Math.PI / 0.55), ura = c < 0;
  e.className = 'fu' + (ura ? ' en' : ''); if (e._u !== ura) { e.innerHTML = ura ? '1万円' : '有給'; e._u = ura; }
  e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.transform = `translate(-50%,-50%) rotate(${Math.sin(i * 2.3) * 14 * (1 - ph)}deg) scaleX(${Math.max(0.08, Math.abs(c))})`;
}
const nagare = (t, x0, y0, x1, y1, n = 8, v = 0.75, hg = 200) => { for (let i = 0; i < n; i++) fuda(i, (t * v + i / n) % 1, x0 + (i % 3) * 60 - 60, y0 + (i % 2) * 50, x1, y1, hg); };
// カレンダー（n＝残っている有給の数）
function koyomi(x, y, w, n, lab = '12月', op = 1) { const e = $g('koy'); e.style.opacity = op; Object.assign(e.style, { left: x + 'px', top: y + 'px', transform: `translate(-50%,-50%) scale(${w / 460})` }); $g('koyh').textContent = lab; const c = $g('koyg').children; for (let i = 0; i < 28; i++) c[i].className = [8, 9, 15, 16, 22, 23].indexOf(i) >= 0 && [8, 9, 15, 16, 22, 23].indexOf(i) < n ? 'yu' : ''; }
function shot0(t) { shot('off', t, 3.6, 1.0, 1.05); chr(Math.sin(t * 13) > 0 ? 's_ase' : 's_ase2', { x: 850, y: 1800, h: 1000, sy: breathe(t, 1.6) }); chr('o_uke', { x: 290, y: 1850, h: 760, sy: breathe(t), ...hop(t, 0.1, 0.3, 20) }); koyomi(250, 925, 400, 6 - Math.floor(t * 2) % 4); nagare(t + 2, 330, 960, 520, 1400, 6, 0.7, 190); return S; }
const s97 = [(t, d) => { DIM('off', 0.42); nagare(t + 3, 120, 900, 960, 900, 7, 0.45, 90); K.big(t, '約9万7,000円', '有給 5.7日分', { lab: '1人', col: GOLD, y: 430, size: 146 }); hud('単純計算', '1年'); return S; }, (t, d) => { shot('sha', t, d, 1.0, 1.1); chr(Math.sin(t * 13) > 0 ? 's_ase' : 's_ase2', { ...SH, sy: breathe(t, 1.6) }); top(t, '払うのは', '会社', RED, 0.15); return S; }];
const sTano = [(t, d) => { shot('off', t, d, 1.0, 1.05); chr('s_mae', { x: 700, y: 1740, h: 980, sy: breathe(t) }); chr('o_think', { x: 290, y: 1740, h: 940, sy: breathe(t + 0.4) }); hud('買い取りが 始まった', '次の朝'); return S; }, (t, d) => { shot('off', t, d, 1.05, 1.12, 0.2, 0.2); chr(Math.sin(t * 9) > 0 ? 's_onegai' : 's_onegai2', { x: 720, y: 1760, h: 1010, sy: breathe(t) }); chr('o_bikkuri', { x: 270, y: 1760, h: 960, sy: breathe(t + 0.4), ...hop(t, 0.2, 0.3, 26) }); bub('tano', 640, 700, t, 0.1); return S; }];
// 有給18枚。n＝使った数
function masu(t, n, s) { const e = $g('masu'); e.style.opacity = 1; const c = $g('masug').children; for (let i = 0; i < 18; i++) { const u = clamp((t - i * 0.03) / 0.2); c[i].style.opacity = s ? 1 : u; c[i].style.setProperty('--w', clamp(n - i) * 100 + '%'); c[i].style.transform = `scale(${s ? 1 : 0.6 + 0.4 * easeBack(u)})`; } }
const s18 = [(t, d) => { DIM(); masu(t, 0); hud(SRC, '2026年'); return S; }, (t, d) => { DIM(); masu(9, 0, 1); hud(SRC, '2026年'); top(t, '1年で もらえる 有給', '平均 18.0日', GOLD, 0.05); return S; }];
const s12 = [(t, d) => { DIM(); masu(9, 12.3 * ease(clamp(t / (d * 0.7))), 1); hud(SRC, '2026年'); top(t, '使った 有給', '12.3日', BLUE, 0.5); return S; }, (t, d) => { shot('off', t, d, 1.0, 1.05); chr('n_mae', { x: 330, y: 1730, h: 900, sy: breathe(t) }); chr('o_yoro', { x: 740, y: 1740, h: 950, sy: breathe(t), ...hop(t, 0.1, 0.32, 36) }); hud(SRC, '1984年〜'); return S; }, (t, d) => { DIM(); masu(9, 12.3, 1); const q = $g('masug').children; for (let i = 12; i < 18; i++) q[i].style.transform = `scale(${1 + 0.08 * Math.sin(t * 9 + i)})`; hud('18.0日 − 12.3日', '1年'); top(t, 'まだ 余っている', '5.7日', RED, 0.1); return S; }];
const s17 = [(t, d) => { shot('off', t, d, 1.0, 1.06); chr('o_hataraku', { x: 540, y: 1740, h: 960, sy: breathe(t, 1.4), lift: Math.abs(Math.sin(t * 7)) * 10 }); hud('厚労省の調査（月34万600円）', '2025年'); return S; }, (t, d) => { DIM(); K.big(t, '約1万7,000円', '34万600円 ÷ 20日', { lab: '1日分の 給料', col: GOLD, y: 430, size: 140 }); hud('単純計算', '平均'); return S; }];
const ROW = [['1日分の 給料', '約1万7,000円'], ['余った 有給', '× 5.7日']];
const sSum = [(t, d) => { DIM(); K.sheet(t, '会社への 請求書', ROW, { n: 2, y: 370, go: t > d * 0.45 ? ['1人', '約9万7,000円'] : null, last: t > d * 0.45 ? t - d * 0.45 : 9 }); hud('単純計算', '1人分'); return S; }, (t, d) => { shot('sha', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.55); chr('s_ase2', { ...SH, sy: breathe(t, 1.6), dark: 0.7 }); K.big(t, '約970万円', '社員 100人の会社', { lab: '毎年', col: RED, y: 300, size: 170 }); hud('単純計算', '100人分'); return S; }];
const bw = (t, x0, x1, d) => chr('b_walk' + (1 + Math.floor(t / 0.15) % 4), { x: lerp(x0, x1, t / d), y: 1750, h: 960, lift: -bob(t, 3.3, 10) });
const sBu = [(t, d) => { shot('off', t, d, 1.0, 1.05); bw(t, 150, 480, d); chr('n_mae', { x: 860, y: 1700, h: 860, sy: breathe(t) }); hud('有給 使ってください', '次の週'); return S; }, (t, d) => { shot('off', t, d, 1.05, 1.1, 0.2, 0.3); chr('n_odo', { x: 880, y: 1700, h: 860, sy: breathe(t) }); chr('o_bikkuri', { x: 620, y: 1710, h: 900, sy: breathe(t) }); bw(t, 130, 330, d); return S; }];
const sIma = (t, d) => { shot('off', t, d, 1.0, 1.06); chr('n_te', { x: 860, y: 1700, h: 860, sy: breathe(t), ...hop(t, d * 0.5, 0.3, 30) }); chr('o_te', { x: 620, y: 1710, h: 900, sy: breathe(t), ...hop(t, d * 0.62, 0.3, 30) }); chr(Math.sin(t * 17) > 0 ? 'b_iu' : 'b_iu2', { x: 260, y: 1760, h: 980, sy: breathe(t) }); bub('ima', 330, 720, t, 0.05); return S; };
const MB = [['ぜんぶの 仕事', 0.685, BLUE, '68.5%'], ['宿・飲食', 0.581, RED, '58.1%']];
const sMise = [(t, d) => { shot('mise', t, d, 1.0, 1.05); chr(Math.floor(t / 0.3) % 2 ? 'c_isogu1' : 'c_isogu2', { x: 540 + Math.sin(t * 2.2) * 120, y: 1480, h: 900, clip: 1050, sy: breathe(t, 1.5) }); hud('有給の 取得率', '2026年'); return S; }, (t, d) => { shot('mise', t, d, 1.06, 1.12); chr(Math.floor(t / 0.3) % 2 ? 'c_isogu1' : 'c_isogu2', { x: 540 + Math.sin(t * 2.6 + 1) * 160, y: 1480, h: 900, clip: 1050, sy: breathe(t, 1.5) }); hud(SRC, '2026年'); top(t, '有給が いちばん 使えていない', '宿と飲食', GOLD, 0.1); return S; }, (t, d) => { DIM('mise'); K.bars(t, MB, { y: 420, max: 850 }); hud(SRC, '取得率'); return S; }];
const sHo = [(t, d) => { shot('sha', t, d, 1.0, 1.05); chr('s_sumashi', { ...SH, sy: breathe(t) }); hud('労働基準法 第39条', '今の法律'); return S; }, (t, d) => { shot('sha', t, d, 1.05, 1.1); chr('s_ase', { ...SH, x: 720, sy: breathe(t) }); koyomi(250, 720, 380, 6); nagare(t + 2, 640, 900, 300, 760, 4, 0.7, 120); hud('先に 買い取りの 約束をする', '今の法律'); return S; }, (t, d) => { DIM('sha', 0.4); K.paper(t, 0.05, 540, 690, 780, 460, '<b style="margin-top:50px;font-size:50px">労働基準法 第39条</b><i></i><b style="margin-top:44px;font-size:50px">買い取って 休ませない</b><b style="font-size:130px;color:#c8322e;margin-top:4px">ダメ</b>', -3); hud('消えた分・退職のときなどは 例外', '今の法律'); return S; }];
const sKek = [(t, d) => { shot('off', t, d, 1.0, 1.05); [['n_mae', 190, 860], ['o_think', 540, 930], ['c_isogu2', 890, 900]].forEach(([k, x, h], i) => chr(k, { x, y: 1740, h, sy: breathe(t + i) })); hud('会社で 働く人', '毎年'); return S; }, (t, d) => { DIM('off', 0.42); K.big(t, '約9万7,000円', '分の 休み', { lab: '結果：1人あたり', col: RED, y: 430, size: 146 }); hud('単純計算', '毎年'); return S; }, (t, d) => { shot('off', t, d, 1.0, 1.06); koyomi(540, 640, 560, 6); chr('o_hataraku', { x: 540, y: 1800, h: 860, sy: breathe(t, 1.4) }); top(t, '使われずに 残った 有給', '5.7日', RED, 0.2); return S; }];
const sTada = [(t, d) => { shot('sha', t, d, 1.0, 1.06); chr('s_sumashi', { ...SH, sy: breathe(t) }); return S; }, (t, d) => { shot('sha', t, d, 1.06, 1.14); chr('s_sumashi', { ...SH, sy: breathe(t) }); top(t, '有給が 余っても、会社は', '0円', GOLD, 0.2); return S; }];
const sAsk = (t, d) => { shot('off', t, d, 1.0, 1.03); chr('s_ase2', { x: 850, y: 1800, h: 1000, sy: breathe(t) }); chr('o_uke', { x: 290, y: 1850, h: 760, sy: breathe(t) }); koyomi(250, 860, 400, 6); return S; };

film({
  dir: '../assets/real0883/', bg: ['off', 'sha', 'mise'],
  sp: ['o_bikkuri', 'o_uke', 'o_yoro', 'o_think', 'o_hataraku', 'o_te', 'n_mae', 'n_te', 'n_odo', 's_ase', 's_ase2', 's_onegai', 's_onegai2', 's_mae', 's_sumashi', 'b_walk1', 'b_walk2', 'b_walk3', 'b_walk4', 'b_iu', 'b_iu2', 'c_isogu1', 'c_isogu2'],
  bubs: { tano: ['頼むから、休んでくれ', '#fff', '#c84a4a'], ima: ['今日 休める人！', '#20242c', '#fff'] },
  css: `#gfx .fu{position:absolute;width:150px;height:96px;border-radius:12px;background:#fff;border:6px solid #d8443a;box-sizing:border-box;color:#d8443a;font-size:46px;font-weight:900;display:flex;align-items:center;justify-content:center;opacity:0;box-shadow:0 10px 22px rgba(0,0,0,.35)}#gfx .fu.en{width:190px;background:#e8dcb4;border-color:#8a7a48;color:#5a4a20}
#gfx #koy{position:absolute;width:460px;padding:0 22px 24px;border-radius:22px;background:#fbfaf4;box-sizing:border-box;box-shadow:0 20px 44px rgba(0,0,0,.45);opacity:0}#gfx #koyh{margin:0 -22px 16px;padding:12px 0;border-radius:22px 22px 0 0;background:#d8443a;color:#fff;text-align:center;font-size:52px;font-weight:900}
#gfx #koyg{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}#gfx #koyg i{height:58px;border-radius:8px;background:#e6e3d8;display:flex;align-items:center;justify-content:center;font-style:normal}#gfx #koyg i.yu{background:#d8443a}#gfx #koyg i.yu:after{content:"休";color:#fff;font-size:34px;font-weight:900}
#gfx #masu{position:absolute;left:90px;top:360px;width:900px;opacity:0}#gfx #masug{display:grid;grid-template-columns:repeat(6,1fr);gap:18px}#gfx #masug i{position:relative;height:150px;border-radius:18px;background:#d8443a;overflow:hidden;display:flex;align-items:center;justify-content:center;font-style:normal;color:#fff;font-size:46px;font-weight:900;box-shadow:0 8px 20px rgba(0,0,0,.3)}#gfx #masug i:before{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--w,0%);background:#4a78b8}#gfx #masug i:after{content:"有給";position:relative}`,
  html: `<div id="koy"><div id="koyh"></div><div id="koyg">${'<i></i>'.repeat(28)}</div></div><div id="masu"><div id="masug">${'<i></i>'.repeat(18)}</div></div>` + Array.from({ length: 8 }, (_, i) => `<div class="fu" id="fu${i}"></div>`).join(''), ids: ['koy', 'masu', ...Array.from({ length: 8 }, (_, i) => 'fu' + i)], shot0, start: 3.6,
  plan: [
    ['1人 約9万7,000円。', s97[0]],
    ['払うのは、会社。', s97[1]],
    ['次の朝、社長が言う。', sTano[0]],
    ['頼むから、<br>休んでくれ。', sTano[1]],
    ['有給は、1年で', s18[0]],
    ['平均18.0日もらえる<br>（2026年 国の調査）。', s18[1]],
    ['使ったのは、12.3日。', s12[0]],
    ['過去最多なのに、', s12[1]],
    ['まだ5.7日余っている。', s12[2]],
    ['1日分の給料は、', s17[0]],
    ['平均 約1万7,000円。', s17[1]],
    ['5.7日で、<br>約9万7,000円。', sSum[0]],
    ['100人の会社なら、<br>約970万円。', sSum[1]],
    ['部長が、<br>有給の紙を持って', sBu[0]],
    ['席を回りはじめる。', sBu[1]],
    ['今日休める人、いない？', sIma],
    ['いちばん使えて<br>いないのは、', sMise[0]],
    ['宿と飲食の仕事。', sMise[1]],
    ['取得率は58.1%。', sMise[2]],
    ['でも今の法律では、', sHo[0]],
    ['会社が先にお金で<br>買い取って、', sHo[1]],
    ['休ませないのはダメ。', sHo[2]],
    ['結果：毎年1人', sKek[0]],
    ['約9万7,000円分の休みが、', sKek[1]],
    ['使われずに残っていた。', sKek[2]],
    ['会社が止めなかったのは、', sTada[0]],
    ['余ってもタダだったから。', sTada[1]],
    ['有給、今年は<br>何日残ってる？', sAsk],
  ],
  narr: { '9万7,000円分': 'きゅうまんななせんえんぶん', '9万7,000円': 'きゅうまんななせんえん', '1万7,000円': 'いちまんななせんえん', '970万円': 'きゅうひゃくななじゅうまんえん', '1人': 'ひとり', '100人': 'ひゃくにん', '18.0日': 'じゅうはちにち', '12.3日': 'じゅうにてんさんにち', '5.7日': 'ごてんななにち', '1日分': 'いちにちぶん', '1年で': 'いちねんで', '何日': 'なんにち', '今日': 'きょう', '余って': 'あまって', '頼むから': 'たのむから', '過去最多': 'かこさいた', '宿と': 'やどと', '取得率': 'しゅとくりつ', '次の朝': 'つぎのあさ' },
  send: '有給が余ってる同僚に、9万7,000円 って送って。',
  note: '1人9万7,000円は、国の調査の平均どうしをかけた単純計算です（月34万600円÷20日×5.7日）。残った有給は、次の年に繰り越せる分も入っています。今の法律では、会社が先に買い取る約束をして休ませないことはできません（時効で消えた分や、退職のときに残った分などは例外）。人物は架空です',
  src: '厚生労働省 令和8年就労条件総合調査（常用30人以上の会社）・令和7年賃金構造基本統計調査／労働基準法 第39条／鹿児島労働局・福井県の労働相談の解説',
  meta: {
    id: '0883', v2: true,
    hookLine: 'カレンダーからはがれた有給が、1枚ずつ1万円札に変わっていく。',
    series: '大人の本音', hookType: 'H2', cat: '仕事・会社',
    title: 'もしも余った有給を、会社が買い取ったら？',
    titleHtml: 'もしも余った<br>有給を、会社が<br>買い取ったら？',
    mood: 'hopeful', seed: 883, hits: [0.1, [0, 0.1]], risers: [[10]], impacts: [[0, 0.1], [8, 0.1], [12, 0.1], [21, 0.1], [23, 0.1]],
    sfx: [[0, 'whoosh'], [[3, 0.1], 'whoosh'], [[26, 0.2], 'poof']],
    ask: '有給、今年は何日残ってる？',
    hashtags: ['もしもラボ', '有給', '会社員', '給料', '大人の本音'],
    endStats: [['余った 有給', '5.7日', '2026年・平均'], ['お金に すると', '約9万7,000円', '1人・単純計算'], ['100人の 会社', '約970万円', '単純計算']],
    sources: '出典：厚生労働省 就労条件総合調査・賃金構造基本統計調査<br>※平均どうしの単純計算',
  },
});
