/// <reference types="vite/client" />
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc, onSnapshot, Firestore, Unsubscribe } from "firebase/firestore";
import { PATeacherData } from "../types";

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const CUSTOM_FIREBASE_KEY = "firebase_custom_config";

/**
 * Get active Firebase Config from environment variables or custom local settings
 */
export function getFirebaseConfig(): FirebaseConfig | null {
  // 1. Try env variables
  const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;

  if (envApiKey && envProjectId) {
    return {
      apiKey: envApiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${envProjectId}.firebaseapp.com`,
      projectId: envProjectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${envProjectId}.appspot.com`,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
      appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
    };
  }

  // 2. Try custom config saved in localStorage
  try {
    const custom = localStorage.getItem(CUSTOM_FIREBASE_KEY);
    if (custom) {
      const parsed = JSON.parse(custom) as FirebaseConfig;
      if (parsed.apiKey && parsed.projectId) {
        return parsed;
      }
    }
  } catch (e) {
    console.error("Error reading custom firebase config:", e);
  }

  return null;
}

export function saveCustomFirebaseConfig(config: FirebaseConfig | null) {
  if (!config) {
    localStorage.removeItem(CUSTOM_FIREBASE_KEY);
  } else {
    localStorage.setItem(CUSTOM_FIREBASE_KEY, JSON.stringify(config));
  }
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfig() !== null;
}

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;

export function getFirestoreDB(): Firestore | null {
  const config = getFirebaseConfig();
  if (!config) return null;

  try {
    if (!getApps().length) {
      appInstance = initializeApp(config);
    } else {
      appInstance = getApp();
    }
    dbInstance = getFirestore(appInstance);
    return dbInstance;
  } catch (err) {
    console.error("Firebase initialization error:", err);
    return null;
  }
}

const COLLECTION_NAME = "portfolio";
const DOC_ID = "teacher_pa";

/**
 * Subscribe to real-time updates from Firebase Cloud Firestore
 */
export function subscribePortfolioFromFirestore(
  onData: (data: PATeacherData) => void,
  onError?: (error: Error) => void
): Unsubscribe | null {
  const db = getFirestoreDB();
  if (!db) return null;

  const docRef = doc(db, COLLECTION_NAME, DOC_ID);

  const unsubscribe = onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as PATeacherData;
        onData(data);
      }
    },
    (err) => {
      console.error("Firestore onSnapshot error:", err);
      if (onError) onError(err);
    }
  );

  return unsubscribe;
}

/**
 * Save portfolio data directly to Firebase Cloud Firestore
 */
export async function savePortfolioToFirestore(data: PATeacherData): Promise<{ success: boolean; error?: string }> {
  const db = getFirestoreDB();
  if (!db) {
    return { success: false, error: "ยังไม่ได้ตั้งค่า Firebase Configuration" };
  }

  try {
    const docRef = doc(db, COLLECTION_NAME, DOC_ID);
    await setDoc(docRef, {
      ...data,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    return { success: true };
  } catch (err: any) {
    console.error("Save to Firestore error:", err);
    return { success: false, error: err.message || "ไม่สามารถบันทึกลง Firebase Firestore ได้" };
  }
}

/**
 * Fetch portfolio data once from Firebase Cloud Firestore
 */
export async function loadPortfolioFromFirestore(): Promise<PATeacherData | null> {
  const db = getFirestoreDB();
  if (!db) return null;

  try {
    const docRef = doc(db, COLLECTION_NAME, DOC_ID);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return snapshot.data() as PATeacherData;
    }
  } catch (err) {
    console.error("Load from Firestore error:", err);
  }
  return null;
}
