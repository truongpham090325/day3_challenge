import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DimensionKey, PublishDecision } from '../types';
import { CRITICAL_RULES } from '../data/framework';
import { DecisionBadge, DECISION_LABELS_VI } from '../components/ui/Badges';

const DIM_NAMES: Record<DimensionKey, string> = {
  brand: 'Nhất quán thương hiệu',
  creative: 'Chất lượng sáng tạo',
  visual: 'Hình ảnh & Kỹ thuật',
  marketing: 'Hiệu quả Marketing',
  audio: 'Chất lượng âm thanh',
  platform: 'Tuân thủ nền tảng',
};

export const HumanEvaluationView: React.FC = () => {
  const { runs, humanReviews, addHumanReview, launchOneClickDemo, setActiveSection } = useApp();

  const [selectedRunId, setSelectedRunId] = useState<string>(runs[0]?.id || '');
  const [reviewerId, setReviewerId] = useState('ChuyênGia-QA-01');
  const [dimScores, setDimScores] = useState<Record<DimensionKey, number>>({
    brand: 4,
    creative: 4,
    visual: 4,
    marketing: 4,
    audio: 4,
    platform: 5,
  });
  const [decision, setDecision] = useState<PublishDecision>('PUBLISH READY');
  const [criticalFlags, setCriticalFlags] = useState<string[]>([]);
  const [comments, setComments] = useState('');

  const targetRun = runs.find((r) => r.id === selectedRunId) || runs[0] || null;

  if (!targetRun) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Chưa Có Video Để Chuyên Gia Đánh Giá</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Hãy đánh giá ít nhất một video hoặc bật Chế độ Demo 1-Click để người kiểm định chấm điểm độc lập đối chiếu với AI.
        </p>
        <button
          onClick={launchOneClickDemo}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
        >
          Chạy Demo 1-Click
        </button>
      </div>
    );
  }

  const computedHumanOverall = Math.round(
    (dimScores.brand * 0.25 +
      dimScores.creative * 0.2 +
      dimScores.visual * 0.2 +
      dimScores.marketing * 0.15 +
      dimScores.audio * 0.1 +
      dimScores.platform * 0.1) *
      20
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addHumanReview({
      id: `REV-${Date.now().toString(36).toUpperCase()}`,
      runId: targetRun.id,
      videoName: targetRun.videoName,
      reviewerId: reviewerId.trim() || 'Người-Đánh-Giá-Ẩn-Danh',
      createdAt: new Date().toISOString(),
      isDemoCalibration: false,
      dimensionScores: { ...dimScores },
      overallScore: computedHumanOverall,
      decision: criticalFlags.length > 0 ? 'REJECTED' : decision,
      criticalFlags: [...criticalFlags],
      comments: comments.trim() || 'Không có ghi chú thêm.',
    });
    setComments('');
    setCriticalFlags([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Đánh Giá Chuẩn Từ Con Người (Human Judge)</h1>
          <p className="text-sm text-slate-600 mt-1">
            Thu thập điểm số, quyết định xuất bản và nhãn lỗi nghiêm trọng độc lập từ chuyên gia để đo độ chính xác và Cohen&apos;s Kappa của hệ thống AI.
          </p>
        </div>
        <button
          onClick={() => setActiveSection('validation')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold self-start"
        >
          <ClipboardCheck className="w-4 h-4" /> Xem Chỉ số Kiểm định
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Video cần chấm điểm</label>
              <select
                value={targetRun.id}
                onChange={(e) => setSelectedRunId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                {runs.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.videoName} ({r.brandName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mã / Tên người đánh giá
              </label>
              <input
                value={reviewerId}
                onChange={(e) => setReviewerId(e.target.value)}
                placeholder="VD: ChuyênGia-QA-01"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {targetRun.frames.length > 0 && (
            <div className="grid grid-cols-4 gap-2 p-2.5 rounded-lg bg-slate-900">
              {targetRun.frames.slice(0, 4).map((f) => (
                <div key={f.index} className="text-center">
                  {f.dataUrl ? (
                    <img src={f.dataUrl} alt={f.timestampLabel} className="h-20 mx-auto rounded object-cover" />
                  ) : (
                    <div className="h-20 rounded bg-slate-800 flex items-center justify-center text-[10px] text-slate-400">
                      {f.timestampLabel}
                    </div>
                  )}
                  <div className="text-[10px] font-mono text-slate-400 mt-1">{f.timestampLabel}</div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">Chấm điểm 6 nhóm tiêu chí (Thang 1–5)</span>
              <span className="font-mono font-bold text-indigo-700">
                Điểm quy đổi: {computedHumanOverall}/100
              </span>
            </div>
            {(Object.keys(DIM_NAMES) as DimensionKey[]).map((key) => (
              <div key={key} className="flex items-center justify-between gap-3 py-1 border-b border-slate-100">
                <span className="text-xs text-slate-700">{DIM_NAMES[key]}</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setDimScores((prev) => ({ ...prev, [key]: val }))}
                      className={`w-7 h-7 rounded-md text-xs font-bold transition ${
                        dimScores[key] === val
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Quyết định xuất bản của chuyên gia
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['PUBLISH READY', 'NEEDS REVISION', 'REJECTED'] as PublishDecision[]).map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => setDecision(d)}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold transition ${
                    decision === d
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {DECISION_LABELS_VI[d]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Gắn cờ lỗi nghiêm trọng (nếu có)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {CRITICAL_RULES.map((rule) => {
                const label = `${rule.id}: ${rule.name}`;
                const checked = criticalFlags.includes(label);
                return (
                  <label key={rule.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setCriticalFlags((prev) =>
                          e.target.checked ? [...prev, label] : prev.filter((x) => x !== label)
                        );
                        if (e.target.checked) setDecision('REJECTED');
                      }}
                      className="rounded border-slate-300 text-rose-600"
                    />
                    <span className="truncate">{label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nhận xét của người đánh giá</label>
            <textarea
              rows={2}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Giải thích lý do bạn duyệt hoặc từ chối video này..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2"
          >
            <UserCheck className="w-4 h-4" /> Gửi Đánh Giá Độc Lập Của Con Người
          </button>
        </form>

        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Danh Sách Đánh Giá Đã Lưu ({humanReviews.length})
          </h2>

          {humanReviews.length === 0 ? (
            <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
              Chưa có đánh giá nào từ con người. Hãy điền biểu mẫu bên trái để đối chiếu với kết quả của AI.
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {humanReviews.map((rev) => {
                const matchedRun = runs.find((r) => r.id === rev.runId);
                const agrees = matchedRun ? matchedRun.decision === rev.decision : false;
                return (
                  <div key={rev.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 truncate">{rev.videoName}</span>
                      {rev.isDemoCalibration ? (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                          HIỆU CHUẨN DEMO
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          CHUYÊN GIA THẬT
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Người chấm: <strong>{rev.reviewerId}</strong> • Điểm người:{' '}
                      <strong className="font-mono text-slate-800">{rev.overallScore}</strong>
                      {matchedRun && (
                        <>
                          {' '}
                          vs AI: <strong className="font-mono text-slate-800">{matchedRun.overallScore}</strong>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-500">Người chấm:</span>
                        <DecisionBadge decision={rev.decision} size="sm" />
                      </div>
                      {matchedRun && (
                        <span
                          className={`text-[11px] font-semibold inline-flex items-center gap-1 ${
                            agrees ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {agrees ? 'AI đồng thuận' : `AI: ${DECISION_LABELS_VI[matchedRun.decision]}`}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 italic">&ldquo;{rev.comments}&rdquo;</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
