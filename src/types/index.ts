export type UserType = 'tenant' | 'owner' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  user_type: UserType;
  created_at: string;
}

export interface Property {
  id: string;
  owner_id: string | null;
  title: string;
  description: string;
  monthly_rent: number;
  location: string;
  bhk: number;
  rooms: number;
  bathrooms: number;
  parking: string;
  furnishing: string;
  property_type: string;
  amenities: string[];
  photos: string[];
  availability: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  verified: boolean;
  suspicious: boolean;
  suspicious_reasons: string[];
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  property_id: string;
  created_at: string;
}

export interface RentalRequest {
  id: string;
  tenant_id: string;
  property_id: string;
  owner_id: string;
  message: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  owner_reply: string;
  created_at: string;
  updated_at: string;
}

export interface Inquiry {
  id: string;
  tenant_id: string;
  property_id: string;
  owner_id: string;
  message: string;
  owner_reply: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  message: string;
  type: string;
  read: boolean;
  link: string;
  created_at: string;
}

export interface SearchRequirements {
  budget?: number;
  location?: string;
  bhk?: number;
  parking?: string;
  furnishing?: string;
  maxDistance?: number;
  tenantType?: string;
  availability?: string;
}

export interface MatchResult {
  score: number;
  reasons: string[];
  breakdown: {
    budget: number;
    location: number;
    bhk: number;
    parking: number;
    furnishing: number;
    other: number;
  };
  affordability: {
    withinBudget: boolean;
    difference: number;
    message: string;
  };
}
