// Personagens prontos. Todos usam o MESMO esqueleto; só mudam cores, roupa, cabelo, chapéu e proporções.
// Cada preset tem "role" (papel narrativo sugerido) para o diretor escolher quem usar em cada cena.

import { makeCharacter } from './makeCharacter.js';

const SKIN = {
  clara: '#f3cfae',
  media: '#e0ac69',
  parda: '#c68642',
  escura: '#8d5524',
  muitoEscura: '#5c3a21',
};

export const PRESETS = {
  construtor: {
    role: 'Protagonista / mestre de obras: explica construção, infraestrutura e engenharia.',
    config: {
      skin: SKIN.media, height: 1, build: 1.05,
      top: { color: '#f28c28', stripe: '#f2f2f2', sleeves: 'short' },
      bottom: { color: '#3d5a80', type: 'pants' },
      shoes: '#5a3e2b',
      hair: { style: 'short', color: '#2f2118' },
      hat: { type: 'hardhat', color: '#ffc61a' },
      face: { mustache: true, facialHairColor: '#2f2118' },
    },
  },
  engenheiro: {
    role: 'Especialista técnico de engenharia e projetos. Vem com prancheta.',
    config: {
      skin: SKIN.clara, height: 1.02, build: 0.95,
      top: { color: '#7fb3d5', sleeves: 'long' },
      bottom: { color: '#4a4f57', type: 'pants' },
      shoes: '#2d2d2d',
      hair: { style: 'short', color: '#6b4a2b' },
      hat: { type: 'hardhat', color: '#f5f5f5' },
      face: { glasses: true },
      held: { L: 'clipboard' },
    },
  },
  engenheira: {
    role: 'Especialista técnica / supervisora de projetos e energia.',
    config: {
      skin: SKIN.escura, height: 0.96, build: 0.92,
      top: { color: '#ff8a3d', stripe: '#e8e8e8', sleeves: 'long' },
      bottom: { color: '#4a4f57', type: 'pants' },
      shoes: '#3a2a20',
      hair: { style: 'ponytail', color: '#1c1410' },
      hat: { type: 'hardhat', color: '#f5f5f5' },
    },
  },
  servente: {
    role: 'Ajudante de campo / trabalho pesado. Vem com pá.',
    config: {
      skin: SKIN.muitoEscura, height: 1, build: 1.1,
      top: { color: '#9aa0a6', sleeves: 'short' },
      bottom: { color: '#b59a6a', type: 'shorts' },
      shoes: '#3b3b3b',
      hair: { style: 'short', color: '#16110d' },
      hat: { type: 'hardhat', color: '#2f6fd6' },
      held: { R: 'shovel' },
    },
  },
  homem: {
    role: 'Pessoa comum / cidadão / consumidor curioso.',
    config: {
      skin: SKIN.clara, height: 1, build: 1,
      top: { color: '#5fae6b', sleeves: 'short' },
      bottom: { color: '#3d5a80', type: 'pants' },
      shoes: '#f2f2f2',
      hair: { style: 'fringe', color: '#6b4a2b' },
    },
  },
  mulher: {
    role: 'Pessoa comum / moradora / cliente.',
    config: {
      skin: SKIN.media, height: 0.95, build: 0.92,
      top: { color: '#d96c8c', sleeves: 'short' },
      bottom: { color: '#7a5aa6', type: 'skirt' },
      shoes: '#5b2a3a',
      hair: { style: 'long', color: '#2a1a12' },
    },
  },
  velhinho: {
    role: 'Idoso curioso ou sábio.',
    config: {
      skin: SKIN.clara, height: 0.94, build: 1.08, stoop: 12,
      top: { color: '#8a6d4b', sleeves: 'long' },
      bottom: { color: '#c9b88f', type: 'pants' },
      shoes: '#4a3728',
      hair: { style: 'sides', color: '#e8e8e8' },
      face: { glasses: true, mustache: true, facialHairColor: '#e8e8e8', brow: '#cfcfcf' },
    },
  },
  velhinha: {
    role: 'Idosa simpática ou sábia.',
    config: {
      skin: SKIN.parda, height: 0.9, build: 1, stoop: 10,
      top: { color: '#b08fd0', sleeves: 'long' },
      bottom: { color: '#8e6fb0', type: 'skirt' },
      shoes: '#3a3a3a',
      hair: { style: 'bun', color: '#efefef' },
      face: { glasses: true, brow: '#cfcfcf' },
    },
  },
  crianca: {
    role: 'Menino curioso fazendo perguntas.',
    config: {
      skin: SKIN.parda, height: 0.64, headScale: 1.18, build: 0.95,
      top: { color: '#f2d13a', sleeves: 'short' },
      bottom: { color: '#3d5a80', type: 'shorts' },
      shoes: '#d94f4f',
      hair: { style: 'short', color: '#2a1a12' },
      hat: { type: 'cap', color: '#d94f4f' },
    },
  },
  menina: {
    role: 'Menina curiosa fazendo perguntas e reagindo.',
    config: {
      skin: SKIN.escura, height: 0.62, headScale: 1.18, build: 0.92,
      top: { color: '#e8586a', sleeves: 'short' },
      bottom: { color: '#e8586a', type: 'skirt' },
      shoes: '#f2f2f2',
      hair: { style: 'ponytail', color: '#1c1410' },
    },
  },
  motorista: {
    role: 'Motorista / piloto de veículos terrestres.',
    config: {
      skin: SKIN.media, height: 1, build: 1.15,
      top: { color: '#34495e', sleeves: 'short' },
      bottom: { color: '#2c3e50', type: 'pants' },
      shoes: '#222222',
      hair: { style: 'short', color: '#4a3020' },
      hat: { type: 'cap', color: '#1f2d3d' },
      face: { beard: true, facialHairColor: '#4a3020' },
    },
  },
  cientista: {
    role: 'Cientista / pesquisador de química, física, biologia ou laboratório. Segura frasco.',
    config: {
      skin: SKIN.clara, height: 1.0, build: 0.94,
      top: { color: '#f8fafc', stripe: '#38bdf8', sleeves: 'long' },
      bottom: { color: '#334155', type: 'pants' },
      shoes: '#1e293b',
      hair: { style: 'curly', color: '#475569' },
      face: { glasses: true },
      held: { R: 'flask' },
    },
  },
  medico: {
    role: 'Médico especialista em saúde, corpo humano e medicina. Jaleco branco e prancheta.',
    config: {
      skin: SKIN.parda, height: 1.02, build: 1.0,
      top: { color: '#ffffff', stripe: '#0ea5e9', sleeves: 'long' },
      bottom: { color: '#0284c7', type: 'pants' },
      shoes: '#f1f5f9',
      hair: { style: 'short', color: '#1e293b' },
      face: { glasses: true },
      held: { L: 'clipboard' },
    },
  },
  medica: {
    role: 'Médica / enfermeira explicando saúde, exames e anatomia. Segura tablet.',
    config: {
      skin: SKIN.media, height: 0.96, build: 0.94,
      top: { color: '#0d9488', stripe: '#ccfbf1', sleeves: 'short' },
      bottom: { color: '#0f766e', type: 'pants' },
      shoes: '#f8fafc',
      hair: { style: 'ponytail', color: '#2a1a12' },
      held: { R: 'tablet' },
    },
  },
  chef: {
    role: 'Chef de cozinha para vídeos de culinária, receitas e gastronomia.',
    config: {
      skin: SKIN.media, height: 1.0, build: 1.1,
      top: { color: '#ffffff', stripe: '#e2e8f0', sleeves: 'long' },
      bottom: { color: '#1e293b', type: 'pants' },
      shoes: '#111827',
      hair: { style: 'short', color: '#3b2416' },
      hat: { type: 'chef', color: '#ffffff' },
      face: { mustache: true, facialHairColor: '#3b2416' },
      held: { R: 'pan' },
    },
  },
  astronauta: {
    role: 'Astronauta para vídeos de espaço, foguetes, planetas e astronomia.',
    config: {
      skin: SKIN.clara, height: 1.02, build: 1.05,
      top: { color: '#f8fafc', stripe: '#f97316', sleeves: 'long' },
      bottom: { color: '#e2e8f0', type: 'pants' },
      shoes: '#94a3b8',
      hair: { style: 'short', color: '#3a2a20' },
      hat: { type: 'astronaut_helmet', color: '#e2e8f0' },
    },
  },
  executivo: {
    role: 'Executivo / investidor / economista para finanças, negócios e mercado.',
    config: {
      skin: SKIN.clara, height: 1.03, build: 1.0,
      top: { color: '#1e293b', stripe: '#94a3b8', sleeves: 'long' },
      bottom: { color: '#0f172a', type: 'pants' },
      shoes: '#111827',
      hair: { style: 'short', color: '#292524' },
      held: { R: 'briefcase' },
    },
  },
  executiva: {
    role: 'Executiva / analista financeira para empreendedorismo e economia.',
    config: {
      skin: SKIN.escura, height: 0.97, build: 0.94,
      top: { color: '#312e81', stripe: '#c7d2fe', sleeves: 'long' },
      bottom: { color: '#1e1b4b', type: 'skirt' },
      shoes: '#1e293b',
      hair: { style: 'bun', color: '#18181b' },
      face: { glasses: true },
      held: { L: 'tablet' },
    },
  },
  professor: {
    role: 'Professor / historiador para educação, história e curiosidades.',
    config: {
      skin: SKIN.media, height: 1.0, build: 0.98,
      top: { color: '#92400e', stripe: '#fde68a', sleeves: 'long' },
      bottom: { color: '#44403c', type: 'pants' },
      shoes: '#451a03',
      hair: { style: 'fringe', color: '#451a03' },
      face: { glasses: true, beard: true, facialHairColor: '#451a03' },
      held: { L: 'book' },
    },
  },
  professora: {
    role: 'Professora / educadora explicando conceitos de forma didática.',
    config: {
      skin: SKIN.clara, height: 0.96, build: 0.94,
      top: { color: '#be123c', stripe: '#ffe4e6', sleeves: 'long' },
      bottom: { color: '#334155', type: 'skirt' },
      shoes: '#475569',
      hair: { style: 'long', color: '#451a03' },
      face: { glasses: true },
      held: { R: 'book' },
    },
  },
  mecanico: {
    role: 'Mecânico para motores, carros, máquinas, aviões e manutenção.',
    config: {
      skin: SKIN.parda, height: 1.0, build: 1.08,
      top: { color: '#1d4ed8', stripe: '#93c5fd', sleeves: 'short' },
      bottom: { color: '#1e3a8a', type: 'pants' },
      shoes: '#1c1917',
      hair: { style: 'short', color: '#1c1917' },
      hat: { type: 'cap', color: '#1e3a8a' },
      held: { R: 'wrench' },
    },
  },
  atleta: {
    role: 'Atleta / esportista para saúde, exercícios, futebol e fisiologia.',
    config: {
      skin: SKIN.escura, height: 1.03, build: 1.08,
      top: { color: '#16a34a', stripe: '#fef08a', sleeves: 'short' },
      bottom: { color: '#15803d', type: 'shorts' },
      shoes: '#ffffff',
      hair: { style: 'curly', color: '#171717' },
      hat: { type: 'headband', color: '#ef4444' },
      held: { R: 'dumbbell' },
    },
  },
  apresentador: {
    role: 'Apresentador dinâmico / narrador principal para qualquer assunto.',
    config: {
      skin: SKIN.media, height: 1.01, build: 1.0,
      top: { color: '#2563eb', stripe: '#dbeafe', sleeves: 'long' },
      bottom: { color: '#1e293b', type: 'pants' },
      shoes: '#0f172a',
      hair: { style: 'fringe', color: '#1c1917' },
      held: { R: 'microphone' },
    },
  },
  programador: {
    role: 'Desenvolvedor / especialista em IA, internet, computadores e tecnologia.',
    config: {
      skin: SKIN.clara, height: 0.99, build: 0.96,
      top: { color: '#334155', stripe: '#38bdf8', sleeves: 'long' },
      bottom: { color: '#1e293b', type: 'pants' },
      shoes: '#0f172a',
      hair: { style: 'fringe', color: '#27272a' },
      hat: { type: 'headset', color: '#0f172a' },
      face: { glasses: true },
      held: { L: 'laptop' },
    },
  },
  agricultor: {
    role: 'Agricultor / produtor rural para campo, plantações, alimentos e natureza.',
    config: {
      skin: SKIN.parda, height: 1.01, build: 1.08,
      top: { color: '#b45309', stripe: '#fef3c7', sleeves: 'short' },
      bottom: { color: '#1d4ed8', type: 'pants' },
      shoes: '#451a03',
      hair: { style: 'short', color: '#292524' },
      hat: { type: 'cap', color: '#15803d' },
      held: { R: 'shovel' },
    },
  },
  bombeiro: {
    role: 'Bombeiro / socorrista para emergências, segurança e resgates.',
    config: {
      skin: SKIN.muitoEscura, height: 1.03, build: 1.12,
      top: { color: '#dc2626', stripe: '#fde047', sleeves: 'long' },
      bottom: { color: '#991b1b', type: 'pants' },
      shoes: '#111827',
      hair: { style: 'short', color: '#171717' },
      hat: { type: 'hardhat', color: '#facc15' },
    },
  },
  policial: {
    role: 'Policial / agente de segurança para proteção, trânsito, leis e combate a golpes.',
    config: {
      skin: SKIN.parda, height: 1.02, build: 1.06,
      top: { color: '#1e3a8a', stripe: '#60a5fa', sleeves: 'short' },
      bottom: { color: '#0f172a', type: 'pants' },
      shoes: '#111827',
      hair: { style: 'short', color: '#1e293b' },
      hat: { type: 'police_cap', color: '#1e3a8a' },
      held: { R: 'shield' },
    },
  },
  juiz: {
    role: 'Juiz / especialista jurídico para direitos, leis, justiça e regras.',
    config: {
      skin: SKIN.clara, height: 1.0, build: 1.02,
      top: { color: '#0f172a', stripe: '#f8fafc', sleeves: 'long' },
      bottom: { color: '#020617', type: 'pants' },
      shoes: '#111827',
      hair: { style: 'sides', color: '#e2e8f0' },
      face: { glasses: true },
      held: { L: 'book' },
    },
  },
  estudante: {
    role: 'Estudante jovem curioso para escola, faculdade, tecnologia e aprendizado.',
    config: {
      skin: SKIN.media, height: 0.94, build: 0.92,
      top: { color: '#0ea5e9', stripe: '#e0f2fe', sleeves: 'short' },
      bottom: { color: '#334155', type: 'pants' },
      shoes: '#ffffff',
      hair: { style: 'curly', color: '#292524' },
      held: { R: 'smartphone' },
    },
  },
  golpista: {
    role: 'Personagem encapuzado/suspeito para ilustrar golpes digitais e fraudes de forma educativa.',
    config: {
      skin: SKIN.clara, height: 1.0, build: 0.96, stoop: 8,
      top: { color: '#1e293b', stripe: '#dc2626', sleeves: 'long' },
      bottom: { color: '#0f172a', type: 'pants' },
      shoes: '#111827',
      hair: { style: 'short', color: '#111827' },
      hat: { type: 'beanie', color: '#111827' },
      face: { glasses: true },
      held: { L: 'laptop' },
    },
  },
};

export const PRESET_NAMES = Object.keys(PRESETS);

export function makePreset(name, overrides = {}) {
  const p = PRESETS[name];
  if (!p) throw new Error(`Preset de personagem desconhecido: "${name}". Opções: ${PRESET_NAMES.join(', ')}`);
  return makeCharacter({
    ...p.config,
    ...overrides,
    name: overrides.name || name,
    top: { ...(p.config.top || {}), ...(overrides.top || {}) },
    bottom: { ...(p.config.bottom || {}), ...(overrides.bottom || {}) },
    hair: { ...(p.config.hair || {}), ...(overrides.hair || {}) },
    hat: { ...(p.config.hat || {}), ...(overrides.hat || {}) },
    face: { ...(p.config.face || {}), ...(overrides.face || {}) },
    held: { ...(p.config.held || {}), ...(overrides.held || {}) },
    role: p.role,
  });
}
