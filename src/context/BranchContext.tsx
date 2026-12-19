import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { branchesApi } from "@/api/branches.api";
import { useAuth } from "@/context/AuthContext";
import type { Branch } from "@/types/branches";

const STORAGE_KEY = "educrm_active_branch_id";

interface BranchContextValue {
  branches: Branch[];
  activeBranchId: string | null;
  activeBranch: Branch | null;
  loading: boolean;
  setActiveBranchId: (branchId: string | null) => void;
  refreshBranches: () => Promise<void>;
}

const BranchContext = createContext<BranchContextValue | undefined>(undefined);

export function BranchProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeBranchId, setActiveBranchIdState] = useState<string | null>(
    () => {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved && saved !== "all" ? saved : null;
    },
  );

  const refreshBranches = useCallback(async () => {
    if (!user) {
      setBranches([]);
      return;
    }
    setLoading(true);
    try {
      const data = await branchesApi.getBranches();
      setBranches(data);
      setActiveBranchIdState((prev) => {
        if (prev && !data.some((b) => b.id === prev)) {
          localStorage.removeItem(STORAGE_KEY);
          return null;
        }
        return prev;
      });
    } catch {
      setBranches([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshBranches();
  }, [refreshBranches]);

  const setActiveBranchId = useCallback((branchId: string | null) => {
    setActiveBranchIdState(branchId);
    if (branchId) {
      localStorage.setItem(STORAGE_KEY, branchId);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const activeBranch = useMemo(
    () => branches.find((b) => b.id === activeBranchId) ?? null,
    [branches, activeBranchId],
  );

  const value = useMemo<BranchContextValue>(
    () => ({
      branches,
      activeBranchId,
      activeBranch,
      loading,
      setActiveBranchId,
      refreshBranches,
    }),
    [
      branches,
      activeBranchId,
      activeBranch,
      loading,
      setActiveBranchId,
      refreshBranches,
    ],
  );

  return (
    <BranchContext.Provider value={value}>{children}</BranchContext.Provider>
  );
}

export function useBranch(): BranchContextValue {
  const ctx = useContext(BranchContext);
  if (!ctx) {
    throw new Error("useBranch must be used within BranchProvider");
  }
  return ctx;
}
