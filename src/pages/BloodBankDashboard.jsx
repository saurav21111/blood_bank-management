import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Building2, Droplet, Plus, Minus, Save, RefreshCw, Clock, MapPin,
    Phone, AlertTriangle, TrendingUp, Bell, Activity, X, ShieldAlert
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useRealtime } from '../context/RealtimeContext';

/**
 * BLOOD BANK DASHBOARD
 * Exclusive management portal for Blood Bank operators.
 * Theme: 'Shiny Bloody' Dark Mode with unified brand aesthetics.
 */
const BloodBankDashboard = () => {
    const { user } = useAuth();
    const { socket } = useRealtime();
    const [bank, setBank] = useState(null);
    const [inventory, setInventory] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    const [editingBank, setEditingBank] = useState(false);
    const [bankForm, setBankForm] = useState({ name: '', location: '', phone: '', hours: '' });

    const token = localStorage.getItem('token');

    // Load facility data and active network broadcasts
    useEffect(() => {
        fetchBankData();
        fetchRequests();
    }, []);

    // Establish real-time sync with the server pipeline
    useEffect(() => {
        if (socket) {
            socket.on('inventory:updated', (data) => {
                if (data.bankId === bank?.id) {
                    setInventory(data.inventory);
                    toast.success('Inventory state synchronized');
                }
            });

            socket.on('request:created', (data) => {
                setRequests(prev => [data, ...prev]);
                toast('EMERGENCY: New blood signal detected!', { icon: '🩸', style: { borderRadius: '15px', background: '#1a1a1a', color: '#fff', border: '1px solid #dc2626' } });
            });

            return () => {
                socket.off('inventory:updated');
                socket.off('request:created');
            };
        }
    }, [socket, bank]);

    const fetchBankData = async () => {
        try {
            setLoading(true);
            const res = await fetch('http://localhost:3001/api/blood-bank-user/bank', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setBank(data.bank);
                setInventory(data.inventory || []);
                setBankForm({
                    name: data.bank.name || '',
                    location: data.bank.location || '',
                    phone: data.bank.phone || '',
                    hours: data.bank.hours || ''
                });
            } else {
                toast.error('Facility access denied');
            }
        } catch (error) {
            console.error('Core Sync Failure:', error);
            toast.error('Sector data link lost');
        } finally {
            setLoading(false);
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/blood-bank-user/requests', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setRequests(data.requests || []);
            }
        } catch (error) {
            console.error('Request Buffer Fetch Error:', error);
        }
    };

    const updateInventory = async (bloodType, action, amount = 1) => {
        setUpdating(bloodType);
        try {
            const res = await fetch('http://localhost:3001/api/blood-bank-user/inventory', {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ bloodType, action, units: amount })
            });

            if (res.ok) {
                const data = await res.json();
                setInventory(data.inventory);
                toast.success(`${bloodType} units ${action === 'add' ? 'secured' : 'dispatched'}`);
            } else {
                toast.error('Inventory log rejected');
            }
        } catch (error) {
            toast.error('Critical log failure');
        } finally {
            setUpdating(null);
        }
    };

    const updateBankDetails = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/blood-bank-user/bank', {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bankForm)
            });

            if (res.ok) {
                const data = await res.json();
                setBank(data.bank);
                setEditingBank(false);
                toast.success('Facility parameters optimized');
            } else {
                toast.error('Configuration rejected');
            }
        } catch (error) {
            toast.error('Facility update failed');
        }
    };

    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    const getInventoryForType = (type) => {
        const item = inventory.find(i => i.blood_type === type);
        return item?.units || 0;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] pt-20 gap-4">
                <RefreshCw className="w-12 h-12 animate-spin text-red-600" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 text-center">Initalizing Facility Link...</p>
            </div>
        );
    }

    if (!bank) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] pt-20 px-6">
                <div className="card-glass p-12 rounded-[3rem] border-white/5 text-center max-w-lg">
                    <ShieldAlert className="w-20 h-20 text-red-600/40 mx-auto mb-6" />
                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Unauthorized Access</h2>
                    <p className="text-gray-500 font-medium leading-relaxed">This identity profile is not currently associated with a registered blood repository sector.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] pt-28 pb-20 px-6">
            <div className="max-w-7xl mx-auto space-y-12">

                {/* HEADER - Facility Identity */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-red-600/20 border border-red-500/30 rounded-[2rem] flex items-center justify-center shadow-[0_0_40px_rgba(220,38,38,0.2)]">
                            <Building2 className="w-10 h-10 text-red-600" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-white uppercase tracking-tighter">{bank.name}</h1>
                            <div className="flex flex-wrap items-center gap-6 mt-3 text-[10px] font-black uppercase tracking-widest text-gray-500">
                                <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-red-600/50" /> {bank.location}</span>
                                <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-red-600/50" /> {bank.hours}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setEditingBank(true)}
                            className="bg-white/5 border border-white/10 px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-white hover:bg-white/10 transition-all"
                        >
                            Modify Sector Details
                        </button>
                        <button
                            onClick={fetchBankData}
                            className="p-4 bg-red-600/10 border border-red-500/20 text-red-500 rounded-2xl hover:bg-red-600 hover:text-white transition-all"
                            title="Force Archive Sync"
                        >
                            <RefreshCw className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* INVENTORY CONTROL MATRIX */}
                <div className="card-glass p-10 rounded-[3rem] border-white/5">
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-red-600/20 rounded-2xl"><Activity className="w-6 h-6 text-red-600" /></div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Resource Management</h2>
                        </div>
                        <div className="text-[10px] font-black uppercase text-gray-600 tracking-widest border border-white/5 px-4 py-2 rounded-full">Manual Override Active</div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-6">
                        {bloodTypes.map((type) => {
                            const units = getInventoryForType(type);
                            const isLow = units < 5;
                            const isUpdating = updating === type;

                            return (
                                <motion.div
                                    key={type}
                                    whileHover={{ y: -5 }}
                                    className={`relative rounded-3xl p-6 border-2 transition-all duration-500 ${isLow
                                        ? 'bg-red-600/10 border-red-500/40 shadow-[0_0_20px_rgba(220,38,38,0.15)]'
                                        : 'bg-black/40 border-white/5'
                                        }`}
                                >
                                    {isLow && (
                                        <div className="absolute -top-3 -right-3 w-8 h-8 bg-red-600 border-4 border-[#0a0a0a] rounded-full flex items-center justify-center animate-bounce">
                                            <AlertTriangle className="w-3 h-3 text-white" />
                                        </div>
                                    )}

                                    <div className="text-center mb-6">
                                        <div className={`text-[10px] font-black uppercase tracking-widest mb-2 ${isLow ? 'text-red-500' : 'text-gray-600'}`}>
                                            Sig_{type}
                                        </div>
                                        <div className={`text-3xl font-black tracking-tighter ${isLow ? 'text-red-500' : 'text-white'}`}>
                                            {isUpdating ? <RefreshCw className="w-8 h-8 animate-spin mx-auto text-red-600" /> : units}
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => updateInventory(type, 'subtract')}
                                            disabled={isUpdating || units === 0}
                                            className="flex-1 py-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 disabled:opacity-20 transition-all"
                                        >
                                            <Minus className="w-4 h-4 mx-auto text-white" />
                                        </button>
                                        <button
                                            onClick={() => updateInventory(type, 'add')}
                                            disabled={isUpdating}
                                            className="flex-1 py-3 bg-red-600/20 rounded-xl border border-red-500/30 hover:bg-red-600 transition-all group"
                                        >
                                            <Plus className="w-4 h-4 mx-auto text-red-500 group-hover:text-white" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* BROADCAST QUEUE */}
                <div className="card-glass p-10 rounded-[3rem] border-white/5">
                    <div className="flex items-center justify-between mb-10 pb-6 border-b border-white/5">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-red-600/20 rounded-2xl"><Bell className="w-6 h-6 text-red-600" /></div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Active Transmissions</h2>
                        </div>
                        <span className="bg-red-600 text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-[0_0_15px_rgba(220,38,38,0.4)]">
                            {requests.length} Critical Latency
                        </span>
                    </div>

                    {requests.length === 0 ? (
                        <div className="text-center py-24">
                            <Activity className="w-16 h-16 mx-auto mb-6 text-white/5" />
                            <p className="text-gray-600 font-bold uppercase tracking-[0.2em] text-xs">All Clear // No Active High-Priority Loops</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {requests.slice(0, 10).map((req) => (
                                <motion.div
                                    key={req.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={`p-8 rounded-[2rem] border transition-all ${req.urgency === 'critical'
                                        ? 'bg-red-600/10 border-red-500/40'
                                        : 'bg-black/40 border-white/5'
                                        }`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-5">
                                            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-red-600 font-black text-xl shadow-inner">
                                                {req.blood_type}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-white uppercase tracking-tight">{req.patient_name}</h3>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-red-600 mt-1">{req.hospital}</p>
                                                <p className="text-[10px] text-gray-500 mt-2 font-medium">
                                                    ORIGIN: {req.requester_name || 'Anonymous Node'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${req.urgency === 'critical' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' :
                                                    'bg-white/10 text-gray-400'
                                                }`}>
                                                {req.urgency}
                                            </div>
                                            <p className="text-lg font-black text-white mt-4">{req.units_needed} <span className="text-xs text-gray-600 uppercase">units</span></p>
                                        </div>
                                    </div>
                                    <div className="mt-8 flex gap-4">
                                        <button className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all">Intercept Signal</button>
                                        <button className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border border-white/5">Discard</button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL - Configuration Override */}
            <AnimatePresence>
                {editingBank && (
                    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-[100] p-6">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="card-glass p-12 rounded-[3.5rem] border-white/10 w-full max-w-lg shadow-[0_0_100px_rgba(0,0,0,1)]"
                        >
                            <div className="flex items-center justify-between mb-10">
                                <h3 className="text-3xl font-black text-white uppercase tracking-tight">Configuration <span className="text-red-600">Override</span></h3>
                                <button onClick={() => setEditingBank(false)} className="p-4 hover:bg-white/10 rounded-2xl transition-all"><X className="w-6 h-6" /></button>
                            </div>
                            <div className="space-y-6">
                                <FormInput label="Facility Designation" value={bankForm.name} onChange={(v) => setBankForm(p => ({ ...p, name: v }))} />
                                <FormInput label="Geo-Point Coordinates" value={bankForm.location} onChange={(v) => setBankForm(p => ({ ...p, location: v }))} />
                                <FormInput label="Comms Pipeline" value={bankForm.phone} onChange={(v) => setBankForm(p => ({ ...p, phone: v }))} />
                                <FormInput label="Active Cycles" value={bankForm.hours} onChange={(v) => setBankForm(p => ({ ...p, hours: v }))} placeholder="09:00 - 21:00 HR" />
                            </div>
                            <div className="flex gap-4 mt-12">
                                <button
                                    onClick={() => setEditingBank(false)}
                                    className="flex-1 py-5 bg-white/5 border border-white/10 rounded-2xl font-black text-[10px] uppercase tracking-widest text-gray-500 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={updateBankDetails}
                                    className="flex-1 btn-premium py-5 flex items-center justify-center gap-3"
                                >
                                    <Save className="w-5 h-5" /> Commit Params
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const FormInput = ({ label, value, onChange, placeholder }) => (
    <div className="space-y-2">
        <label className="text-[10px] font-black uppercase tracking-widest text-gray-600 ml-1">{label}</label>
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-6 py-4 bg-black/40 border border-white/5 rounded-2xl outline-none focus:border-red-500/50 transition-all text-white placeholder:text-gray-700 font-medium"
        />
    </div>
);

export default BloodBankDashboard;
