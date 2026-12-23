export interface Course {
  id: string;
  title: string;
  description: string;
  price: string;
  branch_id?: string | null;
  branch_name?: string | null;
  center_id: string;
  created_at: string;
}

export interface CoursePayload {
  title: string;
  description: string;
  price: string;
  branch_id?: string | null;
}

export interface StaffCreatePayload {
  full_name: string;
  phone_number: string;
  password: string;
  role: "ADMIN" | "TEACHER" | "ACCOUNTANT";
  branch_id?: string | null;
}

export interface Group {
  id: string;
  title: string;
  course_id: string;
  course_title: string;
  teacher_id: string;
  teacher_name: string;
  branch_id?: string | null;
  branch_name?: string | null;
  center_id: string;
  created_at: string;
}

export interface GroupPayload {
  title: string;
  course_id: string;
  teacher_id: string;
  branch_id?: string | null;
}

export interface Student {
  id: string;
  full_name: string;
  phone_number: string;
  branch_id?: string | null;
  branch_name?: string | null;
  center_id: string;
  created_at: string;
}

export interface StudentPayload {
  full_name: string;
  phone_number: string;
  branch_id?: string | null;
}

export type EnrollmentStatus = "active" | "frozen" | "left";

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  active: "Faol",
  frozen: "Muzlatilgan",
  left: "Ketgan",
};

export interface Enrollment {
  id: string;
  student_id: string;
  student_name: string;
  group_id: string;
  group_title: string;
  branch_id?: string | null;
  branch_name?: string | null;
  status: EnrollmentStatus;
  discount: string;
  discount_note: string;
  start_date: string;
  end_date: string | null;
  center_id: string;
  created_at: string;
}

export interface EnrollmentCreatePayload {
  student_id: string;
  group_id: string;
  discount: string;
  discount_note: string;
  start_date: string;
}

export interface EnrollmentUpdatePayload {
  status?: EnrollmentStatus;
  discount?: string;
  discount_note?: string;
}
