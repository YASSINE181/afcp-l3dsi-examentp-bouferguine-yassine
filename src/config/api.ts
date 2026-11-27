import { Platform } from 'react-native';

// Par défaut :
// - Android émulateur : 10.0.2.2:3000
// - iOS simulateur / Web : localhost:3000
// - Téléphone physique sur Wi-Fi : remplacer par l'IP de votre machine (ex: 172.20.10.2:3000)
export const DEFAULT_API_URL = Platform.select({
  android: 'http://10.0.2.2:3000',
  ios: 'http://localhost:3000',
  web: 'http://localhost:3000',
  default: 'http://localhost:3000',
});

// Timeout pour les requêtes réseau (en ms)
export const API_TIMEOUT_MS = 5000;
