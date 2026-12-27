// 見守りカメラの2Dの組み立て部品（第2話〜最終話で共通）：顔の寄り・赤外線の画面・場面
import { W, H, clamp, lerp, inv, ease, fillRR, text, cam, vgrad, line, glow } from '../../engine/core.js';
import { kidRoom, camShelf, livingM, diningM, breakRoom, corridorM, bedroomM, blanket, parkM } from '../../engine/mimamorisets.js';
import { genkanYoru } from '../../engine/kakeibosets.js';
import { P, figure, faceS, backView, sleepHead, irLook } from './common.js';

export const pan = (g, lt, D0, a, b, draw) => { const k = ease(clamp(lt / Math.max(D0, 0.1))); g.save(); cam(g, { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k) }); draw(g); g.restore(); };
// 顔の寄りの背景
export const BK = {
  liv: { back: g => livingM(g, { lamp: 0.3 }), night: 0.25, glow: 1, lightFrom: 'right' },
  kid: { back: g => kidRoom(g, { bed: 'sit', star: 1 }), night: 0.2 },
  din: { back: g => diningM(g), lightFrom: 'right' },
  work: { back: g => breakRoom(g), lightFrom: 'left' },
  apart: { back: g => corridorM(g, { night: 0.15, plate: '102', pot: 0, cam: 0, wall: '#d8cdb8', doorC: '#5a6a78' }), lightFrom: 'left' },
  corr: { back: g => corridorM(g, { night: 1 }), night: 0.2, lightFrom: 'left' },
  bed: { back: g => bedroomM(g), night: 0.3, lightFrom: 'right' },
  entry: { back: g => genkanYoru(g, { open: 0.15 }), night: 0.25, lightFrom: 'left' },
  park: { back: g => parkM(g), night: 0.15, lightFrom: 'right' },
  parkP: { back: g => parkM(g, { police: 1 }), night: 0.1, lightFrom: 'right' },
};
const F = (who, base) => (ctx = 'liv', o = {}, ids = []) => (g, lt, D, S) => faceS(g, lt, D, S, who, ids, { ...BK[ctx], ...base, ...o });
export const A = F('akari', { eyes: 'wide', brow: 0.3 });
export const AP = F('akariP', { eyes: 'wide', brow: 0.3 });
export const T = F('takumi', { eyes: 'narrow', brow: 0.2 });
export const Hn = F('hinata', { mouth: 'smile', eyes: 'normal' });
export const Sk = F('sakura', { eyes: 'normal', brow: 0.2 });
export const R = F('ryo', { eyes: 'narrow', brow: -0.3 });
// 赤外線の見守りカメラの画面
export const feed = (o = {}) => (g, lt, D) => { pan(g, lt, D, [540, 900, o.z0 || 1.0], [o.x1 || 520, 900, o.z1 || 1.12], g2 => kidRoom(g2, { t: lt, bed: o.bed || 'sleep', cam: 0, star: 0.4,
  drawBed: g3 => { if ((o.bed || 'sleep') === 'sleep') sleepHead(g3, 190, 850, 1); },
  draw: g3 => { if (o.woman) backView(g3, 420, 1180, 1.1, 'sakura', { lean: -0.12 + Math.sin(lt * 1.6) * 0.04, arm: 0.6 }); if (o.bed === 'sit') figure(g3, P.hinata, { x: 300, y: 1130, s: 1.0, arms: [10, 0, 10, 0], turn: -0.5, mouth: 'smile', t: lt }); } })); irLook(g, lt + (o.off || 0), { clock: o.clock || '01:40', live: o.live !== false, room: o.room || 'ひなたのへや' }); };
// リビングの見守りカメラの画面（ソファのアカリを見下ろす）
export const livFeed = (o = {}) => (g, lt, D) => { pan(g, lt, D, [540, 900, o.z0 || 1.0], [540, 920, o.z1 || 1.1], g2 => livingM(g2, { lamp: 0, draw: g3 => { if (o.akari !== false) figure(g3, P.akari, { x: 600, y: 1180, s: 1.0, arms: [40, 70, 40, 70], phone: true, t: lt }); } })); irLook(g, lt + (o.off || 0), { clock: o.clock || '01:40', room: 'リビング', live: o.live !== false }); };
// 玄関の前の見守りカメラの画面（外廊下を見下ろす）。draw=人物
export const gkFeed = (o = {}) => (g, lt, D) => { pan(g, lt, D, [540, 900, o.z0 || 1.0], [540, 940, o.z1 || 1.1], g2 => corridorM(g2, { night: o.night ?? 1, door: o.door ? o.door(lt, D) : 0, cam: 0, draw: o.draw ? g3 => o.draw(g3, lt, D) : null })); irLook(g, lt + (o.off || 0), { clock: o.clock || '01:40', room: '玄関', live: o.live !== false }); };
// アカリがソファでスマホを見る（広め）
export const sofa = (z0 = 1.0, z1 = 1.08, who = 'akari') => (g, lt, D) => pan(g, lt, D, [540, 900, z0], [540, 900, z1], g2 => livingM(g2, { lamp: 0.5, draw: g3 => figure(g3, P[who], { x: 600, y: 1180, s: 1.0, arms: [40, 70, 40, 70], phone: true, t: lt }) }));
export { kidRoom, camShelf, livingM, diningM, breakRoom, corridorM, bedroomM, blanket, parkM, genkanYoru, figure, backView, sleepHead, P };
