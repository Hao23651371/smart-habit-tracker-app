import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Cấu hình toàn bộ ứng dụng Smart Habit Tracker
 */

// Cờ sử dụng Mock Data (luôn false vì dùng CSDL MongoDB thật)
export const USE_MOCK = false;

const RELEASE_API_BASE_URL = 'https://smart-habit-tracker-app.onrender.com/api';
const apiUrlOverride = process.env.EXPO_PUBLIC_API_URL;

/**
 * Tự động xác định URL Backend:
 * - Bản phát hành Android/iOS dùng Render, cả khi cập nhật qua EAS Update.
 * - Khi phát triển, dùng localhost trên web hoặc địa chỉ Metro trên thiết bị.
 */
function resolveApiBaseUrl(): string {
  if (apiUrlOverride) {
    return apiUrlOverride;
  }

  if (Platform.OS === 'web') {
    return 'http://localhost:8080/api';
  }

  if (!__DEV__) {
    return RELEASE_API_BASE_URL;
  }

  // Tự động phân giải IP cho thiết bị thật / máy ảo Android Studio khi chạy Local
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    if (Platform.OS === 'android' && (ip === 'localhost' || ip === '127.0.0.1')) {
      return 'http://10.0.2.2:8080/api';
    }
    return `http://${ip}:8080/api`;
  }

  // Fallback chuẩn cho máy ảo Android Studio kết nối localhost máy tính
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8080/api';
  }

  return 'http://localhost:8080/api';
}

export const API_BASE_URL = resolveApiBaseUrl();

// Dành thêm thời gian để Render khởi động khi ứng dụng kết nối tới máy chủ.
export const API_TIMEOUT = apiUrlOverride || API_BASE_URL === RELEASE_API_BASE_URL ? 60000 : 15000;
