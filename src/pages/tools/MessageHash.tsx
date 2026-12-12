import { useMemo, useState } from 'react';
import { explainHash } from '../../lib/tools/hash';
import { ToolPage } from './shared';

export default function MessageHash() {
  const [id, setId] = useState('0012345678');
  const [num, setNum] = useState('0');
  const [msg, setMsg] = useState('Hi Mike, can you join us for dinner tonight?');

  const r = useMemo(() => {
    const n = Number(num);
    if (!/^\d+$/.test(num.trim()) || !Number.isFinite(n)) return { error: 'The message number must be a whole number, for example 0.' };
    try {
      return { r: explainHash(id, n, msg) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Could not build the hash.' };
    }
  }, [id, num, msg]);

  return (
    <ToolPage title="Message hash checker" sub="The QuickChat createMessageHash from Lesson 4, worked out step by step.">
      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="mh-id">Message ID</label>
          <input id="mh-id" className="input mono" value={id} onChange={(e) => setId(e.target.value)} autoComplete="off" />
        </div>
        <div>
          <label className="label" htmlFor="mh-num">Message number</label>
          <input id="mh-num" className="input mono" value={num} onChange={(e) => setNum(e.target.value)} inputMode="numeric" autoComplete="off" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="mh-msg">Message text</label>
          <textarea id="mh-msg" className="input" rows={2} value={msg} onChange={(e) => setMsg(e.target.value)} />
        </div>
      </div>

      {'error' in r ? (
        <p role="alert" className="font-medium text-red-700 dark:text-red-300">{r.error}</p>
      ) : (
        <div className="space-y-4">
          <div className="card p-4 text-center" aria-live="polite">
            <div className="muted text-xs font-semibold uppercase">Message hash</div>
            <div className="mono break-all text-3xl font-extrabold">{r.r.hash}</div>
          </div>
          <div className="card p-4">
            <h2 className="mb-2 font-bold">Steps</h2>
            <ol className="list-decimal space-y-1 pl-5">
              {r.r.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
        </div>
      )}

      <div className="card mt-4 p-4">
        <h2 className="mb-2 font-bold">The Java method</h2>
        <pre className="mono overflow-x-auto rounded-lg p-3 text-sm" style={{ background: 'var(--code-bg)' }}>{`public static String createMessageHash(String messageID, int messageNumber, String message) {
    String[] words = message.trim().split("\\\\s+");
    String first = words[0].replaceAll("[^A-Za-z0-9]", "");
    String last = words[words.length - 1].replaceAll("[^A-Za-z0-9]", "");
    return (messageID.substring(0, 2) + ":" + messageNumber + ":" + first + last).toUpperCase();
}`}</pre>
        <p className="muted mt-2 text-sm">Expected: <span className="mono">00:0:HITONIGHT</span> for ID 0012345678, number 0 and “Hi Mike, can you join us for dinner tonight?”.</p>
      </div>
    </ToolPage>
  );
}
