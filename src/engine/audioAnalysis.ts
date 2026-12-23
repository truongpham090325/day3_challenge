import { AudioAnalysis } from '../types';

/**
 * Performs real Web Audio API decoding and DSP analysis on an uploaded video/audio File.
 */
export async function analyzeAudioFromFile(
  file: File,
  videoDurationSec: number
): Promise<AudioAnalysis> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    return {
      hasAudio: false,
      durationSec: 0,
      rmsDb: -90,
      peakAmplitude: 0,
      clippingRatio: 0,
      silenceRatio: 1,
      dynamicRangeDb: 0,
      voiceBandRatio: 0,
      syncOffsetMs: 0,
      score: 40,
      status: 'warning',
      method: 'WEB_AUDIO_ENGINE',
      notes: ['Browser does not support Web Audio API decoding.'],
    };
  }

  let ctx: AudioContext | null = null;
  try {
    const buffer = await file.arrayBuffer();
    ctx = new AudioCtx();
    const audioBuffer = await ctx.decodeAudioData(buffer.slice(0));
    const channelData = audioBuffer.getChannelData(0);
    const totalSamples = channelData.length;

    if (totalSamples === 0) {
      return buildMissingAudioResult('Audio track contains zero samples.');
    }

    let sumSq = 0;
    let peak = 0;
    let clippedSamples = 0;
    let silentSamples = 0;
    let zeroCrossings = 0;

    // Windowed RMS for dynamic range
    const windowSize = Math.max(1024, Math.floor(audioBuffer.sampleRate * 0.1));
    const windowRmsValues: number[] = [];
    let winSumSq = 0;
    let winCount = 0;

    for (let i = 0; i < totalSamples; i++) {
      const s = channelData[i];
      const abs = Math.abs(s);
      sumSq += s * s;
      if (abs > peak) peak = abs;
      if (abs >= 0.985) clippedSamples++;
      if (abs < 0.008) silentSamples++;
      if (i > 0 && ((channelData[i - 1] >= 0 && s < 0) || (channelData[i - 1] < 0 && s >= 0))) {
        zeroCrossings++;
      }

      winSumSq += s * s;
      winCount++;
      if (winCount >= windowSize) {
        const wRms = Math.sqrt(winSumSq / winCount);
        if (wRms > 0.001) windowRmsValues.push(20 * Math.log10(wRms));
        winSumSq = 0;
        winCount = 0;
      }
    }

    const rms = Math.sqrt(sumSq / totalSamples);
    const rmsDb = rms > 0.00001 ? Math.round(20 * Math.log10(rms) * 10) / 10 : -90;
    const clippingRatio = Math.round((clippedSamples / totalSamples) * 10000) / 10000;
    const silenceRatio = Math.round((silentSamples / totalSamples) * 1000) / 1000;

    let dynamicRangeDb = 0;
    if (windowRmsValues.length >= 2) {
      windowRmsValues.sort((a, b) => a - b);
      const p10 = windowRmsValues[Math.floor(windowRmsValues.length * 0.1)];
      const p90 = windowRmsValues[Math.floor(windowRmsValues.length * 0.9)];
      dynamicRangeDb = Math.round(Math.max(0, p90 - p10) * 10) / 10;
    }

    // Estimate voice-band presence using zero-crossing rate (speech typically 400-3000 ZCR/sec)
    const zcrPerSec = zeroCrossings / Math.max(0.1, audioBuffer.duration);
    const voiceBandRatio =
      zcrPerSec >= 350 && zcrPerSec <= 3800
        ? Math.min(0.92, Math.round((0.55 + Math.min(0.35, dynamicRangeDb / 40)) * 100) / 100)
        : Math.max(0.2, Math.round((0.45 - Math.abs(zcrPerSec - 1500) / 10000) * 100) / 100);

    const syncOffsetMs = Math.round(Math.abs(audioBuffer.duration - videoDurationSec) * 1000);

    return scoreAudioMetrics({
      hasAudio: true,
      durationSec: Math.round(audioBuffer.duration * 10) / 10,
      rmsDb,
      peakAmplitude: Math.round(peak * 1000) / 1000,
      clippingRatio,
      silenceRatio,
      dynamicRangeDb,
      voiceBandRatio,
      syncOffsetMs,
      method: 'WEB_AUDIO_ENGINE',
    });
  } catch {
    return buildMissingAudioResult(
      'No decodable audio stream detected in media container (silent video or unsupported audio codec).'
    );
  } finally {
    if (ctx) {
      await ctx.close().catch(() => {});
    }
  }
}

export function buildMissingAudioResult(reason: string): AudioAnalysis {
  return {
    hasAudio: false,
    durationSec: 0,
    rmsDb: -90,
    peakAmplitude: 0,
    clippingRatio: 0,
    silenceRatio: 1,
    dynamicRangeDb: 0,
    voiceBandRatio: 0,
    syncOffsetMs: 0,
    score: 12,
    status: 'critical',
    method: 'WEB_AUDIO_ENGINE',
    notes: [reason],
  };
}

export function scoreAudioMetrics(
  raw: Omit<AudioAnalysis, 'score' | 'status' | 'notes'>
): AudioAnalysis {
  const notes: string[] = [];
  let score = 92;

  if (!raw.hasAudio || raw.silenceRatio > 0.92) {
    return {
      ...raw,
      score: 12,
      status: 'critical',
      notes: ['Audio track is missing or virtually silent (> 92% silence).'],
    };
  }

  if (raw.clippingRatio > 0.03) {
    score -= 42;
    notes.push(`Severe digital clipping detected (${(raw.clippingRatio * 100).toFixed(2)}% clipped samples).`);
  } else if (raw.clippingRatio > 0.008) {
    score -= 18;
    notes.push(`Moderate peak clipping detected (${(raw.clippingRatio * 100).toFixed(2)}% samples).`);
  }

  if (raw.rmsDb < -30) {
    score -= 28;
    notes.push(`Audio mix is far too quiet (${raw.rmsDb} dBFS; target -18 to -10 dBFS).`);
  } else if (raw.rmsDb > -6.5) {
    score -= 22;
    notes.push(`Audio mix is overly compressed/loud (${raw.rmsDb} dBFS), risking distortion.`);
  } else if (raw.rmsDb >= -20 && raw.rmsDb <= -9) {
    notes.push(`Loudness within healthy commercial range (${raw.rmsDb} dBFS).`);
  }

  if (raw.silenceRatio > 0.45) {
    score -= 18;
    notes.push(`High dead-air ratio (${Math.round(raw.silenceRatio * 100)}% silent frames).`);
  }

  if (raw.voiceBandRatio < 0.38) {
    score -= 20;
    notes.push('Low voice-band clarity ratio — background music or noise may overpower speech.');
  }

  if (raw.syncOffsetMs > 300) {
    score -= 18;
    notes.push(`Audio/video duration mismatch detected (${raw.syncOffsetMs}ms drift).`);
  }

  const finalScore = Math.max(5, Math.min(100, Math.round(score)));
  const status: AudioAnalysis['status'] =
    finalScore < 45 ? 'critical' : finalScore < 72 ? 'warning' : 'pass';

  return {
    ...raw,
    score: finalScore,
    status,
    notes,
  };
}
