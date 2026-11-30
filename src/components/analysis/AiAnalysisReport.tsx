import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  Sliders, 
  Layers, 
  Cpu, 
  Box, 
  Shirt, 
  ArrowRight, 
  ExternalLink, 
  Coins, 
  Clock, 
  HelpCircle,
  FileCheck2,
  Maximize2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Model3DViewer } from '../3d/Model3DViewer';
import { DfmIssue } from '../../types';

export const AiAnalysisReport: React.FC = () => {
  const { 
    activeProject, 
    setIsAskAiOpen, 
    setActiveView, 
    setSelectedCategoryFilter, 
    t, 
    language 
  } = useApp();

  const [selectedIssue, setSelectedIssue] = useState<DfmIssue | null>(
    activeProject.analysis.issues[0] || null
  );

  const { geometry, issues, manufacturabilityScore, recommendedMethod, alternativeMethod } = activeProject.analysis;

  const handleGoToMarketplace = () => {
    setSelectedCategoryFilter(activeProject.category);
    setActiveView('marketplace');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Banner: Project Title & Quick Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-burgundy-container text-burgundy flex items-center justify-center shrink-0">
            {activeProject.category === '3d-printing' ? (
              <Box className="w-6 h-6" />
            ) : activeProject.category === 'cnc-machining' ? (
              <Cpu className="w-6 h-6" />
            ) : (
              <Shirt className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-heading font-extrabold text-charcoal">
                {activeProject.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-burgundy-container text-burgundy text-[11px] font-bold font-mono">
                {activeProject.fileName}
              </span>
            </div>
            <p className="text-xs text-charcoal-muted mt-0.5">
              {t('Category:', 'التصنيف:')} <span className="font-semibold text-charcoal capitalize">{activeProject.category.replace('-', ' ')}</span> • {t('Material:', 'الخامة:')} <span className="font-semibold text-charcoal">{activeProject.material}</span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAskAiOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-burgundy bg-burgundy-container/60 hover:bg-burgundy hover:text-white text-burgundy font-bold text-xs transition-all shadow-xs"
          >
            <Bot className="w-4 h-4" />
            <span>{t('Ask AI About My Design', 'استشر مهندس الذكاء الاصطناعي')}</span>
          </button>

          <button
            onClick={handleGoToMarketplace}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-burgundy text-white hover:bg-burgundy-hover font-bold text-xs transition-all shadow-subtle hover:shadow-elevated"
          >
            <span>{t('Find Egyptian Manufacturers', 'مطابقة الورش في مصر')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      {/* Main Grid: 3D Interactive CAD Canvas (Left 7 Cols) + DFM Metrics & Issues (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 3D CAD Interactive Inspection Canvas */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-heading font-bold text-charcoal flex items-center gap-2">
              <span>{t('Interactive 3D Geometry & DFM Hotspots', 'معاينة النموذج ثلاثي الأبعاد ومواقع الفحص')}</span>
              <span className="text-[10px] text-charcoal-muted font-mono">{geometry.boundingBoxMm}</span>
            </h2>
            <span className="text-xs text-charcoal-muted font-mono">
              {t('Drag to rotate • Scroll to zoom', 'اسحب للتدوير • العجلة للتكبير')}
            </span>
          </div>

          <Model3DViewer
            category={activeProject.category}
            issues={issues}
            selectedIssueId={selectedIssue?.id}
            onSelectIssue={(issue) => setSelectedIssue(issue)}
            height="460px"
          />

          {/* Geometric Specifications Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-white border border-outline-variant shadow-xs">
            <div>
              <span className="text-[11px] text-charcoal-muted block">{t('Volume', 'حجم الكتلة')}</span>
              <span className="font-mono text-xs font-bold text-charcoal">{geometry.volumeCm3} cm³</span>
            </div>
            <div>
              <span className="text-[11px] text-charcoal-muted block">{t('Surface Area', 'مساحة السطح')}</span>
              <span className="font-mono text-xs font-bold text-charcoal">{geometry.surfaceAreaCm2} cm²</span>
            </div>
            <div>
              <span className="text-[11px] text-charcoal-muted block">{t('Mesh Topology', 'سلامة الشبكة')}</span>
              <span className="font-mono text-xs font-bold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                {geometry.meshStatus}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-charcoal-muted block">{t('Triangle Count', 'عدد المثلثات')}</span>
              <span className="font-mono text-xs font-bold text-charcoal">{geometry.triangleCount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* DFM Findings, Issues, and Severity Badges */}
        <div className="lg:col-span-5 space-y-6">
          {/* Manufacturability Score Card */}
          <div className="p-5 rounded-3xl bg-white border border-outline-variant shadow-subtle">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-xs font-bold text-charcoal-muted uppercase tracking-wider block">
                  {t('AI Manufacturability Score', 'درجة جاهزية التصنيع بالذكاء الاصطناعي')}
                </span>
                <span className="text-2xl font-heading font-extrabold text-charcoal">
                  {manufacturabilityScore} <span className="text-sm font-normal text-charcoal-muted">/ 100</span>
                </span>
              </div>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-heading font-black text-lg border ${
                manufacturabilityScore >= 90
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {manufacturabilityScore}%
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2.5 rounded-full bg-canvas-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  manufacturabilityScore >= 90 ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
                style={{ width: `${manufacturabilityScore}%` }}
              />
            </div>
            <p className="text-[11px] text-charcoal-muted mt-2 leading-relaxed">
              {manufacturabilityScore >= 90
                ? t('Design is structurally viable for immediate workshop manufacturing in Egypt.', 'التصميم جاهز ومناسب للتصنيع الفوري لدى الورش المصرية.')
                : t('Minor DFM optimization recommended to prevent tooling wear and vibration.', 'يُوصى بإجراء تعديل بسيط في التصميم لتفادي الإجهادات الميكانيكية.')}
            </p>
          </div>

          {/* Detected DFM Issues List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-heading font-bold text-charcoal uppercase tracking-wider">
                {t('Detected DFM Issues & Inspection Notes', 'الملاحظات الهندسية المرصودة')} ({issues.length})
              </h3>
              <span className="text-[11px] text-charcoal-muted">{t('Click issue to inspect', 'اضغط للمعاينة')}</span>
            </div>

            <div className="space-y-2.5">
              {issues.map((issue) => {
                const isSelected = selectedIssue?.id === issue.id;
                return (
                  <div
                    key={issue.id}
                    onClick={() => setSelectedIssue(issue)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-burgundy bg-burgundy-container/30 shadow-subtle ring-1 ring-burgundy/40'
                        : 'border-outline-variant bg-white hover:border-outline'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {issue.severity === 'critical' ? (
                          <span className="px-2 py-0.5 rounded-md bg-mfg-error-bg text-mfg-error font-bold text-[10px] uppercase">
                            {t('Critical', 'حرج')}
                          </span>
                        ) : issue.severity === 'warning' ? (
                          <span className="px-2 py-0.5 rounded-md bg-mfg-warning-bg text-amber-800 font-bold text-[10px] uppercase">
                            {t('Warning', 'تنبيه')}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold text-[10px] uppercase">
                            {t('Info', 'إرشادي')}
                          </span>
                        )}
                        <h4 className="text-xs font-bold text-charcoal">
                          {language === 'ar' ? issue.titleAr : issue.name}
                        </h4>
                      </div>
                      {issue.location && (
                        <span className="text-[10px] text-charcoal-muted font-mono">{issue.location}</span>
                      )}
                    </div>

                    <p className="text-xs text-charcoal-muted mt-2 leading-relaxed">
                      {language === 'ar' ? issue.descriptionAr : issue.description}
                    </p>

                    {isSelected && (
                      <div className="mt-3 pt-3 border-t border-outline-variant/60 space-y-2 text-xs">
                        <div>
                          <span className="font-bold text-charcoal text-[11px] block text-burgundy">
                            {t('Why It Matters:', 'لماذا هذا مهم في التصنيع:')}
                          </span>
                          <span className="text-charcoal-muted">
                            {language === 'ar' ? issue.whyItMattersAr : issue.whyItMatters}
                          </span>
                        </div>
                        <div>
                          <span className="font-bold text-charcoal text-[11px] block text-emerald-800">
                            {t('Suggested Correction:', 'الحل المقترح:')}
                          </span>
                          <span className="text-charcoal-muted">
                            {language === 'ar' ? issue.suggestedCorrectionAr : issue.suggestedCorrection}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Recommendation & Trade-Offs Box */}
          <div className="p-5 rounded-3xl bg-sand/20 border border-outline-variant space-y-3">
            <div className="flex items-center gap-2 text-xs font-heading font-bold text-charcoal">
              <Sparkles className="w-4 h-4 text-burgundy" />
              <span>{t('AI Manufacturing Recommendation', 'التوصية الذكية لأسلوب التصنيع')}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white border border-outline-variant">
                <span className="text-[10px] font-bold text-emerald-700 block uppercase">
                  {t('Recommended', 'الأسلوب الأنسب')}
                </span>
                <span className="font-bold text-charcoal text-xs mt-0.5 block">
                  {language === 'ar' ? activeProject.analysis.recommendedMethodAr : recommendedMethod}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white border border-outline-variant">
                <span className="text-[10px] font-bold text-charcoal-muted block uppercase">
                  {t('Alternative Option', 'الخيار البديل')}
                </span>
                <span className="font-bold text-charcoal text-xs mt-0.5 block">
                  {language === 'ar' ? activeProject.analysis.alternativeMethodAr : alternativeMethod}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-charcoal-muted leading-relaxed">
              {language === 'ar'
                ? activeProject.analysis.recommendationExplanationAr
                : activeProject.analysis.recommendationExplanation}
            </p>
          </div>
        </div>
      </div>

      {/* Cost Estimation Engine Section */}
      <div className="p-6 rounded-3xl bg-white border border-outline-variant shadow-subtle space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant pb-4">
          <div>
            <h2 className="text-base font-heading font-bold text-charcoal flex items-center gap-2">
              <Coins className="w-5 h-5 text-burgundy" />
              <span>{t('Transparent AI Cost Estimation Engine (EGP)', 'محرك تقدير تكاليف التصنيع بالجنيه المصري')}</span>
            </h2>
            <p className="text-xs text-charcoal-muted">
              {t('Transparent breakdown based on Egyptian workshop machinery rates and raw billet weights', 'تفصيل شفاف مبني على أسعار الخامات وساعات تشغيل الماكينات في الورش المصرية')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-sand/30 text-charcoal text-xs font-semibold">
              {t('Currency: Egyptian Pounds (EGP)', 'العملة: الجنيه المصري')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="p-4 rounded-2xl bg-canvas border border-outline-variant">
            <span className="text-xs text-charcoal-muted block">{t('Raw Material Stock', 'تكلفة خامة المادة')}</span>
            <span className="text-base font-mono font-bold text-charcoal mt-1 block">
              {activeProject.costEstimate.materialCostEgp.toLocaleString()} EGP
            </span>
            <span className="text-[10px] text-charcoal-muted">
              {activeProject.material}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-canvas border border-outline-variant">
            <span className="text-xs text-charcoal-muted block">{t('Machining / Print Time', 'ساعات التشغيل والماكينة')}</span>
            <span className="text-base font-mono font-bold text-charcoal mt-1 block">
              {activeProject.costEstimate.machineTimeCostEgp.toLocaleString()} EGP
            </span>
            <span className="text-[10px] text-charcoal-muted">Cycle time based</span>
          </div>

          <div className="p-4 rounded-2xl bg-canvas border border-outline-variant">
            <span className="text-xs text-charcoal-muted block">{t('Tooling & Setup Fee', 'إعداد الماكينة والتجهيز')}</span>
            <span className="text-base font-mono font-bold text-charcoal mt-1 block">
              {activeProject.costEstimate.setupCostEgp.toLocaleString()} EGP
            </span>
            <span className="text-[10px] text-charcoal-muted">One-time setup</span>
          </div>

          <div className="p-4 rounded-2xl bg-canvas border border-outline-variant">
            <span className="text-xs text-charcoal-muted block">{t('Post-Processing / QC', 'المعالجة السطحية وفحص الجودة')}</span>
            <span className="text-base font-mono font-bold text-charcoal mt-1 block">
              {activeProject.costEstimate.finishingCostEgp.toLocaleString()} EGP
            </span>
            <span className="text-[10px] text-charcoal-muted">Deburr & Inspection</span>
          </div>

          <div className="p-4 rounded-2xl bg-burgundy text-white shadow-elevated">
            <span className="text-xs text-white/80 block">{t('Estimated Unit Price', 'سعر القطعة التقديري')}</span>
            <span className="text-xl font-mono font-black mt-1 block text-sand">
              {activeProject.costEstimate.unitPriceEgp.toLocaleString()} EGP
            </span>
            <span className="text-[11px] text-white/70 block mt-1">
              Total ({activeProject.quantity} pcs): {activeProject.costEstimate.totalPriceEgp.toLocaleString()} EGP
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-canvas-muted/60 text-xs text-charcoal-muted flex items-start gap-2.5">
          <Info className="w-4 h-4 text-burgundy shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {t(
              'Notice: These rates are simulated AI estimates based on standard Egyptian workshop capacity in 10th of Ramadan and 6th of October. Official quotations submitted by individual manufacturers remain authoritative for final contractual commitments.',
              'تنويه: هذه الأسعار تقديرية محسوبة بالذكاء الاصطناعي استناداً لمتوسط أسعار الورش في العاشر من رمضان و6 أكتوبر. يبقى عرض السعر الرسمي المقدم من المصنع ملزماً ونهائياً للتعاقد.'
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
