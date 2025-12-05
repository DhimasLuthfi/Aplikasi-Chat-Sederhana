import { initializeApp } from "firebase/app";
import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot,
    CollectionReference,
    DocumentData,
} from "firebase/firestore";

import {
    initializeAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    // @ts-ignore -- Abaikan error merah, fungsi ini ADA di runtime
    getReactNativePersistence 
} from "firebase/auth";

import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyD5xzyNj1raerU22y2daxTTpXCbC82Wxno",
  authDomain: "chatapp-3f4b5.firebaseapp.com",
  projectId: "chatapp-3f4b5",
  storageBucket: "chatapp-3f4b5.firebasestorage.app",
  messagingSenderId: "422557808612",
  appId: "1:422557808612:web:bc6dfc567fc06cb4cdb9f1",
  measurementId: "G-3T477Q4Z42"
};

const app = initializeApp(firebaseConfig);

// --- PERBAIKAN FINAL ---
// Kita wajib menggunakan getReactNativePersistence untuk Firebase versi baru.
// Jika VS Code memberi garis merah, @ts-ignore akan mengabaikannya agar aplikasi tetap jalan.
const auth = initializeAuth(app, {
  // @ts-ignore
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
// -----------------------

const db = getFirestore(app);

export const messagesCollection = collection(db, "messages") as CollectionReference<DocumentData>;

export {
    auth,
    db,
    collection,
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged
};