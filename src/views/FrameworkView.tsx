import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Cpu, ShieldAlert, Sliders } from 'lucide-react';
import { CRITICAL_RULES, EVALUATION_FRAMEWORK } from '../data/framework';
import { SeverityBadge, SourceBadge } from '../components/ui/Badges';
import { useApp } from '../context/AppContext';
import { DocsView } from './DocsView';

export const FrameworkView: React.FC = () => {
  const { evalConfig, setActiveSection } = useApp();
  const [expandedDim, setExpandedDim] = useState<string>('brand');
  const [expandedCriterion, setExpandedCriterion] = useState<string | null>('BC-1');
  const [subTab, setSubTab] = useState<'rubric' | 'architecture'>('rubric');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Khung Tiêu Chí &amp; Kiến Trúc Kỹ Thuật</h1>
          <p className="text-sm text-slate-600 mt-1">
            6 nhóm tiêu chí trọng số, cổng chặn lỗi nghiêm trọng và bảng minh bạch thành phần chạy thật vs giả lập.
          </p>
        </div>
        <button
          onClick={() => setActiveSection('studio')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition self-start"
        >
          <Sliders className="w-3.5 h-3.5" />
          Tùy chỉnh trọng số trong Studio
        </button>
      </div>

      <div className="inline-flex rounded-xl bg-slate-200/70 p-1 gap-1">
        <button
          onClick={() => setSubTab('rubric')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'rubric' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" /> 6 Nhóm Tiêu Chí &amp; Thang Điểm 1–5
        </button>
        <button
          onClick={() => setSubTab('architecture')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'architecture' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" /> Kiến Trúc &amp; Minh Bạch Thật / Giả Lập
        </button>
      </div>

      {subTab === 'architecture' ? (
        <DocsView />
      ) : (
        <>

      {/* Formula & Baseline Weight Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Công Thức Tính Điểm Trọng Số Minh Bạch</h2>
          <div className="mt-3 p-3.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto">
            <div>ĐiểmTổng = Σ (ĐiểmNhóm_i × TrọngSốChuẩnHóa_i)  với i ∈ CácNhómĐangBật</div>
            <div className="text-slate-400 mt-1.5">
              QuyếtĐịnh = (LỗiNghiêmTrọng &gt; 0) ? &quot;TỪ CHỐI&quot;
            </div>
            <div className="text-slate-400 pl-12">
              : (ĐiểmTổng &gt;= {evalConfig.publishReadyThreshold} &amp;&amp; KhôngCóLỗiMứcCao) ? &quot;SẴN SÀNG XUẤT BẢN&quot;
            </div>
            <div className="text-slate-400 pl-12">
              : (ĐiểmTổng &gt;= {evalConfig.needsRevisionThreshold}) ? &quot;CẦN CHỈNH SỬA&quot; : &quot;TỪ CHỐI&quot;
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 mt-4">
            {EVALUATION_FRAMEWORK.map((dim) => (
              <div
                key={dim.key}
                onClick={() => setExpandedDim(dim.key)}
                className={`p-2.5 rounded-lg border cursor-pointer transition ${
                  expandedDim === dim.key
                    ? 'bg-indigo-50 border-indigo-300'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-[11px] font-medium text-slate-600 truncate">{dim.name}</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">{evalConfig.weights[dim.key]}%</div>
                <div className="text-[10px] text-slate-500">Mặc định {dim.defaultWeight}%</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-rose-50/70 rounded-xl border border-rose-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-rose-800 font-semibold text-sm">
            <ShieldAlert className="w-4 h-4" />
            Cơ Chế Chặn Lỗi Nghiêm Trọng
          </div>
          <p className="text-xs text-rose-900/80 mt-2 leading-relaxed">
            Điểm trung bình cao <strong>không bao giờ</strong> được phép che lấp lỗi thương hiệu nghiêm trọng. Nếu bất kỳ quy tắc nào bên dưới kích hoạt, video lập tức bị <strong>TỪ CHỐI</strong> kèm bằng chứng cụ thể.
          </p>
          <ul className="mt-3 space-y-1.5 text-xs text-rose-900">
            {CRITICAL_RULES.map((rule) => (
              <li key={rule.id} className="flex items-start gap-2">
                <span className="font-mono font-bold text-[11px] bg-rose-100 px-1.5 py-0.5 rounded shrink-0">
                  {rule.id}
                </span>
                <span>{rule.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Detailed Dimension Accordions */}
      <div className="space-y-3">
        {EVALUATION_FRAMEWORK.map((dim) => {
          const isOpen = expandedDim === dim.key;
          return (
            <div key={dim.key} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <button
                onClick={() => setExpandedDim(isOpen ? '' : dim.key)}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50/80 transition"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-bold text-slate-900">{dim.name}</span>
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      Mặc định {dim.defaultWeight}%
                    </span>
                    <span className="text-xs text-slate-500">{dim.criteria.length} tiêu chí</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{dim.description}</p>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="border-t border-slate-200 divide-y divide-slate-100">
                  {dim.criteria.map((crit) => {
                    const critOpen = expandedCriterion === crit.id;
                    return (
                      <div key={crit.id} className="p-5 bg-slate-50/40">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-slate-500">{crit.id}</span>
                              <h3 className="text-sm font-semibold text-slate-900">{crit.name}</h3>
                              <SeverityBadge severity={crit.severity} />
                              <SourceBadge source={crit.implementationStatus} />
                              <span className="text-[11px] font-mono text-slate-500">
                                Tỷ trọng trong nhóm: {crit.weightWithinDimension}%
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">{crit.description}</p>
                          </div>
                          <button
                            onClick={() => setExpandedCriterion(critOpen ? null : crit.id)}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 shrink-0 self-start md:self-center"
                          >
                            {critOpen ? 'Ẩn thang điểm & cách sửa' : 'Xem thang điểm 1–5 & cách sửa'}
                          </button>
                        </div>

                        {critOpen && (
                          <div className="mt-4 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div className="bg-white p-3 rounded-lg border border-slate-200">
                                <div className="font-semibold text-slate-800">Phương pháp đánh giá</div>
                                <p className="text-slate-600 mt-1">{crit.evaluationMethod}</p>
                              </div>
                              <div className="bg-white p-3 rounded-lg border border-slate-200">
                                <div className="font-semibold text-slate-800">Kết quả kỳ vọng</div>
                                <p className="text-slate-600 mt-1">{crit.expectedResult}</p>
                              </div>
                            </div>

                            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                              <div className="px-3 py-2 bg-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                                Thang Điểm Chi Tiết Từ 1 Đến 5
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                                {([1, 2, 3, 4, 5] as const).map((lvl) => (
                                  <div key={lvl} className="p-3">
                                    <div className="text-xs font-bold text-slate-900 mb-1">Mức {lvl}</div>
                                    <p className="text-[11px] text-slate-600 leading-relaxed">{crit.rubric[lvl]}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div className="bg-rose-50/50 p-3 rounded-lg border border-rose-200/70">
                                <div className="font-semibold text-rose-900">Ví dụ lỗi thường gặp</div>
                                <ul className="list-disc pl-4 mt-1 space-y-1 text-rose-800">
                                  {crit.commonFailures.map((f) => (
                                    <li key={f}>{f}</li>
                                  ))}
                                </ul>
                              </div>
                              <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-200/70">
                                <div className="font-semibold text-emerald-900">Đề xuất khắc phục cho AI Agent</div>
                                <ul className="list-disc pl-4 mt-1 space-y-1 text-emerald-800">
                                  {crit.recommendedFixes.map((f) => (
                                    <li key={f}>{f}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
};
