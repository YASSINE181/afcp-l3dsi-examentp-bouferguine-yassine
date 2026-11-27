import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInventory } from '../context/InventoryContext';
import { useAppTheme } from '../theme/theme';
import { ListeScreenProps } from '../types/navigation';
import { Article } from '../types/article';
import { OfflineBanner } from '../components/OfflineBanner';
import { LoadingScreen } from '../components/LoadingScreen';

export const ListScreen: React.FC<ListeScreenProps> = ({ navigation }) => {
  const { articles, isLoadingLocal } = useInventory();
  const theme = useAppTheme();
  const [filterText, setFilterText] = useState('');

  // Filtrage par désignation ou code en mémoire sans recharger l'application
  const filteredArticles = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      item =>
        item.designation.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
    );
  }, [articles, filterText]);

  if (isLoadingLocal) {
    return <LoadingScreen message="Lecture du stock local..." />;
  }

  const renderItem = ({ item }: { item: Article }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[
        styles.itemCard,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
      ]}
      onPress={() => navigation.navigate('Fiche', { code: item.code })}
    >
      <Text style={[styles.itemDesignation, { color: theme.text }]}>
        {item.designation}
      </Text>
      <Text style={[styles.itemSubtext, { color: theme.textSecondary }]}>
        {item.code} · qté {item.quantite}
      </Text>
    </TouchableOpacity>
  );

  const renderEmptyState = () => {
    const message =
      articles.length === 0
        ? 'Aucun article pour le moment.'
        : 'Aucun résultat pour ce filtre.';

    return (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
          {message}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.container, { backgroundColor: theme.background }]}>
      <OfflineBanner />

      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Liste</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={[
            styles.searchInput,
            {
              backgroundColor: theme.inputBg,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
          placeholder="Filtrer par désignation ou code"
          placeholderTextColor={theme.textMuted}
          value={filterText}
          onChangeText={setFilterText}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>

      <FlatList
        data={filteredArticles}
        keyExtractor={item => item.code}
        renderItem={renderItem}
        contentContainerStyle={
          filteredArticles.length === 0 ? styles.emptyListContent : styles.listContent
        }
        ListEmptyComponent={renderEmptyState}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  itemCard: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 10,
    minHeight: 64,
    justifyContent: 'center',
  },
  itemDesignation: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  itemSubtext: {
    fontSize: 13,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '500',
  },
});
