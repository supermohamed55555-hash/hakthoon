import React, { useState } from 'react';
import { 
  ArrowRight, 
  Upload, 
  Sparkles, 
  ShieldCheck, 
  Cpu, 
  Box, 
  Shirt, 
  Coins, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Star, 
  Layers, 
  Zap, 
  Factory,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Model3DViewer } from '../3d/Model3DViewer';
import { EGYPTIAN_MANUFACTURERS } from '../../data/mockData';

export const LandingPage: React.FC = () => {
  const { 
    setIsUploadOpen, 
    setActiveView, 
    setSelectedCategoryFilter, 
    t, 
    language 
  } = useApp();

  const [heroCategory, setHeroCategory] = useState<'3d-printing' | 'cnc-machining' | 'tshirt-printing'>('3d-printing');

  const steps = [
    {
      num: '01',
      titleEn: 'Upload Your Design',
      titleAr: 'ارفع ملف التصميم',
      descEn: 'Drop your STL, OBJ, STEP, or PNG graphic file. Instant file validation and dimension parsing.',
      descAr: 'ارفع ملفات STL أو STEP الهندسية أو تصاميم التيشرتات مع فحص فوري للمقاييس.'
    },
    {
      num: '02',
      titleEn: 'AI Inspects Manufacturability',
      titleAr: 'فحص هندسي بالذكاء الاصطناعي',
      descEn: 'Automated DFM analysis checks watertightness, thin walls, overhangs, and tooling accessibility.',
      descAr: 'تحليل DFM آلي يكتشف الجدران النحيفة، الزوايا الحادة، ومسارات رأس الماكينة.'
    },
    {
      num: '03',
      titleEn: 'Instant Transparent EGP Cost',
      titleAr: 'تسعير شفاف بالجنيه المصري',
      descEn: 'Clear breakdown of raw material stock, machine cycle time, setup fees, and volume curves.',
      descAr: 'حساب دقيق لتكلفة الخامة، ساعات تشغيل الماكينة، والتجهيز بالجنيه المصري.'
    },
    {
      num: '04',
      titleEn: 'Compare Egyptian Workshops',
      titleAr: 'مقارنة ورش ومصانع مصر',
      descEn: 'Match with certified shops in 10th of Ramadan, 6th of October, and Borg El Arab.',
      descAr: 'المطابقة مع المصانع المعتمدة بالعاشر من رمضان، 6 أكتوبر، وبرج العرب بالإسكندرية.'
    },
    {
      num: '05',
      titleEn: 'Order & Track Production',
      titleAr: 'الطلب ومتابعة مراحل التنفيذ',
      descEn: 'Accept binding quotations, pay via Egyptian gateways, and track 8-stage manufacturing.',
      descAr: 'قبول عروض الأسعار والدفع الإلكتروني ومتابعة الإنتاج حتى التسليم بباب بيتك.'
    }
  ];

  return (
    <div className="space-y-24 py-8 animate-in fade-in duration-300">
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text / CTAs (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sand/30 border border-outline-variant text-charcoal text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-burgundy animate-pulse" />
              <span>{t('Egypt’s 1st AI Manufacturing Marketplace', 'أول منصة تصنيع حسب الطلب بالذكاء الاصطناعي في مصر')}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-5xl font-heading font-extrabold text-charcoal tracking-tight leading-[1.15]">
              {language === 'ar' ? (
                <>
                  تصميمك الرقمي. <span className="text-burgundy">ذكاؤنا الاصطناعي.</span> تصنيع حقيقي على أرض مصر.
                </>
              ) : (
                <>
                  Your Design. <span className="text-burgundy">Our AI.</span> Real Manufacturing.
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-charcoal-muted leading-relaxed max-w-2xl">
              {t(
                'Upload your 3D CAD or graphic design. Our AI analyzes manufacturability (DFM), calculates instant cost in Egyptian Pounds (EGP), and connects you with verified workshops across 10th of Ramadan, 6th of October, and Alexandria.',
                'ارفع ملفات التصميم الهندسي ليفحصها الذكاء الاصطناعي بدقة، ويكتشف عيوب التصنيع قبل الماكينة، مع حساب فوري للتكلفة بالجنيه وربطك بأفضل المصانع والورش في مصر.'
              )}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => setIsUploadOpen(true)}
                className="px-6 py-4 rounded-2xl bg-burgundy hover:bg-burgundy-hover text-white font-heading font-bold text-sm flex items-center gap-2.5 shadow-elevated transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Upload className="w-4 h-4 text-sand" />
                <span>{t('Start Manufacturing (Upload)', 'ابدأ التصنيع الآن (ارفع تصميمك)')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>

              <button
                onClick={() => {
                  setActiveView('marketplace');
                }}
                className="px-6 py-4 rounded-2xl bg-white border border-outline-variant hover:border-burgundy text-charcoal font-heading font-bold text-sm transition-all shadow-subtle hover:shadow-elevated"
              >
                <span>{t('Explore Egyptian Workshops', 'استعرض دليل الورش في مصر')}</span>
              </button>
            </div>

            {/* Key Trust Signals */}
            <div className="pt-6 border-t border-outline-variant grid grid-cols-3 gap-4">
              <div>
                <span className="font-heading font-extrabold text-xl text-charcoal block">48+</span>
                <span className="text-xs text-charcoal-muted">{t('Verified Egyptian Factories', 'مصنع وورشة معتمدة بمصر')}</span>
              </div>
              <div>
                <span className="font-heading font-extrabold text-xl text-charcoal block">100%</span>
                <span className="text-xs text-charcoal-muted">{t('Transparent EGP Pricing', 'تسعير شفاف بالجنيه المصري')}</span>
              </div>
              <div>
                <span className="font-heading font-extrabold text-xl text-charcoal block">99.4%</span>
                <span className="text-xs text-charcoal-muted">{t('AI DFM Accuracy', 'دقة كشف عيوب التصنيع')}</span>
              </div>
            </div>
          </div>

          {/* Right Hero: Live Interactive 3D CAD Showcase (5 Cols) */}
          <div className="lg:col-span-5 relative">
            <div className="rounded-3xl bg-white border border-outline-variant p-4 shadow-elevated">
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-charcoal font-heading">
                    {t('Live 3D CAD Inspection Preview', 'معاينة فحص النموذج ثلاثي الأبعاد')}
                  </span>
                </div>

                {/* Category mini-switchers */}
                <div className="flex gap-1">
                  <button
                    onClick={() => setHeroCategory('3d-printing')}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                      heroCategory === '3d-printing' ? 'bg-burgundy text-white' : 'bg-canvas text-charcoal'
                    }`}
                  >
                    3D Print
                  </button>
                  <button
                    onClick={() => setHeroCategory('cnc-machining')}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                      heroCategory === 'cnc-machining' ? 'bg-burgundy text-white' : 'bg-canvas text-charcoal'
                    }`}
                  >
                    CNC
                  </button>
                  <button
                    onClick={() => setHeroCategory('tshirt-printing')}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                      heroCategory === 'tshirt-printing' ? 'bg-burgundy text-white' : 'bg-canvas text-charcoal'
                    }`}
                  >
                    Tee
                  </button>
                </div>
              </div>

              {/* 3D Viewer Canvas */}
              <Model3DViewer
                category={heroCategory}
                height="360px"
              />

              <div className="mt-3 p-3 rounded-2xl bg-canvas border border-outline-variant flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-burgundy" />
                  <span className="font-semibold text-charcoal">
                    {t('AI detected zero non-manifold edges', 'تم فحص سلامة الشكل بالذكاء الاصطناعي')}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setActiveView('analysis');
                  }}
                  className="text-burgundy font-bold text-xs flex items-center gap-1 hover:underline"
                >
                  <span>{t('Full Report', 'التقرير الكامل')}</span>
                  <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Precision 5-Step Process ("How It Works") */}
      <section className="bg-canvas border-y border-outline-variant py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-burgundy uppercase tracking-wider">
              {t('From Design to Reality in 5 Steps', 'من التصميم إلى المنتج الحقيقي في 5 خطوات')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-charcoal">
              {t('How Masna3ak AI Transforms Manufacturing', 'كيف تجعل منصة مصنعك التصنيع سهلاً وسريعاً')}
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
              {t('A unified, transparent workflow connecting engineering CAD files directly with Egyptian workshop machines.', 'رحلة متكاملة تربط تصاميمك مباشرة بماكينات المصانع والورش في مصر')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {steps.map((st, i) => (
              <div
                key={i}
                className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle hover:border-burgundy/60 transition-all space-y-3 relative group"
              >
                <div className="font-mono text-2xl font-black text-burgundy/30 group-hover:text-burgundy transition-colors">
                  {st.num}
                </div>
                <h3 className="font-heading font-bold text-sm text-charcoal">
                  {language === 'ar' ? st.titleAr : st.titleEn}
                </h3>
                <p className="text-xs text-charcoal-muted leading-relaxed">
                  {language === 'ar' ? st.descAr : st.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Core Manufacturing Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold text-burgundy uppercase tracking-wider">
            {t('Supported Manufacturing Disciplines', 'تقنيات التصنيع المدعومة حالياً')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-charcoal">
            {t('Built for Precision & Scale', 'مصممة للنماذج السريعة والإنتاج التجاري')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 3D Printing */}
          <div className="p-8 rounded-3xl bg-white border border-outline-variant shadow-subtle hover:shadow-elevated transition-all flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-burgundy-container text-burgundy flex items-center justify-center">
                <Box className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-heading font-bold text-charcoal">
                {t('3D Printing & Additive Fab', 'الطباعة ثلاثية الأبعاد')}
              </h3>
              <p className="text-xs text-charcoal-muted leading-relaxed">
                {t(
                  'FDM, SLA, and SLS industrial printing in Carbon Fiber Nylon, Tough Resin, and PETG. Ideal for rapid functional prototypes, drone components, and custom jigs.',
                  'طباعة FDM و SLA و SLS صناعية بألياف الكربون والريزن عالي الصلابة. ممتازة للنماذج الهندسية وقطع الطائرات المسيرة والمبتكرين.'
                )}
              </p>

              <div className="space-y-1.5 text-xs text-charcoal font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('Formats: STL, OBJ, 3MF', 'الصيغ: STL, OBJ, 3MF')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('Resolution down to 25 microns', 'دقة تصل إلى 25 ميكرون')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('Starting from 85 EGP', 'تبدأ من 85 ج.م')}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedCategoryFilter('3d-printing');
                setActiveView('marketplace');
              }}
              className="w-full py-3 rounded-2xl bg-canvas hover:bg-burgundy hover:text-white text-xs font-bold text-charcoal transition-all flex items-center justify-center gap-2"
            >
              <span>{t('Explore 3D Workshops', 'استعرض ورش الطباعة')}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          </div>

          {/* CNC Machining */}
          <div className="p-8 rounded-3xl bg-white border border-outline-variant shadow-subtle hover:shadow-elevated transition-all flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-burgundy-container text-burgundy flex items-center justify-center">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-heading font-bold text-charcoal">
                {t('CNC Machining & Milling', 'التشغيل والتفريز الآلي CNC')}
              </h3>
              <p className="text-xs text-charcoal-muted leading-relaxed">
                {t(
                  '3-axis and 5-axis CNC milling and turning from solid billet Aluminum 6061, Stainless Steel 316L, and Brass. Tight tolerances up to ±0.005mm with CMM reports.',
                  'تفريز وخراطة CNC خماسية المحاور لسبائك الألومنيوم 6061 والصلب 316L والنحاس. دقة أبعاد فائقة حتى ±0.005 مم مع شهادات الفحص CMM.'
                )}
              </p>

              <div className="space-y-1.5 text-xs text-charcoal font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('Formats: STEP, STP, STL', 'الصيغ: STEP, STP, STL')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('Anodizing & Passivation finishing', 'معالجات سطحية وأنودة ملونة')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('Starting from 390 EGP', 'تبدأ من 390 ج.م')}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedCategoryFilter('cnc-machining');
                setActiveView('marketplace');
              }}
              className="w-full py-3 rounded-2xl bg-canvas hover:bg-burgundy hover:text-white text-xs font-bold text-charcoal transition-all flex items-center justify-center gap-2"
            >
              <span>{t('Explore CNC Facilities', 'استعرض مصانع الـ CNC')}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          </div>

          {/* T-Shirt Printing */}
          <div className="p-8 rounded-3xl bg-white border border-outline-variant shadow-subtle hover:shadow-elevated transition-all flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-burgundy-container text-burgundy flex items-center justify-center">
                <Shirt className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-heading font-bold text-charcoal">
                {t('Custom Apparel & T-Shirt Hub', 'طباعة وتفصيل التيشرتات')}
              </h3>
              <p className="text-xs text-charcoal-muted leading-relaxed">
                {t(
                  'High-resolution Direct-to-Garment (DTG), DTF, and automatic screen printing on authentic 100% Egyptian combed cotton 220-320 GSM.',
                  'طباعة رقمية مباشرة DTG و DTF وشاشة حريرية على أجود أنواع القطن المصري الأصيل طويل التيلة 220-320 جرام للشراكات والشركات والمناسبات.'
                )}
              </p>

              <div className="space-y-1.5 text-xs text-charcoal font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('Formats: PNG, SVG, PDF, AI', 'الصيغ: PNG, SVG, PDF, AI')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('Certified Giza Egyptian Cotton', 'قطن مصري ممتاز معتمد')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('Starting from 140 EGP', 'تبدأ من 140 ج.م')}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedCategoryFilter('tshirt-printing');
                setActiveView('marketplace');
              }}
              className="w-full py-3 rounded-2xl bg-canvas hover:bg-burgundy hover:text-white text-xs font-bold text-charcoal transition-all flex items-center justify-center gap-2"
            >
              <span>{t('Explore Apparel Printers', 'استعرض مطابع النسيج')}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Why Masna3ak: Comparison Matrix */}
      <section className="bg-canvas border-y border-outline-variant py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-burgundy uppercase tracking-wider">
              {t('Market Innovation', 'الابتكار في سوق التصنيع المصري')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-charcoal">
              {t('Why Innovators Choose Masna3ak', 'لماذا مصنعك بديل أفضل من الطرق التقليدية؟')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 rounded-3xl bg-white border border-outline-variant space-y-4">
              <h3 className="font-heading font-bold text-base text-charcoal flex items-center gap-2 text-burgundy">
                <Sparkles className="w-5 h-5" />
                <span>{t('With Masna3ak AI Platform', 'مع منصة مصنعك الذكية')}</span>
              </h3>
              <ul className="space-y-3 text-xs text-charcoal">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{t('Instant automated DFM feedback in 3 seconds before manufacturing', 'فحص هندسي فوري للنموذج في 3 ثوان قبل التوريد للورشة')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{t('Transparent upfront pricing in Egyptian Pounds (EGP)', 'تسعير واضح وشفاف بالجنيه المصري لكل جرام وساعة تشغيل')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{t('Verified ISO-rated Egyptian industrial workshops', 'ورش ومصانع مصرية مفحوصة ومعتمدة بأحدث الماكينات')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{t('Real-time 8-stage production and courier tracking', 'تتبع رقمي دقيق لمراحل التصنيع والشحن مع بوستا وأرامكس')}</span>
                </li>
              </ul>
            </div>

            <div className="p-8 rounded-3xl bg-canvas-muted/60 border border-outline-variant space-y-4 opacity-80">
              <h3 className="font-heading font-bold text-base text-charcoal-muted">
                {t('Traditional Sourcing in Egypt', 'الطرق التقليدية الحالية')}
              </h3>
              <ul className="space-y-3 text-xs text-charcoal-muted">
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-bold shrink-0">✕</span>
                  <span>{t('Waiting 3 to 7 days just to get an unitemized workshop quote', 'الانتظار لأيام للحصول على عرض سعر غير مفصل')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-bold shrink-0">✕</span>
                  <span>{t('Machining failure discovered only after delivery due to wall thickness', 'اكتشاف عيوب وسماكات غير مطابقة بعد دفع التكاليف واستلام القطعة')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-bold shrink-0">✕</span>
                  <span>{t('Lack of visibility on Egyptian workshop machine capability and stock', 'صعوبة معرفة إمكانيات الورش ومخزون الخامات المتاح لديها')}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Egyptian Manufacturers Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-heading font-extrabold text-charcoal">
              {t('Featured Egyptian Production Partners', 'أبرز الشركاء الصناعيين في مصر')}
            </h2>
            <p className="text-xs text-charcoal-muted mt-0.5">
              {t('Top-rated certified manufacturing facilities', 'مصانع ومختبرات تصنيع معتمدة ذات أعلى تقييم')}
            </p>
          </div>
          <button
            onClick={() => setActiveView('marketplace')}
            className="text-xs font-bold text-burgundy flex items-center gap-1.5 hover:underline"
          >
            <span>{t('View All Manufacturers', 'عرض كل المصانع المسجلة')}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {EGYPTIAN_MANUFACTURERS.slice(0, 3).map((mfg) => (
            <div
              key={mfg.id}
              className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle hover:shadow-elevated transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{mfg.logo}</span>
                  <div className="flex items-center gap-1 text-amber-500 text-xs font-bold font-mono">
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <span>{mfg.rating}</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-heading font-bold text-sm text-charcoal">
                    {language === 'ar' ? mfg.nameAr : mfg.name}
                  </h3>
                  <p className="text-xs text-charcoal-muted flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-sand-dark" />
                    <span>{language === 'ar' ? mfg.cityAr : mfg.city}</span>
                  </p>
                </div>

                <p className="text-xs text-charcoal-muted line-clamp-2 leading-relaxed">
                  {language === 'ar' ? mfg.aboutAr : mfg.about}
                </p>
              </div>

              <div className="pt-3 border-t border-outline-variant flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-charcoal-muted block">{t('Starting Price', 'يبدأ من')}</span>
                  <span className="font-mono font-bold text-xs text-charcoal">{mfg.indicativeStartingPriceEgp} EGP</span>
                </div>
                <button
                  onClick={() => setActiveView('marketplace')}
                  className="px-3 py-1.5 rounded-xl bg-burgundy-container text-burgundy text-xs font-bold hover:bg-burgundy hover:text-white transition-colors"
                >
                  {t('View Profile', 'عرض الملف')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Final Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-burgundy text-white p-8 sm:p-12 text-center space-y-6 shadow-elevated relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <span className="px-3.5 py-1 rounded-full bg-white/10 text-sand text-xs font-bold tracking-wide">
              {t('Turn Your Idea into Reality in Egypt', 'حوّل فكرتك الهندسية إلى منتج حقيقي في مصر')}
            </span>
            <h2 className="text-2xl sm:text-4xl font-heading font-extrabold text-white leading-tight">
              {t('Ready to Inspect and Manufacture Your Part?', 'جاهز لفحص وتصنيع قطعتك بأعلى جودة؟')}
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              {t(
                'Upload your file right now. Get instant geometric feedback, transparent price estimates in EGP, and quotes from Egypt’s verified workshops.',
                'ارفع ملف التصميم الآن. احصل على تقرير فحص هندسي مجاني وتقدير فوري للتكلفة بالجنيه المصري وعروض أسعار من مصانع مصر.'
              )}
            </p>
            <div className="pt-2">
              <button
                onClick={() => setIsUploadOpen(true)}
                className="px-8 py-4 rounded-2xl bg-white hover:bg-sand text-burgundy font-heading font-extrabold text-sm shadow-elevated transition-all transform hover:scale-105 active:scale-95 inline-flex items-center gap-2"
              >
                <Upload className="w-4 h-4 text-burgundy" />
                <span>{t('Upload Design File (STL / STEP / Graphic)', 'ارفع تصميمك الآن (STL / STEP / صور)')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
