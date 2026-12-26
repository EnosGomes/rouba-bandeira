/* todos os mapas, na ordem do menu. Mapa com "preco" fica trancado até ser comprado na loja */
import rua from './rua-27.js';
import castelinho from './castelinho.js';
import campinho from './campinho.js';
import praia from './praia.js';
export const MAPAS = [rua, castelinho, campinho, praia], mapaDe = id => MAPAS.find(m => m.id === id) || rua;
