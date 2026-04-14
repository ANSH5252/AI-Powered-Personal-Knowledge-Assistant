import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Shield, Zap, Sparkles, Database, Lock, Cpu } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <div className="min-h-screen bg-[#030712] flex flex-col relative overflow-hidden font-sans selection:bg-teal-500/30">
      {/* Alive Background Elements */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      <nav className="relative z-10 w-full px-8 py-6 flex justify-between items-center max-w-7xl mx-auto border-b border-white/5 backdrop-blur-md">
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex items-center gap-4"
        >
          <div className="relative group">
            <div className="absolute inset-0 bg-teal-400 blur-xl opacity-30 group-hover:opacity-60 transition-opacity" />
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-teal-400 p-[1.5px]">
              <div className="w-full h-full rounded-2xl bg-[#030712] flex items-center justify-center">
                <Bot className="w-6 h-6 text-teal-400" />
              </div>
            </div>
          </div>
          <span className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 tracking-tight">
            Neural Vault
          </span>
        </motion.div>

        <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex items-center gap-8"
        >
          <Link to="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]">Sign In</Link>
          <Link to="/register" className="relative group inline-flex items-center justify-center">
             <div className="absolute inset-0 bg-white rounded-full blur group-hover:scale-110 transition-transform opacity-20" />
             <div className="relative text-sm font-bold bg-white text-black px-7 py-3 rounded-full hover:bg-slate-200 transition-all active:scale-95 shadow-2xl">
                 Get Started Free
             </div>
          </Link>
        </motion.div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 text-center px-4 pt-24 pb-32 max-w-6xl mx-auto">
        <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.1, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-teal-500/30 bg-teal-500/10 text-teal-300 text-sm font-bold mb-10 shadow-[0_0_30px_rgba(20,184,166,0.15)] filter backdrop-blur-md"
        >
          <Sparkles className="w-5 h-5 text-teal-400" /> Groundbreaking AI Knowledge Retrieval
        </motion.div>
        
        <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="text-6xl md:text-[5.5rem] font-black text-white tracking-tighter leading-[1.05] mb-8 drop-shadow-2xl"
        >
          Talk directly to your <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-teal-400 animate-pulse" style={{ animationDuration: '3s' }}>
            unstructured data.
          </span>
        </motion.h1>
        
        <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
            className="text-xl md:text-2xl text-slate-400 max-w-3xl mb-14 leading-relaxed font-medium"
        >
          Securely index limitless PDFs into an isolated neural network constraint. Ask complex, qualitative questions and get immediate context-aware replies.
        </motion.p>

        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
            className="flex items-center gap-6"
        >
          <Link to="/register" className="group relative inline-flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-teal-500 rounded-2xl blur-lg group-hover:scale-110 opacity-70 transition-transform duration-500" />
            <div className="relative px-10 py-5 rounded-2xl bg-gradient-to-r from-indigo-500 to-teal-500 text-white font-extrabold text-xl shadow-2xl group-hover:-translate-y-1 group-active:translate-y-1 transition-all duration-300">
                Deploy Your Vault
            </div>
          </Link>
          <a href="#architecture" className="px-10 py-5 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-xl hover:bg-white/10 transition-all backdrop-blur-xl group flex items-center gap-3">
            <Cpu className="w-6 h-6 text-slate-400 group-hover:text-white transition-colors" />
            View Architecture
          </a>
        </motion.div>
      </main>

      <motion.section 
          id="architecture" 
          style={{ y, opacity }}
          className="relative z-10 py-32 border-t border-white/5 bg-gradient-to-b from-[#030712] to-[#0A0515]"
      >
         <div className="max-w-7xl mx-auto px-8">
            <div className="text-center mb-20">
                <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight">Built on the Edge.</h2>
                <p className="text-xl text-slate-400 max-w-2xl mx-auto font-medium">Your knowledge is transformed into 384-dimensional mathematical vectors, queried at lightspeed.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Card 1 */}
                <motion.div 
                    whileHover={{ y: -10, scale: 1.02 }}
                    className="p-10 rounded-[2rem] bg-slate-900/40 border border-white/10 backdrop-blur-3xl shadow-2xl relative overflow-hidden group"
                >
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-indigo-500/20 transition-colors" />
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-indigo-500/5 border border-indigo-500/20 flex items-center justify-center mb-8 shadow-inner shadow-indigo-500/20">
                    <Zap className="w-8 h-8 text-indigo-400" />
                </div>
                <h3 className="text-2xl font-extrabold text-white mb-4">Milli-second Search</h3>
                <p className="text-slate-400 leading-relaxed font-medium">Pinecone's highly optimized vector algorithms retrieve the exact semantic context matching your prompt almost instantly.</p>
                </motion.div>

                {/* Card 2 */}
                <motion.div 
                    whileHover={{ y: -10, scale: 1.02 }}
                    className="p-10 rounded-[2rem] bg-slate-900/40 border border-white/10 backdrop-blur-3xl shadow-2xl relative overflow-hidden group"
                >
                <div className="absolute top-0 left-0 w-32 h-32 bg-teal-500/10 rounded-full blur-3xl -ml-10 -mt-10 group-hover:bg-teal-500/20 transition-colors" />
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-teal-500/20 to-teal-500/5 border border-teal-500/20 flex items-center justify-center mb-8 shadow-inner shadow-teal-500/20">
                    <Lock className="w-8 h-8 text-teal-400" />
                </div>
                <h3 className="text-2xl font-extrabold text-white mb-4">Hardened Privacy</h3>
                <p className="text-slate-400 leading-relaxed font-medium">Backed by JWT and Google OAuth logic. Your embeddings are strictly siloed; absolutely zero context bleed occurs between sessions.</p>
                </motion.div>

                {/* Card 3 */}
                <motion.div 
                    whileHover={{ y: -10, scale: 1.02 }}
                    className="p-10 rounded-[2rem] bg-slate-900/40 border border-white/10 backdrop-blur-3xl shadow-2xl relative overflow-hidden group"
                >
                <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mb-10 group-hover:bg-purple-500/20 transition-colors" />
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-purple-500/20 to-purple-500/5 border border-purple-500/20 flex items-center justify-center mb-8 shadow-inner shadow-purple-500/20">
                    <Database className="w-8 h-8 text-purple-400" />
                </div>
                <h3 className="text-2xl font-extrabold text-white mb-4">Limitless Digestion</h3>
                <p className="text-slate-400 leading-relaxed font-medium">Built to handle intense chunking. Upload colossal dense PDFs and allow the system to chunk, overlap, and embed automatically.</p>
                </motion.div>
            </div>
         </div>
      </motion.section>
    </div>
  );
}
