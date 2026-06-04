import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { colors } from '../theme/tokens';

/**
 * Stellt die App im Web in einem zentrierten iPhone-Rahmen dar.
 * Auf echten Geräten (iOS/Android) wird der Rahmen NICHT angewendet —
 * dort läuft die App ganz normal im Vollbild.
 *
 * Maße orientieren sich an einem iPhone 14 Pro (393 × 852 Punkte).
 */
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  // Auf nativem Gerät: einfach durchreichen.
  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  return (
    <View style={styles.backdrop}>
      <View style={styles.phone}>
        {/* Notch / Dynamic Island */}
        <View style={styles.notch} />
        <View style={styles.screen}>{children}</View>
      </View>
    </View>
  );
}

const PHONE_WIDTH = 393;
const PHONE_HEIGHT = 852;

const styles = StyleSheet.create({
  // Grauer Hintergrund hinter dem "Handy"
  backdrop: {
    flex: 1,
    backgroundColor: '#1c1c1e',
    alignItems: 'center',
    justifyContent: 'center',
    // @ts-ignore — Web-spezifisch, damit die ganze Fensterhöhe genutzt wird
    minHeight: '100vh',
    padding: 24,
  },
  // Das "Handy": dunkler Rahmen mit abgerundeten Ecken
  phone: {
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    maxHeight: '95%',
    backgroundColor: colors.bg,
    borderRadius: 48,
    borderWidth: 10,
    borderColor: '#000',
    overflow: 'hidden',
    // weicher Schatten drumherum
    // @ts-ignore — Web-CSS
    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
    position: 'relative',
  },
  // Dynamic Island oben mittig
  notch: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    width: 110,
    height: 30,
    backgroundColor: '#000',
    borderRadius: 20,
    zIndex: 10,
  },
  // Eigentlicher App-Bereich
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: 38,
    overflow: 'hidden',
  },
});
