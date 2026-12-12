import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { UserAiModal } from './components/UserAiModal';
import { AdminModal } from './components/AdminModal';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { ActivatePage } from './pages/ActivatePage';
import { WorkspacePage } from './pages/WorkspacePage';
import { MemoryPage } from './pages/MemoryPage';
import { HistoryPage } from './pages/HistoryPage';

function RequireActivated({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="py-20 text-center text-sm text-slate-400">加载学习空间中...</div>;
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (!user.isActivated) return <Navigate to="/activate" replace />;
  return <>{children}</>;
}

function RequireAuthOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="py-20 text-center text-sm text-slate-400">加载账号信息中...</div>;
  }
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-[#F6F4EF]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route
                path="/activate"
                element={
                  <RequireAuthOnly>
                    <ActivatePage />
                  </RequireAuthOnly>
                }
              />
              <Route
                path="/task2"
                element={
                  <RequireActivated>
                    <WorkspacePage taskType="Task 2" />
                  </RequireActivated>
                }
              />
              <Route
                path="/task1"
                element={
                  <RequireActivated>
                    <WorkspacePage taskType="Task 1" />
                  </RequireActivated>
                }
              />
              <Route
                path="/memory"
                element={
                  <RequireActivated>
                    <MemoryPage />
                  </RequireActivated>
                }
              />
              <Route
                path="/history"
                element={
                  <RequireActivated>
                    <HistoryPage />
                  </RequireActivated>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <UserAiModal />
          <AdminModal />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
