/* LOJA: moedas e compras, guardadas neste navegador. Item novo: ponha um "preco" no item, personagem, roupa ou mapa e ele aparece aqui sozinho. */
import { ITENS } from './itens.js';
import { EXTRAS } from './boneco.js';
import { ROUPAS, SLOTS } from './roupas.js';
import { MAPAS } from './mapas/lista.js';
const CHAVE = 'bandeira-loja', cofre = { moedas: 80, tem: [], usa: {} };
try { const g = JSON.parse(localStorage.getItem(CHAVE)); if (g && Number.isFinite(g.moedas) && g.moedas >= 0) { cofre.moedas = Math.floor(g.moedas); cofre.tem = Array.isArray(g.tem) ? g.tem.filter(x => typeof x === 'string') : []; cofre.usa = g.usa && typeof g.usa === 'object' ? g.usa : {}; } } catch {}
const grava = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cofre)); } catch {} };
export const moedas = () => cofre.moedas, ganha = n => { cofre.moedas += Math.max(0, Math.round(n)); grava(); };
/* código de cada coisa: 'item:tocha', 'gente:Lua', 'roupa:coroa', 'mapa:praia' */
const acha = c => { const [t, id] = c.split(':'); return t === 'item' ? ITENS[id] : t === 'roupa' ? ROUPAS[id] : t === 'mapa' ? MAPAS.find(m => m.id === id) : EXTRAS.find(d => d.nome === id); };
export const preco = c => acha(c)?.preco || 0, tem = c => !preco(c) || cofre.tem.includes(c);
export function compra(c) { const p = preco(c); if (tem(c) || cofre.moedas < p) return false; cofre.moedas -= p; cofre.tem.push(c); grava(); return true; }
export const vitrine = () => [['item', 'Bandeiras, bolas e outros itens', Object.entries(ITENS).map(([id, o]) => [id, o])], ['gente', 'Personagens', EXTRAS.map(o => [o.nome, o])], ['roupa', 'Roupas e acessórios', Object.entries(ROUPAS)], ['mapa', 'Mapas', MAPAS.map(o => [o.id, o])]].map(([t, n, l]) => ({ t, n, l: l.filter(([, o]) => o.preco).map(([id, o]) => ({ cod: `${t}:${id}`, id, o })) }));
/* o que cada personagem veste: { cabeca: 'coroa', rosto: 'sol', ... } */
export const roupaDe = nome => Object.fromEntries(Object.entries(cofre.usa[nome] || {}).filter(([s, id]) => ROUPAS[id]?.slot === s && tem('roupa:' + id)));
export const minhas = slot => Object.keys(ROUPAS).filter(id => ROUPAS[id].slot === slot && tem('roupa:' + id));
export function vestir(nome, slot, id) { const u = cofre.usa[nome] ||= {}; if (id) u[slot] = id; else delete u[slot]; grava(); }
export { SLOTS };
/* quanto rende uma partida: jogar já vale, ganhar vale mais e cada jogada boa soma */
export const rende = (n, ganhou, dif) => Math.round((20 + (ganhou ? 25 : 0) + n.pontos * 8 + n.pegou * 2 + n.salvou * 2 + n.roubou * 3) * ({ facil: .8, dificil: 1.35 }[dif] || 1));
