import type {FoodProduct, NovaGroup, NutriScoreGrade} from '../types/food';

const OFF_FIELDS = [
  'code',
  'product_name',
  'product_name_es',
  'brands',
  'quantity',
  'image_front_small_url',
  'image_front_url',
  'nutriscore_grade',
  'nova_group',
  'ecoscore_grade',
  'ingredients_text_es',
  'ingredients_text',
  'allergens_tags',
  'traces_tags',
  'allergens_from_ingredients',
  'nutriments',
].join(',');

export interface LookupResult {
  found: boolean;
  product?: FoodProduct;
  source: 'network' | 'cache' | 'not_found' | 'offline_miss' | 'error';
  errorMessage?: string;
}

interface RawOffProduct {
  code?: string;
  product_name?: string;
  product_name_es?: string;
  brands?: string;
  quantity?: string;
  image_front_small_url?: string;
  image_front_url?: string;
  nutriscore_grade?: string;
  nova_group?: number | string;
  ecoscore_grade?: string;
  ingredients_text_es?: string;
  ingredients_text?: string;
  allergens_tags?: string[];
  traces_tags?: string[];
  allergens_from_ingredients?: string;
  nutriments?: Record<string, unknown>;
}

interface RawOffResponse {
  status?: number;
  code?: string;
  product?: RawOffProduct;
  error?: string;
}

function toNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function toGrade(value: unknown): NutriScoreGrade | undefined {
  if (typeof value !== 'string') return undefined;
  const g = value.toLowerCase().trim();
  if (g === 'a' || g === 'b' || g === 'c' || g === 'd' || g === 'e') {
    return g;
  }
  return undefined;
}

function toNovaGroup(value: unknown): NovaGroup | undefined {
  const num = toNumber(value);
  if (num === 1 || num === 2 || num === 3 || num === 4) {
    return num;
  }
  return undefined;
}

function sanitizeImageUrl(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (trimmed.startsWith('https://')) return trimmed;
  return undefined;
}

function mapRawProduct(raw: RawOffProduct, fallbackCode: string): FoodProduct {
  const nutriments = raw.nutriments || {};
  const kcal =
    toNumber(nutriments['energy-kcal_100g']) ??
    toNumber(nutriments['energy-kcal']) ??
    (toNumber(nutriments['energy_100g']) !== undefined
      ? Math.round((toNumber(nutriments['energy_100g']) as number) / 4.184)
      : undefined);

  const name =
    (raw.product_name_es && raw.product_name_es.trim()) ||
    (raw.product_name && raw.product_name.trim()) ||
    'Producto sin nombre registrado';

  const ingredientsText =
    (raw.ingredients_text_es && raw.ingredients_text_es.trim()) ||
    (raw.ingredients_text && raw.ingredients_text.trim()) ||
    '';

  return {
    code: (raw.code || fallbackCode).trim(),
    name,
    brands: (raw.brands || '').trim(),
    quantity: (raw.quantity || '').trim(),
    imageUrl: sanitizeImageUrl(raw.image_front_url) || sanitizeImageUrl(raw.image_front_small_url),
    imageSmallUrl:
      sanitizeImageUrl(raw.image_front_small_url) || sanitizeImageUrl(raw.image_front_url),
    nutriscoreGrade: toGrade(raw.nutriscore_grade),
    novaGroup: toNovaGroup(raw.nova_group),
    ecoscoreGrade: toGrade(raw.ecoscore_grade),
    ingredientsText,
    allergensTags: Array.isArray(raw.allergens_tags) ? raw.allergens_tags : [],
    tracesTags: Array.isArray(raw.traces_tags) ? raw.traces_tags : [],
    allergensFromIngredients: (raw.allergens_from_ingredients || '').trim(),
    nutriments: {
      energyKcal100g: kcal,
      fat100g: toNumber(nutriments['fat_100g']),
      saturatedFat100g: toNumber(nutriments['saturated-fat_100g']),
      carbohydrates100g: toNumber(nutriments['carbohydrates_100g']),
      sugars100g: toNumber(nutriments['sugars_100g']),
      fiber100g: toNumber(nutriments['fiber_100g']),
      proteins100g: toNumber(nutriments['proteins_100g']),
      salt100g: toNumber(nutriments['salt_100g']),
    },
    fetchedAt: Date.now(),
  };
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 9000): Promise<RawOffResponse | null> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {Accept: 'application/json'},
      signal: controller.signal,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return null;
    }
    return (await res.json()) as RawOffResponse;
  } catch {
    return null;
  } finally {
    clearTimeout(id);
  }
}

export async function fetchFoodProductFromNetwork(rawCode: string): Promise<LookupResult> {
  const code = rawCode.replace(/\D/g, '').trim();
  if (!/^\d{4,18}$/.test(code)) {
    return {
      found: false,
      source: 'error',
      errorMessage: 'Introduce un código de barras numérico válido (entre 4 y 18 dígitos).',
    };
  }

  const candidateUrls: string[] = [];

  const proxyBase = (import.meta.env.VITE_FOOD_PROXY_URL || '').trim();
  if (proxyBase) {
    candidateUrls.push(`${proxyBase.replace(/\/$/, '')}/product/${encodeURIComponent(code)}`);
  }

  const isGitHubPages =
    typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');
  if (!isGitHubPages) {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
    candidateUrls.push(`${base}/api/food/product/${encodeURIComponent(code)}`);
  }

  candidateUrls.push(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`,
  );

  for (const url of candidateUrls) {
    const data = await fetchJsonWithTimeout(url);
    if (!data) continue;

    if (data.status === 0 || !data.product) {
      return {found: false, source: 'not_found'};
    }

    if (data.status === 1 && data.product) {
      return {
        found: true,
        source: 'network',
        product: mapRawProduct(data.product, code),
      };
    }
  }

  return {
    found: false,
    source: 'error',
    errorMessage:
      'No se pudo conectar con el catálogo de productos en este momento. Comprueba tu conexión.',
  };
}
