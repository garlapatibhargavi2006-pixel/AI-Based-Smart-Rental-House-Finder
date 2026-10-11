import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, MapPin, BedDouble, Car, Sofa, Wallet, Ruler, Users, CheckCircle, Home as HomeIcon } from 'lucide-react';
import { useProperties, useFavorites } from '@/hooks';
import { rankProperties, calculateMatch } from '@/lib/matching';
import PropertyCard from '@/components/PropertyCard';
import type { SearchRequirements } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function FindHouses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { properties, loading } = useProperties();
  const { profile } = useAuth();
  const { favorites, toggleFavorite } = useFavorites();

  const [budget, setBudget] = useState(searchParams.get('budget') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [bhk, setBhk] = useState(searchParams.get('bhk') || '');
  const [parking, setParking] = useState(searchParams.get('parking') || '');
  const [furnishing, setFurnishing] = useState(searchParams.get('furnishing') || '');
  const [maxDistance, setMaxDistance] = useState(searchParams.get('maxDistance') || '');
  const [tenantType, setTenantType] = useState(searchParams.get('tenantType') || '');
  const [availability, setAvailability] = useState(searchParams.get('availability') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [searched, setSearched] = useState(false);

  const requirements: SearchRequirements = useMemo(() => ({
    budget: budget ? Number(budget) : undefined,
    location: location || undefined,
    bhk: bhk ? Number(bhk) : undefined,
    parking: parking || undefined,
    furnishing: furnishing || undefined,
    maxDistance: maxDistance ? Number(maxDistance) : undefined,
    tenantType: tenantType || undefined,
    availability: availability || undefined,
  }), [budget, location, bhk, parking, furnishing, maxDistance, tenantType, availability]);

  // Save search to recent searches
  const saveRecentSearch = async () => {
    if (!profile || profile.user_type !== 'tenant') return;
    const hasFilters = budget || location || bhk || parking || furnishing || maxDistance || tenantType || availability;
    if (!hasFilters) return;
    await supabase.from('recent_searches').insert({
      user_id: profile.id,
      search_params: requirements as Record<string, unknown>,
    });
  };

  // Auto-search on mount if URL params exist
  useEffect(() => {
    if (searchParams.toString()) {
      setSearched(true);
    }
  }, [searchParams]);

  const handleSearch = () => {
    setSearched(true);
    const params = new URLSearchParams();
    if (budget) params.set('budget', budget);
    if (location) params.set('location', location);
    if (bhk) params.set('bhk', bhk);
    if (parking) params.set('parking', parking);
    if (furnishing) params.set('furnishing', furnishing);
    if (maxDistance) params.set('maxDistance', maxDistance);
    if (tenantType) params.set('tenantType', tenantType);
    if (availability) params.set('availability', availability);
    setSearchParams(params);
    saveRecentSearch();
  };

  const handleClear = () => {
    setBudget('');
    setLocation('');
    setBhk('');
    setParking('');
    setFurnishing('');
    setMaxDistance('');
    setTenantType('');
    setAvailability('');
    setSearched(false);
    setSearchParams({});
  };

  // Filter and rank
  const rankedResults = useMemo(() => {
    if (!searched && !searchParams.toString()) return [];
    let filtered = properties;

    // Apply hard filters for availability
    if (availability) {
      filtered = filtered.filter((p) => p.availability === availability);
    }

    // Rank by match score
    const ranked = rankProperties(filtered, requirements);

    // If no specific requirements, return all with match scores
    const hasRequirements = budget || location || bhk || parking || furnishing || maxDistance;
    if (!hasRequirements && !availability) {
      return properties.map((p) => ({ property: p, match: calculateMatch(p, {}) }));
    }
    return ranked;
  }, [properties, requirements, searched, searchParams, availability, budget, location, bhk, parking, furnishing, maxDistance]);

  const FilterField = ({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: React.ReactNode }) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      <div className="relative">
        <Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        {children}
      </div>
    </div>
  );

  const inputClass = "w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800";
  const selectClass = inputClass + " appearance-none bg-white";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-1">Find Your Rental Home</h1>
        <p className="text-slate-500">Enter your requirements and let AI find the best matches</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100 mb-6">
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Preferred Location / Area (e.g., Kukatpally)"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-base flex items-center gap-2"
          >
            <Search size={18} /> Search
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-base flex items-center gap-2"
          >
            <SlidersHorizontal size={18} /> Filters
          </button>
        </div>

        {/* Expandable Filters */}
        {showFilters && (
          <div className="border-t border-slate-100 pt-4 fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <FilterField icon={Wallet} label="Budget (₹)">
                <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="15000" className={inputClass} />
              </FilterField>

              <FilterField icon={BedDouble} label="BHK">
                <select value={bhk} onChange={(e) => setBhk(e.target.value)} className={selectClass}>
                  <option value="">Any</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                </select>
              </FilterField>

              <FilterField icon={Car} label="Parking">
                <select value={parking} onChange={(e) => setParking(e.target.value)} className={selectClass}>
                  <option value="">Any</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </FilterField>

              <FilterField icon={Sofa} label="Furnishing">
                <select value={furnishing} onChange={(e) => setFurnishing(e.target.value)} className={selectClass}>
                  <option value="">Any</option>
                  <option value="Furnished">Furnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Unfurnished">Unfurnished</option>
                </select>
              </FilterField>

              <FilterField icon={Ruler} label="Max Distance (km)">
                <input type="number" value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} placeholder="5" className={inputClass} />
              </FilterField>

              <FilterField icon={Users} label="Tenant Type">
                <select value={tenantType} onChange={(e) => setTenantType(e.target.value)} className={selectClass}>
                  <option value="">Any</option>
                  <option value="Family">Family</option>
                  <option value="Bachelor">Bachelor</option>
                </select>
              </FilterField>

              <FilterField icon={CheckCircle} label="Availability">
                <select value={availability} onChange={(e) => setAvailability(e.target.value)} className={selectClass}>
                  <option value="">Any</option>
                  <option value="Available">Available</option>
                  <option value="Rented">Rented</option>
                </select>
              </FilterField>
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={handleSearch}
                className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-base"
              >
                Apply Filters
              </button>
              <button
                onClick={handleClear}
                className="px-6 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-base flex items-center gap-2"
              >
                <X size={18} /> Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-16">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-slate-500">Loading properties...</p>
        </div>
      ) : searched || searchParams.toString() ? (
        rankedResults.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
            <HomeIcon size={48} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-medium text-lg">No rental houses match your current requirements.</p>
            <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or clearing them.</p>
            <button onClick={handleClear} className="mt-4 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700">
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-slate-600 text-sm">
                Showing <span className="font-semibold text-slate-800">{rankedResults.length}</span> matching {rankedResults.length === 1 ? 'house' : 'houses'}
                {requirements.budget && ` · Budget: ₹${requirements.budget.toLocaleString('en-IN')}`}
                {requirements.location && ` · ${requirements.location}`}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {rankedResults.map(({ property, match }) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  match={match}
                  isFavorite={favorites.includes(property.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </>
        )
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <Search size={48} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 font-medium text-lg">Start your search</p>
          <p className="text-slate-400 text-sm mt-1">Enter your requirements above and click Search to find matching homes.</p>
        </div>
      )}
    </div>
  );
}
