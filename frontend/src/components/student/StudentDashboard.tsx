import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  TrendingUp, Calendar, FileText, LogOut, BookOpen, BarChart3,
  IndianRupee, GraduationCap, Download, MessageCircle,
  Send, CheckCircle, Clock, BookMarked, ExternalLink, ChevronDown,
  LineChart, ShieldAlert, ShieldCheck, Monitor, Calculator, Atom, FlaskConical, AlertTriangle,
  BookUser, Search, Bell, Brain, Shield
} from 'lucide-react';

import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid, LineChart as RechartsLineChart, Line } from 'recharts';
import { FeesStatusBadge } from '../ui/FeesStatusBadge';
import { FeesSummaryCard } from '../ui/FeesSummaryCard';
import { RoleSwitcher } from '../ui/RoleSwitcher';
import { useAcademic, StudyMaterial, Doubt } from '../../context/AcademicContext';
import { UserProfileDropdown } from '../ui/UserProfileDropdown';
import { NotificationBell } from '../ui/NotificationBell';
import { apiFetch } from '../../services/api';
import { DashboardLayout } from '../layout/DashboardLayout';
import { ScrollableTableContainer } from '../ui/ScrollableTableContainer';
import { DashboardCard } from '../ui/DashboardCard';
import { RiskBadge } from '../ui/RiskBadge';
import { motion } from 'framer-motion';

// ─── Priority Task Types ─────────────────────────────────────────────────────
interface PriorityTask {
  _id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  deadline: string;
  status: 'pending' | 'done' | 'overdue';
  created_by_name: string;
}

interface FeeNotificationData {
  _id: string;
  semester: number;
  fee_amount: number;
  deadline: string;
  message: string;
  student_response: 'pending' | 'yes' | 'no';
  created_by_name: string;
}

interface EventData {
  _id: string;
  title: string;
  description?: string;
  date: string;
  endDate?: string;
  targetAudience?: string;
}

// ─── Types ─────────────────────────────────────────────────────────────────────

interface User {
  email: string;
  role: 'mentor' | 'teacher' | 'student' | 'parent';
  name: string;
  profile?: {
    semester?: number;
    [key: string]: any;
  };
}

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
  activeRole?: 'mentor' | 'teacher' | 'student' | 'parent';
  onRoleSwitch?: (role: 'mentor' | 'teacher' | 'student' | 'parent') => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

type MenuItem = 'overview' | 'academic' | 'fees' | 'material' | 'doubts' | 'teachers';

interface Teacher {
  id: number;
  name: string;
  email: string;
  subject: string;
  semester: string;
}

// Teachers will be fetched from backend in a future phase or aligned with AcademicContext
const TEACHER_LIST: Teacher[] = []; // Initialize empty; will rely on dynamic data if available


const SUBJECTS = ['Computer Science', 'Mathematics', 'Physics', 'Chemistry'];



// ─── Helper Functions ──────────────────────────────────────────────────────────

function getGrade(pct: number): string {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  return 'D';
}

function getStatusLabel(attPct: number, marksPct: number): string {
  if (attPct >= 75 && marksPct >= 75) return 'Good';
  if (attPct >= 60 && marksPct >= 60) return 'Warning';
  return 'Critical';
}

function getStatusBadge(status: string): string {
  switch (status) {
    case 'Good': return 'bg-green-100 text-green-800 border border-green-200';
    case 'Warning': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
    case 'Critical': return 'bg-red-100 text-red-800 border border-red-200';
    default: return 'bg-slate-100 text-slate-700';
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ─── Sub-Components ────────────────────────────────────────────────────────────

/** Reusable section page header */
function PageHeader({ title, subtitle, right }: { title: string; subtitle: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-200">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      </div>
      {right && <div className="flex-shrink-0">{right}</div>}
    </div>
  );
}

// Difficulty config
const difficultyConfig: Record<string, { bg: string; text: string; label: string }> = {
  Beginner: { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Beginner' },
  Intermediate: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'Intermediate' },
  Advanced: { bg: 'bg-rose-100', text: 'text-rose-800', label: 'Advanced' },
};

/** Modern SaaS-style Study Material Card */
function StudyMaterialCard({ material }: { material: StudyMaterial }) {
  const diff = difficultyConfig[material.difficulty] ?? difficultyConfig['Intermediate'];

  return (
    <div className="group bg-white border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden" style={{ borderRadius: '14px' }}>

      <div className="p-6 flex flex-col flex-1 gap-5"> {/* ~24px padding */}

        {/* ── Top Row: Icon + Label (Left) and Difficulty Badge (Right) ── */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-slate-400" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
              {material.subject}
            </span>
          </div>
          <span className={`inline-flex items-center justify-center text-[10px] font-bold px-2.5 py-1 rounded-full ${diff.bg} ${diff.text} flex-shrink-0 uppercase tracking-wider`}>
            {diff.label}
          </span>
        </div>

        {/* ── Main Section: Title & description ── */}
        <div className="space-y-2">
          <h3 className="text-[18px] font-bold text-slate-900 leading-tight tracking-tight">
            {material.title || `${material.subject} Study Material`}
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">
            {material.description}
          </p>
        </div>

        {/* ── Metadata Row ── */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
          <div className="flex items-center gap-1.5">
            <Clock className="size-4 text-slate-400" />
            <span>{material.duration}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="size-4 text-slate-400" />
            <span>{material.lastUpdated || material.uploadDate}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Download className="size-4 text-slate-400" />
            <span>{material.downloads ?? 0}</span>
          </div>
        </div>

        {/* ── Divider ── */}
        <div className="border-t border-slate-100" />

        {/* ── Video Lectures ── */}
        {material.videoLinks && material.videoLinks.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-900 mb-2">Video Lectures</h4>
            <ul className="space-y-1">
              {material.videoLinks.map((v, i) => (
                <li key={i}>
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-3 py-2 -mx-3 rounded-lg transition-colors group/link"
                  >
                    <Youtube className="size-4 text-slate-400 group-hover/link:text-rose-500 transition-colors flex-shrink-0" />
                    <span className="line-clamp-1 flex-1 font-medium">{v.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Spacer ── */}
        <div className="flex-1" />

        {/* ── Action buttons row ── */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-auto">
          <button className="inline-flex items-center justify-center gap-2 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-sm">
            <ShieldCheck className="size-4 text-slate-400" />
            Preview
          </button>
          <a
            href={material.pdfLink || '#'}
            download
            className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-sm"
          >
            <Download className="size-4" />
            Download PDF
          </a>
        </div>

      </div>
    </div>
  );
}

/** Individual Doubt display card */
function DoubtCard({ doubt }: { doubt: Doubt }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300 relative overflow-hidden group space-y-5">
      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
      <div className="flex items-start justify-between gap-4 mb-3 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-slate-900 text-lg tracking-tight">{doubt.title}</h4>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${doubt.status === 'answered' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              {doubt.status === 'answered' ? 'Answered' : 'Pending'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">{doubt.subject}</p>
            <p className="text-xs font-medium text-slate-500">Asked on {formatDate(doubt.createdAt)}</p>
          </div>
          {doubt.teacherName && (
            <p className="text-xs font-medium text-slate-600">Assigned to: <span className="font-bold text-slate-900">{doubt.teacherName}</span></p>
          )}
        </div>
      </div>
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-4 relative z-10 shadow-inner">
        <p className="text-sm text-slate-800 font-medium leading-relaxed">{doubt.description}</p>
      </div>

      {/* Reply Section */}
      {doubt.status === 'answered' ? (
        <div className="bg-blue-50 p-5 rounded-lg border border-blue-200 mt-4 relative z-10 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1 px-1.5 bg-blue-600 rounded">
              <MessageCircle className="size-3 text-white fill-current" />
            </div>
            <span className="font-extrabold text-[10px] text-blue-700 uppercase tracking-widest">Teacher Reply</span>
          </div>
          
          <div className="mb-3 pb-3 border-b border-blue-100">
            <p className="text-xs font-medium text-slate-600">Answered by:</p>
            <p className="font-semibold text-slate-900">{doubt.teacherName || 'Teacher'} <span className="text-slate-500 font-medium">({doubt.subject})</span></p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-600">Reply Message:</p>
            <p className="text-slate-700 text-sm leading-relaxed font-medium">{doubt.reply}</p>
          </div>

          {doubt.replyAt && (
            <div className="mt-4 pt-3 border-t border-blue-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Replied on: {new Date(doubt.replyAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 pt-2 relative z-10">
          <p className="text-sm text-yellow-600 font-semibold flex items-center gap-2 italic">
            <Clock className="size-4 animate-pulse" />
            Status: Pending Reply
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export function StudentDashboard({ user, onLogout, activeRole, onRoleSwitch, activeTab = 'overview', onTabChange }: StudentDashboardProps) {
  const activeMenu = (activeTab as MenuItem) || 'overview';
  const setActiveMenu = (tab: MenuItem) => onTabChange ? onTabChange(tab) : undefined;
  const [materialFilter, setMaterialFilter] = useState('All');
  
  // Get student's current semester from profile
  const currentSemNumber = user.profile?.semester || 1;
  const [selectedSemester, setSelectedSemester] = useState(`Sem ${currentSemNumber}`);

  const { students, materials: studyMaterials, doubts, addDoubt } = useAcademic();
  // Match logged-in student to their record. Do NOT fall back to students[0] — that would
  // expose another student's data if this student has no profile set up yet.
  const currentStudent = students.find(s => s.id === user.profile?._id || s.id === user.profile?.id) ||
                         students.find(s => s.email === user.email) ||
                         students.find(s => s.name === user.name) ||
                         null;
  const subjectRecords = (currentStudent?.subjectRecords || []).filter(r => {
    if (!r.semester) return true;
    const rSem = String(r.semester).replace(/\s+/g, '').toLowerCase();
    const sSem = String(selectedSemester).replace(/\s+/g, '').toLowerCase();
    return rSem === sSem || rSem === `sem${sSem}` || `sem${rSem}` === sSem;
  });
  const feeRecords = (currentStudent?.paymentHistory || []).filter(r => {
    if (!r.semester) return true;
    const rSem = String(r.semester).replace(/\s+/g, '').toLowerCase();
    const sSem = String(selectedSemester).replace(/\s+/g, '').toLowerCase();
    return rSem === sSem || rSem === `sem${sSem}` || `sem${rSem}` === sSem;
  });
  const [doubtForm, setDoubtForm] = useState({ subject: SUBJECTS[0], teacherId: '', teacherName: '', title: '', description: '' });
  const [doubtSubmitting, setDoubtSubmitting] = useState(false);
  const [teacherSearch, setTeacherSearch] = useState('');

  // Derived stats needed for AI prediction
  const overallAttendance = subjectRecords.length > 0 ? Math.round(
    subjectRecords.reduce((sum, r) => sum + (r.attended / Math.max(r.totalClasses, 1)) * 100, 0) / subjectRecords.length
  ) : currentStudent?.attendance || 0;

  const overallMarks = subjectRecords.length > 0 ? Math.round(
    subjectRecords.reduce((sum, r) => sum + (r.marksObtained / Math.max(r.totalMarks, 1)) * 100, 0) / subjectRecords.length
  ) : currentStudent?.marks || 0;
  const performanceStatus = getStatusLabel(overallAttendance, overallMarks);

  // --- AI PREDICTION LOGIC START ---
  const [aiGrade, setAiGrade] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (activeMenu === 'overview') {
      const getAiPrediction = async () => {
        setAiLoading(true);
        setAiError(null);
        try {
          const res = await apiFetch<{ predictedGrade: string }>('/predictions', {
            method: 'POST',
            body: {
              subject: 'DS',
              att: Math.min((overallAttendance / 100) * 40, 40),
              mid: Math.min((overallMarks / 100) * 30, 30),
              rem: 0
            }
          });
          if (res && res.predictedGrade) {
            setAiGrade(res.predictedGrade);
          } else {
            setAiGrade(null);
          }
        } catch (err: any) {
          console.error("AI Fetch Error:", err);
          setAiError(err.message || 'Failed to load prediction');
        } finally {
          setAiLoading(false);
        }
      };
      getAiPrediction();
    }
  }, [activeMenu, overallAttendance, overallMarks]);
  // --- AI PREDICTION LOGIC END ---

  // ─── Priority Tasks State ──────────────────────────────────────────────────
  const [priorityTasks, setPriorityTasks] = useState<PriorityTask[]>([]);
  const [feeNotifications, setFeeNotifications] = useState<FeeNotificationData[]>([]);
  const [events, setEvents] = useState<EventData[]>([]);
  const [feeResponseLoading, setFeeResponseLoading] = useState<string | null>(null);

  const fetchPriorityTasks = useCallback(async () => {
    try {
      const res = await apiFetch<{ tasks: PriorityTask[] }>('/tasks', { requireAuth: true });
      if (res?.tasks) setPriorityTasks(res.tasks);
    } catch (e) { /* non-critical */ }
  }, []);

  const fetchFeeNotifications = useCallback(async () => {
    try {
      const res = await apiFetch<{ feeNotifications: FeeNotificationData[] }>('/fee-notifications', { requireAuth: true });
      if (res?.feeNotifications) setFeeNotifications(res.feeNotifications);
    } catch (e) { /* non-critical */ }
  }, []);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await apiFetch<{ events: EventData[] }>('/events', { requireAuth: true });
      if (res?.events) setEvents(res.events);
    } catch (e) { /* non-critical */ }
  }, []);

  useEffect(() => {
    fetchPriorityTasks();
    fetchFeeNotifications();
    fetchEvents();
    const interval = setInterval(() => { fetchPriorityTasks(); fetchFeeNotifications(); fetchEvents(); }, 60000);
    return () => clearInterval(interval);
  }, [fetchPriorityTasks, fetchFeeNotifications, fetchEvents]);

  const handleFeeResponse = async (id: string, response: 'yes' | 'no') => {
    setFeeResponseLoading(id);
    try {
      await apiFetch(`/fee-notifications/${id}/respond`, { method: 'PUT', requireAuth: true, body: { response } });
      await fetchFeeNotifications();
    } catch (e) {
      console.error('Could not submit response:', e);
    } finally {
      setFeeResponseLoading(null);
    }
  };

  const markTaskDone = async (id: string) => {
    try {
      await apiFetch(`/tasks/${id}/status`, { method: 'PUT', requireAuth: true, body: { status: 'done' } });
      setPriorityTasks(prev => prev.map(t => t._id === id ? { ...t, status: 'done' } : t));
    } catch (e) { /* non-critical */ }
  };

  // Derived stats
  const totalFees = feeRecords.reduce((s, r) => s + r.amount, 0);
  const paidFees = feeRecords.filter(r => r.status === 'paid').reduce((s, r) => s + r.amount, 0);
  const pendingFees = totalFees - paidFees;
  const paidProgress = totalFees > 0 ? Math.round((paidFees / totalFees) * 100) : 0;
  const pendingProgress = totalFees > 0 ? Math.round((pendingFees / totalFees) * 100) : 0;

  const subjectMarksData = subjectRecords.map(r => ({
    name: r.subject,
    marks: Math.round((r.marksObtained / Math.max(r.totalMarks, 1)) * 100),
  }));

  const attendanceTrendData = [
    { month: 'Sep', attendance: 85 },
    { month: 'Oct', attendance: 88 },
    { month: 'Nov', attendance: 82 },
    { month: 'Dec', attendance: 89 },
    { month: 'Jan', attendance: 92 },
    { month: 'Feb', attendance: overallAttendance > 0 ? overallAttendance : 85 },
  ];

  const bestSubjectRecord = subjectRecords.length > 0 ? subjectRecords.reduce((prev, current) => ((prev.marksObtained) / (Math.max(prev.totalMarks, 1))) > ((current.marksObtained) / (Math.max(current.totalMarks, 1))) ? prev : current, subjectRecords[0]) : null;
  const needsImprovementRecord = subjectRecords.length > 0 ? subjectRecords.reduce((prev, current) => ((prev.marksObtained) / (Math.max(prev.totalMarks, 1))) < ((current.marksObtained) / (Math.max(current.totalMarks, 1))) ? prev : current, subjectRecords[0]) : null;

  const getSubjectIcon = (subject: string) => {
    switch (subject.toLowerCase()) {
      case 'computer science': return <Monitor className="size-4" />;
      case 'mathematics': return <Calculator className="size-4" />;
      case 'physics': return <Atom className="size-4" />;
      case 'chemistry': return <FlaskConical className="size-4" />;
      default: return <BookOpen className="size-4" />;
    }
  };

  const getEnhancedRiskBadge = (status: string) => {
    if (status === 'Good') {
      return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-green-100 text-green-800 border border-green-200"><CheckCircle className="size-3.5" /> Good</span>;
    }
    if (status === 'Warning') {
      return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-yellow-100 text-yellow-800 border border-yellow-200"><AlertTriangle className="size-3.5" /> Warning</span>;
    }
    return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-200"><ShieldAlert className="size-3.5" /> Critical</span>;
  };

  const getRiskColor = (status: string) => {
    if (status === 'Good') return 'bg-green-50 text-green-700 border-green-200';
    if (status === 'Warning') return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    return 'bg-red-50 text-red-700 border-red-200';
  };

  const getRiskMessage = (status: string) => {
    if (status === 'Good') return 'Great work! Keep maintaining your attendance and performance.';
    if (status === 'Warning') return "You're doing okay, but there's room for improvement.";
    return 'Your academic performance needs attention. Please connect with your mentor.';
  };

  const filteredMaterials = (materialFilter === 'All'
    ? studyMaterials
    : studyMaterials.filter(m => m.subject === materialFilter)
  ).filter(m => !m.semester || m.semester === selectedSemester);

  const filteredDoubts = doubts.filter(d => !d.semester || d.semester === selectedSemester);

  const handleDoubtSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtForm.title.trim() || !doubtForm.description.trim()) {
      toast.error('Please fill in both title and description');
      return;
    }
    if (!doubtForm.teacherId) {
      toast.error('Please select a teacher to direct your doubt to');
      return;
    }
    
    setDoubtSubmitting(true);
    try {
      await addDoubt({
        subject: doubtForm.subject,
        teacherId: doubtForm.teacherId,
        teacherName: doubtForm.teacherName,
        studentId: currentStudent.id,
        title: doubtForm.title,
        description: doubtForm.description,
        askedBy: user.name,
      });
      setDoubtForm({ subject: SUBJECTS[0], teacherId: '', teacherName: '', title: '', description: '' });
      toast.success('Doubt submitted successfully! Your teacher will respond soon.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit doubt. Please try again.');
    } finally {
      setDoubtSubmitting(false);
    }
  };

  // Helper to render sidebar nav buttons
  const navBtn = (menu: MenuItem, icon: React.ReactNode, label: string) => (
    <button
      key={menu}
      onClick={() => setActiveMenu(menu)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1.5 transition-all duration-300 ease-out text-sm font-medium ${activeMenu === menu
        ? 'bg-slate-800 text-white shadow-lg translate-x-1'
        : 'text-slate-400 hover:bg-slate-800 hover:text-white hover:translate-x-1'
        }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  const pageLabels: Record<MenuItem, string> = {
    overview: 'Student Dashboard',
    academic: 'Academic Performance',
    fees: 'Fees & Dues',
    material: 'Study Material',
    doubts: 'Doubts & Discussion',
    teachers: 'Teacher Details',
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/[0.06] flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20">
          <Shield className="size-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-white tracking-tight">RiskTrack</p>
          <p className="text-[10px] text-slate-400 font-medium">Student Portal</p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto premium-scrollbar">
        {([
          { key: 'overview',   icon: BarChart3,      label: 'Overview' },
          { key: 'fees',       icon: IndianRupee,   label: 'My Fees' },
          { key: 'academic',   icon: GraduationCap, label: 'Academic' },
          { key: 'material',   icon: BookOpen,       label: 'Study Material' },
          { key: 'doubts',     icon: MessageCircle,  label: 'Doubts' },
          { key: 'teachers',   icon: BookUser,       label: 'Teacher Details' },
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
              <Icon className={`size-4 flex-shrink-0 ${isActive ? 'text-blue-400' : ''}`} />
              <span>{label}</span>
              {isActive && <motion.div layoutId="student-nav-indicator" className="ml-auto size-1.5 rounded-full bg-blue-400" />}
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
    <div className="flex justify-between items-center w-full gap-2">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-0.5">
          <span>Student Portal</span>
          <span>/</span>
          <span className="text-slate-600 font-medium">{pageLabels[activeMenu]}</span>
        </div>
        <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate leading-tight">{pageLabels[activeMenu]}</h1>
      </div>
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        <select
          className="bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 px-3 py-1.5 outline-none transition-all shadow-sm"
          value={selectedSemester}
          onChange={(e) => setSelectedSemester(e.target.value)}
        >
          {Array.from({ length: currentSemNumber }, (_, i) => i + 1).map(sem => (
            <option key={sem} value={`Sem ${sem}`}>Semester {sem}</option>
          ))}
        </select>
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

          {/* ── OVERVIEW ── */}
          {activeMenu === 'overview' && (
            <div className="space-y-6 sm:space-y-8">
              
              {/* AI PREDICTION CARD START */}
              <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-xl border border-slate-800">
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="size-5 text-indigo-400" />
                      <h2 className="text-lg font-bold tracking-tight">AI Academic Forecast</h2>
                    </div>
                    <p className="text-slate-400 text-sm max-w-md">
                      AI-predicted grade based on your attendance records and academic performance.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-sm">
                    <div className="text-center min-w-[100px]">
                      <p className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Predicted Grade</p>
                      {aiLoading ? (
                        <div className="flex justify-center py-2"><Clock className="size-6 animate-spin text-indigo-300" /></div>
                      ) : aiError ? (
                        <div className="text-xs font-bold text-red-400">Error loading prediction</div>
                      ) : aiGrade ? (
                        <div className="text-5xl font-black text-white">{aiGrade}</div>
                      ) : (
                        <div className="text-sm font-bold text-slate-300 mt-2">Not available</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              {/* AI PREDICTION CARD END */}

                <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Calendar className="size-5 text-indigo-600" />
                    <h3 className="font-bold text-slate-900">Upcoming Events</h3>
                  </div>
                  {events.length === 0 ? (
                    <p className="text-sm text-slate-500">No upcoming events.</p>
                  ) : (
                    <div className="space-y-3">
                      {events.map(event => (
                        <article key={event._id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-semibold text-slate-900">{event.title}</h4>
                            <span className="text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-full px-2.5 py-1">
                              {event.targetAudience || 'All'}
                            </span>
                          </div>
                          {event.description && <p className="text-sm text-slate-600 mt-1">{event.description}</p>}
                          <p className="text-xs text-slate-500 mt-2">
                            {formatDate(event.date)}{event.endDate && event.endDate.slice(0, 10) !== event.date.slice(0, 10) ? ` – ${formatDate(event.endDate)}` : ''}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Attendance', value: `${overallAttendance}%`, icon: <Calendar className="size-6 text-blue-600" />, desc: 'Target: 75%', color: 'blue' },
                    { label: 'Academic Score', value: `${overallMarks}%`, icon: <LineChart className="size-6 text-indigo-600" />, desc: `Overall Grade: ${getGrade(overallMarks)}`, color: 'indigo' },
                    {
                      label: 'Pending Dues',
                      // Compute from real feeNotifications fetched from DB — do NOT hardcode
                      value: feeNotifications.length > 0
                        ? `₹${feeNotifications.reduce((sum, fn) => sum + fn.fee_amount, 0).toLocaleString('en-IN')}`
                        : '₹0',
                      icon: <IndianRupee className="size-6 text-emerald-600" />,
                      desc: feeNotifications.length > 0
                        ? `${feeNotifications.length} active due${feeNotifications.length > 1 ? 's' : ''}`
                        : 'No active dues',
                      color: 'emerald'
                    },
                    { label: 'Risk Status', value: performanceStatus, icon: <ShieldAlert className="size-6 text-amber-600" />, desc: 'Based on attendance & marks', color: 'amber' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 group-hover:scale-110 transition-transform duration-300">
                            {stat.icon}
                          </div>
                          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{stat.label}</span>
                        </div>
                        <p className="text-3xl font-black text-slate-900 tracking-tight mb-1">{stat.value}</p>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-tighter">{stat.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={`p-6 rounded-2xl border-2 transition-all duration-500 ${getRiskColor(performanceStatus)} shadow-sm relative overflow-hidden group`}>
                  <div className="flex items-start gap-6 relative z-10">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border border-slate-100 group-hover:rotate-12 transition-transform duration-300">
                      <TrendingUp className="size-8 text-slate-900" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-1 tracking-tight text-slate-900">Your Academic Status: {performanceStatus}</h3>
                      <p className="text-sm font-medium leading-relaxed text-slate-700">{getRiskMessage(performanceStatus)}</p>
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Course Progress</h3>
                      <TrendingUp className="size-4 text-slate-400" />
                    </div>
                    {/* Render real subject records from the database. No hardcoded values. */}
                    {subjectRecords.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <BookOpen className="size-7 text-slate-200 mb-2" />
                        <p className="text-xs font-semibold text-slate-400">No subject data yet.</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Your teacher will upload marks once available.</p>
                      </div>
                    ) : (
                      <div className="space-y-4 mt-2">
                        {subjectRecords.map((r, i) => {
                          const progressPct = r.totalMarks > 0
                            ? Math.round((r.marksObtained / r.totalMarks) * 100)
                            : 0;
                          return (
                            <div key={i}>
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-bold text-slate-800 truncate pr-2">{r.subject}</span>
                                <span className="text-xs font-black text-slate-900 flex-shrink-0">{progressPct}%</span>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-2 shadow-inner border border-slate-200/50">
                                <div
                                  className="h-full rounded-full bg-slate-900"
                                  style={{ width: `${progressPct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-slate-200">
                      <div className="flex items-center justify-between">
                        <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Priority Tasks</h3>
                        <Calendar className="size-4 text-slate-400" />
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      {priorityTasks.filter(t => t.status !== 'done').length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-6">
                          <CheckCircle className="size-7 text-green-400 mb-2" />
                          <p className="text-xs font-bold text-slate-500">All tasks completed!</p>
                        </div>
                      ) : (
                        priorityTasks.filter(t => t.status !== 'done').slice(0, 4).map((task) => {
                          const deadline = new Date(task.deadline);
                          const now = new Date();
                          const diffMs = deadline.getTime() - now.getTime();
                          const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
                          const dueSoon = diffDays <= 0 ? 'Overdue!' : diffDays === 1 ? 'Due Tomorrow' : `Due in ${diffDays} days`;
                          const priorityBadge: Record<string, string> = {
                            urgent: 'bg-red-100 text-red-700 border border-red-200',
                            high: 'bg-orange-100 text-orange-700 border border-orange-200',
                            medium: 'bg-blue-100 text-blue-700 border border-blue-200',
                            low: 'bg-slate-100 text-slate-600 border border-slate-200',
                          };
                          return (
                            <div key={task._id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl hover:border-slate-300 transition-colors group">
                              <div className="flex-1 min-w-0 pr-2">
                                <p className="text-sm font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">{task.title}</p>
                                <p className={`text-[10px] font-black uppercase mt-0.5 ${diffDays <= 0 ? 'text-red-600' : diffDays === 1 ? 'text-orange-600' : 'text-slate-500'}`}>{dueSoon}</p>
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${priorityBadge[task.priority] || priorityBadge.low}`}>
                                  {task.priority}
                                </span>
                                <button
                                  onClick={() => markTaskDone(task._id)}
                                  className="p-1 hover:bg-green-50 rounded-lg text-slate-300 hover:text-green-500 transition-colors"
                                  title="Mark as done"
                                >
                                  <CheckCircle className="size-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── ACADEMIC PERFORMANCE ── */}
            {activeMenu === 'academic' && (
              <div className="space-y-8">

                {/* ── NEW: PERFORMANCE CHARTS ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                      <BarChart3 className="size-5 text-indigo-600" /> Subject-wise Marks
                    </h3>
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={subjectMarksData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <RechartsTooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                          <Bar dataKey="marks" fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={40} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                      <LineChart className="size-5 text-emerald-600" /> Attendance Trend
                    </h3>
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsLineChart data={attendanceTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                          <Line type="monotone" dataKey="attendance" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                        </RechartsLineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* ── ACADEMIC PERFORMANCE MATRIX ── */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden group mb-8">
                  <div className="p-6 border-b border-slate-200 bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-white border border-slate-200 text-slate-900 rounded-xl shadow-sm">
                        <GraduationCap className="size-5" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Academic Performance Matrix</h2>
                        <p className="text-xs font-medium text-slate-500 mt-1">Holistic view of your progress</p>
                      </div>
                    </div>
                  </div>
                  <ScrollableTableContainer maxHeight="380px">
                    <table className="w-full text-sm">
                      <thead className="bg-[#f9fafb]/90 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                        <tr>
                          {['Subject', 'Attendance', 'Marks', 'Grade', 'Risk Status'].map((h, i) => (
                            <th key={h} className={`px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider ${i === 0 ? 'text-left' : 'text-center'}`}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {subjectRecords.map((r, i) => {
                          const attPct = Math.round((r.attended / Math.max(r.totalClasses, 1)) * 100);
                          const marksPct = Math.round((r.marksObtained / Math.max(r.totalMarks, 1)) * 100);
                          const status = getStatusLabel(attPct, marksPct);
                          const grade = getGrade(marksPct);
                          const barColor = (v: number) => v >= 75 ? 'bg-green-500' : v >= 60 ? 'bg-yellow-500' : 'bg-red-500';
                          return (
                            <motion.tr
                              key={i}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.2, delay: i * 0.02 }}
                              className="even:bg-slate-50 hover:bg-slate-100 transition-colors group/row"
                            >
                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 text-slate-600 rounded-full shrink-0 group-hover/row:scale-110 group-hover/row:shadow-sm transition-all duration-300">
                                    {getSubjectIcon(r.subject)}
                                  </div>
                                  <span className="font-semibold text-slate-900">{r.subject}</span>
                                </div>
                              </td>
                              <td className="px-6 py-5 text-center">
                                <div className="flex flex-col items-center justify-center gap-1.5">
                                  <span className="font-bold text-slate-900">{attPct}%</span>
                                  <div className="w-full max-w-[60px] bg-slate-200 rounded-full h-1 overflow-hidden">
                                    <div className={`h-full rounded-full ${barColor(attPct)} transition-all duration-1000`} style={{ width: `${attPct}%` }} />
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-5 text-center">
                                <div className="flex flex-col items-center justify-center gap-1.5">
                                  <span className="font-bold text-slate-900">{marksPct}%</span>
                                  <div className="w-full max-w-[60px] bg-slate-200 rounded-full h-1 overflow-hidden">
                                    <div className={`h-full rounded-full ${barColor(marksPct)} transition-all duration-1000`} style={{ width: `${marksPct}%` }} />
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-5 text-center">
                                <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transform group-hover/row:scale-110 transition-transform ${grade === 'A+' || grade === 'A' ? 'bg-green-100 text-green-700'
                                  : grade === 'B' ? 'bg-blue-100 text-blue-700'
                                    : grade === 'C' ? 'bg-yellow-100 text-yellow-700'
                                      : 'bg-red-100 text-red-700'
                                  }`}>
                                  {grade}
                                </span>
                              </td>
                              <td className="px-6 py-5 text-center">
                                <div className="flex justify-center">
                                  {getEnhancedRiskBadge(status)}
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </ScrollableTableContainer>
                </div>

                {/* ── NEW: STUDENT INSIGHTS SECTION ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 shrink-0 group-hover:bg-indigo-100 transition-colors">
                      <TrendingUp className="size-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Best Subject</p>
                    <p className="text-lg font-bold text-slate-900">{bestSubjectRecord ? bestSubjectRecord.subject : 'N/A'}</p>
                    {bestSubjectRecord && <p className="text-xs font-medium text-emerald-600 mt-1">{Math.round((bestSubjectRecord.marksObtained / Math.max(bestSubjectRecord.totalMarks, 1)) * 100)}% Marks</p>}
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow">
                    <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mb-3 shrink-0 group-hover:bg-rose-100 transition-colors">
                      <LineChart className="size-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Needs Improvement</p>
                    <p className="text-lg font-bold text-slate-900">{needsImprovementRecord ? needsImprovementRecord.subject : 'N/A'}</p>
                    {needsImprovementRecord && <p className="text-xs font-medium text-rose-600 mt-1">{Math.round((needsImprovementRecord.marksObtained / Math.max(needsImprovementRecord.totalMarks, 1)) * 100)}% Marks</p>}
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow">
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-3 shrink-0 group-hover:bg-blue-100 transition-colors">
                      <Calendar className="size-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Avg Attendance</p>
                    <p className="text-lg font-bold text-slate-900">{overallAttendance > 0 ? `${overallAttendance}%` : 'N/A'}</p>
                    <p className="text-xs font-medium text-slate-500 mt-1">Across all subjects</p>
                  </div>
                </div>

                {/* ── DETAILED BREAKDOWN TABLE ── */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden group relative z-0">
                  <div className="px-6 py-5 border-b border-slate-200 bg-slate-50">
                    <h3 className="font-bold text-slate-900 text-lg tracking-tight">Detailed Breakdown</h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">Comprehensive view of classes and marks</p>
                  </div>
                  <ScrollableTableContainer maxHeight="380px">
                    <table className="w-full text-sm">
                      <thead className="bg-white/90 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-[0_1px_rgba(0,0,0,0.05)]">
                        <tr>
                          {['Subject', 'Attended', 'Total', 'Att %', 'Marks', 'Total', 'Marks %', 'Grade', 'Status'].map((h, i) => (
                            <th key={h} className={`px-8 py-4 text-xs font-black text-slate-500 uppercase tracking-wider whitespace-nowrap ${i === 0 ? 'text-left' : 'text-right'}`}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {subjectRecords.map((r, i) => {
                          const attPct = Math.round((r.attended / Math.max(r.totalClasses, 1)) * 100);
                          const marksPct = Math.round((r.marksObtained / Math.max(r.totalMarks, 1)) * 100);
                          const status = getStatusLabel(attPct, marksPct);
                          const grade = getGrade(marksPct);
                          const attColor = attPct >= 75 ? 'text-emerald-600' : attPct >= 60 ? 'text-amber-600' : 'text-rose-600';
                          const mrkColor = marksPct >= 75 ? 'text-emerald-600' : marksPct >= 60 ? 'text-amber-600' : 'text-rose-600';
                          return (
                            <motion.tr
                              key={i}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.2, delay: i * 0.02 }}
                              className="even:bg-slate-50 hover:bg-slate-50/80 transition-colors group/row"
                            >
                              <td className="px-8 py-4 font-bold text-slate-900 whitespace-nowrap text-left">{r.subject}</td>
                              <td className="px-8 py-4 text-slate-600 font-medium text-right">{r.attended}</td>
                              <td className="px-8 py-4 text-slate-500 text-right">{r.totalClasses}</td>
                              <td className="px-8 py-4 text-right"><span className={`font-bold ${attColor}`}>{attPct}%</span></td>
                              <td className="px-8 py-4 text-slate-600 font-medium text-right">{r.marksObtained}</td>
                              <td className="px-8 py-4 text-slate-500 text-right">{r.totalMarks}</td>
                              <td className="px-8 py-4 text-right"><span className={`font-bold ${mrkColor}`}>{marksPct}%</span></td>
                              <td className="px-8 py-4 text-right">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${grade === 'A+' ? 'bg-purple-100 text-purple-800' : grade === 'A' ? 'bg-blue-100 text-blue-800' : grade === 'B' ? 'bg-green-100 text-green-800' : grade === 'C' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>{grade}</span>
                              </td>
                              <td className="px-8 py-4 text-right whitespace-nowrap">
                                {getEnhancedRiskBadge(status)}
                              </td>
                            </motion.tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </ScrollableTableContainer>
                </div>

                {/* ── NEW: STUDENT ACADEMIC RESOURCES ── */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden group">
                  <div className="px-6 py-5 border-b border-slate-200 bg-slate-50">
                    <h3 className="font-bold text-slate-900 text-lg tracking-tight">Student Academic Resources</h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">Useful links and academic portals</p>
                  </div>
                  <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <a href="https://www.gtu.ac.in/AcademicCal.aspx" target="_blank" rel="noopener noreferrer" className="block bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-300 group/card cursor-pointer">
                      <div className="flex flex-col h-full justify-between items-center text-center">
                        <div className="mb-4 bg-blue-50 p-3 rounded-full group-hover/card:scale-110 transition-transform">
                          <Calendar className="size-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-lg">GTU Academic Schedule</h4>
                          <p className="text-sm text-slate-500 mt-2">View official GTU academic calendar, exam schedule, and semester timeline.</p>
                        </div>
                        <div className="mt-4 text-blue-600 group-hover/card:translate-x-1 transition-transform flex items-center gap-1 font-semibold text-sm">
                          Open <ExternalLink className="size-4" />
                        </div>
                      </div>
                    </a>
                    
                    <a href="https://scholarships.gov.in" target="_blank" rel="noopener noreferrer" className="block bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-purple-300 transition-all duration-300 group/card cursor-pointer">
                      <div className="flex flex-col h-full justify-between items-center text-center">
                        <div className="mb-4 bg-purple-50 p-3 rounded-full group-hover/card:scale-110 transition-transform">
                          <BookMarked className="size-6 text-purple-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-lg">Student Scholarships</h4>
                          <p className="text-sm text-slate-500 mt-2">Apply for and track national scholarships.</p>
                        </div>
                        <div className="mt-4 text-purple-600 group-hover/card:translate-x-1 transition-transform flex items-center gap-1 font-semibold text-sm">
                          Open <ExternalLink className="size-4" />
                        </div>
                      </div>
                    </a>
                    
                    <a href="https://student.gtu.ac.in" target="_blank" rel="noopener noreferrer" className="block bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-300 transition-all duration-300 group/card cursor-pointer">
                      <div className="flex flex-col h-full justify-between items-center text-center">
                        <div className="mb-4 bg-indigo-50 p-3 rounded-full group-hover/card:scale-110 transition-transform">
                          <Monitor className="size-6 text-indigo-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-lg">GTU Student Portal</h4>
                          <p className="text-sm text-slate-500 mt-2">Access your grades, forms, and profiles.</p>
                        </div>
                        <div className="mt-4 text-indigo-600 group-hover/card:translate-x-1 transition-transform flex items-center gap-1 font-semibold text-sm">
                          Open <ExternalLink className="size-4" />
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* ── FEES ── */}
            {activeMenu === 'fees' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FeesSummaryCard title="Total Fees" amount={totalFees} type="total" progress={100} />
                  <FeesSummaryCard title="Paid Amount" amount={paidFees} type="paid" progress={paidProgress} />
                  <FeesSummaryCard title="Pending Due" amount={pendingFees} type="pending" progress={pendingProgress} />
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-200 bg-slate-50">
                    <h3 className="font-bold text-slate-900 text-lg tracking-tight">Fee Payment History</h3>
                  </div>
                  <ScrollableTableContainer maxHeight="350px">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 z-10 shadow-sm">
                        <tr className="bg-slate-50/90 backdrop-blur-sm border-b border-slate-200">
                          {['Fee Type', 'Amount', 'Due Date', 'Status', 'Action'].map((h) => (
                            <th key={h} className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-widest">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {feeRecords.map((r, i) => (
                          <motion.tr
                            key={r.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: i * 0.02 }}
                            className="hover:bg-slate-50 transition-colors"
                          >
                            <td className="px-6 py-4 font-bold text-slate-900">{r.mode}</td>
                            <td className="px-6 py-4 font-black text-slate-900">₹{r.amount.toLocaleString()}</td>
                            <td className="px-6 py-4 font-medium text-slate-600">{formatDate(r.date)}</td>
                            <td className="px-6 py-4">
                              <FeesStatusBadge status={r.status === 'failed' ? 'overdue' : r.status} />
                            </td>
                            <td className="px-6 py-4">
                              {r.status !== 'paid' ? (
                                <button className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition-all shadow-sm">
                                  Pay Now
                                </button>
                              ) : (
                                <button className="px-4 py-2 bg-slate-50 text-slate-400 text-xs font-bold rounded-lg border border-slate-200 cursor-not-allowed">
                                  Paid
                                </button>
                              )}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </ScrollableTableContainer>
                </div>
                
                {/* ── NEW: PAY SEMESTER FEES ── */}
                <div className="flex flex-col items-center sm:items-start p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-slate-900 tracking-tight text-lg">Pay Semester Fees</h3>
                  </div>
                  <p className="text-sm text-slate-500 mt-4">You can securely pay your semester fees using SBI Collect.</p>
                  
                  <div className="flex justify-center mt-6 w-full sm:justify-start">
                    <a 
                      href="https://www.onlinesbi.sbi/sbicollect/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold shadow-sm transition"
                    >
                      Pay Fees via SBI Collect
                    </a>
                  </div>
                </div>
                
                {/* ── FEE PAYMENT CONFIRMATION (from mentor) ── */}
                {feeNotifications.filter(fn => fn.student_response === 'pending').map(fn => (
                  <div key={fn._id} className="bg-amber-50 border border-amber-200 rounded-2xl shadow-sm p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 bg-amber-100 rounded-xl flex-shrink-0">
                        <IndianRupee className="size-5 text-amber-700" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-slate-900 tracking-tight text-lg">Fee Payment Confirmation</h3>
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold uppercase rounded tracking-wider">From {fn.created_by_name}</span>
                        </div>
                        <p className="text-sm text-slate-600 mb-1">{fn.message}</p>
                        <p className="text-xs text-slate-500 mb-4">
                          Semester {fn.semester} · Fee: ₹{fn.fee_amount.toLocaleString()} · Deadline: {new Date(fn.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleFeeResponse(fn._id, 'yes')}
                            disabled={feeResponseLoading === fn._id}
                            className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-sm transition-all shadow-sm disabled:opacity-60 flex items-center gap-2"
                          >
                            <CheckCircle className="size-4" />
                            {feeResponseLoading === fn._id ? 'Submitting…' : 'Yes, Paid'}
                          </button>
                          <button
                            onClick={() => handleFeeResponse(fn._id, 'no')}
                            disabled={feeResponseLoading === fn._id}
                            className="px-5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg font-bold text-sm transition-all shadow-sm disabled:opacity-60"
                          >
                            No, Not Yet
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── STUDY MATERIAL ── */}
            {activeMenu === 'material' && (
              <div className="space-y-8">

                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Resource Library</h2>
                    <p className="text-sm text-slate-500 mt-1 font-medium">
                      {filteredMaterials.length} resource{filteredMaterials.length !== 1 ? 's' : ''} available
                    </p>
                  </div>
                  {/* Pill-style segmented filter */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {['All', ...SUBJECTS].map((s) => (
                      <button
                        key={s}
                        onClick={() => setMaterialFilter(s)}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${materialFilter === s
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cards Grid: 20px gap */}
                {filteredMaterials.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-[20px]">
                    {filteredMaterials.map((m) => (
                      <StudyMaterialCard key={m.id} material={m} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-dashed border-slate-200">
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                      <BookOpen className="size-7 text-slate-400" />
                    </div>
                    <p className="font-bold text-slate-600 text-lg">No resources found</p>
                    <p className="text-sm text-slate-400 mt-1">Try selecting a different subject filter</p>
                  </div>
                )}

              </div>
            )}

            {/* ── DOUBTS ── */}
            {activeMenu === 'doubts' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Ask a Doubt Form */}
                <div className="lg:col-span-1">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
                    <h3 className="font-bold text-slate-900 text-lg mb-6 flex items-center gap-2">
                      <MessageCircle className="size-5 text-slate-900" />
                      Ask a Doubt
                    </h3>
                    <form onSubmit={handleDoubtSubmit} className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1.5 ml-1">Select Subject</label>
                        <select
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all outline-none"
                          value={doubtForm.subject}
                          onChange={(e) => {
                            const selectedSubject = e.target.value;
                            setDoubtForm({ ...doubtForm, subject: selectedSubject, teacherId: '', teacherName: '' });
                          }}
                        >
                          <option value="" disabled>Select Subject</option>
                          {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1.5 ml-1">Select Teacher</label>
                        <select
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all outline-none"
                          value={doubtForm.teacherId}
                          onChange={(e) => {
                            const selectedTeacherId = e.target.value;
                            // Find teacher in teacher records if available
                            setDoubtForm({ 
                              ...doubtForm, 
                              teacherId: selectedTeacherId, 
                              teacherName: 'Teacher' // Placeholder until teacher list is dynamic
                            });
                          }}
                        >
                          <option value="" disabled>Select Teacher</option>
                          {TEACHER_LIST
                            .filter(t => t.subject === doubtForm.subject)
                            .map(t => (
                              <option key={t.id} value={t.id}>{t.name} — {t.subject}</option>
                            ))
                          }
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1.5 ml-1">Title</label>
                        <input
                          type="text"
                          placeholder="Short summary of your doubt"
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all outline-none"
                          value={doubtForm.title}
                          onChange={(e) => setDoubtForm({ ...doubtForm, title: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1.5 ml-1">Description</label>
                        <textarea
                          rows={4}
                          placeholder="Describe your problem in detail..."
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all outline-none resize-none"
                          value={doubtForm.description}
                          onChange={(e) => setDoubtForm({ ...doubtForm, description: e.target.value })}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={doubtSubmitting}
                        className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2"
                      >
                        {doubtSubmitting ? 'Submitting...' : 'Post Doubt'}
                      </button>
                    </form>
                  </div>
                </div>

                <div className="lg:col-span-2">
                  {filteredDoubts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200 text-slate-400 shadow-sm max-w-4xl">
                      <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                        <MessageCircle className="size-10 text-slate-400" />
                      </div>
                      <p className="font-bold text-slate-600 text-lg">No doubts submitted yet</p>
                      <p className="text-sm mt-1 font-medium">Use the form above to ask your first doubt.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredDoubts.map(d => <DoubtCard key={d.id} doubt={d} />)}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── TEACHER DETAILS ── */}
            {activeMenu === 'teachers' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-200">
                    <h3 className="font-semibold text-slate-900">Teacher Directory</h3>
                    <p className="text-sm text-slate-500 mt-1">View teachers responsible for subjects and semesters.</p>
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
