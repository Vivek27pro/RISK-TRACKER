import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAcademic } from '../../context/AcademicContext';
import {
  ArrowLeft, User, BookOpen, BarChart3, AlertTriangle,
  Phone, Mail, IndianRupee, CheckCircle
} from 'lucide-react';
import { FeesStatusBadge } from '../ui/FeesStatusBadge';
import { ScrollableTableContainer } from '../ui/ScrollableTableContainer';
import { motion } from 'framer-motion';

const RISK_COLORS: Record<string, string> = {
  high: 'bg-red-100 text-red-800 border-red-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  low: 'bg-green-100 text-green-800 border-green-200',
};

export function StudentProfilePage() {
  const { studentId } = useParams<{ studentId: string }>();
  const { students } = useAcademic();
  const navigate = useNavigate();

  const student = students.find(
    (s) => s.studentId === studentId || String(s.id) === studentId
  );

  if (!student) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <AlertTriangle className="size-12 text-slate-300" />
        <p className="text-slate-500 text-lg">Student not found.</p>
        <button
          onClick={() => navigate('/dashboard/mentor/overview')}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const riskClass = RISK_COLORS[student.riskLevel] ?? 'bg-slate-100 text-slate-800';

  const totalPaid = student.paymentHistory.reduce((sum, p) => sum + p.amount, 0);
  const totalFees = 90000;
  const amountDue = student.feesStatus === 'paid' ? 0 : totalFees - totalPaid;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Topbar */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="size-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Student Profile</h1>
            <p className="text-sm text-slate-500">Mentor View — Risk Tracker</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-8 space-y-6">

        {/* Identity card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex items-start gap-6">
          <div className="w-16 h-16 bg-slate-900 rounded-xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {student.name.charAt(0)}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-900">{student.name}</h2>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border tracking-wide ${riskClass}`}>
                {student.riskLevel} risk
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded text-sm">{student.studentId}</span>
              <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded text-sm">{student.department}</span>
              <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded text-sm">{student.year} — Section {student.section}</span>
            </div>
          </div>
        </div>

        {/* Academic stats */}
        <section>
          <h3 className="text-base font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <BarChart3 className="size-4" /> Academic Performance
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Attendance', value: `${student.attendance}%`, warn: student.attendance < 75 ? 'text-red-600' : 'text-slate-900' },
              { label: 'Avg Marks', value: `${student.marks}%`, warn: student.marks < 50 ? 'text-yellow-600' : 'text-slate-900' },
              { label: 'Lab Attendance', value: `${student.labAttendance}%`, warn: student.labAttendance < 75 ? 'text-red-600' : 'text-slate-900' },
              { label: 'Engagement Score', value: `${student.engagementScore}`, warn: student.engagementScore < 50 ? 'text-yellow-600' : 'text-slate-900' },
            ].map(({ label, value, warn }) => (
              <div key={label} className="bg-white border border-slate-200 rounded-lg p-4">
                <p className="text-xs text-slate-500 mb-1">{label}</p>
                <p className={`text-2xl font-bold ${warn}`}>{value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Subject Records */}
        {student.subjectRecords.length > 0 && (
          <section>
            <h3 className="text-base font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <BookOpen className="size-4" /> Subject-wise Performance
            </h3>
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <ScrollableTableContainer maxHeight="350px">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                    <tr>
                      <th className="px-6 py-3 text-left font-semibold text-slate-600">Subject</th>
                      <th className="px-6 py-3 text-left font-semibold text-slate-600">Semester</th>
                      <th className="px-6 py-3 text-left font-semibold text-slate-600">Classes Attended</th>
                      <th className="px-6 py-3 text-left font-semibold text-slate-600">Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {student.subjectRecords.map((rec, idx) => (
                      <motion.tr
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.02 }}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-3 font-medium text-slate-900">{rec.subject}</td>
                        <td className="px-6 py-3 text-slate-500">{rec.semester ?? '—'}</td>
                        <td className="px-6 py-3 text-slate-600">{rec.attended} / {rec.totalClasses}</td>
                        <td className={`px-6 py-3 font-semibold ${rec.marksObtained < 50 ? 'text-red-600' : 'text-slate-700'}`}>
                          {rec.marksObtained} / {rec.totalMarks}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </ScrollableTableContainer>
            </div>
          </section>
        )}

        {/* Contact & Parent info */}
        <section>
          <h3 className="text-base font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <User className="size-4" /> Contact & Parent Information
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-3">
              <Mail className="size-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Student Email</p>
                <p className="text-sm font-medium text-slate-900 break-all">{student.email}</p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-3">
              <Phone className="size-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Student Phone</p>
                <p className="text-sm font-medium text-slate-900">{student.phone}</p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-3">
              <Phone className="size-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Parent Phone</p>
                <p className="text-sm font-medium text-slate-900">{student.parentPhone}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Fee Overview */}
        <section>
          <h3 className="text-base font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <IndianRupee className="size-4" /> Fee Details
          </h3>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 bg-slate-50 border-b border-slate-200 grid md:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-slate-500 mb-1">Fee Status</p>
                <FeesStatusBadge status={student.feesStatus} />
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Total Fees</p>
                <p className="text-xl font-bold text-slate-900">₹{totalFees.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Amount Paid</p>
                <p className="text-xl font-bold text-green-600">₹{totalPaid.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Amount Due</p>
                <p className="text-xl font-bold text-red-600">₹{amountDue.toLocaleString('en-IN')}</p>
              </div>
            </div>

            {student.paymentHistory.length > 0 && (
              <div className="p-6">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Payment History</h4>
                <ScrollableTableContainer maxHeight="250px">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                      <tr>
                        <th className="px-4 py-2 text-left font-medium text-slate-600">Date</th>
                        <th className="px-4 py-2 text-left font-medium text-slate-600">Amount</th>
                        <th className="px-4 py-2 text-left font-medium text-slate-600">Mode</th>
                        <th className="px-4 py-2 text-left font-medium text-slate-600">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {student.paymentHistory.map((p, idx) => (
                        <motion.tr
                          key={p.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: idx * 0.02 }}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-4 py-3">{new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                          <td className="px-4 py-3 font-medium">₹{p.amount.toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3">{p.mode}</td>
                          <td className="px-4 py-3">
                            <span className="text-green-600 flex items-center gap-1 text-xs font-medium">
                              <CheckCircle className="size-3" /> Paid
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </ScrollableTableContainer>
              </div>
            )}
          </div>
        </section>

      </main>
    </div>
  );
}
