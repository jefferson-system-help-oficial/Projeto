export type AspectRatio = '9:16' | '16:9' | '1:1';
export type VideoQuality = 'alta' | 'basica';

export interface WordTiming {
  palavra: string;
  inicio: number;
  fim: number;
}

export interface StoryboardObject {
  id: string;
  asset: string;
  variante?: string;
  pos?: [number, number] | [number, number, number];
  giro?: number;
  escala?: number;
  opacidade?: number;
  aparece?: number;
  some?: number;
  params?: Record<string, unknown>;
  etapa?: Array<[number, number]>;
  movimentos?: Array<{ de: number; ate: number; para: [number, number] }>;
  viraPara?: Array<{ em: number; alvo: string | number; rapido?: boolean }>;
  anim?: {
    pos?: Array<[number, [number, number, number]]>;
    giro?: Array<[number, number]>;
    gira?: number;
    eixo?: 'x' | 'y' | 'z';
    oscila?: { eixo?: 'x' | 'y' | 'z'; amp?: number; freq?: number };
    escala?: Array<[number, number]>;
    pulsa?: number;
  };
}

export interface StoryboardCharacter {
  id: string;
  preset: string;
  pos?: [number, number] | [number, number, number];
  giro?: number;
  escala?: number;
  overrides?: Record<string, unknown>;
  movimentos?: Array<{ de: number; ate: number; para: [number, number]; clip?: string }>;
  viraPara?: Array<{ em: number; alvo: string | number; rapido?: boolean }>;
  acoes?: Array<{
    clip: string;
    de: number;
    ate: number;
    camada?: number;
    velocidade?: number;
    expressao?: string;
    mascara?: string;
    suavizacao?: number;
    fala?: boolean;
    params?: Record<string, unknown>;
  }>;
}

export interface StoryboardFlow {
  material: string;
  modo?: 'queda' | 'jato' | 'sobe' | 'caminho';
  origem?: [number, number, number] | { ancora: string; desloca?: [number, number, number] };
  destino?: [number, number, number] | { ancora: string; desloca?: [number, number, number] };
  caminho?: Array<[number, number, number]>;
  taxa?: number;
  tamanho?: number;
  dispersao?: number;
  espalha?: number;
  vida?: number;
  arco?: number;
  velocidade?: number;
  subida?: number;
  de?: number;
  ate?: number;
}

export interface StoryboardTrail {
  seguir: string;
  largura?: number;
  altura?: number;
  cor?: string;
  recuo?: number;
  lateral?: number;
  base?: number;
  brilho?: boolean;
  de?: number;
  ate?: number;
}

export interface StoryboardCamera {
  tipo: 'enquadrar' | 'fixa' | 'travelling';
  alvo?: string;
  plano?: 'geral' | 'medio' | 'close' | 'topo';
  angulo?: number;
  elevacao?: number;
  deriva?: number;
  aproxima?: number;
  fov?: number;
  olhaDesloca?: [number, number, number];
  pos?: [number, number, number];
  olha?: string | [number, number, number];
  easing?: 'linear' | 'smooth';
  de?: { pos: [number, number, number]; olha: string | [number, number, number]; fov?: number };
  para?: { pos: [number, number, number]; olha?: string | [number, number, number]; fov?: number };
}

export interface StoryboardText {
  texto: string;
  de?: number;
  ate?: number;
  estilo?: 'titulo' | 'destaque' | 'pergunta' | 'rodape';
}

export interface StoryboardElement {
  tipo: 'seta' | 'icone' | 'etiqueta';
  direcao?: 'direita' | 'esquerda' | 'cima' | 'baixo' | 'horizontal' | 'vertical';
  icone?: string;
  texto?: string;
  pos?: [number, number];
  ancora?: string;
  alturaRel?: number;
  y?: number;
  dx?: number;
  dy?: number;
  tamanho?: number;
  cor?: string;
  ponto?: string;
  rotacao?: number;
  pulsa?: boolean;
  balanca?: boolean;
  de?: number;
  ate?: number;
}

export interface StoryboardEffect {
  tipo: 'pretoebranco' | 'zoom' | 'tremor';
  de: number;
  ate: number;
  zoom?: number;
  para?: number;
  intensidade?: number;
}

export interface StoryboardScene {
  inicio: number;
  fim: number;
  transicao?: 'corte' | 'flash' | 'fade';
  ambiente?: {
    fundo?: string;
    horario?: string;
    chao?: string;
    clima?: string;
  };
  objetos?: StoryboardObject[];
  personagens?: StoryboardCharacter[];
  fluxos?: StoryboardFlow[];
  rastros?: StoryboardTrail[];
  camera?: StoryboardCamera;
  textos?: StoryboardText[];
  elementos?: StoryboardElement[];
  efeitos?: StoryboardEffect[];
}

export interface Storyboard {
  versao?: number;
  titulo: string;
  formato?: {
    largura?: number;
    altura?: number;
    fps?: number;
  };
  duracao: number;
  audio?: string;
  palavras?: string;
  qualidade?: VideoQuality;
  legendas?: {
    ativo?: boolean;
    palavrasPorBloco?: number;
    maiusculas?: boolean;
    corDestaque?: string;
    tamanho?: number;
    posicaoY?: number;
  };
  ambiente?: {
    horario?: string;
    fundo?: string;
    chao?: string;
    clima?: string;
  };
  cenas: StoryboardScene[];
}

export interface PostagemInfo {
  titulo: string;
  legenda: string;
  hashtags: string[];
  comentarioFixado: string;
}

export interface ValidationSummary {
  ok: boolean;
  erros: string[];
  avisos: string[];
  animDensity: number;
  sceneCount: number;
}

export interface GeneratedVideoProject {
  id: string;
  titulo: string;
  prompt: string;
  narracao: string;
  storyboard: Storyboard;
  palavras: WordTiming[];
  audioUrl: string | null;
  postagem: PostagemInfo;
  validation: ValidationSummary;
  createdAt: string;
}

export interface GenerateProgressEvent {
  type: 'progress' | 'complete' | 'error';
  step?: 'script' | 'voice' | 'sync';
  message?: string;
  project?: GeneratedVideoProject;
  error?: string;
}
