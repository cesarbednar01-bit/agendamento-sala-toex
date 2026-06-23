import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCjXPgcLrAsO_MvEuPTSXC7omosjpKfwac",
  authDomain: "agendamentos-sala.firebaseapp.com",
  projectId: "agendamentos-sala",
  storageBucket: "agendamentos-sala.firebasestorage.app",
  messagingSenderId: "267679819716",
  appId: "1:267679819716:web:4598c07396480065b3a691"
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
  updateDoc,
  deleteDoc
};