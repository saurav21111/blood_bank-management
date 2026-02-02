import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, Search, Droplet, MapPin, Phone, Clock, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import BloodBackground from '../components/BloodBackground';
import { banksAPI } from '../services/api';

/**
 * BLOOD BANK REPOSITORY PAGE
 * Displays realtime blood stock levels across all registered facilities.
 * Theme: 'Shiny Bloody' Dark Mode.
 */
function BloodBank() {
  const [searchTerm, setSearchTerm] = useState('');
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initial data pull
  useEffect(() => {
    fetchBanks();
  }, []);

  /**
   * Fetches latest inventory status from the backend
   */
  const fetchBanks = async () => {
    try {
      setLoading(true);
      const response = await banksAPI.getAll();
      setBanks(response.banks || []);
    } catch (error) {
      console.error('Failed to fetch banks:', error);
      setBanks([]); // Clear on error for safety
      toast.error('Inventory Sync Failed');
    } finally {
      setLoading(false);
    }
  };

  // Search logic for filtering facilities by name or coordinates
  const filteredBanks = banks.filter(bank =>
    bank.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bank.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative min-h-screen w-full p-6 md:p-12 overflow-x-hidden bg-[#0a0a0a] text-white">
      {/* Background Ambience */}
      <BloodBackground intensity="low" />

      <div className="relative z-10 max-w-7xl mx-auto">

        {/* HEADER SECTION - Brand and Search */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8">
          <div className="text-center md:text-left">
            <h1 className="text-5xl font-black text-white mb-2 tracking-tighter uppercase flex items-center gap-4 justify-center md:justify-start">
              <Database className="w-10 h-10 text-red-600" />
              Stock <span className="text-red-600">Archives</span>
            </h1>
            <p className="text-gray-500 font-bold text-xs uppercase tracking-[0.2em] ml-1">Universal Real-time Inventory Portal</p>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <button
              onClick={fetchBanks}
              className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
              title="Force Sync"
            >
              <RefreshCw className={`w-6 h-6 text-gray-400 group-hover:text-red-500 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <div className="relative flex-1 md:w-96 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700 group-focus-within:text-red-500 transition-colors" />
              <input
                placeholder="Locate bank or coordinate..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-14 pr-6 py-4 rounded-2xl bg-black/40 border border-white/5 focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 transition-all outline-none text-white placeholder:text-gray-700 shadow-2xl"
              />
            </div>
          </div>
        </div>

        {/* LOADING STATE - Minimalist Spinner */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-40 gap-4">
            <RefreshCw className="w-16 h-16 animate-spin text-red-600" />
            <p className="text-gray-500 font-black uppercase tracking-widest text-[10px]">Accessing Central Database...</p>
          </div>
        )}

        {/* INVENTORY GRID - Glassmorphism Cards */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-10">
            {filteredBanks.map((bank, index) => (
              <motion.div
                key={bank.id || index}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="card-glass p-8 md:p-10 rounded-[3rem] border-white/5 shadow-2xl hover:border-red-600/20 transition-all group"
              >
                <div className="flex justify-between items-start mb-8 border-b border-white/5 pb-6">
                  <div>
                    <h3 className="text-3xl font-black text-white group-hover:text-red-500 transition-colors uppercase tracking-tight">{bank.name}</h3>
                    <div className="flex flex-wrap items-center gap-5 mt-4 text-[10px] font-black uppercase tracking-widest text-gray-500">
                      <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-red-600/50" /> {bank.location}</span>
                      <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-red-600/50" /> {bank.hours}</span>
                    </div>
                  </div>
                  <button className="p-4 bg-red-600/10 text-red-600 rounded-2xl border border-red-500/20 hover:bg-red-600 hover:text-white transition-all">
                    <Phone className="w-6 h-6" />
                  </button>
                </div>

                {/* BLOOD STOCK MATRIX */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <BloodTypeStat type="A" count={bank.A || 0} />
                  <BloodTypeStat type="B" count={bank.B || 0} />
                  <BloodTypeStat type="O" count={bank.O || 0} />
                  <BloodTypeStat type="AB" count={bank.AB || 0} />
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && filteredBanks.length === 0 && (
          <div className="text-center py-40">
            <Database className="w-24 h-24 text-white/5 mx-auto mb-6" />
            <h3 className="text-2xl font-black text-gray-600 uppercase tracking-tight">Empty Sector</h3>
            <p className="text-gray-500 mt-2 font-bold text-xs uppercase tracking-widest">No matching repositories found in database</p>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * REUSABLE COMPONENT: Inventory status for a specific blood signature
 */
const BloodTypeStat = ({ type, count }) => {
  const isLow = count < 5;
  return (
    <div className={`rounded-3xl p-6 text-center border transition-all duration-500 ${isLow ? 'bg-red-600/10 border-red-500/30 shadow-[0_0_20px_rgba(220,38,38,0.1)]' : 'bg-black/40 border-white/5 hover:border-white/10'}`}>
      <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Signature {type}</div>
      <div className={`text-4xl font-black ${isLow ? 'text-red-500' : 'text-white'} flex items-center justify-center gap-2`}>
        <Droplet className={`w-6 h-6 ${isLow ? 'fill-red-500' : 'fill-white/10'}`} />
        {count}
      </div>
      <div className={`text-[10px] font-black uppercase mt-3 tracking-widest ${isLow ? 'text-red-500' : 'text-gray-600'}`}>
        {isLow ? 'CRITICAL' : 'RESERVE OK'}
      </div>
    </div>
  )
}

export default BloodBank;
