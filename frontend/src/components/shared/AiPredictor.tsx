import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Brain,
  Sparkles,
  Zap,
  TrendingUp,
  Activity,
  Gauge,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { cn } from '../ui/utils';

const SUBJECTS = [
  { id: 'ds', label: 'Data Structures' },
  { id: 'dbms', label: 'DBMS' },
  { id: 'os', label: 'Operating Systems' },
  { id: 'math', label: 'Mathematics' },
] as const;

type StudyConsistency = 'low' | 'medium' | 'high';
type RiskLevel = 'low' | 'medium' | 'high';

export interface PredictionResult {
  predictedGrade: string;
  riskLevel: RiskLevel;
  riskLabel: string;
  attendanceRisk: string;
  academicStability: string;
  suggestion: string;
  compositeScore: number;
  aiConfidence: number;
  attendancePct: number;
  midtermPct: number;
  assignmentPct: number;
  labPct: number;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

const SUBJECT_DIFFICULTY_BIAS: Record<string, number> = {
  ds: -0.8,
  dbms: -0.4,
  os: -1.1,
  math: -1.4,
};

/** Frontend demo heuristic: weighted blend of attendance, assessments, labs, participation, consistency. */
export function runGradeSimulation(input: {
  subjectId: string;
  attendanceClasses: number;
  midtermMarks: number;
  assignmentPerformance: number;
  labSessions: number;
  eventParticipation: boolean;
  studyConsistency: StudyConsistency;
}): PredictionResult {
  const attendancePct = (input.attendanceClasses / 40) * 100;
  const midtermPct = (input.midtermMarks / 30) * 100;
  const assignmentPct = input.assignmentPerformance;
  const labPct = (input.labSessions / 20) * 100;

  const consistencyFactor =
    input.studyConsistency === 'high' ? 1.08 : input.studyConsistency === 'medium' ? 1 : 0.92;
  const participationBoost = input.eventParticipation ? 4 : 0;

  const weighted =
    attendancePct * 0.26 +
    midtermPct * 0.3 +
    assignmentPct * 0.22 +
    labPct * 0.17 +
    participationBoost;

  const subjectAdjust = SUBJECT_DIFFICULTY_BIAS[input.subjectId] ?? 0;
  const compositeScore = clamp(weighted * consistencyFactor + subjectAdjust, 0, 100);

  let predictedGrade: string;
  if (compositeScore >= 92) predictedGrade = 'A+';
  else if (compositeScore >= 86) predictedGrade = 'A';
  else if (compositeScore >= 80) predictedGrade = 'B+';
  else if (compositeScore >= 74) predictedGrade = 'B';
  else if (compositeScore >= 68) predictedGrade = 'C+';
  else if (compositeScore >= 60) predictedGrade = 'C';
  else if (compositeScore >= 52) predictedGrade = 'D';
  else predictedGrade = 'F';

  let riskLevel: RiskLevel;
  if (attendancePct < 62 || compositeScore < 50 || midtermPct < 45) riskLevel = 'high';
  else if (attendancePct < 76 || compositeScore < 68 || midtermPct < 55) riskLevel = 'medium';
  else riskLevel = 'low';

  const attendanceRisk =
    attendancePct < 65 ? 'High — chronic absence pattern' : attendancePct < 80 ? 'Elevated — monitor closely' : 'Low — within safe band';

  const academicStability =
    compositeScore >= 78 && attendancePct >= 82
      ? 'Stable trajectory'
      : compositeScore >= 62
        ? 'Moderate volatility'
        : 'Unstable — intervention advised';

  const parts: string[] = [];
  if (attendancePct < 75) parts.push('Increase lecture attendance to lift the composite forecast.');
  if (midtermPct < 60) parts.push('Prioritize midterm remediation and concept mastery.');
  if (assignmentPct < 65) parts.push('Improve assignment submission quality and consistency.');
  if (labPct < 70) parts.push('Raise lab attendance and practical engagement.');
  if (!input.eventParticipation) parts.push('Encourage co-curricular participation for holistic engagement.');
  if (input.studyConsistency === 'low') parts.push('Build a steady study routine — consistency strongly affects projected outcomes.');
  if (parts.length === 0) {
    parts.push('Maintain current habits; continue monitoring for any attendance dips before exams.');
  }

  const aiConfidence = clamp(0.72 + compositeScore / 500 + (input.eventParticipation ? 0.04 : 0), 0.68, 0.96);

  const riskLabel =
    riskLevel === 'high' ? 'High Risk' : riskLevel === 'medium' ? 'Medium Risk' : 'Low Risk';

  return {
    predictedGrade,
    riskLevel,
    riskLabel,
    attendanceRisk,
    academicStability,
    suggestion: parts.slice(0, 3).join(' '),
    compositeScore,
    aiConfidence,
    attendancePct,
    midtermPct,
    assignmentPct,
    labPct,
  };
}

function riskColors(level: RiskLevel) {
  switch (level) {
    case 'high':
      return {
        bar: 'bg-red-500',
        text: 'text-red-700',
        badge: 'bg-red-500/15 text-red-700 border-red-500/30',
        ring: 'stroke-red-500',
        fill: '#ef4444',
      };
    case 'medium':
      return {
        bar: 'bg-amber-400',
        text: 'text-amber-800',
        badge: 'bg-amber-500/15 text-amber-800 border-amber-500/35',
        ring: 'stroke-amber-500',
        fill: '#f59e0b',
      };
    default:
      return {
        bar: 'bg-emerald-500',
        text: 'text-emerald-700',
        badge: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
        ring: 'stroke-emerald-500',
        fill: '#10b981',
      };
  }
}

function ScoreRing({ value, label, colorClass }: { value: number; label: string; colorClass: string }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  const pct = clamp(value, 0, 100) / 100;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="92" height="92" viewBox="0 0 92 92" className="drop-shadow-sm">
        <circle cx="46" cy="46" r={r} fill="none" className="stroke-slate-200" strokeWidth="8" />
        <motion.circle
          cx="46"
          cy="46"
          r={r}
          fill="none"
          className={colorClass}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ transform: 'rotate(-90deg)', transformOrigin: '46px 46px' }}
        />
        <text x="46" y="50" textAnchor="middle" className="fill-slate-800 text-sm font-bold">
          {Math.round(value)}%
        </text>
      </svg>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</span>
    </div>
  );
}

export function AiPredictor() {
  const [subject, setSubject] = useState<string>('ds');
  const [attendanceClasses, setAttendanceClasses] = useState(30);
  const [midtermMarks, setMidtermMarks] = useState(20);
  const [assignmentPerformance, setAssignmentPerformance] = useState(67);
  const [labSessions, setLabSessions] = useState(14);
  const [eventParticipation, setEventParticipation] = useState(false);
  const [studyConsistency, setStudyConsistency] = useState<StudyConsistency>('medium');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const attendancePct = Math.round((attendanceClasses / 40) * 100);
  const midtermPct = Math.round((midtermMarks / 30) * 100);
  const labPct = Math.round((labSessions / 20) * 100);

  const trendData = useMemo(() => {
    const base = result?.compositeScore ?? 63;
    const weeks = ['W1', 'W2', 'W3', 'W4', 'W5', 'Now'];
    const offsets = [14, 11, 8, 5, 2, 0];
    return weeks.map((m, i) => ({
      m,
      score: Math.round(clamp(base - offsets[i], 0, 100)),
    }));
  }, [result]);

  const riskProbabilities = useMemo(() => {
    if (!result) return { low: 33, medium: 34, high: 33 };
    if (result.riskLevel === 'high') return { low: 12, medium: 28, high: 60 };
    if (result.riskLevel === 'medium') return { low: 25, medium: 52, high: 23 };
    return { low: 62, medium: 28, high: 10 };
  }, [result]);

  const handlePredict = () => {
    setLoading(true);
    setResult(null);
    window.setTimeout(() => {
      const next = runGradeSimulation({
        subjectId: subject,
        attendanceClasses,
        midtermMarks,
        assignmentPerformance,
        labSessions,
        eventParticipation,
        studyConsistency,
      });
      setResult(next);
      setLoading(false);
    }, 900);
  };

  const rc = result ? riskColors(result.riskLevel) : riskColors('medium');
  const RiskIcon = result?.riskLevel === 'low' ? CheckCircle : AlertTriangle;

  return (
    <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 px-1 sm:px-0 pb-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-indigo-500/20 shadow-xl shadow-indigo-500/10"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-900" />
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-purple-500/25 blur-3xl" />
        <div className="absolute -left-16 bottom-0 size-56 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center gap-6 p-6 sm:p-8 lg:p-10">
          <div className="flex-1 space-y-4">
            <Badge className="w-fit border border-white/20 bg-white/10 text-[10px] sm:text-xs font-bold tracking-[0.2em] text-indigo-100 uppercase backdrop-blur-sm">
              <Sparkles className="size-3.5 mr-1.5 text-violet-300" />
              AI ENGINE ACTIVE
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              AI Academic Grade &amp; Risk Predictor
            </h2>
            <p className="text-sm sm:text-base text-indigo-100/90 max-w-2xl leading-relaxed">
              The model predicts grades and academic risk using attendance, midterm performance, assignments, lab
              engagement, and participation signals — designed for early intervention and counselling workflows.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {['Performance forecast', 'Risk stratification', 'Intervention hints'].map((t) => (
                <span
                  key={t}
                  className="text-[11px] font-semibold px-3 py-1 rounded-full bg-white/10 text-indigo-50 border border-white/10"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="flex-shrink-0 flex justify-center lg:justify-end"
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-violet-500/40 to-indigo-500/40 blur-2xl" />
              <div className="relative rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-8 backdrop-blur-md">
                <Brain className="size-20 sm:size-28 text-white/95 drop-shadow-lg" strokeWidth={1.25} />
                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-violet-200">
                  <Activity className="size-3.5" />
                  Neural heuristic
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Inputs */}
        <div className="xl:col-span-7 space-y-6">
          <Card className="border-slate-200/80 shadow-md shadow-slate-200/40 bg-white/95 backdrop-blur-sm overflow-hidden">
            <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-slate-50/80 to-white pb-4">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                <Gauge className="size-5 text-violet-600" />
                Input performance parameters
              </CardTitle>
              <p className="text-xs text-slate-500 font-medium">Adjust sliders — values update live for each cohort signal.</p>
            </CardHeader>
            <CardContent className="pt-6 space-y-7">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Target subject</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger className="h-11 rounded-xl border-slate-200 bg-slate-50/50 focus:ring-violet-500/30">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm font-semibold text-slate-800">
                  <span>Lecture attendance</span>
                  <span className="font-mono text-violet-700 bg-violet-50 px-2 py-0.5 rounded-lg text-xs sm:text-sm">
                    {attendanceClasses} / 40 ({attendancePct}%)
                  </span>
                </div>
                <Slider
                  value={[attendanceClasses]}
                  onValueChange={(v) => setAttendanceClasses(v[0])}
                  min={0}
                  max={40}
                  step={1}
                  className="py-1 [&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-track]]:bg-slate-200 [&_[data-slot=slider-range]]:bg-gradient-to-r [&_[data-slot=slider-range]]:from-indigo-600 [&_[data-slot=slider-range]]:to-violet-600"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm font-semibold text-slate-800">
                  <span>Midterm marks</span>
                  <span className="font-mono text-violet-700 bg-violet-50 px-2 py-0.5 rounded-lg text-xs sm:text-sm">
                    {midtermMarks} / 30 ({midtermPct}%)
                  </span>
                </div>
                <Slider
                  value={[midtermMarks]}
                  onValueChange={(v) => setMidtermMarks(v[0])}
                  min={0}
                  max={30}
                  step={1}
                  className="py-1 [&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-track]]:bg-slate-200 [&_[data-slot=slider-range]]:bg-gradient-to-r [&_[data-slot=slider-range]]:from-indigo-600 [&_[data-slot=slider-range]]:to-violet-600"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm font-semibold text-slate-800">
                  <span>Assignment performance</span>
                  <span className="font-mono text-violet-700 bg-violet-50 px-2 py-0.5 rounded-lg text-xs sm:text-sm">
                    {assignmentPerformance}%
                  </span>
                </div>
                <Slider
                  value={[assignmentPerformance]}
                  onValueChange={(v) => setAssignmentPerformance(v[0])}
                  min={0}
                  max={100}
                  step={1}
                  className="py-1 [&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-track]]:bg-slate-200 [&_[data-slot=slider-range]]:bg-gradient-to-r [&_[data-slot=slider-range]]:from-indigo-600 [&_[data-slot=slider-range]]:to-violet-600"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm font-semibold text-slate-800">
                  <span>Lab attendance</span>
                  <span className="font-mono text-violet-700 bg-violet-50 px-2 py-0.5 rounded-lg text-xs sm:text-sm">
                    {labSessions} / 20 ({labPct}%)
                  </span>
                </div>
                <Slider
                  value={[labSessions]}
                  onValueChange={(v) => setLabSessions(v[0])}
                  min={0}
                  max={20}
                  step={1}
                  className="py-1 [&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-track]]:bg-slate-200 [&_[data-slot=slider-range]]:bg-gradient-to-r [&_[data-slot=slider-range]]:from-indigo-600 [&_[data-slot=slider-range]]:to-violet-600"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                <div className="space-y-1">
                  <Label className="text-sm font-semibold text-slate-800">Event participation</Label>
                  <p className="text-xs text-slate-500">Workshops, seminars, hackathons — boosts engagement score.</p>
                </div>
                <Switch checked={eventParticipation} onCheckedChange={setEventParticipation} className="data-[state=checked]:bg-violet-600" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Study consistency level</Label>
                <Select value={studyConsistency} onValueChange={(v) => setStudyConsistency(v as StudyConsistency)}>
                  <SelectTrigger className="h-11 rounded-xl border-slate-200 bg-slate-50/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low — irregular cadence</SelectItem>
                    <SelectItem value="medium">Medium — mostly steady</SelectItem>
                    <SelectItem value="high">High — disciplined routine</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <motion.button
                type="button"
                onClick={handlePredict}
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
                className={cn(
                  'w-full py-4 rounded-2xl font-bold text-white text-base flex items-center justify-center gap-2.5 shadow-lg transition-shadow',
                  'bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:shadow-violet-500/40 hover:shadow-xl',
                  'disabled:opacity-70 disabled:cursor-not-allowed',
                )}
              >
                {loading ? (
                  <>
                    <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                      <Zap className="size-5" />
                    </motion.span>
                    Running inference…
                  </>
                ) : (
                  <>
                    <Brain className="size-5" />
                    Predict Grade &amp; Academic Risk
                  </>
                )}
              </motion.button>
            </CardContent>
          </Card>

          {/* Visualization */}
          <Card className="border-slate-200/80 shadow-md bg-white/95">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2 text-slate-900">
                <TrendingUp className="size-4 text-indigo-600" />
                Model visualization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="h-48 sm:h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aiArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="m" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }}
                      formatter={(v: number) => [`${Math.round(v)}%`, 'Academic index']}
                    />
                    <Area type="monotone" dataKey="score" stroke="#6d28d9" strokeWidth={2} fill="url(#aiArea)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Risk probability meter</p>
                <div className="space-y-2">
                  {[
                    { key: 'low', label: 'Low risk', pct: riskProbabilities.low, color: 'bg-emerald-500' },
                    { key: 'medium', label: 'Medium risk', pct: riskProbabilities.medium, color: 'bg-amber-400' },
                    { key: 'high', label: 'High risk', pct: riskProbabilities.high, color: 'bg-red-500' },
                  ].map((row) => (
                    <div key={row.key} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-600">
                        <span>{row.label}</span>
                        <span>{row.pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                          className={cn('h-full rounded-full', row.color)}
                          initial={{ width: 0 }}
                          animate={{ width: `${row.pct}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {result && (
                <div className="flex flex-wrap justify-center gap-6 pt-2 border-t border-slate-100">
                  <ScoreRing value={Math.round(result.attendancePct)} label="Attendance" colorClass="stroke-indigo-500" />
                  <ScoreRing value={Math.round(result.midtermPct)} label="Midterm" colorClass="stroke-violet-600" />
                  <ScoreRing value={Math.round(result.compositeScore)} label="Composite" colorClass={cn(rc.ring)} />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Output panel */}
        <div className="xl:col-span-5 xl:sticky xl:top-24 space-y-4">
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                key="load"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-violet-200 bg-gradient-to-b from-violet-50/90 to-white p-8 flex flex-col items-center text-center gap-4 min-h-[320px] justify-center shadow-inner"
              >
                <Brain className="size-14 text-violet-600 animate-pulse" />
                <p className="font-bold text-slate-800">Calibrating academic forecast…</p>
                <p className="text-sm text-slate-500 max-w-xs">Synthesizing attendance, assessments, and behavioural signals.</p>
              </motion.div>
            )}

            {!loading && !result && (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-8 flex flex-col items-center text-center gap-4 min-h-[320px] justify-center"
              >
                <Brain className="size-16 text-slate-200" />
                <div>
                  <h4 className="font-bold text-slate-700">Awaiting Input Parameters</h4>
                  <p className="text-sm text-slate-500 mt-2 max-w-xs mx-auto">
                    Tune the parameters on the left, then run <span className="font-semibold text-violet-700">Predict Grade &amp; Academic Risk</span> to generate the live advisory panel.
                  </p>
                </div>
              </motion.div>
            )}

            {!loading && result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 overflow-hidden"
              >
                <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-4 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-100 mb-1">Prediction output</p>
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Sparkles className="size-5" />
                    AI advisory summary
                  </h3>
                </div>
                <div className="p-5 sm:p-6 space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-center">
                      <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Predicted grade</p>
                      <p className="text-3xl sm:text-4xl font-black bg-gradient-to-br from-indigo-600 to-violet-600 bg-clip-text text-transparent mt-1">
                        {result.predictedGrade}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-center flex flex-col justify-center">
                      <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Risk level</p>
                      <Badge className={cn('mt-2 justify-center py-1 text-xs font-bold border', rc.badge)}>
                        {result.riskLabel}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid gap-3">
                    <div className="rounded-xl border border-slate-100 p-3">
                      <p className="text-[10px] font-bold uppercase text-slate-400">Attendance risk</p>
                      <p className="text-sm font-semibold text-slate-800 mt-0.5">{result.attendanceRisk}</p>
                    </div>
                    <div className="rounded-xl border border-slate-100 p-3">
                      <p className="text-[10px] font-bold uppercase text-slate-400">Academic stability</p>
                      <p className="text-sm font-semibold text-slate-800 mt-0.5">{result.academicStability}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-500 uppercase">
                      <span>Model confidence</span>
                      <span className="text-violet-700">{Math.round(result.aiConfidence * 100)}%</span>
                    </div>
                    <Progress value={result.aiConfidence * 100} className="h-2 bg-slate-100 [&>div]:bg-gradient-to-r [&>div]:from-violet-500 [&>div]:to-indigo-500" />
                  </div>

                  <div
                    className={cn(
                      'rounded-xl border p-4 flex gap-3',
                      result.riskLevel === 'high' && 'bg-red-50/90 border-red-200/80',
                      result.riskLevel === 'medium' && 'bg-amber-50/90 border-amber-200/80',
                      result.riskLevel === 'low' && 'bg-emerald-50/90 border-emerald-200/80',
                    )}
                  >
                    <RiskIcon className={cn('size-6 shrink-0 mt-0.5', rc.text)} />
                    <div>
                      <p className={cn('text-xs font-bold uppercase tracking-wide', rc.text)}>Improvement suggestions</p>
                      <p className="text-sm text-slate-700 mt-1 leading-relaxed">{result.suggestion}</p>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 text-center leading-relaxed italic">
                    Demo heuristic only — aligns inputs to illustrative grades and risk tiers for counselling discussions.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
