export interface Course {
  id: string;
  title: string;
  description: string;
  price: string;
  center_id: string;
  created_at: string;
}

export interface CoursePayload {
  title: string;
  description: string;
  price: string;
}

export interface StaffCreatePayload {
  full_name: string;
  phone_number: string;
  password: string;
  role: "ADMIN" | "TEACHER" | "ACCOUNTANT";
}
