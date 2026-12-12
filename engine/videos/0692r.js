import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, easeBack, fade, renderer } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';

// もしもカスハラ客に、出禁のハンコが押せたら？ リアル背景＋いつもの人物の試作（2026/12/12）
// 背景は Blender（Cycles）で場面ごとに1枚。人物はいつもの もしもラボ の箱の人形を、形はそのままブレンダーで作り直して、
// 背景と同じ光と影で描いた透過PNG。ここで重ねて動かす。字幕・数字・最後のカードは元の 0692 のまま。

renderer.setSize(1080, 1920, false); // 写真なので 1080×1920 で描く（ふだんの 720×1280 だと甘くなる）

const GOLD = '#ffd27a', MINT = '#7ff0c8', RED = '#ff5a5a';
const DIR = '../assets/real0692r/';
const BG = ['storeF', 'storeC', 'shop_mart', 'shop_super', 'shop_kippu', 'home'];
const SP = ['oji_yell1', 'oji_yell2', 'oji_yellm1', 'oji_yellm2', 'oji_frozen', 'oji_walk1', 'oji_walk2', 'oji_walk3', 'oji_walk4', 'oji_stop', 'oji_kekka', 'oji_crown0', 'oji_crown1', 'oji_crown2', 'oji_homeyell', 'oji_homestop', 'clerk_down', 'clerk_smile1', 'clerk_smile2', 'clerk_kekka', 'q0', 'q1', 'q2', 'tsuma', 'hanko'];
const TEX = {};
let SPM = null; // sprites/meta.json：切り抜いた画像の大きさと足もとの位置

renderer.localClippingEnabled = true;
const S = new THREE.Scene();
S.background = new THREE.Color('#000');
const cam = new THREE.OrthographicCamera(-540, 540, 960, -960, -10, 10);
const geo = new THREE.PlaneGeometry(1080, 1920);
const A = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true }));
const B = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true }));
B.position.z = 1; S.add(A); S.add(B);

// ---------- 背景 ----------
const view = { z: 1, x: 0, y: 0 }; // 今のカメラ（人物も同じだけ寄せる）
function put(m, name, z, x = 0, y = 0, op = 1, dark = 1) {
  m.material.map = TEX[name]; m.material.opacity = op; m.material.needsUpdate = true; m.visible = op > 0.001;
  m.material.color.setScalar(dark);
  m.scale.set(z, z, 1);
  const mx = (z - 1) * 540, my = (z - 1) * 960;
  m.position.x = -x * mx; m.position.y = -y * my;
}
function camAt(z, x, y) { view.z = z; view.x = x; view.y = y; }
function shot(name, t, dur, z0, z1, x0 = 0, x1 = 0, y0 = 0, y1 = 0, dark = 1) {
  const u = ease(clamp(t / dur));
  const z = lerp(z0, z1, u), x = lerp(x0, x1, u), y = lerp(y0, y1, u);
  put(A, name, z, x, y, 1, dark); B.visible = false; camAt(z, x, y);
  return S;
}
function swap(na, nb, t, tc, d, dur, z0, z1, x0 = 0, x1 = 0, y0 = 0, y1 = 0, dark = 1) {
  const u = ease(clamp(t / dur)); const z = lerp(z0, z1, u), x = lerp(x0, x1, u), y = lerp(y0, y1, u);
  put(A, na, z, x, y, 1, dark); put(B, nb, z, x, y, clamp((t - tc) / d), dark); camAt(z, x, y);
  return S;
}

// ---------- 人物 ----------
// 画面の座標（左上が 0,0。1080×1920）で置く。h は人の背の高さ（px）、clip はそれより下を描かない線（机の向こうに立つとき）
const POOL = [];
let used = 0;
function newSprite() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), 9999)] });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  g.add(m); S.add(g);
  return { g, m, mat };
}
function chr(name, o) {
  if (used >= POOL.length) POOL.push(newSprite());
  const s = POOL[used++];
  const meta = SPM.sprites[name];
  // 人物ごとの背の補正（元の人物は背の低い子もいるので、大人の役は少し大きく）
  const CS = {};
  const cs = CS[name.split('_')[0]] || 1;
  const k = (o.h || 600) * cs / SPM.standH; // 画面px / 画像px
  const w = SPM.w * k, h = SPM.h * k;
  s.mat.map = TEX[name]; s.mat.needsUpdate = true;
  s.mat.opacity = o.op == null ? 1 : o.op;
  s.mat.color.setScalar(o.dark == null ? 1 : o.dark);
  if (o.tint) s.mat.color.set(o.tint);
  s.m.scale.set(w * (o.flip ? -1 : 1), h, 1);
  // 足もと（ax, ay）が group の原点になるように
  const ax = (meta.ax != null ? meta.ax : SPM.ax), ay = (meta.ay != null ? meta.ay : SPM.ay);
  s.m.position.set((SPM.w / 2 - ax) * k * (o.flip ? -1 : 1), (ay - SPM.h / 2) * k, 0);
  // カメラの寄りに合わせる
  const Z = view.z, mx = (Z - 1) * 540, my = (Z - 1) * 960;
  const wx = (o.x - 540) * Z - view.x * mx, wy = (960 - o.y) * Z - view.y * my;
  s.g.position.set(wx, wy + (o.lift || 0) * Z, 2 + used * 0.01 + (o.zo || 0));
  s.g.scale.set(Z * (o.sx || 1), Z * (o.sy || 1), 1);
  s.g.rotation.z = o.rot || 0;
  const cy = o.clip != null ? (960 - o.clip) * Z - view.y * my : -99999;
  s.mat.clippingPlanes[0].constant = -cy;
  s.g.visible = s.mat.opacity > 0.001;
  return s;
}
function beginFrame() { used = 0; }
function endFrame() { for (let i = used; i < POOL.length; i++) POOL[i].g.visible = false; }

// 動きの部品
const bob = (t, f = 1.6, a = 6) => -Math.abs(Math.sin(t * Math.PI * f)) * a;     // 小さく弾む
const breathe = (t, f = 0.9) => 1 + 0.012 * Math.sin(t * Math.PI * 2 * f);
const pop = (t, t0 = 0, d = 0.35) => easeBack(clamp((t - t0) / d));              // ぽんと出る
const talkOpen = (t, rate = 7.5) => (Math.sin(t * Math.PI * 2 * rate) + Math.sin(t * 17.3)) > 0.2; // 口パク
function hop(t, t0, d = 0.45, hgt = 60) { // ぴょん（着地でつぶれる）
  const u = (t - t0) / d;
  if (u < 0 || u > 1.25) return { lift: 0, sx: 1, sy: 1 };
  if (u > 1) { const q = (u - 1) / 0.25; const sq = Math.sin(q * Math.PI) * 0.1; return { lift: 0, sx: 1 + sq, sy: 1 - sq }; }
  return { lift: Math.sin(u * Math.PI) * hgt, sx: 0.96, sy: 1.05 };
}
const shake = (t, a = 6, f = 38) => Math.sin(t * f) * a + Math.sin(t * f * 1.7) * a * 0.5;


// ---------- 吹き出し・図解（HTML） ----------
const css = document.createElement('style');
css.textContent = `
#gfx{position:absolute;inset:0;pointer-events:none;font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif}
#gfx .bub{position:absolute;padding:16px 34px;border-radius:26px;font-size:46px;font-weight:900;white-space:nowrap;opacity:0;
  box-shadow:0 12px 30px rgba(0,0,0,.3);transform-origin:50% 100%}
#gfx .bub:after{content:"";position:absolute;left:50%;bottom:-18px;margin-left:-16px;border:16px solid transparent;border-top-color:inherit;border-bottom:0}
#gfx .door{position:absolute;opacity:0;background:rgba(70,74,84,.78);border-radius:6px}
#gfx .stamp{position:absolute;width:300px;height:300px;margin:-150px 0 0 -150px;opacity:0;background:url(../assets/real0692r/mark.png) center/contain no-repeat}
#gfx .map{position:absolute;left:90px;right:90px;top:330px;height:760px;border-radius:40px;background:#9ab88a;opacity:0;overflow:hidden;
  box-shadow:0 24px 60px rgba(0,0,0,.45)}
#gfx .map .rd{position:absolute;background:#d8d4c8}
#gfx .map .ic{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:20px;box-shadow:0 8px 0 rgba(0,0,0,.18)}
#gfx .map .pin{position:absolute;left:50%;top:50%;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:#e0262f;box-shadow:0 8px 20px rgba(0,0,0,.35)}
#gfx .crowd{position:absolute;left:80px;right:80px;top:380px;display:grid;grid-template-columns:repeat(10,1fr);gap:22px 14px;opacity:0}
#gfx .crowd .w{height:120px;position:relative}
#gfx .crowd .w:before{content:"";position:absolute;left:50%;top:0;width:44px;height:44px;margin-left:-22px;border-radius:12px;background:#f1c9a5}
#gfx .crowd .w:after{content:"";position:absolute;left:50%;top:50px;width:64px;height:66px;margin-left:-32px;border-radius:12px;background:var(--c)}
#gfx .heart{position:absolute;font-size:46px;color:#ff8fb8;opacity:0;text-shadow:0 4px 10px rgba(0,0,0,.2)}
`;
document.head.appendChild(css);
const gfx = document.createElement('div'); gfx.id = 'gfx';
const BUBS = { dogeza: ['土下座し…', '#d01c28', '#fff'], fuman: ['客なら 何を言ってもいい？', '#2a1a00', '#ffd27a'], yawara: ['ありがとうございます♪', '#2a6a3a', '#fff'],
  oi: ['おい！', '#d01c28', '#fff'], futo: ['…ふと止まる', '#fff', '#464c5c'], gaman: ['ずっと 我慢していた', '#fff', '#3c8c5a'], kami: ['お客様は 神様', '#2a1a00', '#fff'],
  oukan: ['紙の 王冠', '#2a1a00', '#ffd27a'], ichibu: ['一部の店 だけ？', '#fff', '#464c5c'] };
let html = '';
for (const [k, [t, c, b]] of Object.entries(BUBS)) html += `<div class="bub" id="b_${k}" style="color:${c};background:${b};border-color:${b}">${t}</div>`;
html += `<div class="door" id="door"></div><div class="stamp" id="stamp"></div>`;
html += `<div class="map" id="map"><div class="rd" style="left:0;right:0;top:46%;height:8%"></div><div class="rd" style="top:0;bottom:0;left:46%;width:8%"></div><div class="pin" id="pin"></div></div>`;
html += `<div class="crowd" id="crowd"></div>`;
for (let i = 0; i < 14; i++) html += `<div class="heart" id="h${i}">♥</div>`;
gfx.innerHTML = html;
document.getElementById('stage').insertBefore(gfx, document.getElementById('sub'));
const $g = id => document.getElementById(id);
const ICONC = ['#7a5ab0', '#dc7828', '#286eb4', '#3a9a5a', '#c84a6a', '#d8b23a', '#5a8ac8', '#9a6a4a'];
const ICONS = ICONC.map((c, i) => { const d = document.createElement('div'); d.className = 'ic'; const a = i / 8 * Math.PI * 2 + 0.4; d.style.left = (50 + Math.cos(a) * 33) + '%'; d.style.top = (50 + Math.sin(a) * 33) + '%'; d.style.background = c; $g('map').appendChild(d); return d; });
const CROWD = []; for (let i = 0; i < 30; i++) { const d = document.createElement('div'); d.className = 'w'; d.style.setProperty('--c', i < 3 ? '#e0262f' : '#7a7f8c'); $g('crowd').appendChild(d); CROWD.push(d); }
function gfxOff() {
  for (const k in BUBS) $g('b_' + k).style.opacity = 0;
  for (const id of ['door', 'stamp', 'map', 'crowd']) $g(id).style.opacity = 0;
  for (let i = 0; i < 14; i++) $g('h' + i).style.opacity = 0;
}
function bub(k, x, y, t, t0, t1 = 99) {
  const e = $g('b_' + k), u = pop(t, t0, 0.3);
  e.style.opacity = t >= t0 ? fade(t, t0, t1, 0.15) : 0; e.style.left = x + 'px'; e.style.top = y + 'px';
  e.style.transform = `translate(-50%,-100%) scale(${0.5 + 0.5 * u})`;
}
function hearts(t, k, cx, cy) {
  for (let i = 0; i < 14; i++) { const e = $g('h' + i); const ph = (t * 0.45 + i / 14) % 1; e.style.opacity = k * (ph < 0.8 ? 1 : (1 - ph) * 5) * 0.9;
    e.style.left = (cx + Math.sin(i * 2.3 + t) * 140) + 'px'; e.style.top = (cy - ph * 300) + 'px'; e.style.transform = `scale(${0.6 + (i % 3) * 0.25})`; }
}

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
const DOORM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#464a54', transparent: true, opacity: 0, depthTest: false }));
const STAMPM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false }));
DOORM.position.z = 1.5; STAMPM.position.z = 1.6; S.add(DOORM); S.add(STAMPM);
function screenRect(m, x, y, w, h) { // 画面の座標（左上原点）の四角を、今のカメラの寄りに合わせて置く
  const Z = view.z, mx = (Z - 1) * 540, my = (Z - 1) * 960;
  m.position.x = (x + w / 2 - 540) * Z - view.x * mx; m.position.y = (960 - (y + h / 2)) * Z - view.y * my;
  m.scale.set(w * Z, h * Z, 1);
}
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
function wrap(f) { return t => { beginFrame(); gfxOff(); DOORM.material.opacity = 0; STAMPM.material.opacity = 0; const r = f(t); endFrame(); return r; }; }

const SUBS = [[3.4, 5.9, "土下座しろと言いかけた<br>おじさんが、"], [6, 8.5, "口を開けたまま固まる。"], [8.6, 11.1, "店員たちの不満から。"], [11.2, 14.9, "客だからって、何を<br>言ってもいいわけじゃない。"], [15, 18, "1日目。おじさん、<br>コンビニを出禁。"], [18.1, 20.6, "2日目。スーパーも出禁。"], [20.7, 23.2, "3日目。駅の窓口も出禁。"], [23.3, 26.8, "行ける店が、町から<br>1軒ずつ消えていく。"], [26.9, 30, "でもこれは、一部の店<br>だけの話じゃない。"], [30.1, 35.7, "働く人の10.8%が、客からの<br>ハラスメントを受けていた。"], [35.8, 40.8, "一方、レジの列は静かになって、<br>店員の声がやわらかくなる。"], [40.9, 45.2, "おじさんは家に帰って、妻に<br>怒鳴ろうとして、ふと止まる。"], [45.3, 48.2, "結果：客が偉かったんじゃない。"], [48.3, 51.5, "店員が、ずっと<br>我慢していただけだった。"], [51.6, 56, "お客様は神様 は、怒鳴る人が<br>自分でかぶっていた、"], [56.1, 58.7, "紙の王冠<br>だったのかもしれない。"], [58.8, 61.6, "店で怒鳴る客、<br>見たことある？"]];
const shots = [
  { a: 0, b: 3.4, f: s0 }, { a: 3.4, b: 8.6, f: sKatamaru }, { a: 8.6, b: 15.0, f: sFuman },
  { a: 15.0, b: 18.1, f: sShop(0, 3.1) }, { a: 18.1, b: 20.7, f: sShop(1, 2.6) }, { a: 20.7, b: 23.3, f: sShop(2, 2.6) },
  { a: 23.3, b: 26.9, f: sMap }, { a: 26.9, b: 30.1, f: sIchibu }, { a: 30.1, b: 35.8, f: sStat }, { a: 35.8, b: 40.9, f: sYawara },
  { a: 40.9, b: 45.3, f: sTsuma }, { a: 45.3, b: 51.6, f: sKekka }, { a: 51.6, b: 58.8, f: sOukan }, { a: 58.8, b: 61.6, f: sAsk },
].map(s => ({ ...s, f: wrap(s.f) }));
shots.push({ a: 61.6, b: 65.0, f: t => { beginFrame(); gfxOff(); endFrame(); return endCard(t); } });

const loader = new THREE.TextureLoader();
const load = (key, file) => new Promise((res, rej) => loader.load(new URL(DIR + file, import.meta.url).href, tx => {
  tx.colorSpace = THREE.SRGBColorSpace; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 8; TEX[key] = tx; res();
}, undefined, rej));
fetch(new URL(DIR + 'sprites/meta.json', import.meta.url).href).then(r => r.json()).then(m => { SPM = m; return Promise.all([
  ...BG.map(n => load(n, n + '.jpg')),
  ...SP.map(n => load(n, 'sprites/' + n + '.png')), load('mark', 'mark.png').then(() => { STAMPM.material.map = TEX.mark; STAMPM.material.needsUpdate = true; }),
]); }).then(() => {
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
