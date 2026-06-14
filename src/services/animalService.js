// ============================================
// PetMap - Servico de Animais (animalService.js)
// Persistencia local para funcionar diretamente no Expo Go
// ============================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import seedData from '../../db.json';

const STORAGE_KEY = '@petmap:animals';

const cloneSeedAnimals = () => seedData.animals.map((animal) => ({ ...animal }));

// Normaliza um animal garantindo que o campo 'status' exista.
// Converte dados antigos que usavam o boolean 'adotado' para o novo campo string 'status'.
// Valores possíveis: 'disponivel', 'adotado', 'resgatado', 'tutor_encontrado'
const normalizeAnimal = (animal) => {
  if (animal.status) return animal;
  // Migração: se o animal só tem o campo boolean 'adotado', converte
  return {
    ...animal,
    status: animal.adotado ? 'adotado' : 'disponivel',
  };
};

const readAnimals = async () => {
  const storedAnimals = await AsyncStorage.getItem(STORAGE_KEY);

  if (storedAnimals !== null) {
    const animals = JSON.parse(storedAnimals);
    // Normaliza cada animal para garantir que tenha o campo 'status'
    return Array.isArray(animals) ? animals.map(normalizeAnimal) : [];
  }

  const initialAnimals = cloneSeedAnimals();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initialAnimals));
  return initialAnimals;
};

const writeAnimals = async (animals) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(animals));
};

const idsMatch = (firstId, secondId) => String(firstId) === String(secondId);

// Busca todos os animais cadastrados.
export const getAnimals = async () => readAnimals();

// Busca um animal especifico pelo ID.
export const getAnimalById = async (id) => {
  const animals = await readAnimals();
  return animals.find((animal) => idsMatch(animal.id, id)) ?? null;
};

// Cadastra um novo animal.
export const createAnimal = async (animal) => {
  const animals = await readAnimals();
  const numericIds = animals
    .map((item) => Number(item.id))
    .filter(Number.isFinite);
  const nextId = numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1;
  const newAnimal = { ...animal, id: nextId };

  await writeAnimals([...animals, newAnimal]);
  return newAnimal;
};

// Atualiza os dados de um animal existente.
export const updateAnimal = async (id, animal) => {
  const animals = await readAnimals();
  const animalIndex = animals.findIndex((item) => idsMatch(item.id, id));

  if (animalIndex === -1) {
    throw new Error('Animal nao encontrado');
  }

  const updatedAnimal = {
    ...animals[animalIndex],
    ...animal,
    id: animals[animalIndex].id,
  };
  const updatedAnimals = [...animals];
  updatedAnimals[animalIndex] = updatedAnimal;

  await writeAnimals(updatedAnimals);
  return updatedAnimal;
};

// Remove um animal do sistema.
export const deleteAnimal = async (id) => {
  const animals = await readAnimals();
  const updatedAnimals = animals.filter((animal) => !idsMatch(animal.id, id));

  if (updatedAnimals.length === animals.length) {
    throw new Error('Animal nao encontrado');
  }

  await writeAnimals(updatedAnimals);
  return true;
};
