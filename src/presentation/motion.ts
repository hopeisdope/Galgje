/** Respecteer "Beperk beweging" (iPadOS: Toegankelijkheid → Beweging). */
export function reducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
