import { EvaluationRun, HumanReview, PublishDecision } from '../types';

export interface ValidationPair {
  runId: string;
  videoName: string;
  aiScore: number;
  humanScore: number;
  aiDecision: PublishDecision;
  humanDecision: PublishDecision;
  isDemoCalibration: boolean;
}

export interface ValidationMetricsReport {
  pairCount: number;
  accuracy: number; // 0-1
  precisionPublishReady: number; // 0-1
  recallPublishReady: number; // 0-1
  f1PublishReady: number; // 0-1
  falsePositiveRate: number; // Defective videos falsely approved as PUBLISH READY
  falsePositivesCount: number;
  cohensKappa: number; // -1 to 1
  mae: number; // Mean Absolute Error on 0-100 score
  confusionMatrix: Record<PublishDecision, Record<PublishDecision, number>>;
  pairs: ValidationPair[];
}

const DECISIONS: PublishDecision[] = ['PUBLISH READY', 'NEEDS REVISION', 'REJECTED'];

export function computeValidationMetrics(
  runs: EvaluationRun[],
  reviews: HumanReview[],
  includeDemoCalibration = true
): ValidationMetricsReport {
  const runMap = new Map<string, EvaluationRun>();
  runs.forEach((r) => runMap.set(r.id, r));

  const pairs: ValidationPair[] = [];
  for (const rev of reviews) {
    if (!includeDemoCalibration && rev.isDemoCalibration) continue;
    const run = runMap.get(rev.runId);
    if (!run) continue;
    pairs.push({
      runId: run.id,
      videoName: run.videoName,
      aiScore: run.overallScore,
      humanScore: rev.overallScore,
      aiDecision: run.decision,
      humanDecision: rev.decision,
      isDemoCalibration: rev.isDemoCalibration,
    });
  }

  const matrix: Record<PublishDecision, Record<PublishDecision, number>> = {
    'PUBLISH READY': { 'PUBLISH READY': 0, 'NEEDS REVISION': 0, REJECTED: 0 },
    'NEEDS REVISION': { 'PUBLISH READY': 0, 'NEEDS REVISION': 0, REJECTED: 0 },
    REJECTED: { 'PUBLISH READY': 0, 'NEEDS REVISION': 0, REJECTED: 0 },
  };

  if (pairs.length === 0) {
    return {
      pairCount: 0,
      accuracy: 0,
      precisionPublishReady: 0,
      recallPublishReady: 0,
      f1PublishReady: 0,
      falsePositiveRate: 0,
      falsePositivesCount: 0,
      cohensKappa: 0,
      mae: 0,
      confusionMatrix: matrix,
      pairs: [],
    };
  }

  let exactMatches = 0;
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  let absErrorSum = 0;

  for (const p of pairs) {
    matrix[p.humanDecision][p.aiDecision]++;
    if (p.humanDecision === p.aiDecision) exactMatches++;

    const humanPos = p.humanDecision === 'PUBLISH READY';
    const aiPos = p.aiDecision === 'PUBLISH READY';
    if (humanPos && aiPos) tp++;
    else if (!humanPos && aiPos) fp++;
    else if (humanPos && !aiPos) fn++;
    else tn++;

    absErrorSum += Math.abs(p.aiScore - p.humanScore);
  }

  const n = pairs.length;
  const accuracy = exactMatches / n;
  const precisionPublishReady = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recallPublishReady = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1PublishReady =
    precisionPublishReady + recallPublishReady > 0
      ? (2 * precisionPublishReady * recallPublishReady) / (precisionPublishReady + recallPublishReady)
      : 0;
  const falsePositiveRate = fp + tn > 0 ? fp / (fp + tn) : 0;
  const mae = Math.round((absErrorSum / n) * 10) / 10;

  // Cohen's Kappa across the 3 publish classes
  let expectedAgreement = 0;
  for (const cls of DECISIONS) {
    const humanCount = pairs.filter((p) => p.humanDecision === cls).length;
    const aiCount = pairs.filter((p) => p.aiDecision === cls).length;
    expectedAgreement += (humanCount / n) * (aiCount / n);
  }
  const cohensKappa =
    1 - expectedAgreement > 0.0001
      ? Math.round(((accuracy - expectedAgreement) / (1 - expectedAgreement)) * 1000) / 1000
      : 1;

  return {
    pairCount: n,
    accuracy: Math.round(accuracy * 1000) / 1000,
    precisionPublishReady: Math.round(precisionPublishReady * 1000) / 1000,
    recallPublishReady: Math.round(recallPublishReady * 1000) / 1000,
    f1PublishReady: Math.round(f1PublishReady * 1000) / 1000,
    falsePositiveRate: Math.round(falsePositiveRate * 1000) / 1000,
    falsePositivesCount: fp,
    cohensKappa,
    mae,
    confusionMatrix: matrix,
    pairs,
  };
}
