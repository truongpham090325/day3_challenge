import React, { useMemo } from 'react';
import { BarChart3, Lightbulb, ShieldAlert, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DimensionKey } from '../types';

const DIM_LABELS: Record<DimensionKey, string> = {
  brand: 'Nhất quán thương hiệu',
  creative: 'Chất lượng sáng tạo',
  visual: 'Hình ảnh & Kỹ thuật',
  marketing: 'Hiệu quả Marketing',
  audio: 'Chất lượng âm thanh',
  platform: 'Tuân thủ nền tảng',
};

const GENERATOR_PLAYBOOK = [
  {
    lever: 'Mẫu Prompt & Cấu Trúc Storyboard',
    failurePattern: 'Thiếu CTA, Hook 0–3s yếu, Thiếu Slogan bắt buộc',
    engineeringFix:
      'Ép cấu trúc kịch bản JSON 3 nhịp trước khi tạo video: Nhịp 1 (0–3s hành động thu hút), Nhịp 2 (3–11s lợi ích sản phẩm), Nhịp 3 (11–15s slogan bắt buộc + nút CTA).',
  },
  {
    lever: 'Ảnh Tham Chiếu & Điều Kiện Hóa (IP-Adapter / I2V)',
    failurePattern: 'Sản phẩm biến dạng, Lệch bảng màu thương hiệu, Trôi nhận diện',
    engineeringFix:
      'Chuyển các cảnh cận sản phẩm từ Text-to-Video sang Image-to-Video khóa theo ảnh packshot chuẩn studio; cố định mã màu hex trong LUT.',
  },
  {
    lever: 'Bộ Ghép Hậu Kỳ Xác Định (Compositor)',
    failurePattern: 'Logo AI sai chữ (CR-01), Chữ khó đọc, Lỗi vùng an toàn UI',
    engineeringFix:
      'Không để model diffusion tự vẽ logo hay chữ pháp lý. Chèn logo SVG/PNG chính thức và typography bằng mã nguồn hậu kỳ nằm gọn trong vùng an toàn.',
  },
  {
    lever: 'Pipeline Xử Lý & Cân Bằng Âm Thanh',
    failurePattern: 'Vỡ tiếng (Clipping), Nhạc nền át giọng, Video câm, Lệch A/V',
    engineeringFix:
      'Bắt buộc chuẩn hóa âm lượng EBU R128 (-14 LUFS), đặt limiter -1 dBTP và tự động hạ nhạc nền -8 dB (sidechain ducking) mỗi khi có giọng đọc TTS.',
  },
  {
    lever: 'Tham Số Sinh Video & Chọn Model',
    failurePattern: 'Khung hình mờ, Nhấp nháy ánh sáng (Flicker), Méo tay/vật thể',
    engineeringFix:
      'Giảm motion bucket ở cảnh cận sản phẩm, chạy bộ nâng nét 2x Super-Resolution + khử nhấp nháy, và định tuyến cảnh có bàn tay cầm sản phẩm sang model có độ ổn định cao hơn.',
  },
];

export const FailureAnalyticsView: React.FC = () => {
  const { runs, launchOneClickDemo } = useApp();

  const analytics = useMemo(() => {
    if (runs.length === 0) return null;

    const categoryCounts: Record<DimensionKey, number> = {
      brand: 0,
      creative: 0,
      visual: 0,
      marketing: 0,
      audio: 0,
      platform: 0,
    };
    const criticalCounts = new Map<string, number>();
    const actionCounts = new Map<string, number>();
    const dimSums: Record<DimensionKey, number[]> = {
      brand: [],
      creative: [],
      visual: [],
      marketing: [],
      audio: [],
      platform: [],
    };

    runs.forEach((run) => {
      run.dimensionScores.forEach((d) => dimSums[d.key].push(d.score));
      run.issues.forEach((iss) => {
        categoryCounts[iss.dimension]++;
        actionCounts.set(iss.recommendedAction, (actionCounts.get(iss.recommendedAction) || 0) + 1);
      });
      run.criticalFailures.forEach((cf) => {
        const key = `${cf.criticalRuleId || 'CR'}: ${cf.issue}`;
        criticalCounts.set(key, (criticalCounts.get(key) || 0) + 1);
      });
    });

    const avgByDim = (Object.keys(dimSums) as DimensionKey[]).map((k) => {
      const arr = dimSums[k];
      const avg = arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
      return { key: k, label: DIM_LABELS[k], avg, issueCount: categoryCounts[k] };
    });

    const topActions = Array.from(actionCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const criticalDist = Array.from(criticalCounts.entries()).sort((a, b) => b[1] - a[1]);

    return { avgByDim, topActions, criticalDist };
  }, [runs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Phân Tích Lỗi Hệ Thống &amp; Định Hướng Cải Tiến Generator</h1>
        <p className="text-sm text-slate-600 mt-1">
          Chuyển hóa các lỗi lặp lại thành cải tiến kỹ thuật cụ thể cho prompt, ảnh tham chiếu, thông số sinh và quy trình hậu kỳ của AI Video Agent.
        </p>
      </div>

      {!analytics ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
          <h2 className="text-base font-bold text-slate-900">Chưa Có Dữ Liệu Đánh Giá Để Phân Tích</h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Hãy đánh giá video hoặc chạy Chế độ Demo 1-Click để hệ thống tổng hợp biểu đồ lỗi phổ biến, phân bố lỗi nghiêm trọng và điểm trung bình từng nhóm.
          </p>
          <button
            onClick={launchOneClickDemo}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
          >
            Chạy Demo 1-Click
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              Điểm Trung Bình &amp; Tần Suất Lỗi Theo Nhóm ({runs.length} lượt chạy)
            </h2>
            <div className="space-y-3">
              {analytics.avgByDim.map((d) => (
                <div key={d.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{d.label}</span>
                    <span className="font-mono text-slate-600">
                      TB: <strong>{d.avg}/100</strong> • {d.issueCount} lỗi
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-2.5 rounded-full ${
                        d.avg >= 80 ? 'bg-emerald-500' : d.avg >= 65 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${d.avg}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                Phân Bố Lỗi Nghiêm Trọng
              </h2>
              {analytics.criticalDist.length === 0 ? (
                <p className="text-xs text-slate-500">Không ghi nhận lỗi nghiêm trọng nào trong các lượt chạy hiện tại.</p>
              ) : (
                <div className="space-y-2">
                  {analytics.criticalDist.map(([name, count]) => (
                    <div
                      key={name}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs"
                    >
                      <span className="font-medium text-rose-900">{name}</span>
                      <span className="font-mono font-bold text-rose-800 bg-white px-2 py-0.5 rounded border border-rose-200">
                        {count} lần
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                Đề Xuất Cải Tiến Xuất Hiện Nhiều Nhất
              </h2>
              {analytics.topActions.length === 0 ? (
                <p className="text-xs text-slate-500">Chưa có đề xuất cải tiến nào được ghi nhận.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {analytics.topActions.map(([action, count], idx) => (
                    <li
                      key={idx}
                      className="flex items-start justify-between gap-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      <span className="text-slate-700">{action}</span>
                      <span className="font-mono font-semibold text-indigo-700 shrink-0">{count} lần</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Generator Engineering Playbook */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-indigo-600" />
            Cẩm Nang Kỹ Thuật: Dùng Dữ Liệu Lỗi Để Nâng Cấp AI Video Agent
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hệ thống đánh giá chỉ thực sự có giá trị khi giúp cải thiện chính bộ sinh video, thay vì chỉ chấm điểm thụ động.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GENERATOR_PLAYBOOK.map((item) => (
            <div key={item.lever} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-indigo-700 uppercase tracking-wide">{item.lever}</div>
              <div className="text-[11px] font-semibold text-rose-700">
                Kích hoạt khi gặp: {item.failurePattern}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{item.engineeringFix}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
