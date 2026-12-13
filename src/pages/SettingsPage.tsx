import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImportChoice } from '../components/ImportChoice';
import { resetAll, updateSettings, useStore } from '../lib/store';
import { buildBackup, parseBackup, type ParsedBackup } from '../lib/backup';
import { clearAllInk, useInkKeys } from '../lib/ink';
import { todayISO, isValidISO } from '../lib/dates';
import { MODULE_CODES, MODULE_META } from '../lib/types';
import { PageTitle } from '../components/ui';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card mb-5 p-4" aria-label={title}>
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const store = useStore();
  const { settings } = store;
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<(ParsedBackup & { name: string }) | null>(null);
  const inkKeys = useInkKeys();
  const [withInk, setWithInk] = useState(true);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [resetStep, setResetStep] = useState<0 | 1>(0);

  const download = async () => {
    const blob = new Blob([await buildBackup(withInk)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `s1hub-progress-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    updateSettings({ lastBackupAt: new Date().toISOString() });
    setMessage({ ok: true, text: 'Backup saved to your Downloads (or Files). Keep it somewhere safe, such as iCloud Drive or OneDrive.' });
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      setPending({ ...parseBackup(text), name: file.name });
      setMessage(null);
    } catch (e) {
      setPending(null);
      setMessage({ ok: false, text: e instanceof Error ? e.message : 'Could not read that file.' });
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const date = (key: 'courseStart' | 'courseEnd' | 'tripStart' | 'tripEnd', label: string, id: string) => (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="flex gap-2">
        <input
          id={id}
          type="date"
          className="input"
          value={settings[key] ?? ''}
          onChange={(e) => {
            const v = e.target.value;
            if (key === 'tripStart' || key === 'tripEnd') updateSettings({ [key]: v || undefined });
            else if (isValidISO(v)) updateSettings({ [key]: v });
          }}
        />
        {(key === 'tripStart' || key === 'tripEnd') && settings[key] && (
          <button type="button" className="btn btn-sm" onClick={() => updateSettings({ [key]: undefined })} aria-label={`Clear ${label}`}>Clear</button>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl">
      <PageTitle>Settings</PageTitle>

      <Section title="Appearance">
        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset>
            <legend className="label">Theme</legend>
            <div className="flex gap-1" role="radiogroup" aria-label="Theme">
              {(['system', 'light', 'dark'] as const).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={settings.theme === t} className={`btn btn-sm capitalize ${settings.theme === t ? 'btn-primary' : ''}`} onClick={() => updateSettings({ theme: t })}>
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="label">Text size</legend>
            <div className="flex gap-1" role="radiogroup" aria-label="Text size">
              {(['S', 'M', 'L'] as const).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={settings.fontSize === s} className={`btn btn-sm w-12 ${settings.fontSize === s ? 'btn-primary' : ''}`} onClick={() => updateSettings({ fontSize: s })}>
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </Section>

      <Section title="Course dates">
        <div className="grid gap-3 sm:grid-cols-2">
          {date('courseStart', 'Course start (Monday of week 1)', 'cs')}
          {date('courseEnd', 'Course finish', 'ce')}
        </div>
        <p className="muted mt-2 text-sm">Week 0 is the two days before the start date. Defaults: 14 Dec 2026 to 5 Feb 2027.</p>
        <h3 className="mb-2 mt-4 font-semibold">Family trip</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {date('tripStart', 'Departure', 'ts')}
          {date('tripEnd', 'Return', 'te')}
        </div>
        <p className="muted mt-2 text-sm">The Schedule marks these days and warns if they overlap weeks 7 or 8.</p>
      </Section>

      <Section title="Weekly study targets (hours)">
        <div className="grid gap-3 sm:grid-cols-4">
          {MODULE_CODES.map((c) => (
            <div key={c}>
              <label className="label" htmlFor={`t-${c}`}>{MODULE_META[c].short}</label>
              <input
                id={`t-${c}`}
                type="number"
                min={0}
                max={60}
                step={0.5}
                className="input"
                value={settings.weeklyTargetsHours[c]}
                onChange={(e) => updateSettings({ weeklyTargetsHours: { ...settings.weeklyTargetsHours, [c]: Math.max(0, Number(e.target.value) || 0) } })}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Back up your progress to a file">
        <p className="mb-3 rounded-lg p-3 text-sm" style={{ background: 'var(--surface-2)' }}>
          Moving between your phone and laptop? The quick way is <Link to="/sync" className="font-semibold underline">Sync devices</Link>. Use the file below for backups.
        </p>
        <p className="muted mb-3 text-sm">
          Everything is stored on this device only. Export a file to back it up or to move between your laptop and phone, then import it on the other device.
        </p>
        <label className="mb-3 flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1 h-5 w-5 accent-indigo-600" checked={withInk} onChange={(e) => setWithInk(e.target.checked)} />
          <span>Include my handwriting <span className="muted">({inkKeys.size} {inkKeys.size === 1 ? 'page' : 'pages'} of working; makes the file bigger)</span></span>
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={() => void download()}>Export progress</button>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>Import progress…</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Choose a progress file to import" onChange={(e) => void onFile(e.target.files?.[0])} />
        </div>
        {pending && (
          <div className="mt-3">
            <ImportChoice
              incoming={pending.store}
              ink={pending.ink}
              source={`the file “${pending.name}”`}
              onDone={(m) => {
                setPending(null);
                setMessage({ ok: true, text: m });
              }}
              onCancel={() => setPending(null)}
            />
          </div>
        )}
        {message && (
          <p role="status" className={`mt-3 text-sm font-medium ${message.ok ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>{message.text}</p>
        )}
      </Section>

      <Section title="Reset all progress">
        <p className="muted mb-3 text-sm">Deletes lesson status, notes, exercise marks, mock attempts, flashcard history, custom cards and settings on this device. Export first if you might want it back.</p>
        {resetStep === 0 ? (
          <button type="button" className="btn btn-danger" onClick={() => setResetStep(1)}>Reset all progress…</button>
        ) : (
          <div className="rounded-xl border border-red-600 p-3" role="alertdialog" aria-label="Confirm reset">
            <p className="font-semibold">Are you completely sure? This cannot be undone.</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  resetAll();
                  void clearAllInk();
                  setResetStep(0);
                  setMessage({ ok: true, text: 'Everything has been reset.' });
                }}
              >
                Yes, delete everything
              </button>
              <button type="button" className="btn" onClick={() => setResetStep(0)}>No, keep my progress</button>
            </div>
          </div>
        )}
      </Section>
    </div>
  );
}
