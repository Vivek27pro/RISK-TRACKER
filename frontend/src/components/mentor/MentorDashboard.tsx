import React, { useState } from 'react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Shield, Upload, AlertTriangle, Calendar, Bell, FileText, LogOut, BarChart3, Users, IndianRupee, CheckCircle, Clock, BookOpen, Search, Brain, Grid, Plus, Eye, Edit, X, Layers, Mail } from 'lucide-react';
import { FeesStatusBadge } from '../ui/FeesStatusBadge';
import { FeesSummaryCard } from '../ui/FeesSummaryCard';
import { RoleSwitcher } from '../ui/RoleSwitcher';
import { useAcademic, Student } from '../../context/AcademicContext';
import { UserProfileDropdown } from '../ui/UserProfileDropdown';
import { NotificationBell } from '../ui/NotificationBell';
import { DashboardLayout } from '../layout/DashboardLayout';

import { StudentProfileModal } from '../profile/StudentProfileModal';
import { ScrollableTableContainer } from '../ui/ScrollableTableContainer';
import { DashboardCard } from '../ui/DashboardCard';
import { RiskBadge } from '../ui/RiskBadge';
import { ClickableUserName } from '../ui/ClickableUserName';
import { motion, AnimatePresence } from 'framer-motion';

import { apiFetch } from '../../services/api';
import { AddStudentSection } from '../student/AddStudentSection';
import { ExcelImportModal } from '../ui/ExcelImportModal';
import { UserPlus, FileSpreadsheet } from 'lucide-react';

interface User {
  email: string;
  role: 'mentor' | 'teacher' | 'student' | 'parent';
  name: string;
  isMentor?: boolean;
}

interface MentorDashboardProps {
  user: User;
  activeRole: 'mentor' | 'teacher' | 'student' | 'parent';
  onLogout: () => void;
  onRoleSwitch: (role: 'mentor' | 'teacher' | 'student' | 'parent') => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

type MenuItem = 'overview' | 'add_student' | 'risk' | 'events' | 'notifications' | 'reports' | 'teachers';

interface PaymentRecord {
  id: number;
  date: string;
  amount: number;
  mode: 'Online' | 'Cash' | 'DD';
  status: 'paid' | 'pending' | 'failed';
}


interface FeeRecord {
  id: number;
  studentName: string;
  studentId: number;
  feeType: 'College Fee' | 'Exam Fee' | 'Lab Fee';
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
}

interface Event {
  id: number;
  title: string;
  startDate: string;
  endDate: string;
  description: string;
  targetAudience?: string;
  status: 'scheduled' | 'active' | 'completed';
}

interface Notification {
  _id: string;
  title: string;
  message: string;
  targetAudience: string;
  createdAt: string;
}

interface Teacher {
  id: number;
  name: string;
  email: string;
  subject: string;
  semester: string;
  department: string;
}

const TEACHERS: Teacher[] = [
  { id: 1, name: 'Dr. Sharma', email: 'sharma@college.edu', subject: 'Data Structures', semester: 'Sem 3', department: 'Computer Science' },
  { id: 2, name: 'Prof. Mehta', email: 'mehta@college.edu', subject: 'Mathematics', semester: 'Sem 2', department: 'Science' },
  { id: 3, name: 'Dr. Patel', email: 'patel@college.edu', subject: 'Operating Systems', semester: 'Sem 4', department: 'Computer Science' },
  { id: 4, name: 'Prof. Rao', email: 'rao@college.edu', subject: 'Physics', semester: 'Sem 1', department: 'Science' },
  { id: 5, name: 'Dr. Verma', email: 'verma@college.edu', subject: 'Database Systems', semester: 'Sem 5', department: 'Computer Science' },
  { id: 6, name: 'Prof. Joshi', email: 'joshi@college.edu', subject: 'Computer Networks', semester: 'Sem 5', department: 'Computer Science' },
  { id: 7, name: 'Dr. Kulkarni', email: 'kulkarni@college.edu', subject: 'Algorithms', semester: 'Sem 4', department: 'Computer Science' },
  { id: 8, name: 'Prof. Singh', email: 'singh@college.edu', subject: 'Digital Electronics', semester: 'Sem 2', department: 'Electronics' },
];

interface SubjectMark {
  name: string;
  marks: number;
  total: number;
}

interface SemesterRecord {
  semester: number;
  subjects: SubjectMark[];
}

const CURRENT_SEMESTER_MARKS: SubjectMark[] = [
  { name: 'Data Structures', marks: 55, total: 100 },
  { name: 'Operating System', marks: 48, total: 100 },
  { name: 'Database Systems', marks: 62, total: 100 },
  { name: 'Computer Networks', marks: 51, total: 100 },
];

const SEMESTER_HISTORY: SemesterRecord[] = [
  { semester: 1, subjects: [{ name: 'Mathematics I', marks: 72, total: 100 }, { name: 'Physics', marks: 65, total: 100 }, { name: 'Basic Electronics', marks: 70, total: 100 }, { name: 'Engineering Drawing', marks: 80, total: 100 }] },
  { semester: 2, subjects: [{ name: 'Mathematics II', marks: 68, total: 100 }, { name: 'Chemistry', marks: 60, total: 100 }, { name: 'Programming Fundamentals', marks: 75, total: 100 }, { name: 'Communication Skills', marks: 82, total: 100 }] },
  { semester: 3, subjects: [{ name: 'Mathematics III', marks: 58, total: 100 }, { name: 'Digital Logic Design', marks: 63, total: 100 }, { name: 'Object Oriented Programming', marks: 70, total: 100 }, { name: 'Discrete Mathematics', marks: 55, total: 100 }] },
  { semester: 4, subjects: [{ name: 'Mathematics IV', marks: 68, total: 100 }, { name: 'Algorithms', marks: 72, total: 100 }, { name: 'Computer Networks', marks: 60, total: 100 }, { name: 'Microprocessor', marks: 65, total: 100 }] },
  { semester: 5, subjects: [{ name: 'Data Structures', marks: 55, total: 100 }, { name: 'Operating System', marks: 48, total: 100 }, { name: 'Database Systems', marks: 62, total: 100 }, { name: 'Computer Networks', marks: 51, total: 100 }] },
  { semester: 6, subjects: [{ name: 'Compiler Design', marks: 45, total: 100 }, { name: 'Artificial Intelligence', marks: 58, total: 100 }, { name: 'Software Engineering', marks: 70, total: 100 }, { name: 'Web Technologies', marks: 74, total: 100 }] },
  { semester: 7, subjects: [{ name: 'Machine Learning', marks: 62, total: 100 }, { name: 'Cloud Computing', marks: 55, total: 100 }, { name: 'Data Mining', marks: 49, total: 100 }, { name: 'Project Management', marks: 78, total: 100 }] },
  { semester: 8, subjects: [{ name: 'Information Security', marks: 60, total: 100 }, { name: 'Mobile Application Dev', marks: 68, total: 100 }, { name: 'Big Data Analytics', marks: 53, total: 100 }, { name: 'Major Project', marks: 82, total: 100 }] },
];

export function MentorDashboard({ user, activeRole, onLogout, onRoleSwitch, activeTab = 'overview', onTabChange }: MentorDashboardProps) {
  const activeMenu = (activeTab as MenuItem) || 'overview';
  const setActiveMenu = (tab: MenuItem) => onTabChange ? onTabChange(tab) : undefined;
  const navigate = useNavigate();
  const [feeFilter, setFeeFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'College Fee' | 'Exam Fee' | 'Lab Fee'>('all');
  const [selectedSemester, setSelectedSemester] = useState<number>(5);

  const [selectedRisk, setSelectedRisk] = useState<'all' | 'high' | 'medium' | 'low'>('high');
  const [overviewSearch, setOverviewSearch] = useState('');
  const [overviewRiskFilter, setOverviewRiskFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // Added states for Edit Student functionality
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    enrollment_no: '',
    department: '',
    semester: 1,
    section: '',
    email: '',
    password: '',
    contact: '',
    address: ''
  });

  const { students, refreshData } = useAcademic();
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([
    { id: 1, studentName: 'Rahul Kumar', studentId: 1, feeType: 'College Fee', amount: 45000, dueDate: '2026-01-15', status: 'overdue' },
    { id: 2, studentName: 'Sneha Reddy', studentId: 4, feeType: 'Exam Fee', amount: 2500, dueDate: '2026-02-10', status: 'pending' },
    { id: 3, studentName: 'Vikram Singh', studentId: 5, feeType: 'Lab Fee', amount: 5000, dueDate: '2026-01-20', status: 'overdue' },
    { id: 4, studentName: 'Priya Sharma', studentId: 2, feeType: 'College Fee', amount: 45000, dueDate: '2026-01-15', status: 'paid' },
    { id: 5, studentName: 'Amit Patel', studentId: 3, feeType: 'Exam Fee', amount: 2500, dueDate: '2026-02-10', status: 'paid' },
    { id: 6, studentName: 'Rahul Kumar', studentId: 1, feeType: 'Lab Fee', amount: 5000, dueDate: '2026-01-20', status: 'pending' },
  ]);

  const handleConfirmPayment = (id: number) => {
    setFeeRecords(prev => prev.map(record =>
      record.id === id ? { ...record, status: 'paid' } : record
    ));
  };

  const handleSendReminder = (studentName: string, amount: number) => {
    toast.info(`Reminder sent to ${studentName} for pending amount ₹${amount}`);
  };

  const filteredFees = feeRecords.filter(record => {
    const matchesStatus = feeFilter === 'all' || record.status === feeFilter;
    const matchesType = typeFilter === 'all' || record.feeType === typeFilter;
    return matchesStatus && matchesType;
  });

  const getEventStatus = (startDate: string, endDate: string): 'scheduled' | 'active' | 'completed' => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (today < start) return 'scheduled';
    if (today > end) return 'completed';
    return 'active';
  };

  const [events, setEvents] = useState<Event[]>([
    { id: 1, title: 'Academic Counselling - High Risk Students', startDate: '2026-02-05', endDate: '2026-02-07', description: 'Counselling session for students in high risk category', status: 'completed' },
    { id: 2, title: 'Career Guidance Session', startDate: '2026-03-10', endDate: '2026-03-11', description: '', status: 'scheduled' },
    { id: 3, title: 'Parent-Teacher Meeting', startDate: '2026-01-28', endDate: '2026-01-28', description: '', status: 'completed' },
  ]);

  const [teachersList, setTeachersList] = useState<Teacher[]>([]);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventStartDate, setNewEventStartDate] = useState('');
  const [newEventEndDate, setNewEventEndDate] = useState('');
  const [newEventDescription, setNewEventDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('All');
  const [recipientType, setRecipientType] = useState('All Students');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [selectedStudentForNotify, setSelectedStudentForNotify] = useState<Student | null>(null);
  const [notifyMessage, setNotifyMessage] = useState('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [parentSearchTerm, setParentSearchTerm] = useState('');
  const [selectedParent, setSelectedParent] = useState<{ parentName: string; studentName: string; studentId: string } | null>(null);
  const [teacherSearch, setTeacherSearch] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('All');
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [isTeacherExcelOpen, setIsTeacherExcelOpen] = useState(false);
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [newTeacherSubject, setNewTeacherSubject] = useState('');
  const [newTeacherSemester, setNewTeacherSemester] = useState('Sem 1');
  const [newTeacherDepartment, setNewTeacherDepartment] = useState('Computer Science');

  // Edit Handlers added
  const handleOpenEditModal = (student: any) => {
    setEditingStudent(student);
    setEditForm({
        name: student.name || student.studentName ||'',
        enrollment_no: student.enrollment_id || student.enrollment_no || student.studentId ||'',
        department: student.department || 'Computer Science',
        semester: student.semester || 1,
        section: student.section || '',
        email: student.email || '',
        password: '', // Password blank rakhvo safe che
        contact: student.contact || student.phone ||'',
        address: student.address || ''
    });
    setIsEditModalOpen(true);
};

 const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    try {
        const studentId = editingStudent.id || editingStudent._id;
        console.log("Sending Payload:", editForm); 
        
        await apiFetch(`/students/${studentId}`, {
            method: 'PUT',
            body: editForm
        });
        toast.success('Student details updated successfully!');
        setIsEditModalOpen(false);
        if (typeof refreshData === 'function') refreshData();
    } catch (err: any) {
        toast.error(err.message || 'Failed to update student details');
    }
};
  const handleBulkTeacherImport = async (records: any[]) => {
    const res = await apiFetch<any>('/teachers/upload', {
      method: 'POST',
      body: { records }
    });
    return {
      inserted: res.inserted || 0,
      failed: res.failed || 0,
      errors: res.errors || []
    };
  };

  const loadTeachers = async () => {
    try {
      const data = await apiFetch<any>('/teachers');
      if (data?.teachers && Array.isArray(data.teachers)) {
        const mapped = data.teachers.map((t: any, idx: number) => ({
          id: t._id || idx + 1,
          name: t.account_id?.name || t.name || 'Faculty Member',
          email: t.account_id?.email || t.email || 'N/A',
          subject: t.subjects?.[0]?.subject_name || 'Computer Science',
          semester: `Sem ${t.subjects?.[0]?.semester || 1}`,
          department: t.department || 'Computer Science'
        }));
        setTeachersList(mapped);
      }
    } catch (err) {
      console.error('Failed to load teachers:', err);
    }
  };

  const loadEvents = async () => {
    try {
      const data = await apiFetch<any>('/events');
      if (data?.events && Array.isArray(data.events)) {
        const mapped = data.events.map((e: any, idx: number) => ({
          id: e._id || idx + 1,
          title: e.title,
          startDate: e.date ? new Date(e.date).toISOString().split('T')[0] : '2026-02-01',
          endDate: e.endDate ? new Date(e.endDate).toISOString().split('T')[0] : e.date ? new Date(e.date).toISOString().split('T')[0] : '2026-02-01',
          description: e.description || '',
          targetAudience: e.targetAudience || 'All',
          status: e.status || 'scheduled'
        }));
        setEvents(mapped);
      }
    } catch (err) {
      console.error('Failed to load events:', err);
    }
  };

  React.useEffect(() => {
    loadTeachers();
    loadEvents();
  }, []);

  const loadNotifications = async () => {
    try {
      const result = await apiFetch<{ notifications: Notification[] }>('/notifications?sent=true');
      setNotifications(result.notifications || []);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load notification history');
    }
  };

  React.useEffect(() => { loadNotifications(); }, []);

  const handleSendNotification = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!notificationMessage.trim()) return toast.error('Please enter a message.');
    const selectedStudent = students.find(s => s.name === studentSearchTerm);
    const isSpecificRecipient = recipientType === 'Specific Student' || recipientType === 'Specific Parent';
    const accountId = recipientType === 'Specific Parent'
      ? selectedParent?.studentId
      : selectedStudent ? String(selectedStudent.id) : undefined;
    if (isSpecificRecipient && !accountId) return toast.error('Select a recipient first.');
    if (recipientType === 'Specific Parent' && !selectedParent) return toast.error('Select a parent first.');
    try {
      const payload = {
        targetAudience: recipientType,
        message: notificationMessage.trim(),
        ...(isSpecificRecipient ? { account_id: accountId } : {})
      };
      await apiFetch('/notifications', { method: 'POST', body: payload });
      toast.success('Notification sent successfully.');
      setNotificationMessage('');
      await loadNotifications();
    } catch (error: any) {
      toast.error(error.message || 'Failed to send notification');
    }
  };

  const handleRiskNotifySubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedStudentForNotify || !notifyMessage.trim()) {
      toast.error('Enter a message before sending.');
      return;
    }

    try {
      await apiFetch('/notifications', {
        method: 'POST',
        body: {
          targetAudience: 'Specific Student',
          account_id: String(selectedStudentForNotify.id),
          message: notifyMessage.trim(),
        },
      });
      toast.success(`Notification sent to ${selectedStudentForNotify.name}.`);
      setIsNotifyModalOpen(false);
      setSelectedStudentForNotify(null);
      setNotifyMessage('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send notification.');
    }
  };

  const handleCreateEvent = async () => {
    if (!newEventTitle || !newEventStartDate) {
      toast.error('Event title and date are required.');
      return;
    }

    try {
      await apiFetch('/events', {
        method: 'POST',
        body: {
          title: newEventTitle,
          description: newEventDescription,
          targetAudience,
          date: newEventStartDate,
          endDate: newEventEndDate || newEventStartDate,
          status: 'scheduled'
        }
      });
      toast.success(`Event "${newEventTitle}" scheduled successfully!`);
      setNewEventTitle('');
      setNewEventStartDate('');
      setNewEventEndDate('');
      setNewEventDescription('');
      setTargetAudience('All');
      loadEvents();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create event');
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName || !newTeacherEmail) {
      toast.error('Faculty Name and Email are required.');
      return;
    }

    try {
      const teacherIdGenerated = `TCH${Date.now()}`;
      const semNum = Number(newTeacherSemester.replace('Sem ', '')) || 1;

      await apiFetch('/teachers', {
        method: 'POST',
        body: {
          name: newTeacherName.trim(),
          email: newTeacherEmail.trim(),
          teacher_id: teacherIdGenerated,
          department: newTeacherDepartment,
          subject: newTeacherSubject.trim(),
          semester: semNum
        }
      });

      toast.success(`Faculty member "${newTeacherName}" added successfully!`);
      setNewTeacherName('');
      setNewTeacherEmail('');
      setNewTeacherSubject('');
      setNewTeacherSemester('Sem 1');
      setNewTeacherDepartment('Computer Science');
      setShowAddTeacherModal(false);
      loadTeachers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to add faculty member');
    }
  };

  const highRisk = students.filter(s => s.riskLevel === 'high').length;
  const mediumRisk = students.filter(s => s.riskLevel === 'medium').length;
  const lowRisk = students.filter(s => s.riskLevel === 'low').length;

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
  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/[0.06] flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg shadow-indigo-500/20">
          <Shield className="size-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-white tracking-tight">RiskTrack</p>
          <p className="text-[10px] text-slate-400 font-medium">Mentor Portal</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto premium-scrollbar">
        {([
          { key: 'overview',       icon: BarChart3,     label: 'Overview' },
          { key: 'add_student',    icon: UserPlus,      label: 'Add Student' },
          { key: 'risk',           icon: AlertTriangle, label: 'Risk Analysis' },
          { key: 'events',         icon: Calendar,      label: 'Events & Counselling' },
          { key: 'notifications',  icon: Bell,          label: 'Notifications' },
          { key: 'reports',        icon: FileText,      label: 'Reports' },
          { key: 'teachers',       icon: Users,         label: 'Teacher Records' },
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
              <Icon className={`size-4 flex-shrink-0 ${isActive ? 'text-indigo-400' : ''}`} />
              <span>{label}</span>
              {isActive && (
                <motion.div
                  layoutId="mentor-nav-indicator"
                  className="ml-auto size-1.5 rounded-full bg-indigo-400"
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-white/[0.06]">
        <UserProfileDropdown user={user as any} onLogout={onLogout} />
      </div>
    </div>
  );
  const pageLabels: Record<MenuItem, string> = {
    overview: 'Dashboard Overview',
    add_student: 'Add New Student',
    risk: 'Risk Analysis',
    events: 'Events & Counselling',
    notifications: 'Notifications',
    reports: 'Reports',
    teachers: 'Teacher Records',
  };

  const topbarContent = (
    <div className="flex items-center justify-between gap-2 w-full">
      <div className="min-w-0">
          <>
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-0.5">
              <span>Mentor Portal</span>
              <span>/</span>
              <span className="text-slate-600 font-medium">{pageLabels[activeMenu]}</span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate leading-tight">
              {pageLabels[activeMenu]}
            </h1>
          </>
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
        <RoleSwitcher currentRole={activeRole} availableRoles={user.isMentor ? [user.role, 'mentor'] : [user.role]} onRoleChange={onRoleSwitch} />
        
        <NotificationBell />

      </div>
    </div>
  );

  return (
    <DashboardLayout sidebar={sidebarContent} topbar={topbarContent}>
      <motion.div
        key={activeMenu}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
          {activeMenu === 'add_student' && (
            <AddStudentSection />
          )}
          {activeMenu === 'overview' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <DashboardCard
                  title="Total Students"
                  value={students.length}
                  subtext="Enrolled this year"
                  icon={Users}
                  iconGradient="from-indigo-500 to-blue-600"
                  active={selectedRisk === 'all'}
                  onClick={() => setSelectedRisk('all')}
                />
                <DashboardCard
                  title="High Risk"
                  value={highRisk}
                  subtext="Need immediate attention"
                  icon={AlertTriangle}
                  iconGradient="from-red-500 to-rose-600"
                  active={selectedRisk === 'high'}
                  onClick={() => setSelectedRisk('high')}
                  trend={highRisk > 0 ? 'down' : 'neutral'}
                />
                <DashboardCard
                  title="Medium Risk"
                  value={mediumRisk}
                  subtext="Monitoring required"
                  icon={AlertTriangle}
                  iconGradient="from-amber-500 to-orange-500"
                  active={selectedRisk === 'medium'}
                  onClick={() => setSelectedRisk('medium')}
                />
                <DashboardCard
                  title="Low Risk"
                  value={lowRisk}
                  subtext="On track"
                  icon={CheckCircle}
                  iconGradient="from-emerald-500 to-teal-500"
                  active={selectedRisk === 'low'}
                  onClick={() => setSelectedRisk('low')}
                  trend="up"
                />
              </div>

              {/* Quick Actions */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <motion.button
                  whileHover={{ y: -2 }}
                  onClick={() => setActiveMenu('events')}
                  className="card-premium p-5 text-left flex items-start gap-4"
                >
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-md">
                    <Calendar className="size-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-0.5">Schedule Event</h3>
                    <p className="text-sm text-slate-500">Create counselling sessions and meetings</p>
                  </div>
                </motion.button>
                <motion.button
                  whileHover={{ y: -2 }}
                  onClick={() => setActiveMenu('notifications')}
                  className="card-premium p-5 text-left flex items-start gap-4"
                >
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-md">
                    <Bell className="size-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-0.5">Send Notification</h3>
                    <p className="text-sm text-slate-500">Alert students and parents about risks</p>
                  </div>
                </motion.button>

              </div>

              {/* Filtered Student List */}
              {(() => {
                // Card filter (from clicking risk cards)
                const byCard = selectedRisk === 'all'
                  ? students
                  : students.filter(s => s.riskLevel === selectedRisk);

                // Apply search + dropdown filter on top
                const q = overviewSearch.trim().toLowerCase();
                const filtered = byCard.filter(s => {
                  const matchesSearch = q === '' ||
                    s.name.toLowerCase().includes(q) ||
                    (s.studentId ?? '').toLowerCase().includes(q);
                  const matchesRisk =
                    overviewRiskFilter === 'all' || s.riskLevel === overviewRiskFilter;
                  return matchesSearch && matchesRisk;
                });

                const titleMap: Record<string, string> = {
                  all: 'All Students',
                  high: 'High Risk Students Requiring Attention',
                  medium: 'Medium Risk Students',
                  low: 'Low Risk Students',
                };

                return (
                  <div className="card-premium overflow-hidden">
                    {/* Section header */}
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900">{titleMap[selectedRisk]}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">{filtered.length} student{filtered.length !== 1 ? 's' : ''}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                          <input
                            type="text"
                            value={overviewSearch}
                            onChange={(e) => setOverviewSearch(e.target.value)}
                            placeholder="Search student..."
                            className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 bg-white w-48"
                          />
                        </div>
                        <select
                          value={overviewRiskFilter}
                          onChange={(e) => setOverviewRiskFilter(e.target.value as any)}
                          className="border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white text-slate-600"
                        >
                          <option value="all">All Levels</option>
                          <option value="high">High Risk</option>
                          <option value="medium">Medium Risk</option>
                          <option value="low">Low Risk</option>
                        </select>
                        <button
                          onClick={() => { setOverviewSearch(''); setOverviewRiskFilter('all'); }}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs text-slate-600 transition-colors"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    {filtered.length === 0 ? (
                      <div className="p-10 text-center text-slate-400 text-sm">No students match your filters.</div>
                    ) : (
                      <ScrollableTableContainer maxHeight="380px">
                        <table className="w-full text-sm">
                          <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-100 sticky top-0 z-10">
                            <tr>
                              
                              <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Student Name</th>
                              <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Enrollment ID</th>
                              <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Attendance</th>
                              <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Marks</th>
                              <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Risk Level</th>
                              <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase">Section / Batch</th> 
                              <th className="px-5 py-3 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 bg-white">
                            {filtered.map((student, idx) => (
                              <motion.tr
                                key={student.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.18, delay: idx * 0.015 }}
                                className="hover:bg-slate-50/80 group transition-colors"
                              >
                                <td className="px-5 py-3.5 font-semibold text-slate-800">
                                  <ClickableUserName
                                    name={student.name}
                                    userId={student.id ?? student.studentId}
                                    initialData={student}
                                    riskLevel={student.riskLevel as any}
                                  />
                                </td>
                                <td className="px-5 py-3.5 text-slate-400 font-mono text-xs">{(student as any).studentId ?? `STU${String(student.id).padStart(3,'0')}`}</td>
                                <td className={`px-5 py-3.5 font-semibold text-sm ${ student.attendance < 75 ? 'text-red-600' : 'text-emerald-600' }`}>{student.attendance}%</td>
                                <td className={`px-5 py-3.5 font-semibold text-sm ${ student.marks < 50 ? 'text-amber-600' : 'text-slate-700' }`}>{student.marks}%</td>
                                <td className="px-5 py-3.5">
                                  <RiskBadge level={student.riskLevel as any} pulse={student.riskLevel === 'high'} />
                                </td>
                                <td className="px-5 py-3.5 text-slate-600 font-medium text-xs">
                                {(student as any).section || <span className="text-slate-400 italic">Not Assigned</span>}
                                </td>
                                <td className="px-5 py-3.5 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <button
                                      onClick={() => handleOpenEditModal(student)}
                                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                      title="Edit Student"
                                    >
                                      <Edit className="size-4" />
                                    </button>
                                  </div>
                                </td>
                              </motion.tr>
                            ))}
                          </tbody>
                        </table>
                      </ScrollableTableContainer>
                    )}
                  </div>
                );
              })()}
            </div>
          )}





          {activeMenu === 'risk' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">AI Risk Analysis Table</h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Students categorized by AI-predicted risk level based on attendance, marks, and engagement
                  </p>
                </div>
                <ScrollableTableContainer maxHeight="350px">
                  <table className="w-full">
                    <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Student Name</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Attendance %</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Marks %</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Lab Attendance %</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Fees Status</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Risk Level</th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-slate-900">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {students.map((student, idx) => (
                        <motion.tr
                          key={student.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: idx * 0.02 }}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-6 py-4 text-slate-900">{student.name}</td>
                          <td className="px-6 py-4 text-slate-600">{student.attendance}%</td>
                          <td className="px-6 py-4 text-slate-600">{student.marks}%</td>
                          <td className="px-6 py-4 text-slate-600">{student.labAttendance}%</td>
                          <td className="px-6 py-4">
                            <FeesStatusBadge status={student.feesStatus} />
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(student.riskLevel)}`}>
                              {(student.riskLevel || 'low').charAt(0).toUpperCase() + (student.riskLevel || 'low').slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setSelectedStudent(student);
                                  setIsStudentModalOpen(true);
                                }}
                                className="px-3 py-1 bg-slate-900 text-white text-sm rounded hover:bg-slate-800 transition-colors"
                              >
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedStudentForNotify(student);
                                  setNotifyMessage('');
                                  setIsNotifyModalOpen(true);
                                }}
                                className="px-3 py-1 border border-slate-300 text-slate-700 text-sm rounded hover:bg-slate-50 transition-colors"
                              >
                                Notify
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </ScrollableTableContainer>
              </div>
            </div>
          )}

          {activeMenu === 'events' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4">Create New Event</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Event Title</label>
                    <input
                      type="text"
                      value={newEventTitle}
                      onChange={(e) => setNewEventTitle(e.target.value)}
                      placeholder="e.g., Academic Counselling Session"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={newEventStartDate}
                      onChange={(e) => setNewEventStartDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                    <input
                      type="date"
                      value={newEventEndDate}
                      min={newEventStartDate}
                      onChange={(e) => setNewEventEndDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Target Audience</label>
                    <select
                      value={targetAudience}
                      onChange={(e) => setTargetAudience(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    >
                      <option value="All">All</option>
                      <option value="Students Only">Students Only</option>
                      <option value="Teachers Only">Teachers Only</option>
                      <option value="High Risk Students">High Risk Students</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={newEventDescription}
                      onChange={(e) => setNewEventDescription(e.target.value)}
                      placeholder="Event details and agenda"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    ></textarea>
                  </div>
                  <div className="md:col-span-2">
                    <button
                      onClick={handleCreateEvent}
                      className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      Create Event
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">Scheduled Events</h3>
                </div>
                <ScrollableTableContainer maxHeight="280px">
                  <div className="divide-y divide-slate-200">
                    {events.map((event, idx) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.03 }}
                        className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div>
                          <h4 className="font-medium text-slate-900 mb-1">{event.title}</h4>
                          <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                            Audience: {event.targetAudience || 'All'}
                          </span>
                          <p className="text-sm text-slate-600">
                            <Calendar className="size-4 inline mr-1" />
                            {new Date(event.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            {' → '}
                            {new Date(event.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${event.status === 'completed' ? 'bg-green-100 text-green-800' :
                          event.status === 'active' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                          {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </ScrollableTableContainer>
              </div>
            </div>
          )}

          {activeMenu === 'notifications' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4">Send New Notification</h3>
                <form onSubmit={handleSendNotification} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Select Recipients</label>
                    <select
                      value={recipientType}
                      onChange={(e) => { setRecipientType(e.target.value); setStudentSearchTerm(''); setParentSearchTerm(''); setSelectedParent(null); }}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    >
                      <option>All Students</option>
                      <option>High Risk Students</option>
                      <option>Medium Risk Students</option>
                      <option>All Parents</option>
                      <option>Parents of High Risk Students</option>
                      <option>Specific Parent</option>
                      <option>Specific Student</option>
                    </select>

                    {/* Specific Student search */}
                    {recipientType === 'Specific Student' && (
                      <div className="mt-2">
                        <input
                          type="text"
                          value={studentSearchTerm}
                          onChange={(e) => setStudentSearchTerm(e.target.value)}
                          placeholder="Search student name..."
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm"
                        />
                        {studentSearchTerm.length > 0 && (
                          <div className="mt-1 border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                            {students.filter(s => s.name.toLowerCase().includes(studentSearchTerm.toLowerCase())).length === 0 ? (
                              <p className="px-4 py-3 text-sm text-slate-500">No student found</p>
                            ) : (
                              students
                                .filter(s => s.name.toLowerCase().includes(studentSearchTerm.toLowerCase()))
                                .map(student => (
                                  <div
                                    key={student.id}
                                    onClick={() => setStudentSearchTerm(student.name)}
                                    className="px-4 py-2.5 text-sm text-slate-800 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0"
                                  >
                                    {student.name}
                                    <span className="ml-2 text-xs text-slate-400">{student.department}</span>
                                  </div>
                                ))
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Parents of High Risk Students — info card */}
                    {recipientType === 'Parents of High Risk Students' && (
                      <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm font-medium text-red-800 mb-1">High Risk Student Parents</p>
                        {students.filter(s => s.riskLevel === 'high').length === 0 ? (
                          <p className="text-xs text-red-600">No high-risk students found.</p>
                        ) : (
                          <ul className="space-y-1">
                            {students.filter(s => s.riskLevel === 'high').map(s => (
                              <li key={s.id} className="text-xs text-red-700 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block"></span>
                                Parent of <span className="font-medium">{s.name}</span>
                                <span className="text-red-400">({s.studentId})</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        <p className="text-xs text-red-500 mt-2">Notification will be sent to all parents of the above students.</p>
                      </div>
                    )}

                    {/* Specific Parent search */}
                    {recipientType === 'Specific Parent' && (
                      <div className="mt-2">
                        <input
                          type="text"
                          value={parentSearchTerm}
                          onChange={(e) => { setParentSearchTerm(e.target.value); setSelectedParent(null); }}
                          placeholder="Search parent name, student name or student ID..."
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm"
                        />
                        {parentSearchTerm.length > 0 && !selectedParent && (() => {
                          const q = parentSearchTerm.toLowerCase();
                          const results = students.filter(s =>
                            ((s as any).parentName ?? `Parent of ${s.name}`).toLowerCase().includes(q) ||
                            s.name.toLowerCase().includes(q) ||
                            ((s as any).studentId ?? '').toLowerCase().includes(q)
                          );
                          return (
                            <div className="mt-1 border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                              {results.length === 0 ? (
                                <p className="px-4 py-3 text-sm text-slate-500">No parent found</p>
                              ) : (
                                results.map(student => {
                                  const parentName = (student as any).parentName ?? `Parent of ${student.name}`;
                                  return (
                                    <div
                                      key={student.id}
                                      onClick={() => {
                                        setSelectedParent({ parentName, studentName: student.name, studentId: student.studentId ?? String(student.id) });
                                        setParentSearchTerm(parentName);
                                      }}
                                      className="px-4 py-3 text-sm text-slate-800 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0"
                                    >
                                      <p className="font-medium text-slate-900">{parentName}</p>
                                      <p className="text-xs text-slate-500 mt-0.5">Parent of {student.name} <span className="text-slate-400">({student.studentId ?? `#${student.id}`})</span></p>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          );
                        })()}
                        {selectedParent && (
                          <div className="mt-2 flex items-center justify-between px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg">
                            <div>
                              <p className="text-sm font-medium text-slate-900">{selectedParent.parentName}</p>
                              <p className="text-xs text-slate-500">Parent of {selectedParent.studentName} ({selectedParent.studentId})</p>
                            </div>
                            <button
                              onClick={() => { setSelectedParent(null); setParentSearchTerm(''); }}
                              className="text-xs text-slate-400 hover:text-slate-700 ml-3"
                            >✕</button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                    <textarea
                      rows={4}
                      placeholder="Type your message here..."
                      value={notificationMessage}
                      onChange={(e) => setNotificationMessage(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <button type="submit" className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
                    Send Notification
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-lg border border-slate-200">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">Notification History</h3>
                </div>
                <ScrollableTableContainer maxHeight="280px">
                  <div className="divide-y divide-slate-200">
                    {notifications.map((notification, idx) => (
                      <motion.div
                        key={notification._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.03 }}
                        className="p-6 hover:bg-slate-50 transition-colors"
                      >
                        <p className="text-slate-900 mb-2">{notification.message}</p>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <span>To: {notification.targetAudience}</span>
                          <span>•</span>
                          <span>{new Date(notification.createdAt).toLocaleDateString()}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </ScrollableTableContainer>
              </div>
            </div>
          )}



          {activeMenu === 'reports' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg border border-slate-200">
                  <FileText className="size-8 text-slate-900 mb-4" />
                  <h3 className="font-semibold text-slate-900 mb-2">Monthly Performance Report</h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Comprehensive report of all students' performance and risk analysis
                  </p>
                  <button className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
                    Generate Report
                  </button>
                </div>
                <div className="bg-white p-6 rounded-lg border border-slate-200">
                  <FileText className="size-8 text-slate-900 mb-4" />
                  <h3 className="font-semibold text-slate-900 mb-2">High Risk Students Report</h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Detailed analysis of students requiring immediate attention
                  </p>
                  <button className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
                    Generate Report
                  </button>
                </div>
                <div className="bg-white p-6 rounded-lg border border-slate-200">
                  <FileText className="size-8 text-slate-900 mb-4" />
                  <h3 className="font-semibold text-slate-900 mb-2">Attendance Summary</h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Overall attendance statistics and trends
                  </p>
                  <button className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
                    Generate Report
                  </button>
                </div>
                <div className="bg-white p-6 rounded-lg border border-slate-200">
                  <FileText className="size-8 text-slate-900 mb-4" />
                  <h3 className="font-semibold text-slate-900 mb-2">Counselling Impact Report</h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Effectiveness of counselling sessions and interventions
                  </p>
                  <button className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
                    Generate Report
                  </button>
                </div>
              </div>
              <div className="bg-white p-6 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4">Reports</h3>
                <p className="text-slate-500 italic">Report generation and history will be displayed here.</p>
              </div>
            </div>
          )}

          {activeMenu === 'teachers' && (
            <div className="space-y-6">
              {/* Stats Cards Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: 'Total Faculty',
                    value: `${teachersList.length}`,
                    sub: 'Active Educators',
                    icon: Users,
                    color: 'from-blue-500/10 to-indigo-500/10 text-indigo-600 border-indigo-100',
                  },
                  {
                    title: 'Active Departments',
                    value: `${new Set(teachersList.map((t) => t.department)).size}`,
                    sub: 'Academic Wings',
                    icon: Grid,
                    color: 'from-amber-500/10 to-orange-500/10 text-amber-600 border-amber-100',
                  },
                  {
                    title: 'Subjects Covered',
                    value: `${new Set(teachersList.map((t) => t.subject)).size}`,
                    sub: 'Curriculum Focus',
                    icon: BookOpen,
                    color: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 border-emerald-100',
                  },
                  {
                    title: 'Semesters Managed',
                    value: `${new Set(teachersList.map((t) => t.semester)).size}`,
                    sub: 'Ongoing Batches',
                    icon: Layers,
                    color: 'from-purple-500/10 to-fuchsia-500/10 text-purple-600 border-purple-100',
                  },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={stat.title}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      className="bg-white/80 backdrop-blur-md p-5 rounded-2xl border border-slate-100 shadow-md shadow-slate-100/30 flex items-center justify-between transition-all"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{stat.title}</p>
                        <p className="text-3xl font-extrabold text-slate-900 mt-1">{stat.value}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{stat.sub}</p>
                      </div>
                      <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${stat.color} border`}>
                        <Icon className="size-6" />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Main Table Container */}
              <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-100 shadow-xl shadow-slate-100/40 overflow-hidden">
                {/* Header Toolbar */}
                <div className="p-6 border-b border-slate-100/80 flex flex-col xl:flex-row gap-4 items-stretch xl:items-center justify-between bg-slate-50/40">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-lg font-bold text-slate-900">Teacher Directory</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-blue-50 text-blue-600 border border-blue-100">
                        {teachersList.length} Active
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Manage and audit institutional faculty, course subjects, and departmental divisions.</p>
                  </div>

                  {/* Controls */}
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Search Input */}
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 group-focus-within:text-blue-500" />
                      <input
                        type="text"
                        placeholder="Search faculty name or course..."
                        value={teacherSearch}
                        onChange={(e) => setTeacherSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200/80 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm"
                      />
                    </div>

                    {/* Department Dropdown Filter */}
                    <select
                      value={selectedDeptFilter}
                      onChange={(e) => setSelectedDeptFilter(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-200/80 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm"
                    >
                      <option value="All">All Departments</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Science">Science</option>
                      <option value="Electronics">Electronics</option>
                    </select>

                    {/* Add Teacher Button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setShowAddTeacherModal(true)}
                      className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md shadow-blue-500/10 flex items-center gap-1.5"
                    >
                      <Plus className="size-4" /> Add Faculty
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setIsTeacherExcelOpen(true)}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-sm font-semibold transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <FileSpreadsheet className="size-4 text-emerald-600" /> Excel Import
                    </motion.button>
                  </div>
                </div>

                {/* Quick Filter Tabs */}
                <div className="px-6 py-3 border-b border-slate-100 bg-white flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                  {['All', 'Computer Science', 'Science', 'Mathematics', 'Physics'].map((tab) => {
                    const isActive = selectedDeptFilter === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => setSelectedDeptFilter(tab)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                          isActive
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                {/* Table Viewport */}
                <ScrollableTableContainer maxHeight="400px">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-100 sticky top-0 z-10 shadow-sm">
                      <tr>
                        <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Faculty Member</th>
                        <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</th>
                        <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Assigned Subject</th>
                        <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Semester</th>
                        <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Department</th>
                        <th className="px-6 py-3.5 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/60 bg-white">
                      {teachersList
                        .filter((t) => {
                          const matchesSearch =
                            t.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
                            t.subject.toLowerCase().includes(teacherSearch.toLowerCase());
                          if (selectedDeptFilter === 'All') return matchesSearch;
                          if (selectedDeptFilter === 'Computer Science' || selectedDeptFilter === 'Science' || selectedDeptFilter === 'Electronics') {
                            return matchesSearch && t.department === selectedDeptFilter;
                          }
                          return matchesSearch && t.subject.toLowerCase().includes(selectedDeptFilter.toLowerCase());
                        })
                        .map((teacher, idx) => {
                          const colors = [
                            'from-blue-500 to-indigo-500',
                            'from-purple-500 to-fuchsia-500',
                            'from-emerald-500 to-teal-500',
                            'from-amber-500 to-orange-500',
                          ];
                          const bgGrad = colors[teacher.id % colors.length];
                          const initials = teacher.name
                            .replace(/^(Dr\.|Prof\.)\s+/i, '')
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .substring(0, 2);

                          return (
                            <motion.tr
                              key={teacher.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.2, delay: idx * 0.02 }}
                              className="hover:bg-slate-50/80 even:bg-slate-50/20 group/row transition-colors"
                            >
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-3">
                                  <div className={`size-9 rounded-xl bg-gradient-to-br ${bgGrad} text-white flex items-center justify-center text-xs font-bold shadow-md shadow-slate-100/50`}>
                                    {initials}
                                  </div>
                                  <div>
                                    <p className="font-bold text-slate-800 group-hover/row:text-blue-600 transition-colors">{teacher.name}</p>
                                    <p className="text-[11px] text-slate-400 font-medium">Faculty Member</p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-6 py-4 whitespace-nowrap">
                                <a
                                  href={`mailto:${teacher.email}`}
                                  className="text-slate-600 hover:text-blue-600 hover:underline flex items-center gap-1.5 transition-colors"
                                >
                                  <Mail className="size-3.5 text-slate-400" />
                                  <span>{teacher.email}</span>
                                </a>
                              </td>

                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                                  <BookOpen className="size-3.5 text-slate-400" />
                                  <span>{teacher.subject}</span>
                                </div>
                              </td>

                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold border border-indigo-100/50">
                                  {teacher.semester}
                                </span>
                              </td>

                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${
                                    teacher.department === 'Computer Science'
                                      ? 'bg-blue-50 text-blue-700 border-blue-100/50'
                                      : teacher.department === 'Science'
                                      ? 'bg-amber-50 text-amber-700 border-amber-100/50'
                                      : 'bg-purple-50 text-purple-700 border-purple-100/50'
                                  }`}
                                >
                                  {teacher.department}
                                </span>
                              </td>

                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100/50">
                                  <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Active
                                </span>
                              </td>

                              <td className="px-6 py-4 whitespace-nowrap text-right">
                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover/row:opacity-100 transition-opacity duration-200">
                                  <button
                                    onClick={() => toast.info(`Viewing profile of ${teacher.name}`)}
                                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                    title="View Profile"
                                  >
                                    <Eye className="size-4" />
                                  </button>
                                  <button
                                    onClick={() => toast.info(`Edit profile for ${teacher.name} — coming soon.`)}
                                    className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                                    title="Edit Profile"
                                  >
                                    <Edit className="size-4" />
                                  </button>
                                  <button
                                    onClick={() => toast.success(`Broadcast alert sent to ${teacher.name}.`)}
                                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                    title="Send Notice"
                                  >
                                    <Bell className="size-4" />
                                  </button>
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })}

                      {teachersList.filter((t) => {
                        const matchesSearch =
                          t.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
                          t.subject.toLowerCase().includes(teacherSearch.toLowerCase());
                        if (selectedDeptFilter === 'All') return matchesSearch;
                        if (selectedDeptFilter === 'Computer Science' || selectedDeptFilter === 'Science' || selectedDeptFilter === 'Electronics') {
                          return matchesSearch && t.department === selectedDeptFilter;
                        }
                        return matchesSearch && t.subject.toLowerCase().includes(selectedDeptFilter.toLowerCase());
                      }).length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-sm">
                            No faculty members found matching your filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </ScrollableTableContainer>
              </div>

              {/* Add Teacher Modal Overlay */}
              {showAddTeacherModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden"
                  >
                    <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-slate-900 text-base">Add New Faculty</h4>
                        <p className="text-xs text-slate-400">Register a new educator into the directory.</p>
                      </div>
                      <button
                        onClick={() => setShowAddTeacherModal(false)}
                        className="p-1.5 hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                      >
                        <X className="size-4" />
                      </button>
                    </div>

                    <form onSubmit={handleAddTeacher} className="p-6 space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Dr. Jane Doe"
                          value={newTeacherName}
                          onChange={(e) => setNewTeacherName(e.target.value)}
                          className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                        <input
                          type="email"
                          required
                          placeholder="e.g. jane@college.edu"
                          value={newTeacherEmail}
                          onChange={(e) => setNewTeacherEmail(e.target.value)}
                          className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Assigned Subject</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Artificial Intelligence"
                          value={newTeacherSubject}
                          onChange={(e) => setNewTeacherSubject(e.target.value)}
                          className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Semester</label>
                          <select
                            value={newTeacherSemester}
                            onChange={(e) => setNewTeacherSemester(e.target.value)}
                            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                          >
                            {['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'].map((sem) => (
                              <option key={sem} value={sem}>
                                {sem}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department</label>
                          <select
                            value={newTeacherDepartment}
                            onChange={(e) => setNewTeacherDepartment(e.target.value)}
                            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                          >
                            <option value="Computer Science">Computer Science</option>
                            <option value="Science">Science</option>
                            <option value="Electronics">Electronics</option>
                          </select>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-end gap-2.5">
                        <button
                          type="button"
                          onClick={() => setShowAddTeacherModal(false)}
                          className="px-4 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl text-sm font-semibold transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-500/10"
                        >
                          Add Faculty
                        </button>
                      </div>
                    </form>
                  </motion.div>
                </div>
              )}
            </div>
          )}

      </motion.div>

      {/* Edit Student Modal Overlay added here */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden"
          >
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900 text-base">Edit Student Details</h4>
                <p className="text-xs text-slate-400">Update student profile information.</p>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateStudent} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Student Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Enrollment Number</label>
                <input
                  type="text"
                  required
                  value={editForm.enrollment_no}
                  onChange={(e) => setEditForm(prev => ({ ...prev, enrollment_no: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department</label>
                  <input
                    type="text"
                    value={editForm.department}
                    onChange={(e) => setEditForm(prev => ({ ...prev, department: e.target.value }))}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Semester</label>
                  <input
                    type="number"
                    value={editForm.semester}
                    onChange={(e) => setEditForm(prev => ({ ...prev, semester: Number(e.target.value) }))}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Section / Batch</label>
                  <input
                    type="text"
                    placeholder="e.g. Section A"
                    value={editForm.section}
                    onChange={(e) => setEditForm(prev => ({ ...prev, section: e.target.value }))}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>
                <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address *</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Account Password (Leave blank to keep current)</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={editForm.password}
                  onChange={(e) => setEditForm(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone / Contact Number</label>
                <input
                  type="text"
                  placeholder="e.g. 9876543210"
                  value={editForm.contact}
                  onChange={(e) => setEditForm(prev => ({ ...prev, contact: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-500/10"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {isNotifyModalOpen && selectedStudentForNotify && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form onSubmit={handleRiskNotifySubmit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-900">
              Notify {selectedStudentForNotify.name}
            </h3>
            <label htmlFor="risk-notify-message" className="mt-4 mb-1 block text-sm font-medium text-slate-700">
              Message
            </label>
            <textarea
              id="risk-notify-message"
              rows={4}
              required
              value={notifyMessage}
              onChange={(event) => setNotifyMessage(event.target.value)}
              placeholder="Write a message for this student..."
              className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsNotifyModalOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800">
                Send Notification
              </button>
            </div>
          </form>
        </div>
      )}

      <StudentProfileModal
        isOpen={isStudentModalOpen}
        onClose={() => {
          setIsStudentModalOpen(false);
          setSelectedStudent(null);
        }}
        studentId={selectedStudent?.id || null}
        initialData={selectedStudent}
      />
      <ExcelImportModal
        isOpen={isTeacherExcelOpen}
        onClose={() => setIsTeacherExcelOpen(false)}
        title="Bulk Import Faculty Members via Excel"
        templateFileName="faculty_roster"
        templateColumns={[
          { key: 'name', label: 'Full Name', required: true, sample: 'Dr. Ramesh Kumar' },
          { key: 'email', label: 'Email Address', required: true, sample: 'ramesh@college.edu' },
          { key: 'teacher_id', label: 'Teacher ID', required: false, sample: 'TCH2026001' },
          { key: 'department', label: 'Department', required: false, sample: 'Computer Science' },
          { key: 'subject', label: 'Subject', required: false, sample: 'Data Structures' },
          { key: 'semester', label: 'Semester', required: false, sample: '3' }
        ]}
        onImport={handleBulkTeacherImport}
        onSuccess={() => {
          setIsTeacherExcelOpen(false);
          loadTeachers();
        }}
      />
    </DashboardLayout>
  );
}
