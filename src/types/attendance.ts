export type AttendanceStatus = "present" | "absent_excused" | "absent_unexcused";

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  present: "Keldi",
  absent_excused: "Sababli kelmadi",
  absent_unexcused: "Sababsiz kelmadi",
};

export interface Lesson {
  id: string;
  group_id: string;
  group_title: string;
  lesson_date: string;
  start_time: string;
  end_time: string;
  center_id: string;
  created_at: string;
}

export interface LessonCreatePayload {
  group_id: string;
  lesson_date: string;
  start_time: string;
  end_time: string;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  student_name: string;
  lesson_id: string;
  status: AttendanceStatus;
  center_id: string;
  created_at: string;
}

export interface AttendanceBulkPayload {
  items: Array<{
    student_id: string;
    status: AttendanceStatus;
  }>;
}
