// Utility functions for IndexedDB audio file persistence
export const openAudioDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    try {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error("IndexedDB is not supported in this browser/environment."));
        return;
      }
      const request = indexedDB.open('AudioPersistenceDB', 1);
      request.onupgradeneeded = (e) => {
        const db = (e.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('files')) {
          db.createObjectStore('files');
        }
      };
      request.onsuccess = (e) => {
        resolve((e.target as IDBOpenDBRequest).result);
      };
      request.onerror = (e) => {
        reject((e.target as IDBOpenDBRequest).error);
      };
    } catch (err) {
      reject(err);
    }
  });
};

export const storeAudioFile = async (id: string, file: Blob): Promise<void> => {
  try {
    const db = await openAudioDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('files', 'readwrite');
      const store = transaction.objectStore('files');
      const request = store.put(file, id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error('Error storing file in IndexedDB:', err);
  }
};

export const deleteAudioFile = async (id: string): Promise<void> => {
  try {
    const db = await openAudioDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('files', 'readwrite');
      const store = transaction.objectStore('files');
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error('Error deleting file from IndexedDB:', err);
  }
};

export const getAllAudioFiles = async (): Promise<{ [key: string]: Blob }> => {
  try {
    const db = await openAudioDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('files', 'readonly');
      const store = transaction.objectStore('files');
      
      const results: { [key: string]: Blob } = {};
      const request = store.openCursor();
      request.onsuccess = (e) => {
        const cursor = (e.target as IDBRequest<IDBCursorWithValue | null>).result;
        if (cursor) {
          results[cursor.key as string] = cursor.value;
          cursor.continue();
        } else {
          resolve(results);
        }
      };
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error('Error loading all files from IndexedDB:', err);
    return {};
  }
};
