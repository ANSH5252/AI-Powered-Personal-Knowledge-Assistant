/**
 * Logo — the single unified brand mark used across every page.
 * Variants:
 *   size="sm"  → 28px icon, text-sm text (sidebar, nav)
 *   size="md"  → 36px icon, text-base text (default)
 *   size="lg"  → 48px icon, text-xl text  (auth page hero)
 */

const SIZE_MAP = {
  sm: { box: 28, text: '13px', gap: 8, font: '700', fontSize: '14px' },
  md: { box: 36, text: '14px', gap: 10, font: '700', fontSize: '15px' },
  lg: { box: 48, text: '18px', gap: 12, font: '800', fontSize: '18px' },
};

export default function Logo({ size = 'md', showText = true }) {
  const s = SIZE_MAP[size];
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: s.gap, textDecoration: 'none' }}>
      {/* Icon mark */}
      <div style={{
        width: s.box,
        height: s.box,
        borderRadius: Math.round(s.box * 0.28),
        background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 0 20px rgba(124,58,237,0.45), 0 0 0 1px rgba(255,255,255,0.1) inset',
      }}>
        <svg
          width={Math.round(s.box * 0.52)}
          height={Math.round(s.box * 0.52)}
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Stylised "N" + circuit node */}
          <path d="M4 15V5l5 6V5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M11 5v10l5-6v6" stroke="rgba(255,255,255,0.7)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="10" cy="10" r="1.5" fill="rgba(255,255,255,0.9)"/>
        </svg>
      </div>

      {showText && (
        <span style={{
          fontSize: s.fontSize,
          fontWeight: s.font,
          color: '#ffffff',
          letterSpacing: '-0.02em',
          lineHeight: 1,
          fontFamily: "'Inter', sans-serif",
        }}>
          NeuralVault
        </span>
      )}
    </div>
  );
}
