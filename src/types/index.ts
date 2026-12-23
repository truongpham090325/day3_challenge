export type DimensionKey =
  | 'brand'
  | 'creative'
  | 'visual'
  | 'marketing'
  | 'audio'
  | 'platform';

export type PublishDecision = 'PUBLISH READY' | 'NEEDS REVISION' | 'REJECTED';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type ExecutionSource =
  | 'LOCAL_CV_ENGINE'
  | 'WEB_AUDIO_ENGINE'
  | 'RULE_ENGINE'
  | 'SIMULATED_LLM_JUDGE'
  | 'DEMO_FIXTURE';

export type TargetPlatform = 'tiktok_reels' | 'youtube_landscape' | 'instagram_square';

export interface BrandProfile {
  id: string;
  name: string;
  tagline: string;
  description: string;
  logoText: string;
  logoPrimaryColor: string;
  logoAccentColor: string;
  primaryColors: string[];
  secondaryColors: string[];
  fonts: string[];
  slogan: string;
  productName: string;
  productDescription: string;
  targetAudience: string;
  campaignObjective: string;
  mandatoryMessages: string[];
  forbiddenElements: string[];
  defaultPlatform: TargetPlatform;
  isDemoSample?: boolean;
}

export interface CriticalRuleConfig {
  id: string;
  name: string;
  dimension: DimensionKey;
  description: string;
  triggerCondition: string;
  defaultEnabled: boolean;
}

export interface EvaluationConfig {
  weights: Record<DimensionKey, number>;
  enabledDimensions: Record<DimensionKey, boolean>;
  publishReadyThreshold: number;
  needsRevisionThreshold: number;
  enableCriticalRules: boolean;
  enabledCriticalRuleIds: string[];
  targetPlatform: TargetPlatform;
  sampleFrameCount: number;
}

export interface VideoMetadata {
  fileName: string;
  fileSize: number;
  mimeType: string;
  duration: number;
  width: number;
  height: number;
  aspectRatioLabel: string;
  aspectRatioNumeric: number;
  hasAudio: boolean;
  sourceType: 'uploaded' | 'demo_fixture';
}

export interface ExtractedFrame {
  index: number;
  timestampSec: number;
  timestampLabel: string;
  dataUrl: string;
  sharpnessScore: number; // 0-100
  brightnessScore: number; // 0-100
  contrastScore: number; // 0-100
  brandColorMatchPct: number; // 0-100
  frameDeltaScore: number; // 0-100 (higher = more change from prev frame)
  status: 'pass' | 'warning' | 'critical';
  issues: string[];
  sceneLabel: string;
}

export interface AudioAnalysis {
  hasAudio: boolean;
  durationSec: number;
  rmsDb: number;
  peakAmplitude: number;
  clippingRatio: number; // 0-1
  silenceRatio: number; // 0-1
  dynamicRangeDb: number;
  voiceBandRatio: number; // 0-1
  syncOffsetMs: number;
  score: number; // 0-100
  status: 'pass' | 'warning' | 'critical';
  method: ExecutionSource;
  notes: string[];
}

export interface DetectedIssue {
  id: string;
  dimension: DimensionKey;
  criterion: string;
  issue: string;
  severity: Severity;
  timestamp: string;
  evidence: string;
  recommendedAction: string;
  priority: number;
  isCriticalFailure: boolean;
  criticalRuleId?: string;
  source: ExecutionSource;
}

export interface AgentFeedbackItem {
  issue: string;
  severity: Severity;
  timestamp: string;
  evidence: string;
  recommended_action: string;
  priority: number;
  dimension: DimensionKey;
  target_module: string;
}

export interface CriterionResult {
  name: string;
  score1to5: number;
  evidence: string;
  method: ExecutionSource;
  status: 'pass' | 'warning' | 'fail';
}

export interface DimensionScore {
  key: DimensionKey;
  label: string;
  score: number; // 0-100
  rubricScore: number; // 1-5
  weight: number; // percentage 0-100
  weightedContribution: number;
  status: 'pass' | 'warning' | 'fail';
  summary: string;
  criteria: CriterionResult[];
}

export interface PipelineStepLog {
  step: string;
  status: 'completed' | 'warning' | 'failed';
  durationMs: number;
  engine: ExecutionSource;
  detail: string;
}

export interface EvaluationRun {
  id: string;
  createdAt: string;
  videoName: string;
  scenarioId?: string;
  isDemo: boolean;
  brandId: string;
  brandName: string;
  config: EvaluationConfig;
  metadata: VideoMetadata;
  overallScore: number;
  rawWeightedScore: number;
  decision: PublishDecision;
  decisionReason: string;
  criticalFailures: DetectedIssue[];
  dimensionScores: DimensionScore[];
  issues: DetectedIssue[];
  frames: ExtractedFrame[];
  audio: AudioAnalysis;
  agentFeedback: AgentFeedbackItem[];
  pipelineTrace: PipelineStepLog[];
  revisedFromRunId?: string;
}

export type TestCaseCategory =
  | 'Brand Consistency'
  | 'Visual Quality'
  | 'Marketing Effectiveness'
  | 'Audio Quality'
  | 'Platform Compliance';

export type TestCaseStatus = 'PASS' | 'FAIL' | 'BLOCKED' | 'PENDING';

export interface TestCase {
  id: string;
  category: TestCaseCategory;
  scenario: string;
  inputRequirements: string;
  preconditions: string;
  steps: string[];
  expectedResult: string;
  actualResult: string;
  status: TestCaseStatus;
  executionMode: 'REAL_ENGINE' | 'DEMO_FIXTURE' | 'SIMULATED';
  severity: Severity;
  evidence: string;
  timestamp: string;
  lastRunAt?: string;
  isCustom?: boolean;
  fixtureKey?: string;
}

export interface HumanReview {
  id: string;
  runId: string;
  videoName: string;
  reviewerId: string;
  createdAt: string;
  isDemoCalibration: boolean;
  dimensionScores: Record<DimensionKey, number>; // 1-5
  overallScore: number; // 0-100
  decision: PublishDecision;
  criticalFlags: string[];
  comments: string;
}

export interface RubricCriterion {
  id: string;
  name: string;
  description: string;
  evaluationMethod: string;
  implementationStatus: ExecutionSource;
  weightWithinDimension: number;
  severity: Severity;
  expectedResult: string;
  rubric: Record<1 | 2 | 3 | 4 | 5, string>;
  commonFailures: string[];
  recommendedFixes: string[];
}

export interface DimensionFramework {
  key: DimensionKey;
  name: string;
  defaultWeight: number;
  description: string;
  criteria: RubricCriterion[];
}
