import React, { useState, useEffect, useRef } from 'react';
import { AppProvider, NavigationTab, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { DiscoverPage } from './pages/DiscoverPage';
import { MatchesPage } from './pages/MatchesPage';
import { SafetyMapPage } from './pages/SafetyMapPage';
import { AgreementAnalyzerPage } from './pages/AgreementAnalyzerPage';
import { RoommatePactPage } from './pages/RoommatePactPage';
import { BillSplitterPage } from './pages/BillSplitterPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { MessagesPage } from './pages/MessagesPage';
import { ProfilePage } from './pages/ProfilePage';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { InfoPage, InfoPageName } from './pages/InfoPage';

const INFO_PAGE_PATHS: Record<string, InfoPageName> = {
  '/about': 'about',
  '/contact': 'contact',
  '/privacy': 'privacy',
};

const TAB_PATHS: Record<NavigationTab, string> = {
  discover: '/dashboard',
  matches: '/matches',
  safetymap: '/safetymap',
  analyzer: '/analyzer',
  pact: '/pact',
  bills: '/bills',
  reviews: '/reviews',
  messages: '/messages',
  profile: '/profile',
};

const getTabFromPath = (path: string): NavigationTab | null => {
  const entry = Object.entries(TAB_PATHS).find(([, route]) => route === path);
  return entry ? (entry[0] as NavigationTab) : null;
};

const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, isAuthenticated } = useApp();
  const skipFirstTabNavigation = useRef(true);

  // Reactive URL router
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  const navigate = (path: string) => {
    if (window.location.pathname === path) {
      setCurrentPath(path);
      return;
    }
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keep the selected tab aligned with direct links and browser back/forward navigation.
  useEffect(() => {
    if (!isAuthenticated) {
      if (currentPath === '/analyzer') {
        navigate('/login');
        return;
      }
      if (currentPath !== '/' && currentPath !== '/login' && currentPath !== '/signup' && !INFO_PAGE_PATHS[currentPath]) {
        navigate('/');
      }
      return;
    }

    if (INFO_PAGE_PATHS[currentPath]) {
      return;
    }

    if (currentPath === '/' || currentPath === '/login' || currentPath === '/signup') {
      setActiveTab('discover');
      navigate('/dashboard');
      return;
    }

    const tab = getTabFromPath(currentPath);
    if (tab) {
      setActiveTab(tab);
    } else {
      navigate('/dashboard');
    }
  }, [isAuthenticated, currentPath, setActiveTab]);

  // Selecting a tab updates the URL so inbox links can be shared or bookmarked.
  useEffect(() => {
    if (skipFirstTabNavigation.current) {
      skipFirstTabNavigation.current = false;
      return;
    }
    if (isAuthenticated) {
      navigate(TAB_PATHS[activeTab]);
    }
  }, [activeTab, isAuthenticated]);

  if (INFO_PAGE_PATHS[currentPath]) {
    return <InfoPage page={INFO_PAGE_PATHS[currentPath]} onNavigate={navigate} />;
  }

  // If logged out:
  if (!isAuthenticated) {
    if (currentPath === '/login') {
      return <AuthPage initialMode="login" onNavigate={navigate} />;
    }
    if (currentPath === '/signup') {
      return <AuthPage initialMode="signup" onNavigate={navigate} />;
    }
    // Default root route "/"
    return <LandingPage onNavigate={navigate} />;
  }

  // If logged in: render AppShell with dashboard tabs
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'discover':
        return <DiscoverPage />;
      case 'matches':
        return <MatchesPage />;
      case 'safetymap':
        return <SafetyMapPage />;
      case 'analyzer':
        return <AgreementAnalyzerPage />;
      case 'pact':
        return <RoommatePactPage />;
      case 'bills':
        return <BillSplitterPage />;
      case 'reviews':
        return <ReviewsPage />;
      case 'messages':
        return <MessagesPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DiscoverPage />;
    }
  };

  return (
    <AppShell onLogout={() => navigate('/')}>
      {renderActiveTab()}
    </AppShell>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
