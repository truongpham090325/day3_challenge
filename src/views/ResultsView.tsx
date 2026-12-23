import React, { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Film,
  ShieldAlert,
  Trash2,
  Volume2,
  ClipboardCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DecisionBadge,
  DECISION_LABELS_VI,
  ScoreRing,
  SeverityBadge,
  SourceBadge,
} from '../components/ui/Badges';
import { DimensionKey } from '../types';
import { FrameInspectorView } from './FrameInspectorView';

const DIM_LABELS_VI: Record<DimensionKey, string> = {
  brand: 'Nhất quán thương hiệu',
  creative: 'Chất lượng sáng tạo',
  visual: 'Hình ảnh & Kỹ thuật',
  marketing: 'Hiệu quả Marketing',
  audio: 'Chất lượng âm thanh',
  platform: 'Tuân thủ nền tảng',
};

export const ResultsView: React.FC = () => {
  const {
    runs,
    activeRun,
    setActiveRunId,
    deleteRun,
    setActiveSection,
    launchOneClickDemo,
    showToast,
  } = useApp();

  const [subTab, setSubTab] = useState<'summary' | 'frames'>('summary');
  const [copied, setCopied] = useState(false);

  if (!activeRun) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Chưa Có Kết Quả Đánh Giá Nào</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Hãy tải video của bạn vào Phòng thử nghiệm Video hoặc bấm Chạy Demo 1-Click để xem chi tiết điểm số, soi khung hình từng giây và gói JSON phản hồi Agent.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={launchOneClickDemo}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
          >
            Chạy Demo 1-Click
          </button>
          <button
            onClick={() => setActiveSection('studio')}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
          >
            Tải Video lên kiểm tra
          </button>
        </div>
      </div>
    );
  }

  const feedbackJson = JSON.stringify(
    {
      evaluation_id: activeRun.id,
      video: activeRun.videoName,
      brand: activeRun.brandName,
      decision: activeRun.decision,
      overall_score: activeRun.overallScore,
      critical_failure_override: activeRun.criticalFailures.length > 0,
      feedback_items: activeRun.agentFeedback,
    },
    null,
    2
  );

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(feedbackJson);
      setCopied(true);
      showToast('Đã sao chép JSON phản hồi cho AI Agent.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Không thể sao chép tự động — vui lòng copy trực tiếp.');
    }
  };

  const downloadJson = () => {
    const blob = new Blob([feedbackJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeRun.id}-phan-hoi-agent.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Run Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Kết Quả Đánh Giá &amp; Soi Khung Hình</h1>
            {activeRun.isDemo && <SourceBadge source="DEMO_FIXTURE" />}
          </div>
          <p className="text-sm text-slate-600 mt-0.5">
            Thương hiệu: <strong>{activeRun.brandName}</strong> • {activeRun.metadata.width}×{activeRun.metadata.height} ({activeRun.metadata.aspectRatioLabel}) • {activeRun.metadata.duration}s
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeRun.id}
            onChange={(e) => setActiveRunId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 max-w-xs"
          >
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                {r.isDemo ? '[DEMO] ' : '[THẬT] '}
                {r.videoName} ({r.overallScore} • {DECISION_LABELS_VI[r.decision]})
              </option>
            ))}
          </select>

          <button
            onClick={() => deleteRun(activeRun.id)}
            title="Xóa lượt đánh giá này"
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="inline-flex rounded-xl bg-slate-200/70 p-1 gap-1">
        <button
          onClick={() => setSubTab('summary')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'summary' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ClipboardCheck className="w-3.5 h-3.5" />
          Tổng quan điểm, Lỗi &amp; JSON Agent
        </button>
        <button
          onClick={() => setSubTab('frames')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'frames' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Film className="w-3.5 h-3.5" />
          Soi từng khung hình ({activeRun.frames.length} mốc)
        </button>
      </div>

      {subTab === 'frames' ? (
        <FrameInspectorView />
      ) : (
        <div className="space-y-6">
          {/* Critical Failure Override Banner */}
          {activeRun.criticalFailures.length > 0 && (
            <div className="bg-rose-50 border-2 border-rose-300 rounded-xl p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-bold text-rose-900">
                  CỔNG CHẶN LỖI NGHIÊM TRỌNG — TỰ ĐỘNG TỪ CHỐI XUẤT BẢN
                </div>
                <p className="text-xs text-rose-800 leading-relaxed">{activeRun.decisionReason}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeRun.criticalFailures.map((cf) => (
                    <span
                      key={cf.id}
                      className="text-[11px] font-mono font-semibold bg-rose-100 text-rose-900 px-2 py-0.5 rounded border border-rose-300"
                    >
                      {cf.criticalRuleId}: {cf.issue} @ {cf.timestamp}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Top Score Summary Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-5">
              <ScoreRing score={activeRun.overallScore} decision={activeRun.decision} size={104} />
              <div className="space-y-2 min-w-0">
                <DecisionBadge decision={activeRun.decision} size="lg" />
                <div className="text-sm font-bold text-slate-900 truncate">{activeRun.videoName}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{activeRun.decisionReason}</p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900 mb-3">Điểm 6 Nhóm Tiêu Chí</h2>
              <div className="space-y-2.5">
                {activeRun.dimensionScores.map((dim) => (
                  <div key={dim.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {DIM_LABELS_VI[dim.key]}{' '}
                        <span className="text-[11px] font-normal text-slate-400">({dim.weight}%)</span>
                      </span>
                      <span className="font-mono font-bold text-slate-900">{dim.score}/100</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${
                          dim.status === 'pass'
                            ? 'bg-emerald-500'
                            : dim.status === 'warning'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${dim.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Audio Compact Strip */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <Volume2 className="w-4 h-4 text-cyan-600" />
              Âm thanh:
              <SourceBadge source={activeRun.audio.method} />
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-slate-700">
              <span>RMS: <strong>{activeRun.audio.rmsDb} dBFS</strong></span>
              <span>Vỡ tiếng: <strong>{(activeRun.audio.clippingRatio * 100).toFixed(2)}%</strong></span>
              <span>Độ rõ giọng: <strong>{Math.round(activeRun.audio.voiceBandRatio * 100)}%</strong></span>
              <span>Lệch A/V: <strong>{activeRun.audio.syncOffsetMs} ms</strong></span>
            </div>
          </div>

          {/* Detected Issues */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Lỗi Phát Hiện &amp; Hành Động Sửa ({activeRun.issues.length})
            </h2>
            {activeRun.issues.length === 0 ? (
              <div className="p-5 text-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                Không phát hiện lỗi nào. Video đạt chuẩn sẵn sàng xuất bản!
              </div>
            ) : (
              <div className="space-y-3">
                {activeRun.issues.map((iss) => (
                  <div
                    key={iss.id}
                    className={`p-4 rounded-xl border ${
                      iss.isCriticalFailure
                        ? 'bg-rose-50/60 border-rose-200'
                        : 'bg-slate-50/70 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-600">ƯT {iss.priority}</span>
                        <span className="text-sm font-bold text-slate-900">{iss.issue}</span>
                        <SeverityBadge severity={iss.severity} />
                        <SourceBadge source={iss.source} />
                      </div>
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                        @ {iss.timestamp}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="font-semibold text-slate-700">Bằng chứng: </span>
                        <span className="text-slate-600">{iss.evidence}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-emerald-800">Đề xuất sửa: </span>
                        <span className="text-slate-800">{iss.recommendedAction}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Agent JSON Feedback */}
          <div className="bg-slate-900 text-slate-100 rounded-xl border border-slate-800 p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-indigo-400" />
                <h2 className="text-sm font-semibold text-white">
                  Phản Hồi JSON Gửi AI Video Agent
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Đã sao chép' : 'Sao chép JSON'}
                </button>
                <button
                  onClick={downloadJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
                >
                  <Download className="w-3.5 h-3.5" /> Tải JSON
                </button>
              </div>
            </div>
            <pre className="p-4 rounded-lg bg-slate-950 text-indigo-200 font-mono text-xs overflow-x-auto max-h-72 leading-relaxed">
              {feedbackJson}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
