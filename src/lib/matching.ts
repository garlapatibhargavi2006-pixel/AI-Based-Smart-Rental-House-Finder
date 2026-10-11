import type { Property, SearchRequirements, MatchResult } from '@/types';

// Location coordinates for distance calculation
const locationCoords: Record<string, { lat: number; lng: number }> = {
  'Kukatpally': { lat: 17.4849, lng: 78.4138 },
  'KPHB': { lat: 17.4825, lng: 78.4170 },
  'Gachibowli': { lat: 17.4401, lng: 78.3489 },
  'Hitech City': { lat: 17.4435, lng: 78.3820 },
  'Miyapur': { lat: 17.4969, lng: 78.3710 },
  'Kondapur': { lat: 17.4615, lng: 78.3660 },
  'Nellore': { lat: 14.4599, lng: 79.9860 },
  'Madhapur': { lat: 17.4483, lng: 78.3915 },
  'Magunta Layout': { lat: 14.4620, lng: 79.9820 },
};

function getCoords(location: string): { lat: number; lng: number } | null {
  const key = Object.keys(locationCoords).find(
    (k) => location.toLowerCase().includes(k.toLowerCase())
  );
  if (key) return locationCoords[key];
  if (location.toLowerCase().includes('bus stand') || location.toLowerCase().includes('railway'))
    return locationCoords['Nellore'];
  return null;
}

function haversineDistance(
  lat1: number, lng1: number, lat2: number, lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function calculateMatch(property: Property, req: SearchRequirements): MatchResult {
  const reasons: string[] = [];
  let budgetScore = 0;
  let locationScore = 0;
  let bhkScore = 0;
  let parkingScore = 0;
  let furnishingScore = 0;
  let otherScore = 0;

  // Budget (25%)
  if (req.budget && req.budget > 0) {
    const rent = property.monthly_rent;
    if (rent <= req.budget) {
      budgetScore = 100;
      reasons.push(`Within your budget (₹${rent.toLocaleString('en-IN')} / ₹${req.budget.toLocaleString('en-IN')})`);
    } else {
      const overRatio = Math.min(rent / req.budget, 2);
      budgetScore = Math.max(0, 100 - (overRatio - 1) * 100);
      if (budgetScore > 50) reasons.push(`Slightly above budget (₹${(rent - req.budget).toLocaleString('en-IN')} extra)`);
    }
  } else {
    budgetScore = 50;
  }

  // Location & Distance (20%)
  if (req.location && req.location.trim()) {
    const propLocationLower = property.location.toLowerCase();
    const reqLocationLower = req.location.toLowerCase();
    if (propLocationLower.includes(reqLocationLower) || reqLocationLower.includes(propLocationLower)) {
      locationScore = 100;
      reasons.push(`Matches your preferred location: ${property.location}`);
    } else {
      const reqCoords = getCoords(req.location);
      const propCoords = property.latitude && property.longitude
        ? { lat: property.latitude, lng: property.longitude }
        : getCoords(property.location);
      if (reqCoords && propCoords) {
        const dist = haversineDistance(reqCoords.lat, reqCoords.lng, propCoords.lat, propCoords.lng);
        if (req.maxDistance && req.maxDistance > 0) {
          if (dist <= req.maxDistance) {
            locationScore = Math.max(60, 100 - (dist / req.maxDistance) * 40);
            reasons.push(`Within ${req.maxDistance}km of ${req.location} (${dist.toFixed(1)}km away)`);
          } else {
            locationScore = Math.max(0, 50 - (dist - req.maxDistance) * 10);
          }
        } else {
          if (dist <= 5) locationScore = 80;
          else if (dist <= 15) locationScore = 50;
          else if (dist <= 30) locationScore = 25;
          else locationScore = 10;
        }
      } else {
        locationScore = 20;
      }
    }
  } else {
    locationScore = 50;
  }

  // BHK (20%)
  if (req.bhk && req.bhk > 0) {
    if (property.bhk === req.bhk) {
      bhkScore = 100;
      reasons.push(`${property.bhk}BHK matches your requirement`);
    } else if (Math.abs(property.bhk - req.bhk) === 1) {
      bhkScore = 60;
      reasons.push(`Close to your preferred ${req.bhk}BHK (this is ${property.bhk}BHK)`);
    } else {
      bhkScore = 20;
    }
  } else {
    bhkScore = 50;
  }

  // Parking (10%)
  if (req.parking && req.parking !== 'Any') {
    if (property.parking === req.parking) {
      parkingScore = 100;
      if (property.parking === 'Yes') reasons.push('Parking available');
    } else {
      parkingScore = 0;
    }
  } else {
    parkingScore = 50;
  }

  // Furnishing (10%)
  if (req.furnishing && req.furnishing !== 'Any') {
    if (property.furnishing === req.furnishing) {
      furnishingScore = 100;
      reasons.push(`${property.furnishing} as requested`);
    } else if (
      (property.furnishing === 'Semi-Furnished' && req.furnishing === 'Furnished') ||
      (property.furnishing === 'Furnished' && req.furnishing === 'Semi-Furnished')
    ) {
      furnishingScore = 60;
    } else {
      furnishingScore = 20;
    }
  } else {
    furnishingScore = 50;
  }

  // Other preferences (15%) - amenities, availability, tenant type
  let otherFactors = 0;
  let otherCount = 0;

  if (req.availability && req.availability !== 'Any') {
    otherCount++;
    if (property.availability === req.availability) otherFactors += 100;
    else otherFactors += 0;
  }

  if (property.verified) {
    otherCount++;
    otherFactors += 80;
    reasons.push('Verified listing');
  } else {
    otherCount++;
    otherFactors += 40;
  }

  if (property.amenities.length > 4) {
    otherCount++;
    otherFactors += 80;
    reasons.push(`Rich amenities (${property.amenities.length} facilities)`);
  } else if (property.amenities.length > 0) {
    otherCount++;
    otherFactors += 50;
  }

  otherScore = otherCount > 0 ? otherFactors / otherCount : 50;

  const totalScore = Math.round(
    budgetScore * 0.25 +
    locationScore * 0.20 +
    bhkScore * 0.20 +
    parkingScore * 0.10 +
    furnishingScore * 0.10 +
    otherScore * 0.15
  );

  // Affordability
  const withinBudget = !req.budget || property.monthly_rent <= req.budget;
  const difference = req.budget ? property.monthly_rent - req.budget : 0;
  let affordabilityMessage = '';
  if (!req.budget) {
    affordabilityMessage = `Rent: ₹${property.monthly_rent.toLocaleString('en-IN')}/month`;
  } else if (withinBudget) {
    affordabilityMessage = `Within your budget (₹${(req.budget - property.monthly_rent).toLocaleString('en-IN')} to spare)`;
  } else {
    affordabilityMessage = `Above your budget by ₹${difference.toLocaleString('en-IN')}`;
  }

  return {
    score: Math.min(100, Math.max(0, totalScore)),
    reasons,
    breakdown: {
      budget: Math.round(budgetScore),
      location: Math.round(locationScore),
      bhk: Math.round(bhkScore),
      parking: Math.round(parkingScore),
      furnishing: Math.round(furnishingScore),
      other: Math.round(otherScore),
    },
    affordability: {
      withinBudget,
      difference,
      message: affordabilityMessage,
    },
  };
}

export function rankProperties(
  properties: Property[],
  req: SearchRequirements
): { property: Property; match: MatchResult }[] {
  return properties
    .map((property) => ({ property, match: calculateMatch(property, req) }))
    .filter((item) => item.match.score > 0)
    .sort((a, b) => b.match.score - a.match.score);
}

// Natural language search parser
export function parseNaturalLanguage(query: string): SearchRequirements {
  const req: SearchRequirements = {};
  const lower = query.toLowerCase();

  // Budget: "under ₹15000", "under 15000", "below 15000", "budget 15000"
  const budgetMatch = lower.match(/(?:under|below|budget|within|max)\s*₹?\s*(\d[\d,]*)/);
  if (budgetMatch) {
    req.budget = parseInt(budgetMatch[1].replace(/,/g, ''));
  }

  // BHK: "2bhk", "2 bhk", "3bhk"
  const bhkMatch = lower.match(/(\d)\s*bhk/);
  if (bhkMatch) {
    req.bhk = parseInt(bhkMatch[1]);
  }

  // Parking: "with parking", "parking yes"
  if (lower.includes('parking')) {
    req.parking = lower.includes('no parking') ? 'No' : 'Yes';
  }

  // Furnishing
  if (lower.includes('furnished') && !lower.includes('semi')) {
    req.furnishing = 'Furnished';
  } else if (lower.includes('semi-furnished') || lower.includes('semi furnished')) {
    req.furnishing = 'Semi-Furnished';
  } else if (lower.includes('unfurnished')) {
    req.furnishing = 'Unfurnished';
  }

  // Location: "in kukatpally", "at gachibowli", "near nellore"
  const locations = [
    'Kukatpally', 'KPHB', 'Gachibowli', 'Hitech City', 'HitechCity',
    'Miyapur', 'Kondapur', 'Nellore', 'Madhapur', 'Magunta Layout',
  ];
  for (const loc of locations) {
    if (lower.includes(loc.toLowerCase())) {
      req.location = loc;
      break;
    }
  }

  // Also try to extract "in <location>" generically
  if (!req.location) {
    const inMatch = lower.match(/(?:in|at|near)\s+([a-z\s]+?)(?:\s+under|\s+with|\s+below|,|\.|$)/);
    if (inMatch && inMatch[1].trim()) {
      req.location = inMatch[1].trim().replace(/\bthe\b/g, '').trim();
    }
  }

  // Distance: "within 5km", "5 km"
  const distMatch = lower.match(/(?:within|max distance|distance)\s*(\d+)\s*km/);
  if (distMatch) {
    req.maxDistance = parseInt(distMatch[1]);
  }

  return req;
}
