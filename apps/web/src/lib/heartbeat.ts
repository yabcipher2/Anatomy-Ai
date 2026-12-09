/**
 * Realistic two-phase heartbeat curve (S1 / S2) normalised to 0..1.
 * Used by the 3D hero heart so contraction timing feels natural.
 */
export const heartbeatPulse = (elapsed: number, bpm = 72): number => {
  const period = 60 / Math.max(40, Math.min(180, bpm));
  const phase = (elapsed % period) / period;

  // Ventricular contraction (systole) — short, strong.
  const systole = phase < 0.16 ? Math.sin((phase / 0.16) * Math.PI) : 0;
  // Valve closure thump shortly after — subtle.
  const closure = phase > 0.3 && phase < 0.4 ? Math.sin(((phase - 0.3) / 0.1) * Math.PI) * 0.42 : 0;

  return Math.max(systole, closure);
};
