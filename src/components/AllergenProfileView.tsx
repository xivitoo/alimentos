import React, {useState} from 'react';
import {Check, Plus, ShieldCheck, X} from 'lucide-react';
import type {AllergenProfile, EuAllergenId} from '../types/food';
import {EU_ALLERGENS, normalizeText} from '../lib/allergens';

interface AllergenProfileViewProps {
  profile: AllergenProfile;
  onChangeProfile: (next: AllergenProfile) => void;
}

const QUICK_CUSTOM_SUGGESTIONS = [
  'aceite de palma',
  'fructosa',
  'sorbitol',
  'glutamato',
];

export const AllergenProfileView: React.FC<AllergenProfileViewProps> = ({
  profile,
  onChangeProfile,
}) => {
  const [keywordInput, setKeywordInput] = useState('');

  const toggleAllergen = (id: EuAllergenId) => {
    const exists = profile.enabledAllergens.includes(id);
    const nextAllergens = exists
      ? profile.enabledAllergens.filter((item) => item !== id)
      : [...profile.enabledAllergens, id];
    onChangeProfile({
      ...profile,
      enabledAllergens: nextAllergens,
    });
  };

  const addCustomKeyword = (raw: string) => {
    const cleaned = raw.trim();
    if (cleaned.length < 2) return;
    const normNew = normalizeText(cleaned);
    const alreadyExists = profile.customKeywords.some(
      (existing) => normalizeText(existing) === normNew,
    );
    if (alreadyExists) {
      setKeywordInput('');
      return;
    }
    onChangeProfile({
      ...profile,
      customKeywords: [...profile.customKeywords, cleaned],
    });
    setKeywordInput('');
  };

  const removeCustomKeyword = (kw: string) => {
    onChangeProfile({
      ...profile,
      customKeywords: profile.customKeywords.filter((item) => item !== kw),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCustomKeyword(keywordInput);
  };

  const activeCount = profile.enabledAllergens.length + profile.customKeywords.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 dark:text-white">
          Perfil de alérgenos
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Se guarda en este dispositivo y recalcula al instante todos los productos escaneados e historial sin conexión.
        </p>
        <p className="mt-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
          {activeCount === 0
            ? 'Ningún alérgeno o palabra clave activa'
            : `${activeCount} ${activeCount === 1 ? 'restricción activa' : 'restricciones activas'}`}
        </p>
      </div>

      {/* 14 EU Allergens */}
      <section aria-labelledby="eu-allergens-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="eu-allergens-heading"
            className="text-base font-bold text-neutral-950 dark:text-white"
          >
            Los 14 alérgenos de la Unión Europea
          </h2>
          {profile.enabledAllergens.length > 0 && (
            <button
              type="button"
              onClick={() => onChangeProfile({...profile, enabledAllergens: []})}
              className="min-h-[44px] px-3 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
            >
              Desmarcar todos
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {EU_ALLERGENS.map((allergen) => {
            const checked = profile.enabledAllergens.includes(allergen.id);
            return (
              <button
                key={allergen.id}
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => toggleAllergen(allergen.id)}
                className={`min-h-[56px] w-full rounded-2xl border p-3.5 text-left flex items-start justify-between gap-3 transition-colors ${
                  checked
                    ? 'border-neutral-950 dark:border-white bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] text-neutral-950 dark:text-white hover:bg-neutral-50 dark:hover:bg-neutral-900'
                }`}
              >
                <div className="min-w-0">
                  <span className="block text-sm font-bold">{allergen.label}</span>
                  <span
                    className={`mt-0.5 block text-xs leading-snug ${
                      checked
                        ? 'text-neutral-300 dark:text-neutral-700'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    {allergen.description}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center border mt-0.5 ${
                    checked
                      ? 'border-white/30 dark:border-neutral-900/30 bg-white/15 dark:bg-neutral-950/10'
                      : 'border-neutral-300 dark:border-neutral-700'
                  }`}
                >
                  {checked && <Check className="w-4 h-4" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom keywords */}
      <section
        aria-labelledby="custom-keywords-heading"
        className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-5 space-y-4"
      >
        <div>
          <h2
            id="custom-keywords-heading"
            className="text-base font-bold text-neutral-950 dark:text-white"
          >
            Ingredientes o palabras clave personalizadas
          </h2>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            Añade aditivos, azúcares o ingredientes concretos que quieras evitar (ej. fructosa, aceite de palma, sorbitol).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="Ej. fructosa, sorbitol…"
            aria-label="Ingrediente o palabra clave a evitar"
            className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3.5 text-sm text-neutral-950 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
          />
          <button
            type="submit"
            disabled={keywordInput.trim().length < 2}
            className="min-h-[44px] px-4 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 text-sm font-semibold inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-40 transition-opacity whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Añadir</span>
          </button>
        </form>

        {/* Quick suggestions */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">Sugerencias:</span>
          {QUICK_CUSTOM_SUGGESTIONS.map((suggestion) => {
            const exists = profile.customKeywords.some(
              (k) => normalizeText(k) === normalizeText(suggestion),
            );
            return (
              <button
                key={suggestion}
                type="button"
                disabled={exists}
                onClick={() => addCustomKeyword(suggestion)}
                className="min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 transition-colors"
              >
                + {suggestion}
              </button>
            );
          })}
        </div>

        {/* Active custom keywords */}
        {profile.customKeywords.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            {profile.customKeywords.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => removeCustomKeyword(kw)}
                aria-label={`Eliminar palabra clave ${kw}`}
                className="min-h-[44px] pl-3.5 pr-2.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold inline-flex items-center gap-2 hover:opacity-85 transition-opacity"
              >
                <span>{kw}</span>
                <X className="w-4 h-4" />
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 pt-1">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>No tienes palabras clave personalizadas añadidas.</span>
          </div>
        )}
      </section>
    </div>
  );
};
