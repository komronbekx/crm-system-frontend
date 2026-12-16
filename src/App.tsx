import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";

import { AppLayout } from "@/components/layout/AppLayout";
import { Card } from "@/components/ui/Card";
import { AuthProvider } from "@/context/AuthContext";
import { LoginPage } from "@/pages/LoginPage";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { DashboardPage } from "@/pages/DashboardPage";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <Card className="p-8 text-center">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">
        Keyingi qadamda bu sahifa to'liq ishga tushiriladi.
      </p>
    </Card>
  );
}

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
                <Route path="/finance" element={<PlaceholderPage title="Moliya va Qarzdorlar" />} />
              </Route>

              <Route path="/courses" element={<PlaceholderPage title="Kurslar" />} />
              <Route path="/groups" element={<PlaceholderPage title="Guruhlar" />} />
              <Route path="/students" element={<PlaceholderPage title="O'quvchilar" />} />
              <Route path="/attendance" element={<PlaceholderPage title="Davomat" />} />

              <Route element={<ProtectedRoute allowedRoles={["director", "admin"]} />}>
                <Route path="/staff" element={<PlaceholderPage title="Xodimlar" />} />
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
