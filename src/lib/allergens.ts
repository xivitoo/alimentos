import type {
  AllergenDefinition,
  AllergenEvaluation,
  AllergenProfile,
  EuAllergenId,
  FoodProduct,
} from '../types/food';

export const EU_ALLERGENS: AllergenDefinition[] = [
  {
    id: 'gluten',
    label: 'Gluten',
    shortLabel: 'Gluten',
    description: 'Trigo, cebada, centeno, avena, espelta, kamut y derivados',
    offTags: ['en:gluten', 'es:gluten', 'en:wheat', 'en:barley', 'en:rye', 'en:oats', 'en:spelt', 'en:kamut'],
    keywords: [
      'gluten',
      'trigo',
      'cebada',
      'centeno',
      'avena',
      'espelta',
      'kamut',
      'triticale',
      'malta',
      'semola',
      'cuscus',
      'seitan',
      'almidon de trigo',
      'harina de trigo',
      'wheat',
      'barley',
      'rye',
      'oats',
      'spelt',
    ],
  },
  {
    id: 'milk',
    label: 'Lactosa / Leche',
    shortLabel: 'Leche',
    description: 'Leche, lactosa, nata, mantequilla, queso, yogur y suero lácteo',
    offTags: ['en:milk', 'es:leche', 'en:lactose', 'es:lactosa', 'en:dairy'],
    keywords: [
      'leche',
      'lactosa',
      'lacteo',
      'lacteos',
      'lactoproteina',
      'suero de leche',
      'suero lacteo',
      'nata',
      'mantequilla',
      'queso',
      'yogur',
      'caseina',
      'caseinato',
      'requeson',
      'cuajada',
      'mazada',
      'milk',
      'lactose',
      'whey',
      'butter',
      'cream',
      'cheese',
    ],
  },
  {
    id: 'nuts',
    label: 'Frutos secos (de cáscara)',
    shortLabel: 'Frutos secos',
    description: 'Almendra, avellana, nuez, anacardo, pistacho, macadamia',
    offTags: [
      'en:nuts',
      'es:frutos-de-cascara',
      'es:frutos-secos',
      'en:almonds',
      'en:hazelnuts',
      'en:walnuts',
      'en:cashews',
      'en:pecan-nuts',
      'en:pistachios',
      'en:macadamia-nuts',
      'en:brazil-nuts',
    ],
    keywords: [
      'frutos de cascara',
      'frutos secos',
      'almendra',
      'almendras',
      'avellana',
      'avellanas',
      'nuez',
      'nueces',
      'anacardo',
      'anacardos',
      'pistacho',
      'pistachos',
      'macadamia',
      'pacana',
      'pecan',
      'castana de caju',
      'praline',
      'mazapan',
      'almond',
      'hazelnut',
      'walnut',
      'cashew',
      'pistachio',
    ],
  },
  {
    id: 'peanuts',
    label: 'Cacahuetes',
    shortLabel: 'Cacahuetes',
    description: 'Cacahuete, maní y mantequilla o aceite de cacahuete',
    offTags: ['en:peanuts', 'es:cacahuetes', 'es:mani'],
    keywords: ['cacahuete', 'cacahuetes', 'mani', 'peanut', 'peanuts', 'arachide'],
  },
  {
    id: 'eggs',
    label: 'Huevo',
    shortLabel: 'Huevo',
    description: 'Huevo, clara, yema, albúmina y ovoproductos',
    offTags: ['en:eggs', 'es:huevos', 'es:huevo'],
    keywords: [
      'huevo',
      'huevos',
      'clara de huevo',
      'yema de huevo',
      'ovoproducto',
      'ovoalbumina',
      'albumina',
      'lisozima',
      'egg',
      'eggs',
    ],
  },
  {
    id: 'soybeans',
    label: 'Soja',
    shortLabel: 'Soja',
    description: 'Soja, lecitina de soja, tofu, tempeh y proteína de soja',
    offTags: ['en:soybeans', 'es:soja', 'en:soy'],
    keywords: ['soja', 'soya', 'tofu', 'tempeh', 'edamame', 'miso', 'tamari', 'soy', 'soybean'],
  },
  {
    id: 'fish',
    label: 'Pescado',
    shortLabel: 'Pescado',
    description: 'Pescados y productos derivados (atún, salmón, anchoa, surimi)',
    offTags: ['en:fish', 'es:pescado'],
    keywords: [
      'pescado',
      'atun',
      'salmon',
      'bacalao',
      'merluza',
      'anchoa',
      'sardina',
      'caballa',
      'boqueron',
      'trucha',
      'surimi',
      'fish',
    ],
  },
  {
    id: 'crustaceans',
    label: 'Crustáceos',
    shortLabel: 'Crustáceos',
    description: 'Gambas, langostinos, cangrejo, bogavante y cigalas',
    offTags: ['en:crustaceans', 'es:crustaceos'],
    keywords: [
      'crustaceo',
      'crustaceos',
      'gamba',
      'gambas',
      'langostino',
      'langostinos',
      'camaron',
      'cangrejo',
      'bogavante',
      'langosta',
      'cigala',
      'krill',
      'crustacean',
      'shrimp',
      'prawn',
      'crab',
      'lobster',
    ],
  },
  {
    id: 'molluscs',
    label: 'Moluscos',
    shortLabel: 'Moluscos',
    description: 'Mejillones, almejas, calamares, pulpo, sepia y ostras',
    offTags: ['en:molluscs', 'es:moluscos'],
    keywords: [
      'molusco',
      'moluscos',
      'mejillon',
      'mejillones',
      'almeja',
      'almejas',
      'calamar',
      'calamares',
      'pota',
      'pulpo',
      'sepia',
      'ostra',
      'berberecho',
      'vieira',
      'caracol',
      'mollusc',
      'mussel',
      'squid',
      'octopus',
      'clam',
    ],
  },
  {
    id: 'sesame',
    label: 'Sésamo',
    shortLabel: 'Sésamo',
    description: 'Granos de sésamo, ajonjolí y tahini',
    offTags: ['en:sesame-seeds', 'es:sesamo', 'es:granos-de-sesamo', 'en:sesame'],
    keywords: ['sesamo', 'ajonjoli', 'tahini', 'tahina', 'sesame'],
  },
  {
    id: 'mustard',
    label: 'Mostaza',
    shortLabel: 'Mostaza',
    description: 'Semillas y salsas de mostaza',
    offTags: ['en:mustard', 'es:mostaza'],
    keywords: ['mostaza', 'mustard'],
  },
  {
    id: 'celery',
    label: 'Apio',
    shortLabel: 'Apio',
    description: 'Apio, semillas de apio y extractos en caldos o especias',
    offTags: ['en:celery', 'es:apio'],
    keywords: ['apio', 'celery', 'celeriac'],
  },
  {
    id: 'lupin',
    label: 'Altramuces',
    shortLabel: 'Altramuces',
    description: 'Altramuz, harina de altramuz y chochos',
    offTags: ['en:lupin', 'es:altramuces', 'es:altramuz'],
    keywords: ['altramuz', 'altramuces', 'lupin', 'lupine', 'lupino'],
  },
  {
    id: 'sulphites',
    label: 'Sulfitos',
    shortLabel: 'Sulfitos',
    description: 'Dióxido de azufre y sulfitos (E220–E228)',
    offTags: ['en:sulphur-dioxide-and-sulphites', 'es:sulfitos', 'en:sulphites'],
    keywords: [
      'sulfito',
      'sulfitos',
      'dioxido de azufre',
      'anhidrido sulfuroso',
      'metabisulfito',
      'e220',
      'e-220',
      'e221',
      'e222',
      'e223',
      'e224',
      'e226',
      'e227',
      'e228',
      'sulphite',
      'sulphites',
      'sulfite',
      'sulfites',
    ],
  },
];

const ALLERGEN_MAP = new Map<EuAllergenId, AllergenDefinition>(
  EU_ALLERGENS.map((item) => [item.id, item]),
);

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsKeyword(normalizedHaystack: string, rawKeyword: string): boolean {
  const keyword = normalizeText(rawKeyword);
  if (!keyword || keyword.length < 2) return false;
  const regex = new RegExp(`(^|[^a-z0-9])${escapeRegExp(keyword)}($|[^a-z0-9])`, 'i');
  return regex.test(normalizedHaystack);
}

function matchesOffTag(tags: string[], def: AllergenDefinition): boolean {
  if (!tags.length) return false;
  const normalizedTags = tags.map((t) => normalizeText(t));
  for (const tag of normalizedTags) {
    if (def.offTags.some((ref) => normalizeText(ref) === tag)) {
      return true;
    }
    const stripped = tag.includes(':') ? tag.split(':').slice(1).join(':') : tag;
    if (def.keywords.some((kw) => normalizeText(kw) === stripped || containsKeyword(stripped, kw))) {
      return true;
    }
  }
  return false;
}

function splitIngredientsAndTraces(rawText: string): {mainText: string; tracesText: string} {
  const normalized = normalizeText(rawText);
  const traceMarkers = [
    'puede contener trazas',
    'puede contener',
    'trazas de',
    'contiene trazas',
    'may contain traces',
    'may contain',
    'traces of',
  ];

  let splitIndex = -1;
  for (const marker of traceMarkers) {
    const idx = normalized.indexOf(marker);
    if (idx !== -1 && (splitIndex === -1 || idx < splitIndex)) {
      splitIndex = idx;
    }
  }

  if (splitIndex === -1) {
    return {mainText: normalized, tracesText: ''};
  }

  return {
    mainText: normalized.slice(0, splitIndex).trim(),
    tracesText: normalized.slice(splitIndex).trim(),
  };
}

export function evaluateProductAllergens(
  product: FoodProduct,
  profile: AllergenProfile,
): AllergenEvaluation {
  const enabledDefs = profile.enabledAllergens
    .map((id) => ALLERGEN_MAP.get(id))
    .filter((def): def is AllergenDefinition => Boolean(def));

  const customKeywords = profile.customKeywords
    .map((k) => k.trim())
    .filter((k) => k.length >= 2);

  const hasEmptyProfile = enabledDefs.length === 0 && customKeywords.length === 0;

  const {mainText, tracesText} = splitIngredientsAndTraces(product.ingredientsText || '');
  const normalizedAllergensFromIng = normalizeText(product.allergensFromIngredients || '');

  const matchedAllergens: string[] = [];
  const matchedTraces: string[] = [];
  const highlightTerms = new Set<string>();

  for (const def of enabledDefs) {
    const inTags = matchesOffTag(product.allergensTags, def);
    const inAllergensField =
      normalizedAllergensFromIng.length > 0 &&
      def.keywords.some((kw) => containsKeyword(normalizedAllergensFromIng, kw));
    const matchedMainKeywords = def.keywords.filter((kw) => containsKeyword(mainText, kw));

    if (inTags || inAllergensField || matchedMainKeywords.length > 0) {
      matchedAllergens.push(def.label);
      for (const kw of def.keywords) {
        if (containsKeyword(mainText, kw) || containsKeyword(tracesText, kw)) {
          highlightTerms.add(kw);
        }
      }
      continue;
    }

    const inTracesTags = matchesOffTag(product.tracesTags, def);
    const matchedTraceKeywords = def.keywords.filter((kw) => containsKeyword(tracesText, kw));

    if (inTracesTags || matchedTraceKeywords.length > 0) {
      matchedTraces.push(def.label);
      for (const kw of matchedTraceKeywords) {
        highlightTerms.add(kw);
      }
    }
  }

  for (const custom of customKeywords) {
    if (containsKeyword(mainText, custom) || containsKeyword(normalizedAllergensFromIng, custom)) {
      matchedAllergens.push(custom);
      highlightTerms.add(custom);
    } else if (containsKeyword(tracesText, custom)) {
      matchedTraces.push(custom);
      highlightTerms.add(custom);
    }
  }

  if (matchedAllergens.length > 0) {
    return {
      status: 'danger',
      matchedAllergens,
      matchedTraces,
      matchedTermsForHighlight: Array.from(highlightTerms),
      hasEmptyProfile,
    };
  }

  if (matchedTraces.length > 0) {
    return {
      status: 'warning',
      matchedAllergens: [],
      matchedTraces,
      matchedTermsForHighlight: Array.from(highlightTerms),
      hasEmptyProfile,
    };
  }

  const hasDeclaredData =
    product.ingredientsText.trim().length > 0 ||
    product.allergensTags.length > 0 ||
    product.allergensFromIngredients.trim().length > 0;

  if (!hasDeclaredData) {
    return {
      status: 'warning',
      matchedAllergens: [],
      matchedTraces: [],
      matchedTermsForHighlight: [],
      missingDataReason:
        'Ingredientes/alérgenos sin confirmar en base de datos, revisa el envase.',
      hasEmptyProfile,
    };
  }

  return {
    status: 'safe',
    matchedAllergens: [],
    matchedTraces: [],
    matchedTermsForHighlight: [],
    hasEmptyProfile,
  };
}

export interface TextSegment {
  text: string;
  isMatch: boolean;
}

export function highlightIngredientText(
  rawText: string,
  terms: string[],
): TextSegment[] {
  if (!rawText) return [];
  const validTerms = terms
    .map((t) => normalizeText(t))
    .filter((t) => t.length >= 2)
    .sort((a, b) => b.length - a.length);

  if (validTerms.length === 0) {
    return [{text: rawText, isMatch: false}];
  }

  // Build accent-insensitive character-mapped index over rawText
  const chars = Array.from(rawText);
  const normChars: string[] = [];
  const origStartIdx: number[] = [];

  let cursor = 0;
  for (const ch of chars) {
    const norm = ch
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    for (const nCh of norm) {
      normChars.push(nCh);
      origStartIdx.push(cursor);
    }
    cursor += ch.length;
  }
  const normalizedFull = normChars.join('');

  const matchRanges: Array<[number, number]> = [];
  const pattern = validTerms.map(escapeRegExp).join('|');
  const regex = new RegExp(`(^|[^a-z0-9])(${pattern})(?=$|[^a-z0-9])`, 'gi');

  let match: RegExpExecArray | null;
  while ((match = regex.exec(normalizedFull)) !== null) {
    const prefixLen = match[1].length;
    const normStart = match.index + prefixLen;
    const normEnd = normStart + match[2].length;

    const rawStart = origStartIdx[normStart] ?? 0;
    const rawEnd =
      normEnd < origStartIdx.length ? origStartIdx[normEnd] : rawText.length;

    if (rawEnd > rawStart) {
      matchRanges.push([rawStart, rawEnd]);
    }
  }

  if (matchRanges.length === 0) {
    return [{text: rawText, isMatch: false}];
  }

  matchRanges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const range of matchRanges) {
    const prev = merged[merged.length - 1];
    if (prev && range[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], range[1]);
    } else {
      merged.push([...range]);
    }
  }

  const segments: TextSegment[] = [];
  let lastEnd = 0;
  for (const [start, end] of merged) {
    if (start > lastEnd) {
      segments.push({text: rawText.slice(lastEnd, start), isMatch: false});
    }
    segments.push({text: rawText.slice(start, end), isMatch: true});
    lastEnd = end;
  }
  if (lastEnd < rawText.length) {
    segments.push({text: rawText.slice(lastEnd), isMatch: false});
  }
  return segments;
}

export function formatTagLabel(tag: string): string {
  const cleaned = tag.includes(':') ? tag.split(':').slice(1).join(':') : tag;
  const normalized = normalizeText(cleaned.replace(/-/g, ' '));
  for (const def of EU_ALLERGENS) {
    if (
      def.offTags.some((ref) => normalizeText(ref) === normalizeText(tag)) ||
      def.keywords.some((kw) => normalizeText(kw) === normalized)
    ) {
      return def.label;
    }
  }
  return cleaned
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
