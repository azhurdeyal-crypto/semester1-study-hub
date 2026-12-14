import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  INK_COLORS,
  INK_MAX_HEIGHT,
  INK_WIDTH,
  type InkBackground,
  type InkColor,
  type InkDoc,
  type Stroke,
  emptyDoc,
  eraseAt,
  getInk,
  inkIsTemporary,
  neededHeight,
  putInk,
  simplify,
} from '../lib/ink';
import { PointSmoother, SMOOTH_LEVELS, type SmoothLevel, smoothWidths } from '../lib/smooth';
import { toggleCalc, useCalcOpen } from '../lib/calcstate';
import { CalculatorIcon, CheckIcon, EraserIcon, MoreIcon, PaperIcon, PencilIcon, PlusIcon, RedoIcon, TrashIcon, UndoIcon } from './icons';

const PAPER = '#fffdf7';
const FINGER_KEY = 's1hub.pad.fingerDraws';
const SMOOTH_KEY = 's1hub.pad.smoothing';
const NATIVE_KEY = 's1hub.pad.nativeScroll';
const SIZES = { s: 3, m: 5, l: 9 } as const;
type Size = keyof typeof SIZES;
const PAPERS: Array<{ id: InkBackground; label: string }> = [
  { id: 'lined', label: 'Lined' },
  { id: 'grid', label: 'Grid' },
  { id: 'dots', label: 'Dots' },
  { id: 'plain', label: 'Plain' },
];
const SMOOTH_LABEL: Record<SmoothLevel, string> = { off: 'Off', light: 'Light', strong: 'Strong' };

const round1 = (n: number) => Math.round(n * 10) / 10;

function readSetting<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return allowed.includes(v as T) ? (v as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Keeps receiving this pointer even if it leaves the canvas. Never lets a failure stop drawing. */
function capture(c: HTMLCanvasElement, id: number): void {
  try {
    c.setPointerCapture(id);
  } catch {
    /* some browsers refuse for synthetic or already-ended pointers */
  }
}

/** Pen pressure on a 0 to 9 scale. Mouse and finger have no pressure, so they get a steady middle value. */
function rawPressure(e: PointerEvent): number {
  if (e.pointerType !== 'pen') return 5;
  return Math.max(1, Math.min(9, e.pressure * 9));
}

/** Width of the line at each point: follows pressure, flows smoothly, and eases in and out at the ends. */
function strokeWidths(s: Stroke): number[] {
  const n = s.p.length / 3;
  const raw: number[] = [];
  for (let i = 0; i < n; i++) raw.push(s.w * (0.5 + s.p[i * 3 + 2] / 9));
  const out = smoothWidths(raw, 2);
  if (n >= 8) {
    const ease = [0.78, 0.88, 0.96];
    for (let k = 0; k < ease.length; k++) {
      out[k] *= ease[k];
      out[n - 1 - k] *= ease[k];
    }
  }
  return out;
}

/** Draws one stroke as a smooth curve through the middle of each pair of points. */
function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke): void {
  const p = s.p;
  ctx.strokeStyle = INK_COLORS[s.c].hex;
  ctx.fillStyle = INK_COLORS[s.c].hex;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const w = strokeWidths(s);
  if (p.length <= 3) {
    ctx.beginPath();
    ctx.arc(p[0], p[1], w[0] / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const last = p.length - 3;
  for (let i = 3; i < p.length; i += 3) {
    const prevX = p[i - 3];
    const prevY = p[i - 2];
    const curX = p[i];
    const curY = p[i + 1];
    const startX = i === 3 ? prevX : (p[i - 6] + prevX) / 2;
    const startY = i === 3 ? prevY : (p[i - 5] + prevY) / 2;
    const endX = i === last ? curX : (prevX + curX) / 2;
    const endY = i === last ? curY : (prevY + curY) / 2;
    ctx.beginPath();
    ctx.lineWidth = (w[i / 3 - 1] + w[i / 3]) / 2;
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(prevX, prevY, endX, endY);
    ctx.stroke();
  }
}

function drawBackground(ctx: CanvasRenderingContext2D, bg: InkBackground, h: number): void {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, INK_WIDTH, h);
  if (bg === 'plain') return;
  if (bg === 'dots') {
    ctx.fillStyle = '#b6c2d4';
    for (let y = 50; y < h; y += 50) {
      for (let x = 50; x < INK_WIDTH; x += 50) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }
  ctx.strokeStyle = bg === 'lined' ? '#d3dcea' : '#dde4ef';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const step = bg === 'lined' ? 64 : 50;
  for (let y = step; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(INK_WIDTH, y);
  }
  if (bg === 'grid') {
    for (let x = step; x < INK_WIDTH; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
  }
  ctx.stroke();
  if (bg === 'lined') {
    // A faint margin line, like a school exercise book.
    ctx.strokeStyle = 'rgba(244, 114, 130, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(86, 0);
    ctx.lineTo(86, h);
    ctx.stroke();
  }
}

interface Props {
  /** Where to save the drawing. Leave out for a scratch pad that is not kept. */
  inkKey?: string;
  label: string;
  /** Called after the drawing changes (for example to show a pencil marker). */
  onInk?: (hasInk: boolean) => void;
}

export function WorkPad({ inkKey, label, onInk }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const base = useRef<HTMLCanvasElement | null>(null); // finished strokes, so drawing only repaints the new one
  const doc = useRef<InkDoc>(emptyDoc());
  const undo = useRef<Stroke[][]>([]);
  const redo = useRef<Stroke[][]>([]);
  const live = useRef<Stroke | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = useRef(false);
  const paintFrame = useRef(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const calcOpen = useCalcOpen();

  const [tool, setTool] = useState<'pen' | 'erase'>('pen');
  const [color, setColor] = useState<InkColor>('k');
  const [size, setSize] = useState<Size>('m');
  const [bg, setBg] = useState<InkBackground>('lined');
  const [finger, setFinger] = useState<boolean>(() => readSetting(FINGER_KEY, ['0', '1'], '0') === '1');
  const [smoothing, setSmoothing] = useState<SmoothLevel>(() => readSetting(SMOOTH_KEY, SMOOTH_LEVELS, 'light'));
  // Optional: let the browser scroll the page itself when a finger drags on the pad (Pencil still draws).
  const [nativeScroll, setNativeScroll] = useState<boolean>(() => readSetting(NATIVE_KEY, ['0', '1'], '0') === '1');
  const [counts, setCounts] = useState({ undo: 0, redo: 0, strokes: 0 });
  const [saved, setSaved] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [confirmClear, setConfirmClear] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaded, setLoaded] = useState(!inkKey);
  const [atMax, setAtMax] = useState(false);

  // Latest tool settings, read by the native event handlers without re-binding them.
  const opts = useRef({ tool, color, size, finger, smoothing, nativeScroll });
  opts.current = { tool, color, size, finger, smoothing, nativeScroll };

  const sync = useCallback(() => {
    setCounts({ undo: undo.current.length, redo: redo.current.length, strokes: doc.current.s.length });
    setAtMax(doc.current.h >= INK_MAX_HEIGHT);
    onInk?.(doc.current.s.length > 0);
  }, [onInk]);

  // ---- drawing surface ----------------------------------------------------
  const layout = useCallback(() => {
    const c = canvas.current;
    const w = wrap.current;
    if (!c || !w) return;
    const cssW = w.clientWidth;
    if (cssW === 0) return;
    const cssH = Math.round((cssW * doc.current.h) / INK_WIDTH);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pxW = Math.round(cssW * dpr);
    const pxH = Math.round(cssH * dpr);
    if (c.width !== pxW || c.height !== pxH) {
      c.width = pxW;
      c.height = pxH;
    }
    c.style.width = `${cssW}px`;
    c.style.height = `${cssH}px`;
  }, []);

  /** Shows the finished strokes plus the one being drawn. */
  const paint = useCallback(() => {
    const c = canvas.current;
    const b = base.current;
    const ctx = c?.getContext('2d');
    if (!c || !b || !ctx || b.width !== c.width || b.height !== c.height) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(b, 0, 0);
    if (live.current) {
      const scale = c.width / INK_WIDTH;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawStroke(ctx, live.current);
    }
  }, []);

  /** At most one repaint per screen frame, however many pen samples arrive. */
  const schedulePaint = useCallback(() => {
    if (paintFrame.current) return;
    paintFrame.current = requestAnimationFrame(() => {
      paintFrame.current = 0;
      paint();
    });
  }, [paint]);

  /** Redraws the paper and every finished stroke from scratch (after undo, erase, resize and so on). */
  const redraw = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    layout();
    const b = (base.current ??= document.createElement('canvas'));
    if (b.width !== c.width || b.height !== c.height) {
      b.width = c.width;
      b.height = c.height;
    }
    const bctx = b.getContext('2d');
    if (!bctx) return;
    const scale = c.width / INK_WIDTH;
    bctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawBackground(bctx, doc.current.bg, doc.current.h);
    for (const s of doc.current.s) drawStroke(bctx, s);
    paint();
  }, [layout, paint]);

  /** Adds one finished stroke to the stored picture without redrawing everything. */
  const commitStroke = useCallback(
    (s: Stroke) => {
      const c = canvas.current;
      const bctx = base.current?.getContext('2d');
      if (!c || !bctx) return redraw();
      bctx.setTransform(c.width / INK_WIDTH, 0, 0, c.width / INK_WIDTH, 0, 0);
      drawStroke(bctx, s);
      paint();
    },
    [paint, redraw],
  );

  // ---- saving ---------------------------------------------------------------
  const flush = useCallback(() => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    if (!inkKey || !dirty.current) return;
    dirty.current = false;
    setSaved('saving');
    void putInk(inkKey, doc.current).then(() => setSaved('saved'));
  }, [inkKey]);

  const changed = useCallback(() => {
    dirty.current = true;
    setSaved('saving');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flush, 500);
    sync();
  }, [flush, sync]);

  useEffect(() => {
    // Safari can suspend or discard a tab when you switch apps: save as soon as the page is hidden.
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flush]);

  // ---- load -----------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    doc.current = emptyDoc();
    undo.current = [];
    redo.current = [];
    setLoaded(!inkKey);
    const done = (d?: InkDoc) => {
      if (cancelled) return;
      if (d) {
        doc.current = d;
        setBg(d.bg);
      }
      setLoaded(true);
      sync();
      requestAnimationFrame(redraw);
    };
    if (inkKey) void getInk(inkKey).then(done, () => done());
    else done();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inkKey]);

  useEffect(() => {
    const w = wrap.current;
    if (!w) return;
    const ro = new ResizeObserver(() => redraw());
    ro.observe(w);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(paintFrame.current);
      paintFrame.current = 0;
    };
  }, [redraw]);

  // ---- pointer handling (native listeners so touch-action and preventDefault behave on Safari) ----
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;

    let drawing: number | null = null; // pointerId currently drawing
    let erasing = false;
    let erased = false;
    let penDown = false;
    let scrollId: number | null = null;
    let lastY = 0;
    const samples: Array<{ t: number; y: number }> = [];
    let raf = 0;
    // Finger scrolling is applied once per screen frame, which Safari handles far more smoothly
    // than a scroll on every touch sample.
    let pendingScroll = 0;
    let scrollFrame = 0;
    const scrollNow = () => {
      scrollFrame = 0;
      if (pendingScroll === 0) return;
      const dy = pendingScroll;
      pendingScroll = 0;
      window.scrollBy({ top: dy, left: 0, behavior: 'instant' });
    };
    const queueScroll = (dy: number) => {
      pendingScroll += dy;
      if (!scrollFrame) scrollFrame = requestAnimationFrame(scrollNow);
    };
    let smoother = new PointSmoother('light');
    let lastRaw = { x: 0, y: 0, pressure: 5, t: 0 };

    const toDoc = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * INK_WIDTH, y: ((e.clientY - r.top) / r.height) * doc.current.h };
    };

    const snapshot = () => {
      undo.current.push(doc.current.s);
      if (undo.current.length > 100) undo.current.shift();
      redo.current = [];
    };

    const ensureRoom = (y: number) => {
      if (y > doc.current.h - 170 && doc.current.h < INK_MAX_HEIGHT) {
        doc.current = { ...doc.current, h: Math.min(INK_MAX_HEIGHT, doc.current.h + 300) };
        redraw();
      }
    };

    /** Adds a smoothed point to the stroke being drawn. */
    const pushPoint = (x: number, y: number, pressure: number, t: number) => {
      const s = live.current;
      if (!s) return;
      const f = smoother.filter(x, y, pressure, t);
      const px = round1(f.x);
      const py = round1(f.y);
      const n = s.p.length;
      if (n >= 3 && Math.abs(s.p[n - 3] - px) < 0.4 && Math.abs(s.p[n - 2] - py) < 0.4) return;
      s.p.push(px, py, round1(f.pressure));
      ensureRoom(py);
    };

    const addPoint = (e: PointerEvent) => {
      const { x, y } = toDoc(e);
      const pressure = rawPressure(e);
      lastRaw = { x, y, pressure, t: e.timeStamp };
      pushPoint(x, y, pressure, e.timeStamp);
    };

    const eraseTo = (e: PointerEvent) => {
      const { x, y } = toDoc(e);
      const next = eraseAt(doc.current.s, x, y, 22);
      if (next !== doc.current.s) {
        if (!erased) {
          snapshot();
          erased = true;
        }
        doc.current = { ...doc.current, s: next };
        redraw();
      }
    };

    const down = (e: PointerEvent) => {
      const o = opts.current;
      if (e.pointerType === 'touch' && !o.finger) {
        // Browser-scrolling mode: leave the finger alone and the page scrolls by itself.
        if (o.nativeScroll) return;
        // Finger: scroll the page by hand (the pad itself blocks native scrolling so the pencil can draw).
        if (penDown) return;
        scrollId = e.pointerId;
        lastY = e.clientY;
        samples.length = 0;
        samples.push({ t: e.timeStamp, y: e.clientY });
        cancelAnimationFrame(raf);
        capture(c, e.pointerId);
        e.preventDefault();
        return;
      }
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (drawing !== null) return;
      e.preventDefault();
      drawing = e.pointerId;
      penDown = e.pointerType === 'pen';
      capture(c, e.pointerId);
      erasing = o.tool === 'erase' || (e.pointerType === 'pen' && (e.buttons & 32) !== 0);
      erased = false;
      if (erasing) {
        eraseTo(e);
      } else {
        smoother = new PointSmoother(o.smoothing);
        live.current = { c: o.color, w: SIZES[o.size], p: [] };
        addPoint(e);
        paint();
      }
    };

    const move = (e: PointerEvent) => {
      if (scrollId === e.pointerId) {
        queueScroll(lastY - e.clientY);
        lastY = e.clientY;
        samples.push({ t: e.timeStamp, y: e.clientY });
        if (samples.length > 6) samples.shift();
        e.preventDefault();
        return;
      }
      if (drawing !== e.pointerId) return;
      e.preventDefault();
      if (erasing) {
        eraseTo(e);
        return;
      }
      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
      for (const ev of events.length ? events : [e]) addPoint(ev);
      schedulePaint();
    };

    const up = (e: PointerEvent) => {
      if (scrollId === e.pointerId) {
        scrollId = null;
        scrollNow();
        // Keep gliding after the finger lifts, like normal scrolling.
        const first = samples[0];
        const last = samples[samples.length - 1];
        if (first && last && last.t - first.t > 0) {
          let v = (first.y - last.y) / (last.t - first.t); // px per ms, positive = scroll down
          let prevT = performance.now();
          const step = (now: number) => {
            if (Math.abs(v) < 0.03) return;
            const dt = Math.min(now - prevT, 40); // stay smooth on 60 Hz and 120 Hz screens alike
            prevT = now;
            window.scrollBy({ top: v * dt, left: 0, behavior: 'instant' });
            v *= Math.pow(0.95, dt / 16);
            raf = requestAnimationFrame(step);
          };
          if (Math.abs(v) > 0.2) raf = requestAnimationFrame(step);
        }
        return;
      }
      if (drawing !== e.pointerId) return;
      drawing = null;
      penDown = false;
      if (erasing) {
        erasing = false;
        if (erased) changed();
        return;
      }
      const s = live.current;
      live.current = null;
      if (paintFrame.current) {
        cancelAnimationFrame(paintFrame.current);
        paintFrame.current = 0;
      }
      if (s && s.p.length >= 3) {
        // Let the smoothing catch up with where the Pencil actually stopped, so the line ends under the tip.
        live.current = s;
        for (let k = 1; k <= 5; k++) pushPoint(lastRaw.x, lastRaw.y, lastRaw.pressure, lastRaw.t + k * 8);
        live.current = null;
        s.p = simplify(s.p, 1.2);
        snapshot();
        const before = doc.current.h;
        doc.current = { ...doc.current, s: [...doc.current.s, s], h: Math.max(doc.current.h, neededHeight({ ...doc.current, s: [s] }, 160)) };
        if (doc.current.h !== before) redraw();
        else commitStroke(s);
        changed();
      } else {
        paint();
      }
    };

    const block = (e: Event) => e.preventDefault();
    // In browser-scrolling mode only the Pencil is stopped from scrolling the page; a finger is left alone.
    const touchStart = (e: TouchEvent) => {
      const o = opts.current;
      if (!o.nativeScroll || o.finger) return e.preventDefault();
      const stylus = Array.from(e.changedTouches).some((t) => (t as Touch & { touchType?: string }).touchType === 'stylus');
      if (stylus) e.preventDefault();
    };
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('contextmenu', block);
    c.addEventListener('touchstart', touchStart, { passive: false });
    c.addEventListener('gesturestart', block);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollFrame);
      c.removeEventListener('pointerdown', down);
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up);
      c.removeEventListener('pointercancel', up);
      c.removeEventListener('contextmenu', block);
      c.removeEventListener('touchstart', touchStart);
      c.removeEventListener('gesturestart', block);
    };
  }, [changed, redraw, paint, schedulePaint, commitStroke]);

  // ---- menu: close on outside tap or Escape ----------------------------------------
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // ---- actions ----------------------------------------------------------------
  const doUndo = () => {
    const prev = undo.current.pop();
    if (!prev) return;
    redo.current.push(doc.current.s);
    doc.current = { ...doc.current, s: prev };
    redraw();
    changed();
  };
  const doRedo = () => {
    const next = redo.current.pop();
    if (!next) return;
    undo.current.push(doc.current.s);
    doc.current = { ...doc.current, s: next };
    redraw();
    changed();
  };
  const doClear = () => {
    if (doc.current.s.length === 0) return;
    undo.current.push(doc.current.s);
    redo.current = [];
    doc.current = { ...emptyDoc(), bg: doc.current.bg };
    setConfirmClear(false);
    setMenuOpen(false);
    redraw();
    changed();
  };
  const addSpace = () => {
    doc.current = { ...doc.current, h: Math.min(INK_MAX_HEIGHT, doc.current.h + 600) };
    redraw();
    changed();
  };
  const pickBg = (next: InkBackground) => {
    setBg(next);
    doc.current = { ...doc.current, bg: next };
    redraw();
    changed();
  };
  const toggleFinger = () => {
    const next = !finger;
    setFinger(next);
    try {
      localStorage.setItem(FINGER_KEY, next ? '1' : '0');
    } catch {
      /* ignore */
    }
  };
  const toggleNative = () => {
    const next = !nativeScroll;
    setNativeScroll(next);
    try {
      localStorage.setItem(NATIVE_KEY, next ? '1' : '0');
    } catch {
      /* ignore */
    }
  };
  const pickSmoothing = (level: SmoothLevel) => {
    setSmoothing(level);
    try {
      localStorage.setItem(SMOOTH_KEY, level);
    } catch {
      /* ignore */
    }
  };

  const status = !inkKey
    ? { text: 'Scratch page, not saved', tone: 'idle' }
    : inkIsTemporary()
      ? { text: 'Not saved in this browser mode', tone: 'warn' }
      : saved === 'saving'
        ? { text: 'Saving…', tone: 'busy' }
        : saved === 'saved'
          ? { text: 'Saved', tone: 'ok' }
          : { text: 'Saves automatically', tone: 'idle' };

  return (
    <section className="work-pad no-print" aria-label={`Working out area: ${label}`}>
      <header className="work-header">
        <span className="eyebrow">Your working</span>
        <span className={`work-status tone-${status.tone}`} role="status" aria-live="polite">
          {status.tone === 'ok' ? <CheckIcon size={13} /> : <span className="dot" aria-hidden="true" />}
          {status.text}
        </span>
      </header>

      <div className="work-dock" role="toolbar" aria-label="Drawing tools">
        <div className="dock-group seg" role="group" aria-label="Tool">
          <button type="button" className="dock-btn with-label" aria-pressed={tool === 'pen'} onClick={() => setTool('pen')} title="Pen">
            <PencilIcon />
            <span>Pen</span>
          </button>
          <button type="button" className="dock-btn with-label" aria-pressed={tool === 'erase'} onClick={() => setTool('erase')} title="Eraser: removes whole strokes you touch">
            <EraserIcon />
            <span>Eraser</span>
          </button>
        </div>

        <div className="dock-group" role="group" aria-label="Pen colour">
          {(Object.keys(INK_COLORS) as InkColor[]).map((k) => (
            <button
              key={k}
              type="button"
              className="dock-swatch"
              style={{ ['--ink' as string]: INK_COLORS[k].hex }}
              aria-label={INK_COLORS[k].name}
              aria-pressed={color === k && tool === 'pen'}
              onClick={() => {
                setColor(k);
                setTool('pen');
              }}
            />
          ))}
        </div>

        <div className="dock-group seg" role="group" aria-label="Pen thickness">
          {(['s', 'm', 'l'] as Size[]).map((k) => (
            <button key={k} type="button" className="dock-btn dock-size" aria-label={`Thickness ${k === 's' ? 'thin' : k === 'm' ? 'medium' : 'thick'}`} aria-pressed={size === k} onClick={() => setSize(k)}>
              <span style={{ width: SIZES[k] * 1.6 + 3, height: SIZES[k] * 1.6 + 3 }} />
            </button>
          ))}
        </div>

        <div className="dock-spacer" />

        <div className="dock-group" role="group" aria-label="Undo, redo and calculator">
          <button type="button" className="dock-btn" onClick={doUndo} disabled={counts.undo === 0} aria-label="Undo" title="Undo">
            <UndoIcon />
          </button>
          <button type="button" className="dock-btn" onClick={doRedo} disabled={counts.redo === 0} aria-label="Redo" title="Redo">
            <RedoIcon />
          </button>
          <button type="button" className="dock-btn dock-calc" onClick={toggleCalc} aria-pressed={calcOpen} aria-label="Calculator" title="Calculator">
            <CalculatorIcon />
          </button>
        </div>

        <div className="dock-more" ref={menuRef}>
          <button type="button" className="dock-btn" aria-expanded={menuOpen} aria-controls={menuId} aria-label="Pad options: paper, smoothing, finger drawing" title="Options" onClick={() => setMenuOpen((v) => !v)}>
            <MoreIcon />
          </button>
          {menuOpen && (
            <div id={menuId} className="work-menu" role="group" aria-label="Pad options">
              <div className="menu-row">
                <span className="menu-label">Paper</span>
                <div className="seg wide" role="group" aria-label="Paper">
                  {PAPERS.map((p) => (
                    <button key={p.id} type="button" className="dock-btn stack" aria-pressed={bg === p.id} onClick={() => pickBg(p.id)}>
                      <PaperIcon kind={p.id} size={20} />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="menu-row">
                <span className="menu-label">
                  Smoothing <small>tidies shaky lines</small>
                </span>
                <div className="seg wide" role="group" aria-label="Smoothing">
                  {SMOOTH_LEVELS.map((l) => (
                    <button key={l} type="button" className="dock-btn" aria-pressed={smoothing === l} onClick={() => pickSmoothing(l)}>
                      {SMOOTH_LABEL[l]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="menu-row">
                <span className="menu-label">
                  Finger draws too <small>{finger ? 'Pencil and finger both draw' : 'Finger scrolls the page'}</small>
                </span>
                <button type="button" role="switch" aria-checked={finger} className="switch" onClick={toggleFinger} aria-label="Let my finger draw too">
                  <span />
                </button>
              </div>
              <div className="menu-row">
                <span className="menu-label">
                  Browser scrolling <small>Try this if scrolling with your finger looks glitchy. If the Pencil stops drawing, switch it off.</small>
                </span>
                <button type="button" role="switch" aria-checked={nativeScroll} className="switch" onClick={toggleNative} aria-label="Let the browser scroll the page when I drag with my finger">
                  <span />
                </button>
              </div>
              <div className="menu-actions">
                <button type="button" className="menu-btn" onClick={addSpace} disabled={atMax}>
                  <PlusIcon size={16} /> More space
                </button>
                {confirmClear ? (
                  <span className="flex items-center gap-1">
                    <button type="button" className="menu-btn danger" onClick={doClear}>
                      Yes, clear
                    </button>
                    <button type="button" className="menu-btn" onClick={() => setConfirmClear(false)}>
                      No
                    </button>
                  </span>
                ) : (
                  <button type="button" className="menu-btn danger" onClick={() => setConfirmClear(true)} disabled={counts.strokes === 0}>
                    <TrashIcon size={16} /> Clear page
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div ref={wrap} className="work-wrap">
        <canvas ref={canvas} className="work-canvas" data-scroll={nativeScroll && !finger ? 'native' : 'manual'} role="img" aria-label={`Drawing area for working out: ${label}. Draw with Apple Pencil or a mouse.`} />
        {!loaded && <div className="work-loading">Loading your working…</div>}
        {loaded && counts.strokes === 0 && (
          <div className="work-hint">
            <PencilIcon size={26} />
            <span>Write your working here</span>
            <small>Apple Pencil draws · your finger scrolls</small>
          </div>
        )}
      </div>

      <div className="work-foot">
        <button type="button" className="foot-link" onClick={addSpace} disabled={atMax}>
          <PlusIcon size={15} /> Add more space
        </button>
      </div>
    </section>
  );
}
