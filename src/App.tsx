import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";

import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { AuthProvider } from "@/context/AuthContext";
import { LoginPage } from "@/pages/LoginPage";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { DashboardPage } from "@/pages/DashboardPage";
import { CoursesPage } from "./pages/CoursesPage";
import { StaffPage } from "./pages/StaffPage";
import { GroupsPage } from "@/pages/GroupsPage";
import { StudentsPage } from "@/pages/StudentsPage";
import { FinancePage } from "@/pages/FinancePage";
import { AttendancePage } from "@/pages/AttendancePage";



export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route element={<ProtectedRoute allowedRoles={["director", "admin", "accountant"]} />}>
                <Route path="/" element={<DashboardPage/>} />
                <Route path="/finance" element={<FinancePage />} />
              </Route>

<Route path="/courses" element={<CoursesPage />} />
<Route path="/groups" element={<GroupsPage />} />
<Route path="/students" element={<StudentsPage />} />
              <Route path="/attendance" element={<AttendancePage />} />

<Route element={<ProtectedRoute allowedRoles={["director", "admin"]} />}>
  <Route path="/staff" element={<StaffPage />} />
</Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}
