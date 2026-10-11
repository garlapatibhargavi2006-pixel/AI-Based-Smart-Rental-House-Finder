import { Link } from 'react-router-dom';
import { ClipboardList, BrainCircuit, GitCompare, Home, ArrowRight, ShieldCheck } from 'lucide-react';

const steps = [
  {
    icon: ClipboardList,
    title: 'Enter Requirements',
    description: 'Tell us your budget, preferred location, BHK, parking, furnishing, and other preferences.',
    color: 'bg-primary-500',
  },
  {
    icon: BrainCircuit,
    title: 'AI Analyzes Preferences',
    description: 'Our intelligent matching engine analyzes your requirements using weighted scoring algorithms.',
    color: 'bg-accent-500',
  },
  {
    icon: GitCompare,
    title: 'Properties Are Compared',
    description: 'Every available rental property is compared against your needs and given a 0-100 match score.',
    color: 'bg-success-500',
  },
  {
    icon: Home,
    title: 'Best Houses Are Recommended',
    description: 'Properties are ranked by match score with clear explanations of why each house fits you.',
    color: 'bg-warning-500',
  },
];

export default function HowItWorks() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-slate-800 mb-3">How RentSmart AI Works</h1>
        <p className="text-slate-500 max-w-2xl mx-auto">
          Finding your perfect rental home is simple with our AI-powered matching engine. Here's how it works in 4 easy steps.
        </p>
      </div>

      <div className="space-y-6">
        {steps.map((step, i) => (
          <div key={i} className="flex items-start gap-5 bg-white rounded-2xl shadow-md p-6 border border-slate-100">
            <div className={`w-14 h-14 ${step.color} rounded-2xl flex items-center justify-center shrink-0`}>
              <step.icon size={28} className="text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <span className="text-3xl font-bold text-slate-200">{i + 1}</span>
                <h3 className="text-lg font-bold text-slate-800">{step.title}</h3>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Match Score Weights */}
      <div className="mt-12 bg-white rounded-2xl shadow-md p-6 border border-slate-100">
        <h2 className="text-lg font-bold text-slate-800 mb-4">How the Match Score is Calculated</h2>
        <div className="space-y-3">
          {[
            { label: 'Budget / Rent', weight: '25%' },
            { label: 'Location / Distance', weight: '20%' },
            { label: 'BHK / Rooms', weight: '20%' },
            { label: 'Parking', weight: '10%' },
            { label: 'Furnishing', weight: '10%' },
            { label: 'Other Preferences (Amenities, Verification)', weight: '15%' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-sm text-slate-600 flex-1">{item.label}</span>
              <div className="w-48 h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full" style={{ width: item.weight }}></div>
              </div>
              <span className="text-sm font-semibold text-slate-700 w-12 text-right">{item.weight}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-8 text-center text-white">
        <ShieldCheck size={36} className="mx-auto mb-3" />
        <h2 className="text-xl font-bold mb-2">Ready to find your perfect home?</h2>
        <p className="text-primary-100 mb-4">Start your search now and let AI do the hard work for you.</p>
        <Link to="/find-houses" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-base">
          Find My Rental Home <ArrowRight size={20} />
        </Link>
      </div>
    </div>
  );
}
