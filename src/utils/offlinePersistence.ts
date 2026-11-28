const DB_NAME = 'jkssb_cbt_offline_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';

function hasIndexedDB(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (!hasIndexedDB()) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDatabase();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Ignore IDB errors gracefully; localStorage remains primary synchronous store
  } finally {
    db.close();
  }
}

export async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDatabase();
  if (!db) return null;
  try {
    return await new Promise<T | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export interface OfflineStorageDiagnostics {
  persisted: boolean;
  usageMB: number | null;
  quotaMB: number | null;
  cacheReady: boolean;
  cacheNames: string[];
  indexedDBSupported: boolean;
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage) return false;
  try {
    if (typeof navigator.storage.persisted === 'function') {
      const already = await navigator.storage.persisted();
      if (already) return true;
    }
    if (typeof navigator.storage.persist === 'function') {
      return await navigator.storage.persist();
    }
    return false;
  } catch {
    return false;
  }
}

export async function inspectOfflineStorage(): Promise<OfflineStorageDiagnostics> {
  let persisted = false;
  let usageMB: number | null = null;
  let quotaMB: number | null = null;
  let cacheNames: string[] = [];

  try {
    if (typeof navigator !== 'undefined' && navigator.storage) {
      if (typeof navigator.storage.persisted === 'function') {
        persisted = await navigator.storage.persisted();
      }
      if (typeof navigator.storage.estimate === 'function') {
        const est = await navigator.storage.estimate();
        if (typeof est.usage === 'number') {
          usageMB = Number((est.usage / (1024 * 1024)).toFixed(2));
        }
        if (typeof est.quota === 'number') {
          quotaMB = Number((est.quota / (1024 * 1024)).toFixed(1));
        }
      }
    }
  } catch {
    // Ignore storage API errors
  }

  try {
    if (typeof window !== 'undefined' && 'caches' in window) {
      cacheNames = await window.caches.keys();
    }
  } catch {
    cacheNames = [];
  }

  return {
    persisted,
    usageMB,
    quotaMB,
    cacheReady: cacheNames.length > 0,
    cacheNames,
    indexedDBSupported: hasIndexedDB(),
  };
}
