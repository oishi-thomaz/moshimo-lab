import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, view, shot, chr, screenRect, plate, bob, breathe, pop, frames, makeGfx, onFrame, $g, bub, hearts, wrap, loadReal, TEX } from '../real.js';

// もしもカスハラ客に、出禁のハンコが押せたら？ リアル版の見本（2026/12/12 ゆうと：これからこれでいこう）
// 背景は Blender（engine/real/0692r/scenes.py）、人物はいつもの箱の人形をブレンダーの光で描いた透過PNG（sprites.py）。
// 素材は bash tools/real-assets.sh 0692r で engine/assets/real0692r/ にできる。共通の部品は engine/real.js、作り方は docs/REAL.md

const GOLD = '#ffd27a', MINT = '#7ff0c8', RED = '#ff5a5a';
const DIR = '../assets/real0692r/';
const BG = ['storeF', 'storeC', 'shop_mart', 'shop_super', 'shop_kippu', 'home'];
const SP = ['oji_yell1', 'oji_yell2', 'oji_yellm1', 'oji_yellm2', 'oji_frozen', 'oji_walk1', 'oji_walk2', 'oji_walk3', 'oji_walk4', 'oji_stop', 'oji_kekka', 'oji_crown0', 'oji_crown1', 'oji_crown2', 'oji_homeyell', 'oji_homestop', 'clerk_down', 'clerk_smile1', 'clerk_smile2', 'clerk_kekka', 'q0', 'q1', 'q2', 'tsuma', 'hanko'];

// ---------- 吹き出し・図解 ----------
makeGfx({
  bubs: { dogeza: ['土下座し…', '#d01c28', '#fff'], fuman: ['客なら 何を言ってもいい？', '#2a1a00', '#ffd27a'], yawara: ['ありがとうございます♪', '#2a6a3a', '#fff'],
    oi: ['おい！', '#d01c28', '#fff'], futo: ['…ふと止まる', '#fff', '#464c5c'], gaman: ['ずっと 我慢していた', '#fff', '#3c8c5a'], kami: ['お客様は 神様', '#2a1a00', '#fff'],
    oukan: ['紙の 王冠', '#2a1a00', '#ffd27a'], ichibu: ['一部の店 だけ？', '#fff', '#464c5c'] },
  css: `
#gfx .map{position:absolute;left:90px;right:90px;top:330px;height:760px;border-radius:40px;background:#9ab88a;opacity:0;overflow:hidden;
  box-shadow:0 24px 60px rgba(0,0,0,.45)}
#gfx .map .rd{position:absolute;background:#d8d4c8}
#gfx .map .ic{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:20px;box-shadow:0 8px 0 rgba(0,0,0,.18)}
#gfx .map .pin{position:absolute;left:50%;top:50%;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:#e0262f;box-shadow:0 8px 20px rgba(0,0,0,.35)}
#gfx .crowd{position:absolute;left:80px;right:80px;top:380px;display:grid;grid-template-columns:repeat(10,1fr);gap:22px 14px;opacity:0}
#gfx .crowd .w{height:120px;position:relative}
#gfx .crowd .w:before{content:"";position:absolute;left:50%;top:0;width:44px;height:44px;margin-left:-22px;border-radius:12px;background:#f1c9a5}
#gfx .crowd .w:after{content:"";position:absolute;left:50%;top:50px;width:64px;height:66px;margin-left:-32px;border-radius:12px;background:var(--c)}
`,
  html: `<div class="map" id="map"><div class="rd" style="left:0;right:0;top:46%;height:8%"></div><div class="rd" style="top:0;bottom:0;left:46%;width:8%"></div><div class="pin" id="pin"></div></div><div class="crowd" id="crowd"></div>`,
  ids: ['map', 'crowd'],
});
const ICONC = ['#7a5ab0', '#dc7828', '#286eb4', '#3a9a5a', '#c84a6a', '#d8b23a', '#5a8ac8', '#9a6a4a'];
const ICONS = ICONC.map((c, i) => { const d = document.createElement('div'); d.className = 'ic'; const a = i / 8 * Math.PI * 2 + 0.4; d.style.left = (50 + Math.cos(a) * 33) + '%'; d.style.top = (50 + Math.sin(a) * 33) + '%'; d.style.background = c; $g('map').appendChild(d); return d; });
const CROWD = []; for (let i = 0; i < 30; i++) { const d = document.createElement('div'); d.className = 'w'; d.style.setProperty('--c', i < 3 ? '#e0262f' : '#7a7f8c'); $g('crowd').appendChild(d); CROWD.push(d); }

// ---------- 場面 ----------
const TP = 0.4;
const FCLIP = 1460;   // storeF：カウンターの手前の線（おじさんの腰から下を隠す）
const CCLIP = 1140;   // storeC：カウンターの奥の線（店員の腰から下を隠す）
const yellFrame = (t, m) => (Math.floor(t / 0.12) % 2 ? (m ? 'oji_yellm2' : 'oji_yell2') : (m ? 'oji_yellm1' : 'oji_yell1'));
function ojiFront(t, mark, o = {}) { chr(yellFrame(t, mark), Object.assign({ x: 560, y: 1980, h: 1500, clip: FCLIP, sy: breathe(t) }, o)); }
function hanko(t, t0, x, y) { // 上から降りてきて、おでこにドン
  let dy; const dur = 0.25;
  if (t < t0 - dur) dy = 700; else if (t < t0) dy = 700 * (1 - ease((t - (t0 - dur)) / dur)); else if (t < t0 + 0.12) dy = 0; else dy = 500 * easeOut((t - t0 - 0.12) / 0.4);
  chr('hanko', { x, y: y - dy, h: 900, op: t < t0 + 0.5 ? 1 : fade(t, 0, t0 + 0.8, 0.3) });
}
function s0(t) {
  shot('storeF', t, 3.4, 1.0, 1.04, 0, 0, 0, 0.05);
  ojiFront(t, t >= TP, { lift: t >= TP && t < TP + 0.15 ? -10 : 0 });
  if (t < TP + 0.9) hanko(t, TP, 600, 760);
  el.flash.style.opacity = t > TP && t < TP + 0.1 ? 0.3 : 0;
  return S;
}
function sKatamaru(t) { // 3.4〜8.6
  shot('storeF', t, 5.2, 1.04, 1.09, 0, 0.05, 0.05, 0.12);
  chr('oji_frozen', { x: 560, y: 1980, h: 1500, clip: FCLIP, sy: 1 + 0.004 * Math.sin(t * 30) });
  bub('dogeza', 760, 520, t, 0.15);
  return S;
}
function sFuman(t) { // 8.6〜15.0
  shot('storeC', t, 6.4, 1.0, 1.06, 0, 0, 0, 0.05);
  chr('clerk_down', { x: 540, y: 1560, h: 1000, clip: CCLIP, sy: breathe(t, 0.6) });
  bub('fuman', 540, 560, t, 0.4);
  return S;
}
const SHOPS = ['shop_mart', 'shop_super', 'shop_kippu'];
const DOOR = [[280, 760, 540, 540], [280, 760, 540, 540], [400, 895, 290, 215]];
// 出禁になった入口：灰色の板と出禁のマーク（人物より奥に描く）
const DOORM = plate('#464a54', 1.5); const STAMPM = plate('#fff', 1.6);
onFrame(() => { DOORM.material.opacity = 0; STAMPM.material.opacity = 0; });
function sShop(i, d) { return t => {
  shot(SHOPS[i], t, d, 1.0, 1.05, 0, 0, 0, 0.05);
  const t0 = d * 0.45; const k = clamp(t / (d * 0.4));
  const x = lerp(980, 820, easeOut(k)), y = lerp(1900, 1680, easeOut(k));
  if (t < t0) chr(k < 1 ? 'oji_walk' + (1 + Math.floor(t / 0.13) % 4) : 'oji_walk1', { x, y, h: lerp(1150, 1000, k), lift: k < 1 ? bob(t, 3.2, 8) : 0 });
  else chr('oji_stop', { x: 820, y: 1680, h: 1000 });
  DOORM.material.opacity = 0; STAMPM.material.opacity = 0;
  if (t >= t0) { const dd = DOOR[i]; DOORM.material.opacity = 0.8 * clamp((t - t0) / 0.2); screenRect(DOORM, dd[0], dd[1], dd[2], dd[3]);
    const sz = Math.min(dd[2], dd[3]) * 0.8 * (0.6 + 0.4 * pop(t, t0, 0.3)); STAMPM.material.opacity = 1; screenRect(STAMPM, dd[0] + dd[2] / 2 - sz / 2, dd[1] + dd[3] * 0.42 - sz / 2, sz, sz);
    el.flash.style.opacity = t < t0 + 0.1 ? 0.2 : 0; }
  setHud('出禁', ['1日目', '2日目', '3日目'][i], 1);
  return S;
}; }
function sMap(t) { // 23.3〜26.9
  shot('shop_super', t, 3.6, 1.06, 1.08, 0, 0, 0, 0, 0.45);
  $g('map').style.opacity = fade(t, 0.05, 99, 0.25);
  const n = Math.floor(clamp((t - 0.3) / (3.6 * 0.8)) * 7);
  ICONS.forEach((e, i) => { e.style.background = i < n + 1 ? '#6a6e78' : ICONC[i]; e.style.transform = `scale(${i < n + 1 ? 0.92 : 1})`; });
  $g('pin').style.transform = `translateY(${-Math.abs(Math.sin(t * 3)) * 24}px)`;
  setTop('行ける店', (8 - Math.min(8, n + 1)) + '軒', fade(t, 0.3, 3.6, 0.25), RED);
  return S;
}
function crowd(t, show, bounce) {
  $g('crowd').style.opacity = 1;
  CROWD.forEach((e, i) => { e.style.opacity = t > show + i * 0.03 ? 1 : 0; e.style.transform = i < 3 && bounce ? `translateY(${-Math.abs(Math.sin(t * 6 + i)) * 16 * bounce}px)` : ''; });
}
function sIchibu(t) { shot('storeC', t, 3.2, 1.06, 1.08, 0, 0, 0, 0, 0.32); crowd(t, 0.1, 0); bub('ichibu', 540, 1060, t, 1.1); return S; }
function sStat(t) { shot('storeC', 3.2, 3.2, 1.06, 1.08, 0, 0, 0, 0, 0.32); crowd(10, 0, clamp((t - 0.8) / 0.3)); setTop('客からのハラスメントを受けた 働く人（2023年度）', (10.8 * easeOut(clamp((t - 0.3) / 1.2))).toFixed(1) + '%', fade(t, 0.3, 5.7, 0.25), RED); setHud('厚生労働省', '実態調査', 1); return S; }
function sYawara(t) { // 35.8〜40.9
  shot('storeC', t, 5.1, 1.0, 1.05, 0, -0.1, 0, 0.05);
  chr(Math.floor(t / 0.9) % 2 ? 'clerk_smile1' : 'clerk_smile2', { x: 540, y: 1560, h: 1000, clip: CCLIP, sy: breathe(t, 0.6) });
  chr('q2', { x: 930, y: 1960, h: 950 }); chr('q1', { x: 170, y: 2000, h: 1000 }); chr('q0', { x: 660, y: 2160, h: 1120 });
  hearts(t, clamp((t - 1.5) / 0.8), 560, 620);
  bub('yawara', 540, 560, t, 2.0);
  return S;
}
function sTsuma(t) { // 40.9〜45.3
  const d = 4.4; shot('home', t, d, 1.0, 1.05, 0, 0, 0, 0.05);
  const stop = t > d * 0.55;
  chr(stop ? 'oji_homestop' : 'oji_homeyell', { x: 330, y: 1720, h: 1050, lift: !stop ? bob(t, 2.5, 4) : 0 });
  chr('tsuma', { x: 790, y: 1640, h: 950, sy: breathe(t) });
  if (!stop) bub('oi', 330, 640, t, d * 0.2); else bub('futo', 380, 640, t, d * 0.55);
  return S;
}
function sKekka(t) { // 45.3〜51.6
  const d = 6.3; shot('storeC', t, d, 1.0, 1.06, 0, 0.1, 0, 0.05);
  chr('clerk_kekka', { x: 470, y: 1560, h: 1000, clip: CCLIP });
  chr('oji_kekka', { x: 800, y: 2010, h: 1150 });
  bub('gaman', 470, 560, t, d * 0.55);
  setTop('結果', '我慢していたのは 店員', fade(t, 0.3, d, 0.25), GOLD);
  return S;
}
function sOukan(t) { // 51.6〜58.8
  const d = 7.2; shot('storeF', t, d, 1.0, 1.08, 0, 0, 0, 0.1);
  const k = clamp((t - d * 0.4) / 0.8);
  chr(k < 0.3 ? 'oji_crown0' : k < 0.8 ? 'oji_crown1' : 'oji_crown2', { x: 540, y: 1980, h: 1500, clip: FCLIP, sy: breathe(t) });
  if (t < d * 0.4) bub('kami', 540, 330, t, 0.2); else bub('oukan', 540, 330, t, d * 0.4);
  return S;
}
function sAsk(t) { shot('storeF', t, 2.8, 1.0, 1.02); ojiFront(t, true); return S; }

const SUBS = [[3.4, 5.9, "土下座しろと言いかけた<br>おじさんが、"], [6, 8.5, "口を開けたまま固まる。"], [8.6, 11.1, "店員たちの不満から。"], [11.2, 14.9, "客だからって、何を<br>言ってもいいわけじゃない。"], [15, 18, "1日目。おじさん、<br>コンビニを出禁。"], [18.1, 20.6, "2日目。スーパーも出禁。"], [20.7, 23.2, "3日目。駅の窓口も出禁。"], [23.3, 26.8, "行ける店が、町から<br>1軒ずつ消えていく。"], [26.9, 30, "でもこれは、一部の店<br>だけの話じゃない。"], [30.1, 35.7, "働く人の10.8%が、客からの<br>ハラスメントを受けていた。"], [35.8, 40.8, "一方、レジの列は静かになって、<br>店員の声がやわらかくなる。"], [40.9, 45.2, "おじさんは家に帰って、妻に<br>怒鳴ろうとして、ふと止まる。"], [45.3, 48.2, "結果：客が偉かったんじゃない。"], [48.3, 51.5, "店員が、ずっと<br>我慢していただけだった。"], [51.6, 56, "お客様は神様 は、怒鳴る人が<br>自分でかぶっていた、"], [56.1, 58.7, "紙の王冠<br>だったのかもしれない。"], [58.8, 61.6, "店で怒鳴る客、<br>見たことある？"]];
const shots = [
  { a: 0, b: 3.4, f: s0 }, { a: 3.4, b: 8.6, f: sKatamaru }, { a: 8.6, b: 15.0, f: sFuman },
  { a: 15.0, b: 18.1, f: sShop(0, 3.1) }, { a: 18.1, b: 20.7, f: sShop(1, 2.6) }, { a: 20.7, b: 23.3, f: sShop(2, 2.6) },
  { a: 23.3, b: 26.9, f: sMap }, { a: 26.9, b: 30.1, f: sIchibu }, { a: 30.1, b: 35.8, f: sStat }, { a: 35.8, b: 40.9, f: sYawara },
  { a: 40.9, b: 45.3, f: sTsuma }, { a: 45.3, b: 51.6, f: sKekka }, { a: 51.6, b: 58.8, f: sOukan }, { a: 58.8, b: 61.6, f: sAsk },
].map(s => ({ ...s, f: wrap(s.f) }));
shots.push({ a: 61.6, b: 65.0, f: wrap(t => endCard(t)) });

loadReal(DIR, BG, SP, { mark: 'mark.png' }).then(() => {
  STAMPM.material.map = TEX.mark; STAMPM.material.needsUpdate = true;
runStory({
  shots, subs: SUBS, duration: 65.0, camera: cam,
  meta: {
    id: '0692r',
    v2: true,
    series: '大人の本音',
    title: 'もしもカスハラ客に、出禁のハンコが押せたら？',
    titleHtml: 'もしもカスハラ客に、<br>出禁のハンコが<br>押せたら？',
    ask: '店で怒鳴る客、見たことある？',
    caption: 'もしもカスハラ客に、出禁のハンコが押せたら？\n\n土下座しろと言いかけたおじさんが、口を開けたまま固まる。\n店員たちの不満から。客だからって、何を言ってもいいわけじゃない。\n1日目。おじさん、コンビニを出禁。\n2日目。スーパーも出禁。\n3日目。駅の窓口も出禁。\n行ける店が、町から1軒ずつ消えていく。\nでもこれは、一部の店だけの話じゃない。\n働く人の10.8%が、客からのハラスメントを受けていた。\n一方、レジの列は静かになって、店員の声がやわらかくなる。\nおじさんは家に帰って、妻に怒鳴ろうとして、ふと止まる。\n\n結果：客が偉かったんじゃない。店員が、ずっと我慢していただけだった。\nお客様は神様 は、怒鳴る人が自分でかぶっていた、紙の王冠だったのかもしれない。\n\n店で怒鳴る客、見たことある？ コメントで教えて。\n\n※風刺ネタです。出禁のハンコは、もしもの設定です。登場する人物・店は架空です\n出典：厚生労働省 令和5年度 職場のハラスメントに関する実態調査（過去3年間に顧客等からの著しい迷惑行為を受けた労働者 10.8%）',
    hashtags: ['もしもラボ', 'もしも', 'カスハラ', '接客業', '出禁'],
    endStats: [['客からのハラスメントを受けた働く人', '10.8%', '厚生労働省 2023年度'], ['偉かったのは', '客じゃなかった', 'もしもの結果'], ['お客様は神様 の正体', '紙の王冠', 'かもしれない']],
    sources: '出典：厚生労働省 令和5年度 職場のハラスメントに関する実態調査',
  },
});
});
