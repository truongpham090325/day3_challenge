import { BrandProfile, ExtractedFrame, VideoMetadata } from '../types';
import {
  computeBrandColorMatch,
  computeFrameDelta,
  computeLaplacianSharpness,
  computeLuminanceAndContrast,
  formatTimestamp,
} from './cvAnalysis';

export function detectAspectRatioLabel(width: number, height: number): string {
  if (!width || !height) return 'Unknown';
  const ratio = width / height;
  if (Math.abs(ratio - 9 / 16) < 0.06) return '9:16';
  if (Math.abs(ratio - 16 / 9) < 0.08) return '16:9';
  if (Math.abs(ratio - 1) < 0.06) return '1:1';
  if (Math.abs(ratio - 4 / 5) < 0.06) return '4:5';
  if (Math.abs(ratio - 4 / 3) < 0.06) return '4:3';
  return `${width}:${height}`;
}

export interface VideoExtractionResult {
  metadata: VideoMetadata;
  frames: ExtractedFrame[];
}

/**
 * Extracts real metadata and N sampled frames from a browser File using HTML5 <video> + <canvas>.
 */
export async function extractVideoFramesAndMetadata(
  file: File,
  brand: BrandProfile,
  sampleCount = 8,
  onProgress?: (pct: number, stage: string) => void
): Promise<VideoExtractionResult> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = url;

  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        reject(new Error('Timed out while loading video metadata. File may be corrupted or use an unsupported codec.'));
      }, 12000);

      video.onloadedmetadata = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      video.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error('Unable to decode video file. Please upload a valid MP4, WebM, or browser-supported MOV file.'));
      };
    });

    const width = video.videoWidth;
    const height = video.videoHeight;
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;

    if (!width || !height || duration <= 0) {
      throw new Error('Video stream has invalid dimensions or zero duration.');
    }

    const metadata: VideoMetadata = {
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || 'video/mp4',
      duration: Math.round(duration * 10) / 10,
      width,
      height,
      aspectRatioLabel: detectAspectRatioLabel(width, height),
      aspectRatioNumeric: Math.round((width / height) * 1000) / 1000,
      hasAudio: true, // Refined by Web Audio analysis step
      sourceType: 'uploaded',
    };

    onProgress?.(25, 'Extracting frames via Canvas 2D...');

    const canvas = document.createElement('canvas');
    const maxDim = 360;
    const scale = Math.min(1, maxDim / Math.max(width, height));
    canvas.width = Math.max(64, Math.round(width * scale));
    canvas.height = Math.max(64, Math.round(height * scale));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (!ctx) {
      throw new Error('Failed to initialize 2D canvas context for frame extraction.');
    }

    const brandColors = [...brand.primaryColors, ...brand.secondaryColors];
    const count = Math.max(4, Math.min(12, sampleCount));
    const frames: ExtractedFrame[] = [];
    let prevPixels: Uint8ClampedArray | null = null;

    for (let i = 0; i < count; i++) {
      const ratio = count === 1 ? 0.5 : i / (count - 1);
      const ts = Math.min(Math.max(0.08, ratio * Math.max(0.1, duration - 0.12)), Math.max(0.08, duration - 0.05));

      await new Promise<void>((resolve) => {
        const seekTimeout = window.setTimeout(() => resolve(), 2500);
        video.onseeked = () => {
          window.clearTimeout(seekTimeout);
          resolve();
        };
        video.currentTime = ts;
      });

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const sharpnessScore = computeLaplacianSharpness(imageData.data, canvas.width, canvas.height);
      const { brightnessScore, contrastScore } = computeLuminanceAndContrast(imageData.data);
      const brandColorMatchPct = computeBrandColorMatch(imageData.data, brandColors);
      const frameDeltaScore = computeFrameDelta(prevPixels, imageData.data);
      prevPixels = new Uint8ClampedArray(imageData.data);

      const frameIssues: string[] = [];
      let status: ExtractedFrame['status'] = 'pass';

      if (sharpnessScore < 20) {
        frameIssues.push(`Severe blur detected (sharpness ${sharpnessScore}/100)`);
        status = 'critical';
      } else if (sharpnessScore < 40) {
        frameIssues.push(`Soft focus / low edge sharpness (${sharpnessScore}/100)`);
        if (status === 'pass') status = 'warning';
      }

      if (brightnessScore < 15) {
        frameIssues.push(`Underexposed / near-black frame (brightness ${brightnessScore}/100)`);
        status = 'critical';
      } else if (brightnessScore > 92) {
        frameIssues.push(`Overexposed blown highlights (brightness ${brightnessScore}/100)`);
        if (status === 'pass') status = 'warning';
      }

      if (brandColorMatchPct < 10) {
        frameIssues.push(`Low brand palette alignment (${brandColorMatchPct}%)`);
        if (status === 'pass') status = 'warning';
      }

      if (i > 0 && frameDeltaScore > 82) {
        frameIssues.push(`Abrupt visual discontinuity / potential glitch (delta ${frameDeltaScore})`);
        if (status === 'pass') status = 'warning';
      }

      const sceneLabel =
        i === 0
          ? 'Opening Hook'
          : i === count - 1
            ? 'Closing / CTA End-Card'
            : i < count * 0.4
              ? 'Product Introduction'
              : 'Hero Story Scene';

      frames.push({
        index: i,
        timestampSec: Math.round(ts * 10) / 10,
        timestampLabel: formatTimestamp(ts),
        dataUrl: canvas.toDataURL('image/jpeg', 0.82),
        sharpnessScore,
        brightnessScore,
        contrastScore,
        brandColorMatchPct,
        frameDeltaScore,
        status,
        issues: frameIssues,
        sceneLabel,
      });

      onProgress?.(25 + Math.round(((i + 1) / count) * 40), `Analyzed frame ${i + 1}/${count}...`);
    }

    return { metadata, frames };
  } finally {
    URL.revokeObjectURL(url);
  }
}
