/* BONECO: a turma do Esconde-Esconde, refeita com rosto, tecido, cabelo e chinelo de verdade.
   A frente dela aponta para +z. Cada osso é uma malha só, para o celular aguentar dez de uma vez. */
import * as THREE from 'three';
import { Molde } from './pecas.js';
import { camisa } from './texturas.js';
import { fazMao } from './maos.js';
export const TURMA = [[
  { nome: 'Caju', pele: '#b97a50', cabelo: '#2a1a14', estilo: 'curto', num: 7 }, { nome: 'Bia', pele: '#8a5a3c', cabelo: '#2a1a14', estilo: 'coques', num: 10 }, { nome: 'Juca', pele: '#e8b48c', cabelo: '#c9702e', estilo: 'bone', num: 11, sardas: true }, { nome: 'Nina', pele: '#c98a5e', cabelo: '#3a2218', estilo: 'tranca', num: 9 }, { nome: 'Tonho', pele: '#5f3b28', cabelo: '#18100c', estilo: 'black', num: 4 }
], [
  { nome: 'Trovão', pele: '#5f3b28', cabelo: '#18100c', estilo: 'bone', num: 99 }, { nome: 'Dudu', pele: '#f0c8a4', cabelo: '#5a3a22', estilo: 'cuia', num: 3 }, { nome: 'Mola', pele: '#8a5a3c', cabelo: '#2a1a14', estilo: 'coques', num: 21 }, { nome: 'Bico', pele: '#f0c8a4', cabelo: '#c9702e', estilo: 'curto', num: 13, sardas: true }, { nome: 'Régua', pele: '#c98a5e', cabelo: '#3a2218', estilo: 'tranca', num: 5 }
]];
/* os da loja: "preco" faz aparecer lá sozinho */
export const EXTRAS = [
  { nome: 'Zefa', preco: 150, pele: '#a86f47', cabelo: '#ff5d3a', estilo: 'moicano', num: 22 }, { nome: 'Mel', preco: 150, pele: '#5f3b28', cabelo: '#ffb52e', estilo: 'coques', num: 15 }, { nome: 'Lua', preco: 220, pele: '#e8b48c', cabelo: '#8a4bff', estilo: 'longo', num: 77 }, { nome: 'Raio', preco: 220, pele: '#c98a5e', cabelo: '#29d3ff', estilo: 'moicano', num: 88 },
  { nome: 'Caipora', preco: 260, pele: '#8a5a3c', cabelo: '#ff3b14', estilo: 'black', num: 33 }, { nome: 'Zé Lata', preco: 320, pele: '#e8b48c', cabelo: '#5a3a22', estilo: 'lata', num: 1 }, { nome: 'Robô 27', preco: 400, pele: '#aeb8c6', cabelo: '#6d7a8c', estilo: 'robo', num: 27 }
];
export const TODOS = [...TURMA.flat(), ...EXTRAS], crianca = n => TODOS.find(d => d.nome === n) || TODOS[0];
export const CORES = [{ cor: '#1f5fd0', escura: '#182a57', clara: '#ffd23f', short: '#f4efe2', chinelo: '#ffd23f' }, { cor: '#dd3429', escura: '#7c1714', clara: '#fff1da', short: '#2c2a3d', chinelo: '#3fae6a' }];
const TORSO = new THREE.LatheGeometry([[.17, -.05], [.196, -.055], [.198, -.02], [.19, .04], [.19, .16], [.2, .27], [.19, .35], [.14, .42], [.085, .45], [.075, .47]].map(p => new THREE.Vector2(...p)), 32).scale(1, 1, .8);
const pivo = (pai, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; }, esc = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const PI2 = Math.PI * 2, SORRI = new THREE.TorusGeometry(.066, .011, 8, 16, 2.3).rotateZ(Math.PI + .42);

export class Boneco {
  constructor(d, time, mat, roupa) {
    this.d = d; const c = time, g = this.g = new THREE.Group(), q = this.q = pivo(g, 0, .56, 0), por = (o, f) => { const m = new Molde(); f(m); o.add(m.malha(mat)); };
    const tr = new THREE.Mesh(TORSO, new THREE.MeshStandardMaterial({ map: camisa(c, d.num, roupa), roughness: .92, envMapIntensity: .5 })); tr.castShadow = tr.receiveShadow = true; q.add(tr);
    por(q, m => { m.tp('pano'); m.bola(c.short, 0, -.03, 0, .19, .13, .165, 2); m.tp('pele'); m.cil(d.pele, 0, .47, 0, .075, .14, .07); m.tp('pano').add(new THREE.TorusGeometry(.083, .017, 8, 22), c.escura, 0, .452, 0, Math.PI / 2, 0, 0, 1, .92, 1, 0); });
    const cab = this.cab = pivo(q, 0, .5, 0); por(cab, m => this.rosto(m, d, c));
    this.br = [-1, 1].map(s => { const p = pivo(q, s * .195, .375, 0); por(p, m => { m.tp('pano'); m.bola(c.cor, s * .012, -.005, 0, .078, .078, .08, 2); m.cil(c.cor, s * .022, -.075, 0, .078, .13, .07, 0, s * .1); m.cil(c.clara, s * .028, -.132, 0, .08, .024, .08, 0, s * .1); m.tp('pele'); m.cil(d.pele, s * .032, -.2, 0, .043, .17, .05, 0, s * .06); m.bola(d.pele, s * .037, -.285, 0, .044, .044, .044, 2); });
      const j = pivo(p, s * .037, -.285, 0); por(j, m => { m.tp('pele'); m.cil(d.pele, 0, -.075, 0, .035, .15, .043); }); p.j = j; p.maos = fazMao(j, d, s, mat); return p; });
    this.pe = [-1, 1].map(s => { const p = pivo(q, s * .095, -.02, 0); por(p, m => { m.tp('pano'); m.cil(c.short, 0, -.085, 0, .1, .17, .088); m.cil(c.escura, 0, -.163, 0, .102, .02, .102); m.caixa(c.escura, s * .092, -.08, 0, .012, .15, .05); m.tp('pele'); m.cil(d.pele, 0, -.2, 0, .055, .1, .062); m.bola(d.pele, 0, -.245, .008, .057, .057, .057, 2); });
      const j = pivo(p, 0, -.245, 0); por(j, m => { m.tp('pele'); m.cil(d.pele, 0, -.12, -.004, .038, .24, .054); m.bola(d.pele, 0, -.1, -.022, .043, .085, .04, 2); m.bola(d.pele, 0, -.245, -.012, .042, .04, .048, 2); m.bola(d.pele, 0, -.262, .055, .047, .032, .085, 2); for (let i = 0; i < 5; i++) m.bola(d.pele, s * (-.032 + i * .016), -.272, .13 - i * .008, .012 - i * .001, .012, .017); m.tp('liso'); m.bola(c.chinelo, 0, -.29, .035, .062, .016, .125, 2); m.bola('#f4efe2', 0, -.301, .035, .064, .012, .128, 2); m.tubo(c.chinelo, [[-.05, -.28, .01], [-.022, -.234, .062], [0, -.262, .108]], .0085); m.tubo(c.chinelo, [[.05, -.28, .01], [.022, -.234, .062], [0, -.262, .108]], .0085); }); p.j = j; return p; });
    this.t = Math.random() * 9; this.lingua = pivo(cab, 0, .128, .225); por(this.lingua, m => { m.tp('pele').bola('#ff6f91', 0, -.032, .012, .036, .055, .018, 2); m.caixa('#d94a70', 0, -.03, .029, .005, .06, .004); }); this.lingua.visible = false; this.zoa = 0; this.pose = 'pe'; this.v = 0; this.golpe = 0;
  }
  rosto(m, d, c) {
    const e = esc(d.pele, .8), b = d.cabelo, so = new THREE.Color(d.pele).lerp(new THREE.Color('#d8463c'), .3).getHexString();
    m.tp('pele'); m.bola(d.pele, 0, .22, 0, .25, .25, .235, 2); m.bola(d.pele, 0, .11, .035, .185, .13, .18, 2); for (const s of [-1, 1]) { m.bola(d.pele, s * .25, .2, -.01, .045, .068, .05, 2); m.bola(e, s * .272, .2, .008, .02, .042, .03); m.bola('#' + so, s * .15, .148, .158, .042, .03, .022); }
    m.bola(d.pele, 0, .172, .243, .034, .029, .034, 2); for (const s of [-1, 1]) m.bola(e, s * .013, .156, .262, .008, .006, .008);
    m.tp('vidro'); m.t = 5; for (const s of [-1, 1]) { const x = s * .092; m.bola('#ffffff', x, .238, .196, .057, .067, .042, 2); m.bola(d.num % 3 ? '#4a2a18' : '#3b6a3a', x * .97, .234, .227, .031, .037, .016, 2); m.bola('#0f0a0a', x * .97, .234, .238, .017, .021, .009); m.bola('#ffffff', x * .97 + .012, .249, .2455, .008, .009, .005); }
    m.tp('pele'); for (const s of [-1, 1]) m.bola(d.pele, s * .092, .272, .19, .061, .04, .045, 2);
    m.tp('cabelo'); for (const s of [-1, 1]) m.add(new THREE.CapsuleGeometry(.0105, .062, 4, 8), b, s * .095, .325, .212, 0, s * .32, Math.PI / 2 - s * .16); if (d.estilo === 'coques' || d.estilo === 'tranca') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) m.add(new THREE.CapsuleGeometry(.004, .022, 2, 6), '#1d1412', s * (.122 + i * .012), .272 - i * .012, .224 - i * .008, .5, 0, -s * (.4 + i * .25));
    m.tp('liso'); if (d.num % 2) { m.add(new THREE.CircleGeometry(.058, 22, Math.PI, Math.PI), '#6b1f1f', 0, .13, .232, .12); m.add(new THREE.CircleGeometry(.047, 12, PI2 / 2 + .35, PI2 / 2 - .7), '#fffdf6', 0, .131, .2345, .12, 0, 0, 1, .5, 1, 0); m.bola('#e0736a', 0, .092, .224, .024, .012, .008); } else m.add(SORRI, '#7c2f2a', 0, .15, .222, .12);
    if (d.sardas) for (let i = 0; i < 12; i++) m.bola('#b06a3c', (i % 2 ? 1 : -1) * (.055 + (i * 37 % 10) * .009), .16 + (i * 53 % 7) * .006, .225 - (i * 37 % 10) * .0062, .0055);
    /* cabelo em mechas */
    m.tp('cabelo'); const touca = (k = 1) => { m.bola(b, 0, .282, -.045, .262 * k, .222 * k, .238 * k, 2); }, mechas = (n, r, y0, y1, frente) => { for (let i = 0; i < n; i++) { const a = i * 2.399, h = y0 + (y1 - y0) * ((i * .618) % 1), z = Math.cos(a), x = Math.sin(a); if (z > .35 && h < frente) continue; const k = Math.sqrt(Math.max(.05, 1 - ((h - .26) / .24) ** 2)); m.add(new THREE.CapsuleGeometry(r, r * 2.4, 4, 8), b, x * .252 * k, h, z * .235 * k - .035, z * .6 + .25, 0, -x * .6); } };
    if (d.estilo === 'coques') { touca(); mechas(34, .03, .16, .47, .34); for (const s of [-1, 1]) { m.bola(b, s * .2, .47, -.05, .115, .115, .115, 2); for (let i = 0; i < 14; i++) m.bola(b, s * .2 + Math.cos(i * 2.4) * .09, .47 + Math.sin(i * 1.7) * .085, -.05 + Math.sin(i * 2.4) * .09, .036); m.tp('pano').add(new THREE.TorusGeometry(.06, .024, 8, 18), c.clara, s * .165, .405, -.05, Math.PI / 2, s * .5); m.tp('cabelo'); } }
    else if (d.estilo === 'bone') { mechas(26, .034, .1, .3, .5); touca(.97); m.tp('pano'); m.bola(c.cor, 0, .335, -.025, .268, .195, .255, 2); m.add(new THREE.CylinderGeometry(.2, .2, .018, 28, 1, false, -1.25, 2.5), c.escura, 0, .335, .12, .16, 0, 0, .98, 1, 1); m.bola(c.clara, 0, .528, -.025, .022, .014, .022); for (let i = 0; i < 6; i++) m.add(new THREE.TorusGeometry(.262, .0045, 4, 20, Math.PI / 2), c.escura, 0, .335, -.025, 0, i * 1.047, 0, 1, .75, .97); m.caixa(c.clara, 0, .41, .216, .1, .075, .02, 0, -.32); }
    else if (d.estilo === 'tranca') { touca(); mechas(30, .03, .14, .47, .37); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) for (const q of [-1, 1]) m.bola(b, s * (.25 + i * .012) + q * .022, .13 - i * .075, -.06 + (i % 2) * .012 * q, .045, .05, .045, 2); m.tp('pano'); m.bola(c.clara, s * .3, -.235, -.06, .04, .028, .04); m.tp('cabelo').bola(b, s * .305, -.29, -.06, .03, .055, .03); } m.tp('pano').add(new THREE.TorusGeometry(.256, .018, 8, 34, Math.PI), c.clara, 0, .27, -.02, -.12, 0, 0); }
    else if (d.estilo === 'black') { m.bola(b, 0, .35, -.075, .315, .285, .28, 2); for (let i = 0; i < 130; i++) { const y = 1 - (i + .5) / 130 * 1.75, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .55 && y < .3) continue; m.bola(b, x * .315, .35 + y * .285, -.075 + z * .28, .045 + (i * 37 % 7) * .003); } }
    else if (d.estilo === 'moicano') { m.bola(b, 0, .285, -.045, .256, .212, .234, 2); m.bola(b, 0, .27, -.05, .26, .19, .236, 2); for (let i = 0; i < 9; i++) { const a = -.75 + i * .3; for (const s of [-1, 0, 1]) m.add(new THREE.ConeGeometry(.05, .2 + Math.sin(i * .42) * .07, 7), b, s * .035, .29 + Math.cos(a) * .27, -.04 - Math.sin(a) * .27, -a, 0, -s * .16); } }
    else if (d.estilo === 'longo') { touca(1.03); mechas(30, .03, .2, .48, .38); for (let i = 0; i < 26; i++) { const a = 1.15 + i / 25 * 3.98; m.add(new THREE.CapsuleGeometry(.036, .34, 4, 8), i % 5 === 2 ? '#ff7ad9' : b, Math.sin(a) * .245, .06 - (i % 2) * .03, Math.cos(a) * .225 - .03, .06, a, 0); } for (let i = 0; i < 7; i++) m.add(new THREE.CapsuleGeometry(.026, .08, 4, 8), i % 3 ? b : '#ff7ad9', -.12 + i * .04, .4, .17, .55, 0, .35 - i * .1); m.tp('lata').add(new THREE.TorusGeometry(.04, .014, 8, 20, 4.4), '#fff2a8', .19, .39, .13, 0, .9, .8); }
    else if (d.estilo === 'lata') { touca(); mechas(20, .03, .1, .3, .5); m.tp('pano'); const p = '#c99a62'; m.caixa(p, 0, .5, -.03, .56, .1, .52); m.caixa(p, 0, .3, -.28, .56, .46, .03); for (const s of [-1, 1]) { m.caixa(p, s * .275, .27, -.03, .03, .48, .52); m.tp('lata').cil('#aab3bf', s * .31, .3, -.02, .07, .05, .055, 0, Math.PI / 2, 20); m.tp('pano'); } m.caixa(p, 0, .41, .225, .56, .12, .03); m.caixa('#8f6a3f', 0, .555, -.03, .57, .012, .53); m.tp('lata'); m.cil('#aab3bf', 0, .66, -.03, .014, .2, .014); m.bola('#ff4d5e', 0, .77, -.03, .04, .04, .04, 2); for (let i = 0; i < 3; i++) m.bola(['#3ddc6b', '#ffd23f', '#ff4d5e'][i], -.1 + i * .1, .41, .243, .024); }
    else if (d.estilo === 'robo') { m.tp('lata'); m.bola('#8c9aad', 0, .285, -.045, .262, .222, .24, 2); m.add(new THREE.TorusGeometry(.262, .016, 8, 40), '#5d6878', 0, .3, -.035, PI2 / 4, 0, 0, 1, .92, 1); for (let i = 0; i < 8; i++) m.bola('#dfe6ee', Math.sin(i * .785) * .268, .3, -.035 + Math.cos(i * .785) * .247, .016); for (const s of [-1, 1]) { m.cil('#ffc52e', s * .275, .2, -.01, .06, .05, .05, 0, PI2 / 4, 22); m.cil('#5d6878', s * .305, .2, -.01, .03, .03, .03, 0, PI2 / 4, 16); } m.cil('#5d6878', 0, .56, -.04, .012, .16, .012); m.bola('#ff4d5e', 0, .655, -.04, .038, .038, .038, 2); }
    else if (d.estilo === 'cuia') { touca(1.03); for (let i = 0; i < 30; i++) { const a = -2.6 + i / 29 * 5.2, fr = Math.abs(a) < 1.05; m.add(new THREE.CapsuleGeometry(.03, .1, 4, 8), b, Math.sin(a) * .255, fr ? .345 : .22, Math.cos(a) * .238 - .015, fr ? .22 : 0, a, 0); } }
    else { touca(); mechas(44, .03, .2, .48, .36); for (let i = 0; i < 9; i++) m.add(new THREE.CapsuleGeometry(.026, .07, 4, 8), b, -.13 + i * .033, .425 - Math.abs(i - 4) * .008, .125, 1, 0, .5 - i * .1); }
  }
  /* troca a pose da mão i (0 ou 1): solta, aberta, palma, copo, punho, aponta */
  mao(i, n) { const M = this.br[i].maos; if (M.agora === n) return; for (const k in M) if (k !== 'agora') M[k].visible = k === n; Object.defineProperty(M, 'agora', { value: n, writable: true, enumerable: false, configurable: true }); }
  /* pose: pe, festa, triste, susto, colado, bandeira (braço erguido, por cima da corrida), bote, drible, pronto */
  anda(dt) {
    this.t += dt * (this.v > .2 ? 4 + this.v * 1.75 : 2); const s = Math.sin(this.t), f = Math.min(1, this.v / 4.5), [b0, b1] = this.br, [p0, p1] = this.pe;
    let y = .585, incl = 0, B = [0, 0], Bz = [.12, .12], A = [-.25, -.25], P = [0, 0], J = [0, 0], cab = 0, gx = 0;
    if (this.v > .2) { P = [s * (.5 + f * .55), -s * (.5 + f * .55)]; J = [Math.max(0, -Math.cos(this.t)) * (.5 + f), Math.max(0, Math.cos(this.t)) * (.5 + f)]; B = [-s * (.5 + f * .7), s * (.5 + f * .7)]; A = [-.5 - f * .8, -.5 - f * .8]; incl = .05 + f * .17; y = .585 + Math.abs(Math.cos(this.t)) * .05 * f; gx = s * .12 * f; }
    else { y += s * .006; B = [s * .04, -s * .04]; cab = s * .025; }
    const po = this.pose; if (po === 'festa') { y = .585 + Math.abs(s) * .17; B = [-2.8, -2.8]; Bz = [.4 + s * .2, .4 - s * .2]; A = [-.2, -.2]; }
    else if (po === 'triste') { incl = .14; cab = .38; B = [-.15, -.15]; Bz = [.05, .05]; }
    else if (po === 'segura') { B = [-1.15, -1.15]; Bz = [-.22, -.22]; A = [-.55, -.55]; }
    else if (po === 'mira') { B = [-.95, -2.35]; Bz = [-.1, .25]; A = [-.3, -1.25]; P = [-.28, .3]; J = [.1, .25]; incl = -.08; gx = .28; }
    else if (po === 'arrasta') { const m = this.v > .15 ? s * .35 : 0; y = .4; incl = .95; cab = -.45; B = [-1.25, -1.25]; Bz = [-.16, -.16]; A = [-.1, -.1]; P = [-1.5 + m, -1.5 - m]; J = [1.35 - m * .6, 1.35 + m * .6]; }
    else if (po === 'susto') { y = .56; B = [-2.3, -2.3]; Bz = [.55, .55]; A = [-.5, -.5]; P = [-.25, .2]; J = [.4, .3]; cab = -.1; }
    else if (po === 'colado') { y = .57; B = [-1.45, -1.45]; Bz = [1.05, 1.05]; A = [-.25, -.25]; P = [-.12, .1]; J = [.2, .2]; cab = .06; gx = 0; this.t -= dt * 1.4; }
    else if (po === 'bandeira') incl += .04;
    else if (po === 'bote') { y = .5; incl = .62; cab = -.35; B = [-1.7, -1.7]; Bz = [.05, .05]; A = [-.1, -.1]; P = [-1.1, .75]; J = [.7, .35]; }
    else if (po === 'drible') { y = .5; incl = .22; B = [-.9, .7]; Bz = [.75, .75]; A = [-.9, -.9]; P = [-.75, .55]; J = [.8, .6]; gx = .5; }
    else if (po === 'pronto' && this.v <= .2) { y = .52; incl = .24; cab = -.2; B = [-.55, -.55]; Bz = [.42, .42]; A = [-.6, -.6]; P = [-.5, -.5]; J = [.62, .62]; }
    else if (po === 'pulo') { y = .62; incl = .12; cab = -.12; B = [-2.2, -2.2]; Bz = [.75, .75]; A = [-.3, -.3]; P = [-1.15, -.5]; J = [1.35, 1.15]; gx = 0; }
    else if (po === 'baixo') { const m = this.v > .2 ? s * .3 : 0; y = .37; incl = .5; cab = -.3; B = [-.75, -.75]; Bz = [.3, .3]; A = [-1.1, -1.1]; P = [-1.35 + m, -1.35 - m]; J = [1.85, 1.85]; gx = 0; }
    /* mãos: cada pose tem a sua */
    let M0 = po === 'bote' || po === 'susto' || po === 'colado' || po === 'pronto' || po === 'pulo' ? 'aberta' : po === 'festa' ? 'punho' : 'solta', M1 = M0;
    /* chegando perto da bandeira, o braço vai na direção dela com a mão aberta */
    if (this.alcanca && !this.leva) { B[1] = -1.45; Bz[1] = .02; A[1] = -.2; M1 = 'aberta'; }
    if (this.leva) { const alto = this.leva === 'palma'; B[1] = alto ? -2.5 : -1.22 - incl * .8 + s * f * .05; Bz[1] = alto ? .1 : .22; A[1] = alto ? -.3 : -.52; M1 = this.leva === 'mastro' || this.leva === 'pendura' ? 'punho' : this.leva; }
    const z = this.zoa; this.lingua.visible = z > 0;
    if (z > 0) { const r = z * 9, w = Math.sin(r), nao = Math.floor(z / 1.7 + this.d.num) % 2; y = .535 + Math.abs(w) * .07; incl = .14; gx = Math.sin(r / 2) * .3; cab = -.1; P = [-.25 - w * .35, -.25 + w * .35]; J = [.4 + w * .4, .4 - w * .4]; this.lingua.rotation.z = Math.sin(r * 2) * .5;
      if (nao) { /* não me pega: mão na cintura e o dedo dizendo que não */ B = [-.35, -2.05]; Bz = [.75, .35 + Math.sin(r * 1.4) * .3]; A = [-1.6, -.75]; M0 = 'punho'; M1 = 'aponta'; } else { /* lero-lero: polegar na orelha e os dedos abanando */ B = [-2.35, -2.35]; Bz = [.62 + Math.sin(r * 1.6) * .16, .62 - Math.sin(r * 1.6) * .16]; A = [-1.15, -1.15]; M0 = M1 = 'aberta'; } if (this.leva) { B[1] = -1.22; A[1] = -.52; Bz[1] = .22; M1 = this.leva === 'palma' ? 'palma' : this.leva === 'copo' ? 'copo' : 'punho'; } }
    this.mao(0, M0); this.mao(1, M1);
    const k = Math.min(1, dt * 16), L = (o, p, v) => { o[p] += (v - o[p]) * k; };
    L(this.q.position, 'y', y); L(this.q.rotation, 'x', incl); L(this.q.rotation, 'y', gx); L(this.cab.rotation, 'x', cab - incl * .6); L(this.cab.rotation, 'y', -gx * .8); L(b0.rotation, 'x', B[0]); L(b1.rotation, 'x', B[1]); L(b0.rotation, 'z', -Bz[0]); L(b1.rotation, 'z', Bz[1]); L(b0.j.rotation, 'x', A[0]); L(b1.j.rotation, 'x', A[1]);
    if (this.golpe > 0 && !this.leva) { const g = 1 - this.golpe / .32; b1.rotation.x = -3 + g * 3.4; b1.j.rotation.x = -.9 * (1 - g); this.q.rotation.y = .5 - g; }
    L(p0.rotation, 'x', P[0]); L(p1.rotation, 'x', P[1]); L(p0.j.rotation, 'x', J[0]); L(p1.j.rotation, 'x', J[1]);
  }
}
/* o vira-lata caramelo */
export function caramelo(mat) {
  const g = new THREE.Group(), c = '#c98a45', m = new Molde(); m.tp('cabelo'); m.bola(c, 0, .36, -.02, .13, .14, .25, 2); m.bola(c, 0, .4, .14, .125, .15, .14, 2); m.bola('#f1dcb8', 0, .33, .2, .08, .11, .08, 2); for (const s of [-1, 1]) for (const z of [-.17, .15]) { m.cil(c, s * .075, .17, z, .026, .34, .04); m.bola('#f1dcb8', s * .075, .025, z + .02, .036, .026, .05); }
  m.cil(c, 0, .52, .22, .07, .2, .07, .5); m.bola(c, 0, .62, .28, .115, .11, .125, 2); m.bola('#e8bd84', 0, .585, .39, .058, .05, .085, 2); m.tp('lata'); m.bola('#1d1412', 0, .61, .47, .024, .019, .017); for (const s of [-1, 1]) m.bola('#1d1412', s * .05, .645, .375, .017, .021, .013); m.tp('cabelo'); for (const s of [-1, 1]) m.bola('#8a5a2c', s * .105, .64, .25, .03, .085, .055, 2); m.tp('pano').add(new THREE.TorusGeometry(.076, .014, 8, 20), '#d9432f', 0, .53, .225, 1.1); g.add(m.malha(mat));
  const r = new THREE.Group(), q = new Molde(); q.tp('cabelo').tubo(c, [[0, 0, 0], [0, .12, -.08], [0, .24, -.04]], .024); r.add(q.malha(mat)); r.position.set(0, .42, -.24); g.add(r); g.rabo = r; return g;
}
