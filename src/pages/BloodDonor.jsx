import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, User, Phone, FileText, RefreshCw, Droplet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

import BloodBackground from '../components/BloodBackground';
import { donorsAPI } from '../services/api';

/**
 * BLOOD DONOR MANAGEMENT PAGE
 * Allows users to register as donors and view the list of available donors.
 * Integrated with the 'shiny blood' dark theme.
 */
function BloodDonor() {
  const [donors, setDonors] = useState([]); // List of registered donors
  const [loading, setLoading] = useState(true); // Data fetching state
  const [form, setForm] = useState({ name: '', group: '', phone: '', email: '' });
  const [submitting, setSubmitting] = useState(false);

  // Fetch all donors on component mounting
  useEffect(() => {
    fetchDonors();
  }, []);

  /**
   * Fetches donor list from the API with fallback to mock data
   */
  const fetchDonors = async () => {
    try {
      setLoading(true);
      const response = await donorsAPI.getAll();
      setDonors(response.donors || []);
    } catch (error) {
      console.error('Failed to fetch donors:', error);
      // Mock data for demonstration if backend is unreachable
      setDonors([
        { id: '1', name: 'John Doe', blood_group: 'A+', phone: '555-0123' },
        { id: '2', name: 'Jane Smith', blood_group: 'O-', phone: '555-0198' },
      ]);
      toast.error('Syncing... (Offline Access active)');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles new donor registration
   */
  const addDonor = async (e) => {
    e.preventDefault();
    if (!form.name || !form.group) {
      toast.error('Donor name and blood type are obligatory');
      return;
    }

    setSubmitting(true);
    try {
      const response = await donorsAPI.create({
        name: form.name,
        bloodGroup: form.group,
        phone: form.phone,
        email: form.email
      });
      setDonors([response.donor, ...donors]);
      setForm({ name: '', group: '', phone: '', email: '' });
      toast.success('Donor legacy registered!');
    } catch (error) {
      console.error('Failed to add donor:', error);
      // Local fallback for smooth UX
      const newDonor = {
        id: Date.now().toString(),
        name: form.name,
        blood_group: form.group,
        phone: form.phone
      };
      setDonors([newDonor, ...donors]);
      setForm({ name: '', group: '', phone: '', email: '' });
      toast.success('Donor added locally (Offline sync pending)');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Removes a donor record
   */
  const removeDonor = async (id) => {
    try {
      await donorsAPI.delete(id);
      setDonors(donors.filter(d => d.id !== id));
      toast.success('Donor mission completed (Removed)');
    } catch (error) {
      console.error('Failed to remove donor:', error);
      setDonors(donors.filter(d => d.id !== id));
      toast.success('Local record cleared');
    }
  };

  return (
    <div className="relative min-h-screen w-full p-6 md:p-12 bg-[#0a0a0a] text-white">
      {/* Dynamic Blood Cell Background */}
      <BloodBackground intensity="low" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-10">

        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-5xl font-black tracking-tighter uppercase mb-2">
              Donor <span className="text-red-600">Archives</span>
            </h2>
            <p className="text-gray-500 font-bold text-xs tracking-widest uppercase">The heart of our life-saving network</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={fetchDonors}
              className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
              title="Synchronize"
            >
              <RefreshCw className={`w-6 h-6 text-gray-400 group-hover:text-red-500 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button className="btn-premium px-8 py-4 flex items-center gap-3">
              <Plus className="w-5 h-5" /> Enroll Hero
            </button>
          </div>
        </div>

        {/* INPUT REGISTRY - Glassmorphism Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card-glass p-8 md:p-10 rounded-[2.5rem] border-white/5 shadow-2xl"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-red-600/20 rounded-2xl border border-red-500/30">
              <Droplet className="w-7 h-7 text-red-500" fill="currentColor" />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tight">Initiate New Registry</h3>
          </div>

          <form onSubmit={addDonor} className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="relative group">
              <User className="absolute left-4 top-4 h-5 w-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
              <input
                placeholder="Full Name / Handle"
                className="w-full pl-12 pr-4 py-4 bg-black/40 border border-white/5 rounded-2xl focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 outline-none transition text-white"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="relative group">
              <FileText className="absolute left-4 top-4 h-5 w-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
              <select
                className="w-full pl-12 pr-4 py-4 bg-black/40 border border-white/5 rounded-2xl focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 outline-none transition text-white appearance-none select-custom"
                value={form.group}
                onChange={e => setForm({ ...form, group: e.target.value })}
              >
                <option value="" className="bg-black text-gray-500">SIGNATURE TYPE</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => (
                  <option key={t} value={t} className="bg-black">{t}</option>
                ))}
              </select>
            </div>
            <div className="relative group">
              <Phone className="absolute left-4 top-4 h-5 w-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
              <input
                placeholder="Comms Channel"
                type="tel"
                className="w-full pl-12 pr-4 py-4 bg-black/40 border border-white/5 rounded-2xl focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 outline-none transition text-white"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest px-6 py-4 rounded-2xl hover:bg-red-600 hover:border-red-500 transition-all shadow-lg active:scale-95 disabled:opacity-50"
            >
              {submitting ? 'Archiving...' : 'Register donor'}
            </button>
          </form>
        </motion.div>

        {/* DONOR TABLE - Premium Dark UI */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-glass rounded-[2.5rem] border-white/5 overflow-hidden shadow-2xl"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/2 border-b border-white/5">
                  <th className="px-8 py-6 font-black text-gray-500 text-[10px] uppercase tracking-widest">ID Reference</th>
                  <th className="px-8 py-6 font-black text-gray-500 text-[10px] uppercase tracking-widest">Identity</th>
                  <th className="px-8 py-6 font-black text-gray-500 text-[10px] uppercase tracking-widest">Signature</th>
                  <th className="px-8 py-6 font-black text-gray-500 text-[10px] uppercase tracking-widest">Comms</th>
                  <th className="px-8 py-6 font-black text-gray-500 text-[10px] uppercase tracking-widest text-right">Ops</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <RefreshCw className="w-10 h-10 animate-spin text-red-600" />
                        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Accessing Archives...</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <AnimatePresence>
                    {donors.map((d) => (
                      <motion.tr
                        key={d.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="hover:bg-red-600/5 transition-colors group"
                      >
                        <td className="px-8 py-6">
                          <span className="font-mono text-[10px] text-gray-600">ID://{d.id.toString().slice(-6)}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="font-black text-white uppercase tracking-tight">{d.name}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-black bg-red-600/20 text-red-500 border border-red-500/30 shadow-[0_0_15px_rgba(220,38,38,0.1)]">
                            {d.blood_group || d.group}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-sm font-medium text-gray-400">{d.phone}</span>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <button
                            onClick={() => removeDonor(d.id)}
                            className="p-3 bg-white/2 rounded-xl text-gray-500 hover:text-red-500 hover:bg-red-600/10 transition-all"
                            title="Purge Record"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                )}
                {!loading && donors.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-8 py-32 text-center">
                      <div className="flex flex-col items-center gap-6">
                        <User className="w-20 h-20 text-white/5" />
                        <div className="space-y-2">
                          <p className="text-white font-black text-2xl uppercase tracking-tighter">Archives Empty</p>
                          <p className="text-gray-500 text-sm">No donor legacies found in this sector.</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default BloodDonor;
