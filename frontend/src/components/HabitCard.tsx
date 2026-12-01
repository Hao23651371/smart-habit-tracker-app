import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import ReanimatedSwipeable, {
  SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { colors, radii, fontSizes, shadows } from '../theme/tokens';
import { useAppTheme } from '../theme/ThemeContext';
import { Habit } from '../types';

export interface HabitCardProps {
  habit: Habit;
  variant?: 'today' | 'list';
  isDone?: boolean;
  streak?: number;
  weekProgress?: boolean[]; // 7 ngày trong tuần
  currentCount?: number;
  onPress?: () => void;
  onToggleCheck?: () => void;
  onIncrementCount?: () => void;
  onStartTimer?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const HabitCard: React.FC<HabitCardProps> = React.memo(({
  habit,
  variant = 'today',
  isDone = false,
  streak = 0,
  weekProgress = [true, true, true, false, true, true, false],
  currentCount = 0,
  onPress,
  onToggleCheck,
  onIncrementCount,
  onStartTimer,
  onEdit,
  onDelete,
}) => {
  const { themeColors, isDark } = useAppTheme();
  const swipeableRef = useRef<SwipeableMethods>(null);
  const checkScale = useSharedValue(1);
  const prevDoneRef = useRef(isDone);
  const isTodayVariant = variant === 'today';

  const isCountHabit =
    isTodayVariant && habit.goalType === 'count' && (habit.targetValue ?? 1) > 1;
  const isDurationHabit =
    isTodayVariant && habit.goalType === 'duration' && !isDone && Boolean(onStartTimer);

  useEffect(() => {
    // Chỉ chạy hiệu ứng nảy khi chuyển từ chưa xong -> đã xong, tránh chạy hàng loạt lúc mới mở màn hình
    if (isDone && !prevDoneRef.current) {
      checkScale.value = withSequence(
        withSpring(1.24, { damping: 10, stiffness: 260 }),
        withSpring(1, { damping: 12, stiffness: 200 })
      );
    }
    prevDoneRef.current = isDone;
  }, [isDone, checkScale]);

  const checkAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const frequencyText =
    habit.frequency === 'daily'
      ? `Mỗi ngày · ${habit.reminderTime}`
      : `T2, T4, T6 · ${habit.reminderTime}`;

  const timeSlotLabel =
    habit.timeSlot === 'morning'
      ? 'Sáng'
      : habit.timeSlot === 'noon'
      ? 'Trưa'
      : habit.timeSlot === 'afternoon'
      ? 'Chiều'
      : 'Tối';

  const renderLeftActions = () => {
    if (!onToggleCheck) return null;
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => {
          swipeableRef.current?.close();
          onToggleCheck();
        }}
        style={[
          styles.swipeActionLeft,
          { backgroundColor: isDone ? colors.warning : colors.success },
        ]}
      >
        <Feather name={isDone ? 'rotate-ccw' : 'check'} size={18} color="#FFFFFF" />
        <Text style={styles.swipeActionText}>{isDone ? 'Hoàn tác' : 'Xong'}</Text>
      </TouchableOpacity>
    );
  };

  const renderRightActions = () => {
    if (!onEdit && !onDelete) return null;
    return (
      <View style={styles.swipeActionsRight}>
        {Boolean(onEdit) && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              swipeableRef.current?.close();
              onEdit?.();
            }}
            style={[styles.swipeActionBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="edit-2" size={16} color="#FFFFFF" />
            <Text style={styles.swipeActionText}>Sửa</Text>
          </TouchableOpacity>
        )}
        {Boolean(onDelete) && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              swipeableRef.current?.close();
              onDelete?.();
            }}
            style={[styles.swipeActionBtn, { backgroundColor: '#EF4444' }]}
          >
            <Feather name="trash-2" size={16} color="#FFFFFF" />
            <Text style={styles.swipeActionText}>Xóa</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const cardBody = (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDone && isTodayVariant
            ? isDark
              ? '#181626'
              : '#FAFAFD'
            : themeColors.card,
          borderColor: themeColors.border,
        },
        isDone && isTodayVariant && styles.cardDone,
      ]}
    >
      <View style={styles.contentRow}>
        {/* Phần nội dung có thể bấm xem chi tiết */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onPress}
          style={styles.mainClickable}
        >
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: `${habit.color || colors.primary}1A` },
            ]}
          >
            <Feather
              name={(habit.icon as any) || 'activity'}
              size={20}
              color={habit.color || colors.primary}
            />
          </View>

          <View style={styles.textContainer}>
            <View style={styles.titleRow}>
              <Text
                style={[
                  styles.title,
                  { color: isDone && isTodayVariant ? themeColors.textSecondary : themeColors.textPrimary },
                ]}
                numberOfLines={1}
              >
                {habit.title}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <Text style={[styles.metaText, { color: themeColors.textSecondary }]}>
                {frequencyText}
              </Text>
              <View style={styles.dotSeparator} />
              <Text style={styles.slotBadge}>{timeSlotLabel}</Text>

              {streak >= 3 && (
                <>
                  <View style={styles.dotSeparator} />
                  <Text style={styles.streakText}>🔥 {streak}</Text>
                </>
              )}
            </View>

            {/* Nút hành động phụ theo loại mục tiêu (Đếm bước +1 / Đồng hồ tập trung) */}
            {(isCountHabit || isDurationHabit) && (
              <View style={styles.quickActionRow}>
                {isCountHabit && (
                  <View
                    style={[
                      styles.progressChip,
                      { backgroundColor: themeColors.primaryLight },
                    ]}
                  >
                    <Text style={styles.progressChipText}>
                      Tiến độ: {isDone ? habit.targetValue : Math.min(currentCount, habit.targetValue)}/{habit.targetValue}{' '}
                      {habit.unit || 'lần'}
                    </Text>
                  </View>
                )}

                {isDurationHabit && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={onStartTimer}
                    style={[
                      styles.timerChip,
                      { backgroundColor: themeColors.primaryLight },
                    ]}
                  >
                    <Feather name="clock" size={12} color={colors.primary} />
                    <Text style={styles.timerChipText}>
                      Tập trung {habit.targetValue || 15}p
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Dải 7 chấm tiến độ tuần cho biến thể "list" */}
            {!isTodayVariant && (
              <View style={styles.weekProgressRow}>
                {weekProgress.map((done, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.weekDot,
                      done
                        ? styles.weekDotDone
                        : { backgroundColor: themeColors.border },
                    ]}
                  />
                ))}
                <Text style={[styles.weekLabel, { color: themeColors.textMuted }]}>
                  Tuần này
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Cột thao tác bên phải: nút +1 cho Counter Habit hoặc nút check tròn */}
        {isTodayVariant && (
          <View style={styles.rightActions}>
            {isCountHabit && !isDone && onIncrementCount && (
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={onIncrementCount}
                style={[
                  styles.plusOneBtn,
                  { backgroundColor: themeColors.primaryLight, borderColor: colors.primary },
                ]}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
              >
                <Text style={styles.plusOneText}>+1</Text>
              </TouchableOpacity>
            )}

            <Animated.View style={checkAnimStyle}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onToggleCheck}
                style={[
                  styles.checkButton,
                  isDone
                    ? styles.checkButtonDone
                    : [styles.checkButtonUndone, { borderColor: themeColors.border }],
                ]}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                {isDone && <Feather name="check" size={16} color="#FFFFFF" />}
              </TouchableOpacity>
            </Animated.View>
          </View>
        )}
      </View>
    </View>
  );

  // Trên Web không cần Swipeable cảm ứng để tránh nặng DOM khi cuộn 15+ thẻ
  if (Platform.OS !== 'web' && (onToggleCheck || onEdit || onDelete)) {
    return (
      <ReanimatedSwipeable
        ref={swipeableRef}
        dragOffsetFromLeft={28}
        dragOffsetFromRight={-28}
        renderLeftActions={onToggleCheck ? renderLeftActions : undefined}
        renderRightActions={onEdit || onDelete ? renderRightActions : undefined}
        overshootLeft={false}
        overshootRight={false}
      >
        {cardBody}
      </ReanimatedSwipeable>
    );
  }

  return cardBody;
});

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.card,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    ...shadows.card,
  },
  cardDone: {
    opacity: 0.68,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainClickable: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 6,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: fontSizes.body + 1,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaText: {
    fontSize: fontSizes.caption,
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.textMuted,
    marginHorizontal: 6,
  },
  slotBadge: {
    fontSize: fontSizes.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  streakText: {
    fontSize: fontSizes.caption,
    color: '#D97706',
    fontWeight: '700',
  },
  quickActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  progressChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.chip,
  },
  progressChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  timerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.chip,
  },
  timerChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 4,
  },
  plusOneBtn: {
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusOneText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkButtonUndone: {
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  checkButtonDone: {
    backgroundColor: colors.success,
  },
  weekProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 5,
  },
  weekDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  weekDotDone: {
    backgroundColor: colors.success,
  },
  weekLabel: {
    fontSize: 11,
    marginLeft: 6,
  },
  swipeActionLeft: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 84,
    marginBottom: 12,
    borderRadius: radii.card,
    marginRight: 8,
    gap: 4,
  },
  swipeActionsRight: {
    flexDirection: 'row',
    marginBottom: 12,
    marginLeft: 8,
    gap: 6,
  },
  swipeActionBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 66,
    borderRadius: radii.card,
    gap: 4,
  },
  swipeActionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});

export default HabitCard;
