import { useCallback, useEffect, useRef, useState } from 'react';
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

const PAPER = '#fffdf7';
const FINGER_KEY = 's1hub.pad.fingerDraws';
const SIZES = { s: 3, m: 5, l: 9 } as const;
type Size = keyof typeof SIZES;

/** Keeps receiving this pointer even if it leaves the canvas. Never lets a failure stop drawing. */
function capture(c: HTMLCanvasElement, id: number): void {
  try {
    c.setPointerCapture(id);
  } catch {
    /* some browsers refuse for synthetic or already-ended pointers */
  }
}

function pressureLevel(e: PointerEvent): number {
  if (e.pointerType !== 'pen') return 5;
  return Math.max(1, Math.min(9, Math.round(e.pressure * 9)));
}

/** Draws one stroke as smooth curves whose width follows pen pressure. */
function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke): void {
  const p = s.p;
  ctx.strokeStyle = INK_COLORS[s.c].hex;
  ctx.fillStyle = INK_COLORS[s.c].hex;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const width = (i: number) => s.w * (0.5 + p[i + 2] / 9);
  if (p.length <= 3) {
    ctx.beginPath();
    ctx.arc(p[0], p[1], width(0) / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  for (let i = 3; i < p.length; i += 3) {
    const prevX = p[i - 3];
    const prevY = p[i - 2];
    const curX = p[i];
    const curY = p[i + 1];
    const startX = i === 3 ? prevX : (p[i - 6] + prevX) / 2;
    const startY = i === 3 ? prevY : (p[i - 5] + prevY) / 2;
    const endX = i === p.length - 3 ? curX : (prevX + curX) / 2;
    const endY = i === p.length - 3 ? curY : (prevY + curY) / 2;
    ctx.beginPath();
    ctx.lineWidth = width(i - 3) * 0.5 + width(i) * 0.5;
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(prevX, prevY, endX, endY);
    ctx.stroke();
  }
}

function drawBackground(ctx: CanvasRenderingContext2D, bg: InkBackground, h: number): void {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, INK_WIDTH, h);
  if (bg === 'plain') return;
  ctx.strokeStyle = '#cfd8e6';
  ctx.lineWidth = 1.2;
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
  const doc = useRef<InkDoc>(emptyDoc());
  const undo = useRef<Stroke[][]>([]);
  const redo = useRef<Stroke[][]>([]);
  const live = useRef<Stroke | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = useRef(false);

  const [tool, setTool] = useState<'pen' | 'erase'>('pen');
  const [color, setColor] = useState<InkColor>('k');
  const [size, setSize] = useState<Size>('m');
  const [bg, setBg] = useState<InkBackground>('lined');
  const [finger, setFinger] = useState<boolean>(() => {
    try {
      return localStorage.getItem(FINGER_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [counts, setCounts] = useState({ undo: 0, redo: 0, strokes: 0 });
  const [saved, setSaved] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [confirmClear, setConfirmClear] = useState(false);
  const [loaded, setLoaded] = useState(!inkKey);

  // Latest tool settings, read by the native event handlers without re-binding them.
  const opts = useRef({ tool, color, size, finger });
  opts.current = { tool, color, size, finger };

  const sync = useCallback(() => {
    setCounts({ undo: undo.current.length, redo: redo.current.length, strokes: doc.current.s.length });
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

  const redraw = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    layout();
    const scale = c.width / INK_WIDTH;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawBackground(ctx, doc.current.bg, doc.current.h);
    for (const s of doc.current.s) drawStroke(ctx, s);
    if (live.current) drawStroke(ctx, live.current);
  }, [layout]);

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
    return () => ro.disconnect();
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

    const toDoc = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return { x: Math.round(((e.clientX - r.left) / r.width) * INK_WIDTH), y: Math.round(((e.clientY - r.top) / r.height) * doc.current.h), r };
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

    const addPoint = (e: PointerEvent) => {
      const s = live.current;
      if (!s) return;
      const { x, y } = toDoc(e);
      const n = s.p.length;
      if (n >= 3 && s.p[n - 3] === x && s.p[n - 2] === y) return;
      s.p.push(x, y, pressureLevel(e));
      ensureRoom(y);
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
        live.current = { c: o.color, w: SIZES[o.size], p: [] };
        addPoint(e);
        redraw();
      }
    };

    const move = (e: PointerEvent) => {
      if (scrollId === e.pointerId) {
        window.scrollBy(0, lastY - e.clientY);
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
      redraw();
    };

    const up = (e: PointerEvent) => {
      if (scrollId === e.pointerId) {
        scrollId = null;
        // Keep gliding after the finger lifts, like normal scrolling.
        const first = samples[0];
        const last = samples[samples.length - 1];
        if (first && last && last.t - first.t > 0) {
          let v = (first.y - last.y) / (last.t - first.t); // px per ms, positive = scroll down
          const step = () => {
            if (Math.abs(v) < 0.03) return;
            window.scrollBy(0, v * 16);
            v *= 0.95;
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
      if (s && s.p.length >= 3) {
        s.p = simplify(s.p);
        snapshot();
        doc.current = { ...doc.current, s: [...doc.current.s, s], h: Math.max(doc.current.h, neededHeight({ ...doc.current, s: [s] }, 160)) };
        redraw();
        changed();
      }
    };

    const block = (e: Event) => e.preventDefault();
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('contextmenu', block);
    c.addEventListener('touchstart', block, { passive: false });
    c.addEventListener('gesturestart', block);
    return () => {
      cancelAnimationFrame(raf);
      c.removeEventListener('pointerdown', down);
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up);
      c.removeEventListener('pointercancel', up);
      c.removeEventListener('contextmenu', block);
      c.removeEventListener('touchstart', block);
      c.removeEventListener('gesturestart', block);
    };
  }, [changed, redraw]);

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
    redraw();
    changed();
  };
  const addSpace = () => {
    doc.current = { ...doc.current, h: Math.min(INK_MAX_HEIGHT, doc.current.h + 600) };
    redraw();
    changed();
  };
  const cycleBg = () => {
    const next: InkBackground = bg === 'lined' ? 'grid' : bg === 'grid' ? 'plain' : 'lined';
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

  const tb = 'btn !min-h-11 !px-3';
  return (
    <div className="work-pad no-print" role="group" aria-label={`Working out area: ${label}`}>
      <div className="work-toolbar" role="toolbar" aria-label="Drawing tools">
        <button type="button" className={`${tb} ${tool === 'pen' ? 'btn-primary' : ''}`} aria-pressed={tool === 'pen'} onClick={() => setTool('pen')}>
          ✏️ Pen
        </button>
        <button type="button" className={`${tb} ${tool === 'erase' ? 'btn-primary' : ''}`} aria-pressed={tool === 'erase'} onClick={() => setTool('erase')}>
          ⌫ Eraser
        </button>
        <span className="work-sep" aria-hidden="true" />
        <span className="flex items-center gap-1" role="group" aria-label="Pen colour">
          {(Object.keys(INK_COLORS) as InkColor[]).map((k) => (
            <button
              key={k}
              type="button"
              className="work-swatch"
              style={{ background: INK_COLORS[k].hex }}
              aria-label={INK_COLORS[k].name}
              aria-pressed={color === k && tool === 'pen'}
              onClick={() => {
                setColor(k);
                setTool('pen');
              }}
            />
          ))}
        </span>
        <span className="flex items-center gap-1" role="group" aria-label="Pen thickness">
          {(['s', 'm', 'l'] as Size[]).map((k) => (
            <button key={k} type="button" className="work-size" aria-label={`Thickness ${k === 's' ? 'thin' : k === 'm' ? 'medium' : 'thick'}`} aria-pressed={size === k} onClick={() => setSize(k)}>
              <span style={{ width: SIZES[k] * 2 + 2, height: SIZES[k] * 2 + 2 }} />
            </button>
          ))}
        </span>
        <span className="work-sep" aria-hidden="true" />
        <button type="button" className={tb} onClick={doUndo} disabled={counts.undo === 0} aria-label="Undo">
          ↶
        </button>
        <button type="button" className={tb} onClick={doRedo} disabled={counts.redo === 0} aria-label="Redo">
          ↷
        </button>
        <button type="button" className={tb} onClick={cycleBg} aria-label={`Paper: ${bg}. Press to change`}>
          {bg === 'lined' ? '☰ Lined' : bg === 'grid' ? '▦ Grid' : '▢ Plain'}
        </button>
      </div>

      <div ref={wrap} className="work-wrap">
        <canvas ref={canvas} className="work-canvas" role="img" aria-label={`Drawing area for working out: ${label}. Draw with Apple Pencil or a mouse.`} />
        {!loaded && <div className="work-loading">Loading your working…</div>}
        {loaded && counts.strokes === 0 && <div className="work-hint">Write your working here with Apple Pencil</div>}
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="muted">
          {finger ? 'Pencil and finger both draw.' : 'Pencil draws; your finger scrolls the page.'}{' '}
          <button type="button" className="underline" onClick={toggleFinger}>
            {finger ? 'Finger should scroll' : 'Let my finger draw too'}
          </button>
        </span>
        <span className="flex items-center gap-3">
          {confirmClear ? (
            <span className="flex items-center gap-1">
              <button type="button" className="btn btn-sm btn-danger" onClick={doClear}>
                Yes, clear
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setConfirmClear(false)}>
                No
              </button>
            </span>
          ) : (
            <button type="button" className="btn btn-sm" onClick={() => setConfirmClear(true)} disabled={counts.strokes === 0}>
              🗑 Clear
            </button>
          )}
          <button type="button" className="underline" onClick={addSpace} disabled={doc.current.h >= INK_MAX_HEIGHT}>
            + More space
          </button>
          {inkKey && (
            <span className="muted" role="status" aria-live="polite">
              {inkIsTemporary() ? 'Not saved in this browser mode' : saved === 'saving' ? 'Saving…' : saved === 'saved' ? 'Saved ✓' : ''}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
