import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useState } from 'react';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';  // Fix the casing
import LoginPage from './components/LoginPage';
import Registration from './pages/Registration';
import AdminDashboard from './pages/AdminDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import Profile from './pages/Profile';
import Bookings from './pages/Bookings';
import Explore from './pages/Explore';
import ContactUs from './pages/ContactUs';
import Services from './pages/Services';
import Footer from './components/Footer';
import AboutUs from './pages/AboutUs';
import Checkout from './pages/Checkout'; // Add this import
import ManageServices from './pages/ManageServices';
import ManageProviders from './pages/ManageProviders';
import PrivacyPolicy from './pages/PrivacyPolicy';


const AppContent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const hideNavbarPaths = ['/login', '/register'];
  const shouldShowNavbar = !hideNavbarPaths.includes(location.pathname);
  const [cookie, setCookie] = useState(null);
  const [cookieLoaded, setCookieLoaded] = useState(false);

  useEffect(() => {
    const savedCookie = localStorage.getItem('userCookie');
    if (savedCookie) {
      setCookie(JSON.parse(savedCookie));
    }
    setCookieLoaded(true);
  }, []);

  if (!cookieLoaded) {
    // Optionally show a loading screen here
    return null;
  }

  return (
    <>
      {shouldShowNavbar && <Navbar cookie={cookie} setCookie={setCookie} />}
      <Routes>
        {/* Public routes with user state */}
        <Route path="/" element={<Home cookie={cookie} />} />
        <Route path="/explore" element={<Explore cookie={cookie} />} />
        <Route path="/login" element={<LoginPage setCookie={setCookie} cookie={cookie} />} />
        <Route path="/register" element={<Registration cookie={cookie} />} />
        <Route path="/services/:id" element={<Services cookie={cookie} />} />
        <Route path="/about" element={<AboutUs cookie={cookie} />} />
        <Route path="/privacypolicy" element={<PrivacyPolicy cookie={cookie} />} />
        <Route path="/checkout" element={<Checkout cookie={cookie} />} />
        <Route path="/contact" element={<ContactUs cookie={cookie} />} />


        {/* Protected routes */}
        {cookie && (
          <>
            <Route path="/profile" element={<Profile cookie={cookie} setCookie={setCookie} />} />
            {cookie.role === 'admin' && (
              <>
                <Route path="/admin-dashboard" element={<AdminDashboard cookie={cookie} />} />
                <Route path="/admin-dashboard/manage-services" element={<ManageServices cookie={cookie} />} />
                <Route path="/admin-dashboard/manage-providers" element={<ManageProviders cookie={cookie} />} />
              </>
            )}
            {(cookie.role === 'user' || cookie.role === 'provider' || cookie.role === 'admin') && (
              <Route
              path="/bookings"
              element={<Bookings cookie={cookie} />}
            />
            )}
            {cookie.role === 'provider' && (
              <Route
                path="/provider-dashboard"
                element={<ProviderDashboard provider={cookie} cookie={cookie} />}
              />
            )}
          </>
        )}
      </Routes>
      {shouldShowNavbar && <Footer />}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
