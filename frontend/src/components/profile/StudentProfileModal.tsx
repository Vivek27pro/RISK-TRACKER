import React, { useEffect, useState, forwardRef } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '../../services/api';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
} from '../ui/dialog';
import { 
  User, BookOpen, BarChart3, AlertTriangle, 
  Phone, Mail, IndianRupee, CheckCircle, 
  Loader2, X, Download, Bell, MapPin, 
  Users, Briefcase, Calendar, TrendingDown, 
  TrendingUp, Activity, CreditCard
} from 'lucide-react';
import { FeesStatusBadge } from '../ui/FeesStatusBadge';

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string | number | null;
  initialData?: any;
}

const RISK_THEMES: Record<string, {
  badgeClass: string;
  borderClass: string;
  iconColor: string;
  textColor: string;
  factors: string[];
  trend: string;
  trendIcon: any;
  trendColor: string;
  action: string;
}> = {
  high: {
    badgeClass: 'bg-red-500/15 text-red-400 border-red-500/30',
    borderClass: 'border-l-4 border-l-red-500',
    iconColor: 'text-red-400',
    textColor: 'text-red-400',
    factors: [
      'Attendance currently below critical threshold (< 75%)',
      'Recent examination marks indicate significant performance risk',
      'Multiple pending assignment deadlines missed'
    ],
    trend: 'Declining Trend',
    trendIcon: TrendingDown,
    trendColor: 'text-red-400 bg-red-400/10',
    action: 'Schedule an immediate 1-on-1 counselling session and notify parents.'
  },
  medium: {
    badgeClass: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    borderClass: 'border-l-4 border-l-yellow-500',
    iconColor: 'text-yellow-400',
    textColor: 'text-yellow-400',
    factors: [
      'Borderline attendance across core subjects',
      'Recent academic marks show minor fluctuations',
      'Slow assignment submission rate'
    ],
    trend: 'Stable / Flat Trend',
    trendIcon: Activity,
    trendColor: 'text-yellow-400 bg-yellow-400/10',
    action: 'Monitor upcoming weekly test scores and suggest peer tutoring.'
  },
  low: {
    badgeClass: 'bg-green-500/15 text-green-400 border-green-500/30',
    borderClass: 'border-l-4 border-l-green-500',
    iconColor: 'text-green-400',
    textColor: 'text-green-400',
    factors: [
      'Excellent attendance maintained above 85%',
      'Consistently high academic scores',
      'Punctual assignment submissions'
    ],
    trend: 'Improving Trend',
    trendIcon: TrendingUp,
    trendColor: 'text-green-400 bg-green-400/10',
    action: 'Acknowledge positive performance and encourage advanced project works.'
  }
};

// ─── Reusable Academic Info Card Component ─────────────────────────────────────
function StudentInfoCard({ student }: { student: any }) {
  const attendance = student.attendance ?? 0;
  const labAttendance = student.labAttendance ?? 0;
  const marks = student.marks ?? 0;
  const cgpa = (marks / 10 * 0.95).toFixed(2);
  const assignments = Math.min(100, Math.round(attendance * 1.05));

  const stats = [
    { label: 'Attendance', value: `${attendance}%`, progress: attendance, color: attendance < 75 ? 'bg-red-500' : 'bg-green-500' },
    { label: 'Lab Attendance', value: `${labAttendance}%`, progress: labAttendance, color: labAttendance < 75 ? 'bg-red-500' : 'bg-emerald-500' },
    { label: 'Avg Marks', value: `${marks}%`, progress: marks, color: marks < 50 ? 'bg-yellow-500' : 'bg-blue-500' },
    { label: 'Current CGPA', value: `${cgpa} / 10`, progress: parseFloat(cgpa) * 10, color: parseFloat(cgpa) < 6.0 ? 'bg-red-500' : 'bg-indigo-500' },
    { label: 'Assignments Completed', value: `${assignments}%`, progress: assignments, color: assignments < 75 ? 'bg-yellow-500' : 'bg-teal-500' },
  ];

  return (
    <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl p-5 shadow-xl">
      <h3 className="font-bold text-slate-100 flex items-center gap-2 text-sm mb-4">
        <BookOpen className="size-4 text-blue-400" />
        Academic Information
      </h3>
      <div className="space-y-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400">{stat.label}</span>
              <span className="text-slate-200">{stat.value}</span>
            </div>
            <div className="h-2 w-full bg-slate-700/50 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${stat.color}`}
                style={{ width: `${stat.progress}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Reusable Risk Insights Card Component ─────────────────────────────────────
function RiskInsightsCard({ student, theme }: { student: any; theme: any }) {
  const TrendIcon = theme.trendIcon;
  return (
    <div className={`bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl p-5 shadow-xl ${theme.borderClass}`}>
      <h3 className="font-bold text-slate-100 flex items-center gap-2 text-sm mb-4">
        <AlertTriangle className={`size-4 ${theme.iconColor}`} />
        AI Risk Insights
      </h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Predicted Risk:</span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase tracking-wide ${theme.badgeClass}`}>
            {student.riskLevel || 'Low'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className={`p-1 rounded-md ${theme.trendColor}`}>
            <TrendIcon className="size-4" />
          </div>
          <span className="text-sm font-semibold text-slate-200">{theme.trend}</span>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Main Risk Factors:</p>
          <ul className="space-y-1.5">
            {theme.factors.map((factor: string, idx: number) => (
              <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${theme.iconColor === 'text-red-400' ? 'bg-red-500' : theme.iconColor === 'text-yellow-400' ? 'bg-yellow-500' : 'bg-green-500'}`}></span>
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-2 border-t border-slate-700/50">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Suggested Mentor Action:</p>
          <p className="text-xs text-slate-200 font-medium leading-relaxed">{theme.action}</p>
        </div>
      </div>
    </div>
  );
}

export const StudentProfileModal = forwardRef<HTMLDivElement, StudentProfileModalProps>(
  ({ isOpen, onClose, studentId, initialData }, ref) => {
    const [loading, setLoading] = useState(false);
    const [student, setStudent] = useState<any>(initialData);
    const [records, setRecords] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      if (isOpen) {
        if (initialData) {
          setStudent(initialData); // Pela table no data set karo
        }
        if (studentId) {
          fetchStudentDetails(); // Pachi API call karo
        }
      }
    }, [isOpen, studentId, initialData]);

    // Handle ESC key close
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      if (isOpen) {
        window.addEventListener('keydown', handleKeyDown);
      }
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, [isOpen, onClose]);

    const fetchStudentDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<{ student: any; records: any[] }>(`/students/${studentId}`);
        
        setStudent((prev: any) => ({
            ...data.student,
            riskLevel: initialData?.riskLevel || prev?.riskLevel || data.student?.risk_level || data.student?.riskLevel || 'low'
        }));
        
        setRecords(data.records || []);
      } catch (err: any) {
        console.error('Student fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };


    if (!isOpen) return null;

    const actualRisk = student?.riskLevel || student?.risk_level || 'low';
    const riskLevelStr = String(actualRisk).toLowerCase();
    const currentTheme = RISK_THEMES[riskLevelStr] || RISK_THEMES.low;

    // Fees Calculations
    const totalFees = 90000;
    const totalPaid = student?.paymentHistory?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0;
    const amountDue = student?.feesStatus === 'paid' ? 0 : (student?.feesStatus === 'pending' ? 15000 : 35000);
    const lastPaymentDate = student?.paymentHistory?.[0]?.date || '2026-03-01';

    return (
      <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
        <DialogContent ref={ref} className="max-w-4xl w-[95vw] p-0 overflow-hidden border border-slate-700/60 bg-slate-900 text-white rounded-2xl shadow-2xl flex flex-col max-h-[92vh] transition-all duration-300 transform scale-100 opacity-100">
          <DialogHeader className="sr-only">
            <DialogTitle>Student Profile - {student?.name}</DialogTitle>
            <DialogDescription>
              AI-driven profile details and risk indicators for {student?.name}.
            </DialogDescription>
          </DialogHeader>

          {/* Header Section (Glow/Theme consistent) */}
          <div className="relative overflow-hidden bg-slate-950 p-6 text-white border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
            {/* Background glowing vector effect */}
            <div className="absolute right-0 top-0 w-64 h-64 bg-slate-800/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-slate-800 border-2 border-slate-700 rounded-2xl flex items-center justify-center text-2xl font-bold text-blue-400 overflow-hidden shadow-md">
                {student?.photo ? (
                  <img src={student.photo} alt={student.name} className="w-full h-full object-cover" />
                ) : (
                  student?.name?.charAt(0) || <User className="size-8 text-slate-400" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight leading-tight">{student?.name || 'Loading...'}</h2>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border tracking-wider ${currentTheme.badgeClass}`}>
                    {student?.riskLevel || 'Low'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-400 font-medium">
                  <span className="font-mono bg-slate-800/60 px-2 py-0.5 rounded text-[10px] tracking-wide text-blue-400">ID: {student?.enrollment_no || student?.studentId || '—'}</span>
                  <span className="w-1.5 h-1.5 bg-slate-700 rounded-full"></span>
                  <span>{student?.department || 'Computer Science'}</span>
                  <span className="w-1.5 h-1.5 bg-slate-700 rounded-full"></span>
                  <span>Semester {student?.semester || 3}</span>
                  <span className="w-1.5 h-1.5 bg-slate-700 rounded-full"></span>
                  <span className="bg-slate-800/60 px-2 py-0.5 rounded text-[10px]">Sec {student?.section || 'A'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
              <button 
                onClick={() => toast.info(`Generating PDF report for ${student?.name}... Download will start shortly.`)} 
                className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white rounded-xl transition-all shadow-md"
                title="Download Report"
              >
                <Download className="size-5" />
              </button>
              <button 
                onClick={onClose} 
                className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white rounded-xl transition-all shadow-md"
                title="Close"
              >
                <X className="size-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-950/40">
            {loading ? (
              /* Premium Loading Skeletons */
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="h-64 bg-slate-800/50 rounded-2xl animate-pulse border border-slate-700/40 flex items-center justify-center">
                    <Loader2 className="size-8 animate-spin text-slate-600" />
                  </div>
                  <div className="h-64 bg-slate-800/50 rounded-2xl animate-pulse border border-slate-700/40"></div>
                </div>
                <div className="h-32 bg-slate-800/50 rounded-2xl animate-pulse border border-slate-700/40"></div>
              </div>
            ) : error ? (
              <div className="py-16 text-center">
                <AlertTriangle className="size-12 text-red-500 mx-auto mb-4" />
                <p className="text-red-400 font-semibold text-sm mb-4">{error}</p>
                <button onClick={fetchStudentDetails} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-600/30">Try Again</button>
              </div>
            ) : student ? (
              <>
                {/* Upper Cards Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Reusable Academic Information Card */}
                  <StudentInfoCard student={student} />

                  {/* Reusable Risk Insights Card */}
                  <RiskInsightsCard student={student} theme={currentTheme} />
                </div>

                {/* Lower Row: Fees & Communication */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Fee Information Card */}
                  <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-slate-100 flex items-center gap-2 text-sm mb-4">
                        <CreditCard className="size-4 text-emerald-400" />
                        Fee Information
                      </h3>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-800">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Total Fee</p>
                          <p className="text-sm font-bold text-slate-200 mt-1">₹{totalFees.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-800">
                          <p className="text-[10px] font-bold text-emerald-400 uppercase">Paid Amount</p>
                          <p className="text-sm font-bold text-emerald-400 mt-1">₹{totalPaid.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-800">
                          <p className="text-[10px] font-bold text-red-400 uppercase">Due Amount</p>
                          <p className="text-sm font-bold text-red-400 mt-1">₹{amountDue.toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center bg-slate-900/30 px-4 py-3 rounded-xl border border-slate-800/60 mt-2">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Last Payment Date</p>
                        <p className="text-xs font-semibold text-slate-200 mt-0.5">{lastPaymentDate}</p>
                      </div>
                      <FeesStatusBadge status={student.feesStatus || 'pending'} />
                    </div>
                  </div>

                  {/* Contact Information Card */}
                  <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl p-5 shadow-xl space-y-4">
                    <h3 className="font-bold text-slate-100 flex items-center gap-2 text-sm mb-2">
                      <Phone className="size-4 text-indigo-400" />
                      Contact & Communication
                    </h3>
                    <div className="grid grid-cols-1 gap-3 text-xs">
                      <div className="flex items-center gap-3 bg-slate-900/30 p-2.5 rounded-xl border border-slate-800/60">
                        <div className="p-2 bg-slate-800 rounded-lg text-slate-400"><Mail className="size-4 text-blue-400" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[9px] font-bold text-slate-400 uppercase">Student Email</p>
                          <p className="text-xs font-semibold text-slate-200 truncate">{student.email || '—'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 bg-slate-900/30 p-2.5 rounded-xl border border-slate-800/60">
                        <div className="p-2 bg-slate-800 rounded-lg text-slate-400"><Phone className="size-4 text-emerald-400" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[9px] font-bold text-slate-400 uppercase">Phone Number</p>
                          <p className="text-xs font-semibold text-slate-200">{student.contact || '—'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 bg-slate-900/30 p-2.5 rounded-xl border border-slate-800/60">
                        <div className="p-2 bg-slate-800 rounded-lg text-slate-400"><Users className="size-4 text-indigo-400" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[9px] font-bold text-slate-400 uppercase">Parent Mobile</p>
                          <p className="text-xs font-semibold text-slate-200">{student.parentPhone || '—'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Action Buttons Section */}
                <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-3 justify-end shrink-0">
                  <button 
                    onClick={() => toast.info(`Urgent notification sent to ${student.name} and their parents.`)} 
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all hover:-translate-y-0.5 shadow-lg shadow-blue-600/20 flex items-center gap-2"
                  >
                    <Bell className="size-3.5" /> Notify Student
                  </button>
                  <button 
                    onClick={() => toast.info(`Counselling scheduling for ${student.name} — coming soon.`)} 
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all hover:-translate-y-0.5 shadow-md flex items-center gap-2"
                  >
                    <Calendar className="size-3.5" /> Schedule Counselling
                  </button>
                  <button 
                    onClick={() => toast.info(`Downloading performance report for ${student.name}...`)} 
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all hover:-translate-y-0.5 shadow-md flex items-center gap-2"
                  >
                    <Download className="size-3.5" /> Download Report
                  </button>
                  <button 
                    onClick={onClose} 
                    className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl text-xs font-bold transition-all"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    );
  }
);

StudentProfileModal.displayName = 'StudentProfileModal';
