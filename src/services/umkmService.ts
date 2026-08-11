import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  getDoc,
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UMKMData } from '../types';
import { INITIAL_UMKM_DATA } from '../data/initialUMKM';

const COLLECTION_NAME = 'umkm';
const META_COLLECTION = '_metadata';
const META_INIT_DOC = 'app_init_status';
const LOCAL_STORAGE_KEY = 'umkm_data_cache_v2';
const INITIALIZED_FLAG_KEY = 'umkm_db_has_been_seeded';

// Check if initial seeding has already been attempted once
let isSeedingInProgress = false;

export const subscribeUMKMList = (onData: (data: UMKMData[]) => void, onError?: (err: Error) => void) => {
  const umkmRef = collection(db, COLLECTION_NAME);
  
  return onSnapshot(umkmRef, async (snapshot) => {
    if (snapshot.empty) {
      // Check if this is the very first installation OR if the user deleted items intentionally
      const localSeeded = typeof window !== 'undefined' ? localStorage.getItem(INITIALIZED_FLAG_KEY) : null;
      
      if (!localSeeded && !isSeedingInProgress) {
        isSeedingInProgress = true;
        try {
          // Check Firestore metadata to verify if DB was previously initialized & cleared
          const metaSnap = await getDoc(doc(db, META_COLLECTION, META_INIT_DOC));
          if (!metaSnap.exists()) {
            // First time ever: Seed initial sample data
            await seedInitialData();
          } else {
            // DB was intentionally cleared/empty by user: keep empty
            if (typeof window !== 'undefined') localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
            onData([]);
          }
        } catch (err) {
          console.error('Error checking metadata or seeding:', err);
          // If error (e.g. offline), still allow empty or cached list
          onData([]);
        } finally {
          isSeedingInProgress = false;
        }
      } else {
        // User has already initialized and intentionally deleted items: DO NOT re-seed!
        onData([]);
      }
    } else {
      // Data exists in Firestore: map and sort
      const items: UMKMData[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as UMKMData;
        items.push({
          ...data,
          id: docSnap.id
        });
      });
      // Sort by createdAt descending
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      // Update local storage backup and mark as seeded
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
          localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
        } catch (e) {
          console.warn('LocalStorage error', e);
        }
      }

      onData(items);
    }
  }, (error) => {
    console.error('Firestore snapshot error:', error);
    if (onError) onError(error);
  });
};

export const seedInitialData = async () => {
  const batch = writeBatch(db);
  INITIAL_UMKM_DATA.forEach((item) => {
    const docRef = doc(db, COLLECTION_NAME, item.id);
    batch.set(docRef, item);
  });
  
  // Set metadata so it never auto-seeds again when cleared
  const metaRef = doc(db, META_COLLECTION, META_INIT_DOC);
  batch.set(metaRef, { seeded: true, seededAt: new Date().toISOString() });
  
  await batch.commit();

  if (typeof window !== 'undefined') {
    localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_UMKM_DATA));
  }
};

// Helper to strip undefined values for Firestore compatibility
const sanitizeForFirestore = <T extends Record<string, any>>(obj: T): T => {
  const cleanObj: any = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (val === undefined) {
      continue;
    } else if (val !== null && typeof val === 'object' && !(val instanceof Date)) {
      cleanObj[key] = sanitizeForFirestore(val);
    } else {
      cleanObj[key] = val;
    }
  }
  return cleanObj;
};

export const createUMKM = async (umkm: Omit<UMKMData, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const now = new Date().toISOString();
  
  // Safeguard: if fotoUsaha base64 exceeds 750KB, replace with default photo to prevent Firestore 1MB document size error
  let safeFotoUsaha = umkm.fotoUsaha;
  if (safeFotoUsaha && safeFotoUsaha.length > 750000) {
    safeFotoUsaha = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800';
  }

  const newItem = sanitizeForFirestore({
    ...umkm,
    fotoUsaha: safeFotoUsaha,
    createdAt: now,
    updatedAt: now
  });
  const docRef = await addDoc(collection(db, COLLECTION_NAME), newItem);
  // Also save the generated ID inside document
  await updateDoc(docRef, { id: docRef.id });

  if (typeof window !== 'undefined') {
    localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
  }

  return docRef.id;
};

export const updateUMKM = async (id: string, umkm: Partial<UMKMData>): Promise<void> => {
  const docRef = doc(db, COLLECTION_NAME, id);
  const now = new Date().toISOString();

  let safeFotoUsaha = umkm.fotoUsaha;
  if (safeFotoUsaha && safeFotoUsaha.length > 750000) {
    safeFotoUsaha = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800';
  }

  const cleanData = sanitizeForFirestore({
    ...umkm,
    ...(safeFotoUsaha ? { fotoUsaha: safeFotoUsaha } : {}),
    updatedAt: now
  });
  await updateDoc(docRef, cleanData);

  if (typeof window !== 'undefined') {
    localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
  }
};

export const deleteUMKM = async (id: string, namaUMKM?: string): Promise<void> => {
  try {
    // 1. Direct delete by document ID
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);

    // 2. Also search all docs in Firestore for matching id or data.id or namaUMKM to clear duplicates completely
    try {
      const snapshot = await getDocs(collection(db, COLLECTION_NAME));
      const batch = writeBatch(db);
      let hasMatches = false;
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        if (docSnap.id === id || data.id === id || (namaUMKM && data.namaUMKM === namaUMKM)) {
          batch.delete(docSnap.ref);
          hasMatches = true;
        }
      });
      if (hasMatches) {
        await batch.commit();
      }
    } catch (batchErr) {
      console.warn('Batch cleanup notice:', batchErr);
    }
  } catch (err) {
    console.error('Error deleting document from Firestore:', err);
    throw err;
  } finally {
    // Update local storage backup immediately and mark as initialized
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (cached) {
          const items = JSON.parse(cached) as UMKMData[];
          const filtered = items.filter(i => i.id !== id && (namaUMKM ? i.namaUMKM !== namaUMKM : true));
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
        }
        localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
      } catch (e) {
        console.warn('LocalStorage delete cleanup error', e);
      }
    }
  }
};

export const deleteAllUMKM = async (): Promise<void> => {
  const snapshot = await getDocs(collection(db, COLLECTION_NAME));
  const batch = writeBatch(db);
  snapshot.docs.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });
  
  // Set metadata record
  const metaRef = doc(db, META_COLLECTION, META_INIT_DOC);
  batch.set(metaRef, { seeded: true, clearedAt: new Date().toISOString() });
  
  await batch.commit();

  if (typeof window !== 'undefined') {
    localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  }
};

export const resetUMKMToDefault = async (): Promise<void> => {
  // Clear existing
  const snapshot = await getDocs(collection(db, COLLECTION_NAME));
  const batch = writeBatch(db);
  snapshot.docs.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });
  await batch.commit();

  // Re-seed
  await seedInitialData();
};

