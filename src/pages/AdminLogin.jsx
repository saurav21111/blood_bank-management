import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Droplet, Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * ADMIN LOGIN COMPONENT
 * Special access portal for system administrators.
 * Theme: 'Shiny Bloody' Dark Mode.
 */
const AdminLogin = () => {
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!password) {
            toast.error('Identity authorization required');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('http://localhost:3001/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });
            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('adminToken', data.token);
                localStorage.setItem('adminUser', JSON.stringify(data.user));
                toast.success('Admin Protocol Activated');
                navigate('/admin/dashboard');
            } else {
                toast.error(data.error || 'Authorization Failed');
            }
        } catch (error) {
            toast.error('Connection to command center lost.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] relative overflow-hidden p-6">
            {/* Background Ambience */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/10 blur-[120px] rounded-full -z-10"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-red-900/10 blur-[100px] rounded-full -z-10"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md z-10"
            >
                <div className="card-glass p-8 md:p-12 rounded-[2.5rem] border-white/5 shadow-2xl relative overflow-hidden">
                    {/* Glowing Accent */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent"></div>

                    <div className="text-center mb-10">
                        <div className="w-20 h-20 bg-red-600/20 border border-red-500/30 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(220,38,38,0.2)] transform rotate-3 hover:rotate-0 transition-transform duration-500">
                            <ShieldCheck className="w-10 h-10 text-red-500" />
                        </div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Admin <span className="text-red-600">Protocol</span></h1>
                        <p className="text-gray-500 font-bold text-[10px] uppercase tracking-[0.3em]">Restricted Access Area</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-8">
                        <div className="space-y-3">
                            <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
                                Command Phrase
                            </label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700 group-focus-within:text-red-500 transition-colors" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-black/40 border border-white/5 rounded-2xl text-white placeholder-gray-700 focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 outline-none transition-all shadow-inner"
                                    placeholder="••••••••"
                                    autoFocus
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-premium py-5 flex items-center justify-center gap-3"
                        >
                            {loading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    <span>Execute Login</span>
                                    <ShieldCheck className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-white/5 text-center">
                        <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-red-500 font-bold text-xs uppercase tracking-widest transition-all group">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            <span>Return to Network</span>
                        </Link>
                    </div>
                </div>

                <div className="text-center mt-8">
                    <p className="text-[10px] font-black text-gray-700 uppercase tracking-[0.4em]">
                        Authorized Personnel Only // Session Monitored
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminLogin;
