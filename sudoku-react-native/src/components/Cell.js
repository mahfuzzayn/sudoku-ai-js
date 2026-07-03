import React, { useRef, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import { useGame } from '../context/GameContext';
import { COLORS } from '../utils/constants';

export default function Cell({ row, col, size }) {
  const {
    board, given, history,
    selectedRow, selectedCol,
    solution, wrongCell,
    selectCell,
  } = useGame();

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const prevWrongRef = useRef(null);

  const isWrong = wrongCell && wrongCell.row === row && wrongCell.col === col;

  useEffect(() => {
    if (isWrong && prevWrongRef.current !== `${row},${col}`) {
      prevWrongRef.current = `${row},${col}`;
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 4, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -4, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 3, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -3, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }
    if (!isWrong && prevWrongRef.current === `${row},${col}`) {
      prevWrongRef.current = null;
    }
  }, [isWrong, row, col]);

  const val = board[row][col];
  const isGiven = given[row][col];
  const isSelected = selectedRow === row && selectedCol === col;

  const sameRow = selectedRow >= 0 && row === selectedRow;
  const sameCol = selectedCol >= 0 && col === selectedCol;
  const sameBox =
    selectedRow >= 0 &&
    Math.floor(row / 3) === Math.floor(selectedRow / 3) &&
    Math.floor(col / 3) === Math.floor(selectedCol / 3);

  const isHighlighted = (sameRow || sameCol || sameBox) && !isSelected;

  const selNum = selectedRow >= 0 && selectedCol >= 0 ? board[selectedRow][selectedCol] : 0;
  const isSameNumber = selNum !== 0 && val === selNum && !isSelected;

  const isHinted = history.some((h) => h.r === row && h.c === col && h.hinted);

  // Box borders: thick borders at 3x3 boundaries
  const borderRight = col === 2 || col === 5 ? 3 : 1;
  const borderLeft = col === 3 || col === 6 ? 3 : 0.5;
  const borderBottom = row === 2 || row === 5 ? 3 : 1;
  const borderTop = row === 3 || row === 6 ? 3 : 0.5;

  let bgColor = COLORS.white;
  if (isWrong) bgColor = COLORS.lightRed;
  else if (isSelected) bgColor = COLORS.lightBlue;
  else if (isSameNumber) bgColor = COLORS.lightBlue;
  else if (isHighlighted) bgColor = COLORS.lighterBlue;

  let textColor = COLORS.black;
  if (isGiven) textColor = '#1a1a1a';
  else if (isHinted) textColor = COLORS.green;
  else if (!isGiven) textColor = COLORS.blue;
  if (isWrong) textColor = COLORS.red;

  const cellSize = size / 9;

  return (
    <Animated.View
      style={[
        styles.cell,
        {
          width: cellSize,
          height: cellSize,
          borderRightWidth: borderRight,
          borderBottomWidth: borderBottom,
          borderLeftWidth: Math.max(0.5, borderLeft),
          borderTopWidth: Math.max(0.5, borderTop),
          backgroundColor: bgColor,
          transform: [{ translateX: shakeAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.touch}
        onPress={() => selectCell(row, col)}
        activeOpacity={0.7}
      >
        <Text
          style={[styles.cellText, { color: textColor, fontSize: cellSize * 0.55 }]}
          allowFontScaling={false}
        >
          {val !== 0 ? val : ''}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cell: {
    borderColor: COLORS.lightGray,
    overflow: 'hidden',
  },
  touch: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontWeight: '800',
    includeFontPadding: false,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
});
