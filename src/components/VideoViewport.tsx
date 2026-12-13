import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  AlertTriangle,
  Film,
  Loader2,
} from 'lucide-react';
import {
  createVideoPlayer,
  type VideoPlayerController,
} from '../engine/createVideoPlayer';
import type {
  AspectRatio,
  GeneratedVideoProject,
  VideoQuality,
} from '../types/video';

interface VideoViewportProps {
  project: GeneratedVideoProject | null;
  aspectRatio: AspectRatio;
  quality: VideoQuality;
  onQualityChange: (q: VideoQuality) => void;
  isGenerating: boolean;
  genStep: string;
  genMessage: string;
  seekRequest?: { time: number; seq: number } | null;
  exportTriggerSeq?: number;
}

export const VideoViewport: React.FC<VideoViewportProps> = ({
  project,
  aspectRatio,
  quality,
  onQualityChange,
  isGenerating,
  genStep,
  genMessage,
  seekRequest,
  exportTriggerSeq = 0,
}) => {
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<VideoPlayerController | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [exportPct, setExportPct] = useState<number | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    const container = stageContainerRef.current;
    if (!container || !project) return;

    setWebglError(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentSceneIdx(0);

    let ctrl: VideoPlayerController | null = null;
    try {
      ctrl = createVideoPlayer({
        container,
        storyboard: project.storyboard,
        palavras: project.palavras,
        audioUrl: project.audioUrl,
        aspectRatio,
        quality,
        onTimeUpdate: (t, sceneIdx) => {
          setCurrentTime(t);
          setCurrentSceneIdx(sceneIdx);
        },
        onPlayStateChange: (playing) => setIsPlaying(playing),
        onWebGLContextLost: () =>
          setWebglError('O contexto WebGL foi suspenso pelo navegador. Clique em recarregar.'),
        onError: (msg) => setWebglError(msg),
      });
      playerRef.current = ctrl;
      setDuration(ctrl.duration);
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : String(err));
    }

    return () => {
      ctrl?.dispose();
      if (playerRef.current === ctrl) {
        playerRef.current = null;
      }
    };
  }, [project, aspectRatio, quality]);

  useEffect(() => {
    if (seekRequest && playerRef.current) {
      playerRef.current.seek(seekRequest.time);
    }
  }, [seekRequest]);

  useEffect(() => {
    if (exportTriggerSeq > 0) {
      void handleExportVideo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exportTriggerSeq]);

  const togglePlay = () => {
    const ctrl = playerRef.current;
    if (!ctrl) return;
    if (isPlaying) ctrl.pause();
    else void ctrl.play();
  };

  const handleSeek = (val: number) => {
    playerRef.current?.seek(val);
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5];
    const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(next);
    playerRef.current?.setPlaybackRate(next);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    playerRef.current?.setMuted(next);
  };

  const handleCaptureCover = () => {
    const ctrl = playerRef.current;
    if (!ctrl || !project) return;
    const dataUrl = ctrl.captureCoverDataUrl();
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${project.id}-capa.png`;
    a.click();
  };

  const handleExportVideo = async () => {
    const ctrl = playerRef.current;
    if (!ctrl || !project || exportPct !== null) return;
    setExportError(null);
    setExportPct(0);
    try {
      const blob = await ctrl.exportMp4((pct) => setExportPct(pct));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.id}-3d.mp4`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Não foi possível exportar o vídeo MP4.');
    } finally {
      setExportPct(null);
    }
  };

  const scenes = project?.storyboard.cenas || [];

  return (
    <div className="flex flex-col h-full bg-[#0d1117] text-slate-100 rounded-xl border border-slate-800 overflow-hidden">
      {/* Top stage info bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-slate-800/80 bg-[#111722]">
        <div className="min-w-0 flex items-center gap-2.5 text-xs text-slate-300">
          <span className="font-medium text-white truncate max-w-[260px]">
            {project ? project.titulo : 'Prévia 3D'}
          </span>
          {project && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="tabular-nums text-slate-400 whitespace-nowrap">
                Cena {currentSceneIdx + 1}/{scenes.length}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="tabular-nums text-slate-400 whitespace-nowrap">
                {aspectRatio}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center p-0.5 bg-slate-900 rounded-md border border-slate-800">
            <button
              type="button"
              onClick={() => onQualityChange('alta')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                quality === 'alta'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Alta
            </button>
            <button
              type="button"
              onClick={() => onQualityChange('basica')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                quality === 'basica'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Rápida
            </button>
          </div>
        </div>
      </div>

      {/* Main 3D Stage */}
      <div className="relative flex-1 min-h-[420px] lg:min-h-[520px] flex items-center justify-center p-4 bg-[#090c11]">
        {!project && !isGenerating && (
          <div className="flex flex-col items-center text-center max-w-sm gap-3 text-slate-400">
            <Film className="w-10 h-10 text-slate-500" />
            <p className="text-sm text-slate-300 font-medium">
              Cole um prompt ao lado para gerar seu vídeo 3D
            </p>
            <p className="text-xs text-slate-500">
              O roteiro, a narração com voz, as legendas e as cenas Three.js aparecem aqui automaticamente.
            </p>
          </div>
        )}

        <div
          ref={stageContainerRef}
          className="absolute inset-4"
          style={{ visibility: project && !webglError ? 'visible' : 'hidden' }}
        />

        {webglError && (
          <div className="flex flex-col items-center text-center max-w-sm gap-3 p-6 rounded-xl bg-slate-900 border border-slate-800">
            <AlertTriangle className="w-8 h-8 text-amber-400" />
            <p className="text-sm font-medium text-white">Prévia 3D indisponível</p>
            <p className="text-xs text-slate-400">{webglError}</p>
            <button
              type="button"
              onClick={() => setWebglError(null)}
              className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-white rounded-md transition-colors whitespace-nowrap"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Live AI Generation Overlay */}
        {isGenerating && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#090c11]/88 backdrop-blur-sm p-6">
            <div className="w-full max-w-sm bg-[#111722] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-blue-400 animate-spin shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">Gerando vídeo 3D com IA</p>
                  <p className="text-xs text-slate-400 mt-0.5">{genMessage || 'Preparando...'}</p>
                </div>
              </div>

              <div className="space-y-2 pt-1 text-xs">
                {[
                  { key: 'script', label: '1. Roteiro viral e cenas 3D' },
                  { key: 'voice', label: '2. Narração em voz natural' },
                  { key: 'sync', label: '3. Sincronia de legendas e câmera' },
                ].map((item) => {
                  const order = ['script', 'voice', 'sync'];
                  const activeIdx = order.indexOf(genStep);
                  const itemIdx = order.indexOf(item.key);
                  const done = itemIdx < activeIdx;
                  const active = itemIdx === activeIdx;
                  return (
                    <div
                      key={item.key}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                        active
                          ? 'border-blue-500/40 bg-blue-500/10 text-blue-200'
                          : done
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-slate-800 bg-slate-900/50 text-slate-500'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[11px]">
                        {done ? 'Pronto' : active ? 'Em curso' : 'Aguardando'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Export Recording Overlay */}
        {exportPct !== null && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#111722]/95 border border-slate-700 text-xs text-white shadow-lg">
            <Loader2 className="w-4 h-4 text-blue-400 animate-spin shrink-0" />
            <span className="whitespace-nowrap">
              {exportPct >= 85 ? 'Convertendo para MP4...' : 'Renderizando quadros MP4...'}
            </span>
            <span className="font-mono tabular-nums text-blue-300">{exportPct}%</span>
          </div>
        )}
      </div>

      {/* Scene Timeline & Playback Controls */}
      <div className="px-4 py-3 border-t border-slate-800/80 bg-[#111722] space-y-2.5">
        {scenes.length > 0 && (
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {scenes.map((sc, idx) => {
              const active = idx === currentSceneIdx;
              return (
                <button
                  key={`${sc.inicio}-${idx}`}
                  type="button"
                  onClick={() => handleSeek(sc.inicio + 0.05)}
                  title={`Ir para cena ${idx + 1} (${sc.inicio.toFixed(1)}s)`}
                  className={`px-2 py-1 text-[11px] font-mono tabular-nums rounded transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  C{idx + 1} · {sc.inicio.toFixed(0)}s
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!project || isGenerating}
            aria-label={isPlaying ? 'Pausar' : 'Tocar'}
            className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-colors shrink-0"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => handleSeek(0)}
            disabled={!project || isGenerating}
            aria-label="Reiniciar vídeo"
            title="Voltar ao início"
            className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300 border border-slate-800 transition-colors shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <input
            type="range"
            min={0}
            max={Math.max(1, duration)}
            step={0.05}
            value={currentTime}
            disabled={!project || isGenerating}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="Linha do tempo do vídeo"
            className="flex-1 accent-blue-500 cursor-pointer"
          />

          <span className="font-mono text-xs tabular-nums text-slate-300 whitespace-nowrap shrink-0">
            {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              disabled={!project?.audioUrl}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300 border border-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{muted ? 'Mudo' : 'Som'}</span>
            </button>

            <button
              type="button"
              onClick={cycleSpeed}
              disabled={!project}
              className="px-2.5 py-1.5 font-mono text-xs tabular-nums rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300 border border-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {playbackRate}x
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCaptureCover}
              disabled={!project || isGenerating}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Capa PNG</span>
            </button>

            <button
              type="button"
              onClick={handleExportVideo}
              disabled={!project || isGenerating || exportPct !== null}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-white disabled:opacity-40 text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exportPct !== null ? `MP4 ${exportPct}%` : 'Baixar MP4'}</span>
            </button>
          </div>
        </div>

        {exportError && (
          <p className="text-xs text-red-400 pt-1">{exportError}</p>
        )}
      </div>
    </div>
  );
};
