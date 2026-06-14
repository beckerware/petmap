// ============================================
// PetMap - Componente AnimalCard (Card de Animal)
// Card premium com foto, nome, espécie, status,
// data e localização. Bordas arredondadas, sombras.
// ============================================

import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from './Badge';
import { theme } from '../theme';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=300&fit=crop';

export const AnimalCard = ({ animal, onPress }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Data não informada';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  const getSpeciesIcon = (especie) => {
    const lower = especie?.toLowerCase() || '';
    if (lower.includes('gato')) return '🐱';
    if (lower.includes('cachorro') || lower.includes('cão')) return '🐶';
    return '🐾';
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      {/* Foto do animal com overlay gradiente sutil */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: animal.fotoUrl || DEFAULT_IMAGE }}
          style={styles.image}
          resizeMode="cover"
        />
        {/* Badge de status sobre a foto */}
        <Badge status={animal.status} adotado={animal.adotado} style={styles.badge} />
        {/* Overlay inferior para melhor legibilidade */}
        <View style={styles.imageOverlay} />
      </View>

      {/* Informações do animal */}
      <View style={styles.info}>
        {/* Linha superior: nome + espécie */}
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {getSpeciesIcon(animal.especie)} {animal.nome}
          </Text>
          <View style={styles.speciesTag}>
            <Text style={styles.speciesTagText}>{animal.especie}</Text>
          </View>
        </View>

        {/* Descrição curta se disponível */}
        {animal.descricao ? (
          <Text style={styles.description} numberOfLines={2}>
            {animal.descricao}
          </Text>
        ) : null}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Footer com metadados */}
        <View style={styles.footer}>
          <View style={styles.footerItem}>
            <Ionicons name="calendar-outline" size={13} color={theme.colors.primary} />
            <Text style={styles.footerText}>{formatDate(animal.dataAvistamento)}</Text>
          </View>
          {animal.idadeAproximada > 0 && (
            <View style={styles.footerItem}>
              <Ionicons name="time-outline" size={13} color={theme.colors.secondary} />
              <Text style={styles.footerText}>
                ~{animal.idadeAproximada} {animal.idadeAproximada === 1 ? 'ano' : 'anos'}
              </Text>
            </View>
          )}
          {animal.latitude && animal.longitude && (
            <View style={styles.footerItem}>
              <Ionicons name="location-outline" size={13} color={theme.colors.accent} />
              <Text style={styles.footerText}>Mapa</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.xl,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
    ...theme.shadow.medium,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 190,
    backgroundColor: theme.colors.surface,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: 'transparent',
  },
  badge: {
    position: 'absolute',
    top: theme.spacing.sm + 2,
    right: theme.spacing.sm + 2,
  },
  info: {
    padding: theme.spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: theme.fontSize.lg,
    fontWeight: '800',
    color: theme.colors.text,
    flex: 1,
    letterSpacing: 0.2,
  },
  speciesTag: {
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: theme.borderRadius.full,
    marginLeft: theme.spacing.sm,
  },
  speciesTagText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '600',
    color: theme.colors.primaryDark,
  },
  description: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: 18,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
});
