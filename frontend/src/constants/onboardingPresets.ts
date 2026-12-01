import { HabitFrequency, HabitGoalType, HabitTimeSlot } from '../types';

export interface OnboardingGoalOption {
  id: string;
  categoryCode: string;
  label: string;
  description: string;
  icon: string;
  color: string;
}

export interface OnboardingLevelOption {
  id: 'gentle' | 'moderate' | 'challenging';
  label: string;
  subtitle: string;
  recommendedCount: number;
  icon: string;
  badge?: string;
}

export interface OnboardingSlotOption {
  id: HabitTimeSlot;
  label: string;
  range: string;
  icon: string;
}

export interface OnboardingHabitTemplate {
  id: string;
  title: string;
  description: string;
  categoryCode: string;
  icon: string;
  color: string;
  frequency: HabitFrequency;
  daysOfWeek: number[];
  timeSlot: HabitTimeSlot;
  reminderTime: string;
  goalType: HabitGoalType;
  targetValue: number;
  unit: string;
}

export const ONBOARDING_GOALS: OnboardingGoalOption[] = [
  {
    id: 'health',
    categoryCode: 'health',
    label: 'Rèn luyện sức khỏe',
    description: 'Uống đủ nước, vận động nhẹ và giữ cơ thể tràn năng lượng',
    icon: 'heart',
    color: '#22C55E',
  },
  {
    id: 'study',
    categoryCode: 'study',
    label: 'Học tập & phát triển',
    description: 'Đọc sách mỗi ngày, học ngoại ngữ và trau dồi kiến thức',
    icon: 'book-open',
    color: '#7C5CFC',
  },
  {
    id: 'sleep',
    categoryCode: 'sleep',
    label: 'Ngủ ngon & hồi phục',
    description: 'Đi ngủ đúng giờ, hạn chế màn hình trước khi ngủ',
    icon: 'moon',
    color: '#6366F1',
  },
  {
    id: 'mind',
    categoryCode: 'mind',
    label: 'Tinh thần & thư giãn',
    description: 'Thiền định, viết nhật ký biết ơn và giảm căng thẳng',
    icon: 'sun',
    color: '#F59E0B',
  },
  {
    id: 'work',
    categoryCode: 'work',
    label: 'Tăng năng suất',
    description: 'Lập danh sách việc quan trọng và làm việc tập trung sâu',
    icon: 'briefcase',
    color: '#0EA5E9',
  },
  {
    id: 'finance',
    categoryCode: 'finance',
    label: 'Quản lý tài chính',
    description: 'Ghi chép chi tiêu hằng ngày và tiết kiệm có kế hoạch',
    icon: 'credit-card',
    color: '#14B8A6',
  },
];

export const ONBOARDING_LEVELS: OnboardingLevelOption[] = [
  {
    id: 'gentle',
    label: 'Nhẹ nhàng',
    subtitle: 'Bắt đầu với 2–3 thói quen nhỏ, dễ tạo đà không áp lực',
    recommendedCount: 3,
    icon: 'feather',
    badge: 'Khuyên dùng',
  },
  {
    id: 'moderate',
    label: 'Vừa phải',
    subtitle: 'Duy trì đều đặn 4–5 thói quen cân bằng trong ngày',
    recommendedCount: 4,
    icon: 'trending-up',
  },
  {
    id: 'challenging',
    label: 'Thử thách',
    subtitle: 'Xây dựng kỷ luật cao với 6+ thói quen toàn diện',
    recommendedCount: 6,
    icon: 'zap',
  },
];

export const ONBOARDING_SLOTS: OnboardingSlotOption[] = [
  { id: 'morning', label: 'Buổi sáng', range: '06:00 - 11:00', icon: 'sunrise' },
  { id: 'noon', label: 'Buổi trưa', range: '11:00 - 14:00', icon: 'sun' },
  { id: 'afternoon', label: 'Buổi chiều', range: '14:00 - 18:00', icon: 'sunset' },
  { id: 'evening', label: 'Buổi tối', range: '18:00 - 23:00', icon: 'moon' },
];

export const ONBOARDING_HABIT_TEMPLATES: OnboardingHabitTemplate[] = [
  // Sức khỏe (health)
  {
    id: 'tpl_water_morning',
    title: 'Uống 500ml nước ấm sau khi thức dậy',
    description: 'Khởi động trao đổi chất và giúp cơ thể tỉnh táo ngay buổi sáng',
    categoryCode: 'health',
    icon: 'droplet',
    color: '#22C55E',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'morning',
    reminderTime: '07:00',
    goalType: 'check',
    targetValue: 1,
    unit: 'lần',
  },
  {
    id: 'tpl_walk_15',
    title: 'Đi bộ nhanh 15 phút',
    description: 'Vận động nhẹ giúp tăng cường sức bền và lưu thông máu',
    categoryCode: 'health',
    icon: 'activity',
    color: '#0EA5E9',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'afternoon',
    reminderTime: '17:00',
    goalType: 'duration',
    targetValue: 15,
    unit: 'phút',
  },
  {
    id: 'tpl_stretch_noon',
    title: 'Giãn cơ 5 phút giữa ngày',
    description: 'Thả lỏng cổ vai gáy sau thời gian ngồi học và làm việc',
    categoryCode: 'health',
    icon: 'heart',
    color: '#22C55E',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'noon',
    reminderTime: '12:00',
    goalType: 'duration',
    targetValue: 5,
    unit: 'phút',
  },

  // Học tập (study)
  {
    id: 'tpl_vocab_10',
    title: 'Học 10 từ vựng tiếng Anh mới',
    description: 'Tích lũy vốn từ mỗi ngày theo phương pháp lặp lại ngắt quãng',
    categoryCode: 'study',
    icon: 'book-open',
    color: '#7C5CFC',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'morning',
    reminderTime: '08:00',
    goalType: 'count',
    targetValue: 10,
    unit: 'từ',
  },
  {
    id: 'tpl_read_book',
    title: 'Đọc sách 15 phút trước khi ngủ',
    description: 'Mở rộng tư duy và giúp tâm trí thư giãn cuối ngày',
    categoryCode: 'study',
    icon: 'book-open',
    color: '#7C5CFC',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'evening',
    reminderTime: '21:30',
    goalType: 'duration',
    targetValue: 15,
    unit: 'phút',
  },
  {
    id: 'tpl_review_notes',
    title: 'Ôn tập lại kiến thức trong ngày 10 phút',
    description: 'Củng cố trí nhớ dài hạn sau giờ học hoặc làm việc',
    categoryCode: 'study',
    icon: 'zap',
    color: '#7C5CFC',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'afternoon',
    reminderTime: '16:30',
    goalType: 'duration',
    targetValue: 10,
    unit: 'phút',
  },

  // Giấc ngủ (sleep)
  {
    id: 'tpl_no_phone',
    title: 'Không dùng điện thoại 30 phút trước ngủ',
    description: 'Giảm ánh sáng xanh giúp dễ vào giấc và ngủ sâu hơn',
    categoryCode: 'sleep',
    icon: 'moon',
    color: '#6366F1',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'evening',
    reminderTime: '22:00',
    goalType: 'check',
    targetValue: 1,
    unit: 'lần',
  },
  {
    id: 'tpl_sleep_23',
    title: 'Đi ngủ đúng giờ trước 23:00',
    description: 'Duy trì đồng hồ sinh học ổn định để sáng dậy không mệt mỏi',
    categoryCode: 'sleep',
    icon: 'moon',
    color: '#6366F1',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'evening',
    reminderTime: '22:45',
    goalType: 'check',
    targetValue: 1,
    unit: 'lần',
  },
  {
    id: 'tpl_power_nap',
    title: 'Chợp mắt nghỉ trưa 20 phút',
    description: 'Tái tạo sự tập trung cho buổi chiều làm việc hiệu quả',
    categoryCode: 'sleep',
    icon: 'coffee',
    color: '#6366F1',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'noon',
    reminderTime: '12:30',
    goalType: 'duration',
    targetValue: 20,
    unit: 'phút',
  },

  // Tinh thần (mind)
  {
    id: 'tpl_meditate_5',
    title: 'Thiền hít thở sâu 5 phút',
    description: 'Làm dịu tâm trí và giảm căng thẳng hiệu quả',
    categoryCode: 'mind',
    icon: 'sun',
    color: '#F59E0B',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'morning',
    reminderTime: '07:15',
    goalType: 'duration',
    targetValue: 5,
    unit: 'phút',
  },
  {
    id: 'tpl_gratitude',
    title: 'Viết 3 điều biết ơn cuối ngày',
    description: 'Nuôi dưỡng tư duy tích cực và ghi nhận thành quả nhỏ mỗi ngày',
    categoryCode: 'mind',
    icon: 'heart',
    color: '#F59E0B',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'evening',
    reminderTime: '21:00',
    goalType: 'check',
    targetValue: 1,
    unit: 'lần',
  },

  // Công việc & Năng suất (work)
  {
    id: 'tpl_top3_tasks',
    title: 'Lập danh sách 3 việc quan trọng nhất',
    description: 'Xác định ưu tiên rõ ràng ngay từ đầu buổi sáng',
    categoryCode: 'work',
    icon: 'activity',
    color: '#0EA5E9',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'morning',
    reminderTime: '08:15',
    goalType: 'check',
    targetValue: 1,
    unit: 'lần',
  },
  {
    id: 'tpl_deep_work',
    title: 'Tập trung sâu 25 phút không mạng xã hội',
    description: 'Áp dụng kỹ thuật Pomodoro để hoàn thành việc khó nhanh hơn',
    categoryCode: 'work',
    icon: 'zap',
    color: '#0EA5E9',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'afternoon',
    reminderTime: '14:30',
    goalType: 'duration',
    targetValue: 25,
    unit: 'phút',
  },

  // Tài chính (finance)
  {
    id: 'tpl_log_expense',
    title: 'Ghi chép chi tiêu trong ngày',
    description: 'Kiểm soát dòng tiền cá nhân rõ ràng chỉ trong 2 phút mỗi tối',
    categoryCode: 'finance',
    icon: 'coffee',
    color: '#14B8A6',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'evening',
    reminderTime: '20:30',
    goalType: 'check',
    targetValue: 1,
    unit: 'lần',
  },
  {
    id: 'tpl_no_impulse',
    title: 'Không mua sắm bốc đồng trong ngày',
    description: 'Tập thói quen cân nhắc 24h trước các khoản chi không thiết yếu',
    categoryCode: 'finance',
    icon: 'zap',
    color: '#14B8A6',
    frequency: 'daily',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    timeSlot: 'noon',
    reminderTime: '13:00',
    goalType: 'check',
    targetValue: 1,
    unit: 'lần',
  },
];
