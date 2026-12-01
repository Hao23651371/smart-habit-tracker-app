import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radii, fontSizes, shadows } from '../theme/tokens';
import { useAppTheme } from '../theme/ThemeContext';
import { MOOD_OPTIONS, MoodType, useDailyMood } from '../hooks/useDailyMood';
import { formatDate } from '../utils/date';

export const DailyMoodCard: React.FC = React.memo(() => {
  const { themeColors } = useAppTheme();
  const todayStr = formatDate();
  const { isLoaded, getMoodForDate, saveMoodForDate } = useDailyMood();
  const todayMood = getMoodForDate(todayStr);

  const [selectedMood, setSelectedMood] = useState<MoodType>('great');
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [thankYouVisible, setThankYouVisible] = useState<boolean>(false);

  const handleSave = async () => {
    await saveMoodForDate(todayStr, selectedMood, noteDraft);
    setNoteDraft('');
    setThankYouVisible(true);
    setTimeout(() => setThankYouVisible(false), 3000);
  };

  if (thankYouVisible) {
    return (
      <View
        style={[
          styles.moodCard,
          {
            backgroundColor: themeColors.successLight,
            borderColor: colors.success,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          },
        ]}
      >
        <Feather name="check-circle" size={20} color={colors.success} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.moodTitle, { color: colors.success }]}>
            Cảm ơn bạn đã ghi nhận! 💚
          </Text>
          <Text style={{ fontSize: fontSizes.caption, color: themeColors.textSecondary, marginTop: 2 }}>
            Nhật ký hôm nay đã được lưu vào trang Lịch. Hẹn gặp lại bạn vào ngày mai nhé!
          </Text>
        </View>
      </View>
    );
  }

  if (!isLoaded || todayMood) {
    return null;
  }

  return (
    <View
      style={[
        styles.moodCard,
        { backgroundColor: themeColors.card, borderColor: themeColors.border },
      ]}
    >
      <View style={styles.moodHeader}>
        <Text style={[styles.moodTitle, { color: themeColors.textPrimary }]}>
          Cảm xúc & Nhật ký hôm nay
        </Text>
      </View>

      <View style={styles.moodRow}>
        {MOOD_OPTIONS.map((m) => {
          const active = selectedMood === m.id;
          return (
            <TouchableOpacity
              key={m.id}
              activeOpacity={0.8}
              onPress={() => setSelectedMood(m.id)}
              style={[
                styles.moodPill,
                {
                  backgroundColor: active ? m.bg : themeColors.subtleBg,
                  borderColor: active ? m.color : themeColors.border,
                },
              ]}
            >
              <Text style={{ fontSize: 16 }}>{m.emoji}</Text>
              <Text
                style={[
                  styles.moodPillLabel,
                  { color: active ? m.color : themeColors.textSecondary },
                ]}
              >
                {m.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.moodNoteRow}>
        <TextInput
          value={noteDraft}
          onChangeText={setNoteDraft}
          placeholder="Viết 1 dòng ghi chú cho ngày hôm nay..."
          placeholderTextColor={themeColors.textMuted}
          style={[
            styles.moodInput,
            {
              backgroundColor: themeColors.inputBg,
              borderColor: themeColors.border,
              color: themeColors.textPrimary,
            },
          ]}
        />
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleSave}
          style={styles.moodSaveBtn}
        >
          <Feather name="check" size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  moodCard: {
    marginTop: 10,
    borderRadius: radii.card,
    padding: 14,
    borderWidth: 1,
    ...shadows.card,
  },
  moodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  moodTitle: {
    fontSize: fontSizes.body,
    fontWeight: '700',
  },
  moodRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  moodPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: radii.button,
    borderWidth: 1,
  },
  moodPillLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  moodNoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moodInput: {
    flex: 1,
    height: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: fontSizes.caption + 1,
  },
  moodSaveBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default DailyMoodCard;
