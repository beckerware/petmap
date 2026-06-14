// ============================================
// PetMap - Tela de Detalhes (AnimalDetailsScreen)
// Layout premium com hero image, info cards,
// mapa embutido e ações com ícones.
// ============================================

import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../contexts/AuthContext';
import { getAnimalById, deleteAnimal, updateAnimal } from '../services/animalService';
import { Badge } from '../components/Badge';
import { theme } from '../theme';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=300&fit=crop';

export const AnimalDetailsScreen = ({ route, navigation }) => {
  const { user } = useContext(AuthContext);
  const { animalId } = route.params;
  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadAnimal(); }, [animalId]);

  const loadAnimal = async () => {
    try {
      const data = await getAnimalById(animalId);
      setAnimal(data);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os dados');
    } finally { setLoading(false); }
  };

  const handleDelete = () => {
    Alert.alert('Confirmar Exclusão', `Deseja realmente excluir ${animal.nome}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
          try {
            await deleteAnimal(animalId);
            Alert.alert('Sucesso', 'Animal removido!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
          } catch (error) { Alert.alert('Erro', 'Falha ao excluir'); }
        },
      },
    ]);
  };

  const getStatusLabel = (status) => {
    const labels = {
      disponivel: 'Disponível', adotado: 'Adotado',
      resgatado: 'Resgatado', tutor_encontrado: 'Tutor Encontrado',
    };
    return labels[status] || 'Disponível';
  };

  const getStatusColor = (status) => {
    const colors = {
      disponivel: theme.colors.available, adotado: theme.colors.adopted,
      resgatado: theme.colors.rescued, tutor_encontrado: theme.colors.tutorFound,
    };
    return colors[status] || theme.colors.available;
  };

  const handleChangeStatus = () => {
    const currentStatus = animal.status || 'disponivel';
    const options = ['disponivel', 'adotado', 'resgatado', 'tutor_encontrado']
      .filter(s => s !== currentStatus)
      .map(s => ({
        text: getStatusLabel(s),
        onPress: async () => {
          try {
            await updateAnimal(animalId, { ...animal, status: s });
            setAnimal({ ...animal, status: s });
          } catch (error) { Alert.alert('Erro', 'Falha ao atualizar status'); }
        },
      }));
    options.push({ text: 'Cancelar', style: 'cancel' });
    Alert.alert(
      'Alterar Status',
      `Status atual: ${getStatusLabel(currentStatus)}\nEscolha o novo status:`,
      options
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Não informada';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  const hasValidLocation = (a) => {
    if (!a) return false;
    const lat = Number(a.latitude);
    const lng = Number(a.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) &&
      lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 &&
      !(lat === 0 && lng === 0);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <View style={styles.loadingCircle}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
        <Text style={styles.loadingText}>Carregando detalhes...</Text>
      </View>
    );
  }
  if (!animal) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color={theme.colors.textLight} />
        <Text style={styles.notFoundText}>Animal não encontrado</Text>
      </View>
    );
  }

  const animalLat = Number(animal.latitude);
  const animalLng = Number(animal.longitude);
  const showMap = hasValidLocation(animal);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Image */}
      <View style={styles.heroContainer}>
        <Image source={{ uri: animal.fotoUrl || DEFAULT_IMAGE }} style={styles.heroImage} />
        <View style={styles.heroOverlay} />
        <Badge status={animal.status} adotado={animal.adotado} style={styles.heroBadge} />
      </View>

      {/* Conteúdo */}
      <View style={styles.content}>
        {/* Nome e espécie */}
        <Text style={styles.name}>{animal.nome}</Text>
        <View style={styles.speciesRow}>
          <Text style={styles.speciesEmoji}>
            {animal.especie === 'Cachorro' ? '🐶' : animal.especie === 'Gato' ? '🐱' : '🐾'}
          </Text>
          <Text style={styles.speciesText}>{animal.especie}</Text>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor(animal.status || 'disponivel') }]} />
          <Text style={[styles.statusText, { color: getStatusColor(animal.status || 'disponivel') }]}>
            {getStatusLabel(animal.status || 'disponivel')}
          </Text>
        </View>

        {/* Info cards */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <View style={[styles.infoIconBg, { backgroundColor: theme.colors.primary + '12' }]}>
              <Ionicons name="calendar" size={20} color={theme.colors.primary} />
            </View>
            <Text style={styles.infoLabel}>Avistamento</Text>
            <Text style={styles.infoValue}>{formatDate(animal.dataAvistamento)}</Text>
          </View>
          <View style={styles.infoCard}>
            <View style={[styles.infoIconBg, { backgroundColor: theme.colors.secondary + '12' }]}>
              <Ionicons name="time" size={20} color={theme.colors.secondary} />
            </View>
            <Text style={styles.infoLabel}>Idade Aprox.</Text>
            <Text style={styles.infoValue}>{animal.idadeAproximada || '?'} {animal.idadeAproximada === 1 ? 'ano' : 'anos'}</Text>
          </View>
          <View style={styles.infoCard}>
            <View style={[styles.infoIconBg, { backgroundColor: theme.colors.accent + '12' }]}>
              <Ionicons name="location" size={20} color={theme.colors.accent} />
            </View>
            <Text style={styles.infoLabel}>Coordenadas</Text>
            <Text style={styles.infoValue}>{showMap ? `${animalLat.toFixed(4)}` : 'N/A'}</Text>
          </View>
        </View>

        {/* Mapa */}
        {showMap && (
          <View style={styles.mapSection}>
            <Text style={styles.sectionTitle}>📍 Local do Avistamento</Text>
            <View style={styles.mapContainer}>
              <MapView
                style={styles.map}
                initialRegion={{
                  latitude: animalLat, longitude: animalLng,
                  latitudeDelta: 0.01, longitudeDelta: 0.01,
                }}
                scrollEnabled={false} zoomEnabled={false}
                rotateEnabled={false} pitchEnabled={false}
              >
                <Marker
                  coordinate={{ latitude: animalLat, longitude: animalLng }}
                  title={animal.nome}
                  description={`${animal.especie} • ${getStatusLabel(animal.status || 'disponivel')}`}
                  pinColor={getStatusColor(animal.status || 'disponivel')}
                />
              </MapView>
            </View>
          </View>
        )}

        {/* Descrição */}
        {animal.descricao ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📝 Descrição</Text>
            <View style={styles.descriptionCard}>
              <Text style={styles.description}>{animal.descricao}</Text>
            </View>
          </View>
        ) : null}

        {/* Ações */}
        {user && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: getStatusColor(animal.status || 'disponivel') }]}
              onPress={handleChangeStatus}
              activeOpacity={0.85}
            >
              <Ionicons name="swap-horizontal" size={20} color={theme.colors.white} />
              <Text style={styles.actionBtnText}>Alterar Status</Text>
            </TouchableOpacity>

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionBtnSmall, { backgroundColor: theme.colors.primary }]}
                onPress={() => navigation.navigate('AnimalForm', { animalId })}
                activeOpacity={0.85}
              >
                <Ionicons name="create" size={18} color={theme.colors.white} />
                <Text style={styles.actionBtnSmallText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtnSmall, { backgroundColor: theme.colors.danger }]}
                onPress={handleDelete}
                activeOpacity={0.85}
              >
                <Ionicons name="trash" size={18} color={theme.colors.white} />
                <Text style={styles.actionBtnSmallText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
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
  notFoundText: { marginTop: theme.spacing.md, color: theme.colors.textSecondary, fontSize: theme.fontSize.lg, fontWeight: '600' },

  // Hero
  heroContainer: { position: 'relative' },
  heroImage: { width: '100%', height: 300, backgroundColor: theme.colors.surface },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  heroBadge: { position: 'absolute', top: theme.spacing.xxl + 14, right: theme.spacing.md },

  // Content
  content: {
    padding: theme.spacing.md + 4,
    paddingBottom: theme.spacing.xxl + 20,
    marginTop: -theme.spacing.lg,
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: theme.borderRadius.xxl,
    borderTopRightRadius: theme.borderRadius.xxl,
  },
  name: { fontSize: theme.fontSize.xxl + 2, fontWeight: '800', color: theme.colors.text, marginTop: theme.spacing.sm, letterSpacing: 0.3 },
  speciesRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: theme.spacing.lg, gap: 6 },
  speciesEmoji: { fontSize: 18 },
  speciesText: { fontSize: theme.fontSize.md, color: theme.colors.textSecondary, fontWeight: '500' },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 6 },
  statusText: { fontSize: theme.fontSize.sm, fontWeight: '700' },

  // Info grid
  infoGrid: { flexDirection: 'row', gap: theme.spacing.sm, marginBottom: theme.spacing.lg },
  infoCard: {
    flex: 1,
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    ...theme.shadow.light,
  },
  infoIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  infoLabel: { fontSize: theme.fontSize.xs, color: theme.colors.textSecondary, marginTop: 2, textAlign: 'center' },
  infoValue: { fontSize: theme.fontSize.sm, color: theme.colors.text, fontWeight: '700', marginTop: 2, textAlign: 'center' },

  // Map
  mapSection: { marginBottom: theme.spacing.lg },
  mapContainer: {
    height: 200,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadow.light,
  },
  map: { width: '100%', height: '100%' },

  // Description
  section: { marginBottom: theme.spacing.lg },
  sectionTitle: { fontSize: theme.fontSize.lg, fontWeight: '700', color: theme.colors.text, marginBottom: theme.spacing.sm },
  descriptionCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadow.light,
  },
  description: { fontSize: theme.fontSize.md, color: theme.colors.textSecondary, lineHeight: 24 },

  // Actions
  actions: { gap: theme.spacing.sm, marginTop: theme.spacing.sm },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: 15,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadow.light,
  },
  actionBtnText: { color: theme.colors.white, fontSize: theme.fontSize.md, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: theme.spacing.sm },
  actionBtnSmall: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadow.light,
  },
  actionBtnSmallText: { color: theme.colors.white, fontSize: theme.fontSize.sm, fontWeight: '700' },
});
