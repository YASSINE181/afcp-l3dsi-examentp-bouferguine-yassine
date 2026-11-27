import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useInventory } from '../context/InventoryContext';
import { useAppTheme } from '../theme/theme';

export const OfflineBanner: React.FC = () => {
  const { isOnline, movementsQueue } = useInventory();
  const theme = useAppTheme();

  if (isOnline) {
    return null;
  }

  const queueCount = movementsQueue.length;
  const message = queueCount > 0
    ? `Hors ligne. Les mouvements restent dans la file (${queueCount}).`
    : 'Hors ligne. Les mouvements restent dans la file (0).';

  return (
    <View style={[styles.container, { backgroundColor: theme.bannerBg, borderBottomColor: theme.bannerBorder }]}>
      <Text style={[styles.text, { color: theme.bannerText }]}>
        {message}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    width: '100%',
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
});
