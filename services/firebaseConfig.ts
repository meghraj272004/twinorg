
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Replace these with your own Firebase project configuration from the Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyBVBurCgY4wOZshZc5tZCiVMOt2EAxsPAo",
  authDomain: "twinorg-e9cf5.firebaseapp.com",
  projectId: "twinorg-e9cf5",
  storageBucket: "twinorg-e9cf5.firebasestorage.app",
  messagingSenderId: "303779516978",
  appId: "1:303779516978:web:adc18624e97c2c2592622b",
  measurementId: "G-RR7S1Z8BBL"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
