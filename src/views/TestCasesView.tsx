import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  History,
  Play,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Severity, TestCaseCategory, TestCaseStatus } from '../types';
import { SeverityBadge, TestStatusBadge } from '../components/ui/Badges';

const CATEGORIES: Array<TestCaseCategory | 'All'> = [
  'All',
  'Brand Consistency',
  'Visual Quality',
  'Marketing Effectiveness',
  'Audio Quality',
  'Platform Compliance',
];

const CATEGORY_LABELS_VI: Record<TestCaseCategory | 'All', string> = {
  All: 'Tất cả',
  'Brand Consistency': 'Nhất quán thương hiệu',
  'Visual Quality': 'Chất lượng hình ảnh',
  'Marketing Effectiveness': 'Hiệu quả Marketing',
  'Audio Quality': 'Chất lượng âm thanh',
  'Platform Compliance': 'Tuân thủ nền tảng',
};

export const TestCasesView: React.FC = () => {
  const {
    testCases,
    testHistory,
    runSingleTest,
    runAllTests,
    rerunFailedTests,
    addCustomTestCase,
    showToast,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<TestCaseCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<TestCaseStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [customForm, setCustomForm] = useState({
    id: `TC-CUST-${Math.floor(100 + Math.random() * 900)}`,
    category: 'Brand Consistency' as TestCaseCategory,
    scenario: '',
    inputRequirements: '',
    preconditions: '',
    steps: '',
    expectedResult: '',
    severity: 'high' as Severity,
    timestamp: '00:00',
  });

  const filtered = useMemo(() => {
    return testCases.filter((tc) => {
      if (categoryFilter !== 'All' && tc.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && tc.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tc.id.toLowerCase().includes(q) ||
          tc.scenario.toLowerCase().includes(q) ||
          tc.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [testCases, categoryFilter, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    return {
      total: testCases.length,
      pass: testCases.filter((t) => t.status === 'PASS').length,
      fail: testCases.filter((t) => t.status === 'FAIL').length,
      blocked: testCases.filter((t) => t.status === 'BLOCKED').length,
      pending: testCases.filter((t) => t.status === 'PENDING').length,
    };
  }, [testCases]);

  const exportResults = (format: 'json' | 'csv') => {
    let content = '';
    let mime = 'application/json';
    let ext = 'json';
    if (format === 'json') {
      content = JSON.stringify(
        { exportedAt: new Date().toISOString(), summary: stats, testCases },
        null,
        2
      );
    } else {
      mime = 'text/csv';
      ext = 'csv';
      const header = 'ID,Category,Scenario,ExecutionMode,Severity,Status,Expected,Actual,Timestamp';
      const rows = testCases.map((t) =>
        [
          t.id,
          t.category,
          `"${t.scenario.replace(/"/g, '""')}"`,
          t.executionMode,
          t.severity,
          t.status,
          `"${t.expectedResult.replace(/"/g, '""')}"`,
          `"${t.actualResult.replace(/"/g, '""')}"`,
          t.timestamp,
        ].join(',')
      );
      content = [header, ...rows].join('\n');
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brandeval-ket-qua-test.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${testCases.length} test case định dạng ${ext.toUpperCase()}.`);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customForm.scenario.trim()) return;
    addCustomTestCase({
      id: customForm.id.trim() || `TC-CUST-${Date.now().toString(36).toUpperCase()}`,
      category: customForm.category,
      scenario: customForm.scenario.trim(),
      inputRequirements: customForm.inputRequirements.trim() || 'Tệp video kiểm thử tùy chỉnh',
      preconditions: customForm.preconditions.trim() || 'Đã cấu hình hồ sơ thương hiệu',
      steps: customForm.steps
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      expectedResult: customForm.expectedResult.trim() || 'Đạt chuẩn thang điểm QA cấu hình',
      executionMode: 'SIMULATED',
      severity: customForm.severity,
      timestamp: customForm.timestamp || '00:00',
    });
    setShowCreateModal(false);
    setCustomForm({
      ...customForm,
      id: `TC-CUST-${Math.floor(100 + Math.random() * 900)}`,
      scenario: '',
      inputRequirements: '',
      preconditions: '',
      steps: '',
      expectedResult: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Quản Lý Bộ Test Case QA Tương Tác</h1>
          <p className="text-sm text-slate-600 mt-1">
            {testCases.length} kịch bản kiểm thử thuộc 5 nhóm tiêu chí. Mỗi test case đều chạy trực tiếp qua engine chấm điểm — tuyệt đối không giả mạo kết quả ĐẠT.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={runAllTests}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
          >
            <Play className="w-3.5 h-3.5 fill-current" /> Chạy tất cả ({testCases.length})
          </button>
          <button
            onClick={rerunFailedTests}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Chạy lại lỗi / chờ
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" /> Tạo Test mới
          </button>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <History className="w-3.5 h-3.5" /> Lịch sử ({testHistory.length})
          </button>
          <button
            onClick={() => exportResults('json')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" /> JSON
          </button>
          <button
            onClick={() => exportResults('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Tổng số Test', val: stats.total, cls: 'text-slate-900' },
          { label: 'Đạt (PASS)', val: stats.pass, cls: 'text-emerald-600' },
          { label: 'Thất bại (FAIL)', val: stats.fail, cls: 'text-rose-600' },
          { label: 'Bị chặn (BLOCKED)', val: stats.blocked, cls: 'text-amber-600' },
          { label: 'Chờ chạy', val: stats.pending, cls: 'text-slate-500' },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">{item.label}</div>
            <div className={`text-2xl font-bold mt-0.5 ${item.cls}`}>{item.val}</div>
          </div>
        ))}
      </div>

      {/* Testing History Drawer */}
      {showHistory && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Lịch sử chạy bộ kiểm thử
          </h3>
          {testHistory.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa có lượt chạy toàn bộ nào. Hãy bấm &quot;Chạy tất cả&quot; để lưu lịch sử.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {testHistory.map((h) => (
                <div key={h.id} className="py-2 flex items-center justify-between">
                  <span className="font-mono font-semibold text-slate-700">{h.id}</span>
                  <span className="text-slate-500">{new Date(h.executedAt).toLocaleString('vi-VN')}</span>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-emerald-700">ĐẠT: {h.passed}</span>
                    <span className="text-rose-700">LỖI: {h.failed}</span>
                    <span className="text-amber-700">CHẶN: {h.blocked}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {CATEGORY_LABELS_VI[cat]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TestCaseStatus | 'All')}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
          >
            <option value="All">Mọi trạng thái</option>
            <option value="PASS">ĐẠT</option>
            <option value="FAIL">THẤT BẠI</option>
            <option value="BLOCKED">BỊ CHẶN</option>
            <option value="PENDING">CHỜ CHẠY</option>
          </select>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm mã ID hoặc kịch bản..."
              className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Test Cases Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Mã Test</th>
                <th className="py-3 px-4">Nhóm</th>
                <th className="py-3 px-4">Kịch bản kiểm thử</th>
                <th className="py-3 px-4">Chế độ</th>
                <th className="py-3 px-4">Mức độ</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((tc) => {
                const isOpen = expandedId === tc.id;
                return (
                  <React.Fragment key={tc.id}>
                    <tr className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                        {tc.id}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {CATEGORY_LABELS_VI[tc.category]}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900 max-w-sm">
                        <button
                          onClick={() => setExpandedId(isOpen ? null : tc.id)}
                          className="text-left hover:text-indigo-600 flex items-center gap-1.5"
                        >
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <span>{tc.scenario}</span>
                        </button>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                            tc.executionMode === 'REAL_ENGINE'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : tc.executionMode === 'DEMO_FIXTURE'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-purple-50 text-purple-700 border-purple-200'
                          }`}
                        >
                          {tc.executionMode === 'REAL_ENGINE'
                            ? 'ENGINE THẬT'
                            : tc.executionMode === 'DEMO_FIXTURE'
                              ? 'MẪU DEMO'
                              : 'GIẢ LẬP'}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <SeverityBadge severity={tc.severity} />
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <TestStatusBadge status={tc.status} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => runSingleTest(tc.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold transition"
                        >
                          <Play className="w-3 h-3 fill-current" /> Chạy
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-slate-50/70">
                        <td colSpan={7} className="p-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                            <div className="bg-white p-3 rounded-lg border border-slate-200">
                              <div className="font-semibold text-slate-800">Yêu cầu đầu vào</div>
                              <p className="text-slate-600 mt-1">{tc.inputRequirements}</p>
                              <div className="font-semibold text-slate-800 mt-2">Điều kiện tiên quyết</div>
                              <p className="text-slate-600 mt-0.5">{tc.preconditions}</p>
                            </div>
                            <div className="bg-white p-3 rounded-lg border border-slate-200">
                              <div className="font-semibold text-slate-800">Các bước kiểm thử</div>
                              <ol className="list-decimal pl-4 mt-1 space-y-1 text-slate-600">
                                {tc.steps.map((s, idx) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ol>
                            </div>
                            <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1.5">
                              <div>
                                <span className="font-semibold text-slate-800">Kết quả kỳ vọng: </span>
                                <span className="text-slate-600">{tc.expectedResult}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-slate-800">Kết quả thực tế: </span>
                                <span className="text-slate-900 font-medium">{tc.actualResult}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-slate-800">Bằng chứng: </span>
                                <span className="text-slate-600">{tc.evidence}</span>
                              </div>
                              <div className="text-[11px] font-mono text-slate-500">
                                Mốc thời gian: {tc.timestamp}{' '}
                                {tc.lastRunAt && `• Chạy lúc: ${new Date(tc.lastRunAt).toLocaleTimeString('vi-VN')}`}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Custom Test Case Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Tạo Test Case QA Tùy Chỉnh</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCustom} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Mã Test Case *</label>
                  <input
                    required
                    value={customForm.id}
                    onChange={(e) => setCustomForm({ ...customForm, id: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Nhóm kiểm thử</label>
                  <select
                    value={customForm.category}
                    onChange={(e) =>
                      setCustomForm({ ...customForm, category: e.target.value as TestCaseCategory })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {CATEGORY_LABELS_VI[c]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Kịch bản kiểm thử *</label>
                <input
                  required
                  value={customForm.scenario}
                  onChange={(e) => setCustomForm({ ...customForm, scenario: e.target.value })}
                  placeholder="VD: Kiểm tra phụ đề tiếng Việt có nằm trong vùng an toàn TikTok"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Mức độ nghiêm trọng</label>
                  <select
                    value={customForm.severity}
                    onChange={(e) => setCustomForm({ ...customForm, severity: e.target.value as Severity })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
                  >
                    <option value="critical">Nghiêm trọng</option>
                    <option value="high">Cao</option>
                    <option value="medium">Trung bình</option>
                    <option value="low">Thấp</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Mốc thời gian mục tiêu</label>
                  <input
                    value={customForm.timestamp}
                    onChange={(e) => setCustomForm({ ...customForm, timestamp: e.target.value })}
                    placeholder="00:10"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Yêu cầu đầu vào</label>
                <input
                  value={customForm.inputRequirements}
                  onChange={(e) => setCustomForm({ ...customForm, inputRequirements: e.target.value })}
                  placeholder="VD: Video 15s tỉ lệ 9:16 có phụ đề phía dưới"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Các bước kiểm thử (mỗi bước 1 dòng)</label>
                <textarea
                  rows={3}
                  value={customForm.steps}
                  onChange={(e) => setCustomForm({ ...customForm, steps: e.target.value })}
                  placeholder={'Tải video lên trong Studio\nMở trình soi khung hình ở cảnh cuối\nKiểm tra lề vùng an toàn'}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Kết quả kỳ vọng</label>
                <input
                  value={customForm.expectedResult}
                  onChange={(e) => setCustomForm({ ...customForm, expectedResult: e.target.value })}
                  placeholder="VD: Điểm độ dễ đọc chữ >= 4/5"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
                >
                  Tạo Test Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
