// A live piece shown on the whole screen: the browser's own fullscreen on the piece's box, and the screen's size while
// it lasts, so the piece is scaled to the screen instead of to its element.
import { useEffect, useState, type RefObject } from "react";

export function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState<[number, number] | null>(null);
  useEffect(() => {
    const sync = () => setSize(document.fullscreenElement === ref.current ? [window.innerWidth, window.innerHeight] : null);
    document.addEventListener("fullscreenchange", sync);
    window.addEventListener("resize", sync);
    return () => (document.removeEventListener("fullscreenchange", sync), window.removeEventListener("resize", sync));
  }, [ref]);
  const toggle = () => {
    // Some browsers (iPhone Safari) have no fullscreen for elements; the button then does nothing rather than throw.
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void ref.current?.requestFullscreen?.().catch(() => {});
  };
  return { size, toggle };
}
