import React from 'react';
import { ExecutionSource, PublishDecision, Severity, TestCaseStatus } from '../../types';

export const DECISION_LABELS_VI: Record<PublishDecision, string> = {
  'PUBLISH READY': 'SẴN SÀNG XUẤT BẢN',
  'NEEDS REVISION': 'CẦN CHỈNH SỬA',
  REJECTED: 'TỪ CHỐI',
};

export const SEVERITY_LABELS_VI: Record<Severity, string> = {
  critical: 'Nghiêm trọng',
  high: 'Cao',
  medium: 'Trung bình',
  low: 'Thấp',
};

export const TEST_STATUS_LABELS_VI: Record<TestCaseStatus, string> = {
  PASS: 'ĐẠT',
  FAIL: 'THẤT BẠI',
  BLOCKED: 'BỊ CHẶN',
  PENDING: 'CHỜ CHẠY',
};

export const DecisionBadge: React.FC<{ decision: PublishDecision; size?: 'sm' | 'md' | 'lg' }> = ({
  decision,
  size = 'md',
}) => {
  const styles: Record<PublishDecision, string> = {
    'PUBLISH READY': 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/20',
    'NEEDS REVISION': 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/20',
    REJECTED: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/20',
  };
  const dots: Record<PublishDecision, string> = {
    'PUBLISH READY': 'bg-emerald-500',
    'NEEDS REVISION': 'bg-amber-500',
    REJECTED: 'bg-rose-500',
  };
  const sizes = {
    sm: 'text-[11px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold tracking-wide rounded-full border ring-1 ${styles[decision]} ${sizes[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dots[decision]}`} />
      {DECISION_LABELS_VI[decision]}
    </span>
  );
};

export const SeverityBadge: React.FC<{ severity: Severity }> = ({ severity }) => {
  const map: Record<Severity, string> = {
    critical: 'bg-rose-100 text-rose-800 border-rose-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-amber-100 text-amber-800 border-amber-200',
    low: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold uppercase rounded border ${map[severity]}`}>
      {SEVERITY_LABELS_VI[severity]}
    </span>
  );
};

export const SourceBadge: React.FC<{ source: ExecutionSource }> = ({ source }) => {
  const map: Record<ExecutionSource, { label: string; cls: string }> = {
    LOCAL_CV_ENGINE: {
      label: 'CV CỤC BỘ (THẬT)',
      cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    WEB_AUDIO_ENGINE: {
      label: 'WEB AUDIO DSP (THẬT)',
      cls: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    },
    RULE_ENGINE: {
      label: 'BỘ QUY TẮC (THẬT)',
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    SIMULATED_LLM_JUDGE: {
      label: 'LLM GIẢ LẬP',
      cls: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    DEMO_FIXTURE: {
      label: 'DỮ LIỆU DEMO',
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
    },
  };
  const item = map[source];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-medium rounded border ${item.cls}`}>
      {item.label}
    </span>
  );
};

export const TestStatusBadge: React.FC<{ status: TestCaseStatus }> = ({ status }) => {
  const map: Record<TestCaseStatus, string> = {
    PASS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    FAIL: 'bg-rose-50 text-rose-700 border-rose-200',
    BLOCKED: 'bg-amber-50 text-amber-700 border-amber-200',
    PENDING: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded border ${map[status]}`}>
      {TEST_STATUS_LABELS_VI[status]}
    </span>
  );
};

export const ScoreRing: React.FC<{ score: number; decision?: PublishDecision; size?: number }> = ({
  score,
  decision,
  size = 88,
}) => {
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  const color =
    decision === 'REJECTED'
      ? '#e11d48'
      : decision === 'NEEDS REVISION'
        ? '#d97706'
        : score >= 80
          ? '#059669'
          : score >= 60
            ? '#d97706'
            : '#e11d48';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-slate-900 leading-none">{Math.round(score)}</span>
        <span className="text-[10px] font-medium text-slate-500 mt-0.5">/ 100</span>
      </div>
    </div>
  );
};
