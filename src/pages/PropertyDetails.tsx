import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Heart, Phone, Mail, MessageSquare, Send, ArrowLeft, MapPin, BedDouble, Car, Sofa, Bath, ShieldCheck, AlertTriangle, CheckCircle, Home, Ruler, Star, Wallet } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { calculateMatch } from '@/lib/matching';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/hooks';
import type { Property, SearchRequirements, MatchResult, RentalRequest } from '@/types';

export default function PropertyDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile } = useAuth();
  const { favorites, toggleFavorite } = useFavorites();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [contactMessage, setContactMessage] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [existingRequest, setExistingRequest] = useState<RentalRequest | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Build requirements from URL params
  const requirements: SearchRequirements = {
    budget: searchParams.get('budget') ? Number(searchParams.get('budget')) : undefined,
    location: searchParams.get('location') || undefined,
    bhk: searchParams.get('bhk') ? Number(searchParams.get('bhk')) : undefined,
    parking: searchParams.get('parking') || undefined,
    furnishing: searchParams.get('furnishing') || undefined,
    maxDistance: searchParams.get('maxDistance') ? Number(searchParams.get('maxDistance')) : undefined,
  };

  useEffect(() => {
    const fetchProperty = async () => {
      if (!id) return;
      setLoading(true);
      const { data } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (data) {
        setProperty(data as Property);
      }
      setLoading(false);
    };
    fetchProperty();
  }, [id]);

  useEffect(() => {
    const checkExistingRequest = async () => {
      if (!profile || !id) return;
      const { data } = await supabase
        .from('rental_requests')
        .select('*')
        .eq('tenant_id', profile.id)
        .eq('property_id', id)
        .maybeSingle();
      if (data) setExistingRequest(data as RentalRequest);
    };
    checkExistingRequest();
  }, [profile, id]);

  const match: MatchResult | null = property ? calculateMatch(property, requirements) : null;

  const handleContactOwner = async () => {
    if (!profile || !property) return;
    await supabase.from('inquiries').insert({
      tenant_id: profile.id,
      property_id: property.id,
      owner_id: property.owner_id || '',
      message: contactMessage || `I'm interested in your property: ${property.title}`,
    });
    // Notify owner
    if (property.owner_id) {
      await supabase.from('notifications').insert({
        user_id: property.owner_id,
        message: `${profile.full_name} sent an inquiry about "${property.title}"`,
        type: 'inquiry',
        link: '/owner-requests',
      });
    }
    setSuccessMsg('Your inquiry has been sent to the owner!');
    setContactMessage('');
    setShowContactModal(false);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleRequestRent = async () => {
    if (!profile || !property) return;
    const { data } = await supabase.from('rental_requests').insert({
      tenant_id: profile.id,
      property_id: property.id,
      owner_id: property.owner_id || '',
      message: requestMessage,
      status: 'Pending',
    }).select().single();
    if (data) setExistingRequest(data as RentalRequest);
    // Notify owner
    if (property.owner_id) {
      await supabase.from('notifications').insert({
        user_id: property.owner_id,
        message: `${profile.full_name} requested to rent "${property.title}"`,
        type: 'request',
        link: '/owner-requests',
      });
    }
    setSuccessMsg('Your rental request has been sent! You can track its status in your dashboard.');
    setRequestMessage('');
    setShowRequestModal(false);
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Home size={48} className="text-slate-300 mx-auto mb-4" />
        <p className="text-slate-600 font-medium text-lg">Property not found</p>
        <Link to="/find-houses" className="mt-4 inline-block px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700">
          Back to Find Houses
        </Link>
      </div>
    );
  }

  const isFav = favorites.includes(property.id);

  const breakdownItems = match ? [
    { label: 'Budget / Rent', value: match.breakdown.budget, weight: '25%' },
    { label: 'Location / Distance', value: match.breakdown.location, weight: '20%' },
    { label: 'BHK / Rooms', value: match.breakdown.bhk, weight: '20%' },
    { label: 'Parking', value: match.breakdown.parking, weight: '10%' },
    { label: 'Furnishing', value: match.breakdown.furnishing, weight: '10%' },
    { label: 'Other Preferences', value: match.breakdown.other, weight: '15%' },
  ] : [];

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success-600';
    if (score >= 60) return 'text-primary-600';
    if (score >= 40) return 'text-warning-600';
    return 'text-danger-600';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-600 hover:text-primary-600 mb-4 text-sm font-medium"
      >
        <ArrowLeft size={18} /> Back
      </button>

      {successMsg && (
        <div className="mb-4 p-4 bg-success-50 border border-success-200 rounded-xl text-success-700 flex items-center gap-2 fade-in">
          <CheckCircle size={20} /> {successMsg}
        </div>
      )}

      {/* Photo Gallery */}
      <div className="mb-6">
        <div className="rounded-2xl overflow-hidden h-64 sm:h-80 lg:h-96 bg-slate-100">
          <img
            src={property.photos[activePhoto] || property.photos[0] || 'https://images.pexels.com/photos/7546767/pexels-photo-7546767.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'}
            alt={property.title}
            className="w-full h-full object-cover"
          />
        </div>
        {property.photos.length > 1 && (
          <div className="flex gap-2 mt-3 overflow-x-auto">
            {property.photos.map((photo, i) => (
              <button
                key={i}
                onClick={() => setActivePhoto(i)}
                className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${activePhoto === i ? 'border-primary-500' : 'border-slate-200'}`}
              >
                <img src={photo} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title & rent */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-slate-800">{property.title}</h1>
                <p className="text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin size={16} /> {property.location}
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary-600">
                  ₹{property.monthly_rent.toLocaleString('en-IN')}
                </p>
                <p className="text-sm text-slate-400">per month</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {property.availability === 'Available' ? (
                <span className="px-3 py-1 text-xs font-semibold bg-success-50 text-success-700 rounded-full">Available</span>
              ) : (
                <span className="px-3 py-1 text-xs font-semibold bg-slate-100 text-slate-600 rounded-full">Rented</span>
              )}
              {property.verified && (
                <span className="px-3 py-1 text-xs font-semibold bg-success-50 text-success-700 rounded-full flex items-center gap-1">
                  <ShieldCheck size={12} /> Verified Listing
                </span>
              )}
              {property.suspicious && (
                <span className="px-3 py-1 text-xs font-semibold bg-warning-50 text-warning-700 rounded-full flex items-center gap-1">
                  <AlertTriangle size={12} /> Verification Recommended
                </span>
              )}
            </div>
          </div>

          {/* Property Specs */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
            <h2 className="font-bold text-slate-800 mb-4">Property Details</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <BedDouble size={20} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">BHK</p>
                  <p className="font-medium text-slate-700">{property.bhk} BHK</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Home size={20} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Rooms</p>
                  <p className="font-medium text-slate-700">{property.rooms}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Bath size={20} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Bathrooms</p>
                  <p className="font-medium text-slate-700">{property.bathrooms}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Car size={20} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Parking</p>
                  <p className="font-medium text-slate-700">{property.parking}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Sofa size={20} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Furnishing</p>
                  <p className="font-medium text-slate-700">{property.furnishing}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Home size={20} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Type</p>
                  <p className="font-medium text-slate-700">{property.property_type}</p>
                </div>
              </div>
            </div>

            {/* Amenities */}
            {property.amenities.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <h3 className="font-medium text-slate-700 mb-2">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a, i) => (
                    <span key={i} className="px-3 py-1 text-xs bg-slate-100 text-slate-600 rounded-full flex items-center gap-1">
                      <CheckCircle size={12} className="text-success-500" /> {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {property.description && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <h3 className="font-medium text-slate-700 mb-2">Description</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{property.description}</p>
              </div>
            )}
          </div>

          {/* Match Score & Why this house */}
          {match && (
            <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
              <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Star size={20} className="text-primary-500" /> AI Match Analysis
              </h2>

              {/* Score */}
              <div className="flex items-center gap-4 mb-4">
                <div className="text-center">
                  <p className={`text-5xl font-bold ${getScoreColor(match.score)}`}>{match.score}</p>
                  <p className="text-xs text-slate-400">Match Score</p>
                </div>
                <div className="flex-1">
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${match.score >= 80 ? 'bg-success-500' : match.score >= 60 ? 'bg-primary-500' : match.score >= 40 ? 'bg-warning-500' : 'bg-danger-500'}`}
                      style={{ width: `${match.score}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-slate-500 mt-1.5">{match.affordability.message}</p>
                </div>
              </div>

              {/* Breakdown */}
              <div className="space-y-2 mb-4">
                {breakdownItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-sm text-slate-600 w-40 shrink-0">{item.label}</span>
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.value >= 80 ? 'bg-success-500' : item.value >= 60 ? 'bg-primary-500' : item.value >= 40 ? 'bg-warning-500' : 'bg-danger-500'}`}
                        style={{ width: `${item.value}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-slate-700 w-12 text-right">{item.value}%</span>
                    <span className="text-xs text-slate-400 w-10 text-right">{item.weight}</span>
                  </div>
                ))}
              </div>

              {/* Why this house */}
              <div className="mt-4 p-4 bg-primary-50 rounded-xl">
                <h3 className="font-semibold text-primary-800 mb-2 text-sm">Why this house?</h3>
                {match.reasons.length > 0 ? (
                  <ul className="space-y-1">
                    {match.reasons.map((reason, i) => (
                      <li key={i} className="text-sm text-primary-700 flex items-start gap-2">
                        <CheckCircle size={16} className="text-success-500 mt-0.5 shrink-0" /> {reason}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">No specific match reasons. Set your search requirements for a detailed match analysis.</p>
                )}
              </div>
            </div>
          )}

          {/* Suspicious listing warning */}
          {property.suspicious && (
            <div className="bg-warning-50 border border-warning-200 rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle size={24} className="text-warning-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-warning-800">Be Careful: This listing may require verification.</h3>
                  <ul className="mt-2 space-y-1 text-sm text-warning-700">
                    {property.suspicious_reasons.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                  <p className="text-sm text-warning-700 mt-2 font-medium">Always verify the property and owner before making any payment.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right column - actions & owner */}
        <div className="space-y-4">
          {/* Action buttons */}
          <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100 sticky top-20">
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                onClick={() => toggleFavorite(property.id)}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-base ${
                  isFav ? 'bg-danger-50 text-danger-600' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Heart size={18} fill={isFav ? 'currentColor' : 'none'} /> {isFav ? 'Saved' : 'Save'}
              </button>
              <button
                onClick={() => toggleCompare(property.id)}
                disabled={!isCompare && compareCount >= 3}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-base disabled:opacity-40 disabled:cursor-not-allowed ${
                  isCompare ? 'bg-accent-50 text-accent-600' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <GitCompare size={18} /> Compare
              </button>
            </div>

            <a
              href={`tel:${property.owner_phone}`}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm bg-success-500 text-white hover:bg-success-600 transition-base mb-2"
            >
              <Phone size={18} /> Call Owner
            </a>
            <a
              href={`mailto:${property.owner_email}?subject=Inquiry about ${property.title}`}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm bg-primary-500 text-white hover:bg-primary-600 transition-base mb-2"
            >
              <Mail size={18} /> Email Owner
            </a>
            <button
              onClick={() => profile ? setShowContactModal(true) : navigate('/login')}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm border border-slate-200 text-slate-700 hover:bg-slate-50 transition-base mb-2"
            >
              <MessageSquare size={18} /> Contact Owner
            </button>

            {existingRequest ? (
              <div className={`mt-3 p-3 rounded-lg text-center text-sm font-medium ${
                existingRequest.status === 'Accepted' ? 'bg-success-50 text-success-700' :
                existingRequest.status === 'Rejected' ? 'bg-danger-50 text-danger-700' :
                'bg-warning-50 text-warning-700'
              }`}>
                Request Status: {existingRequest.status}
                {existingRequest.owner_reply && (
                  <p className="mt-1 text-xs font-normal">Owner reply: {existingRequest.owner_reply}</p>
                )}
              </div>
            ) : (
              <button
                onClick={() => profile ? setShowRequestModal(true) : navigate('/login')}
                disabled={property.availability !== 'Available'}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm bg-primary-600 text-white hover:bg-primary-700 transition-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={18} /> Request to Rent
              </button>
            )}

            {!profile && (
              <p className="text-xs text-slate-400 text-center mt-3">
                <Link to="/login" className="text-primary-600">Login</Link> to contact owner or request to rent
              </p>
            )}
          </div>

          {/* Owner Info */}
          <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-3">Owner Information</h3>
            <div className="space-y-2 text-sm">
              <p className="text-slate-600"><span className="font-medium text-slate-700">Name:</span> {property.owner_name || 'Not provided'}</p>
              <p className="text-slate-600 flex items-center gap-2">
                <Phone size={14} className="text-slate-400" />
                {property.owner_phone || 'Not provided'}
              </p>
              <p className="text-slate-600 flex items-center gap-2">
                <Mail size={14} className="text-slate-400" />
                {property.owner_email || 'Not provided'}
              </p>
              <div className="pt-2 border-t border-slate-100 mt-2">
                {property.verified ? (
                  <span className="text-xs font-medium text-success-600 flex items-center gap-1">
                    <ShieldCheck size={14} /> Verified Owner
                  </span>
                ) : (
                  <span className="text-xs font-medium text-warning-600 flex items-center gap-1">
                    <AlertTriangle size={14} /> Unverified Owner
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowContactModal(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-slate-800 mb-2">Contact Owner</h3>
            <p className="text-sm text-slate-500 mb-4">Send a message to {property.owner_name}</p>
            <textarea
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              rows={4}
              placeholder="I'm interested in this property. Can we schedule a visit?"
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800 text-sm"
            />
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowContactModal(false)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleContactOwner} className="flex-1 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700">
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowRequestModal(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-slate-800 mb-2">Request to Rent</h3>
            <p className="text-sm text-slate-500 mb-4">Send a rental request for "{property.title}"</p>
            <textarea
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              rows={4}
              placeholder="Tell the owner why you're a good tenant..."
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800 text-sm"
            />
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowRequestModal(false)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleRequestRent} className="flex-1 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700">
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
