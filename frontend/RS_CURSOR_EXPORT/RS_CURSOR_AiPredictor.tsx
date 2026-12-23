/**
 * RS_CURSOR — AI Academic Grade & Risk Predictor (full component)
 * Save a as: src/components/shared/AiPredictor.tsx (adjust import paths if your folders differ)
 */
import React, { useId, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Brain, Sparkles, SlidersHorizontal, Cpu, Lightbulb, ChartLine } from 'lucide-react';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { cn } from '../ui/utils';

/** Subject list aligned with `ai_grade_risk_predictor_dashboard.html` (informational — scoring follows HTML heuristic). */
const SUBJECTS = [
  { id: 'dsa', label: 'Data Structures & Algorithms' },
  { id: 'dbms', label: 'Database Management Systems' },
  { id: 'os', label: 'Operating Systems' },
  { id: 'math', label: 'Mathematics IV' },
  { id: 'cn', label: 'Computer Networks' },
  { id: 'se', label: 'Software Engineering' },
] as const;

export type StudyLevel = 'VeryLow' | 'Low' | 'Medium' | 'High' | 'VeryHigh';
type RiskLevel = 'low' | 'medium' | 'high';

const STUDY_POINTS: Record<StudyLevel, number> = {
  VeryLow: 0,
  Low: 5,
  Medium: 12,
  High: 20,
  VeryHigh: 25,
};

const STUDY_BUTTONS: { key: StudyLevel; label: string }[] = [
  { key: 'VeryLow', label: 'Very Low' },
  { key: 'Low', label: 'Low' },
  { key: 'Medium', label: 'Medium' },
  { key: 'High', label: 'High' },
  { key: 'VeryHigh', label: 'Very High' },
];

export interface PredictionResult {
  predictedGrade: string;
  gpaEquivalent: string;
  riskLevel: RiskLevel;
  riskLabel: string;
  attendanceRisk: string;
  academicStability: string;
  suggestion: string;
  modelScore: number;
  aiConfidencePct: number;
  passProbabilityPct: number;
  attendancePct: number;
  midtermPct: number;
  assignmentPct: number;
  labPct: number;
  overallPct: number;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/**
 * Port of `computePrediction()` from `ai_grade_risk_predictor_dashboard.html`
 * (weighted score + banded grade / GPA / risk / copy).
 */
export function computeAiPrediction(input: {
  attendanceClasses: number;
  midtermMarks: number;
  assignmentPerformance: number;
  labPercent: number;
  eventParticipation: boolean;
  studyLevel: StudyLevel;
}): PredictionResult {
  const att = Math.round((input.attendanceClasses / 40) * 100);
  const exam = Math.round((input.midtermMarks / 30) * 100);
  const asgn = input.assignmentPerformance;
  const lab = input.labPercent;
  const eventPts = input.eventParticipation ? 10 : 0;
  const studyPts = STUDY_POINTS[input.studyLevel] ?? 12;
  const score = att * 0.25 + exam * 0.3 + asgn * 0.2 + lab * 0.1 + eventPts + studyPts;

  let predictedGrade: string;
  let gpaEquivalent: string;
  let riskLabel: string;
  let riskLevel: RiskLevel;
  let attendanceRisk: string;
  let academicStability: string;
  let suggestion: string;
  let aiConfidencePct: number;
  let passProbabilityPct: number;

  if (score >= 88) {
    predictedGrade = 'A+';
    gpaEquivalent = '4.00';
    riskLabel = 'Low Risk';
    riskLevel = 'low';
    attendanceRisk = 'Good';
    academicStability = 'Very Stable';
    suggestion =
      'Excellent performance! Maintain your consistency and consider mentoring peers. Explore advanced topics for deeper understanding.';
    aiConfidencePct = 96;
    passProbabilityPct = 99;
  } else if (score >= 80) {
    predictedGrade = 'A';
    gpaEquivalent = '3.70';
    riskLabel = 'Low Risk';
    riskLevel = 'low';
    attendanceRisk = 'Good';
    academicStability = 'Stable';
    suggestion =
      'Great work! Keep up your study consistency. Participating in hackathons or research projects would further strengthen your profile.';
    aiConfidencePct = 93;
    passProbabilityPct = 97;
  } else if (score >= 72) {
    predictedGrade = 'B+';
    gpaEquivalent = '3.30';
    riskLabel = 'Low Risk';
    riskLevel = 'low';
    attendanceRisk = 'Adequate';
    academicStability = 'Stable';
    suggestion =
      'Good progress! Minor improvements in assignment regularity and exam preparation will push you to an A grade.';
    aiConfidencePct = 90;
    passProbabilityPct = 92;
  } else if (score >= 63) {
    predictedGrade = 'B';
    gpaEquivalent = '3.00';
    riskLabel = 'Medium Risk';
    riskLevel = 'medium';
    attendanceRisk = 'Moderate';
    academicStability = 'Moderate';
    suggestion =
      'Increase class attendance and improve assignment submission consistency. Focus on midterm preparation with regular revision sessions.';
    aiConfidencePct = 85;
    passProbabilityPct = 81;
  } else if (score >= 54) {
    predictedGrade = 'C+';
    gpaEquivalent = '2.30';
    riskLabel = 'Medium Risk';
    riskLevel = 'medium';
    attendanceRisk = 'Poor';
    academicStability = 'Unstable';
    suggestion =
      'Urgent: Attend all remaining classes and submit pending assignments. Schedule a meeting with your academic mentor to create an improvement plan.';
    aiConfidencePct = 80;
    passProbabilityPct = 65;
  } else if (score >= 44) {
    predictedGrade = 'C';
    gpaEquivalent = '2.00';
    riskLabel = 'High Risk';
    riskLevel = 'high';
    attendanceRisk = 'Critical';
    academicStability = 'At Risk';
    suggestion =
      'Critical intervention required. Attend counselling sessions, catch up on all missed work, and form study groups immediately. Faculty support is recommended.';
    aiConfidencePct = 75;
    passProbabilityPct = 48;
  } else {
    predictedGrade = 'D/F';
    gpaEquivalent = '<1.50';
    riskLabel = 'High Risk';
    riskLevel = 'high';
    attendanceRisk = 'Critical';
    academicStability = 'Failing';
    suggestion =
      'Immediate academic intervention needed. Contact your faculty advisor today. Consider repeating the course if improvement is not possible this semester.';
    aiConfidencePct = 70;
    passProbabilityPct = 20;
  }

  const overallPct = Math.round((att + exam + asgn) / 3);

  return {
    predictedGrade,
    gpaEquivalent,
    riskLevel,
    riskLabel,
    attendanceRisk,
    academicStability,
    suggestion,
    modelScore: score,
    aiConfidencePct,
    passProbabilityPct,
    attendancePct: att,
    midtermPct: exam,
    assignmentPct: asgn,
    labPct: lab,
    overallPct,
  };
}

function riskBadgeClass(level: RiskLevel) {
  switch (level) {
    case 'high':
      return 'bg-[rgba(239,68,68,0.15)] border border-[rgba(239,68,68,0.3)] text-[#f87171]';
    case 'medium':
      return 'bg-[rgba(251,191,36,0.15)] border border-[rgba(251,191,36,0.3)] text-[#fbbf24]';
    default:
      return 'bg-[rgba(34,197,94,0.15)] border border-[rgba(34,197,94,0.3)] text-[#4ade80]';
  }
}

function riskDotClass(level: RiskLevel) {
  switch (level) {
    case 'high':
      return 'bg-[#ef4444]';
    case 'medium':
      return 'bg-[#f59e0b]';
    default:
      return 'bg-[#22c55e]';
  }
}

function metricAttStabClass(level: RiskLevel, kind: 'att' | 'stab') {
  if (kind === 'stab') {
    if (level === 'high') return 'text-[#f87171]';
    if (level === 'medium') return 'text-[#fbbf24]';
    return 'text-[#00d4aa]';
  }
  if (level === 'high') return 'text-[#f87171]';
  if (level === 'medium') return 'text-[#fbbf24]';
  return 'text-[#4ade80]';
}

function metricPassClass(pass: number) {
  if (pass >= 80) return 'text-[#4ade80]';
  if (pass >= 50) return 'text-[#fbbf24]';
  return 'text-[#f87171]';
}

function GradientRing({
  pct,
  title,
  subtitle,
  gradientId,
  from,
  to,
}: {
  pct: number;
  title: string;
  subtitle: string;
  gradientId: string;
  from: string;
  to: string;
}) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const off = c * (1 - clamp(pct, 0, 100) / 100);
  return (
    <div className="text-center" role="listitem">
      <svg width={80} height={80} viewBox="0 0 80 80" className="mx-auto mb-1.5 block" aria-hidden>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          transform="rotate(-90 40 40)"
          className="transition-[stroke-dashoffset] duration-500"
        />
        <text
          x="40"
          y="44"
          textAnchor="middle"
          fill="#f0f4ff"
          fontSize="14"
          fontWeight="700"
          className="font-syne"
        >
          {Math.round(pct)}%
        </text>
      </svg>
      <div className="font-syne text-sm font-bold text-[#f0f4ff]">{title}</div>
      <div className="text-[11px] text-[#5a6a88]">{subtitle}</div>
    </div>
  );
}

function BrainOrbit() {
  return (
    <div className="relative mx-auto hidden size-[120px] flex-shrink-0 sm:block" aria-hidden>
      <motion.div
        className="absolute inset-[10px] rounded-full border border-[rgba(108,71,255,0.4)]"
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-[#00d4aa]" />
      </motion.div>
      <motion.div
        className="absolute inset-0 rounded-full border border-[rgba(30,111,255,0.25)]"
        animate={{ rotate: -360 }}
        transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute top-1/2 -left-1 size-2 -translate-y-1/2 rounded-full bg-[#8b6eff]" />
      </motion.div>
      <div className="absolute left-1/2 top-1/2 flex size-[70px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#6c47ff] to-[#1e6fff] shadow-[0_0_30px_rgba(108,71,255,0.5)]">
        <Brain className="size-8 text-white" strokeWidth={1.25} />
      </div>
    </div>
  );
}

function buildTrendData(att: number, exam: number, asgn: number) {
  const labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'];
  return labels.map((name, i) => {
    if (i === 5) {
      return { name, attendance: att, exam, assignments: asgn };
    }
    const t = i / 5;
    return {
      name,
      attendance: Math.round(clamp(att * (0.55 + 0.45 * t), 0, 100)),
      exam: Math.round(clamp(exam * (0.55 + 0.45 * t), 0, 100)),
      assignments: Math.round(clamp(asgn * (0.55 + 0.45 * t), 0, 100)),
    };
  });
}

export function AiPredictor() {
  const uid = useId().replace(/:/g, '');
  const [subject, setSubject] = useState<string>('dsa');
  const [attendanceClasses, setAttendanceClasses] = useState(30);
  const [midtermMarks, setMidtermMarks] = useState(20);
  const [assignmentPerformance, setAssignmentPerformance] = useState(70);
  const [labPercent, setLabPercent] = useState(80);
  const [eventParticipation, setEventParticipation] = useState(false);
  const [studyLevel, setStudyLevel] = useState<StudyLevel>('Medium');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const attendancePct = Math.round((attendanceClasses / 40) * 100);
  const midtermPct = Math.round((midtermMarks / 30) * 100);
  const overallRingPct = Math.round((attendancePct + midtermPct + assignmentPerformance) / 3);

  const chartData = useMemo(
    () => buildTrendData(attendancePct, midtermPct, assignmentPerformance),
    [attendancePct, midtermPct, assignmentPerformance],
  );

  const handlePredict = () => {
    setLoading(true);
    setResult(null);
    window.setTimeout(() => {
      setResult(
        computeAiPrediction({
          attendanceClasses,
          midtermMarks,
          assignmentPerformance,
          labPercent,
          eventParticipation,
          studyLevel,
        }),
      );
      setLoading(false);
    }, 1400);
  };

  const display = result;

  return (
    <div
      className={cn(
        'ai-grade-dashboard max-w-7xl mx-auto space-y-6 pb-10 px-1 sm:px-0',
        'rounded-2xl bg-[#0d1525] p-4 sm:p-6 -mx-1 sm:mx-0 border border-white/[0.07]',
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-[rgba(108,71,255,0.25)] bg-gradient-to-br from-[#0a0f2e] via-[#130d3a] to-[#0e1640] p-6 sm:p-8 lg:p-9"
      >
        <div
          className="pointer-events-none absolute -right-[60px] -top-[80px] size-[300px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(108,71,255,0.3) 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute bottom-[-60px] left-[30%] size-[200px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(30,111,255,0.2) 0%, transparent 70%)' }}
        />
        <div className="relative z-10 flex flex-col items-center gap-8 lg:flex-row">
          <div className="min-w-0 flex-1 space-y-4">
            <div
              className="inline-flex items-center gap-2 rounded-full border border-[rgba(108,71,255,0.4)] bg-[rgba(108,71,255,0.2)] px-3 py-1.5"
              role="status"
            >
              <span className="size-1.5 animate-pulse rounded-full bg-[#22c55e]" />
              <span className="font-syne text-[11px] font-semibold uppercase tracking-[0.12em] text-[#a98bff]">
                AI Engine Active
              </span>
            </div>
            <h1 className="font-syne text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-[28px]">
              AI Academic Grade
              <br />
              <span className="bg-gradient-to-r from-[#a98bff] to-[#4d8fff] bg-clip-text text-transparent">
                &amp; Risk Predictor
              </span>
            </h1>
            <p className="max-w-[520px] text-sm leading-relaxed text-[rgba(160,173,200,0.85)]">
              The intelligent model forecasts student grades and academic risk levels using attendance patterns,
              examination scores, assignment performance, and participation data — enabling early intervention.
            </p>
            <div className="flex flex-wrap gap-6 pt-2 sm:gap-8" role="list">
              {[
                { v: '2,400+', l: 'Students Analyzed' },
                { v: '94.2%', l: 'Prediction Accuracy' },
                { v: '340', l: 'Risks Flagged' },
              ].map((s) => (
                <div key={s.l} className="text-center" role="listitem">
                  <div className="font-syne text-xl font-bold sm:text-[22px] bg-gradient-to-r from-[#a98bff] to-[#00d4aa] bg-clip-text text-transparent">
                    {s.v}
                  </div>
                  <div className="text-[11px] text-[#5a6a88]">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
          <BrainOrbit />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_380px] xl:items-start">
        <Card className="border border-white/[0.07] bg-[#111827] text-[#f0f4ff] shadow-none">
          <CardHeader className="flex flex-row items-center gap-3 space-y-0 border-0 pb-2 pt-6">
            <div className="flex size-9 items-center justify-center rounded-lg bg-[rgba(108,71,255,0.2)]">
              <SlidersHorizontal className="size-4 text-[#a98bff]" />
            </div>
            <div>
              <CardTitle className="font-syne text-[15px] font-bold text-[#f0f4ff]">
                Input Performance Parameters
              </CardTitle>
              <p className="text-xs text-[#5a6a88]">Adjust inputs to generate AI prediction</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pb-6 pt-2">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-[#a0adc8]">Target Subject</Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger className="h-11 rounded-lg border border-white/[0.07] bg-white/[0.05] text-[13px] text-[#f0f4ff] focus:ring-[rgba(108,71,255,0.3)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border border-white/10 bg-[#111827] text-[#f0f4ff]">
                  {SUBJECTS.map((s) => (
                    <SelectItem key={s.id} value={s.id} className="focus:bg-white/10">
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <SliderRow
              label="Attendance"
              valueLabel={`${attendanceClasses} / 40 classes (${attendancePct}%)`}
              value={[attendanceClasses]}
              onValueChange={(v) => setAttendanceClasses(v[0])}
              max={40}
            />
            <SliderRow
              label="Midterm Marks"
              valueLabel={`${midtermMarks} / 30 marks (${midtermPct}%)`}
              value={[midtermMarks]}
              onValueChange={(v) => setMidtermMarks(v[0])}
              max={30}
            />
            <SliderRow
              label="Assignment Performance"
              valueLabel={`${assignmentPerformance}%`}
              value={[assignmentPerformance]}
              onValueChange={(v) => setAssignmentPerformance(v[0])}
              max={100}
            />
            <SliderRow
              label="Lab Attendance"
              valueLabel={`${labPercent}%`}
              value={[labPercent]}
              onValueChange={(v) => setLabPercent(v[0])}
              max={100}
            />

            <div className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.04] px-3 py-2.5">
              <span className="text-[13px] text-[#a0adc8]">Event Participation</span>
              <Switch
                checked={eventParticipation}
                onCheckedChange={setEventParticipation}
                className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-[#6c47ff] data-[state=checked]:to-[#1e6fff]"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium text-[#a0adc8]">Study Consistency Level</Label>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5" role="radiogroup">
                {STUDY_BUTTONS.map(({ key, label }) => {
                  const active = studyLevel === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setStudyLevel(key)}
                      className={cn(
                        'rounded-lg border px-1 py-2 text-center text-[11px] transition-all sm:px-0.5',
                        active
                          ? 'border-[rgba(108,71,255,0.4)] bg-gradient-to-br from-[rgba(108,71,255,0.3)] to-[rgba(30,111,255,0.2)] font-semibold text-[#a98bff]'
                          : 'border-white/[0.07] bg-transparent text-[#5a6a88] hover:bg-white/[0.04]',
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.button
              type="button"
              onClick={handlePredict}
              disabled={loading}
              whileHover={{ y: loading ? 0 : -1 }}
              whileTap={{ scale: loading ? 1 : 0.99 }}
              className={cn(
                'font-syne relative mt-2 flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-[10px] py-3.5 text-[15px] font-bold text-white',
                'bg-gradient-to-br from-[#6c47ff] to-[#1e6fff] shadow-lg transition-shadow hover:shadow-[0_8px_24px_rgba(108,71,255,0.45)]',
                'disabled:cursor-not-allowed disabled:opacity-70',
              )}
            >
              {loading && (
                <span className="size-[18px] animate-spin rounded-full border-2 border-white/30 border-t-white" />
              )}
              {!loading && <Brain className="size-[18px]" />}
              {loading ? 'Analyzing...' : 'Predict Grade & Academic Risk'}
            </motion.button>
          </CardContent>
        </Card>

        <div className="xl:sticky xl:top-24">
          <Card className="border border-white/[0.07] bg-[#111827] text-[#f0f4ff] shadow-none">
            <CardHeader className="flex flex-row items-center gap-3 space-y-0 border-0 pb-2 pt-6">
              <div className="flex size-9 items-center justify-center rounded-lg bg-[rgba(0,212,170,0.15)]">
                <Sparkles className="size-4 text-[#00d4aa]" />
              </div>
              <div>
                <CardTitle className="font-syne text-[15px] font-bold text-[#f0f4ff]">AI Prediction Output</CardTitle>
                <p className="text-xs text-[#5a6a88]">Real-time academic forecast</p>
              </div>
            </CardHeader>
            <CardContent className="pb-6 pt-2">
              <AnimatePresence mode="wait">
                {loading && (
                  <motion.div
                    key="load"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-[280px] flex-col items-center justify-center gap-3 py-10 text-center"
                  >
                    <Brain className="size-12 animate-pulse text-[#6c47ff]" />
                    <p className="font-syne text-sm font-semibold text-[#a0adc8]">Analyzing academic profile…</p>
                  </motion.div>
                )}

                {!loading && !display && (
                  <motion.div
                    key="ph"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center"
                  >
                    <div className="flex size-[60px] items-center justify-center rounded-full border border-[rgba(108,71,255,0.2)] bg-[rgba(108,71,255,0.1)]">
                      <Cpu className="size-7 text-[rgba(108,71,255,0.5)]" />
                    </div>
                    <p className="font-syne text-sm font-semibold text-[#5a6a88]">Awaiting Input Parameters</p>
                    <p className="max-w-xs text-xs leading-relaxed text-[#5a6a88]">
                      Adjust the sliders and press Predict to generate AI-powered academic insights
                    </p>
                  </motion.div>
                )}

                {!loading && display && (
                  <motion.div
                    key="res"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="relative overflow-hidden rounded-xl border border-[rgba(108,71,255,0.2)] bg-gradient-to-br from-[rgba(108,71,255,0.12)] to-[rgba(30,111,255,0.08)] px-5 py-5 text-center">
                      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#5a6a88]">
                        Predicted Grade
                      </p>
                      <p className="font-syne text-[52px] font-extrabold leading-none bg-gradient-to-br from-[#a98bff] to-[#4d8fff] bg-clip-text text-transparent">
                        {display.predictedGrade}
                      </p>
                      <p className="mt-1 text-[13px] text-[#a0adc8]">GPA Equivalent: {display.gpaEquivalent}</p>
                    </div>

                    <div className="text-center">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-syne text-xs font-semibold',
                          riskBadgeClass(display.riskLevel),
                        )}
                      >
                        <span className={cn('size-1.5 rounded-full', riskDotClass(display.riskLevel))} />
                        {display.riskLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <MetricBox title="Attendance Risk" className={metricAttStabClass(display.riskLevel, 'att')}>
                        {display.attendanceRisk}
                      </MetricBox>
                      <MetricBox title="Academic Stability" className={metricAttStabClass(display.riskLevel, 'stab')}>
                        {display.academicStability}
                      </MetricBox>
                      <MetricBox title="AI Confidence" className="text-[#a98bff]">
                        {display.aiConfidencePct}%
                      </MetricBox>
                      <MetricBox title="Pass Probability" className={metricPassClass(display.passProbabilityPct)}>
                        {display.passProbabilityPct}%
                      </MetricBox>
                    </div>

                    <div className="space-y-2.5">
                      <MiniBar label="Attendance Score" pct={display.attendancePct} grad="from-[#6c47ff] to-[#1e6fff]" />
                      <MiniBar label="Exam Performance" pct={display.midtermPct} grad="from-[#00d4aa] to-[#1e6fff]" />
                      <MiniBar label="Assignment Score" pct={display.assignmentPct} grad="from-[#ffb84d] to-[#ef4444]" />
                    </div>

                    <div className="rounded-[10px] border border-[rgba(0,212,170,0.2)] bg-[rgba(0,212,170,0.06)] p-3.5">
                      <div className="mb-2 flex items-center gap-2">
                        <div className="flex size-7 items-center justify-center rounded-md bg-[rgba(0,212,170,0.15)]">
                          <Lightbulb className="size-3.5 text-[#00d4aa]" />
                        </div>
                        <span className="font-syne text-xs font-bold text-[#00d4aa]">AI Recommendations</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[rgba(160,173,200,0.85)]">{display.suggestion}</p>
                    </div>

                    <div className="pt-1">
                      <div className="mb-1.5 flex justify-between text-[11px] text-[#5a6a88]">
                        <span>AI Confidence Level</span>
                        <span>{display.aiConfidencePct}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded bg-white/[0.06]">
                        <motion.div
                          className="h-full rounded bg-gradient-to-r from-[#6c47ff] to-[#1e6fff]"
                          initial={{ width: 0 }}
                          animate={{ width: `${display.aiConfidencePct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="border border-white/[0.07] bg-[#111827] text-[#f0f4ff] shadow-none">
        <CardHeader className="flex flex-row items-center gap-3 space-y-0 border-0 pb-2 pt-6">
          <div className="flex size-9 items-center justify-center rounded-lg bg-[rgba(30,111,255,0.2)]">
            <ChartLine className="size-4 text-[#4d8fff]" />
          </div>
          <div>
            <CardTitle className="font-syne text-[15px] font-bold text-[#f0f4ff]">Academic Risk Visualization</CardTitle>
            <p className="text-xs text-[#5a6a88]">AI model analytics & performance indicators</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pb-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4" role="list">
            <GradientRing
              pct={attendancePct}
              title="Attendance"
              subtitle="Class Presence"
              gradientId={`${uid}-g1`}
              from="#6c47ff"
              to="#1e6fff"
            />
            <GradientRing
              pct={midtermPct}
              title="Exam Score"
              subtitle="Midterm Result"
              gradientId={`${uid}-g2`}
              from="#00d4aa"
              to="#1e6fff"
            />
            <GradientRing
              pct={assignmentPerformance}
              title="Assignments"
              subtitle="Submission Rate"
              gradientId={`${uid}-g3`}
              from="#ffb84d"
              to="#f59e0b"
            />
            <GradientRing
              pct={display?.overallPct ?? overallRingPct}
              title="Overall Score"
              subtitle="AI Composite"
              gradientId={`${uid}-g4`}
              from="#ff4d8b"
              to="#6c47ff"
            />
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fill: '#5a6a88', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#5a6a88', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(10,15,30,0.92)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    color: '#a0adc8',
                  }}
                  labelStyle={{ color: '#f0f4ff' }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12, color: '#5a6a88', paddingTop: 8 }}
                  formatter={(value) => <span className="text-[#5a6a88]">{value}</span>}
                />
                <Line
                  type="monotone"
                  dataKey="attendance"
                  name="Attendance"
                  stroke="#6c47ff"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#6c47ff' }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="exam"
                  name="Exam Score"
                  stroke="#00d4aa"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={{ r: 4, fill: '#00d4aa' }}
                />
                <Line
                  type="monotone"
                  dataKey="assignments"
                  name="Assignments"
                  stroke="#ffb84d"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#ffb84d' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SliderRow({
  label,
  valueLabel,
  value,
  onValueChange,
  max,
}: {
  label: string;
  valueLabel: string;
  value: number[];
  onValueChange: (v: number[]) => void;
  max: number;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-medium text-[#a0adc8] sm:text-[12px]">
        <span>{label}</span>
        <span className="font-syne font-bold text-[#a98bff]">{valueLabel}</span>
      </div>
      <Slider
        value={value}
        onValueChange={onValueChange}
        min={0}
        max={max}
        step={1}
        className="py-1 [&_[data-slot=slider-track]]:h-[5px] [&_[data-slot=slider-track]]:rounded [&_[data-slot=slider-track]]:bg-white/[0.08] [&_[data-slot=slider-range]]:rounded [&_[data-slot=slider-range]]:bg-gradient-to-br [&_[data-slot=slider-range]]:from-[#6c47ff] [&_[data-slot=slider-range]]:to-[#1e6fff] [&_[data-slot=slider-thumb]]:size-[18px] [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-white/20 [&_[data-slot=slider-thumb]]:shadow-[0_0_10px_rgba(108,71,255,0.5)]"
      />
    </div>
  );
}

function MetricBox({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="rounded-[10px] border border-white/[0.07] bg-white/[0.04] p-3">
      <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-[#5a6a88]">{title}</p>
      <p className={cn('font-syne text-xl font-bold text-[#f0f4ff]', className)}>{children}</p>
    </div>
  );
}

function MiniBar({ label, pct, grad }: { label: string; pct: number; grad: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] text-[#5a6a88]">
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-[5px] overflow-hidden rounded bg-white/[0.06]">
        <motion.div
          className={cn('h-full rounded bg-gradient-to-r', grad)}
          initial={{ width: 0 }}
          animate={{ width: `${clamp(pct, 0, 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
