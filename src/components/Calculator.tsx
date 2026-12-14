import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type AngleMode, evaluate, formatNumber } from '../lib/calc';
import { setCalcOpen, useCalcOpen } from '../lib/calcstate';
import { CrossIcon } from './icons';

interface Key {
  label: string;
  /** Spoken name for screen readers when the label is a symbol. */
  aria?: string;
  /** Text added to the sum. */
  add?: string;
  /** Text added while "inverse" is on. */
  addInv?: string;
  labelInv?: string;
  action?: 'equals' | 'clear' | 'back' | 'inv';
  kind: 'num' | 'op' | 'fn' | 'eq' | 'clear';
}

const KEYS: Key[] = [
  { label: 'sin', labelInv: 'sin⁻¹', add: 'sin(', addInv: 'asin(', kind: 'fn' },
  { label: 'cos', labelInv: 'cos⁻¹', add: 'cos(', addInv: 'acos(', kind: 'fn' },
  { label: 'tan', labelInv: 'tan⁻¹', add: 'tan(', addInv: 'atan(', kind: 'fn' },
  { label: 'ln', labelInv: 'eˣ', add: 'ln(', addInv: 'e^(', aria: 'natural log', kind: 'fn' },
  { label: 'log', labelInv: '10ˣ', add: 'log(', addInv: '10^(', aria: 'log base 10', kind: 'fn' },
  { label: '√', add: '√(', aria: 'square root', kind: 'fn' },
  { label: 'x²', add: '^2', aria: 'squared', kind: 'fn' },
  { label: 'xʸ', add: '^', aria: 'to the power of', kind: 'fn' },
  { label: 'π', add: 'π', aria: 'pi', kind: 'fn' },
  { label: 'e', add: 'e', aria: 'Euler’s number', kind: 'fn' },
  { label: '(', add: '(', aria: 'open bracket', kind: 'fn' },
  { label: ')', add: ')', aria: 'close bracket', kind: 'fn' },
  { label: 'x!', add: '!', aria: 'factorial', kind: 'fn' },
  { label: '%', add: '%', aria: 'percent', kind: 'fn' },
  { label: 'INV', action: 'inv', aria: 'inverse functions', kind: 'fn' },
  { label: '7', add: '7', kind: 'num' },
  { label: '8', add: '8', kind: 'num' },
  { label: '9', add: '9', kind: 'num' },
  { label: '÷', add: '÷', aria: 'divide', kind: 'op' },
  { label: 'C', action: 'clear', aria: 'clear all', kind: 'clear' },
  { label: '4', add: '4', kind: 'num' },
  { label: '5', add: '5', kind: 'num' },
  { label: '6', add: '6', kind: 'num' },
  { label: '×', add: '×', aria: 'times', kind: 'op' },
  { label: '⌫', action: 'back', aria: 'delete last', kind: 'clear' },
  { label: '1', add: '1', kind: 'num' },
  { label: '2', add: '2', kind: 'num' },
  { label: '3', add: '3', kind: 'num' },
  { label: '−', add: '−', aria: 'minus', kind: 'op' },
  { label: '=', action: 'equals', aria: 'equals', kind: 'eq' },
  { label: '0', add: '0', kind: 'num' },
  { label: '.', add: '.', aria: 'decimal point', kind: 'num' },
  { label: 'Ans', add: 'Ans', aria: 'previous answer', kind: 'fn' },
  { label: '+', add: '+', aria: 'plus', kind: 'op' },
];

const BINARY = ['+', '−', '×', '÷', '^'];
const AFTER_ANSWER_CONTINUES = ['+', '−', '×', '÷', '^', '!', '%'];
/** One "token" to remove per press of the delete key, so sin( goes in one go. */
const LAST_TOKEN = /(asin\(|acos\(|atan\(|sin\(|cos\(|tan\(|ln\(|log\(|√\(|Ans|.)$/u;

interface HistoryItem {
  expr: string;
  result: string;
}

const KEY_MAP: Record<string, string> = { '*': '×', '/': '÷', '-': '−' };

export default function Calculator() {
  const open = useCalcOpen();
  const panel = useRef<HTMLDivElement>(null);
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ans, setAns] = useState(0);
  const [angle, setAngle] = useState<AngleMode>('deg');
  const [inv, setInv] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const finished = result !== null; // the answer is showing: typing starts a fresh sum

  const preview = useMemo(() => {
    if (!expr || finished) return '';
    const r = evaluate(expr, { angle, ans });
    return r.ok ? formatNumber(r.value) : '';
  }, [expr, finished, angle, ans]);

  const add = useCallback(
    (text: string) => {
      setError(null);
      setExpr((cur) => {
        let base = cur;
        if (finished) {
          base = AFTER_ANSWER_CONTINUES.includes(text) ? 'Ans' : '';
          if (text === '^2') base = 'Ans';
        }
        // Starting a sum with an operator carries on from the last answer.
        if (!base && BINARY.includes(text) && text !== '−') base = 'Ans';
        // Pressing two operators in a row replaces the first (a minus is kept, so 3×−2 works).
        if (text !== '−' && BINARY.includes(text) && BINARY.includes(base.slice(-1))) return base.slice(0, -1) + text;
        return base + text;
      });
      setResult(null);
    },
    [finished],
  );

  const back = useCallback(() => {
    setError(null);
    setResult(null);
    setExpr((cur) => cur.replace(LAST_TOKEN, ''));
  }, []);

  const clear = useCallback(() => {
    setExpr('');
    setResult(null);
    setError(null);
  }, []);

  const equals = useCallback(() => {
    if (!expr) return;
    const r = evaluate(expr, { angle, ans });
    if (!r.ok) {
      setError(r.error);
      setResult(null);
      return;
    }
    const text = formatNumber(r.value);
    setAns(r.value);
    setResult(text);
    setError(null);
    setHistory((h) => [{ expr, result: text }, ...h].slice(0, 6));
  }, [expr, angle, ans]);

  const press = (k: Key) => {
    if (k.action === 'equals') return equals();
    if (k.action === 'clear') return clear();
    if (k.action === 'back') return back();
    if (k.action === 'inv') return setInv((v) => !v);
    const text = inv && k.addInv ? k.addInv : k.add;
    if (text) add(text);
  };

  // ---- keyboard (when the calculator has focus) -----------------------------------
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    const onButton = (e.target as HTMLElement).tagName === 'BUTTON';
    if (k === 'Escape') {
      e.stopPropagation();
      return setCalcOpen(false);
    }
    // Someone tabbing onto a button and pressing Enter or Space means "press this key".
    if (onButton && (k === 'Enter' || k === ' ')) return;
    const handled = () => {
      e.preventDefault();
      e.stopPropagation(); // so keys like / do not also open the site search
    };
    if (k === 'Enter' || k === '=') {
      handled();
      return equals();
    }
    if (k === 'Backspace') {
      handled();
      return back();
    }
    if (k === 'Delete') {
      handled();
      return clear();
    }
    if (/^[0-9.]$/.test(k) || (k.length === 1 && '()!%^+'.includes(k)) || k in KEY_MAP) {
      handled();
      add(KEY_MAP[k] ?? k);
    } else if (k === 'p' || k === 'P') {
      handled();
      add('π');
    }
  };

  // ---- dragging (iPad and desktop; on phones it is a bottom sheet) ----------------------
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const onHeadDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button') || window.innerWidth < 560 || !panel.current) return;
    const r = panel.current.getBoundingClientRect();
    drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onHeadMove = (e: React.PointerEvent) => {
    if (!drag.current || !panel.current) return;
    const w = panel.current.offsetWidth;
    const h = panel.current.offsetHeight;
    setPos({
      x: Math.max(4, Math.min(window.innerWidth - w - 4, e.clientX - drag.current.dx)),
      y: Math.max(4, Math.min(window.innerHeight - h - 4, e.clientY - drag.current.dy)),
    });
  };
  const onHeadUp = () => {
    drag.current = null;
  };

  // Keep it on screen if the window changes size (for example turning the iPad).
  useEffect(() => {
    if (!pos) return;
    const fit = () => {
      if (!panel.current) return;
      setPos((p) =>
        p ? { x: Math.max(4, Math.min(window.innerWidth - panel.current!.offsetWidth - 4, p.x)), y: Math.max(4, Math.min(window.innerHeight - panel.current!.offsetHeight - 4, p.y)) } : p,
      );
    };
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [pos]);

  // Focus the calculator when it opens so a keyboard works straight away (not on touch screens: no keyboard pops up).
  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true });
  }, [open]);

  if (!open) return null;

  const style = pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined;
  const shown = error ? error : result ?? (expr ? preview : '');

  return (
    <div
      ref={panel}
      className="calc no-print"
      style={style}
      role="dialog"
      aria-label="Calculator"
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <div className="calc-head" onPointerDown={onHeadDown} onPointerMove={onHeadMove} onPointerUp={onHeadUp} onPointerCancel={onHeadUp}>
        <span className="calc-grip" aria-hidden="true" />
        <span className="calc-title">Calculator</span>
        <div className="calc-angle seg" role="group" aria-label="Angle unit">
          {(['deg', 'rad'] as AngleMode[]).map((m) => (
            <button key={m} type="button" className="calc-angle-btn" aria-pressed={angle === m} onClick={() => setAngle(m)}>
              {m === 'deg' ? 'DEG' : 'RAD'}
            </button>
          ))}
        </div>
        <button type="button" className="calc-close" aria-label="Close calculator" onClick={() => setCalcOpen(false)}>
          <CrossIcon size={18} />
        </button>
      </div>

      <div className="calc-screen">
        {history.length > (finished ? 1 : 0) && (
          <ul className="calc-history" aria-label="Recent calculations">
            {history
              .slice(finished ? 1 : 0, finished ? 4 : 3)
              .reverse()
              .map((h, i) => (
                <li key={`${h.expr}-${i}`}>
                  <button type="button" onClick={() => add(h.result)} title="Use this answer">
                    <span>{h.expr}</span> <b>= {h.result}</b>
                  </button>
                </li>
              ))}
          </ul>
        )}
        <div className="calc-expr" aria-label="Sum">
          {expr || ' '}
        </div>
        <div className={`calc-out ${error ? 'is-error' : ''} ${result !== null ? 'is-final' : ''}`} role="status" aria-live="polite">
          {shown ? (result !== null || error ? shown : `= ${shown}`) : '0'}
        </div>
      </div>

      {/* Pressing a key with the mouse keeps the focus on the calculator, so the keyboard keeps working. */}
      <div className="calc-keys" onMouseDown={(e) => e.preventDefault()}>
        {KEYS.map((k) => {
          const label = inv && k.labelInv ? k.labelInv : k.label;
          return (
            <button
              key={k.label}
              type="button"
              className={`calc-key ${k.kind} ${k.action === 'inv' && inv ? 'on' : ''}`}
              aria-label={k.aria ?? label}
              aria-pressed={k.action === 'inv' ? inv : undefined}
              onClick={() => press(k)}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
