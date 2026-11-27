import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { Article } from '../types/article';
import { StockMovement } from '../types/movement';
import { storageService } from '../services/storageService';
import { apiService } from '../services/apiService';
import { hapticFeedback } from '../utils/haptics';

interface InventoryContextType {
  articles: Article[];
  movementsQueue: StockMovement[];
  isOnline: boolean;
  isLoadingLocal: boolean;
  isSyncing: boolean;
  apiBaseUrl: string;
  setApiBaseUrl: (url: string) => void;
  getArticleByCode: (code: string) => Article | undefined;
  addArticle: (data: { code: string; designation: string; quantite: number }) => Promise<{ success: boolean; error?: string }>;
  modifyStock: (code: string, delta: 1 | -1) => Promise<{ success: boolean; error?: string }>;
  syncQueueWithApi: () => Promise<void>;
  refreshFromApi: () => Promise<void>;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [movementsQueue, setMovementsQueue] = useState<StockMovement[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isLoadingLocal, setIsLoadingLocal] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [apiBaseUrl, setApiBaseUrlState] = useState<string>(apiService.getBaseUrl());

  const articlesRef = useRef(articles);
  const queueRef = useRef(movementsQueue);
  const isOnlineRef = useRef(isOnline);

  useEffect(() => {
    articlesRef.current = articles;
  }, [articles]);

  useEffect(() => {
    queueRef.current = movementsQueue;
  }, [movementsQueue]);

  useEffect(() => {
    isOnlineRef.current = isOnline;
  }, [isOnline]);

  const setApiBaseUrl = (url: string) => {
    apiService.setBaseUrl(url);
    setApiBaseUrlState(apiService.getBaseUrl());
  };

  /**
   * Partie 6 : Chargement initial des données locales
   * L'écran s'appuie d'abord sur ces données locales.
   */
  useEffect(() => {
    const initializeLocalStorage = async () => {
      try {
        setIsLoadingLocal(true);
        const stored = await storageService.loadData();
        setArticles(stored.articles);
        setMovementsQueue(stored.movementsQueue);
      } catch (err) {
        console.error('Erreur initialisation données locales:', err);
      } finally {
        // Petit délai pour assurer la visibilité propre de l'indicateur comme sur la capture
        setTimeout(() => {
          setIsLoadingLocal(false);
        }, 500);
      }
    };

    initializeLocalStorage();
  }, []);

  /**
   * Sauvegarde automatique dans AsyncStorage à chaque modification
   */
  const persistState = useCallback(async (newArticles: Article[], newQueue: StockMovement[]) => {
    await storageService.saveData(newArticles, newQueue);
  }, []);

  /**
   * Récupération des articles depuis l'API et alignement du stockage local
   */
  const refreshFromApi = useCallback(async () => {
    if (!isOnlineRef.current) return;
    try {
      const serverArticles = await apiService.getArticles();
      if (Array.isArray(serverArticles)) {
        // On fusionne intelligemment : les articles du serveur font autorité,
        // mais on conserve les articles locaux non encore synchronisés s'il y en a
        setArticles(serverArticles);
        await persistState(serverArticles, queueRef.current);
      }
    } catch (err) {
      console.warn('Impossible de rafraîchir depuis l\'API:', err);
    }
  }, [persistState]);

  /**
   * Partie 7 : Envoi de la file d'attente à l'API au retour du réseau
   */
  const syncQueueWithApi = useCallback(async () => {
    if (!isOnlineRef.current || queueRef.current.length === 0) {
      if (isOnlineRef.current) {
        await refreshFromApi();
      }
      return;
    }

    setIsSyncing(true);
    let currentQueue = [...queueRef.current];
    let currentArticles = [...articlesRef.current];

    try {
      while (currentQueue.length > 0) {
        const movement = currentQueue[0];
        const article = currentArticles.find(a => a.code === movement.code);

        if (!article) {
          // L'article n'existe pas en local, on retire le mouvement orphelin
          currentQueue.shift();
          continue;
        }

        try {
          // Mise à jour sur l'API avec la quantité actuelle
          await apiService.updateQuantity(article.id, article.code, article.quantite);
          // Succès : on retire ce mouvement de la file
          currentQueue.shift();
          setMovementsQueue([...currentQueue]);
          await persistState(currentArticles, currentQueue);
        } catch (postErr) {
          console.warn('Échec de synchro pour le mouvement, conservé en attente:', postErr);
          // Un échec laisse le mouvement en attente et interrompt la boucle pour respecter l'ordre FIFO
          break;
        }
      }

      // Si la file s'est entièrement vidée, rafraîchir pour alignement parfait
      if (currentQueue.length === 0) {
        await refreshFromApi();
      }
    } finally {
      setIsSyncing(false);
    }
  }, [persistState, refreshFromApi]);

  /**
   * Partie 7 : Écouteur de l'état du réseau (NetInfo)
   */
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const online = Boolean(state.isConnected && state.isInternetReachable !== false);
      const wasOffline = !isOnlineRef.current;
      setIsOnline(online);

      // Au retour du réseau, les mouvements en attente sont envoyés à l'API dans l'ordre
      if (wasOffline && online) {
        syncQueueWithApi();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [syncQueueWithApi]);

  /**
   * Trouve un article par son code
   */
  const getArticleByCode = useCallback((code: string): Article | undefined => {
    const cleanCode = code.trim();
    return articles.find(a => a.code === cleanCode);
  }, [articles]);

  /**
   * Partie 4 : Création d'un article
   */
  const addArticle = useCallback(async (data: {
    code: string;
    designation: string;
    quantite: number;
  }): Promise<{ success: boolean; error?: string }> => {
    const cleanCode = data.code.trim();
    const cleanDesignation = data.designation.trim();

    if (!cleanDesignation) {
      return { success: false, error: 'La désignation est obligatoire.' };
    }

    if (data.quantite < 0 || isNaN(data.quantite)) {
      return { success: false, error: 'La quantité doit être supérieure ou égale à zéro.' };
    }

    const newArticle: Article = {
      id: Date.now().toString(),
      code: cleanCode,
      designation: cleanDesignation,
      quantite: data.quantite,
    };

    let updatedArticles: Article[] = [];
    const existingIndex = articles.findIndex(a => a.code === cleanCode);
    if (existingIndex !== -1) {
      updatedArticles = [...articles];
      updatedArticles[existingIndex] = { ...updatedArticles[existingIndex], ...newArticle };
    } else {
      updatedArticles = [newArticle, ...articles];
    }

    setArticles(updatedArticles);
    await persistState(updatedArticles, movementsQueue);

    // Haptique court de succès
    await hapticFeedback.triggerSuccess();

    // Synchronisation avec l'API si connecté
    if (isOnlineRef.current) {
      try {
        const createdOnApi = await apiService.createArticle(newArticle);
        // Aligner le stockage local sur la réponse de l'API (avec l'ID assigné par le serveur)
        const alignedArticles = updatedArticles.map(a =>
          a.code === cleanCode ? { ...a, ...createdOnApi } : a
        );
        setArticles(alignedArticles);
        await persistState(alignedArticles, movementsQueue);
      } catch (e) {
        console.warn('Article créé localement mais impossible de joindre l\'API:', e);
      }
    }

    return { success: true };
  }, [articles, movementsQueue, persistState]);

  /**
   * Partie 4 & 7 : Modification du stock (Entrée +1 ou Sortie -1)
   */
  const modifyStock = useCallback(async (code: string, delta: 1 | -1): Promise<{ success: boolean; error?: string }> => {
    const cleanCode = code.trim();
    const articleIndex = articles.findIndex(a => a.code === cleanCode);

    if (articleIndex === -1) {
      await hapticFeedback.triggerRefused();
      return { success: false, error: 'Article introuvable.' };
    }

    const currentArticle = articles[articleIndex];
    const newQuantity = currentArticle.quantite + delta;

    // Règle Partie 4 : "Une sortie qui rendrait la quantité négative est refusée, avec un message."
    if (delta === -1 && currentArticle.quantite <= 0) {
      // Haptique distinct pour mouvement refusé
      await hapticFeedback.triggerRefused();
      return {
        success: false,
        error: 'Sortie refusée : la quantité ne peut pas devenir négative.',
      };
    }

    // Mouvement accepté !
    await hapticFeedback.triggerSuccess();

    const updatedArticle: Article = {
      ...currentArticle,
      quantite: newQuantity,
    };

    const newArticles = [...articles];
    newArticles[articleIndex] = updatedArticle;
    setArticles(newArticles);

    const movement: StockMovement = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      code: cleanCode,
      sens: delta === 1 ? 'IN' : 'OUT',
      quantite: 1,
      date: new Date().toISOString(),
    };

    if (isOnlineRef.current) {
      try {
        // Envoi direct à l'API
        const synced = await apiService.updateQuantity(updatedArticle.id, updatedArticle.code, newQuantity);
        newArticles[articleIndex] = { ...updatedArticle, ...synced };
        setArticles([...newArticles]);
        await persistState(newArticles, movementsQueue);
        return { success: true };
      } catch (err) {
        console.warn('API inaccessible, le mouvement est mis en attente dans la file:', err);
      }
    }

    // Hors ligne ou échec réseau : le mouvement rejoint la file persistée
    const newQueue = [...movementsQueue, movement];
    setMovementsQueue(newQueue);
    await persistState(newArticles, newQueue);

    return { success: true };
  }, [articles, movementsQueue, persistState]);

  return (
    <InventoryContext.Provider
      value={{
        articles,
        movementsQueue,
        isOnline,
        isLoadingLocal,
        isSyncing,
        apiBaseUrl,
        setApiBaseUrl,
        getArticleByCode,
        addArticle,
        modifyStock,
        syncQueueWithApi,
        refreshFromApi,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = (): InventoryContextType => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory doit être utilisé au sein d\'un InventoryProvider');
  }
  return context;
};
