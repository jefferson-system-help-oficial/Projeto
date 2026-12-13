// Acessórios do personagem: cabelo, chapéus, óculos, barba e itens nas mãos.
// A cabeça é um elipsoide quase esférico (ver DIMS.head em skeleton.js). Cabelo e chapéus são
// "cascas" de esfera um pouco maiores que a cabeça, então acompanham a curva sem atravessá-la.
// Coordenadas da cabeça: a junta "head" fica na base do pescoço; o centro está em y = cy.

import * as THREE from 'three';
import { DIMS, headSurface } from './skeleton.js';
import { rbox, sphere, cylinder, torus, shell, mesh } from './helpers.js';

export const HAIR_STYLES = ['bald', 'short', 'fringe', 'long', 'ponytail', 'bun', 'curly', 'sides'];
export const HAT_TYPES = [
  'none',
  'hardhat',
  'cap',
  'police_cap',
  'chef',
  'crown',
  'astronaut_helmet',
  'headset',
  'beanie',
  'graduation',
  'headband',
];
export const HELD_ITEMS = [
  'none',
  'hammer',
  'clipboard',
  'shovel',
  'flask',
  'laptop',
  'briefcase',
  'microphone',
  'wrench',
  'pan',
  'tablet',
  'book',
  'dumbbell',
  'smartphone',
  'credit_card',
  'magnifying_glass',
  'shield',
  'key',
];

const H = DIMS.head;
const HAT_TILT = -0.3;
const HAIR_TILT = -0.55;

function hairShell(parent, color, covered) {
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.rotation.x = covered ? HAT_TILT : HAIR_TILT;
  g.scale.set(H.rx * 1.07, H.ry * 1.07, H.rz * 1.07);
  parent.add(g);
  const geo = covered ? shell(1.25, 0.9, Math.PI, Math.PI) : shell(0, 1.75);
  mesh(geo, color, { parent: g });
}

export function addHair(parent, style, color, hat = 'none') {
  if (!style || style === 'bald') return;
  const covered = hat && hat !== 'none' && hat !== 'headset' && hat !== 'headband';
  const cy = H.cy;

  switch (style) {
    case 'short':
      hairShell(parent, color, covered);
      break;
    case 'fringe':
      hairShell(parent, color, covered);
      if (!covered) {
        const s = headSurface(0, 0.37, 0.012);
        mesh(rbox(0.34, 0.05, 0.05, 0.02), color, { pos: s.pos, rot: [s.pitch, 0, 0], parent });
      }
      break;
    case 'long':
      hairShell(parent, color, covered);
      mesh(rbox(0.4, 0.46, 0.1, 0.04), color, { pos: [0, 0.07, -0.2], parent });
      for (const sx of [1, -1]) mesh(rbox(0.06, 0.4, 0.2, 0.03), color, { pos: [sx * 0.235, 0.14, -0.04], parent });
      break;
    case 'ponytail':
      hairShell(parent, color, covered);
      mesh(sphere(0.045), '#d94f6a', { pos: [0, 0.3, -0.225], parent });
      mesh(rbox(0.09, 0.3, 0.09, 0.03), color, { pos: [0, 0.14, -0.27], rot: [-0.18, 0, 0], parent });
      break;
    case 'bun':
      hairShell(parent, color, covered);
      if (!covered) mesh(sphere(0.1), color, { pos: [0, cy + 0.235, -0.1], parent });
      break;
    case 'curly': {
      if (covered) { hairShell(parent, color, true); break; }
      const dirs = [
        [0, 1, 0], [0.5, 0.85, 0.1], [-0.5, 0.85, 0.1], [0.85, 0.5, -0.1], [-0.85, 0.5, -0.1],
        [0, 0.6, -0.8], [0.55, 0.55, -0.65], [-0.55, 0.55, -0.65], [0.6, 0.8, -0.1], [-0.6, 0.8, -0.1], [0, 0.85, 0.45],
      ];
      for (const [x, y, z] of dirs) {
        mesh(sphere(0.095), color, { pos: [x * H.rx * 0.98, cy + y * H.ry * 0.98, z * H.rz * 0.98], parent });
      }
      break;
    }
    case 'sides': {
      const g = new THREE.Group();
      g.position.set(0, cy, 0);
      g.rotation.x = -0.1;
      g.scale.set(H.rx * 1.06, H.ry * 1.06, H.rz * 1.06);
      parent.add(g);
      mesh(shell(1.35, 0.55, Math.PI, Math.PI), color, { parent: g });
      for (const sx of [1, -1]) mesh(rbox(0.05, 0.14, 0.26, 0.02), color, { pos: [sx * 0.232, 0.25, -0.02], parent });
      break;
    }
    default:
      break;
  }
}

export function addHat(parent, type, color = '#ffffff') {
  if (!type || type === 'none') return;
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.rotation.x = HAT_TILT;
  parent.add(g);

  if (type === 'hardhat') {
    const th = 1.4;
    const [sx, sy, sz] = [H.rx * 1.1, H.ry * 1.12, H.rz * 1.1];
    mesh(shell(0, th, 0, Math.PI * 2, 12, 6), color, { scale: [sx, sy, sz], parent: g });
    const baseY = sy * Math.cos(th);
    const baseR = Math.sin(th);
    mesh(cylinder(1, 1, 0.03, 12), color, { pos: [0, baseY - 0.004, 0], scale: [sx * baseR * 1.02, 1, sz * baseR * 1.02], parent: g });
    mesh(rbox(0.3, 0.02, 0.14, 0.008), color, { pos: [0, baseY, sz * baseR + 0.07], rot: [0.12, 0, 0], parent: g });
    const ridge = new THREE.Group();
    ridge.rotation.y = Math.PI / 2;
    ridge.scale.set(sz * 1.03, sy * 1.03, 1);
    g.add(ridge);
    const arc = mesh(torus(1, 0.055, Math.PI - 0.5, 4, 14), color);
    arc.rotation.z = 0.25;
    ridge.add(arc);
  } else if (type === 'cap') {
    const th = 1.35;
    const [sx, sy, sz] = [H.rx * 1.08, H.ry * 1.08, H.rz * 1.08];
    mesh(shell(0, th, 0, Math.PI * 2, 12, 6), color, { scale: [sx, sy, sz], parent: g });
    const baseY = sy * Math.cos(th);
    const baseR = Math.sin(th);
    mesh(rbox(0.28, 0.02, 0.16, 0.008), color, { pos: [0, baseY - 0.005, sz * baseR + 0.07], rot: [0.14, 0, 0], parent: g });
    mesh(sphere(0.022), color, { pos: [0, sy * 1.0, 0], parent: g });
  } else if (type === 'chef') {
    g.rotation.x = -0.1;
    mesh(cylinder(H.rx * 0.96, H.rx * 0.96, 0.16, 14), color, { pos: [0, H.ry * 0.72, 0], parent: g });
    mesh(cylinder(H.rx * 1.15, H.rx * 0.98, 0.18, 14), color, { pos: [0, H.ry * 0.92, 0], parent: g });
    mesh(sphere(H.rx * 1.12), color, { pos: [0, H.ry * 1.08, 0], scale: [1, 0.55, 1], parent: g });
  } else if (type === 'crown') {
    g.rotation.x = -0.1;
    const gold = color || '#f2c94c';
    mesh(cylinder(H.rx * 0.85, H.rx * 0.82, 0.1, 12), gold, { pos: [0, H.ry * 0.82, 0], parent: g });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      mesh(cylinder(0.01, 0.035, 0.1, 6), gold, {
        pos: [Math.cos(a) * H.rx * 0.75, H.ry * 0.91, Math.sin(a) * H.rz * 0.75],
        parent: g,
      });
    }
  } else if (type === 'astronaut_helmet') {
    g.rotation.x = 0;
    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(H.rx * 1.38, 18, 14),
      new THREE.MeshStandardMaterial({
        color: '#bfe3fb',
        transparent: true,
        opacity: 0.36,
        roughness: 0.15,
        metalness: 0.25,
        depthWrite: false,
      }),
    );
    g.add(visor);
    mesh(torus(H.rx * 1.12, 0.032, Math.PI * 2, 8, 18), '#e6ecf2', {
      pos: [0, -H.ry * 0.82, 0],
      rot: [Math.PI / 2, 0, 0],
      parent: g,
    });
  } else if (type === 'headset') {
    g.rotation.x = 0;
    const band = mesh(torus(H.rx * 1.08, 0.022, Math.PI, 6, 16), color || '#2d3748', {
      pos: [0, 0.04, 0],
      rot: [0, 0, Math.PI / 2],
      parent: g,
    });
    band.rotation.y = Math.PI / 2;
    for (const sx of [-1, 1]) {
      mesh(cylinder(0.075, 0.075, 0.05, 12), color || '#1e293b', {
        pos: [sx * (H.rx * 1.08), -0.02, 0],
        rot: [0, 0, Math.PI / 2],
        parent: g,
      });
    }
    mesh(rbox(0.015, 0.015, 0.18, 0.005), '#475569', {
      pos: [H.rx * 0.9, -0.1, 0.12],
      rot: [0.35, -0.4, 0],
      parent: g,
    });
  } else if (type === 'beanie') {
    const th = 1.42;
    const [sx, sy, sz] = [H.rx * 1.09, H.ry * 1.12, H.rz * 1.09];
    mesh(shell(0, th, 0, Math.PI * 2, 12, 6), color, { scale: [sx, sy, sz], parent: g });
    mesh(sphere(0.055), color, { pos: [0, sy * 1.04, 0], parent: g });
  } else if (type === 'graduation') {
    g.rotation.x = -0.15;
    mesh(cylinder(H.rx * 0.92, H.rx * 0.92, 0.1, 12), color || '#1e293b', { pos: [0, H.ry * 0.72, 0], parent: g });
    mesh(rbox(0.46, 0.025, 0.46, 0.008), color || '#1e293b', { pos: [0, H.ry * 0.85, 0], parent: g });
    mesh(rbox(0.02, 0.16, 0.02, 0.005), '#f2c94c', { pos: [0.22, H.ry * 0.75, 0.14], parent: g });
  } else if (type === 'headband') {
    g.rotation.x = -0.15;
    mesh(cylinder(H.rx * 1.04, H.rx * 1.04, 0.07, 16), color || '#ef4444', { pos: [0, H.ry * 0.42, 0], parent: g });
  } else if (type === 'police_cap') {
    g.rotation.x = -0.15;
    const navy = color || '#1e3a8a';
    mesh(cylinder(H.rx * 1.18, H.rx * 0.98, 0.14, 16), navy, { pos: [0, H.ry * 0.78, -0.02], parent: g });
    mesh(rbox(0.28, 0.025, 0.14, 0.008), '#0f172a', { pos: [0, H.ry * 0.65, H.rz + 0.05], rot: [0.22, 0, 0], parent: g });
    mesh(rbox(0.08, 0.08, 0.02, 0.005), '#facc15', { pos: [0, H.ry * 0.82, H.rz * 1.02], parent: g });
  }
}

export function addGlasses(parent, color = '#222222') {
  for (const sx of [1, -1]) {
    const s = headSurface(sx * 0.1, 0.24, 0.01);
    const ring = mesh(torus(0.055, 0.008, Math.PI * 2, 4, 10), color, { pos: s.pos, parent });
    ring.rotation.order = 'YXZ';
    ring.rotation.set(s.pitch, s.yaw, 0);
  }
  const b = headSurface(0, 0.245, 0.01);
  mesh(rbox(0.05, 0.01, 0.01, 0.004), color, { pos: b.pos, parent });
}

export function addFacialHair(parent, { beard, mustache }, color) {
  if (beard) {
    const g = new THREE.Group();
    g.position.set(0, H.cy, 0);
    g.scale.set(H.rx * 1.04, H.ry * 1.04, H.rz * 1.04);
    parent.add(g);
    mesh(shell(2.35, 0.7, 0, Math.PI, 12, 4), color, { parent: g });
  }
  if (mustache) {
    const s = headSurface(0, 0.135, 0.012);
    mesh(rbox(0.12, 0.028, 0.03, 0.01), color, { pos: s.pos, rot: [s.pitch, 0, 0], parent });
  }
}

export function addHeld(handJoint, kind) {
  if (!kind || kind === 'none') return;
  const wood = '#9b6a3c';
  const steel = '#6b6f76';

  if (kind === 'hammer') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0);
    g.rotation.x = -Math.PI / 2;
    handJoint.add(g);
    mesh(rbox(0.035, 0.3, 0.035, 0.012), wood, { pos: [0, -0.06, 0], parent: g });
    mesh(rbox(0.15, 0.07, 0.07, 0.02), steel, { pos: [0, -0.22, 0], parent: g });
  } else if (kind === 'clipboard') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.02, 0.0);
    handJoint.add(g);
    mesh(rbox(0.22, 0.3, 0.02, 0.008), '#8a5a2b', { pos: [0, -0.1, 0.07], parent: g });
    mesh(rbox(0.18, 0.25, 0.012, 0.004), '#f5f5f0', { pos: [0, -0.1, 0.085], parent: g });
    mesh(rbox(0.08, 0.03, 0.02, 0.006), '#9aa0a6', { pos: [0, 0.04, 0.085], parent: g });
  } else if (kind === 'shovel') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0);
    handJoint.add(g);
    mesh(rbox(0.035, 0.8, 0.035, 0.012), wood, { pos: [0, -0.2, 0], parent: g });
    mesh(rbox(0.09, 0.04, 0.04, 0.012), wood, { pos: [0, 0.2, 0], parent: g });
    mesh(rbox(0.16, 0.22, 0.025, 0.01), steel, { pos: [0, -0.7, 0], parent: g });
  } else if (kind === 'flask') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0.04);
    handJoint.add(g);
    mesh(cylinder(0.03, 0.09, 0.14, 10), '#38bdf8', { pos: [0, -0.02, 0.04], parent: g });
    mesh(cylinder(0.028, 0.028, 0.08, 10), '#e2e8f0', { pos: [0, 0.08, 0.04], parent: g });
  } else if (kind === 'laptop') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0.08);
    handJoint.add(g);
    mesh(rbox(0.28, 0.02, 0.2, 0.006), '#64748b', { pos: [0, -0.04, 0.08], parent: g });
    mesh(rbox(0.28, 0.2, 0.018, 0.006), '#475569', { pos: [0, 0.06, -0.01], rot: [-0.25, 0, 0], parent: g });
    mesh(rbox(0.24, 0.16, 0.008, 0.002), '#60a5fa', { pos: [0, 0.06, 0.0], rot: [-0.25, 0, 0], parent: g });
  } else if (kind === 'briefcase') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.08, 0);
    handJoint.add(g);
    mesh(rbox(0.09, 0.24, 0.34, 0.018), '#4a3222', { pos: [0, -0.14, 0], parent: g });
    mesh(rbox(0.04, 0.04, 0.12, 0.008), '#2c1d13', { pos: [0, 0.0, 0], parent: g });
  } else if (kind === 'microphone') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.03, 0.04);
    g.rotation.x = -0.7;
    handJoint.add(g);
    mesh(cylinder(0.02, 0.02, 0.22, 8), '#1e293b', { pos: [0, 0.05, 0], parent: g });
    mesh(sphere(0.045), '#94a3b8', { pos: [0, 0.18, 0], parent: g });
  } else if (kind === 'wrench') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0);
    g.rotation.x = -Math.PI / 2;
    handJoint.add(g);
    mesh(rbox(0.03, 0.34, 0.02, 0.008), '#94a3b8', { pos: [0, -0.1, 0], parent: g });
    mesh(rbox(0.11, 0.06, 0.025, 0.008), '#64748b', { pos: [0, -0.26, 0], parent: g });
  } else if (kind === 'pan') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.03, 0.04);
    g.rotation.x = -Math.PI / 2;
    handJoint.add(g);
    mesh(cylinder(0.018, 0.018, 0.22, 8), '#1e293b', { pos: [0, -0.08, 0], parent: g });
    mesh(cylinder(0.15, 0.13, 0.05, 14), '#334155', { pos: [0, -0.32, 0], rot: [Math.PI / 2, 0, 0], parent: g });
  } else if (kind === 'tablet') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.02, 0.06);
    handJoint.add(g);
    mesh(rbox(0.22, 0.28, 0.018, 0.008), '#1e293b', { pos: [0, -0.08, 0.06], parent: g });
    mesh(rbox(0.19, 0.24, 0.01, 0.003), '#38bdf8', { pos: [0, -0.08, 0.072], parent: g });
  } else if (kind === 'book') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.02, 0.06);
    handJoint.add(g);
    mesh(rbox(0.22, 0.28, 0.045, 0.008), '#b91c1c', { pos: [0, -0.08, 0.06], parent: g });
    mesh(rbox(0.2, 0.25, 0.036, 0.004), '#fefce8', { pos: [0.01, -0.08, 0.062], parent: g });
  } else if (kind === 'dumbbell') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0.02);
    handJoint.add(g);
    mesh(cylinder(0.02, 0.02, 0.26, 8), '#94a3b8', { rot: [0, 0, Math.PI / 2], parent: g });
    for (const sx of [-1, 1]) {
      mesh(cylinder(0.075, 0.075, 0.05, 12), '#1e293b', { pos: [sx * 0.11, 0, 0], rot: [0, 0, Math.PI / 2], parent: g });
    }
  } else if (kind === 'smartphone') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.02, 0.06);
    handJoint.add(g);
    mesh(rbox(0.11, 0.2, 0.018, 0.006), '#0f172a', { pos: [0, -0.06, 0.05], parent: g });
    mesh(rbox(0.095, 0.17, 0.008, 0.002), '#38bdf8', { pos: [0, -0.06, 0.06], parent: g });
  } else if (kind === 'credit_card') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.02, 0.06);
    handJoint.add(g);
    mesh(rbox(0.16, 0.1, 0.012, 0.004), '#1d4ed8', { pos: [0, -0.06, 0.05], parent: g });
    mesh(rbox(0.032, 0.024, 0.014, 0.002), '#facc15', { pos: [-0.04, -0.05, 0.052], parent: g });
  } else if (kind === 'magnifying_glass') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0.04);
    g.rotation.x = -Math.PI / 2;
    handJoint.add(g);
    mesh(cylinder(0.018, 0.018, 0.2, 8), '#334155', { pos: [0, -0.08, 0], parent: g });
    mesh(torus(0.095, 0.016, Math.PI * 2, 8, 16), '#cbd5e1', { pos: [0, -0.26, 0], parent: g });
  } else if (kind === 'shield') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0.08);
    handJoint.add(g);
    mesh(rbox(0.26, 0.34, 0.03, 0.02), '#2563eb', { pos: [0, -0.06, 0.06], parent: g });
    mesh(rbox(0.16, 0.22, 0.035, 0.01), '#93c5fd', { pos: [0, -0.06, 0.064], parent: g });
  } else if (kind === 'key') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.03, 0.04);
    g.rotation.x = -Math.PI / 2;
    handJoint.add(g);
    mesh(torus(0.045, 0.012, Math.PI * 2, 6, 12), '#eab308', { pos: [0, -0.02, 0], parent: g });
    mesh(rbox(0.022, 0.16, 0.012, 0.003), '#eab308', { pos: [0, -0.14, 0], parent: g });
    mesh(rbox(0.04, 0.03, 0.012, 0.002), '#eab308', { pos: [0.02, -0.19, 0], parent: g });
  }
}
