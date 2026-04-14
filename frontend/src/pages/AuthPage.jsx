import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bot, Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import ParticleBackground from '../components/ParticleBackground';

export default function AuthPage({ isLogin = true }) {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse) => {
      setLoading(true);
      setError(null);
      try {
          const res = await fetch('http://localhost:5000/api/auth/google', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ credential: credentialResponse.credential })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.message || 'Google Auth failed');
          
          localStorage.setItem('token', data.token);
          navigate('/dashboard');
      } catch (err) {
          setError(err.message);
          setLoading(false);
      }
  };

  const handleGoogleError = () => {
      setError("Google Login was unsuccessful. Try again.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isLogin ? { email: formData.email, password: formData.password } : formData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Authentication failed');

      localStorage.setItem('token', data.token);
      navigate('/dashboard');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Living Neural Web */}
      <ParticleBackground />

      <motion.div 
         initial={{ opacity: 0, scale: 0.9, y: 40 }}
         animate={{ opacity: 1, scale: 1, y: 0 }}
         transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
         className="w-full max-w-md space-y-8 z-10 conic-border-glow rounded-[2.5rem] p-0.5 shadow-[0_0_80px_rgba(45,212,191,0.15)]"
      >
        {/* Inner geometric content box */}
        <div className="conic-border-inner glass-panel bg-black/60 rounded-[2.5rem] p-10 h-full w-full relative">
          
          {/* subtle inner shadow to look glassy */}
          <div className="absolute inset-0 rounded-[2.5rem] shadow-[inset_0_0_40px_rgba(255,255,255,0.02)] pointer-events-none" />

          {/* Header */}
          <div className="flex flex-col items-center relative z-10">
              <Link to="/" className="relative group mb-6">
                 <div className="absolute inset-0 bg-teal-400 blur-xl opacity-40 group-hover:opacity-70 transition-opacity" />
                 <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center relative shadow-2xl group-hover:scale-105 transition-transform duration-500">
                     <Bot className="w-8 h-8 text-teal-300" strokeWidth={1.5} />
                 </div>
              </Link>
            <h2 className="text-3xl font-display font-bold text-white text-center tracking-tight">
              {isLogin ? 'Establish Uplink' : 'Initialize Identity'}
            </h2>
            <p className="mt-3 text-slate-400 text-center text-sm font-medium tracking-wide">
              {isLogin ? "Authenticate to access your encrypted matrix." : "Sync a new profile to open a neural vault."}
            </p>
          </div>

          {/* Error Message */}
          {error && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-bold text-center backdrop-blur-sm">
                  {error}
              </motion.div>
          )}

          <div className="space-y-5 pt-8 relative z-10">
              <div className="flex justify-center flex-col items-center w-full relative group">
                  <div className="absolute inset-0 bg-white/10 blur-xl opacity-0 group-hover:opacity-50 transition-opacity rounded-full pointer-events-none" />
                  <GoogleLogin 
                    onSuccess={handleGoogleSuccess} 
                    onError={handleGoogleError}
                    theme="filled_black"
                    shape="pill"
                    width="100%"
                    text={isLogin ? "signin_with" : "signup_with"}
                    size="large"
                  />
              </div>
              
              <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-white/5"></div>
                  <span className="flex-shrink-0 mx-4 text-slate-500 text-[11px] uppercase tracking-widest font-bold">Standard Uplink</span>
                  <div className="flex-grow border-t border-white/5"></div>
              </div>

              <form className="space-y-4" onSubmit={handleSubmit}>
                  {!isLogin && (
                      <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                              <User className="h-5 w-5 text-slate-500 group-focus-within:text-teal-400 transition-colors duration-300" />
                          </div>
                          <input
                              type="text"
                              required
                              className="block w-full pl-12 pr-4 py-4 glass-panel border-white/10 hover:border-white/20 rounded-2xl bg-white/5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500/50 focus:border-teal-500 transition-all font-medium"
                              placeholder="Alias / Full Name"
                              value={formData.name}
                              onChange={(e) => setFormData({...formData, name: e.target.value})}
                          />
                      </div>
                  )}

                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                        <Mail className="h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors duration-300" />
                    </div>
                    <input
                        type="email"
                        required
                        className="block w-full pl-12 pr-4 py-4 glass-panel border-white/10 hover:border-white/20 rounded-2xl bg-white/5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium"
                        placeholder="Secure Email Address"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                        <Lock className="h-5 w-5 text-slate-500 group-focus-within:text-purple-400 transition-colors duration-300" />
                    </div>
                    <input
                        type="password"
                        required
                        className="block w-full pl-12 pr-4 py-4 glass-panel border-white/10 hover:border-white/20 rounded-2xl bg-white/5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500 transition-all font-medium"
                        placeholder="Master Password"
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                    />
                  </div>

                  <button
                      type="submit"
                      disabled={loading}
                      className="group relative w-full flex justify-center py-4 px-4 border border-transparent font-bold rounded-2xl text-white overflow-hidden transition-all shadow-xl active:scale-[0.98] mt-2"
                  >
                      <div className="absolute inset-0 bg-gradient-to-r from-teal-500 to-indigo-500 group-hover:scale-105 transition-transform duration-500" />
                      {loading ? (
                          <Loader2 className="w-5 h-5 animate-spin relative z-10 text-white" />
                      ) : (
                          <span className="flex items-center gap-2 relative z-10 tracking-wide text-[15px]">
                              {isLogin ? 'Access Vault' : 'Generate Identity'}
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </span>
                      )}
                  </button>
              </form>
          </div>

          <div className="mt-8 text-center border-t border-white/5 pt-6 relative z-10">
              {isLogin ? (
                  <p className="text-xs font-semibold tracking-wide text-slate-400">
                      Unidentified user?{' '}
                      <Link to="/register" className="text-teal-400 hover:text-teal-300 hover:underline underline-offset-4 transition-all drop-shadow-[0_0_10px_rgba(45,212,191,0.5)]">
                          Create Identity
                      </Link>
                  </p>
              ) : (
                  <p className="text-xs font-semibold tracking-wide text-slate-400">
                      Already have an identity?{' '}
                      <Link to="/login" className="text-indigo-400 hover:text-indigo-300 hover:underline underline-offset-4 transition-all drop-shadow-[0_0_10px_rgba(99,102,241,0.5)]">
                          Authenticate
                      </Link>
                  </p>
              )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
