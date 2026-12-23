import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  BrandProfile,
  EvaluationConfig,
  EvaluationRun,
  HumanReview,
  TestCase,
} from '../types';
import { DEFAULT_BRANDS } from '../data/brands';
import { DEFAULT_EVAL_CONFIG } from '../data/framework';
import { executeTestCase, INITIAL_TEST_CASES } from '../data/testCases';
import {
  buildCalibrationHumanReviews,
  DEMO_SCENARIOS,
  runDemoScenarioEvaluation,
} from '../engine/demoFixtures';

export type NavSection =
  | 'overview'
  | 'framework'
  | 'studio'
  | 'testcases'
  | 'results'
  | 'inspector'
  | 'human'
  | 'validation'
  | 'improvement'
  | 'analytics'
  | 'docs';

export interface TestSuiteHistoryEntry {
  id: string;
  executedAt: string;
  total: number;
  passed: number;
  failed: number;
  blocked: number;
}

interface AppContextValue {
  activeSection: NavSection;
  setActiveSection: (s: NavSection) => void;
  brands: BrandProfile[];
  selectedBrandId: string;
  selectedBrand: BrandProfile;
  setSelectedBrandId: (id: string) => void;
  addBrand: (brand: BrandProfile) => void;
  updateBrand: (brand: BrandProfile) => void;
  evalConfig: EvaluationConfig;
  setEvalConfig: React.Dispatch<React.SetStateAction<EvaluationConfig>>;
  resetEvalConfig: () => void;
  runs: EvaluationRun[];
  activeRunId: string | null;
  activeRun: EvaluationRun | null;
  setActiveRunId: (id: string | null) => void;
  addRun: (run: EvaluationRun) => void;
  deleteRun: (id: string) => void;
  clearDemoRuns: () => void;
  testCases: TestCase[];
  testHistory: TestSuiteHistoryEntry[];
  runSingleTest: (id: string) => void;
  runAllTests: () => void;
  rerunFailedTests: () => void;
  addCustomTestCase: (tc: Omit<TestCase, 'status' | 'actualResult' | 'evidence' | 'isCustom'>) => void;
  humanReviews: HumanReview[];
  addHumanReview: (review: HumanReview) => void;
  demoLoaded: boolean;
  launchOneClickDemo: () => void;
  presentationMode: boolean;
  setPresentationMode: (v: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const STORAGE_KEYS = {
  brands: 'brandeval_brands_v1',
  runs: 'brandeval_runs_v1',
  tests: 'brandeval_tests_v1',
  testHistory: 'brandeval_test_history_v1',
  reviews: 'brandeval_human_reviews_v1',
};

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [brands, setBrands] = useState<BrandProfile[]>(() => safeLoad(STORAGE_KEYS.brands, DEFAULT_BRANDS));
  const [selectedBrandId, setSelectedBrandId] = useState<string>(DEFAULT_BRANDS[0].id);
  const [evalConfig, setEvalConfig] = useState<EvaluationConfig>(DEFAULT_EVAL_CONFIG);
  const [runs, setRuns] = useState<EvaluationRun[]>(() => safeLoad(STORAGE_KEYS.runs, []));
  const [activeRunId, setActiveRunId] = useState<string | null>(() => {
    const saved = safeLoad<EvaluationRun[]>(STORAGE_KEYS.runs, []);
    return saved[0]?.id ?? null;
  });
  const [testCases, setTestCases] = useState<TestCase[]>(() =>
    safeLoad(STORAGE_KEYS.tests, INITIAL_TEST_CASES)
  );
  const [testHistory, setTestHistory] = useState<TestSuiteHistoryEntry[]>(() =>
    safeLoad(STORAGE_KEYS.testHistory, [])
  );
  const [humanReviews, setHumanReviews] = useState<HumanReview[]>(() =>
    safeLoad(STORAGE_KEYS.reviews, [])
  );
  const [presentationMode, setPresentationMode] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.brands, JSON.stringify(brands));
    } catch {
      // Ignore quota errors
    }
  }, [brands]);

  useEffect(() => {
    try {
      // Limit stored runs to latest 20 to stay well under localStorage quota with frame thumbnails
      localStorage.setItem(STORAGE_KEYS.runs, JSON.stringify(runs.slice(0, 20)));
    } catch {
      // Fallback: strip base64 thumbnails if quota exceeded
      try {
        const compact = runs.slice(0, 12).map((r) => ({
          ...r,
          frames: r.frames.map((f) => ({ ...f, dataUrl: '' })),
        }));
        localStorage.setItem(STORAGE_KEYS.runs, JSON.stringify(compact));
      } catch {
        // Ignore
      }
    }
  }, [runs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tests, JSON.stringify(testCases));
    } catch {
      // Ignore
    }
  }, [testCases]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.testHistory, JSON.stringify(testHistory.slice(0, 20)));
    } catch {
      // Ignore
    }
  }, [testHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(humanReviews));
    } catch {
      // Ignore
    }
  }, [humanReviews]);

  const selectedBrand = useMemo(
    () => brands.find((b) => b.id === selectedBrandId) || brands[0] || DEFAULT_BRANDS[0],
    [brands, selectedBrandId]
  );

  const activeRun = useMemo(
    () => runs.find((r) => r.id === activeRunId) || runs[0] || null,
    [runs, activeRunId]
  );

  const demoLoaded = useMemo(() => runs.some((r) => r.isDemo), [runs]);

  const addBrand = (brand: BrandProfile) => {
    setBrands((prev) => [brand, ...prev]);
    setSelectedBrandId(brand.id);
    showToast(`Đã tạo hồ sơ thương hiệu "${brand.name}".`);
  };

  const updateBrand = (brand: BrandProfile) => {
    setBrands((prev) => prev.map((b) => (b.id === brand.id ? brand : b)));
    showToast(`Đã cập nhật hồ sơ thương hiệu "${brand.name}".`);
  };

  const resetEvalConfig = () => {
    setEvalConfig(DEFAULT_EVAL_CONFIG);
    showToast('Đã đặt lại cấu hình trọng số về mặc định.');
  };

  const addRun = (run: EvaluationRun) => {
    setRuns((prev) => [run, ...prev]);
    setActiveRunId(run.id);
  };

  const deleteRun = (id: string) => {
    setRuns((prev) => {
      const next = prev.filter((r) => r.id !== id);
      if (activeRunId === id) setActiveRunId(next[0]?.id ?? null);
      return next;
    });
  };

  const clearDemoRuns = () => {
    setRuns((prev) => prev.filter((r) => !r.isDemo));
    setHumanReviews((prev) => prev.filter((r) => !r.isDemoCalibration));
    showToast('Đã xóa các lượt chạy DEMO và đánh giá hiệu chuẩn mẫu.');
  };

  const runSingleTest = (id: string) => {
    setTestCases((prev) =>
      prev.map((tc) => (tc.id === id ? executeTestCase(tc, selectedBrand, evalConfig) : tc))
    );
  };

  const runAllTests = () => {
    const updated = testCases.map((tc) => executeTestCase(tc, selectedBrand, evalConfig));
    setTestCases(updated);
    const passed = updated.filter((t) => t.status === 'PASS').length;
    const failed = updated.filter((t) => t.status === 'FAIL').length;
    const blocked = updated.filter((t) => t.status === 'BLOCKED').length;
    setTestHistory((prev) => [
      {
        id: `SUITE-${Date.now().toString(36).toUpperCase()}`,
        executedAt: new Date().toISOString(),
        total: updated.length,
        passed,
        failed,
        blocked,
      },
      ...prev,
    ]);
    showToast(`Đã chạy ${updated.length} test case: ${passed} ĐẠT, ${failed} THẤT BẠI, ${blocked} BỊ CHẶN.`);
  };

  const rerunFailedTests = () => {
    setTestCases((prev) =>
      prev.map((tc) =>
        tc.status === 'FAIL' || tc.status === 'PENDING'
          ? executeTestCase(tc, selectedBrand, evalConfig)
          : tc
      )
    );
    showToast('Đã chạy lại các test case thất bại và chờ chạy.');
  };

  const addCustomTestCase = (
    tc: Omit<TestCase, 'status' | 'actualResult' | 'evidence' | 'isCustom'>
  ) => {
    const newCase: TestCase = {
      ...tc,
      status: 'PENDING',
      actualResult: 'Not yet executed',
      evidence: 'Awaiting execution',
      isCustom: true,
    };
    setTestCases((prev) => [newCase, ...prev]);
    showToast(`Đã thêm test case tùy chỉnh ${tc.id}.`);
  };

  const addHumanReview = (review: HumanReview) => {
    setHumanReviews((prev) => [review, ...prev.filter((r) => !(r.runId === review.runId && r.reviewerId === review.reviewerId))]);
    showToast(`Đã lưu đánh giá con người cho ${review.videoName}.`);
  };

  const launchOneClickDemo = () => {
    const solara = brands.find((b) => b.id === 'brand-solara') || DEFAULT_BRANDS[0];
    setSelectedBrandId(solara.id);

    const generatedRuns: EvaluationRun[] = [];
    const baseRunIds = new Map<string, string>();

    // First run base scenarios A, B, C, D
    for (const spec of DEMO_SCENARIOS.filter((s) => !s.isRevised)) {
      const run = runDemoScenarioEvaluation(spec, solara, DEFAULT_EVAL_CONFIG);
      generatedRuns.push(run);
      baseRunIds.set(spec.id, run.id);
    }

    // Then run revised scenarios linked to their originals for Agent Improvement Loop
    for (const spec of DEMO_SCENARIOS.filter((s) => s.isRevised)) {
      const parentId = spec.revisesScenarioId ? baseRunIds.get(spec.revisesScenarioId) : undefined;
      const run = runDemoScenarioEvaluation(spec, solara, DEFAULT_EVAL_CONFIG, parentId);
      generatedRuns.push(run);
    }

    // Keep any real user-uploaded runs, replace old demo runs
    setRuns((prev) => [...generatedRuns.reverse(), ...prev.filter((r) => !r.isDemo)]);
    // Highlight Scenario A first so mentor immediately sees the Critical Logo Rejection
    const scenARun = generatedRuns.find((r) => r.scenarioId === 'scenario-a');
    setActiveRunId(scenARun?.id ?? generatedRuns[0].id);

    // Seed clearly labeled DEMO calibration human reviews
    const calReviews = buildCalibrationHumanReviews(generatedRuns);
    setHumanReviews((prev) => [...calReviews, ...prev.filter((r) => !r.isDemoCalibration)]);

    // Execute the 26 test cases live against the engine
    const executedTests = testCases.map((tc) => executeTestCase(tc, solara, DEFAULT_EVAL_CONFIG));
    setTestCases(executedTests);
    setTestHistory((prev) => [
      {
        id: `DEMO-${Date.now().toString(36).toUpperCase()}`,
        executedAt: new Date().toISOString(),
        total: executedTests.length,
        passed: executedTests.filter((t) => t.status === 'PASS').length,
        failed: executedTests.filter((t) => t.status === 'FAIL').length,
        blocked: executedTests.filter((t) => t.status === 'BLOCKED').length,
      },
      ...prev,
    ]);

    showToast('Đã nạp Chế độ Demo: 6 kịch bản Solara Citrus đã đánh giá + 26 test QA hoàn tất!');
  };

  return (
    <AppContext.Provider
      value={{
        activeSection,
        setActiveSection,
        brands,
        selectedBrandId,
        selectedBrand,
        setSelectedBrandId,
        addBrand,
        updateBrand,
        evalConfig,
        setEvalConfig,
        resetEvalConfig,
        runs,
        activeRunId,
        activeRun,
        setActiveRunId,
        addRun,
        deleteRun,
        clearDemoRuns,
        testCases,
        testHistory,
        runSingleTest,
        runAllTests,
        rerunFailedTests,
        addCustomTestCase,
        humanReviews,
        addHumanReview,
        demoLoaded,
        launchOneClickDemo,
        presentationMode,
        setPresentationMode,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
