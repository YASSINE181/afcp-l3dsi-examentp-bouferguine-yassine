import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export const hapticFeedback = {
  /**
   * Retour haptique court pour un scan réussi ou un mouvement accepté.
   */
  async triggerSuccess() {
    try {
      if (Platform.OS !== 'web') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (e) {
      // Les simulateurs sans moteur haptique ou le web peuvent lever une exception
    }
  },

  /**
   * Retour haptique distinct (erreur/avertissement) pour un mouvement refusé.
   */
  async triggerRefused() {
    try {
      if (Platform.OS !== 'web') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (e) {
      // Fail-safe
    }
  },
};
