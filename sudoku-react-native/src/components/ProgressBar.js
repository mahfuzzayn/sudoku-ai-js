import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { COLORS } from '../utils/constants';

export default function ProgressBar() {
  const { getCompletionPercent } = useGame();
  const pct = getCompletionPercent();

  return (
    <View style={styles.wrap}>
      <Text style={styles.label} allowFontScaling={false}>Progress</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
      <Text style={styles.pct} allowFontScaling={false}>{pct}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
    padding: 4,
    width: '100%',
    maxWidth: 500,
  },
  label: {
    fontWeight: '700',
    fontSize: 11,
    includeFontPadding: false,
  },
  track: {
    flex: 1,
    height: 18,
    backgroundColor: COLORS.gray,
    borderWidth: 2,
    borderColor: COLORS.black,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.success,
  },
  pct: {
    fontWeight: '800',
    fontSize: 11,
    minWidth: 35,
    textAlign: 'right',
    includeFontPadding: false,
  },
});
