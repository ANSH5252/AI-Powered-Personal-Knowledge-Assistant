import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Trash2, Send, Bot, User, File, Loader2, LogOut, Menu, Database, Shield } from 'lucide-react';
import ParticleBackground from '../components/ParticleBackground';

export default function Dashboard() {
  const [documents, setDocuments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [user, setUser] = useState(null);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchDocuments();
    fetchUser();
  }, []);

  useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatLoading]);

  const getHeaders = () => {
    return {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    };
  };

  const handleLogout = () => {
      localStorage.removeItem('token');
      navigate('/');
  };

  const fetchUser = async () => {
      try {
          const res = await fetch('http://localhost:5000/api/auth/me', { headers: getHeaders() });
          if (res.ok) {
              const data = await res.json();
              setUser(data);
          }
      } catch(err) { console.error("Error fetching user", err); }
  };

  const fetchDocuments = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/documents', {
          headers: getHeaders()
      });
      if (res.status === 401) {
          handleLogout();
          return;
      }
      const data = await res.json();
      setDocuments(data);
    } catch (err) {
      console.error("Failed to fetch library", err);
    }
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
        formData.append('pdfs', files[i]);
    }

    try {
      const res = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        headers: getHeaders(), 
        body: formData,
      });
      if (res.status === 401) return handleLogout();
      if (res.ok) fetchDocuments();
      else alert("Error uploading documents.");
    } catch (err) {
      console.error("Upload error", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      const res = await fetch(`http://localhost:5000/api/documents/${id}`, { 
          method: 'DELETE',
          headers: getHeaders()
       });
      if (res.status === 401) return handleLogout();
      if (res.ok) fetchDocuments();
    } catch (err) {
      console.error("Delete error", err);
    } finally {
        setDeletingId(null);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsChatLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            ...getHeaders()
        },
        body: JSON.stringify({ message: userMessage.content }),
      });
      if (res.status === 401) return handleLogout();
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'ai', content: data.answer }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'ai', content: "Error connecting to AI." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex overflow-hidden relative font-sans text-slate-200">
      
      <ParticleBackground />

      {/* Sidebar Overlay for Mobile */}
      <div className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-30 xl:hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setSidebarOpen(false)} />

      {/* Floating Sidebar Module */}
      <aside className={`fixed xl:static inset-y-4 left-4 z-40 w-[320px] bg-white/[0.02] backdrop-blur-[40px] border border-white/10 rounded-[2.5rem] transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] ${isSidebarOpen ? 'translate-x-0' : '-translate-x-[120%] xl:translate-x-0'} my-4 xl:my-6 xl:ml-6`}>
        
        {/* Header Region */}
        <div className="pt-8 pb-6 px-8 flex items-center justify-between z-10 relative">
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(45,212,191,0.2)]">
                  <Bot className="w-5 h-5 text-teal-400" strokeWidth={1.5} />
                </div>
                <span className="text-xl font-display font-bold tracking-tight text-white drop-shadow-md">
                    NeuralVault
                </span>
            </div>
            {/* Minimal Logout icon */}
            <button 
                onClick={handleLogout}
                className="w-8 h-8 rounded-full hover:bg-red-500/10 flex items-center justify-center text-slate-500 hover:text-red-400 transition-colors"
                title="Disconnect from Matrix"
            >
                <LogOut className="w-4 h-4 ml-0.5" />
            </button>
        </div>

        {/* User Identity Ghost Plate */}
        <div className="px-6 mb-6">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4">
                {user?.avatar ? (
                    <img src={user.avatar} alt="Avatar" className="w-12 h-12 rounded-[1rem] object-cover" />
                ) : (
                    <div className="w-12 h-12 rounded-[1rem] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-lg">
                        {user?.name?.charAt(0).toUpperCase() || <User className="w-5 h-5" />}
                    </div>
                )}
                <div className="overflow-hidden">
                    <p className="text-sm font-bold text-white truncate drop-shadow">{user?.name || "Syncing..."}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <Shield className="w-3 h-3 text-teal-400" />
                        <p className="text-[11px] font-semibold text-teal-400 tracking-wider uppercase">Active Uplink</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Upload Container - Glass Morph */}
        <div className="px-6 pb-6 border-b border-white/5">
          <label
            className={`flex flex-col items-center justify-center rounded-3xl p-6 text-center transition-all cursor-pointer relative overflow-hidden group
              ${isUploading ? 'bg-teal-500/10 border border-teal-500/30 shadow-[0_0_30px_rgba(45,212,191,0.15)]' : 'bg-black/40 border border-white/5 hover:border-white/20 shadow-inner'}
              ${isUploading ? 'opacity-50 pointer-events-none' : ''}
            `}
          >
            <div className={`absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${isUploading ? 'opacity-100' : ''}`} />
            
            <input type="file" multiple accept=".pdf" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
            <UploadCloud className={`relative z-10 w-8 h-8 mb-3 ${isUploading ? 'text-teal-400 animate-bounce' : 'text-slate-400'} group-hover:text-teal-400 transition-colors drop-shadow`} strokeWidth={1.5} />
            
            <p className="relative z-10 text-xs font-bold text-slate-300 tracking-wide uppercase">
              {isUploading ? 'Encrypting Matrix...' : 'Inject PDF Data'}
            </p>
          </label>
        </div>

        {/* Document Vector List */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-3 relative z-10 scrollbar-none">
          <div className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 flex items-center justify-between">
              Vectorized Indices
              <span className="bg-white/10 px-2 py-0.5 rounded-full text-white">{documents.length}</span>
          </div>
          
          {documents.map((doc) => (
            <div key={doc._id} className="group relative glass-panel rounded-2xl p-3.5 flex items-center justify-between hover:bg-white/10 transition-all duration-300">
              <div className="flex items-center gap-3 overflow-hidden">
                <File className="w-4 h-4 text-teal-500 shrink-0 opacity-80" />
                <span className="text-[13px] font-medium truncate text-slate-200 group-hover:text-white transition-colors">{doc.originalName}</span>
              </div>
              <button
                onClick={() => handleDelete(doc._id)}
                disabled={deletingId === doc._id}
                className="w-7 h-7 rounded-lg flex items-center justify-center bg-transparent group-hover:bg-red-500/20 text-transparent group-hover:text-red-400 transition-all focus:text-red-400"
              >
                {deletingId === doc._id ? <Loader2 className="w-3.5 h-3.5 animate-spin text-red-500" /> : <Trash2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          ))}
          
          {documents.length === 0 && (
              <div className="text-center py-12 px-4 rounded-3xl border border-dashed border-white/5 bg-black/20">
                  <Database className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-500 text-xs font-medium uppercase tracking-widest">Vault Empty</p>
              </div>
          )}
        </div>
      </aside>

      {/* Primary Interaction Interface */}
      <main className="flex-1 flex flex-col h-screen relative z-10">
        
        {/* Mobile Navbar trigger */}
        <header className="h-20 shrink-0 flex items-center px-6 xl:hidden">
            <button
              onClick={() => setSidebarOpen(true)}
              className="w-12 h-12 rounded-2xl glass-panel flex items-center justify-center text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
        </header>

        {/* Messaging Container */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-12 pt-8 xl:pt-16 space-y-10 scrollbar-none pb-40">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 animate-fade-in opacity-0" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
                <div className="w-32 h-32 rounded-full glass-panel flex items-center justify-center mb-8 relative group">
                    <div className="absolute inset-0 bg-teal-500 blur-[50px] opacity-20 rounded-full group-hover:opacity-40 transition-opacity duration-1000" />
                    <Bot className="w-12 h-12 text-teal-400/50" strokeWidth={1} />
                </div>
                <h2 className="text-3xl font-display font-bold tracking-tight text-white mb-3 drop-shadow-xl">Link Established.</h2>
                <p className="text-sm font-medium text-slate-400 tracking-wide max-w-sm text-center leading-relaxed">
                    Query the neural matrix. Ask complex vectors spanning gigabytes of indexed context directly.
                </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-5 max-w-5xl mx-auto w-full animate-fade-in ${
                  msg.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center glass-panel shadow-2xl relative ${
                  msg.role === 'user' ? 'overflow-hidden border-teal-500/30' : 'border-indigo-500/30 bg-black/50'
                }`}>
                  {msg.role === 'user' ? (
                      user?.avatar ? (
                          <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                      ) : <User className="w-5 h-5 text-white" />
                  ) : (
                      <Bot className="w-6 h-6 text-indigo-400" />
                  )}
                </div>

                <div
                  className={`px-8 py-6 rounded-[2rem] text-[15px] leading-relaxed max-w-[85%] ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-teal-500 to-indigo-500 text-white shadow-[0_10px_40px_rgba(45,212,191,0.2)]'
                      : 'glass-panel bg-white/[0.02] text-slate-300 shadow-[0_10px_40px_rgba(0,0,0,0.4)]'
                  }`}
                  style={{
                      borderTopRightRadius: msg.role === 'user' ? '8px' : '2rem',
                      borderTopLeftRadius: msg.role === 'ai' ? '8px' : '2rem',
                  }}
                >
                  <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10 max-w-none prose-p:my-0 prose-headings:font-display">
                      {msg.content}
                  </div>
                </div>
              </div>
            ))
          )}
          {isChatLoading && (
              <div className="flex gap-5 max-w-5xl mx-auto w-full animate-fade-in">
                  <div className="w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center glass-panel border-indigo-500/30 bg-black/50">
                      <Bot className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div className="px-8 py-6 rounded-[2rem] glass-panel bg-white/[0.02] flex items-center gap-3 w-32" style={{ borderTopLeftRadius: '8px' }}>
                      <div className="w-2.5 h-2.5 rounded-full bg-teal-400/50 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2.5 h-2.5 rounded-full bg-teal-400/50 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2.5 h-2.5 rounded-full bg-teal-400/50 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
              </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Ghost Input Terminal */}
        <div className="absolute bottom-0 inset-x-0 p-6 sm:p-10 pointer-events-none flex justify-center">
          <div className="w-full max-w-4xl relative group pointer-events-auto">
            
            {/* Extremely intense glow effect bounding box */}
            <div className="absolute -inset-1 bg-gradient-to-r from-teal-500/20 via-indigo-500/20 to-teal-500/20 rounded-[2.5rem] blur-lg opacity-40 group-hover:opacity-80 transition-opacity duration-1000" />
            
            <div className="glass-panel bg-black/60 rounded-[2.5rem] p-2 flex items-center relative">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Initialize neural query..."
                    className="flex-1 bg-transparent border-none text-white placeholder-slate-500 focus:outline-none focus:ring-0 pl-6 pr-4 py-4 text-[15px] tracking-wide font-medium"
                    disabled={isChatLoading}
                />
                
                <button
                    onClick={handleSend}
                    disabled={!input.trim() || isChatLoading}
                    className="w-14 h-14 shrink-0 rounded-[2rem] bg-white text-black flex items-center justify-center hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.3)] active:scale-95"
                >
                    <Send className="w-5 h-5 -ml-0.5" />
                </button>
            </div>
            
          </div>
        </div>
      </main>
    </div>
  );
}
