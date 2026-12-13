import { useState } from 'react';
import { logDrill } from '../../lib/store';
import {
  makeSizeDrill,
  makeSplitDrill,
  makeWhichDrill,
  sameIp,
  sameNumber,
  samePrefix,
  type SizeDrill,
  type SplitDrill,
  type WhichDrill,
} from '../../lib/tools/subnet';
import { PadToggle } from '../../components/PadToggle';
import { Result, ScoreBoard, ToolPage } from './shared';

type Kind = 'split' | 'which' | 'size';
type Drill = SplitDrill | WhichDrill | SizeDrill;

interface Field {
  key: string;
  label: string;
  placeholder: string;
  expected: string;
  check: (v: string) => boolean;
}

function fieldsFor(d: Drill): Field[] {
  if (d.kind === 'split') {
    const a = d.answer;
    return [
      { key: 'bits', label: 'Bits to borrow', placeholder: 'e.g. 3', expected: String(a.bits), check: (v) => sameNumber(v, a.bits) },
      { key: 'prefix', label: 'New prefix', placeholder: '/27', expected: `/${a.prefix}`, check: (v) => samePrefix(v, a.prefix) },
      { key: 'mask', label: 'New subnet mask', placeholder: '255.255.255.0', expected: a.mask, check: (v) => sameIp(v, a.mask) },
      { key: 'hosts', label: 'Usable hosts per subnet', placeholder: 'e.g. 30', expected: String(a.hostsPerSubnet), check: (v) => sameNumber(v, a.hostsPerSubnet) },
      { key: 'net', label: `Network address of subnet ${d.k}`, placeholder: '192.168.1.0', expected: a.kthNetwork, check: (v) => sameIp(v, a.kthNetwork) },
      { key: 'bc', label: `Broadcast address of subnet ${d.k}`, placeholder: '192.168.1.31', expected: a.kthBroadcast, check: (v) => sameIp(v, a.kthBroadcast) },
    ];
  }
  if (d.kind === 'which') {
    const a = d.answer;
    return [
      { key: 'net', label: 'Network address', placeholder: '192.168.1.128', expected: a.network, check: (v) => sameIp(v, a.network) },
      { key: 'bc', label: 'Broadcast address', placeholder: '192.168.1.191', expected: a.broadcast, check: (v) => sameIp(v, a.broadcast) },
      { key: 'first', label: 'First usable host', placeholder: '192.168.1.129', expected: a.firstHost, check: (v) => sameIp(v, a.firstHost) },
      { key: 'last', label: 'Last usable host', placeholder: '192.168.1.190', expected: a.lastHost, check: (v) => sameIp(v, a.lastHost) },
    ];
  }
  const a = d.answer;
  return [
    { key: 'prefix', label: 'Prefix length', placeholder: '/26', expected: `/${a.prefix}`, check: (v) => samePrefix(v, a.prefix) },
    { key: 'mask', label: 'Subnet mask', placeholder: '255.255.255.192', expected: a.mask, check: (v) => sameIp(v, a.mask) },
  ];
}

function make(kind: Kind): Drill {
  const rng = Math.random;
  return kind === 'split' ? makeSplitDrill(rng) : kind === 'which' ? makeWhichDrill(rng) : makeSizeDrill(rng);
}

function Prompt({ d }: { d: Drill }) {
  if (d.kind === 'split') {
    return (
      <p className="text-lg">
        Split <strong className="mono">{d.network}/{d.basePrefix}</strong> into <strong>{d.n}</strong> subnets (as small as possible). Subnets are numbered from 1 in order.
      </p>
    );
  }
  if (d.kind === 'which') {
    return (
      <p className="text-lg">
        Which subnet is <strong className="mono">{d.address}/{d.prefix}</strong> on?
      </p>
    );
  }
  return (
    <p className="text-lg">
      A subnet must hold <strong>{d.hosts.toLocaleString('en-ZA')}</strong> usable hosts. What is the smallest prefix (and its mask) that fits?
    </p>
  );
}

const TITLES: Record<Kind, string> = { split: 'Split into N', which: 'Which subnet?', size: 'Size by hosts' };

export default function SubnetDrills() {
  const [kind, setKind] = useState<Kind>('split');
  const [drill, setDrill] = useState<Drill>(() => make('split'));
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [round, setRound] = useState(0);

  const fields = fieldsFor(drill);
  const results = fields.map((f) => f.check(answers[f.key] ?? ''));
  const allOk = results.every(Boolean);

  const next = (k: Kind = kind) => {
    setKind(k);
    setDrill(make(k));
    setAnswers({});
    setSubmitted(false);
    setRound((r) => r + 1);
  };

  const submit = () => {
    setSubmitted(true);
    logDrill('subnet', allOk);
  };

  return (
    <ToolPage title="Subnetting drills" sub="The masterclass's three methods. Work each one on paper, then type your answers.">
      <ScoreBoard tool="subnet" />
      <div role="tablist" aria-label="Drill type" className="mb-4 flex flex-wrap gap-1">
        {(Object.keys(TITLES) as Kind[]).map((k) => (
          <button key={k} role="tab" type="button" aria-selected={kind === k} className={`btn btn-sm ${kind === k ? 'btn-primary' : ''}`} onClick={() => next(k)}>
            {TITLES[k]}
          </button>
        ))}
      </div>
      <form
        className="card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!submitted) submit();
        }}
      >
        <Prompt d={drill} />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {fields.map((f, i) => (
            <div key={f.key}>
              <label className="label" htmlFor={`f-${f.key}`}>{f.label}</label>
              <input
                id={`f-${f.key}`}
                className={`input mono ${submitted ? (results[i] ? '!border-green-600 !border-2' : '!border-red-600 !border-2') : ''}`}
                value={answers[f.key] ?? ''}
                placeholder={f.placeholder}
                disabled={submitted}
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => setAnswers({ ...answers, [f.key]: e.target.value })}
              />
              {submitted && (
                <p className={`mt-1 text-sm font-medium ${results[i] ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                  {results[i] ? '✓ Correct' : <>✗ Answer: <span className="mono">{f.expected}</span></>}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {!submitted ? (
            <button type="submit" className="btn btn-primary">Check my answers</button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => next()} autoFocus>Next question →</button>
          )}
          {!submitted && <button type="button" className="btn" onClick={() => next()}>Skip</button>}
        </div>
      </form>

      <PadToggle key={round} id="scratch-subnet" label="subnetting drill" openLabel="Scratch pad" />

      {submitted && (
        <div className="mt-4 space-y-3">
          <Result ok={allOk}>{allOk ? '✓ All correct.' : `✗ ${results.filter(Boolean).length} of ${results.length} correct.`}</Result>
          <div className="card p-4">
            <h2 className="mb-2 font-bold">Worked method</h2>
            <ol className="list-decimal space-y-1 pl-5">
              {drill.working.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </ToolPage>
  );
}
