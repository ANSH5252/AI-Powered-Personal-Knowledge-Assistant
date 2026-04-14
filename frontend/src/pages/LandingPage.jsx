import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BrainCircuit, Zap, Lock, Layers, Sparkles, ChevronRight } from 'lucide-react';
import MeshBackground from '../components/MeshBackground';

// Cursor-following spotlight overlay
function CursorSpotlight() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e) => {
      el.style.background = `radial-gradient(600px circle at ${e.clientX}px ${e.clientY}px, rgba(124,58,237,0.07), transparent 70%)`;
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return (
    <div ref={ref} className="fixed inset-0 z-[1] pointer-events-none transition-none" />
  );
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] },
});

const FEATURES = [
  {
    icon: Zap,
    label: 'Instant retrieval',
    title: 'Millisecond semantic search',
    desc: 'Pinecone\'s vector engine finds the exact passage matching your intent across thousands of pages — instantly.',
    gradient: 'from-violet-500/20 to-transparent',
    iconBg: 'rgba(124,58,237,0.15)',
    iconColor: '#a78bfa',
    glow: 'rgba(124,58,237,0.2)',
  },
  {
    icon: Layers,
    label: 'Multi-document',
    title: 'Cross-document synthesis',
    desc: 'Upload multiple PDFs. Ask a single question and get an answer synthesized intelligently across all of them.',
    gradient: 'from-blue-500/20 to-transparent',
    iconBg: 'rgba(59,130,246,0.15)',
    iconColor: '#60a5fa',
    glow: 'rgba(59,130,246,0.2)',
  },
  {
    icon: Lock,
    label: 'Private & secure',
    title: 'Per-account data isolation',
    desc: 'Every embedding is cryptographically scoped to your account. Zero leakage between users, guaranteed.',
    gradient: 'from-indigo-500/20 to-transparent',
    iconBg: 'rgba(99,102,241,0.15)',
    iconColor: '#818cf8',
    glow: 'rgba(99,102,241,0.2)',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#07070a] overflow-hidden relative flex flex-col">
      <MeshBackground />
      <CursorSpotlight />

      {/* ── NAV ─────────────────────────────────── */}
      <nav className="relative z-20 flex items-center justify-between max-w-6xl mx-auto w-full px-6 py-5">
        <motion.div {...fadeUp(0)} className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 rounded-xl"
              style={{ background: 'rgba(124,58,237,0.35)', filter: 'blur(12px)' }} />
            <div className="relative w-9 h-9 rounded-xl flex items-center justify-center pulse-glow"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
              <BrainCircuit className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
          </div>
          <span className="text-[17px] font-bold tracking-tight text-white">NeuralVault</span>
        </motion.div>

        <motion.div {...fadeUp(0.05)} className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary text-sm py-2 px-5">Sign in</Link>
          <Link to="/register" className="btn-primary text-sm py-2 px-5">
            Get started free <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </nav>

      {/* ── HERO ─────────────────────────────────── */}
      <main className="relative z-10 flex-1 flex flex-col items-center text-center px-6 pt-16 pb-24">

        {/* Badge */}
        <motion.div {...fadeUp(0.1)} className="mb-7">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase px-5 py-2 rounded-full"
            style={{
              background: 'rgba(124,58,237,0.12)',
              border: '1px solid rgba(139,92,246,0.3)',
              color: '#c4b5fd',
              boxShadow: '0 0 20px rgba(124,58,237,0.12)',
            }}>
            <Sparkles className="w-3.5 h-3.5" />
            Powered by Pinecone · HuggingFace · MongoDB
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          {...fadeUp(0.18)}
          className="text-5xl sm:text-6xl md:text-[5.5rem] font-extrabold leading-[1.06] tracking-[-0.03em] max-w-4xl mb-6"
        >
          <span className="text-hero">Your documents,</span>{' '}
          <br className="hidden sm:block" />
          <span className="text-accent">finally intelligent.</span>
        </motion.h1>

        {/* Sub */}
        <motion.p
          {...fadeUp(0.26)}
          className="text-lg md:text-xl max-w-2xl mb-10 leading-relaxed"
          style={{ color: 'rgba(226,232,240,0.5)' }}
        >
          Upload any PDF. Ask anything. NeuralVault's semantic vector engine retrieves context-aware, precise answers in milliseconds — across all your files at once.
        </motion.p>

        {/* CTAs */}
        <motion.div {...fadeUp(0.34)} className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/register" className="btn-primary text-base px-8 py-4">
            Start for free <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-8 py-4">
            Sign in to your vault
          </Link>
        </motion.div>

        <motion.p {...fadeUp(0.42)} className="mt-6 text-xs"
          style={{ color: 'rgba(255,255,255,0.2)' }}>
          No credit card · Full data isolation · Ready in 30 seconds
        </motion.p>

        {/* ── FEATURE GRID ─────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-5xl mt-24 grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {FEATURES.map(({ icon: Icon, label, title, desc, iconBg, iconColor, glow }) => (
            <div key={title} className="glass-card glass-card-hover rounded-2xl p-7 text-left group relative overflow-hidden">
              {/* Glow behind icon */}
              <div className="absolute top-4 left-4 w-24 h-24 rounded-full pointer-events-none"
                style={{ background: glow, filter: 'blur(30px)', opacity: 0.6 }} />

              {/* Label */}
              <span className="inline-block text-[10px] font-bold tracking-[0.15em] uppercase mb-5 px-2.5 py-1 rounded-md"
                style={{ background: iconBg, color: iconColor, border: `1px solid ${iconColor}30` }}>
                {label}
              </span>

              {/* Icon */}
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 relative"
                style={{ background: iconBg, border: `1px solid ${iconColor}40` }}>
                <Icon className="w-5 h-5" style={{ color: iconColor }} strokeWidth={1.8} />
              </div>

              <h3 className="text-[15px] font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(226,232,240,0.45)' }}>{desc}</p>

              <div className="mt-6 flex items-center gap-1 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ color: iconColor }}>
                Learn more <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </motion.div>

        {/* Bottom glow line */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.7 }}
          className="w-full max-w-5xl mt-20 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.5), rgba(99,102,241,0.5), transparent)' }}
        />

      </main>
    </div>
  );
}
