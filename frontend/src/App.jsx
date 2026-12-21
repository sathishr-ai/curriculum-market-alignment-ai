import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

// Auth Pages
import LandingPage from './pages/auth/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Shared Pages
import ProfileSettingsPage from './pages/shared/ProfileSettingsPage';

// Faculty Pages
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import UploadSyllabusPage from './pages/faculty/UploadSyllabusPage';
import MySyllabiPage from './pages/faculty/MySyllabiPage';
import RunAnalysisPage from './pages/faculty/RunAnalysisPage';
import AnalysisProgressPage from './pages/faculty/AnalysisProgressPage';
import AnalysisResultsPage from './pages/faculty/AnalysisResultsPage';
import ExtractedSkillsPage from './pages/faculty/ExtractedSkillsPage';
import SkillGapPage from './pages/faculty/SkillGapPage';
import EvidencePage from './pages/faculty/EvidencePage';
import RecommendationsPage from './pages/faculty/RecommendationsPage';
import HistoryPage from './pages/faculty/HistoryPage';
import ReportsPage from './pages/faculty/ReportsPage';

// HOD Pages
import DepartmentDashboard from './pages/hod/DepartmentDashboard';
import HodAnalysesPage from './pages/hod/HodAnalysesPage';
import CourseComparisonPage from './pages/hod/CourseComparisonPage';

// Admin Pages
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import JobDatasetsPage from './pages/admin/JobDatasetsPage';
import SkillTaxonomyPage from './pages/admin/SkillTaxonomyPage';
import AdminAnalysesPage from './pages/admin/AdminAnalysesPage';
import FeedbackViewerPage from './pages/admin/FeedbackViewerPage';
import AuditLogViewerPage from './pages/admin/AuditLogViewerPage';
import AdzunaSettingsPage from './pages/admin/AdzunaSettingsPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentJobsPage from './pages/student/StudentJobsPage';
import StudentSyllabiPage from './pages/student/StudentSyllabiPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30000
    }
  }
});

// Role-based route guard
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Loading session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If unauthorized, redirect to user's assigned role dashboard
    const roleRoutes = {
      admin: '/admin/overview',
      hod: '/hod/dashboard',
      faculty: '/faculty/dashboard',
      student: '/student/dashboard'
    };
    return <Navigate to={roleRoutes[user.role] || '/login'} replace />;
  }

  return children;
}

// Redirect logged-in user to their role's home
function DashboardRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  if (user.role === 'admin') return <Navigate to="/admin/overview" replace />;
  if (user.role === 'hod') return <Navigate to="/hod/dashboard" replace />;
  if (user.role === 'student') return <Navigate to="/student/dashboard" replace />;
  return <Navigate to="/faculty/dashboard" replace />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public & Auth Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Route>

              {/* Redirect Helper */}
              <Route path="/dashboard" element={<DashboardRedirect />} />

              {/* Protected Role-Based Application Routes */}
              <Route
                element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                }
              >
                {/* Profile & Settings (All Roles) */}
                <Route path="/profile" element={<ProfileSettingsPage />} />

                {/* Faculty Routes */}
                <Route
                  path="/faculty/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <FacultyDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/upload"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <UploadSyllabusPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/syllabi"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <MySyllabiPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/run-analysis"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <RunAnalysisPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/progress"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <AnalysisProgressPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/results"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <AnalysisResultsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/extracted-skills"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <ExtractedSkillsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/gaps"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <SkillGapPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/skill-gaps"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <SkillGapPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/evidence"
                  element={<Navigate to="/faculty/recommendations" replace />}
                />
                <Route
                  path="/faculty/recommendations"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <RecommendationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/history"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <HistoryPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/reports"
                  element={
                    <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                      <ReportsPage />
                    </ProtectedRoute>
                  }
                />

                {/* HOD Routes */}
                <Route
                  path="/hod/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['hod', 'admin']}>
                      <DepartmentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hod/analyses"
                  element={
                    <ProtectedRoute allowedRoles={['hod', 'admin']}>
                      <HodAnalysesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hod/comparison"
                  element={
                    <ProtectedRoute allowedRoles={['hod', 'admin']}>
                      <CourseComparisonPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hod/reports"
                  element={
                    <ProtectedRoute allowedRoles={['hod', 'admin']}>
                      <ReportsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin/overview"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminOverviewPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <UserManagementPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/jobs"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <JobDatasetsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/taxonomy"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <SkillTaxonomyPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/analyses"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminAnalysesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/feedback"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <FeedbackViewerPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/audit-logs"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AuditLogViewerPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/settings"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdzunaSettingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/adzuna"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdzunaSettingsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Student Routes */}
                <Route
                  path="/student/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/jobs"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentJobsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/syllabi"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentSyllabiPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* 404 Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
