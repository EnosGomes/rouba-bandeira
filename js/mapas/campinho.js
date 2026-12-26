import { TorusGeometry } from 'three';
/* CAMPINHO DO ZÉ: o terrão atrás das casas, com trave de pau, mato e pipa no céu. Vem da loja.
   Metros, centro na linha do meio, campo comprido no eixo z. pecas: [nome, x, z, giro, opções] */
const PI = Math.PI;
export default {
  id: 'campinho', nome: 'Campinho do Zé', preco: 200, frase: 'Terra batida, trave de pau e poeira no pé.', aberto: true, chao: 'terra', verde: '#8aa552', poeira: '#b98a5c',
  ceu: { alto: '#3f9ad8', baixo: '#ffdca0', sol: '#ffe2b0', forca: 3.3, ambiente: 1.2 }, noite: { alto: '#0b1232', baixo: '#3f3a70', sol: '#9fb6ff', forca: .85, ambiente: .62 }, lampadas: [[-11.4, 6.2, -8], [11.4, 6.2, -8], [-11.4, 6.2, 9], [11.4, 6.2, 9]],
  camera: p => p.y > 7 || (Math.abs(p.x) < 13.4 && p.z > -18.4 && p.z < 30),
  pecas: [
    ['cerca', -14, -8, 90, { w: 16 }], ['cerca', -14, 10, 90, { w: 14 }], ['cerca', 14, -6, 90, { w: 14 }], ['cerca', 14, 11, 90, { w: 12 }], ['cerca', -6, -21, 0, { w: 13 }], ['cerca', 8, -21, 0, { w: 12 }],
    ['poste', -11.9, -8, 90, {}], ['poste', 11.9, -8, -90, {}], ['poste', -11.9, 9, 90, {}], ['poste', 11.9, 9, -90, {}],
    ['varal', 17, 2.4, 80, {}], ['poco', 16.8, -13, 0, {}], ['tambor', -12.6, -2, 0, {}], ['tambor', -12.7, -3, 0, {}], ['galinheiro', 18.6, 8, -90, {}], ['feno', -17, 3.4, 20, {}], ['feno', -17.4, 5.6, 70, {}], ['carroca', -18, -5, 70, {}], ['caixotes', 12.6, 15.4, 20, {}], ['tijolos', -12.6, 16, 60, {}], ['banco', -12.4, 4.6, 90, {}], ['banco', 12.4, 1.2, -90, {}], ['milharal', -21, -17, 0, { w: 12 }], ['milharal', 24, -20, 0, { w: 13 }],
    ['moita', -13, -17.6, 0, {}], ['moita', 12.8, -16.8, 0, {}], ['moita', -15.8, 15.8, 0, {}], ['moita', 16.4, 18, 0, {}]
  ],
  casas: [['casa', -9, -27, 0, { w: 9, d: 7, cor: '#8fbf6a', faixa: '#fff1da', topo: 'telhado', esq: '#8a5230', flor: true }], ['casa', 2.6, -28, 0, { w: 9.6, d: 7, and: 2, cor: '#f0b63c', faixa: '#7a3b8e', topo: 'laje', esq: '#2c5f8a', varanda: true }], ['casa', 14, -27, 0, { w: 9, d: 7, cor: '#e8788a', faixa: '#2f6fae', topo: 'platibanda', esq: '#2f6b4a' }]],
  arvores: [[-19, -10.6, 7, 3.4, '#5c9a45', '#f2a02c'], [20, 15, 6.6, 3.1, '#6fae4a', '#e6d256'], [-21, 12, 7.4, 3.4, '#4f8f3c'], [22, -8, 6.4, 3, '#5c9a45', '#d8553a'], [-20, 25, 6.8, 3.2, '#6fae4a'], [19, 28, 7, 3.2, '#4f8f3c'], [-25, -25, 7.6, 3.6, '#5c9a45'], [26, -28, 7.2, 3.4, '#6fae4a']],
  constroi(m) {
    /* traves de pau atrás das rodas, com rede de saco de laranja, e pneus meio enterrados */
    for (const s of [-1, 1]) { const z = s * 16.4; m.tp('madeira'); for (const x of [-2.4, 2.4]) { m.cil('#d9c29a', x, 1.1, z, .075, 2.2, .065, 0, 0, 14); m.cil('#c4a27c', x, .75, z + s * .75, .04, 1.9, .04, s * -.75, 0, 10); } m.cil('#d9c29a', 0, 2.2, z, .065, 5, .06, 0, PI / 2, 14); m.tp('pano'); for (let i = 0; i < 17; i++) m.tubo('#efe3c8', [[-2.4 + i * .3, 2.2, z], [-2.4 + i * .3, 1.1, z + s * .95], [-2.4 + i * .3, .04, z + s * 1.35]], .008, 4); for (let i = 1; i < 6; i++) m.tubo('#efe3c8', [[-2.4, 2.2 - i * .4, z + s * i * .25], [0, 2.14 - i * .4, z + s * (i * .25 + .06)], [2.4, 2.2 - i * .4, z + s * i * .25]], .008, 4); }
    m.tp('liso'); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) if (i !== 4) m.add(new (T())(.34, .12, 10, 24), i % 3 ? '#2c2a33' : ['#ffc93c', '#1f5fd0', '#dd3429'][i % 9 / 3 | 0], s * 11.1, .16, -14 + i * 3.5, 0, PI / 2);
    /* pipas no céu */ m.tp('pano'); for (const [x, y, z, c, d] of [[-13, 13, -24, '#dd3429', '#ffc93c'], [6, 16, -34, '#1f5fd0', '#fff1da'], [17, 12, -20, '#3fae6a', '#ffc93c']]) { m.caixa(c, x, y, z, 1, 1, .03, .3, 0, PI / 4); m.caixa(d, x, y, z + .02, .5, .5, .03, .3, 0, PI / 4); for (let i = 0; i < 9; i++) m.caixa(i % 2 ? c : d, x + Math.sin(i * .9) * .25, y - .9 - i * .3, z, .22, .12, .02, 0, 0, i * .7); m.tubo('#f4efe2', [[x, y, z], [x * .6, y * .55, z + 6], [x * .5 + 4 * Math.sign(x), 1.2, z + 12]], .008, 4); }
  },
  plateia: [[-12.4, 7.4], [-12.6, -5], [12.6, 4.4], [12.5, -10.6], [-12.5, 13], [12.7, 12]], cachorro: [-11.6, 11.4]
};
const T = () => TorusGeometry;
