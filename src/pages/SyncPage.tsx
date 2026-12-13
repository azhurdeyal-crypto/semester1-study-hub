import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ImportChoice } from '../components/ImportChoice';
import { PageTitle } from '../components/ui';
import { getStore, useStore } from '../lib/store';
import { decodeProgress, encodeProgress, extractCode, makeLink } from '../lib/sync';
import type { Store } from '../lib/types';

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white" aria-hidden="true">
        {n}
      </span>
      <span>{children}</span>
    </li>
  );
}

function Send() {
  const store = useStore();
  const [link, setLink] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;

  // Rebuilt whenever progress changes, so the link is always current.
  useEffect(() => {
    let cancelled = false;
    void encodeProgress(getStore()).then((code) => {
      if (!cancelled) setLink(makeLink(code));
    });
    return () => {
      cancelled = true;
    };
  }, [store]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setError('');
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Older browsers: select a hidden box and use the legacy copy command.
      const box = document.createElement('textarea');
      box.value = link;
      box.style.position = 'fixed';
      box.style.opacity = '0';
      document.body.appendChild(box);
      box.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(box);
      if (ok) {
        setCopied(true);
        setError('');
        setTimeout(() => setCopied(false), 3000);
      } else {
        setError('Your browser would not copy it. Tap “Show the link”, press and hold in the box, choose Select all, then Copy.');
      }
    }
  };

  return (
    <section className="card mb-6 p-4" aria-labelledby="send-h">
      <h2 id="send-h" className="mb-1 text-xl font-bold">A. Send my progress to my other device</h2>
      <p className="muted mb-3 text-sm">Do this on the device you have been studying on.</p>
      <ol className="mb-4 space-y-2">
        <Step n={1}>Press the big button to copy your progress as a link.</Step>
        <Step n={2}>Send that link to yourself: WhatsApp, email, Telegram, anything. (Phones can also use Share.)</Step>
        <Step n={3}>On the other device, tap the link. It opens this page with your progress ready to bring in.</Step>
      </ol>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary !min-h-12 px-6" onClick={() => void copy()} disabled={!link}>
          {copied ? '✓ Copied! Now paste it into a message' : link ? '📋 Copy my progress link' : 'Preparing…'}
        </button>
        {canShare && (
          <button
            type="button"
            className="btn !min-h-12"
            disabled={!link}
            onClick={() => void navigator.share({ title: 'My Study Hub progress', text: 'Tap to bring my Study Hub progress onto this device', url: link }).catch(() => undefined)}
          >
            Share…
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-red-700 dark:text-red-300">{error}</p>}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold">Show the link</summary>
        <label htmlFor="link-box" className="sr-only">Your progress link</label>
        <textarea id="link-box" readOnly className="input mono mt-2 text-xs" rows={4} value={link} onFocus={(e) => e.currentTarget.select()} />
        <p className="muted mt-1 text-xs">{link.length.toLocaleString('en-ZA')} characters. The progress travels after the “#”, so it is never sent to any server.</p>
      </details>
    </section>
  );
}

function Receive() {
  const [params, setParams] = useSearchParams();
  const fromLink = params.get('d');
  const [text, setText] = useState('');
  const [incoming, setIncoming] = useState<{ store: Store; source: string } | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const load = async (raw: string, source: string) => {
    setError('');
    setDone('');
    try {
      setIncoming({ store: await decodeProgress(extractCode(raw)), source });
    } catch (e) {
      setIncoming(null);
      setError(e instanceof Error ? e.message : 'Could not read that.');
    }
  };

  // Arriving from a tapped link.
  useEffect(() => {
    if (fromLink) void load(fromLink, 'the link you tapped');
  }, [fromLink]);

  const finish = (message: string) => {
    setIncoming(null);
    setText('');
    setDone(message);
    if (fromLink) setParams({}, { replace: true }); // remove the code from the address bar
  };

  return (
    <section className="card mb-6 p-4" aria-labelledby="recv-h">
      <h2 id="recv-h" className="mb-1 text-xl font-bold">B. Bring progress onto this device</h2>
      <p className="muted mb-3 text-sm">Do this on the device that should receive it. If you tapped a link, it is already filled in below.</p>

      {done && (
        <p role="status" className="mb-3 rounded-lg border-2 border-green-600 bg-green-50 p-3 font-semibold text-green-950 dark:bg-green-950/40 dark:text-green-100">
          ✓ {done}
        </p>
      )}

      {incoming ? (
        <ImportChoice incoming={incoming.store} source={incoming.source} onDone={finish} onCancel={() => setIncoming(null)} />
      ) : (
        <>
          <label className="label" htmlFor="paste-box">Paste the link or code here</label>
          <textarea id="paste-box" className="input mono text-xs" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="https://…/#/sync?d=…" spellCheck={false} autoComplete="off" />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={() => void load(text, 'what you pasted')}>
              Check it
            </button>
            <button
              type="button"
              className="btn"
              onClick={() =>
                void navigator.clipboard
                  .readText()
                  .then((t) => setText(t))
                  .catch(() => setError('Your browser would not let me read the clipboard. Press and hold in the box and choose Paste.'))
              }
            >
              Paste from clipboard
            </button>
          </div>
          {error && <p role="alert" className="mt-2 text-sm font-medium text-red-700 dark:text-red-300">{error}</p>}
        </>
      )}
    </section>
  );
}

export default function SyncPage() {
  return (
    <div className="max-w-2xl">
      <PageTitle sub="Move your progress between your laptop and your phone in a minute, with no files and no account.">Sync devices</PageTitle>
      <div className="card mb-6 border-l-4 border-sky-500 p-4 text-sm">
        <p className="font-semibold">Why is this needed?</p>
        <p className="muted mt-1">
          Your progress is saved inside each device’s browser. Nothing is stored online, so the laptop and the phone don’t know about each other until you do this. It is safe to do as often as you like: combining never deletes anything.
        </p>
        <p className="muted mt-2">
          <strong>Handwriting is not included</strong> in the link (it is too big). Move it with <strong>Settings → Export progress</strong> and keep “Include my handwriting” ticked.</p>
        <p className="muted mt-2">
          <strong>iPhone and iPad tip:</strong> if you use the Home Screen icon, tapping a link opens Safari instead. If that happens, copy the link, open the Home Screen icon, go to Sync devices and paste it into box B.
        </p>
      </div>
      <Send />
      <Receive />
    </div>
  );
}
