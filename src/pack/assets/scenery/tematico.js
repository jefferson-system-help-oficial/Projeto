// Modelos 3D temáticos para qualquer gênero de vídeo explicativo:
// energia, ciência, espaço, tecnologia/IA, saúde/biologia, finanças, casa/culinária, aviação/trens/navios e história/natureza.

import * as THREE from 'three';
import { register, PAL, bx, cyl, ball, wheel, mesh, rbox, sphere, cylinder, ico } from './kit.js';

const DEG = Math.PI / 180;

function glowMesh(geo, color, opts = {}) {
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color,
      emissive: opts.emissive || color,
      emissiveIntensity: opts.intensity ?? 1.0,
      roughness: opts.roughness ?? 0.35,
      metalness: opts.metalness ?? 0.1,
      flatShading: true,
      ...(opts.transparent
        ? { transparent: true, opacity: opts.opacity ?? 0.45, depthWrite: false, side: THREE.DoubleSide }
        : {}),
    }),
  );
  if (opts.noShadow) m.userData.noShadow = true;
  if (opts.pos) m.position.set(...opts.pos);
  if (opts.rot) m.rotation.set(...opts.rot);
  if (opts.scale) {
    if (Array.isArray(opts.scale)) m.scale.set(...opts.scale);
    else m.scale.setScalar(opts.scale);
  }
  if (opts.parent) opts.parent.add(m);
  return m;
}

function glassBox(parent, w, h, d, x, y, z, color = '#bae6fd', opacity = 0.28) {
  const m = new THREE.Mesh(
    rbox(w, h, d, 0.03),
    new THREE.MeshStandardMaterial({
      color,
      transparent: true,
      opacity,
      roughness: 0.18,
      metalness: 0.1,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  m.userData.noShadow = true;
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  return m;
}

// ==================== ENERGIA, CIÊNCIA E ESPAÇO ====================

register('turbina_eolica', {
  category: 'energia',
  label: 'Turbina eólica',
  description: 'Torre de energia eólica com nacele no topo e três pás aerodinâmicas que giram continuamente. update(t).',
  params: {
    altura: [9.5, 'altura da torre em metros'],
    cor: ['#f4f6f8', 'cor da torre e das pás'],
    velocidade: [120, 'velocidade de rotação em graus/s'],
  },
  variants: { grande: { altura: 13 }, rapida: { velocidade: 220 } },
  make(g, p) {
    const H = p.altura;
    cyl(g, '#94a3b8', 1.4, 1.6, 0.35, 0, 0, 0, 12);
    cyl(g, p.cor, 0.32, 0.65, H, 0, 0.35, 0, 14);
    const topY = H + 0.35;
    bx(g, p.cor, 1.1, 1.0, 2.2, 0, topY - 0.3, -0.2, 0.18);
    glowMesh(sphere(0.12), '#ef4444', { pos: [0, topY + 0.85, -0.9], intensity: 1.4, parent: g });

    const rotor = new THREE.Group();
    rotor.position.set(0, topY + 0.2, 1.0);
    g.add(rotor);
    mesh(sphere(0.42), '#cbd5e1', { scale: [1, 1, 1.3], parent: rotor });
    const bladeLen = Math.max(2.6, H * 0.44);
    for (let i = 0; i < 3; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i * Math.PI * 2) / 3;
      rotor.add(arm);
      const blade = mesh(rbox(0.32, bladeLen, 0.08, 0.03), p.cor, {
        pos: [0, bladeLen / 2 + 0.25, 0],
        rot: [0, 0.28, 0],
        parent: arm,
      });
      blade.castShadow = true;
      bx(arm, '#ef4444', 0.22, 0.45, 0.09, 0, bladeLen - 0.15, 0, 0.02);
    }
    g.userData.update = (t) => {
      rotor.rotation.z = -p.velocidade * t * DEG;
    };
    g.userData.update(0);
  },
});

register('painel_solar', {
  category: 'energia',
  label: 'Painel solar',
  description: 'Placa fotovoltaica inclinada com células azuis, estrutura metálica e indicador de geração. update(t).',
  params: {
    inclinacao: [28, 'inclinação do painel em graus'],
    cor: ['#1d4ed8', 'cor das células solares'],
  },
  variants: { inclinado: { inclinacao: 42 }, duplo: { cor: '#0f172a' } },
  make(g, p) {
    bx(g, '#64748b', 1.6, 0.18, 1.2, 0, 0, 0, 0.04);
    cyl(g, '#94a3b8', 0.14, 0.18, 1.45, 0, 0.18, -0.25, 10);
    bx(g, '#e2e8f0', 0.55, 0.7, 0.35, 0.65, 0.18, -0.35, 0.04);
    const led = glowMesh(sphere(0.06), '#22c55e', { pos: [0.65, 0.65, -0.16], intensity: 1.5, parent: g });

    const tilt = new THREE.Group();
    tilt.position.set(0, 1.6, -0.15);
    tilt.rotation.x = p.inclinacao * DEG;
    g.add(tilt);
    bx(tilt, '#cbd5e1', 3.4, 0.12, 2.2, 0, -0.06, 0, 0.03);
    bx(tilt, '#0f172a', 3.16, 0.06, 1.96, 0, 0.04, 0, 0.01);
    for (let r = -1; r <= 1; r++) {
      for (let c = -2; c <= 2; c++) {
        bx(tilt, p.cor, 0.54, 0.03, 0.56, c * 0.6, 0.09, r * 0.62, 0.01);
      }
    }
    g.userData.update = (t) => {
      led.material.emissiveIntensity = 0.8 + 0.9 * Math.abs(Math.sin(t * 4));
    };
    g.userData.update(0);
  },
});

register('barragem_hidreletrica', {
  category: 'energia',
  label: 'Usina hidrelétrica',
  description: 'Barragem com reservatório de água, vertedouro, casa de força e turbina hidráulica girando. update(t) e etapa.',
  params: { velocidade: [180, 'rotação da turbina em graus/s'] },
  variants: { cheia: {} },
  make(g, p) {
    // Base e vale
    bx(g, '#78716c', 11, 0.4, 9, 0, 0, 0, 0.05);
    // Parede da barragem
    bx(g, '#cbd5e1', 9.5, 4.8, 1.8, 0, 0.4, -0.4, 0.08);
    bx(g, '#94a3b8', 9.8, 0.4, 2.2, 0, 5.1, -0.4, 0.06);
    // Reservatório superior (atrás -Z)
    const waterUp = glowMesh(rbox(9.0, 3.8, 3.0, 0.04), '#0284c7', {
      emissive: '#0369a1',
      intensity: 0.25,
      transparent: true,
      opacity: 0.78,
      noShadow: true,
      pos: [0, 2.3, -2.7],
      parent: g,
    });
    // Canal inferior (+Z)
    glowMesh(rbox(9.0, 0.5, 3.4, 0.02), '#0ea5e9', {
      emissive: '#0284c7',
      intensity: 0.2,
      transparent: true,
      opacity: 0.72,
      noShadow: true,
      pos: [0, 0.65, 2.5],
      parent: g,
    });
    // Vertedouro inclinado
    const chute = bx(g, '#64748b', 3.0, 0.35, 3.8, -2.0, 2.6, 1.3, 0.04);
    chute.rotation.x = 0.78;
    // Conduto forçado transparente + casa de força à direita
    const pipe = new THREE.Mesh(
      cylinder(0.5, 0.5, 4.0, 12),
      new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.4, depthWrite: false }),
    );
    pipe.userData.noShadow = true;
    pipe.position.set(2.2, 2.5, 1.1);
    pipe.rotation.x = 0.78;
    g.add(pipe);
    bx(g, '#e2e8f0', 2.8, 2.1, 2.2, 2.2, 0.4, 2.2, 0.08);
    // Turbina visível na frente da casa de força
    const turbina = new THREE.Group();
    turbina.position.set(2.2, 1.45, 3.38);
    g.add(turbina);
    mesh(sphere(0.22), '#f59e0b', { parent: turbina });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      bx(turbina, '#facc15', 0.18, 0.75, 0.1, Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0, 0.02).rotation.z = a - Math.PI / 2;
    }
    // Gotas animadas no vertedouro
    const drops = [];
    for (let i = 0; i < 16; i++) {
      drops.push(glowMesh(ico(0), '#e0f2fe', { emissive: '#7dd3fc', intensity: 0.5, noShadow: true, scale: 0.18, parent: g }));
    }
    g.userData.update = (t) => {
      turbina.rotation.z = p.velocidade * t * DEG;
      drops.forEach((d, i) => {
        const s = (((t * 0.9 + i / 16) % 1) + 1) % 1;
        d.position.set(-2.0 + ((i % 5) - 2) * 0.5, 4.4 - s * 3.7, 0.2 + s * 2.5);
        d.scale.setScalar(0.14 + 0.12 * Math.sin(s * Math.PI));
      });
    };
    g.userData.setProgress = (k) => {
      waterUp.scale.y = Math.max(0.15, k);
      waterUp.position.y = 0.4 + 1.9 * Math.max(0.15, k);
    };
    g.userData.update(0);
  },
});

register('atomo', {
  category: 'energia',
  label: 'Átomo 3D',
  description: 'Núcleo de prótons e nêutrons brilhantes com elétrons orbitando em 3 anéis inclinados. update(t).',
  params: {
    escala: [1.6, 'raio das órbitas'],
    corEletron: ['#38bdf8', 'cor dos elétrons'],
    velocidade: [1.6, 'velocidade orbital'],
  },
  variants: { energia: { corEletron: '#facc15', velocidade: 2.4 }, grande: { escala: 2.3 } },
  make(g, p) {
    const cy = p.escala + 0.5;
    const nuc = new THREE.Group();
    nuc.position.y = cy;
    g.add(nuc);
    const offsets = [
      [0.14, 0.1, 0],
      [-0.14, -0.08, 0.12],
      [0.05, -0.14, -0.14],
      [-0.1, 0.14, -0.1],
      [0.12, -0.05, 0.14],
      [0, 0.16, 0.1],
    ];
    offsets.forEach((off, i) => {
      glowMesh(sphere(0.19), i % 2 === 0 ? '#ef4444' : '#3b82f6', {
        pos: off,
        intensity: 0.7,
        parent: nuc,
      });
    });

    const rings = [];
    const tilts = [
      [0.35, 0.1, 0.4],
      [-0.45, 0.5, -0.3],
      [1.1, -0.4, 0.2],
    ];
    tilts.forEach((rot, idx) => {
      const rg = new THREE.Group();
      rg.position.y = cy;
      rg.rotation.set(...rot);
      g.add(rg);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(p.escala, 0.03, 8, 40),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', emissive: '#64748b', emissiveIntensity: 0.35 }),
      );
      ring.userData.noShadow = true;
      rg.add(ring);
      const electron = glowMesh(sphere(0.14), p.corEletron, { intensity: 1.8, noShadow: true, parent: rg });
      rings.push({ rg, electron, phase: idx * 2.1, dir: idx % 2 === 0 ? 1 : -1 });
    });

    g.userData.update = (t) => {
      nuc.rotation.y = t * 0.6;
      rings.forEach(({ electron, phase, dir }) => {
        const a = t * p.velocidade * 2.2 * dir + phase;
        electron.position.set(Math.cos(a) * p.escala, Math.sin(a) * p.escala, 0);
      });
    };
    g.userData.update(0);
  },
});

register('molecula_dna', {
  category: 'energia',
  label: 'Dupla hélice de DNA',
  description: 'Cadeia de DNA em dupla hélice colorida girando sobre suporte científico. update(t).',
  params: { altura: [4.2, 'altura total'], velocidade: [45, 'rotação em graus/s'] },
  variants: { rapida: { velocidade: 90 } },
  make(g, p) {
    cyl(g, '#334155', 1.1, 1.25, 0.2, 0, 0, 0, 16);
    const helix = new THREE.Group();
    helix.position.y = 0.2;
    g.add(helix);
    const pairs = ['#ef4444', '#22c55e', '#38bdf8', '#facc15'];
    const steps = 14;
    const dy = (p.altura - 0.4) / steps;
    const rad = 0.72;
    for (let i = 0; i <= steps; i++) {
      const a = i * 0.48;
      const y = i * dy + 0.15;
      const x1 = Math.cos(a) * rad;
      const z1 = Math.sin(a) * rad;
      const x2 = -x1;
      const z2 = -z1;
      glowMesh(sphere(0.14), '#3b82f6', { pos: [x1, y, z1], intensity: 0.45, parent: helix });
      glowMesh(sphere(0.14), '#a855f7', { pos: [x2, y, z2], intensity: 0.45, parent: helix });
      const bar = mesh(cylinder(0.055, 0.055, rad * 2, 8), pairs[i % pairs.length], {
        pos: [0, y, 0],
        rot: [0, -a, Math.PI / 2],
        parent: helix,
      });
      bar.castShadow = true;
    }
    g.userData.update = (t) => {
      helix.rotation.y = p.velocidade * t * DEG;
    };
    g.userData.update(0);
  },
});

register('microscopio', {
  category: 'energia',
  label: 'Microscópio',
  description: 'Microscópio óptico de laboratório com platina iluminada, revólver de lentes e ocular.',
  params: { cor: ['#f8fafc', 'cor do corpo'] },
  variants: { azul: { cor: '#cbd5e1' } },
  make(g, p) {
    bx(g, '#1e293b', 1.5, 0.22, 1.9, 0, 0, 0, 0.06);
    glowMesh(cylinder(0.28, 0.3, 0.08, 12), '#38bdf8', { pos: [0, 0.24, 0.35], intensity: 1.5, parent: g });
    // Braço em C
    bx(g, p.cor, 0.34, 1.85, 0.4, 0, 0.22, -0.58, 0.05);
    const armTop = bx(g, p.cor, 0.36, 0.35, 1.1, 0, 1.88, -0.1, 0.06);
    armTop.rotation.x = 0.22;
    // Platina com lâmina
    bx(g, '#0f172a', 1.1, 0.09, 1.05, 0, 0.92, 0.2, 0.02);
    glowMesh(rbox(0.55, 0.03, 0.22, 0.01), '#bae6fd', { pos: [0, 0.98, 0.35], intensity: 0.7, parent: g });
    // Revólver + objetivas
    cyl(g, '#475569', 0.26, 0.26, 0.14, 0, 1.58, 0.32, 12);
    for (const dx of [-0.15, 0, 0.15]) {
      cyl(g, '#94a3b8', 0.06, 0.05, 0.36, dx, 1.24, 0.32 + Math.abs(dx) * 0.4, 8);
    }
    // Ocular inclinada
    const tube = new THREE.Group();
    tube.position.set(0, 2.08, 0.28);
    tube.rotation.x = -0.45;
    g.add(tube);
    cyl(tube, '#334155', 0.14, 0.16, 0.72, 0, 0, 0, 12);
    cyl(tube, '#0f172a', 0.16, 0.14, 0.18, 0, 0.72, 0, 12);
    // Botões de foco
    for (const sx of [-1, 1]) {
      mesh(cylinder(0.16, 0.16, 0.1, 12), '#334155', { pos: [sx * 0.24, 0.85, -0.55], rot: [0, 0, Math.PI / 2], parent: g });
    }
  },
});

register('bancada_quimica', {
  category: 'energia',
  label: 'Bancada de laboratório',
  description: 'Mesa química com 3 frascos coloridos, bico de Bunsen aceso e bolhas reagindo. update(t).',
  params: {},
  variants: {},
  make(g, p) {
    bx(g, '#1e293b', 3.4, 0.14, 1.6, 0, 1.05, 0, 0.03);
    for (const sx of [-1.45, 1.45]) for (const sz of [-0.6, 0.6]) bx(g, '#64748b', 0.14, 1.05, 0.14, sx, 0, sz, 0.02);
    // Suporte e bico de Bunsen
    bx(g, '#475569', 0.45, 0.06, 0.45, 0, 1.19, 0, 0.02);
    cyl(g, '#94a3b8', 0.06, 0.08, 0.35, 0, 1.25, 0, 8);
    const chama = glowMesh(new THREE.ConeGeometry(0.11, 0.3, 8), '#f97316', {
      emissive: '#fb923c',
      intensity: 1.8,
      noShadow: true,
      pos: [0, 1.72, 0],
      parent: g,
    });
    // Frascos coloridos
    const flasks = [
      { x: -0.95, col: '#22c55e', r: 0.28 },
      { x: 0, col: '#38bdf8', r: 0.32, y: 1.92 },
      { x: 0.95, col: '#ec4899', r: 0.26 },
    ];
    flasks.forEach((f) => {
      const y0 = f.y ?? 1.2;
      glowMesh(sphere(f.r), f.col, { pos: [f.x, y0 + f.r * 0.85, 0], intensity: 0.55, transparent: true, opacity: 0.82, parent: g });
      cyl(g, '#e2e8f0', 0.09, 0.11, 0.35, f.x, y0 + f.r * 1.6, 0, 10);
    });
    // Tripé sobre o bico
    bx(g, '#475569', 0.72, 0.05, 0.72, 0, 1.88, 0, 0.01);
    const bubbles = [];
    for (let i = 0; i < 6; i++) {
      bubbles.push(glowMesh(sphere(0.05), '#bae6fd', { intensity: 1.2, noShadow: true, parent: g }));
    }
    g.userData.update = (t) => {
      chama.scale.set(1 + 0.15 * Math.sin(t * 20), 1 + 0.22 * Math.cos(t * 17), 1);
      bubbles.forEach((b, i) => {
        const s = (((t * 1.1 + i / 6) % 1) + 1) % 1;
        b.position.set(Math.sin(i * 2.5) * 0.14, 2.0 + s * 0.55, Math.cos(i * 3) * 0.14);
        b.scale.setScalar(0.6 + 0.5 * (1 - s));
      });
    };
    g.userData.update(0);
  },
});

register('motor_pistao', {
  category: 'energia',
  label: 'Motor a pistão em corte',
  description: 'Cilindro de motor transparente mostrando virabrequim, biela, pistão subindo e vela soltando faísca. update(t).',
  params: { velocidade: [240, 'velocidade angular do virabrequim em graus/s'] },
  variants: { rapido: { velocidade: 420 } },
  make(g, p) {
    bx(g, '#334155', 2.2, 0.3, 1.8, 0, 0, 0, 0.05);
    // Bloco inferior (cárter)
    bx(g, '#475569', 1.8, 1.1, 1.5, 0, 0.3, 0, 0.08);
    // Cilindro transparente
    const cylWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 1.9, 18, 1, true),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
    );
    cylWall.userData.noShadow = true;
    cylWall.position.y = 2.35;
    g.add(cylWall);
    // Cabeçote + vela
    bx(g, '#64748b', 1.7, 0.35, 1.5, 0, 3.3, 0, 0.06);
    cyl(g, '#f8fafc', 0.12, 0.14, 0.42, 0, 3.65, 0, 10);
    const spark = glowMesh(sphere(0.28), '#facc15', { emissive: '#f97316', intensity: 2.2, noShadow: true, pos: [0, 3.12, 0], parent: g });

    // Virabrequim
    const crank = new THREE.Group();
    crank.position.y = 0.85;
    g.add(crank);
    mesh(cylinder(0.45, 0.45, 0.25, 14), '#94a3b8', { rot: [Math.PI / 2, 0, 0], parent: crank });
    mesh(cylinder(0.12, 0.12, 0.6, 10), '#e2e8f0', { pos: [0.28, 0, 0], rot: [Math.PI / 2, 0, 0], parent: crank });

    // Pistão + biela
    const piston = mesh(cylinder(0.58, 0.58, 0.55, 16), '#cbd5e1', { pos: [0, 2.2, 0], parent: g });
    const rod = mesh(rbox(0.16, 1.35, 0.16, 0.02), '#f59e0b', { pos: [0, 1.55, 0], parent: g });

    g.userData.update = (t) => {
      const a = p.velocidade * t * DEG;
      crank.rotation.z = a;
      const px = Math.cos(a) * 0.28;
      const py = 0.85 + Math.sin(a) * 0.28;
      const pistY = py + Math.sqrt(Math.max(0.2, 1.35 * 1.35 - px * px));
      piston.position.y = pistY;
      rod.position.set(px * 0.5, (py + pistY) * 0.5, 0);
      rod.rotation.z = Math.atan2(px, pistY - py);
      const topCycle = Math.sin(a);
      spark.visible = topCycle > 0.86;
      spark.scale.setScalar(0.8 + 0.5 * Math.sin(t * 45));
    };
    g.userData.update(0);
  },
});

register('bateria_energia', {
  category: 'energia',
  label: 'Bateria de energia',
  description: 'Célula de bateria com visor transparente mostrando o nível de carga subindo de 0 a 100%. Use "etapa".',
  params: { nivel: [0.8, 'nível de carga 0..1'], cor: ['#22c55e', 'cor da carga'] },
  variants: { vazia: { nivel: 0.15, cor: '#ef4444' }, cheia: { nivel: 1.0, cor: '#22c55e' } },
  make(g, p) {
    bx(g, '#1e293b', 1.6, 0.25, 1.2, 0, 0, 0, 0.06);
    bx(g, '#0f172a', 1.5, 2.2, 1.1, 0, 0.25, 0, 0.08);
    bx(g, '#94a3b8', 0.6, 0.22, 0.6, 0, 2.45, 0, 0.04);
    glassBox(g, 1.1, 1.8, 0.2, 0, 0.45, 0.56, '#e2e8f0', 0.26);
    const fill = glowMesh(rbox(0.95, 1.65, 0.14, 0.02), p.cor, { intensity: 1.1, noShadow: true, pos: [0, 1.35, 0.52], parent: g });
    const set = (k) => {
      const h = Math.max(0.06, k);
      fill.scale.y = h;
      fill.position.y = 0.52 + (1.65 * h) / 2;
      fill.material.color.set(k < 0.3 ? '#ef4444' : k < 0.65 ? '#facc15' : p.cor);
      fill.material.emissive.set(fill.material.color);
    };
    set(p.nivel);
    g.userData.setProgress = set;
  },
});

register('foguete', {
  category: 'energia',
  label: 'Foguete espacial',
  description: 'Foguete branco e vermelho com escotilha, quatro aletas e motor com chama animada. update(t).',
  params: { altura: [7.2, 'altura aproximada'], aceso: [true, 'motor soltando chama'] },
  variants: { lancamento: { aceso: true }, estacionado: { aceso: false } },
  make(g, p) {
    const H = p.altura;
    const bodyH = H * 0.58;
    const coneH = H * 0.26;
    const y0 = 0.85;
    // Propulsor e bocal
    cyl(g, '#334155', 0.42, 0.65, 0.75, 0, 0.15, 0, 14);
    // Corpo principal
    cyl(g, '#f8fafc', 0.78, 0.86, bodyH, 0, y0, 0, 16);
    cyl(g, '#ef4444', 0.81, 0.82, 0.45, 0, y0 + bodyH * 0.65, 0, 16);
    // Coifa (bico)
    mesh(cylinder(0.02, 0.78, coneH, 16), '#ef4444', { pos: [0, y0 + bodyH + coneH / 2, 0], parent: g });
    // Escotilha
    cyl(g, '#334155', 0.34, 0.34, 0.14, 0, y0 + bodyH * 0.42, 0.78, 12).rotation.x = Math.PI / 2;
    glowMesh(cylinder(0.24, 0.24, 0.16, 12), '#38bdf8', {
      pos: [0, y0 + bodyH * 0.42, 0.8],
      rot: [Math.PI / 2, 0, 0],
      intensity: 0.9,
      parent: g,
    });
    // 4 Aletas
    for (let i = 0; i < 4; i++) {
      const finG = new THREE.Group();
      finG.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
      g.add(finG);
      bx(finG, '#ef4444', 0.12, 1.5, 0.75, 0, 0.3, 0.95, 0.03);
    }
    const flame = glowMesh(new THREE.ConeGeometry(0.48, 1.8, 10), '#f97316', {
      emissive: '#facc15',
      intensity: 1.9,
      noShadow: true,
      pos: [0, -0.55, 0],
      rot: [Math.PI, 0, 0],
      parent: g,
    });
    g.userData.update = (t) => {
      flame.visible = p.aceso;
      if (p.aceso) {
        flame.scale.set(1 + 0.15 * Math.sin(t * 28), 0.9 + 0.3 * Math.cos(t * 23), 1 + 0.15 * Math.sin(t * 28));
      }
    };
    g.userData.update(0);
  },
});

register('planeta_terra', {
  category: 'energia',
  label: 'Planeta / Globo 3D',
  description: 'Planeta girando com continentes, calotas polares e lua em órbita (variantes: marte, saturno, lua). update(t).',
  params: {
    raio: [2.1, 'raio do planeta'],
    mar: ['#2563eb', 'cor base / oceano'],
    terra: ['#22c55e', 'cor dos continentes'],
    aneis: [false, 'anéis planetários estilo Saturno'],
    lua: [true, 'mostrar lua orbitando'],
  },
  variants: {
    marte: { mar: '#c2410c', terra: '#9a3412', lua: false },
    saturno: { mar: '#eab308', terra: '#ca8a04', aneis: true, lua: false },
    lua: { mar: '#cbd5e1', terra: '#94a3b8', lua: false, raio: 1.6 },
  },
  make(g, p) {
    const cy = p.raio + 0.8;
    const planet = new THREE.Group();
    planet.position.y = cy;
    planet.rotation.z = 0.25;
    g.add(planet);
    mesh(ico(2), p.mar, { scale: p.raio, parent: planet });
    // Continentes / crateras
    const spots = [
      [0.85, 0.3, 0.5, 0.55],
      [-0.7, 0.4, 0.65, 0.5],
      [0.3, -0.4, -0.85, 0.6],
      [-0.6, -0.35, -0.7, 0.45],
      [0.1, 0.92, 0.1, 0.35],
    ];
    spots.forEach(([nx, ny, nz, s]) => {
      const v = new THREE.Vector3(nx, ny, nz).normalize().multiplyScalar(p.raio * 0.92);
      mesh(ico(1), p.terra, { pos: [v.x, v.y, v.z], scale: p.raio * s * 0.55, parent: planet });
    });
    if (p.aneis) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(p.raio * 1.65, 0.22, 4, 32),
        new THREE.MeshStandardMaterial({ color: '#fde68a', flatShading: true }),
      );
      ring.rotation.x = Math.PI / 2 - 0.15;
      ring.scale.z = 0.25;
      planet.add(ring);
    }
    let moon = null;
    if (p.lua) {
      moon = mesh(ico(1), '#cbd5e1', { scale: p.raio * 0.24, parent: g });
    }
    g.userData.update = (t) => {
      planet.rotation.y = t * 0.35;
      if (moon) {
        const a = t * 0.9;
        moon.position.set(Math.cos(a) * p.raio * 1.85, cy + Math.sin(a) * 0.45, Math.sin(a) * p.raio * 1.85);
      }
    };
    g.userData.update(0);
  },
});

register('satelite', {
  category: 'energia',
  label: 'Satélite espacial',
  description: 'Satélite dourado com painéis solares azuis, antena parabólica girando e sinal piscando. update(t).',
  params: { altura: [2.2, 'altura de flutuação'] },
  variants: {},
  make(g, p) {
    const body = new THREE.Group();
    body.position.y = p.altura;
    g.add(body);
    cyl(body, '#eab308', 0.65, 0.65, 1.3, 0, -0.65, 0, 8);
    cyl(body, '#94a3b8', 0.45, 0.55, 0.25, 0, 0.65, 0, 8);
    // Painéis solares nas laterais
    for (const sx of [-1, 1]) {
      bx(body, '#cbd5e1', 0.45, 0.08, 0.08, sx * 0.85, 0, 0, 0.01);
      bx(body, '#1d4ed8', 2.2, 0.06, 0.95, sx * 2.1, 0, 0, 0.02);
    }
    // Antena parabólica
    const dish = new THREE.Group();
    dish.position.set(0, -0.8, 0.4);
    dish.rotation.x = 0.7;
    body.add(dish);
    mesh(cylinder(0.65, 0.12, 0.3, 14), '#e2e8f0', { parent: dish });
    const led = glowMesh(sphere(0.12), '#38bdf8', { pos: [0, 1.05, 0], intensity: 1.8, noShadow: true, parent: body });

    g.userData.update = (t) => {
      body.position.y = p.altura + Math.sin(t * 1.8) * 0.2;
      body.rotation.y = Math.sin(t * 0.6) * 0.25;
      dish.rotation.z = Math.sin(t * 1.4) * 0.35;
      led.material.emissiveIntensity = 0.6 + 1.4 * Math.abs(Math.sin(t * 5));
    };
    g.userData.update(0);
  },
});

// ==================== TECNOLOGIA, SAÚDE E FINANÇAS ====================

register('servidor_rack', {
  category: 'tecnologia',
  label: 'Rack de servidor / Data Center',
  description: 'Armário de servidores de IA e nuvem com lâminas iluminadas e LEDs piscando em sequência. update(t).',
  params: { altura: [2.5, 'altura do rack'] },
  variants: { ia: {} },
  make(g, p) {
    const H = p.altura;
    bx(g, '#0f172a', 1.25, H, 1.15, 0, 0, 0, 0.04);
    glassBox(g, 1.05, H - 0.2, 0.06, 0, 0.1, 0.58, '#93c5fd', 0.22);
    const leds = [];
    for (let i = 0; i < 6; i++) {
      const y = 0.25 + i * ((H - 0.45) / 6);
      bx(g, '#1e293b', 1.02, 0.24, 0.95, 0, y, 0.05, 0.02);
      for (let k = 0; k < 3; k++) {
        const col = k === 0 ? '#22c55e' : k === 1 ? '#38bdf8' : '#a855f7';
        leds.push(glowMesh(sphere(0.038), col, { pos: [-0.32 + k * 0.14, y + 0.12, 0.54], intensity: 1.6, noShadow: true, parent: g }));
      }
    }
    g.userData.update = (t) => {
      leds.forEach((l, i) => {
        l.material.emissiveIntensity = 0.4 + 1.5 * Math.max(0, Math.sin(t * 8 + i * 1.3));
      });
    };
    g.userData.update(0);
  },
});

register('computador_setup', {
  category: 'tecnologia',
  label: 'Estação de computador / IA',
  description: 'Mesa moderna com monitor widescreen aceso, teclado, mouse e gabinete RGB. update(t).',
  params: { corTela: ['#0ea5e9', 'cor de destaque da tela'] },
  variants: { roxo: { corTela: '#a855f7' } },
  make(g, p) {
    bx(g, '#d6b48c', 2.4, 0.1, 1.15, 0, 0.88, 0, 0.02);
    for (const sx of [-1.05, 1.05]) bx(g, '#1e293b', 0.1, 0.88, 0.95, sx, 0, 0, 0.02);
    // Monitor
    bx(g, '#334155', 0.22, 0.35, 0.16, -0.15, 0.98, -0.35, 0.02);
    bx(g, '#0f172a', 1.45, 0.88, 0.08, -0.15, 1.25, -0.3, 0.03);
    glowMesh(rbox(1.32, 0.75, 0.03, 0.01), '#0c4a6e', { emissive: p.corTela, intensity: 0.8, pos: [-0.15, 1.69, -0.25], parent: g });
    const cursor = glowMesh(rbox(0.5, 0.08, 0.04, 0.01), '#38bdf8', { intensity: 1.5, pos: [-0.4, 1.82, -0.23], parent: g });
    // Teclado & mouse
    bx(g, '#334155', 0.65, 0.04, 0.24, -0.15, 0.98, 0.18, 0.01);
    bx(g, '#475569', 0.12, 0.05, 0.18, 0.36, 0.98, 0.2, 0.02);
    // Gabinete PC
    bx(g, '#1e293b', 0.42, 0.78, 0.75, 0.85, 0.98, -0.08, 0.03);
    const rgb = glowMesh(rbox(0.06, 0.62, 0.06, 0.01), p.corTela, { intensity: 1.8, pos: [0.68, 1.37, 0.28], parent: g });
    g.userData.update = (t) => {
      cursor.scale.x = 0.6 + 0.5 * Math.abs(Math.sin(t * 3));
      rgb.material.emissiveIntensity = 1.0 + 0.8 * Math.sin(t * 4);
    };
    g.userData.update(0);
  },
});

register('smartphone_gigante', {
  category: 'tecnologia',
  label: 'Smartphone gigante 3D',
  description: 'Celular vertical grande em suporte, com tela iluminada e notificações pulsando. Ideal para vídeos de apps e redes.',
  params: { corTela: ['#2563eb', 'cor do app na tela'] },
  variants: { roxo: { corTela: '#7c3aed' }, verde: { corTela: '#16a34a' } },
  make(g, p) {
    bx(g, '#334155', 1.4, 0.16, 0.9, 0, 0, 0, 0.04);
    bx(g, '#0f172a', 1.55, 3.05, 0.18, 0, 0.16, 0, 0.1);
    glowMesh(rbox(1.38, 2.82, 0.04, 0.06), p.corTela, { emissive: p.corTela, intensity: 0.75, pos: [0, 1.68, 0.09], parent: g });
    bx(g, '#ffffff', 1.1, 0.75, 0.05, 0, 1.9, 0.12, 0.04);
    bx(g, '#f8fafc', 1.1, 0.5, 0.05, 0, 1.2, 0.12, 0.04);
    const notif = glowMesh(sphere(0.16), '#ef4444', { pos: [0.55, 2.75, 0.14], intensity: 1.6, noShadow: true, parent: g });
    g.userData.update = (t) => {
      notif.scale.setScalar(1 + 0.2 * Math.sin(t * 6));
    };
    g.userData.update(0);
  },
});

register('robo_ia', {
  category: 'tecnologia',
  label: 'Robô de IA',
  description: 'Robô futurista simpático com visor de olhos brilhantes, antena e movimento suave de flutuação/olhar. update(t).',
  params: { cor: ['#f8fafc', 'cor do chassi'], acento: ['#38bdf8', 'cor dos olhos e antena'] },
  variants: { dourado: { cor: '#fef3c7', acento: '#f59e0b' } },
  make(g, p) {
    const body = new THREE.Group();
    g.add(body);
    // Base propulsora
    cyl(body, '#334155', 0.42, 0.28, 0.35, 0, 0.2, 0, 14);
    glowMesh(cylinder(0.24, 0.32, 0.12, 12), p.acento, { pos: [0, 0.14, 0], intensity: 1.8, noShadow: true, parent: body });
    // Tronco
    bx(body, p.cor, 0.85, 0.85, 0.62, 0, 0.55, 0, 0.22);
    glowMesh(rbox(0.42, 0.25, 0.04, 0.02), p.acento, { pos: [0, 1.0, 0.31], intensity: 1.3, parent: body });
    // Braços
    for (const sx of [-1, 1]) bx(body, '#94a3b8', 0.18, 0.65, 0.2, sx * 0.58, 0.65, 0, 0.06);
    // Cabeça
    const head = new THREE.Group();
    head.position.set(0, 1.68, 0);
    body.add(head);
    bx(head, p.cor, 0.92, 0.66, 0.7, 0, -0.33, 0, 0.2);
    bx(head, '#0f172a', 0.72, 0.36, 0.06, 0, -0.18, 0.34, 0.06);
    for (const sx of [-0.17, 0.17]) {
      glowMesh(sphere(0.085), p.acento, { pos: [sx, 0.02, 0.38], intensity: 1.9, parent: head });
    }
    cyl(head, '#64748b', 0.03, 0.04, 0.32, 0, 0.33, 0, 8);
    glowMesh(sphere(0.09), p.acento, { pos: [0, 0.68, 0], intensity: 1.7, parent: head });

    g.userData.update = (t) => {
      body.position.y = 0.12 + Math.sin(t * 2.5) * 0.1;
      head.rotation.y = Math.sin(t * 1.4) * 0.28;
    };
    g.userData.update(0);
  },
});

register('antena_torre', {
  category: 'tecnologia',
  label: 'Torre de antena 5G / telecom',
  description: 'Torre metálica vermelha e branca com antenas de telecomunicação e ondas de sinal expandindo. update(t).',
  params: { altura: [7.5, 'altura da torre'] },
  variants: {},
  make(g, p) {
    const H = p.altura;
    bx(g, '#64748b', 1.8, 0.25, 1.8, 0, 0, 0, 0.04);
    const segs = 5;
    const sh = H / segs;
    for (let i = 0; i < segs; i++) {
      const col = i % 2 === 0 ? '#dc2626' : '#f8fafc';
      const r1 = 0.65 * (1 - i / (segs + 1.5));
      const r2 = 0.65 * (1 - (i + 1) / (segs + 1.5));
      cyl(g, col, r2, r1, sh, 0, 0.25 + i * sh, 0, 4);
    }
    const topY = 0.25 + H;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      bx(g, '#f8fafc', 0.22, 0.9, 0.14, Math.cos(a) * 0.45, topY - 0.8, Math.sin(a) * 0.45, 0.02).rotation.y = -a;
    }
    const beacon = glowMesh(sphere(0.14), '#ef4444', { pos: [0, topY + 0.15, 0], intensity: 1.8, noShadow: true, parent: g });
    const waves = [];
    for (let i = 0; i < 3; i++) {
      const w = glowMesh(new THREE.TorusGeometry(0.6, 0.035, 6, 24), '#38bdf8', {
        pos: [0, topY - 0.2, 0],
        rot: [Math.PI / 2, 0, 0],
        intensity: 1.4,
        transparent: true,
        opacity: 0.7,
        noShadow: true,
        parent: g,
      });
      waves.push(w);
    }
    g.userData.update = (t) => {
      beacon.material.emissiveIntensity = 0.6 + 1.5 * Math.abs(Math.sin(t * 4));
      waves.forEach((w, i) => {
        const s = (((t * 0.7 + i / 3) % 1) + 1) % 1;
        w.scale.setScalar(0.5 + s * 3.2);
        w.material.opacity = (1 - s) * 0.8;
      });
    };
    g.userData.update(0);
  },
});

register('coracao_3d', {
  category: 'tecnologia',
  label: 'Coração humano 3D',
  description: 'Coração anatômico estilizado com aorta, artérias e batimento cardíaco realista (lub-dub). update(t).',
  params: { bpm: [72, 'batimentos por minuto'] },
  variants: { acelerado: { bpm: 130 } },
  make(g, p) {
    cyl(g, '#1e293b', 0.95, 1.1, 0.18, 0, 0, 0, 14);
    const heart = new THREE.Group();
    heart.position.y = 1.25;
    g.add(heart);
    // Ventrículos / lobos principais
    mesh(ico(2), '#dc2626', { pos: [-0.26, 0.05, 0], scale: [0.65, 0.85, 0.58], rot: [0, 0, 0.25], parent: heart });
    mesh(ico(2), '#b91c1c', { pos: [0.24, -0.05, 0], scale: [0.6, 0.82, 0.55], rot: [0, 0, -0.22], parent: heart });
    mesh(ico(2), '#dc2626', { pos: [0.02, -0.45, 0], scale: [0.46, 0.52, 0.44], parent: heart });
    // Aorta e veia cava
    cyl(heart, '#ef4444', 0.16, 0.22, 0.75, 0.08, 0.62, 0, 10);
    cyl(heart, '#ef4444', 0.14, 0.16, 0.45, -0.18, 1.15, 0, 10).rotation.z = 0.8;
    cyl(heart, '#2563eb', 0.15, 0.17, 0.65, -0.45, 0.55, 0.08, 10).rotation.z = 0.2;

    g.userData.update = (t) => {
      const freq = p.bpm / 60;
      const ph = (t * freq) % 1;
      const beat1 = Math.exp(-Math.pow((ph - 0.15) / 0.06, 2));
      const beat2 = 0.65 * Math.exp(-Math.pow((ph - 0.34) / 0.06, 2));
      const s = 1 + 0.14 * (beat1 + beat2);
      heart.scale.setScalar(s);
    };
    g.userData.update(0);
  },
});

register('cerebro_3d', {
  category: 'tecnologia',
  label: 'Cérebro 3D com sinapses',
  description: 'Cérebro estilizado com dois hemisférios e impulsos elétricos luminosos disparando entre neurônios. update(t).',
  params: { cor: ['#f472b6', 'cor do córtex'] },
  variants: { azul: { cor: '#60a5fa' } },
  make(g, p) {
    cyl(g, '#1e293b', 0.9, 1.05, 0.18, 0, 0, 0, 14);
    const brain = new THREE.Group();
    brain.position.y = 1.25;
    g.add(brain);
    cyl(brain, '#fbcfe8', 0.18, 0.22, 0.65, 0, -0.95, -0.15, 10);
    for (const sx of [-1, 1]) {
      mesh(ico(2), p.cor, { pos: [sx * 0.42, 0.05, 0], scale: [0.58, 0.68, 0.88], parent: brain });
      mesh(ico(1), p.cor, { pos: [sx * 0.35, -0.32, -0.48], scale: [0.35, 0.3, 0.35], parent: brain });
    }
    const sparks = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      sparks.push(
        glowMesh(sphere(0.11), i % 2 === 0 ? '#facc15' : '#38bdf8', {
          pos: [Math.cos(a) * 0.68, 0.25 + (i % 3) * 0.18, Math.sin(a) * 0.72],
          intensity: 2.0,
          noShadow: true,
          parent: brain,
        }),
      );
    }
    g.userData.update = (t) => {
      brain.rotation.y = Math.sin(t * 0.8) * 0.25;
      sparks.forEach((s, i) => {
        const pulse = Math.max(0, Math.sin(t * 7 - i * 0.9));
        s.scale.setScalar(0.4 + 1.1 * pulse);
        s.material.emissiveIntensity = 0.5 + 2.0 * pulse;
      });
    };
    g.userData.update(0);
  },
});

register('ambulancia', {
  category: 'tecnologia',
  label: 'Ambulância',
  description: 'Ambulância branca com faixa vermelha, cruz médica e giroflex vermelho/azul piscando. update(t) e rodas giram.',
  params: { cor: ['#f8fafc', 'cor da carroceria'] },
  variants: {},
  make(g, p) {
    bx(g, '#334155', 2.0, 0.25, 5.2, 0, 0.32, 0, 0.04);
    bx(g, p.cor, 2.05, 1.55, 3.2, 0, 0.55, -0.85, 0.1);
    bx(g, p.cor, 1.95, 1.15, 1.65, 0, 0.55, 1.55, 0.12);
    bx(g, PAL.glass, 1.75, 0.65, 0.05, 0, 1.25, 2.38, 0.01);
    for (const sx of [-1, 1]) {
      bx(g, '#dc2626', 2.09, 0.22, 3.22, 0, 0.95, -0.85, 0.02);
      bx(g, '#dc2626', 0.06, 0.52, 0.16, sx * 1.03, 1.25, -0.85, 0.01);
      bx(g, '#dc2626', 0.06, 0.16, 0.52, sx * 1.03, 1.43, -0.85, 0.01);
      wheel(g, sx * 1.0, 0.36, 1.55, 0.36, 0.24);
      wheel(g, sx * 1.0, 0.36, -1.65, 0.36, 0.24);
    }
    const redL = glowMesh(rbox(0.35, 0.18, 0.25, 0.04), '#ef4444', { pos: [-0.35, 2.2, 0.4], intensity: 1.8, noShadow: true, parent: g });
    const blueL = glowMesh(rbox(0.35, 0.18, 0.25, 0.04), '#3b82f6', { pos: [0.35, 2.2, 0.4], intensity: 1.8, noShadow: true, parent: g });
    g.userData.update = (t) => {
      const f = Math.sin(t * 14) > 0;
      redL.material.emissiveIntensity = f ? 2.2 : 0.2;
      blueL.material.emissiveIntensity = f ? 0.2 : 2.2;
    };
    g.userData.update(0);
  },
});

register('leito_hospital', {
  category: 'tecnologia',
  label: 'Leito hospitalar e monitor',
  description: 'Cama de hospital com colchão, suporte de soro e monitor de sinais vitais com tela acesa.',
  params: {},
  variants: {},
  make(g, p) {
    // Cama
    bx(g, '#94a3b8', 1.35, 0.14, 2.4, 0, 0.48, 0, 0.03);
    for (const sx of [-0.58, 0.58]) for (const sz of [-1.05, 1.05]) cyl(g, '#475569', 0.05, 0.05, 0.48, sx, 0, sz, 8);
    bx(g, '#f8fafc', 1.24, 0.24, 2.26, 0, 0.62, 0, 0.06);
    bx(g, '#38bdf8', 1.26, 0.16, 1.3, 0, 0.7, 0.48, 0.05);
    bx(g, '#ffffff', 0.72, 0.14, 0.42, 0, 0.86, -0.82, 0.05);
    bx(g, '#cbd5e1', 1.35, 0.65, 0.1, 0, 0.55, -1.2, 0.04);
    // Suporte de soro
    cyl(g, '#94a3b8', 0.03, 0.03, 2.1, -0.92, 0, -0.6, 8);
    glassBox(g, 0.22, 0.34, 0.12, -0.92, 1.68, -0.5, '#bae6fd', 0.65);
    // Monitor cardíaco
    bx(g, '#cbd5e1', 0.55, 0.95, 0.45, 1.05, 0, -0.75, 0.04);
    bx(g, '#1e293b', 0.58, 0.44, 0.22, 1.05, 0.95, -0.75, 0.03);
    const screen = glowMesh(rbox(0.46, 0.32, 0.04, 0.01), '#10b981', { pos: [1.05, 1.17, -0.63], intensity: 1.3, parent: g });
    g.userData.update = (t) => {
      screen.material.emissiveIntensity = 0.8 + 0.8 * Math.abs(Math.sin(t * 4));
    };
    g.userData.update(0);
  },
});

register('grafico_barras', {
  category: 'tecnologia',
  label: 'Gráfico de barras 3D',
  description: 'Gráfico financeiro com cinco barras coloridas que crescem animadas com "etapa" (setProgress).',
  params: { progresso: [1, 'crescimento inicial 0..1'] },
  variants: { crescendo: { progresso: 0.2 } },
  make(g, p) {
    bx(g, '#1e293b', 4.6, 0.22, 1.4, 0, 0, 0, 0.05);
    const heights = [0.8, 1.35, 1.9, 2.55, 3.3];
    const colors = ['#ef4444', '#f97316', '#facc15', '#38bdf8', '#22c55e'];
    const bars = heights.map((h, i) =>
      bx(g, colors[i], 0.58, h, 0.58, -1.6 + i * 0.8, 0.22, 0, 0.05),
    );
    const set = (k) => {
      bars.forEach((b, i) => {
        const local = Math.min(1, Math.max(0.05, k * 1.4 - i * 0.08));
        b.scale.y = local;
        b.position.y = 0.22 + (heights[i] * local) / 2;
      });
    };
    set(p.progresso);
    g.userData.setProgress = set;
  },
});

register('cofre_banco', {
  category: 'tecnologia',
  label: 'Cofre de banco com ouro',
  description: 'Cofre forte blindado com barras de ouro dentro; "etapa" abre a porta giratória.',
  params: { abertura: [0.35, 'abertura da porta 0..1'] },
  variants: { fechado: { abertura: 0 }, aberto: { abertura: 1 } },
  make(g, p) {
    bx(g, '#334155', 2.2, 2.3, 1.8, 0, 0, -0.1, 0.08);
    // Interior escuro + barras de ouro
    bx(g, '#0f172a', 1.7, 1.8, 0.2, 0, 0.25, 0.72, 0.02);
    for (let r = 0; r < 2; r++) {
      for (let c = -1; c <= 1; c++) {
        glowMesh(rbox(0.38, 0.22, 0.65, 0.03), '#facc15', {
          emissive: '#ca8a04',
          intensity: 0.35,
          pos: [c * 0.48, 0.38 + r * 0.24, 0.82],
          parent: g,
        });
      }
    }
    // Porta articulada
    const doorG = new THREE.Group();
    doorG.position.set(-0.98, 0.15, 0.85);
    g.add(doorG);
    bx(doorG, '#64748b', 1.96, 2.0, 0.22, 0.98, 0, 0, 0.06);
    mesh(cylinder(0.42, 0.42, 0.16, 12), '#facc15', { pos: [0.98, 1.0, 0.14], rot: [Math.PI / 2, 0, 0], parent: doorG });
    const set = (k) => {
      doorG.rotation.y = -k * 1.9;
    };
    set(p.abertura);
    g.userData.setProgress = set;
  },
});

register('moeda_pilha', {
  category: 'tecnologia',
  label: 'Pilhas de moedas de ouro',
  description: 'Três colunas crescentes de moedas douradas; "etapa" (setProgress) faz as pilhas subirem.',
  params: { progresso: [1, 'altura 0..1'] },
  variants: {},
  make(g, p) {
    const stacks = [
      { x: -1.0, n: 4 },
      { x: 0, n: 7 },
      { x: 1.0, n: 10 },
    ];
    const coins = [];
    stacks.forEach((st) => {
      for (let i = 0; i < st.n; i++) {
        const c = glowMesh(cylinder(0.42, 0.42, 0.14, 16), '#facc15', {
          emissive: '#b45309',
          intensity: 0.22,
          pos: [st.x, 0.07 + i * 0.16, 0],
          parent: g,
        });
        coins.push({ c, idx: i / 10 });
      }
    });
    const set = (k) => {
      coins.forEach(({ c, idx }) => {
        c.visible = k >= idx;
      });
    };
    set(p.progresso);
    g.userData.setProgress = set;
  },
});

// ==================== AVIAÇÃO, TRENS E NAVIOS ====================

register('aviao', {
  category: 'transporte',
  label: 'Avião comercial',
  description: 'Jato comercial com fuselagem, asas, janelas e turbinas girando continuamente. update(t).',
  params: { cor: ['#f8fafc', 'cor da fuselagem'], detalhe: ['#2563eb', 'cor da cauda e faixa'] },
  variants: { vermelho: { detalhe: '#dc2626' }, carga: { cor: '#e2e8f0', detalhe: '#f97316' } },
  make(g, p) {
    const cy = 1.65;
    // Fuselagem principal
    mesh(cylinder(0.75, 0.75, 6.8, 16), p.cor, { pos: [0, cy, 0], rot: [Math.PI / 2, 0, 0], parent: g });
    mesh(cylinder(0.15, 0.75, 1.5, 16), p.cor, { pos: [0, cy - 0.05, 4.1], rot: [Math.PI / 2, 0, 0], parent: g });
    mesh(cylinder(0.75, 0.2, 1.6, 16), p.cor, { pos: [0, cy + 0.1, -4.1], rot: [Math.PI / 2, 0, 0], parent: g });
    // Para-brisa
    bx(g, '#0f172a', 0.9, 0.35, 0.65, 0, cy + 0.12, 3.45, 0.08);
    // Cauda vertical e horizontal
    bx(g, p.detalhe, 0.16, 1.9, 1.4, 0, cy + 0.3, -4.0, 0.04);
    bx(g, p.cor, 3.2, 0.1, 0.9, 0, cy + 0.25, -4.1, 0.03);
    // Asas
    const wings = bx(g, p.cor, 9.2, 0.14, 1.7, 0, cy - 0.25, 0.2, 0.04);
    wings.castShadow = true;
    // Turbinas
    const fans = [];
    for (const sx of [-1, 1]) {
      mesh(cylinder(0.42, 0.42, 1.35, 14), '#94a3b8', { pos: [sx * 2.1, cy - 0.55, 0.45], rot: [Math.PI / 2, 0, 0], parent: g });
      const fan = new THREE.Group();
      fan.position.set(sx * 2.1, cy - 0.55, 1.13);
      g.add(fan);
      for (let i = 0; i < 4; i++) {
        bx(fan, '#1e293b', 0.12, 0.68, 0.04, 0, 0, 0, 0.01).rotation.z = (i * Math.PI) / 4;
      }
      fans.push(fan);
    }
    // Trem de pouso
    wheel(g, 0, 0.24, 3.0, 0.24, 0.18);
    wheel(g, -1.1, 0.3, -0.3, 0.3, 0.22);
    wheel(g, 1.1, 0.3, -0.3, 0.3, 0.22);
    g.userData.update = (t) => {
      fans.forEach((f) => (f.rotation.z = t * 18));
    };
    g.userData.update(0);
  },
});

register('navio_carga', {
  category: 'transporte',
  label: 'Navio cargueiro',
  description: 'Navio porta-contêineres com casco vermelho/escuro, ponte de comando e pilhas de contêineres coloridos. update(t).',
  params: {},
  variants: {},
  make(g, p) {
    const ship = new THREE.Group();
    g.add(ship);
    bx(ship, '#991b1b', 3.4, 0.75, 10.6, 0, 0, 0, 0.15);
    bx(ship, '#1e293b', 3.55, 0.75, 10.8, 0, 0.7, 0, 0.12);
    // Ponte de comando na popa (-Z)
    bx(ship, '#f8fafc', 3.0, 2.2, 1.9, 0, 1.45, -3.9, 0.06);
    bx(ship, '#38bdf8', 2.8, 0.36, 0.1, 0, 3.1, -2.92, 0.01);
    cyl(ship, '#ef4444', 0.25, 0.32, 1.1, 0, 3.65, -4.3, 10);
    // Contêineres
    const cols = ['#dc2626', '#2563eb', '#eab308', '#16a34a', '#f97316'];
    let idx = 0;
    for (const z of [-1.8, 0.3, 2.4]) {
      for (const x of [-0.95, 0, 0.95]) {
        const layers = 1 + (idx % 2);
        for (let l = 0; l < layers; l++) {
          bx(ship, cols[(idx + l) % cols.length], 0.85, 0.75, 1.9, x, 1.45 + l * 0.78, z, 0.03);
        }
        idx++;
      }
    }
    g.userData.update = (t) => {
      ship.rotation.z = Math.sin(t * 1.4) * 0.03;
      ship.rotation.x = Math.cos(t * 1.1) * 0.015;
    };
    g.userData.update(0);
  },
});

register('trem_metro', {
  category: 'transporte',
  label: 'Trem / Metrô moderno',
  description: 'Vagão de metrô ou trem-bala com frente aerodinâmica, janelões e pantógrafo elétrico. Rodas giram ao mover.',
  params: { cor: ['#f8fafc', 'cor principal'], faixa: ['#2563eb', 'cor da faixa'] },
  variants: { vermelho: { faixa: '#dc2626' }, azul: { faixa: '#0ea5e9' } },
  make(g, p) {
    bx(g, '#334155', 2.5, 0.32, 10.2, 0, 0.42, 0, 0.04);
    bx(g, p.cor, 2.65, 2.35, 9.6, 0, 0.72, -0.2, 0.24);
    bx(g, p.faixa, 2.68, 0.36, 9.62, 0, 1.28, -0.2, 0.04);
    // Frente inclinada
    bx(g, '#0f172a', 2.3, 1.15, 0.9, 0, 1.35, 4.62, 0.14);
    glowMesh(rbox(0.32, 0.2, 0.06, 0.02), '#fef08a', { pos: [-0.75, 0.92, 5.08], intensity: 1.5, parent: g });
    glowMesh(rbox(0.32, 0.2, 0.06, 0.02), '#fef08a', { pos: [0.75, 0.92, 5.08], intensity: 1.5, parent: g });
    for (const sx of [-1, 1]) {
      bx(g, PAL.glass, 0.05, 0.9, 7.8, sx * 1.33, 1.85, -0.3, 0.01);
      for (const z of [-3.6, -1.6, 1.6, 3.4]) {
        wheel(g, sx * 1.15, 0.34, z, 0.34, 0.22);
      }
    }
    // Pantógrafo no teto
    bx(g, '#64748b', 1.4, 0.12, 1.8, 0, 3.08, -1.5, 0.02);
    bx(g, '#94a3b8', 1.2, 0.55, 0.08, 0, 3.2, -1.5, 0.02);
  },
});

// ==================== NATUREZA, CASA E HISTÓRIA ====================

register('cozinha_fogao', {
  category: 'natureza_historia',
  label: 'Cozinha com fogão e panela',
  description: 'Bancada de cozinha com forno, chamas azuis ligadas, panela fervendo e vapor subindo. update(t).',
  params: {},
  variants: {},
  make(g, p) {
    bx(g, '#f8fafc', 2.8, 0.92, 1.0, 0, 0, 0, 0.04);
    bx(g, '#334155', 2.84, 0.08, 1.04, 0, 0.92, 0, 0.02);
    // Porta do forno
    bx(g, '#1e293b', 0.9, 0.65, 0.06, -0.65, 0.16, 0.51, 0.02);
    // Panela e chama azul
    glowMesh(cylinder(0.24, 0.24, 0.04, 12), '#38bdf8', { pos: [-0.65, 1.02, 0], intensity: 1.8, noShadow: true, parent: g });
    cyl(g, '#cbd5e1', 0.24, 0.22, 0.28, -0.65, 1.04, 0, 14);
    // Torneira
    bx(g, '#94a3b8', 0.7, 0.06, 0.55, 0.65, 0.98, 0, 0.01);
    cyl(g, '#cbd5e1', 0.04, 0.05, 0.36, 0.65, 1.02, -0.25, 8);
    const steam = [];
    for (let i = 0; i < 8; i++) {
      steam.push(glowMesh(ico(1), '#f8fafc', { intensity: 0.2, transparent: true, opacity: 0.65, noShadow: true, parent: g }));
    }
    g.userData.update = (t) => {
      steam.forEach((s, i) => {
        const k = (((t * 0.7 + i / 8) % 1) + 1) % 1;
        s.position.set(-0.65 + Math.sin(t * 3 + i) * 0.09, 1.38 + k * 0.95, Math.cos(i) * 0.08);
        s.scale.setScalar(0.08 + k * 0.14);
        s.material.opacity = (1 - k) * 0.65;
      });
    };
    g.userData.update(0);
  },
});

register('geladeira', {
  category: 'natureza_historia',
  label: 'Geladeira moderna',
  description: 'Geladeira dupla com prateleiras internas visíveis quando "etapa" abre a porta.',
  params: { abertura: [0.35, 'abertura da porta 0..1'], cor: ['#cbd5e1', 'cor externa'] },
  variants: { branca: { cor: '#f8fafc' }, aberta: { abertura: 1 } },
  make(g, p) {
    bx(g, p.cor, 1.15, 2.2, 0.95, 0, 0, -0.05, 0.05);
    bx(g, '#e0f2fe', 0.98, 1.98, 0.15, 0, 0.11, 0.38, 0.02);
    for (const y of [0.55, 1.05, 1.55]) {
      bx(g, '#bae6fd', 0.92, 0.05, 0.3, 0, y, 0.35, 0.01);
      bx(g, '#ef4444', 0.18, 0.24, 0.18, -0.22, y + 0.05, 0.35, 0.03);
      bx(g, '#22c55e', 0.16, 0.28, 0.16, 0.18, y + 0.05, 0.35, 0.03);
    }
    const door = new THREE.Group();
    door.position.set(-0.56, 0.05, 0.44);
    g.add(door);
    bx(door, p.cor, 1.12, 2.1, 0.1, 0.56, 0, 0, 0.04);
    bx(door, '#475569', 0.06, 0.9, 0.06, 1.0, 0.65, 0.08, 0.02);
    const set = (k) => {
      door.rotation.y = -k * 1.65;
    };
    set(p.abertura);
    g.userData.setProgress = set;
  },
});

register('elevador', {
  category: 'natureza_historia',
  label: 'Elevador com poço transparente',
  description: 'Poço de elevador em corte com cabine de vidro, contrapeso e polia; "etapa" (setProgress) sobe e desce a cabine.',
  params: { altura: [6.4, 'altura da torre'], andar: [0.5, 'posição inicial 0..1'] },
  variants: { terreo: { andar: 0 }, topo: { andar: 1 } },
  make(g, p) {
    const H = p.altura;
    bx(g, '#475569', 2.4, 0.2, 2.4, 0, 0, 0, 0.04);
    for (const sx of [-1.0, 1.0]) for (const sz of [-1.0, 1.0]) bx(g, '#64748b', 0.14, H, 0.14, sx, 0.2, sz, 0.02);
    bx(g, '#334155', 2.3, 0.35, 2.3, 0, H + 0.2, 0, 0.04);
    // Polia no topo
    const pulley = mesh(cylinder(0.45, 0.45, 0.22, 16), '#f59e0b', { pos: [0, H + 0.55, 0], rot: [0, 0, Math.PI / 2], parent: g });
    glassBox(g, 1.9, H, 1.9, 0, 0.2, 0, '#e2e8f0', 0.18);
    // Cabine
    const cab = new THREE.Group();
    g.add(cab);
    bx(cab, '#cbd5e1', 1.45, 0.14, 1.45, 0, 0, 0, 0.02);
    bx(cab, '#f59e0b', 1.45, 0.14, 1.45, 0, 1.75, 0, 0.02);
    glassBox(cab, 1.4, 1.65, 1.4, 0, 0.14, 0, '#38bdf8', 0.38);
    // Contrapeso atrás
    const counter = bx(g, '#1e293b', 0.9, 1.1, 0.25, 0, 0.2, -0.78, 0.03);
    const maxY = H - 1.85;
    const set = (k) => {
      cab.position.y = 0.25 + k * maxY;
      counter.position.y = 0.75 + (1 - k) * maxY;
      pulley.rotation.x = k * 8;
    };
    set(p.andar);
    g.userData.setProgress = set;
  },
});

register('piramide', {
  category: 'natureza_historia',
  label: 'Pirâmide egípcia',
  description: 'Pirâmide monumental de arenito dourado com cume brilhante, entrada e dois obeliscos.',
  params: { tamanho: [6.4, 'largura da base'] },
  variants: { grande: { tamanho: 9.0 } },
  make(g, p) {
    const L = p.tamanho;
    const H = L * 0.74;
    const pyr = mesh(cylinder(0.08, L * 0.72, H, 4), '#eab308', {
      pos: [0, H / 2, 0],
      rot: [0, Math.PI / 4, 0],
      parent: g,
    });
    pyr.castShadow = true;
    glowMesh(cylinder(0.01, L * 0.14, H * 0.18, 4), '#fef08a', {
      emissive: '#facc15',
      intensity: 0.45,
      pos: [0, H * 0.92, 0],
      rot: [0, Math.PI / 4, 0],
      parent: g,
    });
    bx(g, '#78350f', 0.9, 1.1, 0.6, 0, 0, L * 0.48, 0.03);
    for (const sx of [-1, 1]) {
      bx(g, '#d97706', 0.36, 1.8, 0.36, sx * (L * 0.32), 0, L * 0.58, 0.02);
    }
  },
});

register('castelo_torre', {
  category: 'natureza_historia',
  label: 'Torre de castelo medieval',
  description: 'Fortaleza de pedra com ameias, portão de madeira, torres laterais e bandeira tremulando. update(t).',
  params: { corBandeira: ['#dc2626', 'cor da bandeira'] },
  variants: { azul: { corBandeira: '#2563eb' } },
  make(g, p) {
    bx(g, '#94a3b8', 3.6, 4.4, 3.6, 0, 0, 0, 0.06);
    bx(g, '#78350f', 1.2, 1.8, 0.25, 0, 0, 1.75, 0.04);
    for (const sx of [-1.8, 1.8]) {
      for (const sz of [-1.8, 1.8]) {
        cyl(g, '#cbd5e1', 0.62, 0.68, 5.2, sx, 0, sz, 10);
        mesh(cylinder(0.02, 0.78, 1.35, 10), p.corBandeira, { pos: [sx, 5.85, sz], parent: g });
      }
    }
    cyl(g, '#475569', 0.05, 0.05, 1.8, 0, 4.4, 0, 8);
    const flag = bx(g, p.corBandeira, 1.15, 0.6, 0.06, 0.58, 5.5, 0, 0.01);
    g.userData.update = (t) => {
      flag.rotation.y = Math.sin(t * 5) * 0.2;
    };
    g.userData.update(0);
  },
});

register('vulcao', {
  category: 'natureza_historia',
  label: 'Vulcão em erupção',
  description: 'Montanha vulcânica com cratera de lava incandescente e rochas sendo ejetadas. update(t).',
  params: { ativo: [true, 'em erupção animada'] },
  variants: { calmo: { ativo: false } },
  make(g, p) {
    mesh(cylinder(1.15, 3.3, 3.8, 12), '#57534e', { pos: [0, 1.9, 0], parent: g });
    glowMesh(cylinder(1.0, 0.75, 0.25, 12), '#f97316', { emissive: '#ef4444', intensity: 1.8, pos: [0, 3.72, 0], parent: g });
    const lavaStream = glowMesh(rbox(0.45, 2.9, 0.25, 0.05), '#f97316', {
      emissive: '#ef4444',
      intensity: 1.4,
      pos: [0, 2.1, 1.55],
      rot: [-0.52, 0, 0],
      parent: g,
    });
    const rocks = [];
    for (let i = 0; i < 10; i++) {
      rocks.push(
        glowMesh(ico(0), i % 2 === 0 ? '#facc15' : '#ea580c', {
          emissive: '#f97316',
          intensity: 1.5,
          noShadow: true,
          scale: 0.24,
          parent: g,
        }),
      );
    }
    g.userData.update = (t) => {
      lavaStream.material.emissiveIntensity = 1.1 + 0.5 * Math.sin(t * 4);
      rocks.forEach((r, i) => {
        r.visible = p.ativo;
        if (!p.ativo) return;
        const s = (((t * 0.85 + i / 10) % 1) + 1) % 1;
        const ang = i * 2.1;
        r.position.set(Math.cos(ang) * s * 1.9, 3.7 + 3.2 * (s - s * s) * 2.2 - s * 1.2, Math.sin(ang) * s * 1.9);
      });
    };
    g.userData.update(0);
  },
});

register('nuvem_chuva', {
  category: 'natureza_historia',
  label: 'Nuvem de chuva e raios',
  description: 'Nuvem flutuante com gotas de chuva caindo e relâmpagos ocasionais. Útil para clima, ciclo da água e computação em nuvem. update(t).',
  params: { altura: [3.6, 'altura da nuvem'], raio: [true, 'mostrar relâmpago'] },
  variants: { tempestade: { raio: true }, leve: { raio: false } },
  make(g, p) {
    const H = p.altura;
    const cloud = new THREE.Group();
    cloud.position.y = H;
    g.add(cloud);
    const lobes = [
      [0, 0.2, 0, 0.95],
      [-0.85, 0, 0.1, 0.72],
      [0.85, 0.05, -0.1, 0.76],
      [-0.4, 0.35, -0.3, 0.65],
      [0.45, 0.3, 0.25, 0.68],
    ];
    lobes.forEach(([x, y, z, r]) => ball(cloud, '#cbd5e1', r, x, y, z, [1.15, 0.85, 1.0], 1));

    const drops = [];
    for (let i = 0; i < 14; i++) {
      drops.push(
        glowMesh(cylinder(0.03, 0.04, 0.26, 6), '#38bdf8', {
          intensity: 0.7,
          noShadow: true,
          parent: g,
        }),
      );
    }
    const bolt = glowMesh(rbox(0.18, 1.4, 0.14, 0.02), '#facc15', {
      emissive: '#fef08a',
      intensity: 2.2,
      noShadow: true,
      pos: [0.1, H - 1.1, 0],
      rot: [0, 0, 0.25],
      parent: g,
    });
    g.userData.update = (t) => {
      cloud.position.y = H + Math.sin(t * 1.5) * 0.12;
      drops.forEach((d, i) => {
        const s = (((t * 1.35 + i / 14) % 1) + 1) % 1;
        d.position.set(((i % 5) - 2) * 0.48, H - 0.3 - s * (H - 0.4), (((i * 3) % 3) - 1) * 0.38);
      });
      bolt.visible = p.raio && Math.sin(t * 3.2) > 0.78;
    };
    g.userData.update(0);
  },
});

// ==================== SEGURANÇA DIGITAL E INTERNET ====================

register('escudo_digital', {
  category: 'tecnologia',
  label: 'Escudo digital 3D',
  description: 'Escudo cibernético azul brilhante com anel de proteção girando; use "etapa" para surgir protegendo dados. update(t) e etapa.',
  params: {
    cor: ['#2563eb', 'cor do escudo'],
    energia: ['#38bdf8', 'cor do brilho digital'],
  },
  variants: { verde: { cor: '#16a34a', energia: '#4ade80' }, alerta: { cor: '#dc2626', energia: '#f87171' } },
  make(g, p) {
    const shieldG = new THREE.Group();
    shieldG.position.y = 1.6;
    g.add(shieldG);
    // Corpo do escudo (placa hexagonal/chamfrada + ponta inferior)
    glowMesh(rbox(1.9, 1.65, 0.24, 0.12), p.cor, {
      emissive: p.cor,
      intensity: 0.45,
      pos: [0, 0.2, 0],
      parent: shieldG,
    });
    glowMesh(cylinder(0.95, 0.1, 1.05, 4), p.cor, {
      emissive: p.cor,
      intensity: 0.45,
      pos: [0, -0.95, 0],
      rot: [Math.PI, Math.PI / 4, 0],
      scale: [1.35, 1, 0.22],
      parent: shieldG,
    });
    // Símbolo de check central brilhante
    glowMesh(rbox(0.22, 0.58, 0.08, 0.02), '#ffffff', {
      emissive: p.energia,
      intensity: 1.8,
      pos: [-0.2, 0.0, 0.15],
      rot: [0, 0, 0.65],
      parent: shieldG,
    });
    glowMesh(rbox(0.22, 0.95, 0.08, 0.02), '#ffffff', {
      emissive: p.energia,
      intensity: 1.8,
      pos: [0.22, 0.15, 0.15],
      rot: [0, 0, -0.65],
      parent: shieldG,
    });
    // Anel orbital de segurança
    const ring = glowMesh(new THREE.TorusGeometry(1.55, 0.055, 6, 32), p.energia, {
      intensity: 1.5,
      transparent: true,
      opacity: 0.72,
      noShadow: true,
      parent: shieldG,
    });
    g.userData.update = (t) => {
      shieldG.position.y = 1.6 + Math.sin(t * 2.1) * 0.12;
      ring.rotation.y = t * 1.4;
      ring.rotation.x = Math.sin(t * 0.9) * 0.35;
    };
    g.userData.setProgress = (k) => {
      const s = Math.max(0.05, k);
      shieldG.scale.setScalar(s);
    };
    g.userData.update(0);
  },
});

register('cadeado_senha', {
  category: 'tecnologia',
  label: 'Cadeado de senha 3D',
  description: 'Cadeado gigante com arco metálico que fecha e muda de vermelho para verde seguro com "etapa" (setProgress 0..1). update(t).',
  params: { fechado: [1, '0 = destrancado/risco, 1 = trancado/seguro'] },
  variants: { aberto: { fechado: 0 }, fechado: { fechado: 1 } },
  make(g, p) {
    bx(g, '#1e293b', 1.8, 0.2, 1.2, 0, 0, 0, 0.04);
    const body = glowMesh(rbox(1.5, 1.35, 0.75, 0.12), '#16a34a', {
      emissive: '#15803d',
      intensity: 0.45,
      pos: [0, 0.88, 0],
      parent: g,
    });
    // Fechadura central
    bx(g, '#0f172a', 0.22, 0.46, 0.1, 0, 0.65, 0.38, 0.03);
    mesh(sphere(0.16), '#0f172a', { pos: [0, 1.0, 0.38], parent: g });
    // Arco metálico que sobe/desce
    const shackle = new THREE.Group();
    g.add(shackle);
    mesh(new THREE.TorusGeometry(0.48, 0.12, 8, 20, Math.PI), '#cbd5e1', {
      pos: [0, 1.78, 0],
      parent: shackle,
    });
    cyl(shackle, '#cbd5e1', 0.12, 0.12, 0.38, -0.48, 1.45, 0, 10);
    cyl(shackle, '#cbd5e1', 0.12, 0.12, 0.38, 0.48, 1.45, 0, 10);
    // Pontos de senha na base
    const dots = [];
    for (let i = 0; i < 4; i++) {
      dots.push(
        glowMesh(sphere(0.08), '#38bdf8', {
          pos: [-0.36 + i * 0.24, 0.35, 0.42],
          intensity: 1.6,
          noShadow: true,
          parent: g,
        }),
      );
    }
    const set = (k) => {
      shackle.position.y = (1 - k) * 0.45;
      shackle.rotation.y = (1 - k) * 0.35;
      const safe = k >= 0.5;
      body.material.color.set(safe ? '#16a34a' : '#dc2626');
      body.material.emissive.set(safe ? '#15803d' : '#b91c1c');
    };
    set(p.fechado);
    g.userData.setProgress = set;
    g.userData.update = (t) => {
      dots.forEach((d, i) => {
        d.material.emissiveIntensity = 0.7 + 1.1 * Math.max(0, Math.sin(t * 6 - i * 0.8));
      });
    };
    g.userData.update(0);
  },
});

register('tela_site', {
  category: 'tecnologia',
  label: 'Tela de site / login 3D',
  description: 'Janela de site com barra de endereço, login e senha (variantes: seguro, falso para golpes/phishing). update(t).',
  params: { falso: [false, 'true = barra vermelha de site falso/golpe; false = site seguro'] },
  variants: { falso: { falso: true }, seguro: { falso: false } },
  make(g, p) {
    bx(g, '#334155', 1.8, 0.16, 0.9, 0, 0, 0, 0.04);
    bx(g, '#0f172a', 3.1, 2.35, 0.18, 0, 0.2, 0, 0.08);
    // Fundo da página
    glowMesh(rbox(2.85, 2.08, 0.04, 0.04), '#f8fafc', {
      emissive: '#e2e8f0',
      intensity: 0.25,
      pos: [0, 1.38, 0.09],
      parent: g,
    });
    // Barra superior (verde seguro ou vermelha alerta)
    const barCol = p.falso ? '#dc2626' : '#16a34a';
    const bar = glowMesh(rbox(2.75, 0.3, 0.05, 0.02), barCol, {
      emissive: barCol,
      intensity: 0.85,
      pos: [0, 2.22, 0.11],
      parent: g,
    });
    // Campos usuário e senha
    bx(g, '#cbd5e1', 1.85, 0.28, 0.05, 0, 1.48, 0.12, 0.02);
    bx(g, '#cbd5e1', 1.85, 0.28, 0.05, 0, 1.05, 0.12, 0.02);
    const btn = glowMesh(rbox(1.15, 0.3, 0.06, 0.03), p.falso ? '#ef4444' : '#2563eb', {
      intensity: 0.9,
      pos: [0, 0.62, 0.12],
      parent: g,
    });
    g.userData.update = (t) => {
      if (p.falso) {
        bar.material.emissiveIntensity = 0.7 + 1.2 * Math.abs(Math.sin(t * 7));
        btn.material.emissiveIntensity = 0.6 + 1.1 * Math.abs(Math.sin(t * 7));
      }
    };
    g.userData.update(0);
  },
});

