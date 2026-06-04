import React from 'react';
import { View, Text, StyleSheet, Image, Platform } from 'react-native';
import { colors, typography } from '../theme/tokens';

interface Props {
  /** 0..1 */
  progress: number;
  done: number;
  total: number;
  size?: number;
}

// Dein Flammen-Bild. Lege flame.png in src/assets ab (siehe Hinweis im Chat).
// require() lädt es zur Buildzeit.
const FLAME_IMG = require('../assets/flame.png');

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
 *
 * Technik: Zwei übereinander gelegte Versionen desselben Flammen-Bildes.
 *  - unten: graue Version (Grundzustand, immer sichtbar)
 *  - darüber: farbige Version, deren sichtbare HÖHE dem Fortschritt folgt
 *    (von unten nach oben aufgedeckt).
 * So bleibt die exakte Form deines Bildes erhalten.
 */
export function FlameProgress({ progress, done, total, size = 72 }: Props) {
  const clamped = Math.max(0, Math.min(1, progress));
  const tint = tintColor(clamped);
  const h = size * 1.2; // Flamme etwas höher als breit

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: h }}>
        {/* Graue Grundflamme */}
        <Image
          source={FLAME_IMG}
          style={[styles.flame, { width: size, height: h, tintColor: '#3A3A3C' }]}
          resizeMode="contain"
        />
        {/* Farbige Flamme, von unten nach oben aufgedeckt */}
        {clamped > 0 && (
          <View
            style={[
              styles.fillClip,
              { height: h * clamped }, // nur unterer Teil sichtbar
            ]}
          >
            <Image
              source={FLAME_IMG}
              style={[
                styles.flameBottom,
                { width: size, height: h, tintColor: tint },
              ]}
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
  flame: { position: 'absolute', top: 0, left: 0 },
  // Container, der nur den unteren Teil zeigt (overflow hidden, am Boden verankert)
  fillClip: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  // Das farbige Bild sitzt am unteren Rand des Clips, sodass beim "Aufdecken"
  // der untere Teil der Flamme zuerst erscheint.
  flameBottom: { position: 'absolute', bottom: 0, left: 0 },
  fraction: {
    ...typography.body,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
});
