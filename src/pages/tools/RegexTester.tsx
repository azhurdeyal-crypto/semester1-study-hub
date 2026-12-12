import { useMemo, useState } from 'react';
import { ToolPage } from './shared';

interface Preset {
  id: string;
  name: string;
  pattern: string;
  note: string;
  valid: string[];
  invalid: string[];
}

// Patterns and samples come from the Java tab (5.5 validators and P1.1 requirements).
const PRESETS: Preset[] = [
  {
    id: 'username',
    name: 'Username',
    pattern: '^(?=.*_).{1,5}$',
    note: 'Contains an underscore and is at most 5 characters. (The Java code uses contains("_") and length() <= 5; this regex says the same thing.)',
    valid: ['kyl_1', 'a_', 'ab_cd'],
    invalid: ['kyle!!!!!!!', 'kyle', 'kyle_1'],
  },
  {
    id: 'password',
    name: 'Password complexity',
    pattern: '^(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$',
    note: 'At least 8 characters with a capital, a digit and a special character.',
    valid: ['Ch&&sec@ke99!', 'Passw0rd!', 'Abcdef1#'],
    invalid: ['password', 'Passw0rd', 'P@1', 'abcdefg1!'],
  },
  {
    id: 'cell',
    name: 'SA cell number',
    pattern: '^\\+27\\d{9}$',
    note: '+27 followed by exactly 9 digits.',
    valid: ['+27838968976', '+27721234567'],
    invalid: ['08966553', '+2783896897', '+278389689761', '0838968976'],
  },
  {
    id: 'student',
    name: 'Student number',
    pattern: '^ST\\d{8}$',
    note: 'ST followed by exactly 8 digits.',
    valid: ['ST10012345', 'ST12345678'],
    invalid: ['ST1234', 'st12345678', 'ST123456789', '10012345'],
  },
];

function toJava(p: string): string {
  return `"${p.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

export default function RegexTester() {
  const [presetId, setPresetId] = useState('password');
  const preset = PRESETS.find((p) => p.id === presetId)!;
  const [pattern, setPattern] = useState(preset.pattern);
  const [custom, setCustom] = useState('');
  const [useSamples, setUseSamples] = useState(true);

  const choose = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!;
    setPresetId(id);
    setPattern(p.pattern);
    setCustom('');
    setUseSamples(true);
  };

  const regex = useMemo(() => {
    try {
      // Java's String.matches needs the whole string to match, so anchor the pattern.
      return { re: new RegExp(`^(?:${pattern})$`) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid pattern' };
    }
  }, [pattern]);

  const rows = useMemo(() => {
    const lines = [
      ...(useSamples ? preset.valid.map((s) => ({ s, expect: true as boolean | null })) : []),
      ...(useSamples ? preset.invalid.map((s) => ({ s, expect: false as boolean | null })) : []),
      ...custom.split('\n').filter((l) => l.length > 0).map((s) => ({ s, expect: null as boolean | null })),
    ];
    return lines.map((l) => ({ ...l, match: regex.re ? regex.re.test(l.s) : false }));
  }, [regex, preset, custom, useSamples]);

  return (
    <ToolPage title="Regex tester" sub="The validation patterns from the Java lessons. Matching is on the whole string, like Java’s String.matches.">
      <div role="radiogroup" aria-label="Preset" className="mb-4 flex flex-wrap gap-1">
        {PRESETS.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={presetId === p.id} className={`btn btn-sm ${presetId === p.id ? 'btn-primary' : ''}`} onClick={() => choose(p.id)}>
            {p.name}
          </button>
        ))}
      </div>

      <div className="card mb-4 p-4">
        <label className="label" htmlFor="re">Pattern</label>
        <input id="re" className="input mono !min-h-12 text-lg" value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} autoComplete="off" aria-invalid={'error' in regex} />
        {'error' in regex && <p role="alert" className="mt-1 text-sm font-medium text-red-700 dark:text-red-300">{regex.error}</p>}
        <p className="muted mt-2 text-sm">{preset.note}</p>
        <div className="mt-3 rounded-lg p-3" style={{ background: 'var(--surface-2)' }}>
          <div className="muted text-xs font-semibold uppercase">In a Java String</div>
          <code className="mono break-all">{toJava(pattern)}</code>
          <p className="mt-1 text-sm font-medium">⚠ In Java strings every regex backslash is doubled: the regex <code className="mono">\d</code> is written <code className="mono">"\\d"</code>, and <code className="mono">\+</code> is <code className="mono">"\\+"</code>.</p>
        </div>
      </div>

      <div className="card mb-4 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Test inputs</h2>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={useSamples} onChange={(e) => setUseSamples(e.target.checked)} />
            Include the course samples
          </label>
        </div>
        <label className="label" htmlFor="re-custom">Your own inputs (one per line)</label>
        <textarea id="re-custom" className="input mono" rows={3} value={custom} onChange={(e) => setCustom(e.target.value)} spellCheck={false} placeholder={'Type a value to test\nOne per line'} />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Input</th>
              <th>Expected</th>
              <th>Result</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const agrees = r.expect === null ? null : r.expect === r.match;
              return (
                <tr key={i}>
                  <td className="mono break-all">{r.s}</td>
                  <td>{r.expect === null ? '—' : r.expect ? 'valid' : 'invalid'}</td>
                  <td className={`font-semibold ${r.match ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'}`}>{r.match ? 'matches ✓' : 'no match ✗'}</td>
                  <td>{agrees === null ? '' : agrees ? 'as expected' : '⚠ differs from expected'}</td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="muted">Add some inputs to test.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ToolPage>
  );
}
