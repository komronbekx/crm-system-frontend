import type { EnrollmentStatus, Group } from "@/types/academics";

export interface GroupDetailStudent {
  enrollment_id: string;
  student_id: string;
  student_name: string;
  phone_number: string;
  status: EnrollmentStatus;
  discount: string;
  start_date: string;
  total_charged: string;
  total_paid: string;
  debt: string;
}

export interface GroupDetailLesson {
  id: string;
  lesson_date: string;
  start_time: string;
  end_time: string;
  present_count: number;
  absent_count: number;
}

export interface GroupDetail {
  group: Group;
  summary: {
    student_count: number;
    active_count: number;
    total_debt: string;
    lesson_count: number;
    attendance_rate: number;
  };
  students: GroupDetailStudent[];
  lessons: GroupDetailLesson[];
}
