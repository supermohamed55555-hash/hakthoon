import React, { useState } from 'react';
import {
  Layers,
  Upload,
  Globe,
  Bell,
  Menu,
  X,
  LogOut,
  LogIn,
  ChevronDown,
  ShieldCheck,
  User,
  Factory,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppView } from '../../types';

export const Navbar: React.FC = () => {
  const {
    language,
    toggleLanguage,
    currentUser,
    isAuthenticated,
    activeView,
    navigateTo,
    openAuth,
    logout,
    setIsUploadOpen,
    notifications,
    t,
  } = useApp();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToLandingSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (activeView !== 'landing') {
      navigateTo('landing');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const publicLinks = [
    { labelEn: 'Home', labelAr: 'الرئيسية', action: () => navigateTo('landing') },
    { labelEn: 'How It Works', labelAr: 'كيف نعمل', action: () => scrollToLandingSection('how-it-works') },
    { labelEn: 'Categories', labelAr: 'التصنيفات', action: () => scrollToLandingSection('categories') },
    { labelEn: 'Manufacturers', labelAr: 'المصانع', action: () => navigateTo('marketplace') },
    { labelEn: 'About', labelAr: 'عن المنصة', action: () => scrollToLandingSection('about-masna3ak') },
  ];

  const workspaceLinks: { id: AppView; labelEn: string; labelAr: string }[] = [
    { id: 'dashboard', labelEn: 'Dashboard', labelAr: 'لوحة التحكم' },
    { id: 'analysis', labelEn: 'AI Analysis', labelAr: 'فحص التصميم' },
    { id: 'marketplace', labelEn: 'Manufacturers', labelAr: 'المصانع' },
    { id: 'quotations', labelEn: 'Quotations', labelAr: 'عروض الأسعار' },
    { id: 'orders', labelEn: 'Orders', labelAr: 'الطلبات' },
  ];

  if (currentUser?.role === 'admin') {
    workspaceLinks.push({ id: 'admin', labelEn: 'Admin', labelAr: 'الإدارة' });
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          onClick={() => navigateTo('landing')}
          className="flex items-center gap-3 text-left rtl:text-right group focus:outline-none shrink-0"
        >
          <div className="w-10 h-10 rounded-xl bg-burgundy flex items-center justify-center text-white group-hover:bg-burgundy-hover transition-colors duration-150">
            <Layers className="w-5 h-5 text-sand" />
          </div>
          <div>
            <div className="font-heading font-extrabold text-lg text-charcoal tracking-tight flex items-center gap-1.5">
              <span>Masna3ak</span>
              <span className="text-xs font-arabic font-bold text-burgundy px-1.5 py-0.5 rounded-md bg-burgundy-container">
                مصنعك
              </span>
            </div>
            <p className="text-[10px] text-charcoal-muted font-medium tracking-wider uppercase">
              {t('From Design to Product', 'من التصميم إلى المنتج')}
            </p>
          </div>
        </button>

        {/* Center Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {!isAuthenticated
            ? publicLinks.map((link) => (
                <button
                  key={link.labelEn}
                  onClick={link.action}
                  className="px-3.5 py-2 rounded-xl text-xs font-heading font-semibold text-charcoal-muted hover:text-charcoal hover:bg-canvas transition-colors duration-150"
                >
                  {language === 'ar' ? link.labelAr : link.labelEn}
                </button>
              ))
            : workspaceLinks.map((link) => {
                const isActive = activeView === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => navigateTo(link.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-heading font-semibold transition-colors duration-150 ${
                      isActive
                        ? 'bg-burgundy-container text-burgundy font-bold'
                        : 'text-charcoal-muted hover:text-charcoal hover:bg-canvas'
                    }`}
                  >
                    {language === 'ar' ? link.labelAr : link.labelEn}
                  </button>
                );
              })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-outline-variant bg-canvas hover:border-outline text-xs font-heading font-semibold text-charcoal transition-colors duration-150"
            title="Switch Language / تغيير اللغة"
          >
            <Globe className="w-3.5 h-3.5 text-burgundy" />
            <span>{language === 'en' ? 'عربي' : 'EN'}</span>
          </button>

          {!isAuthenticated ? (
            <>
              <button
                onClick={() => openAuth('login')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-outline-variant bg-white hover:bg-canvas text-xs font-heading font-semibold text-charcoal transition-colors duration-150"
              >
                <LogIn className="w-3.5 h-3.5 text-burgundy" />
                <span>{t('Login', 'دخول')}</span>
              </button>

              <button
                onClick={() => openAuth('signup')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white text-xs font-heading font-bold transition-colors duration-150"
              >
                <Sparkles className="w-3.5 h-3.5 text-sand" />
                <span>{t('Get Started', 'ابدأ الآن')}</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsUploadOpen(true)}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white font-heading font-bold text-xs transition-colors duration-150"
              >
                <Upload className="w-3.5 h-3.5 text-sand" />
                <span>{t('Upload Design', 'رفع تصميم')}</span>
              </button>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className="relative p-2 rounded-xl border border-outline-variant bg-canvas hover:bg-white text-charcoal transition-colors duration-150"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4 text-charcoal-muted" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-burgundy ring-2 ring-white" />
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-80 rounded-2xl bg-white border border-outline-variant shadow-elevated p-3 z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-outline-variant">
                      <span className="text-xs font-heading font-bold text-charcoal">
                        {t('Notifications', 'الإشعارات')}
                      </span>
                      <span className="text-[11px] font-mono text-charcoal-muted">{notifications.length}</span>
                    </div>
                    <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className="p-2.5 rounded-xl bg-canvas text-xs border border-outline-variant">
                          <div className="font-semibold text-charcoal flex items-center justify-between gap-2">
                            <span className="truncate">{n.title}</span>
                            <span className="text-[10px] text-charcoal-muted font-mono shrink-0">{n.time}</span>
                          </div>
                          <p className="text-charcoal-muted text-[11px] mt-1 leading-snug">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Authenticated User Profile Menu */}
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-outline-variant bg-canvas hover:bg-white transition-colors duration-150 text-xs"
                >
                  <span className="w-6 h-6 rounded-lg bg-burgundy text-white flex items-center justify-center font-heading font-bold text-[11px]">
                    {currentUser?.fullName?.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="hidden md:block text-left rtl:text-right">
                    <div className="font-heading font-bold text-charcoal leading-tight max-w-[110px] truncate">
                      {currentUser?.fullName}
                    </div>
                    <div className="text-[10px] text-burgundy font-semibold uppercase leading-tight">
                      {currentUser?.role}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-charcoal-muted" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-60 rounded-2xl bg-white border border-outline-variant shadow-elevated p-2 z-50">
                    <div className="px-3 py-2 border-b border-outline-variant mb-1">
                      <div className="text-xs font-heading font-bold text-charcoal">{currentUser?.fullName}</div>
                      <div className="text-[11px] font-mono text-charcoal-muted truncate">{currentUser?.email}</div>
                      <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-burgundy-container text-burgundy text-[10px] font-bold uppercase">
                        {currentUser?.role === 'admin' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : currentUser?.role === 'manufacturer' ? (
                          <Factory className="w-3 h-3" />
                        ) : (
                          <User className="w-3 h-3" />
                        )}
                        {currentUser?.role}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        navigateTo(currentUser?.role === 'admin' ? 'admin' : 'dashboard');
                      }}
                      className="w-full text-left rtl:text-right px-3 py-2 rounded-xl text-xs font-semibold text-charcoal hover:bg-canvas"
                    >
                      {t('Go to Dashboard', 'الانتقال إلى لوحة التحكم')}
                    </button>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        navigateTo('analysis');
                      }}
                      className="w-full text-left rtl:text-right px-3 py-2 rounded-xl text-xs font-semibold text-charcoal hover:bg-canvas"
                    >
                      {t('3D Analysis Studio', 'استوديو الفحص ثلاثي الأبعاد')}
                    </button>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-left rtl:text-right px-3 py-2 rounded-xl text-xs font-semibold text-mfg-error hover:bg-mfg-error-bg flex items-center gap-2 mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t('Sign Out', 'تسجيل الخروج')}</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-outline-variant bg-canvas text-charcoal"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-outline-variant bg-white p-4 space-y-2">
          {!isAuthenticated ? (
            <>
              {publicLinks.map((link) => (
                <button
                  key={link.labelEn}
                  onClick={link.action}
                  className="w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-heading font-semibold text-charcoal hover:bg-canvas"
                >
                  {language === 'ar' ? link.labelAr : link.labelEn}
                </button>
              ))}
              <div className="pt-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuth('login');
                  }}
                  className="py-2.5 rounded-xl border border-outline-variant text-xs font-bold text-charcoal"
                >
                  {t('Login', 'دخول')}
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuth('signup');
                  }}
                  className="py-2.5 rounded-xl bg-burgundy text-white text-xs font-bold"
                >
                  {t('Get Started', 'ابدأ الآن')}
                </button>
              </div>
            </>
          ) : (
            <>
              {workspaceLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => {
                    navigateTo(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-heading font-semibold ${
                    activeView === link.id ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-canvas'
                  }`}
                >
                  {language === 'ar' ? link.labelAr : link.labelEn}
                </button>
              ))}
              <button
                onClick={() => {
                  setIsUploadOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full mt-2 py-3 bg-burgundy text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>{t('Upload Design', 'رفع تصميم')}</span>
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
};
