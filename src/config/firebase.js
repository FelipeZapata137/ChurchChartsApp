import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyB2H4WrpTY5kSLjz34zTPaMYmIAIfjIors",
  authDomain: "church-charts-app.firebaseapp.com",
  projectId: "church-charts-app",
  storageBucket: "church-charts-app.firebasestorage.app",
  messagingSenderId: "421591822923",
  appId: "1:421591822923:web:283ba5e6803d051cd513ce"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export const SUPER_ADMIN_EMAIL = 'ifelia.zapata@gmail.com';

export default app;