import InteractiveGrid from './InteractiveGrid';

/**
 * MeshBackground
 * Combines:
 *  1. Three slowly drifting aurora orbs (CSS keyframes)
 *  2. InteractiveGrid — canvas dots that respond to cursor movement
 */
const MeshBackground = () => (
  <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
    {/* Aurora orbs — slow drift, always alive */}
    <div className="mesh-orb mesh-orb-1" />
    <div className="mesh-orb mesh-orb-2" />
    <div className="mesh-orb mesh-orb-3" />

    {/* Interactive canvas dot grid — cursor-reactive cloth effect */}
    <InteractiveGrid />

    {/* Bottom fade so content sits cleanly */}
    <div className="absolute inset-x-0 bottom-0 h-48 pointer-events-none"
      style={{ background: 'linear-gradient(to top, #07070a, transparent)' }} />

    {/* Top fade */}
    <div className="absolute inset-x-0 top-0 h-24 pointer-events-none"
      style={{ background: 'linear-gradient(to bottom, #07070a 0%, transparent 100%)' }} />
  </div>
);

export default MeshBackground;
