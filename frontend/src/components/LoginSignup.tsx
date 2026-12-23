import React, { useState } from 'react';
import { Shield, ArrowLeft, Loader2, Users, BookOpen, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { apiFetch } from '../services/api';
import { useFormValidation } from '../hooks/useFormValidation';
import { loginSchema, signupSchema, LoginFormData, SignupFormData } from '../validators/validationSchemas';
import { ValidatedInput } from './ui/ValidatedInput';
import { PasswordStrengthMeter } from './ui/PasswordStrengthMeter';

type UserRole = 'mentor' | 'teacher' | 'student' | 'parent';

interface LoginSignupProps {
  onLogin: (user: { email: string; role: UserRole; name: string }, isSignup: boolean) => void;
}

const ROLE_OPTIONS = [
  { value: 'teacher' as const, label: 'Teacher',  icon: BookOpen,       desc: 'Manage students & courses' },
  { value: 'parent'  as const, label: 'Parent',   icon: Users,          desc: "Monitor your child's progress" },
];

export function LoginSignup({ onLogin }: LoginSignupProps) {
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'teacher' | 'parent'>('teacher');
  const [isMentor, setIsMentor] = useState(false);

  /* ── Login form ── */
  const loginForm = useFormValidation<LoginFormData>(loginSchema, {
    email: '',
    password: '',
  });

  /* ── Signup form ── */
  const signupForm = useFormValidation<SignupFormData>(signupSchema, {
    name: '',
    email: '',
    password: '',
    role: 'teacher',
    isMentor: false,
  });

  const watchedPassword = signupForm.watch('password') ?? '';

  /* ── Submit handlers ── */
  const handleLogin = loginForm.handleSubmit(async (data) => {
    setIsLoading(true);
    try {
      const res = await apiFetch<any>('/auth/login', {
        method: 'POST',
        body: { email: data.email, password: data.password },
        requireAuth: false,
      });
      localStorage.setItem('risk_tracker_token', res.token);
      const profileRes = await apiFetch<any>('/profile/me', { method: 'GET', requireAuth: true });
      toast.success(`Welcome back, ${profileRes.user.name}!`);
      onLogin(profileRes.user, false);
    } catch (err: any) {
      toast.error(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  });

  const handleSignup = signupForm.handleSubmit(async (data) => {
    setIsLoading(true);
    try {
      const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
        role: selectedRole,
        isMentor: selectedRole === 'teacher' ? isMentor : false,
      };
      const res = await apiFetch<any>('/auth/signup', { method: 'POST', body: payload, requireAuth: false });
      localStorage.setItem('risk_tracker_token', res.token);
      const profileRes = await apiFetch<any>('/profile/me', { method: 'GET', requireAuth: true });
      toast.success('Account created successfully! Complete your profile.');
      onLogin(profileRes.user, true);
      navigate(`/signup/${profileRes.user.role}-details`);
    } catch (err: any) {
      toast.error(err.message || 'Sign up failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  });

  const switchMode = () => {
    setIsSignup((p) => !p);
    loginForm.reset();
    signupForm.reset();
  };

  /* ── UI ── */
  return (
    <div className="min-h-screen flex overflow-hidden" style={{ fontFamily: 'Inter, sans-serif' }}>

      {/* ── Left Brand Panel ─────────────────────────────── */}
      <div
        className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #0f172a 0%, #1e1b4b 60%, #0f172a 100%)' }}
      >
        <div className="absolute top-[-80px] left-[-80px] w-[400px] h-[400px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
        <div className="absolute bottom-[-60px] right-[-60px] w-[300px] h-[300px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-xl">
              <Shield className="size-6 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-lg tracking-tight">RiskTrack</p>
              <p className="text-slate-400 text-xs">Academic Intelligence Platform</p>
            </div>
          </div>

          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Predict risks.<br />
            <span className="bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
              Act early.
            </span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-xs">
            AI-powered student risk detection for educators, mentors, and institutions.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: Sparkles,      text: 'AI-based early risk prediction' },
              { icon: BookOpen,      text: 'Real-time student performance tracking' },
              { icon: Users,         text: 'Parent & mentor collaboration tools' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-white/10">
                  <Icon className="size-4 text-indigo-300" />
                </div>
                <span className="text-slate-300 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-slate-500 text-xs italic">
            "Prevention is always better than intervention."
          </p>
        </div>
      </div>

      {/* ── Right Form Panel ─────────────────────────────── */}
      <div className="flex-1 flex flex-col bg-slate-50">
        <div className="p-4 lg:hidden">
          <button onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm transition-colors">
            <ArrowLeft className="size-4" />
            Back to home
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">

            <button onClick={() => navigate('/')}
              className="hidden lg:flex items-center gap-2 text-slate-400 hover:text-slate-700 text-sm mb-8 transition-colors">
              <ArrowLeft className="size-4" />
              Back to home
            </button>

            <motion.div
              key={isSignup ? 'signup' : 'login'}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/40 p-8"
            >
              <div className="mb-7">
                <div className="flex items-center gap-2 mb-1">
                  <div className="p-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 lg:hidden">
                    <Shield className="size-4 text-white" />
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {isSignup ? 'Create your account' : 'Welcome back'}
                  </h2>
                </div>
                <p className="text-sm text-slate-400 mt-1">
                  {isSignup ? 'Set up your profile to get started' : 'Sign in to your RiskTrack account'}
                </p>
              </div>

              {/* ── LOGIN FORM ── */}
              {!isSignup && (
                <form onSubmit={handleLogin} className="space-y-4" noValidate>
                  <ValidatedInput
                    label="Email Address"
                    type="email"
                    placeholder="you@institution.edu"
                    error={loginForm.formState.errors.email?.message}
                    isValid={loginForm.fieldState('email').isValid}
                    isTouched={loginForm.fieldState('email').isTouched}
                    {...loginForm.register('email')}
                  />

                  <div>
                    <ValidatedInput
                      label="Password"
                      type="password"
                      placeholder="Enter your password"
                      showToggle
                      error={loginForm.formState.errors.password?.message}
                      isValid={loginForm.fieldState('password').isValid}
                      isTouched={loginForm.fieldState('password').isTouched}
                      {...loginForm.register('password')}
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl font-semibold text-sm hover:from-indigo-700 hover:to-blue-700 transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? <><Loader2 className="size-4 animate-spin" /> Signing in...</> : 'Sign In'}
                  </motion.button>
                </form>
              )}

              {/* ── SIGNUP FORM ── */}
              {isSignup && (
                <form onSubmit={handleSignup} className="space-y-4" noValidate>
                  <ValidatedInput
                    label="Full Name"
                    type="text"
                    placeholder="e.g. Jane Smith"
                    error={signupForm.formState.errors.name?.message}
                    isValid={signupForm.fieldState('name').isValid}
                    isTouched={signupForm.fieldState('name').isTouched}
                    hint="Minimum 3 characters, letters only"
                    {...signupForm.register('name')}
                  />

                  <ValidatedInput
                    label="Email Address"
                    type="email"
                    placeholder="you@institution.edu"
                    error={signupForm.formState.errors.email?.message}
                    isValid={signupForm.fieldState('email').isValid}
                    isTouched={signupForm.fieldState('email').isTouched}
                    {...signupForm.register('email')}
                  />

                  <div>
                    <ValidatedInput
                      label="Password"
                      type="password"
                      placeholder="Min. 8 characters"
                      showToggle
                      error={signupForm.formState.errors.password?.message}
                      isValid={signupForm.fieldState('password').isValid}
                      isTouched={signupForm.fieldState('password').isTouched}
                      {...signupForm.register('password')}
                    />
                    <PasswordStrengthMeter password={watchedPassword} />
                  </div>

                  {/* Role selector */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Your Role
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {ROLE_OPTIONS.map(({ value, label, icon: Icon }) => {
                        const isSelected = selectedRole === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => {
                              setSelectedRole(value);
                              signupForm.setValue('role', value);
                              if (value !== 'teacher') setIsMentor(false);
                            }}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              isSelected
                                ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/20'
                                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <Icon className={`size-4 mb-1.5 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
                            <p className={`text-xs font-bold ${isSelected ? 'text-indigo-700' : 'text-slate-700'}`}>{label}</p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Mentor checkbox for teacher */}
                    {selectedRole === 'teacher' && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-3 flex items-center gap-2.5 p-3 bg-blue-50 rounded-xl border border-blue-100"
                      >
                        <input
                          type="checkbox"
                          id="isMentor"
                          checked={isMentor}
                          onChange={(e) => setIsMentor(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label htmlFor="isMentor" className="text-xs text-slate-700 font-medium cursor-pointer">
                           Also as Mentor. 
                        </label>
                      </motion.div>
                    )}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl font-semibold text-sm hover:from-indigo-700 hover:to-blue-700 transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? <><Loader2 className="size-4 animate-spin" /> Creating account...</> : 'Create Account'}
                  </motion.button>
                </form>
              )}

              {/* Switch mode */}
              <p className="mt-6 text-center text-sm text-slate-400">
                {isSignup ? 'Already have an account? ' : "Don't have an account? "}
                <button
                  onClick={switchMode}
                  className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {isSignup ? 'Sign in' : 'Create one'}
                </button>
              </p>
            </motion.div>

            <p className="mt-6 text-center text-xs text-slate-400">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}