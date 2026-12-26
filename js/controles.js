/* CONTROLES: transforma cada aparelho numa entrada igual, { x, y, cx, pula, abaixa, acao, passa, zoa, corre, ant, prox, tat, pausa, zoom }.
   tm: teclado e mouse (só uma pessoa) · t1: teclado WASD · t2: teclado setas · c0 a c3: controles · v1 a v4: celular por QR code · toque: a tela.
   No online, r1 a r3 são as pessoas de fora: a entrada delas chega pela rede. */
export const ACOES = ['pula', 'abaixa', 'acao', 'passa', 'zoa', 'corre', 'ant', 'prox', 'tat'];
export const NOME_ACAO = { pula: 'Pular (e confirmar)', abaixa: 'Abaixar (e voltar)', acao: 'Drible, bote ou fogo', passa: 'Passar', zoa: 'Zoar', corre: 'Correr', ant: 'Jogador anterior', prox: 'Próximo jogador', tat: 'Tática do time', pausa: 'Pausar', zoom: 'Trocar a câmera' };
export const teclas = new Set(), dedo = { x: 0, y: 0, ...Object.fromEntries(ACOES.map(a => [a, false])) };
/* o mouse é de quem escolheu "teclado e mouse": mexer gira a câmera, os botões agem */
export const rato = { dx: 0, acoes: {} };
export const virtuais = new Map(); /* v1..v4 -> { e: entrada, id } */
const T1 = { cima: ['KeyW'], baixo: ['KeyS'], esq: ['KeyA'], dir: ['KeyD'], pula: ['Space'], abaixa: ['KeyC'], acao: ['KeyR'], passa: ['KeyG'], zoa: ['KeyX'], corre: ['ShiftLeft'], ant: ['KeyQ'], prox: ['KeyE'], tat: ['KeyF'] };
export const MAPA = { tm: T1, t1: T1, t2: { cima: ['ArrowUp'], baixo: ['ArrowDown'], esq: ['ArrowLeft'], dir: ['ArrowRight'], pula: ['Enter', 'Numpad0'], abaixa: ['Slash', 'IntlRo', 'Numpad5'], acao: ['Period', 'Numpad1'], passa: ['Comma', 'Numpad2'], zoa: ['KeyM', 'Numpad3'], corre: ['ShiftRight', 'NumpadAdd'], ant: ['KeyK', 'Numpad4'], prox: ['KeyL', 'Numpad6'], tat: ['KeyO', 'Numpad8'] } };
export const pads = () => { try { return [...(navigator.getGamepads?.() || [])].filter(g => g && g.connected && g.index < 4); } catch { return []; } };
const padDe = d => pads().find(g => g.index === +d[1]);

/* ---- que controle é esse? O navegador diz o fabricante no nome; o desenho dos botões na tela segue a marca ---- */
export const marca = g => /054c|playstation|dualshock|dualsense|wireless controller/i.test(g.id) ? 'ps' : /057e|nintendo|switch|joy-?con|pro controller/i.test(g.id) ? 'nintendo' : /xbox|045e|xinput/i.test(g.id) ? 'xbox' : 'generico';
const NOMES = { ps: 'PlayStation', nintendo: 'Nintendo', xbox: 'Xbox', generico: 'Controle' };
const FACE = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu'], ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options'], nintendo: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+'], generico: ['A ✕', 'B ○', 'X □', 'Y △', 'L1', 'R1', 'L2', 'R2', 'Select', 'Start'] };
export const nomeDisp = d => d[0] === 'c' ? (g => `${g ? NOMES[marca(g)] : 'Controle'} ${+d[1] + 1}`)(padDe(d)) : d[0] === 'v' ? `Celular ${d[1]}` : d[0] === 'r' ? `Online ${d[1]}` : { tm: 'Teclado e mouse', t1: 'Teclado WASD', t2: 'Teclado setas', toque: 'Toque na tela' }[d];

/* ---- botões: padrão do navegador, chute para controle genérico e o mapa que a pessoa gravou, nessa ordem de força ---- */
const PADRAO = { pula: [0], abaixa: [1], acao: [2], passa: [3], ant: [4], prox: [5], zoa: [6], corre: [7], zoom: [8, 11], pausa: [9], tat: [12] };
/* controle que o navegador não reconhece: a ordem mais comum de cada fabricante. Se vier trocado, dá para gravar em "Configurar" */
const CRU = { ps: { pula: [1], abaixa: [2], acao: [0], passa: [3], ant: [4], prox: [5], zoa: [6], corre: [7], zoom: [8], pausa: [9], tat: [11] }, nintendo: { ...PADRAO, tat: [11], zoom: [8] }, generico: { pula: [2], abaixa: [1], acao: [3], passa: [0], ant: [4], prox: [5], zoa: [6], corre: [7], zoom: [8], pausa: [9], tat: [11] } };
let gravados = {}; try { gravados = JSON.parse(localStorage.getItem('bandeira-botoes')) || {}; } catch {}
export const temMapa = d => !!gravados[padDe(d)?.id];
export function gravaMapa(d, m) { const g = padDe(d); if (!g) return; if (m) gravados[g.id] = m; else delete gravados[g.id]; try { localStorage.setItem('bandeira-botoes', JSON.stringify(gravados)); } catch {} }
const aperta = (g, i) => !!g.buttons[i]?.pressed || (g.buttons[i]?.value || 0) > .4, zona = v => Math.abs(v) > .22 ? v : 0;
/* o que está apertado agora, para a tela de configurar: { b } botão ou { e, s } eixo */
export function apertado(d, repouso) { const g = padDe(d); if (!g) return null; for (let i = 0; i < g.buttons.length; i++) if (aperta(g, i)) return { b: i }; for (let i = 2; i < g.axes.length; i++) { const v = g.axes[i] - (repouso?.[i] || 0); if (Math.abs(v) > .6) return { e: i, s: Math.sign(v), z: repouso?.[i] || 0 }; } return null; }
export const repouso = d => [...(padDe(d)?.axes || [])];
function leiaPad(g) {
  const meu = gravados[g.id], tab = g.mapping === 'standard' ? PADRAO : CRU[marca(g)] || CRU.generico, on = a => meu?.[a] ? ('b' in meu[a] ? aperta(g, meu[a].b) : (g.axes[meu[a].e] - meu[a].z) * meu[a].s > .5) : tab[a].some(i => aperta(g, i));
  /* cx gira a câmera. A cruz digital anda nos menus (nx, ny); no jogo ela só anda se o controle não tiver analógico */
  let x = zona(g.axes[0] || 0), y = zona(g.axes[1] || 0), nx = 0, ny = 0; if (g.mapping === 'standard' || g.buttons.length >= 16) { nx = aperta(g, 15) - aperta(g, 14); ny = aperta(g, 13) - aperta(g, 12); if (g.axes.length < 2) { x += nx; y += ny; } } const cx = g.mapping === 'standard' ? zona(g.axes[2] || 0) : 0;
  const h = g.mapping === 'standard' ? undefined : g.axes[9]; if (h !== undefined && Math.abs(h) <= 1.01) { const k = Math.round((h + 1) * 3.5); if (Math.abs((h + 1) * 3.5 - k) < .12 && !(h === 0)) { x += [0, 1, 1, 1, 0, -1, -1, -1][k]; y += [-1, -1, 0, 1, 1, 1, 0, -1][k]; } } /* cruz digital de controle genérico vem num eixo só */
  return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)), nx, ny, cx, ...Object.fromEntries(Object.keys(PADRAO).map(a => [a, on(a)])) };
}
const vazio = { x: 0, y: 0 };
export function bruto(d, setasLivres = true) { /* direção da tela: x direita, y baixo */
  if (d[0] === 'c') { const g = padDe(d); return g ? leiaPad(g) : null; } if (d[0] === 'v') return virtuais.get(d)?.e || vazio; if (d === 'toque') return { ...dedo }; const m = MAPA[d]; if (!m) return null;
  const T = k => m[k].some(c => teclas.has(c)) || d !== 't2' && setasLivres && /cima|baixo|esq|dir/.test(k) && MAPA.t2[k].some(c => teclas.has(c)); return { x: T('dir') - T('esq'), y: T('baixo') - T('cima'), ...Object.fromEntries(ACOES.map(a => [a, T(a) || d === 'tm' && Object.values(rato.acoes).includes(a)])), pausa: false, zoom: false };
}
/* os nomes dos botões de cada ação, para a ajuda na tela */
export function legenda(d, setasLivres) {
  if (d[0] === 'c') { const g = padDe(d), f = FACE[g ? marca(g) : 'generico'], meu = g && gravados[g.id]; return ACOES.map(a => meu?.[a] ? 'b' in meu[a] ? (g.mapping === 'standard' && f[meu[a].b]) || `botão ${meu[a].b + 1}` : `eixo ${meu[a].e}` : PADRAO[a].map(i => f[i]).join(' ou ')); }
  if (d === 't2') return ['Enter ou 0', '; ou 5', '. ou 1', ', ou 2', 'M ou 3', 'Shift ou +', 'K ou 4', 'L ou 6', 'O ou 8']; if (d === 'tm') return ['Espaço', 'C', 'R ou clique', 'G ou clique direito', 'X', 'Shift', 'Q', 'E ou rodinha', 'F']; if (d === 't1') return ['Espaço', 'C', 'R', 'G', 'X', 'Shift', 'Q', 'E', 'F']; return null;
}
/* giro: o eixo da câmera em radianos. Para cima no direcional é sempre para longe da câmera */
export function naRua(e, giro) { if (!e) return { x: 0, z: 0 }; let { x, y } = e; const c = Math.cos(giro), s = Math.sin(giro), m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } return { x: x * c + y * s, z: y * c - x * s }; }
/* quem joga online usa tudo o que tiver à mão: teclado, mouse, toque e qualquer controle */
export function tudoJunto() { const l = [bruto('tm'), bruto('toque'), ...pads().map(leiaPad)], r = { x: 0, y: 0, cx: 0 }; for (const e of l) { if (Math.hypot(e.x, e.y) > Math.hypot(r.x, r.y)) { r.x = e.x; r.y = e.y; } if (e.cx) r.cx = e.cx; for (const a of [...ACOES, 'pausa', 'zoom']) r[a] ||= !!e[a]; } return r; }
export const avisa = { treme: null }; /* jogo.js põe aqui como mandar a tremida para o celular */
export function treme(d, f, ms) { if (!d) return; if (d[0] === 'v') return avisa.treme?.(d, ms); if (d[0] !== 'c') return; try { padDe(d)?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: f, weakMagnitude: f }); } catch {} }
