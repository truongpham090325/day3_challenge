import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  RefreshCw,
  Sparkles,
  TrendingUp,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DecisionBadge, DECISION_LABELS_VI, ScoreRing, SourceBadge } from '../components/ui/Badges';
import { ValidationView } from './ValidationView';
import { HumanEvaluationView } from './HumanEvaluationView';
import { FailureAnalyticsView } from './FailureAnalyticsView';

export const AgentImprovementView: React.FC = () => {
  const { runs, launchOneClickDemo } = useApp();
  const [subTab, setSubTab] = useState<'loop' | 'validation' | 'human' | 'playbook'>('loop');

  const defaultBefore = runs.find((r) => r.scenarioId === 'scenario-a') || runs[1] || runs[0] || null;
  const defaultAfter =
    runs.find((r) => r.revisedFromRunId === defaultBefore?.id) ||
    runs.find((r) => r.scenarioId === 'scenario-a-revised') ||
    runs[0] ||
    null;

  const [beforeId, setBeforeId] = useState<string>(defaultBefore?.id || '');
  const [afterId, setAfterId] = useState<string>(defaultAfter?.id || '');

  const beforeRun = runs.find((r) => r.id === beforeId) || defaultBefore;
  const afterRun = runs.find((r) => r.id === afterId) || defaultAfter;

  const comparison = useMemo(() => {
    if (!beforeRun || !afterRun || beforeRun.id === afterRun.id) return null;
    const scoreDelta = afterRun.overallScore - beforeRun.overallScore;
    const critDelta = beforeRun.criticalFailures.length - afterRun.criticalFailures.length;
    const afterIssueNames = new Set(afterRun.issues.map((i) => i.issue));
    const resolvedIssues = beforeRun.issues.filter((i) => !afterIssueNames.has(i.issue));
    return {
      scoreDelta,
      critDelta,
      resolvedIssues,
      remainingIssues: afterRun.issues,
      improved:
        scoreDelta > 0 ||
        critDelta > 0 ||
        (beforeRun.decision !== 'PUBLISH READY' && afterRun.decision === 'PUBLISH READY'),
    };
  }, [beforeRun, afterRun]);

  const loopSteps = ['TẠO VIDEO', 'ĐÁNH GIÁ', 'BẮT LỖI', 'GỬI JSON', 'SỬA VIDEO', 'ĐÁNH GIÁ LẠI'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Kiểm Định Độ Tin Cậy &amp; Cải Tiến AI Agent</h1>
        <p className="text-sm text-slate-600 mt-1">
          Trả lời 2 câu hỏi lớn nhất của Mentor: <strong>Hệ thống đánh giá có chính xác không?</strong> và <strong>Nó giúp cải tiến AI Video Agent như thế nào?</strong>
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap rounded-xl bg-slate-200/70 p-1 gap-1 w-fit">
        <button
          onClick={() => setSubTab('loop')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'loop' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" /> So sánh Trước / Sau
        </button>
        <button
          onClick={() => setSubTab('validation')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'validation' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5" /> Chỉ số AI vs Con người
        </button>
        <button
          onClick={() => setSubTab('human')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'human' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" /> Chuyên gia chấm mẫu
        </button>
        <button
          onClick={() => setSubTab('playbook')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'playbook' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" /> Cẩm nang sửa Generator
        </button>
      </div>

      {subTab === 'validation' ? (
        <ValidationView />
      ) : subTab === 'human' ? (
        <HumanEvaluationView />
      ) : subTab === 'playbook' ? (
        <FailureAnalyticsView />
      ) : runs.length < 2 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Cần Bản Gốc &amp; Bản Đã Sửa Để So Sánh</h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Bấm Chạy Demo 1-Click để xem cặp so sánh mẫu Solara Citrus, hoặc tải lên 2 phiên bản video (bản lỗi và bản đã sửa prompt từ dream.vita.day) để kiểm chứng cải thiện thực tế.
          </p>
          <button
            onClick={launchOneClickDemo}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
          >
            Chạy Demo 1-Click
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-800 overflow-x-auto">
            <div className="flex items-center justify-between gap-2 min-w-[580px]">
              {loopSteps.map((step, idx) => (
                <React.Fragment key={step}>
                  <div className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-mono font-semibold text-indigo-200 whitespace-nowrap">
                    {step}
                  </div>
                  {idx < loopSteps.length - 1 && <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Bản Gốc (Trước khi sửa)</label>
              <select
                value={beforeRun?.id || ''}
                onChange={(e) => setBeforeId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-medium"
              >
                {runs.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.isDemo ? '[DEMO] ' : '[THẬT] '}
                    {r.videoName} — {r.overallScore}/100 ({DECISION_LABELS_VI[r.decision]})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Bản Đã Sửa (Sau khi áp dụng phản hồi)</label>
              <select
                value={afterRun?.id || ''}
                onChange={(e) => setAfterId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-medium"
              >
                {runs.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.isDemo ? '[DEMO] ' : '[THẬT] '}
                    {r.videoName} — {r.overallScore}/100 ({DECISION_LABELS_VI[r.decision]})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!comparison || !beforeRun || !afterRun ? (
            <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Vui lòng chọn 2 lượt đánh giá khác nhau ở trên để xem mức cải thiện.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-[11px] font-semibold uppercase text-slate-500">Mức tăng điểm</div>
                  <div className={`text-2xl font-bold mt-1 flex items-center gap-1.5 ${comparison.scoreDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    <TrendingUp className="w-5 h-5" />
                    {comparison.scoreDelta >= 0 ? `+${comparison.scoreDelta}` : comparison.scoreDelta} điểm
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">{beforeRun.overallScore} → {afterRun.overallScore} / 100</div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-[11px] font-semibold uppercase text-slate-500">Lỗi nghiêm trọng giảm</div>
                  <div className="text-2xl font-bold text-indigo-700 mt-1">
                    {beforeRun.criticalFailures.length} → {afterRun.criticalFailures.length}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Đã khắc phục {comparison.resolvedIssues.length}/{beforeRun.issues.length} lỗi</div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-[11px] font-semibold uppercase text-slate-500">Kết luận vòng lặp</div>
                  <div className="mt-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${comparison.improved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      <Sparkles className="w-3.5 h-3.5" />
                      {comparison.improved ? 'CHẤT LƯỢNG ĐÃ CẢI THIỆN' : 'CHƯA CẢI THIỆN RÕ'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase text-slate-500">TRƯỚC (Bản gốc)</span>
                    {beforeRun.isDemo && <SourceBadge source="DEMO_FIXTURE" />}
                  </div>
                  <div className="flex items-center gap-4">
                    <ScoreRing score={beforeRun.overallScore} decision={beforeRun.decision} size={84} />
                    <div className="space-y-1.5">
                      <DecisionBadge decision={beforeRun.decision} />
                      <div className="text-sm font-bold text-slate-900">{beforeRun.videoName}</div>
                    </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {beforeRun.issues.map((iss) => (
                      <div key={iss.id} className="p-2.5 rounded-lg bg-rose-50/60 border border-rose-200 text-xs">
                        <div className="font-semibold text-rose-900">{iss.issue}</div>
                        <div className="text-rose-800/80 mt-0.5">Đề xuất: {iss.recommendedAction}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border-2 border-emerald-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase text-emerald-700">SAU (Bản đã sửa)</span>
                    {afterRun.isDemo && <SourceBadge source="DEMO_FIXTURE" />}
                  </div>
                  <div className="flex items-center gap-4">
                    <ScoreRing score={afterRun.overallScore} decision={afterRun.decision} size={84} />
                    <div className="space-y-1.5">
                      <DecisionBadge decision={afterRun.decision} />
                      <div className="text-sm font-bold text-slate-900">{afterRun.videoName}</div>
                    </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {comparison.resolvedIssues.length === 0 ? (
                      <p className="text-xs text-slate-500">Chưa có lỗi cũ nào được giải quyết giữa 2 bản này.</p>
                    ) : (
                      comparison.resolvedIssues.map((iss) => (
                        <div key={iss.id} className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-semibold text-emerald-900 line-through">{iss.issue}</div>
                            <div className="text-emerald-800">Đã xác minh khắc phục trong bản đánh giá lại.</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
