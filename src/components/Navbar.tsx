import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { Home, Search, Heart, GitCompare, LayoutDashboard, User, LogOut, Menu, X, Bell, Building2, PlusCircle, Inbox, ShieldAlert, Users, ListChecks } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Notification } from '@/types';

export default function Navbar() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const userType = profile?.user_type || 'visitor';
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (profile) {
      fetchNotifications();
    }
  }, [profile, location.pathname]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchNotifications = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) setNotifications(data as Notification[]);
  };

  const markAllRead = async () => {
    if (!profile) return;
    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', profile.id)
      .eq('read', false);
    fetchNotifications();
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const visitorLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/find-houses', label: 'Find Houses', icon: Search },
    { to: '/how-it-works', label: 'How It Works', icon: ListChecks },
    { to: '/login', label: 'Login', icon: LogOut },
    { to: '/register', label: 'Register', icon: User },
  ];

  const tenantLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/find-houses', label: 'Find Houses', icon: Search },
    { to: '/favorites', label: 'Favorites', icon: Heart },
    { to: '/compare', label: 'Compare', icon: GitCompare },
    { to: '/tenant-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const ownerLinks = [
    { to: '/owner-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/my-properties', label: 'My Properties', icon: Building2 },
    { to: '/add-property', label: 'Add Property', icon: PlusCircle },
    { to: '/owner-requests', label: 'Requests', icon: Inbox },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const adminLinks = [
    { to: '/admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin-users', label: 'Users', icon: Users },
    { to: '/admin-owners', label: 'Owners', icon: Users },
    { to: '/admin-properties', label: 'Properties', icon: Building2 },
    { to: '/admin-suspicious', label: 'Suspicious', icon: ShieldAlert },
    { to: '/admin-requests', label: 'Requests', icon: Inbox },
  ];

  const links = userType === 'admin' ? adminLinks : userType === 'owner' ? ownerLinks : profile ? tenantLinks : visitorLinks;

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
              <Home size={20} className="text-white" />
            </div>
            <span className="text-lg font-bold text-slate-800 hidden sm:block">
              RentSmart <span className="text-primary-600">AI</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-base flex items-center gap-1.5 ${
                    isActive(link.to)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  <Icon size={16} /> {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {profile && (
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => { setShowNotif(!showNotif); if (!showNotif && unreadCount > 0) markAllRead(); }}
                  className="relative p-2 text-slate-600 hover:text-primary-600 hover:bg-slate-50 rounded-lg transition-base"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-danger-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {showNotif && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50">
                    <div className="p-3 border-b border-slate-100 font-semibold text-slate-700 text-sm">
                      Notifications
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-sm text-slate-400 text-center">No notifications</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="p-3 border-b border-slate-50 hover:bg-slate-50">
                            <p className="text-sm text-slate-700">{n.message}</p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {new Date(n.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {profile && (
              <button
                onClick={handleSignOut}
                className="hidden lg:flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-base"
              >
                <LogOut size={16} /> Logout
              </button>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-lg"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-3 space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg ${
                    isActive(link.to)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon size={18} /> {link.label}
                </Link>
              );
            })}
            {profile && (
              <button
                onClick={() => { handleSignOut(); setMobileOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-danger-600 hover:bg-danger-50 rounded-lg"
              >
                <LogOut size={18} /> Logout
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
