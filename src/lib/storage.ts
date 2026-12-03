import type {
  AllergenProfile,
  EuAllergenId,
  FoodProduct,
  HistoryEntry,
  ThemeMode,
} from '../types/food';
import {EU_ALLERGENS} from './allergens';

const THEME_STORAGE_KEY = 'alimentos_xiviot_theme';
const PROFILE_STORAGE_KEY = 'alimentos_xiviot_profile_v1';
const HISTORY_BACKUP_KEY = 'alimentos_xiviot_history_v1';
const MAX_HISTORY_ITEMS = 400;

const DB_NAME = 'alimentos_xiviot_db';
const DB_VERSION = 1;
const HISTORY_STORE = 'history';

const VALID_ALLERGEN_IDS = new Set<string>(EU_ALLERGENS.map((a) => a.id));

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // ignore storage access errors
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
}

export function loadAllergenProfile(): AllergenProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return {enabledAllergens: [], customKeywords: []};
    }
    const parsed = JSON.parse(raw) as Partial<AllergenProfile>;
    const enabledAllergens = Array.isArray(parsed.enabledAllergens)
      ? parsed.enabledAllergens.filter((id): id is EuAllergenId =>
          VALID_ALLERGEN_IDS.has(String(id)),
        )
      : [];
    const customKeywords = Array.isArray(parsed.customKeywords)
      ? parsed.customKeywords
          .map((item) => String(item).trim())
          .filter((item) => item.length >= 2)
      : [];
    return {enabledAllergens, customKeywords};
  } catch {
    return {enabledAllergens: [], customKeywords: []};
  }
}

export function saveAllergenProfile(profile: AllergenProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota issues
  }
}

function readLocalStorageHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_BACKUP_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as HistoryEntry[];
  } catch {
    return [];
  }
}

function writeLocalStorageHistory(entries: HistoryEntry[]): void {
  try {
    const sorted = [...entries]
      .sort((a, b) => b.scannedAt - a.scannedAt)
      .slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(HISTORY_BACKUP_KEY, JSON.stringify(sorted));
  } catch {
    // If localStorage is full, store fewer items
    try {
      const compact = [...entries]
        .sort((a, b) => b.scannedAt - a.scannedAt)
        .slice(0, 80);
      localStorage.setItem(HISTORY_BACKUP_KEY, JSON.stringify(compact));
    } catch {
      // ignore
    }
  }
}

function openHistoryDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(HISTORY_STORE)) {
          db.createObjectStore(HISTORY_STORE, {keyPath: 'code'});
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadHistory(): Promise<HistoryEntry[]> {
  const db = await openHistoryDatabase();
  if (!db) {
    return readLocalStorageHistory().sort((a, b) => b.scannedAt - a.scannedAt);
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(HISTORY_STORE, 'readonly');
      const store = tx.objectStore(HISTORY_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? (req.result as HistoryEntry[]) : [];
        if (items.length === 0) {
          const fallback = readLocalStorageHistory();
          resolve(fallback.sort((a, b) => b.scannedAt - a.scannedAt));
          return;
        }
        resolve(items.sort((a, b) => b.scannedAt - a.scannedAt));
      };
      req.onerror = () => {
        resolve(readLocalStorageHistory().sort((a, b) => b.scannedAt - a.scannedAt));
      };
    } catch {
      resolve(readLocalStorageHistory().sort((a, b) => b.scannedAt - a.scannedAt));
    }
  });
}

export async function getCachedProductByCode(code: string): Promise<HistoryEntry | null> {
  const normalized = code.replace(/\D/g, '').trim();
  if (!normalized) return null;

  const db = await openHistoryDatabase();
  if (db) {
    const found = await new Promise<HistoryEntry | null>((resolve) => {
      try {
        const tx = db.transaction(HISTORY_STORE, 'readonly');
        const store = tx.objectStore(HISTORY_STORE);
        const req = store.get(normalized);
        req.onsuccess = () => resolve((req.result as HistoryEntry | undefined) ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (found) return found;
  }

  const backup = readLocalStorageHistory();
  return backup.find((entry) => entry.code === normalized) ?? null;
}

export async function upsertHistoryProduct(
  product: FoodProduct,
  options?: {preserveScannedAt?: boolean},
): Promise<HistoryEntry[]> {
  const existing = await loadHistory();
  const prev = existing.find((item) => item.code === product.code);

  const nextEntry: HistoryEntry = {
    code: product.code,
    product,
    scannedAt: options?.preserveScannedAt && prev ? prev.scannedAt : Date.now(),
    isFavorite: prev ? prev.isFavorite : false,
    scanCount: prev ? (options?.preserveScannedAt ? prev.scanCount : prev.scanCount + 1) : 1,
  };

  const merged = [nextEntry, ...existing.filter((item) => item.code !== product.code)]
    .sort((a, b) => b.scannedAt - a.scannedAt)
    .slice(0, MAX_HISTORY_ITEMS);

  writeLocalStorageHistory(merged);

  const db = await openHistoryDatabase();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(HISTORY_STORE, 'readwrite');
        const store = tx.objectStore(HISTORY_STORE);
        store.put(nextEntry);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  return merged;
}

export async function toggleHistoryFavorite(code: string): Promise<HistoryEntry[]> {
  const current = await loadHistory();
  let updatedTarget: HistoryEntry | null = null;

  const nextList = current.map((entry) => {
    if (entry.code === code) {
      updatedTarget = {...entry, isFavorite: !entry.isFavorite};
      return updatedTarget;
    }
    return entry;
  });

  writeLocalStorageHistory(nextList);

  if (updatedTarget) {
    const db = await openHistoryDatabase();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(HISTORY_STORE, 'readwrite');
          tx.objectStore(HISTORY_STORE).put(updatedTarget);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
  }

  return nextList;
}

export async function deleteHistoryItem(code: string): Promise<HistoryEntry[]> {
  const current = await loadHistory();
  const nextList = current.filter((entry) => entry.code !== code);
  writeLocalStorageHistory(nextList);

  const db = await openHistoryDatabase();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(HISTORY_STORE, 'readwrite');
        tx.objectStore(HISTORY_STORE).delete(code);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  return nextList;
}

export async function clearAllHistory(): Promise<HistoryEntry[]> {
  writeLocalStorageHistory([]);
  const db = await openHistoryDatabase();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(HISTORY_STORE, 'readwrite');
        tx.objectStore(HISTORY_STORE).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  return [];
}
