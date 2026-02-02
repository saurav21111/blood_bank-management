import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Phone, MapPin, Droplet, Eye, EyeOff, Loader2, Heart, ArrowRight, ArrowLeft, Building2, UserCircle } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * REGISTRATION COMPONENT
 * Multi-step form for creating new user accounts (Normal Users or Blood Bank Managers).
 * Features location fetching and role-based fields.
 */
const Register = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(0); // Current step in the multi-step flow
    const [loading, setLoading] = useState(false); // Global loading state
    const [showPassword, setShowPassword] = useState(false);

    // Data stores for dropdowns
    const [locations, setLocations] = useState({ states: [], districts: [], cities: [] });
    const [banks, setBanks] = useState([]);

    // Comprehensive form data state
    const [formData, setFormData] = useState({
        userType: 'normal', // 'normal' (donor/recipient) or 'blood_bank' (manager)
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        firstname: '',
        lastname: '',
        age: '',
        phone: '',
        bloodType: '',
        state: '',
        district: '',
        cityVillage: '',
        // Blood bank specific fields
        bloodBankId: '', // selection of an existing bank
        bankName: '', // name for a brand new bank
        bankLocation: '',
        bankPhone: '',
        bankHours: ''
    });

    // EFFECT: Initial data fetching (States and Existing Banks)
    useEffect(() => {
        // Fetch states from backend
        fetch('http://localhost:3001/api/locations/states')
            .then(res => res.json())
            .then(data => setLocations(prev => ({ ...prev, states: data.states })))
            .catch(err => console.error('Failed to fetch states:', err));

        // Fetch registered blood banks
        fetch('http://localhost:3001/api/banks')
            .then(res => res.json())
            .then(data => setBanks(data.banks || []))
            .catch(err => console.error('Failed to fetch banks:', err));
    }, []);

    // EFFECT: Dependency fetching for location dropdowns
    useEffect(() => {
        if (formData.state) {
            fetch(`http://localhost:3001/api/locations/districts/${encodeURIComponent(formData.state)}`)
                .then(res => res.json())
                .then(data => setLocations(prev => ({ ...prev, districts: data.districts, cities: [] })))
                .catch(console.error);
        }
    }, [formData.state]);

    useEffect(() => {
        if (formData.district) {
            fetch(`http://localhost:3001/api/locations/cities/${encodeURIComponent(formData.district)}`)
                .then(res => res.json())
                .then(data => setLocations(prev => ({ ...prev, cities: data.cities })))
                .catch(console.error);
        }
    }, [formData.district]);

    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    /**
     * Update form state on input change
     */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    /**
     * VALIDATION LOGIC FOR EACH STEP
     */
    const validateStep1 = () => {
        if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
            toast.error('Please fill all required fields');
            return false;
        }
        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return false;
        }
        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return false;
        }
        return true;
    };

    const validateStep2 = () => {
        if (!formData.firstname || !formData.lastname) {
            toast.error('First and Last name are required');
            return false;
        }
        return true;
    };

    const validateBloodBankStep = () => {
        if (formData.userType === 'blood_bank') {
            if (!formData.bloodBankId && !formData.bankName) {
                toast.error('Please select an existing bank or create a new one');
                return false;
            }
            if (formData.bankName && !formData.bankLocation) {
                toast.error('Please provide the blood bank location');
                return false;
            }
        }
        return true;
    };

    /**
     * FINAL REGISTRATION EXECUTION
     */
    const handleRegister = async () => {
        if (!validateBloodBankStep()) return;

        setLoading(true);
        try {
            const res = await fetch('http://localhost:3001/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();

            if (res.ok) {
                toast.success('Registration successful! You can now login.');
                navigate('/login');
            } else {
                toast.error(data.error || 'Registration failed');
            }
        } catch (error) {
            toast.error('Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Reusable UI components tracking 'shiny blood' theme
    const inputClass = "w-full pl-12 pr-4 py-3.5 bg-black/50 border border-white/5 rounded-xl text-white placeholder:text-gray-600 focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 transition-all outline-none";
    const labelClass = "block text-xs font-bold text-gray-500 uppercase ml-1 mb-2";

    const totalSteps = formData.userType === 'blood_bank' ? 5 : 4;

    return (
        <div className="min-h-screen pt-20 flex bg-[#0a0a0a] relative overflow-hidden">
            {/* Background Ambience */}
            <div className="absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-red-600/10 to-transparent pointer-events-none"></div>

            {/* Left Side - Hero / Brand */}
            <div className="hidden lg:flex flex-1 flex-col items-center justify-center p-12 border-r border-white/5 bg-black/20">
                <div className="text-center">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="p-6 bg-red-600/10 border border-red-500/20 rounded-full inline-block mb-8 shadow-[0_0_50px_rgba(220,38,38,0.1)]"
                    >
                        <Droplet className="w-20 h-20 text-red-600" fill="currentColor" />
                    </motion.div>
                    <h2 className="text-5xl font-black text-white mb-6 uppercase tracking-tight">
                        {formData.userType === 'blood_bank' ? 'Manager Access' : 'Join the Network'}
                    </h2>
                    <p className="text-xl text-gray-400 max-w-md mx-auto leading-relaxed">
                        {formData.userType === 'blood_bank'
                            ? 'Register your facility and streamline your inventory management process with realtime tracking.'
                            : 'Create your digital life-saver profile today. Every registration strengthens our lifeline.'}
                    </p>
                </div>
            </div>

            {/* Right Side - Multi-step Registration Form */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 z-10 overflow-y-auto">
                <div className="w-full max-w-md card-glass p-8 md:p-12 rounded-[2.5rem] border-white/5 shadow-2xl">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-black text-white mb-2 tracking-tighter uppercase">Registration</h1>
                        <p className="text-gray-500 font-bold text-xs tracking-widest uppercase">Progress: Step {step} / {totalSteps}</p>
                    </div>

                    {/* Progressive Step Navbar */}
                    <div className="flex gap-2 mb-10">
                        {Array.from({ length: totalSteps + 1 }, (_, i) => i).map(s => (
                            <div key={s} className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${s <= step ? 'bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.5)]' : 'bg-white/5'}`} />
                        ))}
                    </div>

                    <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="space-y-6">

                        {/* Step 0: User Type Selection */}
                        {step === 0 && (
                            <div className="space-y-4">
                                <div onClick={() => setFormData(prev => ({ ...prev, userType: 'normal' }))} className={`p-6 rounded-2xl border cursor-pointer transition-all ${formData.userType === 'normal' ? 'bg-red-600/10 border-red-500 shadow-[0_0_20px_rgba(220,38,38,0.15)]' : 'bg-black/40 border-white/5 hover:border-white/10'}`}>
                                    <div className="flex items-center gap-4">
                                        <div className={`p-4 rounded-xl ${formData.userType === 'normal' ? 'bg-red-600' : 'bg-white/5'}`}>
                                            <UserCircle className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-black text-white uppercase tracking-tight">Regular User</h3>
                                            <p className="text-xs text-gray-500 mt-1">Donate or request blood securely</p>
                                        </div>
                                    </div>
                                </div>

                                <div onClick={() => setFormData(prev => ({ ...prev, userType: 'blood_bank' }))} className={`p-6 rounded-2xl border cursor-pointer transition-all ${formData.userType === 'blood_bank' ? 'bg-red-600/10 border-red-500 shadow-[0_0_20px_rgba(220,38,38,0.15)]' : 'bg-black/40 border-white/5 hover:border-white/10'}`}>
                                    <div className="flex items-center gap-4">
                                        <div className={`p-4 rounded-xl ${formData.userType === 'blood_bank' ? 'bg-red-600' : 'bg-white/5'}`}>
                                            <Building2 className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-black text-white uppercase tracking-tight">Bank Manager</h3>
                                            <p className="text-xs text-gray-500 mt-1">Manage stocks and active requests</p>
                                        </div>
                                    </div>
                                </div>

                                <button onClick={() => setStep(1)} className="w-full btn-premium py-4 mt-8 flex items-center justify-center gap-2">
                                    Next Phase <ArrowRight size={20} />
                                </button>
                            </div>
                        )}

                        {/* Step 1: Authentication Details */}
                        {step === 1 && (
                            <div className="space-y-5">
                                <div className="space-y-1 relative group">
                                    <label className={labelClass}>Identifer</label>
                                    <User className="absolute left-4 top-10 h-5 w-5 text-gray-600 group-focus-within:text-red-500" />
                                    <input type="text" name="username" value={formData.username} onChange={handleChange} className={inputClass} placeholder="Username" />
                                </div>
                                <div className="space-y-1 relative group">
                                    <label className={labelClass}>Email Access</label>
                                    <Mail className="absolute left-4 top-10 h-5 w-5 text-gray-600 group-focus-within:text-red-500" />
                                    <input type="email" name="email" value={formData.email} onChange={handleChange} className={inputClass} placeholder="active@email.com" />
                                </div>
                                <div className="space-y-1 relative group">
                                    <label className={labelClass}>Secret Phrase</label>
                                    <Lock className="absolute left-4 top-10 h-5 w-5 text-gray-600 group-focus-within:text-red-500" />
                                    <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} className={inputClass} placeholder="••••••••" />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-10 text-gray-600 hover:text-white transition-colors">
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                                <div className="space-y-1 relative group">
                                    <label className={labelClass}>Confirm Phrase</label>
                                    <Lock className="absolute left-4 top-10 h-5 w-5 text-gray-600 group-focus-within:text-red-500" />
                                    <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className={inputClass} placeholder="••••••••" />
                                </div>
                                <div className="flex gap-4 mt-8">
                                    <button onClick={() => setStep(0)} className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold flex items-center justify-center gap-2 border border-white/10 transition-all">
                                        <ArrowLeft size={18} /> Back
                                    </button>
                                    <button onClick={() => validateStep1() && setStep(2)} className="flex-1 btn-premium py-4 flex items-center justify-center gap-2">
                                        Next <ArrowRight size={18} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Personal Profile */}
                        {step === 2 && (
                            <div className="space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className={labelClass}>First Name</label>
                                        <input type="text" name="firstname" value={formData.firstname} onChange={handleChange} className={inputClass} style={{ paddingLeft: '1rem' }} placeholder="John" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelClass}>Last Name</label>
                                        <input type="text" name="lastname" value={formData.lastname} onChange={handleChange} className={inputClass} style={{ paddingLeft: '1rem' }} placeholder="Doe" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className={labelClass}>Age Level</label>
                                        <input type="number" name="age" value={formData.age} onChange={handleChange} className={inputClass} style={{ paddingLeft: '1rem' }} placeholder="25" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelClass}>Contact Number</label>
                                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className={inputClass} style={{ paddingLeft: '1rem' }} placeholder="Mobile" />
                                    </div>
                                </div>
                                {formData.userType === 'normal' && (
                                    <div className="space-y-4">
                                        <label className={labelClass}>Blood Signature</label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {bloodTypes.map(type => (
                                                <button
                                                    key={type}
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({ ...prev, bloodType: type }))}
                                                    className={`p-3 rounded-xl font-bold text-xs transition-all border ${formData.bloodType === type ? 'bg-red-600 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'bg-black/40 border-white/5 text-gray-500 hover:border-red-500/30'}`}
                                                >
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <div className="flex gap-4 mt-8">
                                    <button onClick={() => setStep(1)} className="flex-1 py-4 bg-white/5 text-white rounded-xl font-bold border border-white/10 hover:bg-white/10">
                                        Back
                                    </button>
                                    <button onClick={() => validateStep2() && setStep(3)} className="flex-1 btn-premium py-4">
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Location Registry */}
                        {step === 3 && (
                            <div className="space-y-5">
                                <div className="space-y-1 relative group">
                                    <label className={labelClass}>State / Region</label>
                                    <MapPin className="absolute left-4 top-10 h-5 w-5 text-gray-600" />
                                    <select name="state" value={formData.state} onChange={handleChange} className={`${inputClass} appearance-none`}>
                                        <option value="" className="bg-black">Select Region</option>
                                        {locations.states.map(state => <option key={state} value={state} className="bg-black">{state}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1 relative group">
                                    <label className={labelClass}>District / Zone</label>
                                    <MapPin className="absolute left-4 top-10 h-5 w-5 text-gray-600" />
                                    <select name="district" value={formData.district} onChange={handleChange} className={`${inputClass} appearance-none`} disabled={!formData.state}>
                                        <option value="" className="bg-black">Select Zone</option>
                                        {locations.districts.map(d => <option key={d} value={d} className="bg-black">{d}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClass}>Specific Point (City/Village)</label>
                                    <input type="text" name="cityVillage" value={formData.cityVillage} onChange={handleChange} className={inputClass} style={{ paddingLeft: '1rem' }} placeholder="Location name" list="cities" />
                                    <datalist id="cities">
                                        {locations.cities.map(c => <option key={c} value={c} />)}
                                    </datalist>
                                </div>
                                <div className="flex gap-4 mt-8">
                                    <button onClick={() => setStep(2)} className="flex-1 py-4 bg-white/5 text-white border border-white/10 rounded-xl hover:bg-white/10">
                                        Back
                                    </button>
                                    {formData.userType === 'normal' ? (
                                        <button onClick={handleRegister} disabled={loading} className="flex-1 btn-premium py-4">
                                            {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : 'Complete Registration'}
                                        </button>
                                    ) : (
                                        <button onClick={() => setStep(4)} className="flex-1 btn-premium py-4">
                                            Final Step
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Step 4: Facility Registry (Banks Only) */}
                        {step === 4 && formData.userType === 'blood_bank' && (
                            <div className="space-y-5">
                                <div className="text-center mb-6">
                                    <div className="p-4 bg-red-600/10 border border-red-500/20 rounded-full inline-block mb-2">
                                        <Building2 className="w-8 h-8 text-red-600" />
                                    </div>
                                    <h3 className="text-lg font-black text-white uppercase tracking-tight">Facility Assignment</h3>
                                </div>

                                {banks.length > 0 && (
                                    <div className="space-y-1">
                                        <label className={labelClass}>Assign to Existing Bank</label>
                                        <select
                                            name="bloodBankId"
                                            value={formData.bloodBankId}
                                            onChange={(e) => {
                                                handleChange(e);
                                                if (e.target.value) {
                                                    setFormData(prev => ({ ...prev, bankName: '', bankLocation: '', bankPhone: '', bankHours: '' }));
                                                }
                                            }}
                                            className={`${inputClass} appearance-none`}
                                            style={{ paddingLeft: '1rem' }}
                                        >
                                            <option value="" className="bg-black">-- CREATE NEW REGISTRY --</option>
                                            {banks.map(bank => (
                                                <option key={bank.id} value={bank.id} className="bg-black">{bank.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {!formData.bloodBankId && (
                                    <div className="space-y-4 py-4 border-t border-white/5">
                                        <div className="space-y-1">
                                            <label className={labelClass}>Facility Name</label>
                                            <input type="text" name="bankName" value={formData.bankName} onChange={handleChange} className={inputClass} style={{ paddingLeft: '1rem' }} placeholder="City Blood Bank" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className={labelClass}>Operating Hours</label>
                                            <input type="text" name="bankHours" value={formData.bankHours} onChange={handleChange} className={inputClass} style={{ paddingLeft: '1rem' }} placeholder="9:00 AM - 9:00 PM" />
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-4 mt-8">
                                    <button onClick={() => setStep(3)} className="flex-1 py-4 bg-white/5 text-white border border-white/10 rounded-xl hover:bg-white/10">
                                        Back
                                    </button>
                                    <button onClick={handleRegister} disabled={loading} className="flex-1 btn-premium py-4">
                                        {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : 'Complete Access'}
                                    </button>
                                </div>
                            </div>
                        )}

                    </motion.div>

                    <div className="mt-10 text-center border-t border-white/10 pt-8">
                        <p className="text-gray-500 text-sm">
                            Already part of the network? <Link to="/login" className="text-red-600 font-bold hover:underline ml-1">Sign in here</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
