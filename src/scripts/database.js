import { openDB } from 'idb';

const DATABASE_NAME = 'cerita-peserta-asah';
const DATABASE_VERSION = 1; 
const OBJECT_STORE_NAME = 'added-story';

const dbPromise = openDB(DATABASE_NAME, DATABASE_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(OBJECT_STORE_NAME)) {
      db.createObjectStore(OBJECT_STORE_NAME, { keyPath: 'id' });
    }
  },
});

const Database = {
  async putReport(report) {
    if (report == null || (report.id === undefined || report.id === null)) {
      throw new Error('`id` is required to save.');
    }

    const db = await dbPromise;
    return db.put(OBJECT_STORE_NAME, report);
  },

  async getReport(id) {
    const db = await dbPromise;
    return db.get(OBJECT_STORE_NAME, id);
  },

  async getAllReports() {
    const db = await dbPromise;
    return db.getAll(OBJECT_STORE_NAME);
  },

  async deleteReport(id) {
    const db = await dbPromise;
    return db.delete(OBJECT_STORE_NAME, id);
  },
};

export default Database;
