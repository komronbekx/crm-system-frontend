export type UserRole =
  | "director"
  | "admin"
  | "teacher"
  | "accountant"
  | "student";

export interface UserProfile {
  id: string;
  full_name: string;
  phone_number: string;
  role: UserRole;
  center_id: string | null;
  created_at: string;
  branch_id?: string | null;
  branch_name?: string | null;
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export const ROLE_LABELS: Record<UserRole, string> = {
  director: "Direktor",
  admin: "Administrator",
  teacher: "O'qituvchi",
  accountant: "Buxgalter",
  student: "O'quvchi",
};
