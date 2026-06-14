// ============================================
// PetMap - Componente Badge (Status Visual)
// Exibe badges de status com ícone e cor.
// Status: disponivel, adotado, resgatado, tutor_encontrado
// ============================================

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';

// Mapa de configuração: label, cor e ícone para cada status
const STATUS_CONFIG = {
  disponivel:       { label: 'Disponível',       color: theme.colors.available,   icon: 'heart-outline' },
  adotado:          { label: 'Adotado',           color: theme.colors.adopted,     icon: 'home' },
  resgatado:        { label: 'Resgatado',         color: theme.colors.rescued,     icon: 'shield-checkmark' },
  tutor_encontrado: { label: 'Tutor Encontrado',  color: theme.colors.tutorFound,  icon: 'people' },
};

const getStatusInfo = (status, adotado) => {
  if (status && STATUS_CONFIG[status]) return STATUS_CONFIG[status];
  if (adotado) return STATUS_CONFIG.adotado;
  return STATUS_CONFIG.disponivel;
};

export const Badge = ({ status, adotado, style, size = 'default' }) => {
  const { label, color, icon } = getStatusInfo(status, adotado);
  const isSmall = size === 'small';

  return (
    <View style={[styles.badge, { backgroundColor: color + 'E6' }, isSmall && styles.badgeSmall, style]}>
      <Ionicons name={icon} size={isSmall ? 10 : 12} color={theme.colors.white} />
      <Text style={[styles.text, isSmall && styles.textSmall]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: theme.borderRadius.full,
    alignSelf: 'flex-start',
    gap: 4,
  },
  badgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  text: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textSmall: {
    fontSize: 9,
  },
});
