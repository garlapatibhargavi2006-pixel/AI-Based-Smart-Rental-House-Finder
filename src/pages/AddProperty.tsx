import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Home, Save, ArrowLeft, Image as ImageIcon, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

const AMENITY_OPTIONS = ['Lift', 'Power Backup', 'Gym', 'Swimming Pool', 'Security', 'CCTV', 'Parking', 'Water Supply', 'Children Play Area', 'Club House', 'Terrace Garden', 'Fire Safety'];

const DEFAULT_PHOTOS = [
  'https://images.pexels.com/photos/7546767/pexels-photo-7546767.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/7166640/pexels-photo-7166640.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/11631278/pexels-photo-11631278.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/7005270/pexels-photo-7005270.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/7745991/pexels-photo-7745991.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/6580225/pexels-photo-6580225.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
];

export default function AddProperty() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const isEdit = Boolean(id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [location, setLocation] = useState('');
  const [bhk, setBhk] = useState('2');
  const [rooms, setRooms] = useState('2');
  const [bathrooms, setBathrooms] = useState('2');
  const [parking, setParking] = useState('No');
  const [furnishing, setFurnishing] = useState('Unfurnished');
  const [propertyType, setPropertyType] = useState('Apartment');
  const [amenities, setAmenities] = useState<string[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoUrl, setPhotoUrl] = useState('');
  const [availability, setAvailability] = useState('Available');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (id) {
      setFetching(true);
      supabase.from('properties').select('*').eq('id', id).maybeSingle().then(({ data }) => {
        if (data) {
          const p = data as any;
          setTitle(p.title); setDescription(p.description || '');
          setMonthlyRent(String(p.monthly_rent)); setLocation(p.location);
          setBhk(String(p.bhk)); setRooms(String(p.rooms)); setBathrooms(String(p.bathrooms));
          setParking(p.parking); setFurnishing(p.furnishing); setPropertyType(p.property_type);
          setAmenities(p.amenities || []); setPhotos(p.photos || []); setAvailability(p.availability);
        }
        setFetching(false);
      });
    }
  }, [id]);

  const toggleAmenity = (a: string) => {
    setAmenities((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]);
  };

  const addPhoto = () => {
    if (photoUrl.trim()) {
      setPhotos([...photos, photoUrl.trim()]);
      setPhotoUrl('');
    }
  };

  const addDefaultPhoto = (url: string) => {
    if (!photos.includes(url)) setPhotos([...photos, url]);
  };

  const removePhoto = (url: string) => {
    setPhotos(photos.filter((p) => p !== url));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !location.trim() || !monthlyRent) {
      setError('Please fill in title, location, and monthly rent.');
      return;
    }
    if (!profile) {
      setError('You must be logged in.');
      return;
    }

    setLoading(true);
    const propertyData: Record<string, unknown> = {
      owner_id: profile.id,
      title,
      description,
      monthly_rent: Number(monthlyRent),
      location,
      bhk: Number(bhk),
      rooms: Number(rooms),
      bathrooms: Number(bathrooms),
      parking,
      furnishing,
      property_type: propertyType,
      amenities,
      photos: photos.length > 0 ? photos : [DEFAULT_PHOTOS[0]],
      availability,
      owner_name: profile.full_name,
      owner_phone: profile.phone || 'Not provided',
      owner_email: profile.id ? '' : 'Not provided',
    };

    // Get email from auth
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      propertyData.owner_email = user.email || 'Not provided';
    }

    // Check for suspicious flags
    const suspiciousReasons: string[] = [];
    if (Number(monthlyRent) < 6000) suspiciousReasons.push('Unusually low rent');
    if (!profile.phone) suspiciousReasons.push('Missing owner phone');
    if (amenities.length === 0) suspiciousReasons.push('Missing amenity details');
    if (photos.length === 0) suspiciousReasons.push('No photos uploaded');
    propertyData.suspicious = suspiciousReasons.length > 0;
    propertyData.suspicious_reasons = suspiciousReasons;
    propertyData.verified = false;

    if (isEdit && id) {
      const { error } = await supabase.from('properties').update(propertyData).eq('id', id);
      if (error) setError(error.message);
      else navigate('/my-properties');
    } else {
      const { error } = await supabase.from('properties').insert(propertyData);
      if (error) setError(error.message);
      else navigate('/my-properties');
    }
    setLoading(false);
  };

  if (fetching) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  const inputClass = "w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800";
  const selectClass = inputClass + " appearance-none bg-white";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1.5";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-600 hover:text-primary-600 mb-4 text-sm font-medium">
        <ArrowLeft size={18} /> Back
      </button>

      <div className="bg-white rounded-2xl shadow-md p-6 lg:p-8 border border-slate-100">
        <h1 className="text-2xl font-bold text-slate-800 mb-1">{isEdit ? 'Edit Property' : 'Add New Property'}</h1>
        <p className="text-slate-500 text-sm mb-6">{isEdit ? 'Update your property details' : 'Fill in the details below to list your rental property'}</p>

        {error && <div className="p-3 bg-danger-50 border border-danger-200 rounded-lg text-sm text-danger-700 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Property Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Spacious 2BHK in Kukatpally" className={inputClass} required />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Describe your property..." className={inputClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Monthly Rent (₹) *</label>
              <input type="number" value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} placeholder="15000" className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Location / Area *</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Kukatpally" className={inputClass} required />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className={labelClass}>BHK</label>
              <select value={bhk} onChange={(e) => setBhk(e.target.value)} className={selectClass}>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4 BHK</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Rooms</label>
              <input type="number" value={rooms} onChange={(e) => setRooms(e.target.value)} className={inputClass} min="1" />
            </div>
            <div>
              <label className={labelClass}>Bathrooms</label>
              <input type="number" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} className={inputClass} min="1" />
            </div>
            <div>
              <label className={labelClass}>Parking</label>
              <select value={parking} onChange={(e) => setParking(e.target.value)} className={selectClass}>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Furnishing</label>
              <select value={furnishing} onChange={(e) => setFurnishing(e.target.value)} className={selectClass}>
                <option value="Furnished">Furnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Property Type</label>
              <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className={selectClass}>
                <option value="Apartment">Apartment</option>
                <option value="House">Independent House</option>
                <option value="Villa">Villa</option>
                <option value="Studio">Studio</option>
                <option value="Penthouse">Penthouse</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Availability</label>
            <select value={availability} onChange={(e) => setAvailability(e.target.value)} className={selectClass}>
              <option value="Available">Available</option>
              <option value="Rented">Rented</option>
            </select>
          </div>

          {/* Amenities */}
          <div>
            <label className={labelClass}>Amenities</label>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-base ${
                    amenities.includes(a) ? 'bg-primary-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          {/* Photos */}
          <div>
            <label className={labelClass}>Property Photos</label>
            <div className="flex gap-2 mb-3">
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addPhoto())}
                placeholder="Paste image URL..."
                className={inputClass}
              />
              <button type="button" onClick={addPhoto} className="px-4 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 whitespace-nowrap">Add</button>
            </div>

            {/* Default photo selection */}
            <p className="text-xs text-slate-400 mb-2">Or pick from sample photos:</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
              {DEFAULT_PHOTOS.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => addDefaultPhoto(url)}
                  disabled={photos.includes(url)}
                  className="aspect-square rounded-lg overflow-hidden border-2 border-slate-200 hover:border-primary-400 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <img src={url} alt={`Sample ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Selected photos */}
            {photos.length > 0 && (
              <div className="space-y-2">
                {photos.map((url, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 border border-slate-100 rounded-lg">
                    <img src={url} alt="" className="w-16 h-16 rounded-lg object-cover" />
                    <p className="text-xs text-slate-500 flex-1 truncate">{url}</p>
                    <button type="button" onClick={() => removePhoto(url)} className="text-danger-500 hover:bg-danger-50 p-1 rounded">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {photos.length === 0 && (
              <p className="text-xs text-slate-400 flex items-center gap-1"><ImageIcon size={14} /> A default photo will be used if none are added.</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-base disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Saving...' : <><Save size={20} /> {isEdit ? 'Update Property' : 'Add Property'}</>}
          </button>
        </form>
      </div>
    </div>
  );
}
