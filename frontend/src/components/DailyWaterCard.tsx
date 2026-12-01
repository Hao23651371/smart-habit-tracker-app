import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radii, fontSizes, shadows } from '../theme/tokens';
import { formatDate } from '../utils/date';
import { storage } from '../utils/storage';

const WATER_GOAL = 2000;

export function DailyWaterCard({ userId }: { userId: string }) {
  const [date, setDate] = useState(formatDate);
  useEffect(() => {
    const timer = setInterval(() => setDate(formatDate()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const storageKey = `water.${encodeURIComponent(userId).replace(/_/g, '%5F').replace(/%/g, '_')}.${date}`;
  return <WaterIntake key={storageKey} storageKey={storageKey} />;
}

function WaterIntake({ storageKey }: { storageKey: string }) {
  const [waterIntake, setWaterIntake] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void storage.getItem(storageKey).then((saved) => {
      const parsed = Number(saved);
      if (active) setWaterIntake(Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0);
    });
    return () => { active = false; };
  }, [storageKey]);

  if (waterIntake === null) return null;
  const waterPercent = Math.min(100, Math.round((waterIntake / WATER_GOAL) * 100));

  const saveIntake = async (next: number) => {
    setSaving(true);
    setWaterIntake(next);
    await storage.setItem(storageKey, String(next));
    setSaving(false);
  };

  return (
    <View style={styles.waterCard}>
      <View style={styles.waterHeaderRow}>
        <View style={styles.waterTitleWrap}>
          <View style={styles.waterIconBadge}>
            <Feather name="droplet" size={18} color="#0284C7" />
          </View>
          <Text style={styles.waterTitle}>Uống nước hôm nay</Text>
        </View>
      </View>

      {/* Thanh tiến độ nước */}
      <View style={styles.waterProgressSection}>
        <View style={styles.waterProgressLabelRow}>
          <Text style={styles.waterIntakeValue}>
            {waterIntake.toLocaleString('vi-VN')} <Text style={styles.waterUnit}>/ {WATER_GOAL.toLocaleString('vi-VN')} ml</Text>
          </Text>
          <Text style={styles.waterPercentText}>{waterPercent}%</Text>
        </View>
        <View style={styles.waterBarTrack}>
          <View style={[styles.waterBarFill, { width: `${waterPercent}%` }]} />
        </View>
      </View>

      {/* Nút bấm thêm nhanh nước */}
      <View style={styles.waterActionsRow}>
        <TouchableOpacity
          style={styles.waterBtn}
          disabled={saving}
          onPress={() => void saveIntake(waterIntake + 250)}
          activeOpacity={0.7}
        >
          <Feather name="plus" size={14} color="#0284C7" />
          <Text style={styles.waterBtnText}>+250 ml</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.waterBtn}
          disabled={saving}
          onPress={() => void saveIntake(waterIntake + 500)}
          activeOpacity={0.7}
        >
          <Feather name="plus" size={14} color="#0284C7" />
          <Text style={styles.waterBtnText}>+500 ml</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.waterResetBtn}
          accessibilityLabel="Đặt lại lượng nước"
          disabled={saving || waterIntake === 0}
          onPress={() => void saveIntake(0)}
          activeOpacity={0.7}
        >
          <Feather name="rotate-ccw" size={14} color={colors.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  waterCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: radii.card,
    padding: 16,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginBottom: 16,
    ...shadows.card,
  },
  waterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  waterTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  waterIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  waterTitle: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#0369A1',
  },
  waterProgressSection: {
    marginBottom: 12,
  },
  waterProgressLabelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  waterIntakeValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0369A1',
  },
  waterUnit: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0284C7',
  },
  waterPercentText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0284C7',
  },
  waterBarTrack: {
    height: 8,
    backgroundColor: '#E0F2FE',
    borderRadius: 4,
    overflow: 'hidden',
  },
  waterBarFill: {
    height: '100%',
    backgroundColor: '#0284C7',
    borderRadius: 4,
  },
  waterActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  waterBtn: {
    flex: 1,
    minWidth: 82,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingVertical: 8,
    borderRadius: radii.button,
    gap: 4,
  },
  waterBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0369A1',
  },
  waterResetBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.button,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
