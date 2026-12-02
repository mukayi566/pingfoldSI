// ============================================================
// Sidebar – Persistent fixed panel with collapse toggle (Localized)
// Updated: Home = Opportunities hub; Pay/Shield/Business moved to Business tab
// ============================================================
import {
  Search, Briefcase, Clock, Settings, LogOut, ChevronLeft, ChevronRight,
  Building2, X, Globe, Check, MessageCircle, Handshake, UserCircle,
} from 'lucide-react';
import { Logo } from './Logo';
import { useApp } from '../store/AppContext';
import { useTranslation } from '../i18n/LanguageContext';
import type { AppModule, AnalysisLanguage } from '../types';

export function Sidebar() {
  const { state, dispatch, navigateTo } = useApp();
  const { language, setLanguage, languages, t } = useTranslation();
  // Re-use sidebarOpen as "collapsed" on desktop — true = collapsed rail, false = full
  const collapsed = state.sidebarOpen;
  const isMobileOpen = state.mobileSidebarOpen;
  const { activeModule } = state;

  const toggle = () => dispatch({ type: 'TOGGLE_SIDEBAR' });
  const closeMobile = () => dispatch({ type: 'SET_MOBILE_SIDEBAR', open: false });

  const handleNavClick = (id: AppModule) => {
    navigateTo(id);
    closeMobile();
  };

  const totalUnread = state.chatThreads.reduce((acc, thread) => acc + thread.unreadCount, 0);

  const navSections = [
    {
      key: 'discover',
      title: 'Discover',
      items: [
        { id: 'home' as AppModule, label: 'Opportunities', icon: <Search /> },
        { id: 'collaborations' as AppModule, label: 'Collaborations', icon: <Handshake /> },
        { id: 'messages' as AppModule, label: 'Messages', icon: <MessageCircle />, badge: totalUnread },
      ],
    },
    {
      key: 'employer',
      title: 'For Employers',
      items: [
        { id: 'business' as AppModule, label: t.nav.business, icon: <Building2 /> },
      ],
    },
    {
      key: 'account',
      title: t.nav.account,
      items: [
        { id: 'profile' as AppModule, label: 'Profile', icon: <UserCircle /> },
        { id: 'activity' as AppModule, label: t.nav.activity, icon: <Clock /> },
        { id: 'settings' as AppModule, label: t.nav.settings, icon: <Settings /> },
      ],
    },
  ];

  // Helper to show a "Business tools" badge on business module
  const isBusinessActive = ['pay', 'shield', 'connectors'].includes(activeModule);

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`sidebar-backdrop ${isMobileOpen ? 'active' : ''}`}
        onClick={closeMobile}
        aria-hidden="true"
      />

      <nav
        className={`sidebar-fixed ${collapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}
        aria-label="Main navigation"
      >
        {/* Header */}
        <div className="sidebar-fixed-header">
          {!collapsed && <Logo />}
          <button
            className="btn-icon sidebar-collapse-btn desktop-only"
            onClick={toggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand' : 'Collapse'}
          >
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </button>
          <button
            className="btn-icon sidebar-close-btn mobile-only"
            onClick={closeMobile}
            aria-label="Close sidebar"
            title="Close"
          >
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>

        {/* Navigation */}
        <div className="sidebar-nav">
          {navSections.map((section) => (
            <div key={section.key} className="nav-section">
              {!collapsed && <div className="nav-section-label">{section.title}</div>}
              {section.items.map((item) => {
                const isActive =
                  activeModule === item.id ||
                  (item.id === 'business' && isBusinessActive);
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    title={collapsed ? item.label : undefined}
                    id={`sidebar-nav-${item.id}`}
                  >
                    {item.icon}
                    {!collapsed && (
                      <span style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>{item.label}</span>
                        {'badge' in item && typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="chat-unread-badge">{item.badge}</span>
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {/* Business sub-tools — only visible when business tab active */}
          {!collapsed && (activeModule === 'business' || isBusinessActive) && (
            <div className="nav-section nav-section-indented">
              <div className="nav-section-label" style={{ fontSize: '0.6875rem' }}>Business Tools</div>
              {[
                { id: 'pay' as AppModule, label: 'Pay', icon: <Briefcase style={{ width: 15, height: 15 }} /> },
                { id: 'shield' as AppModule, label: 'Shield', icon: <Briefcase style={{ width: 15, height: 15 }} /> },
                { id: 'connectors' as AppModule, label: 'Connectors', icon: <Briefcase style={{ width: 15, height: 15 }} /> },
              ].map((item) => (
                <button
                  key={item.id}
                  className={`nav-item nav-item-sub ${activeModule === item.id ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                  id={`sidebar-nav-${item.id}`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {/* Language Switcher Section (Mobile only - on desktop it is in the TopBar) */}
          <div className="nav-section sidebar-lang-section mobile-only">
            <div className="nav-section-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Globe style={{ width: 13, height: 13, color: 'var(--pf-blue)' }} />
              <span>{t.topbar.selectLanguage}</span>
            </div>
            <div className="sidebar-lang-options">
              {languages.map((lang) => {
                const isSelected = lang.code === language;
                return (
                  <button
                    key={lang.code}
                    className={`sidebar-lang-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setLanguage(lang.code as AnalysisLanguage);
                      dispatch({
                        type: 'UPDATE_SETTINGS',
                        settings: { language: lang.code as AnalysisLanguage },
                      });
                      if (isMobileOpen) {
                        closeMobile();
                      }
                    }}
                    type="button"
                  >
                    <span className="sidebar-lang-flag">{lang.flag}</span>
                    <div className="sidebar-lang-info">
                      <span className="sidebar-lang-title">{lang.nativeName}</span>
                      {lang.code !== 'en' && (
                        <span className="sidebar-lang-sub">({lang.name})</span>
                      )}
                    </div>
                    {isSelected && (
                      <Check style={{ width: 15, height: 15, color: 'var(--pf-blue)', marginLeft: 'auto' }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="avatar" style={{ flexShrink: 0 }}>MK</div>
          {!collapsed && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Mukayi Zhou
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--pf-text-secondary)' }}>
                {t.nav.demoAccount}
              </div>
            </div>
          )}
          <button className="btn-icon" title={`${t.nav.signOut} (demo)`} aria-label={t.nav.signOut}>
            <LogOut style={{ width: 16, height: 16 }} />
          </button>
        </div>
      </nav>
    </>
  );
}
