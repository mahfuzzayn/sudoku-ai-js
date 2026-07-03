import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { COLORS } from '../utils/constants';

export default function ActionButtons() {
  const { doHint, doUndo, newGame, hintsRemaining, isGameOver, isWon } = useGame();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.btn, styles.hintBtn]}
        onPress={doHint}
        activeOpacity={0.7}
      >
        <Text style={styles.btnText} allowFontScaling={false}>💡 Hint ({hintsRemaining})</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, styles.undoBtn]}
        onPress={doUndo}
        activeOpacity={0.7}
      >
        <Text style={styles.btnText} allowFontScaling={false}>↩ Undo</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, styles.newBtn]}
        onPress={() => newGame()}
        activeOpacity={0.7}
      >
        <Text style={[styles.btnText, styles.newBtnText]} allowFontScaling={false}>✦ New Game</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 500,
    gap: 8,
  },
  btn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 3,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
    flex: 1,
    alignItems: 'center',
  },
  hintBtn: {
    backgroundColor: COLORS.accent,
  },
  undoBtn: {
    backgroundColor: COLORS.white,
  },
  newBtn: {
    backgroundColor: COLORS.primary,
  },
  btnText: {
    fontWeight: '700',
    fontSize: 12,
    color: COLORS.black,
    includeFontPadding: false,
  },
  newBtnText: {
    color: COLORS.white,
  },
});
