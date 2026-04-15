import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BrainCircuit, UploadCloud, Trash2, Send, Bot, Sparkles,
  File, FileText, Loader2, LogOut, X, Plus,
  MessageSquare, PenLine, NotebookPen, PanelLeftClose, PanelLeft
} from 'lucide-react';

import Logo from '../components/Logo';
import InteractiveBackground from '../components/InteractiveBackground';

const EMPTY_STATE_TIPS = [
  'Try "Summarize the key findings from chapter 3"',
  'Try "What are the main conclusions of this paper?"',
  'Try "Compare the methodologies across all documents"',
  'Try "List all dates and deadlines mentioned"',
];

export default function Dashboard() {
  const [documents, setDocuments]       = useState([]);
  const [messages, setMessages]         = useState([]);
  const [input, setInput]               = useState('');
  const [isUploading, setIsUploading]   = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [deletingId, setDeletingId]     = useState(null);
  const [user, setUser]                 = useState(null);
  const [tipIdx]                        = useState(() => Math.floor(Math.random() * EMPTY_STATE_TIPS.length));

  // ── Chat history state ──
  const [chatList, setChatList]         = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [deletingChatId, setDeletingChatId] = useState(null);

  // ── Text note modal state ──
  const [isNoteModalOpen, setNoteModalOpen] = useState(false);
  const [noteTitle, setNoteTitle]           = useState('');
  const [noteContent, setNoteContent]       = useState('');
  const [isSavingNote, setIsSavingNote]     = useState(false);
  const [noteError, setNoteError]           = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef   = useRef(null);
  const navigate       = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }
    fetchDocuments();
    fetchUser();
    fetchChatList();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatLoading]);

  const getHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });
  const handleLogout = () => { localStorage.removeItem('token'); navigate('/'); };

  const API = import.meta.env.VITE_API_URL;

  /* ════════════════════════════
     USER & DOCUMENTS (unchanged)
  ════════════════════════════ */
  const fetchUser = async () => {
    try {
      const res = await fetch(`${API}/api/auth/me`, { headers: getHeaders() });
      if (res.ok) setUser(await res.json());
    } catch {}
  };

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`${API}/api/documents`, { headers: getHeaders() });
      if (res.status === 401) { handleLogout(); return; }
      setDocuments(await res.json());
    } catch (err) { console.error(err); }
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setIsUploading(true);
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('pdfs', f));
    try {
      const res = await fetch(`${API}/api/upload`, {
        method: 'POST', headers: getHeaders(), body: formData,
      });
      if (res.status === 401) return handleLogout();
      if (res.ok) fetchDocuments();
    } catch (err) { console.error(err); }
    finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      const res = await fetch(`${API}/api/documents/${id}`, {
        method: 'DELETE', headers: getHeaders(),
      });
      if (res.status === 401) return handleLogout();
      if (res.ok) fetchDocuments();
    } catch (err) { console.error(err); }
    finally { setDeletingId(null); }
  };

  /* ════════════════════════════
     TEXT NOTE FUNCTIONS
  ════════════════════════════ */
  const handleSaveNote = async () => {
    if (!noteTitle.trim() || !noteContent.trim()) return;
    setIsSavingNote(true);
    setNoteError(null);
    try {
      const res = await fetch(`${API}/api/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({ title: noteTitle.trim(), content: noteContent.trim() }),
      });
      if (res.status === 401) return handleLogout();
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to save note');
      }
      // Success — close modal, reset fields, refresh docs
      setNoteModalOpen(false);
      setNoteTitle('');
      setNoteContent('');
      fetchDocuments();
    } catch (err) {
      setNoteError(err.message);
    } finally {
      setIsSavingNote(false);
    }
  };

  /* ════════════════════════════
     CHAT HISTORY FUNCTIONS
  ════════════════════════════ */
  const fetchChatList = async () => {
    try {
      const res = await fetch(`${API}/api/chats`, { headers: getHeaders() });
      if (res.status === 401) { handleLogout(); return; }
      if (res.ok) setChatList(await res.json());
    } catch (err) { console.error(err); }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
  };

  const handleLoadChat = async (chatId) => {
    if (chatId === activeChatId) return;
    try {
      const res = await fetch(`${API}/api/chats/${chatId}`, { headers: getHeaders() });
      if (res.status === 401) { handleLogout(); return; }
      if (!res.ok) return;
      const chat = await res.json();
      setActiveChatId(chat._id);
      setMessages(chat.messages.map((m) => ({ role: m.role, content: m.content })));
      // Close sidebar on mobile after selecting
      setSidebarOpen(false);
    } catch (err) { console.error(err); }
  };

  const handleDeleteChat = async (chatId) => {
    setDeletingChatId(chatId);
    try {
      const res = await fetch(`${API}/api/chats/${chatId}`, {
        method: 'DELETE', headers: getHeaders(),
      });
      if (res.status === 401) return handleLogout();
      if (res.ok) {
        setChatList((prev) => prev.filter((c) => c._id !== chatId));
        // If we deleted the active chat, reset to new chat
        if (activeChatId === chatId) {
          setActiveChatId(null);
          setMessages([]);
        }
      }
    } catch (err) { console.error(err); }
    finally { setDeletingChatId(null); }
  };

  /* ════════════════════════════
     SEND MESSAGE (with chatId)
  ════════════════════════════ */
  const handleSend = async () => {
    if (!input.trim() || isChatLoading) return;
    const userMsg = { role: 'user', content: input };
    setMessages((p) => [...p, userMsg]);
    setInput('');
    setIsChatLoading(true);
    try {
      const res = await fetch(`${API}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({ message: userMsg.content, chatId: activeChatId }),
      });
      if (res.status === 401) return handleLogout();
      const data = await res.json();
      setMessages((p) => [...p, { role: 'ai', content: data.answer }]);

      // If this was a new chat, capture the chatId
      if (!activeChatId && data.chatId) {
        setActiveChatId(data.chatId);
      }

      // Refresh chat list to show updated/new entry
      fetchChatList();
    } catch {
      setMessages((p) => [...p, { role: 'ai', content: 'Connection error. Please try again.' }]);
    } finally { setIsChatLoading(false); }
  };

  const initials = user?.name?.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() ?? '?';


  return (
    <div className="flex h-screen bg-transparent text-[#e2e8f0] overflow-hidden relative">
      <InteractiveBackground />

      {/* ─── SIDEBAR BACKDROP (mobile) ─── */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ════════════════════
          SIDEBAR
      ════════════════════ */}
      <aside
        className={[
          'fixed lg:static inset-y-0 left-0 z-30 flex flex-col sidebar',
          'transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'w-0 overflow-hidden lg:w-0' : 'w-[260px]',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
        style={{ minWidth: sidebarCollapsed ? 0 : undefined }}
      >
        {/* Logo */}
        <div className="flex items-center h-[60px] px-4 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <Logo size="sm" />
        </div>

        {/* ── New Chat Button ── */}
        <div className="px-3 pt-4 pb-2 flex-shrink-0">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-[13px] font-semibold transition-all duration-200"
            style={{
              background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(79,70,229,0.15))',
              border: '1px solid rgba(124,58,237,0.3)',
              color: '#c4b5fd',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'linear-gradient(135deg, rgba(124,58,237,0.25), rgba(79,70,229,0.25))';
              e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(79,70,229,0.15))';
              e.currentTarget.style.borderColor = 'rgba(124,58,237,0.3)';
            }}
          >
            <PenLine className="w-3.5 h-3.5" /> New Chat
          </button>
        </div>

        {/* ── Chat List ── */}
        <div className="px-3 pb-2 flex-shrink-0">
          <p className="sidebar-section-label">Chats · {chatList.length}</p>
        </div>
        <div className="scrollbar-none px-3 pb-2 flex-shrink-0"
          style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '3px' }}>

          {chatList.length === 0 && (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              padding: '16px 8px', textAlign: 'center', borderRadius: '10px',
              border: '1px dashed rgba(255,255,255,0.07)',
            }}>
              <MessageSquare style={{ width: '14px', height: '14px', marginBottom: '4px', color: 'rgba(255,255,255,0.1)' }} />
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.18)', margin: 0 }}>No conversations yet</p>
            </div>
          )}

          {chatList.map((chat) => (
            <div
              key={chat._id}
              className={`chat-item chat-slide-in ${activeChatId === chat._id ? 'active' : ''}`}
              onClick={() => handleLoadChat(chat._id)}
            >
              <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" style={{ color: activeChatId === chat._id ? '#a78bfa' : 'rgba(255,255,255,0.35)' }} />
              <span className="text-xs truncate flex-1">{chat.title}</span>
              <button
                className="chat-delete"
                onClick={(e) => { e.stopPropagation(); handleDeleteChat(chat._id); }}
                disabled={deletingChatId === chat._id}
              >
                {deletingChatId === chat._id
                  ? <Loader2 className="w-3 h-3 spin" style={{ color: '#f87171' }} />
                  : <Trash2 className="w-3 h-3" />}
              </button>
            </div>
          ))}
        </div>

        {/* ── Divider ── */}
        <div className="mx-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />

        {/* ── Knowledge Base section ── */}
        <div className="flex-1 overflow-y-auto scrollbar-none px-3 pt-3 pb-3">
          <p className="sidebar-section-label">Knowledge Base · {documents.length}</p>

          {/* Add buttons */}
          <div style={{ display: 'flex', gap: '5px', marginBottom: '8px' }}>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                padding: '7px 0', borderRadius: '8px', fontSize: '11px', fontWeight: 600,
                background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.18)',
                color: '#a78bfa', cursor: 'pointer', transition: 'all 0.15s',
                opacity: isUploading ? 0.4 : 1,
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.16)'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.35)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.08)'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.18)'; }}
            >
              {isUploading
                ? <><Loader2 style={{ width: '11px', height: '11px' }} className="spin" /> Indexing…</>
                : <><UploadCloud style={{ width: '11px', height: '11px' }} /> PDF</>}
            </button>
            <button
              onClick={() => { setNoteModalOpen(true); setNoteError(null); }}
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                padding: '7px 0', borderRadius: '8px', fontSize: '11px', fontWeight: 600,
                background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)',
                color: '#60a5fa', cursor: 'pointer', transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.14)'; e.currentTarget.style.borderColor = 'rgba(59,130,246,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.06)'; e.currentTarget.style.borderColor = 'rgba(59,130,246,0.15)'; }}
            >
              <NotebookPen style={{ width: '11px', height: '11px' }} /> Note
            </button>
          </div>
          <input ref={fileInputRef} type="file" multiple accept=".pdf" className="hidden" onChange={handleFileUpload} />

          {documents.length === 0 && !isUploading && (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              padding: '20px 8px', textAlign: 'center', borderRadius: '10px',
              border: '1px dashed rgba(255,255,255,0.07)',
            }}>
              <BrainCircuit style={{ width: '16px', height: '16px', marginBottom: '6px', color: 'rgba(255,255,255,0.1)' }} />
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.18)', margin: 0, lineHeight: 1.4 }}>
                Upload PDFs or add text notes to build<br/>your knowledge base
              </p>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {documents.map((doc) => (
              <div key={doc._id}
                className="group"
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '7px 10px', borderRadius: '8px', cursor: 'default',
                  border: '1px solid rgba(255,255,255,0.05)',
                  background: 'rgba(255,255,255,0.025)',
                  transition: 'background 0.15s, border-color 0.15s',
                  color: 'rgba(226,232,240,0.6)',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.025)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; }}
              >
                {doc.docType === 'text'
                  ? <FileText style={{ width: '14px', height: '14px', flexShrink: 0, color: '#60a5fa' }} />
                  : <File style={{ width: '14px', height: '14px', flexShrink: 0, color: '#a78bfa' }} />
                }
                <span style={{ fontSize: '11px', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.originalName}</span>
                <span style={{
                  fontSize: '8px', fontWeight: 700, flexShrink: 0, letterSpacing: '0.06em',
                  padding: '2px 6px', borderRadius: '4px',
                  ...(doc.docType === 'text'
                    ? { color: '#60a5fa', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.18)' }
                    : { color: '#a78bfa', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.18)' }
                  ),
                }}>{doc.docType === 'text' ? 'TXT' : 'PDF'}</span>
                <button
                  onClick={() => handleDelete(doc._id)}
                  disabled={deletingId === doc._id}
                  className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-150"
                  style={{ color: 'rgba(255,255,255,0.2)', background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.2)'}
                >
                  {deletingId === doc._id
                    ? <Loader2 style={{ width: '12px', height: '12px', color: '#f87171' }} className="spin" />
                    : <Trash2 style={{ width: '12px', height: '12px' }} />}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* User */}
        <div className="flex-shrink-0 px-3 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3 px-1">
            {user?.avatar
              ? <img src={user.avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
              : (
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-[11px] font-bold"
                  style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.35)', color: '#c4b5fd' }}>
                  {initials}
                </div>
              )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.name ?? '—'}</p>
              <p className="text-[10px] truncate" style={{ color: 'rgba(255,255,255,0.25)' }}>{user?.email ?? ''}</p>
            </div>
            <button onClick={handleLogout} title="Sign out"
              className="flex-shrink-0 transition-colors"
              style={{ color: 'rgba(255,255,255,0.2)' }}
              onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.2)'}>
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* ════════════════════
          MAIN PANEL
      ════════════════════ */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative z-10">

        {/* Topbar */}
        <header className="flex items-center gap-3 h-[60px] px-5 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(7,7,10,0.8)', backdropFilter: 'blur(12px)' }}>
          {/* Sidebar toggle — always visible */}
          <button
            onClick={() => sidebarCollapsed ? setSidebarCollapsed(false) : (window.innerWidth >= 1024 ? setSidebarCollapsed(true) : setSidebarOpen(v => !v))}
            title={sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
            style={{ color: 'rgba(255,255,255,0.3)', width: '32px', height: '32px', borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
            onMouseEnter={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; e.currentTarget.style.background = 'transparent'; }}
          >
            {sidebarCollapsed ? <PanelLeft className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
          </button>

          {/* Brand label */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '8px',
              background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Bot style={{ width: '15px', height: '15px', color: '#a78bfa' }} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.7)', letterSpacing: '-0.01em' }}>NeuralVault Agent</span>
          </div>

          {/* Doc count badge */}
          {documents.length > 0 && (
            <span className="ml-auto text-[11px] font-medium px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', color: '#c4b5fd' }}>
              {documents.length} doc{documents.length !== 1 ? 's' : ''} indexed
            </span>
          )}
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto scrollbar-none">
          <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">

            {messages.length === 0 && (
              <div className="flex flex-col items-center text-center pt-20 pb-8 fade-up-1">
                {/* Glowing bot icon */}
                <div className="relative mb-6">
                  <div className="absolute inset-0 rounded-full"
                    style={{ background: 'rgba(124,58,237,0.3)', filter: 'blur(24px)', transform: 'scale(1.2)' }} />
                  <div className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)' }}>
                    <Bot className="w-8 h-8" style={{ color: '#a78bfa' }} strokeWidth={1.5} />
                  </div>
                </div>

                <h2 className="text-xl font-bold text-white mb-2">
                  {documents.length === 0 ? 'Add knowledge to begin' : 'Ask anything'}
                </h2>
                <p className="text-sm mb-6 max-w-xs leading-relaxed" style={{ color: 'rgba(226,232,240,0.4)' }}>
                  {documents.length === 0
                    ? 'Upload PDFs or add text notes. The AI will index and answer questions across all of them.'
                    : 'Your knowledge base is indexed and ready. Ask a question or try a suggestion below.'}
                </p>

                {documents.length > 0 && (
                  <button
                    onClick={() => setInput(EMPTY_STATE_TIPS[tipIdx].replace(/^Try "|"$/g, '').slice(1, -1))}
                    className="flex items-center gap-2 text-[13px] font-medium px-4 py-2.5 rounded-xl transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'rgba(226,232,240,0.55)',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.07)'; e.currentTarget.style.color='rgba(226,232,240,0.85)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.04)'; e.currentTarget.style.color='rgba(226,232,240,0.55)'; }}
                  >
                    <Sparkles className="w-3.5 h-3.5" style={{ color: '#a78bfa' }} />
                    {EMPTY_STATE_TIPS[tipIdx]}
                  </button>
                )}
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} fade-up-1`}>

                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-bold overflow-hidden ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-violet-600 to-indigo-500'
                    : ''
                }`}
                  style={msg.role === 'ai' ? {
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#a78bfa',
                  } : {}}
                >
                  {msg.role === 'user'
                    ? (user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" alt="u" /> : <span className="text-white">{initials}</span>)
                    : <Bot className="w-4 h-4" />
                  }
                </div>

                {/* Bubble */}
                <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-[14.5px] leading-relaxed ${
                  msg.role === 'user' ? 'bubble-user rounded-tr-sm' : 'bubble-ai rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isChatLoading && (
              <div className="flex gap-3 fade-up-1">
                <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#a78bfa' }}>
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bubble-ai rounded-tl-sm px-5 py-4 flex items-center gap-1.5">
                  {[0, 160, 320].map((d) => (
                    <div key={d} className="w-1.5 h-1.5 rounded-full bounce"
                      style={{ background: 'rgba(167,139,250,0.6)', animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input bar */}
        <div className="flex-shrink-0 px-4 pb-5 pt-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(7,7,10,0.9)' }}>
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 rounded-2xl px-4 py-2 transition-all duration-200"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
              }}
              onFocusCapture={e => e.currentTarget.style.borderColor = 'rgba(139,92,246,0.4)'}
              onBlurCapture={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="Ask anything about your documents…"
                className="flex-1 bg-transparent border-none outline-none text-[14.5px] py-2.5"
                style={{ color: '#e2e8f0', caretColor: '#a78bfa' }}
                disabled={isChatLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isChatLoading}
                className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', boxShadow: '0 0 16px rgba(124,58,237,0.4)' }}
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
            <p className="text-center text-[11px] mt-2" style={{ color: 'rgba(255,255,255,0.15)' }}>
              Enter to send · NeuralVault isolates your data per account
            </p>
          </div>
        </div>
      </div>

      {/* ════════════════════
          TEXT NOTE MODAL
      ════════════════════ */}
      {isNoteModalOpen && (
        <div
          className="note-modal-overlay"
          onClick={() => { if (!isSavingNote) { setNoteModalOpen(false); setNoteError(null); } }}
        >
          <div
            className="note-modal-card"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <NotebookPen style={{ width: '18px', height: '18px', color: '#60a5fa' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', margin: 0 }}>Add Text Note</h3>
                  <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', margin: 0 }}>Saved to your knowledge base for AI queries</p>
                </div>
              </div>
              <button
                onClick={() => { if (!isSavingNote) { setNoteModalOpen(false); setNoteError(null); } }}
                style={{ color: 'rgba(255,255,255,0.25)', background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.25)'}
              >
                <X style={{ width: '18px', height: '18px' }} />
              </button>
            </div>

            {/* Error */}
            {noteError && (
              <div style={{
                padding: '10px 14px', borderRadius: '10px', marginBottom: '14px',
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                color: '#f87171', fontSize: '13px', fontWeight: 500,
              }}>
                {noteError}
              </div>
            )}

            {/* Title */}
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'rgba(226,232,240,0.5)', marginBottom: '6px', letterSpacing: '0.04em' }}>TITLE</label>
              <input
                type="text"
                value={noteTitle}
                onChange={e => setNoteTitle(e.target.value)}
                placeholder="e.g. Meeting notes, Research findings…"
                disabled={isSavingNote}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '10px',
                  fontSize: '14px', fontFamily: 'Inter, sans-serif', color: '#e2e8f0',
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  outline: 'none', transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
            </div>

            {/* Content */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'rgba(226,232,240,0.5)', marginBottom: '6px', letterSpacing: '0.04em' }}>CONTENT</label>
              <textarea
                value={noteContent}
                onChange={e => setNoteContent(e.target.value)}
                placeholder="Paste or type your text here. This will be chunked, embedded, and indexed — just like a PDF."
                disabled={isSavingNote}
                rows={8}
                style={{
                  width: '100%', padding: '12px 14px', borderRadius: '10px',
                  fontSize: '14px', fontFamily: 'Inter, sans-serif', color: '#e2e8f0',
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  outline: 'none', resize: 'vertical', minHeight: '140px', lineHeight: '1.6',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => { if (!isSavingNote) { setNoteModalOpen(false); setNoteError(null); } }}
                disabled={isSavingNote}
                style={{
                  padding: '10px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
                  color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNote}
                disabled={!noteTitle.trim() || !noteContent.trim() || isSavingNote}
                style={{
                  padding: '10px 24px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
                  color: '#fff', background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                  border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                  boxShadow: '0 4px 20px rgba(59,130,246,0.35)',
                  opacity: (!noteTitle.trim() || !noteContent.trim() || isSavingNote) ? 0.4 : 1,
                  transition: 'all 0.2s',
                }}
              >
                {isSavingNote
                  ? <><Loader2 className="spin" style={{ width: '14px', height: '14px' }} /> Indexing…</>
                  : <><Sparkles style={{ width: '14px', height: '14px' }} /> Save to Vault</>
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
