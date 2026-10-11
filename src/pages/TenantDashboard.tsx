import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Search, Send, Inbox, Bell, Home, ArrowRight, CheckCircle, XCircle, Clock, Star } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useProperties, useFavorites } from '@/hooks';
import { calculateMatch, rankProperties } from '@/lib/matching';
import PropertyCard from '@/components/PropertyCard';
import type { RentalRequest, Inquiry, Notification, Property, SearchRequirements } from '@/types';

export default function TenantDashboard() {
  const { profile } = useAuth();
  const { properties } = useProperties();
  const { favorites, toggleFavorite, refreshFavorites } = useFavorites();

  const [requests, setRequests] = useState<RentalRequest[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [recentSearches, setRecentSearches] = useState<{ id: string; search_params: SearchRequirements; created_at: string }[]>([]);
  const [favProperties, setFavProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      if (!profile) return;
      setLoading(true);

      const [reqRes, inqRes, notifRes, searchRes, favRes] = await Promise.all([
        supabase.from('rental_requests').select('*').eq('tenant_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('inquiries').select('*').eq('tenant_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('notifications').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('recent_searches').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('favorites').select('property_id').eq('user_id', profile.id),
      ]);

      setRequests((reqRes.data as RentalRequest[]) || []);
      setInquiries((inqRes.data as Inquiry[]) || []);
      setNotifications((notifRes.data as Notification[]) || []);
      setRecentSearches((searchRes.data as { id: string; search_params: SearchRequirements; created_at: string }[]) || []);

      const favIds = (favRes.data || []).map((f) => f.property_id);
      if (favIds.length > 0) {
        const { data: favProps } = await supabase.from('properties').select('*').in('id', favIds);
        setFavProperties((favProps as Property[]) || []);
      }

      setLoading(false);
    };
    fetchAll();
  }, [profile]);

  // Recommended houses - use most recent search or default
  const recommended = (() => {
    const lastSearch = recentSearches[0]?.search_params || {};
    if (Object.keys(lastSearch).length > 0) {
      return rankProperties(properties, lastSearch).slice(0, 3);
    }
    // Default: show top available properties
    return properties
      .filter((p) => p.availability === 'Available')
      .slice(0, 3)
      .map((p) => ({ property: p, match: calculateMatch(p, {}) }));
  })();

  const statusBadge = (status: string) => {
    if (status === 'Accepted') return <span className="px-2 py-0.5 text-xs font-semibold bg-success-50 text-success-700 rounded-full flex items-center gap-1 w-fit"><CheckCircle size={12} /> Accepted</span>;
    if (status === 'Rejected') return <span className="px-2 py-0.5 text-xs font-semibold bg-danger-50 text-danger-700 rounded-full flex items-center gap-1 w-fit"><XCircle size={12} /> Rejected</span>;
    return <span className="px-2 py-0.5 text-xs font-semibold bg-warning-50 text-warning-700 rounded-full flex items-center gap-1 w-fit"><Clock size={12} /> Pending</span>;
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-6 text-white mb-6">
        <h1 className="text-2xl font-bold">Welcome, {profile?.full_name}!</h1>
        <p className="text-primary-100 mt-1">Here's your rental activity overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-danger-50 rounded-xl flex items-center justify-center"><Heart size={22} className="text-danger-500" /></div>
            <div><p className="text-2xl font-bold text-slate-800">{favProperties.length}</p><p className="text-xs text-slate-500">Favorites</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-primary-50 rounded-xl flex items-center justify-center"><Send size={22} className="text-primary-600" /></div>
            <div><p className="text-2xl font-bold text-slate-800">{requests.length}</p><p className="text-xs text-slate-500">Rental Requests</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-accent-50 rounded-xl flex items-center justify-center"><Inbox size={22} className="text-accent-600" /></div>
            <div><p className="text-2xl font-bold text-slate-800">{inquiries.length}</p><p className="text-xs text-slate-500">Inquiries</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-warning-50 rounded-xl flex items-center justify-center"><Bell size={22} className="text-warning-600" /></div>
            <div><p className="text-2xl font-bold text-slate-800">{notifications.filter(n => !n.read).length}</p><p className="text-xs text-slate-500">New Notifications</p></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recommended Houses */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 flex items-center gap-2"><Star size={20} className="text-primary-500" /> Recommended Houses</h2>
              <Link to="/find-houses" className="text-sm text-primary-600 hover:underline flex items-center gap-1">Search More <ArrowRight size={14} /></Link>
            </div>
            {recommended.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recommended.map(({ property, match }) => (
                  <PropertyCard key={property.id} property={property} match={match} isFavorite={favorites.includes(property.id)} onToggleFavorite={(id) => { toggleFavorite(id); refreshFavorites(); }} />
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-sm text-center py-8">No recommendations yet. Search for houses to get personalized recommendations.</p>
            )}
          </div>

          {/* Favorite Houses */}
          <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 flex items-center gap-2"><Heart size={20} className="text-danger-500" /> Favorite Houses</h2>
              <Link to="/favorites" className="text-sm text-primary-600 hover:underline">View All</Link>
            </div>
            {favProperties.length > 0 ? (
              <div className="space-y-2">
                {favProperties.slice(0, 3).map((p) => (
                  <Link key={p.id} to={`/property/${p.id}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-base">
                    <img src={p.photos[0] || ''} alt={p.title} className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 text-sm truncate">{p.title}</p>
                      <p className="text-xs text-slate-500">{p.location} · {p.bhk}BHK · ₹{p.monthly_rent.toLocaleString('en-IN')}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-sm text-center py-8">No favorites yet. Click the heart icon on any property to save it.</p>
            )}
          </div>

          {/* Rental Requests */}
          <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
            <h2 className="font-bold text-slate-800 flex items-center gap-2 mb-4"><Send size={20} className="text-primary-600" /> Rental Requests</h2>
            {requests.length > 0 ? (
              <div className="space-y-3">
                {requests.map((req) => {
                  const prop = properties.find((p) => p.id === req.property_id);
                  return (
                    <div key={req.id} className="flex items-center gap-3 p-3 border border-slate-100 rounded-lg">
                      {prop && <img src={prop.photos[0] || ''} alt="" className="w-12 h-12 rounded-lg object-cover" />}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-800 text-sm truncate">{prop?.title || 'Property removed'}</p>
                        <p className="text-xs text-slate-400">{new Date(req.created_at).toLocaleDateString()}</p>
                        {req.owner_reply && <p className="text-xs text-slate-500 mt-0.5">Owner reply: {req.owner_reply}</p>}
                      </div>
                      {statusBadge(req.status)}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-slate-400 text-sm text-center py-8">No rental requests yet. Request to rent from any property details page.</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Searches */}
          <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
            <h2 className="font-bold text-slate-800 flex items-center gap-2 mb-3"><Search size={18} className="text-slate-400" /> Recent Searches</h2>
            {recentSearches.length > 0 ? (
              <div className="space-y-2">
                {recentSearches.map((s, i) => (
                  <Link key={i} to={`/find-houses?budget=${s.search_params.budget || ''}&location=${s.search_params.location || ''}&bhk=${s.search_params.bhk || ''}&parking=${s.search_params.parking || ''}&furnishing=${s.search_params.furnishing || ''}`} className="block p-2.5 rounded-lg hover:bg-slate-50 text-xs text-slate-600">
                    <p className="font-medium text-slate-700">
                      {s.search_params.bhk && `${s.search_params.bhk}BHK`} {s.search_params.location && `in ${s.search_params.location}`}
                    </p>
                    <p className="text-slate-400 mt-0.5">
                      {s.search_params.budget && `Budget: ₹${s.search_params.budget.toLocaleString('en-IN')} · `}
                      {new Date(s.created_at).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-xs text-center py-4">No recent searches</p>
            )}
          </div>

          {/* Owner Inquiries */}
          <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
            <h2 className="font-bold text-slate-800 flex items-center gap-2 mb-3"><Inbox size={18} className="text-slate-400" /> Owner Inquiries</h2>
            {inquiries.length > 0 ? (
              <div className="space-y-2">
                {inquiries.slice(0, 4).map((inq) => {
                  const prop = properties.find((p) => p.id === inq.property_id);
                  return (
                    <div key={inq.id} className="p-2.5 border border-slate-100 rounded-lg text-xs">
                      <p className="font-medium text-slate-700 truncate">{prop?.title || 'Property'}</p>
                      <p className="text-slate-500 mt-0.5 line-clamp-2">{inq.message}</p>
                      {inq.owner_reply && <p className="text-success-600 mt-1 font-medium">Reply: {inq.owner_reply}</p>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-slate-400 text-xs text-center py-4">No inquiries sent</p>
            )}
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
            <h2 className="font-bold text-slate-800 flex items-center gap-2 mb-3"><Bell size={18} className="text-slate-400" /> Notifications</h2>
            {notifications.length > 0 ? (
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div key={n.id} className={`p-2.5 rounded-lg text-xs ${n.read ? 'bg-slate-50' : 'bg-primary-50 border border-primary-100'}`}>
                    <p className="text-slate-700">{n.message}</p>
                    <p className="text-slate-400 mt-0.5">{new Date(n.created_at).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-xs text-center py-4">No notifications</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
