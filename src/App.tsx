import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { modules } from './lib/content';
import { accentOf } from './lib/accent';
import { mistakeCount, lessonStatus } from './lib/progress';
import { useCalcOpen } from './lib/calcstate';
import { useStore } from './lib/store';
import { formatClock, pauseTimer, useTimer } from './lib/timer';
import { MODULE_META } from './lib/types';
// The landing page is loaded up front so first paint needs no extra round trip.
import Dashboard from './pages/Dashboard';

const ModulesPage = lazy(() => import('./pages/ModulesPage'));
const ModulePage = lazy(() => import('./pages/ModulePage'));
const LessonPage = lazy(() => import('./pages/LessonPage'));
const MockPage = lazy(() => import('./pages/MockPage'));
const ProjectPage = lazy(() => import('./pages/ProjectPage'));
const MistakesPage = lazy(() => import('./pages/MistakesPage'));
const FlashcardsPage = lazy(() => import('./pages/FlashcardsPage'));
const SchedulePage = lazy(() => import('./pages/SchedulePage'));
const StartHerePage = lazy(() => import('./pages/StartHerePage'));
const PracticePage = lazy(() => import('./pages/PracticePage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const MorePage = lazy(() => import('./pages/MorePage'));
const SyncPage = lazy(() => import('./pages/SyncPage'));
const SubnetCalcPage = lazy(() => import('./pages/tools/SubnetCalc'));
const SubnetDrillsPage = lazy(() => import('./pages/tools/SubnetDrills'));
const BaseConverterPage = lazy(() => import('./pages/tools/BaseConverter'));
const BaseDrillsPage = lazy(() => import('./pages/tools/BaseDrills'));
const TruthTablePage = lazy(() => import('./pages/tools/TruthTable'));
const RegexPage = lazy(() => import('./pages/tools/RegexTester'));
const PortsQuizPage = lazy(() => import('./pages/tools/PortsQuiz'));
const HashPage = lazy(() => import('./pages/tools/MessageHash'));

function useTheme() {
  const { settings } = useStore();
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#131b2e' : '#4f46e5');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [settings.theme]);
  useEffect(() => {
    document.documentElement.dataset.font = settings.fontSize;
  }, [settings.fontSize]);
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 0 2 2h13',
  practice: 'M14 3l7 7-4 4-7-7zM3 21l6-2 8-8-4-4-8 8z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};

function SidebarLink({ to, children, badge, end }: { to: string; children: ReactNode; badge?: number; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-indigo-600 text-white' : 'hover:bg-[var(--surface-2)]'}`
      }
    >
      <span>{children}</span>
      {!!badge && (
        <span className="ml-2 inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-bold text-white" aria-label={`${badge} items`}>
          {badge}
        </span>
      )}
    </NavLink>
  );
}

function Sidebar() {
  const store = useStore();
  const loc = useLocation();
  const mistakes = mistakeCount(store);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-72 flex-col overflow-y-auto border-r p-4 lg:flex" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }} aria-label="Sidebar">
      <Link to="/" className="mb-4 block text-lg font-bold tracking-tight">
        Semester 1 Study Hub
      </Link>
      <nav aria-label="Main" className="space-y-0.5">
        <SidebarLink to="/" end>Dashboard</SidebarLink>
        <SidebarLink to="/start">Start here</SidebarLink>
        <SidebarLink to="/schedule">Schedule</SidebarLink>
        <SidebarLink to="/practice">Practice tools</SidebarLink>
        <SidebarLink to="/flashcards">Flashcards</SidebarLink>
        <SidebarLink to="/mistakes" badge={mistakes}>Mistakes</SidebarLink>
        <SidebarLink to="/search">Search</SidebarLink>
        <SidebarLink to="/sync">Sync devices</SidebarLink>
        <SidebarLink to="/settings">Settings</SidebarLink>
      </nav>
      <h2 className="muted mb-1 mt-5 px-3 text-xs font-semibold uppercase tracking-wider">Modules</h2>
      <nav aria-label="Modules" className="space-y-1">
        {modules.map((m) => {
          const a = accentOf(m.code);
          const active = loc.pathname.includes(m.code) || m.lessons.some((l) => loc.pathname.includes(l.id));
          const isOpen = open[m.code] ?? active;
          return (
            <div key={m.code}>
              <div className="flex items-center">
                <NavLink to={`/module/${m.code}`} className="flex flex-1 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[var(--surface-2)]">
                  <span className={`h-2.5 w-2.5 rounded-full ${a.dot}`} aria-hidden="true" />
                  <span>
                    {MODULE_META[m.code].short} <span className="muted text-xs font-normal">{m.code}</span>
                  </span>
                </NavLink>
                <button
                  type="button"
                  className="btn btn-sm !min-h-8 !border-0"
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${MODULE_META[m.code].short} lessons`}
                  onClick={() => setOpen({ ...open, [m.code]: !isOpen })}
                >
                  {isOpen ? '▾' : '▸'}
                </button>
              </div>
              {isOpen && (
                <ul className="ml-4 border-l pl-2" style={{ borderColor: 'var(--border)' }}>
                  {m.lessons.map((l) => {
                    const st = lessonStatus(store, l.id);
                    return (
                      <li key={l.id}>
                        <NavLink
                          to={`/lesson/${l.id}`}
                          className={({ isActive }) => `flex items-start gap-2 rounded-md px-2 py-1.5 text-[13px] leading-snug ${isActive ? `${a.soft} font-semibold` : 'hover:bg-[var(--surface-2)]'}`}
                        >
                          <span
                            aria-label={st === 'complete' ? 'Complete' : st === 'in_progress' ? 'In progress' : 'Not started'}
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${st === 'complete' ? a.dot : st === 'in_progress' ? 'border-2 ' + a.border : 'border border-slate-400'}`}
                          />
                          <span>{l.title}</span>
                        </NavLink>
                      </li>
                    );
                  })}
                  {m.mock && (
                    <li>
                      <NavLink to={`/mock/${m.code}`} className={({ isActive }) => `block rounded-md px-2 py-1.5 text-[13px] ${isActive ? `${a.soft} font-semibold` : 'hover:bg-[var(--surface-2)]'}`}>
                        📝 Mock exam
                      </NavLink>
                    </li>
                  )}
                  {m.code === 'PROG5121' && (
                    <li>
                      <NavLink to="/project" className={({ isActive }) => `block rounded-md px-2 py-1.5 text-[13px] ${isActive ? `${a.soft} font-semibold` : 'hover:bg-[var(--surface-2)]'}`}>
                        ✅ Project checklist
                      </NavLink>
                    </li>
                  )}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

function TimerChip() {
  const t = useTimer();
  if (!t.module || !t.running) return null;
  const a = accentOf(t.module);
  return (
    <button type="button" className={`btn btn-sm whitespace-nowrap ${a.badge}`} onClick={pauseTimer} title="Pause the study timer" aria-label={`Study timer running for ${MODULE_META[t.module].short}: ${formatClock(t.elapsedMs)}. Press to pause.`}>
      ⏱ {formatClock(t.elapsedMs)} ⏸
    </button>
  );
}

function TopBar() {
  const nav = useNavigate();
  return (
    <header className="app-header no-print sticky top-0 z-20 flex items-center justify-between gap-2 border-b px-4 py-2 lg:justify-end" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <Link to="/" className="whitespace-nowrap font-bold lg:hidden">
        Study Hub
      </Link>
      <div className="flex items-center gap-2">
        <TimerChip />
        <button type="button" className="btn btn-sm" onClick={() => nav('/search')} aria-label="Search (press / or Ctrl+K)">
          🔍 <span className="hidden sm:inline">Search</span> <kbd className="muted hidden text-xs sm:inline">/</kbd>
        </button>
      </div>
    </header>
  );
}

function BottomNav() {
  const store = useStore();
  const mistakes = mistakeCount(store);
  const item = (to: string, label: string, icon: string, end?: boolean, badge?: number) => (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-indigo-700 dark:text-indigo-300' : 'muted'}`}
    >
      <Icon d={icon} />
      <span>{label}</span>
      {!!badge && (
        <span className="absolute right-[22%] top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white" aria-label={`${badge} mistakes`}>
          {badge}
        </span>
      )}
    </NavLink>
  );
  return (
    <nav aria-label="Bottom" className="no-print safe-bottom fixed inset-x-0 bottom-0 z-30 flex border-t lg:hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      {item('/', 'Home', ICONS.home, true)}
      {item('/modules', 'Modules', ICONS.book)}
      {item('/practice', 'Practice', ICONS.practice)}
      {item('/search', 'Search', ICONS.search)}
      {item('/more', 'More', ICONS.more, false, mistakes)}
    </nav>
  );
}

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    if (!search) window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

function useShortcuts() {
  const nav = useNavigate();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault();
        nav('/search');
        setTimeout(() => document.getElementById('search-input')?.focus(), 30);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav]);
}

function NotFound() {
  return (
    <div className="card p-8 text-center">
      <h1 className="mb-2 text-2xl font-bold">Page not found</h1>
      <Link to="/" className="btn btn-primary">Back to the dashboard</Link>
    </div>
  );
}

const Calculator = lazy(() => import('./components/Calculator'));

/** The pop-up calculator. It is only downloaded the first time someone opens it, and it keeps its sum while hidden. */
function CalculatorHost() {
  const open = useCalcOpen();
  const [wanted, setWanted] = useState(false);
  useEffect(() => {
    if (open) setWanted(true);
  }, [open]);
  if (!wanted) return null;
  return (
    <Suspense fallback={null}>
      <Calculator />
    </Suspense>
  );
}

export function App() {
  useTheme();
  useShortcuts();
  return (
    <div className="min-h-screen lg:pl-72">
      <a href="#main" className="skip-link">Skip to content</a>
      <Sidebar />
      <TopBar />
      <ScrollToTop />
      <main id="main" className="app-main mx-auto max-w-5xl px-4 pb-28 pt-6 lg:pb-12">
        <Suspense fallback={<p className="muted p-6" role="status">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/modules" element={<ModulesPage />} />
            <Route path="/module/:code" element={<ModulePage />} />
            <Route path="/lesson/:id" element={<LessonPage />} />
            <Route path="/mock/:code" element={<MockPage />} />
            <Route path="/project" element={<ProjectPage />} />
            <Route path="/mistakes" element={<MistakesPage />} />
            <Route path="/flashcards" element={<FlashcardsPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/start" element={<StartHerePage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/practice/subnet" element={<SubnetCalcPage />} />
            <Route path="/practice/subnet-drills" element={<SubnetDrillsPage />} />
            <Route path="/practice/bases" element={<BaseConverterPage />} />
            <Route path="/practice/base-drills" element={<BaseDrillsPage />} />
            <Route path="/practice/logic" element={<TruthTablePage />} />
            <Route path="/practice/regex" element={<RegexPage />} />
            <Route path="/practice/ports" element={<PortsQuizPage />} />
            <Route path="/practice/hash" element={<HashPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/more" element={<MorePage />} />
            <Route path="/sync" element={<SyncPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <BottomNav />
      <CalculatorHost />
    </div>
  );
}
