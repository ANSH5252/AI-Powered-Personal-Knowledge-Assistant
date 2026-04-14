import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BrainCircuit, UploadCloud, Trash2, Send, Bot, User,
  File, Loader2, LogOut, Menu, X, Plus, Sparkles
} from 'lucide-react';

export default function Dashboard() {
  const [documents, setDocuments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [user, setUser] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }
    fetchDocuments();
    fetchUser();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatLoading]);

  const getHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

  const handleLogout = () => { localStorage.removeItem('token'); navigate('/'); };

  const fetchUser = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/me', { headers: getHeaders() });
      if (res.ok) setUser(await res.json());
    } catch {}
  };

  const fetchDocuments = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/documents', { headers: getHeaders() });
      if (res.status === 401) { handleLogout(); return; }
      setDocuments(await res.json());
    } catch (err) { console.error(err); }
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) formData.append('pdfs', files[i]);
    try {
      const res = await fetch('http://localhost:5000/api/upload', {
        method: 'POST', headers: getHeaders(), body: formData,
      });
      if (res.status === 401) return handleLogout();
      if (res.ok) fetchDocuments();
    } catch (err) { console.error(err); }
    finally { setIsUploading(false); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      const res = await fetch(`http://localhost:5000/api/documents/${id}`, {
        method: 'DELETE', headers: getHeaders(),
      });
      if (res.status === 401) return handleLogout();
      if (res.ok) fetchDocuments();
    } catch (err) { console.error(err); }
    finally { setDeletingId(null); }
  };

  const handleSend = async () => {
    if (!input.trim() || isChatLoading) return;
    const userMessage = { role: 'user', content: input };
    setMessages((p) => [...p, userMessage]);
    setInput('');
    setIsChatLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({ message: userMessage.content }),
      });
      if (res.status === 401) return handleLogout();
      const data = await res.json();
      setMessages((p) => [...p, { role: 'ai', content: data.answer }]);
    } catch {
      setMessages((p) => [...p, { role: 'ai', content: 'Failed to reach the server. Please try again.' }]);
    } finally { setIsChatLoading(false); }
  };

  const initials = user?.name?.charAt(0).toUpperCase() ?? '?';

  return (
    <div className="flex h-screen bg-[#080808] text-white overflow-hidden">

      {/* ── SIDEBAR BACKDROP (mobile) ── */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ════════════════════════════════
          SIDEBAR
      ════════════════════════════════ */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30 flex flex-col w-64
          bg-[#0d0d0d] border-r border-white/[0.06]
          transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-14 px-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center shadow-[0_0_16px_rgba(124,58,237,0.5)]">
              <BrainCircuit className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-sm font-bold tracking-tight">NeuralVault</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/30 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Upload button */}
        <div className="px-3 pt-4 pb-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold
              bg-violet-600/10 hover:bg-violet-600/20 border border-violet-500/20 hover:border-violet-500/40
              text-violet-300 hover:text-violet-200 transition-all duration-200 disabled:opacity-50"
          >
            {isUploading
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Indexing...</>
              : <><Plus className="w-3.5 h-3.5" /> Add Documents</>
            }
          </button>
          <input ref={fileInputRef} type="file" multiple accept=".pdf" className="hidden" onChange={handleFileUpload} />
        </div>

        {/* Documents list */}
        <div className="flex-1 overflow-y-auto px-3 space-y-0.5 scrollbar-none pb-2">
          <p className="px-2 pb-2 pt-1 text-[10px] font-semibold tracking-widest text-white/20 uppercase">
            Documents · {documents.length}
          </p>

          {documents.length === 0 && !isUploading && (
            <div className="px-2 py-8 text-center">
              <UploadCloud className="w-6 h-6 text-white/10 mx-auto mb-2" />
              <p className="text-[11px] text-white/20">No documents yet</p>
            </div>
          )}

          {documents.map((doc) => (
            <div
              key={doc._id}
              className="group flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-white/[0.04] transition-colors"
            >
              <File className="w-3.5 h-3.5 text-violet-400/70 shrink-0" />
              <span className="text-xs text-white/50 group-hover:text-white/80 truncate flex-1 transition-colors">
                {doc.originalName}
              </span>
              <button
                onClick={() => handleDelete(doc._id)}
                disabled={deletingId === doc._id}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-white/20 hover:text-red-400"
              >
                {deletingId === doc._id
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin text-red-400" />
                  : <Trash2 className="w-3.5 h-3.5" />
                }
              </button>
            </div>
          ))}
        </div>

        {/* User / Logout */}
        <div className="border-t border-white/[0.06] px-3 py-3">
          <div className="flex items-center gap-2.5 px-2">
            {user?.avatar ? (
              <img src={user.avatar} alt="avatar" className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-xs font-bold text-violet-300">
                {initials}
              </div>
            )}
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold text-white/80 truncate">{user?.name ?? '—'}</p>
              <p className="text-[10px] text-white/25 truncate">{user?.email ?? ''}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="text-white/20 hover:text-red-400 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* ════════════════════════════════
          MAIN CHAT AREA
      ════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">

        {/* Top bar */}
        <header className="flex items-center gap-3 h-14 px-5 border-b border-white/[0.06] bg-[#080808] shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-white/30 hover:text-white transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-white/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-xs font-medium tracking-wide">AI Assistant</span>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto scrollbar-none px-4 md:px-0">
          <div className="max-w-2xl mx-auto py-8 space-y-6">

            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-28 text-center">
                <div className="w-14 h-14 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center mb-5">
                  <Bot className="w-7 h-7 text-violet-400" strokeWidth={1.5} />
                </div>
                <h2 className="text-lg font-semibold text-white/80 mb-2">Ready to answer</h2>
                <p className="text-sm text-white/25 max-w-xs leading-relaxed">
                  Ask anything about your uploaded documents. The AI will search across all of them.
                </p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>

                {/* Avatar */}
                <div className={`
                  w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-bold
                  ${msg.role === 'user'
                    ? 'bg-violet-500/20 border border-violet-500/30 text-violet-300 overflow-hidden'
                    : 'bg-white/5 border border-white/10 text-white/40'
                  }
                `}>
                  {msg.role === 'user'
                    ? (user?.avatar
                        ? <img src={user.avatar} alt="u" className="w-full h-full object-cover" />
                        : initials)
                    : <Bot className="w-3.5 h-3.5" />
                  }
                </div>

                {/* Bubble */}
                <div
                  className={`
                    rounded-2xl px-4 py-3 text-sm leading-relaxed max-w-[85%]
                    ${msg.role === 'user'
                      ? 'bg-violet-600 text-white rounded-tr-sm shadow-[0_4px_20px_rgba(124,58,237,0.3)]'
                      : 'glass glass-inset text-white/70 rounded-tl-sm'
                    }
                  `}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isChatLoading && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full shrink-0 bg-white/5 border border-white/10 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-white/40" />
                </div>
                <div className="glass glass-inset rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-1.5">
                  {[0, 150, 300].map((d) => (
                    <div
                      key={d}
                      className="w-1.5 h-1.5 rounded-full bg-white/30 animate-bounce"
                      style={{ animationDelay: `${d}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <div className="shrink-0 border-t border-white/[0.06] bg-[#080808] px-4 py-4">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 glass glass-inset rounded-2xl px-4 py-1 focus-within:border-violet-500/40 focus-within:shadow-[0_0_0_3px_rgba(124,58,237,0.1)] transition-all duration-200">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="Ask anything about your documents…"
                className="flex-1 bg-transparent border-none text-sm text-white placeholder-white/20 focus:outline-none py-3"
                disabled={isChatLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isChatLoading}
                className="w-8 h-8 rounded-xl flex items-center justify-center bg-violet-600 hover:bg-violet-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 active:scale-95 shrink-0"
              >
                <Send className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
            <p className="text-center text-[10px] text-white/15 mt-2 tracking-wide">
              Press Enter to send · Data isolated per account
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
