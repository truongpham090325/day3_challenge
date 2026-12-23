export interface RGB {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RGB | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

/**
 * Computes percentage of pixels matching any brand palette color within perceptual RGB distance.
 */
export function computeBrandColorMatch(
  data: Uint8ClampedArray,
  brandHexColors: string[],
  tolerance = 72
): number {
  const targets = brandHexColors
    .map(hexToRgb)
    .filter((c): c is RGB => c !== null);

  if (targets.length === 0 || data.length === 0) return 0;

  let matched = 0;
  let total = 0;
  // Sample every 4th pixel for fast, responsive browser execution
  const stride = 16;
  for (let i = 0; i < data.length; i += stride) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    total++;

    for (let t = 0; t < targets.length; t++) {
      const dr = r - targets[t].r;
      const dg = g - targets[t].g;
      const db = b - targets[t].b;
      // Redmean weighted Euclidean distance
      const rMean = (r + targets[t].r) * 0.5;
      const dist = Math.sqrt(
        (2 + rMean / 256) * dr * dr +
          4 * dg * dg +
          (2 + (255 - rMean) / 256) * db * db
      );
      if (dist <= tolerance * 1.65) {
        matched++;
        break;
      }
    }
  }

  return total > 0 ? Math.round((matched / total) * 1000) / 10 : 0;
}

/**
 * Computes real 3x3 Laplacian variance on grayscale luminance to estimate frame sharpness (0-100).
 */
export function computeLaplacianSharpness(
  data: Uint8ClampedArray,
  width: number,
  height: number
): number {
  if (width < 4 || height < 4) return 0;
  const gray = new Float32Array(width * height);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  let sum = 0;
  let sumSq = 0;
  let count = 0;

  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      const lap =
        gray[idx - width] +
        gray[idx + width] +
        gray[idx - 1] +
        gray[idx + 1] -
        4 * gray[idx];
      sum += lap;
      sumSq += lap * lap;
      count++;
    }
  }

  if (count === 0) return 0;
  const mean = sum / count;
  const variance = Math.max(0, sumSq / count - mean * mean);

  // Map Laplacian variance smoothly onto 0-100 commercial sharpness scale
  const normalized = Math.min(100, Math.round((Math.log1p(variance) / Math.log1p(1400)) * 100));
  return Math.max(0, normalized);
}

/**
 * Computes Rec.709 mean brightness (0-100) and RMS contrast score (0-100).
 */
export function computeLuminanceAndContrast(
  data: Uint8ClampedArray
): { brightnessScore: number; contrastScore: number } {
  if (data.length === 0) return { brightnessScore: 0, contrastScore: 0 };

  let sum = 0;
  let sumSq = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 16) {
    const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    sum += lum;
    sumSq += lum * lum;
    count++;
  }

  if (count === 0) return { brightnessScore: 0, contrastScore: 0 };
  const mean = sum / count;
  const stdDev = Math.sqrt(Math.max(0, sumSq / count - mean * mean));

  return {
    brightnessScore: Math.round((mean / 255) * 100),
    contrastScore: Math.min(100, Math.round((stdDev / 75) * 100)),
  };
}

/**
 * Computes normalized frame-to-frame difference (0-100) between two equal-sized RGBA buffers.
 */
export function computeFrameDelta(
  prevData: Uint8ClampedArray | null,
  currData: Uint8ClampedArray
): number {
  if (!prevData || prevData.length !== currData.length || currData.length === 0) {
    return 25; // Neutral baseline for first frame
  }
  let diffSum = 0;
  let count = 0;
  for (let i = 0; i < currData.length; i += 16) {
    const d =
      (Math.abs(currData[i] - prevData[i]) +
        Math.abs(currData[i + 1] - prevData[i + 1]) +
        Math.abs(currData[i + 2] - prevData[i + 2])) /
      3;
    diffSum += d;
    count++;
  }
  const avgDiff = count > 0 ? diffSum / count : 0;
  return Math.min(100, Math.round((avgDiff / 128) * 100));
}

export function formatTimestamp(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
