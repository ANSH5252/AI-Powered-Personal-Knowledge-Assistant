import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Trash2, Send, Bot, User, File, Loader2, LogOut, Menu, Database } from 'lucide-react';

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
    <div className="min-h-screen bg-[#030712] flex overflow-hidden relative text-slate-200 font-sans selection:bg-teal-500/30">
      {/* Alive Background Elements */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="blob blob-1 opacity-40 mix-blend-screen" />
        <div className="blob blob-3 opacity-30 mix-blend-screen" />
      </div>

      {/* Sidebar Overlay for Mobile */}
      <div className={`fixed inset-0 bg-[#030712]/80 backdrop-blur-sm z-20 xl:hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setSidebarOpen(false)} />

      {/* Sidebar */}
      <aside className={`fixed xl:static inset-y-0 left-0 z-30 w-80 bg-[#0f172a]/60 backdrop-blur-3xl border-r border-white/10 transform transition-transform duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}`}>
        <div className="flex h-16 shrink-0 items-center justify-between px-6 border-b border-white/10 bg-slate-900/40">
            <span className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-teal-400 via-indigo-400 to-purple-400 flex items-center gap-3">
                <div className="w-8 h-8 rounded-[0.6rem] bg-gradient-to-br from-indigo-500 to-teal-400 p-[1px]">
                  <div className="w-full h-full rounded-[0.6rem] bg-[#030712] flex items-center justify-center">
                    <Bot className="w-5 h-5 text-teal-400" />
                  </div>
                </div>
                Neural Vault
            </span>
        </div>

        {/* Upload area */}
        <div className="p-6">
          <label
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer bg-slate-900/50 backdrop-blur-sm
              ${isUploading ? 'border-teal-400 bg-teal-400/10 shadow-[0_0_20px_rgba(20,184,166,0.2)]' : 'border-white/10 hover:border-indigo-400/50 hover:bg-[#0f172a]'}
              ${isUploading ? 'opacity-50 pointer-events-none' : ''}
            `}
          >
            <input type="file" multiple accept=".pdf" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
            <UploadCloud className={`mx-auto h-10 w-10 mb-3 ${isUploading ? 'text-teal-400' : 'text-indigo-400'} group-hover:text-teal-400 transition-colors`} />
            <p className="text-sm font-medium text-slate-300">
              {isUploading ? 'Encrypting & Indexing...' : 'Drop PDFs here, or click to browse'}
            </p>
          </label>
        </div>

        {/* Documents List */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2 relative z-10 scrollbar-none">
          <div className="px-2 mb-3 text-xs font-black uppercase tracking-wider text-slate-500">Indexed Knowledge Vectorizing</div>
          {documents.map((doc) => (
            <div key={doc._id} className="group flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 shadow-sm">
              <div className="flex items-center gap-3 overflow-hidden">
                <File className="w-5 h-5 text-teal-400/80 shrink-0 group-hover:text-teal-400 transition-colors" />
                <span className="text-[13px] font-medium truncate text-slate-300 group-hover:text-white transition-colors">{doc.originalName}</span>
              </div>
              <button
                onClick={() => handleDelete(doc._id)}
                disabled={deletingId === doc._id}
                className="p-1.5 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-all font-medium"
              >
                {deletingId === doc._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              </button>
            </div>
          ))}
          {documents.length === 0 && (
              <div className="text-center py-10 px-4 mt-4 rounded-xl border border-dashed border-white/10 block bg-slate-900/30">
                  <p className="text-slate-500 text-[13px] font-medium">Vault is empty. Upload to start.</p>
              </div>
          )}
        </div>

        {/* User Info & Logout */}
        <div className="p-5 border-t border-white/10 shrink-0 bg-[#0f172a]/80 backdrop-blur-xl">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden">
                    {user?.avatar ? (
                        <img src={user.avatar} alt="Avatar" className="w-10 h-10 rounded-full border border-white/10 object-cover shadow-sm bg-slate-800" />
                    ) : (
                        <div className="w-10 h-10 rounded-[0.8rem] bg-gradient-to-tr from-indigo-500 to-teal-500 flex items-center justify-center border border-white/10 shadow-sm shrink-0 text-white font-black text-lg">
                            {user?.name?.charAt(0).toUpperCase() || <User className="w-5 h-5" />}
                        </div>
                    )}
                    <div className="truncate">
                        <p className="text-[13px] font-bold text-white truncate">{user?.name || "Initializing..."}</p>
                        <p className="text-xs text-slate-400 truncate">{user?.email || "awaiting connection"}</p>
                    </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors border border-transparent hover:border-white/10"
                  title="Sign out"
                >
                    <LogOut className="w-5 h-5" />
                </button>
            </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-screen relative z-10 xl:ml-0 bg-[#030712]/50 backdrop-blur-3xl xl:rounded-l-[2.5rem] border-l border-white/10 xl:my-2 xl:mr-2 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-white/10 backdrop-blur-xl bg-slate-900/40 xl:rounded-tl-[2.5rem]">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 xl:hidden transition-colors border border-white/5"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <h1 className="text-lg font-black text-white flex items-center gap-2 tracking-tight">
                  Interaction <span className="text-teal-400">Thread</span>
              </h1>
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8 scrollbar-none">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 animate-fade-in opacity-0" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
                <div className="w-24 h-24 rounded-3xl bg-slate-800/50 flex items-center justify-center mb-8 border border-white/5 shadow-inner">
                    <Database className="w-12 h-12 text-teal-500/50" />
                </div>
                <p className="text-xl font-bold tracking-tight text-white mb-2">System Online.</p>
                <p className="text-sm font-medium text-slate-400">Ask your neural vector database complex qualitative questions.</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-4 max-w-4xl mx-auto animate-fade-in ${
                  msg.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div className={`w-10 h-10 shrink-0 rounded-[1.2rem] flex items-center justify-center border shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-teal-500 to-indigo-500 border-white/10 overflow-hidden' 
                    : 'bg-[#0f172a] border-white/10'
                }`}>
                  {msg.role === 'user' ? (
                      user?.avatar ? (
                          <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                      ) : <User className="w-5 h-5 text-white" />
                  ) : (
                      <Bot className="w-6 h-6 text-teal-400" />
                  )}
                </div>
                <div
                  className={`px-6 py-4.5 rounded-[1.7rem] text-[15px] leading-relaxed shadow-2xl ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-indigo-500 to-teal-500 tracking-wide text-white font-medium shadow-teal-500/20'
                      : 'bg-slate-800/80 backdrop-blur-md border border-white/5 text-slate-200 shadow-xl'
                  }`}
                  style={{
                      borderTopRightRadius: msg.role === 'user' ? '6px' : '1.7rem',
                      borderTopLeftRadius: msg.role === 'ai' ? '6px' : '1.7rem',
                  }}
                >
                  <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-[#030712] prose-pre:border prose-pre:border-white/10 max-w-none prose-p:my-0">
                      {msg.content}
                  </div>
                </div>
              </div>
            ))
          )}
          {isChatLoading && (
              <div className="flex gap-4 max-w-4xl mx-auto animate-fade-in">
                  <div className="w-10 h-10 shrink-0 rounded-[1.2rem] flex items-center justify-center bg-[#0f172a] border border-white/10 shadow-sm">
                      <Bot className="w-6 h-6 text-teal-400" />
                  </div>
                  <div className="px-6 py-5 rounded-[1.7rem] bg-slate-800/80 backdrop-blur-md border border-white/5 shadow-xl flex items-center gap-2.5" style={{ borderTopLeftRadius: '6px' }}>
                      <div className="w-2.5 h-2.5 rounded-full bg-teal-400/80 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2.5 h-2.5 rounded-full bg-teal-400/80 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2.5 h-2.5 rounded-full bg-teal-400/80 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
              </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 sm:p-6 bg-[#030712]/60 backdrop-blur-2xl border-t border-white/10 xl:rounded-bl-[2.5rem]">
          <div className="max-w-4xl mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-teal-500/20 rounded-[2rem] blur opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything about your documents..."
              className="w-full relative bg-[#0f172a] border border-white/10 rounded-[1.8rem] pl-7 pr-16 py-4.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all font-medium text-[15px]"
              disabled={isChatLoading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isChatLoading}
              className="absolute right-2.5 top-2.5 p-3 rounded-[1.3rem] bg-gradient-to-br from-indigo-500 to-teal-400 text-white hover:shadow-[0_0_20px_rgba(20,184,166,0.4)] disabled:opacity-50 disabled:shadow-none disabled:hover:scale-100 disabled:cursor-not-allowed transition-all active:scale-95 shadow-md z-10"
            >
              <Send className="w-5 h-5 -ml-0.5" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
