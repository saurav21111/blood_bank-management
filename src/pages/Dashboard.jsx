import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Heart, Database, Settings, Menu, X, LogOut, Bell, Info, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BloodDonor from './BloodDonor';
import BloodBank from './BloodBank';
import BloodRequest from './BloodRequest';
import Contact from './Contact';
import About from './About';

import { donorsAPI, requestsAPI, banksAPI } from '../services/api';

/**
 * DASHBOARD OVERVIEW COMPONENT
 * Provides high-level metrics and recent activity for the authenticated user.
 * Theme: 'Shiny Bloody' Dark Mode.
 */
const DashboardOverview = () => {
  const [stats, setStats] = useState({
    totalDonors: 0,
    pendingRequests: 0,
    totalUnits: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  // Synchronize dashboard state with backend data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [donorsRes, requestsRes, banksRes] = await Promise.all([
          donorsAPI.getAll(),
          requestsAPI.getAll(),
          banksAPI.getAll()
        ]);

        const donors = donorsRes.donors || [];
        const requests = requestsRes.requests || [];
        const banks = banksRes.banks || [];

        // Internal calculation of global blood unit volume
        let units = 0;
        banks.forEach(bank => {
          if (bank.inventory && Array.isArray(bank.inventory)) {
            bank.inventory.forEach(item => units += item.units || 0);
          }
        });

        setStats({
          totalDonors: donors.length,
          pendingRequests: requests.filter(r => r.status === 'pending').length,
          totalUnits: units
        });

        setRecentActivity(requests.slice(0, 5));

      } catch (error) {
        console.error('Data Sync Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent shadow-[0_0_20px_rgba(220,38,38,0.3)]"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">Accessing Network Stats...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black text-white uppercase tracking-tighter">System <span className="text-red-600">Overview</span></h1>
        <div className="flex items-center gap-2 text-[10px] font-black text-gray-600 uppercase tracking-widest">
          <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse"></div>
          Real-time Feed Active
        </div>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatCard
          label="Total Guardians"
          value={stats.totalDonors}
          desc="Enrolled life-savers"
          icon={Users}
          color="bg-blue-600/10 text-blue-500 border-blue-500/20"
        />
        <StatCard
          label="Critical Signals"
          value={stats.pendingRequests}
          desc="Broadcasts needing priority"
          icon={Heart}
          color="bg-red-600/10 text-red-500 border-red-500/20"
          alert={true}
        />
        <StatCard
          label="Stock Reserves"
          value={stats.totalUnits}
          desc="Units across all sectors"
          icon={Database}
          color="bg-amber-600/10 text-amber-500 border-amber-500/20"
        />
      </div>

      {/* RECENT BROADCASTS TABLE */}
      <div className="card-glass rounded-[2rem] border-white/5 overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
          <h2 className="font-black text-xs uppercase tracking-widest text-gray-400">Archived Signals</h2>
          <Link to="/dashboard/request" className="text-[10px] font-black uppercase tracking-widest text-red-600 hover:text-white transition-colors">View All Archive</Link>
        </div>
        <div className="divide-y divide-white/5">
          {recentActivity.length === 0 ? (
            <div className="p-20 text-center">
              <p className="text-gray-600 font-bold uppercase text-[10px] tracking-widest">No Recent Transmission Detected</p>
            </div>
          ) : (
            recentActivity.map((request) => (
              <div key={request.id} className="p-6 flex items-center justify-between hover:bg-red-600/5 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-red-600 font-black group-hover:bg-red-600 group-hover:text-white transition-all transform group-hover:rotate-3">
                    {request.requester_name ? request.requester_name[0].toUpperCase() : 'U'}
                  </div>
                  <div>
                    <p className="font-black text-white uppercase tracking-tight text-sm">
                      {request.requester_name || 'Anonymous'} <span className="text-gray-500 mx-2">//</span> <span className="text-red-500">{request.blood_type}</span>
                    </p>
                    <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mt-1">
                      {new Date(request.created_at).toLocaleDateString()} // {new Date(request.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <div className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border transition-all ${request.status === 'pending' ? 'bg-amber-600/10 border-amber-600/30 text-amber-500' :
                    request.status === 'fulfilled' ? 'bg-green-600/10 border-green-600/30 text-green-500' :
                      'bg-red-600/10 border-red-600/30 text-red-500'
                  }`}>
                  {request.status}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * REUSABLE COMPONENT: Metric Card for Dashboard
 */
const StatCard = ({ label, value, desc, icon: Icon, color, alert }) => (
  <div className={`card-glass p-8 rounded-[2.5rem] border-white/5 transition-all group hover:scale-[1.02] ${alert ? 'hover:border-red-600/30' : 'hover:border-white/10'}`}>
    <div className="flex items-start justify-between mb-6">
      <div className={`p-4 rounded-2xl border ${color} transition-transform group-hover:scale-110`}>
        <Icon className="h-6 w-6" />
      </div>
      {alert && <div className="h-2 w-2 rounded-full bg-red-600 animate-ping"></div>}
    </div>
    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-4xl font-black text-white tracking-tighter mb-2">{value}</p>
    <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">{desc}</p>
  </div>
);

const Dashboard = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  const menuItems = [
    { name: 'Terminal', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Guardians', path: '/dashboard/donor', icon: Users },
    { name: 'Stock Repo', path: '/dashboard/bank', icon: Database },
    { name: 'Emergency', path: '/dashboard/request', icon: Heart },
    { name: 'System Info', path: '/dashboard/about', icon: Info },
    { name: 'Comms', path: '/dashboard/contact', icon: Mail },
  ];

  const isActive = (path) => {
    if (path === '/dashboard' && location.pathname === '/dashboard') return true;
    if (path !== '/dashboard' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* SIDE NAVIGATION */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-black/40 backdrop-blur-3xl border-r border-white/5 transform transition-transform duration-500 ease-out pt-24 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="h-full px-6 py-6 flex flex-col">
          <div className="mb-10 px-4">
            <h2 className="text-[10px] uppercase font-black text-gray-600 tracking-[0.4em]">Subsystem Main</h2>
          </div>

          <ul className="space-y-3 flex-1">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center p-4 rounded-2xl group transition-all duration-300 border ${isActive(item.path)
                      ? 'bg-red-600/10 border-red-500/20 text-white shadow-[0_0_20px_rgba(220,38,38,0.1)]'
                      : 'text-gray-500 border-transparent hover:bg-white/5 hover:text-white'
                    }`}
                >
                  <item.icon className={`w-5 h-5 transition-transform duration-500 ${isActive(item.path) ? 'text-red-500 group-hover:scale-110' : 'group-hover:scale-110'}`} />
                  <span className="ms-4 font-black uppercase text-[10px] tracking-widest">{item.name}</span>
                  {isActive(item.path) && (
                    <motion.div layoutId="sidebar-active" className="ms-auto w-1.5 h-1.5 rounded-full bg-red-600 shadow-[0_0_10px_rgba(220,38,38,1)]" />
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-8 border-t border-white/5 px-4">
            <button className="flex items-center w-full p-4 text-gray-500 hover:text-red-500 bg-white/2 hover:bg-red-600/10 border border-transparent hover:border-red-500/20 rounded-2xl transition-all group">
              <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
              <span className="ms-4 font-black uppercase text-[10px] tracking-widest">Terminate Session</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Background blobs for the main content area */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-600/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-red-900/5 blur-[100px] rounded-full pointer-events-none -z-10"></div>

        {/* Mobile Header */}
        <div className="lg:hidden p-6 border-b border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-between z-30 pt-24">
          <button onClick={toggleSidebar} className="text-white hover:bg-white/10 p-3 rounded-xl transition-all border border-white/10">
            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <span className="font-black text-white uppercase tracking-tighter">System Console</span>
          <div className="w-12"></div>
        </div>

        <main className="flex-1 overflow-y-auto p-6 sm:p-10 lg:p-14 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <Routes>
                <Route path="/" element={<DashboardOverview />} />
                <Route path="about" element={<About />} />
                <Route path="contact" element={<Contact />} />
                <Route path="donor" element={<BloodDonor />} />
                <Route path="bank" element={<BloodBank />} />
                <Route path="request" element={<BloodRequest />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
