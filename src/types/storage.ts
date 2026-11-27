import { Article } from './article';
import { StockMovement } from './movement';

export const STORAGE_VERSION = 1;
export const STORAGE_KEY = '@inventaire_app_data_v1';

export interface LocalStorageData {
  version: number;
  articles: Article[];
  movementsQueue: StockMovement[];
  lastUpdated: string;
}
