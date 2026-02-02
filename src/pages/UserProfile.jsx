import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Phone, MapPin, Droplet, Calendar, Edit, Save, X, Loader2, Award, Zap, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

/**
 * USER PROFILE COMPONENT
 * Personal management suite for blood donors and account owners.
 * Theme: 'Shiny Bloody' Dark Mode.
 */
const UserProfile = () => {
    const { user: authUser, updateProfile, logout, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        location: '',
        bloodType: ''
    });

    useEffect(() => {
        if (authUser) {
            setFormData({
                name: authUser.name || '',
                phone: authUser.phone || '',
                location: authUser.location || '',
                bloodType: authUser.blood_type || ''
            });
        }
    }, [authUser]);

    const user = {
        name: authUser?.name || "LifeFlow Node",
        role: authUser?.role === 'admin' ? 'Root Administrator' : 'Blood Guardian',
        bloodType: authUser?.blood_type || "No Signature",
        email: authUser?.email || "Encrypted",
        phone: authUser?.phone || "No Link",
        location: authUser?.location || "Not Tracked",
        lastDonation: "None Recorded",
        donationsCount: 0,
        avatar: authUser?.avatar_url || null
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const result = await updateProfile({
                name: formData.name,
                phone: formData.phone,
                location: formData.location,
                bloodType: formData.bloodType
            });
            if (result.success) {
                toast.success('Identity profile synchronized');
                setIsEditing(false);
            } else {
                toast.error(result.error || 'Update procedure failed');
            }
        } catch (error) {
            toast.error('Sector update link lost');
        } finally {
            setSaving(false);
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-red-600" />
                <p className="text-[10px] font-black uppercase text-gray-500 tracking-[0.3em]">Accessing Personal Archives...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] pt-32 pb-24 px-6 selection:bg-red-600">
            {/* Background Ambience */}
            <div className="fixed top-0 right-0 w-[800px] h-[800px] bg-red-600/5 blur-[150px] rounded-full pointer-events-none -z-10"></div>
            <div className="fixed bottom-0 left-0 w-[600px] h-[600px] bg-red-900/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>

            <div className="max-w-4xl mx-auto space-y-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="card-glass rounded-[3rem] border-white/5 overflow-hidden shadow-2xl relative"
                >
                    {/* Header Decorative Banner */}
                    <div className="h-48 bg-gradient-to-br from-red-600/20 via-red-900/20 to-black relative">
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                        <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-[#0a0a0a]/80 to-transparent"></div>
                    </div>

                    <div className="px-10 pb-12 relative">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-end -mt-20 mb-12 gap-8">
                            <div className="flex flex-col md:flex-row items-end gap-8">
                                <div className="relative group">
                                    <div className="w-40 h-40 rounded-[2.5rem] border-4 border-[#0a0a0a] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden bg-red-600/10 flex items-center justify-center relative group-hover:scale-105 transition-transform duration-500">
                                        {user.avatar ? (
                                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-16 h-16 text-red-600/40" />
                                        )}

                                        {isEditing && (
                                            <div className="absolute inset-0 bg-red-600/40 backdrop-blur-sm flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                                <Edit className="w-8 h-8 text-white mb-2" />
                                                <span className="text-[8px] font-black uppercase text-white tracking-widest">Update Photo</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="absolute -bottom-2 -right-2 bg-red-600 w-8 h-8 rounded-2xl border-4 border-[#0a0a0a] flex items-center justify-center shadow-lg">
                                        <Zap className="w-4 h-4 text-white fill-white" />
                                    </div>
                                </div>

                                <div className="mb-2">
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="text-4xl font-black text-white bg-transparent border-b-2 border-red-600 focus:outline-none uppercase tracking-tighter"
                                        />
                                    ) : (
                                        <h1 className="text-4xl font-black text-white uppercase tracking-tighter sm:leading-none">{user.name}</h1>
                                    )}
                                    <div className="flex items-center gap-3 mt-3">
                                        <span className="text-red-500 font-black uppercase text-[10px] tracking-[0.3em] flex items-center gap-2">
                                            {user.role} <ShieldCheck className="w-3 h-3" />
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                {isEditing ? (
                                    <>
                                        <button onClick={() => setIsEditing(false)} className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">Abort</button>
                                        <button onClick={handleSave} disabled={saving} className="btn-premium px-10 py-4 flex items-center gap-3">
                                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                            <span>Commit</span>
                                        </button>
                                    </>
                                ) : (
                                    <button onClick={() => setIsEditing(true)} className="px-8 py-4 bg-red-600/10 hover:bg-red-600 border border-red-500/20 text-red-500 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all group">
                                        <Edit className="w-4 h-4 inline-block mr-2 group-hover:rotate-12 transition-transform" /> Modify Profile
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            {/* STATS COLUMN */}
                            <div className="space-y-8">
                                <div className="p-8 rounded-[2rem] bg-gradient-to-br from-red-600/20 to-transparent border border-red-500/20 flex flex-col items-center">
                                    <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-6">Blood Signature</p>
                                    <div className="relative group">
                                        <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute inset-0 bg-red-600/20 blur-xl rounded-full opacity-50"></motion.div>
                                        <div className="relative w-24 h-24 flex items-center justify-center">
                                            <Droplet className="w-24 h-24 text-red-600 fill-red-600/20" strokeWidth={1} />
                                            <span className="absolute text-2xl font-black text-white mt-4">{user.bloodType}</span>
                                        </div>
                                    </div>
                                    {isEditing && (
                                        <div className="grid grid-cols-4 gap-2 mt-8 w-full">
                                            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                                                <button
                                                    key={type}
                                                    onClick={() => setFormData({ ...formData, bloodType: type })}
                                                    className={`py-3 rounded-xl text-[10px] font-black transition-all border ${formData.bloodType === type ? 'bg-red-600 border-red-500 text-white' : 'bg-black/40 border-white/5 text-gray-500'
                                                        }`}
                                                >
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="card-glass p-8 rounded-[2rem] border-white/5 space-y-6">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500 border-b border-white/5 pb-4">Lifecycle Stats</h3>
                                    <div className="flex justify-between items-end">
                                        <p className="text-[10px] font-black text-gray-600 uppercase">Donations</p>
                                        <p className="text-3xl font-black text-white leading-none">{user.donationsCount}</p>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <p className="text-[10px] font-black text-gray-600 uppercase">Last Link</p>
                                        <p className="text-xs font-black text-gray-400 uppercase tracking-tighter">{user.lastDonation}</p>
                                    </div>
                                </div>
                            </div>

                            {/* DETAILS COLUMN */}
                            <div className="md:col-span-2 space-y-12">
                                <div className="space-y-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1 h-4 bg-red-600 rounded-full"></div>
                                        <h3 className="text-sm font-black uppercase tracking-widest text-white">Encrypted Data</h3>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                                        <DetailItem icon={Mail} label="Comms Channel" value={user.email} />
                                        <DetailEditItem
                                            icon={Phone}
                                            label="Phone Secure"
                                            value={user.phone}
                                            isEditing={isEditing}
                                            inputValue={formData.phone}
                                            onChange={(v) => setFormData({ ...formData, phone: v })}
                                        />
                                        <DetailEditItem
                                            icon={MapPin}
                                            label="Geo Coordinates"
                                            value={user.location}
                                            isEditing={isEditing}
                                            inputValue={formData.location}
                                            onChange={(v) => setFormData({ ...formData, location: v })}
                                            colSpan={2}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1 h-4 bg-red-600 rounded-full"></div>
                                        <h3 className="text-sm font-black uppercase tracking-widest text-white">System Credentials</h3>
                                    </div>
                                    <div className="flex flex-wrap gap-4">
                                        <Badge label="Validated Identity" icon={ShieldCheck} primary />
                                        <Badge label="Early Adopter" icon={Award} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <div className="text-center">
                    <button className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-700 hover:text-red-500 transition-colors">Terminate Profile Session // Request Data Purge</button>
                </div>
            </div>
        </div>
    );
};

const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-4">
        <div className="p-3 bg-white/5 rounded-xl border border-white/5 transition-transform group-hover:scale-110">
            <Icon className="w-5 h-5 text-gray-500" />
        </div>
        <div>
            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">{label}</p>
            <p className="text-sm font-bold text-white">{value}</p>
        </div>
    </div>
);

const DetailEditItem = ({ icon: Icon, label, value, isEditing, inputValue, onChange, colSpan }) => (
    <div className={`flex items-start gap-4 ${colSpan === 2 ? 'sm:col-span-2' : ''}`}>
        <div className="p-3 bg-white/5 rounded-xl border border-white/5">
            <Icon className="w-5 h-5 text-gray-500" />
        </div>
        <div className="flex-1">
            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">{label}</p>
            {isEditing ? (
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full bg-transparent border-b border-red-600 text-sm font-bold text-white outline-none py-1"
                />
            ) : (
                <p className="text-sm font-bold text-white">{value}</p>
            )}
        </div>
    </div>
);

const Badge = ({ label, icon: Icon, primary }) => (
    <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl border ${primary ? 'bg-red-600/20 border-red-500/30 text-red-500' : 'bg-white/5 border-white/5 text-gray-600'
        }`}>
        <Icon className="w-4 h-4" />
        <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </div>
);

export default UserProfile;
