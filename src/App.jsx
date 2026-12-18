import { useEffect, useRef } from 'react';
import {
  HashRouter,
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

import { HomePage } from './pages/HomePage';
import { CellsTeamPage } from './pages/CellsTeamPage';
import { EventsPage } from './pages/EventsPage';
import { LinksHubPage } from './pages/LinksHubPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { VerifyPage } from './pages/VerifyPage';
import { PortalPage } from './pages/PortalPage';
import { AdminPage } from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

/**
 * HashRouter-safe listener for Supabase PASSWORD_RECOVERY and expired-link errors.
 * Automatically navigates to /reset-password once when triggered so users never
 * conflict with HashRouter's '#' or get stuck in a redirect loop.
 */
function RecoveryRedirector() {
  const { isPasswordRecovery, recoveryError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handledRecoveryRef = useRef(false);
  const handledErrorRef = useRef(false);

  useEffect(() => {
    if (isPasswordRecovery && !handledRecoveryRef.current) {
      handledRecoveryRef.current = true;
      if (location.pathname !== '/reset-password') {
        navigate('/reset-password', { replace: true });
      }
    } else if (!isPasswordRecovery) {
      handledRecoveryRef.current = false;
    }
  }, [isPasswordRecovery, location.pathname, navigate]);

  useEffect(() => {
    if (recoveryError && !handledErrorRef.current) {
      handledErrorRef.current = true;
      if (location.pathname !== '/reset-password') {
        navigate('/reset-password', { replace: true });
      }
    } else if (!recoveryError) {
      handledErrorRef.current = false;
    }
  }, [recoveryError, location.pathname, navigate]);

  return null;
}

function NotFoundPage() {
  const { t } = useLanguage();
  const { isProcessingRecovery } = useAuth();

  if (isProcessingRecovery) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-semibold text-slate-600">
          {t.resetPassword.verifyingLink}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm font-bold text-amber-600">404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{t.notFound.title}</h1>
      <p className="mt-2 text-sm text-slate-600">{t.notFound.desc}</p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
      >
        {t.notFound.back}
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <ScrollToTop />
            <RecoveryRedirector />
            <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/cells" element={<CellsTeamPage />} />
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/links" element={<LinksHubPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/verify/:id" element={<VerifyPage />} />

                  {/* Private Member Portal (Approved Members Only) */}
                  <Route
                    path="/portal"
                    element={
                      <ProtectedRoute requireApproved>
                        <PortalPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* President / Admin Dashboard */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute requireAdmin>
                        <AdminPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </HashRouter>
  );
}
