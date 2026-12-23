import { describe, expect, it } from 'vitest';
import {
  computeBrandColorMatch,
  computeFrameDelta,
  computeLaplacianSharpness,
  computeLuminanceAndContrast,
  hexToRgb,
} from '../cvAnalysis';
import { buildMissingAudioResult, scoreAudioMetrics } from '../audioAnalysis';
import { DEFAULT_BRANDS } from '../../data/brands';
import { DEFAULT_EVAL_CONFIG } from '../../data/framework';
import { buildCalibrationHumanReviews, DEMO_SCENARIOS, runDemoScenarioEvaluation } from '../demoFixtures';
import { executeTestCase, INITIAL_TEST_CASES } from '../../data/testCases';
import { computeValidationMetrics } from '../validationMetrics';

describe('BrandEval AI — Core CV, Audio, Scoring & Validation Engine', () => {
  const solara = DEFAULT_BRANDS[0];

  it('parses hex colors and measures real pixel brand color alignment', () => {
    expect(hexToRgb('#FF6B1A')).toEqual({ r: 255, g: 107, b: 26 });
    expect(hexToRgb('invalid')).toBeNull();

    // Create a 16-pixel RGBA buffer filled with Solara primary orange (#FF6B1A)
    const orangePixels = new Uint8ClampedArray(16 * 4);
    for (let i = 0; i < orangePixels.length; i += 4) {
      orangePixels[i] = 255;
      orangePixels[i + 1] = 107;
      orangePixels[i + 2] = 26;
      orangePixels[i + 3] = 255;
    }
    expect(computeBrandColorMatch(orangePixels, ['#FF6B1A'])).toBe(100);
    expect(computeBrandColorMatch(orangePixels, ['#0000FF'])).toBe(0);
  });

  it('distinguishes flat blurry frames from sharp high-edge frames via Laplacian variance', () => {
    const w = 32;
    const h = 32;
    const flat = new Uint8ClampedArray(w * h * 4).fill(128);
    const sharp = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const val = (x + y) % 2 === 0 ? 255 : 0;
        const idx = (y * w + x) * 4;
        sharp[idx] = val;
        sharp[idx + 1] = val;
        sharp[idx + 2] = val;
        sharp[idx + 3] = 255;
      }
    }
    expect(computeLaplacianSharpness(flat, w, h)).toBe(0);
    expect(computeLaplacianSharpness(sharp, w, h)).toBeGreaterThan(70);
    expect(computeLuminanceAndContrast(flat).brightnessScore).toBe(50);
    expect(computeFrameDelta(flat, sharp)).toBeGreaterThan(50);
  });

  it('scores audio DSP metrics and rejects missing or severely clipped audio', () => {
    const missing = buildMissingAudioResult('No audio stream');
    expect(missing.status).toBe('critical');
    expect(missing.hasAudio).toBe(false);

    const clean = scoreAudioMetrics({
      hasAudio: true,
      durationSec: 15,
      rmsDb: -14,
      peakAmplitude: 0.85,
      clippingRatio: 0,
      silenceRatio: 0.08,
      dynamicRangeDb: 11,
      voiceBandRatio: 0.8,
      syncOffsetMs: 25,
      method: 'WEB_AUDIO_ENGINE',
    });
    expect(clean.status).toBe('pass');
    expect(clean.score).toBeGreaterThanOrEqual(85);
  });

  it('enforces Critical Failure Gate on Scenarios A, B, C, D and verifies Revised A improvement', () => {
    const scenA = DEMO_SCENARIOS.find((s) => s.id === 'scenario-a')!;
    const scenB = DEMO_SCENARIOS.find((s) => s.id === 'scenario-b')!;
    const scenC = DEMO_SCENARIOS.find((s) => s.id === 'scenario-c')!;
    const scenD = DEMO_SCENARIOS.find((s) => s.id === 'scenario-d')!;
    const scenARev = DEMO_SCENARIOS.find((s) => s.id === 'scenario-a-revised')!;

    const runA = runDemoScenarioEvaluation(scenA, solara, DEFAULT_EVAL_CONFIG);
    const runB = runDemoScenarioEvaluation(scenB, solara, DEFAULT_EVAL_CONFIG);
    const runC = runDemoScenarioEvaluation(scenC, solara, DEFAULT_EVAL_CONFIG);
    const runD = runDemoScenarioEvaluation(scenD, solara, DEFAULT_EVAL_CONFIG);
    const runARev = runDemoScenarioEvaluation(scenARev, solara, DEFAULT_EVAL_CONFIG, runA.id);

    // Scenario A: High average score (~79+) MUST still be REJECTED due to CR-01 wrong logo
    expect(runA.decision).toBe('REJECTED');
    expect(runA.criticalFailures.some((c) => c.criticalRuleId === 'CR-01')).toBe(true);

    // Scenario B: Brand compliant but missing CTA -> NEEDS REVISION
    expect(runB.decision).toBe('NEEDS REVISION');
    expect(runB.issues.some((i) => i.issue.includes('CTA'))).toBe(true);

    // Scenario C: Crisp visuals but severe audio clipping -> REJECTED
    expect(runC.decision).toBe('REJECTED');
    expect(runC.criticalFailures.some((c) => c.criticalRuleId === 'CR-06')).toBe(true);

    // Scenario D: Gold standard -> PUBLISH READY
    expect(runD.decision).toBe('PUBLISH READY');
    expect(runD.criticalFailures.length).toBe(0);

    // Revised A: Fixing the logo transitions REJECTED -> PUBLISH READY
    expect(runARev.decision).toBe('PUBLISH READY');
    expect(runARev.overallScore).toBeGreaterThan(runA.overallScore);
  });

  it('executes all 26 QA test cases with 100% pass rate against the real scoring engine', () => {
    expect(INITIAL_TEST_CASES.length).toBeGreaterThanOrEqual(25);
    const results = INITIAL_TEST_CASES.map((tc) => executeTestCase(tc, solara, DEFAULT_EVAL_CONFIG));
    const failed = results.filter((r) => r.status !== 'PASS');
    expect(failed).toEqual([]);
  });

  it('computes accurate validation metrics (Accuracy, Precision, Recall, F1, Kappa, MAE, FPR)', () => {
    const runs = DEMO_SCENARIOS.filter((s) => !s.isRevised).map((spec) =>
      runDemoScenarioEvaluation(spec, solara, DEFAULT_EVAL_CONFIG)
    );
    const reviews = buildCalibrationHumanReviews(runs);
    const report = computeValidationMetrics(runs, reviews, true);

    expect(report.pairCount).toBe(4);
    expect(report.accuracy).toBe(1);
    expect(report.precisionPublishReady).toBe(1);
    expect(report.falsePositiveRate).toBe(0);
    expect(report.cohensKappa).toBe(1);
    expect(report.mae).toBeLessThan(15);
  });
});
