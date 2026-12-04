import React, {useState} from 'react';
import {Download, Share, PlusSquare, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {SuiteBackButton} from './SuiteBackButton';

interface PWAInstallControlProps {
  compact?: boolean;
}

export const PWAInstallControl: React.FC<PWAInstallControlProps> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSModal(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Instalar aplicación Alimentos by XivIoT"
        className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white ${
          compact ? 'min-w-[44px] px-2.5' : 'px-3.5 py-2'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className={compact ? 'hidden sm:inline' : ''}>Instalar PWA</span>
      </button>

      {showIOSModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="ios-install-title"
                  className="text-lg font-bold text-neutral-950 dark:text-white"
                >
                  Instalar Alimentos by XivIoT en iOS
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
                  Úsala como aplicación independiente y sin cobertura en cualquier pasillo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                aria-label="Cerrar instrucciones de instalación"
                className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 flex items-center justify-center rounded-xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 dark:text-neutral-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-sm text-neutral-800 dark:text-neutral-200">
              <li className="flex items-start gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 p-3">
                <Share className="w-5 h-5 shrink-0 mt-0.5 text-neutral-900 dark:text-white" />
                <span>
                  1. Pulsa el botón <strong>Compartir</strong> en la barra de herramientas de Safari.
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 p-3">
                <PlusSquare className="w-5 h-5 shrink-0 mt-0.5 text-neutral-900 dark:text-white" />
                <span>
                  2. Desliza hacia abajo y selecciona <strong>Añadir a pantalla de inicio</strong>.
                </span>
              </li>
            </ol>

            <div className="mt-5 flex items-center justify-between gap-2.5">
              <SuiteBackButton />
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
