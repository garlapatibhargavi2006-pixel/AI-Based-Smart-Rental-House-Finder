import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, Home, Send, ShieldAlert, CheckCircle, ArrowRight, TrendingUp } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Profile, Property, RentalRequest } from '@/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    tenants: 0,
    owners: 0,
    properties: 0,
    available: 0,
    rented: 0,
    requests: 0,
    pendingRequests: 0,
    suspicious: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const [usersRes, propsRes, reqRes] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('properties').select('*'),
        supabase.from('rental_requests').select('*'),
      ]);

      const users = (usersRes.data as Profile[]) || [];
      const properties = (propsRes.data as Property[]) || [];
      const requests = (reqRes.data as RentalRequest[]) || [];

      setStats({
        tenants: users.filter((u) => u.user_type === 'tenant').length,
        owners: users.filter((u) => u.user_type === 'owner').length,
        properties: properties.length,
        available: properties.filter((p) => p.availability === 'Available').length,
        rented: properties.filter((p) => p.availability === 'Rented').length,
        requests: requests.length,
        pendingRequests: requests.filter((r) => r.status === 'Pending').length,
        suspicious: properties.filter((p) => p.suspicious).length,
      });
      setLoading(false);
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Users', value: stats.tenants, icon: Users, color: 'bg-primary-50 text-primary-600', link: '/admin-users' },
    { label: 'Total Owners', value: stats.owners, icon: Users, color: 'bg-accent-50 text-accent-600', link: '/admin-owners' },
    { label: 'Total Properties', value: stats.properties, icon: Building2, color: 'bg-success-50 text-success-600', link: '/admin-properties' },
    { label: 'Available', value: stats.available, icon: CheckCircle, color: 'bg-success-50 text-success-600', link: '/admin-properties' },
    { label: 'Rented', value: stats.rented, icon: Home, color: 'bg-slate-100 text-slate-600', link: '/admin-properties' },
    { label: 'Rental Requests', value: stats.requests, icon: Send, color: 'bg-warning-50 text-warning-600', link: '/admin-requests' },
    { label: 'Pending Requests', value: stats.pendingRequests, icon: Send, color: 'bg-warning-50 text-warning-600', link: '/admin-requests' },
    { label: 'Suspicious Listings', value: stats.suspicious, icon: ShieldAlert, color: 'bg-danger-50 text-danger-600', link: '/admin-suspicious' },
  ];

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-6 text-white mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2"><TrendingUp size={26} /> Admin Dashboard</h1>
        <p className="text-slate-300 mt-1">System overview and management</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((card, i) => (
          <Link key={i} to={card.link} className="bg-white rounded-2xl shadow-md p-5 border border-slate-100 hover:shadow-lg transition-base group">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 ${card.color} rounded-xl flex items-center justify-center`}>
                <card.icon size={22} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{card.value}</p>
                <p className="text-xs text-slate-500">{card.label}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-primary-600 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
              View <ArrowRight size={12} />
            </div>
          </Link>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link to="/admin-users" className="bg-white rounded-2xl shadow-md p-5 border border-slate-100 hover:shadow-lg transition-base">
          <Users size={24} className="text-primary-600 mb-2" />
          <h3 className="font-semibold text-slate-800">Manage Users</h3>
          <p className="text-sm text-slate-500 mt-1">View all registered tenants</p>
        </Link>
        <Link to="/admin-properties" className="bg-white rounded-2xl shadow-md p-5 border border-slate-100 hover:shadow-lg transition-base">
          <Building2 size={24} className="text-success-600 mb-2" />
          <h3 className="font-semibold text-slate-800">Manage Properties</h3>
          <p className="text-sm text-slate-500 mt-1">View and manage all listings</p>
        </Link>
        <Link to="/admin-suspicious" className="bg-white rounded-2xl shadow-md p-5 border border-slate-100 hover:shadow-lg transition-base">
          <ShieldAlert size={24} className="text-danger-600 mb-2" />
          <h3 className="font-semibold text-slate-800">Suspicious Listings</h3>
          <p className="text-sm text-slate-500 mt-1">Review flagged properties</p>
        </Link>
      </div>
    </div>
  );
}
