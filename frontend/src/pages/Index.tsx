import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import OmniflowBadge from '@/components/custom/OmniflowBadge';
import StallList from '@/components/custom/StallList';
import StallDetail from '@/components/custom/StallDetail';
import PreferenceSettings from '@/components/custom/PreferenceSettings';
import MapNavigation from '@/components/custom/MapNavigation';
import MyReviews from '@/components/custom/MyReviews';
import OwnerDashboard from '@/components/custom/OwnerDashboard';
import AdminPhotoManagement from '@/components/custom/AdminPhotoManagement';
import Favorites from '@/components/custom/Favorites';
import { useAuth } from '@/contexts/AuthContext';
import type { Stall, UserPreference, AppView } from '@/types';
import * as api from '@/lib/api';

const NAV_ITEMS: { view: AppView; label: string; icon: string; adminOnly?: boolean }[] = [
  { view: 'home', label: '首页', icon: '🏠' },
  { view: 'map', label: '地图导航', icon: '🗺️' },
  { view: 'favorites', label: '我的收藏', icon: '❤️' },
  { view: 'reviews', label: '我的评价', icon: '📝' },
  { view: 'preferences', label: '偏好设置', icon: '⚙️' },
  { view: 'owner', label: '经营者', icon: '🏪' },
  { view: 'admin-photos', label: '照片管理', icon: '📸', adminOnly: true },
];

export default function Index() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedStall, setSelectedStall] = useState<Stall | null>(null);
  const [preferences, setPreferences] = useState<UserPreference | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      api.getUserPreferences().then(r => {
        if (r.success && r.data) setPreferences(r.data);
      });
    }
  }, [isAuthenticated]);

  const isAdmin = user?.role === 'admin';
  const visibleNavItems = NAV_ITEMS.filter(item => !item.adminOnly || isAdmin);

  const handleSelectStall = (stall: Stall) => {
    setSelectedStall(stall);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToStall = (stallId: string) => {
    api.getStallById(stallId).then(r => {
      if (r.success) handleSelectStall(r.data);
    });
  };

  const handleNavClick = (view: AppView) => {
    setCurrentView(view);
    setSelectedStall(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const prefsForList = preferences ? {
    spiceLevel: preferences.spiceLevel || undefined,
    budgetMax: preferences.budgetMax || undefined,
    preferredCuisines: preferences.preferredCuisines || undefined,
  } : null;

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 bg-card/90 backdrop-blur-md border-b border-border shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="font-bold text-xl text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>食堂通</span>
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1 bg-background rounded-full px-1 py-1">
              {visibleNavItems.map(item => (
                <button
                  key={item.view}
                  onClick={() => handleNavClick(item.view)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    currentView === item.view || (currentView === 'detail' && item.view === 'home')
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  {isAdmin && (
                    <button
                      onClick={() => navigate('/admin')}
                      className="hidden md:block bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-primary/20 transition-colors"
                    >
                      管理后台
                    </button>
                  )}
                  <button
                    onClick={() => navigate('/profile')}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center text-white text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity"
                    title={user?.name || '用户'}
                  >
                    {(user?.name || '用')[0]}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="hidden md:block text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    退出
                  </button>
                </>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="hidden md:block bg-primary text-primary-foreground text-sm font-semibold px-4 py-2 rounded-full hover:opacity-90 transition-all"
                >
                  登录
                </button>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl hover:bg-background transition-colors"
              >
                <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileMenuOpen
                    ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  }
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card">
            <div className="px-4 py-3 space-y-1">
              {visibleNavItems.map(item => (
                <button
                  key={item.view}
                  onClick={() => handleNavClick(item.view)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    currentView === item.view
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-background'
                  }`}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </button>
              ))}
              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => { navigate('/profile'); setMobileMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-background transition-all"
                  >
                    <span>👤</span>
                    个人主页
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => { navigate('/admin'); setMobileMenuOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium bg-primary/10 text-primary"
                    >
                      <span>🛠️</span>
                      管理后台
                    </button>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:bg-background transition-all"
                  >
                    <span>🚪</span>
                    退出登录
                  </button>
                </>
              ) : (
                <button
                  onClick={() => { navigate('/login'); setMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium bg-primary text-primary-foreground"
                >
                  <span>👤</span>
                  登录 / 注册
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main>
        {currentView === 'home' && (
          <StallList
            onSelectStall={handleSelectStall}
            preferences={prefsForList}
            onEditPreferences={() => handleNavClick('preferences')}
          />
        )}

        {currentView === 'detail' && selectedStall && (
          <StallDetail
            stall={selectedStall}
            onBack={() => handleNavClick('home')}
            onNavigate={() => handleNavClick('map')}
          />
        )}

        {currentView === 'map' && (
          <MapNavigation
            selectedStall={selectedStall}
            onSelectStall={(stallId) => {
              handleNavigateToStall(stallId);
            }}
          />
        )}

        {currentView === 'reviews' && (
          <MyReviews
            onViewStall={(stallId) => handleNavigateToStall(stallId)}
          />
        )}

        {currentView === 'preferences' && (
          <PreferenceSettings
            onSaved={(prefs) => {
              setPreferences(prefs);
              setCurrentView('home');
            }}
          />
        )}

        {currentView === 'owner' && (
          <OwnerDashboard
            onViewStall={(stall) => handleSelectStall(stall)}
          />
        )}

        {currentView === 'admin-photos' && (
          <AdminPhotoManagement />
        )}

        {currentView === 'favorites' && (
          <Favorites onSelectStall={handleSelectStall} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-white mt-10">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <span className="font-bold text-xl" style={{ fontFamily: 'Poppins, sans-serif' }}>食堂通</span>
              </div>
              <p className="text-white/60 text-sm leading-relaxed">让每一次校园用餐都成为愉快的体验。基于位置的智能推荐，帮你快速找到最适合的档口。</p>
            </div>
            <div>
              <h5 className="font-semibold text-sm mb-3">功能导航</h5>
              <ul className="space-y-2 text-sm text-white/60">
                {visibleNavItems.map(item => (
                  <li key={item.view}>
                    <button onClick={() => handleNavClick(item.view)} className="hover:text-white transition-colors">{item.label}</button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-sm mb-3">档口管理</h5>
              <ul className="space-y-2 text-sm text-white/60">
                <li><button onClick={() => handleNavClick('owner')} className="hover:text-white transition-colors">经营者后台</button></li>
                <li><button onClick={() => handleNavClick('owner')} className="hover:text-white transition-colors">照片管理</button></li>
                <li><button onClick={() => handleNavClick('owner')} className="hover:text-white transition-colors">评价回复</button></li>
                <li><button onClick={() => handleNavClick('owner')} className="hover:text-white transition-colors">数据分析</button></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-white/40 text-xs">© 2026 食堂通 · 让校园用餐更简单</p>
            <p className="text-white/40 text-xs">日活用户 3,000+ · 覆盖档口 90%+</p>
          </div>
        </div>
      </footer>

      <OmniflowBadge />
      <Toaster />
    </div>
  );
}
