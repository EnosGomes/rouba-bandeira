/* JOGO: luz, câmera, bonecos na tela, controles e telas. As regras moram em regras.js. */
import * as THREE from 'three';
import rua from './mapas/rua-27.js';
import castelinho from './mapas/castelinho.js';
import { Ginasio } from './ginasio.js';
import { criaPilha, comRelevo, pano } from './texturas.js';
import { Molde } from './pecas.js';
import { ITENS } from './itens.js';
import { Boneco, TURMA, CORES, caramelo } from './boneco.js';
import { montaRua, sopra } from './cena.js';
import * as R from './regras.js';
import { som } from './som.js';
const { J, input, BZ, RODA } = R, $ = id => document.getElementById(id), { sin, cos, PI, hypot, atan2, abs, min, max } = Math;
let toque = matchMedia('(pointer: coarse)').matches; const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
let vit = [0, 0], mudo = false; try { const s = JSON.parse(localStorage.getItem('bandeira') || '{}'); for (const k in J.opt) if (s.opt?.[k] && $(k + '-' + s.opt[k])) J.opt[k] = s.opt[k]; vit = s.vit || vit; mudo = !!s.mudo; } catch {}
/* nome do que está em jogo: 'a bandeira', 'o chinelo'... */
const it = () => ITENS[J.opt.item], oItem = () => it().art + ' ' + it().nome, cap = t => t[0].toUpperCase() + t.slice(1);
const guarda = () => { try { localStorage.setItem('bandeira', JSON.stringify({ opt: J.opt, vit, mudo })); } catch {} };

/* ================= CENA E LUZ ================= */
const rend = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' }); let escala = Math.min(devicePixelRatio || 1, toque ? 1.5 : 1.75);
rend.shadowMap.enabled = true; rend.shadowMap.type = THREE.PCFSoftShadowMap; rend.toneMapping = THREE.ACESFilmicToneMapping; rend.toneMappingExposure = 1.02;
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, .8, 420); let mapa = rua, C = rua.ceu; cena.fog = new THREE.Fog(C.baixo, 60, 270);
const sol = new THREE.DirectionalLight(C.sol, C.forca), amb = new THREE.HemisphereLight(new THREE.Color(C.baixo).lerp(new THREE.Color('#cfe0ff'), .65), '#b08160', C.ambiente); const DS = new THREE.Vector3(-24, 27, 20);
sol.position.copy(DS); sol.castShadow = true; sol.shadow.mapSize.setScalar(toque ? 1536 : 2560); Object.assign(sol.shadow.camera, { left: -30, right: 30, top: 27, bottom: -27, near: 1, far: 95 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .035; cena.add(sol, amb);
const ceu = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(C.alto) }, b: { value: new THREE.Color(C.baixo) }, s: { value: DS.clone().setY(9).normalize() }, t: { value: 0 }, nu: { value: 1 } },
  vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 a,b,s;uniform float t,nu;varying vec3 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 d=normalize(v);float y=clamp(d.y*1.8,0.,1.);vec3 c=mix(b,a,pow(y,.62));float k=max(dot(d,s),0.);c+=vec3(1.,.72,.38)*(pow(k,8.)*.3+pow(k,900.)*.9)*nu;
  if(d.y>.02&&nu>.5){vec2 p=d.xz/(d.y+.22)*1.5+vec2(t*.006,0.);float w=n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*8.7)*.08;float m=smoothstep(.5,.74,w)*smoothstep(.02,.16,d.y);c=mix(c,mix(vec3(1.,.8,.66),vec3(1.,.97,.93),smoothstep(.52,.85,w)),m*.85);}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); cena.add(ceu);
/* o reflexo de cada mapa nasce do próprio céu; no ginásio entram os refletores */
const reflexo = m => { const s = new THREE.Scene(), ch = new THREE.Mesh(new THREE.CircleGeometry(280, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: m.torcida ? '#6b4a3c' : '#8d7566' })); ch.position.y = -6; s.add(ceu.clone(), ch); if (m.torcida) for (const x of [-60, 0, 60]) for (const z of [-90, 0, 90]) { const b = new THREE.Mesh(new THREE.BoxGeometry(34, 2, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.4, 5.4) })); b.position.set(x, 90, z); s.add(b); } const p = new THREE.PMREMGenerator(rend), t = p.fromScene(s, .02, .1, 500).texture; p.dispose(); return t; };
/* ambiente vira reflexo, não luz extra */
const pilha = criaPilha(), mat = comRelevo({ envMapIntensity: .42 }, pilha), matG = comRelevo({ envMapIntensity: .6 }, pilha);
try { await Promise.race([Promise.all([document.fonts.load('900 50px "Londrina Solid"'), document.fonts.load('400 50px "Londrina Solid"')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
/* cada mapa é montado na primeira vez que aparece e depois só acende e apaga */
const MAPAS = { rua27: rua, castelinho }, montados = {}; let gin = null;
function vesteMapa(id) {
  mapa = MAPAS[id] || rua; C = mapa.ceu; const u = ceu.material.uniforms, D = C.luz ? new THREE.Vector3(...C.luz) : DS; u.a.value.set(C.alto); u.b.value.set(C.baixo); u.nu.value = C.nuvem ?? 1; cena.fog.color.set(C.baixo); [cena.fog.near, cena.fog.far] = C.vista || [60, 270];
  sol.color.set(C.sol); sol.intensity = C.forca; sol.position.copy(D); amb.color.set(C.baixo).lerp(cz0.set('#cfe0ff'), .65); amb.intensity = C.ambiente;
  if (!montados[mapa.id]) { let g; if (mapa === rua) { g = montaRua(rua, cena, mat, toque); for (const b of plateia) g.add(b.g); g.add(cao); } else { gin = new Ginasio(mapa, cena, mat, toque, CORES); g = gin.g; } montados[mapa.id] = { g, env: reflexo(mapa) }; }
  for (const k in montados) montados[k].g.visible = k === mapa.id; cena.environment = montados[mapa.id].env; rend.shadowMap.needsUpdate = true; if (gin) gin.ult = '';
}
const cz0 = new THREE.Color();

/* ================= GENTE E BANDEIRAS ================= */
J.nomes = TURMA.map(t => t.map(d => d.nome)); const bonecos = TURMA.flatMap((t, k) => t.map(d => new Boneco(d, CORES[k], matG, false))); bonecos.forEach(b => cena.add(b.g));
const soltas = [['#ffc93c', '#b5651d', '#d9432f', '#2f4a6a'], ['#3fae6a', '#1f6b3f', '#fff1da', '#6b4a34'], ['#ff7aa2', '#a8324a', '#fff1da', '#7a4fc0'], ['#f07d1f', '#8a3c08', '#fff1da', '#28407a'], ['#8f80bb', '#40206c', '#ffd23f', '#33302c'], ['#f4efe2', '#8a8f94', '#d9432f', '#3f6fd8']];
const plateia = rua.plateia.map(([x, z], i) => { const [cor, escura, clara, short] = soltas[i], b = new Boneco({ ...TURMA[i % 2][(i * 2 + 1) % 5], num: 12 + i }, { cor, escura, clara, short, chinelo: '#3f92d8' }, matG, i % 2 === 0); b.g.position.set(x, .16, z); b.r = x < 0 ? PI / 2 : -PI / 2; b.g.rotation.y = b.r; return b; });
const cao = caramelo(matG); cao.position.set(rua.cachorro[0], .16, rua.cachorro[1]); cao.rotation.y = 1.9;
vesteMapa(J.opt.mapa);
/* cabo de vassoura fincado numa lata de cimento, com o pano balançando */
const bandeiras = CORES.map((c, t) => {
  const lata = new Molde(); lata.tp('lata').cil(c.cor, 0, .17, 0, .2, .34, .2, 0, 0, 24); lata.cil(c.clara, 0, .17, 0, .204, .1, .204, 0, 0, 24); lata.tp('cromo').add(new THREE.TorusGeometry(.2, .014, 8, 28), '#d9d5cc', 0, .34, 0, PI / 2); lata.tp('concreto').cil('#a8a39a', 0, .33, 0, .188, .03, .188, 0, 0, 20); const l = lata.malha(matG); l.position.set(0, 0, R.lado(t) * BZ); cena.add(l);
  const G = new THREE.Group(), g = new THREE.Group(), cabo = new Molde(); G.add(g); cena.add(G); cabo.tp('madeira').cil('#c4a27c', 0, .85, 0, .021, 1.7, .021); cabo.tp('liso').bola(c.clara, 0, 1.72, 0, .042); g.add(cabo.malha(matG));
  const geo = new THREE.PlaneGeometry(.95, .62, 16, 8).translate(.475, 1.36, 0), pan = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pano(c), side: THREE.DoubleSide, roughness: .85, envMapIntensity: .5 })); pan.castShadow = pan.receiveShadow = true; g.add(pan);
  const itens = { bandeira: g }; for (const k in ITENS) if (ITENS[k].monta) { const m = new Molde(); ITENS[k].monta(m, c); const q = itens[k] = new THREE.Group(); q.add(m.malha(matG)); q.scale.setScalar(1.3); G.add(q); }
  const P = geo.attributes.position, x0 = Array.from({ length: P.count }, (_, i) => [P.getX(i), P.getY(i)]); let quando = 0;
  return { g: G, itens, bate(tt, f) { if (!g.visible) return; for (let i = 0; i < P.count; i++) { const [x, y] = x0[i], k = x / .95, a = x * 7 - tt * (5 + f * 7) + y * 1.5; P.setXYZ(i, x * (1 - .06 * k), y - k * k * (.16 - f * .12) + sin(a * .7) * .02 * k, sin(a) * (.05 + f * .05) * k * 1.6); } P.needsUpdate = true; if (++quando % 2) geo.computeVertexNormals(); } };
});
function vesteItem() { for (const f of bandeiras) for (const k in f.itens) f.itens[k].visible = k === J.opt.item; }
vesteItem();
/* marcas no chão */
const chapa = (geo, cor, op = 1) => { const m = new THREE.Mesh(geo.rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1.2, polygonOffsetUnits: -3 })); m.position.y = .025; m.renderOrder = 3; m.visible = false; cena.add(m); return m; };
const anelEu = chapa(new THREE.RingGeometry(.44, .56, 40), '#ffc93c'), meta = chapa(new THREE.RingGeometry(RODA + .08, RODA + .24, 60), '#ffc93c'), aneis = bonecos.map((b, i) => chapa(new THREE.RingGeometry(.36, .43, 32), i < 5 ? '#7db8ff' : '#ff8a7a', .75));
/* rastro de giz em volta de quem está colado: dá para ver de longe */
const colas = bonecos.map((b, i) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: i < 5 ? '#bfe0ff' : '#ffd0c4', transparent: true, opacity: .9, toneMapped: false, depthWrite: false }); for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.TorusGeometry(.6, .02, 6, 8, .62), m); s.rotation.set(PI / 2, 0, k * PI / 3); g.add(s); } g.visible = false; cena.add(g); return g; });
/* paredinha de luz que acende quando alguém está protegido na roda */
const escudos = CORES.map((c, t) => { const k = document.createElement('canvas'); k.width = 4; k.height = 64; const g = k.getContext('2d'), d = g.createLinearGradient(0, 64, 0, 0); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 4, 64); const m = new THREE.Mesh(new THREE.CylinderGeometry(RODA + .16, RODA + .16, 1.3, 48, 1, true).translate(0, .66, 0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), color: '#ffe9a0', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); m.position.z = R.lado(t) * BZ; m.visible = false; cena.add(m); return m; });
/* flechinha em cima de quem você controla */
const pino = (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(.13, .24, 4).rotateX(PI), new THREE.MeshBasicMaterial({ color: '#ffc93c', toneMapped: false })); m.visible = false; cena.add(m); return m; })();
/* poeira e confete */
const NP = 90, pog = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, opacity: .8 }), NP), po = Array.from({ length: NP }, () => ({ t: 0, x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, s: 0 })), m4 = new THREE.Matrix4(), cz = new THREE.Color(); pog.frustumCulled = false; let ip = 0; cena.add(pog);
const solta = (x, y, z, n, cor, f = 1, s = .06) => { for (let i = 0; i < n; i++) { const p = po[ip], a = Math.random() * 6.28, v = f * (.4 + Math.random()); Object.assign(p, { t: .7 + Math.random() * .5, x, y, z, a: cos(a) * v, b: (.6 + Math.random() * 1.6) * f, c: sin(a) * v, s: s * (.5 + Math.random()) }); pog.setColorAt(ip, cz.set(Array.isArray(cor) ? cor[i % cor.length] : cor)); ip = (ip + 1) % NP; } if (pog.instanceColor) pog.instanceColor.needsUpdate = true; };
solta(0, -9, 0, NP, '#fff', 0, 0);

/* ================= AVISOS DAS REGRAS ================= */
let tremor = 0, msgT = 0, alegres = 0, festaDe = 0; const ps = o => max(-1, min(1, (o.x - alvo.x) / 12));
function fala(t, dur = 1.8, cls = '') { const f = $('fala'); f.textContent = t; f.className = t ? 'entra ' + cls : ''; msgT = dur; }
function estoura(p, t, alt = 1.9) { const b = document.createElement('b'); b.className = 'pop'; b.textContent = t; b._p = { x: p.x, z: p.z, h: alt }; $('nomes').append(b); setTimeout(() => b.remove(), 1000); }
function grita(t, cls = '') { const g = $('grito'); g.hidden = true; g.textContent = t; g.className = cls; void g.offsetWidth; g.hidden = false; }
const NOMETAT = { equilibra: 'Equilibrar', ataca: 'Atacar', defende: 'Defender' };
J.ev = (n, d) => ({
  novo() { corte = true; $('grito').hidden = true; $('nomes').querySelectorAll('.pop').forEach(b => b.remove()); costasR = 0; },
  rodada() { corte = true; costasR = 0; $('grito').hidden = true; fala('', 0); if (J.opt.modo !== 'eu') J.eu = J.S.pl[0]; },
  conta(k) { grita(k, 'num'); som.nota(440, 440, .14, .18, 'triangle'); },
  valeu() { grita('Valeu!'); som.apito(1); setTimeout(() => { if (J.S.modo === 'joga') $('grito').hidden = true; }, 700); fala('Roube ' + oItem() + ' dos rivais e traga para o seu campo', 3.6); },
  bote() { som.vento(); solta(d.x, .05, d.z, 4, '#c4b2a2', .8, .07); }, drible() { som.pulo(); solta(d.x, .05, d.z, 4, '#c4b2a2', .8, .07); },
  pego({ p, d: q, tinha }) { som.bolada(.35, ps(p)); estoura(p, J.opt.pego === 'cola' ? 'Colou!' : 'Pego!'); solta(p.x, .9, p.z, 9, ['#fff6e2', '#ffc93c'], 1.4, .06); if (p === J.eu) { tremor = .22; treme(.7, 180); }
    if (p === J.eu) fala(J.opt.pego === 'volta' ? 'Pegaram você! Volte para o fundo do seu campo' : J.opt.modo === 'eu' ? 'Você colou! Espere um colega encostar em você' : 'Você colou! Troque de jogador e venha salvar', 2.6, 'ruim'); else if (q === J.eu) fala(tinha ? 'Boa! Você salvou ' + oItem() : 'Boa! Você pegou ' + p.nome, 1.5, 'bom'); else if (tinha) fala(p.t ? 'Pegaram ' + p.nome + ': ' + oItem() + ' voltou' : p.nome + ' perdeu ' + oItem(), 1.8, p.t ? 'bom' : 'ruim'); },
  salvo() { if (d.t === 0) { som.nota(523, 523, .1, .14, 'triangle'); som.nota(784, 784, .2, .14, 'triangle', 0, .09); } estoura(d, 'Salvo!'); solta(d.x, .8, d.z, 8, ['#a9ecff', '#ffffff'], 1.4, .06); if (d === J.eu) fala('Salvaram você! Corra', 1.4, 'bom'); },
  voltou() { if (d === J.eu) fala('Pronto, pode jogar de novo', 1.4, 'bom'); },
  roubou() { som.viu(); som.torcida(.4); som.sobe(.16); gin?.vibra(d.t, 1.8); estoura(d, 'Roubou!'); alegres = 1; if (d === J.eu) { fala('Você está com ' + oItem() + '! Corra para o seu campo', 3, 'bom'); treme(.4, 120); } else if (d.t === 0) fala(d.nome + ' roubou ' + oItem() + '!' + (J.opt.modo === 'eu' ? '' : ' Troque para assumir'), 2.4, 'bom'); else fala('Roubaram ' + oItem() + '! Pegue ' + d.nome, 2.6, 'ruim'); },
  passou({ p, a }) { som.vento(); estoura(p, 'Toma!'); },
  recebeu() { som.agarrou(ps(d)); estoura(d, 'Peguei!'); if (d.t === 0) fala((d === J.eu ? 'Você' : d.nome) + ' recebeu ' + oItem(), 1.4, 'bom'); },
  cortou() { som.bolada(.3, ps(d)); estoura(d, 'Cortou!'); fala(d.t === 0 ? 'Vocês cortaram o passe!' : d.nome + ' cortou o passe', 1.6, d.t === 0 ? 'bom' : 'ruim'); },
  caiu() { som.uuh(); fala('O passe caiu: ' + oItem() + ' voltou', 1.5); }, ninguem() { fala('Nenhum colega livre no campo deles para receber', 1.5); }, longe() { fala('Longe demais para pedir', 1.2); },
  entrouRoda() { if (d === J.eu) { fala('Área protegida: ninguém cola você aqui', 1.8, 'bom'); som.nota(660, 880, .12, .1, 'triangle'); } },
  pulou() { if (d === J.eu || d.t === 0) som.pulo(); }, escapou({ p, q }) { estoura(p, q); if (p === J.eu) som.vento(); },
  semPasse() { fala('O passe está desligado. Ligue na pausa', 2); }, semBandeira() { fala('Só dá para passar no campo deles, com ' + oItem() + ' no seu time', 1.8); },
  assumiu() { som.nota(440, 660, .1, .12, 'triangle'); estoura(d, d.nome, 1.95); treme(.2, 50); },
  tatica() { fala('Time: ' + NOMETAT[d].toLowerCase(), 1.3); som.nota(520, 700, .1, .12, 'triangle'); },
  ponto() { const meu = d.t === 0; grita(meu ? 'Ponto!' : 'Ponto deles', meu ? '' : 'rival'); fala(d.como === 'todos' ? (meu ? 'Todos os rivais ficaram colados' : 'Colaram o seu time inteiro') : (d.quem === J.eu ? 'Você' : d.quem.nome) + ' trouxe ' + oItem(), 3.2, meu ? 'bom' : 'ruim'); som.torcida(1.1); som.sobe(.3, 3); gin?.vibra(d.t, 3.6); meu ? som.ganhou() : som.salvou(); alegres = 3; festaDe = d.t; tremor = .2; if (meu) treme(.8, 260); const o = d.quem || { x: 0, z: 0 }; solta(o.x, 1.6, o.z, 50, ['#ffc93c', '#d9432f', '#1f5fd0', '#3fae6a', '#fff6e2'], 3.4, .09); },
  fim() { vit[d]++; guarda(); som.apito(3); $('grito').hidden = true; fala('', 0); telaFim(); }
}[n]?.(d));

/* ================= TELAS ================= */
let pausado = false; const telas = ['menu', 'regras', 'fim', 'pausa', 'camera'], aberta = () => telas.find(t => !$(t).hidden), mostra = t => { telas.forEach(k => { $(k).hidden = k !== t; }); document.querySelectorAll('.foco').forEach(e => e.classList.remove('foco')); if (t && disp === 'controle') foca($(t).querySelector(t === 'menu' ? '#jogar' : '.forte')); };
/* disp: o que a pessoa está usando agora. entrada: 'auto' segue o último usado; escolhido na pausa, fica só o escolhido */
let disp = toque ? 'toque' : 'teclado', ps5 = false, entrada = 'auto', semPad = disp;
const ehPS = g => /054c|playstation|dualsense|dualshock|wireless controller/i.test(g.id), usaPad = g => { if (disp !== 'controle') semPad = disp; disp = 'controle'; ps5 = ehPS(g); }; const TECLAS = () => disp === 'controle' ? (ps5 ? { ant: 'L1', prox: 'R1', acao: '□', tat: '↑', passa: '△', pula: '✕', baixa: '○' } : { ant: 'LB', prox: 'RB', acao: 'X', tat: '↑', passa: 'Y', pula: 'A', baixa: 'B' }) : { ant: 'Q', prox: 'E', acao: 'R', tat: 'F', passa: 'G', pula: 'Espaço', baixa: 'C' };
$('chips').innerHTML = TURMA[0].map((d, i) => `<button type="button" data-i="${i}" aria-label="Jogar com ${d.nome}">${d.num}</button>`).join(''); $('dots').innerHTML = '<i></i>'.repeat(5);
const chips = [...$('chips').children], dots = [...$('dots').children]; chips.forEach(b => { b.onclick = () => { R.assume(J.S.pl[+b.dataset.i]); b.blur(); }; });
let hk = ''; function hud() {
  const S = J.S, H = J.eu, fr = H && R.fora(H), k = [J.demo, S.modo === 'fim', S.placar, H?.n, fr, H?.e, disp, ps5, S.tatica[0], J.opt.modo, S.pl.map(p => p.e[0]).join(''), S.band.map(b => b.by?.n ?? '-'), R.podePassar(), R.rotuloPasse()].join(); if (k === hk) return; hk = k;
  $('jogando').hidden = J.demo; document.body.dataset.disp = disp; if (J.demo) return; const T = TECLAS(), um = J.opt.modo === 'eu';
  chips.forEach((b, i) => { const p = S.pl[i]; b.className = (p === H ? 'eu ' : '') + (p.e !== 'livre' ? 'preso ' : '') + (S.band[1].by === p ? 'band' : ''); b.disabled = um; }); dots.forEach((b, i) => { const p = S.pl[5 + i]; b.className = (p.e !== 'livre' ? 'preso ' : '') + (S.band[0].by === p ? 'band' : ''); });
  $('pl0').textContent = S.placar[0]; $('pl1').textContent = S.placar[1]; $('ant').hidden = $('prox').hidden = um; $('ant').textContent = disp === 'toque' ? '‹' : T.ant; $('prox').textContent = disp === 'toque' ? '›' : T.prox;
  $('tat').hidden = J.opt.modo === 'tudo'; $('tat').innerHTML = `Time: ${NOMETAT[S.tatica[0]]} <kbd>${T.tat}</kbd>`; $('b1').firstElementChild.textContent = fr ? 'Drible' : 'Bote'; $('b1').lastElementChild.textContent = T.acao; $('b2').hidden = um; $('b2').lastElementChild.textContent = T.prox; $('b3').classList.toggle('fraco', !R.podePassar()); $('b3').firstElementChild.textContent = R.rotuloPasse() || 'Passar'; $('b4').lastElementChild.textContent = T.pula; $('b5').lastElementChild.textContent = T.baixa; $('b3').lastElementChild.textContent = T.passa;
}
function telaFim() { const S = J.S, g = S.placar[0] > S.placar[1]; $('ft').textContent = g ? 'Vocês ganharam!' : 'Os rivais ganharam'; $('fp').textContent = `Placar: ${S.placar[0]} a ${S.placar[1]}`; $('fv').textContent = `Vitórias: seu time ${vit[0]}, rivais ${vit[1]}`; mostra('fim'); }
function joga() { som.liga(); mostra(''); pausado = false; document.body.classList.remove('regulando'); solto(); document.activeElement?.blur?.(); R.novo(false); som.ambiente(mapa !== rua); }
function menu() { pausado = false; $('grito').hidden = true; fala('', 0); document.body.classList.remove('regulando'); mostra('menu'); som.ambiente(false); R.novo(true); corte = true; }
function pausa(v) { document.body.classList.remove('regulando'); if (J.demo || J.S.modo === 'fim') return; pausado = v; solto(); mostra(v ? 'pausa' : ''); if (!v) document.activeElement?.blur?.(); }
const AJ = { modo: { eu: 'Você é o Caju. Os outros quatro jogam sozinhos.', troca: 'Troque com RB e LB (ou R1 e L1). Quem você solta joga sozinho.', tudo: 'Sem ajuda: quem você solta fica parado esperando.' }, pego: { cola: 'Fica colado até um colega encostar. Time todo colado perde o ponto.', volta: 'Volta andando para o fundo do próprio campo e espera um pouco.' } }, ajuda = () => { for (const k in AJ) $('aj-' + k).textContent = AJ[k][J.opt[k]]; };
for (const k in J.opt) $(k + '-' + J.opt[k]).checked = true; ajuda();
$('opcoes').onchange = e => { J.opt[e.target.name] = e.target.value; ajuda(); guarda(); pintaPasse(); pintaItem(); if (e.target.name === 'mapa') { vesteMapa(e.target.value); corte = true; } };
const pintaItem = () => { vesteItem(); $('itemBt').textContent = 'Roubar: ' + it().nome; $('item-' + J.opt.item).checked = true; }; $('itemBt').onclick = () => { const k = Object.keys(ITENS); J.opt.item = k[(k.indexOf(J.opt.item) + 1) % k.length]; pintaItem(); guarda(); if (!J.demo) desenha(0); };
/* o passe também liga e desliga no meio do jogo, pelo menu de pausa */
const pintaPasse = () => { $('passeBt').textContent = 'Passe: ' + (J.opt.passe === 'sim' ? 'ligado' : 'desligado'); $('passeBt').setAttribute('aria-pressed', J.opt.passe === 'sim'); $('passe-' + J.opt.passe).checked = true; }; $('passeBt').onclick = () => { J.opt.passe = J.opt.passe === 'sim' ? 'nao' : 'sim'; pintaPasse(); guarda(); }; pintaPasse(); pintaItem();
 $('opcoes').onsubmit = e => { e.preventDefault(); joga(); };
$('como').onclick = () => mostra('regras'); $('entendi').onclick = () => mostra('menu'); $('deNovo').onclick = joga; $('mudar').onclick = $('sair').onclick = menu; $('pausar').onclick = () => pausa(true); $('voltar').onclick = () => pausa(false);
const pintaSom = () => { $('som').textContent = mudo ? 'Ligar som' : 'Desligar som'; som.mudo(mudo); }; $('som').onclick = () => { mudo = !mudo; pintaSom(); guarda(); }; pintaSom(); document.addEventListener('visibilitychange', () => { if (document.hidden && !pausado) pausa(true); });

/* ================= CÂMERA: AJUSTES ================= */
/* cada tipo de visão lembra os próprios ajustes. r = giro e a = inclinação em graus, d = distância em metros */
const PADRAO = { costas: { r: 0, a: 25, d: 7 }, cima: { r: 0, a: 49, d: 15.5 }, rua: { r: 0, a: 52, d: 32 }, topo: { r: 0, a: 88, d: 20 } }; let visao = 'costas', ajustes = JSON.parse(JSON.stringify(PADRAO)), costasR = 0;
try { const s = JSON.parse(localStorage.getItem('bandeira-camera') || '{}'); if (PADRAO[s.visao]) visao = s.visao; for (const k in PADRAO) for (const q of ['r', 'a', 'd']) if (Number.isFinite(s.ajustes?.[k]?.[q])) ajustes[k][q] = s.ajustes[k][q]; } catch {}
const guardaCam = () => { try { localStorage.setItem('bandeira-camera', JSON.stringify({ visao, ajustes })); } catch {} }, volta = g => ((g + 540) % 360 + 360) % 360 - 180, dv = () => ajustes[visao], giroCam = () => dv().r * PI / 180 + (visao === 'costas' ? costasR : 0);
/* na visão de trás, girar com a mão mexe só no momento; o ajuste fixo fica no menu da câmera */
const gira1 = g => { if (visao === 'costas') costasR += g * PI / 180; else dv().r = volta(dv().r + g); maoCam = 1.6; }; let maoCam = 0;
function pintaCam() { const v = dv(); $('v-' + visao).checked = true; $('camEixo').value = v.r; $('camAng').value = v.a; $('camDist').value = v.d; $('oEixo').textContent = Math.round(v.r) + '°'; $('oAng').textContent = Math.round(v.a) + '°'; $('oDist').textContent = v.d.toFixed(1).replace('.', ',') + ' m'; }
function abreCamera() { if (J.demo || J.S.modo === 'fim') return; pausa(true); mostra('camera'); document.body.classList.add('regulando'); pintaCam(); }
$('abreCam').onclick = $('pausaCam').onclick = abreCamera; $('camPronto').onclick = () => { guardaCam(); pausa(false); }; $('camPadrao').onclick = () => { ajustes[visao] = { ...PADRAO[visao] }; pintaCam(); guardaCam(); };
$('visoes').onchange = e => { visao = e.target.value; pintaCam(); guardaCam(); }; for (const [id, q] of [['camEixo', 'r'], ['camAng', 'a'], ['camDist', 'd']]) $(id).oninput = e => { dv()[q] = +e.target.value; pintaCam(); guardaCam(); };

/* ================= CONTROLES ================= */
const teclas = {}, dedo = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, gira = { id: null, x: 0 }, KM = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'c', KeyW: 'c', ArrowDown: 'b', KeyS: 'b', ShiftLeft: 'corre', ShiftRight: 'corre', KeyC: 'baixa' };
const pad = { x: 0, y: 0, corre: false, antes: [], rep: 0, dir: '' }, jogavel = () => !J.demo && !pausado && !aberta(), acao = () => { if (!jogavel()) return; mira(); R.age(); };
function solto() { for (const k in teclas) teclas[k] = false; dedo.id = gira.id = null; dedo.dx = dedo.dy = 0; input.x = input.z = 0; input.corre = input.baixa = false; pad.baixa = false; $('b5').classList.remove('ativo'); }
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { if (!J.demo && $('fim').hidden) pausa(!pausado); return; } if (e.code === 'KeyV') { if (!$('camera').hidden) $('camPronto').click(); else if (jogavel()) abreCamera(); return; } if (!jogavel()) return; if (entrada === 'controle') { if (!e.repeat && (KM[e.code] || e.code === 'Space')) fala('Você escolheu o controle. Esc para trocar', 1.6); return; } disp = 'teclado';
  if (KM[e.code]) { teclas[KM[e.code]] = true; e.preventDefault(); } if (e.code === 'Space') e.preventDefault(); if (e.repeat) return; if (e.code === 'Space') R.pula(); if (e.code === 'KeyR') acao(); if (e.code === 'KeyE') R.troca(1); if (e.code === 'KeyQ') R.troca(-1); if (e.code === 'KeyG') { mira(); R.passa(); } if (e.code === 'KeyF' && J.opt.modo !== 'tudo') R.tatica(); const n = /^Digit([1-5])$/.exec(e.code); if (n) R.assume(J.S.pl[n[1] - 1]); });
addEventListener('keyup', e => { if (KM[e.code]) teclas[KM[e.code]] = false; }); addEventListener('blur', solto);
const tela = $('tela'); tela.addEventListener('pointerdown', e => { som.liga(); if (!jogavel()) return; if (e.pointerType === 'touch') { if (entrada === 'controle') return; toque = true; disp = 'toque'; } try { tela.setPointerCapture(e.pointerId); } catch {}
  if (e.pointerType === 'touch' && e.clientX < innerWidth * .55) { if (dedo.id === null) Object.assign(dedo, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); } else if (gira.id === null) Object.assign(gira, { id: e.pointerId, x: e.clientX }); });
tela.addEventListener('pointermove', e => { if (e.pointerId === gira.id) { gira1(-(e.clientX - gira.x) * .35); gira.x = e.clientX; } else if (e.pointerId === dedo.id) { dedo.dx = e.clientX - dedo.x; dedo.dy = e.clientY - dedo.y; } });
const larga = e => { if (e.pointerId === gira.id) { gira.id = null; guardaCam(); } else if (e.pointerId === dedo.id) { dedo.id = null; dedo.dx = dedo.dy = 0; } }; tela.addEventListener('pointerup', larga); tela.addEventListener('pointercancel', larga);
tela.addEventListener('wheel', e => { e.preventDefault(); if (!jogavel()) return; dv().d = R.clamp(dv().d * (1 + Math.sign(e.deltaY) * .08), 4, 40); guardaCam(); }, { passive: false }); addEventListener('contextmenu', e => { if (!J.demo) e.preventDefault(); });
const aperta = (id, f) => { $(id).addEventListener('pointerdown', e => { e.preventDefault(); f(); }); $(id).addEventListener('click', e => { if (!e.detail) f(); $(id).blur(); }); }; aperta('b1', acao); aperta('b4', () => { if (jogavel()) R.pula(); }); aperta('b2', () => R.troca(1)); aperta('b3', () => { mira(); R.passa(); }); aperta('ant', () => R.troca(-1)); aperta('prox', () => R.troca(1)); aperta('tat', () => R.tatica());
/* controle de videogame: analógico anda, RB/LB (R1/L1) trocam, A (✕) pula, B (○) abaixa, X (□) dribla ou dá o bote, Y (△) passa, RT corre, seta para cima muda a tática */
{ const b = $('b5'), v = q => e => { e.preventDefault(); if (q) try { b.setPointerCapture(e.pointerId); } catch {} teclas.baixa = q; }; b.addEventListener('pointerdown', v(true)); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, v(false)); }
const lePads = () => { try { return [...(navigator.getGamepads?.() || [])].find(g => g?.connected && g.buttons.length > 9); } catch { return null; } }, treme = (f, ms) => { if (disp === 'controle') try { lePads()?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: f, weakMagnitude: f }); } catch {} };
function foca(e) { document.querySelectorAll('.foco').forEach(x => x.classList.remove('foco')); if (!e) return; e.classList.add('foco'); e.focus({ preventScroll: true }); e.scrollIntoView?.({ block: 'nearest' }); }
function navega(sec, d) { const linhas = []; for (const e of sec.querySelectorAll('input,button')) { if (!e.getClientRects().length) continue; const u = linhas.at(-1); if (e.type === 'radio' && u?.[0].name === e.name) u.push(e); else linhas.push([e]); } const at = document.activeElement; let i = linhas.findIndex(l => l.includes(at));
  if (d === 'c' || d === 'b') { i = i < 0 ? 0 : (i + (d === 'b' ? 1 : -1) + linhas.length) % linhas.length; foca(linhas[i].find(e => e.checked) || linhas[i][0]); } else if (i >= 0) { const l = linhas[i], s = d === 'd' ? 1 : -1; if (l.length > 1) { const e = l[(l.indexOf(at) + s + l.length) % l.length]; e.click(); foca(e); } else if (at.type === 'range') { at.value = +at.value + s * at.step * 5; at.dispatchEvent(new Event('input')); } } }
/* troca entre teclado e controle na pausa: só passa para o controle se ele estiver mesmo conectado */
let avisoT = 0; const avisa = t => { $('avisoPad').textContent = t; $('avisoPad').className = 'ruim'; avisoT = performance.now() + 4000; };
function pintaEntrada(g) { const c = disp === 'controle', n = semPad === 'toque' && !c || disp === 'toque' ? 'toque' : 'teclado', t = 'Jogar com: ' + (c ? 'controle' : n); if ($('entradaBt').textContent !== t) $('entradaBt').textContent = t; $('entradaBt').classList.toggle('fraco', !g); if (performance.now() < avisoT) return; const a = c ? 'Controle conectado' : g ? 'Controle conectado: toque no botão para usar' : 'Nenhum controle conectado'; if ($('avisoPad').textContent !== a) { $('avisoPad').textContent = a; $('avisoPad').className = ''; } }
$('entradaBt').onclick = () => { const g = lePads(); if (disp === 'controle') { disp = semPad; entrada = 'teclado'; avisoT = 0; } else if (g) { usaPad(g); entrada = 'controle'; avisoT = 0; } else avisa('Nenhum controle encontrado. Conecte e aperte um botão dele'); solto(); pintaEntrada(g); };
function leControle(dt) {
  const g = lePads(); pad.x = pad.y = 0; pad.corre = pad.baixa = false; if (!$('pausa').hidden) pintaEntrada(g); if (!g) { pad.antes = []; if (disp === 'controle') { disp = semPad; entrada = 'auto'; if (jogavel()) { pausa(true); avisa('O controle desconectou'); } } return; } const z = v => abs(v) > .2 ? v : 0, b = g.buttons.map(q => q.pressed || q.value > .4), novo = i => b[i] && !pad.antes[i], ax = z(g.axes[0] || 0) + (b[15] ? 1 : 0) - (b[14] ? 1 : 0), ay = z(g.axes[1] || 0) + (b[13] ? 1 : 0) - (b[12] ? 1 : 0), sec = aberta();
  if (ax || ay || b.some(Boolean)) { if (disp !== 'controle' && entrada !== 'teclado') { usaPad(g); if (sec) foca($(sec).querySelector('.forte')); } }
  if (sec) { const d = abs(ay) > .5 ? (ay > 0 ? 'b' : 'c') : abs(ax) > .5 ? (ax > 0 ? 'd' : 'e') : ''; pad.rep -= dt; if (d && (d !== pad.dir || pad.rep <= 0)) { navega($(sec), d); pad.rep = d !== pad.dir ? .4 : .13; } pad.dir = d; if (novo(0)) { som.liga(); const f = document.activeElement; if (f && $(sec).contains(f)) f.click(); } if (novo(1)) ({ pausa: () => pausa(false), camera: () => $('camPronto').click(), regras: () => mostra('menu') })[sec]?.(); if (novo(9)) sec === 'pausa' ? pausa(false) : sec === 'menu' && joga(); }
  else if (!J.demo && entrada === 'teclado') { if (novo(9)) pausa(true); }
  else if (!J.demo) { pad.x = z(g.axes[0] || 0); pad.y = z(g.axes[1] || 0); pad.corre = b[7] || b[6]; pad.baixa = b[1]; if (novo(5)) R.troca(1); if (novo(4)) R.troca(-1); if (novo(12) && J.opt.modo !== 'tudo') R.tatica(); if (novo(11)) { const k = Object.keys(PADRAO); visao = k[(k.indexOf(visao) + 1) % 4]; guardaCam(); } if (novo(9)) pausa(true); const cx = z(g.axes[2] || 0); if (cx) gira1(-cx * dt * 150); if (novo(0)) R.pula(); if (novo(2)) acao(); if (novo(3)) { mira(); R.passa(); } }
  pad.antes = b;
}
function mira() { let x = (teclas.d ? 1 : 0) - (teclas.e ? 1 : 0) + pad.x, y = (teclas.b ? 1 : 0) - (teclas.c ? 1 : 0) + pad.y; input.corre = !!teclas.corre || pad.corre; input.baixa = !!teclas.baixa || !!pad.baixa;
  if (dedo.id !== null) { const l = hypot(dedo.dx, dedo.dy); if (l > 8) { const m = min(1, l / 40) / l; x = dedo.dx * m; y = dedo.dy * m; if (l > 62) input.corre = true; } } const l = hypot(x, y); if (l > 1) { x /= l; y /= l; } const s = sin(giroCam()), c = cos(giroCam()); input.x = x * c + y * s; input.z = -x * s + y * c; }

/* ================= DESENHA ================= */
const FOTO = [[0, -1.5], [-1.25, -1.8], [-2.45, -2.2], [-1.85, -3.4], [-.65, -3.1], [1.25, -1.8], [2.45, -2.2], [.65, -3.2], [1.9, -3.4], [3.5, -3]], alvo = new THREE.Vector3(), pos = new THREE.Vector3(), olho = new THREE.Vector3(), v3 = new THREE.Vector3(); let corte = true, tt = 0, qs = 0;
const rumo = (o, r, k) => { let d = r - o.rotation.y; d = atan2(sin(d), cos(d)); o.rotation.y += d * min(1, k); };
function naMao(f, b, incl) { b.g.updateMatrixWorld(); b.br[1].j.localToWorld(v3.set(0, -.17, .03)); f.g.position.copy(v3); if (J.opt.item !== 'bandeira') { f.g.rotation.set(0, b.g.rotation.y, incl * .5, 'YXZ'); f.g.translateY(-.05); return; } f.g.rotation.set(0, b.g.rotation.y + PI / 2 + .35, incl, 'YXZ'); f.g.translateY(-.62); }
function desenha(dt, dc = dt) {
  tt += dt; sopra(calmo ? 0 : tt); ceu.material.uniforms.t.value = calmo ? 0 : tt; const S = J.S, H = J.eu, joga = S.modo === 'joga', fim = S.modo === 'ponto' || S.modo === 'fim'; alegres = max(0, alegres - dt); const naRua1 = mapa === rua;
  if (J.demo) { bonecos.forEach((b, i) => { const [x, z] = FOTO[i]; b.g.position.set(x, 0, z); b.v = 0; b.golpe = 0; b.pose = i === 0 ? 'bandeira' : (Math.floor(tt * .35) + i * 3) % 5 < 2 ? 'festa' : 'pe'; b.g.rotation.y = atan2(cam.position.x - x, cam.position.z - z); b.anda(dt * .8); colas[i].visible = aneis[i].visible = false; }); }
  else S.pl.forEach((p, i) => { const b = bonecos[i], v = hypot(p.vx, p.vz), leva = S.band[1 - p.t].by === p; b.v = v < .25 ? 0 : v; b.g.position.set(p.x, p.y, p.z); b.leva = leva; p.golpe = max(0, (p.golpe || 0) - dt); b.golpe = p.golpe;
    b.pose = fim ? (p.t === S.vence ? (leva ? 'bandeira' : 'festa') : 'triste') : p.e === 'colado' ? 'colado' : p.e === 'volta' ? 'triste' : p.bote > 0 ? 'bote' : p.drible > 0 ? 'drible' : p.y > .05 ? 'pulo' : p.baixo ? 'baixo' : leva ? 'bandeira' : 'pronto';
    const perto = S.pl.filter(q => q.t !== p.t).sort((a, c) => R.dist(a, p) - R.dist(c, p))[0]; let r = atan2(p.fx, p.fz); if (p.e === 'colado') r = b.g.rotation.y; else if (fim && p.t === S.vence) r = atan2(cam.position.x - p.x, cam.position.z - p.z); else if (v < .3 && p !== H && perto) r = atan2(perto.x - p.x, perto.z - p.z); rumo(b.g, r, dt * 13); b.anda(dt);
    const c = colas[i]; c.visible = p.e === 'colado' && !fim; if (c.visible) { c.position.set(p.x, .55 + sin(tt * 3 + i) * .12, p.z); c.rotation.y += dt * 1.5; } const a = aneis[i]; a.visible = p !== H && !fim; a.position.set(p.x, .021, p.z); a.material.opacity = p.e === 'livre' ? .75 : .3; b.g.visible = !(p.inv > 0 && p.drible <= 0 && joga && !calmo && sin(tt * 34) > .55);
    if (v > 4 && naRua1 && Math.random() < dt * (p.corre ? 9 : 4)) solta(p.x, .03, p.z, 1, '#a08f82', .35, .04); });
    escudos.forEach((e, t) => { const c = J.demo ? 0 : S.pl.some(p => p.t !== t && R.naArea(p)) ? 1 : 0; e.material.opacity += (c * .3 - e.material.opacity) * min(1, dt * 8); e.visible = e.material.opacity > .01; });
  if (J.demo) bonecos.forEach(b => { b.g.visible = true; b.leva = false; });
  /* bandeiras: na lata, na mão ou voltando sozinha */
  bandeiras.forEach((f, t) => { const b = S.band[t], por = J.demo ? (t ? 0 : -1) : b.by ? b.by.n : -1, v = por >= 0 ? bonecos[por].v : 0; if (por >= 0) naMao(f, bonecos[por], -.12 - min(.35, v * .05)); else { const z = R.lado(t) * BZ; f.g.position.set(J.demo ? 0 : b.x, (J.opt.item === 'bandeira' ? .3 : .36) + (b.voa ? .35 + b.y : 0) + (b.volta > 0 ? sin((1 - b.volta / .7) * PI) * 2 : 0), J.demo ? z : b.z); f.g.rotation.set(0, (J.opt.item === 'bandeira' ? .5 : calmo ? .3 : tt * .9) + (b.volta > 0 ? b.volta * 12 : 0), b.voa ? (J.opt.item === 'bandeira' ? -sin(b.voa.t / b.voa.d * PI) * .8 : -b.voa.t / b.voa.d * PI * 2) : 0); } if (!calmo) f.bate(tt + t, min(1, v / 5)); });
  /* marcas */
  const pu = calmo ? .5 : .5 + .5 * sin(tt * 6), vivo = !J.demo && H && !fim; anelEu.visible = pino.visible = !!vivo; if (vivo) { anelEu.position.set(H.x, .022, H.z); anelEu.scale.setScalar(H.cd > 0 ? .85 : 1 + pu * .06); pino.position.set(H.x, 1.78 + H.y - (H.baixo ? .35 : 0) + pu * .07, H.z); pino.rotation.y = tt * 2; pino.visible = H.e === 'livre' && S.band[1].by !== H; }
  const levo = S.band[1].by; meta.visible = vivo && !levo; meta.position.set(0, .024, -BZ); meta.scale.setScalar(1 + pu * .05);
  const naRua = mapa === rua; if (!naRua) { gin.placar(J.demo ? [0, 0] : S.placar, CORES); gin.anima(dt, calmo, cam.position.y); }
  if (naRua) plateia.forEach(b => { b.v = 0; b.pose = alegres > 0 ? 'festa' : 'pe'; b.anda(dt); const f = S.band[0].by || S.band[1].by || H || { x: 0, z: 0 }; rumo(b.g, atan2(f.x - b.g.position.x, f.z - b.g.position.z), dt * 3); }); cao.rabo.rotation.z = calmo ? 0 : sin(tt * 11) * .6; cao.position.y = .16 + (alegres > 0 && !calmo ? abs(sin(tt * 9)) * .12 : 0);
  po.forEach((q, i) => { if (q.t > 0) { q.t -= dt; q.b -= 5.5 * dt; q.x += q.a * dt; q.y = max(.03, q.y + q.b * dt); q.z += q.c * dt; } const s = q.t > 0 ? q.s * min(1, q.t * 2.5) : 0; pog.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(q.x, q.y, q.z)); }); pog.instanceMatrix.needsUpdate = true;
  camera(dc); if (toque) { rend.shadowMap.autoUpdate = false; if (++qs % 2) rend.shadowMap.needsUpdate = true; } rend.render(cena, cam); letreiros(); if (!J.demo) minimapa();
}
/* põe a câmera em volta do alvo: giro (rad), inclinação (graus), distância. Encurta se for entrar numa casa */
function poe(r, a, d) { const e = a * PI / 180, h = cos(e) * d, y = sin(e) * d; for (let t = 1; t > .25; t -= .05) { pos.set(alvo.x + sin(r) * h * t, max(.7, alvo.y + y * t), alvo.z + cos(r) * h * t); if (mapa.camera ? mapa.camera(pos) : pos.y > 10 || (abs(pos.x) < 13 && pos.z < 50 && pos.z > -44)) return; } }
function camera(dt) {
  const S = J.S, H = J.eu, W = innerWidth, A = innerHeight, asp = W / A, pe = asp < 1 ? 1 / max(.46, asp) : 1; cam.aspect = asp; let fov = 46, ox = 0, oy = 0, vel = 5; maoCam = max(0, maoCam - dt);
  if (J.demo) { const r = $('menu').getBoundingClientRect(), lado = r.width && r.width < W * .8; ox = lado ? -r.width / 2 : 0; oy = r.width && !lado ? r.height / 2 : 0; const a = calmo ? .1 : sin(tt * .16) * .4, d = lado ? 8.8 : 8.2 * pe * .62 + 3.6; alvo.set(.4, 1.3, -2.1); pos.set(sin(a) * d, 2.2, cos(a) * d - 2.1); fov = 44; vel = 1.6; }
  else if ((S.modo === 'ponto' || S.modo === 'fim') && S.vence !== null) { const c = S.ultimo.quem || S.pl.find(p => p.t === S.vence && p.e === 'livre') || S.pl[0]; alvo.set(c.x, .95, c.z); poe((calmo ? 0 : S.t * .16) + giroCam() + .4, 15, 5.6 * Math.sqrt(pe)); vel = 3; }
  else { const v = dv(), r = v.r * PI / 180, co = visao === 'costas', g = giroCam();
    if (visao === 'rua') { alvo.set(0, .3, 1.5); poe(r, v.a, v.d * Math.pow(pe, .35)); }
    else {
      if (co && S.modo === 'joga' && !pausado && maoCam <= 0 && H.e === 'livre') { const v2 = hypot(H.vx, H.vz), fr = -(H.fx * sin(g) + H.fz * cos(g)); if (v2 > .6) { let d = atan2(-H.fx, -H.fz) - costasR - r; d = atan2(sin(d), cos(d)); costasR += d * min(1, dt * 2) * max(0, fr + .35); } }
      const fr = co ? 1.5 : visao === 'topo' ? 0 : 1; alvo.set(H.x - sin(g) * fr, co ? 1.05 : .5, H.z - cos(g) * fr); poe(g, v.a, v.d * Math.pow(pe, co ? .4 : .55)); vel = co ? 8 : 6; if (co) fov = H.corre ? 51 : 47; } }
  if (!$('camera').hidden) { const r = $('camera').getBoundingClientRect(); if (r.width < W * .8) ox = (r.width + 12) / 2; else oy = r.height / 2; }
  if (corte) { cam.position.copy(pos); olho.copy(alvo); cam.fov = fov; corte = false; } else { const k = 1 - Math.exp(-vel * dt); cam.position.lerp(pos, k); olho.lerp(alvo, k); cam.fov += (fov - cam.fov) * k * .6; }
  v3.copy(olho); if (tremor > 0) { tremor -= dt; if (!calmo) { v3.x += sin(tt * 61) * tremor * .3; v3.y += cos(tt * 53) * tremor * .3; } }
  if (ox || oy) cam.setViewOffset(W, A, ox, oy, W, A); else cam.clearViewOffset(); cam.lookAt(v3); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); ceu.position.copy(cam.position);
}
/* nomes por cima da turma, flecha para o objetivo, fôlego e alavanca */
const tags = TURMA[0].map(() => { const b = document.createElement('b'); $('nomes').append(b); return b; });
function letreiros() {
  if (J.demo) return; const W = innerWidth, A = innerHeight, S = J.S, H = J.eu, fim = S.modo === 'ponto' || S.modo === 'fim', na = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * A, v3.z]; };
  tags.forEach((t, i) => { const p = S.pl[i], [x, y, z] = na(p.x, (p === H ? 2.02 : 1.5) + p.y - (p.baixo ? .35 : 0), p.z), txt = p === H ? p.nome : p.e === 'colado' ? p.nome + ' colou' : p.nome; if (t.textContent !== txt) t.textContent = txt; t.className = p === H ? 'eu' : p.e === 'colado' ? 'preso' : 'leve'; t.hidden = fim || z > 1 || x < 0 || x > W || (p === H && S.band[1].by === H); t.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; });
  for (const b of $('nomes').querySelectorAll('.pop')) { const [a, c, z] = na(b._p.x, b._p.h, b._p.z); b.hidden = z > 1; b.style.left = a + 'px'; b.style.top = c - 34 + 'px'; b.style.transform = 'translateX(-50%)'; }
  /* para onde ir: casa se está levando, ladrão se roubaram, ou a bandeira deles */
  const lad = S.band[0].by, eu = S.band[1].by === H, o = eu ? { x: H.x, z: 1, h: .5, t: 'Casa' } : lad ? { x: lad.x, z: lad.z, h: 1.2, t: 'Ladrão' } : { x: S.band[1].x, z: S.band[1].z, h: 1.5, t: cap(it().nome) }, s = $('seta'); let [bx, by, bz] = na(o.x, o.h, o.z); const fora = S.modo === 'joga' && (bx < 10 || bx > W - 10 || by < 70 || by > A - 10 || bz > 1);
  s.hidden = !fora; if (fora) { if (bz > 1) { bx = W - bx; by = A - by; } const cx = W / 2, cy = A / 2, dx = bx - cx, dy = by - cy, k = min((W / 2 - 44) / abs(dx || 1), (dy < 0 ? max(A * .22, A / 2 - 165) : max(A * .22, A / 2 - (toque ? 300 : 110))) / abs(dy || 1)); s.className = lad && !eu ? 'ruim' : ''; s.lastElementChild.textContent = o.t; s.style.transform = `translate(${cx + dx * k - 36}px,${cy + dy * k - 36}px)`; s.firstElementChild.style.transform = `rotate(${atan2(dy, dx)}rad) scale(1.5)`; }
  $('folego').firstElementChild.style.transform = `scaleX(${H.fol})`; $('folego').classList.toggle('vazio', H.cansou); $('b1').classList.toggle('fraco', H.cd > 0 || H.e !== 'livre'); $('b4').classList.toggle('fraco', H.cdp > 0 || H.e !== 'livre'); $('b5').classList.toggle('ativo', H.baixo);
  const al = $('alavanca'); al.hidden = dedo.id === null; if (!al.hidden) { al.style.left = dedo.x + 'px'; al.style.top = dedo.y + 'px'; const l = hypot(dedo.dx, dedo.dy) || 1, m = min(52, l) / l; al.classList.toggle('corre', l > 62); al.firstElementChild.style.transform = `translate(${dedo.dx * m}px,${dedo.dy * m}px)`; }
}
const mm = $('mapa'), mg = mm.getContext('2d'); let mq = 0;
function minimapa() { if (++mq % 3) return; const S = J.S, w = mm.width, h = mm.height, X = x => w / 2 + x / R.LX * (w / 2 - 10), Z = z => h / 2 + z / R.LZ * (h / 2 - 10); mg.clearRect(0, 0, w, h); mg.fillStyle = 'rgba(170,40,34,.82)'; mg.fillRect(6, 6, w - 12, h / 2 - 6); mg.fillStyle = 'rgba(24,66,150,.82)'; mg.fillRect(6, h / 2, w - 12, h / 2 - 6); mg.strokeStyle = '#fff6e2'; mg.lineWidth = 3; mg.strokeRect(6, 6, w - 12, h - 12); mg.beginPath(); mg.moveTo(6, h / 2); mg.lineTo(w - 6, h / 2); mg.stroke(); mg.lineWidth = 2; for (const s of [-1, 1]) { mg.beginPath(); mg.arc(X(0), Z(s * BZ), 17, 0, 7); mg.stroke(); }
  for (const p of S.pl) { const eu = p === J.eu; mg.beginPath(); mg.arc(X(p.x), Z(p.z), eu ? 9 : 7, 0, 7); mg.fillStyle = p.t ? '#ff5a4a' : eu ? '#ffc93c' : '#5aa2ff'; mg.globalAlpha = p.e === 'livre' ? 1 : .55; mg.fill(); mg.globalAlpha = 1; mg.lineWidth = 2.5; mg.strokeStyle = p.e === 'livre' ? '#2b1b3d' : '#fff6e2'; mg.stroke(); if (p.e !== 'livre') { mg.beginPath(); mg.moveTo(X(p.x) - 4, Z(p.z) - 4); mg.lineTo(X(p.x) + 4, Z(p.z) + 4); mg.moveTo(X(p.x) + 4, Z(p.z) - 4); mg.lineTo(X(p.x) - 4, Z(p.z) + 4); mg.stroke(); } }
  for (const b of S.band) { const x = X(b.x), y = Z(b.z); mg.fillStyle = CORES[b.t].cor; mg.strokeStyle = '#fff6e2'; mg.lineWidth = 2.5; mg.beginPath(); mg.moveTo(x, y); mg.lineTo(x, y - 22); mg.lineTo(x + 16, y - 16); mg.lineTo(x, y - 10); mg.closePath(); mg.fill(); mg.stroke(); } }

function tamanho() { rend.setPixelRatio(escala); rend.setSize(innerWidth, innerHeight, false); } addEventListener('resize', tamanho); tamanho();
let antes = 0, acc = 0, media = 16, nq = 0;
function quadro(t) { if (!window.__parado) requestAnimationFrame(quadro); const bruto = t - antes; antes = t; const dt = min(.1, bruto / 1000 || 0); leControle(dt); if (pausado) { if (!$('camera').hidden) desenha(0, dt); return; } mira(); acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; if (!J.demo) R.step(1 / 60); } if (msgT > 0 && (msgT -= dt) <= 0) fala('', 0); hud(); desenha(dt);
  /* aparelho sofrendo: baixa a resolução aos poucos */ if (bruto < 250) media += (bruto - media) * .05; if (++nq > 70 && media > 26 && escala > .7) { escala = max(.7, escala * .85); tamanho(); nq = 0; media = 18; } }
menu(); hud(); $('carregando').remove(); requestAnimationFrame(quadro);
/* porta dos fundos para testar sem esperar o relógio */ if (window.__parado) window.__t = { J, R, desenha, hud, input, joga, passo(n) { for (let i = 0; i < n; i++) { R.step(1 / 60); } }, cam: v => { visao = v; corte = true; }, vesteMapa, mudaMapa(m) { J.opt.mapa = m; vesteMapa(m); corte = true; }, quadro };
