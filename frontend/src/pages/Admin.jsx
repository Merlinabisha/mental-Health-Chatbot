import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
    Users,
    MessageSquare,
    MessageCircle,
    AlertTriangle,
    Trash2,
    ArrowLeft,
    Search,
    UserCircle,
    Calendar,
    Shield,
    ShieldCheck,
    LayoutDashboard,
    LogOut,
    TrendingUp,
    TrendingDown,
    Clock,
    Filter,
    X,
    ChevronRight
} from 'lucide-react';

const Admin = () => {
    const [users, setUsers] = useState([]);
    const [activities, setActivities] = useState([]);
    const [stats, setStats] = useState({ total_users: 0, user_trend: 0, total_chats: 0, safety_incidents: 0 });
    const [incidents, setIncidents] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'users', 'safety', 'activities'
    const { logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [activeTab, startDate, endDate]); // Refetch when tab or filters change

    // Debounced Search Effect
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchData();
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = {
                search: searchTerm,
                start_date: startDate,
                end_date: endDate
            };

            const [usersRes, statsRes, incidentsRes, activitiesRes] = await Promise.all([
                api.get('/admin/users', { params }),
                api.get('/admin/stats'),
                api.get('/admin/incidents'),
                api.get('/admin/activities', { params })
            ]);

            setUsers(usersRes.data);
            setStats(statsRes.data);
            setIncidents(incidentsRes.data);
            setActivities(activitiesRes.data);
        } catch (err) {
            console.error("Failed to fetch admin data", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
            try {
                await api.delete(`/admin/users/${id}`);
                fetchData();
            } catch (err) {
                alert("Failed to delete user");
            }
        }
    };

    const clearFilters = () => {
        setStartDate('');
        setEndDate('');
        setSearchTerm('');
    };

    const SidebarItem = ({ id, label, icon: Icon, active }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${active
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
                }`}
        >
            <Icon size={20} />
            <span className="font-medium text-sm">{label}</span>
        </button>
    );

    if (loading && users.length === 0 && activities.length === 0) {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 flex font-sans selection:bg-indigo-500/30">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-900/50 backdrop-blur-xl border-r border-gray-800 flex flex-col sticky top-0 h-screen shrink-0 z-30">
                <div className="p-6">
                    <div className="flex items-center space-x-3 mb-8">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Shield size={20} className="text-white" />
                        </div>
                        <div>
                            <h2 className="font-bold text-lg leading-tight">MindEase</h2>
                            <p className="text-[10px] text-gray-500 tracking-widest uppercase font-bold text-xs">Control Center</p>
                        </div>
                    </div>

                    <nav className="space-y-1.5">
                        <SidebarItem id="dashboard" label="Dashboard" icon={LayoutDashboard} active={activeTab === 'dashboard'} />
                        <SidebarItem id="users" label="User Registry" icon={Users} active={activeTab === 'users'} />
                        <SidebarItem id="activities" label="System Logs" icon={Clock} active={activeTab === 'activities'} />
                        <SidebarItem id="safety" label="Safety Alerts" icon={AlertTriangle} active={activeTab === 'safety'} />
                    </nav>
                </div>

                <div className="mt-auto p-6 space-y-3 border-t border-gray-800/50">
                    <button
                        onClick={() => navigate('/')}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 transition-all font-medium text-sm"
                    >
                        <ArrowLeft size={18} />
                        <span>Back to App</span>
                    </button>
                    <button
                        onClick={logout}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all font-medium text-sm"
                    >
                        <LogOut size={18} />
                        <span>Terminate Session</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-x-hidden">
                {/* Global Header & Search */}
                <header className="bg-gray-950/80 backdrop-blur-xl border-b border-gray-800 sticky top-0 z-20 px-8 py-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center space-x-4">
                            <div className="relative group flex-1 min-w-[320px]">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-500 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search users, emails, or actions..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-gray-900/50 border border-gray-800 rounded-2xl pl-12 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all w-full placeholder:text-gray-600"
                                />
                            </div>

                            <div className="flex items-center space-x-2 bg-gray-900/50 border border-gray-800 rounded-2xl p-1 px-3">
                                <Filter size={16} className="text-gray-500" />
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="bg-transparent border-none text-[10px] text-gray-300 focus:ring-0 w-28 uppercase"
                                />
                                <span className="text-gray-700 text-xs">to</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="bg-transparent border-none text-[10px] text-gray-300 focus:ring-0 w-28 uppercase"
                                />
                                {(startDate || endDate || searchTerm) && (
                                    <button onClick={clearFilters} className="p-1 hover:bg-gray-800 rounded-lg text-gray-500 hover:text-white transition-colors ml-2">
                                        <X size={14} />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="h-8 w-[1px] bg-gray-800 hidden lg:block"></div>
                            <div className="flex items-center space-x-3">
                                <span className="text-sm font-medium text-gray-400">Admin Mode</span>
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto">
                    {activeTab === 'dashboard' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {/* Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <StatCard
                                    title="Total Users"
                                    value={stats.total_users}
                                    trend={stats.user_trend}
                                    icon={<Users className="text-blue-400" size={24} />}
                                    gradient="from-blue-500/10 to-transparent"
                                    borderColor="border-blue-500/20"
                                />
                                <StatCard
                                    title="Active Chats"
                                    value={stats.total_chats}
                                    icon={<MessageCircle size={24} className="text-indigo-400" />}
                                    gradient="from-indigo-500/10 to-transparent"
                                    borderColor="border-indigo-500/20"
                                />
                                <StatCard
                                    title="Security Flags"
                                    value={stats.safety_incidents}
                                    icon={<AlertTriangle className="text-amber-400" size={24} />}
                                    gradient="from-amber-500/10 to-transparent"
                                    borderColor="border-amber-500/20"
                                />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Recent Activity Preivew */}
                                <div className="lg:col-span-2 bg-gray-900/40 backdrop-blur-md rounded-3xl border border-gray-800 overflow-hidden flex flex-col">
                                    <div className="p-6 border-b border-gray-800 flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-lg flex items-center space-x-2">
                                                <Clock size={20} className="text-indigo-400" />
                                                <span>Live Activity Log</span>
                                            </h3>
                                            <p className="text-xs text-gray-500 mt-1">Real-time system actions and events</p>
                                        </div>
                                        <button onClick={() => setActiveTab('activities')} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center group">
                                            Full Logs <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto">
                                        {activities.length > 0 ? activities.slice(0, 8).map(act => (
                                            <div key={act._id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-all border-b border-gray-800/30 last:border-0">
                                                <div className="flex items-center space-x-4">
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold ${act.action === 'login' ? 'bg-emerald-500/10 text-emerald-400' :
                                                        act.action === 'registration' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-gray-800 text-gray-400'
                                                        }`}>
                                                        {act.username.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center space-x-2">
                                                            <p className="text-sm font-bold">{act.username}</p>
                                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-500 uppercase font-black">{act.action}</span>
                                                        </div>
                                                        <p className="text-[10px] text-gray-500">{act.email}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] font-bold text-gray-400">{new Date(act.timestamp).toLocaleTimeString()}</p>
                                                    <p className="text-[10px] text-gray-600">{new Date(act.timestamp).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="flex-1 flex flex-col items-center justify-center p-12 text-gray-600">
                                                <Clock size={40} className="opacity-20 mb-4" />
                                                <p className="text-sm italic">No recent activities recorded</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Quick Insights */}
                                <div className="space-y-6">
                                    <div className="bg-indigo-600/10 rounded-3xl border border-indigo-500/20 p-8">
                                        <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center mb-6">
                                            <Shield size={24} className="text-indigo-400" />
                                        </div>
                                        <h3 className="text-xl font-bold mb-3">System Integrity</h3>
                                        <p className="text-sm text-gray-400 leading-relaxed mb-6">
                                            The safety engine is operational. Currently scanning 100% of encrypted message traffic for sensitive keywords and crisis patterns.
                                        </p>
                                        <div className="flex items-center space-x-4">
                                            <div className="flex -space-x-2">
                                                {[1, 2, 3].map(i => (
                                                    <div key={i} className="w-8 h-8 rounded-full bg-gray-800 border-2 border-gray-900 flex items-center justify-center text-[10px] font-bold overflow-hidden">
                                                        <UserCircle size={20} className="text-gray-600" />
                                                    </div>
                                                ))}
                                            </div>
                                            <span className="text-xs font-bold text-indigo-400">3 Admins Active</span>
                                        </div>
                                    </div>

                                    <div className="bg-amber-500/5 rounded-3xl border border-amber-500/10 p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <p className="text-xs font-black uppercase text-amber-500 tracking-widest">Alerts</p>
                                            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                        </div>
                                        <p className="text-sm font-medium text-amber-200/80 mb-2">Total Flags: {stats.safety_incidents}</p>
                                        <p className="text-[10px] text-amber-500/60 leading-tight italic">
                                            {stats.safety_incidents > 0
                                                ? "Immediate attention required in Safety Alerts tab."
                                                : "No critical crisis patterns detected in current sessions."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-black tracking-tight">User Registry</h2>
                                    <p className="text-sm text-gray-500">Authorized platform member index</p>
                                </div>
                            </div>

                            <div className="bg-gray-900/40 backdrop-blur-md rounded-3xl border border-gray-800 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-800/30">
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500">Subject</th>
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500">Identifier</th>
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500">Privileges</th>
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500 text-right">Administrative</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-800">
                                            {users.length > 0 ? users.map((u) => (
                                                <tr key={u._id} className="hover:bg-white/5 transition-all group">
                                                    <td className="px-6 py-5 whitespace-nowrap">
                                                        <div className="flex items-center space-x-4">
                                                            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-sm font-black border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
                                                                {u.username.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-gray-200">{u.username}</p>
                                                                <p className="text-[10px] text-gray-500 font-mono tracking-tighter uppercase">Joined {new Date(u.created_at).toLocaleDateString()}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap font-mono text-xs text-indigo-300/60">{u.email}</td>
                                                    <td className="px-6 py-5 whitespace-nowrap">
                                                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${u.role === 'admin'
                                                            ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                                                            : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                                                            }`}>
                                                            {u.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap text-right">
                                                        <button
                                                            onClick={() => handleDelete(u._id)}
                                                            disabled={u.role === 'admin'}
                                                            className={`p-2.5 rounded-xl transition-all ${u.role === 'admin'
                                                                ? 'text-gray-700 cursor-not-allowed'
                                                                : 'text-gray-500 hover:text-red-400 hover:bg-red-500/10'
                                                                }`}
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="4" className="px-6 py-20 text-center text-gray-600">
                                                        <div className="flex flex-col items-center">
                                                            <Users size={48} className="opacity-10 mb-4" />
                                                            <p className="italic">No platform members correspond to query</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'activities' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div>
                                <h2 className="text-2xl font-black tracking-tight">System Event Logs</h2>
                                <p className="text-sm text-gray-500">Comprehensive audit trail of all platform interactions</p>
                            </div>

                            <div className="bg-gray-900/40 backdrop-blur-md rounded-3xl border border-gray-800 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-800/30">
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500">Actor</th>
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500">Action Protocol</th>
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500">Timeline</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-800">
                                            {activities.length > 0 ? activities.map((act) => (
                                                <tr key={act._id} className="hover:bg-white/5 transition-all group">
                                                    <td className="px-6 py-5 whitespace-nowrap">
                                                        <div className="flex items-center space-x-4">
                                                            <div className="w-10 h-10 rounded-2xl bg-gray-800 flex items-center justify-center text-xs font-bold text-gray-500">
                                                                {act.username.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-gray-200">{act.username}</p>
                                                                <p className="text-[10px] text-gray-500">{act.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap">
                                                        <div className="flex items-center space-x-2">
                                                            <div className={`w-2 h-2 rounded-full ${act.action === 'login' ? 'bg-emerald-500' :
                                                                act.action === 'registration' ? 'bg-indigo-500' : 'bg-gray-500'
                                                                }`}></div>
                                                            <span className="text-xs font-black uppercase tracking-wider text-gray-300">{act.action}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap">
                                                        <div className="text-xs font-medium">
                                                            <span className="text-gray-200">{new Date(act.timestamp).toLocaleTimeString()}</span>
                                                            <span className="text-gray-600 ml-2 font-mono uppercase text-[10px]">{new Date(act.timestamp).toDateString()}</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="3" className="px-6 py-20 text-center text-gray-600">
                                                        <Clock size={48} className="opacity-10 mb-4 mx-auto" />
                                                        <p className="italic">Audit history matches 0 records</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'safety' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-2xl font-black tracking-tight">Security Alerts</h3>
                                    <p className="text-sm text-gray-500 italic">Flagged conversations requiring human oversight</p>
                                </div>
                                <div className="px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center space-x-3">
                                    <AlertTriangle size={18} className="text-amber-500 animate-pulse" />
                                    <span className="text-sm font-black text-amber-500 uppercase tracking-widest">{incidents.length} Flags</span>
                                </div>
                            </div>

                            <div className="bg-gray-900/40 backdrop-blur-md rounded-3xl border border-gray-800 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-800/30">
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500 w-1/3">Sensitive Input</th>
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500 w-1/3">Mitigation Response</th>
                                                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-500">Event Time</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-800">
                                            {incidents.length > 0 ? incidents.map((inc) => (
                                                <tr key={inc._id} className="hover:bg-white/5 transition-all">
                                                    <td className="px-6 py-5 text-sm leading-relaxed font-medium text-gray-300">
                                                        <div className="max-h-20 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-800 italic">
                                                            "{inc.user_message}"
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 text-sm text-amber-200/60 font-medium bg-amber-500/5">
                                                        <div className="max-h-20 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-amber-900/40">
                                                            {inc.bot_response}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap text-gray-500 text-[10px] font-black uppercase tracking-tighter">
                                                        {new Date(inc.timestamp).toLocaleString()}
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="3" className="px-6 py-20 text-center text-gray-600">
                                                        <ShieldCheck size={48} className="opacity-10 mb-4 mx-auto" />
                                                        <p className="italic">No critical safety triggers identified in current audit</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

const StatCard = ({ title, value, icon, gradient, borderColor, trend }) => (
    <div className={`p-8 bg-gray-900 border ${borderColor} rounded-[2.5rem] relative overflow-hidden group hover:scale-[1.02] transition-all duration-500 hover:shadow-2xl hover:shadow-gray-950/40`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-20 group-hover:opacity-40 transition-opacity`}></div>
        <div className="relative flex flex-col h-full justify-between">
            <div className="flex items-center justify-between mb-8">
                <div className="p-4 bg-gray-950/50 backdrop-blur-md rounded-2xl border border-gray-800 group-hover:scale-110 transition-transform duration-500 group-hover:border-indigo-500/50">
                    {icon}
                </div>
                {trend !== undefined && (
                    <div className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-black tracking-widest ${trend >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                        {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        <span>{trend > 0 ? '+' : ''}{trend}%</span>
                    </div>
                )}
            </div>
            <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-2">{title}</p>
                <p className="text-4xl font-black tracking-tighter text-gray-100">{value.toLocaleString()}</p>
            </div>
        </div>
    </div>
);

const FeatureItem = ({ icon, text }) => (
    <div className="flex flex-col items-center space-y-3">
        <div className="p-3 bg-gray-900/50 rounded-xl border border-gray-800/50">{icon}</div>
        <p className="text-xs font-medium uppercase tracking-widest">{text}</p>
    </div>
);

export default Admin;
