import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Droplet, ArrowRight, User, Lock, Heart, Mail, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Login = ({ onConnect }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(''); // State for OTP input
  const [step, setStep] = useState('login'); // 'login' or 'otp'
  const [email, setEmail] = useState(''); // Stored email after login success for OTP verification

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Handle Google Login (Redirects to backend)
  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:3001/auth/google';
  };

  /**
   * STEP 1: Handle initial login (username/password)
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error('Please enter username and password');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (res.ok && data.status === 'OTP_SENT') {
        // Backend validated credentials and sent OTP
        setEmail(data.email);
        setStep('otp');
        toast.success(data.message);
      } else if (res.ok && data.token) {
        // Fallback for when OTP isn't required (if backend changed)
        loginSuccess(data);
      } else {
        toast.error(data.error || 'Login failed');
      }
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * STEP 2: Handle OTP verification
   */
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    if (!otp) {
      toast.error('Please enter the verification code');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();

      if (res.ok) {
        loginSuccess(data);
      } else {
        toast.error(data.error || 'Invalid OTP');
      }
    } catch (error) {
      toast.error('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Helper to handle successful authentication
   */
  const loginSuccess = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    toast.success('Login Successful!');
    if (onConnect) onConnect();
    navigate('/');
    window.location.reload();
  };

  return (
    <div className="min-h-screen pt-20 flex bg-[#0a0a0a] relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,_rgba(153,0,0,0.15),_transparent)] pointer-events-none"></div>

      {/* Login Card Container */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24 z-10 w-full lg:w-[480px]">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mx-auto w-full max-w-sm lg:w-96 card-glass p-8 rounded-3xl border border-white/5 shadow-[0_0_50px_rgba(0,0,0,0.5)]"
        >
          <div className="text-center lg:text-left mb-8">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-4">
              <div className="p-3 bg-red-600/20 rounded-2xl border border-red-500/30">
                <Droplet className="h-8 w-8 text-red-500" fill="currentColor" />
              </div>
              <h1 className="text-3xl font-black text-white tracking-tighter">Life<span className="text-red-600">Flow</span></h1>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {step === 'login' ? 'Welcome Back' : 'Verify Identity'}
            </h2>
            <p className="text-gray-400 text-sm">
              {step === 'login'
                ? 'Sign in to access your dashboard'
                : `Enter the 6-digit code sent to ${email}`}
            </p>
          </div>

          {step === 'login' ? (
            <div className="space-y-6">
              {/* Google OAuth Button */}
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-all active:scale-95"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Sign in with Google
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                <div className="relative flex justify-center text-xs uppercase tracking-widest"><span className="px-2 bg-[#121212] text-gray-500">Or use credentials</span></div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Username</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-3.5 h-5 w-5 text-gray-500 group-focus-within:text-red-500 transition-colors" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-black/50 border border-white/5 rounded-xl text-white placeholder:text-gray-600 focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
                      placeholder="Username or email"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-500 group-focus-within:text-red-500 transition-colors" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-12 py-3.5 bg-black/50 border border-white/5 rounded-xl text-white placeholder:text-gray-600 focus:border-red-500/50 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
                      placeholder="••••••••"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3.5 text-gray-500 transition-colors hover:text-white">
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-premium flex items-center justify-center gap-2 py-4 shadow-[0_0_20px_rgba(239,68,68,0.2)]"
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>Continue <ArrowRight className="h-5 w-5" /></>}
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-6">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Verification Code</label>
                <input
                  autoFocus
                  type="text"
                  maxLength="6"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center text-4xl font-black tracking-[1em] py-5 bg-black/50 border border-white/10 rounded-2xl text-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all outline-none"
                  placeholder="000000"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-premium flex items-center justify-center gap-2 py-4"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>Verify & Access <ArrowRight className="h-5 w-5" /></>}
              </button>

              <button
                type="button"
                onClick={() => setStep('login')}
                className="w-full text-center text-gray-500 text-sm hover:text-white transition-colors"
              >
                Back to Login
              </button>
            </form>
          )}

          <div className="mt-8 text-center border-t border-white/10 pt-6 space-y-4">
            <p className="text-sm text-gray-500">
              New to LifeFlow?{' '}
              <Link to="/register" className="text-red-500 font-bold hover:underline">Create account</Link>
            </p>

            <div className="pt-2">
              <Link to="/admin" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-600 hover:text-red-500 transition-colors">
                <ShieldCheck className="w-3 h-3" /> Admin System Access
              </Link>
            </div>
          </div>

          {/* Developer Hint - Helping the user understand the new OTP logic */}
          <div className="mt-6 p-4 rounded-2xl bg-red-600/5 border border-red-500/10">
            <p className="text-[10px] text-gray-500 font-medium leading-relaxed italic">
              * Developer Note: If testing locally, check your server terminal for the 6-digit verification code after clicking continue.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Shiny Hero Section */}
      <div className="hidden lg:flex relative flex-1 items-center justify-center p-20">
        <div className="absolute inset-0 bg-gradient-to-br from-[#7f1d1d] to-[#0a0a0a] -z-10 opacity-30"></div>
        <div className="relative w-full max-w-lg">
          {/* Decorative Elements */}
          <div className="absolute -top-20 -left-20 w-64 h-64 bg-red-600/20 blur-[100px] rounded-full"></div>
          <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-red-900/10 blur-[120px] rounded-full"></div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="card-glass p-12 rounded-[3rem] border-white/10 text-center relative z-10"
          >
            <div className="inline-block p-6 bg-red-600 shadow-[0_0_40px_rgba(239,68,68,0.4)] rounded-full mb-8">
              <Heart className="h-16 w-16 text-white fill-white" />
            </div>
            <h2 className="text-4xl font-black text-white mb-6 uppercase tracking-tight">Every Drop <br /><span className="text-red-600">Saves A Life</span></h2>
            <p className="text-gray-400 text-lg leading-relaxed">
              Experience the future of blood donation. Shiny, secure, and blazing fast. Join the elite network of lifesavers today.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
