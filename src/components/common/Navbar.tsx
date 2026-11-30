import React, { useState } from 'react';
import { 
  Layers, 
  Upload, 
  Store, 
  FileText, 
  Clock, 
  ShieldCheck, 
  Globe, 
  User, 
  ChevronDown, 
  Bell, 
  Menu, 
  X,
  Sparkles,
  Cpu,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const Navbar: React.FC = () => {
  const { 
    language, 
    toggleLanguage, 
    userRole, 
    setUserRole, 
    activeView, 
    setActiveView, 
    setIsUploadOpen,
    notifications,
    t 
  } = useApp();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'landing', labelEn: 'Home', labelAr: 'الرئيسية' },
    { id: 'analysis', labelEn: 'AI Analysis & 3D', labelAr: 'الفحص الذكي و 3D' },
    { id: 'marketplace', labelEn: 'Find Manufacturers', labelAr: 'سوق المصانع' },
    { id: 'quotations', labelEn: 'Quotations', labelAr: 'عروض الأسعار' },
    { id: 'orders', labelEn: 'Track Orders', labelAr: 'متابعة الطلبات' },
    { id: 'dashboard', labelEn: 'Dashboard', labelAr: 'لوحة التحكم' }
  ];

  const handleSelectRole = (role: UserRole) => {
    setUserRole(role);
    setIsRoleDropdownOpen(false);
    if (role === 'manufacturer') {
      setActiveView('dashboard');
    } else if (role === 'admin') {
      setActiveView('admin');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-outline-variant shadow-subtle transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <button 
            onClick={() => setActiveView('landing')}
            className="flex items-center gap-3 text-left rtl:text-right group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-burgundy flex items-center justify-center text-white shadow-sm group-hover:bg-burgundy-hover transition-colors">
              <Layers className="w-5 h-5 text-sand" />
            </div>
            <div>
              <div className="font-heading font-extrabold text-lg text-charcoal tracking-tight flex items-center gap-1.5">
                <span>Masna3ak</span>
                <span className="text-burgundy">.</span>
                <span className="text-xs font-arabic font-bold text-charcoal-muted px-1.5 py-0.5 rounded bg-sand/30">مصنعك</span>
              </div>
              <p className="text-[10px] text-charcoal-muted font-medium tracking-wide uppercase">
                {t('From Design to Product', 'من التصميم إلى المنتج الحقيقي')}
              </p>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = activeView === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveView(link.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-burgundy-container text-burgundy font-bold shadow-xs'
                      : 'text-charcoal-muted hover:text-charcoal hover:bg-canvas-muted'
                  }`}
                >
                  {language === 'ar' ? link.labelAr : link.labelEn}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2.5">
          {/* Quick Upload Action CTA */}
          <button
            onClick={() => setIsUploadOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-burgundy text-white hover:bg-burgundy-hover font-semibold text-xs transition-all shadow-subtle hover:shadow-elevated transform active:scale-95"
          >
            <Upload className="w-3.5 h-3.5 text-sand" />
            <span>{t('Upload Design', 'ارفع تصميمك')}</span>
          </button>

          {/* Bilingual Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-outline-variant bg-canvas hover:bg-white text-xs font-medium text-charcoal transition-all"
            title="Switch Language / تغيير اللغة"
          >
            <Globe className="w-3.5 h-3.5 text-burgundy" />
            <span className="font-bold">{language === 'en' ? 'عربي' : 'EN'}</span>
          </button>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative p-2 rounded-xl border border-outline-variant bg-canvas hover:bg-white text-charcoal transition-all"
              title="Notifications"
            >
              <Bell className="w-4 h-4 text-charcoal-muted" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-burgundy ring-2 ring-white animate-pulse" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-80 rounded-2xl bg-white border border-outline-variant shadow-elevated p-3 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between pb-2 border-b border-outline-variant">
                  <span className="text-xs font-bold text-charcoal">{t('Live Activity', 'الإشعارات المباشرة')}</span>
                  <span className="text-[10px] text-charcoal-muted">{notifications.length} recent</span>
                </div>
                <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-xl bg-canvas text-xs border border-outline-variant/60">
                      <div className="font-semibold text-charcoal flex items-center justify-between">
                        <span>{n.title}</span>
                        <span className="text-[10px] text-charcoal-muted font-mono">{n.time}</span>
                      </div>
                      <p className="text-charcoal-muted text-[11px] mt-1 leading-snug">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Role Switcher Pill (Customer / Manufacturer / Admin) */}
          <div className="relative">
            <button
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-outline-variant bg-canvas hover:bg-white transition-all text-xs"
            >
              <div className={`w-2 h-2 rounded-full ${
                userRole === 'admin' ? 'bg-purple-600' : userRole === 'manufacturer' ? 'bg-amber-600' : 'bg-emerald-600'
              }`} />
              <span className="font-semibold text-charcoal capitalize">
                {userRole === 'customer' 
                  ? t('Customer Mode', 'حساب عميل')
                  : userRole === 'manufacturer'
                  ? t('Manufacturer Portal', 'بوابة المُصنّع')
                  : t('Admin Panel', 'لوحة الإدارة')}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-charcoal-muted" />
            </button>

            {isRoleDropdownOpen && (
              <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-64 rounded-2xl bg-white border border-outline-variant shadow-elevated p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="text-[10px] font-bold text-charcoal-muted uppercase px-2 py-1">
                  {t('Switch Role for Hackathon Demo', 'تبديل الصلاحية لتجربة التحكيم')}
                </div>

                <button
                  onClick={() => handleSelectRole('customer')}
                  className={`w-full text-left rtl:text-right px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                    userRole === 'customer' ? 'bg-burgundy-container text-burgundy font-bold' : 'hover:bg-canvas text-charcoal'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div>{t('Customer / Maker', 'العميل / المصمم')}</div>
                      <div className="text-[10px] text-charcoal-muted">{t('Upload & Request Quotes', 'رفع التصاميم وطلب عروض الأسعار')}</div>
                    </div>
                  </div>
                  {userRole === 'customer' && <CheckCircle2 className="w-4 h-4 text-burgundy" />}
                </button>

                <button
                  onClick={() => handleSelectRole('manufacturer')}
                  className={`w-full text-left rtl:text-right px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                    userRole === 'manufacturer' ? 'bg-burgundy-container text-burgundy font-bold' : 'hover:bg-canvas text-charcoal'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-amber-600" />
                    <div>
                      <div>{t('Egyptian Manufacturer', 'المصنع / الورشة')}</div>
                      <div className="text-[10px] text-charcoal-muted">{t('Review CAD & Submit Quotes', 'مراجعة التصاميم وتقديم عروض الأسعار')}</div>
                    </div>
                  </div>
                  {userRole === 'manufacturer' && <CheckCircle2 className="w-4 h-4 text-burgundy" />}
                </button>

                <button
                  onClick={() => handleSelectRole('admin')}
                  className={`w-full text-left rtl:text-right px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                    userRole === 'admin' ? 'bg-burgundy-container text-burgundy font-bold' : 'hover:bg-canvas text-charcoal'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-purple-600" />
                    <div>
                      <div>{t('Platform Administrator', 'مسؤول المنصة')}</div>
                      <div className="text-[10px] text-charcoal-muted">{t('Approve Workshops & View Stats', 'اعتماد الورش وإحصائيات المنصة')}</div>
                    </div>
                  </div>
                  {userRole === 'admin' && <CheckCircle2 className="w-4 h-4 text-burgundy" />}
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-outline-variant bg-canvas text-charcoal"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-outline-variant bg-white p-4 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                setActiveView(link.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-semibold ${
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
            <span>{t('Upload Design', 'ارفع تصميمك الآن')}</span>
          </button>
        </div>
      )}
    </header>
  );
};
