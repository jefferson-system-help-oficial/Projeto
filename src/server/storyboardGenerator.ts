import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type {
  AspectRatio,
  GeneratedVideoProject,
  PostagemInfo,
  Storyboard,
  StoryboardCharacter,
  StoryboardFlow,
  StoryboardObject,
  StoryboardScene,
  ValidationSummary,
  WordTiming,
} from '../types/video.ts';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const VALID_PRESETS = new Set([
  'construtor',
  'engenheiro',
  'engenheira',
  'servente',
  'homem',
  'mulher',
  'velhinho',
  'velhinha',
  'crianca',
  'menina',
  'motorista',
  'cientista',
  'medico',
  'medica',
  'chef',
  'astronauta',
  'executivo',
  'executiva',
  'professor',
  'professora',
  'mecanico',
  'atleta',
  'apresentador',
  'programador',
  'agricultor',
  'bombeiro',
  'policial',
  'juiz',
  'estudante',
  'golpista',
]);

const VALID_CLIPS = new Set([
  'idle',
  'walk',
  'run',
  'wave',
  'point',
  'talk',
  'hammer',
  'carry',
  'push',
  'dig',
  'cheer',
  'surprised',
  'think',
  'look_around',
  'nod',
  'shake_head',
  'shrug',
  'crouch',
  'sit',
  'read_clipboard',
]);

const VALID_EXPRESSIONS = new Set([
  'neutral',
  'happy',
  'laugh',
  'sad',
  'angry',
  'surprised',
  'worried',
  'thinking',
  'sleepy',
]);

const VALID_SCENERY = new Set([
  'casa_simples',
  'casa_colonial',
  'sobrado',
  'casa_moderna',
  'predio_apartamentos',
  'arranha_ceu',
  'loja',
  'galpao',
  'ponte_viga',
  'arvore_redonda',
  'arvore_frutifera',
  'arvore_pinheiro',
  'palmeira',
  'arbusto',
  'rua_reta',
  'cruzamento',
  'chao',
  'campo_futebol',
  'carro_sedan',
  'carro_hatch',
  'onibus',
  'caminhao_cacamba',
  'betoneira',
  'rolo_compressor',
  'vibroacabadora',
  'espargidor',
  'cone',
  'barreira',
  'pilha_tijolos',
  'saco_cimento',
  'carrinho_mao',
  'escada',
  'poste_luz',
  'semaforo',
  'placa_pare',
  'banco',
  'cerca',
  'muro',
  'hidrante',
  'lixeira',
  'caixa_madeira',
  'bueiro',
  'casa_obra',
  'predio_estrutura',
  'rua_camadas',
  'corte_terreno',
  'guindaste',
  'forma',
  'tubo',
  'engrenagem',
  'helice',
  'esteira',
  'monte',
  'tanque',
  'misturador',
  'escavadeira',
  'fabrica_processo',
  'turbina_eolica',
  'painel_solar',
  'barragem_hidreletrica',
  'atomo',
  'molecula_dna',
  'microscopio',
  'bancada_quimica',
  'motor_pistao',
  'bateria_energia',
  'foguete',
  'planeta_terra',
  'satelite',
  'servidor_rack',
  'computador_setup',
  'smartphone_gigante',
  'robo_ia',
  'antena_torre',
  'coracao_3d',
  'cerebro_3d',
  'ambulancia',
  'leito_hospital',
  'grafico_barras',
  'cofre_banco',
  'moeda_pilha',
  'aviao',
  'navio_carga',
  'trem_metro',
  'cozinha_fogao',
  'geladeira',
  'elevador',
  'piramide',
  'castelo_torre',
  'vulcao',
  'nuvem_chuva',
  'escudo_digital',
  'cadeado_senha',
  'tela_site',
  'composto',
  'cartao_banco',
  'mensagem_alerta',
  'chave_ouro',
  'malware_bug',
  'lupa_busca',
  'camera_seguranca',
  'chip_processador',
  'qr_code_3d',
  'drone',
  'presente_caixa',
  'trofeu',
  'placa_alerta_3d',
  'balanca_justica',
  'carrinho_compras',
  'lousa_quadro',
  'livro_aberto',
  'camera_foto',
  'caixa_som',
  'mesa_escritorio',
  'sofa_sala',
  'tv_tela',
  'cama_quarto',
  'relogio_parede',
  'helicoptero',
  'moto',
  'bicicleta',
  'submarino',
  'pula_pula',
]);

const MACHINE_ASSETS = new Set([
  'escavadeira',
  'esteira',
  'misturador',
  'engrenagem',
  'helice',
  'fabrica_processo',
  'betoneira',
  'turbina_eolica',
  'painel_solar',
  'barragem_hidreletrica',
  'atomo',
  'molecula_dna',
  'bancada_quimica',
  'motor_pistao',
  'foguete',
  'planeta_terra',
  'satelite',
  'servidor_rack',
  'computador_setup',
  'smartphone_gigante',
  'robo_ia',
  'antena_torre',
  'coracao_3d',
  'cerebro_3d',
  'ambulancia',
  'leito_hospital',
  'aviao',
  'navio_carga',
  'cozinha_fogao',
  'castelo_torre',
  'vulcao',
  'nuvem_chuva',
  'escudo_digital',
  'cadeado_senha',
  'tela_site',
  'cartao_banco',
  'mensagem_alerta',
  'chave_ouro',
  'malware_bug',
  'lupa_busca',
  'camera_seguranca',
  'chip_processador',
  'qr_code_3d',
  'drone',
  'trofeu',
  'placa_alerta_3d',
  'balanca_justica',
  'livro_aberto',
  'camera_foto',
  'caixa_som',
  'tv_tela',
  'relogio_parede',
  'helicoptero',
  'submarino',
  'pula_pula',
]);

const VALID_FUNDOS = new Set([
  'campo',
  'cidade',
  'floresta',
  'deserto',
  'litoral',
  'industrial',
  'interior',
  'espaco',
  'oceano',
  'estudio',
]);

const VALID_CHAOS = new Set([
  'grama',
  'terra',
  'areia',
  'concreto',
  'asfalto',
  'madeira',
  'piso',
  'espaco',
  'oceano',
  'estudio',
]);

const VALID_HORARIOS = new Set(['dia', 'tarde', 'nublado', 'chuva', 'noite']);

const VALID_MATERIAIS = new Set([
  'pedra',
  'brita',
  'areia',
  'terra',
  'concreto',
  'asfalto',
  'agua',
  'fumaca',
  'vapor',
  'poeira',
  'ar',
  'bolha',
  'neve',
  'eletricidade',
  'luz',
  'fagulha',
  'fogo',
]);

const VALID_ICONES = new Set([
  'x',
  'v',
  'alerta',
  'interrogacao',
  'exclamacao',
  'coracao',
  'estrela',
  'lampada',
  'relogio',
  'dinheiro',
  'fogo',
  'proibido',
  'raio',
]);

const VALID_DIRS = new Set([
  'direita',
  'esquerda',
  'cima',
  'baixo',
  'horizontal',
  'vertical',
]);

let cachedCatalogSummary: string | null = null;

function getCatalogSummary(): string {
  if (cachedCatalogSummary) return cachedCatalogSummary;
  try {
    const resumoPath = path.resolve(process.cwd(), 'src/pack/catalog/RESUMO.md');
    cachedCatalogSummary = fs.readFileSync(resumoPath, 'utf8');
    return cachedCatalogSummary;
  } catch {
    return '';
  }
}

export function extractIdeaAndDuration(
  rawPrompt: string,
  fallbackDuration: number,
): { idea: string; durationSec: number } {
  let durationSec = fallbackDuration;
  const totalDurMatch = rawPrompt.match(
    /(?:exatamente|dura[çc][ãa]o(?:\s+total)?(?:\s+de)?|v[íi]deo(?:\s+\w+){0,3}\s+de)\s*(\d{2,3})\s*(?:segundos|segundo|seg|s)\b/i,
  );
  const durMatch = totalDurMatch || rawPrompt.match(/(\d{2,3})\s*(?:segundos|segundo|seg|s)\b/i);
  if (durMatch) {
    const parsed = Number(durMatch[1]);
    if (parsed >= 10 && parsed <= 120) {
      durationSec = parsed;
    }
  }

  let idea = rawPrompt.trim();
  const isStructuredScript = /(?:CENA\s*\d|Narra[çc][ãa]o\s*:|INSTRU[ÇC][ÕO]ES)/i.test(rawPrompt);
  if (!isStructuredScript) {
    const sobreMatch = rawPrompt.match(/sobre\s*:?\s*(.+?)(?:\n|Voz:|Modo:|$)/i);
    if (sobreMatch && sobreMatch[1].trim().length > 4 && rawPrompt.length < 240) {
      idea = sobreMatch[1].trim();
    }
  }
  return { idea, durationSec };
}

function getDimensions(aspectRatio: AspectRatio): { largura: number; altura: number } {
  if (aspectRatio === '16:9') return { largura: 1920, altura: 1080 };
  if (aspectRatio === '1:1') return { largura: 1080, altura: 1080 };
  return { largura: 1080, altura: 1920 };
}

function buildSystemInstruction(): string {
  const catalog = getCatalogSummary();
  return `Você é o Diretor Criativo e Engenheiro de Storyboard do Pack de Vídeos 3D Explicativos (Three.js low-poly).
Sua missão é transformar a ideia do usuário em um vídeo 3D explicativo completo, dinâmico, colorido e viral em português do Brasil.

REGRAS DE ROTEIRO VIRAL:
- Gancho imediato nos primeiros 3 segundos (pergunta instigante, crença errada ou número surpreendente). Sem "oi pessoal" e sem nome de canal.
- Fale com "você" em cadeia problema -> solução, com frases curtas (até ~15 palavras por frase), fáceis de falar em voz alta.
- Escreva números por extenso (ex: "vinte centímetros", "cinco camadas") e evite símbolos como %, R$, °C (escreva "por cento", "reais", "graus").
- Volume de texto falado proporcional à duração (~2,4 palavras por segundo).
- Fechamento paga o gancho inicial e termina com UMA pergunta específica e fácil de responder nos comentários.

REGRAS DO MOTOR 3D (OBRIGATÓRIO SEGUIR À RISCA):
1. CENAS & RITMO:
   - Se o usuário já fornecer roteiro dividido por cenas (ex: CENA 1, CENA 2..., horários como 0-10s, 10-20s e "Narração:" explícita), SIGA FIELMENTE as cenas, tempos aproximados, falas exatas na "narracao" e textos pedidos na tela!
   - Caso o usuário dê apenas um tema curto, divida o vídeo em cenas contínuas de 3 a 5,5 segundos cada (inicio e fim consecutivos, começando em 0 e terminando em duracao).
   - Varie câmera a cada cena (plano geral -> close no processo -> meio -> topo ou travelling) para manter retenção.
2. CENÁRIO & COERÊNCIA TEMÁTICA (REGRA DE OURO):
   - Escolha o fundo e os personagens 100% coerentes com o tema do vídeo:
     * Espaço / Astronomia: fundo "espaco", personagem "astronauta" ou "cientista", assets "foguete", "planeta_terra" (variantes: marte, saturno, lua), "satelite".
     * Saúde / Corpo humano: fundo "estudio" ou "interior", personagens "medico"/"medica"/"atleta", assets "coracao_3d", "cerebro_3d", "leito_hospital", "ambulancia", "microscopio".
     * Ciência / Química / Física: fundo "estudio" ou "interior", personagem "cientista", assets "atomo", "molecula_dna", "bancada_quimica", "microscopio".
     * Tecnologia / IA / Segurança Digital / Golpes / Redes: fundo "estudio" ou "interior" ou "cidade", personagens "programador"/"estudante"/"policial"/"golpista"/"mulher"/"homem", assets "smartphone_gigante", "mensagem_alerta" (variantes: perigo, premio, seguro), "tela_site" (variantes: falso, seguro), "escudo_digital", "cadeado_senha" (etapa 0->1 tranca!), "chave_ouro", "cartao_banco", "malware_bug", "lupa_busca", "placa_alerta_3d", "camera_seguranca", "qr_code_3d", "chip_processador", "robo_ia", "servidor_rack", "computador_setup", "drone", "antena_torre".
     * Finanças / Comércio / Justiça: fundo "estudio" ou "cidade" ou "interior", personagem "executivo"/"executiva"/"juiz", assets "grafico_barras", "cofre_banco", "moeda_pilha", "cartao_banco", "carrinho_compras", "presente_caixa" (etapa 0->1 abre), "trofeu", "balanca_justica", "arranha_ceu".
     * Energia / Mecânica / Motores: fundo "campo" ou "industrial" ou "estudio", personagem "engenheiro"/"engenheira"/"mecanico", assets "barragem_hidreletrica", "turbina_eolica", "painel_solar", "motor_pistao", "bateria_energia", "engrenagem".
     * Culinária / Casa / Interior / Dia a dia: fundo "interior", personagem "chef"/"homem"/"mulher"/"estudante", assets "cozinha_fogao", "geladeira", "elevador", "mesa_escritorio", "sofa_sala", "tv_tela", "cama_quarto", "relogio_parede", "caixa_som", "camera_foto", "livro_aberto", "lousa_quadro".
     * Aviação / Logística / Transporte: fundo "cidade" ou "litoral" ou "campo" ou "oceano", personagem "motorista"/"policial"/"engenheiro", assets "aviao", "helicoptero", "moto", "bicicleta", "submarino", "navio_carga", "trem_metro", "onibus", "carro_sedan", "drone".
     * História / Natureza / Clima: fundo "deserto" (para "piramide"), "floresta"/"campo" (para "castelo_torre", "vulcao", "nuvem_chuva"), "oceano" (para "submarino", "navio_carga"), personagem "professor"/"professora"/"agricultor"/"bombeiro".
   - Use ambiente.fundo APENAS dentre: campo, cidade, floresta, deserto, litoral, industrial, interior, espaco, oceano, estudio.
   - Use ambiente.horario APENAS dentre: dia, tarde, nublado, chuva, noite (use "noite" para momentos de perigo, escuridão ou destaque neon!). Use ambiente.clima ("limpo" | "chuva") e ambiente.chao opcionalmente.
   - Povoar a cena com objetos coerentes e mobiliário/detalhes para parecer um mundo rico, sem objetos soltos fora do tema.
3. ANIMAÇÃO OBRIGATÓRIA EM TODA CENA (PELO MENOS 2 TIPOS POR CENA além de câmera e fala):
   - movimento: objetos ou personagens com "movimentos": [{ "de": t0, "ate": t1, "para": [x, z] }]
   - fluxo: "fluxos" com material (pedra, brita, areia, terra, concreto, asfalto, agua, fumaca, vapor, poeira, ar, bolha, neve, eletricidade, luz, fagulha, fogo), origem e destino (ou caminho)
   - rastro: "rastros" seguindo objeto que tem movimentos
   - transformação: "etapa": [[t0, 0], [t1, 1]] em casa_obra, predio_estrutura, rua_camadas, corte_terreno, guindaste, caminhao_cacamba, monte, tanque, bateria_energia, grafico_barras, cofre_banco, moeda_pilha, geladeira, elevador, barragem_hidreletrica, cadeado_senha, escudo_digital, presente_caixa; ou "aparece"/"some"; ou "anim" ({ gira, oscila, pos, escala, pulsa })
   - máquina/modelo vivo: todos os assets animados (turbina_eolica, foguete, planeta_terra, satelite, atomo, molecula_dna, motor_pistao, servidor_rack, robo_ia, coracao_3d, cerebro_3d, aviao, helicoptero, submarino, drone, cartao_banco, mensagem_alerta, chave_ouro, malware_bug, lupa_busca, camera_seguranca, chip_processador, qr_code_3d, trofeu, placa_alerta_3d, balanca_justica, livro_aberto, camera_foto, caixa_som, tv_tela, relogio_parede, vulcao, nuvem_chuva, escavadeira, esteira, misturador, engrenagem, helice, fabrica_processo, betoneira) animam automaticamente!
   - ação do personagem: clip em walk, run, wave, point, hammer, carry, push, dig, cheer, surprised, think, crouch, sit, read_clipboard. Pode usar "overrides": { "held": { "R": "smartphone" | "credit_card" | "magnifying_glass" | "shield" | "key" | "laptop" | "tablet" | "book" | "microphone" } } para colocar objetos na mão do personagem!
4. PERSONAGENS & CÂMERA (EVITE ERROS DE ENQUADRAMENTO):
   - Coloque personagens em MAIS DA METADE das cenas.
   - Quem fala deve ter acoes com { "clip": "talk", "fala": true, "de": ..., "ate": ... } e "viraPara": [{ "em": inicio, "alvo": "camera" }].
   - ATENÇÃO CRÍTICA: Na câmera "enquadrar", angulo: 0 significa "na frente do alvo". Se o personagem está na frente de uma parede/casa/objeto grande, coloque o objeto em z = -5 a -10 e o personagem em z = 2 com giro: 0, para a câmera nunca ficar atrás do cenário!
   - CRIAÇÃO DE DETALHES 3D QUE NÃO EXISTEM NO CATÁLOGO: Sempre que o usuário pedir um detalhe/objeto muito específico que NÃO esteja pronto no catálogo, USE o asset "composto" com params.partes: [{ tipo: "caixa"|"cilindro"|"esfera"|"cone"|"toro"|"capsula", pos: [x,y,z], rot: [rx,ry,rz], tamanho: [lx,ly,lz], cor: "#hex", brilho: true/false, emissivo: true/false, opacidade: 0.1..1 }] para modelar esse objeto 3D multi-peças com fidelidade! Você também pode combinar com "forma", "tubo" e "fluxos".
5. TEXTOS & ELEMENTOS NA TELA:
   - Primeira cena (primeiros 3s): inclua 1 texto com estilo "titulo" (<= 30 caracteres).
   - Máximo 1 a 2 textos "destaque" no meio do vídeo com dado/rótulo curto (<= 28 caracteres).
   - Última cena: inclua 1 texto com estilo "pergunta" contendo a pergunta final com "?".
   - Use elementos ("seta", "icone", "etiqueta") com moderação apenas onde ajudam a explicar. Ícones válidos: x, v, alerta, interrogacao, exclamacao, coracao, estrela, lampada, relogio, dinheiro, fogo, proibido, raio. Direções de seta válidas: direita, esquerda, cima, baixo, horizontal, vertical.
   - Efeitos válidos: pretoebranco (para problemas/erros), zoom, tremor.

CATÁLOGO COMPLETO DISPONÍVEL:
${catalog}

FORMATO DE SAÍDA JSON OBRIGATÓRIO:
Retorne APENAS um objeto JSON válido com:
{
  "titulo": "Título curto e chamativo",
  "narracao": "Texto completo falado contínuo sem colchetes ou marcadores de cena.",
  "ambienteGeral": { "fundo": "cidade", "horario": "dia" },
  "cenas": [
    {
      "inicio": 0,
      "fim": 4.2,
      "transicao": "corte",
      "ambiente": { "fundo": "cidade", "horario": "dia" },
      "objetos": [ { "id": "obj1", "asset": "rua_reta", "pos": [0,0,0], "giro": 0 } ],
      "personagens": [ { "id": "p1", "preset": "engenheiro", "pos": [0,0,4], "giro": 0, "viraPara": [{"em":0,"alvo":"camera"}], "acoes": [{"clip":"talk","de":0,"ate":4.2,"fala":true,"expressao":"happy"}] } ],
      "fluxos": [],
      "rastros": [],
      "camera": { "tipo": "enquadrar", "alvo": "p1", "plano": "medio", "angulo": 12, "deriva": 8, "aproxima": 0.92 },
      "textos": [ { "texto": "COMO ISSO FUNCIONA?", "de": 0.2, "ate": 3.2, "estilo": "titulo" } ],
      "elementos": [],
      "efeitos": []
    }
  ],
  "postagem": {
    "titulo": "Título para Shorts/Reels/TikTok",
    "legenda": "Descrição curta envolvente para postar o vídeo.",
    "hashtags": ["#curiosidades", "#3d", "#explicativo"],
    "comentarioFixado": "Mesma pergunta do final para gerar comentários?"
  }
}`;
}

function makeFallbackShapeObject(id: string, pos: [number, number, number]): StoryboardObject {
  return {
    id,
    asset: 'forma',
    pos,
    params: { tipo: 'caixa', tamanho: [1.8, 1.8, 1.8], cor: '#3d6fb6', brilho: true },
    anim: { oscila: { eixo: 'y', amp: 0.15, freq: 0.5 } },
  };
}

function sanitizeScene(
  rawScene: StoryboardScene,
  index: number,
  totalScenes: number,
  defaultEnv: { fundo: string; horario: string },
  title: string,
): StoryboardScene {
  const inicio = Math.max(0, Number(rawScene.inicio) || 0);
  const fim = Math.max(inicio + 1.5, Number(rawScene.fim) || inicio + 4);

  const fundo = VALID_FUNDOS.has(rawScene.ambiente?.fundo || '')
    ? rawScene.ambiente!.fundo!
    : defaultEnv.fundo;
  const horario = VALID_HORARIOS.has(rawScene.ambiente?.horario || '')
    ? rawScene.ambiente!.horario!
    : defaultEnv.horario;
  const chao = VALID_CHAOS.has(rawScene.ambiente?.chao || '') ? rawScene.ambiente!.chao : undefined;
  const clima =
    rawScene.ambiente?.clima === 'chuva' || rawScene.ambiente?.clima === 'limpo'
      ? rawScene.ambiente.clima
      : undefined;

  const usedIds = new Set<string>();
  const ensureUniqueId = (prefix: string, candidate?: string) => {
    let base = (candidate || prefix).replace(/[^a-zA-Z0-9_-]/g, '') || prefix;
    let name = base;
    let n = 2;
    while (usedIds.has(name)) {
      name = `${base}_${n++}`;
    }
    usedIds.add(name);
    return name;
  };

  const objetos: StoryboardObject[] = (Array.isArray(rawScene.objetos) ? rawScene.objetos : []).map((o, idx) => {
    const id = ensureUniqueId(`obj${idx + 1}`, o.id);
    const asset = VALID_SCENERY.has(o.asset) ? o.asset : 'forma';
    const cleanPos: [number, number] | [number, number, number] = Array.isArray(o.pos)
      ? o.pos.length >= 3
        ? [Number(o.pos[0]) || 0, Number(o.pos[1]) || 0, Number(o.pos[2]) || 0]
        : [Number(o.pos[0]) || 0, Number(o.pos[1]) || 0]
      : [0, 0, 0];

    const cleaned: StoryboardObject = {
      id,
      asset,
      pos: cleanPos,
      giro: typeof o.giro === 'number' ? o.giro : undefined,
      escala: typeof o.escala === 'number' && o.escala > 0.05 && o.escala < 10 ? o.escala : undefined,
      opacidade: typeof o.opacidade === 'number' ? Math.min(1, Math.max(0.05, o.opacidade)) : undefined,
      params:
        asset !== o.asset
          ? { tipo: 'caixa', tamanho: [2, 2, 2], cor: '#4d7ec7', brilho: true }
          : o.params,
      variante: asset === o.asset ? o.variante : undefined,
    };

    if (typeof o.aparece === 'number') {
      cleaned.aparece = Math.min(fim - 0.3, Math.max(inicio, o.aparece));
    }
    if (typeof o.some === 'number') {
      cleaned.some = Math.min(fim, Math.max(inicio + 0.3, o.some));
    }
    if (Array.isArray(o.etapa) && o.etapa.length >= 2) {
      cleaned.etapa = o.etapa.map(([t, v]) => [
        Math.min(fim, Math.max(inicio, Number(t) || inicio)),
        Math.min(1, Math.max(0, Number(v) || 0)),
      ]);
    }
    if (Array.isArray(o.movimentos) && o.movimentos.length > 0) {
      cleaned.movimentos = o.movimentos
        .map((m) => {
          const de = Math.min(fim - 0.2, Math.max(inicio, Number(m.de) || inicio));
          const ate = Math.min(fim, Math.max(de + 0.2, Number(m.ate) || fim));
          return {
            de,
            ate,
            para: [Number(m.para?.[0]) || 0, Number(m.para?.[1]) || 0] as [number, number],
          };
        })
        .slice(0, 6);
    }
    if (o.anim && typeof o.anim === 'object') {
      const rawAnim = o.anim as Record<string, unknown>;
      const cleanAnim: NonNullable<StoryboardObject['anim']> = {};
      if (Array.isArray(rawAnim.pos) && rawAnim.pos.length > 0) {
        if (typeof rawAnim.pos[0] === 'number') {
          cleanAnim.pos = [
            [inicio, [Number(rawAnim.pos[0]) || 0, Number(rawAnim.pos[1]) || 0, Number(rawAnim.pos[2]) || 0]],
          ];
        } else {
          const pts = rawAnim.pos
            .filter((item): item is unknown[] => Array.isArray(item) && item.length >= 2)
            .map((item) => {
              const kt = Math.min(fim, Math.max(inicio, Number(item[0]) || inicio));
              const vec: [number, number, number] = Array.isArray(item[1])
                ? [Number(item[1][0]) || 0, Number(item[1][1]) || 0, Number(item[1][2]) || 0]
                : [Number(item[1]) || 0, Number(item[2]) || 0, Number(item[3]) || 0];
              return [kt, vec] as [number, [number, number, number]];
            });
          if (pts.length > 0) cleanAnim.pos = pts;
        }
      }
      const sanitizeScalarKeys = (arr: unknown): Array<[number, number]> | undefined => {
        if (!Array.isArray(arr) || !arr.length) return undefined;
        const pts = arr
          .filter((item): item is unknown[] => Array.isArray(item) && item.length >= 2)
          .map((item) => [
            Math.min(fim, Math.max(inicio, Number(item[0]) || inicio)),
            Number(item[1]) || 0,
          ] as [number, number]);
        return pts.length > 0 ? pts : undefined;
      };
      if (rawAnim.giro !== undefined) cleanAnim.giro = sanitizeScalarKeys(rawAnim.giro);
      if (rawAnim.escala !== undefined) cleanAnim.escala = sanitizeScalarKeys(rawAnim.escala);
      if (typeof rawAnim.gira === 'number' && Number.isFinite(rawAnim.gira)) cleanAnim.gira = rawAnim.gira;
      if (rawAnim.eixo === 'x' || rawAnim.eixo === 'y' || rawAnim.eixo === 'z') cleanAnim.eixo = rawAnim.eixo;
      if (typeof rawAnim.pulsa === 'number' && Number.isFinite(rawAnim.pulsa)) cleanAnim.pulsa = rawAnim.pulsa;
      if (rawAnim.oscila && typeof rawAnim.oscila === 'object') {
        const osc = rawAnim.oscila as { eixo?: unknown; amp?: unknown; freq?: unknown };
        cleanAnim.oscila = {
          eixo: osc.eixo === 'x' || osc.eixo === 'y' || osc.eixo === 'z' ? osc.eixo : 'y',
          amp: typeof osc.amp === 'number' && Number.isFinite(osc.amp) ? osc.amp : 0.15,
          freq: typeof osc.freq === 'number' && Number.isFinite(osc.freq) ? osc.freq : 0.6,
        };
      }
      if (Object.keys(cleanAnim).length > 0) {
        cleaned.anim = cleanAnim;
      }
    }
    return cleaned;
  });

  if (objetos.length === 0) {
    objetos.push(makeFallbackShapeObject(ensureUniqueId('obj_base'), [0, 0, 0]));
  }

  const personagens: StoryboardCharacter[] = (
    Array.isArray(rawScene.personagens) ? rawScene.personagens : []
  ).map((p, idx) => {
    const id = ensureUniqueId(`char${idx + 1}`, p.id);
    const preset = VALID_PRESETS.has(p.preset) ? p.preset : 'engenheiro';
    const cleanPos: [number, number] | [number, number, number] = Array.isArray(p.pos)
      ? p.pos.length >= 3
        ? [Number(p.pos[0]) || 0, Number(p.pos[1]) || 0, Number(p.pos[2]) || 0]
        : [Number(p.pos[0]) || 0, Number(p.pos[1]) || 0]
      : [0, 0, 3];

    const movimentos = Array.isArray(p.movimentos)
      ? p.movimentos.map((m) => {
          const de = Math.min(fim - 0.2, Math.max(inicio, Number(m.de) || inicio));
          const ate = Math.min(fim, Math.max(de + 0.2, Number(m.ate) || fim));
          return {
            de,
            ate,
            para: [Number(m.para?.[0]) || 0, Number(m.para?.[1]) || 0] as [number, number],
            clip: m.clip && VALID_CLIPS.has(m.clip) ? m.clip : 'walk',
          };
        })
      : undefined;

    const acoes = Array.isArray(p.acoes)
      ? p.acoes.map((a) => {
          const de = Math.min(fim - 0.1, Math.max(inicio, Number(a.de) || inicio));
          const ate = Math.min(fim, Math.max(de + 0.1, Number(a.ate) || fim));
          return {
            clip: VALID_CLIPS.has(a.clip) ? a.clip : 'idle',
            de,
            ate,
            camada: a.camada === 1 ? 1 : 0,
            velocidade: typeof a.velocidade === 'number' ? a.velocidade : undefined,
            expressao:
              a.expressao && VALID_EXPRESSIONS.has(a.expressao) ? a.expressao : undefined,
            fala: Boolean(a.fala || a.clip === 'talk'),
          };
        })
      : [{ clip: 'point', de: inicio, ate: fim, camada: 0, fala: false }];

    const overrides =
      p.overrides && typeof p.overrides === 'object' ? (p.overrides as Record<string, unknown>) : undefined;

    return {
      id,
      preset,
      pos: cleanPos,
      giro: typeof p.giro === 'number' ? p.giro : 0,
      escala: typeof p.escala === 'number' && p.escala > 0.2 && p.escala < 4 ? p.escala : undefined,
      ...(overrides ? { overrides } : {}),
      movimentos,
      viraPara: Array.isArray(p.viraPara)
        ? p.viraPara.map((v) => ({
            em: Math.min(fim, Math.max(inicio, Number(v.em) || inicio)),
            alvo:
              typeof v.alvo === 'number' || v.alvo === 'camera' || usedIds.has(String(v.alvo))
                ? v.alvo
                : 'camera',
            rapido: Boolean(v.rapido),
          }))
        : [{ em: inicio, alvo: 'camera' }],
      acoes,
    };
  });

  const validEntityIds = new Set([
    ...objetos.map((o) => o.id),
    ...personagens.map((p) => p.id),
  ]);

  const fluxos: StoryboardFlow[] = (Array.isArray(rawScene.fluxos) ? rawScene.fluxos : [])
    .filter((f) => f && (f.origem || (Array.isArray(f.caminho) && f.caminho.length >= 2)))
    .map((f) => {
      const material = VALID_MATERIAIS.has(f.material) ? f.material : 'agua';
      const fixPoint = (pt: unknown): [number, number, number] | { ancora: string; desloca?: [number, number, number] } | undefined => {
        if (!pt) return undefined;
        if (Array.isArray(pt)) {
          return [Number(pt[0]) || 0, Number(pt[1]) || 0, Number(pt[2]) || 0];
        }
        if (typeof pt === 'object' && pt !== null && 'ancora' in pt) {
          const obj = pt as { ancora: string; desloca?: number[] };
          if (validEntityIds.has(obj.ancora)) {
            return {
              ancora: obj.ancora,
              desloca: Array.isArray(obj.desloca)
                ? [Number(obj.desloca[0]) || 0, Number(obj.desloca[1]) || 0, Number(obj.desloca[2]) || 0]
                : [0, 1, 0],
            };
          }
          return [0, 1.5, 0];
        }
        return undefined;
      };

      const rawCaminho = Array.isArray(f.caminho)
        ? f.caminho
            .filter((pt: unknown): pt is number[] => Array.isArray(pt) && pt.length >= 2)
            .map((pt) => [Number(pt[0]) || 0, Number(pt[1]) || 0, Number(pt[2]) || 0] as [number, number, number])
        : [];
      const caminho = rawCaminho.length >= 2 ? rawCaminho : undefined;

      const de = f.de !== undefined ? Math.min(fim - 0.1, Math.max(inicio, Number(f.de))) : inicio;
      const ate = f.ate !== undefined ? Math.min(fim, Math.max(de + 0.1, Number(f.ate))) : fim;

      return {
        ...f,
        material,
        caminho,
        modo: !caminho && f.modo === 'caminho' ? 'jato' : f.modo,
        origem: fixPoint(f.origem) || [0, 2, 0],
        destino: fixPoint(f.destino),
        de,
        ate,
      };
    });

  const movingObjIds = new Set(
    [...objetos, ...personagens]
      .filter((e) => Array.isArray(e.movimentos) && e.movimentos.length > 0)
      .map((e) => e.id),
  );

  const rastros = (Array.isArray(rawScene.rastros) ? rawScene.rastros : []).filter(
    (r) => r && movingObjIds.has(r.seguir),
  );

  // Guarantee animation density >= 2 types per scene
  let hasMotion =
    objetos.some((o) => (o.movimentos || []).length > 0) ||
    personagens.some((p) => (p.movimentos || []).length > 0);
  let hasFlow = fluxos.length > 0 || rastros.length > 0;
  let hasTransform = objetos.some(
    (o) => (o.etapa && o.etapa.length >= 2) || o.aparece !== undefined || o.some !== undefined || o.anim,
  );
  let hasMachine = objetos.some((o) => MACHINE_ASSETS.has(o.asset));
  let hasAction = personagens.some((p) =>
    (p.acoes || []).some((a) => !['talk', 'idle', 'look_around'].includes(a.clip)),
  );

  const animKindCount = () =>
    [hasMotion, hasFlow, hasTransform, hasMachine, hasAction].filter(Boolean).length;

  if (animKindCount() < 2) {
    const focusObj = objetos.find((o) => !['rua_reta', 'cruzamento', 'chao'].includes(o.asset)) || objetos[0];
    if (!hasTransform && focusObj) {
      if (!focusObj.anim) {
        focusObj.anim = { oscila: { eixo: 'y', amp: 0.12, freq: 0.6 } };
      }
      hasTransform = true;
    }
    if (animKindCount() < 2 && focusObj) {
      fluxos.push({
        material: 'luz',
        origem: { ancora: focusObj.id, desloca: [0, 1.4, 0] },
        destino: { ancora: focusObj.id, desloca: [0.8, 0.2, 0.8] },
        taxa: 16,
        de: inicio,
        ate: fim,
      });
      hasFlow = true;
    }
  }

  // Camera validation
  const firstId = personagens[0]?.id || objetos[0].id;
  let camera = rawScene.camera;
  if (!camera || !['enquadrar', 'fixa', 'travelling'].includes(camera.tipo)) {
    camera = {
      tipo: 'enquadrar',
      alvo: firstId,
      plano: index % 2 === 0 ? 'geral' : 'medio',
      angulo: (index * 25) % 60 - 20,
      deriva: 10,
      aproxima: 0.92,
    };
  } else if (camera.tipo === 'enquadrar') {
    const alvo = camera.alvo && validEntityIds.has(camera.alvo) ? camera.alvo : firstId;
    camera = {
      ...camera,
      alvo,
      plano: ['geral', 'medio', 'close', 'topo'].includes(camera.plano || '')
        ? camera.plano
        : 'medio',
    };
  } else if (camera.tipo === 'fixa') {
    const olha =
      Array.isArray(camera.olha) || (typeof camera.olha === 'string' && validEntityIds.has(camera.olha))
        ? camera.olha
        : firstId;
    camera = {
      ...camera,
      pos: Array.isArray(camera.pos) ? camera.pos : [8, 4, 10],
      olha,
    };
  } else if (camera.tipo === 'travelling') {
    const olhaA =
      Array.isArray(camera.de?.olha) ||
      (typeof camera.de?.olha === 'string' && validEntityIds.has(camera.de.olha))
        ? camera.de!.olha
        : firstId;
    const olhaB =
      Array.isArray(camera.para?.olha) ||
      (typeof camera.para?.olha === 'string' && validEntityIds.has(camera.para.olha))
        ? camera.para!.olha
        : olhaA;
    camera = {
      ...camera,
      de: { pos: camera.de?.pos || [10, 4, 12], olha: olhaA, fov: camera.de?.fov },
      para: { pos: camera.para?.pos || [4, 2.5, 7], olha: olhaB, fov: camera.para?.fov },
    };
  }

  const textos = (Array.isArray(rawScene.textos) ? rawScene.textos : [])
    .filter((t) => t && t.texto)
    .map((t) => {
      const de = t.de !== undefined ? Math.min(fim - 0.2, Math.max(inicio, Number(t.de))) : inicio + 0.2;
      const ate = t.ate !== undefined ? Math.min(fim, Math.max(de + 0.4, Number(t.ate))) : fim;
      const estilo = ['titulo', 'destaque', 'pergunta', 'rodape'].includes(t.estilo || '')
        ? t.estilo
        : 'destaque';
      return { texto: String(t.texto).slice(0, 80), de, ate, estilo };
    });

  if (index === 0 && !textos.some((t) => t.de < inicio + 3)) {
    textos.unshift({
      texto: title.slice(0, 32).toUpperCase(),
      de: inicio + 0.15,
      ate: Math.min(fim, inicio + 3.2),
      estilo: 'titulo',
    });
  }
  if (index === totalScenes - 1 && !textos.some((t) => /\?/.test(t.texto))) {
    textos.push({
      texto: 'O que você acha disso? Comente!',
      de: inicio + 0.2,
      ate: fim,
      estilo: 'pergunta',
    });
  }

  const elementos = (Array.isArray(rawScene.elementos) ? rawScene.elementos : [])
    .filter((e) => e && ['seta', 'icone', 'etiqueta'].includes(e.tipo))
    .map((e) => {
      const de = e.de !== undefined ? Math.min(fim - 0.1, Math.max(inicio, Number(e.de))) : inicio;
      const ate = e.ate !== undefined ? Math.min(fim, Math.max(de + 0.2, Number(e.ate))) : fim;
      const cleanEl = { ...e, de, ate };
      if (cleanEl.ancora && !validEntityIds.has(cleanEl.ancora)) {
        delete cleanEl.ancora;
        cleanEl.pos = [0.5, 0.35];
      }
      if (!cleanEl.ancora && !cleanEl.pos) {
        cleanEl.pos = [0.5, 0.35];
      }
      if (cleanEl.tipo === 'icone' && !VALID_ICONES.has(cleanEl.icone || '')) {
        cleanEl.icone = 'lampada';
      }
      if (cleanEl.tipo === 'seta' && !VALID_DIRS.has(cleanEl.direcao || '')) {
        cleanEl.direcao = 'baixo';
      }
      if (cleanEl.tipo === 'etiqueta' && !cleanEl.texto) {
        cleanEl.texto = 'Detalhe';
      }
      return cleanEl;
    });

  const efeitos = (Array.isArray(rawScene.efeitos) ? rawScene.efeitos : [])
    .filter((f) => f && ['pretoebranco', 'zoom', 'tremor'].includes(f.tipo))
    .map((f) => {
      const de = Math.min(fim - 0.2, Math.max(inicio, Number(f.de) || inicio));
      const ate = Math.min(fim, Math.max(de + 0.2, Number(f.ate) || fim));
      return { ...f, de, ate };
    });

  return {
    inicio: Number(inicio.toFixed(2)),
    fim: Number(fim.toFixed(2)),
    transicao: ['corte', 'flash', 'fade'].includes(rawScene.transicao || '')
      ? rawScene.transicao
      : 'corte',
    ambiente: { fundo, horario, ...(chao ? { chao } : {}), ...(clima ? { clima } : {}) },
    objetos,
    personagens,
    fluxos,
    rastros,
    camera,
    textos,
    elementos,
    efeitos,
  };
}

function rescaleTimestamp(t: number, oldDur: number, newDur: number): number {
  if (oldDur <= 0) return t;
  return Number(((t / oldDur) * newDur).toFixed(2));
}

function rescaleStoryboard(sb: Storyboard, newDur: number): Storyboard {
  const oldDur = sb.duracao || sb.cenas[sb.cenas.length - 1]?.fim || newDur;
  if (Math.abs(oldDur - newDur) < 0.15) {
    return { ...sb, duracao: Number(newDur.toFixed(2)) };
  }
  const s = (t: number) => rescaleTimestamp(t, oldDur, newDur);
  const cenas = sb.cenas.map((c, idx) => {
    const cStart = idx === 0 ? 0 : s(c.inicio);
    const cEnd = idx === sb.cenas.length - 1 ? Number(newDur.toFixed(2)) : s(c.fim);
    return {
      ...c,
      inicio: cStart,
      fim: Math.max(cStart + 0.5, cEnd),
      objetos: c.objetos?.map((o) => ({
        ...o,
        aparece: o.aparece !== undefined ? s(o.aparece) : undefined,
        some: o.some !== undefined ? s(o.some) : undefined,
        etapa: o.etapa?.map(([t, v]) => [s(t), v] as [number, number]),
        movimentos: o.movimentos?.map((m) => ({ ...m, de: s(m.de), ate: s(m.ate) })),
        viraPara: o.viraPara?.map((v) => ({ ...v, em: s(v.em) })),
        anim: o.anim
          ? {
              ...o.anim,
              pos: o.anim.pos?.map(([t, v]) => [s(t), v] as [number, [number, number, number]]),
              giro: o.anim.giro?.map(([t, v]) => [s(t), v] as [number, number]),
              escala: o.anim.escala?.map(([t, v]) => [s(t), v] as [number, number]),
            }
          : undefined,
      })),
      personagens: c.personagens?.map((p) => ({
        ...p,
        movimentos: p.movimentos?.map((m) => ({ ...m, de: s(m.de), ate: s(m.ate) })),
        viraPara: p.viraPara?.map((v) => ({ ...v, em: s(v.em) })),
        acoes: p.acoes?.map((a) => ({ ...a, de: s(a.de), ate: s(a.ate) })),
      })),
      fluxos: c.fluxos?.map((f) => ({
        ...f,
        de: f.de !== undefined ? s(f.de) : undefined,
        ate: f.ate !== undefined ? s(f.ate) : undefined,
      })),
      rastros: c.rastros?.map((r) => ({
        ...r,
        de: r.de !== undefined ? s(r.de) : undefined,
        ate: r.ate !== undefined ? s(r.ate) : undefined,
      })),
      textos: c.textos?.map((t) => ({
        ...t,
        de: t.de !== undefined ? s(t.de) : undefined,
        ate: t.ate !== undefined ? s(t.ate) : undefined,
      })),
      elementos: c.elementos?.map((e) => ({
        ...e,
        de: e.de !== undefined ? s(e.de) : undefined,
        ate: e.ate !== undefined ? s(e.ate) : undefined,
      })),
      efeitos: c.efeitos?.map((f) => ({
        ...f,
        de: s(f.de),
        ate: s(f.ate),
      })),
    };
  });

  // Ensure seamless scene boundaries
  for (let i = 1; i < cenas.length; i++) {
    cenas[i].inicio = cenas[i - 1].fim;
  }

  return {
    ...sb,
    duracao: Number(newDur.toFixed(2)),
    cenas,
  };
}

export function validateStoryboardSummary(sb: Storyboard): ValidationSummary {
  const erros: string[] = [];
  const avisos: string[] = [];
  let totalScore = 0;

  if (!sb.cenas.length) {
    erros.push('Nenhuma cena no storyboard.');
    return { ok: false, erros, avisos, animDensity: 0, sceneCount: 0 };
  }

  for (let i = 0; i < sb.cenas.length; i++) {
    const c = sb.cenas[i];
    const kinds = new Set<string>();
    const objs = c.objetos || [];
    const chars = c.personagens || [];

    if (objs.some((o) => (o.movimentos || []).length > 0) || chars.some((p) => (p.movimentos || []).length > 0)) {
      kinds.add('movimento');
    }
    if ((c.fluxos || []).length > 0 || (c.rastros || []).length > 0) {
      kinds.add('fluxo');
    }
    if (
      objs.some(
        (o) =>
          (o.etapa && o.etapa.some((k) => k[1] !== o.etapa![0][1])) ||
          o.aparece !== undefined ||
          o.some !== undefined ||
          o.anim,
      )
    ) {
      kinds.add('transformação');
    }
    if (objs.some((o) => MACHINE_ASSETS.has(o.asset))) {
      kinds.add('máquina');
    }
    if (chars.some((p) => (p.acoes || []).some((a) => !['talk', 'idle', 'look_around'].includes(a.clip)))) {
      kinds.add('ação');
    }

    const fala = chars.some((p) => (p.acoes || []).some((a) => a.clip === 'talk'));
    const camDin = Boolean(
      c.camera && (c.camera.deriva || (c.camera.aproxima && c.camera.aproxima !== 1) || c.camera.tipo === 'travelling'),
    );
    const score = kinds.size + (fala ? 0.5 : 0) + (camDin ? 0.5 : 0);
    totalScore += score;

    if (score < 2 && i > 0 && i < sb.cenas.length - 1) {
      avisos.push(`Cena ${i + 1}: pouca densidade de animação.`);
    }
  }

  const animDensity = Number((totalScore / sb.cenas.length).toFixed(1));
  return {
    ok: erros.length === 0,
    erros,
    avisos,
    animDensity,
    sceneCount: sb.cenas.length,
  };
}

function getWavInfo(wavBuffer: Buffer): { sampleRate: number; byteRate: number; dataStart: number; duration: number } {
  let sampleRate = 24000;
  let byteRate = 48000;
  let dataStart = 44;

  if (wavBuffer.length > 44 && wavBuffer.toString('ascii', 0, 4) === 'RIFF') {
    sampleRate = wavBuffer.readUInt32LE(24) || 24000;
    byteRate = wavBuffer.readUInt32LE(28) || sampleRate * 2;
    // Search for 'data' chunk
    let offset = 12;
    while (offset + 8 < wavBuffer.length) {
      const chunkId = wavBuffer.toString('ascii', offset, offset + 4);
      const chunkSize = wavBuffer.readUInt32LE(offset + 4);
      if (chunkId === 'data') {
        dataStart = offset + 8;
        break;
      }
      offset += 8 + chunkSize;
    }
  }
  const pcmBytes = Math.max(0, wavBuffer.length - dataStart);
  const duration = Math.max(1.5, pcmBytes / byteRate);
  return { sampleRate, byteRate, dataStart, duration };
}

function alignWordsToWav(narracao: string, wavBuffer: Buffer): { palavras: WordTiming[]; duration: number } {
  const words = narracao
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const { sampleRate, dataStart, duration } = getWavInfo(wavBuffer);
  if (words.length === 0) {
    return { palavras: [], duration };
  }

  // Detect active speech segments via 20ms RMS energy envelope
  const windowSamples = Math.max(160, Math.floor(sampleRate * 0.02));
  const totalSamples = Math.floor((wavBuffer.length - dataStart) / 2);
  const energies: number[] = [];

  for (let i = 0; i + windowSamples <= totalSamples; i += windowSamples) {
    let sumSq = 0;
    for (let j = 0; j < windowSamples; j++) {
      const sample = wavBuffer.readInt16LE(dataStart + (i + j) * 2) / 32768;
      sumSq += sample * sample;
    }
    energies.push(Math.sqrt(sumSq / windowSamples));
  }

  const maxRms = Math.max(0.01, ...energies);
  const threshold = maxRms * 0.06;

  // Find active window range (trim leading/trailing silence)
  let firstActive = 0;
  let lastActive = energies.length - 1;
  while (firstActive < energies.length && energies[firstActive] < threshold) firstActive++;
  while (lastActive > firstActive && energies[lastActive] < threshold) lastActive--;

  const startSec = Math.max(0, firstActive * 0.02 - 0.04);
  const endSec = Math.min(duration, Math.max(startSec + 0.8, (lastActive + 1) * 0.02 + 0.05));

  // Build weighted speech timeline across active windows
  const weights = words.map((w) => {
    const letters = w.replace(/[^\p{L}\p{N}]/gu, '').length;
    const base = Math.max(2, letters) + 1.5;
    const pause = /[.!?…]$/.test(w) ? 4.5 : /[,;:]$/.test(w) ? 2.2 : 0;
    return { base, total: base + pause };
  });

  const totalWeight = weights.reduce((acc, w) => acc + w.total, 0);
  const activeDur = endSec - startSec;

  const palavras: WordTiming[] = [];
  let cursor = startSec;
  for (let i = 0; i < words.length; i++) {
    const slotDur = (weights[i].total / totalWeight) * activeDur;
    const wordDur = Math.max(0.09, (weights[i].base / weights[i].total) * slotDur);
    const inicio = Number(cursor.toFixed(3));
    const fim = Number(Math.min(endSec, cursor + wordDur).toFixed(3));
    palavras.push({ palavra: words[i], inicio, fim });
    cursor += slotDur;
  }

  return { palavras, duration };
}

function alignWordsWithoutAudio(narracao: string, targetDuration: number): WordTiming[] {
  const words = narracao.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const weights = words.map((w) => {
    const letters = w.replace(/[^\p{L}\p{N}]/gu, '').length;
    const base = Math.max(2, letters) + 1.5;
    const pause = /[.!?…]$/.test(w) ? 4.0 : /[,;:]$/.test(w) ? 2.0 : 0;
    return { base, total: base + pause };
  });
  const totalWeight = weights.reduce((acc, w) => acc + w.total, 0);
  const usable = Math.max(1, targetDuration - 0.6);
  let cursor = 0.2;
  return words.map((word, i) => {
    const slotDur = (weights[i].total / totalWeight) * usable;
    const wordDur = Math.max(0.1, (weights[i].base / weights[i].total) * slotDur);
    const item = {
      palavra: word,
      inicio: Number(cursor.toFixed(3)),
      fim: Number((cursor + wordDur).toFixed(3)),
    };
    cursor += slotDur;
    return item;
  });
}

function isTransientApiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('500') ||
    msg.includes('INTERNAL') ||
    msg.includes('fetch failed') ||
    msg.includes('ECONNRESET')
  );
}

async function withRetry<T>(
  fn: () => Promise<T>,
  delaysMs: number[],
  onRetry: (attempt: number, total: number) => void,
): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= delaysMs.length; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < delaysMs.length && isTransientApiError(err)) {
        onRetry(i + 1, delaysMs.length + 1);
        await new Promise((r) => setTimeout(r, delaysMs[i]));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

export async function generateVideoFromPrompt(
  params: {
    prompt: string;
    durationSec: number;
    aspectRatio: AspectRatio;
    voiceName: string;
    includeVoice: boolean;
  },
  onProgress: (step: 'script' | 'voice' | 'sync', message: string) => void,
): Promise<GeneratedVideoProject> {
  const { idea, durationSec } = extractIdeaAndDuration(params.prompt, params.durationSec);
  const formato = getDimensions(params.aspectRatio);

  onProgress('script', 'Escrevendo roteiro viral e coreografando cenas 3D...');

  const hasExplicitScenes = /(?:CENA\s*\d|Narra[çc][ãa]o\s*:)/i.test(idea);
  const userPrompt = `Prompt / Ideia do vídeo:
${idea}

Duração alvo: ${durationSec} segundos.
${
  hasExplicitScenes
    ? 'O usuário definiu cenas e narrações específicas acima: respeite a divisão das cenas, tempos aproximados de 0 a ' +
      durationSec +
      's, falas solicitadas na "narracao" e textos de tela, mantendo os mesmos personagens coerentes em todas as cenas.'
    : `Divida em ${Math.max(4, Math.round(durationSec / 4))} a ${Math.max(6, Math.round(durationSec / 3.5))} cenas contínuas de 0 a ${durationSec} segundos.`
}
Formato da tela: ${formato.largura}x${formato.altura} (${params.aspectRatio}).
Crie agora o JSON completo com roteiro em português natural, storyboard 3D altamente animado (sempre >= 2 tipos de animação por cena e cenário real) e texto de postagem.`;

  const systemInstruction = buildSystemInstruction();

  let scriptResponse;
  try {
    scriptResponse = await withRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userPrompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
      [1500, 3500],
      (attempt, total) => {
        onProgress(
          'script',
          `Servidor com pico de demanda, tentando novamente (${attempt}/${total})...`,
        );
      },
    );
  } catch (primaryErr) {
    if (!isTransientApiError(primaryErr)) throw primaryErr;
    onProgress('script', 'Alternando para modelo rápido devido à alta demanda...');
    scriptResponse = await withRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: userPrompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
          },
        }),
      [1500, 3000],
      () => {},
    );
  }

  const rawText = (scriptResponse.text ?? '').trim();
  if (!rawText) {
    throw new Error('O modelo não retornou conteúdo para o storyboard.');
  }

  let parsed: {
    titulo?: string;
    narracao?: string;
    ambienteGeral?: { fundo?: string; horario?: string };
    cenas?: StoryboardScene[];
    postagem?: Partial<PostagemInfo>;
  };

  try {
    const jsonMatch = rawText.match(/```json\s*([\s\S]*?)\s*```/);
    parsed = JSON.parse(jsonMatch ? jsonMatch[1] : rawText);
  } catch (err) {
    throw new Error(
      `Falha ao interpretar o storyboard gerado pela IA: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  const titulo = (parsed.titulo || idea).slice(0, 70);
  const narracao = (parsed.narracao || idea).replace(/\s+/g, ' ').trim();
  const defaultEnv = {
    fundo: VALID_FUNDOS.has(parsed.ambienteGeral?.fundo || '')
      ? parsed.ambienteGeral!.fundo!
      : 'cidade',
    horario: VALID_HORARIOS.has(parsed.ambienteGeral?.horario || '')
      ? parsed.ambienteGeral!.horario!
      : 'dia',
  };

  const rawCenas = Array.isArray(parsed.cenas) && parsed.cenas.length > 0 ? parsed.cenas : [];
  if (rawCenas.length === 0) {
    throw new Error('Nenhuma cena 3D foi gerada no storyboard.');
  }

  let cursor = 0;
  const normalizedRawCenas = rawCenas.map((c, idx) => {
    const rawDur = Math.max(2.5, (Number(c.fim) || 0) - (Number(c.inicio) || 0) || durationSec / rawCenas.length);
    const inicio = cursor;
    const fim = idx === rawCenas.length - 1 ? Math.max(inicio + 2.5, durationSec) : inicio + rawDur;
    cursor = fim;
    return { ...c, inicio, fim };
  });

  const sanitizedCenas = normalizedRawCenas.map((c, idx) =>
    sanitizeScene(c, idx, normalizedRawCenas.length, defaultEnv, titulo),
  );

  const initialDur = sanitizedCenas[sanitizedCenas.length - 1].fim;

  let storyboard: Storyboard = {
    versao: 1,
    titulo,
    formato: { ...formato, fps: 30 },
    duracao: initialDur,
    legendas: { ativo: true, palavrasPorBloco: 1 },
    ambiente: defaultEnv,
    cenas: sanitizedCenas,
  };

  let audioUrl: string | null = null;
  let palavras: WordTiming[] = [];
  let ttsWarning: string | null = null;

  if (params.includeVoice && narracao.length > 0) {
    onProgress('voice', 'Gerando narração em áudio natural e analisando pausas...');
    try {
      const ttsResp = await withRetry(
        () =>
          ttsAi.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: narracao,
                    speechMetadata: {
                      style:
                        'Narrador brasileiro dinâmico e claro de vídeo explicativo curto, ritmo envolvente e dicção natural.',
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: params.voiceName || 'Puck' },
                },
              },
            },
          }),
        [1500, 3000],
        (attempt, total) => {
          onProgress(
            'voice',
            `Voz com alta demanda temporária, tentando novamente (${attempt}/${total})...`,
          );
        },
      );

      const base64Audio = ttsResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const wavBuffer = Buffer.from(base64Audio, 'base64');
        audioUrl = `data:audio/wav;base64,${base64Audio}`;
        const aligned = alignWordsToWav(narracao, wavBuffer);
        palavras = aligned.palavras;
        const finalDur = Number((aligned.duration + 0.45).toFixed(2));
        storyboard = rescaleStoryboard(storyboard, finalDur);
      } else {
        palavras = alignWordsWithoutAudio(narracao, storyboard.duracao);
      }
    } catch (ttsErr) {
      if (!isTransientApiError(ttsErr)) throw ttsErr;
      ttsWarning =
        'O serviço de voz está com alta demanda temporária; o vídeo 3D e as legendas foram gerados normalmente.';
      palavras = alignWordsWithoutAudio(narracao, storyboard.duracao);
    }
  } else {
    palavras = alignWordsWithoutAudio(narracao, storyboard.duracao);
  }

  onProgress('sync', 'Validando física, câmera e legendas palavra por palavra...');

  const validation = validateStoryboardSummary(storyboard);
  if (ttsWarning) {
    validation.avisos.unshift(ttsWarning);
  }
  const postagem: PostagemInfo = {
    titulo: parsed.postagem?.titulo || titulo,
    legenda: parsed.postagem?.legenda || narracao.slice(0, 180),
    hashtags: Array.isArray(parsed.postagem?.hashtags)
      ? parsed.postagem!.hashtags.slice(0, 8)
      : ['#curiosidades', '#3d', '#explicativo'],
    comentarioFixado:
      parsed.postagem?.comentarioFixado || 'O que mais te surpreendeu nesse vídeo?',
  };

  return {
    id: `vid_${Date.now().toString(36)}`,
    titulo,
    prompt: params.prompt,
    narracao,
    storyboard,
    palavras,
    audioUrl,
    postagem,
    validation,
    createdAt: new Date().toISOString(),
  };
}
