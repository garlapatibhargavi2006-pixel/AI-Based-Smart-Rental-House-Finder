import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Home, CheckCircle, Inbox, Send, PlusCircle, ArrowRight, CheckCircle2, XCircle, Clock, MessageSquare } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Property, RentalRequest, Inquiry } from '@/types';

export default function OwnerDashboard() {
  const { profile } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [requests, setRequests] = useState<RentalRequest[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      if (!profile) return;
      setLoading(true);
      const [propRes, reqRes, inqRes] = await Promise.all([
        supabase.from('properties').select('*').eq('owner_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('rental_requests').select('*').eq('owner_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('inquiries').select('*').eq('owner_id', profile.id).order('created_at', { ascending: false }),
      ]);
      setProperties((propRes.data as Property[]) || []);
      setRequests((reqRes.data as RentalRequest[]) || []);
      setInquiries((inqRes.data as Inquiry[]) || []);
      setLoading(false);
    };
    fetchAll();
  }, [profile]);

  const available = properties.filter((p) => p.availability === 'Available').length;
  const rented = properties.filter((p) => p.availability === 'Rented').length;
  const newRequests = requests.filter((r) => r.status === 'Pending').length;
  const newInquiries = inquiries.length;

  const statusBadge = (status: string) => {
    if (status === 'Accepted') return <span className="px-2 py-0.5 text-xs font-semibold bg-success-50 text-success-700 rounded-full flex items-center gap-1 w-fit"><CheckCircle2 size={12} /> Accepted</span>;
    if (status === 'Rejected') return <span className="px-2 py-0.5 text-xs font-semibold bg-danger-50 text-danger-700 rounded-full flex items-center gap-1 w-fit"><XCircle size={12} /> Rejected</span>;
    return <span className="px-2 py-0.5 text-xs font-semibold bg-warning-50 text-warning-700 rounded-full flex items-center gap-1 w-fit"><Clock size={12} /> Pending</span>;
  };

  const handleRequestAction = async (id: string, status: 'Accepted' | 'Rejected') => {
    await supabase.from('rental_requests').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    const req = requests.find((r) => r.id === id);
    if (req) {
      await supabase.from('notifications').insert({
        user_id: req.tenant_id,
        message: `Your rental request has been ${status.toLowerCase()}.`,
        type: status === 'Accepted' ? 'success' : 'info',
        link: '/tenant-dashboard',
      });
    }
    setRequests(requests.map((r) => r.id === id ? { ...r, status } : r));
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
      <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-6 text-white mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Owner Dashboard</h1>
          <p className="text-primary-100 mt-1">Welcome, {profile?.full_name}! Manage your rental properties here.</p>
        </div>
        <Link to="/add-property" className="px-4 py-2.5 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-base flex items-center gap-2">
          <PlusCircle size={20} /> Add Property
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-primary-50 rounded-xl flex items-center justify-center"><Building2 size={22} className="text-primary-600" /></div>
            <div><p className="text-2xl font-bold text-slate-800">{properties.length}</p><p className="text-xs text-slate-500">Total Properties</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-success-50 rounded-xl flex items-center justify-center"><CheckCircle size={22} className="text-success-600" /></div>
            <div><p className="text-2xl font-bold text-slate-800">{available}</p><p className="text-xs text-slate-500">Available</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center"><Home size={22} className="text-slate-600" /></div>
            <div><p className="text-2xl font-bold text-slate-800">{rented}</p><p className="text-xs text-slate-500">Rented</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-warning-50 rounded-xl flex items-center justify-center"><Send size={22} className="text-warning-600" /></div>
            <div><p className="text-2xl font-bold text-slate-800">{newRequests}</p><p className="text-xs text-slate-500">New Requests</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-accent-50 rounded-xl flex items-center justify-center"><Inbox size={22} className="text-accent-600" /></div>
            <div><p className="text-2xl font-bold text-slate-800">{newInquiries}</p><p className="text-xs text-slate-500">Inquiries</p></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Rental Requests */}
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 flex items-center gap-2"><Send size={20} className="text-primary-600" /> Rental Requests</h2>
            <Link to="/owner-requests" className="text-sm text-primary-600 hover:underline flex items-center gap-1">View All <ArrowRight size={14} /></Link>
          </div>
          {requests.length > 0 ? (
            <div className="space-y-3">
              {requests.slice(0, 5).map((req) => {
                const prop = properties.find((p) => p.id === req.property_id);
                return (
                  <div key={req.id} className="p-3 border border-slate-100 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-slate-800 text-sm truncate">{prop?.title || 'Property'}</p>
                      {statusBadge(req.status)}
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-2">{req.message || 'No message'}</p>
                    {req.status === 'Pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleRequestAction(req.id, 'Accepted')} className="px-3 py-1 text-xs font-medium bg-success-500 text-white rounded-lg hover:bg-success-600">Accept</button>
                        <button onClick={() => handleRequestAction(req.id, 'Rejected')} className="px-3 py-1 text-xs font-medium bg-danger-500 text-white rounded-lg hover:bg-danger-600">Reject</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-slate-400 text-sm text-center py-8">No rental requests yet.</p>
          )}
        </div>

        {/* My Properties Quick View */}
        <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 flex items-center gap-2"><Building2 size={20} className="text-primary-600" /> My Properties</h2>
            <Link to="/my-properties" className="text-sm text-primary-600 hover:underline flex items-center gap-1">View All <ArrowRight size={14} /></Link>
          </div>
          {properties.length > 0 ? (
            <div className="space-y-2">
              {properties.slice(0, 5).map((p) => (
                <Link key={p.id} to={`/property/${p.id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-base">
                  <img src={p.photos[0] || ''} alt="" className="w-14 h-14 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 text-sm truncate">{p.title}</p>
                    <p className="text-xs text-slate-500">{p.location} · ₹{p.monthly_rent.toLocaleString('en-IN')}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${p.availability === 'Available' ? 'bg-success-50 text-success-700' : 'bg-slate-100 text-slate-600'}`}>
                    {p.availability}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-400 text-sm mb-3">No properties yet.</p>
              <Link to="/add-property" className="text-sm text-primary-600 hover:underline">Add your first property</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
