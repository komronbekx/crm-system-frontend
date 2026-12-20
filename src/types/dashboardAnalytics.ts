export interface RevenueTrendPoint {
  month: string;
  label: string;
  cash: string;
  card: string;
  total: string;
}

export interface LeadsFunnel {
  total: number;
  new: number;
  contacted: number;
  trial: number;
  enrolled: number;
  lost: number;
  conversion_rate: number;
}

export interface TodayLessonItem {
  id: string;
  group_id: string;
  group_title: string;
  course_title: string;
  teacher_name: string;
  start_time: string;
  end_time: string;
}

export interface TopDebtorItem {
  enrollment_id: string;
  student_id: string;
  student_name: string;
  group_id: string;
  group_title: string;
  debt_amount: string;
}

export interface DashboardAnalytics {
  revenue_trend: RevenueTrendPoint[];
  leads_funnel: LeadsFunnel;
  today_lessons: TodayLessonItem[];
  top_debtors: TopDebtorItem[];
}
