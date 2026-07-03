import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { COLORS } from '../utils/constants';

export default function Numpad() {
  const { enterNumber, doErase, getNumberCounts, isGameOver, isWon } = useGame();
  const counts = getNumberCounts();

  const handlePress = (num) => {
    if (isGameOver || isWon) return;
    enterNumber(num);
  };

  const handleErase = () => {
    if (isGameOver || isWon) return;
    doErase();
  };

  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <View style={styles.grid}>
      {nums.map((n) => {
        const completed = counts[n] && counts[n] >= 9;
        return (
          <TouchableOpacity
            key={n}
            style={[styles.btn, completed && styles.completed]}
            onPress={() => handlePress(n)}
            activeOpacity={0.6}
          >
            <Text style={[styles.btnText, completed && styles.completedText]} allowFontScaling={false}>
              {n}
            </Text>
          </TouchableOpacity>
        );
      })}
      <TouchableOpacity
        style={[styles.btn, styles.eraseBtn]}
        onPress={handleErase}
        activeOpacity={0.6}
      >
        <Text style={styles.eraseText} allowFontScaling={false}>⌫</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    width: '100%',
    maxWidth: 500,
  },
  btn: {
    width: '18%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
    marginBottom: 0,
  },
  completed: {
    opacity: 0.3,
  },
  btnText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.black,
    includeFontPadding: false,
  },
  completedText: {
    color: COLORS.black,
  },
  eraseBtn: {
    backgroundColor: COLORS.accent,
  },
  eraseText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.black,
    includeFontPadding: false,
  },
});
