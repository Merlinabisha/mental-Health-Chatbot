import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Shield, ArrowRight, MessageCircle, Activity, Heart, ShieldCheck, LogIn } from 'lucide-react';

const Home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    // If already logged in, redirect to appropriate page
    React.useEffect(() => {
        if (user) {
            if (user.role === 'admin') navigate('/admin');
            else navigate('/');
        }
    }, [user, navigate]);

    return (
        <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden flex flex-col">
            {/* Ambient Background Elements */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[150px] rounded-full"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-600/10 blur-[150px] rounded-full"></div>
                <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] bg-blue-600/5 blur-[120px] rounded-full"></div>
            </div>

            {/* Navigation Header */}
            <header className="fixed top-0 w-full z-50 bg-gray-950/20 backdrop-blur-md border-b border-gray-800/50 px-8 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center space-x-3 group cursor-default">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                            <Heart size={20} className="text-white fill-white/20" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
                                MINDEASE
                            </h1>
                        </div>
                    </div>

                    {/* Admin Access moved to Navbar */}
                    <button
                        onClick={() => navigate('/admin/login')}
                        className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all text-xs font-bold text-gray-400 hover:text-indigo-400 uppercase tracking-widest"
                    >
                        <Shield size={14} />
                        <span>Admin Login</span>
                    </button>
                </div>
            </header>

            {/* Hero Section */}
            <main className="max-w-7xl mx-auto px-6 pt-32 pb-20 flex flex-col items-center flex-1">
                <div className="text-center max-w-3xl mb-16 animate-in fade-in slide-in-from-bottom-6 duration-1000">
                    <span className="px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-6 inline-block">
                        Your Mental Health Gateway
                    </span>
                    <h2 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight leading-none">
                        Support when you need it <br />
                        <span className="text-gray-500 italic">most.</span>
                    </h2>
                    <p className="text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto">
                        MindEase provides a safe, anonymous space to discuss your feelings.
                        Start your journey toward mental wellness today.
                    </p>
                </div>

                {/* Centered User Portal Entry */}
                <div className="w-full max-w-lg animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
                    <EntryCard
                        title="User Portal"
                        description="Connect with our supportive AI companion for mental health guidance and emotional support in a safe environment."
                        icon={<User className="text-indigo-400" size={32} />}
                        buttonText="Get Started"
                        onClick={() => navigate('/login')}
                        colorClass="from-indigo-600/20"
                        hoverClass="hover:border-indigo-500/50"
                    />
                </div>

                {/* Feature Footnotes */}
                <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-12 text-center w-full max-w-4xl text-gray-500 animate-in fade-in duration-1000 delay-700">
                    <FeatureItem icon={<Activity size={20} />} text="Crisis Monitoring" />
                    <FeatureItem icon={<MessageCircle size={20} />} text="Empathetic Response" />
                    <FeatureItem icon={<ShieldCheck size={20} />} text="Private & Secure" />
                </div>
            </main>

            {/* Footer */}
            <footer className="w-full border-t border-gray-900 py-10 mt-auto bg-gray-950/50">
                <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center text-gray-600 text-sm">
                    <p>&copy; 2026 MindEase Platform. All rights reserved.</p>
                    <div className="flex space-x-6 mt-4 md:mt-0 font-medium">
                        <a href="#" className="hover:text-gray-400 transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-gray-400 transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-gray-400 transition-colors text-indigo-500/80">Support Resources</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const EntryCard = ({ title, description, icon, buttonText, onClick, colorClass, hoverClass }) => (
    <div
        className={`group bg-gray-900/40 backdrop-blur-xl border border-gray-800 rounded-[2.5rem] p-12 flex flex-col items-center text-center transition-all duration-500 relative overflow-hidden ${hoverClass} hover:translate-y-[-8px] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]`}
    >
        {/* Background Gradient Detail */}
        <div className={`absolute top-0 left-0 w-full h-32 bg-gradient-to-b ${colorClass} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

        <div className="w-24 h-24 bg-gray-950/50 border border-gray-800 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-inner group-hover:scale-110 transition-transform duration-500 relative z-10 group-hover:border-indigo-500/30">
            {icon}
        </div>

        <h3 className="text-3xl font-black mb-4 relative z-10 tracking-tight">{title}</h3>
        <p className="text-gray-400 mb-10 leading-relaxed max-w-sm relative z-10">{description}</p>

        <button
            onClick={onClick}
            className="w-full bg-gray-950/80 hover:bg-indigo-600 border border-gray-800 hover:border-indigo-500 py-4 px-8 rounded-2xl flex items-center justify-center space-x-3 font-bold transition-all duration-300 relative z-10 active:scale-[0.98] shadow-lg"
        >
            <LogIn size={20} className="text-gray-400 group-hover:text-white transition-colors" />
            <span>{buttonText}</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform ml-1" />
        </button>
    </div>
);

const FeatureItem = ({ icon, text }) => (
    <div className="flex flex-col items-center space-y-3 group cursor-default">
        <div className="p-4 bg-gray-900/30 rounded-2xl border border-gray-800/50 group-hover:border-indigo-500/20 group-hover:bg-indigo-500/5 transition-all">{icon}</div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 group-hover:text-gray-400 transition-colors uppercase">{text}</p>
    </div>
);

export default Home;
