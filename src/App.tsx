import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  Barcode,
  History,
  Loader2,
  Moon,
  ScanBarcode,
  ShieldAlert,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  AllergenProfile,
  AppTab,
  FoodProduct,
  HistoryEntry,
  ThemeMode,
} from './types/food';
import {EU_ALLERGENS} from './lib/allergens';
import {fetchFoodProductFromNetwork} from './lib/openFoodFacts';
import {
  clearAllHistory,
  deleteHistoryItem,
  getCachedProductByCode,
  loadAllergenProfile,
  loadHistory,
  loadTheme,
  saveAllergenProfile,
  saveTheme,
  toggleHistoryFavorite,
  upsertHistoryProduct,
} from './lib/storage';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {BrandMark} from './components/BrandMark';
import {BarcodeScanner} from './components/BarcodeScanner';
import {ManualBarcodeInput} from './components/ManualBarcodeInput';
import {ProductSheet} from './components/ProductSheet';
import {HistoryView} from './components/HistoryView';
import {AllergenProfileView} from './components/AllergenProfileView';
import {PWAInstallControl} from './components/PWAInstallControl';
import {KofiFloatingPrompt, KofiFooterButton} from './components/KofiSupport';
import {SuiteBackButton} from './components/SuiteBackButton';

interface LookupFeedback {
  type: 'not_found' | 'offline_miss' | 'error';
  code: string;
  message: string;
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<AppTab>('scan');
  const [profile, setProfile] = useState<AllergenProfile>(() => loadAllergenProfile());
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeProduct, setActiveProduct] = useState<FoodProduct | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lookupFeedback, setLookupFeedback] = useState<LookupFeedback | null>(null);

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    void loadHistory().then((items) => setHistory(items));
  }, []);

  // Dynamic SEO title & meta description per active view / product
  useEffect(() => {
    const descEl = document.querySelector('meta[name="description"]');
    if (activeTab === 'scan' && activeProduct) {
      document.title = `${activeProduct.name} · Alimentos by XivIoT`;
      if (descEl) {
        descEl.setAttribute(
          'content',
          `Ficha nutricional y control de alérgenos para ${activeProduct.name} (${activeProduct.code}) en Alimentos by XivIoT.`,
        );
      }
      return;
    }

    if (activeTab === 'history') {
      document.title = 'Historial guardado · Alimentos by XivIoT';
      if (descEl) {
        descEl.setAttribute(
          'content',
          'Consulta tus alimentos escaneados sin cobertura y recalcula alertas de alérgenos al instante en Alimentos by XivIoT.',
        );
      }
      return;
    }

    if (activeTab === 'allergens') {
      document.title = 'Perfil de alérgenos · Alimentos by XivIoT';
      if (descEl) {
        descEl.setAttribute(
          'content',
          'Configura los 14 alérgenos de la UE y palabras clave personalizadas en Alimentos by XivIoT.',
        );
      }
      return;
    }

    document.title = 'Alimentos by XivIoT – Escáner de alérgenos y nutrición';
    if (descEl) {
      descEl.setAttribute(
        'content',
        'Escanea códigos de barras en el supermercado con Alimentos by XivIoT: alertas instantáneas de alérgenos y trazas, Nutri-Score, NOVA e historial 100% offline.',
      );
    }
  }, [activeTab, activeProduct]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleProfileChange = (next: AllergenProfile) => {
    setProfile(next);
    saveAllergenProfile(next);
  };

  const handleLookupCode = useCallback(
    async (rawCode: string) => {
      const code = rawCode.replace(/\D/g, '').trim();
      if (!/^\d{4,18}$/.test(code)) return;

      setActiveTab('scan');
      setLookupFeedback(null);

      // 1. Instant local cache check for offline / zero-latency display
      const cached = await getCachedProductByCode(code);
      if (cached) {
        setActiveProduct(cached.product);
        setSourceLabel(
          navigator.onLine
            ? 'Historial local · Comprobando actualización…'
            : 'Historial local (sin cobertura)',
        );
      } else {
        setActiveProduct(null);
      }

      if (!navigator.onLine) {
        if (!cached) {
          setLookupFeedback({
            type: 'offline_miss',
            code,
            message: `Sin cobertura y sin ficha guardada para el código ${code}. Conéctate para consultarlo la primera vez.`,
          });
        }
        return;
      }

      // 2. Network lookup
      setIsLoading(true);
      try {
        const result = await fetchFoodProductFromNetwork(code);
        if (result.found && result.product) {
          setActiveProduct(result.product);
          setLookupFeedback(null);
          setSourceLabel('Catálogo alimentario · Guardado localmente');
          const updatedHistory = await upsertHistoryProduct(result.product);
          setHistory(updatedHistory);
        } else if (result.source === 'not_found') {
          if (!cached) {
            setActiveProduct(null);
            setLookupFeedback({
              type: 'not_found',
              code,
              message: `No se encontró ningún producto registrado con el código ${code}.`,
            });
          } else {
            setSourceLabel('Historial local');
          }
        } else if (!cached) {
          setActiveProduct(null);
          setLookupFeedback({
            type: 'error',
            code,
            message:
              result.errorMessage ||
              'No se pudo obtener la ficha en este momento. Inténtalo de nuevo.',
          });
        } else {
          setSourceLabel('Historial local');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const handleSelectHistoryEntry = (entry: HistoryEntry) => {
    setActiveProduct(entry.product);
    setLookupFeedback(null);
    setSourceLabel('Historial local');
    setActiveTab('scan');
  };

  const handleToggleFavorite = async (code: string) => {
    const updated = await toggleHistoryFavorite(code);
    setHistory(updated);
  };

  const handleDeleteHistory = async (code: string) => {
    const updated = await deleteHistoryItem(code);
    setHistory(updated);
  };

  const handleClearHistory = async () => {
    const updated = await clearAllHistory();
    setHistory(updated);
  };

  const activeAllergenNames = useMemo(() => {
    const euLabels = profile.enabledAllergens
      .map((id) => EU_ALLERGENS.find((a) => a.id === id)?.shortLabel)
      .filter((label): label is string => Boolean(label));
    return [...euLabels, ...profile.customKeywords];
  }, [profile]);

  const activeProductFavorite = useMemo(() => {
    if (!activeProduct) return false;
    return history.some((item) => item.code === activeProduct.code && item.isFavorite);
  }, [activeProduct, history]);

  const navItems: Array<{id: AppTab; label: string; icon: React.ReactNode}> = [
    {id: 'scan', label: 'Escanear', icon: <ScanBarcode className="w-5 h-5" />},
    {id: 'history', label: 'Historial', icon: <History className="w-5 h-5" />},
    {id: 'allergens', label: 'Alérgenos', icon: <ShieldAlert className="w-5 h-5" />},
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#fafafa] dark:bg-[#0f0f0f] text-neutral-950 dark:text-neutral-50">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[376px] xl:w-[392px] lg:fixed lg:inset-y-0 lg:left-0 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-5 xl:p-6 z-20">
        <div className="flex items-center justify-between gap-2.5 shrink-0">
          <div className="min-w-0 flex-1">
            <BrandMark compact />
          </div>
          <SuiteBackButton />
        </div>

        <div className="mt-6 shrink-0">
          <ManualBarcodeInput
            onLookup={(code) => void handleLookupCode(code)}
            isLoading={isLoading}
            compact
          />
        </div>

        {/* Navigation */}
        <nav aria-label="Navegación principal" className="mt-6 space-y-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.id === 'history' && history.length > 0 && (
                  <span
                    className={`font-mono-tabular text-xs ${
                      isActive
                        ? 'text-neutral-300 dark:text-neutral-700'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    {history.length}
                  </span>
                )}
                {item.id === 'allergens' && activeAllergenNames.length > 0 && (
                  <span
                    className={`font-mono-tabular text-xs ${
                      isActive
                        ? 'text-neutral-300 dark:text-neutral-700'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    {activeAllergenNames.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Allergen Summary */}
        <div className="mt-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-[#fafafa] dark:bg-[#0f0f0f] p-4 flex-1 min-h-0 overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
              Perfil activo
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('allergens')}
              className="text-xs font-semibold text-neutral-950 dark:text-white underline underline-offset-4 hover:opacity-75"
            >
              Editar
            </button>
          </div>
          {activeAllergenNames.length > 0 ? (
            <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              {activeAllergenNames.join(' · ')}
            </p>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Sin alérgenos seleccionados. Añade tus intolerancias para activar alertas.
            </p>
          )}
        </div>

        {/* Permanent Desktop Footer */}
        <footer className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3 shrink-0">
          <KofiFooterButton fullWidth />
          <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-semibold text-neutral-700 dark:text-neutral-300">
              Alimentos by XivIoT
            </span>
            <span>Datos Open Food Facts</span>
          </div>
        </footer>
      </aside>

      {/* Mobile Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 px-3 py-1.5 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#171717]/95 backdrop-blur-md space-y-1">
        <div className="flex items-center justify-between gap-2 min-h-[38px]">
          <div className="min-w-0 flex-1">
            <BrandMark compact />
          </div>
          <SuiteBackButton compact />
        </div>

        <div className="flex items-center justify-between gap-2 min-h-[44px]">
          <span
            aria-label={isOnline ? 'Estado: Online' : 'Estado: Offline'}
            className={`inline-flex items-center gap-1 text-xs font-semibold ${
              isOnline
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{isOnline ? 'Online' : 'Offline'}</span>
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallControl compact />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 lg:pl-[376px] xl:pl-[392px] flex flex-col min-h-screen">
        {/* Desktop Top Utility Bar */}
        <div className="hidden lg:flex items-center justify-between gap-4 px-8 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717]">
          <div className="flex items-center gap-2 text-xs font-semibold">
            {isOnline ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <Wifi className="w-4 h-4" />
                <span>Online · Catálogo conectado</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                <WifiOff className="w-4 h-4" />
                <span>Offline · Funcionando con historial local</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallControl />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="min-h-[44px] px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4" />
                  <span>Modo claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" />
                  <span>Modo oscuro</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Workspace */}
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10">
          {activeTab === 'scan' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 dark:text-white">
                    Escáner de alimentos
                  </h1>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                    Enfoca el código de barras o introdúcelo abajo para comprobar alérgenos y nutrición al instante.
                  </p>
                </div>
              </div>

              {/* Camera Scanner */}
              <BarcodeScanner
                active={activeTab === 'scan'}
                onDetected={(code) => void handleLookupCode(code)}
              />

              {/* Always-accessible Manual Input on Mobile & Main View */}
              <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-4">
                <ManualBarcodeInput
                  onLookup={(code) => void handleLookupCode(code)}
                  isLoading={isLoading}
                />
              </div>

              {/* Loading State */}
              {isLoading && (
                <div
                  role="status"
                  className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-5 flex items-center gap-3 text-sm font-semibold text-neutral-800 dark:text-neutral-200"
                >
                  <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                  <span>Consultando ficha nutricional y alérgenos…</span>
                </div>
              )}

              {/* Feedback Banner (Not found / Offline Miss / Error) */}
              {lookupFeedback && !isLoading && (
                <div
                  role="alert"
                  className="rounded-2xl border border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/40 p-5 flex items-start gap-3"
                >
                  <AlertCircle className="w-6 h-6 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-base font-bold text-neutral-950 dark:text-white">
                      {lookupFeedback.type === 'not_found'
                        ? 'Producto no encontrado'
                        : lookupFeedback.type === 'offline_miss'
                          ? 'Sin cobertura en este pasillo'
                          : 'No se pudo completar la consulta'}
                    </p>
                    <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-300">
                      {lookupFeedback.message}
                    </p>
                  </div>
                </div>
              )}

              {/* Active Product Sheet */}
              {activeProduct && (
                <ProductSheet
                  product={activeProduct}
                  profile={profile}
                  isFavorite={activeProductFavorite}
                  onToggleFavorite={(code) => void handleToggleFavorite(code)}
                  sourceLabel={sourceLabel}
                />
              )}

              {/* Clean Empty Welcome Guide before first scan */}
              {!activeProduct && !isLoading && !lookupFeedback && (
                <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <Barcode className="w-6 h-6 text-neutral-800 dark:text-neutral-200 shrink-0 mt-0.5" />
                    <div>
                      <h2 className="text-base font-bold text-neutral-950 dark:text-white">
                        Listo para tu compra en el supermercado
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                        Escanea cualquier envase con código EAN-13, EAN-8, UPC o Code 128. Todos los productos consultados se guardan automáticamente para que puedas revisarlos incluso sin cobertura.
                      </p>
                    </div>
                  </div>

                  {activeAllergenNames.length === 0 && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('allergens')}
                        className="min-h-[44px] px-4 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold hover:opacity-90 transition-opacity"
                      >
                        Configurar mis alérgenos primero
                      </button>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <HistoryView
              entries={history}
              profile={profile}
              onSelectEntry={handleSelectHistoryEntry}
              onToggleFavorite={(code) => void handleToggleFavorite(code)}
              onDeleteEntry={(code) => void handleDeleteHistory(code)}
              onClearAll={() => void handleClearHistory()}
            />
          )}

          {activeTab === 'allergens' && (
            <AllergenProfileView
              profile={profile}
              onChangeProfile={handleProfileChange}
            />
          )}

          {/* Mobile Footer inside scrollable area */}
          <footer className="lg:hidden mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-neutral-950 dark:text-white">
                  Alimentos by XivIoT
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Catálogo Open Food Facts · Uso offline en supermercado
                </p>
              </div>
              <KofiFooterButton />
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Pestañas principales"
        className="tab-bar-mobile lg:hidden fixed bottom-0 left-0 right-0 z-30 h-[60px] border-t border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#171717]/95 backdrop-blur-md grid grid-cols-3"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-neutral-950 dark:text-white'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Ko-fi Non-intrusive Scheduled Floating Prompt */}
      <KofiFloatingPrompt />
    </div>
  );
}
