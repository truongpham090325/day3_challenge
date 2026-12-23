import React from 'react';
import { BookOpen, CheckCircle2, Cpu, Presentation, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SourceBadge } from '../components/ui/Badges';

const ARCHITECTURE_HONESTY_MATRIX = [
  {
    component: 'Metadata Video & Quy tắc nền tảng',
    tech: 'HTML5 <video> API + Bộ quy tắc TypeScript xác định',
    status: 'RULE_ENGINE' as const,
    purpose: 'Trích xuất độ phân giải, tỷ lệ khung hình, thời lượng thật và đối chiếu chuẩn TikTok/Reels/YouTube.',
    limitation: 'Phụ thuộc vào các codec trình duyệt hỗ trợ (H.264 MP4, WebM, MOV hỗ trợ trên trình duyệt).',
  },
  {
    component: 'Tách khung hình & Engine Thị giác máy tính (CV)',
    tech: 'HTML5 Canvas 2D ImageData (Laplacian Variance, Rec.709 Luminance, So khớp màu Redmean RGB, Frame Delta)',
    status: 'LOCAL_CV_ENGINE' as const,
    purpose: 'Đo thật độ sắc nét, độ ổn định ánh sáng, tỷ lệ khớp bảng màu thương hiệu và phát hiện khung hình nhiễu.',
    limitation: 'CV mức pixel chưa thể tự đọc chính tả chữ logo bị méo hay cảm thụ chiều sâu câu chuyện.',
  },
  {
    component: 'Phân tích kỹ thuật âm thanh (Audio DSP)',
    tech: 'Web Audio API (AudioContext.decodeAudioData)',
    status: 'WEB_AUDIO_ENGINE' as const,
    purpose: 'Phát hiện mất âm thanh, đo âm lượng RMS dBFS, tỷ lệ vỡ tiếng (clipping), khoảng lặng, dải động và lệch đồng bộ A/V.',
    limitation: 'Ước lượng vùng giọng nói dùng chỉ số tần suất cắt không (ZCR) thay vì mô hình nhận diện giọng nói Whisper đầy đủ.',
  },
  {
    component: 'Đánh giá ngữ nghĩa Logo / CTA / Kịch bản',
    tech: 'Lớp suy luận cục bộ minh bạch (Thiết kế sẵn cổng cắm Vision LLM / OCR / Whisper)',
    status: 'SIMULATED_LLM_JUDGE' as const,
    purpose: 'Cung cấp tín hiệu đánh giá ngữ nghĩa có cấu trúc và JSON phản hồi Agent ngay cả khi chạy offline không cần API key trả phí.',
    limitation: 'Cần kết nối Gemini 2.5 Pro / GPT-4o Vision + Whisper API ở môi trường Production để đọc OCR chính xác từng ký tự.',
  },
];

export const DocsView: React.FC = () => {
  const { setPresentationMode } = useApp();

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Báo Cáo Nghiên Cứu, Kiến Trúc Kỹ Thuật &amp; Phương Pháp Luận
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Toàn bộ tài liệu nghiên cứu và quyết định thiết kế được tích hợp trực tiếp trong website — minh bạch, có bằng chứng và sẵn sàng thuyết trình.
          </p>
        </div>
        <button
          onClick={() => setPresentationMode(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold self-start"
        >
          <Presentation className="w-4 h-4" /> Mở Chế Độ Thuyết Trình Mentor
        </button>
      </div>

      {/* 1. Executive Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">1. Tóm Tắt Điều Hành &amp; Định Nghĩa Bài Toán</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Các mô hình AI tạo video ngày nay có thể dựng nên những thước phim rất bắt mắt, nhưng đội ngũ Marketing vẫn phải loại bỏ tỷ lệ lớn sản phẩm trước khi chạy quảng cáo. Nguyên nhân cốt lõi là{' '}
          <strong>sự lệch pha chỉ số</strong>: các thước đo thẩm mỹ thuần túy không phát hiện được những lỗi chí mạng về thương hiệu như sai chính tả logo, biến dạng bao bì sản phẩm, thiếu CTA, vỡ tiếng hoặc sai tỷ lệ nền tảng.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900">ĐÁNH GIÁ (EVALUATE)</div>
            <p className="text-slate-600 mt-1">
              Kết hợp khung 6 nhóm tiêu chí có trọng số tùy chỉnh với cổng chặn lỗi nghiêm trọng (CR-01 đến CR-06) để điểm hình ảnh cao không bao giờ che lấp lỗi thương hiệu.
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900">GIẢI THÍCH (EXPLAIN)</div>
            <p className="text-slate-600 mt-1">
              Gắn mọi điểm trừ và lý do từ chối với mốc thời gian cụ thể, thông số khung hình trích xuất, chỉ số âm thanh dBFS/clipping và mã quy tắc vi phạm.
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900">CẢI TIẾN (IMPROVE)</div>
            <p className="text-slate-600 mt-1">
              Xuất gói phản hồi JSON chuẩn máy đọc hướng thẳng về từng module của AI Video Agent và kiểm chứng hiệu quả chỉnh sửa bằng so sánh Trước/Sau.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Architecture Honesty Matrix */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">
            2. Kiến Trúc Kỹ Thuật &amp; Bảng Minh Bạch Thật / Giả Lập
          </h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Cam kết không &quot;làm màu AI&quot;: mọi thành phần trong BrandEval AI đều công khai rõ phương thức thực thi thực tế và giới hạn kỹ thuật:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-2.5 px-3">Thành phần</th>
                <th className="py-2.5 px-3">Công nghệ triển khai</th>
                <th className="py-2.5 px-3">Trạng thái</th>
                <th className="py-2.5 px-3">Mục đích &amp; Giới hạn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ARCHITECTURE_HONESTY_MATRIX.map((row) => (
                <tr key={row.component}>
                  <td className="py-3 px-3 font-semibold text-slate-900 align-top">{row.component}</td>
                  <td className="py-3 px-3 text-slate-700 align-top">{row.tech}</td>
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <SourceBadge source={row.status} />
                  </td>
                  <td className="py-3 px-3 text-slate-600 align-top space-y-1">
                    <div>{row.purpose}</div>
                    <div className="text-[11px] text-amber-800">
                      <strong>Giới hạn:</strong> {row.limitation}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Validation Philosophy */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">
            3. Phương Pháp Kiểm Định &amp; Triết Lý Rủi Ro Bất Đối Xứng
          </h2>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          Trong QA quảng cáo, sai lầm có chi phí bất đối xứng: một ca <strong>Dương Tính Giả (False Positive)</strong> — duyệt nhầm video lỗi logo hoặc sai tuyên bố lên kênh trả phí — làm tổn hại uy tín thương hiệu và đốt ngân sách, trong khi một ca <strong>Âm Tính Giả</strong> chỉ tốn thêm 1 vòng chỉnh sửa ngắn. Do đó BrandEval AI tối ưu kiểm định theo:
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 pt-1">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span><strong>KPI An toàn chính:</strong> Precision Xuất bản cao &amp; Tỷ lệ Dương tính giả (FPR → 0%)</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span><strong>Chỉ số đồng thuận:</strong> Cohen&apos;s Kappa (κ) 3 lớp &amp; Ma trận nhầm lẫn</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span><strong>Chỉ số hiệu chuẩn:</strong> Sai số tuyệt đối trung bình (MAE) trên thang 0–100</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span><strong>QA kỹ thuật:</strong> 26 Test Case tự động + 6 bài kiểm thử biên độ tin cậy</span>
          </li>
        </ul>
      </div>

      {/* 4. Limitations & Roadmap */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-900">4. Giới Hạn Hiện Tại &amp; Lộ Trình Nâng Cấp Production</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
          <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200 space-y-1.5">
            <div className="font-bold text-amber-900">Giới hạn bản chạy cục bộ hiện tại</div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Không dùng server FFmpeg nên phụ thuộc các codec video mà trình duyệt giải mã được (MP4 H.264, WebM, MOV phổ thông).</li>
              <li>Kiểm tra ngữ nghĩa sâu (OCR từng ký tự logo, lời thoại CTA, đánh giá câu chuyện) đang chạy bằng lớp heuristic/mẫu minh bạch khi chưa gắn API key.</li>
              <li>Lưu trữ lịch sử trên trình duyệt (localStorage) giới hạn khoảng 20 lượt chạy kèm ảnh thu nhỏ.</li>
            </ul>
          </div>
          <div className="p-4 rounded-lg bg-indigo-50/70 border border-indigo-200 space-y-1.5">
            <div className="font-bold text-indigo-900">Lộ trình nâng cấp Giai đoạn 2</div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Kết nối Gemini 2.5 Pro / GPT-4o Vision API để quét OCR logo chính xác từng pixel và tính tương đồng CLIP với ảnh sản phẩm gốc.</li>
              <li>Tích hợp Whisper ASR để chuyển giọng nói thành văn bản và kiểm tra tự động slogan / từ ngữ cấm.</li>
              <li>Gắn Webhook gửi thẳng gói JSON phản hồi về bộ điều phối AI Video Agent để tự động sửa cảnh lỗi.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
