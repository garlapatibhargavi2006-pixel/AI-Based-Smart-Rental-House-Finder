import { ShieldCheck, AlertTriangle, Phone, FileText, UserCheck, MapPin, CreditCard } from 'lucide-react';

const tips = [
  { icon: UserCheck, title: 'Verify Owner Identity', description: 'Ask for valid ID proof and cross-check the owner\'s name on the rental agreement.' },
  { icon: MapPin, title: 'Visit the Property Before Payment', description: 'Always visit the property in person before making any payment or signing agreements.' },
  { icon: CreditCard, title: 'Do Not Make Large Payments Without Verification', description: 'Avoid paying large deposits or advance rent before verifying the property and owner.' },
  { icon: FileText, title: 'Check Rental Agreement', description: 'Read the rental agreement carefully. Ensure all terms, conditions, and charges are clearly mentioned.' },
  { icon: Phone, title: 'Verify Contact Information', description: 'Call the owner on the provided phone number and verify the email address before proceeding.' },
];

export default function Safety() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-success-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ShieldCheck size={32} className="text-success-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-3">Rental Safety Guide</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto font-medium">
          Always verify the property and owner before making any payment.
        </p>
      </div>

      {/* Warning Banner */}
      <div className="bg-warning-50 border border-warning-200 rounded-2xl p-5 mb-8">
        <div className="flex items-start gap-3">
          <AlertTriangle size={24} className="text-warning-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-warning-800">Be Careful with Suspicious Listings</h3>
            <p className="text-sm text-warning-700 mt-1">
              Properties flagged with "Verification Recommended" may have incomplete details, unverified owners, or unusually low rent.
              Always exercise extra caution with these listings. We flag them to protect you — we do not label any owner as fraudulent.
            </p>
          </div>
        </div>
      </div>

      {/* Safety Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tips.map((tip, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                <tip.icon size={22} className="text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-1">{tip.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{tip.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* What We Do */}
      <div className="mt-8 bg-white rounded-2xl shadow-md p-6 border border-slate-100">
        <h2 className="font-bold text-slate-800 mb-3">What RentSmart AI Does to Keep You Safe</h2>
        <ul className="space-y-2 text-sm text-slate-600">
          <li className="flex items-start gap-2">
            <ShieldCheck size={18} className="text-success-500 mt-0.5 shrink-0" />
            We mark verified listings with a "Verified" badge after checking owner information.
          </li>
          <li className="flex items-start gap-2">
            <AlertTriangle size={18} className="text-warning-500 mt-0.5 shrink-0" />
            We automatically flag listings with missing owner details, incomplete information, or unusually low rent.
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck size={18} className="text-success-500 mt-0.5 shrink-0" />
            Admin monitors all listings and can take action on suspicious properties.
          </li>
        </ul>
      </div>
    </div>
  );
}
