/**
 * IndexedDB mínimo (sin dependencias). Si el navegador no lo permite (modo privado, marco
 * con restricciones), cae a memoria: la app sigue funcionando pero no guarda entre visitas.
 */
export type StoreName = 'patients' | 'items' | 'readings' | 'products' | 'doses';
const STORES: StoreName[] = ['patients', 'items', 'readings', 'products', 'doses'];

const DB_NAME = 'glucly';
const VERSION = 3;

let dbp: Promise<IDBDatabase | null> | null = null;
const memory: Record<StoreName, Map<string, unknown>> = { patients: new Map(), items: new Map(), readings: new Map(), products: new Map(), doses: new Map() };

function open(): Promise<IDBDatabase | null> {
  if (dbp) return dbp;
  dbp = new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(DB_NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const s of STORES) {
          if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbp;
}

function tx<T>(db: IDBDatabase, store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => resolve(r.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export async function getAll<T>(store: StoreName): Promise<T[]> {
  const db = await open();
  if (!db) return [...memory[store].values()] as T[];
  return tx<T[]>(db, store, 'readonly', (s) => s.getAll() as IDBRequest<T[]>);
}

export async function put<T extends { id: string }>(store: StoreName, value: T): Promise<void> {
  const db = await open();
  if (!db) {
    memory[store].set(value.id, value);
    return;
  }
  await tx(db, store, 'readwrite', (s) => s.put(value));
}

export async function putMany<T extends { id: string }>(store: StoreName, values: T[]): Promise<void> {
  const db = await open();
  if (!db) {
    for (const v of values) memory[store].set(v.id, v);
    return;
  }
  await new Promise<void>((resolve, reject) => {
    const t = db.transaction(store, 'readwrite');
    const s = t.objectStore(store);
    for (const v of values) s.put(v);
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

export async function remove(store: StoreName, id: string): Promise<void> {
  const db = await open();
  if (!db) {
    memory[store].delete(id);
    return;
  }
  await tx(db, store, 'readwrite', (s) => s.delete(id));
}

/** Vacía un almacén (para restaurar una copia de seguridad). */
export async function clear(store: StoreName): Promise<void> {
  const db = await open();
  if (!db) {
    memory[store].clear();
    return;
  }
  await tx(db, store, 'readwrite', (s) => s.clear());
}
