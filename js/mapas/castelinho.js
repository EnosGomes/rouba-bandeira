import { CircleGeometry } from 'three';
/* CASTELINHO: o ginásio do bairro, com cara de castelo. O mesmo do Queimado, virado de comprido para caber o campo.
   Metros, centro na linha do meio. A quadra corre no eixo z: você joga do lado z positivo. */
const LADO = 6, FUNDO = 7, SOBE = .55, PASSO = .95, XA = 11.9, ZA = 18.9, ZP = 22;
const pedra = '#d9a066', pedra2 = '#c98d55', faixa = '#8e2f4c', roxo = i => i % 2 ? '#7d6fa8' : '#8f80bb', PI = Math.PI;
export default {
  id: 'castelinho', nome: 'Castelinho', frase: 'Ginásio com torcida, placar e piso encerado.', ginasio: true,
  ceu: { alto: '#150d28', baixo: '#3a2656', sol: '#fff0d8', forca: 2.7, ambiente: 1.25, nuvem: 0, vista: [70, 260], luz: [-13, 31, 9] },
  noite: { alto: '#0b0718', baixo: '#241636', sol: '#cfd8ff', forca: 1.75, ambiente: .8, nuvem: 0, vista: [70, 260], luz: [-13, 31, 9] },
  /* onde a câmera pode ficar: dentro da quadra ou acima das cabeças */
  camera: p => p.y > 7.2 || (Math.abs(p.x) < 11 && p.z > -18 && p.z < 21.4) || (p.y > 3 && Math.abs(p.x) < 11.4 && p.z > -18 && p.z < 27),
  constroi(m, teto, { letreiro, placa }) {
    m.tp('liso').caixa('#3a2d58', 0, -.12, 1, 80, .2, 90);
    /* arquibancadas dos dois lados, a do fundo e a baixinha atrás de você */
    m.tp('concreto'); const degrau = (i, h, x, z, w, d, bx, bz, bw, bd) => { m.caixa(roxo(i), x, h / 2, z, w, h, d); m.caixa('#ffc93c', bx, h + .01, bz, bw, .03, bd); };
    for (let i = 0; i < LADO; i++) { const h = .7 + i * SOBE; for (const s of [-1, 1]) { const x = s * (XA + i * PASSO); degrau(i, h, x, 0, PASSO, 35, x - s * (PASSO / 2 - .05), 0, .08, 35); for (const z of [-9, 9]) m.caixa('#fff1da', x, h + .015, z, PASSO * .7, .04, 1.1); } }
    for (let i = 0; i < FUNDO; i++) { const h = .7 + i * SOBE, z = -ZA - i * PASSO; degrau(i, h, 0, z, 21.6, PASSO, 0, z + PASSO / 2 - .05, 21.6, .08); m.caixa('#fff1da', 0, h + .015, z, 1.1, .04, PASSO * .7); }
    for (let i = 0; i < 2; i++) degrau(i, .3 + i * .3, 0, ZP + i * 1.1, 21.6, 1.1, 0, ZP - .5 + i * 1.1, 21.6, .08);
    /* muralha com ameias, janelas acesas e torres */
    m.tp('reboco'); const T = 8.6, X = 18.4, Z = 26.6; m.caixa(pedra, 0, T / 2, -Z, 40, T, .8); m.caixa(faixa, 0, 5.4, -Z + .45, 37, .5, .1); m.caixa(pedra, 0, T / 2, Z + 2, 40, T, .8);
    for (const s of [-1, 1]) { m.caixa(pedra, s * X, T / 2, 1, .8, T, 56); m.caixa(faixa, s * (X - .45), 5.4, 1, .1, .5, 55); for (let i = 0; i < 21; i++) m.caixa(pedra2, s * X, T + .5, -25 + i * 2.6, .95, 1.1, 1.3); }
    for (let i = 0; i < 15; i++) for (const z of [-Z, Z + 2]) m.caixa(pedra2, -18.2 + i * 2.6, T + .5, z, 1.3, 1.1, .95);
    m.tp('tijolo'); for (let i = 0; i < 46; i++) m.caixa(pedra2, ((i * 7.31) % 35) - 17.5, 4.9 + ((i * 1.7) % 3.4), -Z + .43, 1, .42, .06); for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1; m.caixa(pedra2, s * (X - .43), 4.4 + ((i * 1.9) % 3.8), ((i * 9.7) % 52) - 25, .06, .42, 1); }
    m.tp('reboco'); for (const x of [-17.6, 17.6]) for (const z of [-25.8, 27.6]) { m.cil(pedra, x, 5.8, z, 2.2, 11.6, 2.1, 0, 0, 24); m.cil(faixa, x, 10, z, 2.3, .5, 2.3, 0, 0, 24); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; m.caixa(pedra2, x + Math.cos(a) * 2, 12, z + Math.sin(a) * 2, .9, 1, .9, -a); } m.tp('pano').cil('#fff1da', x, 14, z, .05, 4, .05); m.caixa(z < 0 ? '#dd3429' : '#1f5fd0', x + .9, 15.3, z, 1.8, 1.1, .05); m.tp('reboco'); }
    m.tp('liso'); const janela = (x, y, z, r) => { const c = Math.cos(r), s = Math.sin(r), f = (a, b, k) => [x + a * c + k * s, y + b, z - a * s + k * c]; m.caixa('#fff0b8', ...f(0, 0, 0), 1, 1.5, .08, r); m.add(DISCO(), '#fff0b8', ...f(0, .75, .01), 0, r, 0, 1, 1, 1, 0); m.caixa(faixa, ...f(0, .2, .06), .09, 2, .06, r); m.caixa(faixa, ...f(0, 0, .06), 1, .09, .06, r); };
    for (const x of [-14.4, -11, 11, 14.4]) janela(x, 7, -Z + .46, 0); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) janela(s * (X - .46), 7, -21 + i * 6, -s * PI / 2);
    /* placas em volta da quadra */
    const nomes = [['PADARIA DO SEU ZÉ', '#c98500'], ['RUA 27', '#1f5fd0'], ['SORVETE DO JUCA', '#d63b80'], ['ROUBA-BANDEIRA', '#d9432f'], ['MERCADINHO DA NINA', '#1f8a4a'], ['BICICLETARIA MOLA', '#7a3fc4'], ['GELINHO DA BIA', '#0f8a94']];
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) placa(...nomes[(i + (s > 0 ? 3 : 0)) % 7], s * 11.32, .46, -15 + i * 5, 4.9, .8, -s * PI / 2); for (let i = 0; i < 4; i++) placa(...nomes[(i * 2 + 1) % 7], -8.1 + i * 5.4, .46, -18.3, 5.3, .8, 0);
    letreiro('CASTELINHO', 0, 10.4, -Z + .5, 13, 2);
    /* vigas com refletores: somem quando a câmera sobe */
    teto.tp('lata'); for (const z of [-20, -7, 6]) { teto.caixa('#5a4d78', 0, 12.2, z, 37, .22, .22); teto.caixa('#5a4d78', 0, 13.3, z, 37, .16, .16); for (let i = 0; i < 24; i++) teto.caixa('#5a4d78', -17.7 + i * 1.54, 12.75, z, .08, 1.35, .08, 0, 0, i % 2 ? .75 : -.75); for (const x of [-12, -4, 4, 12]) { teto.caixa('#2c2440', x, 11.8, z, 1.7, .5, .6); teto.tp('liso').caixa('#fffbe6', x, 11.52, z, 1.5, .06, .46); teto.tp('lata'); } }
  },
  /* placar luminoso: [x, y, z, largura, altura] */
  lousa: [0, 7.3, -26.05, 8, 2.75],
  /* torcida: [x, y, z, giro] */
  torcida: () => { const l = []; for (const s of [-1, 1]) for (let i = 0; i < LADO; i++) for (let j = 0; j < 41; j++) { const z = -16.6 + j * .82 + (i % 2) * .3; if (Math.abs(Math.abs(z) - 9) < .85 || (j * 13 + i * 29 + s * 3 + 9) % 11 < 3) continue; l.push([s * (XA + .1 + i * PASSO), .7 + i * SOBE, z, -s * PI / 2]); }
    for (let i = 0; i < FUNDO; i++) for (let j = 0; j < 25; j++) { const x = -10 + j * .82 + (i % 2) * .3; if (Math.abs(x) > .85 && (j * 7 + i * 17) % 9 > 1) l.push([x, .7 + i * SOBE, -ZA - .1 - i * PASSO, 0]); } for (let i = 0; i < 2; i++) for (let j = 0; j < 25; j++) if ((j * 5 + i * 3) % 7 > 1) l.push([-10 + j * .82, .3 + i * .3, ZP + .1 + i * 1.1, PI]); return l; }
};
let disco; const DISCO = () => disco ||= new CircleGeometry(.5, 20, 0, PI);
