import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBpSKC0Zy59Gf-IFHvFi0B_Qjsr6nGarl0",
  authDomain: "petresq-4cdfe.firebaseapp.com",
  projectId: "petresq-4cdfe",
  storageBucket: "petresq-4cdfe.appspot.com",
  messagingSenderId: "82662481828",
  appId: "1:82662481828:web:6597d9d341b06749cc6b31"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
export const storage = getStorage(app);
