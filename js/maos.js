/* MÃOS: palma, quatro dedos com três falanges, polegar e unhas. Uma malha por pose; só a pose em uso aparece.
   Nas medidas do antebraço: os dedos descem em -y, a palma olha para dentro e o polegar fica na frente (+z). */
import * as THREE from 'three';
import { Molde } from './pecas.js';
const K = 1.22, SEG = [.03, .024, .019], CAP = [.0132, .0122, .0112].map((r, i) => new THREE.CapsuleGeometry(r * K, SEG[i] * K, 4, 9));
/* dobra de cada falange (radianos), abertura entre os dedos e o polegar: [para a frente, para dentro, dobra] */
const POSES = {
  solta: { d: [.28, .4, .3], a: .02, p: [.5, .35, .35] }, aberta: { d: [-.08, .06, .05], a: .2, p: [1.05, .1, .1] }, palma: { d: [.1, .34, .36], a: .16, p: [.95, .35, .3] },
  copo: { d: [.42, .8, .8], a: .05, p: [.62, .95, .5] }, punho: { d: [1.02, 1.5, 1.1], a: 0, p: [.3, 1.15, .95] }, aponta: { d: [1.05, 1.5, 1.1], a: 0, p: [.3, 1.15, .95], um: true }
};
/* onde fica o centro do que a mão segura, por pose */
export const PEGA = { punho: [.031 * K, -.226], copo: [.056 * K, -.236], palma: [.012, -.29] };
function dedo(m, pele, unha, s, base, z0, dobra, leque, tam) {
  let x = base[0], y = base[1], z = z0, t = 0; for (let i = 0; i < 3; i++) { t += dobra[i]; const l = SEG[i] * K * tam, dx = -s * Math.sin(t), dy = -Math.cos(t), cx = x + dx * l / 2, cy = y + dy * l / 2, cz = z + leque * l / 2; m.add(CAP[i], pele, cx, cy, cz, -leque, 0, -s * t, 1, tam, 1, .06); x += dx * l; y += dy * l; z += leque * l; if (i === 2) m.bola(unha, x - dx * l * .05 + s * Math.cos(t) * .0095 * K, y - dy * l * .05 - Math.sin(t) * .0095 * K, z, .0075 * K, .0075 * K, .0075 * K); }
}
export function fazMao(pai, d, s, mat) {
  const pele = d.pele, unha = '#' + new THREE.Color(pele).lerp(new THREE.Color('#ffd9d0'), .55).getHexString(), palma = '#' + new THREE.Color(pele).lerp(new THREE.Color('#f3b7a0'), .32).getHexString(), r = {};
  for (const n in POSES) { const P = POSES[n], m = new Molde(), fecha = Math.max(0, P.d[0]); m.tp('pele');
    m.bola(pele, 0, -.152, .002, .031 * K, .03 * K, .036 * K, 2); m.bola(pele, s * .003, -.186, 0, .0215 * K, .044 * K, .045 * K, 2); m.bola(palma, -s * .011, -.186, 0, .0135 * K, .038 * K, .039 * K, 2); m.bola(palma, -s * .012, -.172, .028 * K, .016 * K, .026 * K, .018 * K, 2);
    [[.0345, .95], [.0118, 1.06], [-.0112, 1], [-.033, .82]].forEach(([z, tam], i) => { const reto = P.um && !i; m.bola(pele, s * .004, -.219, z * K, .0145 * K, .0145 * K, .0135 * K, 2); dedo(m, pele, unha, s, [s * .002, -.221], z * K, reto ? [0, .05, .05] : P.d.map(q => q * (1 + (i - 1.5) * .05)), P.a * (z / .034), tam); });
    /* polegar */ let x = -s * .006, y = -.172, z = .04 * K; const [fr, de, do_] = P.p, v = new THREE.Vector3(), q = new THREE.Quaternion(), B = new THREE.Vector3(0, -1, 0), e = new THREE.Euler(); for (let i = 0; i < 2; i++) { const k = de + do_ * i; v.set(-s * Math.sin(k) * .9, -.62 + (n === 'punho' || n === 'aponta' ? -.12 : 0), fr * Math.cos(k) - fecha * .22 * i).normalize(); q.setFromUnitVectors(B, v); e.setFromQuaternion(q); const l = (i ? .027 : .032) * K; m.add(CAP[i ? 1 : 0], pele, x + v.x * l / 2, y + v.y * l / 2, z + v.z * l / 2, e.x, e.y, e.z, 1.12, 1, 1.12, .06); x += v.x * l; y += v.y * l; z += v.z * l; } m.bola(unha, x + s * .006, y, z + .008 * K, .0075 * K, .0075 * K, .006 * K);
    if (d.num % 2 && s > 0) { m.tp('pano').cil('#ffd23f', 0, -.133, 0, .04, .014, .04); m.cil('#d9432f', 0, -.118, 0, .04, .008, .04); }
    const k = m.malha(mat); k.visible = n === 'solta'; pai.add(k); r[n] = k; }
  return r;
}
