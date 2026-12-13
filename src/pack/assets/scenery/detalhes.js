// Detalhes e objetos 3D variados: segurança digital, finanças, prêmios, justiça, educação, mobiliário, câmera/som e veículos extras.

import * as THREE from 'three';
import { register, PAL, bx, cyl, ball, wheel, mesh, rbox, sphere, cylinder, ico } from './kit.js';

const DEG = Math.PI / 180;

function glow(geo, color, opts = {}) {
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color,
      emissive: opts.emissive || color,
      emissiveIntensity: opts.intensity ?? 0.95,
      roughness: opts.roughness ?? 0.3,
      metalness: opts.metalness ?? 0.15,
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

// ==================== DIGITAL, FINANÇAS E SEGURANÇA ====================

register('cartao_banco', {
  category: 'tecnologia',
  label: 'Cartão de banco 3D',
  description: 'Cartão de crédito/débito gigante flutuante com chip dourado, tarja e números em relevo. Ótimo para finanças, compras e proteção de dados. update(t).',
  params: {
    cor: ['#1d4ed8', 'cor principal do cartão'],
    dourado: [false, 'versão black/gold'],
  },
  variants: {
    black: { cor: '#0f172a', dourado: true },
    alerta: { cor: '#dc2626', dourado: false },
    verde: { cor: '#16a34a', dourado: false },
  },
  make(g, p) {
    cyl(g, '#334155', 0.9, 1.05, 0.12, 0, 0, 0, 16);
    const card = new THREE.Group();
    card.position.set(0, 1.45, 0);
    g.add(card);

    bx(card, p.cor, 2.6, 1.62, 0.12, 0, -0.81, 0, 0.08);
    // chip dourado
    bx(card, '#facc15', 0.42, 0.34, 0.04, -0.78, -0.1, 0.06, 0.03);
    bx(card, '#ca8a04', 0.24, 0.03, 0.05, -0.78, 0.05, 0.065, 0.01);
    // logo / bandeira
    glow(sphere(0.16), p.dourado ? '#facc15' : '#ef4444', { pos: [0.76, 0.45, 0.07], scale: [1, 1, 0.35], parent: card });
    glow(sphere(0.16), '#f59e0b', { pos: [0.96, 0.45, 0.08], scale: [1, 1, 0.35], parent: card });
    // blocos de numero
    for (let i = 0; i < 4; i++) {
      bx(card, p.dourado ? '#fde047' : '#e2e8f0', 0.42, 0.1, 0.04, -0.75 + i * 0.52, -0.42, 0.06, 0.01);
    }
    bx(card, '#e2e8f0', 1.1, 0.1, 0.04, -0.45, -0.64, 0.06, 0.01);
    // tarja magnetica traseira
    bx(card, '#020617', 2.52, 0.28, 0.04, 0, 0.28, -0.06, 0.01);

    g.userData.update = (t) => {
      card.position.y = 1.45 + Math.sin(t * 2.1) * 0.12;
      card.rotation.y = Math.sin(t * 1.1) * 0.28;
    };
    g.userData.update(0);
  },
});

register('mensagem_alerta', {
  category: 'tecnologia',
  label: 'Mensagem / notificação 3D',
  description: 'Balão flutuante de SMS/WhatsApp/notificação com linhas de texto e selo de perigo, prêmio ou seguro. Variantes: perigo, premio, seguro. update(t).',
  params: {
    tipo: ['perigo', "'perigo' | 'premio' | 'seguro'"],
  },
  variants: {
    perigo: { tipo: 'perigo' },
    premio: { tipo: 'premio' },
    seguro: { tipo: 'seguro' },
  },
  make(g, p) {
    const corBorda = p.tipo === 'seguro' ? '#16a34a' : p.tipo === 'premio' ? '#f59e0b' : '#dc2626';
    const corFundo = p.tipo === 'seguro' ? '#ecfdf5' : p.tipo === 'premio' ? '#fffbeb' : '#fef2f2';

    const flutuante = new THREE.Group();
    flutuante.position.set(0, 1.5, 0);
    g.add(flutuante);

    bx(flutuante, corBorda, 2.7, 1.65, 0.22, 0, -0.82, 0, 0.12);
    bx(flutuante, corFundo, 2.48, 1.42, 0.25, 0, -0.71, 0.01, 0.08);
    // pontinha do balao
    const ponta = mesh(rbox(0.45, 0.45, 0.22, 0.04), corBorda, { pos: [-0.8, -0.88, 0], rot: [0, 0, Math.PI / 4], parent: flutuante });
    ponta.castShadow = true;

    // icone lateral
    glow(cylinder(0.28, 0.28, 0.08, 16), corBorda, {
      pos: [-0.78, 0.05, 0.14],
      rot: [Math.PI / 2, 0, 0],
      intensity: 0.9,
      parent: flutuante,
    });
    if (p.tipo === 'perigo') {
      bx(flutuante, '#ffffff', 0.09, 0.24, 0.06, -0.78, 0.02, 0.18, 0.02);
      bx(flutuante, '#ffffff', 0.09, 0.09, 0.06, -0.78, -0.14, 0.18, 0.02);
    } else if (p.tipo === 'seguro') {
      bx(flutuante, '#ffffff', 0.26, 0.09, 0.06, -0.74, 0.0, 0.18, 0.02).rotation.z = 0.65;
    } else {
      glow(sphere(0.13), '#ffffff', { pos: [-0.78, 0.05, 0.18], intensity: 1.0, parent: flutuante });
    }

    // linhas da mensagem e link falso
    bx(flutuante, '#334155', 1.25, 0.14, 0.05, 0.28, 0.22, 0.14, 0.02);
    bx(flutuante, '#64748b', 1.1, 0.12, 0.05, 0.2, -0.02, 0.14, 0.02);
    glow(rbox(1.2, 0.18, 0.06, 0.04), corBorda, { pos: [0.26, -0.26, 0.14], intensity: 0.85, parent: flutuante });

    g.userData.update = (t) => {
      flutuante.position.y = 1.5 + Math.sin(t * 3.0) * 0.1;
      const s = 1 + 0.04 * Math.sin(t * 5.0);
      flutuante.scale.setScalar(s);
    };
    g.userData.update(0);
  },
});

register('chave_ouro', {
  category: 'tecnologia',
  label: 'Chave digital / senha',
  description: 'Chave metálica dourada ou azul flutuante representando senhas, tokens, acesso ou segurança digital. update(t).',
  params: {
    cor: ['#eab308', 'cor da chave'],
  },
  variants: {
    azul: { cor: '#38bdf8' },
    prata: { cor: '#cbd5e1' },
  },
  make(g, p) {
    cyl(g, '#1e293b', 0.75, 0.85, 0.12, 0, 0, 0, 14);
    const key = new THREE.Group();
    key.position.set(0, 1.35, 0);
    g.add(key);

    mesh(new THREE.TorusGeometry(0.42, 0.11, 10, 20), p.cor, { pos: [-0.85, 0, 0], parent: key });
    bx(key, p.cor, 1.45, 0.18, 0.12, 0.25, -0.09, 0, 0.04);
    bx(key, p.cor, 0.18, 0.34, 0.1, 0.65, -0.38, 0, 0.02);
    bx(key, p.cor, 0.16, 0.24, 0.1, 0.9, -0.28, 0, 0.02);

    g.userData.update = (t) => {
      key.position.y = 1.35 + Math.sin(t * 2.4) * 0.12;
      key.rotation.y = t * 1.1;
    };
    g.userData.update(0);
  },
});

register('malware_bug', {
  category: 'tecnologia',
  label: 'Vírus / ameaça digital',
  description: 'Representação visual amigável de ameaça digital / vírus / bug cibernético para vídeos educativos de segurança. update(t).',
  params: {
    cor: ['#dc2626', 'cor da carapaça'],
  },
  variants: { roxo: { cor: '#9333ea' } },
  make(g, p) {
    const corpo = new THREE.Group();
    corpo.position.set(0, 0.65, 0);
    g.add(corpo);

    mesh(sphere(0.65), '#1e293b', { scale: [1.1, 0.78, 1.35], parent: corpo });
    mesh(sphere(0.6), p.cor, { pos: [0, 0.14, -0.05], scale: [1.05, 0.65, 1.25], parent: corpo });
    // olhos brilhantes
    for (const sx of [-1, 1]) {
      glow(sphere(0.13), '#fde047', { pos: [sx * 0.25, 0.16, 0.72], intensity: 1.4, parent: corpo });
    }
    // antenas e 6 patas
    for (const sx of [-1, 1]) {
      bx(corpo, '#0f172a', 0.08, 0.45, 0.08, sx * 0.22, 0.35, 0.65, 0.02).rotation.z = -sx * 0.35;
      for (const z of [-0.45, 0, 0.45]) {
        const leg = bx(corpo, '#334155', 0.55, 0.09, 0.09, sx * 0.78, -0.18, z, 0.02);
        leg.rotation.z = -sx * 0.45;
      }
    }
    g.userData.update = (t) => {
      corpo.position.y = 0.65 + Math.abs(Math.sin(t * 5.0)) * 0.14;
      corpo.rotation.y = Math.sin(t * 2.2) * 0.22;
    };
    g.userData.update(0);
  },
});

register('lupa_busca', {
  category: 'tecnologia',
  label: 'Lupa de verificação',
  description: 'Lupa 3D com aro metálico e lente azul transparente que se move examinando detalhes, verificação ou investigação. update(t).',
  params: { cor: ['#334155', 'cor do aro e cabo'] },
  make(g, p) {
    const lupa = new THREE.Group();
    lupa.position.set(0, 1.65, 0);
    g.add(lupa);

    mesh(new THREE.TorusGeometry(0.78, 0.11, 12, 26), '#cbd5e1', { parent: lupa });
    glow(cylinder(0.72, 0.72, 0.06, 22), '#7dd3fc', {
      rot: [Math.PI / 2, 0, 0],
      transparent: true,
      opacity: 0.38,
      noShadow: true,
      intensity: 0.3,
      parent: lupa,
    });
    bx(lupa, p.cor, 0.2, 1.35, 0.2, 0.65, -1.65, 0, 0.06).rotation.z = 0.48;

    g.userData.update = (t) => {
      lupa.position.x = Math.sin(t * 1.6) * 0.35;
      lupa.position.y = 1.65 + Math.cos(t * 2.2) * 0.14;
      lupa.rotation.z = Math.sin(t * 1.6) * 0.12;
    };
    g.userData.update(0);
  },
});

register('camera_seguranca', {
  category: 'tecnologia',
  label: 'Câmera de segurança',
  description: 'Câmera CFTV em poste fazendo varredura contínua com LED de gravação aceso. update(t).',
  params: { cor: ['#f8fafc', 'cor do corpo'] },
  make(g, p) {
    cyl(g, '#475569', 0.45, 0.55, 0.15, 0, 0, 0, 12);
    cyl(g, '#64748b', 0.11, 0.14, 2.4, 0, 0.15, -0.35, 10);
    const cab = new THREE.Group();
    cab.position.set(0, 2.55, -0.2);
    g.add(cab);
    bx(cab, p.cor, 0.55, 0.48, 1.1, 0, -0.2, 0.4, 0.08);
    bx(cab, '#1e293b', 0.46, 0.4, 0.14, 0, -0.16, 0.98, 0.04);
    mesh(cylinder(0.16, 0.16, 0.18, 14), '#020617', { pos: [0, 0.04, 1.05], rot: [Math.PI / 2, 0, 0], parent: cab });
    const led = glow(sphere(0.055), '#ef4444', { pos: [0.18, 0.18, 0.98], intensity: 1.5, parent: cab });
    g.userData.update = (t) => {
      cab.rotation.y = Math.sin(t * 1.2) * 0.65;
      led.visible = Math.floor(t * 2.5) % 2 === 0;
    };
    g.userData.update(0);
  },
});

register('chip_processador', {
  category: 'tecnologia',
  label: 'Microchip / CPU',
  description: 'Processador eletrônico com pinos dourados, base de placa e núcleo brilhante pulsando. Ótimo para IA, tecnologia e eletrônica. update(t).',
  params: { cor: ['#0284c7', 'cor da energia'] },
  variants: { roxo: { cor: '#9333ea' }, verde: { cor: '#22c55e' } },
  make(g, p) {
    bx(g, '#14532d', 3.0, 0.18, 3.0, 0, 0, 0, 0.04);
    bx(g, '#0f172a', 1.9, 0.3, 1.9, 0, 0.18, 0, 0.05);
    const core = glow(rbox(0.95, 0.16, 0.95, 0.04), p.cor, { pos: [0, 0.5, 0], intensity: 1.15, parent: g });
    for (let i = -3; i <= 3; i++) {
      for (const s of [-1, 1]) {
        bx(g, '#facc15', 0.09, 0.08, 0.38, i * 0.24, 0.22, s * 1.12, 0.01);
        bx(g, '#facc15', 0.38, 0.08, 0.09, s * 1.12, 0.22, i * 0.24, 0.01);
      }
    }
    g.userData.update = (t) => {
      core.material.emissiveIntensity = 0.8 + 0.55 * Math.sin(t * 4);
    };
    g.userData.update(0);
  },
});

register('qr_code_3d', {
  category: 'tecnologia',
  label: 'QR Code 3D',
  description: 'Placa com padrão QR Code em relevo e feixe de leitura luminoso varrendo de cima a baixo. update(t).',
  params: { cor: ['#0ea5e9', 'cor do feixe scanner'] },
  make(g, p) {
    bx(g, '#334155', 1.8, 0.16, 0.8, 0, 0, 0, 0.04);
    bx(g, '#f8fafc', 2.2, 2.2, 0.18, 0, 0.16, 0, 0.06);
    const blocos = [
      [-0.65, 0.65, 0.5], [0.65, 0.65, 0.5], [-0.65, -0.65, 0.5],
      [0.05, 0.55, 0.22], [-0.15, 0.15, 0.26], [0.4, 0.05, 0.24],
      [0.1, -0.35, 0.26], [0.65, -0.55, 0.3], [-0.05, -0.7, 0.22],
    ];
    for (const [x, y, s] of blocos) {
      bx(g, '#0f172a', s, s, 0.08, x, 1.26 + y - s / 2, 0.1, 0.01);
    }
    const laser = glow(rbox(2.3, 0.06, 0.28, 0.02), p.cor, { pos: [0, 1.26, 0.12], intensity: 1.5, parent: g });
    g.userData.update = (t) => {
      laser.position.y = 1.26 + Math.sin(t * 2.6) * 0.9;
    };
    g.userData.update(0);
  },
});

register('drone', {
  category: 'tecnologia',
  label: 'Drone quadricóptero',
  description: 'Drone voador com 4 hélices girando rápido, câmera estabilizada e LEDs de navegação. update(t).',
  params: { cor: ['#f8fafc', 'cor do corpo'] },
  variants: { preto: { cor: '#1e293b' } },
  make(g, p) {
    const corpo = new THREE.Group();
    corpo.position.set(0, 1.7, 0);
    g.add(corpo);

    bx(corpo, p.cor, 0.9, 0.3, 1.1, 0, -0.15, 0, 0.08);
    mesh(sphere(0.18), '#0f172a', { pos: [0, -0.25, 0.42], parent: corpo });
    glow(sphere(0.06), '#38bdf8', { pos: [0, -0.25, 0.57], intensity: 1.4, parent: corpo });

    const rotors = [];
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const arm = bx(corpo, '#475569', 1.15, 0.1, 0.12, sx * 0.55, -0.02, sz * 0.55, 0.03);
        arm.rotation.y = (sx * sz < 0 ? 1 : -1) * 0.72;
        cyl(corpo, '#1e293b', 0.12, 0.12, 0.18, sx * 0.95, 0.04, sz * 0.95, 10);
        const r = new THREE.Group();
        r.position.set(sx * 0.95, 0.24, sz * 0.95);
        corpo.add(r);
        bx(r, '#020617', 0.95, 0.02, 0.1, 0, -0.01, 0, 0.005);
        rotors.push(r);
      }
    }
    g.userData.update = (t) => {
      corpo.position.y = 1.7 + Math.sin(t * 2.8) * 0.14;
      rotors.forEach((r, idx) => { r.rotation.y = (idx % 2 === 0 ? 1 : -1) * t * 18; });
    };
    g.userData.update(0);
  },
});

// ==================== PRÊMIOS, JUSTIÇA, EDUCAÇÃO E COMÉRCIO ====================

register('presente_caixa', {
  category: 'objetos',
  label: 'Caixa de prêmio / presente',
  description: 'Caixa de presente/prêmio colorida com laço dourado e tampa animável com "etapa" (setProgress 0..1 abre a tampa revelando brilho).',
  params: {
    cor: ['#e11d48', 'cor da caixa'],
    laco: ['#facc15', 'cor da fita e laço'],
    aberto: [0, 'abertura inicial 0..1'],
  },
  variants: {
    aberto: { aberto: 1 },
    dourado: { cor: '#2563eb', laco: '#fde047' },
  },
  make(g, p) {
    bx(g, p.cor, 1.5, 1.15, 1.5, 0, 0, 0, 0.06);
    bx(g, p.laco, 0.26, 1.16, 1.54, 0, 0, 0, 0.02);
    bx(g, p.laco, 1.54, 1.16, 0.26, 0, 0, 0, 0.02);

    const brilho = glow(sphere(0.45), '#fde047', { pos: [0, 1.1, 0], intensity: 1.5, parent: g });

    const tampaPivot = new THREE.Group();
    tampaPivot.position.set(0, 1.15, -0.78);
    g.add(tampaPivot);
    bx(tampaPivot, p.cor, 1.64, 0.28, 1.64, 0, 0, 0.78, 0.06);
    bx(tampaPivot, p.laco, 0.28, 0.3, 1.66, 0, 0, 0.78, 0.02);
    bx(tampaPivot, p.laco, 1.66, 0.3, 0.28, 0, 0, 0.78, 0.02);
    mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 14), p.laco, { pos: [-0.2, 0.38, 0.78], rot: [0, 0, 0.4], parent: tampaPivot });
    mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 14), p.laco, { pos: [0.2, 0.38, 0.78], rot: [0, 0, -0.4], parent: tampaPivot });

    const set = (k) => {
      tampaPivot.rotation.x = -k * 1.15;
      brilho.visible = k > 0.1;
      brilho.scale.setScalar(0.5 + k * 0.7);
    };
    set(p.aberto);
    g.userData.setProgress = set;
  },
});

register('trofeu', {
  category: 'objetos',
  label: 'Troféu dourado',
  description: 'Troféu de campeonato/conquista com pedestal, duas alças e cálice dourado giratório. update(t).',
  params: { cor: ['#eab308', 'cor do metal'] },
  make(g, p) {
    bx(g, '#1e293b', 1.3, 0.55, 1.3, 0, 0, 0, 0.05);
    bx(g, '#eab308', 0.8, 0.22, 0.08, 0, 0.16, 0.65, 0.02);
    const taca = new THREE.Group();
    taca.position.set(0, 0.55, 0);
    g.add(taca);

    cyl(taca, p.cor, 0.16, 0.36, 0.55, 0, 0, 0, 14);
    cyl(taca, p.cor, 0.65, 0.32, 0.95, 0, 0.55, 0, 16);
    for (const sx of [-1, 1]) {
      mesh(new THREE.TorusGeometry(0.32, 0.075, 8, 14), p.cor, { pos: [sx * 0.62, 1.05, 0], parent: taca });
    }
    glow(ico(0), '#fef08a', { pos: [0, 1.85, 0], scale: 0.24, intensity: 1.2, parent: taca });

    g.userData.update = (t) => {
      taca.rotation.y = Math.sin(t * 1.4) * 0.45;
    };
    g.userData.update(0);
  },
});

register('placa_alerta_3d', {
  category: 'objetos',
  label: 'Totem de alerta 3D',
  description: 'Totem / placa de alerta luminosa com triângulo de perigo e giroflex no topo piscando. Ideal para golpes, perigos e avisos. update(t).',
  params: { cor: ['#ef4444', 'cor de destaque'] },
  variants: { amarelo: { cor: '#eab308' } },
  make(g, p) {
    cyl(g, '#334155', 0.75, 0.85, 0.18, 0, 0, 0, 12);
    cyl(g, '#64748b', 0.12, 0.14, 1.65, 0, 0.18, 0, 10);
    bx(g, '#1e293b', 1.65, 1.45, 0.2, 0, 1.65, 0, 0.08);
    glow(rbox(1.42, 1.22, 0.23, 0.06), p.cor, { pos: [0, 2.38, 0], intensity: 0.75, parent: g });
    bx(g, '#ffffff', 0.18, 0.58, 0.08, 0, 2.28, 0.13, 0.03);
    bx(g, '#ffffff', 0.18, 0.18, 0.08, 0, 2.0, 0.13, 0.03);
    const sirene = glow(cylinder(0.16, 0.2, 0.26, 12), p.cor, { pos: [0, 3.22, 0], intensity: 1.5, parent: g });
    g.userData.update = (t) => {
      sirene.material.emissiveIntensity = 0.6 + 1.2 * Math.abs(Math.sin(t * 6));
    };
    g.userData.update(0);
  },
});

register('balanca_justica', {
  category: 'natureza_historia',
  label: 'Balança da justiça / comparação',
  description: 'Balança clássica dourada com dois pratos suspensos que oscilam suavemente. Ótima para leis, direitos, prós e contras. update(t).',
  params: { cor: ['#d97706', 'cor do metal'] },
  make(g, p) {
    cyl(g, '#451a03', 0.85, 1.0, 0.22, 0, 0, 0, 14);
    cyl(g, p.cor, 0.12, 0.18, 2.5, 0, 0.22, 0, 10);
    const travessa = new THREE.Group();
    travessa.position.set(0, 2.65, 0);
    g.add(travessa);
    bx(travessa, p.cor, 2.7, 0.12, 0.12, 0, -0.06, 0, 0.03);
    const pratos = [];
    for (const sx of [-1, 1]) {
      const pr = new THREE.Group();
      pr.position.set(sx * 1.2, 0, 0);
      travessa.add(pr);
      cyl(pr, '#fbbf24', 0.025, 0.025, 0.95, 0, -0.95, 0, 6);
      cyl(pr, p.cor, 0.55, 0.42, 0.12, 0, -1.05, 0, 14);
      pratos.push(pr);
    }
    g.userData.update = (t) => {
      const ang = Math.sin(t * 1.8) * 0.14;
      travessa.rotation.z = ang;
      pratos.forEach((pr) => { pr.rotation.z = -ang; });
    };
    g.userData.update(0);
  },
});

register('carrinho_compras', {
  category: 'objetos',
  label: 'Carrinho de compras',
  description: 'Carrinho de supermercado / e-commerce com caixas dentro e rodas que giram ao mover.',
  params: { cor: ['#2563eb', 'cor da alça e detalhes'] },
  variants: { vermelho: { cor: '#dc2626' } },
  make(g, p) {
    for (const sx of [-0.55, 0.55]) {
      for (const sz of [-0.65, 0.65]) wheel(g, sx, 0.18, sz, 0.18, 0.1);
    }
    bx(g, '#94a3b8', 1.2, 0.1, 1.5, 0, 0.35, 0, 0.02);
    bx(g, '#cbd5e1', 1.15, 0.85, 1.4, 0, 0.65, 0.05, 0.05);
    // caixas dentro
    bx(g, '#f59e0b', 0.45, 0.45, 0.45, -0.24, 1.15, 0.2, 0.03);
    bx(g, '#10b981', 0.42, 0.52, 0.42, 0.25, 1.15, -0.15, 0.03);
    // alca
    bx(g, p.cor, 1.22, 0.12, 0.12, 0, 1.55, -0.78, 0.03);
    for (const sx of [-0.55, 0.55]) bx(g, '#64748b', 0.08, 0.9, 0.08, sx, 0.7, -0.74, 0.02);
  },
});

register('lousa_quadro', {
  category: 'natureza_historia',
  label: 'Quadro / lousa escolar',
  description: 'Lousa verde ou branca em cavalete de madeira com gráfico desenhado, giz e apagador. Ideal para explicações didáticas.',
  params: { branca: [false, 'true para quadro branco'] },
  variants: { branca: { branca: true } },
  make(g, p) {
    for (const sx of [-0.95, 0.95]) {
      bx(g, '#92400e', 0.14, 2.75, 0.14, sx, 0, 0.15, 0.02).rotation.x = -0.08;
      bx(g, '#78350f', 0.14, 2.65, 0.14, sx, 0, -0.35, 0.02).rotation.x = 0.22;
    }
    bx(g, '#a16207', 2.75, 1.65, 0.14, 0, 1.1, 0, 0.04);
    bx(g, p.branca ? '#f8fafc' : '#14532d', 2.52, 1.42, 0.16, 0, 1.22, 0.01, 0.02);
    // grafico/desenho na lousa
    bx(g, p.branca ? '#2563eb' : '#fde047', 0.22, 0.45, 0.03, -0.65, 1.55, 0.1, 0.01);
    bx(g, p.branca ? '#16a34a' : '#38bdf8', 0.22, 0.72, 0.03, -0.3, 1.55, 0.1, 0.01);
    bx(g, p.branca ? '#dc2626' : '#f472b6', 0.22, 0.95, 0.03, 0.05, 1.55, 0.1, 0.01);
    bx(g, '#ffffff', 0.75, 0.08, 0.03, 0.65, 2.05, 0.1, 0.01);
    bx(g, '#ffffff', 0.55, 0.08, 0.03, 0.55, 1.85, 0.1, 0.01);
    // apagador na bandeja
    bx(g, '#f59e0b', 0.26, 0.09, 0.12, -0.6, 1.12, 0.14, 0.01);
  },
});

register('livro_aberto', {
  category: 'natureza_historia',
  label: 'Livro gigante aberto',
  description: 'Livro aberto em suporte com páginas cremes e brilho sutil de conhecimento. update(t).',
  params: { capa: ['#b91c1c', 'cor da capa'] },
  variants: { azul: { capa: '#1d4ed8' } },
  make(g, p) {
    cyl(g, '#475569', 0.7, 0.85, 0.15, 0, 0, 0, 12);
    const bk = new THREE.Group();
    bk.position.set(0, 1.05, 0);
    bk.rotation.x = 0.35;
    g.add(bk);

    bx(bk, p.capa, 2.5, 0.12, 1.75, 0, -0.06, 0, 0.03);
    for (const sx of [-1, 1]) {
      const pag = bx(bk, '#fefce8', 1.12, 0.16, 1.56, sx * 0.6, 0.04, 0, 0.03);
      pag.rotation.z = -sx * 0.14;
      for (let i = 0; i < 4; i++) {
        bx(bk, '#94a3b8', 0.8, 0.02, 0.08, sx * 0.6, 0.2, -0.45 + i * 0.28, 0.01);
      }
    }
    g.userData.update = (t) => {
      bk.position.y = 1.05 + Math.sin(t * 2.0) * 0.08;
    };
    g.userData.update(0);
  },
});

register('camera_foto', {
  category: 'tecnologia',
  label: 'Câmera de vídeo / foto',
  description: 'Câmera de cinema/foto em tripé com lente telescópica e flash piscando. update(t).',
  params: { cor: ['#1e293b', 'cor do corpo'] },
  make(g, p) {
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const leg = bx(g, '#475569', 0.1, 1.55, 0.1, Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35, 0.02);
      leg.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22);
    }
    bx(g, p.cor, 1.15, 0.78, 0.75, 0, 1.45, 0, 0.08);
    mesh(cylinder(0.32, 0.34, 0.55, 16), '#334155', { pos: [0, 1.82, 0.55], rot: [Math.PI / 2, 0, 0], parent: g });
    glow(cylinder(0.24, 0.24, 0.06, 16), '#38bdf8', { pos: [0, 1.82, 0.84], rot: [Math.PI / 2, 0, 0], intensity: 0.7, parent: g });
    const rec = glow(sphere(0.06), '#ef4444', { pos: [0.42, 2.08, 0.39], intensity: 1.5, parent: g });
    g.userData.update = (t) => {
      rec.visible = Math.floor(t * 2.2) % 2 === 0;
    };
    g.userData.update(0);
  },
});

register('caixa_som', {
  category: 'objetos',
  label: 'Caixa de som / áudio',
  description: 'Caixa de som de estúdio com alto-falantes pulsando no ritmo e anel luminoso. update(t).',
  params: { cor: ['#0ea5e9', 'cor do LED'] },
  make(g, p) {
    bx(g, '#1e293b', 1.45, 2.25, 1.1, 0, 0, 0, 0.1);
    const ring = glow(new THREE.TorusGeometry(0.45, 0.05, 8, 22), p.cor, { pos: [0, 0.82, 0.56], intensity: 1.2, parent: g });
    const cone = mesh(cylinder(0.42, 0.25, 0.14, 16), '#020617', { pos: [0, 0.82, 0.52], rot: [Math.PI / 2, 0, 0], parent: g });
    mesh(cylinder(0.24, 0.16, 0.12, 14), '#334155', { pos: [0, 1.72, 0.52], rot: [Math.PI / 2, 0, 0], parent: g });
    g.userData.update = (t) => {
      const s = 1 + 0.12 * Math.abs(Math.sin(t * 7.5));
      cone.scale.set(s, 1, s);
      ring.scale.setScalar(0.96 + 0.08 * Math.abs(Math.sin(t * 7.5)));
    };
    g.userData.update(0);
  },
});

// ==================== MOBILIÁRIO E INTERIORES ====================

register('mesa_escritorio', {
  category: 'mobiliario',
  label: 'Mesa de escritório',
  description: 'Escrivaninha moderna com cadeira giratória, luminária acesa e caderno/porta-lápis. Deixa cenas internas muito mais ricas.',
  params: { madeira: ['#b45309', 'cor do tampo'] },
  variants: { clara: { madeira: '#d9b382' }, escura: { madeira: '#334155' } },
  make(g, p) {
    bx(g, p.madeira, 2.8, 0.12, 1.4, 0, 0.95, 0, 0.03);
    for (const sx of [-1.25, 1.25]) {
      for (const sz of [-0.55, 0.55]) bx(g, '#1e293b', 0.1, 0.95, 0.1, sx, 0, sz, 0.02);
    }
    // luminaria
    cyl(g, '#334155', 0.18, 0.22, 0.06, -0.95, 1.07, -0.35, 10);
    bx(g, '#475569', 0.06, 0.55, 0.06, -0.95, 1.1, -0.35, 0.01);
    glow(cylinder(0.18, 0.26, 0.22, 12), '#fef08a', { pos: [-0.82, 1.65, -0.28], intensity: 1.0, parent: g });
    // caderno e caneta
    bx(g, '#2563eb', 0.45, 0.05, 0.6, 0.2, 1.07, 0.1, 0.01);
    cyl(g, '#ef4444', 0.09, 0.09, 0.22, 0.95, 1.07, -0.3, 10);
    // cadeira
    cyl(g, '#334155', 0.35, 0.38, 0.06, 0, 0.04, 1.0, 10);
    cyl(g, '#475569', 0.07, 0.07, 0.46, 0, 0.08, 1.0, 8);
    bx(g, '#1e293b', 0.68, 0.1, 0.62, 0, 0.54, 1.0, 0.04);
    bx(g, '#1e293b', 0.64, 0.72, 0.1, 0, 0.62, 1.32, 0.04);
  },
});

register('sofa_sala', {
  category: 'mobiliario',
  label: 'Sofá de sala',
  description: 'Sofá moderno de 3 lugares com almofadas coloridas e mesinha de centro.',
  params: { cor: ['#475569', 'cor do estofado'] },
  variants: { bege: { cor: '#d6c3a5' }, azul: { cor: '#2563eb' } },
  make(g, p) {
    bx(g, p.cor, 3.2, 0.55, 1.3, 0, 0.12, -0.2, 0.1);
    bx(g, p.cor, 3.2, 0.85, 0.35, 0, 0.55, -0.68, 0.1);
    for (const sx of [-1.45, 1.45]) bx(g, p.cor, 0.32, 0.8, 1.32, sx, 0.12, -0.2, 0.08);
    bx(g, '#f59e0b', 0.48, 0.42, 0.22, -0.95, 0.66, -0.38, 0.06);
    bx(g, '#38bdf8', 0.48, 0.42, 0.22, 0.95, 0.66, -0.38, 0.06);
    // mesinha de centro
    bx(g, '#a16207', 1.6, 0.09, 0.9, 0, 0.45, 1.25, 0.03);
    for (const sx of [-0.68, 0.68]) for (const sz of [0.9, 1.6]) bx(g, '#1e293b', 0.08, 0.45, 0.08, sx, 0, sz, 0.01);
  },
});

register('tv_tela', {
  category: 'mobiliario',
  label: 'Smart TV em rack',
  description: 'Rack de sala com Smart TV widescreen e conteúdo luminoso animado na tela. update(t).',
  params: { corTela: ['#0ea5e9', 'cor da tela'] },
  make(g, p) {
    bx(g, '#a16207', 3.4, 0.65, 0.85, 0, 0, 0, 0.04);
    bx(g, '#0f172a', 0.22, 0.35, 0.22, 0, 0.65, -0.05, 0.02);
    bx(g, '#020617', 2.95, 1.68, 0.12, 0, 0.95, 0, 0.04);
    const tela = glow(rbox(2.74, 1.48, 0.05, 0.02), p.corTela, { pos: [0, 1.79, 0.06], intensity: 0.9, parent: g });
    const barra = glow(rbox(1.1, 0.28, 0.05, 0.03), '#facc15', { pos: [0, 1.65, 0.08], intensity: 1.1, parent: g });
    g.userData.update = (t) => {
      barra.position.x = Math.sin(t * 1.5) * 0.65;
      tela.material.emissiveIntensity = 0.75 + 0.25 * Math.sin(t * 3.0);
    };
    g.userData.update(0);
  },
});

register('cama_quarto', {
  category: 'mobiliario',
  label: 'Cama de quarto',
  description: 'Cama confortável com cabeceira de madeira, travesseiros e edredom.',
  params: { edredom: ['#3b82f6', 'cor do edredom'] },
  variants: { rosa: { edredom: '#ec4899' }, cinza: { edredom: '#64748b' } },
  make(g, p) {
    bx(g, '#78350f', 2.2, 0.42, 3.0, 0, 0.12, 0, 0.04);
    bx(g, '#78350f', 2.25, 1.35, 0.18, 0, 0.12, -1.42, 0.05);
    bx(g, '#f8fafc', 2.02, 0.34, 2.78, 0, 0.48, 0.04, 0.08);
    bx(g, p.edredom, 2.06, 0.26, 1.95, 0, 0.62, 0.46, 0.08);
    for (const sx of [-0.52, 0.52]) bx(g, '#ffffff', 0.75, 0.2, 0.48, sx, 0.78, -1.05, 0.08);
  },
});

register('relogio_parede', {
  category: 'mobiliario',
  label: 'Relógio 3D animado',
  description: 'Relógio grande com ponteiros girando em tempo real para representar tempo, prazos e espera. update(t).',
  params: { cor: ['#dc2626', 'cor do aro'] },
  variants: { azul: { cor: '#2563eb' } },
  make(g, p) {
    cyl(g, '#334155', 0.7, 0.85, 0.14, 0, 0, 0, 12);
    cyl(g, '#475569', 0.12, 0.14, 0.8, 0, 0.14, 0, 10);
    const face = new THREE.Group();
    face.position.set(0, 1.85, 0);
    g.add(face);
    mesh(cylinder(1.08, 1.08, 0.22, 24), p.cor, { rot: [Math.PI / 2, 0, 0], parent: face });
    mesh(cylinder(0.92, 0.92, 0.25, 24), '#f8fafc', { rot: [Math.PI / 2, 0, 0], parent: face });
    const hPtr = new THREE.Group();
    hPtr.position.z = 0.15;
    face.add(hPtr);
    bx(hPtr, '#0f172a', 0.09, 0.52, 0.04, 0, 0, 0, 0.01);
    const mPtr = new THREE.Group();
    mPtr.position.z = 0.17;
    face.add(mPtr);
    bx(mPtr, '#dc2626', 0.06, 0.76, 0.04, 0, 0, 0, 0.01);
    g.userData.update = (t) => {
      mPtr.rotation.z = -t * 1.4;
      hPtr.rotation.z = -t * 0.25;
    };
    g.userData.update(0);
  },
});

// ==================== VEÍCULOS EXTRAS ====================

register('helicoptero', {
  category: 'transporte',
  label: 'Helicóptero',
  description: 'Helicóptero completo com cabine de vidro, patins de pouso, rotor principal e rotor de cauda girando. update(t).',
  params: { cor: ['#dc2626', 'cor da fuselagem'] },
  variants: { policia: { cor: '#1e293b' }, resgate: { cor: '#f59e0b' } },
  make(g, p) {
    // patins
    for (const sx of [-0.9, 0.9]) {
      bx(g, '#475569', 0.1, 0.1, 3.2, sx, 0, 0.1, 0.03);
      for (const z of [-0.6, 0.7]) bx(g, '#475569', 0.08, 0.55, 0.08, sx, 0.05, z, 0.02);
    }
    bx(g, p.cor, 1.75, 1.35, 2.8, 0, 0.55, 0.35, 0.35);
    glow(rbox(1.52, 0.85, 1.1, 0.16), '#7dd3fc', { pos: [0, 1.32, 1.32], transparent: true, opacity: 0.7, intensity: 0.25, parent: g });
    bx(g, p.cor, 0.42, 0.42, 3.0, 0, 1.15, -2.2, 0.08);
    bx(g, p.cor, 0.14, 0.95, 0.55, 0, 1.25, -3.55, 0.04);
    // rotor principal
    cyl(g, '#334155', 0.12, 0.16, 0.35, 0, 1.9, 0.2, 8);
    const rotor = new THREE.Group();
    rotor.position.set(0, 2.25, 0.2);
    g.add(rotor);
    bx(rotor, '#1e293b', 5.6, 0.05, 0.24, 0, -0.02, 0, 0.01);
    bx(rotor, '#1e293b', 0.24, 0.05, 5.6, 0, -0.02, 0, 0.01);
    // rotor de cauda
    const tailR = new THREE.Group();
    tailR.position.set(0.18, 1.75, -3.6);
    g.add(tailR);
    bx(tailR, '#1e293b', 0.04, 1.1, 0.12, 0, -0.55, 0, 0.01);
    g.userData.update = (t) => {
      rotor.rotation.y = t * 14;
      tailR.rotation.x = t * 18;
    };
    g.userData.update(0);
  },
});

register('moto', {
  category: 'transporte',
  label: 'Motocicleta',
  description: 'Moto esportiva/urbana com farol aceso, guidão e rodas que giram ao mover.',
  params: { cor: ['#dc2626', 'cor da carenagem'] },
  variants: { azul: { cor: '#2563eb' }, preta: { cor: '#1e293b' } },
  make(g, p) {
    wheel(g, 0, 0.38, -0.85, 0.38, 0.22);
    wheel(g, 0, 0.38, 0.92, 0.38, 0.18);
    bx(g, '#334155', 0.35, 0.45, 1.3, 0, 0.42, 0, 0.08);
    bx(g, p.cor, 0.42, 0.38, 0.9, 0, 0.78, 0.22, 0.1);
    bx(g, '#1e293b', 0.36, 0.18, 0.85, 0, 0.84, -0.45, 0.06);
    bx(g, '#94a3b8', 0.85, 0.07, 0.07, 0, 1.15, 0.55, 0.02);
    glow(sphere(0.11), '#fef08a', { pos: [0, 0.98, 0.78], intensity: 1.4, parent: g });
  },
});

register('bicicleta', {
  category: 'transporte',
  label: 'Bicicleta',
  description: 'Bicicleta urbana leve com quadro triangular, selim, guidão e rodas giratórias.',
  params: { cor: ['#16a34a', 'cor do quadro'] },
  variants: { vermelha: { cor: '#ef4444' }, azul: { cor: '#3b82f6' } },
  make(g, p) {
    wheel(g, 0, 0.4, -0.78, 0.4, 0.08);
    wheel(g, 0, 0.4, 0.78, 0.4, 0.08);
    bx(g, p.cor, 0.08, 0.08, 1.0, 0, 0.75, 0, 0.02);
    bx(g, p.cor, 0.08, 0.7, 0.08, 0, 0.4, -0.25, 0.02);
    bx(g, p.cor, 0.08, 0.75, 0.08, 0, 0.4, 0.55, 0.02).rotation.x = -0.25;
    bx(g, '#1e293b', 0.22, 0.08, 0.32, 0, 1.1, -0.25, 0.03);
    bx(g, '#64748b', 0.7, 0.06, 0.06, 0, 1.16, 0.48, 0.02);
  },
});

register('submarino', {
  category: 'transporte',
  label: 'Submarino',
  description: 'Submarino amarelo ou azul com periscópio, janelas iluminadas e hélice traseira girando. update(t).',
  params: { cor: ['#eab308', 'cor do casco'] },
  variants: { azul: { cor: '#1d4ed8' } },
  make(g, p) {
    const hull = new THREE.Group();
    hull.position.set(0, 1.1, 0);
    g.add(hull);
    mesh(new THREE.CapsuleGeometry(0.95, 3.8, 8, 16), p.cor, { rot: [Math.PI / 2, 0, 0], parent: hull });
    bx(hull, p.cor, 0.75, 1.1, 1.35, 0, 0.65, 0.2, 0.14);
    cyl(hull, '#64748b', 0.07, 0.07, 0.75, 0, 1.75, 0.4, 8);
    bx(hull, '#64748b', 0.1, 0.1, 0.32, 0, 2.42, 0.52, 0.02);
    for (const sx of [-0.95, 0.95]) {
      for (const z of [-1.0, 0, 1.0]) {
        glow(sphere(0.17), '#7dd3fc', { pos: [sx, 0.05, z], scale: [0.3, 1, 1], intensity: 1.0, parent: hull });
      }
    }
    const prop = new THREE.Group();
    prop.position.set(0, 0, -2.95);
    hull.add(prop);
    bx(prop, '#475569', 0.95, 0.18, 0.08, 0, -0.09, 0, 0.02);
    bx(prop, '#475569', 0.18, 0.95, 0.08, 0, -0.47, 0, 0.02);
    g.userData.update = (t) => {
      prop.rotation.z = t * 12;
      hull.position.y = 1.1 + Math.sin(t * 1.8) * 0.1;
    };
    g.userData.update(0);
  },
});

register('pula_pula', {
  category: 'mobiliario',
  label: 'Pula-pula / Trampolim',
  description: 'Cama elástica / pula-pula 3D com armação metálica, molas e lona elástica que salta. Perfeito para crianças brincando, diversão e animações. update(t).',
  params: {
    corLona: ['#1e293b', 'cor da lona'],
    corBorda: ['#dc2626', 'cor da proteção'],
  },
  variants: {
    azul: { corLona: '#0f172a', corBorda: '#2563eb' },
    verde: { corLona: '#0f172a', corBorda: '#16a34a' },
  },
  make(g, p) {
    cyl(g, '#64748b', 2.2, 2.4, 0.45, 0, 0, 0, 24);
    const lona = mesh(cylinder(1.9, 1.9, 0.12, 24), p.corLona || '#1e293b', { pos: [0, 0.46, 0], parent: g });
    cyl(g, p.corBorda || '#dc2626', 2.3, 2.3, 0.16, 0, 0.52, 0, 24);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      cyl(g, '#334155', 0.1, 0.1, 0.65, Math.cos(a) * 1.0, 0.15, Math.sin(a) * 1.0, 8);
    }
    g.userData.update = (t) => {
      const bounce = Math.abs(Math.sin(t * 6.0)) * 0.18;
      lona.position.y = 0.46 + bounce;
      lona.scale.y = 1 + bounce * 0.6;
    };
    g.userData.update(0);
  },
});
