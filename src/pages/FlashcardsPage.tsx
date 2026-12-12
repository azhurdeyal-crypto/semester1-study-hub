import { useCallback, useEffect, useMemo, useState } from 'react';
import { allLessons, getLesson, lessonTitle, modules } from '../lib/content';
import { accentOf } from '../lib/accent';
import { todayISO } from '../lib/dates';
import { isDue, INTERVAL_DAYS, type Rating } from '../lib/leitner';
import { buildDeck, deckStats, type DeckCard } from '../lib/progress';
import { addCustomCard, clearCardOverride, deleteCustomCard, getStore, reviewCard, setCardOverride, useStore } from '../lib/store';
import { MODULE_META, MODULE_CODES, type ModuleCode } from '../lib/types';
import { MarkdownInline } from '../components/Markdown';
import { Empty, ModuleBadge, PageTitle } from '../components/ui';

type Mode = 'due' | 'cram';

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card px-4 py-2 text-center">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="muted text-xs">{label}</div>
    </div>
  );
}

function Filters({
  module,
  setModule,
  lessonId,
  setLessonId,
}: {
  module: ModuleCode | '';
  setModule: (m: ModuleCode | '') => void;
  lessonId: string;
  setLessonId: (l: string) => void;
}) {
  const lessons = module ? modules.find((m) => m.code === module)!.lessons : [];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="fc-mod">Module</label>
        <select id="fc-mod" className="input" value={module} onChange={(e) => { setModule(e.target.value as ModuleCode | ''); setLessonId(''); }}>
          <option value="">All modules</option>
          {MODULE_CODES.map((c) => (
            <option key={c} value={c}>{MODULE_META[c].short} ({c})</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="fc-les">Lesson</label>
        <select id="fc-les" className="input" value={lessonId} disabled={!module} onChange={(e) => setLessonId(e.target.value)}>
          <option value="">All lessons</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>{l.title}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

function Review({ deck, module, lessonId }: { deck: DeckCard[]; module: ModuleCode | ''; lessonId: string }) {
  const store = useStore();
  const [mode, setMode] = useState<Mode>('due');
  const [updateWhenCram, setUpdateWhenCram] = useState(false);
  const [queue, setQueue] = useState<string[]>([]);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);
  const today = todayISO();

  const build = useCallback(() => {
    const s = getStore();
    const ids = deck
      .filter((c) => (!module || c.moduleCode === module) && (!lessonId || c.lessonId === lessonId))
      .filter((c) => mode === 'cram' || isDue(s.flashcards.reviews[c.id], today))
      .map((c) => c.id);
    setQueue(shuffle(ids));
    setPos(0);
    setFlipped(false);
    setDone(0);
    // The deck is deliberately not a dependency: the queue stays fixed during a session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module, lessonId, mode, today]);

  useEffect(() => {
    build();
  }, [build]);

  const byId = useMemo(() => new Map(deck.map((c) => [c.id, c])), [deck]);
  const card = queue[pos] ? byId.get(queue[pos]) : undefined;
  const finished = pos >= queue.length;

  const rate = useCallback(
    (r: Rating) => {
      if (!card) return;
      if (mode === 'due' || updateWhenCram) reviewCard(card.id, r);
      setDone((d) => d + 1);
      setFlipped(false);
      // "Again" puts the card back at the end of this session.
      if (r === 'again') setQueue((q) => [...q, card.id]);
      setPos((p) => p + 1);
    },
    [card, mode, updateWhenCram],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.tagName === 'BUTTON')) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (card) setFlipped((f) => !f);
      } else if (flipped && card) {
        const map: Record<string, Rating> = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' };
        if (map[e.key]) rate(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [card, flipped, rate]);

  const rec = card ? store.flashcards.reviews[card.id] : undefined;
  const a = card ? accentOf(card.moduleCode) : null;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Review mode" className="flex gap-1">
          <button type="button" className={`btn btn-sm ${mode === 'due' ? 'btn-primary' : ''}`} aria-pressed={mode === 'due'} onClick={() => setMode('due')}>Due today</button>
          <button type="button" className={`btn btn-sm ${mode === 'cram' ? 'btn-primary' : ''}`} aria-pressed={mode === 'cram'} onClick={() => setMode('cram')}>Cram all</button>
        </div>
        {mode === 'cram' && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={updateWhenCram} onChange={(e) => setUpdateWhenCram(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
            Update the schedule while cramming
          </label>
        )}
        <span className="muted ml-auto text-sm" aria-live="polite">
          {finished ? 'Session finished' : `Card ${Math.min(pos + 1, queue.length)} of ${queue.length}`} · reviewed {done}
        </span>
      </div>

      {queue.length === 0 ? (
        <Empty>
          {mode === 'due' ? 'No cards are due today for this selection. Nice work! Try “Cram all”, or choose another module.' : 'No cards match this selection.'}
        </Empty>
      ) : finished || !card ? (
        <Empty>
          <p className="mb-3 text-lg font-semibold">All done for this round: {done} reviews.</p>
          <button type="button" className="btn btn-primary" onClick={build}>Start another round</button>
        </Empty>
      ) : (
        <div>
          <div
            className={`card min-h-56 cursor-pointer border-t-4 p-5 sm:p-8 ${a!.border}`}
            role="button"
            tabIndex={0}
            aria-label={flipped ? 'Card back. Press space to show the front.' : 'Card front. Press space to show the answer.'}
            onClick={() => setFlipped((f) => !f)}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <ModuleBadge code={card.moduleCode} />
              <span className="muted text-xs">{lessonTitle(card.lessonId)} · box {rec?.box ?? 1} of 5{card.custom ? ' · yours' : ''}</span>
            </div>
            <div className="text-xl font-semibold">
              <MarkdownInline source={card.front} />
            </div>
            {flipped ? (
              <div className="mt-4 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
                <MarkdownInline source={card.back} />
              </div>
            ) : (
              <p className="muted mt-6 text-sm">Tap the card or press space to flip</p>
            )}
          </div>
          {flipped ? (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="How well did you know it?">
              {([
                ['again', 'Again', `box 1 · ${INTERVAL_DAYS[1]} d`, '1'],
                ['hard', 'Hard', `same box`, '2'],
                ['good', 'Good', `next box`, '3'],
                ['easy', 'Easy', `skip a box`, '4'],
              ] as const).map(([r, label, hint, k]) => (
                <button key={r} type="button" className="btn !min-h-14 flex-col" onClick={() => rate(r)}>
                  <span className="font-bold">{label}</span>
                  <span className="muted text-xs">{hint} · key {k}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-4 text-center">
              <button type="button" className="btn btn-primary !min-h-12 px-8" onClick={() => setFlipped(true)}>Show answer</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CardEditor({ card, onClose }: { card: DeckCard; onClose: () => void }) {
  const [front, setFront] = useState(card.front);
  const [back, setBack] = useState(card.back);
  const save = () => {
    if (card.custom) {
      // Custom cards are replaced in place.
      const s = getStore();
      const lessonId = s.flashcards.custom.find((c) => c.id === card.id)?.lessonId ?? card.lessonId;
      deleteCustomCard(card.id);
      addCustomCard(lessonId, front, back);
    } else {
      setCardOverride(card.id, { front, back });
    }
    onClose();
  };
  return (
    <div className="mt-2 space-y-2">
      <div>
        <label className="label" htmlFor={`ef-${card.id}`}>Front</label>
        <textarea id={`ef-${card.id}`} className="input" rows={2} value={front} onChange={(e) => setFront(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor={`eb-${card.id}`}>Back (Markdown allowed)</label>
        <textarea id={`eb-${card.id}`} className="input" rows={4} value={back} onChange={(e) => setBack(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={!front.trim() || !back.trim()}>Save</button>
        <button type="button" className="btn btn-sm" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

function Manage({ deck, module, lessonId }: { deck: DeckCard[]; module: ModuleCode | ''; lessonId: string }) {
  const store = useStore();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [limit, setLimit] = useState(40);
  const [newLesson, setNewLesson] = useState(lessonId || allLessons[0].id);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [added, setAdded] = useState(false);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return deck
      .filter((c) => (!module || c.moduleCode === module) && (!lessonId || c.lessonId === lessonId))
      .filter((c) => !needle || c.front.toLowerCase().includes(needle) || c.back.toLowerCase().includes(needle));
  }, [deck, module, lessonId, q]);

  const deleted = Object.entries(store.flashcards.overrides).filter(([, o]) => o.deleted);

  return (
    <div>
      <section className="card mb-6 p-4" aria-labelledby="add-h">
        <h2 id="add-h" className="mb-2 text-lg font-bold">Add your own card</h2>
        <div className="grid gap-3">
          <div>
            <label className="label" htmlFor="nc-lesson">Lesson</label>
            <select id="nc-lesson" className="input" value={newLesson} onChange={(e) => setNewLesson(e.target.value)}>
              {modules.map((m) => (
                <optgroup key={m.code} label={`${MODULE_META[m.code].short} (${m.code})`}>
                  {m.lessons.map((l) => (
                    <option key={l.id} value={l.id}>{l.title}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="nc-front">Front</label>
            <textarea id="nc-front" className="input" rows={2} value={front} onChange={(e) => { setFront(e.target.value); setAdded(false); }} />
          </div>
          <div>
            <label className="label" htmlFor="nc-back">Back (Markdown allowed)</label>
            <textarea id="nc-back" className="input" rows={3} value={back} onChange={(e) => { setBack(e.target.value); setAdded(false); }} />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!front.trim() || !back.trim()}
              onClick={() => {
                addCustomCard(newLesson, front.trim(), back.trim());
                setFront('');
                setBack('');
                setAdded(true);
              }}
            >
              Add card
            </button>
            {added && <span role="status" className="text-sm text-green-700 dark:text-green-300">Card added ✓</span>}
          </div>
        </div>
      </section>

      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1">
          <label className="label" htmlFor="fc-find">Find a card</label>
          <input id="fc-find" type="search" className="input" value={q} onChange={(e) => { setQ(e.target.value); setLimit(40); }} placeholder="Type to filter…" />
        </div>
        <span className="muted pb-2 text-sm">{list.length} cards</span>
      </div>

      <ul className="space-y-2">
        {list.slice(0, limit).map((c) => (
          <li key={c.id} className="card p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                  <ModuleBadge code={c.moduleCode} />
                  <span className="muted">{getLesson(c.lessonId)?.title}</span>
                  {c.custom && <span className="rounded bg-indigo-100 px-1.5 font-semibold text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200">yours</span>}
                  {c.edited && <span className="rounded bg-amber-100 px-1.5 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">edited</span>}
                </div>
                <div className="font-semibold"><MarkdownInline source={c.front} /></div>
                <div className="muted text-sm"><MarkdownInline source={c.back} /></div>
              </div>
              <div className="flex gap-1">
                <button type="button" className="btn btn-sm" onClick={() => setEditing(editing === c.id ? null : c.id)} aria-expanded={editing === c.id}>Edit</button>
                {c.edited && <button type="button" className="btn btn-sm" onClick={() => clearCardOverride(c.id)}>Reset</button>}
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    if (c.custom) deleteCustomCard(c.id);
                    else setCardOverride(c.id, { deleted: true });
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
            {editing === c.id && <CardEditor card={c} onClose={() => setEditing(null)} />}
          </li>
        ))}
      </ul>
      {list.length > limit && (
        <div className="mt-3 text-center">
          <button type="button" className="btn" onClick={() => setLimit(limit + 60)}>Show more ({list.length - limit} left)</button>
        </div>
      )}
      {deleted.length > 0 && (
        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-semibold">Deleted automatic cards ({deleted.length})</summary>
          <ul className="mt-2 space-y-1 text-sm">
            {deleted.map(([id]) => (
              <li key={id} className="flex items-center justify-between gap-2">
                <span className="muted truncate">{id}</span>
                <button type="button" className="btn btn-sm" onClick={() => clearCardOverride(id)}>Restore</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export default function FlashcardsPage() {
  const store = useStore();
  const [tab, setTab] = useState<'review' | 'manage'>('review');
  const [module, setModule] = useState<ModuleCode | ''>('');
  const [lessonId, setLessonId] = useState('');
  const today = todayISO();
  const deck = useMemo(() => buildDeck(store), [store.flashcards.overrides, store.flashcards.custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const stats = deckStats(store, today, deck);
  const filtered = deck.filter((c) => (!module || c.moduleCode === module) && (!lessonId || c.lessonId === lessonId));
  const fStats = deckStats(store, today, filtered);
  return (
    <div>
      <PageTitle sub="Spaced repetition with five Leitner boxes: 1, 2, 4, 8 and 16 days.">Flashcards</PageTitle>
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Stat label={module || lessonId ? 'in this selection' : 'cards in total'} value={fStats.total} />
        <Stat label="due today" value={fStats.due} />
        <Stat label="mastered (box 5)" value={fStats.mastered} />
      </div>
      {(module || lessonId) && <p className="muted -mt-2 mb-3 text-xs">All cards: {stats.total} · due {stats.due} · mastered {stats.mastered}</p>}
      <div className="mb-4">
        <Filters module={module} setModule={setModule} lessonId={lessonId} setLessonId={setLessonId} />
      </div>
      <div role="tablist" aria-label="Flashcard views" className="mb-4 flex gap-1 border-b" style={{ borderColor: 'var(--border)' }}>
        {(['review', 'manage'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${tab === t ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300' : 'muted border-transparent'}`}
            onClick={() => setTab(t)}
          >
            {t === 'review' ? 'Review' : 'Browse and edit'}
          </button>
        ))}
      </div>
      {tab === 'review' ? <Review deck={deck} module={module} lessonId={lessonId} /> : <Manage deck={deck} module={module} lessonId={lessonId} />}
    </div>
  );
}
