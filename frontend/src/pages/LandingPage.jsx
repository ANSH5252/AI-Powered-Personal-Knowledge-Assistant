import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BrainCircuit, Zap, Lock, BarChart3, ChevronRight } from 'lucide-react';
import AuroraBackground from '../components/AuroraBackground';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] },
});

const FEATURES = [
  {
    icon: Zap,
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    title: 'Instant Semantic Search',
    desc: 'Pinecone vector search returns context-aware answers from gigabytes of documents in milliseconds.',
  },
  {
    icon: Lock,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    title: 'Per-User Data Isolation',
    desc: 'Every document and embedding is strictly scoped to your account via JWT authentication.',
  },
  {
    icon: BarChart3,
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/20',
    title: 'Multi-Document RAG',
    desc: 'Upload multiple PDFs. The AI synthesizes across all of them to give holistic, accurate answers.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col relative overflow-hidden">
      <AuroraBackground />

      {/* ── NAV ── */}
      <nav className="relative z-10 flex items-center justify-between max-w-6xl mx-auto w-full px-6 py-5">
        <motion.div {...fadeUp(0)} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.5)]">
            <BrainCircuit className="w-4 h-4 text-white" strokeWidth={2} />
          </div>
          <span className="text-base font-bold tracking-tight text-white">NeuralVault</span>
        </motion.div>

        <motion.div {...fadeUp(0.05)} className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost text-sm px-5 py-2.5">Sign in</Link>
          <Link to="/register" className="btn-primary text-sm px-5 py-2.5">
            Get started <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </nav>

      {/* ── HERO ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 pt-10 pb-20">

        {/* Badge */}
        <motion.div {...fadeUp(0.1)} className="mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider text-violet-300 uppercase"
            style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            AI-powered knowledge retrieval
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          {...fadeUp(0.2)}
          className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.07] max-w-4xl mb-6"
        >
          Talk to your documents.{' '}
          <span className="text-gradient-purple">Instantly.</span>
        </motion.h1>

        {/* Sub */}
        <motion.p
          {...fadeUp(0.3)}
          className="text-lg md:text-xl text-white/40 max-w-2xl mb-10 leading-relaxed font-normal"
        >
          NeuralVault transforms your PDFs into a searchable neural knowledge base. Ask any question. Get precise, context-aware answers in seconds.
        </motion.p>

        {/* CTAs */}
        <motion.div {...fadeUp(0.4)} className="flex items-center gap-4">
          <Link to="/register" className="btn-primary px-8 py-3.5 text-base">
            Start for free <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/login" className="btn-ghost px-8 py-3.5 text-base">
            Sign in
          </Link>
        </motion.div>

        {/* Social proof */}
        <motion.p {...fadeUp(0.5)} className="mt-8 text-xs text-white/20 tracking-wide">
          No credit card required · Full data isolation · Powered by Pinecone & HuggingFace
        </motion.p>

        {/* ── FEATURE CARDS (Bento) ── */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-5xl mt-24 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {FEATURES.map(({ icon: Icon, color, bg, border, title, desc }) => (
            <div
              key={title}
              className="glass glass-inset rounded-2xl p-6 text-left group hover:border-white/10 transition-colors duration-300"
            >
              <div className={`w-10 h-10 rounded-xl ${bg} border ${border} flex items-center justify-center mb-4`}>
                <Icon className={`w-5 h-5 ${color}`} strokeWidth={1.5} />
              </div>
              <h3 className="text-sm font-semibold text-white mb-2">{title}</h3>
              <p className="text-xs text-white/40 leading-relaxed">{desc}</p>
              <div className={`mt-5 flex items-center gap-1 text-xs font-medium ${color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                Learn more <ChevronRight className="w-3 h-3" />
              </div>
            </div>
          ))}
        </motion.div>
      </main>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#080808] to-transparent pointer-events-none z-10" />
    </div>
  );
}
