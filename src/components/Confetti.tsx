import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View, Easing } from 'react-native';
import { habitColors } from '../theme/tokens';

interface Props {
  /** Wenn true, fällt einmalig Konfetti. */
  active: boolean;
  /** Anzahl Konfetti-Teilchen. */
  count?: number;
}

const { width: SCREEN_W } = Dimensions.get('window');

/**
 * Leichtes Konfetti ohne externe Lib: jedes Teilchen fällt von oben,
 * dreht sich und blendet am Ende aus. Wird bei `active` einmal abgespielt.
 */
export function Confetti({ active, count = 28 }: Props) {
  // Für jedes Teilchen einen Fortschrittswert (0 → 1).
  const progresses = useRef(
    Array.from({ length: count }, () => new Animated.Value(0)),
  ).current;

  // Zufällige, aber stabile Eigenschaften pro Teilchen.
  const particles = useRef(
    Array.from({ length: count }, (_, i) => ({
      startX: Math.random() * SCREEN_W,
      drift: (Math.random() - 0.5) * 120, // seitliche Bewegung
      color: habitColors[i % habitColors.length],
      size: 6 + Math.random() * 8,
      delay: Math.random() * 250,
      rotateTo: (Math.random() - 0.5) * 8, // Umdrehungen
    })),
  ).current;

  useEffect(() => {
    if (!active) return;
    const anims = progresses.map((p, i) => {
      p.setValue(0);
      return Animated.timing(p, {
        toValue: 1,
        duration: 1400 + Math.random() * 600,
        delay: particles[i].delay,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      });
    });
    Animated.parallel(anims).start();
  }, [active]);

  if (!active) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {progresses.map((p, i) => {
        const cfg = particles[i];
        const translateY = p.interpolate({
          inputRange: [0, 1],
          outputRange: [-40, 700],
        });
        const translateX = p.interpolate({
          inputRange: [0, 1],
          outputRange: [0, cfg.drift],
        });
        const rotate = p.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${cfg.rotateTo * 360}deg`],
        });
        const opacity = p.interpolate({
          inputRange: [0, 0.7, 1],
          outputRange: [1, 1, 0],
        });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: cfg.startX,
              top: 0,
              width: cfg.size,
              height: cfg.size * 0.6,
              backgroundColor: cfg.color,
              borderRadius: 2,
              opacity,
              transform: [{ translateY }, { translateX }, { rotate }],
            }}
          />
        );
      })}
    </View>
  );
}
