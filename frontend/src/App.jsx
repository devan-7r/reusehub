import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import LiquidVideoBackground from './components/LiquidVideoBackground';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ReuseProvider } from './context/ReuseContext';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import LandingPage from './pages/LandingPage';
import ResultsPage from './pages/ResultsPage';
import TutorialPage from './pages/TutorialPage';

function AnimatedRoutes() {
  const location = useLocation();
  const routeKey = `${location.pathname}${location.search}`;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <>
      <div
        key={`progress-${routeKey}`}
        className="route-progress-bar pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2.5px] bg-gradient-to-r from-[#08482D] via-[#4ea16a] to-[#DAE7C7]"
        aria-hidden="true"
      />
      <div key={routeKey} className="page-transition-enter flex-1">
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/login" element={<Navigate to="/auth" replace />} />
          <Route path="/signup" element={<Navigate to="/auth?mode=signup" replace />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/results"
            element={
              <ProtectedRoute>
                <ResultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tutorial"
            element={
              <ProtectedRoute>
                <TutorialPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ReuseProvider>
        <BrowserRouter>
          <LiquidVideoBackground />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex flex-1 flex-col">
              <AnimatedRoutes />
            </main>
          </div>
        </BrowserRouter>
      </ReuseProvider>
    </AuthProvider>
  );
}
