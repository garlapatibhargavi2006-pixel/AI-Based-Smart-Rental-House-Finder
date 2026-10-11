import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, MapPin, BedDouble, Car, Sofa, Wallet, Ruler, Users, ArrowRight, Brain, ShieldCheck, TrendingUp } from 'lucide-react';
import { parseNaturalLanguage } from '@/lib/matching';

const AI_EXAMPLES = [
  'I need a 2BHK in Kukatpally under ₹15,000 with parking and furnished',
  '3BHK in Gachibowli below ₹25,000 with parking',
  '1BHK in Hitech City under ₹12,000 furnished',
  '2BHK in Nellore below ₹10,000',
];

export default function Home() {
  const navigate = useNavigate();
  const [aiQuery, setAiQuery] = useState('');
  const [budget, setBudget] = useState('');
  const [location, setLocation] = useState('');
  const [bhk, setBhk] = useState('');
  const [parking, setParking] = useState('');
  const [furnishing, setFurnishing] = useState('');
  const [maxDistance, setMaxDistance] = useState('');
  const [tenantType, setTenantType] = useState('');

  const handleAISearch = () => {
    const parsed = parseNaturalLanguage(aiQuery);
    const params = new URLSearchParams();
    if (parsed.budget) params.set('budget', String(parsed.budget));
    if (parsed.location) params.set('location', parsed.location);
    if (parsed.bhk) params.set('bhk', String(parsed.bhk));
    if (parsed.parking) params.set('parking', parsed.parking);
    if (parsed.furnishing) params.set('furnishing', parsed.furnishing);
    if (parsed.maxDistance) params.set('maxDistance', String(parsed.maxDistance));
    navigate(`/find-houses?${params.toString()}`);
  };

  const handleNormalSearch = () => {
    const params = new URLSearchParams();
    if (budget) params.set('budget', budget);
    if (location) params.set('location', location);
    if (bhk) params.set('bhk', bhk);
    if (parking) params.set('parking', parking);
    if (furnishing) params.set('furnishing', furnishing);
    if (maxDistance) params.set('maxDistance', maxDistance);
    if (tenantType) params.set('tenantType', tenantType);
    navigate(`/find-houses?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-accent-700 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 30%, white 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-4">
              <Sparkles size={16} /> AI-Powered Rental Match Engine
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-4">
              Find Your Perfect Rental Home with AI
            </h1>
            <p className="text-lg text-primary-100 mb-8 max-w-2xl">
              Enter your requirements and discover rental homes that best match your needs.
            </p>
            <button
              onClick={() => navigate('/find-houses')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-base shadow-lg"
            >
              Find My Rental Home <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* AI Search Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl p-6 lg:p-8 border border-slate-100">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
              <Brain size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">AI Smart Search</h2>
              <p className="text-sm text-slate-500">Describe what you need in plain English</p>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAISearch()}
              placeholder="e.g., I need a 2BHK in Kukatpally under ₹15,000 with parking and furnished"
              className="flex-1 px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800"
            />
            <button
              onClick={handleAISearch}
              className="px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-base flex items-center gap-2 whitespace-nowrap"
            >
              <Search size={18} /> AI Search
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {AI_EXAMPLES.map((ex, i) => (
              <button
                key={i}
                onClick={() => setAiQuery(ex)}
                className="px-3 py-1.5 text-xs bg-slate-100 hover:bg-primary-50 text-slate-600 hover:text-primary-700 rounded-full transition-base"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Normal Search Form */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="bg-white rounded-2xl shadow-md p-6 lg:p-8 border border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 mb-1">Search by Requirements</h2>
          <p className="text-sm text-slate-500 mb-4">Fill in what matters to you and find matching homes</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Monthly Rent Budget (₹)</label>
              <div className="relative">
                <Wallet size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="15000"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Preferred Location / Area</label>
              <div className="relative">
                <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Kukatpally, Gachibowli..."
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">BHK</label>
              <div className="relative">
                <BedDouble size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={bhk}
                  onChange={(e) => setBhk(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800 appearance-none bg-white"
                >
                  <option value="">Any</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Parking</label>
              <div className="relative">
                <Car size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={parking}
                  onChange={(e) => setParking(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800 appearance-none bg-white"
                >
                  <option value="">Any</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Furnishing</label>
              <div className="relative">
                <Sofa size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={furnishing}
                  onChange={(e) => setFurnishing(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800 appearance-none bg-white"
                >
                  <option value="">Any</option>
                  <option value="Furnished">Furnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Unfurnished">Unfurnished</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Maximum Distance (km)</label>
              <div className="relative">
                <Ruler size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  value={maxDistance}
                  onChange={(e) => setMaxDistance(e.target.value)}
                  placeholder="5"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Tenant Type</label>
              <div className="relative">
                <Users size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={tenantType}
                  onChange={(e) => setTenantType(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-800 appearance-none bg-white"
                >
                  <option value="">Any</option>
                  <option value="Family">Family</option>
                  <option value="Bachelor">Bachelor</option>
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={handleNormalSearch}
            className="mt-5 w-full sm:w-auto px-8 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-base flex items-center justify-center gap-2"
          >
            <Search size={20} /> Search Homes
          </button>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100 text-center">
            <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <TrendingUp size={28} className="text-primary-600" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-2">AI Match Score</h3>
            <p className="text-sm text-slate-500">Get a 0-100 match score for every property based on your unique requirements.</p>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100 text-center">
            <div className="w-14 h-14 bg-accent-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Brain size={28} className="text-accent-600" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-2">Smart Recommendations</h3>
            <p className="text-sm text-slate-500">Our AI analyzes budget, location, BHK, parking, furnishing and more to rank homes.</p>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100 text-center">
            <div className="w-14 h-14 bg-success-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShieldCheck size={28} className="text-success-600" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-2">Safety First</h3>
            <p className="text-sm text-slate-500">Suspicious listings are flagged automatically so you can rent with confidence.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 mb-12">
        <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-8 lg:p-12 text-center text-white">
          <h2 className="text-2xl lg:text-3xl font-bold mb-3">Ready to find your next home?</h2>
          <p className="text-primary-100 mb-6">Join RentSmart AI and let our intelligent matching engine do the work for you.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="px-6 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-base"
            >
              Register Now
            </button>
            <button
              onClick={() => navigate('/find-houses')}
              className="px-6 py-3 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-white/20 transition-base border border-white/20"
            >
              Browse Houses
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
