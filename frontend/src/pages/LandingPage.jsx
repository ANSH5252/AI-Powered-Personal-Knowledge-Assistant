import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform, useInView } from 'framer-motion';
import { ArrowRight, Zap, Lock, Layers, Sparkles, ChevronRight, Send, FileText, Check } from 'lucide-react';
import InteractiveBackground from '../components/InteractiveBackground';
import Logo from '../components/Logo';

/* ─── Magnetic Button ─────────────────────────────── */
function MagneticButton({ children, className, style, as: Tag = 'button', ...props }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 150, damping: 15 });
  const sy = useSpring(y, { stiffness: 150, damping: 15 });

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.25);
  };
  const reset = () => { x.set(0); y.set(0); };

  return (
    <motion.div ref={ref} style={{ x: sx, y: sy, display: 'inline-flex' }}
      onMouseMove={onMove} onMouseLeave={reset}>
      <Tag className={className} style={{...style, zIndex: 10}} {...props}>{children}</Tag>
    </motion.div>
  );
}

/* ─── Animated Counter ────────────────────────────── */
function Counter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -50px 0px" });

  useEffect(() => {
    if (!inView) return;
    let start;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / 1800, 1);
      const ease = 1 - Math.pow(2, -10 * p);
      setCount(Math.floor(ease * target));
      if (p < 1) requestAnimationFrame(step);
      else setCount(target);
    };
    requestAnimationFrame(step);
  }, [inView, target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

/* ─── Infinite Marquee ────────────────────────────── */
const MARQUEE_ITEMS = [
  'Pinecone Vector DB', 'HuggingFace Embeddings', 'MongoDB Atlas',
  'React 18', 'Framer Motion', 'JWT Auth',
  'RAG Pipeline', 'Semantic Search', 'Multi-User Isolation', 'PDF Parsing',
];

function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="relative w-full overflow-hidden py-6"
      style={{ borderTop: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="absolute inset-y-0 left-0 w-40 z-10 pointer-events-none bg-gradient-to-r from-[#050508] to-transparent" />
      <div className="absolute inset-y-0 right-0 w-40 z-10 pointer-events-none bg-gradient-to-l from-[#050508] to-transparent" />

      <motion.div className="flex gap-12 w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 40, ease: 'linear', repeat: Infinity }}>
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-3 whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'rgba(139,92,246,0.8)' }} />
            <span className="text-[14px] font-medium tracking-wide" style={{ color: 'rgba(226,232,240,0.3)' }}>{item}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* ─── Floating Product Mockup with 3D Tilt ────────── */
const DEMO_MESSAGES = [
  { role: 'user', text: 'What are the key findings from chapter 3?' },
  { role: 'ai',   text: 'Chapter 3 highlights three main findings: neural embeddings outperform keyword search by 40%, semantic ranking boosts recall to 94.3%, and average latency remains strictly under 12ms.' },
  { role: 'user', text: 'Can you compare the methodologies across all uploaded documents?' },
];

function TiltMockup() {
  const [visible, setVisible] = useState(0);
  const [typing,  setTyping]  = useState(false);
  
  // 3D Parallax Tracking
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const smoothX = useSpring(x, { stiffness: 75, damping: 15 });
  const smoothY = useSpring(y, { stiffness: 75, damping: 15 });
  
  // Range mapping: cursor coordinates to degrees of rotation
  const rotateX = useTransform(smoothY, [0, 1], [8, -8]);
  const rotateY = useTransform(smoothX, [0, 1], [-8, 8]);

  useEffect(() => {
    const handleMove = (e) => {
      x.set(e.clientX / window.innerWidth);
      y.set(e.clientY / window.innerHeight);
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [x, y]);

  // Sequenced chat demo
  useEffect(() => {
    const show = (idx) => {
      if (idx >= DEMO_MESSAGES.length) return;
      if (DEMO_MESSAGES[idx].role === 'ai') {
        setTyping(true);
        setTimeout(() => { setTyping(false); setVisible(idx + 1); setTimeout(() => show(idx + 1), 1600); }, 2000);
      } else {
        setVisible(idx + 1);
        setTimeout(() => show(idx + 1), 1200);
      }
    };
    const t = setTimeout(() => show(0), 1000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative w-full max-w-[420px] mx-auto perspective-1000">
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative z-10"
      >
        {/* Shadow Drop layer */}
        <div className="absolute -inset-10 rounded-[2rem] pointer-events-none"
             style={{ 
               background: 'radial-gradient(ellipse at 50% 80%, rgba(124,58,237,0.3), transparent 70%)', 
               filter: 'blur(40px)', transform: 'translateZ(-40px)' 
             }} />

        <div className="relative rounded-2xl overflow-hidden"
          style={{
            background: 'rgba(10,8,18,0.85)',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(30px)',
            boxShadow: '0 50px 100px -20px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.06) inset',
            transform: 'translateZ(20px)'
          }}>
          {/* Chrome bar */}
          <div className="h-10 flex items-center gap-2 px-4"
            style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            {['#ff5f57','#ffbd2e','#28c840'].map((c) => (
              <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
            ))}
            <div className="flex-1 mx-4 h-6 rounded flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.03)' }}>
              <Lock className="w-2.5 h-2.5 mr-1.5" style={{ color: 'rgba(255,255,255,0.2)' }}/>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>app.neuralvault.ai</span>
            </div>
          </div>

          <div className="flex" style={{ height: 320 }}>
            {/* Sidebar */}
            <div className="w-32 flex flex-col p-3 gap-2 flex-shrink-0"
              style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
              {['research.pdf', 'thesis.pdf', 'notes.pdf'].map((f, i) => (
                <div key={f} className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
                  style={{ background: i === 0 ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.02)', border: i === 0 ? '1px solid rgba(124,58,237,0.3)' : '1px solid transparent' }}>
                  <FileText className="w-3 h-3 flex-shrink-0" style={{ color: i === 0 ? '#a78bfa' : 'rgba(255,255,255,0.25)' }} />
                  <span className="truncate" style={{ fontSize: 9, fontWeight: 500, color: i === 0 ? '#c4b5fd' : 'rgba(255,255,255,0.35)' }}>{f}</span>
                </div>
              ))}
            </div>

            {/* Chat */}
            <div className="flex-1 flex flex-col p-4 gap-3 overflow-hidden">
              {DEMO_MESSAGES.slice(0, visible).map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className="max-w-[90%] px-3 py-2 rounded-[14px] leading-relaxed shadow-lg"
                    style={{
                      fontSize: 10,
                      ...(msg.role === 'user'
                        ? { background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff' }
                        : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(226,232,240,0.85)' }
                      )
                    }}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}

              {typing && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex">
                  <div className="px-3.5 py-2.5 rounded-[14px] flex gap-1"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    {[0, 160, 320].map((d) => (
                      <div key={d} className="w-1.5 h-1.5 rounded-full"
                        style={{ background: 'rgba(167,139,250,0.8)', animation: `bounce 1s infinite ${d}ms` }} />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Input */}
              <div className="mt-auto flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                <span className="flex-1" style={{ fontSize: 9, color: 'rgba(255,255,255,0.25)' }}>Ask anything about your documents…</span>
                <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', boxShadow: '0 2px 8px rgba(124,58,237,0.4)' }}>
                  <Send style={{ width: 9, height: 9, color: '#fff' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ─── Content Data ────────────────────────────────── */
const PROOF = ['Full data isolation', 'Vector precision', 'Enterprise speed'];
const STATS = [
  { value: 12,  suffix: 'ms', label: 'Query latency' },
  { value: 100, suffix: '+',  label: 'Documents per second' },
  { value: 99,  suffix: '%',  label: 'Semantic recall' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

/* ─── PAGE ────────────────────────────────────────── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050508] text-white overflow-hidden relative flex flex-col" style={{ perspective: '1000px' }}>
      <InteractiveBackground />

      {/* NAV */}
      <nav className="relative z-20 max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} transition={{duration: 0.5}}>
          <Link to="/"><Logo size="md" /></Link>
        </motion.div>
        <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} transition={{duration: 0.5, delay: 0.1}} className="flex items-center gap-4">
          <Link to="/login" className="text-[14px] font-semibold text-white/70 hover:text-white transition-colors">Sign in</Link>
          <Link to="/register" className="btn-primary text-[14px] px-5 py-2.5 shadow-[0_0_24px_rgba(124,58,237,0.3)]">
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </nav>

      {/* HERO */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-6 pt-12 pb-16 flex-1 flex items-center">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-12 w-full">
          
          <motion.div 
            initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="flex-1 max-w-2xl"
          >
            <motion.div variants={fadeUp} className="mb-8">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.15em] uppercase px-4 py-1.5 rounded-full"
                style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(139,92,246,0.2)', color: '#c4b5fd' }}>
                <Sparkles className="w-3.5 h-3.5" />
                The Ultimate Knowledge Vault
              </span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="font-extrabold tracking-[-0.035em] leading-[1.05] mb-6"
              style={{ fontSize: 'clamp(3rem, 6vw, 5.5rem)' }}>
              Upload documents.<br/>
              <span style={{
                background: 'linear-gradient(135deg, #e2e8f0 0%, #a78bfa 50%, #4f46e5 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
              }}>Ask anything.</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-xl mb-10 leading-relaxed font-light text-white/50 max-w-xl">
              NeuralVault uses state-of-the-art vector embeddings to instantly fetch precision answers across thousands of your PDFs simultaneously.
            </motion.p>

            <motion.ul variants={fadeUp} className="flex flex-wrap gap-x-8 gap-y-3 mb-12">
              {PROOF.map((p) => (
                <li key={p} className="flex items-center gap-2 text-[14px] font-medium text-white/60">
                  <div className="w-4 h-4 rounded-full flex items-center justify-center bg-violet-500/20">
                    <Check className="w-2.5 h-2.5 text-violet-400" />
                  </div>
                  {p}
                </li>
              ))}
            </motion.ul>

            <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-4 mb-16">
              <MagneticButton as={Link} to="/register" className="btn-primary text-base px-8 py-4 shadow-[0_8px_32px_rgba(124,58,237,0.4)]">
                Start for free <ArrowRight className="w-5 h-5" />
              </MagneticButton>
            </motion.div>

            <motion.div variants={fadeUp} className="flex items-center divide-x divide-white/10">
              {STATS.map(({ value, suffix, label }, i) => (
                <div key={label} className={`flex flex-col ${i === 0 ? 'pr-8' : i === STATS.length - 1 ? 'pl-8' : 'px-8'}`}>
                  <span className="text-[2rem] font-black tracking-tight leading-none text-white">
                    <Counter target={value} suffix={suffix} />
                  </span>
                  <span className="text-xs font-semibold mt-1.5 text-white/30 uppercase tracking-wider">
                    {label}
                  </span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            className="flex-1 flex justify-center lg:justify-end w-full">
            <TiltMockup />
          </motion.div>
        </div>
      </main>

      <div className="relative z-10"><Marquee /></div>
    </div>
  );
}
