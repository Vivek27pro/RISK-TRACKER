import React, { useState } from 'react';
import { UserPlus, Upload, FileSpreadsheet, CheckCircle, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { toastService } from '../../services/toastService';
import { useAcademic } from '../../context/AcademicContext';
import { ExcelImportModal } from '../ui/ExcelImportModal';

export const AddStudentSection: React.FC = () => {
    const { refreshData } = useAcademic();
    const [isLoading, setIsLoading] = useState(false);
    const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        enrollment_no: '',
        department: 'Computer Science',
        semester: '1',
        section: '',
        password: '',
        gender: 'Male',
        contact: '',
        address: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name.trim() || !formData.email.trim() || !formData.enrollment_no.trim()) {
            toastService.error('Full Name, Email, and Student ID (Enrollment No) are required.');
            return;
        }

        setIsLoading(true);
        try {
            const res = await apiFetch<any>('/students', {
                method: 'POST',
                body: {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    enrollment_no: formData.enrollment_no.trim(),
                    department: formData.department,
                    semester: Number(formData.semester),
                    section: formData.section.trim(),
                    password: formData.password.trim() || undefined,
                    gender: formData.gender,
                    contact: formData.contact.trim(),
                    address: formData.address.trim()
                }
            });

            toastService.success(`Student "${formData.name}" added successfully!`);
            
            setFormData({
                name: '',
                email: '',
                enrollment_no: '',
                department: 'Computer Science',
                semester: '1',
                section: '',
                password: '',
                gender: 'Male',
                contact: '',
                address: ''
            });

            if (refreshData) {
                await refreshData();
            }
        } catch (err: any) {
            toastService.error(err.message || 'Failed to create student.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleBulkStudentImport = async (records: any[]) => {
        const res = await apiFetch<any>('/students/upload', {
            method: 'POST',
            body: { records }
        });
        return {
            inserted: res.inserted || 0,
            failed: res.failed || 0,
            errors: res.errors || []
        };
    };

    const studentTemplateColumns = [
        { key: 'name', label: 'Full Name', required: true, sample: 'Rahul Sharma' },
        { key: 'email', label: 'Email Address', required: true, sample: 'rahul.sharma@college.edu' },
        { key: 'enrollment_no', label: 'Student ID / Enrollment No', required: true, sample: 'CS2026001' },
        { key: 'department', label: 'Department', required: false, sample: 'Computer Science' },
        { key: 'semester', label: 'Semester', required: false, sample: '3' },
        { key: 'section', label: 'Section / Batch', required: false, sample: 'Section A' },
        { key: 'gender', label: 'Gender', required: false, sample: 'Male' },
        { key: 'contact', label: 'Phone', required: false, sample: '+91 9876543210' },
        { key: 'address', label: 'Address', required: false, sample: 'Mumbai, India' }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <UserPlus className="size-6 text-blue-200" />
                        <h2 className="text-xl font-bold">Add New Student Profile</h2>
                    </div>
                    <p className="text-sm text-blue-100 max-w-xl">
                        Add individual students manually or perform bulk imports using formatted Excel files.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsExcelModalOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-semibold text-sm transition-all border border-white/20 shadow-xs"
                    >
                        <FileSpreadsheet className="size-4" /> Import via Excel
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 md:p-8">
                <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800 mb-6">
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-base">Manual Student Registration</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Fill in student details to create a verified database record.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. Ananya Patel"
                                required
                                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="e.g. ananya@college.edu"
                                required
                                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Student ID / Enrollment No <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="enrollment_no"
                                value={formData.enrollment_no}
                                onChange={handleChange}
                                placeholder="e.g. CS2026105"
                                required
                                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Department
                            </label>
                            <select
                                name="department"
                                value={formData.department}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                            >
                                <option value="Computer Science">Computer Science</option>
                                <option value="Information Technology">Information Technology</option>
                                <option value="Electronics & Comm">Electronics & Comm</option>
                                <option value="Mechanical Engineering">Mechanical Engineering</option>
                                <option value="Civil Engineering">Civil Engineering</option>
                                <option value="Science">Science</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Current Semester
                            </label>
                            <select
                                name="semester"
                                value={formData.semester}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                            >
                                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                                    <option key={s} value={s}>Semester {s}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Section / Batch (Optional)
                            </label>
                            <input
                                type="text"
                                name="section"
                                value={formData.section}
                                onChange={handleChange}
                                placeholder="e.g. Section A or Batch 1"
                                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Account Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Default: Student@123"
                                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Phone / Contact Number
                            </label>
                            <input
                                type="text"
                                name="contact"
                                value={formData.contact}
                                onChange={handleChange}
                                placeholder="+91 9876543210"
                                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Residential Address
                            </label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Full street address..."
                                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <button
                            type="button"
                            onClick={() => setFormData({
                                name: '', email: '', enrollment_no: '', department: 'Computer Science',
                                semester: '1', section: '', password: '', gender: 'Male', contact: '', address: ''
                            })}
                            className="px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-xl transition-colors"
                        >
                            Reset Form
                        </button>
                        
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl disabled:opacity-50 transition-colors shadow-md"
                        >
                            {isLoading ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
                            Create Student Record
                        </button>
                    </div>
                </form>
            </div>

            <ExcelImportModal
                isOpen={isExcelModalOpen}
                onClose={() => setIsExcelModalOpen(false)}
                title="Bulk Import Students via Excel"
                templateFileName="student_roster"
                templateColumns={studentTemplateColumns}
                onImport={handleBulkStudentImport}
                onSuccess={() => {
                    setIsExcelModalOpen(false);
                    if (refreshData) refreshData();
                }}
            />
        </div>
    );
};