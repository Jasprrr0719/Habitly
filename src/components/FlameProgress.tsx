import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { colors, typography } from '../theme/tokens';

interface Props {
  /** 0..1 */
  progress: number;
  done: number;
  total: number;
  size?: number;
}

// Dein freigestelltes Flammen-Bild (transparenter Hintergrund).
const FLAME_IMG = require('../assets/flame.png');

// Seitenverhältnis des Bildes (496 x 503 ≈ quadratisch).
const ASPECT = 503 / 496;

/** Füllfarbe je nach Fortschritt: grau → gelb → orange → rot. */
function tintColor(p: number): string {
  if (p >= 1) return '#FF2D1F';
  if (p >= 0.75) return '#FF5E2A';
  if (p >= 0.5) return '#FF7A1F';
  if (p >= 0.25) return '#FF9A2E';
  if (p > 0) return '#FFC033';
  return '#3A3A3C'; // nichts erledigt: grau
}

/**
 * Flammen-Fortschritt auf Basis deines Bildes.
 * Grau im Grundzustand, füllt sich von unten nach oben einfarbig
 * (gelb → orange → rot) mit jedem erledigten Habit.
 */
export function FlameProgress({ progress, done, total, size = 60 }: Props) {
  const clamped = Math.max(0, Math.min(1, progress));
  const tint = tintColor(clamped);
  const w = size;
  const h = size * ASPECT;

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: w, height: h }}>
        {/* Graue Grundflamme (immer sichtbar) */}
        <Image
          source={FLAME_IMG}
          style={{ width: w, height: h, tintColor: '#3A3A3C', position: 'absolute' }}
          resizeMode="contain"
        />
        {/* Farbige Flamme, von unten nach oben aufgedeckt */}
        {clamped > 0 && (
          <View
            style={[
              styles.fillClip,
              { height: h * clamped },
            ]}
          >
            <Image
              source={FLAME_IMG}
              style={{ width: w, height: h, tintColor: tint, position: 'absolute', bottom: 0 }}
              resizeMode="contain"
            />
          </View>
        )}
      </View>
      <Text style={styles.fraction}>
        {done}/{total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fillClip: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  fraction: {
    ...typography.body,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
  },
});
