import { Navigate, createBrowserRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { MarketingLayout } from '../components/layouts/MarketingLayout';
import { AuthLayout } from '../components/layouts/AuthLayout';
import { DashboardLayout } from '../components/layouts/DashboardLayout';
import { LandingPage } from '../pages/landing/LandingPage';
import { LoginPage, SignupPage, ForgotPasswordPage, ResetPasswordPage } from '../pages/auth/AuthPages';
import { ProjectsPage } from '../pages/projects/ProjectsPage';
import { DiscoverPage } from '../pages/projects/DiscoverPage';
import { RoomPage } from '../pages/room/RoomPage';
import { LegalPage } from '../pages/legal/LegalPage';
import { useAuth } from './providers/AuthProvider';

function AuthGate({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace state={{ from: window.location.pathname }} />;
}
function AuthRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/projects" replace /> : <>{children}</>;
}
function ProjectsRoute() {
  return <DashboardLayout onCreate={() => window.dispatchEvent(new Event('collabx:create-project'))}><ProjectsPage /></DashboardLayout>;
}
function DiscoverRoute() { return <DashboardLayout><DiscoverPage /></DashboardLayout>; }

export const router = createBrowserRouter([
  { element: <MarketingLayout />, children: [{ path: '/', element: <LandingPage /> }, { path: '/terms', element: <LegalPage /> }, { path: '/privacy', element: <LegalPage /> }, { path: '/cookies', element: <LegalPage /> }] },
  { path: '/login', element: <AuthRoute><AuthLayout eyebrow="Pick up where you left off."><LoginPage /></AuthLayout></AuthRoute> },
  { path: '/signup', element: <AuthRoute><AuthLayout eyebrow="Your next session starts here."><SignupPage /></AuthLayout></AuthRoute> },
  { path: '/register', element: <Navigate to="/signup" replace /> },
  { path: '/forgot', element: <AuthLayout eyebrow="A reset link, and you're back."><ForgotPasswordPage /></AuthLayout> },
  { path: '/reset', element: <AuthLayout eyebrow="Fresh password, fresh start."><ResetPasswordPage /></AuthLayout> },
  { path: '/projects', element: <AuthGate><ProjectsRoute /></AuthGate> },
  { path: '/dashboard', element: <Navigate to="/projects" replace /> },
  { path: '/discover', element: <DiscoverRoute /> },
  { path: '/room/:roomId', element: <AuthGate><RoomPage /></AuthGate> },
  { path: '/rooms', element: <Navigate to="/projects" replace /> },
  { path: '*', element: <Navigate to="/" replace /> },
]);
