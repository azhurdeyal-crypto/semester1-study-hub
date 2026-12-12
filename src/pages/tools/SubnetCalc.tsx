import { useMemo, useState } from 'react';
import { calculate } from '../../lib/tools/subnet';
import { BitString, RelatedLink, ToolPage } from './shared';

const EXAMPLES = ['192.168.1.130/26', '10.1.1.200/27', '172.16.50.33/28', '192.168.5.77/28', '172.16.0.0/20', '10.0.0.4/31', '10.0.0.9/32'];

export default function SubnetCalc() {
  const [input, setInput] = useState('192.168.1.130/26');
  const r = useMemo(() => calculate(input), [input]);
  const ok = !('error' in r);

  return (
    <ToolPage title="Subnet calculator" sub={<>Works for any IPv4 address and prefix. Practise by hand first with the <RelatedLink to="/practice/subnet-drills">drills</RelatedLink>.</>}>
      <div className="card mb-4 p-4">
        <label className="label" htmlFor="cidr">IPv4 address and prefix</label>
        <input id="cidr" className="input mono !min-h-12 text-lg" value={input} onChange={(e) => setInput(e.target.value)} inputMode="text" autoComplete="off" spellCheck={false} placeholder="192.168.1.130/26" aria-invalid={!ok} aria-describedby="cidr-help" />
        <p id="cidr-help" className="muted mt-1 text-xs">Format: four numbers 0–255, a slash, then the prefix length 0–32.</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {EXAMPLES.map((e) => (
            <button key={e} type="button" className="btn btn-sm mono" onClick={() => setInput(e)}>{e}</button>
          ))}
        </div>
      </div>

      {!ok ? (
        <p role="alert" className="font-medium text-red-700 dark:text-red-300">{(r as { error: string }).error}</p>
      ) : (
        <>
          <div className="table-wrap mb-4">
            <table>
              <tbody>
                {[
                  ['Address', r.address],
                  ['Prefix', `/${r.prefix}`],
                  ['Subnet mask', r.mask],
                  ['Wildcard mask', r.wildcard],
                  ['Block size', `${r.blockSize} (in octet ${r.octetIndex + 1})`],
                  ['Network address', r.network],
                  ['Broadcast address', r.broadcast],
                  ['First usable host', r.firstHost],
                  ['Last usable host', r.lastHost],
                  ['Usable hosts', r.prefix >= 31 ? `${r.usableHosts}` : `${r.usableHosts.toLocaleString('en-ZA')}  (2^${32 - r.prefix} − 2)`],
                  ['Total addresses', r.totalAddresses.toLocaleString('en-ZA')],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row" className="w-48">{k}</th>
                    <td className="mono">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {r.note && (
            <p className="mb-4 rounded-xl border border-sky-500 bg-sky-50 p-3 text-sm text-sky-950 dark:bg-sky-950/40 dark:text-sky-100" role="note">
              {r.note}
            </p>
          )}
          <div className="card p-4">
            <h2 className="mb-2 font-bold">Binary <span className="muted text-sm font-normal">(network bits highlighted)</span></h2>
            <dl className="space-y-2 text-sm sm:text-base">
              <div className="overflow-x-auto">
                <dt className="muted text-xs">Address</dt>
                <dd><BitString bits={r.binaryAddress} prefix={r.prefix} /></dd>
              </div>
              <div className="overflow-x-auto">
                <dt className="muted text-xs">Mask</dt>
                <dd><BitString bits={r.binaryMask} prefix={r.prefix} /></dd>
              </div>
            </dl>
            <p className="muted mt-2 text-xs">
              The first {r.prefix} bits name the network; the last {32 - r.prefix} bits name the host. Network address = every host bit set to 0; broadcast = every host bit set to 1.
            </p>
          </div>
        </>
      )}
    </ToolPage>
  );
}
