import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Shield, Zap, Sparkles, BrainCircuit, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import ParticleBackground from '../components/ParticleBackground';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-black flex flex-col relative overflow-hidden font-sans">
      {/* Interactive Cyber Web */}
      <ParticleBackground />

      <nav className="relative z-20 w-full px-8 py-6 flex justify-between items-center max-w-[1400px] mx-auto">
        <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex items-center gap-4 group cursor-pointer"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-teal-400 blur-2xl opacity-20 group-hover:opacity-60 transition-opacity duration-500" />
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md shadow-2xl">
              <Bot className="w-6 h-6 text-teal-400 group-hover:scale-110 transition-transform duration-500" strokeWidth={1.5} />
            </div>
          </div>
          <span className="text-2xl font-display font-bold tracking-tight text-white drop-shadow-lg">
            NeuralVault<span className="text-teal-400">.</span>
          </span>
        </motion.div>

        <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
            className="flex items-center gap-8"
        >
          <Link to="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors tracking-wide">Sign In</Link>
          <Link to="/register" className="glass-button px-7 py-3 rounded-2xl flex items-center justify-center group overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-r from-teal-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
             <span className="relative text-sm font-bold tracking-wide text-white drop-shadow">Initialize Core</span>
          </Link>
        </motion.div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 text-center px-4 max-w-7xl mx-auto w-full pb-32 pt-20">
        
        {/* Floating AI Badge */}
        <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8 relative group"
        >
            <div className="absolute inset-0 bg-teal-500 blur-[40px] opacity-20 group-hover:opacity-40 transition-opacity duration-700 rounded-full" />
            <div className="relative glass-panel rounded-full px-6 py-2 flex items-center gap-3 border-teal-500/30">
                <Sparkles className="w-4 h-4 text-teal-400 animate-pulse" />
                <span className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-indigo-300 tracking-widest uppercase">
                    Quantum Context Engine v2.0
                </span>
            </div>
        </motion.div>
        
        <motion.h1 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="text-7xl md:text-[7rem] font-display font-bold text-white tracking-tighter leading-[1.05] drop-shadow-2xl mb-8 relative z-10"
        >
          Absolute <br/>
          <span className="relative inline-block">
             <span className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-teal-400 blur-3xl opacity-30 animate-pulse" />
             <span className="relative text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-100 to-slate-500">
               Cognitive Retrieval.
             </span>
          </span>
        </motion.h1>
        
        <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5, delay: 0.6 }}
            className="text-xl md:text-2xl text-slate-400 max-w-3xl mb-14 leading-relaxed font-light tracking-wide"
        >
          Abandon static search. NeuralVault vectorizes your unformatted documents into an aggressive, ultra-low latency semantic mind. Connect instantly.
        </motion.p>

        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.7 }}
            className="flex items-center gap-6"
        >
          <Link to="/register" className="relative group">
            <div className="absolute inset-x-0 -bottom-2 h-full bg-gradient-to-r from-teal-500 to-indigo-500 blur-2xl opacity-40 group-hover:opacity-70 group-hover:scale-110 transition-all duration-700" />
            <div className="relative glass-panel border-white/20 bg-white/10 hover:bg-white/15 px-12 py-5 rounded-[2rem] flex items-center justify-center gap-3 overflow-hidden shadow-2xl transition-all duration-300 active:scale-95">
                <BrainCircuit className="w-6 h-6 text-teal-300" />
                <span className="text-xl font-bold text-white tracking-wide">Sync Brain</span>
            </div>
          </Link>
        </motion.div>

        {/* Abstract 3D Hero Element / Data Shards */}
        <motion.div
           initial={{ opacity: 0, y: 100 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 1.5, delay: 1, ease: "easeOut" }}
           className="w-full max-w-[1000px] mt-24 relative pointer-events-none"
        >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-500/50 to-transparent shadow-[0_0_30px_rgba(45,212,191,0.5)]" />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 relative z-10 px-4">
                <div className="glass-panel rounded-3xl p-8 border-t-teal-500/30 transform hover:-translate-y-2 transition-transform duration-500 animate-float" style={{ animationDelay: '0s' }}>
                    <Zap className="w-8 h-8 text-teal-400 mb-6 drop-shadow-md" />
                    <h3 className="text-xl font-bold text-white mb-2 font-display">Tachyon Indexing</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">PDF matrices are immediately shattered, embedded, and mapped into Pinecone vector spaces within milliseconds.</p>
                </div>

                <div className="glass-panel rounded-3xl p-8 border-t-indigo-500/30 transform hover:-translate-y-2 transition-transform duration-500 animate-float" style={{ animationDelay: '2s' }}>
                    <Activity className="w-8 h-8 text-indigo-400 mb-6 drop-shadow-md" />
                    <h3 className="text-xl font-bold text-white mb-2 font-display">Fluid Attention</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">HuggingFace deeply scans contextual dimensions, ignoring literal keywords for aggressive, highly intent-driven semantic targeting.</p>
                </div>

                <div className="glass-panel rounded-3xl p-8 border-t-purple-500/30 transform hover:-translate-y-2 transition-transform duration-500 animate-float" style={{ animationDelay: '4s' }}>
                    <Shield className="w-8 h-8 text-purple-400 mb-6 drop-shadow-md" />
                    <h3 className="text-xl font-bold text-white mb-2 font-display">Encrypted Horizons</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">Your semantic chunks are isolated by rigorous JWT parameters. Absolutely zero bleed-over between cognitive vaults.</p>
                </div>
            </div>
            
            <div className="absolute bottom-0 w-full h-[300px] bg-gradient-to-t from-black to-transparent z-0 blur-xl pointer-events-none" />
        </motion.div>
      </main>
    </div>
  );
}
