import React from 'react';
import { BookOpen, TrendingUp, Users, Shield, ArrowRight, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Shield className="size-8 text-slate-900" />
              <span className="text-xl font-bold text-slate-900">Risk Tracker</span>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Login / Signup
            </button>
          </div>
        </div>
      </header>

      {/* Hero Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">
            AI-Based Student Risk Prediction & Counselling System
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 mb-8 leading-relaxed">
            Identify at-risk students early using attendance, academic performance, lab records, and engagement data. Enable timely counselling and intervention to reduce dropouts and improve student success.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              Get Started
              <ArrowRight className="size-5" />
            </button>
            <button
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-3 border-2 border-slate-900 text-slate-900 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-8 sm:mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="bg-white p-6 rounded-lg border border-slate-200">
              <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4">
                <span className="text-white font-bold text-xl">1</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Collect Data</h3>
              <p className="text-slate-600">
                Gather student attendance, marks, lab records, and engagement data from teachers.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg border border-slate-200">
              <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4">
                <span className="text-white font-bold text-xl">2</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">AI Analysis</h3>
              <p className="text-slate-600">
                AI analyzes patterns and identifies students who may be at risk of poor performance.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg border border-slate-200">
              <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4">
                <span className="text-white font-bold text-xl">3</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Risk Classification</h3>
              <p className="text-slate-600">
                Students are categorized as High, Medium, or Low risk based on AI predictions.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg border border-slate-200">
              <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4">
                <span className="text-white font-bold text-xl">4</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Early Action</h3>
              <p className="text-slate-600">
                Mentors provide timely counselling and support to help students succeed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Overview */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-4">
            Roles in the System
          </h2>
          <p className="text-center text-slate-600 mb-8 sm:mb-12 max-w-2xl mx-auto">
            Each user has a dedicated dashboard tailored to their role in the student support system.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mentor Card - Highlighted */}
            <div className="bg-slate-900 text-white p-8 rounded-lg border-4 border-slate-900 relative">
              <div className="absolute top-4 right-4 bg-yellow-400 text-slate-900 px-3 py-1 rounded-full text-sm font-semibold">
                Primary Role
              </div>
              <Users className="size-12 mb-4" />
              <h3 className="text-2xl font-bold mb-3">Mentor</h3>
              <p className="text-slate-200 mb-4">
                The decision-maker and counsellor. Upload student data, analyze risk levels, schedule counselling sessions, and send notifications to students and parents.
              </p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-200">Upload and manage all student data</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-200">View AI-powered risk analysis</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-200">Schedule events and counselling</span>
                </li>
              </ul>
            </div>

            {/* Teacher */}
            <div className="bg-white p-8 rounded-lg border-2 border-slate-200">
              <BookOpen className="size-12 text-slate-900 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Teacher</h3>
              <p className="text-slate-600 mb-4">
                Academic input provider. Upload attendance, manage study materials, and view student performance to support academic improvement.
              </p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">Upload student attendance</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">Manage study materials</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">View student doubts and queries</span>
                </li>
              </ul>
            </div>

            {/* Student */}
            <div className="bg-white p-8 rounded-lg border-2 border-slate-200">
              <TrendingUp className="size-12 text-slate-900 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Student</h3>
              <p className="text-slate-600 mb-4">
                Self-tracking and awareness. View personal attendance, marks, lab records, and receive guidance from mentors and teachers.
              </p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">Track attendance and marks</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">View personal risk status</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">Receive mentor notifications</span>
                </li>
              </ul>
            </div>

            {/* Parent */}
            <div className="bg-white p-8 rounded-lg border-2 border-slate-200">
              <Shield className="size-12 text-slate-900 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Parent</h3>
              <p className="text-slate-600 mb-4">
                Monitoring and support. View child's academic progress, attendance, and risk status to provide necessary support at home.
              </p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">Monitor child's performance</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">View attendance and marks</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="size-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">Receive alerts from mentors</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Impact & Benefits */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-8 sm:mb-12">
            Impact & Benefits
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="size-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Reduced Dropouts</h3>
              <p className="text-slate-600">
                Early intervention helps students stay on track and complete their education successfully.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="size-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Better Communication</h3>
              <p className="text-slate-600">
                Seamless connection between mentors, teachers, students, and parents for coordinated support.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="size-8 text-purple-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Improved Performance</h3>
              <p className="text-slate-600">
                Data-driven insights enable targeted support to improve student academic outcomes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Shield className="size-6" />
              <span className="font-bold">Risk Tracker</span>
            </div>
            <div className="text-slate-400 text-center md:text-right">
              <p>AI-Based Student Risk Prediction & Counselling System</p>
              <p className="text-sm mt-1">Built for Smart India Hackathon</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
