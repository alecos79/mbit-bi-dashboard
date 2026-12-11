// Carica i dati (di esempio o reali) in Firestore.
// Uso:  node seed.mjs [percorso-chiave-service-account.json] [file-dati.json]
// Default: ./service-account.json e ./sample-data.json
import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const keyPath = process.argv[2] || './service-account.json';
const dataPath = process.argv[3] || './sample-data.json';
const key = JSON.parse(readFileSync(keyPath, 'utf8'));
const data = JSON.parse(readFileSync(dataPath, 'utf8'));

initializeApp({ credential: cert(key) });
const db = getFirestore();
const now = new Date().toISOString();

const batch = db.batch();
for (const [collection, docs] of Object.entries(data)) {
  for (const [id, body] of Object.entries(docs)) {
    batch.set(db.collection(collection).doc(id), { ...body, aggiornato: body.aggiornato || now });
    console.log(`→ ${collection}/${id}`);
  }
}
await batch.commit();
console.log(`Fatto: dati caricati nel progetto ${key.project_id}.`);
