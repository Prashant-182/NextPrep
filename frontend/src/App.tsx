import { Navigate, Route, Routes } from "react-router-dom";

import { CursorGlow } from "@/components/CursorGlow";
import { SceneBackground } from "@/components/SceneBackground";
import { AppLayout } from "@/components/AppLayout";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardPage } from "@/pages/DashboardPage";
import { InterviewPage } from "@/pages/InterviewPage";
import { LoginPage } from "@/pages/LoginPage";
import { NewInterviewPage } from "@/pages/NewInterviewPage";

export default function App() {
  return (
    <>
      {/* App-wide interactive 3D backdrop (Spline-style), mounted once so it
          persists across route changes. Sits at -z-20, behind the Aurora
          overlay and all UI. */}
      <SceneBackground />

      {/* Global neon light that trails the cursor across every screen */}
      <CursorGlow />

      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/interviews/new" element={<NewInterviewPage />} />
          <Route path="/interviews/:id" element={<InterviewPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
