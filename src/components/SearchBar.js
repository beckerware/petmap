// ============================================
// PetMap - Componente SearchBar (Barra de Busca)
// Visual refinado com bordas, sombra e ícone de limpar
// ============================================

import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';

export const SearchBar = ({ value, onChangeText, placeholder = 'Buscar por nome ou espécie...' }) => {
  return (
    <View style={styles.container}>
      <Ionicons name="search" size={20} color={theme.colors.primary} style={styles.icon} />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textLight}
      />
      {/* Botão de limpar busca */}
      {value ? (
        <TouchableOpacity onPress={() => onChangeText('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="close-circle" size={20} color={theme.colors.textLight} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    height: 50,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    ...theme.shadow.light,
  },
  icon: {
    marginRight: theme.spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
  },
});
