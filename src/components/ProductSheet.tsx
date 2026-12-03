import React, {useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Package,
  ShieldAlert,
  Star,
} from 'lucide-react';
import type {
  AllergenProfile,
  FoodProduct,
  NovaGroup,
  NutriScoreGrade,
} from '../types/food';
import {
  evaluateProductAllergens,
  formatTagLabel,
  highlightIngredientText,
} from '../lib/allergens';

interface ProductSheetProps {
  product: FoodProduct;
  profile: AllergenProfile;
  isFavorite: boolean;
  onToggleFavorite: (code: string) => void;
  sourceLabel: string;
}

const NUTRISCORE_GRADES: NutriScoreGrade[] = ['a', 'b', 'c', 'd', 'e'];

const NUTRISCORE_STYLES: Record<NutriScoreGrade, {bg: string; text: string; label: string}> = {
  a: {bg: 'bg-[#038141]', text: 'text-white', label: 'Calidad nutricional muy alta'},
  b: {bg: 'bg-[#85bb2f]', text: 'text-neutral-950', label: 'Buena calidad nutricional'},
  c: {bg: 'bg-[#fecb02]', text: 'text-neutral-950', label: 'Calidad nutricional media'},
  d: {bg: 'bg-[#ee8100]', text: 'text-neutral-950', label: 'Calidad nutricional baja'},
  e: {bg: 'bg-[#e63e11]', text: 'text-white', label: 'Calidad nutricional muy baja'},
};

const NOVA_META: Record<
  NovaGroup,
  {title: string; description: string; badgeClass: string}
> = {
  1: {
    title: 'NOVA 1 · Sin procesar',
    description: 'Alimentos naturales o mínimamente procesados',
    badgeClass: 'bg-emerald-600 text-white',
  },
  2: {
    title: 'NOVA 2 · Ingrediente culinario',
    description: 'Aceites, mantequilla, azúcar o sal de cocina',
    badgeClass: 'bg-lime-500 text-neutral-950',
  },
  3: {
    title: 'NOVA 3 · Alimento procesado',
    description: 'Conservas, panes artesanales o quesos sencillos',
    badgeClass: 'bg-amber-400 text-neutral-950',
  },
  4: {
    title: 'NOVA 4 · Ultraprocesado',
    description: 'Formulación industrial con aditivos o extractos',
    badgeClass: 'bg-red-600 text-white',
  },
};

type NutrientLevel = 'bajo' | 'medio' | 'alto';

function getNutrientLevel(
  key: 'fat' | 'sat' | 'sugars' | 'salt',
  value?: number,
): NutrientLevel | null {
  if (value === undefined) return null;
  if (key === 'fat') {
    if (value <= 3) return 'bajo';
    if (value <= 17.5) return 'medio';
    return 'alto';
  }
  if (key === 'sat') {
    if (value <= 1.5) return 'bajo';
    if (value <= 5) return 'medio';
    return 'alto';
  }
  if (key === 'sugars') {
    if (value <= 5) return 'bajo';
    if (value <= 22.5) return 'medio';
    return 'alto';
  }
  if (key === 'salt') {
    if (value <= 0.3) return 'bajo';
    if (value <= 1.5) return 'medio';
    return 'alto';
  }
  return null;
}

const LEVEL_STYLES: Record<NutrientLevel, {text: string; bar: string; label: string}> = {
  bajo: {
    text: 'text-emerald-700 dark:text-emerald-400',
    bar: 'bg-emerald-500',
    label: 'Bajo',
  },
  medio: {
    text: 'text-amber-700 dark:text-amber-400',
    bar: 'bg-amber-500',
    label: 'Medio',
  },
  alto: {
    text: 'text-red-700 dark:text-red-400',
    bar: 'bg-red-500',
    label: 'Alto',
  },
};

function formatNumber(val?: number, decimals = 1): string {
  if (val === undefined || !Number.isFinite(val)) return '—';
  const rounded = Number(val.toFixed(decimals));
  return rounded.toString().replace('.', ',');
}

export const ProductSheet: React.FC<ProductSheetProps> = ({
  product,
  profile,
  isFavorite,
  onToggleFavorite,
  sourceLabel,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const evaluation = evaluateProductAllergens(product, profile);
  const segments = highlightIngredientText(
    product.ingredientsText,
    evaluation.matchedTermsForHighlight,
  );

  const nut = product.nutriments;

  const nutrientRows: Array<{
    label: string;
    value: string;
    unit: string;
    level: NutrientLevel | null;
  }> = [
    {
      label: 'Energía',
      value: nut.energyKcal100g !== undefined ? Math.round(nut.energyKcal100g).toString() : '—',
      unit: 'kcal',
      level: null,
    },
    {
      label: 'Grasas',
      value: formatNumber(nut.fat100g),
      unit: 'g',
      level: getNutrientLevel('fat', nut.fat100g),
    },
    {
      label: 'de las cuales saturadas',
      value: formatNumber(nut.saturatedFat100g),
      unit: 'g',
      level: getNutrientLevel('sat', nut.saturatedFat100g),
    },
    {
      label: 'Hidratos de carbono',
      value: formatNumber(nut.carbohydrates100g),
      unit: 'g',
      level: null,
    },
    {
      label: 'de los cuales azúcares',
      value: formatNumber(nut.sugars100g),
      unit: 'g',
      level: getNutrientLevel('sugars', nut.sugars100g),
    },
    {
      label: 'Fibra alimentaria',
      value: formatNumber(nut.fiber100g),
      unit: 'g',
      level: null,
    },
    {
      label: 'Proteínas',
      value: formatNumber(nut.proteins100g),
      unit: 'g',
      level: null,
    },
    {
      label: 'Sal',
      value: formatNumber(nut.salt100g, 2),
      unit: 'g',
      level: getNutrientLevel('salt', nut.salt100g),
    },
  ];

  return (
    <article
      aria-label={`Ficha de ${product.name}`}
      className="space-y-5"
    >
      {/* Giant top safety banner */}
      {evaluation.status === 'danger' && (
        <div
          role="alert"
          className="rounded-2xl bg-red-600 text-white p-5 shadow-sm border border-red-700"
        >
          <div className="flex items-start gap-3.5">
            <ShieldAlert className="w-8 h-8 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-extrabold leading-tight">
                ¡ATENCIÓN! Contiene {evaluation.matchedAllergens.join(', ')}
              </p>
              <p className="mt-1.5 text-sm text-red-50 leading-relaxed">
                Este producto coincide con tu perfil de alérgenos o palabras clave a evitar.
                {evaluation.matchedTraces.length > 0 &&
                  ` También declara posibles trazas de: ${evaluation.matchedTraces.join(', ')}.`}
              </p>
            </div>
          </div>
        </div>
      )}

      {evaluation.status === 'warning' && (
        <div
          role="alert"
          className="rounded-2xl bg-amber-400 dark:bg-amber-500 text-neutral-950 p-5 shadow-sm border border-amber-500 dark:border-amber-600"
        >
          <div className="flex items-start gap-3.5">
            <AlertTriangle className="w-8 h-8 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-extrabold leading-tight">
                {evaluation.matchedTraces.length > 0
                  ? `PRECAUCIÓN: Puede contener trazas de ${evaluation.matchedTraces.join(', ')}`
                  : 'Ingredientes o alérgenos sin confirmar en el catálogo'}
              </p>
              <p className="mt-1.5 text-sm text-neutral-900 font-medium leading-relaxed">
                {evaluation.missingDataReason
                  ? evaluation.missingDataReason
                  : 'El fabricante advierte posible presencia de trazas. Revisa el etiquetado del envase físico.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {evaluation.status === 'safe' && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-600 text-white p-5 shadow-sm border border-emerald-700"
        >
          <div className="flex items-start gap-3.5">
            <CheckCircle2 className="w-8 h-8 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-extrabold leading-tight">
                APTO según tu perfil de alérgenos
              </p>
              <p className="mt-1.5 text-sm text-emerald-50 leading-relaxed">
                {evaluation.hasEmptyProfile
                  ? 'Sin restricciones activas en tu perfil. Marca tus alérgenos en la pestaña Alérgenos para recibir alertas personalizadas.'
                  : 'Los ingredientes y alérgenos declarados no coinciden con las restricciones de tu perfil.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Product Header Card */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 overflow-hidden shrink-0 flex items-center justify-center">
            {product.imageUrl && !imgFailed ? (
              <img
                src={product.imageUrl}
                alt={`Envase de ${product.name}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-contain bg-white"
              />
            ) : (
              <Package className="w-9 h-9 text-neutral-400 dark:text-neutral-600" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-950 dark:text-white break-words">
                  {product.name}
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
                  {[product.brands || 'Marca no especificada', product.quantity]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleFavorite(product.code)}
                aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                aria-pressed={isFavorite}
                className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                  isFavorite
                    ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-500'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <Star className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="font-mono-tabular font-medium text-neutral-800 dark:text-neutral-200">
                EAN {product.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{sourceLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nutri-Score & NOVA Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Nutri-Score */}
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-5">
          <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Calidad nutricional Nutri-Score
          </p>
          <div className="mt-3 flex items-center gap-1.5" role="img" aria-label={`Nutri-Score ${product.nutriscoreGrade ? product.nutriscoreGrade.toUpperCase() : 'no disponible'}`}>
            {NUTRISCORE_GRADES.map((grade) => {
              const isActive = product.nutriscoreGrade === grade;
              const style = NUTRISCORE_STYLES[grade];
              return (
                <span
                  key={grade}
                  className={`inline-flex items-center justify-center rounded-lg font-extrabold uppercase transition-transform ${
                    isActive
                      ? `${style.bg} ${style.text} w-11 h-11 text-lg ring-2 ring-neutral-950 dark:ring-white`
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 w-9 h-9 text-sm'
                  }`}
                >
                  {grade}
                </span>
              );
            })}
          </div>
          <p className="mt-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {product.nutriscoreGrade
              ? `Nutri-Score ${product.nutriscoreGrade.toUpperCase()} · ${NUTRISCORE_STYLES[product.nutriscoreGrade].label}`
              : 'Nutri-Score no disponible para este producto'}
          </p>
        </div>

        {/* NOVA Group */}
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-5">
          <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Grado de procesamiento NOVA
          </p>
          <div className="mt-3 flex items-center gap-2">
            {([1, 2, 3, 4] as NovaGroup[]).map((group) => {
              const isActive = product.novaGroup === group;
              const meta = NOVA_META[group];
              return (
                <span
                  key={group}
                  className={`inline-flex items-center justify-center rounded-lg font-mono-tabular font-bold ${
                    isActive
                      ? `${meta.badgeClass} w-11 h-11 text-lg ring-2 ring-neutral-950 dark:ring-white`
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 w-9 h-9 text-sm'
                  }`}
                >
                  {group}
                </span>
              );
            })}
          </div>
          <p className="mt-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {product.novaGroup ? NOVA_META[product.novaGroup].title : 'Grupo NOVA sin clasificar'}
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
            {product.novaGroup
              ? NOVA_META[product.novaGroup].description
              : 'El catálogo no incluye nivel de procesamiento para este envase.'}
          </p>
        </div>
      </div>

      {/* Nutrition Table per 100 g / 100 ml */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-neutral-950 dark:text-white">
            Información nutricional
          </h3>
          <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
            por 100 g / 100 ml
          </span>
        </div>

        <div className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
          {nutrientRows.map((row) => {
            const levelMeta = row.level ? LEVEL_STYLES[row.level] : null;
            return (
              <div
                key={row.label}
                className="px-5 py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {levelMeta && (
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${levelMeta.bar}`}
                    />
                  )}
                  <span className="text-neutral-800 dark:text-neutral-200 truncate">
                    {row.label}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {levelMeta && (
                    <span className={`text-xs font-semibold ${levelMeta.text}`}>
                      {levelMeta.label}
                    </span>
                  )}
                  <span className="font-mono-tabular font-semibold text-neutral-950 dark:text-white w-20 text-right">
                    {row.value === '—' ? '—' : `${row.value} ${row.unit}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ingredients & Declared Allergens */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] p-5 space-y-4">
        <h3 className="text-base font-bold text-neutral-950 dark:text-white">
          Ingredientes y alérgenos declarados
        </h3>

        {product.ingredientsText ? (
          <p className="text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
            {segments.map((seg, idx) =>
              seg.isMatch ? (
                <mark
                  key={idx}
                  className="bg-red-600 text-white font-bold px-1 py-0.5 rounded"
                >
                  {seg.text}
                </mark>
              ) : (
                <React.Fragment key={idx}>{seg.text}</React.Fragment>
              ),
            )}
          </p>
        ) : (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            No consta la lista de ingredientes en la ficha. Comprueba siempre el envase original.
          </p>
        )}

        {(product.allergensTags.length > 0 || product.tracesTags.length > 0) && (
          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">
                Alérgenos declarados en ficha
              </span>
              <span className="text-neutral-900 dark:text-neutral-100">
                {product.allergensTags.length > 0
                  ? product.allergensTags.map(formatTagLabel).join(', ')
                  : 'Ninguno especificado'}
              </span>
            </div>
            <div>
              <span className="font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">
                Trazas declaradas en ficha
              </span>
              <span className="text-neutral-900 dark:text-neutral-100">
                {product.tracesTags.length > 0
                  ? product.tracesTags.map(formatTagLabel).join(', ')
                  : 'Ninguna especificada'}
              </span>
            </div>
          </div>
        )}
      </section>
    </article>
  );
};
