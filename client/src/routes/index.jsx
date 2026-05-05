// src/routes/AppRoutes.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Layout
import DashboardLayout from '@/components/Layout/DashboardLayout';

// Public Pages
import LoginPage from '../feature/auth/pages/Login';
import ForgotPasswordPage from '../feature/auth/pages/ForgotPassword';
import CreateUserPage from '../feature/admin/pages/CreateUser';

// Dashboard Pages
import Process from '@/pages/dashboard/Process';
import ChecklistDetail from '@/pages/dashboard/progress/ChecklistDetail'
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

export default function AppRoutes() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<CreateUserPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/admin/create-user" element={<CreateUserPage />} />

        {/* 🚪 Public Dashboard Routes (NO auth check) */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Navigate to="process" replace />} />
          {/* Disciplines */}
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
          <Route path="general" element={<DepartmentChecklist title="General Engineering Deliverables" basePath="general" />} />
          <Route path="general-discipline" element={<General />} />
          <Route path=":department/:id" element={<ChecklistDetail />} />
          <Route path="projects" element={<Projects />} />
          <Route path="ai-review" element={<AIReview />} />

          {/* Others */}
          <Route path="history" element={<History />} />
          <Route path="templates" element={<AIReview />} />
          <Route path="score-trends" element={<History />} />
          <Route path="user-activity" element={<AuditLog />} />
          <Route path="doc-statistics" element={<History />} />
          <Route path="info" element={<Info />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="audit-log" element={<AuditLog />} />
          <Route path="forgot-password" element={<ForgotPasswordDash />} />
          <Route path="create-user" element={<CreateUserDash />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
