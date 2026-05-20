import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  // apiKey: 'SUA_API_KEY',
  // authDomain: 'SEU_AUTH_DOMAIN',
  // projectId: 'SEU_PROJECT_ID',
  databaseURL: 'https://fiap-auth-app-18ef7-default-rtdb.firebaseio.com/',
  // storageBucket: 'SEU_STORAGE_BUCKET',
  // messagingSenderId: 'SEU_MESSAGING_SENDER_ID',
  // appId: 'SEU_APP_ID',
  apiKey: "AIzaSyAH38ppSkJ-nGGRhvhF9V33y7ZAj1LDqhE",
  authDomain: "fiap-auth-app-18ef7.firebaseapp.com",
  projectId: "fiap-auth-app-18ef7",
  storageBucket: "fiap-auth-app-18ef7.firebasestorage.app",
  messagingSenderId: "461056917705",
  appId: "1:461056917705:web:019d58f7826bbfedbf4d18",
  measurementId: "G-1XFZ9PWDWP"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

export { auth, db };
