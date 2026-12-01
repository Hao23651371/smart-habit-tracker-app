import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radii, fontSizes, shadows } from '../theme/tokens';
import { useAppTheme } from '../theme/ThemeContext';
import { ProgressRing } from './ProgressRing';
import { Habit } from '../types';

export interface FocusTimerModalProps {
  visible: boolean;
  habit: Habit | null;
  onClose: () => void;
  onComplete: (habit: Habit) => void;
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  visible,
  habit,
  onClose,
  onComplete,
}) => {
  const { themeColors } = useAppTheme();

  const totalMinutes = habit?.targetValue && habit.targetValue > 0 ? habit.targetValue : 15;
  const totalSeconds = totalMinutes * 60;

  const [secondsLeft, setSecondsLeft] = useState<number>(totalSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Reset bộ đếm mỗi khi mở modal với thói quen mới
  useEffect(() => {
    if (visible && habit) {
      const mins = habit.targetValue && habit.targetValue > 0 ? habit.targetValue : 15;
      setSecondsLeft(mins * 60);
      setIsRunning(false);
    }
  }, [visible, habit]);

  useEffect(() => {
    if (!visible || !isRunning) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsRunning(false);
          if (habit) {
            onComplete(habit);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [visible, isRunning, habit, onComplete]);

  if (!habit) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const elapsedPercent =
    totalSeconds > 0 ? Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100) : 0;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.card,
            { backgroundColor: themeColors.card, borderColor: themeColors.border },
          ]}
        >
          <View style={styles.headerRow}>
            <View style={[styles.badge, { backgroundColor: themeColors.primaryLight }]}>
              <Feather name="clock" size={14} color={colors.primary} />
              <Text style={styles.badgeText}>Đồng hồ tập trung</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={20} color={themeColors.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.habitTitle, { color: themeColors.textPrimary }]} numberOfLines={2}>
            {habit.title}
          </Text>
          <Text style={[styles.habitTarget, { color: themeColors.textSecondary }]}>
            Mục tiêu: {totalMinutes} phút · Tự động hoàn thành khi hết giờ
          </Text>

          <View style={styles.ringWrap}>
            <ProgressRing
              progress={elapsedPercent}
              size={180}
              strokeWidth={12}
              color={habit.color || colors.primary}
              centerText={timeText}
            />
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setIsRunning(false);
                setSecondsLeft(totalSeconds);
              }}
              style={[
                styles.secondaryBtn,
                { backgroundColor: themeColors.subtleBg, borderColor: themeColors.border },
              ]}
            >
              <Feather name="rotate-ccw" size={18} color={themeColors.textPrimary} />
              <Text style={[styles.secondaryBtnText, { color: themeColors.textPrimary }]}>
                Đặt lại
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setIsRunning((prev) => !prev)}
              style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name={isRunning ? 'pause' : 'play'} size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>
                {isRunning ? 'Tạm dừng' : secondsLeft < totalSeconds ? 'Tiếp tục' : 'Bắt đầu'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setIsRunning(false);
              onComplete(habit);
            }}
            style={styles.finishEarlyBtn}
          >
            <Feather name="check-circle" size={16} color={colors.success} />
            <Text style={styles.finishEarlyText}>Hoàn thành ngay</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 17, 26, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: radii.card + 4,
    padding: 22,
    borderWidth: 1,
    alignItems: 'center',
    ...shadows.floating,
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.chip,
  },
  badgeText: {
    fontSize: fontSizes.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  closeBtn: {
    padding: 4,
  },
  habitTitle: {
    fontSize: fontSizes.title3,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  habitTarget: {
    fontSize: fontSizes.caption,
    textAlign: 'center',
    marginBottom: 20,
  },
  ringWrap: {
    marginBottom: 24,
  },
  controlsRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  secondaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: radii.button,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnText: {
    fontSize: fontSizes.body,
    fontWeight: '600',
  },
  primaryBtn: {
    flex: 1.4,
    height: 46,
    borderRadius: radii.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...shadows.card,
  },
  primaryBtnText: {
    fontSize: fontSizes.body,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  finishEarlyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  finishEarlyText: {
    fontSize: fontSizes.body,
    fontWeight: '700',
    color: colors.success,
  },
});

export default FocusTimerModal;
