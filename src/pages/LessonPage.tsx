import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getLesson, prevNext } from '../lib/content';
import { accentOf } from '../lib/accent';
import { openLesson, setLessonStatus, setNotes, useStore } from '../lib/store';
import { formatClock, pauseTimer, startTimer, useTimer } from '../lib/timer';
import { countWords } from '../lib/textutil';
import { lessonStatus } from '../lib/progress';
import { MODULE_META, type Lesson } from '../lib/types';
import { Crumbs, ModuleBadge, StatusPill, WeekBadge } from '../components/ui';
import { SectionView } from '../components/SectionView';

function Toc({ lesson, active, onJump }: { lesson: Lesson; active: string; onJump: (slug: string) => void }) {
  const items = lesson.sections.filter((s) => s.title);
  if (items.length === 0) return null;
  return (
    <ol className="space-y-0.5 text-sm">
      {items.map((s) => (
        <li key={s.slug}>
          <a
            href={`#/lesson/${lesson.id}?s=${s.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onJump(s.slug);
            }}
            aria-current={active === s.slug ? 'location' : undefined}
            className={`block rounded-md border-l-2 px-2 py-1 leading-snug ${active === s.slug ? 'border-indigo-600 bg-[var(--surface-2)] font-semibold' : 'border-transparent hover:bg-[var(--surface-2)]'}`}
          >
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

function StudyTimer({ lesson }: { lesson: Lesson }) {
  const t = useTimer();
  const mine = t.module === lesson.moduleCode;
  const running = mine && t.running;
  return (
    <div className="card flex flex-wrap items-center gap-3 p-3">
      <div>
        <div className="muted text-xs font-semibold uppercase tracking-wide">Study timer</div>
        <div className="text-2xl font-bold tabular-nums" aria-live="off">
          {mine ? formatClock(t.elapsedMs) : '00:00'}
        </div>
      </div>
      <button type="button" className={`btn ${running ? '' : 'btn-primary'}`} onClick={() => (running ? pauseTimer() : startTimer(lesson.moduleCode))}>
        {running ? '⏸ Pause' : mine && t.elapsedMs > 0 ? '▶ Resume' : '▶ Start'}
      </button>
      <p className="muted text-xs sm:flex-1">Logs minutes to {MODULE_META[lesson.moduleCode].short} for today. It keeps running if you change page.</p>
    </div>
  );
}

function Notes({ lessonId }: { lessonId: string }) {
  const store = useStore();
  const saved = store.lessons[lessonId]?.notes ?? '';
  const [text, setText] = useState(saved);
  const [status, setStatus] = useState<'saved' | 'saving'>('saved');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(text);
  latest.current = text;

  // Flush a pending autosave when leaving the page.
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
        setNotes(lessonId, latest.current);
      }
    },
    [lessonId],
  );

  const onChange = (v: string) => {
    setText(v);
    setStatus('saving');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setNotes(lessonId, v);
      timer.current = null;
      setStatus('saved');
    }, 500);
  };
  const words = countWords(text);
  return (
    <section aria-labelledby="notes-h" className="no-print mt-8">
      <h2 id="notes-h" className="mb-1 text-lg font-bold">My notes</h2>
      <label htmlFor="notes-ta" className="sr-only">Notes for this lesson</label>
      <textarea
        id="notes-ta"
        className="input min-h-32 resize-y"
        placeholder="Write your own notes, questions and reminders for this lesson…"
        value={text}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="muted mt-1 flex justify-between text-xs" aria-live="polite">
        <span>{words} {words === 1 ? 'word' : 'words'}</span>
        <span>{status === 'saved' ? 'Saved on this device' : 'Saving…'}</span>
      </div>
    </section>
  );
}

/** How many sections to render before the first paint: enough to fill a screen or two. */
function firstScreenSections(lesson: Lesson | undefined): number {
  if (!lesson) return 0;
  let chars = 0;
  let n = 0;
  for (const s of lesson.sections) {
    n++;
    for (const c of s.chunks) chars += c.kind === 'answers' ? 0 : c.source.length;
    if (chars >= 2500) break;
  }
  return n;
}

function LessonView({ id }: { id: string }) {
  const [params] = useSearchParams();
  const lesson = getLesson(id);
  const store = useStore();
  const [active, setActive] = useState('');
  const [flash, setFlash] = useState<string | null>(null);
  const sParam = params.get('s');
  const exParam = params.get('ex');
  const total = lesson?.sections.length ?? 0;

  // Sections are rendered progressively so the first screen appears quickly.
  // Everything before a requested section is rendered up front so anchors land correctly.
  const targetSlug = sParam ?? (exParam ? exParam.split('#')[1] : null);
  const targetIdx = lesson && targetSlug ? lesson.sections.findIndex((s) => s.slug === targetSlug) : -1;
  const [count, setCount] = useState(() => Math.min(total, Math.max(firstScreenSections(lesson), targetIdx + 1)));

  useEffect(() => {
    if (count >= total) return;
    const t = setTimeout(() => setCount((c) => Math.min(total, c + 1)), 30);
    return () => clearTimeout(t);
  }, [count, total]);

  // Printing shows every section, with all answers expanded.
  useEffect(() => {
    const all = () => flushSync(() => setCount(total));
    window.addEventListener('beforeprint', all);
    return () => window.removeEventListener('beforeprint', all);
  }, [total]);

  useEffect(() => {
    if (lesson) openLesson(lesson.id);
  }, [lesson]);

  // Scroll to the requested section or exercise (from search, TOC links and the Mistakes page).
  useEffect(() => {
    if (!lesson || !targetSlug || targetIdx < 0) return;
    if (targetIdx >= count) setCount(targetIdx + 1);
    const t = setTimeout(() => {
      if (exParam) return; // the exercise item scrolls itself
      document.getElementById(targetSlug)?.scrollIntoView({ block: 'start' });
      setFlash(targetSlug);
      setTimeout(() => setFlash(null), 2500);
    }, 80);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson, targetSlug, targetIdx, exParam]);

  // Highlight the current section in the table of contents while scrolling.
  useEffect(() => {
    if (!lesson) return;
    const els = [...document.querySelectorAll<HTMLElement>('main section[id]')];
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0 },
    );
    els.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [lesson, count]);

  const jump = (slug: string) => {
    const idx = lesson?.sections.findIndex((s) => s.slug === slug) ?? -1;
    if (idx >= count) flushSync(() => setCount(idx + 1));
    document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const nav = useMemo(() => (lesson ? prevNext(lesson) : null), [lesson]);
  if (!lesson || !nav) return <p>Lesson not found. <Link to="/modules" className="underline">All modules</Link></p>;
  const a = accentOf(lesson.moduleCode);
  const status = lessonStatus(store, lesson.id);
  const complete = status === 'complete';

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
      <article className="main-col min-w-0 max-w-[760px]">
        <Crumbs
          items={[
            { to: `/module/${lesson.moduleCode}`, label: MODULE_META[lesson.moduleCode].short },
            { label: lesson.title },
          ]}
        />
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{lesson.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <ModuleBadge code={lesson.moduleCode} full />
          <WeekBadge start={lesson.weekStart} end={lesson.weekEnd} />
          <span className="muted text-sm">≈ {lesson.readingMinutes} min reading</span>
          <StatusPill status={status} />
          <button
            type="button"
            className="btn btn-sm no-print ml-auto"
            onClick={() => {
              flushSync(() => setCount(total));
              window.print();
            }}
          >
            🖨 Print with answers
          </button>
        </div>

        <details className="card no-print mt-4 p-3 lg:hidden">
          <summary className="cursor-pointer font-semibold">On this page</summary>
          <div className="mt-2">
            <Toc lesson={lesson} active={active} onJump={jump} />
          </div>
        </details>

        <div className="mt-4 space-y-2">
          {lesson.sections.slice(0, count).map((s) => (
            <SectionView key={s.slug || 'intro'} section={s} highlightExercise={exParam} flash={flash === s.slug && !!s.slug} />
          ))}
          {count < total && (
            <p className="muted py-6 text-center text-sm" role="status">
              Loading the rest of the lesson…
            </p>
          )}
        </div>

        <div className="no-print mt-8 grid gap-3">
          <StudyTimer lesson={lesson} />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={`btn !min-h-11 ${complete ? '' : 'btn-primary'}`}
              onClick={() => setLessonStatus(lesson.id, complete ? 'in_progress' : 'complete')}
              aria-pressed={complete}
            >
              {complete ? '✓ Completed (click to undo)' : 'Mark lesson complete'}
            </button>
            <span className="muted text-sm">
              {lesson.exercises.length > 0 && `${lesson.exercises.filter((e) => store.exercises[e.id]).length}/${lesson.exercises.length} exercises marked`}
            </span>
          </div>
        </div>

        <Notes lessonId={lesson.id} />

        <nav aria-label="Lesson navigation" className="no-print mt-8 grid gap-3 sm:grid-cols-2">
          {nav.prev ? (
            <Link to={`/lesson/${nav.prev.id}`} className="card p-3 hover:shadow-md">
              <div className="muted text-xs">← Previous</div>
              <div className="font-semibold">{nav.prev.title}</div>
            </Link>
          ) : (
            <span />
          )}
          {nav.next ? (
            <Link to={`/lesson/${nav.next.id}`} className={`card p-3 text-right hover:shadow-md ${a.soft}`}>
              <div className="muted text-xs">Next →</div>
              <div className="font-semibold">{nav.next.title}</div>
            </Link>
          ) : nav.nextIsMock ? (
            <Link to={`/mock/${lesson.moduleCode}`} className={`card p-3 text-right hover:shadow-md ${a.soft}`}>
              <div className="muted text-xs">Next →</div>
              <div className="font-semibold">{nav.nextIsMock.title}</div>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>

      <aside className="no-print hidden lg:block" aria-label="On this page">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          <h2 className="muted mb-2 text-xs font-semibold uppercase tracking-wider">On this page</h2>
          <Toc lesson={lesson} active={active} onJump={jump} />
        </div>
      </aside>
    </div>
  );
}

export default function LessonPage() {
  const { id = '' } = useParams();
  // Keyed by lesson so state (rendered sections, notes, scroll target) resets between lessons.
  return <LessonView key={id} id={id} />;
}
