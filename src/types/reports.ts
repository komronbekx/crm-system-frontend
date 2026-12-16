export interface DashboardReport {
  total_students: number;
  active_enrollments: number;
  total_groups: number;
  total_revenue: string;
  cash_revenue: string;
  card_revenue: string;
  total_debt: string;
  debtors_count: number;
}

export interface GroupReportItem {
  group_id: string;
  group_title: string;
  course_title: string;
  teacher_name: string;
  active_students_count: number;
  lessons_count: number;
  attendance_rate: string;
}
