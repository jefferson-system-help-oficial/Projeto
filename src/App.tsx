import React, { useEffect, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  Download,
  FileText,
  Loader2,
  Play,
  Trash2,
} from 'lucide-react';
import { VideoViewport } from './components/VideoViewport';
import { CatalogBrowser } from './components/CatalogBrowser';
import { Estudio3DWorkspace } from './components/Estudio3DWorkspace';
import type {
  AspectRatio,
  GenerateProgressEvent,
  GeneratedVideoProject,
  VideoQuality,
} from './types/video';

type LeftTab = 'studio' | 'script' | 'storyboard' | 'catalog' | 'estudio3d';

const PROMPT_TEMPLATE = `Você será o meu Criador de Vídeos 3D.
Quero um vídeo de 30 segundos sobre: como funciona uma usina hidrelétrica por dentro.
Voz: natural em português.
Modo: automático, me entregue o vídeo pronto.`;

const QUICK_IDEAS = [
  {
    label: 'Como funciona um foguete',
    prompt:
      'Quero um vídeo de 30 segundos no espaço sobre: como um foguete vence a gravidade da Terra e coloca um satélite em órbita, com astronauta explicando e lançamento animado.',
  },
  {
    label: 'Como o coração bombeia sangue',
    prompt:
      'Quero um vídeo de 30 segundos sobre: como o coração humano bombeia sangue para todo o corpo e para o cérebro, com médico explicando em estúdio 3D.',
  },
  {
    label: 'Como funciona a Inteligência Artificial',
    prompt:
      'Quero um vídeo de 30 segundos sobre: como a inteligência artificial processa dados em servidores na nuvem até responder no seu celular, com robô de IA e programador.',
  },
  {
    label: 'Como funciona uma hidrelétrica',
    prompt:
      'Quero um vídeo de 30 segundos sobre: como a água gera eletricidade em uma usina hidrelétrica, mostrando barragem, turbina girando e energia chegando nas casas.',
  },
  {
    label: 'Juros compostos explicados',
    prompt:
      'Quero um vídeo de 30 segundos sobre: como os juros compostos multiplicam seu dinheiro ao longo do tempo, mostrando gráfico subindo, pilhas de moedas e cofre.',
  },
  {
    label: 'Por que vulcões entram em erupção',
    prompt:
      'Quero um vídeo de 30 segundos sobre: o que acontece dentro da Terra para um vulcão entrar em erupção, com cientista explicando e lava saindo da cratera.',
  },
  {
    label: 'Evitar golpes digitais (60s)',
    prompt: `Crie um vídeo educativo de 60 segundos em animação 3D sobre: "COMO NÃO CAIR EM GOLPES QUE ROUBAM SUAS SENHAS E SEUS DADOS PESSOAIS".

CENA 1 (0-10 segundos): Pessoa usando smartphone tranquilamente. Surge alerta vermelho de conta bloqueada. Ambiente escurece com partículas digitais vermelhas.
Narração: "Você sabia que um simples clique pode colocar suas senhas e seus dados pessoais nas mãos de criminosos?"

CENA 2 (10-20 segundos): Mostrar tela de site falso parecida com empresa conhecida e dados sendo capturados.
Narração: "Muitos criminosos criam páginas falsas e enviam mensagens para enganar você e roubar suas informações."

CENA 3 (20-30 segundos): Três armadilhas com ícones de alerta vermelho: prêmio fácil, link suspeito e pedido de senha.
Narração: "Desconfie de prêmios inesperados, links desconhecidos e pessoas que pedem suas senhas ou códigos de segurança."

CENA 4 (30-42 segundos): Pessoa trancando cadeado de senha e grande escudo digital azul protegendo seus dados.
Narração: "Use senhas fortes e diferentes, ative a verificação em duas etapas e nunca compartilhe seus códigos de segurança."

CENA 5 (42-52 segundos): Pessoa para, analisa mensagem suspeita e acessa o app oficial seguro.
Narração: "Antes de clicar, confira quem enviou. Na dúvida, procure o site ou aplicativo oficial da empresa."

CENA 6 (52-60 segundos): Personagem sorrindo com escudo digital gigante ao fundo. Texto grande: "SEUS DADOS VALEM MUITO! PROTEJA-SE!"
Narração: "Na internet, sua melhor defesa é a atenção. Proteja seus dados e não dê chances aos golpistas!"`,
  },
  {
    label: 'Criança pulando em um pula-pula',
    prompt:
      'Quero um vídeo de 30 segundos sobre: uma criança (preset crianca) se divertindo e pulando em um pula-pula (pula_pula) em um dia ensolarado no parque, com animações alegres e narração animada.',
  },
];

const VOICE_OPTIONS = [
  { id: 'Puck', label: 'Puck (Dinâmico)' },
  { id: 'Kore', label: 'Kore (Claro)' },
  { id: 'Charon', label: 'Charon (Grave)' },
  { id: 'Fenrir', label: 'Fenrir (Forte)' },
  { id: 'Zephyr', label: 'Zephyr (Suave)' },
  { id: 'none', label: 'Sem áudio' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<LeftTab>('studio');
  const [prompt, setPrompt] = useState(QUICK_IDEAS[0].prompt);
  const [durationSec, setDurationSec] = useState<number>(30);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [voiceName, setVoiceName] = useState<string>('Puck');
  const [quality, setQuality] = useState<VideoQuality>('alta');

  const [examples, setExamples] = useState<GeneratedVideoProject[]>([]);
  const [history, setHistory] = useState<GeneratedVideoProject[]>([]);
  const [activeProject, setActiveProject] = useState<GeneratedVideoProject | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [genStep, setGenStep] = useState<string>('script');
  const [genMessage, setGenMessage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [seekRequest, setSeekRequest] = useState<{ time: number; seq: number } | null>(null);
  const [exportTriggerSeq, setExportTriggerSeq] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/examples')
      .then((r) => r.json())
      .then((data: { examples?: GeneratedVideoProject[] }) => {
        if (cancelled || !data.examples?.length) return;
        setExamples(data.examples);
        setActiveProject((prev) => prev || data.examples![0]);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || isGenerating) return;

    setErrorMsg(null);
    setIsGenerating(true);
    setGenStep('script');
    setGenMessage('Escrevendo roteiro viral e coreografando cenas 3D...');

    try {
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          durationSec,
          aspectRatio,
          voiceName: voiceName === 'none' ? 'Puck' : voiceName,
          includeVoice: voiceName !== 'none',
        }),
      });

      if (!response.ok && !response.headers.get('content-type')?.includes('text/event-stream')) {
        const errData = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || `Erro HTTP ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Conexão de streaming indisponível.');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const chunk of lines) {
          const dataLine = chunk
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!dataLine) continue;

          const event = JSON.parse(dataLine.slice(6)) as GenerateProgressEvent;
          if (event.type === 'progress') {
            if (event.step) setGenStep(event.step);
            if (event.message) setGenMessage(event.message);
          } else if (event.type === 'error') {
            throw new Error(event.error || 'Erro ao gerar o vídeo.');
          } else if (event.type === 'complete' && event.project) {
            const newProj = event.project;
            setActiveProject(newProj);
            setHistory((prev) => [newProj, ...prev].slice(0, 8));
          }
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLoadExample = (ex: GeneratedVideoProject) => {
    setErrorMsg(null);
    setActiveProject(ex);
    setPrompt(ex.prompt);
    const fmt = ex.storyboard.formato;
    if (fmt?.largura && fmt?.altura) {
      if (fmt.largura > fmt.altura) setAspectRatio('16:9');
      else if (fmt.largura === fmt.altura) setAspectRatio('1:1');
      else setAspectRatio('9:16');
    }
  };

  const handleInsertCatalogToken = (token: string) => {
    setPrompt((prev) => `${prev.trim()} (usar asset: ${token})`);
    setActiveTab('studio');
  };

  const handleDownloadJson = () => {
    if (!activeProject) return;
    const blob = new Blob([JSON.stringify(activeProject.storyboard, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.id}-storyboard.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const jumpToTime = (time: number) => {
    setSeekRequest({ time, seq: Date.now() });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('studio');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Estúdio 3D
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {[
            { id: 'studio' as const, label: 'Estúdio' },
            { id: 'estudio3d' as const, label: 'Estúdio 3D' },
            { id: 'script' as const, label: 'Roteiro' },
            { id: 'storyboard' as const, label: 'Storyboard' },
            { id: 'catalog' as const, label: 'Catálogo 3D' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={!activeProject || isGenerating}
            onClick={() => setExportTriggerSeq((s) => s + 1)}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Exportar MP4
          </button>
        </div>
      </header>

      {/* Mobile Nav Switcher */}
      <div className="flex md:hidden items-center gap-1 px-4 py-2 bg-white border-b border-slate-200 overflow-x-auto">
        {[
          { id: 'studio' as const, label: 'Estúdio' },
          { id: 'estudio3d' as const, label: 'Estúdio 3D' },
          { id: 'script' as const, label: 'Roteiro' },
          { id: 'storyboard' as const, label: 'Storyboard' },
          { id: 'catalog' as const, label: 'Catálogo 3D' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              activeTab === item.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {activeTab === 'estudio3d' ? (
        <Estudio3DWorkspace
          onUseInStudio={(add) => {
            setPrompt((prev) => `${prev.trim()}\n\n${add}`);
            setActiveTab('studio');
          }}
        />
      ) : (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-[minmax(420px,44%)_1fr] gap-6 items-stretch">
          {/* Left Pane: Prompt & Inspector */}
          <section className="flex flex-col bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            {activeTab === 'studio' && (
            <form onSubmit={handleGenerate} className="flex flex-col flex-1 space-y-5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900">
                    Cole seu prompt e gere o vídeo 3D
                  </h1>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPrompt(PROMPT_TEMPLATE)}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Modelo PROMPT.md</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrompt('')}
                      aria-label="Limpar prompt"
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Descreva o tema ou cole o prompt do Pack 3D. A IA cria o roteiro, narração, legendas e cenas animadas.
                </p>
              </div>

              <div className="space-y-2">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={5}
                  placeholder="Ex: Quero um vídeo de 30 segundos explicando qualquer assunto: espaço, corpo humano, IA, finanças, motores, culinária, história..."
                  className="w-full px-3.5 py-3 text-sm leading-relaxed text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600 resize-y"
                />

                {/* Quick Idea Buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {QUICK_IDEAS.map((idea) => (
                    <button
                      key={idea.label}
                      type="button"
                      onClick={() => setPrompt(idea.prompt)}
                      className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                    >
                      {idea.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Generation Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-slate-100">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600">
                    Duração alvo
                  </label>
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {[20, 30, 45, 60].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setDurationSec(sec)}
                        className={`flex-1 py-1.5 text-xs font-mono tabular-nums font-medium rounded-md transition-colors whitespace-nowrap ${
                          durationSec === sec
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600">
                    Formato
                  </label>
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {(['9:16', '16:9', '1:1'] as const).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setAspectRatio(ratio)}
                        className={`flex-1 py-1.5 text-xs font-mono tabular-nums font-medium rounded-md transition-colors whitespace-nowrap ${
                          aspectRatio === ratio
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="voice-select" className="block text-xs font-medium text-slate-600">
                  Voz da narração
                </label>
                <select
                  id="voice-select"
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              {errorMsg && (
                <div className="px-3.5 py-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  {errorMsg}
                </div>
              )}

              {!errorMsg &&
                activeProject?.validation.avisos.some((a) => a.includes('serviço de voz')) && (
                  <div className="px-3.5 py-2.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
                    {activeProject.validation.avisos.find((a) => a.includes('serviço de voz'))}
                  </div>
                )}

              {/* Primary Focal CTA */}
              <button
                type="submit"
                disabled={isGenerating || !prompt.trim()}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Gerando vídeo 3D...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Gerar Vídeo 3D</span>
                  </>
                )}
              </button>

              {/* Examples & Session Library */}
              <div className="pt-4 border-t border-slate-100 space-y-3 mt-auto">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-slate-700">
                    Exemplos do Pack e vídeos gerados
                  </span>
                  {activeProject && (
                    <span className="font-mono tabular-nums">
                      {activeProject.validation.sceneCount} cenas ·{' '}
                      {activeProject.storyboard.duracao.toFixed(1)}s ·{' '}
                      {activeProject.validation.animDensity} anim/cena
                    </span>
                  )}
                </div>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {[...history, ...examples].map((proj) => {
                    const isActive = activeProject?.id === proj.id;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => handleLoadExample(proj)}
                        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                          isActive
                            ? 'bg-blue-50/70 text-slate-900'
                            : 'bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{proj.titulo}</p>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {proj.storyboard.cenas.length} cenas ·{' '}
                            {proj.storyboard.duracao.toFixed(0)}s ·{' '}
                            {proj.audioUrl ? 'com narração' : 'sem áudio'}
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-medium whitespace-nowrap shrink-0 ${
                            isActive ? 'text-blue-700' : 'text-slate-400'
                          }`}
                        >
                          {isActive ? 'No player' : 'Abrir'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          )}

          {activeTab === 'script' && (
            <div className="flex flex-col flex-1 space-y-4 overflow-y-auto">
              {!activeProject ? (
                <p className="text-xs text-slate-500">
                  Gere ou selecione um vídeo no Estúdio para visualizar o roteiro.
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      Roteiro & Cenas
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleCopy('narracao', activeProject.narracao)}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                    >
                      {copiedKey === 'narracao' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <ClipboardCopy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'narracao' ? 'Copiado' : 'Copiar texto'}</span>
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-700 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                    {activeProject.narracao}
                  </p>

                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-700">
                      Cenas ({activeProject.storyboard.cenas.length})
                    </h3>
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-[260px] overflow-y-auto">
                      {activeProject.storyboard.cenas.map((sc, idx) => (
                        <button
                          key={`${sc.inicio}-${idx}`}
                          type="button"
                          onClick={() => jumpToTime(sc.inicio + 0.05)}
                          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-slate-50 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                                Cena {idx + 1}
                              </span>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className="text-slate-500">
                                {sc.ambiente?.fundo || 'campo'} · {sc.camera?.tipo || 'enquadrar'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {(sc.objetos || []).map((o) => o.asset).join(', ')}
                            </p>
                          </div>
                          <span className="font-mono text-xs tabular-nums text-blue-600 whitespace-nowrap shrink-0">
                            {sc.inicio.toFixed(1)}s – {sc.fim.toFixed(1)}s
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-slate-700">
                        Texto para postagem
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            'postagem',
                            `${activeProject.postagem.titulo}\n\n${activeProject.postagem.legenda}\n\n${activeProject.postagem.hashtags.join(' ')}\n\nComentário fixado: ${activeProject.postagem.comentarioFixado}`,
                          )
                        }
                        className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                      >
                        {copiedKey === 'postagem' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <ClipboardCopy className="w-3.5 h-3.5" />
                        )}
                        <span>Copiar post</span>
                      </button>
                    </div>
                    <div className="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                      <p className="font-semibold text-slate-900">
                        {activeProject.postagem.titulo}
                      </p>
                      <p>{activeProject.postagem.legenda}</p>
                      <p className="text-blue-700 font-medium">
                        {activeProject.postagem.hashtags.join(' ')}
                      </p>
                      <p className="text-slate-500 pt-1 border-t border-slate-200">
                        Comentário fixado: {activeProject.postagem.comentarioFixado}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'storyboard' && (
            <div className="flex flex-col flex-1 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Storyboard JSON
                </h2>
                {activeProject && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          'json',
                          JSON.stringify(activeProject.storyboard, null, 2),
                        )
                      }
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                    >
                      {copiedKey === 'json' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <ClipboardCopy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'json' ? 'Copiado' : 'Copiar JSON'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar .json</span>
                    </button>
                  </div>
                )}
              </div>

              {activeProject ? (
                <pre className="flex-1 p-3.5 text-[11px] font-mono leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-lg overflow-auto max-h-[540px]">
                  {JSON.stringify(activeProject.storyboard, null, 2)}
                </pre>
              ) : (
                <p className="text-xs text-slate-500">Nenhum storyboard carregado.</p>
              )}
            </div>
          )}

          {activeTab === 'catalog' && (
            <div className="flex flex-col flex-1 space-y-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Catálogo 3D do Pack
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Clique em Usar para incluir um objeto, personagem ou ação diretamente no seu prompt.
                </p>
              </div>
              <CatalogBrowser onInsertToken={handleInsertCatalogToken} />
            </div>
          )}
        </section>

        {/* Right Pane: Live 3D Video Player */}
        <section className="flex flex-col min-h-[560px]">
          <VideoViewport
            project={activeProject}
            aspectRatio={aspectRatio}
            quality={quality}
            onQualityChange={setQuality}
            isGenerating={isGenerating}
            genStep={genStep}
            genMessage={genMessage}
            seekRequest={seekRequest}
            exportTriggerSeq={exportTriggerSeq}
          />
        </section>
      </main>
      )}
    </div>
  );
}
