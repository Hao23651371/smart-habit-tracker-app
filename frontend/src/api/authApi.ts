import apiClient from './client';
import { User, UserOnboarding } from '../types';
import { storage } from '../utils/storage';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthResponseData {
  token: string;
  user: User;
}

export const authApi = {
  /**
   * Đăng nhập tài khoản qua Backend Spring Boot (có fallback tự động khi Backend chưa bật)
   */
  async login(payload: LoginPayload): Promise<AuthResponseData> {
    const cleanInput = payload.email.trim().toLowerCase();
    const emailToSend = cleanInput.includes('@') ? cleanInput : `${cleanInput}@gmail.com`;

    try {
      const response = await apiClient.post<any>('/auth/login', {
        email: emailToSend,
        password: payload.password,
      });
      const raw = response.data;
      const authData = (raw && raw.data !== undefined) ? raw.data : raw;
      const resolvedId = authData.userId || authData.user?.id || authData.user?._id || `usr_${Date.now()}`;
      const resolvedName = authData.fullName || authData.user?.fullName || authData.user?.name || 'Người dùng';
      const resolvedEmail = authData.email || authData.user?.email || emailToSend;
      const resolvedAvatar = authData.avatar || authData.user?.avatar || authData.user?.avatarUrl;
      const resolvedOnboarding = authData.onboarding || authData.user?.onboarding || {
        completed: true,
        goals: [],
        level: 'moderate',
        reminderSlots: ['morning', 'evening'],
      };

      const user: User = {
        _id: resolvedId,
        id: resolvedId,
        name: resolvedName,
        fullName: resolvedName,
        email: resolvedEmail,
        avatarUrl: resolvedAvatar,
        avatar: resolvedAvatar,
        avatarColor: authData.avatarColor ?? authData.user?.avatarColor,
        bio: authData.bio ?? authData.user?.bio,
        role: authData.role || authData.user?.role || 'ROLE_USER',
        onboarding: resolvedOnboarding,
        settings: authData.user?.settings || {
          notificationsEnabled: true,
          theme: 'light',
          language: 'vi',
        },
        createdAt: authData.createdAt || authData.user?.createdAt || '',
      };
      const result: AuthResponseData = {
        token: authData.token,
        user,
      };
      await storage.setItem('token', result.token);
      await storage.setItem('user', JSON.stringify(result.user));
      return result;
    } catch (error: any) {
      // Nếu Backend chưa chạy hoặc lỗi mạng (Network Error)
      const isNetworkErr = !error.response || error.code === 'ERR_NETWORK' || error.message === 'Network Error';
      const isTestAccount =
        ['annguyen', 'annguyen@gmail.com', 'an.nguyen@gmail.com', 'an.nguyen@example.com'].includes(cleanInput) &&
        payload.password === 'password123';

      if (isNetworkErr && isTestAccount) {
        // Tự động cho phép đăng nhập tài khoản test mẫu ngay cả khi Backend chưa bật
        const demoUser: User = {
          _id: '6af67daaa89a708b3285ba4a',
          id: '6af67daaa89a708b3285ba4a',
          name: 'An Nguyễn',
          fullName: 'An Nguyễn',
          email: 'annguyen@gmail.com',
          avatarUrl: undefined,
          avatar: undefined,
          role: 'ROLE_USER',
          onboarding: {
            completed: true,
            goals: ['Rèn luyện sức khỏe', 'Đọc sách mỗi ngày'],
            level: 'moderate',
            reminderSlots: ['morning', 'evening'],
          },
          settings: {
            notificationsEnabled: true,
            theme: 'light',
            language: 'vi',
          },
          createdAt: new Date().toISOString(),
        };
        const demoToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbm5ndXllbkBnbWFpbC5jb20iLCJpZCI6IjZhZjY3ZGFhYTg5YTcwOGIzMjg1YmE0YSJ9.demo_token';
        await storage.setItem('token', demoToken);
        await storage.setItem('user', JSON.stringify(demoUser));
        return { token: demoToken, user: demoUser };
      }

      if (isNetworkErr) {
        throw new Error('Không thể kết nối đến máy chủ Backend (Network Error). Vui lòng khởi động Backend Spring Boot!');
      }

      throw error;
    }
  },

  /**
   * Đăng ký tài khoản mới qua Backend Spring Boot (lưu trực tiếp xuống MongoDB)
   */
  async register(payload: RegisterPayload): Promise<AuthResponseData> {
    const response = await apiClient.post<any>('/auth/register', payload);
    const raw = response.data;
    const authData = (raw && raw.data !== undefined) ? raw.data : raw;
    const resolvedId = authData.userId || authData.user?.id || authData.user?._id || `usr_${Date.now()}`;
    const resolvedName = authData.fullName || authData.user?.fullName || authData.user?.name || payload.fullName;
    const resolvedEmail = authData.email || authData.user?.email || payload.email;
    const resolvedAvatar = authData.avatar || authData.user?.avatar || authData.user?.avatarUrl;
    const rawOnboarding = authData.onboarding || authData.user?.onboarding;

    const user: User = {
      _id: resolvedId,
      id: resolvedId,
      name: resolvedName,
      fullName: resolvedName,
      email: resolvedEmail,
      avatarUrl: resolvedAvatar,
      avatar: resolvedAvatar,
      role: authData.role || authData.user?.role || 'ROLE_USER',
      onboarding: {
        completed: rawOnboarding?.completed ?? false,
        goals: rawOnboarding?.goals || [],
        priorityReason: rawOnboarding?.priorityReason,
        level: rawOnboarding?.level || 'moderate',
        reminderSlots: rawOnboarding?.reminderSlots || ['morning', 'evening'],
      },
      settings: authData.user?.settings || {
        notificationsEnabled: true,
        theme: 'light',
        language: 'vi',
      },
      createdAt: authData.createdAt || authData.user?.createdAt || '',
    };
    const result: AuthResponseData = {
      token: authData.token,
      user,
    };
    await storage.setItem('token', result.token);
    await storage.setItem('user', JSON.stringify(result.user));
    return result;
  },

  /**
   * Lưu thông tin Onboarding của người dùng mới xuống MongoDB
   */
  async saveOnboarding(onboarding: UserOnboarding, allowOffline = true): Promise<UserOnboarding> {
    let savedOnboarding = onboarding;
    const token = await storage.getItem('token');
    if (!token?.endsWith('.demo_token')) {
      try {
        const { data } = await apiClient.put('/auth/onboarding', onboarding);
        savedOnboarding = (data?.data ?? data)?.onboarding ?? onboarding;
        if (!allowOffline && onboarding.priorityReason && savedOnboarding.priorityReason !== onboarding.priorityReason) {
          throw new Error('Máy chủ chưa hỗ trợ lưu lý do cá nhân.');
        }
      } catch (error) {
        if (!allowOffline) throw error;
        console.warn('[authApi] saveOnboarding fallback local:', error);
      }
    }
    const userStr = await storage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr) as User;
      await storage.setItem('user', JSON.stringify({ ...user, onboarding: savedOnboarding }));
    }
    return savedOnboarding;
  },

  /**
   * Đăng xuất, xoá token khỏi thiết bị
   */
  async logout(): Promise<void> {
    await storage.removeItem('token');
    await storage.removeItem('user');
  },

  /**
   * Đổi mật khẩu tài khoản qua Backend Spring Boot
   */
  async changePassword(payload: { oldPassword: string; newPassword: string }): Promise<void> {
    await apiClient.post('/auth/change-password', payload);
  },

  /**
   * Lấy thông tin user đã lưu trong storage
   */
  async updateProfile(profile: { fullName: string; bio: string; avatarColor: string }): Promise<Partial<User>> {
    const token = await storage.getItem('token');
    const user = await authApi.getCurrentUser();
    if (!token || !user) throw new Error('Phiên đăng nhập không còn hiệu lực.');

    let saved = profile;
    if (!token.endsWith('.demo_token')) {
      const { data } = await apiClient.put('/auth/profile', profile);
      const response = data?.data ?? data;
      saved = {
        fullName: response.fullName,
        bio: response.bio ?? '',
        avatarColor: response.avatarColor ?? '',
      };
    }

    const current = await authApi.getCurrentUser();
    if (!current || current._id !== user._id) throw new Error('Tài khoản đã thay đổi.');
    const changes = { ...saved, name: saved.fullName };
    await storage.setItem('user', JSON.stringify({ ...current, ...changes }));
    return changes;
  },

  async getAccountProfile(): Promise<{ createdAt?: string | null }> {
    const { data } = await apiClient.get('/auth/me');
    return data?.data ?? data;
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const userStr = await storage.getItem('user');
      if (userStr) {
        return JSON.parse(userStr) as User;
      }
      return null;
    } catch {
      return null;
    }
  },
};

export default authApi;
