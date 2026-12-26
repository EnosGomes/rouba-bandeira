/* VISTAS: o pedaço da tela de cada pessoa. Cada vista tem a própria câmera, nomes, avisos, flecha, fôlego e botões. */
import * as THREE from 'three';
import { rend, cena, ceu, palco, calmo, toque, tt, COR_J } from './palco.js';
import { ITENS } from './itens.js';
import { crianca, CORES } from './boneco.js';
import { legenda } from './controles.js';
import * as R from './regras.js';
const { J } = R, { sin, cos, PI, hypot, atan2, abs, min, max } = Math, $ = id => document.getElementById(id), RAD = PI / 180, v3 = new THREE.Vector3(), nada = [];
export const it = () => ITENS[J.opt.item], oItem = () => it().art + ' ' + it().nome, cap = t => t[0].toUpperCase() + t.slice(1);
export const TATICA = { equilibra: 'Equilibrar', ataca: 'Atacar', defende: 'Defender' };
const LERO = ['Lero lero lero!', 'Não me pegaaa!', 'Nhe nhe nhe!', 'Lerooo lero!', 'Você não me pega!'];

/* ================= AJUSTES DA CÂMERA ================= */
/* cada tipo de visão lembra os próprios ajustes, que valem para todo mundo. r = giro e a = inclinação em graus, d = distância em metros */
export const PADRAO = { costas: { r: 0, a: 25, d: 7 }, cima: { r: 0, a: 49, d: 15.5 }, rua: { r: 0, a: 52, d: 32 }, topo: { r: 0, a: 88, d: 20 } }, camera = { visao: 'costas', ajustes: JSON.parse(JSON.stringify(PADRAO)) };
try { const s = JSON.parse(localStorage.getItem('bandeira-camera') || '{}'); if (PADRAO[s.visao]) camera.visao = s.visao; for (const k in PADRAO) for (const q of ['r', 'a', 'd']) if (Number.isFinite(s.ajustes?.[k]?.[q])) camera.ajustes[k][q] = s.ajustes[k][q]; } catch {}
export const guardaCam = () => { try { localStorage.setItem('bandeira-camera', JSON.stringify(camera)); } catch {} }, dv = () => camera.ajustes[camera.visao];
/* põe um ponto em volta do alvo: giro (rad), inclinação (graus), distância. Encurta se for entrar numa parede */
export function emVolta(alvo, r, a, d, pos) { const e = a * RAD, h = cos(e) * d, y = sin(e) * d, ok = palco.mapa.camera; for (let t = 1; t > .25; t -= .05) { pos.set(alvo.x + sin(r) * h * t, max(.7, alvo.y + y * t), alvo.z + cos(r) * h * t); if (!ok || ok(pos)) return; } }

const curta = t => String(t).split(' ou ')[0];
export class Vista {
  constructor(h, qtd) {
    this.h = h; this.n = h.n; this.qtd = qtd; this.cam = new THREE.PerspectiveCamera(46, 1, .3, 420); this.pos = new THREE.Vector3(); this.alvo = new THREE.Vector3(); this.olho = new THREE.Vector3(); this.costasR = 0; this.mao = 0; this.corte = true; this.tremor = 0; this.msg = 0; this.k = ''; this.pops = [];
    const e = this.el = document.createElement('div'); e.className = 'vista' + (qtd > 1 ? ' junto' : ''); e.style.setProperty('--j', COR_J[h.n]);
    e.innerHTML = `<div class="nomes" aria-hidden="true">${'<b hidden></b>'.repeat(10)}</div><div class="time"></div><p class="fala" role="status"></p><div class="seta" aria-hidden="true" hidden><i></i><b></b></div><div class="folego"><i></i><span>Fôlego</span></div><div class="dicas" aria-hidden="true"></div>`;
    $('vistas').append(e); this.f = {}; for (const c of ['nomes', 'time', 'fala', 'seta', 'folego', 'dicas']) this.f[c] = e.querySelector('.' + c); this.tags = [...this.f.nomes.children];
  }
  fora() { this.el.remove(); }
  /* para onde esta câmera aponta. Quem joga no vermelho vê o campo virado */
  giro() { return dv().r * RAD + (this.h.t ? PI : 0) + (camera.visao === 'costas' ? this.costasR : 0); }
  gira(g) { if (camera.visao === 'costas') this.costasR += g * RAD; else dv().r = ((dv().r + g + 540) % 360 + 360) % 360 - 180; this.mao = 1.6; }
  fala(t, dur = 1.8, cls = '') { this.f.fala.textContent = t; this.f.fala.className = 'fala ' + (t ? 'entra ' + cls : ''); this.msg = dur; }
  estoura(p, t, alt = 1.9) { const b = document.createElement('b'); b.className = 'pop'; b.textContent = t; this.f.nomes.append(b); this.pops.push({ b, x: p.x, z: p.z, h: alt + (p.y || 0), t: 1 }); }
  limpa() { for (const p of this.pops) p.b.remove(); this.pops = []; this.fala('', 0); }
  /* a câmera acompanha a criança; no ponto, gira em volta de quem marcou */
  move(dt, w, h, parado) {
    const S = J.S, H = this.h.p, asp = w / h, pe = asp < 1 ? 1 / max(.46, asp) : 1, { cam, alvo, pos } = this; cam.aspect = asp; let fov = 46, vel = 5; this.mao = max(0, this.mao - dt); const g = this.giro();
    if ((S.modo === 'ponto' || S.modo === 'fim') && S.vence !== null) { const c = S.ultimo?.quem || S.pl.find(p => p.t === S.vence && p.e === 'livre') || S.pl[0]; alvo.set(c.x, .95, c.z); emVolta(alvo, (calmo ? 0 : S.t * .16) + g + .4, 15, 5.6 * Math.sqrt(pe), pos); vel = 3; }
    else { const v = dv(), co = camera.visao === 'costas';
      if (camera.visao === 'rua') { alvo.set(0, .3, 1.5 * R.lado(this.h.t)); emVolta(alvo, g, v.a, v.d * Math.pow(pe, .35), pos); }
      else {
        if (co && S.modo === 'joga' && !parado && this.mao <= 0 && H.e === 'livre' && !H.zoa) { const v2 = hypot(H.vx, H.vz), fr = -(H.fx * sin(g) + H.fz * cos(g)); if (v2 > .6) { let d = atan2(-H.fx, -H.fz) - g; d = atan2(sin(d), cos(d)); this.costasR += d * min(1, dt * 2) * max(0, fr + .35); } }
        const fr = co ? 1.5 : camera.visao === 'topo' ? 0 : 1; alvo.set(H.x - sin(g) * fr, co ? 1.05 : .5, H.z - cos(g) * fr); emVolta(alvo, g, v.a, v.d * Math.pow(pe, co ? .4 : .55), pos); vel = co ? 8 : 6; if (co) fov = H.corre ? 51 : 47; if (co && this.qtd > 1) fov += 4; } }
    if (this.corte) { cam.position.copy(pos); this.olho.copy(alvo); cam.fov = fov; this.corte = false; } else { const k = 1 - Math.exp(-vel * dt); cam.position.lerp(pos, k); this.olho.lerp(alvo, k); cam.fov += (fov - cam.fov) * k * .6; }
    v3.copy(this.olho); if (this.tremor > 0) { this.tremor -= dt; if (!calmo) { v3.x += sin(tt * 61) * this.tremor * .3; v3.y += cos(tt * 53) * this.tremor * .3; } }
    let ox = 0, oy = 0; if (!$('camera').hidden && this.qtd === 1) { const r = $('camera').getBoundingClientRect(); if (r.width < w * .8) ox = (r.width + 12) / 2; else oy = r.height / 2; } if (ox || oy) cam.setViewOffset(w, h, ox, oy, w, h); else cam.clearViewOffset(); cam.lookAt(v3); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  /* tudo que é letra em cima do 3D */
  letras(dt, w, h) {
    const S = J.S, me = this.h, H = me.p, T = me.t, cam = this.cam, fim = S.modo === 'ponto' || S.modo === 'fim', na = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * w, (1 - v3.y) / 2 * h, v3.z]; }, f = this.f;
    if (this.msg > 0 && (this.msg -= dt) <= 0) this.fala('', 0);
    this.tags.forEach((b, i) => { const p = S.pl[i], d = R.donoDe(p), eu = p === H, z0 = p.zoa > 0 && !fim, ver = !fim && (z0 || p.t === T || d); if (!ver) { b.hidden = true; return; } const [x, y, z] = na(p.x, (eu ? 2.02 : z0 ? 1.9 : 1.5) + p.y - (p.baixo ? .35 : 0), p.z), t = z0 ? LERO[(Math.floor(p.zoa / 1.7) + i) % LERO.length] : d && !eu ? `J${d.n + 1} ${p.nome}` : p.e === 'colado' && p.t === T && !eu ? p.nome + ' colou' : p.nome; if (b.textContent !== t) b.textContent = t; b.className = z0 ? 'zoa' : eu ? 'eu' : d ? 'dono' : p.e === 'colado' ? 'preso' : 'leve'; if (d) b.style.setProperty('--c', COR_J[d.n]); else b.style.setProperty('--c', CORES[p.t].cor); b.hidden = z > 1 || x < 0 || x > w || y > h || (eu && S.band[1 - T].by === H && !z0); b.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)${z0 ? ` rotate(${sin(tt * 9 + i) * 4}deg)` : ''}`; });
    this.pops = this.pops.filter(p => { if ((p.t -= dt) <= 0) { p.b.remove(); return false; } const [x, y, z] = na(p.x, p.h, p.z); p.b.hidden = z > 1; p.b.style.left = x + 'px'; p.b.style.top = y - 34 + 'px'; return true; });
    /* flecha: casa se está levando, ladrão se roubaram, ou o item deles */
    const lad = S.band[T].by, dela = S.band[1 - T], levo = dela.by === H, s = R.lado(T), o = levo ? { x: H.x, z: s, h: .5, t: 'Casa' } : lad ? { x: lad.x, z: lad.z, h: 1.2, t: 'Ladrão' } : { x: dela.x, z: dela.z, h: 1.5, t: cap(it().nome) }; let [bx, by, bz] = na(o.x, o.h, o.z); const m = this.qtd > 1 ? 34 : 44, cima = this.qtd > 1 ? 76 : 165, baixo = this.qtd > 1 ? 70 : toque ? 300 : 120, longe = S.modo === 'joga' && (bx < 10 || bx > w - 10 || by < 60 || by > h - 10 || bz > 1);
    f.seta.hidden = !longe; if (longe) { if (bz > 1) { bx = w - bx; by = h - by; } const cx = w / 2, cy = h / 2, dx = bx - cx, dy = by - cy, k = min((w / 2 - m) / abs(dx || 1), (dy < 0 ? max(h * .22, h / 2 - cima) : max(h * .22, h / 2 - baixo)) / abs(dy || 1)); f.seta.classList.toggle('ruim', !!lad && !levo); f.seta.lastElementChild.textContent = o.t; f.seta.style.transform = `translate(${cx + dx * k - 36}px,${cy + dy * k - 36}px)`; f.seta.firstElementChild.style.transform = `rotate(${atan2(dy, dx)}rad) scale(1.5)`; }
    f.folego.hidden = fim; f.folego.firstElementChild.style.transform = `scaleX(${H.fol})`; f.folego.classList.toggle('vazio', H.cansou); this.painel();
  }
  /* rótulo do botão de ação neste instante */
  acao() { const p = this.h.p; return R.temFogo(p) && p.fogo <= 0 ? 'Fogo' : R.fora(p) ? 'Drible' : 'Bote'; }
  painel() {
    const S = J.S, me = this.h, H = me.p, um = J.opt.modo === 'eu', a = this.acao(), pa = R.rotuloPasse(me), pode = !!R.podePassar(me), L = legenda(this.disp || me.disp, this.setas) || nada, k = [a, pa, pode, H.n, S.tatica[me.t], um, J.opt.modo, L.join(), S.pl.map(p => p.e[0]).join(''), S.band[1 - me.t].by?.n, this.ajuda, H.cd > 0, H.cdp > 0, H.baixo, H.zoa > 0].join('|'); if (k === this.k) return; this.k = k; this.rotulo?.(a);
    const mao = L.length ? { pula: L[0], abaixa: L[1], acao: L[2], passa: L[3], zoa: L[4], corre: L[5], ant: L[6], prox: L[7], tat: L[8] } : null, c = (n, t, x = '') => mao ? `<span class="${x}">${t}<kbd>${mao[n]}</kbd></span>` : '';
    this.f.dicas.innerHTML = this.ajuda && mao ? c('acao', a, 'forte1' + (H.cd > 0 && a !== 'Fogo' ? ' fraco' : '') + (a === 'Fogo' ? ' quente' : '')) + c('pula', 'Pular', H.cdp > 0 ? 'fraco' : '') + c('abaixa', 'Abaixar', H.baixo ? 'ativo' : '') + c('zoa', 'Zoar', H.zoa > 0 ? 'ativo' : '') + c('passa', pa || 'Passar', pode ? 'vai' : 'fraco') + c('corre', 'Correr') + (um ? '' : c('prox', 'Trocar')) : '';
    const pl = S.pl.filter(p => p.t === me.t); this.f.time.innerHTML = `${um || !mao ? '' : `<kbd>${curta(mao.ant)}</kbd>`}${pl.map(p => { const d = R.donoDe(p); return `<button type="button" tabindex="-1" data-i="${p.n}" ${um ? 'disabled' : ''} class="${p === H ? 'eu ' : d ? 'outro ' : ''}${p.e !== 'livre' ? 'preso ' : ''}${S.band[1 - me.t].by === p ? 'band' : ''}" style="--c:${CORES[me.t].cor};--b:${CORES[1 - me.t].cor}" aria-label="${p.nome}">${crianca(p.nome).num}</button>`; }).join('')}${um || !mao ? '' : `<kbd>${curta(mao.prox)}</kbd>`}${J.opt.modo === 'tudo' ? '' : `<button type="button" tabindex="-1" class="tat" data-tat="1">Time: ${TATICA[S.tatica[me.t]]}${mao ? ` <kbd>${curta(mao.tat)}</kbd>` : ''}</button>`}`;
  }
}

/* ================= DIVIDE A TELA ================= */
export function divide(n, W, A) { const w = W / 2, h = A / 2; if (n <= 1) return [[0, 0, W, A]]; if (n === 2) return W >= A ? [[0, 0, w, A], [w, 0, w, A]] : [[0, 0, W, h], [0, h, W, h]]; return [[0, 0, w, h], [w, 0, w, h], [0, h, w, h], [w, h, w, h]].slice(0, n); }
export function desenhaVistas(vistas, dt, parado) {
  const W = innerWidth, A = innerHeight, q = divide(vistas.length, W, A); rend.shadowMap.needsUpdate = true; rend.setScissorTest(vistas.length > 1); if (vistas.length === 3) { rend.setScissorTest(false); rend.setViewport(0, 0, W, A); rend.setClearColor('#1a1230'); rend.clear(); rend.setScissorTest(true); }
  vistas.forEach((v, i) => { const [x, y, w, h] = q[i], k = q[i].map(Math.round).join(); if (v.q !== k) { v.q = k; Object.assign(v.el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); v.corte = true; } v.move(dt, w, h, parado); ceu.position.copy(v.cam.position); rend.setViewport(x, A - y - h, w, h); rend.setScissor(x, A - y - h, w, h); rend.render(cena, v.cam); rend.shadowMap.needsUpdate = false; v.letras(dt, w, h); }); rend.setScissorTest(false);
}
/* mapa do campo visto de cima, com o azul sempre embaixo */
const mg = $('mapa').getContext('2d'); let mq = 0;
export function minimapa(forca) {
  if (++mq % 3 && !forca) return; const S = J.S, w = mg.canvas.width, h = mg.canvas.height, vira = J.gente.length && J.gente.every(g => g.t === 1) ? -1 : 1, X = x => w / 2 + x * vira / R.LX * (w / 2 - 10), Z = z => h / 2 + z * vira / R.LZ * (h / 2 - 10); mg.clearRect(0, 0, w, h); const c = ['rgba(24,66,150,.86)', 'rgba(170,40,34,.86)'], [cima, baixo] = vira > 0 ? [1, 0] : [0, 1]; mg.fillStyle = c[cima]; mg.fillRect(6, 6, w - 12, h / 2 - 6); mg.fillStyle = c[baixo]; mg.fillRect(6, h / 2, w - 12, h / 2 - 6);
  mg.strokeStyle = '#fff6e2'; mg.lineWidth = 3; mg.strokeRect(6, 6, w - 12, h - 12); mg.beginPath(); mg.moveTo(6, h / 2); mg.lineTo(w - 6, h / 2); mg.stroke(); mg.lineWidth = 2; for (const s of [-1, 1]) { mg.beginPath(); mg.arc(X(0), Z(s * R.BZ), 17, 0, 7); mg.stroke(); }
  for (const p of S.pl) { const d = R.donoDe(p); mg.beginPath(); mg.arc(X(p.x), Z(p.z), d ? 10 : 7, 0, 7); mg.fillStyle = d ? COR_J[d.n] : p.t ? '#ff5a4a' : '#5aa2ff'; mg.globalAlpha = p.e === 'livre' ? 1 : .55; mg.fill(); mg.globalAlpha = 1; mg.lineWidth = 2.5; mg.strokeStyle = p.e === 'livre' ? '#2b1b3d' : '#fff6e2'; mg.stroke(); if (p.e !== 'livre') { const x = X(p.x), z = Z(p.z); mg.beginPath(); mg.moveTo(x - 4, z - 4); mg.lineTo(x + 4, z + 4); mg.moveTo(x + 4, z - 4); mg.lineTo(x - 4, z + 4); mg.stroke(); } }
  for (const b of S.band) { const x = X(b.x), y = Z(b.z); mg.fillStyle = CORES[b.t].cor; mg.strokeStyle = '#fff6e2'; mg.lineWidth = 2.5; mg.beginPath(); mg.moveTo(x, y); mg.lineTo(x, y - 22); mg.lineTo(x + 16, y - 16); mg.lineTo(x, y - 10); mg.closePath(); mg.fill(); mg.stroke(); }
}
