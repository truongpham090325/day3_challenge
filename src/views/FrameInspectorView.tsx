import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DecisionBadge, DECISION_LABELS_VI, SourceBadge } from '../components/ui/Badges';

export const FrameInspectorView: React.FC = () => {
  const { runs, activeRun, setActiveRunId, launchOneClickDemo, setActiveSection } = useApp();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [compareRunId, setCompareRunId] = useState<string>('');

  if (!activeRun || activeRun.frames.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Chưa Có Khung Hình Trích Xuất Nào</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Hãy đánh giá một video trong Studio hoặc chạy Chế độ Demo 1-Click để soi độ nét, độ sáng, mức khớp màu thương hiệu và lỗi theo từng mốc giây.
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
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold"
          >
            Mở Phòng thử nghiệm Video
          </button>
        </div>
      </div>
    );
  }

  const safeIdx = Math.min(selectedIdx, activeRun.frames.length - 1);
  const frame = activeRun.frames[safeIdx];

  const autoRevised = runs.find((r) => r.revisedFromRunId === activeRun.id);
  const compareRun = runs.find((r) => r.id === compareRunId) || autoRevised || null;
  const compareFrame = compareRun?.frames[Math.min(safeIdx, (compareRun?.frames.length || 1) - 1)] || null;

  const statusText = (s: 'pass' | 'warning' | 'critical') =>
    s === 'critical' ? 'LỖI NGHIÊM TRỌNG' : s === 'warning' ? 'CẢNH BÁO' : 'ĐẠT';

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Trình Soi Khung Hình Theo Timeline</h1>
            <SourceBadge source="LOCAL_CV_ENGINE" />
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Xác định chính xác giây bị lỗi để AI Video Agent sửa đúng phân cảnh đó thay vì phải tạo lại toàn bộ video.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeRun.id}
            onChange={(e) => {
              setActiveRunId(e.target.value);
              setSelectedIdx(0);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium max-w-xs"
          >
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                {r.videoName} ({DECISION_LABELS_VI[r.decision]})
              </option>
            ))}
          </select>
          <DecisionBadge decision={activeRun.decision} />
        </div>
      </div>

      {/* Color-Coded Visual Timeline Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-800">
            Timeline Chất Lượng Hình Ảnh ({activeRun.frames.length} Mốc Lấy Mẫu)
          </span>
          <div className="flex items-center gap-4 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Đạt
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Cảnh báo
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Lỗi nghiêm trọng
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {activeRun.frames.map((f, idx) => {
            const colorCls =
              f.status === 'critical'
                ? 'border-rose-500 bg-rose-50'
                : f.status === 'warning'
                  ? 'border-amber-400 bg-amber-50'
                  : 'border-emerald-400 bg-emerald-50/50';
            const barCls =
              f.status === 'critical'
                ? 'bg-rose-500'
                : f.status === 'warning'
                  ? 'bg-amber-400'
                  : 'bg-emerald-500';
            return (
              <button
                key={f.index}
                onClick={() => setSelectedIdx(idx)}
                className={`rounded-lg border-2 p-1.5 text-left transition ${colorCls} ${
                  safeIdx === idx ? 'ring-2 ring-indigo-600 ring-offset-1' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <div className={`h-1.5 rounded-full mb-1.5 ${barCls}`} />
                {f.dataUrl ? (
                  <img
                    src={f.dataUrl}
                    alt={`Khung hình ${f.timestampLabel}`}
                    className="w-full h-16 object-cover rounded bg-slate-900"
                  />
                ) : (
                  <div className="w-full h-16 rounded bg-slate-800 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                    {f.timestampLabel}
                  </div>
                )}
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono text-[10px] font-bold text-slate-800">{f.timestampLabel}</span>
                  <span className="text-[10px] text-slate-500">#{idx + 1}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Frame Detailed Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-slate-900 rounded-xl border border-slate-800 p-5 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between text-xs text-slate-300 mb-3">
            <span className="font-mono font-semibold">
              Khung {safeIdx + 1} / {activeRun.frames.length} • {frame.timestampLabel}
            </span>
            <span className="text-indigo-300 font-medium">{frame.sceneLabel}</span>
          </div>

          {frame.dataUrl ? (
            <img
              src={frame.dataUrl}
              alt={`Khung hình tại ${frame.timestampLabel}`}
              className="max-h-80 rounded-lg border border-slate-700 object-contain shadow-lg"
            />
          ) : (
            <div className="w-full h-64 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 text-xs">
              Ảnh thu nhỏ được ẩn (chế độ lưu trữ gọn)
            </div>
          )}

          <div className="w-full flex items-center justify-between mt-4 pt-3 border-t border-slate-800">
            <button
              disabled={safeIdx === 0}
              onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xs font-medium"
            >
              <ChevronLeft className="w-4 h-4" /> Khung trước
            </button>
            <button
              disabled={safeIdx === activeRun.frames.length - 1}
              onClick={() => setSelectedIdx((i) => Math.min(activeRun.frames.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xs font-medium"
            >
              Khung sau <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Thông Số Phân Cảnh Tại {frame.timestampLabel}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                  frame.status === 'critical'
                    ? 'bg-rose-100 text-rose-800'
                    : frame.status === 'warning'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {frame.status === 'critical' ? (
                  <XCircle className="w-3.5 h-3.5" />
                ) : frame.status === 'warning' ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                {statusText(frame.status)}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              {[
                { label: 'Độ sắc nét', val: `${frame.sharpnessScore}/100` },
                { label: 'Độ sáng', val: `${frame.brightnessScore}/100` },
                { label: 'Tương phản', val: `${frame.contrastScore}/100` },
                { label: 'Khớp màu Brand', val: `${frame.brandColorMatchPct}%` },
                { label: 'Biến thiên cảnh', val: `${frame.frameDeltaScore}` },
              ].map((m) => (
                <div key={m.label} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] uppercase text-slate-500">{m.label}</div>
                  <div className="text-base font-mono font-bold text-slate-900 mt-0.5">{m.val}</div>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-2">Lỗi phát hiện tại khung hình này</h3>
              {frame.issues.length === 0 ? (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  Không phát hiện lỗi khung hình nào tại mốc {frame.timestampLabel}.
                </div>
              ) : (
                <ul className="space-y-2">
                  {frame.issues.map((iss, i) => (
                    <li
                      key={i}
                      className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900 font-medium"
                    >
                      {iss}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {runs.length >= 2 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-indigo-600" />
                  So Sánh Với Bản Đã Chỉnh Sửa Tại {frame.timestampLabel}
                </h3>
                <select
                  value={compareRun?.id || ''}
                  onChange={(e) => setCompareRunId(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs bg-white max-w-xs"
                >
                  <option value="">Chọn bản so sánh...</option>
                  {runs
                    .filter((r) => r.id !== activeRun.id)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.videoName}
                      </option>
                    ))}
                </select>
              </div>

              {compareRun && compareFrame ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <div className="text-[11px] font-semibold text-slate-600 mb-2 truncate">
                      Bản gốc: {activeRun.videoName}
                    </div>
                    {frame.dataUrl && (
                      <img src={frame.dataUrl} alt="Bản gốc" className="h-44 mx-auto rounded object-contain" />
                    )}
                    <div className="mt-2 text-[11px] font-mono text-slate-600">
                      Trạng thái: <strong>{statusText(frame.status)}</strong> • Màu Brand: {frame.brandColorMatchPct}%
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-200 text-center">
                    <div className="text-[11px] font-semibold text-emerald-800 mb-2 truncate">
                      Bản đối chiếu: {compareRun.videoName}
                    </div>
                    {compareFrame.dataUrl && (
                      <img
                        src={compareFrame.dataUrl}
                        alt="Bản đối chiếu"
                        className="h-44 mx-auto rounded object-contain"
                      />
                    )}
                    <div className="mt-2 text-[11px] font-mono text-emerald-800">
                      Trạng thái: <strong>{statusText(compareFrame.status)}</strong> • Màu Brand:{' '}
                      {compareFrame.brandColorMatchPct}%
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Hãy chọn một bản đã chỉnh sửa ở trên để đặt song song khung hình tại mốc {frame.timestampLabel}.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
