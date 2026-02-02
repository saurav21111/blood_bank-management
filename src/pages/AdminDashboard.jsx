import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Droplet, FileText, Building2, LogOut, Trash2, Edit2, Save, X,
    TrendingUp, Clock, Shield, Search, RefreshCw, ChevronDown, Eye, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * ADMIN DASHBOARD COMPONENT
 * The high-level management interface for system administrators.
 * Theme: 'Shiny Bloody' Dark Mode with Glassmorphism.
 */
const AdminDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({});
    const [users, setUsers] = useState([]);
    const [donors, setDonors] = useState([]);
    const [requests, setRequests] = useState([]);
    const [banks, setBanks] = useState([]);
    const [editingUser, setEditingUser] = useState(null);
    const [deleteConfirmation, setDeleteConfirmation] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const token = localStorage.getItem('adminToken');

    useEffect(() => {
        if (!token) {
            navigate('/admin');
            return;
        }
        fetchData();
    }, [token]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const headers = { 'Authorization': `Bearer ${token}` };

            const [statsRes, usersRes, donorsRes, requestsRes, banksRes] = await Promise.all([
                fetch('http://localhost:3001/api/admin/stats', { headers }),
                fetch('http://localhost:3001/api/admin/users', { headers }),
                fetch('http://localhost:3001/api/admin/donors', { headers }),
                fetch('http://localhost:3001/api/admin/requests', { headers }),
                fetch('http://localhost:3001/api/admin/banks', { headers })
            ]);

            if (statsRes.ok) setStats((await statsRes.json()).stats);
            if (usersRes.ok) setUsers((await usersRes.json()).users);
            if (donorsRes.ok) setDonors((await donorsRes.json()).donors);
            if (requestsRes.ok) setRequests((await requestsRes.json()).requests);
            if (banksRes.ok) setBanks((await banksRes.json()).banks);

        } catch (error) {
            toast.error('Data synchronization failed');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        toast.success('Admin Session Terminated');
        navigate('/admin');
    };

    const handleDeleteUser = (id) => {
        setDeleteConfirmation(id);
    };

    const confirmDeleteUser = async () => {
        if (!deleteConfirmation) return;

        try {
            const res = await fetch(`http://localhost:3001/api/admin/users/${deleteConfirmation}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                toast.success('User identity purged from archives');
                setUsers(users.filter(u => u.id !== deleteConfirmation));
                setDeleteConfirmation(null);
            } else {
                const data = await res.json();
                toast.error(data.error);
            }
        } catch (error) {
            toast.error('Purge operation failed');
        }
    };

    const handleUpdateUser = async (user) => {
        try {
            const res = await fetch(`http://localhost:3001/api/admin/users/${user.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(user)
            });
            if (res.ok) {
                toast.success('User parameters updated');
                setEditingUser(null);
                fetchData();
            }
        } catch (error) {
            toast.error('Update sequence failed');
        }
    };

    const StatCard = ({ icon: Icon, label, value, color }) => (
        <motion.div
            whileHover={{ scale: 1.02, y: -5 }}
            className="card-glass p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden group"
        >
            <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity rounded-full ${color}`}></div>
            <div className="flex items-center justify-between relative z-10">
                <div>
                    <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">{label}</p>
                    <p className="text-4xl font-black text-white mt-1 tracking-tighter">{value}</p>
                </div>
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border border-white/10 ${color}`}>
                    <Icon className="w-7 h-7 text-white" />
                </div>
            </div>
        </motion.div>
    );

    const tabs = [
        { id: 'overview', label: 'Command Center', icon: TrendingUp },
        { id: 'users', label: 'User Index', icon: Users },
        { id: 'donors', label: 'Donor Logs', icon: Droplet },
        { id: 'requests', label: 'Request Buffer', icon: FileText },
        { id: 'banks', label: 'Inventory', icon: Building2 }
    ];

    const filteredUsers = users.filter(u =>
        u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-red-600">
            {/* Header */}
            <header className="bg-black/40 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-600/20 border border-red-500/30 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.2)]">
                            <Shield className="w-6 h-6 text-red-500" />
                        </div>
                        <div>
                            <h1 className="text-xl font-black uppercase tracking-tighter leading-none">Admin <span className="text-red-500">Core</span></h1>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">LifeFlow Hub // System Root</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button onClick={fetchData} className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all" title="Synchronize">
                            <RefreshCw className={`w-5 h-5 text-gray-400 group-hover:text-red-500 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                        <button onClick={handleLogout} className="flex items-center gap-2 px-6 py-3 bg-red-600/10 hover:bg-red-600 border border-red-500/30 text-red-500 hover:text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all">
                            <LogOut className="w-4 h-4" /> Terminate Session
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-12">
                {/* Navigation Tabs */}
                <div className="flex gap-4 mb-12 overflow-x-auto pb-4 scrollbar-hide">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all whitespace-nowrap border ${activeTab === tab.id
                                ? 'bg-red-600 border-red-500 text-white shadow-[0_0_30px_rgba(220,38,38,0.3)]'
                                : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/10 hover:text-white'
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4 }}
                    >
                        {/* OVERVIEW CONTENT */}
                        {activeTab === 'overview' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                <StatCard icon={Users} label="Identity Pulse" value={stats.users || 0} color="bg-blue-600" />
                                <StatCard icon={Droplet} label="Live Donors" value={stats.donors || 0} color="bg-red-600" />
                                <StatCard icon={FileText} label="Total Broadcasts" value={stats.requests || 0} color="bg-amber-600" />
                                <StatCard icon={Clock} label="Critical Buffer" value={stats.pendingRequests || 0} color="bg-purple-600" />
                            </div>
                        )}

                        {/* USERS CONTENT */}
                        {activeTab === 'users' && (
                            <div className="card-glass rounded-[2.5rem] border-white/5 overflow-hidden">
                                <div className="p-8 border-b border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                    <h2 className="text-2xl font-black uppercase tracking-tight">Active Identities ({users.length})</h2>
                                    <div className="relative w-full md:w-96 group">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-red-500" />
                                        <input
                                            type="text"
                                            placeholder="Filter archives..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/5 rounded-xl focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 outline-none transition-all text-white text-sm"
                                        />
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-white/2 border-b border-white/5">
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">Subject</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">Communications</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">Geo-Point</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">Signature</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">Ops</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {filteredUsers.map(user => (
                                                <tr key={user.id} className="hover:bg-red-600/5 transition-colors group">
                                                    <td className="px-8 py-5">
                                                        <div>
                                                            <p className="font-black text-white uppercase tracking-tight">{user.name || `${user.firstname} ${user.lastname}`}</p>
                                                            <p className="text-[10px] text-gray-600 font-mono tracking-widest">ID://{user.username}</p>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <p className="text-sm font-medium text-gray-400">{user.email}</p>
                                                        <p className="text-[10px] text-gray-600">{user.phone || 'NO_COMMS'}</p>
                                                    </td>
                                                    <td className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest leading-loose">
                                                        {user.city_village} <br /> {user.district} // {user.state}
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <span className="px-3 py-1 bg-red-600/20 text-red-500 border border-red-500/30 rounded-full text-[10px] font-black uppercase">
                                                            {user.blood_type || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <div className="flex gap-2">
                                                            <button onClick={() => setEditingUser(user)} className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-400 hover:text-white transition-all">
                                                                <Edit2 className="w-4 h-4" />
                                                            </button>
                                                            {user.role !== 'admin' && (
                                                                <button onClick={() => handleDeleteUser(user.id)} className="p-3 bg-red-600/10 hover:bg-red-600 border border-red-500/30 text-red-500 hover:text-white rounded-xl transition-all">
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* DONORS CONTENT */}
                        {activeTab === 'donors' && (
                            <div className="card-glass rounded-[2.5rem] border-white/5 overflow-hidden">
                                <div className="p-8 border-b border-white/5">
                                    <h2 className="text-2xl font-black uppercase tracking-tight">Guardian Network ({donors.length})</h2>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-white/2 border-b border-white/5">
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">Legacy ID</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">Signature</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">Coordinates</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">Ready Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {donors.map(donor => (
                                                <tr key={donor.id} className="hover:bg-red-600/5 transition-colors">
                                                    <td className="px-8 py-5 font-black text-white uppercase tracking-tight">{donor.name}</td>
                                                    <td className="px-8 py-5">
                                                        <span className="px-3 py-1 bg-red-600/40 text-white rounded-full text-xs font-black shadow-[0_0_15px_rgba(220,38,38,0.2)]">{donor.blood_group}</span>
                                                    </td>
                                                    <td className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">{donor.city_village}, {donor.district}</td>
                                                    <td className="px-8 py-5">
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-2 h-2 rounded-full ${donor.is_available ? 'bg-green-500 animate-pulse' : 'bg-gray-700'}`}></div>
                                                            <span className={`text-[10px] font-black uppercase tracking-widest ${donor.is_available ? 'text-green-500' : 'text-gray-600'}`}>
                                                                {donor.is_available ? 'Active' : 'Offline'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* OTHER TABS (Skeletal implementations for theme focus) */}
                        {['requests', 'banks'].includes(activeTab) && (
                            <div className="card-glass p-20 rounded-[3rem] border-white/5 text-center">
                                <AlertCircle className="w-20 h-20 text-white/5 mx-auto mb-6" />
                                <h3 className="text-2xl font-black text-gray-600 uppercase tracking-tight">{activeTab} Buffer Loaded</h3>
                                <p className="text-gray-500 font-bold uppercase tracking-[0.3em] text-[10px] mt-2">Displaying optimized archive view</p>
                                <button onClick={fetchData} className="mt-8 btn-premium px-10">Force Link Refresh</button>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* MODALS (Updated Styles) */}
            <AnimatePresence>
                {editingUser && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="card-glass p-10 rounded-[3rem] border-white/10 w-full max-w-lg shadow-[0_0_100px_rgba(0,0,0,1)]"
                        >
                            <div className="flex items-center justify-between mb-10">
                                <h3 className="text-2xl font-black uppercase tracking-tight">Modify Identity</h3>
                                <button onClick={() => setEditingUser(null)} className="p-3 hover:bg-white/10 rounded-xl transition-all">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-600 ml-1">Archive Name</label>
                                    <input
                                        type="text"
                                        value={editingUser.name || ''}
                                        onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                                        className="w-full px-6 py-4 bg-black/40 border border-white/5 rounded-2xl outline-none focus:border-red-500/50 transition-all text-white"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-600 ml-1">Signature</label>
                                        <select
                                            value={editingUser.blood_type || ''}
                                            onChange={(e) => setEditingUser({ ...editingUser, blood_type: e.target.value })}
                                            className="w-full px-6 py-4 bg-black/40 border border-white/5 rounded-2xl outline-none text-white appearance-none"
                                        >
                                            <option value="" className="bg-black">Signature</option>
                                            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => <option key={t} value={t} className="bg-black">{t}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-600 ml-1">Clearance</label>
                                        <select
                                            value={editingUser.role || 'user'}
                                            onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                                            className="w-full px-6 py-4 bg-black/40 border border-white/5 rounded-2xl outline-none text-white appearance-none"
                                        >
                                            <option value="user" className="bg-black">User</option>
                                            <option value="donor" className="bg-black">Donor</option>
                                            <option value="admin" className="bg-black">Admin</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-4 mt-12">
                                <button onClick={() => setEditingUser(null)} className="flex-1 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold uppercase text-[10px] tracking-widest">
                                    Abort
                                </button>
                                <button onClick={() => handleUpdateUser(editingUser)} className="flex-1 btn-premium py-4 flex items-center justify-center gap-3">
                                    <Save className="w-4 h-4" /> Commit Changes
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminDashboard;
