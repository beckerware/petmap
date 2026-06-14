// ============================================
// PetMap - Tela de Formulário (AnimalFormScreen)
// Cadastro e edição de animais
// ============================================

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  StyleSheet, Image, Alert, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import { createAnimal, updateAnimal, getAnimalById } from '../services/animalService';
import { theme } from '../theme';

const DEFAULT_REGION = {
  latitude: -16.6869,
  longitude: -49.2648,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export const AnimalFormScreen = ({ route, navigation }) => {
  const mapRef = useRef(null);
  const editId = route.params?.animalId;
  const isEditing = !!editId;

  const [nome, setNome] = useState('');
  const [especie, setEspecie] = useState('Cachorro');
  const [descricao, setDescricao] = useState('');
  const [dataAvistamento, setDataAvistamento] = useState(new Date().toISOString().split('T')[0]);
  const [idadeAproximada, setIdadeAproximada] = useState('');
  // Campo 'status' com 4 valores possíveis:
  // 'disponivel', 'adotado', 'resgatado', 'tutor_encontrado'
  const [status, setStatus] = useState('disponivel');
  const [fotoUrl, setFotoUrl] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);

  useEffect(() => {
    if (isEditing) loadAnimalData();
  }, [editId]);

  const loadAnimalData = async () => {
    try {
      const animal = await getAnimalById(editId);
      if (animal) {
        setNome(animal.nome || '');
        setEspecie(animal.especie || 'Cachorro');
        setDescricao(animal.descricao || '');
        setDataAvistamento(animal.dataAvistamento || '');
        setIdadeAproximada(String(animal.idadeAproximada || ''));
        // Carrega o status; fallback para compatibilidade com dados antigos
        setStatus(animal.status || (animal.adotado ? 'adotado' : 'disponivel'));
        setFotoUrl(animal.fotoUrl || '');
        setLatitude(String(animal.latitude || ''));
        setLongitude(String(animal.longitude || ''));

        const savedLatitude = Number(animal.latitude);
        const savedLongitude = Number(animal.longitude);
        if (savedLatitude && savedLongitude) {
          mapRef.current?.animateToRegion({
            latitude: savedLatitude,
            longitude: savedLongitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          });
        }
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os dados');
    }
  };

  // Abre câmera ou galeria para foto
  const handlePickImage = () => {
    Alert.alert('Adicionar Foto', 'Escolha uma opção:', [
      {
        text: 'Câmera',
        onPress: async () => {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) { Alert.alert('Permissão Negada', 'Acesso à câmera necessário'); return; }
          const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [4, 3], quality: 0.7 });
          if (!result.canceled) setFotoUrl(result.assets[0].uri);
        },
      },
      {
        text: 'Galeria',
        onPress: async () => {
          const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!perm.granted) { Alert.alert('Permissão Negada', 'Acesso à galeria necessário'); return; }
          const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [4, 3], quality: 0.7 });
          if (!result.canceled) setFotoUrl(result.assets[0].uri);
        },
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  // Captura localização GPS atual
  const handleGetLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permissão Negada', 'Acesso à localização necessário'); return; }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLatitude(String(loc.coords.latitude));
      setLongitude(String(loc.coords.longitude));
      mapRef.current?.animateToRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível obter a localização');
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleSelectLocation = ({ nativeEvent }) => {
    const { latitude: selectedLatitude, longitude: selectedLongitude } = nativeEvent.coordinate;
    setLatitude(String(selectedLatitude));
    setLongitude(String(selectedLongitude));
  };

  const selectedLocation = latitude && longitude
    ? { latitude: Number(latitude), longitude: Number(longitude) }
    : null;

  // Função auxiliar que efetivamente salva o animal no storage
  const doSave = async () => {
    setLoading(true);
    try {
      // Converte latitude e longitude para number.
      // Se não houver localização válida, salva como null.
      const parsedLat = parseFloat(latitude);
      const parsedLng = parseFloat(longitude);
      const hasLocation = Number.isFinite(parsedLat) && Number.isFinite(parsedLng)
        && parsedLat >= -90 && parsedLat <= 90
        && parsedLng >= -180 && parsedLng <= 180
        && !(parsedLat === 0 && parsedLng === 0);

      const data = {
        nome: nome.trim(),
        especie: especie.trim(),
        descricao: descricao.trim(),
        dataAvistamento,
        idadeAproximada: Number(idadeAproximada) || 0,
        // Salva o campo 'status' como string
        status,
        fotoUrl,
        // Garante que latitude/longitude são salvos como number
        latitude: hasLocation ? parsedLat : null,
        longitude: hasLocation ? parsedLng : null,
      };
      if (isEditing) await updateAnimal(editId, data);
      else await createAnimal(data);
      Alert.alert('Sucesso!', isEditing ? 'Atualizado!' : 'Cadastrado!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar');
    } finally { setLoading(false); }
  };

  // Salva o animal (criar ou atualizar) com validação de localização
  const handleSave = () => {
    if (!nome.trim()) { Alert.alert('Atenção', 'Informe o nome do animal'); return; }
    if (!especie.trim()) { Alert.alert('Atenção', 'Informe a espécie'); return; }

    // Valida se a localização foi preenchida
    // Se não foi, pergunta ao usuário se deseja salvar sem mapa
    if (!selectedLocation) {
      Alert.alert(
        'Localização ausente',
        'Nenhuma localização foi marcada no mapa. Deseja salvar o animal sem localização?',
        [
          { text: 'Voltar e marcar', style: 'cancel' },
          { text: 'Salvar sem localização', onPress: () => {
            Alert.alert(
              isEditing ? 'Confirmar Edição' : 'Confirmar Cadastro',
              `Deseja salvar ${nome}?`,
              [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Salvar', onPress: doSave },
              ]
            );
          }},
        ]
      );
      return;
    }

    Alert.alert(
      isEditing ? 'Confirmar Edição' : 'Confirmar Cadastro',
      `Deseja salvar ${nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Salvar', onPress: doSave },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} nestedScrollEnabled>
      <View style={styles.content}>
        <Text style={styles.title}>{isEditing ? '✏️ Editar Animal' : '🐾 Novo Animal'}</Text>

        {/* Foto */}
        <TouchableOpacity style={styles.photoContainer} onPress={handlePickImage}>
          {fotoUrl ? (
            <Image source={{ uri: fotoUrl }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera" size={40} color={theme.colors.textLight} />
              <Text style={styles.photoText}>Toque para adicionar foto</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Nome */}
        <Text style={styles.label}>Nome *</Text>
        <TextInput style={styles.input} placeholder="Ex: Rex, Mimi..." placeholderTextColor={theme.colors.textLight} value={nome} onChangeText={setNome} />

        {/* Espécie */}
        <Text style={styles.label}>Espécie *</Text>
        <View style={styles.speciesRow}>
          {['Cachorro', 'Gato', 'Outro'].map((e) => (
            <TouchableOpacity key={e} style={[styles.speciesBtn, especie === e && styles.speciesBtnActive]} onPress={() => setEspecie(e)}>
              <Text style={[styles.speciesTxt, especie === e && styles.speciesTxtActive]}>
                {e === 'Cachorro' ? '🐶' : e === 'Gato' ? '🐱' : '🐾'} {e}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Descrição */}
        <Text style={styles.label}>Descrição</Text>
        <TextInput style={[styles.input, styles.textArea]} placeholder="Descreva o animal..." placeholderTextColor={theme.colors.textLight} value={descricao} onChangeText={setDescricao} multiline numberOfLines={4} textAlignVertical="top" />

        {/* Data */}
        <Text style={styles.label}>Data de Avistamento</Text>
        <TextInput style={styles.input} placeholder="AAAA-MM-DD" placeholderTextColor={theme.colors.textLight} value={dataAvistamento} onChangeText={setDataAvistamento} />

        {/* Idade */}
        <Text style={styles.label}>Idade Aproximada (anos)</Text>
        <TextInput style={styles.input} placeholder="Ex: 3" placeholderTextColor={theme.colors.textLight} value={idadeAproximada} onChangeText={setIdadeAproximada} keyboardType="numeric" />

        {/* Status do animal — seletor com 4 opções */}
        <Text style={styles.label}>Status do Animal</Text>
        <View style={styles.speciesRow}>
          {[
            { key: 'disponivel', label: '🟢 Disponível' },
            { key: 'adotado', label: '🔵 Adotado' },
            { key: 'resgatado', label: '🟠 Resgatado' },
            { key: 'tutor_encontrado', label: '🟣 Tutor Enc.' },
          ].map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.speciesBtn, status === opt.key && styles.speciesBtnActive]}
              onPress={() => setStatus(opt.key)}
            >
              <Text style={[styles.speciesTxt, status === opt.key && styles.speciesTxtActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Localização */}
        <Text style={styles.sectionTitle}>📍 Localização</Text>
        <Text style={styles.locationHelp}>
          Toque no mapa para marcar onde o animal foi encontrado. Você também pode arrastar o pin para ajustar.
        </Text>

        <View style={styles.locationMapContainer}>
          <MapView
            ref={mapRef}
            style={styles.locationMap}
            initialRegion={selectedLocation ? {
              ...selectedLocation,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            } : DEFAULT_REGION}
            onPress={handleSelectLocation}
            showsUserLocation
            showsMyLocationButton={false}
          >
            {selectedLocation && (
              <Marker
                coordinate={selectedLocation}
                draggable
                pinColor={theme.colors.accent}
                title="Local do animal"
                onDragEnd={handleSelectLocation}
              />
            )}
          </MapView>
          {!selectedLocation && (
            <View style={styles.mapHint} pointerEvents="none">
              <Ionicons name="location" size={28} color={theme.colors.accent} />
              <Text style={styles.mapHintText}>Toque para colocar o pin</Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.locBtn} onPress={handleGetLocation} disabled={loadingLocation}>
          {loadingLocation ? <ActivityIndicator color={theme.colors.white} /> : (
            <><Ionicons name="navigate" size={20} color={theme.colors.white} /><Text style={styles.locBtnText}>Usar Localização Atual</Text></>
          )}
        </TouchableOpacity>

        <View style={[styles.locationStatus, selectedLocation && styles.locationStatusSelected]}>
          <Ionicons
            name={selectedLocation ? 'checkmark-circle' : 'alert-circle-outline'}
            size={18}
            color={selectedLocation ? theme.colors.success : theme.colors.textSecondary}
          />
          <Text style={[styles.locationStatusText, selectedLocation && styles.locationStatusTextSelected]}>
            {selectedLocation ? 'Localização marcada no mapa' : 'Nenhuma localização marcada'}
          </Text>
        </View>

        {/* Botão Salvar */}
        <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.7 }]} onPress={handleSave} disabled={loading} activeOpacity={0.85}>
          {loading ? <ActivityIndicator color={theme.colors.white} /> : <Text style={styles.saveBtnText}>{isEditing ? 'Salvar Alterações' : 'Cadastrar Animal'}</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl + 20 },
  title: {
    fontSize: theme.fontSize.xl + 2,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.sm,
    letterSpacing: 0.3,
  },
  // Foto
  photoContainer: {
    width: '100%',
    height: 210,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    marginBottom: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light,
  },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.inputBg,
  },
  photoText: { marginTop: theme.spacing.sm, color: theme.colors.textLight, fontSize: theme.fontSize.sm, fontWeight: '500' },
  // Inputs
  label: {
    fontSize: theme.fontSize.sm,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  input: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 13,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  textArea: { minHeight: 100, paddingTop: 13, textAlignVertical: 'top' },
  // Species / Status buttons
  speciesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginBottom: theme.spacing.md },
  speciesBtn: {
    flexGrow: 1,
    flexBasis: '45%',
    paddingVertical: 11,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.white,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    alignItems: 'center',
    ...theme.shadow.light,
  },
  speciesBtnActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  speciesTxt: { fontSize: theme.fontSize.sm, color: theme.colors.textSecondary, fontWeight: '500' },
  speciesTxtActive: { color: theme.colors.primaryDark, fontWeight: '700' },
  // Location
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  locationHelp: { fontSize: theme.fontSize.sm, color: theme.colors.textSecondary, lineHeight: 20, marginBottom: theme.spacing.md },
  locationMapContainer: {
    height: 280,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
    ...theme.shadow.medium,
  },
  locationMap: { width: '100%', height: '100%' },
  mapHint: {
    position: 'absolute',
    left: theme.spacing.md,
    right: theme.spacing.md,
    bottom: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.95)',
    ...theme.shadow.light,
  },
  mapHintText: { color: theme.colors.text, fontSize: theme.fontSize.sm, fontWeight: '700' },
  locBtn: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primaryDark,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    ...theme.shadow.light,
  },
  locBtnText: { color: theme.colors.white, fontSize: theme.fontSize.md, fontWeight: '600' },
  locationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
  },
  locationStatusSelected: { backgroundColor: theme.colors.available + '12' },
  locationStatusText: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm },
  locationStatusTextSelected: { color: theme.colors.available, fontWeight: '700' },
  // Save button
  saveBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    ...theme.shadow.medium,
  },
  saveBtnText: { color: theme.colors.white, fontSize: theme.fontSize.lg, fontWeight: '800', letterSpacing: 0.5 },
});
