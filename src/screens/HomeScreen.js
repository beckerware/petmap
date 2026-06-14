// ============================================
// PetMap - Tela Inicial (HomeScreen)
// Lista de animais com cabeçalho premium,
// busca, filtros e estado vazio bonito.
// ============================================

import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import { getAnimals } from '../services/animalService';
import { AnimalCard } from '../components/AnimalCard';
import { SearchBar } from '../components/SearchBar';
import { FilterChips } from '../components/FilterChips';
import { theme } from '../theme';

export const HomeScreen = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  const [animals, setAnimals] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('todos');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => { loadAnimals(); }, [])
  );

  const loadAnimals = async () => {
    try {
      const data = await getAnimals();
      setAnimals(data);
    } catch (error) {
      console.error('Erro ao carregar animais:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let result = [...animals];
    if (filter !== 'todos') {
      result = result.filter(a => (a.status || 'disponivel') === filter);
    }
    if (search.trim()) {
      const term = search.toLowerCase().trim();
      result = result.filter(a =>
        a.nome?.toLowerCase().includes(term) ||
        a.especie?.toLowerCase().includes(term)
      );
    }
    setFiltered(result);
  }, [animals, search, filter]);

  const onRefresh = () => { setRefreshing(true); loadAnimals(); };

  // Tela de carregamento com branding
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.loadingLogo}>
          <Text style={{ fontSize: 48 }}>🐾</Text>
        </View>
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.md }} />
        <Text style={styles.loadingText}>Carregando animais...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Cabeçalho com fundo colorido */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>🐾 PetMap</Text>
            <Text style={styles.headerSubtitle}>Registro de Animais de Rua</Text>
          </View>
          <View style={styles.headerBadge}>
            <Ionicons name="paw" size={16} color={theme.colors.primary} />
            <Text style={styles.headerBadgeText}>{animals.length}</Text>
          </View>
        </View>
      </View>

      {/* Barra de busca */}
      <SearchBar value={search} onChangeText={setSearch} />

      {/* Chips de filtro */}
      <FilterChips activeFilter={filter} onFilterChange={setFilter} />

      {/* Lista de animais */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <AnimalCard
            animal={item}
            onPress={() => navigation.navigate('AnimalDetails', { animalId: item.id })}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="search" size={40} color={theme.colors.textLight} />
            </View>
            <Text style={styles.emptyTitle}>
              {search || filter !== 'todos' ? 'Nenhum resultado' : 'Nenhum animal cadastrado'}
            </Text>
            <Text style={styles.emptyText}>
              {search ? 'Tente buscar por outro nome ou espécie' :
               filter !== 'todos' ? 'Nenhum animal com esse status' :
               'Cadastre o primeiro animal tocando no botão +'}
            </Text>
          </View>
        }
      />

      {/* FAB — botão flutuante para adicionar */}
      {user && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AnimalForm')}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={28} color={theme.colors.white} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingLogo: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: theme.spacing.md,
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    fontWeight: '500',
  },
  header: {
    backgroundColor: theme.colors.primaryDark,
    paddingTop: theme.spacing.xxl + 4,
    paddingBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    borderBottomLeftRadius: theme.borderRadius.xxl,
    borderBottomRightRadius: theme.borderRadius.xxl,
    marginBottom: theme.spacing.md,
    ...theme.shadow.medium,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {},
  greeting: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '800',
    color: theme.colors.white,
  },
  headerSubtitle: {
    fontSize: theme.fontSize.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
    ...theme.shadow.light,
  },
  headerBadgeText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  listContent: {
    paddingBottom: 100,
    paddingTop: theme.spacing.xs,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: theme.spacing.xxl * 2,
    paddingHorizontal: theme.spacing.xl,
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  fab: {
    position: 'absolute',
    right: theme.spacing.lg,
    bottom: theme.spacing.lg,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadow.strong,
  },
});
