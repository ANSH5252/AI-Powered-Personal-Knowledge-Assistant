import { useRef, useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform, useInView } from 'framer-motion';
import { ArrowRight, BrainCircuit, Zap, Lock, Layers, Sparkles, ChevronRight, Bot, User, Send, FileText } from 'lucide-react';
import MeshBackground from '../components/MeshBackground';

/* ─── Cursor Spotlight ─────────────────────────────── */
function CursorSpotlight() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e) => {
      el.style.background = `radial-gradient(600px circle at ${e.clientX}px ${e.clientY}px, rgba(124,58,237,0.08), transparent 70%)`;
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return <div ref={ref} className="fixed inset-0 z-[1] pointer-events-none" />;
}

/* ─── Magnetic Button ──────────────────────────────── */
function MagneticButton({ children, className, style, as: Tag = 'button', ...props }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 20 });
  const sy = useSpring(y, { stiffness: 200, damping: 20 });

  const handleMouse = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    x.set((e.clientX - cx) * 0.3);
    y.set((e.clientY - cy) * 0.3);
  };
  const reset = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy, display: 'inline-flex' }}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
    >
      <Tag className={className} style={style} {...props}>
        {children}
      </Tag>
    </motion.div>
  );
}

/* ─── Animated Counter ─────────────────────────────── */
function Counter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1400;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
      else setCount(target);
    };
    requestAnimationFrame(step);
  }, [inView, target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

/* ─── Infinite Marquee ─────────────────────────────── */
const MARQUEE_ITEMS = [
  'Pinecone Vector DB', 'HuggingFace Embeddings', 'MongoDB Atlas',
  'React + Vite', 'Node.js Express', 'JWT Auth', 'RAG Pipeline',
  'Semantic Search', 'PDF Parsing', 'Multi-User Isolation',
];

function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="relative w-full overflow-hidden py-5"
      style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      {/* Fade masks */}
      <div className="absolute inset-y-0 left-0 w-24 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to right, #07070a, transparent)' }} />
      <div className="absolute inset-y-0 right-0 w-24 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to left, #07070a, transparent)' }} />

      <motion.div
        className="flex gap-12 w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 28, ease: 'linear', repeat: Infinity }}
      >
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-3 whitespace-nowrap">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'rgba(139,92,246,0.6)' }} />
            <span className="text-sm font-medium" style={{ color: 'rgba(226,232,240,0.3)' }}>{item}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* ─── Floating Product Mockup ───────────────────────── */
const DEMO_MESSAGES = [
  { role: 'user',   text: 'What are the key findings from chapter 3?' },
  { role: 'ai',     text: 'Chapter 3 highlights three primary findings: first, neural embeddings outperform...' },
  { role: 'user',   text: 'Summarize the methodology section.' },
];

function ProductMockup() {
  const [visible, setVisible] = useState(0);
  const [typing, setTyping]   = useState(false);

  useEffect(() => {
    const show = (idx) => {
      if (idx >= DEMO_MESSAGES.length) return;
      if (DEMO_MESSAGES[idx].role === 'ai') {
        setTyping(true);
        setTimeout(() => {
          setTyping(false);
          setVisible(idx + 1);
          setTimeout(() => show(idx + 1), 1200);
        }, 1400);
      } else {
        setVisible(idx + 1);
        setTimeout(() => show(idx + 1), 900);
      }
    };
    const t = setTimeout(() => show(0), 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative w-full max-w-sm select-none">
      {/* Glow behind the mockup */}
      <div className="absolute inset-0 rounded-3xl pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 80%, rgba(124,58,237,0.25), transparent 70%)', filter: 'blur(30px)', transform: 'scale(1.1)' }} />

      {/* Browser chrome */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6, ease: 'easeInOut', repeat: Infinity }}
        className="relative rounded-2xl overflow-hidden"
        style={{ background: 'rgba(15,12,26,0.85)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)', boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05) inset' }}
      >
        {/* Chrome bar */}
        <div className="h-10 flex items-center gap-2 px-4" style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#ff5f57' }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#ffbd2e' }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#28c840' }} />
          <div className="flex-1 mx-3 h-5 rounded-md flex items-center px-3" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.2)' }}>neuralvault.app/dashboard</span>
          </div>
        </div>

        {/* Chat area */}
        <div className="flex h-64">
          {/* Mini sidebar */}
          <div className="w-28 flex flex-col p-3 gap-2" style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-4 h-4 rounded" style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }} />
              <span className="text-[9px] font-bold text-white">NeuralVault</span>
            </div>
            {['report.pdf', 'thesis.pdf', 'notes.pdf'].map((f) => (
              <div key={f} className="flex items-center gap-1.5 px-1.5 py-1 rounded" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <FileText className="w-2.5 h-2.5" style={{ color: '#a78bfa' }} />
                <span className="text-[8px] truncate" style={{ color: 'rgba(255,255,255,0.4)' }}>{f}</span>
              </div>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 flex flex-col p-3 gap-2 overflow-hidden">
            {DEMO_MESSAGES.slice(0, visible).map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] px-2.5 py-1.5 rounded-xl text-[9px] leading-relaxed ${
                  msg.role === 'user'
                    ? 'text-white'
                    : ''
                }`}
                  style={msg.role === 'user'
                    ? { background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }
                    : { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(226,232,240,0.7)' }
                  }>
                  {msg.text}
                </div>
              </motion.div>
            ))}

            {typing && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                <div className="px-3 py-2 rounded-xl flex gap-1" style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  {[0,1,2].map(d => (
                    <div key={d} className="w-1 h-1 rounded-full" style={{ background: 'rgba(167,139,250,0.7)', animation: `bounce 1s ease-in-out ${d * 160}ms infinite` }} />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Input bar */}
            <div className="mt-auto flex items-center gap-1.5 px-2 py-1.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <span className="flex-1 text-[8px]" style={{ color: 'rgba(255,255,255,0.25)' }}>Ask anything…</span>
              <div className="w-4 h-4 rounded flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
                <Send className="w-2 h-2 text-white" />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ─── Feature Cards ────────────────────────────────── */
const FEATURES = [
  { icon: Zap,    label: 'Instant retrieval',  title: 'Millisecond semantic search', desc: "Pinecone's vector engine finds the exact passage matching your intent across thousands of pages — instantly.", iconBg: 'rgba(124,58,237,0.15)', iconColor: '#a78bfa', glow: 'rgba(124,58,237,0.2)' },
  { icon: Layers, label: 'Multi-document',     title: 'Cross-document synthesis',    desc: 'Upload multiple PDFs. Ask a single question and get an answer synthesized intelligently across all of them.',  iconBg: 'rgba(59,130,246,0.15)',  iconColor: '#60a5fa', glow: 'rgba(59,130,246,0.2)' },
  { icon: Lock,   label: 'Private & secure',   title: 'Per-account data isolation',  desc: 'Every embedding is cryptographically scoped to your account. Zero leakage between users, guaranteed.',         iconBg: 'rgba(99,102,241,0.15)',  iconColor: '#818cf8', glow: 'rgba(99,102,241,0.2)' },
];

const STATS = [
  { value: 10,   suffix: 'ms', label: 'Avg. retrieval time' },
  { value: 100,  suffix: '+',  label: 'Pages per second' },
  { value: 99,   suffix: '%',  label: 'Data isolation' },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] },
});

/* ─── MAIN PAGE ────────────────────────────────────── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#07070a] overflow-hidden relative flex flex-col">
      <MeshBackground />
      <CursorSpotlight />

      {/* ── NAV ── */}
      <nav className="relative z-20 flex items-center justify-between max-w-6xl mx-auto w-full px-6 py-5">
        <motion.div {...fadeUp(0)} className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 rounded-xl" style={{ background: 'rgba(124,58,237,0.4)', filter: 'blur(12px)' }} />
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

      {/* ── HERO — 2-column ── */}
      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-6 pt-10 pb-8">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-8">

          {/* Left: text */}
          <div className="flex-1 text-left max-w-xl">
            {/* Shimmer badge */}
            <motion.div {...fadeUp(0.08)} className="mb-7">
              <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase px-5 py-2 rounded-full overflow-hidden relative"
                style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(139,92,246,0.3)', color: '#c4b5fd' }}>
                {/* shimmer sweep */}
                <motion.span
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.15) 50%, transparent 60%)' }}
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
                />
                <Sparkles className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Powered by Pinecone · HuggingFace · MongoDB</span>
              </span>
            </motion.div>

            <motion.h1
              {...fadeUp(0.16)}
              className="text-5xl md:text-[3.8rem] font-extrabold leading-[1.07] tracking-[-0.03em] mb-6"
            >
              <span className="text-hero">Your documents,</span>{' '}
              <br />
              <span className="text-accent">finally intelligent.</span>
            </motion.h1>

            <motion.p {...fadeUp(0.24)} className="text-lg mb-8 leading-relaxed" style={{ color: 'rgba(226,232,240,0.5)' }}>
              Upload any PDF. Ask anything. NeuralVault's semantic vector engine retrieves context-aware answers in milliseconds — across all your files at once.
            </motion.p>

            {/* CTAs with Magnetic effect */}
            <motion.div {...fadeUp(0.32)} className="flex flex-wrap items-center gap-4 mb-10">
              <MagneticButton as={Link} to="/register" className="btn-primary text-base px-8 py-4">
                Start for free <ArrowRight className="w-5 h-5" />
              </MagneticButton>
              <MagneticButton as={Link} to="/login" className="btn-secondary text-base px-8 py-4">
                Sign in to your vault
              </MagneticButton>
            </motion.div>

            {/* Stats */}
            <motion.div {...fadeUp(0.4)} className="flex items-center gap-8">
              {STATS.map(({ value, suffix, label }) => (
                <div key={label} className="flex flex-col">
                  <span className="text-2xl font-black text-white tracking-tight">
                    <Counter target={value} suffix={suffix} />
                  </span>
                  <span className="text-[11px] font-medium mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
                    {label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: animated product mockup */}
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex justify-center"
          >
            <ProductMockup />
          </motion.div>
        </div>
      </main>

      {/* ── MARQUEE ── */}
      <div className="relative z-10">
        <Marquee />
      </div>

      {/* ── FEATURE BENTO ── */}
      <section className="relative z-10 max-w-6xl mx-auto w-full px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-3">
            Built for serious knowledge work
          </h2>
          <p className="text-base max-w-xl mx-auto" style={{ color: 'rgba(226,232,240,0.4)' }}>
            Every component is designed to be fast, private, and accurate.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, label, title, desc, iconBg, iconColor, glow }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="glass-card glass-card-hover rounded-2xl p-7 text-left group relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-32 h-32 rounded-full pointer-events-none"
                style={{ background: glow, filter: 'blur(40px)', opacity: 0.5, transform: 'translate(-30%, -30%)' }} />
              <span className="inline-block text-[10px] font-bold tracking-[0.15em] uppercase mb-5 px-2.5 py-1 rounded-md"
                style={{ background: iconBg, color: iconColor, border: `1px solid ${iconColor}40` }}>
                {label}
              </span>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                style={{ background: iconBg, border: `1px solid ${iconColor}40` }}>
                <Icon className="w-5 h-5" style={{ color: iconColor }} strokeWidth={1.8} />
              </div>
              <h3 className="text-[15px] font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(226,232,240,0.45)' }}>{desc}</p>
              <div className="mt-6 flex items-center gap-1 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ color: iconColor }}>
                Learn more <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 inset-x-0 h-32 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to top, #07070a, transparent)' }} />
    </div>
  );
}
