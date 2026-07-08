import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  projectId: "civic-vim-lhh41",
  appId: "1:446955407624:web:03b5634a4c44ae075944bd",
  apiKey: "AIzaSyDjgt62xchIf8r61iQTcxgdVGo9Zoiqm4I",
  authDomain: "civic-vim-lhh41.firebaseapp.com",
  storageBucket: "civic-vim-lhh41.firebasestorage.app",
  messagingSenderId: "446955407624",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-tigerrentanksc-f0a406e5-0dd0-45bb-a676-4b6c14baf187");
