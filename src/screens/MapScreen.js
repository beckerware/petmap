// ============================================
// PetMap - Tela de Mapa (MapScreen)
// Mapa com header premium, legenda flutuante
// e callouts informativos.
// ============================================

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getAnimals } from '../services/animalService';
import { theme } from '../theme';

export const MapScreen = ({ navigation }) => {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => { loadAnimals(); }, [])
  );

  const loadAnimals = async () => {
    try {
      const data = await getAnimals();
      const animalsWithLocation = data.reduce((result, animal) => {
        const latitude = Number(animal.latitude);
        const longitude = Number(animal.longitude);
        const hasValidCoordinates =
          Number.isFinite(latitude) && Number.isFinite(longitude) &&
          latitude >= -90 && latitude <= 90 &&
          longitude >= -180 && longitude <= 180 &&
          !(latitude === 0 && longitude === 0);
        if (hasValidCoordinates) {
          result.push({ ...animal, latitude, longitude });
        }
        return result;
      }, []);
      setAnimals(animalsWithLocation);
    } catch (error) {
      console.error('Erro ao carregar animais:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInitialRegion = () => {
    if (animals.length === 0) {
      return { latitude: -16.6869, longitude: -49.2648, latitudeDelta: 0.05, longitudeDelta: 0.05 };
    }
    const lats = animals.map(a => a.latitude);
    const lngs = animals.map(a => a.longitude);
    return {
      latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
      longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
      latitudeDelta: Math.max(Math.max(...lats) - Math.min(...lats), 0.02) * 1.5,
      longitudeDelta: Math.max(Math.max(...lngs) - Math.min(...lngs), 0.02) * 1.5,
    };
  };

  const getStatusText = (animal) => {
    const status = animal.status || 'disponivel';
    const labels = { disponivel: 'Disponível', adotado: 'Adotado', resgatado: 'Resgatado', tutor_encontrado: 'Tutor Encontrado' };
    return labels[status] || 'Disponível';
  };

  const getStatusColor = (animal) => {
    const status = animal.status || 'disponivel';
    const colors = { disponivel: theme.colors.available, adotado: theme.colors.adopted, resgatado: theme.colors.rescued, tutor_encontrado: theme.colors.tutorFound };
    return colors[status] || theme.colors.available;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Não informada';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <View style={styles.loadingCircle}>
          <Ionicons name="map" size={32} color={theme.colors.primary} />
        </View>
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.md }} />
        <Text style={styles.loadingText}>Carregando mapa...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>🗺️ Mapa</Text>
          <Text style={styles.subtitle}>Animais registrados na região</Text>
        </View>
        <View style={styles.countBadge}>
          <Ionicons name="location" size={14} color={theme.colors.primary} />
          <Text style={styles.countText}>{animals.length}</Text>
        </View>
      </View>

      {/* Mapa */}
      <View style={styles.mapWrapper}>
        <MapView style={styles.map} initialRegion={getInitialRegion()} showsUserLocation showsMyLocationButton>
          {animals.map((animal) => (
            <Marker
              key={String(animal.id)}
              coordinate={{ latitude: animal.latitude, longitude: animal.longitude }}
              pinColor={getStatusColor(animal)}
            >
              <Callout onPress={() => navigation.navigate('AnimalDetails', { animalId: animal.id })}>
                <View style={styles.callout}>
                  <Text style={styles.calloutTitle}>
                    {animal.especie === 'Cachorro' ? '🐶' : animal.especie === 'Gato' ? '🐱' : '🐾'} {animal.nome}
                  </Text>
                  <Text style={styles.calloutText}>Espécie: {animal.especie}</Text>
                  <Text style={[styles.calloutStatus, { color: getStatusColor(animal) }]}>
                    Status: {getStatusText(animal)}
                  </Text>
                  <Text style={styles.calloutText}>Avistado em: {formatDate(animal.dataAvistamento)}</Text>
                  <View style={styles.calloutAction}>
                    <Text style={styles.calloutLink}>Ver detalhes</Text>
                    <Ionicons name="arrow-forward" size={12} color={theme.colors.primary} />
                  </View>
                </View>
              </Callout>
            </Marker>
          ))}
        </MapView>

        {/* Legenda flutuante */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: theme.colors.available }]} />
            <Text style={styles.legendText}>Disponível</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: theme.colors.adopted }]} />
            <Text style={styles.legendText}>Adotado</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: theme.colors.rescued }]} />
            <Text style={styles.legendText}>Resgatado</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: theme.colors.tutorFound }]} />
            <Text style={styles.legendText}>Tutor</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background },
  loadingCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: { marginTop: theme.spacing.md, color: theme.colors.textSecondary, fontSize: theme.fontSize.md },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryDark,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.xxl + 4,
    paddingBottom: theme.spacing.md,
    borderBottomLeftRadius: theme.borderRadius.xl,
    borderBottomRightRadius: theme.borderRadius.xl,
    ...theme.shadow.medium,
  },
  headerLeft: {},
  title: { fontSize: theme.fontSize.xl, fontWeight: '800', color: theme.colors.white },
  subtitle: { fontSize: theme.fontSize.sm, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  countText: { fontSize: theme.fontSize.lg, fontWeight: '800', color: theme.colors.primary },

  // Map
  mapWrapper: {
    flex: 1,
    margin: theme.spacing.md,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadow.medium,
  },
  map: { flex: 1 },

  // Callout
  callout: { padding: theme.spacing.sm, minWidth: 190, maxWidth: 230 },
  calloutTitle: { fontSize: theme.fontSize.md, fontWeight: '700', color: theme.colors.text, marginBottom: 4 },
  calloutText: { fontSize: theme.fontSize.sm, color: theme.colors.textSecondary, marginTop: 2 },
  calloutStatus: { fontSize: theme.fontSize.sm, fontWeight: '700', marginTop: 2 },
  calloutAction: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  calloutLink: { fontSize: theme.fontSize.xs, color: theme.colors.primary, fontWeight: '700' },

  // Legend
  legend: {
    position: 'absolute',
    bottom: theme.spacing.md,
    left: theme.spacing.md,
    right: theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.md,
    paddingVertical: 10,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: theme.borderRadius.lg,
    ...theme.shadow.light,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: theme.fontSize.xs, color: theme.colors.textSecondary, fontWeight: '500' },
});
