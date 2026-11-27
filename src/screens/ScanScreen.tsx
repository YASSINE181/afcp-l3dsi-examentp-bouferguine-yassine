import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useFocusEffect } from '@react-navigation/native';
import { ScanScreenProps } from '../types/navigation';
import { useAppTheme } from '../theme/theme';
import { hapticFeedback } from '../utils/haptics';
import { OfflineBanner } from '../components/OfflineBanner';

export const ScanScreen: React.FC<ScanScreenProps> = ({ navigation }) => {
  const theme = useAppTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanningLocked, setIsScanningLocked] = useState(false);
  const lastScannedCodeRef = useRef<string | null>(null);

  // Pour faciliter le test sur émulateur ou sans caméra physique
  const [manualCode, setManualCode] = useState('');

  // Réinitialiser le verrou de scan quand l'écran reprend le focus
  useFocusEffect(
    useCallback(() => {
      setIsScanningLocked(false);
      lastScannedCodeRef.current = null;
    }, [])
  );

  const handleBarcodeScanned = async (result: BarcodeScanningResult) => {
    const rawCode = result.data?.trim();
    if (!rawCode) return;

    // Éviter d'empiler plusieurs fois la même fiche si le code reste dans le champ
    if (isScanningLocked || lastScannedCodeRef.current === rawCode) {
      return;
    }

    setIsScanningLocked(true);
    lastScannedCodeRef.current = rawCode;

    // Retour haptique court lors d'un scan réussi
    await hapticFeedback.triggerSuccess();

    // Ouvrir la fiche de l'article avec le code scanné
    navigation.navigate('Fiche', { code: rawCode });
  };

  const handleManualSubmit = async () => {
    const clean = manualCode.trim();
    if (!clean) return;
    setManualCode('');
    await hapticFeedback.triggerSuccess();
    navigation.navigate('Fiche', { code: clean });
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.container, { backgroundColor: theme.background }]}>
      <OfflineBanner />

      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Scan</Text>
      </View>

      {/* État 1 : Permission non accordée */}
      {!permission?.granted ? (
        <View style={styles.permissionContainer}>
          <Text style={[styles.permissionSectionTitle, { color: theme.text }]}>
            Caméra
          </Text>
          <Text style={[styles.permissionExplanation, { color: theme.textSecondary }]}>
            La caméra sert uniquement à lire le code-barres ou le QR code de l'article, pour ouvrir sa fiche.
          </Text>

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: theme.primary }]}
            activeOpacity={0.8}
            onPress={async () => {
              if (permission && !permission.canAskAgain) {
                await Linking.openSettings();
              } else {
                const res = await requestPermission();
                if (!res.granted && !res.canAskAgain) {
                  // Gérer le cas où l'utilisateur doit ouvrir les réglages
                  await Linking.openSettings();
                }
              }
            }}
          >
            <Text style={styles.primaryButtonText}>
              {permission && !permission.canAskAgain ? 'Ouvrir les réglages' : 'Autoriser la caméra'}
            </Text>
          </TouchableOpacity>

          {/* Saisie manuelle de secours pour tests émulateur */}
          <View style={styles.simulatorFallback}>
            <Text style={[styles.simulatorTitle, { color: theme.textSecondary }]}>
              Test sans caméra (émulateur / démo) :
            </Text>
            <View style={styles.simulatorRow}>
              <TextInput
                style={[
                  styles.simulatorInput,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
                placeholder="Ex: 3017620422003"
                placeholderTextColor={theme.textMuted}
                value={manualCode}
                onChangeText={setManualCode}
                keyboardType="numeric"
              />
              <TouchableOpacity
                style={[styles.simulatorBtn, { backgroundColor: theme.primary }]}
                onPress={handleManualSubmit}
              >
                <Text style={styles.simulatorBtnText}>Ouvrir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : (
        /* État 2 : Permission accordée - Caméra active */
        <View style={styles.cameraWrapper}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: [
                'qr',
                'ean13',
                'ean8',
                'code128',
                'code39',
                'upc_a',
                'upc_e',
              ],
            }}
            onBarcodeScanned={isScanningLocked ? undefined : handleBarcodeScanned}
          />

          {/* Viseur / Overlay */}
          <View style={styles.overlay}>
            <View style={styles.aimBoxContainer}>
              <View style={styles.aimBox} />
            </View>

            <View style={styles.overlayFooter}>
              <Text style={styles.instructionText}>
                Placez le code dans le cadre. La fiche s'ouvre une seule fois tant que le même code reste visible.
              </Text>
            </View>
          </View>

          {/* Raccourci pour test rapide en démo */}
          <View style={styles.floatingInput}>
            <TextInput
              style={styles.floatingInputField}
              placeholder="Code test (ex: 3017620422003)"
              placeholderTextColor="#9ca3af"
              value={manualCode}
              onChangeText={setManualCode}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.floatingBtn} onPress={handleManualSubmit}>
              <Text style={styles.floatingBtnText}>Go</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
  permissionContainer: {
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  permissionSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  permissionExplanation: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
  },
  primaryButton: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  cameraWrapper: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#000000',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 40,
  },
  aimBoxContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  aimBox: {
    width: 260,
    height: 200,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  overlayFooter: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 8,
    marginHorizontal: 16,
    paddingTop: 12,
  },
  instructionText: {
    color: '#ffffff',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  simulatorFallback: {
    marginTop: 60,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  simulatorTitle: {
    fontSize: 13,
    marginBottom: 8,
  },
  simulatorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  simulatorInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  simulatorBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  simulatorBtnText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  floatingInput: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 8,
    padding: 6,
    gap: 6,
  },
  floatingInputField: {
    flex: 1,
    height: 38,
    backgroundColor: '#1f2937',
    color: '#ffffff',
    borderRadius: 6,
    paddingHorizontal: 10,
    fontSize: 13,
  },
  floatingBtn: {
    backgroundColor: '#166534',
    paddingHorizontal: 14,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
});
