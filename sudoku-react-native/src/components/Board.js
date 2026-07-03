import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Cell from './Cell';
import { COLORS } from '../utils/constants';

export default function Board() {
  const [boardWidth, setBoardWidth] = useState(0);
  const { width: screenWidth } = Dimensions.get('window');
  const size = boardWidth || Math.min(screenWidth - 32, 500);

  const onLayout = useCallback((e) => {
    const { width } = e.nativeEvent.layout;
    if (width > 0) setBoardWidth(width);
  }, []);

  const cells = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      cells.push(<Cell key={`${r}-${c}`} row={r} col={c} size={size} />);
    }
  }

  return (
    <View style={[styles.card, { width: '100%', maxWidth: 500 }]}>
      <View style={[styles.grid, { width: '100%', aspectRatio: 1 }]} onLayout={onLayout}>
        {cells}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.black,
    shadowColor: COLORS.black,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 10,
    padding: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 4,
    borderColor: COLORS.black,
    backgroundColor: COLORS.black,
  },
});
