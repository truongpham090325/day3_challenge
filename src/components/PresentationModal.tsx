import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { NavSection, useApp } from '../context/AppContext';

interface Slide {
  tag: string;
  title: string;
  subtitle: string;
  bullets: string[];
  actionLabel?: string;
  actionSection?: NavSection;
}

const SLIDES: Slide[] = [
  {
    tag: '01 / VẤN ĐỀ CỐT LÕI',
    title: 'Vì sao Video AI đẹp mắt vẫn bị loại khi chạy quảng cáo?',
    subtitle: 'Cần tách biệt giữa "thẩm mỹ hình ảnh" và "sẵn sàng xuất bản thương mại".',
    bullets: [
      'Video đẹp nhưng sai logo, lệch màu thương hiệu, thiếu CTA hoặc vỡ tiếng không thể chạy trả phí.',
      'Chấm điểm trung bình đơn thuần dễ bỏ lọt lỗi nghiêm trọng (điểm hình ảnh 90 vẫn kéo trung bình lên cao).',
      'BrandEval AI giải quyết 3 trụ cột: ĐÁNH GIÁ chính xác — GIẢI THÍCH có bằng chứng — CẢI TIẾN AI Video Agent.',
    ],
    actionLabel: 'Về Tổng quan & 4 Kịch bản',
    actionSection: 'overview',
  },
  {
    tag: '02 / KHUNG ĐÁNH GIÁ & CỔNG CHẶN',
    title: '6 Nhóm Tiêu Chí Trọng Số + Cổng Chặn Lỗi Nghiêm Trọng (CR-01..06)',
    subtitle: 'Điểm cao không bao giờ được phép che lấp lỗi thương hiệu chí mạng.',
    bullets: [
      '6 nhóm: Nhất quán thương hiệu (25%), Sáng tạo (20%), Hình ảnh & Kỹ thuật (20%), Marketing (15%), Âm thanh (10%), Chuẩn nền tảng (10%).',
      'Nếu vi phạm lỗi nghiêm trọng (sai logo, sai sản phẩm, mất tiếng/vỡ tiếng nặng), hệ thống ép trạng thái TỪ CHỐI ngay lập tức.',
      'Minh bạch 100%: Gắn nhãn rõ phần nào chạy thuật toán CV/Audio thật, phần nào là lớp ngữ nghĩa giả lập khi chưa gắn API LLM.',
    ],
    actionLabel: 'Xem Khung tiêu chí & Kiến trúc',
    actionSection: 'framework',
  },
  {
    tag: '03 / ENGINE CHẠY THẬT TRÊN TRÌNH DUYỆT',
    title: 'Upload Video Thật → Đo Pixel CV & Âm Thanh DSP Trực Tiếp',
    subtitle: 'Không chỉ là bản vẽ lý thuyết — có thể tải ngay video từ dream.vita.day vào kiểm tra.',
    bullets: [
      'Canvas 2D CV: Tự tách khung hình, tính độ sắc nét Laplacian, độ sáng Rec.709 và % khớp mã màu hex thương hiệu.',
      'Web Audio DSP: Giải mã luồng tiếng thật để đo RMS dBFS, tỷ lệ vỡ tiếng (clipping), khoảng lặng và lệch A/V.',
      'Rule Engine: Kiểm tra tỷ lệ khung hình (9:16, 16:9, 1:1), độ phân giải và thời lượng chuẩn nền tảng.',
    ],
    actionLabel: 'Mở Phòng thử nghiệm Video',
    actionSection: 'studio',
  },
  {
    tag: '04 / GIẢI THÍCH THEO TỪNG GIÂY & PHẢN HỒI JSON',
    title: 'Soi Khung Hình Theo Timeline & Xuất Chỉ Thị Cho AI Agent',
    subtitle: 'Sửa đúng giây bị lỗi thay vì tạo lại cả video tốn chi phí.',
    bullets: [
      'Thanh timeline Xanh / Vàng / Đỏ chỉ rõ giây nào bị lỗi, kèm ảnh khung hình và thông số đo trực tiếp.',
      'Tự động sinh gói JSON chuẩn hóa (lỗi, mức độ, mốc thời gian, bằng chứng, hành động đề xuất) gửi về AI Video Agent.',
    ],
    actionLabel: 'Xem Kết quả & Soi khung hình',
    actionSection: 'results',
  },
  {
    tag: '05 / KIỂM ĐỊNH KHOA HỌC & CẢI TIẾN VÒNG KÍN',
    title: 'Đo Độ Tin Cậy (FPR → 0%) & Kiểm Chứng Trước / Sau',
    subtitle: 'Chỉ công nhận AI Agent cải tiến khi bản sửa đã được đánh giá lại thực tế.',
    bullets: [
      'Đối chiếu AI với đánh giá chuyên gia (Accuracy, Precision, Cohen’s Kappa, MAE), ưu tiên giảm tối đa Dương Tính Giả (duyệt nhầm video lỗi).',
      'So sánh trực tiếp Trước vs Sau (ví dụ Kịch bản A → A Đã Sửa) để đo mức tăng điểm và số lỗi nghiêm trọng đã triệt tiêu.',
      'Chuyển hóa lỗi lặp lại thành Cẩm nang kỹ thuật: khóa logo ở hậu kỳ, chuẩn hóa âm lượng -14 LUFS và khóa kịch bản 3 nhịp.',
    ],
    actionLabel: 'Xem Kiểm định & Cải tiến',
    actionSection: 'improvement',
  },
];

export const PresentationModal: React.FC = () => {
  const { presentationMode, setPresentationMode, setActiveSection, launchOneClickDemo, demoLoaded } = useApp();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!presentationMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPresentationMode(false);
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(SLIDES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presentationMode, setPresentationMode]);

  if (!presentationMode) return null;

  const slide = SLIDES[idx];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 text-white flex flex-col justify-between p-6 md:p-12">
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
            BRANDEVAL AI • THUYẾT TRÌNH MENTOR (5 SLIDE)
          </span>
          <span className="text-xs font-mono text-slate-400">
            Slide {idx + 1} / {SLIDES.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!demoLoaded && (
            <button
              onClick={launchOneClickDemo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Nạp sẵn Demo
            </button>
          )}
          <button
            onClick={() => setPresentationMode(false)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            title="Thoát (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="max-w-4xl w-full mx-auto space-y-6 my-auto">
        <div className="text-xs font-mono font-bold tracking-widest text-indigo-400">{slide.tag}</div>
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">{slide.title}</h2>
        <p className="text-base md:text-lg text-slate-300">{slide.subtitle}</p>

        <ul className="space-y-3.5 pt-2">
          {slide.bullets.map((b, i) => (
            <li
              key={i}
              className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-sm md:text-base text-slate-200 leading-relaxed"
            >
              <span className="w-6 h-6 rounded-full bg-indigo-600/30 border border-indigo-400/40 text-indigo-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ul>

        {slide.actionSection && (
          <div className="pt-2">
            <button
              onClick={() => {
                setActiveSection(slide.actionSection!);
                setPresentationMode(false);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
            >
              {slide.actionLabel} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between max-w-5xl w-full mx-auto pt-4 border-t border-slate-800">
        <button
          disabled={idx === 0}
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-sm font-medium"
        >
          <ChevronLeft className="w-4 h-4" /> Trước
        </button>

        <div className="flex items-center gap-1.5">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`h-2 rounded-full transition-all ${
                i === idx ? 'w-8 bg-indigo-500' : 'w-2 bg-slate-700 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>

        <button
          disabled={idx === SLIDES.length - 1}
          onClick={() => setIdx((i) => Math.min(SLIDES.length - 1, i + 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 text-sm font-semibold"
        >
          Tiếp theo <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
