import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { colors, radii, fontSizes, shadows } from '../theme/tokens';
import { PrimaryButton } from '../components';
import { useAppDispatch, useAppSelector } from '../store/store';
import { updateUser } from '../store/authSlice';
import { authApi } from '../api/authApi';
import { habitApi } from '../api/habitApi';
import { HabitTimeSlot, UserOnboarding } from '../types';
import {
  ONBOARDING_GOALS,
  ONBOARDING_LEVELS,
  ONBOARDING_SLOTS,
  ONBOARDING_HABIT_TEMPLATES,
  OnboardingHabitTemplate,
} from '../constants/onboardingPresets';

const TOTAL_STEPS = 3;

const SLOT_LABELS: Record<HabitTimeSlot, string> = {
  morning: 'Sáng',
  noon: 'Trưa',
  afternoon: 'Chiều',
  evening: 'Tối',
};

export default function OnboardingScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { user } = useAppSelector((state) => state.auth);

  const [step, setStep] = useState<number>(1);
  const [selectedGoalIds, setSelectedGoalIds] = useState<string[]>(['health', 'study']);
  const [level, setLevel] = useState<'gentle' | 'moderate' | 'challenging'>('gentle');
  const [selectedSlots, setSelectedSlots] = useState<HabitTimeSlot[]>(['morning', 'evening']);
  const [selectedHabitIds, setSelectedHabitIds] = useState<string[]>([]);
  const [hasInitializedHabits, setHasInitializedHabits] = useState<boolean>(false);
  const [showAllTemplates, setShowAllTemplates] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  const topPadding =
    Platform.OS === 'web'
      ? 24
      : Platform.OS === 'android'
        ? Math.max(insets.top, StatusBar.currentHeight ?? 0, 36) + 12
        : Math.max(insets.top, 20) + 10;

  const bottomPadding = Platform.OS === 'web' ? 24 : Math.max(insets.bottom, 16) + 8;

  const firstName = useMemo(() => {
    const full = user?.fullName || user?.name || 'bạn';
    return full.trim().split(' ').pop() || 'bạn';
  }, [user]);

  // Sắp xếp danh sách gợi ý: ưu tiên các thói quen thuộc mục tiêu & khung giờ đã chọn
  const { matchedTemplates, otherTemplates } = useMemo(() => {
    const goalSet = new Set(selectedGoalIds);
    const slotSet = new Set(selectedSlots);

    const matched: OnboardingHabitTemplate[] = [];
    const others: OnboardingHabitTemplate[] = [];

    for (const tpl of ONBOARDING_HABIT_TEMPLATES) {
      if (goalSet.has(tpl.categoryCode)) {
        matched.push(tpl);
      } else {
        others.push(tpl);
      }
    }

    // Ưu tiên những thói quen trùng khung giờ người dùng chọn lên đầu
    matched.sort((a, b) => {
      const aMatchSlot = slotSet.has(a.timeSlot) ? 1 : 0;
      const bMatchSlot = slotSet.has(b.timeSlot) ? 1 : 0;
      return bMatchSlot - aMatchSlot;
    });

    return { matchedTemplates: matched, otherTemplates: others };
  }, [selectedGoalIds, selectedSlots]);

  const toggleGoal = (goalId: string) => {
    setSelectedGoalIds((prev) =>
      prev.includes(goalId) ? prev.filter((id) => id !== goalId) : [...prev, goalId]
    );
    setHasInitializedHabits(false);
  };

  const toggleSlot = (slotId: HabitTimeSlot) => {
    setSelectedSlots((prev) => {
      if (prev.includes(slotId)) {
        if (prev.length === 1) return prev; // Luôn giữ tối thiểu 1 khung giờ
        return prev.filter((s) => s !== slotId);
      }
      return [...prev, slotId];
    });
    setHasInitializedHabits(false);
  };

  const toggleHabit = (tplId: string) => {
    setSelectedHabitIds((prev) =>
      prev.includes(tplId) ? prev.filter((id) => id !== tplId) : [...prev, tplId]
    );
  };

  const handleNext = () => {
    if (step === 1) {
      if (selectedGoalIds.length === 0) {
        Alert.alert('Chọn mục tiêu', 'Hãy chọn ít nhất 1 mục tiêu bạn quan tâm nhé!');
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      // Tự động chọn sẵn một số thói quen phù hợp nhất theo mục tiêu + nhịp độ
      if (!hasInitializedHabits) {
        const levelCfg = ONBOARDING_LEVELS.find((l) => l.id === level);
        const recCount = levelCfg?.recommendedCount ?? 3;
        const pool = matchedTemplates.length > 0 ? matchedTemplates : ONBOARDING_HABIT_TEMPLATES;
        const defaultSelected = pool.slice(0, Math.min(recCount, pool.length)).map((t) => t.id);
        setSelectedHabitIds(defaultSelected);
        setHasInitializedHabits(true);
      }
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const finishOnboarding = async (skipHabits: boolean) => {
    if (saving) return;
    setSaving(true);

    try {
      const selectedGoalLabels = ONBOARDING_GOALS.filter((g) =>
        selectedGoalIds.includes(g.id)
      ).map((g) => g.label);

      const onboardingPayload: UserOnboarding = {
        completed: true,
        goals: selectedGoalLabels,
        level,
        reminderSlots: selectedSlots,
      };

      // 1. Lưu thông tin Onboarding của user xuống MongoDB
      const savedOnboarding = await authApi.saveOnboarding(onboardingPayload);

      // 2. Tạo các thói quen mẫu đã chọn và lưu xuống bảng habits trong MongoDB
      if (!skipHabits && selectedHabitIds.length > 0) {
        const chosenTemplates = ONBOARDING_HABIT_TEMPLATES.filter((t) =>
          selectedHabitIds.includes(t.id)
        );

        await Promise.allSettled(
          chosenTemplates.map((tpl) =>
            habitApi.createHabit({
              title: tpl.title,
              description: tpl.description,
              categoryCode: tpl.categoryCode,
              icon: tpl.icon,
              color: tpl.color,
              frequency: tpl.frequency,
              daysOfWeek: tpl.daysOfWeek,
              reminderTime: tpl.reminderTime,
              reminderEnabled: true,
              timeSlot: tpl.timeSlot,
              goalType: tpl.goalType,
              targetValue: tpl.targetValue,
              unit: tpl.unit,
              status: 'active',
              source: 'template',
            })
          )
        );
      }

      // 3. Làm mới cache dữ liệu & cập nhật Redux user
      await queryClient.invalidateQueries({ queryKey: ['habits'] });
      await queryClient.invalidateQueries({ queryKey: ['logs'] });
      await queryClient.invalidateQueries({ queryKey: ['stats'] });

      dispatch(updateUser({ onboarding: savedOnboarding }));
      router.replace('/(tabs)' as any);
    } catch (err: any) {
      Alert.alert(
        'Thông báo',
        err?.message || 'Có lỗi khi lưu thiết lập. Bạn vẫn có thể thêm thói quen sau.'
      );
      dispatch(
        updateUser({
          onboarding: {
            completed: true,
            goals: [],
            level,
            reminderSlots: selectedSlots,
          },
        })
      );
      router.replace('/(tabs)' as any);
    } finally {
      setSaving(false);
    }
  };

  const renderHabitRow = (tpl: OnboardingHabitTemplate) => {
    const isChecked = selectedHabitIds.includes(tpl.id);
    return (
      <TouchableOpacity
        key={tpl.id}
        activeOpacity={0.8}
        onPress={() => toggleHabit(tpl.id)}
        style={[styles.habitCard, isChecked && styles.habitCardSelected]}
      >
        <View style={[styles.habitIconBox, { backgroundColor: `${tpl.color}1A` }]}>
          <Feather name={tpl.icon as any} size={20} color={tpl.color} />
        </View>
        <View style={styles.habitInfo}>
          <Text style={styles.habitTitle}>{tpl.title}</Text>
          <Text style={styles.habitDesc} numberOfLines={2}>
            {tpl.description}
          </Text>
          <View style={styles.habitMetaRow}>
            <View style={styles.metaChip}>
              <Feather name="clock" size={11} color={colors.primary} />
              <Text style={styles.metaChipText}>
                {SLOT_LABELS[tpl.timeSlot]} · {tpl.reminderTime}
              </Text>
            </View>
            <View style={styles.metaChip}>
              <Text style={styles.metaChipText}>Mỗi ngày</Text>
            </View>
          </View>
        </View>
        <View style={[styles.checkbox, isChecked && styles.checkboxSelected]}>
          {isChecked && <Feather name="check" size={14} color="#FFFFFF" />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.innerWrapper}>
        {/* Thanh Header & Progress Bar */}
        <View style={styles.topBar}>
          <View style={styles.stepInfoRow}>
            <View style={styles.stepPill}>
              <Text style={styles.stepPillText}>
                Bước {step} / {TOTAL_STEPS}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => finishOnboarding(true)}
              disabled={saving}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.skipText}>Bỏ qua</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${(step / TOTAL_STEPS) * 100}%` },
              ]}
            />
          </View>
        </View>

        {/* Nội dung từng bước */}
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && (
            <View>
              <Text style={styles.welcomeBadge}>Chào mừng, {firstName} 👋</Text>
              <Text style={styles.heading}>Bạn muốn cải thiện điều gì nhất?</Text>
              <Text style={styles.subheading}>
                Chọn một hoặc nhiều mục tiêu để Smart Habit gợi ý các thói quen khởi đầu phù hợp nhất với bạn.
              </Text>

              <View style={styles.goalGrid}>
                {ONBOARDING_GOALS.map((goal) => {
                  const isSelected = selectedGoalIds.includes(goal.id);
                  return (
                    <TouchableOpacity
                      key={goal.id}
                      activeOpacity={0.8}
                      onPress={() => toggleGoal(goal.id)}
                      style={[
                        styles.goalCard,
                        isSelected && styles.goalCardSelected,
                      ]}
                    >
                      <View style={styles.goalCardHeader}>
                        <View
                          style={[
                            styles.goalIconCircle,
                            { backgroundColor: `${goal.color}1A` },
                          ]}
                        >
                          <Feather name={goal.icon as any} size={20} color={goal.color} />
                        </View>
                        <View
                          style={[
                            styles.miniCheck,
                            isSelected && styles.miniCheckActive,
                          ]}
                        >
                          {isSelected && <Feather name="check" size={12} color="#FFFFFF" />}
                        </View>
                      </View>
                      <Text style={styles.goalLabel}>{goal.label}</Text>
                      <Text style={styles.goalDesc} numberOfLines={2}>
                        {goal.description}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {step === 2 && (
            <View>
              <Text style={styles.heading}>Chọn nhịp độ & khung giờ rảnh</Text>
              <Text style={styles.subheading}>
                Thiết lập mức độ phù hợp giúp bạn dễ dàng duy trì chuỗi thói quen liên tục mà không bị quá tải.
              </Text>

              <Text style={styles.sectionLabel}>1. Nhịp độ mong muốn</Text>
              <View style={styles.levelList}>
                {ONBOARDING_LEVELS.map((opt) => {
                  const isSelected = level === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      activeOpacity={0.8}
                      onPress={() => {
                        setLevel(opt.id);
                        setHasInitializedHabits(false);
                      }}
                      style={[
                        styles.levelCard,
                        isSelected && styles.levelCardSelected,
                      ]}
                    >
                      <View
                        style={[
                          styles.levelIconBox,
                          isSelected && styles.levelIconBoxSelected,
                        ]}
                      >
                        <Feather
                          name={opt.icon as any}
                          size={20}
                          color={isSelected ? '#FFFFFF' : colors.primary}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.levelTitleRow}>
                          <Text style={styles.levelTitle}>{opt.label}</Text>
                          {Boolean(opt.badge) && (
                            <View style={styles.recommendBadge}>
                              <Text style={styles.recommendBadgeText}>{opt.badge}</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.levelSubtitle}>{opt.subtitle}</Text>
                      </View>
                      <View
                        style={[
                          styles.radioOuter,
                          isSelected && styles.radioOuterSelected,
                        ]}
                      >
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.sectionLabel, { marginTop: 20 }]}>
                2. Khung giờ thuận tiện để nhắc nhở
              </Text>
              <View style={styles.slotGrid}>
                {ONBOARDING_SLOTS.map((slot) => {
                  const isSelected = selectedSlots.includes(slot.id);
                  return (
                    <TouchableOpacity
                      key={slot.id}
                      activeOpacity={0.8}
                      onPress={() => toggleSlot(slot.id)}
                      style={[
                        styles.slotCard,
                        isSelected && styles.slotCardSelected,
                      ]}
                    >
                      <Feather
                        name={slot.icon as any}
                        size={18}
                        color={isSelected ? colors.primary : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.slotLabel,
                          isSelected && styles.slotLabelSelected,
                        ]}
                      >
                        {slot.label}
                      </Text>
                      <Text style={styles.slotRange}>{slot.range}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {step === 3 && (
            <View>
              <Text style={styles.heading}>Gợi ý thói quen khởi đầu</Text>
              <Text style={styles.subheading}>
                Mình đã chọn sẵn những thói quen phù hợp nhất với mục tiêu của bạn. Bạn có thể chọn thêm hoặc bỏ bớt trước khi lưu vào tài khoản.
              </Text>

              <View style={styles.selectedSummaryBar}>
                <Feather name="check-circle" size={16} color={colors.primary} />
                <Text style={styles.selectedSummaryText}>
                  Đang chọn <Text style={{ fontWeight: '700' }}>{selectedHabitIds.length}</Text> thói quen để bắt đầu hôm nay
                </Text>
              </View>

              <View style={styles.habitList}>
                {matchedTemplates.map(renderHabitRow)}
              </View>

              {otherTemplates.length > 0 && (
                <View style={{ marginTop: 14 }}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setShowAllTemplates((prev) => !prev)}
                    style={styles.expandBtn}
                  >
                    <Text style={styles.expandBtnText}>
                      {showAllTemplates
                        ? 'Ẩn bớt gợi ý mở rộng'
                        : `Xem thêm ${otherTemplates.length} gợi ý khác`}
                    </Text>
                    <Feather
                      name={showAllTemplates ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={colors.primary}
                    />
                  </TouchableOpacity>

                  {showAllTemplates && (
                    <View style={[styles.habitList, { marginTop: 10 }]}>
                      {otherTemplates.map(renderHabitRow)}
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Thanh hành động cố định phía dưới */}
        <View style={[styles.footer, { paddingBottom: bottomPadding }]}>
          {step > 1 && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleBack}
              disabled={saving}
              style={styles.backBtn}
            >
              <Feather name="arrow-left" size={18} color={colors.textPrimary} />
              <Text style={styles.backBtnText}>Quay lại</Text>
            </TouchableOpacity>
          )}

          <View style={{ flex: 1 }}>
            {step < TOTAL_STEPS ? (
              <PrimaryButton title="Tiếp tục" onPress={handleNext} />
            ) : (
              <PrimaryButton
                title={
                  saving
                    ? 'Đang thiết lập...'
                    : selectedHabitIds.length > 0
                      ? `Bắt đầu hành trình (${selectedHabitIds.length})`
                      : 'Vào trang chính'
                }
                loading={saving}
                onPress={() => finishOnboarding(false)}
              />
            )}
          </View>
        </View>
      </View>

      {saving && (
        <View style={styles.savingOverlay}>
          <View style={styles.savingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.savingText}>Đang lưu thói quen vào tài khoản của bạn...</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  innerWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: 580,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  stepInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  stepPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.chip,
  },
  stepPillText: {
    fontSize: fontSizes.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  skipText: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  progressTrack: {
    height: 6,
    width: '100%',
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 24,
  },
  welcomeBadge: {
    fontSize: fontSizes.body,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 6,
  },
  heading: {
    fontSize: fontSizes.title1,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subheading: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  goalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  goalCard: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: radii.card,
    padding: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    ...shadows.card,
  },
  goalCardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FAF8FF',
  },
  goalCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  goalIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniCheckActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  goalLabel: {
    fontSize: fontSizes.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  goalDesc: {
    fontSize: fontSizes.caption,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  sectionLabel: {
    fontSize: fontSizes.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  levelList: {
    gap: 10,
  },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radii.card,
    padding: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: 12,
    ...shadows.card,
  },
  levelCardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FAF8FF',
  },
  levelIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelIconBoxSelected: {
    backgroundColor: colors.primary,
  },
  levelTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 3,
  },
  levelTitle: {
    fontSize: fontSizes.body + 1,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  recommendBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.chip,
  },
  recommendBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
  },
  levelSubtitle: {
    fontSize: fontSizes.caption,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.primary,
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  slotCard: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: radii.button,
    padding: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 4,
  },
  slotCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  slotLabel: {
    fontSize: fontSizes.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
  },
  slotLabelSelected: {
    color: colors.primaryDark,
  },
  slotRange: {
    fontSize: fontSizes.caption,
    color: colors.textSecondary,
  },
  selectedSummaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.button,
    marginBottom: 14,
  },
  selectedSummaryText: {
    fontSize: fontSizes.caption + 1,
    color: colors.primaryDark,
  },
  habitList: {
    gap: 10,
  },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radii.card,
    padding: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: 12,
    ...shadows.card,
  },
  habitCardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FAF8FF',
  },
  habitIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  habitInfo: {
    flex: 1,
  },
  habitTitle: {
    fontSize: fontSizes.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  habitDesc: {
    fontSize: fontSizes.caption,
    color: colors.textSecondary,
    lineHeight: 16,
    marginBottom: 6,
  },
  habitMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.chip,
  },
  metaChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  expandBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  expandBtnText: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    backgroundColor: colors.background,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 52,
    paddingHorizontal: 16,
    borderRadius: radii.button,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backBtnText: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  savingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(37, 35, 58, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  savingBox: {
    backgroundColor: colors.card,
    borderRadius: radii.card,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    width: '100%',
    maxWidth: 320,
    ...shadows.floating,
  },
  savingText: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
