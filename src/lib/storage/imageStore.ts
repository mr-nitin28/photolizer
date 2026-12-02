/**
 * Client-side IndexedDB persistence for processed photos and studio settings
 * (presetId, bgColorHex, custom dimensions) with sessionStorage fallback.
 */

const DB_NAME = "photolizer_db";
const STORE_NAME = "images";
const IMAGE_KEY = "current_processed_image";
const SESSION_KEY = "current_photo_session";

export interface PhotoSessionMeta {
  presetId: string;
  bgColorHex: string;
  customWidthMm?: number;
  customHeightMm?: number;
  updatedAt: number;
}

export interface PhotoSessionData extends PhotoSessionMeta {
  imageBase64: string;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is not supported in this environment"));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbPut<T>(key: string, value: T): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDB();
  return await new Promise<T | null>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function saveProcessedImage(
  imageData: string,
  meta?: Partial<PhotoSessionMeta>
): Promise<void> {
  try {
    await idbPut(IMAGE_KEY, imageData);
  } catch (e) {
    console.warn("IndexedDB save failed, falling back to sessionStorage", e);
    try {
      sessionStorage.setItem("processedImage", imageData);
    } catch (storageErr) {
      console.error("Storage completely failed:", storageErr);
      throw new Error(
        "Failed to store image in browser memory. File may be too large."
      );
    }
  }

  if (meta) {
    await saveSessionMeta(meta);
  }
}

export async function saveSessionMeta(
  partial: Partial<PhotoSessionMeta>
): Promise<void> {
  const existing = await getSessionMeta();
  const next: PhotoSessionMeta = {
    presetId: partial.presetId ?? existing?.presetId ?? "us-passport",
    bgColorHex: partial.bgColorHex ?? existing?.bgColorHex ?? "#ffffff",
    customWidthMm: partial.customWidthMm ?? existing?.customWidthMm,
    customHeightMm: partial.customHeightMm ?? existing?.customHeightMm,
    updatedAt: Date.now(),
  };

  try {
    await idbPut(SESSION_KEY, next);
  } catch {
    // fallback below
  }

  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors for tiny JSON
    }
  }
}

export async function getSessionMeta(): Promise<PhotoSessionMeta | null> {
  try {
    const meta = await idbGet<PhotoSessionMeta>(SESSION_KEY);
    if (meta) return meta;
  } catch {
    // fallback below
  }
  if (typeof window !== "undefined") {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as PhotoSessionMeta;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function getProcessedImage(): Promise<string | null> {
  try {
    const result = await idbGet<string>(IMAGE_KEY);
    if (result) return result;
  } catch (e) {
    console.warn("IndexedDB read failed, falling back to sessionStorage", e);
  }

  if (typeof window !== "undefined") {
    return sessionStorage.getItem("processedImage");
  }
  return null;
}

export async function getPhotoSession(): Promise<PhotoSessionData | null> {
  const [imageBase64, meta] = await Promise.all([
    getProcessedImage(),
    getSessionMeta(),
  ]);
  if (!imageBase64) return null;
  return {
    imageBase64,
    presetId: meta?.presetId ?? "us-passport",
    bgColorHex: meta?.bgColorHex ?? "#ffffff",
    customWidthMm: meta?.customWidthMm,
    customHeightMm: meta?.customHeightMm,
    updatedAt: meta?.updatedAt ?? Date.now(),
  };
}

export async function clearProcessedImage(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.delete(IMAGE_KEY);
      store.delete(SESSION_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn("IndexedDB clear failed", e);
  }
  if (typeof window !== "undefined") {
    sessionStorage.removeItem("processedImage");
    sessionStorage.removeItem(SESSION_KEY);
  }
}
