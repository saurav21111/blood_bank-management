import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Droplet, User, Heart, Database, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/**
 * WELCOME SCREEN COMPONENT
 * The initial entry point for unauthenticated or first-time users.
 * Features a high-impact 'shiny bloody' visual design with 3D floating elements.
 */
const WelcomeScreen = ({ onEnter, onLogout }) => {
    const [cells, setCells] = useState([]);
    const navigate = useNavigate();

    // Generate floating blood cell metadata on component mount
    useEffect(() => {
        const initialCells = Array.from({ length: 30 }).map((_, i) => ({
            id: i,
            left: `${Math.random() * 100}%`,
            size: 25 + Math.random() * 110,
            duration: 18 + Math.random() * 25,
            delay: Math.random() * -30,
            blur: Math.random() > 0.6 ? 3 : 0,
        }));
        setCells(initialCells);
    }, []);

    const handleNavigation = (path) => {
        if (onEnter) onEnter();
        navigate(path);
    };

    return (
        <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1 } }}
            className="fixed inset-0 z-[100] bg-[#0a0a0a] overflow-hidden flex flex-col font-sans"
        >
            {/* 3D FLOATING ELEMENTS (Handled via CSS class defined in globals) */}
            {cells.map((cell) => (
                <div
                    key={cell.id}
                    className="blood-cell absolute pointer-events-none"
                    style={{
                        left: cell.left,
                        width: `${cell.size}px`,
                        height: `${cell.size}px`,
                        animationDuration: `${cell.duration}s`,
                        animationDelay: `${cell.delay}s`,
                        filter: `blur(${cell.blur}px)`,
                    }}
                />
            ))}

            {/* ARTISTIC GRADIENT OVERLAYS (Vignette for focus) */}
            <div className="absolute inset-0 bg-gradient-to-tr from-red-600/10 via-transparent to-transparent pointer-events-none"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#000000_150%)]"></div>

            {/* TOP NAVIGATION BAR (Welcome Mode) */}
            <nav className="relative z-20 flex justify-between items-center px-10 py-8 w-full border-b border-white/5 bg-black/40 backdrop-blur-md">
                <div className="text-2xl font-black tracking-tighter flex items-center gap-3">
                    <Droplet className="h-8 w-8 text-red-600 shadow-[0_0_20px_rgba(220,38,38,0.5)]" fill="currentColor" />
                    <span className="text-white uppercase">Life<span className="text-red-600">Flow</span></span>
                </div>
                <div className="flex items-center gap-8 font-black text-xs uppercase tracking-widest text-gray-400">
                    <span className="hover:text-red-500 cursor-pointer transition-all" onClick={() => window.location.reload()}>Sync System</span>
                    {onLogout ? (
                        <button
                            className="bg-red-600/10 border border-red-500/30 text-red-500 px-5 py-2 rounded-xl hover:bg-red-600 hover:text-white transition-all"
                            onClick={onLogout}
                        >
                            Deactivate
                        </button>
                    ) : (
                        <button onClick={() => navigate('/login')} className="bg-white/5 hover:bg-white/10 text-white px-5 py-2 rounded-xl border border-white/10 transition-all">
                            Access Portal
                        </button>
                    )}
                </div>
            </nav>

            {/* PRIMARY CALL-TO-ACTIONS */}
            <div className="relative z-20 flex-1 flex flex-col items-center justify-center p-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-5xl md:text-8xl font-black text-white mb-6 uppercase tracking-tighter leading-tight">
                        The Future of <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-red-400 drop-shadow-[0_0_30px_rgba(220,38,38,0.4)]">Life Saving</span>
                    </h1>
                    <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
                        Real-time blood intelligence network. Faster connections. <br />More lives saved. Welcome to the elite tier of donation.
                    </p>
                </motion.div>

                <div className="flex flex-col md:flex-row gap-10 w-full max-w-5xl justify-center items-stretch">
                    <CardButton
                        title="Enroll as Donor"
                        desc="Start your journey as a life-saver."
                        icon={User}
                        delay={0.5}
                        onClick={() => handleNavigation('/donor')}
                    />

                    <CardButton
                        title="Emergency Request"
                        desc="Immediate broadcast to nearby guardians."
                        icon={Heart}
                        delay={0.7}
                        onClick={() => handleNavigation('/request')}
                    />

                    <CardButton
                        title="Stock Archives"
                        desc="View live availability across sectors."
                        icon={Database}
                        delay={0.9}
                        onClick={() => handleNavigation('/bank')}
                    />
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                    className="mt-20 flex items-center gap-2 text-[10px] font-black uppercase text-gray-500 tracking-[0.3em]"
                >
                    <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse"></div>
                    System Online // Sector 7 Active
                </motion.div>
            </div>
        </motion.div>
    );
};

/**
 * REUSABLE CARD COMPONENT: Featured actions on welcome screen
 */
const CardButton = ({ title, desc, icon: Icon, delay, onClick }) => (
    <motion.button
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.8 }}
        onClick={onClick}
        className="group relative flex-1 card-glass p-10 rounded-[2.5rem] border-white/5 text-left transition-all hover:border-red-600/30 hover:shadow-[0_0_50px_rgba(220,38,38,0.1)] active:scale-95"
    >
        <div className="p-5 bg-red-600/10 border border-red-500/20 rounded-2xl w-fit mb-6 group-hover:bg-red-600 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
            <Icon className="h-8 w-8 text-red-500 group-hover:text-white" />
        </div>
        <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-2 group-hover:text-red-500 transition-colors">{title}</h3>
        <p className="text-gray-500 text-sm font-medium leading-relaxed mb-6">{desc}</p>
        <div className="flex items-center gap-2 text-red-600 font-black text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-10px] group-hover:translate-x-0">
            Execute <ArrowRight size={14} />
        </div>
    </motion.button>
);

export default WelcomeScreen;
