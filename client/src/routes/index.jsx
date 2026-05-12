// Application routes: session is restored from refresh cookie; dashboard requires a valid access token.
// Product hub: /dashboard (same sidebar + top bar as workspace)
// QA/QC workspace: /dashboard/qa-qc/...
// TGI/TBR workspace: /dashboard/tgi-tbr/dashboard (and account routes under tgi-tbr).

import { BrowserRouter as Router, Routes, Route, Navigate, useParams, Outlet } from 'react-router-dom';
import { SessionAuthProvider, useSessionAuth } from '@/context/SessionAuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { PublicAuthRoute } from '@/components/auth/PublicAuthRoute';

import DashboardLayout from '@/components/Layout/DashboardLayout';

import LoginPage from '../feature/auth/pages/Login';
import ForgotPasswordPage from '../feature/auth/pages/ForgotPassword';
import CreateUserPage from '../feature/admin/pages/CreateUser';

import Process from '@/pages/dashboard/Process';
import MasterDashboard from '@/pages/dashboard/MasterDashboard';
import ProductTgiTbr from '@/pages/dashboard/ProductTgiTbr';
import ChecklistDetail from '@/pages/dashboard/progress/ChecklistDetail';
import Piping from '@/pages/dashboard/Piping';
import Pipeline from '@/pages/dashboard/Pipeline';
import Civil from '@/pages/dashboard/CivilStructural';
import Mechanical from '@/pages/dashboard/Mechanical';
import Electrical from '@/pages/dashboard/Electrical';
import Instrumentation from '@/pages/dashboard/Instrumentation';
import HSE from '@/pages/dashboard/HSE';
import General from '@/pages/dashboard/GeneralDeliverables';
import Telecom from '@/pages/dashboard/Telecom';
import Hvac from '@/pages/dashboard/Hvac';
import MechanicalRotating from '@/pages/dashboard/MechanicalRotating';
import MechanicalStatic from '@/pages/dashboard/MechanicalStatic';
import Projects from '@/pages/dashboard/Projects';
import History from '@/pages/dashboard/History';
import AIReview from '@/pages/dashboard/AIReview';
import Profile from '@/pages/dashboard/Profile';
import Settings from '@/pages/dashboard/Settings';
import Info from '@/pages/dashboard/Info';
import AuditLog from '@/pages/dashboard/AuditLog';
import ForgotPasswordDash from '@/pages/dashboard/ForgotPassword';
import CreateUserDash from '@/pages/dashboard/CreateUser';
import DepartmentChecklist from '@/pages/dashboard/DepartmentChecklist';

function LegacyDeptChecklistRedirect() {
  const { department, id } = useParams();
  if (department === 'qa-qc' || department === 'tgi-tbr') {
    return <Navigate to="/dashboard" replace />;
  }
  return <Navigate to={`/dashboard/qa-qc/${department}/${id}`} replace />;
}

function LegacyFlatRedirect({ to }) {
  return <Navigate to={to} replace />;
}

/** Accepts /dashboard/QA-QC/… or /dashboard/TGI-TBR/… (capital letters) and redirects to canonical paths. */
function ProductNamespaceCaseRedirect({ targetPrefix }) {
  const params = useParams();
  const rest = params['*'] ?? '';
  const suffix = rest ? `/${rest.replace(/^\/+/, '')}` : '';
  const to = `${targetPrefix}${suffix}`.replace(/\/+/g, '/');
  return <Navigate to={to} replace />;
}

function RootRedirect() {
  const { ready, authenticated } = useSessionAuth();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f3f5fb] text-sm text-[#475569]">
        Checking your session…
      </div>
    );
  }

  if (authenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Navigate to="/login" replace />;
}

function AppRoutesInner() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicAuthRoute>
            <LoginPage />
          </PublicAuthRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicAuthRoute>
            <ForgotPasswordPage />
          </PublicAuthRoute>
        }
      />

      <Route
        path="/register"
        element={
          <ProtectedRoute>
            <CreateUserPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/create-user"
        element={
          <ProtectedRoute>
            <CreateUserPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<MasterDashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        <Route path="info" element={<Info />} />
        <Route path="forgot-password" element={<ForgotPasswordDash />} />

        <Route path="QA-QC/*" element={<ProductNamespaceCaseRedirect targetPrefix="/dashboard/qa-qc" />} />
        <Route path="TGI-TBR/*" element={<ProductNamespaceCaseRedirect targetPrefix="/dashboard/tgi-tbr" />} />
        <Route path="TGR-TBR/*" element={<ProductNamespaceCaseRedirect targetPrefix="/dashboard/tgi-tbr" />} />
        <Route path="user-activity" element={<LegacyFlatRedirect to="/dashboard/qa-qc/user-activity" />} />
        <Route path="doc-statistics" element={<LegacyFlatRedirect to="/dashboard/qa-qc/doc-statistics" />} />
        <Route path="audit-log" element={<LegacyFlatRedirect to="/dashboard/qa-qc/audit-log" />} />
        <Route path="create-user" element={<LegacyFlatRedirect to="/dashboard/qa-qc/create-user" />} />

        
        <Route path="qa-qc" element={<Outlet />}>
          <Route index element={<Navigate to="process" replace />} />
          <Route path="process" element={<Process />} />
          <Route path="piping" element={<Piping />} />
          <Route path="pipeline" element={<Pipeline />} />
          <Route path="civil" element={<Civil />} />
          <Route path="civil-structural" element={<Civil />} />
          <Route path="mechanical" element={<Mechanical />} />
          <Route path="mechanical-rotating" element={<MechanicalRotating />} />
          <Route path="mechanical-static" element={<MechanicalStatic />} />
          <Route path="electrical" element={<Electrical />} />
          <Route path="hvac" element={<Hvac />} />
          <Route path="instrumentation" element={<Instrumentation />} />
          <Route path="telecom" element={<Telecom />} />
          <Route path="hse" element={<HSE />} />
          <Route
            path="general"
            element={<DepartmentChecklist title="General Engineering Deliverables" basePath="general" />}
          />
          <Route path="general-discipline" element={<General />} />
          <Route path=":department/:id" element={<ChecklistDetail />} />
          <Route path="projects" element={<Projects />} />
          <Route path="ai-review" element={<AIReview />} />
          <Route path="history" element={<History />} />
          <Route path="templates" element={<AIReview />} />
          <Route path="score-trends" element={<History />} />
          <Route path="user-activity" element={<AuditLog />} />
          <Route path="doc-statistics" element={<History />} />
          <Route path="info" element={<Navigate to="/dashboard/info" replace />} />
          <Route path="profile" element={<Navigate to="/dashboard/profile" replace />} />
          <Route path="settings" element={<Navigate to="/dashboard/settings" replace />} />
          <Route path="audit-log" element={<AuditLog />} />
          <Route path="forgot-password" element={<Navigate to="/dashboard/forgot-password" replace />} />
          <Route path="create-user" element={<CreateUserDash />} />
        </Route>

        <Route path="tgi-tbr" element={<Outlet />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ProductTgiTbr />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Legacy flat URLs → new namespaces */}
        <Route path="process" element={<LegacyFlatRedirect to="/dashboard/qa-qc/process" />} />
        <Route path="product-tgi-tbr" element={<LegacyFlatRedirect to="/dashboard/tgi-tbr/dashboard" />} />
        <Route path="piping" element={<LegacyFlatRedirect to="/dashboard/qa-qc/piping" />} />
        <Route path="pipeline" element={<LegacyFlatRedirect to="/dashboard/qa-qc/pipeline" />} />
        <Route path="civil" element={<LegacyFlatRedirect to="/dashboard/qa-qc/civil" />} />
        <Route path="civil-structural" element={<LegacyFlatRedirect to="/dashboard/qa-qc/civil-structural" />} />
        <Route path="mechanical" element={<LegacyFlatRedirect to="/dashboard/qa-qc/mechanical" />} />
        <Route
          path="mechanical-rotating"
          element={<LegacyFlatRedirect to="/dashboard/qa-qc/mechanical-rotating" />}
        />
        <Route
          path="mechanical-static"
          element={<LegacyFlatRedirect to="/dashboard/qa-qc/mechanical-static" />}
        />
        <Route path="electrical" element={<LegacyFlatRedirect to="/dashboard/qa-qc/electrical" />} />
        <Route path="hvac" element={<LegacyFlatRedirect to="/dashboard/qa-qc/hvac" />} />
        <Route path="instrumentation" element={<LegacyFlatRedirect to="/dashboard/qa-qc/instrumentation" />} />
        <Route path="telecom" element={<LegacyFlatRedirect to="/dashboard/qa-qc/telecom" />} />
        <Route path="hse" element={<LegacyFlatRedirect to="/dashboard/qa-qc/hse" />} />
        <Route path="general" element={<LegacyFlatRedirect to="/dashboard/qa-qc/general" />} />
        <Route path="general-discipline" element={<LegacyFlatRedirect to="/dashboard/qa-qc/general-discipline" />} />
        <Route path="projects" element={<LegacyFlatRedirect to="/dashboard/qa-qc/projects" />} />
        <Route path="ai-review" element={<LegacyFlatRedirect to="/dashboard/qa-qc/ai-review" />} />
        <Route path="history" element={<LegacyFlatRedirect to="/dashboard/qa-qc/history" />} />
        <Route path="templates" element={<LegacyFlatRedirect to="/dashboard/qa-qc/templates" />} />
        <Route path="score-trends" element={<LegacyFlatRedirect to="/dashboard/qa-qc/score-trends" />} />
        <Route path=":department/:id" element={<LegacyDeptChecklistRedirect />} />
      </Route>

      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}

export default function AppRoutes() {
  return (
    <Router>
      <SessionAuthProvider>
        <AppRoutesInner />
      </SessionAuthProvider>
    </Router>
  );
}
