import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { useGame } from '../context/GameContext';
import { COLORS } from '../utils/constants';

export default function CheerToast() {
  const { cheerToast, clearCheer } = useGame();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  useEffect(() => {
    if (cheerToast) {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 100,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          clearCheer();
        });
      }, 2000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [cheerToast]);

  if (!cheerToast) return null;

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
      pointerEvents="none"
    >
      <Text style={styles.title} allowFontScaling={false}>{cheerToast.title}</Text>
      {cheerToast.sub ? (
        <Text style={styles.sub} allowFontScaling={false}>{cheerToast.sub}</Text>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    top: '40%',
    left: 20,
    right: 20,
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderWidth: 4,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 12,
    paddingVertical: 20,
    paddingHorizontal: 36,
    zIndex: 200,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.black,
    textAlign: 'center',
    includeFontPadding: false,
  },
  sub: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
    opacity: 0.8,
    color: COLORS.black,
    textAlign: 'center',
    includeFontPadding: false,
  },
});
