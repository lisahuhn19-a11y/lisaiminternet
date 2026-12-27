import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: "AIzaSyCQjVS5_z1dggfhKVUUVuOudhZe4fk_B3Q",
  authDomain: "lisaiminternet-83c00.firebaseapp.com",
  projectId: "lisaiminternet-83c00",
  storageBucket: "lisaiminternet-83c00.firebasestorage.app",
  messagingSenderId: "775112827630",
  appId: "1:775112827630:web:19cc60797a125307b949ff"
};


const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)