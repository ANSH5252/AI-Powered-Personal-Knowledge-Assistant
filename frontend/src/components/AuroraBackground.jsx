/**
 * AuroraBackground
 * A slowly drifting multi-orb gradient aurora — professional, alive, never distracting.
 * Sits absolutely behind all content.
 */
const AuroraBackground = () => (
  <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
    {/* Dot-grid texture */}
    <div className="absolute inset-0 dot-grid opacity-40" />

    {/* Aurora orbs */}
    <div className="aurora-orb aurora-orb-1" />
    <div className="aurora-orb aurora-orb-2" />
    <div className="aurora-orb aurora-orb-3" />

    {/* Radial vignette to keep center bright, edges dark */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 50% 0%, transparent 30%, rgba(8,8,8,0.85) 100%)',
      }}
    />
  </div>
);

export default AuroraBackground;
