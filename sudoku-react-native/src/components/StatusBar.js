import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { COLORS, MAX_WRONG } from '../utils/constants';

export default function StatusBar() {
  const { timerSeconds, wrongAttempts, hintsRemaining, points, formatTime } = useGame();

  return (
    <View style={styles.container}>
      <View style={styles.pill}>
        <Text style={styles.pillText} allowFontScaling={false}>⏱ {formatTime(timerSeconds)}</Text>
      </View>

      <View style={styles.wrongSection}>
        <Text style={styles.wrongLabel} allowFontScaling={false}>✕</Text>
        {Array.from({ length: MAX_WRONG }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: i < wrongAttempts ? COLORS.red : COLORS.gray },
            ]}
          />
        ))}
      </View>

      <View style={styles.pill}>
        <Text style={styles.pillText} allowFontScaling={false}>💡 {hintsRemaining}</Text>
      </View>

      <Text style={styles.points} allowFontScaling={false}>⭐ {points}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 500,
    flexWrap: 'wrap',
    gap: 4,
  },
  pill: {
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillText: {
    fontWeight: '700',
    fontSize: 13,
    includeFontPadding: false,
  },
  wrongSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  wrongLabel: {
    fontWeight: '700',
    fontSize: 13,
    includeFontPadding: false,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: COLORS.black,
  },
  points: {
    fontWeight: '800',
    fontSize: 16,
    includeFontPadding: false,
  },
});
