import { useEffect, useRef } from 'react';

/**
 * InteractiveGrid v3
 * ─────────────────
 * Cursor effect: dots near cursor illuminate violet with a soft spotlight radius.
 * NO displacement — clean, professional, Vercel-style dot reveal.
 * Runs at native 60fps via requestAnimationFrame.
 */

const SPACING   = 30;    // px between dots
const BASE_R    = 1.4;   // base dot radius
const REVEAL_R  = 200;   // cursor influence radius (px)
const SMOOTH    = 0.09;  // cursor lag (lower = more trailing = smoother)

// Base dot: very dim white
const B = { r: 255, g: 255, b: 255, a: 0.055 };
// Lit dot: vivid violet
const L = { r: 167, g: 139, b: 250, a: 0.90 };

const lerp = (a, b, t) => a + (b - a) * t;

export default function InteractiveGrid() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });

    const raw    = { x: -9999, y: -9999 };
    const smooth = { x: -9999, y: -9999 };

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const onMove  = (e) => { raw.x = e.clientX; raw.y = e.clientY; };
    const onLeave = ()  => { raw.x = -9999; raw.y = -9999; };

    window.addEventListener('resize',     resize,  { passive: true });
    window.addEventListener('mousemove',  onMove,  { passive: true });
    window.addEventListener('mouseleave', onLeave, { passive: true });

    let raf;

    const draw = () => {
      // Ease the cursor toward raw position
      smooth.x = lerp(smooth.x, raw.x, SMOOTH);
      smooth.y = lerp(smooth.y, raw.y, SMOOTH);
      const { x: mx, y: my } = smooth;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cols = Math.ceil(canvas.width  / SPACING) + 1;
      const rows = Math.ceil(canvas.height / SPACING) + 1;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * SPACING;
          const y = j * SPACING;

          const dist = Math.sqrt((x - mx) ** 2 + (y - my) ** 2);

          // Smooth falloff — 1 at cursor center, 0 at REVEAL_R
          const t  = Math.max(0, 1 - dist / REVEAL_R);
          const t2 = t * t * t; // cubic for a sharper, more focused spotlight

          const r  = Math.round(lerp(B.r, L.r, t2));
          const g  = Math.round(lerp(B.g, L.g, t2));
          const b  = Math.round(lerp(B.b, L.b, t2));
          const a  = lerp(B.a, L.a, t2);
          const rd = BASE_R + t2 * 2.2;

          ctx.beginPath();
          ctx.arc(x, y, rd, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize',     resize);
      window.removeEventListener('mousemove',  onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
