import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';
import { colors, radii, fontSizes, shadows } from '../theme/tokens';

/**
 * Màn hình khởi động (Splash Overlay) đẹp mắt khi vừa mở app hoặc quét QR Expo
 */
export const BrandSplashOverlay: React.FC = () => {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 900 }),
        withTiming(1, { duration: 900 })
      ),
      -1,
      true
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View style={styles.container}>
      {/* Vòng tròn trang trí nền tạo chiều sâu */}
      <View style={styles.decorCircleTop} />
      <View style={styles.decorCircleBottom} />

      <Animated.View entering={FadeIn.duration(400)} style={styles.centerContent}>
        {/* Vòng hào quang + Logo thương hiệu */}
        <Animated.View style={[styles.logoHalo, pulseStyle]}>
          <View style={styles.logoCard}>
            <Feather name="activity" size={44} color={colors.primary} />
          </View>
        </Animated.View>

        {/* Tên thương hiệu & Khẩu hiệu */}
        <Text style={styles.brandTitle}>Smart Habit</Text>
        <View style={styles.subtitlePill}>
          <Text style={styles.subtitlePillText}>HABIT TRACKER & AI COACH</Text>
        </View>

        <Text style={styles.tagline}>
          Xây dựng kỷ luật nhỏ · Thay đổi lớn mỗi ngày ✨
        </Text>

        {/* Thanh trạng thái tải */}
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color="#FFFFFF" />
          <Text style={styles.loadingText}>Đang chuẩn bị không gian của bạn...</Text>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#7C5CFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 99999,
    overflow: 'hidden',
  },
  decorCircleTop: {
    position: 'absolute',
    top: -110,
    right: -90,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  decorCircleBottom: {
    position: 'absolute',
    bottom: -130,
    left: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  centerContent: {
    alignItems: 'center',
    maxWidth: 340,
  },
  logoHalo: {
    width: 112,
    height: 112,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 22,
  },
  logoCard: {
    width: 88,
    height: 88,
    borderRadius: radii.card + 6,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.floating,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  subtitlePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: radii.chip,
    marginBottom: 16,
  },
  subtitlePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1.4,
  },
  tagline: {
    fontSize: fontSizes.body,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 32,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(37, 35, 58, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.chip,
  },
  loadingText: {
    fontSize: fontSizes.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default BrandSplashOverlay;
