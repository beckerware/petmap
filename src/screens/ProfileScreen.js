// ============================================
// PetMap - Tela de Perfil (ProfileScreen)
// Card premium com avatar, email, estatísticas
// por status e ações de navegação.
// ============================================

import React, { useContext, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import { getAnimals } from '../services/animalService';
import { theme } from '../theme';

export const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useContext(AuthContext);
  const [stats, setStats] = useState({ total: 0, disponivel: 0, adotado: 0, resgatado: 0, tutor_encontrado: 0 });

  useFocusEffect(
    useCallback(() => { loadStats(); }, [])
  );

  const loadStats = async () => {
    try {
      const animals = await getAnimals();
      const getStatus = (a) => a.status || 'disponivel';
      setStats({
        total: animals.length,
        disponivel: animals.filter(a => getStatus(a) === 'disponivel').length,
        adotado: animals.filter(a => getStatus(a) === 'adotado').length,
        resgatado: animals.filter(a => getStatus(a) === 'resgatado').length,
        tutor_encontrado: animals.filter(a => getStatus(a) === 'tutor_encontrado').length,
      });
    } catch (error) { console.error('Erro:', error); }
  };

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            Alert.alert('Sessão encerrada', 'Você saiu da sua conta.');
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível sair. Tente novamente.');
          }
        },
      },
    ]);
  };

  // Tela não logado
  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.notLoggedContainer}>
          <View style={styles.notLoggedIcon}>
            <Ionicons name="paw" size={48} color={theme.colors.primary} />
          </View>
          <Text style={styles.notLoggedTitle}>Bem-vindo ao PetMap!</Text>
          <Text style={styles.notLoggedText}>
            Faça login para cadastrar, editar e acompanhar animais de rua na sua região.
          </Text>
          <TouchableOpacity style={styles.loginBtn} onPress={() => navigation.navigate('Login')} activeOpacity={0.85}>
            <Ionicons name="log-in" size={22} color={theme.colors.white} />
            <Text style={styles.loginBtnText}>Entrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header com avatar e info do usuário */}
      <View style={styles.header}>
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />

        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={36} color={theme.colors.white} />
          </View>
          <View style={styles.onlineDot} />
        </View>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.role}>Voluntário PetMap</Text>

        {/* Badge de conectado */}
        <View style={styles.connectedBadge}>
          <Ionicons name="checkmark-circle" size={14} color="#4ADE80" />
          <Text style={styles.connectedText}>Conectado</Text>
        </View>
      </View>

      {/* Estatísticas em cards */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>📊 Estatísticas</Text>

        {/* Linha 1: Total + Disponíveis + Adotados */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: theme.colors.primary + '15' }]}>
              <Ionicons name="paw" size={20} color={theme.colors.primary} />
            </View>
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: theme.colors.available + '15' }]}>
              <Ionicons name="heart-outline" size={20} color={theme.colors.available} />
            </View>
            <Text style={[styles.statNumber, { color: theme.colors.available }]}>{stats.disponivel}</Text>
            <Text style={styles.statLabel}>Disponíveis</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: theme.colors.adopted + '15' }]}>
              <Ionicons name="home" size={20} color={theme.colors.adopted} />
            </View>
            <Text style={[styles.statNumber, { color: theme.colors.adopted }]}>{stats.adotado}</Text>
            <Text style={styles.statLabel}>Adotados</Text>
          </View>
        </View>

        {/* Linha 2: Resgatados + Tutor */}
        <View style={[styles.statsRow, { marginTop: theme.spacing.sm }]}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: theme.colors.rescued + '15' }]}>
              <Ionicons name="shield-checkmark" size={20} color={theme.colors.rescued} />
            </View>
            <Text style={[styles.statNumber, { color: theme.colors.rescued }]}>{stats.resgatado}</Text>
            <Text style={styles.statLabel}>Resgatados</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: theme.colors.tutorFound + '15' }]}>
              <Ionicons name="people" size={20} color={theme.colors.tutorFound} />
            </View>
            <Text style={[styles.statNumber, { color: theme.colors.tutorFound }]}>{stats.tutor_encontrado}</Text>
            <Text style={styles.statLabel}>Tutor Enc.</Text>
          </View>
        </View>
      </View>

      {/* Ações */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>⚡ Ações Rápidas</Text>

        <TouchableOpacity style={styles.optionItem} onPress={() => navigation.navigate('AnimalForm')} activeOpacity={0.8}>
          <View style={[styles.optionIcon, { backgroundColor: theme.colors.primary + '12' }]}>
            <Ionicons name="add-circle" size={24} color={theme.colors.primary} />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionText}>Cadastrar Animal</Text>
            <Text style={styles.optionHint}>Registrar um novo animal no mapa</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.colors.textLight} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.optionItem, styles.logoutItem]} onPress={handleLogout} activeOpacity={0.8}>
          <View style={[styles.optionIcon, { backgroundColor: theme.colors.danger + '12' }]}>
            <Ionicons name="log-out" size={24} color={theme.colors.danger} />
          </View>
          <View style={styles.optionContent}>
            <Text style={[styles.optionText, { color: theme.colors.danger }]}>Sair da Conta</Text>
            <Text style={styles.optionHint}>Encerrar sua sessão</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.colors.textLight} />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <Text style={styles.footer}>PetMap v1.0 • Registro de Animais de Rua</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },

  // Header
  header: {
    backgroundColor: theme.colors.primaryDark,
    paddingTop: theme.spacing.xxl + 16,
    paddingBottom: theme.spacing.xl + 4,
    alignItems: 'center',
    borderBottomLeftRadius: theme.borderRadius.xxl,
    borderBottomRightRadius: theme.borderRadius.xxl,
    position: 'relative',
    overflow: 'hidden',
    ...theme.shadow.medium,
  },
  headerDecor1: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  headerDecor2: {
    position: 'absolute',
    bottom: -40,
    left: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: theme.spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#4ADE80',
    borderWidth: 3,
    borderColor: theme.colors.primaryDark,
  },
  email: { fontSize: theme.fontSize.lg, fontWeight: '700', color: theme.colors.white },
  role: { fontSize: theme.fontSize.sm, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74,222,128,0.15)',
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginTop: theme.spacing.sm,
    gap: 5,
  },
  connectedText: { fontSize: theme.fontSize.xs, color: '#4ADE80', fontWeight: '600' },

  // Stats
  statsSection: { paddingHorizontal: theme.spacing.md, marginTop: theme.spacing.lg },
  sectionTitle: { fontSize: theme.fontSize.lg, fontWeight: '700', color: theme.colors.text, marginBottom: theme.spacing.md },
  statsRow: { flexDirection: 'row', gap: theme.spacing.sm },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    ...theme.shadow.light,
  },
  statIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  statNumber: { fontSize: theme.fontSize.xl, fontWeight: '800', color: theme.colors.primary },
  statLabel: { fontSize: theme.fontSize.xs, color: theme.colors.textSecondary, marginTop: 2, fontWeight: '500', textAlign: 'center' },

  // Actions
  actionsSection: { paddingHorizontal: theme.spacing.md, marginTop: theme.spacing.lg },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadow.light,
  },
  logoutItem: {
    borderWidth: 1,
    borderColor: theme.colors.danger + '20',
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  optionContent: { flex: 1 },
  optionText: { fontSize: theme.fontSize.md, fontWeight: '700', color: theme.colors.text },
  optionHint: { fontSize: theme.fontSize.xs, color: theme.colors.textSecondary, marginTop: 2 },

  // Footer
  footer: {
    textAlign: 'center',
    color: theme.colors.textLight,
    fontSize: theme.fontSize.xs,
    paddingVertical: theme.spacing.xl,
  },

  // Not logged
  notLoggedContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: theme.spacing.xl },
  notLoggedIcon: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  notLoggedTitle: { fontSize: theme.fontSize.xl, fontWeight: '800', color: theme.colors.text, marginBottom: theme.spacing.sm },
  notLoggedText: { fontSize: theme.fontSize.md, color: theme.colors.textSecondary, textAlign: 'center', marginBottom: theme.spacing.xl, lineHeight: 22 },
  loginBtn: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: 14,
    paddingHorizontal: theme.spacing.xxl,
    gap: theme.spacing.sm,
    alignItems: 'center',
    ...theme.shadow.medium,
  },
  loginBtnText: { color: theme.colors.white, fontSize: theme.fontSize.lg, fontWeight: '700' },
});
