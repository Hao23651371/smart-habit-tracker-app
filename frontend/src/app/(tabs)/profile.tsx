import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import {
  ScreenContainer,
  AppHeader,
  StatCard,
  BottomSheet,
  TextField,
  PrimaryButton,
} from '../../components';
import { colors, radii, fontSizes, shadows } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { logout, updateUser } from '../../store/authSlice';
import { authApi } from '../../api/authApi';
import { useStats } from '../../hooks/useStats';
import { useAchievements } from '../../hooks/useAchievements';
import { ProfilePriorities } from '../../components/ProfilePriorities';

const AVATAR_COLORS = [
  { label: 'Mặc định', value: '' },
  { label: 'Tím', value: '#6D28D9' },
  { label: 'Xanh dương', value: '#0369A1' },
  { label: 'Xanh lá', value: '#047857' },
  { label: 'Hồng', value: '#BE185D' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, token, isLoading: isAuthLoading } = useAppSelector((state) => state.auth);
  const { stats } = useStats();
  const { achievements, userAchievements, isUnlocked, getProgress, isLoading: badgesLoading } = useAchievements();
  const accountQuery = useQuery({
    queryKey: ['profile-account', user?._id],
    queryFn: authApi.getAccountProfile,
    enabled: Boolean(user && token && !token.endsWith('.demo_token')),
    retry: false,
  });

  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [editedName, setEditedName] = useState(user?.name || user?.fullName || '');
  const [editedBio, setEditedBio] = useState('');
  const [editedAvatarColor, setEditedAvatarColor] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [showAchievementBoard, setShowAchievementBoard] = useState(false);

  const displayName = user?.name || user?.fullName || 'Người dùng';
  const avatarUri = user?.avatarUrl || user?.avatar;
  const createdAt = accountQuery.data?.createdAt;
  const joinedDate = createdAt ? new Date(createdAt) : null;
  const recentAchievements = [...userAchievements]
    .sort((a, b) => (Date.parse(b.unlockedAt) || 0) - (Date.parse(a.unlockedAt) || 0))
    .flatMap((entry) => {
      const achievement = entry.achievement ?? achievements.find((item) => item._id === entry.achievementId);
      return achievement ? [achievement] : [];
    })
    .slice(0, 4);
  const firstBadge = achievements.find((achievement) => achievement.code === 'FIRST_HABIT');

  const handleSaveProfile = async () => {
    if (!user || isSavingProfile) return;
    if (!editedName.trim()) {
      setProfileError('Nhập họ và tên của bạn.');
      return;
    }
    setIsSavingProfile(true);
    setProfileError('');
    try {
      const changes = await authApi.updateProfile({
        fullName: editedName.trim(),
        bio: editedBio.trim(),
        avatarColor: editedAvatarColor,
      });
      dispatch(updateUser(changes));
      setEditProfileVisible(false);
    } catch {
      setProfileError('Chưa lưu được hồ sơ. Vui lòng thử lại.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleConfirmLogout = async () => {
    setLogoutModalVisible(false);
    await authApi.logout();
    dispatch(logout());
    router.replace('/(auth)/login');
  };

  if (!user) {
    return (
      <ScreenContainer>
        <AppHeader title="Hồ sơ cá nhân" />
        <Text style={styles.profileEmail}>
          {isAuthLoading ? 'Đang tải hồ sơ…' : 'Vui lòng đăng nhập để xem hồ sơ.'}
        </Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <AppHeader title="Hồ sơ cá nhân" />

      {/* 1. Avatar tròn, họ tên, email, ngày tham gia */}
      <View style={styles.profileHeaderCard}>
        <View style={styles.avatarRow}>
          {avatarUri && !user.avatarColor ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, user.avatarColor ? { backgroundColor: user.avatarColor } : null]}>
              <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
            </View>
          )}

          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profileEmail}>{user.email}</Text>
            {joinedDate && Number.isFinite(joinedDate.getTime()) && (
              <Text style={styles.joinDateText}>
                Tham gia từ {joinedDate.toLocaleDateString('vi-VN')}
              </Text>
            )}
          </View>
        </View>
        {Boolean(user.bio) && <Text style={styles.profileBio}>{user.bio}</Text>}

        <TouchableOpacity
          style={styles.editProfileBtn}
          onPress={() => {
            setEditedName(displayName);
            setEditedBio(user.bio ?? '');
            setEditedAvatarColor(user.avatarColor ?? '');
            setProfileError('');
            setEditProfileVisible(true);
          }}
        >
          <Feather name="edit-2" size={14} color={colors.primary} style={{ marginRight: 6 }} />
          <Text style={styles.editProfileText}>Chỉnh sửa hồ sơ</Text>
        </TouchableOpacity>
      </View>

      <ProfilePriorities key={user._id} onboarding={user.onboarding} />

      {/* 2. Lưới 4 StatCard */}
      <View style={styles.statsGrid}>
        <View style={styles.statsGridRow}>
          <StatCard
            label="Tổng thói quen"
            value={stats?.totalHabits ?? 0}
            icon="list"
            color={colors.primary}
          />
          <StatCard
            label="Lần hoàn thành"
            value={stats?.totalCompleted ?? 0}
            icon="check-circle"
            color={colors.success}
          />
        </View>
        <View style={styles.statsGridRow}>
          <StatCard
            label="Streak kỷ lục"
            value={`🔥 ${stats?.longestStreak ?? 0}`}
            icon="zap"
            color={colors.warning}
          />
          <StatCard
            label="Tỉ lệ duy trì"
            value={`${stats?.completionRate ?? 0}%`}
            icon="pie-chart"
            color="#8B5CF6"
          />
        </View>
      </View>


      {/* 3. Thẻ Thành tích (Huy hiệu gần nhất + Xem tất cả) */}
      <View style={styles.sectionCard}>
        <TouchableOpacity
          style={styles.sectionCardHeader}
          onPress={() => router.push('/achievements' as any)}
          activeOpacity={0.7}
        >
          <View style={styles.sectionTitleRow}>
            <Feather name="award" size={18} color={colors.primary} style={{ marginRight: 6 }} />
            <Text style={styles.sectionCardTitle}>Thành tích đã đạt</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.viewAllLink}>
              Xem tất cả ({userAchievements.length}/{achievements.length})
            </Text>
            <Feather name="chevron-right" size={16} color={colors.primary} style={{ marginLeft: 2 }} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.recentBadgesRow}
          onPress={() => setShowAchievementBoard(true)}
          activeOpacity={0.8}
        >
          {recentAchievements.map((achievement) => (
            <View key={achievement._id} style={styles.badgeMiniCol}>
              <View style={[styles.badgeMiniCircle, styles.badgeMiniUnlocked]}>
                <Feather name={(achievement.icon as keyof typeof Feather.glyphMap) || 'award'} size={18} color="#FFFFFF" />
              </View>
              <Text style={styles.badgeMiniName} numberOfLines={1}>{achievement.name}</Text>
            </View>
          ))}
          {recentAchievements.length === 0 && (
            <Text style={styles.profileEmail}>
              {badgesLoading
                ? 'Đang tải huy hiệu…'
                : firstBadge
                  ? `Huy hiệu đầu tiên · ${firstBadge.name}. ${firstBadge.description}`
                  : 'Chưa có huy hiệu đã mở khóa.'}
            </Text>
          )}
        </TouchableOpacity>
      </View>


      {/* 5. Menu tuỳ chọn */}
      <View style={styles.menuContainer}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/settings' as any)}
        >
          <View style={[styles.menuIconBox, { backgroundColor: colors.primaryLight }]}>
            <Feather name="settings" size={18} color={colors.primary} />
          </View>
          <Text style={styles.menuItemText}>Cài đặt ứng dụng</Text>
          <Feather name="chevron-right" size={18} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => Alert.alert('Trợ giúp', 'Liên hệ hỗ trợ: support@smarthabit.app')}
        >
          <View style={[styles.menuIconBox, { backgroundColor: '#FEF3C7' }]}>
            <Feather name="help-circle" size={18} color="#D97706" />
          </View>
          <Text style={styles.menuItemText}>Trợ giúp & Phản hồi</Text>
          <Feather name="chevron-right" size={18} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuItem, { borderBottomWidth: 0 }]}
          onPress={() => setLogoutModalVisible(true)}
        >
          <View style={[styles.menuIconBox, { backgroundColor: '#FEE2E2' }]}>
            <Feather name="log-out" size={18} color="#EF4444" />
          </View>
          <Text style={[styles.menuItemText, { color: '#EF4444' }]}>Đăng xuất</Text>
          <Feather name="chevron-right" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <BottomSheet
        visible={editProfileVisible}
        onClose={() => { if (!isSavingProfile) setEditProfileVisible(false); }}
        title="Chỉnh sửa hồ sơ"
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.profileForm}>
          <TextField
            label="Họ và tên"
            value={editedName}
            onChangeText={setEditedName}
            leftIcon="user"
            editable={!isSavingProfile}
            maxLength={80}
          />
          <TextField
            label="Giới thiệu bản thân (không bắt buộc)"
            value={editedBio}
            onChangeText={setEditedBio}
            placeholder="Một vài dòng về bạn"
            editable={!isSavingProfile}
            maxLength={160}
            multiline
          />
          <Text style={styles.profileFormLabel}>Màu ảnh đại diện chữ cái</Text>
          <View style={styles.avatarChoices}>
            {AVATAR_COLORS.map(({ label, value }) => {
              const selected = value === editedAvatarColor;
              return (
                <TouchableOpacity
                  key={label}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ checked: selected, disabled: isSavingProfile }}
                  disabled={isSavingProfile}
                  onPress={() => setEditedAvatarColor(value)}
                  style={[styles.avatarChoice, { backgroundColor: value || colors.primary }]}
                >
                  {selected
                    ? <Feather name="check" size={17} color="#FFFFFF" />
                    : <Text style={styles.avatarChoiceLetter}>{editedName.trim().charAt(0).toUpperCase() || 'A'}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
          {Boolean(profileError) && <Text accessibilityRole="alert" style={styles.profileError}>{profileError}</Text>}
          <PrimaryButton
            title="Lưu thay đổi"
            onPress={handleSaveProfile}
            loading={isSavingProfile}
            style={{ marginTop: 8 }}
          />
        </ScrollView>
      </BottomSheet>

      {/* BottomSheet Xác nhận Đăng xuất */}
      <BottomSheet
        visible={logoutModalVisible}
        onClose={() => setLogoutModalVisible(false)}
        title="Xác nhận đăng xuất"
      >
        <View style={{ gap: 14, paddingVertical: 8, alignItems: 'center' }}>
          <Text style={{ fontSize: fontSizes.body, color: colors.textSecondary, textAlign: 'center' }}>
            Bạn có chắc chắn muốn đăng xuất khỏi tài khoản trên thiết bị này không?
          </Text>
          <View style={{ flexDirection: 'row', gap: 12, width: '100%', marginTop: 8 }}>
            <TouchableOpacity
              style={styles.cancelLogoutBtn}
              onPress={() => setLogoutModalVisible(false)}
            >
              <Text style={styles.cancelLogoutText}>Huỷ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmLogoutBtn}
              onPress={handleConfirmLogout}
            >
              <Text style={styles.confirmLogoutText}>Đăng xuất</Text>
            </TouchableOpacity>
          </View>
        </View>
      </BottomSheet>
      {/* BottomSheet: Bảng thành tích & Hướng dẫn ràng buộc Streak */}
      <BottomSheet
        visible={showAchievementBoard}
        onClose={() => setShowAchievementBoard(false)}
        title="🏆 Bảng thành tích của bạn"
      >
        <ScrollView style={{ maxHeight: 490 }} showsVerticalScrollIndicator={false}>
          {/* Card tóm tắt tiến độ */}
          <View style={styles.achModalSummaryCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.achModalSummaryTitle}>
                Đã mở khoá {userAchievements.length}/{achievements.length} huy hiệu
              </Text>
              <Text style={styles.achModalSummarySub}>
                {Math.round((userAchievements.length / (achievements.length || 1)) * 100)}% toàn bộ chặng đường
              </Text>
            </View>
            <View style={styles.achModalFireBox}>
              <Text style={{ fontSize: 18 }}>🔥</Text>
              <Text style={styles.achModalFireNum}>
                {stats?.longestStreak ?? 0}
              </Text>
              <Text style={styles.achModalFireLabel}>Streak kỷ lục</Text>
            </View>
          </View>

          {/* Banner hướng dẫn ràng buộc Streak & Thành tích nước */}
          <View style={styles.achRuleBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
              <Feather name="info" size={14} color="#D97706" style={{ marginRight: 6 }} />
              <Text style={styles.achRuleTitle}>Quy tắc Streak & Điều kiện mở khoá:</Text>
            </View>
            <Text style={styles.achRuleDesc}>
              • <Text style={{ fontWeight: '700' }}>Ràng buộc Streak:</Text> Dưới 3 ngày liên tiếp (1, 2) chưa tính streak. Bạn cần đạt từ ngày thứ 3 liên tục trở lên để kích hoạt ngọn lửa Streak 🔥.
            </Text>
            <Text style={styles.achRuleDesc}>
              • <Text style={{ fontWeight: '700' }}>Huy hiệu Nước & Chuỗi 12 ngày:</Text> Duy trì chuỗi từ 10 - 12 ngày liên tục thực hiện thói quen uống nước ấm / học bài để mở khoá huy hiệu "Kiện tướng uống nước" và "Chuỗi vàng 12 ngày"!
            </Text>
          </View>

          {/* Danh sách toàn bộ huy hiệu */}
          <View style={{ gap: 10, marginTop: 8 }}>
            {achievements.map((ach) => {
              const { current, target, percent, isUnlocked: achUnlocked } = getProgress(ach);
              return (
                <View
                  key={ach._id}
                  style={[
                    styles.achItemCard,
                    achUnlocked ? styles.achItemUnlocked : styles.achItemLocked,
                  ]}
                >
                  <View
                    style={[
                      styles.achItemIconBox,
                      achUnlocked ? styles.achItemIconUnlocked : styles.achItemIconLocked,
                    ]}
                  >
                    <Feather
                      name={achUnlocked ? (ach.icon as any) || 'award' : 'lock'}
                      size={20}
                      color={achUnlocked ? '#FFFFFF' : colors.textMuted}
                    />
                  </View>

                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={[styles.achItemName, achUnlocked && { color: colors.textPrimary }]}>
                        {ach.name}
                      </Text>
                      {achUnlocked ? (
                        <View style={styles.achDoneBadge}>
                          <Feather name="check" size={11} color="#16A34A" />
                          <Text style={styles.achDoneBadgeText}>Đã mở</Text>
                        </View>
                      ) : (
                        <Text style={styles.achProgressText}>
                          {current}/{target}
                        </Text>
                      )}
                    </View>
                    <Text style={styles.achItemDesc}>{ach.description}</Text>

                    {!achUnlocked && (
                      <View style={styles.achBarBg}>
                        <View style={[styles.achBarFill, { width: `${percent}%` }]} />
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: 20 }}>
            <TouchableOpacity
              style={styles.achFullPageBtn}
              onPress={() => {
                setShowAchievementBoard(false);
                router.push('/achievements' as any);
              }}
            >
              <Feather name="external-link" size={14} color={colors.primary} style={{ marginRight: 6 }} />
              <Text style={styles.achFullPageText}>Xem trang chi tiết</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.achCloseBtn}
              onPress={() => setShowAchievementBoard(false)}
            >
              <Text style={styles.achCloseText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </BottomSheet>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profileBio: { color: colors.textSecondary, fontSize: fontSizes.body, marginTop: 12 },
  profileForm: { gap: 12, paddingVertical: 6 },
  profileFormLabel: { color: colors.textPrimary, fontWeight: '600' },
  avatarChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  avatarChoice: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatarChoiceLetter: { color: '#FFFFFF', fontWeight: '700' },
  profileError: { color: colors.missed },
  profileHeaderCard: {
    backgroundColor: colors.card,
    borderRadius: radii.card,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    ...shadows.card,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.border,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  profileName: {
    fontSize: fontSizes.title2,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  profileEmail: {
    fontSize: fontSizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  joinDateText: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 10,
    borderRadius: radii.button,
  },
  editProfileText: {
    fontSize: fontSizes.caption + 1,
    fontWeight: '700',
    color: colors.primary,
  },
  statsGrid: {
    gap: 12,
    marginBottom: 16,
  },
  statsGridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  sectionCard: {
    backgroundColor: colors.card,
    borderRadius: radii.card,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    ...shadows.card,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionCardTitle: {
    fontSize: fontSizes.body + 1,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  viewAllLink: {
    fontSize: fontSizes.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  recentBadgesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  badgeMiniCol: {
    alignItems: 'center',
    width: '22%',
  },
  badgeMiniCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  badgeMiniUnlocked: {
    backgroundColor: colors.primary,
    ...shadows.card,
  },
  badgeMiniName: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  menuContainer: {
    backgroundColor: colors.card,
    borderRadius: radii.card,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 24,
    ...shadows.card,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuItemText: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  cancelLogoutBtn: {
    flex: 1,
    height: 46,
    borderRadius: radii.button,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelLogoutText: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  confirmLogoutBtn: {
    flex: 1,
    height: 46,
    borderRadius: radii.button,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmLogoutText: {
    fontSize: fontSizes.body,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  achModalSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F3FF',
    borderRadius: radii.button,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    marginBottom: 12,
  },
  achModalSummaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  achModalSummarySub: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  achModalFireBox: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  achModalFireNum: {
    fontSize: 16,
    fontWeight: '700',
    color: '#D97706',
  },
  achModalFireLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#B45309',
  },
  achRuleBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: radii.button,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 14,
  },
  achRuleTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B45309',
  },
  achRuleDesc: {
    fontSize: 12,
    color: '#92400E',
    lineHeight: 18,
    marginTop: 2,
  },
  achItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: '#FFFFFF',
  },
  achItemUnlocked: {
    backgroundColor: '#FFFFFF',
    borderColor: '#C7D2FE',
  },
  achItemLocked: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
    opacity: 0.85,
  },
  achItemIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  achItemIconUnlocked: {
    backgroundColor: colors.primary,
  },
  achItemIconLocked: {
    backgroundColor: '#E5E7EB',
  },
  achItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    flex: 1,
  },
  achDoneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.chip,
    gap: 3,
  },
  achDoneBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  achProgressText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  achItemDesc: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 3,
    lineHeight: 15,
  },
  achBarBg: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    marginTop: 6,
    overflow: 'hidden',
  },
  achBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  achFullPageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  achFullPageText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  achCloseBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: radii.button,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  achCloseText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
