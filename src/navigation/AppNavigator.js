// ============================================
// PetMap - Navegação Principal (AppNavigator)
// Controle de acesso baseado no estado de autenticação.
// Se o usuário estiver logado, exibe as telas principais.
// Se não estiver logado, exibe Login/Register.
// Usa onAuthStateChanged (via AuthContext) para reagir automaticamente.
// ============================================

import React, { useContext } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthContext } from '../contexts/AuthContext';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { AnimalFormScreen } from '../screens/AnimalFormScreen';
import { AnimalDetailsScreen } from '../screens/AnimalDetailsScreen';
import { MainTabs } from './MainTabs';
import { theme } from '../theme';
import { ActivityIndicator, View } from 'react-native';

const Stack = createStackNavigator();

export const AppNavigator = () => {
  // Obtém o estado de autenticação do contexto global
  const { user, loading } = useContext(AuthContext);

  // Exibe tela de carregamento enquanto verifica autenticação
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        // ====================================================
        // USUÁRIO AUTENTICADO: mostra telas principais do app
        // O React Navigation troca automaticamente as stacks
        // quando o valor de 'user' muda (login/logout).
        // Isso impede que o botão "voltar" retorne ao Login.
        // ====================================================
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="AnimalForm"
            component={AnimalFormScreen}
            options={{
              headerShown: true,
              title: 'Cadastro',
              headerStyle: { backgroundColor: theme.colors.primaryDark, elevation: 0, shadowOpacity: 0 },
              headerTintColor: theme.colors.white,
              headerTitleStyle: { fontWeight: '700', letterSpacing: 0.3 },
            }}
          />
          <Stack.Screen
            name="AnimalDetails"
            component={AnimalDetailsScreen}
            options={{
              headerShown: true,
              title: '',
              headerStyle: { backgroundColor: 'transparent', elevation: 0, shadowOpacity: 0 },
              headerTintColor: theme.colors.white,
              headerTransparent: true,
            }}
          />
        </>
      ) : (
        // ====================================================
        // USUÁRIO NÃO AUTENTICADO: mostra telas de auth
        // Após login/registro bem-sucedido, onAuthStateChanged
        // atualiza 'user' e a stack muda automaticamente.
        // ====================================================
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};
