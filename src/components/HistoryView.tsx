import React, {useMemo, useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Package,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type {AllergenProfile, HistoryEntry, HistoryFilter} from '../types/food';
import {evaluateProductAllergens} from '../lib/allergens';

interface HistoryViewProps {
  entries: HistoryEntry[];
  profile: AllergenProfile;
  onSelectEntry: (entry: HistoryEntry) => void;
  onToggleFavorite: (code: string) => void;
  onDeleteEntry: (code: string) => void;
  onClearAll: () => void;
}

const FILTER_LABELS: Array<{id: HistoryFilter; label: string}> = [
  {id: 'all', label: 'Todos'},
  {id: 'alerts', label: 'Con alertas'},
  {id: 'safe', label: 'Aptos'},
  {id: 'favorites', label: 'Favoritos'},
];

function formatDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  entries,
  profile,
  onSelectEntry,
  onToggleFavorite,
  onDeleteEntry,
  onClearAll,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const evaluatedEntries = useMemo(() => {
    return entries.map((entry) => ({
      entry,
      evaluation: evaluateProductAllergens(entry.product, profile),
    }));
  }, [entries, profile]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evaluatedEntries.filter(({entry, evaluation}) => {
      if (filter === 'alerts' && evaluation.status === 'safe') return false;
      if (filter === 'safe' && evaluation.status !== 'safe') return false;
      if (filter === 'favorites' && !entry.isFavorite) return false;

      if (!q) return true;
      const hay = `${entry.product.name} ${entry.product.brands} ${entry.code}`.toLowerCase();
      return hay.includes(q);
    });
  }, [evaluatedEntries, filter, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 dark:text-white">
            Historial guardado
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Disponible sin cobertura. Las alertas se recalculan al instante con tu perfil actual.
          </p>
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[44px] px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 inline-flex items-center gap-2 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Vaciar historial</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors"
                >
                  Confirmar borrado
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Search + Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, marca o código de barras…"
            aria-label="Buscar en el historial"
            className="w-full min-h-[44px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 pl-10 pr-10 text-sm text-neutral-950 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-0 top-0 bottom-0 min-w-[44px] flex items-center justify-center text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-neutral-200/70 dark:bg-neutral-800/80"
          role="tablist"
          aria-label="Filtrar historial"
        >
          {FILTER_LABELS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[44px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-8 text-center">
          <Package className="w-9 h-9 mx-auto text-neutral-400 dark:text-neutral-600" />
          <p className="mt-3 text-base font-bold text-neutral-950 dark:text-white">
            {entries.length === 0
              ? 'Todavía no hay productos en el historial'
              : 'No hay coincidencias con este filtro'}
          </p>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {entries.length === 0
              ? 'Cada producto que escanees o consultes se guardará aquí automáticamente para uso sin conexión.'
              : 'Prueba con otro término de búsqueda o cambia el filtro superior.'}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-neutral-200 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] overflow-hidden">
          {filtered.map(({entry, evaluation}) => (
            <li key={entry.code} className="flex items-stretch">
              <button
                type="button"
                onClick={() => onSelectEntry(entry)}
                className="flex-1 min-w-0 p-4 text-left flex items-center gap-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-900/60 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 overflow-hidden shrink-0 flex items-center justify-center">
                  {entry.product.imageSmallUrl ? (
                    <img
                      src={entry.product.imageSmallUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain bg-white"
                    />
                  ) : (
                    <Package className="w-5 h-5 text-neutral-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-neutral-950 dark:text-white truncate">
                    {entry.product.name}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400 truncate">
                    {[
                      entry.product.brands || 'Sin marca',
                      entry.code,
                      formatDate(entry.scannedAt),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>

                  <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold">
                    {evaluation.status === 'danger' && (
                      <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>Contiene {evaluation.matchedAllergens.join(', ')}</span>
                      </span>
                    )}
                    {evaluation.status === 'warning' && (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {evaluation.matchedTraces.length > 0
                            ? `Trazas: ${evaluation.matchedTraces.join(', ')}`
                            : 'Datos sin confirmar'}
                        </span>
                      </span>
                    )}
                    {evaluation.status === 'safe' && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Apto</span>
                      </span>
                    )}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1 pr-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(entry.code)}
                  aria-label={entry.isFavorite ? 'Quitar favorito' : 'Marcar favorito'}
                  aria-pressed={entry.isFavorite}
                  className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors ${
                    entry.isFavorite
                      ? 'text-amber-500'
                      : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                  }`}
                >
                  <Star className={`w-4 h-4 ${entry.isFavorite ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.code)}
                  aria-label={`Eliminar ${entry.product.name} del historial`}
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-neutral-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
