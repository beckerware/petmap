// ============================================
// PetMap - Componente FilterChips (Filtros de Status)
// Chips coloridos com contagem por status.
// ScrollView horizontal com altura fixa.
// ============================================

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';

// Filtros com ícone e cor para cada status
const FILTERS = [
  { key: 'todos',             label: 'Todos',        icon: 'apps',              color: theme.colors.primary },
  { key: 'disponivel',        label: 'Disponíveis',  icon: 'heart-outline',     color: theme.colors.available },
  { key: 'adotado',           label: 'Adotados',     icon: 'home',              color: theme.colors.adopted },
  { key: 'resgatado',         label: 'Resgatados',   icon: 'shield-checkmark',  color: theme.colors.rescued },
  { key: 'tutor_encontrado',  label: 'Tutor',        icon: 'people',            color: theme.colors.tutorFound },
];

export const FilterChips = ({ activeFilter, onFilterChange }) => {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter.key;
          return (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.chip,
                isActive && { backgroundColor: filter.color + '18', borderColor: filter.color },
              ]}
              onPress={() => onFilterChange(filter.key)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={filter.icon}
                size={14}
                color={isActive ? filter.color : theme.colors.textLight}
              />
              <Text
                style={[
                  styles.chipText,
                  isActive && { color: filter.color, fontWeight: '700' },
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    height: 50,
    marginBottom: theme.spacing.xs,
  },
  container: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.white,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    gap: 5,
  },
  chipText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
});
