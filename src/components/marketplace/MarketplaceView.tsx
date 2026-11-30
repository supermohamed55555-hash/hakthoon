import React, { useState } from 'react';
import { 
  Store, 
  MapPin, 
  Star, 
  CheckCircle2, 
  Cpu, 
  Box, 
  Shirt, 
  Search, 
  Filter, 
  ArrowRight, 
  Clock, 
  Phone, 
  Send, 
  Sparkles, 
  SlidersHorizontal,
  X,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EgyptianManufacturer, ManufacturingCategory } from '../../types';

export const MarketplaceView: React.FC = () => {
  const { 
    manufacturers, 
    selectedCategoryFilter, 
    setSelectedCategoryFilter, 
    activeProject, 
    requestQuote, 
    t, 
    language 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGovernorate, setSelectedGovernorate] = useState<string>('all');
  const [selectedManufacturer, setSelectedManufacturer] = useState<EgyptianManufacturer | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Filter logic
  const filteredManufacturers = manufacturers.filter((mfg) => {
    const matchesCategory =
      selectedCategoryFilter === 'all' || mfg.categories.includes(selectedCategoryFilter as ManufacturingCategory);

    const matchesGov =
      selectedGovernorate === 'all' || mfg.governorate.toLowerCase() === selectedGovernorate.toLowerCase();

    const matchesSearch =
      mfg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mfg.nameAr.includes(searchQuery) ||
      mfg.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mfg.supportedMaterials.some(m => m.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesGov && matchesSearch;
  });

  const handleOpenDetails = (mfg: EgyptianManufacturer) => {
    setSelectedManufacturer(mfg);
    setIsDetailModalOpen(true);
  };

  const handleSendRFQ = (mfgId: string) => {
    requestQuote(activeProject.id, mfgId);
    setIsDetailModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Marketplace Header */}
      <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-burgundy-container text-burgundy text-[11px] font-bold">
              {t('Verified Egyptian Workshops', 'شبكة الورش والمصانع المعتمدة في مصر')}
            </span>
          </div>
          <h1 className="text-xl font-heading font-extrabold text-charcoal mt-1">
            {t('Egyptian Manufacturer Marketplace', 'سوق المصانع والورش المصرية')}
          </h1>
          <p className="text-xs text-charcoal-muted mt-0.5">
            {t('Connect with verified CNC machine shops, 3D printing farms, and apparel printers across Egypt', 'تواصل مع ورش العاشر من رمضان، 6 أكتوبر، برج العرب، والمحلة الكبرى')}
          </p>
        </div>

        {/* Active Project Matching Notice */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-canvas border border-outline-variant">
          <div className="w-8 h-8 rounded-xl bg-burgundy text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-sand" />
          </div>
          <div className="text-xs">
            <span className="text-charcoal-muted block">{t('Matching for Project:', 'مطابقة مع مشروعك:')}</span>
            <span className="font-bold text-charcoal">{activeProject.name}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls Bar */}
      <div className="p-4 rounded-2xl bg-white border border-outline-variant shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3 rtl:right-3 rtl:left-auto top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Search by workshop name, city, or material...', 'ابحث باسم الورشة، المدينة، أو نوع الخامة...')}
            className="w-full pl-9 pr-4 rtl:pr-9 rtl:pl-4 py-2 rounded-xl bg-canvas border border-outline-variant text-xs text-charcoal focus:outline-none focus:border-burgundy"
          />
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setSelectedCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedCategoryFilter === 'all'
                ? 'bg-burgundy text-white shadow-xs'
                : 'bg-canvas text-charcoal hover:bg-canvas-muted'
            }`}
          >
            {t('All Services', 'كل الخدمات')}
          </button>
          <button
            onClick={() => setSelectedCategoryFilter('3d-printing')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              selectedCategoryFilter === '3d-printing'
                ? 'bg-burgundy text-white shadow-xs'
                : 'bg-canvas text-charcoal hover:bg-canvas-muted'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>{t('3D Printing', 'طباعة 3D')}</span>
          </button>
          <button
            onClick={() => setSelectedCategoryFilter('cnc-machining')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              selectedCategoryFilter === 'cnc-machining'
                ? 'bg-burgundy text-white shadow-xs'
                : 'bg-canvas text-charcoal hover:bg-canvas-muted'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{t('CNC Machining', 'تفريز CNC')}</span>
          </button>
          <button
            onClick={() => setSelectedCategoryFilter('tshirt-printing')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              selectedCategoryFilter === 'tshirt-printing'
                ? 'bg-burgundy text-white shadow-xs'
                : 'bg-canvas text-charcoal hover:bg-canvas-muted'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>{t('T-Shirt Printing', 'طباعة تيشرت')}</span>
          </button>
        </div>

        {/* Egyptian Governorate Selector */}
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-burgundy" />
          <select
            value={selectedGovernorate}
            onChange={(e) => setSelectedGovernorate(e.target.value)}
            className="bg-canvas border border-outline-variant rounded-xl px-3 py-1.5 text-xs text-charcoal focus:outline-none focus:border-burgundy font-medium"
          >
            <option value="all">{t('All Governorates', 'كل المحافظات المصرية')}</option>
            <option value="Sharqia">{t('Sharqia (10th of Ramadan)', 'الشرقية (العاشر من رمضان)')}</option>
            <option value="Giza">{t('Giza (6th of October)', 'الجيزة (مدينة 6 أكتوبر)')}</option>
            <option value="Cairo">{t('Cairo (Helwan & Maadi)', 'القاهرة (حلوان والمعادي)')}</option>
            <option value="Alexandria">{t('Alexandria (Borg El-Arab)', 'الإسكندرية (برج العرب)')}</option>
            <option value="Qalyubia">{t('Qalyubia (Shoubra El-Kheima)', 'القليوبية (شبرا الخيمة)')}</option>
          </select>
        </div>
      </div>

      {/* Manufacturer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredManufacturers.map((mfg) => {
          // Dynamic match score calculation for active project
          const isCategoryMatch = mfg.categories.includes(activeProject.category);
          const matchScore = isCategoryMatch ? 95 : 68;

          return (
            <div
              key={mfg.id}
              className="group rounded-3xl bg-white border border-outline-variant hover:border-burgundy/60 shadow-subtle hover:shadow-elevated transition-all flex flex-col justify-between overflow-hidden"
            >
              <div>
                {/* Banner / Header */}
                <div className="relative h-36 w-full overflow-hidden bg-charcoal">
                  <img
                    src={mfg.bannerImage}
                    alt={mfg.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-bold text-burgundy flex items-center gap-1 shadow-xs">
                      <ShieldCheck className="w-3 h-3 text-burgundy" />
                      <span>{language === 'ar' ? mfg.badgeTitleAr : mfg.badgeTitle}</span>
                    </span>

                    {/* AI Match Badge */}
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold backdrop-blur-md shadow-xs ${
                      matchScore >= 90 ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
                    }`}>
                      {matchScore}% {t('Match', 'توافق')}
                    </span>
                  </div>

                  {/* Logo Icon and City Tag */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl p-1.5 rounded-xl bg-white/20 backdrop-blur-md">{mfg.logo}</span>
                      <span className="text-xs font-mono font-medium flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-sand" />
                        {language === 'ar' ? mfg.cityAr : mfg.city}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400 font-bold text-xs font-mono">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{mfg.rating}</span>
                      <span className="text-white/60 text-[10px]">({mfg.reviewCount})</span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-heading font-bold text-charcoal group-hover:text-burgundy transition-colors">
                      {language === 'ar' ? mfg.nameAr : mfg.name}
                    </h3>
                    <p className="text-xs text-charcoal-muted line-clamp-2 mt-1 leading-relaxed">
                      {language === 'ar' ? mfg.aboutAr : mfg.about}
                    </p>
                  </div>

                  {/* Machines / Specs Highlights */}
                  <div className="p-3 rounded-2xl bg-canvas border border-outline-variant/60 space-y-1.5">
                    <span className="text-[10px] font-bold text-charcoal-muted uppercase block">
                      {t('Key Machinery:', 'أبرز الماكينات:')}
                    </span>
                    <div className="text-xs font-mono font-semibold text-charcoal truncate">
                      {mfg.machines[0]?.name}
                    </div>
                    <div className="text-[11px] text-charcoal-muted">
                      {mfg.machines[0]?.specs}
                    </div>
                  </div>

                  {/* Material Pills */}
                  <div className="flex flex-wrap gap-1">
                    {mfg.supportedMaterials.slice(0, 3).map((mat, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-canvas-muted text-[10px] font-medium text-charcoal"
                      >
                        {mat}
                      </span>
                    ))}
                    {mfg.supportedMaterials.length > 3 && (
                      <span className="px-2 py-0.5 rounded-md bg-canvas-muted text-[10px] text-charcoal-muted">
                        +{mfg.supportedMaterials.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Actions & Price */}
              <div className="p-5 pt-0 border-t border-outline-variant/40 mt-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-charcoal-muted block">{t('Starting Price', 'يبدأ من')}</span>
                  <span className="text-xs font-mono font-bold text-charcoal">
                    {mfg.indicativeStartingPriceEgp} EGP <span className="font-normal text-[10px] text-charcoal-muted">/ unit</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenDetails(mfg)}
                    className="px-3 py-2 rounded-xl border border-outline-variant hover:bg-canvas text-xs font-semibold text-charcoal transition-all"
                  >
                    {t('Details', 'التفاصيل')}
                  </button>

                  <button
                    onClick={() => handleSendRFQ(mfg.id)}
                    className="px-3.5 py-2 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                  >
                    <Send className="w-3 h-3" />
                    <span>{t('Request Quote', 'طلب عرض')}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Manufacturer Details Modal */}
      {isDetailModalOpen && selectedManufacturer && (
        <div className="fixed inset-0 z-50 bg-charcoal/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-outline-variant shadow-elevated overflow-hidden animate-in zoom-in-95 duration-200 my-8">
            {/* Modal Header */}
            <div className="relative h-48 bg-charcoal">
              <img
                src={selectedManufacturer.bannerImage}
                alt={selectedManufacturer.name}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="absolute top-4 right-4 rtl:left-4 rtl:right-auto p-2 rounded-full bg-white/20 text-white hover:bg-white/40 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <span className="px-2.5 py-0.5 rounded-full bg-burgundy text-[10px] font-bold font-mono">
                  {selectedManufacturer.badgeTitle}
                </span>
                <h2 className="text-lg font-heading font-bold mt-1">
                  {language === 'ar' ? selectedManufacturer.nameAr : selectedManufacturer.name}
                </h2>
                <p className="text-xs text-white/80 flex items-center gap-2 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-sand" />
                  {language === 'ar' ? selectedManufacturer.cityAr : selectedManufacturer.city} (
                  {language === 'ar' ? selectedManufacturer.governorateAr : selectedManufacturer.governorate})
                </p>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-xs font-bold text-charcoal uppercase tracking-wider mb-1">
                  {t('About Workshop & Facility', 'عن المنشأة الصناعية')}
                </h4>
                <p className="text-xs text-charcoal-muted leading-relaxed">
                  {language === 'ar' ? selectedManufacturer.aboutAr : selectedManufacturer.about}
                </p>
              </div>

              {/* Machinery & Tolerances */}
              <div>
                <h4 className="text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
                  {t('Machine Fleet & Engineering Specs', 'أسطول الماكينات والمواصفات الفنية')}
                </h4>
                <div className="space-y-2">
                  {selectedManufacturer.machines.map((mach, i) => (
                    <div key={i} className="p-3 rounded-2xl bg-canvas border border-outline-variant flex items-start justify-between">
                      <div>
                        <div className="text-xs font-bold text-charcoal">{mach.name}</div>
                        <div className="text-[11px] text-charcoal-muted font-mono">{mach.specs}</div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Supported Materials */}
              <div>
                <h4 className="text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
                  {t('Stocked Raw Materials in Egypt', 'الخامات المتوفرة في المخزن')}
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedManufacturer.supportedMaterials.map((mat, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-canvas text-xs font-mono font-medium text-charcoal border border-outline-variant"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Quotation Action */}
              <div className="pt-4 border-t border-outline-variant flex items-center justify-between">
                <div>
                  <span className="text-xs text-charcoal-muted block">{t('Estimated Turnaround', 'مدة التنفيذ المتوقعة')}</span>
                  <span className="text-xs font-mono font-bold text-charcoal">
                    {selectedManufacturer.leadTimeDays} {t('Business Days', 'أيام عمل')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsDetailModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold text-charcoal hover:bg-canvas"
                  >
                    {t('Close', 'إغلاق')}
                  </button>

                  <button
                    onClick={() => handleSendRFQ(selectedManufacturer.id)}
                    className="px-5 py-2.5 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white text-xs font-bold shadow-elevated flex items-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t('Dispatch Quotation Request', 'إرسال طلب عرض سعر رسمي')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
