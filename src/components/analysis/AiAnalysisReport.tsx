import React, { useState, useEffect } from 'react';
import {
  Bot,
  Sparkles,
  CheckCircle2,
  Info,
  Cpu,
  Box,
  Shirt,
  ArrowRight,
  Coins,
  Upload,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Model3DViewer } from '../3d/Model3DViewer';
import { DfmIssue } from '../../types';

const MATERIAL_OPTIONS: Record<string, string[]> = {
  '3d-printing': [
    'PLA+ High Speed',
    'PETG Structural',
    'ABS Industrial',
    'Carbon Fiber Nylon (PA-CF)',
    'Engineering Tough Resin',
  ],
  'cnc-machining': [
    'Aluminum 6061-T6',
    'Aluminum 7075-T6',
    'Stainless Steel 316L',
    'Brass C360',
    'Delrin / POM Plastic',
  ],
  'tshirt-printing': [
    '100% Egyptian Combed Cotton (220 GSM)',
    'Heavyweight French Terry (320 GSM)',
    'Active Dri-Fit Sports Mesh',
  ],
};

export const AiAnalysisReport: React.FC = () => {
  const {
    activeProject,
    setIsAskAiOpen,
    setIsUploadOpen,
    navigateTo,
    setSelectedCategoryFilter,
    updateProjectEstimate,
    isAuthenticated,
    t,
    language,
  } = useApp();

  const [selectedIssue, setSelectedIssue] = useState<DfmIssue | null>(
    activeProject.analysis.issues[0] || null
  );
  const [editQty, setEditQty] = useState<number>(activeProject.quantity);
  const [editMaterial, setEditMaterial] = useState<string>(activeProject.material);
  const [updatingEst, setUpdatingEst] = useState<boolean>(false);

  useEffect(() => {
    setEditQty(activeProject.quantity);
    setEditMaterial(activeProject.material);
    setSelectedIssue(activeProject.analysis.issues[0] || null);
  }, [activeProject]);

  const { geometry, issues, manufacturabilityScore, recommendedMethod, alternativeMethod, tshirtSpecs } =
    activeProject.analysis;

  const engineMode = activeProject.engineMode || activeProject.analysis.engineMode || 'deterministic-fallback';

  const handleRecalculate = async () => {
    if (!isAuthenticated) return;
    setUpdatingEst(true);
    try {
      await updateProjectEstimate(activeProject.id, {
        material: editMaterial,
        quantity: editQty,
      });
    } finally {
      setUpdatingEst(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Top Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-outline-variant shadow-subtle">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-burgundy-container text-burgundy flex items-center justify-center shrink-0">
            {activeProject.category === '3d-printing' ? (
              <Box className="w-6 h-6" />
            ) : activeProject.category === 'cnc-machining' ? (
              <Cpu className="w-6 h-6" />
            ) : (
              <Shirt className="w-6 h-6" />
            )}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-heading font-extrabold text-charcoal">{activeProject.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-burgundy-container text-burgundy text-[11px] font-mono font-bold">
                {activeProject.fileName}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-canvas border border-outline-variant text-[10px] font-mono font-semibold text-charcoal-muted">
                {engineMode === 'gemini-ai'
                  ? t('Gemini AI + Geometry Engine', 'محرك Gemini AI + فحص الهندسة')
                  : t('Geometry Engine (Deterministic Fallback)', 'محرك التحليل الهندسي المحلي')}
              </span>
            </div>
            <p className="text-xs text-charcoal-muted">
              {t('Category:', 'التصنيف:')}{' '}
              <span className="font-semibold text-charcoal capitalize">{activeProject.category.replace('-', ' ')}</span> •{' '}
              {t('Material:', 'الخامة:')} <span className="font-semibold text-charcoal">{activeProject.material}</span> •{' '}
              {t('Qty:', 'الكمية:')} <span className="font-mono font-bold text-charcoal">{activeProject.quantity}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-outline-variant bg-canvas hover:bg-white text-charcoal font-heading font-bold text-xs transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-burgundy" />
            <span>{t('New File', 'ملف جديد')}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAskAiOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-burgundy bg-burgundy-container hover:bg-burgundy hover:text-white text-burgundy font-heading font-bold text-xs transition-colors"
          >
            <Bot className="w-4 h-4" />
            <span>{t('Ask AI About My Design', 'اسأل الذكاء الاصطناعي')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedCategoryFilter(activeProject.category);
              navigateTo('marketplace');
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white font-heading font-bold text-xs transition-colors shadow-subtle"
          >
            <span>{t('Find Manufacturers', 'ابحث عن مصانع')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180 text-sand" />
          </button>
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Cols: 3D CAD Viewport + Real Geometry Metrics */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-heading font-bold text-charcoal">
              {t('Interactive 3D CAD & DFM Inspection', 'المعاينة ثلاثية الأبعاد وفحص القابلية للتصنيع')}
            </h2>
            <span className="text-xs font-mono text-charcoal-muted tabular-nums">{geometry.boundingBoxMm}</span>
          </div>

          <Model3DViewer
            category={activeProject.category}
            projectId={activeProject.id}
            fileName={activeProject.fileName}
            hasRealFile={activeProject.hasRealFile}
            issues={issues}
            selectedIssueId={selectedIssue?.id}
            onSelectIssue={(issue) => setSelectedIssue(issue)}
            height="460px"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-white border border-outline-variant shadow-subtle">
            <div>
              <span className="text-[11px] text-charcoal-muted block">{t('Volume', 'الحجم')}</span>
              <span className="font-mono text-xs font-bold text-charcoal tabular-nums">{geometry.volumeCm3} cm³</span>
            </div>
            <div>
              <span className="text-[11px] text-charcoal-muted block">{t('Surface Area', 'مساحة السطح')}</span>
              <span className="font-mono text-xs font-bold text-charcoal tabular-nums">{geometry.surfaceAreaCm2} cm²</span>
            </div>
            <div>
              <span className="text-[11px] text-charcoal-muted block">{t('Mesh Status', 'حالة الشبكة')}</span>
              <span
                className={`font-mono text-xs font-bold flex items-center gap-1 ${
                  geometry.meshStatus === 'Defective' ? 'text-mfg-error' : 'text-mfg-success'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {geometry.meshStatus}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-charcoal-muted block">{t('Triangles / Edges', 'المثلثات')}</span>
              <span className="font-mono text-xs font-bold text-charcoal tabular-nums">
                {geometry.triangleCount.toLocaleString()}
              </span>
            </div>
          </div>

          {/* T-Shirt Image / Vision Specs Card when applicable */}
          {tshirtSpecs && (
            <div className="p-5 rounded-2xl bg-white border border-outline-variant shadow-subtle space-y-3">
              <h3 className="text-xs font-heading font-bold text-charcoal uppercase tracking-wider">
                {t('Apparel Print & Vision Analysis', 'نتائج فحص صورة التيشرت')}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-charcoal-muted block">{t('Resolution', 'الدقة')}</span>
                  <span className="font-mono font-bold text-charcoal">{tshirtSpecs.imageResolution}</span>
                </div>
                <div>
                  <span className="text-[10px] text-charcoal-muted block">{t('Transparency', 'الشفافية')}</span>
                  <span className="font-semibold text-charcoal">{tshirtSpecs.hasTransparency ? 'Alpha Channel' : 'Opaque'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-charcoal-muted block">{t('Recommended Method', 'التقنية الموصى بها')}</span>
                  <span className="font-bold text-burgundy">{tshirtSpecs.recommendedTechnique}</span>
                </div>
                <div>
                  <span className="text-[10px] text-charcoal-muted block">{t('Dominant Palette', 'الألوان الرئيسية')}</span>
                  <div className="flex items-center gap-1 mt-1">
                    {tshirtSpecs.dominantColors.map((hex) => (
                      <span
                        key={hex}
                        className="w-4 h-4 rounded-full border border-outline"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 5 Cols: Score, DFM Issues, Recommendation */}
        <div className="lg:col-span-5 space-y-5">
          {/* Score Card */}
          <div className="p-5 rounded-2xl bg-white border border-outline-variant shadow-subtle">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[11px] font-heading font-bold text-charcoal-muted uppercase tracking-wider block">
                  {t('Manufacturability Score', 'درجة الجاهزية للتصنيع')}
                </span>
                <span className="text-2xl font-heading font-extrabold text-charcoal font-mono tabular-nums">
                  {manufacturabilityScore}%
                </span>
              </div>
              <div
                className={`px-3 py-1.5 rounded-xl font-heading font-bold text-xs ${
                  manufacturabilityScore >= 85
                    ? 'bg-mfg-success-bg text-on-success-container'
                    : 'bg-mfg-warning-bg text-on-warning-container'
                }`}
              >
                {manufacturabilityScore >= 85 ? t('Ready for Quoting', 'جاهز للتسعير') : t('Needs Review', 'يحتاج مراجعة')}
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-canvas overflow-hidden">
              <div
                className={`h-full rounded-full ${manufacturabilityScore >= 85 ? 'bg-mfg-success' : 'bg-mfg-warning'}`}
                style={{ width: `${manufacturabilityScore}%` }}
              />
            </div>
            <p className="text-[11px] text-charcoal-muted mt-2.5 leading-relaxed">
              {language === 'ar' ? activeProject.analysis.limitationsDisclaimerAr : activeProject.analysis.limitationsDisclaimer}
            </p>
          </div>

          {/* Issues List */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-heading font-bold text-charcoal uppercase tracking-wider">
              {t('Detected Findings', 'الملاحظات المكتشفة')} ({issues.length})
            </h3>
            {issues.map((issue) => {
              const isSelected = selectedIssue?.id === issue.id;
              return (
                <div
                  key={issue.id}
                  onClick={() => setSelectedIssue(issue)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-burgundy bg-burgundy-container/40'
                      : 'border-outline-variant bg-white hover:border-outline'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        issue.severity === 'critical'
                          ? 'bg-mfg-error-bg text-mfg-error'
                          : issue.severity === 'warning'
                          ? 'bg-mfg-warning-bg text-on-warning-container'
                          : 'bg-burgundy-container text-burgundy'
                      }`}
                    >
                      {issue.severity}
                    </span>
                    <h4 className="text-xs font-heading font-bold text-charcoal">
                      {language === 'ar' ? issue.titleAr : issue.name}
                    </h4>
                  </div>
                  <p className="text-xs text-charcoal-muted mt-1.5 leading-relaxed">
                    {language === 'ar' ? issue.descriptionAr : issue.description}
                  </p>
                  {isSelected && (
                    <div className="mt-2.5 pt-2.5 border-t border-outline-variant space-y-1.5 text-xs">
                      <div>
                        <span className="font-bold text-burgundy">{t('Why it matters: ', 'الأهمية: ')}</span>
                        <span className="text-charcoal-muted">
                          {language === 'ar' ? issue.whyItMattersAr : issue.whyItMatters}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-mfg-success">{t('Suggested fix: ', 'الحل المقترح: ')}</span>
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

          {/* Process Trade-Off Recommendation */}
          <div className="p-5 rounded-2xl bg-sand border border-outline space-y-3">
            <div className="flex items-center gap-2 text-xs font-heading font-bold text-charcoal">
              <Sparkles className="w-4 h-4 text-burgundy" />
              <span>{t('Process Trade-Off Recommendation', 'مقارنة أسلوب التصنيع الأنسب')}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-white border border-outline-variant">
                <span className="text-[10px] font-bold text-mfg-success uppercase block">{t('Recommended', 'الموصى به')}</span>
                <span className="font-heading font-bold text-charcoal mt-0.5 block">
                  {language === 'ar' ? activeProject.analysis.recommendedMethodAr : recommendedMethod}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-outline-variant">
                <span className="text-[10px] font-bold text-charcoal-muted uppercase block">{t('Alternative', 'البديل')}</span>
                <span className="font-heading font-bold text-charcoal mt-0.5 block">
                  {language === 'ar' ? activeProject.analysis.alternativeMethodAr : alternativeMethod}
                </span>
              </div>
            </div>
            <p className="text-xs text-sand-dark leading-relaxed">
              {language === 'ar'
                ? activeProject.analysis.recommendationExplanationAr
                : activeProject.analysis.recommendationExplanation}
            </p>
          </div>
        </div>
      </div>

      {/* Live Transparent EGP Cost Estimation Engine */}
      <div className="p-6 rounded-2xl bg-white border border-outline-variant shadow-subtle space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-outline-variant pb-4">
          <div>
            <h2 className="text-base font-heading font-bold text-charcoal flex items-center gap-2">
              <Coins className="w-5 h-5 text-burgundy" />
              <span>{t('Transparent AI Cost Estimation (EGP)', 'محرك تقدير التكلفة الشفاف بالجنيه المصري')}</span>
            </h2>
            <p className="text-xs text-charcoal-muted">
              {t('Adjust material or quantity below to recalculate live from Admin pricing rules', 'عدّل الخامة أو الكمية لإعادة الحساب الفوري')}
            </p>
          </div>

          {isAuthenticated && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={editMaterial}
                onChange={(e) => setEditMaterial(e.target.value)}
                className="px-3 py-2 rounded-xl bg-canvas border border-outline-variant text-xs text-charcoal"
              >
                {(MATERIAL_OPTIONS[activeProject.category] || [activeProject.material]).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={5000}
                value={editQty}
                onChange={(e) => setEditQty(Math.max(1, Number(e.target.value)))}
                className="w-20 px-3 py-2 rounded-xl bg-canvas border border-outline-variant text-xs font-mono text-charcoal"
              />
              <button
                type="button"
                onClick={handleRecalculate}
                disabled={updatingEst}
                className="px-3.5 py-2 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white text-xs font-heading font-bold flex items-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${updatingEst ? 'animate-spin' : ''}`} />
                <span>{t('Recalculate', 'تحديث السعر')}</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl bg-canvas border border-outline-variant">
            <span className="text-xs text-charcoal-muted block">{t('Material Cost', 'تكلفة الخامة')}</span>
            <span className="text-base font-mono font-bold text-charcoal mt-1 block tabular-nums">
              {activeProject.costEstimate.materialCostEgp.toLocaleString()} EGP
            </span>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-outline-variant">
            <span className="text-xs text-charcoal-muted block">{t('Machine Time', 'تشغيل الماكينة')}</span>
            <span className="text-base font-mono font-bold text-charcoal mt-1 block tabular-nums">
              {activeProject.costEstimate.machineTimeCostEgp.toLocaleString()} EGP
            </span>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-outline-variant">
            <span className="text-xs text-charcoal-muted block">{t('Setup Fee', 'التجهيز')}</span>
            <span className="text-base font-mono font-bold text-charcoal mt-1 block tabular-nums">
              {activeProject.costEstimate.setupCostEgp.toLocaleString()} EGP
            </span>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-outline-variant">
            <span className="text-xs text-charcoal-muted block">{t('Finishing / Discount', 'التشطيب والخصم')}</span>
            <span className="text-base font-mono font-bold text-charcoal mt-1 block tabular-nums">
              +{activeProject.costEstimate.finishingCostEgp} / -{activeProject.costEstimate.volumeDiscountEgp} EGP
            </span>
          </div>
          <div className="p-4 rounded-xl bg-burgundy text-white">
            <span className="text-xs text-white/80 block">{t('Estimated Unit / Total', 'تقدير القطعة / الإجمالي')}</span>
            <span className="text-lg font-mono font-bold text-sand mt-1 block tabular-nums">
              {activeProject.costEstimate.unitPriceEgp.toLocaleString()} EGP
            </span>
            <span className="text-[11px] font-mono text-white/80 block">
              Total ({activeProject.quantity} pcs): {activeProject.costEstimate.totalPriceEgp.toLocaleString()} EGP
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-canvas border border-outline-variant text-xs text-charcoal-muted flex items-start gap-2">
          <Info className="w-4 h-4 text-burgundy shrink-0 mt-0.5" />
          <p>
            {t(
              'Clearly labeled estimate: Final binding pricing is confirmed only when an Egyptian manufacturer submits an official quotation.',
              'تنويه: هذه الأرقام تقديرات مبدئية فقط وليست عرض سعر نهائي من المصنع.'
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
