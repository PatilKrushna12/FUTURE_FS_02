import mongoose from 'mongoose';

let usingMongo = false;

export async function connectDatabase() {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    usingMongo = false;
    console.log('[DB] MONGODB_URI not set. Using persistent local JSON store (backend/data/store.json).');
    console.log('[DB] Set MONGODB_URI in .env or Secrets to connect directly to MongoDB Atlas.');
    return { mode: 'local', connected: true };
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    usingMongo = true;
    console.log(`[DB] Connected to MongoDB Atlas: ${mongoose.connection.name}`);
    return { mode: 'mongodb', connected: true };
  } catch (err) {
    usingMongo = false;
    console.error('[DB] Failed to connect to MongoDB Atlas:', err.message);
    console.log('[DB] Falling back to persistent local store so the server remains available.');
    return { mode: 'local', connected: false, error: err.message };
  }
}

export function isMongoMode() {
  return usingMongo && mongoose.connection.readyState === 1;
}

export function getDbModeLabel() {
  return isMongoMode() ? 'MongoDB Atlas' : 'Local Persistent Store';
}
