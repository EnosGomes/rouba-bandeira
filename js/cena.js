/* CENA: monta a Rua 27 inteira a partir do mapa. Das regras, só usa as medidas do campo. */
import * as THREE from 'three';
import { Molde, semear, sorte } from './pecas.js';
import { RUA, JEITO } from './casas.js';
import { cachoFolhas, decalque, letreiro, campo } from './texturas.js';
import { LX, LZ, BZ, RODA } from './regras.js';

const nada = () => {}, junta = lista => { const m = new Molde(); for (const [nome, x, z, giro = 0, o = {}] of lista) {
    if (!RUA[nome]) throw new Error('Peça desconhecida: ' + nome); m.m.makeRotationY(giro * Math.PI / 180).setPosition(x, 0, z); m.t = 0; m.fixo = false; if (JEITO[nome]) m.tp(JEITO[nome], false); if (nome === 'tijolos') m.fixo = true;
    RUA[nome](m, o, { solta: nada, bloco: nada, esconde: nada, copa: f => f(m), porta: nada }); } m.m.identity(); return m; };
export function montaRua(mapa, cena, mat, toque) {
  semear(1234); const G = new THREE.Group(); cena.add(G);
  for (const l of [mapa.casas.slice(0, 8), mapa.casas.slice(8), mapa.pecas]) G.add(junta(l).malha(mat));
  /* fios entre os postes, com um par de tênis pendurado */
  const f = new Molde(); f.tp('liso'); const ps = mapa.pecas.filter(p => p[0] === 'postao'); for (const s of [-1, 1]) { const l = ps.filter(p => p[1] * s > 0).sort((a, b) => a[2] - b[2]); for (let i = 1; i < l.length; i++) for (const o of [-1, -.4, .4, 1]) { const a = l[i - 1], b = l[i], y = 7.76; f.tubo('#1d1a24', [0, .25, .5, .75, 1].map(t => [a[1] + o * .5, y - Math.sin(t * Math.PI) * .7, a[2] + (b[2] - a[2]) * t]), .016, 4); } }
  for (const [z, y] of [[2, 7.4], [-18, 7.4]]) f.tubo('#1d1a24', [0, .3, .6, 1].map(t => [-11.5 + 23 * t, y - Math.sin(t * Math.PI) * .9, z + (z > 0 ? 10 : 10) * t]), .014, 4);
  for (const s of [-1, 1]) { f.tubo('#efe6d3', [[-4 + s * .1, 6.68, -14.7], [-4 + s * .13, 6.3, -14.7]], .012, 4); f.bola('#e8e2d4', -4 + s * .13, 6.2, -14.66, .07, .06, .15); f.bola('#d9432f', -4 + s * .13, 6.24, -14.72, .06, .06, .09); }
  morro(G, mat);
  /* chão */
  const plano = (w, d, x, y, z, cor, tipo) => { const q = new THREE.PlaneGeometry(w, d, Math.ceil(w / 3), Math.ceil(d / 3)).rotateX(-Math.PI / 2), m = new Molde(); m.tp(tipo).add(q, cor, x, y, z, 0, 0, 0, 1, 1, 1, 0); const k = m.malha(mat); k.castShadow = false; G.add(k); };
  plano(300, 260, 0, -.06, 20, '#b98a5c', 'terra'); plano(22.4, 130, 0, 0, 12, '#86847c', 'asfalto'); for (const s of [-1, 1]) plano(60, 9.6, s * 41.2, 0, -38, '#86847c', 'asfalto');
  /* giz, remendos e rachaduras por cima do asfalto */
  const px = toque ? 58 : 84, dec = new THREE.Mesh(new THREE.PlaneGeometry(22, 35).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: decalque(22, 35, px, { LX, LZ, BZ, RODA }), transparent: true, roughness: 1, envMapIntensity: .3, polygonOffset: true, polygonOffsetFactor: -.4, polygonOffsetUnits: -1 })); dec.position.y = .009; dec.receiveShadow = true; dec.renderOrder = 1; G.add(dec);
  /* letreiros */
  const placa = (t, w, h, x, y, z, r) => { const k = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .7 })); k.position.set(x, y, z); k.rotation.y = r; G.add(k); };
  placa(letreiro('MERCEARIA DA RUA 27', '#fff6e2', '#c4452f', 7.6, 1, 'gelinho · bila · pipa · refrigerante'), 7.6, 1, -14.52, 3.75, 7, Math.PI / 2); placa(letreiro('RUA 27', '#ffffff', '#1f4f9a', 1.1, .42), 1.1, .42, -11.28, 2.7, 2, Math.PI / 2); placa(letreiro('RUA 27', '#ffffff', '#1f4f9a', 1.1, .42), 1.1, .42, 11.28, 2.7, -8, -Math.PI / 2);
  placa(letreiro('É PROIBIDO COLAR CARTAZ', '#a8324a', '#d9b48a', 3, .5), 3, .5, -14.86, 1.3, -11.6, Math.PI / 2);
  arvores(mapa, G, mat); return G;
}
/* morro de casinhas no fundo e em volta */
function morro(G, mat) {
  const cores = ['#e8788a', '#f0b63c', '#3f9fb5', '#f3ead6', '#8fbf6a', '#e06a3a', '#7d8fd0', '#c9754f', '#c9754f']; const mo = new Molde(), alto = (x, z) => { const k = Math.max(0, 1 - Math.hypot(x / 95, (z + 150) / 72)); return 38 * k * k * (3 - 2 * k); };
  const g = new THREE.PlaneGeometry(260, 170, 60, 40).rotateX(-Math.PI / 2).translate(0, 0, -150), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, alto(P.getX(i), P.getZ(i)) - .3); g.computeVertexNormals(); mo.tp('folha'); mo.t = 11; mo.add(g, '#7f9a55', 0, 0, 0, 0, 0, 0, 1, 1, 1, .25);
  for (let i = 0; i < 150; i++) { const x = (sorte() - .5) * 170, z = -84 - sorte() * 62, y = alto(x, z); if (y < 1.2 && Math.abs(x) < 16) continue; mo.m.makeRotationY((sorte() - .5) * .5).setPosition(x, y, z); const t = i % 9; RUA.barraco(mo, { w: 4 + sorte() * 3, d: 4 + sorte() * 2, h: 2.9 * (1 + (sorte() * 3 | 0)), cor: cores[t], tij: t > 6 }); }
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, ex = Math.cos(a), ez = Math.sin(a), r = 40 + sorte() * 22, x = ex * r, z = ez * r * 1.35; if (z < -48 || Math.abs(x) < 25 && z < 60) continue; mo.m.makeRotationY(Math.round(sorte() * 3) * Math.PI / 2).setPosition(x, 0, z); RUA.barraco(mo, { w: 7 + sorte() * 3, d: 7, h: 2.9 * (1 + (sorte() * 2 | 0)), cor: cores[i % 7] }); } mo.m.identity(); const mm = mo.malha(mat); mm.castShadow = false; G.add(mm);
}
/* copa feita de cachos de folhas virados para fora: fica fofa e balança com o vento */
const vento = { value: 0 }; export const sopra = t => { vento.value = t; };
function arvores(mapa, G, mat) {
  const tr = new Molde(), p = [], n = [], u = [], c = [], cor = new THREE.Color(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const cacho = (cx, cy, cz, x, y, z, s, k) => { q.setFromEuler(e.set(sorte() * 6, sorte() * 6, sorte() * 6)); const nx = x - cx, ny = y - cy + .5, nz = z - cz, l = Math.hypot(nx, ny, nz) || 1; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(a * s, b * s, 0).applyQuaternion(q); p.push(x + v.x, y + v.y, z + v.z); n.push(nx / l, ny / l, nz / l); u.push((a + 1) / 2, (b + 1) / 2); c.push(cor.r * k, cor.g * k, cor.b * k); } };
  for (const [x, z, h, r, tom, fruta] of mapa.arvores) {
    tr.tp('madeira'); tr.cil('#7a5538', x, h * .28, z, .36, h * .58, .22); for (let i = 0; i < 5; i++) { const a = i * 1.257 + x, R = r * .62; tr.tubo('#7a5538', [[x, h * .42, z], [x + Math.cos(a) * R * .4, h * .6, z + Math.sin(a) * R * .4], [x + Math.cos(a) * R, h * .76, z + Math.sin(a) * R]], .09, 7); } for (let i = 0; i < 5; i++) { const a = i * 1.257; tr.cil('#7a5538', x + Math.cos(a) * .34, .1, z + Math.sin(a) * .34, .12, .6, .05, Math.sin(a) * 1, -Math.cos(a) * 1); }
    cor.set(tom); const bolhas = [[0, 0, 0, 1]]; for (let i = 0; i < 6; i++) { const a = i * 1.047 + x; bolhas.push([Math.cos(a) * r * .58, -r * .16 + sorte() * r * .3, Math.sin(a) * r * .58, .62]); }
    for (const [bx, by, bz, k] of bolhas) for (let i = 0; i < 62 * k * k + 14; i++) { const y = 1 - ((i + .5) / (62 * k * k + 14)) * 1.75, w = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399, R = r * .68 * k; cacho(x, h * .86, z, x + bx + Math.cos(a) * w * R, h * .86 + by + y * R * .82, z + bz + Math.sin(a) * w * R, .5 + sorte() * .24, (.62 + (y + .75) * .24) * (.9 + sorte() * .24)); }
    if (fruta) { tr.tp('pele'); for (let i = 0; i < 22; i++) { const a = i * 2.4; tr.bola(i % 4 ? fruta : '#d8553a', x + Math.cos(a) * r * (.75 + sorte() * .3), h * .66 + sorte() * r * .4, z + Math.sin(a) * r * (.75 + sorte() * .3), .1, .13, .1); } }
  }
  G.add(tr.malha(mat)); const g = new THREE.BufferGeometry(); for (const [k, a, t] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, t));
  const mf = new THREE.MeshStandardMaterial({ map: cachoFolhas(), vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, roughness: .85, envMapIntensity: .5, emissive: '#2c4a12', emissiveIntensity: .18 });
  mf.onBeforeCompile = s => { s.uniforms.vento = vento; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float vento;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x+=sin(vento*1.3+position.x*.7+position.y)*.05*position.y*.2;transformed.y+=sin(vento*2.1+position.z*2.)*.02;'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
  const f = new THREE.Mesh(g, mf); f.castShadow = f.receiveShadow = true; G.add(f);
}

/* mapas abertos (campinho e praia): chão riscado, peças, casas ao fundo, árvores e, se tiver, mar */
export const mare = { value: 0 };
export function montaAberto(mapa, cena, mat, toque) {
  semear(4321); const G = new THREE.Group(); cena.add(G); if (mapa.casas.length) G.add(junta(mapa.casas).malha(mat)); if (mapa.pecas.length) G.add(junta(mapa.pecas).malha(mat));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(26, 39).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: campo(mapa.chao, 26, 39, toque ? 50 : 74, { LX, LZ, BZ, RODA }), roughness: 1, envMapIntensity: .3 })); p.position.y = .006; p.receiveShadow = true; G.add(p);
  const plano = (w, d, x, y, z, cor, tipo) => { const m = new Molde(); m.tp(tipo).add(new THREE.PlaneGeometry(w, d, Math.ceil(w / 5), Math.ceil(d / 5)).rotateX(-Math.PI / 2), cor, x, y, z, 0, 0, 0, 1, 1, 1, 0); const k = m.malha(mat); k.castShadow = false; G.add(k); }; plano(300, 300, 0, -.03, 0, mapa.verde, mapa.chao === 'areia' ? 'terra' : 'folha');
  const placa = (t, cor, x, y, z, w, h, r) => { const k = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: letreiro(t, '#ffffff', cor, w, h), roughness: .7, side: THREE.DoubleSide })); k.position.set(x, y, z); k.rotation.y = r; G.add(k); };
  const m = new Molde(); mapa.constroi?.(m, placa); if (m.p.length) G.add(m.malha(mat)); if (mapa.morro !== false) morro(G, mat); if (mapa.arvores.length) arvores(mapa, G, mat);
  if (mapa.chao !== 'areia') { /* capim em volta do campo */ const n = toque ? 900 : 2200, g = new THREE.ConeGeometry(.028, .34, 3).translate(0, .16, 0), k = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .3 }), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), v = new THREE.Vector3(), z = new THREE.Vector3(); for (let i = 0; i < n; i++) { const l = sorte() < .7, x = l ? (sorte() < .5 ? -1 : 1) * (12.6 + sorte() ** 2 * 12) : (sorte() - .5) * 30, y = l ? -22 + sorte() * 48 : (sorte() < .5 ? -1 : 1) * (18.8 + sorte() * 6), s = .6 + sorte() * 1.1; k.setMatrixAt(i, M.compose(v.set(x, 0, y), q.setFromEuler(e.set((sorte() - .5) * .5, sorte() * 6, (sorte() - .5) * .5)), z.set(1.4, s, 1.4))); k.setColorAt(i, c.setHSL(.22 + sorte() * .08, .42 + sorte() * .15, .3 + sorte() * .14)); } k.receiveShadow = true; G.add(k); }
  if (mapa.mar !== undefined) {
    const mm = new THREE.MeshStandardMaterial({ color: '#2f9fc0', roughness: .12, metalness: .05, envMapIntensity: 1.1, transparent: true, opacity: .94 }); mm.onBeforeCompile = s => { s.uniforms.mare = mare; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float mare;varying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat f=smoothstep(0.,9.,' + mapa.mar.toFixed(1) + '-position.z+3.);transformed.y+=(sin(position.x*.21+mare*.9)*.12+sin(position.z*.55+mare*1.5+position.x*.08)*.17)*f+sin(mare*.8)*.035;vM=transformed;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;uniform float mare;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat b=' + mapa.mar.toFixed(1) + '+1.6+sin(vM.x*.35+mare*.7)*.5+sin(mare*.8)*.9-vM.z;float e=smoothstep(.9,.0,abs(b-.5+sin(vM.x*2.3)*.18));float o=smoothstep(.93,1.,sin(vM.z*.55+mare*1.5+vM.x*.08+sin(vM.x*.6)*.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.42,.62),smoothstep(2.,40.,b));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.99,1.),max(e,o*.5*smoothstep(4.,9.,b)));diffuseColor.a*=smoothstep(0.,.25,b);'); };
    const g = new THREE.PlaneGeometry(320, 150, 120, 70).rotateX(-Math.PI / 2).translate(0, .05, mapa.mar - 72), k = new THREE.Mesh(g, mm); k.receiveShadow = true; G.add(k); }
  return G;
}
