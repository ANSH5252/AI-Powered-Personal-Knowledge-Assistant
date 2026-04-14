/**
 * MeshBackground — rich, visible aurora mesh gradient that slowly drifts.
 * Inspired by Framer, Resend, Raycast landing pages.
 */
const MeshBackground = () => (
  <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
    {/* Dot-grid texture */}
    <div className="absolute inset-0 dot-grid" />

    {/* Three slow-drifting aurora orbs */}
    <div className="mesh-orb mesh-orb-1" />
    <div className="mesh-orb mesh-orb-2" />
    <div className="mesh-orb mesh-orb-3" />

    {/* Bottom vignette so content is readable */}
    <div className="absolute inset-x-0 bottom-0 h-64"
      style={{ background: 'linear-gradient(to top, #07070a, transparent)' }} />

    {/* Subtle top fade */}
    <div className="absolute inset-x-0 top-0 h-32"
      style={{ background: 'linear-gradient(to bottom, #07070a, transparent)' }} />
  </div>
);

export default MeshBackground;
