import React, { useState } from 'react';
import { BookOpen, Upload, FileText, MessageSquare, Users, CheckCircle, Save, Download, Search, PlusCircle, Trash2, Brain, Shield } from 'lucide-react';
import { toast } from 'sonner';

import { RoleSwitcher } from '../ui/RoleSwitcher';
import { useAcademic, Student } from '../../context/AcademicContext';
import { apiFetch } from '../../services/api';
import { UserProfileDropdown } from '../ui/UserProfileDropdown';
import { NotificationBell } from '../ui/NotificationBell';
import { DashboardLayout } from '../layout/DashboardLayout';
import { ScrollableTableContainer } from '../ui/ScrollableTableContainer';
import { DashboardCard } from '../ui/DashboardCard';
import { RiskBadge } from '../ui/RiskBadge';
import { ClickableUserName } from '../ui/ClickableUserName';
import { motion } from 'framer-motion';

import { ExcelImportModal } from '../ui/ExcelImportModal';
import { UserPlus, FileSpreadsheet } from 'lucide-react';

interface User {
    email: string;
    role: 'mentor' | 'teacher' | 'student' | 'parent';
    name: string;
    isMentor?: boolean;
}

interface TeacherDashboardProps {
    user: User;
    activeRole: 'mentor' | 'teacher' | 'student' | 'parent';
    onLogout: () => void;
    onRoleSwitch: (role: 'mentor' | 'teacher' | 'student' | 'parent') => void;
    activeTab?: string;
    onTabChange?: (tab: string) => void;
}

type MenuItem = 'overview' | 'manage_attendance' | 'manage_materials' | 'manage_marks' | 'doubts' | 'performance';

interface ScheduledEvent {
    _id: string;
    title: string;
    description?: string;
    date: string;
    endDate?: string;
    targetAudience?: string;
    status: string;
}

export function TeacherDashboard({ user, activeRole, onLogout, onRoleSwitch, activeTab = 'overview', onTabChange }: TeacherDashboardProps) {
    const activeMenu = (activeTab as MenuItem) || 'overview';
    const setActiveMenu = (tab: MenuItem) => onTabChange ? onTabChange(tab) : undefined;

    const [selectedSection, setSelectedSection] = useState<string>('Section A');
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [selectedLectureSlot, setSelectedLectureSlot] = useState<string>('Lecture 1'); // Added lecture slot state
    const [attendanceData, setAttendanceData] = useState<Record<string | number, 'present' | 'absent'>>({});
    const [attendanceRemarks, setAttendanceRemarks] = useState<Record<string | number, string>>({});
    const [studentsLoaded, setStudentsLoaded] = useState(false);
    const [isStudentsLoading, setIsStudentsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [performanceData, setPerformanceData] = useState<any[]>([]);
    const [events, setEvents] = useState<ScheduledEvent[]>([]);

    const { students, materials, doubts, updateAttendance, updateMarks, addStudyMaterial, refreshData } = useAcademic();

    React.useEffect(() => {
        const initialData: Record<string | number, 'present' | 'absent'> = {};
        students.forEach((s: Student) => {
            initialData[s.id] = 'present';
        });
        setAttendanceData(initialData);
    }, [students]);

    React.useEffect(() => {
        apiFetch<{ students: any[] }>('/students/performance')
            .then(data => {
                if (data?.students) setPerformanceData(data.students);
            })
            .catch(err => console.error("Error fetching performance", err));
    }, []);

    React.useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await apiFetch<{ events: ScheduledEvent[] }>('/events');
                if (res?.events) setEvents(res.events);
            } catch (err) {
                console.error('Error fetching events', err);
            }
        };
        fetchEvents();
    }, []);

    const markAll = (status: 'present' | 'absent') => {
        const newData: Record<string | number, 'present' | 'absent'> = {};
        students.forEach((s: Student) => { newData[s.id] = status; });
        setAttendanceData(newData);
    };

    const [selectedSubject, setSelectedSubject] = useState<string>('Computer Science');
    const [materialTitle, setMaterialTitle] = useState('');
    const [materialDesc, setMaterialDesc] = useState('');
    const [materialDiff, setMaterialDiff] = useState('Intermediate');
    const [materialDuration, setMaterialDuration] = useState('1h 0m');
    const [videoLinks, setVideoLinks] = useState([{ label: '', url: '' }]);

    const [isMaterialExcelOpen, setIsMaterialExcelOpen] = useState(false);
    const [isAttendanceExcelOpen, setIsAttendanceExcelOpen] = useState(false);

    const handleBulkMaterialImport = async (records: any[]) => {
        const res = await apiFetch<any>('/materials/upload', { method: 'POST', body: { records } });
        return { inserted: res.inserted || 0, failed: res.failed || 0, errors: res.errors || [] };
    };

    const handleBulkAttendanceImport = async (records: any[]) => {
        const res = await apiFetch<any>('/attendance/upload', { method: 'POST', body: { records } });
        return { inserted: res.inserted || 0, failed: res.failed || 0, errors: res.errors || [] };
    };

    const [marksExamType, setMarksExamType] = useState('Mid-Term');
    const [marksData, setMarksData] = useState<Record<string | number, { marksObtained: number; totalMarks: number }>>({});
    const [commonTotalMarks, setCommonTotalMarks] = useState<number>(100);

    React.useEffect(() => {
        const initialMarks: Record<string | number, { marksObtained: number; totalMarks: number }> = {};
        let loadedTotal = 100;

        students.forEach((student: Student) => {
            const record = (student.subjectRecords || []).find(
                r => r.subject.toLowerCase() === selectedSubject.toLowerCase() &&
                    (r.examType || 'Mid-Term').toLowerCase() === marksExamType.toLowerCase()
            );
            if (record && record.marksObtained !== undefined) {
                initialMarks[student.id] = {
                    marksObtained: record.marksObtained,
                    totalMarks: record.totalMarks || 100
                };
                loadedTotal = record.totalMarks || 100;
            } else {
                initialMarks[student.id] = {
                    marksObtained: undefined as any,
                    totalMarks: commonTotalMarks
                };
            }
        });
        setMarksData(initialMarks);
        setCommonTotalMarks(loadedTotal);
    }, [students, selectedSubject, marksExamType]);

    // BATCH ATTENDANCE SAVE (Passing lectureSlot)
    const handleSaveAttendance = async () => {
        try {
            const updates = students.map(student => {
                const status = attendanceData[student.id] || 'present';
                return updateAttendance(
                    student.id,
                    selectedSubject,
                    selectedDate,
                    status,
                    attendanceRemarks[student.id] || '',
                    selectedLectureSlot
                );
            });
            await Promise.all(updates);
            if (refreshData) await refreshData();
            toast.success('Attendance saved successfully!');
        } catch (error: any) {
            toast.error(error.message || 'Failed to save attendance');
        }
    };

    const handleSaveMaterial = async () => {
        if (!materialTitle) { toast.error('Please enter a material title.'); return; }
        if (!materialDesc) { toast.error('Please enter a description.'); return; }
        try {
            await addStudyMaterial({
                subject: selectedSubject,
                title: materialTitle,
                description: materialDesc,
                videoLinks: videoLinks.filter(v => v.url !== ''),
                pdfLink: '#',
                uploadedBy: 'Teacher',
                uploadDate: selectedDate,
                difficulty: materialDiff,
                duration: materialDuration,
                downloads: 0,
                lastUpdated: new Date().toISOString().split('T')[0],
                author: user.name
            });
            setMaterialTitle(''); setMaterialDesc(''); setVideoLinks([{ label: '', url: '' }]);
            toast.success('Study material uploaded successfully!');
        } catch (error: any) { toast.error('Upload failed. Please try again.'); }
    };

    const handleSaveMarks = async () => {
        try {
            const updates = students.map(student => {
                const data = marksData[student.id];
                const hasValidMarks = data && (typeof data.marksObtained === 'number' || (typeof data.marksObtained === 'string' && data.marksObtained !== ''));

                if (hasValidMarks) {
                    return updateMarks(
                        student.id,
                        selectedSubject,
                        Number(data.marksObtained),
                        commonTotalMarks,
                        marksExamType
                    );
                }
                return null;
            }).filter(promise => promise !== null);

            if (updates.length === 0) {
                toast.warning('Please enter marks for at least one student before saving.');
                return;
            }

            await Promise.all(updates);

            if (refreshData) {
                await refreshData();
            }

            toast.success('Marks saved successfully!');
        } catch (error: any) {
            console.error("Save error:", error);
            toast.error('Failed to save marks. Please try again.');
        }
    };

    const pageLabels: Record<MenuItem, string> = {
        overview: 'Dashboard Overview',
        manage_attendance: 'Manage Attendance',
        manage_materials: 'Manage Materials',
        manage_marks: 'Manage Marks',
        doubts: 'Student Doubts',
        performance: 'Student Performance'
    };

    const sidebarContent = (
        <div className="flex flex-col h-full">
            <div className="px-5 py-5 border-b border-white/[0.06] flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
                    <Shield className="size-5 text-white" />
                </div>
                <div>
                    <p className="text-sm font-bold text-white tracking-tight">RiskTrack</p>
                    <p className="text-[10px] text-slate-400 font-medium">Teacher Portal</p>
                </div>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto premium-scrollbar">
                {([
                    { key: 'overview',           icon: Users,         label: 'Overview' },
                    { key: 'manage_attendance',  icon: Upload,        label: 'Manage Attendance' },
                    { key: 'manage_materials',   icon: FileText,      label: 'Manage Materials' },
                    { key: 'manage_marks',       icon: CheckCircle,   label: 'Manage Marks' },
                    { key: 'doubts',             icon: MessageSquare, label: 'Student Doubts' },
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
                            <Icon className={`size-4 flex-shrink-0 ${isActive ? 'text-emerald-400' : ''}`} />
                            <span>{label}</span>
                            {isActive && (
                                <motion.div layoutId="teacher-nav-indicator" className="ml-auto size-1.5 rounded-full bg-emerald-400" />
                            )}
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
                <>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-0.5">
                        <span>Teacher Portal</span>
                        <span>/</span>
                        <span className="text-slate-600 font-medium">{pageLabels[activeMenu]}</span>
                    </div>
                    <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate leading-tight">{pageLabels[activeMenu]}</h1>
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
            <motion.div key={activeMenu} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
                {activeMenu === 'overview' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <DashboardCard title="Total Students" value={students.length} subtext="Enrolled" icon={Users} iconGradient="from-indigo-500 to-blue-600" />
                            <DashboardCard title="Study Materials" value={materials.length} subtext="Published" icon={FileText} iconGradient="from-emerald-500 to-teal-500" trend="up" />
                            <DashboardCard title="Pending Doubts" value={doubts.filter(d => d.status === 'pending').length} subtext="Awaiting reply" icon={MessageSquare} iconGradient="from-amber-500 to-orange-500" />
                            <DashboardCard title="High Risk" value={students.filter((s: any) => s.riskLevel === 'high').length} subtext="Need attention" icon={Users} iconGradient="from-red-500 to-rose-600" trend={students.filter((s: any) => s.riskLevel === 'high').length > 0 ? 'down' : 'neutral'} />
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-slate-900">Scheduled Events</h3>
                                <span className="text-xs text-slate-500">For teachers</span>
                            </div>
                            {events.length === 0 ? (
                                <p className="text-sm text-slate-500">No upcoming events.</p>
                            ) : (
                                <div className="space-y-3">
                                    {events.map(event => (
                                        <div key={event._id} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <h4 className="font-medium text-slate-900">{event.title}</h4>
                                                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                                                    {event.targetAudience || 'All'}
                                                </span>
                                            </div>
                                            {event.description && <p className="mt-1 text-sm text-slate-600">{event.description}</p>}
                                            <p className="mt-2 text-xs text-slate-500">
                                                {new Date(event.date).toLocaleDateString('en-IN')}
                                                {event.endDate && event.endDate.slice(0, 10) !== event.date.slice(0, 10) && ` – ${new Date(event.endDate).toLocaleDateString('en-IN')}`}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {[
                                { menu: 'manage_attendance' as MenuItem, icon: Upload,        label: 'Attendance',     desc: 'Update daily records',  grad: 'from-blue-500 to-indigo-600' },
                                { menu: 'manage_materials'  as MenuItem, icon: FileText,      label: 'Materials',      desc: 'Share resources',       grad: 'from-emerald-500 to-teal-600' },
                                { menu: 'manage_marks'      as MenuItem, icon: CheckCircle,   label: 'Marks',          desc: 'Update scores',         grad: 'from-violet-500 to-purple-600' },
                                { menu: 'doubts'            as MenuItem, icon: MessageSquare, label: 'Doubts',         desc: 'Respond to queries',    grad: 'from-amber-500 to-orange-500' },
                            ].map(({ menu, icon: Icon, label, desc, grad }) => (
                                <motion.button key={menu} whileHover={{ y: -2 }} onClick={() => setActiveMenu(menu)}
                                    className="card-premium p-4 text-left flex items-start gap-3">
                                    <div className={`p-2 rounded-xl bg-gradient-to-br ${grad} shadow-md`}>
                                        <Icon className="size-4 text-white" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-900 text-sm">{label}</p>
                                        <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                                    </div>
                                </motion.button>
                            ))}
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                            <div className="mb-4">
                                <h3 className="font-semibold text-slate-900">Student Performance Overview</h3>
                            </div>
                            <ScrollableTableContainer maxHeight="350px">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                                        <tr>
                                            <th className="px-6 py-3 text-left font-semibold text-slate-600">Student Name</th>
                                            <th className="px-6 py-3 text-left font-semibold text-slate-600">Attendance %</th>
                                            <th className="px-6 py-3 text-left font-semibold text-slate-600">Average Marks %</th>
                                            <th className="px-6 py-3 text-left font-semibold text-slate-600">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {performanceData.map((student, idx) => (
                                            <motion.tr
                                                key={student.enrollment_id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.2, delay: idx * 0.03 }}
                                                className="hover:bg-slate-50 transition-colors"
                                            >
                                                <td className="px-6 py-4 font-medium text-slate-900">
                                                    <ClickableUserName
                                                        name={student.name}
                                                        userId={student.enrollment_id || student.id}
                                                        initialData={student}
                                                        riskLevel={student.risk_level?.toLowerCase() as any}
                                                    />
                                                </td>
                                                <td className="px-6 py-4 text-slate-600">{student.attendance_percent}%</td>
                                                <td className="px-6 py-4 text-slate-600">{student.average_marks}%</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${student.risk_level === 'High' ? 'bg-red-100 text-red-800' : student.risk_level === 'Medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'}`}>
                                                        {student.risk_level === 'High' ? 'Critical' : student.risk_level === 'Medium' ? 'Warning' : 'Good'}
                                                    </span>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </ScrollableTableContainer>
                        </div>
                    </div>
                )}

                {activeMenu === 'manage_attendance' && (
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-2xl font-semibold text-slate-900">Manage Attendance</h2>
                        </div>
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Subject</label>
                                    <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                        <option>Computer Science</option><option>Mathematics</option><option>Physics</option><option>Chemistry</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Class / Section</label>
                                    <select value={selectedSection} onChange={(e) => setSelectedSection(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                        <option>Section A</option><option>Section B</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Date</label>
                                    <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Lecture Slot</label>
                                    <select value={selectedLectureSlot} onChange={(e) => setSelectedLectureSlot(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm font-semibold">
                                        <option value="Lecture 1">Lecture 1</option>
                                        <option value="Lecture 2">Lecture 2</option>
                                        <option value="Lecture 3">Lecture 3</option>
                                        <option value="Lecture 4">Lecture 4</option>
                                        <option value="Lab">Lab Session</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-center gap-3">
                                <button onClick={() => { setIsStudentsLoading(true); setTimeout(() => { setIsStudentsLoading(false); setStudentsLoaded(true); }, 800); }} disabled={isStudentsLoading} className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-semibold">
                                    {isStudentsLoading ? 'Loading...' : 'Load Students'}
                                </button>
                                <button onClick={() => setIsAttendanceExcelOpen(true)} type="button" className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-lg text-sm font-semibold flex items-center gap-2">
                                    <FileSpreadsheet className="size-4" /> Import Excel Attendance
                                </button>
                            </div>
                        </div>

                        {studentsLoaded && (
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                                <div className="p-5 border-b flex justify-between items-center">
                                    <div className="relative w-72">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                                        <input type="text" placeholder="Search student…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm" />
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={() => markAll('present')} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold">Mark All Present</button>
                                        <button onClick={handleSaveAttendance} className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium flex items-center gap-2"><Save className="size-4" /> Save Attendance ({selectedLectureSlot})</button>
                                    </div>
                                </div>
                                <ScrollableTableContainer maxHeight="380px">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-slate-50/95 backdrop-blur-sm border-b sticky top-0 z-10 shadow-sm">
                                            <tr>
                                                <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase">Student Name</th>
                                                <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase text-center">Status</th>
                                                <th className="px-6 py-3 font-semibold text-slate-500 text-xs uppercase w-1/3">Remarks</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {students.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())).map((student, idx) => (
                                                <motion.tr
                                                    key={student.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.2, delay: idx * 0.02 }}
                                                >
                                                    <td className="px-6 py-4 font-medium text-slate-900">{student.name}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex justify-center gap-2">
                                                            <button onClick={() => setAttendanceData(p => ({ ...p, [student.id]: 'present' }))} className={`px-3 py-1 rounded-lg text-xs font-semibold border ${attendanceData[student.id] === 'present' ? 'bg-emerald-50 border-emerald-400 text-emerald-700' : 'border-slate-200 text-slate-500'}`}>Present</button>
                                                            <button onClick={() => setAttendanceData(p => ({ ...p, [student.id]: 'absent' }))} className={`px-3 py-1 rounded-lg text-xs font-semibold border ${attendanceData[student.id] === 'absent' ? 'bg-rose-50 border-rose-400 text-rose-700' : 'border-slate-200 text-slate-500'}`}>Absent</button>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <input type="text" placeholder="Add remark…" value={attendanceRemarks[student.id] || ''} onChange={(e) => setAttendanceRemarks(p => ({ ...p, [student.id]: e.target.value }))} className="w-full px-3 py-1.5 text-sm border rounded-lg" />
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </ScrollableTableContainer>
                            </div>
                        )}
                    </div>
                )}

                {activeMenu === 'manage_marks' && (
                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-lg border">
                            <div className="flex gap-4 items-center">
                                <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="px-4 py-2 border rounded-lg text-sm font-semibold">
                                    <option>Computer Science</option><option>Mathematics</option><option>Physics</option>
                                </select>
                                <select value={marksExamType} onChange={(e) => setMarksExamType(e.target.value)} className="px-4 py-2 border rounded-lg text-sm font-semibold">
                                    <option>Mid-Term</option><option>Final</option><option>Unit Test 1</option>
                                </select>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-slate-500">Total Marks:</span>
                                    <input type="number" value={commonTotalMarks} onChange={(e) => setCommonTotalMarks(Number(e.target.value))} className="px-4 py-2 border rounded-lg text-sm w-20 font-bold text-center" />
                                </div>
                            </div>
                            <button onClick={handleSaveMarks} className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium">
                                <Save className="size-4" /> Save Marks
                            </button>
                        </div>
                        <div className="bg-white rounded-lg border overflow-hidden shadow-sm">
                            <ScrollableTableContainer maxHeight="380px">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50/95 backdrop-blur-sm border-b sticky top-0 z-10 shadow-sm">
                                        <tr>
                                            <th className="px-6 py-3 text-left font-semibold text-slate-900">Student Name</th>
                                            <th className="px-6 py-3 text-left font-semibold text-slate-900 w-32">Marks Obtained</th>
                                            <th className="px-6 py-3 text-left font-semibold text-slate-900 w-32">Total Marks</th>
                                            <th className="px-6 py-3 text-center font-semibold text-slate-900 w-28">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {students.map((student, idx) => {
                                            const data = marksData[student.id];
                                            const obtained = data?.marksObtained;
                                            const hasMarks = obtained !== undefined && !isNaN(obtained);
                                            const percentage = hasMarks ? (obtained / commonTotalMarks) * 100 : null;

                                            return (
                                                <motion.tr
                                                    key={student.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.2, delay: idx * 0.02 }}
                                                >
                                                    <td className="px-6 py-4 font-medium text-slate-900">{student.name}</td>
                                                    <td className="px-6 py-4">
                                                        <input type="number" placeholder="--" value={obtained !== undefined ? obtained : ''}
                                                            onChange={(e) => setMarksData(prev => ({
                                                                ...prev,
                                                                [student.id]: {
                                                                    marksObtained: e.target.value === '' ? undefined as any : Number(e.target.value),
                                                                    totalMarks: commonTotalMarks
                                                                }
                                                            }))}
                                                            className="w-full px-3 py-1.5 border rounded-md font-medium" />
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-700 font-bold">{commonTotalMarks}</td>
                                                    <td className="px-6 py-4 text-center">
                                                        {hasMarks && (
                                                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${percentage! >= 40 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                                {percentage! >= 40 ? 'Pass' : 'Fail'}
                                                            </span>
                                                        )}
                                                    </td>
                                                </motion.tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </ScrollableTableContainer>
                        </div>
                    </div>
                )}

                {activeMenu === 'manage_materials' && (
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-lg border border-slate-200">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-slate-900">Upload Study Material</h3>
                                <button
                                    onClick={() => setIsMaterialExcelOpen(true)}
                                    type="button"
                                    className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
                                >
                                    <FileSpreadsheet className="size-4" /> Import Excel Materials
                                </button>
                            </div>
                            <div className="space-y-4">
                                <input type="text" value={materialTitle} onChange={(e) => setMaterialTitle(e.target.value)} placeholder="Title" className="w-full px-4 py-2 border rounded-lg" />
                                <textarea value={materialDesc} onChange={(e) => setMaterialDesc(e.target.value)} placeholder="Description" rows={3} className="w-full px-4 py-2 border rounded-lg" />
                                <button onClick={handleSaveMaterial} className="px-6 py-2 bg-slate-900 text-white rounded-lg">Upload Material</button>
                            </div>
                        </div>
                    </div>
                )}


            </motion.div>
            <ExcelImportModal
                isOpen={isMaterialExcelOpen}
                onClose={() => setIsMaterialExcelOpen(false)}
                title="Bulk Import Study Materials via Excel"
                templateFileName="study_materials"
                templateColumns={[
                    { key: 'title', label: 'Material Title', required: true, sample: 'Data Structures Lecture Notes' },
                    { key: 'subject', label: 'Subject', required: true, sample: 'Computer Science' },
                    { key: 'description', label: 'Description', required: false, sample: 'Module 1 overview' },
                    { key: 'difficulty', label: 'Difficulty', required: false, sample: 'Intermediate' },
                    { key: 'duration', label: 'Duration', required: false, sample: '1h 30m' }
                ]}
                onImport={handleBulkMaterialImport}
                onSuccess={() => {
                    setIsMaterialExcelOpen(false);
                    if (refreshData) refreshData();
                }}
            />
            <ExcelImportModal
                isOpen={isAttendanceExcelOpen}
                onClose={() => setIsAttendanceExcelOpen(false)}
                title="Bulk Import Attendance via Excel"
                templateFileName="attendance_records"
                templateColumns={[
                    { key: 'studentId', label: 'Student ID / Enrollment No', required: true, sample: 'CS2026001' },
                    { key: 'subject', label: 'Subject', required: true, sample: 'Computer Science' },
                    { key: 'date', label: 'Date (YYYY-MM-DD)', required: false, sample: '2026-02-23' },
                    { key: 'status', label: 'Status (present/absent)', required: true, sample: 'present' },
                    { key: 'remarks', label: 'Remarks', required: false, sample: 'On time' }
                ]}
                onImport={handleBulkAttendanceImport}
                onSuccess={() => {
                    setIsAttendanceExcelOpen(false);
                    if (refreshData) refreshData();
                }}
            />
        </DashboardLayout>
    );
}
