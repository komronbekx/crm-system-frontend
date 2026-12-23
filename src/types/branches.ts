export interface Branch {
  id: string;
  center_id: string;
  name: string;
  address: string;
  phone_number: string;
  is_active: boolean;
  created_at: string;
}

export interface BranchCreatePayload {
  name: string;
  address?: string;
  phone_number?: string;
}

export interface BranchUpdatePayload {
  name?: string;
  address?: string;
  phone_number?: string;
  is_active?: boolean;
}
