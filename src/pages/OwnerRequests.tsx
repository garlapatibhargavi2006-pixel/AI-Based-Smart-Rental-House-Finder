import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, CheckCircle2, XCircle, Clock, Send, MessageSquare, Home } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { RentalRequest, Inquiry, Property, Profile } from '@/types';

export default function OwnerRequests() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState<RentalRequest[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [tenants, setTenants] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'requests' | 'inquiries'>('requests');

  useEffect(() => {
    const fetchAll = async () => {
      if (!profile) return;
      const [reqRes, inqRes, propRes] = await Promise.all([
        supabase.from('rental_requests').select('*').eq('owner_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('inquiries').select('*').eq('owner_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('properties').select('*').eq('owner_id', profile.id),
      ]);

      setRequests((reqRes.data as RentalRequest[]) || []);
      setInquiries((inqRes.data as Inquiry[]) || []);
      setProperties((propRes.data as Property[]) || []);

      // Fetch tenant profiles
      const tenantIds = new Set<string>();
      (reqRes.data || []).forEach((r: any) => tenantIds.add(r.tenant_id));
      (inqRes.data || []).forEach((i: any) => tenantIds.add(i.tenant_id));

      if (tenantIds.size > 0) {
        const { data: tenantData } = await supabase
          .from('profiles')
          .select('*')
          .in('id', Array.from(tenantIds));
        if (tenantData) {
          const map: Record<string, Profile> = {};
          tenantData.forEach((t: any) => { map[t.id] = t; });
          setTenants(map);
        }
      }
      setLoading(false);
    };
    fetchAll();
  }, [profile]);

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

  const handleReplyRequest = async (id: string) => {
    const reply = replyText[id];
    if (!reply?.trim()) return;
    await supabase.from('rental_requests').update({ owner_reply: reply, updated_at: new Date().toISOString() }).eq('id', id);
    const req = requests.find((r) => r.id === id);
    if (req) {
      await supabase.from('notifications').insert({
        user_id: req.tenant_id,
        message: `Owner replied to your rental request.`,
        type: 'info',
        link: '/tenant-dashboard',
      });
    }
    setRequests(requests.map((r) => r.id === id ? { ...r, owner_reply: reply } : r));
    setReplyText({ ...replyText, [id]: '' });
  };

  const handleReplyInquiry = async (id: string) => {
    const reply = replyText[id];
    if (!reply?.trim()) return;
    await supabase.from('inquiries').update({ owner_reply: reply }).eq('id', id);
    const inq = inquiries.find((i) => i.id === id);
    if (inq) {
      await supabase.from('notifications').insert({
        user_id: inq.tenant_id,
        message: `Owner replied to your inquiry.`,
        type: 'info',
        link: '/tenant-dashboard',
      });
    }
    setInquiries(inquiries.map((i) => i.id === id ? { ...i, owner_reply: reply } : i));
    setReplyText({ ...replyText, [id]: '' });
  };

  const statusBadge = (status: string) => {
    if (status === 'Accepted') return <span className="px-2 py-0.5 text-xs font-semibold bg-success-50 text-success-700 rounded-full flex items-center gap-1 w-fit"><CheckCircle2 size={12} /> Accepted</span>;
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-1 flex items-center gap-2"><Inbox size={26} className="text-primary-600" /> Requests & Inquiries</h1>
      <p className="text-slate-500 mb-6">Manage rental requests and tenant inquiries</p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-base ${activeTab === 'requests' ? 'border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Rental Requests ({requests.length})
        </button>
        <button
          onClick={() => setActiveTab('inquiries')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-base ${activeTab === 'inquiries' ? 'border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Inquiries ({inquiries.length})
        </button>
      </div>

      {activeTab === 'requests' ? (
        requests.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
            <Send size={48} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-medium">No rental requests yet</p>
            <p className="text-slate-400 text-sm mt-1">When tenants request to rent your properties, they'll appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const prop = properties.find((p) => p.id === req.property_id);
              const tenant = tenants[req.tenant_id];
              return (
                <div key={req.id} className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
                  <div className="flex items-start gap-4">
                    {prop && <img src={prop.photos[0] || ''} alt="" className="w-20 h-20 rounded-lg object-cover shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <Link to={`/property/${req.property_id}`} className="font-semibold text-slate-800 hover:text-primary-600 text-sm">{prop?.title || 'Property removed'}</Link>
                        {statusBadge(req.status)}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        From: {tenant?.full_name || 'Unknown'} · {tenant?.phone || 'No phone'} · {new Date(req.created_at).toLocaleDateString()}
                      </p>
                      {req.message && <p className="text-sm text-slate-600 mt-2 p-2 bg-slate-50 rounded-lg">{req.message}</p>}
                      {req.owner_reply && <p className="text-sm text-success-600 mt-1 p-2 bg-success-50 rounded-lg">Your reply: {req.owner_reply}</p>}

                      {req.status === 'Pending' && (
                        <div className="flex gap-2 mt-3">
                          <button onClick={() => handleRequestAction(req.id, 'Accepted')} className="px-4 py-1.5 text-xs font-medium bg-success-500 text-white rounded-lg hover:bg-success-600">Accept</button>
                          <button onClick={() => handleRequestAction(req.id, 'Rejected')} className="px-4 py-1.5 text-xs font-medium bg-danger-500 text-white rounded-lg hover:bg-danger-600">Reject</button>
                        </div>
                      )}

                      <div className="flex gap-2 mt-2">
                        <input
                          type="text"
                          value={replyText[req.id] || ''}
                          onChange={(e) => setReplyText({ ...replyText, [req.id]: e.target.value })}
                          placeholder="Write a reply..."
                          className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-primary-500"
                        />
                        <button onClick={() => handleReplyRequest(req.id)} className="px-3 py-1.5 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600">Reply</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        inquiries.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
            <MessageSquare size={48} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-medium">No inquiries yet</p>
            <p className="text-slate-400 text-sm mt-1">When tenants contact you about your properties, their messages will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inq) => {
              const prop = properties.find((p) => p.id === inq.property_id);
              const tenant = tenants[inq.tenant_id];
              return (
                <div key={inq.id} className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
                  <div className="flex items-start gap-4">
                    {prop && <img src={prop.photos[0] || ''} alt="" className="w-20 h-20 rounded-lg object-cover shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <Link to={`/property/${inq.property_id}`} className="font-semibold text-slate-800 hover:text-primary-600 text-sm">{prop?.title || 'Property removed'}</Link>
                      <p className="text-xs text-slate-500 mt-1">
                        From: {tenant?.full_name || 'Unknown'} · {tenant?.phone || 'No phone'} · {new Date(inq.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-slate-600 mt-2 p-2 bg-slate-50 rounded-lg">{inq.message}</p>
                      {inq.owner_reply && <p className="text-sm text-success-600 mt-1 p-2 bg-success-50 rounded-lg">Your reply: {inq.owner_reply}</p>}

                      <div className="flex gap-2 mt-2">
                        <input
                          type="text"
                          value={replyText[inq.id] || ''}
                          onChange={(e) => setReplyText({ ...replyText, [inq.id]: e.target.value })}
                          placeholder="Write a reply..."
                          className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-primary-500"
                        />
                        <button onClick={() => handleReplyInquiry(inq.id)} className="px-3 py-1.5 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600">Reply</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
