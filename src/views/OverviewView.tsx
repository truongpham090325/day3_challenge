import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Play,
  Presentation,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_SCENARIOS, runDemoScenarioEvaluation } from '../engine/demoFixtures';
import { DecisionBadge, DECISION_LABELS_VI, SourceBadge } from '../components/ui/Badges';

export const OverviewView: React.FC = () => {
  const {
    runs,
    selectedBrand,
    evalConfig,
    addRun,
    setActiveRunId,
    setActiveSection,
    launchOneClickDemo,
    setPresentationMode,
    demoLoaded,
    showToast,
  } = useApp();

  const handleQuickScenario = (scenarioId: string) => {
    const spec = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (!spec) return;
    const run = runDemoScenarioEvaluation(spec, selectedBrand, evalConfig);
    addRun(run);
    setActiveRunId(run.id);
    setActiveSection('results');
    showToast(`Đã đánh giá ${spec.code}: ${DECISION_LABELS_VI[run.decision]} (${run.overallScore}/100)`);
  };

  return (
    <div className="space-y-6">
      {/* Hero tinh gọn cho Mentor */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 lg:p-8 border border-slate-800 shadow-sm">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            BrandEval AI — Kiểm Định Chất Lượng Video Quảng Cáo AI
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
            Đẹp mắt ≠ Sẵn sàng chạy quảng cáo
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Hệ thống đánh giá đa phương thức giúp trả lời đúng 3 câu hỏi cốt lõi: <strong className="text-white">Video này có đủ chuẩn xuất bản không?</strong> • <strong className="text-white">Sai ở giây nào, vì sao?</strong> • <strong className="text-white">Cần gửi chỉ thị gì để AI Video Agent tự sửa tốt hơn?</strong>
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={launchOneClickDemo}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              {demoLoaded ? 'Tải lại Demo 4 kịch bản' : 'Chạy Demo 1-Click'}
            </button>
            <button
              onClick={() => setActiveSection('studio')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white border border-white/15 text-sm font-medium transition"
            >
              <Upload className="w-4 h-4" />
              Tải Video thật lên kiểm tra
            </button>
            <button
              onClick={() => setPresentationMode(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium transition"
            >
              <Presentation className="w-4 h-4" />
              Mở 5 Slide thuyết trình
            </button>
          </div>
        </div>
      </div>

      {/* 3 Trụ cột giải pháp */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" /> 1. Đánh giá (Evaluate)
          </div>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Chấm điểm 6 nhóm tiêu chí (Thương hiệu, Sáng tạo, Hình ảnh, Marketing, Âm thanh, Nền tảng) kèm <strong>cổng chặn lỗi nghiêm trọng</strong>: sai logo hoặc mất tiếng sẽ bị từ chối ngay dù điểm hình ảnh cao.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4" /> 2. Giải thích (Explain)
          </div>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Tách khung hình thật bằng Canvas 2D và giải mã âm thanh bằng Web Audio API để chỉ ra chính xác lỗi ở giây thứ mấy, kèm độ nét, độ sáng, % khớp màu thương hiệu và mức vỡ tiếng.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-amber-600 font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4" /> 3. Cải tiến (Improve)
          </div>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Xuất phản hồi JSON chuẩn hóa gửi ngược về AI Video Agent và đo kiểm chứng Trước vs Sau để chắc chắn phiên bản sửa thực sự nâng chất lượng.
          </p>
        </div>
      </div>

      {/* 4 Kịch bản Demo cốt lõi */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                4 Kịch Bản Kiểm Chứng (Thương hiệu nước cam Solara Citrus)
              </h2>
              <SourceBadge source="DEMO_FIXTURE" />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Bấm trực tiếp từng kịch bản để xem hệ thống chấm điểm, bắt lỗi theo từng giây và giải thích quyết định xuất bản.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {DEMO_SCENARIOS.filter((s) => !s.isRevised).map((spec) => {
            const existingRun = runs.find((r) => r.scenarioId === spec.id);
            return (
              <div
                key={spec.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between hover:border-indigo-300 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                      {spec.code}
                    </span>
                    <DecisionBadge decision={existingRun ? existingRun.decision : spec.expectedDecision} size="sm" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 mt-2.5 leading-snug">{spec.title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{spec.highlightNote}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-600">
                    {existingRun ? `Điểm: ${existingRun.overallScore}/100` : 'Chưa chạy'}
                  </span>
                  <button
                    onClick={() => handleQuickScenario(spec.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Xem kết quả <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
