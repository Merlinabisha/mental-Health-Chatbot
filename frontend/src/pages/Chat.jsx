import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
    Send,
    LogOut,
    ShieldAlert,
    User,
    Bot,
    Plus,
    History,
    Settings,
    Menu,
    MessageCircle,
    ChevronLeft,
    Clock,
    Lock,
    Trash2,
    Heart,
    Shield,
    FileText,
    X,
    Loader
} from 'lucide-react';

const Chat = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Report State
    const [showReport, setShowReport] = useState(false);
    const [reportContent, setReportContent] = useState('');
    const [reportLoading, setReportLoading] = useState(false);

    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        fetchSessions();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchSessions = async () => {
        try {
            const res = await api.get('/chat/sessions');
            setSessions(res.data);
        } catch (err) {
            console.error("Failed to fetch sessions", err);
        }
    };

    const loadSession = async (sessionId) => {
        setLoading(true);
        setCurrentSessionId(sessionId);
        try {
            const res = await api.get(`/chat/history?session_id=${sessionId}`);
            const history = res.data.map(msg => ([
                { role: 'user', content: msg.user_message || '', timestamp: msg.timestamp },
                { role: 'bot', content: msg.bot_response || '', timestamp: msg.timestamp, safety: msg.safety_triggered }
            ])).flat();
            setMessages(history);
        } catch (err) {
            console.error("Failed to load session", err);
        } finally {
            setLoading(false);
        }
    };

    const startNewChat = () => {
        setMessages([]);
        setCurrentSessionId(null);
        setInput('');
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = { role: 'user', content: input, timestamp: new Date().toISOString() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const res = await api.post('/chat/send', {
                message: input,
                session_id: currentSessionId
            });

            if (!currentSessionId) {
                setCurrentSessionId(res.data.session_id);
                fetchSessions(); // Refresh session list
            }

            const botMsg = {
                role: 'bot',
                content: res.data.response || 'No response from AI',
                timestamp: new Date().toISOString(),
                safety: res.data.safety_triggered || false
            };
            setMessages(prev => [...prev, botMsg]);
        } catch (err) {
            console.error("Chat send error:", err);
            const errorMsg = {
                role: 'bot',
                content: "I'm sorry, I'm having trouble responding right now. Please try again.",
                timestamp: new Date().toISOString(),
                safety: true
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    const handleGetReport = async () => {
        setShowReport(true);
        setReportLoading(true);
        try {
            const res = await api.get('/chat/report');
            setReportContent(res.data.report || "No report could be generated.");
        } catch (err) {
            console.error("Report fetch error:", err);
            setReportContent("Failed to generate report. Please try again later.");
        } finally {
            setReportLoading(false);
        }
    };

    const SidebarItem = ({ icon: Icon, label, onClick, active, subtext }) => (
        <button
            onClick={onClick}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${active
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                }`}
        >
            <div className="flex-shrink-0">
                <Icon size={18} />
            </div>
            <div className="flex-1 text-left truncate">
                <p className="text-sm font-bold truncate">{label}</p>
                {subtext && <p className={`text-[10px] ${active ? 'text-white/60' : 'text-gray-500'}`}>{subtext}</p>}
            </div>
        </button>
    );

    return (
        <div className="flex h-screen bg-gray-950 text-white font-sans overflow-hidden">
            {/* Sidebar */}
            <aside
                className={`flex flex-col bg-gray-900 border-r border-gray-800 transition-all duration-500 z-30 ${sidebarOpen ? 'w-80' : 'w-0'
                    } relative`}
            >
                <div className={`flex flex-col h-full ${sidebarOpen ? 'opacity-100' : 'opacity-0'} whitespace-nowrap overflow-hidden transition-opacity duration-300`}>
                    {/* Sidebar Header */}
                    <div className="p-6 border-b border-gray-800 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                                <Heart size={20} className="text-white fill-white/20" />
                            </div>
                            <div>
                                <h1 className="text-lg font-black tracking-tighter">MINDEASE</h1>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">User Dashboard</p>
                            </div>
                        </div>
                    </div>

                    {/* New Chat Button */}
                    <div className="px-4 pt-6 pb-2 space-y-3">
                        <button
                            onClick={startNewChat}
                            className="w-full flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 py-3 rounded-xl shadow-lg shadow-indigo-500/10 transition-all active:scale-95 group font-bold"
                        >
                            <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                            <span>New Support Chat</span>
                        </button>

                        <button
                            onClick={handleGetReport}
                            className="w-full flex items-center justify-center space-x-2 bg-gray-800 hover:bg-gray-700 py-3 rounded-xl border border-gray-700 hover:border-indigo-500/50 transition-all active:scale-95 group font-bold text-gray-300 hover:text-white"
                        >
                            <FileText size={18} className="text-emerald-500" />
                            <span>Weekly Report</span>
                        </button>
                    </div>

                    {/* Chat History */}
                    <div className="flex-1 overflow-y-auto px-4 space-y-2 custom-scrollbar pb-6">
                        <div className="flex items-center space-x-2 px-2 mb-4">
                            <History size={14} className="text-gray-500" />
                            <span className="text-xs font-black uppercase tracking-widest text-gray-500">Old Conversations</span>
                        </div>

                        {sessions.length > 0 ? sessions.map(session => (
                            <SidebarItem
                                key={session._id}
                                icon={MessageCircle}
                                label={session.last_message || "Empty Conversation"}
                                subtext={new Date(session.timestamp).toLocaleDateString()}
                                active={currentSessionId === session._id}
                                onClick={() => loadSession(session._id)}
                            />
                        )) : (
                            <div className="text-center py-10 opacity-20">
                                <MessageCircle size={40} className="mx-auto mb-2" />
                                <p className="text-xs italic">No history yet</p>
                            </div>
                        )}
                    </div>

                    {/* Sidebar Footer */}
                    <div className="p-4 bg-gray-950/50 border-t border-gray-800 space-y-1">
                        <SidebarItem icon={Settings} label="Privacy & Settings" active={false} onClick={() => { }} />
                        {user?.role === 'admin' && (
                            <SidebarItem icon={Shield} label="Admin Control Panel" active={false} onClick={() => navigate('/admin')} />
                        )}
                        <SidebarItem
                            icon={LogOut}
                            label="Sign Out"
                            active={false}
                            onClick={logout}
                            className="text-red-400 hover:bg-red-500/10"
                        />
                    </div>
                </div>

                {/* Sidebar Toggle Button (Floating) */}
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="absolute -right-12 top-6 w-10 h-10 bg-gray-900 border border-gray-800 rounded-xl flex items-center justify-center text-gray-500 hover:text-white hover:border-indigo-500/50 shadow-2xl transition-all"
                >
                    {sidebarOpen ? <ChevronLeft size={20} /> : <Menu size={20} />}
                </button>
            </aside>

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col relative">
                {/* Visual Background Details */}
                <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-indigo-600/5 blur-[120px] rounded-full -z-10"></div>

                {/* Chat Header */}
                <header className="px-8 py-5 border-b border-gray-800 bg-gray-950/50 backdrop-blur-md flex items-center justify-between z-20">
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <div className="w-12 h-12 bg-gray-800 rounded-2xl flex items-center justify-center border border-gray-700 shadow-inner">
                                <Bot size={28} className="text-indigo-400" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-gray-950 rounded-full"></div>
                        </div>
                        <div>
                            <h2 className="text-lg font-black tracking-tight leading-none mb-1">MindEase AI</h2>
                            <p className="text-xs text-gray-500 flex items-center">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-2"></span>
                                Online & Listening
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4 text-xs font-bold uppercase tracking-widest text-gray-500">
                        <span className="flex items-center space-x-2">
                            <Lock size={12} className="text-indigo-500" />
                            <span>End-to-End Private</span>
                        </span>
                    </div>
                </header>

                {/* Messages Container */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scrollbar relative z-10">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto animate-in fade-in duration-1000">
                            <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center mb-8 border border-indigo-500/20 shadow-2xl shadow-indigo-500/5">
                                <MessageCircle size={40} className="text-indigo-500" />
                            </div>
                            <h3 className="text-2xl font-black mb-4">Hello, {user?.username}</h3>
                            <p className="text-gray-500 leading-relaxed text-sm">
                                I'm here to provide a safe space for your thoughts.
                                <br />How are you feeling today?
                            </p>
                        </div>
                    ) : (
                        messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
                                <div className={`max-w-[85%] lg:max-w-[70%] flex items-start space-x-4 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                                    <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center border ${msg.role === 'user'
                                        ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white border-indigo-400/30'
                                        : (msg.safety ? 'bg-amber-900/50 text-amber-500 border-amber-500/30' : 'bg-gray-800 text-gray-400 border-gray-700')
                                        } shadow-lg shadow-black/20`}>
                                        {msg.role === 'user' ? <User size={18} /> : (msg.safety ? <ShieldAlert size={18} /> : <Bot size={18} />)}
                                    </div>
                                    <div className="space-y-2">
                                        <div className={`px-6 py-4 rounded-[2rem] shadow-2xl ${msg.role === 'user'
                                            ? 'bg-gray-800 text-gray-100 rounded-tr-none border border-gray-700/50'
                                            : (msg.safety
                                                ? 'bg-amber-950/20 border border-amber-500/30 text-amber-200/90 rounded-tl-none'
                                                : 'bg-white/5 backdrop-blur-sm text-gray-200 border border-white/5 rounded-tl-none')
                                            }`}>
                                            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                        </div>
                                        <div className={`flex items-center space-x-2 text-[9px] font-black uppercase tracking-widest text-gray-600 ${msg.role === 'user' ? 'justify-end pr-2' : 'pl-2'}`}>
                                            <Clock size={10} />
                                            <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    {loading && (
                        <div className="flex justify-start animate-in fade-in duration-300">
                            <div className="flex items-start space-x-4">
                                <div className="w-10 h-10 rounded-2xl bg-gray-800 text-gray-400 border border-gray-700 flex items-center justify-center">
                                    <Bot size={18} />
                                </div>
                                <div className="bg-white/5 border border-white/5 px-6 py-4 rounded-[2rem] rounded-tl-none">
                                    <div className="flex space-x-1.5">
                                        <div className="w-2 h-2 bg-indigo-500/40 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-indigo-500/60 rounded-full animate-bounce delay-75"></div>
                                        <div className="w-2 h-2 bg-indigo-500/80 rounded-full animate-bounce delay-150"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Guard/Area */}
                <footer className="p-6 md:p-8 bg-gradient-to-t from-gray-950/80 to-transparent z-20">
                    <div className="max-w-4xl mx-auto">
                        <form onSubmit={handleSend} className="relative group transition-all duration-300">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Share your thoughts anonymously..."
                                className="w-full bg-gray-900/60 backdrop-blur-xl border border-gray-800 hover:border-gray-700 rounded-[2rem] pl-8 pr-20 py-5 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all placeholder-gray-600 shadow-2xl"
                                disabled={loading}
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                className="absolute right-3 top-2 bottom-2 w-14 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-20 disabled:cursor-not-allowed rounded-[1.5rem] flex items-center justify-center transition-all shadow-lg active:scale-90 group-hover:shadow-indigo-500/20"
                            >
                                <Send size={20} className="text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </button>
                        </form>
                        <p className="text-center text-[9px] text-gray-600 mt-6 font-black uppercase tracking-[0.2em]">
                            <span className="text-indigo-500/50 mr-2">●</span> Secure Support Space <span className="text-indigo-500/50 mx-2">●</span> Private Session
                        </p>
                    </div>
                </footer>
            </main>

            {/* Report Modal */}
            {
                showReport && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="bg-gray-900 border border-gray-700 w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
                            {/* Modal Header */}
                            <div className="p-6 border-b border-gray-800 flex items-center justify-between bg-gray-950/50">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
                                        <FileText size={20} className="text-emerald-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black">Weekly Mental Health Report</h3>
                                        <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Your Empathy Analysis</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowReport(false)}
                                    className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            {/* Modal Content */}
                            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar text-gray-300 leading-relaxed bg-gray-900/50">
                                {reportLoading ? (
                                    <div className="flex flex-col items-center justify-center h-40 space-y-4">
                                        <Loader size={32} className="text-indigo-500 animate-spin" />
                                        <p className="text-sm font-medium text-gray-400 animate-pulse">Generating your personalized report...</p>
                                    </div>
                                ) : (
                                    <div className="whitespace-pre-wrap space-y-4 font-light">
                                        {reportContent}
                                    </div>
                                )}
                            </div>

                            {/* Modal Footer */}
                            <div className="p-4 border-t border-gray-800 bg-gray-950/50 text-center">
                                <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">
                                    Private & Confidential • AI Generated
                                </p>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default Chat;
