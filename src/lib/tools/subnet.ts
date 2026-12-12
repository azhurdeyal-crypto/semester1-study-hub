// IPv4 subnet maths and drill generators.

export type Rng = () => number;

export interface ParsedCidr {
  ip: number;
  prefix: number;
}

export function parseIPv4(s: string): number | null {
  const m = s.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const parts = m.slice(1).map(Number);
  if (parts.some((p) => p > 255)) return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

export function ipToString(ip: number): string {
  return [ip >>> 24, (ip >>> 16) & 255, (ip >>> 8) & 255, ip & 255].join('.');
}

export function parseCidr(s: string): ParsedCidr | null {
  const m = s.trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\s*\/\s*(\d{1,2})$/);
  if (!m) return null;
  const ip = parseIPv4(m[1]);
  const prefix = Number(m[2]);
  if (ip === null || prefix > 32) return null;
  return { ip, prefix };
}

export function maskFromPrefix(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

export function prefixFromMask(mask: number): number | null {
  let p = 0;
  let seenZero = false;
  for (let i = 31; i >= 0; i--) {
    const bit = (mask >>> i) & 1;
    if (bit === 1) {
      if (seenZero) return null;
      p++;
    } else seenZero = true;
  }
  return p;
}

export function toBinary32(n: number): string {
  return (n >>> 0).toString(2).padStart(32, '0');
}

/** Dotted binary, e.g. 11000000.10101000.00000001.10000010 */
export function dottedBinary(n: number): string {
  return toBinary32(n).match(/.{8}/g)!.join('.');
}

export interface SubnetInfo {
  address: string;
  prefix: number;
  mask: string;
  wildcard: string;
  /** Block size in the "interesting" octet (256 minus the mask octet). */
  blockSize: number;
  /** Index (0-3) of the interesting octet. */
  octetIndex: number;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  usableHosts: number;
  totalAddresses: number;
  note?: string;
  binaryAddress: string;
  binaryMask: string;
}

export function subnetInfo(ip: number, prefix: number): SubnetInfo {
  const mask = maskFromPrefix(prefix);
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = 2 ** (32 - prefix);
  let first = network + 1;
  let last = broadcast - 1;
  let usable = total - 2;
  let note: string | undefined;
  if (prefix === 32) {
    first = network;
    last = network;
    usable = 1;
    note = '/32 is a single host address: there is no network or broadcast address to remove.';
  } else if (prefix === 31) {
    first = network;
    last = broadcast;
    usable = 2;
    note = '/31 is a point-to-point link (RFC 3021): both addresses are usable, with no separate network or broadcast address.';
  }
  const octetIndex = Math.min(3, Math.floor(prefix / 8));
  const maskOctet = (mask >>> (8 * (3 - octetIndex))) & 255;
  return {
    address: ipToString(ip),
    prefix,
    mask: ipToString(mask),
    wildcard: ipToString(~mask >>> 0),
    blockSize: 256 - maskOctet,
    octetIndex,
    network: ipToString(network),
    broadcast: ipToString(broadcast),
    firstHost: ipToString(first >>> 0),
    lastHost: ipToString(last >>> 0),
    usableHosts: usable,
    totalAddresses: total,
    note,
    binaryAddress: dottedBinary(ip),
    binaryMask: dottedBinary(mask),
  };
}

export function calculate(input: string): SubnetInfo | { error: string } {
  const p = parseCidr(input);
  if (!p) return { error: 'Enter an IPv4 address with a prefix, for example 192.168.1.130/26.' };
  return subnetInfo(p.ip, p.prefix);
}

// ---------------------------------------------------------------------------
// Drills
// ---------------------------------------------------------------------------

export function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick<T>(rng: Rng, xs: T[]): T {
  return xs[Math.floor(rng() * xs.length)];
}

export function bitsToBorrow(n: number): number {
  return Math.ceil(Math.log2(n));
}

export interface SplitDrill {
  kind: 'split';
  network: string;
  basePrefix: number;
  n: number;
  k: number;
  answer: {
    bits: number;
    prefix: number;
    mask: string;
    hostsPerSubnet: number;
    kthNetwork: string;
    kthBroadcast: string;
  };
  working: string[];
}

export function makeSplitDrill(rng: Rng): SplitDrill {
  const basePrefix = rng() < 0.25 ? 16 : 24;
  const n = randInt(rng, 2, 60);
  const k = randInt(rng, 1, n);
  const a = pick(rng, [10, 172, 192]);
  const b = a === 10 ? randInt(rng, 0, 255) : a === 172 ? randInt(rng, 16, 31) : 168;
  const c = basePrefix === 24 ? randInt(rng, 0, 255) : 0;
  const network = `${a}.${b}.${c}.0`;
  const bits = bitsToBorrow(n);
  const prefix = basePrefix + bits;
  const base = parseIPv4(network)!;
  const sizeAddrs = 2 ** (32 - prefix);
  const kthNet = (base + (k - 1) * sizeAddrs) >>> 0;
  const info = subnetInfo(kthNet, prefix);
  return {
    kind: 'split',
    network,
    basePrefix,
    n,
    k,
    answer: {
      bits,
      prefix,
      mask: info.mask,
      hostsPerSubnet: info.usableHosts,
      kthNetwork: info.network,
      kthBroadcast: info.broadcast,
    },
    working: [
      `Bits to borrow: 2^${bits} = ${2 ** bits} ≥ ${n} (2^${bits - 1} = ${2 ** (bits - 1)} is too few), so borrow ${bits} bits.`,
      `New prefix: /${basePrefix} + ${bits} = /${prefix}, mask ${info.mask}.`,
      `Host bits: 32 − ${prefix} = ${32 - prefix}, so ${2 ** (32 - prefix)} − 2 = ${info.usableHosts} usable hosts per subnet.`,
      `Block size ${sizeAddrs.toLocaleString('en-ZA')} addresses. Subnet ${k} starts at ${network} + ${(k - 1)} × ${sizeAddrs.toLocaleString('en-ZA')} = ${info.network}.`,
      `Its broadcast address is the last address before the next subnet: ${info.broadcast}.`,
    ],
  };
}

export interface WhichDrill {
  kind: 'which';
  address: string;
  prefix: number;
  answer: { network: string; broadcast: string; firstHost: string; lastHost: string };
  working: string[];
}

export function makeWhichDrill(rng: Rng): WhichDrill {
  const prefix = randInt(rng, 25, 30);
  const a = pick(rng, [10, 172, 192]);
  const b = a === 10 ? randInt(rng, 0, 255) : a === 172 ? randInt(rng, 16, 31) : pick(rng, [168, 0, 100]);
  const ip = ((a << 24) | (b << 16) | (randInt(rng, 0, 255) << 8) | randInt(rng, 1, 254)) >>> 0;
  const info = subnetInfo(ip, prefix);
  const last = ip & 255;
  const block = info.blockSize;
  const start = Math.floor(last / block) * block;
  return {
    kind: 'which',
    address: ipToString(ip),
    prefix,
    answer: { network: info.network, broadcast: info.broadcast, firstHost: info.firstHost, lastHost: info.lastHost },
    working: [
      `/${prefix} means mask ${info.mask}, so the block size is 256 − ${256 - block} = ${block}.`,
      `Blocks in the last octet: multiples of ${block}. ${last} lies in ${start}–${start + block - 1}.`,
      `Network ${info.network}, broadcast ${info.broadcast}.`,
      `Usable hosts run from ${info.firstHost} to ${info.lastHost}.`,
    ],
  };
}

export interface SizeDrill {
  kind: 'size';
  hosts: number;
  answer: { hostBits: number; prefix: number; mask: string };
  working: string[];
}

export function makeSizeDrill(rng: Rng): SizeDrill {
  const bands = [
    [2, 14],
    [15, 62],
    [63, 254],
    [255, 1000],
    [1001, 5000],
  ];
  const [lo, hi] = pick(rng, bands);
  const hosts = randInt(rng, lo, hi);
  const h = sizeForHosts(hosts);
  const prefix = 32 - h;
  const mask = ipToString(maskFromPrefix(prefix));
  return {
    kind: 'size',
    hosts,
    answer: { hostBits: h, prefix, mask },
    working: [
      `Find the smallest h with 2^h − 2 ≥ ${hosts}: 2^${h} − 2 = ${2 ** h - 2}` + (h > 2 ? `, while 2^${h - 1} − 2 = ${2 ** (h - 1) - 2} is too small.` : '.'),
      `Host bits h = ${h}, so the prefix is 32 − ${h} = /${prefix}.`,
      `Mask: ${mask}.`,
    ],
  };
}

/** Smallest number of host bits h with 2^h - 2 >= hosts. */
export function sizeForHosts(hosts: number): number {
  let h = 2;
  while (2 ** h - 2 < hosts) h++;
  return h;
}

export function normaliseIp(s: string): string {
  const ip = parseIPv4(s);
  return ip === null ? s.trim() : ipToString(ip);
}

export function sameIp(a: string, b: string): boolean {
  return normaliseIp(a) === normaliseIp(b);
}

/** Accepts "/27", "27", "255.255.255.224" for a prefix answer. */
export function samePrefix(input: string, prefix: number): boolean {
  const t = input.trim().replace(/^\//, '');
  if (/^\d+$/.test(t)) return Number(t) === prefix;
  const ip = parseIPv4(t);
  return ip !== null && prefixFromMask(ip) === prefix;
}

export function sameNumber(input: string, n: number): boolean {
  const t = input.replace(/[\s,]/g, '');
  return /^\d+$/.test(t) && Number(t) === n;
}

/** Mulberry32 seeded RNG for repeatable tests. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
