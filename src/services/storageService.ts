import AsyncStorage from '@react-native-async-storage/async-storage';
import { Article } from '../types/article';
import { StockMovement } from '../types/movement';
import { LocalStorageData, STORAGE_KEY, STORAGE_VERSION } from '../types/storage';

export const storageService = {
  /**
   * Charge les données persistées locales avec gestion de version.
   */
  async loadData(): Promise<LocalStorageData> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {
          version: STORAGE_VERSION,
          articles: [],
          movementsQueue: [],
          lastUpdated: new Date().toISOString(),
        };
      }

      const parsed = JSON.parse(raw) as Partial<LocalStorageData>;

      // Vérification du numéro de version et migration si nécessaire
      if (parsed.version !== STORAGE_VERSION) {
        console.warn(`Migration de données : ancienne version ${parsed.version} vers ${STORAGE_VERSION}`);
      }

      return {
        version: STORAGE_VERSION,
        articles: Array.isArray(parsed.articles) ? parsed.articles : [],
        movementsQueue: Array.isArray(parsed.movementsQueue) ? parsed.movementsQueue : [],
        lastUpdated: parsed.lastUpdated || new Date().toISOString(),
      };
    } catch (error) {
      console.error('Erreur lors du chargement du stockage local:', error);
      return {
        version: STORAGE_VERSION,
        articles: [],
        movementsQueue: [],
        lastUpdated: new Date().toISOString(),
      };
    }
  },

  /**
   * Sauvegarde l'état complet dans AsyncStorage.
   */
  async saveData(articles: Article[], movementsQueue: StockMovement[]): Promise<void> {
    try {
      const dataToSave: LocalStorageData = {
        version: STORAGE_VERSION,
        articles,
        movementsQueue,
        lastUpdated: new Date().toISOString(),
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du stockage local:', error);
    }
  },

  /**
   * Réinitialise le stockage local (pour les tests).
   */
  async clearData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Erreur lors de la réinitialisation du stockage:', error);
    }
  },
};
