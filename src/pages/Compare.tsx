import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, X, Home, CheckCircle, MapPin, BedDouble, Bath, Car, Sofa, Star, ShieldCheck, AlertTriangle, Ruler } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useCompare, useProperties } from '@/hooks';
import { calculateMatch } from '@/lib/matching';
import type { Property, SearchRequirements } from '@/types';

export default function Compare() {
  const { compareIds, toggleCompare, clearCompare } = useCompare();
  const { properties } = useProperties();
  const [compareProperties, setCompareProperties] = useState<Property[]>([]);

  useEffect(() => {
    const fetchCompareProperties = async () => {
      if (compareIds.length === 0) {
        setCompareProperties([]);
        return;
      }
      const { data } = await supabase
        .from('properties')
        .select('*')
        .in('id', compareIds);
      if (data) setCompareProperties(data as Property[]);
    };
    fetchCompareProperties();
  }, [compareIds]);

  // Get search params from localStorage for match calculation
  const req: SearchRequirements = (() => {
    try {
      const stored = localStorage.getItem('lastSearchReq');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  })();

  const matches = compareProperties.map((p) => ({
    property: p,
    match: calculateMatch(p, req),
  }));

  const bestMatch = matches.length > 0
    ? matches.reduce((best, curr) => (curr.match.score > best.match.score ? curr : best))
    : null;

  const compareFields = [
    { label: 'Rent', key: 'monthly_rent', format: (v: number) => `₹${v.toLocaleString('en-IN')}`, icon: undefined },
    { label: 'Location', key: 'location', format: (v: string) => v, icon: MapPin },
    { label: 'BHK', key: 'bhk', format: (v: number) => `${v} BHK`, icon: BedDouble },
    { label: 'Rooms', key: 'rooms', format: (v: number) => String(v), icon: Home },
    { label: 'Bathrooms', key: 'bathrooms', format: (v: number) => String(v), icon: Bath },
    { label: 'Parking', key: 'parking', format: (v: string) => v, icon: Car },
    { label: 'Furnishing', key: 'furnishing', format: (v: string) => v, icon: Sofa },
    { label: 'Amenities', key: 'amenities', format: (v: string[]) => v.join(', ') || 'None', icon: CheckCircle },
    { label: 'Availability', key: 'availability', format: (v: string) => v, icon: CheckCircle },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1 flex items-center gap-2">
            <GitCompare size={26} className="text-accent-600" /> Compare Houses
          </h1>
          <p className="text-slate-500">Compare up to 3 properties side by side</p>
        </div>
        {compareProperties.length > 0 && (
          <button
            onClick={clearCompare}
            className="px-4 py-2 text-sm font-medium text-danger-600 hover:bg-danger-50 rounded-lg transition-base flex items-center gap-2"
          >
            <X size={16} /> Clear All
          </button>
        )}
      </div>

      {compareProperties.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <GitCompare size={48} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 font-medium text-lg">No properties to compare</p>
          <p className="text-slate-400 text-sm mt-1">Add properties to compare by clicking the compare icon on property cards.</p>
          <Link to="/find-houses" className="mt-4 inline-block px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700">
            Browse Houses
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-full" style={{ minWidth: compareProperties.length > 2 ? '900px' : '600px' }}>
            {/* Property headers */}
            <div className="grid gap-4 mb-4" style={{ gridTemplateColumns: `200px repeat(${compareProperties.length}, 1fr)` }}>
              <div></div>
              {matches.map(({ property, match }) => (
                <div key={property.id} className={`bg-white rounded-2xl shadow-md p-4 border-2 relative ${bestMatch?.property.id === property.id ? 'border-success-400' : 'border-slate-100'}`}>
                  {bestMatch?.property.id === property.id && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-success-500 text-white text-xs font-semibold rounded-full flex items-center gap-1">
                      <Star size={10} /> Best Match
                    </span>
                  )}
                  <button
                    onClick={() => toggleCompare(property.id)}
                    className="absolute top-2 right-2 p-1 text-slate-400 hover:text-danger-500"
                  >
                    <X size={18} />
                  </button>
                  <div className="h-32 rounded-lg overflow-hidden mb-3">
                    <img src={property.photos[0] || ''} alt={property.title} className="w-full h-full object-cover" />
                  </div>
                  <h3 className="font-semibold text-slate-800 text-sm line-clamp-2">{property.title}</h3>
                  <Link to={`/property/${property.id}`} className="text-xs text-primary-600 hover:underline mt-1 inline-block">
                    View Details →
                  </Link>
                </div>
              ))}
            </div>

            {/* Match Score */}
            <div className="grid gap-4 mb-3" style={{ gridTemplateColumns: `200px repeat(${compareProperties.length}, 1fr)` }}>
              <div className="flex items-center text-sm font-semibold text-slate-700 bg-slate-50 rounded-lg px-3 py-2">
                <Star size={16} className="text-primary-500 mr-2" /> Match Score
              </div>
              {matches.map(({ property, match }) => (
                <div key={property.id} className={`rounded-lg px-3 py-2 text-center font-bold text-lg ${match.score >= 80 ? 'bg-success-50 text-success-700' : match.score >= 60 ? 'bg-primary-50 text-primary-700' : match.score >= 40 ? 'bg-warning-50 text-warning-700' : 'bg-danger-50 text-danger-700'}`}>
                  {match.score}%
                </div>
              ))}
            </div>

            {/* Comparison fields */}
            {compareFields.map((field) => (
              <div key={field.key} className="grid gap-4 mb-3" style={{ gridTemplateColumns: `200px repeat(${compareProperties.length}, 1fr)` }}>
                <div className="flex items-center text-sm font-medium text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                  {field.icon && <field.icon size={16} className="text-slate-400 mr-2" />}
                  {field.label}
                </div>
                {compareProperties.map((property) => {
                  const value = (property as unknown as Record<string, unknown>)[field.key];
                  return (
                    <div key={property.id} className="text-sm text-slate-700 bg-white border border-slate-100 rounded-lg px-3 py-2">
                      {field.format(value as never)}
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Verification status */}
            <div className="grid gap-4 mb-3" style={{ gridTemplateColumns: `200px repeat(${compareProperties.length}, 1fr)` }}>
              <div className="flex items-center text-sm font-medium text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                <ShieldCheck size={16} className="text-slate-400 mr-2" /> Verification
              </div>
              {compareProperties.map((property) => (
                <div key={property.id} className="bg-white border border-slate-100 rounded-lg px-3 py-2">
                  {property.verified ? (
                    <span className="text-xs font-medium text-success-600 flex items-center gap-1">
                      <ShieldCheck size={14} /> Verified
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-warning-600 flex items-center gap-1">
                      <AlertTriangle size={14} /> Unverified
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Distance */}
            <div className="grid gap-4" style={{ gridTemplateColumns: `200px repeat(${compareProperties.length}, 1fr)` }}>
              <div className="flex items-center text-sm font-medium text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                <Ruler size={16} className="text-slate-400 mr-2" /> Distance
              </div>
              {matches.map(({ match }) => (
                <div key={match.score} className="text-sm text-slate-700 bg-white border border-slate-100 rounded-lg px-3 py-2">
                  {match.reasons.find((r) => r.includes('km')) || 'N/A'}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
