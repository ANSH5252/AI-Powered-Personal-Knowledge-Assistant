import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Shield, Zap, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] flex flex-col relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/20 blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-teal-600/20 blur-[120px] mix-blend-screen" />
        <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] rounded-full bg-purple-600/10 blur-[100px] mix-blend-screen" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz48L3N2Zz4=')] opacity-50" />
      </div>

      <nav className="relative z-10 w-full px-8 py-6 flex justify-between items-center max-w-7xl mx-auto border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-teal-400 p-[1px]">
            <div className="w-full h-full rounded-xl bg-[#0B0F19] flex items-center justify-center">
              <Bot className="w-5 h-5 text-teal-400" />
            </div>
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Neural Vault</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Sign In</Link>
          <Link to="/register" className="text-sm font-medium bg-white text-black px-5 py-2.5 rounded-full hover:bg-slate-200 transition-transform hover:scale-105 active:scale-95">Get Started</Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 text-center px-4 pt-10 pb-20 max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-teal-500/30 bg-teal-500/10 text-teal-300 text-sm font-medium mb-8">
          <Sparkles className="w-4 h-4" /> AI-Powered Personal Knowledge Base
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight leading-tight mb-8">
          Chat with your <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-teal-400">documents instantly.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mb-12 leading-relaxed">
          Upload your PDFs and let our advanced Neural Network index, comprehend, and retrieve information contextually. Secure, private, and incredibly fast.
        </p>

        <div className="flex items-center gap-5">
          <Link to="/register" className="px-8 py-4 rounded-full bg-gradient-to-r from-indigo-500 to-teal-500 text-white font-bold text-lg hover:shadow-lg hover:shadow-indigo-500/25 transition-all hover:-translate-y-1">
            Start Vaulting Now
          </Link>
          <a href="#features" className="px-8 py-4 rounded-full bg-white/5 border border-white/10 text-white font-bold text-lg hover:bg-white/10 transition-all">
            See how it works
          </a>
        </div>
      </main>

      <section id="features" className="relative z-10 bg-[#0B0F19] py-24 border-t border-white/5 relative">
         <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-slate-900/50 border border-white/5 backdrop-blur-sm hover:border-indigo-500/50 transition-colors group">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-7 h-7 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Lightning Fast</h3>
              <p className="text-slate-400 leading-relaxed">Vector indexing queries your documents in milliseconds, bringing contextual answers immediately.</p>
            </div>
            <div className="p-8 rounded-3xl bg-slate-900/50 border border-white/5 backdrop-blur-sm hover:border-teal-500/50 transition-colors group">
              <div className="w-14 h-14 rounded-2xl bg-teal-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Shield className="w-7 h-7 text-teal-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Private Sandboxing</h3>
              <p className="text-slate-400 leading-relaxed">Your uploads are completely siloed and protected via JWT authentication. Your data is yours alone.</p>
            </div>
            <div className="p-8 rounded-3xl bg-slate-900/50 border border-white/5 backdrop-blur-sm hover:border-purple-500/50 transition-colors group">
              <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Bot className="w-7 h-7 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Intelligent Neural RAG</h3>
              <p className="text-slate-400 leading-relaxed">Powered by LLaMa 3.3 and semantic embeddings, the AI understands the true meaning of your text.</p>
            </div>
         </div>
      </section>
    </div>
  );
}
