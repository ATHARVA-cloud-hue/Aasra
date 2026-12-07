/*
  WHERE THE VAULT LIVES ON THIS DEVICE.

  IndexedDB, through a tiny promise wrapper. Only ever ciphertext is
  written here, with the salt and iv needed to decrypt it given the
  passphrase. The passphrase and the derived key are never stored.

  Two object stores:
    meta  keyed by `ns`  -> one row per vault: salt + verifier + when made
    docs  keyed by `id`  -> one row per document: its ciphertext and iv

  `ns` (namespace) ties a vault to an account: the signed-in user's id
  when there is one, or "local" when nobody is signed in. Two relatives
  sharing one browser, or a demo visitor and a real account, never see
  each other's files.

  This is the on-device layer. When Supabase storage is configured the
  same sealed rows can be mirrored to a per-user table so a vault follows
  a family to a new device; that sync is a later seam and is deliberately
  kept out of this file, which must keep working with no backend at all.
*/

import type { Sealed } from "@/lib/vault/crypto";

export type VaultMeta = {
  ns: string;
  salt: string; // base64
  verifier: Sealed;
  createdAt: number;
};

/** What the list on screen needs, without pulling every document's bytes. */
export type VaultDocMeta = {
  id: string;
  ns: string;
  name: string;
  type: string;
  size: number;
  addedAt: number;
};

/** A full stored document: its listing fields plus the sealed bytes. */
export type VaultDoc = VaultDocMeta & { sealed: Sealed };

const DB_NAME = "aasra-vault";
const DB_VERSION = 1;
const META = "meta";
const DOCS = "docs";

function available(): boolean {
  return typeof window !== "undefined" && "indexedDB" in window;
}

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!available()) {
      reject(new Error("storage-unavailable"));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(META)) {
        database.createObjectStore(META, { keyPath: "ns" });
      }
      if (!database.objectStoreNames.contains(DOCS)) {
        const store = database.createObjectStore(DOCS, { keyPath: "id" });
        store.createIndex("ns", "ns", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("storage-open-failed"));
  });
}

function tx<T>(store: string, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then(
    (database) =>
      new Promise<T>((resolve, reject) => {
        const transaction = database.transaction(store, mode);
        const request = run(transaction.objectStore(store));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("storage-op-failed"));
        transaction.oncomplete = () => database.close();
      }),
  );
}

// ---- the vault's meta row ----

export async function getMeta(ns: string): Promise<VaultMeta | null> {
  const row = await tx<VaultMeta | undefined>(META, "readonly", (s) => s.get(ns));
  return row ?? null;
}

export async function putMeta(meta: VaultMeta): Promise<void> {
  await tx(META, "readwrite", (s) => s.put(meta));
}

// ---- the documents ----

export async function listDocs(ns: string): Promise<VaultDocMeta[]> {
  const all = await tx<VaultDoc[]>(DOCS, "readonly", (s) => s.index("ns").getAll(ns));
  return all
    .map(({ sealed: _sealed, ...meta }) => meta)
    .sort((a, b) => b.addedAt - a.addedAt);
}

export async function getDoc(id: string): Promise<VaultDoc | null> {
  const row = await tx<VaultDoc | undefined>(DOCS, "readonly", (s) => s.get(id));
  return row ?? null;
}

export async function putDoc(doc: VaultDoc): Promise<void> {
  await tx(DOCS, "readwrite", (s) => s.put(doc));
}

export async function deleteDoc(id: string): Promise<void> {
  await tx(DOCS, "readwrite", (s) => s.delete(id));
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
