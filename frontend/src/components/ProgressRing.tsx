import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors, fontSizes } from '../theme/tokens';
import { useAppTheme } from '../theme/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface ProgressRingProps {
  progress: number; // 0 đến 100
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showText?: boolean;
  centerText?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 90,
  strokeWidth = 9,
  color = colors.primary,
  backgroundColor,
  showText = true,
  centerText,
}) => {
  const { themeColors } = useAppTheme();
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const animatedProgress = useSharedValue(clampedProgress);

  useEffect(() => {
    animatedProgress.value = withTiming(clampedProgress, {
      duration: 550,
      easing: Easing.out(Easing.cubic),
    });
  }, [clampedProgress, animatedProgress]);

  const animatedProps = useAnimatedProps(() => {
    const offset = circumference - (circumference * animatedProgress.value) / 100;
    return {
      strokeDashoffset: offset,
    };
  });

  const ringBg = backgroundColor ?? themeColors.borderLight;
  const staticOffset = circumference - (circumference * clampedProgress) / 100;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Vòng nền */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringBg}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Vòng tiến độ: Web dùng Circle trực tiếp siêu nhẹ, Mobile dùng AnimatedCircle mượt */}
        {Platform.OS === 'web' ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={clampedProgress === 100 ? colors.success : color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={staticOffset}
            strokeLinecap="round"
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : (
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={clampedProgress === 100 ? colors.success : color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            animatedProps={animatedProps}
            strokeLinecap="round"
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>

      {showText && (
        <View style={styles.textContainer}>
          <Text
            style={[
              styles.percentText,
              {
                color:
                  clampedProgress === 100 ? colors.success : themeColors.textPrimary,
              },
            ]}
          >
            {centerText !== undefined ? centerText : `${Math.round(clampedProgress)}%`}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  textContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentText: {
    fontSize: fontSizes.subhead,
    fontWeight: '700',
  },
});

export default ProgressRing;
