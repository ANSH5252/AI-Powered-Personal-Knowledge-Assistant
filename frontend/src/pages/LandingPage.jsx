import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useInView } from 'framer-motion';
import { ArrowRight, Zap, Lock, Layers, Sparkles, ChevronRight, Send, FileText, Check } from 'lucide-react';
import MeshBackground from '../components/MeshBackground';
import Logo from '../components/Logo';

/* ─── Cursor Spotlight ── */
function CursorSpotlight() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e) => {
      el.style.background = `radial-gradient(700px circle at ${e.clientX}px ${e.clientY}px, rgba(124,58,237,0.06), transparent 70%)`;
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return <div ref={ref} className="fixed inset-0 z-[1] pointer-events-none" />;
}

/* ─── Magnetic Button ── */
function MagneticButton({ children, className, style, as: Tag = 'button', ...props }) {
  const ref   = useRef(null);
  const x     = useMotionValue(0);
  const y     = useMotionValue(0);
  const sx    = useSpring(x, { stiffness: 180, damping: 18 });
  const sy    = useSpring(y, { stiffness: 180, damping: 18 });

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width  / 2)) * 0.28);
    y.set((e.clientY - (r.top  + r.height / 2)) * 0.28);
  };
  const reset = () => { x.set(0); y.set(0); };

  return (
    <motion.div ref={ref} style={{ x: sx, y: sy, display: 'inline-flex' }}
      onMouseMove={onMove} onMouseLeave={reset}>
      <Tag className={className} style={style} {...props}>{children}</Tag>
    </motion.div>
  );
}

/* ─── Animated Counter ── */
function Counter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start;
    const step = (ts) => {
      if (!start) start = ts;
      const p    = Math.min((ts - start) / 1600, 1);
      const ease = 1 - Math.pow(2, -10 * p);
      setCount(Math.floor(ease * target));
      if (p < 1) requestAnimationFrame(step);
      else setCount(target);
    };
    requestAnimationFrame(step);
  }, [inView, target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

/* ─── Infinite Marquee ── */
const MARQUEE_ITEMS = [
  'Pinecone Vector DB', 'HuggingFace Embeddings', 'MongoDB Atlas',
  'React + Vite', 'Node.js Express', 'JWT Auth',
  'RAG Pipeline', 'Semantic Search', 'Multi-User Isolation', 'PDF Parsing',
];

function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="relative w-full overflow-hidden py-5"
      style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="absolute inset-y-0 left-0 w-32 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to right, #07070a, transparent)' }} />
      <div className="absolute inset-y-0 right-0 w-32 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to left, #07070a, transparent)' }} />

      <motion.div className="flex gap-10 w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 30, ease: 'linear', repeat: Infinity }}>
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-3 whitespace-nowrap">
            <div className="w-1 h-1 rounded-full" style={{ background: 'rgba(139,92,246,0.5)' }} />
            <span className="text-[13px] font-medium" style={{ color: 'rgba(226,232,240,0.25)' }}>{item}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* ─── Floating Product Mockup ── */
const DEMO_MESSAGES = [
  { role: 'user', text: 'What are the key findings from chapter 3?' },
  { role: 'ai',   text: 'Chapter 3 highlights three findings: neural embeddings outperform keyword search by 40%, semantic ranking improves recall to 94.3%, and latency remains under 12ms...' },
  { role: 'user', text: 'Compare the methodologies across all uploaded documents.' },
];

function ProductMockup() {
  const [visible, setVisible] = useState(0);
  const [typing,  setTyping]  = useState(false);

  useEffect(() => {
    const show = (idx) => {
      if (idx >= DEMO_MESSAGES.length) return;
      if (DEMO_MESSAGES[idx].role === 'ai') {
        setTyping(true);
        setTimeout(() => { setTyping(false); setVisible(idx + 1); setTimeout(() => show(idx + 1), 1400); }, 1600);
      } else {
        setVisible(idx + 1);
        setTimeout(() => show(idx + 1), 1000);
      }
    };
    const t = setTimeout(() => show(0), 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative w-full max-w-[360px]">
      {/* Behind-glow */}
      <div className="absolute -inset-8 pointer-events-none rounded-3xl"
        style={{ background: 'radial-gradient(ellipse at 50% 70%, rgba(124,58,237,0.22), transparent 70%)' }} />

      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 7, ease: 'easeInOut', repeat: Infinity }}
        className="relative rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(13,10,22,0.9)',
          border: '1px solid rgba(255,255,255,0.09)',
          backdropFilter: 'blur(24px)',
          boxShadow: '0 40px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04) inset',
        }}>
        {/* Chrome bar */}
        <div className="h-9 flex items-center gap-2 px-4"
          style={{ background: 'rgba(255,255,255,0.025)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          {['#ff5f57','#ffbd2e','#28c840'].map((c) => (
            <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
          ))}
          <div className="flex-1 mx-3 h-5 rounded flex items-center px-3"
            style={{ background: 'rgba(255,255,255,0.04)' }}>
            <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.18)' }}>app.neuralvault.ai/dashboard</span>
          </div>
        </div>

        <div className="flex" style={{ height: 260 }}>
          {/* Sidebar */}
          <div className="w-28 flex flex-col p-3 gap-2 flex-shrink-0"
            style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-1.5 mb-2 pb-2"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="w-4 h-4 rounded-md"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }} />
              <span className="font-bold text-white" style={{ fontSize: 9 }}>NeuralVault</span>
            </div>
            {['research.pdf', 'thesis.pdf', 'notes.pdf'].map((f, i) => (
              <div key={f} className="flex items-center gap-1.5 px-1.5 py-1 rounded-md"
                style={{ background: i === 0 ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)', border: i === 0 ? '1px solid rgba(124,58,237,0.3)' : '1px solid transparent' }}>
                <FileText className="w-2.5 h-2.5 flex-shrink-0" style={{ color: i === 0 ? '#a78bfa' : 'rgba(255,255,255,0.25)' }} />
                <span className="truncate" style={{ fontSize: 8, color: i === 0 ? '#c4b5fd' : 'rgba(255,255,255,0.3)' }}>{f}</span>
              </div>
            ))}
          </div>

          {/* Chat */}
          <div className="flex-1 flex flex-col p-3 gap-2 overflow-hidden">
            {DEMO_MESSAGES.slice(0, visible).map((msg, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-[85%] px-2.5 py-1.5 rounded-xl leading-relaxed"
                  style={{
                    fontSize: 9,
                    ...(msg.role === 'user'
                      ? { background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff' }
                      : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(226,232,240,0.75)' }
                    )
                  }}>
                  {msg.text}
                </div>
              </motion.div>
            ))}

            {typing && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex">
                <div className="px-3 py-2 rounded-xl flex gap-1"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  {[0, 160, 320].map((d) => (
                    <div key={d} className="w-1 h-1 rounded-full bounce"
                      style={{ background: 'rgba(167,139,250,0.7)', animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Input */}
            <div className="mt-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <span className="flex-1" style={{ fontSize: 8, color: 'rgba(255,255,255,0.2)' }}>Ask anything about your documents…</span>
              <div className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
                <Send style={{ width: 7, height: 7, color: '#fff' }} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ─── Trusted / proof strip ── */
const PROOF = [
  'Full data isolation per user',
  'No vendor lock-in',
  'Open source stack',
];

/* ─── Feature tiles ── */
const FEATURES = [
  { icon: Zap,    label: 'Instant retrieval',  title: 'Millisecond semantic search', desc: "Pinecone's vector engine runs cosine similarity across millions of embeddings in under 15ms.", color: '#a78bfa', bg: 'rgba(124,58,237,0.1)', border: 'rgba(124,58,237,0.25)' },
  { icon: Layers, label: 'Multi-document',     title: 'Cross-document synthesis',    desc: 'Upload multiple PDFs. One question. Answers synthesized intelligently across every file at once.',      color: '#60a5fa', bg: 'rgba(59,130,246,0.1)',  border: 'rgba(59,130,246,0.25)' },
  { icon: Lock,   label: 'Secure by design',   title: 'Per-account isolation',       desc: "JWT-scoped embeddings guarantee your data never bleeds into any other user\u2019s context. Ever.",          color: '#34d399', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.25)' },
];

const STATS = [
  { value: 12, suffix: 'ms', label: 'Avg. retrieval time' },
  { value: 100, suffix: '+', label: 'Pages per second'    },
  { value: 99,  suffix: '%', label: 'Uptime guarantee'    },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] },
});

/* ─── PAGE ── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#07070a] overflow-hidden relative flex flex-col">
      <MeshBackground />
      <CursorSpotlight />

      {/* NAV */}
      <nav className="relative z-20 max-w-6xl mx-auto w-full px-6 py-5 flex items-center justify-between">
        <motion.div {...fadeUp(0)}>
          <Link to="/"><Logo size="md" /></Link>
        </motion.div>
        <motion.div {...fadeUp(0.05)} className="flex items-center gap-3">
          <Link to="/login"    className="btn-secondary text-sm py-2 px-5">Sign in</Link>
          <Link to="/register" className="btn-primary  text-sm py-2 px-5">
            Get started <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </nav>

      {/* HERO */}
      <main className="relative z-10 max-w-6xl mx-auto w-full px-6 pt-8 pb-12">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">

          {/* ── Left column ── */}
          <div className="flex-1 max-w-2xl">

            {/* Badge with shimmer */}
            <motion.div {...fadeUp(0.08)} className="mb-8">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] uppercase px-4 py-2 rounded-full relative overflow-hidden"
                style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(139,92,246,0.28)', color: '#c4b5fd' }}>
                <motion.span className="absolute inset-0 pointer-events-none"
                  style={{ background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.14) 50%, transparent 60%)' }}
                  animate={{ x: ['-120%', '220%'] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }} />
                <Sparkles className="w-3 h-3 relative z-10" />
                <span className="relative z-10">AI-powered document retrieval</span>
              </span>
            </motion.div>

            {/* Headline — clean white, no faded gradient */}
            <motion.h1 {...fadeUp(0.15)} className="font-extrabold tracking-[-0.035em] leading-[1.05] mb-6"
              style={{ fontSize: 'clamp(2.8rem, 5.5vw, 4.5rem)' }}>
              <span style={{ color: '#ffffff' }}>Your documents,</span>
              <br />
              <span style={{
                background: 'linear-gradient(135deg, #a78bfa 0%, #818cf8 45%, #60a5fa 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                finally intelligent.
              </span>
            </motion.h1>

            {/* Body */}
            <motion.p {...fadeUp(0.22)} className="leading-[1.75] mb-8"
              style={{ fontSize: '1.125rem', color: 'rgba(226,232,240,0.52)', maxWidth: '32rem' }}>
              Upload any PDF. Ask anything. NeuralVault's semantic vector engine retrieves context-aware, precise answers in milliseconds — synthesized across{' '}
              <span style={{ color: 'rgba(226,232,240,0.8)', fontWeight: 500 }}>all your files at once.</span>
            </motion.p>

            {/* Proof */}
            <motion.ul {...fadeUp(0.28)} className="flex flex-wrap gap-x-6 gap-y-2 mb-8">
              {PROOF.map((p) => (
                <li key={p} className="flex items-center gap-1.5 text-[13px] font-medium"
                  style={{ color: 'rgba(226,232,240,0.4)' }}>
                  <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#a78bfa' }} />
                  {p}
                </li>
              ))}
            </motion.ul>

            {/* CTAs */}
            <motion.div {...fadeUp(0.34)} className="flex flex-wrap items-center gap-4 mb-12">
              <MagneticButton as={Link} to="/register" className="btn-primary text-[15px] px-7 py-3.5">
                Start for free <ArrowRight className="w-4 h-4" />
              </MagneticButton>
              <MagneticButton as={Link} to="/login" className="btn-secondary text-[15px] px-7 py-3.5">
                Sign in
              </MagneticButton>
            </motion.div>

            {/* Stats */}
            <motion.div {...fadeUp(0.40)} className="flex items-center divide-x"
              style={{ divideColor: 'rgba(255,255,255,0.06)' }}>
              {STATS.map(({ value, suffix, label }, i) => (
                <div key={label} className={`flex flex-col ${i === 0 ? 'pr-8' : i === STATS.length - 1 ? 'pl-8' : 'px-8'}`}>
                  <span className="text-[1.6rem] font-black text-white tracking-tight leading-none">
                    <Counter target={value} suffix={suffix} />
                  </span>
                  <span className="text-[11px] font-medium mt-1" style={{ color: 'rgba(255,255,255,0.25)' }}>
                    {label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right column: product mockup ── */}
          <motion.div
            initial={{ opacity: 0, x: 32, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex justify-center lg:justify-end"
          >
            <ProductMockup />
          </motion.div>
        </div>
      </main>

      {/* MARQUEE */}
      <div className="relative z-10">
        <Marquee />
      </div>

      {/* FEATURES */}
      <section className="relative z-10 max-w-6xl mx-auto w-full px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-14"
        >
          <h2 className="text-[2.25rem] font-extrabold tracking-tight text-white mb-3">
            Built for serious knowledge work
          </h2>
          <p className="text-base max-w-lg mx-auto" style={{ color: 'rgba(226,232,240,0.4)' }}>
            Every component is engineered for speed, privacy, and precision at scale.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, label, title, desc, color, bg, border }, i) => (
            <motion.div key={title}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="glass-card glass-card-hover rounded-2xl p-7 relative overflow-hidden group"
            >
              {/* Corner glow */}
              <div className="absolute -top-8 -left-8 w-32 h-32 rounded-full pointer-events-none"
                style={{ background: color, opacity: 0.12, filter: 'blur(40px)' }} />

              <span className="inline-block text-[10px] font-bold tracking-[0.15em] uppercase mb-5 px-2.5 py-1 rounded-md"
                style={{ background: bg, color, border: `1px solid ${border}` }}>
                {label}
              </span>

              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
                style={{ background: bg, border: `1px solid ${border}` }}>
                <Icon className="w-5 h-5" style={{ color }} strokeWidth={1.8} />
              </div>

              <h3 className="text-[15px] font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(226,232,240,0.42)' }}>{desc}</p>

              <div className="mt-6 flex items-center gap-1 text-[12px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ color }}>
                Learn more <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-40 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to top, #07070a, transparent)' }} />
    </div>
  );
}
