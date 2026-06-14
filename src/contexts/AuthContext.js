// ============================================
// PetMap - Contexto de Autenticação
// Gerencia o estado de login/logout do usuário
// Suporta Firebase Auth e modo mock (sem Firebase)
// ============================================

import React, { createContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';

// Tenta importar Firebase Auth - se falhar, usa modo mock
let firebaseAuth = null;
let firebaseFunctions = null;

try {
  const { auth } = require('../config/firebase');
  const { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } = require('firebase/auth');
  firebaseAuth = auth;
  firebaseFunctions = { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut };
} catch (e) {
  console.log('Firebase não configurado, usando modo mock');
}

// Cria o contexto para ser usado em toda a aplicação
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);      // Dados do usuário logado
  const [loading, setLoading] = useState(true); // Estado de carregamento

  // Escuta mudanças no estado de autenticação
  useEffect(() => {
    if (firebaseAuth && firebaseFunctions) {
      // Modo Firebase: escuta o estado real de autenticação
      const unsubscribe = firebaseFunctions.onAuthStateChanged(firebaseAuth, (firebaseUser) => {
        setUser(firebaseUser);
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Modo mock: sem Firebase configurado
      setLoading(false);
    }
  }, []);

  // Função de login com e-mail e senha
  const login = async (email, password) => {
    try {
      if (firebaseAuth && firebaseFunctions) {
        // Login real com Firebase
        await firebaseFunctions.signInWithEmailAndPassword(firebaseAuth, email, password);
      } else {
        // Login mock: aceita qualquer e-mail/senha não vazios
        if (!email || !password) throw new Error('Preencha todos os campos');
        setUser({ email, uid: 'mock-user-123' });
      }
    } catch (error) {
      let message = 'Erro ao fazer login';
      if (error.code === 'auth/user-not-found') message = 'Usuário não encontrado';
      if (error.code === 'auth/wrong-password') message = 'Senha incorreta';
      if (error.code === 'auth/invalid-email') message = 'E-mail inválido';
      if (error.code === 'auth/invalid-credential') message = 'E-mail ou senha incorretos';
      throw new Error(message);
    }
  };

  // Função de registro de novo usuário
  const register = async (email, password) => {
    try {
      if (firebaseAuth && firebaseFunctions) {
        // Registro real com Firebase
        await firebaseFunctions.createUserWithEmailAndPassword(firebaseAuth, email, password);
      } else {
        // Registro mock
        if (!email || !password) throw new Error('Preencha todos os campos');
        if (password.length < 6) throw new Error('A senha deve ter no mínimo 6 caracteres');
        setUser({ email, uid: 'mock-user-' + Date.now() });
      }
    } catch (error) {
      let message = 'Erro ao criar conta';
      if (error.code === 'auth/email-already-in-use') message = 'E-mail já está em uso';
      if (error.code === 'auth/weak-password') message = 'Senha muito fraca (mínimo 6 caracteres)';
      if (error.code === 'auth/invalid-email') message = 'E-mail inválido';
      if (error.message) message = error.message;
      throw new Error(message);
    }
  };

  // Função de logout
  const logout = async () => {
    try {
      if (firebaseAuth && firebaseFunctions) {
        await firebaseFunctions.signOut(firebaseAuth);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  // Fornece os valores para os componentes filhos
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
