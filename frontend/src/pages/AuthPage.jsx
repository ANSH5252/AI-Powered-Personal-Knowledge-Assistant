import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bot, Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';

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
    <div className="min-h-screen bg-[#030712] flex items-center justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Orbs */}
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
      <div className="blob blob-1 pointer-events-none" />
      <div className="blob blob-2 pointer-events-none" />

      <motion.div 
         initial={{ opacity: 0, scale: 0.95, y: 20 }}
         animate={{ opacity: 1, scale: 1, y: 0 }}
         transition={{ duration: 0.6, ease: "easeOut" }}
         className="w-full max-w-md space-y-8 z-10 glass-panel p-10 rounded-[2.5rem] border border-white/10 shadow-2xl relative backdrop-blur-3xl bg-[#0f172a]/60"
      >
        {/* Header */}
        <div className="flex flex-col items-center">
            <Link to="/" className="w-16 h-16 rounded-[1.25rem] bg-gradient-to-br from-indigo-500 via-purple-500 to-teal-400 p-[1.5px] mb-6 hover:scale-105 transition-transform shadow-lg shadow-indigo-500/20">
                <div className="w-full h-full rounded-[1.25rem] bg-[#030712] flex items-center justify-center">
                <Bot className="w-8 h-8 text-teal-400" />
                </div>
            </Link>
          <h2 className="text-3xl font-black text-white text-center tracking-tight">
            {isLogin ? 'Welcome back' : 'Create an account'}
          </h2>
          <p className="mt-3 text-slate-400 text-center font-medium">
            {isLogin ? "Enter your credentials to access your vault." : "Join Neural Vault and start chatting with documents."}
          </p>
        </div>

        {/* Error Message */}
        {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold text-center">
                {error}
            </motion.div>
        )}

        <div className="space-y-4 pt-2">
            <div className="flex justify-center flex-col items-center w-full relative">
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
            
            <div className="relative flex items-center py-4">
                <div className="flex-grow border-t border-white/10"></div>
                <span className="flex-shrink-0 mx-4 text-slate-500 text-sm font-medium">or continue with</span>
                <div className="flex-grow border-t border-white/10"></div>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
                {!isLogin && (
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <User className="h-5 w-5 text-slate-500 group-focus-within:text-teal-400 transition-colors" />
                        </div>
                        <input
                            type="text"
                            required
                            className="block w-full pl-12 pr-4 py-3.5 border border-white/10 rounded-2xl leading-5 bg-[#030712]/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 sm:text-sm transition-all"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                    </div>
                )}

                <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                </div>
                <input
                    type="email"
                    required
                    className="block w-full pl-12 pr-4 py-3.5 border border-white/10 rounded-2xl leading-5 bg-[#030712]/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 sm:text-sm transition-all"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
                </div>
                
                <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-500 group-focus-within:text-purple-400 transition-colors" />
                </div>
                <input
                    type="password"
                    required
                    className="block w-full pl-12 pr-4 py-3.5 border border-white/10 rounded-2xl leading-5 bg-[#030712]/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 sm:text-sm transition-all"
                    placeholder="Password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-extrabold rounded-2xl text-white bg-gradient-to-r from-indigo-500 to-teal-500 hover:from-indigo-400 hover:to-teal-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#030712] focus:ring-teal-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/25 active:scale-[0.98]"
                >
                    {loading ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                        <span className="flex items-center gap-2">
                            {isLogin ? 'Sign In' : 'Create Account'}
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </span>
                    )}
                </button>
            </form>
        </div>

        <div className="mt-8 text-center border-t border-white/5 pt-6">
            {isLogin ? (
                <p className="text-sm font-medium text-slate-400">
                    Don't have an account?{' '}
                    <Link to="/register" className="font-bold text-teal-400 hover:text-teal-300 transition-colors">
                        Create one now
                    </Link>
                </p>
            ) : (
                <p className="text-sm font-medium text-slate-400">
                    Already have an account?{' '}
                    <Link to="/login" className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors">
                        Sign in here
                    </Link>
                </p>
            )}
        </div>
      </motion.div>
    </div>
  );
}
