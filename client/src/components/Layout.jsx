import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { 
  LayoutDashboard, 
  Sprout, 
  ScanLine, 
  FileText, 
  History, 
  LogOut, 
  Menu, 
  X, 
  User 
} from 'lucide-react';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setUserProfile(data || { full_name: user.email.split('@')[0], region: 'General' });
      }
    }
    getProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Fields', path: '/fields', icon: Sprout },
    { name: 'New Advisory', path: '/advisory/new', icon: FileText },
    { name: 'Disease Scanner', path: '/diagnose', icon: ScanLine },
    { name: 'History & Logs', path: '/history', icon: History }
  ];

  const activeClass = "bg-primary-700 text-white font-medium";
  const inactiveClass = "text-primary-100 hover:bg-primary-600/50 hover:text-white transition-colors duration-150";

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-primary-800 text-white flex-shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-primary-700">
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl tracking-wide">
            <Sprout className="w-6 h-6 text-green-300" />
            <span>AgriWise AI</span>
          </Link>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm ${isActive ? activeClass : inactiveClass}`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-primary-700 bg-primary-900/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-sm font-semibold">
              {userProfile?.full_name ? userProfile.full_name[0].toUpperCase() : <User className="w-4 h-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{userProfile?.full_name || 'Farmer'}</p>
              <p className="text-xs text-primary-300 truncate">{userProfile?.region || 'Default Region'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold text-primary-200 hover:text-white hover:bg-primary-700/50 rounded-md transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden bg-slate-900/60 transition-opacity">
          <div className="relative flex flex-col w-full max-w-xs bg-primary-850 bg-primary-800 text-white shadow-xl h-full animate-slide-in">
            <div className="absolute top-0 right-0 -mr-12 pt-4">
              <button
                onClick={() => setSidebarOpen(false)}
                className="flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
            <div className="h-16 flex items-center px-6 border-b border-primary-700">
              <Link to="/dashboard" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2 font-bold text-xl">
                <Sprout className="w-6 h-6 text-green-300" />
                <span>AgriWise AI</span>
              </Link>
            </div>
            <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm ${isActive ? activeClass : inactiveClass}`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-primary-700 bg-primary-900/50">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-sm font-semibold">
                  {userProfile?.full_name ? userProfile.full_name[0].toUpperCase() : <User className="w-4 h-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{userProfile?.full_name || 'Farmer'}</p>
                  <p className="text-xs text-primary-300 truncate">{userProfile?.region || 'Default Region'}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold text-primary-200 hover:text-white hover:bg-primary-700/50 rounded-md transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-200 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 text-slate-500 hover:text-slate-700 md:hidden rounded-lg hover:bg-slate-100"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1 md:flex-initial">
            <h1 className="text-lg font-bold text-slate-800 tracking-tight hidden md:block">AgriWise AI advisory Platform</h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live telemetry online
            </span>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
