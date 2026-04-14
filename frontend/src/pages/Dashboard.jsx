import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Trash2, Send, Bot, User, Library, FileText, Loader2, LogOut } from 'lucide-react';
import classNames from 'classnames';

export default function Dashboard() {
  const [documents, setDocuments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchDocuments();
  }, []);

  const getHeaders = () => {
    return {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    };
  };

  const handleLogout = () => {
      localStorage.removeItem('token');
      navigate('/');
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
        headers: getHeaders(), // Don't set Content-Type with FormData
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

  const handleDeleteDocument = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/documents/${id}`, { 
          method: 'DELETE',
          headers: getHeaders()
       });
      if (res.status === 401) return handleLogout();
      if (res.ok) fetchDocuments();
    } catch (err) {
      console.error("Delete error", err);
    }
  };

  const handleChat = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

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
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0B0F19]">
      {/* LEFT SIDEBAR: Library & Uploader */}
      <aside className="w-80 h-full p-6 flex flex-col gap-6 border-r border-slate-800 glass-panel z-10 transition-all">
        <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 rounded-xl shadow-inner shadow-indigo-500/30">
                <Library className="text-teal-400 w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-indigo-400 to-teal-400">
                Neural Vault
            </h1>
            </div>
            <button onClick={handleLogout} className="p-2 bg-slate-800 hover:bg-red-500/20 hover:text-red-400 rounded-xl transition-colors text-slate-400 cursor-pointer" title="Sign Out">
                <LogOut className="w-4 h-4" />
            </button>
        </div>

        {/* Upload Dropzone */}
        <label className={classNames("flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden", isUploading ? "border-teal-500/50 bg-teal-500/10" : "border-slate-700 hover:border-teal-500/50 hover:bg-slate-800/50")}>
          {isUploading ? (
              <Loader2 className="w-10 h-10 text-teal-400 mb-3 animate-spin"/>
          ) : (
              <UploadCloud className="w-10 h-10 text-slate-400 mb-3 group-hover:text-teal-400 transition-colors" />
          )}
          
          <span className="text-sm font-medium z-10 text-slate-300">
            {isUploading ? "Digesting PDFs..." : "Select PDFs to Vault"}
          </span>
          <span className="text-xs text-slate-500 mt-1 z-10">Accepts multiple files</span>
          <input type="file" multiple accept=".pdf" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
        </label>

        <div className="h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent my-2" />

        {/* Document List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-none">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            Your Documents <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-full">{documents.length}</span>
          </h2>
          {documents.map((doc) => (
            <div key={doc._id} className="group flex justify-between items-center p-3.5 bg-slate-800/40 rounded-xl border border-slate-700/50 hover:bg-slate-800 hover:border-slate-600 transition-all duration-300 shadow-md">
              <div className="flex items-center gap-3 overflow-hidden">
                <FileText className="w-[18px] h-[18px] text-teal-400 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity" />
                <span className="text-[13px] font-medium text-slate-300 truncate" title={doc.originalName}>{doc.originalName}</span>
              </div>
              <button onClick={() => handleDeleteDocument(doc._id)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-colors shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100" title="Delete Document">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {documents.length === 0 && !isUploading && (
              <p className="text-xs text-slate-500 text-center italic mt-8">No documents in vault yet.</p>
          )}
        </div>
      </aside>

      {/* RIGHT MAIN: AI Chat Interface */}
      <main className="flex-1 flex flex-col h-full bg-transparent relative">
        {/* Chat Header */}
        <header className="px-8 py-5 border-b border-slate-700/50 glass-panel flex items-center justify-between z-10 bg-slate-900/50 backdrop-blur-md">
            <div>
              <h2 className="text-lg font-semibold text-slate-100 drop-shadow-sm flex items-center gap-2">
                  <Bot className="w-5 h-5 text-indigo-400" /> Neural Network Thread
              </h2>
              <p className="text-[13px] text-slate-400 mt-0.5">Ask qualitative questions securely across all your uploaded knowledge.</p>
            </div>
        </header>

        {/* Messages Thread */}
        <div className="flex-1 p-8 overflow-y-auto space-y-8 pb-32">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-60">
               <Bot className="w-20 h-20 mb-6 text-slate-600 drop-shadow-xl" strokeWidth={1} />
               <p className="tracking-wide text-sm font-medium">SYSTEM ONLINE. WAITING FOR QUERY...</p>
            </div>
          ) : (
             messages.map((msg, i) => (
              <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'ai' && (
                  <div className="w-9 h-9 rounded-full bg-teal-500/20 shadow-inner shadow-teal-500/30 flex shrink-0 items-center justify-center mt-1 outline outline-1 outline-teal-500/30">
                    <Bot className="w-[18px] h-[18px] text-teal-400" />
                  </div>
                )}
                
                <div className={`px-5 py-4 max-w-[75%] font-medium text-[15px] leading-relaxed shadow-xl ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-indigo-500 to-teal-500 text-white rounded-2xl rounded-tr-sm' 
                    : 'glass-panel rounded-2xl rounded-tl-sm border-l-2 border-l-teal-500 text-slate-200 bg-slate-800/80'
                }`}>
                  {msg.content}
                </div>

                {msg.role === 'user' && (
                  <div className="w-9 h-9 rounded-full bg-[#0B0F19] flex shrink-0 items-center justify-center mt-1 outline outline-1 outline-teal-500/30 shadow-lg glow">
                    <User className="w-[18px] h-[18px] text-teal-400" />
                  </div>
                )}
              </div>
            ))
          )}
          
          {isTyping && (
             <div className="flex gap-4 justify-start animate-fade-in">
               <div className="w-9 h-9 rounded-full bg-teal-500/20 shadow-inner shadow-teal-500/30 flex shrink-0 items-center justify-center mt-1 outline outline-1 outline-teal-500/30">
                 <Bot className="w-[18px] h-[18px] text-teal-400 animate-pulse" />
               </div>
               <div className="px-5 py-4 glass-panel rounded-2xl rounded-tl-sm flex items-center gap-1.5 h-12 shadow-md bg-slate-800/80">
                 <div className="w-2.5 h-2.5 bg-teal-400/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                 <div className="w-2.5 h-2.5 bg-teal-400/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                 <div className="w-2.5 h-2.5 bg-teal-400/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
               </div>
             </div>
          )}
        </div>

        {/* Chat Input Footer */}
        <footer className="absolute bottom-0 w-full p-6 pb-8 bg-gradient-to-t from-[#0B0F19] via-[#0B0F19] to-transparent pointer-events-none">
          <form onSubmit={handleChat} className="flex relative items-center max-w-4xl mx-auto shadow-2xl pointer-events-auto">
            <input 
              type="text" 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder="Query your neural knowledge vault..." 
              className="w-full bg-slate-800/80 border border-slate-700/80 text-slate-100 placeholder:text-slate-500 rounded-2xl pl-6 pr-16 py-[18px] text-[15px] focus:outline-none focus:border-teal-500/50 focus:ring-1 focus:ring-teal-500/50 transition-all backdrop-blur-xl hover:bg-slate-800/90"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isTyping}
              className="absolute right-3 p-2.5 bg-gradient-to-br from-indigo-500 to-teal-500 hover:from-indigo-400 hover:to-teal-400 text-white rounded-[12px] disabled:opacity-40 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Send className="w-[18px] h-[18px]" />
            </button>
          </form>
        </footer>
      </main>
    </div>
  );
}
