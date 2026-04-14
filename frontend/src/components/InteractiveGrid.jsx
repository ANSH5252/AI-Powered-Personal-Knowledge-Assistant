import { useEffect, useRef } from 'react';

/**
 * InteractiveGrid
 * Canvas-based dot grid where:
 *  - Dots near the cursor glow violet and grow
 *  - Dots are displaced radially outward (cloth-bump effect)
 *  - Smooth interpolated cursor following (no jitter)
 */

const DOT_SPACING  = 30;     // px between dots
const DOT_RADIUS   = 1.5;    // base dot radius
const INFLUENCE_R  = 160;    // cursor influence radius (px)
const MAX_DISPLACE = 9;      // max cloth displacement (px)
const SMOOTH_FACTOR = 0.10;  // cursor smoothing (lower = more lag = smoother)

// Base dot color
const BASE = { r: 255, g: 255, b: 255, a: 0.07 };
// Glow dot color (near cursor)
const GLOW = { r: 139,  g: 92,  b: 246, a: 0.85 };

function lerp(a, b, t) { return a + (b - a) * t; }

const InteractiveGrid = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });

    // Raw + smoothed mouse coords
    const raw    = { x: -9999, y: -9999 };
    const smooth = { x: -9999, y: -9999 };

    // Resize handler
    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const onMove = (e) => { raw.x = e.clientX; raw.y = e.clientY; };
    const onLeave = () => { raw.x = -9999; raw.y = -9999; };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave, { passive: true });

    let raf;
    const draw = () => {
      // Smooth the cursor
      smooth.x = lerp(smooth.x, raw.x, SMOOTH_FACTOR);
      smooth.y = lerp(smooth.y, raw.y, SMOOTH_FACTOR);

      const { x: mx, y: my } = smooth;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cols = Math.ceil(canvas.width  / DOT_SPACING) + 1;
      const rows = Math.ceil(canvas.height / DOT_SPACING) + 1;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const bx = i * DOT_SPACING;
          const by = j * DOT_SPACING;

          const dist2 = (bx - mx) ** 2 + (by - my) ** 2;
          const dist  = Math.sqrt(dist2);

          // Quadratic falloff [0..1]
          const t = Math.max(0, 1 - dist / INFLUENCE_R);
          const t2 = t * t;

          // Cloth displacement — push dots away from cursor
          let x = bx, y = by;
          if (t2 > 0) {
            const angle = Math.atan2(by - my, bx - mx);
            const d     = t2 * MAX_DISPLACE;
            x = bx + Math.cos(angle) * d;
            y = by + Math.sin(angle) * d;
          }

          // Colour interpolation (white → violet)
          const r = Math.round(lerp(BASE.r, GLOW.r, t2));
          const g = Math.round(lerp(BASE.g, GLOW.g, t2));
          const b = Math.round(lerp(BASE.b, GLOW.b, t2));
          const a = lerp(BASE.a, GLOW.a, t2);

          // Radius grows near cursor
          const radius = DOT_RADIUS + t2 * 2.8;

          // Soft aura glow for dots very close to cursor
          if (t > 0.35) {
            const glowR = radius * 5;
            const grd   = ctx.createRadialGradient(x, y, 0, x, y, glowR);
            grd.addColorStop(0, `rgba(${r},${g},${b},${(a * 0.45).toFixed(3)})`);
            grd.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.beginPath();
            ctx.arc(x, y, glowR, 0, Math.PI * 2);
            ctx.fillStyle = grd;
            ctx.fill();
          }

          // Draw the dot itself
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0 pointer-events-none"
    />
  );
};

export default InteractiveGrid;
