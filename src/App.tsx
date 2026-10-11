import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProtectedRoute from '@/components/ProtectedRoute';

import Home from '@/pages/Home';
import FindHouses from '@/pages/FindHouses';
import PropertyDetails from '@/pages/PropertyDetails';
import Favorites from '@/pages/Favorites';
import Compare from '@/pages/Compare';
import HowItWorks from '@/pages/HowItWorks';
import Safety from '@/pages/Safety';

import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import ForgotPassword from '@/pages/auth/ForgotPassword';

import TenantDashboard from '@/pages/TenantDashboard';
import OwnerDashboard from '@/pages/OwnerDashboard';
import AddProperty from '@/pages/AddProperty';
import MyProperties from '@/pages/MyProperties';
import OwnerRequests from '@/pages/OwnerRequests';

import AdminDashboard from '@/pages/AdminDashboard';
import AdminList from '@/pages/AdminList';

import Profile from '@/pages/Profile';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/find-houses" element={<FindHouses />} />
              <Route path="/property/:id" element={<PropertyDetails />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/safety" element={<Safety />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Tenant routes */}
              <Route path="/favorites" element={<ProtectedRoute allowedTypes={['tenant']}><Favorites /></ProtectedRoute>} />
              <Route path="/compare" element={<ProtectedRoute allowedTypes={['tenant']}><Compare /></ProtectedRoute>} />
              <Route path="/tenant-dashboard" element={<ProtectedRoute allowedTypes={['tenant']}><TenantDashboard /></ProtectedRoute>} />

              {/* Owner routes */}
              <Route path="/owner-dashboard" element={<ProtectedRoute allowedTypes={['owner']}><OwnerDashboard /></ProtectedRoute>} />
              <Route path="/my-properties" element={<ProtectedRoute allowedTypes={['owner']}><MyProperties /></ProtectedRoute>} />
              <Route path="/add-property" element={<ProtectedRoute allowedTypes={['owner']}><AddProperty /></ProtectedRoute>} />
              <Route path="/edit-property/:id" element={<ProtectedRoute allowedTypes={['owner']}><AddProperty /></ProtectedRoute>} />
              <Route path="/owner-requests" element={<ProtectedRoute allowedTypes={['owner']}><OwnerRequests /></ProtectedRoute>} />

              {/* Admin routes */}
              <Route path="/admin-dashboard" element={<ProtectedRoute allowedTypes={['admin']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin-users" element={<ProtectedRoute allowedTypes={['admin']}><AdminList type="users" /></ProtectedRoute>} />
              <Route path="/admin-owners" element={<ProtectedRoute allowedTypes={['admin']}><AdminList type="owners" /></ProtectedRoute>} />
              <Route path="/admin-properties" element={<ProtectedRoute allowedTypes={['admin']}><AdminList type="properties" /></ProtectedRoute>} />
              <Route path="/admin-suspicious" element={<ProtectedRoute allowedTypes={['admin']}><AdminList type="suspicious" /></ProtectedRoute>} />
              <Route path="/admin-requests" element={<ProtectedRoute allowedTypes={['admin']}><AdminList type="requests" /></ProtectedRoute>} />

              {/* Shared routes */}
              <Route path="/profile" element={<ProtectedRoute allowedTypes={['tenant', 'owner', 'admin']}><Profile /></ProtectedRoute>} />

              {/* Fallback */}
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
