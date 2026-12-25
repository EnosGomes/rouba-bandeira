/* REGRAS: a lógica inteira do Rouba-Bandeira, sem nenhum desenho.
   Metros. x vai para a direita, z vai para baixo na rua. Seu time (0) mora em z positivo, os rivais (1) em z negativo. */
const { hypot, sin, cos, PI, min, max, abs, random } = Math;
export const rnd = (a, b) => a + random() * (b - a), clamp = (v, a, b) => max(a, min(b, v)), dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
/* o campo: meia largura, meio comprimento, onde fica a bandeira e o raio da roda */
export const LX = 9.4, LZ = 15.6, BZ = 12.4, RODA = 1.8;
/* o que dá para afinar: velocidades em m/s, tempos em segundos, distâncias em metros */
export const TUNE = { anda: 4.9, corre: 6.5, comBandeira: .92, cola: .8, colaBote: 1.25, salva: .95, pega: .75, paciencia: 4, livre: 2, castigo: 7, pulo: .62, altura: .8, baixo: .45, folegoBaixo: 1 };
const DIF = { facil: { vel: .9, pensa: .34, bote: .35, drible: .25, ataque: 1 }, medio: { vel: .97, pensa: .2, bote: .6, drible: .5, ataque: 2 }, dificil: { vel: 1, pensa: .13, bote: .72, drible: .7, ataque: 2 } };
export const TATICAS = ['equilibra', 'ataca', 'defende'];
/* modo: 'eu' = uma criança só; 'troca' = você troca e os outros jogam sozinhos; 'tudo' = você troca e os outros esperam parados.
   passe: 'sim' deixa jogar a bandeira para um colega (nasce desligado). mapa e item só mudam o desenho.
   pego: 'cola' = fica colado até um colega encostar; 'volta' = volta para o fundo do próprio campo */
export const J = { S: null, eu: null, demo: true, opt: { modo: 'troca', pego: 'cola', pontos: '3', dif: 'medio', passe: 'nao', mapa: 'rua27', item: 'bandeira' }, ev: () => {}, nomes: [[], []] };
export const input = { x: 0, z: 0, corre: false, baixa: false };
const ev = (n, d) => J.demo && n !== 'novo' ? 0 : J.ev(n, d);
export const lado = t => t ? -1 : 1, livres = t => J.S.pl.filter(p => p.t === t && p.e === 'livre');
/* no campo do adversário? */
export const fora = p => p.z * lado(p.t) < -.1;
const naRoda = p => hypot(p.x, p.z + lado(p.t) * BZ) < RODA;
/* a roda da bandeira é área protegida: lá dentro (ou com o pé na linha) ninguém é colado, sem limite de tempo */
export const naArea = p => fora(p) && hypot(p.x, p.z + lado(p.t) * BZ) < RODA + .3;
export const protegido = p => p.inv > 0 || naArea(p);
const cfg = t => t === 0 && !J.auto ? DIF.medio : DIF[J.opt.dif];

export function novo(demo) {
  J.demo = demo; const pl = [];
  for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) pl.push({ t, i, n: t * 5 + i, nome: J.nomes[t][i] });
  J.S = { modo: 'conta', t: 0, pl, placar: [0, 0], ultimo: null, tatica: ['equilibra', 'equilibra'], band: [{ t: 0 }, { t: 1 }] }; J.eu = demo ? null : pl[0]; arruma(); ev('novo');
}
function arruma() {
  const S = J.S; S.modo = 'conta'; S.t = 0; S.num = 4; S.pens = [0, 0]; S.vence = null; S.trocaEm = 0;
  for (const p of S.pl) { const s = lado(p.t); Object.assign(p, { x: [0, -3.4, 3.4, -6.6, 6.6][p.i] * s, z: s * [3.4, 5.2, 5.2, 8.2, 8.2][p.i], vx: 0, vz: 0, fx: 0, fz: -s, e: 'livre', fol: 1, cansou: false, inv: 0, pique: 0, pula: 0, y: 0, cdp: 0, baixo: false, tb: 0, agacha: 0, esq: 0, bote: 0, drible: 0, rec: 0, cd: 0, dx: 0, dz: 0, papel: 'def', alvo: null, pensa: rnd(0, .3), espera: rnd(.5, 3), vai: { x: 0, z: 0, corre: false }, lad: random() < .5 ? -1 : 1 }); }
  for (const b of S.band) { b.by = null; b.x = 0; b.z = lado(b.t) * BZ; b.volta = 0; b.voa = null; b.y = 0; b.ox = b.x; b.oz = b.z; }
}
export function step(dt) {
  const S = J.S; S.t += dt;
  if (S.modo === 'conta') { const n = 3 - Math.floor(S.t / .7); if (n !== S.num) { S.num = n; if (n > 0) ev('conta', n); else { S.modo = 'joga'; S.t = 0; ev('valeu'); } } }
  else if (S.modo === 'ponto') { if (S.t > 3.4) { if (S.placar[S.vence] >= +J.opt.pontos) { S.modo = 'fim'; S.t = 0; ev('fim', S.vence); } else { arruma(); ev('rodada'); } } }
  if (S.modo !== 'joga') { for (const p of S.pl) { p.vx *= .88; p.vz *= .88; p.x += p.vx * dt; p.z += p.vz * dt; p.bote = p.drible = 0; p.pula = 0; p.y *= .8; p.baixo = false; } return; }
  for (let t = 0; t < 2; t++) if ((S.pens[t] -= dt) <= 0) { S.pens[t] = .4; papeis(t); }
  for (const p of S.pl) mexe(p, dt);
  empurra(); toques(); bandeiras(dt); if (S.modo !== 'joga') return;
  if (J.opt.pego === 'cola') for (let t = 0; t < 2; t++) if (!livres(t).length) return ponto(1 - t, 'todos');
  /* quem você controla foi colado: passa sozinho para outro, se der */
  if (J.eu && J.opt.modo !== 'eu') { if (J.eu.e !== 'livre') { if ((S.trocaEm += dt) > 1.1) { S.trocaEm = 0; const l = livres(0); if (l.length) assume(l.sort((a, b) => dist(a, J.eu) - dist(b, J.eu))[0]); } } else S.trocaEm = 0; }
}
function ponto(t, como, quem) { const S = J.S; S.placar[t]++; S.vence = t; S.modo = 'ponto'; S.t = 0; S.ultimo = { t, como, quem }; ev('ponto', S.ultimo); }

/* ================= MOVIMENTO ================= */
function mexe(p, dt) {
  for (const k of ['inv', 'bote', 'drible', 'rec', 'cd', 'pula', 'cdp', 'agacha', 'esq']) if (p[k] > 0) p[k] = max(0, p[k] - dt);
  if (p.e === 'colado') { p.vx = p.vz = 0; return; }
  const S = J.S, s = lado(p.t); let q = p.vai, meu = p === J.eu;
  if (p.e === 'volta') { const dz = s * (LZ - 1.6) - p.z; q = { x: 0, z: abs(dz) < .4 ? 0 : Math.sign(dz) * .8, corre: false }; if (abs(dz) < .6 && (p.cast -= dt) <= 0) { p.e = 'livre'; p.fol = 1; ev('voltou', p); } }
  else if (meu) q = input; else if (p.t === 0 && !J.auto && !J.demo && J.opt.modo === 'tudo') q = p.vai = { x: 0, z: 0, corre: false }; else if ((p.pensa -= dt) <= 0) { p.pensa = cfg(p.t).pensa * rnd(.7, 1.3); pensa(p); q = p.vai; }
  /* pulo e agachar. A esquiva por baixo dura 1 segundo e se recupera em pé */
  p.y = p.pula > 0 ? sin((1 - p.pula / TUNE.pulo) * PI) * TUNE.altura : 0; p.baixo = p.e === 'livre' && p.pula <= 0 && p.bote <= 0 && p.drible <= 0 && (meu ? !!input.baixa : p.agacha > 0); p.tb = clamp(p.tb + (p.baixo ? dt : -dt * .6), 0, TUNE.folegoBaixo);
  let l = hypot(q.x, q.z), x = q.x, z = q.z; if (l > 1) { x /= l; z /= l; l = 1; }
  if (p.fol <= 0) p.cansou = true; if (p.fol > .3) p.cansou = false; const corre = q.corre && !p.cansou && !p.baixo && l > .3; p.corre = corre;
  if (p.e !== 'volta') p.fol = clamp(p.fol + (corre ? -dt / 3.4 : dt / (l > .3 ? 6 : 3.6)), 0, 1);
  let v = corre ? TUNE.corre : TUNE.anda; if (S.band[1 - p.t].by === p) v *= TUNE.comBandeira; if (!meu) v *= cfg(p.t).vel; if (p.rec > 0) v *= .35; if (p.baixo) v *= TUNE.baixo;
  if (p.bote > 0 || p.drible > 0) { p.vx = p.dx; p.vz = p.dz; } else { const k = min(1, dt * (l > .1 ? 9 : 12)); p.vx += (x * v - p.vx) * k; p.vz += (z * v - p.vz) * k; if (l > .15) { p.fx = x / l; p.fz = z / l; } }
  p.x = clamp(p.x + p.vx * dt, -LX + .2, LX - .2); p.z = clamp(p.z + p.vz * dt, -LZ + .2, LZ - .2);
  /* p.pique só conta há quanto tempo está na roda: serve para os bots não morarem lá. Quem defende nunca pisa na própria roda */
  if (naArea(p)) { if (!p.pique) ev('entrouRoda', p); p.pique += dt; } else p.pique = 0;
  if (p.e === 'livre') { const bz = s * BZ, d = hypot(p.x, p.z - bz), R = RODA + .6; if (d < R) { const k = R / (d || 1); p.x = (p.x || .01) * k; p.z = bz + (p.z - bz) * k; } }
}
function empurra() { const P = J.S.pl; for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) { const a = P[i], b = P[j]; if (a.t !== b.t && a.e !== 'colado' && b.e !== 'colado' || a.e === 'volta' || b.e === 'volta' || naArea(a) || naArea(b)) continue; /* na área protegida ninguém empurra ninguém para fora */ const d = dist(a, b), R = .62; if (d < R) { const k = (R - d) / 2 / (d || .01), x = (a.x - b.x || .01) * k, z = (a.z - b.z) * k; if (a.e !== 'colado') { a.x += x; a.z += z; } if (b.e !== 'colado') { b.x -= x; b.z -= z; } } } }
/* o botão de ação: no seu campo é bote, no campo deles é drible */
export function age(p = J.eu, x = input.x, z = input.z) {
  if (!p || J.S.modo !== 'joga' || p.e !== 'livre' || p.cd > 0 || p.rec > 0) return; let l = hypot(x, z); if (l < .2) { x = p.fx; z = p.fz; l = 1; } x /= l; z /= l;
  if (fora(p)) { if (p.fol < .15) return; p.drible = .24; p.inv = max(p.inv, .3); p.cd = 1.7; p.fol = max(0, p.fol - .22); p.dx = x * 8.6; p.dz = z * 8.6; ev('drible', p); }
  else { p.bote = .24; p.rec = .72; p.cd = 1; p.dx = x * 8.8; p.dz = z * 8.8; ev('bote', p); }
  p.fx = x; p.fz = z;
}

/* pular escapa do bote (que vem por baixo) e alcança passe alto; agachar escapa do braço de quem está em pé */
export function pula(p = J.eu) { if (!p || J.S.modo !== 'joga' || p.e !== 'livre' || p.pula > 0 || p.cdp > 0 || p.bote > 0 || p.drible > 0 || p.rec > 0 || p.fol < .1) return; p.pula = TUNE.pulo; p.cdp = 1; p.agacha = 0; p.fol = max(0, p.fol - .12); ev('pulou', p); }
const esquiva = (a, d) => d.bote > 0 ? a.y > .25 && 'Por cima!' : a.baixo && a.tb < TUNE.folegoBaixo && 'Por baixo!';

/* ================= COLAR, SALVAR E ROUBAR ================= */
function toques() {
  const S = J.S;
  for (const a of S.pl) { if (a.e !== 'livre' || !fora(a) || protegido(a)) continue;
    for (const d of S.pl) if (d.t !== a.t && d.e === 'livre' && !fora(d) && !(d.rec > 0 && d.bote <= 0) && dist(a, d) < (d.bote > 0 ? TUNE.colaBote : TUNE.cola)) { const q = esquiva(a, d); if (q) { if (a.esq <= 0) { a.esq = .9; ev('escapou', { p: a, q }); } continue; } cola(a, d); break; } }
  for (const c of S.pl) if (c.e === 'colado') for (const a of S.pl) if (a.t === c.t && a.e === 'livre' && dist(a, c) < TUNE.salva) { c.e = 'livre'; c.inv = TUNE.livre; c.pensa = 0; c.papel = 'def'; c.espera = rnd(1, 3); a.inv = max(a.inv, .7); ev('salvo', c); break; }
}
function cola(a, d) { const b = J.S.band[1 - a.t], tinha = b.by === a; if (tinha) { b.by = null; b.volta = .7; b.ox = a.x; b.oz = a.z; } a.e = J.opt.pego === 'cola' ? 'colado' : 'volta'; a.vx = a.vz = 0; a.drible = a.pula = a.y = a.agacha = 0; a.baixo = false; a.cast = TUNE.castigo; d.golpe = .32; ev('pego', { p: a, d, tinha }); }
function bandeiras(dt) {
  const S = J.S;
  for (const b of S.band) { const s = lado(b.t), bz = s * BZ;
    if (b.by) { const p = b.by; b.x = p.x; b.z = p.z; if (!fora(p) && p.z * lado(p.t) > .15) return ponto(p.t, 'bandeira', p); continue; }
    if (b.voa) { voando(b, dt); continue; }
    if (b.volta > 0) { b.volta = max(0, b.volta - dt); const k = 1 - b.volta / .7; b.x = b.ox * (1 - k); b.z = b.oz + (bz - b.oz) * k; continue; }
    b.x = 0; b.z = bz; for (const p of S.pl) if (p.t !== b.t && p.e === 'livre' && dist(p, b) < TUNE.pega) { b.by = p; p.pique = max(p.pique, TUNE.paciencia - 2.2); p.pensa = 0; ev('roubou', p); break; } }
}

/* ================= PASSAR A BANDEIRA ================= */
/* só entre colegas que estão no campo dos rivais: ninguém joga a bandeira por cima da linha */
export const podePassar = () => J.opt.passe === 'sim' ? rotuloPasse() : '';
export const rotuloPasse = () => J.S.modo === 'joga' && J.eu?.e === 'livre' && fora(J.eu) ? (J.S.band[1].by === J.eu ? 'Passar' : J.S.band[1].by ? 'Pedir' : '') : '';
const colegas = p => J.S.pl.filter(a => a.t === p.t && a !== p && a.e === 'livre' && fora(a) && dist(a, p) < 11 && dist(a, p) > 1.1);
function joga(p, a) { const b = J.S.band[1 - p.t], d = max(.32, dist(p, a) / 11); b.by = null; b.voa = { x: p.x, z: p.z, t: 0, d, de: p, para: a, h: .5 + dist(p, a) * .13 }; p.golpe = .32; p.fx = (a.x - p.x) / (dist(a, p) || 1); p.fz = (a.z - p.z) / (dist(a, p) || 1); a.pensa = 0; ev('passou', { p, a }); return true; }
export function passa(x = input.x, z = input.z) {
  if (J.S.modo !== 'joga') return false; if (J.opt.passe !== 'sim') { ev('semPasse'); return false; } const q = podePassar(); if (!q) { ev('semBandeira'); return false; } const p = J.S.band[1].by; if (q === 'Pedir') { if (dist(p, J.eu) < 11) return joga(p, J.eu); ev('longe'); return false; }
  const l = hypot(x, z), ux = l > .2 ? x / l : p.fx, uz = l > .2 ? z / l : p.fz, L = colegas(p).map(a => ({ a, v: ((a.x - p.x) * ux + (a.z - p.z) * uz) / dist(a, p) * 6 - dist(a, p) * .3 })).sort((a, b) => b.v - a.v); if (!L.length) { ev('ninguem'); return false; } return joga(p, L[0].a);
}
function voando(b, dt) {
  const v = b.voa, S = J.S; v.t += dt; const k = min(1, v.t / v.d), a = v.para; b.x = v.x + (a.x - v.x) * k; b.z = v.z + (a.z - v.z) * k; b.y = sin(k * PI) * v.h; if (k < .45) return;
  const fim = () => { b.voa = null; b.y = 0; }, cai = () => { fim(); b.volta = .7; b.ox = b.x; b.oz = b.z; };
  for (const d of S.pl) if (d.t === b.t && d.e === 'livre' && b.y < 1.25 + d.y && dist(d, b) < .95) { cai(); d.golpe = .32; ev('cortou', d); return; }
  for (const q of S.pl) if (q.t !== b.t && q !== v.de && q.e === 'livre' && fora(q) && b.y < 1.1 + q.y && dist(q, b) < .9) { fim(); b.by = q; q.pensa = 0; ev('recebeu', q); if (v.de === J.eu) assume(q); return; }
  if (k >= 1) { cai(); ev('caiu'); }
}

/* ================= TROCAR DE JOGADOR E TÁTICA ================= */
export function assume(p) { if (!J.eu || J.opt.modo === 'eu' || !p || p === J.eu || p.t !== 0 || p.e !== 'livre') return false; J.eu.vai = { x: 0, z: 0, corre: false }; J.eu.pensa = .15; J.eu = p; J.S.trocaEm = 0; ev('assumiu', p); return true; }
export function troca(d) { if (!J.eu || J.opt.modo === 'eu') return false; for (let k = 1; k < 5; k++) if (assume(J.S.pl[(J.eu.i + d * k + 25) % 5])) return true; return false; }
export function tatica(v) { const S = J.S; S.tatica[0] = v || TATICAS[(TATICAS.indexOf(S.tatica[0]) + 1) % 3]; S.pens[0] = 0; ev('tatica', S.tatica[0]); }

/* ================= CABEÇA DOS BOTS ================= */
/* reparte as tarefas do time: quem busca a bandeira, quem salva, quem marca quem */
function papeis(t) {
  const S = J.S, s = lado(t), L = livres(t), bots = L.filter(p => p !== J.eu), eu = L.find(p => p === J.eu), minha = S.band[t], dela = S.band[1 - t], levo = dela.by;
  const tat = S.tatica[t]; let n = tat === 'ataca' ? 4 : tat === 'defende' ? 1 : t === 1 || J.auto ? cfg(t).ataque : 2; if (t === 1 && S.placar[0] > S.placar[1]) n++; if (eu && fora(eu)) n--; if (S.t > 80) n++; /* rodada longa: todo mundo se arrisca mais */
  /* invasores no meu campo, do mais perigoso ao menos */
  const inv = S.pl.filter(p => p.t !== t && p.e === 'livre' && fora(p)).sort((a, b) => (minha.by === b) - (minha.by === a) || dist(a, minha) - dist(b, minha));
  if (levo && levo !== J.eu) levo.papel = 'leva';
  let resto = bots.filter(p => p !== levo);
  /* salvar: só quando ninguém está escapando com a bandeira */
  const presos = S.pl.filter(p => p.t === t && p.e === 'colado'); if (presos.length && !(minha.by && resto.length < 3)) { let q = presos.length > 2 ? 2 : 1; for (const c of presos.sort((a, b) => abs(a.z) - abs(b.z))) { if (!q || resto.length < (inv.length ? 2 : 1)) break; const k = resto.sort((a, b) => dist(a, c) - (a.papel === 'salva' ? 4 : 0) - dist(b, c) + (b.papel === 'salva' ? 4 : 0))[0]; k.papel = 'salva'; k.alvo = c; resto = resto.filter(p => p !== k); q--; n--; } }
  /* marcar: um por invasor, três em quem leva a bandeira */
  for (const a of inv) { for (let q = a === minha.by ? 3 : 1; q > 0 && resto.length; q--) { const k = resto.filter(p => !fora(p) || a === minha.by).sort((x, y) => dist(x, a) - dist(y, a))[0]; if (!k) break; k.papel = 'marca'; k.alvo = a; resto = resto.filter(p => p !== k); } }
  resto.sort((a, b) => (b.papel === 'busca') - (a.papel === 'busca') || a.z * s - b.z * s); n = max(0, min(n - (levo ? 1 : 0), resto.length)); resto.forEach((p, i) => { const era = p.papel; p.papel = i < n ? 'busca' : 'def'; p.vez = i - n; if (p.papel === 'busca' && era !== 'busca') p.espera = rnd(.3, 2.6); });
}
const vao = (p, x, z, corre) => { const l = hypot(x, z); p.vai = l < .12 ? { x: 0, z: 0, corre: false } : { x: x / l, z: z / l, corre }; }, ate = (p, x, z, corre) => { const dx = x - p.x, dz = z - p.z, l = hypot(dx, dz); vao(p, dx, dz, corre); if (l < .8) { p.vai.x *= l / .8; p.vai.z *= l / .8; } };
/* escolhe o melhor de 20 rumos: aproxima do alvo e foge de quem pode colar */
function foge(p, ax, az, medo = 1) {
  const S = J.S, D = S.pl.filter(d => d.t !== p.t && d.e === 'livre'), s = lado(p.t); let m = -1e9, bx = 0, bz = 0; const d0 = hypot(ax - p.x, az - p.z);
  for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2, x = cos(a), z = sin(a); let v = 0; for (const T of [.35, .8]) { const nx = p.x + x * 6 * T, nz = p.z + z * 6 * T; v += (d0 - hypot(ax - nx, az - nz)) * .55; if (abs(nx) > LX - .3) v -= 1.6 + abs(nx) - LX; if (abs(nz) > LZ - .3) v -= 2;
      if (nz * s < 0 && hypot(nx, nz + s * BZ) > RODA) for (const d of D) { const e = hypot(d.x + d.vx * T * .7 - nx, d.z + d.vz * T * .7 - nz); if (e < 3.4) v -= (3.4 - e) ** 2 * .62 * medo; } }
    v += (x * p.vx + z * p.vz) * .06; if (v > m) { m = v; bx = x; bz = z; } }
  return { x: bx, z: bz, v: m };
}
function pensa(p) {
  const S = J.S, s = lado(p.t), c = cfg(p.t), perto = S.pl.filter(d => d.t !== p.t && d.e === 'livre').sort((a, b) => dist(a, p) - dist(b, p))[0], dp = perto ? dist(perto, p) : 99;
  const finta = r => { if (fora(p) && !protegido(p) && dp < 1.75 && p.cd <= 0 && p.fol > .2 && random() < c.drible) age(p, r.x, r.z); };
  /* esquivas: pula o bote, abaixa do braço */
  if (fora(p) && !protegido(p) && perto) { if (perto.bote > 0 && dp < 2.4 && random() < c.drible * .7) pula(p); else if (dp < 1.3 && p.cd > 0 && p.tb < .3 && random() < c.drible * .4) p.agacha = .5; }
  /* apertado e com um colega livre mais perto de casa: joga a bandeira */
  if (J.opt.passe === 'sim' && S.band[1 - p.t].by === p && fora(p) && dp < 2.4 && random() < .1) { const a = colegas(p).filter(a => a !== J.eu && !S.pl.some(d => d.t !== p.t && d.e === 'livre' && dist(d, a) < 2.2)).sort((a, b) => b.z * s - a.z * s)[0]; if (a && a.z * s > p.z * s - 1) { joga(p, a); return; } }
  if (p.papel === 'leva') { if (naRoda(p) && p.pique < TUNE.paciencia - .5 && dp < 3.2) { /* espera a brecha dentro da roda */ const k = p.lad; ate(p, sin(S.t * 2.2) * k, -s * (BZ - 1.1), false); return; } const r = foge(p, clamp(p.x + p.lad * 1.5, -7, 7), s * 2, 1); vao(p, r.x, r.z, true); finta(r); return; }
  if (p.papel === 'salva' && p.alvo?.e === 'colado') { const r = foge(p, p.alvo.x, p.alvo.z, .7); vao(p, r.x, r.z, dp < 6 || fora(p)); if (dist(p, p.alvo) < 2) ate(p, p.alvo.x, p.alvo.z, true); finta(r); return; }
  if (p.papel === 'marca' && p.alvo?.e === 'livre' && fora(p.alvo)) { const a = p.alvo, leva = S.band[p.t].by === a, d = dist(p, a);
    if (protegido(a) && naRoda(a)) { /* cerca a roda, do lado da saída */ const k = p.n % 3 - 1, an = k * .75; ate(p, a.x * .6 + sin(an) * 3.1, s * (BZ - cos(an) * 3.1), d > 5); return; }
    const T = clamp(d / 7, 0, .9); let x = a.x + a.vx * T, z = a.z + a.vz * T; if (leva) z -= s * min(2, d * .25); else if (d > 2.6) { x = x * .7; z = z * .7 + s * BZ * .3; } ate(p, clamp(x, -LX, LX), z * s < .3 ? s * .3 : z, d < 7 || leva); const l = hypot(p.vai.x, p.vai.z); if (l > 0 && d < 2.6) { p.vai.x /= l; p.vai.z /= l; }
    if (d < 2.1 && p.cd <= 0 && !protegido(a) && random() < c.bote) { const q = .16; age(p, a.x + a.vx * q - p.x, a.z + a.vz * q - p.z); } return; }
  if (p.papel === 'busca') { const b = S.band[1 - p.t];
    if (!fora(p) && p.z * s > .3) { /* provoca na linha até aparecer um buraco */ p.espera -= p.pensa; if (random() < .06) p.lad *= -1; if (abs(p.x) > 7) p.lad = -Math.sign(p.x); const D = S.pl.filter(d => d.t !== p.t && d.e === 'livre' && abs(d.x - p.x) < 2.6 && abs(d.z) < 9).length;
      if (p.z * s > 2.2 || p.espera > 0 || p.fol < .7 || D > 1 && random() < .9) { ate(p, clamp(p.x + p.lad * 3, -8, 8), s * 1.1, false); return; } }
    if (b.by) { const r = foge(p, perto ? perto.x : 0, s * 1.5, .9); vao(p, r.x, r.z, dp < 4); finta(r); return; }
    if (naRoda(p)) { ate(p, 0, -s * BZ, true); return; }
    const r = foge(p, 0, -s * BZ, 1 - clamp((9 - dist(p, b)) / 14, 0, .45)); vao(p, r.x, r.z, dp < 5 || p.fol > .5); finta(r); if (dp < 1.6 && abs(p.z) < 3 && p.fol < .3) { ate(p, p.x, s * 2, true); p.espera = rnd(.5, 1.5); } return; }
  /* defesa: linha espalhada, de olho em quem está perto do meio */
  const rv = S.pl.filter(d => d.t !== p.t && d.e === 'livre').sort((a, b) => a.z * s - b.z * s), k = Math.max(0, p.vez || 0), a = rv[rv.length - 1 - k % (rv.length || 1)], bx = [0, -4.6, 4.6, -2.2, 2.2][k % 5]; ate(p, a ? bx * .55 + a.x * .4 : bx, s * [5.4, 6.6, 6.6, 9.4, 9.4][k % 5], a && a.z * s > -1 && false);
}
