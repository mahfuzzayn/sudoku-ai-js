import React, { useEffect, useRef } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useGame } from '../context/GameContext';
import { COLORS } from '../utils/constants';

export default function WinModal() {
  const { showWinModal, closeWinModal, timerSeconds, difficulty, points, formatTime, newGame } = useGame();
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (showWinModal) {
      scaleAnim.setValue(0);
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }).start();
    }
  }, [showWinModal]);

  const handlePlayAgain = () => {
    closeWinModal();
    newGame();
  };

  return (
    <Modal visible={showWinModal} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <Animated.View style={[styles.box, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.emoji}>🎉</Text>
          <Text style={styles.title}>Puzzle Solved!</Text>
          <Text style={styles.stat}>⏱ {formatTime(timerSeconds)}</Text>
          <Text style={styles.stat}>
            Difficulty: {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
          </Text>
          <Text style={[styles.stat, styles.points]}>⭐ Points: {points}</Text>
          <TouchableOpacity style={styles.playBtn} onPress={handlePlayAgain} activeOpacity={0.7}>
            <Text style={styles.playBtnText} allowFontScaling={false}>Play Again</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  box: {
    backgroundColor: COLORS.bg,
    borderWidth: 4,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 8, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 16,
    padding: 32,
    maxWidth: 420,
    width: '100%',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 8,
    color: COLORS.black,
  },
  stat: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
    color: COLORS.black,
    includeFontPadding: false,
  },
  points: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 20,
    marginTop: 4,
  },
  playBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderWidth: 3,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  playBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
    includeFontPadding: false,
  },
});
