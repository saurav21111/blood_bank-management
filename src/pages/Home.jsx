import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, Users, Activity, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRealtime } from '../context/RealtimeContext';

/**
 * HOME PAGE COMPONENT
 * The primary landing page for authenticated users.
 * Features live statistics, call-to-actions, and a realtime activity ticker.
 */
const Home = () => {
  const { liveStats } = useRealtime();

  // Statistics for current system activity - Styled with 'shiny blood' theme
  const stats = [
    { icon: Users, label: 'Active Donors', value: liveStats.donorsOnline, color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20' },
    { icon: Activity, label: 'Requests Today', value: liveStats.requestsActive, color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20' },
    { icon: Heart, label: 'Lives Saved', value: liveStats.livesSaved, color: 'text-green-500', bg: 'bg-green-500/10 border-green-500/20' },
  ];

  return (
    <div className="bg-[#0a0a0a] min-h-screen pt-20"> {/* pt-20 for navbar spacer */}

      {/* HERO SECTION - Deep gradient and shiny elements */}
      <section className="relative overflow-hidden px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        {/* Abstract background blobs for premium look */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/10 blur-[120px] rounded-full -z-10 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-red-900/10 blur-[100px] rounded-full -z-10"></div>

        <div className="max-w-7xl mx-auto text-center border-white/5">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block py-2 px-4 rounded-full bg-red-600/10 text-red-500 border border-red-500/20 text-xs font-black uppercase tracking-[0.2em] mb-8">
              Realtime Blood Bank Network
            </span>
            <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] mb-10">
              DONATE BLOOD. <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-red-400 drop-shadow-[0_0_30px_rgba(220,38,38,0.3)]">
                SAVE A LIFE.
              </span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
              Connect directly with donors and recipients in realtime.
              Our advanced platform ensures that no request goes unheard.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link to="/donor" className="w-full sm:w-auto btn-premium px-10 py-5 text-xl flex items-center justify-center gap-3">
                Donate Now <Heart className="h-6 w-6 fill-white" />
              </Link>
              <Link to="/request" className="w-full sm:w-auto px-10 py-5 bg-white/5 border border-white/10 rounded-xl text-white font-bold text-xl hover:bg-white/10 transition flex items-center justify-center gap-3">
                Request Blood <ArrowRight className="h-6 w-6" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* LIVE STATS SECTION - Glassmorphism cards */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="card-glass p-8 rounded-[2rem] border-white/5 flex flex-col items-center text-center group hover:border-red-600/30 transition-all cursor-default"
              >
                <div className={`p-5 rounded-2xl mb-6 border transition-transform group-hover:scale-110 ${stat.bg}`}>
                  <stat.icon className={`h-10 w-10 ${stat.color}`} />
                </div>
                <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">{stat.label}</p>
                <p className="text-5xl font-black text-white tracking-tighter">{stat.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE ACTIVITY TICKER - Shiny dark theme */}
      <section className="py-24 bg-black/40 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-4">
              <div className="h-4 w-4 rounded-full bg-red-600 animate-ping"></div>
              Live Activity
            </h2>
            <Link to="/dashboard" className="px-5 py-2 rounded-lg bg-red-600/10 text-red-500 font-bold hover:bg-red-600/20 transition-all">View All</Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="card-glass p-8 rounded-3xl border-white/5 hover:border-red-600/20 transition-all group">
                <div className="flex justify-between items-start mb-6">
                  <span className="bg-red-600 px-3 py-1 rounded-md text-white text-[10px] font-black uppercase tracking-widest">URGENT</span>
                  <span className="text-[10px] text-gray-500 uppercase font-bold flex items-center"><Clock className="w-3 h-3 mr-1" /> 2m ago</span>
                </div>
                <div className="flex items-center mb-6">
                  <div className="h-14 w-14 rounded-2xl bg-red-600/20 border border-red-500/20 flex items-center justify-center text-red-500 font-black text-xl mr-4 group-hover:scale-110 transition-transform">
                    A+
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg overflow-hidden text-ellipsis whitespace-nowrap w-40">City General Hospital</h3>
                    <p className="text-sm text-gray-500 flex items-center"><MapPin className="w-3 h-3 mr-1" /> New York, NY</p>
                  </div>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1.5 mb-3 overflow-hidden">
                  <div className="bg-red-600 h-full rounded-full shadow-[0_0_10px_rgba(220,38,38,0.5)]" style={{ width: '60%' }}></div>
                </div>
                <div className="flex justify-between text-[10px] font-black uppercase text-gray-500 tracking-wider">
                  <span>3/5 Units Found</span>
                  <span className="text-red-500">60% Fulfilled</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
