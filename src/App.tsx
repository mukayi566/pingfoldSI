// ============================================================
// PingFold AI – Main Application Shell
// ============================================================
import { useEffect, useState } from 'react';
import { AppProvider, useApp } from './store/AppContext';
import { LanguageProvider, useTranslation } from './i18n/LanguageContext';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { InAppBrowserModal } from './components/InAppBrowserModal';
import { HomeScreen } from './pages/HomeScreen';
import { ChatPage } from './pages/ChatPage';
import { CollaborationsPage } from './pages/CollaborationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ShieldPage } from './pages/ShieldPage';
import { PayPage } from './pages/PayPage';
import { BusinessPage } from './pages/BusinessPage';
import { ConnectorsPage } from './pages/ConnectorsPage';
import { ActivityPage } from './pages/ActivityPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';
import type { AppModule } from './types';
import './index.css';

function LanguageSync() {
  const { state, dispatch } = useApp();
  const { language, setLanguage } = useTranslation();

  // If settings.language changes from AppContext (e.g. SettingsPage), update LanguageContext
  useEffect(() => {
    if (state.settings.language && state.settings.language !== language) {
      setLanguage(state.settings.language);
    }
  }, [state.settings.language, language, setLanguage]);

  // If LanguageContext changes (e.g. TopBar), update AppContext
  useEffect(() => {
    if (language && language !== state.settings.language) {
      dispatch({ type: 'UPDATE_SETTINGS', settings: { language } });
    }
  }, [language, state.settings.language, dispatch]);

  return null;
}

function PageRouter() {
  const { state } = useApp();
  const module: AppModule = state.activeModule;

  return (
    <div className="page-content">
      {module === 'home'           && <HomeScreen />}
      {module === 'collaborations' && <CollaborationsPage />}
      {module === 'messages'       && <ChatPage />}
      {module === 'profile'        && <ProfilePage />}
      {module === 'shield'         && <ShieldPage />}
      {module === 'pay'        && <PayPage />}
      {module === 'business'   && <BusinessPage />}
      {module === 'connectors' && <ConnectorsPage />}
      {module === 'activity'   && <ActivityPage />}
      {module === 'settings'   && <SettingsPage />}
      {module === 'admin'      && <AdminPage />}
    </div>
  );
}

function AppShell() {
  const { state, navigateTo, openBrowser } = useApp();
  const collapsed = state.sidebarOpen; // sidebarOpen now means collapsed
  const [browserMaximized, setBrowserMaximized] = useState(false);
  const hasSplitBrowser = Boolean(state.browserUrl);

  // Reset maximize when browser closes
  useEffect(() => {
    if (!state.browserUrl) setBrowserMaximized(false);
  }, [state.browserUrl]);

  // Intercept external <a href="http..."> links anywhere in the app
  // so they open inside PingFold's built-in web browser.
  useEffect(() => {
    const handleGlobalLinkClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.dataset.bypassInapp === 'true') return;
      const href = anchor.getAttribute('href');
      if (!href || !/^https?:\/\//i.test(href)) return;
      e.preventDefault();
      openBrowser(href, anchor.textContent?.trim() || undefined);
    };
    document.addEventListener('click', handleGlobalLinkClick);
    return () => document.removeEventListener('click', handleGlobalLinkClick);
  }, [openBrowser]);

  // Secure sublink direct hash access (#admin)
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#admin') {
        if (state.activeModule !== 'admin') {
          navigateTo('admin');
        }
      } else if (state.activeModule === 'admin') {
        navigateTo('home');
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [navigateTo, state.activeModule]);

  // When admin module is active or URL hash is #admin:
  // Render as a completely separate standalone page (no main app sidebar, no user topbar)
  if (state.activeModule === 'admin' || (typeof window !== 'undefined' && window.location.hash === '#admin')) {
    return (
      <div className="admin-standalone-app">
        <LanguageSync />
        <AdminPage />
        <InAppBrowserModal />
      </div>
    );
  }

  return (
    <div className={`app-shell${hasSplitBrowser ? ' has-split-browser' : ''}`}>
      <LanguageSync />
      <Sidebar />
      <div className={`main-area${collapsed ? ' sidebar-collapsed' : ''}`}>
        <TopBar />
        <PageRouter />
      </div>
      <InAppBrowserModal
        maximized={browserMaximized}
        onToggleMaximize={() => setBrowserMaximized((m) => !m)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <LanguageProvider>
        <AppShell />
      </LanguageProvider>
    </AppProvider>
  );
}
