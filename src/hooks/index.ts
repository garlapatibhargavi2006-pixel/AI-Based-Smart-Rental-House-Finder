import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Property, RentalRequest } from '@/types';

export function useProperties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching properties:', error);
    }
    if (data) {
      setProperties(data as Property[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  return { properties, loading, refresh: fetchProperties };
}

export function useFavorites() {
  const { profile } = useAuth();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favLoading, setFavLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!profile) {
      setFavorites([]);
      return;
    }
    const { data } = await supabase
      .from('favorites')
      .select('property_id')
      .eq('user_id', profile.id);
    if (data) {
      setFavorites(data.map((f) => f.property_id));
    }
  }, [profile]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const toggleFavorite = async (propertyId: string) => {
    if (!profile) return;
    setFavLoading(true);
    const isFav = favorites.includes(propertyId);
    if (isFav) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', profile.id)
        .eq('property_id', propertyId);
      setFavorites(favorites.filter((id) => id !== propertyId));
    } else {
      await supabase
        .from('favorites')
        .insert({ user_id: profile.id, property_id: propertyId });
      setFavorites([...favorites, propertyId]);
    }
    setFavLoading(false);
  };

  return { favorites, toggleFavorite, favLoading, refreshFavorites: fetchFavorites };
}

export function useRentalRequests() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState<RentalRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = useCallback(async () => {
    if (!profile) {
      setRequests([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    let query = supabase.from('rental_requests').select('*');
    if (profile.user_type === 'tenant') {
      query = query.eq('tenant_id', profile.id);
    } else if (profile.user_type === 'owner') {
      query = query.eq('owner_id', profile.id);
    }
    const { data } = await query.order('created_at', { ascending: false });
    if (data) setRequests(data as RentalRequest[]);
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return { requests, loading, refreshRequests: fetchRequests };
}
