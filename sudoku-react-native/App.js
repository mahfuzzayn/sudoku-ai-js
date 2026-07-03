import React, { useCallback, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, BackHandler, Platform, StatusBar } from 'react-native';
import { GameProvider, useGame } from './src/context/GameContext';
import Board from './src/components/Board';
import Numpad from './src/components/Numpad';
import StatusBarComponent from './src/components/StatusBar';
import ProgressBar from './src/components/ProgressBar';
import DifficultyControls from './src/components/DifficultyControls';
import ActionButtons from './src/components/ActionButtons';
import WinModal from './src/components/WinModal';
import LoseModal from './src/components/LoseModal';
import CheerToast from './src/components/CheerToast';
import { COLORS } from './src/utils/constants';

function GameContent() {
  const { deselectCell, enterNumber, doErase, isGameOver, isWon, wrongCell, revertWrong, clearWrongCell } = useGame();
  const wrongTimerRef = useRef(null);

  // Auto-revert wrong cells after 500ms
  useEffect(() => {
    if (wrongCell) {
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => {
        revertWrong(wrongCell.row, wrongCell.col);
        setTimeout(() => clearWrongCell(), 100);
      }, 500);
    }
    return () => {
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    };
  }, [wrongCell]);

  // Handle hardware back button
  useEffect(() => {
    const handler = () => true;
    BackHandler.addEventListener('hardwareBackPress', handler);
    return () => BackHandler.removeEventListener('hardwareBackPress', handler);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>🧩 Sudoku</Text>
        <View style={styles.headerDivider}>
          <Text style={styles.headerSep}>|</Text>
          <Text style={styles.headerBy}>by</Text>
          <Text style={styles.headerAuthor}>Mahfuz Zayn</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.gameArea}>
          <DifficultyControls />
          <StatusBarComponent />
          <ProgressBar />
          <Board />
          <Numpad />
          <ActionButtons />
          <Text style={styles.footerHint}>Tap cell · 1-9 enter · ⌫ erase</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Made with <Text style={styles.heart}>♥</Text> by{' '}
          <Text style={styles.footerLink}>Mahfuz Zayn</Text>
          {' · '}
          <Text style={styles.footerLink}>GitHub</Text>
        </Text>
      </View>

      <WinModal />
      <LoseModal />
      <CheerToast />
    </View>
  );
}

export default function App() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    backgroundColor: COLORS.black,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  headerTitle: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: -0.5,
    includeFontPadding: false,
  },
  headerDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerSep: {
    color: COLORS.white,
    opacity: 0.3,
    fontWeight: '400',
    fontSize: 16,
    includeFontPadding: false,
  },
  headerBy: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 13,
    opacity: 0.7,
    includeFontPadding: false,
  },
  headerAuthor: {
    color: COLORS.accent,
    fontWeight: '700',
    fontSize: 13,
    includeFontPadding: false,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  gameArea: {
    width: '100%',
    maxWidth: 500,
    gap: 12,
  },
  footerHint: {
    fontSize: 11,
    fontWeight: '700',
    opacity: 0.4,
    textAlign: 'center',
    marginTop: 4,
    color: COLORS.black,
    includeFontPadding: false,
  },
  footer: {
    backgroundColor: COLORS.black,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#ccc',
    fontSize: 13,
    fontWeight: '600',
    includeFontPadding: false,
  },
  heart: {
    color: COLORS.primary,
  },
  footerLink: {
    color: COLORS.accent,
    fontWeight: '700',
  },
});
