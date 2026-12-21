import type { EnrollmentStatus, Student } from "@/types/academics";
import type { AttendanceStatus } from "@/types/attendance";
import type { PaymentMethod } from "@/types/finance";

export interface ProfileEnrollment {
  id: string;
  group_id: string;
  group_title: string;
  course_title: string;
  teacher_name: string;
  branch_name: string | null;
  status: EnrollmentStatus;
  discount: string;
  discount_note: string;
  start_date: string;
  end_date: string | null;
}

export interface ProfileCharge {
  id: string;
  group_title: string;
  for_month: string;
  amount: string;
  description: string;
  created_at: string;
}

export interface ProfilePayment {
  id: string;
  group_title: string;
  payment_type: PaymentMethod;
  amount: string;
  payment_date: string;
  status: "active" | "cancelled";
  created_at: string;
}

export interface ProfileAttendanceRecord {
  id: string;
  lesson_id: string;
  group_title: string;
  lesson_date: string;
  start_time: string;
  end_time: string;
  status: AttendanceStatus;
}

export interface StudentProfile {
  student: Student;
  has_account?: boolean;
  enrollments: ProfileEnrollment[];
  finance: {
    total_charged: string;
    total_paid: string;
    debt: string;
    charges: ProfileCharge[];
    payments: ProfilePayment[];
  };
  attendance: {
    total_lessons: number;
    present: number;
    absent_excused: number;
    absent_unexcused: number;
    attendance_rate: number;
    records: ProfileAttendanceRecord[];
  };
}
