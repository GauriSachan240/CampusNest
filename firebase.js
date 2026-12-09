import admin from 'firebase-admin';
import { env } from './env.js';

let initialized = false;
if (env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey) {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.firebaseProjectId,
        clientEmail: env.firebaseClientEmail,
        privateKey: env.firebasePrivateKey,
      }),
    });
  }
  initialized = true;
}

export const firebaseReady = initialized;
export const auth = initialized ? admin.auth() : null;
export const db = initialized ? admin.firestore() : null;
