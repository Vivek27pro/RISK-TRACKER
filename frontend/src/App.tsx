import React from 'react';
import { Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Toaster } from 'sonner';
import { HomePage } from './components/HomePage';
import { LoginSignup } from './components/LoginSignup';
import { Onboarding } from './components/Onboarding';
import { MentorDashboard } from './components/mentor/MentorDashboard';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { StudentDashboard } from './components/student/StudentDashboard';
import { ParentDashboard } from './components/parent/ParentDashboard';
import { AcademicProvider } from './context/AcademicContext';
import { ProfileModalProvider } from './context/ProfileModalContext';
import { GlobalProfileModal } from './components/ui/GlobalProfileModal';
import { Profile } from './components/profile/Profile';
import { StudentProfilePage } from './components/mentor/StudentProfilePage';

type UserRole = 'mentor' | 'teacher' | 'student' | 'parent';

interface User {
  email: string;
  role: UserRole;
  name: string;
  isMentor?: boolean;
  studentDetails?: any;
  parentDetails?: any;
  teacherDetails?: any;
  mentorDetails?: any;
  profile?: {
    semester?: number;
    [key: string]: any;
  };
}

const SESSION_KEY = 'risk_tracker_session';

function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setStoredUser(user: User | null) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

/** Redirects to /login if no session exists */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = getStoredUser();
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/** Universal Role-based Route Protection */
function RoleRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: UserRole[] }) {
  const user = getStoredUser();
  if (!user) return <Navigate to="/login" replace />;

  const userRole = user.role;
  const isMentor = Boolean(user.isMentor);

  // Permission Check Logic
  const hasAccess = allowedRoles.some((role) => {
    if (role === 'mentor') return userRole === 'mentor' || isMentor;
    return userRole === role;
  });

  if (!hasAccess) {
    const primaryRole = userRole || 'teacher';
    return <Navigate to={`/dashboard/${primaryRole}/overview`} replace />;
  }

  return <>{children}</>;
}

// ─── Dashboard Wrappers (read :tab from URL, pass as prop) ───────────────────

function MentorDashboardWrapper({ onLogout, onRoleSwitch }: { onLogout: () => void; onRoleSwitch: (r: UserRole) => void }) {
  const user = getStoredUser()!;
  const { tab = 'overview' } = useParams<{ tab: string }>();
  const navigate = useNavigate();
  return (
    <MentorDashboard
      user={user}
      activeRole="mentor"
      onLogout={onLogout}
      onRoleSwitch={onRoleSwitch}
      activeTab={tab}
      onTabChange={(t: string) => navigate(`/dashboard/mentor/${t}`)}
    />
  );
}

function TeacherDashboardWrapper({ onLogout, onRoleSwitch }: { onLogout: () => void; onRoleSwitch: (r: UserRole) => void }) {
  const user = getStoredUser()!;
  const { tab = 'overview' } = useParams<{ tab: string }>();
  const navigate = useNavigate();
  return (
    <TeacherDashboard
      user={user}
      activeRole="teacher"
      onLogout={onLogout}
      onRoleSwitch={onRoleSwitch}
      activeTab={tab}
      onTabChange={(t: string) => navigate(`/dashboard/teacher/${t}`)}
    />
  );
}

function StudentDashboardWrapper({ onLogout, onRoleSwitch }: { onLogout: () => void; onRoleSwitch: (r: UserRole) => void }) {
  const user = getStoredUser()!;
  const { tab = 'overview' } = useParams<{ tab: string }>();
  const navigate = useNavigate();
  return (
    <StudentDashboard
      user={user}
      onLogout={onLogout}
      activeRole="student"
      onRoleSwitch={onRoleSwitch}
      activeTab={tab}
      onTabChange={(t: string) => navigate(`/dashboard/student/${t}`)}
    />
  );
}

function ParentDashboardWrapper({ onLogout, onRoleSwitch }: { onLogout: () => void; onRoleSwitch: (r: UserRole) => void }) {
  const user = getStoredUser()!;
  const { tab = 'overview' } = useParams<{ tab: string }>();
  const navigate = useNavigate();
  return (
    <ParentDashboard
      user={user}
      onLogout={onLogout}
      activeRole="parent"
      onRoleSwitch={onRoleSwitch}
      activeTab={tab}
      onTabChange={(t: string) => navigate(`/dashboard/parent/${t}`)}
    />
  );
}

// ─── App Content ─────────────────────────────────────────────────────────────

function AppContent() {
  const navigate = useNavigate();

  const handleLogin = async (userData: User, isSignup: boolean = false) => {
    setStoredUser(userData);
    if (!isSignup) {
      const primaryRole = userData.role || 'mentor';
      window.location.href = `/dashboard/${primaryRole}/overview`;
    }
  };

  const handleOnboardingComplete = (details: any) => {
    const current = getStoredUser();
    if (current) {
      const updated = { ...current, ...details };
      setStoredUser(updated);
      const primaryRole = updated.role || 'mentor';
      navigate(`/dashboard/${primaryRole}/overview`);
    }
  };

  const handleLogout = () => {
    setStoredUser(null);
    navigate('/');
  };

  const handleRoleSwitch = (role: UserRole) => {
    navigate(`/dashboard/${role}/overview`);
  };

  const user = getStoredUser();

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginSignup onLogin={handleLogin} />} />

      {/* Onboarding (requires session) */}
      <Route
        path="/signup/student-details"
        element={
          <ProtectedRoute>
            {user ? <Onboarding role="student" onComplete={handleOnboardingComplete} /> : null}
          </ProtectedRoute>
        }
      />
      <Route
        path="/signup/teacher-details"
        element={
          <ProtectedRoute>
            {user ? <Onboarding role="teacher" onComplete={handleOnboardingComplete} /> : null}
          </ProtectedRoute>
        }
      />
      <Route
        path="/signup/parent-details"
        element={
          <ProtectedRoute>
            {user ? <Onboarding role="parent" onComplete={handleOnboardingComplete} /> : null}
          </ProtectedRoute>
        }
      />

      {/* Mentor routes */}
      <Route path="/dashboard/mentor" element={<Navigate to="/dashboard/mentor/overview" replace />} />
      <Route
        path="/dashboard/mentor/student/:studentId"
        element={
          <RoleRoute allowedRoles={['mentor']}>
            <StudentProfilePage />
          </RoleRoute>
        }
      />
      <Route
        path="/dashboard/mentor/:tab"
        element={
          <RoleRoute allowedRoles={['mentor']}>
            <MentorDashboardWrapper onLogout={handleLogout} onRoleSwitch={handleRoleSwitch} />
          </RoleRoute>
        }
      />

      {/* Teacher routes */}
      <Route path="/dashboard/teacher" element={<Navigate to="/dashboard/teacher/overview" replace />} />
      <Route
        path="/dashboard/teacher/:tab"
        element={
          <RoleRoute allowedRoles={['teacher', 'mentor']}>
            <TeacherDashboardWrapper onLogout={handleLogout} onRoleSwitch={handleRoleSwitch} />
          </RoleRoute>
        }
      />

      {/* Student routes */}
      <Route path="/dashboard/student" element={<Navigate to="/dashboard/student/overview" replace />} />
      <Route
        path="/dashboard/student/:tab"
        element={
          <RoleRoute allowedRoles={['student']}>
            <StudentDashboardWrapper onLogout={handleLogout} onRoleSwitch={handleRoleSwitch} />
          </RoleRoute>
        }
      />

      {/* Parent routes */}
      <Route path="/dashboard/parent" element={<Navigate to="/dashboard/parent/overview" replace />} />
      <Route
        path="/dashboard/parent/:tab"
        element={
          <RoleRoute allowedRoles={['parent']}>
            <ParentDashboardWrapper onLogout={handleLogout} onRoleSwitch={handleRoleSwitch} />
          </RoleRoute>
        }
      />

      {/* Profile Page */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AcademicProvider>
      <ProfileModalProvider>
        <AppContent />
        <GlobalProfileModal />
        <Toaster
          position="top-right"
          richColors
          expand
          toastOptions={{
            style: { fontFamily: 'Inter, sans-serif', borderRadius: '12px' },
            duration: 4000,
          }}
        />
      </ProfileModalProvider>
    </AcademicProvider>
  );
}
