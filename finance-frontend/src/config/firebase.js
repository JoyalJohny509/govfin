import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDlGxsBfo4TJsuuRqbGv-GAe0tWBp4ZcVQ",
  authDomain: "gfms-project.firebaseapp.com",
  projectId: "gfms-project",
  storageBucket: "gfms-project.firebasestorage.app",
  messagingSenderId: "480711160803",
  appId: "1:480711160803:web:58679f113ff220673fe6d6",
  measurementId: "G-S6C53RWJL9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);