import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { apiFetch } from '../services/api';

export interface SubjectRecord {
    subject: string;
    semester?: string;
    attended: number;
    totalClasses: number;
    marksObtained: number;
    totalMarks: number;
    examType?: string;
}

export interface PaymentRecord {
    id: number | string;
    semester?: string;
    date: string;
    amount: number;
    mode: 'Online' | 'Cash' | 'DD';
    status: 'paid' | 'pending' | 'failed';
}

export interface Student {
    id: number | string;
    name: string;
    studentId: string;
    department: string;
    year: string;
    section: string;
    attendance: number;
    marks: number;
    labAttendance: number;
    riskLevel: 'high' | 'medium' | 'low';
    feesStatus: 'paid' | 'pending' | 'overdue';
    engagementScore: number;
    email: string;
    phone: string;
    parentPhone: string;
    paymentHistory: PaymentRecord[];
    subjectRecords: SubjectRecord[];
}

export interface StudyMaterial {
    id: number | string;
    subject: string;
    semester?: string;
    title: string;
    description: string;
    videoLinks: { label: string; url: string }[];
    pdfLink: string;
    bookName?: string;
    uploadedBy: string;
    uploadDate: string;
    difficulty: string;
    duration: string;
    downloads: number;
    lastUpdated: string;
    author: string;
}

export interface Doubt {
    id: number | string;
    subject: string;
    semester?: string;
    title: string;
    description: string;
    studentId?: string | number;
    askedBy: string;
    teacherId?: string | number;
    teacherName?: string;
    reply: string | null;
    replyAt?: string;
    status: 'pending' | 'answered';
    createdAt: string;
}

export interface AcademicContextType {
    students: Student[];
    materials: StudyMaterial[];
    doubts: Doubt[];
    updateAttendance: (studentId: number | string, subject: string, date: string, status: string, remarks?: string, lectureSlot?: string) => Promise<any>;
    updateMarks: (studentId: number | string, subject: string, marksObtained: number, totalMarks: number, examType: string) => Promise<any>;
    addStudyMaterial: (material: Omit<StudyMaterial, 'id'>) => Promise<void>;
    replyToDoubt: (doubtId: number | string, reply: string) => Promise<void>;
    addDoubt: (doubt: Omit<Doubt, 'id' | 'status' | 'reply' | 'createdAt'>) => Promise<void>;
    refreshData: () => Promise<void>;
}

const AcademicContext = createContext<AcademicContextType | undefined>(undefined);

export const AcademicProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [students, setStudents] = useState<Student[]>([]);
    const [materials, setMaterials] = useState<StudyMaterial[]>([]);
    const [doubts, setDoubts] = useState<Doubt[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = useCallback(async () => {
        try {
            if (!localStorage.getItem('risk_tracker_token')) return;

            const [studentsRes, materialsRes, doubtsRes] = await Promise.all([
                apiFetch<any>('/students').catch(() => ({ students: [] })),
                apiFetch<any>('/materials').catch(() => ({ materials: [] })),
                apiFetch<any>('/doubts').catch(() => ({ doubts: [] }))
            ]);

            const mappedStudents = (studentsRes.students || []).map((s: any) => {
                const uniqueRecords = (s.subjectRecords || []).reduce((acc: SubjectRecord[], current: any) => {
                    const existing = acc.find(item =>
                        item.subject === current.subject &&
                        item.examType === current.examType
                    );
                    if (!existing) {
                        acc.push(current);
                    }
                    return acc;
                }, []);

                return {
                    ...s,
                    id: s._id || s.id,
                    studentId: s.enrollment_no || s.studentId,
                    attendance: s.attendance_percent || 0,
                    marks: s.average_marks || 0,
                    riskLevel: (s.risk_level || 'low').toLowerCase() as any,
                    feesStatus: s.feesStatus || 'unknown',
                    labAttendance: s.labAttendance || 0,
                    subjectRecords: uniqueRecords
                };
            });

            setStudents(mappedStudents);
            setMaterials((materialsRes.materials || []).map((m: any) => ({ ...m, id: m._id || m.id })));
            setDoubts((doubtsRes.doubts || []).map((d: any) => ({ ...d, id: d._id || d.id, askedBy: d.studentId?.name || 'Student' })));
        } catch (err) {
            console.error("Failed to fetch context data:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    // MODIFIED: Added lectureSlot parameter and passed it in body
    const updateAttendance = async (studentId: string | number, subject: string, date: string, status: string, remarks?: string, lectureSlot?: string) => {
        return apiFetch(`/attendance/${studentId}`, {
            method: 'POST',
            body: { subject, date, status, remarks, lectureSlot: lectureSlot || 'Lecture 1' }
        });
    };

    const updateMarks = async (studentId: string | number, subject: string, marksObtained: number, totalMarks: number, examType: string) => {
        return apiFetch(`/students/${studentId}/marks`, {
            method: 'POST',
            body: { subject, examType, marksObtained, totalMarks }
        });
    };

    const addStudyMaterial = async (material: Omit<StudyMaterial, 'id'>) => {
        const res = await apiFetch<StudyMaterial>('/materials', { method: 'POST', body: material });
        setMaterials(prev => [...prev, { ...res, id: (res as any)._id }]);
    };

    const replyToDoubt = async (doubtId: string | number, reply: string) => {
        await apiFetch(`/doubts/${doubtId}`, { method: 'PATCH', body: { reply, status: 'answered' } });
        setDoubts(prev => prev.map(d => d.id === doubtId ? { ...d, reply, status: 'answered' } : d));
    };

    const addDoubt = async (doubt: Omit<Doubt, 'id' | 'status' | 'reply' | 'createdAt'>) => {
        const res = await apiFetch<Doubt>('/doubts', { method: 'POST', body: doubt });
        setDoubts(prev => [{ ...res, id: (res as any)._id }, ...prev]);
    };

    return (
        <AcademicContext.Provider value={{
            students, materials, doubts,
            updateAttendance, updateMarks,
            addStudyMaterial, replyToDoubt, addDoubt,
            refreshData: loadData,
        }}>
            {children}
        </AcademicContext.Provider>
    );
};

export const useAcademic = () => {
    const context = useContext(AcademicContext);
    if (context === undefined) throw new Error('useAcademic must be used within an AcademicProvider');
    return context;
};