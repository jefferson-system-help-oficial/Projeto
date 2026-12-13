import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import {
  makePreset,
  makeScenery,
  animate,
  moveSpeed,
  setProgress,
  updateScenery,
  rollWheels,
  sceneryBox,
  setupEnvironment,
  setEnvironmentTime,
} from '../pack/assets/index.js';
import { criarLegendas } from '../pack/engine/legendas.js';
import { criarFluxo } from '../pack/engine/fluxos.js';
import type {
  AspectRatio,
  Storyboard,
  StoryboardElement,
  StoryboardScene,
  VideoQuality,
  WordTiming,
} from '../types/video';

const DEG = Math.PI / 180;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (x: number) => x * x * (3 - 2 * x);
const dif = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const popBack = (x: number) => {
  const c = 1.70158;
  const k = x - 1;
  return 1 + (c + 1) * k * k * k + c * k * k;
};

function semente(n: number) {
  let s = n;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const CEUS: Record<string, [string, string]> = {
  dia: ['#2f86e0', '#bfe3fb'],
  tarde: ['#4a68b0', '#f6bf94'],
  nublado: ['#7f90a6', '#d0d9e1'],
  chuva: ['#4c5e78', '#9fadbd'],
  noite: ['#020617', '#1e293b'],
};

const CHAO: Record<string, string> = {
  grama: '#86c15f',
  terra: '#8a5f3a',
  areia: '#e6d3a1',
  concreto: '#bdbdb7',
  asfalto: '#3b3d42',
  madeira: '#b98a56',
  piso: '#d8d2c4',
  espaco: '#64748b',
  oceano: '#1e6b82',
  estudio: '#e2e8f0',
};

const CHAO_PADRAO: Record<string, string> = {
  campo: 'grama',
  floresta: 'grama',
  cidade: 'concreto',
  deserto: 'areia',
  litoral: 'areia',
  industrial: 'concreto',
  interior: 'madeira',
  espaco: 'espaco',
  oceano: 'oceano',
  estudio: 'estudio',
};

const PRETO = '#111';
const fonteSvg = 'font-family="Arial Black, Segoe UI Black, Impact, sans-serif"';
const risco = (d: string, cor: string, esp = 18) =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${PRETO}" stroke-width="${esp + 14}"/><path d="${d}" stroke="${cor}" stroke-width="${esp}"/></g>`;
const formaSvg = (svg: string, cor: string) => svg.replace(/COR/g, cor);

const ICONES: Record<string, (c?: string) => string> = {
  x: (c) => risco('M24 24 L76 76 M76 24 L24 76', c || '#e53935', 20),
  v: (c) => risco('M20 54 L42 76 L82 26', c || '#2fb344', 20),
  alerta: (c) =>
    formaSvg(
      `<path d="M50 8 L94 88 L6 88 Z" fill="COR" stroke="${PRETO}" stroke-width="7" stroke-linejoin="round"/><rect x="45" y="34" width="10" height="30" rx="5" fill="${PRETO}"/><circle cx="50" cy="75" r="6" fill="${PRETO}"/>`,
      c || '#ffd60a',
    ),
  interrogacao: (c) =>
    formaSvg(
      `<circle cx="50" cy="50" r="42" fill="COR" stroke="${PRETO}" stroke-width="7"/><text x="50" y="70" font-size="62" font-weight="900" text-anchor="middle" fill="#fff" stroke="${PRETO}" stroke-width="4" paint-order="stroke" ${fonteSvg}>?</text>`,
      c || '#ff9800',
    ),
  exclamacao: (c) =>
    formaSvg(
      `<circle cx="50" cy="50" r="42" fill="COR" stroke="${PRETO}" stroke-width="7"/><text x="50" y="70" font-size="62" font-weight="900" text-anchor="middle" fill="#fff" stroke="${PRETO}" stroke-width="4" paint-order="stroke" ${fonteSvg}>!</text>`,
      c || '#e53935',
    ),
  coracao: (c) =>
    formaSvg(
      `<path d="M50 86 C10 58 6 30 26 20 C38 14 48 22 50 30 C52 22 62 14 74 20 C94 30 90 58 50 86 Z" fill="COR" stroke="${PRETO}" stroke-width="7" stroke-linejoin="round"/>`,
      c || '#ec407a',
    ),
  estrela: (c) =>
    formaSvg(
      `<polygon points="50,6 62,36 94,38 69,58 78,90 50,72 22,90 31,58 6,38 38,36" fill="COR" stroke="${PRETO}" stroke-width="7" stroke-linejoin="round"/>`,
      c || '#ffd60a',
    ),
  lampada: (c) =>
    formaSvg(
      `<path d="M50 8 C28 8 18 24 18 40 C18 54 30 60 34 72 L66 72 C70 60 82 54 82 40 C82 24 72 8 50 8 Z" fill="COR" stroke="${PRETO}" stroke-width="7" stroke-linejoin="round"/><rect x="36" y="76" width="28" height="8" rx="3" fill="#9aa0a6" stroke="${PRETO}" stroke-width="5"/><rect x="40" y="86" width="20" height="7" rx="3" fill="#9aa0a6" stroke="${PRETO}" stroke-width="5"/>`,
      c || '#ffe066',
    ),
  relogio: (c) =>
    formaSvg(
      `<circle cx="50" cy="50" r="42" fill="COR" stroke="${PRETO}" stroke-width="7"/><path d="M50 24 L50 52 L68 62" fill="none" stroke="${PRETO}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
      c || '#ffffff',
    ),
  dinheiro: (c) =>
    formaSvg(
      `<circle cx="50" cy="50" r="42" fill="COR" stroke="${PRETO}" stroke-width="7"/><text x="50" y="68" font-size="56" font-weight="900" text-anchor="middle" fill="#fff" stroke="${PRETO}" stroke-width="4" paint-order="stroke" ${fonteSvg}>$</text>`,
      c || '#2fb344',
    ),
  fogo: (c) =>
    formaSvg(
      `<path d="M50 6 C54 24 78 34 78 62 C78 80 66 92 50 92 C34 92 22 80 22 62 C22 48 30 42 34 32 C40 40 42 44 46 44 C46 30 44 18 50 6 Z" fill="COR" stroke="${PRETO}" stroke-width="7" stroke-linejoin="round"/><path d="M50 56 C58 64 62 70 58 78 C56 82 44 82 42 76 C40 68 46 64 50 56 Z" fill="#ffd60a"/>`,
      c || '#ff6d00',
    ),
  proibido: (c) =>
    formaSvg(
      `<circle cx="50" cy="50" r="38" fill="none" stroke="${PRETO}" stroke-width="22"/><circle cx="50" cy="50" r="38" fill="none" stroke="COR" stroke-width="12"/><path d="M24 76 L76 24" stroke="${PRETO}" stroke-width="22" stroke-linecap="round"/><path d="M24 76 L76 24" stroke="COR" stroke-width="12" stroke-linecap="round"/>`,
      c || '#e53935',
    ),
  raio: (c) =>
    formaSvg(
      `<polygon points="58,4 22,56 46,56 38,96 80,40 54,40" fill="COR" stroke="${PRETO}" stroke-width="7" stroke-linejoin="round"/>`,
      c || '#ffd60a',
    ),
};

const SETA_SIMPLES = (c: string) =>
  `<polygon points="4,36 56,36 56,12 96,50 56,88 56,64 4,64" fill="${c}" stroke="${PRETO}" stroke-width="7" stroke-linejoin="round"/>`;
const SETA_DUPLA = (c: string) =>
  `<g transform="translate(108 0) scale(0.9 1)">${SETA_SIMPLES(c)}</g><g transform="translate(92 100) rotate(180) scale(0.9 1)">${SETA_SIMPLES(c)}</g>`;
const SETA_ROT: Record<string, number> = {
  direita: 0,
  baixo: 90,
  esquerda: 180,
  cima: 270,
  horizontal: 0,
  vertical: 90,
};

function texturaChao() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ececec';
  g.fillRect(0, 0, 512, 512);
  let s = 11;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 380; i++) {
    const x = r() * 512;
    const y = r() * 512;
    const rad = 16 + r() * 54;
    const v = Math.floor(196 + r() * 60);
    for (const dx of [-512, 0, 512]) {
      for (const dy of [-512, 0, 512]) {
        const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad);
        gr.addColorStop(0, `rgba(${v},${v},${v},0.6)`);
        gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
        g.fillStyle = gr;
        g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(90, 90);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const norm3 = (p: number[] | undefined, y = 0): [number, number, number] => {
  if (!p || !p.length) return [0, y, 0];
  return p.length === 2 ? [p[0], y, p[1]] : [p[0], p[1], p[2]];
};

function chaves(ks: Array<[number, number]> | number | unknown, t: number): number {
  if (typeof ks === 'number') return Number.isFinite(ks) ? ks : 0;
  if (!Array.isArray(ks) || !ks.length) return 0;
  if (!Array.isArray(ks[0])) return Number(ks[0]) || 0;
  const pairs = (ks as unknown[])
    .filter((item): item is number[] => Array.isArray(item) && item.length >= 2)
    .map((item) => [Number(item[0]) || 0, Number(item[1]) || 0] as [number, number]);
  if (!pairs.length) return 0;
  if (t <= pairs[0][0]) return pairs[0][1];
  for (let i = 1; i < pairs.length; i++) {
    if (t <= pairs[i][0]) {
      const [t0, v0] = pairs[i - 1];
      const [t1, v1] = pairs[i];
      return lerp(v0, v1, (t - t0) / Math.max(1e-6, t1 - t0));
    }
  }
  return pairs[pairs.length - 1][1];
}

function toVec3Tuple(v: unknown): [number, number, number] {
  if (!Array.isArray(v)) return [0, 0, 0];
  return [Number(v[0]) || 0, Number(v[1]) || 0, Number(v[2]) || 0];
}

function chavesVec(
  ks: Array<[number, [number, number, number]]> | number[] | unknown,
  t: number,
  suave = true,
): [number, number, number] {
  if (!Array.isArray(ks) || !ks.length) return [0, 0, 0];
  if (typeof ks[0] === 'number') {
    return [Number(ks[0]) || 0, Number(ks[1]) || 0, Number(ks[2]) || 0];
  }
  const pairs: Array<[number, [number, number, number]]> = [];
  for (const item of ks) {
    if (!Array.isArray(item) || item.length < 2) continue;
    const kt = Number(item[0]) || 0;
    if (Array.isArray(item[1])) {
      pairs.push([kt, toVec3Tuple(item[1])]);
    } else if (item.length >= 4) {
      pairs.push([kt, [Number(item[1]) || 0, Number(item[2]) || 0, Number(item[3]) || 0]]);
    }
  }
  if (!pairs.length) return [0, 0, 0];
  if (t <= pairs[0][0]) return pairs[0][1];
  for (let i = 1; i < pairs.length; i++) {
    if (t <= pairs[i][0]) {
      const [t0, v0] = pairs[i - 1];
      const [t1, v1] = pairs[i];
      const rawK = (t - t0) / Math.max(1e-6, t1 - t0);
      const k = suave ? smooth(rawK) : rawK;
      return [lerp(v0[0], v1[0], k), lerp(v0[1], v1[1], k), lerp(v0[2], v1[2], k)];
    }
  }
  return pairs[pairs.length - 1][1];
}

export interface VideoPlayerOptions {
  container: HTMLElement;
  storyboard: Storyboard;
  palavras: WordTiming[];
  audioUrl: string | null;
  aspectRatio?: AspectRatio;
  quality?: VideoQuality;
  onTimeUpdate?: (time: number, sceneIndex: number) => void;
  onPlayStateChange?: (playing: boolean) => void;
  onWebGLContextLost?: () => void;
  onError?: (err: string) => void;
}

export interface VideoPlayerController {
  renderAt: (t: number) => void;
  play: () => Promise<void>;
  pause: () => void;
  seek: (t: number) => void;
  setPlaybackRate: (rate: number) => void;
  setMuted: (muted: boolean) => void;
  captureCoverDataUrl: () => string;
  exportWebm: (onProgress: (pct: number) => void) => Promise<Blob>;
  exportMp4: (onProgress: (pct: number) => void) => Promise<Blob>;
  dispose: () => void;
  duration: number;
  width: number;
  height: number;
}

export function getStageDimensions(aspectRatio: AspectRatio): { width: number; height: number } {
  if (aspectRatio === '16:9') return { width: 960, height: 540 };
  if (aspectRatio === '1:1') return { width: 720, height: 720 };
  return { width: 540, height: 960 };
}

export function createVideoPlayer(options: VideoPlayerOptions): VideoPlayerController {
  const { container, storyboard: sb, palavras, audioUrl } = options;
  const ratio: AspectRatio =
    options.aspectRatio ||
    (sb.formato?.largura && sb.formato?.altura
      ? sb.formato.largura > sb.formato.altura
        ? '16:9'
        : sb.formato.largura === sb.formato.altura
          ? '1:1'
          : '9:16'
      : '9:16');
  const { width: W, height: H } = getStageDimensions(ratio);
  const DUR = Math.max(1, sb.duracao || sb.cenas[sb.cenas.length - 1]?.fim || 15);
  const qualidade: VideoQuality = options.quality || sb.qualidade || 'alta';

  container.innerHTML = '';

  const palco = document.createElement('div');
  palco.className = 'video-stage';
  palco.style.width = `${W}px`;
  palco.style.height = `${H}px`;
  palco.style.setProperty('--u', `${H / 1920}px`);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  palco.appendChild(canvas);

  const camadas = document.createElement('div');
  camadas.className = 'video-layers';

  const elementosEl = document.createElement('div');
  const textosEl = document.createElement('div');
  const legendaEl = document.createElement('div');
  const fxEl = document.createElement('div');
  fxEl.className = 'video-fx';

  camadas.append(elementosEl, textosEl, legendaEl, fxEl);
  palco.appendChild(camadas);
  container.appendChild(palco);

  const fitStage = () => {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scale = Math.min(rect.width / W, rect.height / H);
    palco.style.transform = `scale(${scale})`;
    palco.style.left = `${(rect.width - W * scale) / 2}px`;
    palco.style.top = `${(rect.height - H * scale) / 2}px`;
  };
  fitStage();
  requestAnimationFrame(fitStage);
  const resizeObserver = new ResizeObserver(fitStage);
  resizeObserver.observe(container);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    options.onWebGLContextLost?.();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: qualidade === 'basica',
      preserveDrawingBuffer: true,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    options.onError?.(`WebGL indisponível: ${msg}`);
    throw e;
  }

  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.5, 900);
  const env = setupEnvironment(scene, {
    time: sb.ambiente?.horario || 'dia',
    area: 30,
    fogFar: 420,
  });
  scene.add(env.sun.target);
  env.sun.shadow.bias = -0.0004;
  env.sun.shadow.normalBias = 0.04;
  if (qualidade === 'basica') {
    env.sun.shadow.mapSize.set(512, 512);
  }

  let envTex: THREE.Texture | null = null;
  if (qualidade !== 'basica') {
    const pmrem = new THREE.PMREMGenerator(renderer);
    envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.32;
    pmrem.dispose();
  }

  const domo = new THREE.Mesh(
    new THREE.SphereGeometry(600, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { topo: { value: new THREE.Color() }, horizonte: { value: new THREE.Color() } },
      vertexShader:
        'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 topo; uniform vec3 horizonte; varying vec3 vDir;
        void main(){ float h = clamp(vDir.y, 0.0, 1.0); gl_FragColor = vec4(mix(horizonte, topo, pow(h, 0.5)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`,
    }),
  );
  domo.renderOrder = -10;
  domo.frustumCulled = false;
  scene.add(domo);

  const chaoTex = texturaChao();
  const chaoMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 1400),
    new THREE.MeshStandardMaterial({ color: CHAO.grama, roughness: 1, map: chaoTex }),
  );
  chaoMesh.rotation.x = -Math.PI / 2;
  chaoMesh.position.y = -0.04;
  chaoMesh.receiveShadow = true;
  scene.add(chaoMesh);

  // Grass & flowers decoration
  const decoracao = new THREE.Group();
  {
    const rnd = semente(5);
    const m = new THREE.Matrix4();
    const quat = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const pos = new THREE.Vector3();
    const esc = new THREE.Vector3();
    const cor = new THREE.Color();
    const tufo = new THREE.ConeGeometry(0.09, 0.34, 4);
    tufo.translate(0, 0.17, 0);
    const N = qualidade === 'basica' ? 400 : 2200;
    const grama = new THREE.InstancedMesh(
      tufo,
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, flatShading: true }),
      N,
    );
    const verdes = ['#68a944', '#78b84e', '#5b9a3d', '#8ac95a'];
    for (let i = 0; i < N; i++) {
      const a = rnd() * Math.PI * 2;
      const rr = 4 + Math.sqrt(rnd()) * 75;
      pos.set(Math.cos(a) * rr, -0.02, Math.sin(a) * rr);
      euler.set((rnd() - 0.5) * 0.4, rnd() * 6.28, (rnd() - 0.5) * 0.4);
      quat.setFromEuler(euler);
      const k = 0.7 + rnd() * 1.1;
      esc.set(k, k * (0.8 + rnd() * 0.6), k);
      m.compose(pos, quat, esc);
      grama.setMatrixAt(i, m);
      grama.setColorAt(i, cor.set(verdes[i % 4]));
    }
    decoracao.add(grama);
    const NF = qualidade === 'basica' ? 50 : 250;
    const flores = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.075, 0),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, flatShading: true }),
      NF,
    );
    const corFlor = ['#ffffff', '#ffd54a', '#f48fb1', '#ff8a65', '#b39ddb'];
    for (let i = 0; i < NF; i++) {
      const a = rnd() * Math.PI * 2;
      const rr = 5 + Math.sqrt(rnd()) * 70;
      pos.set(Math.cos(a) * rr, 0.3 + rnd() * 0.08, Math.sin(a) * rr);
      m.compose(pos, quat.identity(), esc.set(1, 1, 1));
      flores.setMatrixAt(i, m);
      flores.setColorAt(i, cor.set(corFlor[i % 5]));
    }
    decoracao.add(flores);
    decoracao.traverse((o) => {
      o.castShadow = false;
      o.receiveShadow = true;
    });
    scene.add(decoracao);
  }

  // Hills (campo)
  const colinas = new THREE.Group();
  {
    const rnd = semente(33);
    const verdes = ['#74bd62', '#69b258', '#5fa955', '#7ec46a'];
    const geo = new THREE.SphereGeometry(1, 14, 8);
    const pinheiro = new THREE.ConeGeometry(1, 3, 5);
    pinheiro.translate(0, 1.5, 0);
    const pinheiros: Array<{ x: number; y: number; z: number; e: number }> = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.5;
      const r = 230 + rnd() * 110;
      const [rx, ry, rz] = [70 + rnd() * 70, 26 + rnd() * 26, 60 + rnd() * 60];
      const h = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: verdes[i % 4], roughness: 1, flatShading: true, fog: false }),
      );
      h.scale.set(rx, ry, rz);
      h.position.set(Math.cos(a) * r, -ry * 0.18, Math.sin(a) * r);
      h.rotation.y = rnd() * 6;
      colinas.add(h);
      for (let k = 0; k < 16; k++) {
        const u = (rnd() - 0.5) * 1.5;
        const v = (rnd() - 0.5) * 1.5;
        const q2 = u * u + v * v;
        if (q2 > 0.7) continue;
        const y = ry * Math.sqrt(1 - q2) - ry * 0.18;
        const e = 7 + rnd() * 5;
        pinheiros.push({ x: h.position.x + u * rx, y: y - 1, z: h.position.z + v * rz, e });
      }
    }
    const mp = new THREE.InstancedMesh(
      pinheiro,
      new THREE.MeshStandardMaterial({ color: '#3a8c55', roughness: 1, flatShading: true, fog: false }),
      pinheiros.length,
    );
    const m = new THREE.Matrix4();
    pinheiros.forEach((p, i) => {
      m.compose(
        new THREE.Vector3(p.x, p.y, p.z),
        new THREE.Quaternion(),
        new THREE.Vector3(p.e * 0.38, p.e * 0.45, p.e * 0.38),
      );
      mp.setMatrixAt(i, m);
    });
    colinas.add(mp);
    colinas.traverse((o) => {
      o.castShadow = false;
      o.receiveShadow = false;
    });
    scene.add(colinas);
  }

  // All 7 backgrounds
  const FUNDOS: Record<string, THREE.Group> = { campo: colinas };
  {
    const rnd = semente(77);
    const grupo = (nome: string) => {
      const g = new THREE.Group();
      g.name = `fundo:${nome}`;
      g.visible = false;
      scene.add(g);
      FUNDOS[nome] = g;
      return g;
    };
    const std = (cor: string, extra: Record<string, unknown> = {}) =>
      new THREE.MeshStandardMaterial({ color: cor, roughness: 1, flatShading: true, fog: false, ...extra });

    const cj = document.createElement('canvas');
    cj.width = cj.height = 128;
    {
      const g = cj.getContext('2d')!;
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          g.fillStyle = (x + y * 3) % 5 === 0 ? '#ffe9a8' : '#9fc6e0';
          g.fillRect(x * 32 + 7, y * 32 + 7, 18, 20);
        }
      }
    }
    const texJanelas = new THREE.CanvasTexture(cj);
    texJanelas.wrapS = texJanelas.wrapT = THREE.RepeatWrapping;
    texJanelas.colorSpace = THREE.SRGBColorSpace;

    // cidade
    {
      const g = grupo('cidade');
      const cores = ['#e8d9bd', '#cfd8e3', '#f0c9b0', '#c9dfc4', '#d9c6e0', '#f2e2a6', '#b9c9d6', '#e6b8b0'];
      for (let i = 0; i < 70; i++) {
        const a = (i / 70) * Math.PI * 2 + rnd() * 0.08;
        const r = 120 + rnd() * 140;
        const w = 14 + rnd() * 22;
        const d = 14 + rnd() * 22;
        const alto = rnd() < 0.18;
        const hh = alto ? 70 + rnd() * 90 : 18 + rnd() * 40;
        const geo = new THREE.BoxGeometry(w, hh, d);
        const uv = geo.attributes.uv;
        for (let v = 0; v < uv.count; v++) {
          const face = Math.floor(v / 4);
          const lado = face < 2 ? d : w;
          if (face >= 4) {
            uv.setXY(v, 0, 0);
            continue;
          }
          uv.setXY(v, (uv.getX(v) * lado) / 12, (uv.getY(v) * hh) / 12);
        }
        const b = new THREE.Mesh(
          geo,
          new THREE.MeshStandardMaterial({
            color: cores[i % cores.length],
            map: texJanelas,
            roughness: 1,
            flatShading: true,
            fog: false,
          }),
        );
        b.position.set(Math.cos(a) * r, hh / 2 - 1, Math.sin(a) * r);
        b.rotation.y = rnd() * 3;
        g.add(b);
        if (rnd() < 0.5) {
          const topo = new THREE.Mesh(new THREE.BoxGeometry(w * 0.4, 3, d * 0.4), std('#8b94a0'));
          topo.position.set(b.position.x, hh + 0.5, b.position.z);
          topo.rotation.y = b.rotation.y;
          g.add(topo);
        }
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6), std('#8fb59a'));
        m.scale.set(120, 30, 90);
        m.position.set(Math.cos(a) * 380, -6, Math.sin(a) * 380);
        g.add(m);
      }
    }

    // floresta
    {
      const g = grupo('floresta');
      const cone = new THREE.ConeGeometry(1, 3, 6);
      cone.translate(0, 1.5, 0);
      const bola = new THREE.IcosahedronGeometry(1, 1);
      const N = 320;
      const pinos = new THREE.InstancedMesh(cone, std('#2f7d46'), N);
      const copas = new THREE.InstancedMesh(bola, std('#5aa84a'), N);
      const troncos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 1, 5), std('#7a5230'), N);
      const m = new THREE.Matrix4();
      const cor = new THREE.Color();
      const verdes = ['#4f9d4a', '#5aa84a', '#3f8f46', '#6ab255'];
      const pinhos = ['#2f7d46', '#2a6f3f', '#3a8c55'];
      for (let i = 0; i < N; i++) {
        const a = rnd() * Math.PI * 2;
        const r = 55 + Math.sqrt(rnd()) * 230;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const e = 7 + rnd() * 9;
        const eh = e * (0.9 + rnd() * 0.5);
        if (i % 2) {
          m.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(e * 0.42, eh, e * 0.42));
          pinos.setMatrixAt(i, m);
          pinos.setColorAt(i, cor.set(pinhos[i % 3]));
          m.makeScale(0, 0, 0);
          copas.setMatrixAt(i, m);
          troncos.setMatrixAt(i, m);
        } else {
          m.compose(
            new THREE.Vector3(x, e * 0.55 + e * 0.35, z),
            new THREE.Quaternion(),
            new THREE.Vector3(e * 0.55, e * 0.5, e * 0.55),
          );
          copas.setMatrixAt(i, m);
          copas.setColorAt(i, cor.set(verdes[i % 4]));
          m.compose(new THREE.Vector3(x, e * 0.275, z), new THREE.Quaternion(), new THREE.Vector3(e * 0.4, e * 0.55, e * 0.4));
          troncos.setMatrixAt(i, m);
          m.makeScale(0, 0, 0);
          pinos.setMatrixAt(i, m);
        }
      }
      g.add(pinos, copas, troncos);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.8;
        const h = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6), std('#6fb64a'));
        h.scale.set(130, 40, 100);
        h.position.set(Math.cos(a) * 330, -8, Math.sin(a) * 330);
        g.add(h);
      }
    }

    // deserto
    {
      const g = grupo('deserto');
      const areias = ['#e8c77a', '#dcb866', '#f0d28e'];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + rnd() * 0.3;
        const d = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 7), std(areias[i % 3]));
        d.scale.set(90 + rnd() * 90, 18 + rnd() * 26, 70 + rnd() * 60);
        d.position.set(Math.cos(a) * (130 + rnd() * 160), -d.scale.y * 0.3, Math.sin(a) * (130 + rnd() * 160));
        d.rotation.y = rnd() * 3;
        g.add(d);
      }
      for (let i = 0; i < 30; i++) {
        const a = rnd() * Math.PI * 2;
        const r = 40 + rnd() * 120;
        const c = new THREE.Group();
        const hh = 3 + rnd() * 4;
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, hh, 7), std('#4f9a55'));
        t.position.y = hh / 2;
        const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.8, 6), std('#4f9a55'));
        braco.position.set(0.9, hh * 0.6, 0);
        braco.rotation.z = 0.5;
        c.add(t, braco);
        c.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        g.add(c);
      }
    }

    // litoral
    {
      const g = grupo('litoral');
      const mar = new THREE.Mesh(
        new THREE.RingGeometry(75, 700, 48, 1),
        new THREE.MeshStandardMaterial({ color: '#3fa5e0', roughness: 0.25, metalness: 0.1, fog: false }),
      );
      mar.rotation.x = -Math.PI / 2;
      mar.position.y = -0.02;
      g.add(mar);
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2 + rnd() * 0.2;
        const r = 50 + rnd() * 18;
        const p = new THREE.Group();
        const hh = 7 + rnd() * 3;
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, hh, 6), std('#a07a52'));
        t.position.y = hh / 2;
        p.add(t);
        for (let k = 0; k < 6; k++) {
          const f = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 3.4), std('#4faa52'));
          f.position.set(Math.sin(k) * 1.4, hh + 0.2, Math.cos(k) * 1.4);
          f.rotation.set(0.5, k, 0);
          p.add(f);
        }
        p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        g.add(p);
      }
      const ilha = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6), std('#6fb64a'));
      ilha.scale.set(60, 22, 40);
      ilha.position.set(-260, -6, -300);
      g.add(ilha);
    }

    // industrial
    {
      const g = grupo('industrial');
      const paredes = ['#b9c4cf', '#c9ced4', '#aab8c6', '#d6d0c2'];
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + rnd() * 0.1;
        const r = 90 + rnd() * 150;
        const w = 24 + rnd() * 30;
        const d = 18 + rnd() * 24;
        const hh = 8 + rnd() * 10;
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), std(paredes[i % 4]));
        b.position.set(Math.cos(a) * r, hh / 2 - 1, Math.sin(a) * r);
        b.rotation.y = rnd() * 3;
        g.add(b);
        const t = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 1.2, d * 0.98), std('#7b8794'));
        t.position.set(b.position.x, hh + 0.2, b.position.z);
        t.rotation.y = b.rotation.y;
        g.add(t);
        if (i % 3 === 0) {
          const ch = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 40 + rnd() * 20, 8), std('#b0533a'));
          ch.position.set(b.position.x + 8, 24, b.position.z);
          g.add(ch);
        }
        if (i % 4 === 1) {
          const tq = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 16, 12), std('#d5dae0'));
          tq.position.set(b.position.x - 22, 7, b.position.z + 10);
          g.add(tq);
        }
      }
    }

    // interior
    {
      const g = grupo('interior');
      const L = 34;
      const hh = 16;
      const parede = std('#f1e6d0', { roughness: 0.9 });
      const lados: Array<[number, number, number, number, number, number]> = [
        [0, -L, 0, 2 * L, hh, 1],
        [0, L, 0, 2 * L, hh, 1],
        [-L, 0, 1.5708, 2 * L, hh, 1],
        [L, 0, 1.5708, 2 * L, hh, 1],
      ];
      for (const [x, z, ry, w, h2] of lados) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(w, h2, 1), parede);
        p.position.set(x, h2 / 2, z);
        p.rotation.y = ry;
        g.add(p);
        const rd = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, 1.4), std('#cdbb9a'));
        rd.position.set(x, 0.6, z);
        rd.rotation.y = ry;
        g.add(rd);
        for (const dx of [-14, 12]) {
          const j = new THREE.Mesh(
            new THREE.BoxGeometry(8, 7, 1.2),
            std('#9fd0f0', { emissive: '#7fb8e0', emissiveIntensity: 0.35 }),
          );
          const off = new THREE.Vector3(dx, 9, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
          j.position.set(x + off.x, off.y, z + off.z);
          j.rotation.y = ry;
          g.add(j);
        }
      }
      const teto = new THREE.Mesh(new THREE.BoxGeometry(2 * L, 1, 2 * L), std('#faf3e6'));
      teto.position.y = hh + 0.5;
      g.add(teto);
      const lamp = new THREE.PointLight('#fff1d0', 2.2, 120, 1.2);
      lamp.position.set(0, hh - 2, 0);
      g.add(lamp);
    }

    // espaco
    {
      const g = grupo('espaco');
      const starGeo = new THREE.IcosahedronGeometry(0.9, 0);
      const starMat = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
      const N = 420;
      const stars = new THREE.InstancedMesh(starGeo, starMat, N);
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const col = new THREE.Color();
      const starCols = ['#ffffff', '#bae6fd', '#fef08a', '#e9d5ff'];
      for (let i = 0; i < N; i++) {
        const theta = rnd() * Math.PI * 2;
        const phi = rnd() * Math.PI * 0.45 + 0.04;
        const r = 240 + rnd() * 190;
        const s = 0.5 + rnd() * 1.4;
        m.compose(
          new THREE.Vector3(Math.cos(theta) * Math.cos(phi) * r, Math.sin(phi) * r, Math.sin(theta) * Math.cos(phi) * r),
          q,
          new THREE.Vector3(s, s, s),
        );
        stars.setMatrixAt(i, m);
        stars.setColorAt(i, col.set(starCols[i % starCols.length]));
      }
      g.add(stars);

      // Planeta distante com anel
      const p1 = new THREE.Mesh(new THREE.IcosahedronGeometry(26, 2), std('#3b82f6'));
      p1.position.set(-190, 95, -240);
      g.add(p1);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(42, 4, 4, 32),
        std('#fde68a', { emissive: '#ca8a04', emissiveIntensity: 0.2 }),
      );
      ring.position.copy(p1.position);
      ring.rotation.set(1.2, 0.3, 0.2);
      ring.scale.z = 0.2;
      g.add(ring);

      const p2 = new THREE.Mesh(new THREE.IcosahedronGeometry(14, 1), std('#ea580c'));
      p2.position.set(180, 75, -210);
      g.add(p2);

      // Crateras e rochas lunares no horizonte
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + rnd() * 0.2;
        const rr = 48 + rnd() * 85;
        const cr = new THREE.Mesh(new THREE.TorusGeometry(3 + rnd() * 4, 0.9, 5, 12), std('#94a3b8'));
        cr.rotation.x = Math.PI / 2;
        cr.position.set(Math.cos(a) * rr, 0.1, Math.sin(a) * rr);
        g.add(cr);
      }
    }

    // oceano
    {
      const g = grupo('oceano');
      const coralCols = ['#f43f5e', '#fb923c', '#a855f7', '#2dd4bf', '#facc15'];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2 + rnd() * 0.15;
        const rr = 34 + rnd() * 90;
        const h = 3 + rnd() * 7;
        const coral = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35 + rnd() * 0.6, 0.7 + rnd() * 0.8, h, 7),
          std(coralCols[i % coralCols.length]),
        );
        coral.position.set(Math.cos(a) * rr, h / 2 - 0.2, Math.sin(a) * rr);
        coral.rotation.set((rnd() - 0.5) * 0.25, rnd() * 3, (rnd() - 0.5) * 0.25);
        g.add(coral);
      }
      // Bolhas subaquáticas estáticas/decorativas
      const bGeo = new THREE.IcosahedronGeometry(0.45, 1);
      const bMat = new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        emissive: '#38bdf8',
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.55,
        fog: false,
      });
      for (let i = 0; i < 70; i++) {
        const a = rnd() * Math.PI * 2;
        const rr = 20 + rnd() * 70;
        const b = new THREE.Mesh(bGeo, bMat);
        b.scale.setScalar(0.5 + rnd() * 1.3);
        b.position.set(Math.cos(a) * rr, 2 + rnd() * 28, Math.sin(a) * rr);
        g.add(b);
      }
    }

    // estudio
    {
      const g = grupo('estudio');
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const arco = new THREE.Mesh(
          new THREE.BoxGeometry(26, 22, 1.5),
          std(i % 2 === 0 ? '#f8fafc' : '#e2e8f0'),
        );
        arco.position.set(Math.cos(a) * 68, 10, Math.sin(a) * 68);
        arco.rotation.y = -a + Math.PI / 2;
        g.add(arco);
      }
    }
  }

  // Clouds
  const nuvens = new THREE.Group();
  {
    const rnd = semente(9);
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 1,
      emissive: '#ffffff',
      emissiveIntensity: 0.32,
      flatShading: true,
      fog: false,
    });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rnd() * 0.3;
      const r = 170 + rnd() * 110;
      const c = new THREE.Group();
      const partes = 5 + Math.floor(rnd() * 3);
      for (let k = 0; k < partes; k++) {
        const b = new THREE.Mesh(geo, mat);
        const raio = 7 + rnd() * 9;
        b.scale.set(raio, raio * (0.6 + rnd() * 0.25), raio * 0.8);
        b.position.set((k - partes / 2) * 9 + rnd() * 4, rnd() * 5, rnd() * 6 - 3);
        c.add(b);
      }
      c.position.set(Math.cos(a) * r, 48 + rnd() * 40, Math.sin(a) * r);
      c.rotation.y = -a + Math.PI / 2;
      nuvens.add(c);
    }
    nuvens.traverse((o) => {
      o.castShadow = false;
      o.receiveShadow = false;
    });
    scene.add(nuvens);
  }

  // Rain
  const chuva = (() => {
    const N = 900;
    const rnd = semente(21);
    const base = Array.from({ length: N }, () => ({
      x: (rnd() - 0.5) * 36,
      z: rnd() * 34 - 2,
      y0: rnd() * 26,
      v: 16 + rnd() * 8,
    }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
    const linhas = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ color: '#e3edf7', transparent: true, opacity: 0.5, fog: false }),
    );
    linhas.frustumCulled = false;
    linhas.visible = false;
    scene.add(linhas);
    return { linhas, base, N };
  })();

  // Post-processing
  const GRADE = {
    uniforms: {
      tDiffuse: { value: null },
      contraste: { value: 1.08 },
      saturacao: { value: 1.2 },
      vinheta: { value: 0.18 },
    },
    vertexShader:
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float contraste; uniform float saturacao; uniform float vinheta; varying vec2 vUv;
      void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb; float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(vec3(l), col, saturacao); col = (col - 0.5) * contraste + 0.5;
        float d = distance(vUv, vec2(0.5)); col *= 1.0 - vinheta * smoothstep(0.38, 0.9, d);
        gl_FragColor = vec4(col, c.a); }`,
  };
  let composer: EffectComposer | null = null;
  if (qualidade !== 'basica') {
    composer = new EffectComposer(
      renderer,
      new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 2 }),
    );
    composer.setPixelRatio(1);
    composer.setSize(W, H);
    composer.addPass(new RenderPass(scene, camera));
    const gtao = new GTAOPass(scene, camera, W, H);
    gtao.updateGtaoMaterial({
      radius: 0.7,
      distanceExponent: 1.4,
      thickness: 1.2,
      scale: 1.1,
      samples: 12,
      distanceFallOff: 1,
      screenSpaceRadius: false,
    });
    gtao.blendIntensity = 0.85;
    composer.addPass(gtao);
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.1, 0.5, 0.92));
    composer.addPass(new OutputPass());
    composer.addPass(new ShaderPass(GRADE));
  }

  function criarElemento(e: StoryboardElement) {
    const el = document.createElement('div');
    el.className = `elemento ${e.tipo}`;
    let rot = 0;
    let dirSeta: [number, number] = [0, 0];
    let dupla = false;
    if (e.tipo === 'seta') {
      const dir = e.direcao || 'direita';
      const duplo = dir === 'horizontal' || dir === 'vertical';
      dupla = duplo;
      const cor = e.cor || '#2f80ed';
      el.innerHTML = duplo
        ? `<svg viewBox="0 0 200 100">${SETA_DUPLA(cor)}</svg>`
        : `<svg viewBox="0 0 100 100">${SETA_SIMPLES(cor)}</svg>`;
      rot = SETA_ROT[dir] ?? 0;
      const r = (rot * Math.PI) / 180;
      dirSeta = [Math.cos(r), Math.sin(r)];
    } else if (e.tipo === 'icone') {
      const f = ICONES[e.icone || 'lampada'];
      el.innerHTML = `<svg viewBox="0 0 100 100">${f ? f(e.cor) : ''}</svg>`;
    } else if (e.tipo === 'etiqueta') {
      el.innerHTML = `<span class="ponto" style="background:${e.ponto || '#ffd60a'}"></span><span>${e.texto || ''}</span>`;
    }
    el.style.display = 'none';
    elementosEl.appendChild(el);
    return { el, e, rot: rot + (e.rotacao || 0), dirSeta, dupla };
  }

  // Scene construction
  interface RuntimeEntity {
    id: string;
    tipo: 'objeto' | 'personagem';
    holder: THREE.Object3D;
    def: any;
    pos0: [number, number, number];
    yaw0: number;
    tamanho: [number, number, number];
    movimentos: Array<any>;
    eventosYaw: Array<any>;
    obj?: any;
    ch?: any;
    escala: number;
    camadas?: Array<Array<any>>;
  }

  interface RuntimeScene {
    def: StoryboardScene;
    grp: THREE.Group;
    ents: Record<string, RuntimeEntity>;
    textos: Array<{ el: HTMLDivElement; de: number; ate: number; estilo: string; texto: string }>;
    elementos: Array<{
      el: HTMLDivElement;
      e: StoryboardElement;
      rot: number;
      dirSeta: [number, number];
      dupla: boolean;
      de: number;
      ate: number;
    }>;
    efeitos: Array<any>;
    fluxos: Array<any>;
    rastros: Array<any>;
  }

  function construirCena(def: StoryboardScene): RuntimeScene {
    const grp = new THREE.Group();
    grp.visible = false;
    scene.add(grp);
    const ents: Record<string, RuntimeEntity> = {};
    const cena: RuntimeScene = {
      def,
      grp,
      ents,
      textos: [],
      elementos: [],
      efeitos: def.efeitos || [],
      fluxos: [],
      rastros: [],
    };

    const novaEnt = (
      id: string,
      tipo: 'objeto' | 'personagem',
      holder: THREE.Object3D,
      d: any,
      tamanho: [number, number, number],
      extra: Record<string, any> = {},
    ) => {
      const pos0 = norm3(d.pos || [0, 0], 0);
      const ent: RuntimeEntity = {
        id,
        tipo,
        holder,
        def: d,
        pos0,
        yaw0: (d.giro || 0) * DEG,
        tamanho,
        movimentos: (d.movimentos || []).slice().sort((a: any, b: any) => a.de - b.de),
        eventosYaw: [],
        escala: extra.escala ?? 1,
        ...extra,
      };
      let cx = pos0[0];
      let cz = pos0[2];
      for (const m of ent.movimentos) {
        const dx = m.para[0] - cx;
        const dz = m.para[1] - cz;
        if (Math.hypot(dx, dz) > 0.01) {
          ent.eventosYaw.push({ t: m.de, yaw: Math.atan2(dx, dz), rapido: true });
        }
        cx = m.para[0];
        cz = m.para[1];
      }
      for (const v of d.viraPara || []) ent.eventosYaw.push({ t: v.em, alvo: v.alvo, rapido: v.rapido });
      ent.eventosYaw.sort((a, b) => a.t - b.t);
      ents[id] = ent;
      return ent;
    };

    for (const o of def.objetos || []) {
      const obj = makeScenery(o.asset, {
        ...(o.variante ? { variant: o.variante } : {}),
        ...(o.params || {}),
      });
      if (o.opacidade !== undefined && o.opacidade < 1) {
        obj.traverse((m: any) => {
          if (!m.isMesh) return;
          m.material = m.material.clone();
          m.material.transparent = true;
          m.material.opacity = o.opacidade;
          m.material.depthWrite = false;
          m.castShadow = false;
        });
      }
      const holder = new THREE.Group();
      holder.add(obj);
      grp.add(holder);
      const s = o.escala || 1;
      holder.scale.setScalar(s);
      const size = sceneryBox(obj).getSize(new THREE.Vector3()).multiplyScalar(s);
      novaEnt(o.id, 'objeto', holder, o, [size.x, size.y, size.z], { obj, escala: s });
    }

    for (const c of def.personagens || []) {
      const ch = makePreset(c.preset, (c as any).overrides || {});
      grp.add(ch.root);
      const s = (c.escala || 1) * ch.heightScale;
      ch.root.scale.setScalar(c.escala || 1);
      const ent = novaEnt(c.id, 'personagem', ch.root, c, [0.9 * s, 1.72 * s, 0.9 * s], {
        ch,
        escala: s,
      });
      const camadas: Array<Array<any>> = [];
      const add = (i: number, seg: any) => {
        (camadas[i] ||= []).push(seg);
      };
      for (const m of ent.movimentos) {
        const clip = m.clip || 'walk';
        let speed = 1;
        try {
          const alvoVel = m.velocidade || 1;
          let x0 = ent.pos0[0];
          let z0 = ent.pos0[2];
          for (const mm of ent.movimentos) {
            if (mm === m) break;
            x0 = mm.para[0];
            z0 = mm.para[1];
          }
          const dist = Math.hypot(m.para[0] - x0, m.para[1] - z0);
          const real = dist / Math.max(0.01, m.ate - m.de);
          speed = clamp((real / moveSpeed(ch, clip)) * alvoVel, 0.3, 2.6);
        } catch {
          speed = 1;
        }
        add(0, { clip, start: m.de, end: m.ate, speed, fade: 0.2 });
      }
      for (const a of c.acoes || []) {
        add(a.camada || 0, {
          clip: a.clip,
          start: a.de,
          end: a.ate,
          speed: a.velocidade,
          params: { ...(a.params || {}) },
          expression: a.expressao,
          mask: a.mascara,
          fade: a.suavizacao,
          fala: !!a.fala,
        });
      }
      ent.camadas = [];
      for (let i = 0; i < camadas.length; i++) {
        ent.camadas.push((camadas[i] || []).sort((a, b) => a.start - b.start));
      }
    }

    for (const t of def.textos || []) {
      const el = document.createElement('div');
      el.className = `texto ${t.estilo || 'destaque'}`;
      el.textContent = t.texto;
      el.style.display = 'none';
      textosEl.appendChild(el);
      cena.textos.push({
        el,
        de: t.de ?? def.inicio,
        ate: t.ate ?? def.fim,
        estilo: t.estilo || 'destaque',
        texto: t.texto,
      });
    }

    cena.elementos = (def.elementos || []).map((e) => {
      const o = criarElemento(e);
      return {
        ...o,
        de: e.de ?? def.inicio,
        ate: e.ate ?? def.fim,
      };
    });

    cena.fluxos = (def.fluxos || []).map((f) => {
      const fl = criarFluxo(
        { ...f, de: f.de ?? def.inicio, ate: f.ate ?? def.fim },
        (p: any, t: number, out: THREE.Vector3) => resolverPonto(cena, p, t, out),
      );
      grp.add(fl.mesh);
      return fl;
    });

    cena.rastros = (def.rastros || [])
      .map((r) => {
        const ent = ents[r.seguir];
        if (!ent) return null;
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(1, 1, 1),
          new THREE.MeshStandardMaterial({
            color: r.cor || '#26262a',
            roughness: r.brilho ? 0.35 : 0.92,
            flatShading: true,
          }),
        );
        m.receiveShadow = true;
        m.visible = false;
        grp.add(m);
        return { r, ent, m };
      })
      .filter(Boolean);

    return cena;
  }

  function trajeto(ent: RuntimeEntity, t: number) {
    let x = ent.pos0[0];
    const y = ent.pos0[1];
    let z = ent.pos0[2];
    let dist = 0;
    for (const m of ent.movimentos) {
      if (t <= m.de) break;
      const seg = Math.hypot(m.para[0] - x, m.para[1] - z);
      if (t >= m.ate) {
        dist += seg;
        x = m.para[0];
        z = m.para[1];
        continue;
      }
      const k = (t - m.de) / Math.max(0.001, m.ate - m.de);
      dist += seg * k;
      x += (m.para[0] - x) * k;
      z += (m.para[1] - z) * k;
      break;
    }
    return { x, y, z, dist };
  }

  function resolverPonto(cena: RuntimeScene, p: any, t: number, out: THREE.Vector3) {
    if (!p) return out.set(0, 1, 0);
    if (Array.isArray(p)) return out.set(Number(p[0]) || 0, Number(p[1]) || 0, Number(p[2]) || 0);
    if (typeof p !== 'object' || !p.ancora) return out.set(0, 1, 0);
    const ent = cena.ents[p.ancora];
    if (!ent) return out.set(0, 1, 0);
    const tr = trajeto(ent, t);
    const yaw = yawDe(cena, ent, t);
    const [dx, dy, dz] = Array.isArray(p.desloca) ? p.desloca : [0, 0, 0];
    const s = ent.escala || 1;
    const c = Math.cos(yaw);
    const sn = Math.sin(yaw);
    return out.set(tr.x + (dx * c + dz * sn) * s, tr.y + dy * s, tr.z + (-dx * sn + dz * c) * s);
  }

  function centro(cena: RuntimeScene, alvo: string | number[], t: number) {
    if (Array.isArray(alvo)) return new THREE.Vector3(...norm3(alvo, 0));
    const ent = cena.ents[alvo];
    if (!ent) return new THREE.Vector3(0, 1, 0);
    const p = trajeto(ent, t);
    return new THREE.Vector3(p.x, p.y + ent.tamanho[1] * 0.5, p.z);
  }

  function yawDe(cena: RuntimeScene, ent: RuntimeEntity, t: number) {
    let prev = ent.yaw0;
    let cur = ent.yaw0;
    let tc = -Infinity;
    let rapido = false;
    for (const e of ent.eventosYaw) {
      if (e.t > t) break;
      if (e.yaw === undefined) {
        const p = trajeto(ent, e.t);
        let alvo: THREE.Vector3 | undefined;
        if (e.alvo === 'camera') alvo = cameraEm(cena, e.t).pos;
        else if (typeof e.alvo === 'number') e.yaw = e.alvo * DEG;
        else alvo = centro(cena, e.alvo, e.t);
        if (alvo) e.yaw = Math.atan2(alvo.x - p.x, alvo.z - p.z);
      }
      prev = cur;
      cur = e.yaw ?? cur;
      tc = e.t;
      rapido = !!e.rapido;
    }
    const k = smooth(clamp((t - tc) / (rapido ? 0.2 : 0.4), 0, 1));
    return prev + dif(cur - prev) * k;
  }

  const aspecto = W / H;
  function cameraEm(cena: RuntimeScene, t: number) {
    const c = cena.def.camera || {
      tipo: 'enquadrar',
      alvo: Object.keys(cena.ents)[0],
      plano: 'geral',
    };
    const dur = Math.max(0.01, cena.def.fim - cena.def.inicio);
    const prog = clamp((t - cena.def.inicio) / dur, 0, 1);
    const fov0 = c.fov || 38;
    const alvoOlhar = (a: string | number[]) =>
      Array.isArray(a) ? new THREE.Vector3(...norm3(a, 0)) : centro(cena, a, t);

    if (c.tipo === 'fixa') {
      return {
        pos: new THREE.Vector3(...norm3(c.pos, 0)),
        look: alvoOlhar(c.olha || [0, 1, 0]),
        fov: fov0,
      };
    }
    if (c.tipo === 'travelling' && c.de && c.para) {
      const k = c.easing === 'linear' ? prog : smooth(prog);
      const pa = new THREE.Vector3(...norm3(c.de.pos, 0));
      const pb = new THREE.Vector3(...norm3(c.para.pos, 0));
      const la = alvoOlhar(c.de.olha);
      const lb = alvoOlhar(c.para.olha ?? c.de.olha);
      return {
        pos: pa.lerp(pb, k),
        look: la.lerp(lb, k),
        fov: lerp(c.de.fov || fov0, c.para.fov || fov0, k),
      };
    }

    const firstKey = Object.keys(cena.ents)[0];
    const ent = cena.ents[c.alvo || firstKey] || cena.ents[firstKey];
    if (!ent) {
      return { pos: new THREE.Vector3(0, 4, 12), look: new THREE.Vector3(0, 1, 0), fov: fov0 };
    }

    const plano = c.plano || 'medio';
    const p = trajeto(ent, t);
    let cy: number;
    let R: number;
    if (ent.tipo === 'personagem') {
      const s = ent.escala;
      const map: Record<string, [number, number]> = {
        geral: [0.95, 1.5],
        medio: [1.25, 0.85],
        close: [1.5, 0.45],
        topo: [0.9, 1.5],
      };
      const [a, b] = map[plano] || [1.25, 0.85];
      cy = p.y + s * a;
      R = s * b;
    } else {
      const [sx, sy, sz] = ent.tamanho;
      const m = Math.max(sx, sy, sz, 1) / 2;
      cy = p.y + sy / 2;
      const mult: Record<string, number> = { geral: 1.15, medio: 0.8, close: 0.5, topo: 1.2 };
      R = m * (mult[plano] || 0.9);
    }

    const fovV = fov0 * DEG;
    const fovH = 2 * Math.atan(Math.tan(fovV / 2) * aspecto);
    let dist = R / Math.tan(Math.min(fovV, fovH) / 2);
    dist *= lerp(1, c.aproxima ?? 1, smooth(prog));
    const ang = ((c.angulo || 0) + (c.deriva || 0) * prog) * DEG + ent.yaw0;
    const elev =
      (c.elevacao ?? (plano === 'topo' ? 70 : plano === 'close' ? 5 : plano === 'medio' ? 10 : 16)) *
      DEG;
    const look = new THREE.Vector3(p.x, cy, p.z);
    if (c.olhaDesloca) look.add(new THREE.Vector3(...c.olhaDesloca));
    const pos = new THREE.Vector3(
      look.x + Math.sin(ang) * Math.cos(elev) * dist,
      look.y + Math.sin(elev) * dist,
      look.z + Math.cos(ang) * Math.cos(elev) * dist,
    );
    pos.y = Math.max(pos.y, 0.4);
    return { pos, look, fov: fov0 };
  }

  function bocaNaFala(t: number) {
    let lo = 0;
    let hi = palavras.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const w = palavras[mid];
      if (t < w.inicio) hi = mid - 1;
      else if (t >= w.fim) lo = mid + 1;
      else {
        const silabas = Math.max(1, Math.round(w.palavra.replace(/[^\p{L}]/gu, '').length / 3));
        const k = (t - w.inicio) / Math.max(0.05, w.fim - w.inicio);
        return 0.22 + 0.62 * Math.abs(Math.sin(Math.PI * silabas * k));
      }
    }
    return 0.03;
  }

  const cenas = sb.cenas.map((c) => construirCena(c));
  const legendas =
    sb.legendas?.ativo === false || !palavras.length
      ? null
      : criarLegendas(legendaEl, palavras, sb.legendas || {});

  let cenaAtiva: RuntimeScene | null = null;
  let cenaIndexAtual = 0;
  let horarioAtual: string | null = null;
  let activeZoom = 1;
  let activeTx = 0;
  let activeTy = 0;

  function cenaEm(t: number): { cena: RuntimeScene; index: number } {
    let r = cenas[0];
    let idx = 0;
    for (let i = 0; i < cenas.length; i++) {
      if (t >= cenas[i].def.inicio) {
        r = cenas[i];
        idx = i;
      }
    }
    return { cena: r, index: idx };
  }

  const renderAt = (tInput: number) => {
    const t = clamp(tInput, 0, DUR);
    const { cena, index } = cenaEm(t);
    cenaIndexAtual = index;

    if (cena !== cenaAtiva) {
      if (cenaAtiva) cenaAtiva.grp.visible = false;
      cena.grp.visible = true;
      cenaAtiva = cena;
      for (const c of cenas) {
        if (c === cena) continue;
        for (const x of c.textos) x.el.style.display = 'none';
        for (const x of c.elementos) x.el.style.display = 'none';
      }
    }

    const amb = cena.def.ambiente || {};
    const horario = amb.horario || sb.ambiente?.horario || 'dia';
    const clima = amb.clima || sb.ambiente?.clima || 'limpo';
    let fundo = amb.fundo ?? sb.ambiente?.fundo ?? 'campo';
    if (fundo === 'colinas' || !FUNDOS[fundo]) fundo = 'campo';
    let chao = amb.chao || sb.ambiente?.chao || CHAO_PADRAO[fundo];
    if (!CHAO[chao]) chao = CHAO_PADRAO[fundo];
    const temRua = (cena.def.objetos || []).some(
      (o) => o.asset === 'rua_reta' || o.asset === 'cruzamento',
    );
    const decorar =
      ((amb as any).decoracao ?? (sb.ambiente as any)?.decoracao) !== false &&
      chao === 'grama' &&
      !temRua &&
      !['interior', 'espaco', 'oceano', 'estudio'].includes(fundo);
    const chaveAmb = `${horario}|${chao}|${clima}|${decorar}|${fundo}`;

    if (chaveAmb !== horarioAtual) {
      horarioAtual = chaveAmb;
      setEnvironmentTime(scene, env, horario);
      let [topo, horiz] = CEUS[clima === 'chuva' ? 'chuva' : horario] || CEUS.dia;
      if (fundo === 'espaco') [topo, horiz] = ['#020617', '#0f172a'];
      else if (fundo === 'oceano') [topo, horiz] = ['#083344', '#0e7490'];
      else if (fundo === 'estudio') [topo, horiz] = ['#dbe4f0', '#f8fafc'];

      (domo.material as THREE.ShaderMaterial).uniforms.topo.value.set(topo);
      (domo.material as THREE.ShaderMaterial).uniforms.horizonte.value.set(horiz);
      if (scene.fog) scene.fog.color.set(horiz);
      scene.background = new THREE.Color(horiz);
      if (scene.fog instanceof THREE.Fog) scene.fog.near = fundo === 'oceano' ? 25 : 70;
      env.hemi.intensity *= fundo === 'espaco' ? 1.05 : 0.8;
      if (clima === 'chuva' && fundo !== 'espaco' && fundo !== 'estudio') {
        env.sun.intensity *= 0.45;
        env.hemi.intensity *= 0.9;
        if (scene.fog instanceof THREE.Fog) scene.fog.near = 25;
      }
      for (const [nome, g] of Object.entries(FUNDOS)) g.visible = nome === fundo;
      domo.visible = fundo !== 'interior';
      if (fundo === 'interior') scene.background = new THREE.Color('#e9dfcc');
      chaoMesh.visible = true;
      (chaoMesh.material as THREE.MeshStandardMaterial).color.set(CHAO[chao]);
      decoracao.visible = decorar;
      chuva.linhas.visible = clima === 'chuva' && !['interior', 'espaco', 'oceano', 'estudio'].includes(fundo);
      nuvens.visible =
        ((amb as any).nuvens ?? (sb.ambiente as any)?.nuvens) !== false &&
        !['interior', 'espaco', 'oceano', 'estudio'].includes(fundo);
    }

    for (const ent of Object.values(cena.ents)) {
      const p = trajeto(ent, t);
      ent.holder.position.set(p.x, p.y, p.z);
      ent.holder.rotation.set(0, yawDe(cena, ent, t), 0);
      const d = ent.def;
      let escAnim = 1;
      if (d.anim) {
        const an = d.anim;
        if (an.pos) {
          const v = chavesVec(an.pos, t, an.suave !== false);
          ent.holder.position.set(v[0], v[1], v[2]);
        }
        const eixo = (an.eixo || 'y') as 'x' | 'y' | 'z';
        let ang = 0;
        if (an.giro) ang += chaves(an.giro, t) * DEG;
        if (an.gira) ang += an.gira * t * DEG;
        if (ang) ent.holder.rotation[eixo] += ang;
        if (an.escala) escAnim *= chaves(an.escala, t);
        if (an.pulsa) escAnim *= 1 + an.pulsa * Math.sin(t * 6);
        if (an.oscila) {
          const o = an.oscila;
          const v = Math.sin(t * (o.freq ?? 1) * Math.PI * 2) * (o.amp ?? 0.2);
          const ax = (o.eixo || 'y') as 'x' | 'y' | 'z';
          ent.holder.position[ax] += v;
        }
      }
      if (ent.tipo === 'objeto') {
        if (d.etapa) setProgress(ent.obj, clamp(chaves(d.etapa, t), 0, 1));
        updateScenery(ent.obj, t);
        rollWheels(ent.obj, p.dist);
        let vis = true;
        let esc = ent.escala;
        if (d.aparece !== undefined) {
          const k = (t - d.aparece) / 0.4;
          if (k < 0) vis = false;
          else esc *= clamp(popBack(clamp(k, 0, 1)), 0, 1.25);
        }
        if (d.some !== undefined && t >= d.some) {
          const k = 1 - (t - d.some) / 0.25;
          if (k <= 0) vis = false;
          else esc *= k;
        }
        ent.holder.visible = vis;
        ent.holder.scale.setScalar(Math.max(0.0001, esc * escAnim));
      } else {
        for (const camada of ent.camadas || []) {
          for (const seg of camada) {
            if (seg.fala) seg.params.mouthOpen = bocaNaFala(t);
          }
        }
        animate(ent.ch, ent.camadas, t);
      }
    }

    for (const f of cena.fluxos) f.atualizar(t);

    for (const { r, ent, m } of cena.rastros) {
      const t0 = r.de ?? cena.def.inicio;
      if (t < t0) {
        m.visible = false;
        continue;
      }
      const a = trajeto(ent, t0);
      const b = trajeto(ent, Math.min(t, r.ate ?? cena.def.fim));
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const L0 = Math.hypot(dx, dz);
      const len = L0 - (r.recuo || 0);
      if (L0 < 0.05 || len < 0.05) {
        m.visible = false;
        continue;
      }
      const ux = dx / L0;
      const uz = dz / L0;
      const lat = r.lateral || 0;
      const alt = r.altura ?? 0.07;
      m.visible = true;
      m.position.set(
        a.x + (ux * len) / 2 - uz * lat,
        (r.base ?? 0) + alt / 2,
        a.z + (uz * len) / 2 + ux * lat,
      );
      m.scale.set(r.largura ?? 3, alt, len);
      m.rotation.y = Math.atan2(ux, uz);
    }

    const cam = cameraEm(cena, t);
    camera.position.copy(cam.pos);
    camera.lookAt(cam.look);
    if (camera.fov !== cam.fov) {
      camera.fov = cam.fov;
      camera.updateProjectionMatrix();
    }

    const distCam = cam.pos.distanceTo(cam.look);
    const area = clamp(distCam * 0.9, 14, 90);
    env.sun.target.position.copy(cam.look);
    env.sun.position.copy(cam.look).add(new THREE.Vector3(area * 0.5, area * 1.1, area * 0.8));
    Object.assign(env.sun.shadow.camera, {
      left: -area,
      right: area,
      top: area,
      bottom: -area,
      far: area * 5,
    });
    env.sun.shadow.camera.updateProjectionMatrix();

    nuvens.position.set(cam.look.x, 0, cam.look.z);
    domo.position.copy(cam.pos);
    for (const [nome, g] of Object.entries(FUNDOS)) {
      if (nome !== 'interior') g.position.set(cam.look.x * 0.9, 0, cam.look.z * 0.9);
    }
    if (scene.fog instanceof THREE.Fog) scene.fog.far = Math.max(520, distCam * 6);

    if (chuva.linhas.visible) {
      const fr = new THREE.Vector3().subVectors(cam.look, cam.pos).setY(0).normalize();
      const dir = new THREE.Vector3(fr.z, 0, -fr.x);
      const pos = (chuva.linhas.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
      chuva.base.forEach((b, i) => {
        const y = 24 - ((b.y0 + t * b.v) % 24);
        const x = cam.pos.x + dir.x * b.x + fr.x * b.z;
        const z = cam.pos.z + dir.z * b.x + fr.z * b.z;
        pos.set([x, y, z, x - 0.08, y - 0.95, z - 0.02], i * 6);
      });
      chuva.linhas.geometry.attributes.position.needsUpdate = true;
    }

    let tituloVisivel = false;
    for (const x of cena.textos) {
      const dentro = t >= x.de && t < x.ate;
      x.el.style.display = dentro ? 'block' : 'none';
      if (dentro) {
        if (x.estilo === 'titulo' || x.estilo === 'destaque') tituloVisivel = true;
        const k = clamp((t - x.de) / 0.25, 0, 1);
        const sai = clamp((x.ate - t) / 0.15, 0, 1);
        x.el.style.transform = `rotate(${x.estilo === 'destaque' ? -3 : 0}deg) scale(${lerp(0.6, 1, popBack(k))})`;
        x.el.style.opacity = String(Math.min(k * 2, sai));
      }
    }

    camera.updateMatrixWorld();
    for (const o of cena.elementos) {
      const e = o.e;
      const dentro = t >= o.de && t < o.ate;
      o.el.style.display = dentro ? 'flex' : 'none';
      if (!dentro) continue;
      let x = (e.pos ? e.pos[0] : 0.5) * W;
      let y = (e.pos ? e.pos[1] : 0.5) * H;
      if (e.ancora && cena.ents[e.ancora]) {
        const ent = cena.ents[e.ancora];
        const p = trajeto(ent, t);
        const v = new THREE.Vector3(
          p.x,
          p.y + ent.tamanho[1] * (e.alturaRel ?? 0.5) + (e.y || 0),
          p.z,
        ).project(camera);
        x = (v.x * 0.5 + 0.5) * W + (e.dx || 0) * W;
        y = (-v.y * 0.5 + 0.5) * H + (e.dy || 0) * H;
      }
      const k = clamp((t - o.de) / 0.3, 0, 1);
      const sai = clamp((o.ate - t) / 0.2, 0, 1);
      const esc = popBack(k) * (e.pulsa ? 1 + 0.06 * Math.sin(t * 12) : 1);
      let ox = 0;
      let oy = 0;
      if (e.tipo === 'seta' && e.balanca !== false) {
        const b = Math.sin(t * 8) * 0.014 * W;
        ox = o.dirSeta[0] * b;
        oy = o.dirSeta[1] * b;
      }
      const larg = (e.tamanho ?? (e.tipo === 'etiqueta' ? 1 : 0.22)) * W;
      if (e.tipo === 'etiqueta') {
        o.el.style.fontSize = `${(e.tamanho ?? 1) * 40 * (H / 1920)}px`;
        o.el.style.width = 'auto';
      } else {
        o.el.style.width = `${larg}px`;
        o.el.style.height = `${o.dupla ? larg / 2 : larg}px`;
      }
      o.el.style.left = `${x + ox}px`;
      o.el.style.top = `${y + oy}px`;
      o.el.style.transform = `translate(-50%, -50%) rotate(${e.tipo === 'etiqueta' ? 0 : o.rot}deg) scale(${Math.max(0.001, esc)})`;
      o.el.style.opacity = String(Math.min(k * 3, sai));
    }

    let cinza = 0;
    let zoom = 1;
    let tx = 0;
    let ty = 0;
    for (const f of cena.efeitos) {
      if (!(t >= f.de && t < f.ate)) continue;
      const dur = f.ate - f.de;
      const k = (t - f.de) / Math.max(0.01, dur);
      const rampa = smooth(clamp(Math.min((t - f.de) / 0.25, (f.ate - t) / 0.25), 0, 1));
      if (f.tipo === 'pretoebranco') {
        cinza = Math.max(cinza, rampa);
        zoom *= 1 + ((f.zoom ?? 1.12) - 1) * smooth(k);
      } else if (f.tipo === 'zoom') {
        zoom *= 1 + ((f.para ?? 1.2) - 1) * smooth(k);
      } else if (f.tipo === 'tremor') {
        const a = (f.intensidade ?? 0.5) * 9 * (H / 1920);
        tx += Math.sin(t * 61) * a;
        ty += Math.cos(t * 73) * a;
      }
    }
    activeZoom = zoom;
    activeTx = tx;
    activeTy = ty;
    canvas.style.filter =
      cinza > 0.001 ? `grayscale(${cinza}) contrast(${1 + 0.15 * cinza})` : 'none';
    canvas.style.transform =
      zoom !== 1 || tx || ty ? `translate(${tx}px, ${ty}px) scale(${zoom})` : 'none';

    const baseLegenda = sb.legendas?.posicaoY ?? 0.68;
    const posLegenda = String(baseLegenda + (tituloVisivel ? 0.05 : 0));
    if (legendaEl.dataset.pos !== posLegenda) {
      legendaEl.dataset.pos = posLegenda;
      legendaEl.style.setProperty('--pos-legenda', posLegenda);
    }
    if (legendas) legendas.atualizar(t);

    const tr = cena.def.transicao;
    const idade = t - cena.def.inicio;
    if ((tr === 'flash' || tr === 'fade') && idade < 0.3 && cena !== cenas[0]) {
      fxEl.style.background = tr === 'flash' ? '#fff' : '#000';
      fxEl.style.opacity = String(1 - idade / 0.3);
    } else {
      fxEl.style.opacity = '0';
    }

    if (composer) composer.render();
    else renderer.render(scene, camera);

    options.onTimeUpdate?.(t, cenaIndexAtual);
  };

  // Playback state & Audio
  const audio = audioUrl ? new Audio(audioUrl) : null;
  if (audio) {
    audio.crossOrigin = 'anonymous';
    audio.preload = 'auto';
  }

  let playing = false;
  let playbackRate = 1;
  let currentTime = 0;
  let rafId = 0;
  let lastPerf = 0;
  let disposed = false;

  const clampAudioTime = (t: number) => {
    if (!audio) return 0;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : DUR;
    return clamp(t, 0, Math.max(0, dur - 0.04));
  };

  const loop = (now: number) => {
    if (disposed) return;
    if (playing) {
      const dt = ((now - lastPerf) / 1000) * playbackRate;
      lastPerf = now;
      if (audio && !audio.paused && !audio.ended && Number.isFinite(audio.currentTime)) {
        currentTime = audio.currentTime;
      } else {
        currentTime += dt;
      }
      if (currentTime >= DUR) {
        currentTime = 0;
        if (audio) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }
      }
      renderAt(currentTime);
    }
    rafId = requestAnimationFrame(loop);
  };

  renderAt(0);
  rafId = requestAnimationFrame(loop);

  const play = async () => {
    if (disposed) return;
    playing = true;
    lastPerf = performance.now();
    options.onPlayStateChange?.(true);
    if (audio) {
      audio.playbackRate = playbackRate;
      const audioDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : DUR;
      if (currentTime < audioDur - 0.08) {
        if (Math.abs(audio.currentTime - currentTime) > 0.12 || audio.ended) {
          audio.currentTime = clampAudioTime(currentTime);
        }
        await audio.play().catch(() => {});
      }
    }
  };

  const pause = () => {
    playing = false;
    options.onPlayStateChange?.(false);
    if (audio && !audio.paused) audio.pause();
  };

  const seek = (t: number) => {
    currentTime = clamp(t, 0, DUR);
    lastPerf = performance.now();
    if (audio) {
      const audioDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : DUR;
      audio.currentTime = clampAudioTime(currentTime);
      if (playing && currentTime < audioDur - 0.08) {
        audio.play().catch(() => {});
      } else if (currentTime >= audioDur - 0.08 && !audio.paused) {
        audio.pause();
      }
    }
    renderAt(currentTime);
  };

  const setPlaybackRate = (rate: number) => {
    playbackRate = rate;
    if (audio) audio.playbackRate = rate;
  };

  const setMuted = (muted: boolean) => {
    if (audio) audio.muted = muted;
  };

  const drawArrow2D = (ctx: CanvasRenderingContext2D, color: string, duplo: boolean) => {
    const drawSingle = () => {
      ctx.beginPath();
      ctx.moveTo(4, 36);
      ctx.lineTo(56, 36);
      ctx.lineTo(56, 12);
      ctx.lineTo(96, 50);
      ctx.lineTo(56, 88);
      ctx.lineTo(56, 64);
      ctx.lineTo(4, 64);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = PRETO;
      ctx.lineJoin = 'round';
      ctx.stroke();
    };
    if (!duplo) {
      drawSingle();
      return;
    }
    ctx.save();
    ctx.translate(108, 0);
    ctx.scale(0.9, 1);
    drawSingle();
    ctx.restore();
    ctx.save();
    ctx.translate(92, 100);
    ctx.rotate(Math.PI);
    ctx.scale(0.9, 1);
    drawSingle();
    ctx.restore();
  };

  const drawIcon2D = (ctx: CanvasRenderingContext2D, name: string, customColor?: string) => {
    const strokeRisk = (drawPath: () => void, cor: string, w = 20) => {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      drawPath();
      ctx.strokeStyle = PRETO;
      ctx.lineWidth = w + 14;
      ctx.stroke();
      ctx.beginPath();
      drawPath();
      ctx.strokeStyle = cor;
      ctx.lineWidth = w;
      ctx.stroke();
    };

    switch (name) {
      case 'x': {
        strokeRisk(
          () => {
            ctx.moveTo(24, 24);
            ctx.lineTo(76, 76);
            ctx.moveTo(76, 24);
            ctx.lineTo(24, 76);
          },
          customColor || '#e53935',
          20,
        );
        break;
      }
      case 'v': {
        strokeRisk(
          () => {
            ctx.moveTo(20, 54);
            ctx.lineTo(42, 76);
            ctx.lineTo(82, 26);
          },
          customColor || '#2fb344',
          20,
        );
        break;
      }
      case 'alerta': {
        ctx.beginPath();
        ctx.moveTo(50, 8);
        ctx.lineTo(94, 88);
        ctx.lineTo(6, 88);
        ctx.closePath();
        ctx.fillStyle = customColor || '#ffd60a';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = PRETO;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.fillStyle = PRETO;
        ctx.beginPath();
        ctx.roundRect(45, 34, 10, 30, 5);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(50, 75, 6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'interrogacao':
      case 'exclamacao':
      case 'dinheiro': {
        const bg =
          customColor ||
          (name === 'interrogacao' ? '#ff9800' : name === 'exclamacao' ? '#e53935' : '#2fb344');
        const sym = name === 'interrogacao' ? '?' : name === 'exclamacao' ? '!' : '$';
        ctx.beginPath();
        ctx.arc(50, 50, 42, 0, Math.PI * 2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = PRETO;
        ctx.stroke();
        ctx.font = `900 ${name === 'dinheiro' ? 56 : 62}px "Plus Jakarta Sans", "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 6;
        ctx.strokeStyle = PRETO;
        ctx.strokeText(sym, 50, 53);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(sym, 50, 53);
        break;
      }
      case 'coracao': {
        ctx.beginPath();
        ctx.moveTo(50, 86);
        ctx.bezierCurveTo(10, 58, 6, 30, 26, 20);
        ctx.bezierCurveTo(38, 14, 48, 22, 50, 30);
        ctx.bezierCurveTo(52, 22, 62, 14, 74, 20);
        ctx.bezierCurveTo(94, 30, 90, 58, 50, 86);
        ctx.closePath();
        ctx.fillStyle = customColor || '#ec407a';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = PRETO;
        ctx.lineJoin = 'round';
        ctx.stroke();
        break;
      }
      case 'estrela': {
        const pts: Array<[number, number]> = [
          [50, 6],
          [62, 36],
          [94, 38],
          [69, 58],
          [78, 90],
          [50, 72],
          [22, 90],
          [31, 58],
          [6, 38],
          [38, 36],
        ];
        ctx.beginPath();
        pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
        ctx.fillStyle = customColor || '#ffd60a';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = PRETO;
        ctx.lineJoin = 'round';
        ctx.stroke();
        break;
      }
      case 'relogio': {
        ctx.beginPath();
        ctx.arc(50, 50, 42, 0, Math.PI * 2);
        ctx.fillStyle = customColor || '#ffffff';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = PRETO;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(50, 24);
        ctx.lineTo(50, 52);
        ctx.lineTo(68, 62);
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = PRETO;
        ctx.stroke();
        break;
      }
      case 'proibido': {
        const cor = customColor || '#e53935';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(50, 50, 38, 0, Math.PI * 2);
        ctx.strokeStyle = PRETO;
        ctx.lineWidth = 22;
        ctx.stroke();
        ctx.strokeStyle = cor;
        ctx.lineWidth = 12;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(24, 76);
        ctx.lineTo(76, 24);
        ctx.strokeStyle = PRETO;
        ctx.lineWidth = 22;
        ctx.stroke();
        ctx.strokeStyle = cor;
        ctx.lineWidth = 12;
        ctx.stroke();
        break;
      }
      case 'raio': {
        const pts: Array<[number, number]> = [
          [58, 4],
          [22, 56],
          [46, 56],
          [38, 96],
          [80, 40],
          [54, 40],
        ];
        ctx.beginPath();
        pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
        ctx.fillStyle = customColor || '#ffd60a';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = PRETO;
        ctx.lineJoin = 'round';
        ctx.stroke();
        break;
      }
      case 'fogo': {
        ctx.beginPath();
        ctx.moveTo(50, 6);
        ctx.bezierCurveTo(54, 24, 78, 34, 78, 62);
        ctx.bezierCurveTo(78, 80, 66, 92, 50, 92);
        ctx.bezierCurveTo(34, 92, 22, 80, 22, 62);
        ctx.bezierCurveTo(22, 48, 30, 42, 34, 32);
        ctx.bezierCurveTo(40, 40, 42, 44, 46, 44);
        ctx.bezierCurveTo(46, 30, 44, 18, 50, 6);
        ctx.closePath();
        ctx.fillStyle = customColor || '#ff6d00';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = PRETO;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(50, 56);
        ctx.bezierCurveTo(58, 64, 62, 70, 58, 78);
        ctx.bezierCurveTo(56, 82, 44, 82, 42, 76);
        ctx.bezierCurveTo(40, 68, 46, 64, 50, 56);
        ctx.closePath();
        ctx.fillStyle = '#ffd60a';
        ctx.fill();
        break;
      }
      default: {
        // lampada fallback
        ctx.beginPath();
        ctx.moveTo(50, 8);
        ctx.bezierCurveTo(28, 8, 18, 24, 18, 40);
        ctx.bezierCurveTo(18, 54, 30, 60, 34, 72);
        ctx.lineTo(66, 72);
        ctx.bezierCurveTo(70, 60, 82, 54, 82, 40);
        ctx.bezierCurveTo(82, 24, 72, 8, 50, 8);
        ctx.closePath();
        ctx.fillStyle = customColor || '#ffe066';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = PRETO;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.fillStyle = '#9aa0a6';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(36, 76, 28, 8, 3);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(40, 86, 20, 7, 3);
        ctx.fill();
        ctx.stroke();
        break;
      }
    }
  };

  // Compositing helper for cover PNG, WebM & MP4 export
  const compositeFrameTo2D = (ctx: CanvasRenderingContext2D, t: number) => {
    const u = H / 1920;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    // Draw 3D WebGL canvas with active zoom/shake & filter
    ctx.save();
    if (canvas.style.filter && canvas.style.filter !== 'none') {
      ctx.filter = canvas.style.filter;
    }
    if (activeZoom !== 1 || activeTx || activeTy) {
      ctx.translate(W / 2 + activeTx, H / 2 + activeTy);
      ctx.scale(activeZoom, activeZoom);
      ctx.translate(-W / 2, -H / 2);
    }
    ctx.drawImage(canvas, 0, 0, W, H);
    ctx.restore();

    // Draw fx flash/fade
    const fxOp = Number(fxEl.style.opacity || '0');
    if (fxOp > 0.01) {
      ctx.save();
      ctx.globalAlpha = fxOp;
      ctx.fillStyle = fxEl.style.background || '#000';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Draw active elementos (setas, icones, etiquetas)
    if (cenaAtiva) {
      for (const o of cenaAtiva.elementos) {
        if (o.el.style.display === 'none') continue;
        const op = Number(o.el.style.opacity || '1');
        if (op <= 0.01) continue;
        const e = o.e;
        const left = parseFloat(o.el.style.left || '0');
        const top = parseFloat(o.el.style.top || '0');
        const k = clamp((t - o.de) / 0.3, 0, 1);
        const esc = Math.max(0.001, popBack(k) * (e.pulsa ? 1 + 0.06 * Math.sin(t * 12) : 1));

        ctx.save();
        ctx.globalAlpha = op;
        ctx.translate(left, top);
        if (e.tipo !== 'etiqueta' && o.rot) {
          ctx.rotate((o.rot * Math.PI) / 180);
        }
        ctx.scale(esc, esc);

        if (e.tipo === 'etiqueta') {
          const fontSize = (e.tamanho ?? 1) * 40 * u;
          ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", "Arial Black", sans-serif`;
          const textStr = e.texto || '';
          const textW = ctx.measureText(textStr).width;
          const dotR = fontSize * 0.375;
          const gap = 14 * u;
          const padL = 22 * u;
          const padR = 34 * u;
          const padY = 14 * u;
          const boxW = padL + dotR * 2 + gap + textW + padR;
          const boxH = fontSize * 1.2 + padY * 2;
          const rx = -boxW / 2;
          const ry = -boxH / 2;

          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.beginPath();
          ctx.roundRect(rx, ry + 8 * u, boxW, boxH, boxH / 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = PRETO;
          ctx.lineWidth = Math.max(2, 6 * u);
          ctx.beginPath();
          ctx.roundRect(rx, ry, boxW, boxH, boxH / 2);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(rx + padL + dotR, 0, dotR, 0, Math.PI * 2);
          ctx.fillStyle = e.ponto || '#ffd60a';
          ctx.fill();
          ctx.lineWidth = Math.max(2, 5 * u);
          ctx.stroke();

          ctx.fillStyle = PRETO;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(textStr, rx + padL + dotR * 2 + gap, 0);
        } else if (e.tipo === 'seta') {
          const larg = (e.tamanho ?? 0.22) * W;
          const alt = o.dupla ? larg / 2 : larg;
          const vbW = o.dupla ? 200 : 100;
          ctx.translate(-larg / 2, -alt / 2);
          ctx.scale(larg / vbW, alt / 100);
          drawArrow2D(ctx, e.cor || '#2f80ed', o.dupla);
        } else if (e.tipo === 'icone') {
          const larg = (e.tamanho ?? 0.22) * W;
          ctx.translate(-larg / 2, -larg / 2);
          ctx.scale(larg / 100, larg / 100);
          drawIcon2D(ctx, e.icone || 'lampada', e.cor);
        }
        ctx.restore();
      }
    }

    // Draw active textos
    if (cenaAtiva) {
      for (const tx of cenaAtiva.textos) {
        if (tx.el.style.display === 'none') continue;
        const op = Number(tx.el.style.opacity || '1');
        if (op <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = op;
        const fontBase =
          tx.estilo === 'titulo' ? 58 : tx.estilo === 'pergunta' ? 50 : tx.estilo === 'rodape' ? 44 : 64;
        const fontSize = Math.round(fontBase * u);
        ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        const yPct =
          tx.estilo === 'titulo' ? 0.06 : tx.estilo === 'pergunta' ? 0.11 : tx.estilo === 'rodape' ? 0.74 : 0.16;
        const maxWidth = W * 0.82;
        const words = tx.texto.split(' ');
        const lines: string[] = [];
        let line = '';
        for (const w of words) {
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = w;
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);
        const lineHeight = fontSize * 1.12;
        const startY = H * yPct;

        if (tx.estilo === 'pergunta') {
          const boxH = lines.length * lineHeight + 48 * u;
          const boxX = W * 0.1;
          const boxW = W * 0.8;
          ctx.fillStyle = '#ffd60a';
          ctx.beginPath();
          ctx.roundRect(boxX, startY - 12 * u, boxW, boxH, 28 * u);
          ctx.fill();
          ctx.fillStyle = '#111111';
          lines.forEach((l, i) => ctx.fillText(l, W / 2, startY + 12 * u + i * lineHeight));
        } else {
          ctx.lineWidth = Math.max(3, 8 * u);
          ctx.strokeStyle = '#000000';
          ctx.lineJoin = 'round';
          ctx.fillStyle = tx.estilo === 'destaque' ? '#ffd60a' : '#ffffff';
          lines.forEach((l, i) => {
            const ly = startY + i * lineHeight;
            ctx.strokeText(l, W / 2, ly);
            ctx.fillText(l, W / 2, ly);
          });
        }
        ctx.restore();
      }
    }

    // Draw active caption words (with wrap & destaque color)
    const activeCaptionText = legendaEl.textContent?.trim();
    if (activeCaptionText && legendaEl.style.visibility !== 'hidden') {
      ctx.save();
      const posLeg = Number(legendaEl.dataset.pos || '0.68');
      const tamMult = Number((sb.legendas as any)?.tamanho || 1);
      const fontSize = Math.round(62 * tamMult * u);
      ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", "Arial Black", sans-serif`;
      ctx.textBaseline = 'top';
      ctx.lineWidth = Math.max(3, 9 * u);
      ctx.strokeStyle = '#000000';
      ctx.lineJoin = 'round';
      const destaqueCor = (sb.legendas as any)?.corDestaque || '#ffffff';

      const spanNodes = Array.from(legendaEl.querySelectorAll('span'));
      const tokens =
        spanNodes.length > 0
          ? spanNodes.map((sp) => ({
              text: sp.textContent || '',
              active: sp.classList.contains('ativa'),
            }))
          : [{ text: activeCaptionText, active: false }];

      const maxWidth = W * 0.84;
      const lines: Array<Array<{ text: string; active: boolean; width: number }>> = [];
      let currentLine: Array<{ text: string; active: boolean; width: number }> = [];
      let currentWidth = 0;
      const spaceW = ctx.measureText(' ').width;

      for (const tok of tokens) {
        const w = ctx.measureText(tok.text).width;
        if (currentLine.length > 0 && currentWidth + spaceW + w > maxWidth) {
          lines.push(currentLine);
          currentLine = [{ ...tok, width: w }];
          currentWidth = w;
        } else {
          if (currentLine.length > 0) currentWidth += spaceW;
          currentLine.push({ ...tok, width: w });
          currentWidth += w;
        }
      }
      if (currentLine.length > 0) lines.push(currentLine);

      const lineHeight = fontSize * 1.12;
      const startY = H * posLeg;
      ctx.textAlign = 'left';
      lines.forEach((ln, lineIdx) => {
        const totalLineW =
          ln.reduce((acc, item) => acc + item.width, 0) + Math.max(0, ln.length - 1) * spaceW;
        let xCursor = (W - totalLineW) / 2;
        const y = startY + lineIdx * lineHeight;
        for (const item of ln) {
          ctx.strokeText(item.text, xCursor, y);
          ctx.fillStyle = item.active ? destaqueCor : '#ffffff';
          ctx.fillText(item.text, xCursor, y);
          xCursor += item.width + spaceW;
        }
      });
      ctx.restore();
    }
    void t;
  };

  const captureCoverDataUrl = () => {
    const comp = document.createElement('canvas');
    comp.width = W;
    comp.height = H;
    const ctx = comp.getContext('2d')!;
    renderAt(currentTime);
    compositeFrameTo2D(ctx, currentTime);
    return comp.toDataURL('image/png');
  };

  const exportWebm = async (onProgress: (pct: number) => void): Promise<Blob> => {
    pause();
    const comp = document.createElement('canvas');
    comp.width = W;
    comp.height = H;
    const ctx = comp.getContext('2d')!;

    const stream = comp.captureStream(30);
    let audioCtx: AudioContext | null = null;
    let sourceNode: AudioBufferSourceNode | null = null;

    if (audioUrl) {
      try {
        const resp = await fetch(audioUrl);
        const arrBuf = await resp.arrayBuffer();
        audioCtx = new AudioContext();
        const decoded = await audioCtx.decodeAudioData(arrBuf);
        const dest = audioCtx.createMediaStreamDestination();
        sourceNode = audioCtx.createBufferSource();
        sourceNode.buffer = decoded;
        sourceNode.connect(dest);
        dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      } catch {
        // Fallback to silent export if audio decode fails
      }
    }

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : 'video/webm';

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 4_500_000,
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    return new Promise<Blob>((resolve, reject) => {
      recorder.onerror = () => reject(new Error('Erro ao gravar o vídeo no navegador.'));
      recorder.onstop = () => {
        audioCtx?.close().catch(() => {});
        resolve(new Blob(chunks, { type: mimeType }));
      };

      recorder.start(250);
      if (sourceNode && audioCtx) {
        sourceNode.start(0);
      }

      const startMs = performance.now();
      const stepExport = () => {
        const elapsed = (performance.now() - startMs) / 1000;
        if (elapsed >= DUR) {
          renderAt(DUR);
          compositeFrameTo2D(ctx, DUR);
          onProgress(100);
          try {
            sourceNode?.stop();
          } catch {
            // ignore
          }
          recorder.stop();
          return;
        }
        renderAt(elapsed);
        compositeFrameTo2D(ctx, elapsed);
        onProgress(Math.min(99, Math.round((elapsed / DUR) * 100)));
        requestAnimationFrame(stepExport);
      };
      requestAnimationFrame(stepExport);
    });
  };

  const exportMp4 = async (onProgress: (pct: number) => void): Promise<Blob> => {
    pause();
    const savedTime = currentTime;
    const fps = 30;
    const totalFrames = Math.max(1, Math.round(DUR * fps));

    const comp = document.createElement('canvas');
    comp.width = W;
    comp.height = H;
    const ctx = comp.getContext('2d')!;

    onProgress(1);
    const startResp = await fetch('/api/export-mp4/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fps, audioUrl }),
    });
    if (!startResp.ok) {
      const errJson = (await startResp.json().catch(() => ({}))) as { error?: string };
      throw new Error(errJson.error || 'Falha ao iniciar exportação MP4.');
    }
    const { jobId } = (await startResp.json()) as { jobId: string };

    const flushChunk = async (blobs: Blob[]) => {
      if (!blobs.length) return;
      const merged = new Blob(blobs, { type: 'application/octet-stream' });
      const buf = await merged.arrayBuffer();
      const chunkResp = await fetch(`/api/export-mp4/chunk/${encodeURIComponent(jobId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: buf,
      });
      if (!chunkResp.ok) {
        const errJson = (await chunkResp.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Falha ao enviar quadros para o servidor MP4.');
      }
    };

    try {
      let batch: Blob[] = [];
      for (let i = 0; i < totalFrames; i++) {
        if (disposed) throw new Error('Exportação cancelada.');
        const t = Math.min(DUR, i / fps);
        renderAt(t);
        compositeFrameTo2D(ctx, t);

        const frameBlob = await new Promise<Blob>((resolve, reject) => {
          comp.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Falha ao codificar quadro JPEG.'))),
            'image/jpeg',
            0.91,
          );
        });
        batch.push(frameBlob);

        if (batch.length >= 20) {
          await flushChunk(batch);
          batch = [];
        }

        const pct = Math.min(82, Math.max(1, Math.round(((i + 1) / totalFrames) * 82)));
        onProgress(pct);

        if (i % 4 === 0) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      if (batch.length > 0) {
        await flushChunk(batch);
        batch = [];
      }

      onProgress(86);
      const finishResp = await fetch(`/api/export-mp4/finish/${encodeURIComponent(jobId)}`, {
        method: 'POST',
      });
      if (!finishResp.ok) {
        const errJson = (await finishResp.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Falha ao converter vídeo para MP4.');
      }

      onProgress(96);
      const mp4Blob = await finishResp.blob();
      onProgress(100);
      return mp4Blob;
    } finally {
      renderAt(savedTime);
    }
  };

  const dispose = () => {
    disposed = true;
    playing = false;
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    canvas.removeEventListener('webglcontextlost', onContextLost);
    if (audio) {
      audio.pause();
      audio.src = '';
    }
    chaoTex.dispose();
    envTex?.dispose();
    composer?.dispose();
    renderer.dispose();
    container.innerHTML = '';
  };

  return {
    renderAt,
    play,
    pause,
    seek,
    setPlaybackRate,
    setMuted,
    captureCoverDataUrl,
    exportWebm,
    exportMp4,
    dispose,
    duration: DUR,
    width: W,
    height: H,
  };
}
