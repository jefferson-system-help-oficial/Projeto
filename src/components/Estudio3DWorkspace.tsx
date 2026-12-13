import React, { useState, useEffect } from 'react';
import {
  Box,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  User,
  Video,
  Wand2,
} from 'lucide-react';
import type { AspectRatio } from '../types/video';
import { Estudio3DViewport } from './Estudio3DViewport';

export interface Custom3DCharacter {
  id: string;
  name: string;
  prompt: string;
  preset: string;
  age: number;
  height: number;
  skinColor: string;
  hairColor: string;
  eyeColor: string;
  clothingColor: string;
  shoeColor: string;
  heldItem: string;
  expression: string;
  posture: string;
  createdAt: string;
}

export interface Custom3DScenery {
  id: string;
  name: string;
  prompt: string;
  fundo: string;
  horario: string;
  chao: string;
  clima: string;
  objects: Array<{ asset: string; pos: [number, number, number]; cor?: string }>;
  createdAt: string;
}

interface Estudio3DWorkspaceProps {
  onUseInStudio: (promptAdd: string) => void;
}

const PRESETS_LIST = [
  'engenheiro', 'cientista', 'medico', 'programador', 'policial', 'juiz',
  'estudante', 'golpista', 'executivo', 'professor', 'astronauta', 'chef',
  'homem', 'mulher', 'velhinho', 'crianca', 'atleta', 'mecanico'
];

const HELD_ITEMS = [
  'nenhum', 'smartphone', 'credit_card', 'magnifying_glass', 'shield', 'key',
  'laptop', 'tablet', 'book', 'microphone'
];

const FUNDOS_LIST = [
  'campo', 'cidade', 'floresta', 'deserto', 'litoral', 'industrial',
  'interior', 'espaco', 'oceano', 'estudio'
];

const CHAOS_LIST = [
  'grama', 'terra', 'areia', 'concreto', 'asfalto', 'madeira', 'piso', 'estudio'
];

export function Estudio3DWorkspace({ onUseInStudio }: Estudio3DWorkspaceProps) {
  const [activeSubTab, setActiveSubTab] = useState<'chars' | 'sceneries' | 'library'>('chars');

  // Characters State
  const [charName, setCharName] = useState('Novo Personagem 3D');
  const [charPrompt, setCharPrompt] = useState('Jovem programador de 25 anos com jaqueta moderna e celular na mão');
  const [charPreset, setCharPreset] = useState('programador');
  const [charAge, setCharAge] = useState(25);
  const [charHeight, setCharHeight] = useState(1.75);
  const [charSkin, setCharSkin] = useState('#d4a373');
  const [charHair, setCharHair] = useState('#1e293b');
  const [charEye, setCharEye] = useState('#3b82f6');
  const [charClothing, setCharClothing] = useState('#2563eb');
  const [charShoe, setCharShoe] = useState('#1e293b');
  const [charHeld, setCharHeld] = useState('smartphone');
  const [charExpression, setCharExpression] = useState('happy');
  const [isGeneratingChar, setIsGeneratingChar] = useState(false);

  // Sceneries State
  const [sceneryName, setSceneryName] = useState('Novo Cenário 3D');
  const [sceneryPrompt, setSceneryPrompt] = useState('Laboratório tecnológico moderno com servidores e luzes neon');
  const [sceneryFundo, setSceneryFundo] = useState('estudio');
  const [sceneryHorario, setSceneryHorario] = useState('dia');
  const [sceneryChao, setSceneryChao] = useState('piso');
  const [sceneryClima, setSceneryClima] = useState('limpo');
  const [isGeneratingScenery, setIsGeneratingScenery] = useState(false);

  // Stored Library
  const [savedChars, setSavedChars] = useState<Custom3DCharacter[]>([]);
  const [savedSceneries, setSavedSceneries] = useState<Custom3DScenery[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    try {
      const c = localStorage.getItem('estudio3d_custom_chars');
      if (c) setSavedChars(JSON.parse(c));
      else {
        setSavedChars([
          {
            id: 'char_default_1',
            name: 'Tiago (Programador)',
            prompt: 'Jovem programador especialista em segurança digital',
            preset: 'programador',
            age: 26,
            height: 1.78,
            skinColor: '#c68b59',
            hairColor: '#0f172a',
            eyeColor: '#2563eb',
            clothingColor: '#1d4ed8',
            shoeColor: '#0f172a',
            heldItem: 'smartphone',
            expression: 'happy',
            posture: 'talk',
            createdAt: new Date().toISOString(),
          }
        ]);
      }

      const s = localStorage.getItem('estudio3d_custom_sceneries');
      if (s) setSavedSceneries(JSON.parse(s));
      else {
        setSavedSceneries([
          {
            id: 'scen_default_1',
            name: 'Laboratório Cibernético',
            prompt: 'Laboratório high-tech com servidores e telas',
            fundo: 'estudio',
            horario: 'dia',
            chao: 'piso',
            clima: 'limpo',
            objects: [{ asset: 'servidor_rack', pos: [0, 0, -4] }],
            createdAt: new Date().toISOString(),
          }
        ]);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('estudio3d_custom_chars', JSON.stringify(savedChars));
    } catch {}
  }, [savedChars]);

  useEffect(() => {
    try {
      localStorage.setItem('estudio3d_custom_sceneries', JSON.stringify(savedSceneries));
    } catch {}
  }, [savedSceneries]);

  const handleGenerateCharacterAI = () => {
    setIsGeneratingChar(true);
    setTimeout(() => {
      const newChar: Custom3DCharacter = {
        id: `char_${Date.now()}`,
        name: charName || 'Personagem IA 3D',
        prompt: charPrompt,
        preset: charPreset,
        age: charAge,
        height: charHeight,
        skinColor: charSkin,
        hairColor: charHair,
        eyeColor: charEye,
        clothingColor: charClothing,
        shoeColor: charShoe,
        heldItem: charHeld,
        expression: charExpression,
        posture: 'talk',
        createdAt: new Date().toISOString(),
      };
      setSavedChars((prev) => [newChar, ...prev]);
      setIsGeneratingChar(false);
      setActiveSubTab('library');
    }, 1200);
  };

  const handleGenerateSceneryAI = () => {
    setIsGeneratingScenery(true);
    setTimeout(() => {
      const newScenery: Custom3DScenery = {
        id: `scen_${Date.now()}`,
        name: sceneryName || 'Cenário IA 3D',
        prompt: sceneryPrompt,
        fundo: sceneryFundo,
        horario: sceneryHorario,
        chao: sceneryChao,
        clima: sceneryClima,
        objects: [{ asset: 'computador_setup', pos: [0, 0, -3] }],
        createdAt: new Date().toISOString(),
      };
      setSavedSceneries((prev) => [newScenery, ...prev]);
      setIsGeneratingScenery(false);
      setActiveSubTab('library');
    }, 1200);
  };

  const handleDeleteChar = (id: string) => {
    setSavedChars((prev) => prev.filter((c) => c.id !== id));
  };

  const handleDeleteScenery = (id: string) => {
    setSavedSceneries((prev) => prev.filter((s) => s.id !== id));
  };

  const handleReuseChar = (c: Custom3DCharacter) => {
    onUseInStudio(`Usar personagem "${c.name}" (${c.preset}, segurando ${c.heldItem}, expressão ${c.expression})`);
  };

  const handleReuseScenery = (s: Custom3DScenery) => {
    onUseInStudio(`Usar cenário "${s.name}" (fundo: ${s.fundo}, horário: ${s.horario}, chão: ${s.chao})`);
  };

  return (
    <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
      {/* Header & Sub-Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Estúdio 3D de Personagens e Cenários</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Gere modelos tridimensionais com IA, personalize texturas, roupas, acessórios e utilize diretamente nos seus vídeos.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
          {[
            { id: 'chars' as const, label: 'Gerador de Personagens', icon: User },
            { id: 'sceneries' as const, label: 'Gerador de Cenários', icon: Layers },
            { id: 'library' as const, label: 'Biblioteca de Assets', icon: Box },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-all ${
                  active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 text-blue-600" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-Tab 1: Character Generator */}
      {activeSubTab === 'chars' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              <span>Gerador de Personagem 3D por IA</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nome do Personagem</label>
                <input
                  type="text"
                  value={charName}
                  onChange={(e) => setCharName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Descrição em Texto (Prompt)</label>
                <textarea
                  value={charPrompt}
                  onChange={(e) => setCharPrompt(e.target.value)}
                  rows={3}
                  placeholder="Ex: Jovem est TreeSet de 25 anos com óculos, jaqueta azul e celular..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none resize-y"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Modelo Base (Preset)</label>
                  <select
                    value={charPreset}
                    onChange={(e) => setCharPreset(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    {PRESETS_LIST.map((p) => (
                      <option key={p} value={p}>
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Objeto na Mão (Held Item)</label>
                  <select
                    value={charHeld}
                    onChange={(e) => setCharHeld(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    {HELD_ITEMS.map((h) => (
                      <option key={h} value={h}>
                        {h.charAt(0).toUpperCase() + h.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Cor da Roupa</label>
                  <input
                    type="color"
                    value={charClothing}
                    onChange={(e) => setCharClothing(e.target.value)}
                    className="w-full h-9 p-1 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Cor do Cabelo</label>
                  <input
                    type="color"
                    value={charHair}
                    onChange={(e) => setCharHair(e.target.value)}
                    className="w-full h-9 p-1 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Expressão Facial</label>
                  <select
                    value={charExpression}
                    onChange={(e) => setCharExpression(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    <option value="happy">Feliz</option>
                    <option value="surprised">Surpreso</option>
                    <option value="serious">Sério</option>
                    <option value="thinking">Pensativo</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={isGeneratingChar}
                onClick={handleGenerateCharacterAI}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                {isGeneratingChar ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Gerando Modelo 3D na Nuvem...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Gerar e Salvar Personagem 3D</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col min-h-[440px] relative overflow-hidden shadow-lg">
            <div className="flex items-center justify-between mb-3 px-2">
              <span className="text-xs font-semibold text-slate-400">Visualização 3D em Tempo Real</span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-500/20 text-blue-400 rounded">WebGL Ativo</span>
            </div>
            <div className="flex-1 w-full rounded-xl overflow-hidden">
              <Estudio3DViewport
                preset={charPreset}
                fundo={sceneryFundo}
                horario={sceneryHorario}
                clothingColor={charClothing}
                hairColor={charHair}
                heldItem={charHeld}
                expression={charExpression}
              />
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Scenery Generator */}
      {activeSubTab === 'sceneries' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Gerador de Cenário 3D por IA</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nome do Cenário</label>
                <input
                  type="text"
                  value={sceneryName}
                  onChange={(e) => setSceneryName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Descrição em Texto (Prompt)</label>
                <textarea
                  value={sceneryPrompt}
                  onChange={(e) => setSceneryPrompt(e.target.value)}
                  rows={3}
                  placeholder="Ex: Cidade futurista à noite com arranha-céus luminosos e carros voadores..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none resize-y"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ambiente (Fundo)</label>
                  <select
                    value={sceneryFundo}
                    onChange={(e) => setSceneryFundo(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    {FUNDOS_LIST.map((f) => (
                      <option key={f} value={f}>
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Horário</label>
                  <select
                    value={sceneryHorario}
                    onChange={(e) => setSceneryHorario(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    <option value="dia">Dia</option>
                    <option value="tarde">Tarde</option>
                    <option value="nublado">Nublado</option>
                    <option value="chuva">Chuva</option>
                    <option value="noite">Noite</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Textura do Chão</label>
                  <select
                    value={sceneryChao}
                    onChange={(e) => setSceneryChao(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    {CHAOS_LIST.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch.charAt(0).toUpperCase() + ch.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Clima</label>
                  <select
                    value={sceneryClima}
                    onChange={(e) => setSceneryClima(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    <option value="limpo">Limpo</option>
                    <option value="chuva">Chuvoso</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={isGeneratingScenery}
                onClick={handleGenerateSceneryAI}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                {isGeneratingScenery ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Construindo Mundo 3D...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Gerar e Salvar Cenário 3D</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col min-h-[440px] relative overflow-hidden shadow-lg">
            <div className="flex items-center justify-between mb-3 px-2">
              <span className="text-xs font-semibold text-slate-400">Visualização do Cenário 3D</span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-400 rounded">WebGL Ativo</span>
            </div>
            <div className="flex-1 w-full rounded-xl overflow-hidden">
              <Estudio3DViewport
                preset="engenheiro"
                fundo={sceneryFundo}
                horario={sceneryHorario}
                heldItem="nenhum"
              />
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Library of Assets */}
      {activeSubTab === 'library' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar personagens e cenários..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="text-xs text-slate-500">
              {savedChars.length} personagens • {savedSceneries.length} cenários salvos
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold tracking-wider text-slate-700 uppercase flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              <span>Meus Personagens 3D ({savedChars.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedChars.map((c) => (
                <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4 shadow-sm hover:border-blue-300 transition-colors">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">{c.name}</h3>
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-50 text-blue-700 rounded border border-blue-200 uppercase">
                        {c.preset}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">{c.prompt}</p>
                    <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500">
                      <span>Item: <strong className="text-slate-700">{c.heldItem}</strong></span>
                      <span>•</span>
                      <span>Expressão: <strong className="text-slate-700">{c.expression}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleReuseChar(c)}
                      className="flex-1 py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Usar no Vídeo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteChar(c.id)}
                      title="Excluir personagem"
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <h2 className="text-sm font-bold tracking-wider text-slate-700 uppercase flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              <span>Meus Cenários 3D ({savedSceneries.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedSceneries.map((s) => (
                <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4 shadow-sm hover:border-emerald-300 transition-colors">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">{s.name}</h3>
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 rounded border border-emerald-200 uppercase">
                        {s.fundo}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">{s.prompt}</p>
                    <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500">
                      <span>Horário: <strong className="text-slate-700">{s.horario}</strong></span>
                      <span>•</span>
                      <span>Chão: <strong className="text-slate-700">{s.chao}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleReuseScenery(s)}
                      className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Usar no Vídeo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteScenery(s.id)}
                      title="Excluir cenário"
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
