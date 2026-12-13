import { useId, useState } from 'react';
import { useInkKeys } from '../lib/ink';
import { WorkPad } from './WorkPad';

// Which pads are open lasts for the session only.
const openPads = new Map<string, boolean>();

/** A button that opens a handwriting pad underneath. With no inkKey the pad is a scratch pad that is not saved. */
export function PadToggle({ id, inkKey, label, openLabel = 'Working area' }: { id: string; inkKey?: string; label: string; openLabel?: string }) {
  const [open, setOpen] = useState(openPads.get(id) ?? false);
  const keys = useInkKeys();
  const hasInk = !!inkKey && keys.has(inkKey);
  const panel = useId();
  const toggle = () => {
    openPads.set(id, !open);
    setOpen(!open);
  };
  return (
    <div className="no-print mt-3">
      <button type="button" className={`btn !min-h-11 ${open ? 'btn-primary' : ''}`} aria-expanded={open} aria-controls={panel} onClick={toggle}>
        ✏️ {open ? 'Close' : hasInk ? `My working (${openLabel.toLowerCase()})` : openLabel}
      </button>
      <div id={panel}>{open && <WorkPad inkKey={inkKey} label={label} />}</div>
    </div>
  );
}
