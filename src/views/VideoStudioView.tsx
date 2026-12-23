import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Film,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CRITICAL_RULES, PLATFORM_SPECS } from '../data/framework';
import { BrandProfile, DimensionKey, TargetPlatform } from '../types';
import { extractVideoFramesAndMetadata } from '../engine/videoProcessor';
import { analyzeAudioFromFile } from '../engine/audioAnalysis';
import { evaluateCreative } from '../engine/scoringEngine';
import { DEMO_SCENARIOS, runDemoScenarioEvaluation } from '../engine/demoFixtures';
import { DECISION_LABELS_VI, SourceBadge } from '../components/ui/Badges';

const DIMENSION_LABELS: Record<DimensionKey, string> = {
  brand: 'Nhất quán thương hiệu',
  creative: 'Chất lượng sáng tạo',
  visual: 'Hình ảnh & Kỹ thuật',
  marketing: 'Hiệu quả Marketing',
  audio: 'Chất lượng âm thanh',
  platform: 'Tuân thủ nền tảng',
};

export const VideoStudioView: React.FC = () => {
  const {
    brands,
    selectedBrand,
    setSelectedBrandId,
    addBrand,
    evalConfig,
    setEvalConfig,
    resetEvalConfig,
    addRun,
    setActiveRunId,
    setActiveSection,
    showToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMeta, setPreviewMeta] = useState<{
    duration: number;
    width: number;
    height: number;
    aspect: string;
  } | null>(null);
  const [selectedDemoId, setSelectedDemoId] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressStage, setProgressStage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showBrandModal, setShowBrandModal] = useState(false);
  const [brandForm, setBrandForm] = useState({
    name: '',
    logoText: '',
    slogan: '',
    primary1: '#2563EB',
    primary2: '#F59E0B',
    secondary1: '#F8FAFC',
    productName: '',
    targetAudience: '',
    campaignObjective: '',
    mandatoryMessages: '',
    forbiddenElements: '',
  });

  const weightSum = useMemo(() => {
    return (Object.keys(evalConfig.weights) as DimensionKey[]).reduce(
      (acc, k) => acc + (evalConfig.enabledDimensions[k] ? evalConfig.weights[k] : 0),
      0
    );
  }, [evalConfig]);

  const handleFileChange = (file: File | null) => {
    setErrorMsg(null);
    setSelectedDemoId(null);
    if (!file) return;

    const validExt = /\.(mp4|mov|webm|m4v)$/i.test(file.name);
    if (!file.type.startsWith('video/') && !validExt) {
      setErrorMsg('Định dạng tệp không được hỗ trợ. Vui lòng tải lên tệp video MP4, MOV hoặc WebM.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(url);
    setPreviewMeta(null);
  };

  const handleVideoLoadedMeta = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    const w = v.videoWidth;
    const h = v.videoHeight;
    const r = w && h ? w / h : 0;
    const aspect =
      Math.abs(r - 9 / 16) < 0.06
        ? '9:16'
        : Math.abs(r - 16 / 9) < 0.08
          ? '16:9'
          : Math.abs(r - 1) < 0.06
            ? '1:1'
            : `${w}:${h}`;
    setPreviewMeta({
      duration: Math.round(v.duration * 10) / 10,
      width: w,
      height: h,
      aspect,
    });
  };

  const handleRunEvaluation = async () => {
    setErrorMsg(null);
    if (!selectedFile && !selectedDemoId) {
      setErrorMsg('Vui lòng tải lên một tệp video HOẶC chọn một kịch bản Demo ở bên dưới trước khi chạy.');
      return;
    }

    setIsEvaluating(true);
    setProgressPct(10);

    try {
      if (selectedDemoId) {
        const spec = DEMO_SCENARIOS.find((s) => s.id === selectedDemoId);
        if (!spec) throw new Error('Không tìm thấy kịch bản Demo đã chọn.');
        setProgressStage('Đang dựng khung hình & chạy phân tích CV trên Canvas 2D...');
        setProgressPct(45);
        await new Promise((r) => setTimeout(r, 250));
        setProgressStage('Đang tính điểm trọng số & kiểm tra cổng lỗi nghiêm trọng...');
        setProgressPct(85);
        const run = runDemoScenarioEvaluation(spec, selectedBrand, evalConfig);
        addRun(run);
        setActiveRunId(run.id);
        setProgressPct(100);
        setActiveSection('results');
        showToast(`Hoàn tất đánh giá: ${DECISION_LABELS_VI[run.decision]} (${run.overallScore}/100)`);
      } else if (selectedFile) {
        setProgressStage('Đang đọc metadata video & trích xuất khung hình...');
        const { metadata, frames } = await extractVideoFramesAndMetadata(
          selectedFile,
          selectedBrand,
          evalConfig.sampleFrameCount,
          (pct, stage) => {
            setProgressPct(pct);
            setProgressStage(stage);
          }
        );

        setProgressPct(72);
        setProgressStage('Đang phân tích luồng âm thanh qua Web Audio API DSP...');
        const audio = await analyzeAudioFromFile(selectedFile, metadata.duration);
        metadata.hasAudio = audio.hasAudio;

        setProgressPct(90);
        setProgressStage('Đang chấm điểm, kiểm tra quy tắc chặn & tạo phản hồi AI Agent...');
        const run = evaluateCreative({
          videoName: selectedFile.name,
          isDemo: false,
          brand: selectedBrand,
          config: evalConfig,
          metadata,
          frames,
          audio,
        });

        addRun(run);
        setActiveRunId(run.id);
        setProgressPct(100);
        setActiveSection('results');
        showToast(`Đã đánh giá video thật: ${DECISION_LABELS_VI[run.decision]} (${run.overallScore}/100)`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Đã xảy ra lỗi khi đánh giá video.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleCreateBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandForm.name.trim()) return;
    const newBrand: BrandProfile = {
      id: `brand-${Date.now().toString(36)}`,
      name: brandForm.name.trim(),
      tagline: brandForm.slogan.trim() || 'Slogan thương hiệu',
      description: `Hồ sơ thương hiệu tùy chỉnh cho ${brandForm.name.trim()}.`,
      logoText: (brandForm.logoText.trim() || brandForm.name.trim()).toUpperCase(),
      logoPrimaryColor: brandForm.primary1,
      logoAccentColor: brandForm.primary2,
      primaryColors: [brandForm.primary1, brandForm.primary2],
      secondaryColors: [brandForm.secondary1],
      fonts: ['Inter Bold', 'Inter Regular'],
      slogan: brandForm.slogan.trim() || `${brandForm.name.trim()} Official`,
      productName: brandForm.productName.trim() || `Sản phẩm chủ lực ${brandForm.name.trim()}`,
      productDescription: brandForm.productName.trim() || 'Mô tả bao bì sản phẩm tham chiếu',
      targetAudience: brandForm.targetAudience.trim() || 'Khách hàng trẻ yêu công nghệ (18–35 tuổi)',
      campaignObjective: brandForm.campaignObjective.trim() || 'Tăng nhận diện và tỷ lệ chuyển đổi mua hàng',
      mandatoryMessages: brandForm.mandatoryMessages
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      forbiddenElements: brandForm.forbiddenElements
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      defaultPlatform: evalConfig.targetPlatform,
      isDemoSample: false,
    };
    addBrand(newBrand);
    setShowBrandModal(false);
    setBrandForm({
      name: '',
      logoText: '',
      slogan: '',
      primary1: '#2563EB',
      primary2: '#F59E0B',
      secondary1: '#F8FAFC',
      productName: '',
      targetAudience: '',
      campaignObjective: '',
      mandatoryMessages: '',
      forbiddenElements: '',
    });
  };

  const selectedDemoSpec = DEMO_SCENARIOS.find((s) => s.id === selectedDemoId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Phòng Thử Nghiệm Video (Video Testing Studio)</h1>
        <p className="text-sm text-slate-600 mt-1">
          Tải lên video MP4/MOV/WebM thật (ví dụ video vừa tạo từ dream.vita.day) để phân tích Canvas CV + Web Audio trực tiếp, hoặc chọn kịch bản Demo mẫu.
        </p>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN */}
        <div className="xl:col-span-7 space-y-5">
          {/* A. Video Upload Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">A. Tải Video Đầu Vào &amp; Thông Số</h2>
              <div className="flex items-center gap-1.5">
                <SourceBadge source="LOCAL_CV_ENGINE" />
                <SourceBadge source="WEB_AUDIO_ENGINE" />
              </div>
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0] || null);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-indigo-400 rounded-xl p-6 text-center cursor-pointer bg-slate-50/70 hover:bg-indigo-50/30 transition"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />
              <Upload className="w-7 h-7 text-indigo-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-800 mt-2">
                Kéo thả tệp MP4, MOV hoặc WebM vào đây, hoặc bấm để chọn tệp
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Xử lý 100% cục bộ trên trình duyệt — trích khung hình qua Canvas 2D, giải mã âm thanh qua Web Audio API.
              </p>
            </div>

            {selectedFile && previewUrl && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-900 text-white">
                <video
                  src={previewUrl}
                  controls
                  onLoadedMetadata={handleVideoLoadedMeta}
                  onError={() =>
                    setErrorMsg('Trình duyệt không thể xem trước codec video này. Vui lòng thử chuẩn H.264 MP4 hoặc WebM.')
                  }
                  className="w-full max-h-56 rounded-lg bg-black object-contain"
                />
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-300 font-mono text-[11px] uppercase">Tệp Video Thật</span>
                    <button
                      onClick={() => {
                        setSelectedFile(null);
                        setPreviewUrl(null);
                        setPreviewMeta(null);
                      }}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="font-semibold text-sm truncate">{selectedFile.name}</div>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-slate-300">
                    <div>
                      <span className="text-slate-500 block text-[10px]">DUNG LƯỢNG</span>
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">THỜI LƯỢNG</span>
                      {previewMeta ? `${previewMeta.duration} giây` : 'Đang đọc...'}
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">ĐỘ PHÂN GIẢI</span>
                      {previewMeta ? `${previewMeta.width}×${previewMeta.height}` : 'Đang đọc...'}
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">TỶ LỆ KHUNG HÌNH</span>
                      {previewMeta ? previewMeta.aspect : 'Đang đọc...'}
                    </div>
                  </div>
                  <div className="pt-2 text-[11px] text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sẵn sàng chạy đánh giá cục bộ
                  </div>
                </div>
              </div>
            )}

            {/* Demo Fixture Picker */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">
                  Hoặc chọn nhanh 1 trong 4 Kịch bản Demo Solara Citrus:
                </span>
                <SourceBadge source="DEMO_FIXTURE" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DEMO_SCENARIOS.filter((s) => !s.isRevised).map((spec) => (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                      setSelectedDemoId(spec.id);
                      setErrorMsg(null);
                    }}
                    className={`text-left p-2.5 rounded-lg border transition ${
                      selectedDemoId === spec.id
                        ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-indigo-700">{spec.code}</span>
                      <span className="text-[10px] text-slate-500">{spec.metadata.aspectRatioLabel} • {spec.metadata.duration}s</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900 mt-0.5 truncate">{spec.shortLabel}</div>
                  </button>
                ))}
              </div>
              {selectedDemoSpec && (
                <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <Film className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <span className="font-semibold">Đang chọn kịch bản mẫu: {selectedDemoSpec.code}</span> —{' '}
                    {selectedDemoSpec.description}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* B. Brand Guideline Selection */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">B. Hồ Sơ Bộ Nhận Diện Thương Hiệu</h2>
              <button
                type="button"
                onClick={() => setShowBrandModal(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <Plus className="w-3.5 h-3.5" /> Tạo thương hiệu mới
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {brands.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBrandId(b.id)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-2 transition ${
                    selectedBrand.id === b.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/10"
                    style={{ backgroundColor: b.logoPrimaryColor }}
                  />
                  {b.name}
                  {b.isDemoSample && (
                    <span className="text-[10px] font-mono text-slate-400">MẪU</span>
                  )}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900 text-sm">{selectedBrand.name}</span>
                  <span className="text-slate-500 ml-2">Logo: <strong className="font-mono">{selectedBrand.logoText}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[...selectedBrand.primaryColors, ...selectedBrand.secondaryColors].map((hex) => (
                    <span
                      key={hex}
                      title={hex}
                      className="w-5 h-5 rounded-md border border-slate-300 shadow-xs"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-slate-700">
                <div>
                  <span className="text-[10px] font-semibold uppercase text-slate-400 block">Slogan</span>
                  {selectedBrand.slogan}
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-slate-400 block">Sản phẩm chủ lực</span>
                  {selectedBrand.productName}
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-slate-400 block">Thông điệp bắt buộc</span>
                  {selectedBrand.mandatoryMessages.join(' • ') || 'Không có'}
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-slate-400 block">Yếu tố bị cấm</span>
                  {selectedBrand.forbiddenElements.slice(0, 2).join('; ') || 'Không có'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="xl:col-span-5 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" />
                C. Cấu Hình Đánh Giá
              </h2>
              <button
                type="button"
                onClick={resetEvalConfig}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nền tảng quảng cáo mục tiêu</label>
              <select
                value={evalConfig.targetPlatform}
                onChange={(e) =>
                  setEvalConfig((prev) => ({ ...prev, targetPlatform: e.target.value as TargetPlatform }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {(Object.keys(PLATFORM_SPECS) as TargetPlatform[]).map((k) => (
                  <option key={k} value={k}>
                    {PLATFORM_SPECS[k].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">Trọng số 6 nhóm tiêu chí</span>
                <span
                  className={`text-[11px] font-mono font-semibold ${
                    weightSum === 100 ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                >
                  Tổng: {weightSum}% {weightSum !== 100 && '(tự động chuẩn hóa)'}
                </span>
              </div>
              <div className="space-y-2">
                {(Object.keys(DIMENSION_LABELS) as DimensionKey[]).map((key) => (
                  <div key={key} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={evalConfig.enabledDimensions[key]}
                      onChange={(e) =>
                        setEvalConfig((prev) => ({
                          ...prev,
                          enabledDimensions: { ...prev.enabledDimensions, [key]: e.target.checked },
                        }))
                      }
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs text-slate-700 w-36 truncate">{DIMENSION_LABELS[key]}</span>
                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={5}
                      disabled={!evalConfig.enabledDimensions[key]}
                      value={evalConfig.weights[key]}
                      onChange={(e) =>
                        setEvalConfig((prev) => ({
                          ...prev,
                          weights: { ...prev.weights, [key]: Number(e.target.value) },
                        }))
                      }
                      className="flex-1 accent-indigo-600"
                    />
                    <span className="text-xs font-mono font-semibold text-slate-800 w-9 text-right">
                      {evalConfig.weights[key]}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Ngưỡng Sẵn sàng xuất bản
                </label>
                <input
                  type="number"
                  min={50}
                  max={98}
                  value={evalConfig.publishReadyThreshold}
                  onChange={(e) =>
                    setEvalConfig((prev) => ({
                      ...prev,
                      publishReadyThreshold: Math.max(50, Math.min(98, Number(e.target.value) || 80)),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Ngưỡng sàn Cần chỉnh sửa
                </label>
                <input
                  type="number"
                  min={20}
                  max={79}
                  value={evalConfig.needsRevisionThreshold}
                  onChange={(e) =>
                    setEvalConfig((prev) => ({
                      ...prev,
                      needsRevisionThreshold: Math.max(20, Math.min(79, Number(e.target.value) || 60)),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                  Quy tắc chặn lỗi nghiêm trọng
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={evalConfig.enableCriticalRules}
                    onChange={(e) =>
                      setEvalConfig((prev) => ({ ...prev, enableCriticalRules: e.target.checked }))
                    }
                    className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                  />
                  Đang bật
                </label>
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {CRITICAL_RULES.map((rule) => {
                  const checked = evalConfig.enabledCriticalRuleIds.includes(rule.id);
                  return (
                    <label
                      key={rule.id}
                      className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        disabled={!evalConfig.enableCriticalRules}
                        checked={checked}
                        onChange={(e) => {
                          setEvalConfig((prev) => ({
                            ...prev,
                            enabledCriticalRuleIds: e.target.checked
                              ? [...prev.enabledCriticalRuleIds, rule.id]
                              : prev.enabledCriticalRuleIds.filter((id) => id !== rule.id),
                          }));
                        }}
                        className="rounded border-slate-300 text-rose-600"
                      />
                      <span className="font-mono text-[11px] font-semibold text-rose-700">{rule.id}</span>
                      <span className="truncate">{rule.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200">
              <button
                type="button"
                disabled={isEvaluating}
                onClick={handleRunEvaluation}
                className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang đánh giá ({progressPct}%)...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    CHẠY ĐÁNH GIÁ NGAY
                  </>
                )}
              </button>

              {isEvaluating && (
                <div className="mt-3 space-y-1.5">
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-2 transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-600 text-center">{progressStage}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Brand Profile Modal */}
      {showBrandModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Tạo Hồ Sơ Thương Hiệu Mới</h3>
              <button onClick={() => setShowBrandModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateBrand} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tên thương hiệu *</label>
                  <input
                    required
                    value={brandForm.name}
                    onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
                    placeholder="VD: Aura Matcha"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Chữ Logo chính thức</label>
                  <input
                    value={brandForm.logoText}
                    onChange={(e) => setBrandForm({ ...brandForm, logoText: e.target.value })}
                    placeholder="VD: AURA"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Slogan thương hiệu</label>
                <input
                  value={brandForm.slogan}
                  onChange={(e) => setBrandForm({ ...brandForm, slogan: e.target.value })}
                  placeholder="VD: Năng lượng tỉnh táo tự nhiên."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Màu chủ đạo 1</label>
                  <input
                    type="color"
                    value={brandForm.primary1}
                    onChange={(e) => setBrandForm({ ...brandForm, primary1: e.target.value })}
                    className="w-full h-9 rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Màu chủ đạo 2</label>
                  <input
                    type="color"
                    value={brandForm.primary2}
                    onChange={(e) => setBrandForm({ ...brandForm, primary2: e.target.value })}
                    className="w-full h-9 rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Màu phụ</label>
                  <input
                    type="color"
                    value={brandForm.secondary1}
                    onChange={(e) => setBrandForm({ ...brandForm, secondary1: e.target.value })}
                    className="w-full h-9 rounded border border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Mô tả sản phẩm tham chiếu</label>
                <input
                  value={brandForm.productName}
                  onChange={(e) => setBrandForm({ ...brandForm, productName: e.target.value })}
                  placeholder="VD: Lon nhôm xanh nhám 250ml"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Khách hàng mục tiêu</label>
                <input
                  value={brandForm.targetAudience}
                  onChange={(e) => setBrandForm({ ...brandForm, targetAudience: e.target.value })}
                  placeholder="VD: Người trẻ yêu thích lối sống xanh (20-35 tuổi)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Thông điệp bắt buộc (cách nhau bằng dấu phẩy)
                </label>
                <input
                  value={brandForm.mandatoryMessages}
                  onChange={(e) => setBrandForm({ ...brandForm, mandatoryMessages: e.target.value })}
                  placeholder="VD: Matcha hữu cơ, Không đường tinh luyện"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Yếu tố bị cấm (cách nhau bằng dấu phẩy)
                </label>
                <input
                  value={brandForm.forbiddenElements}
                  onChange={(e) => setBrandForm({ ...brandForm, forbiddenElements: e.target.value })}
                  placeholder="VD: Tuyên bố chữa bệnh, Màu neon gắt"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowBrandModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
                >
                  Lưu hồ sơ thương hiệu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
