/* ITENS: o que se rouba no lugar da bandeira. Cada um é montado com a base em y = 0, na cor do time dono.
   Para criar outro: some um bloco aqui e uma opção item-... no menu do index.html. */
import * as THREE from 'three';
const PI = Math.PI, forma = (f, d, curva = 14) => { const s = new THREE.Shape(); f(s); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: curva }).translate(0, 0, -d / 2); };
/* sola de chinelo em pé, calcanhar embaixo */
const sola = k => s => { s.moveTo(0, 0); s.bezierCurveTo(.1 * k, 0, .115 * k, .1, .1 * k, .2); s.bezierCurveTo(.09 * k, .3, .15 * k, .36, .145 * k, .46); s.bezierCurveTo(.14 * k, .57, .06 * k, .62, -.02 * k, .62); s.bezierCurveTo(-.11 * k, .61, -.14 * k, .52, -.125 * k, .42); s.bezierCurveTo(-.11 * k, .32, -.09 * k, .28, -.1 * k, .18); s.bezierCurveTo(-.115 * k, .08, -.09 * k, 0, 0, 0); };
export const ITENS = {
  bandeira: { nome: 'bandeira', art: 'a' },
  chinelo: { nome: 'chinelo', art: 'o', monta(m, c) {
    m.tp('liso').add(forma(sola(1.12), .035), c.cor, 0, 0, -.03); m.add(forma(sola(1.02), .02), '#fff6e2', 0, .015, .01);
    /* tiras: do dedão para os dois lados */ m.tubo(c.cor, [[.005, .47, .02], [.02, .45, .09], [.08, .36, .1], [.118, .25, .02]], .017, 8); m.tubo(c.cor, [[.005, .47, .02], [-.02, .45, .09], [-.07, .36, .1], [-.108, .25, .02]], .017, 8); m.bola(c.clara, .003, .462, .075, .026, .026, .02, 2); } },
  camisa: { nome: 'camisa', art: 'a', monta(m, c) {
    m.tp('pano').add(forma(s => { s.moveTo(-.2, 0); s.lineTo(.2, 0); s.lineTo(.205, .36); s.lineTo(.3, .28); s.lineTo(.38, .4); s.lineTo(.2, .6); s.lineTo(.09, .63); s.quadraticCurveTo(0, .53, -.09, .63); s.lineTo(-.2, .6); s.lineTo(-.38, .4); s.lineTo(-.3, .28); s.lineTo(-.205, .36); s.closePath(); }, .07), c.cor, 0, 0, 0);
    m.caixa(c.clara, 0, .27, 0, .418, .09, .102); m.caixa(c.clara, 0, .012, 0, .42, .022, .1); for (const z of [-.052, .052]) { m.caixa('#fff6e2', -.05, .42, z, .1, .028, .006); m.caixa('#fff6e2', -.016, .385, z, .028, .1, .006, 0, 0, z > 0 ? -.25 : -.25); } } },
  garrafa: { nome: 'garrafa', art: 'a', monta(m, c) {
    const giro = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 26); m.tp('lata').add(giro([[0, 0], [.1, 0], [.125, .03], [.125, .13], [.115, .15], [.125, .17], [.125, .38], [.11, .45], [.055, .54], [.045, .57], [.045, .61], [0, .61]]), '#8fd6e6', 0, 0, 0);
    m.tp('liso').cil(c.cor, 0, .275, 0, .13, .15, .13, 0, 0, 26); m.cil(c.clara, 0, .275, 0, .132, .04, .132, 0, 0, 26); m.cil(c.cor, 0, .625, 0, .055, .06, .052, 0, 0, 16); } },
  bola: { nome: 'bola', art: 'a', monta(m, c) {
    m.tp('liso').add(new THREE.SphereGeometry(.225, 32, 22), '#fff6e2', 0, .225, 0); /* gomos na cor do time */ const f = (1 + Math.sqrt(5)) / 2; for (const a of [-1, 1]) for (const b of [-f, f]) for (const v of [[0, a, b], [a, b, 0], [b, 0, a]]) { const n = new THREE.Vector3(...v).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)); m.add(new THREE.SphereGeometry(.229, 5, 4, 0, PI * 2, 0, .4).rotateX(PI / 2), c.cor, 0, .225, 0, e.x, e.y, e.z); } } },
  bone: { nome: 'boné', art: 'o', monta(m, c) {
    m.tp('pano').add(new THREE.SphereGeometry(.23, 28, 14, 0, PI * 2, 0, PI / 2), c.cor, 0, .03, 0, 0, 0, 0, 1, 1.02, 1.08); m.cil(c.escura, 0, .035, 0, .236, .05, .236, 0, 0, 28); m.add(forma(s => { s.moveTo(-.2, 0); s.bezierCurveTo(-.2, .34, .2, .34, .2, 0); s.quadraticCurveTo(0, .12, -.2, 0); }, .012), c.clara, 0, .04, .13, PI / 2 + .12); m.bola(c.clara, 0, .27, 0, .03, .018, .03, 2); m.caixa('#fff6e2', 0, .15, .228, .11, .09, .02, 0, -.32); } }
};
