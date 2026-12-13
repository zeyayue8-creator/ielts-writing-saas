import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { UserAiModal } from './components/UserAiModal';
import { PageTransition } from './components/Motion';
import { ParticleCanvas } from './components/ParticleCanvas';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { ActivatePage } from './pages/ActivatePage';

const WorkspacePage = lazy(() =>
  import('./pages/WorkspacePage').then((m) => ({ default: m.WorkspacePage }))
);
const MemoryPage = lazy(() =>
  import('./pages/MemoryPage').then((m) => ({ default: m.MemoryPage }))
);
const HistoryPage = lazy(() =>
  import('./pages/HistoryPage').then((m) => ({ default: m.HistoryPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function RouteSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="card-surface animate-pulse p-8 space-y-4">
        <div className="h-6 w-52 rounded-lg bg-slate-200/80" />
        <div className="h-4 w-80 rounded bg-slate-100" />
        <div className="grid gap-4 pt-4 md:grid-cols-2">
          <div className="h-44 rounded-xl bg-slate-100/80" />
          <div className="h-44 rounded-xl bg-slate-100/80" />
        </div>
      </div>
    </div>
  );
}

function RequireActivated({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <RouteSkeleton />;
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (!user.isActivated) return <Navigate to="/activate" replace />;
  return <>{children}</>;
}

function RequireAuthOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <RouteSkeleton />;
  }
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <RouteSkeleton />;
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role !== 'admin') return <Navigate to="/task2" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ParticleCanvas />
        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={<RouteSkeleton />}>
              <PageTransition>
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
                  <Route
                    path="/admin"
                    element={
                      <RequireAdmin>
                        <AdminDashboardPage />
                      </RequireAdmin>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </PageTransition>
            </Suspense>
          </main>
          <Footer />
          <UserAiModal />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
