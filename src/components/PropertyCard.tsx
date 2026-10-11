import { Link } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Car, Sofa, ShieldCheck, AlertTriangle } from 'lucide-react';
import type { Property } from '@/types';
import type { MatchResult } from '@/types';

interface PropertyCardProps {
  property: Property;
  match?: MatchResult;
  isFavorite: boolean;
  onToggleFavorite: (propertyId: string) => void;
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-success-600 bg-success-50 border-success-200';
  if (score >= 60) return 'text-primary-600 bg-primary-50 border-primary-200';
  if (score >= 40) return 'text-warning-600 bg-warning-50 border-warning-200';
  return 'text-danger-600 bg-danger-50 border-danger-200';
}

export default function PropertyCard({
  property,
  match,
  isFavorite,
  onToggleFavorite,
}: PropertyCardProps) {
  const photo = property.photos[0] || 'https://images.pexels.com/photos/7546767/pexels-photo-7546767.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden card-hover flex flex-col">
      <div className="relative h-48 overflow-hidden">
        <img src={photo} alt={property.title} className="w-full h-full object-cover" />
        <div className="absolute top-3 left-3 flex gap-2">
          {property.availability === 'Available' ? (
            <span className="px-2.5 py-1 text-xs font-semibold bg-success-500 text-white rounded-full">
              Available
            </span>
          ) : (
            <span className="px-2.5 py-1 text-xs font-semibold bg-slate-600 text-white rounded-full">
              Rented
            </span>
          )}
          {property.verified && (
            <span className="px-2.5 py-1 text-xs font-semibold bg-white/90 text-success-700 rounded-full flex items-center gap-1">
              <ShieldCheck size={12} /> Verified
            </span>
          )}
        </div>
        {match && (
          <div className={`absolute top-3 right-3 px-3 py-1.5 rounded-lg border-2 font-bold text-sm ${getScoreColor(match.score)}`}>
            {match.score}% Match
          </div>
        )}
        {property.suspicious && (
          <div className="absolute bottom-3 left-3 px-2.5 py-1 text-xs font-semibold bg-warning-500/90 text-white rounded-full flex items-center gap-1">
            <AlertTriangle size={12} /> Verification Recommended
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-slate-800 text-base line-clamp-1">{property.title}</h3>
        <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
          <MapPin size={14} /> {property.location}
        </p>

        <p className="text-2xl font-bold text-primary-600 mt-2">
          ₹{property.monthly_rent.toLocaleString('en-IN')}
          <span className="text-sm font-normal text-slate-400">/month</span>
        </p>

        <div className="flex flex-wrap gap-3 mt-3 text-sm text-slate-600">
          <span className="flex items-center gap-1">
            <BedDouble size={16} className="text-slate-400" /> {property.bhk} BHK
          </span>
          <span className="flex items-center gap-1">
            <Car size={16} className="text-slate-400" /> {property.parking === 'Yes' ? 'Parking' : 'No Parking'}
          </span>
          <span className="flex items-center gap-1">
            <Sofa size={16} className="text-slate-400" /> {property.furnishing}
          </span>
        </div>

        {match && match.reasons.length > 0 && (
          <div className="mt-3 p-2.5 bg-slate-50 rounded-lg">
            <p className="text-xs font-semibold text-slate-500 mb-1">Why this house?</p>
            <ul className="text-xs text-slate-600 space-y-0.5">
              {match.reasons.slice(0, 3).map((r, i) => (
                <li key={i} className="flex items-start gap-1">
                  <span className="text-success-500 mt-0.5">•</span> {r}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100 mt-auto">
          <button
            onClick={() => onToggleFavorite(property.id)}
            className={`p-2 rounded-lg transition-base ${isFavorite ? 'text-danger-500 bg-danger-50' : 'text-slate-400 hover:text-danger-500 hover:bg-danger-50'}`}
            title="Save to favorites"
          >
            <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
          <Link
            to={`/property/${property.id}`}
            className="flex-1 text-center py-2 px-4 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-base"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
