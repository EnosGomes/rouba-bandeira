/* GINÁSIO: monta o Castelinho a partir do mapa, com torcida que vibra e placar que acende. */
import * as THREE from 'three';
import { Molde, semear, sorte } from './pecas.js';
import { letreiro as pinta, quadra, tx } from './texturas.js';
import { LX, LZ, BZ, RODA } from './regras.js';

export class Ginasio {
  constructor(mapa, cena, mat, toque, cores) {
    semear(77); this.mapa = mapa; const G = this.g = new THREE.Group(); cena.add(G); const m = new Molde(), t = new Molde();
    const chapa = (map, x, y, z, w, h, r = 0, luz = 0) => { const k = new THREE.Mesh(new THREE.PlaneGeometry(w, h), luz ? new THREE.MeshBasicMaterial({ map, toneMapped: false }) : new THREE.MeshStandardMaterial({ map, roughness: .55 })); k.position.set(x, y, z); k.rotation.y = r; G.add(k); return k; };
    mapa.constroi(m, t, { letreiro: (s, x, y, z, w, h) => { m.caixa('#5d1c33', x, y, z - .12, w + .5, h + .4, .2); chapa(pinta(s, '#ffc93c', '#8e2f4c', w, h), x, y, z, w, h); }, placa: (s, cor, x, y, z, w, h, r) => { m.caixa('#40305c', x - Math.sin(r) * .08, y, z - Math.cos(r) * .08, w + .04, h + .06, .12, r); chapa(pinta(s, '#ffffff', cor, w - .08, h), x, y, z, w - .08, h, r); } });
    const a = m.malha(mat); a.castShadow = false; G.add(a); const b = this.teto = t.malha(mat); b.castShadow = false; G.add(b);
    /* piso de taco encerado: reflete a luz do ginásio */
    const p = new THREE.Mesh(new THREE.PlaneGeometry(22, 35).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: quadra(22, 35, toque ? 56 : 84, { LX, LZ, BZ, RODA }), roughness: .34, metalness: .02, envMapIntensity: .75 })); p.position.y = .004; p.receiveShadow = true; G.add(p);
    const c = document.createElement('canvas'); c.width = 512; c.height = 176; this.c = c; this.ct = tx(c); const [x, y, z, w, h] = mapa.lousa; m.t = 0; chapa(this.ct, x, y, z, w, h, 0, 1); this.gente(mapa.torcida(), cores);
  }
  gente(l, cores) {
    const n = l.length, soltas = ['#ffd23f', '#f4f0e4', '#4ab3e0', '#ff7aa2', '#5fae4a', '#f07d1f', '#8f80bb'], pele = ['#b97a50', '#8a5a3c', '#e8b48c', '#c98a5e', '#5f3b28', '#f0c8a4'], cab = ['#2a1a14', '#18100c', '#5a3a22', '#c9702e', '#3a2218'], M = new THREE.Matrix4(), q = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1), y1 = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), cr = new THREE.Color();
    /* quem está perto do lado azul torce para o azul */
    this.povo = l.map(([x, y, z, r]) => ({ x, y, z, r, time: z > 0 ? 0 : 1, meu: sorte() < .6, f: sorte() * 6.28, v: .8 + sorte() * .5, a: sorte() }));
    const cria = (g, cor, sombra) => { const k = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .85, envMapIntensity: .4 }), n); this.povo.forEach((p, i) => { q.setFromAxisAngle(y1, p.r); k.setMatrixAt(i, M.compose(v.set(p.x, p.y, p.z), q, um)); k.setColorAt(i, cr.set(cor(i, p))); }); k.frustumCulled = false; k.receiveShadow = true; this.g.add(k); return k; };
    const junta = (a, b) => { const j = new THREE.BufferGeometry(); a = a.toNonIndexed(); b = b.toNonIndexed(); for (const k of ['position', 'normal']) { const u = a.attributes[k].array, w = b.attributes[k].array, r = new Float32Array(u.length + w.length); r.set(u); r.set(w, u.length); j.setAttribute(k, new THREE.BufferAttribute(r, 3)); } return j; }, braco = s => new THREE.CapsuleGeometry(.045, .38, 3, 7).rotateZ(-s * .35).translate(s * .3, 1.02, 0), perna = s => new THREE.CapsuleGeometry(.075, .24, 3, 7).translate(s * .1, .18, 0), olho = s => new THREE.SphereGeometry(.032, 8, 6).translate(s * .075, 1.16, .19);
    this.k = [cria(new THREE.CapsuleGeometry(.19, .3, 4, 12).translate(0, .56, 0), (i, p) => p.meu ? cores[p.time].cor : soltas[i % 7]), cria(junta(perna(-1), perna(1)), i => ['#28407a', '#33302c', '#6b4a34', '#4a4060'][i % 4]), cria(new THREE.SphereGeometry(.215, 14, 12).translate(0, 1.13, 0), i => pele[i * 7 % 6]), cria(new THREE.SphereGeometry(.23, 14, 9, 0, 6.29, 0, 1.75).rotateX(-.45).translate(0, 1.16, -.02), i => cab[i * 5 % 5]), cria(junta(olho(-1), olho(1)), () => '#1d1412'), cria(junta(braco(-1), braco(1)), i => pele[i * 7 % 6])];
    this.festa = [0, 0]; this.t = 0;
  }
  vibra(time, s) { this.festa[time] = Math.max(this.festa[time], s); }
  anima(dt, calmo, y) {
    this.teto.visible = y < 11; this.t += dt; this.festa = this.festa.map(v => Math.max(0, v - dt)); const t = this.t;
    this.povo.forEach((p, i) => { const f = Math.min(1, this.festa[p.time]), h = p.y + (calmo ? 0 : f > 0 ? Math.abs(Math.sin(t * 8 * p.v + p.f)) * .3 * f : Math.abs(Math.sin(t * 1.6 * p.v + p.f)) * .03), j = i * 16 + 13; for (let k = 0; k < 5; k++) this.k[k].instanceMatrix.array[j] = h; this.k[5].instanceMatrix.array[j] = f > .1 && p.a > .25 ? h : -60; }); for (const k of this.k) k.instanceMatrix.needsUpdate = true;
  }
  placar(pts, cores) {
    const k = pts.join(); if (k === this.ult) return; this.ult = k; const g = this.c.getContext('2d'); g.fillStyle = '#160f26'; g.fillRect(0, 0, 512, 176); g.strokeStyle = '#ffc93c'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 168); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 122px "Londrina Solid",Impact,sans-serif'; cores.forEach((c, i) => { g.fillStyle = c.cor; g.fillRect(i ? 306 : 24, 22, 182, 132); g.fillStyle = '#fff'; g.fillText(pts[i], i ? 397 : 115, 96); }); g.fillStyle = '#ffc93c'; g.font = '900 72px "Londrina Solid",Impact,sans-serif'; g.fillText('x', 256, 92); this.ct.needsUpdate = true;
  }
}
