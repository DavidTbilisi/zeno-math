// The board's ? (#875): what the keys do, and the tour again.
import { useState } from "react";
import { useI18n } from "../i18n";

export function BoardHelp({ onTour }: { onTour: () => void }) {
  const { t } = useI18n();
  const w = t.help.board;
  const [open, setOpen] = useState(false);
  // The board bar scrolls sideways and so clips anything below it: the box is fixed under the button instead.
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    // On a phone the bar wraps and ? can sit at the left edge: keep the whole box on screen.
    const width = Math.min(320, window.innerWidth - 32); // .board-help's CSS width
    setPos({ top: r.bottom + 6, right: Math.min(Math.max(8, window.innerWidth - r.right), window.innerWidth - width - 8) });
    setOpen(!open);
  };
  return (
    <div className="board-help-wrap">
      <button type="button" className="help-button" aria-label={w.title} title={w.title} aria-expanded={open} onClick={toggle}>?</button>
      {open && (
        <div className="board-help" role="dialog" aria-label={w.title} style={pos} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
          <strong>{w.title}</strong>
          <dl>
            {w.keys.map(([key, what]) => (
              <div key={key}><dt><kbd>{key}</kbd></dt><dd>{what}</dd></div>
            ))}
          </dl>
          <button type="button" className="btn primary" onClick={() => (setOpen(false), onTour())}>{w.tour}</button>
        </div>
      )}
    </div>
  );
}
