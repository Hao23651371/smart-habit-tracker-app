import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { authApi } from '../api/authApi';
import { ONBOARDING_GOALS } from '../constants/onboardingPresets';
import { updateUser } from '../store/authSlice';
import { useAppDispatch } from '../store/store';
import { colors, fontSizes, radii } from '../theme/tokens';
import { UserOnboarding } from '../types';
import { BottomSheet } from './BottomSheet';
import { PrimaryButton } from './PrimaryButton';
import { TextField } from './TextField';

export function ProfilePriorities({ onboarding }: { onboarding?: UserOnboarding }) {
  const dispatch = useAppDispatch();
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const goals = onboarding?.goals ?? [];

  const openEditor = () => {
    setSelected(goals);
    setReason(onboarding?.priorityReason ?? '');
    setError('');
    setVisible(true);
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const saved = await authApi.saveOnboarding({
        completed: onboarding?.completed ?? true,
        level: onboarding?.level ?? 'moderate',
        reminderSlots: onboarding?.reminderSlots ?? ['morning', 'evening'],
        goals: selected,
        priorityReason: selected.length ? reason.trim() : '',
      }, false);
      dispatch(updateUser({ onboarding: saved }));
      setVisible(false);
    } catch {
      setError('Chưa lưu được ưu tiên. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  const options = [
    ...ONBOARDING_GOALS.map(({ label }) => label),
    ...goals.filter((goal) => !ONBOARDING_GOALS.some(({ label }) => label === goal)),
  ];

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Feather name="target" size={18} color={colors.primary} />
        <Text style={styles.title}>Ưu tiên hiện tại</Text>
        {goals.length > 0 && (
          <TouchableOpacity onPress={openEditor} accessibilityRole="button">
            <Text style={styles.action}>Chỉnh sửa</Text>
          </TouchableOpacity>
        )}
      </View>
      {goals.map((goal) => {
        const option = ONBOARDING_GOALS.find(({ label }) => label === goal);
        return (
          <View key={goal} style={styles.row}>
            <Feather
              name={(option?.icon ?? 'target') as keyof typeof Feather.glyphMap}
              size={16}
              color={option?.color ?? colors.primary}
            />
            <Text style={styles.label}>{goal}</Text>
          </View>
        );
      })}
      {goals.length === 0 && (
        <TouchableOpacity onPress={openEditor} accessibilityRole="button">
          <Text style={styles.action}>Chọn ưu tiên đầu tiên</Text>
        </TouchableOpacity>
      )}
      {goals.length > 0 && Boolean(onboarding?.priorityReason) && (
        <Text style={styles.reason}>{onboarding?.priorityReason}</Text>
      )}
      <BottomSheet
        visible={visible}
        onClose={() => { if (!saving) setVisible(false); }}
        title="Chỉnh sửa ưu tiên"
      >
        {options.map((label) => {
          const checked = selected.includes(label);
          return (
            <TouchableOpacity
              key={label}
              style={styles.row}
              accessibilityRole="checkbox"
              accessibilityState={{ checked, disabled: saving }}
              disabled={saving}
              onPress={() => setSelected((previous) =>
                checked ? previous.filter((item) => item !== label) : [...previous, label]
              )}
            >
              <Feather name={checked ? 'check-square' : 'square'} size={18} color={colors.primary} />
              <Text style={styles.label}>{label}</Text>
            </TouchableOpacity>
          );
        })}
        <TextField label="Lý do cá nhân (không bắt buộc)" value={reason} onChangeText={setReason}
          maxLength={240} editable={!saving && selected.length > 0} />
        {Boolean(error) && <Text style={styles.reason}>{error}</Text>}
        <PrimaryButton title="Lưu ưu tiên" loading={saving} onPress={save} />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.card,
    padding: 16,
    gap: 8,
    marginBottom: 16,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: fontSizes.body, fontWeight: '700', color: colors.textPrimary },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 32 },
  label: { flex: 1, fontSize: fontSizes.body, color: colors.textPrimary },
  action: { paddingVertical: 8, color: colors.primary, fontWeight: '700' },
  reason: { color: colors.textSecondary, fontSize: fontSizes.caption },
});
