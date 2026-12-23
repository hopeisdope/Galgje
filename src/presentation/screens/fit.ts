/** Ontwerpmaten: iPad mini. Andere schermen schalen mee via `--s`. */
const LONG = 1133;
const SHORT = 744;

/** Hoogte van de heuvels (px vanaf de bovenkant van het venster) en de plek van de wolk. */
export function setHorizon(px: number, cloud = '38%'): void {
  document.documentElement.style.setProperty('--cloud', cloud);
  document.documentElement.style.setProperty('--horizon', `${Math.round(px)}px`);
}

/** Laat een scherm meeschalen met het venster. Geeft de opruimfunctie terug. */
export function fitScreen(root: HTMLElement, horizon: number): () => void {
  const fit = () => {
    const w = root.clientWidth || window.innerWidth;
    const h = root.clientHeight || window.innerHeight;
    const portrait = h > w;
    const s = Math.min(1.25, portrait ? Math.min(w / SHORT, h / LONG) : Math.min(w / LONG, h / SHORT));
    root.style.setProperty('--s', s.toFixed(3));
    root.style.setProperty('--btn', `${Math.min(w, h) >= 600 ? 88 : 56}px`);
    root.classList.toggle('portrait', portrait);
    setHorizon(window.innerHeight * horizon, '65%');
  };
  // Eerst in de pagina, dan meten.
  const observer = new ResizeObserver(fit);
  observer.observe(root);
  fit();
  return () => observer.disconnect();
}
