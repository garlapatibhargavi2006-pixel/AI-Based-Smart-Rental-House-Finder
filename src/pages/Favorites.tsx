import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight, Trash2, Home } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useFavorites, useProperties } from '@/hooks';
import { calculateMatch } from '@/lib/matching';
import PropertyCard from '@/components/PropertyCard';
import type { Property } from '@/types';

export default function Favorites() {
  const { profile } = useAuth();
  const { favorites, toggleFavorite, refreshFavorites } = useFavorites();
  const { properties } = useProperties();
  const [favProperties, setFavProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavProperties = async () => {
      if (!profile || favorites.length === 0) {
        setFavProperties([]);
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('properties')
        .select('*')
        .in('id', favorites);
      if (data) setFavProperties(data as Property[]);
      setLoading(false);
    };
    fetchFavProperties();
  }, [profile, favorites]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-1 flex items-center gap-2">
          <Heart size={26} className="text-danger-500" /> My Favorite Houses
        </h1>
        <p className="text-slate-500">Properties you've saved for later</p>
      </div>

      {favProperties.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <Home size={48} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 font-medium text-lg">No favorite houses yet</p>
          <p className="text-slate-400 text-sm mt-1">Click the heart icon on any property to save it here.</p>
          <Link to="/find-houses" className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700">
            Browse Houses <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              match={calculateMatch(property, {})}
              isFavorite={true}
              onToggleFavorite={(id) => { toggleFavorite(id); refreshFavorites(); }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
