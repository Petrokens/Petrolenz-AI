// Application routes: session is restored from refresh cookie; dashboard requires a valid access token.
// Product hub: /dashboard (same sidebar + top bar as workspace)
// QA/QC workspace: /dashboard/qa-qc/...
// TBE & TQ workspace: /dashboard/tbe-tq/dashboard (and account routes under tbe-tq).

import { BrowserRouter as Router, Routes, Route, Navigate, useParams, Outlet } from 'react-router-dom';
import { SessionAuthProvider, useSessionAuth } from '@/context/SessionAuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { PublicAuthRoute } from '@/components/auth/PublicAuthRoute';
import AdminAccessRoute from '@/components/auth/AdminAccessRoute';

import DashboardLayout from '@/components/Layout/DashboardLayout';

import LoginPage from '../feature/auth/pages/Login';
import Home from '@/pages/marketing/Home';
import Platform from '@/pages/marketing/Platform';
import Solutions from '@/pages/marketing/Solutions';
import Industries from '@/pages/marketing/Industries';
import WhyPetrolenz from '@/pages/marketing/WhyPetrolenz';
import Technology from '@/pages/marketing/Technology';
import Resources from '@/pages/marketing/Resources';
import CaseStudies from '@/pages/marketing/CaseStudies';
import CaseStudyDetail from '@/pages/marketing/CaseStudyDetail';
import AboutUs from '@/pages/marketing/AboutUs';
import ContactUs from '@/pages/marketing/ContactUs';
import TermsAndConditions from '@/pages/marketing/TermsAndConditions';
import PrivacyPolicy from '@/pages/marketing/PrivacyPolicy';
import Disclaimer from '@/pages/marketing/Disclaimer';
import LegalSecurity from '@/pages/marketing/LegalSecurity';
import ForgotPasswordPage from '../feature/auth/pages/ForgotPassword';
import CreateUserPage from '../feature/admin/pages/CreateUser';

import Process from '@/pages/dashboard/Process';
import MasterDashboard from '@/pages/dashboard/MasterDashboard';
import ProductTgiTbr from '@/pages/dashboard/ProductTgiTbr';
import TbeTqReports from '@/pages/dashboard/TbeTqReports';
import CrossDocDashboard from '@/pages/dashboard/CrossDocDashboard';
import CrossDocUpload from '@/pages/dashboard/CrossDocUpload';
import CrossDocReports from '@/pages/dashboard/CrossDocReports';
import CrossDocWorkflow from '@/pages/dashboard/CrossDocWorkflow';
import ConstructabilityDashboard from '@/pages/dashboard/ConstructabilityDashboard';
import ConstructabilityReports from '@/pages/dashboard/ConstructabilityReports';
import RevisionImpactDashboard from '@/pages/dashboard/RevisionImpactDashboard';
import RevisionImpactReports from '@/pages/dashboard/RevisionImpactReports';
import EciDashboard from '@/pages/dashboard/EciDashboard';
import EciWorkspacePage from '@/pages/dashboard/EciWorkspacePage';
import EciReports from '@/pages/dashboard/EciReports';
import PciDashboard from '@/pages/dashboard/PciDashboard';
import PciWorkspacePage from '@/pages/dashboard/PciWorkspacePage';
import PciReports from '@/pages/dashboard/PciReports';
import PriDashboard from '@/pages/dashboard/PriDashboard';
import PriWorkspacePage from '@/pages/dashboard/PriWorkspacePage';
import PriReports from '@/pages/dashboard/PriReports';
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
import SystemStatus from '@/pages/dashboard/SystemStatus';
import {
  EnvSettings,
  UserManagement,
  RoleManagement,
  AccessControl,
  AuditReports,
  SystemLogs,
} from '@/pages/dashboard/adminHubPages';
import AuditLog from '@/pages/dashboard/AuditLog';
import ForgotPasswordDash from '@/pages/dashboard/ForgotPassword';
import CreateUserDash from '@/pages/dashboard/CreateUser';
import DepartmentChecklist from '@/pages/dashboard/DepartmentChecklist';
import SeoManager from '@/components/seo/SeoManager';

function LegacyDeptChecklistRedirect() {
  const { department, id } = useParams();
  if (
    department === 'qa-qc' ||
    department === 'tbe-tq' ||
    department === 'tgi-tbr' ||
    department === 'constructability' ||
    department === 'revision-impact' ||
    department === 'eci' ||
    department === 'pci' ||
    department === 'pri'
  ) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Navigate to={`/dashboard/qa-qc/${department}/${id}`} replace />;
}

function LegacyFlatRedirect({ to }) {
  return <Navigate to={to} replace />;
}

/** Maps legacy /dashboard/tgi-tbr/… URLs to /dashboard/tbe-tq/… */
function LegacyTgiTbrPathRedirect() {
  const { '*': splat } = useParams();
  const suffix = splat ? String(splat).replace(/^\/+/, '') : '';
  const to = suffix ? `/dashboard/tbe-tq/${suffix}` : '/dashboard/tbe-tq';
  return <Navigate to={to.replace(/\/+/g, '/')} replace />;
}

/** Maps legacy /dashboard/qa-qc/eci/… URLs to standalone /dashboard/eci/… */
function LegacyQaQcEciRedirect() {
  const { '*': splat } = useParams();
  const suffix = splat ? String(splat).replace(/^\/+/, '') : '';
  const to = suffix ? `/dashboard/eci/${suffix}` : '/dashboard/eci/dashboard';
  return <Navigate to={to.replace(/\/+/g, '/')} replace />;
}

/** Accepts /dashboard/QA-QC/… or /dashboard/TGI-TBR/… (capital letters) and redirects to canonical paths. */
function ProductNamespaceCaseRedirect({ targetPrefix }) {
  const params = useParams();
  const rest = params['*'] ?? '';
  const suffix = rest ? `/${rest.replace(/^\/+/, '')}` : '';
  const to = `${targetPrefix}${suffix}`.replace(/\/+/g, '/');
  return <Navigate to={to} replace />;
}

function MarketingRoute({ children }) {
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

  return children;
}

function AppRoutesInner() {
  return (
    <>
      <SeoManager />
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
        <Route path="system-status" element={<SystemStatus />} />
        <Route path="env-settings" element={<EnvSettings />} />
        <Route
          path="users"
          element={
            <AdminAccessRoute>
              <UserManagement />
            </AdminAccessRoute>
          }
        />
        <Route
          path="roles"
          element={
            <AdminAccessRoute>
              <RoleManagement />
            </AdminAccessRoute>
          }
        />
        <Route
          path="permissions"
          element={
            <AdminAccessRoute>
              <AccessControl />
            </AdminAccessRoute>
          }
        />
        <Route
          path="audit-reports"
          element={
            <AdminAccessRoute>
              <AuditReports />
            </AdminAccessRoute>
          }
        />
        <Route
          path="system-logs"
          element={
            <AdminAccessRoute>
              <SystemLogs />
            </AdminAccessRoute>
          }
        />
        <Route
          path="create-user"
          element={
            <AdminAccessRoute>
              <CreateUserDash />
            </AdminAccessRoute>
          }
        />
        <Route
          path="audit-log"
          element={
            <AdminAccessRoute>
              <AuditLog />
            </AdminAccessRoute>
          }
        />
        <Route path="forgot-password" element={<ForgotPasswordDash />} />

        <Route path="QA-QC/*" element={<ProductNamespaceCaseRedirect targetPrefix="/dashboard/qa-qc" />} />
        <Route path="TGI-TBR/*" element={<ProductNamespaceCaseRedirect targetPrefix="/dashboard/tbe-tq" />} />
        <Route path="TGR-TBR/*" element={<ProductNamespaceCaseRedirect targetPrefix="/dashboard/tbe-tq" />} />
        <Route path="user-activity" element={<LegacyFlatRedirect to="/dashboard/qa-qc/user-activity" />} />
        <Route path="doc-statistics" element={<LegacyFlatRedirect to="/dashboard/qa-qc/doc-statistics" />} />
        <Route path="audit-log" element={<LegacyFlatRedirect to="/dashboard/audit-log" />} />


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
          <Route path="eci" element={<Navigate to="/dashboard/eci/dashboard" replace />} />
          <Route path="eci/*" element={<LegacyQaQcEciRedirect />} />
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
          <Route path="audit-log" element={<Navigate to="/dashboard/audit-log" replace />} />
          <Route path="forgot-password" element={<Navigate to="/dashboard/forgot-password" replace />} />
          <Route path="create-user" element={<Navigate to="/dashboard/create-user" replace />} />
          <Route path="system-status" element={<Navigate to="/dashboard/system-status" replace />} />
          <Route path="env-settings" element={<Navigate to="/dashboard/env-settings" replace />} />
          <Route path="users" element={<Navigate to="/dashboard/users" replace />} />
          <Route path="roles" element={<Navigate to="/dashboard/roles" replace />} />
          <Route path="permissions" element={<Navigate to="/dashboard/permissions" replace />} />
          <Route path="audit-reports" element={<Navigate to="/dashboard/audit-reports" replace />} />
          <Route path="system-logs" element={<Navigate to="/dashboard/system-logs" replace />} />
        </Route>

        <Route path="tgi-tbr/*" element={<LegacyTgiTbrPathRedirect />} />

        <Route path="tbe-tq" element={<Outlet />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ProductTgiTbr />} />
          <Route path="reports" element={<TbeTqReports />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="cross-doc" element={<Outlet />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CrossDocDashboard />} />
          <Route path="upload" element={<CrossDocUpload />} />
          <Route path="workflow" element={<CrossDocWorkflow />} />
          <Route path="reports" element={<CrossDocReports />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="constructability" element={<Outlet />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ConstructabilityDashboard />} />
          <Route path="reports" element={<ConstructabilityReports />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="revision-impact" element={<Outlet />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<RevisionImpactDashboard />} />
          <Route path="reports" element={<RevisionImpactReports />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="eci" element={<Outlet />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<EciDashboard />} />
          <Route path="workspace" element={<EciWorkspacePage />} />
          <Route path="workspace/:sessionId" element={<EciWorkspacePage />} />
          <Route path="reports" element={<EciReports />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="pci" element={<Outlet />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<PciDashboard />} />
          <Route path="workspace" element={<PciWorkspacePage />} />
          <Route path="workspace/:sessionId" element={<PciWorkspacePage />} />
          <Route path="reports" element={<PciReports />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="pri" element={<Outlet />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<PriDashboard />} />
          <Route path="workspace" element={<PriWorkspacePage />} />
          <Route path="workspace/:sessionId" element={<PriWorkspacePage />} />
          <Route path="reports" element={<PriReports />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Legacy flat URLs → new namespaces */}
        <Route path="process" element={<LegacyFlatRedirect to="/dashboard/qa-qc/process" />} />
        <Route path="product-tgi-tbr" element={<LegacyFlatRedirect to="/dashboard/tbe-tq/dashboard" />} />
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

      <Route path="/" element={<MarketingRoute><Home /></MarketingRoute>} />
      <Route path="/platform" element={<MarketingRoute><Platform /></MarketingRoute>} />
      <Route path="/solutions" element={<MarketingRoute><Solutions /></MarketingRoute>} />
      <Route path="/industries" element={<MarketingRoute><Industries /></MarketingRoute>} />
      <Route path="/why-petrolenz" element={<MarketingRoute><WhyPetrolenz /></MarketingRoute>} />
      <Route path="/technology" element={<MarketingRoute><Technology /></MarketingRoute>} />
      <Route path="/resources" element={<MarketingRoute><Resources /></MarketingRoute>} />
      <Route path="/resources/case-studies" element={<MarketingRoute><CaseStudies /></MarketingRoute>} />
      <Route path="/resources/case-studies/:slug" element={<MarketingRoute><CaseStudyDetail /></MarketingRoute>} />
      <Route path="/about-us" element={<MarketingRoute><AboutUs /></MarketingRoute>} />
      <Route path="/contact-us" element={<MarketingRoute><ContactUs /></MarketingRoute>} />
      <Route path="/terms-and-conditions" element={<MarketingRoute><TermsAndConditions /></MarketingRoute>} />
      <Route path="/privacy-policy" element={<MarketingRoute><PrivacyPolicy /></MarketingRoute>} />
      <Route path="/disclaimer" element={<MarketingRoute><Disclaimer /></MarketingRoute>} />
      <Route path="/legal-and-security" element={<MarketingRoute><LegalSecurity /></MarketingRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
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
