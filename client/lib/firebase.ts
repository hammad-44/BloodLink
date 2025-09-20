import { initializeApp, getApps } from "firebase/app";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyACZ5IXqq60l-Whywdd5jnwlmePQIL7uqI",
  authDomain: "blood-donor-8e828.firebaseapp.com",
  databaseURL: "https://blood-donor-8e828-default-rtdb.firebaseio.com",
  projectId: "blood-donor-8e828",
  storageBucket: "blood-donor-8e828.firebasestorage.app",
  messagingSenderId: "1032516991460",
  appId: "1:1032516991460:web:8818c3e3025e4991eb6ff1"
};

let app: ReturnType<typeof initializeApp> | undefined;
try {
  if (firebaseConfig && (firebaseConfig as any).projectId) {
    app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
  }
} catch (e) {
  console.warn("Firebase init failed. Provide env vars to enable backend features.");
}

export const auth = app ? getAuth(app) : (undefined as any);
export const db = app ? getFirestore(app) : (undefined as any);
export const rtdb = app ? getDatabase(app) : (undefined as any);

if (app) {
  setPersistence(auth, browserLocalPersistence).catch(() => {
    /* ignore */
  });
}

export default app;
