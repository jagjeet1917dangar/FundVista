import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB9a3YpwU1pfXuPCGqMSmvj5kXodPsUyc4",
  authDomain: "fundvista-4dbf6.firebaseapp.com",
  projectId: "fundvista-4dbf6",
  storageBucket: "fundvista-4dbf6.firebasestorage.app",
  messagingSenderId: "143608699029",
  appId: "1:143608699029:web:b5bccbea72eed36919639c",
  measurementId: "G-M0MEW3N2JZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Providers
export const googleProvider = new GoogleAuthProvider();
export const appleProvider = new OAuthProvider("apple.com");
