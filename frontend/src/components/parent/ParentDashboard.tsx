import React, { useState, useEffect, useCallback } from 'react';
import { Shield, Calendar, FileText, Bell, TrendingUp, AlertTriangle, IndianRupee, BookUser, Search, UserCheck } from 'lucide-react';
import { useAcademic } from '../../context/AcademicContext';
import { apiFetch } from '../../services/api';
import { FeesStatusBadge } from '../ui/FeesStatusBadge';
import { FeesSummaryCard } from '../ui/FeesSummaryCard';
import { RoleSwitcher } from '../ui/RoleSwitcher';
import { UserProfileDropdown } from '../ui/UserProfileDropdown';
import { NotificationBell } from '../ui/NotificationBell';
import { DashboardLayout } from '../layout/DashboardLayout';
import { ScrollableTableContainer } from '../ui/ScrollableTableContainer';
import { DashboardCard } from '../ui/DashboardCard';
import { RiskBadge } from '../ui/RiskBadge';
import { motion } from 'framer-motion';

interface User {
  email: string;
  role: 'mentor' | 'teacher' | 'student' | 'parent';
  name: string;
}

interface ParentDashboardProps {
  user: User;
  onLogout: () => void;
  activeRole?: 'mentor' | 'teacher' | 'student' | 'parent';
  onRoleSwitch?: (role: 'mentor' | 'teacher' | 'student' | 'parent') => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

type MenuItem = 'overview' | 'attendance' | 'marks' | 'risk' | 'alerts' | 'fees' | 'teachers';

interface Teacher {
  id: number;
  name: string;
  email: string;
  subject: string;
  semester: string;
}

const TEACHER_LIST: Teacher[] = [
  { id: 1, name: 'Dr. Sharma', email: 'sharma@college.edu', subject: 'Data Structures', semester: 'Sem 3' },
  { id: 2, name: 'Prof. Mehta', email: 'mehta@college.edu', subject: 'Mathematics', semester: 'Sem 2' },
  { id: 3, name: 'Dr. Patel', email: 'patel@college.edu', subject: 'Operating Systems', semester: 'Sem 4' },
  { id: 4, name: 'Prof. Rao', email: 'rao@college.edu', subject: 'Physics', semester: 'Sem 1' },
  { id: 5, name: 'Dr. Verma', email: 'verma@college.edu', subject: 'Database Systems', semester: 'Sem 5' },
  { id: 6, name: 'Prof. Joshi', email: 'joshi@college.edu', subject: 'Computer Networks', semester: 'Sem 5' },
  { id: 7, name: 'Dr. Kulkarni', email: 'kulkarni@college.edu', subject: 'Algorithms', semester: 'Sem 4' },
  { id: 8, name: 'Prof. Singh', email: 'singh@college.edu', subject: 'Digital Electronics', semester: 'Sem 2' },
];

interface ChildData {
  name: string;
  class: string;
  rollNumber: string;
  overallAttendance: number;
  overallMarks: number;
  riskLevel: 'high' | 'medium' | 'low';
}

interface SubjectData {
  subject: string;
  attendance: number;
  marks: number;
}

interface FeeRecord {
  id: number;
  feeType: 'College Fee' | 'Exam Fee' | 'Lab Fee';
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
}

interface Alert {
  id: number;
  title: string;
  message: string;
  date: string;
  priority: 'high' | 'medium' | 'low';
}

export function ParentDashboard({ user, onLogout, activeRole, onRoleSwitch, activeTab = 'overview', onTabChange }: ParentDashboardProps) {
  const activeMenu = (activeTab as MenuItem) || 'overview';
  const setActiveMenu = (tab: MenuItem) => onTabChange ? onTabChange(tab) : undefined;
  const [teacherSearch, setTeacherSearch] = useState('');

  const { students } = useAcademic();
  const child = students.length > 0 ? students[0] : null;

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);

  // Fetch real notifications/alerts for parent
  const fetchAlerts = useCallback(async () => {
    try {
      const res = await apiFetch<{ notifications: any[] }>('/notifications', { requireAuth: true });
      if (res?.notifications) {
        setAlerts(res.notifications.map((n, i) => ({
          id: n._id || i,
          title: n.title,
          message: n.message,
          date: n.createdAt ? n.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
          priority: (n.priority || 'medium') as 'high' | 'medium' | 'low'
        })));
      }
    } catch (e) { /* non-critical */ }
  }, []);

  // Fetch real fee notifications
  const fetchFees = useCallback(async () => {
    try {
      const res = await apiFetch<{ feeNotifications: any[] }>('/fee-notifications', { requireAuth: true });
      if (res?.feeNotifications && res.feeNotifications.length > 0) {
        setFeeRecords(res.feeNotifications.map((f, i) => ({
          id: f._id || i,
          feeType: 'College Fee',
          amount: f.fee_amount || 0,
          dueDate: f.deadline ? f.deadline.split('T')[0] : new Date().toISOString().split('T')[0],
          status: f.student_response === 'yes' ? 'paid' : 'pending'
        })));
      } else if (child?.paymentHistory && child.paymentHistory.length > 0) {
        setFeeRecords(child.paymentHistory.map((p, i) => ({
          id: i + 1,
          feeType: 'College Fee',
          amount: p.amount || 0,
          dueDate: p.date || new Date().toISOString().split('T')[0],
          status: (p.status || 'paid') as any
        })));
      } else {
        setFeeRecords([]);
      }
    } catch (e) { /* non-critical */ }
  }, [child]);

  useEffect(() => {
    fetchAlerts();
    fetchFees();
  }, [fetchAlerts, fetchFees]);

  // Derived child data from database
  const childData: ChildData = child ? {
    name: child.name || 'Child',
    class: `${child.department || 'B.Tech'} - Sem ${child.semester || 1}`,
    rollNumber: child.enrollment_no || child.studentId || 'N/A',
    overallAttendance: child.attendance || 0,
    overallMarks: child.marks || 0,
    riskLevel: (child.riskLevel || 'low') as 'high' | 'medium' | 'low',
  } : {
    name: 'No Child Linked',
    class: 'N/A',
    rollNumber: 'N/A',
    overallAttendance: 0,
    overallMarks: 0,
    riskLevel: 'low',
  };

  const subjectData: SubjectData[] = (child?.subjectRecords && child.subjectRecords.length > 0)
    ? child.subjectRecords.map(r => ({
        subject: r.subject,
        attendance: r.totalClasses > 0 ? Math.round((r.attended / r.totalClasses) * 100) : (child.attendance || 0),
        marks: r.totalMarks > 0 ? Math.round((r.marksObtained / r.totalMarks) * 100) : (child.marks || 0),
      }))
    : [];

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getRiskExplanation = (level: string) => {
    switch (level) {
      case 'high':
        return 'Your child needs immediate attention and support. Low attendance and marks indicate academic difficulties. Please connect with the mentor soon.';
      case 'medium':
        return 'Your child is performing adequately but there is room for improvement. Encourage better attendance and study habits to avoid future issues.';
      case 'low':
        return 'Your child is doing well academically. Continue to support and encourage their good performance.';
      default:
        return '';
    }
  };

  const pageLabels: Record<MenuItem, string> = {
    overview: 'Parent Dashboard',
    attendance: 'Attendance Overview',
    marks: 'Academic Performance',
    risk: 'Risk Assessment',
    alerts: 'Behavioral Alerts',
    fees: 'Fees & Dues',
    teachers: 'Teacher Details',
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/[0.06] flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
          <Shield className="size-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-white tracking-tight">RiskTrack</p>
          <p className="text-[10px] text-slate-400 font-medium">Parent Portal</p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto premium-scrollbar">
        {([
          { key: 'overview',    icon: TrendingUp,    label: 'Child Overview' },
          { key: 'fees',        icon: IndianRupee,   label: 'Fees & Dues' },
          { key: 'attendance',  icon: Calendar,      label: 'Attendance' },
          { key: 'marks',       icon: FileText,      label: 'Marks Summary' },
          { key: 'risk',        icon: AlertTriangle, label: 'Risk Status' },
          { key: 'alerts',      icon: Bell,          label: 'Mentor Alerts' },
          { key: 'teachers',    icon: BookUser,      label: 'Teacher Details' },
        ] as const).map(({ key, icon: Icon, label }) => {
          const isActive = activeMenu === key;
          return (
            <motion.button
              key={key}
              onClick={() => setActiveMenu(key as MenuItem)}
              whileHover={{ x: 2 }}
              transition={{ duration: 0.15 }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-white/10 text-white shadow-sm border border-white/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
              }`}
            >
              <Icon className={`size-4 flex-shrink-0 ${isActive ? 'text-violet-400' : ''}`} />
              <span>{label}</span>
              {isActive && <motion.div layoutId="parent-nav-indicator" className="ml-auto size-1.5 rounded-full bg-violet-400" />}
            </motion.button>
          );
        })}
      </nav>
      <div className="px-3 py-4 border-t border-white/[0.06]">
        <UserProfileDropdown user={user as any} onLogout={onLogout} />
      </div>
    </div>
  );

  const topbarContent = (
    <div className="flex items-center justify-between gap-2 w-full">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-0.5">
          <span>Parent Portal</span>
          <span>/</span>
          <span className="text-slate-600 font-medium">{pageLabels[activeMenu]}</span>
        </div>
        <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate leading-tight">{pageLabels[activeMenu]}</h1>
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
        {activeRole && onRoleSwitch && (
          <RoleSwitcher currentRole={activeRole} availableRoles={[user.role]} onRoleChange={onRoleSwitch} />
        )}
        <NotificationBell />

      </div>
    </div>
  );

  return (
    <DashboardLayout sidebar={sidebarContent} topbar={topbarContent}>
      <motion.div key={activeMenu} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
        {activeMenu === 'overview' && (
            <div className="space-y-6">
              {/* Child Info Card */}
              <div className="bg-white p-6 rounded-lg border border-slate-200">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-1">{childData.name}</h3>
                    <p className="text-slate-600 mb-1">{childData.class}</p>
                    <p className="text-sm text-slate-500">Roll Number: {childData.rollNumber}</p>
                  </div>
                  <span className={`px-4 py-2 rounded-full text-sm font-medium border ${getRiskColor(childData.riskLevel)}`}>
                    {childData.riskLevel === 'low' ? 'Doing Well' :
                      childData.riskLevel === 'medium' ? 'Needs Improvement' :
                        'Needs Urgent Attention'}
                  </span>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-600">Overall Attendance</span>
                    <Calendar className="size-5 text-slate-400" />
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{childData.overallAttendance}%</p>
                  <p className="text-sm text-slate-500 mt-1">
                    {childData.overallAttendance >= 75 ? 'Above minimum requirement' : 'Below minimum requirement'}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-600">Overall Marks</span>
                    <FileText className="size-5 text-slate-400" />
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{childData.overallMarks}%</p>
                  <p className="text-sm text-slate-500 mt-1">Average across all subjects</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-600">Urgent Alerts</span>
                    <Bell className="size-5 text-slate-400" />
                  </div>
                  <p className="text-3xl font-bold text-slate-900">
                    {alerts.filter(a => a.priority === 'high').length}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">Requires your attention</p>
                </div>
              </div>



              {/* Performance Overview */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg border border-slate-200">
                  <div className="p-6 border-b border-slate-200">
                    <h3 className="font-semibold text-slate-900">Attendance by Subject</h3>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      {subjectData.map((subject, index) => (
                        <div key={index}>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-slate-700">{subject.subject}</span>
                            <span className="font-medium text-slate-900">{subject.attendance}%</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${subject.attendance >= 75 ? 'bg-green-500' :
                                subject.attendance >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                              style={{ width: `${subject.attendance}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-slate-200">
                  <div className="p-6 border-b border-slate-200">
                    <h3 className="font-semibold text-slate-900">Marks by Subject</h3>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      {subjectData.map((subject, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-slate-700">{subject.subject}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-900">{subject.marks}%</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${subject.marks >= 75 ? 'bg-green-100 text-green-800' :
                              subject.marks >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                              {subject.marks >= 75 ? 'Good' : subject.marks >= 60 ? 'Average' : 'Weak'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent High Priority Alerts */}
              {alerts.filter(a => a.priority === 'high').length > 0 && (
                <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
                  <div className="flex items-start gap-4">
                    <AlertTriangle className="size-6 text-red-600 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-red-900 mb-2">Urgent: Action Required</h3>
                      {alerts.filter(a => a.priority === 'high').map(alert => (
                        <div key={alert.id} className="mb-3 last:mb-0">
                          <p className="font-medium text-red-800">{alert.title}</p>
                          <p className="text-red-700 text-sm">{alert.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeMenu === 'attendance' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">Detailed Attendance Summary</h3>
                  <p className="text-sm text-slate-600 mt-1">Attendance records across all subjects</p>
                </div>
                <ScrollableTableContainer maxHeight="350px">
                  <table className="w-full">
                    <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Subject</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Attendance %</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Status</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {subjectData.map((subject, index) => (
                        <motion.tr
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: index * 0.02 }}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-6 py-4 text-slate-900">{subject.subject}</td>
                          <td className="px-6 py-4">
                            <span className="font-medium text-slate-900">{subject.attendance}%</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${subject.attendance >= 75 ? 'bg-green-100 text-green-800' :
                              subject.attendance >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                              {subject.attendance >= 75 ? 'Satisfactory' :
                                subject.attendance >= 60 ? 'Needs Improvement' :
                                  'Critical'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-600 text-sm">
                            {subject.attendance < 75 ? 'Below minimum requirement' : 'On track'}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </ScrollableTableContainer>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-2">Attendance Guidelines</h3>
                <ul className="space-y-2 text-blue-800 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="font-semibold mt-0.5">•</span>
                    <span>Minimum 75% attendance is required in each subject</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-semibold mt-0.5">•</span>
                    <span>Below 60% attendance may result in academic penalties</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-semibold mt-0.5">•</span>
                    <span>Regular attendance is crucial for academic success</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeMenu === 'marks' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">Academic Performance Summary</h3>
                  <p className="text-sm text-slate-600 mt-1">Test marks and grades across subjects</p>
                </div>
                <ScrollableTableContainer maxHeight="350px">
                  <table className="w-full">
                    <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Subject</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Marks %</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Grade</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Performance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {subjectData.map((subject, index) => (
                        <motion.tr
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: index * 0.02 }}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-6 py-4 text-slate-900">{subject.subject}</td>
                          <td className="px-6 py-4">
                            <span className="font-medium text-slate-900">{subject.marks}%</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${subject.marks >= 90 ? 'bg-green-100 text-green-800' :
                              subject.marks >= 75 ? 'bg-blue-100 text-blue-800' :
                                subject.marks >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                              }`}>
                              {subject.marks >= 90 ? 'A+' :
                                subject.marks >= 75 ? 'A' :
                                  subject.marks >= 60 ? 'B' : 'C'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-600 text-sm">
                            {subject.marks >= 75 ? 'Excellent' :
                              subject.marks >= 60 ? 'Good' :
                                'Needs improvement'}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </ScrollableTableContainer>
              </div>

              <div className="bg-white p-6 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4">Overall Performance Analysis</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-slate-600 text-sm mb-1">Average Score</p>
                    <p className="text-2xl font-bold text-slate-900">{childData.overallMarks}%</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-slate-600 text-sm mb-1">Strong Subjects</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {subjectData.filter(s => s.marks >= 75).length}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-slate-600 text-sm mb-1">Needs Support</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {subjectData.filter(s => s.marks < 60).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeMenu === 'risk' && (
            <div className="space-y-6">
              <div className={`p-6 rounded-lg border-2 ${getRiskColor(childData.riskLevel)}`}>
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                    {childData.riskLevel === 'high' ? (
                      <AlertTriangle className="size-6 text-red-600" />
                    ) : childData.riskLevel === 'medium' ? (
                      <AlertTriangle className="size-6 text-yellow-600" />
                    ) : (
                      <TrendingUp className="size-6 text-green-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">
                      Current Risk Level: {childData.riskLevel.charAt(0).toUpperCase() + childData.riskLevel.slice(1)}
                    </h3>
                    <p className="mb-4">{getRiskExplanation(childData.riskLevel)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4">What Does This Mean?</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">How Risk is Calculated:</h4>
                    <p className="text-slate-600 text-sm mb-2">
                      Our AI system analyzes multiple factors to assess your child's academic risk level:
                    </p>
                    <ul className="space-y-2 text-slate-600 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="font-semibold text-slate-900 mt-0.5">•</span>
                        <span>Attendance percentage across all subjects</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-semibold text-slate-900 mt-0.5">•</span>
                        <span>Test and examination marks</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-semibold text-slate-900 mt-0.5">•</span>
                        <span>Lab attendance and participation</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-semibold text-slate-900 mt-0.5">•</span>
                        <span>Overall engagement and performance trends</span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">What You Can Do:</h4>
                    <ul className="space-y-2 text-slate-600 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="font-semibold text-slate-900 mt-0.5">•</span>
                        <span>Regularly check attendance and marks</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-semibold text-slate-900 mt-0.5">•</span>
                        <span>Encourage your child to maintain regular attendance</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-semibold text-slate-900 mt-0.5">•</span>
                        <span>Communicate with mentors about support needed</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-semibold text-slate-900 mt-0.5">•</span>
                        <span>Attend parent-mentor meetings when scheduled</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4">Contact Mentor</h3>
                <p className="text-slate-600 mb-4">
                  If you have concerns about your child's performance, please reach out to their academic mentor.
                </p>
                <button className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
                  Request Meeting with Mentor
                </button>
              </div>
            </div>
          )}

          {activeMenu === 'fees' && (
            <div className="space-y-6">
              {/* Fees Summary Cards */}
              <div className="grid md:grid-cols-3 gap-6">
                <FeesSummaryCard
                  title="Total Fees"
                  amount={feeRecords.reduce((sum, r) => sum + r.amount, 0)}
                  type="total"
                />
                <FeesSummaryCard
                  title="Paid Amount"
                  amount={feeRecords.filter(r => r.status === 'paid').reduce((sum, r) => sum + r.amount, 0)}
                  type="paid"
                />
                <FeesSummaryCard
                  title="Pending Due"
                  amount={feeRecords.filter(r => r.status !== 'paid').reduce((sum, r) => sum + r.amount, 0)}
                  type="pending"
                />
              </div>

              {/* Detailed Fees Table */}
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">Fee Details</h3>
                  <p className="text-sm text-slate-600 mt-1">Breakdown of all applicable fees and their status</p>
                </div>
                <ScrollableTableContainer maxHeight="350px">
                  <table className="w-full">
                    <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Fee Type</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Due Date</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Amount</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {feeRecords.map((record, idx) => (
                        <motion.tr
                          key={record.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: idx * 0.02 }}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-6 py-4 font-medium text-slate-900">{record.feeType}</td>
                          <td className="px-6 py-4 text-slate-600">
                            {new Date(record.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-900">
                            ₹{record.amount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-6 py-4">
                            <FeesStatusBadge status={record.status} />
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </ScrollableTableContainer>
              </div>

              {/* Payment Instructions */}
              <div className="bg-white p-6 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4">Payment Instructions</h3>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <p className="text-yellow-800 text-sm">
                    <strong>Important:</strong> Tuition fees must be paid before the commencement of end-semester examinations.
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-600">
                  <div>
                    <p className="font-medium text-slate-900 mb-2">Online Payment:</p>
                    <p>Visit the college portal at payments.university.edu to pay online via Credit Card, Debit Card, or Net Banking.</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 mb-2">Offline Payment:</p>
                    <p>Fees can be paid at the college accounts office via Demand Draft drawn in favor of "University College of Technology" payable at Mumbai.</p>
                  </div>
                </div>
              </div>
            </div>
          )}



          {activeMenu === 'alerts' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-slate-200">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">Alerts & Notifications from Mentor</h3>
                  <p className="text-sm text-slate-600 mt-1">Important updates about your child's academic progress</p>
                </div>
                <ScrollableTableContainer maxHeight="280px">
                  <div className="divide-y divide-slate-200">
                    {alerts.map((alert, idx) => (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.03 }}
                        className="p-6 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-medium text-slate-900">{alert.title}</h4>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(alert.priority)}`}>
                                {alert.priority.charAt(0).toUpperCase() + alert.priority.slice(1)} Priority
                              </span>
                            </div>
                            <p className="text-slate-600 mb-2">{alert.message}</p>
                            <p className="text-sm text-slate-500">
                              {new Date(alert.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        {alert.priority === 'high' && (
                          <button className="mt-3 px-4 py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800 transition-colors">
                            Acknowledge & Take Action
                          </button>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </ScrollableTableContainer>
              </div>
            </div>
          )}

          {activeMenu === 'teachers' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">Teacher Directory</h3>
                  <p className="text-sm text-slate-600 mt-1">View teachers responsible for subjects and semesters.</p>
                </div>
                <div className="p-4 border-b border-slate-200 bg-slate-50">
                  <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <input
                      type="text"
                      value={teacherSearch}
                      onChange={(e) => setTeacherSearch(e.target.value)}
                      placeholder="Search teacher or subject..."
                      className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white"
                    />
                  </div>
                </div>
                <ScrollableTableContainer maxHeight="350px">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-600">Teacher Name</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-600">Email ID</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-600">Subject</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-600">Semester</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {TEACHER_LIST
                        .filter(t =>
                          t.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
                          t.subject.toLowerCase().includes(teacherSearch.toLowerCase())
                        )
                        .map((teacher, idx) => (
                          <motion.tr
                            key={teacher.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: idx * 0.02 }}
                            className="hover:bg-slate-50 transition-colors"
                          >
                            <td className="px-6 py-4 font-medium text-slate-900">{teacher.name}</td>
                            <td className="px-6 py-4 text-slate-600">{teacher.email}</td>
                            <td className="px-6 py-4 text-slate-600">{teacher.subject}</td>
                            <td className="px-6 py-4">
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium">{teacher.semester}</span>
                            </td>
                          </motion.tr>
                        ))
                      }
                      {TEACHER_LIST.filter(t =>
                        t.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
                        t.subject.toLowerCase().includes(teacherSearch.toLowerCase())
                      ).length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-6 py-10 text-center text-slate-500 text-sm">No teachers found matching your search.</td>
                          </tr>
                        )}
                    </tbody>
                  </table>
                </ScrollableTableContainer>
              </div>
            </div>
          )}

      </motion.div>
    </DashboardLayout>
  );
}
