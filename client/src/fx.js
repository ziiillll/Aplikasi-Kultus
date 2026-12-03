// Efek perayaan (DOM langsung, sengaja di luar React karena hanya hiasan sesaat)
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function confetti(x, y) {
  if (reduceMotion()) return;
  const cols = ['#2F6BDB', '#7FC0FF', '#2CCB9B', '#FFFFFF', '#0F1B3D', '#5B9BFF'];
  for (let i = 0; i < 38; i++) {
    const p = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 130;
    p.className = 'confetti';
    p.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 6]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 70}px;--r:${Math.random() * 720 - 360}deg`;
    document.body.appendChild(p); setTimeout(() => p.remove(), 1200);
  }
}

export const flash = { id: null };
export function sparks(x, y, color) {
  if (reduceMotion()) return;
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('i'), a = (Math.PI * 2 * i) / 8 + Math.random() * .4, d = 26 + Math.random() * 18;
    p.className = 'spark';
    p.style.cssText = `left:${x}px;top:${y}px;--sc:${color};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    document.body.appendChild(p); setTimeout(() => p.remove(), 650);
  }
}
