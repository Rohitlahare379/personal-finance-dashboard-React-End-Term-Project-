import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your actual Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyD1qsFu1qB8mdzmi3Aj-1Fo3TP0WGHA5UQ",
  authDomain: "alpha-tracker-9e1cd.firebaseapp.com",
  projectId: "alpha-tracker-9e1cd",
  storageBucket: "alpha-tracker-9e1cd.firebasestorage.app",
  messagingSenderId: "618524194232",
  appId: "1:618524194232:web:eb3ac8db9c5e2433020b4d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
