import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  UploadCloud,
  BookOpen,
  PlayCircle,
  FileText,
  Target,
  Sparkles,
  History,
  Download,
  UserCheck,
  Building2,
  GitCompare,
  Users,
  Database,
  Tag,
  MessageSquare,
  ShieldCheck,
  Sliders,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  ChevronRight,
  User as UserIcon,
  GraduationCap,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Badge from '../components/Badge';

export default function MainLayout() {
  const { user, logout, isAdmin, isFaculty, isHOD, isStudent } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Role-based Navigation Configuration (Requirement 1)
  const facultyNav = [
    { to: '/faculty/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/faculty/upload', label: 'Upload Syllabus', icon: UploadCloud },
    { to: '/faculty/syllabi', label: 'My Syllabi', icon: BookOpen },
    { to: '/faculty/run-analysis', label: 'Run Analysis', icon: PlayCircle },
    { to: '/faculty/results', label: 'Analysis Results', icon: Target },
    { to: '/faculty/extracted-skills', label: 'Extracted Topics', icon: Tag },
    { to: '/faculty/skill-gaps', label: 'Competency Gaps', icon: Target },
    { to: '/faculty/recommendations', label: 'BoS Action Plan', icon: Sparkles },
    { to: '/faculty/history', label: 'Analysis History', icon: History },
    { to: '/faculty/reports', label: 'Reports Download', icon: Download },
    { to: '/profile', label: 'Profile & Settings', icon: Sliders },
  ];

  const hodNav = [
    { to: '/hod/dashboard', label: 'Department Dashboard', icon: Building2 },
    { to: '/hod/analyses', label: 'All Analyses', icon: Target },
    { to: '/hod/comparison', label: 'Course Comparison', icon: GitCompare },
    { to: '/hod/reports', label: 'Department Reports', icon: Download },
    { to: '/profile', label: 'Profile & Settings', icon: Sliders },
  ];

  const adminNav = [
    { to: '/admin/overview', label: 'System Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/jobs', label: 'Job Datasets', icon: Database },
    { to: '/admin/taxonomy', label: 'Skill Taxonomy', icon: Tag },
    { to: '/admin/analyses', label: 'All Analyses', icon: Target },
    { to: '/admin/feedback', label: 'Feedback Review', icon: MessageSquare },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldCheck },
    { to: '/admin/adzuna', label: 'Adzuna Settings', icon: Sliders },
    { to: '/profile', label: 'Profile & Settings', icon: UserIcon },
  ];

  const studentNav = [
    { to: '/student/dashboard', label: 'Career Planner', icon: GraduationCap },
    { to: '/student/jobs', label: 'Explore Target Jobs', icon: Briefcase },
    { to: '/student/syllabi', label: 'Subject Syllabi', icon: BookOpen },
    { to: '/profile', label: 'Profile & Settings', icon: UserIcon },
  ];

  const navItems = isAdmin ? adminNav : isHOD ? hodNav : isStudent ? studentNav : facultyNav;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentNav = navItems.find(item => item.to === location.pathname);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-600 to-accent-500 flex items-center justify-center text-white shadow-md shadow-primary-500/20 font-bold text-base">
              S
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                Syllabus<span className="text-primary-600 dark:text-primary-400">Align</span>
              </span>
              <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                Labor Intelligence
              </span>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="px-4 py-3 mx-3 my-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-600 dark:text-primary-400 font-bold flex items-center justify-center text-sm border border-primary-200 dark:border-primary-800">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              {user?.full_name}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Badge variant={isAdmin ? 'primary' : isHOD ? 'high' : 'accent'} className="text-[10px] px-1.5 py-0">
                {user?.role?.toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 px-3 py-2 overflow-y-auto space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            {isAdmin ? 'Administration' : isHOD ? 'Curriculum Audit' : 'Faculty Workspace'}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 font-semibold shadow-xs border border-primary-200/50 dark:border-primary-900/50'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400'}`} />
                <span className="flex-1 truncate">{item.label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />}
              </NavLink>
            );
          })}
        </div>

        {/* Footer actions */}
        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-500" />}
            <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {currentNav?.label || 'Dashboard'}
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">
                {user?.department || 'Curriculum & Labor Alignment Platform'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="accent" className="hidden sm:inline-flex">
              {user?.department || 'CSE Department'}
            </Badge>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
