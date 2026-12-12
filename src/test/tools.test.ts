import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  calculate,
  makeSizeDrill,
  makeSplitDrill,
  makeWhichDrill,
  parseCidr,
  samePrefix,
  seededRng,
  sizeForHosts,
  type SubnetInfo,
} from '../lib/tools/subnet';
import {
  checkBaseAnswer,
  decodeTwos,
  divisionSteps,
  encodeTwos,
  fromBase,
  makeBaseDrill,
  placeValues,
  toBase,
} from '../lib/tools/bases';
import { equivalent, LogicError, parseExpression, truthTable } from '../lib/tools/logic';
import { createMessageHash, explainHash } from '../lib/tools/hash';
import { checkPort, checkProtocol, extractPorts } from '../lib/tools/ports';
import { buildCourse } from '../lib/parser';

function info(s: string): SubnetInfo {
  const r = calculate(s);
  if ('error' in r) throw new Error(r.error);
  return r;
}

describe('subnet calculator', () => {
  it('192.168.1.130/26 → network .128, broadcast .191', () => {
    const r = info('192.168.1.130/26');
    expect(r.network).toBe('192.168.1.128');
    expect(r.broadcast).toBe('192.168.1.191');
    expect(r.firstHost).toBe('192.168.1.129');
    expect(r.lastHost).toBe('192.168.1.190');
    expect(r.mask).toBe('255.255.255.192');
    expect(r.blockSize).toBe(64);
    expect(r.usableHosts).toBe(62);
  });
  it('10.1.1.200/27 → .192/.223', () => {
    const r = info('10.1.1.200/27');
    expect([r.network, r.broadcast]).toEqual(['10.1.1.192', '10.1.1.223']);
    expect(r.blockSize).toBe(32);
  });
  it('172.16.50.33/28 → .32/.47', () => {
    const r = info('172.16.50.33/28');
    expect([r.network, r.broadcast]).toEqual(['172.16.50.32', '172.16.50.47']);
  });
  it('192.168.5.77/28 → .64/.79', () => {
    const r = info('192.168.5.77/28');
    expect([r.network, r.broadcast]).toEqual(['192.168.5.64', '192.168.5.79']);
  });
  it('172.16.0.0/20 → broadcast 172.16.15.255, 4094 hosts', () => {
    const r = info('172.16.0.0/20');
    expect(r.broadcast).toBe('172.16.15.255');
    expect(r.usableHosts).toBe(4094);
    expect(r.mask).toBe('255.255.240.0');
    expect(r.blockSize).toBe(16);
  });
  it('/31 gives two point-to-point addresses and /32 one host, with notes', () => {
    const a = info('10.0.0.4/31');
    expect(a.usableHosts).toBe(2);
    expect([a.firstHost, a.lastHost]).toEqual(['10.0.0.4', '10.0.0.5']);
    expect(a.note).toMatch(/point-to-point/);
    const b = info('10.0.0.9/32');
    expect(b.usableHosts).toBe(1);
    expect(b.firstHost).toBe('10.0.0.9');
    expect(b.note).toMatch(/single host/);
  });
  it('handles /24, /8 and /0', () => {
    expect(info('192.168.1.77/24').broadcast).toBe('192.168.1.255');
    expect(info('10.200.3.4/8').network).toBe('10.0.0.0');
    expect(info('1.2.3.4/0').broadcast).toBe('255.255.255.255');
  });
  it('shows binary with the right bit counts', () => {
    const r = info('192.168.1.130/26');
    expect(r.binaryAddress).toBe('11000000.10101000.00000001.10000010');
    expect(r.binaryMask).toBe('11111111.11111111.11111111.11000000');
  });
  it('rejects bad input', () => {
    expect('error' in calculate('300.1.1.1/24')).toBe(true);
    expect('error' in calculate('192.168.1.1')).toBe(true);
    expect(parseCidr('1.2.3.4/33')).toBeNull();
  });
  it('sizes subnets by hosts', () => {
    expect(sizeForHosts(500)).toBe(9);
    expect(sizeForHosts(2)).toBe(2);
    expect(sizeForHosts(30)).toBe(5);
    expect(sizeForHosts(31)).toBe(6);
  });
  it('accepts prefix answers in several forms', () => {
    expect(samePrefix('/23', 23)).toBe(true);
    expect(samePrefix('23', 23)).toBe(true);
    expect(samePrefix('255.255.254.0', 23)).toBe(true);
    expect(samePrefix('255.255.255.0', 23)).toBe(false);
  });
});

describe('subnetting drills', () => {
  it('"split into N" answers agree with the calculator', () => {
    const rng = seededRng(42);
    for (let i = 0; i < 200; i++) {
      const d = makeSplitDrill(rng);
      expect(d.n).toBeGreaterThanOrEqual(2);
      expect(d.n).toBeLessThanOrEqual(60);
      expect(2 ** d.answer.bits).toBeGreaterThanOrEqual(d.n);
      expect(2 ** (d.answer.bits - 1)).toBeLessThan(d.n);
      expect(d.answer.prefix).toBe(d.basePrefix + d.answer.bits);
      const net = info(`${d.answer.kthNetwork}/${d.answer.prefix}`);
      expect(net.network).toBe(d.answer.kthNetwork);
      expect(net.broadcast).toBe(d.answer.kthBroadcast);
      expect(net.usableHosts).toBe(d.answer.hostsPerSubnet);
    }
  });
  it('"which subnet" answers are consistent', () => {
    const rng = seededRng(7);
    for (let i = 0; i < 200; i++) {
      const d = makeWhichDrill(rng);
      expect(d.prefix).toBeGreaterThanOrEqual(25);
      expect(d.prefix).toBeLessThanOrEqual(30);
      const r = info(`${d.address}/${d.prefix}`);
      expect(r.network).toBe(d.answer.network);
      expect(r.lastHost).toBe(d.answer.lastHost);
    }
  });
  it('"size by hosts" gives the smallest sufficient prefix', () => {
    const rng = seededRng(3);
    for (let i = 0; i < 200; i++) {
      const d = makeSizeDrill(rng);
      const hostsAt = 2 ** (32 - d.answer.prefix) - 2;
      expect(hostsAt).toBeGreaterThanOrEqual(d.hosts);
      expect(2 ** (32 - d.answer.prefix - 1) - 2).toBeLessThan(d.hosts);
    }
  });
});

describe('base conversion', () => {
  it('156 ↔ 10011100', () => {
    expect(toBase(156, 2)).toBe('10011100');
    expect(fromBase('10011100', 2)).toBe(156);
  });
  it('300 ↔ 12C', () => {
    expect(toBase(300, 16)).toBe('12C');
    expect(fromBase('12C', 16)).toBe(300);
  });
  it('2AF ↔ 687', () => {
    expect(fromBase('2AF', 16)).toBe(687);
    expect(toBase(687, 16)).toBe('2AF');
  });
  it('octal and validation', () => {
    expect(toBase(64, 8)).toBe('100');
    expect(() => fromBase('12', 2)).toThrow();
    expect(() => fromBase('XYZ', 16)).toThrow();
  });
  it('repeated division reads remainders bottom-up', () => {
    const steps = divisionSteps(156, 2);
    expect(steps.map((s) => s.remainder).reverse().join('')).toBe('10011100');
    expect(steps[0]).toMatchObject({ dividend: 156, quotient: 78, remainder: 0 });
  });
  it('place-value table sums to the value', () => {
    const rows = placeValues('2AF', 16);
    expect(rows.reduce((a, r) => a + r.product, 0)).toBe(687);
    expect(rows[0]).toMatchObject({ digit: '2', power: 2, placeValue: 256, product: 512 });
  });
  it("two's complement −18 ↔ 11101110 and 10110100 → −76", () => {
    expect(encodeTwos(-18).bits).toBe('11101110');
    expect(decodeTwos('11101110').value).toBe(-18);
    expect(decodeTwos('10110100').value).toBe(-76);
    expect(encodeTwos(-76).bits).toBe('10110100');
  });
  it("two's complement edges", () => {
    expect(encodeTwos(-128).bits).toBe('10000000');
    expect(encodeTwos(127).bits).toBe('01111111');
    expect(decodeTwos('10000000').value).toBe(-128);
    expect(encodeTwos(0).bits).toBe('00000000');
    expect(() => encodeTwos(128)).toThrow();
    expect(() => encodeTwos(-129)).toThrow();
    expect(() => decodeTwos('1010')).toThrow();
  });
  it('round-trips every 8-bit value', () => {
    for (let v = -128; v <= 127; v++) expect(decodeTwos(encodeTwos(v).bits).value).toBe(v);
  });
  it('drill answers check out', () => {
    const rng = seededRng(11);
    for (let i = 0; i < 100; i++) {
      const d = makeBaseDrill(rng);
      expect(checkBaseAnswer(d, d.answer)).toBe(true);
    }
  });
});

describe('truth tables', () => {
  const eqv = (a: string, b: string) => equivalent(a, b).equivalent;
  it('P → Q ≡ ¬P ∨ Q', () => expect(eqv('P → Q', '¬P ∨ Q')).toBe(true));
  it('¬(P ∧ Q) ≡ ¬P ∨ ¬Q', () => expect(eqv('¬(P ∧ Q)', '¬P ∨ ¬Q')).toBe(true));
  it('(P ∧ Q) → P is a tautology', () => expect(truthTable('(P ∧ Q) → P').classification).toBe('tautology'));
  it('P ∧ ¬P is a contradiction', () => expect(truthTable('P ∧ ¬P').classification).toBe('contradiction'));
  it('P → Q is a contingency and not equivalent to Q → P', () => {
    expect(truthTable('P → Q').classification).toBe('contingency');
    expect(eqv('P → Q', 'Q → P')).toBe(false);
  });
  it('accepts every operator spelling', () => {
    expect(eqv('~P & Q', '¬P ∧ Q')).toBe(true);
    expect(eqv('!P | Q', '¬P ∨ Q')).toBe(true);
    expect(eqv('P -> Q', 'P → Q')).toBe(true);
    expect(eqv('P <-> Q', 'P ↔ Q')).toBe(true);
    expect(eqv('P xor Q', 'P ⊕ Q')).toBe(true);
    expect(eqv('not P and Q', '¬P ∧ Q')).toBe(true);
    expect(eqv('P or Q', 'P ∨ Q')).toBe(true);
  });
  it('rows are ordered TT, TF, FT, FF with a column per sub-expression', () => {
    const t = truthTable('(P ∨ Q) → ¬P');
    expect(t.variables).toEqual(['P', 'Q']);
    expect(t.rows.map((r) => r.inputs.map((b) => (b ? 'T' : 'F')).join(''))).toEqual(['TT', 'TF', 'FT', 'FF']);
    expect(t.columns.map((c) => c.label)).toEqual(['P ∨ Q', '¬P', '(P ∨ Q) → ¬P']);
    // Matches the course memo: F, F, T, T
    expect(t.rows.map((r) => r.outputs[2])).toEqual([false, false, true, true]);
    expect(t.classification).toBe('contingency');
  });
  it('implication is right-associative and binds looser than ∧/∨', () => {
    expect(eqv('P → Q → R', 'P → (Q → R)')).toBe(true);
    expect(eqv('P ∧ Q → R', '(P ∧ Q) → R')).toBe(true);
    expect(eqv('P ∨ Q ∧ R', 'P ∨ (Q ∧ R)')).toBe(true);
  });
  it('supports four variables', () => {
    expect(truthTable('P ∧ Q ∧ R ∧ S').rows).toHaveLength(16);
  });
  it('reports bad input clearly', () => {
    expect(() => parseExpression('P ∧')).toThrow(LogicError);
    expect(() => parseExpression('(P ∧ Q')).toThrow(LogicError);
    expect(() => parseExpression('P Q')).toThrow(LogicError);
    expect(() => parseExpression('X ∧ Q')).toThrow(/Unknown variable/);
    expect(() => parseExpression('')).toThrow(LogicError);
  });
  it('gate mode handles NAND, NOR, XOR with 0/1', () => {
    const t = truthTable('A NAND B', 'gate');
    expect(t.rows.map((r) => (r.outputs[r.outputs.length - 1] ? 1 : 0))).toEqual([1, 1, 1, 0]);
    expect(equivalent('NOT (A AND B)', 'A NAND B', 'gate').equivalent).toBe(true);
    expect(equivalent('A XOR B', '(A AND NOT B) OR (NOT A AND B)', 'gate').equivalent).toBe(true);
    expect(equivalent('NOT (A OR B)', 'A NOR B', 'gate').equivalent).toBe(true);
    expect(equivalent('¬(A + B)', 'A NOR B', 'gate').equivalent).toBe(true);
    expect(truthTable('A·B + C', 'gate').rows).toHaveLength(8);
  });
});

describe('message hash', () => {
  it('produces 00:0:HITONIGHT for the course example', () => {
    expect(createMessageHash('0012345678', 0, 'Hi Mike, can you join us for dinner tonight?')).toBe('00:0:HITONIGHT');
    expect(explainHash('0012345678', 0, 'Hi Mike, can you join us for dinner tonight?').hash).toBe('00:0:HITONIGHT');
  });
  it('handles one-word messages, extra spaces and punctuation', () => {
    expect(createMessageHash('1234567890', 3, 'Hello')).toBe('12:3:HELLOHELLO');
    expect(createMessageHash('9988', 12, '  Well   done!!  ')).toBe('99:12:WELLDONE');
  });
});

describe('ports quiz data', () => {
  const dir = join(process.cwd(), 'content');
  const files: Record<string, string> = {};
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) files[`/content/${f}`] = readFileSync(join(dir, f), 'utf8');
  const ports = extractPorts(buildCourse(files));
  const get = (p: string) => ports.find((e) => e.port === p)!;
  it('reads the Unit 3 and Unit 1 tables', () => {
    expect(ports.length).toBeGreaterThanOrEqual(18);
    expect(checkProtocol(get('443'), 'https')).toBe(true);
    expect(checkProtocol(get('53'), 'DNS')).toBe(true);
    expect(checkProtocol(get('3389'), 'rdp')).toBe(true);
    expect(checkProtocol(get('22'), 'SSH')).toBe(true);
    expect(checkProtocol(get('22'), 'sftp')).toBe(true);
    expect(checkProtocol(get('80'), 'HTTPS')).toBe(false);
    expect(checkPort(get('20/21'), '21')).toBe(true);
    expect(checkPort(get('20/21'), '20/21')).toBe(true);
    expect(get('143').display.toLowerCase()).toContain('imap');
    expect(get('1433')).toBeDefined(); // from the Unit 1 table
  });
});
