import React, { useState } from 'react';
import {
  ClipboardCheck,
  LayoutDashboard,
  Menu,
  Play,
  Presentation,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Upload,
  X,
} from 'lucide-react';
import { AppProvider, NavSection, useApp } from './context/AppContext';
import { OverviewView } from './views/OverviewView';
import { FrameworkView } from './views/FrameworkView';
import { VideoStudioView } from './views/VideoStudioView';
import { ResultsView } from './views/ResultsView';
import { AgentImprovementView } from './views/AgentImprovementView';
import { PresentationModal } from './components/PresentationModal';

const NAV_ITEMS: Array<{
  id: NavSection;
  step: string;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'overview',
    step: '01',
    label: 'Tổng quan & Demo',
    sub: 'Bài toán & 4 kịch bản mẫu',
    icon: LayoutDashboard,
  },
  {
    id: 'studio',
    step: '02',
    label: 'Thử nghiệm Video',
    sub: 'Tải MP4/MOV & cấu hình',
    icon: Upload,
  },
  {
    id: 'results',
    step: '03',
    label: 'Kết quả & Soi khung',
    sub: 'Điểm, lỗi từng giây & JSON',
    icon: ClipboardCheck,
  },
  {
    id: 'improvement',
    step: '04',
    label: 'Kiểm định & Cải tiến',
    sub: 'AI vs Người & Trước/Sau',
    icon: RefreshCw,
  },
  {
    id: 'framework',
    step: '05',
    label: 'Khung tiêu chí & Kiến trúc',
    sub: '6 nhóm điểm & minh bạch',
    icon: Sliders,
  },
];

const Shell: React.FC = () => {
  const {
    activeSection,
    setActiveSection,
    selectedBrand,
    runs,
    demoLoaded,
    launchOneClickDemo,
    setPresentationMode,
    toastMessage,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Map legacy sub-section redirects cleanly onto the 5 core views
  const normalizedSection: NavSection =
    activeSection === 'inspector'
      ? 'results'
      : activeSection === 'human' || activeSection === 'validation' || activeSection === 'analytics'
        ? 'improvement'
        : activeSection === 'docs' || activeSection === 'testcases'
          ? 'framework'
          : activeSection;

  const renderSection = () => {
    switch (normalizedSection) {
      case 'overview':
        return <OverviewView />;
      case 'studio':
        return <VideoStudioView />;
      case 'results':
        return <ResultsView />;
      case 'improvement':
        return <AgentImprovementView />;
      case 'framework':
        return <FrameworkView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-slate-950 text-slate-300 border-r border-slate-800 shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white tracking-tight leading-none">BrandEval AI</div>
              <div className="text-[10px] font-mono text-indigo-300 mt-1">KIỂM ĐỊNH VIDEO AI</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5">
          <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Luồng trình bày (5 bước)
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = normalizedSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">
                    <span className="font-mono opacity-60 mr-1">{item.step}.</span>
                    {item.label}
                  </div>
                  <div
                    className={`text-[10px] truncate mt-0.5 ${
                      active ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    {item.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-2 text-[11px]">
          <div className="flex items-center justify-between text-slate-400">
            <span>Thương hiệu</span>
            <span className="font-semibold text-white truncate max-w-[120px]">{selectedBrand.name}</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Video đã chấm</span>
            <span className="font-mono text-indigo-300">{runs.length}</span>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] bg-slate-950 text-slate-300 flex flex-col h-full z-50">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-white">BrandEval AI</span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = normalizedSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium ${
                      active ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.step}. {item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs font-semibold text-slate-500 hidden sm:block">
              Thương hiệu kiểm định:{' '}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-900 border border-slate-200 ml-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: selectedBrand.logoPrimaryColor }}
                />
                {selectedBrand.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={launchOneClickDemo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition"
            >
              <Play className="w-3 h-3 fill-current" />
              {demoLoaded ? 'Tải lại Demo' : 'Chạy Demo 1-Click'}
            </button>
            <button
              onClick={() => setPresentationMode(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
            >
              <Presentation className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Slide thuyết trình</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-6xl w-full mx-auto">{renderSection()}</main>
      </div>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg border border-slate-700 max-w-sm">
          {toastMessage}
        </div>
      )}

      <PresentationModal />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

export default App;
