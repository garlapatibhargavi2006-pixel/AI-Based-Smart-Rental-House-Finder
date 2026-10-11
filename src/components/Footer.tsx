import { Link } from 'react-router-dom';
import { Home, ShieldCheck, Mail, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-800 text-slate-300 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                <Home size={18} className="text-white" />
              </div>
              <span className="text-lg font-bold text-white">
                RentSmart <span className="text-primary-400">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-400">
              AI-powered rental house finder that matches your requirements with the best available properties.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-primary-400">Home</Link></li>
              <li><Link to="/find-houses" className="hover:text-primary-400">Find Houses</Link></li>
              <li><Link to="/how-it-works" className="hover:text-primary-400">How It Works</Link></li>
              <li><Link to="/register" className="hover:text-primary-400">Register</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-3">Safety</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <ShieldCheck size={16} className="text-success-400 mt-0.5 shrink-0" />
                <span>Always verify the property and owner before making any payment.</span>
              </li>
              <li><Link to="/safety" className="hover:text-primary-400">Safety Tips</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-3">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2"><Mail size={16} /> support@rentsmart.ai</li>
              <li className="flex items-center gap-2"><Phone size={16} /> +91 1800-RENTSMART</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-700 mt-8 pt-6 text-center text-sm text-slate-400">
          <p>&copy; {new Date().getFullYear()} RentSmart AI. A CSE-AI College Mini Project. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
