import React, { useEffect, useRef } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useGame } from '../context/GameContext';
import { COLORS } from '../utils/constants';

export default function LoseModal() {
  const { showLoseModal, closeLoseModal, newGame } = useGame();
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (showLoseModal) {
      scaleAnim.setValue(0);
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }).start();
    }
  }, [showLoseModal]);

  const handleRestart = () => {
    closeLoseModal();
    newGame();
  };

  return (
    <Modal visible={showLoseModal} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <Animated.View style={[styles.box, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.emoji}>💥</Text>
          <Text style={styles.title}>Game Over</Text>
          <Text style={styles.subtitle}>3 wrong attempts — restarting...</Text>
          <TouchableOpacity style={styles.btn} onPress={handleRestart} activeOpacity={0.7}>
            <Text style={styles.btnText} allowFontScaling={false}>New Puzzle</Text>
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
  subtitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 24,
    color: COLORS.black,
    includeFontPadding: false,
  },
  btn: {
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
  btnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
    includeFontPadding: false,
  },
});
