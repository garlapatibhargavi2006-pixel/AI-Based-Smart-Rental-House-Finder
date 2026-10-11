import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { Profile, Property, RentalRequest } from '@/types';
import { Users, Building2, ShieldAlert, Send, Trash2, CheckCircle, XCircle, AlertTriangle, ShieldCheck, Home, Mail, Phone, MapPin } from 'lucide-react';

interface AdminListProps {
  type: 'users' | 'owners' | 'properties' | 'suspicious' | 'requests';
}

export default function AdminList({ type }: AdminListProps) {
  const [data, setData] = useState<any[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      if (type === 'users') {
        const { data } = await supabase.from('profiles').select('*').eq('user_type', 'tenant').order('created_at', { ascending: false });
        setData((data as Profile[]) || []);
      } else if (type === 'owners') {
        const { data } = await supabase.from('profiles').select('*').eq('user_type', 'owner').order('created_at', { ascending: false });
        setData((data as Profile[]) || []);
      } else if (type === 'properties') {
        const { data } = await supabase.from('properties').select('*').order('created_at', { ascending: false });
        setData((data as Property[]) || []);
      } else if (type === 'suspicious') {
        const { data } = await supabase.from('properties').select('*').eq('suspicious', true).order('created_at', { ascending: false });
        setData((data as Property[]) || []);
      } else if (type === 'requests') {
        const [reqRes, propRes] = await Promise.all([
          supabase.from('rental_requests').select('*').order('created_at', { ascending: false }),
          supabase.from('properties').select('*'),
        ]);
        setData((reqRes.data as RentalRequest[]) || []);
        setProperties((propRes.data as Property[]) || []);
      }
      setLoading(false);
    };
    fetchData();
  }, [type]);

  const handleVerify = async (id: string) => {
    await supabase.from('properties').update({ verified: true, suspicious: false, suspicious_reasons: [] }).eq('id', id);
    setData(data.map((p: any) => p.id === id ? { ...p, verified: true, suspicious: false, suspicious_reasons: [] } : p));
  };

  const handleDeleteProperty = async (id: string) => {
    await supabase.from('properties').delete().eq('id', id);
    setData(data.filter((p: any) => p.id !== id));
  };

  const handleRequestAction = async (id: string, status: 'Accepted' | 'Rejected') => {
    await supabase.from('rental_requests').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    setData(data.map((r: any) => r.id === id ? { ...r, status } : r));
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  const titles: Record<string, { title: string; icon: any; desc: string }> = {
    users: { title: 'All Users (Tenants)', icon: Users, desc: 'Registered tenant accounts' },
    owners: { title: 'All Owners', icon: Users, desc: 'Registered property owner accounts' },
    properties: { title: 'All Properties', icon: Building2, desc: 'All rental property listings' },
    suspicious: { title: 'Suspicious Listings', icon: ShieldAlert, desc: 'Properties flagged for verification' },
    requests: { title: 'All Rental Requests', icon: Send, desc: 'Rental requests across the platform' },
  };

  const config = titles[type];
  const Icon = config.icon;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-1 flex items-center gap-2"><Icon size={26} className="text-primary-600" /> {config.title}</h1>
      <p className="text-slate-500 mb-6">{config.desc}</p>

      {data.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <Icon size={48} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 font-medium">No records found</p>
        </div>
      ) : type === 'users' || type === 'owners' ? (
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Name</th>
                <th className="px-4 py-3 text-left font-semibold">Email</th>
                <th className="px-4 py-3 text-left font-semibold">Phone</th>
                <th className="px-4 py-3 text-left font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((u: Profile) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{u.full_name}</td>
                  <td className="px-4 py-3 text-slate-600">{u.phone || 'N/A'}</td>
                  <td className="px-4 py-3 text-slate-600">{u.phone || 'N/A'}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : type === 'properties' || type === 'suspicious' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((p: Property) => (
            <div key={p.id} className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
              <div className="relative h-36">
                <img src={p.photos[0] || ''} alt={p.title} className="w-full h-full object-cover" />
                {p.suspicious && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 text-xs font-semibold bg-warning-500 text-white rounded-full flex items-center gap-1">
                    <AlertTriangle size={12} /> Flagged
                  </span>
                )}
                {p.verified && (
                  <span className="absolute top-2 right-2 px-2 py-0.5 text-xs font-semibold bg-success-500 text-white rounded-full flex items-center gap-1">
                    <ShieldCheck size={12} /> Verified
                  </span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-slate-800 text-sm line-clamp-1">{p.title}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><MapPin size={12} /> {p.location}</p>
                <p className="text-lg font-bold text-primary-600 mt-2">₹{p.monthly_rent.toLocaleString('en-IN')}</p>

                {p.suspicious && p.suspicious_reasons.length > 0 && (
                  <div className="mt-2 p-2 bg-warning-50 rounded-lg">
                    <p className="text-xs font-medium text-warning-700 mb-1">Flags:</p>
                    <ul className="text-xs text-warning-600 space-y-0.5">
                      {p.suspicious_reasons.map((r, i) => <li key={i}>• {r}</li>)}
                    </ul>
                  </div>
                )}

                <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
                  {!p.verified && (
                    <button onClick={() => handleVerify(p.id)} className="flex-1 py-1.5 text-xs font-medium bg-success-500 text-white rounded-lg hover:bg-success-600 flex items-center justify-center gap-1">
                      <ShieldCheck size={14} /> Verify
                    </button>
                  )}
                  <button onClick={() => handleDeleteProperty(p.id)} className="p-1.5 text-danger-500 hover:bg-danger-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Property</th>
                <th className="px-4 py-3 text-left font-semibold">Date</th>
                <th className="px-4 py-3 text-left font-semibold">Message</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((r: RentalRequest) => {
                const prop = properties.find((p) => p.id === r.property_id);
                return (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{prop?.title || 'Removed'}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{r.message || 'No message'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        r.status === 'Accepted' ? 'bg-success-50 text-success-700' :
                        r.status === 'Rejected' ? 'bg-danger-50 text-danger-700' :
                        'bg-warning-50 text-warning-700'
                      }`}>{r.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      {r.status === 'Pending' && (
                        <div className="flex gap-1">
                          <button onClick={() => handleRequestAction(r.id, 'Accepted')} className="p-1 text-success-600 hover:bg-success-50 rounded"><CheckCircle size={16} /></button>
                          <button onClick={() => handleRequestAction(r.id, 'Rejected')} className="p-1 text-danger-600 hover:bg-danger-50 rounded"><XCircle size={16} /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
