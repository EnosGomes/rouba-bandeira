/* RUA 27, a mesma do Manchete: a rua inteira, da esquina até a praça da igreja.
   Metros, centro na linha do meio. A rua corre no eixo z: você joga do lado z positivo, olhando para z negativo.
   pecas: [nome, x, z, giro em graus, opções]. Giro 90 = frente para a direita, -90 = frente para a esquerda. */
const E = 90, D = -90, X = 18.2;
export default {
  id: 'rua27', nome: 'Rua 27',
  frase: 'Asfalto, giz e a turma toda na calçada.', poeira: '#a08f82',
  ceu: { alto: '#3f8fd4', baixo: '#ffcb8a', sol: '#ffd3a0', forca: 3.5, ambiente: 1.15 }, noite: { alto: '#0a0f2c', baixo: '#43346e', sol: '#9db4ff', forca: .85, ambiente: .6 }, lampadas: [[-9.8, 6.7, 2], [9.8, 6.7, -8], [-9.8, 6.7, -18], [9.8, 6.7, 12]],
  camera: p => p.y > 10 || (Math.abs(p.x) < 13 && p.z < 50 && p.z > -44),
  casas: [
    ['casa', -X, 37, E, { w: 9, d: 7, cor: '#e8788a', faixa: '#fff1da', topo: 'platibanda', esq: '#3f7f8f', porta: 'portao' }],
    ['casa', -X, 27, E, { w: 9.4, d: 7, and: 2, cor: '#f0b63c', faixa: '#fff1da', topo: 'laje', esq: '#2f6b4a', varanda: true, ar: true }],
    ['casa', -X, 17.2, E, { w: 9, d: 7, cor: '#3f9fb5', faixa: '#f4e3c1', topo: 'telhado', esq: '#8a5230', flor: true }],
    ['mercearia', -X, 7, E, { w: 10.2, d: 7, and: 2, cor: '#f3e3b4', faixa: '#c4452f', topo: 'platibanda', esq: '#2f6b4a', base: '#c4452f' }],
    ['casa', -X, -2.8, E, { w: 8.6, d: 7, cor: '#e06a3a', faixa: '#ffe6b8', topo: 'platibanda', esq: '#2c5f8a', toldo: '#2f8f5b' }],
    ['muroVivo', -15, -10.2, E, { w: 5.8, cor: '#d9b48a', flor: true }],
    ['casa', -X, -17.6, E, { w: 9, d: 7, and: 2, cor: '#8f80bb', faixa: '#fff1da', topo: 'telhado', esq: '#c4452f' }],
    ['casa', -X, -27, E, { w: 9, d: 7, cor: '#f3ead6', faixa: '#2f6fae', topo: 'platibanda', esq: '#2f6fae', porta: 'portao' }],
    ['casa', X, 38, D, { w: 9, d: 7, and: 2, cor: '#7fb8a0', faixa: '#fff1da', topo: 'laje', esq: '#7a3b4e' }],
    ['casa', X, 28, D, { w: 9.4, d: 7, cor: '#f2a28a', faixa: '#7a3b4e', topo: 'telhado', esq: '#5b3a24', flor: true, inv: true }],
    ['casa', X, 18, D, { w: 9.2, d: 7, and: 2, cor: '#5f8fd0', faixa: '#fff1da', topo: 'platibanda', esq: '#c4452f', varanda: true }],
    ['muroVivo', 15, 10.4, D, { w: 5.4, cor: '#e3a98c' }],
    ['casa', X, 3, D, { w: 9.2, d: 7, cor: '#ffd069', faixa: '#c4452f', topo: 'platibanda', esq: '#2f7f5a', toldo: '#c4452f', inv: true }],
    ['casa', X, -7, D, { w: 9.4, d: 7, and: 2, cor: '#e8574a', faixa: '#ffe6b8', topo: 'laje', esq: '#2c5f8a', varanda: true, ar: true, porta: 'portao' }],
    ['casa', X, -17, D, { w: 9, d: 7, cor: '#8fbf6a', faixa: '#fff1da', topo: 'telhado', esq: '#8a5230', flor: true }],
    ['casa', X, -27, D, { w: 9, d: 7, and: 2, cor: '#f7b7a0', faixa: '#a8324a', topo: 'platibanda', esq: '#a8324a' }]
  ],
  pecas: [
    ['calcada', -12.9, 5, E, { w: 76, d: 3.6, h: .16 }], ['calcada', 12.9, 5, D, { w: 76, d: 3.6, h: .16 }],
    ['calcada', 0, -45.4, 0, { w: 74, d: 5, h: .16 }], ['igreja', 0, -58, 0, {}],
    ['casa', -17, -52, 0, { w: 9, d: 7, and: 2, cor: '#ffd069', faixa: '#fff1da', topo: 'platibanda', esq: '#2f6b4a' }], ['casa', -27.4, -52, 0, { w: 9, d: 7, cor: '#e8788a', faixa: '#fff1da', topo: 'telhado', esq: '#2c5f8a' }],
    ['casa', 17, -52, 0, { w: 9, d: 7, cor: '#3f9fb5', faixa: '#fff1da', topo: 'platibanda', esq: '#c4452f' }], ['casa', 27.4, -52, 0, { w: 9, d: 7, and: 2, cor: '#f2a28a', faixa: '#7a3b4e', topo: 'laje', esq: '#5b3a24' }],
    ['casa', -14, 56, 180, { w: 11, d: 7, and: 2, cor: '#f0b63c', faixa: '#fff1da', topo: 'platibanda', esq: '#2f6b4a' }], ['casa', -2, 56, 180, { w: 10, d: 7, cor: '#e06a3a', faixa: '#fff1da', topo: 'telhado', esq: '#2c5f8a' }], ['casa', 9.5, 56, 180, { w: 10, d: 7, and: 2, cor: '#7fb8a0', faixa: '#fff1da', topo: 'laje', esq: '#c4452f' }],
    ['postao', -11.5, 22, 0, {}], ['postao', -11.5, 2, 0, { trafo: true }], ['postao', -11.5, -18, 0, {}], ['postao', -11.5, 42, 0, {}], ['postao', 11.5, 12, 180, {}], ['postao', 11.5, -8, 180, {}], ['postao', 11.5, 32, 180, {}], ['postao', 11.5, -28, 180, {}],
    ['fusca', -9.7, 24.5, 90, { cor: '#4aa3df' }], ['kombi', 9.6, -21.8, 90, { cor: '#d9553f' }], ['fusca', 9.7, 26, -90, { cor: '#f2c230' }], ['fusca', -9.7, -23, -90, { cor: '#e9e0cc' }], ['kombi', -14, -38, 0, { cor: '#3f9f8f' }],
    ['orelhao', 13.6, 8.4, -90, {}], ['banco', -13.7, -8, 90, {}], ['carrinho', 12.6, -1.6, 90, {}], ['caixotes', -13.4, 12.4, 80, {}], ['tijolos', 13.6, 11.6, 90, {}], ['tambor', -13.8, 14.2, 0, {}], ['bicicleta', 13.8, 4.6, 82, {}], ['bicicleta', -13.8, 2, 97, {}],
    ['cadeira', -13.2, -2.4, 80, { cor: '#2f8f5b' }], ['cadeira', -13.3, -3.6, 100, { cor: '#d9432f' }], ['cadeira', 13.3, 18.6, -84, { cor: '#1f5fd0' }], ['cadeira', 13.2, 17.4, -100, { cor: '#e0a02c' }],
    ['bandeirinhas', 0, 20.5, 90, { vao: 23 }], ['bandeirinhas', 0, -20.5, 90, { vao: 23 }], ['bandeirinhas', 0, -31, 90, { vao: 23 }]
  ],
  /* árvores: [x, z, altura, raio da copa, cor, fruta] */
  arvores: [[-17.6, -10.4, 6.6, 3.1, '#5c9a45', '#f2a02c'], [17.6, 10.6, 5.8, 2.7, '#6fae4a', '#e6d256'], [-9.5, -42, 6.5, 2.8, '#5c9a45'], [9.5, -42, 6.5, 2.8, '#4f8f3c'], [-20, -42.6, 5.6, 2.5, '#6fae4a'], [20, -42.6, 5.6, 2.5, '#5c9a45'], [-25, 12, 7, 3, '#4f8f3c'], [25.4, -12, 7.4, 3.2, '#5c9a45'], [25, 23, 6.8, 3, '#6fae4a'], [-25.5, -22, 7, 3, '#5c9a45'], [22, 47, 6.5, 3, '#4f8f3c'], [-24, 47, 6.5, 3, '#5c9a45']],
  /* quem mora na rua assiste da calçada: [x, z] */
  plateia: [[-12.2, 9], [-12.5, 6.8], [12.4, -4.4], [12.3, 14.4], [-12.4, -12.6], [12.5, -11.6]], cachorro: [-12, 11]
};
