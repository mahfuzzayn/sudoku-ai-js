import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { DIFFICULTY_CONFIG } from '../utils/constants';
import { COLORS } from '../utils/constants';

export default function DifficultyControls() {
  const { difficulty, complexity, setDifficulty, modifyComplexity } = useGame();

  const diffs = ['easy', 'medium', 'hard'];

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {diffs.map((d) => (
          <TouchableOpacity
            key={d}
            style={[styles.tab, difficulty === d && styles.activeTab]}
            onPress={() => setDifficulty(d)}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.tabText, difficulty === d && styles.activeTabText]}
              allowFontScaling={false}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.complexity}>
        <Text style={styles.complexityLabel} allowFontScaling={false}>Complexity</Text>
        <TouchableOpacity
          style={styles.neoBtnSmall}
          onPress={() => modifyComplexity(-1)}
          activeOpacity={0.7}
        >
          <Text style={styles.neoBtnText} allowFontScaling={false}>−</Text>
        </TouchableOpacity>
        <View style={styles.complexityValue}>
          <Text style={styles.complexityValueText} allowFontScaling={false}>{complexity}</Text>
        </View>
        <TouchableOpacity
          style={styles.neoBtnSmall}
          onPress={() => modifyComplexity(1)}
          activeOpacity={0.7}
        >
          <Text style={styles.neoBtnText} allowFontScaling={false}>+</Text>
        </TouchableOpacity>
      </View>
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
    gap: 8,
  },
  tabs: {
    flexDirection: 'row',
    gap: 4,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  activeTab: {
    backgroundColor: COLORS.black,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  tabText: {
    fontWeight: '700',
    fontSize: 12,
    color: COLORS.black,
    includeFontPadding: false,
  },
  activeTabText: {
    color: COLORS.white,
  },
  complexity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  complexityLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  neoBtnSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  neoBtnText: {
    fontSize: 16,
    fontWeight: '700',
    includeFontPadding: false,
  },
  complexityValue: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    minWidth: 50,
    alignItems: 'center',
  },
  complexityValueText: {
    fontSize: 13,
    fontWeight: '700',
    includeFontPadding: false,
  },
});
