import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "agendamentos-sala.firebaseapp.com",
  projectId: "agendamentos-sala",
  storageBucket: "agendamentos-sala.firebasestorage.app",
  messagingSenderId: "267679819716",
  appId: "SEU_APP_ID"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

export {
  db,
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc
};