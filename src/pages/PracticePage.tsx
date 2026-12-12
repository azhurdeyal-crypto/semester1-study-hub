import { Link } from 'react-router-dom';
import { PageTitle } from '../components/ui';
import { useStore } from '../lib/store';

const TOOLS = [
  { to: '/practice/subnet', title: 'Subnet calculator', desc: 'Mask, network, broadcast, host range and binary for any IPv4/prefix.', icon: '🧮', tool: 'subnet-calc' },
  { to: '/practice/subnet-drills', title: 'Subnetting drills', desc: 'Split into N, which subnet, and size by hosts, with worked method.', icon: '🎯', tool: 'subnet' },
  { to: '/practice/bases', title: 'Number base converter', desc: 'Binary, decimal, hex and octal with working, plus 8-bit two’s complement.', icon: '🔢', tool: 'base-conv' },
  { to: '/practice/base-drills', title: 'Base drills', desc: 'Random conversions and two’s complement questions, checked for you.', icon: '🎲', tool: 'base' },
  { to: '/practice/logic', title: 'Truth tables and gates', desc: 'Full tables, tautology checks, equivalence and logic gates.', icon: '🔀', tool: 'logic' },
  { to: '/practice/regex', title: 'Regex tester', desc: 'The course’s validation patterns, with valid and invalid samples.', icon: '🔍', tool: 'regex' },
  { to: '/practice/ports', title: 'Ports and protocols quiz', desc: 'Port ↔ protocol, multiple choice and typed, from the Networks tables.', icon: '🔌', tool: 'ports' },
  { to: '/practice/hash', title: 'Message hash checker', desc: 'The QuickChat createMessageHash, step by step.', icon: '#️⃣', tool: 'hash' },
];

export default function PracticePage() {
  const store = useStore();
  const countFor = (tool: string) => {
    const d = store.drills.filter((x) => x.tool === tool);
    return d.length ? `${d.filter((x) => x.correct).length}/${d.length} correct so far` : '';
  };
  return (
    <div>
      <PageTitle sub="Everything here runs on your device and works offline.">Practice tools</PageTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        {TOOLS.map((t) => (
          <Link key={t.to} to={t.to} className="card flex gap-3 p-4 hover:shadow-md">
            <span className="text-3xl" aria-hidden="true">{t.icon}</span>
            <span>
              <span className="block font-semibold">{t.title}</span>
              <span className="muted block text-sm">{t.desc}</span>
              {countFor(t.tool) && <span className="mt-1 block text-xs font-medium text-indigo-700 dark:text-indigo-300">{countFor(t.tool)}</span>}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
