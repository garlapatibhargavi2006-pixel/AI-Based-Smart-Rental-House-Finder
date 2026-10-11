import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Edit, Trash2, Eye, CheckCircle, Home, PlusCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Property } from '@/types';

export default function MyProperties() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchProperties = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('properties')
      .select('*')
      .eq('owner_id', profile.id)
      .order('created_at', { ascending: false });
    if (data) setProperties(data as Property[]);
    setLoading(false);
  };

  useEffect(() => { fetchProperties(); }, [profile]);

  const handleDelete = async (id: string) => {
    await supabase.from('properties').delete().eq('id', id);
    setProperties(properties.filter((p) => p.id !== id));
    setDeleteId(null);
  };

  const toggleAvailability = async (id: string, current: string) => {
    const newStatus = current === 'Available' ? 'Rented' : 'Available';
    await supabase.from('properties').update({ availability: newStatus }).eq('id', id);
    setProperties(properties.map((p) => p.id === id ? { ...p, availability: newStatus } : p));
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
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1 flex items-center gap-2"><Building2 size={26} className="text-primary-600" /> My Properties</h1>
          <p className="text-slate-500">Manage your rental listings</p>
        </div>
        <Link to="/add-property" className="px-4 py-2.5 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-base flex items-center gap-2">
          <PlusCircle size={20} /> Add Property
        </Link>
      </div>

      {properties.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <Home size={48} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 font-medium text-lg">No properties yet</p>
          <p className="text-slate-400 text-sm mt-1 mb-4">Start listing your rental properties to find tenants.</p>
          <Link to="/add-property" className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700">
            <PlusCircle size={18} /> Add Your First Property
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden flex flex-col">
              <div className="relative h-40">
                <img src={p.photos[0] || ''} alt={p.title} className="w-full h-full object-cover" />
                <span className={`absolute top-3 left-3 px-2.5 py-1 text-xs font-semibold rounded-full ${p.availability === 'Available' ? 'bg-success-500 text-white' : 'bg-slate-600 text-white'}`}>
                  {p.availability}
                </span>
                {p.suspicious && (
                  <span className="absolute bottom-3 left-3 px-2 py-0.5 text-xs font-semibold bg-warning-500/90 text-white rounded-full flex items-center gap-1">
                    <AlertTriangle size={12} /> Flagged
                  </span>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-semibold text-slate-800 text-sm line-clamp-1">{p.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{p.location} · {p.bhk}BHK</p>
                <p className="text-lg font-bold text-primary-600 mt-2">₹{p.monthly_rent.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-400">/mo</span></p>

                <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100 mt-auto">
                  <Link to={`/property/${p.id}`} className="flex-1 text-center py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 flex items-center justify-center gap-1">
                    <Eye size={14} /> View
                  </Link>
                  <Link to={`/edit-property/${p.id}`} className="flex-1 text-center py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 flex items-center justify-center gap-1">
                    <Edit size={14} /> Edit
                  </Link>
                  <button onClick={() => setDeleteId(p.id)} className="p-1.5 text-danger-500 hover:bg-danger-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
                <button
                  onClick={() => toggleAvailability(p.id, p.availability)}
                  className={`mt-2 w-full py-1.5 text-xs font-medium rounded-lg flex items-center justify-center gap-1 transition-base ${
                    p.availability === 'Available' ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-success-50 text-success-700 hover:bg-success-100'
                  }`}
                >
                  <CheckCircle size={14} /> Mark as {p.availability === 'Available' ? 'Rented' : 'Available'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setDeleteId(null)}>
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-slate-800 mb-2">Delete this property?</h3>
            <p className="text-sm text-slate-500 mb-4">This action cannot be undone. The property listing will be permanently removed.</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-danger-500 text-white font-medium rounded-lg hover:bg-danger-600">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
