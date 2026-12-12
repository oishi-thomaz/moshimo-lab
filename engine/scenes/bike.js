import * as THREE from 'three';
import { mat, box } from '../lib.js';
import { makeMan, makeWoman } from '../satire-kit.js';
import { poseSit } from './office.js';

// =====================================================
// bike：ローポリの自転車と乗る人（0650 の自転車を 0805 で部品にした。メーカーの見た目にしない）
//  makeBike({color, basket, mama})：自転車（+x が前）。userData.wheels
//  makeRider({woman, shirt, hair, helmet, basket, color})：自転車＋乗る人（人は +x を向く）。userData.p・bike・helmet
//  rideT(r, t, sp)：こぐ動き（脚・車輪）。sp を 0 にすると止まる
// =====================================================
function makeBike({ color = '#c8c0b0', basket = false, mama = false } = {}) {
  const g = new THREE.Group(); const fm = mat(color), wm = mat('#22242a');
  const wheels = [-0.52, 0.52].map(x => {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 8, 24), wm); w.position.set(x, 0.35, 0); g.add(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 8), mat('#9aa0aa')); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.35, 0); g.add(hub);
    const sp = box(0.6, 0.015, 0.015, mat('#9aa0aa')); sp.position.set(x, 0.35, 0); g.add(sp); const sp2 = sp.clone(); sp2.rotation.z = Math.PI / 2; g.add(sp2);
    return { w, sp, sp2 };
  });
  const down = box(0.9, 0.06, 0.06, fm); down.position.set(0, 0.5, 0); down.rotation.z = 0.35; g.add(down);
  const seatPost = box(0.06, 0.45, 0.06, fm); seatPost.position.set(-0.22, 0.65, 0); g.add(seatPost);
  const seat = box(0.26, 0.06, 0.16, mat('#2a2a30')); seat.position.set(-0.24, 0.88, 0); g.add(seat);
  const fork = box(0.06, 0.6, 0.06, fm); fork.position.set(0.48, 0.65, 0); fork.rotation.z = -0.2; g.add(fork);
  const bar = box(0.06, 0.06, 0.5, mat('#9aa0aa')); bar.position.set(0.42, 1.0, 0); g.add(bar);
  let bask = null;
  if (basket || mama) { bask = box(0.32, 0.22, 0.36, mat('#e8e8e8')); bask.position.set(0.66, 0.88, 0); g.add(bask); }
  if (mama) { const cs = box(0.34, 0.3, 0.34, mat('#3a6ab2')); cs.position.set(-0.6, 0.95, 0); g.add(cs); }
  g.userData.wheels = wheels; g.userData.basket = bask; return g;
}
function makeRider({ woman = false, shirt = '#4f6a8f', hair = '#1d1a19', helmet = true, basket = false, color = '#7a8aa8', helmetColor = '#e8e8ec' } = {}) {
  const g = new THREE.Group(); const bike = makeBike({ color, basket }); g.add(bike);
  const p = woman ? makeWoman({ shirt, hair }) : makeMan({ shirt, hair });
  p.rotation.y = Math.PI / 2; p.position.set(-0.22, 0.02, 0); g.add(p);
  let hel = null;
  if (helmet) { hel = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(helmetColor)); hel.position.set(0, 0.47, -0.01); hel.scale.set(1, 0.8, 1.08); p.userData.head.add(hel); }
  g.userData = { p, bike, helmet: hel }; return g;
}
function rideT(r, t, sp = 10) {
  const p = r.userData.p; poseSit(p); p.position.y = 0.02; const s = Math.sin(t * sp) * 0.45 * (sp > 0 ? 1 : 0);
  p.userData.legs[0].rotation.x = -1.05 + s; p.userData.legs[1].rotation.x = -1.05 - s; p.userData.arms.forEach(a => a.rotation.x = -1.15);
  r.userData.bike.userData.wheels.forEach(w => { const a = -t * sp * 0.8; w.sp.rotation.z = a; w.sp2.rotation.z = a + Math.PI / 2; });
}
export { makeBike, makeRider, rideT };
