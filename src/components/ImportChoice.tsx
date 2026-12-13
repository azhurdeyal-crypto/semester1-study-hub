import { useState } from 'react';
import { getStore, replaceStore, useStore } from '../lib/store';
import { importInk } from '../lib/ink';
import { mergeStores, summarise, type Summary } from '../lib/sync';
import type { Store } from '../lib/types';

function Column({ title, s }: { title: string; s: Summary }) {
  const rows: Array<[string, number]> = [
    ['Lessons complete', s.lessonsComplete],
    ['Lessons started', s.lessonsStarted],
    ['Exercises marked', s.exercises],
    ['Mistakes to redo', s.mistakes],
    ['Mock attempts', s.mockAttempts],
    ['Flashcards reviewed', s.cardReviews],
    ['Study time (min)', s.studyMinutes],
  ];
  return (
    <div className="card p-3">
      <h3 className="mb-1 font-bold">{title}</h3>
      <dl className="space-y-0.5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="muted">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Shows what is on this device and what is coming in, and lets the user combine or replace. */
export function ImportChoice({ incoming, ink, source, onDone, onCancel }: { incoming: Store; ink?: Record<string, unknown>; source: string; onDone: (message: string) => void; onCancel: () => void }) {
  const store = useStore();
  const [confirmReplace, setConfirmReplace] = useState(false);
  return (
    <div className="rounded-xl border-2 border-indigo-500 p-4" role="group" aria-label="Choose how to bring the progress in">
      <p className="mb-3 font-semibold">Progress found from {source}. Here is what each side has:</p>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Column title="This device now" s={summarise(store)} />
        <Column title="Coming in" s={summarise(incoming)} />
      </div>
      <div className="space-y-3">
        <div>
          <button
            type="button"
            className="btn btn-primary !min-h-12 w-full sm:w-auto"
            onClick={() => {
              replaceStore(mergeStores(getStore(), incoming));
              void (ink ? importInk(ink, 'combine') : Promise.resolve(0)).then((n) => onDone(`Done. Both sets of progress are now combined on this device${n ? ` (${n} handwriting pages added)` : ''}.`));
            }}
          >
            ✓ Combine both (recommended)
          </button>
          <p className="muted mt-1 text-sm">Keeps everything from both devices: the furthest lesson status, the newest mark on each exercise, all notes and all flashcard history. Nothing is lost.</p>
        </div>
        <div>
          {!confirmReplace ? (
            <button type="button" className="btn" onClick={() => setConfirmReplace(true)}>
              Replace this device with the incoming progress…
            </button>
          ) : (
            <div className="rounded-lg border border-red-600 p-3">
              <p className="text-sm font-semibold">This deletes what is on this device now and uses only the incoming progress. Are you sure?</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    replaceStore(incoming);
                    void (ink ? importInk(ink, 'replace') : Promise.resolve(0)).then(() => onDone('Done. This device now matches the incoming progress.'));
                  }}
                >
                  Yes, replace it
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setConfirmReplace(false)}>
                  No
                </button>
              </div>
            </div>
          )}
        </div>
        <button type="button" className="btn btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
