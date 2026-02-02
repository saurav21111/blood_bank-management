import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Droplet, User, LogOut, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = ({ onLogout, isBloodBankUser }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Try to get user from AuthContext
  let authUser = null;
  let logout = null;
  try {
    const auth = useAuth();
    authUser = auth?.user;
    logout = auth?.logout;
  } catch (e) {
    // AuthContext not available
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  // Different nav links based on user type
  const navLinks = isBloodBankUser || authUser?.user_type === 'blood_bank' ? [
    { name: 'Home', path: '/' },
    { name: 'Manage Inventory', path: '/bank-dashboard' },
    { name: 'Dashboard', path: '/dashboard' },
  ] : [
    { name: 'Home', path: '/' },
    { name: 'Donate Blood', path: '/donor' },
    { name: 'Request Blood', path: '/request' },
    { name: 'Dashboard', path: '/dashboard' },
  ];

  const isActive = (path) => location.pathname === path;

  // Get user initials or first letter
  const getUserInitial = () => {
    if (authUser?.name) {
      return authUser.name.charAt(0).toUpperCase();
    }
    if (authUser?.email) {
      return authUser.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const handleLogout = async () => {
    setShowProfileMenu(false);
    if (logout) {
      await logout();
    }
    toast.success('Logged out successfully');
    navigate('/');
    window.location.reload();
  };

  return (
    <nav className="fixed w-full z-50 top-0 start-0 border-b border-white/5 bg-black/40 backdrop-blur-xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between mx-auto p-4">
          {/* LOGO SECTION */}
          <Link to="/" className="flex items-center space-x-3 rtl:space-x-reverse group">
            <div className="relative">
              <Droplet className="h-8 w-8 text-red-600 group-hover:scale-125 group-hover:rotate-12 transition-all duration-500" fill="currentColor" />
              <div className="absolute inset-0 bg-red-600 blur-xl opacity-0 group-hover:opacity-40 transition-opacity rounded-full"></div>
            </div>
            <span className="self-center text-2xl font-black whitespace-nowrap text-white tracking-tighter">
              Life<span className="text-red-600">Flow</span>
            </span>
          </Link>

          {/* MOBILE TOGGLE */}
          <button
            onClick={toggleMenu}
            type="button"
            className="inline-flex items-center p-2 w-10 h-10 justify-center text-gray-400 rounded-lg md:hidden hover:bg-white/10 focus:outline-none"
          >
            <span className="sr-only">Open main menu</span>
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* DESKTOP NAV LINKS */}
          <div className="hidden w-full md:block md:w-auto">
            <ul className="flex items-center space-x-8">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className={`text-sm font-bold uppercase tracking-widest transition-all duration-300 hover:text-red-500 ${isActive(link.path)
                      ? 'text-red-600'
                      : 'text-gray-400'
                      }`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}

              {/* USER TYPE BADGE */}
              {(isBloodBankUser || authUser?.user_type === 'blood_bank') && (
                <li>
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-600/20 text-red-500 border border-red-500/30 rounded-full text-[10px] font-black uppercase tracking-widest">
                    <Building2 className="w-3 h-3" /> Bank Manager
                  </span>
                </li>
              )}

              {/* PROFILE DROPDOWN */}
              <li className="relative" ref={profileMenuRef}>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className={`relative p-[2px] rounded-full bg-gradient-to-tr from-red-600 to-transparent transition-all hover:scale-110 ${isActive('/profile') ? 'from-red-600 to-white' : ''}`}
                >
                  <div className="bg-[#0a0a0a] rounded-full p-1">
                    {authUser?.avatar_url ? (
                      <img src={authUser.avatar_url} alt="Profile" className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-black text-sm">
                        {getUserInitial()}
                      </div>
                    )}
                  </div>
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {showProfileMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900 truncate">{authUser?.name || 'User'}</p>
                        <p className="text-xs text-gray-500 truncate">{authUser?.email}</p>
                        {authUser?.user_type === 'blood_bank' && (
                          <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full text-xs">
                            <Building2 className="w-3 h-3" /> Bank Manager
                          </span>
                        )}
                      </div>
                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setShowProfileMenu(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        >
                          <User className="w-4 h-4" />
                          View Profile
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <ul className="flex flex-col p-4 space-y-4 font-medium text-center">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`block py-2 px-3 rounded transition-colors duration-200 ${isActive(link.path)
                      ? 'text-rose-600 bg-rose-50'
                      : 'text-gray-900 hover:bg-gray-50 hover:text-rose-600'
                      }`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
              {/* Mobile Profile Link */}
              <li>
                <Link
                  to="/profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-3 py-3 px-4 bg-rose-50 rounded-xl text-rose-600 font-medium"
                >
                  {authUser?.avatar_url ? (
                    <img
                      src={authUser.avatar_url}
                      alt="Profile"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center text-white font-bold text-xs">
                      {getUserInitial()}
                    </div>
                  )}
                  <span>{authUser?.name || 'My Profile'}</span>
                </Link>
              </li>
              {/* Mobile Logout */}
              <li>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-gray-100 rounded-xl text-gray-700 font-medium hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
