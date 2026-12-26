/* PALCO: tudo que existe em 3D e não depende de quem olha: luz, céu, mapas, bonecos, itens, fogo e marcas no chão. */
import * as THREE from 'three';
import { Ginasio } from './ginasio.js';
import { criaPilha, comRelevo, pano, panoDe } from './texturas.js';
import { Molde } from './pecas.js';
import { ITENS } from './itens.js';
import { PEGA } from './maos.js';
import { Boneco, TURMA, CORES, caramelo, crianca } from './boneco.js';
import { veste } from './roupas.js';
import { montaRua, montaAberto, sopra, mare } from './cena.js';
import { mapaDe } from './mapas/lista.js';
import * as R from './regras.js';
const { J, BZ, RODA } = R, { sin, cos, PI, hypot, atan2, abs, min, max } = Math, $ = id => document.getElementById(id);
export const toque = matchMedia('(pointer: coarse)').matches, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* cada pessoa tem uma cor: J1 a J4 */
export const COR_J = ['#ffc93c', '#5fe0c8', '#ff8fd0', '#b6f04a'];

/* ================= LUZ E CÉU ================= */
export const rend = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' }); rend.shadowMap.enabled = true; rend.shadowMap.type = THREE.PCFSoftShadowMap; rend.shadowMap.autoUpdate = false; rend.toneMapping = THREE.ACESFilmicToneMapping; rend.toneMappingExposure = 1.02;
export const cena = new THREE.Scene(); cena.fog = new THREE.Fog('#ffcb8a', 60, 270); const DS = new THREE.Vector3(-24, 27, 20), azul = new THREE.Color('#cfe0ff');
const sol = new THREE.DirectionalLight('#fff', 1), amb = new THREE.HemisphereLight('#fff', '#b08160', 1); sol.castShadow = true; sol.shadow.mapSize.setScalar(toque ? 1536 : 2560); Object.assign(sol.shadow.camera, { left: -30, right: 30, top: 27, bottom: -27, near: 1, far: 95 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .035; cena.add(sol, amb);
/* quatro lâmpadas de rua: só acendem no modo escuro */
const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,240,200,1)'); d.addColorStop(.25, 'rgba(255,205,130,.5)'); d.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const lampadas = Array.from({ length: 4 }, () => { const l = new THREE.PointLight('#ffc27a', 95, 26, 1.7), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(3); l.add(s); l.visible = false; cena.add(l); return l; });
export const ceu = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, s: { value: DS.clone().setY(9).normalize() }, t: { value: 0 }, nu: { value: 1 }, no: { value: 0 } },
  vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 a,b,s;uniform float t,nu,no;varying vec3 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 d=normalize(v);float y=clamp(d.y*1.8,0.,1.);vec3 c=mix(b,a,pow(y,.62));float k=max(dot(d,s),0.);c+=vec3(1.,.72,.38)*(pow(k,8.)*.3+pow(k,900.)*.9)*nu*(1.-no);
  if(d.y>.02&&nu>.5){vec2 p=d.xz/(d.y+.22)*1.5+vec2(t*.006,0.);float w=n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*8.7)*.08;float m=smoothstep(.5,.74,w)*smoothstep(.02,.16,d.y);vec3 q=mix(mix(vec3(1.,.8,.66),vec3(1.,.97,.93),smoothstep(.52,.85,w)),vec3(.13,.13,.26),no);
  if(no>.5){vec2 g=vec2(atan(d.x,d.z)*34.,asin(d.y)*42.),i=floor(g);float e=h(i);vec2 o=fract(g)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.7;c+=vec3(.9,.94,1.)*step(.8,e)*smoothstep(.09,.0,length(o))*(.45+.55*sin(t*(1.+e*3.)+e*40.));vec3 l=normalize(vec3(-.55,.42,-.72));float L=dot(d,l);c+=vec3(1.,.96,.84)*smoothstep(.9988,.9991,L)*(1.-.75*smoothstep(.9988,.9991,dot(d,normalize(l+vec3(.022,.012,0.)))))+vec3(.5,.55,.8)*pow(max(L,0.),60.)*.35;}
  c=mix(c,q,m*mix(.85,.6,no));}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); cena.add(ceu);
const reflexo = m => { const s = new THREE.Scene(), ch = new THREE.Mesh(new THREE.CircleGeometry(280, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: m.ginasio ? '#6b4a3c' : m.chao === 'areia' ? '#cbb184' : '#8d7566' })); if (palco.escuro) ch.material.color.multiplyScalar(.25); ch.position.y = -6; s.add(ceu.clone(), ch); if (m.ginasio) for (const x of [-60, 0, 60]) for (const z of [-90, 0, 90]) { const b = new THREE.Mesh(new THREE.BoxGeometry(34, 2, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.4, 5.4).multiplyScalar(palco.escuro ? .5 : 1) })); b.position.set(x, 90, z); s.add(b); } const p = new THREE.PMREMGenerator(rend), t = p.fromScene(s, .02, .1, 500).texture; p.dispose(); return t; };
const pilha = criaPilha(), mat = comRelevo({ envMapIntensity: .42 }, pilha); export const matG = comRelevo({ envMapIntensity: .6 }, pilha);
try { await Promise.race([Promise.all([document.fonts.load('900 50px "Londrina Solid"'), document.fonts.load('400 50px "Londrina Solid"')]), new Promise(r => setTimeout(r, 2500))]); } catch {}

/* ================= MAPAS ================= */
export const palco = { mapa: null, escuro: false, gin: null, alegres: 0 }, montados = {};
const soltas = [['#ffc93c', '#b5651d', '#d9432f', '#2f4a6a'], ['#3fae6a', '#1f6b3f', '#fff1da', '#6b4a34'], ['#ff7aa2', '#a8324a', '#fff1da', '#7a4fc0'], ['#f07d1f', '#8a3c08', '#fff1da', '#28407a'], ['#8f80bb', '#40206c', '#ffd23f', '#33302c'], ['#f4efe2', '#8a8f94', '#d9432f', '#3f6fd8']];
/* cada mapa é montado na primeira vez que aparece e depois só acende e apaga */
export function vesteMapa(id) {
  const m = palco.mapa = mapaDe(id), D = montados[m.id] ||= {}; if (!D.g) { if (m.ginasio) { D.gin = new Ginasio(m, cena, mat, toque, CORES); D.g = D.gin.g; } else D.g = (m.aberto ? montaAberto : montaRua)(m, cena, mat, toque);
    const y = m.id === 'rua27' ? .16 : 0; D.pl = (m.plateia || []).map(([x, z], i) => { const [cor, escura, clara, short] = soltas[i], b = new Boneco({ ...TURMA[i % 2][(i * 2 + 1) % 5], num: 12 + i }, { cor, escura, clara, short, chinelo: '#3f92d8' }, matG, i % 2 === 0); b.g.position.set(x, y, z); b.g.rotation.y = x < 0 ? PI / 2 : -PI / 2; D.g.add(b.g); return b; }); if (m.cachorro) { const c = D.cao = caramelo(matG); c.position.set(m.cachorro[0], y, m.cachorro[1]); c.y0 = y; c.rotation.y = 1.9; D.g.add(c); } }
  palco.gin = D.gin || null; for (const k in montados) if (montados[k].g) montados[k].g.visible = montados[k] === D; luz();
}
/* dia ou noite, conforme o modo claro ou escuro */
export function luz(escuro = palco.escuro) {
  palco.escuro = escuro; const m = palco.mapa; if (!m) return; const D = montados[m.id], C = escuro ? m.noite : m.ceu, u = ceu.material.uniforms, k = escuro ? 'envN' : 'envD'; u.a.value.set(C.alto); u.b.value.set(C.baixo); u.nu.value = C.nuvem ?? 1; u.no.value = escuro ? 1 : 0; cena.fog.color.set(C.baixo); if (escuro) cena.fog.color.multiplyScalar(.75); [cena.fog.near, cena.fog.far] = C.vista || [60, 270];
  sol.color.set(C.sol); sol.intensity = C.forca; C.luz ? sol.position.set(...C.luz) : sol.position.copy(DS); amb.color.set(C.baixo).lerp(azul, .65); amb.intensity = C.ambiente * (escuro ? 1.3 : 1); lampadas.forEach((l, i) => { const p = m.lampadas?.[i]; l.visible = !!p && escuro; if (p) l.position.set(...p); }); cena.environment = D[k] ||= reflexo(m); rend.shadowMap.needsUpdate = true; if (palco.gin) palco.gin.ult = '';
}

/* ================= GENTE ================= */
export const bonecos = []; const chaves = [];
/* elenco: [[5 nomes], [5 nomes]]. roupas: nome -> { cabeca, rosto, corpo, pes }. Só refaz quem mudou */
export function vesteElenco(elenco, roupas) {
  elenco.flat().forEach((nome, i) => { const t = i < 5 ? 0 : 1, r = roupas[nome] || {}, k = nome + t + JSON.stringify(r); if (chaves[i] === k) return; chaves[i] = k; const v = bonecos[i]; if (v) { cena.remove(v.g); v.g.traverse(o => { if (o.isMesh && !o.userData.fica) o.geometry.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); } const b = bonecos[i] = new Boneco(crianca(nome), CORES[t], matG, false); veste(b, r, CORES[t].cor, matG); b.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); cena.add(b.g); });
  J.nomes = elenco.map(l => l.slice()); rend.shadowMap.needsUpdate = true;
}

/* ================= ITENS ================= */
const FOGO = [['#ff5a12', .1, .3, .55], ['#ff9a1f', .072, .22, .8], ['#ffe27a', .045, .13, 1]].map(([cor, r, h, op]) => [new THREE.SphereGeometry(r, 14, 12).scale(1, h / r, 1).translate(0, h * .8, 0), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })]);
const labareda = () => { const g = new THREE.Group(); for (const [a, m] of FOGO) g.add(new THREE.Mesh(a, m)); return g; }, queima = (g, tt, f = 1) => g.children.forEach((m, i) => { const a = tt * (9 + i * 3) + i * 2 + g.id; m.scale.set(f * (1 + sin(a * 1.3) * .14), f * (1 + sin(a) * .22), f * (1 + cos(a * 1.1) * .14)); m.rotation.z = sin(a * .7) * .12; });
const VARA = 1.7, geoPano = () => new THREE.PlaneGeometry(.95, .62, 16, 8).translate(.475, 1.36, 0);
/* monta um item solto, na cor c: serve para o jogo e para a vitrine da loja */
export function montaItem(id, c) {
  const I = ITENS[id], g = new THREE.Group(); if (I.pano) { const m = new Molde(); m.tp('madeira').cil('#c4a27c', 0, VARA / 2, 0, .021, VARA, .021); m.tp('liso').bola(c.clara, 0, VARA + .02, 0, .042, .042, .042, 2); g.add(m.malha(matG)); const p = new THREE.Mesh(geoPano(), new THREE.MeshStandardMaterial({ map: I.pano === 'rua' ? pano(c) : panoDe(c, I.pano), side: THREE.DoubleSide, roughness: .85, envMapIntensity: .5 })); p.castShadow = p.receiveShadow = true; g.add(p); g.pano = p; const P = p.geometry.attributes.position; g.base = Array.from({ length: P.count }, (_, i) => [P.getX(i), P.getY(i)]); g.k = 1; }
  else { const m = new Molde(); I.monta(m, c); const q = m.malha(matG); q.scale.setScalar(1.3); g.add(q); g.k = 1.3; } if (I.fogo) { const f = g.fogo = labareda(); f.position.y = I.topo * 1.3; f.scale.setScalar(1.25); g.add(f); }
  return g;
}
export function balanca(g, tt, f) { if (g.fogo) queima(g.fogo, tt, 1); if (!g.pano) return; const P = g.pano.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const [x, y] = g.base[i], k = x / .95, a = x * 7 - tt * (5 + f * 7) + y * 1.5; P.setXYZ(i, x * (1 - .06 * k), y - k * k * (.16 - f * .12) + sin(a * .7) * .02 * k, sin(a) * (.05 + f * .05) * k * 1.6); } P.needsUpdate = true; if ((g.q = (g.q || 0) + 1) % 2) g.pano.geometry.computeVertexNormals(); }
/* uma lata de cimento e um item por time */
const postos = CORES.map((c, t) => { const l = new Molde(); l.tp('lata').cil(c.cor, 0, .17, 0, .2, .34, .2, 0, 0, 24); l.cil(c.clara, 0, .17, 0, .204, .1, .204, 0, 0, 24); l.tp('cromo').add(new THREE.TorusGeometry(.2, .014, 8, 28), '#d9d5cc', 0, .34, 0, PI / 2); l.tp('concreto').cil('#a8a39a', 0, .33, 0, .188, .03, .188, 0, 0, 20); const k = l.malha(matG); k.position.set(0, 0, R.lado(t) * BZ); cena.add(k); const g = new THREE.Group(), lz = new THREE.PointLight('#ff9a3c', 5, 7, 1.6); cena.add(g); lz.position.y = .95; return { g, lz, itens: {}, agora: null }; });
export function vesteItem() { postos.forEach((p, t) => { const id = J.opt.item, q = p.itens[id] ||= montaItem(id, CORES[t]); if (p.agora === q) return; p.g.clear(); p.g.add(q); if (ITENS[id].fogo) p.g.add(p.lz); p.agora = q; }); }
/* encaixa o item no punho: o cabo passa por dentro dos dedos e acompanha a mão */
const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), O = new THREE.Vector3(), Q = new THREE.Quaternion();
function naMao(p, b, dt) {
  const I = ITENS[J.opt.item], j = b.br[1].j, [px, py] = PEGA[I.pega === 'palma' ? 'palma' : I.pega === 'copo' ? 'copo' : 'punho']; b.g.updateMatrixWorld(true); M.copy(j.matrixWorld); O.set(-px, py, I.pega === 'palma' ? 0 : -.004).applyMatrix4(M); M.extractBasis(X, Y, Z);
  if (I.pega === 'palma') { const y = Y.clone().negate(), z = Z.clone(); X.crossVectors(y, z).normalize(); M.makeBasis(X, y, z); } else { const y = Z.clone(), x = Y.clone().multiplyScalar(.62).addScaledVector(X, .78); x.addScaledVector(y, -x.dot(y)).normalize(); Z.crossVectors(x, y); M.makeBasis(x, y, Z); Y.copy(y); }
  Q.setFromRotationMatrix(M); p.g.quaternion.copy(Q); p.g.position.copy(O).addScaledVector(Y.setFromMatrixColumn(M, 1), -I.gy * p.agora.k);
}

/* ================= MARCAS E EFEITOS ================= */
const chapa = (geo, cor, op = 1) => { const m = new THREE.Mesh(geo.rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1.2, polygonOffsetUnits: -3 })); m.position.y = .025; m.renderOrder = 3; m.visible = false; cena.add(m); return m; };
const donos = COR_J.map(c => { const a = chapa(new THREE.RingGeometry(.44, .56, 40), c), p = new THREE.Mesh(new THREE.ConeGeometry(.13, .24, 4).rotateX(PI), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); p.visible = false; cena.add(p); return { a, p }; });
const metas = [0, 1].map(() => chapa(new THREE.RingGeometry(RODA + .08, RODA + .24, 60), '#ffc93c')), aneis = Array.from({ length: 10 }, (_, i) => chapa(new THREE.RingGeometry(.36, .43, 32), i < 5 ? '#7db8ff' : '#ff8a7a', .75));
/* rastro de giz em volta de quem está colado: dá para ver de longe */
const colas = Array.from({ length: 10 }, (_, i) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: i < 5 ? '#bfe0ff' : '#ffd0c4', transparent: true, opacity: .9, toneMapped: false, depthWrite: false }); for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.TorusGeometry(.6, .02, 6, 8, .62), m); s.rotation.set(PI / 2, 0, k * PI / 3); g.add(s); } g.visible = false; cena.add(g); return g; });
/* paredinha de luz que acende quando alguém está protegido na roda */
const escudos = CORES.map((c, t) => { const k = document.createElement('canvas'); k.width = 4; k.height = 64; const g = k.getContext('2d'), d = g.createLinearGradient(0, 64, 0, 0); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 4, 64); const m = new THREE.Mesh(new THREE.CylinderGeometry(RODA + .16, RODA + .16, 1.3, 48, 1, true).translate(0, .66, 0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), color: '#ffe9a0', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); m.position.z = R.lado(t) * BZ; m.visible = false; cena.add(m); return m; });
/* poeira e confete */
const NPO = 110, pog = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, opacity: .8 }), NPO), po = Array.from({ length: NPO }, () => ({ t: 0, x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, s: 0 })), m4 = new THREE.Matrix4(), cz = new THREE.Color(); pog.frustumCulled = false; let ip = 0; cena.add(pog);
export const solta = (x, y, z, n, cor, f = 1, s = .06) => { for (let i = 0; i < n; i++) { const p = po[ip], a = Math.random() * 6.28, v = f * (.4 + Math.random()); Object.assign(p, { t: .7 + Math.random() * .5, x, y, z, a: cos(a) * v, b: (.6 + Math.random() * 1.6) * f, c: sin(a) * v, s: s * (.5 + Math.random()) }); pog.setColorAt(ip, cz.set(Array.isArray(cor) ? cor[i % cor.length] : cor)); ip = (ip + 1) % NPO; } if (pog.instanceColor) pog.instanceColor.needsUpdate = true; };
solta(0, -9, 0, NPO, '#fff', 0, 0);
/* rastro de fogo da tocha */
const NF = 70, chao = FOGO.slice(0, 2).map(([g, m]) => { const k = new THREE.InstancedMesh(g, m, NF); k.frustumCulled = false; k.count = 0; cena.add(k); return k; });

/* ================= DESENHA ================= */
const FOTO = [[0, -1.5], [-1.25, -1.8], [-2.45, -2.2], [-1.85, -3.4], [-.65, -3.1], [1.25, -1.8], [2.45, -2.2], [.65, -3.2], [1.9, -3.4], [3.5, -3]];
const rumo = (o, r, k) => { let d = r - o.rotation.y; d = atan2(sin(d), cos(d)); o.rotation.y += d * min(1, k); }; export let tt = 0;
/* olho: posição da câmera principal, para onde a turma olha na foto e na festa. limpo: sem marcas (replay) */
export function desenhaCena(dt, olho, limpo) {
  tt += dt; sopra(calmo ? 0 : tt); mare.value = calmo ? 0 : tt; ceu.material.uniforms.t.value = calmo ? 0 : tt; const S = J.S, demo = J.demo, fim = S.modo === 'ponto' || S.modo === 'fim', D = montados[palco.mapa.id], I = ITENS[J.opt.item]; palco.alegres = max(0, palco.alegres - dt);
  if (demo) bonecos.forEach((b, i) => { const [x, z] = FOTO[i]; b.g.position.set(x, 0, z); b.v = 0; b.golpe = 0; b.zoa = 0; b.alcanca = false; b.leva = i === 0 ? I.pega : null; const k = (Math.floor(tt * .35) + i * 3) % 7; b.pose = i === 0 ? 'bandeira' : k < 2 ? 'festa' : 'pe'; if (i && k === 6) b.zoa = tt % 2.9 + .01; b.g.rotation.y = atan2(olho.x - x, olho.z - z); b.anda(dt * .8); b.g.visible = true; colas[i].visible = aneis[i].visible = false; });
  else S.pl.forEach((p, i) => { const b = bonecos[i], v = hypot(p.vx, p.vz), leva = S.band[1 - p.t].by === p, alvo = S.band[1 - p.t], H = R.donoDe(p); b.v = v < .25 ? 0 : v; b.g.position.set(p.x, p.y, p.z); b.leva = leva ? I.pega : null; b.golpe = p.golpe; b.zoa = fim ? 0 : p.zoa; b.alcanca = !alvo.by && !alvo.voa && alvo.volta <= 0 && p.e === 'livre' && R.fora(p) && R.dist(p, alvo) < 1.75;
    b.pose = fim ? (p.t === S.vence ? (leva ? 'bandeira' : 'festa') : 'triste') : p.e === 'colado' ? (p.zoa > 0 ? 'pe' : 'colado') : p.e === 'volta' ? 'triste' : p.bote > 0 ? 'bote' : p.drible > 0 ? 'drible' : p.y > .05 ? 'pulo' : p.baixo ? 'baixo' : leva ? 'bandeira' : 'pronto';
    let r = atan2(p.fx, p.fz); if (p.e === 'colado' && !p.zoa) r = b.g.rotation.y; else if (fim && p.t === S.vence) r = atan2(olho.x - p.x, olho.z - p.z); else if ((v < .3 && !H) || p.zoa > 0) { let q = null, m = 1e9; for (const o of S.pl) if (o.t !== p.t) { const d = R.dist(o, p); if (d < m) { m = d; q = o; } } if (q) r = atan2(q.x - p.x, q.z - p.z); } rumo(b.g, r, dt * 13); b.anda(dt);
    const c = colas[i]; c.visible = p.e === 'colado' && !fim; if (c.visible) { c.position.set(p.x, .55 + sin(tt * 3 + i) * .12, p.z); c.rotation.y += dt * 1.5; } const a = aneis[i]; a.visible = !H && !fim && !limpo; a.position.set(p.x, .021, p.z); a.material.opacity = p.e === 'livre' ? .75 : .3; b.g.visible = !(p.inv > 0 && p.drible <= 0 && S.modo === 'joga' && !calmo && !limpo && sin(tt * 34) > .55);
    if (v > 4 && palco.mapa.poeira && Math.random() < dt * (p.corre ? 9 : 4) * (palco.mapa.aberto ? 1.7 : 1)) solta(p.x, .03, p.z, 1, palco.mapa.poeira, .4, palco.mapa.aberto ? .055 : .04); if (p.raiva > 1.6 && Math.random() < dt * 5) solta(p.x, 1.5, p.z, 1, '#ff5a3c', .5, .045); });
  /* itens: na lata, na mão, voando no passe ou voltando sozinhos */
  postos.forEach((f, t) => { const b = S.band[t], por = demo ? (t ? 0 : -1) : b.by ? b.by.n : -1, v = por >= 0 ? bonecos[por].v : 0, q = b.volta > 0 ? 1 - b.volta / .7 : 0; if (por >= 0) naMao(f, bonecos[por], dt); else { f.g.position.set(demo ? 0 : b.x, (I.pano ? .3 : .35) + (b.voa ? .35 + b.y : 0) + (b.volta > 0 ? sin(q * PI) * 2 : 0), demo ? R.lado(t) * BZ : b.z); f.g.rotation.set(0, (I.pano ? .5 : calmo ? .3 : tt * .9) + (b.volta > 0 ? b.volta * 12 : 0), b.voa ? (I.pano ? -sin(b.voa.t / b.voa.d * PI) * .8 : -b.voa.t / b.voa.d * PI * 2) : 0); } if (!calmo) balanca(f.agora, tt + t, min(1, v / 5)); if (f.agora.fogo) { const k = por >= 0 && !demo && b.by.chama > 0 ? 2.4 : 1; f.agora.fogo.scale.setScalar(f.agora.fogo.scale.x + (k - f.agora.fogo.scale.x) * min(1, dt * 10)); f.lz.intensity = (palco.escuro ? 9 : 3) * k * (.85 + sin(tt * 17) * .15); } });
  /* marcas de quem joga e da roda a atacar */
  const pu = calmo ? .5 : .5 + .5 * sin(tt * 6); donos.forEach(({ a, p: m }, n) => { const h = J.gente.find(g => g.n === n), ok = !!h && !demo && !fim && !limpo; a.visible = m.visible = ok; if (!ok) return; const p = h.p; a.position.set(p.x, .022, p.z); a.scale.setScalar(p.cd > 0 ? .85 : 1 + pu * .06); m.position.set(p.x, 1.78 + p.y - (p.baixo ? .35 : 0) + pu * .07, p.z); m.rotation.y = tt * 2; m.visible = p.e === 'livre' && S.band[1 - p.t].by !== p && !p.zoa; });
  metas.forEach((m, t) => { m.visible = !demo && !fim && !limpo && !S.band[t].by && J.gente.some(h => h.t !== t); m.position.set(0, .024, R.lado(t) * BZ); m.scale.setScalar(1 + pu * .05); });
  escudos.forEach((e, t) => { const c = demo ? 0 : S.pl.some(p => p.t !== t && R.naArea(p)) ? 1 : 0; e.material.opacity += (c * .3 - e.material.opacity) * min(1, dt * 8); e.visible = e.material.opacity > .01; });
  const F = demo ? [] : S.fogos, n = min(NF, F.length); chao.forEach((k, j) => { k.count = n; for (let i = 0; i < n; i++) { const f = F[i], a = tt * (10 + j * 4) + i * 1.7, s = min(1, f.v * 1.6) * (1.25 - j * .25) * (.8 + sin(a) * .25); m4.makeScale(s * 1.1, s * 1.15, s * 1.1).setPosition(f.x, 0, f.z); k.setMatrixAt(i, m4); } k.instanceMatrix.needsUpdate = true; });
  /* plateia, cachorro e ginásio */
  if (palco.gin) { palco.gin.placar(demo ? [0, 0] : S.placar, CORES); palco.gin.anima(dt, calmo, olho.y); } const f = S.band[0].by || S.band[1].by || J.gente[0]?.p || { x: 0, z: 0 }; for (const b of D.pl) { b.v = 0; b.pose = palco.alegres > 0 ? 'festa' : 'pe'; b.anda(dt); rumo(b.g, atan2(f.x - b.g.position.x, f.z - b.g.position.z), dt * 3); } if (D.cao) { D.cao.rabo.rotation.z = calmo ? 0 : sin(tt * 11) * .6; D.cao.position.y = D.cao.y0 + (palco.alegres > 0 && !calmo ? abs(sin(tt * 9)) * .12 : 0); }
  po.forEach((q, i) => { if (q.t > 0) { q.t -= dt; q.b -= 5.5 * dt; q.x += q.a * dt; q.y = max(.03, q.y + q.b * dt); q.z += q.c * dt; } const s = q.t > 0 ? q.s * min(1, q.t * 2.5) : 0; pog.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(q.x, q.y, q.z)); }); pog.instanceMatrix.needsUpdate = true;
}
