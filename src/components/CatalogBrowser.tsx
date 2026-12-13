import React, { useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import catalogData from '../pack/catalog/catalog.json';

interface CatalogBrowserProps {
  onInsertToken: (token: string) => void;
}

type CatalogGroup = 'scenery' | 'characters' | 'clips';

export const CatalogBrowser: React.FC<CatalogBrowserProps> = ({ onInsertToken }) => {
  const [group, setGroup] = useState<CatalogGroup>('scenery');
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (group === 'scenery') {
      return catalogData.scenery
        .filter(
          (s) =>
            !q ||
            s.id.toLowerCase().includes(q) ||
            s.label.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q),
        )
        .map((s) => ({
          id: s.id,
          title: s.label,
          subtitle: `${s.category} · ${s.sizeM.x}×${s.sizeM.z}×${s.sizeM.y}m`,
          description: s.description,
        }));
    }
    if (group === 'characters') {
      return catalogData.characters
        .filter(
          (c) =>
            !q ||
            c.id.toLowerCase().includes(q) ||
            c.role.toLowerCase().includes(q),
        )
        .map((c) => ({
          id: c.id,
          title: c.id,
          subtitle: `${c.role} · ${c.approxHeightM}m`,
          description: `Personagem 3D articulado (${c.id})`,
        }));
    }
    return catalogData.clips
      .filter(
        (cl) =>
          !q ||
          cl.id.toLowerCase().includes(q) ||
          cl.description.toLowerCase().includes(q),
      )
      .map((cl) => ({
        id: cl.id,
        title: cl.id,
        subtitle: cl.loop ? 'loop' : 'pose única',
        description: cl.description,
      }));
  }, [group, query]);

  return (
    <div className="flex flex-col h-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { key: 'scenery' as const, label: `Cenário (${catalogData.scenery.length})` },
            { key: 'characters' as const, label: `Personagens (${catalogData.characters.length})` },
            { key: 'clips' as const, label: `Ações (${catalogData.clips.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setGroup(tab.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                group === tab.key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar asset 3D..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg bg-white max-h-[460px]">
        {items.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            Nenhum item encontrado para &ldquo;{query}&rdquo;.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 px-3.5 py-2.5 hover:bg-slate-50 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-slate-900">{item.id}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-slate-500 truncate">{item.subtitle}</span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed line-clamp-2">
                  {item.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onInsertToken(item.id)}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3 h-3" />
                <span>Usar</span>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
