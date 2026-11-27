import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FicheScreenProps } from '../types/navigation';
import { useInventory } from '../context/InventoryContext';
import { useAppTheme } from '../theme/theme';
import { OfflineBanner } from '../components/OfflineBanner';
import { LoadingScreen } from '../components/LoadingScreen';

export const FicheScreen: React.FC<FicheScreenProps> = ({ route, navigation }) => {
  const theme = useAppTheme();
  const { getArticleByCode, addArticle, modifyStock, isLoadingLocal } = useInventory();

  // Code passé en paramètre
  const currentCode = route.params?.code?.trim() || '';

  // État du formulaire de création si code inconnu
  const [designation, setDesignation] = useState('');
  const [initialQuantity, setInitialQuantity] = useState('0');
  const [designationError, setDesignationError] = useState('');
  const [quantityError, setQuantityError] = useState('');

  // Message d'erreur pour sortie refusée
  const [refusalMessage, setRefusalMessage] = useState<string | null>(null);

  // Recherche de l'article dans le stock
  const article = currentCode ? getArticleByCode(currentCode) : undefined;

  // Réinitialiser les messages d'erreur si le code change
  useEffect(() => {
    setRefusalMessage(null);
    setDesignationError('');
    setQuantityError('');
    setDesignation('');
    setInitialQuantity('0');
  }, [currentCode]);

  if (isLoadingLocal) {
    return <LoadingScreen message="Lecture du stock local..." />;
  }

  // Cas où aucun code n'a encore été scanné ni sélectionné
  if (!currentCode) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={[styles.container, { backgroundColor: theme.background }]}>
        <OfflineBanner />
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Fiche</Text>
        </View>
        <View style={styles.noCodeContainer}>
          <Text style={[styles.noCodeText, { color: theme.textSecondary }]}>
            Aucun code sélectionné.
          </Text>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: theme.primary, marginTop: 16 }]}
            onPress={() => navigation.navigate('Scan')}
          >
            <Text style={styles.primaryButtonText}>Aller au scan</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Soumission de la création d'un nouvel article
  const handleCreateArticle = async () => {
    setDesignationError('');
    setQuantityError('');

    let hasError = false;

    if (!designation.trim()) {
      setDesignationError('La désignation est obligatoire.');
      hasError = true;
    }

    const qty = parseInt(initialQuantity, 10);
    if (isNaN(qty) || qty < 0) {
      setQuantityError('La quantité doit être supérieure ou égale à zéro.');
      hasError = true;
    }

    if (hasError) return;

    const res = await addArticle({
      code: currentCode,
      designation: designation.trim(),
      quantite: qty,
    });

    if (!res.success && res.error) {
      setDesignationError(res.error);
    }
  };

  // Actions Entrée / Sortie
  const handleStockAction = async (delta: 1 | -1) => {
    setRefusalMessage(null);
    const res = await modifyStock(currentCode, delta);

    if (!res.success && res.error) {
      setRefusalMessage(res.error);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.container, { backgroundColor: theme.background }]}>
      <OfflineBanner />

      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Fiche</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          {/* En-tête avec le code-barres */}
          <Text style={[styles.codeSubtitle, { color: theme.textSecondary }]}>
            Code {currentCode}
          </Text>

          {/* Si l'article existe déjà */}
          {article ? (
            <View style={styles.articleView}>
              <Text style={[styles.articleDesignation, { color: theme.text }]}>
                {article.designation}
              </Text>

              <Text style={[styles.quantityNumber, { color: theme.text }]}>
                {article.quantite}
              </Text>

              <Text style={[styles.quantityLabel, { color: theme.textSecondary }]}>
                Quantité en stock
              </Text>

              {/* Message de refus de sortie */}
              {refusalMessage ? (
                <View style={[styles.refusalAlert, { backgroundColor: theme.errorBg }]}>
                  <Text style={[styles.refusalAlertText, { color: theme.errorText }]}>
                    {refusalMessage}
                  </Text>
                </View>
              ) : null}

              {/* Bouton Entrée (+1) */}
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.primary }]}
                activeOpacity={0.8}
                onPress={() => handleStockAction(1)}
              >
                <Text style={styles.actionButtonText}>Entrée (+1)</Text>
              </TouchableOpacity>

              {/* Bouton Sortie (-1) */}
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.danger }]}
                activeOpacity={0.8}
                onPress={() => handleStockAction(-1)}
              >
                <Text style={styles.actionButtonText}>Sortie (-1)</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Si le code est inconnu -> formulaire de création */
            <View style={styles.formView}>
              <Text style={[styles.formTitle, { color: theme.text }]}>
                Nouvel article
              </Text>

              <View style={styles.fieldContainer}>
                <Text style={[styles.fieldLabel, { color: theme.text }]}>
                  Désignation
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: designationError ? theme.danger : theme.border,
                      color: theme.text,
                    },
                  ]}
                  value={designation}
                  onChangeText={text => {
                    setDesignation(text);
                    if (designationError) setDesignationError('');
                  }}
                  placeholder="Ex: Cahier A4"
                  placeholderTextColor={theme.textMuted}
                />
                {designationError ? (
                  <Text style={[styles.errorText, { color: theme.errorText }]}>
                    {designationError}
                  </Text>
                ) : null}
              </View>

              <View style={styles.fieldContainer}>
                <Text style={[styles.fieldLabel, { color: theme.text }]}>
                  Quantité initiale
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: quantityError ? theme.danger : theme.border,
                      color: theme.text,
                    },
                  ]}
                  value={initialQuantity}
                  onChangeText={text => {
                    setInitialQuantity(text);
                    if (quantityError) setQuantityError('');
                  }}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={theme.textMuted}
                />
                {quantityError ? (
                  <Text style={[styles.errorText, { color: theme.errorText }]}>
                    {quantityError}
                  </Text>
                ) : null}
              </View>

              <TouchableOpacity
                style={[styles.createButton, { backgroundColor: theme.primary }]}
                activeOpacity={0.8}
                onPress={handleCreateArticle}
              >
                <Text style={styles.createButtonText}>Créer l'article</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
  },
  codeSubtitle: {
    fontSize: 13,
    marginBottom: 10,
    fontWeight: '500',
  },
  articleView: {
    paddingTop: 6,
  },
  articleDesignation: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 8,
  },
  quantityNumber: {
    fontSize: 44,
    fontWeight: '800',
    marginBottom: 4,
  },
  quantityLabel: {
    fontSize: 13,
    marginBottom: 24,
  },
  refusalAlert: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  refusalAlertText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  actionButton: {
    height: 52,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  formView: {
    paddingTop: 4,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 18,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  errorText: {
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
  },
  createButton: {
    height: 52,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  noCodeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  noCodeText: {
    fontSize: 15,
    fontWeight: '500',
  },
  primaryButton: {
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
