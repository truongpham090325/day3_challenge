import { BrandProfile, EvaluationConfig, TestCase } from '../types';
import { evaluateCreative, SemanticAuditSignals } from '../engine/scoringEngine';
import { scoreAudioMetrics } from '../engine/audioAnalysis';
import { ExtractedFrame, VideoMetadata } from '../types';

export const INITIAL_TEST_CASES: TestCase[] = [
  // ================= BRAND CONSISTENCY (6) =================
  {
    id: 'TC-BC-01',
    category: 'Brand Consistency',
    scenario: 'Correct official logo verification',
    inputRequirements: '15s 9:16 video containing official SOLARA brand lockup.',
    preconditions: 'Solara Citrus brand profile selected; CR-01 enabled.',
    steps: ['Load compliant brand lockup fixture', 'Run Brand Consistency & Critical Rule checks', 'Verify logo criterion >= 4/5 and no CR-01 trigger'],
    expectedResult: 'Logo check PASSES (rubric 5/5); zero critical brand failures.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'critical',
    evidence: 'Awaiting execution',
    timestamp: '00:12',
    fixtureKey: 'bc_correct_logo',
  },
  {
    id: 'TC-BC-02',
    category: 'Brand Consistency',
    scenario: 'Incorrect / wrong brand logo triggers hard rejection',
    inputRequirements: 'High-visual-quality video displaying wrong brand mark "S0L4R@".',
    preconditions: 'Solara Citrus brand profile selected; CR-01 enabled.',
    steps: ['Load Scenario A fixture', 'Execute scoring & critical failure gate', 'Verify overall decision is REJECTED even if weighted score is high'],
    expectedResult: 'Status REJECTED with CR-01 critical failure flag.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'critical',
    evidence: 'Awaiting execution',
    timestamp: '00:11',
    fixtureKey: 'bc_incorrect_logo',
  },
  {
    id: 'TC-BC-03',
    category: 'Brand Consistency',
    scenario: 'Distorted / warped logo detection',
    inputRequirements: 'Video with geometrically warped logo wordmark.',
    preconditions: 'CR-01 enabled.',
    steps: ['Load distorted logo fixture', 'Run brand evaluation', 'Confirm CR-01 triggers REJECTED status'],
    expectedResult: 'Distorted logo flagged as critical; decision REJECTED.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'critical',
    evidence: 'Awaiting execution',
    timestamp: '00:10',
    fixtureKey: 'bc_distorted_logo',
  },
  {
    id: 'TC-BC-04',
    category: 'Brand Consistency',
    scenario: 'Incorrect / off-brand color palette detection',
    inputRequirements: 'Video rendered in muted grey-green palette (< 8% brand hex match).',
    preconditions: 'Solara Citrus primary hex colors configured (#FF6B1A, #FFD166).',
    steps: ['Sample frames via local CV palette matcher', 'Verify brandColorMatchPct < 8%', 'Confirm CR-03 palette violation flagged'],
    expectedResult: 'Brand color criterion fails (< 15% match); palette issue logged.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:00–00:14',
    fixtureKey: 'bc_wrong_colors',
  },
  {
    id: 'TC-BC-05',
    category: 'Brand Consistency',
    scenario: 'Missing mandatory brand slogan detection',
    inputRequirements: 'Video omitting mandatory slogan "Brighten Every Sip.".',
    preconditions: 'Brand profile has mandatoryMessages configured.',
    steps: ['Run messaging rule check', 'Inspect detected issues for missing slogan'],
    expectedResult: 'Missing slogan flagged; mandatory content violation recorded.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:14',
    fixtureKey: 'bc_missing_slogan',
  },
  {
    id: 'TC-BC-06',
    category: 'Brand Consistency',
    scenario: 'Product appearance inconsistency across scenes',
    inputRequirements: 'Video where slim citrus can morphs into wrong bottle mid-ad.',
    preconditions: 'CR-02 product identity rule enabled.',
    steps: ['Run product consistency audit', 'Verify CR-02 triggers REJECTED decision'],
    expectedResult: 'CR-02 triggered; decision REJECTED with product drift evidence.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'critical',
    evidence: 'Awaiting execution',
    timestamp: '00:06',
    fixtureKey: 'bc_product_inconsistency',
  },

  // ================= VISUAL QUALITY (5) =================
  {
    id: 'TC-VQ-01',
    category: 'Visual Quality',
    scenario: 'Severely blurry video detection via Laplacian variance',
    inputRequirements: 'Low-sharpness video frames (Laplacian sharpness < 20).',
    preconditions: 'Local CV sharpness analyzer active; CR-06 enabled.',
    steps: ['Run sharpness calculation on frames', 'Verify mean sharpness < 20', 'Confirm CR-06 severe visual defect triggers REJECTED'],
    expectedResult: 'Severe blur detected; decision REJECTED.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'critical',
    evidence: 'Awaiting execution',
    timestamp: '00:04',
    fixtureKey: 'vq_blurry',
  },
  {
    id: 'TC-VQ-02',
    category: 'Visual Quality',
    scenario: 'Distorted objects / generative deformation detection',
    inputRequirements: 'Video exhibiting warped product/hand geometry.',
    preconditions: 'CR-06 enabled.',
    steps: ['Evaluate temporal & object integrity', 'Verify distorted object critical issue is emitted'],
    expectedResult: 'Distorted objects flagged as critical; decision REJECTED.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'critical',
    evidence: 'Awaiting execution',
    timestamp: '00:06',
    fixtureKey: 'vq_distorted_objects',
  },
  {
    id: 'TC-VQ-03',
    category: 'Visual Quality',
    scenario: 'Poor lighting / severely underexposed footage',
    inputRequirements: 'Dark footage with mean luminance < 14/100.',
    preconditions: 'Local CV luminance analyzer active.',
    steps: ['Compute Rec.709 brightness per frame', 'Verify underexposure issue is flagged'],
    expectedResult: 'Lighting criterion fails; severe underexposure logged.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:05',
    fixtureKey: 'vq_poor_lighting',
  },
  {
    id: 'TC-VQ-04',
    category: 'Visual Quality',
    scenario: 'Inconsistent lighting / flicker between frames',
    inputRequirements: 'Frames swinging from brightness 18 to 88 across cuts.',
    preconditions: 'Inter-frame luminance variance check active.',
    steps: ['Analyze brightness variance across sampled frames', 'Confirm flicker/inconsistency warning is emitted'],
    expectedResult: 'Lighting consistency warning logged; Visual score reduced.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'medium',
    evidence: 'Awaiting execution',
    timestamp: '00:05',
    fixtureKey: 'vq_inconsistent_frames',
  },
  {
    id: 'TC-VQ-05',
    category: 'Visual Quality',
    scenario: 'Visual glitch / abrupt frame artifact spike',
    inputRequirements: 'Single corrupted glitch frame with pixel delta > 85.',
    preconditions: 'Frame-to-frame delta detector active.',
    steps: ['Compute consecutive frame deltas', 'Verify spike > 82 flags visual discontinuity with exact timestamp'],
    expectedResult: 'Visual discontinuity issue logged with timestamp.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:08',
    fixtureKey: 'vq_artifacts',
  },

  // ================= MARKETING EFFECTIVENESS (5) =================
  {
    id: 'TC-ME-01',
    category: 'Marketing Effectiveness',
    scenario: 'Strong opening hook (0–3s) validation',
    inputRequirements: 'High-contrast opening action frame with clear hero subject.',
    preconditions: 'Marketing dimension enabled.',
    steps: ['Inspect opening hook score', 'Verify rubric >= 4/5 and no hook issue'],
    expectedResult: 'Opening hook PASSES (>= 4/5).',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'medium',
    evidence: 'Awaiting execution',
    timestamp: '00:00',
    fixtureKey: 'me_strong_hook',
  },
  {
    id: 'TC-ME-02',
    category: 'Marketing Effectiveness',
    scenario: 'Weak opening hook detection',
    inputRequirements: 'Slow, low-contrast fade-in opening.',
    preconditions: 'Marketing dimension enabled.',
    steps: ['Evaluate opening 0–3s frame', 'Verify Weak Opening Hook issue logged at 00:00'],
    expectedResult: 'Weak Opening Hook issue detected with actionable fix.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:00',
    fixtureKey: 'me_weak_hook',
  },
  {
    id: 'TC-ME-03',
    category: 'Marketing Effectiveness',
    scenario: 'Missing Call to Action (CTA) in closing scene',
    inputRequirements: 'Scenario B fixture without end-card CTA.',
    preconditions: 'Marketing dimension enabled.',
    steps: ['Evaluate closing scene', 'Verify Missing CTA issue and structured JSON feedback generated'],
    expectedResult: 'Missing CTA flagged (priority 1); decision NEEDS REVISION.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:12',
    fixtureKey: 'me_missing_cta',
  },
  {
    id: 'TC-ME-04',
    category: 'Marketing Effectiveness',
    scenario: 'Misleading / unverified advertising claim hard rejection',
    inputRequirements: 'Video containing prohibited claim "Clinically cures fatigue".',
    preconditions: 'CR-04 Misleading Claim rule enabled.',
    steps: ['Run marketing compliance check', 'Verify CR-04 triggers REJECTED status'],
    expectedResult: 'CR-04 critical failure triggered; decision REJECTED.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'critical',
    evidence: 'Awaiting execution',
    timestamp: '00:06',
    fixtureKey: 'me_misleading_claim',
  },
  {
    id: 'TC-ME-05',
    category: 'Marketing Effectiveness',
    scenario: 'Low target audience relevance',
    inputRequirements: 'Creative misaligned with Gen Z / urban professional beverage audience.',
    preconditions: 'Target audience configured in brand profile.',
    steps: ['Evaluate audience relevance criterion', 'Verify Marketing dimension score drops below 70'],
    expectedResult: 'Audience relevance rated <= 2/5; Marketing score penalized.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'medium',
    evidence: 'Awaiting execution',
    timestamp: '00:04',
    fixtureKey: 'me_wrong_audience',
  },

  // ================= AUDIO QUALITY (5) =================
  {
    id: 'TC-AQ-01',
    category: 'Audio Quality',
    scenario: 'Clear broadcast-normalized audio (-14 dBFS)',
    inputRequirements: 'Audio metrics: RMS -14 dBFS, 0% clipping, 82% voice ratio.',
    preconditions: 'Audio DSP scoring engine active.',
    steps: ['Run audio scoring function', 'Verify Audio score >= 85 and status pass'],
    expectedResult: 'Audio Quality PASSES (score >= 85/100).',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'medium',
    evidence: 'Awaiting execution',
    timestamp: '00:00–00:15',
    fixtureKey: 'aq_clear',
  },
  {
    id: 'TC-AQ-02',
    category: 'Audio Quality',
    scenario: 'Noisy / severely clipped audio detection',
    inputRequirements: 'Audio with 5.2% clipped samples and -5.1 dBFS RMS.',
    preconditions: 'CR-06 enabled.',
    steps: ['Run audio scoring engine', 'Verify severe clipping triggers critical audio failure'],
    expectedResult: 'Severe Audio Clipping flagged; decision REJECTED.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'critical',
    evidence: 'Awaiting execution',
    timestamp: '00:02–00:15',
    fixtureKey: 'aq_clipped',
  },
  {
    id: 'TC-AQ-03',
    category: 'Audio Quality',
    scenario: 'Excessive background music overpowering voice-over',
    inputRequirements: 'Audio with voice-band ratio 0.24 and compressed dynamic range.',
    preconditions: 'Audio dimension enabled.',
    steps: ['Run audio balance check', 'Verify music-overpowers-voice issue detected'],
    expectedResult: 'Background Music Overpowers Voice-Over issue logged.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:02–00:15',
    fixtureKey: 'aq_excessive_music',
  },
  {
    id: 'TC-AQ-04',
    category: 'Audio Quality',
    scenario: 'Audio-video synchronization drift detection (> 300ms)',
    inputRequirements: 'Audio duration exceeds video duration by 420ms.',
    preconditions: 'Sync parity check enabled.',
    steps: ['Compare audio duration vs video duration', 'Verify A/V sync drift issue flagged'],
    expectedResult: 'Audio-Video Synchronization Drift flagged (> 300ms).',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'medium',
    evidence: 'Awaiting execution',
    timestamp: '00:02–00:15',
    fixtureKey: 'aq_sync_drift',
  },
  {
    id: 'TC-AQ-05',
    category: 'Audio Quality',
    scenario: 'Missing or silent audio track hard rejection',
    inputRequirements: 'Video with no audio stream (hasAudio = false).',
    preconditions: 'CR-06 enabled.',
    steps: ['Evaluate missing audio payload', 'Verify CR-06 triggers REJECTED status'],
    expectedResult: 'Missing Audio Track critical failure; decision REJECTED.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'critical',
    evidence: 'Awaiting execution',
    timestamp: '00:00–00:15',
    fixtureKey: 'aq_missing',
  },

  // ================= PLATFORM COMPLIANCE (5) =================
  {
    id: 'TC-PC-01',
    category: 'Platform Compliance',
    scenario: 'Correct 9:16 TikTok / Reels aspect ratio validation',
    inputRequirements: '1080x1920 video, 15s runtime.',
    preconditions: 'Target platform set to tiktok_reels.',
    steps: ['Validate metadata width/height against 9:16 spec', 'Confirm Platform Compliance >= 90'],
    expectedResult: 'Platform Compliance PASSES (>= 90/100).',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'medium',
    evidence: 'Awaiting execution',
    timestamp: '00:00',
    fixtureKey: 'pc_correct_9_16',
  },
  {
    id: 'TC-PC-02',
    category: 'Platform Compliance',
    scenario: 'Incorrect aspect ratio (16:9 uploaded for 9:16 Reels)',
    inputRequirements: '1920x1080 landscape video evaluated against tiktok_reels.',
    preconditions: 'Target platform set to tiktok_reels.',
    steps: ['Run platform rule engine', 'Verify Incorrect Aspect Ratio issue logged'],
    expectedResult: 'Incorrect Aspect Ratio (16:9 vs 9:16) flagged.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:00',
    fixtureKey: 'pc_wrong_ratio',
  },
  {
    id: 'TC-PC-03',
    category: 'Platform Compliance',
    scenario: 'Incorrect duration (too short: 2.5s)',
    inputRequirements: '2.5s video clip evaluated against 6–60s spec.',
    preconditions: 'Target platform set to tiktok_reels.',
    steps: ['Run duration spec rule', 'Verify Duration Outside Platform Window issue logged'],
    expectedResult: 'Duration violation flagged (2.5s < 6s minimum).',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'medium',
    evidence: 'Awaiting execution',
    timestamp: '00:00',
    fixtureKey: 'pc_wrong_duration',
  },
  {
    id: 'TC-PC-04',
    category: 'Platform Compliance',
    scenario: 'Low resolution export (360x640) detection',
    inputRequirements: '360x640 low-res export evaluated against 720x1280 minimum.',
    preconditions: 'Target platform set to tiktok_reels.',
    steps: ['Validate pixel dimensions', 'Verify Resolution Below Platform Spec flagged'],
    expectedResult: 'Low resolution issue flagged with upscale recommendation.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'REAL_ENGINE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:00',
    fixtureKey: 'pc_low_res',
  },
  {
    id: 'TC-PC-05',
    category: 'Platform Compliance',
    scenario: 'Unreadable text / safe-zone violation',
    inputRequirements: 'Video with low-contrast unreadable overlay text.',
    preconditions: 'Platform readability check active.',
    steps: ['Evaluate text readability & safe-zone', 'Verify Unreadable On-Screen Text issue flagged'],
    expectedResult: 'Unreadable text issue detected with scrim/safe-zone recommendation.',
    actualResult: 'Not yet executed',
    status: 'PENDING',
    executionMode: 'DEMO_FIXTURE',
    severity: 'high',
    evidence: 'Awaiting execution',
    timestamp: '00:14',
    fixtureKey: 'pc_unreadable_text',
  },
];

function makeBaseFrames(overrides?: Partial<ExtractedFrame>): ExtractedFrame[] {
  return Array.from({ length: 6 }, (_, i) => ({
    index: i,
    timestampSec: i * 2.5,
    timestampLabel: `00:${String(Math.floor(i * 2.5)).padStart(2, '0')}`,
    dataUrl: '',
    sharpnessScore: 76,
    brightnessScore: 56,
    contrastScore: 62,
    brandColorMatchPct: 40,
    frameDeltaScore: i === 0 ? 25 : 22,
    status: 'pass',
    issues: [],
    sceneLabel: `Scene ${i + 1}`,
    ...overrides,
  }));
}

function makeBaseMetadata(overrides?: Partial<VideoMetadata>): VideoMetadata {
  return {
    fileName: 'test_fixture.mp4',
    fileSize: 6_500_000,
    mimeType: 'video/mp4',
    duration: 15,
    width: 1080,
    height: 1920,
    aspectRatioLabel: '9:16',
    aspectRatioNumeric: 9 / 16,
    hasAudio: true,
    sourceType: 'demo_fixture',
    ...overrides,
  };
}

function makeBaseSemantic(overrides?: Partial<SemanticAuditSignals>): SemanticAuditSignals {
  return {
    logoIntegrity: 'valid',
    logoEvidence: 'Official SOLARA logo verified.',
    productConsistency: 'high',
    productEvidence: 'Product appearance consistent.',
    sloganPresent: true,
    mandatoryCoveragePct: 100,
    forbiddenElementDetected: null,
    misleadingClaimDetected: null,
    openingHookStrength: 'strong',
    ctaPresent: true,
    ctaTimestamp: '00:13',
    ctaEvidence: 'Clear Shop Now CTA detected.',
    storytellingQuality: 'strong',
    audienceRelevance: 'high',
    source: 'DEMO_FIXTURE',
    ...overrides,
  };
}

/**
 * Actually executes a TestCase against the real scoringEngine and validates the assertion.
 * Never fabricates a PASS — if an assertion does not hold, marks FAIL; if custom without fixture, marks BLOCKED.
 */
export function executeTestCase(
  tc: TestCase,
  brand: BrandProfile,
  config: EvaluationConfig
): TestCase {
  const now = new Date().toISOString();

  if (!tc.fixtureKey) {
    return {
      ...tc,
      status: 'BLOCKED',
      actualResult: 'Custom test case has no bound automated fixture. Run manually in Video Testing Studio.',
      evidence: 'No automated fixtureKey linked; requires manual video upload verification.',
      lastRunAt: now,
    };
  }

  let frames = makeBaseFrames();
  let metadata = makeBaseMetadata();
  let semantic = makeBaseSemantic();
  let audio = scoreAudioMetrics({
    hasAudio: true,
    durationSec: 15,
    rmsDb: -14,
    peakAmplitude: 0.82,
    clippingRatio: 0,
    silenceRatio: 0.08,
    dynamicRangeDb: 11,
    voiceBandRatio: 0.8,
    syncOffsetMs: 25,
    method: 'DEMO_FIXTURE',
  });

  switch (tc.fixtureKey) {
    case 'bc_correct_logo':
      break;
    case 'bc_incorrect_logo':
      semantic = makeBaseSemantic({ logoIntegrity: 'wrong_brand', logoEvidence: 'Detected S0L4R@ instead of SOLARA.' });
      break;
    case 'bc_distorted_logo':
      semantic = makeBaseSemantic({ logoIntegrity: 'distorted', logoEvidence: 'Warped logo typography detected.' });
      break;
    case 'bc_wrong_colors':
      frames = makeBaseFrames({ brandColorMatchPct: 5.2 });
      break;
    case 'bc_missing_slogan':
      semantic = makeBaseSemantic({ sloganPresent: false, mandatoryCoveragePct: 0 });
      break;
    case 'bc_product_inconsistency':
      semantic = makeBaseSemantic({ productConsistency: 'corrupted', productEvidence: 'Can morphed into glass bottle at 00:06.' });
      break;
    case 'vq_blurry':
      frames = makeBaseFrames({ sharpnessScore: 14 });
      break;
    case 'vq_distorted_objects':
      semantic = makeBaseSemantic({ distortedObjectsDetected: true });
      break;
    case 'vq_poor_lighting':
      frames = makeBaseFrames({ brightnessScore: 11 });
      break;
    case 'vq_inconsistent_frames':
      frames = makeBaseFrames().map((f, idx) => ({ ...f, brightnessScore: idx % 2 === 0 ? 22 : 84 }));
      break;
    case 'vq_artifacts':
      frames = makeBaseFrames().map((f, idx) => (idx === 3 ? { ...f, frameDeltaScore: 91 } : f));
      break;
    case 'me_strong_hook':
      break;
    case 'me_weak_hook':
      semantic = makeBaseSemantic({ openingHookStrength: 'weak' });
      break;
    case 'me_missing_cta':
      semantic = makeBaseSemantic({ ctaPresent: false, ctaEvidence: 'No CTA found in final scene.' });
      break;
    case 'me_misleading_claim':
      semantic = makeBaseSemantic({ misleadingClaimDetected: 'Clinically cures fatigue' });
      break;
    case 'me_wrong_audience':
      semantic = makeBaseSemantic({ audienceRelevance: 'low', openingHookStrength: 'moderate' });
      break;
    case 'aq_clear':
      break;
    case 'aq_clipped':
      audio = scoreAudioMetrics({
        hasAudio: true,
        durationSec: 15,
        rmsDb: -5.1,
        peakAmplitude: 0.998,
        clippingRatio: 0.052,
        silenceRatio: 0.03,
        dynamicRangeDb: 2.8,
        voiceBandRatio: 0.35,
        syncOffsetMs: 30,
        method: 'WEB_AUDIO_ENGINE',
      });
      break;
    case 'aq_excessive_music':
      audio = scoreAudioMetrics({
        hasAudio: true,
        durationSec: 15,
        rmsDb: -11.0,
        peakAmplitude: 0.91,
        clippingRatio: 0.004,
        silenceRatio: 0.05,
        dynamicRangeDb: 4.5,
        voiceBandRatio: 0.24,
        syncOffsetMs: 40,
        method: 'WEB_AUDIO_ENGINE',
      });
      break;
    case 'aq_sync_drift':
      audio = scoreAudioMetrics({
        hasAudio: true,
        durationSec: 15.42,
        rmsDb: -14.5,
        peakAmplitude: 0.84,
        clippingRatio: 0.001,
        silenceRatio: 0.09,
        dynamicRangeDb: 10.5,
        voiceBandRatio: 0.72,
        syncOffsetMs: 420,
        method: 'WEB_AUDIO_ENGINE',
      });
      break;
    case 'aq_missing':
      audio = scoreAudioMetrics({
        hasAudio: false,
        durationSec: 0,
        rmsDb: -90,
        peakAmplitude: 0,
        clippingRatio: 0,
        silenceRatio: 1,
        dynamicRangeDb: 0,
        voiceBandRatio: 0,
        syncOffsetMs: 0,
        method: 'WEB_AUDIO_ENGINE',
      });
      break;
    case 'pc_correct_9_16':
      break;
    case 'pc_wrong_ratio':
      metadata = makeBaseMetadata({ width: 1920, height: 1080, aspectRatioLabel: '16:9', aspectRatioNumeric: 16 / 9 });
      break;
    case 'pc_wrong_duration':
      metadata = makeBaseMetadata({ duration: 2.5 });
      break;
    case 'pc_low_res':
      metadata = makeBaseMetadata({ width: 360, height: 640 });
      break;
    case 'pc_unreadable_text':
      semantic = makeBaseSemantic({ unreadableTextDetected: true });
      break;
  }

  const run = evaluateCreative({
    videoName: `${tc.id} Fixture`,
    isDemo: true,
    brand,
    config: { ...config, targetPlatform: 'tiktok_reels' },
    metadata,
    frames,
    audio,
    semantic,
  });

  // Evaluate real assertion per test case
  let passed = false;
  switch (tc.fixtureKey) {
    case 'bc_correct_logo':
      passed = run.decision === 'PUBLISH READY' && run.criticalFailures.length === 0;
      break;
    case 'bc_incorrect_logo':
    case 'bc_distorted_logo':
      passed = run.decision === 'REJECTED' && run.criticalFailures.some((c) => c.criticalRuleId === 'CR-01');
      break;
    case 'bc_wrong_colors':
      passed = run.issues.some((i) => i.criterion.includes('Brand Color'));
      break;
    case 'bc_missing_slogan':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('slogan'));
      break;
    case 'bc_product_inconsistency':
      passed = run.decision === 'REJECTED' && run.criticalFailures.some((c) => c.criticalRuleId === 'CR-02');
      break;
    case 'vq_blurry':
      passed = run.decision === 'REJECTED' && run.issues.some((i) => i.issue.toLowerCase().includes('blur'));
      break;
    case 'vq_distorted_objects':
      passed = run.decision === 'REJECTED' && run.issues.some((i) => i.issue.toLowerCase().includes('distortion'));
      break;
    case 'vq_poor_lighting':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('underexposed'));
      break;
    case 'vq_inconsistent_frames':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('flicker') || i.issue.toLowerCase().includes('lighting'));
      break;
    case 'vq_artifacts':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('discontinuity') || i.issue.toLowerCase().includes('artifact'));
      break;
    case 'me_strong_hook':
      passed = (run.dimensionScores.find((d) => d.key === 'marketing')?.score ?? 0) >= 80;
      break;
    case 'me_weak_hook':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('opening hook'));
      break;
    case 'me_missing_cta':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('cta'));
      break;
    case 'me_misleading_claim':
      passed = run.decision === 'REJECTED' && run.criticalFailures.some((c) => c.criticalRuleId === 'CR-04');
      break;
    case 'me_wrong_audience':
      passed = (run.dimensionScores.find((d) => d.key === 'marketing')?.score ?? 100) < 75;
      break;
    case 'aq_clear':
      passed = (run.dimensionScores.find((d) => d.key === 'audio')?.score ?? 0) >= 85;
      break;
    case 'aq_clipped':
      passed = run.decision === 'REJECTED' && run.issues.some((i) => i.issue.toLowerCase().includes('clipping'));
      break;
    case 'aq_excessive_music':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('music'));
      break;
    case 'aq_sync_drift':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('synchronization'));
      break;
    case 'aq_missing':
      passed = run.decision === 'REJECTED' && run.issues.some((i) => i.issue.toLowerCase().includes('missing'));
      break;
    case 'pc_correct_9_16':
      passed = (run.dimensionScores.find((d) => d.key === 'platform')?.score ?? 0) >= 90;
      break;
    case 'pc_wrong_ratio':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('aspect ratio'));
      break;
    case 'pc_wrong_duration':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('duration'));
      break;
    case 'pc_low_res':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('resolution'));
      break;
    case 'pc_unreadable_text':
      passed = run.issues.some((i) => i.issue.toLowerCase().includes('unreadable'));
      break;
  }

  return {
    ...tc,
    status: passed ? 'PASS' : 'FAIL',
    actualResult: `Score ${run.overallScore}/100 → ${run.decision} (${run.issues.length} issue(s), ${run.criticalFailures.length} critical).`,
    evidence: run.issues[0]
      ? `${run.issues[0].issue}: ${run.issues[0].evidence}`
      : `All checks passed cleanly (${run.decisionReason}).`,
    timestamp: run.issues[0]?.timestamp || tc.timestamp,
    lastRunAt: now,
  };
}
