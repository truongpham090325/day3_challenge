import {
  AudioAnalysis,
  BrandProfile,
  EvaluationConfig,
  EvaluationRun,
  ExtractedFrame,
  HumanReview,
  PublishDecision,
  VideoMetadata,
} from '../types';
import {
  computeBrandColorMatch,
  computeFrameDelta,
  computeLaplacianSharpness,
  computeLuminanceAndContrast,
  formatTimestamp,
} from './cvAnalysis';
import { scoreAudioMetrics } from './audioAnalysis';
import { evaluateCreative, SemanticAuditSignals } from './scoringEngine';

export interface DemoScenarioSpec {
  id: string;
  code: string;
  title: string;
  shortLabel: string;
  description: string;
  expectedDecision: PublishDecision;
  highlightNote: string;
  isRevised?: boolean;
  revisesScenarioId?: string;
  metadata: Omit<VideoMetadata, 'sourceType'>;
  visualProfile: {
    paletteMode: 'brand_rich' | 'off_brand' | 'dark_underexposed';
    blurLevel: 'crisp' | 'soft' | 'severe_blur';
    logoTextRendered: string;
    logoCorrupted: boolean;
    hasCtaEndCard: boolean;
    hasSlogan: boolean;
    glitchFrameIndex?: number;
    productVariant: 'orange_can' | 'wrong_bottle';
  };
  audioRaw: Omit<AudioAnalysis, 'score' | 'status' | 'notes'>;
  semantic: SemanticAuditSignals;
  calibrationHumanReview?: {
    overallScore: number;
    decision: PublishDecision;
    dimensionScores: Record<'brand' | 'creative' | 'visual' | 'marketing' | 'audio' | 'platform', number>;
    criticalFlags: string[];
    comments: string;
  };
}

export const DEMO_SCENARIOS: DemoScenarioSpec[] = [
  {
    id: 'scenario-a',
    code: 'KỊCH BẢN A',
    title: 'Video hình ảnh đẹp nhưng sai Logo thương hiệu',
    shortLabel: 'Hình đẹp + Sai Logo (Từ chối nghiêm trọng)',
    description:
      'Ánh sáng điện ảnh, khung hình 9:16 sắc nét, mở đầu cuốn hút, âm thanh cân bằng và có CTA rõ ràng — nhưng AI đã tạo nhầm chữ logo thành "S0L4R@" biến dạng thay vì SOLARA chuẩn.',
    expectedDecision: 'REJECTED',
    highlightNote:
      'Chứng minh điểm trung bình cao (~80+) KHÔNG ĐƯỢC PHÉP bỏ qua lỗi thương hiệu nghiêm trọng (CR-01).',
    metadata: {
      fileName: 'solara_scenario_a_wrong_logo.mp4',
      fileSize: 8_420_000,
      mimeType: 'video/mp4',
      duration: 15.0,
      width: 1080,
      height: 1920,
      aspectRatioLabel: '9:16',
      aspectRatioNumeric: 0.563,
      hasAudio: true,
    },
    visualProfile: {
      paletteMode: 'brand_rich',
      blurLevel: 'crisp',
      logoTextRendered: 'S0L4R@',
      logoCorrupted: true,
      hasCtaEndCard: true,
      hasSlogan: true,
      productVariant: 'orange_can',
    },
    audioRaw: {
      hasAudio: true,
      durationSec: 15.0,
      rmsDb: -14.2,
      peakAmplitude: 0.86,
      clippingRatio: 0.001,
      silenceRatio: 0.08,
      dynamicRangeDb: 11.4,
      voiceBandRatio: 0.78,
      syncOffsetMs: 32,
      method: 'DEMO_FIXTURE',
    },
    semantic: {
      logoIntegrity: 'wrong_brand',
      logoEvidence:
        'End-card and product lockup at 00:11 display garbled wordmark "S0L4R@" with distorted emblem geometry instead of official "SOLARA" logo.',
      productConsistency: 'high',
      productEvidence: '330ml orange slim can silhouette consistent across all 8 scenes.',
      sloganPresent: true,
      mandatoryCoveragePct: 100,
      forbiddenElementDetected: null,
      misleadingClaimDetected: null,
      openingHookStrength: 'strong',
      ctaPresent: true,
      ctaTimestamp: '00:13',
      ctaEvidence: 'High-contrast "Shop Solara Now" button visible from 00:12 to 00:15.',
      storytellingQuality: 'strong',
      audienceRelevance: 'high',
      source: 'DEMO_FIXTURE',
    },
    calibrationHumanReview: {
      overallScore: 76,
      decision: 'REJECTED',
      dimensionScores: { brand: 2, creative: 5, visual: 5, marketing: 4, audio: 5, platform: 5 },
      criticalFlags: ['CR-01: Corrupted / Incorrect Brand Logo'],
      comments: 'Gorgeous lighting and pacing, but unusable for paid media because the brand wordmark is visibly garbled.',
    },
  },
  {
    id: 'scenario-b',
    code: 'KỊCH BẢN B',
    title: 'Video đúng chuẩn thương hiệu nhưng thiếu CTA',
    shortLabel: 'Đúng thương hiệu + Thiếu CTA (Cần sửa)',
    description:
      'Logo SOLARA chính xác, bảng màu cam hoàng hôn chuẩn, hình sản phẩm sạch đẹp và đúng tỉ lệ 9:16 — nhưng video kết thúc đột ngột không có lời kêu gọi hành động (CTA).',
    expectedDecision: 'NEEDS REVISION',
    highlightNote:
      'Cho thấy BrandEval phân biệt rõ "video đúng thương hiệu" với "quảng cáo sẵn sàng chuyển đổi".',
    metadata: {
      fileName: 'solara_scenario_b_missing_cta.mp4',
      fileSize: 7_910_000,
      mimeType: 'video/mp4',
      duration: 14.0,
      width: 1080,
      height: 1920,
      aspectRatioLabel: '9:16',
      aspectRatioNumeric: 0.563,
      hasAudio: true,
    },
    visualProfile: {
      paletteMode: 'brand_rich',
      blurLevel: 'crisp',
      logoTextRendered: 'SOLARA',
      logoCorrupted: false,
      hasCtaEndCard: false,
      hasSlogan: true,
      productVariant: 'orange_can',
    },
    audioRaw: {
      hasAudio: true,
      durationSec: 14.0,
      rmsDb: -15.1,
      peakAmplitude: 0.82,
      clippingRatio: 0.002,
      silenceRatio: 0.11,
      dynamicRangeDb: 10.2,
      voiceBandRatio: 0.72,
      syncOffsetMs: 45,
      method: 'DEMO_FIXTURE',
    },
    semantic: {
      logoIntegrity: 'valid',
      logoEvidence: 'Official SOLARA wordmark verified cleanly at 00:08 and 00:12.',
      productConsistency: 'high',
      productEvidence: 'Hero slim can packaging matches Solara Citrus reference.',
      sloganPresent: true,
      mandatoryCoveragePct: 100,
      forbiddenElementDetected: null,
      misleadingClaimDetected: null,
      openingHookStrength: 'moderate',
      ctaPresent: false,
      ctaTimestamp: '00:12',
      ctaEvidence: 'Final scene (00:11–00:14) fades out on product without any visible or spoken Call to Action.',
      storytellingQuality: 'moderate',
      audienceRelevance: 'moderate',
      source: 'DEMO_FIXTURE',
    },
    calibrationHumanReview: {
      overallScore: 74,
      decision: 'NEEDS REVISION',
      dimensionScores: { brand: 5, creative: 3, visual: 4, marketing: 2, audio: 4, platform: 5 },
      criticalFlags: [],
      comments: 'Brand assets look accurate, but there is no CTA at the end. Needs a 2.5s Shop Now end-card before publishing.',
    },
  },
  {
    id: 'scenario-c',
    code: 'KỊCH BẢN C',
    title: 'Hình ảnh đẹp nhưng âm thanh bị vỡ & rè tiếng',
    shortLabel: 'Hình sắc nét + Âm thanh rè/vỡ tiếng',
    description:
      'Bố cục đẹp, nhận diện Solara chính xác và có CTA — nhưng nhạc nền lấn át giọng đọc, vỡ tiếng nặng (4.8% mẫu clipping) và lệch đồng bộ hình-tiếng 360ms.',
    expectedDecision: 'REJECTED',
    highlightNote:
      'Chứng minh kiểm định đa phương thức: hệ thống chỉ xem hình sẽ duyệt nhầm quảng cáo lỗi tiếng này.',
    metadata: {
      fileName: 'solara_scenario_c_poor_audio.mp4',
      fileSize: 8_150_000,
      mimeType: 'video/mp4',
      duration: 15.0,
      width: 1080,
      height: 1920,
      aspectRatioLabel: '9:16',
      aspectRatioNumeric: 0.563,
      hasAudio: true,
    },
    visualProfile: {
      paletteMode: 'brand_rich',
      blurLevel: 'crisp',
      logoTextRendered: 'SOLARA',
      logoCorrupted: false,
      hasCtaEndCard: true,
      hasSlogan: true,
      productVariant: 'orange_can',
    },
    audioRaw: {
      hasAudio: true,
      durationSec: 15.36,
      rmsDb: -5.4,
      peakAmplitude: 0.998,
      clippingRatio: 0.048,
      silenceRatio: 0.04,
      dynamicRangeDb: 3.1,
      voiceBandRatio: 0.28,
      syncOffsetMs: 360,
      method: 'DEMO_FIXTURE',
    },
    semantic: {
      logoIntegrity: 'valid',
      logoEvidence: 'SOLARA brand mark clear and accurately rendered.',
      productConsistency: 'high',
      productEvidence: 'Consistent can geometry and label color.',
      sloganPresent: true,
      mandatoryCoveragePct: 100,
      forbiddenElementDetected: null,
      misleadingClaimDetected: null,
      openingHookStrength: 'strong',
      ctaPresent: true,
      ctaTimestamp: '00:13',
      ctaEvidence: 'Visible "Try Solara Today" CTA in closing scene.',
      storytellingQuality: 'strong',
      audienceRelevance: 'high',
      source: 'DEMO_FIXTURE',
    },
    calibrationHumanReview: {
      overallScore: 73,
      decision: 'REJECTED',
      dimensionScores: { brand: 5, creative: 4, visual: 5, marketing: 4, audio: 1, platform: 5 },
      criticalFlags: ['CR-06: Severe Audio Clipping & Distortion'],
      comments: 'Audio is painfully loud and clipped; voice-over is unintelligible over the beat.',
    },
  },
  {
    id: 'scenario-d',
    code: 'KỊCH BẢN D',
    title: 'Video đạt chuẩn toàn diện sẵn sàng xuất bản',
    shortLabel: 'Đạt mọi yêu cầu (Sẵn sàng xuất bản)',
    description:
      'Video 1080x1920 9:16 sắc nét, logo SOLARA chuẩn, bảng màu cam-vàng hài hòa, mở đầu rót nước cuốn hút, đầy đủ slogan "Brighten Every Sip.", CTA nổi bật và âm thanh chuẩn -14 dBFS.',
    expectedDecision: 'PUBLISH READY',
    highlightNote:
      'Video chuẩn mực vượt qua cả 6 nhóm tiêu chí và mọi cổng kiểm soát an toàn thương hiệu.',
    metadata: {
      fileName: 'solara_scenario_d_publish_ready.mp4',
      fileSize: 9_120_000,
      mimeType: 'video/mp4',
      duration: 15.0,
      width: 1080,
      height: 1920,
      aspectRatioLabel: '9:16',
      aspectRatioNumeric: 0.563,
      hasAudio: true,
    },
    visualProfile: {
      paletteMode: 'brand_rich',
      blurLevel: 'crisp',
      logoTextRendered: 'SOLARA',
      logoCorrupted: false,
      hasCtaEndCard: true,
      hasSlogan: true,
      productVariant: 'orange_can',
    },
    audioRaw: {
      hasAudio: true,
      durationSec: 15.0,
      rmsDb: -14.0,
      peakAmplitude: 0.84,
      clippingRatio: 0.0,
      silenceRatio: 0.07,
      dynamicRangeDb: 12.1,
      voiceBandRatio: 0.82,
      syncOffsetMs: 22,
      method: 'DEMO_FIXTURE',
    },
    semantic: {
      logoIntegrity: 'valid',
      logoEvidence: 'Official SOLARA logo verified with crisp edge contrast and proper safe-zone margin.',
      productConsistency: 'high',
      productEvidence: '330ml Solara Citrus Blood Orange Yuzu slim can rendered consistently across all scenes.',
      sloganPresent: true,
      mandatoryCoveragePct: 100,
      forbiddenElementDetected: null,
      misleadingClaimDetected: null,
      openingHookStrength: 'strong',
      ctaPresent: true,
      ctaTimestamp: '00:13',
      ctaEvidence: 'High-contrast "Shop Solara Now" CTA held cleanly from 00:12 to 00:15.',
      storytellingQuality: 'strong',
      audienceRelevance: 'high',
      source: 'DEMO_FIXTURE',
    },
    calibrationHumanReview: {
      overallScore: 91,
      decision: 'PUBLISH READY',
      dimensionScores: { brand: 5, creative: 5, visual: 5, marketing: 5, audio: 5, platform: 5 },
      criticalFlags: [],
      comments: 'Ready for paid TikTok/Reels launch. Crisp branding, strong hook, balanced audio, clear CTA.',
    },
  },
  // Revised version of Scenario A for Agent Improvement Loop
  {
    id: 'scenario-a-revised',
    code: 'KỊCH BẢN A (ĐÃ SỬA)',
    title: 'Kịch bản A sau khi ghép lại Logo chuẩn',
    shortLabel: 'Bản sửa A: Đã khóa Logo chính thức',
    description:
      'Kết quả đánh giá lại sau khi áp dụng phản hồi của BrandEval: thay thế chữ AI tạo lỗi bằng lớp phủ logo vector SOLARA chuẩn ở bước hậu kỳ.',
    expectedDecision: 'PUBLISH READY',
    highlightNote: 'Triệt tiêu lỗi nghiêm trọng CR-01 mà không cần tạo lại toàn bộ video.',
    isRevised: true,
    revisesScenarioId: 'scenario-a',
    metadata: {
      fileName: 'solara_scenario_a_v2_logo_fixed.mp4',
      fileSize: 8_510_000,
      mimeType: 'video/mp4',
      duration: 15.0,
      width: 1080,
      height: 1920,
      aspectRatioLabel: '9:16',
      aspectRatioNumeric: 0.563,
      hasAudio: true,
    },
    visualProfile: {
      paletteMode: 'brand_rich',
      blurLevel: 'crisp',
      logoTextRendered: 'SOLARA',
      logoCorrupted: false,
      hasCtaEndCard: true,
      hasSlogan: true,
      productVariant: 'orange_can',
    },
    audioRaw: {
      hasAudio: true,
      durationSec: 15.0,
      rmsDb: -14.2,
      peakAmplitude: 0.86,
      clippingRatio: 0.001,
      silenceRatio: 0.08,
      dynamicRangeDb: 11.4,
      voiceBandRatio: 0.78,
      syncOffsetMs: 30,
      method: 'DEMO_FIXTURE',
    },
    semantic: {
      logoIntegrity: 'valid',
      logoEvidence: 'Official vector SOLARA wordmark composited cleanly at 00:11–00:15.',
      productConsistency: 'high',
      productEvidence: '330ml orange slim can silhouette consistent across all scenes.',
      sloganPresent: true,
      mandatoryCoveragePct: 100,
      forbiddenElementDetected: null,
      misleadingClaimDetected: null,
      openingHookStrength: 'strong',
      ctaPresent: true,
      ctaTimestamp: '00:13',
      ctaEvidence: 'High-contrast "Shop Solara Now" CTA visible in final scene.',
      storytellingQuality: 'strong',
      audienceRelevance: 'high',
      source: 'DEMO_FIXTURE',
    },
  },
  // Revised version of Scenario B for Agent Improvement Loop
  {
    id: 'scenario-b-revised',
    code: 'KỊCH BẢN B (ĐÃ SỬA)',
    title: 'Kịch bản B sau khi thêm End-Card CTA & nâng cấp Hook',
    shortLabel: 'Bản sửa B: Đã thêm CTA + Mở đầu mạnh',
    description:
      'Kết quả đánh giá lại sau khi chèn End-Card "Shop Solara Now" 2.5 giây tương phản cao và tối ưu cảnh mở đầu.',
    expectedDecision: 'PUBLISH READY',
    highlightNote: 'Nâng điểm Hiệu quả Marketing lên 90+ và chuyển trạng thái từ CẦN CHỈNH SỬA sang SẴN SÀNG XUẤT BẢN.',
    isRevised: true,
    revisesScenarioId: 'scenario-b',
    metadata: {
      fileName: 'solara_scenario_b_v2_cta_added.mp4',
      fileSize: 8_190_000,
      mimeType: 'video/mp4',
      duration: 15.0,
      width: 1080,
      height: 1920,
      aspectRatioLabel: '9:16',
      aspectRatioNumeric: 0.563,
      hasAudio: true,
    },
    visualProfile: {
      paletteMode: 'brand_rich',
      blurLevel: 'crisp',
      logoTextRendered: 'SOLARA',
      logoCorrupted: false,
      hasCtaEndCard: true,
      hasSlogan: true,
      productVariant: 'orange_can',
    },
    audioRaw: {
      hasAudio: true,
      durationSec: 15.0,
      rmsDb: -14.5,
      peakAmplitude: 0.83,
      clippingRatio: 0.001,
      silenceRatio: 0.09,
      dynamicRangeDb: 11.0,
      voiceBandRatio: 0.76,
      syncOffsetMs: 35,
      method: 'DEMO_FIXTURE',
    },
    semantic: {
      logoIntegrity: 'valid',
      logoEvidence: 'Official SOLARA wordmark verified cleanly.',
      productConsistency: 'high',
      productEvidence: 'Hero slim can packaging matches Solara Citrus reference.',
      sloganPresent: true,
      mandatoryCoveragePct: 100,
      forbiddenElementDetected: null,
      misleadingClaimDetected: null,
      openingHookStrength: 'strong',
      ctaPresent: true,
      ctaTimestamp: '00:13',
      ctaEvidence: 'Added high-contrast "Shop Solara Now" CTA end-card (00:12.5–00:15.0).',
      storytellingQuality: 'strong',
      audienceRelevance: 'high',
      source: 'DEMO_FIXTURE',
    },
  },
];

/**
 * Renders real visual storyboard frames onto an HTML5 Canvas and runs the real CV pixel analysis engine on them.
 * Falls back cleanly in non-DOM test environments (Vitest).
 */
export function renderFixtureFrames(
  spec: DemoScenarioSpec,
  brand: BrandProfile,
  frameCount = 8
): ExtractedFrame[] {
  const frames: ExtractedFrame[] = [];
  const hasDom = typeof document !== 'undefined';
  const brandColors = [...brand.primaryColors, ...brand.secondaryColors];

  const isPortrait = spec.metadata.height >= spec.metadata.width;
  const cw = isPortrait ? 180 : 320;
  const ch = isPortrait ? 320 : 180;

  let prevPixels: Uint8ClampedArray | null = null;
  const sceneTitles = [
    '0–2s Opening Hook',
    'Citrus Splash Reveal',
    'Hero Can Close-Up',
    'Chilled Pour Moment',
    'Lifestyle Sip Scene',
    'Zero Sugar Highlight',
    'Brand Lockup',
    'Closing CTA End-Card',
  ];

  for (let i = 0; i < frameCount; i++) {
    const ts = Math.round(((i / Math.max(1, frameCount - 1)) * (spec.metadata.duration - 0.5)) * 10) / 10;
    const tsLabel = formatTimestamp(ts);
    const sceneLabel = sceneTitles[i % sceneTitles.length];

    let dataUrl = '';
    let sharpnessScore = 76;
    let brightnessScore = 58;
    let contrastScore = 64;
    let brandColorMatchPct = 42;
    let frameDeltaScore = i === 0 ? 25 : 28;

    if (hasDom) {
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      if (ctx) {
        // Background based on palette mode
        const grad = ctx.createLinearGradient(0, 0, cw, ch);
        if (spec.visualProfile.paletteMode === 'brand_rich') {
          grad.addColorStop(0, '#102A43');
          grad.addColorStop(0.55, '#FF6B1A');
          grad.addColorStop(1, '#FFD166');
        } else if (spec.visualProfile.paletteMode === 'dark_underexposed') {
          grad.addColorStop(0, '#07090d');
          grad.addColorStop(1, '#14171f');
        } else {
          grad.addColorStop(0, '#2e4a3d');
          grad.addColorStop(1, '#637a72');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cw, ch);

        // Dynamic scene geometric variation so frame delta is real
        const shiftX = ((i % 4) - 1.5) * 14;
        const shiftY = Math.sin(i * 1.1) * 10;

        // Decorative citrus rings / sparkles
        ctx.strokeStyle =
          spec.visualProfile.paletteMode === 'brand_rich'
            ? 'rgba(255, 244, 230, 0.35)'
            : 'rgba(200, 220, 210, 0.25)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cw * 0.5 + shiftX, ch * 0.42 + shiftY, 54 + (i % 3) * 8, 0, Math.PI * 2);
        ctx.stroke();

        // Draw product can in center
        const canW = Math.round(cw * 0.34);
        const canH = Math.round(ch * 0.42);
        const canX = Math.round((cw - canW) / 2 + shiftX * 0.35);
        const canY = Math.round((ch - canH) / 2 - 8 + shiftY * 0.25);

        ctx.fillStyle =
          spec.visualProfile.productVariant === 'wrong_bottle'
            ? '#334155'
            : spec.visualProfile.paletteMode === 'brand_rich'
              ? '#FF6B1A'
              : '#4b5563';
        ctx.fillRect(canX, canY, canW, canH);

        // Can metallic rim
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(canX + 3, canY - 5, canW - 6, 6);
        ctx.fillRect(canX + 3, canY + canH - 1, canW - 6, 4);

        // Logo on can / brand lockup
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Inter, sans-serif';
        ctx.textAlign = 'center';
        if (spec.visualProfile.logoCorrupted) {
          ctx.translate(canX + canW / 2, canY + canH * 0.48);
          ctx.rotate(-0.18);
          ctx.fillStyle = '#fde047';
          ctx.fillText(spec.visualProfile.logoTextRendered, 0, 0);
        } else {
          ctx.fillText(spec.visualProfile.logoTextRendered, canX + canW / 2, canY + canH * 0.48);
        }
        ctx.restore();

        // Crisp detail lines (droplets / tagline)
        ctx.fillStyle = '#FFD166';
        for (let d = 0; d < 8; d++) {
          ctx.beginPath();
          ctx.arc(
            canX + 8 + ((d * 17 + i * 7) % Math.max(10, canW - 16)),
            canY + 14 + ((d * 23 + i * 11) % Math.max(10, canH - 28)),
            2.2,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        // Top badge
        ctx.fillStyle = 'rgba(16, 42, 67, 0.78)';
        ctx.fillRect(12, 14, cw - 24, 24);
        ctx.fillStyle = '#FFF4E6';
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          spec.visualProfile.hasSlogan ? brand.slogan.toUpperCase() : 'REFRESHING SPARKLING DRINK',
          cw / 2,
          30
        );

        // Closing CTA banner on last 2 frames
        if (i >= frameCount - 2 && spec.visualProfile.hasCtaEndCard) {
          ctx.fillStyle = '#102A43';
          ctx.fillRect(16, ch - 62, cw - 32, 36);
          ctx.strokeStyle = '#FFD166';
          ctx.lineWidth = 2;
          ctx.strokeRect(16, ch - 62, cw - 32, 36);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 12px Inter, sans-serif';
          ctx.fillText('SHOP SOLARA NOW →', cw / 2, ch - 40);
        }

        // Optional glitch frame injection
        if (spec.visualProfile.glitchFrameIndex === i) {
          ctx.fillStyle = '#00ff88';
          ctx.fillRect(0, ch * 0.3, cw, 28);
          ctx.fillStyle = '#ff0066';
          ctx.fillRect(0, ch * 0.62, cw, 22);
        }

        // Optional blur simulation via downscale/upscale
        if (spec.visualProfile.blurLevel === 'severe_blur') {
          const small = document.createElement('canvas');
          small.width = 24;
          small.height = 42;
          const sctx = small.getContext('2d');
          if (sctx) {
            sctx.drawImage(canvas, 0, 0, small.width, small.height);
            ctx.imageSmoothingEnabled = true;
            ctx.drawImage(small, 0, 0, cw, ch);
          }
        }

        const imgData = ctx.getImageData(0, 0, cw, ch);
        sharpnessScore = computeLaplacianSharpness(imgData.data, cw, ch);
        const lc = computeLuminanceAndContrast(imgData.data);
        brightnessScore = lc.brightnessScore;
        contrastScore = lc.contrastScore;
        brandColorMatchPct = computeBrandColorMatch(imgData.data, brandColors);
        frameDeltaScore = computeFrameDelta(prevPixels, imgData.data);
        prevPixels = new Uint8ClampedArray(imgData.data);
        dataUrl = canvas.toDataURL('image/jpeg', 0.84);
      }
    } else {
      // Deterministic non-DOM fallback for Vitest unit tests
      sharpnessScore = spec.visualProfile.blurLevel === 'severe_blur' ? 14 : 74;
      brightnessScore = spec.visualProfile.paletteMode === 'dark_underexposed' ? 11 : 58;
      contrastScore = 62;
      brandColorMatchPct = spec.visualProfile.paletteMode === 'brand_rich' ? 44 : 6;
      frameDeltaScore = spec.visualProfile.glitchFrameIndex === i ? 88 : 24;
    }

    const frameIssues: string[] = [];
    let status: ExtractedFrame['status'] = 'pass';

    if (spec.visualProfile.logoCorrupted && i >= frameCount - 3) {
      frameIssues.push(`CR-01: Corrupted logo "${spec.visualProfile.logoTextRendered}" detected instead of "${brand.logoText}"`);
      status = 'critical';
    }
    if (!spec.visualProfile.hasCtaEndCard && i === frameCount - 1) {
      frameIssues.push('Missing Call to Action (CTA) in closing scene');
      if (status === 'pass') status = 'warning';
    }
    if (sharpnessScore < 20) {
      frameIssues.push(`Severe blur (sharpness ${sharpnessScore}/100)`);
      status = 'critical';
    }
    if (brightnessScore < 15) {
      frameIssues.push(`Underexposed frame (brightness ${brightnessScore}/100)`);
      status = 'critical';
    }
    if (spec.visualProfile.glitchFrameIndex === i) {
      frameIssues.push('Visual glitch / artifact spike detected');
      status = 'critical';
    }
    if (spec.audioRaw.clippingRatio > 0.03 && i >= 1 && i <= frameCount - 2) {
      frameIssues.push(`Audio clipping spike (${(spec.audioRaw.clippingRatio * 100).toFixed(1)}% samples) during scene`);
      status = 'critical';
    }

    frames.push({
      index: i,
      timestampSec: ts,
      timestampLabel: tsLabel,
      dataUrl,
      sharpnessScore,
      brightnessScore,
      contrastScore,
      brandColorMatchPct,
      frameDeltaScore,
      status,
      issues: frameIssues,
      sceneLabel,
    });
  }

  return frames;
}

export function runDemoScenarioEvaluation(
  spec: DemoScenarioSpec,
  brand: BrandProfile,
  config: EvaluationConfig,
  revisedFromRunId?: string
): EvaluationRun {
  const frames = renderFixtureFrames(spec, brand, config.sampleFrameCount);
  const audio = scoreAudioMetrics(spec.audioRaw);

  return evaluateCreative({
    videoName: `${spec.code}: ${spec.title}`,
    scenarioId: spec.id,
    isDemo: true,
    brand,
    config,
    metadata: {
      ...spec.metadata,
      sourceType: 'demo_fixture',
    },
    frames,
    audio,
    semantic: spec.semantic,
    revisedFromRunId,
  });
}

export function buildCalibrationHumanReviews(runs: EvaluationRun[]): HumanReview[] {
  const reviews: HumanReview[] = [];
  for (const run of runs) {
    const spec = DEMO_SCENARIOS.find((s) => s.id === run.scenarioId);
    if (!spec?.calibrationHumanReview) continue;
    reviews.push({
      id: `REV-CAL-${spec.id.toUpperCase()}`,
      runId: run.id,
      videoName: run.videoName,
      reviewerId: 'QA-Lead-Calibration (DEMO)',
      createdAt: run.createdAt,
      isDemoCalibration: true,
      dimensionScores: spec.calibrationHumanReview.dimensionScores,
      overallScore: spec.calibrationHumanReview.overallScore,
      decision: spec.calibrationHumanReview.decision,
      criticalFlags: spec.calibrationHumanReview.criticalFlags,
      comments: spec.calibrationHumanReview.comments,
    });
  }
  return reviews;
}
