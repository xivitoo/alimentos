import React, {useCallback, useEffect, useRef, useState} from 'react';
import {X} from 'lucide-react';

export const KOFI_URL = 'https://ko-fi.com/U1D02BMLEE';
const INITIAL_DELAY_MS = 120_000; // 2 minutos
const REPEAT_DELAY_MS = 600_000; // 10 minutos

export const KofiCupIcon: React.FC<{className?: string}> = ({className = 'w-4 h-4'}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M4 7h12.5a3.5 3.5 0 0 1 0 7H15v1.5A4.5 4.5 0 0 1 10.5 20h-2A4.5 4.5 0 0 1 4 15.5V7Z"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15 9.5h1.5a1.5 1.5 0 0 1 0 3H15"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 13.8c-.95-.78-1.6-1.4-1.6-2.15a1.15 1.15 0 0 1 2.04-.72.45.45 0 0 0 .72 0 1.15 1.15 0 0 1 2.04.72c0 .75-.65 1.37-1.6 2.15l-.8.65-.8-.65Z"
      fill="currentColor"
    />
  </svg>
);

export const KofiFooterButton: React.FC<{fullWidth?: boolean}> = ({fullWidth = false}) => (
  <a
    href={KOFI_URL}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Apoyar Alimentos by XivIoT con una donación en Ko-fi"
    className={`${
      fullWidth ? 'w-full justify-center' : 'inline-flex justify-center'
    } min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white`}
  >
    <KofiCupIcon className="w-4 h-4 shrink-0" />
    <span>Donación</span>
  </a>
);

export const KofiFloatingPrompt: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const nextShowAtRef = useRef<number>(Date.now() + INITIAL_DELAY_MS);
  const timerRef = useRef<number | null>(null);

  const scheduleNextCheck = useCallback((delayMs: number) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const clampedDelay = Math.max(0, delayMs);
    nextShowAtRef.current = Date.now() + clampedDelay;
    timerRef.current = window.setTimeout(() => {
      if (document.visibilityState === 'visible') {
        setVisible(true);
      }
    }, clampedDelay);
  }, []);

  useEffect(() => {
    scheduleNextCheck(INITIAL_DELAY_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      if (visible) return;
      const remaining = nextShowAtRef.current - Date.now();
      if (remaining <= 0) {
        setVisible(true);
      } else {
        scheduleNextCheck(remaining);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [scheduleNextCheck, visible]);

  const dismissAndReschedule = () => {
    setVisible(false);
    scheduleNextCheck(REPEAT_DELAY_MS);
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Apoya Alimentos by XivIoT"
      className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-[360px] z-40 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-4 shadow-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-neutral-950 dark:text-white">
            ¿Te ayuda Alimentos by XivIoT en la compra?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
            Es gratuita y sin anuncios. Si quieres apoyar su mantenimiento, puedes invitar a un café.
          </p>
        </div>
        <button
          type="button"
          onClick={dismissAndReschedule}
          aria-label="Cerrar aviso de donación"
          className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-xl text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <a
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={dismissAndReschedule}
          className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 hover:opacity-90 transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white"
        >
          <KofiCupIcon className="w-4 h-4 shrink-0" />
          <span>Donación</span>
        </a>
        <button
          type="button"
          onClick={dismissAndReschedule}
          className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white"
        >
          Ahora no
        </button>
      </div>
    </aside>
  );
};
