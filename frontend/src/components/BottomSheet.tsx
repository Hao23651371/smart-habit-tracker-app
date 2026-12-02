import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { colors, radii, fontSizes, shadows } from '../theme/tokens';
import { useAppTheme } from '../theme/ThemeContext';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  title,
  children,
}) => {
  const { themeColors } = useAppTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaProvider style={styles.overlay}>
        {/* Nền tối phía sau: chạm vào để đóng BottomSheet */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetContainer}
          pointerEvents="box-none"
        >
          <SafeAreaView
            edges={['bottom', 'left', 'right']}
            style={[styles.sheetBody, { backgroundColor: themeColors.card }]}
          >
            {/* Thanh kéo trang trí */}
            <View style={styles.dragHandleContainer}>
              <View style={[styles.dragHandle, { backgroundColor: themeColors.border }]} />
            </View>

            {/* Header */}
            <View style={[styles.header, { borderBottomColor: themeColors.borderLight }]}>
              <Text style={[styles.title, { color: themeColors.textPrimary }]}>{title}</Text>
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Feather name="x" size={20} color={themeColors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Nội dung (hỗ trợ cuộn mượt mà không bị nuốt cử chỉ cảm ứng) */}
            <View style={styles.content}>{children}</View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </SafeAreaProvider>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(37, 35, 58, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheetContainer: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '88%',
  },
  sheetBody: {
    width: '100%',
    backgroundColor: colors.card,
    borderTopLeftRadius: radii.card + 4,
    borderTopRightRadius: radii.card + 4,
    paddingHorizontal: 20,
    paddingBottom: 24,
    maxHeight: '100%',
    ...shadows.floating,
  },
  dragHandleContainer: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 10,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    marginBottom: 16,
  },
  title: {
    fontSize: fontSizes.title3,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    width: '100%',
    flexShrink: 1,
  },
});

export default BottomSheet;
