// ============================================
// PetMap - Configuração do Firebase
// Autenticação com e-mail e senha
// ============================================

import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// IMPORTANTE: Substitua estas chaves pelas do seu projeto Firebase
// Para obter: Firebase Console > Configurações do Projeto > Seus Apps
const firebaseConfig = {
  apiKey: "AIzaSyBhccp3izHy8FL9rgvj26oeZ9-Boad6dxc",
  authDomain: "petmap-83dcd.firebaseapp.com",
  projectId: "petmap-83dcd",
  storageBucket: "petmap-83dcd.firebasestorage.app",
  messagingSenderId: "838942870332",
  appId: "1:838942870332:web:c7bbba3611e61879db6c39",
  measurementId: "G-ZKNQDJMC1B"
};

// Inicializa o Firebase App
const app = initializeApp(firebaseConfig);

// Inicializa o Firebase Auth com persistência via AsyncStorage
// Isso permite que o login do usuário seja mantido entre sessões
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export default app;
