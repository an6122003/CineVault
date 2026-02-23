import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, useNavigate, useLocation, Navigate, Outlet } from 'react-router-dom';
import Home from './pages/Home';
import Detail from './pages/Detail';
import Search from './pages/Search';
import Category from './pages/Category';
import Profile from './pages/Profile';
import Login from './pages/Login';
import UpdatePassword from './pages/UpdatePassword';
import Settings from './pages/Settings';
import ActorDetail from './pages/ActorDetail';
import About from './pages/About';
import SplashScreen from './components/SplashScreen';
import TermsModal from './components/TermsModal';
import { storageService } from './services/storageService';
import { supabase } from './services/supabaseClient';

// Component to protect routes that require authentication
const ProtectedLayout = () => {
  const user = storageService.getUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

// Inner component to handle routing logic that requires hooks
const AppRoutes = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const checkedPwaRef = useRef(false);
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    // 1. Handle PWA launch cleanup
    if (!checkedPwaRef.current) {
      checkedPwaRef.current = true;
      const params = new URLSearchParams(window.location.search);
      if (params.get('source') === 'pwa') {
        if (location.pathname === '/search') {
          navigate('/', { replace: true });
        }
      }
    }

    // 2. Handle Supabase Auth Redirects (Password Recovery & Invites)
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        navigate('/update-password');
      }
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        if (window.location.href.includes('type=invite') || window.location.hash.includes('type=invite')) {
          navigate('/update-password');
        }
      }
    });

    // Fallback: Check URL immediately
    if (window.location.href.includes('type=invite') || window.location.hash.includes('type=invite')) {
      navigate('/update-password');
    }

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [navigate, location]);

  // 3. Check Terms Acceptance on Route Change
  useEffect(() => {
    const checkTerms = () => {
      // Do not show terms on public auth pages
      if (['/login', '/update-password', '/about'].includes(location.pathname)) {
        setShowTerms(false);
        return;
      }

      const user = storageService.getUser();
      if (user && !storageService.hasAcceptedTerms()) {
        setShowTerms(true);
      }
    };

    // Short delay to allow storage to update during login transitions
    const timer = setTimeout(checkTerms, 500);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const handleAcceptTerms = () => {
    storageService.acceptTerms();
    setShowTerms(false);
  };

  // 4. Scroll to top on route change
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    });
  }, [location.pathname]);

  return (
    <div className="w-full min-h-screen bg-[#0a0a0a] relative text-white font-sans selection:bg-primary selection:text-black">
      {showTerms && <TermsModal onAccept={handleAcceptTerms} />}
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/update-password" element={<UpdatePassword />} />
        <Route path="/about" element={<About />} />

        {/* Protected Routes */}
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/category/:slug" element={<Category />} />
          <Route path="/movie/:slug" element={<Detail />} />
          <Route path="/actor/:name" element={<ActorDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </div>
  );
};

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Initialize Auth & Cloud Sync
    storageService.initialize().catch(console.error);

    // Keep splash screen for at least 2.5 seconds for branding effect
    const timer = setTimeout(() => {
      setFading(true);
      setTimeout(() => setLoading(false), 700); // Match CSS transition duration
    }, 2500);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {loading && <SplashScreen fading={fading} />}
      <Router>
        <AppRoutes />
      </Router>
    </>
  );
};

export default App;