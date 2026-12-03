import React, {useState} from 'react';
import {Search, X} from 'lucide-react';

interface ManualBarcodeInputProps {
  onLookup: (code: string) => void;
  isLoading?: boolean;
  compact?: boolean;
  placeholder?: string;
}

export const ManualBarcodeInput: React.FC<ManualBarcodeInputProps> = ({
  onLookup,
  isLoading = false,
  compact = false,
  placeholder = 'Ej. 8480000823212',
}) => {
  const [value, setValue] = useState('');
  const [validationMsg, setValidationMsg] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 18);
    setValue(digitsOnly);
    if (validationMsg) setValidationMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = value.replace(/\D/g, '').trim();
    if (cleaned.length < 4) {
      setValidationMsg('Introduce al menos 4 dígitos del código.');
      return;
    }
    setValidationMsg('');
    onLookup(cleaned);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full" noValidate>
      <label
        htmlFor={compact ? 'sidebar-barcode-input' : 'main-barcode-input'}
        className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5"
      >
        Código de barras manual
      </label>
      <div className="flex items-stretch gap-2">
        <div className="relative flex-1 min-w-0">
          <input
            id={compact ? 'sidebar-barcode-input' : 'main-barcode-input'}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            aria-label="Código de barras numérico"
            className="w-full min-h-[44px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 pl-3.5 pr-10 text-sm font-mono-tabular text-neutral-950 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
          />
          {value.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setValue('');
                setValidationMsg('');
              }}
              aria-label="Limpiar código"
              className="absolute right-0 top-0 bottom-0 min-w-[44px] flex items-center justify-center text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="min-h-[44px] px-4 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span>{compact ? 'Ir' : 'Consultar'}</span>
        </button>
      </div>
      {validationMsg && (
        <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          {validationMsg}
        </p>
      )}
    </form>
  );
};
