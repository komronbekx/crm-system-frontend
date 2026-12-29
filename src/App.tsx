import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";

import { AppLayout } from "@/components/layout/AppLayout";
import { AuthProvider } from "@/context/AuthContext";
import { BranchProvider } from "@/context/BranchContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { AiChatPage } from "@/pages/AiChatPage";
import { AnnouncementsPage } from "@/pages/AnnouncementsPage";
import { AttendancePage } from "@/pages/AttendancePage";
import { BranchesPage } from "@/pages/BranchesPage";
import { CoursesPage } from "@/pages/CoursesPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { FinancePage } from "@/pages/FinancePage";
import { GroupDetailPage } from "@/pages/GroupDetailPage";
import { GroupsPage } from "@/pages/GroupsPage";
import { LandingPage } from "@/pages/LandingPage";
import { LeadsPage } from "@/pages/LeadsPage";
import { LegalPage } from "@/pages/LegalPage";
import { LoginPage } from "@/pages/LoginPage";
import { PublicApplyPage } from "@/pages/PublicApplyPage";
import { SalariesPage } from "@/pages/SalariesPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { StaffPage } from "@/pages/StaffPage";
import { StudentPortalPage } from "@/pages/StudentPortalPage";
import { StudentProfilePage } from "@/pages/StudentProfilePage";
import { StudentsPage } from "@/pages/StudentsPage";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { initDynamicFavicon } from "@/utils/favicon";

export default function App() {
  useEffect(() => initDynamicFavicon(), []);

  return (
    <LanguageProvider>
      <AuthProvider>
        <BranchProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/apply/:apiKey" element={<PublicApplyPage />} />
              <Route path="/privacy" element={<LegalPage type="privacy" />} />
              <Route path="/terms" element={<LegalPage type="terms" />} />
              <Route path="/cookies" element={<LegalPage type="cookies" />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/settings" element={<SettingsPage />} />

                  <Route
                    element={
                      <ProtectedRoute
                        allowedRoles={["director", "admin", "accountant"]}
                      />
                    }
                  >
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/finance" element={<FinancePage />} />
                  </Route>

                  <Route
                    element={
                      <ProtectedRoute
                        allowedRoles={["director", "accountant", "teacher"]}
                      />
                    }
                  >
                    <Route path="/salaries" element={<SalariesPage />} />
                  </Route>

                  <Route
                    element={
                      <ProtectedRoute
                        allowedRoles={[
                          "director",
                          "admin",
                          "teacher",
                          "accountant",
                        ]}
                      />
                    }
                  >
                    <Route path="/ai-chat" element={<AiChatPage />} />
                    <Route path="/courses" element={<CoursesPage />} />
                    <Route path="/groups" element={<GroupsPage />} />
                    <Route path="/groups/:id" element={<GroupDetailPage />} />
                    <Route path="/students" element={<StudentsPage />} />
                    <Route
                      path="/students/:id"
                      element={<StudentProfilePage />}
                    />
                    <Route path="/attendance" element={<AttendancePage />} />
                    <Route
                      path="/announcements"
                      element={<AnnouncementsPage />}
                    />
                  </Route>

                  <Route
                    element={
                      <ProtectedRoute allowedRoles={["director", "admin"]} />
                    }
                  >
                    <Route path="/leads" element={<LeadsPage />} />
                    <Route path="/staff" element={<StaffPage />} />
                  </Route>

                  <Route
                    element={<ProtectedRoute allowedRoles={["director"]} />}
                  >
                    <Route path="/branches" element={<BranchesPage />} />
                  </Route>

                  <Route
                    element={<ProtectedRoute allowedRoles={["student"]} />}
                  >
                    <Route path="/my-profile" element={<StudentPortalPage />} />
                  </Route>
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster richColors position="top-right" duration={4000} />
          <Analytics />
          <SpeedInsights />
        </BranchProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
