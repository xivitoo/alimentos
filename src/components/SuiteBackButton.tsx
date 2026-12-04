import React from 'react';
import {ArrowLeft} from 'lucide-react';

export const SUITE_HOME_URL = 'https://xivitoo.github.io/';

interface SuiteBackButtonProps {
  compact?: boolean;
}

export const SuiteBackButton: React.FC<SuiteBackButtonProps> = ({compact = false}) => (
  <a
    href={SUITE_HOME_URL}
    aria-label="Volver a la Suite"
    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white ${
      compact
        ? 'min-h-[36px] px-2.5 py-1.5 text-xs'
        : 'min-h-[44px] px-3 py-2 text-xs'
    }`}
  >
    <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    <span>Volver a la Suite</span>
  </a>
);
