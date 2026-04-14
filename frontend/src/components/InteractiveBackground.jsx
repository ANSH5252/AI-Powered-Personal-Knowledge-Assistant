import React, { useRef, useEffect } from 'react';

/**
 * Premium Liquid Magnetic Flow Field Background
 * Creates an ultra-smooth, slow-moving fluid particle simulation.
 * The particles gracefully react to the cursor, creating a "magnetic fluid" effect.
 * Perfect for a high-end, million-dollar SaaS aesthetic.
 */
export default function InteractiveBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });

    // State
    let w, h;
    let particles = [];
    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };
    let lastMouse = { x: -9999, y: -9999 };
    
    // Config
    const PARTICLE_COUNT = 300; 
    const BASE_SPEED = 0.2;
    const MOUSE_REPEL_RADIUS = 250;
    const MOUSE_FORCE = 0.05;
    const RETURN_SPEED = 0.02;     // How fast they return to normal
    const CONNECTION_RADIUS = 100; // Line drawing distance

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          baseX: Math.random() * w,
          baseY: Math.random() * h,
          vx: (Math.random() - 0.5) * BASE_SPEED,
          vy: (Math.random() - 0.5) * BASE_SPEED,
          size: Math.random() * 1.5 + 0.5,
          colorOffset: Math.random() * 60 // slight variation in purple/blue
        });
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    
    const onMouseMove = (e) => {
      lastMouse.x = mouse.x;
      lastMouse.y = mouse.y;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.vx = mouse.x - lastMouse.x;
      mouse.vy = mouse.y - lastMouse.y;
    };
    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave, { passive: true });

    resize();

    let raf;
    const render = () => {
      // Premium dark background (pitch black with slight tint)
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, w, h);

      // Draw subtle glowing gradient behind cursor
      if (mouse.x > 0 && mouse.y > 0) {
        const glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 600);
        glow.addColorStop(0, 'rgba(124, 58, 237, 0.04)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
      }

      // Update & draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Normal drifting motion
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges gracefully
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        // Interaction with mouse
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MOUSE_REPEL_RADIUS) {
          // Repel forcefully but smoothly
          const force = (MOUSE_REPEL_RADIUS - dist) / MOUSE_REPEL_RADIUS;
          p.x += (dx / dist) * force * MOUSE_FORCE * 150;
          p.y += (dy / dist) * force * MOUSE_FORCE * 150;
        }

        // Draw node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(167, 139, 250, ${0.3 + (Math.random() * 0.1)})`; // Soft violet
        ctx.fill();

        // Connect nearby nodes to create the fluid web
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx2 = p.x - p2.x;
          const dy2 = p.y - p2.y;
          const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

          if (dist2 < CONNECTION_RADIUS) {
            const opacity = 1 - (dist2 / CONNECTION_RADIUS);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            // Rich structural gradient colors
            ctx.strokeStyle = `rgba(124, 58, 237, ${opacity * 0.15})`;
            ctx.stroke();
          }
        }
      }

      raf = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none w-full h-full bg-[#050508] overflow-hidden">
      {/* Canvas Layer */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" />
      
      {/* Super premium top & bottom vignettes so content is always perfectly readable */}
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#050508] to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#050508] to-transparent pointer-events-none" />
    </div>
  );
}
